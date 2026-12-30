exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
import json
S=lambda **k:json.dumps({**dict(slots=[{'r':'you','c':0}]+[{'r':'cpu','c':1}]*3+[{'r':'off','c':1}]*4,kb=1,mode=0,stage=0),**k})
bad={'ふつう':S(),'ない番号のキャラ':S(slots=[{'r':'you','c':200}]+[{'r':'cpu','c':-7}]*3+[{'r':'off','c':1}]*4),'ないモード':S(mode=9),'文字のモード':S(mode='x',stage='y'),'空のスロット':S(slots=[None]*8),'へんな値':S(time=None,stock=None,lv=99,vp='a',stm=8,vol=-5,name=5),'全員オフ':S(slots=[{'r':'off','c':1}]*8),'こわれたJSON':'{"slots":','むかしの4わく':json.dumps({'slots':[{'r':'you','c':0}]+[{'r':'cpu','c':1}]*3,'kb':1})}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for n,v in bad.items():
        c=ctx(b,viewport={'width':900,'height':560});c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('fugupiyoDX',%s)}"%json.dumps(v));g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]))
        g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000)
        try:
            g.wait_for_function('typeof menu==="function"&&!!W',timeout=30000);r=[]
            for w in("menu('local')","ruleUI()","$('ruleD').hidden=true","start()","W.cd=0;for(let i=0;i<200;i++)step();render()"):
                try:g.evaluate(w+';0')
                except Exception as e:r.append(w[:12]+' '+str(e).split('\n')[0][:90])
            print(n,'OK' if not r and not er else 'NG',r,er[:2])
        except Exception as e:print(n,'動かない',er[:2])
        c.close()
