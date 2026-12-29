# 効果音を se.dat にまとめ直す。前の se.dat(36.5秒まで)のうしろに、/tmp/sfx/*.mp3 を2.6秒(長いものは3.4秒)おきに足す。使い方: python3 mkse.py 前のse.dat 出力 名前=ファイル ...
import sys,subprocess,numpy as np
sr=44100
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
x=load(sys.argv[1])[:int(36.5*sr)];parts=[x];t=37.0;parts.append(np.zeros(int(37.0*sr)-len(x),np.float32));out=[]
for a in sys.argv[3:]:
    k,f=a.split('=');y=load(f);m=np.abs(y);pk=m.max();i=max(0,int(np.argmax(m>pk*.06))-60);y=y[i:];e=np.where(np.abs(y)>pk*.012)[0][-1];y=y[:e+1]*(.9/pk);n=min(len(y),int(.02*sr));y[-n:]*=np.linspace(1,0,n)
    d=len(y)/sr;slot=max(2.6,d+.9) if d>1.6 else 2.0;parts.append(np.concatenate([y,np.zeros(int(slot*sr)-len(y),np.float32)]));out.append('%s:[%.1f,%.3f]'%(k,t,d));t=round(t+int(slot*sr)/sr,4)
z=np.concatenate(parts);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','128k','-f','mp3',sys.argv[2]],input=z.astype(np.float32).tobytes(),check=True);print(','.join(out))
