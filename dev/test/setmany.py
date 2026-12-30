import re,sys
f=sys.argv[1];s=open(f).read()
for a in sys.argv[2:]:
    n,kv=a.split(':');i=s.index("mk('%s'"%n);j=s.index('\n',i);l=s[i:j]
    for q in kv.split(','):
        k,v=q.split('=');l2=re.sub(r'(?<=[{,])%s:[-\d.]+'%k,'%s:%s'%(k,v),l);l2=l2 if l2!=l or re.search(r'[{,]%s:%s[,}]'%(k,v),l) else re.sub(r'\}\)',',%s:%s})'%(k,v),l,1);l=l2
    s=s[:i]+l+s[j:]
open(f,'w').write(s)
