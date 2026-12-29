# 数字を手で直す: python3 ../t/setk.py 名前 キー=値 キー=値 …  (fugu3 の中で)
import re,sys
s=open('sim.js',encoding='utf-8').read();n=sys.argv[1];a=re.search(r"^ mk\('%s'.*$"%n,s,re.M).group(0);b=a
for kv in sys.argv[2:]:
    k,v=kv.split('=');b=re.sub(r"\b%s:[0-9.]+"%k,"%s:%s"%(k,v),b) if re.search(r"\b%s:"%k,b) else re.sub(r"\}\)([,\]];?)$",r",%s:%s})\1"%(k,v),b)
open('sim.js','w',encoding='utf-8').write(s.replace(a,b))
