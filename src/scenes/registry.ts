import type React from 'react';
import type { SceneProps } from '../lib/types';
import { HubbleHook, HubbleLaunch, HubbleMirror, HubbleFirstLight, HubbleProfile, HubbleRig, HubbleRays, HubbleOrbitFar, HubbleCorrection, HubbleServicing, HubbleResults, HubbleTimeline, HubbleClosing } from './HubbleScenes';
export const registry: Record<string, React.FC<SceneProps>> = { HubbleHook, HubbleLaunch, HubbleMirror, HubbleFirstLight, HubbleProfile, HubbleRig, HubbleRays, HubbleOrbitFar, HubbleCorrection, HubbleServicing, HubbleResults, HubbleTimeline, HubbleClosing };
