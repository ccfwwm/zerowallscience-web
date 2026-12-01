interface Screenshot {
  file: string;
  version: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  detailWidth: number;
  detailHeight: number;
}

export const screenshotManifest: Record<string, Screenshot | undefined> = {
  "chat-01": {
    "file": "chat-01-9.1.14",
    "version": "9.1.14",
    "alt": "从左侧栏开启新会话",
    "caption": "从左侧栏开启新会话",
    "width": 1800,
    "height": 1175,
    "detailWidth": 444,
    "detailHeight": 251
  },
  "chat-02": {
    "file": "chat-02-9.1.14",
    "version": "9.1.14",
    "alt": "输入问题，并明确要表格和每段的时长",
    "caption": "输入问题，并明确要表格和每段的时长",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1176,
    "detailHeight": 229
  },
  "chat-03": {
    "file": "chat-03-9.1.14",
    "version": "9.1.14",
    "alt": "检查当前模型后点击发送",
    "caption": "检查当前模型后点击发送",
    "width": 1800,
    "height": 1175,
    "detailWidth": 512,
    "detailHeight": 204
  },
  "chat-04": {
    "file": "chat-04-9.1.14",
    "version": "9.1.14",
    "alt": "回复生成时，可点击输入框旁的停止按钮",
    "caption": "回复生成时，可点击输入框旁的停止按钮",
    "width": 1800,
    "height": 1175,
    "detailWidth": 253,
    "detailHeight": 169
  },
  "chat-05": {
    "file": "chat-05-9.1.14",
    "version": "9.1.14",
    "alt": "回复完成后，检查三个环节和每段时间",
    "caption": "回复完成后，检查三个环节和每段时间",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1108,
    "detailHeight": 433
  },
  "chat-06": {
    "file": "chat-06-9.1.14",
    "version": "9.1.14",
    "alt": "继续在同一会话输入追问，复用上轮上下文",
    "caption": "继续在同一会话输入追问，复用上轮上下文",
    "width": 1800,
    "height": 1175,
    "detailWidth": 546,
    "detailHeight": 187
  },
  "cloud-account-01": {
    "file": "cloud-account-01-9.1.14",
    "version": "9.1.14",
    "alt": "AI 平台窗口上方可选择「登录」或「注册」",
    "caption": "AI 平台窗口上方可选择「登录」或「注册」",
    "width": 1603,
    "height": 1020,
    "detailWidth": 716,
    "detailHeight": 207
  },
  "cloud-account-02": {
    "file": "cloud-account-02-9.1.14",
    "version": "9.1.14",
    "alt": "已有账号时填写注册邮箱和密码，再点击「登录」",
    "caption": "已有账号时填写注册邮箱和密码，再点击「登录」",
    "width": 1603,
    "height": 1020,
    "detailWidth": 726,
    "detailHeight": 467
  },
  "cloud-account-03": {
    "file": "cloud-account-03-9.1.14",
    "version": "9.1.14",
    "alt": "没有账号时，先点击上方的「注册」页签",
    "caption": "没有账号时，先点击上方的「注册」页签",
    "width": 1603,
    "height": 1020,
    "detailWidth": 462,
    "detailHeight": 207
  },
  "cloud-account-04": {
    "file": "cloud-account-04-9.1.14",
    "version": "9.1.14",
    "alt": "注册时填写能接收邮件的邮箱，并设置账户密码",
    "caption": "注册时填写能接收邮件的邮箱，并设置账户密码",
    "width": 1603,
    "height": 1020,
    "detailWidth": 726,
    "detailHeight": 315
  },
  "cloud-account-05": {
    "file": "cloud-account-05-9.1.14",
    "version": "9.1.14",
    "alt": "填好邮箱后发送验证码，查收邮件并填写 6 位数字",
    "caption": "填好邮箱后发送验证码，查收邮件并填写 6 位数字",
    "width": 1603,
    "height": 1020,
    "detailWidth": 726,
    "detailHeight": 214
  },
  "cloud-account-06": {
    "file": "cloud-account-06-9.1.14",
    "version": "9.1.14",
    "alt": "填写正确的邮箱、密码和验证码后，点击底部「注册」",
    "caption": "填写正确的邮箱、密码和验证码后，点击底部「注册」",
    "width": 1603,
    "height": 1020,
    "detailWidth": 726,
    "detailHeight": 212
  },
  "cloud-account-07": {
    "file": "cloud-account-07-9.1.14",
    "version": "9.1.14",
    "alt": "登录后进入账户中心，确认账户在线并查看余额，示例余额已遮挡",
    "caption": "登录后进入账户中心，确认账户在线并查看余额，示例余额已遮挡",
    "width": 1800,
    "height": 1175,
    "detailWidth": 811,
    "detailHeight": 252
  },
  "cloud-account-08": {
    "file": "cloud-account-08-9.1.14",
    "version": "9.1.14",
    "alt": "在账户中心概览点击「充值」",
    "caption": "在账户中心概览点击「充值」",
    "width": 1800,
    "height": 1175,
    "detailWidth": 309,
    "detailHeight": 212
  },
  "cloud-account-09": {
    "file": "cloud-account-09-9.1.14",
    "version": "9.1.14",
    "alt": "选择金额和支付方式，再点击「生成支付订单」",
    "caption": "选择金额和支付方式，再点击「生成支付订单」",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1065,
    "detailHeight": 485
  },
  "cloud-account-10": {
    "file": "cloud-account-10-9.1.14",
    "version": "9.1.14",
    "alt": "完成支付后，在「最近订单」查看状态，必要时点击刷新",
    "caption": "完成支付后，在「最近订单」查看状态，必要时点击刷新",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1123,
    "detailHeight": 217
  },
  "cloud-account-11": {
    "file": "cloud-account-11-9.1.14",
    "version": "9.1.14",
    "alt": "云账户同步后，可在模型菜单看到可用模型",
    "caption": "云账户同步后，可在模型菜单看到可用模型",
    "width": 1800,
    "height": 1175,
    "detailWidth": 683,
    "detailHeight": 564
  },
  "cloud-account-12": {
    "file": "cloud-account-12-9.1.14",
    "version": "9.1.14",
    "alt": "使用原注册邮箱申请重置密码",
    "caption": "使用原注册邮箱申请重置密码",
    "width": 1603,
    "height": 1020,
    "detailWidth": 726,
    "detailHeight": 282
  },
  "files-01": {
    "file": "files-01-9.1.14",
    "version": "9.1.14",
    "alt": "从输入区的添加菜单选择文件",
    "caption": "从输入区的添加菜单选择文件",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1164,
    "detailHeight": 207
  },
  "files-03": {
    "file": "files-03-9.1.14",
    "version": "9.1.14",
    "alt": "添加普通 CSV 后，输入框出现文件引用",
    "caption": "添加普通 CSV 后，输入框出现文件引用",
    "width": 1800,
    "height": 1175,
    "detailWidth": 434,
    "detailHeight": 192
  },
  "files-04": {
    "file": "files-04-9.1.14",
    "version": "9.1.14",
    "alt": "模型读取 CSV 后，按原始数据列出三个环节和 30 分钟总时长",
    "caption": "模型读取 CSV 后，按原始数据列出三个环节和 30 分钟总时长",
    "width": 1603,
    "height": 1020,
    "detailWidth": 1063,
    "detailHeight": 432
  },
  "files-05": {
    "file": "files-05-9.1.14",
    "version": "9.1.14",
    "alt": "图片添加成功后，在输入框内显示缩略图",
    "caption": "图片添加成功后，在输入框内显示缩略图",
    "width": 1800,
    "height": 1175,
    "detailWidth": 291,
    "detailHeight": 242
  },
  "files-06": {
    "file": "files-06-9.1.14",
    "version": "9.1.14",
    "alt": "回答正确描述了示例图片中的三种形状与颜色",
    "caption": "回答正确描述了示例图片中的三种形状与颜色",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1141,
    "detailHeight": 194
  },
  "files-07": {
    "file": "files-07-9.1.14",
    "version": "9.1.14",
    "alt": "用缩略图旁的移除按钮从草稿移除图片",
    "caption": "用缩略图旁的移除按钮从草稿移除图片",
    "width": 1800,
    "height": 1175,
    "detailWidth": 291,
    "detailHeight": 242
  },
  "install-01": {
    "file": "install-01-9.1.14",
    "version": "9.1.14",
    "alt": "中文官网下载区域中用绿框标出的 Windows 下载按钮",
    "caption": "从官网下载当前 Windows 稳定版",
    "width": 2880,
    "height": 1292,
    "detailWidth": 1205,
    "detailHeight": 1005
  },
  "install-02": {
    "file": "install-02-9.1.14",
    "version": "9.1.14",
    "alt": "在文件列表中找到 Windows x64 安装包，双击对应的 EXE",
    "caption": "在文件列表中找到 Windows x64 安装包，双击对应的 EXE",
    "width": 744,
    "height": 97,
    "detailWidth": 676,
    "detailHeight": 86
  },
  "install-03": {
    "file": "install-03-9.1.14",
    "version": "9.1.14",
    "alt": "安装器打开后，右下方显示「立即安装」",
    "caption": "安装器打开后，右下方显示「立即安装」",
    "width": 1008,
    "height": 672,
    "detailWidth": 543,
    "detailHeight": 469
  },
  "install-04": {
    "file": "install-04-9.1.14",
    "version": "9.1.14",
    "alt": "核对安装位置，要改目录时点右侧「选择」",
    "caption": "核对安装位置，要改目录时点右侧「选择」",
    "width": 1008,
    "height": 672,
    "detailWidth": 538,
    "detailHeight": 168
  },
  "install-05": {
    "file": "install-05-9.1.14",
    "version": "9.1.14",
    "alt": "等待安装器完成准备、解压和配置",
    "caption": "等待安装器完成准备、解压和配置",
    "width": 1008,
    "height": 672,
    "detailWidth": 544,
    "detailHeight": 408
  },
  "install-06": {
    "file": "install-06-9.1.14",
    "version": "9.1.14",
    "alt": "安装成功后保留「立即启动」，再点击「完成」",
    "caption": "安装成功后保留「立即启动」，再点击「完成」",
    "width": 1008,
    "height": 672,
    "detailWidth": 543,
    "detailHeight": 395
  },
  "install-07": {
    "file": "install-07-9.1.14",
    "version": "9.1.14",
    "alt": "打开后看到中文工作台、默认工作区和对话输入框；左下角显示版本号",
    "caption": "打开后看到中文工作台、默认工作区和对话输入框；左下角显示版本号",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1100,
    "detailHeight": 444
  },
  "models-01": {
    "file": "models-01-9.1.14",
    "version": "9.1.14",
    "alt": "点击输入框下方的当前模型名称",
    "caption": "点击输入框下方的当前模型名称",
    "width": 1800,
    "height": 1175,
    "detailWidth": 442,
    "detailHeight": 199
  },
  "models-02": {
    "file": "models-02-9.1.14",
    "version": "9.1.14",
    "alt": "模型列表展示当前分组内可以选择的型号",
    "caption": "模型列表展示当前分组内可以选择的型号",
    "width": 1800,
    "height": 1175,
    "detailWidth": 683,
    "detailHeight": 564
  },
  "models-03": {
    "file": "models-03-9.1.14",
    "version": "9.1.14",
    "alt": "在搜索框定位要使用的模型",
    "caption": "在搜索框定位要使用的模型",
    "width": 1800,
    "height": 1175,
    "detailWidth": 683,
    "detailHeight": 266
  },
  "models-04": {
    "file": "models-04-9.1.14",
    "version": "9.1.14",
    "alt": "选择后，输入区下方显示当前模型",
    "caption": "选择后，输入区下方显示当前模型",
    "width": 1800,
    "height": 1175,
    "detailWidth": 428,
    "detailHeight": 199
  },
  "models-05": {
    "file": "models-05-9.1.14",
    "version": "9.1.14",
    "alt": "留在同一会话切换模型，再查看新的模型名",
    "caption": "留在同一会话切换模型，再查看新的模型名",
    "width": 1800,
    "height": 1175,
    "detailWidth": 442,
    "detailHeight": 199
  },
  "models-06": {
    "file": "models-06-9.1.14",
    "version": "9.1.14",
    "alt": "换用另一模型后，下一条回复仍出现在当前对话",
    "caption": "换用另一模型后，下一条回复仍出现在当前对话",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1108,
    "detailHeight": 433
  },
  "setup-01": {
    "file": "setup-01-9.1.14",
    "version": "9.1.14",
    "alt": "新会话里可以查看和切换当前工作区",
    "caption": "新会话里可以查看和切换当前工作区",
    "width": 1800,
    "height": 1175,
    "detailWidth": 359,
    "detailHeight": 199
  },
  "setup-04": {
    "file": "setup-04-9.1.14",
    "version": "9.1.14",
    "alt": "从设置选择模型，管理已配置的服务",
    "caption": "从设置选择模型，管理已配置的服务",
    "width": 1800,
    "height": 1175,
    "detailWidth": 442,
    "detailHeight": 214
  },
  "setup-05": {
    "file": "setup-05-9.1.14",
    "version": "9.1.14",
    "alt": "从添加模型提供商选择自定义模型 API",
    "caption": "从添加模型提供商选择自定义模型 API",
    "width": 1800,
    "height": 1175,
    "detailWidth": 383,
    "detailHeight": 199
  },
  "setup-06": {
    "file": "setup-06-9.1.14",
    "version": "9.1.14",
    "alt": "按字段填写服务商提供的地址、协议和密钥",
    "caption": "按字段填写服务商提供的地址、协议和密钥",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1073,
    "detailHeight": 379
  },
  "sidebars-01": {
    "file": "sidebars-01-9.1.14",
    "version": "9.1.14",
    "alt": "点击顶栏左上角图标找回左侧栏",
    "caption": "点击顶栏左上角图标找回左侧栏",
    "width": 1800,
    "height": 1175,
    "detailWidth": 463,
    "detailHeight": 200
  },
  "sidebars-02": {
    "file": "sidebars-02-9.1.14",
    "version": "9.1.14",
    "alt": "从左侧栏访问工作区、历史会话和设置",
    "caption": "从左侧栏访问工作区、历史会话和设置",
    "width": 1800,
    "height": 1175,
    "detailWidth": 388,
    "detailHeight": 863
  },
  "sidebars-03": {
    "file": "sidebars-03-9.1.14",
    "version": "9.1.14",
    "alt": "点击顶栏按钮收起左侧栏",
    "caption": "点击顶栏按钮收起左侧栏",
    "width": 1800,
    "height": 1175,
    "detailWidth": 463,
    "detailHeight": 269
  },
  "sidebars-04": {
    "file": "sidebars-04-9.1.14",
    "version": "9.1.14",
    "alt": "在会话右上角打开右侧栏",
    "caption": "在会话右上角打开右侧栏",
    "width": 1800,
    "height": 1175,
    "detailWidth": 463,
    "detailHeight": 237
  },
  "sidebars-05": {
    "file": "sidebars-05-9.1.14",
    "version": "9.1.14",
    "alt": "在右侧文件面板查看当前会话工作区的文件",
    "caption": "在右侧文件面板查看当前会话工作区的文件",
    "width": 1800,
    "height": 1175,
    "detailWidth": 675,
    "detailHeight": 632
  },
  "sidebars-06": {
    "file": "sidebars-06-9.1.14",
    "version": "9.1.14",
    "alt": "打开工作区的示例图片后，可以在右侧预览",
    "caption": "打开工作区的示例图片后，可以在右侧预览",
    "width": 1800,
    "height": 1175,
    "detailWidth": 738,
    "detailHeight": 1105
  },
  "update-01": {
    "file": "update-01-9.1.13",
    "version": "9.1.13",
    "alt": "升级前，在更新页核对当前版本",
    "caption": "升级前，在更新页核对当前版本",
    "width": 1603,
    "height": 1020,
    "detailWidth": 453,
    "detailHeight": 192
  },
  "update-02": {
    "file": "update-02-9.1.13",
    "version": "9.1.13",
    "alt": "在桌面应用区域选择检查更新",
    "caption": "在桌面应用区域选择检查更新",
    "width": 1603,
    "height": 1020,
    "detailWidth": 320,
    "detailHeight": 209
  },
  "update-03": {
    "file": "update-03-9.1.13",
    "version": "9.1.13",
    "alt": "发现新版本后，点击一键更新",
    "caption": "发现新版本后，点击一键更新",
    "width": 1603,
    "height": 1020,
    "detailWidth": 1130,
    "detailHeight": 239
  },
  "update-04": {
    "file": "update-04-9.1.13",
    "version": "9.1.13",
    "alt": "后台下载显示下载进度与目标版本",
    "caption": "后台下载显示下载进度与目标版本",
    "width": 1603,
    "height": 1020,
    "detailWidth": 497,
    "detailHeight": 192
  },
  "update-05": {
    "file": "update-05-9.1.13",
    "version": "9.1.13",
    "alt": "下载校验完成后，可稍后重启或重启并应用",
    "caption": "下载校验完成后，可稍后重启或重启并应用",
    "width": 1603,
    "height": 1020,
    "detailWidth": 453,
    "detailHeight": 209
  },
  "update-06": {
    "file": "update-06-9.1.13",
    "version": "9.1.13",
    "alt": "点击重启并应用，开始安装已下载的更新",
    "caption": "点击重启并应用，开始安装已下载的更新",
    "width": 1603,
    "height": 1020,
    "detailWidth": 628,
    "detailHeight": 336
  },
  "update-08": {
    "file": "update-08-9.1.14",
    "version": "9.1.14",
    "alt": "重新打开后，在左下角核对已安装的版本",
    "caption": "重新打开后，在左下角核对已安装的版本",
    "width": 1800,
    "height": 1175,
    "detailWidth": 453,
    "detailHeight": 192
  },
  "update-09": {
    "file": "update-09-9.1.14",
    "version": "9.1.14",
    "alt": "升级后，原来的组会问答仍可在历史记录中打开",
    "caption": "升级后，原来的组会问答仍可在历史记录中打开",
    "width": 1800,
    "height": 1175,
    "detailWidth": 417,
    "detailHeight": 800
  },
  "update-10": {
    "file": "update-10-9.1.14",
    "version": "9.1.14",
    "alt": "再次检查后，桌面应用显示当前已是最新版本",
    "caption": "再次检查后，桌面应用显示当前已是最新版本",
    "width": 1800,
    "height": 1175,
    "detailWidth": 453,
    "detailHeight": 230
  },
  "update-11": {
    "file": "update-11-9.1.14",
    "version": "9.1.14",
    "alt": "更新页分别显示桌面应用、运行组件和插件",
    "caption": "更新页分别显示桌面应用、运行组件和插件",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1207,
    "detailHeight": 749
  },
  "prompting-01": {
    "file": "prompting-01-9.1.14",
    "version": "9.1.14",
    "alt": "把任务要求写在同一条消息里",
    "caption": "把任务要求写在同一条消息里",
    "width": 1602,
    "height": 1020,
    "detailWidth": 658,
    "detailHeight": 122
  },
  "prompting-02": {
    "file": "prompting-02-9.1.14",
    "version": "9.1.14",
    "alt": "核对表格、总时长与讨论问题",
    "caption": "核对表格、总时长与讨论问题",
    "width": 1602,
    "height": 1020,
    "detailWidth": 898,
    "detailHeight": 438
  },
  "prompting-03": {
    "file": "prompting-03-9.1.14",
    "version": "9.1.14",
    "alt": "在同一会话撰写具体追问",
    "caption": "在同一会话撰写具体追问",
    "width": 1602,
    "height": 1020,
    "detailWidth": 924,
    "detailHeight": 145
  },
  "prompting-04": {
    "file": "prompting-04-9.1.14",
    "version": "9.1.14",
    "alt": "检查修改后的时间和影响",
    "caption": "检查修改后的时间和影响",
    "width": 1602,
    "height": 1020,
    "detailWidth": 901,
    "detailHeight": 303
  },
  "skills-01": {
    "file": "skills-01-9.1.14",
    "version": "9.1.14",
    "alt": "从插件进入技能目录",
    "caption": "从插件进入技能目录",
    "width": 1602,
    "height": 1020,
    "detailWidth": 750,
    "detailHeight": 144
  },
  "skills-02": {
    "file": "skills-02-9.1.14",
    "version": "9.1.14",
    "alt": "在 Skills 管理中按名搜索并确认开关",
    "caption": "在 Skills 管理中按名搜索并确认开关",
    "width": 1602,
    "height": 1020,
    "detailWidth": 1014,
    "detailHeight": 535
  },
  "skills-03": {
    "file": "skills-03-9.1.14",
    "version": "9.1.14",
    "alt": "在消息框输入斜杠查看可用指令和技能",
    "caption": "在消息框输入斜杠查看可用指令和技能",
    "width": 1602,
    "height": 1020,
    "detailWidth": 936,
    "detailHeight": 500
  },
  "skills-04": {
    "file": "skills-04-9.1.14",
    "version": "9.1.14",
    "alt": "按名称筛选 PPT 技能",
    "caption": "按名称筛选 PPT 技能",
    "width": 1602,
    "height": 1020,
    "detailWidth": 918,
    "detailHeight": 482
  },
  "skills-05": {
    "file": "skills-05-9.1.14",
    "version": "9.1.14",
    "alt": "在 ppt-maker 标签后写明制作要求",
    "caption": "在 ppt-maker 标签后写明制作要求",
    "width": 1602,
    "height": 1020,
    "detailWidth": 925,
    "detailHeight": 151
  },
  "skills-06": {
    "file": "skills-06-9.1.14",
    "version": "9.1.14",
    "alt": "查看生成的 PPTX 文件和可编辑工作台",
    "caption": "查看生成的 PPTX 文件和可编辑工作台",
    "width": 1602,
    "height": 1020,
    "detailWidth": 501,
    "detailHeight": 386
  },
  "mcp-01": {
    "file": "mcp-01-9.1.14",
    "version": "9.1.14",
    "alt": "在设置里找到 MCP 入口",
    "caption": "在设置里找到 MCP 入口",
    "width": 1602,
    "height": 1020,
    "detailWidth": 409,
    "detailHeight": 552
  },
  "mcp-02": {
    "file": "mcp-02-9.1.14",
    "version": "9.1.14",
    "alt": "stdio 服务器需要名称、命名空间、命令和参数",
    "caption": "stdio 服务器需要名称、命名空间、命令和参数",
    "width": 1602,
    "height": 1020,
    "detailWidth": 994,
    "detailHeight": 771
  },
  "mcp-03": {
    "file": "mcp-03-9.1.14",
    "version": "9.1.14",
    "alt": "HTTP 连接需要 MCP 地址和请求头引用",
    "caption": "HTTP 连接需要 MCP 地址和请求头引用",
    "width": 1602,
    "height": 1020,
    "detailWidth": 725,
    "detailHeight": 700
  },
  "mcp-04": {
    "file": "mcp-04-9.1.14",
    "version": "9.1.14",
    "alt": "查看已启用的 zerowallrmcp 连接",
    "caption": "查看已启用的 zerowallrmcp 连接",
    "width": 1602,
    "height": 1020,
    "detailWidth": 717,
    "detailHeight": 353
  },
  "mcp-05": {
    "file": "mcp-05-9.1.14",
    "version": "9.1.14",
    "alt": "核对只读查询返回的工具目录",
    "caption": "核对只读查询返回的工具目录",
    "width": 1602,
    "height": 1020,
    "detailWidth": 907,
    "detailHeight": 503
  },
  "zerowall-mcp-01": {
    "file": "zerowall-mcp-01-9.1.14",
    "version": "9.1.14",
    "alt": "在环境配置中找到 zerowallrmcp",
    "caption": "在环境配置中找到 zerowallrmcp",
    "width": 1602,
    "height": 1020,
    "detailWidth": 1293,
    "detailHeight": 118
  },
  "zerowall-mcp-02": {
    "file": "zerowall-mcp-02-9.1.14",
    "version": "9.1.14",
    "alt": "查看服务地址和密钥输入位置",
    "caption": "查看服务地址和密钥输入位置",
    "width": 1602,
    "height": 1020,
    "detailWidth": 984,
    "detailHeight": 213
  },
  "zerowall-mcp-03": {
    "file": "zerowall-mcp-03-9.1.14",
    "version": "9.1.14",
    "alt": "在 MCP 连接页检查 zerowallrmcp 状态",
    "caption": "在 MCP 连接页检查 zerowallrmcp 状态",
    "width": 1602,
    "height": 1020,
    "detailWidth": 998,
    "detailHeight": 663
  },
  "zerowall-mcp-04": {
    "file": "zerowall-mcp-04-9.1.14",
    "version": "9.1.14",
    "alt": "确认连接后查看可用工具和数量",
    "caption": "确认连接后查看可用工具和数量",
    "width": 1602,
    "height": 1020,
    "detailWidth": 717,
    "detailHeight": 353
  },
  "zerowall-mcp-05": {
    "file": "zerowall-mcp-05-9.1.14",
    "version": "9.1.14",
    "alt": "发送只读 R 工具目录查询",
    "caption": "发送只读 R 工具目录查询",
    "width": 1602,
    "height": 1020,
    "detailWidth": 925,
    "detailHeight": 203
  },
  "zerowall-mcp-06": {
    "file": "zerowall-mcp-06-9.1.14",
    "version": "9.1.14",
    "alt": "在轨迹中核对 zerowallrmcp 的调用结果",
    "caption": "在轨迹中核对 zerowallrmcp 的调用结果",
    "width": 1602,
    "height": 1020,
    "detailWidth": 912,
    "detailHeight": 604
  },
  "powerpoint-01": {
    "file": "powerpoint-01-9.1.14",
    "version": "9.1.14",
    "alt": "指定两页 PPT 的比例、内容和格式",
    "caption": "指定两页 PPT 的比例、内容和格式",
    "width": 1602,
    "height": 1020,
    "detailWidth": 930,
    "detailHeight": 210
  },
  "powerpoint-02": {
    "file": "powerpoint-02-9.1.14",
    "version": "9.1.14",
    "alt": "查看可编辑 PPTX 下载项",
    "caption": "查看可编辑 PPTX 下载项",
    "width": 1602,
    "height": 1020,
    "detailWidth": 501,
    "detailHeight": 386
  },
  "powerpoint-03": {
    "file": "powerpoint-03-9.1.14",
    "version": "9.1.14",
    "alt": "在工作台检查第二页的议程分配",
    "caption": "在工作台检查第二页的议程分配",
    "width": 1602,
    "height": 1020,
    "detailWidth": 728,
    "detailHeight": 561
  },
  "powerpoint-04": {
    "file": "powerpoint-04-9.1.14",
    "version": "9.1.14",
    "alt": "工作台右上角的 PPTX 导出入口",
    "caption": "工作台右上角的 PPTX 导出入口",
    "width": 1602,
    "height": 1020,
    "detailWidth": 720,
    "detailHeight": 135
  },
  "image-generation-01": {
    "file": "image-generation-01-9.1.14",
    "version": "9.1.14",
    "alt": "使用 gpt-image-generator 发起图片任务",
    "caption": "使用 gpt-image-generator 发起图片任务",
    "width": 1602,
    "height": 1020,
    "detailWidth": 924,
    "detailHeight": 166
  },
  "image-generation-02": {
    "file": "image-generation-02-9.1.14",
    "version": "9.1.14",
    "alt": "描述 PNG 比例、构图和保存名称",
    "caption": "描述 PNG 比例、构图和保存名称",
    "width": 1602,
    "height": 1020,
    "detailWidth": 927,
    "detailHeight": 218
  },
  "image-generation-03": {
    "file": "image-generation-03-9.1.14",
    "version": "9.1.14",
    "alt": "检查 16:9 PNG 实际预览",
    "caption": "检查 16:9 PNG 实际预览",
    "width": 1602,
    "height": 1020,
    "detailWidth": 860,
    "detailHeight": 578
  },
  "image-generation-04": {
    "file": "image-generation-04-9.1.14",
    "version": "9.1.14",
    "alt": "查看 PNG 下载链接和文件卡片",
    "caption": "查看 PNG 下载链接和文件卡片",
    "width": 1602,
    "height": 1020,
    "detailWidth": 896,
    "detailHeight": 215
  },
  "image-models-01": {
    "file": "image-models-01-9.1.14",
    "version": "9.1.14",
    "alt": "打开生图配置并查看当前模型",
    "caption": "打开生图配置并查看当前模型",
    "width": 1602,
    "height": 1020,
    "detailWidth": 409,
    "detailHeight": 552
  },
  "image-models-02": {
    "file": "image-models-02-9.1.14",
    "version": "9.1.14",
    "alt": "展开生图模型目录并检查模型分组",
    "caption": "展开生图模型目录并检查模型分组",
    "width": 1602,
    "height": 1020,
    "detailWidth": 1022,
    "detailHeight": 586
  },
  "image-models-03": {
    "file": "image-models-03-9.1.14",
    "version": "9.1.14",
    "alt": "确认协议、质量选项和保存入口",
    "caption": "确认协议、质量选项和保存入口",
    "width": 1602,
    "height": 1020,
    "detailWidth": 1021,
    "detailHeight": 637
  },
  "image-models-04": {
    "file": "image-models-04-9.1.14",
    "version": "9.1.14",
    "alt": "分清生图配置与环境配置的作用",
    "caption": "分清生图配置与环境配置的作用",
    "width": 1602,
    "height": 1020,
    "detailWidth": 1291,
    "detailHeight": 489
  },
  "cloud-routing-01": {
    "file": "cloud-routing-01",
    "version": "9.1.14",
    "alt": "进入账户概览，找到「服务节点」。",
    "caption": "进入账户概览，找到「服务节点」。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 989,
    "detailHeight": 202
  },
  "cloud-routing-02": {
    "file": "cloud-routing-02",
    "version": "9.1.14",
    "alt": "选择香港地址后，确认账户显示「在线」。",
    "caption": "选择香港地址后，确认账户显示「在线」。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 989,
    "detailHeight": 338
  },
  "cloud-routing-03": {
    "file": "cloud-routing-03",
    "version": "9.1.14",
    "alt": "从「模型服务」点「同步模型」。",
    "caption": "从「模型服务」点「同步模型」。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 769,
    "detailHeight": 205
  },
  "plugins-01": {
    "file": "plugins-01",
    "version": "9.1.14",
    "alt": "在「已安装」页右上角打开「添加插件」。",
    "caption": "在「已安装」页右上角打开「添加插件」。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 509,
    "detailHeight": 210
  },
  "plugins-02": {
    "file": "plugins-02",
    "version": "9.1.14",
    "alt": "在添加插件窗口填写包名或地址，并找到「安装」。",
    "caption": "在添加插件窗口填写包名或地址，并找到「安装」。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 728,
    "detailHeight": 680
  },
  "plugins-03": {
    "file": "plugins-03",
    "version": "9.1.14",
    "alt": "打开「安装源」选择适用的 npm 源。",
    "caption": "打开「安装源」选择适用的 npm 源。",
    "width": 1282,
    "height": 817,
    "detailWidth": 242,
    "detailHeight": 91
  },
  "plugins-04": {
    "file": "plugins-04",
    "version": "9.1.14",
    "alt": "在「已安装」找到 Claude 编程助手，点击名称查看详情。",
    "caption": "在「已安装」找到 Claude 编程助手，点击名称查看详情。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 669,
    "detailHeight": 186
  },
  "claude-mode-01": {
    "file": "claude-mode-01",
    "version": "9.1.14",
    "alt": "展开会话模式，选择「Claude Code」。",
    "caption": "展开会话模式，选择「Claude Code」。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 525,
    "detailHeight": 504
  },
  "claude-mode-02": {
    "file": "claude-mode-02",
    "version": "9.1.14",
    "alt": "核对已选模式，再检查输入框下方的模型。",
    "caption": "核对已选模式，再检查输入框下方的模型。",
    "width": 1282,
    "height": 817,
    "detailWidth": 749,
    "detailHeight": 203
  },
  "claude-mode-03": {
    "file": "claude-mode-03",
    "version": "9.1.14",
    "alt": "查看 Claude 运行时是否就绪，需要时刷新诊断。",
    "caption": "查看 Claude 运行时是否就绪，需要时刷新诊断。",
    "width": 1603,
    "height": 1020,
    "detailWidth": 992,
    "detailHeight": 321
  },
  "references-01": {
    "file": "sidebars-02-9.1.14",
    "version": "9.1.14",
    "alt": "左栏的工作区下面列出可选的历史会话。",
    "caption": "左栏的工作区下面列出可选的历史会话。",
    "width": 1800,
    "height": 1175,
    "detailWidth": 388,
    "detailHeight": 863
  },
  "references-03": {
    "file": "references-03",
    "version": "9.1.14",
    "alt": "从右侧文件树的文件行拖到当前输入框。",
    "caption": "从右侧文件树的文件行拖到当前输入框。",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1339,
    "detailHeight": 946
  },
  "references-04": {
    "file": "files-05-9.1.14",
    "version": "9.1.14",
    "alt": "从本机添加的图片会显示为预览。",
    "caption": "从本机添加的图片会显示为预览。",
    "width": 1800,
    "height": 1175,
    "detailWidth": 291,
    "detailHeight": 242
  },
  "references-02": {
    "file": "references-02",
    "version": "9.1.14",
    "alt": "从左侧历史会话的标题拖到当前输入框。",
    "caption": "从左侧历史会话的标题拖到当前输入框。",
    "width": 1800,
    "height": 1175,
    "detailWidth": 1048,
    "detailHeight": 232
  }
};
