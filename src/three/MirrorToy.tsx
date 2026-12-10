import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Beam } from './Beam';
import { OBox, OCyl, OCapsule, OSphere, OTorus, PAL } from './toon';
import { RX, conicSag } from '../lib/prescription';
import { PERSON_H_M } from '../lib/optics';

const RC = RX.primary.clearDia / 2, RF = RX.primary.fullDia / 2, RH = RX.primary.holeDia / 2, T = RX.primary.thickness;
// The primary: real profile (0.6 m hole, 6.5 cm deep, 2.4 m clear aperture), toon-shaded with a bold outline.
export const MirrorDish: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 26; i++) { const r = RH + (RF - RH) * (i / 26); pts.push(new THREE.Vector2(r, conicSag(r, RX.primary.R, RX.primary.kDesign))); }
    pts.push(new THREE.Vector2(RF, -T)); pts.push(new THREE.Vector2(RH, -T)); pts.push(new THREE.Vector2(RH, conicSag(RH, RX.primary.R, RX.primary.kDesign)));
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  return (
    <group scale={[scale, scale, scale]}>
      <mesh geometry={geo}><meshToonMaterial color="#cfe6ff" emissive="#4aa8ff" emissiveIntensity={0.25} side={2} /></mesh>
      <mesh geometry={geo} scale={[1.02, 1.0, 1.02]}><meshBasicMaterial color={PAL.ink} side={1} /></mesh>
      {[0.55, 0.85, 1.1].map((r) => (<mesh key={r} position={[0, conicSag(r, RX.primary.R, RX.primary.kDesign) + 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.006, 6, 80]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.55} /></mesh>))}
    </group>
  );
};
// ring base with eight brackets (like the test stand)
export const RingBase: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <group scale={[scale, scale, scale]} position={[0, -T - 0.12, 0]}>
    <OCyl r={RF + 0.45} h={0.22} color="#6b7a99" outline={0.05} seg={48} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.283; return (<OBox key={i} position={[Math.cos(a) * (RF + 0.15), 0.2, Math.sin(a) * (RF + 0.15)]} rotation={[0, -a, 0]} size={[0.3, 0.3, 0.18]} color={PAL.steel} outline={0.04} />); })}
  </group>
);
export const Person: React.FC<{ position: [number, number, number]; wave?: number }> = ({ position, wave = 0 }) => (
  <group position={position}>
    <OCapsule position={[0, PERSON_H_M * 0.4, 0]} r={0.2} len={PERSON_H_M * 0.45} color="#ff8a3d" outline={0.03} />
    <OSphere position={[0, PERSON_H_M * 0.84, 0]} r={0.19} color="#ffd6b0" outline={0.03} />
    <OCyl position={[0, PERSON_H_M * 0.93, 0]} r={0.2} h={0.1} color="#ffd166" outline={0.03} />
    {[-1, 1].map((s) => (<OCapsule key={s} position={[s * 0.1, PERSON_H_M * 0.12, 0]} r={0.07} len={PERSON_H_M * 0.2} color="#2a3a6a" outline={0.025} />))}
    <OCapsule position={[0.27, PERSON_H_M * 0.55 + 0.1 * Math.sin(wave), 0]} rotation={[0, 0, -0.4 + 0.5 * Math.sin(wave)]} r={0.06} len={0.4} color="#ff8a3d" outline={0.025} />
  </group>
);
// the polishing machine: a pivoting arm whose pad sweeps across the mirror
export const Polisher: React.FC<{ t: number }> = ({ t }) => {
  const r = 0.35 + 0.8 * (0.5 + 0.5 * Math.sin(t * 1.6));
  return (<group>
    <OCyl position={[-RF - 0.7, 0.4, 0]} r={0.18} h={0.9} color={PAL.coral} outline={0.04} />
    <OBox position={[-(RF + 0.7 - r) / 2 - 0.0, 0.85, 0]} size={[RF + 0.7 + r, 0.12, 0.14]} color={PAL.steel} outline={0.035} />
    <OCyl position={[r, 0.62, 0]} r={0.22} h={0.1} color="#6b7a99" outline={0.03} rotation={[0, t * 6, 0]} />
    <OCyl position={[r, 0.74, 0]} r={0.03} h={0.26} color={PAL.steel} outline={0.02} />
  </group>);
};
export const DimLine: React.FC<{ w: number; opacity: number }> = ({ w, opacity }) => (<group><Beam a={[-w, 0]} b={[w, 0]} r={0.02} color="#fff6c8" opacity={opacity} /><Beam a={[-w, -0.1]} b={[-w, 0.1]} r={0.02} color="#fff6c8" opacity={opacity} /><Beam a={[w, -0.1]} b={[w, 0.1]} r={0.02} color="#fff6c8" opacity={opacity} /></group>);
export const MIRROR_RC = RC;
export { OTorus };
