// ゴリラ(CPU)が、どれだけためて撃つか: node ../t/gor.js sim.js
const fs=require('fs');new Function(fs.readFileSync(process.argv[2]||'sim.js','utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
const L=[],c=CH.findIndex(s=>s.n==='ゴリラ'),s0=shoot;let hit=0;shoot=(f,q)=>{if(f.c===c&&q.ch!=null)L.push(q.ch);return s0(f,q)};
for(let m=0;m<24;m++){const o=(m*11+4)%CH.length;if(o===c)continue;G={stage:m%2,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:2};W=world([{c,r:'cpu'},{c:o,r:'cpu'}]);W.cd=0;let t=0;while(!W.over&&t++<9000)step()}
const n=L.length,p=f=>Math.round(L.filter(f).length/n*100)+'%';console.log('ためて撃った',n,'最大',p(x=>x>.97),'半分以上',p(x=>x>.5&&x<=.97),'半分より少ない',p(x=>x>0&&x<=.5),'ためなし(もどる・動く)',p(x=>x===0))`)()
