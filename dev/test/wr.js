// 何匹かの勝率を、全キャラ相手に測る(強さは変えない): node ../t/wr.js sim.js 名前,名前 [相手1匹あたりの試合数=2]
const fs=require('fs');const [file,names,K]=process.argv.slice(2);
new Function('names','K',fs.readFileSync(file,'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
function run(cs,stage,lv){G={stage,stock:3,rate:1,lv,rule:0,kb:1,uc:1,time:2};W=world(cs.map(c=>({c,r:'cpu'})));W.cd=0;while(!W.over&&W.t<24000)step();return W.over?W.order[0].c:null}
console.log(names.map(nn=>{const c=CH.findIndex(x=>x.n===nn);let w=0,n=0;for(let k=0;k<K;k++)for(let o=0;o<CH.length;o++){if(o===c)continue;const q=run(k%2?[c,o]:[o,c],(o+k)%2,1+((k>>1)+o)%2);if(q!=null){n++;if(q===c)w++}}return nn+Math.round(w/n*100)}).join(' '))`)(names.split(','),+K||2);
