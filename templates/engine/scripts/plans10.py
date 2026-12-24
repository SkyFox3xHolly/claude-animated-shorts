# liste des plans (image début/fin) de chaque vidéo, pour planches10.mjs
import re,json,sys
SRC={"EiffelFR":"eiffel","ViagerFR":"viager","CesarFR":"cesar","MarathonFR":"marathon","RailsFR":"rails","MangetoutFR":"mangetout","HublotsFR":"hublots","CochonFR":"cochon","PatatesFR":"patates","FauxParisFR":"fauxparis"}
fr=lambda s:int(s*30/1.1+.5)
for C in sys.argv[1:] or SRC:
    k=SRC[C]; W=json.load(open(f"audio/{k}_fr/words.json")); T=re.findall(r'\{ t: "((?:[^"\\]|\\.)*)", p:',open(f"src/fr/{k}/index.tsx").read()); i=0; st=[]
    for t in T:
        n=0
        for w in t.split():
            if not(re.fullmatch(r"[«»?!:;.…]+",w) and n): n+=1
        st.append(max(0,W[i]["s"]-.07) if i else 0); i+=n
    # contrôle : chaque mot utilisé comme repère existe dans le texte de son plan, chaque décor appelé existe
    import unicodedata; N=lambda x:re.sub('[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFD',x.lower().replace('œ','oe')) if not unicodedata.combining(c))); src=open(f"src/fr/{k}/index.tsx").read(); B=re.split(r'\n  \{ t: "',src)[1:]; opts=set(re.findall(r's\.opt\("(\w+)"',src))|set(re.findall(r'opt\(`(\w+)',src))
    for j,b in enumerate(B):
        M=[N(re.sub(r"^(qu|[a-zA-Z])['’]","",w,flags=re.I)) for w in T[j].split()]; act=b[b.index('", p:'):]
        ws=re.findall(r'd\.(?:on|at|ramp|puff|burst)\("([^"]+)"',act)+re.findall(r'd\.pop\("[^"]+", "([^"]+)"',act)+re.findall(r'\["([^"]+)", ?\.?\d*\.\d+\]',act.split(', a:')[0] if ' k:' in act.split(', a:')[0] else '')
        for w in ws:
            if not any(m.startswith(N(w)) for m in M): print("  !! plan",j+1,"mot absent :",w)
        for w in re.findall(r'd\.pop\("([^"]+)"',act)+[x for g in re.findall(r'd\.show\(([^)]*)\)',act) for x in re.findall(r'"(\w+)"',g)]:
            if w not in opts: print("  !! plan",j+1,"décor absent :",w)
    st.append(W[-1]["e"]+1.0); json.dump([[fr(a),fr(b)] for a,b in zip(st,st[1:])],open(f"qa/{C}.json","w")); print(C,len(T),"plans",i==len(W) or f"MOTS {i}/{len(W)}")
