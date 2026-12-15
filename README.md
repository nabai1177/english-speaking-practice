# SpeakMate — English Speaking Practice

一个轻量、免费的英语口语练习网页：选一个日常、工作、旅行或财务业务伙伴话题，开口回答，再用简单提示复盘。界面提供简体中文说明，练习题和参考表达为英文。

A small, dependency-free browser app for practicing spoken English with topic prompts, optional speech recognition, and simple text-based reflection.

## 公开试玩

打开 [SpeakMate 试玩网页](https://nabai1177.github.io/english-speaking-practice/)，无需注册即可练习。

## 功能

- 日常聊天、工作面试、旅行交流和财务业务伙伴（Finance BP）四类练习场景。
- 财务场景覆盖预算差异、预测挑战、资源配置、管理层汇报、现金流和投资建议，并提供回答结构提示与参考表达。
- 浏览器支持时，可用语音识别生成文字转写；也可以手动输入。
- 用浏览器语音合成朗读题目，并查看参考表达。
- 按词数、提示词覆盖和常见填充词提供轻量反馈；不评判发音或语法。
- 无账号、无后端、无第三方运行依赖，不上传应用内练习记录。
- 练习财务场景请使用虚构或脱敏信息，不输入公司、客户或个人机密数据。

## 本地运行

需要 Python 3（用于本地静态服务器）和 Node.js 20+（仅用于测试）。语音识别通常需要 HTTPS 或 localhost。

```bash
python3 -m http.server 8000
```

然后在浏览器打开 `http://localhost:8000`。如果浏览器询问麦克风权限，只有在你想使用语音转写时才需要允许；也可以直接输入回答。

## 测试

```bash
npm test
npm run check
```

## 浏览器支持与隐私

语音识别 API 的可用性因浏览器、操作系统和地区而异。部分浏览器会将音频交由其语音服务处理；请查看所用浏览器的隐私说明。SpeakMate 本身没有服务器、分析脚本或账户系统；输入和转写文字只在当前页面使用，不会由本应用保存或上传。

更多信息见 [隐私说明](PRIVACY.md)。

## 开源维护

欢迎提交问题和改进建议。提交前请阅读 [贡献指南](CONTRIBUTING.md)。本项目按 MIT License 发布。

## 当前阶段

这是一个早期小项目。发布后会根据真实使用反馈完善无障碍体验、题库和浏览器兼容性；不会把尚未发生的使用量或维护记录写成项目成绩。
