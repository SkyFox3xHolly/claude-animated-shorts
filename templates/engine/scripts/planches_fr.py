import re,subprocess,sys,os
from PIL import Image,ImageDraw
comp,src=sys.argv[1],sys.argv[2]; sel=sys.argv[3:]; t=open(f"src/fr/{src}/index.tsx").read()
P=[(n,float(a),float(b)) for n,a,b in re.findall(r'shot\("(\w+)", ([\d.]+), ([\d.]+),',t)]
F={int((a+(b-a)*.66)*30/1.1):n for n,a,b in P if not sel or n in sel}; F.update({int(float(x.split('@')[1])*30/1.1):x for x in sel if '@' in x}); ks=sorted(F); os.makedirs("qa",exist_ok=True)
env=dict(os.environ,CHROME="/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",GL="swangle")
r=subprocess.run(["node","scripts/stills_fr.mjs",comp,f"qa/{comp}_",",".join(map(str,ks)),"0.3"],env=env,capture_output=True,text=True)
if r.returncode: print(r.stdout[-800:],r.stderr[-2500:])
print("\n".join(l for l in r.stdout.splitlines() if "err" in l)[:1500])
for s in range(0,len(ks),12):
    im=Image.new("RGB",(6*324,2*596),"white"); d=ImageDraw.Draw(im)
    for j,k in enumerate(ks[s:s+12]):
        p=f"qa/{comp}_{k}.jpg"
        if os.path.exists(p): im.paste(Image.open(p).convert("RGB").resize((324,576)),(j%6*324,j//6*596+20)); d.text((j%6*324+4,j//6*596+4),F[k],fill="black")
    im.save(f"qa/P_{comp}_{s//12}{'_r' if sel else ''}.jpg",quality=85)
