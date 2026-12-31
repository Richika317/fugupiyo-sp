# 本物の通信で、部屋主がほかのタブを見ている間も、試合が止まらないか。準備は test.py と同じ。引数で配る場所を変えられる
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8124/'
INI="""window.PEER_OPT={host:'127.0.0.1',port:9100,path:'/',config:{iceServers:[]}};{const ra=requestAnimationFrame.bind(window),si=setInterval.bind(window);let q=[];window.requestAnimationFrame=f=>window.__hid?(q.push(f),0):ra(f);window.__hide=h=>{window.__hid=h;Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!window.__hid});document.dispatchEvent(new Event('visibilitychange'));if(!h){const l=q;q=[];l.forEach(f=>ra(f))}};
window.setInterval=(f,ms,...a)=>{let l=0;return si(()=>{if(window.__hid&&performance.now()-l<1000)return;l=performance.now();f(...a)},ms)}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[]
    def mk(n,q=''):
        c=b.new_context(viewport={'width':480,'height':360});c.route('**/fonts.g*/**',lambda r:r.abort());c.add_init_script(INI);g=c.new_page();g.on('pageerror',lambda e:er.append(n+str(e)[:200]));g.goto(U+q,wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W&&!!window.P2P');g.evaluate("cfg.name='%s';rd.render=()=>{};0"%n);return g
    A=mk('A');A.click('#online');A.click('#mkRoom');A.wait_for_function("view==='room'",timeout=20000);B=mk('B','?room='+A.inner_text('#selHead .code'));B.wait_for_function("view==='room'",timeout=25000)
    A.evaluate("cfg.mode=0;cfg.fill=4;cfg.rule=1;cfg.time=1;ch()");A.wait_for_timeout(700)
    for g in(A,B):g.click('#go')
    for g in(A,B):g.wait_for_function("mode==='play'",timeout=20000)
    B.wait_for_function('W.cd<45',timeout=60000);B.evaluate("window.__q=0;{const f=applySnap;applySnap=s=>{__q++;f(s)}}0")
    for h in(False,True,False):
        A.evaluate("h=>{if(!!window.__hid!==h)__hide(h)}",h);B.wait_for_timeout(600);t=B.evaluate('[W.t,performance.now(),__q]');ta=A.evaluate('W.t');B.wait_for_timeout(5000);u=B.evaluate('[W.t,performance.now(),__q]');s=(u[1]-t[1])/1000;print('部屋主が','ほかのタブ' if h else '見ている','→ 参加者に届く回数/秒 %.1f'%((u[2]-t[2])/s),'部屋主の進み/秒 %.0f'%((A.evaluate('W.t')-ta)/s),'「待っています」',not B.evaluate("$('note').hidden"))
    A.evaluate("__hide(true)");A.evaluate("W.tl=120;0")
    try:B.wait_for_function("!$('resD').hidden",timeout=15000);print('ほかのタブのまま試合終了 → 参加者に結果が出た',er)
    except Exception:print('結果が出ない',er)
