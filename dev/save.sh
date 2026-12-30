#!/bin/bash
# 作業フォルダの変更を、このリポジトリに反映する(コミットはしない)。使い方: bash dev/save.sh [作業場所]
set -e
R=$(cd "$(dirname "$0")/.." && pwd); W=${1:-/home/claude}
for f in $W/fugu3/*.js; do node --check $f; done
cp $W/fugu3/{index.html,main.js,net.js,audio.js,sim.js,modes.js,models.js} $R/dev/src/; cp $W/p2p/p2p.js $R/dev/p2p/
(cd $W/p2p && python3 build.py); cp -r $W/p2p/site/. $R/; git -C $R status -s
