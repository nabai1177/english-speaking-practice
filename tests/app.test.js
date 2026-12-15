import test from "node:test";
import assert from "node:assert/strict";

const ids = [
  "scenario", "prompt-category", "prompt-text", "answer", "start-practice", "stop-practice",
  "clear-answer", "speak-prompt", "next-prompt", "voice-status", "interim", "review-answer",
  "feedback", "word-count", "keyword-count", "filler-count", "feedback-message", "sample-toggle",
  "sample-panel", "sample-text", "feedback-title", "speaking-tip"
];

class MockElement {
  constructor(id) {
    this.id = id;
    this.value = id === "scenario" ? "daily" : "";
    this.textContent = "";
    this.hidden = false;
    this.disabled = false;
    this.listeners = new Map();
    this.attributes = new Map();
  }
  addEventListener(type, handler) { this.listeners.set(type, handler); }
  dispatch(type) { this.listeners.get(type)?.({ target: this }); }
  click() { this.dispatch("click"); }
  setAttribute(name, value) { this.attributes.set(name, value); }
  getAttribute(name) { return this.attributes.get(name); }
  focus() {}
  scrollIntoView() {}
}

class MockRecognition {
  static instances = [];
  constructor() {
    this.started = 0;
    this.stopped = 0;
    MockRecognition.instances.push(this);
  }
  start() { this.started += 1; }
  stop() { this.stopped += 1; }
  emitResult(transcript, isFinal = true) {
    this.onresult?.({ resultIndex: 0, results: [[{ transcript }]],
      ...(isFinal ? {} : { results: [[{ transcript }]] }) });
    if (!isFinal) this.onresult?.({ resultIndex: 0, results: [[{ transcript }]], });
  }
  emitFinal(transcript) {
    this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript } }] });
  }
  emitError(error) { this.onerror?.({ error }); }
  emitEnd() { this.onend?.(); }
}

const elements = Object.fromEntries(ids.map((id) => [id, new MockElement(id)]));
globalThis.document = { querySelector(selector) { return elements[selector.slice(1)]; } };
globalThis.window = {
  SpeechRecognition: MockRecognition,
  speechSynthesis: { cancel() {}, speak() {} },
  SpeechSynthesisUtterance: class {}
};
await import(`../src/app.js?interactive-test=${Date.now()}`);

const start = () => elements["start-practice"].click();
const finish = (recognizer) => recognizer.emitEnd();

test("normal stop remains busy until onend and accepts the final result", () => {
  start();
  const recognizer = MockRecognition.instances.at(-1);
  recognizer.emitFinal("first answer");
  elements["stop-practice"].click();
  assert.equal(recognizer.stopped, 1);
  assert.equal(elements["start-practice"].disabled, true);
  assert.match(elements["voice-status"].textContent, /结束录音/);

  recognizer.emitFinal("last words");
  finish(recognizer);
  assert.equal(elements.answer.value, "first answer last words");
  assert.equal(elements["start-practice"].disabled, false);
  assert.match(elements["voice-status"].textContent, /录音已结束/);
});

test("changing prompt invalidates old results and blocks overlap until old onend", () => {
  start();
  const oldRecognizer = MockRecognition.instances.at(-1);
  oldRecognizer.emitFinal("old answer");
  elements["next-prompt"].click();
  assert.equal(elements.answer.value, "");
  assert.equal(elements["start-practice"].disabled, true);

  start();
  assert.equal(MockRecognition.instances.length, 2);
  oldRecognizer.emitFinal("stale answer");
  assert.equal(elements.answer.value, "");
  finish(oldRecognizer);
  start();
  const newRecognizer = MockRecognition.instances.at(-1);
  assert.notEqual(newRecognizer, oldRecognizer);
  newRecognizer.emitFinal("new answer");
  assert.equal(elements.answer.value, "new answer");
  newRecognizer.emitEnd();
});

test("clear invalidates results and an error keeps its UI until onend", () => {
  start();
  const recognizer = MockRecognition.instances.at(-1);
  elements["clear-answer"].click();
  assert.equal(elements.answer.value, "");
  recognizer.emitFinal("stale after clear");
  assert.equal(elements.answer.value, "");
  finish(recognizer);
  assert.equal(elements["voice-status"].textContent, "回答已清空。");

  start();
  const failedRecognizer = MockRecognition.instances.at(-1);
  failedRecognizer.emitError("not-allowed");
  assert.equal(elements["start-practice"].disabled, true);
  assert.equal(elements["review-answer"].disabled, true);
  const errorMessage = elements["voice-status"].textContent;
  start();
  assert.equal(MockRecognition.instances.at(-1), failedRecognizer);
  failedRecognizer.emitEnd();
  assert.equal(elements["voice-status"].textContent, errorMessage);
  assert.equal(elements["start-practice"].disabled, false);
});

test("finance scenario shows a speaking structure and hides it for other topics", () => {
  elements.scenario.value = "finance";
  elements.scenario.dispatch("change");
  assert.equal(elements["prompt-category"].textContent, "FINANCE & BUSINESS PARTNERING");
  assert.equal(elements["speaking-tip"].hidden, false);
  assert.match(elements["speaking-tip"].textContent, /表达结构/);
  assert.match(elements["prompt-text"].textContent, /budget|forecast/i);

  elements.scenario.value = "daily";
  elements.scenario.dispatch("change");
  assert.equal(elements["speaking-tip"].hidden, true);
});

test("new script remains usable if an older cached page lacks the speaking tip", async () => {
  const originalQuerySelector = globalThis.document.querySelector;
  globalThis.document.querySelector = (selector) => selector === "#speaking-tip" ? null : elements[selector.slice(1)];
  try {
    elements.scenario.value = "finance";
    await assert.doesNotReject(import(`../src/app.js?legacy-page=${Date.now()}`));
    assert.equal(elements["prompt-category"].textContent, "FINANCE & BUSINESS PARTNERING");
  } finally {
    globalThis.document.querySelector = originalQuerySelector;
  }
});
