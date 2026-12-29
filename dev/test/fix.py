# 文字の量でUIが動かないか: キャラや文を変えながら、部品の場所と大きさをくらべる。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
MOCK=open('/home/claude/t/net.py').read().split("MOCK='''")[1].split("'''")[0]
SNAP='''()=>{const o={};for(const e of document.querySelectorAll('#sel>*,#selHead,#selOpt,#selOpt>*,#grid,#selInfo,#selInfo>*,#panels,.pw,.panel,.desc,.fight,.fight>*,#selFill,#selFill>*,#selMsg,#go,#copy,#resB>*,#resL>*,#rank,#resP,#pzD .box,#pzD .box>*,#vOnline>*,#menu .snd,#vHome>*')){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect(),p=e.parentElement;const k=(e.id?'#'+e.id:(p.id?'#'+p.id:p.className)+'>'+(e.className||e.tagName)+':'+[...p.children].indexOf(e));o[k]=[r.left,r.top,r.width,r.height].map(Math.round).join()}return o}'''
def cmp(g,name,steps,skip=(),wait=60):
    base=None;bad={}
    for label,js in steps:
        g.evaluate(js);g.wait_for_timeout(wait);s=g.evaluate(SNAP)
        if base is None:base=s;continue
        for k in s:
            if k in base and base[k]!=s[k] and not any(x in k for x in skip):bad.setdefault(k,[]).append((label,base[k],s[k]))
    if bad or '-v' in sys.argv:print(' ',name,'動いた部品',len(bad))
    for k,v in list(bad.items())[:12]:print('    ',k,len(v),'回 例',v[0],v[-1])
    return len(bad)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);tot=0
    for w,h in[x for x in((1280,720),(1920,1080),(1024,640),(390,800),(844,390)) if len(sys.argv)<2 or sys.argv[1]=='-v' or str(x[0]) in sys.argv]:
        c=ctx(b,viewport={'width':w,'height':h});c.add_init_script(MOCK);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.evaluate("rd.render=()=>{};cfg.slots.forEach((s,i)=>s.r=i?'cpu':'you');menu('local')");g.wait_for_timeout(600);print(w,h)
        N=g.evaluate('CH.length')
        tot+=cmp(g,'ひとりで: カーソルを合わせる',[('c%d'%i,'info(%d)'%i) for i in list(range(N))+[-1]])
        tot+=cmp(g,'ひとりで: キャラを変える',[('c%d'%i,'cfg.slots.forEach(s=>s.c=%d);selUI()'%i) for i in list(range(N))+[-1]])
        tot+=cmp(g,'ひとりで: コイン、ルール、音量',[('0',"dropCoin();cfg.rule=0;cfg.stock=3;cfg.mute=false;selUI();lbl()"),('coin',"hold(0,'1P');selUI()"),('coin2',"hold(1,'CPU');selUI()"),('drop',"dropCoin();selUI()"),('rule',"cfg.rule=1;cfg.time=5;selUI()"),('mute',"cfg.mute=true;lbl();selUI()"),('re',"cfg.rule=0;cfg.mute=false;lbl();selUI()")])
        g.evaluate("cfg.slots.forEach((s,i)=>s.c=[50,35,87,22][i%4]);selUI();info(50)");g.wait_for_timeout(200);g.screenshot(path='/home/claude/t/fix-sel-%d.png'%w)
        g.evaluate("menu();goOnline()");g.wait_for_timeout(700)
        tot+=cmp(g,'オンラインの入口: お知らせと部屋の数',[('0',"$('onMsg').textContent='';$('rooms').replaceChildren(mkEl('span','','いま開いている部屋はありません。'))"),('m1',"$('onMsg').textContent='つないでいます…'"),('m2',"$('onMsg').textContent='部屋主とつながりませんでした。別の回線（Wi-Fiなど）でためすと、つながることがあります。'"),('r',"$('rooms').replaceChildren(...[1,2,3,4,5,6,7,8].map(i=>btn('ああああああああああの部屋（'+i+'/8・試合中）',null,()=>0)))"),('r0',"$('rooms').replaceChildren()")],skip=('#rooms>',))
        g.screenshot(path='/home/claude/t/fix-on-%d.png'%w);g.evaluate("cfg.name='あ'");g.wait_for_timeout(500);g.click('#mkRoom');g.wait_for_function("view==='room'",timeout=9000);g.evaluate("cfg.fill=8;ch()");g.wait_for_timeout(300)
        tot+=cmp(g,'オンラインの部屋: キャラ、名前、準備',[('c%d'%i,"cfg.slots[0].c=%d;sendU();NET.sig='';roomUI()"%i) for i in (0,50,30,35,87,89,-1)]+[('name',"cfg.name='ああああああああああ';sendU();NET.sig='';roomUI()"),('rdy',"setReady(true)"),('off',"setReady(false)"),('pub',"cfg.pub=!cfg.pub;ch()"),('fill',"cfg.fill=4;ch()")],skip=('panel',))
        g.evaluate("cfg.fill=8;cfg.slots[0].c=50;sendU();NET.sig='';ch()");g.wait_for_timeout(400);g.screenshot(path='/home/claude/t/fix-room-%d.png'%w)
        g.evaluate("leaveRoom();cfg.slots=[{c:0,r:'you'},{c:36,r:'cpu'},{c:20,r:'cpu'},{c:78,r:'cpu'}];G={...cfg};beginMatch(world(cfg.slots));W.cd=0");g.wait_for_timeout(300)
        R=lambda a,nm:"W.fs.forEach((f,i)=>{f.c=[%s][i];f.s=CH[f.c];f.nm='%s'});W.order=[...W.fs];$('resD').hidden=true;result()"%(a,nm)
        tot+=cmp(g,'結果: 勝ったキャラと名前',[('a',R('0,1,2,3','')),('b',R('89,87,50,35','')),('c',R('35,0,1,2','ああああああああああ')),('d',R('87,89,1,2',''))],skip=('#resBg','#resN','#resT'),wait=900)
        g.evaluate("$('resD').hidden=true");tot+=cmp(g,'ポーズ',[('a',"pause(true)"),('b',"cfg.kd=1;cfg.lock=!cfg.lock;cfg.gq=1;lockUI()"),('c',"cfg.kd=0;cfg.gq=2;lockUI()"),('d',"$('pzT').textContent='3Pのコントローラーが切れました'")],wait=500)
        print('  ',er);c.close()
    print('合計',tot)
