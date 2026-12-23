# Aligne un texte français connu sur une prise : programmation dynamique mots -> morceaux de parole (syllabes), coupures préférées à la ponctuation.
import re,subprocess,unicodedata,numpy as np
def load(f,sr=48000,af="highpass=f=70"): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-af",af,"-ac","1","-ar",str(sr),"-f","f32le","-"],stdout=subprocess.PIPE,check=True).stdout,np.float32).copy()
SP={"1911":6,"1518":5}
def syl(w):
    z=unicodedata.normalize("NFD",w.lower().replace("œ","e")); z="".join(c for c in z if not unicodedata.combining(c)); d=re.sub(r"\D","",z)
    if d in SP: return SP[d]
    n=0
    for p in re.split(r"[-'’]",z):
        p=re.sub(r"[^a-z]","",p); 
        if not p: continue
        p=re.sub(r"^qu|(?<=.)qu","q",p); v=len(re.findall(r"[aeiouy]+",p)); 
        if len(p)>2 and re.search(r"(?<![aeiouy])(e|es|ent)$",p) and v>1: v-=1
        n+=v if v else .3
    return max(.5,n)
def chunks(y,sr,gap=.15,th=-38):
    h=sr//100; e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y)-h,h)]); a=20*np.log10(e/np.percentile(e,99)+1e-9)>th+8; C=[]; i=0
    while i<len(a):
        if not a[i]: i+=1; continue
        j=i
        while True:
            while j<len(a) and a[j]: j+=1
            k=j
            while k<len(a) and not a[k]: k+=1
            if k-j>=gap*100 or k>=len(a): break
            j=k
        if j-i>=4: C.append((i/100,j/100))
        i=k
    return C
def align(y,sr,text,gap=.15):
    W=text.split(); W2=[]
    for w in W:
        if re.fullmatch(r"[«»?!:;.…]+",w) and W2: W2[-1]+=" "+w
        else: W2.append(w)
    W=W2; C=chunks(y,sr,gap); d=np.array([.05+.165*syl(w) for w in W]); pu=[bool(re.search(r"[.,:?!…»]$",w)) for w in W]; N,M=len(W),len(C); cs=np.r_[0,np.cumsum(d)]; rate=sum(b-a for a,b in C)/cs[-1]; cost=np.full((M+1,N+1),1e18); bk=np.zeros((M+1,N+1),int); cost[0,0]=0
    for j in range(1,M+1):
        D=C[j-1][1]-C[j-1][0]
        for k in range(j,N+1):
            for i in range(max(j-1,k-30),k):
                if cost[j-1,i]>1e17: continue
                c=cost[j-1,i]+np.log((D+.12)/((cs[k]-cs[i])*rate+.12))**2*1.0+(0 if pu[k-1] or k==N else .9)+.12*sum(1 for m in range(i,k-1) if W[m][-1] in ".?!…")
                if c<cost[j,k]: cost[j,k]=c; bk[j,k]=i
    k=N; A=[]
    for j in range(M,0,-1): i=bk[j,k]; A.append((i,k,j-1)); k=i
    A.reverse(); out=[]
    for i,k,j in A:
        a,b=C[j]; tot=cs[k]-cs[i]; t=a
        for m in range(i,k): q=(b-a)*d[m]/tot; out.append([W[m],round(t,3),round(t+q,3),j]); t+=q
    return out,[(C[j]," ".join(W[i:k])) for i,k,j in A],cost[M,N]
