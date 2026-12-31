'use strict';
// ===== GitHub版のオンライン =====  PeerJS(WebRTC)で部屋主と参加者のブラウザ同士を直接つなぐ。
// claude.ai の room と同じ使い方ができるように、presence（自分の状態）を送り合う形にそろえてある。
// 部屋主を中心にした星形で、参加者どうしは直接つながない。
window.P2P=(()=>{
 const PRE='fugupiyo-sp-',MAX=8,opt=()=>window.PEER_OPT||{},rid=()=>'g'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>(b%36).toString(36)).join('');
 const BUSY='つなぐ場所が混み合っています。少し待ってからもう一度ためしてください。';
 function open(id){return new Promise((ok,ng)=>{let done=false;const p=new Peer(id,{debug:0,...opt()}),t=setTimeout(()=>fail({why:BUSY}),12000),fail=e=>{if(done)return;done=true;clearTimeout(t);p.destroy();ng(e)};
  p.on('open',()=>{if(done)return;done=true;clearTimeout(t);ok(p)});p.on('error',e=>fail(e.type==='unavailable-id'?{taken:true}:e.type==='browser-incompatible'?{why:'このブラウザではオンラインを使えません。'}:{why:BUSY}))})}
 // 部屋: conns = つながっている相手
 function room(p,host){const L=new Set(),P=new Map(),conns=new Map(),seen=new Map(),beat=new Map();let mine={},dirty=new Set(),n=0,dead=false,snap=[];
  const me=p.id,set=(id,pr)=>P.set(id,Object.freeze({peer:id,sameTab:id===me,isMe:id===me,presence:pr})),fire=(u,l=[])=>{snap=[...P.values()];for(const f of[...L])f({peers:snap,joined:[],updated:u,left:l})};set(me,{});snap=[...P.values()];
  const gone=id=>{const c=conns.get(id),q=P.get(id);conns.delete(id);seen.delete(id);beat.delete(id);if(c)try{c.close()}catch(e){}if(q&&!dead){P.delete(id);fire([],[q])}};
  const add=c=>{conns.set(c.peer,c);seen.set(c.peer,{});beat.set(c.peer,Date.now());c.on('data',d=>got(c,d));c.on('close',()=>{if(conns.get(c.peer)===c)gone(c.peer)});c.on('error',()=>{});
   if(Object.keys(mine).length||host)put(c,{n:++n,k:mine})};
  const put=(c,m)=>{try{if(c.open)c.send(m)}catch(e){}};
  // 参加者から受け取るのは名前(u)と入力(i)だけ。部屋主から受け取るのは設定(h)と状態(s)だけ
  const ALLOW=host?['u','i']:['u','h','s'];
  function got(c,d){if(dead||conns.get(c.peer)!==c||!d||typeof d!=='object')return;beat.set(c.peer,Date.now());if(d.bye){gone(c.peer);return}if(!d.k||typeof d.k!=='object'||typeof d.n!=='number')return;
   const s=seen.get(c.peer),pr={...(P.get(c.peer)?.presence||{})};let ch=false;for(const k of ALLOW)if(k in d.k&&!(s[k]>d.n)){s[k]=d.n;pr[k]=d.k[k];ch=true}if(!ch)return;set(c.peer,pr);fire([P.get(c.peer)])}
  let fl=0;const flush=()=>{fl=Date.now();if(!dirty.size)return;const k={};let wait=false;for(const x of dirty)k[x]=mine[x]??null;dirty.clear();n++;
   for(const c of conns.values()){const o={...k};if('s'in o&&(c.dataChannel?.bufferedAmount||0)>24000){delete o.s}if(Object.keys(o).length)put(c,{n,k:o})}},tick=setInterval(flush,33);api.flush=()=>{if(!dead&&Date.now()-fl>=30)flush()}; // ほかのタブを見ている間は、setInterval が1秒に1回になるので、main.js の時計から呼ぶ

  const alive=setInterval(()=>{const t=Date.now();for(const[id,c]of[...conns]){put(c,{hb:1});if(t-beat.get(id)>12000)gone(id)}wake()},2000),wake=()=>{if(!dead&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch(e){}};api.wake=wake;
  if(host)p.on('connection',c=>{const full=conns.size>=MAX-1;c.on('open',()=>{if(dead)return;if(full||conns.size>=MAX-1){put(c,{full:1});setTimeout(()=>c.close(),800);return}add(c)})});
  p.on('error',()=>{}); // 部屋ができたあとは、直接の通信が続いていれば案内役のサーバーが切れても平気
  const bye=()=>{if(dead)return;dead=true;clearInterval(tick);clearInterval(alive);for(const c of conns.values())put(c,{bye:1});L.clear();setTimeout(()=>p.destroy(),250)};addEventListener('pagehide',bye);
  return{add,got,room:{presence(o){for(const k in o){if(o[k]===null)delete mine[k];else mine[k]=o[k];dirty.add(k)}set(me,{...mine});snap=[...P.values()];return Promise.resolve()},peers:()=>snap,onPeers(f){L.add(f);setTimeout(()=>{if(L.has(f))f({peers:snap,joined:snap,updated:[],left:[]})});return()=>L.delete(f)},leave(){bye();return Promise.resolve()}}}}
 async function join(code,host){
  if(host)return room(await open(PRE+code),true).room;
  const p=await open(rid());return new Promise((ok,ng)=>{let done=false;const no=why=>{if(done)return;done=true;clearTimeout(t);p.destroy();ng({why})},t=setTimeout(()=>no('部屋主とつながりませんでした。別の回線（Wi-Fiなど）でためすと、つながることがあります。'),15000);
   p.on('error',e=>no(e.type==='peer-unavailable'?`部屋 ${code} は見つかりませんでした。`:BUSY));const c=p.connect(PRE+code,{reliable:false,serialization:'json'});
   c.on('data',d=>{if(done||!d)return;if(d.full){no('この部屋は満員です。');return}if(!d.k)return;done=true;clearTimeout(t);const r=room(p,false);r.add(c);r.got(c,d);ok(r.room)})})}
 // ---- 部屋の一覧 ----  サーバーがないので、決まった名前の「掲示板」を8枚用意し、部屋主が空いている1枚を使う。
 // オンライン画面を開いている人は、8枚を順番にのぞいて、返事のあった部屋を並べる
 const LIST=PRE+'list-',SLOTS=8,subs=new Set();let mineOpen=null,board=null,taking=false,readers=new Set();
 const tell=c=>{try{if(c.open)c.send({open:mineOpen})}catch(e){}},shut=()=>{for(const c of readers)tell(c);readers.clear();const b=board;board=null;if(b)setTimeout(()=>b.destroy(),250)};
 async function take(){if(taking||board||!mineOpen)return;taking=true;try{for(let i=1;i<=SLOTS&&mineOpen;i++){let p;try{p=await open(LIST+i)}catch(e){if(e&&e.taken)continue;break}
   if(!mineOpen){p.destroy();break}board=p;p.on('error',()=>{});p.on('connection',c=>{c.on('open',()=>{if(board!==p||readers.size>=40){c.close();return}readers.add(c);tell(c)});c.on('close',()=>readers.delete(c));c.on('error',()=>readers.delete(c))});break}}finally{taking=false}}
 setInterval(()=>{if(!mineOpen)return;if(!board){take();return}if(board.disconnected&&!board.destroyed)try{board.reconnect()}catch(e){}for(const c of readers)tell(c)},3000);
 addEventListener('pagehide',()=>{mineOpen=null;for(const c of readers)tell(c)});
 let eye=null,eyeing=false,tried=0,lastL='';const found=new Map(); // found: 掲示板の番号 → {c,at,open}
 const peers=()=>[...found.values()].filter(q=>q.open).map(q=>({peer:q.c.peer,sameTab:false,presence:{open:q.open}})),news=()=>{const j=JSON.stringify(peers());if(j===lastL)return;lastL=j;for(const f of subs)f({peers:peers(),joined:[],updated:[],left:[]})};
 const look=async()=>{if(!(view==='online'&&!NET.room&&!document.hidden)){if(eye){eye.destroy();eye=null;found.clear();tried=0;news()}return}
  if(!eye){if(eyeing)return;eyeing=true;try{eye=await open(rid());eye.on('error',()=>{})}catch(e){}finally{eyeing=false}if(!eye)return}
  if(eye.disconnected&&!eye.destroyed)try{eye.reconnect()}catch(e){}
  const t=Date.now();for(const[i,q]of found)if(t-q.at>(q.open?10000:7000)){try{q.c.close()}catch(e){}found.delete(i)}
  if(t-tried>7500){tried=t;for(let i=1;i<=SLOTS;i++)if(!found.has(i)){const c=eye.connect(LIST+i,{reliable:true,serialization:'json'});if(!c)break;const q={c,at:t,open:null};found.set(i,q);
   c.on('data',d=>{if(found.get(i)!==q)return;q.at=Date.now();q.open=d&&d.open&&typeof d.open==='object'?d.open:null;if(!q.open)found.delete(i);news()});c.on('close',()=>{if(found.get(i)===q){found.delete(i);news()}});c.on('error',()=>{})}}
  news()};setInterval(look,700);
 const presence=o=>{if('open'in o){const j=JSON.stringify(mineOpen);mineOpen=o.open||null;if(!mineOpen)shut();else if(!board)take();else if(JSON.stringify(mineOpen)!==j)for(const c of readers)tell(c)}return Promise.resolve()};
 const api={p2p:true,join,peers,presence,onPeers(f){subs.add(f);return()=>subs.delete(f)}};return api})();
// 招待リンク ?room=1234  開いた人は、番号も名前も入れずに、そのまま部屋に入る(名前は部屋の中で変えられる)
{const link=()=>location.origin+location.pathname+'?room='+NET.code,b=$('copy');b.textContent='招待リンクをコピー';b.onclick=async()=>{try{await navigator.clipboard.writeText(link());b.textContent='コピーしました'}catch(e){prompt('このリンクを送ってください',link())}setTimeout(()=>b.textContent='招待リンクをコピー',1600)};
 // LINEなどに直接送る(スマホなど、送る画面が出せるときだけ)
 if(navigator.share){const s=document.createElement('button');s.id='share';s.className='sun';s.textContent='招待リンクを送る';s.onclick=()=>navigator.share({title:'大乱闘フグぴよブラザーズSP',text:'いっしょに遊ぼう！ このリンクを開くと、部屋に入れます。',url:link()}).catch(()=>{});b.after(s);
  document.head.append(Object.assign(document.createElement('style'),{textContent:'#copy[hidden]+#share{display:none}'}))}
 const c=new URLSearchParams(location.search).get('room'),clean=()=>history.replaceState(null,'',location.pathname);
 if(/^\d{4}$/.test(c||'')){let stop=false;const end=()=>{stop=true};
  // 自分で操作したら、自動で入るのをやめる。音は、最初のクリックで鳴りはじめる
  for(const i of['onBack','mkRoom','joinRoom'])$(i).addEventListener('click',end,true);addEventListener('pointerdown',()=>audio(),{once:true});
  (async()=>{await goOnline();$('cd').value=c;const t0=Date.now();
   while(!stop&&view==='online'&&!NET.room){await joinRoom(c,false);if(NET.room||stop||view!=='online')break;const m=$('onMsg').textContent;
    if(/満員|このブラウザ|版がちがう/.test(m))break;if(Date.now()-t0>9e4){$('onMsg').textContent=`部屋 ${c} に入れませんでした。部屋主がゲームを開いているか確かめて、「入る」を押してください。`;break}
    $('onMsg').textContent=`部屋 ${c} の部屋主を待っています…`;await wait(3000)}
   clean()})()}
 // 部屋主がLINEなどから戻ってきたら、すぐに案内役のサーバーへつなぎ直す
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window.P2P.wake)window.P2P.wake()})}
