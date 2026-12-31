# 全キャラの説明文と名前が、ひとりで・みんなで の8つの枠に収まるか(いろいろな画面の大きさ)。8123番
exec(open('/home/claude/t/b.py').read().split('with sync_playwright')[0])
exec(open('/home/claude/t/slots.py').read().split('\n')[1])
J=r"""async v=>{const out=new Set(),N=new Set(),sl=()=>new Promise(r=>setTimeout(r,250));for(let k=0;k<CH.length;k+=8){
 if(v==='party'){PT.s.forEach((q,i)=>{if(q){q.ok=true;q.c=(k+i)%CH.length}});ptDraw()}else{cfg.slots.forEach((s,i)=>{s.r=i?'cpu':'you';s.c=(k+i)%CH.length});ch()}
 await sl();document.querySelectorAll('#panels .panel>b').forEach(e=>N.add(e.textContent));
 document.querySelectorAll('#panels .desc,#panels .panel>b').forEach(e=>{if(!e.offsetParent)return;const p=e.closest('.panel')||e.parentNode,P=p.getBoundingClientRect(),R=document.createRange();R.selectNodeContents(e);const q=R.getBoundingClientRect();if(e.scrollHeight>e.clientHeight+3||q.right>P.right+8||q.left<P.left-8)out.add(e.textContent.slice(0,12)+' '+[e.scrollHeight,e.clientHeight,q.right-P.right|0])})}
 return[N.size,...out]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for w,h in[(1280,720),(1920,1080),(1024,768),(844,390),(667,375),(390,844),(360,640)]:
        c=ctx(b,viewport={'width':w,'height':h});c.add_init_script(PADS);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
        for v in('party','local'):
            g.evaluate("v=>{cfg.mode=0;__p.forEach((p,i)=>p.connected=v==='party');cfg.pn=8;menu(v)}",v);g.wait_for_timeout(600);r=g.evaluate(J,v);print(w,h,v,'種類',r[0],'はみ出し',len(r)-1,r[1:8],er,flush=True)
        g.screenshot(path=f'/tmp/desc{w}.png');c.close()
