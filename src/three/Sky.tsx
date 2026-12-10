import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rand } from '../lib/rng';
import { OSphere, Glow, PAL } from './toon';

// ---- Earth: posterised (cartoon) texture + toon shading, instanced cloud puffs, atmosphere rim ----
const h3 = (x: number, y: number, z: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x: number, y: number, z: number) => { const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, s = (t: number) => t * t * (3 - 2 * t); const l = (a: number, b: number, t: number) => a + (b - a) * s(t);
  return l(l(l(h3(ix, iy, iz), h3(ix + 1, iy, iz), fx), l(h3(ix, iy + 1, iz), h3(ix + 1, iy + 1, iz), fx), fy), l(l(h3(ix, iy, iz + 1), h3(ix + 1, iy, iz + 1), fx), l(h3(ix, iy + 1, iz + 1), h3(ix + 1, iy + 1, iz + 1), fx), fy), fz); };
const fbm = (x: number, y: number, z: number, o = 4) => { let a = 0, w = 0.5, f = 1; for (let i = 0; i < o; i++) { a += w * vn(x * f, y * f, z * f); w /= 2; f *= 2; } return a; };
let EARTH: THREE.Texture | null = null;
export const toonEarthTexture = () => {                         // stylised: plausible land, ocean and ice, NOT real geography; colours snapped to a few steps for the cartoon look
  if (EARTH) return EARTH;
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!, img = ctx.createImageData(W, H), q = (v: number) => Math.round(v / 36) * 36;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const lon = (i / W) * 2 * Math.PI, lat = (0.5 - j / H) * Math.PI, x = Math.cos(lat) * Math.cos(lon) * 2.2, y = Math.sin(lat) * 2.2, z = Math.cos(lat) * Math.sin(lon) * 2.2;
    const land = fbm(x + 3.1, y + 1.7, z + 9.2) > 0.54, ice = Math.abs(lat) > 1.25, shallow = !land && fbm(x + 3.1, y + 1.7, z + 9.2) > 0.49;
    let r = 28, g = 96, b = 214; if (shallow) { r = 40; g = 150; b = 230; } if (land) { const e = fbm(x * 3 + 5, y * 3, z * 3 + 1, 3); r = e > 0.55 ? 205 : 90; g = e > 0.55 ? 180 : 190; b = e > 0.55 ? 110 : 100; } if (ice) { r = 240; g = 246; b = 255; }
    const o = (j * W + i) * 4; img.data[o] = q(r); img.data[o + 1] = q(g); img.data[o + 2] = q(b); img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); EARTH = new THREE.CanvasTexture(c); return EARTH;
};
const PUFFS = 90;
export const Earth: React.FC<{ position: [number, number, number]; radius: number; spin?: number }> = ({ position, radius, spin = 0 }) => {
  const tex = useMemo(() => toonEarthTexture(), []);
  const puffs = useRef<THREE.InstancedMesh>(null), d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = puffs.current; if (!m) return;
    for (let i = 0; i < PUFFS; i++) {                                          // Fibonacci-sphere cloud puffs that turn slowly with the planet
      const u = 1 - (2 * (i + 0.5)) / PUFFS, a = i * 2.39996 + spin * 1.15, r = Math.sqrt(1 - u * u), R = radius * 1.012;
      d.position.set(Math.cos(a) * r * R, u * R, Math.sin(a) * r * R); d.scale.set(radius * (0.05 + 0.05 * rand(`cp${i}`)), radius * 0.03, radius * (0.05 + 0.05 * rand(`cq${i}`))); d.lookAt(d.position.x * 2, d.position.y * 2, d.position.z * 2); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position={position}>
      <mesh rotation={[0, spin, 0]}><sphereGeometry args={[radius, 64, 48]} /><meshToonMaterial map={tex} gradientMap={null} /></mesh>
      <instancedMesh ref={puffs} args={[undefined, undefined, PUFFS]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.92} /></instancedMesh>
      <mesh><sphereGeometry args={[radius * 1.05, 48, 32]} /><meshBasicMaterial color="#79c8ff" transparent opacity={0.22} blending={2} depthWrite={false} side={1} /></mesh>
    </group>
  );
};

// ---- stars (round dots + a few four-point sparkles), a milky-way band, and the sun's glare ----
export const Stars: React.FC<{ count?: number; seed?: string }> = ({ count = 220, seed = 'st' }) => {
  const ref = useRef<THREE.InstancedMesh>(null), band = useRef<THREE.InstancedMesh>(null), d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current, b = band.current; if (!m || !b) return;
    for (let i = 0; i < count; i++) { const u = rand(`${seed}${i}u`) * 2 - 1, a = rand(`${seed}${i}a`) * 6.283, r = Math.sqrt(1 - u * u), R = 70; d.position.set(Math.cos(a) * r * R, u * R, Math.sin(a) * r * R - 10); d.scale.setScalar(0.16 + 0.28 * rand(`${seed}${i}s`)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }
    for (let i = 0; i < 280; i++) { const t = rand(`${seed}b${i}t`) * 2 - 1, off = (rand(`${seed}b${i}o`) + rand(`${seed}b${i}p`) - 1) * 9; d.position.set(t * 62, t * 30 + off, -60 - rand(`${seed}b${i}z`) * 6); d.scale.setScalar(0.25 + 0.5 * rand(`${seed}b${i}s`)); d.updateMatrix(); b.setMatrixAt(i, d.matrix); }
    m.instanceMatrix.needsUpdate = true; b.instanceMatrix.needsUpdate = true;
  });
  return (<group>
    <instancedMesh ref={ref} args={[undefined, undefined, count]}><sphereGeometry args={[1, 5, 5]} /><meshBasicMaterial color="#ffffff" /></instancedMesh>
    <instancedMesh ref={band} args={[undefined, undefined, 280]}><sphereGeometry args={[1, 5, 5]} /><meshBasicMaterial color="#9b8cff" transparent opacity={0.32} blending={2} depthWrite={false} /></instancedMesh>
  </group>);
};
export const SunGlare: React.FC<{ position: [number, number, number]; t: number }> = ({ position, t }) => {
  const pulse = 1 + 0.05 * Math.sin(t * 1.4);
  return (<group position={position}>
    <Glow scale={3.2 * pulse} color="#ffe39a" opacity={0.35} /><Glow scale={1.6 * pulse} color="#fff6d0" opacity={0.7} />
    {[0, 1].map((k) => (<mesh key={k} rotation={[0, 0, k * Math.PI / 2 + 0.3]}><boxGeometry args={[18, 0.06, 0.02]} /><meshBasicMaterial color="#fff2b8" transparent opacity={0.45} blending={2} depthWrite={false} /></mesh>))}
  </group>);
};
export { OSphere, PAL };
