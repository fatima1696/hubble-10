# Voice direction: dramatic documentary narration

Give this file to the voice actor or TTS together with `script.txt`. Deliver ONE file: `public/voice.mp3`.

**Overall:** a detective story told low and close. Quiet confidence at the start, rising dread at the blurry halos, careful forensic calm while the cause is traced, then a lift of hope through the fix, ending warm and quietly proud. Not a flat read, not a shout.
**Pace:** about 2.4 to 2.6 words per second. Slow on the numbers, quicker through the astronaut lines, slowest on lines 8 and 29.
**Pauses:** about 0.45 s between lines. Hold an extra half-second of silence BEFORE the two hero moments (marked ◆) so the sound can land.

| # | Line | Direction |
|---|---|---|
| 1 | Hubble's first images were blurry because of a mistake thinner than a hair. | A teaser. Stress **blurry**, then slow on **thinner than a hair**. |
| 2 | It launched in 1990. | Plain, crisp. |
| 3 | Its main mirror is 2.4 meters wide. | Awe. Stress **2.4**. |
| 4 | It was polished more smoothly than almost any mirror before it. | Admiring, slow on **smoothly**. |
| 5 | Engineers expected the sharpest pictures ever taken of space. | Rising hope. Stress **sharpest**. |
| 6 | The first images arrived. | Short. A held breath after it. |
| 7 | Every star was surrounded by a soft, blurry halo. | Dropping, uneasy. Stress **blurry halo**. |
| 8 | Something was wrong with the mirror. | Slowest line. Low and grave. |
| 9 | Investigators measured the problem. | Cool, procedural. |
| 10 | The edge of the mirror was too flat by about two micrometers. | Precise. Stress **edge**, **two micrometers**. |
| 11 | That is roughly one fiftieth of the width of a human hair. | Disbelief. Stress **one fiftieth**. |
| 12 | The mirror was polished perfectly, but to the wrong shape. | Bitter irony on **perfectly**, then **wrong shape**. |
| 13 | The cause was a measuring tool used during the polishing. | Revealing. Stress **measuring tool**. |
| 14 | One small part inside it was placed about one millimeter out of position. | ◆ Pause before **one millimeter**. Quiet and incredulous. |
| 15 | So the tool gave a wrong reading, and the mirror was shaped to match it. | Rueful, rolling: the error carried through. |
| 16 | The light from the mirror no longer came to one sharp point. | Slow, tension on **no longer**. |
| 17 | It spread out slightly, and the images blurred. | Soft, trailing off. |
| 18 | Replacing the mirror in orbit was not possible. | Heavy, flat. A pause after. |
| 19 | So engineers designed a correction instead. | Hope returns. Stress **correction**. |
| 20 | The idea was like giving the telescope a pair of glasses. | Warm, a smile in the voice. Stress **glasses**. |
| 21 | New optics would bend the light in the opposite way to the mirror's error. | Clear teacher voice. Stress **opposite**. |
| 22 | In December 1993, astronauts flew to Hubble. | Epic, rising. Stress **December 1993**. |
| 23 | They worked in space suits for days, installing the new instruments. | Steady, admiring. Stress **for days**. |
| 24 | They placed the corrective optics in front of the telescope's instruments. | Careful, then a release on **instruments**. |
| 25 | The next images came back sharp. | ◆ Pause before **sharp**; a lift of relief. |
| 26 | Stars became small, clear points. | Bright, light. |
| 27 | Distant galaxies showed their detail. | Wonder. Stress **detail**. |
| 28 | Hubble kept working for decades after that. | Warm, steady. Stress **decades**. |
| 29 | The mistake was one millimeter in a measuring tool, and it was fixed in orbit. | Quiet pride; slow on **one millimeter**, then **fixed in orbit**. Let it fade. |

After recording: transcribe with Whisper (word timestamps), save as `whisper.json`, then `npm run retime`.
