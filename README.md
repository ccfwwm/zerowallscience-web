# ZeroWall Science 官网

面向医学与生命科学研究的科研 Agent 工作台。首页按科研 Agent、虚拟基因敲除、医疗科研、文献复现、可编辑 PPTX 的顺序展示，图片、视频与音乐创作位于其后。

## 本地运行

```powershell
pnpm install
pnpm dev
```

生产预览：

```powershell
pnpm build
pnpm preview --host 127.0.0.1 --port 4323
```

中文 `/`，英文 `/en/`，原 `/zh/` 跳转到中文首页。

## 结构

- `src/content/site.ts`：中英文内容与五项能力定义。
- `src/components/ResearchPage.astro`：页面结构。
- `src/components/PromoVideo.astro`：用户宣传片、原视频封面与移动端内联播放。
- `src/components/FeatureVisual.astro`：双语流程示意与交互展示。
- `src/scripts/site.ts`：滚动章节、键盘页签、菜单及图片预览。
- `src/scripts/motion.ts`：轻量区块出场、页签指示与原生滚动流程线。
- `src/lib/latest-release.mjs`：全页共享最新版本请求，3 秒超时并保留构建地址。
- `public/assets/v2/`：原始 ZeroWall 图标、现有插画、真实产品截图及分享封面。
- `design/branding/zerowall-icon.png`：用户指定的原始图标，网站标志和完整尺寸 favicon 保持文件字节一致。
- `design/manifest.json`：图片用途、来源、生成参数、尺寸、双语替代文本及 SHA-256。
- `design/PINE-REDESIGN.md`：当前松柏青设计、关键状态、独立评审与验收证据。
- `public/fonts/`：本地 Bricolage Grotesque、Inter、JetBrains Mono 及各自 OFL 授权文件。
- `public/samples/zerowall-editable-research.pptx`：由软件实际导出引擎生成的三页可编辑示例。

首屏采用标题与真实科研工具界面并排布局，手机按文字、下载、产品画面排列，宣传片在其后页内播放。全站为灰白与白色内容面、深松绿标题和青绿操作控件，保留原始彩色标志。五项能力在所有尺寸下自然连续展开，桌面左右交错，手机纵向排列。原生锚点和历史导航不接管滚轮。视频点击后才请求 MP4，离屏或切换后台时暂停；无脚本保留原生控件。按钮、页签、区块与流程线采用轻量反馈，减少动态效果或增强加载失败时内容完整可见。页面 HTML 包含 Windows x64、macOS Apple 芯片、macOS Intel 和 Linux x64 的直链。每次发布请在七牛对应版本目录同步上传 SHA256SUMS.txt 和四个安装包。官网构建和浏览器刷新均检查四个安装包的可用性，发布不完整时保留现有下载入口。

## 验证

日常视觉检查使用开发服务器、类型检查和相关浏览器脚本即可；静态验证读取 dist，须在明确需要生产构建时运行，避免检查旧产物。

```powershell
pnpm test
pnpm check
pnpm build
node scripts/verify-static.mjs
# 先运行上面的生产预览，再执行：
pnpm test:browser
node scripts/verify-promo.mjs
node scripts/verify-download.mjs
```

浏览器验证与素材整理脚本默认使用当前 Windows 环境的 Codex 内置 Playwright 和 Sharp。`SITE_PREVIEW_URL` 可指定其他预览地址。网站运行和生产构建不依赖这些本地工具。完整下载校验会保存安装包到被 Git 忽略的 `artifacts/download-verification/`。

本次改版的浏览器、视频与独立评审记录位于 `artifacts/pine-redesign/`，详见 `design/PINE-REDESIGN.md`。`design/review.html` 和 `artifacts/verification/` 为历史记录。

## 素材与事实边界

本次复用既有素材，没有生成或购买新图片。历史辅助插画按指定的 `gpt-image-2.5-sunburst`、`quality=high` 生成。科研网络和图表演示均标明示意性质。真实截图来自 8.4.0 发布 Host 与离线插件的独立空白配置，影像截图展示文件选择界面。当前页面截图标注 8.4.0，不作为 9.0 的界面截图。PPTX 的历史导出验证含原生对象检查、软件回读和逐页渲染检查；网页保留明确标识的对象演示。社群二维码已替换为用户于 2026-11-15 提供的新邀请，网页标注有效至 2026-11-22。

## 中文手册

手册内容位于 `src/content/manual/`，入口为 `/docs/`。截图清单及群公告放在 `design/manual/`。

## 生产发布

官网 https://zerowallscience.org/ 由 `codemeaixyz` 上的 Nginx 提供静态页面。当前版本位于 `/var/www/zerowallscience-web/current`。

推送到 `main` 会触发 GitHub Actions 的 Publish website。工作流运行测试、类型检查和构建，为静态文件生成 `SHA256SUMS` 后上传归档。`deploy/static-site.sh` 持有发布锁，校验文件并原子切换 `current`。脚本从源站和公网逐字节核对页面与手册截图，并验证跳转和 404。检查失败时恢复上一版。

仓库 Actions 变量 `DEPLOY_HOST`、`DEPLOY_PORT`、`DEPLOY_USER` 指向源站的官网专用账户。Secret `DEPLOY_KEY` 存放该账户的私钥，`DEPLOY_KNOWN_HOSTS` 存放经管理员核对的 `[主机]:端口` 主机公钥记录。更换开发电脑无需复制发布私钥。

源站发布账户可写官网的 `incoming`、`releases`、发布锁及 `current` 链接。管理员把 `deploy/site-nginx.sh` 安装为 root 所有的 `/usr/local/sbin/zerowallscience-web-nginx`，并为发布账户配置仅此命令的免密 sudo。当站点 HTTPS 配置有变化时，该命令从 GitHub 的 `main` 读取配置，核对本次构建提供的 SHA-256，测试并重载 Nginx。页面验证失败时，发布脚本同时调用该命令恢复上一次配置。
