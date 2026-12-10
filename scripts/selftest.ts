import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { overshoot } from '../src/lib/motion';
import { resolveTimes, curveAt } from '../src/lib/timing';
import { RX, conicSag, sagDiffUm, traceRay, pupilHeights, spotRadiusM, arcsecOfM } from '../src/lib/prescription';
import { ERROR_UM, HAIR_RATIO, HAIR_UM, MIRROR_W_M, PERSON_H_M, LENS_OFFSET_MM, lensShiftMm, SCAN_N, scanR, scanTime, R_HOLE, R_EDGE } from '../src/lib/optics';
import { psfAt, encircled, grid, vOfArcsec, DEFOCUS_WAVES } from '../src/lib/psf';
import { PSF, galaxy, haloRadiusArcsec, starField, ARCSEC_PX } from '../src/lib/stars';
import { costarPos, HAND, BAY, ratchetTimes, dockTimes, armsOut, costarDockedAt } from '../src/lib/servicing';
import { yearTicks, sweepYear, xOf } from '../src/lib/timeline';
import { eventsToCues, density, layerStats, LAYER } from '../src/lib/events';
import { chunkSentence } from '../src/lib/captions';
import { samplePath3D } from '../src/lib/camera';
import { rayLine } from '../src/lib/focus';
import { HST_LENGTH_M, HST_DIAMETER_M, ARRAY_W_M, ARRAY_L_M } from '../src/lib/dims';
import { sceneEvents, CAM0, RAY_PAIRS, RAY_STRIDE, rayPairTime, raysStart, lensMoveAt, SCAN_START } from '../src/events/hubbleEvents';
import type { VideoData, Ev } from '../src/lib/types';

const DATA = process.env.HUBBLE_DATA ?? new URL('../src/data/hubble.json', import.meta.url).pathname;     // HUBBLE_DATA lets CI test the real narration timings
const data: VideoData = JSON.parse(readFileSync(DATA, 'utf8'));
const R = resolveTimes(data), st = data.sentenceTimes;
const ok = (n: string) => console.log('ok  ', n);
const sc = (id: string) => R.scenes.find((s) => s.id === id)!;

{ let peak = 0; for (let k = 0; k <= 100; k++) peak = Math.max(peak, overshoot(k / 100, 0, 1)); assert(peak > 1.01 && peak < 1.13); ok('overshoot really overshoots'); }
assert.equal(data.sentences.length, 29); assert.equal(st.length, 30); assert.equal(data.meta.voiceFile, 'voice.mp3'); ok('narration: the composition plays voice.mp3');
for (let i = 1; i < R.scenes.length; i++) assert.equal(R.scenes[i].from, R.scenes[i - 1].to);
assert.equal(R.scenes[R.scenes.length - 1].to, st[29]); ok(`29 lines, ${R.scenes.length} scenes tile the whole video`);
for (const [name, ks] of Object.entries(R.curves)) for (let i = 1; i < ks.length; i++) assert(ks[i].t >= ks[i - 1].t, `curve ${name} not increasing at ${i}`); ok('sound curves are in time order');

// ---- PUBLISHED NUMBERS, reproduced from the prescription ----
assert.equal(RX.primary.R, 11.04); assert.equal(RX.primary.clearDia, 2.4); assert.equal(RX.primary.holeDia, 0.6); assert.equal(RX.secondary.R, 1.358); assert.equal(RX.focalLengthSystem, 57.6); ok('prescription constants (NASA, Burrows handbook, arXiv:1203.0002, COMSOL model)');
for (const k of RX.primary.kBuiltRange) assert(Math.abs(sagDiffUm(1.2, k)) > 2.0 && Math.abs(sagDiffUm(1.2, k)) < 2.4);
assert(sagDiffUm(1.2) < 0, 'the built mirror is FLATTER away from the centre'); assert(Math.abs(ERROR_UM - 2.2) < 0.06); ok(`line 10: the built edge is ${ERROR_UM.toFixed(3)} um flatter than designed (published: 2.2 um) for every conic constant in the measured range`);
assert(Math.abs(sagDiffUm(0.6)) < 0.2 && Math.abs(sagDiffUm(R_HOLE)) < 0.02); assert(HAIR_RATIO > 1 / 55 && HAIR_RATIO < 1 / 40 && HAIR_UM === 100); ok(`line 11: ${ERROR_UM.toFixed(1)} um against a 100 um hair = 1/${(1 / HAIR_RATIO).toFixed(0)} (NASA: "1/50th")`);
assert.equal(MIRROR_W_M, 2.4); assert(MIRROR_W_M / PERSON_H_M > 1.3); const edgeSagCm = conicSag(1.2, RX.primary.R, RX.primary.kDesign) * 100; assert(edgeSagCm > 6.4 && edgeSagCm < 6.7); ok(`line 3: 2.4 m wide, only ${edgeSagCm.toFixed(1)} cm deep at the edge (very shallow), 0.6 m hole, 1.33x a person`);
assert.equal(LENS_OFFSET_MM, 1.3); assert.equal(lensShiftMm(0, 1), 0); assert.equal(lensShiftMm(5, 1), 1.3); ok('line 14: the field lens shifts exactly 1.3 mm (Allen report), inset drawn at 1 unit = 1 mm');
assert(Math.abs(HST_LENGTH_M / HST_DIAMETER_M - 13.2 / 4.2) < 1e-9 && ARRAY_W_M === 2.45 && ARRAY_L_M === 7.56); ok('Hubble model: 13.2 m x 4.2 m, solar arrays 2.45 x 7.56 m (ESA/NASA fact sheets)');
{ const ring = (RX.orbit.earthRadiusKm + RX.orbit.altitudeKm1990) / RX.orbit.earthRadiusKm; assert(ring > 1.08 && ring < 1.10); assert.equal(RX.orbit.inclinationDeg, 28.5); ok(`line 18: orbit ring is ${ring.toFixed(3)}x Earth's radius at ${RX.orbit.inclinationDeg} degrees (about 600 km in the 1990s; ESA/NASA)`); }

// ---- the real ray trace
{ const hs = pupilHeights(9), design = spotRadiusM(RX.primary.kDesign), built = spotRadiusM(RX.primary.kBuilt);
  assert(hs.every((h) => !traceRay(h, RX.primary.kBuilt).blocked && !traceRay(h, RX.primary.kDesign).blocked)); assert(hs[0] > 0.39 && hs[hs.length - 1] < 1.2); ok('rays clear the central obstruction and pass through the 0.6 m hole');
  assert(design < 20e-6 && built > 50 * design); ok(`lines 15-16: design focal spot ${(design * 1e6).toFixed(1)} um (${arcsecOfM(design).toFixed(3)}"), built ${(built * 1e6).toFixed(0)} um (${arcsecOfM(built).toFixed(2)}" off axis at the paraxial focus): no single focal point`);
  const shifts = hs.map((h) => (traceRay(h, RX.primary.kBuilt).zCross - RX.zFocus) * 1000); for (let i = 1; i < shifts.length; i++) assert(shifts[i] > shifts[i - 1]); assert(shifts[shifts.length - 1] > 30 && shifts[shifts.length - 1] < 50); assert(Math.abs(traceRay(hs[4], RX.primary.kDesign).zCross - RX.zFocus) < 0.001);
  ok(`edge rays cross the axis ${shifts[shifts.length - 1].toFixed(0)} mm beyond the focus (computed from the prescription); with the design mirror every ray crosses within 1 mm`);
  let prev = 0; for (const f of [0.25, 0.5, 0.75, 1]) { const k = RX.primary.kDesign + f * (RX.primary.kBuilt - RX.primary.kDesign), r = spotRadiusM(k); assert(r > prev); prev = r; } ok('the blur grows smoothly as the mirror is shaped toward the wrong conic (line 15)');
  for (let j = 0; j < RAY_PAIRS; j++) { const none = rayLine(j, 0), full = rayLine(j, 1), z = RX.zFocus; assert(Math.abs(full.y(z)) < Math.abs(none.y(z)) / 20 + 20e-6); assert(Math.abs(full.zCross - RX.zFocus) < 0.01); }
  ok('line 21: corrective optics that apply the opposite slope error put every ray back on one focus'); }

// ---- the star pictures: calculated, not drawn by eye
{ assert(Math.abs(PSF.eeAt01.built - 0.17) < 0.02 && PSF.eeAt01.built > 0.15 && PSF.eeAt01.built < 0.19); assert(PSF.eeAt01.ideal > 0.8); assert(PSF.eeAt1.built > 0.5 && PSF.eeAt1.built < 0.8 && PSF.eeAt25.built > 0.95);
  ok(`line 7: only ${(PSF.eeAt01.built * 100).toFixed(1)}% of the light within 0.1" as built (STScI: 15-18%) vs ${(PSF.eeAt01.ideal * 100).toFixed(0)}% designed; halo reaches ~2.5" (${(PSF.eeAt25.built * 100).toFixed(0)}% inside)`);
  const vs = grid(vOfArcsec(0.12), 220), e = (d: number) => encircled(vs, psfAt(vs, { built: true, defocusWaves: d, nRho: 120 }), vOfArcsec(0.1));
  assert(Math.abs(e(DEFOCUS_WAVES) - PSF.eeAt01.built) < 0.01); assert(e(DEFOCUS_WAVES) >= e(DEFOCUS_WAVES - 1.5) && e(DEFOCUS_WAVES) >= e(DEFOCUS_WAVES + 1.5)); ok('psf.json matches a fresh calculation, and the chosen focus is the best compromise');
  const bright = 6, hb = haloRadiusArcsec(PSF.built, bright), hi = haloRadiusArcsec(PSF.ideal, bright); assert(hb > 1.0 && hi < 0.5 && hb > 3 * hi); ok(`pictures: a typical star's visible halo is ${hb.toFixed(1)}" as built vs ${hi.toFixed(2)}" corrected (1" = ${ARCSEC_PX} px)`);
  const sf = starField('sky', 14); assert(sf.length === 14 && sf.every((s) => s.x > 0 && s.x < 1)); const g = galaxy(400); assert(g.length === 400 && g.every((p) => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1)); ok('line 27: a two-armed galaxy of 400 points'); }
{ const A = 1.2, eps = RX.obstruction, N = 2000, rho = Array.from({ length: N }, (_, i) => eps + ((1 - eps) * i) / (N - 1)), W = rho.map((r) => 2 * (conicSag(A * r, RX.primary.R, RX.primary.kBuilt) - conicSag(A * r, RX.primary.R, RX.primary.kDesign)));
  const w = rho, mean = (f: number[]) => f.reduce((a, v, i) => a + v * w[i], 0) / w.reduce((a, v) => a + v, 0);
  const m0 = mean(W), m2 = mean(rho.map((r) => r * r)), c = mean(W.map((v, i) => (v - m0) * (rho[i] * rho[i] - m2))) / mean(rho.map((r) => (r * r - m2) ** 2)), res = W.map((v, i) => v - m0 - c * (rho[i] * rho[i] - m2)), rms = Math.sqrt(mean(res.map((v) => v * v)));
  assert(rms > 245e-9 && rms < 285e-9); ok(`wavefront error with best focus removed: ${(rms * 1e9).toFixed(0)} nm rms = ${(rms / 632.8e-9).toFixed(2)} wave at 632.8 nm (Allen report: ~0.4 wave; 253-277 nm)`); }

// ---- servicing + timeline
{ const m3 = 9, near = (u: number[], v: number[]) => u.every((x, i) => Math.abs(x - v[i]) < 1e-9);
  assert(near(costarPos(m3 + 0.2, m3), HAND) && near(costarPos(m3 + 4, m3), BAY)); const rt = ratchetTimes(4, m3), dt = dockTimes(m3);
  assert(rt.length >= 5 && rt.every((x) => x >= 4 && x < m3) && dt.every((x) => x > m3 + 2 && x < m3 + 3.2) && Math.abs(dt[0] - costarDockedAt(m3)) < 1e-9 && armsOut(m3 + 1, m3) === 0 && armsOut(m3 + 4, m3) > 0.99);
  ok('lines 23-24: COSTAR travels from an astronaut to the aft bay, docks, then its mirror arms swing out; ratchets fall in the right lines'); }
{ const len = 3.1, tk = yearTicks(len); assert.equal(tk[0].year, 1993); assert.equal(tk[tk.length - 1].year, 2023); for (let i = 1; i < tk.length; i++) assert(tk[i].t - tk[i - 1].t >= 0.12 && tk[i].year > tk[i - 1].year);
  assert(Math.abs(sweepYear(len - 0.7, len) - 2023) < 1e-9 && xOf(1990) < xOf(1993) && xOf(2023) < xOf(2030)); ok('line 28: timeline ticks run 1993 to 2023 (three decades)'); }

// ---- sound comes from the same functions as the picture
{ const p = sc('rays').params, ev = sceneEvents.rays(p).filter((e) => e.kind === 'ray');
  for (let j = 0; j < RAY_PAIRS; j++) assert(Math.abs(ev[j].t - rayPairTime(j, raysStart)) < 1e-9); const m2 = p.marks[1];
  assert(ev.some((e) => Math.abs(e.t - rayPairTime(0, m2 + 0.2)) < 1e-9) && RAY_STRIDE === 0.3); ok('each ray-pair sound lands exactly when that pair is drawn (3D trace and the focus card)');
  const pe = sceneEvents.profile(sc('profile').params).filter((e) => e.kind === 'measure').slice(0, SCAN_N); for (let i = 0; i < SCAN_N; i++) assert(Math.abs(pe[i].t - scanTime(i, SCAN_START)) < 1e-9);
  assert(Math.abs(scanR(0) - R_HOLE) < 1e-12 && Math.abs(scanR(SCAN_N - 1) - R_EDGE) < 1e-12); ok('each measuring tick lands on its sample, from the hole edge (0.3 m) to the mirror edge (1.2 m)');
  const rp = sc('rig').params, lm = lensMoveAt(rp), rr = sceneEvents.rig(rp).filter((e) => e.kind === 'ratchet'); assert(rr.length === 3 && rr.every((e) => e.t > lm && e.t < lm + 0.6)); ok('ratchet clicks fall while the 1.3 mm shift happens'); }
{ const k = samplePath3D([CAM0, { ...CAM0, t: 2, pos: [0, 0, 3] }], 0, 0); assert.deepEqual(k.pos, CAM0.pos); ok('camera path starts on the first key'); }
{ const ch = chunkSentence(data.sentences[14], 0, 6); assert(ch.every((c) => c.text.split(' ').length <= 4)); ok('captions chunk to <= 4 words'); }


// ---- narration pipeline (tone engine stands in for the voice: tests assembly and timing, not the voice itself)
{ const dir = mkdtempSync(join(tmpdir(), 'vo-')), d = join(dir, 'd.json'); writeFileSync(d, JSON.stringify(data));
  execFileSync('python3', ['scripts/make-voice.py', '--engine', 'tone', '--data', d, '--out', join(dir, 'v.mp3'), '--work', join(dir, 'w')], { stdio: 'pipe' });
  const out: VideoData = JSON.parse(readFileSync(d, 'utf8')), dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(dir, 'v.mp3')]).toString());
  assert.equal(out.sentenceTimes.length, 30); for (let i = 1; i < 30; i++) assert(out.sentenceTimes[i] > out.sentenceTimes[i - 1]); assert(Math.abs(dur - out.durationSec) < 0.15, `audio ${dur} vs data ${out.durationSec}`); assert(out.meta.voiceFile === 'voice.mp3');
  const cfg = JSON.parse(readFileSync('scripts/voice-config.json', 'utf8')); assert.equal(cfg.lines.length, 29); assert(cfg.lines.every((l: { rate: number; pitch: number; pauseAfter: number }) => l.pauseAfter >= 0.4 && l.rate <= 0 + 4));
  ok(`narration pipeline: 29 clips assembled into one ${dur.toFixed(1)} s track whose line times match the audio to < 0.15 s; delivery set per line (rate, pitch, pause)`);
  const words: { word: string; start: number; end: number }[] = []; let t = 0.4; const truth: number[] = [];
  for (const s of data.sentences) { truth.push(+t.toFixed(2)); for (const w of s.split(/\s+/)) { words.push({ word: w, start: +t.toFixed(2), end: +(t + 0.3).toFixed(2) }); t += 0.4; } t += 0.5; }
  writeFileSync(join(dir, 'w.json'), JSON.stringify({ words })); writeFileSync(join(dir, 'r.json'), JSON.stringify(data));
  execFileSync('node', ['scripts/retime.mjs', join(dir, 'r.json'), join(dir, 'w.json')], { stdio: 'pipe' }); assert.deepEqual((JSON.parse(readFileSync(join(dir, 'r.json'), 'utf8')) as VideoData).sentenceTimes.slice(0, 29), truth);
  writeFileSync(join(dir, 'bad.json'), JSON.stringify({ words: words.slice(0, 80) })); let failed = false; try { execFileSync('node', ['scripts/retime.mjs', join(dir, 'r.json'), join(dir, 'bad.json')], { stdio: 'pipe' }); } catch { failed = true; } assert(failed);
  ok('retime.mjs (for a human recording): maps Whisper word times to line times and rejects a transcript that does not match'); }

// ---- sound layers (phenomenon + narrative in every scene)
const all: Ev[] = [];
for (const s of R.scenes) {
  const evs = sceneEvents[s.id](s.params), cues = eventsToCues(evs), ls = layerStats(evs), d = density(evs, s.params.length);
  assert(evs.every((e) => e.layer === LAYER[e.kind])); assert(ls.narrative > 0 && ls.phenomenon > 0, `${s.id}: both layers needed`); assert(ls.phenomenonFirstSecond, `${s.id}: phenomenon event in first second`);
  assert(d.longestGap <= 0.8, `${s.id} longestGap ${d.longestGap}`); assert(d.perSecond >= 0.7); assert(evs.every((e) => e.t >= 0 && e.t <= s.params.length), `${s.id}: event outside scene`);
  const by: Record<string, number[]> = {}; for (const c of cues) (by[c.file.replace(/_\d\.wav$/, '')] ??= []).push(c.at);
  for (const k in by) for (let i = 1; i < by[k].length; i++) assert(by[k][i] - by[k][i - 1] >= 0.12 - 1e-9, `${s.id}/${k}`);
  console.log(`      ${s.id.padEnd(11)} len ${s.params.length.toFixed(2)}s  narrative ${ls.narrative}  phenomenon ${ls.phenomenon}  longestGap ${d.longestGap.toFixed(2)}`);
  for (const e of evs) all.push({ ...e, t: e.t + s.from });
  assert(data.scenes.find((x) => x.id === s.id)!.phenomena.length >= 1);
}
{ const ph = eventsToCues(all.filter((e) => e.layer === 'phenomenon')).length; assert(ph / data.durationSec >= 0.5); ok(`sound: both layers in every scene; ${ph} phenomenon cues = ${(ph / data.durationSec).toFixed(2)} per second (needs >= 0.5)`); }

// ---- the animated look: no photoreal materials anywhere in the 3D code; every scene declares an animated style
{ const dir = new URL('../src/three/', import.meta.url).pathname, files = readdirSync(dir).filter((f) => f.endsWith('.tsx')); let toon = 0;
  for (const f of files) { const src = readFileSync(join(dir, f), 'utf8'); assert(!/meshStandardMaterial|meshPhysicalMaterial/.test(src), `${f} uses a photoreal PBR material`); if (/meshToonMaterial|from '\.\/toon'/.test(src)) toon++; }
  assert(toon >= 8); const styles = new Set(['toon-3d', 'glow-3d', 'monitor-2d', 'flat-2d']); assert(data.scenes.every((s) => styles.has(s.visual.style)));
  assert(data.scenes.filter((s) => s.visual.style === 'toon-3d').length >= 8); ok(`animated look: ${toon} of ${files.length} 3D files use toon materials, none use PBR; ${data.scenes.filter((s) => s.visual.style === 'toon-3d').length} scenes are toon-3d, the rest glow, monitor or flat`); }

// ---- visual variety
{ const v = data.scenes.map((s) => s.visual), keys = ['camera', 'palette', 'background', 'subject', 'light', 'style'] as const;
  assert(new Set(v.map((x) => x.setup)).size >= 3); for (let i = 1; i < v.length; i++) assert.notEqual(v[i].setup, v[i - 1].setup);
  for (let i = 1; i < v.length; i++) assert(keys.filter((k) => v[i][k] !== v[i - 1][k]).length >= 3, `scene ${i} differs from the previous in < 3 ways`);
  assert(v.some((x, i) => i > 0 && x.scale !== v[i - 1].scale)); assert(v.some((x) => x.style === 'flat-2d'));
  const xf = data.scenes.map((s) => s.xfStyle).filter(Boolean); for (let i = 1; i < xf.length; i++) assert.notEqual(xf[i], xf[i - 1]);
  ok(`visual variety: ${new Set(v.map((x) => x.setup)).size} setups, no repeats back to back, 3+ differences between neighbours, scale change, flat diagram beats, crossfade styles vary`); }
void curveAt;
console.log('\nALL SELFTESTS PASSED');
