import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Beam } from './Beam';
import { RX, conicSag, traceRay } from '../lib/prescription';
import { HEIGHTS } from '../lib/focus';
import { clamp01 } from '../lib/motion';
import { rayPairTime } from '../events/hubbleEvents';

const RH = RX.primary.holeDia / 2, RF = RX.primary.fullDia / 2, ZS = -RX.zSecondary, RS = RX.secondary.dia / 2;
const tube = (pts: [number, number][]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], 0))), 48, 0.018, 6);
const xy = (p: [number, number]): [number, number] => [p[0], -p[1]];          // (y, z) of the trace -> screen (x, up): light travels DOWN the screen
// The real telescope, side-on, at 1:1 in metres, light entering from the top: primary (with its hole) at the bottom, secondary near the top, focus 1.5 m below the primary.
// The rays are the exact meridional ray trace of the published prescription for conic constant `k`.
export const RayScene: React.FC<{ t: number; k: number; start: number }> = ({ t, k, start }) => {
  const prim = useMemo(() => [-1, 1].map((s) => tube(Array.from({ length: 20 }, (_, i) => { const r = RH + (RF - RH) * (i / 19); return [s * r, conicSag(r, RX.primary.R, RX.primary.kDesign)] as [number, number]; }))), []);
  const sec = useMemo(() => tube(Array.from({ length: 14 }, (_, i) => { const r = -RS + (2 * RS * i) / 13; return [r, ZS + conicSag(Math.abs(r), RX.secondary.R, RX.secondary.k)] as [number, number]; })), []);
  return (
    <group>
      {prim.map((g, i) => (<mesh key={i} geometry={g}><meshBasicMaterial color="#d8e2f0" /></mesh>))}
      <mesh geometry={sec}><meshBasicMaterial color="#ffd98a" /></mesh>
      {[-1, 1].map((s) => (<Beam key={s} a={[s * 1.28, 0]} b={[s * 0.35, ZS]} r={0.012} color="#5a6a80" />))}
      <Beam a={[-0.35, RX.zFocus * -1]} b={[0.35, -RX.zFocus]} r={0.012} color="#7dffb0" opacity={0.8} />
      {HEIGHTS.map((h, j) => [-1, 1].map((s) => {
        const tr = traceRay(s * h, k), P = tr.pts.map(xy), th = rayPairTime(j, start);
        const a = clamp01((t - th + 0.3) / 0.3), b = clamp01((t - th) / 0.3), c = clamp01((t - th - 0.3) / 0.35);
        const lerp2 = (u: [number, number], v: [number, number], f: number): [number, number] => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f];
        return (<group key={`${j}${s}`}>
          <Beam a={P[0]} b={lerp2(P[0], P[1], a)} color="#6fe8ff" opacity={0.7} additive r={0.014} />
          <Beam a={P[1]} b={lerp2(P[1], P[2], b)} color="#6fe8ff" opacity={b > 0 ? 0.85 : 0} additive r={0.014} />
          <Beam a={P[2]} b={lerp2(P[2], P[3], c)} color="#6fe8ff" opacity={c > 0 ? 0.95 : 0} additive r={0.014} />
        </group>);
      }))}
    </group>
  );
};
