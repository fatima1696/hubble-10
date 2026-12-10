import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { overshoot, ramp } from '../lib/motion';
import { curveAt } from '../lib/timing';
import { chunkSentence } from '../lib/captions';
import { rand } from '../lib/rng';
import type { Key, VideoData } from '../lib/types';

export const Backdrop: React.FC<{ css: string }> = ({ css }) => <AbsoluteFill style={{ background: css }} />;
export const GridBg: React.FC<{ color: string; size?: number }> = ({ color, size = 48 }) => (
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`, backgroundSize: `${size}px ${size}px`, pointerEvents: 'none' }} />
);
export const Vignette: React.FC = () => (<AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none' }} />);
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{ pointerEvents: 'none' }}>{Array.from({ length: 140 }, (_, i) => (
    <div key={i} style={{ position: 'absolute', left: `${rand(`g${f}-${i}-x`) * 100}%`, top: `${rand(`g${f}-${i}-y`) * 100}%`, width: 2, height: 2, background: 'rgba(255,255,255,0.09)' }} />))}</AbsoluteFill>);
};
export const Flash: React.FC<{ at: number; t: number; strength?: number }> = ({ at, t, strength = 0.85 }) => {
  const k = (t - at) / 0.1;
  return k < 0 || k > 1 ? null : <AbsoluteFill style={{ background: '#fff', opacity: (1 - k) * strength, pointerEvents: 'none' }} />;
};
export const Pill: React.FC<{ text: string; local: number; dur: number; x: number; y: number }> = ({ text, local, dur, x, y }) => {
  const sc = overshoot(local, 0, 0.35) * (1 - ramp(local, dur - 0.25, dur));
  return (<div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%,-50%) scale(${sc}) rotate(${-2 * (1 - Math.min(1, sc))}deg)`, padding: '12px 30px', borderRadius: 999, background: '#fffdf4', color: '#14213d', border: '6px solid #14213d', boxShadow: '0 8px 0 rgba(20,33,61,0.7)', fontFamily: 'Jost, Inter, sans-serif', fontWeight: 800, fontSize: 40, whiteSpace: 'nowrap' }}>{text}</div>);
};
// big bouncy title: each word pops up in turn
export const KineticText: React.FC<{ text: string; local: number; dur: number; y: number }> = ({ text, local, dur, y }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, textAlign: 'center', transform: 'translateY(-50%)', opacity: 1 - ramp(local, dur - 0.3, dur) }}>
    {text.split(' ').map((w, i) => { const k = overshoot(local, i * 0.14, 0.5); return (<span key={i} style={{ display: 'inline-block', margin: '0 12px', transform: `translateY(${(1 - k) * 60}px) scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 1.5), fontFamily: 'Anton, Impact, sans-serif', fontSize: 92, color: '#ffd166', WebkitTextStroke: '8px #14213d', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(20,33,61,0.7)' }}>{w}</span>); })}
  </div>
);
// toy-miniature finish: the top and bottom of the frame are softly blurred, like a tilt-shift lens
export const TiltShift: React.FC = () => (<>
  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '20%', backdropFilter: 'blur(5px)', WebkitBackdropFilter: 'blur(5px)', maskImage: 'linear-gradient(#000, transparent)', WebkitMaskImage: 'linear-gradient(#000, transparent)', pointerEvents: 'none' }} />
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '24%', backdropFilter: 'blur(5px)', WebkitBackdropFilter: 'blur(5px)', maskImage: 'linear-gradient(transparent, #000)', WebkitMaskImage: 'linear-gradient(transparent, #000)', pointerEvents: 'none' }} />
</>);
export const LightSweep: React.FC<{ at: number; t: number }> = ({ at, t }) => {
  const k = (t - at) / 0.7; if (k < 0 || k > 1) return null;
  return <div style={{ position: 'absolute', top: '-10%', bottom: '-10%', left: `${-30 + 150 * k}%`, width: '26%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)', transform: 'skewX(-18deg)', pointerEvents: 'none' }} />;
};
// rounded toy panel behind the flat diagrams
export const Card: React.FC = () => (<div style={{ position: 'absolute', left: 36, right: 36, top: 110, bottom: 140, borderRadius: 44, border: '6px solid #14213d', background: 'rgba(255,255,255,0.06)', boxShadow: '0 12px 0 rgba(0,0,0,0.35)', pointerEvents: 'none' }} />);
export const Captions: React.FC<{ data: VideoData; t: number }> = ({ data, t }) => {
  const c = data.sentences.flatMap((s, i) => chunkSentence(s, data.sentenceTimes[i], data.sentenceTimes[i + 1])).find((x) => t >= x.from && t < x.to);
  if (!c) return null;
  const s = 1 + 0.08 * (1 - Math.min(1, (t - c.from) / 0.2)) * overshoot(t, c.from, 0.2);
  return (<div style={{ position: 'absolute', left: 0, right: 0, bottom: '9%', textAlign: 'center', padding: '0 60px' }}>
    <span style={{ display: 'inline-block', transform: `scale(${s})`, fontFamily: 'Jost, Inter, sans-serif', fontWeight: 800, fontSize: 62, color: '#ffffff', WebkitTextStroke: '9px #14213d', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(20,33,61,0.75)' }}>{c.text}</span></div>);
};

// Sound: narration (voice.mp3), bed (ducks at hero moments), four phenomenon beds that follow curves (rocket roar, polisher, spacecraft hum, suit radio), then all cues.
const duck = (t: number, heroes: number[]) => 1 - 0.7 * Math.max(0, ...heroes.map((h) => Math.max(0, 1 - Math.abs(t - h) / 0.7)));
export const SoundTrack: React.FC<{ data: VideoData; curves: Record<string, Key[]>; heroes: number[] }> = ({ data, curves, heroes }) => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      {data.meta.voiceFile && <Audio src={staticFile(data.meta.voiceFile)} />}
      <Audio src={staticFile(data.meta.bedFile)} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.07 * duck(f / fps, heroes) * Math.min(1, (durationInFrames - f) / fps)} />
      <Audio src={staticFile('sfx/roar.wav')} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.12 * curveAt(curves.roar, f / fps)} />
      <Audio src={staticFile('sfx/polish_whirr.wav')} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.08 * curveAt(curves.polish, f / fps)} />
      <Audio src={staticFile('sfx/craft_hum.wav')} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.07 * curveAt(curves.craft, f / fps)} />
      <Audio src={staticFile('sfx/radio_hiss.wav')} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.06 * curveAt(curves.radio, f / fps)} />
      {(data.sfx ?? []).map((c, i) => (
        <Sequence key={i} from={Math.round(c.at * fps)} durationInFrames={Math.round(2 * fps)}><Audio src={staticFile(c.file)} volume={c.vol} playbackRate={c.rate ?? 1} /></Sequence>))}
    </>
  );
};
