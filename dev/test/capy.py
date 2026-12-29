# カピバラの頭のうんちと、落ちてくる巨大うんち(capy.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[]
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    g.evaluate("window.__sky=0;cfg.stage=0;cfg.team=0;cfg.slots.forEach((s,i)=>{s.r=i<2?'cpu':'off'});cfg.slots[0].c=CH.findIndex(x=>x.n==='カピバラ');cfg.slots[1].c=0;think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=true;0")
    g.evaluate("(()=>{const[a,b]=W.fs;a.x=-120;b.x=150;a.y=b.y=-27;a.inv=b.inv=0;a.frz=b.frz=a.pf=b.pf=0;a.n=2;const q=spawnPoo(a,Math.PI/2,2,0,0,54);q.x=150;q.y=-190;q.vx=q.vy=0;q.st=4;q.tg=b.i;W.camInit=false})()");g.wait_for_timeout(1000);g.screenshot(path='/home/claude/t/capy.png');print(er)
