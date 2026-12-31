# 動きを減らす設定、画質の切りかえ、タイトルの放置、変わった名前。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--js-flags=--expose-gc','--enable-precise-memory-info'])
    def pg(**k):
        g=ctx(b,viewport={'width':900,'height':560},**k).new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:160]+(e.stack or '')[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.wait_for_timeout(800);return g
    J="([m,q])=>{Object.assign(cfg,{mode:m,stage:m%2,team:0,rule:0,stock:1,time:1,vp:3,stm:1,gq:q});cfg.slots.forEach((s,i)=>{s.r=i<6?(i?'cpu':'you'):'off';s.c=-1});$('resD').hidden=true;start();human=(i,f)=>G.mode?modeThink(f):think(f);paused=true;let n=0;while(!W.over&&n++<20000){step();if(n%25===0)render()}paused=false}"
    g=pg(reduced_motion='reduce');print('calm',g.evaluate('calm'))
    for m in range(5):
        g.evaluate(J,[m,m%3])
        try:g.wait_for_function("!$('resD').hidden",timeout=30000);r='結果OK'
        except Exception:r='結果が出ない'
        print(' 動きを減らす モード',m,'画質',m%3,r,g.er[:1])
    g=pg();a=g.evaluate("(()=>{gc();return performance.memory.usedJSHeapSize/1e6|0})()");g.evaluate("(()=>{for(let k=0;k<72000;k++){step();if(k%200===0)render()}})()");g.wait_for_timeout(1500);print('タイトル放置20分ぶん',a,'→',g.evaluate("(()=>{gc();return performance.memory.usedJSHeapSize/1e6|0})()"),'MB',g.evaluate("[mode,view,W.demo,W.fs.length,W.fs.every(f=>isFinite(f.x+f.y))].join()"),g.er[:1])
    o=Image.new('RGB',(1800,1120));k=0
    for n in('👨‍👩‍👧‍👦ぴよ🐣🐣🐣','<b>&"\'</b>','WWWWWWWWWWWW','　　','ﷺﷺﷺﷺﷺ'):
        g.evaluate("menu('party');0");g.wait_for_timeout(300);g.evaluate("n=>{const i=document.querySelector('#panels input,#sel input');if(i){i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}cfg.name=n;}",n);q=g.evaluate("[document.querySelectorAll('#panels input').length,document.querySelector('#panels input')?.value]")
        g.evaluate("n=>{menu('local');Object.assign(cfg,{mode:0,rule:0});cfg.slots.forEach((s,i)=>{s.r=i<4?(i?'cpu':'you'):'off'});start();W.fs.forEach(f=>f.nm=[...n].slice(0,10).join(''));W.cd=0;paused=true;for(let i=0;i<40;i++)step();render()}",n);g.wait_for_timeout(200)
        if k<4:g.screenshot(path='/tmp/q.png');o.paste(Image.open('/tmp/q.png').convert('RGB'),(k%2*900,k//2*560))
        k+=1;g.evaluate("W.over=1;W.order=[...W.fs];result();0");g.wait_for_timeout(300);print('名前',repr(n),q,g.evaluate("[$('resT').textContent.slice(0,40),$('resT').scrollWidth-$('resT').clientWidth,document.querySelectorAll('#rank b').length].join(' | ')"),g.er[:1])
    o.save('/tmp/misc.png')
