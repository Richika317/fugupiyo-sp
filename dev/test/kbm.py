# みんなで: キーボード・マウスの参加(8123 番)。使い方: python3 kbm.py
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
PADS="window.__p=Array(8).fill(0).map((_,i)=>({index:i,id:'Xbox',mapping:'standard',connected:false,axes:[0,0,0,0],buttons:Array(17).fill(0).map(()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__p.map(p=>p.connected?p:null);Document.prototype.hasFocus=()=>true"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':1280,'height':720});c.add_init_script(PADS);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    S="PT.s.map(p=>p?(p.km?'K':'P')+nm(p.c)+(p.ok?'○':''):'-').join(' ')+' | '+$('go').textContent+' | '+mode"
    def st(t,w=250):g.wait_for_timeout(w);print(t,'→',g.evaluate(S))
    def tile(n):
        q=g.evaluate("n=>{const q=document.querySelectorAll('#grid .tile')[n].getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2]}",n);return q
    def B(i,k):g.evaluate("([i,k])=>{__p[i].buttons[k].pressed=true}",[i,k]);g.wait_for_timeout(100);g.evaluate("([i,k])=>{__p[i].buttons[k].pressed=false}",[i,k]);g.wait_for_timeout(100)
    g.evaluate("cfg.pn=0;cfg.mode=0;cfg.stage=0");g.click('#party');g.wait_for_timeout(900);g.screenshot(path='/tmp/k0.png');st('だれもいない')
    g.mouse.move(600,300);st('マウスを動かすだけでは参加しない')
    g.mouse.click(*tile(20));st('キャラ21をクリックで参加して置く')
    g.mouse.click(*tile(33));st('別のキャラをクリック');g.mouse.click(*tile(33));st('同じキャラをもう一度で持ち直す')
    g.mouse.move(*tile(5));st('マウスでえらぶ');g.keyboard.press('Space');st('スペースで置く');g.mouse.click(*tile(5),button='right');st('右クリックで持ち直す')
    g.keyboard.down('ArrowRight');g.wait_for_timeout(500);g.keyboard.up('ArrowRight');st('矢印で動く');g.keyboard.press('Space');st('置く')
    g.evaluate("__p[0].connected=true");st('コントローラーも参加');B(0,0);st('Aで置く');g.screenshot(path='/tmp/k1.png')
    g.click('.step button:nth-of-type(2)');st('マウスで＋');g.click('.step button:nth-of-type(1)');st('マウスで−')
    g.click('#panels .panel button');st('ぬける');g.keyboard.press('Space');st('スペースで参加');g.keyboard.press('Space');st('スペースで置く');g.wait_for_timeout(400);g.keyboard.press('Space');st('スペースで開始',600)
    print('タグ',g.evaluate("W.fs.map(f=>[tag(f),f.hu,f.i].join('/')).join(' ')"))
    me="W.fs.find(f=>PT.s[f.hu]&&PT.s[f.hu].km)";ot="W.fs.find(f=>PT.s[f.hu]&&!PT.s[f.hu].km)"
    g.evaluate("W.cd=0;W.fs.forEach(f=>{f.inv=99999;f.land=0;f.s={...f.s,hold:0,fwd:0}});window.LG=[];const o=shoot;shoot=(f,c)=>{const r=o(f,c);LG.push([tag(f),Math.round(f.vx),Math.round(f.vy)].join());return r};0")
    def rs():g.evaluate("W.fs.forEach((f,i)=>{f.x=i?200:-200;f.y=-27;f.vx=f.vy=0;f.g=f.s.gm;f.cool=0;f.stun=0});LG.length=0;0");g.wait_for_timeout(150)
    def pos():return g.evaluate("(()=>{const f=%s;return toS(f.x,f.y)})()"%me)
    rs();x,y=pos();g.mouse.move(x+200,y-200);g.wait_for_timeout(80);g.mouse.down();g.mouse.up();g.wait_for_timeout(350);print('左クリック 右上へ飛ぶ',g.evaluate("LG.join(' ')"),'照準',g.evaluate("!$('cur').hidden"))
    rs();x,y=pos();g.mouse.move(x+200,y-150);g.wait_for_timeout(80);g.mouse.down(button='right');g.mouse.up(button='right');g.wait_for_timeout(350);print('右クリック 右上に撃つ(左下へ)',g.evaluate("LG.join(' ')"))
    rs();g.keyboard.down('ArrowLeft');g.keyboard.down('ArrowUp');g.wait_for_timeout(60);g.keyboard.press('Space');g.wait_for_timeout(350);g.keyboard.up('ArrowLeft');g.keyboard.up('ArrowUp');print('矢印左上+スペース',g.evaluate("LG.join(' ')"),'照準',g.evaluate("!$('cur').hidden"))
    rs();g.keyboard.down('KeyD');g.wait_for_timeout(60);g.keyboard.press('KeyF');g.wait_for_timeout(350);g.keyboard.up('KeyD');print('D+F',g.evaluate("LG.join(' ')"))
    rs();g.keyboard.down('Space');g.wait_for_timeout(1600);g.keyboard.up('Space');n=g.evaluate("LG.length");g.wait_for_timeout(600);print('スペース長押しで連射',n,'はなすと止まる',g.evaluate("LG.length")-n<=1)
    rs();B(0,0);g.wait_for_timeout(300);print('コントローラーは自分だけ',g.evaluate("LG.join(' ')"));g.screenshot(path='/tmp/k2.png')
    g.keyboard.press('Escape');g.wait_for_timeout(200);print('Escでポーズ',g.evaluate("paused"));g.keyboard.press('Escape');g.wait_for_timeout(400);print('もどる',g.evaluate("!paused"))
    g.evaluate("W.over=1;W.order=[...W.fs];0");g.wait_for_function("!$('resD').hidden",timeout=20000);g.wait_for_timeout(1300);print(g.inner_text('#resP').replace('\n',' '));g.keyboard.press('Space');g.wait_for_timeout(200);print(' スペース',g.inner_text('#resP').replace('\n',' '));B(0,0);g.wait_for_function("mode==='menu'&&view==='party'",timeout=8000);st('結果からもどる',600)
    g.evaluate("menu('local')");g.wait_for_timeout(500);g.evaluate("cfg.slots[0].r='you';start()");g.wait_for_timeout(500);print('ひとりで も動く',g.evaluate("[mode,!!W.party,W.humans].join()"),er)
