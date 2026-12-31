# 3D(WebGL)が使えないブラウザで、動かないボタンを出さず、直し方を出す。8123番
exec(open('/home/claude/t/b.py').read().split("with sync_playwright")[0])
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();o=Image.new('RGB',(1300,700));x=0
    for w,h in((900,600),(390,700)):
        c=ctx(b,viewport={'width':w,'height':h});c.add_init_script("HTMLCanvasElement.prototype.getContext=(f=>function(t,...a){return /webgl/.test(t)?null:f.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)")
        g=c.new_page();g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_timeout(2500);print(w,g.evaluate("[document.body.className,document.getElementById('menu').hidden,[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.getClientRects().length).length,document.documentElement.scrollWidth-innerWidth,document.querySelector('#title p').getBoundingClientRect().bottom|0].join()"));g.screenshot(path='/tmp/q.png');o.paste(Image.open('/tmp/q.png').convert('RGB'),(x,0));x+=w+10
    o.save('/tmp/no3d.png')
