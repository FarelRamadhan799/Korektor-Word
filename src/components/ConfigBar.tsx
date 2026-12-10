"use client";

import { useState } from "react";
import {
  CheckSquare,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  SlidersHorizontal,
  Square,
  Trash2,
} from "lucide-react";
import { CORRECTION_MODES } from "@/lib/geminiPrompt";
import type { CorrectionModeId, GeminiModel } from "@/types/correction";

interface ConfigBarProps {
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  onClearApiKey: () => void;
  model: GeminiModel;
  onModelChange: (model: GeminiModel) => void;
  selectedModes: CorrectionModeId[];
  onToggleMode: (mode: CorrectionModeId) => void;
}

export function ConfigBar({
  apiKey,
  onApiKeyChange,
  onClearApiKey,
  model,
  onModelChange,
  selectedModes,
  onToggleMode,
}: ConfigBarProps) {
  const [showKey, setShowKey] = useState(false);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* API Key Input */}
        <div className="lg:col-span-5">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="gemini-api-key"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
              GEMINI_API_KEY
            </label>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                apiKey.trim()
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
              }`}
            >
              {apiKey.trim() ? "Tersimpan di localStorage" : "Belum diisi"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <input
                id="gemini-api-key"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder="Tempel AIza... dari Google AI Studio"
                autoComplete="off"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                title={showKey ? "Sembunyikan API Key" : "Tampilkan API Key"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {apiKey && (
              <button
                type="button"
                onClick={onClearApiKey}
                title="Hapus API Key dari localStorage"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Disimpan lokal di browser Anda. Tidak pernah disimpan permanen di server.
          </p>
        </div>

        {/* Model Selector */}
        <div className="lg:col-span-3">
          <label
            htmlFor="gemini-model-select"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            <Cpu className="h-3.5 w-3.5 text-indigo-600" />
            Model Gemini
          </label>
          <select
            id="gemini-model-select"
            value={model}
            onChange={(e) => onModelChange(e.target.value as GeminiModel)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="gemini-2.5-flash">
              gemini-2.5-flash (Cepat &amp; Default)
            </option>
            <option value="gemini-3.8-flash">
              gemini-3.8-flash (Dokumen Sangat Panjang)
            </option>
          </select>
          <p className="mt-1.5 text-xs text-slate-500">
            {model === "gemini-2.5-flash"
              ? "Ideal untuk koreksi cepat hingga puluhan halaman."
              : "Penalaran paling mendalam untuk naskah kompleks."}
          </p>
        </div>

        {/* Filter Mode Koreksi */}
        <div className="lg:col-span-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
            Filter Mode Koreksi
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {CORRECTION_MODES.map((mode) => {
              const checked = selectedModes.includes(mode.id);
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onToggleMode(mode.id)}
                  title={mode.description}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition ${
                    checked
                      ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                      : "border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-indigo-600" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span className="truncate">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
