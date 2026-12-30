# レースとサッカーを画面で見る(modes.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
M="window.GPS=[];navigator.getGamepads=()=>GPS;window.addGP=i=>GPS[i]={index:i,id:'x',connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};document.hasFocus=()=>true"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,2160));k=0
    c=ctx(b,viewport={'width':1280,'height':720});c.add_init_script(M);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' else None);g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1200)
    def shot():
        global k
        g.wait_for_timeout(250);g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB').resize((960,540)),(k%2*960,k//2*540));k+=1
    # 自分のキャラもCPUの頭で動かして、早送り
    run="(n=>{const h=human;human=(i,f)=>modeThink(f);for(let i=0;i<n&&!W.over;i++)step();human=h;W.camInit=false})"
    g.evaluate("cfg.slots.forEach((s,i)=>s.r=i?'cpu':'you');menu('local')");g.click('.mB:nth-of-type(2)');shot()
    g.evaluate("start();0");g.evaluate(run+"(260)");shot();g.evaluate(run+"(500)");shot();g.evaluate(run+"(700)");shot()
    g.evaluate(run+"(20000)");g.wait_for_timeout(3500);print('結果',g.evaluate("[$('resD').hidden,$('resT').textContent,$('rank').innerText.replace(/\\n/g,' ')]"));shot()
    g.evaluate("cfg.stage=1;start();0");g.evaluate(run+"(900)");shot()
    g.evaluate("cfg.mode=2;cfg.stage=0;start();0");g.evaluate(run+"(330)");shot();g.evaluate("(()=>{let n=0;const h=human;human=(i,f)=>modeThink(f);while(!(W.gt>90)&&n++<6000)step();human=h;W.camInit=false})()");g.wait_for_timeout(300);shot()
    print(er[:5]);o.save('/home/claude/t/modes.png')
