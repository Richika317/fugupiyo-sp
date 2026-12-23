// 撃つ前に止まり、今までの勢いが残らないか(全キャラ)
new Function(require('fs').readFileSync('sim.js','utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
let bad=0,ex='';for(let c=0;c<CH.length;c++)for(const[vx,vy]of[[20,0],[-15,-12],[0,22],[0,0]]){G={stage:0,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1};W=world([{c,r:'cpu'},{c:0,r:'cpu'}]);W.cd=0;const f=W.fs[0];W.fs[1].x=800;f.x=0;f.y=-300;f.vx=vx;f.vy=vy;let first=true;control=o=>{if(o===f&&first){first=false;return{fire:true,ax:-1,ay:0}}return Z};
const n0=W.ps.length;let stop=0,x=null;while(W.ps.length===n0&&stop<20){step();if(x!==null&&W.ps.length===n0&&(f.x!==x[0]||f.y!==x[1]))bad++;x=[f.x,f.y];stop++}
const k=KICK*f.s.kick;if(Math.abs(f.vx-k)>.6||Math.abs(f.vy)>.6||stop<5||stop>8){bad++;ex+=f.s.n+' '+f.vx.toFixed(1)+','+f.vy.toFixed(1)+' '+stop+'; '}}
console.log('おかしい数',bad,ex.slice(0,300))`)();
