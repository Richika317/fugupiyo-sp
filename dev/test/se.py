# 効果音(se.dat)が切り出せて、ちゃんと鳴るか。前の計算の音と大きさをくらべる。8123 番
exec(open('/home/claude/t/seloud.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);g=ctx(b,viewport={'width':500,'height':400}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.evaluate("rd.render=()=>{};audio()");g.wait_for_function("!!CB.end",timeout=20000);print(g.title())
    print('長さと、鳴りはじめ(秒)',g.evaluate("[...Object.entries(SB),...Object.entries(CB)].map(([k,b])=>{const x=b.getChannelData(0);let i=0;while(i<x.length&&Math.abs(x[i])<.02)i++;return k+' '+b.duration.toFixed(2)+' '+(i/b.sampleRate).toFixed(3)})"))
    g.evaluate("step=()=>{}")
    for k in'hit ram fire ko pop ucan cnt go win ui big pick place hov dry star bite boom zak bonk'.split(): print(k,round(g.evaluate(JS,k),3),end=' / ')
    print(er)
