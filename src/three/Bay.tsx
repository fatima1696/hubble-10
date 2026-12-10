import React from 'react';
import { Hubble } from './HubbleToy';
import { OBox, OCyl, OSphere, OCapsule, PAL } from './toon';
import { Strut } from './Strut';
import { costarPos, armsOut, HAND, HST_SCALE, BASE_Y } from '../lib/servicing';
import { idleBob, ramp } from '../lib/motion';

const Astro: React.FC<{ position: [number, number, number]; t: number; work?: number; seed?: number; s?: number }> = ({ position, t, work = 0, seed = 0, s = 0.8 }) => (
  <group scale={[s, s, s]} position={[position[0], position[1] + idleBob(t, 0.06, 0.5, seed), position[2]]} rotation={[0, 0.4 * Math.sin(t * 0.3 + seed), 0.08 * Math.sin(t * 0.4 + seed)]}>
    <OCapsule r={0.22} len={0.5} color="#ffffff" outline={0.035} />
    <OBox position={[-0.22, 0.05, 0]} size={[0.2, 0.55, 0.34]} color="#e6ebf7" outline={0.03} />
    <OSphere position={[0, 0.55, 0]} r={0.22} color="#ffffff" outline={0.035} />
    <OSphere position={[0.05, 0.55, 0.12]} r={0.15} color="#ffd6b0" outline={0.02} seg={14} />
    <OSphere position={[0.1, 0.57, 0.2]} r={0.2} color={PAL.gold} outline={0} opacity={0.55} seg={14} />
    {[-1, 1].map((q) => (<OCapsule key={q} position={[0.3 * q, 0.12, 0.12]} rotation={[0.9 + work * 0.6 * Math.sin(t * 9 + q), 0, q * 0.3]} r={0.08} len={0.4} color="#ffffff" outline={0.03} />))}
    {[-1, 1].map((q) => (<OCapsule key={q} position={[0.11 * q, -0.55, 0]} r={0.09} len={0.35} color="#ffffff" outline={0.03} />))}
    <OBox position={[0, -0.45, 0.1]} size={[0.5, 0.06, 0.22]} color={PAL.coral} outline={0.02} />
  </group>
);
// Shuttle payload bay (toy): Hubble stands UPRIGHT on its platform; a long arm holds one astronaut; the COSTAR box slides into the open aft door, then its mirror arms swing out.
export const Bay: React.FC<{ t: number; m2: number; m3: number }> = ({ t, m2, m3 }) => {
  const box = costarPos(t, m3), carried = t < m3 + 0.4, door = ramp(t, m2 - 0.4, m2 + 0.5), arms = armsOut(t, m3);
  return (
    <group>
      <OBox position={[0, 0, 0]} size={[8, 0.25, 5]} color="#e6ebf7" outline={0.05} />
      {[-2.4, 2.4].map((z) => (<OBox key={z} position={[0, 0.55, z]} size={[8, 0.9, 0.12]} color="#cfd9ea" outline={0.04} />))}
      <OBox position={[-3.4, 0.3, 0]} size={[0.5, 0.35, 4.2]} color={PAL.gold} outline={0.04} />
      <OCyl position={[0, 0.32, 0]} r={1.6} h={0.25} color="#c8503e" outline={0.05} seg={32} />
      <Hubble scale={HST_SCALE} position={[0, BASE_Y + 6.6 * HST_SCALE, 0]} rotation={[0, 0, Math.PI / 2]} door={1} aftDoor={door} aftOpacity={0.3} />
      <Strut a={[-6.5, -0.2, 1.8]} b={[HAND[0] - 0.8, HAND[1] - 0.9, HAND[2] + 0.5]} r={0.13} color="#ffffff" />
      <OBox position={[HAND[0] - 0.7, HAND[1] - 1.15, HAND[2] + 0.5]} size={[0.5, 0.06, 0.4]} color="#8a99b5" outline={0.03} />
      <Astro position={[HAND[0] - 0.7, HAND[1] - 0.45, HAND[2] + 0.5]} t={t} seed={0} work={t > m2 ? 1 : 0} />
      <Astro position={[1.5, 2.2, 1.4]} t={t} seed={2} work={t > m2 ? 1 : 0} />
      <group position={[box[0], box[1] + (carried ? idleBob(t, 0.03, 0.8) : 0), box[2]]}>
        <OBox size={[0.42, 1.0, 0.42]} color="#e8edf7" outline={0.04} />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map((c, i) => (<OBox key={i} position={[c[0] * 0.21, 0, c[1] * 0.21]} size={[0.07, 1.04, 0.07]} color={PAL.gold} outline={0.02} />))}
        {[-1, 0, 1].map((q) => (<group key={q} position={[0, 0.25 * q, 0.22]}><OCyl position={[0, 0, 0.25 * arms]} rotation={[Math.PI / 2, 0, 0]} r={0.025} h={Math.max(0.01, 0.5 * arms)} color="#cfd9e6" outline={0.01} /><OSphere position={[0, 0, 0.5 * arms]} r={Math.max(0.001, 0.08 * arms)} color={PAL.gold} outline={0.015} seg={10} /></group>))}
      </group>
    </group>
  );
};
