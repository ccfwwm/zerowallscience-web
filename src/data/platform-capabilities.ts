import gateway from './gateway-capabilities.json';
const english: Record<string,[string,string,string]> = {
  r: ['R statistics & bioinformatics','Run statistical tests and analyse expression matrices.','Check packages, inputs and study design, then review figures, tables and logs from R tasks.'],
  figureya: ['FigureYa reproducible figures','Reuse templates for PCA, ROC curves, heatmaps and enrichment plots.','Review real examples and file requirements, confirm a plan, then collect plots and reports from the job.'],
  data: ['GEO / NHANES data','Find public studies and examine survey variables.','Retain source identifiers, metadata and data versions alongside your analysis.'],
  biomni: ['Biomni research assistant','Connect biomedical tools with knowledge sources.','Review proposed analyses, inspect supporting evidence and keep results with the research question.'],
  omicverse: ['OmicVerse single-cell & spatial analysis','Explore single-cell, bulk, spatial and gene-set data.','Review data quality, group comparisons and spatial patterns with logs and checkpoints. Multi-omics support covers input pairing checks.'],
  tooluniverse: ['ToolUniverse resources','Find tools for genes, proteins, compounds and clinical studies.','Check tool requirements and availability, track queries and retain source records in the project.'],
  faerskit: ['FAERSKit pharmacovigilance','Explore drug–event signals in FAERS reports.','Review aggregate patterns and co-medications. Spontaneous reports cannot establish incidence or causality.'],
  trace: ['Projects & traceability','Check jobs, logs, manifests and SHA-256 checksums.','Review analysis inputs, parameters and output files together for replication and handover.'],
  client: ['ZeroWall Science RMCP','Connect your workspace to RMCP from the desktop application.','Describe a question in chat, confirm the plan and review job status, evidence and outputs in the same conversation.'],
  cellgemma: ['CellGemma cloud computing','Explore predicted cell states and perturbations.','Look up reference records, validate requests and review plots and structured results linked to the original job.'],
};
export function capabilities(cn:boolean) {
  const rows=[...gateway, {id:'cellgemma',title:'CellGemma 云端科研计算',summary:'按参考条件预测细胞状态与扰动响应。',description:'查询数据集，校验预测输入，追踪单个或批量任务，在原始任务下查看结构化结果与图形。'}];
  return rows.map(row=>{
    if(cn) return {...row,title:row.title.replace('faerskit','FAERSKit').replace('Science 调用','Science RMCP 调用')};
    const [title,summary,description]=english[row.id] || [row.title,row.summary,row.description];
    return {id:row.id,title,summary,description};
  });
}
