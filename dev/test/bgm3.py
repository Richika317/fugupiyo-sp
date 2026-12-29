# 対戦の曲: 1回目はユーザーの曲、2回目はステージの曲。ループの位置で音がとぎれないか。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);er=[]
    g=ctx(b,viewport={'width':500,'height':400}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.evaluate("rd.render=()=>{};audio();0")
    for i in range(3):
        g.evaluate("start();0");g.wait_for_timeout(4000);print(i,g.evaluate("bgmNow&&[bgmNow.name,bgmNow.s.buffer.duration,bgmNow.s.loopStart,bgmNow.s.loopEnd]"))
    print('つなぎ目の似ぐあい',g.evaluate("(async()=>{const b=await loadSong('own'),x=b.getChannelData(0),R_=b.sampleRate,n=Math.floor(.5*R_),A=Math.round(40*R_),C=Math.round((40+161.62)*R_);let u=0,v=0,w=0;for(let i=0;i<n;i++){const p=x[A+i],q=x[C+i];u+=p*q;v+=p*p;w+=q*q}return u/Math.sqrt(v*w)})()"),er)
