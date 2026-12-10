import React from 'react';
// A thin glowing line between two points in the XY plane (rays, laser, dimension lines).
export const Beam: React.FC<{ a: [number, number]; b: [number, number]; r?: number; color: string; opacity?: number; z?: number; additive?: boolean }> = ({ a, b, r = 0.012, color, opacity = 1, z = 0, additive = false }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  if (len < 1e-5 || opacity <= 0) return null;
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, -Math.atan2(dx, dy)]}>
      <cylinderGeometry args={[r, r, len, 6]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} blending={additive ? 2 : 1} depthWrite={!additive} />
    </mesh>
  );
};
