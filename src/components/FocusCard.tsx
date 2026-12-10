import React from 'react';
import { RX } from '../lib/prescription';
import { ramp, overshoot } from '../lib/motion';
import { HEIGHTS, rayLine } from '../lib/focus';
import { rayPairTime } from '../events/hubbleEvents';

const LAT = 130, LON = 5.5, Z0 = RX.zFocus - 0.02, Z1 = RX.zFocus + 0.07, CX = 360, YT = 330;           // px per mm sideways, px per mm along the beam
const py = (z: number) => YT + (z - Z0) * 1000 * LON;
export const FocusCard: React.FC<{ t: number; start: number; stride: number; corr?: number; opacity?: number; title?: string }> = ({ t, start, stride, corr = 0, opacity = 1, title = 'Light from the mirror, last 9 cm before the focus' }) => {
  const last = rayLine(HEIGHTS.length - 1, corr), crossMm = (last.zCross - RX.zFocus) * 1000;
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0, opacity }} fontFamily="Jost, Inter, sans-serif">
      <rect x="120" y="190" width="480" height="780" rx="14" fill="#04070d" stroke="#2a3a55" strokeWidth="3" opacity="0.92" />
      <text x="360" y="245" textAnchor="middle" fontSize="30" fontWeight="700" fill="#e8fbff">{title}</text>
      {HEIGHTS.map((_, j) => [-1, 1].map((sg) => { const r = rayLine(j, corr), a = ramp(t, rayPairTime(j, start, stride) - 0.2, rayPairTime(j, start, stride)); return a > 0 ? (<line key={`${j}${sg}`} x1={CX + sg * r.y(Z0) * 1000 * LAT} y1={py(Z0)} x2={CX + sg * r.y(Z1) * 1000 * LAT} y2={py(Z1)} stroke="#6fe8ff" strokeWidth="2.5" opacity={a * 0.9} />) : null; }))}
      <line x1="130" x2="590" y1={py(RX.zFocus)} y2={py(RX.zFocus)} stroke="#7dffb0" strokeDasharray="8 8" strokeWidth="2" /><text x="136" y={py(RX.zFocus) - 8} fontSize="24" fill="#7dffb0">focus planned here</text>
      <g opacity={ramp(t, start + 1.6, start + 2.4)}>
        <line x1="130" x2="590" y1={py(last.zCross)} y2={py(last.zCross)} stroke="#ffb84d" strokeDasharray="4 6" strokeWidth="2" />
        <text x="136" y={py(last.zCross) + 28} fontSize="24" fill="#ffb84d">{Math.abs(crossMm) < 3 ? 'edge rays now cross here too' : `edge rays cross ${crossMm.toFixed(0)} mm further on`}</text>
      </g>
      <g stroke="#cfd8ee" strokeWidth="3" fill="#cfd8ee"><line x1="150" x2={150 + LAT} y1="930" y2="930" /><text x={150 + LAT + 12} y="938" fontSize="24" stroke="none">1 mm sideways</text><line x1="570" x2="570" y1="560" y2={560 + 20 * LON} /><text x="560" y={560 + 20 * LON + 28} fontSize="24" stroke="none" textAnchor="end">20 mm along</text></g>
      <text x="360" y="965" textAnchor="middle" fontSize="22" fill="#8fa6c8" opacity={overshoot(t, start, 0.4)}>stretched {(LAT / LON).toFixed(0)}× sideways so the difference can be seen</text>
    </svg>
  );
};
