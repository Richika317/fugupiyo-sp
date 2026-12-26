# 下のパネルの見た目(hud.png)。p2p/site を 8124 番で配ってから
from playwright.sync_api import sync_playwright
from PIL import Image
o=Image.new('RGB',(1280,1130));er=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1280,'height':720});g.set_default_timeout(120000);g.on('pageerror',lambda e:er.append(str(e)));g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('http://localhost:8124/',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.evaluate("$('wipe').style.display='none'")
    for w,h,n,st,x,y in((1280,720,4,0,0,0),(844,390,8,1,0,730),(390,800,4,1,860,730)):
        g.set_viewport_size({'width':w,'height':h})
        g.evaluate("([n,st])=>{window.__sky=0;cfg.lock=false;G={...cfg,stage:st,stock:3,rate:1,uc:1,rule:0};beginMatch(world([0,36,20,78,5,12,60,44].slice(0,n).map((c,i)=>({c,r:i?'cpu':'you'}))));paused=true;W.cd=0;W.t=200;W.fs.forEach((f,i)=>{f.rate=f.pr=[0,48.3,87.6,142.9,12,60,110,30][i];f.uc=[0,300,0,500,0,0,200,0][i];f.stock=[3,2,1,3,3,8,2,1][i];f.inv=0});if(n>4){W.fs[7].dead=true}W.camInit=false;for(let i=0;i<9;i++)render();0}",[n,st]);g.wait_for_timeout(700)
        g.screenshot(path='/home/claude/t/h_.png');im=Image.open('/home/claude/t/h_.png').convert('RGB')
        if h==720: im.crop((0,520,1280,720)).resize((1920,300)).save('/home/claude/t/hudbig.png')
        o.paste(im if h<720 else im,(x,y)) if h<800 else o.paste(im.crop((0,400,390,800)),(x,y))
    print(er)
o.save('/home/claude/t/hud.png')
