import test from "node:test";
import assert from "node:assert/strict";
import { estimateAnswer, getNextPromptIndex, getPracticeSet } from "../src/coach.js";

test("counts English words and common fillers", () => {
  const result = estimateAnswer("Um, I usually like to relax at home, you know, after work.", ["usually", "relax"]);
  assert.equal(result.wordCount, 12);
  assert.equal(result.fillerCount, 2);
  assert.deepEqual(result.coveredKeywords, ["usually", "relax"]);
});

test("matches multi-word hints and ignores punctuation", () => {
  const result = estimateAnswer("Excuse me! How do I get to the station?", ["excuse me", "station"]);
  assert.deepEqual(result.coveredKeywords, ["excuse me", "station"]);
  assert.equal(result.keywordCount, 2);
});

test("handles empty text and unknown scenarios", () => {
  assert.equal(estimateAnswer("", ["hello"]).wordCount, 0);
  assert.equal(getPracticeSet("missing").prompts.length, 3);
});

test("chooses a different question when several are available", () => {
  assert.equal(getNextPromptIndex(3, 0, () => 0), 1);
  assert.equal(getNextPromptIndex(3, 1, () => 0), 0);
  assert.equal(getNextPromptIndex(1, 0, () => 0.8), 0);
});

test("provides finance business-partnering practice with structures and sample answers", () => {
  const finance = getPracticeSet("finance");
  assert.match(finance.label, /FINANCE/);
  assert.equal(finance.prompts.length, 6);
  for (const prompt of finance.prompts) {
    assert.ok(prompt.question.length > 20);
    assert.ok(prompt.keywords.length >= 3);
    assert.ok(prompt.structure.length > 10);
    assert.ok(prompt.sample.length > 80);
  }
  assert.match(finance.prompts.map(({ question }) => question).join(" "), /forecast/i);
  assert.match(finance.prompts.map(({ question }) => question).join(" "), /cash flow/i);
});
