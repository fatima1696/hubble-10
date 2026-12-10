import React from 'react';
import { OBox, OCyl, OSphere, OTorus, Glow, PAL } from './toon';
import { Strut } from './Strut';
import { Beam } from './Beam';
import { overshoot, ramp, clamp01, lerp } from '../lib/motion';
import { rayPairTime } from '../events/hubbleEvents';

export const HUB: [number, number] = [1.75, 0], FOCUS: [number, number] = [7.2, 0];
export const MIRRORS: [number, number][] = [[2.55, 0.95], [2.85, 0], [2.55, -0.95]];
const HEIGHTS = [-2.3, -1.5, -0.6, 0, 0.6, 1.5, 2.3];                  // seven beams, drawn in the order of the seven ray events
const which = (j: number) => (j < 2 ? 0 : j < 5 ? 1 : 2);
const normal = (m: [number, number], sy: number) => { const s = [9.5 - m[0], sy - m[1]], f = [FOCUS[0] - m[0], FOCUS[1] - m[1]], ls = Math.hypot(s[0], s[1]), lf = Math.hypot(f[0], f[1]), n = [s[0] / ls + f[0] / lf, s[1] / ls + f[1] / lf]; return Math.atan2(-n[0], n[1]); };
// COSTAR (toy): a riveted metal box with an open front, a truss arm, and three gold mirror arms that swing out and bounce the light to one point.
export const Costar: React.FC<{ t: number; deploy: number; rayStart: number; stride: number; lockAt: number }> = ({ t, deploy, rayStart, stride, lockAt }) => {
  const arms = [0, 1, 2].map((i) => overshoot(t, deploy + 0.3 * i, 0.5)), lock = ramp(t, lockAt - 0.3, lockAt);
  return (
    <group>
      <OBox position={[-2.2, 0, 0]} size={[3.2, 1.7, 1.7]} color="#cfd9ea" outline={0.05} />
      <OBox position={[-0.62, 0, 0]} size={[0.06, 1.35, 1.35]} color="#0b1020" outline={0} />
      {[[-3.5, 0.9], [-0.9, 0.9], [-3.5, -0.9], [-0.9, -0.9]].map((h, i) => (<OBox key={i} position={[h[0], h[1] + (h[1] > 0 ? 0.06 : -0.06), 0]} size={[0.5, 0.1, 0.12]} color={PAL.steel} outline={0.03} />))}
      {Array.from({ length: 12 }, (_, i) => (<OSphere key={i} position={[-0.58, 0.72 - (i % 4) * 0.48, i < 6 ? 0.77 : -0.77]} r={0.035} color={PAL.steel} outline={0.01} seg={8} />))}
      {[[0.18, 0.18], [-0.18, 0.18], [0.18, -0.18], [-0.18, -0.18]].map((r, i) => (<Strut key={i} a={[-0.6, r[0], r[1]]} b={[1.7, r[0], r[1]]} r={0.03} color="#8a9bb8" />))}
      {[-0.2, 0.4, 1.0, 1.5].map((x) => (<OBox key={x} position={[x, 0, 0]} size={[0.05, 0.4, 0.4]} color="#8a9bb8" outline={0.02} />))}
      <OSphere position={[HUB[0], HUB[1], 0]} r={0.2} color={PAL.steel} outline={0.04} />
      {MIRRORS.map((m, i) => (
        <group key={i} position={[HUB[0], HUB[1], 0]} scale={Math.max(0.001, arms[i])}>
          <Strut a={[0, 0, 0]} b={[m[0] - HUB[0], m[1] - HUB[1], 0]} r={0.045} color="#9fb0c8" />
          <OCyl position={[m[0] - HUB[0], m[1] - HUB[1], 0]} rotation={[0, 0, normal(m, m[1] * 1.6)]} r={0.38} h={0.08} color={PAL.gold} outline={0.035} emissive="#ffb800" emissiveIntensity={0.25} />
        </group>
      ))}
      {HEIGHTS.map((h, j) => {
        const k = which(j), m = MIRRORS[k], th = rayPairTime(j, rayStart, stride), a = clamp01((t - th + 0.3) / 0.3), b = clamp01((t - th) / 0.35), hit: [number, number] = [m[0] + 0.12, m[1] + (h - [-1.9, 0, 1.9][k]) * 0.12], start: [number, number] = [9.6, h];
        const p1: [number, number] = [lerp(start[0], hit[0], a), lerp(start[1], hit[1], a)], p2: [number, number] = [lerp(hit[0], FOCUS[0], b), lerp(hit[1], FOCUS[1], b)];
        return (<group key={j}><Beam a={start} b={p1} color="#5ad8ff" r={0.03} opacity={0.7} additive /><Beam a={hit} b={p2} color="#8ff0ff" r={0.03} opacity={b > 0 ? 0.9 : 0} additive /></group>);
      })}
      <Glow position={[FOCUS[0], FOCUS[1], 0]} scale={0.1 + 0.4 * lock} color="#9ff6ff" opacity={0.35 + 0.6 * lock} />
      {lock > 0 && <OTorus position={[FOCUS[0], FOCUS[1], 0]} R={0.2 + 0.7 * lock} tube={0.015} color="#ffffff" outline={0} opacity={1 - lock * 0.8} emissive="#ffffff" emissiveIntensity={1} />}
    </group>
  );
};
