export type GeminiModel = "gemini-2.5-flash" | "gemini-3.8-flash";

export type CorrectionModeId =
  | "eyd"
  | "gaya_bahasa"
  | "sistematika"
  | "menyeluruh";

export type ProcessStage =
  | "idle"
  | "reading_docx"
  | "analyzing_gemini"
  | "done"
  | "error";

export interface RevisionItem {
  bagian: string;
  kategori: "EYD V" | "Kata Ganti" | "Kalimat Efektif" | "Sistematika" | "Lainnya";
  kalimatAsli: string;
  perbaikan: string;
  penjelasan: string;
}

export interface ChapterStructureNote {
  bab: string;
  status: "Lengkap" | "Perlu Perbaikan" | "Kurang / Tidak Ditemukan";
  catatan: string;
}

export interface CorrectionResult {
  skorKelayakan: number;
  predikat: string;
  ringkasanEksekutif: string;
  daftarRevisi: RevisionItem[];
  catatanSistematika: {
    konsistensiBab1KeBab4: string;
    detailPerBab: ChapterStructureNote[];
    saranUmum: string[];
  };
  teksLengkapHasilRevisi: string;
}

export interface DocxExtractionStats {
  wordCount: number;
  charCount: number;
  paragraphCount: number;
  headingCount: number;
  listCount: number;
  tableCount: number;
  detectedChapters: string[];
}

export interface DocxExtractionResult {
  markdownText: string;
  plainText: string;
  htmlPreview: string;
  stats: DocxExtractionStats;
}
