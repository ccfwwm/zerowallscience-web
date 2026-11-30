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
    "width": 1920,
    "height": 1233,
    "detailWidth": 638,
    "detailHeight": 330
  },
  "chat-02": {
    "file": "chat-02-9.1.14",
    "version": "9.1.14",
    "alt": "输入问题，并明确要表格和每段的时长",
    "caption": "输入问题，并明确要表格和每段的时长",
    "width": 1280,
    "height": 822,
    "detailWidth": 771,
    "detailHeight": 165
  },
  "chat-03": {
    "file": "chat-03-9.1.14",
    "version": "9.1.14",
    "alt": "检查当前模型后点击发送",
    "caption": "检查当前模型后点击发送",
    "width": 1280,
    "height": 822,
    "detailWidth": 391,
    "detailHeight": 137
  },
  "chat-04": {
    "file": "chat-04-9.1.14",
    "version": "9.1.14",
    "alt": "回复生成时，可点击输入框旁的停止按钮",
    "caption": "回复生成时，可点击输入框旁的停止按钮",
    "width": 1280,
    "height": 822,
    "detailWidth": 392,
    "detailHeight": 128
  },
  "chat-05": {
    "file": "chat-05-9.1.14",
    "version": "9.1.14",
    "alt": "回复完成后，检查三个环节和每段时间",
    "caption": "回复完成后，检查三个环节和每段时间",
    "width": 1280,
    "height": 822,
    "detailWidth": 782,
    "detailHeight": 284
  },
  "chat-06": {
    "file": "chat-06-9.1.14",
    "version": "9.1.14",
    "alt": "继续在同一会话输入追问，复用上轮上下文",
    "caption": "继续在同一会话输入追问，复用上轮上下文",
    "width": 1280,
    "height": 822,
    "detailWidth": 409,
    "detailHeight": 110
  },
  "cloud-account-01": {
    "file": "cloud-account-01-9.1.14",
    "version": "9.1.14",
    "alt": "AI 平台窗口上方可选择「登录」或「注册」",
    "caption": "AI 平台窗口上方可选择「登录」或「注册」",
    "width": 820,
    "height": 534,
    "detailWidth": 459,
    "detailHeight": 165
  },
  "cloud-account-02": {
    "file": "cloud-account-02-9.1.14",
    "version": "9.1.14",
    "alt": "已有账号时填写注册邮箱和密码，再点击「登录」",
    "caption": "已有账号时填写注册邮箱和密码，再点击「登录」",
    "width": 820,
    "height": 534,
    "detailWidth": 464,
    "detailHeight": 358
  },
  "cloud-account-03": {
    "file": "cloud-account-03-9.1.14",
    "version": "9.1.14",
    "alt": "没有账号时，先点击上方的「注册」页签",
    "caption": "没有账号时，先点击上方的「注册」页签",
    "width": 820,
    "height": 534,
    "detailWidth": 459,
    "detailHeight": 130
  },
  "cloud-account-04": {
    "file": "cloud-account-04-9.1.14",
    "version": "9.1.14",
    "alt": "注册时填写能接收邮件的邮箱，并设置账户密码",
    "caption": "注册时填写能接收邮件的邮箱，并设置账户密码",
    "width": 820,
    "height": 646,
    "detailWidth": 463,
    "detailHeight": 248
  },
  "cloud-account-05": {
    "file": "cloud-account-05-9.1.14",
    "version": "9.1.14",
    "alt": "填好邮箱后发送验证码，查收邮件并填写 6 位数字",
    "caption": "填好邮箱后发送验证码，查收邮件并填写 6 位数字",
    "width": 820,
    "height": 646,
    "detailWidth": 465,
    "detailHeight": 111
  },
  "cloud-account-06": {
    "file": "cloud-account-06-9.1.14",
    "version": "9.1.14",
    "alt": "填写正确的邮箱、密码和验证码后，点击底部「注册」",
    "caption": "填写正确的邮箱、密码和验证码后，点击底部「注册」",
    "width": 820,
    "height": 646,
    "detailWidth": 465,
    "detailHeight": 136
  },
  "cloud-account-07": {
    "file": "cloud-account-07-9.1.14",
    "version": "9.1.14",
    "alt": "登录后进入账户中心，确认账户在线并查看余额，示例余额已遮挡",
    "caption": "登录后进入账户中心，确认账户在线并查看余额，示例余额已遮挡",
    "width": 780,
    "height": 624,
    "detailWidth": 654,
    "detailHeight": 187
  },
  "cloud-account-08": {
    "file": "cloud-account-08-9.1.14",
    "version": "9.1.14",
    "alt": "在账户中心概览点击「充值」",
    "caption": "在账户中心概览点击「充值」",
    "width": 780,
    "height": 624,
    "detailWidth": 484,
    "detailHeight": 176
  },
  "cloud-account-09": {
    "file": "cloud-account-09-9.1.14",
    "version": "9.1.14",
    "alt": "选择金额和支付方式，再点击「生成支付订单」",
    "caption": "选择金额和支付方式，再点击「生成支付订单」",
    "width": 728,
    "height": 406,
    "detailWidth": 728,
    "detailHeight": 406
  },
  "cloud-account-10": {
    "file": "cloud-account-10-9.1.14",
    "version": "9.1.14",
    "alt": "完成支付后，在「最近订单」查看状态，必要时点击刷新",
    "caption": "完成支付后，在「最近订单」查看状态，必要时点击刷新",
    "width": 728,
    "height": 50,
    "detailWidth": 728,
    "detailHeight": 50
  },
  "cloud-account-11": {
    "file": "cloud-account-11-9.1.14",
    "version": "9.1.14",
    "alt": "云账户同步后，可在模型菜单看到可用模型",
    "caption": "云账户同步后，可在模型菜单看到可用模型",
    "width": 1280,
    "height": 822,
    "detailWidth": 443,
    "detailHeight": 383
  },
  "cloud-account-12": {
    "file": "cloud-account-12-9.1.14",
    "version": "9.1.14",
    "alt": "使用原注册邮箱申请重置密码",
    "caption": "使用原注册邮箱申请重置密码",
    "width": 820,
    "height": 500,
    "detailWidth": 465,
    "detailHeight": 242
  },
  "files-01": {
    "file": "files-01-9.1.14",
    "version": "9.1.14",
    "alt": "从输入区的添加菜单选择文件",
    "caption": "从输入区的添加菜单选择文件",
    "width": 1280,
    "height": 822,
    "detailWidth": 777,
    "detailHeight": 257
  },
  "files-03": {
    "file": "files-03-9.1.14",
    "version": "9.1.14",
    "alt": "添加普通 CSV 后，输入框出现文件引用",
    "caption": "添加普通 CSV 后，输入框出现文件引用",
    "width": 1280,
    "height": 822,
    "detailWidth": 385,
    "detailHeight": 173
  },
  "files-04": {
    "file": "files-04-9.1.14",
    "version": "9.1.14",
    "alt": "模型读取 CSV 后，按原始数据列出三个环节和 30 分钟总时长",
    "caption": "模型读取 CSV 后，按原始数据列出三个环节和 30 分钟总时长",
    "width": 1920,
    "height": 1233,
    "detailWidth": 1109,
    "detailHeight": 410
  },
  "files-05": {
    "file": "files-05-9.1.14",
    "version": "9.1.14",
    "alt": "图片添加成功后，在输入框内显示缩略图",
    "caption": "图片添加成功后，在输入框内显示缩略图",
    "width": 1280,
    "height": 822,
    "detailWidth": 391,
    "detailHeight": 210
  },
  "files-06": {
    "file": "files-06-9.1.14",
    "version": "9.1.14",
    "alt": "回答正确描述了示例图片中的三种形状与颜色",
    "caption": "回答正确描述了示例图片中的三种形状与颜色",
    "width": 1280,
    "height": 822,
    "detailWidth": 721,
    "detailHeight": 144
  },
  "files-07": {
    "file": "files-07-9.1.14",
    "version": "9.1.14",
    "alt": "用缩略图旁的移除按钮从草稿移除图片",
    "caption": "用缩略图旁的移除按钮从草稿移除图片",
    "width": 1280,
    "height": 822,
    "detailWidth": 352,
    "detailHeight": 221
  },
  "install-01": {
    "file": "install-01-9.1.14",
    "version": "9.1.14",
    "alt": "中文官网下载区域中用绿框标出的 Windows 下载按钮",
    "caption": "从官网下载当前 Windows 稳定版",
    "width": 2160,
    "height": 969,
    "detailWidth": 906,
    "detailHeight": 720
  },
  "install-02": {
    "file": "install-02-9.1.14",
    "version": "9.1.14",
    "alt": "在文件列表中找到 Windows x64 安装包，双击对应的 EXE",
    "caption": "在文件列表中找到 Windows x64 安装包，双击对应的 EXE",
    "width": 445,
    "height": 67,
    "detailWidth": 445,
    "detailHeight": 67
  },
  "install-03": {
    "file": "install-03-9.1.14",
    "version": "9.1.14",
    "alt": "安装器打开后，右下方显示「立即安装」",
    "caption": "安装器打开后，右下方显示「立即安装」",
    "width": 840,
    "height": 560,
    "detailWidth": 458,
    "detailHeight": 421
  },
  "install-04": {
    "file": "install-04-9.1.14",
    "version": "9.1.14",
    "alt": "核对安装位置，要改目录时点右侧「选择」",
    "caption": "核对安装位置，要改目录时点右侧「选择」",
    "width": 840,
    "height": 560,
    "detailWidth": 453,
    "detailHeight": 156
  },
  "install-05": {
    "file": "install-05-9.1.14",
    "version": "9.1.14",
    "alt": "安装器正在解压文件，进度走完后才会出现完成页",
    "caption": "安装器正在解压文件，进度走完后才会出现完成页",
    "width": 840,
    "height": 560,
    "detailWidth": 454,
    "detailHeight": 367
  },
  "install-06": {
    "file": "install-06-9.1.14",
    "version": "9.1.14",
    "alt": "安装成功后保留「立即启动」，再点击「完成」",
    "caption": "安装成功后保留「立即启动」，再点击「完成」",
    "width": 840,
    "height": 560,
    "detailWidth": 451,
    "detailHeight": 312
  },
  "install-07": {
    "file": "install-07-9.1.14",
    "version": "9.1.14",
    "alt": "打开后看到中文工作台、默认工作区和对话输入框；左下角显示版本号",
    "caption": "打开后看到中文工作台、默认工作区和对话输入框；左下角显示版本号",
    "width": 1920,
    "height": 1233,
    "detailWidth": 1147,
    "detailHeight": 379
  },
  "models-01": {
    "file": "models-01-9.1.14",
    "version": "9.1.14",
    "alt": "点击输入框下方的当前模型名称",
    "caption": "点击输入框下方的当前模型名称",
    "width": 1280,
    "height": 822,
    "detailWidth": 414,
    "detailHeight": 98
  },
  "models-02": {
    "file": "models-02-9.1.14",
    "version": "9.1.14",
    "alt": "模型列表展示当前分组内可以选择的型号",
    "caption": "模型列表展示当前分组内可以选择的型号",
    "width": 1920,
    "height": 1233,
    "detailWidth": 665,
    "detailHeight": 562
  },
  "models-03": {
    "file": "models-03-9.1.14",
    "version": "9.1.14",
    "alt": "在搜索框定位要使用的模型",
    "caption": "在搜索框定位要使用的模型",
    "width": 1920,
    "height": 1233,
    "detailWidth": 669,
    "detailHeight": 210
  },
  "models-04": {
    "file": "models-04-9.1.14",
    "version": "9.1.14",
    "alt": "选择后，输入区下方显示当前模型",
    "caption": "选择后，输入区下方显示当前模型",
    "width": 1920,
    "height": 1233,
    "detailWidth": 619,
    "detailHeight": 147
  },
  "models-05": {
    "file": "models-05-9.1.14",
    "version": "9.1.14",
    "alt": "留在同一会话切换模型，再查看新的模型名",
    "caption": "留在同一会话切换模型，再查看新的模型名",
    "width": 1920,
    "height": 1233,
    "detailWidth": 615,
    "detailHeight": 149
  },
  "models-06": {
    "file": "models-06-9.1.14",
    "version": "9.1.14",
    "alt": "换用另一模型后，下一条回复仍出现在当前对话",
    "caption": "换用另一模型后，下一条回复仍出现在当前对话",
    "width": 1280,
    "height": 822,
    "detailWidth": 779,
    "detailHeight": 263
  },
  "setup-01": {
    "file": "setup-01-9.1.14",
    "version": "9.1.14",
    "alt": "新会话里可以查看和切换当前工作区",
    "caption": "新会话里可以查看和切换当前工作区",
    "width": 1920,
    "height": 1233,
    "detailWidth": 512,
    "detailHeight": 164
  },
  "setup-04": {
    "file": "setup-04-9.1.14",
    "version": "9.1.14",
    "alt": "从设置选择模型，管理已配置的服务",
    "caption": "从设置选择模型，管理已配置的服务",
    "width": 1280,
    "height": 822,
    "detailWidth": 399,
    "detailHeight": 329
  },
  "setup-05": {
    "file": "setup-05-9.1.14",
    "version": "9.1.14",
    "alt": "从添加模型提供商选择自定义模型 API",
    "caption": "从添加模型提供商选择自定义模型 API",
    "width": 1280,
    "height": 822,
    "detailWidth": 708,
    "detailHeight": 206
  },
  "setup-06": {
    "file": "setup-06-9.1.14",
    "version": "9.1.14",
    "alt": "按字段填写服务商提供的地址、协议和密钥",
    "caption": "按字段填写服务商提供的地址、协议和密钥",
    "width": 1280,
    "height": 822,
    "detailWidth": 750,
    "detailHeight": 239
  },
  "sidebars-01": {
    "file": "sidebars-01-9.1.14",
    "version": "9.1.14",
    "alt": "点击顶栏左上角图标找回左侧栏",
    "caption": "点击顶栏左上角图标找回左侧栏",
    "width": 1280,
    "height": 822,
    "detailWidth": 330,
    "detailHeight": 152
  },
  "sidebars-02": {
    "file": "sidebars-02-9.1.14",
    "version": "9.1.14",
    "alt": "从左侧栏访问工作区、历史会话和设置",
    "caption": "从左侧栏访问工作区、历史会话和设置",
    "width": 1280,
    "height": 822,
    "detailWidth": 314,
    "detailHeight": 532
  },
  "sidebars-03": {
    "file": "sidebars-03-9.1.14",
    "version": "9.1.14",
    "alt": "点击顶栏按钮收起左侧栏",
    "caption": "点击顶栏按钮收起左侧栏",
    "width": 1280,
    "height": 822,
    "detailWidth": 322,
    "detailHeight": 176
  },
  "sidebars-04": {
    "file": "sidebars-04-9.1.14",
    "version": "9.1.14",
    "alt": "在会话右上角打开右侧栏",
    "caption": "在会话右上角打开右侧栏",
    "width": 1280,
    "height": 822,
    "detailWidth": 351,
    "detailHeight": 168
  },
  "sidebars-05": {
    "file": "sidebars-05-9.1.14",
    "version": "9.1.14",
    "alt": "在右侧文件面板查看当前会话工作区的文件",
    "caption": "在右侧文件面板查看当前会话工作区的文件",
    "width": 1920,
    "height": 1233,
    "detailWidth": 980,
    "detailHeight": 653
  },
  "sidebars-06": {
    "file": "sidebars-06-9.1.14",
    "version": "9.1.14",
    "alt": "打开工作区的示例图片后，可以在右侧预览",
    "caption": "打开工作区的示例图片后，可以在右侧预览",
    "width": 1920,
    "height": 1233,
    "detailWidth": 940,
    "detailHeight": 1125
  },
  "update-01": {
    "file": "update-01-9.1.13",
    "version": "9.1.13",
    "alt": "升级前，更新页显示当前版本 9.1.13",
    "caption": "升级前，更新页显示当前版本 9.1.13",
    "width": 1202,
    "height": 192,
    "detailWidth": 526,
    "detailHeight": 185
  },
  "update-02": {
    "file": "update-02-9.1.13",
    "version": "9.1.13",
    "alt": "在桌面应用区域选择检查更新",
    "caption": "在桌面应用区域选择检查更新",
    "width": 1202,
    "height": 192,
    "detailWidth": 482,
    "detailHeight": 122
  },
  "update-03": {
    "file": "update-03-9.1.13",
    "version": "9.1.13",
    "alt": "发现 9.1.14 后，点击一键更新",
    "caption": "发现 9.1.14 后，点击一键更新",
    "width": 1202,
    "height": 192,
    "detailWidth": 435,
    "detailHeight": 141
  },
  "update-04": {
    "file": "update-04-9.1.13",
    "version": "9.1.13",
    "alt": "后台下载显示进度与目标版本 9.1.14",
    "caption": "后台下载显示进度与目标版本 9.1.14",
    "width": 1186,
    "height": 242,
    "detailWidth": 645,
    "detailHeight": 225
  },
  "update-05": {
    "file": "update-05-9.1.13",
    "version": "9.1.13",
    "alt": "9.1.14 下载校验完成后，可稍后重启或重启并应用",
    "caption": "9.1.14 下载校验完成后，可稍后重启或重启并应用",
    "width": 613,
    "height": 307,
    "detailWidth": 613,
    "detailHeight": 307
  },
  "update-06": {
    "file": "update-06-9.1.13",
    "version": "9.1.13",
    "alt": "点击重启并应用，开始安装准备好的 9.1.14",
    "caption": "点击重启并应用，开始安装准备好的 9.1.14",
    "width": 613,
    "height": 307,
    "detailWidth": 613,
    "detailHeight": 307
  },
  "update-08": {
    "file": "update-08-9.1.14",
    "version": "9.1.14",
    "alt": "重新打开后，左下角显示版本 9.1.14",
    "caption": "重新打开后，左下角显示版本 9.1.14",
    "width": 1280,
    "height": 822,
    "detailWidth": 328,
    "detailHeight": 119
  },
  "update-09": {
    "file": "update-09-9.1.14",
    "version": "9.1.14",
    "alt": "升级后，原来的组会问答仍可在历史记录中打开",
    "caption": "升级后，原来的组会问答仍可在历史记录中打开",
    "width": 1280,
    "height": 822,
    "detailWidth": 395,
    "detailHeight": 443
  },
  "update-10": {
    "file": "update-10-9.1.14",
    "version": "9.1.14",
    "alt": "再次检查后，桌面应用显示当前已是最新版本",
    "caption": "再次检查后，桌面应用显示当前已是最新版本",
    "width": 1920,
    "height": 1233,
    "detailWidth": 848,
    "detailHeight": 239
  },
  "update-11": {
    "file": "update-11-9.1.14",
    "version": "9.1.14",
    "alt": "更新页分别显示桌面应用、运行组件和插件",
    "caption": "更新页分别显示桌面应用、运行组件和插件",
    "width": 1920,
    "height": 1233,
    "detailWidth": 1272,
    "detailHeight": 688
  }
};
