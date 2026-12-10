import { lerp, smooth, clamp01 } from './motion';
// Servicing Mission 1 (STS-61, December 1993): Hubble stands UPRIGHT on the Flight Support System in Endeavour's payload bay
// (NASA: "13-meter long Hubble upright in payload bay"). Scene units: Hubble drawn at 0.45 scale, aft end at y = BASE_Y.
export const HST_SCALE = 0.45, BASE_Y = 0.5;
export const HAND: [number, number, number] = [-2.0, 1.6, 1.2];         // an astronaut holds COSTAR here
export const DOOR: [number, number, number] = [-0.9, 1.6, 0.4];         // in front of the opened aft-shroud door
export const BAY: [number, number, number] = [0.0, 1.6, 0.0];           // inside, in front of the instruments
export const costarPos = (t: number, m3: number): [number, number, number] => {
  const a = smooth((t - (m3 + 0.4)) / 1.0), b = smooth((t - (m3 + 1.4)) / 0.8);
  const p: [number, number, number] = [lerp(HAND[0], DOOR[0], a), lerp(HAND[1], DOOR[1], a) + 0.15 * Math.sin(Math.PI * a), lerp(HAND[2], DOOR[2], a)];
  return [lerp(p[0], BAY[0], b), lerp(p[1], BAY[1], b), lerp(p[2], BAY[2], b)];
};
export const costarDockedAt = (m3: number) => m3 + 2.2;
export const armsOut = (t: number, m3: number) => smooth((t - costarDockedAt(m3)) / 0.7);        // COSTAR's mirror arms swing out in front of the instruments
export const ratchetTimes = (m2: number, m3: number) => Array.from({ length: Math.max(1, Math.min(9, Math.floor((m3 - m2 - 0.6) / 0.35))) }, (_, i) => m2 + 0.5 + i * 0.35);
export const dockTimes = (m3: number) => [m3 + 2.2, m3 + 2.45, m3 + 2.7];
void clamp01;
