exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); g=ctx(b,viewport={'width':700,'height':500}).new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); g.wait_for_timeout(4000)
    g.evaluate("rd.render=()=>{};cfg.lock=false;cfg.slots[0].c=0;cfg.slots[0].r='you';start();think=()=>Z;W.cd=0;window.n=0;const o=shoot;shoot=(f,c)=>{if(f.hu>=0)n++;return o(f,c)};0")
    for name,dn,up in(('スペース＋右を押しっぱなし',lambda:(g.keyboard.down('ArrowRight'),g.keyboard.down('Space')),lambda:(g.keyboard.up('ArrowRight'),g.keyboard.up('Space'))),('左クリック押しっぱなし',lambda:(g.mouse.move(650,100),g.mouse.down()),lambda:g.mouse.up())):
        dn(); g.wait_for_timeout(500); g.evaluate("W.fs[0].stock=5;W.fs[0].x=3000;0"); g.wait_for_function("W.fs[0].frz>0",timeout=20000); g.evaluate("n=0"); x=g.evaluate("W.fs[0].x")
        if 'スペース' in name:
            for i in range(8): g.evaluate("dispatchEvent(new KeyboardEvent('keydown',{code:'Space',repeat:true}))"); g.wait_for_timeout(100)
        g.wait_for_function("W.fs[0].on||W.fs[0].stock<4",timeout=20000); print(name,'→ 撃った数',g.evaluate('n'),'横のずれ',round(g.evaluate("W.fs[0].x")-x,1),'残機',g.evaluate("W.fs[0].stock")); up()
        g.wait_for_timeout(300); g.evaluate('n=0'); g.keyboard.press('Space'); g.wait_for_timeout(400); print(' 押し直すと',g.evaluate('n'))
    print(er)
