import React from 'react';
import * as THREE from 'three';
import { OBox, OCyl, OSphere, OCapsule, PAL } from './toon';
import { rand } from '../lib/rng';
import { ARRAY_W_M, ARRAY_L_M } from '../lib/dims';
export { HST_LENGTH_M, HST_DIAMETER_M, ARRAY_W_M, ARRAY_L_M } from '../lib/dims';

let PANEL: THREE.Texture | null = null;
const panelTexture = () => {                                      // solar cells: blue squares with gold grid lines
  if (PANEL) return PANEL;
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#2149b8'; g.fillRect(0, 0, 128, 256); g.strokeStyle = '#ffd36b'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo((i * 128) / 4, 0); g.lineTo((i * 128) / 4, 256); g.stroke(); }
  for (let j = 0; j <= 8; j++) { g.beginPath(); g.moveTo(0, (j * 256) / 8); g.lineTo(128, (j * 256) / 8); g.stroke(); }
  PANEL = new THREE.CanvasTexture(c); return PANEL;
};
// Hubble, toy version: REAL proportions (13.2 m x 4.2 m, arrays 2.45 x 7.56 m), but faceted "crinkled foil", gold frames, bold outlines.
// Axis along +x: aperture end at +x, aft end at -x.
export const Hubble: React.FC<{ scale?: number; position?: [number, number, number]; rotation?: [number, number, number]; door?: number; aftDoor?: number; aftOpacity?: number }> = ({ scale = 0.43, position = [0, 0, 0], rotation = [0, 0, 0], door = 1, aftDoor = 0, aftOpacity = 1 }) => {
  const o = 0.09;                                                  // outline thickness in metres (scaled with the model)
  return (
    <group scale={[scale, scale, scale]} position={position} rotation={rotation}>
      <OCyl position={[4.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} r={1.55} h={4.2} seg={12} flat color="#f1f4fb" outline={o} />
      <OCyl position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} r={2.1} h={4.2} seg={12} flat color={PAL.silver} outline={o} />
      <OCyl position={[-4.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} r={2.1} h={4.8} seg={12} flat color="#e9eefb" outline={o} opacity={aftOpacity} />
      {[-1.8, 2.4, -6.55].map((x) => (<OCyl key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} r={2.16} h={0.28} seg={24} color={PAL.gold} outline={0.05} />))}
      {Array.from({ length: 14 }, (_, i) => { const a = rand(`fa${i}`) * 6.283, x = -5.5 + rand(`fx${i}`) * 9; return (<OBox key={i} position={[x, Math.cos(a) * 2.12, Math.sin(a) * 2.12]} rotation={[a, 0, 0.3 * rand(`fr${i}`)]} size={[1.0 + rand(`fw${i}`), 0.08, 0.7]} color={i % 3 ? '#ffffff' : '#c9d6ee'} outline={0.04} />); })}
      <group position={[6.6, 1.55, 0]} rotation={[0, 0, door * 1.7]}><OBox position={[0, -1.55, 0]} size={[0.12, 3.1, 3.1]} color="#ffffff" outline={o} /></group>
      <group position={[-4.2, 0.9, 2.1]} rotation={[-aftDoor * 1.4, 0, 0]}><OBox position={[0, -0.9, 0]} size={[3.6, 1.8, 0.12]} color="#eef2fb" outline={0.06} /></group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0.3, 0, s * (2.1 + ARRAY_L_M / 2)]}><boxGeometry args={[ARRAY_W_M, 0.08, ARRAY_L_M]} /><meshToonMaterial color="#ffffff" map={panelTexture()} /></mesh>
          <OBox position={[0.3, 0, s * (2.1 + ARRAY_L_M / 2)]} size={[ARRAY_W_M + 0.2, 0.05, ARRAY_L_M + 0.2]} color={PAL.gold} outline={0.05} opacity={0.0001} />
          {[-1, 1].map((e) => (<OBox key={e} position={[0.3 + e * (ARRAY_W_M / 2 + 0.05), 0, s * (2.1 + ARRAY_L_M / 2)]} size={[0.12, 0.12, ARRAY_L_M + 0.2]} color={PAL.gold} outline={0.04} />))}
          <OCyl position={[0.3, 0, s * 2.6]} rotation={[Math.PI / 2, 0, 0]} r={0.12} h={1.2} color={PAL.steel} outline={0.04} />
          <OCyl position={[-0.6, 3.3, s * 1.7]} r={0.08} h={2.5} color={PAL.steel} outline={0.04} />
          <group position={[-0.6, 4.6, s * 1.7]} rotation={[Math.PI, 0, 0]}><mesh><sphereGeometry args={[0.6, 24, 12, 0, 6.283, 0, 1.2]} /><meshToonMaterial color="#f4f7fd" side={2} /></mesh></group>
        </group>
      ))}
      <OSphere position={[6.9, 0, 0]} r={0.001} color="#000000" outline={0} />
    </group>
  );
};
export { OCapsule };
