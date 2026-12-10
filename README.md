# Hubble's 1.3 mm mistake: animated 3D version (Remotion + Three.js), 720x1280, about 110 s

**Look:** the skill's *diorama* family: toy-like 3D with bright flat colours, 4-step toon shading, thick dark outlines, glow sprites, tilt-shift blur and chunky UI. **Nothing is photoreal** (`npm test` fails if any 3D file uses a PBR material).
**Sound:** a narrated voice (one synthesised clip per line, or your own recording) **plus** sound effects (narrative + phenomenon) and a music bed.
**Science:** the ray trace, mirror error, star halos and the 1.3 mm lens offset are calculated from the published prescription (see "Accuracy").

## Scenes (13) and the reference images they come from
| # | Lines | Scene | Look |
|---|---|---|---|
| 1 | 1 | Hubble in orbit | toy Hubble (crinkled foil, gold frames, solar cells, antenna dish), cartoon Earth, sun glare *(your Hubble-in-orbit image)* |
| 2 | 2 | Shuttle launch | cartoon stack, tower, flames, smoke puffs *(your launch image)* |
| 3 | 3-5 | Mirror on its ring stand | 2.4 m mirror with 0.6 m hole, person for scale, polisher arm |
| 4 | 6-8 | First images | toy monitor; calculated halos |
| 5 | 9-11 | Measured error, hair | flat diagram, 2.2 um vs 100 um hair to scale |
| 6 | 12-14 | Test hangar | truss cage, three lenses, red laser, ring-mounted mirror, 1.3 mm magnifier card *(your hangar image)* |
| 7 | 15-17 | Ray trace | neon rays through both mirrors, last 9 cm before the focus, star as built *(your ray image)* |
| 8 | 18-19 | Far orbit | real altitude ratio and 28.5 degree tilt, "enlarged, not to scale" |
| 9 | 20-21 | Glasses, then COSTAR | glasses on a blurry star; the box with three gold mirror arms bringing beams to one point *(your COSTAR image)* |
| 10 | 22-24 | Shuttle bay | upright Hubble, astronaut on the arm carrying the box, open aft door *(your astronaut image)* |
| 11 | 25-27 | Sharp sky, galaxy | star monitor with four-point diffraction spikes (*your star-cluster image*), then a spiral galaxy with companion *(your galaxy image)* |
| 12 | 28 | Three decades | flat timeline |
| 13 | 29 | Back to orbit | camera returns to the first frame |

## Narration
`python3 scripts/make-voice.py --engine auto` (also `npm run voice`) makes one clip per line with **edge-tts** (neural voice `en-GB-RyanNeural`; delivery per line in `scripts/voice-config.json`: rate, pitch, pause; see `voice-direction.md`), falls back to **espeak-ng** (robotic) if the neural voice fails, joins them into `public/voice.mp3`, and writes the exact line times into `src/data/hubble.json`. The scenes follow those times.
To use your own voice instead: put the recording at `public/voice.mp3`, add `whisper.json` (Whisper word timestamps), and run `npm run retime`.

## Sound effects
Narrative: arrive thud, whoosh, pop, chime, riser, sparkle, swish. Phenomenon (the sound of the thing itself; space is silent so these sonify machinery and instruments): rocket ignition, roar and rumble; polisher whirr and rub; measuring beeps; ray ticks; data blips; ratchet clicks; thruster puffs; focus-lock chirp; spacecraft hum; suit radio. Each fires from the same state that draws the picture. All files in `public/sfx` are synthesised PLACEHOLDERS: replace them and listen.

## Render on GitHub
Put the project in a repo, push to `main`. Actions > "Render Hubble video" > Run workflow (tick *preview_only* for 5 s first). The mp4 is under Artifacts (`hubble-video`); the generated narration is saved as `hubble-narration-and-data`.

## Accuracy (from published data; see `npm test`)
Edge error 2.235 um (published 2.2); wavefront 0.42 wave rms (about 0.4); 17.0% of the light inside 0.1" (STScI 15-18%); edge rays cross the axis about 40 mm beyond the focus (computed); field lens 1.3 mm (Allen report); Hubble 13.2 x 4.2 m, arrays 2.45 x 7.56 m; orbit ring at the real altitude ratio and 28.5 degrees. Sources: NASA (mirror flaw, optics, STS-61), Allen Report TM-103443, arXiv:1203.0002, COMSOL HST model, STScI FOC/WFPC2 handbooks, Physics Today (null corrector), ESA fact sheet.
**Stylised on purpose (not claims):** the toy look itself; Earth (procedural, not real geography); Hubble and COSTAR detail; the hangar and shuttle; the galaxy and nebula; the test cage is compressed in height ("not to scale" label); the COSTAR beams are schematic (the accurate corrected rays are in the focus card).

## Run locally
    npm install
    npm run sfx && npm run voice      # sounds, narration (needs internet for the neural voice), line times, cues
    npm test                          # numbers, sound layers, animated look, variety
    npm run dev                       # Remotion Studio
    npm run test-render               # frames 0-150, then npm run render
