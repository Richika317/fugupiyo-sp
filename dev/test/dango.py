# ダンゴムシの見た目(dango.png)。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=ctx(b,viewport={'width':1100,'height':700}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(2500)
    g.evaluate("cfg.slots.forEach((s,i)=>s.r=i<2?'cpu':'off');cfg.slots[0].c=CH.length-1;cfg.slots[1].c=0;menu('local')");g.wait_for_timeout(1500);g.screenshot(path='/home/claude/t/dango0.png')
    g.evaluate("think=()=>Z;start();W.cd=0;const f=W.fs[0];f.x=-120;f.y=-200;shoot(f,{ax:1,ay:0});f.vx=f.vy=0;shoot(f,{ax:0,ay:1});W.fs[1].x=330;")
    for i,t in enumerate((60,172,192)):
        g.wait_for_function("W.t>=%d"%t,timeout=60000);g.evaluate("paused=true");g.wait_for_timeout(300);g.screenshot(path='/home/claude/t/dango%d.png'%(i+1));g.evaluate("paused=false")
    g.evaluate("const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,2,10,900);lights(s);const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setClearColor('#8fb0d0');r.outputEncoding=THREE.sRGBEncoding;r.setSize(1000,500);c.position.set(0,34,240);c.lookAt(0,5,0);[-.5,2.4].forEach((a,i)=>{const m=animal(CH.length-1);m.rotation.y=a;m.position.x=i*100-50;s.add(m)});r.render(s,c);window.D=r.domElement.toDataURL()")
    import base64;open('/home/claude/t/dango4.png','wb').write(base64.b64decode(g.evaluate("D").split(',')[1]));print(er)
