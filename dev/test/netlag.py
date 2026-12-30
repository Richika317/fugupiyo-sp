# 通信がおそい・ばらつくときの、部屋主と参加者のずれを測る。使い方: netlag.py [モード] [おくれms] [ばらつきms]
S=open('/home/claude/t/net.py').read();exec(S[:S.index("\nwith sync_playwright")])
N=['対戦','レース','サッカー','バトロワ','バレー'];lag=int(sys.argv[2]) if len(sys.argv)>2 else 150;jit=int(sys.argv[3]) if len(sys.argv)>3 else 100
MOCK=MOCK.replace('LAG=70','LAG=%d'%lag).replace('Math.random()*25','Math.random()*%d'%jit)
REC="window.__r=[];setInterval(()=>{if(mode==='play'&&W)__r.push([W.t,W.fs.map(f=>[Math.round(f.x),Math.round(f.y),f.out?1:0,f.dead?1:0,Math.round(f.rate),f.stun>0?1:0]),W.bl?[Math.round(W.bl.x),Math.round(W.bl.y)]:0,W.sc?W.sc.join('-'):'',W.cd,W.gt||0])},15);0"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for md in([int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(5)):
        c=ctx(b,viewport={'width':420,'height':300});c.add_init_script(MOCK);er=[];P=[c.new_page() for _ in range(2)]
        for n,g in zip('AB',P):
            g.on('pageerror',lambda e,n=n:er.append(n+str(e)[:160]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("cfg.name='%s';rd.render=()=>{};render=()=>{};cfg.time=1"%n);g.click('#online');g.wait_for_timeout(300)
        A,B=P;A.click('#mkRoom');A.wait_for_selector('.code',timeout=9000);code=A.inner_text('#selHead .code');B.wait_for_timeout(500);B.fill('#cd',code);B.click('#joinRoom');B.wait_for_function("view==='room'",timeout=12000)
        A.evaluate("cfg.mode=%d;cfg.fill=8;cfg.vp=3;cfg.stage=1;ch()"%md);A.wait_for_timeout(900)
        for g in P:g.click('#go')
        B.wait_for_function("mode==='play'",timeout=20000);A.wait_for_function('W.cd<50',timeout=90000)
        for g in P:g.evaluate(REC)
        # 参加者は、にせの操作で動きつづける
        B.evaluate("setInterval(()=>{if(mode==='play')mouse.q={s:-1,x:Math.random()*innerWidth,y:Math.random()*innerHeight*.6,t:6}},420);0")
        A.wait_for_timeout(16000);ra=A.evaluate("__r");rb=B.evaluate("__r");H={r[0]:r for r in ra};dt=[];E=[];ME=[];BL=[];st=0;n=0;sc=0;sn=0
        for r in rb:
            h=H.get(r[0]) or H.get(r[0]-1)
            if not h or r[4]>49:continue
            for i,(x,y) in enumerate(zip(r[1],h[1])):
                if x[2] or y[2] or x[3] or y[3]:st+=(x[3]!=y[3]);n+=1;continue
                d=((x[0]-y[0])**2+(x[1]-y[1])**2)**.5;(ME if i==1 else E).append(d);n+=1
            if r[2] and h[2] and not r[5] and not h[5]:BL.append(((r[2][0]-h[2][0])**2+(r[2][1]-h[2][1])**2)**.5)
            sn+=1;sc+=r[3]!=h[3]
        J=[];
        for i in range(8):
            for u,v in zip(rb,rb[1:]):
                if v[0]-u[0] in(0,1,2) and not(u[1][i][2] or v[1][i][2]) and v[4]<50:J.append(((u[1][i][0]-v[1][i][0])**2+(u[1][i][1]-v[1][i][1])**2)**.5)
        q=lambda L,k:round(sorted(L)[int((len(L)-1)*k)]) if L else '-'
        print(N[md],'同じ時刻のずれ 他の子 中央/90%/99%',q(E,.5),q(E,.9),q(E,.99),' 自分',q(ME,.5),q(ME,.9),q(ME,.99),' ボール',q(BL,.5),q(BL,.9),q(BL,.99),' 1コマの飛び99.9%',q(J,.999),'最大',q(J,1),' 生死ちがい%.1f%%'%(st/max(1,n)*100),' 点ちがい%.1f%%'%(sc/max(1,sn)*100),'時刻差',ra[-1][0]-rb[-1][0],er[:2],flush=True);c.close()
