// 自滅(だれにも当てられていないのに落ちた)の数を、キャラごとに数える: node ../t/sd.js sim.js [相手の数=10] [名前,名前]
// 出るもの: 名前 自滅/落ちた数 (下 横 上 に分けた自滅)  1試合あたりの自滅
const fs=require('fs');const [file,K,names]=process.argv.slice(2);
new Function('K','names',fs.readFileSync(file,'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
const k0=knock,g0=graze,m0_=miss;knock=function(f,...a){f._lh=W.t;return k0(f,...a)};graze=function(f,...a){f._lh=W.t;return g0(f,...a)};
let cur=null;miss=function(f){if(cur&&f.c===cur.c&&f.i===cur.i){cur.d++;if(!(W.t-(f._lh??-1e9)<150)){cur.sd++;cur[f.y>=B.b-5?'b':f.y<=B.t+5?'t':'s']++}}return m0_(f)};
const L=names?names.split(',').map(n=>CH.findIndex(x=>x.n===n)):CH.map((_,i)=>i),out=[];
for(const c of L){const r={c,i:0,d:0,sd:0,b:0,s:0,t:0,n:0};for(let k=0;k<K;k++){const o=(c*7+k*9+3)%CH.length;if(o===c)continue;G={stage:k%2,stock:3,rate:1,lv:2,rule:0,kb:1,uc:1,time:2};r.i=k%2;cur=r;W=world((k%2?[o,c]:[c,o]).map(c=>({c,r:'cpu'})));r.i=W.fs[k%2].i;W.cd=0;while(!W.over&&W.t<20000)step();r.n++}out.push(r)}
out.sort((a,b)=>b.sd/b.n-a.sd/a.n);for(const r of out)console.log(CH[r.c].n,r.sd+'/'+r.d,'下'+r.b,'横'+r.s,'上'+r.t,(r.sd/r.n).toFixed(2));
console.log('合計 自滅',out.reduce((a,r)=>a+r.sd,0),'落ちた数',out.reduce((a,r)=>a+r.d,0))`)(+K||10,names);
