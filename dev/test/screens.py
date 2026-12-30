# いろいろな画面の大きさで、全部の画面と全モードの試合を開いて、はみ出し・重なり・文字切れをさがす。画像は /tmp/scr/。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import os;os.makedirs('/tmp/scr',exist_ok=True)
V={'phoneP':(390,844),'phoneL':(844,390),'smallL':(667,375),'smallP':(360,640),'tabP':(820,1180),'pc':(1366,768),'big':(1920,1080)}
if len(sys.argv)>1:V={k:V[k] for k in sys.argv[1].split(',')}
CUT="""[...document.querySelectorAll('button,h2,.panel b,#res *,#resD *')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden').map(b=>{const r=b.getBoundingClientRect();return r.width&&(r.left<-3||r.right>innerWidth+3)&&b.closest('[hidden]')===null&&!b.children.length?'外:'+b.textContent.slice(0,12)+' '+[r.left|0,r.right|0]:(b.tagName==='BUTTON'&&!b.children.length&&b.scrollWidth>b.clientWidth+2)?'切れ:'+b.textContent.slice(0,12):null}).filter(Boolean).slice(0,6)"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for n,(w,h) in V.items():
        c=ctx(b,viewport={'width':w,'height':h},has_touch=n!='pc' and n!='big',is_mobile='hone' in n or 'small' in n);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
        g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
        def look(t):
            g.wait_for_timeout(500);g.screenshot(path=f'/tmp/scr/{n}_{t}.png');q=g.evaluate(CUT);sx=g.evaluate("document.documentElement.scrollWidth-innerWidth")
            if q or sx>1:print(n,t,q,'横スクロール' if sx>1 else '',flush=True)
        look('home');g.evaluate("cfg.mode=2;cfg.slots.forEach((s,i)=>s.r=i?'cpu':'you');menu('local');0");look('sel');g.evaluate("ruleUI();0");look('rule');g.evaluate("$('ruleD').hidden=true;menu('party');0");look('party');g.evaluate("menu('online');0");look('online')
        for m in (range(5) if len(sys.argv)<3 else [int(k) for k in sys.argv[2].split(",")]):
            g.evaluate("m=>{cfg.mode=m;cfg.stage=m%2;$('resD').hidden=true;start();human=(i,f)=>G.mode?modeThink(f):think(f);W.cd=50;paused=true;for(let i=0;i<500;i++)step();W.camInit=false;render();render()}",m);look('m%d'%m)
            g.evaluate("(()=>{let k=0;while(!W.over&&k++<40000)step();paused=false})()")
            try:g.wait_for_function("!$('resD').hidden",timeout=30000);g.wait_for_timeout(1200);look('r%d'%m)
            except Exception:print(n,m,'結果が出ない')
        if er:print(n,'エラー',er[:3])
        c.close();print(n,'おわり',flush=True)
