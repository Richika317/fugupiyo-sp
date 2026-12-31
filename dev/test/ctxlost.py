# 3Dが途中で切れて(スマホの裏に回したときなど)、もどったあとに、ちゃんと描けるか。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image,ImageStat
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=ctx(b,viewport={'width':900,'height':560}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:er.append('C '+m.text[:120]) if m.type=='error' and 'ERR_' not in m.text else None);g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.wait_for_timeout(1000)
    o=Image.new('RGB',(1800,1120));k=0
    def shot(n):
        global k
        g.screenshot(path='/tmp/q.png');i=Image.open('/tmp/q.png').convert('RGB');s=ImageStat.Stat(i.resize((60,37)));print(n,'明るさ',[round(x) for x in s.mean],'ばらつき',[round(x) for x in s.stddev],g.evaluate("[mode,paused,W.t,rd.getContext().isContextLost()].join(' ')"),er[-2:]);o.paste(i,(k%2*900,k//2*560));k+=1
    g.evaluate("cfg.slots.forEach((s,i)=>{s.r=i<4?(i?'cpu':'you'):'off'});start();W.cd=0;for(let i=0;i<120;i++)step();paused=true;0");g.wait_for_timeout(500);shot('前');g.evaluate('paused=false;0')
    g.evaluate("window.__x=rd.getContext().getExtension('WEBGL_lose_context');__x.loseContext();0");g.wait_for_timeout(1200);shot('切れた')
    g.evaluate("__x.restoreContext();$('pzD').hidden=true;0");g.wait_for_timeout(2500);shot('もどった')
    g.evaluate("W.over=1;W.order=[...W.fs];result();0");g.wait_for_timeout(300);g.evaluate("cfg.stage=1;cfg.slots.forEach((s,i)=>s.c=20+i);start();W.cd=0;for(let i=0;i<120;i++)step();paused=true;0");g.wait_for_timeout(800);shot('次の試合')
    o.save('/tmp/ctx.png')
