import sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':960,'height':540});c.route('**/fonts.g*/**',lambda r:r.abort());g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_' not in m.text else None);g.goto('http://localhost:8124/',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W')
    im=[]
    def s():g.screenshot(path='/tmp/q.png');im.append(Image.open('/tmp/q.png').convert('RGB'))
    J="([st,t])=>{window.__env0=1;cfg.lock=false;cfg.gq=1;cfg.stage=st;cfg.slots=[{c:0,r:'you'},{c:36,r:'cpu'},{c:20,r:'cpu'},{c:78,r:'cpu'}];start();paused=true;W.cd=0;W.fs.forEach((f,i)=>{f.rate=[12,67,118,150][i];f.x=-240+i*160;f.y=-27;f.inv=0});W.t=t;for(let i=0;i<13;i++)render();0}"
    for st,t in((0,300),(0,1300),(0,2300),(1,300),(1,1200),(1,2100),(1,3000)):g.evaluate(J,[st,t]);g.wait_for_timeout(300);s()
    F="(js)=>{const st=n=>{for(let i=0;i<n;i++){step();render()}};window.th0=window.th0||think;think=()=>Z;paused=false;eval(js);paused=true;think=th0;0}"
    g.evaluate(J,[0,300]);g.evaluate(F,"W.fs[1].x=W.fs[2].x-60;W.fs[1].vx=15;st(4)");s()
    g.evaluate(F,"st(14)");s()
    g.evaluate(J,[1,300]);g.evaluate(F,"W.fs[3].x=B.r+3;W.fs[3].y=-300;st(8)");s()
    g.evaluate(J,[0,300]);g.evaluate(F,"W.fs[3].x=101;W.fs[3].y=B.t-3;st(24)");s();g.evaluate(F,"st(38)");s()
    g.evaluate(J,[0,300]);g.evaluate(F,"W.fs[3].x=100;W.fs[3].y=B.t-3;st(12)");s()
    g.evaluate(J,[0,300]);g.evaluate(F,"W.fs[2].dead=W.fs[3].dead=true;W.fs[1].stock=1;W.fs[1].rate=150;st(20);knock(W.fs[1],.9,-.4,14,0,10);st(5)");s();g.evaluate(F,"st(5)");s();g.evaluate(F,"st(16)");s()
    print(er[:5])
o=Image.new('RGB',(1920,1350))
for i,q in enumerate(im):o.paste(q.resize((480,270)),(i%4*480,i//4*270))
o.save('/home/claude/t/sky.png')
