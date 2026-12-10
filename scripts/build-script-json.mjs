// node scripts/build-script-json.mjs script.txt src/data/tape.plan.json src/data/tape.json
// FIRST-GUESS timings (2.8 words/s + 0.5 s pause per line), used until the narration exists. `npm run voice` replaces them with the real audio's line times.
import { readFileSync, writeFileSync } from 'node:fs';
const [, , scriptPath, planPath, outPath] = process.argv;
const sentences = readFileSync(scriptPath, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
let t = 0;
const sentenceTimes = sentences.map((s) => { const a = t; t += s.split(/\s+/).length / 2.8 + 0.5; return +a.toFixed(2); });
sentenceTimes.push(+t.toFixed(2));
writeFileSync(outPath, JSON.stringify({ ...plan, sentences, sentenceTimes, durationSec: +t.toFixed(2) }, null, 2));
console.log(`${sentences.length} sentences, ${t.toFixed(1)} s (first guess)`);
