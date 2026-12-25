import numpy as np, wave, subprocess
sr=48000; n=40*sr; Y=np.zeros((n,2)); rg=np.random.default_rng(7)
def pon(s,t,g=1,pan=0):
    i=int(t*sr); s=s[:n-i]; Y[i:i+len(s),0]+=s*g*(1-max(0,pan)); Y[i:i+len(s),1]+=s*g*(1+min(0,pan))
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def hp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); return np.fft.irfft(X*(f/fc)**4/(1+(f/fc)**4),len(x))
def toque():
    t=np.arange(int(.12*sr))/sr; return .55*np.sin(2*np.pi*(190-500*t)*t)*np.exp(-t*60)+.5*lp(hp(rg.normal(size=len(t)),900),5000)*np.exp(-t*420)
def tecla():
    t=np.arange(int(.05*sr))/sr; return lp(hp(rg.normal(size=len(t)),1500),4200+rg.uniform(-600,600))*np.exp(-t*300)
def aire(d,f0,f1):
    k=int(d*sr); t=np.arange(k)/k; x=rg.normal(size=k+4096); o=np.zeros(k+4096); w=np.hanning(4096)
    for i in range(0,k,1024):
        fc=f0*(f1/f0)**(i/k); X=np.fft.rfft(x[i:i+4096]*w); f=np.fft.rfftfreq(4096,1/sr); o[i:i+4096]+=np.fft.irfft(X*np.exp(-(np.log(np.maximum(f,1)/fc)/.5)**2),4096)
    o=o[:k]; return o/np.abs(o).max()*np.sin(np.pi*t)**1.5
def cuerda(f,d=2.2,br=.5):
    P=sr/f; N=int(P); b=lp(rg.uniform(-1,1,N),4500*br+1500); o=np.zeros(int(d*sr)); o[:N]=b
    fr=P-N
    for i in range(N+1,len(o)): o[i]+=.9965*(.5*((1-fr)*o[i-N]+fr*o[i-N-1])+.5*o[i-N-1])
    o=o/np.abs(o).max(); return o*np.linspace(1,0,len(o))**.7
def campana(f,d=1.1):
    t=np.arange(int(d*sr))/sr; return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in((1,.6,5),(2.01,.25,8),(3.02,.1,13)))
for t in (5.03,6.78,8.0,9.0,14.78,14.95+45/30,14.95+80/30,14.95+112/30,23.25,31.9,37.08): pon(toque(),t,.30)
for i in range(26): pon(tecla(),21+i*1.9/26,.09,pan=rg.uniform(-.2,.2))
for t,d in ((2.1,.6),(5.15,.6),(14.9,.6),(20.1,.55),(23.3,.55),(29.5,.55),(31.9,.55)): pon(aire(d,350,1500),t,.075)
pon(aire(1.7,2600,260),0,.06)
cs=554.37  # do sostenido: la tonalidad de la pieza
pon(cuerda(cs/4),1.35,.20); pon(cuerda(cs/2),26.04,.30,-.1); pon(cuerda(cs*3/4),27.9,.30,.1); pon(cuerda(cs/2),34.62,.22)
pon(campana(cs*1.5),30.24,.10); pon(campana(cs*2),30.36,.10)
o=wave.open('efectos.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(Y,-1,1)*32767).astype('<i2').tobytes()); o.close()
