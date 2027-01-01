import csv from '../../design/film/example_cohort.csv?raw';
const rows = csv
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((row) => row.split(','));
export const ids = [...new Set(rows.map((row) => row[0]))];
export const series = ids.map((id) =>
  rows.filter((row) => row[0] === id && row[4]).map((row) => [Number(row[3]), Number(row[4])]),
);
