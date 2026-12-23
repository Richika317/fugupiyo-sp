import json,re
L=open('sim.js').read().split('\n'); J=json.load(open('/home/claude/t/auto.json'))
for n,wt,pw,w in J:
    i=[k for k,x in enumerate(L) if x.startswith(" mk('%s'"%n)][0]
    for key,v in(('wt',wt),('pw',pw)):
        if re.search(r'[{,]%s:'%key,L[i]): L[i]=re.sub(r'([{,])%s:[\d.]+'%key,r'\g<1>%s:%s'%(key,v),L[i],count=1)
        else: L[i]=L[i].replace("',{","',{%s:%s,"%(key,v),1)
    L[i]=L[i].replace(',}','}')
open('sim.js','w').write('\n'.join(L)); J.sort(key=lambda x:x[3]); print(J[:6],J[-6:])
