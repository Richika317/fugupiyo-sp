// CPUが特技を生かしているか: キャラごとに、ねらって撃った割合、うんちと体当たりで当てた数、ためた量を調べる
// node ../t/use.js [1キャラの試合数] [名前,名前…]   (fugu3 の中で)
const fs=require('fs');let src=fs.readFileSync('sim.js','utf8');
const rep=(a,b)=>{if(!src.includes(a))throw new Error('見つからない: '+a);src=src.replace(a,b)};
rep("else knock(f,nx,ny,BASE_KNOCK*(.35+.65*pw)*(p.wk||1)*(p.kx||1),p.o,","else (UST.poo[p.o]++,knock)(f,nx,ny,BASE_KNOCK*(.35+.65*pw)*(p.wk||1)*(p.kx||1),p.o,");
rep("if(!a.nb)knock(a,A[0],A[1],","if(!a.nb)(UST.ram[b.i]++,UST.ram[a.i]++,knock)(a,A[0],A[1],");
const N=+process.argv[2]||6,only=process.argv[3]?process.argv[3].split(','):null;
new Function('N','only',`const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}\nlet UST={poo:[0,0],ram:[0,0]};\n`+src+`
const sp0=spawnPoo;let cur=null;spawnPoo=function(f,a,...r){const t=near(f,f.x,f.y);if(cur&&t&&f===cur.f){const d=Math.atan2(t.y-f.y,t.x-f.x);let e=Math.abs(a-d)%6.2832;if(e>3.1416)e=6.2832-e;cur.n++;if(e<.6)cur.aim++}return sp0(f,a,...r)};
const sh0=shoot;shoot=function(f,c){cur=f.ST;const g=f.g,r=sh0(f,c);if(r!==false&&f.ST){f.ST.sh++;if(f.s.hold&&c.ch>.02){f.ST.hn=(f.ST.hn||0)+1;f.ST.ch+=c.ch||0;if((c.ch||0)>.9)f.ST.full++}}cur=null;return r};
const out=[];
for(let c=0;c<CH.length;c++){if(only&&!only.includes(CH[c].n))continue;const A={sh:0,n:0,aim:0,poo:0,ram:0,ch:0,full:0,win:0,fr:0,hn:0};
 for(let m=0;m<N;m++){let o;do o=Math.floor(Math.random()*CH.length);while(o===c);G={stage:m%2,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:2};W=world([{c,r:'cpu'},{c:o,r:'cpu'}]);W.cd=0;UST={poo:[0,0],ram:[0,0]};const f=W.fs[0];f.ST={f,sh:0,n:0,aim:0,ch:0,full:0};
  let t=0;while(!W.over&&t++<7200)step();for(const k of['sh','n','aim','ch','full','hn'])A[k]+=f.ST[k]||0;A.poo+=UST.poo[0];A.ram+=UST.ram[0];A.fr+=t;if(W.order[0]===f)A.win++}
 const s=CH[c];out.push({n:s.n,pw:s.pw,ram:s.ram,aim:A.aim/Math.max(1,A.n),perMin:A.sh/(A.fr/3600),poo:A.poo/N,rams:A.ram/N,ch:s.hold?A.ch/Math.max(1,A.hn):null,full:s.hold?A.full/Math.max(1,A.hn):null,hn:A.hn/N,win:A.win/N})}
const f2=x=>x==null?'':x.toFixed(2);
out.sort((a,b)=>a.aim-b.aim);for(const o of out)console.log(o.n.padEnd(9,'　'),'うんちの強さ',f2(o.pw),'体当たり',f2(o.ram),'| ねらって撃つ',(o.aim*100).toFixed(0).padStart(3)+'%','1分に',o.perMin.toFixed(0).padStart(3),'発 | 当てた数 うんち',o.poo.toFixed(1).padStart(5),'体当たり',o.rams.toFixed(1).padStart(5),o.ch!=null?'| ためて撃った数 '+o.hn.toFixed(1)+' ためた量 '+f2(o.ch)+' 最大まで '+(o.full*100).toFixed(0)+'%':'','| 勝ち',(o.win*100).toFixed(0)+'%');
const m=k=>out.reduce((a,o)=>a+o[k],0)/out.length;console.log('平均: ねらって撃つ',(m('aim')*100).toFixed(0)+'%','うんち',m('poo').toFixed(1),'体当たり',m('rams').toFixed(1));
`)(N,only);
