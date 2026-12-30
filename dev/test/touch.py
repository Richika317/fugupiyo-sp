# スマホ(縦・横)で、指のタップだけでめちゃくちゃに操作する。途中で縦横を切りかえる。使い方: touch.py 種 秒
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import random,time
seed=int(sys.argv[1]) if len(sys.argv)>1 else 1;SEC=int(sys.argv[2]) if len(sys.argv)>2 else 200;random.seed(seed)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=ctx(b,viewport={'width':390,'height':844},has_touch=True,is_mobile=True);g=c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200]+(e.stack or '')[:300]));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000);g.evaluate("rd.render=()=>{};cfg.time=1;cfg.stock=1;0")
    t0=time.time();seen={};res=0;stuck=0;last=None;lt=time.time();W_,H_=390,844;act=[]
    while time.time()-t0<SEC:
        q=g.evaluate("[mode,view,G&&mode==='play'?G.mode:'',$('resD').hidden?'':'結果',$('pzD').hidden?'':'ポーズ',$('ruleD').hidden?'':'ルール'].join(' ')");seen[q]=seen.get(q,0)+1
        if '結果' in q and '結果' not in(last or ''):res+=1
        if q!=last:last=q;lt=time.time()
        if random.random()<.012:
            W_,H_=H_,W_;g.set_viewport_size({'width':W_,'height':H_})
        if q.startswith('play') and '結果' not in q and 'ポーズ' not in q:
            g.evaluate("if(!paused)for(let k=0;k<25&&!W.over;k++)step();0")
            for _ in range(3):g.touchscreen.tap(random.uniform(5,W_-5),random.uniform(60 if random.random()<.97 else 5,H_-5))
        else:
            B=g.evaluate("(()=>{const D=[...document.querySelectorAll('.dlg:not([hidden])')].pop()||document;return[...D.querySelectorAll('button,.tile')].filter(e=>!e.disabled&&e.offsetParent&&!['quit'].includes(e.id)).map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,e.id||e.textContent.slice(0,8)]}).filter(r=>r[0]>0&&r[1]>0&&r[0]<innerWidth&&r[1]<innerHeight)})()")
            if B:
                go=[z for z in B if z[2] in('go','again','solo','resume','ruleX')];z=random.choice(go) if go and random.random()<.35 else random.choice(B);act.append(z[2]);g.touchscreen.tap(z[0],z[1])
        g.wait_for_timeout(60)
        if time.time()-lt>75:print('進まない',q,act[-8:]);lt=time.time();g.evaluate("menu();0");stuck+=1
    print('種',seed,'結果まで',res,'進まない',stuck,'エラー',len(er),list(dict.fromkeys(er))[:3]);print({k:v for k,v in seen.items()})
