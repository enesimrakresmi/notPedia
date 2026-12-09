"use client";

import React from "react";
import { Loader2 } from "lucide-react";

type LoadingPhase = "starting" | "article" | "generation";

const STAGE_LABELS: Record<LoadingPhase, string> = {
  starting: "EVREN model kataloğuna bağlanılıyor…",
  article: "Wikipedia kaynakları okunuyor…",
  generation: "Araştırma yazılıyor; gerekiyorsa grafik veya tablo hazırlanıyor…",
};

export const LoadingState: React.FC<{ phase: LoadingPhase }> = ({ phase }) => {
  return (
    <div className="w-full max-w-3xl mx-auto mt-5 p-4 rounded-lg bg-neutral-950 border border-neutral-800 text-xs" role="status" aria-live="polite">
      <div className="flex items-center gap-2.5 text-neutral-300">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-neutral-400" aria-hidden="true" />
        <span>{STAGE_LABELS[phase]}</span>
      </div>
      <div className="mt-3 h-1 w-full overflow-hidden rounded bg-neutral-900">
        <div className="h-full w-1/3 motion-safe:animate-[research-progress_1.6s_ease-in-out_infinite] rounded bg-blue-400" />
      </div>
    </div>
  );
};
