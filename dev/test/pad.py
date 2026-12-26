# コントローラーだけで、メニュー→試合→ポーズ→結果まで動かせるか(8124 番)
from playwright.sync_api import sync_playwright
FAKE="""window.GP={id:window.__pid||'Xbox',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.GP,null,null,null];Document.prototype.hasFocus=()=>true"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:er.append(str(e)));g.route('**/fonts.g*/**',lambda r:r.abort());g.add_init_script(FAKE);g.goto('http://localhost:8124/',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W')
    g.evaluate("window.R0=rd.render;0")
    def btn(n,ms=130): g.evaluate("n=>GP.buttons[n].pressed=true",n);g.wait_for_timeout(ms);g.evaluate("n=>GP.buttons[n].pressed=false",n);g.wait_for_timeout(350)
    def st(x,y,ms=130): g.evaluate("([x,y])=>{GP.axes[0]=x;GP.axes[1]=y}",[x,y]);g.wait_for_timeout(ms);g.evaluate("GP.axes[0]=GP.axes[1]=0");g.wait_for_timeout(200)
    cur=lambda:g.evaluate("PAD.el?(PAD.el.id||PAD.el.textContent.trim()):null")
    btn(12);print('最初',cur());st(0,1);print('下',cur());st(0,-1);print('上',cur());btn(0,200);g.wait_for_function("view==='local'");g.wait_for_timeout(600);print('選択画面',cur())
    st(1,0);st(1,0);st(0,1);c=cur();btn(0);print('キャラを選ぶ',c,g.evaluate("CH[cfg.slots[0].c].n"),'つぎも同じ場所',cur());g.screenshot(path='/home/claude/t/pad.png')
    btn(1);print('Bでもどる',g.evaluate('view'));btn(0);g.wait_for_timeout(500);btn(9);g.wait_for_function("mode==='play'");g.wait_for_timeout(300);g.evaluate("W.cd=0;think=()=>Z;W.fs[0].x=0;W.fs[0].y=-200;W.fs[0].vx=W.fs[0].vy=0;W.fs[1].x=350;W.fs[0].inv=W.fs[1].inv=99999;0")
    def act(n,x,y):
        g.evaluate("([x,y])=>{const f=W.fs[0];W.ps=[];f.x=0;f.y=-250;f.vx=f.vy=0;f.g=5;f.cool=0;f.stun=0;f.br=0;f.on=null;GP.axes[0]=x;GP.axes[1]=y;window.PV=null;if(!window.s1){window.s1=shoot;shoot=(f,c)=>{const r=s1(f,c);if(f.hu===0){PV=[+f.vx.toFixed(1),+f.vy.toFixed(1)];window.PCN=(window.PCN||0)+1}return r}}}",[x,y]);g.evaluate("n=>GP.buttons[n].pressed=true",n);g.wait_for_timeout(450);v=g.evaluate("PV");g.evaluate("n=>{GP.buttons[n].pressed=false;GP.axes[0]=GP.axes[1]=0}",n);g.wait_for_timeout(250);return v
    print('Aで右へ飛ぶ',act(0,1,0),'Bで右へ撃つ(左へ飛ぶ)',act(1,1,0),'Rで上へ',act(7,0,-1))
    g.evaluate("window.PCN=0;W.fs[0].g=5;W.fs[0].on=null;GP.buttons[0].pressed=true;0");g.wait_for_timeout(2500);print('長押しで連射',g.evaluate("PCN"));g.evaluate("GP.buttons[0].pressed=false;0")
    btn(9);print('ポーズ',g.evaluate("!$('pzD').hidden"));g.wait_for_timeout(400);print(cur());btn(0);print('つづける',g.evaluate("$('pzD').hidden"))
    g.evaluate("W.fs.forEach((f,i)=>{if(i){f.stock=1;f.inv=0;f.land=0;f.x=2000}});0");g.wait_for_function("!$('resD').hidden",timeout=60000);g.wait_for_timeout(1500);print('結果',cur());btn(0);print('もう一回',g.evaluate("mode==='play'&&$('resD').hidden"))
    g.evaluate("GP.id='Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)';0");g.wait_for_timeout(300);g.evaluate("W.cd=0;0");print('ニンテンドーのA(1番)で右へ飛ぶ',act(1,1,0));print(er)
