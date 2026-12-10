import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeStage } from '../three/ThreeStage';
import { Hubble } from '../three/HubbleToy';
import { Earth, Stars, SunGlare } from '../three/Sky';
import { LaunchStack, CloudPuffs, stackY } from '../three/Launch';
import { MirrorDish, RingBase, Person, Polisher, DimLine, MIRROR_RC } from '../three/MirrorToy';
import { Hangar } from '../three/Hangar';
import { RayScene } from '../three/RayScene';
import { Costar } from '../three/Costar';
import { Bay } from '../three/Bay';
import { GalaxyToy } from '../three/Galaxy';
import { OCyl, PAL } from '../three/toon';
import { Dust } from '../three/Particles';
import { Backdrop, GridBg, Vignette, Grain, TiltShift, LightSweep, Card } from '../components/Layers';
import { StarImage } from '../components/StarImage';
import { StarCompare } from '../components/StarCompare';
import { FocusCard } from '../components/FocusCard';
import { ProfileDiagram } from '../components/ProfileDiagram';
import { GlassesStar } from '../components/CorrectionDiagram';
import { LensInset } from '../components/LensInset';
import { Timeline } from '../components/Timeline';
import { ramp, idleBob } from '../lib/motion';
import { mark } from '../lib/timing';
import { RX } from '../lib/prescription';
import type { CamKey3D } from '../lib/camera';
import type { SceneParams, SceneProps } from '../lib/types';
import { CAM0, RAY_STRIDE, CORR_STRIDE, raysStart, glassesAt, lockAt, deployAt, lensMoveAt, hookEvents, launchEvents, mirrorEvents, firstlightEvents, profileEvents, rigEvents, raysEvents, orbitfarEvents, correctionEvents, servicingEvents, resultsEvents, timelineEvents, closingEvents } from '../events/hubbleEvents';

const useT = (p: SceneParams) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps - p.lead; };   // negative during the crossfade lead-in
export const events = { hook: hookEvents, launch: launchEvents, mirror: mirrorEvents, firstlight: firstlightEvents, profile: profileEvents, rig: rigEvents, rays: raysEvents, orbitfar: orbitfarEvents, correction: correctionEvents, servicing: servicingEvents, results: resultsEvents, timeline: timelineEvents, closing: closingEvents };
const SUN = '#fff4d8', ORBIT_RATIO = (RX.orbit.earthRadiusKm + RX.orbit.altitudeKm1990) / RX.orbit.earthRadiusKm;     // Hubble's real altitude relative to Earth's radius
const SPACE = 'linear-gradient(#0d2a6e 0%, #3a2088 55%, #151a55 100%)';

// 1. Hubble in orbit, toy style (line 1)
export const HubbleHook: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), L = params.length;
  const keys: CamKey3D[] = [CAM0, { t: L * 0.55, pos: [3.4, 0.9, 4.4], look: [0.6, 0, 0], fov: 30 }, { t: L, pos: [-3, 1.2, 6], look: [0, 0, 0], fov: 32 }];
  return (
    <AbsoluteFill>
      <Backdrop css={SPACE} />
      <ThreeStage keys={keys} t={t} drift={0.12} point={{ pos: [10, 6, 6], color: SUN, intensity: 3 }}>
        <Stars /><SunGlare position={[22, 12, -30]} t={t} /><Earth position={[0, -33, -8]} radius={30} spin={t * 0.02} />
        <Hubble rotation={[0, t * 0.12, 0.05 * Math.sin(t)]} position={[0, idleBob(t, 0.08, 0.5), 0]} />
      </ThreeStage>
      <TiltShift /><Vignette /><LightSweep at={0.3} t={t} />
    </AbsoluteFill>
  );
};

// 2. The shuttle launches (line 2)
export const HubbleLaunch: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), L = params.length;
  const keys: CamKey3D[] = [{ t: 0, pos: [8, 1.6, 13], look: [0, 3, 0], fov: 38 }, { t: L, pos: [7, 5, 12], look: [0, stackY(L) * 0.9, 0], fov: 38 }];
  return (
    <AbsoluteFill>
      <Backdrop css="linear-gradient(#4aa8ff 0%, #bfe6ff 55%, #ffe2b8 100%)" />
      <ThreeStage keys={keys} t={t} drift={0.15} point={{ pos: [0, 0.5, 2], color: '#ffd9a0', intensity: 2 + 4 * ramp(t, 0.2, 0.6) }}>
        <LaunchStack t={Math.max(0, t)} /><CloudPuffs t={t} />
      </ThreeStage>
      <TiltShift /><LightSweep at={0.2} t={t} />
    </AbsoluteFill>
  );
};

// 3. The 2.4 m mirror on its ring stand beside a person; the polisher sweeps it (lines 3-5)
export const HubbleMirror: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3), m3 = mark(params.marks, 3, 7), FY = -1.75;
  const keys: CamKey3D[] = [{ t: 0, pos: [2.8, 1.6, 5.2], look: [0.5, 0, 0], fov: 34 }, { t: m2, pos: [-1.8, 1.4, 3.8], look: [0, 0, 0], fov: 30 }, { t: m3, pos: [0.4, 2.4, 3.2], look: [0, 0, 0], fov: 28 }, { t: params.length, pos: [2.2, 1.0, 4.6], look: [0, 0, 0], fov: 32 }];
  return (
    <AbsoluteFill>
      <Backdrop css="linear-gradient(#ffd9b3 0%, #f4b183 60%, #c9805a 100%)" />
      <ThreeStage keys={keys} t={t} drift={0.1} point={{ pos: [-2 + 4 * ((t * 0.3) % 1), 2.5, 2.5], color: '#fff0d0', intensity: 3 }}>
        <OCyl position={[0, FY - 0.15, 0]} r={5.5} h={0.3} color="#fff1d8" outline={0.05} seg={48} />
        <group rotation={[1.15, 0, 0]}><RingBase /><MirrorDish /><Polisher t={t} /></group>
        <Person position={[MIRROR_RC + 1.6, FY, 0.6]} wave={t * 3} />
        <group position={[0, FY + 0.25, 1.3]}><DimLine w={MIRROR_RC * ramp(t, 0.6, 1.6)} opacity={ramp(t, 0.6, 1.0)} /></group>
        <Dust t={t} color="#fff6d8" count={30} />
      </ThreeStage>
      <TiltShift /><Vignette /><LightSweep at={0.4} t={t} />
    </AbsoluteFill>
  );
};

// 4. The first images arrive on a toy monitor, with halos (lines 6-8)
export const HubbleFirstLight: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3), m3 = mark(params.marks, 3, 6);
  return (<AbsoluteFill><Backdrop css="linear-gradient(#141a4a, #2b1b5e)" /><StarImage blur={ramp(t, m2, m2 + 0.9)} scan={ramp(t, 0.2, m2)} label="FIRST IMAGES, 1990" ring={ramp(t, m3, m3 + 0.8)} /><LightSweep at={m2} t={t} /><Vignette /></AbsoluteFill>);
};

// 5. The measured surface error, then the hair comparison (lines 9-11)
export const HubbleProfile: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3), m3 = mark(params.marks, 3, 6);
  return (<AbsoluteFill><Backdrop css="#0d1b4a" /><GridBg color="rgba(120,160,255,0.10)" size={40} /><Card /><ProfileDiagram t={t} m2={m2} m3={m3} /></AbsoluteFill>);
};

// 6. The test hangar: cage with lenses, red laser, mirror on its ring; then the 1.3 mm magnifier (lines 12-14)
export const HubbleRig: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 4), m3 = mark(params.marks, 3, 9), lm = lensMoveAt(params);
  const keys: CamKey3D[] = [{ t: 0, pos: [0, 3.4, 15], look: [0, 4.2, 0], fov: 38 }, { t: m2, pos: [3.5, 5.0, 8], look: [0, 5.0, 0], fov: 34 }, { t: m3, pos: [1.8, 3.6, 5.2], look: [0, 3.6, 0], fov: 30 }, { t: params.length, pos: [-1.6, 3.6, 5.6], look: [0, 3.8, 0], fov: 30 }];
  return (
    <AbsoluteFill>
      <Backdrop css="linear-gradient(#1d2b52, #0b1226)" />
      <ThreeStage keys={keys} t={t} drift={0.08} ambient={0.75} point={{ pos: [0, 3.2, 3], color: '#ff6a6a', intensity: 2 + 2 * ramp(t, 0.8, 1.4) }}>
        <Hangar t={t} beamOn={ramp(t, 0.8, 1.4)} highlightAt={m3} />
      </ThreeStage>
      <LensInset t={t} showAt={m3 + 0.2} moveAt={lm} />
      <TiltShift /><Vignette />
    </AbsoluteFill>
  );
};

// 7. The real ray trace (neon), the last 9 cm before the focus, then the star as built (lines 15-17)
export const HubbleRays: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 5), m3 = mark(params.marks, 3, 10);
  const keys: CamKey3D[] = [{ t: 0, pos: [0, 2.8, 15.5], look: [0, 2.8, 0], fov: 38 }, { t: params.length, pos: [0, 2.8, 15.5], look: [0, 2.8, 0], fov: 38 }];
  const trace = 1 - 0.75 * ramp(t, m2, m2 + 0.4), cards = ramp(t, m3 - 0.2, m3 + 0.2);
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 40%, #0a2a4a, #02040a)" /><GridBg color="rgba(90,220,255,0.07)" size={60} />
      <AbsoluteFill style={{ opacity: trace * (1 - cards) }}>
        <ThreeStage keys={keys} t={t} lights="glow" drift={0.03} ambient={0.6} key1={0.2} point={{ pos: [0, 3, 6], color: '#6fe8ff', intensity: 1 }}><RayScene t={t} k={RX.primary.kBuilt} start={raysStart} /></ThreeStage>
      </AbsoluteFill>
      <FocusCard t={t} start={m2 + 0.2} stride={RAY_STRIDE} opacity={ramp(t, m2, m2 + 0.4) * (1 - cards)} />
      <StarCompare t={t} start={m3} opacity={cards} />
      <Vignette />
    </AbsoluteFill>
  );
};

// 8. Hubble far above Earth: real altitude ratio and 28.5 degree inclination (lines 18-19)
export const HubbleOrbitFar: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), a = 0.3 + t * 0.35, R = 10, ring = R * ORBIT_RATIO;
  const keys: CamKey3D[] = [{ t: 0, pos: [0, 2, 26], look: [0, -3, 0], fov: 40 }, { t: params.length, pos: [0, 2, 22], look: [0, -3, 0], fov: 40 }];
  return (
    <AbsoluteFill>
      <Backdrop css={SPACE} />
      <ThreeStage keys={keys} t={t} drift={0.1} point={{ pos: [18, 8, 10], color: SUN, intensity: 3 }}>
        <Stars seed="far" /><Earth position={[0, -9, -4]} radius={R} spin={t * 0.03} />
        <group position={[0, -9, -4]} rotation={[1.2, 0, (RX.orbit.inclinationDeg * Math.PI) / 180]}>
          <mesh><torusGeometry args={[ring, 0.03, 6, 160]} /><meshBasicMaterial color="#ffe08a" transparent opacity={0.8} /></mesh>
          <Hubble scale={0.3} position={[ring * Math.cos(a), ring * Math.sin(a), 0]} rotation={[0, 0, a + Math.PI / 2]} />
        </group>
      </ThreeStage>
      <TiltShift /><Vignette />
    </AbsoluteFill>
  );
};

// 9. Glasses on a blurry star, then COSTAR's mirror arms swing out and bring the beams to one point (lines 20-21)
export const HubbleCorrection: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 4), lock = lockAt(params), L = params.length;
  const keys: CamKey3D[] = [{ t: 0, pos: [2.0, 1.8, 9.5], look: [3, 0, 0], fov: 38 }, { t: m2 + 3, pos: [5, 2.2, 8.5], look: [3.6, 0, 0], fov: 36 }, { t: L, pos: [8, 1.5, 9], look: [3.4, 0, 0], fov: 38 }];
  const half1 = 1 - ramp(t, m2 - 0.3, m2), half2 = ramp(t, m2, m2 + 0.3), card = ramp(t, lock + 0.1, lock + 0.5);
  return (
    <AbsoluteFill>
      <Backdrop css="linear-gradient(#0b3b4a, #16245a)" /><GridBg color="rgba(255,255,255,0.05)" size={44} />
      <GlassesStar t={t} glassesAt={glassesAt(params)} opacity={half1} />
      <AbsoluteFill style={{ opacity: half2 * (1 - 0.65 * card) }}>
        <ThreeStage keys={keys} t={t} drift={0.15} point={{ pos: [4, 3, 6], color: '#9ff6ff', intensity: 2 }}>
          <Costar t={t} deploy={deployAt(params)} rayStart={m2 + 0.4} stride={CORR_STRIDE} lockAt={lock} /><Dust t={t} color="#9ff6ff" count={30} />
        </ThreeStage>
      </AbsoluteFill>
      <FocusCard t={t} start={lock - 6} stride={0.01} corr={ramp(t, lock + 0.4, lock + 1.6)} opacity={card} title={t < lock + 1.0 ? 'Light from the mirror, as built' : 'With the corrective optics'} />
      <TiltShift /><Vignette />
    </AbsoluteFill>
  );
};

// 10. Endeavour's payload bay, December 1993: Hubble upright; COSTAR goes in (lines 22-24)
export const HubbleServicing: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 4), m3 = mark(params.marks, 3, 9);
  const keys: CamKey3D[] = [{ t: 0, pos: [8, 4, 9], look: [0, 3, 0], fov: 40 }, { t: m2, pos: [-2.5, 2.4, 5.2], look: [-0.8, 1.7, 0.6], fov: 30 }, { t: m3, pos: [1.2, 2.0, 3.6], look: [0, 1.6, 0.1], fov: 30 }, { t: params.length, pos: [3.5, 2.6, 5.2], look: [0, 1.8, 0], fov: 32 }];
  return (
    <AbsoluteFill>
      <Backdrop css={SPACE} />
      <ThreeStage keys={keys} t={t} drift={0.1} point={{ pos: [4, 6, 5], color: SUN, intensity: 3 }}>
        <Stars seed="sv" /><SunGlare position={[24, 14, -30]} t={t} /><Earth position={[0, -40, -14]} radius={30} spin={t * 0.02} /><Bay t={t} m2={m2} m3={m3} />
      </ThreeStage>
      <TiltShift /><Vignette /><LightSweep at={0.3} t={t} />
    </AbsoluteFill>
  );
};

// 11. The same sky, now sharp (with Hubble's four-point spikes); then a spiral galaxy with detail (lines 25-27)
export const HubbleResults: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 2.5), m3 = mark(params.marks, 3, 5), L = params.length;
  const keys: CamKey3D[] = [{ t: 0, pos: [0, 0, 12], look: [0, 0, 0], fov: 36 }, { t: L, pos: [0.4, 0.2, 9.5], look: [0, 0, 0], fov: 36 }];
  const sky = 1 - ramp(t, m3 - 0.3, m3 + 0.2);
  return (
    <AbsoluteFill>
      <Backdrop css="linear-gradient(#1a0f3d, #05030f)" />
      <AbsoluteFill style={{ opacity: 1 - sky }}><ThreeStage keys={keys} t={t} lights="glow" drift={0.1} point={{ pos: [0, 0, 4], color: '#cfe0ff', intensity: 1 }}><Stars seed="gx" /><GalaxyToy t={t} reveal={ramp(t, m3, m3 + 0.8)} /></ThreeStage></AbsoluteFill>
      <AbsoluteFill style={{ opacity: sky }}><StarImage blur={1 - ramp(t, 0.3, m2 + 1.6)} scan={1} label="AFTER THE FIX, 1993" /></AbsoluteFill>
      <LightSweep at={m2 + 1.6} t={t} /><Vignette />
    </AbsoluteFill>
  );
};

// 12. Three decades (line 28)
export const HubbleTimeline: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params);
  return (<AbsoluteFill><Backdrop css="#1d1608" /><GridBg color="rgba(255,200,80,0.07)" size={40} /><Card /><Timeline t={t} len={params.length} /></AbsoluteFill>);
};

// 13. Back to orbit; the camera returns to the first frame (line 29)
export const HubbleClosing: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params);
  const keys: CamKey3D[] = [{ t: 0, pos: [3.2, 0.8, 4.2], look: [0.6, 0, 0], fov: 30 }, { ...CAM0, t: params.length }];
  return (
    <AbsoluteFill>
      <Backdrop css={SPACE} />
      <ThreeStage keys={keys} t={t} drift={0.08} point={{ pos: [10, 6, 6], color: SUN, intensity: 3 }}>
        <Stars /><SunGlare position={[22, 12, -30]} t={t} /><Earth position={[0, -33, -8]} radius={30} spin={t * 0.02} />
        <Hubble rotation={[0, t * 0.12, 0.05 * Math.sin(t)]} position={[0, idleBob(t, 0.08, 0.5), 0]} />
      </ThreeStage>
      <TiltShift /><Vignette /><Grain />
    </AbsoluteFill>
  );
};
void PAL;
