# オフラインで8匹・8人: 選択画面、試合、チーム戦、みんなで(eight.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
M="window.GPS=[];navigator.getGamepads=()=>GPS;window.addGP=i=>GPS[i]={index:i,id:'x',connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};document.hasFocus=()=>true"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,1620));k=0
    c=ctx(b,viewport={'width':1280,'height':720});c.add_init_script(M);c.add_init_script("if(!localStorage.fugupiyoDX)localStorage.fugupiyoDX=JSON.stringify({slots:[{c:5,r:'you'},{c:1,r:'cpu'},{c:7,r:'off'},{c:10,r:'off'}],kb:1,rate:1,stock:3,time:2,lv:1,name:'a'})")
    g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    def shot():
        global k
        g.wait_for_timeout(700);g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB').resize((960,540)),(k%2*960,k//2*540));k+=1
    print('古い保存',g.evaluate("[cfg.slots.length,cfg.slots[0].c]"))
    g.evaluate("menu('local')");shot();g.click('text=8匹にする');shot();print(g.evaluate("cfg.slots.map(s=>s.r).join()"))
    g.evaluate("cfg.team=1;start();W.cd=0;0");g.wait_for_timeout(2500);print(g.evaluate("[W.fs.length,W.tm.join(''),W.fs.map(f=>COL[f.i]).join()]"));shot()
    g.set_viewport_size({'width':420,'height':760});g.evaluate("cfg.team=0;menu('local')");g.wait_for_timeout(700);g.screenshot(path='/home/claude/t/q.png');im=Image.open('/home/claude/t/q.png').convert('RGB');im.thumbnail((960,540));o.paste(im,(960,540));k=4;g.set_viewport_size({'width':1280,'height':720})
    g.evaluate("menu('party');for(let i=0;i<8;i++)addGP(i)");g.wait_for_timeout(800);print('つながった',g.evaluate("PT.s.filter(p=>p).length"));shot()
    g.evaluate("GPS.forEach(p=>p.buttons[0].pressed=true)");g.wait_for_timeout(700);g.evaluate("GPS.forEach(p=>p.buttons[0].pressed=false)");g.wait_for_timeout(200);g.evaluate("GPS[0].buttons[9].pressed=true");g.wait_for_timeout(900);g.evaluate("GPS[0].buttons[9].pressed=false;W.cd=0");shot();print(g.evaluate("[mode,W.party,W.fs.map(f=>tag(f)).join()]"))
    g.evaluate("GPS.length=2;cfg.pn=8;menu('party')");g.wait_for_timeout(700);print('2人+CPU',g.evaluate("PT.s.filter(p=>p).length+' '+document.querySelectorAll('#panels .panel').length"));g.evaluate("GPS.forEach(p=>{p.buttons[0].pressed=true})");g.wait_for_timeout(700);g.evaluate("GPS.forEach(p=>{p.buttons[0].pressed=false})");g.wait_for_timeout(200);g.evaluate("GPS[0].buttons[9].pressed=true");g.wait_for_timeout(900);print(g.evaluate("[mode,W.fs.map(f=>tag(f)).join()]"))
    o.save('/home/claude/t/eight.png');print(er)
