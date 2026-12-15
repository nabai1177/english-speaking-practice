import { estimateAnswer, getNextPromptIndex, getPracticeSet } from "./coach.js?v=finance-bp-1";

const $ = (selector) => document.querySelector(selector);
const els = {
  scenario: $("#scenario"), promptCategory: $("#prompt-category"), promptText: $("#prompt-text"),
  answer: $("#answer"), start: $("#start-practice"), stop: $("#stop-practice"), clear: $("#clear-answer"),
  speak: $("#speak-prompt"), next: $("#next-prompt"), status: $("#voice-status"), interim: $("#interim"),
  review: $("#review-answer"), feedback: $("#feedback"), wordCount: $("#word-count"),
  keywordCount: $("#keyword-count"), fillerCount: $("#filler-count"), feedbackMessage: $("#feedback-message"),
  sampleToggle: $("#sample-toggle"), samplePanel: $("#sample-panel"), sampleText: $("#sample-text"),
  speakingTip: $("#speaking-tip")
};

let promptIndex = 0;
let recognition = null;
let session = null;
let nextSessionId = 0;

function currentSet() { return getPracticeSet(els.scenario.value); }
function currentPrompt() { return currentSet().prompts[promptIndex]; }

function updateControls() {
  const busy = Boolean(session);
  const listening = session?.phase === "listening";
  els.start.disabled = busy;
  els.start.setAttribute("aria-pressed", String(listening));
  els.stop.disabled = !listening;
  els.review.disabled = busy;
}

function setRecordingState(isRecording, statusMessage) {
  if (session) session.phase = isRecording ? "listening" : session.phase;
  updateControls();
  if (statusMessage !== undefined) els.status.textContent = statusMessage;
}

function renderPrompt() {
  const set = currentSet();
  const prompt = currentPrompt();
  els.promptCategory.textContent = set.label;
  els.promptText.textContent = prompt.question;
  if (els.speakingTip) {
    els.speakingTip.hidden = !prompt.structure;
    els.speakingTip.textContent = prompt.structure ? `表达结构：${prompt.structure}` : "";
  }
  els.sampleText.textContent = prompt.sample;
  els.feedback.hidden = true;
  els.samplePanel.hidden = true;
  els.sampleToggle.setAttribute("aria-expanded", "false");
  els.sampleToggle.textContent = "参考表达 ＋";
  els.status.textContent = "";
  els.interim.textContent = "";
  els.answer.value = "";
}

function finishSession(endedSession) {
  if (session !== endedSession) return;
  session = null;
  recognition = null;
  updateControls();
  els.interim.textContent = "";
  if (endedSession.discard || endedSession.errorMessage) return;
  els.status.textContent = "录音已结束。你可以编辑转写内容，或查看练习反馈。";
}

function stopListening({ discardResults = false } = {}) {
  const current = session;
  if (!current) return;
  if (discardResults) {
    current.discard = true;
    current.phase = "discarding";
  } else if (current.phase === "listening") {
    current.phase = "stopping";
    els.status.textContent = "正在结束录音……";
  }
  updateControls();
  try {
    current.recognition.stop();
  } catch {
    // A stop call can race with the browser's own end event. Keep the session
    // busy until onend, so a new session can never overlap this one.
  }
}

function makeRecognizer() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  try {
    const instance = new SpeechRecognition();
    instance.lang = "en-US";
    instance.continuous = true;
    instance.interimResults = true;
    return instance;
  } catch {
    return null;
  }
}

function startListening() {
  if (session) return;
  const instance = makeRecognizer();
  if (!instance) {
    els.status.textContent = "当前浏览器没有语音识别功能。你可以直接在上方输入回答。";
    return;
  }

  const current = {
    id: ++nextSessionId,
    recognition: instance,
    phase: "starting",
    discard: false,
    errorMessage: ""
  };
  session = current;
  recognition = instance;
  els.interim.textContent = "";
  updateControls();

  instance.onresult = (event) => {
    if (session !== current || current.discard || current.errorMessage) return;
    let finalText = "";
    let interimText = "";
    const firstIndex = Number.isInteger(event.resultIndex) ? event.resultIndex : 0;
    for (let i = firstIndex; i < event.results.length; i += 1) {
      const item = event.results[i];
      if (item.isFinal) finalText += `${item[0].transcript} `;
      else interimText += item[0].transcript;
    }
    if (finalText.trim()) els.answer.value = `${els.answer.value.trim()} ${finalText.trim()}`.trim();
    els.interim.textContent = interimText ? `识别中：${interimText}` : "";
  };

  instance.onerror = (event) => {
    if (session !== current) return;
    const messages = {
      "not-allowed": "麦克风权限未开启。请在浏览器地址栏旁的设置中允许麦克风，或直接输入回答。",
      "service-not-allowed": "浏览器语音服务不可用；你仍可以直接输入回答。",
      "no-speech": "没有检测到语音。可以再试一次，或直接输入回答。",
      "audio-capture": "没有找到可用的麦克风。",
      "network": "浏览器语音识别服务连接失败；你仍可以直接输入回答。",
      "aborted": "录音已取消。你可以重新开始，或直接输入回答。"
    };
    current.errorMessage = messages[event.error] ?? "语音识别遇到问题，你可以直接输入回答。";
    current.phase = "error";
    current.discard = true;
    els.interim.textContent = "";
    els.status.textContent = current.errorMessage;
    updateControls();
  };

  instance.onend = () => finishSession(current);

  try {
    instance.start();
    if (session === current && current.phase === "starting") {
      current.phase = "listening";
      setRecordingState(true, "正在听你说英语……");
    }
  } catch {
    if (session === current) {
      current.errorMessage = "语音识别暂时无法启动，请稍后再试，或直接输入回答。";
      current.phase = "error";
      current.discard = true;
      session = null;
      recognition = null;
      updateControls();
      els.status.textContent = current.errorMessage;
    }
  }
}

els.scenario.addEventListener("change", () => {
  stopListening({ discardResults: true });
  promptIndex = 0;
  renderPrompt();
});
els.next.addEventListener("click", () => {
  stopListening({ discardResults: true });
  const prompts = currentSet().prompts;
  promptIndex = getNextPromptIndex(prompts.length, promptIndex);
  renderPrompt();
});
els.start.addEventListener("click", startListening);
els.stop.addEventListener("click", () => stopListening());
els.clear.addEventListener("click", () => {
  stopListening({ discardResults: true });
  els.answer.value = "";
  els.status.textContent = "回答已清空。";
  els.feedback.hidden = true;
});
els.speak.addEventListener("click", () => {
  const SpeechSynthesisUtterance = window.SpeechSynthesisUtterance;
  if (!("speechSynthesis" in window) || !SpeechSynthesisUtterance) {
    els.status.textContent = "当前浏览器不支持语音朗读，请直接阅读题目。";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(currentPrompt().question);
  utterance.lang = "en-US";
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
});
els.review.addEventListener("click", () => {
  const answer = els.answer.value.trim();
  if (!answer) {
    els.status.textContent = "先说一段或输入回答，再来看看练习反馈。";
    els.answer.focus();
    return;
  }
  const result = estimateAnswer(answer, currentPrompt().keywords);
  els.wordCount.textContent = String(result.wordCount);
  els.keywordCount.textContent = `${result.coveredKeywords.length}/${result.keywordCount}`;
  els.fillerCount.textContent = String(result.fillerCount);
  els.feedbackMessage.textContent = result.message;
  els.feedback.hidden = false;
  $("#feedback-title").focus({ preventScroll: true });
  els.feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
els.sampleToggle.addEventListener("click", () => {
  const opening = els.samplePanel.hidden;
  els.samplePanel.hidden = !opening;
  els.sampleToggle.setAttribute("aria-expanded", String(opening));
  els.sampleToggle.textContent = opening ? "参考表达 −" : "参考表达 ＋";
});

renderPrompt();
updateControls();
