"use client";

import React, { useState } from "react";

type CalloutBlock = {
  type: "callout";
  tone: "key" | "warning" | "source";
  title: string;
  body: string;
};

type StatsBlock = {
  type: "stats";
  title: string;
  items: Array<{ label: string; value: string; detail: string }>;
};

type ChartBlock = {
  type: "chart";
  chart: "bar" | "line";
  title: string;
  unit: string;
  data: Array<{ label: string; value: number }>;
};

type ComparisonBlock = {
  type: "comparison";
  title: string;
  columns: string[];
  rows: string[][];
};

type TimelineBlock = {
  type: "timeline";
  title: string;
  events: Array<{ date: string; title: string; description: string }>;
};

type FlowBlock = {
  type: "flow";
  title: string;
  steps: Array<{ title: string; description: string }>;
};

type FormulaBlock = {
  type: "formula";
  title: string;
  expression: string;
  explanation: string;
};

type ResearchBlock =
  | CalloutBlock
  | StatsBlock
  | ChartBlock
  | ComparisonBlock
  | TimelineBlock
  | FlowBlock
  | FormulaBlock;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function text(value: unknown, maxLength = 500): string | null {
  return typeof value === "string" && value.trim()
    ? value.trim().slice(0, maxLength)
    : null;
}

function parseResearchBlock(input: string): ResearchBlock | null {
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    return null;
  }
  if (!isRecord(value) || typeof value.type !== "string") return null;

  if (value.type === "callout") {
    const title = text(value.title, 120);
    const body = text(value.body);
    const tone =
      value.tone === "warning" || value.tone === "source" ? value.tone : "key";
    return title && body ? { type: "callout", tone, title, body } : null;
  }

  if (value.type === "stats" && Array.isArray(value.items)) {
    const title = text(value.title, 120);
    const items = value.items.slice(0, 4).flatMap((item) => {
      if (!isRecord(item)) return [];
      const label = text(item.label, 80);
      const valueText = text(item.value, 80);
      const detail = text(item.detail, 180) ?? "";
      return label && valueText ? [{ label, value: valueText, detail }] : [];
    });
    return title && items.length
      ? { type: "stats", title, items }
      : null;
  }

  if (value.type === "chart" && Array.isArray(value.data)) {
    const title = text(value.title, 120);
    const data = value.data.slice(0, 8).flatMap((item) => {
      if (!isRecord(item) || typeof item.value !== "number") return [];
      const label = text(item.label, 40);
      return label && Number.isFinite(item.value)
        ? [{ label, value: item.value }]
        : [];
    });
    const chart = value.chart === "line" ? "line" : "bar";
    return title && data.length >= 2
      ? {
          type: "chart",
          chart,
          title,
          unit: text(value.unit, 30) ?? "",
          data,
        }
      : null;
  }

  if (value.type === "comparison" && Array.isArray(value.columns) && Array.isArray(value.rows)) {
    const title = text(value.title, 120);
    const columns = value.columns
      .slice(0, 5)
      .map((column) => text(column, 60))
      .filter((column): column is string => column !== null);
    const rows = value.rows.slice(0, 12).flatMap((row) => {
      if (!Array.isArray(row)) return [];
      const cells = row.slice(0, columns.length).map((cell) => text(cell, 180) ?? "—");
      return cells.length === columns.length ? [cells] : [];
    });
    return title &&
      columns.length >= 2 &&
      columns.length === Math.min(value.columns.length, 5) &&
      rows.length
      ? {
          type: "comparison",
          title,
          columns,
          rows,
        }
      : null;
  }

  if (value.type === "timeline" && Array.isArray(value.events)) {
    const title = text(value.title, 120);
    const events = value.events.slice(0, 10).flatMap((event) => {
      if (!isRecord(event)) return [];
      const date = text(event.date, 80);
      const eventTitle = text(event.title, 120);
      const description = text(event.description, 240) ?? "";
      return date && eventTitle ? [{ date, title: eventTitle, description }] : [];
    });
    return title && events.length >= 2
      ? { type: "timeline", title, events }
      : null;
  }

  if (value.type === "flow" && Array.isArray(value.steps)) {
    const title = text(value.title, 120);
    const steps = value.steps.slice(0, 8).flatMap((step) => {
      if (!isRecord(step)) return [];
      const stepTitle = text(step.title, 120);
      const description = text(step.description, 240) ?? "";
      return stepTitle ? [{ title: stepTitle, description }] : [];
    });
    return title && steps.length >= 2 ? { type: "flow", title, steps } : null;
  }

  if (value.type === "formula") {
    const title = text(value.title, 120);
    const expression = text(value.expression, 240);
    const explanation = text(value.explanation, 500);
    return title && expression && explanation
      ? { type: "formula", title, expression, explanation }
      : null;
  }

  return null;
}

function tableCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function markdownTable(columns: string[], rows: string[][]): string {
  return [
    `| ${columns.map(tableCell).join(" | ")} |`,
    `| ${columns.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(tableCell).join(" | ")} |`),
  ].join("\n");
}

const TABLE_LABELS: Record<
  string,
  { indicator: string; value: string; details: string; category: string; date: string; event: string; description: string }
> = {
  tr: {
    indicator: "Gösterge",
    value: "Değer",
    details: "Açıklama",
    category: "Dönem/Kategori",
    date: "Tarih",
    event: "Olay",
    description: "Açıklama",
  },
  en: {
    indicator: "Indicator",
    value: "Value",
    details: "Details",
    category: "Period/Category",
    date: "Date",
    event: "Event",
    description: "Description",
  },
  de: {
    indicator: "Kennzahl",
    value: "Wert",
    details: "Details",
    category: "Zeitraum/Kategorie",
    date: "Datum",
    event: "Ereignis",
    description: "Beschreibung",
  },
  fr: {
    indicator: "Indicateur",
    value: "Valeur",
    details: "Détails",
    category: "Période/Catégorie",
    date: "Date",
    event: "Événement",
    description: "Description",
  },
  es: {
    indicator: "Indicador",
    value: "Valor",
    details: "Detalles",
    category: "Periodo/Categoría",
    date: "Fecha",
    event: "Evento",
    description: "Descripción",
  },
};

function researchBlockToMarkdown(block: ResearchBlock, language: string): string {
  const labels = TABLE_LABELS[language] ?? TABLE_LABELS.tr;
  if (block.type === "callout") {
    return `> **${block.title}**\n>\n> ${block.body.replace(/\r?\n/g, "\n> ")}`;
  }
  if (block.type === "stats") {
    return `**${block.title}**\n\n${markdownTable(
      [labels.indicator, labels.value, labels.details],
      block.items.map((item) => [item.label, item.value, item.detail || "—"])
    )}`;
  }
  if (block.type === "chart") {
    return `**${block.title}**\n\n${markdownTable(
      [labels.category, `${labels.value}${block.unit ? ` (${block.unit})` : ""}`],
      block.data.map((item) => [item.label, String(item.value)])
    )}`;
  }
  if (block.type === "comparison") {
    return `**${block.title}**\n\n${markdownTable(block.columns, block.rows)}`;
  }
  if (block.type === "timeline") {
    return `**${block.title}**\n\n${markdownTable(
      [labels.date, labels.event, labels.description],
      block.events.map((event) => [event.date, event.title, event.description || "—"])
    )}`;
  }
  if (block.type === "flow") {
    return `**${block.title}**\n\n${block.steps
      .map((step, index) =>
        `${index + 1}. **${step.title}**${step.description ? ` — ${step.description}` : ""}`
      )
      .join("\n")}`;
  }
  return `**${block.title}**\n\n\`${block.expression}\`\n\n${block.explanation}`;
}

export function toPortableResearchMarkdown(markdown: string, language = "tr"): string {
  return markdown.replace(
    /```research-ui[ \t]*\r?\n([\s\S]*?)```/gi,
    (_fence, content: string) => {
      const block = parseResearchBlock(content);
      return block
        ? researchBlockToMarkdown(block, language)
        : "> [Görsel bileşen Markdown biçimine dönüştürülemedi.]";
    }
  );
}

const cardClass =
  "research-enter my-6 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950/80 shadow-sm";
const titleClass = "text-sm font-semibold tracking-wide text-neutral-100";

function ChartCard({ block }: { block: ChartBlock }) {
  const [chartType, setChartType] = useState(block.chart);
  const width = 640;
  const plot = { left: 48, right: 620, top: 24, bottom: 220 };
  const values = block.data.map((point) => point.value);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const range = max - min || 1;
  const zeroY = plot.top + (max / range) * (plot.bottom - plot.top);
  const slot = (plot.right - plot.left) / block.data.length;
  const points = block.data.map((point, index) => ({
    x: plot.left + slot * (index + 0.5),
    y:
      plot.top +
      ((max - point.value) / range) * (plot.bottom - plot.top),
    point,
  }));
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  return (
    <section className={cardClass} aria-label={block.title}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 px-4 py-3">
        <h3 className={titleClass}>{block.title}</h3>
        <div className="flex rounded-md border border-neutral-800 p-0.5" role="group" aria-label="Grafik görünümü">
          {(["bar", "line"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setChartType(type)}
              aria-pressed={chartType === type}
              className={`rounded px-2.5 py-1 text-[11px] transition-colors ${
                chartType === type
                  ? "bg-neutral-200 text-neutral-950"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              {type === "bar" ? "Sütun" : "Çizgi"}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto px-3 py-4">
        <svg
          viewBox={`0 0 ${width} 270`}
          role="img"
          aria-label={`${block.title}: ${block.data.map((item) => `${item.label} ${item.value}${block.unit}`).join(", ")}`}
          className="min-w-[480px] w-full"
        >
          {[0, 0.5, 1].map((fraction) => {
            const y = plot.top + fraction * (plot.bottom - plot.top);
            return (
              <g key={fraction}>
                <line
                  x1={plot.left}
                  x2={plot.right}
                  y1={y}
                  y2={y}
                  stroke={fraction === 1 ? "#525252" : "#262626"}
                  strokeDasharray={fraction === 1 ? undefined : "3 5"}
                />
                <text
                  x={plot.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#a3a3a3"
                  fontSize="10"
                >
                  {fraction === 0 ? max : fraction === 0.5 ? (max + min) / 2 : min}
                </text>
              </g>
            );
          })}
          {chartType === "bar" &&
            points.map(({ x, point }) => {
              const y =
                plot.top + ((max - point.value) / range) * (plot.bottom - plot.top);
              const barHeight = Math.max(2, Math.abs(zeroY - y));
              const barY = point.value >= 0 ? y : zeroY;
              return (
                <g key={point.label} tabIndex={0} role="img">
                  <title>{`${point.label}: ${point.value}${block.unit}`}</title>
                  <rect
                    x={x - Math.min(26, slot * 0.28)}
                    y={barY}
                    width={Math.min(52, slot * 0.56)}
                    height={barHeight}
                    rx="3"
                    fill="#3b82f6"
                    opacity="0.88"
                  />
                  <text
                    x={x}
                    y={barY - 5}
                    textAnchor="middle"
                    fill="#e5e5e5"
                    fontSize="10"
                  >
                    {point.value}
                  </text>
                  <text
                    x={x}
                    y={plot.bottom + 22}
                    textAnchor="middle"
                    fill="#a3a3a3"
                    fontSize="10"
                  >
                    {point.label.slice(0, 14)}
                  </text>
                </g>
              );
            })}
          {chartType === "line" && (
            <>
              <path d={linePath} fill="none" stroke="#3b82f6" strokeWidth="3" />
              {points.map(({ x, y, point }) => (
                <g key={point.label} tabIndex={0} role="img">
                  <title>{`${point.label}: ${point.value}${block.unit}`}</title>
                  <circle cx={x} cy={y} r="5" fill="#3b82f6" stroke="#e5e5e5" strokeWidth="2" />
                  <text x={x} y={plot.bottom + 22} textAnchor="middle" fill="#a3a3a3" fontSize="10">
                    {point.label.slice(0, 14)}
                  </text>
                  <text x={x} y={y - 10} textAnchor="middle" fill="#e5e5e5" fontSize="10">
                    {point.value}
                  </text>
                </g>
              ))}
            </>
          )}
        </svg>
        {block.unit && <p className="mt-1 text-right text-[10px] text-neutral-500">Birim: {block.unit}</p>}
      </div>
    </section>
  );
}

function RenderResearchBlock({ block }: { block: ResearchBlock }) {
  if (block.type === "chart") return <ChartCard block={block} />;

  if (block.type === "callout") {
    const toneClass =
      block.tone === "warning"
        ? "border-red-900/80 bg-red-950/20"
        : block.tone === "source"
          ? "border-blue-900/80 bg-blue-950/20"
          : "border-emerald-900/80 bg-emerald-950/20";
    return (
      <aside className={`${cardClass} ${toneClass} p-4`} aria-label={block.title}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400">{block.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-neutral-200">{block.body}</p>
      </aside>
    );
  }

  if (block.type === "stats") {
    return (
      <section className={cardClass} aria-label={block.title}>
        <h3 className={`border-b border-neutral-800 px-4 py-3 ${titleClass}`}>{block.title}</h3>
        <div className="grid gap-px bg-neutral-800 sm:grid-cols-2 lg:grid-cols-4">
          {block.items.map((item) => (
            <div key={item.label} className="min-w-0 bg-neutral-950 p-4">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">{item.label}</p>
              <p className="mt-1 break-words text-xl font-semibold tabular-nums text-neutral-100">{item.value}</p>
              {item.detail && <p className="mt-1 text-xs leading-relaxed text-neutral-400">{item.detail}</p>}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (block.type === "comparison") {
    return (
      <section className={cardClass} aria-label={block.title}>
        <h3 className={`border-b border-neutral-800 px-4 py-3 ${titleClass}`}>{block.title}</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead className="bg-neutral-900/70 text-neutral-300">
              <tr>{block.columns.map((column) => <th key={column} scope="col" className="px-4 py-3 font-semibold">{column}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={`${row[0]}-${rowIndex}`} className="border-t border-neutral-800 text-neutral-300">
                  {row.map((cell, cellIndex) => (
                    <td key={`${cellIndex}-${cell}`} className={`px-4 py-3 leading-relaxed ${cellIndex === 0 ? "font-medium text-neutral-100" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  if (block.type === "timeline") {
    return (
      <section className={cardClass} aria-label={block.title}>
        <h3 className={`border-b border-neutral-800 px-4 py-3 ${titleClass}`}>{block.title}</h3>
        <ol className="space-y-0 px-5 py-4">
          {block.events.map((event, index) => (
            <li key={`${event.date}-${event.title}`} className="relative grid grid-cols-[auto_1fr] gap-x-4 pb-6 last:pb-0">
              {index < block.events.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-3 h-full w-px bg-neutral-700" />}
              <span aria-hidden="true" className="relative mt-1.5 h-3 w-3 rounded-full border-2 border-blue-400 bg-neutral-950" />
              <div>
                <p className="text-xs font-medium text-blue-300">{event.date}</p>
                <h4 className="mt-1 text-sm font-semibold text-neutral-100">{event.title}</h4>
                {event.description && <p className="mt-1 text-xs leading-relaxed text-neutral-400">{event.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  if (block.type === "flow") {
    return (
      <section className={cardClass} aria-label={block.title}>
        <h3 className={`border-b border-neutral-800 px-4 py-3 ${titleClass}`}>{block.title}</h3>
        <ol className="grid gap-3 p-4 md:grid-cols-2">
          {block.steps.map((step, index) => (
            <li key={`${index}-${step.title}`} className="flex gap-3 rounded-lg border border-neutral-800 bg-neutral-900/40 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-950 text-xs font-semibold text-blue-300">{index + 1}</span>
              <div>
                <h4 className="text-sm font-semibold text-neutral-100">{step.title}</h4>
                {step.description && <p className="mt-1 text-xs leading-relaxed text-neutral-400">{step.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section className={cardClass} aria-label={block.title}>
      <h3 className={`border-b border-neutral-800 px-4 py-3 ${titleClass}`}>{block.title}</h3>
      <div className="p-4">
        <p className="overflow-x-auto rounded-lg bg-neutral-900 px-4 py-5 font-mono text-lg text-blue-200">{block.expression}</p>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300">{block.explanation}</p>
      </div>
    </section>
  );
}

export function ResearchVisual({ content, isStreaming }: { content: string; isStreaming: boolean }) {
  const block = parseResearchBlock(content);

  if (!block) {
    return isStreaming ? (
      <div className={`${cardClass} flex items-center gap-3 px-4 py-4 text-xs text-neutral-400`} role="status">
        <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
        Grafik veya tablo bileşeni okunuyor…
      </div>
    ) : (
      <div className={`${cardClass} px-4 py-3 text-xs text-neutral-500`}>
        Bu grafik veya tablo bileşeni gösterilemedi; metin yanıtı kullanılabilir.
      </div>
    );
  }

  return <RenderResearchBlock block={block} />;
}
