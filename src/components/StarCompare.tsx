import React from 'react';
import { PsfDefs, PsfStar } from './StarImage';
import { PSF, ARCSEC_PX } from '../lib/stars';
import { overshoot } from '../lib/motion';

// The same bright star as designed (left) and as built (right), from the calculated profile, with the real energy fractions.
export const StarCompare: React.FC<{ t: number; start: number; opacity: number }> = ({ t, start, opacity }) => {
  const s = overshoot(t, start, 0.5), panel = (cx: number, mix: number, label: string, ee: number) => (
    <g>
      <rect x={cx - 160} y="420" width="320" height="320" rx="8" fill="#03050b" stroke="#3a4560" strokeWidth="3" />
      <svg x={cx - 160} y="420" width="320" height="320" viewBox="0 0 320 320" overflow="hidden"><PsfStar cx={160} cy={160} B={300} mix={mix} /></svg>
      <text x={cx} y="395" textAnchor="middle" fontSize="34" fontWeight="700" fill="#e8fbff">{label}</text>
      <text x={cx} y="790" textAnchor="middle" fontSize="30" fill="#ffe9a8">{Math.round(ee * 100)}% of the light</text><text x={cx} y="826" textAnchor="middle" fontSize="26" fill="#9fb0d0">inside 0.1 arcsecond</text>
    </g>
  );
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0, opacity: opacity * Math.min(1, s) }} fontFamily="Jost, Inter, sans-serif">
      <PsfDefs />{panel(190, 0, 'as designed', PSF.eeAt01.ideal)}{panel(530, 1, 'as built', PSF.eeAt01.built)}
      <g><line x1="190" x2={190 + ARCSEC_PX} y1="885" y2="885" stroke="#cfd8ee" strokeWidth="4" /><text x={190 + ARCSEC_PX + 12} y="894" fontSize="26" fill="#cfd8ee">1 arcsecond</text></g>
      <text x="360" y="960" textAnchor="middle" fontSize="22" fill="#8fa6c8">calculated from the published prescription, 486 nm</text>
    </svg>
  );
};
