// 復活直後にうんちを連打しても死なないか(全キャラ・全方向)
const src=['sim.js'].map(f=>require('fs').readFileSync(f,'utf8')).join('');
new Function(`const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
${src}
let D,mv=0;control=f=>f.i===0?{fire:true,ax:D[0],ay:D[1]}:Z;let bad=0,n=0;
for(const st of[0,1])for(let c=0;c<CH.length;c++)for(const d of[[0,1],[1,.4],[-1,.4],[0,-1],[1,1],[.3,1]]){D=d;G={stage:st,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1};W=world([{c,r:'cpu'},{c:0,r:'cpu'}]);W.cd=0;const f=W.fs[0];miss(f);const s=f.stock;let t=0,x0=null,y0=-1e9;while(t++<42+REVD+60){step();if(f.stock<s)break;if(!f.out&&x0===null)x0=f.x;if(x0!==null&&t<=42+REVD&&(f.x!==x0||f.vx||f.vy||f.y<y0))mv++;if(!f.out)y0=f.y}n++;if(f.stock<s)bad++}
// 何もしなければ2秒は台の上。無敵の間は、上へ連打しても死なない
let st_=0,up=0;control=()=>Z;G={stage:0,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1};W=world([{c:0,r:'cpu'},{c:0,r:'cpu'}]);W.cd=0;{const f=W.fs[0];miss(f);for(let t=0;t<42+REVD+REVW-2;t++)step();st_=f.y===-400&&f.pf>0&&f.inv===120;for(let t=0;t<8;t++)step();st_=st_&&f.y>-400}
for(let c=0;c<CH.length;c++){W=world([{c,r:'cpu'},{c:0,r:'cpu'}]);W.cd=0;const f=W.fs[0];control=q=>q===f?{fire:true,ax:0,ay:1}:Z;miss(f);const s=f.stock;let t=0;while(t++<400&&(f.out||f.inv>1)){f.g=f.s.gm;step()}if(f.stock<s)up++}
console.log('試した数',n,'復活から60フレーム以内に死んだ数',bad,'降りてくる間に横へ動いた数',mv,'2秒は台の上',st_,'無敵の間に上で死んだ数',up)`)();
