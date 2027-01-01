export const seconds = 36;
export const cues = [
  [0.26, 3.56, '做一个课题，要用多少种工具？', 'How many tools does one study take?'],
  [3.79, 5.79, '在 ZeroWall Science，', 'In ZeroWall Science,'],
  [5.83, 9.1, '你可以从上次的记录接着做。', 'pick up where you left off.'],
  [9.36, 11.7, '选模型，查找论文，', 'Choose a model and find papers.'],
  [11.92, 15.1, '对照原文，比较不同研究的方法。', 'Compare methods in the original papers.'],
  [15.61, 17.81, '导入自己的数据。', 'Bring in your own data.'],
  [18.11, 20.36, '分析可以在本地，', 'Run your analysis locally'],
  [20.65, 22.61, '也可以连接远程工具，', 'or connect to remote tools'],
  [22.78, 25.82, '查找数据，用 R 来画图。', 'to find data and plot it in R.'],
  [26.02, 29.52, '把方法和结果写进报告。', 'Write up your methods and findings.'],
  [29.86, 33.48, '开组会，还能做成演示文稿。', 'Turn them into slides for a lab meeting.'],
].map(([a, b, zh, en]) => ({ a, b, zh, en }));
