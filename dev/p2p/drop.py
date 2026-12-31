import sys,time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[]
    def mk(n,q='',ver=None):
        c=b.new_context(viewport={'width':520,'height':400});c.route('**/fonts.g*/**',lambda r:r.abort());c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9100,path:'/',config:{iceServers:[]}}")
        if ver:
            src=open('/home/claude/p2p/site/net.js').read();import re;c.route('**/net.js*',lambda r:r.fulfill(body=re.sub(r"VER='[^']*'","VER='%s'"%ver,src),content_type='text/javascript'))
        g=c.new_page();g.on('pageerror',lambda e:er.append(n+str(e)[:200]));g.goto('http://localhost:8124/'+q,wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W&&!!window.P2P');g.evaluate("cfg.name='%s';rd.render=()=>{};0"%n);return g
    A=mk('A');A.click('#online');A.click('#mkRoom');A.wait_for_function("view==='room'",timeout=20000);code=A.inner_text('#selHead .code')
    if 'ver' in sys.argv:
        O=mk('古い人','?room='+code,'old')
        for i in range(4):O.wait_for_timeout(2500);print('招待リンク・版ちがい',i,O.evaluate('view'),O.inner_text('#onMsg'))
        O.close()
    if 'drop' in sys.argv:
        for how in('close','leave','offline','close','close'):
            B=mk('B','?room='+code);C=mk('C','?room='+code)
            for g in(B,C):g.wait_for_function("view==='room'",timeout=25000)
            A.evaluate("cfg.mode=0;cfg.rule=1;cfg.time=5;ch()");A.wait_for_timeout(800)
            for g in(A,B,C):g.click('#go')
            for g in(A,B,C):g.wait_for_function("mode==='play'",timeout=20000)
            A.wait_for_function('W.cd<45',timeout=90000);A.wait_for_timeout(500);t=time.time();n0=A.evaluate("W.fs.map(f=>f.nm+':'+(f.peer?1:0)).join()")
            if how=='close':C.close()
            elif how=='leave':C.evaluate('leaveRoom()')
            else:C.context.set_offline(True);C.evaluate("window.__stop=1;for(let i=0;i<1e5;i++)clearInterval(i);0")
            try:A.wait_for_function("W.fs[2].nm==='CPU'",timeout=40000);print(how,'CPUになった',A.wait_for_timeout(600) or round(time.time()-t,1),'秒',n0,'B側',B.evaluate("W.fs.map(f=>f.nm).join()"),flush=True)
            except Exception:print(how,'ならない',n0,A.evaluate("[W.fs.map(f=>f.nm+':'+(f.peer||'')).join(),NET.room.peers().map(p=>p.peer+(p.presence.u&&p.presence.u.n)).join(),Object.keys(NET.gone).join(),mode,W.over,W.t].join(' | ')"),flush=True)
            for g in(B,C):
                try:g.close()
                except Exception:pass
            A.evaluate("W.tl=2;0");A.wait_for_function("!$('resD').hidden",timeout=60000);A.wait_for_timeout(1000);A.click('#again');A.wait_for_function("view==='room'&&mode==='menu'",timeout=30000)
            A.wait_for_function("NET.room.peers().length===1",timeout=40000)
    print('エラー',er[:4])
