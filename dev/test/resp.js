// 復活直後にうんちを連打しても死なないか(全キャラ・全方向)
const src=['sim.js'].map(f=>require('fs').readFileSync(f,'utf8')).join('');
new Function(`const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
${src}
let D,mv=0;control=f=>f.i===0?{fire:true,ax:D[0],ay:D[1]}:Z;let bad=0,n=0;
for(const st of[0,1])for(let c=0;c<CH.length;c++)for(const d of[[0,1],[1,.4],[-1,.4],[0,-1],[1,1],[.3,1]]){D=d;G={stage:st,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1};W=world([{c,r:'cpu'},{c:0,r:'cpu'}]);W.cd=0;const f=W.fs[0];miss(f);const s=f.stock;let t=0,x0=null;while(t++<42+40){step();if(f.stock<s)break;if(!f.out&&x0===null)x0=[f.x,f.y];if(x0&&t<42+28&&(Math.abs(f.x-x0[0])+Math.abs(f.y-x0[1])>.01||f.vx||f.vy))mv++}n++;if(f.stock<s)bad++}
console.log('試した数',n,'復活から40フレーム以内に死んだ数',bad,'止まるはずの間に動いた数',mv)`)();
