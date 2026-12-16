import numpy as np
from scipy.io import wavfile
SR=48000; FPS=30; SP=1.1
TOTAL=round(76.1*30/1.1)+15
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
park=[(0,5.7),(13.04,23.95),(27.6,49.82),(61.82,71.02)]
for a,b in park: put(load('garden'),V(a),-24,0.3,V(b)-V(a))
put(load('river'),V(5.7),-22,0.3,V(13.04)-V(5.7))
for a,b in [(23.95,27.6),(55.9,61.82)]: put(load('farm'),V(a),-24,0.3,V(b)-V(a))
put(load('battlefield'),V(71.02),-20,0.4,TOTAL/FPS-V(71.02))
put(load('coins'),V(25.1),-16)
put(load('cages'),V(31.9),-11)
rab=load('rabbits')
put(rab,V(2.7),-20,0.3,V(5.7)-V(2.7))
put(rab,V(32.6),-15,0.3,V(36.7)-V(32.6))
put(rab,V(38.9),-13,0.3,V(47.0)-V(38.9))
put(rab,V(64.3),-17,0.3,V(68.2)-V(64.3))
put(load('laugh'),V(36.72),-13,0.2,3.0)
put(load('bag'),V(51.1),-15,0.05,1.5)
put(load('ducks'),V(53.2),-13,0.2,V(55.95)-V(53.2))
put(load('carriage'),V(65.9),-12,0.05,2.0)
for s in [5.6,23.9,27.55,49.78,55.85,61.78,71.0]: put(load('whoosh'),V(s)-0.3,-19,0.02)
sr,v=wavfile.read('voice_proc.wav'); v=v.astype(np.float64)/32768.0
vv=np.zeros(N); vv[:min(N,len(v))]=v[:N]
# duck the bed under the voice (envelope follower)
env=np.abs(vv); k=int(0.25*SR); env=np.convolve(env,np.ones(k)/k,mode='same'); duck=1-0.45*np.clip(env/0.05,0,1)
mix=vv+out*duck
mix/=max(1,np.max(np.abs(mix))/0.95)
wavfile.write('mix_raw.wav',SR,(mix*32767).astype(np.int16)); print('ok',N/SR)
