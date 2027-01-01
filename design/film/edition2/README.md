# 一张图的来处 · 第二版

本版已归档，官网改用[第三版](../edition3/README.md)。本版使用 43 秒、2560 × 1440、30 fps 的 H.264 影片，配普通话合成男声和立体声配乐。片中界面按桌面软件重新绘制，图表从示例文件 `design/film/example_cohort.csv` 生成，与首页共用数据。M01 在第 6、7 天没有记录。

网页只在打开播放器时请求 `public/media/fieldnotes-v2/science.mp4`。默认使用中英双语字幕 `mul.vtt`，另有中文、英文和关闭选项。行内播放时在画面下方显示，原生全屏使用浏览器字幕轨。

## 修改和渲染

1. 在 `mix.mjs` 调整各句的起止时间、台词、英文翻译和原声切点。三个 WebVTT 文件从同一份时间线生成。
2. 在 `render.mjs` 调整镜头，用画布按输出分辨率绘制。图表、数据和大字应保留在字幕安全区内。
3. 在制作电脑的仓库根目录执行 `bash design/film/edition2/encode.sh`。需要 Node、FFmpeg、苹方字体，以及安装在 `artifacts/tools` 的 `@napi-rs/canvas`。原始人声和配乐分别位于制作电脑的 `artifacts/v2/source` 和 `artifacts/film/source`，不随网站分发。
4. 用 `node scripts/verify-static.mjs` 检查构建产物，用 `node scripts/verify-film.mjs` 检查预览站点的播放和字幕。普通网站构建直接使用已编码的媒体文件。
