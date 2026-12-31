# 新しいキャラ17匹を、8人パネル・レース・サッカー・バレー・結果の画面で見る。画像は /tmp/v17/
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import os;os.makedirs('/tmp/v17',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    er=[]
    for w,h in[(1280,720),(844,390)]:
        c=ctx(b,viewport={'width':w,'height':h});g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
        for k,s in enumerate(([96,97,98,99,100,101,102,103],[104,105,106,107,108,109,110,111,112])):
            for m in((0,1,4) if k else (0,2,3)):
                g.evaluate("([s,m])=>{cfg.mode=m;cfg.stage=m==0?1:0;$('resD').hidden=true;cfg.slots.forEach((q,i)=>{q.r=i?'cpu':'you';q.c=s[i]??-1});menu('local')}",[s,m]);g.wait_for_timeout(400)
                if m==0:g.screenshot(path=f'/tmp/v17/{w}_{k}_sel.png')
                g.evaluate("()=>{start();human=(i,f)=>G.mode?modeThink(f):think(f);W.cd=0;paused=true;for(let i=0;i<420;i++)step();W.camInit=false;for(let i=0;i<30;i++)render()}")
                g.wait_for_timeout(200);g.screenshot(path=f'/tmp/v17/{w}_{k}_m{m}.png')
                if m==0:
                    g.evaluate("(()=>{let k=0;while(!W.over&&k++<40000)step();paused=false})()");g.wait_for_function("!$('resD').hidden",timeout=60000);g.wait_for_timeout(1500);g.screenshot(path=f'/tmp/v17/{w}_{k}_res.png')
        c.close()
    print(er)
