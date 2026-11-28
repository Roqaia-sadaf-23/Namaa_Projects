import { readFile } from 'node:fs/promises';

const thresholds = {
  lines: 95,
  statements: 95,
  functions: 90,
  branches: 65,
};

const reportUrl = new URL('../coverage/coverage-summary.json', import.meta.url);
const report = JSON.parse(await readFile(reportUrl, 'utf8'));
const failures = [];

for (const [metric, minimum] of Object.entries(thresholds)) {
  const actual = report.total[metric].pct;
  console.log(`${metric}: ${actual}% (minimum ${minimum}%)`);

  if (actual < minimum) {
    failures.push(`${metric} coverage is ${actual}%; expected at least ${minimum}%`);
  }
}

if (failures.length > 0) {
  throw new Error(`Coverage thresholds were not met:\n${failures.join('\n')}`);
}
