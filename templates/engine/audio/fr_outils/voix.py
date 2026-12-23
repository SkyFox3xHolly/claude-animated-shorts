# python3 voix.py joconde|danse : aligne le texte, resserre les pauses (0,22 s max), écrit words.ts/json + voix_x1.1.wav. Aucun nouvel appel payant.
import sys,json,re,os,subprocess,numpy as np
from aligne import load,align,chunks
from textes import T
k=sys.argv[1]; d=os.path.dirname(os.path.abspath(__file__)); D=f"{d}/../{k}_fr"; SR=48000; y=load(f"{D}/src/voice.mp3",SR,"highpass=f=70,equalizer=f=4500:t=q:w=1.2:g=-3")
W,_,cost=align(y,SR,T[k]); C=chunks(y,SR,.15); PAUSE=.22; LONG={"rien.":.42,"Raté.":.34}
cut=[]; t=0; out=[]; words=[]
for j,(a,b) in enumerate(C):
    a0=max(0,a-.04); b0=min(len(y)/SR,b+.05); x=y[int(a0*SR):int(b0*SR)].copy(); m=240; x[:m]*=np.linspace(0,1,m); x[-960:]*=np.linspace(1,0,960)
    for w in W:
        if w[3]==j: words.append(dict(w=w[0],s=round(t+w[1]-a0,3),e=round(t+w[2]-a0,3)))
    out.append(x); t+=len(x)/SR
    if j+1<len(C):
        g=min(max(0,C[j+1][0]-b-.09),PAUSE-.09); last=words[-1]["w"]; g=LONG.get(last,g); z=np.zeros(int(g*SR),np.float32); out.append(z); t+=len(z)/SR
v=np.concatenate(out); r=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","atempo=1.1","-f","f32le","-"],input=v.astype(np.float32).tobytes(),stdout=subprocess.PIPE).stdout,np.float32); r.tofile(f"{D}/voix.f32")
json.dump(words,open(f"{D}/words.json","w"),ensure_ascii=False); o=f"{d}/../../src/fr/{k}"; os.makedirs(o,exist_ok=True); open(f"{o}/words.ts","w").write("// minutage des mots (secondes de la voix resserrée), produit par audio/fr_outils/voix.py\nexport const WORDS: { w: string; s: number; e: number }[] = "+json.dumps(words,ensure_ascii=False)+";\n")
print(k,"coût",round(cost,2),"durée voix",round(t,2),"s, vidéo",round(len(r)/SR,1),"s"); s=[]
for w in words:
    s.append(w)
    if re.search(r"[.?!,:…]$",w["w"]): print(f"{s[0]['s']:.2f}-{w['e']:.2f} "+" ".join(q["w"] for q in s)); s=[]
