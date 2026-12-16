# ZeroWall Science 官网

面向医学与生命科学的科研工作台，整合平台能力、CellGemma 专题、FigureYa 案例和使用文档。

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

## 科研门户

中文和英文首页共用 ResearchPage，平台和案例入口分别为 /platform/ 和 /showcase/，英文路径带有 /en/ 前缀。五张专题概念图和六张研究方向插画的生成参数与提示词见 design/portal-prompts.json。素材用途、尺寸和 SHA-256 记录在 design/manifest.json。真实截图和案例使用各自的原始来源。

## 构建与回退

构建首先从相邻的 raiagentai 仓库提取能力介绍。R_PLATFORM_ROOT 可指定该仓库位置。没有本地仓库的构建机沿用 src/data/gateway-capabilities.json。

FigureYa 优先读取 R_PLATFORM_FIGUREYA_REGISTRY 和 R_PLATFORM_FIGUREYA_SOURCE_ROOT 指向的目录文件与资源，随后尝试 R_PLATFORM_SHOWCASE_URL 指定的完整目录接口。默认使用公开接口。原始资源在 artifacts/figureya 下缓存 24 小时，设置 FIGUREYA_REFRESH=1 可立即更新。

src/data/platform-catalog.json 和 public/figureya 需要一同纳入版本管理。资源文件名是内容的 SHA-256。报告仅保留静态图文和表格，并在隔离窗口中打开。同步失败时逐项验证旧快照，无有效快照时构建失败。

## 验证

在项目根目录依次运行 pnpm test、pnpm check、pnpm build 和 node scripts/verify-static.mjs。在预览服务运行时执行 pnpm test:browser 和 node scripts/verify-manual.mjs。可以用 SITE_PREVIEW_URL 指定预览地址，用 PLAYWRIGHT_MODULE 指定 Playwright 的安装路径。截图和报告保存在 artifacts 下。

## 上线顺序

先发布官网并确认中英文目录和案例详情可访问，再部署 raiagentai 的 Gateway 和 OpenResty 配置。生产服务通过 R_PLATFORM_REDIRECT_PUBLIC_PAGES=1 启用公开页面跳转。需要回退时在平台环境文件中设为 0 并重启 Gateway。开发环境默认关闭。

## 中文手册

手册内容位于 `src/content/manual/`，入口为 `/docs/`。截图清单及群公告放在 `design/manual/`。

## 生产发布

官网 https://zerowallscience.org/ 由 `codemeaixyz` 上的 Nginx 提供静态页面。当前版本位于 `/var/www/zerowallscience-web/current`。

推送到 `main` 会触发 GitHub Actions 的 Publish website。工作流运行测试、类型检查和构建，为静态文件生成 `SHA256SUMS` 后上传归档。`deploy/static-site.sh` 持有发布锁，校验文件并原子切换 `current`。脚本从源站和公网逐字节核对页面与手册截图，并验证跳转和 404。检查失败时恢复上一版。

仓库 Actions 变量 `DEPLOY_HOST`、`DEPLOY_PORT`、`DEPLOY_USER` 指向源站的官网专用账户。Secret `DEPLOY_KEY` 存放该账户的私钥，`DEPLOY_KNOWN_HOSTS` 存放经管理员核对的 `[主机]:端口` 主机公钥记录。更换开发电脑无需复制发布私钥。

源站发布账户可写官网的 `incoming`、`releases`、发布锁及 `current` 链接。管理员把 `deploy/site-nginx.sh` 安装为 root 所有的 `/usr/local/sbin/zerowallscience-web-nginx`，并为发布账户配置仅此命令的免密 sudo。当站点 HTTPS 配置有变化时，该命令从 GitHub 的 `main` 读取配置，核对本次构建提供的 SHA-256，测试并重载 Nginx。页面验证失败时，发布脚本同时调用该命令恢复上一次配置。
