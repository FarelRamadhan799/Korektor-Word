module.exports=["[project]/src/app/api/correct/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@google/genai/dist/node/index.mjs [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geminiPrompt$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/geminiPrompt.ts [app-route] (ecmascript)");
;
;
;
const ALLOWED_MODELS = [
    "gemini-2.5-flash",
    "gemini-3.8-flash"
];
const correctionResponseSchema = {
    type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].OBJECT,
    properties: {
        skorKelayakan: {
            type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].INTEGER,
            description: "Skor kelayakan laporan PKL dari 0 sampai 100."
        },
        predikat: {
            type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
            description: "Predikat kelayakan laporan (misal: Siap Sidang, Revisi Minor, Revisi Mayor)."
        },
        ringkasanEksekutif: {
            type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
            description: "Ringkasan evaluasi umum dosen pembimbing terhadap keseluruhan naskah PKL."
        },
        daftarRevisi: {
            type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].ARRAY,
            description: "Daftar temuan revisi per bagian dokumen.",
            items: {
                type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].OBJECT,
                properties: {
                    bagian: {
                        type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
                        description: "Lokasi bab atau subbab temuan."
                    },
                    kategori: {
                        type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
                        description: "Salah satu dari: EYD V, Kata Ganti, Kalimat Efektif, Sistematika, Lainnya."
                    },
                    kalimatAsli: {
                        type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
                        description: "Kutipan kalimat asli dari naskah laporan."
                    },
                    perbaikan: {
                        type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
                        description: "Kalimat hasil perbaikan sesuai kaidah akademik dan EYD V."
                    },
                    penjelasan: {
                        type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
                        description: "Alasan ilmiah atau kaidah EYD V di balik perbaikan."
                    }
                },
                required: [
                    "bagian",
                    "kategori",
                    "kalimatAsli",
                    "perbaikan",
                    "penjelasan"
                ]
            }
        },
        catatanSistematika: {
            type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].OBJECT,
            properties: {
                konsistensiBab1KeBab4: {
                    type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
                    description: "Evaluasi konsistensi antara Rumusan Masalah/Tujuan di Bab I hingga Kesimpulan di Bab IV."
                },
                detailPerBab: {
                    type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].ARRAY,
                    items: {
                        type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].OBJECT,
                        properties: {
                            bab: {
                                type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING
                            },
                            status: {
                                type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
                                description: "Salah satu dari: Lengkap, Perlu Perbaikan, Kurang / Tidak Ditemukan."
                            },
                            catatan: {
                                type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING
                            }
                        },
                        required: [
                            "bab",
                            "status",
                            "catatan"
                        ]
                    }
                },
                saranUmum: {
                    type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].ARRAY,
                    items: {
                        type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING
                    }
                }
            },
            required: [
                "konsistensiBab1KeBab4",
                "detailPerBab",
                "saranUmum"
            ]
        },
        teksLengkapHasilRevisi: {
            type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["Type"].STRING,
            description: "Teks lengkap laporan PKL hasil revisi dalam format Markdown yang mempertahankan struktur bab, poin, dan tabel."
        }
    },
    required: [
        "skorKelayakan",
        "predikat",
        "ringkasanEksekutif",
        "daftarRevisi",
        "catatanSistematika",
        "teksLengkapHasilRevisi"
    ]
};
function parseGeminiJson(raw) {
    const cleaned = raw.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    return {
        ...parsed,
        skorKelayakan: Math.max(0, Math.min(100, Number(parsed.skorKelayakan) || 0)),
        daftarRevisi: Array.isArray(parsed.daftarRevisi) ? parsed.daftarRevisi : [],
        catatanSistematika: {
            konsistensiBab1KeBab4: parsed.catatanSistematika?.konsistensiBab1KeBab4 ?? "",
            detailPerBab: Array.isArray(parsed.catatanSistematika?.detailPerBab) ? parsed.catatanSistematika.detailPerBab : [],
            saranUmum: Array.isArray(parsed.catatanSistematika?.saranUmum) ? parsed.catatanSistematika.saranUmum : []
        },
        teksLengkapHasilRevisi: parsed.teksLengkapHasilRevisi ?? ""
    };
}
async function POST(req) {
    try {
        const body = await req.json();
        const apiKey = body.apiKey?.trim();
        if (!apiKey) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "GEMINI_API_KEY belum diisi. Silakan masukkan API Key Gemini Anda terlebih dahulu."
            }, {
                status: 400
            });
        }
        const text = body.text?.trim();
        if (!text) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Teks laporan PKL masih kosong. Unggah file .docx atau masukkan teks laporan terlebih dahulu."
            }, {
                status: 400
            });
        }
        const model = ALLOWED_MODELS.includes(body.model) ? body.model : "gemini-2.5-flash";
        const modes = Array.isArray(body.modes) ? body.modes : [
            "menyeluruh"
        ];
        const ai = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["GoogleGenAI"]({
            apiKey
        });
        const response = await ai.models.generateContent({
            model,
            contents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geminiPrompt$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildUserPrompt"])(text, modes, body.fileName),
            config: {
                systemInstruction: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geminiPrompt$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PKL_SYSTEM_INSTRUCTION"],
                responseMimeType: "application/json",
                responseSchema: correctionResponseSchema,
                temperature: 0.2
            }
        });
        const responseText = response.text;
        if (!responseText) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Gemini API tidak mengembalikan respons teks. Silakan coba lagi."
            }, {
                status: 502
            });
        }
        const result = parseGeminiJson(responseText);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            result,
            modelUsed: model
        });
    } catch (err) {
        console.error("Error in /api/correct:", err);
        const message = err instanceof Error ? err.message : "Terjadi kesalahan pada server.";
        const isAuthError = /api[_\s-]?key|unauthenticated|permission_denied|401|403/i.test(message);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: isAuthError ? "GEMINI_API_KEY tidak valid atau tidak memiliki izin akses. Periksa kembali API Key Anda di Google AI Studio." : `Gagal memproses koreksi dengan Gemini AI: ${message}`
        }, {
            status: isAuthError ? 401 : 500
        });
    }
}
}),"[project]/src/lib/geminiPrompt.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CORRECTION_MODES",
    ()=>CORRECTION_MODES,
    "PKL_SYSTEM_INSTRUCTION",
    ()=>PKL_SYSTEM_INSTRUCTION,
    "buildUserPrompt",
    ()=>buildUserPrompt
]);
const PKL_SYSTEM_INSTRUCTION = "Kamu adalah Dosen Pembimbing dan Editor Akademik profesional di Indonesia. Kamu akan menerima teks lengkap hasil ekstraksi dari file Microsoft Word laporan Praktik Kerja Lapangan (PKL). Koreksi laporan tersebut berdasarkan kaidah EYD V, ubah kata ganti subjektif ('saya', 'aku', 'kami') menjadi objektif ('penulis'), perbaiki struktur kalimat tidak efektif, dan cek konsistensi antara Bab I (Rumusan Masalah) hingga Bab IV (Kesimpulan). Berikan output terstruktur berisi: (1) Skor Kelayakan Laporan (0-100), (2) Daftar Revisi Per Bagian (Kalimat Asli -> Perbaikan -> Penjelasan), (3) Catatan Struktur & Sistematika PKL, serta (4) Teks Lengkap Hasil Revisi.";
const CORRECTION_MODES = [
    {
        id: "eyd",
        label: "EYD V & Typo",
        description: "Ejaan yang Disempurnakan Edisi V, tanda baca, huruf kapital, kata baku KBBI, dan kesalahan ketik."
    },
    {
        id: "gaya_bahasa",
        label: "Gaya Bahasa Akademik",
        description: "Ubah kata ganti subjektif (saya/aku/kami) menjadi objektif ('penulis') dan perbaiki kalimat tidak efektif."
    },
    {
        id: "sistematika",
        label: "Sistematika Bab PKL",
        description: "Cek kelengkapan struktur bab serta konsistensi antara Bab I (Rumusan Masalah) hingga Bab IV (Kesimpulan)."
    },
    {
        id: "menyeluruh",
        label: "Koreksi Menyeluruh",
        description: "Gabungan lengkap seluruh aspek EYD V, gaya bahasa ilmiah, efektivitas kalimat, dan sistematika PKL."
    }
];
function buildUserPrompt(documentText, modes, fileName) {
    const activeModes = modes.length === 0 || modes.includes("menyeluruh") ? CORRECTION_MODES : CORRECTION_MODES.filter((m)=>modes.includes(m.id));
    const focusList = activeModes.map((m)=>`- ${m.label}: ${m.description}`).join("\n");
    return `Berikut adalah naskah lengkap laporan Praktik Kerja Lapangan (PKL) yang diekstrak dari file Word (${fileName || "dokumen.docx"}).

FOKUS KOREKSI YANG DIPILIH PENGGUNA:
${focusList}

INSTRUKSI TAMBAHAN OUTPUT:
1. Berikan skorKelayakan (angka bulat 0-100), predikat (misal: "Sangat Baik / Siap Sidang", "Baik / Revisi Minor", "Cukup / Perlu Revisi Sedang", "Kurang / Revisi Mayor"), dan ringkasanEksekutif.
2. Pada daftarRevisi, cantumkan temuan spesifik per bagian/bab dengan format kalimatAsli, perbaikan, penjelasan, bagian (misal: "Bab I - Latar Belakang"), dan kategori ("EYD V" | "Kata Ganti" | "Kalimat Efektif" | "Sistematika" | "Lainnya").
3. Pada catatanSistematika, evaluasi konsistensi antara Bab I (Rumusan Masalah/Tujuan) hingga Bab IV (Kesimpulan/Saran), detail per bab (Bab I, Bab II, Bab III, Bab IV, dll.), serta saranUmum.
4. Pada teksLengkapHasilRevisi, tulis ulang seluruh teks laporan dari awal hingga akhir dalam format Markdown yang rapi (pertahankan heading bab '#', subbab '##', daftar poin '-' / '1.', serta tabel Markdown '| ... |' jika ada), dengan seluruh perbaikan EYD V, kata ganti menjadi 'penulis', dan kalimat efektif sudah diterapkan tanpa memotong isi laporan.

NASKAH LAPORAN PKL:
"""
${documentText}
"""`;
}
}),"[externals]/buffer [external] (buffer, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),"[externals]/child_process [external] (child_process, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("child_process", () => require("child_process"));

module.exports = mod;
}),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/events [external] (events, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),"[externals]/fs [external] (fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),"[externals]/fs/promises [external] (fs/promises, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs/promises", () => require("fs/promises"));

module.exports = mod;
}),"[externals]/http [external] (http, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),"[externals]/https [external] (https, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),"[externals]/net [external] (net, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/node:stream/promises [external] (node:stream/promises, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream/promises", () => require("node:stream/promises"));

module.exports = mod;
}),"[externals]/os [external] (os, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),"[externals]/process [external] (process, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("process", () => require("process"));

module.exports = mod;
}),"[externals]/querystring [external] (querystring, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("querystring", () => require("querystring"));

module.exports = mod;
}),"[externals]/stream [external] (stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),"[externals]/tls [external] (tls, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),"[externals]/url [external] (url, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),"[externals]/util [external] (util, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),"[externals]/zlib [external] (zlib, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__10uitkbw50-xm._.js.map