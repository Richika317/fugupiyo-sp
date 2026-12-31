# 画面つきで、モードをかえながら20試合つづけて、画像・形・つくりかけの物・メモリが増えつづけないか見る。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--js-flags=--expose-gc','--enable-precise-memory-info']);g=ctx(b,viewport={'width':500,'height':320}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    for k in range(20):
        r=g.evaluate("""k=>{const m=k%5;cfg.mode=m;cfg.stage=(k/5|0)%2;cfg.slots.forEach((s,i)=>{s.r='cpu';s.c=(k*8+i)%CH.length});cfg.slots[0].r='you';$('resD').hidden=true;menu('local');start();human=(i,f)=>G.mode?modeThink(f):think(f);W.cd=50;paused=true;const o=rd.render.bind(rd);rd.render=()=>{};let n=0;while(!W.over&&n++<20000){step();if(n%3==0)render()}rd.render=o;render();paused=false;const q=rd.info.memory;if(window.gc)gc();return[k,m,'コマ'+n,W.over?'終':'未','形'+q.geometries,'画像'+q.textures,'場面'+dyn.children.length,'DOM'+document.querySelectorAll('*').length,(performance.memory.usedJSHeapSize/1e6).toFixed(0)+'MB'].join(' ')}""",k);print(r,flush=True)
        g.wait_for_timeout(300)
    print(er)
