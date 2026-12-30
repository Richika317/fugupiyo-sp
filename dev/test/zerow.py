# 画面の幅や高さが一瞬 0 になったとき(大きさ変更、最小化、回転)にクリックしても、試合がこわれない。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);bad=0
    for z in('innerWidth','innerHeight'):
        for m in range(5):
            g=ctx(b,viewport={'width':640,'height':400}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
            g.evaluate("m=>{cfg.mode=m;cfg.stage=0;cfg.slots.forEach((q,i)=>{q.r=i<4?(i?'cpu':'you'):'off'});start();W.cd=0;for(let i=0;i<20;i++)step();render();window.__h=1}",m)
            g.evaluate("z=>{const v=window[z];Object.defineProperty(window,z,{configurable:true,get:()=>window.__h?0:v})}",z);g.wait_for_timeout(120)
            g.evaluate("W.fs[0].g=3;W.fs[0].stun=0;W.fs[0].cool=0;W.fs[0].frz=0;mouse.q={s:-1,x:200,y:100,t:10};for(let i=0;i<30;i++)step();render();0");g.wait_for_timeout(120);g.evaluate("window.__h=0");g.wait_for_timeout(200)
            q=g.evaluate("[W.fs.every(f=>isFinite(f.x+f.y+f.vx+f.vy+f.rot)),isFinite(W.cam.x+W.cam.y+W.cam.s),VW,VH]");ok=q[0] and q[1] and not er and q[2]>0 and q[3]>0;bad+=not ok;print(z,'モード',m,'OK' if ok else 'こわれた',q,er[:1]);g.close()
    print('こわれた数',bad)
