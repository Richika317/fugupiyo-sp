# 計算で作る効果音の大きさ(いちばん大きい0.05秒)を測る。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
JS='''async k=>{const a0=[ac,bus,verb,seG,NB];const c=new OfflineAudioContext(1,44100*4,44100);ac=c;NB=noiseBuf(c);seG=c.createGain();seG.connect(c.destination);bus=c.createGain();bus.gain.value=.8;bus.connect(seG);verb=hall(c,1.5);const v=c.createGain();v.gain.value=.5;verb.connect(v).connect(seG);
 const cr=crowd,bg=bgm;crowd=()=>{};bgm=()=>{};lastS={};SND.mute=false;if(window.SE_OFF)SE_OFF();SND[k]();crowd=cr;bgm=bg;const d=(await c.startRendering()).getChannelData(0);let m=0;for(let i=0;i+2205<=d.length;i+=1102){let s=0;for(let j=0;j<2205;j++)s+=d[i+j]**2;m=Math.max(m,Math.sqrt(s/2205))}return m}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=ctx(b,viewport={'width':500,'height':400}).new_page();g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.evaluate("rd.render=()=>{};W.demo=1;step=()=>{}")
    for k in'hit ram fire ko pop ucan cnt go win ui big'.split():
        print(k,[round(g.evaluate(JS,k),3) for _ in range(3)])
