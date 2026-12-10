"""python3 scripts/make_sfx.py public/sfx
Synthesises every cue the code asks for (3 variants each) plus two looping beds.
ALL OF THESE ARE PLACEHOLDERS. Phenomenon sounds (polish, measure, ray, data, ratchet, thruster, sharp, ignite, rumble, polish_whirr, craft_hum, radio_hiss, roar) should be replaced with real
recordings or licensed samples of the same names before publishing, and every one needs a listen check."""
import sys, wave, os
import numpy as np
SR = 22050
out = sys.argv[1] if len(sys.argv) > 1 else 'public/sfx'
os.makedirs(out, exist_ok=True)

def write(name, x):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(f'{out}/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def tt(d): return np.arange(int(SR * d)) / SR
def env(t, a, d): return np.minimum(t / a, 1) * np.exp(-t / d)
def lp(x, n): return np.convolve(x, np.ones(n) / n, mode='same')
def hp(x, n): return x - lp(x, n)
def noise(rng, d): return rng.standard_normal(int(SR * d))
def sweep(t, f0, f1): return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * t[-1])))
def impulses(rng, d, rate, decay):
    x = np.zeros(int(SR * d)); n = rng.poisson(rate * d)
    for p in rng.integers(0, len(x) - 1, n): x[p] += rng.uniform(0.3, 1.0) * rng.choice([-1, 1])
    return x

for v in range(3):
    rng = np.random.default_rng(100 + v); k = 1 + 0.12 * v
    # ---- narrative ----
    t = tt(0.35); write(f'thud_{v}', np.sin(2 * np.pi * 70 * k * t) * env(t, 0.003, 0.09) + lp(noise(rng, 0.35), 40) * env(t, 0.002, 0.05))
    t = tt(0.6); write(f'whoosh_{v}', lp(noise(rng, 0.6), 12 + 4 * v) * np.sin(np.pi * t / 0.6) ** 2)
    t = tt(0.12); write(f'pop_{v}', sweep(t, 700 * k, 260) * env(t, 0.002, 0.03))
    t = tt(0.05); write(f'tick_{v}', np.sin(2 * np.pi * 1500 * k * t) * env(t, 0.001, 0.01))
    t = tt(0.8); write(f'chime_{v}', (np.sin(2 * np.pi * 880 * k * t) + 0.5 * np.sin(2 * np.pi * 1320 * k * t)) * env(t, 0.005, 0.25))
    t = tt(0.95); write(f'riser_{v}', (lp(noise(rng, 0.95), 6) * (t / 0.95) ** 2) * (t < 0.8) + np.sin(2 * np.pi * 60 * t) * np.exp(-(t - 0.8).clip(0) / 0.08) * (t >= 0.8) * 2)
    t = tt(0.3); write(f'sparkle_{v}', sum(np.sin(2 * np.pi * f * k * t) for f in (2200, 3100, 4300)) * env(t, 0.001, 0.07))
    t = tt(0.3); write(f'swish_{v}', lp(noise(rng, 0.3), 5) * np.sin(np.pi * t / 0.3))
    t = tt(0.6); write(f'rwhoosh_{v}', lp(noise(rng, 0.6), 12) * (t / 0.6) ** 2)
    # ---- phenomenon (space is silent: these are the sounds of the machinery and instruments, tied to the physics events) ----
    t = tt(0.06); write(f'polish_{v}', lp(noise(rng, 0.06), 14) * np.sin(np.pi * t / 0.06) * (0.7 + 0.3 * rng.random()))                                      # soft rub of the polisher
    t = tt(0.05); write(f'measure_{v}', np.sin(2 * np.pi * 1800 * k * t) * env(t, 0.002, 0.012))                                                               # instrument beep
    t = tt(0.1); write(f'ray_{v}', np.sin(2 * np.pi * 3000 * k * t) * env(t, 0.001, 0.03) + 0.3 * np.sin(2 * np.pi * 4500 * k * t) * env(t, 0.001, 0.02))   # light tick
    t = tt(0.04); write(f'data_{v}', sweep(t, 1200 * k, 1700 * k) * env(t, 0.001, 0.012))                                                                      # data blip
    t = tt(0.1); c = np.sin(2 * np.pi * 900 * k * t) * env(t, 0.0005, 0.006) + 0.6 * noise(rng, 0.1) * np.exp(-t / 0.002); write(f'ratchet_{v}', c + np.roll(c, int(SR * 0.035)) * 0.8)   # click-click
    t = tt(0.28); write(f'thruster_{v}', hp(noise(rng, 0.28), 4) * np.minimum(t / 0.01, 1) * np.exp(-t / 0.09))                                                # RCS puff
    t = tt(0.9); write(f'ignite_{v}', (lp(noise(rng, 0.9), 14) * np.minimum(t / 0.08, 1) * np.exp(-t / 0.5) + 0.8 * np.sin(2 * np.pi * 58 * k * t) * np.exp(-t / 0.3)))                       # engines light: whoomph
    t = tt(0.14); write(f'rumble_{v}', np.sin(2 * np.pi * 52 * k * t) * env(t, 0.004, 0.05) + 0.6 * lp(noise(rng, 0.14), 18) * np.exp(-t / 0.05))                                          # one low thump of the roar
    t = tt(0.16); write(f'sharp_{v}', sweep(t, 600 * k, 2400 * k) * env(t, 0.003, 0.06) + 0.4 * np.sin(2 * np.pi * 3200 * k * t) * env(t, 0.06, 0.05))        # focus-lock chirp
t = tt(1.2); write('stinger_0', (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 165 * t)) * env(t, 0.01, 0.4))
t = tt(0.5); write('button_0', np.sin(2 * np.pi * 523 * t) * env(t, 0.003, 0.15))
# ---- beds (loop, whole cycles per 4 s): polisher motor, spacecraft hum, suit radio
rng = np.random.default_rng(7); d = 4.0; t = tt(d)
pw = (np.sin(2 * np.pi * 140 * t) + 0.5 * np.sin(2 * np.pi * 280 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 2 * t)) + 0.3 * lp(noise(rng, d), 8); write('polish_whirr', pw)
ch = np.sin(2 * np.pi * 80 * t) + 0.5 * np.sin(2 * np.pi * 160 * t) + 0.2 * np.sin(2 * np.pi * 240 * t) + 0.08 * hp(noise(rng, d), 8); write('craft_hum', ch)
rh = hp(noise(rng, d), 6) * 0.6 + 0.5 * hp(impulses(rng, d, 25, 0), 3); fade = np.minimum(1, np.minimum(np.arange(len(rh)), len(rh) - np.arange(len(rh))) / (SR * 0.05)); write('radio_hiss', rh * fade)
roar = lp(noise(rng, d), 22) * 1.0 + 0.5 * lp(noise(rng, d), 6) + 0.3 * hp(impulses(rng, d, 90, 0), 3); fade = np.minimum(1, np.minimum(np.arange(len(roar)), len(roar) - np.arange(len(roar))) / (SR * 0.05)); write('roar', roar * fade)   # rocket roar bed
print('sfx written to', out)
