# チーム戦の設定・試合・結果と、新しい見た目(teamui.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,1620));k=0
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    def shot():
        global k
        g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(k%2*960,k//2*540));k+=1
    g.evaluate("cfg.team=1;cfg.slots.forEach((s,i)=>{s.r='cpu';s.c=CH.findIndex(x=>x.n===['うずら','ヤマアラシ','ワニ','フラミンゴ'][i])});menu('local');0");g.wait_for_timeout(900);shot()
    g.evaluate("ruleUI()");g.wait_for_timeout(500);shot()
    g.evaluate("$('ruleD').hidden=true;window.__sky=0;think=()=>Z;start();W.cd=0;0");g.wait_for_timeout(1800)
    g.evaluate("(()=>{paused=true;const[a,b,c,d]=W.fs;for(const f of W.fs){f.frz=f.pf=0;f.inv=0}a.n=3;b.nd=3;c.nd=1;W.camInit=false})()");g.wait_for_timeout(900);shot()
    g.evaluate("(()=>{const[a,b,c,d]=W.fs;c.x=0;c.y=-150;c.on=null;b.x=60;b.y=-150;b.on=null;c.vx=9;b.vx=-1;c.vy=b.vy=0;b.nd=0;a.x=-200;d.x=230;for(let i=0;i<20;i++)step();shoot(d,{ax:-.3,ay:-1,ch:1});for(let i=0;i<9;i++)step()})()");g.wait_for_timeout(500);shot()
    g.evaluate("(()=>{paused=false;for(const i of[1,3]){W.fs[i].stock=1;W.fs[i].x=3000}})()");g.wait_for_timeout(6000);shot()
    g.evaluate("cfg.team=0;menu('local')");g.wait_for_timeout(600);shot()
    o.save('/home/claude/t/teamui.png');print(er)
