
 import React from 'react';
import * as THREE from 'three';

// ---- the animated ("diorama / toy") look: bright flat colours, 4-step toon shading, thick dark outlines, glow sprites ----
export const PAL = {
  ink: '#14213d', silver: '#dfe6f2', steel: '#9fb0c8', gold: '#ffcf5a', white: '#f7f9ff', teal: '#33d6c8', cyan: '#5ad8ff', coral: '#ff6b6b',
  pink: '#ff8fb8', sun: '#ffd166', orange: '#ff8a3d', blue: '#3b82f6', navy: '#16245a', purple: '#6c4cff', green: '#6fcf97', red: '#ff4d4d',
};
let GRAD: THREE.DataTexture | null = null;
export const toonGradient = () => {
  if (!GRAD) { const data = new Uint8Array([90, 150, 215, 255]); GRAD = new THREE.DataTexture(data, 4, 1, 1028); GRAD.minFilter = 1003; GRAD.magFilter = 1003; GRAD.needsUpdate = true; }   // 1028 = RedFormat, 1003 = NearestFilter
  return GRAD;
};
type M = { color: string; flat?: boolean; map?: THREE.Texture | null; opacity?: number; emissive?: string; emissiveIntensity?: number };
export const Toon: React.FC<M> = ({ color, flat = false, map = null, opacity = 1, emissive = '#000000', emissiveIntensity = 0 }) => (
  <meshToonMaterial
    color={color}
    gradientMap={toonGradient()}
    map={map}
    transparent={opacity < 1}
    opacity={opacity}
    emissive={emissive}
    emissiveIntensity={emissiveIntensity}
    onUpdate={(m) => {
      // flatShading isn't in MeshToonMaterial's types, but three.js applies it at runtime
      (m as THREE.MeshToonMaterial & { flatShading: boolean }).flatShading = flat;
      m.needsUpdate = true;
    }}
  />
);
const Ink: React.FC<{ ink: string }> = ({ ink }) => <meshBasicMaterial color={ink} side={1} />;       // side 1 = BackSide: the outline shell

type T = { position?: [number, number, number]; rotation?: [number, number, number]; scale?: [number, number, number] | number; color: string; outline?: number; ink?: string; flat?: boolean; opacity?: number; emissive?: string; emissiveIntensity?: number; map?: THREE.Texture | null };
const sc = (s?: [number, number, number] | number): [number, number, number] | undefined => (typeof s === 'number' ? [s, s, s] : s);
const mat = (p: T) => <Toon color={p.color} flat={p.flat} map={p.map} opacity={p.opacity} emissive={p.emissive} emissiveIntensity={p.emissiveIntensity} />;
const wrap = (p: T, body: React.ReactNode) => <group position={p.position} rotation={p.rotation} scale={sc(p.scale)}>{body}</group>;

export const OBox: React.FC<T & { size: [number, number, number] }> = (p) => { const w = p.outline ?? 0.03, s = p.size; return wrap(p, <><mesh><boxGeometry args={s} />{mat(p)}</mesh>{w > 0 && (p.opacity ?? 1) >= 1 && <mesh><boxGeometry args={[s[0] + 2 * w, s[1] + 2 * w, s[2] + 2 * w]} /><Ink ink={p.ink ?? PAL.ink} /></mesh>}</>); };
export const OSphere: React.FC<T & { r: number; seg?: number }> = (p) => { const w = p.outline ?? 0.03, seg = p.seg ?? 20; return wrap(p, <><mesh><sphereGeometry args={[p.r, seg, seg]} />{mat(p)}</mesh>{w > 0 && (p.opacity ?? 1) >= 1 && <mesh><sphereGeometry args={[p.r + w, seg, seg]} /><Ink ink={p.ink ?? PAL.ink} /></mesh>}</>); };
export const OCyl: React.FC<T & { r: number; h: number; r2?: number; seg?: number; open?: boolean }> = (p) => { const w = p.outline ?? 0.03, seg = p.seg ?? 24, r2 = p.r2 ?? p.r; return wrap(p, <><mesh><cylinderGeometry args={[r2, p.r, p.h, seg, 1, !!p.open]} />{mat(p)}</mesh>{w > 0 && !p.open && (p.opacity ?? 1) >= 1 && <mesh><cylinderGeometry args={[r2 + w, p.r + w, p.h + 2 * w, seg]} /><Ink ink={p.ink ?? PAL.ink} /></mesh>}</>); };
export const OCone: React.FC<T & { r: number; h: number; seg?: number }> = (p) => { const w = p.outline ?? 0.03, seg = p.seg ?? 20; return wrap(p, <><mesh><coneGeometry args={[p.r, p.h, seg]} />{mat(p)}</mesh>{w > 0 && <mesh><coneGeometry args={[p.r + w, p.h + 2 * w, seg]} /><Ink ink={p.ink ?? PAL.ink} /></mesh>}</>); };
export const OCapsule: React.FC<T & { r: number; len: number }> = (p) => { const w = p.outline ?? 0.03; return wrap(p, <><mesh><capsuleGeometry args={[p.r, p.len, 6, 14]} />{mat(p)}</mesh>{w > 0 && <mesh><capsuleGeometry args={[p.r + w, p.len, 6, 14]} /><Ink ink={p.ink ?? PAL.ink} /></mesh>}</>); };
export const OTorus: React.FC<T & { R: number; tube: number }> = (p) => { const w = p.outline ?? 0.025; return wrap(p, <><mesh><torusGeometry args={[p.R, p.tube, 10, 40]} />{mat(p)}</mesh>{w > 0 && <mesh><torusGeometry args={[p.R, p.tube + w, 10, 40]} /><Ink ink={p.ink ?? PAL.ink} /></mesh>}</>); };

// additive glow ball (fake bloom) and a soft contact-shadow blob
export const Glow: React.FC<{ position?: [number, number, number]; scale?: number | [number, number, number]; color: string; opacity?: number }> = ({ position, scale = 1, color, opacity = 0.4 }) => (
  <mesh position={position} scale={sc(scale)}><sphereGeometry args={[1, 18, 18]} /><meshBasicMaterial color={color} transparent opacity={opacity} blending={2} depthWrite={false} /></mesh>
);
export const Blob: React.FC<{ position?: [number, number, number]; r: number; opacity?: number }> = ({ position, r, opacity = 0.25 }) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 32]} /><meshBasicMaterial color="#000000" transparent opacity={opacity} depthWrite={false} /></mesh>
);
