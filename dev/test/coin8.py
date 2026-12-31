# みんなで: 8人がコインを持って置く。全員ぶん、ねらったキャラに置けるか、持ち直し、ランダム、ボタンを押す、ステージ、途中参加、1人+CPU、もどる、結果からもどる。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import sys
W_,H_=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720)
PADS="window.__p=Array(8).fill(0).map((_,i)=>({index:i,id:i==1?'Pro Controller 057e':'Xbox',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array(17).fill(0).map(()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__p.map(p=>p.connected?p:null);Document.prototype.hasFocus=()=>true"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':W_,'height':H_});c.add_init_script(PADS);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]+(e.stack or '')[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("rd.render=()=>{};0")
    K=lambda i,k:k^1 if i==1 and k<4 else k
    def B(i,k,ms=90):k=K(i,k);g.evaluate("([i,k])=>{__p[i].buttons[k].pressed=true}",[i,k]);g.wait_for_timeout(ms);g.evaluate("([i,k])=>{__p[i].buttons[k].pressed=false}",[i,k]);g.wait_for_timeout(80)
    # 本物の人のように、スティックでねらった所まで動かす
    def go(i,sel,n=0):
        r=g.evaluate("""([i,sel,n])=>new Promise(res=>{const t0=performance.now();const f=()=>{const e=document.querySelectorAll(sel)[n],q=e.getBoundingClientRect(),p=PT.s[i],a=__p[i].axes,dx=q.left+q.width/2-p.px,dy=q.top+q.height/2-p.py,d=Math.hypot(dx,dy);if(d<9||performance.now()-t0>6000){a[0]=a[1]=0;res([d<9,performance.now()-t0|0])}else{const m=Math.max(.3,Math.min(1,d/160));a[0]=dx/d*m;a[1]=dy/d*m;requestAnimationFrame(f)}};f()})""",[i,sel,n]);g.wait_for_timeout(50);return r
    S="[PT.s.map(p=>p?nm(p.c)+(p.ok?'○':''):'-').join(' '),$('go').textContent,mode,view].join(' | ')"
    g.evaluate("cfg.pn=0;cfg.mode=0;cfg.stage=0;menu('party')");g.wait_for_timeout(700);T=[5,95,0,40,63,77,19,88];ms=[]
    for i,t in enumerate(T):r=go(i,'#grid .tile',t);ms.append(r[1]);B(i,0)
    got=g.evaluate("PT.s.map(p=>p.c)");print('ねらい通り',got==T,'かかった時間(ms)',ms);print(g.evaluate(S))
    B(3,1);g.wait_for_timeout(100);print('4Pが持ち直す',g.evaluate("[PT.s[3].ok,ptRdy()].join()"));B(0,0);print(' そろわないと始まらない',g.evaluate('mode'));B(3,2);print('4Pランダム',g.evaluate("[PT.s[3].c,PT.s[3].ok].join()"))
    r=go(2,"#selOpt button",2);B(2,0);print('手でボタンを押す(サッカー)',r[0],g.evaluate('cfg.mode'),'置いたまま',g.evaluate("PT.s[2].ok"));go(2,"#selOpt button",0);B(2,0);B(5,5);print('R: ステージ',g.evaluate('cfg.stage'));B(5,4)
    B(6,8);g.wait_for_timeout(200);print('−: ルール',g.evaluate("!$('ruleD').hidden"));g.wait_for_timeout(400);B(6,1);g.wait_for_timeout(300);print(' Bで閉じる',g.evaluate("$('ruleD').hidden"),g.evaluate("PT.s[6].ok"))
    if g.evaluate("!PT.s[6].ok"):B(6,0)
    print(g.evaluate(S));g.wait_for_timeout(500);B(7,9);g.wait_for_timeout(500);print('スタートで開始',g.evaluate("[mode,W.fs.length,W.fs.filter(f=>f.hu>=0).length,W.fs.map(f=>f.s.n).join(' ')].join(' ')"))
    g.evaluate("W.cd=0;W.over=1;W.order=[...W.fs];0");g.wait_for_function("!$('resD').hidden",timeout=20000);g.wait_for_timeout(1300)
    for i in range(8):B(i,0)
    g.wait_for_function("mode==='menu'&&view==='party'",timeout=8000);g.wait_for_timeout(500);print('結果からもどる',g.evaluate(S))
    g.evaluate("__p.forEach((p,i)=>p.connected=i===4)");g.wait_for_timeout(300);B(4,0);print('1人だけ',g.evaluate(S));r=go(4,"#selFill .step button",1);N="[cfg.pn,ptSum(),ptCpu().map(v=>v?1:0).join(''),document.querySelector('.step b').textContent,document.querySelector('.cn').textContent,$('go').disabled].join(' ')";L=[]
    for k in range(9):B(4,0);L.append(g.evaluate('ptSum()'))
    print(' ＋を9回',L,g.evaluate(N));B(4,6);B(4,6);print(' ZLを2回',g.evaluate(N));B(4,7);print(' ZRを1回',g.evaluate(N));go(4,"#selFill .step button",0);L=[]
    for k in range(8):B(4,0);L.append(g.evaluate('ptSum()'))
    print(' −を8回',L,g.evaluate(N));B(4,7);B(4,7);g.screenshot(path='/tmp/step.png');print(' ZRを2回',g.evaluate(N),g.evaluate(S));g.wait_for_timeout(450);go(4,'#go');B(4,0);g.wait_for_timeout(500);print(' はじめる',g.evaluate("[mode,W.fs.length].join()"))
    g.evaluate("menu('party')");g.wait_for_timeout(500);g.evaluate("__p[0].connected=true");g.wait_for_timeout(300);print('途中参加',g.evaluate("PT.s.map(p=>p?p.gp:'-').join()"));g.evaluate("__p[4].connected=false");g.wait_for_timeout(300);print('ぬける',g.evaluate("PT.s.map(p=>p?p.gp:'-').join()"),g.evaluate("[...$('ptC').children].filter(e=>!e.hidden).length"),'個のコイン')
    g.evaluate("__p[0].buttons[1].pressed=true");g.wait_for_timeout(1300);g.evaluate("__p[0].buttons[1].pressed=false");print('B長押し',g.evaluate('view'));g.evaluate("menu('local')");g.wait_for_timeout(300);print('ひとりで にコインが残らない',g.evaluate("getComputedStyle($('ptC')).display"),er)
