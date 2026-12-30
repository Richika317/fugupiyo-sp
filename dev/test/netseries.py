# オンラインで、モードを変えながら連戦。試合中に新しい人が入ろうとする、参加者がモードボタンを押せない、キャラを変える、も見る。8123番
S=open('/home/claude/t/net.py').read();exec(S[:S.index("\nwith sync_playwright")])
N=['対戦','レース','サッカー','バトロワ','バレー']
import random
random.seed(3)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    c=ctx(b,viewport={'width':520,'height':400});c.add_init_script(MOCK);er=[];P=[c.new_page() for _ in range(3)]
    for n,g in zip('ABC',P):
        g.on('pageerror',lambda e,n=n:er.append(n+str(e)[:160]+(e.stack or '')[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("cfg.name='%s';rd.render=()=>{};cfg.time=1"%n);g.click('#online');g.wait_for_timeout(300)
    A,B,C=P;A.click('#mkRoom');A.wait_for_selector('.code',timeout=9000);code=A.inner_text('#selHead .code')
    def join(g):g.wait_for_timeout(300);g.fill('#cd',code);g.click('#joinRoom')
    join(B);B.wait_for_function("view==='room'",timeout=9000)
    q="[mode,view,G.mode,G.stage,W.t,W.fs.map(f=>f.s.n).join(','),W.fs.filter(f=>f.peer).length,W.over?1:0,$('resD').hidden?0:1].join(' ')"
    for r,md in enumerate([2,1,0,4,3,2,0,1]):
        A.evaluate("cfg.mode=%d;cfg.fill=%d;cfg.vp=3;cfg.time=1;cfg.team=%d;cfg.rule=%d;cfg.stage=%d;ch()"%(md,random.choice([4,8]),r%2,r%2,r%2));A.wait_for_timeout(700)
        d=B.evaluate("[...document.querySelectorAll('#selOpt button')].map(b=>(b.disabled?'×':'○')+b.textContent.slice(0,5)+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(' ')")
        for g in((A,B) if r==0 else P):g.click('#go')
        try:B.wait_for_function("mode==='play'",timeout=15000)
        except Exception:print('始まらない',N[md],A.evaluate(q),B.evaluate(q),er);break
        A.wait_for_function('W.cd<40',timeout=90000)
        if r==0:
            join(C);C.wait_for_timeout(3000);print('  試合中に入ろうとした:',C.evaluate("[mode,view,($('note')||{}).textContent,document.body.innerText.slice(0,0)].join(' ')"),C.evaluate("[...document.querySelectorAll('.toast,#msg,#onMsg,#selMsg')].map(e=>e.textContent).join('|')"))
        A.wait_for_timeout(1500);s1=A.evaluate(q),B.evaluate(q)
        A.evaluate("human=(i,f)=>G.mode?modeThink(f):think(f);for(let k=0;k<60000&&!W.over;k++){step();if(k%6===0&&typeof netTick==='function')0}0");A.wait_for_timeout(5500)
        s2=A.evaluate(q),B.evaluate(q),B.evaluate("$('resD').innerText.replace(/\\n+/g,' ').slice(0,120)"),A.evaluate("$('resD').innerText.replace(/\\n+/g,' ').slice(0,120)")
        print(N[md],d,'\n  ',s1[0],'\n  ',s1[1],'\n  ',s2[0][:40],'|',s2[1][:40],'\n   A',s2[3],'\n   B',s2[2],er[:2],flush=True)
        for g in((A,B) if r==0 else P):
            try:g.click('#again',timeout=4000)
            except Exception:print('  againなし',g.evaluate(q))
        A.wait_for_timeout(2500);print('   もどった',A.evaluate('[mode,view].join()'),B.evaluate('[mode,view].join()'))
    print('エラー',er[:4])
