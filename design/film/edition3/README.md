# ZeroWall Science 产品影片

时长 25 秒，30 fps，普通话合成男声，配乐来自前期制作的原创音轨。文献对照和写作界面均为动画重绘，绘图案例来自本项目的 FigureYa 目录。工具镜头用动画说明 zerowallrmcp 如何连接 GEO、NHANES、FAERS 和远程 R 环境，没有使用个人会话和研究数据。

首页第二屏进入视口后，静音循环播放 9.3 秒的 `tour.mp4`。减少动效或节省流量时显示 `tour.jpg`。点击画面后在原位从头播放有声正片，离开视口后暂停，播放结束后回到预览。桌面版为 2560 × 1440，宽度不超过 700 像素的窗口和启用节省流量的浏览器使用 1920 × 1080。原生播放器默认显示双语字幕，可在视频菜单中切换为单语或关闭。两个版本使用相同的音频和三份字幕。

## 制作

在制作电脑的项目根目录执行 `bash design/film/edition3/encode.sh`。需要 FFmpeg、苹方字体和安装在 `artifacts/tools` 的 `@napi-rs/canvas`。配乐、音效和人声素材保存在本机的 `artifacts/film/source`、`artifacts/v2/source` 和 `artifacts/v3/private`，不随网站发布。

- `mix.mjs` 剪辑旁白、调整各句响度与速度，生成配乐混音及三种 WebVTT 字幕。
- `render.mjs` 绘制场景。首屏与片头共用 `src/lib/helix.mjs` 中的三维投影和光照逻辑。
- 编码后的网站资源保存在 `public/media/workbench-v3/`。分享版和可选字幕版保存在 `artifacts/v3/delivery/`。
- 常规构建直接使用成片。使用 `scripts/verify-static.mjs` 检查站点，使用 `scripts/verify-film.mjs` 验证原生播放和字幕。
- 原路径更新影片时，同步更新 `src/components/Film.astro` 的 `filmAsset` 版本参数，避免浏览器沿用旧的预览和正片。
