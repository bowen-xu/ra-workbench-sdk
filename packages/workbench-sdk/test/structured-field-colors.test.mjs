import assert from "node:assert/strict";
import test from "node:test";
import {READING_FIELD_PALETTE, readingFieldColor} from "../lib/structuredFieldColors.js";

test("structured field colors preserve configured and semantic colors", () => {
  assert.equal(readingFieldColor("question"), "#4d8d5b");
  assert.equal(readingFieldColor("custom", "#123456"), "#123456");
  assert.ok(READING_FIELD_PALETTE.includes(readingFieldColor("custom", "red")));
});

test("structured field colors remain stable for repeated resolution", () => {
  assert.equal(readingFieldColor("custom-field"), readingFieldColor("custom-field"));
  assert.ok(READING_FIELD_PALETTE.includes(readingFieldColor("$retained:question")));
});
