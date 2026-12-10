import { clamp01 } from './motion';
export const Y0 = 1990, Y1 = 2030;                                    // the bar spans 1990 .. 2030; the sweep runs 1993 to 2023: three decades
export const xOf = (year: number) => 100 + 520 * ((year - Y0) / (Y1 - Y0));
export const sweepYear = (t: number, len: number) => 1993 + (2023 - 1993) * clamp01((t - 0.5) / (len - 1.2));
export const yearTicks = (len: number) => Array.from({ length: 11 }, (_, i) => ({ year: 1993 + i * 3, t: 0.5 + ((i * 3) / (2023 - 1993)) * (len - 1.2) }));
