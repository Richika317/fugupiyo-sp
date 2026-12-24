# 相性表のまとめ: python3 ../t/matchrep.py 出力.json
import json,sys,math
D=json.load(open(sys.argv[1]));N=D['names'];n=len(N);w=[[None]*n for _ in N];C=[[0]*n for _ in N]
for k,(x,m) in D['r'].items():
    a,b=map(int,k.split(','))
    if m: w[a][b]=x/m;w[b][a]=1-x/m;C[a][b]=C[b][a]=m
av=[sum(v for v in r if v is not None)/max(1,sum(v is not None for v in r)) for r in w]
o=sorted(range(n),key=lambda i:-av[i])
print('組',len(D['r']),'試合',sum(m for _,m in D['r'].values()))
print('平均勝率:',' '.join('%s%.0f'%(N[i],av[i]*100) for i in o))
E=sorted(((w[a][b],a,b,C[a][b]) for a in range(n) for b in range(n) if w[a][b] is not None and w[a][b]>.5),reverse=True)
for t in(.7,.75,.8,.85,.9): print('%d%%以上の組'%(t*100),sum(e[0]>=t for e in E))
print('かたよった組:',' / '.join('%s→%s %.0f'%(N[a],N[b],v*100) for v,a,b,_ in E[:40]))
s2=sum((e[0]-.5)**2 for e in E)/len(D['r']);print('ばらつき(実測) %.1f 運だけなら %.1f'%(100*math.sqrt(s2),100*math.sqrt(sum(.25/m for _,m in D['r'].values() if m)/len(D['r']))))
