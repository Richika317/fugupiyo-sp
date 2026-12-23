import subprocess,numpy as np
SR=44100; rng=np.random.default_rng(3)
def verb(x,sec,mix):
    n=int(SR*sec);t=np.arange(n)/SR;out=[]
    for k in range(2):
        h=rng.standard_normal(n)*np.exp(-t*6.9/sec);h=np.convolve(h,np.ones(6)/6,'same');h[:int(.012*SR)]*=.2;h/=np.sqrt((h**2).sum())
        L=x.shape[0]+n;F=1<<int(np.ceil(np.log2(L)));w=np.fft.irfft(np.fft.rfft(x[:,k],F)*np.fft.rfft(h,F),F)[:x.shape[0]];out.append(x[:,k]*(1-mix)+w*mix)
    return np.stack(out,1)
for name,mode,ln,nv,pk in(('crowd-ko',0,3.6,90,.9),('crowd-oh',1,1.7,70,.9),('crowd-end',2,7,120,.9)):
    x=np.frombuffer(subprocess.run(['./c',str(mode),str(ln),str(nv)],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
    x=verb(x,1.5,.5);n=len(x);f=int(.6*SR);x[-f:]*=np.linspace(1,0,f)[:,None]**1.5
    r=np.sqrt((x**2).mean());x=np.tanh(x/r*.22*1.1);x*=pk/abs(x).max()
    open(name+'.raw','wb').write(x.astype('<f4').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','2','-i',name+'.raw','-af','highpass=f=230,highpass=f=230,lowpass=f=9000','-b:a','96k','/home/claude/fugu3/'+name+'.mp3'])
    e=[round(20*np.log10(np.sqrt((x[i:i+SR//4]**2).mean())+1e-6)) for i in range(0,n-SR//4,SR//4)]
    S=np.abs(np.fft.rfft(x[:,0]))**2;fr=np.fft.rfftfreq(n,1/SR);b=[round(10*np.log10(S[(fr>=a)&(fr<c)].sum()/S.sum()+1e-9)) for a,c in((0,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,9000))]
    print(name,'env',e,'bands',b)
