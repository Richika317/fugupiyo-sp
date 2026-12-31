# オンラインとみんなでの、レースとサッカー。8123 番
S=open('/home/claude/t/net.py').read();exec(S[:S.index("\nwith sync_playwright")])
GP="window.GPS=[];navigator.getGamepads=()=>GPS;window.addGP=i=>GPS[i]={index:i,id:'x',connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};document.hasFocus=()=>true"
AI="human=(i,f)=>{const c=modeThink(f);return c};0"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    import sys
    for md in([int(sys.argv[1])] if len(sys.argv)>1 and sys.argv[1]!='5' else [] if len(sys.argv)>1 else(1,2,3,4)):
        c=b.new_context(viewport={'width':520,'height':400}) if False else ctx(b,viewport={'width':520,'height':400});c.add_init_script(MOCK);er=[];A,Q=c.new_page(),c.new_page()
        for n,g in(('A',A),('B',Q)):
            g.on('pageerror',lambda e,n=n:er.append(n+str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("cfg.name='%s';rd.render=()=>{};cfg.time=1"%('たろう' if n=='A' else 'はなこ'));g.click('#online');g.wait_for_timeout(400)
        A.click('#mkRoom');A.wait_for_selector('.code',timeout=9000);code=A.inner_text('#selHead .code');Q.wait_for_timeout(500);Q.fill('#cd',code);Q.click('#joinRoom');Q.wait_for_function("view==='room'",timeout=9000)
        A.evaluate("cfg.mode=%d;cfg.fill=8;ch()"%md);A.wait_for_timeout(700);print('参加者の画面',Q.inner_text('#selOpt').split());A.click('#go');Q.click('#go');Q.wait_for_function("mode==='play'",timeout=9000)
        for g in(A,Q):g.evaluate(AI)
        A.wait_for_function('W.cd<45',timeout=90000)
        for i in range(6):
            A.wait_for_timeout(2500);q="[W.t,W.cd,...W.fs.slice(0,3).map(f=>f.x+','+f.y),W.bl?W.bl.x+','+W.bl.y+' '+W.sc:W.fs.map(f=>f.rk).join('')+' '+W.fs.map(f=>f.fall)].map(v=>typeof v==='number'?v:v.replace(/\\.\\d+/g,'')).join(' | ')";print(A.evaluate(q),'\n   ',Q.evaluate(q))
        print('bytes',A.evaluate('window.__max'),A.evaluate('window.__over'))
        if md==1:A.evaluate("W.fs.forEach((f,i)=>{if(i<2){f.x=15650+i*30;f.y=-100;f.out=0;f.hc++}});0")
        elif md==3:A.evaluate("W.fs.slice(1).forEach(f=>brOut(f,{o:0}));0")
        elif md==4:
            A.evaluate("W.gs=0;W.gs2=0;if(!(W.gt>0)){W.bl.sv=0;W.fs.forEach(f=>{f.x=(W.tm[f.i]?1:-1)*650;f.y=-300;f.vx=f.vy=0;f.hc++});W.bl.x=300;W.bl.y=-50;W.bl.vy=5;W.bl.vx=0;ballHit(W.bl,0)}0");Q.wait_for_function('rpT()>20',timeout=30000);print('リプレイ',A.evaluate('[W.gt,W.gs,W.sc.join(),RP.L.length]'),Q.evaluate('[W.gt,W.gs,W.sc.join(),RP.L.length]'));A.evaluate('W.sc[0]=9;0')
        else:A.evaluate("W.tl=30;W.sc=[2,1];W.gt=0;0")
        Q.wait_for_function("!$('resD').hidden",timeout=60000);A.wait_for_timeout(300);T="[$('resT').textContent,$('rank').innerText.replace(/\\n/g,' ')].join(' / ')";print(A.evaluate(T),'\n   ',Q.evaluate(T));A.click('#again');Q.click('#again');Q.wait_for_function("mode==='menu'",timeout=20000);print('部屋へもどる',A.evaluate('view'),Q.evaluate('view'),er);c.close()
    if len(sys.argv)>1 and sys.argv[1]!='5':sys.exit()
    c=ctx(b,viewport={'width':1280,'height':720});c.add_init_script(GP);er=[];g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.wait_for_timeout(800)
    for md in(1,2,3,4):
        g.evaluate("cfg.mode=%d;menu('party');for(let i=0;i<4;i++)if(!GPS[i])addGP(i)"%md);g.wait_for_timeout(900);g.evaluate("GPS.forEach(p=>p.buttons[0].pressed=true)");g.wait_for_timeout(700);g.evaluate("GPS.forEach(p=>p.buttons[0].pressed=false)");g.wait_for_timeout(200);g.evaluate("GPS[0].buttons[9].pressed=true");g.wait_for_timeout(900);g.evaluate("GPS.forEach(p=>p.buttons[9].pressed=false);ptHuman=(i,f)=>i===3?Z:modeThink(f);W.cd=0;0")
        g.evaluate("for(let i=0;i<700;i++)step();0");g.wait_for_timeout(2500);print('みんなで',g.evaluate("[mode,W.party,G.mode,W.fs.map(f=>Math.round(f.x)+(f.hu>=0?'P':'c')).join(' ')]"));g.screenshot(path='/home/claude/t/pm%d.png'%md);g.evaluate("while(!W.over)step();0");g.wait_for_timeout(3500);print(g.evaluate("[$('resD').hidden,$('resT').textContent]"),er)
