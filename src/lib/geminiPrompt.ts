import type { CorrectionModeId } from "@/types/correction";

export const PKL_SYSTEM_INSTRUCTION =
  "Kamu adalah Dosen Pembimbing dan Editor Akademik profesional di Indonesia. Kamu akan menerima teks lengkap hasil ekstraksi dari file Microsoft Word laporan Praktik Kerja Lapangan (PKL). Koreksi laporan tersebut berdasarkan kaidah EYD V, ubah kata ganti subjektif ('saya', 'aku', 'kami') menjadi objektif ('penulis'), perbaiki struktur kalimat tidak efektif, dan cek konsistensi antara Bab I (Rumusan Masalah) hingga Bab IV (Kesimpulan). Berikan output terstruktur berisi: (1) Skor Kelayakan Laporan (0-100), (2) Daftar Revisi Per Bagian (Kalimat Asli -> Perbaikan -> Penjelasan), (3) Catatan Struktur & Sistematika PKL, serta (4) Teks Lengkap Hasil Revisi.";

export const CORRECTION_MODES: Array<{
  id: CorrectionModeId;
  label: string;
  description: string;
}> = [
  {
    id: "eyd",
    label: "EYD V & Typo",
    description:
      "Ejaan yang Disempurnakan Edisi V, tanda baca, huruf kapital, kata baku KBBI, dan kesalahan ketik.",
  },
  {
    id: "gaya_bahasa",
    label: "Gaya Bahasa Akademik",
    description:
      "Ubah kata ganti subjektif (saya/aku/kami) menjadi objektif ('penulis') dan perbaiki kalimat tidak efektif.",
  },
  {
    id: "sistematika",
    label: "Sistematika Bab PKL",
    description:
      "Cek kelengkapan struktur bab serta konsistensi antara Bab I (Rumusan Masalah) hingga Bab IV (Kesimpulan).",
  },
  {
    id: "menyeluruh",
    label: "Koreksi Menyeluruh",
    description:
      "Gabungan lengkap seluruh aspek EYD V, gaya bahasa ilmiah, efektivitas kalimat, dan sistematika PKL.",
  },
];

export function buildUserPrompt(
  documentText: string,
  modes: CorrectionModeId[],
  fileName?: string
): string {
  const activeModes =
    modes.length === 0 || modes.includes("menyeluruh")
      ? CORRECTION_MODES
      : CORRECTION_MODES.filter((m) => modes.includes(m.id));

  const focusList = activeModes
    .map((m) => `- ${m.label}: ${m.description}`)
    .join("\n");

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
