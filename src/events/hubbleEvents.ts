// PURE (no React/Remotion/Three): scenes draw from these numbers and make-cues.ts reads them,
// so every sound comes from the same state as the picture. Every event carries a layer (narrative | phenomenon).
import { E, chirp } from '../lib/events';
import { SCAN_N, scanTime } from '../lib/optics';
import { ratchetTimes, dockTimes } from '../lib/servicing';
import { yearTicks } from '../lib/timeline';
import { mark } from '../lib/timing';
import type { Ev, SceneParams } from '../lib/types';
import type { CamKey3D } from '../lib/camera';

export const CAM0: CamKey3D = { t: 0, pos: [6.5, 2.2, 9], look: [0, 0, 0], fov: 34 };     // first key of the video; the closing scene returns to it
export const RAY_PAIRS = 7, RAY_STRIDE = 0.3;                                            // 7 pairs of rays (left and right of the axis) from the real trace
export const rayPairTime = (j: number, start: number, stride = RAY_STRIDE) => start + j * stride;
export const SCAN_START = 0.4;
export const LENS_MOVE_OFFSET = 0.8;                                                      // rig: seconds after line 14 starts that the 1 mm shift happens
export const lensMoveAt = (p: SceneParams) => mark(p.marks, 3, 9) + LENS_MOVE_OFFSET;
export const raysStart = 0.8;
export const glassesAt = (p: SceneParams) => mark(p.marks, 2, 4) - 1.2;                    // when the 'glasses' land on the star
export const CORR_STRIDE = 0.25;
export const deployAt = (p: SceneParams) => mark(p.marks, 2, 4) + 0.2;                    // COSTAR's three mirror arms swing out, 0.3 s apart
export const lockAt = (p: SceneParams) => mark(p.marks, 2, 4) + 0.4 + RAY_PAIRS * CORR_STRIDE + 0.3;   // when the rays have all met at one point

const hum = (a: number, b: number, rate = 2.5, gain = 0.6) => chirp(a, b, rate, rate).map((t, i) => E(t, 'thruster', { gain, i }));
const blips = (a: number, b: number, r0: number, r1: number, gain = 0.4) => chirp(a, b, r0, r1).map((t, i) => E(t, 'data', { gain, i }));

export const launchEvents = (p: SceneParams): Ev[] => [
  E(0.1, 'arrive'), E(0.2, 'ignite'),                                                         // engines light
  ...chirp(0.35, p.length - 0.2, 6, 8).map((t, i) => E(t, 'rumble', { gain: 0.8, i })),       // the roar's thumps
  E(p.length - 0.3, 'whip'),
];

export const hookEvents = (p: SceneParams): Ev[] => [E(0.1, 'arrive'), ...hum(0.25, p.length - 0.3), ...blips(0.4, p.length - 0.3, 3, 4), E(p.length - 0.3, 'whip')];

export const mirrorEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3), m3 = mark(p.marks, 3, 7);
  return [E(0.12, 'arrive'), ...chirp(0.2, p.length - 0.3, 4, 6).map((t, i) => E(t, 'polish', { gain: 0.5, i })), E(m2 - 0.1, 'whip'), E(m3, 'burst'), E(p.length - 0.3, 'swap')];
};

export const firstlightEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3), m3 = mark(p.marks, 3, 6);
  return [E(0.12, 'arrive'), ...blips(0.2, m2, 7, 7, 0.5), E(m2, 'land'), ...blips(m2, p.length - 0.3, 4, 3), E(m3, 'swap'), E(p.length - 0.3, 'swap', { i: 1 })];
};

export const profileEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3), m3 = mark(p.marks, 3, 6);
  return [
    E(0.12, 'arrive'),
    ...Array.from({ length: SCAN_N }, (_, i) => E(scanTime(i, SCAN_START), 'measure', { gain: 0.6, i })),     // one tick per measured sample
    ...chirp(scanTime(SCAN_N - 1, SCAN_START) + 0.2, p.length - 0.3, 2.2, 2.2).map((t, i) => E(t, 'measure', { gain: 0.35, i })),
    E(m2 - 0.1, 'whip'), E(m2 + 0.1, 'pop'), E(m3 + 0.4, 'pop', { i: 1 }), E(p.length - 0.3, 'swap'),
  ];
};

export const rigEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 4), m3 = mark(p.marks, 3, 9), lm = lensMoveAt(p);
  return [
    E(0.12, 'arrive'),
    ...chirp(0.2, m2, 3, 4).map((t, i) => E(t, 'polish', { gain: 0.4, i })),                                  // the mirror was polished
    ...chirp(m2, m3 - 0.3, 4, 6).map((t, i) => E(t, 'measure', { gain: 0.5, i })),                           // the test beam
    E(m3 - 0.1, 'whip'),
    ...chirp(m3, lm + 0.05, 4, 4).map((t, i) => E(t, 'measure', { gain: 0.3, i })),                           // the tool being checked before the shift
    ...[0.1, 0.3, 0.5].map((d, i) => E(lm + d, 'ratchet', { i })),                                           // the part sits 1 mm out
    E(m3 + 1.4, 'land'),
    ...chirp(m3 + 1.5, p.length - 0.3, 2, 2).map((t, i) => E(t, 'measure', { gain: 0.3, i })),
    E(p.length - 0.3, 'swap'),
  ];
};

export const raysEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 5), m3 = mark(p.marks, 3, 10);
  return [
    E(0.12, 'arrive'),
    ...Array.from({ length: RAY_PAIRS }, (_, j) => E(rayPairTime(j, raysStart), 'ray', { gain: 0.6, i: j })),   // each pair of rays reflects off the primary
    ...chirp(raysStart + RAY_PAIRS * RAY_STRIDE, m2 - 0.1, 4, 4).map((t, i) => E(t, 'ray', { gain: 0.4, i })),
    E(m2 - 0.1, 'whip'), E(m2 + 0.2, 'land'),
    ...Array.from({ length: RAY_PAIRS }, (_, j) => E(rayPairTime(j, m2 + 0.2), 'ray', { gain: 0.6, i: j })),                 // the focus card: the same rays, last 9 cm
    ...chirp(m2 + 0.2 + RAY_PAIRS * RAY_STRIDE, m3 - 0.2, 4, 4).map((t, i) => E(t, 'ray', { gain: 0.4, i })),
    E(m3 - 0.1, 'whip', { i: 1 }),
    ...blips(m3, p.length - 0.3, 4, 4, 0.5),
    E(p.length - 0.3, 'swap'),
  ];
};

export const orbitfarEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3);
  return [E(0.12, 'arrive'), ...hum(0.3, p.length - 0.3), ...blips(0.5, p.length - 0.3, 2, 2, 0.3), E(m2, 'burst'), E(p.length - 0.3, 'whip')];
};

export const correctionEvents = (p: SceneParams): Ev[] => {
  const m1 = 0, m2 = mark(p.marks, 2, 4), g = glassesAt(p), rs = m2 + 0.4, lock = lockAt(p);
  return [
    E(0.12, 'arrive'), ...blips(0.2, m2 - 0.2, 3, 3, 0.4),                                                     // glasses metaphor: the blurry signal
    E(g + m1, 'swap'), E(m2 - 0.1, 'whip'),
    ...Array.from({ length: RAY_PAIRS }, (_, j) => E(rayPairTime(j, rs, CORR_STRIDE), 'ray', { gain: 0.6, i: j })),
    ...[0, 0.3, 0.6].map((d, i) => E(deployAt(p) + d, 'ratchet', { i })),                    // the three arms click into place
    E(lock, 'sharp'), ...blips(lock + 0.3, p.length - 0.3, 3, 3, 0.4), E(p.length - 0.3, 'swap', { i: 1 }),
  ];
};

export const servicingEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 4), m3 = mark(p.marks, 3, 9);
  return [
    E(0.12, 'arrive'),
    ...hum(0.25, m2 - 0.2, 2.5, 0.5),
    E(m2 - 0.1, 'whip'),
    ...ratchetTimes(m2, m3).map((t, i) => E(t, 'ratchet', { i })),                                             // astronauts at work
    ...hum(m2 + 0.2, m3 - 0.2, 1.6, 0.4),
    E(m3 - 0.1, 'whip', { i: 1 }),
    ...hum(m3, p.length - 0.3, 2.5, 0.5),
    ...dockTimes(m3).map((t, i) => E(t, 'ratchet', { i })), E(m3 + 2.9, 'land'),
    E(p.length - 0.3, 'swap'),
  ];
};

export const resultsEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 2.5), m3 = mark(p.marks, 3, 5);
  return [
    E(0.12, 'arrive'),
    ...chirp(0.2, m2 + 1.6, 3, 8).map((t, i) => E(t, 'sharp', { gain: 0.5, i })),                              // focus locking as the image sharpens
    E(m2 + 1.6, 'burst'), ...blips(m2 + 1.8, m3, 4, 4),
    E(m3 - 0.1, 'whip'), ...blips(m3, p.length - 0.3, 5, 5, 0.45), E(m3 + 0.8, 'land'),
    E(p.length - 0.3, 'swap'),
  ];
};

export const timelineEvents = (p: SceneParams): Ev[] => [
  E(0.12, 'arrive'),
  ...yearTicks(p.length).map((y, i) => E(y.t, 'data', { gain: 0.6, i })),                                      // one blip per three-year tick
  ...blips(0.3, p.length - 0.3, 2.5, 2.5, 0.25),
  E(p.length - 0.45, 'land'),
];

export const closingEvents = (p: SceneParams): Ev[] => [E(0.12, 'arrive'), ...hum(0.3, p.length - 0.3), ...blips(0.4, p.length - 0.3, 3, 3), E(p.length - 0.45, 'loop'), E(p.length - 0.2, 'land')];

export const sceneEvents: Record<string, (p: SceneParams) => Ev[]> = {
  hook: hookEvents, launch: launchEvents, mirror: mirrorEvents, firstlight: firstlightEvents, profile: profileEvents, rig: rigEvents, rays: raysEvents,
  orbitfar: orbitfarEvents, correction: correctionEvents, servicing: servicingEvents, results: resultsEvents, timeline: timelineEvents, closing: closingEvents,
};
