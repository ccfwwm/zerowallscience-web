export const seconds = 36;
export const cues = [
  [0.26, 3.51, '论文里的这张图，是怎么画出来的？', 'How did the authors make this plot?'],
  [3.74, 7.36, '打开 ZeroWall Science，查阅相关文献。', 'Open ZeroWall Science to review the literature.'],
  [7.53, 11.27, '对照原文，看看作者用了什么分析方法。', 'Check which method the authors used.'],
  [11.47, 14.53, '通过 zerowallrmcp，', 'With zerowallrmcp,'],
  [14.54, 16.47, '可以查阅健康调查', 'you can search health survey data'],
  [16.48, 19.45, '和药物不良事件等数据库。', 'and databases of adverse drug event reports.'],
  [19.82, 21.82, '先核对样本分组，', 'First, check the sample groups.'],
  [21.93, 24.98, '再远程用 R 画出散点图。', 'Then run R remotely to draw the scatter plot.'],
  [25.08, 29.38, '哪些样本彼此接近，从图上就能看出来。', 'The plot shows which samples are close together.'],
  [29.55, 34.0, '最后，把图表和分析方法写进研究报告。', 'Include the plot and methods in your report.'],
].map(([a, b, zh, en]) => ({ a, b, zh, en }));
