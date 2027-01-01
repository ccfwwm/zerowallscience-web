# ZeroWall Science 科研工作流

两分钟演示包含 30 个镜头、29 组中英文字幕和三秒品牌落版。长片统一使用一位新合成的普通话男声。开场完整读出字幕中的研究问题，随后用图表引出工作台。讲解时降低原有配乐的音量，片尾保留三秒音乐。首页静音预览直接截取本片的双螺旋开场、桌面操作、文献追溯、细胞状态与写作镜头。整个画面共用一个播放入口。

## 画面和证据

- 桌面操作特写来自项目录制的 ZeroWall Science 桌面截图。检索、模型选择、文件引用、绘图工具目录和图注提示词均保留实际界面。图表、数据对比与原理动画单独绘制。它们不代表本次在线运行了远程任务。
- 文献案例对应 [Li 等，Genes & Development，2018](https://doi.org/10.1101/gad.309583.117)。图例来自官网已有的 PCA 文献案例。原图和局部放大仅用于说明核对方法，不构成对论文的查重结论。
- 数据案例独立使用 [NCBI GEO 表达矩阵 GSE125184](https://ftp.ncbi.nlm.nih.gov/geo/series/GSE125nnn/GSE125184/suppl/GSE125184_CCAB_RPKM_ExpMatrix.csv.gz)。两个 PCA 分别使用仅中心化和中心化后按特征标准化的矩阵，固定全部 29 行和 12,003 列。坐标轴的正负号按绝对值最大的得分统一。解释率按奇异值平方占比计算，图中显示一位小数。两图坐标范围独立。
- 桌面项目 distribution/plugins/dsh-plugin-mcp/src/shared/r-workflows.ts 定义可用远程工具、NHANES 调查设计变量、FAERS 汇总报告、表格与图形对比。远程服务、授权和配置会影响具体可用功能。文献追溯、正反检索、引用审查、图像查重、结果溯源和复现材料以 dsh-plugin-skills/resources/skills 下的 bear-trace、bear-review、citation-reviewer、zerowall-image-dup、traceability-review、reproducible-research 为依据。

## 在制片电脑重建

网站从 public/media/workbench-v3 读取编码后的文件。构建时按正片、预览、封面与字幕的内容生成版本目录。页面使用该目录里的文件，原目录保留直接链接。常规构建和字幕测试不需要制片素材。重新出片需要 macOS 字体、Node、@napi-rs/canvas、Python、NumPy、pandas 和 FFmpeg。原始截图、配乐、以往母版与分析输入保存在本地 artifacts 目录。

1. 将原始压缩矩阵保存为 artifacts/research8/work/GSE125184.csv.gz。运行 `python3 design/film/edition8/study.py` 核算样本、特征、缺失值、方差与最终坐标。
2. 默认人声文件为 `artifacts/sync12/delivery/ZeroWall-Science-Mandarin.wav`，时长 120 秒，单声道，48 kHz。可在制片电脑上用 `python3 design/film/edition8/narrate.py` 从同一位男声的本地存档重新剪辑。原始录音仅保存在本地。脚本每 10 毫秒测量一次人声音量，将各句的起止毫秒数写入 `artifacts/sync12/speech.json`。修改录音后，先逐句核听并将该文件同步至 `design/film/edition8/speech.json`。网页字幕和内嵌字幕都按这个时间表提前 60 毫秒显示，读完后保留至多 140 毫秒。
3. 在仓库根目录运行 `bash design/film/edition8/encode.sh`。它会生成双语和单语 VTT、SRT、录音台本、两部 1440p 母版、网页播放文件和静音预告。用已有的授权录音混音时，设置 STUDIO_WAV 为与新台本对齐的独立人声轨。
4. 在 artifacts/research8/web 复核并同步两种清晰度的正片、三份 VTT 及 tour.mp4、tour.webp 和兼容旧链接的 tour.jpg。旧页面的 overview.mp4 地址在构建时自动指向两分钟移动版。
5. 运行 `pnpm check`、`pnpm test`、`pnpm build` 和 `node scripts/verify-static.mjs`。对预览服务运行 `node scripts/verify-film.mjs`，覆盖字幕、预览、旧速览区域的点击行为、离屏暂停、重播、异常重试和下载入口。
