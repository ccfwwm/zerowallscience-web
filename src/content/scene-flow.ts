// These are the steps shown by each diagram. They describe the workflow, not live telemetry.
type Stages = readonly [string, string, string];
export const flows = {
  helix: [
    ['文献与数据', 'ZeroWall Science', '图表与报告'],
    ['Papers & data', 'ZeroWall Science', 'Figures & reports'],
  ],
  project: [
    ['项目文件', '@ 引用', '当前会话'],
    ['Project files', '@ Reference', 'Chat'],
  ],
  literature: [
    ['Zotero', 'MinerU 解析', '原文证据'],
    ['Zotero', 'MinerU', 'Evidence'],
  ],
  models: [
    ['模型', 'Skills · MCP', '工具调用'],
    ['Model', 'Skills · MCP', 'Tool call'],
  ],
  data: [
    ['分析任务', 'Python · SSH', '结果与日志'],
    ['Job', 'Python · SSH', 'Run logs'],
  ],
  figures: [
    ['数据矩阵', 'FigureYa', '科研图表'],
    ['Matrix', 'FigureYa', 'Figures'],
  ],
  writing: [
    ['图表与记录', 'AI 起草', '研究报告'],
    ['Sources', 'AI draft', 'Report'],
  ],
  omics: [
    ['表达矩阵', 'OmicVerse', '空间分布'],
    ['Matrix', 'OmicVerse', 'Spatial map'],
  ],
  surface: [
    ['NHANES', 'R 统计分析', '统计图表'],
    ['NHANES', 'R analysis', 'Plots'],
  ],
  molecule: [
    ['FAERS', 'FAERSKit', '报告信号'],
    ['FAERS', 'FAERSKit', 'Signals'],
  ],
  cell: [
    ['参考条件', 'CellGemma', '预测结果'],
    ['Reference', 'CellGemma', 'Prediction'],
  ],
  platform: [
    ['工作台', 'ZeroWall MCP', '结果文件'],
    ['Workbench', 'ZeroWall MCP', 'Outputs'],
  ],
} as const satisfies Record<string, readonly [Stages, Stages]>;

export type Scene = keyof typeof flows;
export const cellFlows = [
  flows.cell,
  [
    ['输入字段', '条件校验', '校验结果'],
    ['Fields', 'Validation', 'Checks'],
  ],
  [
    ['任务编号', '远程计算', '运行状态'],
    ['Job ID', 'Remote job', 'Status'],
  ],
  [
    ['任务记录', '结果归档', '图表与文件'],
    ['Run log', 'Archive', 'Files'],
  ],
] as const;
