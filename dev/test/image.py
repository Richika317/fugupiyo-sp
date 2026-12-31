# 動物のイメージどおりの「わく」。強さの調整(balance.py)は、このわくの中だけで数字を動かす(ユーザーの希望: 動物のイメージを損なわない)
# python3 ../t/image.py で、今の数字をわくの中に入れる(fugu3 の中で)
import re,sys
FAST='オオカミ カマキリ ヒクイドリ マグロ シャコ チーター ツバメ うさぎ ダチョウ カンガルー シマウマ ねこ きつね いぬ ハチ スズメ リス ねずみ ハムスター ワシ トラ ライオン シカ イカ サメ ユニコーン コウモリ カッコウ ハト キツツキ ペンギン チョウ'.split()
SLOW='ホラガイ メガロドン サルコスクス サンゴ セイウチ ニュウドウカジカ アーケロン アルゼンチノサウルス ナマケモノ カメ カタツムリ ゾウ マンモス カバ サイ クジラ きょうりゅう コアラ パンダ マンボウ ヒトデ クラゲ ウーパー ナマズ うし ゴリラ ワニ アザラシ カピバラ アルマジロ ヤマアラシ ハリネズミ ダンゴムシ クリオネ'.split()
RAMMER='メガロドン サルコスクス オオカミ ヒクイドリ マグロ セイウチ アーケロン アルゼンチノサウルス イノシシ サイ うし ヤギ シカ カブトムシ イッカク トラ ライオン くま ゴリラ ゾウ マンモス きょうりゅう カバ ワニ サメ カンガルー ダチョウ ペンギン'.split()   # 体当たりが強いイメージ
SKIP={'ヒトデ'}
KICK={'fast':(1.12,1.45),'mid':(.9,1.12),'slow':(.7,.9)}      # 移動速度
PW={'strong':(1.0,1.8),'mid':(.7,1.3),'weak':(.3,.95)}        # うんちの威力・ふっとばし(重い動物ほど強い)
RAM={'strong':(1.1,1.7),'mid':(.85,1.2),'weak':(.5,.95)}      # 体当たりの威力・ふっとばし(重い動物と、突進する動物が強い)
def rows(s):return re.findall(r"^ mk\('([^']+)'.*$",s,re.M)
def row(s,n):return re.search(r"^ mk\('%s'.*$"%n,s,re.M).group(0)
def get(r,k,d=1):
    m=re.search(r"\b%s:([0-9.]+)"%k,r);return float(m[1]) if m else d
def put(r,k,v):
    v=v if isinstance(v,str) else ('%.3f'%v).rstrip('0').rstrip('.')
    return re.sub(r"\b%s:[0-9.]+"%k,"%s:%s"%(k,v),r) if re.search(r"\b%s:"%k,r) else re.sub(r"\}\)([,\]];?)$",r",%s:%s})\1"%(k,v),r)
def cls(n,r):
    wt=get(r,'wt');multi=any(re.search(r"\b%s:"%k,r) for k in('cnt','burst','shotg','twin','dna','nk','stick','chg','hold'))
    return {'kick':'fast' if n in FAST else 'slow' if n in SLOW else 'mid','pw':None if multi else 'strong' if wt>1.1 else 'weak' if wt<.9 else 'mid','ram':'strong' if wt>1.1 or n in RAMMER else 'weak' if wt<.9 else 'mid'}
def lim(n,r):
    c=cls(n,r);wt=get(r,'wt');L={'kick':KICK[c['kick']],'pw':PW[c['pw']] if c['pw'] else (.15,1.8),'ram':RAM[c['ram']]}
    # 軽い動物は体重で大きく不利なので、長所のわくを広げる: ふつうの速さなら「すばしっこい」(1.3まで)。のろくて軽い動物は、うんちだけは強くできる(1.3まで)
    if wt<.9 and c['kick']=='mid':L['kick']=(.9,1.3)
    if wt<.9 and c['pw']=='weak':L['pw']=(.3,1.3 if c['kick']=='slow' else 1.1)
    return L
if __name__=='__main__':
    s=open('sim.js',encoding='utf-8').read()
    for n in rows(s):
        if n in SKIP:continue
        a=row(s,n);b=a;L=lim(n,a)
        for k in('kick','pw','ram'):
            v=get(a,k);nv=min(L[k][1],max(L[k][0],v))
            if abs(nv-v)>1e-9:b=put(b,k,nv)
        s=s.replace(a,b)
    open('sim.js','w',encoding='utf-8').write(s)
