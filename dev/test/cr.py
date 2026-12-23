exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); g=ctx(b,viewport={'width':900,'height':640}).new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000); g.wait_for_timeout(6000)
    g.click('#vHome .snd'); g.wait_for_timeout(1500); g.click('#sndX'); print(g.evaluate("Object.keys(CB).map(k=>k+':'+(CB[k].duration||CB[k]))"))
    g.evaluate("window.L=[];const c0=crowd;crowd=function(k,...a){L.push(k+'@'+W.t);c0(k,...a)};cfg.slots.forEach((s,i)=>{s.r=i<2?'cpu':'off'});cfg.slots[0].c=1;cfg.slots[1].c=7;cfg.stock=2;start()")
    for i in range(16):
        g.wait_for_timeout(5000)
        if g.evaluate("W.over"): break
    g.wait_for_timeout(1500); print(g.evaluate("[W.t,L]")); 
    g.evaluate("cfg.stage=0;$('resD').hidden=true;start();W.cd=0;think=()=>Z;const f=W.fs[0];f.x=-100;f.y=-560;f.vx=f.vy=0;f.stun=60;W.camInit=false;paused=true"); g.wait_for_timeout(500); g.screenshot(path='/home/claude/t/v2.png'); print(er)
