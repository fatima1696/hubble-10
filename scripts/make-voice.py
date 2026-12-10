#!/usr/bin/env python3
"""Make the narration, one clip per line, so the line timings come from the REAL audio.

  python3 scripts/make-voice.py --engine auto          # edge-tts neural voice; falls back to espeak-ng if it fails
Writes public/voice.mp3 and updates sentenceTimes / durationSec in src/data/hubble.json. Then run `npm run cues`.
Delivery (rate, pitch, pause after each line) is in scripts/voice-config.json (see voice-direction.md).
Engines: edge (pip install edge-tts, needs internet), espeak (apt install espeak-ng, robotic fallback), tone (test only: beeps).
"""
import argparse, asyncio, json, os, subprocess, sys, tempfile

ap = argparse.ArgumentParser()
ap.add_argument('--engine', default='auto', choices=['auto', 'edge', 'espeak', 'tone'])
ap.add_argument('--data', default='src/data/hubble.json')
ap.add_argument('--script', default='script.txt')
ap.add_argument('--config', default='scripts/voice-config.json')
ap.add_argument('--out', default='public/voice.mp3')
ap.add_argument('--work', default=None)
ap.add_argument('--tone-sec-per-word', type=float, default=0.36)
a = ap.parse_args()

def run(cmd): subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], check=True, capture_output=True, text=True).stdout
    return float(out.strip())
def to_wav(src, dst): run(['ffmpeg', '-y', '-i', src, '-ar', '24000', '-ac', '1', dst])
def silence(sec, dst): run(['ffmpeg', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', f'{sec:.3f}', dst])

cfg = json.load(open(a.config))
lines = [s.strip() for s in open(a.script, encoding='utf-8').read().split('\n') if s.strip()]
work = a.work or tempfile.mkdtemp(prefix='voice-')
os.makedirs(work, exist_ok=True)
style = lambda i: {**cfg['defaults'], **(cfg['lines'][i] if i < len(cfg['lines']) else {})}

def edge(i, text, dst):
    import edge_tts                                   # pip install edge-tts
    s = style(i)
    async def go():
        c = edge_tts.Communicate(text, cfg['edgeVoice'], rate=f"{s['rate']:+d}%", pitch=f"{s['pitch']:+d}Hz", volume='+0%')
        await c.save(dst)
    for attempt in range(3):
        try: asyncio.run(go()); return
        except Exception as e:
            if attempt == 2: raise
            print(f'  edge-tts retry for line {i + 1}: {e}', file=sys.stderr)
def espeak(i, text, dst):
    s = style(i)
    run(['espeak-ng', '-v', cfg['espeakVoice'], '-s', str(int(165 * (1 + s['rate'] / 100))), '-p', str(max(0, min(99, 40 + 2 * s['pitch']))), '-w', dst, text])
def tone(i, text, dst):
    d = max(0.4, len(text.split()) * a.tone_sec_per_word)
    run(['ffmpeg', '-y', '-f', 'lavfi', '-i', f'sine=frequency={200 + 10 * (i % 7)}:duration={d:.3f}', '-af', 'volume=0.2', dst])

def synth(engine):
    for i, text in enumerate(lines):
        raw = os.path.join(work, f'raw_{i:02d}' + ('.wav' if engine in ('espeak', 'tone') else '.mp3'))
        {'edge': edge, 'espeak': espeak, 'tone': tone}[engine](i, text, raw)
        to_wav(raw, os.path.join(work, f'clip_{i:02d}.wav'))

used = a.engine
if a.engine == 'auto':
    try: synth('edge'); used = 'edge'
    except Exception as e:
        print(f'WARNING: edge-tts failed ({e}); using the robotic espeak-ng fallback voice', file=sys.stderr)
        synth('espeak'); used = 'espeak'
else: synth(a.engine)

# timeline: lead-in silence, then each clip followed by its pause
parts, times, cur = [], [], cfg['leadIn']
sil = os.path.join(work, 'lead.wav'); silence(cfg['leadIn'], sil); parts.append(sil)
for i in range(len(lines)):
    clip = os.path.join(work, f'clip_{i:02d}.wav'); d = duration(clip)
    times.append(round(cur, 2)); parts.append(clip); cur += d
    pa = cfg['tail'] if i == len(lines) - 1 else style(i)['pauseAfter']       # after the last line comes the tail
    p = os.path.join(work, f'pause_{i:02d}.wav'); silence(pa, p); parts.append(p); cur += pa
end = round(cur, 2)
times.append(end)
lst = os.path.join(work, 'list.txt'); open(lst, 'w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in parts))
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ar', '44100', '-b:a', '128k', a.out])

data = json.load(open(a.data)); data['sentenceTimes'] = times; data['durationSec'] = end; data['meta']['voiceFile'] = 'voice.mp3'
json.dump(data, open(a.data, 'w'), indent=2)
print(f'narration: engine={used}, {len(lines)} lines, {end:.1f} s, written to {a.out}; line times updated in {a.data}')
if used == 'espeak': print('NOTE: this is the robotic fallback voice. Re-run when edge-tts works, or supply your own public/voice.mp3.')
