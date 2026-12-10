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
  type: "OBJECT",
  properties: {
    skorKelayakan: {
      type: "INTEGER",
      description: "Skor kelayakan laporan PKL dari 0 sampai 100.",
    },
    predikat: {
      type: "STRING",
      description:
        "Predikat kelayakan laporan (misal: Siap Sidang, Revisi Minor, Revisi Mayor).",
    },
    ringkasanEksekutif: {
      type: "STRING",
      description:
        "Ringkasan evaluasi umum dosen pembimbing terhadap keseluruhan naskah PKL.",
    },
    daftarRevisi: {
      type: "ARRAY",
      description: "Daftar temuan revisi per bagian dokumen.",
      items: {
        type: "OBJECT",
        properties: {
          bagian: {
            type: "STRING",
            description: "Lokasi bab atau subbab temuan.",
          },
          kategori: {
            type: "STRING",
            description:
              "Salah satu dari: EYD V, Kata Ganti, Kalimat Efektif, Sistematika, Lainnya.",
          },
          kalimatAsli: {
            type: "STRING",
            description: "Kutipan kalimat asli dari naskah laporan.",
          },
          perbaikan: {
            type: "STRING",
            description: "Kalimat hasil perbaikan sesuai kaidah akademik dan EYD V.",
          },
          penjelasan: {
            type: "STRING",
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
      type: "OBJECT",
      properties: {
        konsistensiBab1KeBab4: {
          type: "STRING",
          description:
            "Evaluasi konsistensi antara Rumusan Masalah/Tujuan di Bab I hingga Kesimpulan di Bab IV.",
        },
        detailPerBab: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              bab: { type: "STRING" },
              status: {
                type: "STRING",
                description:
                  "Salah satu dari: Lengkap, Perlu Perbaikan, Kurang / Tidak Ditemukan.",
              },
              catatan: { type: "STRING" },
            },
            required: ["bab", "status", "catatan"],
          },
        },
        saranUmum: {
          type: "ARRAY",
          items: { type: "STRING" },
        },
      },
      required: ["konsistensiBab1KeBab4", "detailPerBab", "saranUmum"],
    },
    teksLengkapHasilRevisi: {
      type: "STRING",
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

  let parsed: CorrectionResult;
  try {
    parsed = JSON.parse(cleaned) as CorrectionResult;
  } catch {
    throw new Error(
      "Respons AI terpotong karena naskah terlalu panjang dalam satu kali proses. Coba koreksi per bab secara bertahap."
    );
  }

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

interface GeminiRestResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
    finishReason?: string;
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

async function fetchGeminiWithRetry(
  url: string,
  payload: unknown,
  maxRetries = 2
): Promise<GeminiRestResponse> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as GeminiRestResponse;

    if (res.ok) {
      return data;
    }

    const errMsg = data?.error?.message || `HTTP ${res.status}`;
    const isTemporaryBusy =
      res.status === 503 ||
      res.status === 429 ||
      /unavailable|high demand|overloaded|quota/i.test(errMsg);

    if (isTemporaryBusy && attempt < maxRetries) {
      await new Promise((resolve) =>
        setTimeout(resolve, 2000 * (attempt + 1))
      );
      continue;
    }

    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `GEMINI_API_KEY ditolak oleh Google (${errMsg}). Pastikan API Key benar dan tidak dibatasi domain tertentu.`
      );
    }

    if (res.status === 503) {
      throw new Error(
        "Server Google Gemini sedang padat sementara (503). Tunggu beberapa detik lalu klik koreksi lagi."
      );
    }

    throw new Error(`Gagal memproses koreksi dengan Gemini AI: ${errMsg}`);
  }

  throw new Error("Server Gemini sedang sibuk. Silakan coba beberapa saat lagi.");
}

export interface RunClientCorrectionParams {
  apiKey: string;
  model?: GeminiModel;
  text: string;
  modes?: CorrectionModeId[];
  fileName?: string;
}

export async function runClientCorrection({
  apiKey,
  model,
  text,
  modes,
  fileName,
}: RunClientCorrectionParams): Promise<{
  result: CorrectionResult;
  modelUsed: GeminiModel;
}> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error(
      "GEMINI_API_KEY belum diisi. Silakan masukkan API Key Gemini Anda terlebih dahulu."
    );
  }

  const cleanText = text.trim();
  if (!cleanText) {
    throw new Error(
      "Teks laporan PKL masih kosong. Unggah file .docx atau masukkan teks laporan terlebih dahulu."
    );
  }

  const selectedModel: GeminiModel =
    model && ALLOWED_MODELS.includes(model) ? model : "gemini-3.8-flash";

  const activeModes: CorrectionModeId[] =
    Array.isArray(modes) && modes.length > 0 ? modes : ["menyeluruh"];

  const endpoint = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){encodeURIComponent(
    selectedModel
  )}:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const payload = {
    systemInstruction: {
      parts: [{ text: PKL_SYSTEM_INSTRUCTION }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: buildUserPrompt(cleanText, activeModes, fileName) }],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: correctionResponseSchema,
      temperature: 0.2,
    },
  };

  const data = await fetchGeminiWithRetry(endpoint, payload);
  const candidate = data.candidates?.[0];

  if (candidate?.finishReason === "MAX_TOKENS") {
    throw new Error(
      "Hasil revisi terpotong karena naskah terlalu panjang sekaligus. Coba koreksi per bab secara bertahap."
    );
  }

  const responseText = candidate?.content?.parts?.[0]?.text;
  if (!responseText) {
    throw new Error(
      "Gemini API tidak mengembalikan respons teks. Silakan coba lagi."
    );
  }

  const result = parseGeminiJson(responseText);

  return {
    result,
    modelUsed: selectedModel,
  };
}