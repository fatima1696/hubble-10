import React from 'react';
import { PSF, ARCSEC_PX, R_MAX_ARCSEC, gradientStops, starField, galaxy } from '../lib/stars';
import { clamp01 } from '../lib/motion';

const CLASSES = [1, 6, 40, 300], R_PX = R_MAX_ARCSEC * ARCSEC_PX;
export const PsfDefs: React.FC = () => (
  <defs>
    {(['ideal', 'built'] as const).flatMap((p) => CLASSES.map((B) => (
      <radialGradient key={`${p}${B}`} id={`g-${p}-${B}`}>{gradientStops(PSF[p], B).map((s, i) => (<stop key={i} offset={s.offset} stopColor="#fff7e0" stopOpacity={s.opacity} />))}</radialGradient>
    )))}
  </defs>
);
// One star drawn from the CALCULATED profile. mix 1 = as built (core + wide halo), 0 = as designed or corrected (tight core).
export const PsfStar: React.FC<{ cx: number; cy: number; B: number; mix: number; k?: number }> = ({ cx, cy, B, mix, k = 1 }) => (
  <g>
    {mix > 0.001 && <circle cx={cx} cy={cy} r={R_PX * k} fill={`url(#g-built-${B})`} opacity={mix} />}
    {mix < 0.999 && <circle cx={cx} cy={cy} r={R_PX * k} fill={`url(#g-ideal-${B})`} opacity={1 - mix} />}
  </g>
);
const W = 600, H = 760, X0 = 60, Y0 = 250, STARS = starField('sky', 14), GAL = galaxy(400), NEB = [{ x: 0.3, y: 0.35, r: 190 }, { x: 0.72, y: 0.6, r: 220 }, { x: 0.45, y: 0.82, r: 150 }];     // soft blue gas clouds (decoration); the four-point spikes are real Hubble diffraction
// A photo of the sky: every star is the calculated point-spread function. `scan` reveals it line by line (data arriving).
export const StarImage: React.FC<{ blur: number; scan: number; galaxyOn?: number; label: string; ring?: number }> = ({ blur, scan, galaxyOn = 0, label, ring = 0 }) => (
  <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
    <PsfDefs />
    <defs><radialGradient id="neb"><stop offset="0" stopColor="#4f9bff" stopOpacity="0.55" /><stop offset="1" stopColor="#4f9bff" stopOpacity="0" /></radialGradient><clipPath id="reveal"><rect x={X0} y={Y0} width={W} height={H * clamp01(scan)} /></clipPath></defs>
    <rect x={X0 - 26} y={Y0 - 26} width={W + 52} height={H + 70} rx="34" fill="#3b4f8f" stroke="#14213d" strokeWidth="8" /><rect x={X0 - 8} y={Y0 - 8} width={W + 16} height={H + 16} rx="14" fill="#0a0d16" stroke="#14213d" strokeWidth="6" /><circle cx={X0 + W - 20} cy={Y0 + H + 30} r="8" fill="#7dffb0" stroke="#14213d" strokeWidth="3" />
    <text x={X0} y={Y0 - 48} fontSize="36" fontWeight="800" fill="#ffffff" stroke="#14213d" strokeWidth="7" paintOrder="stroke" letterSpacing="3">{label}</text>
    <g clipPath="url(#reveal)">
      <rect x={X0} y={Y0} width={W} height={H} fill="#03050b" />
      <svg x={X0} y={Y0} width={W} height={H} viewBox={`0 0 ${W} ${H}`} overflow="hidden">
        {NEB.map((n, i) => (<circle key={`n${i}`} cx={n.x * W} cy={n.y * H} r={n.r} fill="url(#neb)" opacity={0.55 * (1 - blur)} />))}
        {STARS.map((s, i) => (<PsfStar key={i} cx={s.x * W} cy={s.y * H} B={s.B} mix={blur} />))}
        {STARS.filter((s) => s.B >= 40).map((s, i) => (<g key={`sp${i}`} stroke="#ffffff" strokeWidth="2" opacity={0.85 * (1 - blur)}><line x1={s.x * W - s.B * 0.45} x2={s.x * W + s.B * 0.45} y1={s.y * H} y2={s.y * H} /><line x1={s.x * W} x2={s.x * W} y1={s.y * H - s.B * 0.45} y2={s.y * H + s.B * 0.45} /></g>))}
        {galaxyOn > 0 && GAL.map((p, i) => (<circle key={i} cx={W / 2 + p.x * 230} cy={H / 2 + p.y * 230} r={1.3 + blur * 6} fill={p.b > 0.6 ? '#bcd0ff' : '#ffd9a0'} opacity={galaxyOn * p.b * (0.9 - 0.5 * blur)} />))}
        {galaxyOn > 0 && <ellipse cx={W / 2} cy={H / 2} rx={30 + blur * 40} ry={22 + blur * 30} fill="#fff4d6" opacity={galaxyOn * 0.5} />}
      </svg>
    </g>
    {scan > 0 && scan < 1 && <line x1={X0} x2={X0 + W} y1={Y0 + H * scan} y2={Y0 + H * scan} stroke="#7dffb0" strokeWidth="3" opacity="0.8" />}
    {ring > 0 && <circle cx={X0 + STARS[3].x * W} cy={Y0 + STARS[3].y * H} r={26 + 30 * ring} fill="none" stroke="#ff6b6b" strokeWidth="4" opacity={1 - ring} />}
    <g><line x1={X0} x2={X0 + ARCSEC_PX} y1={Y0 + H + 40} y2={Y0 + H + 40} stroke="#cfd8ee" strokeWidth="4" /><text x={X0 + ARCSEC_PX + 12} y={Y0 + H + 49} fontSize="28" fill="#cfd8ee">1 arcsecond</text></g>
  </svg>
);
