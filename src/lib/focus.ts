import { RX, traceRay, pupilHeights } from './prescription';
import { RAY_PAIRS } from '../events/hubbleEvents';
export const HEIGHTS = pupilHeights(RAY_PAIRS);                // entrance-pupil heights of the 7 ray pairs
const line = (tr: { pts: [number, number][] }) => { const p2 = tr.pts[2], s = (tr.pts[3][0] - p2[0]) / (tr.pts[3][1] - p2[1]); return (z: number) => p2[0] + s * (z - p2[1]); };
// A real ray near the focus. corr = how much the corrective optics undo the error (0 = none, 1 = fully cancelled).
// The corrector cancels the WAVEFRONT error, so a fully corrected ray follows the design ray from the same pupil height;
// in between, the ray is blended between the two.
export const rayLine = (j: number, corr: number) => {
  const yb = line(traceRay(HEIGHTS[j], RX.primary.kBuilt)), yd = line(traceRay(HEIGHTS[j], RX.primary.kDesign)), y = (z: number) => (1 - corr) * yb(z) + corr * yd(z);
  const z0 = RX.zFocus, z1 = RX.zFocus + 0.08, a = y(z0), b = y(z1);
  return { y, zCross: z0 - (a * (z1 - z0)) / (b - a) };
};
