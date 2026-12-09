"use client";

import React, { useState } from "react";
import { Loader2, X, ClipboardPaste, RefreshCw, Plus, Trash2 } from "lucide-react";
import {
  AvailableModel,
  MAX_RESEARCH_SOURCES,
  OutputLanguage,
} from "@/lib/types";

interface SearchBarProps {
  sources: string[];
  onSourcesChange: (sources: string[]) => void;
  onSubmit: (e?: React.FormEvent) => void;
  isLoading: boolean;
  models: AvailableModel[];
  selectedModel: string;
  onModelChange: (model: string) => void;
  modelsLoading: boolean;
  modelsError: string | null;
  onRefreshModels: () => void;
  question: string;
  onQuestionChange: (question: string) => void;
  outputLanguage: OutputLanguage;
  onOutputLanguageChange: (language: OutputLanguage) => void;
}

const OUTPUT_LANGUAGE_OPTIONS: Array<{ value: OutputLanguage; label: string }> = [
  { value: "tr", label: "Türkçe" },
  { value: "en", label: "English" },
  { value: "de", label: "Deutsch" },
  { value: "fr", label: "Français" },
  { value: "es", label: "Español" },
  { value: "source", label: "Kaynakların dili" },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  sources,
  onSourcesChange,
  onSubmit,
  isLoading,
  models,
  selectedModel,
  onModelChange,
  modelsLoading,
  modelsError,
  onRefreshModels,
  question,
  onQuestionChange,
  outputLanguage,
  onOutputLanguageChange,
}) => {
  const [pasteNotice, setPasteNotice] = useState(false);
  const activeModel = models.find((model) => model.id === selectedModel);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sources.some((source) => source.trim()) || !selectedModel || isLoading) return;
    onSubmit(e);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onSourcesChange([text.trim(), ...sources.slice(1)]);
        setPasteNotice(true);
        setTimeout(() => setPasteNotice(false), 1500);
      }
    } catch {
      // Pano izni yoksa
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      <form onSubmit={handleSubmit} className="w-full">
        <div className="space-y-2">
          {sources.map((source, index) => (
            <div
              key={index}
              className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 p-1.5 shadow-sm transition-colors focus-within:border-neutral-500"
            >
              <span className="w-6 shrink-0 text-center font-mono text-[10px] text-neutral-600">
                {index + 1}
              </span>
              <input
                type="url"
                value={source}
                onChange={(event) =>
                  onSourcesChange(
                    sources.map((current, sourceIndex) =>
                      sourceIndex === index ? event.target.value : current
                    )
                  )
                }
                placeholder={
                  index === 0
                    ? "Wikipedia makale bağlantısı"
                    : `Wikipedia kaynak ${index + 1}`
                }
                aria-label={`Wikipedia kaynağı ${index + 1}`}
                disabled={isLoading}
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none disabled:opacity-50"
                autoFocus={index === 0}
              />
              {sources.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onSourcesChange(sources.filter((_, sourceIndex) => sourceIndex !== index))
                  }
                  disabled={isLoading}
                  aria-label={`Kaynak ${index + 1} sil`}
                  className="rounded p-1.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-white disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              {sources.length === 1 && source && (
                <button
                  type="button"
                  onClick={() => onSourcesChange([""])}
                  disabled={isLoading}
                  title="Temizle"
                  aria-label="Kaynağı temizle"
                  className="rounded p-1.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-white disabled:opacity-50"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            {sources.length < MAX_RESEARCH_SOURCES && (
              <button
                type="button"
                onClick={() => onSourcesChange([...sources, ""])}
                disabled={isLoading}
                className="inline-flex items-center gap-1 rounded-md border border-neutral-800 px-2.5 py-1.5 text-xs text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white disabled:opacity-50"
              >
                <Plus className="h-3 w-3" />
                Kaynak ekle
              </button>
            )}
            <button
              type="button"
              onClick={handlePaste}
              title="Panodan Yapıştır"
              className="hidden items-center gap-1 rounded px-2 py-1.5 text-xs text-neutral-500 transition-colors hover:bg-neutral-900 hover:text-white sm:flex"
            >
              <ClipboardPaste className="h-3 w-3" />
              <span>{pasteNotice ? "Yapıştırıldı" : "Panodan yapıştır"}</span>
            </button>
            <span className="text-[10px] text-neutral-600">
              {sources.filter((source) => source.trim()).length}/{MAX_RESEARCH_SOURCES} kaynak
            </span>
          </div>
          <button
            type="submit"
            disabled={!sources.some((source) => source.trim()) || !selectedModel || isLoading || modelsLoading}
            className="flex items-center gap-1.5 rounded bg-white px-3.5 py-2 text-xs font-medium text-black transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Hazırlanıyor...</span>
              </>
            ) : (
              <span>Araştırmayı başlat</span>
            )}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="research-model" className="mb-1.5 block text-[11px] text-neutral-500">
              AI modeli
            </label>
            <select
              id="research-model"
              value={selectedModel}
              onChange={(event) => onModelChange(event.target.value)}
              disabled={modelsLoading || isLoading || models.length === 0}
              className="w-full min-w-0 rounded-md border border-neutral-800 bg-neutral-950 px-2.5 py-2 text-xs text-neutral-200 outline-none transition-colors hover:border-neutral-700 focus:border-neutral-500 disabled:opacity-50"
            >
              {modelsLoading && <option value="">Modeller yükleniyor…</option>}
              {!modelsLoading &&
                models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.id === "auto"
                      ? "EVREN Auto Router — önerilen"
                      : `${model.name}${model.name === model.id ? "" : ` (${model.id})`}`}
                  </option>
                ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="output-language" className="mb-1.5 block text-[11px] text-neutral-500">
              Yanıt dili
            </label>
            <select
              id="output-language"
              value={outputLanguage}
              onChange={(event) => {
                const language = OUTPUT_LANGUAGE_OPTIONS.find(
                  (option) => option.value === event.target.value
                );
                if (language) onOutputLanguageChange(language.value);
              }}
              disabled={isLoading}
              className="w-full min-w-0 rounded-md border border-neutral-800 bg-neutral-950 px-2.5 py-2 text-xs text-neutral-200 outline-none transition-colors hover:border-neutral-700 focus:border-neutral-500 disabled:opacity-50"
            >
              {OUTPUT_LANGUAGE_OPTIONS.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {activeModel && (
          <div className="mt-2 rounded-md border border-neutral-900 bg-neutral-950/60 px-3 py-2">
            <p className="text-[11px] leading-relaxed text-neutral-400">
              <span className="mr-1.5 font-medium text-neutral-300">
                {activeModel.profileSource === "estimated"
                  ? "Tahmini model profili:"
                  : activeModel.profileSource === "capabilities"
                    ? "EVREN yetenekleri:"
                  : activeModel.profileSource === "unavailable"
                    ? "Model bilgisi:"
                    : "Model profili:"}
              </span>
              {activeModel.profile}
            </p>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-neutral-600">
              {activeModel.provider && <span>Sağlayıcı: {activeModel.provider}</span>}
              {activeModel.contextWindow && (
                <span>
                  Bağlam: {activeModel.contextWindow.toLocaleString("tr-TR")} token
                </span>
              )}
              {activeModel.profileSource === "estimated" && (
                <span>Kesin performans testi değildir.</span>
              )}
              {activeModel.profileSource === "capabilities" && (
                <span>EVREN kalite/benchmark puanı sunmuyor; bağlam uzunluğu tek başına kalite ölçüsü değildir.</span>
              )}
            </div>
          </div>
        )}
        {models.length > 1 && (
          <details className="mt-2 px-1">
            <summary className="w-fit cursor-pointer select-none text-[11px] text-neutral-500 transition-colors hover:text-neutral-300">
              Modelleri yetenek ve bağlam boyutuna göre karşılaştır
            </summary>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {models.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => onModelChange(model.id)}
                  disabled={isLoading}
                  aria-pressed={model.id === selectedModel}
                  className={`rounded-lg border p-3 text-left transition-colors disabled:opacity-50 ${
                    model.id === selectedModel
                      ? "border-neutral-500 bg-neutral-900/70"
                      : "border-neutral-900 bg-neutral-950/50 hover:border-neutral-700"
                  }`}
                >
                  <span className="flex items-start justify-between gap-2 text-xs font-medium text-neutral-200">
                    <span>{model.name}</span>
                    {model.id === "auto" && (
                      <span className="shrink-0 rounded bg-blue-950 px-1.5 py-0.5 text-[9px] text-blue-200">
                        Önerilen
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[10px] leading-relaxed text-neutral-500">
                    {model.profile}
                  </span>
                  {model.contextWindow && (
                    <span className="mt-2 block text-[10px] text-neutral-600">
                      Bağlam penceresi: {model.contextWindow.toLocaleString("tr-TR")} token
                    </span>
                  )}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-neutral-600">
              EVREN bu katalogda benchmark puanı sunmuyor. Yetenek ve bağlam bilgileri kalite sıralaması değildir.
            </p>
          </details>
        )}
        {modelsError && (
          <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-xs">
            <span className="text-red-400" role="status">{modelsError}</span>
            <button
              type="button"
              onClick={onRefreshModels}
              disabled={modelsLoading || isLoading}
              className="inline-flex items-center gap-1 text-neutral-300 underline underline-offset-2 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className="h-3 w-3" />
              Yenile
            </button>
          </div>
        )}
        {modelsLoading && (
          <p className="mt-2 flex items-center gap-2 px-1 text-xs text-neutral-500" role="status">
            <Loader2 className="h-3 w-3 animate-spin" />
            EVREN modelleri kontrol ediliyor…
          </p>
        )}
        {!modelsLoading && !modelsError && models.length === 0 && (
          <p className="mt-2 px-1 text-xs text-neutral-500">Kullanılabilir metin modeli bulunamadı.</p>
        )}
        <details className="group mt-3 px-1">
          <summary className="w-fit cursor-pointer select-none text-xs text-neutral-500 transition-colors hover:text-neutral-300">
            Araştırma odağı ekle <span className="text-neutral-600">(isteğe bağlı)</span>
          </summary>
          <label htmlFor="research-question" className="sr-only">
            Araştırma sorusu veya odak
          </label>
          <textarea
            id="research-question"
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            maxLength={1000}
            rows={2}
            disabled={isLoading}
            placeholder="Bu makalede özellikle neyi araştırmamı istersin?"
            className="mt-2 w-full resize-y rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs leading-relaxed text-neutral-200 placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none disabled:opacity-50"
          />
          <p className="mt-1 text-right text-[10px] text-neutral-600">{question.length}/1000</p>
        </details>
      </form>
    </div>
  );
};
