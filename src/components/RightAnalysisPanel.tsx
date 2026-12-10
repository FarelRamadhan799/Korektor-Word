"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileSearch,
  FileText,
  Layers,
  ListFilter,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { exportRevisedTextToDocx } from "@/lib/docxExporter";
import type { CorrectionResult, ProcessStage } from "@/types/correction";

interface RightAnalysisPanelProps {
  result: CorrectionResult | null;
  stage: ProcessStage;
  modelUsed: string | null;
  originalFileName: string | null;
}

type ResultTab = "revisions" | "structure" | "revised_text";

function getScoreStyle(score: number) {
  if (score >= 85) {
    return {
      ring: "text-emerald-600 border-emerald-200 bg-emerald-50",
      badge: "bg-emerald-100 text-emerald-800",
      bar: "bg-emerald-500",
    };
  }
  if (score >= 70) {
    return {
      ring: "text-indigo-600 border-indigo-200 bg-indigo-50",
      badge: "bg-indigo-100 text-indigo-800",
      bar: "bg-indigo-500",
    };
  }
  if (score >= 55) {
    return {
      ring: "text-amber-600 border-amber-200 bg-amber-50",
      badge: "bg-amber-100 text-amber-800",
      bar: "bg-amber-500",
    };
  }
  return {
    ring: "text-rose-600 border-rose-200 bg-rose-50",
    badge: "bg-rose-100 text-rose-800",
    bar: "bg-rose-500",
  };
}

function getCategoryBadge(kategori: string) {
  switch (kategori) {
    case "EYD V":
      return "bg-sky-50 text-sky-700 ring-sky-200";
    case "Kata Ganti":
      return "bg-purple-50 text-purple-700 ring-purple-200";
    case "Kalimat Efektif":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "Sistematika":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
}

export function RightAnalysisPanel({
  result,
  stage,
  modelUsed,
  originalFileName,
}: RightAnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("revisions");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const categories = useMemo(() => {
    if (!result) return ["Semua"];
    const unique = Array.from(
      new Set(result.daftarRevisi.map((item) => item.kategori))
    );
    return ["Semua", ...unique];
  }, [result]);

  const filteredRevisions = useMemo(() => {
    if (!result) return [];
    const q = searchQuery.trim().toLowerCase();
    return result.daftarRevisi.filter((item) => {
      const matchesCat =
        categoryFilter === "Semua" || item.kategori === categoryFilter;
      const matchesQuery =
        !q ||
        item.bagian.toLowerCase().includes(q) ||
        item.kalimatAsli.toLowerCase().includes(q) ||
        item.perbaikan.toLowerCase().includes(q) ||
        item.penjelasan.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [result, categoryFilter, searchQuery]);

  async function handleCopyRevisedText() {
    if (!result?.teksLengkapHasilRevisi) return;
    await navigator.clipboard.writeText(result.teksLengkapHasilRevisi);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExportDocx() {
    if (!result?.teksLengkapHasilRevisi) return;
    try {
      setExporting(true);
      await exportRevisedTextToDocx(
        result.teksLengkapHasilRevisi,
        originalFileName ?? undefined
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Hasil Analisis &amp; Koreksi Dosen Pembimbing AI
            </h2>
            <p className="text-xs text-slate-500">
              {modelUsed
                ? `Dianalisis dengan ${modelUsed}`
                : "Kaidah EYD V, objektivitas, kalimat efektif, & konsistensi bab"}
            </p>
          </div>
        </div>

        {result && (
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportDocx}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Ekspor ke .docx
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {stage === "analyzing_gemini" && (
          <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Dosen Pembimbing AI sedang memeriksa laporan...
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
              Gemini memeriksa EYD V, mengganti kata ganti subjektif menjadi{" "}
              <span className="font-semibold text-slate-700">&ldquo;penulis&rdquo;</span>,
              memperbaiki kalimat tidak efektif, dan memvalidasi konsistensi Bab I
              hingga Bab IV.
            </p>
          </div>
        )}

        {stage !== "analyzing_gemini" && !result && (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
              <FileSearch className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Belum Ada Hasil Analisis
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
              Unggah file Microsoft Word (`.docx`) di panel kiri, masukkan{" "}
              <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px]">
                GEMINI_API_KEY
              </code>
              , lalu klik <strong>Koreksi Laporan PKL</strong> untuk melihat:
            </p>
            <div className="mt-5 grid w-full max-w-lg grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                <p className="text-xs font-semibold text-slate-800">
                  1. Skor Kelayakan (0-100)
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Penilaian kesiapan sidang dan ringkasan eksekutif.
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                <p className="text-xs font-semibold text-slate-800">
                  2. Daftar Revisi Per Bagian
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Kalimat Asli &rarr; Perbaikan &rarr; Penjelasan kaidah.
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                <p className="text-xs font-semibold text-slate-800">
                  3. Struktur &amp; Sistematika PKL
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Cek konsistensi Bab I (Rumusan) sampai Bab IV (Kesimpulan).
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                <p className="text-xs font-semibold text-slate-800">
                  4. Teks Lengkap + Ekspor .docx
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Unduh naskah yang sudah direvisi dalam format Word baru.
                </p>
              </div>
            </div>
          </div>
        )}

        {stage !== "analyzing_gemini" && result && (
          <div className="flex flex-1 flex-col space-y-4">
            {/* Score Summary Card */}
            {(() => {
              const scoreStyle = getScoreStyle(result.skorKelayakan);
              return (
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div
                      className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border ${scoreStyle.ring}`}
                    >
                      <span className="text-2xl font-extrabold leading-none">
                        {result.skorKelayakan}
                      </span>
                      <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider opacity-80">
                        / 100
                      </span>
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                          <Award className="h-4 w-4 text-indigo-600" />
                          Skor Kelayakan Laporan
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${scoreStyle.badge}`}
                        >
                          {result.predikat}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all ${scoreStyle.bar}`}
                          style={{ width: `${result.skorKelayakan}%` }}
                        />
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {result.ringkasanEksekutif}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Result Sub-tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setActiveTab("revisions")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "revisions"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <ListFilter className="h-3.5 w-3.5" />
                Daftar Revisi ({result.daftarRevisi.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("structure")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "structure"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Struktur &amp; Sistematika
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("revised_text")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "revised_text"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Teks Lengkap Hasil Revisi
              </button>
            </div>

            {/* Tab 1: Daftar Revisi Per Bagian */}
            {activeTab === "revisions" && (
              <div className="flex flex-1 flex-col space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                          categoryFilter === cat
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari revisi..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none sm:w-48"
                    />
                  </div>
                </div>

                <div className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
                  {filteredRevisions.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                      Tidak ada item revisi yang cocok dengan filter saat ini.
                    </div>
                  ) : (
                    filteredRevisions.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {item.bagian}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ${getCategoryBadge(
                              item.kategori
                            )}`}
                          >
                            {item.kategori}
                          </span>
                        </div>

                        <div className="grid gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
                          <div>
                            <span className="font-semibold text-rose-700">
                              Kalimat Asli:
                            </span>
                            <p className="mt-0.5 text-slate-700 line-through decoration-rose-300">
                              {item.kalimatAsli}
                            </p>
                          </div>
                          <div className="flex items-start gap-1.5 border-t border-slate-200/70 pt-2">
                            <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <div>
                              <span className="font-semibold text-emerald-700">
                                Perbaikan:
                              </span>
                              <p className="mt-0.5 font-medium text-slate-900">
                                {item.perbaikan}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          <span className="font-semibold text-slate-700">
                            Penjelasan:
                          </span>{" "}
                          {item.penjelasan}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Struktur & Sistematika PKL */}
            {activeTab === "structure" && (
              <div className="max-h-[520px] space-y-4 overflow-y-auto pr-1">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-900">
                    Konsistensi Bab I (Rumusan Masalah) &rarr; Bab IV (Kesimpulan)
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {result.catatanSistematika.konsistensiBab1KeBab4}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    Evaluasi Kelengkapan Per Bab
                  </h4>
                  {result.catatanSistematika.detailPerBab.map((bab, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {bab.bab}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            bab.status === "Lengkap"
                              ? "bg-emerald-100 text-emerald-800"
                              : bab.status === "Perlu Perbaikan"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {bab.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {bab.catatan}
                      </p>
                    </div>
                  ))}
                </div>

                {result.catatanSistematika.saranUmum.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
                      Saran Umum Dosen Pembimbing
                    </h4>
                    <ul className="space-y-1.5">
                      {result.catatanSistematika.saranUmum.map((saran, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                          <span>{saran}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Teks Lengkap Hasil Revisi */}
            {activeTab === "revised_text" && (
              <div className="flex flex-1 flex-col space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600">
                    Naskah lengkap siap salin atau ekspor ke Microsoft Word (.docx)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyRevisedText}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="h-3.5 w-3.5" />
                          Salin Teks
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={exporting}
                      onClick={handleExportDocx}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Unduh .docx
                    </button>
                  </div>
                </div>

                <textarea
                  readOnly
                  value={result.teksLengkapHasilRevisi}
                  className="min-h-[430px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 focus:outline-none"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
