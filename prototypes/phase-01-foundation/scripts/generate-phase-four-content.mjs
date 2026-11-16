import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const source = resolve(project, 'docs/game-design/phase-4-adult-individual/authored-r233');
const target = resolve(project, 'prototypes/phase-01-foundation/src/phaseFourAuthored');
const files = ['case-arash.json','case-shiva.json','case-rozhan.json','case-farhad.json','case-nima.json','PAR.json','SAM.json','NEG.json','MAH.json','HAM.json','MAR.json'];
mkdirSync(target, { recursive: true });
const manifest = [];
for (const name of [...files, 'SCHEDULE-R233.json', 'PHASE5-DUE-BRIDGE.json', 'P4-STORY-MAH-CONF-01.json']) {
  const bytes = readFileSync(resolve(source, name));
  JSON.parse(bytes.toString('utf8'));
  writeFileSync(resolve(target, name), bytes);
  manifest.push({ name, sha256: createHash('sha256').update(bytes).digest('hex') });
}
writeFileSync(resolve(target, 'provenance.json'), JSON.stringify({ revision:'p4-r233', source:'docs/game-design/phase-4-adult-individual/authored-r233', files:manifest }, null, 2) + '\n');
console.log(`Copied ${manifest.length} authored files without rewriting clinical content.`);
