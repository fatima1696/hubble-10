import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OBox, OCyl, OCone, OCapsule, OSphere, Glow, PAL } from './toon';
import { clamp01 } from '../lib/motion';
import { rand } from '../lib/rng';

const wing = () => { const s = new THREE.Shape(); s.moveTo(0, 0.7); s.lineTo(0.8, -0.7); s.lineTo(0, -0.7); s.closePath(); return s; };
export const stackY = (t: number) => 0.9 + 1.3 * t * t;             // the stack accelerates upward
// A friendly space-shuttle stack: orange tank, two white boosters, the orbiter in front, a tower, flames and smoke puffs.
export const LaunchStack: React.FC<{ t: number }> = ({ t }) => {
  const y = stackY(t), shape = useMemo(() => wing(), []), puffs = useRef<THREE.InstancedMesh>(null), d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = puffs.current; if (!m) return;
    for (let i = 0; i < 60; i++) {
      const p = clamp01((t - i * 0.03) / 1.6), a = rand(`sa${i}`) * 6.283, dist = 0.5 + 3.4 * p * (0.6 + 0.4 * rand(`sd${i}`)), s = p > 0 && p < 1 ? 0.25 + 0.7 * Math.sin(Math.PI * Math.min(1, p * 1.2)) : 0.0001;
      d.position.set(Math.cos(a) * dist, 0.25 + 0.5 * p, Math.sin(a) * dist * 0.7); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  const flick = 1 + 0.15 * Math.sin(t * 45);
  return (
    <group>
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[12, 40]} /><meshToonMaterial color="#7bc47f" /></mesh>
      <mesh position={[0, -0.04, -9]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 12]} /><meshToonMaterial color="#4cc9f0" /></mesh>
      <group position={[0, y, 0]}>
        <OCyl position={[0, 2.1, 0]} r={0.42} h={4.2} color={PAL.orange} /><OCone position={[0, 4.75, 0]} r={0.42} h={1.1} color={PAL.orange} />
        {[-1, 1].map((s) => (<group key={s} position={[s * 0.68, 1.9, 0]}><OCyl r={0.2} h={3.8} color="#ffffff" /><OCone position={[0, 2.2, 0]} r={0.2} h={0.7} color="#f2d9d0" /><OCyl position={[0, -2.05, 0]} r={0.14} r2={0.2} h={0.3} color="#59627a" /></group>))}
        <group position={[0, 1.3, 0.62]}><OCapsule r={0.24} len={2.4} color="#ffffff" /><OSphere position={[0, 1.45, 0.02]} r={0.2} color={PAL.ink} />
          {[-1, 1].map((s) => (<mesh key={s} position={[s * 0.2, -0.6, 0]} rotation={[0, s < 0 ? Math.PI : 0, 0]} scale={[s, 1, 1]}><extrudeGeometry args={[shape, { depth: 0.06, bevelEnabled: false }]} /><meshToonMaterial color="#f3f6ff" /></mesh>))}
          <OBox position={[0, -0.9, -0.2]} size={[0.06, 0.7, 0.4]} color="#ffffff" /></group>
        {[-1, 1].map((s) => (<group key={s} position={[s * 0.68, -0.4, 0]} scale={[1, flick, 1]}><mesh position={[0, -0.9, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.2, 1.8, 14]} /><meshBasicMaterial color="#ffd166" transparent opacity={0.9} blending={2} depthWrite={false} /></mesh><Glow position={[0, -0.2, 0]} scale={0.5} color="#fff0b0" opacity={0.6} /></group>))}
        <group position={[0, -0.1, 0.2]} scale={[1, flick, 1]}><mesh position={[0, -0.9, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.3, 1.8, 14]} /><meshBasicMaterial color="#ffb347" transparent opacity={0.85} blending={2} depthWrite={false} /></mesh></group>
      </group>
      <group position={[-2.5, 0, 0]}>
        {[-0.25, 0.25].map((z) => (<OBox key={z} position={[0, 3.2, z]} size={[0.22, 6.4, 0.22]} color="#e0553b" outline={0.04} />))}
        {[0.6, 1.6, 2.6, 3.6, 4.6, 5.6].map((h) => (<OBox key={h} position={[0, h, 0]} size={[0.2, 0.12, 0.7]} color="#e0553b" outline={0.03} />))}
        <OBox position={[0.9, 3.8, 0]} size={[1.8, 0.14, 0.2]} color="#c9ccd6" outline={0.03} /><OCyl position={[0, 6.8, 0]} r={0.05} h={1.0} color="#c9ccd6" outline={0.02} />
      </group>
      <instancedMesh ref={puffs} args={[undefined, undefined, 60]}><sphereGeometry args={[1, 10, 8]} /><meshToonMaterial color="#ffffff" /></instancedMesh>
    </group>
  );
};
export const CloudPuffs: React.FC<{ t: number }> = ({ t }) => (
  <group>{[[-9, 7, -10], [8, 9, -12], [-3, 12, -14], [12, 5, -9], [-12, 11, -16]].map((c, i) => (
    <group key={i} position={[c[0] + 0.3 * Math.sin(t * 0.3 + i), c[1], c[2]]}>{[[0, 0, 0, 1.4], [1.2, -0.2, 0.2, 1.0], [-1.1, -0.15, 0.1, 1.1]].map((s, k) => (<mesh key={k} position={[s[0], s[1], s[2]]}><sphereGeometry args={[s[3], 14, 12]} /><meshToonMaterial color="#ffffff" /></mesh>))}</group>))}</group>
);
