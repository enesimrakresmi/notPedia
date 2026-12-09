"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, Copy, Check, ExternalLink, RotateCcw } from "lucide-react";
import { SummarizeResponse } from "@/lib/types";
import {
  ResearchVisual,
  toPortableResearchMarkdown,
} from "@/components/ResearchVisual";

const OUTPUT_LANGUAGE_LABELS: Record<string, string> = {
  tr: "Türkçe",
  en: "English",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  source: "Kaynakların dili",
};

interface ResultCardProps {
  data: SummarizeResponse;
  onReset: () => void;
  isStreaming: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  data,
  onReset,
  isStreaming,
}) => {
  const [copied, setCopied] = useState(false);
  const portableLanguage =
    data.outputLanguage === "source"
      ? data.sources[0]?.language ?? "tr"
      : data.outputLanguage;

  const handleDownload = () => {
    try {
      const cleanTitle = (data.title || "wikipedia-ozet")
        .toLowerCase()
        .replace(/[^a-z0-9ğüşıöç]/gi, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      const fileName = `${cleanTitle}-wikinot.md`;
      const sourceMetadata = data.sources
        .map(
          (source) =>
            `  - title: ${JSON.stringify(source.title)}\n    url: ${JSON.stringify(source.url)}`
        )
        .join("\n");

      const fileHeader = `---
baslik: ${JSON.stringify(data.title)}
sources:
${sourceMetadata}
dil: ${JSON.stringify(data.outputLanguage)}
model: ${JSON.stringify(data.model || "auto")}
tarih: "${new Date().toISOString().split("T")[0]}"
---

# ${data.title} - Wikipedia Notları

${data.sources.map((source, index) => `> [${index + 1}] ${source.title}: ${source.url}`).join("\n")}

> Hazırlayan: WikiNot  

---

`;

      const fullContent =
        fileHeader + toPortableResearchMarkdown(data.markdown, portableLanguage);
      const blob = new Blob([fullContent], { type: "text/markdown;charset=utf-8" });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("İndirme hatası:", err);
      alert("Dosya indirilemedi.");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        toPortableResearchMarkdown(data.markdown, portableLanguage)
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Kopyalama başarısız oldu.");
    }
  };

  const canExport = data.isComplete && !isStreaming && Boolean(data.markdown);

  return (
    <div className="w-full max-w-3xl mx-auto mt-6 bg-neutral-950 border border-neutral-800 rounded-lg overflow-hidden">
      {/* Üst Bilgi & Eylemler */}
      <div className="p-4 border-b border-neutral-800 bg-neutral-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div>
          <div className="flex items-center gap-2 text-neutral-400 mb-1">
            <span className="uppercase text-[11px] font-semibold tracking-wider text-neutral-300">
              {OUTPUT_LANGUAGE_LABELS[data.outputLanguage] || data.outputLanguage || "Türkçe"}
            </span>
            {data.wordCount && (
              <>
                <span>•</span>
                <span>{data.wordCount} kelime</span>
              </>
            )}
            {!data.isComplete && !isStreaming && (
              <>
                <span>•</span>
                <span className="font-medium text-red-300">Yanıt eksik</span>
              </>
            )}
            {data.model && (
              <>
                <span>•</span>
                <span title={data.model} className="font-mono">
                  {data.modelName || data.model}
                </span>
              </>
            )}
            <span>•</span>
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-1 text-neutral-400 underline underline-offset-2 hover:text-white">
                Kaynaklar ({data.sources.length})
                <ExternalLink className="w-3 h-3" />
              </summary>
              <ul className="absolute left-0 top-full z-20 mt-2 max-h-56 w-72 max-w-[80vw] space-y-2 overflow-auto rounded-lg border border-neutral-800 bg-neutral-950 p-3 shadow-xl">
                {data.sources.map((source, index) => (
                  <li key={source.url} className="text-xs">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2 text-neutral-300 hover:text-white"
                    >
                      <span className="shrink-0 font-mono text-neutral-600">[{index + 1}]</span>
                      <span className="min-w-0 break-words underline underline-offset-2">
                        {source.title}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </div>

          <h2 className="text-lg font-bold text-white tracking-tight">
            {data.title}
          </h2>
          {!isStreaming && data.usage !== undefined && (
            <p className="mt-1 text-[10px] text-neutral-500" aria-live="polite">
              {data.usage ? (
                <>
                  Token kullanımı:{" "}
                  {data.usage.promptTokens !== undefined
                    ? `${data.usage.promptTokens.toLocaleString("tr-TR")} giriş`
                    : "giriş bilgisi yok"}
                  {" · "}
                  {data.usage.completionTokens !== undefined
                    ? `${data.usage.completionTokens.toLocaleString("tr-TR")} çıkış`
                    : "çıkış bilgisi yok"}
                  {data.usage.totalTokens !== undefined &&
                    ` · ${data.usage.totalTokens.toLocaleString("tr-TR")} toplam`}
                </>
              ) : (
                "EVREN bu istekte token kullanım bilgisini paylaşmadı."
              )}
            </p>
          )}
        </div>

        {/* Eylemler */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            disabled={!canExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-neutral-400" />
                <span>Kopyala</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            disabled={!canExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white hover:bg-neutral-200 text-black font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-black" />
            <span>İndir .md</span>
          </button>

          <button
            onClick={onReset}
            disabled={isStreaming}
            title="Yeni not çıkar"
            className="p-1.5 rounded text-neutral-500 hover:text-neutral-300 hover:bg-neutral-900 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Markdown İçerik */}
      <div className="p-5 sm:p-8">
        {data.markdown.includes("```research-ui") && (
          <p className="mb-5 rounded-lg border border-neutral-800 bg-neutral-900/40 px-4 py-3 text-xs leading-relaxed text-neutral-400">
            Bu yanıt, kaynaklardaki bilgilere göre grafik, tablo veya zaman çizelgesi gibi arayüz bileşenleri gösterebilir. Fotoğraf ya da yapay zekâ ile üretilmiş görsel oluşturulmaz.
          </p>
        )}
        {!data.isComplete && !isStreaming && (
          <p className="mb-5 rounded-lg border border-red-900/70 bg-red-950/20 px-4 py-3 text-xs leading-relaxed text-red-200">
            Akış tamamlanmadan kesildi. Bu kısmi yanıt eksik olabilir; tamamlanmış bir araştırma için tekrar deneyin.
          </p>
        )}
        <article className="prose prose-invert prose-neutral max-w-none prose-headings:font-semibold prose-headings:text-white prose-h1:mb-5 prose-h1:border-b prose-h1:border-neutral-800 prose-h1:pb-4 prose-h1:text-2xl prose-h2:mt-9 prose-h2:border-b prose-h2:border-neutral-800 prose-h2:pb-2 prose-h2:text-lg prose-h3:mt-6 prose-h3:text-base prose-p:text-neutral-300 prose-p:leading-8 prose-li:text-neutral-300 prose-strong:text-white prose-blockquote:border-l-neutral-700 prose-blockquote:text-neutral-400 prose-code:text-neutral-200 prose-code:bg-neutral-900 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
          {data.markdown ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                pre: ({ children }) => <>{children}</>,
                code: ({ className, children, ...props }) => {
                  const language = /language-([a-z0-9-]+)/i.exec(className || "")?.[1];
                  if (language === "research-ui") {
                    return (
                      <ResearchVisual
                        content={String(children).replace(/\n$/, "")}
                        isStreaming={isStreaming}
                      />
                    );
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
            {data.markdown}
            </ReactMarkdown>
          ) : (
            <p className="text-sm text-neutral-500" aria-live="polite">
              Araştırma metni oluşturuluyor…
            </p>
          )}
        </article>
      </div>
    </div>
  );
};
