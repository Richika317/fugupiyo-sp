# 強さの土台を作り直す: python3 ../t/habitat.py 前のsim.js  (fugu3 の中で)
# 1) うんちの強さ、反動、ゲージ、たまる速さ、撃つ間隔、打たれ強さを「前のsim.js」の値にもどす(重さは今のまま=体重どおり)
# 2) 地上と空中のたまりやすさを、動物の暮らし方に合わせる: 空を飛ぶ動物は空中でたまりやすく地上でたまりにくい。地上の動物はその逆。水の動物は同じくらい
import re,sys,math
AIR='エンジェル アヒル フクロウ コウモリ てんとうむし ハチ オウム フラミンゴ ドラゴン ハクチョウ キツツキ スズメ ツバメ ワシ ペリカン カブトムシ チョウ カッコウ ハト'.split()
WATER='ふぐ アザラシ クジラ サメ タコ クラゲ カニ ラッコ イカ エビ マンボウ ナマズ ウーパー イッカク カモノハシ ビーバー カメ ワニ カバ クリオネ サンゴ マグロ セイウチ ノコギリザメ ニュウドウカジカ シャコ アーケロン サカバンバスピス ホラガイ メガロドン サルコスクス'.split()
SKIP=['ユニコーン','ヒトデ']
s=open('sim.js',encoding='utf-8').read();o=open(sys.argv[1],encoding='utf-8').read();N=re.findall(r"^ mk\('([^']+)'",s,re.M)
def fmt(v):return ('%.3f'%v).rstrip('0').rstrip('.')
for n in N:
    a=re.search(r"^ mk\('%s'.*$"%n,s,re.M).group(0);b=re.search(r"^ mk\('%s'.*$"%n,o,re.M).group(0)
    wt=re.search(r"\bwt:([0-9.]+)",a)[1];b=re.sub(r"\bwt:[0-9.]+","wt:"+wt,b) if 'wt:' in b else re.sub(r"\}\)([,\]];?)$",r",wt:%s})\1"%wt,b)
    if n not in SKIP:
        g=lambda k:float((re.search(r"\b%s:([0-9.]+)"%k,b) or [0,1])[1]);rg,air=g('rg'),g('air');t=math.sqrt(rg*air);r=air/rg
        if n in AIR:r=max(r,2.2)
        elif n in WATER:r=r
        else:r=min(r,.55)
        for k,v in(('rg',t/math.sqrt(r)),('air',t*math.sqrt(r))):
            b=re.sub(r"\b%s:[0-9.]+"%k,"%s:%s"%(k,fmt(v)),b) if re.search(r"\b%s:"%k,b) else re.sub(r"\}\)([,\]];?)$",r",%s:%s})\1"%(k,fmt(v)),b)
    s=s.replace(a,b)
open('sim.js','w',encoding='utf-8').write(s)
