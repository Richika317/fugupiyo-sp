# 本物の通信で、人がぬける「タイミング」を変える: ロビー、カウント中、リプレイ中、結果画面。部屋主・参加者の両方。観戦者もいる。準備は test.py と同じ
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[]
    def mk(n,q=''):
        c=b.new_context(viewport={'width':480,'height':360});c.route('**/fonts.g*/**',lambda r:r.abort());c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9100,path:'/',config:{iceServers:[]}}")
        g=c.new_page();g.on('pageerror',lambda e:er.append(n+str(e)[:200]));g.goto('http://localhost:8124/'+q,wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W&&!!window.P2P');g.evaluate("cfg.name='%s';rd.render=()=>{};0"%n);return g
    ST="[mode,view,W&&mode==='play'?W.t:'',$('resD').hidden?'':'結果',$('onMsg').textContent,NET.room?NET.room.peers().length:0].join(' ')"
    for who in('参加者','部屋主'):
        for when in('ロビー','カウント','リプレイ','結果'):
            A=mk('A');A.click('#online');A.click('#mkRoom');A.wait_for_function("view==='room'",timeout=20000);code=A.inner_text('#selHead .code');B=mk('B','?room='+code);C=mk('C','?room='+code)
            for g in(B,C):g.wait_for_function("view==='room'",timeout=25000)
            A.evaluate("cfg.mode=2;cfg.fill=4;cfg.vp=3;cfg.time=1;ch()");A.wait_for_timeout(700);G=(A,B,C)
            if when=='ロビー':
                for g in(A,B):g.click('#go')
            else:
                for g in G:g.click('#go')
                for g in G:g.wait_for_function("mode==='play'",timeout=20000)
                if when!='カウント':
                    A.wait_for_function('W.cd<40',timeout=60000);A.evaluate("point(0);0" if when=='リプレイ' else "W.sc=[1,0];W.tl=2;0")
                    if when=='リプレイ':A.wait_for_function("rpT()>10",timeout=20000)
                    else:
                        for g in G:g.wait_for_function("!$('resD').hidden",timeout=30000)
            X=C if who=='参加者' else A;X.close();L=[g for g in G if g is not X];L[0].wait_for_timeout(8500)
            r=[g.evaluate(ST) for g in L]
            if who=='参加者':
                try:
                    if when=='ロビー':
                        L[0].wait_for_function("mode==='play'",timeout=9000);r.append('残り2人で始まった')
                    elif when=='結果':
                        for g in L:g.click('#again',timeout=5000)
                        for g in L:g.wait_for_function("mode==='menu'&&view==='room'",timeout=12000)
                        r.append('部屋へもどれた')
                    else:
                        t=L[0].evaluate('W.t');L[0].wait_for_timeout(1500);r.append('つづいている' if L[0].evaluate('W.t')>t and abs(L[0].evaluate('W.t')-L[1].evaluate('W.t'))<20 else '止まった')
                except Exception as e:r.append('★だめ '+str(e)[:80]+' '+' / '.join(g.evaluate(ST) for g in L))
            print(who,when,'→',' | '.join(r),flush=True)
            for g in L:g.context.close()
    print('エラー',er[:5])
