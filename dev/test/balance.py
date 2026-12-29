# 強さを直す(ユーザーの希望のやり方、2026-12-29): python3 ../t/balance.py rr.jsの結果.txt [強さ=.6]   (fugu3 の中で)
# 動かすのは: うんちゲージのたまりやすさ(rg と air を同じ倍率。地上と空中の比は動物の暮らし方なので変えない)、ゲージの数(gm)、移動速度(kick)、うんちの威力・ふっとばし(pw)、体当たりの威力・ふっとばし(ram)、うんちのあたえる％(pd)、体当たりのあたえる％(rd)
# 動物のイメージを損なわない: kick、pw、ram は image.py のわくの中だけで動かす(速い動物は速いまま、重い動物は強いまま)
# 長所は下げない・短所は上げない: 強すぎるキャラは長所(わくが上のもの)をさわらず、ほかを下げる。弱すぎるキャラは短所(わくが下のもの)をさわらず、ほかを上げる。重さ(体重どおり)は動かさない
import re,sys,math
sys.path.insert(0,'/home/claude/t')
from image import *
K=float(sys.argv[2]) if len(sys.argv)>2 else .6
s=open('sim.js',encoding='utf-8').read();W={};out=[]
for l in open(sys.argv[1],encoding='utf-8'):
    m=re.match(r"^(\S+) \S+ (\d+) \d+ \d+$",l.strip())
    if m:W[m.group(1)]=int(m.group(2))/100
TOP={'kick':'fast','pw':'strong','ram':'strong'};BOT={'kick':'slow','pw':'weak','ram':'weak'}
for n,w in W.items():
    if n in SKIP or abs(w-.5)<.04:continue
    a=row(s,n);b=a;c=cls(n,a);L=lim(n,a);up=w<.5;f=min(1.3,max(.77,1+(.5-w)*K));ch=[]
    for k in('kick','pw','ram'):
        if (not up and c[k]==TOP[k]) or (up and c[k]==BOT[k] and get(a,'wt')>=.9):continue   # 軽い動物だけは、弱いときに短所のわくの中でも上げてよい
        v=get(b,k);nv=min(L[k][1],max(L[k][0],v*f))
        if abs(nv-v)>1e-4:b=put(b,k,nv);ch.append('%s %.2f→%.2f'%({'kick':'移動','pw':'うんち','ram':'体当たり'}[k],v,nv))
    for k,nm in(('pd','うんちの％'),('rd','体当たりの％')):   # あたえる％(ふっとばしは変えない)。どの動物も .7〜1.35 の中で動かしてよい
        v=get(b,k);nv=min(1.35,max(.7,v*f))
        if abs(nv-v)>1e-4:b=put(b,k,nv);ch.append('%s %.2f→%.2f'%(nm,v,nv))
    rg,air=get(b,'rg'),get(b,'air')
    if n!='ユニコーン':
        f2=min(f,3/rg,2.6/air) if f>1 else max(f,.25/rg,.25/air)
        if abs(f2-1)>1e-3:b=put(put(b,'rg',rg*f2),'air',air*f2);ch.append('たまりやすさ ×%.2f'%f2)
    if abs(w-.5)>.15:
        gm=get(b,'gm',5);nv=min(10,max(2,gm+(1 if up else -1)))
        if nv!=gm:b=put(b,'gm','%d'%nv);ch.append('ゲージ %d→%d'%(gm,nv))
    if b!=a:s=s.replace(a,b);out.append('%s(%d%%) %s'%(n,w*100,', '.join(ch)))
open('sim.js','w',encoding='utf-8').write(s);print('\n'.join(out));print('直した数',len(out))
