from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1280,'height':720});g.route('**/fonts.g*/**',lambda r:r.abort());er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text[:500]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_' not in m.text else None);g.goto('http://localhost:8124/',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W')
    g.evaluate("$('wipe').style.display='none'")
    o=Image.new('RGB',(1920,1080));k=0
    for st,v in((0,0),(0,1),(1,0),(1,1),(1,2),(1,3)):
        g.evaluate("([st,v])=>{window.__sky=v;cfg.lock=false;cfg.gq=1;cfg.stage=st;cfg.slots=[{c:0,r:'you'},{c:36,r:'cpu'},{c:20,r:'cpu'},{c:78,r:'cpu'}];start();paused=true;W.cd=0;W.fs.forEach((f,i)=>{f.rate=[12,67,118,150][i];f.x=[-300,-60,180,360][i];f.y=[-27,-260,-27,-180][i];f.inv=0});W.t=200;W.camInit=false;for(let i=0;i<9;i++)render();0}",[st,v]);g.wait_for_timeout(300);g.screenshot(path='/home/claude/t/c%d.png'%k);o.paste(Image.open('/home/claude/t/c%d.png'%k).convert('RGB').resize((640,360)),(k%3*640,k//3*360));k+=1
    for st in(0,1):
        g.evaluate("(st)=>{window.__sky=0;cfg.stage=st;start();paused=true;W.cd=0;W.fs.forEach((f,i)=>{f.x=[-700,-120,140,720][i];f.y=[-300,-27,-27,200][i];f.inv=0});W.t=200;W.camInit=false;for(let i=0;i<9;i++)render();0}",st);g.wait_for_timeout(700);g.screenshot(path='/home/claude/t/w%d.png'%st)
    for vw,vh,n in((1280,720,'u0'),(844,390,'u1')):
        g.set_viewport_size({'width':vw,'height':vh})
        g.evaluate("()=>{window.__sky=0;cfg.stage=0;start();paused=true;W.cd=0;W.fs.forEach((f,i)=>{f.x=[-840,-120,140,0][i];f.y=[-100,-27,-27,250][i];f.inv=0});W.t=200;W.camInit=false;for(let i=0;i<9;i++)render();0}");g.wait_for_timeout(700);g.screenshot(path='/home/claude/t/%s.png'%n)
    print(er)
o.crop((0,0,1920,720)).save('/home/claude/t/calm.png')

o=Image.new('RGB',(1920,1080))
for i,f in enumerate(['c0','c1','c2','c5','w0','w1']):o.paste(Image.open('/home/claude/t/%s.png'%f).convert('RGB').resize((960,540)) if i>3 else Image.open('/home/claude/t/%s.png'%f).convert('RGB').resize((480,270)),((i-4)*960,270) if i>3 else (i*480,0))
o.crop((0,0,1920,810)).save('/home/claude/t/calm2.png')

a=Image.open('/home/claude/t/u0.png').convert('RGB').resize((960,540));b2=Image.open('/home/claude/t/u1.png').convert('RGB').resize((960,444));o=Image.new('RGB',(960,984));o.paste(a,(0,0));o.paste(b2,(0,540));o.save('/home/claude/t/under.png')
