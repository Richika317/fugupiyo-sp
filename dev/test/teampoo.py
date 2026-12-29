# チーム戦の色: ふちどりとうんちがチームの色(teampoo.png)。右下はふつうの対戦。8123 番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);er=[];o=Image.new('RGB',(1920,1080))
    g=ctx(b,viewport={'width':960,'height':540}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded',timeout=90000);g.wait_for_function('typeof menu==="function"&&!!W',timeout=60000);g.wait_for_timeout(1500)
    for i,(tm,st,L) in enumerate(((1,0,'ひよこ ハリネズミ うずら ドラゴン'),(1,1,'シマウマ カニ カピバラ てんとうむし'),(1,0,'マンモス ダンゴムシ フラミンゴ クジラ'),(0,1,'ひよこ ハリネズミ うずら ドラゴン'))):
        g.evaluate("([tm,st,L])=>{window.__sky=0;cfg.team=tm;cfg.stage=st;cfg.slots.forEach((s,i)=>{s.r=i?'cpu':'you';s.c=Math.max(0,CH.findIndex(x=>x.n===L[i]))});think=()=>Z;$('resD').hidden=true;start();W.cd=0;paused=true;W.fs.forEach((f,i)=>{f.x=(i-1.5)*150;f.y=-90-(i%2)*60;f.inv=0;f.frz=f.pf=f.rv=0;f.on=null});for(let k=0;k<2;k++){W.fs.forEach((f,i)=>shoot(f,{ax:i%2?-.6:.5,ay:.6,ch:0}));for(let j=0;j<7;j++)step()}W.camInit=false}",[tm,st,L.split()]);g.wait_for_timeout(1100);print(g.evaluate("[W.tm,W.fs.map(f=>f.s.n+f.i),W.ps.length]"));g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(i%2*960,i//2*540))
    o.save('/home/claude/t/teampoo.png');print(er)
