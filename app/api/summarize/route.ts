import { NextRequest, NextResponse } from "next/server";
import { fetchWikipediaArticle } from "@/lib/wikipedia";
import {
  formatEvrenModelName,
  listAvailableEvrenModels,
  streamSummaryWithEvren,
} from "@/lib/evren";
import {
  MAX_RESEARCH_SOURCES,
  OutputLanguage,
  ResearchSource,
  ResearchStreamEvent,
  SummarizeRequest,
} from "@/lib/types";

export const maxDuration = 240;

const OUTPUT_LANGUAGES = new Set(["tr", "en", "de", "fr", "es", "source"]);

function isOutputLanguage(value: unknown): value is OutputLanguage {
  return typeof value === "string" && OUTPUT_LANGUAGES.has(value);
}

function isSummarizeRequest(value: unknown): value is SummarizeRequest {
  if (typeof value !== "object" || value === null) return false;
  return (
    "sources" in value &&
    Array.isArray(value.sources) &&
    value.sources.every((source) => typeof source === "string") &&
    "model" in value &&
    typeof value.model === "string" &&
    "outputLanguage" in value &&
    isOutputLanguage(value.outputLanguage) &&
    (!("question" in value) || typeof value.question === "string")
  );
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "Geçersiz istek gövdesi. Kaynakları, çıktı dilini ve modeli JSON olarak gönderin.",
      400
    );
  }

  if (!isSummarizeRequest(body) || !body.model.trim()) {
    return errorResponse("Kaynaklar, çıktı dili ve kullanılabilir model seçimi gereklidir.", 400);
  }
  const sourceUrls = Array.from(
    new Set(body.sources.map((source) => source.trim()).filter(Boolean))
  );
  if (!sourceUrls.length || sourceUrls.length > MAX_RESEARCH_SOURCES) {
    return errorResponse(
      `1 ile ${MAX_RESEARCH_SOURCES} arasında Wikipedia kaynağı ekleyin.`,
      400
    );
  }
  if ((body.question?.trim().length ?? 0) > 1000) {
    return errorResponse("Araştırma odağı en fazla 1000 karakter olabilir.", 400);
  }

  let availableModels: Awaited<ReturnType<typeof listAvailableEvrenModels>>;
  try {
    availableModels = await listAvailableEvrenModels();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "EVREN model listesi doğrulanamadı.";
    return errorResponse(message, 503);
  }

  const selectedModel = availableModels.find((model) => model.id === body.model);
  if (!selectedModel) {
    return errorResponse(
      "Seçilen model artık kullanılabilir değil. Model listesini yenileyip tekrar deneyin.",
      400
    );
  }

  const abortController = new AbortController();
  let streamClosed = false;
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: ResearchStreamEvent) => {
        if (!streamClosed) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        }
      };

      request.signal.addEventListener(
        "abort",
        () => abortController.abort(),
        { once: true }
      );

      void (async () => {
        try {
          send({ type: "status", phase: "article" });
          const articles = await Promise.all(
            sourceUrls.map(async (url, index) => {
              try {
                return await fetchWikipediaArticle(url);
              } catch (error) {
                const reason =
                  error instanceof Error ? error.message : "Kaynak okunamadı.";
                throw new Error(`Kaynak ${index + 1} alınamadı: ${reason}`);
              }
            })
          );
          const sources: ResearchSource[] = articles.map((article) => ({
            title: article.title,
            url: article.canonicalUrl,
            language: article.language,
          }));
          const title =
            articles.length === 1
              ? articles[0].title
              : `${articles.length} kaynakla araştırma`;
          send({
            type: "metadata",
            title,
            sources,
            outputLanguage: body.outputLanguage,
            model: body.model,
            modelName: selectedModel.name || formatEvrenModelName(body.model),
          });
          send({ type: "status", phase: "generation" });

          const result = await streamSummaryWithEvren(
            articles,
            body.model,
            selectedModel.contextWindow,
            body.question?.trim() ?? "",
            body.outputLanguage,
            (text) => send({ type: "delta", text }),
            abortController.signal,
            undefined,
            selectedModel.capabilities.some(
              (capability) => capability.toLowerCase() === "reasoning_effort"
            )
              ? "low"
              : undefined
          );
          const wordCount = result.text.split(/\s+/).filter(Boolean).length;
          send({
            type: "done",
            characterCount: result.text.length,
            wordCount,
            usage: result.usage,
          });
        } catch (error) {
          if (!abortController.signal.aborted) {
            send({
              type: "error",
              message:
                error instanceof Error
                  ? error.message
                  : "Araştırma sırasında beklenmeyen bir hata oluştu.",
            });
          }
        } finally {
          if (!streamClosed) {
            streamClosed = true;
            controller.close();
          }
        }
      })();
    },
    cancel() {
      streamClosed = true;
      abortController.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
