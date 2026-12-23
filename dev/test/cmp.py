exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    for port,tier in((8125,None),(8123,'きれい'),(8123,'軽い'),(8123,'自動')):
        b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':1000,'height':600},device_scale_factor=2); c.route('**/fonts.g*/**',lambda r:r.abort())
        try: c.route('**/three.min.js',lambda r:r.fulfill(path='/home/claude/t/n/node_modules/three/build/three.min.js',content_type='text/javascript'))
        except Exception as e: print(e)
        g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.goto('http://localhost:%d/index.html'%port,wait_until='domcontentloaded'); g.wait_for_timeout(6000)
        if tier: g.evaluate("cfg.gq=%d"%{'きれい':1,'軽い':2,'自動':0}[tier])
        r=[]
        for st in(0,1):
            r.append(g.evaluate("""async st=>{cfg.stage=st;G={...cfg};beginMatch(world([0,1,24,40].map(c=>({c,r:'cpu'}))));W.cd=1;await new Promise(r=>setTimeout(r,2500));let n=0;const o=render;const x=rd.render.bind(rd);rd.render=(a,b)=>{n++;x(a,b)};const t=performance.now();await new Promise(r=>setTimeout(r,7000));rd.render=x;return +(n/(performance.now()-t)*1000).toFixed(1)}""",st))
        print('前' if port==8125 else '新 '+tier,'1秒に描ける枚数(終点,戦場)',r,g.evaluate("typeof qTier==='function'?[cfg.qa,qStop,DL.castShadow]:0"),er); g.screenshot(path='/home/claude/t/v%d.png'%(1 if port==8125 else 2)); b.close()
