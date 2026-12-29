#!/bin/bash
# 作業フォルダを作る。使い方: bash dev/setup.sh [作業場所]   (省略すると /home/claude)
set -e
R=$(cd "$(dirname "$0")/.." && pwd); W=${1:-/home/claude}; mkdir -p $W/fugu3 $W/t/n $W/p2p $W/crowd
cp $R/dev/src/* $R/bgm-menu.mp3 $R/se.dat $R/vo.dat $R/icon-*.png $R/manifest.json $W/fugu3/
cp $R/dev/test/* $W/t/; cp $R/dev/p2p/* $W/p2p/; cp $R/dev/crowd/* $W/crowd/
# battle.dat は対戦の2曲をつなげたもの。つなぎ目の位置は audio.js に書いてある
N=$(grep -o "\[0,[0-9]*\]" $R/audio.js | head -1 | tr -dc '0-9,' | cut -d, -f2)
head -c $N $R/battle.dat > $W/fugu3/bgm-battle1.mp3; tail -c +$((N+1)) $R/battle.dat > $W/fugu3/bgm-battle2.mp3
# battle2.dat も2曲(Last Horizon と Messiah)。title.dat はタイトルの曲
M=$(grep -o "\[0,[0-9]*\]" $R/audio.js | sed -n 2p | tr -dc '0-9,' | cut -d, -f2)
head -c $M $R/battle2.dat > $W/fugu3/bgm-battle4.mp3; tail -c +$((M+1)) $R/battle2.dat > $W/fugu3/bgm-battle5.mp3; cp $R/title.dat $W/fugu3/bgm-title2.mp3
cp $R/battle3.dat $W/fugu3/bgm-battle3.mp3 # ユーザーが Suno で作った曲
sed -i "s#/home/claude/#$W/#g" $W/t/*.py $W/t/*.js $W/p2p/*.py $W/crowd/m.py
(cd $W/t/n && npm init -y >/dev/null && npm i three@0.128.0 --no-audit --no-fund | tail -1)
(cd $W/p2p && npm init -y >/dev/null && npm i peerjs@1.5.5 peer --no-audit --no-fund | tail -1)
echo "できました: $W/fugu3 がゲーム本体です"
