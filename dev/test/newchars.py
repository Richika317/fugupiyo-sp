# 新キャラの見た目、えらぶ画面、「何秒に1回」のマーク(newchars.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,1080));k=0
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    def shot():
        global k
        g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(k%2*960,k//2*540));k+=1
    g.evaluate("cfg.team=0;menu('local');0");g.wait_for_timeout(900);shot()
    for L,js in ((['クワガタ','サソリ','カピバラ','カブトムシ'],'c.n=2'),(['トラ','ライオン','スカンク','アヒル'],'a.tk=0;b.tk=430;c.lt=70;d.n=1;d.dk=200')):
        g.evaluate("window.__sky=0;cfg.slots.forEach((s,i)=>{s.r='cpu';s.c=CH.findIndex(x=>x.n===%s[i])});think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=false;0"%str(L));g.wait_for_timeout(1800)
        g.evaluate("(()=>{paused=true;const[a,b,c,d]=W.fs;W.fs.forEach((f,i)=>{f.frz=f.pf=f.inv=0;f.x=-190+i*125;f.y=-27});%s;W.camInit=false})()"%js);g.wait_for_timeout(900);shot()
    g.set_viewport_size({'width':420,'height':760});g.evaluate("menu('local')");g.wait_for_timeout(700);shot()
    o.save('/home/claude/t/newchars.png');print(er)
