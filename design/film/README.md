# 一张图的来处 · 第一版存档

当前官网使用[第三版](edition3/README.md)。以下为第一版制作记录。

这是 ZeroWall Science 官网的 90 秒产品短片。工作台镜头根据 macOS 9.3.1 的任务入口绘制，使用示意界面。剧中数据来自客户端示例 example_cohort.csv，网页的样本切换器也读取这份表格。图表按观测日绘制，M01 的最后两次测量为空。FigureYa 的 PCA 图单独取自目录样例。CellGemma 片段是概念动画。

## 编辑和渲染

普通网站构建只读取 public/media/fieldnotes-v1 中的成片及字幕，无需音频源文件或画布依赖。

本地重新制作使用 macOS、苹方、Node 24、支持 H.264 和 AAC 的 FFmpeg 及已安装的项目依赖。另将原始配乐 score.wav、音效 foley.wav 和配音 clean1.wav 至 clean5.wav 放在 artifacts/film/source 目录。这些制作素材单独交付。无需音色文件或服务密钥。

```sh
npm install --prefix artifacts/tools @napi-rs/canvas@1.2.1
bash design/film/encode.sh teaser
bash design/film/encode.sh film
```

- edit.mjs 负责旁白剪辑、音效、配乐压低和双语 WebVTT 时间轴。narration.json 是导出的台词表。
- stage.mjs 包含三维粒子、镜头和绘图函数，render.mjs 编排全片，teaser.mjs 生成 8 秒循环画面。运行 NODE_PATH=artifacts/tools/node_modules node design/film/render.mjs 可导出关键帧。
- 原创合成普通话旁白、配乐与音效由 Sound 生成。音轨只用于正片，预告无音轨。
- 更换正片或字幕时应升级媒体目录版本，并更新 Film.astro、编码脚本、静态和部署检查，避免命中旧缓存。

## 验证

本地预览默认地址为 http://127.0.0.1:4323/ 。可设置 SITE_PREVIEW_URL 及 PLAYWRIGHT_MODULE。浏览器脚本使用 Chrome 和 Playwright WebKit。

```sh
pnpm test:browser
node scripts/verify-manual.mjs
node scripts/verify-interactions.mjs
node scripts/verify-film.mjs
node scripts/measure-home.mjs artifacts/home.json
```
