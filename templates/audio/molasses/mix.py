# Molasses Flood mix: voice (tight, x1.1) + ElevenLabs SFX placed on their words (voice seconds -> /1.1), ducked under the voice.
import numpy as np
from scipy.io import wavfile
SR=48000; FPS=30; SP=1.1
TOTAL=round(74.63*30/1.1)+24
N=int(TOTAL/FPS*SR)
V=lambda s: s/SP
def load(n): sr,x=wavfile.read(f'wav_{n}.wav'); return x.astype(np.float64)/32768.0
out=np.zeros(N)
db=lambda d: 10**(d/20)
def put(x,t,g,fade=0.15,dur=None,off=0.0):
    x=x[int(off*SR):]
    if dur is not None:
        n=int(dur*SR); x=np.tile(x,int(np.ceil(n/len(x)))+1)[:n]
    x=x.copy(); f=int(fade*SR)
    if f and len(x)>2*f: x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    i=int(t*SR); j=min(N,i+len(x))
    if j>i: out[i:j]+=x[:j-i]*db(g)
amb=load('harbor')
put(amb,V(0),-30,0.3,V(8.55))
put(amb,V(8.55),-26,0.3,V(33.0)-V(8.55))
put(amb,V(39.58),-31,0.4,V(42.75)-V(39.58))
put(amb,V(46.97),-29,0.4,V(59.21)-V(46.97))
wave=load('wave')
put(wave,V(1.4),-15,0.4,V(6.9)-V(1.4))
put(wave,V(6.81),-26,0.1,1.2)
put(load('drip'),V(15.78),-17,0.2,V(21.57)-V(15.78))
put(load('paint'),V(25.0),-15,0.1,V(27.4)-V(25.0))
put(load('groan'),V(28.2),-19,0.4,V(30.2)-V(28.2))
put(load('rivets'),V(30.2),-13,0.02,2.2,off=0.45)
put(load('rivets'),V(31.6),-15,0.02,1.4,off=0.5)
put(wave,V(33.0),-11,0.05,V(39.58)-V(33.0))
put(load('squelch'),V(51.85),-17,0.3,V(59.21)-V(51.85))
put(load('honey'),V(43.6),-13,0.1,V(46.97)-V(43.6))
put(load('summer'),V(67.49),-22,0.5,TOTAL/FPS-V(67.49))
gav=load('gavel'); put(gav,V(62.4)-1.35,-12,0.05,2.2)
put(gav,V(66.33)-0.05,-11,0.02,0.9,off=4.35)
sr,v=wavfile.read('voice_proc.wav'); v=v.astype(np.float64)/32768.0
vv=np.zeros(N); vv[:min(N,len(v))]=v[:N]
env=np.abs(vv); k=int(0.25*SR); env=np.convolve(env,np.ones(k)/k,mode='same'); duck=1-0.45*np.clip(env/0.05,0,1)
mix=vv+out*duck
mix/=max(1,np.max(np.abs(mix))/0.95)
wavfile.write('mix_raw.wav',SR,(mix*32767).astype(np.int16)); print('ok',N/SR)
