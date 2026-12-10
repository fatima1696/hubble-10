import React from 'react';
import * as THREE from 'three';

// Shared 3-step toon gradient (created once, reused by every material)
let cachedGradient: THREE.DataTexture | null = null;
export const toonGradient = () => {
  if (cachedGradient) return cachedGradient;
  const data = new Uint8Array([70, 160, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedGradient = tex;
  return tex;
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
