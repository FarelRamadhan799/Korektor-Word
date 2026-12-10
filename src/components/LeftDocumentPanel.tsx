"use client";

import { useState } from "react";
import {
  BookOpen,
  Columns2,
  FileCheck2,
  FileEdit,
  Loader2,
  Sparkles,
} from "lucide-react";
import { DocxDropzone } from "@/components/DocxDropzone";
import type { DocxExtractionStats, ProcessStage } from "@/types/correction";

interface LeftDocumentPanelProps {
  fileName: string | null;
  fileSize: number | null;
  stats: DocxExtractionStats | null;
  sourceText: string;
  revisedText: string | null;
  stage: ProcessStage;
  onSourceTextChange: (text: string) => void;
  onFileSelected: (file: File) => void;
  onClearFile: () => void;
  onLoadSample: () => void;
  onRunCorrection: () => void;
}

type EditorViewMode = "before" | "after" | "compare";

export function LeftDocumentPanel({
  fileName,
  fileSize,
  stats,
  sourceText,
  revisedText,
  stage,
  onSourceTextChange,
  onFileSelected,
  onClearFile,
  onLoadSample,
  onRunCorrection,
}: LeftDocumentPanelProps) {
  const [viewMode, setViewMode] = useState<EditorViewMode>("before");

  const isReading = stage === "reading_docx";
  const isAnalyzing = stage === "analyzing_gemini";
  const canAnalyze = sourceText.trim().length > 0 && !isReading && !isAnalyzing;

  const effectiveViewMode: EditorViewMode =
    !revisedText && viewMode !== "before" ? "before" : viewMode;

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Dokumen Laporan PKL
            </h2>
            <p className="text-xs text-slate-500">
              Pratinjau &amp; editor teks hasil ekstraksi `.docx`
            </p>
          </div>
        </div>

        {/* Before / After / Compare toggle */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode("before")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition ${
              effectiveViewMode === "before"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <FileEdit className="h-3.5 w-3.5" />
            Sebelum
          </button>
          <button
            type="button"
            disabled={!revisedText}
            onClick={() => setViewMode("after")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
              effectiveViewMode === "after"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            Sesudah
          </button>
          <button
            type="button"
            disabled={!revisedText}
            onClick={() => setViewMode("compare")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
              effectiveViewMode === "compare"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Bandingkan
          </button>
        </div>
      </div>

      {/* Uploader & Detected Chapters */}
      <div className="space-y-3 border-b border-slate-100 p-4 sm:px-5">
        <DocxDropzone
          fileName={fileName}
          fileSize={fileSize}
          stats={stats}
          isReading={isReading}
          onFileSelected={onFileSelected}
          onClearFile={onClearFile}
          onLoadSample={onLoadSample}
        />

        {stats && stats.detectedChapters.length > 0 && (
          <div className="rounded-xl bg-slate-50 px-3 py-2">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Bab &amp; Bagian Terdeteksi ({stats.detectedChapters.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {stats.detectedChapters.map((chap, idx) => (
                <span
                  key={`${chap}-${idx}`}
                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200"
                >
                  {chap}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Editor Area */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {effectiveViewMode === "before" && (
          <div className="flex flex-1 flex-col">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-slate-700">
                Teks Sebelum Koreksi (Dapat diedit manual sebelum analisis)
              </span>
              <span>{sourceText.length.toLocaleString("id-ID")} karakter</span>
            </div>
            <textarea
              value={sourceText}
              onChange={(e) => onSourceTextChange(e.target.value)}
              placeholder="Unggah file .docx di atas atau tempel teks laporan PKL Anda di sini untuk diperiksa..."
              className="min-h-[380px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        )}

        {effectiveViewMode === "after" && revisedText && (
          <div className="flex flex-1 flex-col">
            <div className="mb-1.5 flex items-center justify-between text-xs text-emerald-700">
              <span className="font-semibold">
                Teks Sesudah Koreksi (Hasil Revisi Gemini AI)
              </span>
              <span>{revisedText.length.toLocaleString("id-ID")} karakter</span>
            </div>
            <textarea
              readOnly
              value={revisedText}
              className="min-h-[380px] flex-1 resize-y rounded-xl border border-emerald-200 bg-emerald-50/30 p-3.5 font-mono text-xs leading-relaxed text-slate-800 focus:outline-none"
            />
          </div>
        )}

        {effectiveViewMode === "compare" && revisedText && (
          <div className="grid flex-1 gap-3 md:grid-cols-2">
            <div className="flex flex-col">
              <span className="mb-1.5 text-xs font-semibold text-slate-600">
                Sebelum Koreksi (Asli)
              </span>
              <textarea
                readOnly
                value={sourceText}
                className="min-h-[380px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 focus:outline-none"
              />
            </div>
            <div className="flex flex-col">
              <span className="mb-1.5 text-xs font-semibold text-emerald-700">
                Sesudah Koreksi (Revisi)
              </span>
              <textarea
                readOnly
                value={revisedText}
                className="min-h-[380px] flex-1 resize-y rounded-xl border border-emerald-200 bg-emerald-50/30 p-3 font-mono text-xs leading-relaxed text-slate-800 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Primary Action Button */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Pastikan seluruh bab (Bab I s.d. Bab IV) sudah terbaca di pratinjau.
          </p>
          <button
            type="button"
            disabled={!canAnalyze}
            onClick={onRunCorrection}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menganalisis dengan Gemini AI...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Koreksi Laporan PKL
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
