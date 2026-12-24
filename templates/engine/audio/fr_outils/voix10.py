# python3 voix10.py [nom...] : comme voix.py (alignement + pauses resserrées), pour les 10 shorts du 24 déc. ; pause un peu plus longue après « ... » et « Attends. »
import sys,json,re,os,subprocess,numpy as np
import aligne
from aligne import load,align
chunks=aligne.chunks
from textes10 import T
aligne.SP.update({"1925":6,"1965":6,"1995":6,"1904":5,"1902":5,"1978":6,"1959":6,"1989":6,"1859":6,"1918":6}); o0=aligne.syl
aligne.syl=lambda w:3 if w.startswith("GPS") else 4 if "URSS" in w else o0(w)
d=os.path.dirname(os.path.abspath(__file__)); SR=48000
for k in sys.argv[1:] or T:
    D=f"{d}/../{k}_fr"; y=load(f"{D}/src/voice.mp3",SR,"highpass=f=70,equalizer=f=4500:t=q:w=1.2:g=-3")
    best=None
    for g,th in ((.15,-38),(.17,-41),(.2,-44),(.2,-38)):
        aligne.chunks=lambda y,sr,gap=.15,_t=0,g=g,th=th:chunks(y,sr,g,th)
        try: r=align(y,SR,T[k])
        except Exception: continue
        if best is None or r[2]<best[0]-.15: best=(r[2],r,g,th)
    cost,(W,G,_),g0,th0=best; C=chunks(y,SR,g0,th0); PAUSE=.22; t=0; out=[]; words=[]
    for j,(a,b) in enumerate(C):
        a0=max(0,a-.04); b0=min(len(y)/SR,b+.05); x=y[int(a0*SR):int(b0*SR)].copy(); m=240; x[:m]*=np.linspace(0,1,m); x[-960:]*=np.linspace(1,0,960)
        for w in W:
            if w[3]==j: words.append(dict(w=w[0],s=round(t+w[1]-a0,3),e=round(t+w[2]-a0,3)))
        out.append(x); t+=len(x)/SR
        if j+1<len(C):
            l=words[-1]["w"]; P=.36 if l.endswith("...") or l in("Attends.","Rien.") else PAUSE; g=min(max(0,C[j+1][0]-b-.09),P-.09); z=np.zeros(int(g*SR),np.float32); out.append(z); t+=len(z)/SR
    v=np.concatenate(out); r=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","atempo=1.1","-f","f32le","-"],input=v.astype(np.float32).tobytes(),stdout=subprocess.PIPE).stdout,np.float32); r.tofile(f"{D}/voix.f32")
    json.dump(words,open(f"{D}/words.json","w"),ensure_ascii=False); o=f"{d}/../../src/fr/{k}"; os.makedirs(o,exist_ok=True); open(f"{o}/words.ts","w").write("// minutage des mots, produit par audio/fr_outils/voix10.py\nexport const WORDS: { w: string; s: number; e: number }[] = "+json.dumps(words,ensure_ascii=False)+";\n")
    print("==",k,"coût",round(cost,2),"mots",len(words),"video %.1f s"%(len(r)/SR)); 
    for c,s in G: print("  %.2f-%.2f %s"%(c[0],c[1],s))
