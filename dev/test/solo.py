# 「ひとりで」のキャラ選び(みんなでと同じ形)。コインを持つ、置く、人数、はずす、CPUにする、コントローラー。画像は /tmp/solo_幅.png。8123番
exec(open('/home/claude/t/b.py').read().split('with sync_playwright')[0])
exec(open('/home/claude/t/slots.py').read().split('\n')[1])
ng=0
def ok(n,v,x=''):
    global ng
    ng+=not v;print('OK' if v else 'NG',n,x,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for w,h in((1280,720),(1920,1080),(1366,650),(1024,768),(844,390),(390,844)):
        c=ctx(b,viewport={'width':w,'height':h});c.add_init_script(PADS);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
        S=lambda:g.evaluate("cfg.slots.map(s=>s.r[0]+s.c).join()");N=lambda:g.locator('#panels .pw').count()
        g.evaluate("__p.forEach(p=>p.connected=false);cfg.slots.forEach((s,i)=>{s.r=i?i<2?'cpu':'off':'you';s.c=i});menu('local')");g.wait_for_timeout(700)
        if w==1280:
            TT=lambda c:g.locator(f'.tile[data-c="{c}"]').click();P=lambda i:g.locator('#panels .panel').nth(i).click(position={'x':60,'y':60})
            ok('わくは2つ',N()==2);TT(10);ok('1Pを置く',S().startswith('y10,c1'),S());P(1);ok('CPUのコインを持つ',g.evaluate('held')==1);TT(20);ok('CPUを置く',S().startswith('y10,c20'),S())
            A=g.locator('.step button[aria-label="1人ふやす"]');D=g.locator('.step button[aria-label="1人へらす"]');ok('2人ではへらせない',D.is_disabled())
            for _ in range(6):A.click()
            ok('8人まで',N()==8 and A.is_disabled(),N());P(3);TT(33);ok('CPU3を置く','c33' in S(),S());g.locator('#panels .pw').nth(2).locator('button').click();ok('はずすと、つめる',N()==7 and g.evaluate("cfg.slots[2].c")==33,S())
            D.click();ok('へらす',N()==6);g.locator('#panels .pw').nth(0).locator('button').click();ok('CPUにする',S().startswith('c10'),S());g.locator('#panels .pw').nth(0).locator('button').click();ok('自分で遊ぶ',S().startswith('y10'))
            g.get_by_text('全員ランダム').click();ok('全員ランダム',S().count('-1')>=6,S())
            g.evaluate("cfg.slots[0].r='you';cfg.slots.forEach((s,i)=>{if(i)s.r=i===1||i===4?'cpu':'off'});ch()");ok('前の保存の、とびとびのわくもつめる',g.evaluate("cfg.slots.map(s=>s.r[0]).join('')")=='yccooooo')
            # コントローラー: わくを選んで A、キャラを選んで A
            g.evaluate("__p[0].connected=true;dropCoin();act=0;cfg.slots[0].c=0;cfg.slots[1].c=1;ch()");g.wait_for_timeout(300)
            def bt(n):
                g.evaluate("n=>{__p[0].buttons[n]={pressed:true,value:1}}",n);g.wait_for_timeout(90);g.evaluate("n=>{__p[0].buttons[n]={pressed:false,value:0}}",n);g.wait_for_timeout(160)
            bt(13)
            for _ in range(9):
                if g.evaluate("!!PAD.el&&PAD.el.closest('#panels')"):break
                bt(13)
            ok('十字でわくの所へ行ける',g.evaluate("!!PAD.el&&!!PAD.el.closest('#panels')"));bt(15);i=g.evaluate("+PAD.el.parentNode.dataset.i");bt(0);ok('A でコインを持つ',g.evaluate('held')==i and i>0,i);bt(12);bt(12);q=g.evaluate("+PAD.el.dataset.c");bt(0);ok('A で置く',g.evaluate(f'cfg.slots[{i}].c')==q,(i,q,S()));g.evaluate("__p[0].connected=false;document.body.classList.remove('pad')")
        g.evaluate("dropCoin();cfg.slots.forEach((s,i)=>{s.r=i?'cpu':'you';s.c=[107,110,108,96,106,104,112,111][i]});menu('local')");g.wait_for_timeout(1200);g.screenshot(path=f'/tmp/solo_{w}.png')
        r=g.evaluate("(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),L=[...document.querySelectorAll('#panels .pw')].map(e=>e.getBoundingClientRect().bottom),f=q('#go');return[Math.max(...L)|0,q('.fight').top|0,f.bottom|0,innerHeight,$('sel').scrollHeight-$('sel').clientHeight,document.documentElement.scrollWidth-innerWidth]})()");print(w,h,'わくの下/ボタンの上/ボタンの下/画面/たてのあまり/横のはみ出し',r,er)
        ok('エラーなし',not er)
        if w==1280:
            g.click('#go');g.wait_for_function("mode==='play'");ok('始まる',g.evaluate('W.fs.length')==8)
        c.close()
print('NG',ng)
