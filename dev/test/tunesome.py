# 何匹かだけ強さを直す: python3 ../t/tunesome.py 回数 1組の試合数 名前,名前,...  (fugu3 の中で)
import json,re,subprocess,sys,os
T=sys.argv[3].split(',');q=.45;last={}
for it in range(int(sys.argv[1])):
    s=open('sim.js',encoding='utf-8').read();N=re.findall(r"^ mk\('([^']+)'",s,re.M);I={N.index(x) for x in T}
    json.dump([[a,b] for a in range(len(N)) for b in range(a) if a in I or b in I],open('/tmp/ts_l.json','w'))
    if os.path.exists('/tmp/ts.json'): os.remove('/tmp/ts.json')
    subprocess.run(['node','/home/claude/t/match.js','sim.js','/tmp/ts.json',sys.argv[2],'/tmp/ts_l.json'],check=True,stdout=subprocess.DEVNULL)
    D=json.load(open('/tmp/ts.json'));w={x:0 for x in N};n={x:0 for x in N}
    for k,(x,m) in D['r'].items():
        a,b=map(int,k.split(','));w[N[a]]+=x;w[N[b]]+=m-x;n[N[a]]+=m;n[N[b]]+=m
    r={x:w[x]/n[x] for x in T};print(it,' '.join('%s%.0f'%(x,r[x]*100) for x in T),flush=True)
    if it==int(sys.argv[1])-1: break
    L=s.split('\n')
    for i,l in enumerate(L):
        m=re.match(r" mk\('([^']+)'",l)
        if not m or m[1] not in T or abs(.5-r[m[1]])<.025: continue
        e=.5-r[m[1]]
        for key,g,lo,hi in(('wt',.8,.5,1.3),('pw',1.2,.2,1.8)):
            l=re.sub(r'([{,]%s:)([\d.]+)'%key,lambda v:v[1]+'%.3f'%max(lo,min(hi,float(v[2])*(1+e*q*g))),l,count=1)
        L[i]=l
    open('sim.js','w',encoding='utf-8').write('\n'.join(L))
