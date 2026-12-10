import React from 'react';
import { overshoot, ramp } from '../lib/motion';
import { xOf, sweepYear, yearTicks, Y0, Y1 } from '../lib/timeline';

const INK = '#fff3d6', GOLD = '#ffc94a', DIM = '#8f8465';
export const Timeline: React.FC<{ t: number; len: number }> = ({ t, len }) => {
  const yr = sweepYear(t, len), x = xOf(yr), ticks = yearTicks(len);
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
      <text x="360" y="300" textAnchor="middle" fontSize="44" fontWeight="700" fill={INK}>Hubble at work</text>
      <line x1={xOf(Y0)} y1="640" x2={xOf(Y1)} y2="640" stroke={DIM} strokeWidth="6" />
      <line x1={xOf(1993)} y1="640" x2={x} y2="640" stroke={GOLD} strokeWidth="10" strokeLinecap="round" />
      {[1990, 2000, 2010, 2020, 2030].map((y) => (<g key={y}><line x1={xOf(y)} y1="620" x2={xOf(y)} y2="660" stroke={DIM} strokeWidth="4" /><text x={xOf(y)} y="710" textAnchor="middle" fontSize="30" fill={DIM}>{y}</text></g>))}
      {ticks.map((k) => (t >= k.t ? <circle key={k.year} cx={xOf(k.year)} cy="640" r={10 * Math.min(1, overshoot(t, k.t, 0.3))} fill={INK} /> : null))}
      <g opacity={ramp(t, 0.3, 0.8)}><text x={xOf(1993)} y="570" textAnchor="middle" fontSize="34" fontWeight="800" fill={GOLD}>1993</text><text x={xOf(1993)} y="535" textAnchor="middle" fontSize="26" fill={INK}>the fix</text></g>
      <text x={Math.min(560, x)} y="830" textAnchor="middle" fontSize="64" fontWeight="800" fill={GOLD}>{Math.round(yr)}</text>
      <text x="360" y="920" textAnchor="middle" fontSize="40" fill={INK} opacity={ramp(t, len - 1.5, len - 0.8)}>decades of work</text>
    </svg>
  );
};
