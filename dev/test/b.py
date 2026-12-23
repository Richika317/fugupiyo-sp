from playwright.sync_api import sync_playwright
import sys
T=open('/home/claude/t/n/node_modules/three/build/three.min.js').read()
def ctx(b,**k):
    c=b.new_context(**k); c.route('**/three.min.js',lambda r:r.fulfill(body=T,content_type='text/javascript')); c.route('**/fonts.g*/**',lambda r:r.abort()); return c
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); c=ctx(b,viewport={'width':1100,'height':760}); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
    g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); g.wait_for_timeout(4000); g.screenshot(path='/home/claude/t/a1.png'); print(er[:5])
    g.click('text=キャラをえらぶ >> nth=0'); g.wait_for_timeout(300); g.screenshot(path='/home/claude/t/a2.png'); g.click('#pickOK'); g.click('text=4匹で大乱闘'); g.click('#go'); g.wait_for_function('W.cd===0||W.cd<45',timeout=60000)
    g.mouse.move(800,200); r=g.evaluate('[W.fs[0].x,W.fs[0].y,W.fs[0].g]'); g.mouse.click(800,200); g.wait_for_timeout(900); print('L',r,g.evaluate('[W.fs[0].x,W.fs[0].y,W.fs[0].vx,W.fs[0].g,W.ps.length]')); g.screenshot(path='/home/claude/t/a3.png')
    g.evaluate('W.stop=0;W.fs[0].inv=0;knock(W.fs[1],1,-.2,20,0);ev(1,W.fs[1].x,W.fs[1].y)'); g.wait_for_timeout(300); g.screenshot(path='/home/claude/t/a4.png'); 
    g.evaluate('W.fs[1].x=-1000'); g.wait_for_timeout(500); g.screenshot(path='/home/claude/t/a5.png'); print(er[:5])
