import React from 'react';
import { ramp, overshoot } from '../lib/motion';
import { lensShiftMm, LENS_OFFSET_MM } from '../lib/optics';

const PX_MM = 60, X0 = 80, Y0 = 520, W = 560, H = 430, TOP = 150;
// The magnifier card: a true-scale close-up (1 mm = 60 px) of the field lens in its mount, 1.3 mm lower than it should be.
export const LensInset: React.FC<{ t: number; showAt: number; moveAt: number }> = ({ t, showAt, moveAt }) => {
  const a = overshoot(t, showAt, 0.5), shift = lensShiftMm(t, moveAt), nominalY = Y0 + TOP, lensY = nominalY + shift * PX_MM, red = '#ff4d4d';
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0, opacity: Math.min(1, a), transform: `scale(${0.85 + 0.15 * Math.min(1, a)})`, transformOrigin: '360px 735px' }} fontFamily="Jost, Inter, sans-serif">
      <rect x={X0} y={Y0} width={W} height={H} rx="26" fill="#0d1428" stroke="#14213d" strokeWidth="8" />
      {[[X0, Y0, 1, 1], [X0 + W, Y0, -1, 1], [X0, Y0 + H, 1, -1], [X0 + W, Y0 + H, -1, -1]].map((c, i) => (<path key={i} d={`M${c[0]} ${c[1] + 40 * c[3]} L${c[0]} ${c[1]} L${c[0] + 40 * c[2]} ${c[1]}`} fill="none" stroke={red} strokeWidth="8" strokeLinecap="round" />))}
      <rect x={X0 + 110} y={Y0 + 50} width={W - 220} height={60} rx="10" fill="#8a9bb8" stroke="#14213d" strokeWidth="5" /><text x={X0 + W / 2} y={Y0 + 90} textAnchor="middle" fontSize="26" fontWeight="700" fill="#14213d">lower mirror of the test tool</text>
      <rect x={X0 + 140} y={nominalY - 8} width={W - 280} height="70" rx="30" fill="none" stroke="#9fd6ff" strokeWidth="4" strokeDasharray="10 8" /><text x={X0 + W - 130} y={nominalY - 16} textAnchor="end" fontSize="24" fill="#9fd6ff">where it should be</text>
      <rect x={X0 + 140} y={lensY - 8} width={W - 280} height="70" rx="30" fill="#ffd166" stroke="#14213d" strokeWidth="6" opacity="0.95" />
      <line x1={X0 + W / 2} x2={X0 + W / 2} y1={Y0 + 110} y2={Y0 + H - 20} stroke={red} strokeWidth="6" opacity="0.9" />
      {[0, 1, 2].map((k) => (<g key={k}><line x1={X0 + 36} x2={X0 + 36 + (k === 0 || k === 1 ? 26 : 16)} y1={nominalY - 8 + k * PX_MM} y2={nominalY - 8 + k * PX_MM} stroke="#fff6c8" strokeWidth="4" /><text x={X0 + 28} y={nominalY - 8 + k * PX_MM + 8} textAnchor="end" fontSize="22" fill="#fff6c8">{k}</text></g>))}
      <g opacity={ramp(t, moveAt + 0.4, moveAt + 0.9)}>
        <line x1={X0 + W - 70} x2={X0 + W - 70} y1={nominalY - 8} y2={lensY - 8} stroke="#ffffff" strokeWidth="5" /><line x1={X0 + W - 86} x2={X0 + W - 54} y1={nominalY - 8} y2={nominalY - 8} stroke="#ffffff" strokeWidth="5" /><line x1={X0 + W - 86} x2={X0 + W - 54} y1={lensY - 8} y2={lensY - 8} stroke="#ffffff" strokeWidth="5" />
        <text x={X0 + W - 90} y={Y0 + H - 36} textAnchor="end" fontSize="58" fontWeight="800" fill="#ffffff" stroke="#14213d" strokeWidth="9" paintOrder="stroke">{LENS_OFFSET_MM} mm</text>
      </g>
      <text x={X0 + 30} y={Y0 + H - 30} fontSize="22" fill="#9fb0c8">mm scale, true size</text>
    </svg>
  );
};
