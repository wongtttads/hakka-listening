# 听客 · 四县客语听力

[打开练习](https://wongtttads.github.io/hakka-listening/) · [录音来源、授权范围与核验](AUDIO_AUDIT.md)

97 条本地录音。先听再看，按理解程度评分。练习采用改良 SM-2，未听懂的句词 10 分钟后重试，熟练度与连续练习记录保存在本机浏览器。入耳指南可导出或清除记录。

Use Node 22.12+ and npm ci. Run npm run dev for development, npm test for scheduling and quiz checks, python3 scripts/verify_audio.py with FFmpeg for audio integrity, and npm run build for static output. Serve dist with npx vite preview and run node scripts/browser.mjs http://localhost:4173/ with Chrome installed. Pages serves the dist contents from the gh-pages branch.
