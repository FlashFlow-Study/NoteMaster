import assert from "node:assert/strict";
import test from "node:test";
import { formatSourceLength } from "./format-source-length.js";

test("shows exact character counts below 1,000", () => {
  assert.equal(formatSourceLength({ char_count: 0 }), "0 chars");
  assert.equal(formatSourceLength({ char_count: 42 }), "42 chars");
  assert.equal(formatSourceLength({ char_count: 999 }), "999 chars");
});

test("keeps the abbreviated format at 1,000 characters and above", () => {
  assert.equal(formatSourceLength({ char_count: 1000 }), "1k chars");
  assert.equal(formatSourceLength({ char_count: 1500 }), "2k chars");
});

test("prefers a word count when one is available", () => {
  assert.equal(formatSourceLength({ word_count: 1234, char_count: 42 }), "1,234 words");
});
