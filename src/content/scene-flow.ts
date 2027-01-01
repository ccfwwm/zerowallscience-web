// These are the steps shown by each diagram. They describe the workflow, not live telemetry.
type Stages = readonly [string, string, string];
export const flows = {
  helix: [
    ['科研数据库', 'ZeroWall Science', '图表与报告'],
    ['Databases', 'ZeroWall Science', 'Figures & reports'],
  ],
  project: [
    ['项目文件', '@ 引用', '当前会话'],
    ['Project files', '@ Reference', 'Chat'],
  ],
  literature: [
    ['论文全文', '对照阅读', '原文证据'],
    ['Papers', 'Compare', 'Evidence'],
  ],
  models: [
    ['模型', 'Skills · MCP', '工具调用'],
    ['Model', 'Skills · MCP', 'Tool call'],
  ],
  data: [
    ['科研数据', 'zerowallrmcp', '远程 R 分析'],
    ['Data', 'zerowallrmcp', 'Remote R'],
  ],
  figures: [
    ['数据矩阵', '主成分分析', '科研图表'],
    ['Matrix', 'PCA', 'Figures'],
  ],
  writing: [
    ['图表与记录', 'AI 起草', '研究报告'],
    ['Sources', 'AI draft', 'Report'],
  ],
  omics: [
    ['GEO', '样本分组', '表达矩阵'],
    ['GEO', 'Group samples', 'Matrix'],
  ],
  surface: [
    ['NHANES', 'R 统计分析', '统计图表'],
    ['NHANES', 'R analysis', 'Plots'],
  ],
  molecule: [
    ['FAERS', '筛选报告', '报告信号'],
    ['FAERS', 'Filter reports', 'Signals'],
  ],
  cell: [
    ['参考条件', 'CellGemma', '预测结果'],
    ['Reference', 'CellGemma', 'Prediction'],
  ],
  platform: [
    ['工作台', 'zerowallrmcp', '结果文件'],
    ['Workbench', 'zerowallrmcp', 'Outputs'],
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
