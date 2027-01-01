# オンラインの部屋のキャラ選びの画面(ひとりで・みんなで と同じ形)を、部屋主・参加者・1人だけ・8人で、いろいろな大きさで見る。通信はにせもの。画像は /tmp/rm/ 。8123番
exec(open('/home/claude/t/b.py').read().split('with sync_playwright')[0])
import os;os.makedirs('/tmp/rm',exist_ok=True);ng=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for w,h in((1280,720),(1920,1080),(1366,650),(1024,768),(844,390),(390,844)):
        g=ctx(b,viewport={'width':w,'height':h}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
        for nm,host,n,cpu in(('host8',1,3,5),('guest8',0,8,0),('one',1,1,0)):
            g.evaluate("""([host,n,cpu])=>{NET.room={presence:async()=>{},send(){}};NET.host=!!host;NET.me='p0';NET.code='1234';const S=[];for(let i=0;i<n;i++)S.push({c:[107,110,20,96,106,104,112,111][i],n:['ぴよぴよぴよぴよぴよ','ともだち','WWWWWWWWWW','あ','ぴよ12','ななし','abcdefghij','ひよこだいすきです'][i],p:'p'+i,r:i%2});for(let i=0;i<cpu;i++)S.push({c:-1,n:'CPU',p:null});NET.h={ph:'lobby',m:0,g:rules(),sl:S,rd:[]};NET.sl_=S;slotsNow=()=>NET.sl_;$('copy').textContent='招待リンクをコピー';setView('room');selUI()}""",[host,n,cpu]);g.wait_for_timeout(900);g.screenshot(path=f'/tmp/rm/{w}_{nm}.png')
            r=g.evaluate("(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),L=[...document.querySelectorAll('#panels .pw')].map(e=>e.getBoundingClientRect().bottom);return[Math.max(...L)|0,q('.fight').top|0,q('#go').bottom|0,document.documentElement.scrollWidth-innerWidth,$('panels').children.length]})()");bad=er or r[3]>0 or(w>760 and h>500 and r[0]>r[1]);ng+=bool(bad);print('NG' if bad else 'OK',w,h,nm,'わくの下/ボタンの上/下/横/わくの数',r,er)
        g.close()
print('NG',ng)
