import assert from "node:assert/strict";
import test from "node:test";
import { consumeResearchStream } from "./research-stream";
import { ResearchStreamEvent } from "./types";

test("consumes SSE events split across byte chunks", async () => {
  const encoder = new TextEncoder();
  const input = [
    'data: {"type":"status","phase":"generation"}\r\n\r\n',
    'data: {"type":"metadata","title":"Türkçe","sources":[{"title":"Test","url":"https://tr.wikipedia.org/wiki/Test","language":"tr"}],"outputLanguage":"tr","model":"auto","modelName":"EVREN Auto Router"}\r\n\r\n',
    'data: {"type":"delta","text":"İçerik"}\r\n\r\n',
    'data: {"type":"done","characterCount":7,"wordCount":1,"usage":{"promptTokens":12,"completionTokens":4,"totalTokens":16}}\r\n\r\n',
  ].join("");
  const bytes = encoder.encode(input);
  const splitAt = bytes.indexOf(0xc4) + 1;
  const response = new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, splitAt));
        controller.enqueue(bytes.slice(splitAt));
        controller.close();
      },
    })
  );
  const received: ResearchStreamEvent[] = [];

  await consumeResearchStream(response, (event) => received.push(event));

  assert.equal(received.length, 4);
  assert.equal(received[1].type, "metadata");
  assert.equal(received[2].type, "delta");
  assert.equal(received[3].type, "done");
  if (received[3].type === "done") assert.equal(received[3].usage?.totalTokens, 16);
  if (received[2].type === "delta") assert.equal(received[2].text, "İçerik");
});

test("reports an incomplete stream instead of treating it as success", async () => {
  const response = new Response(
    'data: {"type":"delta","text":"partial"}\n\n',
    { headers: { "Content-Type": "text/event-stream" } }
  );

  await assert.rejects(
    consumeResearchStream(response, () => undefined),
    /Yanıt tamamlanmadan akış kesildi/
  );
});
