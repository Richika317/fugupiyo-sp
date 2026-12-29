# リスの膜と、カメレオンのすける体(ghost.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,540))
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    g.evaluate("window.__sky=0;cfg.stage=0;cfg.slots.forEach((s,i)=>{s.r=i<2?'cpu':'off'});cfg.slots[0].c=CH.findIndex(x=>x.n==='リス');cfg.slots[1].c=CH.findIndex(x=>x.n==='カメレオン');think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=true;0")
    for i,cl in enumerate((0,90)):
        g.evaluate("(()=>{const[a,b]=W.fs;a.x=230;a.y=-130;a.vx=3;a.vy=1.5;a.on=null;b.x=W.sol[0].w+27;b.y=50;b.vx=b.vy=0;b.on=null;a.inv=b.inv=0;a.frz=b.frz=a.pf=b.pf=0;b.cl=%d;W.camInit=false})()"%cl);g.wait_for_timeout(900);g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(i*960,0))
    o.save('/home/claude/t/ghost.png');print(er)
