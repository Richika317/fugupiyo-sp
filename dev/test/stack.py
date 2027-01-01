# 同じキャラにコインが1〜8枚重なったとき、全員分が見えるか(ひとりで、みんなで、動かしているコイン)。画像は /tmp/st_*.png。8123番
exec(open('/home/claude/t/b.py').read().split('with sync_playwright')[0])
exec(open('/home/claude/t/slots.py').read().split('\n')[1])
ng=0
V="""(sel)=>{const L=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length),R=L.map(e=>e.getBoundingClientRect());let bad=0,min=1e9;R.forEach((a,i)=>{min=Math.min(min,a.width);const t=L[i].closest('.tile');if(t){const q=t.getBoundingClientRect();if(a.left<q.left-3&&getComputedStyle(t).overflow!=='visible'||a.left<q.left-22||a.right>q.right+22||a.top<q.top-3||a.bottom>q.bottom+3)bad++}R.forEach((b,j)=>{if(j>i&&Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)<Math.min(a.width,b.width)*.62)bad++})});return[L.length,bad,Math.round(min)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for w,h in((1280,720),(1366,650),(844,390),(390,844)):
        c=ctx(b,viewport={'width':w,'height':h});c.add_init_script(PADS);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("__p.forEach(p=>p.connected=false)")
        for k in(20,-1):
            for n in(2,3,4,6,8):
                g.evaluate("([n,k])=>{dropCoin();cfg.slots.forEach((s,i)=>{s.r=i<n?i?'cpu':'you':'off';s.c=k});menu('local');dropCoin()}",[n,k]);g.wait_for_timeout(150);r=g.evaluate(V,'.tile .coins i');bad=r[0]!=n or r[1];ng+=bool(bad);print('NG' if bad else 'OK',w,'ひとりで','キャラ',k,n,'人',r)
                if n in(4,8) and k>0:g.screenshot(path=f'/tmp/st_{w}_{n}.png')
        g.evaluate("__p.forEach(p=>p.connected=true);cfg.pn=8;menu('party')");g.wait_for_timeout(700)
        for ok in(False,True):
            g.evaluate("ok=>{const q=document.querySelector('.tile[data-c=\"30\"]').getBoundingClientRect();PT.s.forEach(p=>{p.ok=ok;p.c=30;p.px=q.left+q.width/2;p.py=q.top+q.height/2});ptDraw()}",ok);g.wait_for_timeout(600);r=g.evaluate(V,'#ptC .pc');bad=r[0]!=(0 if ok else 8) or r[1];ng+=bool(bad);print('NG' if bad else 'OK',w,'みんなで 動かすコイン','置いた' if ok else '持っている',r);g.screenshot(path=f'/tmp/st_{w}_p{int(ok)}.png')
        r=g.evaluate(V,'.tile .coins i');ng+=r[0]!=8 or r[1]>0;print('みんなで 置いたコイン',r,er);c.close()
print('NG',ng)
