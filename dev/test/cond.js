// 条件(面、強さ、並び順)ごとの勝率: node cond.js sim.js 名前,名前
const fs=require('fs');const [file,names]=process.argv.slice(2);
new Function('names',fs.readFileSync(file,'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
function run(cs,stage,lv){G={stage,stock:3,rate:1,lv,rule:0,kb:1,uc:1,time:2};W=world(cs.map(c=>({c,r:'cpu'})));W.cd=0;while(!W.over&&W.t<24000)step();return W.over?W.order[0].c:null}
for(const nn of names){const c=CH.findIndex(x=>x.n===nn),L=[];for(const S of[0,1])for(const lv of[1,2])for(const first of[1,0]){let w=0,n=0;for(let o=0;o<CH.length;o+=2){if(o===c)continue;const q=run(first?[c,o]:[o,c],S,lv);if(q!=null){n++;if(q===c)w++}}L.push('面'+S+'強'+lv+(first?'先':'後')+Math.round(w/n*100))}console.log(nn,c+'番',L.join(' '))}`)(names.split(','));
