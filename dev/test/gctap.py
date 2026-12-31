# にせのゲームキューブ接続タップ(PCモード、4つの口。2つだけささっている)で、「みんなで」を始めて、ボタンが正しいか見る。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
TAP={'0079 Product: 1844':(1,2,0,3),'0079 Product: 1846':(1,0,2,3)}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for vid,(A,B,X,Y) in TAP.items():
        c=ctx(b,viewport={'width':900,'height':560});c.add_init_script("window.__p=[0,1,2,3].map(i=>({index:i,id:'Nintendo GameCube Controller Adapter (Vendor: %s)',mapping:'',connected:true,axes:[0,0,0,-1,-1,0,0,0,0,0],buttons:Array(16).fill(0).map(()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__p;Document.prototype.hasFocus=()=>true"%vid)
        g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
        def press(i,k,ms=120):g.evaluate("([i,k])=>{__p[i].buttons[k].pressed=true}",[i,k]);g.wait_for_timeout(ms);g.evaluate("([i,k])=>{__p[i].buttons[k].pressed=false}",[i,k]);g.wait_for_timeout(120)
        g.evaluate("cfg.mode=0;cfg.pf=1;menu('party')");g.wait_for_timeout(600);n0=g.evaluate("ptOn().length");press(0,Y);press(2,Y);g.wait_for_timeout(300);n1=g.evaluate("ptOn().map(p=>p.gp).join()")
        c0=g.evaluate("PT.s[0].c");press(0,13,200);c1=g.evaluate("PT.s[0].c");press(0,A);ok=g.evaluate("PT.s[0].ok");press(0,B);ng=g.evaluate("PT.s[0].ok");press(0,A);press(2,A);g.wait_for_timeout(500);press(2,9)
        g.wait_for_function("mode==='play'",timeout=8000);g.wait_for_function("W.cd<40",timeout=60000);R={}
        for n,k in(('A',A),('B',B),('X',X),('Y',Y),('L',4),('R',5),('Z',7)):
            g.evaluate("PT.s[0].q=null;PT.s[0].hold=0;window.__s=[];0");g.evaluate("k=>{__p[0].buttons[k].pressed=true}",k);g.wait_for_timeout(100);R[n]=g.evaluate("PT.s[0].hold<0?'飛ぶ':PT.s[0].hold>0?'撃つ':'なし'");g.evaluate("k=>{__p[0].buttons[k].pressed=false}",k);g.wait_for_timeout(100)
        press(0,9);print(vid,'| 押す前の人数',n0,'→ 参加した口',n1,'| 十字で選ぶ',c0!=c1,'| Aで決定',ok,'Bで取り消し',not ng,'|',R,'| スタートでポーズ',g.evaluate("paused"),er);c.close()
