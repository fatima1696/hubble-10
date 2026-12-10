// THE REAL NUMBERS. Every constant below is from a published source (see README "Sources"):
//  - NASA Hubble optics pages; Burrows, Hubble OTA Handbook; Allen Report (NASA TM-103443, 1990); STScI WFPC2/FOC handbooks;
//  - Experience with the Hubble Space Telescope: 20 years of an archetype (arXiv:1203.0002), Table 1; COMSOL "Hubble Space Telescope" model (nominal prescription).
export const RX = {
  primary: { R: 11.04, kDesign: -1.0022985, kBuilt: -1.0139, kBuiltRange: [-1.0132, -1.0144] as [number, number], clearDia: 2.4, fullDia: 2.45, holeDia: 0.6, thickness: 0.125 },
  secondary: { R: 1.358, k: -1.496, dia: 0.3 },            // convex hyperboloid; NASA quotes 0.3 m (12 in)
  zSecondary: -4.906071,                                    // secondary vertex, measured from the primary vertex (light travels +z)
  zFocus: 1.5,                                              // focal plane: 1.5 m BEHIND the primary vertex, so light passes through the hole
  focalLengthSystem: 57.6, obstruction: 0.33,
  lensSpacingErrorMm: 1.3,                                  // field lens too far below the bottom mirror of the reflective null corrector
  hairUm: 100,                                              // typical human hair (NASA: error = "1/50th the width of a human hair")
  orbit: { inclinationDeg: 28.5, altitudeKm1990: 600, earthRadiusKm: 6371 },
};

export const conicSag = (h: number, R: number, k: number) => (h * h) / (R * (1 + Math.sqrt(1 - ((1 + k) * h * h) / (R * R))));
// built mirror minus design mirror, in metres at radius h (negative: the built mirror is FLATTER away from the centre)
export const sagDiffM = (h: number, kBuilt = RX.primary.kBuilt) => conicSag(h, RX.primary.R, kBuilt) - conicSag(h, RX.primary.R, RX.primary.kDesign);
export const sagDiffUm = (h: number, kBuilt = RX.primary.kBuilt) => sagDiffM(h, kBuilt) * 1e6;

// ---- 2-D (meridional) ray trace through both mirrors. Light travels +z. y = height from the axis. ----
// primary: concave, vertex z = 0, surface z = -sag(y);  secondary: convex, vertex z = zSecondary, surface z = zSecondary - sag2(y)
const dsag = (y: number, R: number, k: number) => { const e = 1e-6; return (conicSag(y + e, R, k) - conicSag(y - e, R, k)) / (2 * e); };
const reflect = (d: [number, number], n: [number, number]): [number, number] => { const dn = d[0] * n[0] + d[1] * n[1]; return [d[0] - 2 * dn * n[0], d[1] - 2 * dn * n[1]]; };
const hit = (p: [number, number], d: [number, number], zOf: (y: number) => number): number => {
  let t = (zOf(p[0]) - p[1]) / (d[1] || 1e-12);
  for (let i = 0; i < 40; i++) { const y = p[0] + d[0] * t, z = p[1] + d[1] * t, f = z - zOf(y), e = 1e-7, fp = d[1] - ((zOf(y + d[0] * e) - zOf(y)) / e); const nt = t - f / (fp || 1e-12); if (Math.abs(nt - t) < 1e-13) { t = nt; break; } t = nt; }
  return t;
};
export type Trace = { pts: [number, number][]; yFocus: number; zCross: number; blocked: boolean };    // pts as [y, z]
export const traceRay = (y0: number, kPrimary: number, zStart = -7): Trace => {
  const { primary: P, secondary: S } = RX, sgn = y0 < 0 ? -1 : 1, ay = Math.abs(y0);
  const zp = (y: number) => -conicSag(Math.abs(y), P.R, kPrimary), zs = (y: number) => RX.zSecondary - conicSag(Math.abs(y), S.R, S.k);
  const p0: [number, number] = [ay, zStart], d0: [number, number] = [0, 1];
  const t1 = hit(p0, d0, zp), p1: [number, number] = [ay, zp(ay)];
  const g1 = -dsag(ay, P.R, kPrimary), n1: [number, number] = (() => { const l = Math.hypot(g1, 1); return [-g1 / l, 1 / l]; })();   // normal of z = -sag(y)
  const d1 = reflect(d0, [-n1[0], -n1[1]]);
  const t2 = hit(p1, d1, zs), p2: [number, number] = [p1[0] + d1[0] * t2, p1[1] + d1[1] * t2];
  const g2 = -dsag(p2[0], S.R, S.k), n2: [number, number] = (() => { const l = Math.hypot(g2, 1); return [-g2 / l, 1 / l]; })();
  const d2 = reflect(d1, n2);
  const tf = (RX.zFocus - p2[1]) / d2[1], pf: [number, number] = [p2[0] + d2[0] * tf, RX.zFocus];
  const tc = -p2[0] / d2[0], zc = p2[1] + d2[1] * tc;
  const atHole = Math.abs(p2[0] + d2[0] * ((0 - p2[1]) / d2[1])) < P.holeDia / 2;
  void t1;
  return { pts: [[sgn * p0[0], p0[1]], [sgn * p1[0], p1[1]], [sgn * p2[0], p2[1]], [sgn * pf[0], pf[1]]], yFocus: sgn * pf[0], zCross: zc, blocked: !atHole };
};
// entrance-pupil heights that clear the central obstruction (0.33 of the diameter) up to the clear aperture
export const pupilHeights = (n: number) => Array.from({ length: n }, (_, i) => (RX.obstruction * RX.primary.clearDia) / 2 + 0.02 + (i / (n - 1)) * (RX.primary.clearDia / 2 - 0.02 - (RX.obstruction * RX.primary.clearDia) / 2 - 0.02));
export const spotRadiusM = (k: number, n = 40) => Math.max(...pupilHeights(n).map((h) => Math.abs(traceRay(h, k).yFocus)));
export const arcsecOfM = (m: number) => ((m / RX.focalLengthSystem) * 180 * 3600) / Math.PI;
