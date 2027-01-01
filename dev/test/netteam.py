exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
MOCK='''
(()=>{const LAG=70,me='p'+Math.random().toString(36).slice(2,10);
function mk(name){const bc=new BroadcastChannel('rm-'+name),P=new Map(),L=new Set();let mine={},dirty=true,ver=0,snap=[],chg=null,dead=false;
 const peer=(id,pr)=>Object.freeze({peer:id,by:null,isMe:id===me,sameTab:id===me,kind:'viewer',guest:false,presence:pr,updatedAt:Date.now()});P.set(me,peer(me,{}));
 const fire=(j,u,l)=>{snap=[...P.values()];for(const f of L)f({peers:snap,joined:j,updated:u,left:l})};snap=[...P.values()];
 let at=0;bc.onmessage=e=>{at=Math.max(at,performance.now()+LAG+Math.random()*25);setTimeout(()=>{if(dead)return;const d=e.data;if(d.bye){const p=P.get(d.id);if(p){P.delete(d.id);fire([],[],[p])}return}if(d.hi){dirty=true;return}const n=!P.has(d.id),p=peer(d.id,JSON.parse(d.p));P.set(d.id,p);fire(n?[p]:[],n?[]:[p],[])},at-performance.now())};
 bc.postMessage({hi:1});const t=setInterval(()=>{if(dirty){dirty=false;const j=JSON.stringify(mine);window.__max=Math.max(window.__max||0,j.length);if(j.length>4096)window.__over=1;bc.postMessage({id:me,p:j})}},33);
 const bye=()=>{if(dead)return;bc.postMessage({bye:1,id:me});dead=true;clearInterval(t)};addEventListener('pagehide',bye);
 return{name,presence(p){for(const k in p)if(p[k]===null)delete mine[k];else mine[k]=p[k];dirty=true;P.set(me,peer(me,JSON.parse(JSON.stringify(mine))));snap=[...P.values()];return Promise.resolve()},peers:()=>snap,onPeers(f){L.add(f);setTimeout(()=>f({peers:snap,joined:snap,updated:[],left:[]}));return()=>L.delete(f)},leave(){L.clear();bye();return Promise.resolve()},connected:()=>true}}
const lobby=mk('lobby');lobby.join=async n=>{await new Promise(r=>setTimeout(r,60));return mk(n)};window.claude={use:async n=>n==='room'?lobby:null}})()'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); c=ctx(b,viewport={'width':520,'height':400}); c.add_init_script(MOCK); er=[]
    A,Bp=c.new_page(),c.new_page()
    for n,g in(('A',A),('B',Bp)):
        g.on('pageerror',lambda e,n=n:er.append(n+str(e))); g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded'); g.wait_for_function('typeof menu==="function"&&!!W'); g.evaluate("cfg.name='%s';rd.render=()=>{}"%('たろう' if n=='A' else 'はなこ')); g.click('#online'); g.wait_for_timeout(500)
    Bp.click('text=部屋に入る >> xpath=..') if False else None
    A.click('#mkRoom'); A.wait_for_selector('.code',timeout=9000); code=A.inner_text('#selHead .code'); print('code',code); Bp.wait_for_timeout(700); print('list',Bp.inner_text('#rooms'))
    Bp.fill('#cd','0000'); Bp.click('#joinRoom'); Bp.wait_for_timeout(6500); print('bad:',Bp.inner_text('#onMsg'))
    Bp.fill('#cd',code); Bp.click('#joinRoom'); Bp.wait_for_function("view==='room'",timeout=9000); Bp.wait_for_timeout(300); Bp.click('[aria-label=カエル]'); Bp.wait_for_timeout(300); [A.click('.step button[aria-label="1人ふやす"]') for _ in range(8-A.evaluate("slotsNow().length"))]; A.wait_for_timeout(900)
    print('A slots',A.inner_text('#panels').split()); print('B slots',Bp.inner_text('#panels').split(), Bp.inner_text('#selMsg'))
    A.evaluate('cfg.team=1;pubH();0')
    A.set_viewport_size({'width':900,'height':640}); A.screenshot(path='/home/claude/t/r1.png'); A.click('#go'); A.wait_for_timeout(1500); print('1人だけでは始まらない',A.evaluate('mode')=='menu'); Bp.click('#go'); Bp.wait_for_function("mode==='play'",timeout=9000); print('B me',Bp.evaluate("[W.guest,W.humans,W.fs.map(f=>[f.nm,f.c,f.hu])]"))
    A.wait_for_function('W.cd<45',timeout=90000); Bp.wait_for_function('W.cd<45',timeout=90000)
    A.evaluate('G.stock=1;W.fs.forEach(f=>f.stock=1)')
    print('team',A.evaluate('[G.team,W.tm.join()+COL.slice(0,3)]'),Bp.evaluate('[G.team,W.tm.join()+COL.slice(0,3)]'))
    A.evaluate('W.fs.filter(f=>W.tm[f.i]===1).forEach(f=>{f.x=3000;f.inv=0})');Bp.wait_for_function("!$('resD').hidden",timeout=60000);print(A.inner_text('#resT'),'|',Bp.inner_text('#resT'),Bp.inner_text('#rank').replace('\n',' '),er);raise SystemExit
    for i in range(4):
        Bp.evaluate("mouse.q={s:1,x:innerWidth/2,y:innerHeight-20,t:10}"); Bp.wait_for_timeout(700)
        print('sync',A.evaluate("W.fs[1]&&[W.fs[1].x,W.fs[1].y,W.fs[1].g,W.ps.length,W.t].map(Math.round)"),Bp.evaluate("[W.fs[1].x,W.fs[1].y,W.fs[1].g,W.ps.length,W.t,NET.n].map(Math.round)"))
    A.evaluate("W.fs.forEach((f,i)=>{f.uc=0;f.g=9;for(let k=0;k<7;k++)if(f.c>=0)shoot(f,{ax:Math.cos(k),ay:-1});f.g=5})");Bp.wait_for_timeout(600);print("poos",A.evaluate("W.ps.length"),Bp.evaluate("W.ps.length"),"bytes",A.evaluate("bytes(NET.room.peers().find(p=>p.sameTab).presence)"));A.evaluate("if(!W.over)W.fs.slice(1).forEach(f=>{f.stock=1;f.x=1000})"); Bp.wait_for_function("!$('resD').hidden",timeout=60000); print('B res',Bp.inner_text('#resT'),'|',Bp.inner_text('#rank').split()); print('A res',A.inner_text('#resT')); 
    print('guest stun/uc',Bp.evaluate('W.fs.map(f=>[f.rate,f.uc,f.stun])'));R=lambda g:g.evaluate("[$('resP').innerText.replace(/\\n/g,' '),$('again').hidden?'':$('again').textContent,$('back').hidden?'':$('back').textContent]")
    A.wait_for_timeout(300);print('はじめ',R(A),R(Bp));A.click('#again');Bp.wait_for_timeout(1500);print('1人OK',R(A),R(Bp),A.evaluate('mode')=='play');A.click('#again');Bp.click('#again');A.wait_for_timeout(1500);print('取り消し',R(A),R(Bp),A.evaluate('mode')=='play')
    A.screenshot(path='/home/claude/t/res1.png');Bp.set_viewport_size({'width':390,'height':780});Bp.wait_for_timeout(300);Bp.screenshot(path='/home/claude/t/res2.png');A.click('#again');Bp.wait_for_function("mode==='menu'&&view==='room'",timeout=9000);print('全員で部屋へ',A.evaluate("[mode,view,isReady()]"),Bp.evaluate("[mode,view,isReady()]"))
    A.click('#go');Bp.click('#go');Bp.wait_for_function("mode==='play'&&$('resD').hidden&&NET.m===2",timeout=9000);print('rematch ok')
    A.wait_for_function('W.cd<45',timeout=90000);A.evaluate("W.fs.slice(1).forEach(f=>{f.stock=1;f.x=1000})");A.wait_for_function("!$('resD').hidden",timeout=60000);A.wait_for_timeout(16500);print('15秒後',R(A));A.click('#back');Bp.wait_for_function("mode==='menu'&&view==='room'",timeout=9000);print('待たずにもどる ok')
    A.click('#go');Bp.click('#go');Bp.wait_for_function("mode==='play'&&NET.m===3",timeout=9000);A.wait_for_function('W.cd<45',timeout=90000);A.evaluate("W.fs.slice(1).forEach(f=>{f.stock=1;f.x=1000})");Bp.wait_for_function("!$('resD').hidden",timeout=60000);A.click('#again');Bp.evaluate('leaveRoom()');A.wait_for_function("mode==='menu'&&view==='room'",timeout=9000);print('相手がぬけたら、のこりの人だけで進む ok')
    Bp.wait_for_timeout(500);Bp.fill('#cd',code);Bp.click('#joinRoom');Bp.wait_for_function("view==='room'",timeout=9000)

    A.evaluate('leaveRoom()'); Bp.wait_for_function("view==='online'",timeout=15000); print('host left:',Bp.inner_text('#onMsg')); print('max bytes',A.evaluate('window.__max'),A.evaluate('window.__over'),er)
