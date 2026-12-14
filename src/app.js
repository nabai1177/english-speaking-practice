import { estimateAnswer, getNextPromptIndex, getPracticeSet } from "./coach.js";

const $ = (selector) => document.querySelector(selector);
const els = {
  scenario: $("#scenario"), promptCategory: $("#prompt-category"), promptText: $("#prompt-text"),
  answer: $("#answer"), start: $("#start-practice"), stop: $("#stop-practice"), clear: $("#clear-answer"),
  speak: $("#speak-prompt"), next: $("#next-prompt"), status: $("#voice-status"), interim: $("#interim"),
  review: $("#review-answer"), feedback: $("#feedback"), wordCount: $("#word-count"),
  keywordCount: $("#keyword-count"), fillerCount: $("#filler-count"), feedbackMessage: $("#feedback-message"),
  sampleToggle: $("#sample-toggle"), samplePanel: $("#sample-panel"), sampleText: $("#sample-text")
};

let promptIndex = 0;
let recognition = null;
let active = false;

function currentSet() { return getPracticeSet(els.scenario.value); }
function currentPrompt() { return currentSet().prompts[promptIndex]; }

function renderPrompt() {
  const set = currentSet();
  const prompt = currentPrompt();
  els.promptCategory.textContent = set.label;
  els.promptText.textContent = prompt.question;
  els.sampleText.textContent = prompt.sample;
  els.feedback.hidden = true;
  els.samplePanel.hidden = true;
  els.sampleToggle.setAttribute("aria-expanded", "false");
  els.sampleToggle.textContent = "参考表达 ＋";
  els.status.textContent = "";
  els.interim.textContent = "";
  els.answer.value = "";
}

function stopListening() {
  if (recognition && active) recognition.stop();
}

function makeRecognizer() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  const instance = new SpeechRecognition();
  instance.lang = "en-US";
  instance.continuous = true;
  instance.interimResults = true;
  return instance;
}

function startListening() {
  if (!recognition) {
    els.status.textContent = "当前浏览器没有语音识别功能。你可以直接在上方输入回答。";
    return;
  }
  if (active) return;
  els.interim.textContent = "";
  try {
    recognition.start();
    active = true;
    els.start.disabled = true;
    els.stop.disabled = false;
    els.status.textContent = "正在听你说英语……";
  } catch {
    els.status.textContent = "语音识别暂时无法启动，请稍后再试，或直接输入回答。";
  }
}

recognition = makeRecognizer();
if (recognition) {
  recognition.onresult = (event) => {
    let finalText = "";
    let interimText = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const item = event.results[i];
      if (item.isFinal) finalText += `${item[0].transcript} `;
      else interimText += item[0].transcript;
    }
    if (finalText.trim()) els.answer.value = `${els.answer.value.trim()} ${finalText.trim()}`.trim();
    els.interim.textContent = interimText ? `识别中：${interimText}` : "";
  };
  recognition.onerror = (event) => {
    const messages = {
      "not-allowed": "麦克风权限未开启。请在浏览器地址栏旁的设置中允许麦克风，或直接输入回答。",
      "service-not-allowed": "浏览器语音服务不可用；你仍可以直接输入回答。",
      "no-speech": "没有检测到语音。可以再试一次，或直接输入回答。",
      "audio-capture": "没有找到可用的麦克风。",
      "network": "浏览器语音识别服务连接失败；你仍可以直接输入回答。"
    };
    els.status.textContent = messages[event.error] ?? "语音识别遇到问题，你可以直接输入回答。";
  };
  recognition.onend = () => {
    active = false;
    els.start.disabled = false;
    els.stop.disabled = true;
    els.interim.textContent = "";
    if (els.status.textContent === "正在听你说英语……") els.status.textContent = "录音已结束。你可以编辑转写内容，或查看练习反馈。";
  };
}

els.scenario.addEventListener("change", () => { stopListening(); promptIndex = 0; renderPrompt(); });
els.next.addEventListener("click", () => {
  stopListening();
  const prompts = currentSet().prompts;
  promptIndex = getNextPromptIndex(prompts.length, promptIndex);
  renderPrompt();
});
els.start.addEventListener("click", startListening);
els.stop.addEventListener("click", stopListening);
els.clear.addEventListener("click", () => {
  stopListening();
  els.answer.value = "";
  els.status.textContent = "回答已清空。";
  els.feedback.hidden = true;
});
els.speak.addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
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
  stopListening();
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
  els.feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
els.sampleToggle.addEventListener("click", () => {
  const opening = els.samplePanel.hidden;
  els.samplePanel.hidden = !opening;
  els.sampleToggle.setAttribute("aria-expanded", String(opening));
  els.sampleToggle.textContent = opening ? "参考表达 −" : "参考表达 ＋";
});

renderPrompt();
