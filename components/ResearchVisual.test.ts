import assert from "node:assert/strict";
import test from "node:test";
import { toPortableResearchMarkdown } from "./ResearchVisual";

test("converts timeline UI blocks into portable Markdown tables", () => {
  const markdown = toPortableResearchMarkdown(`\`\`\`research-ui
{
  "type": "timeline",
  "title": "Key events",
  "events": [
    { "date": "1776", "title": "Independence", "description": "Declaration signed [1]." },
    { "date": "1789", "title": "Constitution", "description": "Government established [1]." }
  ]
}
\`\`\``, "en");

  assert.doesNotMatch(markdown, /research-ui|"type"/);
  assert.match(markdown, /\| Date \| Event \| Description \|/);
  assert.match(markdown, /\| 1776 \| Independence \| Declaration signed \[1\]\. \|/);
});

test("replaces malformed UI blocks with a readable export note", () => {
  assert.equal(
    toPortableResearchMarkdown("```research-ui\nnot json\n```"),
    "> [Görsel bileşen Markdown biçimine dönüştürülemedi.]"
  );
});
