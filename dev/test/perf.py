exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); g=ctx(b,viewport={'width':1280,'height':720}).new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); g.wait_for_timeout(6000)
    for st in (0,1):
      for n in (2,4,8):
        r=g.evaluate("""([st,n])=>{cfg.stage=st;G={...cfg};beginMatch(world(Array.from({length:n},(_,i)=>({c:(i*11+3)%CH.length,r:'cpu'}))));W.cd=0;paused=true;
          const o=rd.render.bind(rd);let calls=0,tri=0,mc=0,gt=0;rd.render=function(){};let st1=0,rt=0,mx=0,pm=0;const N=900;
          for(let i=0;i<N;i++){let t=performance.now();step();st1+=performance.now()-t;t=performance.now();render();const d=performance.now()-t;rt+=d;mx=Math.max(mx,d);pm=Math.max(pm,(W.ps||W.poos||[]).length)}
          rd.render=o;rd.info.autoReset=false;rd.info.reset();render();const inf={...rd.info.render,geo:rd.info.memory.geometries,tex:rd.info.memory.textures,prog:rd.info.programs.length};rd.info.autoReset=true;
          return{st,n,step:(st1/N).toFixed(2),renderJS:(rt/N).toFixed(2),max:mx.toFixed(1),calls:inf.calls,tri:inf.triangles,geo:inf.geo,tex:inf.tex,prog:inf.prog,keys:Object.keys(W).join()}}""",[st,n]); print(r)
    print(er); g.evaluate("paused=false"); g.wait_for_timeout(300); g.evaluate("cfg.gq=1;VW=0;paused=true;W.camInit=false"); g.wait_for_timeout(1500); g.screenshot(path='/home/claude/t/v2.png'); g.evaluate("menu('local')"); g.wait_for_timeout(500); g.screenshot(path='/home/claude/t/v1.png'); print(er)
