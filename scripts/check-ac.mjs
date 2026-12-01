// Fails if a criterion in SPEC.md has no test, or a test names an unknown criterion.
import { readFileSync } from 'node:fs';

const ids = (file) => new Set(readFileSync(file, 'utf8').match(/AC-\d{2}/g) ?? []);
const spec = ids('SPEC.md');
const tests = ids('e2e/app.spec.ts');
const missing = [...spec].filter((id) => !tests.has(id));
const unknown = [...tests].filter((id) => !spec.has(id));
if (missing.length || unknown.length) {
  console.error('Without test:', missing, 'Not in SPEC:', unknown);
  process.exit(1);
}
const design = ids('DESIGN.md');
const unmapped = [...spec].filter((id) => !design.has(id));
if (unmapped.length) {
  console.error('Not mapped in DESIGN.md:', unmapped);
  process.exit(1);
}
console.log(`${spec.size} criteria, all have a test and are mapped in DESIGN.md`);
