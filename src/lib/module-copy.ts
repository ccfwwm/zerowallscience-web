import type { PlatformModule } from '../data/platform-catalog';
export const categories: Record<string, string> = {
  dimension: 'Dimensionality reduction & clustering',
  diagnostic: 'Diagnostics & survival',
  heatmap: 'Heatmaps & correlation',
  drug: 'Drug sensitivity',
  immune: 'Immunity',
  enrichment: 'Enrichment',
  genomics: 'Genomics',
  differential: 'Differential expression',
  single_cell: 'Single cell',
};
const curated: Record<string, [string, string]> = {
  FigureYa101PCA: [
    'Principal component analysis (PCA)',
    'Inspect sample structure, group separation and potential outliers in an expression matrix.',
  ],
  FigureYa102multipanelROC: [
    'Multi-panel ROC curves',
    'Compare ROC curves and area under the curve across models or markers.',
  ],
  FigureYa103coAbundant: [
    'Correlation heatmap',
    'Explore correlations, clusters and expression patterns across variables.',
  ],
  FigureYa105GDSC: [
    'GDSC drug sensitivity',
    'Compare drug sensitivity across groups using GDSC reference data.',
  ],
  FigureYa106immunotherapy: [
    'Immunotherapy analysis',
    'Explore differences between groups in an immunotherapy dataset.',
  ],
  FigureYa109SubtypeGSEA_update: [
    'Gene set enrichment by subtype',
    'Compare enrichment patterns across subtypes using gene set enrichment analysis.',
  ],
};
export function moduleCopy(m: PlatformModule, cn: boolean) {
  if (cn) return m;
  const category_label = categories[m.category] || m.category;
  const name = (m.title.split(' · ')[1] || m.module_id)
    .replace(/^FigureYa/, '')
    .replace(/^\d+\s*/, '')
    .replaceAll('_', ' ')
    .trim();
  const [title, summary] = curated[m.module_id] || [
    name.charAt(0).toUpperCase() + name.slice(1) || m.module_id,
    'Explore ' +
      category_label.toLowerCase() +
      ' with ' +
      m.module_id +
      '. ' +
      (m.inputs.length
        ? 'Review ' +
          m.inputs[0] +
          (m.inputs.length > 1 ? ' and the remaining inputs' : '') +
          ' before starting.'
        : 'Check the module requirements before starting.'),
  ];
  return {
    ...m,
    title,
    summary,
    category_label,
    detail: summary,
    prompt:
      'Find ' +
      m.module_id +
      ' in the current project. Check availability, dependencies and input files' +
      (m.inputs.length ? ' (' + m.inputs.join(', ') + ')' : '') +
      '. Explain what the analysis shows and outline the steps and expected files. Wait for my confirmation before running.',
    workflow: [],
    notes: [],
    research_questions: [],
    input_guide: '',
    output_guide: '',
  };
}
