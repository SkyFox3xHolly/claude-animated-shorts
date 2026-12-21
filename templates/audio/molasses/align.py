# Tighten pauses, then align the known script to speech chunks (no ASR model needed):
# DP over word->chunk assignment (contiguous, boundaries prefer punctuation), syllable-proportional inside a chunk.
import re, json, subprocess, numpy as np, soundfile as sf
TEXT = open('/home/claude/omi/SCRIPT_molasses.md').read().split('## Voice text')[1].split('## Thread')[0].split('## Shot plan')[0].strip()
raw = subprocess.run(["ffmpeg","-v","error","-i","src/voice.mp3","-ac","1","-ar","44100","-f","f32le","-"],capture_output=True).stdout
y = np.frombuffer(raw, np.float32).copy(); sr = 44100
# speech activity at 10 ms
hop = 441; e = np.array([np.sqrt(np.mean(y[i:i+hop]**2)) for i in range(0, len(y)-hop, hop)])
db = 20*np.log10(e+1e-9); act = db > -40
# pauses >= 0.18 s
segs = []; i = 0; n = len(act)
while i < n:
    if not act[i]:
        j = i
        while j < n and not act[j]: j += 1
        if (j-i) >= 18: segs.append((i, j))
        i = j
    else: i += 1
# keep a little longer pause after selected punchlines
KEEP_LONG = []  # filled by time after alignment if needed
out = []; last = 0; mapping = []  # (orig_t, new_t) anchors
newt = 0.0
for (a, b) in segs:
    if a == 0: last = b; continue
    out.append(y[last*hop:a*hop]); newt += (a-last)*hop/sr
    mapping.append(((a)*0.01, newt))
    keep = min((b-a)*0.01, 0.22)
    out.append(np.zeros(int(keep*sr), np.float32)); newt += keep
    mapping.append(((b)*0.01, newt))
    last = b
out.append(y[last*hop:]); tight = np.concatenate(out)
sf.write('src/voice_tight.wav', tight, sr)
# chunks in the tight file
def chunks_of(sig):
    e = np.array([np.sqrt(np.mean(sig[i:i+hop]**2)) for i in range(0, len(sig)-hop, hop)]); a = 20*np.log10(e+1e-9) > -40
    ch = []; i = 0
    while i < len(a):
        if a[i]:
            j = i
            while j < len(a):
                if not a[j]:
                    k = j
                    while k < len(a) and not a[k]: k += 1
                    if k - j >= 15 or k == len(a): break
                    j = k
                else: j += 1
            ch.append((i*0.01, j*0.01)); i = j
        else: i += 1
    return ch
CH = chunks_of(tight)
words = TEXT.split()
def syl(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower())
    if w.isdigit(): return {'1919':4}.get(w, 2)
    s = len(re.findall(r'[aeiouy]+', w)); s -= 1 if w.endswith('e') and s > 1 else 0
    return max(1, s)
d = np.array([0.08 + 0.17*syl(w) for w in words]); punct = [bool(re.search(r'[.,:?!]$', w)) or w.endswith('...') for w in words]
N, M = len(words), len(CH); INF = 1e18
cost = np.full((M+1, N+1), INF); back = np.zeros((M+1, N+1), int); cost[0][0] = 0
cs = np.concatenate([[0], np.cumsum(d)])
for j in range(1, M+1):
    D = CH[j-1][1] - CH[j-1][0]
    for k in range(j, N+1):
        best = INF; bi = 0
        for i in range(max(j-1, k-40), k):
            if cost[j-1][i] >= INF: continue
            pred = cs[k] - cs[i]
            c = cost[j-1][i] + np.log(D/pred)**2 + (0 if punct[k-1] or k == N else 0.6)
            if c < best: best, bi = c, i
        cost[j][k] = best; back[j][k] = bi
k = N; assign = []
for j in range(M, 0, -1):
    i = back[j][k]; assign.append((i, k, j-1)); k = i
assign.reverse()
W = []
for (i, k, j) in assign:
    a, b = CH[j]; tot = cs[k] - cs[i]; t = a
    for m in range(i, k):
        dur = (b - a) * d[m] / tot; W.append({'w': words[m], 's': round(t, 3), 'e': round(t + dur, 3)}); t += dur
json.dump(W, open('words.json', 'w'), indent=0)
print('tight dur', round(len(tight)/sr, 2), 'chunks', M, 'final(x1.1)', round(len(tight)/sr/1.1, 2))
for (i, k, j) in assign: print(f"{CH[j][0]:6.2f}-{CH[j][1]:6.2f}  {' '.join(words[i:k])}")
