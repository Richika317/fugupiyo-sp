# 強さを直す(ユーザーの希望のやり方、2026-12-29): python3 ../t/balance.py rr.jsの結果.txt [強さ=.6]   (fugu3 の中で)
# 動かすのは4つだけ: うんちゲージのたまりやすさ(rg と air を同じ倍率で。地上と空中の比は動物の暮らし方なので変えない)、ゲージの数(gm)、移動速度(kick)、うんちの威力(pw)
# 長所は下げない。強すぎるキャラは短所を深く、弱すぎるキャラは長所をのばす。重さ(体重どおり)は動かさない
# 軽い動物(wt<.9): 長所=移動速度とたまりやすさ、短所=威力とゲージの数。重い動物(wt>1.1): 長所=威力とゲージの数、短所=移動速度とたまりやすさ。まん中は、今の数字がふつうより上なら長所、下なら短所
import re,sys,math
K=float(sys.argv[2]) if len(sys.argv)>2 else .6
SKIP={'ユニコーン','ヒトデ'}
s=open('sim.js',encoding='utf-8').read();W={};out=[]
for l in open(sys.argv[1],encoding='utf-8'):
    m=re.match(r"^(\S+) \S+ (\d+) \d+ \d+$",l.strip())
    if m:W[m.group(1)]=int(m.group(2))/100
def fmt(v):return ('%.3f'%v).rstrip('0').rstrip('.')
for n,w in W.items():
    if n in SKIP or abs(w-.5)<.04:continue
    a=re.search(r"^ mk\('%s'.*$"%n,s,re.M).group(0);b=a
    g=lambda k,d=1:float((re.search(r"\b%s:([0-9.]+)"%k,b) or [0,d])[1])
    def put(k,v):
        global b
        b=re.sub(r"\b%s:[0-9.]+"%k,"%s:%s"%(k,v),b) if re.search(r"\b%s:"%k,b) else re.sub(r"\}\)([,\]];?)$",r",%s:%s})\1"%(k,v),b)
    wt=g('wt');pw,kick,gm,rg,air=g('pw'),g('kick'),g('gm',5),g('rg'),g('air');tempo=math.sqrt(rg*air)
    if wt<.9:good={'kick':1,'tempo':1,'pw':0,'gm':0}
    elif wt>1.1:good={'kick':0,'tempo':0,'pw':1,'gm':1}
    else:good={'kick':kick>=1,'tempo':tempo>=1,'pw':pw>=.95,'gm':gm>=5}
    up=w<.5;f=min(1.3,max(.77,1+(.5-w)*K));ch=[]
    L=[k for k in good if bool(good[k])==up]
    if not L:L=['pw'] if up else ['tempo']
    for k in L:
        if k=='pw':nv=min(1.8,max(.15,pw*f));ch.append('威力 %.2f→%.2f'%(pw,nv));put('pw',fmt(nv))
        if k=='kick':nv=min(1.45,max(.7,kick*f));ch.append('移動 %.2f→%.2f'%(kick,nv));put('kick',fmt(nv))
        if k=='tempo':
            f2=min(f,3/rg,2.6/air) if f>1 else max(f,.25/rg,.25/air);put('rg',fmt(rg*f2));put('air',fmt(air*f2));ch.append('たまりやすさ ×%.2f'%f2)
        if k=='gm' and abs(w-.5)>.1:
            nv=min(10,max(2,gm+(1 if up else -1)))
            if nv!=gm:put('gm','%d'%nv);ch.append('ゲージ %d→%d'%(gm,nv))
    if b!=a:s=s.replace(a,b);out.append('%s(%d%%) %s'%(n,w*100,', '.join(ch)))
open('sim.js','w',encoding='utf-8').write(s);print('\n'.join(out));print('直した数',len(out))
