# Gimli Glider sound: ElevenLabs voice (x1.12) + synthesized SFX. No music (the user adds his own TikTok sound).
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; FPS = 30; SPEED = 1.12
TOTAL = 2188
fr = lambda s: round(s * FPS / SPEED)
T = lambda f: f / FPS
N = int(TOTAL / FPS * SR)
rng = np.random.default_rng(7)
out = np.zeros(N)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, hi, o=2): return sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
def hp(x, lo, o=2): return sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
def env(n, a, r): e = np.ones(n); a = min(a, n); r = min(r, n); e[:a] = np.linspace(0, 1, a); e[n - r:] *= np.linspace(1, 0, r); return e
def put(x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if i < N and j > i: out[i:j] += g * x[:j - i]
def noise(d): return rng.standard_normal(int(d * SR))
def db(x): return 10 ** (x / 20)
# shots (frames): place ambiences
SH = {'sky': [(0, fr(6.92)), (fr(32.18), fr(35.5)), (fr(40.8), fr(42.48)), (fr(72.8), fr(77.17))],
      'ramp': [(fr(6.92), fr(27.2))], 'cabin': [(fr(27.0), fr(29.12)), (fr(38.5), fr(41.0))],
      'cockpit': [(fr(29.0), fr(32.18)), (fr(35.5), fr(38.5)), (fr(42.48), fr(45.04))],
      'gimli': [(fr(45.04), fr(54.16)), (fr(59.65), fr(73.0))], 'ski': [(fr(54.16), fr(59.65))], 'road': [(fr(77.0), TOTAL)]}
def amb(kind, a, b):
    d = T(b - a); n = int(d * SR); x = noise(d)
    if kind == 'sky': y = lp(x, 400) * 0.5 + bp(x, 900, 2500) * 0.05   # wind + jet rumble
    elif kind == 'ramp': y = bp(x, 200, 3000) * 0.12 + np.sin(2 * np.pi * 180 * np.arange(n) / SR) * 0.01
    elif kind == 'cabin': y = lp(x, 600) * 0.35
    elif kind == 'cockpit': y = lp(x, 500) * 0.3
    elif kind == 'gimli': y = bp(x, 300, 4000) * 0.08
    elif kind == 'ski': y = bp(x, 500, 5000) * 0.08
    else: y = bp(x, 200, 2500) * 0.08
    put(y * env(n, 2400, 2400), T(a), db(-20))
for k, L in SH.items():
    for a, b in L: amb(k, a, b)
# jet engine whine on the cruising shots, cut by the flame-outs
def whine(t0, t1, f0=2600, spool=None, g=-30):
    n = int((t1 - t0) * SR); t = np.arange(n) / SR
    fq = np.full(n, f0) if spool is None else f0 * np.clip(1 - np.maximum(0, t - spool) / 1.2, 0.15, 1)
    ph = 2 * np.pi * np.cumsum(fq) / SR
    a = np.ones(n) if spool is None else np.clip(1 - np.maximum(0, t - spool) / 1.0, 0, 1)
    put((np.sin(ph) * 0.3 + bp(rng.standard_normal(n), 1500, 6000) * 0.4) * a * env(n, 2000, 2000), t0, db(g))
whine(0, T(fr(6.92)))
whine(T(fr(32.18)), T(fr(35.5)), spool=T(fr(33.6) - fr(32.18)), g=-28)
whine(T(fr(32.18)), T(fr(35.5)), f0=2900, spool=T(fr(34.6) - fr(32.18)), g=-30)
# coughs (engine sputter) in the hook and at the flame-outs
def cough(t, g=-14):
    for k in range(3):
        n = int(0.12 * SR); x = lp(rng.standard_normal(n), 300) * env(n, 100, 4000)
        put(x, t + k * 0.16, db(g - 3 * k))
for s in (1.4, 1.9): cough(T(fr(s)))
cough(T(fr(33.6) - 6)); cough(T(fr(34.6) - 6))
# pops for each pop-in sprite
def blip(t, f=900, g=-18):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    put(np.sin(2 * np.pi * (f + 900 * tt / 0.09) * tt) * np.exp(-tt * 35), t, db(g))
for s in (4.85, 5.85, 14.8, 16.35, 19.3, 21.25, 23.1, 25.15, 43.5, 51.2, 56.65): blip(T(fr(s)))
blip(T(fr(6.25)), 500); blip(T(fr(23.1) + 10), 500)
# sparkles on "shiny"
for k in range(4):
    n = int(0.25 * SR); tt = np.arange(n) / SR
    put(np.sin(2 * np.pi * (3000 + 600 * k) * tt) * np.exp(-tt * 14), T(fr(9.8) + k * 6), db(-26))
# whoosh on the white flash and on the "out" camera bursts
def whoosh(t, d=0.45, g=-20):
    n = int(d * SR); x = rng.standard_normal(n); e = np.sin(np.linspace(0, np.pi, n)) ** 2
    put(bp(x, 400, 3500) * e, t - d / 2, db(g))
for s in (6.92, 10.0, 12.5, 15.1, 22.4, 30.9, 38.0, 47.6, 49.6, 57.4, 75.9, 79.5): whoosh(T(fr(s)))
# takeoff roar
n = int(3.0 * SR); put(lp(rng.standard_normal(n), 900) * env(n, 30000, 20000) * np.linspace(0.4, 1, n), T(fr(24.15)), db(-14))
# cabin chatter + a laugh
put(bp(noise(2.0), 250, 1800) * env(int(2.0 * SR), 4000, 6000), T(fr(27.0)), db(-28))
# alarm beeps
for k in range(10):
    n = int(0.11 * SR); tt = np.arange(n) / SR
    put(np.sign(np.sin(2 * np.pi * 1450 * tt)) * 0.3 * env(n, 100, 300), T(fr(30.72)) + k * 0.2, db(-22))
# screens die: little descending blips
for k, d in enumerate([0, 5, 2, 7, 3, 9]):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    put(np.sin(2 * np.pi * (1400 - 4000 * tt) * tt) * np.exp(-tt * 20), T(fr(37.0) + d), db(-24))
# passenger gasp (filtered noise swell)
n = int(0.6 * SR); put(bp(rng.standard_normal(n), 800, 3000) * np.sin(np.linspace(0, np.pi, n)), T(fr(38.6)), db(-24))
# glide: pure wind
n = int(T(fr(42.48) - fr(40.8)) * SR); put(lp(rng.standard_normal(n), 700) * env(n, 4000, 4000), T(fr(40.8)), db(-18))
# thought bubble ding
n = int(0.6 * SR); tt = np.arange(n) / SR; put((np.sin(2 * np.pi * 1320 * tt) + 0.5 * np.sin(2 * np.pi * 1980 * tt)) * np.exp(-tt * 6), T(fr(43.5)), db(-22))
# race day: kart buzz + crowd cheer
d = T(fr(54.16) - fr(45.04)); n = int(d * SR); tt = np.arange(n) / SR
buzz = np.sign(np.sin(2 * np.pi * (95 + 15 * np.sin(2 * np.pi * 0.7 * tt)) * tt)) * 0.15
put(lp(buzz, 1500) * env(n, 6000, 30000), T(fr(45.04)), db(-22))
n = int(2.5 * SR); put(bp(rng.standard_normal(n), 500, 4000) * env(n, 6000, 30000), T(fr(49.3)), db(-16))
# the jet passes high: distant roar-less whoosh
n = int(3.5 * SR); put(lp(rng.standard_normal(n), 500) * np.sin(np.linspace(0, np.pi, n)), T(fr(50.6)), db(-24))
# ski: carving + scrape
n = int(2.2 * SR); put(bp(rng.standard_normal(n), 1500, 7000) * env(n, 20000, 4000) * 0.5, T(fr(55.0)), db(-22))
n = int(1.2 * SR); put(bp(rng.standard_normal(n), 800, 6000) * env(n, 400, 20000), T(fr(57.55)), db(-12))
# slip: wind howl
n = int(T(fr(64.45) - fr(59.65)) * SR); put(bp(rng.standard_normal(n), 300, 1200) * env(n, 10000, 10000), T(fr(59.65)), db(-20))
# touchdown thump, tyre squeal, nose collapse crunch, long scrape, stop
def thump(t, g=-6):
    n = int(0.5 * SR); tt = np.arange(n) / SR
    put((np.sin(2 * np.pi * 55 * tt) + lp(rng.standard_normal(n), 300)) * np.exp(-tt * 9), t, db(g))
thump(T(fr(65.0)))
n = int(0.9 * SR); tt = np.arange(n) / SR; put(np.sin(2 * np.pi * (2300 + 200 * np.sin(40 * tt)) * tt) * np.exp(-tt * 3) * 0.4, T(fr(65.0)) + 0.05, db(-14))
thump(T(fr(66.5)), -8)
n = int(0.4 * SR); put(hp(rng.standard_normal(n), 1500) * np.exp(-np.arange(n) / SR * 8), T(fr(66.5)), db(-12))
d = T(fr(68.4) - fr(66.5)) + 0.3; n = int(d * SR)
put(bp(rng.standard_normal(n), 1200, 6000) * env(n, 2000, 12000) * (1 + 0.3 * np.sin(np.arange(n) / SR * 60)), T(fr(66.5)), db(-12))
# kids' bike bells + gasp
for k in range(2):
    n = int(0.5 * SR); tt = np.arange(n) / SR; put(np.sin(2 * np.pi * 2800 * tt) * np.exp(-tt * 8), T(fr(69.7)) + k * 0.15, db(-22))
# nobody died: cheer
n = int(2.0 * SR); put(bp(rng.standard_normal(n), 500, 4000) * env(n, 4000, 30000), T(fr(71.3)), db(-17))
# hero glide: soft whine
whine(T(fr(72.8)), T(fr(77.17)), g=-34)
# the van: engine putter, sputter coughs, silence
VS = fr(79.75); d = T(VS - fr(77.0)); n = int(d * SR); tt = np.arange(n) / SR
putt = np.sign(np.sin(2 * np.pi * 38 * tt)) * 0.2 * np.clip((d - tt) / 1.2, 0, 1)
put(lp(putt, 900) * env(n, 4000, 2000), T(fr(77.0)), db(-18))
for k in range(4):
    n = int(0.1 * SR); put(lp(rng.standard_normal(n), 400) * env(n, 100, 3000), T(VS) - 0.9 + k * 0.28, db(-12 - 2 * k))
# voice on top
sr, v = wavfile.read('voice/voice112.wav'); v = v.astype(np.float64) / 32768.0
vv = np.zeros(N); vv[:min(N, len(v))] = v[:N]
mix = out * db(-2) + vv * 1.0
peak = np.max(np.abs(mix)); mix = mix / max(1.0, peak / 0.95)
wavfile.write('audio/mix_raw.wav', SR, (mix * 32767).astype(np.int16))
print("ok", N / SR)
