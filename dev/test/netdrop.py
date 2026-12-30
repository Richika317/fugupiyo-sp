# オンライン: 途中で参加者がぬける、部屋主が消える、を全モードで。3人(部屋主A、参加者B、C)。8123 番
S=open('/home/claude/t/net.py').read();exec(S[:S.index("\nwith sync_playwright")])
import sys
N=['対戦','レース','サッカー','バトロワ','バレー']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for md in([int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(5)):
        c=ctx(b,viewport={'width':520,'height':400});c.add_init_script(MOCK);er=[];P=[c.new_page() for _ in range(3)]
        for n,g in zip('ABC',P):
            g.on('pageerror',lambda e,n=n:er.append(n+str(e)[:160]+(e.stack or '')[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("cfg.name='%s';rd.render=()=>{};cfg.time=1"%n);g.click('#online');g.wait_for_timeout(300)
        A,B,C=P;A.click('#mkRoom');A.wait_for_selector('.code',timeout=9000);code=A.inner_text('#selHead .code')
        for g in(B,C):g.wait_for_timeout(300);g.fill('#cd',code);g.click('#joinRoom');g.wait_for_function("view==='room'",timeout=9000)
        A.evaluate("cfg.mode=%d;cfg.fill=8;cfg.vp=3;cfg.stage=1;ch()"%md);A.wait_for_timeout(600)
        for g in P:g.click('#go')
        C.wait_for_function("mode==='play'",timeout=15000);A.wait_for_function('W.cd<40',timeout=90000);A.wait_for_timeout(1500)
        q="[mode,view,G.mode,W.t,W.fs.length,W.fs.filter(f=>f.peer).length,W.fs.filter(f=>f.dead).length,W.bl?W.sc.join('-'):''].join(' ')"
        print(N[md],'3人',A.evaluate(q),'/',C.evaluate(q));C.close();A.wait_for_timeout(9000);print('  Cがぬけた',A.evaluate(q),'/',B.evaluate(q),er)
        if md in(2,4):
            A.evaluate("point(0);0");B.wait_for_timeout(1800);print('  リプレイ中',A.evaluate('rpT()'),B.evaluate('rpT()'))
        t0=B.evaluate('W.t');A.close();B.wait_for_timeout(9000);print('  部屋主が消えた',B.evaluate("[mode,view,W.t,document.body.innerText.replace(/\\n+/g,' ').slice(0,0),($('note')||{}).textContent||'',NET.room?'部屋あり':'部屋なし'].join(' ')"),er);c.close()
