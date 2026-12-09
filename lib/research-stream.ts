import { ResearchStreamEvent } from "./types";

const OUTPUT_LANGUAGES = new Set(["tr", "en", "de", "fr", "es", "source"]);

function isSource(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    typeof value.title === "string" &&
    "url" in value &&
    typeof value.url === "string" &&
    "language" in value &&
    typeof value.language === "string"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTokenUsage(value: unknown): boolean {
  if (!isRecord(value)) return false;
  for (const key of ["promptTokens", "completionTokens", "totalTokens"]) {
    const tokens = value[key];
    if (
      tokens !== undefined &&
      (typeof tokens !== "number" || !Number.isInteger(tokens) || tokens < 0)
    ) {
      return false;
    }
  }
  return true;
}

function isResearchStreamEvent(value: unknown): value is ResearchStreamEvent {
  if (typeof value !== "object" || value === null || !("type" in value)) {
    return false;
  }

  switch (value.type) {
    case "status":
      return "phase" in value && (value.phase === "article" || value.phase === "generation");
    case "metadata":
      return (
        "title" in value &&
        typeof value.title === "string" &&
        "sources" in value &&
        Array.isArray(value.sources) &&
        value.sources.length > 0 &&
        value.sources.every(isSource) &&
        "outputLanguage" in value &&
        typeof value.outputLanguage === "string" &&
        OUTPUT_LANGUAGES.has(value.outputLanguage) &&
        "model" in value &&
        typeof value.model === "string" &&
        "modelName" in value &&
        typeof value.modelName === "string"
      );
    case "delta":
      return "text" in value && typeof value.text === "string";
    case "done":
      return (
        "characterCount" in value &&
        typeof value.characterCount === "number" &&
        "wordCount" in value &&
        typeof value.wordCount === "number" &&
        "usage" in value &&
        (value.usage === null || isTokenUsage(value.usage))
      );
    case "error":
      return "message" in value && typeof value.message === "string";
    default:
      return false;
  }
}

export async function consumeResearchStream(
  response: Response,
  onEvent: (event: ResearchStreamEvent) => void
): Promise<void> {
  if (!response.body) {
    throw new Error("Sunucudan yanıt akışı alınamadı.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;

  const consumeEvent = (rawEvent: string) => {
    const data = rawEvent
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data) return;

    let event: unknown;
    try {
      event = JSON.parse(data);
    } catch {
      throw new Error("Sunucudan geçersiz bir yanıt akışı alındı.");
    }

    if (!isResearchStreamEvent(event)) {
      throw new Error("Sunucudan desteklenmeyen bir yanıt olayı alındı.");
    }
    if (event.type === "done") completed = true;
    if (event.type === "error") throw new Error(event.message);
    onEvent(event);
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      buffer = buffer.replace(/\r\n/g, "\n");

      let eventBoundary = buffer.indexOf("\n\n");
      while (eventBoundary !== -1) {
        consumeEvent(buffer.slice(0, eventBoundary));
        buffer = buffer.slice(eventBoundary + 2);
        eventBoundary = buffer.indexOf("\n\n");
      }

      if (done) break;
    }

    if (buffer.trim()) consumeEvent(buffer);
  } finally {
    reader.releaseLock();
  }

  if (!completed) {
    throw new Error("Yanıt tamamlanmadan akış kesildi. Lütfen tekrar deneyin.");
  }
}
