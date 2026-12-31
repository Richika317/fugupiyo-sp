exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for w,h in((1280,720),(390,844),(844,390)):
        g=ctx(b,viewport={'width':w,'height':h}).new_page();g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.wait_for_timeout(1200);g.evaluate("document.getElementById('how').click()");g.wait_for_timeout(400)
        q="(()=>{const d=$('howD'),x=[...d.querySelectorAll('button')].pop(),r=x.getBoundingClientRect(),bx=d.querySelector('.box');return[d.hidden,'閉じるボタン',r.top|0,r.bottom|0,innerHeight,'高さ',d.scrollHeight,d.clientHeight,getComputedStyle(d).overflowY,bx.scrollHeight,bx.clientHeight,getComputedStyle(bx).overflowY,document.activeElement.id,d.scrollTop,bx.scrollTop].join(' ')})()"
        print(w,h,g.evaluate(q));g.mouse.move(w/2,h/2);g.mouse.wheel(0,3000);g.wait_for_timeout(400);print('  回したあと',g.evaluate(q));g.screenshot(path='/tmp/how%d.png'%w);g.keyboard.press('Escape');g.wait_for_timeout(200);print('  Escで閉じる',g.evaluate("$('howD').hidden"));g.close()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':1280,'height':720});c.add_init_script("window.__p={index:0,id:'Xbox',connected:true,axes:[0,0,0,0],buttons:Array(17).fill(0).map(()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[__p];Document.prototype.hasFocus=()=>true")
    g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.wait_for_timeout(1200);g.evaluate("$('how').click();0");g.wait_for_timeout(700)
    def B(i,n=1):
        for _ in range(n):g.evaluate("i=>{__p.buttons[i].pressed=true}",i);g.wait_for_timeout(90);g.evaluate("i=>{__p.buttons[i].pressed=false}",i);g.wait_for_timeout(120)
    print('コントローラー 開いた',g.evaluate("$('howD').scrollTop"));B(13,4);print(' 下',g.evaluate("$('howD').scrollTop"));B(12,2);print(' 上',g.evaluate("$('howD').scrollTop"));B(1);g.wait_for_timeout(200);print(' Bで閉じる',g.evaluate("$('howD').hidden"),er)
    g.evaluate("menu('local');ruleUI();0");g.keyboard.press('Escape');print('ルールをEscで閉じる',g.evaluate("$('ruleD').hidden+' '+view"))
