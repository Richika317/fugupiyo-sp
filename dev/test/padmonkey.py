# にせのコントローラー8台で、みんなで対戦をめちゃくちゃに操作する(途中で抜き差し、ポーズも)。全モード。8123番。引数: 種 回数
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import random,time
seed=int(sys.argv[1]) if len(sys.argv)>1 else 1;R=int(sys.argv[2]) if len(sys.argv)>2 else 5;random.seed(seed)
PADS="""window.__p=Array(8).fill(0).map((_,i)=>({index:i,id:i%3==1?'Pro Controller 057e':'Xbox',connected:true,axes:[0,0,0,0],buttons:Array(17).fill(0).map(()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__p.map(p=>p.connected?p:null);Document.prototype.hasFocus=()=>true"""
Q="[mode,view,G&&G.mode,W&&W.t,W&&W.over?1:0,$('resD').hidden?0:1,$('pzD').hidden?0:1,PT.s.filter(p=>p&&!p.lost).length].join(' ')"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':640,'height':360});c.add_init_script(PADS);g=c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200]+(e.stack or '')[:300]))
    g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    g.evaluate("rd.render=()=>{};0")
    def press(i,k,ms=60):
        g.evaluate("([i,k])=>{const b=__p[i].buttons[k];b.pressed=true;b.value=1}",[i,k]);g.wait_for_timeout(ms);g.evaluate("([i,k])=>{const b=__p[i].buttons[k];b.pressed=false;b.value=0}",[i,k])
    for r in range(R):
        m=r%5;n=random.choice([2,3,5,8]);g.evaluate("([m,n])=>{__p.forEach((p,i)=>{p.connected=i<n;p.axes.fill(0);p.buttons.forEach(b=>b.pressed=false)});cfg.mode=m;cfg.pn=8;cfg.time=1;cfg.vp=3;cfg.stage=n%2;menu('party')}",[m,n]);g.wait_for_timeout(700)
        for i in range(n):press(i,random.choice([12,13,14,15]));
        for i in range(n):press(i,3 if i%3==1 else 2)  # ランダムに置く(X)
        g.wait_for_timeout(450);press(0,9)
        try:g.wait_for_function("mode==='play'",timeout=6000)
        except Exception:print('はじまらない',m,n,g.evaluate(Q),g.evaluate("PT.s.map(p=>p&&p.ok)"));continue
        t0=time.time();out=False;bad=None
        while time.time()-t0<60:
            g.evaluate("""([n,s])=>{for(let i=0;i<n;i++){const p=__p[i],a=Math.random()*6.283;if(Math.random()<.5)p.axes=[Math.cos(a),Math.sin(a),0,0];p.buttons.forEach((b,k)=>{b.pressed=k!==9&&k!==16&&Math.random()<.12})}
              if(Math.random()<.04)__p[Math.random()*n|0].connected=false;if(Math.random()<.25)__p.forEach((p,i)=>{if(i<n)p.connected=true});if(Math.random()<.02)__p[0].buttons[9].pressed=true;
              if(!$('pzD').hidden&&__p.every((p,i)=>i>=n||p.connected))$('resume').click();if($('resD').hidden&&$('pzD').hidden&&mode==='play')for(let k=0;k<90&&!W.over;k++)step()}""",[n,0]);g.wait_for_timeout(50)
            if g.evaluate("!$('resD').hidden"):out=True;break
            if g.evaluate("W.fs.some(f=>!isFinite(f.x+f.y+f.vx+f.vy+f.g))"):bad='NaN';break
        s=g.evaluate(Q);g.evaluate("__p.forEach(p=>{p.axes.fill(0);p.buttons.forEach(b=>b.pressed=false)});0");g.wait_for_timeout(1300)
        ok=g.evaluate("PT.s.filter(p=>p&&!p.lost).length")
        for i in range(n):
            if not g.evaluate("i=>{const p=PT.s.find(p=>p&&p.gp===i);return!p||p.ok}",i):press(i,1 if i%3==1 else 0)
        g.wait_for_timeout(1200);print(r,'モード',m,n,'人',s,'結果' if out else '終わらない',bad or '','→',g.evaluate(Q),flush=True)
    print('エラー',len(er),list(dict.fromkeys(er))[:3])
