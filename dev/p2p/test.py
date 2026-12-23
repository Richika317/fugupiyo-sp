import re,sys
from playwright.sync_api import sync_playwright
U='http://localhost:8124/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); er=[]
    def mk(n,q=''):
        c=b.new_context(viewport={'width':520,'height':400}); c.route('**/fonts.g*/**',lambda r:r.abort()); c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9100,path:'/',config:{iceServers:[]}}")
        g=c.new_page(); g.on('pageerror',lambda e:er.append(n+str(e))); g.on('response',lambda r:er.append(r.url) if r.status>399 else None); g.goto(U+q,wait_until='domcontentloaded'); g.wait_for_function('typeof menu==="function"&&!!W&&!!window.P2P'); g.evaluate("cfg.name='%s';rd.render=()=>{}"%n); return g
    A=mk('たろう'); A.click('#online'); A.click('#mkRoom'); A.wait_for_function("view==='room'",timeout=20000); code=A.inner_text('#selHead .code'); print('code',code,A.inner_text('#copy'))
    X=mk('まちがい'); X.click('#online'); X.fill('#cd','0001'); X.click('#joinRoom'); X.wait_for_function("$('onMsg').textContent.includes('見つかり')",timeout=20000); print(X.inner_text('#onMsg'))
    Bp=mk('はなこ','?room='+code); Bp.wait_for_timeout(800); print('招待',Bp.input_value('#cd'),Bp.inner_text('#rooms'),Bp.url); Bp.fill('#nm','はなこ'); Bp.click('#joinRoom'); Bp.wait_for_function("view==='room'",timeout=20000)
    X.fill('#cd',code); X.click('#joinRoom'); X.wait_for_function("view==='room'",timeout=20000); A.wait_for_timeout(700)
    print('A',A.inner_text('#panels').split()); print('B',Bp.inner_text('#panels').split())
    A.click('#go'); Bp.wait_for_function("mode==='play'",timeout=9000); X.wait_for_function("mode==='play'",timeout=9000)
    for g in(A,Bp,X): g.wait_for_function('W.cd<45',timeout=90000)
    for i in range(3):
        Bp.evaluate("mouse.q={s:1,x:innerWidth/2,y:innerHeight-20,t:10}"); Bp.wait_for_timeout(800); q="[...W.fs.map(f=>[f.x,f.y].map(Math.round)),W.t]"; print('sync',A.evaluate(q),Bp.evaluate(q),X.evaluate(q))
    A.evaluate("W.fs[1].rate=140"); Bp.wait_for_timeout(400); print('rate',Bp.evaluate('W.fs[1].rate'),'audio',Bp.evaluate("(async()=>{audio();const a=await loadSong('space'),b=await loadSong('field');return[a.duration,b.duration]})()"))
    X.close(); A.wait_for_function("W.fs[2].nm==='CPU'",timeout=25000); print('抜けた人→CPU')
    A.evaluate("W.fs.forEach((f,i)=>{if(i){f.stock=1;f.x=1000}})"); Bp.wait_for_function("!$('resD').hidden",timeout=60000); print('結果',A.inner_text('#resT'),Bp.inner_text('#resT')); A.click('#again'); Bp.wait_for_function("NET.m===2&&mode==='play'",timeout=9000); print('再戦OK')
    # 満員
    G=[mk('g%d'%i) for i in range(7)];
    for i,g in enumerate(G):
        g.click('#online'); g.fill('#cd',code); g.click('#joinRoom'); g.wait_for_timeout(1200)
    G[-1].wait_for_timeout(2500); print('満員',[(g.evaluate('view'),g.inner_text('#onMsg') if g.evaluate('view')=='online' else '') for g in G])
    A.close(); Bp.wait_for_function("view==='online'",timeout=30000); print(Bp.inner_text('#onMsg')); print(er)
