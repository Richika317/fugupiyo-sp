# 上に飛んで星になる演出と、画面にぶつかる演出(star.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=ctx(b,viewport={'width':960,'height':540}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(2000)
    o=Image.new('RGB',(960*4,540*4))
    for row,(st,kind) in enumerate(((0,'fly'),(1,'fly'),(0,'scr'),(1,'scr'))):
        g.evaluate("window.__sky=%d;cfg.stage=%d;cfg.slots.forEach((s,i)=>{s.r=i<2?'cpu':'off'});cfg.slots[0].c=7;cfg.slots[1].c=50;think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=true"%(row%2,st));g.wait_for_timeout(400)
        g.evaluate("(k=>{const f=W.fs[0];f.x=%d;f.y=B.t-5;f.by=1;const r=Math.random;window.__k=k;const x0=clamp(f.x,B.l,B.r);miss(f);const e=W.fx.find(p=>p.k==='fly'||p.k==='scr');e.k=k;window.__f=f;window.__t=W.t})('%s')"%(120 if kind=='fly' else -200,kind))
        for col,t in enumerate((14,36,52,84) if kind=='fly' else (10,34,46,56)):
            g.evaluate("(t=>{while(W.t-__t<t){step()}})(%d)"%t);g.wait_for_timeout(250);g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(col*960,row*540))
            print(kind,st,t,g.evaluate("[__f.out,W.fx.filter(p=>p.k==='fly'||p.k==='scr').map(p=>+p.l.toFixed(2))]"))
    o.resize((1920,1080)).save('/home/claude/t/star.png');print(er)
