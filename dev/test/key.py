exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); g=ctx(b,viewport={'width':900,'height':640}).new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); g.wait_for_timeout(5000)
    g.evaluate("cfg.slots[1].r='cpu';cfg.slots[0].r='you';cfg.slots[0].c=0;menu('local');dropCoin();cfg.slots[0].c=0"); g.click('#go'); g.wait_for_timeout(400)
    g.evaluate("window.n=0;const o=shoot;shoot=(f,c)=>{const a=o(f,c);if(f.hu>=0&&a!==false){n++;window.lc=[c.ax,c.ay]}return a};think=()=>Z;W.cd=0;window.rset=()=>{const f=W.fs[0];Object.assign(f,{x:-60,y:-300,vx:0,vy:0,g:5,cool:0,stun:0,hs:0,stock:99,dead:false,out:0});W.fs[1].stock=99;W.fs[1].x=250;n=0;lc=null};0")
    def t(name,keys,hold=80):
        g.evaluate('rset()')
        for k in keys: g.keyboard.down(k)
        g.wait_for_timeout(60); g.keyboard.down("Space"); g.wait_for_timeout(max(hold,260)); r=g.evaluate("[W.fs[0].vx.toFixed(1),W.fs[0].vy.toFixed(1),n,JSON.stringify(lc)]"); g.keyboard.up('Space'); [g.keyboard.up(k) for k in keys]; g.wait_for_timeout(200); print(name,r)
    for a in(('右',['ArrowRight']),('左',['ArrowLeft']),('上',['ArrowUp']),('下',['ArrowDown']),('右上',['ArrowRight','ArrowUp']),('なし',[])): t(*a)
    t('長押し(右)',['ArrowRight'],1500)
    g.evaluate("cfg.kd=1"); t('うんち向き・右',['ArrowRight']); g.evaluate("cfg.kd=0")
    g.evaluate('rset()'); g.keyboard.down('ArrowRight'); g.wait_for_timeout(200); g.evaluate("window.st0=step;step=()=>{};0"); g.wait_for_timeout(150); g.keyboard.down('ArrowRight'); print(g.evaluate("KY.on+' '+mouse.on")); g.evaluate("mouse.on=false;KY.on=true;curUI();render();window.shot=1;0"); g.screenshot(path='/home/claude/t/v2.png'); print(g.evaluate("({on:KY.on,mouse:mouse.on,cur:$('cur').hidden,sel:getSelection().toString(),sc:scrollY})")); g.evaluate("step=st0;0"); g.keyboard.up('ArrowRight')
    import base64; open('/home/claude/t/v2.png','wb').write(base64.b64decode(g.evaluate("(()=>{const o=step;step=()=>{};mouse.on=false;KY.on=true;KY.x=1;KY.y=-1;render();const c=document.createElement('canvas');c.width=ov.width;c.height=ov.height;const q=c.getContext('2d');q.fillStyle='#345';q.fillRect(0,0,9999,9999);rd.render(sc,cam);q.drawImage(gl,0,0,c.width,c.height);q.drawImage(ov,0,0);step=o;return c.toDataURL().split(',')[1]})()")))
    g.evaluate("W.fs[1].stock=1;W.fs[1].x=2000;W.fs[0].x=0;W.fs[0].y=-60;window.bmN=0;window.lgs=[];const bm=beginMatch;beginMatch=w=>{bmN++;lgs.push(Math.round(performance.now()-dlgAt));return bm(w)};0")
    for i in range(70):
        g.keyboard.down('Space'); g.wait_for_timeout(20); g.keyboard.up('Space'); g.wait_for_timeout(40)
        if g.evaluate("!$('resD').hidden"): break
        g.evaluate("W.fs[0].x=0;W.fs[0].y=-60;0")
    for i in range(20): g.keyboard.press('Space'); g.wait_for_timeout(60)
    print('結果画面で連打',g.evaluate("[!$('resD').hidden,bmN,lgs]")); g.wait_for_timeout(1200); g.keyboard.press('Space'); g.wait_for_timeout(300); print('少し待って押す',g.evaluate("[!$('resD').hidden,bmN]"))
    g.keyboard.press('p'); g.wait_for_timeout(200); print(g.inner_text('#kd')); g.click('#kd'); print(g.inner_text('#kd')); g.screenshot(path='/home/claude/t/v1.png'); print(er)
