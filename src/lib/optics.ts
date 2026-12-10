import { clamp01, lerp } from './motion';
import { RX, sagDiffUm } from './prescription';
// ---- numbers that come from the real prescription (see prescription.ts) ----
export const MIRROR_W_M = RX.primary.clearDia, PERSON_H_M = 1.8, HAIR_UM = RX.hairUm, LENS_OFFSET_MM = RX.lensSpacingErrorMm;
export const ERROR_UM = Math.abs(sagDiffUm(MIRROR_W_M / 2));       // 2.235 um: how much flatter the edge of the built mirror is
export const HAIR_RATIO = ERROR_UM / HAIR_UM;                      // about 1/45 to 1/50 of a hair
// measuring the profile: 24 samples from the edge of the central hole (r = 0.3 m) out to the edge of the mirror (r = 1.2 m)
export const SCAN_N = 24, R_HOLE = RX.primary.holeDia / 2, R_EDGE = MIRROR_W_M / 2;
export const scanR = (i: number) => R_HOLE + (R_EDGE - R_HOLE) * (i / (SCAN_N - 1));
export const scanTime = (i: number, start: number, stride = 0.1) => start + i * stride;
// the field lens sits 1.3 mm too far below the bottom mirror of the null corrector: it slides there over 0.6 s
export const lensShiftMm = (t: number, moveAt: number) => lerp(0, LENS_OFFSET_MM, clamp01((t - moveAt) / 0.6));
