# 公開用フォルダを作る
import os,shutil,re
S='/home/claude/fugu3/';D='/home/claude/p2p/site/';os.makedirs(D+'lib',exist_ok=True)
def rep(s,a,b):
    assert s.count(a)>=1,a[:60];return s.replace(a,b)
h=open(S+'index.html').read();h=re.sub(r'<meta name="claude:search"[^>]*>\n','<meta name="description" content="丸い動物たちがうんちの反動で飛びまわる、マウスだけで遊べる対戦アクション。ひとりでも、部屋を立てて最大8人でも。非公式ファンゲーム。">\n<meta property="og:title" content="大乱闘フグぴよブラザーズSP">\n<meta property="og:description" content="うんちの反動だけで飛びまわる、最大8人のオンライン対戦アクション">\n<meta property="og:image" content="https://richika317.github.io/fugupiyo-sp/icon-512.png">\n<link rel="icon" type="image/png" sizes="48x48" href="icon-48.png">\n<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="manifest" href="manifest.json">\n<meta name="apple-mobile-web-app-title" content="フグぴよSP">\n',h)
h=rep(h,'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','lib/three.min.js');h=rep(h,'<script src="main.js"></script>','<script src="main.js"></script><script src="lib/peerjs.min.js"></script><script src="p2p.js"></script>');open(D+'index.html','w').write(h)
NG='ここではオンラインを使えません。claude.ai にログインして、この作品に招待された人だけが使えます。';OK='オンラインを使えませんでした。ページを開き直してください。'
for f in('main.js','net.js'):open(D+f,'w').write(rep(open(S+f).read(),NG,OK))
a=open(S+'audio.js').read();x,y=open(S+'bgm-battle1.mp3','rb').read(),open(S+'bgm-battle2.mp3','rb').read();open(D+'battle.dat','wb').write(x+y)
a=rep(a,"['bgm-battle1.mp3',.15,101.64868480725623,.25,.95]","['battle.dat',.15,101.64868480725623,.25,.95,[0,%d]]"%len(x));a=rep(a,"['bgm-battle2.mp3',27.68,84.70569160997732,0,.95]","['battle.dat',27.68,84.70569160997732,0,.95,[%d]]"%len(x));a=rep(a,"'bgm-battle3.mp3'","'battle3.dat'");shutil.copy(S+'bgm-battle3.mp3',D+'battle3.dat');a=rep(a,"'bgm-title2.mp3'","'title.dat'");shutil.copy(S+'bgm-title2.mp3',D+'title.dat');x,y=open(S+'bgm-battle4.mp3','rb').read(),open(S+'bgm-battle5.mp3','rb').read();open(D+'battle2.dat','wb').write(x+y);a=rep(a,"['bgm-battle4.mp3',12.8,93.7847,0,.95]","['battle2.dat',12.8,93.7847,0,.95,[0,%d]]"%len(x));a=rep(a,"['bgm-battle5.mp3',30.2,96,0,.8]","['battle2.dat',30.2,96,0,.8,[%d]]"%len(x));open(D+'audio.js','w').write(a)
for f in('sim.js','modes.js','models.js','bgm-menu.mp3','se.dat','vo.dat','icon-48.png','icon-180.png','icon-192.png','icon-512.png','manifest.json'):shutil.copy(S+f,D+f)
shutil.copy('p2p.js',D);shutil.copy('/home/claude/t/n/node_modules/three/build/three.min.js',D+'lib/')
j=open('node_modules/peerjs/dist/peerjs.min.js').read();open(D+'lib/peerjs.min.js','w').write(re.sub(r'\n?//# sourceMappingURL=.*','',j))
open(D+'lib/LICENSES.txt','w').write('three.js r128\n\n'+open('/home/claude/t/n/node_modules/three/LICENSE').read()+'\n\n----\nPeerJS 1.5.5\n\n'+open('node_modules/peerjs/LICENSE').read());open(D+'.nojekyll','w').write('')
open(D+'README.md','w').write('''# 大乱闘フグぴよブラザーズSP

丸い動物たちが、うんちを飛ばした反動と慣性だけで飛びまわる、マウスかキーボードで遊べる3D対戦アクションです。

**遊ぶ → https://richika317.github.io/fugupiyo-sp/**

## 遊びかた

- 左クリック：カーソルの方へ飛ぶ（長押しで連射）
- 右クリック：カーソルの方へうんちを撃つ
- キーボード：矢印キーで飛ぶ向き、スペースでうんち（長押しで連射）
- コントローラー：スティックで向き、A・X・R で飛ぶ、B・Y・L で撃つ、＋でポーズ。メニューも動かせます
- 試合中はマウスが画面の外に出ません（Esc で外れます）
- 画面の外まで飛ばされたら1ミス。くわしくはゲーム内の「あそびかた」へ

キャラは113匹。ひとりでCPUと戦うことも、オンラインで最大8人で戦うこともできます。

## あそびは5種類

- 対戦：ふっとばして、画面の外に出したら勝ち
- レース：同じ動きのまま、コースのゴールをめざす。後ろの人ほど速い
- サッカー：体当たりでボールを相手のゴールへ
- バトロワ：うんちに1発当たると脱落。枠がだんだんちぢむ
- バレー：体当たりでボールを相手のコートに落とす

## 1つの画面でみんなで遊ぶ

「みんなで」を選び、コントローラーを人数分（8つまで）つなぎます。人数の「＋」「−」で、CPUを1匹ずつ入れたり、へらしたりできます。つないだ順に1P、2P…になります。スティックで自分のコインを動かし、Aでキャラの上に置きます（Bで持ち直し）。全員が置いたら、Aかスタートで始まります。

## 友だちと遊ぶ

1. 「オンライン」→「部屋を立てる」。開いている部屋は「オンライン」の画面に並び、押すと入れます
2. 「招待リンクをコピー」（スマホなどでは「招待リンクを送る」も）で、友だちに送る。友だちは、リンクを開くだけで部屋に入れます（4けたの部屋番号でも入れます）
3. みんなが下の「準備完了！」を押すと、自動で試合が始まります

- 部屋を立てた人がゲームの画面を閉じると、部屋がなくなります。スマホで別のアプリに切りかえたときも、試合が止まります。パソコンで別のタブを見るだけなら、試合は進みます。
- オンラインは PeerJS を使い、ブラウザ同士を直接つなぎます。そのため、つながった相手の端末にはIPアドレスが伝わります。知らない人に入ってほしくないときは、部屋の「だれでも入れる」を押して「招待した人だけ」に変えてください（一覧に出なくなります）。
- 会社や学校などの回線では、つながらないことがあります。

## クレジット

- ニカイドウさん作「大乱闘フグぴよブラザーズ」（Nintendo Switch「はじめてゲームプログラミング」、ゲームID G 001 00L N1K）を参考にした、非公式のファンゲームです。ニカイドウさんや任天堂とは関係ありません。
- タイトルと対戦中の曲：「飛んだ！？」「戦闘開始！」「Last Horizon」「最果てのドラゴン」「Messiah」（[こんとどぅふぇ](https://conte-de-fees.com/)）。`title.dat` `battle.dat` `battle2.dat` はこのゲームに組み込んだデータです。取り出しての再配布はできません。使いたい場合は配布元の規約を確認して、配布元から入手してください。
- 対戦中の曲（もう1曲）：このゲームの作者が [Suno](https://suno.com/) で作成。
- 効果音、歓声、実況の声：[ElevenLabs](https://elevenlabs.io/) で作成。`se.dat` と `vo.dat` はこのゲームに組み込んだデータです。取り出しての再配布はできません。
- 使用ライブラリ：three.js、PeerJS（どちらも MIT License、`lib/LICENSES.txt`）
''')
# オンラインの版の印: 試合の中身(sim, modes, net)が変わったときだけ変わる
import hashlib
_v=hashlib.md5(b''.join(open(S+f,'rb').read() for f in('sim.js','modes.js','net.js'))).hexdigest()[:8];_n=open(D+'net.js').read();open(D+'net.js','w').write(rep(_n,"const VER='dev'","const VER='%s'"%_v))
# スクリプトの住所に中身の印をつけて、古い版と新しい版が混ざらないようにする
import hashlib
h=open(D+'index.html').read()
for f in('sim.js','modes.js','models.js','net.js','main.js','audio.js','p2p.js'):
    v=hashlib.md5(open(D+f,'rb').read()).hexdigest()[:8];assert h.count('src="%s"'%f)==1,f;h=h.replace('src="%s"'%f,'src="%s?v=%s"'%(f,v))
open(D+'index.html','w').write(h)
