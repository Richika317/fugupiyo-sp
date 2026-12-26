# 相性表を CSV にする: python3 ../t/matchcsv.py 出力.json [上書きする出力.json] matchups.csv
import json,sys
D=json.load(open(sys.argv[1]));N=D['names'];n=len(N)
for f in sys.argv[2:-1]: D['r'].update(json.load(open(f))['r'])
w=[[None]*n for _ in N]
for k,(x,m) in D['r'].items():
    a,b=map(int,k.split(','))
    if m: w[a][b]=x/m*100;w[b][a]=100-x/m*100
L=['勝率％(行のキャラが列のキャラに),平均,'+','.join(N)];A=[]
for i,r in enumerate(w):
    v=[x for x in r if x is not None];a=sum(v)/len(v);A.append((round(a,1),N[i]))
    L.append('%s,%.1f,'%(N[i],a)+','.join('' if x is None else '%.0f'%x for x in r))
open(sys.argv[-1],'w',encoding='utf-8-sig',newline='').write('\n'.join(L)+'\n')
A.sort();print('低い',A[:8],'高い',A[-8:])
