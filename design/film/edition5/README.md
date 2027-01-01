# ZeroWall Science 工作台产品片

本版先介绍课题工作区与历史会话，再展示模型和技能、文献检索、数据导入、计算、绘图、报告与组会演示。在 18 至 24 秒之间并列展示本地 Python、SSH 自有服务器和 zerowallrmcp。远程服务是其中一个选项。

## 画面与声音

桌面端镜头使用独立工作区的 ZeroWall Science 9.3.1 实拍截图。文献检索和报告写作展示输入内容，未发送请求。指令菜单取自使用文档的实拍图。镜头运动、光标、文件和演示文稿由渲染脚本制作。分组、方差和图表来自[案例报告](https://zerowallscience.org/showcase/FigureYa101PCA/)所示[论文原图](https://genesdev.cshlp.org/content/32/2/96)。片中的图表和报告是解读示例，没有向服务器提交作业。

配乐来自项目原有的原创音乐。普通话男声剪自一次合成录音，片尾标识合成来源。中英文字幕、两种单语字幕和录音台本共用 timeline.mjs。

## 重新制作

在制片电脑的仓库根目录执行 `bash design/film/edition5/encode.sh`。需要 Node、FFmpeg、苹方字体和安装在 artifacts/tools 的 @napi-rs/canvas。源文件保存在本机，网站构建使用直接提交的成片。

- 工作区截图位于 artifacts/narration/shots 下的 desk、query0、query、report-in0、report-in 五张 PNG。
- 制片目录为 artifacts/workbench5，原录音为 private/narrator.wav，配乐为 artifacts/film/source/score.wav。
- 若改用授权真人录音，请按 delivery/真人配音台本.txt 对时，交付带首尾留白的 36 秒 WAV。使用 `STUDIO_WAV=/absolute/path/voice.wav bash design/film/edition5/encode.sh` 重新混音并更换片尾署名。再复核音量和字幕，同步更新 Film.astro 与静态测试的版本。
- 网页默认静音预览，点击后加载正片。桌面版为 1440p，移动版为 1080p。两版共用 AAC 音频。delivery 内另有可切换字幕与固定双语字幕的两个 1440p 文件。
