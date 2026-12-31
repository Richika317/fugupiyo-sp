'use strict';
// ===== 音 =====  効果音と歓声は ElevenLabs(elevenlabs.io)。読みこむまでと、一部の小さい音は計算で作る
let ac=null,out=null,bus=null,verb=null,bgmG=null,seG=null,NB=null;
// 音量は0〜100。70で標準の大きさ
const volOf=v=>(v/70)**1.5;
function setVol(){if(!ac)return;const t=ac.currentTime;out.gain.setTargetAtTime(cfg.mute?0:.85,t,.02);bgmG.gain.setTargetAtTime(.5*volOf(cfg.vb),t,.02);seG.gain.setTargetAtTime(volOf(cfg.vs),t,.02)}
const hz=m=>440*2**((m-69)/12);
function noiseBuf(c,sec=2){const b=c.createBuffer(1,c.sampleRate*sec,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function hall(c,sec=1.7){const b=c.createBuffer(2,c.sampleRate*sec,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let lp=0;for(let i=0;i<d.length;i++){const e=(1-i/d.length)**2.6;lp+=((Math.random()*2-1)-lp)*.55;d[i]=lp*e}}const v=c.createConvolver();v.buffer=b;return v}
function shaper(c,k){const s=c.createWaveShaper(),n=1024,a=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;a[i]=Math.tanh(x*k)/Math.tanh(k)}s.curve=a;return s}
// 部品: 音程つき / ノイズ
function osc(c,to,type,f0,f1,t,d,v,det=0,a=.003){const o=c.createOscillator(),g=c.createGain();o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(to);o.start(t);o.stop(t+d+.02)}
function hiss(c,to,nb,type,f0,f1,q,t,d,v,a=.002){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(to);s.start(t,Math.random());s.stop(t+d+.02)}
// 楽器
function brass(c,to,m,t,d,v){const f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.Q.value=1.1;f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(3400,t+.07);f.frequency.exponentialRampToValueAtTime(1500,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+Math.max(.04,d-.07));g.gain.linearRampToValueAtTime(.0001,t+d);f.connect(g).connect(to);for(const k of[-9,0,8]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=k;const w=c.createOscillator(),wg=c.createGain();w.frequency.value=5.4;wg.gain.setValueAtTime(0,t);wg.gain.linearRampToValueAtTime(d>.5?9:0,t+Math.min(.5,d));w.connect(wg).connect(o.detune);o.connect(f);o.start(t);o.stop(t+d+.02);w.start(t);w.stop(t+d+.02)}}
const kick=(c,to,nb,t,v=1)=>{osc(c,to,'sine',165,43,t,.28,v);hiss(c,to,nb,'highpass',2500,2500,.7,t,.02,v*.35)};
const snare=(c,to,nb,t,v=1)=>{osc(c,to,'triangle',240,150,t,.13,v*.55);hiss(c,to,nb,'bandpass',2600,1700,.6,t,.19,v*.85)};
const hat=(c,to,nb,t,v,d=.045)=>hiss(c,to,nb,'highpass',8200,8200,.7,t,d,v);
const cym=(c,to,nb,t,v)=>hiss(c,to,nb,'highpass',5200,3600,.6,t,1.6,v);
const tom=(c,to,nb,m,t,v)=>{osc(c,to,'sine',hz(m),hz(m-9),t,.34,v);hiss(c,to,nb,'lowpass',900,300,.7,t,.06,v*.4)};
// ---------- 曲 ----------  キャラ選択は自作。タイトル「飛んだ！？」、終点「戦闘開始！」「Last Horizon」、戦場「最果てのドラゴン」「Messiah」は こんとどぅふぇ https://conte-de-fees.com/
// 対戦3曲目(own)は、ユーザーが Suno で作った曲(2026-12-30)。対戦のたびに、この曲、ステージの新しい曲、ステージの前からの曲、の順に流れる
// [ファイル, ループの始まり, ループの長さ, 再生開始, 音量]
const TRACK={title:['title.dat',62.6,72,0,.75],menu:['bgm-menu.mp3',.15,31.475396825396825,.25,.9],space:['battle.dat',.15,101.64868480725623,.25,.95,[0,1635056]],field:['battle.dat',27.68,84.70569160997732,0,.95,[1635056]],own:['battle3.dat',40,161.62,0,.85],space2:['battle2.dat',12.8,93.7847,0,.95,[0,1725797]],field2:['battle2.dat',30.2,96,0,.8,[1725797]]},TR={};
const loadSong=n=>TR[n]||(TR[n]=fetch(TRACK[n][0]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(TRACK[n][5]?b.slice(...TRACK[n][5]):b)).catch(e=>{delete TR[n];throw e}));
let bgmNow=null,bgmWant=null;
async function bgm(name,vol=1){bgmWant=name;if(!ac)return;if(bgmNow&&bgmNow.name===name){duck(vol);return}if(bgmNow){const o=bgmNow;bgmNow=null;o.g.gain.setTargetAtTime(0,ac.currentTime,.12);o.s.stop(ac.currentTime+.8)}if(!name)return;let b;try{b=await loadSong(name)}catch(e){return}if(bgmWant!==name||bgmNow)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;const k=TRACK[name];s.loopStart=k[1];s.loopEnd=k[1]+k[2];g.gain.value=vol*k[4];s.connect(g).connect(bgmG);s.start(0,k[3]);bgmNow={name,s,g}}
const duck=v=>{if(bgmNow)bgmNow.g.gain.setTargetAtTime(v*TRACK[bgmNow.name][4],ac.currentTime,.1)};
function audio(){if(ac){if(ac.state!=='running'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}return}
 try{ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=cfg.mute?0:.85;const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=6;cp.attack.value=.002;cp.release.value=.14;out.connect(cp).connect(ac.destination);seG=ac.createGain();seG.gain.value=volOf(cfg.vs);seG.connect(out);bus=ac.createGain();bus.gain.value=.8;bus.connect(seG);verb=hall(ac,1.5);const vg=ac.createGain();vg.gain.value=.5;verb.connect(vg).connect(seG);bgmG=ac.createGain();bgmG.gain.value=.5*volOf(cfg.vb);bgmG.connect(out);NB=noiseBuf(ac)}catch(e){ac=null;return}
 loadSe();loadVo();
 if(bgmWant){const n=bgmWant;bgmWant=null;bgm(n)}}
// ---------- 効果音と歓声 ----------  ElevenLabs(elevenlabs.io)で作った音。1つにまとめた se.dat から切り出す: [開始秒, 長さ秒]
const SEP={hit:[.5,.314],ram:[1.5,1],fire:[3.5,.291],ko:[4.5,1.595],pop:[7.5,.48],ucan:[8.5,.443],cnt:[9.5,.792],go:[11.5,1.439],win:[13.5,4.176],ui:[18.5,.288],big:[19.5,.628],
 // 2026-12-30 に作り直した、太い音(作り方は dev/test/mkse.py)
 ram2:[37,.495],ko2:[39,1.448],star:[41,.988],bite:[43,.484],boom:[45,.881],big2:[47,.322],hit2:[49,.274],zak:[51,.348],pop2:[53,.09],ucan2:[55,.702],howl:[59.05,1.55]},CROWD={ko:[21.5,3.48],oh:[25.5,2.194],end:[28.5,6.855]},SB={},CB={};let seP=null,crowdNow=null;
// ブラウザによって始まりが少しずれるので、音が出るところを探してから切り出す
function cutSe(b,[s,d]){const R_=b.sampleRate,x=b.getChannelData(0),e=Math.floor((s+.12)*R_);let i=Math.floor((s-.12)*R_);while(i<e&&Math.abs(x[i])<.015)i++;if(i>=e)i=Math.floor(s*R_);i=Math.max(0,i-40);const n=Math.min(x.length-i,Math.floor((d+.03)*R_)),o=ac.createBuffer(1,n,R_),y=o.getChannelData(0);y.set(x.subarray(i,i+n));const f=Math.floor(.01*R_);for(let k=0;k<f;k++)y[n-1-k]*=k/f;for(let k=0;k<30;k++)y[k]*=k/30;return o}
function loadSe(){if(!seP)seP=fetch('se.dat').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{for(const k in SEP)SB[k]=cutSe(b,SEP[k]);for(const k in CROWD)CB[k]=cutSe(b,CROWD[k])}).catch(()=>{seP=null})}
// 読みこみが終わっていれば鳴らして true。まだのときは、下の計算で作る音がかわりに鳴る
function se(k,v,rate=1,dl=0){const b=SB[k];if(!b)return false;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(seG);s.start(ac.currentTime+dl);return true}
// ---------- 実況の声 ----------  ElevenLabs(elevenlabs.io)の音声(Aki という声)。1つにまとめた vo.dat から切り出す: [開始秒, 長さ秒]
// カウントの3つは、次の数字と重ならないように、0.41秒におさめてある(数字の間は0.43秒)
const VOP={three:[.5,.41],two:[2.5,.41],one:[4.5,.41],go:[6.5,.78],end:[8.5,.81],time:[10.5,.94]},VB={};let voP=null,voNow=null;
function loadVo(){if(!voP)voP=fetch('vo.dat').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{for(const k in VOP)VB[k]=cutSe(b,VOP[k])}).catch(()=>{voP=null})}
function vo(k,v=1.4,rate=1){const b=VB[k];if(!ac||!b||cfg.vo===0||SND.mute||document.hidden)return;const t=ac.currentTime;if(voNow){voNow.g.gain.setTargetAtTime(0,t,.03);voNow.s.stop(t+.25)}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(seG);s.start(t);voNow={s,g}}
// 重なってうるさくならないように、新しい歓声が来たら前のは小さくして消す
function crowd(k,v,dl=0){const b=CB[k];if(!ac||!b||SND.mute||document.hidden)return;const t=ac.currentTime;if(crowdNow){if(k==='oh'&&t<crowdNow.end)return;crowdNow.g.gain.setTargetAtTime(0,t+dl,.15);crowdNow.s.stop(t+dl+1)}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;const sp=R(1.22,1.32);s.playbackRate.value=sp;g.gain.value=v;s.connect(g).connect(seG);s.start(t+dl);crowdNow={s,g,end:t+dl+b.duration/sp*.6}}
// ---------- 効果音 ----------
let live=0,lastS={};const can=(k,gap)=>{const t=ac?ac.currentTime:0;if(!ac||SND.mute||document.hidden||t-(lastS[k]||-9)<gap)return false;lastS[k]=t;return true};
const wet=()=>{const g=ac.createGain();g.connect(bus);const r=ac.createGain();r.gain.value=.5;g.connect(r).connect(verb);setTimeout(()=>{g.disconnect();r.disconnect()},4000);return g};
const SND={mute:false,
 fire(){if(!can('fire',.035))return;const t=ac.currentTime,p=R(.85,1.2);{const q=R(.92,1.12);osc(ac,bus,'sine',330*q,760*q,t,.075,.6,0,.004);osc(ac,bus,'triangle',660*q,1300*q,t,.04,.16);hiss(ac,bus,NB,'bandpass',1500,2600,1.2,t,.03,.22);se('pop2',.5,R(.8,1.05))||se('fire',.22,R(.88,1.16));return} // うんちを撃つ音は「ぽっ」(ユーザーの希望)。下は前の音
  osc(ac,bus,'sawtooth',150*p,72*p,t,.13,.17);osc(ac,bus,'square',95*p,50*p,t+.03,.1,.09);hiss(ac,bus,NB,'bandpass',900*p,300,1,t,.13,.32)},
 dry(){if(!can('dry',.1))return;osc(ac,bus,'triangle',240,150,ac.currentTime,.07,.2)},
 hit(){if(!can('hit',.04))return;const t=ac.currentTime,p=R(.9,1.12);if(se('hit2',1.2,R(.92,1.1))){se('hit',.6,R(.93,1.1));hiss(ac,bus,NB,'bandpass',3300*p,900,.8,t,.08,.3);return}
  if(se('hit',1.6,R(.93,1.1))){hiss(ac,bus,NB,'bandpass',3300*p,900,.8,t,.11,.7);hiss(ac,bus,NB,'highpass',5200,4200,.7,t,.04,.45);osc(ac,bus,'square',420*p,90,t,.06,.14);return} // 「パシッ」という高い音を重ねて、当たったのがわかるように
  const w=wet();osc(ac,w,'sine',190*p,46,t,.24,.75);osc(ac,w,'square',420*p,90,t,.06,.16);hiss(ac,w,NB,'bandpass',3300*p,900,.8,t,.12,.95);hiss(ac,w,NB,'highpass',5200,4200,.7,t,.045,.5)},
 ram(){if(!can('ram',.05)||se('ram2',.92,R(.92,1.08))||se('ram',1.2,R(.95,1.05)))return;const t=ac.currentTime,w=wet();osc(ac,w,'sine',150,30,t,.55,1);osc(ac,w,'triangle',300,60,t,.14,.45);hiss(ac,w,NB,'bandpass',2400,380,.6,t,.3,1);hiss(ac,w,NB,'highpass',4200,2600,.6,t,.08,.75);for(const f of[523,811,1187])osc(ac,w,'triangle',f,f*.985,t,.35,.055)},
 pop(){if(!can('pop',.05))return;if(se('pop2',.45,R(1.05,1.3))){se('pop',.2,R(.93,1.1));return}if(se('pop',.42,R(.93,1.1)))return;const t=ac.currentTime;osc(ac,bus,'sine',260,980,t,.08,.3);hiss(ac,bus,NB,'bandpass',2600,1400,1,t,.07,.35)},
 ucan(){if(!can('uc',.05))return;const t=ac.currentTime,w=wet();const u2=se('ucan2',.75);if(se('ucan',u2?.6:1.15)){[76,83,88].forEach((m,i)=>osc(ac,w,'sawtooth',hz(m),hz(m),t+i*.035,.26,.1));hiss(ac,w,NB,'bandpass',900,6500,1.4,t,.24,.4);return} // 「シャキーン」と上がる音を重ねる
  [76,83,88].forEach((m,i)=>osc(ac,w,'sawtooth',hz(m),hz(m),t+i*.035,.26,.11));hiss(ac,w,NB,'bandpass',900,6500,1.4,t,.24,.55);osc(ac,w,'sine',120,50,t,.2,.5)},
 ko(){if(!can('ko',.08))return;crowd('ko',.9,.18);if(se('ko2',1.35)){se('ko',.7);return}const t=ac.currentTime,w=wet();hiss(ac,w,NB,'bandpass',300,5200,1.2,t,.2,.6,.14);osc(ac,w,'sine',125,24,t+.12,1.3,1);osc(ac,w,'sawtooth',88,26,t+.12,.7,.35);hiss(ac,w,NB,'lowpass',3800,160,.6,t+.12,1.3,1);hiss(ac,w,NB,'highpass',5000,3000,.6,t+.12,.35,.5)},
 zak(){if(!can('zak',.08)||se('zak',.8,R(.94,1.08)))return;const t=ac.currentTime,w=wet();hiss(ac,w,NB,'highpass',2600,5200,.8,t,.05,.55);osc(ac,w,'triangle',900,260,t+.01,.07,.4)}, // 針がささる「ザク」
 bite(){if(!can('bite',.12)||se('bite',.95,R(.94,1.06)))return;const t=ac.currentTime,w=wet();osc(ac,w,'square',240,70,t,.09,.4);hiss(ac,w,NB,'bandpass',1800,600,.8,t,.1,.7)}, // かみつく「ガブッ」
 howl(){if(!can('howl',.3)||se('howl',.7,R(.95,1.06)))return;const t=ac.currentTime,w=wet();osc(ac,w,'triangle',430,560,t,.25,.35,0,.05);osc(ac,w,'triangle',560,400,t+.22,1,.35,0,.05)}, // オオカミの遠ぼえ
 boom(){if(!can('boom',.06)||se('boom',.9,R(.92,1.08)))return;SND.ram()}, // 爆発
 bonk(){if(!can('bonk',.25))return;if(se('ram2',.8,.78)||se('ram',.9,.8))return;const t=ac.currentTime,w=wet();osc(ac,w,'sine',130,40,t,.4,.8);hiss(ac,w,NB,'lowpass',1200,200,.7,t,.15,.6)}, // 画面にぶつかる「ドン」
 star(){if(!can('star',.25))return;crowd('ko',.9,.15);se('star',.75);const t=ac.currentTime,w=wet();osc(ac,w,'sine',2637,2637,t,.6,.2);osc(ac,w,'sine',3951,3951,t+.03,.55,.13);osc(ac,w,'triangle',5274,5274,t+.06,.3,.06);osc(ac,w,'sine',1318,2637,t,.07,.12)}, // 星になる「キラーン」
 oh(){if(!can('oh',1.6))return;crowd('oh',.75,.05)},
 cnt(n){if(!can('cnt',.1))return;if(n&&VB.three&&VB.two&&VB.one)vo(['','one','two','three'][n],1.4);if(se('cnt',1.6))return;const t=ac.currentTime,w=wet();osc(ac,w,'sine',118,52,t,.5,1);hiss(ac,w,NB,'lowpass',1100,240,.7,t,.12,.7);osc(ac,w,'triangle',235,150,t,.12,.3)},
 go(){if(!can('go',.2))return;vo('go',1.5);if(se('go',1.4))return;const t=ac.currentTime,w=wet();for(const m of[50,57,62,66,69])brass(ac,w,m,t,.85,.13);osc(ac,w,'sine',110,34,t,.7,1);hiss(ac,w,NB,'highpass',4200,2600,.6,t,1.3,.5);for(const f of[98,163,247,391])osc(ac,w,'triangle',f,f*.99,t,1.7,.1)},
 win(tu){if(!can('win',1))return;bgm(null);vo(tu?'time':'end',1.5);crowd('end',.9,.1);if(se('win',1.5,1,.25))return;const t=ac.currentTime+.25,w=wet(),L=[[62,0,.16],[62,.17,.1],[62,.28,.1],[69,.4,.3],[67,.72,.14],[69,.87,.14],[74,1.03,1.4]];for(const[m,a,d]of L){brass(ac,w,m,t+a,d,.24);brass(ac,w,m-5,t+a,d,.13);brass(ac,w,m-12,t+a,d,.15)}for(const a of[0,.4,1.03])kick(ac,w,NB,t+a,.8);cym(ac,w,NB,t+1.03,.45);[66,74,78].forEach(m=>brass(ac,w,m,t+1.03,1.4,.11))},
 ui(){if(!can('ui',.03)||se('ui',.4))return;const t=ac.currentTime;osc(ac,bus,'square',880,1320,t,.05,.13);osc(ac,bus,'sine',180,90,t,.09,.4)},
 pick(){if(!can('pick',.03))return;const t=ac.currentTime;osc(ac,bus,'triangle',620,1240,t,.07,.3)},
 place(){if(!can('place',.05))return;const t=ac.currentTime,w=wet();osc(ac,w,'sine',210,60,t,.2,.8);hiss(ac,w,NB,'bandpass',2400,900,.8,t,.07,.5);osc(ac,w,'triangle',1320,1320,t+.02,.22,.12)},
 hov(){if(!can('hov',.045))return;osc(ac,bus,'triangle',1500,1250,ac.currentTime,.03,.13)},
 big(){if(!can('big',.2)||se('big2',.75)||se('big',1.8))return;const t=ac.currentTime,w=wet();osc(ac,w,'sine',140,38,t,.5,1);hiss(ac,w,NB,'bandpass',2600,500,.7,t,.25,.8);for(const m of[50,57,62])brass(ac,w,m,t,.4,.14)}};
