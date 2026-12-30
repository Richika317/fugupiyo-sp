# 版がちがう部屋には入れず、わかる言葉が出る。同じ版なら入れる。8123番
S=open('/home/claude/t/net.py').read();exec(S[:S.index("\nwith sync_playwright")])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':520,'height':400});c.add_init_script(MOCK);er=[];src=open('/home/claude/fugu3/net.js').read()
    A,B=c.new_page(),c.new_page();B.route('**/net.js',lambda r:r.fulfill(body=src.replace("VER='dev'","VER='old'"),content_type='text/javascript'));C=c.new_page()
    for g in(A,B,C):
        g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.evaluate("rd.render=()=>{};0");g.click('#online');g.wait_for_timeout(300)
    A.click('#mkRoom');A.wait_for_selector('.code',timeout=9000);code=A.inner_text('#selHead .code')
    for n,g in(('ちがう版',B),('同じ版',C)):g.wait_for_timeout(400);g.fill('#cd',code);g.click('#joinRoom');g.wait_for_timeout(2500);print(n,g.evaluate('view'),g.inner_text('#onMsg') if g.evaluate('view')!='room' else '入れた')
    print(er)
