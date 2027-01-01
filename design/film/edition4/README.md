# ZeroWall Science 产品片 · 36 秒

本版以论文中的 PCA 图为主线。3.56 秒进入文献检索，11.34 秒展示 zerowallrmcp 与数据库，19.55 秒核对样本组，21.86 秒输入远程 R 绘图请求，29.44 秒撰写报告。34 秒转到品牌片尾。普通话男声由一次 AI 合成录音剪辑而成，片尾注明来源。配乐沿用项目的原创音乐。

## 画面来源

- 在独立的 ZeroWall Science 9.3.1 工作区，分别点击文献分析、数据分析与科研创作，输入检索、远程分析和报告要求。使用实拍界面截图，后期添加镜头移动、光标和标记。未向模型发送请求。
- 工具连接状态及工具目录查询来自官方 9.1.14 使用文档中的两张原图。数据库连线是能力示意。未向远程 R 服务提交分析任务。
- [案例报告](https://zerowallscience.org/showcase/FigureYa101PCA/)引用的[论文原图](https://genesdev.cshlp.org/content/32/2/96)提供了样本分组、重复、散点及方差比例。片中表格及报告排版是依据该图制作的示例。

## 制作与录音替换

在制作电脑的仓库根目录运行 `bash design/film/edition4/encode.sh`。依赖 FFmpeg、苹方字体、Node 和安装在 artifacts/tools 的 @napi-rs/canvas。原始素材仅留在制片电脑，网站构建直接使用 public/media/workbench-v3 下的编码成品。

- 录音源为 artifacts/narration/private/voice1.wav，配乐为 artifacts/film/source/score.wav。
- 桌面截图在 artifacts/narration/shots，文件名为 desk、query0、query、remote0、remote、report-in0 和 report-in，均为 2560 × 1640 PNG。
- timeline.mjs 维护中英文文案与字幕时间。mix.mjs 生成混音、中英双语和两种单语 WebVTT、真人配音台本及独立配乐。
- 获得同一位配音员的授权实录后，可用 `STUDIO_WAV=/absolute/path/voice.wav bash design/film/edition4/encode.sh` 替换整轨。录音须含首尾留白，按台本对时，36 秒，48 kHz。替换后重新检查字幕、混音和片尾，并同步刷新 Film.astro 与静态测试中的媒体版本。
- 网页点击后原位播放。桌面与移动端共用一份 AAC 音频及外置字幕。artifacts/narration/delivery 另有 1440p 内嵌可切换字幕版和以 CN-EN 结尾的固定双语字幕版。
