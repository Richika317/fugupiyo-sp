'use strict';
// ===== キャラ・ステージ・物理・CPU =====  座標は y が下向き、1フレーム = 1/60秒
// 元ネタの動画から測った値: 重力 約0.2、反動 約7(遊びやすさのため9に強化)、体当たりで両者が約11で飛ぶ、空中の減速ほぼなし
const rad=f=>RAD*f.sz;
// カメラが見せるのは、場外の線(B)より内がわ CAM だけ(左右、上、下)。だから、やられるのはいつも画面の外(スマブラと同じ。赤い枠は出さない)
const CAM=[150,120,100],STARP=.8,BITEK=.45,ROLLD=4.5,ROLLK=.2,ALTV=.55,CRABV=.34,HUNT=600,CLING=120; // CLING: さるが、台の横や裏につかまっていられる時間(上に乗るともどる)
const DUCKT=720; // アヒル: 子アヒルは、へってから12秒ごとに1匹もどる(ユーザーの希望)
const BOMB={n:30,m:4},isBomb=p=>p.r===46&&!!(W.fs[p.o]&&W.fs[p.o].i===p.o?W.fs[p.o]:W.fs.find(f=>f.i===p.o))?.s.bomb; // マンボウの道づれうんち
const WPR=56,isWolf=p=>p.r===WPR&&!!W.fs.find(f=>f.i===p.o)?.s.wolf; // オオカミが遠ぼえでよぶ、巨大うんち
const HOLDM=[.3,1.45],REVD=36,REVH=250,REVW=120,DANGO=180,TBT=180,MINI=[50,8],FART={every:180,life:150,r:130},RVT=48,BIGT=1800,NAP=180,G0=.155,KICK=9,SHOT=8,BASE_KNOCK=10.5,RAD=27,MAXV=24;
const R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sg=Math.sign;
// 能力  wt:重さ kick:反動 up:上への反動 ram:体当たり def:うんち耐性 gr:落下 fr:すべり rec:空中ブレーキ thorn:トゲ
//       gm:ためられる数 rg:地上でたまる速さ air:空中でたまる速さ cd:連射間隔
// うんち sh:速さ pw:威力 pr:大きさ cnt:同時に出る数 way:広がり bnc:はねる回数
//       cost:使う数 back:前後 split:分裂 wave:波 acc:加速 zap:しびれ drain:奪う pull:引き寄せ lift:打ち上げ prc:弾を消して進む boom:爆発 orb:護衛 ghost:板を通る
//       rnd:気まぐれ last:最後の1発 chg:満タンほど強い rage:％が高いほど強い spout:上にも1発 twin:2列 echo:もう1発 ucd:ウンキャン短縮 stn:動けない時間
//       bolt:頭上から落とす(ふっとびは2割) quake:着地で地震 bouncy:はねる butt:ずつき root:地面で飛びにくい
//       duck:子アヒル bury:うめる cheese:目印 rush:体当たりで加速 hold:長押し all:満タンで全部 armor:よろい ink:スミ feather:羽 dust:砂けむり
//       ice:こおり puff:ためると大きい tongue:ベロ juggle:はずむ roll:ころがる nut:木の実 shell:こうら shock:ウンキャンで衝撃波 neck:首 bat:打ち返す
//       snow:速いと大きい bomb:道づれ powder:逆向きの粉 stick:くっつく mikan:みかん nap:動かないと強い
//       nk:うんちは％だけ(ふっとばさない)
//       combo:連続で強化 refl:はじき返し rdef:体当たり耐性 alt:交互 dna:交差 wall:壁 drop2:真下にも burst:連射 turn:急カーブ
//       hi:高所で強い gulp:当てられると回復 clear:透明 still:静止で強い near:近いほど強い lose:相手の弾を消す rlift:体当たりで打ち上げ
//       dango:3秒とどまって、6方向に散らばる
//       (2027-01-01 の13匹) reap:相手の％が高いほど強い wolf:3回当てると巨大うんち sick:撃つと前を切る kickp:自分のうんちをける coral:サンゴ tuna:動くほどたまる tusk:地面で1発ふんばる
//       saw:足場のふちを走る deep:下にいるほど強い punch:短くて強い、2回目あり top:上からのうんちが効かない tail:しっぽ plain:状態異常が効かない sz0:はじめからの大きさ rain:上に撃つと矢の雨 spiral:うずまき eatg:体当たりのたびに大きく gulpg:前からのうんちを食べて大きく
//       hom:追尾 boo:ブーメラン mine:機雷 grow:大きくなる pg:重力 ray:一直線
const mk=(n,t,d,o)=>({n,t,d,wt:1,kick:1,up:1,sh:1,pw:1,ram:1,gm:5,rg:1,air:1,pd:1,rd:1,pk:1,cd:14,gr:1,fr:.97,pr:30,def:1,thorn:0,bnc:0,rec:1,cnt:1,way:0,hom:0,boo:0,mine:0,grow:0,cost:1,back:0,split:0,wave:0,acc:0,zap:1,stn:1,drain:0,pull:0,lift:0,prc:0,boom:0,rnd:0,last:0,chg:0,rage:0,orb:0,ucd:1,ghost:0,spout:0,combo:0,refl:0,bolt:0,quake:0,bouncy:0,butt:1,root:1,rdef:1,alt:0,dna:0,wall:0,drop2:0,burst:0,turn:0,hi:0,gulp:0,clear:0,still:0,near:0,lose:0,rlift:0,nk:0,duck:0,bury:0,cheese:0,rush:0,hold:0,all:0,armor:0,ink:0,feather:0,dust:0,side:1,hop:0,heal:0,mini:0,clock:0,rsz:0,dice:0,magic:0,pong:0,drl:0,thru:0,fwd:0,shotg:0,dango:0,cling:0,glide:0,hunt:0,bite:0,rdrop:0,rback:0,fan:0,memo:0,chick:0,fall:0,roll2:0,ndl:0,fart:0,down:0,puff:0,tongue:0,juggle:0,roll:0,nut:0,shell:0,shock:0,neck:0,bat:0,snow:0,bomb:0,big:0,powder:0,stick:0,mikan:0,nap:0,twin:0,echo:0,pg:.012,ray:0,reap:0,wolf:0,sick:0,kickp:0,coral:0,tuna:0,tusk:0,saw:0,deep:0,punch:0,top:0,tail:0,plain:0,sz0:0,rain:0,spiral:0,eatg:0,gulpg:0,...o});
const CH=[
 mk('ひよこ','ばんのう','クセがなく、地上でも空中でもほどよくたまる',{pw:1.082,wt:0.77,rg:2.952,air:1.625,kick:1.279,ram:0.935,gm:9,pd:1.102,rd:1.006}),
 mk('ふぐ','うんち機雷','うんちがその場に浮いて残る。体当たりされるとトゲで返す',{pw:0.888,mine:1,sh:1.1,thorn:1,wt:0.92,rg:0.78,air:0.832,kick:1.077,gm:6,ram:1.04,pd:1.051,rd:1.051}),
 mk('アヒル','子アヒル','子アヒルが3匹、うんちの身代わりになる。へっても、12秒ごとに1匹もどる',{pw:0.7,kick:1.031,wt:0.97,rg:0.665,air:1.464,duck:1,ram:0.921,pd:0.851,rd:0.871}),
 mk('うずら','ヒナのむれ','3方向に飛ばす。当てるたびに、ヒナが1羽ふえる(3羽まで)。ヒナもいっしょに、％だけ入る小さいうんちを撃つ',{chick:1,cnt:3,way:.3,pw:0.734,pr:21,rg:1.3,air:0.715,wt:0.82,kick:1.023,ram:0.867,gm:5,pd:0.854,rd:0.96}),
 mk('ペンギン','はらすべり','横への移動がとても速い。空中では、うんちがたまるのが遅い',{pw:0.95,wt:1.07,fr:.985,kick:1.45,ram:1.15,rg:1.2,air:0.4,side:2,gm:5,pd:0.832,rd:0.811}),
 mk('ハムスター','ほおぶくろ','8個までためられる。ためるほど体が大きく、体当たりも強くなる',{gm:8,pr:23,pw:0.505,sh:1.15,cd:9,rg:1.617,wt:0.81,puff:1,air:0.889,kick:1.17,ram:0.91,pd:1.144,rd:1.123}),
 mk('ぶた','どでかうんち','巨大でおそいうんち。％はあまり入らないが、当たるとよくふっとぶ。たまるのは遅い',{pr:46,sh:.68,pw:1.116,wt:1.17,kick:0.916,rg:0.825,air:0.453,cd:20,ram:1.12,gm:4,pk:1.25,pd:0.7,rd:1.018}),
 mk('ねこ','ブーメラン','うんちが戻ってくる。受け止めるとゲージが少したまる',{boo:1,sh:1.35,pw:0.83,rec:.993,wt:0.99,air:0.716,rg:1.4,kick:1.337,ram:0.921,gm:4,pd:0.988,rd:0.988}),
 mk('カエル','ベロ','近くに来たうんちを、ベロで食べる。次に撃つとき、いっしょに撃ち返す',{up:1.28,pw:0.754,rg:2.599,air:1.056,wt:0.75,tongue:1,kick:1.12,ram:0.95,gm:7}),
 mk('アザラシ','ボール遊び','体当たりした相手が、しばらくボールのようにはずみ続ける',{ram:1.164,pw:1.012,sh:.9,wt:1.14,juggle:1,rg:0.694,air:0.694,kick:0.7,pd:1.012,rd:1.012}),
 mk('パンダ','ころがる砲弾','重いうんちが山なりに落ちて、地面をゴロゴロころがる',{pg:.13,pw:1.327,sh:1.05,cd:24,wt:1.14,kick:0.7,rg:0.739,air:0.407,pr:33,roll:1,ram:1.163,pd:1.012,rd:1.012}),
 mk('フクロウ','追いかけうんち','うんちが相手をゆっくり追いかける。落下もゆっくり',{hom:.016,sh:.75,pw:0.825,gr:.82,rg:0.632,air:1.39,wt:0.92,kick:0.997,ram:0.956}),
 mk('ひつじ','ふくらむうんち','飛ぶほど大きく強くなる。近いと弱い。もこもこで飛びにくい',{pw:1.036,wt:1.12,grow:1,sh:.85,def:.86,rg:0.988,air:0.543,ram:1.14,kick:0.9,gm:4,pd:1,rd:1}),
 mk('たぬき','はねるうんち','うんちが地面で3回はねて進む',{pw:1.06,bnc:3,sh:1.1,wt:1.00,rg:1.15,air:0.579,kick:0.949,ram:0.949,pd:1.036,rd:1.036}),
 mk('コウモリ','ビームうんち','一直線にものすごく速い。威力は低い。軽い空中型',{ray:1,sh:2.7,pw:0.967,pr:17,pg:0,cd:11,air:2.558,rg:0.853,wt:0.73,kick:1.45,ram:0.935,gm:7,pd:0.984,rd:0.984}),
 mk('うさぎ','大ジャンプ','上にとても高く飛べる。コロコロうんちは、％は入るが、相手は飛ばない。地上ならすぐ満タンになる',{up:1.14,rg:2.239,air:0.942,cd:12,pw:0.8,pr:21,wt:0.95,kick:1.348,gm:6,ram:0.969,nk:1,pd:1.418,rd:1.071}),
 mk('いぬ','うめうんち','地面に落ちたうんちをうめる。相手がふむとドカン（4個まで）',{wt:1.06,kick:1.2,ram:0.989,rg:0.894,air:0.492,pw:0.7,bury:1,pd:0.986,rd:0.986}),
 mk('くま','満タンパワー','満タンのときに撃つと、とても大きくて強いうんちが出る。たまっていないと弱い',{pw:0.752,chg:1,wt:1.19,kick:0.92,rg:1.017,air:0.56,ram:1.124,gm:4,pd:1.022,rd:1.022}),
 mk('きつね','さいごの一発','最後の1個のうんちだけ、とても巨大で威力も2倍。相手を追いかける',{pw:0.936,last:1,wt:1.01,rg:0.754,air:0.416,kick:1.281,ram:0.962,gm:5,pd:0.958,rd:0.958}),
 mk('ライオン','逆境とかみつき','自分の％が高いほど強くなる。10秒に1回、体当たりでかみつき、相手だけを弱く飛ばす',{bite:1,pw:1.09,rage:1,wt:1.17,rg:0.5,air:0.275,kick:1.221,ram:1.199,gm:3,pd:0.8,rd:0.8}),
 mk('トラ','前後うんちと追いうち','前と後ろに飛ばす。10秒に1回、体当たりで飛ばした相手を追いかけて、もう1回体当たり(その間は無敵)',{wt:1.18,back:1,pw:1.045,rg:0.62,air:0.341,kick:1.17,ram:1.115,gm:3,pd:0.78,rd:0.78,hunt:1}),
 mk('コアラ','くっつきうんち','うんちが相手の体にくっつく。3つくっつくと、大ばくはつしてふっとばす',{pw:0.863,rec:.98,kick:0.757,wt:1.02,stick:1,rg:1.411,air:0.777,ram:1.046,pd:1.35,rd:1.2,gm:6}),
 mk('さる','きまぐれうんち','うんちの大きさも威力も、出すまでわからない。ステージにピタッと止まり、横や裏にも2秒つかまれる',{pw:0.845,wt:1.03,rnd:1,cling:1,rg:1.1,air:0.6,kick:0.97,ram:0.97,pd:0.752,rd:0.79}),
 mk('ゾウ','はなで打ち上げ','当てると真上に打ち上げる。重くて反動は弱い',{pw:1.083,lift:1,wt:1.33,kick:0.7,pr:34,rg:0.828,air:0.456,ram:1.196,gm:3,pd:1.085,rd:1.085}),
 mk('うし','とっしんうんち','ほかのうんちを消しながら進む。撃って突進してから0.5秒は、うんちをくらっても無敵',{pw:1,prc:1,ram:1.1,wt:1.23,rg:0.671,pr:35,air:0.37,kick:0.7,gm:3,pd:0.931,rd:0.931}),
 mk('ハリネズミ','上下うんち','上に6つ、下に6つ、いっぺんに飛ばす。真横には飛ばないので、横が弱点。たまるのは遅い',{wt:0.90,cnt:12,ud:1,pw:0.47,pr:18,rg:0.88,air:0.47,thorn:1,kick:0.852,gm:9,ram:0.97,pd:0.973,rd:0.973}),
 mk('ねずみ','チーズ','当てた相手にチーズがつく。3秒のあいだ、うんちが全部そこへ曲がっていく',{kick:1.45,wt:0.73,pr:17,pw:.46,cd:7,rg:1.7,air:.94,cheese:1,ram:0.897,gm:5,pd:.72,rd:0.984}),
 mk('リス','うんちドリル','うんちが地面にうまる(4個まで)。ふむとドリルになって爆発。落ちるときは、横へすべって飛ぶ',{glide:1,cd:4,gm:7,pw:0.482,pr:16,sh:1.35,rg:2.022,air:1.112,wt:0.86,nut:1,kick:1.227,ram:0.896,pd:1.03,rd:1.03}),
 mk('カピバラ','うんちのせ','うんちを当てるたび、頭にうんちがのる。3つで、巨大うんちが相手を追いかけて落ちる',{root:.72,wt:1.11,pw:1.016,kick:0.7,mikan:1,rg:0.913,air:0.503,ram:1.118,gm:4,pd:1.016,rd:1.016}),
 mk('アライグマ','うんちどろぼう','当てると相手のうんちを1個うばう',{drain:1,pw:0.843,wt:1.01,rg:1.311,air:0.722,kick:0.973,ram:0.944,gm:5}),
 mk('ナマケモノ','ためこみ','次を撃つまでの時間が長いほど、うんちが大きく、強くふっとばす。3秒で最大(大きさ1.5倍、ふっとび2倍)',{wt:1.00,gr:.68,sh:.5,pw:1.205,cd:20,rg:1.2,nap:1,air:0.66,kick:.7,ram:1.052,gm:5,pd:1.042,rd:1.042}),
 mk('モグラ','かんつううんち','うんちが、相手にも、ほかのうんちにも、地面にも止められずに飛んでいく',{thru:1,wt:0.81,ghost:1,sh:.95,pw:0.841,rg:1.739,air:0.958,kick:1.042,ram:0.883,gm:6,pd:0.916,rd:0.916}),
 mk('カメ','こうらにこもる','少しのあいだ撃たないと、こうらに入る。ぶつかった相手をはね返す',{pw:0.75,def:.76,stn:.55,wt:0.95,kick:0.742,rg:0.8,shell:1,air:0.879,ram:0.939,pd:1.02,rd:1.02}),
 mk('ワニ','デスロール','せまい範囲に5つ飛ばす。体当たりで、かみついて回り、5回続けてダメージ。ふっとびは弱い',{roll2:1,wt:1.21,cnt:5,way:.13,pw:0.412,pr:17,rg:0.51,air:0.51,cd:20,kick:0.77,ram:1.205,pd:0.931,rd:0.873}),
 mk('きょうりゅう','ばくはつうんち','地面か相手に当たると大爆発。広い範囲の相手をまとめて攻撃する',{pw:1,boom:1,cd:20,rg:0.707,air:0.388,wt:1.34,sh:.9,kick:0.7,ram:1.1,pd:0.986,rd:0.986}),
 mk('クジラ','しおふき','頭からもふき上げる。上で分かれて、ふつうのうんち3こと、ダメージだけの小さいうんち7こがふる',{spout:1,wt:1.36,kick:0.7,pw:1.072,rg:.24,air:.32,ram:1.179,gm:4,pd:.7,rd:.75}),
 mk('サメ','かそくうんち','うんちがはじめはとても遅く、20秒でものすごく速くなる。ミスするともどる',{pw:1,wt:1.24,acc:1,sh:1,ram:1.1,rg:0.434,air:0.434,kick:1.12,gm:3}),
 mk('タコ','ひきよせ','当てた相手を自分のほうへ引っぱる。そのあいだに体当たりすると、1.3倍ふっとぶ',{pw:1.037,pull:1,wt:1.03,rg:1.03,air:1.03,kick:1.059,ram:1.028,gm:5,pd:1.01,rd:1.01}),
 mk('クラゲ','ビリビリ','当てると長くしびれさせる。落下はゆっくり',{zap:1.7,pw:0.928,gr:.78,air:2.169,rg:1.447,wt:0.89,kick:0.9,ram:0.95,gm:9}),
 mk('カニ','はさみうち','2列ならべて飛ばす。横に撃つと速くて弱い。たてに撃つと、とてもおそいが、少し大きくて強い',{twin:1,pw:0.702,pr:22,rg:0.996,wt:0.89,air:1.244,kick:1.07,ram:0.907,gm:6}),
 mk('てんとうむし','まわる護衛','うんちが自分のまわりを回って守る。2個まで。1個につき、2回当たると消える',{orb:1,pr:24,pw:0.831,wt:0.70,air:2.6,rg:1.182,kick:1.163,gm:7,ram:0.95,pd:1.12,rd:1.12}),
 mk('ハチ','さすうんち','小さくて速いうんちが、相手を追いかける',{hom:.03,sh:1.25,pr:15,pw:.92,air:2.579,rg:1.173,wt:0.70,kick:1.45,ram:0.942,gm:7,pd:.9,rd:1.028}),
 mk('オウム','おうむがえし','撃った向きを3回前までおぼえている。撃つと、2回前と3回前の向きにも、いっしょに1こずつ出る',{memo:1,pw:0.65,air:1.05,rg:0.48,wt:0.88,kick:1.095,ram:0.929,gm:4,pd:0.75}),
 mk('フラミンゴ','くねくねうんち','波のように曲がるうんち。ボタンを1秒長押ししてから出すと、2つが交差しながら飛ぶ',{hold:2,pw:1.061,wave:1,sh:.9,wt:0.97,air:1.541,rg:0.7,kick:0.99,ram:0.99,gm:5,pd:1.04,rd:1.04}),
 mk('シカ','しょうげき波','ウンキャンすると、まわりの相手をふっとばす。3.5秒に1回使える',{pw:1,ucd:.5,wt:1.13,kick:1.12,shock:1,rg:0.797,air:0.439,ram:1.1,gm:4,pd:0.98,rd:0.98}),
 mk('キリン','のびる首','飛ぶ方に首がのびて、強烈な頭突きをする。のびている間は、ぶつかっても自分は飛ばされない',{pg:.09,sh:1.45,pw:1.02,wt:1.25,cd:18,neck:1,rg:0.4,air:0.35,kick:0.91,gm:3,ram:1.12,pd:0.6,rd:0.5}),
 mk('ラッコ','貝わりうんち','飛んでいる途中で、3つに分かれる',{wt:1.08,split:1,pw:0.81,rg:0.84,air:0.915,kick:0.973,ram:0.973,gm:5}),
 mk('ドラゴン','ほのおのビーム','太くて速い一直線の弾。1回に2個使う',{ray:1,sh:1.9,pw:1.36,pr:27,pg:0,cost:2,rg:0.397,air:0.873,cd:22,wt:1.33,kick:0.9,ram:1.166,pd:0.995,rd:0.995,gm:4}),
 mk('カンガルー','れんぞくパンチ','続けて当てるほど強くなる（攻撃を受けるとリセット）。下に飛ばすときは、ふっとばしが1.5倍',{wt:1.12,combo:1,down:1,pw:1,ram:1.1,up:1.1,rg:0.751,air:0.413,kick:1.12,gm:4,pd:0.941,rd:0.941}),
 mk('カバ','はじき返し','うんちが満タンになった瞬間から0.3秒だけ、当たったうんちを全部はじき返す',{pw:1.018,refl:1,wt:1.27,kick:0.7,rg:0.599,air:0.599,ram:1.12,gm:3,pd:1,rd:1}),
 mk('ゴリラ','ためうんち','ボタンを長押しするほど、うんちが大きく強くなる。はなすと出る。最大だと、ほかのうんちに消されない',{pw:1.343,sh:1.45,cd:36,wt:1.16,rg:0.71,air:0.39,kick:0.831,gm:4,hold:1,ram:1.144,pd:1.1,rd:1.1}),
 mk('イノシシ','大ばくそう','体当たりを当てるたびに速くなる。3回当てると、次の1回が大ばくそう',{kick:0.9,up:.76,ram:1.1,rg:0.993,wt:1.13,pw:1,rush:1,air:0.546,pd:0.99,rd:0.99}),
 mk('ラクダ','ぜんぶ発射','地上でうんちがすごく速くたまる。10個たまると、全部まとめて出る',{pw:1.036,gm:9,rg:1.586,air:0.488,wt:1.22,all:1,kick:0.923,ram:1.129,pd:1.003,rd:1.003}),
 mk('シマウマ','しろくろ交互','白と黒が交互に出る。白は5つの散弾で、弱くてあまり飛ばない。黒は大きくておそいが、強くてよくふっとぶ',{pw:1,wt:1.19,alt:1,rg:0.64,air:0.352,kick:1.12,ram:1.1,gm:4,pd:0.86,rd:0.92}),
 mk('ヤギ','打ち返し','うんちに向かって飛ぶと、頭突きで打ち返す。飛び出してから0.3秒以内だけ',{butt:.5,ram:1.1,wt:1.11,pw:1,bat:1,rg:0.688,air:0.378,kick:0.9,gm:3,pd:1.08,rd:1.08}),
 mk('サイ','よろい','よろいで、受ける攻撃が2割弱くなる。自分の％が50をこえると、はがれる',{pw:1.055,rdef:1,wt:1.28,kick:0.7,rg:0.864,armor:1,air:0.475,ram:1.161,gm:3,pd:1.069,rd:1.069}),
 mk('カモノハシ','らせんうんち','2つのうんちが、交差しながら進む',{wt:0.94,cnt:2,dna:1,pw:0.846,pr:23,rg:0.817,air:0.869,kick:1.022,ram:1.022,gm:4,pd:1.018,rd:1.018}),
 mk('ビーバー','うんちの壁','たてに3つならんだ壁を飛ばす。ゆっくり進む',{wt:1.06,wall:1,sh:0.88,pw:0.731,pr:21,rg:0.588,air:0.51,kick:1.006,ram:0.926,gm:5}),
 mk('スカンク','おなら','3秒ごとにおならをする。おならの中にいる相手は、どんどん％がたまる。うんちは、当てると長くしびれる',{wt:0.97,grow:1,sh:0.78,zap:1.35,pw:0.954,rg:0.966,fart:1,air:0.531,kick:0.948,ram:0.948,pd:1.018,rd:1.018}),
 mk('アルマジロ','雪だるま','速くころがるほど、体が大きく、体当たりが強くなる',{pw:0.894,wt:1.00,fr:.99,stn:.8,ram:1.184,rg:1.559,air:0.858,snow:1,kick:0.722,gm:7,pd:1.04,rd:1.04}),
 mk('ヤマアラシ','はりとばし','速い針を3本飛ばす。針は体当たりでもささり、5秒の間、1本ごとに相手が受けるダメージが1割ふえる(3本まで)',{ndl:1,wt:1.05,cnt:3,way:.13,ray:1,sh:2.2,pw:0.442,pr:14,pg:0,rg:0.975,air:0.536,thorn:1,kick:0.803,gm:7,ram:1.126,pd:1.02,rd:1.02}),
 mk('ハクチョウ','ふわふわの羽','撃つと羽が落ちる。さわった相手は体が軽くなり、ふわふわ浮いて、遠くへふっとぶ',{pw:0.722,gr:.74,air:1.543,rg:0.701,up:1.08,wt:1.03,feather:1,kick:0.937,ram:0.937,gm:5,pd:1,rd:1}),
 mk('ニワトリ','たまごポロリ','撃つたびに、真下にもたまごうんちを落とす。1こか、ときどき2こや3こ',{wt:0.96,drop2:1,pw:0.94,rg:1.165,air:0.642,kick:0.99,gm:6,ram:1.05,pd:1.03,rd:1.03}),
 mk('クジャク','はねひろげ','おうぎ形に、小さいうんちを広げる。撃つたびに3、4、5…9こまでふえて、また3こにもどる',{wt:1.00,cnt:5,way:.32,pw:0.659,pr:14,rg:0.908,air:0.499,kick:0.98,ram:0.955,gm:5,pd:0.984,rd:0.984,fan:1}),
 mk('ダチョウ','砂けむり','地面を速くすべると、砂けむりの壁が残る。相手のうんちを止める',{pw:1,kick:1.12,fr:.984,rg:0.911,air:0.482,wt:1.14,dust:1,ram:1.1,gm:4}),
 mk('キツツキ','3れんしゃ','1回で3発を、続けて同じ向きに撃つ',{wt:0.80,burst:2,pw:0.608,pr:19,sh:1.3,rg:0.636,air:1.397,cd:18,kick:1.411,ram:0.941,gm:6,pd:0.99,rd:0.99}),
 mk('スズメ','すずめのむれ','小さいうんちを4つ、大きく広げる。とちゅうから重くなって、下に落ちる。体はとても軽い',{fall:1,cnt:4,way:.5,pw:0.864,pr:15,kick:1.45,wt:0.74,air:2.402,rg:1.092,ram:0.921,gm:6,pd:0.9,rd:0.95}),
 mk('ツバメ','つばめがえし','飛んでいる途中で、相手の方へ急に曲がる',{turn:1,sh:1.2,kick:1.34,wt:0.73,pw:0.781,rg:0.819,air:1.802,ram:0.931}),
 mk('ワシ','きゅうこうか','相手より高い所から撃つほど強くなる',{pw:0.91,wt:1.00,hi:1,air:1.2,rg:0.546,kick:1.252,ram:0.892,gm:5,pd:0.991,rd:0.991}),
 mk('ペリカン','まるのみ','うんちを当てられると、自分のゲージが増える',{pw:0.91,gulp:1.5,def:.92,wt:1.02,rg:0.54,air:1.184,kick:0.945,ram:0.945,pd:0.987,rd:0.987}),
 mk('カメレオン','見えないうんち','うんちがまったく見えない。自分にも見えない。ステージの横や裏に2秒はりつき、その間は体もすける',{cling:2,pw:0.993,wt:0.83,clear:1,sh:1.05,rg:2.497,air:1.373,kick:1.17,ram:0.95,gm:7,pd:1.05,rd:1.05}),
 mk('ヘビ','にょろにょろ追尾','くねくね曲がりながら、相手を追いかける',{wt:0.97,wave:1,hom:.024,sh:.9,pw:0.828,rg:1.613,air:0.888,kick:1.078,gm:6,ram:1.014,pd:1.016,rd:1.016}),
 mk('イカ','スミ','当てると、相手の画面にスミがつく。ついているあいだ、うんちをくらうたびにふえていく',{kick:1.24,air:1.278,rg:0.73,pw:0.7,wt:0.92,ink:1,ram:0.912,pd:0.982,rd:0.982}),
 mk('エビ','ぴょんぴょん体当たり','地面でよくはねる。はねたあと1秒以内に体当たりすると、相手が1.4倍ふっとぶ',{wt:0.75,bouncy:.62,hop:1,pw:1.019,rg:2.076,air:2.076,kick:1.228,ram:0.95,gm:9,pd:1.02,rd:1.02}),
 mk('ヒトデ','スターリターン','5方向に飛ばす。下の左右2つは、ふつうのうんち。ほかの3つは、もどってきて、％だけたまる',{wt:0.86,nk:1,cnt:5,way:1.2566,boo:1,sh:1.15,pw:0.304,pr:18,rg:0.5,air:0.55,pd:1.15,rd:1.35}),
 mk('マンボウ','道づれ','場外に出ると、巨大うんちを30こばらまく。何でもつきぬけて、ゆっくり進む。当たると、ものすごく飛ぶ',{pw:1.418,wt:1.25,gr:.82,cd:20,sh:.9,bomb:1,rg:0.415,air:0.415,kick:0.7,gm:3,ram:1.113,pd:0.911,rd:0.911}),
 mk('クリオネ','ぱっくり','近くで当てるほど強い。遠くまで飛ぶと、とても弱くなる',{near:1,wt:0.70,pw:1.24,air:2.6,rg:2.262,kick:0.9,ram:0.95,gm:10}),
 mk('カタツムリ','ねばねば','当てると、相手のうんちを2個けす。動きはにぶい',{pw:0.997,lose:2,kick:0.9,sh:.85,def:.92,wt:0.70,rg:2.959,air:1.63,ram:0.95,gm:7}),
 mk('カブトムシ','つのなげ','うんちで相手を引きよせる。体当たりで真上に投げ飛ばし、相手より先に動ける',{pull:1,rlift:1,ram:1.115,wt:0.70,pw:0.54,rg:0.686,air:1.511,kick:0.983,gm:4,pd:1.014,rd:1.014}),
 mk('チョウ','まどわしの粉','撃つと粉が残る。さわった相手は、しばらく逆の向きに撃ってしまう',{pw:1.02,pg:-.055,air:2.496,rg:1.135,gr:.8,wt:0.70,powder:1,kick:1.45,ram:0.912,gm:7,pd:1.008,rd:1.008}),
 mk('ユニコーン','天からうんち','撃つたびに、相手の頭の上からも1つ落ちてくる（当たっても少ししか飛ばない）',{wt:1.21,bolt:1,pw:0.745,rg:.8,air:.8,cd:18,gm:3,kick:1.12,ram:0.9,pd:0.95,rd:0.95}),
 mk('ナマズ','じしん','勢いよく着地すると地震がおきて、地面にいる相手を全員、遠くにいてもふっとばす',{quake:1,wt:1.03,up:1.08,pw:0.942,rg:1.076,air:1.076,kick:0.78,ram:1.076,gm:6,pd:1.051,rd:1.051}),
 mk('ウーパー','さいせい','うんちを撃ってから3秒、次を撃たずにいると、％が8回復する',{heal:8,wt:0.81,pw:1.125,air:2.6,rg:2.166,kick:0.9,ram:0.95,gm:9,pd:1.022,rd:1.022}),
 mk('マンモス','どんどん成長','30秒で、体が3倍、重さが2倍になる。最大だと、うんちでは2割しかふっとばない。ミスするともどる',{big:1,ram:0.95,wt:1.34,pw:1,rg:0.38,air:0.21,gm:4,kick:0.71,pd:0.6,rd:0.6}),
 mk('アリ','子分アリ','小さい子分が2匹ついてきて、自分と同じ向きに小さいうんちを撃つ',{mini:1,wt:0.70,pw:1.0,pr:26,kick:1.279,rg:2.55,air:1.624,gm:10,ram:0.935,pd:0.915,rd:0.915}),
 mk('カッコウ','時計ばくだん','当てると、時計つきのうんちがくっつく。3秒で大ばくはつ。ぶつかると、ほかの人にうつる',{clock:1,wt:0.81,pw:0.713,air:2.235,rg:1.018,kick:1.45,ram:0.95,gm:6,pd:1.1,rd:1.1}),
 mk('ツチノコ','へんしん','うんちを撃つたびに、体の大きさが半分から2倍まで、ランダムで変わる。大きいほど重く、体当たりも強い',{rsz:1,wt:0.95,pw:0.757,ram:1.051,rg:1.348,air:0.743,kick:1.001,gm:4,pd:1.016,rd:1.016}),
 mk('サイコロムシ','サイコロ','撃つたびにサイコロをふる。1から6の、出た数だけうんちが飛ぶ',{dice:1,wt:0.70,pw:.75,pr:21,cd:18,rg:3,air:1.65,kick:1.3,ram:0.95,gm:9}),
 mk('マジシャン','きえるうんち','うんちが飛んでいる途中でパッと消えて、相手の後ろから出てくる',{magic:1,wt:1.12,pw:1.03,cd:18,air:0.36,rg:0.654,kick:0.9,ram:1.133,gm:3,pd:0.924,rd:0.924}),
 mk('ピンポンガエル','ピンポンうんち','うんちが画面のはしや足場で、8回までピンポン玉のようにはね返る',{pong:1,bnc:8,pg:0,sh:1.2,wt:0.75,pw:0.727,pr:24,cd:18,rg:1.702,air:0.937,kick:1.131,ram:0.95,pd:1.01,rd:1.01}),
 mk('イッカク','ドリルうんち','うんちがドリルになって、当たった相手をおしながら5回連続で当たる。5回目でふっとばす',{drl:1,wt:1.26,pw:1.054,cd:20,rg:0.366,sh:1.1,air:0.43,kick:0.9,gm:2,ram:1.159}),
 mk('チーター','まえうんち','うんちが後ろではなく、自分が飛ぶのと同じ前の方に出る。左右どちらのクリックでも、カーソルの方へ飛ぶ',{fwd:1,wt:1.11,pw:1.09,sh:1.75,kick:1.45,ram:1.199,pr:26,rg:0.55,air:0.3,gm:3,pd:0.75,rd:0.75}),
 mk('ハト','げりショット','ゆるいうんちが、ショットガンのように12こ飛び散る。近くで当てるほど強い。反動も大きい',{shotg:1,near:1,wt:0.86,pw:0.202,pr:11,pg:.1,sh:1.35,cd:28,kick:1.45,rg:0.883,air:1.943,ram:0.95,gm:6,pd:1.12,rd:1.12}),
 mk('ダンゴムシ','時間差うんち','うんちがその場に3秒とどまる。3秒たつと、6方向に飛び散る',{dango:1,wt:0.70,pw:0.833,rg:1.67,air:0.919,kick:0.883,ram:0.932,gm:6,pd:1.016,rd:1.016}),
 mk('クワガタ','はさみおとし','うんちで相手を引きよせる。体当たりで下へたたき落とす。地面にぶつかると、高くはねる',{pull:1,rdrop:1,ram:1.35,wt:0.70,pw:1.05,rg:1.4,air:1.4,kick:1,gm:5}),
 mk('サソリ','しっぽなげ','うんちで相手を引きよせる。体当たりすると、しっぽで自分の後ろへ投げ飛ばす',{pull:1,rback:1,ram:1.38,wt:0.72,pw:1.08,rg:1.7,air:1.15,kick:0.95,gm:5,pd:1.08,rd:1.08}),
 mk('グリムリーパー','たましいがり','相手の％が高いほど、うんちが強くなる。％が低い相手には弱い',{reap:1,wt:1.00,pw:1,rg:0.88,air:0.88,kick:1,ram:0.95,gm:5}),
 mk('オオカミ','とおぼえ','うんちを3回当てると、遠ぼえをする。すると、画面の横から巨大うんちが飛んできて、相手をふっとばす',{wolf:1,wt:1.10,pw:0.72,rg:0.9,air:0.45,kick:1.15,ram:1.1,gm:5}),
 mk('カマキリ','かまぎり','撃つと、飛ぶ方の前をカマで切る。相手のうんちは切れて消え、近くの相手にもダメージ',{sick:1,wt:0.70,pw:0.7,rg:1.4,air:0.75,kick:1.15,ram:0.65,gm:5}),
 mk('ヒクイドリ','うんちキック','うんちはゆっくり飛ぶ。自分のうんちに飛びこむとけって、2倍のデカさの、速くて強いうんちになる',{kickp:1,wt:1.11,sh:0.5,pw:0.5,rg:0.7,air:0.4,kick:1.25,ram:1.2,gm:5}),
 mk('サンゴ','サンゴの森','うんちが地面につくと、サンゴが生える（3本まで）。サンゴは、上に小さいうんちをふき出す（あまり飛ばない）。体当たりされるとこわれる',{coral:1,wt:1.00,pw:0.82,rg:0.9,air:0.9,kick:0.8,ram:0.95,gm:5}),
 mk('マグロ','止まれない','速く動いているほど、うんちが早くたまる。止まっていると、ほとんどたまらない',{tuna:1,wt:1.19,pw:1,rg:0.4,air:0.42,kick:1.35,ram:1.1,gm:4}),
 mk('セイウチ','キバでふんばり','体が大きい。地面にいると、キバでふんばって、1発だけふっとばされない。5秒でまた使える',{tusk:1,sz0:1.35,wt:1.26,pw:1.15,rg:0.46,air:0.5,kick:0.72,ram:1.2,gm:3}),
 mk('ノコギリザメ','丸のこ','うんちが足場にふれると丸のこになって、ふちを裏までぐるっと走る',{saw:1,wt:1.02,pw:0.72,rg:0.76,air:0.76,kick:1,ram:1,gm:5}),
 mk('ニュウドウカジカ','深海の力','下にいるほど強くて重い。上に行くと、ぶよぶよにふくらんで、弱くて飛ばされやすくなる',{deep:1,wt:0.97,pw:1,rg:1,air:1,kick:0.85,ram:1,gm:5}),
 mk('シャコ','超パンチ','とても短いきょりだけ、すごく強いうんち。少しおくれて、しょうげき波がもう1回当たる',{punch:1,wt:0.78,pw:2.05,pr:34,sh:1.7,rg:1.75,air:1.6,kick:1.35,ram:0.95,gm:6}),
 mk('アーケロン','大こうら','体が大きい。上から来たうんちは、こうらで全部ふせぐ。横と下からのうんちは、1.6倍きく',{top:1,sz0:1.5,wt:1.29,pw:1.25,rg:0.54,air:0.7,kick:0.8,ram:1.1,gm:3}),
 mk('アルゼンチノサウルス','超巨大','はじめから体が2.5倍で、全キャラで一番重い。撃つと、長いしっぽでまわりをなぎはらう。とてもおそい',{tail:1,sz0:2.5,wt:1.36,pw:1.36,pr:38,rg:0.24,air:0.3,kick:0.7,ram:1.1,gm:3}),
 mk('サカバンバスピス','まっすぐな顔','しびれ、引きよせ、スミ、粉などが何もきかない。でも、飛ぶ向きが少しブレる',{plain:1,wt:0.86,pw:1.08,rg:1.5,air:1.5,kick:1.1,ram:0.9,gm:6}),
 mk('エンジェル','天の矢の雨','弓で、速いうんちの矢を撃つ。上に向けて撃つと、少しして、矢が5本、ばらばらにふってくる',{rain:1,wt:0.81,sh:1.45,pw:0.94,pr:24,rg:1.06,air:2.25,kick:1.15,ram:0.75,gm:5}),
 mk('ホラガイ','うずまき','2つのうんちが、自分のまわりを回りながら外へ広がる。小さいうちはふっとばない。外へ行くほどデカくなる。足場は通りぬける',{spiral:1,cnt:2,way:3.1416,ghost:1,wt:0.95,pw:0.9,pr:24,rg:0.2,air:0.32,kick:0.85,ram:0.95,gm:4}),
 mk('メガロドン','食べて巨大化','体当たりを当てるたびに、どんどん体がデカくなる（8回で最大）。デカいほど、強くて飛びにくい。ミスするともどる',{eatg:.17,sz0:1.3,wt:1.36,pw:1,rg:0.2,air:0.42,kick:0.85,ram:1.15,gm:4}),
 mk('サルコスクス','大あご','前からのうんちを食べて、体もうんちもデカくなる（20こまで）。ゲージも1回復。食べたあと0.5秒は口があかない。後ろからは1.5倍きく',{gulpg:.07,sz0:1.2,wt:1.32,pw:1,rg:0.13,air:0.38,kick:0.7,ram:0.9,gm:3})];
const COL=['#ff4fa3','#1cc4dc','#ff8a1f','#8a5cf0','#46c24e','#f2c500','#4a7dff','#ef4444'];
// thin = すり抜け床(下から通れて、上に乗れる)。b = 場外の枠
const thin=(x,y,w)=>({x,y,w,h:22,k:'wood',thin:true});
const ST=[
 {n:'終点',b:{l:-930,r:930,t:-625,b:400},mk:()=>[{x:0,y:0,w:385,h:95,k:'wood'}],sp:[-175,175,-60,60]},
 {n:'戦場',b:{l:-940,r:940,t:-695,b:405},mk:()=>[{x:0,y:0,w:365,h:95,k:'wood'},thin(-205,-140,96),thin(205,-140,96),thin(0,-275,96)],sp:[-205,205,-70,70]}];
const B={...ST[0].b};
// たまる速さ(1フレームあたりの個数)
// 撃つ前に踏んばって止まる時間(フレーム)。それまでの勢いはここで消えて、反動だけで飛ぶ
const BRACE=6;
const RG_GROUND=.13,RG_AIR=.026;
let W,G={stage:0,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1};
const pooC=i=>G.mode===3?'#e08a2c':COL[i]; // うんちの色。バトロワは、全員同じ茶色(ユーザーの希望)
// ハリネズミ(ユーザーの希望: 地面で撃つことが多いので、真横には飛ばない。横が弱点): 上に6つ、下に6つ。ねらった向きに関係なく、いつも同じ。左右は、上下35°ずつあく
const UDG=.611,udA=q=>(q<6?-1:1)*(UDG+(q%6)/5*(Math.PI-2*UDG)),udOK=(dx,dy)=>Math.abs(dy)>Math.abs(dx)*.55; // udOK: 相手が、うんちの出る向きにいる
const UC=420,ucT=f=>G.mode===4?18:UC*f.s.ucd; // ウンキャンの待ち時間 7秒。バレーだけは、全員0.3秒(ユーザーの希望)
const quiet=()=>W.demo;
const n0=s=>s.duck?3:s.armor||s.tusk?1:0; // f.n のはじめの値
function fighter(i,c,x,demo){return{i,c,s:CH[c],hu:-1,peer:null,nm:'',x,y:-RAD-90,vx:0,vy:0,face:x<0?1:-1,g:CH[c].gm,cool:0,rate:G.rate?0:100,stock:demo||G.rule?99:G.stock,ko:0,fall:0,stun:0,hs:0,inv:0,land:0,uc:G.uc?0:1e9,out:0,dead:false,sq:0,rot:0,on:null,by:-1,hitT:0,hc:0,k:0,drop:0,n:n0(CH[c]),nt:0,sz:CH[c].sz0||1,sh:0,idle:0,hold:0,bc:0,rt:0,ink:0,it:0,lt:0,pl:0,po:-1,fl:0,bb:0,rv:0,ch:0,co:-1,stk:0,so:0,stt:0,slp:0,nb:0,nbh:0,tz:0,di:0,tb:0,tbo:-1,tbc:0,nz:0,hl:0,bo:0,bt:0,bi:0,rf:0,fu:false,lx:x,ln:null,nf:null,ai:{cool:R(10,40),dest:null,dt:0}}}
// チーム戦(ユーザーの希望): G.team  0=なし 1=1・3番目 対 2・4番目 2=前半 対 後半 3=1番目 対 みんな。味方のうんちと体当たりは当たらない
const TEAMN=['赤','青'],COL0=[...COL],TCOL=['#ff3347','#2f7dff'];
const teamOf=(k,n)=>!G.team?k:G.team===1?k%2:G.team===2?+(k>=n/2):+(k>0);
const al=(i,j)=>i===j||!!G.team&&!!W.tm&&W.tm[i]!=null&&W.tm[i]===W.tm[j],isFoe=(a,b)=>!al(a.i,b.i);
function setCol(tm){COL0.forEach((v,i)=>{COL[i]=tm&&tm[i]!=null?TCOL[tm[i]]:v})} // チーム戦では、パネルもふちどりもうんちも、チームでおなじ色
// ---- レースとサッカー(modes.js)とのつなぎ ----
const stg=()=>G.mode===3?BRC[G.stage]:G.mode===1?RC[G.stage]:G.mode===2?SC[G.stage]:G.mode===4?VC[G.stage]:ST[G.stage];
const farX=x=>G.mode===1&&Math.abs(x-W.cam.x)>1100; // レース: 画面から遠い所の音とゆれは出さない
// 試合ごとの決まり。cfg は変えず、G だけを直す
function modeG(){if(!G.mode)return;G.rule=1;if(G.mode===3){G.team=0;G.rate=0;return}if(G.mode===1){G.team=0;G.rate=0} /* レースでは％がたまらない(ユーザーの希望) */else G.team=G.stm||1}
const outY=f=>G.mode===1?stg().cp[f.rk||0][1]+130:0,outX=f=>G.mode===1?stg().cp[f.rk||0][0]+R(-50,50):G.mode===2||G.mode===4?(W.tm[f.i]?1:-1)*R(220,420):null;
function world(slots,demo){if(!demo)modeG();const st=stg();Object.assign(B,st.b);const fs=[];let h=0;
 const on=slots.filter(s=>s.r!=='off').length,mw=st.mk()[0].w*.86;
 slots.forEach((s,i)=>{if(s.r==='off')return;const f=fighter(i,s.c,on>4?-mw+2*mw*fs.length/(on-1):(st.sp||ST[0].sp)[fs.length],demo);if(s.r==='you')f.hu=h++;f.peer=s.p||null;f.nm=s.n||'';fs.push(f)});
 let tm=null;if(G.team&&!demo){tm=[];const c=[0,0],m=[0,0];fs.forEach((f,k)=>{tm[f.i]=teamOf(k,fs.length);m[tm[f.i]]++});for(const f of fs){const t=tm[f.i],q=c[t]++;f.x=(t?1:-1)*mw*(m[t]>1?.28+.68*q/(m[t]-1):.6);f.face=t?-1:1}}setCol(tm);
 const w={fs,tm,zn:[],zid:0,ps:[],fx:[],ev:[],eid:0,pid:0,sol:st.mk(),t:0,demo,humans:h,cd:demo?0:206,over:0,tl:!demo&&G.rule?G.time*3600:0,order:[],shake:0,guest:false,cam:{x:0,y:-120,s:.5}};if(G.mode)modeInit(w);return w}
// ---------- 演出 ----------
function burst(x,y,n,col,v,o={}){for(let i=0;i<n;i++){const a=R(0,6.283),k=R(.25,1)*v;W.fx.push({k:o.box?'box':'dot',x,y,z:R(-20,20),vx:Math.cos(a)*k,vy:Math.sin(a)*k,vz:R(-1,1)*v*.5,r:R(4,10)*(o.r||1),col,l:1,d:o.d||.026,g:o.g??.1})}}
const say=(s,x,y,col)=>W.fx.push({k:'txt',s,x,y,z:0,vx:0,vy:-1,vz:0,col,l:1,d:.017,g:0});
const fxSpark=(x,y,col,r,d=.09)=>W.fx.push({k:'spark',x,y,z:0,vx:0,vy:0,vz:0,col,r,rot:R(-.5,.5),l:1,d,g:0});
// 撃墜の「バーン」: 光の柱、破片、ゆれ、爆発の音
function koFx(x,y,i){W.shake=40;W.flash={c:COL[i],t:W.t};W.fx.push({k:'pillar',x,y,z:0,vx:0,vy:0,vz:0,a:Math.atan2(-120-y,-x),col:COL[i],l:1,d:.016,g:0});const sea=y>=B.b-5;for(const c of[COL[i],'#ffe14a','#ffffff','#e8344a'])burst(x,y,20,c,18,{box:1,r:1.4,d:.011,g:.16});W.fx.push({k:'beam',x,y,z:0,vx:0,vy:0,vz:0,a:Math.atan2(-120-y,-x),col:COL[i],l:1,d:.012,g:0});if(sea)burst(x,y+30,26,'#dff6ff',13,{r:1.8,g:.3,d:.02});SND.ko()}
const EV=[
 (x,y,i)=>{W.shake=14;burst(x,y,20,COL[i],9);burst(x,y,8,'#ffffff',6,{r:1.7});W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:COL[i],r:115,rot:R(0,3),l:1,d:.05,g:0});fxSpark(x,y,COL[i],230);SND.hit()},
 (x,y)=>{W.shake=20;burst(x,y,22,'#ffe14a',10,{box:1});burst(x,y,12,'#ffffff',5,{r:2,g:0});W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:'#ffe100',r:185,rot:R(0,3),l:1,d:.055,g:0});fxSpark(x,y,'#ffd400',420,.07);SND.ram()},
 (x,y,i)=>{if(y<=B.t+5){const f=W.fs.find(f=>f.i===i);if(f){W.fx.push({k:(x&3)===0?'scr':'fly',x,y,z:0,vx:0,vy:0,vz:0,i,c:f.c,l:1,d:.0139,g:0});SND.oh();return}} // 上に飛んだときは、ここでは「バーン」を出さない。星になるときは出さず、画面にぶつかるときは、ずり落ちたあとに出す(main.js の screenKO)
  koFx(clamp(x,B.l+CAM[0]-30,B.r-CAM[0]+30),Math.min(y,B.b-CAM[2]+30),i)},
 (x,y)=>{burst(x,y,16,'#ffffff',6,{r:1.4,g:0});SND.pop()},
 (x,y,i)=>{burst(x,y,18,'#ffd21f',9);W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:'#ffb700',r:95,rot:R(0,3),l:1,d:.05,g:0});say('ウンキャン！',x,y-64,'#ffd21f');SND.ucan()},
 (x,y,i)=>{const f=W.fs.find(q=>q.i===i);if(f)W.fx.push({k:'bar',x:f.x,y:f.y,x2:x,y2:y,z:0,vx:0,vy:0,vz:0,w:4,h:10,col:'#ff7f9f',l:1,d:.09,g:0});SND.pop()}, // ベロ
 (x,y,i)=>{const f=W.fs.find(q=>q.i===i);if(f)W.fx.push({k:'bar',x:f.x,y:f.y,x2:x,y2:y,z:0,vx:0,vy:0,vz:0,w:9,h:17,col:'#f6c945',l:1,d:.05,g:0,f})}, // 首
 (x,y,i)=>{W.shake=26;for(const c of['#ffe14a','#ff7a2f','#ffffff'])burst(x,y,18,c,15,{r:1.7,d:.02});W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:'#ff7a2f',r:270,rot:R(0,3),l:1,d:.04,g:0});SND.boom()}, // 大ばくはつ
 (x,y)=>{burst(x,y,18,'#aab4c4',9,{box:1,r:1.4,d:.018});SND.pop()}, // よろい
 (x,y)=>{W.shake=30;for(const c of['#ffe14a','#ff7a2f','#ffffff'])burst(x,y,22,c,26,{r:2.2,d:.02});W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:'#ff7a2f',r:390,rot:R(0,3),l:1,d:.05,g:0});SND.boom()}, // きょうりゅうの広い爆発
 (x,y)=>{for(const c of['#7df0a0','#d9ffe4'])burst(x,y,12,c,4,{r:.9,g:-.08,d:.025});SND.pop()}, // 回復
 (x,y)=>{burst(x,y,9,'#f4ead2',7,{r:.8});burst(x,y,5,'#ff5a5a',4,{r:.7});SND.zak()}, // 針がささる
 (x,y)=>{burst(x,y,8,'#ffffff',6);burst(x,y,8,'#ffd23a',6);SND.bite()}, // かみつく
 (x,y,i)=>{for(const c of[COL[i],'#ffd400','#ffffff'])burst(x,y,14,c,11,{box:1,d:.012});SND.star()}, // レースのゴール
 (x,y,i)=>{burst(x,y,10,'#ffffff',7);burst(x,y,6,COL[i],6);W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:COL[i],r:80,rot:R(0,3),l:1,d:.07,g:0});SND.hit()}, // ボールに当たる
 (x,y,i)=>{W.shake=40;W.flash={c:TCOL[i&1],t:W.t};W.fx.push({k:'pillar',x,y,z:0,vx:0,vy:0,vz:0,a:Math.atan2(-330-y,-x),col:TCOL[i&1],l:1,d:.014,g:0});SND.ko();for(const c of[TCOL[i&1],'#ffd400','#ffffff'])burst(x,y,26,c,20,{box:1,r:1.6,d:.011});W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:TCOL[i&1],r:330,rot:R(0,3),l:1,d:.035,g:0});SND.boom();SND.oh()}, // サッカーのゴール
 (x,y,i)=>{burst(x,y,22,'#ffc21a',10,{r:1.4});burst(x,y,10,'#ffffff',6);W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:'#ffc21a',r:170,rot:R(0,3),l:1,d:.05,g:0});SND.ucan()}, // 金のうんちを取った
 (x,y,i)=>{W.shake=26;W.flash={c:COL[i],t:W.t};W.fx.push({k:'pillar',x,y,z:0,vx:0,vy:0,vz:0,a:-1.571,col:COL[i],l:1,d:.02,g:0});burst(x,y,26,COL[i],14,{r:1.5});burst(x,y,14,'#ffffff',9);W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:COL[i],r:240,rot:R(0,3),l:1,d:.04,g:0});SND.ko();SND.oh()}, // バトルロイヤルの脱落
 (x,y)=>{W.shake=12;burst(x,y,14,'#7fe6ff',9);burst(x,y,8,'#ffffff',6,{r:1.4});W.fx.push({k:'star',x,y,z:0,vx:0,vy:0,vz:0,col:'#7fe6ff',r:130,rot:R(0,3),l:1,d:.06,g:0});SND.hit()}, // シャコのしょうげき波
 (x,y)=>{burst(x,y-20,12,'#dfe7f5',7,{g:0});SND.howl()}]; // オオカミのとおぼえ
function ev(k,x,y,i=0){x=Math.round(x);y=Math.round(y);if(!W.demo&&!farX(x))EV[k](x,y,i);else EVQ(k,x,y,i);
 W.ev.push([++W.eid,k,x,y,i,W.t]);if(W.ev.length>7)W.ev.shift()}
function EVQ(k,x,y,i){const m=SND.mute,s=W.shake,q=W.flash;SND.mute=true;EV[k](x,y,i);SND.mute=m;if(!W.demo){W.shake=s;W.flash=q}}
// ---------- 発射 ----------
// c.ax, c.ay = うんちを飛ばす向き。自分は反対へ、今の速度に足し算(慣性)
// サメ: 生きている時間(lt)が長いほど、うんちが速い。0秒で0.25倍、20秒で4.5倍
const ACCT=1200,shOf=f=>f.s.acc?.25*18**(Math.min(ACCT,f.lt)/ACCT):f.s.sh;
// てんとうむしの護衛うんちは、2回当たると消える(ユーザーの希望。相手に当たっても、相手のうんちに当たっても1回)。1回目は小さくなって残り、少しの間は何にも当たらない
const ORB2=17;function orbKeep(p){const o=ownerOf(p);if(!o||!o.s.orb||p.r<=ORB2)return false;p.r=ORB2;p.hw=W.t+20;return true}
// ふっとばさない、ダメージだけのうんち(うさぎ、ヒトデの3つ、クジラの小さいの、うずらのヒナ)は、ほかのうんちとぶつからずに通りすぎる。大きいうんち(BIGR 以上)にだけ、一方的に消される(ユーザーの希望)
const coralP=p=>{if(p.r!==16)return false;const o=ownerOf(p);return!!(o&&o.s.coral)}; // サンゴがふき出したうんち
const BIGR=44,lightP=p=>{const o=ownerOf(p);return!!(p.gz||o&&(o.s.nk&&p.r!==30||o.s.spout&&p.r===12||o.s.chick&&p.r===11))};
function spawnPoo(f,a,m=1,dx=0,dy=0,rr=0){const s=f.s,ux=Math.cos(a),uy=Math.sin(a),r0=rr||(s.grow?17:s.nap?s.pr*(1+.5*f.slp/NAP):s.pr),off=rad(f)+r0*.6,v=SHOT*shOf(f),inh=s.ray?0:.2;
 const p={kx:s.nap?1+f.slp/NAP:1,id:W.guest?-(++W.pid):++W.pid,o:f.i,x:f.x+ux*off+dx,y:f.y+uy*off+dy,vx:ux*v+f.vx*inh,vy:uy*v+f.vy*inh,l:1,a:R(0,6),r:r0,b:s.bnc,age:0,m,pc:s.thru,hm:0};W.ps.push(p);return p}
const GULPN=20;function shoot(f,c){const s=f.s;if(f.g<s.cost-(f.peer?.12:0)){if(!quiet()&&f.hu>=0)SND.dry();return false}f.cl=0;
 const l=Math.hypot(c.ax,c.ay)||1,dx=c.ax/l,dy=c.ay/l,full=f.g/s.gm;f.g=Math.max(0,f.g-s.cost);f.cool=s.cd;f.sq=1;const a=Math.atan2(dy,dx)+(s.fwd?Math.PI:0); // チーター: うんちが、飛ぶのと同じ向きに出る
 if(s.sick){f.sl=12;f.slx=-dx;f.sly=-dy;f.slh=0}if(s.tail&&!(f.nt>0)){f.sl=16;f.nt=50;f.slh=0}
 let m=1,rr=0;if(s.deep)m*=.45+1.2*deepOf(f);if(s.chg){m*=full>.98?2:.5+full*.5;if(full>.98)rr=66} // くま: 満タンだけ、でっかい
 if(s.last&&f.g<1){m*=2;rr=72} // 最後の1個は巨大で、追いかける(movePoo の hm)
 if(s.combo)m*=1+Math.min(5,f.cb||0)*.17;if(s.alt){f.al=!f.al;if(f.al){m*=1.75;rr=50}}if(s.still&&(f.bs??Math.hypot(f.vx,f.vy))<1.6)m*=1.55;if(s.rage)m*=rageOf(f);if(s.rnd){const q=Math.random();m*=.45+q*1.35;rr=13+q*36}
 if(s.gulpg)rr=Math.round(s.pr*(1+(f.n||0)*s.gulpg/s.sz0)); // サルコスクス: うんちの大きさも、体と同じ割合で大きくなる(ユーザーの希望)
 if(s.hold===1){const q=c.ch||0;m*=HOLDM[0]+q*HOLDM[1];rr=20+q*40}f.idle=0;f.hold=0;f.sh=0;
 if(s.all&&full>.99){f.g=0;for(let q=0;q<9;q++){const p=spawnPoo(f,a+R(-.34,.34),.62,0,0,24),v=R(.75,1.2);p.vx*=v;p.vy*=v}}
 if(s.tongue&&f.n){for(let q=0;q<f.n;q++)spawnPoo(f,a+(q%2?-1:1)*.17*(1+(q>>1)),1.15);f.n=0}
 if(s.feather)zone(3,f,f.x,f.y,330,3);if(s.powder)zone(2,f,f.x,f.y,170,3);
 if(s.rsz&&!W.guest)f.tz=Math.round(Math.random()<.5?R(50,95):R(105,200)); // ツチノコ: 大きさ(％)
 const vert=s.twin&&Math.abs(dy)>Math.abs(dx);if(s.twin){m*=vert?1.5:.75;rr=vert?32:19} // カニ: 横は速くて弱い、たては おそくて大きくて強い
 let N=s.cnt,wy=s.way;if(s.fan){f.fan=f.fan>=3&&f.fan<9?f.fan+1:3;N=f.fan;wy=.2} // クジャク: 3から9こまで、1こずつふえる
 if(s.alt&&!f.al){N=0;for(let q=0;q<5;q++){const p=spawnPoo(f,a+(q-2)*.13+R(-.05,.05),m*.34,0,0,15),v=R(.85,1.2);p.vx*=v;p.vy*=v;p.wk=.6}} // シマウマの白: 散弾
if(s.dice&&!W.guest){N=1+Math.floor(Math.random()*6);wy=.17;f.di=N*60+50} // サイコロムシ: f.di = 目×60 + 見せる残り時間
 if(s.shotg){N=0;for(let q=0;q<12;q++){const p=spawnPoo(f,a+R(-.32,.32),m),v=R(.7,1.35);p.vx*=v;p.vy*=v;p.wk=1.15}} // ハト: 散弾
 // ヒトデ: 5つのうち、いちばん下を向いた左右の2つは、ふつうのうんち(ふっとばす、もどってこない。大きさ30で見分ける)
 const low=s.nk&&N===5?[0,1,2,3,4].sort((p,q)=>Math.sin(a+(q-2)*wy)-Math.sin(a+(p-2)*wy)).slice(0,2):null;
 for(let q=0;q<N;q++){const nm=low&&low.includes(q);spawnPoo(f,s.ud?udA(q):a+(q-(N-1)/2)*wy,nm?m*STARP/s.pw:m,0,0,nm?30:rr)}if(s.alt&&f.al){const p=W.ps[W.ps.length-1];p.vx*=ALTV;p.vy*=ALTV;p.wk=1.15}if(s.fan)for(const p of W.ps.slice(-N))p.wk=.8;
 if(s.memo){const L=f.mem||[];for(const b of L.slice(1,3))spawnPoo(f,b,m);f.mem=[a,...L].slice(0,3)} // オウム: 2回前と3回前の向きにも
 if(s.hold===2&&c.ch>.97){const p=W.ps[W.ps.length-1],q=spawnPoo(f,a,m*.85);p.m*=.85;if(p.id%2===q.id%2)q.id+=Math.sign(q.id),W.pid++} // フラミンゴ: 1秒ためると、2つが交差する(id の偶数と奇数で、曲がる向きが逆)
 if(s.chick)for(let q=0;q<(f.n||0);q++){const p=spawnPoo(f,a,m*.3,0,0,11);p.gz=1;p.x=f.x-f.face*((q+1)*23+12)+dx*14;p.y=f.y+dy*14} // うずら: ヒナのうんち(％だけ)
 if(s.hold===1&&c.ch>.97)W.ps[W.ps.length-1].pc=1; // ゴリラ: 最大までためると、ほかのうんちや砂の壁に消されない
 if(s.dango){const p=W.ps[W.ps.length-1];p.vx=p.vy=0;for(const q of W.sol)if(Math.abs(p.x-q.x)<q.w+8&&p.y>q.y-p.r*.7&&p.y<q.y+q.h)p.y=f.y<q.y?q.y-p.r*.7:q.y+q.h+p.r*.7} // ダンゴムシ: その場に置く(地面にうまらないように、上にのせる)
 if(s.mini)for(const k of[-1,1]){const p=spawnPoo(f,a,m*.45,0,0,15);p.x=f.x+k*MINI[0]+dx*16;p.y=f.y+MINI[1]+dy*16} // アリ: 子分も同じ向きに撃つ
 if(s.back)spawnPoo(f,a+Math.PI,m);if(s.spout)spawnPoo(f,-Math.PI/2,m*.6,0,0,26);if(s.twin){const p=W.ps[W.ps.length-1];const h=vert?33:24,p2=spawnPoo(f,a,m,dy*h,-dx*h,rr);p.x-=dy*h;p.y+=dx*h;for(const z of[p,p2]){z.vx*=vert?CRABV:1.35;z.vy*=vert?CRABV:1.35;z.wk=vert?1.2:.75}}
 if(s.wall)for(const k of[-1,1])spawnPoo(f,a,m,-dy*46*k,dx*46*k);if(s.drop2){const n=W.guest?1:Math.random()<.5?1:Math.random()<.6?2:3;for(let q=0;q<n;q++)spawnPoo(f,Math.PI/2+(q-(n-1)/2)*.26,m*.75)}if(s.burst&&!W.guest)f.ec={t:6,a,n:s.burst,m};
 if(s.bolt&&!W.guest){let t=null,bd=900;for(const o of W.fs)if(isFoe(o,f)&&!o.dead&&!o.out){const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<bd){bd=d;t=o}}if(t){const p=spawnPoo(f,Math.PI/2,.75);p.x=t.x+t.vx*14;p.y=Math.max(B.t+30,t.y-300);p.vx=0;p.vy=7;p.wk=.2}}
 const lim=s.mine?4:s.orb?2:0;if(lim){const L=W.ps.filter(p=>p.o===f.i&&p.l>0);if(L.length>lim)L[0].l=0} // 機雷と護衛は数に上限があり、古いものから消える
 f.nz=1;if(s.heal)f.hl=180; // ウーパー: 撃ってから3秒撃たないと、少し回復
 if(s.bat)f.bt=18; // ヤギ: 打ち返せるのは、撃って飛び出してから0.3秒以内
 if(s.prc)f.bi=30; // うし: 撃ってから0.5秒は、うんちが効かない
 f.slp=0;const k=kickOf(f)*(s.all&&full>.99?1.25:1);if(s.rush&&f.n>2){f.n=0;f.nt=0;f.rt=80}f.vx=-dx*k*s.side;f.vy=-dy*k*(dy>0?s.up:1);if(s.plain&&!W.guest){const q=R(-.17,.17),c=Math.cos(q),n=Math.sin(q),x=f.vx;f.vx=x*c-f.vy*n;f.vy=x*n+f.vy*c}if(Math.abs(dx)>.2)f.face=-sg(dx);if(f.vy<-.5)f.on=null;if(dy<-.5)f.drop=16;
 for(let i=0;i<7;i++)W.fx.push({k:'dot',x:f.x+dx*30,y:f.y+dy*30,z:R(-12,12),vx:dx*R(0,4)+R(-1.4,1.4),vy:dy*R(0,4)+R(-1.4,1.4),vz:R(-1,1),r:R(8,17),col:'#ffffff',l:1,d:.028,g:0});
 if(s.neck&&!W.guest){f.nb=20;f.nbx=-dx;f.nby=-dy;f.nbh=0;ev(6,f.x-dx*NECK,f.y-dy*NECK,f.i);neckHit(f)}
 if(!quiet()&&!farX(f.x))SND.fire();f.sx=dx;f.sy=dy;return true}
// キリンの首: のびている間、首の先までにいる相手に頭突き(1回のびるごとに、同じ相手には1回)
const NECK=205;function neckHit(f){const ux=f.nbx,uy=f.nby;for(const o of W.fs){if(!isFoe(o,f)||o.dead||o.out||o.inv||f.nbh>>o.i&1)continue;const ox=o.x-f.x,oy=o.y-f.y,t=ox*ux+oy*uy;
 if(t>0&&t<NECK+rad(o)&&Math.abs(ox*uy-oy*ux)<rad(o)+16){f.nbh|=1<<o.i;f.nb=Math.max(f.nb,20);const q=Math.hypot(ux,uy-.3)||1;DK='rd';knock(o,ux/q,(uy-.3)/q,BASE_KNOCK*1.6,f.i,21);DK='pd';ev(3,o.x,o.y)}}}
const rageOf=f=>.75+Math.min(1.9,(G.rate?f.rate:45)*.015); // ライオン: ％0で0.75倍、50で1.5倍、100で2.25倍
function setV(f,vx,vy){const m=Math.hypot(vx,vy);if(m>MAXV){vx*=MAXV/m;vy*=MAXV/m}f.vx=vx;f.vy=vy}
// ％がたまるほど強く飛び(上限100%)、動けない時間も長くなる
// あたえる％: うんち(ばくはつなども)は撃った人の pd 倍、体当たり(キリンの頭突きも)は rd 倍。ふっとばしは変わらない
let DK='pd';const dmgOf=(by,d)=>{const a=W.fs.find(o=>o.i===by);return a?d*a.s[DK]:d};
// ストック制が長引いたら、少しずつふっとびやすくする(重い動物どうしや100％固定で、いつまでも終わらないのを防ぐ)。％がたまるなら3分、100％固定なら1分半から。最大2.5倍
const LATE=()=>G.rate?10800:5400,late=()=>G.mode||G.rule||W.demo?1:1+clamp((W.t-LATE())/3600*.35,0,1.5);
function knock(f,nx,ny,k,by,dmg,zap=1){if(f.gd>0&&G.mode===1)return; /* レースの逆転モード中は、ふっとばない */if(f.th>0||f.dr>0||f.dl>0)return; // トラ: 追いうちの間は、何もくらわない(ユーザーの希望)。ワニのデスロール中の2匹も、ほかからは何もくらわない
 if(G.mode===1&&DK==='pd'&&by===W.top)k*=TOPK; // レース: 1位のうんちは、ふっとばしがとても弱い(ユーザーの希望)
 if(f.s.tusk&&f.n>0&&f.on){f.n=0;f.nt=300;ev(8,f.x,f.y+rad(f)*.6);graze(f,by,dmg);f.vx*=.3;return} // セイウチ: 地面にキバをさして、1発だけふっとばない(％は入る)
 dmg*=1+.1*(f.nd||0); // ヤマアラシの針
 dmg=dmgOf(by,dmg);if(f.s.armor&&f.n){k*=.8;dmg*=.8}if(f.s.deep)k*=1.4-.6*deepOf(f);k/=f.s.deep?1:f.s.big?1+(f.sz-1)*.5:f.s.sz0?1+(f.sz-1)*.2:1+(f.sz-1)*.6;if(f.fl>0)k/=.7;if(ny>0&&W.fs.some(o=>o.i===by&&o.s.down))k*=1.5; // カンガルー: 下へ飛ばすときは1.5倍
 if(G.rate)f.rate=Math.min(150,Math.round((f.rate+dmg*.56)*10)/10);k*=(G.rate?.52+f.rate*.0101:1)*G.kb*late()/f.s.wt*(f.on?f.s.root:1);f.stun=Math.round(clamp(3+k*2.9,5,80)*zap*f.s.stn);f.hs=k<4?0:Math.round(clamp(2+k*.4,4,9)); // ヒットストップは当たった本人だけ
 setV(f,f.vx*.25+nx*k,f.vy*.25+ny*k);f.hitT=34;f.cl=0;f.by=by;f.on=null;f.hc++;f.cb=0;f.hold=0;if(f.s.armor&&f.n&&G.rate&&f.rate>50){f.n=0;ev(8,f.x,f.y)}}
// ふっとばさない玉: ％と、ごく短いしびれだけ。相手の速さも足場もそのまま
let RL=false;function graze(f,by,dmg){if(f.th>0||!RL&&(f.dr>0||f.dl>0))return;dmg*=1+.1*(f.nd||0);dmg=dmgOf(by,dmg);if(f.s.armor&&f.n)dmg*=.8;if(G.rate)f.rate=Math.min(150,Math.round((f.rate+dmg*.56)*10)/10);f.stun=Math.max(f.stun,Math.round(5*f.s.stn));f.by=by;f.hc++;f.cb=0;if(f.s.armor&&f.n&&f.rate>50){f.n=0;ev(8,f.x,f.y)}}
// ---------- 2027-01-01 の13匹の部品 ----------
const deepOf=f=>clamp((f.y+450)/550,0,1); // ニュウドウカジカ: 0=高い所 1=深い所(地面で約.77)
const gainK=f=>{if(!f.s.tuna)return 1;const q=clamp(Math.hypot(f.vx,f.vy)/6,0,1.6);return f.g<f.s.cost?Math.max(.4,q):q}; // マグロ: 止まるとたまらない(0こで動けなくならないように、最初の1こだけは少しずつたまる)
const reapK=f=>G.rate?clamp(.45+f.rate*.0125,.45,1.9):1; // グリムリーパー: ％0で.45倍、50で1.08倍、100で1.7倍
// カマキリのカマ(sl=12から)と、アルゼンチノサウルスのしっぽ(sl=16から)。出ている間に近くにいる相手に、1回ずつ当たる
// アーケロンのこうらに当たるか: 真上から左右に約50度まで
const topHit=(f,p)=>f.y-p.y>Math.abs(p.x-f.x)*.84;
const SICKR=80,TAILR=125,TAILK=.38; // TAILK: しっぽのふっとばし。強すぎたので弱く(前は.95。ユーザーの希望)
function slash(f){const s=f.s,sk=s.sick,X=f.x+(sk?f.slx*52:0),Y=f.y+(sk?f.sly*52:0),Q=sk?SICKR:rad(f)+TAILR;
 if(sk)for(const p of W.ps)if(!al(p.o,f.i)&&p.l>0&&!isBomb(p)&&Math.hypot(p.x-X,p.y-Y)<Q+p.r*.7){p.l=0;ev(3,p.x,p.y)}
 for(const o of W.fs){if(!isFoe(o,f)||o.dead||o.out||o.inv||f.slh>>o.i&1||Math.hypot(o.x-X,o.y-Y)>Q+rad(o)*(sk?.5:.7))continue;f.slh|=1<<o.i;const dx=sk?f.slx:o.x-f.x,dy=sk?f.sly:o.y-f.y,d=Math.hypot(dx,dy)||1,q=Math.hypot(dx/d,dy/d-.45)||1;DK='rd';knock(o,dx/d/q,(dy/d-.45)/q,BASE_KNOCK*(sk?.62:TAILK),f.i,sk?9:12);DK='pd';ev(sk?11:1,o.x,o.y)}}
// ヒクイドリ: 自分のうんちに飛びこむとける(けったうんちは大きさ KICKR)
// けったうんちの大きさ。ふつう(30)の2倍(ユーザーの希望)。この大きさで、けったあとだと見分ける
const KICKR=60;function kickPoo(f){const v=Math.hypot(f.vx,f.vy);if(v<3||f.stun>0)return;for(const p of W.ps){if(p.o!==f.i||p.l<=0||p.kk||p.r===KICKR||p.age<12||Math.hypot(p.x-f.x,p.y-f.y)>rad(f)+p.r)continue;p.kk=1;p.r=KICKR;p.m*=2.7;p.age=0;p.vx=f.vx/v*SHOT*1.9;p.vy=f.vy/v*SHOT*1.9;f.kt=W.t;ev(14,p.x,p.y,f.i)}}
// シャコ: うんちが消えた所に、10フレームおくれて、しょうげき波
const shock2=(o,p)=>{if(!W.guest&&o&&!o.p2)o.p2={t:10,x:p.x,y:p.y}};
// エンジェル: 上に撃った矢が見えなくなってから、相手のまわりに5本ふる
const RAINN=5,RAINK=.35;/* ふる矢のふっとばし。弱く(ユーザーの希望) */function rainFall(o,p){if(W.guest||!o)return;const t=near(o,p.x,p.y),x=t?t.x+t.vx*22:p.x,y=t?t.y:o.y;for(let i=0;i<RAINN;i++){const q=spawnPoo(o,1.571,.62,0,0,22);q.x=clamp(x+(i-2)*74+R(-34,34),B.l+30,B.r-30);q.y=Math.max(B.t+30,y-400)-R(0,190);q.vx=R(-.5,.5);q.vy=R(9,11);q.wk=RAINK}ev(3,p.x,p.y)}
// ホラガイ: 自分を中心に、回りながら外へ。中心ではとても小さく(SPR0)、外へ行くほど大きい(SPR1)(ユーザーの希望)
const SPIN=260,SPR0=8,SPR1=80,SPRK=.11;/* SPRK: 大きくなる速さ。ゆっくり(ユーザーの希望。前は.26) */function spin(p,o){if(p.sr===undefined){p.sr=Math.max(40,Math.hypot(p.x-o.x,p.y-o.y));p.sa=Math.atan2(p.y-o.y,p.x-o.x)}p.sr+=1.75;p.sa+=8.2/p.sr;p.r=Math.min(SPR1,SPR0+(p.sr-40)*SPRK);p.wk=clamp((p.r-20)/10,0,1); /* ふっとばし: 小さい間(20まで)はなし。ふつうのうんちの大きさ(30)で、ふつうの強さ。もっと大きくなっても同じ(ユーザーの希望) */ // とちゅうでは消えない。画面の外へ出たら、ほかのうんちと同じように消える(ユーザーの希望)
 const c=Math.cos(p.sa),n=Math.sin(p.sa);p.x=o.x+c*p.sr;p.y=o.y+n*p.sr;p.vx=c*5.5-n*4;p.vy=n*5.5+c*4}
// オオカミ: 3回当てると、画面の横から、相手の高さで巨大うんちが飛んでくる(ユーザーの希望。前は仲間のオオカミだった)。自分のいる側から来て、外へ押し出す
// 足場は通りぬけて、ふつうのうんちは消しながら進む。大きさ WPR で見分けるので、参加者の画面でも同じように動く
function wolfCall(o,t){if(W.guest)return;const d=sg(t.x-o.x)||1,p=spawnPoo(o,0,1,0,0,WPR);p.x=clamp(t.x-d*760,B.l+60,B.r-60);p.y=t.y;p.vx=d*16;p.vy=0;p.pc=1;ev(19,o.x,o.y,o.i)}
function wolfMove(p,o){p.age++;p.a+=.27;p.x+=p.vx;const t=o&&near(o,p.x,p.y);if(t&&(t.x-p.x)*p.vx>0)p.y+=clamp(t.y-p.y,-3.2,3.2);if(p.age>110||p.x<B.l-p.r||p.x>B.r+p.r)p.l=0}
// ノコギリザメ: 足場のふちを走る(st=7)。向きは速さからわかるので、参加者の画面でも同じように動く
const SAWV=7.5,SAWT=245,sawBox=(p,s)=>{const q=p.r*.55;return[s.x-s.w-q,s.x+s.w+q,s.y-q,s.y+s.h+q]};
function sawOn(p,s){const[L,Q,T,D]=sawBox(p,s),m=[p.y-T,D-p.y,p.x-L,Q-p.x].map(Math.abs),k=m.indexOf(Math.min(...m));p.st=7;p.age=0;p.x=clamp(p.x,L,Q);p.y=clamp(p.y,T,D);if(k<2){p.y=k?D:T;p.vx=(sg(p.vx)||1)*SAWV;p.vy=0}else{p.x=k===2?L:Q;p.vy=(sg(p.vy)||1)*SAWV;p.vx=0}}
function sawRun(p){p.a+=.6;if(++p.age>SAWT){p.l=0;return}let s=null,b=30;for(const q of W.sol){const[L,Q,T,D]=sawBox(p,q),e=Math.max(L-p.x,p.x-Q,T-p.y,p.y-D,Math.min(p.x-L,Q-p.x,p.y-T,D-p.y));if(e<b){b=e;s=q}}if(!s){p.st=0;p.vy=Math.max(p.vy,1);return}
 const[L,Q,T,D]=sawBox(p,s);let v=SAWV;const hz=Math.abs(p.vx)>Math.abs(p.vy);let e=hz?(Math.abs(p.y-T)<Math.abs(p.y-D)?0:2):(Math.abs(p.x-Q)<Math.abs(p.x-L)?1:3),cw=e===0?p.vx>0:e===1?p.vy>0:e===2?p.vx<0:p.vy<0;p.x=clamp(p.x,L,Q);p.y=clamp(p.y,T,D);
 if(e===0)p.y=T;else if(e===2)p.y=D;else p.x=e===1?Q:L;
 const C=[[Q,T],[Q,D],[L,D],[L,T]];for(let i=0;i<4&&v>0;i++){const c=C[cw?e:(e+3)%4],dx=c[0]-p.x,dy=c[1]-p.y,d=Math.abs(dx)+Math.abs(dy);if(d>v){p.vx=sg(dx)*SAWV;p.vy=sg(dy)*SAWV;p.x+=sg(dx)*v;p.y+=sg(dy)*v;v=0}else{p.x=c[0];p.y=c[1];v-=d;e=(e+(cw?1:3))%4}}
 if(W.t%4===0)burst(p.x,p.y,1,'#ffe27a',2,{g:.05})}
// ---------- 1体の動き(歩きはない。慣性だけ) ----------
// リス: モモンガのように飛ぶ。落ちるときはゆっくりになり、横へ動いていれば、その向きへすべっていく。[vx,vy] を返す
const GLV=1.5,GLX=3.4;function glide(f,vx,vy){if(!f.s.glide||vy<=0)return[vx,vy];if(vy>GLV)vy-=(vy-GLV)*.18;if(Math.abs(vx)>.4&&Math.abs(vx)<GLX)vx+=sg(vx)*.05;return[vx,vy]}
// トラ: 体当たりで飛ばした相手への追いうち。少しかまえてから、すごい速さで追いかける。ふっとばしはとても弱い。もどれなくなる所までは追わない
function hunt(f){f.th--;const t=W.fs.find(o=>o.i===f.tt);if(!t||t.dead||t.out||t.inv||f.th<=0){f.th=0;return}f.on=null;f.stun=0;if(f.th>30){f.vx=f.vy=0;return}
 const dx=t.x-f.x,dy=t.y-f.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,v=Math.min(21,Math.max(4,d-rad(f)-rad(t)+8)),x=f.x+ux*v,y=f.y+uy*v;
 if(Math.abs(x-W.sol[0].x)>W.sol[0].w+170||y>25||y<B.t+130||W.sol.some(s=>!s.thin&&Math.abs(x-s.x)<s.w+RAD*.7&&y>s.y-RAD*.8&&y<s.y+s.h+RAD)){f.th=0;f.vx=ux*2;f.vy=Math.min(0,uy*2);return}
 f.x=x;f.y=y;f.vx=ux*8;f.vy=uy*8;f.face=sg(ux)||1;f.rot=0;if(W.t%2===0)burst(f.x,f.y,2,'#ff9a2f',2,{g:0});
 if(d<rad(f)+rad(t)+14){f.th=0;f.vx=-ux*2;f.vy=-3.5;if(!W.guest){f.hc++;DK='rd';knock(t,ux,uy-.3,2.6,f.i,9);DK='pd';ev(1,(f.x+t.x)/2,(f.y+t.y)/2)}}}
// ワニのデスロール(ユーザーの希望): かみついた相手といっしょに回り、8フレームごとに5回ダメージ。終わってから、ぶつかったときのダメージとふっとばし(dp)が2匹に入る
const ROLL=46;function deathRoll(f){const t=W.fs.find(o=>o.i===f.dt);if(!t||t.dead||t.out){f.dr=0;if(t)t.dl=0;return}
 f.dr--;t.dl=f.dr;const n=ROLL-f.dr,a=n*.42*f.face,R1=(rad(f)+rad(t))*.46;let cx=f.dx,cy=f.dy;for(const s of W.sol)if(!s.thin&&Math.abs(cx-s.x)<s.w+30&&cy<s.y)cy=Math.min(cy,s.y-RAD-14);
 for(const[o,k]of[[f,1],[t,-1]]){o.x=cx+Math.cos(a)*R1*k;o.y=cy+Math.sin(a)*R1*k*.55;o.vx=o.vy=0;o.on=null;o.stun=0;o.rot=a*2;o.br=0;o.hold=0}
 if(n%8===4&&n<=40){if(!W.guest){RL=true;DK='rd';graze(t,f.i,ROLLD);DK='pd';RL=false;f.hc++;ev(0,cx,cy,f.i)}burst(cx,cy,7,'#8fe3ff',6)}
 if(f.dr<=0){f.dr=t.dl=0;f.rot=t.rot=0;if(!W.guest&&f.dp){const P=f.dp;f.dp=null;t.x=cx+P.nx*R1*1.3;t.y=cy+P.ny*R1;f.x=cx-P.nx*R1*1.3;f.y=cy-P.ny*R1;DK='rd';for(const q of P.k){q[3]*=ROLLK;knock(...q)}DK='pd';ev(1,cx,cy)}}}
function body(f,c){const r_=rad(f);if(f.dr>0){deathRoll(f);return false}if(f.dl>0){f.vx=f.vy=0;if(f.hu>=0)clearInput(f.hu);if(!W.fs.some(o=>o.dt===f.i&&o.dr>0))f.dl=0;return false}if(f.rv>0&&!f.peer&&c.fire)c={...c,ax:-c.ax,ay:-c.ay}; // 粉をあびていると、逆の向きに撃つ
 // 復活: 光る台に乗って、上から降りてくる(REVD フレーム。その間は撃てない)。降りたら、撃つか2秒(REVW)たつまで、台の上にいられる
 if(f.frz>0){f.frz--;f.vx=f.vy=0;f.y=outY(f)-400-REVH*(f.frz/REVD)**2;if(!f.frz)f.pf=REVW;if(f.hu>=0)clearInput(f.hu);return false}
 if(f.pf>0){if(!c.fire&&--f.pf>0){f.vx=f.vy=0;return false}f.pf=0}
 if(f.cool)f.cool--;if(f.stun)f.stun--;if(f.uc)f.uc--;if(f.inv&&!(G.mode===3&&W.cd>49)){if(f.land&&!f.on&&f.land<90)f.land++;else{f.land=0;f.inv--}}if(f.hitT)f.hitT--;f.sq*=.9;if(f.drop)f.drop--;let shot=false;
 const can=f.stun>0&&f.uc<=0;
 if(f.th>0){if(f.stun>0||c.fire)f.th=0;else{hunt(f);return false}}
 if(f.br>0&&f.stun>0)f.br=0; // 踏んばっている間に攻撃されたら、撃つのは中止
 if(f.br>0){f.vx=f.vy=0;if(--f.br>0){f.g=Math.min(f.s.gm,f.g+(f.on?RG_GROUND*f.s.rg:RG_AIR*f.s.air)*gainK(f));return false}shoot(f,{ax:f.sx,ay:f.sy,ch:f.bc})}
 else if(c.fire&&!can&&!f.stun&&!f.cool&&f.g>=f.s.cost-(f.peer?.12:0)){const l=Math.hypot(c.ax,c.ay)||1;f.bs=Math.hypot(f.vx,f.vy);f.br=BRACE;f.bc=c.ch||0;f.sx=c.ax/l;f.sy=c.ay/l;f.sq=1;f.vx=f.vy=0;if(f.hu>=0)clearInput(f.hu);return true}
 else if(c.fire&&(can||!f.stun&&!f.cool)){f.bs=9;if(can){f.stun=0;f.hitT=0;f.uc=ucT(f);f.g=Math.max(f.s.cost,f.g);f.vx*=.25;f.vy*=.25;if(!W.guest){ev(4,f.x,f.y,f.i);if(f.s.shock){ev(7,f.x,f.y,f.i);blastAt(f.x,f.y,200,BASE_KNOCK*.8,8,f.i,0)}}}shot=shoot(f,c);if(f.hu>=0)clearInput(f.hu)}
 if(f.cl>0){f.cl--;f.cp--;f.vx=f.vy=0;f.g=Math.min(f.s.gm,f.g+RG_AIR*f.s.air);return shot} // さる: つかまっている
 f.vy+=G0*f.s.gr*(f.fl>0?.45:1);if(f.s.glide&&!f.on&&!f.stun)[f.vx,f.vy]=glide(f,f.vx,f.vy);if(!f.on&&f.s.rec<1&&f.hitT){f.vx*=f.s.rec;f.vy*=f.s.rec}
 const py0=f.y;f.x+=f.vx;f.y+=f.vy;f.g=Math.min(f.s.gm,f.g+(f.on?RG_GROUND*f.s.rg:RG_AIR*f.s.air)*gainK(f));
 const was=f.on;f.on=null;let tch=0; // tch: 台の横や裏にふれた
 for(const s of W.sol){if(s.thin&&(f.drop||f.vy<0||(was!==s&&py0>s.y-r_+3)||Math.abs(f.x-s.x)>s.w+8))continue;const px=clamp(f.x,s.x-s.w,s.x+s.w),py=clamp(f.y,s.y,s.y+s.h),dx=f.x-px,dy=f.y-py,d=Math.hypot(dx,dy);
  if(d>=r_+(was===s&&f.vy>=0?3:0))continue;
  if(f.y<=s.y&&Math.abs(dx)<r_*.6){if(f.vy>=(s.dy||0)-.5){f.y=s.y-r_*(Math.abs(dx)>0?Math.sqrt(1-(dx/r_)**2):1);
    if(f.vy>2.4){if(f.s.quake&&f.vy>4.6&&!W.guest&&!f.stun){W.shake=Math.max(W.shake,12);burst(f.x-60,s.y,6,'#d8b98a',4);burst(f.x+60,s.y,6,'#d8b98a',4);for(const o of W.fs)if(isFoe(o,f)&&!o.dead&&!o.out&&!o.inv&&o.on){knock(o,sg(o.x-f.x)*.45,-.9,BASE_KNOCK*.72,f.i,6);ev(3,o.x,o.y)}}
     if(f.vy>4){f.sq=.7;burst(f.x,s.y,4,'#ffffff',2,{g:0})}if(f.bb>0){f.vy=-Math.max(clamp(f.vy*1.3,8.8,12),f.vy*.92);f.vx*=1.08;if(!W.guest&&G.rate)f.rate=Math.min(150,f.rate+1)}else if(f.spk>0&&f.stun>0){f.vy*=-.9;f.spk=0;W.shake=Math.max(W.shake,10);burst(f.x,s.y,10,'#d8b98a',6)}else{f.vy*=-(f.s.bouncy||(f.s.cling===1?0:.34));if(f.s.cling===1)f.on=s;if(f.s.hop)f.bo=60}}else{f.vy=0;f.on=s}
    f.vx*=f.s.fr;if(dx)f.vx+=sg(dx)*.12}}
  else if(!s.thin&&d<.01){ // 速すぎて板の中に入ったら、いちばん近い面から外へ出す
   const L=f.x-(s.x-s.w),Q=s.x+s.w-f.x,T=f.y-s.y,U=s.y+s.h-f.y,m=Math.min(L,Q,T,U);tch=+(m!==T);if(m===T){f.y=s.y-r_;f.vy=-Math.abs(f.vy)*.3}else if(m===U){f.y=s.y+s.h+r_;f.vy=Math.abs(f.vy)*.4}else if(m===L){f.x=s.x-s.w-r_;f.vx=-Math.abs(f.vx)*.4}else{f.x=s.x+s.w+r_;f.vx=Math.abs(f.vx)*.4}}
  else{const l=d||1,nx=d?dx/l:0,ny=d?dy/l:-1;f.x=px+nx*r_;f.y=py+ny*r_;const vn=f.vx*nx+f.vy*ny;if(vn<0){tch=1;const e=f.s.bouncy?1.95:f.s.cling?1:1.45;f.vx-=e*vn*nx;f.vy-=e*vn*ny}}}
 if(f.s.cling){if(f.on){f.cp=CLING;if(f.on!==was&&f.s.cling===1)f.vx=0}else if(tch&&(f.cp??CLING)>0){f.cl=f.cp??=CLING;f.vx=f.vy=0;f.rot=0}} // さる: ふれたらピタッと止まる(カメレオンは cling:2。横と裏だけで、はりついている間は体がすける)
 f.rot+=f.on?f.vx/r_:f.vx*(f.hitT?.05:.012);if(f.on&&Math.abs(f.vx)<.35||!f.on&&!f.hitT){const w=Math.round(f.rot/6.283)*6.283;f.rot+=(w-f.rot)*.09}
 return shot}
function moveSol(){for(const s of W.sol)if(s.mv){const[x,y]=s.mv(W.t);s.dx=x-s.x;s.dy=y-s.y;s.x=x;s.y=y;for(const f of W.fs)if(f.on===s){f.x+=s.dx;f.y+=s.dy}}}
// ---------- 特技の部品 ----------
// 場に残るもの  0:こおり 1:砂けむり 2:粉 3:羽
function zone(k,f,x,y,l,cap){if(W.guest)return;W.zn.push({id:++W.zid,k,o:f.i,x,y,l,hm:0});const L=W.zn.filter(z=>z.k===k&&z.o===f.i&&z.l>0);if(L.length>cap)L[0].l=0}
function stepZones(){for(const z of W.zn){z.l--;if(z.k===3){let g=false;for(const s of W.sol)if(Math.abs(z.x-s.x)<s.w&&z.y>=s.y-12&&z.y<s.y+10)g=true;if(!g){z.y+=1.3;z.x+=Math.sin(z.l*.07)*1.6}}
  if(W.guest||z.l<=0)continue;
  if(z.k===7){const o=W.fs.find(f=>f.i===z.o);if(o&&!o.dead&&!o.out&&W.cd<50&&z.l%84===42){const p=spawnPoo(o,-1.571,.75,0,0,16);p.wk=.2;/* ふっとばしは、めっちゃ弱く(ユーザーの希望) */p.x=z.x;p.y=z.y-46;p.vx=R(-1.9,1.9);p.vy=-R(7,9.5)}
   if(W.fs.some(f=>!al(f.i,z.o)&&!f.dead&&!f.out&&!f.inv&&Math.abs(f.x-z.x)<rad(f)+12&&f.y>z.y-58-rad(f)*.5&&f.y<z.y+4&&Math.hypot(f.vx,f.vy)>4.5)){z.l=0;ev(8,z.x,z.y-24)}}
  else if(z.k===1){for(const p of W.ps)if(!al(p.o,z.o)&&p.l>0&&!p.st&&!p.pc&&Math.abs(p.x-z.x)<22+p.r*.5&&p.y<z.y+6&&p.y>z.y-100){p.l=0;z.l-=45;ev(3,p.x,p.y)}}
  else if(z.k>1)for(const f of W.fs){if(al(f.i,z.o)||f.dead||f.out||f.inv)continue;const d=Math.hypot(f.x-z.x,f.y-z.y);if(z.k===4){if(d<FART.r+rad(f)*.4&&z.l%6===0&&G.rate&&W.cd<50){f.rate=Math.min(150,Math.round((f.rate+1.2)*10)/10);f.by=z.o}}else if(z.k===2&&d<rad(f)+34&&f.rv<20){f.rv=RVT;z.l=Math.min(z.l,12)}else if(z.k===3&&d<rad(f)+22){f.fl=220;z.l=0;ev(3,z.x,z.y)}}}
 W.zn=W.zn.filter(z=>z.l>0)}
// 毎フレームの変化(残り時間、体の大きさ、こうら)
function tick(f){if(W.cd<50)f.lt++;if(f.nl&&f.nl.length&&!W.guest){f.nl=f.nl.map(v=>v-1).filter(v=>v>0);f.nd=f.nl.length}if(f.s.duck&&f.n<3&&!W.guest&&(f.dk=(f.dk||0)+1)>=DUCKT){f.dk=0;f.n++;ev(3,f.x,f.y-30)}if(f.ink>0&&!W.guest&&++f.it>=300){f.it=240;f.ink--} // スミは、うんちを5秒くらわなければ、1秒に1個ずつ消える
 if(f.di>0&&--f.di%60===0)f.di=0;if(f.tbc>0)f.tbc--;if(f.tb>0&&--f.tb%60===0&&!W.guest){if(f.tb)ev(3,f.x,f.y-20);else{ev(7,f.x,f.y,f.i);blastAt(f.x,f.y+14,150,BASE_KNOCK*1.5,24,f.tbo)}} // 時計ばくだん
 if(f.hl>0&&--f.hl===0&&!W.guest&&G.rate&&f.rate>0){f.rate=Math.max(0,Math.round((f.rate-f.s.heal)*10)/10);ev(10,f.x,f.y)}
 if(f.s.refl){const m=f.g>=f.s.gm-.05;if(m&&!f.fu)f.rf=18;f.fu=m} // カバ: 満タンになった瞬間から0.3秒、はじき返す
 for(const k of['gu','tk','spk','bo','bt','bi','rf','pl','fl','bb','rv','ch','rt'])if(f[k]>0)f[k]--;if(f.nt>0&&--f.nt===0&&!W.guest){if(f.s.rush)f.n=0;if(f.s.tusk)f.n=1}if(f.sl>0)f.sl--;if(f.s.plain){f.ink=f.rv=f.fl=f.ch=f.stk=f.tb=f.bb=f.pl=f.nd=0;f.nl=null}f.idle++;if(f.stt>0&&--f.stt===0)f.stk=0;const s=f.s;if(s.nap&&f.nz)f.slp=Math.min(NAP,f.slp+1); // 撃ってから次に撃つまでの時間でたまる(動いていても、空中でもよい)。3秒で満タン

 let t=s.sz0||1;if(s.deep)t=1.3-.38*deepOf(f);else if(s.eatg||s.gulpg)t+=(f.n||0)*(s.eatg||s.gulpg);else if(s.big)t=1+2*Math.min(1,f.lt/BIGT);else if(s.rsz)t=f.tz?f.tz/100:1;else if(s.puff)t=1+.5*clamp((f.g-3)/5,0,1);else if(s.snow)t=1+.4*clamp((Math.hypot(f.vx,f.vy)-5)/9,0,1);f.sz+=(t-f.sz)*(t>f.sz?.12:.05);
 f.sh=s.shell&&f.idle>75&&!f.stun?1:0;if(W.guest)return;
 if(s.fart&&W.cd<50&&f.lt%FART.every===0){zone(4,f,f.x,f.y,FART.life,2);ev(3,f.x,f.y+20)} // スカンクのおなら
 if(f.on&&s.dust&&Math.abs(f.vx)>3.5&&Math.abs(f.x-f.lx)>75){f.lx=f.x;zone(1,f,f.x,f.y+RAD,170,4)}
 if(s.tongue&&!f.stun&&!f.nt){const p=W.ps.find(p=>!al(p.o,f.i)&&p.l>0&&!p.pc&&Math.hypot(p.x-f.x,p.y-f.y)<145);if(p){p.l=0;f.n=Math.min(3,f.n+1);f.nt=80;ev(5,p.x,p.y,f.i)}}}
const INKN=8,inkUp=(f,o)=>{if(o&&o.s.ink||f.ink>0){f.ink=Math.min(INKN,f.ink+1);f.it=0}}; // スミがつく、ふえる
function near(f,x,y){let t=null,b=1e9;for(const o of W.fs)if(isFoe(o,f)&&!o.dead&&!o.out){const d=Math.hypot(o.x-x,o.y-y);if(d<b){b=d;t=o}}return t}
// まわりの相手をふっとばす
// マンモス: 最大まで大きくなると、うんち(爆発もふくむ)では2割の確率でしかふっとばない。ダメージは入る(ユーザーの希望)。体当たりではふつうにふっとぶ
const BIGK=.2,isMax=f=>!!f.s.big&&f.lt>=BIGT,knockP=(f,nx,ny,k,by,dmg,zap)=>isMax(f)&&Math.random()>=BIGK?graze(f,by,dmg):knock(f,nx,ny,k,by,dmg,zap);
// ヤマアラシ: 針が1本ささる(5秒。3本まで)
function needle(f){(f.nl=f.nl||[]).push(300);if(f.nl.length>3)f.nl.shift();f.nd=f.nl.length}
function blastAt(x,y,R0,k,dmg,by,pp=1){for(const f of W.fs){if(al(f.i,by)||f.dead||f.out||f.inv||f.bi>0)continue;const dx=f.x-x,dy=f.y-y,d=Math.hypot(dx,dy)||1;if(d<R0+rad(f)){const q=Math.hypot(dx/d,dy/d-.4)||1;(pp?knockP:knock)(f,dx/d/q,(dy/d-.4)/q,k*(1.1-.5*d/R0),by,dmg)}}}
const kickOf=f=>(G.mode===1?1+(f.rb||0)+(f.gd>0?.25:0):1)*KICK*(G.mode===1&&f.s.kick<1?.5+f.s.kick*.5:f.s.kick)*(f.s.rush?(f.n>2?1.55:1+f.n*.11):1)*(f.s.all&&f.g>=f.s.gm-.05?1.25:1);
const ownerOf=p=>W.fs.find(f=>f.i===p.o);
const power=(p,s)=>s.pw*(p.m||1)*(s.near?clamp(1.75-p.age*.045,.4,1.75):1)*(s.grow?clamp(.5+p.age*.014,.5,1.55):1);
// 巨大みかん: ふっとんだ相手の頭の上についていき、勢いが弱まったら(おそくとも50フレームで)、少し追いかけながら落ちる
function mikanMove(p){const t=W.fs.find(f=>f.i===p.tg&&!f.dead&&!f.out);if(!t){if(p.wait){p.wait=0;p.vx=0;p.vy=9}p.tg=-1;return}
 if(p.wait&&(p.age>=50||p.age>=22&&Math.hypot(t.vx,t.vy)<9)){p.wait=0;p.vy=9}
 if(p.wait){const y=Math.max(B.t+60,t.y-270);p.vx=clamp((t.x-p.x)*.3+t.vx,-32,32);p.vy=clamp((y-p.y)*.3,-32,32)}else p.vx=clamp((t.x-p.x)*.2,-9,9)}
// リスのドリル: まっすぐ上へのぼりながら、当たった相手をつきあげ続けて、最後に爆発する
const DRILL=36;function drill(p){p.age++;p.a+=.5;p.r=24;p.vx=0;p.vy=-7;p.y+=p.vy;if(W.guest)return;const o=ownerOf(p),w=o?o.s.pw:1;
 for(const f of W.fs){if(al(f.i,p.o)||f.dead||f.out||f.inv||f.bi>0||Math.abs(f.x-p.x)>rad(f)+30||Math.abs(f.y-p.y+18)>rad(f)+34)continue;
  f.hs=0;f.on=null;f.vy=p.vy+(p.y-34-f.y)*.12;f.vx=(p.x-f.x)*.15;if(p.age%6===1){inkUp(f,o);graze(f,p.o,2.4*w);f.stun=Math.max(f.stun,9);f.hitT=12;ev(3,f.x,f.y+24)}}
 if(p.age>=DRILL||p.y<B.t+40){p.l=0;ev(7,p.x,p.y,p.o);blastAt(p.x,p.y+24,105,BASE_KNOCK*(.35+.6*w),6*w,p.o)}}
// ピンポンガエル: 枠と足場ではね返る(p.b が残りの回数)
function pong(p){let h=0;const q=p.r*.7;if(p.x<B.l+CAM[0]+q&&p.vx<0||p.x>B.r-CAM[0]-q&&p.vx>0){p.vx*=-1;h=1}if(p.y<B.t+CAM[1]+q&&p.vy<0||p.y>B.b-CAM[2]-q&&p.vy>0){p.vy*=-1;h=1}
 for(const s of W.sol){const L=p.x-(s.x-s.w-12),A=s.x+s.w+12-p.x,T=p.y-(s.y-14),D=s.y+s.h+14-p.y,m=Math.min(L,A,T,D);if(m<=0)continue;if(m===T){p.y-=T;p.vy=-Math.abs(p.vy)}else if(m===D){p.y+=D;p.vy=Math.abs(p.vy)}else if(m===L){p.x-=L;p.vx=-Math.abs(p.vx)}else{p.x+=A;p.vx=Math.abs(p.vx)}h=1;break}
 if(h){p.b--;burst(p.x,p.y,5,'#ffffff',3,{g:0});if(!W.demo)SND.hov()}}
// イッカクのドリル: 当たった相手にくっついて、おしながら6フレームごとに当たる。5回目でふっとばす
function bore(p){p.age++;p.a+=.5;const v=Math.hypot(p.vx,p.vy)||1,ux=p.vx/v,uy=p.vy/v;if(W.guest){p.x+=p.vx;p.y+=p.vy;return}
 const f=W.fs.find(f=>f.i===p.tg),o=ownerOf(p),w=o?o.s.pw:1;if(!f||f.dead||f.out||f.inv||f.bi>0||p.age>1&&f.stun<=0||p.age>40){p.l=0;ev(3,p.x,p.y);return} // ウンキャンされたら終わり
 if(p.age%6===1){inkUp(f,o);if(++p.n5>=5){p.l=0;knockP(f,ux,uy-.35,BASE_KNOCK*(.35+.65*w)*1.1,p.o,4*w);ev(0,f.x,f.y,p.o);return}graze(f,p.o,2.8*w);ev(3,f.x-ux*rad(f),f.y-uy*rad(f))}
 f.hs=0;f.on=null;f.stun=Math.max(f.stun,9);f.hitT=12;f.vx=ux*3.6;f.vy=uy*3.6-G0*f.s.gr;p.x=f.x-ux*(rad(f)+p.r*.5);p.y=f.y-uy*(rad(f)+p.r*.5)}
function movePoo(p){const o=ownerOf(p),s0=o?o.s:CH[0],age=p.age;
 if(p.st===1||p.st===3){p.vx=p.vy=0;p.age++;if(p.age>1200)p.l=0;return} // うめたうんち(3はリスのドリル)
 if(p.st===5){drill(p);return}if(p.st===6){bore(p);return}if(p.st===7){sawRun(p);return}
 if(p.st===2){const s=W.sol.find(s=>Math.abs(p.x-s.x)<s.w+4&&Math.abs(p.y-(s.y-p.r*.62))<8);p.x+=p.vx;p.a+=p.vx*.05;if(++p.age>420)p.l=0;if(!s){p.st=0;p.vy=1}return} // ころがる
 // ダンゴムシ: 大きさがもとのままなら、置いてあるうんち。3秒たつと6方向へ(飛び散ったほうは20)
 if(s0.dango&&p.r===s0.pr){p.vx=p.vy=0;p.a+=.03;if(++p.age>=DANGO){p.l=0;burst(p.x,p.y,10,COL[p.o],4);if(!W.guest&&o){for(let i=0;i<6;i++){const a=i*Math.PI/3,q=spawnPoo(o,a,p.m||1,0,0,20);q.x=p.x+Math.cos(a)*14;q.y=p.y+Math.sin(a)*14-4;q.vx=Math.cos(a)*SHOT*1.1;q.vy=Math.sin(a)*SHOT*1.1}ev(3,p.x,p.y)}}return}
 if(p.st===4&&p.tg>=0)mikanMove(p);if(s0.wolf&&p.r===WPR){wolfMove(p,o);return}
 if(s0.spiral&&o&&!o.dead&&!o.out){p.a+=.09;p.age++;spin(p,o);if(p.x<B.l-p.r||p.x>B.r+p.r||p.y<B.t-p.r||p.y>B.b+p.r)p.l=0;return}
 p.x+=p.vx;p.y+=p.vy;p.vy+=s0.pg;p.a+=.09;p.age++;if(G.mode===3&&p.age>BRL){p.l=0;return} /* バトロワ: うんちは遠くまでは届かない */if(p.wait)return;
 if(s0.pong&&p.b>0)pong(p);
 if(p.x<B.l-p.r||p.x>B.r+p.r||p.y<B.t-p.r||p.y>B.b+p.r){p.l=0;return}
 if(s0.orb&&o&&!o.dead&&!o.out){const dx=p.x-o.x,dy=p.y-o.y;if(Math.hypot(dx,dy)<190){const a=Math.atan2(dy,dx)+.085,q=Math.min(82,52+age*2),nx=o.x+Math.cos(a)*q,ny=o.y+Math.sin(a)*q;p.vx=-Math.sin(a)*7;p.vy=Math.cos(a)*7;p.x=nx;p.y=ny;return}}
 if(s0.fall&&age>20){p.vy+=.3;p.vx*=.98} // スズメ: とちゅうから重くなって落ちる
 if(s0.twin&&p.r===32)p.vy-=s0.pg; // カニのたて: ゆっくり、まっすぐ
 if(s0.bomb&&p.r===46&&G.mode===1&&age>600){p.l=0;return}
 if(s0.bomb&&p.r===46)p.vy-=s0.pg; // マンボウ: 道づれうんちは、曲がらずにまっすぐ、ずっと同じ速さで進む
 if(s0.wave&&age){const v=Math.hypot(p.vx,p.vy),a=Math.atan2(p.vy,p.vx)+(Math.abs(p.id)%2?1:-1)*Math.cos(age*.16)*.13;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}
 if(s0.dna){const v=Math.hypot(p.vx,p.vy),q=(Math.abs(p.id)%2?1:-1)*Math.cos(age*.15)*.12,a=Math.atan2(p.vy,p.vx)+q;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}
 if(s0.shotg&&age>38){p.l=0;return}
 if(s0.rain&&p.r===s0.pr&&age>=24&&p.vy<-7){p.l=0;rainFall(o,p);return} // 上へ飛んだ矢は、雨になる
 if(s0.punch&&age>6){p.l=0;shock2(o,p);return}if(s0.coral&&p.r===16)p.vy+=.16;
 if(s0.spout&&(p.r===12||p.r===29))p.vy+=.15; // クジラ: 噴水のしずく(12=小さい、29=ふつう)
 // クジラ: 上で分かれて、ふつうのうんち3こ(ふつうに撃ったのと同じ強さ)と、小さいの7こ(gz: ％だけ入って、ふっとばない)
 if(s0.spout&&p.r===26&&(age>=28||p.y<B.t+50)){p.l=0;burst(p.x,p.y,12,'#bfe9ff',5);if(!W.guest&&o){for(let i=0;i<10;i++){const big=i===1||i===4||i===8,q=spawnPoo(o,0,(p.m||1)/.6*(big?1:.3),0,0,big?29:12);q.x=p.x;q.y=p.y;q.vx=(i-4.5)*.95+R(-.3,.3);q.vy=-R(2,4.5);if(!big)q.gz=1}ev(3,p.x,p.y)}return}
 if(s0.magic&&age===24){let t=null,bd=1100;for(const f of W.fs)if(!al(f.i,p.o)&&!f.dead&&!f.out){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<bd){bd=d;t=f}}if(t){for(const c of['#c99bff','#ffffff'])burst(p.x,p.y,8,c,3,{g:0});const v=Math.hypot(p.vx,p.vy);p.x=clamp(t.x-t.face*(rad(t)+95),B.l+40,B.r-40);p.y=clamp(t.y-14,B.t+40,B.b-40);const a=Math.atan2(t.y-p.y,t.x-p.x);p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;for(const c of['#c99bff','#ffe45c'])burst(p.x,p.y,8,c,3,{g:0})}} // マジシャン
 if(s0.turn&&age===26){let t=null,bd=900;for(const f of W.fs)if(!al(f.i,p.o)&&!f.dead&&!f.out){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<bd){bd=d;t=f}}if(t){const v=Math.hypot(p.vx,p.vy)*1.15,a=Math.atan2(t.y-p.y,t.x-p.x);p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;burst(p.x,p.y,4,'#ffffff',2,{g:0})}}
 if(s0.split&&age===30&&!p.sp){p.l=0;if(!W.guest&&o)for(const k of[-.38,0,.38]){const q=spawnPoo(o,Math.atan2(p.vy,p.vx)+k,(p.m||1)*.68,0,0,20);q.x=p.x;q.y=p.y;q.sp=1;q.age=31}burst(p.x,p.y,8,COL[p.o],4);return}
 if(s0.cheese){const t=W.fs.find(f=>f.ch>0&&f.co===p.o&&!f.dead&&!f.out);if(t){p.cz=1;const v=Math.hypot(p.vx,p.vy);let e=Math.atan2(t.y-p.y,t.x-p.x)-Math.atan2(p.vy,p.vx);e=Math.atan2(Math.sin(e),Math.cos(e));const n=Math.atan2(p.vy,p.vx)+clamp(e,-.06,.06);p.vx=Math.cos(n)*v;p.vy=Math.sin(n)*v}}
 if(s0.mine){p.vx*=.95;p.vy=p.vy*.95+Math.sin(p.a)*.012}
 if(s0.grow)p.r=Math.min(50,17+age*.5);
 const hm=s0.last&&p.r>60?.022:s0.hom;if(hm&&age>8&&age<(s0.last?260:170)){let t=null,bd=s0.last?1200:620;for(const f of W.fs)if(!al(f.i,p.o)&&!f.dead&&!f.out){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<bd){bd=d;t=f}}if(t){const v=Math.hypot(p.vx,p.vy),a=Math.atan2(p.vy,p.vx);let e=Math.atan2(t.y-p.y,t.x-p.x)-a;e=Math.atan2(Math.sin(e),Math.cos(e));const n=a+clamp(e,-hm,hm);p.vx=Math.cos(n)*v;p.vy=Math.sin(n)*v}}
 if(s0.boo&&!(s0.nk&&p.r===30)&&age>20&&o&&!o.dead&&!o.out){const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||1;p.vx=(p.vx+dx/d*.5)*.985;p.vy=(p.vy+dy/d*.5)*.985;if(age>34&&d<RAD+p.r){p.l=0;if(!W.guest)o.g=Math.min(o.s.gm,o.g+.5)}}
 if(!s0.ghost&&!(s0.bomb&&p.r===46))for(const s of W.sol)if(Math.abs(p.x-s.x)<s.w+8&&p.y>s.y-10&&p.y<s.y+s.h+10){
  const top=p.vy>0&&p.y<s.y+(p.age<4?30:16)&&Math.abs(p.x-s.x)<s.w;
  if(s0.saw){sawOn(p,s);return}if(s0.coral&&s.thin&&p.vy<0)continue;
  if(top&&s0.coral&&p.r!==16){p.l=0;if(!W.guest&&o){zone(7,o,p.x,s.y,900,3);ev(3,p.x,s.y-10)}return}
  if(s.thin&&(p.st===4||s0.cheese&&p.cz||s0.spout||s0.rain&&(p.r===22||p.vy<0)||s0.hom&&age>8))continue; // うすい板を通りぬける: 巨大みかん、チーズへ曲がるうんち、クジラのしずく、ハチの追いかけるうんち(板で止まると、戦場でだけとても弱くなるため)
  if(top&&s0.bury){p.st=1;p.age=0;p.y=s.y-3;p.vx=p.vy=0;const L=W.ps.filter(q=>q.o===p.o&&q.st===1&&q.l>0);if(L.length>4)L[0].l=0;return}
  if(top&&s0.nut){p.st=3;p.age=0;p.y=s.y-3;p.vx=p.vy=0;const L=W.ps.filter(q=>q.o===p.o&&q.st===3&&q.l>0);if(L.length>4)L[0].l=0;return}
  if(top&&s0.roll){p.st=2;p.y=s.y-p.r*.62;p.vx=(sg(p.vx)||1)*clamp(Math.abs(p.vx),3.4,6);p.vy=0;return}
  if(p.b>0&&p.vy>0&&p.y<s.y+14){p.b--;p.vy=-Math.max(4.5,p.vy*.8);p.y=s.y-12}else{p.l=0;burst(p.x,Math.min(p.y,s.y),7,pooC(p.o),3);if(s0.boom&&!W.guest)blast(p)}}}
function moveFx(){for(const p of W.fx){if(p.f){p.x2+=p.f.x-p.x;p.y2+=p.f.y-p.y;p.x=p.f.x;p.y=p.f.y}p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.vy+=p.g;p.l-=p.d}W.fx=W.fx.filter(p=>p.l>0);if(W.fx.length>380){let n=W.fx.length-380;W.fx=W.fx.filter(p=>!(n>0&&(p.k==='dot'||p.k==='box')&&n--))}}
// 爆発: まわりの相手も飛ばす
function blast(p){const o=ownerOf(p),w=(o?o.s.pw:1)*(p.m||1);ev(9,p.x,p.y,p.o);blastAt(p.x,p.y,300,BASE_KNOCK*(.35+.65*w)*.88,8.5*w,p.o)}
const Z={fire:false,ax:0,ay:0};
// 向きが数でない入力は、捨てる(1つ入ると、体当たりで全員にうつって、試合がこわれる)
function control(f){const q=control_(f);return q&&(!q.fire||isFinite(q.ax)&&isFinite(q.ay)&&(q.ch===undefined||isFinite(q.ch)))?q:Z}
function control_(f){if(W.cd>49||W.over||f.fin)return Z;if(f.hu>=0)return human(f.hu,f);if(f.peer)return remote(f);return G.mode?modeThink(f):think(f)}
const teamPt=t=>G.mode===2||G.mode===4?W.sc[t]:W.fs.reduce((n,f)=>n+(W.tm[f.i]===t?f.ko-f.fall:0),0); // 時間制のチームの点
function step(){W.t++;if(G.mode&&!W.demo&&rpT()>=0){rpTick();modeStep();moveFx();return} /* リプレイ中は、試合を止める */if(W.cd>0){W.cd--;if(!W.demo){if(W.cd%26===23&&W.cd>50&&W.cd<128)SND.cnt(Math.ceil((W.cd-50)/26));if(W.cd===49)SND.go()}}
 moveSol();
 for(const f of W.fs){if(f.dead)continue;if(f.p2&&--f.p2.t<=0){const q=f.p2;f.p2=null;ev(18,q.x,q.y,f.i);blastAt(q.x,q.y,62,BASE_KNOCK*(.3+.4*f.s.pw),7*f.s.pw,f.i)}if(f.ec&&--f.ec.t<=0){if(!f.out)spawnPoo(f,f.ec.a,f.ec.m||.8);if(--f.ec.n>0)f.ec.t=6;else f.ec=null}
  if(f.out>0){if(--f.out===0){const q=W.sol[0];f.x=outX(f)??q.x+R(-80,80);f.y=outY(f)-400-REVH;f.vx=f.vy=f.rot=0;f.stun=f.hs=0;f.inv=120;f.land=1;f.frz=REVD;f.pf=0;f.br=0;f.on=null;f.hitT=0;f.n=n0(f.s);f.sl=0;f.p2=null;f.fu=false;f.tz=f.di=f.tb=f.tbc=f.nz=f.hl=f.bo=f.bt=f.bi=f.rf=f.nb=f.nt=f.lt=f.ink=f.pl=f.fl=f.bb=f.rv=f.ch=f.rt=f.hold=f.idle=f.stk=f.stt=f.slp=f.cl=f.th=f.dr=f.dl=f.nd=0;f.mem=f.nl=f.dp=null;f.fan=0;f.cp=CLING;f.sz=f.s.sz0||1;if(f.hu>=0)clearInput(f.hu,true);f.g=f.s.gm;f.rate=G.rate?0:100;f.by=-1;f.hc++}continue}
  if(f.hs>0){f.hs--;continue}
  tick(f);body(f,control(f));if(G.mode)gimmick(f);if(f.nb>0){if(f.stun>0)f.nb=0;else{f.nb--;neckHit(f)}}if(f.sl>0)slash(f);if(f.s.kickp)kickPoo(f);
  if(f.x<B.l||f.x>B.r||f.y<B.t||f.y>B.b){if(W.over||f.inv&&(f.land||f.y<B.t)&&!G.mode){/* 復活して着地するまでは、連打していても枠の外に出ない。復活の無敵が残っている間は、上へ出ても死なない */f.x=clamp(f.x,B.l,B.r);f.y=clamp(f.y,B.t,B.b);f.vx*=-.5;f.vy*=-.5}else if(G.mode){if(!(f.frz>0||f.pf>0))modeOut(f)}else miss(f)}}
 stepZones();
 for(const p of W.ps){if(p.l<=0)continue;movePoo(p);if(p.l<=0||p.wait||p.st===5||p.st===6)continue;
  if(ownerOf(p)?.s.prc)for(const f of W.fs)if(f.s.orb&&!al(f.i,p.o)&&!f.dead&&!f.out&&Math.hypot(p.x-f.x,p.y-f.y)<82+p.r)for(const q of W.ps)if(q.o===f.i&&q.l>0&&Math.hypot(q.x-f.x,q.y-f.y)<110){q.l=0;ev(3,q.x,q.y)} // とっしんうんちは、まわる護衛をまとめて消す
  for(const q of W.ps)if(q!==p&&!al(q.o,p.o)&&q.l>0&&Math.hypot(p.x-q.x,p.y-q.y)<(p.r+q.r)*.8){const cp=coralP(p),cq=coralP(q);if(cp||cq){if(cq){q.l=0;ev(3,q.x,q.y)}if(cp){p.l=0;ev(3,p.x,p.y);break}continue} /* サンゴのうんちは、だれかのうんちに当たると消えて、相手のうんちは残る(ユーザーの希望) */const lp=lightP(p),lq=lightP(q);if(lp||lq){if(lp&&!lq&&q.r>=BIGR){p.l=0;ev(3,p.x,p.y);break}if(lq&&!lp&&p.r>=BIGR){q.l=0;ev(3,q.x,q.y)}continue}
   const a=ownerOf(p),b=ownerOf(q),A=a&&a.s.prc||p.pc,C=b&&b.s.prc||q.pc;if(p.hw>W.t||q.hw>W.t)continue;const kp=!C&&orbKeep(p),kq=!A&&orbKeep(q);if((!A||C)&&!(p.st>3&&p.st<7)&&!isBomb(p)&&!kp)p.l=0;if((!C||A)&&!(q.st>3&&q.st<7)&&!isBomb(q)&&!kq)q.l=0;ev(3,(p.x+q.x)/2,(p.y+q.y)/2);break}
  if(p.l>0&&!(p.hw>W.t))for(const f of W.fs){if(al(f.i,p.o)||f.dead||f.out||f.inv||p.hm>>f.i&1)continue;const dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy);if(d>rad(f)+p.r*.82)continue;if(G.mode===3){p.l=0;brOut(f,p);break}
   if(f.bi>0){if(isBomb(p))p.hm|=1<<f.i;else if(!orbKeep(p))p.l=0;ev(3,p.x,p.y);break}
   if(p.st===3){p.st=5;p.age=0;ev(3,p.x,p.y);break} // ふまれたら、ドリルになる
   if(p.st===1){inkUp(f,ownerOf(p));const q=ownerOf(p),w=q?q.s.pw:1;p.l=0;ev(7,p.x,p.y,p.o);blastAt(p.x,p.y+20,95,BASE_KNOCK*(.45+.75*w),11*w,p.o);break} // うめうんち
   if(f.s.top&&topHit(f,p)){if(isBomb(p))p.hm|=1<<f.i;else if(!orbKeep(p))p.l=0;ev(3,p.x,p.y);break} // アーケロン: 上からは、こうらでふせぐ。横と下からは1.6倍きく(ユーザーの希望)
   if(f.s.gulpg&&(f.n||0)<GULPN&&!(f.gu>0)&&(p.x-f.x)*f.face>0){p.l=0;f.n=(f.n||0)+1;f.g=Math.min(f.s.gm,f.g+1);f.gu=30;ev(12,p.x,p.y,f.i);break} // サルコスクス: 前から来たうんちは食べる。最大(20こ)になったら、もう食べられない。食べると、うんちゲージが1回復(ユーザーの希望)
   if(f.s.duck&&f.n>0){f.n--;f.dk=0;if(isBomb(p))p.hm|=1<<f.i;else if(!orbKeep(p))p.l=0;f.hc++;ev(3,p.x,p.y);break} // 子アヒルが身代わり(マンボウの道づれうんちは、そのまま通りすぎる)
   if(f.s.bat&&f.bt>0&&!f.stun&&Math.hypot(f.vx,f.vy)>3.5&&f.vx*dx+f.vy*dy<0){p.o=f.i;p.id=++W.pid;p.age=0;p.m=1.2;p.st=0;p.kx=1;p.sp=0;p.vx*=-1.3;p.vy*=-1.3;p.r=f.s.pr;ev(3,p.x,p.y);break} // 打ち返し
   if(f.rf>0){p.o=f.i;p.id=++W.pid;p.age=0;p.m=1.1;p.st=0;p.kx=1;p.vx*=-1.25;p.vy*=-1.25;p.r=f.s.pr;ev(3,p.x,p.y);break}
   if(isWolf(p)){const q=f.s.def*(f.s.top?1.6:1)*(f.s.gulpg&&(p.x-f.x)*f.face<=0?1.5:1);p.hm|=1<<f.i;knockP(f,sg(p.vx)*.86,-.5,BASE_KNOCK*1.1*q,p.o,13*q);ev(0,f.x,f.y,p.o);continue} // オオカミの巨大うんち: つきぬけて、ほかの相手にも当たる
   const v=Math.hypot(p.vx,p.vy)||1,o=W.fs.find(q=>q.i===p.o);let nx=p.vx/v+dx/(d||1)*.8,ny=p.vy/v+dy/(d||1)*.8-.45;const m=Math.hypot(nx,ny)||1;
   const pw=(o?power(p,o.s)*(o.s.hi?clamp(.8+(f.y-o.y)/330,.75,1.6):1):1)*f.s.def*(f.sh?.6:1)*(p.st===2?.75:1)*(o&&o.s.reap?reapK(f):1)*(f.s.top&&!topHit(f,p)?1.6:1)*(f.s.gulpg&&(p.x-f.x)*f.face<=0?1.5:1);nx/=m;ny/=m;if(o&&o.s.lift&&!f.s.plain){nx*=.3;ny=-1}if(o&&o.s.pull&&!f.s.plain){const ex=o.x-f.x,ey=o.y-f.y,q=Math.hypot(ex,ey)||1;nx=ex/q;ny=ey/q-.35}
   if(o&&o.s.stick&&!f.s.plain){inkUp(f,o);graze(f,p.o,10*pw);f.so=p.o;f.stt=720;if(++f.stk>=3){f.stk=0;ev(7,f.x,f.y,p.o);blastAt(f.x-nx*30,f.y-ny*30+8,110,BASE_KNOCK*(.5+.95*pw),13*pw,p.o)}p.l=0;ev(3,p.x,p.y);break} // くっつく
   if(o&&o.s.mikan&&p.st!==4&&++o.n>=3){o.n=0;const q=spawnPoo(o,Math.PI/2,2,0,0,54);q.x=f.x+nx*40;q.y=Math.max(B.t+60,f.y-340);q.vx=0;q.vy=0;q.st=4;q.tg=f.i;q.wait=1} // 巨大みかん
   if(o&&o.s.clock&&!(f.tb>0)&&!f.s.plain){inkUp(f,o);graze(f,p.o,8*pw);f.tb=TBT;f.tbo=p.o;f.tbc=20;p.l=0;ev(3,p.x,p.y);break} // カッコウ: 時計ばくだんがくっつく
   if(o&&o.s.drl){p.st=6;p.tg=f.i;p.age=0;p.n5=0;p.vx=p.vx/v*3.6;p.vy=p.vy/v*3.6;break} // イッカク
   if(o&&o.s.boom){inkUp(f,o);p.l=0;blast(p);break} // きょうりゅう: 当たった相手もふくめて、爆発の範囲で攻撃する
   if(o&&o.s.nk&&p.r!==30||p.gz||o&&o.s.spiral&&!(p.wk>0))graze(f,p.o,10*pw);else knockP(f,nx,ny,BASE_KNOCK*(.35+.65*pw)*(p.wk||1)*(p.kx||1)*(o?o.s.pk:1),p.o,p.st===4?0:10*pw,o&&!f.s.plain?o.s.zap:1);if(o){inkUp(f,o);if(o.s.punch)shock2(o,p);if(o.s.wolf&&++o.n>=3){o.n=0;wolfCall(o,f)}if(o.s.chick&&!p.gz&&o.n<3){o.n++;ev(3,o.x-o.face*30,o.y)}if(o.s.ndl)needle(f);if(o.s.pull){f.pl=50;f.po=o.i}if(o.s.cheese&&!(f.ch>0)){f.ch=180;f.co=o.i}o.cb=(o.cb||0)+1;if(o.s.lose&&!f.s.plain)f.g=Math.max(0,f.g-o.s.lose)}if(f.s.gulp)f.g=Math.min(f.s.gm,f.g+f.s.gulp);if(o&&o.s.drain&&!f.s.plain&&f.g>=1){f.g--;o.g=Math.min(o.s.gm,o.g+1)}if(p.pc&&o&&(o.s.thru||isBomb(p)))p.hm|=1<<f.i;else if(!orbKeep(p))p.l=0;ev(0,f.x,f.y,p.o);break}}
 W.ps=W.ps.filter(p=>p.l>0);ram();if(G.mode&&!W.demo)modeStep();moveFx();if(W.over)W.over++;
 if(!G.mode&&W.tl>0&&W.cd<50&&!W.over&&--W.tl===0){W.over=1;{const T=W.tm&&[0,1].map(teamPt);W.order=[...W.fs].sort((a,b)=>(T?T[W.tm[b.i]]-T[W.tm[a.i]]||W.tm[a.i]-W.tm[b.i]:0)||(b.ko-b.fall)-(a.ko-a.fall)||a.fall-b.fall)}SND.win(1)}}
// 体当たり: 速さがのると爆発して両方飛ぶ。速かったほうは少しだけ飛びにくい
const rg_=f=>(f.s.rage&&G.rate?1+Math.min(1,f.rate*.008):1)*(f.s.deep?.6+.75*deepOf(f):1);
function ram(){const L=W.fs.filter(f=>!f.dead&&!f.out);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);const rr_=rad(a)+rad(b);if(d>=rr_||a.th>0||b.th>0||a.dr>0||b.dr>0||a.dl>0||b.dl>0)continue;if(d<.1){dx=1;d=1}
  const nx=dx/d,ny=dy/d,ov=(rr_-d)/2;a.x-=nx*ov;b.x+=nx*ov;if(!a.on)a.y-=ny*ov;if(!b.on)b.y+=ny*ov;
  if(!a.inv&&!b.inv)for(const[p,q]of[[a,b],[b,a]])if(p.tb>0&&!p.tbc&&!(q.tb>0)){q.tb=p.tb;q.tbo=p.i;q.tbc=30;p.tb=0;p.tbc=30;ev(3,(a.x+b.x)/2,(a.y+b.y)/2);break} // 時計ばくだんは、ぶつかるとうつる
  const va=Math.max(0,a.vx*nx+a.vy*ny),vb=Math.max(0,-(b.vx*nx+b.vy*ny)),rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel<=0||a.inv||b.inv||a.hs>0&&b.hs>0)continue; /* 2匹とも当たって止まっている間は、もう一度ぶつからない(何匹もくっつくと、止まる時間がつけ直されて、ずっと固まっていた) */
  if(rel<1.6||al(a.i,b.i)){const q=rel*.95;a.vx-=nx*q;a.vy-=ny*q;b.vx+=nx*q;b.vy+=ny*q;continue}
  const pow=clamp(1.2+rel*.98,2.6,18), // ぶつかった速さに比例
   adv=(va-vb)/(va+vb+.01),up=-.62;
  let ka=pow*(1-adv*.24)*b.s.ram*rg_(b)*(b.s.thorn&&adv>.1?1.28:1),kb=pow*(1+adv*.24)*a.s.ram*rg_(a)*(a.s.thorn&&adv<-.1?1.28:1);
  const zk=f=>1+(f.sz-1)*(f.s.deep?0:f.s.big?.25:f.s.sz0?.12:.8);kb*=zk(a)*(a.rt>0?1.4:1);ka*=zk(b)*(b.rt>0?1.4:1);if(a.sh){ka*=.25;kb=Math.max(kb,7)*1.45}if(b.sh){kb*=.25;ka=Math.max(ka,7)*1.45} // 大きさ、大ばくそう、こうら
  if(G.mode===1){if(a.gd>0)kb*=1.5;if(b.gd>0)ka*=1.5}let pull=0;if(a.bo>0&&adv>-.2){kb*=1.4;a.bo=0;pull=1}if(b.bo>0&&adv<.2){ka*=1.4;b.bo=0;pull=1} // エビ: はねたあとの体当たりは1.4倍
  if(a.s.pull&&b.pl>0&&b.po===a.i){kb*=1.3;b.pl=0;pull=1}if(b.s.pull&&a.pl>0&&a.po===b.i){ka*=1.3;a.pl=0;pull=1} // タコ: 引きよせている相手への体当たりは1.3倍
  for(const[f,q]of[[a,adv],[b,-adv]])if(f.s.eatg&&q>0&&f.n<8){f.n++;ev(12,f.x+nx*30*(f===a?1:-1),f.y,f.i)}
  for(const[f,q]of[[a,adv],[b,-adv]])if(f.s.rush&&q>0&&f.nt<340){f.n=Math.min(3,f.n+1);f.nt=360}
  const L2=(x,y)=>{const m=Math.hypot(x,y)||1;return[x/m,y/m]},A=L2(-nx,-ny+up),C=L2(nx,ny+up);
  a.vx*=.2;a.vy*=.2;b.vx*=.2;b.vy*=.2;if(b.s.rlift){A[0]*=.25;A[1]=-1}if(a.s.rlift){C[0]*=.25;C[1]=-1}
  for(const[f,o,q,D,n]of[[a,b,adv,C,nx],[b,a,-adv,A,-nx]])if(q>0){ // クワガタ: 下へたたき落とす(地面にいる相手や、地面にぶつかった相手は、はずんで高く飛ぶ)。サソリ: 後ろへ投げる
   if(f.s.rdrop){const g=o.on&&!o.on.thin;D[0]*=.25;D[1]=g?-1:1;const m=g?1.15:1.3;if(!W.guest)o.spk=50;if(f===a)kb*=m;else ka*=m}
   if(f.s.rback){const u=Math.abs(n)>.25?sg(n):f.face;D[0]=-u*.86;D[1]=-.5;o.x=f.x-u*rr_*.75;o.y=f.y-rr_*.75;o.on=null}}
  {const g=a.s.roll2&&adv>0&&!a.nb&&!b.nb?a:b.s.roll2&&adv<0&&!a.nb&&!b.nb?b:null,t=g===a?b:a;if(g){g.dr=ROLL;g.dt=t.i;t.dl=ROLL;g.dx=(a.x+b.x)/2;g.dy=(a.y+b.y)/2;const u=g===a?1:-1;g.dp={nx:nx*u,ny:ny*u,k:[[a,A[0],A[1],ka*a.s.rdef*(adv>.1?a.s.butt:1),b.i,ka*(adv>0?.6:1.1)],[b,C[0],C[1],kb*b.s.rdef*(adv<-.1?b.s.butt:1),a.i,kb*(adv<0?.6:1.1)]]};a.hc++;b.hc++;a.stun=b.stun=a.hs=b.hs=0;if(!W.guest)ev(12,g.dx,g.dy);continue}}
  // ライオン(ユーザーの希望): 10秒に1回、体当たりでかみつく。自分は何もくらわず、相手だけが弱く飛ぶ
  const bt=a.s.bite&&adv>0&&!(a.tk>0)?a:b.s.bite&&adv<0&&!(b.tk>0)?b:null;if(bt){bt.tk=HUNT;if(bt===a)kb*=BITEK;else ka*=BITEK;bt.hc++;if(!W.guest)ev(12,a.x+nx*30,a.y+ny*30)}
  DK='rd';if(!a.nb&&bt!==a)knock(a,A[0],A[1],ka*a.s.rdef*(adv>.1?a.s.butt:1),b.i,ka/(bt===b?BITEK:1)*(adv>0?.6:1.1));if(!b.nb&&bt!==b)knock(b,C[0],C[1],kb*b.s.rdef*(adv<-.1?b.s.butt:1),a.i,kb/(bt===a?BITEK:1)*(adv<0?.6:1.1));DK='pd';for(const[f,o,q]of[[a,b,adv],[b,a,-adv]])if(f.s.ndl&&q>0&&!W.guest){needle(o);ev(11,(a.x+b.x)/2,(a.y+b.y)/2)}
  for(const[f,o,q]of[[a,b,adv],[b,a,-adv]])if(f.s.hunt&&q>0&&!(f.tk>0)){f.tk=HUNT;f.th=40;f.tt=o.i;f.stun=f.hs=f.hitT=0;f.vx=f.vy=0}if(a.s.rlift){a.stun=Math.min(a.stun,b.stun>>1);a.hs=Math.min(a.hs,b.hs>>1)}if(b.s.rlift){b.stun=Math.min(b.stun,a.stun>>1);b.hs=Math.min(b.hs,a.hs>>1)}if(a.s.juggle&&adv>-.2)b.bb=340;if(b.s.juggle&&adv<.2)a.bb=340;ev(pow>6.5||pull?1:3,(a.x+b.x)/2,(a.y+b.y)/2)}}
// マンボウの道づれ。レース、サッカー、バレーで場外に出たときも出す(modes.js の modeOut)。レースはコースが長いので、下からは上へ、上からは下へばらまいて、10秒で消える
function bombs(f){const x=clamp(f.x,B.l,B.r),y=clamp(f.y,B.t,B.b);ev(7,x,y,f.i);const c=G.mode===1?(y<-200?1:-1)*Math.PI/2:Math.atan2(-120-y,-x);for(let i=0;i<BOMB.n;i++){const a=c+R(-1.45,1.45),p=spawnPoo(f,a,BOMB.m/f.s.pw,0,0,46),v=R(1.5,2.9)*(G.mode===2?3:1)/* サッカーは3倍の速さ(ユーザーの希望) */;p.pc=1;p.x=x;p.y=y;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}}
// 弱い道づれ(バレーだけ。場外に出たときの30ことは別に出る。ユーザーの希望: 10秒ごとに、弱いのを30こ)。小さくて、ふつうのうんちの半分の強さ。床や、ほかのうんちに当たると消える
function bombsW(f){ev(3,f.x,f.y,f.i);for(let i=0;i<BOMB.n;i++){const a=-Math.PI/2+R(-1.5,1.5),p=spawnPoo(f,a,.5/f.s.pw,0,0,27),v=R(1.8,3.6);p.x=f.x;p.y=f.y-10;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}}
function miss(f){if(f.s.bomb)bombs(f); // 死んだ場所から、でかいうんちを30こばらまく(ユーザーの希望: 強さは前のまま、曲がらない、消せない、つきぬける、ずっとゆっくり進む)
 const top=clamp(f.y,B.t,B.b)<=B.t+5; // 上に飛んだときは、星になる(画面にぶつかる)演出が終わってから復活する
 ev(2,clamp(f.x,B.l,B.r),clamp(f.y,B.t,B.b),f.i);const k=W.fs.find(o=>o.i===f.by);if(k&&k!==f)k.ko++;f.fall++;if(!G.rule)f.stock--;f.ec=null;if(f.hu>=0)clearInput(f.hu);f.x=0;f.y=-400;f.vx=f.vy=0;
 if(f.stock>0){f.out=top?80:42;return}f.dead=true;W.order.unshift(f);const live=W.fs.filter(o=>!o.dead);
 if((W.tm?new Set(live.map(o=>W.tm[o.i])).size:live.length)<2&&!W.over&&!W.demo){W.order.unshift(...live);if(W.tm){const t=W.tm[W.order[0].i];W.order=[...W.order.filter(o=>W.tm[o.i]===t),...W.order.filter(o=>W.tm[o.i]!==t)]}W.over=1;SND.win()}}
// ---------- CPU: 撃つと今の勢いは消えるので、反動だけで届く向きを選ぶ ----------
const floorAt=(x,y,m=0)=>W.sol.find(s=>Math.abs(x-s.x)<s.w+m&&s.y>y-6);
// このまま動けないと場外に出るか。出るなら出る方向を返す
function willBurst(f,extra=14){if(G.mode)return'';let x=f.x,y=f.y,vx=f.vx,vy=f.vy;for(let i=f.stun+extra;i>0;i--){vy+=G0*f.s.gr;if(f.s.rec<1){vx*=f.s.rec;vy*=f.s.rec}x+=vx;y+=vy;if(x<B.l)return'l';if(x>B.r)return'r';if(y<B.t)return't';if(y>B.b)return'b';const s=vy>0&&W.sol.find(s=>Math.abs(x-s.x)<s.w&&y>s.y-RAD&&y-vy<=s.y-RAD+2);if(s)return''}return''}
// ウンキャンの使いどころ: ①バーストしそう ②今撃てば倒せそう、のときだけ
function ucanPlan(f,lv){if(f.uc>0||f.hs>0)return Z;const d=willBurst(f);
 if(d){if(Math.random()>[.05,.16,.4][lv])return Z;const m=W.sol[0],tx=clamp(f.x*.4,-m.w*.7,m.w*.7),ex=tx-f.x,ey=d==='t'?220:(f.y>-60?-260:-40),q=Math.hypot(ex,ey)||1;return{fire:true,ax:-ex/q,ay:-ey/q}}
 let t=null,bd=1e9;for(const o of W.fs)if(isFoe(o,f)&&!o.dead&&!o.out&&!o.inv){const q=Math.hypot(o.x-f.x,o.y-f.y);if(q<bd){bd=q;t=o}}
 if(!t||f.s.nk||!G.rate&&!lv||bd>[150,210,260][lv]||Math.random()>[.02,.1,.28][lv])return Z;
 // 当てたときの飛ぶ速さから、場外まで届くかを見積もる
 const dx=t.x-f.x,dy=t.y-f.y,k=BASE_KNOCK*(.35+.65*f.s.pw*t.s.def)*(G.rate?.52+t.rate*.0101:1)*G.kb/t.s.wt,room=dx>0?B.r-t.x:t.x-B.l,st=clamp(3+k*2.9,5,80)*t.s.stn;
 if(k*st<room*.95||t.rate<(G.rate?45:0))return Z;const back=f.x-sg(dx)*200;if(!floorAt(back,f.y)&&Math.abs(f.x)>W.sol[0].w)return Z;return{fire:true,ax:f.s.fwd?-dx:dx,ay:f.s.fwd?-dy:dy}}
// ---------- CPU: キャラごとの得意な戦い方(特技の数字から決める) ----------
// lo/hi:うんちを撃つ距離 ram:体当たりの好み wt:撃つ間隔 keep:残しておく数 brave:落ち着きにくさ(大きいほど強気)
const TACS=new WeakMap();
function tac(s){let q=TACS.get(s);if(q)return q;q={lo:0,hi:560,ram:s.ram**3,wt:clamp(s.cd/14,.45,1.15),keep:0,brave:1};
 if(s.mine||s.orb)q.hi=230;if(s.dango){q.hi=270;q.ram*=1.4}if(s.cnt>4)q.hi=330;if(s.ray)q.hi=s.cnt>1?620:760;if(s.hom||s.turn||s.magic||s.pong)q.hi=700;if(s.wave)q.hi=500;if(s.boo)q.hi=400;if(s.bolt)q.hi=850;
 if(s.pg>.05)q.hi=Math.min(620,(SHOT*s.sh)**2/s.pg*.92);
 if(s.near)q.hi=190;if(s.cnt===5&&s.way<.2)q.hi=270;       // 近いほど強い → ふところに入る
 if(s.grow){q.lo=190;q.hi=620}if(s.acc)q.hi=700;if(s.split)q.lo=170;if(s.turn)q.lo=150; // 飛ぶほど強い・途中で変わる → 離れて撃つ
 if(s.butt<1)q.ram*=1.2;if(s.rlift)q.ram*=1.8;if(s.rdrop||s.rback)q.ram*=1.7;if(s.thorn)q.ram*=1.3;if(s.rdef<1)q.ram*=1.5;if(s.fr>.975)q.ram*=1.3;if(s.kick>1.1)q.ram*=1.05;if(s.bouncy)q.ram*=1.4;if(s.orb)q.ram*=1.8;if(s.juggle||s.rush||s.snow||s.puff||s.neck)q.ram*=1.5;if(s.back)q.ram*=1.4; // 体当たりが得意
 if(s.root<1||s.near||s.still)q.ram*=.7;if(s.chg)q.keep=.96;if(s.refl)q.keep=.75;if(s.all)q.keep=.99;if(s.puff)q.keep=.6;if(s.shell)q.wt*=1.3; // ためておくと強い
 if(s.punch)q.hi=122;if(s.sick)q.ram*=1.5;if(s.saw)q.hi=620;if(s.kickp)q.hi=330;if(s.tail)q.hi=520;if(s.tuna)q.ram*=1.3;if(s.eatg)q.ram*=2;if(s.gulpg)q.ram*=1.3;if(s.spiral)q.hi=360;if(s.rain)q.hi=680; // 2027-01-01 の13匹
 if(s.rage)q.brave=9;if(s.def<.9||s.stn<.8||s.rec<.985)q.brave=1.25;if(s.wt<.86)q.brave=.85;
 // うんちで戦うのが得意か(sw: 0.1〜1)。強いうんち・特別なうんちほど、体当たりより、ねらって撃つ。体当たりが得意なら低い(ユーザーの希望: 強みを生かして戦う)
 let sw=.5+(s.pw*Math.sqrt((s.alt?2:s.memo?2.4:s.cnt)*(1+s.burst)*(s.twin?2:1)*(s.shotg?8:1))-.95)*.9;
 if(s.hom||s.ray||s.boo||s.bnc||s.grow||s.split||s.wave||s.acc||s.turn||s.pong||s.magic||s.dna||s.drl||s.prc||s.thru||s.bolt||s.lift||s.pull||s.zap>1.2||s.ink||s.stick||s.boom||s.clock||s.dice||s.cheese||s.powder||s.lose||s.roll||s.clear||s.memo||s.ndl||s.chick||s.mikan||s.drain||s.bomb||s.saw||s.reap||s.wolf||s.coral)sw+=.25;
 if(s.hold===1)sw+=.3;if(s.sh>1.3)sw+=.1;q.sw=clamp(sw/Math.max(.85,q.ram),.1,1);q.sp=q.sw>=.6?q.sw:0;if(q.sw>.8&&q.hi===560)q.hi=640; // sp: うんちが得意なキャラだけの動き(着地を待つ、追いかけずに撃つ)をする確率
 // rn: 外へ飛ばされたとき、もどるために残しておきたいうんちの数(1発で進める距離が短いキャラほど多い)
 {const k=KICK*s.kick,rs=k*k/(G0*s.gr)*.7;q.rn=clamp(Math.ceil(300/rs),1,3)}
 TACS.set(s,q);return q}
// うんち/体当たりを当てたら倒せそうか(場外まで届くか)
function canKO(f,t,ram){if(!G.rate||t.inv)return false;const dx=t.x-f.x,mul=(.52+t.rate*.0101)*G.kb/t.s.wt;let k;
 if(ram)k=9.5*f.s.ram*(f.s.deep?.6+.75*deepOf(f):1)*t.s.rdef*(f.s.thorn?1.2:1)*(f.s.roll2?ROLLK:1)*mul;else{if(isMax(t)||f.s.nk||f.s.dango||f.s.stick&&t.stk<2)return false;k=f.s.stick?BASE_KNOCK*(.45+.85*f.s.pw)*mul:(1+f.slp/NAP)*BASE_KNOCK*(.35+.65*f.s.pw*t.s.def*(f.s.rage?rageOf(f):1)*(f.s.reap?reapK(t):1)*(f.s.deep?.45+1.2*deepOf(f):1))*mul}
 if(ram&&f.s.rdrop){if(t.on||floorAt(t.x,t.y,10))return k*(t.on?1.15:1)*clamp(3+k*2.9,5,80)*.8>(t.y-B.t)*.95;return k*20>(B.b-t.y)*.95} // クワガタ: 下に足場がないときだけ、落として倒せる
 const st=clamp(3+k*2.9,5,80)*t.s.stn,up=f.s.lift&&!ram||f.s.rlift&&ram||!(f.s.pull&&!ram)&&t.y-f.y<-60&&t.y-f.y<-Math.abs(dx)*1.1,room=up?t.y-B.t:(ram&&f.s.rback?dx<0:dx>0)?B.r-t.x:t.x-B.l;return k*st*(up?.8:1)>room*.95}
// 弾の道すじに板がないか
function clearShot(f,t){for(const s of W.sol)for(let i=1;i<12;i++){const x=f.x+(t.x-f.x)*i/12,y=f.y+(t.y-f.y)*i/12;if(Math.abs(x-s.x)<s.w+6&&y>s.y-6&&y<s.y+s.h+6)return false}return true}
// CPU: この速さで飛んだら、どこに着くかの予想。need = もどるのに要りそうなうんちの数(0 なら足場に着いて止まれる)
function landOf(f,vx,vy,X=f.x,Y=f.y){const g=G0*f.s.gr*(f.fl>0?.45:1),r_=rad(f),k=kickOf(f),rs=k*k/g*.7,base=tac(f.s).rn>1?2:1;let x=X,y=Y,m=null,gap=0; // base: もどるのが得意なキャラ(1発で遠くまで進める)は、1発残っていれば外へ出てよい
 for(const s of W.sol)if(!s.thin&&(!m||Math.abs(x-s.x)<Math.abs(x-m.x)))m=s;
 for(let t=0;t<(f.s.glide?320:170);t++){vy+=g;if(f.s.glide)[vx,vy]=glide(f,vx,vy);const y0=y;x+=vx;y+=vy;
  if(vy>=0)for(const s of W.sol)if(Math.abs(x-s.x)<s.w+r_*.5&&y0<=s.y-r_+4&&y>=s.y-r_){const ex=x+vx*f.s.fr/(1-f.s.fr)*.8,over=Math.abs(ex-s.x)-s.w;return{s,x:ex,t,need:over>-6?1+Math.floor(Math.max(0,over)/rs):0}}
  for(const s of W.sol)if(!s.thin&&Math.abs(x-s.x)<s.w+r_*.5&&y>s.y-r_+4&&y<s.y+s.h+r_)return{need:base+1,bump:t+1}; // 足場の横や下にぶつかる
  if(m&&!gap&&y>m.y-r_&&Math.abs(x-m.x)>m.w)gap=Math.abs(x-m.x)-m.w;
  if(x<B.l+40||x>B.r-40||y>B.b-40)return{need:9}
  if(gap)return{need:base+Math.floor((gap+Math.abs(vx)*14)/rs)}}
 return{need:base}}
// 復帰の計画。(X,Y) から1発で足場に着ける向き(着くまでの早さで選ぶ)
function oneShot(f,X,Y,N){const g=G0*f.s.gr*(f.fl>0?.45:1),k=kickOf(f);let b=null,bs=1e9;for(let i=0;i<N;i++){const an=i/N*6.2832,ux=Math.cos(an),uy=Math.sin(an),vy=uy*k*(uy<0?f.s.up:1);if(vy<0&&Y-vy*vy/(2*g)<B.t+60)continue;const q=landOf(f,ux*k*f.s.side,vy,X,Y);if(q.need)continue;const sc=q.t+Math.abs(q.x-q.s.x)/q.s.w*18+(q.s.thin?10:0);if(sc<bs){bs=sc;b=[ux*f.s.side,uy]}}return b}
// 1発で着けないとき(台の下にいるなど): まず台にぶつからない所へ出て、そこからもう1発で着ける向きをさがす。2発目の分のうんちがたまるまでの時間も見る
function twoShot(f){const r_=rad(f),g=G0*f.s.gr*(f.fl>0?.45:1),k=kickOf(f),lim=B.b-45,gap=Math.max(BRACE+4,f.s.cd+2);let b=null,bs=1e9;for(let i=0;i<20;i++){const an=i/20*6.2832,ux=Math.cos(an),uy=Math.sin(an);let vx=ux*k*f.s.side,vy=uy*k*(uy<0?f.s.up:1),x=f.x,y=f.y;if(vy>2)continue;
 for(let t=1;t<=96;t++){vy+=g;if(f.s.glide)[vx,vy]=glide(f,vx,vy);x+=vx;y+=vy;if(y>lim||x<B.l+50||x>B.r-50||W.sol.some(s=>!s.thin&&Math.abs(x-s.x)<s.w+r_+4&&y>s.y-r_&&y<s.y+s.h+r_+4))break;
  if(t<gap||t%10)continue;if(f.g-f.s.cost+RG_AIR*f.s.air*t<f.s.cost+.03||t+y*.1>=bs)continue;if(oneShot(f,x,y,12)){bs=t+y*.1;b=[ux*f.s.side,uy];break}}}return b}
// 台の真下にいるとき: 上へ撃つと台の裏に頭をぶつけて、勢いが消えて落ちる。まず、ぶつからずに横へ抜ける向きをさがす(抜けたときに、なるべく高く、速く)
function outShot(f){const r_=rad(f),s=W.sol.find(s=>!s.thin&&Math.abs(f.x-s.x)<s.w+r_+4&&f.y>s.y);if(!s)return null;const g=G0*f.s.gr*(f.fl>0?.45:1),k=kickOf(f);let b=null,bs=1e9;
 for(let i=0;i<40;i++){const an=i/40*6.2832,ux=Math.cos(an),uy=Math.sin(an);let vx=ux*k*f.s.side,vy=uy*k*(uy<0?f.s.up:1),x=f.x,y=f.y;for(let t=1;t<150;t++){vy+=g;if(f.s.glide)[vx,vy]=glide(f,vx,vy);x+=vx;y+=vy;if(y>B.b-30)break;const over=Math.abs(x-s.x)-s.w-r_;if(over<2&&y>s.y-r_&&y<s.y+s.h+r_+2)break;if(over>10){const top=vy<0?y-vy*vy/(2*g):y,sc=top+t*.4+Math.max(0,Math.abs(vx)-3)*8;if(sc<bs){bs=sc;b=[ux*f.s.side,uy]}break}}}return b}
// CPUの最終確認: 撃った反動で上の線を越えそうなら撃たない。足場の外へ流されるなら、もどる分のうんちが残るときだけ撃つ(もどれないキャラは、外へ出ない)
function think(f){if(f.br>0||f.frz>0)return Z;if(f.hold>0&&(f.stun||f.g<f.s.cost))f.hold=0;
 if(f.hold>0){const t=near(f,f.x,f.y);if(!t||t.inv){f.hold=0;return Z}const d=Math.hypot(t.x-f.x,t.y-f.y),lv=W.demo?1:G.lv;
  // 最大(1秒)までためるのが基本(ユーザーの希望)。最大なら、相手のうんちを消しながら飛ぶ。ためきる前に当たりそうなとき(相手が近い、うんちが来る、下に足場がない)だけ、そこまでの分で撃つ
  let tp=99;if(lv)for(const p of W.ps){if(al(p.o,f.i)||p.st||p.l<=0)continue;const rx=f.x-p.x,ry=f.y-p.y,q=Math.hypot(rx,ry)||1,wx=p.vx-f.vx,wy=p.vy-f.vy,c=(rx*wx+ry*wy)/q;if(c>1&&Math.abs(rx*wy-ry*wx)/Math.hypot(wx,wy)<rad(f)+p.r+12)tp=Math.min(tp,(q-rad(f)-p.r)/c)}
  {const rx=f.x-t.x,ry=f.y-t.y,c=(rx*(t.vx-f.vx)+ry*(t.vy-f.vy))/(d||1);if(!t.stun&&c>2.5)tp=Math.min(tp,(d-60)/c);else if(d<105)tp=Math.min(tp,12)}
  const left=61-f.hold,fall=!f.on&&f.hold>3&&!floorAt(f.x+f.vx*12,f.y,-15);f.hold++;
  if(left>0&&!fall&&!(lv&&tp<BRACE+5&&tp<left+BRACE))if(lv||f.hold<f.ai.hw)return Z;
  // ためきったあとは、当てやすいときまで少し待つ(1秒まで)
  if(left<=0&&!fall&&tp>16&&left>-60&&!(d<430&&clearShot(f,t)&&(t.stun>8||Math.random()<[.3,.1,.14][lv])))return Z;
  const T=Math.min(45,d/(SHOT*shOf(f)))+BRACE,e=[.3,.14,.05][lv],n=Math.atan2(t.y+t.vy*T*.7-f.y,t.x+t.vx*T*.75-f.x)+R(-e,e);return{fire:true,ax:Math.cos(n),ay:Math.sin(n),ch:clamp((f.hold-1)/60,0,1)}} // ためて撃つ
 const c=plan(f);if(c.fire&&c.ay>0&&G.lv){const m=Math.hypot(c.ax,c.ay)||1,v=-c.ay/m*kickOf(f)*f.s.up;if(v<0&&f.y-v*v/(2*G0*f.s.gr)<B.t+45)return Z}
 if(c.fire&&!f.ai.rec&&!f.ai.chg&&(W.demo||G.lv||f.s.side>1.5)&&!f.stun){const m=Math.hypot(c.ax,c.ay)||1,k=kickOf(f),ax=c.ax/m,ay=c.ay/m,q=landOf(f,-ax*k*f.s.side,-ay*k*(ay>0?f.s.up:1));if(q.need&&f.g-f.s.cost<(tac(f.s).rn>1||f.s.fr>.975?q.need:Math.min(1,q.need))){ /* もどるのが得意なキャラは、最後の1発で外へ出なければよい */f.ai.cool=Math.max(f.ai.cool,4);return Z}}return c}
// もどれるか: (vx,vy) で飛んで、次を撃てるようになった所から、1発で足場に着ける(そのまま着けるなら、もちろんもどれる)
function canBack(f,vx,vy){if(!landOf(f,vx,vy).need)return 2;const g=G0*f.s.gr*(f.fl>0?.45:1),T=Math.max(BRACE+4,f.s.cd+2)+8,x=f.x+vx*T,y=f.y+vy*T+.5*g*T*T;return f.g-f.s.cost*2>=0&&y<B.b-60&&Math.abs(x)<B.r-60&&oneShot(f,x,y,16)?1:0}
// 向き n にうんちを撃ったときの反動でも、もどれるか
const recoilOK=(f,n)=>{const k=kickOf(f),ux=-Math.cos(n),uy=-Math.sin(n);return canBack(f,ux*k*f.s.side,uy*k*(uy<0?f.s.up:1))};
// うんちをまっすぐ当てる向き(先読みと重力つき)
const aimV=(f,dx,dy)=>f.s.alt&&!f.al?ALTV:f.s.twin?(Math.abs(dy)>Math.abs(dx)?CRABV:1.35):1; // 次に出るうんちの速さ
function aimAt(f,t,lv){const s=f.s;let dx=t.x-f.x,dy=t.y-f.y;const v=SHOT*shOf(f)*aimV(f,dx,dy),T=Math.min(50,Math.hypot(dx,dy)/v+BRACE);dx+=t.vx*T*.8;dy+=t.vy*T*.8+(t.on?0:.5*G0*t.s.gr*T*T*.6);if(!s.ray)dy-=.5*s.pg*T*T;return Math.atan2(dy,dx)+R(-1,1)*([.42,.2,.06][lv]+(t.s.cling===2&&t.cl>0?.3:0))}
// 守り(ユーザーの希望): 次に当たると倒されそうなとき、来る体当たりやうんちに向けてうんちを出し、相手をつきはなす・うんちを相殺する。
// 相殺できないうんち(つきぬける・消えないもの)は、横へよける。撃ったあと、もどれないなら撃たない
function guard(f,lv){const a=f.ai,s=f.s;if(!lv||W.t<(a.gt||0)||f.rv>0)return null;let n=null,cut=true;
 for(const p of W.ps){if(al(p.o,f.i)||p.st||p.l<=0||p.gz)continue;const o=ownerOf(p);if(!o||!canKO(o,f))continue;const rx=f.x-p.x,ry=f.y-p.y,d=Math.hypot(rx,ry)||1,wx=p.vx-f.vx,wy=p.vy-f.vy,c=(rx*wx+ry*wy)/d;if(c<2||d/c>30||d<70||Math.abs(rx*wy-ry*wx)/Math.hypot(wx,wy)>rad(f)+p.r)continue;n=Math.atan2(-ry,-rx);cut=!(o.s.prc||p.pc||isBomb(p));break}
 if(n===null)for(const o of W.fs){if(!isFoe(o,f)||o.dead||o.out||o.inv||o.stun||!canKO(o,f,1))continue;const rx=f.x-o.x,ry=f.y-o.y,d=Math.hypot(rx,ry)||1,wx=o.vx-f.vx,wy=o.vy-f.vy,c=(rx*wx+ry*wy)/d;if(c<3.5||d<75||d/c>34||Math.abs(rx*wy-ry*wx)/Math.hypot(wx,wy)>rad(f)+rad(o))continue;n=Math.atan2(-ry,-rx);cut=!s.nk&&!(o.rf>0)&&!o.sh;break}
 if(n===null)return null;a.gt=W.t+34;if(Math.random()>[0,.4,.85][lv])return null;if(s.fwd||s.mine||s.dango||s.hold===1)cut=false;
 const c=(cut?[n]:[n+1.57,n-1.57]).filter(q=>recoilOK(f,q)).sort((p,q)=>recoilOK(f,q)-recoilOK(f,p))[0];if(c===undefined)return null;a.cool=R(4,9);return{fire:true,ax:Math.cos(c)*(!cut&&s.fwd?-1:1),ay:Math.sin(c)*(!cut&&s.fwd?-1:1)}}
// 引きよせる(タコ)連続技(ユーザーの希望): 引っぱっている間に次のうんちを当てつづけ、体当たりで倒せるようになったら体当たりでしめる。相手が上にいるときは、上へのバーストをねらう
function pullCombo(f,lv,aim,go){if(!f.s.pull||!lv)return null;const t=W.fs.find(o=>o!==f&&o.pl>0&&o.po===f.i&&!o.dead&&!o.out&&!o.inv);if(!t||Math.random()>[0,.5,.92][lv])return null;const dx=t.x+t.vx*9-f.x,dy=t.y+t.vy*9-f.y,d=Math.hypot(dx,dy);if(d>430||!clearShot(f,t))return null;
 const ko=canKO(f,t,1),last=f.g<f.s.cost*2+.5;if(ko||last||d<85){const v=aim(dx,dy),l=Math.hypot(v[0]/f.s.side,v[1])||1,k=kickOf(f);if(canBack(f,v[0]/f.s.side/l*k*f.s.side,v[1]/l*k)||ko&&f.g>=f.s.cost*2)return go(v[0],v[1],4)}
 const n=aimAt(f,t,lv);if(f.g>=f.s.cost&&recoilOK(f,n)){f.ai.cool=R(1,3);return{fire:true,ax:Math.cos(n),ay:Math.sin(n)}}return null}
// 外にいる相手をむかえうつ(ユーザーの希望)。基本は、台のはしで待って、様子を見ながらうんちを撃つ(地面はうんちがすぐたまる)。当たりそうなら、上から体当たりで下へ落とす。
// もどるのが得意なキャラは、うんちに余裕があれば外に出て、相手の上からうんちで落とす(ユニコーンとカンガルーは、これが主な手)。何もしないときは null
function edgeHunt(f,lv,go,aim){const s=f.s,a=f.ai,q=tac(s);if(!lv||s.mine||s.dango||s.fwd||f.fl>0||f.rv>0)return null;
 const m=W.sol[0];let t=null,bd=760;for(const o of W.fs)if(isFoe(o,f)&&!o.dead&&!o.out&&!o.inv&&!o.on&&o.y<B.b-15&&(o.y>25||Math.abs(o.x-m.x)>m.w+20&&o.y>-170)){const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<bd){bd=d;t=o}}
 if(!t){a.eg=0;return null}if(W.fs.some(o=>o!==f&&o!==t&&!o.dead&&!o.out&&Math.hypot(o.x-f.x,o.y-f.y)<220))return null; // ほかの相手が近いなら、ふつうに戦う
 const met=s.bolt||s.down||s.rdrop;if(!a.eg||W.t>a.et){const can=q.rn<2&&!s.nk&&s.hold!==1&&!s.near;a.eg=Math.random()>[0,.6,.92][lv]?3:can&&(a.eg===2||Math.random()<(met?.9:.3))?1:2;a.et=W.t+150} // はしで待っても上がって来ないなら、次は外へ出る
if(a.eg===3)return null; // 1:外へ出る 2:はしで待つ 3:気づかない
 const left=f.g-s.cost,k=kickOf(f),sd=sg(t.x-m.x)||1,dx=t.x+t.vx*10-f.x,dy=t.y+t.vy*10-f.y,d=Math.hypot(dx,dy)||1,see=clearShot(f,t);
 // 上から体当たり: 相手がななめ下の近くにいて、体当たりのあとにもどれる
 if(left>=1&&see&&d<230&&dy>30&&!(s.butt<1&&0)){const v=aim(dx,dy-24),l=Math.hypot(v[0]/s.side,v[1])||1,vx=v[0]/l*k,vy=v[1]/l*k;if(canBack(f,vx*.5,vy*.5)&&f.g>=s.cost*2&&Math.random()<(canKO(f,t,1)||s.nk?.5:.2)*Math.min(1.6,s.ram)){a.em=W.t+30;return go(v[0],v[1],6)}}
 // うんち
 const n=aimAt(f,t,lv);if(see&&(!s.ud||udOK(dx,dy))&&!s.nk&&!(t.rf>0)&&d<Math.min(q.hi,480)&&(left>=1||f.on)){if(s.hold===1){if(f.on){f.hold=1;a.hw=62;return Z}}else if(recoilOK(f,n)){a.cool=f.on?R(8,22):R(4,10);a.em=W.t+40;return{fire:true,ax:Math.cos(n),ay:Math.sin(n)}}}
 // 外へ出る: 台のはしの外で、相手より高い所(メテオのキャラは真上)
 if(a.eg===1&&left>=2&&!(W.t<(a.em||0))){const px=m.x+sd*Math.max(m.w+60,Math.min(m.w+260,Math.abs(t.x-m.x))),py=clamp(t.y-(met?190:150),-170,70),v=aim(px-f.x,py-f.y),l=Math.hypot(v[0]/s.side,v[1])||1;
  if(Math.hypot(px-f.x,py-f.y)>70&&canBack(f,v[0]/l*k,v[1]/l*k*(v[1]<0?s.up:1))){const c=go(v[0],v[1],8);if(c.fire){a.em=W.t+45;return c}}}
 if(!f.on)return W.t<(a.em||0)&&f.y<60&&f.g>=s.cost+1&&!!oneShot(f,f.x,f.y,16)?Z:null;
 // はしで待つ: 着地してすべって止まる所が、はしの近くになる向きをさがす
 if(f.on!==m)return null;const ex=m.x+sd*(m.w-60);if(Math.abs(f.x-ex)<85)return Math.hypot(f.vx,f.vy)<3&&f.g<s.gm-.05||Math.random()<.97?Z:null;if(f.g<s.cost+1||Math.hypot(f.vx,f.vy)>2)return Z;
 let b=null,bs=110;for(let i=0;i<32;i++){const an=-i/32*3.1416,ux=Math.cos(an),uy=Math.sin(an);if(uy>-.12)continue;const L=landOf(f,ux*k*s.side,uy*k*s.up);if(L.need||L.s!==m)continue;const e=Math.abs(L.x-ex)+L.t*.3;if(e<bs){bs=e;b=[ux*s.side,uy]}}return b?go(b[0],b[1],8):null}
function plan(f){const lv=W.demo?1:G.lv,a=f.ai;a.cool--;a.rec=1;a.chg=false;if(f.stun>0)return ucanPlan(f,lv);if(f.cool||f.g<f.s.cost)return Z;const gd=guard(f,lv);if(gd)return gd;if(a.cool>0)return Z;if(f.cl>8&&f.g<Math.min(f.s.gm,3.2)&&lv)return Z; // さる: つかまっている間に、うんちをためる

 const err=[f.s.side>1.5?.24:.42,.2,.06][lv]+(f.ink>0?.3+f.ink*.05:0),wait=[34,20,11][lv],kick=kickOf(f),g=G0*f.s.gr*(f.fl>0?.45:1);
 const apex=v=>f.y-(v<0?v*v/(2*g):0); // このままだとどこまで上がるか
 const go=(vx,vy,w=wait)=>{const q=Math.hypot(vx,vy)||1;if(vy<0&&apex(vy/q*kick*(f.s.up||1))<B.t+45)return Z;a.cool=w*R(.8,1.3);const n=Math.atan2(-vy,-vx/f.s.side)+R(-err,err);return{fire:true,ax:Math.cos(n),ay:Math.sin(n)}};
 // 今の勢いは消えるので、反動の速さだけで (dx,dy) に届く向きを探す
 const aim=(dx,dy)=>{let b=null,bd=1e9;if(f.s.glide){for(let i=0;i<32;i++){const an=i/32*6.2832,ux=Math.cos(an),uy=Math.sin(an);let vx=ux*kick*f.s.side,vy=uy*kick*(uy<0?f.s.up:1),x=0,y=0;for(let t=1;t<130;t++){vy+=g;[vx,vy]=glide(f,vx,vy);x+=vx;y+=vy;const e=Math.hypot(x-dx,y-dy)+t*.25;if(e<bd){bd=e;b=[ux*f.s.side*kick,uy*kick]}}}return b}
  for(let t=8;t<=84;t+=4){const vx=dx/t,vy=dy/t-.5*g*t,e=Math.abs(Math.hypot(vx/f.s.side,vy)-kick)+t*.012;if(e<bd){bd=e;b=[vx,vy]}}return b};
 if(lv&&f.vy<0&&apex(f.vy)<B.t+25&&f.y<-60)return go(-f.vx*.5,9,6); // 上へ飛び出しそうなら下へふかす
 const eh=pullCombo(f,lv,aim,go)||edgeHunt(f,lv,go,aim);if(eh)return eh;
 // 着地点の予想
 const T=26,fx=f.x+f.vx*(f.on?1/(1-f.s.fr)*.55:T);
 let safe=f.on?floorAt(fx,f.y):floorAt(fx,Math.min(f.y,-RAD),-15),lands=false;const offp=!floorAt(f.x,f.y)&&f.y>-10;
 if(lv&&(!safe||offp)){const L=landOf(f,f.vx,f.vy);if(!L.need){safe=L.s;lands=true}} // このままでも足場に着けるなら、もどるためのうんちは使わず、ふつうに戦う
 if(!lands&&(!safe||offp)){
  let s=W.sol[0],bd=1e9;for(const q of W.sol){if(q.thin)continue;const d=Math.max(0,Math.abs(f.x-q.x)-q.w)+Math.abs(f.y-q.y)*.3;if(d<bd){bd=d;s=q}}if(a.dest&&W.t<a.dt&&f.y<a.dest.y+60)s=a.dest;
  const sd=sg(f.x-s.x)||1,gap=Math.abs(f.x-s.x)-s.w;let tx=s.x+sd*Math.max(0,s.w-110),ty=s.y-120,tt=clamp(Math.abs(tx-f.x)/(f.g>2?8:6.5),30,75);
  if(f.y>s.y-20&&gap<36){tx=s.x+sd*(s.w+90);ty=s.y-90;tt=26}
  const vx=(tx-f.x)/tt,vy=(ty-f.y)/tt-.5*g*tt,ex=vx-f.vx,ey=vy-f.vy,m=Math.hypot(ex,ey);
  // 撃つと今の勢いは消える。まだ上がっていて、外へ流されていないなら、てっぺんまで待ってから次を撃つ(うんちが少ないキャラほど大事)
  const hitB=lv?landOf(f,f.vx,f.vy).bump||0:0; // このままだと、台の横や下にぶつかる(ぶつかると勢いが消えて落ちる)。すぐぶつかるなら、待たずに撃つ
  if(lv&&f.vy<-1.4&&!(hitB&&hitB<14)&&f.vx*sd<2.5&&f.y>B.t+140&&Math.abs(f.x)<B.r-170&&f.y<B.b-150)return Z;
  if(m>kick*(f.g>2?.62:.95)||hitB&&hitB<14){
   // もどり方をさがす: 24方向をためしに飛ばしてみて、足場に着いて止まれる向きのうち、いちばん早く着くものをえらぶ(速すぎて行きすぎるキャラ、うんちが少ないキャラのため)
   const v0=aim(tx-f.x,ty-f.y),n0=Math.hypot(v0[0]/f.s.side,v0[1])||1,u0=v0[0]/f.s.side/n0,w0=v0[1]/n0; // まず、いつものもどり方。それで足場に着けないときだけ、さがす
   if((lv||f.s.side>1.5)&&landOf(f,u0*kick*f.s.side,w0*kick*(w0<0?f.s.up:1)).need){const b=oneShot(f,f.x,f.y,24)||twoShot(f)||outShot(f);if(b)return go(b[0],b[1],[24,14,8][lv])}
   return go(...v0,[24,14,8][lv])}return Z}
 a.rec=0;
 // 相手えらび: 近い相手。倒せそうな相手がいれば、そちらを優先
 const s=f.s,q=tac(s),smart=Math.random()<[.45,.85,1][lv];
 let t=null,bd=1e9;for(const o of W.fs)if(isFoe(o,f)&&!o.dead&&!o.out){const d=Math.hypot(o.x-f.x,o.y-f.y)-(smart&&(canKO(f,o)||canKO(f,o,1))?260:0);if(d<bd){bd=d;t=o}}
 if(!t||t.inv>20)return Math.abs(f.x-safe.x)>safe.w*.6&&Math.random()<.05?go(-sg(f.x-safe.x)*5,-4):Z;
 const m0=W.sol[0],edge=m0.w-Math.abs(f.x-m0.x),koS=smart&&canKO(f,t),koR=smart&&canKO(f,t,1);
 const ld=s.ray?5:12,dx=t.x+t.vx*ld-f.x,dy=t.y+t.vy*ld*.8-f.y,d=Math.hypot(dx,dy)||1,dir=sg(dx)||1;
 // 攻めどき: 倒せそう / 相手がしびれている・弾切れ / 連続ヒット中 / 逆境
 const hunt=koS||koR||smart&&(t.stun>14||t.g<1&&!t.on||s.combo&&f.cb>1||s.rage&&f.rate>70||t.ink>0||t.rv>0||f.tb>0||s.bomb&&f.rate>95||s.rush&&f.n>2||s.stick&&t.stk>1);
 // 危ない: 次にもらうと倒されそう・弾切れ → 少しのあいだ落ち着く(ずっと逃げはしない)
 if(smart&&!hunt&&W.t>(a.nx||0)&&(f.rate>75*q.brave&&(canKO(t,f)||canKO(t,f,1))||f.g<1.2&&d<260)){a.calm=W.t+R(50,110);a.nx=a.calm+R(260,460)}
 if(hunt)a.calm=0;const calm=W.t<(a.calm||0);
 if(f.g<(f.on?1:hunt||s.last?1:edge<260?[1,3,4][lv]:[1,2,3][lv]))return Z;
 // 弾への対応: はじき返せる・吸えるなら受ける。弾を消せるなら撃ち返す。ほかは、よけるか撃ち落とす
 const eat=f.rf>0||s.gulp&&f.rate<90||s.duck&&f.n>0||s.tongue&&!f.nt||f.sh||s.gulpg&&(f.n||0)<GULPN;
 if(!eat)for(const p of W.ps)if(!al(p.o,f.i)&&!p.st&&!(ownerOf(p)||f).s.clear&&Math.random()<[.02,.12,.4][lv]){const rx=f.x-p.x,ry=f.y-p.y,d=Math.hypot(rx,ry);if(d<190&&(rx*p.vx+ry*p.vy)>0&&Math.abs(ry)<60){if((s.bat||s.sick)&&smart&&Math.random()<.8)return go(-rx,-ry);if(s.top&&ry>Math.abs(rx)*.84)continue;return Math.random()<(s.prc||s.wall?.1:.5)?go(0,-7):{...go(rx,ry),ax:-rx,ay:-ry}}}
 // もどりにくいキャラは、もどる分のうんちを残して戦う(攻めどきと、まだ％が低くて飛ばされにくいときは、少なくてよい)
 if(smart&&!hunt&&q.rn>1&&f.g-s.cost<Math.min(q.rn-(G.rate&&f.rate<35?1:0),s.gm-s.cost-.5)-(f.on&&edge>200?.5:0))return Z;
 const gate=Math.random()>[.03,.075,.17][lv]*(hunt?1.7:1)*(smart&&d<q.hi?1+.4*q.sp:1);
 const w=wait*q.wt*(hunt?.6:1),tf=t.on||floorAt(t.x,t.y),los=(s.ghost||clearShot(f,t))&&(!s.ud||udOK(dx,dy)),room=floorAt(f.x-(s.fwd?-1:1)*dir*(f.on?200:240),f.y);
 // うんちを当てる向き。山なり・うかぶ弾は、重力も計算に入れる
 const shot=()=>{const v=SHOT*shOf(f)*aimV(f,dx,dy),g1=s.twin&&Math.abs(dy)>Math.abs(dx)?0:s.pg;let n=Math.atan2(dy,dx);if(!s.ray&&!s.acc&&!s.mine&&Math.abs(g1)>.02){let e0=1e9;for(let k=6;k<=110;k+=3){const vx=dx/k,vy=dy/k-.5*g1*k,e=Math.abs(Math.hypot(vx,vy)-v)+k*.006;if(e<e0){e0=e;n=Math.atan2(vy,vx)}}}
  a.cool=w*R(1,1.6)*(1-.3*q.sp);if(s.hold&&(s.hold===1||d>260&&f.on&&Math.random()<.5)){f.hold=1;a.hw=!f.on&&!floorAt(f.x+f.vx*20,f.y,-15)?R(2,8):d<170?R(6,16):d>240?[R(20,55),R(45,68),R(60,72)][lv]:R(26,50);return Z} // ゴリラ: 相手が遠いほど長くためる(強いCPUは最大まで)。空中でも、下に足場があれば、落ちながらためる
  n+=R(-err,err)*(s.hom||s.cnt>2?.8:.6)+(s.fwd?Math.PI:0);return{fire:true,ax:Math.cos(n),ay:Math.sin(n)}};
 // 地面から、上や、ななめ上の相手に連打する(ユーザーの希望)。下向きに撃つ形になるので、反動でうかない。地面はうんちもすぐたまる
 if(s.hold===1&&smart&&f.on&&!f.hold&&d>190&&d<700&&los&&f.g>=s.cost&&Math.random()<.35)return shot(); // ゴリラ: 相手がはなれている間に、ためはじめる
 if(smart&&f.on&&dy<-45&&-dy>Math.abs(dx)*.5&&d<Math.max(q.hi,320)&&los&&!(t.rf>0)&&!t.inv&&s.hold!==1&&!s.nk&&!s.mine&&!s.dango&&!s.bury&&!s.nut&&!s.near&&!s.fwd&&!(q.keep&&f.g<s.gm*q.keep)&&f.g>=s.cost+(d<170?0:.5)&&Math.random()<[.05,.25,.6][lv]){const c=shot();a.cool=R(2,5);return c}
 if(smart&&s.ud&&!f.on&&udOK(dx,dy)&&d<270&&los&&!t.inv&&!(t.rf>0)&&f.g>=s.cost+.6&&Math.random()<[.08,.3,.6][lv]){const c=shot();a.cool=R(5,10);return c} // ハリネズミ: 相手の上か下に来たら、すぐ撃つ
 if(s.kickp&&smart&&f.g>=1&&f.on){const p=W.ps.find(p=>p.o===f.i&&p.l>0&&!p.kk&&p.age>2&&p.age<60);if(p&&(p.x-f.x)*dx>0&&Math.hypot(p.x-f.x,p.y-f.y)<260&&Math.random()<[.05,.2,.4][lv])return go(...aim(p.x+p.vx*10-f.x,p.y+p.vy*10-f.y),5)}
 if(s.tuna&&f.on&&Math.hypot(f.vx,f.vy)<2.2&&f.g>=1&&Math.random()<[.03,.1,.2][lv])return go(-sg(f.x-m0.x)*(edge>m0.w*.6?R(3,8)*(Math.random()<.5?-1:1):6),-4.5,6); // マグロ: 止まらない
 if(gate)return Z;
 // 落ち着く: まん中へもどって、たまるのを待つ。近づかれたら撃って離れる
 if(calm){if(f.on&&edge<m0.w*.45)return go(-sg(f.x-m0.x)*5,-5);if(d<240&&room&&los)return shot();if(f.g>=s.gm-.5&&room&&los&&d<q.hi)return shot();return Z}
 if(f.on&&tf&&tf!==f.on&&f.g>=3&&!(s.ghost&&d<q.hi)&&!(s.bolt)&&!(smart&&los&&d<q.hi&&d>=q.lo&&room&&Math.random()<q.sp)){ // うんちが得意なら、同じ足場まで追いかけずに、今いる場所から撃つ
  if(f.on.thin&&tf.y>f.on.y+50)return go(sg(dx)*2,8);a.dest=tf;a.dt=W.t+130;const e=tf.x-f.x;return go(sg(e)*clamp(Math.abs(e)/45,2,8),tf.y<f.y-120?-8:-6.5,8)}
 // 相性: トゲ・よろい・急ブレーキの相手には体当たりをひかえる。護衛には突っこむ。はじき返しが満タンなら撃たない
 const o=t.s,noShot=smart&&t.rf>0,foe=!smart?1:(o.orb?3:1)*(o.rec<.985?.6:1)*(o.thorn?.5:1)*(o.rdef<1?.5:1);
 const ramOK=d<460&&(tf&&m0.w-Math.abs(t.x+t.vx*20-m0.x)>30||d<110)&&f.g>=(hunt?1:2),charge=()=>{a.chg=q.rn<2;return go(...aim(dx,dy),w)}; // chg: もどるのが得意なキャラの体当たりは、相手にぶつかって止まるので、外へ流される心配をしない
 // --- 特技 ---
 if(smart){
  if(koR&&!koS&&ramOK)return charge();                                                  // 体当たりなら倒せる
  if(koS&&los&&(d>=q.lo||d<130)&&d<q.hi&&(room||edge>0&&f.g>=2))return shot();                    // うんちで倒せる
  if(s.quake&&f.on&&t.on===f.on&&d<420&&Math.random()<.45)return go(dir*clamp((Math.abs(dx)-90)/40,1,6),-6);           // 近くに飛びおりて地震
  if(s.orb){const n=W.ps.filter(p=>p.o===f.i&&p.l>0).length;if(n<2&&f.g>=2)return d<460&&ramOK?charge():shot();if(ramOK)return charge()} // 護衛をつけて突っこむ
  if((s.hi||s.ud||s.drop2||s.up>1.1)&&f.on&&f.g>=2&&f.y-t.y>-60&&f.y>B.t+330&&Math.random()<(s.hi||s.ud?.4:.2))return go(dir*(s.drop2?clamp(Math.abs(dx)/40,1,6):1.5),-8); // 上をとる
  if(s.drop2&&!f.on&&dy>70&&Math.abs(dx)<60&&room)return{...shot(),ax:dir,ay:.15};          // 真上から落とす
  if(s.spout&&Math.random()<.5&&dy<-70&&Math.abs(dx)<60&&edge>120)return{...shot(),ax:sg(f.x-m0.x)||1,ay:0};  // 頭の上の相手に、しおふき
  if(s.ud&&f.on&&!udOK(dx,dy)&&d<480&&ramOK&&f.g>=2.5&&Math.random()<.65)return go(...aim(dx,dy-150),w*.8); // ハリネズミ: 横にいる相手には、上へ飛びこんで、下のうんちを当てる
  if(s.rain&&f.on&&!t.inv&&d>140&&d<900&&f.g>=s.cost+.5&&Math.random()<(los&&d<420?.3:.75)){a.cool=w*R(.7,1.1);return{fire:true,ax:R(-.12,.12),ay:-1}} // エンジェル: 地面から、矢の雨
  if(s.spiral&&d<620&&f.g>=s.cost+(f.on?0:1)&&!t.inv&&Math.random()<.4)return go(d<260?-dx*.5:d>420?dx*.6:dx*.1,-6,w*.8);   // ホラガイ: 大きくなったうんちが当たる、少しはなれた所(240〜450)で、うずまきを出す
  if(s.punch&&d>q.hi*.9&&ramOK)return go(...aim(dx-dir*78,dy-6),w*.7);                      // シャコ: パンチのとどく所へ
  if(s.tail&&!(f.nt>0)&&d<rad(f)+TAILR&&!t.inv&&f.g>=s.cost&&(room||f.on))return shot();     // しっぽがとどく
  if(s.sick&&d<230&&ramOK&&Math.random()<.5)return go(...aim(dx-dir*46,dy),w*.8);            // カマのとどく所へ飛びこむ
  if(s.coral&&f.on&&f.g>=2&&d>150&&W.zn.filter(z=>z.k===7&&z.o===f.i&&z.l>90).length<3&&Math.random()<.5)return go(sg(f.x-m0.x)*-2.5,-7,w); // サンゴを生やす
  if(s.kickp&&f.g>=1){const p=W.ps.find(p=>p.o===f.i&&p.l>0&&!p.kk&&p.age>2);if(p){const px=p.x+p.vx*10-f.x,py=p.y+p.vy*10-f.y,pd=Math.hypot(px,py)||1;if(pd<330&&pd>40&&(px*dx+py*dy)/(pd*d)>.72)return go(...aim(px,py),5)}} // 自分のうんちを追いかけてける
  if(s.near&&d>q.hi*.9&&ramOK)return go(...aim(dx-dir*70,dy-20),w);                        // ふところへ
  if((s.zap>1.5||s.pull)&&t.stun>10&&ramOK)return charge();                                // しびれ・ひきよせから体当たり
  if(s.back&&d<300&&ramOK&&los&&Math.random()<.5)return charge();                          // 後ろの弾を当てながら突っこむ
  if((s.hunt||s.bite)&&!(f.tk>0)&&ramOK&&d<320&&!t.inv&&Math.random()<.45)return charge(); // トラ: 追いうちが使えるときは、体当たりをねらう
  if(s.alt&&f.al&&f.g>=2&&ramOK&&Math.random()<.6)return charge();                         // 弱い番は移動に使う
  if(s.last&&!f.on&&f.g<2&&edge>100&&los&&d<q.hi&&room)return shot();                                // 最後の1発はねらって撃つ
  if(s.shell&&f.sh&&f.on&&d<230&&!hunt&&f.rate<110)return Z;                             // こうらで待ちかまえる
  if(s.rush&&f.n>2&&ramOK||s.neck&&d<225&&f.g>=1&&Math.random()<.55)return s.neck?{...go(dx,dy,w)}:charge(); // 大ばくそう・首
  if((s.bury||s.nut||s.dango)&&f.on&&d>200&&edge>120&&f.g>=3&&Math.random()<.35)return go(-sg(f.x-m0.x)*2,-7,w);     // 足もとにしかける
  if(s.nap&&f.nz&&f.on&&!hunt&&f.slp<(a.nap||120)&&d>170&&edge>60)return Z;if(s.nap)a.nap=R(60,185);  // ねて力をためる
  if(s.cheese&&t.ch>0&&room)return shot();                                                  // チーズがついたら撃ちまくる
  if(s.nk&&t.rate>70&&ramOK&&Math.random()<.7)return charge();                             // ％をためたら体当たり
  if(q.keep&&!hunt&&f.on&&f.g<s.gm*q.keep)return Z;                                       // ためてから
  if(s.still&&f.on&&!hunt&&Math.hypot(f.vx,f.vy)>=1.6&&Math.hypot(f.vx,f.vy)<3.2)return Z;                             // 止まってから
 }
 if(Math.random()<(.24*q.ram*foe+(t.on?0:.1)+(smart&&d<q.lo?.12:0))*(s.nk?2:1)*(smart?Math.min(1,1.45-q.sw):1)&&ramOK)return charge(); // うんちが得意なほど、体当たりはへらす
 // 空中で撃つと、着地するまで反動で流される(地面の5倍くらい遠くまで)。流された先に足場がないなら、うんちが得意なキャラは撃たずに着地を待つ(もどるのに、うんちを使わないため)
 if(smart&&!f.on&&!hunt&&d>150&&Math.random()<q.sp){const fl=floorAt(f.x,f.y,-15),tf2=fl?Math.sqrt(2*Math.max(20,fl.y-f.y-RAD)/g):99;if(!fl||!floorAt(f.x-(s.fwd?-1:1)*dir*kick*Math.min(60,tf2)*.8,f.y,-15)){a.cool=R(5,10);return Z}}
 if(room&&d<q.hi&&!noShot&&(!smart||los||s.bolt))return shot();
 if(smart&&f.on&&d>=q.hi&&f.g>=2)return go(...aim(clamp(dx-dir*q.hi*.6,-420,420),0),w);    // 得意な距離まで近づく
 if(f.on)return go(-sg(f.x-safe.x)*3,-7);return Z}
