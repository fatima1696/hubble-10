import psfRaw from '../data/psf.json';
import { rand } from './rng';
import { lerp } from './motion';
// Star pictures are drawn from the CALCULATED point-spread function (psf.json, made by scripts/make-psf.ts from the real prescription).
export const PSF = psfRaw as { lambdaNm: number; defocusWaves: number; rArcsec: number[]; ideal: number[]; built: number[]; eeAt01: { ideal: number; built: number }; eeAt1: { ideal: number; built: number }; eeAt25: { ideal: number; built: number } };
export const ARCSEC_PX = 48, R_MAX_ARCSEC = 3;                       // picture scale: 1 arcsecond = 48 px
export type StarClass = { x: number; y: number; B: number };
// B = relative brightness: a brighter star shows a larger halo above the same display threshold
export const starField = (seed: string, n: number): StarClass[] => Array.from({ length: n }, (_, i) => ({ x: 0.06 + 0.88 * rand(`${seed}${i}x`), y: 0.06 + 0.88 * rand(`${seed}${i}y`), B: [1, 6, 40, 300][Math.floor(rand(`${seed}${i}b`) * 4)] }));
export const displayOpacity = (I: number, B: number) => Math.min(1, Math.max(0, (Math.log10(Math.max(1e-9, I * B)) + 4.2) / 4.2));
export const gradientStops = (profile: number[], B: number) => PSF.rArcsec.map((r, i) => ({ offset: r / R_MAX_ARCSEC, opacity: displayOpacity(profile[i], B) }));
// the same profile as a number you can test: how wide the visible halo is for a given star
export const haloRadiusArcsec = (profile: number[], B: number, threshold = 0.25) => { let last = 0; PSF.rArcsec.forEach((r, i) => { if (displayOpacity(profile[i], B) > threshold) last = r; }); return last; };
export const galaxy = (n: number) => Array.from({ length: n }, (_, i) => {
  const arm = i % 2, u = rand(`g${i}u`), r = 0.06 + 0.94 * Math.sqrt(u), th = arm * Math.PI + 3.4 * Math.log(1 + r * 4) + (rand(`g${i}t`) - 0.5) * (0.55 - 0.3 * r);
  return { x: Math.cos(th) * r, y: Math.sin(th) * r * 0.62, b: lerp(1, 0.25, r) * (0.6 + 0.4 * rand(`g${i}b`)) };
});
