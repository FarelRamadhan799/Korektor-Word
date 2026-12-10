import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  buildUserPrompt,
  PKL_SYSTEM_INSTRUCTION,
} from "@/lib/geminiPrompt";
import type {
  CorrectionModeId,
  CorrectionResult,
  GeminiModel,
} from "@/types/correction";

const ALLOWED_MODELS: GeminiModel[] = ["gemini-2.5-flash", "gemini-3.8-flash"];

const correctionResponseSchema = {
  type: Type.OBJECT,
  properties: {
    skorKelayakan: {
      type: Type.INTEGER,
      description: "Skor kelayakan laporan PKL dari 0 sampai 100.",
    },
    predikat: {
      type: Type.STRING,
      description:
        "Predikat kelayakan laporan (misal: Siap Sidang, Revisi Minor, Revisi Mayor).",
    },
    ringkasanEksekutif: {
      type: Type.STRING,
      description:
        "Ringkasan evaluasi umum dosen pembimbing terhadap keseluruhan naskah PKL.",
    },
    daftarRevisi: {
      type: Type.ARRAY,
      description: "Daftar temuan revisi per bagian dokumen.",
      items: {
        type: Type.OBJECT,
        properties: {
          bagian: {
            type: Type.STRING,
            description: "Lokasi bab atau subbab temuan.",
          },
          kategori: {
            type: Type.STRING,
            description:
              "Salah satu dari: EYD V, Kata Ganti, Kalimat Efektif, Sistematika, Lainnya.",
          },
          kalimatAsli: {
            type: Type.STRING,
            description: "Kutipan kalimat asli dari naskah laporan.",
          },
          perbaikan: {
            type: Type.STRING,
            description: "Kalimat hasil perbaikan sesuai kaidah akademik dan EYD V.",
          },
          penjelasan: {
            type: Type.STRING,
            description: "Alasan ilmiah atau kaidah EYD V di balik perbaikan.",
          },
        },
        required: [
          "bagian",
          "kategori",
          "kalimatAsli",
          "perbaikan",
          "penjelasan",
        ],
      },
    },
    catatanSistematika: {
      type: Type.OBJECT,
      properties: {
        konsistensiBab1KeBab4: {
          type: Type.STRING,
          description:
            "Evaluasi konsistensi antara Rumusan Masalah/Tujuan di Bab I hingga Kesimpulan di Bab IV.",
        },
        detailPerBab: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              bab: { type: Type.STRING },
              status: {
                type: Type.STRING,
                description:
                  "Salah satu dari: Lengkap, Perlu Perbaikan, Kurang / Tidak Ditemukan.",
              },
              catatan: { type: Type.STRING },
            },
            required: ["bab", "status", "catatan"],
          },
        },
        saranUmum: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["konsistensiBab1KeBab4", "detailPerBab", "saranUmum"],
    },
    teksLengkapHasilRevisi: {
      type: Type.STRING,
      description:
        "Teks lengkap laporan PKL hasil revisi dalam format Markdown yang mempertahankan struktur bab, poin, dan tabel.",
    },
  },
  required: [
    "skorKelayakan",
    "predikat",
    "ringkasanEksekutif",
    "daftarRevisi",
    "catatanSistematika",
    "teksLengkapHasilRevisi",
  ],
};

function parseGeminiJson(raw: string): CorrectionResult {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as CorrectionResult;
  return {
    ...parsed,
    skorKelayakan: Math.max(0, Math.min(100, Number(parsed.skorKelayakan) || 0)),
    daftarRevisi: Array.isArray(parsed.daftarRevisi) ? parsed.daftarRevisi : [],
    catatanSistematika: {
      konsistensiBab1KeBab4:
        parsed.catatanSistematika?.konsistensiBab1KeBab4 ?? "",
      detailPerBab: Array.isArray(parsed.catatanSistematika?.detailPerBab)
        ? parsed.catatanSistematika.detailPerBab
        : [],
      saranUmum: Array.isArray(parsed.catatanSistematika?.saranUmum)
        ? parsed.catatanSistematika.saranUmum
        : [],
    },
    teksLengkapHasilRevisi: parsed.teksLengkapHasilRevisi ?? "",
  };
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<typeof ai.models.generateContent>[0],
  maxRetries = 2
) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isTemporaryBusy = /503|429|unavailable|high demand|overloaded/i.test(msg);

      if (isTemporaryBusy && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw new Error("Server AI sedang penuh.");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      apiKey?: string;
      model?: GeminiModel;
      text?: string;
      modes?: CorrectionModeId[];
      fileName?: string;
    };

    const apiKey = body.apiKey?.trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum diisi. Silakan masukkan API Key Gemini Anda terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    const text = body.text?.trim();
    if (!text) {
      return NextResponse.json(
        {
          error:
            "Teks laporan PKL masih kosong. Unggah file .docx atau masukkan teks laporan terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    const model: GeminiModel = ALLOWED_MODELS.includes(
      body.model as GeminiModel
    )
      ? (body.model as GeminiModel)
      : "gemini-3.8-flash";

    const modes: CorrectionModeId[] = Array.isArray(body.modes)
      ? body.modes
      : ["menyeluruh"];

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        baseUrl: "https://generativelanguage.googleapis.com",
      },
    });

    const response = await generateWithRetry(ai, {
      model,
      contents: buildUserPrompt(text, modes, body.fileName),
      config: {
        systemInstruction: PKL_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: correctionResponseSchema,
        temperature: 0.2,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      return NextResponse.json(
        {
          error:
            "Gemini API tidak mengembalikan respons teks. Silakan coba lagi.",
        },
        { status: 502 }
      );
    }

    const result = parseGeminiJson(responseText);

    return NextResponse.json({
      result,
      modelUsed: model,
    });
  } catch (err: unknown) {
    console.error("Error in /api/correct:", err);

    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan pada server.";

    const isAuthError =
      /api[_\s-]?key|unauthenticated|permission_denied|401|403/i.test(message);

    const isBusyError = /503|unavailable|high demand|overloaded/i.test(message);

    return NextResponse.json(
      {
        error: isAuthError
          ? `GEMINI_API_KEY ditolak oleh Google (${message}). Pastikan API Key benar dan tidak dibatasi HTTP Referrer.`
          : isBusyError
          ? "Server Google Gemini sedang padat sementara (503). Tunggu beberapa detik lalu coba klik koreksi lagi."
          : `Gagal memproses koreksi dengan Gemini AI: ${message}`,
      },
      { status: isAuthError ? 401 : isBusyError ? 503 : 500 }
    );
  }
}
