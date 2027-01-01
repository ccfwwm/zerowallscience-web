export const seconds = 26;
export const cues = [
  [0.08, 1.59, '在 ZeroWall Science，', 'In ZeroWall Science,'],
  [1.61, 4.08, '你可以从上次的记录接着做。', 'pick up where you left off.'],
  [4.18, 6.07, '选模型，查找论文，', 'Choose a model and find papers.'],
  [6.17, 8.77, '对照原文，比较不同研究的方法。', 'Compare methods in the original papers.'],
  [8.94, 10.52, '导入自己的数据。', 'Import your own data.'],
  [10.67, 12.49, '分析可以在本地，', 'Run your analysis locally'],
  [12.61, 14.28, '也可以连接远程工具，', 'or connect to remote tools'],
  [14.43, 16.91, '查找数据，用 R 来画图。', 'to find data and plot it in R.'],
  [17.09, 18.28, '选好图表，', 'Choose your figures.'],
  [18.37, 21.15, '把方法和结果写进报告。', 'Write up your methods and findings.'],
  [21.29, 24.29, '开组会，还能做成演示文稿。', 'Turn them into slides for a lab meeting.'],
].map(([a, b, zh, en]) => ({ a, b, zh, en }));
