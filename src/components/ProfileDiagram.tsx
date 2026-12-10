import React from 'react';
import { overshoot, ramp } from '../lib/motion';
import { SCAN_N, scanR, scanTime, ERROR_UM, HAIR_UM, HAIR_RATIO, R_HOLE, R_EDGE } from '../lib/optics';
import { RX, conicSag, sagDiffUm } from '../lib/prescription';
import { SCAN_START } from '../events/hubbleEvents';

const AMBER = '#ffb84d', WHITE = '#f3f6ff', DIM = '#7f93bd', CX = 360;
const xr = (r: number) => 120 + ((r - R_HOLE) / (R_EDGE - R_HOLE)) * 480, yUm = (um: number) => 640 - um * 96;
// Flat 2D, all from the real prescription: the mirror's true profile (to scale: it is very shallow), the measured difference between the
// built and the designed surface at 24 radii (0 to 2.2 micrometres), then 2.2 micrometres against a human hair, drawn to scale.
export const ProfileDiagram: React.FC<{ t: number; m2: number; m3: number }> = ({ t, m2, m3 }) => {
  const N = 49, prof = Array.from({ length: N }, (_, i) => { const r = -R_EDGE + (2 * R_EDGE * i) / (N - 1); return `${i ? 'L' : 'M'}${CX + (r / R_EDGE) * 260},${300 - conicSag(Math.abs(r), RX.primary.R, RX.primary.kDesign) * (260 / R_EDGE)}`; }).join(' ');
  const err = overshoot(t, m2 + 0.1, 0.5), hair = ramp(t, m3 + 0.2, m3 + 1.0), HW = 500, hx = CX - HW / 2;
  const shown = Array.from({ length: SCAN_N }, (_, i) => i).filter((i) => t >= scanTime(i, SCAN_START));
  const curve = shown.map((i, n) => `${n ? 'L' : 'M'}${xr(scanR(i))},${yUm(Math.abs(sagDiffUm(scanR(i))))}`).join(' ');
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
      <text x={CX} y="150" textAnchor="middle" fontSize="36" fontWeight="700" fill={WHITE}>The mirror, side view (true proportions)</text>
      <path d={prof} fill="none" stroke={WHITE} strokeWidth="4" /><text x={CX} y="352" textAnchor="middle" fontSize="24" fill={DIM}>2.4 m wide, only 6.5 cm deep. The error is far too small to draw here.</text>
      {shown.map((i) => (<circle key={i} cx={CX + (scanR(i) / R_EDGE) * 260} cy={300 - conicSag(scanR(i), RX.primary.R, RX.primary.kDesign) * (260 / R_EDGE) - 14} r="5" fill="#7dffb0" />))}
      <text x="120" y="420" fontSize="28" fontWeight="700" fill={WHITE}>how much flatter the built edge is (µm)</text>
      <line x1="120" y1={yUm(0)} x2="600" y2={yUm(0)} stroke={DIM} strokeWidth="2" /><line x1="120" y1={yUm(0)} x2="120" y2={yUm(2.5)} stroke={DIM} strokeWidth="2" />
      {[0, 1, 2].map((u) => (<g key={u}><line x1="112" x2="120" y1={yUm(u)} y2={yUm(u)} stroke={DIM} strokeWidth="2" /><text x="102" y={yUm(u) + 8} fontSize="24" fill={DIM} textAnchor="end">{u}</text></g>))}
      <text x="120" y="690" fontSize="24" fill={DIM}>measured radius: hole edge</text><text x="600" y="690" fontSize="24" fill={DIM} textAnchor="end">mirror edge</text>
      {shown.length > 1 && <path d={curve} fill="none" stroke={AMBER} strokeWidth="5" />}{shown.map((i) => (<circle key={i} cx={xr(scanR(i))} cy={yUm(Math.abs(sagDiffUm(scanR(i))))} r="6" fill={AMBER} />))}
      <g opacity={err} transform={`translate(612 ${yUm(ERROR_UM) - 8}) scale(${err})`}><text x="0" y="0" fontSize="40" fontWeight="800" fill={AMBER}>{ERROR_UM.toFixed(1)} µm</text></g>
      <g opacity={hair}>
        <text x={CX} y="790" textAnchor="middle" fontSize="32" fontWeight="700" fill={WHITE}>drawn to scale</text>
        <rect x={hx} y="820" width={HW * hair} height="34" rx="6" fill="#d8c3a5" /><text x={hx} y="890" fontSize="30" fill="#d8c3a5">human hair, about {HAIR_UM} µm</text>
        <rect x={hx} y="925" width={Math.max(2, HW * HAIR_RATIO) * hair} height="34" rx="3" fill={AMBER} /><text x={hx} y="995" fontSize="30" fill={AMBER}>the mirror error, {ERROR_UM.toFixed(1)} µm: about 1/50</text>
      </g>
    </svg>
  );
};
