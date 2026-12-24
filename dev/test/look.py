# 特技の見た目を場面ごとに撮る: python3 ../t/look.py  (fugu3 で http.server 8123 を動かしてから)
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
S=[('アヒル','for(let i=0;i<60;i++){a.x=-260+i*4;render()}'),('いぬ','P(-60,-60,0,5);P(60,-60,0,5);P(0,-60,0,5);st(20)'),('ねずみ','b.ch=300;b.co=0'),('ゴリラ','a.hold=61'),('ラクダ','a.g=10;shoot(a,{ax:1,ay:-.2});st(9)'),('サイ',''),('イカ','a.ink=0;b.ink=150'),('ハクチョウ','a.y=-160;shoot(a,{ax:1,ay:.1});st(6);a.x=-160;a.y=-27;b.fl=200'),('ダチョウ','a.x=-330;a.vx=11;st(34)'),('ペンギン','a.x=-300;a.vx=9;st(40);a.x=-200'),('ハムスター','a.g=8;st(70)'),('カエル','P2(a.x+110,a.y-50,-2,0);st(2);W.fx.forEach(p=>p.l=.5)'),('アザラシ','b.bb=170;b.y=-100'),('パンダ','P(-60,-60,4,5);st(20)'),('リス','for(let i=0;i<5;i++)P(-80+i*40,-60,0,5);st(16)'),('カメ','a.idle=99;st(2)'),('シカ','a.stun=30;a.uc=0;body(a,{fire:true,ax:0,ay:1});st(3)'),('キリン','b.x=60;shoot(a,{ax:-1,ay:0});W.fx.forEach(p=>p.l=.5)'),('アルマジロ','a.x=-250;a.vx=14;st(8);a.sz=1.5'),('チョウ','shoot(a,{ax:1,ay:.3});st(3);b.rv=100'),('カメレオン','shoot(a,{ax:1,ay:-.1});st(14)'),('イカ','a.ink=150'),('コアラ','b.stk=2;b.so=0'),('カピバラ','a.n=2;const q=spawnPoo(a,1.57,1.7,0,0,54);q.x=130;q.y=-190;q.vx=0;q.vy=1;q.st=4'),('ナマケモノ','a.slp=600')]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); c=ctx(b,viewport={'width':760,'height':430}); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); g.wait_for_function('typeof menu==="function"&&!!W')
    from PIL import Image,ImageDraw; import io
    im=[]
    for i,(n,js) in enumerate(S):
        g.evaluate("""([n,js])=>{cfg.stage=0;const id=n=>CH.findIndex(c=>c.n===n);cfg.slots=[{c:id(n),r:'you'},{c:0,r:'cpu'},{c:7,r:'off'},{c:10,r:'off'}];start();paused=true;W.cd=0;window.th0=window.th0||think;think=()=>Z;const[a,b]=W.fs;a.x=-110;b.x=120;for(const f of W.fs){f.y=-27;f.vx=f.vy=0;f.inv=0;f.face=1}b.face=-1;const st=n=>{for(let i=0;i<n;i++)step()};st(2);const Q=(o,x,y,vx,vy)=>{const p=spawnPoo(o,0);p.x=x;p.y=y;p.vx=vx;p.vy=vy},P=(...q)=>Q(a,...q),P2=(...q)=>Q(b,...q);render();eval(js);render();for(let i=0;i<4;i++)render();paused=true}""",[n,js]); g.wait_for_timeout(250)
        im.append((n,Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((456,258))))
    W=4;H=(len(im)+W-1)//W; sh=Image.new('RGB',(456*W,258*H))
    for i,(n,q) in enumerate(im): sh.paste(q,(i%W*456,i//W*258))
    sh.save('/home/claude/t/look.png'); print(er[:6])
