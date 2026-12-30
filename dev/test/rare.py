# めったに起きない終わり方の結果画面: 同点、時間切れ、同時脱落、自分だけ、など。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
C=[("サッカー延長でも同点","mode:2","W.sc=[1,1];W.gd=1;W.tl=2"),("サッカー0-0で時間切れ→延長","mode:2","W.tl=2"),("サッカー オウンゴール","mode:2","W.bl.by=1;point(0)"),("バレー最後の1点","mode:4","W.sc=[2,1];point(0)"),
("レース だれもゴールしない","mode:1","W.rt=RLIM-2"),("レース 全員同時にゴール","mode:1","W.fs.forEach(f=>{f.x=goalX()+5})"),("バトロワ 最後の2匹が同時","mode:3","W.fs.slice(2).forEach(f=>brOut(f,{o:0}));const[a,b]=W.fs;W.cd=0;[a,b].forEach(f=>f.inv=0);W.ps=[{...{x:a.x,y:a.y,vx:0,vy:0,r:20,o:1,l:9,age:5,id:1,a:0,b:0}},{...{x:b.x,y:b.y,vx:0,vy:0,r:20,o:0,l:9,age:5,id:2,a:0,b:0}}]"),
("対戦 時間切れ 全員同点","mode:0,rule:1","W.tl=2;W.fs.forEach(f=>{f.ko=f.fall=0})"),("対戦 チーム同点","mode:0,rule:1,team:1","W.tl=2;W.fs.forEach(f=>{f.ko=f.fall=0})"),("対戦 ストック最後の2匹が同時","mode:0,rule:0,stock:1","W.fs.slice(2).forEach(f=>{f.x=5000});step();W.fs.slice(0,2).forEach(f=>{f.inv=0;f.x=5000})")]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=ctx(b,viewport={'width':900,'height':560}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]+(e.stack or '')[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("rd.render=()=>{};0")
    for n,c,do in C:
        g.evaluate("()=>{Object.assign(cfg,{mode:0,rule:0,stock:3,time:1,team:0,stm:1,vp:3,stage:0},{%s});cfg.slots.forEach((q,i)=>{q.r=i<4?(i?'cpu':'you'):'off';q.c=i});$('resD').hidden=true;start();think=modeThink=()=>Z;W.cd=0;paused=true;for(let i=0;i<5;i++)step();W.fs.forEach(f=>{f.inv=0;f.frz=0;f.pf=0});%s;0}"%(c,do))
        t=g.evaluate("(()=>{let k=0;while(!W.over&&k++<20000)step();paused=false;return k})()")
        try:g.wait_for_function("!$('resD').hidden",timeout=25000);print(n,'|',t,'フレーム |',g.inner_text('#resT'),'|',' / '.join(g.evaluate("[...document.querySelectorAll('#rank li')].map(l=>l.innerText.replace(/\\s+/g,' '))")))
        except Exception:print(n,'結果が出ない',g.evaluate("[mode,W.over,W.t].join()"))
    print(er)
