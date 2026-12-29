# ゲームのアイコン(ひよこ)を、ゲームのモデルから作る → fugu3/icon-512.png, icon-192.png, icon-180.png, icon-48.png。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import base64,io
from PIL import Image,ImageDraw,ImageFilter
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000)
    d=g.evaluate("(async()=>{bigMake([0]);for(let i=0;i<50&&!(bigOf(0)===BIGF.get(0));i++)await new Promise(r=>setTimeout(r,100));return bigOf(0).src})()")
c=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA');c=c.crop(c.getbbox())
N=1024;o=Image.new('RGB',(N,N));q=ImageDraw.Draw(o)
for y in range(N):t=y/N;q.line([(0,y),(N,y)],fill=(int(58-20*t),int(170-65*t),int(245-20*t)))  # 青い空
import math
for i in range(0,16,2):  # うすい光のすじ
    a,e=i*math.pi/8,(i+1)*math.pi/8;r=Image.new('L',(N,N),0);ImageDraw.Draw(r).polygon([(N/2,N*.56),(N/2+1500*math.cos(a),N*.56+1500*math.sin(a)),(N/2+1500*math.cos(e),N*.56+1500*math.sin(e))],fill=38);o.paste((255,255,255),(0,0),r)
s=min(N*.84/c.width,N*.86/c.height);c=c.resize((int(c.width*s),int(c.height*s)),Image.LANCZOS);x,y=(N-c.width)//2,int(N*.53-c.height/2)
A=Image.new('L',(N,N),0);A.paste(c.getchannel('A'),(x,y));w=A.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(2))
o.paste((14,28,66),(0,14),w);o.paste((255,255,255),(0,0),w);o.paste(c,(x,y),c)
for n in(512,192,180,48):o.resize((n,n),Image.LANCZOS).save('/home/claude/fugu3/icon-%d.png'%n,optimize=True)
