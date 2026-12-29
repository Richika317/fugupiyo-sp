# 曲: タイトル、対戦の順番、ループのつなぎ目(1に近いほどよい)。公開用のページ(8124 番)で見る
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);er=[]
    g=ctx(b,viewport={'width':500,'height':400}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8124/',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.evaluate("rd.render=()=>{};audio();menu();0");g.wait_for_timeout(4000)
    now="bgmNow&&[bgmNow.name,bgmNow.s.loopStart,bgmNow.s.loopEnd,bgmNow.s.buffer.duration].join(' ')";print('タイトル',g.evaluate(now))
    for st in(0,1):
        for i in range(3):
            g.evaluate("cfg.stage=%d;start();0"%st);g.wait_for_timeout(4000);print(st,i,g.evaluate(now))
    for k in'title own space space2 field field2'.split():print(k,'つなぎ目',g.evaluate("(async k=>{const b=await loadSong(k),t=TRACK[k],x=b.getChannelData(0),R_=b.sampleRate,n=Math.floor(.3*R_),A=Math.round(t[1]*R_),C=Math.round((t[1]+t[2])*R_);let u=0,v=0,w=0,e=0;for(let i=0;i<n;i++){const p=x[A+i],q=x[C+i]||0;u+=p*q;v+=p*p;w+=q*q}for(let i=0;i<x.length;i++)e+=x[i]*x[i];return [(u/Math.sqrt(v*w)).toFixed(3),'大きさ',Math.sqrt(e/x.length).toFixed(3)].join(' ')})('%s')"%k))
    print(er)
