import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rand } from '../lib/rng';
import { Glow } from './toon';

const N = 300, R = 4;
const armPoint = (i: number, a0: number, spread: number, rMin: number) => { const arm = i % 2, u = rand(`ga${i}${a0}`), r = rMin + (1 - rMin) * Math.sqrt(u), th = arm * Math.PI + 3.2 * Math.log(1 + 4 * r) + (rand(`gb${i}${a0}`) - 0.5) * spread * (1.2 - r); return { r, th }; };
// A cartoon spiral galaxy (blue-white arms, pink star-forming knots, dark dust lanes, cream core) with a small companion.
export const GalaxyToy: React.FC<{ t: number; reveal: number }> = ({ t, reveal }) => {
  const arms = useRef<THREE.InstancedMesh>(null), pink = useRef<THREE.InstancedMesh>(null), dust = useRef<THREE.InstancedMesh>(null), d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const A = arms.current, P = pink.current, D = dust.current; if (!A || !P || !D) return;
    const rot = t * 0.12;
    const place = (m: THREE.InstancedMesh, i: number, p: { r: number; th: number }, size: number, z: number) => { const th = p.th + rot; d.position.set(Math.cos(th) * p.r * R, Math.sin(th) * p.r * R * 0.78, z); d.scale.setScalar(size * reveal + 0.0001); d.updateMatrix(); m.setMatrixAt(i, d.matrix); };
    for (let i = 0; i < N; i++) place(A, i, armPoint(i, 1, 0.9, 0.08), 0.07 + 0.08 * rand(`gs${i}`), 0);
    for (let i = 0; i < 140; i++) place(P, i, armPoint(i, 2, 0.5, 0.35), 0.1 + 0.07 * rand(`gp${i}`), 0.02);
    for (let i = 0; i < 100; i++) { const p = armPoint(i, 3, 0.3, 0.12); p.th += 0.12; place(D, i, p, 0.16, 0.01); }
    A.instanceMatrix.needsUpdate = true; P.instanceMatrix.needsUpdate = true; D.instanceMatrix.needsUpdate = true;
  });
  return (
    <group scale={[reveal, reveal, reveal]}>
      <instancedMesh ref={arms} args={[undefined, undefined, N]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#bcd4ff" transparent opacity={0.85} blending={2} depthWrite={false} /></instancedMesh>
      <instancedMesh ref={pink} args={[undefined, undefined, 140]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#ff7aa8" transparent opacity={0.9} blending={2} depthWrite={false} /></instancedMesh>
      <instancedMesh ref={dust} args={[undefined, undefined, 100]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#3a2430" transparent opacity={0.55} /></instancedMesh>
      <Glow scale={[1.3, 1.0, 0.6]} color="#fff0c8" opacity={0.75} /><Glow scale={[2.4, 1.8, 0.6]} color="#cfe0ff" opacity={0.18} />
      <group position={[R * 1.35, R * 0.5, 0]}><Glow scale={[0.9, 0.8, 0.5]} color="#ffe9b8" opacity={0.6} /><Glow scale={[1.5, 1.2, 0.5]} color="#ffd9a0" opacity={0.15} /></group>
    </group>
  );
};
