// キャラの特技が説明どおりに働くか: node ../t/abil.js sim.js
new Function('F',require('fs').readFileSync(process.argv[2]||'sim.js','utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
think=()=>Z;let ng=0;const id=n=>CH.findIndex(c=>c.n===n),OK=(n,c,x='')=>{if(!c)ng++;console.log((c?'OK ':'NG ')+n,x)};
function set(a,b='ひよこ',st=0){G={stage:st,stock:3,rate:1,lv:1,rule:0,kb:1,uc:1,time:2};W=world([id(a),id(b)].map(c=>({c,r:'cpu'})));W.cd=0;const[p,q]=W.fs;p.x=-150;q.x=150;for(const f of W.fs){f.y=-RAD;f.vx=f.vy=0;f.inv=0}for(let i=0;i<3;i++)step();return[p,q]}
const run=(n,fn)=>{for(let i=0;i<n;i++){step();if(fn&&fn())return i+1}return 0},P=(o,x,y,vx,vy)=>{const p=spawnPoo(o,0);p.x=x;p.y=y;p.vx=vx;p.vy=vy;return p};
{const[a,b]=set('アヒル');let n=0;for(let i=0;i<4;i++){P(b,a.x+70,a.y,-9,0);run(12);if(i===2)n=a.rate}OK('アヒル: 3発まで無傷、4発目は当たる',n===0&&a.rate>0,[n,a.rate])}
{const[a,b]=set('いぬ');b.x=300;P(a,100,-60,0,5);run(20);const s=W.ps.filter(p=>p.st===1).length;b.x=0;b.vx=5;b.y=-RAD;const r=run(60,()=>b.rate>0);OK('いぬ: うまる→ふむとドカン',s===1&&r&&b.vy<0,[s,b.rate,b.vy.toFixed(1)]);for(let i=0;i<7;i++){P(a,-300+i*30,-60,0,5)}run(20);OK('いぬ: 4個まで',W.ps.filter(p=>p.st===1).length<=4)}
{const[a,b]=set('ねずみ');P(a,b.x-70,b.y,9,0);run(12);const m=b.ch>0;b.stun=0;b.x=200;b.y=-300;b.vx=b.vy=0;const p=P(a,-150,-60,8,0);let h=0;run(90,()=>{b.x=200;b.y=-300;b.vx=b.vy=0;b.on=null;h=p.l<=0;return h});OK('ねずみ: 当てると目印、次が曲がって当たる',m&&h)}
{const[a,b]=set('イノシシ');let k0=kickOf(a);for(let i=0;i<3;i++){a.x=0;b.x=70;a.y=b.y=-200;a.vx=11;a.vy=b.vy=b.vx=0;a.stun=b.stun=a.hs=b.hs=0;run(26)}OK('イノシシ: 3回で大ばくそう',a.n===3&&kickOf(a)>k0*1.5,[a.n,kickOf(a)/k0])}
{const[a]=set('ゴリラ');shoot(a,{ax:1,ay:0,ch:0});const p=W.ps[0];W.ps=[];a.g=5;shoot(a,{ax:1,ay:0,ch:1});OK('ゴリラ: ためると大きく強い',W.ps[0].r>p.r*2&&W.ps[0].m>p.m*2,[p.r,W.ps[0].r])}
{const[a]=set('ラクダ');a.g=10;shoot(a,{ax:1,ay:0});OK('ラクダ: 満タンで10発',W.ps.length===10&&a.g===0);W.ps=[];a.g=5;shoot(a,{ax:1,ay:0});OK('ラクダ: 途中なら1発',W.ps.length===1)}
{const[a,b]=set('サイ');const v=[];for(const n of[1,0]){a.n=n;a.rate=20;a.vx=a.vy=0;knock(a,1,0,10,1,10);v.push([a.rate-20,a.vx])}OK('サイ: よろいで2割減',Math.abs(v[0][0]/v[1][0]-.8)<.03&&Math.abs(v[0][1]/v[1][1]-.8)<.03,JSON.stringify(v));a.n=1;a.rate=48;knock(a,1,0,5,1,10);OK('サイ: 50%をこえるとはがれる',a.rate>50&&a.n===0,a.rate);a.rate=30;a.n=1;knock(a,1,0,5,1,5);OK('サイ: 50%以下なら残る',a.n===1)}
{const[a,b]=set('イカ');P(a,b.x-70,b.y,9,0);run(12);OK('イカ: スミがつく',b.ink>100,b.ink)}
{const[a,b]=set('ハクチョウ');a.y=-200;shoot(a,{ax:1,ay:0});W.ps=[];const z=W.zn.find(z=>z.k===3);run(5);b.x=z.x;b.y=z.y;run(2);OK('ハクチョウ: 羽でふわふわ',b.fl>200)}
{const[a,b]=set('ダチョウ');a.vx=11;run(25);const n=W.zn.filter(z=>z.k===1).length,z=W.zn.find(z=>z.k===1),p=P(b,z.x+60,z.y-40,-9,0);run(10);OK('ダチョウ: 砂の壁がうんちを止める',n>0&&p.l<=0,n)}
{const f=(n)=>{const[a,b]=set(n);b.x=370;a.x=0;a.vx=9;run(40);a.x=-360;b.x=60;b.y=-RAD;b.vx=6;b.vy=0;b.on=null;const x=b.x;run(40);return b.x-x};const i=f('ペンギン'),n=f('ひよこ');OK('ペンギン: 床がこおってすべる',i>n*1.2,[i|0,n|0])}
{const[a]=set('ハムスター');a.g=8;run(80);const b=a.sz;a.g=1;a.s={...a.s,rg:0};run(120);OK('ハムスター: ためると大きい',b>1.4&&a.sz<1.05,[b,a.sz])}
{const[a,b]=set('カエル');P(b,a.x+130,a.y-20,-3,0);run(3);const n=a.n;a.g=3;W.ps=[];shoot(a,{ax:1,ay:0});OK('カエル: 食べて撃ち返す',n===1&&W.ps.length===2&&a.n===0)}
{const[a,b]=set('アザラシ');a.x=0;b.x=70;a.y=b.y=-100;a.vx=9;a.vy=b.vy=0;run(8);const m=b.bb>100;b.stun=0;b.hs=0;b.x=0;b.y=-150;b.vx=0;b.vy=0;a.x=-300;let up=0,w=0;run(120,()=>{if(b.vy<-4&&w>=0)up++;w=b.vy});OK('アザラシ: 相手がはずみ続ける',m&&up>=2,up)}
{const[a]=set('パンダ');P(a,-100,-100,4,5);run(30);const p=W.ps[0],s=p&&p.st,x=p&&p.x;run(30);OK('パンダ: 板をころがる',s===2&&p.x>x+60)}
{const[a,b]=set('リス');b.x=300;for(let i=0;i<5;i++)P(a,-300+i*40,-40,0,5);run(15);const s=W.ps.filter(p=>p.st===3).length;P(a,0,-40,0,5);run(12);OK('リス: 6個で一斉に飛ぶ',s===5&&W.ps.filter(p=>p.sp&&!p.st).length===6)}
{const[a,b]=set('カメ');run(90);const s=a.sh;a.x=0;a.y=b.y=-RAD;b.x=80;b.vx=-10;a.vx=0;run(6);OK('カメ: こうらで、はね返す',s===1&&b.vx>5&&Math.abs(a.vx)<b.vx*.5,[a.vx.toFixed(1),b.vx.toFixed(1)]);shoot(a,{ax:1,ay:0});OK('カメ: 撃つと出てくる',!a.sh)}
{const[a,b]=set('シカ');b.x=a.x+130;a.stun=30;a.uc=0;body(a,{fire:true,ax:0,ay:1});OK('シカ: ウンキャンで衝撃波',b.vx>3&&b.rate>0,b.vx)}
{const[a,b]=set('キリン');b.x=a.x+190;shoot(a,{ax:-1,ay:0});OK('キリン: 遠くに頭突き',b.vx>3&&b.rate>0,b.vx);const[c,d]=set('キリン');d.x=c.x+330;shoot(c,{ax:-1,ay:0});OK('キリン: 遠すぎると届かない',d.rate===0)}
{const[a,b]=set('ヤギ');a.y=-200;a.vx=8;const p=P(b,a.x+90,a.y,-8,0);run(10);OK('ヤギ: 打ち返す',p.o===a.i&&p.vx>5&&a.rate===0);a.x=-150;a.y=-200;a.vx=a.vy=0;W.ps=[];P(b,a.x+60,a.y,-8,0);run(6);OK('ヤギ: 止まっていると当たる',a.rate>0)}
{const[a]=set('アルマジロ');a.vx=13;run(12,()=>{a.vx=13;a.x=0});const s=a.sz;a.vx=0;run(120);OK('アルマジロ: 速いと大きい',s>1.25&&a.sz<1.05,[s,a.sz])}
{const[a,b]=set('マンボウ');b.x=300;b.y=-100;a.x=B.r+5;a.y=-120;miss(a);OK('マンボウ: 道づれの大ばくはつ',b.vx<-5&&b.rate>0,b.vx)}
{const[a,b]=set('チョウ');a.y=-200;shoot(a,{ax:1,ay:0});W.ps=[];b.x=-150;b.y=-200;run(2);const v=b.rv;b.stun=0;b.g=5;b.cool=0;body(b,{fire:true,ax:1,ay:0});OK('チョウ: 逆の向きに撃つ',v>0&&b.sx<0,[v,b.sx])}
{const[a,b]=set('コアラ');const v=[];for(let i=0;i<3;i++){b.x=150;b.y=-RAD;b.vx=b.vy=b.hs=0;P(a,b.x-70,b.y,9,0);run(9);v.push([b.stk,+Math.hypot(b.vx,b.vy).toFixed(1)])}OK('コアラ: 2つまでくっつき、3つ目でばくはつ',v[0][0]===1&&v[1][0]===2&&v[1][1]<1&&v[2][0]===0&&v[2][1]>5,JSON.stringify(v))}
{let ok=0;for(let k=0;k<24;k++){const[a,b]=set('うし','てんとうむし');for(const s of[0,1])spawnPoo(b,s*Math.PI);const L=W.ps.slice();run(60+k*3,()=>{b.x=150;b.vx=b.vy=0});const n=L.filter(p=>p.l>0).length,h=b.hc;P(a,b.x-200,b.y,8,0);run(30);if(n===2&&L.every(p=>p.l<=0)&&b.hc>h)ok++}OK('うし: てんとうむしの護衛を2個とも消す',ok===24,ok)}
{const[a,b]=set('カピバラ');const v=[];for(let i=0;i<3;i++){b.x=150;b.y=-RAD;b.vx=b.vy=b.hs=0;P(a,b.x-70,b.y,9,0);run(9);v.push(a.n)}const q=W.ps.find(p=>p.st===4);OK('カピバラ: 3回当てると巨大みかん',v.join()==='1,2,0'&&!!q&&q.r===54,v);b.x=-250;b.y=-200;b.vx=8;b.vy=-7;b.stun=30;b.hs=0;const r0=b.rate,h0=b.hc;let sp=0,i=0;for(;i<130&&b.hc===h0;i++){run(1);sp=Math.hypot(b.vx,b.vy)}OK('カピバラ: みかんが、ふっとんだ相手を追いかけて当たる',b.hc>h0&&!b.out&&b.fall===0,[i,b.x]);OK('カピバラ: みかんは％0で、ふっとばす',b.rate===r0&&sp>5,[b.rate-r0,sp])}
{const f=n=>{const[a,b]=set('ナマケモノ');a.slp=0;run(n);const s=a.slp;const p=spawnPoo(a,0);p.x=b.x-60;p.y=b.y;p.vx=6;p.vy=0;b.vx=b.vy=0;b.rate=50;run(20,()=>b.rate>50);return[s,p.kx,b.vx]};const x=f(0),y=f(300),z=f(900);OK('ナマケモノ: 5秒で1.4倍、10秒で1.8倍(それ以上はふえない)',Math.abs(y[1]-1.4)<.02&&Math.abs(z[1]-1.8)<.001&&Math.abs(z[2]/x[2]-1.8)<.05,JSON.stringify([x,y,z]));const[a]=set('ナマケモノ');run(100);shoot(a,{ax:1,ay:0});OK('ナマケモノ: 撃つともどる',a.slp===0)}
{const h=n=>{const[a]=set(n);a.x=0;shoot(a,{ax:0,ay:1});let m=0;run(150,()=>{m=Math.min(m,a.y)});return -m};OK('うさぎ: いちばん高く飛ぶ',h('うさぎ')>h('ひよこ')*1.9&&h('うさぎ')<625,[h('うさぎ')|0,h('ひよこ')|0])}
{let n=0;for(let i=0;i<4000;i++){const[a]=i%400?W.fs:set('ユニコーン');a.g=5;W.ps=[];shoot(a,{ax:1,ay:0});if(W.ps.length>1)n++}OK('ユニコーン: 70%',Math.abs(n/4000-.7)<.03,n/40)}
{const[a,b]=set('ヒトデ');b.y=-300;b.vy=0;W.ps=[];P(a,b.x-60,b.y,9,0);b.vx=1;const v=b.vx;run(9);OK('ヒトデ: ふっとばない',b.rate>1.6&&b.rate<1.8&&Math.abs(b.vx-v)<.01,b.rate)}
{for(const n of CH.map(c=>c.n)){const[a]=set(n);miss(a);if(!a.dead)run(60)}OK('全員: 復活できる',true)}
console.log(ng?'だめ '+ng:'ぜんぶOK')`)()
