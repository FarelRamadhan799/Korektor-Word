"use client";

import { useRef, useState, type DragEvent } from "react";
import {
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  ListChecks,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import type { DocxExtractionStats } from "@/types/correction";

interface DocxDropzoneProps {
  fileName: string | null;
  fileSize: number | null;
  stats: DocxExtractionStats | null;
  isReading: boolean;
  onFileSelected: (file: File) => void;
  onClearFile: () => void;
  onLoadSample: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocxDropzone({
  fileName,
  fileSize,
  stats,
  isReading,
  onFileSelected,
  onClearFile,
  onLoadSample,
}: DocxDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);

  function validateAndEmit(file: File | undefined) {
    if (!file) return;
    const isDocx =
      file.name.toLowerCase().endsWith(".docx") ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (!isDocx) {
      setDropError(
        `Format file "${file.name}" tidak didukung. Harap unggah file Microsoft Word (.docx).`
      );
      return;
    }

    setDropError(null);
    onFileSelected(file);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndEmit(file);
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => {
          validateAndEmit(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {!fileName ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`group cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
            isDragging
              ? "border-indigo-500 bg-indigo-50/70"
              : "border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30"
          }`}
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 transition group-hover:scale-105">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Seret &amp; Lepas file laporan PKL (`.docx`) ke sini
          </p>
          <p className="mt-1 text-xs text-slate-500">
            atau klik untuk memilih file Microsoft Word dari komputer Anda.
            Heading bab, daftar poin, dan tabel akan diekstrak otomatis dengan{" "}
            <span className="font-medium text-slate-700">mammoth.js</span>.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-slate-200">
              Pilih File .docx
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLoadSample();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Muat Contoh Naskah PKL
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {fileName}
                </p>
                <p className="text-xs text-slate-500">
                  {fileSize ? formatBytes(fileSize) : "Naskah contoh"} &bull;{" "}
                  {isReading
                    ? "Sedang mengekstrak isi dokumen..."
                    : "Berhasil diekstrak"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Ganti File
              </button>
              <button
                type="button"
                onClick={onClearFile}
                title="Hapus dokumen"
                className="rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {stats && (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                <FileText className="h-3.5 w-3.5 text-indigo-600" />
                {stats.wordCount.toLocaleString("id-ID")} kata
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                <ListChecks className="h-3.5 w-3.5 text-emerald-600" />
                {stats.headingCount} heading &bull; {stats.listCount} daftar poin
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                <FileSpreadsheet className="h-3.5 w-3.5 text-amber-600" />
                {stats.tableCount} tabel
              </span>
            </div>
          )}
        </div>
      )}

      {dropError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{dropError}</span>
        </div>
      )}
    </div>
  );
}
