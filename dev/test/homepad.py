# タイトルの3つの面を、コントローラーの十字とA、キーボードのTab、タッチで選べるか。8123番
exec(open('/home/claude/t/b.py').read().split('with sync_playwright')[0])
exec(open('/home/claude/t/slots.py').read().split('\n')[1])
ng=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for w,h in((1280,720),(390,844)):
        c=ctx(b,viewport={'width':w,'height':h},has_touch=True);c.add_init_script(PADS);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("__p.forEach((p,i)=>p.connected=i<1)");g.wait_for_timeout(900)
        def bt(n):
            g.evaluate("n=>{__p[0].buttons[n]={pressed:true,value:1}}",n);g.wait_for_timeout(120);g.evaluate("n=>{__p[0].buttons[n]={pressed:false,value:0}}",n);g.wait_for_timeout(260);return g.evaluate("PAD.el?PAD.el.id||PAD.el.className:'-'")
        L=[bt(n) for n in(13,13,15,14,12)];ok=L[0]=='solo' and L[1] in('party','online') and 'online' in L and L[-1]=='solo';ng+=not ok;print('OK' if ok else 'NG',w,'十字',L)
        bt(0);g.wait_for_timeout(600);v=g.evaluate('view');ng+=v!='local';print(w,'Aで',v)
        g.evaluate('menu()');g.wait_for_timeout(800);g.evaluate("__p[0].connected=false")
        for i,want in(('#party','party'),('#online','online')):
            g.tap(i);g.wait_for_timeout(700);v=g.evaluate('view');ng+=v!=want;print(w,'タッチ',i,v);g.evaluate('menu()');g.wait_for_timeout(700)
        g.tap('#how');g.wait_for_timeout(500);v=g.evaluate("$('howD').hidden");ng+=v;print(w,'あそびかた ひらく',not v,er);ng+=len(er);c.close()
print('NG',ng)
