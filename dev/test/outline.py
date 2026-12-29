# 自分の色のふちどりと、頭の上の 1P・CPU(outline.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,1620))
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' else None);g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    for i in range(6):
        g.evaluate("window.__sky=%d;cfg.stage=%d;cfg.slots.forEach((s,i)=>{s.r=i<%d?(i?'cpu':'you'):'off';s.c=(%d+i*11)%%CH.length});think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=true;0"%(i%2,i%2,(4,4,8,8,2,2)[i],i*7))
        g.evaluate("(()=>{const n=W.fs.length;W.fs.forEach((f,i)=>{f.x=(i-(n-1)/2)*(n>4?95:130);f.y=-60-(i%%2)*%d;f.inv=0;f.frz=f.pf=f.rv=0});W.camInit=false})()"%(300 if i==3 else 70));g.wait_for_timeout(1100);g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(i%2*960,i//2*540))
    o.save('/home/claude/t/outline.png');print(er[:4])
