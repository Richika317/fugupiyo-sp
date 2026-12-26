from playwright.sync_api import sync_playwright
from PIL import Image
o=Image.new('RGB',(1690,1640));er=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    def mk(w,h,**k):
        c=b.new_context(viewport={'width':w,'height':h},**k);c.route('**/fonts.g*/**',lambda r:r.abort());g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8124/',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W');g.wait_for_timeout(1200);return g
    def s(g,x,y):g.screenshot(path='/home/claude/t/q.png');o.paste(Image.open('/home/claude/t/q.png').convert('RGB'),(x,y))
    R="W.order=[...W.fs];W.over=300;result();0"
    g=mk(390,800,has_touch=True,is_mobile=True);s(g,0,0);g.tap('#solo');g.wait_for_timeout(900);s(g,390,0)
    g.evaluate("cfg.slots=[{c:0,r:'you'},{c:36,r:'cpu'},{c:20,r:'off'},{c:78,r:'off'}];start();paused=true;W.cd=160;0");g.wait_for_timeout(900);s(g,780,0);g.evaluate(R);g.wait_for_timeout(900);s(g,1170,0)
    h=mk(844,390,has_touch=True,is_mobile=True);s(h,0,810);h.tap('#solo');h.wait_for_timeout(900);s(h,845,810)
    h.evaluate("G={...cfg};beginMatch(world([0,1,2,3,4,5,6,7].map((i)=>({c:i*9,r:i?'cpu':'you'}))));paused=true;W.cd=160;0");h.wait_for_timeout(900);s(h,0,1210);h.evaluate(R);h.wait_for_timeout(900);s(h,845,1210)
    # とばせるか
    d=mk(900,600);d.evaluate("cfg.lock=false;cfg.slots=[{c:0,r:'you'},{c:36,r:'cpu'},{c:20,r:'off'},{c:78,r:'off'}];start();0");d.wait_for_timeout(250);a=d.evaluate('W.cd');d.mouse.click(400,300);d.wait_for_timeout(60);print('とばす',a,d.evaluate('W.cd'));d.wait_for_function('W.cd<45',timeout=60000);print('ワイプ',d.evaluate("$('wipe').className"),er)
o.save('/home/claude/t/um.png')
