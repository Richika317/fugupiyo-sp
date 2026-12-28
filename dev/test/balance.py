# 強さを直す(ユーザーの希望のやり方): 長所は下げない。強すぎるキャラは短所を深く、弱すぎるキャラは長所をのばす。重さ(体重どおり)は動かさない
# python3 ../t/balance.py rr.jsの結果.txt [強さ=.5]   (fugu3 の中で)
# 軽い動物(wt<.9)は「すばやさ」(反動、たまる速さ)がいつも長所、重い動物(wt>1.1)は「すばやさ」と撃つ間隔がいつも短所
import re,sys
K=float(sys.argv[2]) if len(sys.argv)>2 else .5
SKIP={'ユニコーン','ヒトデ'}  # ユーザーが数字を決めたキャラ
DEF=dict(pw:=1,kick=1,rg=1,air=1,cd=14) if False else {'pw':1,'kick':1,'rg':1,'air':1,'cd':14}
LIM={'pw':(.15,1.7),'kick':(.72,1.4),'rg':(.3,2.8),'air':(.3,2.2),'cd':(4,44)}
W={}
for l in open(sys.argv[1],encoding='utf-8'):
    m=re.match(r"^(\S+) \S+ (\d+) \d+ \d+$",l.strip())
    if m:W[m.group(1)]=int(m.group(2))/100
s=open('sim.js',encoding='utf-8').read();out=[]
for n,w in W.items():
    if n in SKIP or abs(w-.5)<.04:continue
    a=re.search(r"^ mk\('%s'.*$"%n,s,re.M).group(0);b=a
    get=lambda k:float((re.search(r"\b%s:([0-9.]+)"%k,b) or [0,DEF[k]])[1])
    wt=float(re.search(r"\bwt:([0-9.]+)",a)[1]);f=min(1.3,max(.77,1+(.5-w)*K));ch=[]
    for k in('pw','kick','rg','air','cd'):
        v=get(k);good=(v<DEF[k]) if k=='cd' else (v>DEF[k]*(.95 if k=='pw' else 1)+1e-9)
        if k!='pw' and wt<.9 and k!='cd':good=True
        if k!='pw' and wt>1.1:good=False
        if (w<.5)!=good:continue            # 弱いときは長所だけ、強いときは短所だけ
        nv=v/f if k=='cd' else v*f;nv=min(LIM[k][1],max(LIM[k][0],nv))
        if k=='cd':nv=round(nv)
        if abs(nv-v)<1e-6:continue
        t=('%d'%nv) if k=='cd' else ('%.3f'%nv).rstrip('0').rstrip('.')
        b=re.sub(r"\b%s:[0-9.]+"%k,"%s:%s"%(k,t),b) if re.search(r"\b%s:"%k,b) else re.sub(r"\}\)([,\]];?)$",r",%s:%s})\1"%(k,t),b);ch.append('%s %.2f→%s'%(k,v,t))
    if not ch and w<.5:   # のばせる長所がない弱いキャラは、うんちの強さをのばす
        v=get('pw');nv=min(LIM['pw'][1],v*f);t=('%.3f'%nv).rstrip('0').rstrip('.');b=re.sub(r"\bpw:[0-9.]+","pw:"+t,b) if 'pw:' in b else re.sub(r"\}\)([,\]];?)$",r",pw:%s})\1"%t,b);ch.append('pw %.2f→%s'%(v,t))
    if b!=a:s=s.replace(a,b);out.append('%s(%d%%) %s'%(n,w*100,', '.join(ch)))
open('sim.js','w',encoding='utf-8').write(s);print('\n'.join(out));print('直した数',len(out))
