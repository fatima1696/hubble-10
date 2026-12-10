// Point-spread function of Hubble's 2.4 m aperture (33% central obstruction) with the real wavefront error of the built primary.
// Scalar diffraction: U(v) = 2 * integral_{eps}^{1} exp(i*phase(rho)) J0(v*rho) rho d rho,  I(v) = |U|^2,  v = 2*pi*a*theta/lambda.
// Parseval: integral I v dv = 2*(1 - eps^2)  =>  encircled energy EE(v0) = integral_0^v0 I v dv / (2*(1-eps^2)).
import { RX, sagDiffM } from './prescription';

export const PSF_LAMBDA_M = 486e-9;                // 4860 A: the wavelength the STScI FOC handbook quotes the 15-18% figure at
export const DEFOCUS_WAVES = 5.5;                  // operations refocused to the best compromise; found by maximising the energy inside 0.1 arcsec (see selftest)
const A = RX.primary.clearDia / 2, EPS = RX.obstruction;
export const vOfArcsec = (arc: number, lambda = PSF_LAMBDA_M) => ((arc * Math.PI) / 180 / 3600) * ((2 * Math.PI * A) / lambda);
export const arcsecOfV = (v: number, lambda = PSF_LAMBDA_M) => ((v * lambda) / (2 * Math.PI * A)) * (180 * 3600) / Math.PI;

const TH = 161, COS_CACHE: number[] = [], SIN_TH = Array.from({ length: TH }, (_, i) => Math.sin((i / (TH - 1)) * Math.PI));
void COS_CACHE;
export const J0 = (x: number) => { let s = 0; for (let i = 0; i < TH; i++) { const w = i === 0 || i === TH - 1 ? 0.5 : 1; s += w * Math.cos(x * SIN_TH[i]); } return s / (TH - 1); };

export type PsfOpts = { built: boolean; lambda?: number; defocusWaves?: number; nRho?: number };
// radial intensity at each v (peak-normalised by the caller)
export const psfAt = (vs: number[], o: PsfOpts): number[] => {
  const lambda = o.lambda ?? PSF_LAMBDA_M, n = o.nRho ?? 260, rho: number[] = [], ph: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const r = EPS + (i / (n - 1)) * (1 - EPS); rho.push(r);
    const opd = o.built ? 2 * sagDiffM(A * r) : 0;                         // reflection doubles the surface error
    const phase = 2 * Math.PI * (opd / lambda + (o.defocusWaves ?? 0) * r * r);
    ph.push([Math.cos(phase), Math.sin(phase)]);
  }
  return vs.map((v) => {
    let re = 0, im = 0;
    for (let i = 0; i < n; i++) { const w = i === 0 || i === n - 1 ? 0.5 : 1, f = J0(v * rho[i]) * rho[i] * w; re += f * ph[i][0]; im += f * ph[i][1]; }
    const d = (1 - EPS) / (n - 1); re *= 2 * d; im *= 2 * d; return re * re + im * im;
  });
};
export const encircled = (vs: number[], I: number[], v0: number) => {
  let s = 0; for (let i = 1; i < vs.length; i++) { if (vs[i] > v0) break; s += 0.5 * (I[i] * vs[i] + I[i - 1] * vs[i - 1]) * (vs[i] - vs[i - 1]); } return s / (2 * (1 - EPS * EPS));
};
export const grid = (vMax: number, n: number) => Array.from({ length: n }, (_, i) => (i / (n - 1)) * vMax);
