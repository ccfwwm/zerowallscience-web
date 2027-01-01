# ZeroWall Science 26 秒产品片

全片共 16 个镜头，沿着同一个课题从工作区走到组会。文献检索、样本分组、PCA 绘图和研究报告共用一个 RNA 测序案例。计算环境一段并列介绍本地 Python、SSH 和 zerowallrmcp，随后展示三个数据库和绘图案例库。

## 素材与剪辑

- 工作区和输入框取自独立的 ZeroWall Science 桌面会话。检索和远程指令展示输入过程，未向服务端发送任务。技能菜单和封面背景来自项目使用文档。3D 插画、光标、标注、报告和幻灯片均由脚本绘制。
- 图表取自项目案例库。分组和方差见 [PCA 案例](https://zerowallscience.org/showcase/FigureYa101PCA/)及其中的[原图来源](https://genesdev.cshlp.org/content/32/2/96)。镜头使用渲染时目录中的案例数量。
- 旁白来自上一版同一条普通话 AI 男声录音。剪去开场提问，按原音高分段调至 1.14 至 1.23 倍速。配乐沿用原项目的原创音乐。字幕与对白剪辑共用 `timeline.mjs` 的时间轴。网站默认显示双语字幕，支持单独选择中文和英文。

## 重新制作

在制片电脑的仓库根目录执行 `bash design/film/edition6/encode.sh`。需要 Node、FFmpeg、苹方和安装在 `artifacts/tools` 的 @napi-rs/canvas。网站构建直接使用已提交的影片。以下源素材仅保存在制片电脑上。

- `artifacts/narration/shots/` 中的 desk、query0、query、remote0 和 remote 五张 PNG
- `artifacts/workbench5/voice.wav` 和同一录音的原始文件 `artifacts/workbench5/private/narrator.wav`
- `artifacts/film/source/score.wav`

脚本生成 1440p 正片、1080p 手机版、9.7 秒无声预览、封面和三份 WebVTT。两份 1440p 下载版保存在 `artifacts/bright6/delivery/`，文件名含 CN-EN 的版本将双语字幕直接绘入画面。编码后执行 `verify.mjs` 检查帧数与画面亮度。发布时同步更新播放器及静态检查中的媒体缓存版本。
