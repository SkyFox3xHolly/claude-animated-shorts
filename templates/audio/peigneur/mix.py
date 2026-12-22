# Lake Peigneur mix: voice (tight, x1.1) + ElevenLabs SFX placed on their words, ducked under the voice. No music.
import numpy as np, soundfile as sf, subprocess
SR=48000; SP=1.1; TOTAL=(round(75.0*30/SP)+30)/30; N=int(TOTAL*SR); V=lambda s:s/SP; db=lambda d:10**(d/20)
def load(n,ref=-20):
    subprocess.run(['ffmpeg','-v','error','-y','-i',n+'.wav','-ar',str(SR),'-ac','1','/tmp/x.wav'],check=True); x,_=sf.read('/tmp/x.wav')
    h=SR//10; e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); return x*db(ref)/max(1e-6,np.percentile(e,90))
out=np.zeros(N)
def put(x,a,g,b=None,fade=0.12,off=0.0):
    x=x[int(off*SR):]
    if b is not None:
        n=int((b-a)*SR)
        if n>len(x): x=np.tile(x,int(np.ceil(n/len(x))))
        x=x[:n]
    x=x.copy(); k=min(int(fade*SR),len(x)//2); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k)
    i=int(a*SR); j=min(N,i+len(x)); out[i:j]+=x[:j-i]*db(g)
lake,drill,fall,whirl,mine,sugar,pop=[load(n) for n in ['lake','drill','fall','whirl','mine','sugar','pop']]
put(whirl,V(0),-3,V(1.3)); put(whirl,V(3.02),-3,V(4.78),off=6)
put(sugar,V(2.55),-6)                                              # the pizza lands on the hole
put(lake,V(4.78),-8,V(13.86),0.25); put(pop,V(10.4)-0.2,-16,V(10.4)+1.0,0.03)
put(drill,V(13.86),-6,V(19.55),0.15,off=0.4); put(lake,V(19.55),-12,V(21.9))
put(fall,V(18.3),-13,V(21.92),0.4); put(fall,V(21.92),-3,V(24.9),0.05)
put(lake,V(24.9),-9,V(28.14),0.2); put(mine,V(28.6),-16,V(33.88),0.4)
put(sugar,V(35.1)-0.3,0)
put(mine,V(36.3),-7,V(43.6),0.3); put(whirl,V(39.0),-9,V(45.3),0.1); put(mine,V(43.6),-10,V(47.8),0.2,off=8)
put(whirl,V(47.8),-2,V(53.7),0.15,off=3); put(fall,V(52.6),-9,V(54.4),0.05); put(whirl,V(53.7),-7,V(57.82),0.1,off=12); put(fall,V(56.7),-7,V(58.6),0.05)
put(lake,V(57.82),-14,V(59.62)); put(whirl,V(59.62),-8,V(61.92),0.2); put(whirl,V(61.92),-2,V(63.42),0.05,off=9)
put(lake,V(63.42),-7,V(75)+1,0.3)
for i,s in enumerate([64.49,64.86,65.23]): put(pop,V(s)-0.2,-2-i*0.5,None,0.02)
put(pop,V(66.6)-0.2,-9,None,0.02); put(fall,V(66.0),-15,V(68.1),0.1,off=0.2); put(mine,V(70.35),-14,V(71.7),0.15)
subprocess.run('ffmpeg -v error -y -i src/voice_tight.wav -af "highpass=f=75,equalizer=f=4500:t=q:w=1.2:g=-3,atempo=1.1,aresample=48000" -ac 1 voice_proc.wav',shell=True,check=True)
v,_=sf.read('voice_proc.wav'); v*=db(-19)/np.sqrt((v[np.abs(v)>0.01]**2).mean()); vv=np.zeros(N); vv[:min(N,len(v))]=v[:N]
k=int(0.2*SR); env=np.convolve(np.abs(vv),np.ones(k)/k,mode='same'); m=vv+out*(1-0.6*np.clip(env/0.05,0,1))
m/=max(1,np.abs(m).max()/0.97); sf.write('mix_raw.wav',m,SR)
print(len(v)/SR,TOTAL)
