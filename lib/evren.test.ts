import assert from "node:assert/strict";
import test from "node:test";
import { listAvailableEvrenModels, streamSummaryWithEvren } from "./evren";

async function withEvrenEnvironment(
  run: () => Promise<void>,
  fetchMock: typeof fetch
) {
  const previousEnvironment = {
    apiKey: process.env.EVREN_API_KEY,
    baseUrl: process.env.EVREN_API_BASE_URL,
    model: process.env.EVREN_MODEL,
  };
  const originalFetch = globalThis.fetch;
  process.env.EVREN_API_KEY = "test-only-api-key";
  process.env.EVREN_API_BASE_URL = "https://evren-llmapi.ssyz.org.tr/v1/";
  process.env.EVREN_MODEL = "auto";
  globalThis.fetch = fetchMock;

  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
    if (previousEnvironment.apiKey === undefined) delete process.env.EVREN_API_KEY;
    else process.env.EVREN_API_KEY = previousEnvironment.apiKey;
    if (previousEnvironment.baseUrl === undefined) delete process.env.EVREN_API_BASE_URL;
    else process.env.EVREN_API_BASE_URL = previousEnvironment.baseUrl;
    if (previousEnvironment.model === undefined) delete process.env.EVREN_MODEL;
    else process.env.EVREN_MODEL = previousEnvironment.model;
  }
}

test("lists readable text models and filters OCR, decision-only, duplicate and offline models", async () => {
  let requestUrl = "";
  let requestHeaders: Headers | undefined;

  await withEvrenEnvironment(
    async () => {
      const models = await listAvailableEvrenModels();
      assert.deepEqual(models.map((model) => model.id), [
        "auto",
        "model-a",
        "qwen3-vl-30b",
      ]);
      assert.equal(models[0].name, "EVREN Auto Router");
      assert.equal(models[1].name, "Example Model");
      assert.equal(models[1].profile, "Reasoning and analysis");
      assert.equal(models[1].contextWindow, 32768);
      assert.equal(models[2].name, "Qwen3 VL 30B");
      assert.equal(models[2].profileSource, "capabilities");
      assert.equal(requestUrl, "https://evren-llmapi.ssyz.org.tr/v1/models");
      assert.equal(requestHeaders?.get("authorization"), "Bearer test-only-api-key");
    },
    async (input, init) => {
      requestUrl = String(input);
      requestHeaders = new Headers(init?.headers);
      return new Response(
        JSON.stringify({
          data: [
            { id: "auto" },
            {
              id: "model-a",
              name: "Example Model",
              description: "Reasoning and analysis",
              context_length: 32768,
            },
            { id: "model-a" },
            { id: "layout-ocr-model", name: "Document OCR", tasks: ["ocr"] },
            { id: "laya", name: "Laya", capabilities: ["text"] },
            { id: "decision-model", type: "decision", capabilities: ["text"] },
            { id: "qwen3-embedding-8b", capabilities: ["text"] },
            { id: "qwen3-reranker-8b", capabilities: ["text"] },
            { id: "qwen3-asr-1.7b", capabilities: ["audio", "text"] },
            { id: "qwen3-guard-4b", capabilities: ["text"] },
            { id: "voice-model", capabilities: ["audio", "text"] },
            { id: "vision-only", capabilities: ["vision", "image", "text"] },
            {
              id: "qwen3-vl-30b",
              capabilities: ["vision", "image", "text", "tools"],
            },
            { id: "model-offline", is_online: false },
            { id: "model-disabled", available: false },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
});

test("streams selected-model output and reports token usage", async () => {
  let requestUrl = "";
  let requestHeaders: Headers | undefined;
  let requestBody:
    | {
        model: string;
        stream: boolean;
        max_tokens: number;
        reasoning_effort?: string;
        stream_options?: { include_usage: boolean };
        messages: Array<{ role: string; content: string }>;
      }
    | undefined;

  await withEvrenEnvironment(
    async () => {
      const deltas: string[] = [];
      const usages: Array<{ promptTokens?: number; completionTokens?: number; totalTokens?: number }> = [];
      const result = await streamSummaryWithEvren(
        [
          {
            title: "Test",
            extract: "Örnek Wikipedia içeriği",
            language: "en",
            canonicalUrl: "https://en.wikipedia.org/wiki/Test",
            pageId: 1,
          },
          {
            title: "Context",
            extract: "İkinci kaynak metni",
            language: "tr",
            canonicalUrl: "https://tr.wikipedia.org/wiki/Context",
            pageId: 2,
          },
        ],
        "model-a",
        16384,
        "örnek odak",
        "en",
        (text) => deltas.push(text),
        undefined,
        (usage) => usages.push(usage),
        "low"
      );

      assert.equal(requestUrl, "https://evren-llmapi.ssyz.org.tr/v1/chat/completions");
      assert.equal(requestHeaders?.get("authorization"), "Bearer test-only-api-key");
      assert.equal(requestHeaders?.get("accept"), "text/event-stream");
      assert.equal(requestBody?.model, "model-a");
      assert.equal(requestBody?.stream, true);
      assert.equal(requestBody?.max_tokens, 4000);
      assert.equal(requestBody?.reasoning_effort, "low");
      assert.equal(requestBody?.stream_options?.include_usage, true);
      assert.match(requestBody?.messages[0].content ?? "", /400-600 kelimelik kapsamlı araştırma notu/);
      assert.match(requestBody?.messages[1].content ?? "", /Yanıt dili: English/);
      assert.match(requestBody?.messages[1].content ?? "", /örnek odak/);
      assert.match(requestBody?.messages[1].content ?? "", /\[2\] Context/);
      assert.match(requestBody?.messages[1].content ?? "", /İkinci kaynak metni/);
      assert.equal(result.text, "## Özet\nTest özeti");
      assert.deepEqual(result.usage, {
        promptTokens: 180,
        completionTokens: 55,
        totalTokens: 235,
      });
      assert.deepEqual(usages, [result.usage]);
      assert.deepEqual(deltas, ["## Özet\n", "Test özeti"]);
    },
    async (input, init) => {
      requestUrl = String(input);
      requestHeaders = new Headers(init?.headers);
      requestBody = JSON.parse(String(init?.body)) as {
        model: string;
        stream: boolean;
        max_tokens: number;
        reasoning_effort?: string;
        stream_options?: { include_usage: boolean };
        messages: Array<{ role: string; content: string }>;
      };
      const encoder = new TextEncoder();
      const chunks = [
        'data: {"choices":[{"delta":{"content":"## Özet\\n"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"Test özeti"}}]}\n\n',
        'data: {"choices":[],"usage":{"prompt_tokens":180,"completion_tokens":55,"total_tokens":235}}\n\n',
        "data: [DONE]\n\n",
      ];
      return new Response(
        new ReadableStream({
          start(controller) {
            for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
            controller.close();
          },
        }),
        {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        }
      );
    }
  );
});

test("reports when EVREN stops because the output token limit was reached", async () => {
  await withEvrenEnvironment(
    async () => {
      const deltas: string[] = [];
      await assert.rejects(
        streamSummaryWithEvren(
          [
            {
              title: "Test",
              extract: "Source text",
              language: "en",
              canonicalUrl: "https://en.wikipedia.org/wiki/Test",
              pageId: 1,
            },
          ],
          "model-a",
          32_768,
          "",
          "en",
          (text) => deltas.push(text)
        ),
        /çıktı sınırına ulaştığı için kesildi/
      );
      assert.deepEqual(deltas, ["Partial answer"]);
    },
    async () =>
      new Response(
        'data: {"choices":[{"delta":{"content":"Partial answer"}}]}\n\n' +
          'data: {"choices":[{"delta":{},"finish_reason":"length"}]}\n\n' +
          "data: [DONE]\n\n",
        { status: 200, headers: { "Content-Type": "text/event-stream" } }
      )
  );
});

test("explains that decision models cannot generate research text", async () => {
  await withEvrenEnvironment(
    async () => {
      await assert.rejects(
        streamSummaryWithEvren(
          [
            {
              title: "Test",
              extract: "Source text",
              language: "en",
              canonicalUrl: "https://en.wikipedia.org/wiki/Test",
              pageId: 1,
            },
          ],
          "laya",
          32_768,
          "",
          "en",
          () => undefined
        ),
        /Laya metin üretmeyen bir karar modeli/
      );
    },
    async () =>
      new Response(
        JSON.stringify({
          error: {
            message: "'laya' metin üretmeyen bir karar modeli; use /v1/systemone",
          },
        }),
        { status: 400 }
      )
  );
});

test("retries without reasoning_effort when EVREN rejects the parameter", async () => {
  const requestBodies: Array<{ reasoning_effort?: string }> = [];
  let requestCount = 0;

  await withEvrenEnvironment(
    async () => {
      const result = await streamSummaryWithEvren(
        [
          {
            title: "Test",
            extract: "Source text",
            language: "en",
            canonicalUrl: "https://en.wikipedia.org/wiki/Test",
            pageId: 1,
          },
        ],
        "model-a",
        32_768,
        "",
        "en",
        () => undefined,
        undefined,
        undefined,
        "low"
      );

      assert.equal(result.text, "Completed without reasoning hint");
      assert.deepEqual(
        requestBodies.map((body) => body.reasoning_effort),
        ["low", undefined]
      );
    },
    async (_input, init) => {
      requestCount += 1;
      requestBodies.push(JSON.parse(String(init?.body)) as {
        reasoning_effort?: string;
      });
      if (requestCount === 1) {
        return new Response(
          JSON.stringify({ error: { message: "Unsupported parameter: reasoning_effort" } }),
          { status: 400 }
        );
      }

      return new Response(
        'data: {"choices":[{"delta":{"content":"Completed without reasoning hint"}}]}\n\ndata: [DONE]\n\n',
        { status: 200, headers: { "Content-Type": "text/event-stream" } }
      );
    }
  );
});

test("retries without usage telemetry when EVREN rejects stream_options", async () => {
  const requestBodies: Array<{ stream_options?: { include_usage: boolean } }> = [];
  let requestCount = 0;

  await withEvrenEnvironment(
    async () => {
      const result = await streamSummaryWithEvren(
        [
          {
            title: "Test",
            extract: "Source text",
            language: "en",
            canonicalUrl: "https://en.wikipedia.org/wiki/Test",
            pageId: 1,
          },
        ],
        "model-a",
        8192,
        "",
        "en",
        () => undefined
      );

      assert.equal(result.text, "Completed without usage");
      assert.equal(result.usage, null);
      assert.deepEqual(
        requestBodies.map((body) => body.stream_options?.include_usage),
        [true, undefined]
      );
    },
    async (_input, init) => {
      requestCount += 1;
      requestBodies.push(JSON.parse(String(init?.body)) as {
        stream_options?: { include_usage: boolean };
      });
      if (requestCount === 1) {
        return new Response(
          JSON.stringify({ error: { message: "Unsupported parameter: stream_options" } }),
          { status: 400 }
        );
      }

      return new Response(
        'data: {"choices":[{"delta":{"content":"Completed without usage"}}]}\n\ndata: [DONE]\n\n',
        { status: 200, headers: { "Content-Type": "text/event-stream" } }
      );
    }
  );
});
