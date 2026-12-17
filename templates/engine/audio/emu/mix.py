import numpy as np
from scipy.io import wavfile
SR=48000; FPS=30; SP=1.1
TOTAL=round(77.75*30/1.1)+20
N=int(TOTAL/FPS*SR)
V=lambda s: s/SP
def load(n): sr,x=wavfile.read(f'wav_{n}.wav'); return x.astype(np.float64)/32768.0
out=np.zeros(N)
db=lambda d: 10**(d/20)
def put(x,t,g,fade=0.15,dur=None):
    if dur is not None:
        n=int(dur*SR); x=np.tile(x,int(np.ceil(n/len(x)))+1)[:n]
    x=x.copy(); f=int(fade*SR)
    if f and len(x)>2*f: x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    i=int(t*SR); j=min(N,i+len(x))
    if j>i: out[i:j]+=x[:j-i]*db(g)
amb=load('outback')
for a,b in [(0,18.48),(20.05,48.34),(50.64,63.46)]: put(amb,V(a),-27,0.3,V(b)-V(a))
put(amb,V(48.34),-31,0.3,V(50.64)-V(48.34))
put(load('evening'),V(63.46),-25,0.5,TOTAL/FPS-V(63.46))
put(load('truck'),V(19.9),-19,0.3,1.8)
put(load('truck'),V(41.6),-16,0.2,V(47.9)-V(41.6))
put(load('truck'),V(66.3),-21,0.3,2.0)
put(load('lewis'),V(30.2),-13,0.02,1.2)
put(load('lewis'),V(37.55),-13,0.02,V(39.0)-V(37.55))
put(load('jam'),V(39.30),-11,0.01)
emu=load('emus')
put(emu,V(30.5),-16,0.1,2.6); put(emu,V(37.6),-19,0.2,2.0); put(emu,V(42.3),-18,0.3,V(47.8)-V(42.3)); put(emu,V(62.6),-15,0.1,2.4)
for s in [9.79,16.14,20.05,34.10,39.73,42.23,50.64,55.53,71.68]: put(load('whoosh'),V(s)-0.3,-20,0.02)
sr,v=wavfile.read('voice_proc.wav'); v=v.astype(np.float64)/32768.0
vv=np.zeros(N); vv[:min(N,len(v))]=v[:N]
env=np.abs(vv); k=int(0.25*SR); env=np.convolve(env,np.ones(k)/k,mode='same'); duck=1-0.45*np.clip(env/0.05,0,1)
mix=vv+out*duck
mix/=max(1,np.max(np.abs(mix))/0.95)
wavfile.write('mix_raw.wav',SR,(mix*32767).astype(np.int16)); print('ok',N/SR)
