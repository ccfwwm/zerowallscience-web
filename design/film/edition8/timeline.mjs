import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Each cut has its own action and one bilingual sentence. Times are in seconds.
export const seconds = 120;
export const shots = [
  [
    0,
    'question',
    'GSE125184',
    '同一批样本，为什么两次分析的结果不同？',
    'Why did the same samples yield two different results?',
  ],
  [
    4,
    'product',
    '',
    '从图表，追到原始数据。',
    'Trace a figure back to its source data.',
  ],
  [
    8,
    'project',
    '课题工作区',
    '把文献、数据和历次讨论放进同一个课题。',
    'Keep papers, data and discussions in one project.',
  ],
  [
    12,
    'search',
    '文献检索',
    '从一篇关键论文出发，追溯前期工作和后续研究。',
    'Start with a key paper and trace earlier and later work.',
  ],
  [
    16,
    'evidence',
    '研究立题',
    '检索支持和反对的证据。',
    'Search for evidence both for and against a claim.',
  ],
  [
    20,
    'literature',
    '原文核查',
    '锁定文献，对照原图和实验方法。',
    'Find the paper and check the figure against its methods.',
  ],
  [
    24,
    'legend',
    '图例与研究设计',
    '这篇论文用颜色区分时间点，用形状标记重复。',
    'Color marks time points and shape marks replicates.',
  ],
  [
    28,
    'sources',
    '公共数据库',
    '换一个研究问题，数据来源和分析方法也会变。',
    'New questions may call for different data and methods.',
  ],
  [
    32,
    'survey',
    '人群研究',
    '分析健康调查数据，先核对各周期的变量定义。',
    'First, check variable definitions across survey cycles.',
  ],
  [
    36,
    'weights',
    '复杂抽样',
    '按抽样设计指定权重、分层和抽样单元，再做回归。',
    'Specify weights, strata and sampling units before regression.',
  ],
  [
    40,
    'signals',
    '药物警戒',
    '比较不同筛选条件下的报告信号，不能据此推断因果。',
    'Compare signals across filters. They cannot prove causation.',
  ],
  [
    44,
    'cells',
    '单细胞研究',
    '用细胞状态预测提出假设，留待独立验证。',
    'Use cell state predictions to form hypotheses for independent testing.',
  ],
  [
    48,
    'remote',
    '远程计算',
    '连接远程 R 服务，检索公开数据和可用的绘图工具。',
    'Connect to remote R to find public data and plotting tools.',
  ],
  [
    52,
    'inputs',
    '独立案例  /  GSE125184',
    '回到开头的公开数据，二十九个样本分为九组。',
    'Our initial public dataset has 29 samples in nine groups.',
  ],
  [
    56,
    'counts',
    '样本核查',
    '分组大小并不一致，先核对编号和重复数。',
    'Group sizes vary. Check sample IDs and replicates.',
  ],
  [
    60,
    'tools',
    '模型与技能',
    '指定分析方法，让 AI 起草脚本。',
    'Choose a method and ask AI to draft a script.',
  ],
  [
    64,
    'compute',
    '计算环境',
    '分析可以在本地，也可以连接远程工具。',
    'Run locally or connect to remote tools.',
  ],
  [
    68,
    'charts',
    '科研绘图',
    '哪些样本彼此接近，从图上就能看出来。',
    'The plot shows which samples cluster together.',
  ],
  [
    72,
    'scaling',
    '敏感性分析',
    '第二次，把每个特征除以它的标准差。',
    'On the second run, divide each feature by its standard deviation.',
  ],
  [
    76,
    'compare',
    '两次运行  /  GSE125184',
    '比较第一主成分的方差解释率。',
    'Compare the share of variance explained by PC1.',
  ],
  [
    80,
    'variance',
    '结果解释',
    '从百分之三十二降到百分之二十八点六，差在哪儿？',
    'Why did it fall from 32% to 28.6%?',
  ],
  [
    84,
    'interpret',
    '方法复核',
    '标准化改变了特征的相对权重，样本一个也没少。',
    'Scaling changed relative feature weights. All samples remained.',
  ],
  [
    88,
    'files',
    '运行记录',
    '保留输入、参数和输出表，逐项检查两次运行。',
    'Keep inputs, settings and output tables to check both runs.',
  ],
  [
    92,
    'report',
    '论文写作',
    '引用项目文件，起草方法、结果和图注，注明数据来源。',
    'Use project files to draft methods, results and captions. Cite sources.',
  ],
  [
    96,
    'audit',
    '数字溯源',
    '审稿时，从正文中的百分比回查对应的计算结果。',
    'In review, trace each percentage back to its calculation.',
  ],
  [
    100,
    'citation',
    '引文核对',
    '逐条核对正文引文和文末条目，找出漏引和错引。',
    'Check citations against references for errors and omissions.',
  ],
  [
    104,
    'reuse',
    '图片查重',
    '检查跨图复用的区域，对照原图，人工判断原因。',
    'Review reused regions against the originals to judge why they match.',
  ],
  [
    108,
    'archive',
    '研究复现',
    '将数据、脚本、环境和报告一起归档，方便同行复核。',
    'Archive data, code, environment and report for review.',
  ],
  [
    112,
    'finale',
    '科研协作',
    '让每个研究结论都能回到证据和方法。',
    'Trace each finding back to its evidence and methods.',
  ],
  [117, 'ending', '', '', ''],
];

// Measured on the final narration, in milliseconds. Allow a short lead and tail
// for reading, but never carry a line across a cut or into the next sentence.
const speech = JSON.parse(readFileSync(new URL('./speech.json', import.meta.url), 'utf8'));
assert.equal(speech.length, shots.length - 1);
export const cues = shots.slice(0, -1).map(([start, , , zh, en], i) => {
  const [on, off] = speech[i];
  const a = Math.max(start * 1000 + 30, on - 60);
  const b = Math.min(shots[i + 1][0] * 1000 - 30, off + 140);
  assert(a <= on && on < off && off <= b, `Speech crosses cut in shot ${i + 1}`);
  return { a: a / 1000, b: b / 1000, zh, en };
});
