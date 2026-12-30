// ステージごとの勝率(終点/戦場): node st2.js sim.js 名前,名前 [K=1]
const fs=require('fs');const [file,names,K]=process.argv.slice(2);
new Function('names','K',fs.readFileSync(file,'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
function run(cs,stage,lv){G={stage,stock:3,rate:1,lv,rule:0,kb:1,uc:1,time:2};W=world(cs.map(c=>({c,r:'cpu'})));W.cd=0;while(!W.over&&W.t<24000)step();return W.over?W.order[0].c:null}
for(const nn of names){const c=CH.findIndex(x=>x.n===nn),R=[];for(const S of[0,1]){let w=0,n=0;for(let k=0;k<K;k++)for(let o=0;o<CH.length;o++){if(o===c)continue;const q=run((o+k)%2?[c,o]:[o,c],S,1+((o>>1)+k)%2);if(q!=null){n++;if(q===c)w++}}R.push(Math.round(w/n*100))}console.log(nn,'終点'+R[0],'戦場'+R[1],'平均'+Math.round((R[0]+R[1])/2))}`)(names.split(','),+K||1);
