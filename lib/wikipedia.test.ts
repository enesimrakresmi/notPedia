import assert from "node:assert/strict";
import test from "node:test";
import { parseWikipediaUrl } from "./wikipedia";

test("parses an encoded desktop Wikipedia article URL", () => {
  const parsed = parseWikipediaUrl("https://tr.wikipedia.org/wiki/Yapay_zek%C3%A2");

  assert.equal(parsed.isValid, true);
  assert.equal(parsed.language, "tr");
  assert.equal(parsed.title, "Yapay zekâ");
});

test("parses a mobile Wikipedia article URL and removes its fragment", () => {
  const parsed = parseWikipediaUrl(
    "https://en.m.wikipedia.org/wiki/Artificial_intelligence#History"
  );

  assert.equal(parsed.isValid, true);
  assert.equal(parsed.language, "en");
  assert.equal(parsed.title, "Artificial intelligence");
});

test("parses a Wikipedia index.php title query", () => {
  const parsed = parseWikipediaUrl(
    "https://tr.wikipedia.org/w/index.php?title=Yapay_zek%C3%A2"
  );

  assert.equal(parsed.isValid, true);
  assert.equal(parsed.title, "Yapay zekâ");
});

test("rejects hosts outside wikipedia.org", () => {
  const parsed = parseWikipediaUrl("https://wikipedia.org.example.com/wiki/Article");

  assert.equal(parsed.isValid, false);
});

test("rejects malformed percent-encoding", () => {
  const parsed = parseWikipediaUrl("https://en.wikipedia.org/wiki/%E0%A4%A");

  assert.equal(parsed.isValid, false);
});
