# 部屋の一覧(p2p/site を8124番、PeerServer を9100番で動かしてから): 一覧に出る→押して入る→招待だけにすると消える
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); er=[]
    def mk(n,w=1280,h=720):
        c=b.new_context(viewport={'width':w,'height':h}); c.route('**/fonts.g*/**',lambda r:r.abort()); c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9100,path:'/',config:{iceServers:[]}}")
        g=c.new_page(); g.on('pageerror',lambda e:er.append(n+str(e))); g.goto('http://localhost:8124/',wait_until='domcontentloaded'); g.wait_for_function('typeof menu==="function"&&!!W&&!!window.P2P'); g.evaluate("cfg.name='%s';rd.render=()=>{}"%n); return g
    A,B,C=mk('たろう'),mk('じろう'),mk('はなこ')
    C.click('#online'); C.wait_for_timeout(2500); print('だれもいない',C.inner_text('#rooms'))
    for g in(A,B): g.click('#online'); g.click('#mkRoom'); g.wait_for_function("view==='room'",timeout=20000)
    C.wait_for_function("$('rooms').querySelectorAll('button').length===2",timeout=30000); print('2つ出た',C.inner_text('#rooms').split('\n')); C.screenshot(path='/tmp/rl.png')
    B.click('text=だれでも入れる'); C.wait_for_function("$('rooms').querySelectorAll('button').length===1",timeout=15000); print('招待だけにすると消えた',C.inner_text('#rooms'))
    B.click('text=招待した人だけ'); C.wait_for_function("$('rooms').querySelectorAll('button').length===2",timeout=30000); print('もどすと出た')
    C.click('#rooms button:has-text("たろう")'); C.wait_for_function("view==='room'",timeout=20000); print('押して入れた',C.inner_text('.code')==A.inner_text('.code'))
    D=mk('みきこ'); D.click('#online'); D.wait_for_function("$('rooms').textContent.includes('たろうの部屋（2/8）')",timeout=30000); print('人数も出る'); A.wait_for_timeout(500); A.screenshot(path='/tmp/rl2.png')
    A.click('#go'); C.click('#go'); D.wait_for_function("$('rooms').textContent.includes('試合中')",timeout=20000); print('試合中',D.inner_text('#rooms').split('\n'))
    A.close(); D.wait_for_function("!$('rooms').textContent.includes('たろう')",timeout=20000); print('主がいなくなると消えた'); print(er)
