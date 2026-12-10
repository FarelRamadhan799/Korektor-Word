"use client";

import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import type { ProcessStage } from "@/types/correction";

interface ProcessStepperProps {
  stage: ProcessStage;
  errorMessage?: string | null;
}

const STEPS: Array<{ id: ProcessStage; label: string }> = [
  { id: "reading_docx", label: "Membaca file .docx..." },
  { id: "analyzing_gemini", label: "Menganalisis dengan Gemini AI..." },
  { id: "done", label: "Selesai" },
];

export function ProcessStepper({ stage, errorMessage }: ProcessStepperProps) {
  function getStepStatus(stepId: ProcessStage) {
    if (stage === "idle") return "pending";

    if (stage === "reading_docx") {
      return stepId === "reading_docx" ? "active" : "pending";
    }

    if (stage === "analyzing_gemini") {
      if (stepId === "reading_docx") return "done";
      if (stepId === "analyzing_gemini") return "active";
      return "pending";
    }

    if (stage === "done") {
      return "done";
    }

    if (stage === "error") {
      if (stepId === "reading_docx") return "done";
      if (stepId === "analyzing_gemini") return "error";
      return "pending";
    }

    return "pending";
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          {STEPS.map((step, index) => {
            const status = getStepStatus(step.id);
            return (
              <div key={step.id} className="flex items-center gap-2">
                {status === "done" && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
                {status === "active" && (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
                )}
                {status === "error" && (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                )}
                {status === "pending" && (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                )}
                <span
                  className={`text-xs font-medium ${
                    status === "done"
                      ? "text-emerald-700"
                      : status === "active"
                      ? "font-semibold text-indigo-700"
                      : status === "error"
                      ? "font-semibold text-rose-700"
                      : "text-slate-400"
                  }`}
                >
                  {step.label}
                </span>
                {index < STEPS.length - 1 && (
                  <span className="hidden text-slate-300 sm:inline">&rarr;</span>
                )}
              </div>
            );
          })}
        </div>

        <span className="text-[11px] font-medium text-slate-400">
          {stage === "idle" && "Siap memproses laporan PKL"}
          {stage === "reading_docx" && "Ekstraksi struktur Word..."}
          {stage === "analyzing_gemini" && "Evaluasi EYD V & konsistensi bab..."}
          {stage === "done" && "Koreksi selesai & siap diekspor"}
          {stage === "error" && "Proses terhenti"}
        </span>
      </div>

      {stage === "error" && errorMessage && (
        <div className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {errorMessage}
        </div>
      )}
    </div>
  );
}
