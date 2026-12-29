# 新しいうんちの見た目(seven.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,540))
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    o=Image.new('RGB',(1920,1620))
    g.evaluate("window.__sky=0;cfg.stage=0;cfg.slots.forEach((s,i)=>{s.r=i<2?'cpu':'off'});cfg.slots[0].c=0;cfg.slots[1].c=1;think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=true;0")
    for i,(n,k,ax,ay) in enumerate((('シマウマ',1,1,-.2),('シマウマ',2,1,-.2),('カニ',1,0,-1),('クジャク',7,1,-.2),('くま',1,1,-.2),('オウム',4,1,-.4))):
        g.evaluate("(()=>{const c=CH.findIndex(x=>x.n==='%s');const[a,b]=W.fs;a.s=CH[c];a.al=true;a.fan=0;a.mem=null;a.x=-150;a.y=-160;a.on=null;b.x=250;b.y=-27;a.inv=b.inv=0;a.frz=b.frz=a.pf=b.pf=0;for(let i=0;i<%d;i++){W.ps=[];a.g=a.s.gm;a.x=-150;a.y=-160;shoot(a,{ax:%s+i*.0,ay:%s-(a.s.memo?i*.6:0)})}for(let i=0;i<14;i++)for(const p of W.ps)movePoo(p);W.camInit=false})()"%(n,k,ax,ay));g.wait_for_timeout(700);g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(i%2*960,i//2*540))
    o.save('/home/claude/t/seven.png');print(er)
