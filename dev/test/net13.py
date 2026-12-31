# オンラインの対戦に、好きなキャラを出して、参加者の画面と合っているか見る: python3 net13.py [はじめの番号] [なん匹から]
S=open('/home/claude/t/net.py').read();exec(S[:S.index("\nwith sync_playwright")])
import sys
C0=int(sys.argv[1]) if len(sys.argv)>1 else 96;M=int(sys.argv[2]) if len(sys.argv)>2 else 0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    c=ctx(b,viewport={'width':520,'height':400});c.add_init_script(MOCK);er=[];A,Q=c.new_page(),c.new_page()
    for n,g in(('A',A),('B',Q)):
        g.on('pageerror',lambda e,n=n:er.append(n+str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=120000);g.evaluate("cfg.name='%s';rd.render=()=>{}"%n);g.click('#online');g.wait_for_timeout(400)
    A.click('#mkRoom');A.wait_for_selector('.code',timeout=9000);code=A.inner_text('#selHead .code');Q.wait_for_timeout(500);Q.fill('#cd',code);Q.click('#joinRoom');Q.wait_for_function("view==='room'",timeout=9000)
    A.evaluate("([c,m])=>{const o=slotsNow;slotsNow=()=>o().map((q,i)=>({...q,c:c+i%(CH.length-c)}));cfg.mode=m;cfg.stage=0;cfg.fill=8;ch()}",[C0,M]);A.wait_for_timeout(700);A.click('#go');Q.click('#go');Q.wait_for_function("mode==='play'",timeout=20000)
    for g in(A,Q):g.evaluate("human=(i,f)=>G.mode?modeThink(f):think(f);0")
    print(A.evaluate("W.fs.map(f=>f.s.n).join()"),A.evaluate("W.fs.map(f=>f.c).join()")==Q.evaluate("W.fs.map(f=>f.c).join()"));A.wait_for_function('W.cd<45',timeout=90000);D=[]
    for i in range(14):
        A.wait_for_timeout(1500);J="JSON.stringify([W.fs.map(f=>[f.x,f.y,f.sz,f.n,f.stock]),W.zn.map(z=>z.k+':'+z.o),W.ps.length,W.over])"
        import json;a=json.loads(A.evaluate(J));q=json.loads(Q.evaluate(J));D+=[((x[0]-y[0])**2+(x[1]-y[1])**2)**.5 for x,y in zip(a[0],q[0])]
        if i%4==1:print('場',a[1],q[1],'うんち',a[2],q[2],'大きさのずれ',max(abs(x[2]-y[2]) for x,y in zip(a[0],q[0])))
    D.sort();print('位置のずれ まん中 %.0f 9割 %.0f'%(D[len(D)//2],D[int(len(D)*.9)]),'最大の送る量',A.evaluate('window.__max'),er)
