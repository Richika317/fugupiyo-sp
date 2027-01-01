# 新キャラを入れた8人のオンライン: 部屋主と参加者の画面が合うか、通信の大きさ
from playwright.sync_api import sync_playwright
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
MOCK=open('/home/claude/t/net.py').read().split("MOCK='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];c=ctx(b,viewport={'width':520,'height':400});c.add_init_script(MOCK);A,B=c.new_page(),c.new_page()
    for n,q in(('A',A),('B',B)):
        q.on('pageerror',lambda e,n=n:er.append(n+str(e)));q.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');q.wait_for_function('typeof menu==="function"&&!!W');q.evaluate("cfg.name='%s';cfg.lock=false;rd.render=()=>{}"%n);q.click('#online');q.wait_for_timeout(500)
    A.click('#mkRoom');A.wait_for_selector('.code',timeout=9000);code=A.inner_text('#selHead .code');B.fill('#cd',code);B.click('#joinRoom');B.wait_for_function("view==='room'",timeout=9000);B.wait_for_timeout(500);[A.click('.step button[aria-label="1人ふやす"]') for _ in range(8-A.evaluate("slotsNow().length"))];A.wait_for_timeout(900)
    for names in(['ハト','チーター','イッカク','ピンポンガエル','マジシャン','サイコロムシ','ツチノコ','カッコウ'],['アリ','クジラ','マンモス','モグラ','ダンゴムシ','スカンク','イカ','リス']):
        A.evaluate("N=>{window.w0=window.w0||world;world=(s,d)=>{const I=N.map(n=>CH.findIndex(c=>c.n===n));if(!d)s.forEach((q,i)=>{q.c=I[i];NET.h.sl[i]&&(NET.h.sl[i].c=I[i])});return w0(s,d)};0}",names)
        if A.evaluate("$('resD').hidden") and A.evaluate("mode")!='play': A.click('#go');B.click('#go')
        else: A.evaluate("NET.h.ph='lobby';pubH();menu('room')");A.wait_for_timeout(900);A.click('#go');B.click('#go')
        A.wait_for_function("mode==='play'&&W.cd<45",timeout=60000);B.wait_for_function("mode==='play'&&W.cd<45",timeout=60000);A.evaluate("W.fs.forEach(f=>f.stock=9);window.__max=0;window.__over=0")
        for k in range(3):
            B.evaluate("mouse.q={s:-1,x:innerWidth*Math.random(),y:60,t:10}");A.wait_for_timeout(2500);d=[g.evaluate("W.fs.map(f=>[f.s.n,Math.round(f.x),Math.round(f.y),Math.round(f.rate),+f.sz.toFixed(1),f.out])") for g in(A,B)]
        print(names[:4],'同じキャラ',[x[0] for x in d[0]]==[x[0] for x in d[1]],'％の差',max(abs(x[3]-y[3]) for x,y in zip(*d) if not x[5] and not y[5]),'大きさの差',max(abs(x[4]-y[4]) for x,y in zip(*d)),'最大バイト',A.evaluate('window.__max'),'4KBこえ',A.evaluate('window.__over'))
    print(er)
