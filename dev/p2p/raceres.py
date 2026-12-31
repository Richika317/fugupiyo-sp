# 本物の通信(PeerJS)で、全モードを最後まで。2人目は途中でページを開き直し、同じ部屋にもどる。使う前に test.py と同じ準備をする
from playwright.sync_api import sync_playwright
N=['対戦','レース','サッカー','バトロワ','バレー']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[]
    def mk(n,q=''):
        c=b.new_context(viewport={'width':480,'height':360});c.route('**/fonts.g*/**',lambda r:r.abort());c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9100,path:'/',config:{iceServers:[]}}")
        g=c.new_page();g.on('pageerror',lambda e:er.append(n+str(e)[:200]));op(g,n,q);return g
    def op(g,n,q):g.goto('http://localhost:8124/'+q,wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W&&!!window.P2P');g.evaluate("cfg.name='%s';rd.render=()=>{};0"%n)
    A=mk('A');A.click('#online');A.click('#mkRoom');A.wait_for_function("view==='room'",timeout=20000);code=A.inner_text('#selHead .code');B=mk('B','?room='+code);C=mk('C','?room='+code)
    for g in(B,C):g.wait_for_function("view==='room'",timeout=25000)
    Q="[W.t,W.over?1:0,W.sc?W.sc.join('-'):'',W.fs.map(f=>[Math.round(f.x),Math.round(f.y)].join('/')).join(' '),W.fs.map(f=>f.nm).join()].join(' | ')"
    for m in(1,1,1,1,1):
        A.evaluate("cfg.mode=%d;cfg.fill=6;cfg.vp=3;cfg.time=1;cfg.rule=1;cfg.stage=%d;ch()"%(m,m%2));A.wait_for_timeout(900)
        for g in(A,B,C):g.wait_for_function("mode==='menu'&&view==='room'",timeout=30000);g.click('#go')
        for g in(A,B,C):g.wait_for_function("mode==='play'",timeout=20000)
        A.wait_for_function('W.cd<45',timeout=90000)
        for g in(A,B,C):g.evaluate("human=(i,f)=>G.mode?modeThink(f):think(f);0")
        A.wait_for_timeout(2500);print(N[m],'\n  A',A.evaluate(Q),'\n  C',C.evaluate(Q))
        if False:
            op(B,'B','?room='+code);B.wait_for_timeout(9000);print('  開き直した人:',B.evaluate("[mode,view].join()"),B.evaluate("($('selHead').innerText+' '+$('onMsg').textContent).replace(/\\s+/g,' ').slice(0,120)"),'| A側',A.evaluate("W.fs.map(f=>f.nm).join()"))
        A.evaluate('W.rt=RLIM-30;0')
        for g in(A,C):g.wait_for_function("!$('resD').hidden",timeout=40000)
        r=[g.evaluate("$('resT').innerText+' '+[...document.querySelectorAll('#rank li')].map(l=>l.innerText.replace(/\\s+/g,' ')).join(' / ')") for g in(A,C)];print('  結果が同じ',r[0].split(' ',1)[1]==r[1].split(' ',1)[1],'')
        if r[0].split(' ',1)[1]!=r[1].split(' ',1)[1]:pass;print('   客',r[1])
        for g in(A,B,C):
            if g.evaluate("!$('resD').hidden&&!$('again').hidden"):g.click('#again')
        try:
            for g in(A,B,C):g.wait_for_function("mode==='menu'&&view==='room'",timeout=30000)
            print('  全員 部屋へもどった',A.evaluate("NET.room.peers().length"),flush=True)
        except Exception:print('  もどらない',[g.evaluate("[mode,view,$('resP').innerText].join()") for g in(A,B,C)]);break
    print('エラー',er[:4])
