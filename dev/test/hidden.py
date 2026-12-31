# 画面がかくれたとき(ほかのアプリ、ほかのタブ): ひとり用はポーズして曲も止まる。もどると曲がもどる。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
HID="h=>{window.__hid=h;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__hid});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.__hid?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);g=ctx(b,viewport={'width':800,'height':500}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    S="[mode,paused,typeof ac!=='undefined'&&ac?ac.state:'音なし'].join(' ')"
    g.mouse.click(5,5);g.evaluate("audio();0");g.wait_for_timeout(1200);print('タイトル',g.evaluate(S));g.evaluate(HID,True);g.wait_for_timeout(500);a=g.evaluate(S);print(' かくれた',a);g.evaluate(HID,False);g.wait_for_timeout(500);print(' もどった',g.evaluate(S))
    g.evaluate("cfg.lock=false;start();W.cd=0;0");g.wait_for_timeout(600);print('試合',g.evaluate(S));g.evaluate(HID,True);g.wait_for_timeout(500);b2=g.evaluate(S);print(' かくれた',b2);g.evaluate(HID,False);g.wait_for_timeout(500);print(' もどった',g.evaluate(S),er);print('OK' if 'suspended' in a and 'true suspended' in b2 else 'だめ')
