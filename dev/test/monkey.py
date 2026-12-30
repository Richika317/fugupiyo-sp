# 本物の画面で、めちゃくちゃに操作するテスト: 全モードを、キー・マウス・ポーズ・とちゅうでやめる・もう一度、などをまぜて遊ぶ。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import random,sys,time
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[]
    g=ctx(b,viewport={'width':640,'height':400}).new_page();g.on('pageerror',lambda e:er.append(str(e)+' '+(e.stack or '')[:260]));g.on('console',lambda m:er.append('C:'+m.text[:200]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() and 'WebGL' not in m.text else None)
    g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.wait_for_timeout(800)
    info=lambda:g.evaluate("[mode,view,G.mode,W.t,!!W.over,$('resD').hidden,paused].join(' ')")
    for r in range(15):
        m=r%5;n=len(er)
        g.evaluate("([m,s,n,k])=>{cfg.mode=m;cfg.stage=s;cfg.vp=3;cfg.time=1;cfg.stock=1;cfg.rule=k%2;cfg.stm=1+k%3;cfg.team=k%4;cfg.slots.forEach((q,i)=>{q.r=i?(i<n?'cpu':'off'):(k%5===4?'cpu':'you');q.c=Math.floor(Math.random()*(CH.length+1))-1});cfg.slots[0].c=Math.max(0,cfg.slots[0].c);menu('local')}",[m,r//5%2,random.choice([2,3,5,8]),r]);g.wait_for_timeout(300);g.click('#go');g.wait_for_timeout(500)
        t0=time.time()
        while time.time()-t0<22:
            a=random.random()
            try:
                if a<.5:g.mouse.move(random.randint(5,635),random.randint(45,395));g.mouse.down();g.wait_for_timeout(random.choice([10,60,300]));g.mouse.up()
                elif a<.8:
                    k=random.choice(['a','d','w','s','ArrowLeft','ArrowRight','ArrowUp','Space','Enter','j','k','Shift']);g.keyboard.down(k);g.wait_for_timeout(random.choice([20,150]));g.keyboard.up(k)
                elif a<.86:g.keyboard.press('Escape');g.wait_for_timeout(120);g.keyboard.press('Escape')
                elif a<.93:g.evaluate("(n=>{for(let i=0;i<n&&mode==='play'&&!paused&&!W.over;i++)step()})(400)")
                else:g.set_viewport_size({'width':random.choice([640,900,390]),'height':random.choice([400,560,700])})
            except Exception as e:er.append('操作 '+str(e)[:120])
            if g.evaluate("mode==='menu'"):break
        s=info();g.evaluate("paused=false;for(let i=0;i<30000&&mode==='play'&&!W.over;i++)step();0");ok=True
        try:
            if g.evaluate("mode==='play'"):g.wait_for_function("!$('resD').hidden||mode!=='play'",timeout=25000)
        except Exception:ok=False
        print(MODEN_[m] if (MODEN_:=['対戦','レース','サッカー','バトロワ','バレー']) else '',s,'→',info(),'OK' if ok else '結果が出ない',er[n:][:3],flush=True)
        g.evaluate("if(mode==='play'){menu('local')}0");g.set_viewport_size({'width':640,'height':400})
    print('エラー',len(er),er[:5])
