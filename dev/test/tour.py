# 全部の画面を撮る(tour-*.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=ctx(b,viewport={'width':1280,'height':720}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(3000)
    S=lambda n:(g.wait_for_timeout(400),g.screenshot(path='/home/claude/t/tour-%s.png'%n))
    S('1title');g.mouse.click(640,360);g.wait_for_timeout(1500);S('2home');g.click('#solo');g.wait_for_timeout(1500);S('3sel')
    g.evaluate("cfg.slots.forEach((s,i)=>s.r=i<1?'you':i<4?'cpu':'off');cfg.slots[0].c=18;cfg.slots[1].c=50;cfg.slots[2].c=7;cfg.slots[3].c=35;cfg.stage=0;think0=think;start()");g.wait_for_timeout(700);S('4vs');g.wait_for_function('W.cd<110',timeout=30000);S('5count');g.evaluate('paused=true;W.cd=112');g.wait_for_timeout(300);S('5ent');g.evaluate('paused=false');g.wait_for_function('W.cd<40',timeout=30000);S('6go')
    g.wait_for_function('W.cd===0',timeout=30000);g.wait_for_timeout(3500);g.evaluate("W.fs[1].rate=45;W.fs[2].rate=95;W.fs[3].rate=140;W.fs[0].rate=12");g.wait_for_timeout(300);S('7battle')
    g.evaluate("pause(true)");S('8pause');g.evaluate("pause(false)");g.evaluate("const f=W.fs[2];f.x=5000");g.wait_for_function('W.fs[2].out>0&&W.fs[2].out<4',timeout=30000);g.wait_for_timeout(420);g.evaluate('paused=true');S('8rev');g.evaluate('paused=false')
    g.evaluate("W.fs.slice(1).forEach((f,i)=>{f.stock=1;if(i)f.x=3000});const t=W.fs[1],m=W.fs[0];t.x=m.x+60;t.y=m.y;t.rate=150;t.inv=0");g.evaluate("const t=W.fs[1],m=W.fs[0];knock(t,1,-.3,30,0,10)");g.wait_for_function('W.over>8',timeout=30000);S('9finish');g.wait_for_function("!$('resD').hidden",timeout=30000);g.wait_for_timeout(900);S('10result')
    g.evaluate("G.stage=1;cfg.stage=1;$('resD').hidden=true;start()");g.wait_for_function('W.cd===0',timeout=40000);g.wait_for_timeout(2500);S('11field');print(er)
