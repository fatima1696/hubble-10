import React from 'react';
import { OBox, OCyl, OTorus, Glow, PAL } from './toon';
import { Strut } from './Strut';
import { Beam } from './Beam';
import { MirrorDish, RingBase } from './MirrorToy';
import { pulse, ramp } from '../lib/motion';

const Y0 = 2.2, Y1 = 6.8, CR = 0.5, LEVELS = [2.2, 3.7, 5.2, 6.8];
const ang = (i: number, n: number): [number, number] => [Math.cos((i / n) * 6.283), Math.sin((i / n) * 6.283)];
// Test hangar (diorama): the mirror on its ring base, a truss cage hanging above it holding three lenses, a red laser down the middle.
// Greatly compressed in height (the real null corrector hangs about 11 m up): the scene carries a "not to scale" label.
export const Hangar: React.FC<{ t: number; beamOn: number; highlightAt: number }> = ({ t, beamOn, highlightAt }) => {
  const hi = pulse(t, highlightAt, 1.2) + 0.25 * Math.sin(t * 6) * (t > highlightAt ? 1 : 0);
  return (
    <group>
      <mesh position={[0, -0.6, 0]}><cylinderGeometry args={[7, 7.4, 0.3, 48]} /><meshToonMaterial color="#2b3a5c" /></mesh>
      <mesh position={[0, 5.5, -7]}><boxGeometry args={[26, 13, 0.4]} /><meshToonMaterial color="#1b2a4a" /></mesh>
      {[-1, 1].map((s) => (<mesh key={s} position={[s * 12, 5.5, -2]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[10, 13, 0.4]} /><meshToonMaterial color="#17233f" /></mesh>))}
      {[-8, -4, 0, 4, 8].map((x) => (<OBox key={x} position={[x, 10.4, -3]} size={[0.5, 0.5, 12]} color="#33466f" outline={0.05} />))}
      {[-9, -5.4, -1.8, 1.8, 5.4, 9].flatMap((x) => [2.4, 6.2].map((y) => (<OBox key={`${x}${y}`} position={[x, y, -6.7]} size={[2.6, 2.8, 0.25]} color="#0f1a33" outline={0.04} ink="#2f4a7a" />)))}
      {[-1, 1].map((s) => (<group key={s} position={[s * 9, 0, 1]}>{[-1, 1].flatMap((a) => [0, 1].map((b) => (<OCyl key={`${a}${b}`} position={[a * 0.9, 2.4, b * 0.9]} r={0.05} h={4.8} color="#9fb0c8" outline={0.02} />)))}{[0.8, 2.0, 3.2, 4.4].map((y) => (<OBox key={y} position={[0, y, 0]} size={[1.9, 0.06, 1.9]} color="#7f93b5" outline={0.02} />))}</group>))}
      <group position={[0, 0, 0]}><RingBase /><MirrorDish /></group>
      <Strut a={[0, 10.2, 0]} b={[0, Y1 + 0.1, 0]} r={0.03} color="#9fb0c8" />
      {[0, 1, 2, 3].map((i) => { const [c, s] = ang(i, 4); return <Strut key={i} a={[c * 3.2, 10.2, s * 3.2]} b={[c * CR, Y1, s * CR]} r={0.025} color="#7f93b5" />; })}
      {LEVELS.map((y) => (<OTorus key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} R={CR} tube={0.035} color="#aab8d3" outline={0.02} />))}
      {Array.from({ length: 8 }, (_, i) => { const [c, s] = ang(i, 8); return <Strut key={`p${i}`} a={[c * CR, Y0, s * CR]} b={[c * CR, Y1, s * CR]} r={0.022} color="#aab8d3" />; })}
      {[0, 1, 2].flatMap((lv) => Array.from({ length: 8 }, (_, i) => { const [c1, s1] = ang(i, 8), [c2, s2] = ang(i + 1, 8); return <Strut key={`d${lv}${i}`} a={[c1 * CR, LEVELS[lv], s1 * CR]} b={[c2 * CR, LEVELS[lv + 1], s2 * CR]} r={0.016} color="#8296b9" />; }))}
      {[6.4, 4.4, 2.35].map((y, i) => (<OCyl key={y} position={[0, y, 0]} r={0.38} h={0.07} color="#bff3ff" opacity={0.75} emissive="#58d0ff" emissiveIntensity={0.5} />))}
      <OTorus position={[0, 2.35, 0]} rotation={[Math.PI / 2, 0, 0]} R={0.5} tube={0.025} color={PAL.red} emissive={PAL.red} emissiveIntensity={1} opacity={Math.min(1, hi)} outline={0} />
      <Beam a={[0, 6.5]} b={[0, 0.15]} r={0.03} color="#ff4d4d" opacity={beamOn} additive /><Beam a={[0, 6.5]} b={[0, 0.15]} r={0.09} color="#ff4d4d" opacity={beamOn * 0.25} additive />
      <Glow position={[0, 0.2, 0]} scale={0.45 * beamOn} color="#ff6a6a" opacity={0.6 * beamOn} /><Glow position={[0, 6.5, 0]} scale={0.3 * beamOn} color="#ff6a6a" opacity={0.6 * beamOn} />
      {ramp(t, 0, 1) > 0 && <mesh position={[-7, 0, 0]} visible={false}><boxGeometry args={[0.1, 0.1, 0.1]} /></mesh>}
    </group>
  );
};
