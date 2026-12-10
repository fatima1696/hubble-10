import React from 'react';
import * as THREE from 'three';
// a thin toon rod between two points (trusses, cables, arms)
export const Strut: React.FC<{ a: [number, number, number]; b: [number, number, number]; r?: number; color: string }> = ({ a, b, r = 0.02, color }) => {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = v.length() || 1e-6, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q);
  return (<mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[e.x, e.y, e.z]}><cylinderGeometry args={[r, r, len, 6]} /><meshToonMaterial color={color} /></mesh>);
};
