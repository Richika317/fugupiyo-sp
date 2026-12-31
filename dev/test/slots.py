exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
PADS="window.__p=Array(8).fill(0).map((_,i)=>({index:i,id:'Xbox',mapping:'standard',connected:false,axes:[0,0,0,0],buttons:Array(17).fill(0).map(()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__p.map(p=>p.connected?p:null);Document.prototype.hasFocus=()=>true"
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':1280,'height':720});c.add_init_script(PADS);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    o=Image.new('RGB',(1280,5*728));k=0
    def snap(t):
        global k
        g.wait_for_timeout(350);print(t,g.evaluate("[[...document.querySelectorAll('#panels .who')].map(e=>e.textContent).join(' '),document.querySelector('.step b').textContent,'一覧の高さ '+$('grid').offsetHeight].join(' | ')"))
        if k<5:g.screenshot(path='/tmp/q.png');o.paste(Image.open('/tmp/q.png').convert('RGB'),(0,k*728))
        k+=1
    g.evaluate("menu('party')");snap('0人')
    g.evaluate("__p[0].connected=true");snap('1人')
    g.evaluate("__p[1].connected=__p[2].connected=true");snap('3人')
    g.evaluate("ptAdd(1);ptAdd(1)");snap('＋2回')
    g.evaluate("__p.forEach(p=>p.connected=true)");snap('8人')
    g.evaluate("__p.forEach((p,i)=>p.connected=i==4)");snap('5Pだけ残る')
    g.evaluate("ptAdd(1)");snap('＋');g.evaluate("ptAdd(-9)");snap('−')
    g.evaluate("cfg.pn=3;ptStart()");g.wait_for_timeout(300);print(g.evaluate("[mode,W.fs.map(tag).join()].join(' ')"),er)
    for w,h in[(390,844),(844,390),(1920,950)]:
        g.set_viewport_size({'width':w,'height':h});g.evaluate("__p.forEach((p,i)=>p.connected=i<(innerWidth<500?8:3));menu('party')");g.wait_for_timeout(500);g.evaluate("$('sel').scrollTop=9999");g.wait_for_timeout(200);g.screenshot(path=f'/tmp/sl{w}.png')
    o.save('/tmp/slot.png')
