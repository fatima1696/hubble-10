// npx tsx scripts/make-psf.ts  ->  src/data/psf.json (radial profiles for the star pictures). Takes a few seconds.
import { writeFileSync } from 'node:fs';
import { psfAt, encircled, grid, vOfArcsec, arcsecOfV, DEFOCUS_WAVES } from '../src/lib/psf';
const R_MAX = 3.0, NV = 2400, vMax = vOfArcsec(R_MAX), vs = grid(vMax, NV);
const ideal = psfAt(vs, { built: false }), built = psfAt(vs, { built: true, defocusWaves: DEFOCUS_WAVES });
const peak = ideal[0];
// profile sampled at 61 radii (denser near the core) for the gradients
const radii = Array.from({ length: 61 }, (_, i) => R_MAX * Math.pow(i / 60, 1.7));
const pick = (arr: number[]) => radii.map((r) => { const v = vOfArcsec(r), k = Math.min(NV - 1, Math.round((v / vMax) * (NV - 1))); return arr[k] / peak; });
const ee = (arr: number[], r: number) => encircled(vs, arr, vOfArcsec(r));
const out = { lambdaNm: 486, defocusWaves: DEFOCUS_WAVES, rArcsec: radii, ideal: pick(ideal), built: pick(built), eeAt01: { ideal: ee(ideal, 0.1), built: ee(built, 0.1) }, eeAt1: { ideal: ee(ideal, 1), built: ee(built, 1) }, eeAt25: { ideal: ee(ideal, 2.5), built: ee(built, 2.5) } };
writeFileSync(new URL('../src/data/psf.json', import.meta.url), JSON.stringify(out));
console.log('EE within 0.1":', out.eeAt01, ' within 1":', out.eeAt1, ' within 2.5":', out.eeAt25);
void arcsecOfV;
