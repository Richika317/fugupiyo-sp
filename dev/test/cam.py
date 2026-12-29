# カメラ(スマブラふう): 近いと寄る、はなれると引く、場外の線は画面の外、外に出たキャラはまるいマド(cam.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);o=Image.new('RGB',(960*3,540*3));er=[]
    for row,(vw,vh) in enumerate(((960,540),(1280,540),(420,760))):
        g=ctx(b,viewport={'width':vw,'height':vh}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
        g.evaluate("window.__sky=0;cfg.stage=%d;cfg.slots.forEach((s,i)=>{s.r=i<2?'cpu':'off'});cfg.slots[0].c=7;cfg.slots[1].c=50;think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=true;0"%(row%2))
        for col,(ax,ay,bx,by) in enumerate(((-60,-40,60,-40),(-700,-300,300,-40),(-905,-200,100,-590))):
            g.evaluate("(()=>{const[a,b]=W.fs;a.x=%d;a.y=%d;b.x=%d;b.y=%d;a.inv=b.inv=0;a.frz=b.frz=a.pf=b.pf=0;W.camInit=false})()"%(ax,ay,bx,by));g.wait_for_timeout(500);g.screenshot(path='/home/claude/t/q.png')
            im=Image.open('/home/claude/t/q.png').convert('RGB');im.thumbnail((960,540));o.paste(im,(col*960,row*540))
            # 場外の線の4つの角が、画面(下のパネルより上)の外にあるか
            print(vw,vh,col,g.evaluate("(()=>{const bot=innerHeight-HM,P=[[B.l,0],[B.r,0],[0,B.t],[0,B.b]].map(([x,y])=>toS(x||W.cam.x,y||W.cam.y).map(Math.round));return{s:+W.cam.s.toFixed(2),l:P[0][0],r:P[1][0]-innerWidth,t:P[2][1],b:P[3][1]-bot}})()"))
        g.close()
    o.resize((1920,1080)).save('/home/claude/t/cam.png');print(er)
