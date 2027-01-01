# ゴリラの長押し(マウス・キーボード)と、特技だらけの8人オンライン
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
MOCK=open('/home/claude/t/net.py').read().split("MOCK='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); c=ctx(b,viewport={'width':900,'height':600}); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); g.wait_for_function('typeof menu==="function"&&!!W')
    g.evaluate("cfg.lock=false;cfg.stage=0;cfg.slots=[{c:CH.findIndex(c=>c.n==='ゴリラ'),r:'you'},{c:0,r:'cpu'},{c:7,r:'off'},{c:10,r:'off'}];start();W.cd=0;rd.render=()=>{};think=()=>Z;window.L=[];const s0=shoot;shoot=(f,c)=>{const r=s0(f,c);if(f.hu>=0)L.push([+(c.ch||0).toFixed(2),Math.round(W.ps[W.ps.length-1].r),+c.ax.toFixed(2)]);return r};0")
    R="W.fs[0].x=0;W.fs[0].y=-27;W.fs[0].vx=W.fs[0].vy=0;W.fs[0].g=5;W.fs[1].x=300;W.fs[1].inv=999;W.ps=[];0"
    g.mouse.move(800,250)
    for ms in(20,500,1500):
        g.evaluate(R); g.mouse.down(button='right'); g.wait_for_timeout(ms); h=g.evaluate('W.fs[0].hold'); g.mouse.up(button='right'); g.wait_for_timeout(500); print('右',ms,'ミリ秒: ため',h,'→',g.evaluate('L.splice(0)'))
    g.evaluate(R); g.mouse.down(); g.wait_for_timeout(60); g.mouse.up(); g.wait_for_timeout(400); print('左クリック(飛ぶ)',g.evaluate('L.splice(0)'))
    for ms in(40,900):
        g.evaluate(R); g.keyboard.down('ArrowLeft'); g.keyboard.down('Space'); g.wait_for_timeout(ms); g.keyboard.up('Space'); g.wait_for_timeout(500); g.keyboard.up('ArrowLeft'); print('スペース',ms,g.evaluate('L.splice(0)'))
    g.evaluate("think=null;0"); g.close()
    c=ctx(b,viewport={'width':520,'height':400}); c.add_init_script(MOCK); A,B=c.new_page(),c.new_page()
    for n,q in(('A',A),('B',B)):
        q.on('pageerror',lambda e,n=n:er.append(n+str(e))); q.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); q.wait_for_function('typeof menu==="function"&&!!W'); q.evaluate("cfg.name='%s';cfg.lock=false;rd.render=()=>{}"%n); q.click('#online'); q.wait_for_timeout(500)
    A.click('#mkRoom'); A.wait_for_selector('.code',timeout=9000); code=A.inner_text('#selHead .code'); B.fill('#cd',code); B.click('#joinRoom'); B.wait_for_function("view==='room'",timeout=9000); B.wait_for_timeout(500); B.click('[aria-label=ゴリラ]'); B.wait_for_timeout(400); [A.click('.step button[aria-label="1人ふやす"]') for _ in range(8-A.evaluate("slotsNow().length"))]; A.wait_for_timeout(900)
    A.evaluate("window.w0=world;world=(s,d)=>{const N=['ペンギン','ゴリラ','アヒル','リス','いぬ','チョウ','ダチョウ','ハクチョウ'].map(n=>CH.findIndex(c=>c.n===n));if(!d)s.forEach((q,i)=>{if(i!==1){q.c=N[i];NET.h.sl[i]&&(NET.h.sl[i].c=N[i])}});return w0(s,d)};0")
    A.click('#go'); B.click('#go'); B.wait_for_function("mode==='play'",timeout=9000); A.wait_for_function('W.cd<45',timeout=90000); B.wait_for_function('W.cd<45',timeout=90000)
    print('キャラ一致',A.evaluate('W.fs.map(f=>f.s.n).join()')==B.evaluate('W.fs.map(f=>f.s.n).join()'))
    B.evaluate("W.fs.forEach(f=>f.stock=9);window.M=[0,0];window.sh0=shoot;0"); A.evaluate("W.fs.forEach(f=>f.stock=9);window.H=[];window.s0=shoot;shoot=(f,c)=>{const r=s0(f,c);if(f.peer)H.push(+(c.ch||0).toFixed(2));return r};0")
    A.evaluate('window.th=think;think=()=>Z;W.ps=[];0'); B.wait_for_timeout(2500)
    for ms in(30,450,1200):
        A.evaluate('W.fs.forEach(f=>f.inv=200);0'); B.mouse.move(480,60); B.mouse.down(button='right'); B.wait_for_timeout(ms); B.mouse.up(button='right'); B.wait_for_timeout(900)
    A.evaluate('think=th;0'); print('参加者のためが部屋主にとどく',A.evaluate('H'))
    mz=0
    for i in range(14):
        B.wait_for_timeout(1000); q=B.evaluate("[W.zn.length,W.ps.filter(p=>p.st).length,W.fs.map(f=>f.n).join('')]"); a=A.evaluate("[W.zn.length,W.ps.filter(p=>p.st).length,W.fs.map(f=>f.n).join('')]"); 
        if i%4==3: print('部屋主',a,'参加者',q)
    print('最大バイト',A.evaluate('window.__max'),'4KBこえ',A.evaluate('window.__over'),er)
