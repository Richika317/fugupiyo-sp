# レースでバーストしたとき、カメラが演出の間その場に残るか
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':960,'height':540});g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    o=Image.new('RGB',(1920,1640));k=0
    for top in(1,0):
        g.evaluate("cfg.mode=1;cfg.stage=0;cfg.slots.forEach((s,i)=>s.r=i?'off':'you');cfg.slots[1].r='cpu';menu('local');start();W.cd=0;window.tickG0=1;0");g.wait_for_timeout(300)
        # 時間を自分で進める
        g.evaluate("window.requestAnimationFrame=()=>0;0");g.wait_for_timeout(100)
        r=g.evaluate("""top=>{const f=W.fs[0],L=[];f.rk=1;f.x=3000;f.y=-200;f.vx=f.vy=0;for(let i=0;i<90;i++){f.x=3000;f.y=-200;f.vx=f.vy=0;f.out=0;step();render()}
          f.x=3000+(top&2?0:0);f.y=top?B.t-5:B.b+5;f.vx=0;f.vy=0;const c0=W.cam.x;for(let i=0;i<130;i++){step();render();L.push([i,Math.round(W.cam.x-c0),f.out,f.frz])}window.LL=L;return L.filter(q=>q[0]%8===0).map(q=>q.join('/')).join(' ')}""",top);print('上へ' if top else '下へ','フレーム/カメラのずれ/out/frz',r)
        for n in(30,50):
            g.evaluate("([top,n])=>{const f=W.fs[0];for(let i=0;i<90;i++){f.x=3000;f.y=-200;f.vx=f.vy=0;f.out=f.frz=f.pf=0;f.rk=1;step();render()}W.fx=[];f.x=3000;f.y=top?B.t-5:B.b+5;for(let i=0;i<n;i++){step();render()}}",[top,n]);g.screenshot(path='/tmp/q.png');o.paste(Image.open('/tmp/q.png').convert('RGB'),((k%2)*960,(k//2)*545));k+=1
        g.reload(wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    o.save('/tmp/rc.png');print(er)
