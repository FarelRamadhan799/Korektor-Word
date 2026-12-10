"use client";

import { useState, useSyncExternalStore } from "react";
import { GraduationCap } from "lucide-react";
import { ConfigBar } from "@/components/ConfigBar";
import { LeftDocumentPanel } from "@/components/LeftDocumentPanel";
import { ProcessStepper } from "@/components/ProcessStepper";
import { RightAnalysisPanel } from "@/components/RightAnalysisPanel";
import { extractDocxFile } from "@/lib/docxExtractor";
import { SAMPLE_PKL_REPORT } from "@/lib/samplePkl";
import type {
  CorrectionModeId,
  CorrectionResult,
  DocxExtractionStats,
  GeminiModel,
  ProcessStage,
} from "@/types/correction";

const STORAGE_API_KEY = "pkl_gemini_api_key";
const STORAGE_MODEL_KEY = "pkl_gemini_model";
const LOCAL_STORAGE_EVENT = "pkl-local-storage-sync";

function subscribeToLocalStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LOCAL_STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LOCAL_STORAGE_EVENT, callback);
  };
}

function readStoredApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_API_KEY) ?? "";
  } catch {
    return "";
  }
}

function readStoredModel(): GeminiModel {
  try {
    const saved = localStorage.getItem(STORAGE_MODEL_KEY);
    return saved === "gemini-3.8-flash" ? "gemini-3.8-flash" : "gemini-2.5-flash";
  } catch {
    return "gemini-2.5-flash";
  }
}

export default function HomePage() {
  const apiKey = useSyncExternalStore(
    subscribeToLocalStorage,
    readStoredApiKey,
    () => ""
  );
  const model = useSyncExternalStore<GeminiModel>(
    subscribeToLocalStorage,
    readStoredModel,
    () => "gemini-2.5-flash"
  );
  const [selectedModes, setSelectedModes] = useState<CorrectionModeId[]>([
    "menyeluruh",
  ]);

  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [stats, setStats] = useState<DocxExtractionStats | null>(null);
  const [sourceText, setSourceText] = useState("");

  const [stage, setStage] = useState<ProcessStage>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CorrectionResult | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);

  function handleApiKeyChange(value: string) {
    try {
      localStorage.setItem(STORAGE_API_KEY, value);
      window.dispatchEvent(new Event(LOCAL_STORAGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }

  function handleClearApiKey() {
    try {
      localStorage.removeItem(STORAGE_API_KEY);
      window.dispatchEvent(new Event(LOCAL_STORAGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }

  function handleModelChange(nextModel: GeminiModel) {
    try {
      localStorage.setItem(STORAGE_MODEL_KEY, nextModel);
      window.dispatchEvent(new Event(LOCAL_STORAGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }

  function handleToggleMode(modeId: CorrectionModeId) {
    setSelectedModes((prev) => {
      if (modeId === "menyeluruh") {
        return prev.includes("menyeluruh") ? ["eyd"] : ["menyeluruh"];
      }

      const withoutComprehensive = prev.filter((id) => id !== "menyeluruh");
      const exists = withoutComprehensive.includes(modeId);
      const next = exists
        ? withoutComprehensive.filter((id) => id !== modeId)
        : [...withoutComprehensive, modeId];

      return next.length === 0 ? ["menyeluruh"] : next;
    });
  }

  async function handleFileSelected(file: File) {
    setFileName(file.name);
    setFileSize(file.size);
    setResult(null);
    setModelUsed(null);
    setErrorMessage(null);
    setStage("reading_docx");

    try {
      const extracted = await extractDocxFile(file);
      setSourceText(extracted.markdownText);
      setStats(extracted.stats);
      setStage("idle");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal membaca file .docx. Pastikan file tidak rusak atau terenkripsi.";
      setErrorMessage(msg);
      setStage("error");
    }
  }

  function handleClearFile() {
    setFileName(null);
    setFileSize(null);
    setStats(null);
    setSourceText("");
    setResult(null);
    setModelUsed(null);
    setErrorMessage(null);
    setStage("idle");
  }

  function handleLoadSample() {
    const words = SAMPLE_PKL_REPORT.trim().split(/\s+/).filter(Boolean).length;
    setFileName("Contoh-Laporan-PKL.docx (Simulasi)");
    setFileSize(null);
    setSourceText(SAMPLE_PKL_REPORT);
    setStats({
      wordCount: words,
      charCount: SAMPLE_PKL_REPORT.length,
      paragraphCount: 15,
      headingCount: 12,
      listCount: 2,
      tableCount: 1,
      detectedChapters: [
        "BAB I PENDAHULUAN",
        "BAB II GAMBARAN UMUM PERUSAHAAN",
        "BAB III PELAKSANAAN DAN PEMBAHASAN",
        "BAB IV PENUTUP",
      ],
    });
    setResult(null);
    setModelUsed(null);
    setErrorMessage(null);
    setStage("idle");
  }

  async function handleRunCorrection() {
    if (!apiKey.trim()) {
      setErrorMessage(
        "Silakan masukkan GEMINI_API_KEY terlebih dahulu pada panel konfigurasi di atas."
      );
      setStage("error");
      return;
    }

    if (!sourceText.trim()) {
      setErrorMessage(
        "Belum ada teks laporan PKL. Unggah file .docx terlebih dahulu."
      );
      setStage("error");
      return;
    }

    setErrorMessage(null);
    setStage("analyzing_gemini");

    try {
      const res = await fetch("/api/correct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          model,
          text: sourceText,
          modes: selectedModes,
          fileName: fileName ?? undefined,
        }),
      });

      const data = (await res.json()) as {
        result?: CorrectionResult;
        modelUsed?: string;
        error?: string;
      };

      if (!res.ok || !data.result) {
        throw new Error(
          data.error || "Gagal mendapatkan hasil koreksi dari Gemini AI."
        );
      }

      setResult(data.result);
      setModelUsed(data.modelUsed ?? model);
      setStage("done");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi Gemini AI.";
      setErrorMessage(msg);
      setStage("error");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                Asisten Korektor Otomatis Laporan PKL
              </h1>
              <p className="text-xs text-slate-500">
                Ekstraksi Microsoft Word (`.docx`) dengan{" "}
                <span className="font-semibold text-slate-700">mammoth.js</span>{" "}
                &amp; koreksi akademik oleh{" "}
                <span className="font-semibold text-indigo-600">
                  Google Gemini AI
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700 ring-1 ring-indigo-200">
              Standar EYD V &amp; Sistematika Bab I&ndash;IV
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] space-y-4 px-4 py-5 sm:px-6">
        <ConfigBar
          apiKey={apiKey}
          onApiKeyChange={handleApiKeyChange}
          onClearApiKey={handleClearApiKey}
          model={model}
          onModelChange={handleModelChange}
          selectedModes={selectedModes}
          onToggleMode={handleToggleMode}
        />

        <ProcessStepper stage={stage} errorMessage={errorMessage} />

        {/* Split-Screen Workspace */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <LeftDocumentPanel
            fileName={fileName}
            fileSize={fileSize}
            stats={stats}
            sourceText={sourceText}
            revisedText={result?.teksLengkapHasilRevisi ?? null}
            stage={stage}
            onSourceTextChange={setSourceText}
            onFileSelected={handleFileSelected}
            onClearFile={handleClearFile}
            onLoadSample={handleLoadSample}
            onRunCorrection={handleRunCorrection}
          />

          <RightAnalysisPanel
            result={result}
            stage={stage}
            modelUsed={modelUsed}
            originalFileName={fileName}
          />
        </div>
      </main>
    </div>
  );
}
