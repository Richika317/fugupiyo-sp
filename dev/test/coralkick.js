// サンゴのうんちは弱くて、ほかの人のうんちに当たると自分だけ消える。ヒクイドリのけったうんちは2倍の大きさ: node coralkick.js [sim.js]
const fs=require('fs');const src=fs.readFileSync(process.argv[2]||'/home/claude/fugu3/sim.js','utf8');
new Function(src+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
const C=n=>CH.findIndex(c=>c.n===n),ok=(n,v,x)=>console.log(v?'OK':'NG',n,x);think=()=>Z;
const go=(a,b)=>{G={mode:0,stage:0,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1,team:0};W=world([{c:C(a),r:'cpu'},{c:C(b),r:'cpu'}]);W.cd=0;for(let i=0;i<90;i++)step();return W.fs};
for(const[o,r]of[['ひよこ',0],['うずら',11],['ゴリラ',0]])for(const sw of[0,1]){const[a,b]=go('サンゴ',o);a.x=-500;b.x=500;const mk=[()=>spawnPoo(a,0,.75,0,0,16),()=>{const p=spawnPoo(b,0,1,0,0,r);if(r===11)p.gz=1;return p}];const q=[];if(sw){q[1]=mk[1]();q[0]=mk[0]()}else{q[0]=mk[0]();q[1]=mk[1]()}for(const p of q){p.x=0;p.y=-200;p.vx=p.vy=0}step();ok('サンゴのうんち対'+o+(sw?'(逆の順)':''),q[0].l<=0&&q[1].l>0,[q[0].l,q[1].l])}
{const f=(k)=>{const[a,b]=go('サンゴ','ひよこ');a.x=-500;b.x=0;b.y=-300;b.inv=0;b.rate=60;const p=spawnPoo(a,0,k?.75:1,0,0,k?16:0);if(k)p.wk=.2;p.x=-50;p.y=b.y;p.vx=9;p.vy=0;let m=0;for(let i=0;i<14;i++){step();m=Math.max(m,Math.hypot(b.vx,b.vy))}return[m.toFixed(1),(b.rate-60).toFixed(1)]};const s=f(1),n=f(0);ok('サンゴのうんちは弱い',s[0]<n[0]*.5,['サンゴ',...s,'ふつう',...n])}
{const[a]=go('ヒクイドリ','ひよこ');a.x=0;a.y=-250;a.vx=8;a.vy=0;const p=spawnPoo(a,0,1);p.x=a.x+30;p.y=a.y;p.age=20;p.vx=1;p.vy=0;const r0=p.r;step();ok('けったうんちは2倍',p.r===r0*2&&p.vx>10,[r0,p.r,p.vx.toFixed(1)]);for(let i=0;i<5;i++)step();ok('もう一度はけらない',p.r===60,p.r)}`)();
