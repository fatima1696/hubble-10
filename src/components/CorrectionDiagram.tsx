import React from 'react';
import { ramp, lerp } from '../lib/motion';
import { PsfDefs, PsfStar } from './StarImage';

const INK = '#e8fbff';
// "a pair of glasses": the glasses slide over a star drawn from the calculated halo profile, and it sharpens.
export const GlassesStar: React.FC<{ t: number; glassesAt: number; opacity: number }> = ({ t, glassesAt, opacity }) => {
  const g = ramp(t, glassesAt - 0.8, glassesAt), mix = 1 - ramp(t, glassesAt, glassesAt + 0.6);
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0, opacity }} fontFamily="Jost, Inter, sans-serif">
      <PsfDefs /><PsfStar cx={360} cy={560} B={300} mix={mix} k={1.5} />
      <g transform={`translate(${lerp(560, 0, g)} 0)`} opacity={g} stroke="#14213d" strokeWidth="4" paintOrder="stroke">
        <circle cx="285" cy="560" r="68" fill="rgba(160,230,255,0.25)" stroke={INK} strokeWidth="12" /><circle cx="435" cy="560" r="68" fill="rgba(160,230,255,0.25)" stroke={INK} strokeWidth="12" />
        <path d="M353 552 Q360 540 367 552" fill="none" stroke={INK} strokeWidth="12" /><line x1="217" y1="552" x2="150" y2="530" stroke={INK} strokeWidth="12" /><line x1="503" y1="552" x2="570" y2="530" stroke={INK} strokeWidth="12" />
      </g>
      <text x="360" y="790" textAnchor="middle" fontSize="46" fontWeight="800" fill="#ffffff" stroke="#14213d" strokeWidth="9" paintOrder="stroke" opacity={ramp(t, glassesAt - 0.4, glassesAt + 0.3)}>a pair of glasses</text>
    </svg>
  );
};
