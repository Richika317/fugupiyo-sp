# 全組み合わせの勝率から、重さ(wt)と威力(pw)を少しずつ直す: python3 ../t/tune.py [回数]  (fugu3 の中で)
# ユニコーンとヒトデはユーザーが決めた強さなので動かさない
import json,re,subprocess,sys,os
FIX={'ユニコーン','ヒトデ'}
for it in range(int(sys.argv[1]) if len(sys.argv)>1 else 4):
    o='/tmp/tune.json'
    if os.path.exists(o): os.remove(o)
    subprocess.run(['node','/home/claude/t/match.js','sim.js',o,'8'],check=True,stdout=subprocess.DEVNULL)
    D=json.load(open(o));N=D['names'];w=[0]*len(N);n=[0]*len(N)
    for k,(x,m) in D['r'].items():
        a,b=map(int,k.split(','));w[a]+=x;w[b]+=m-x;n[a]+=m;n[b]+=m
    r=[x/y for x,y in zip(w,n)];s=open('sim.js').read().split('\n');q=[.5,.4,.32,.25][min(it,3)]
    for i,l in enumerate(s):
        m=re.match(r" mk\('([^']+)'",l)
        if not m or m[1] in FIX: continue
        e=.5-r[N.index(m[1])]
        for key,g,lo,hi in(('wt',.8,.76,1.26),('pw',1.2,.2,1.8)):
            if not re.search(r'[{,]%s:'%key,l): l=l.replace("',{","',{%s:1,"%key,1).replace(',}','}')
            l=re.sub(r'([{,]%s:)([\d.]+)'%key,lambda v:v[1]+'%.3f'%max(lo,min(hi,float(v[2])*(1+e*q*g))),l,count=1)
        s[i]=l
    open('sim.js','w').write('\n'.join(s))
    z=sorted((round(x*100),y) for x,y in zip(r,N));print(it,'低い',z[:6],'高い',z[-5:],flush=True)
