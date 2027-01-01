# タイトルの集合絵: 全キャラを全部の場所に置いて、絵の上で切れないか、ロゴ「フグぴよ」の字にかぶらないか。8123番
exec(open('/home/claude/t/b.py').read().split('with sync_playwright')[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=ctx(b,viewport={'width':1280,'height':720}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_function('typeof menu==="function"&&!!W',timeout=90000)
    print('くじに入る数',g.evaluate("""()=>{const no=[0,1,...['サメ','パンダ','カエル','ぶた','ねこ','ペンギン','きつね'].map(n=>CH.findIndex(c=>c.n===n))];window.no_=no;const S=new Set();let t=0;for(let i=0;i<4000;i++){const L=castOf(no);t+=L[0].t?1:0;for(const l of L)S.add(l.c)}window.t_=t/4000;return S.size+' / 後ろに出られる '+(CH.length-no.length)+' デカいのが立つ割合 '+(t/40).toFixed()+'%'}"""))
    r=g.evaluate("""async()=>{const big=c=>ARTB[CH[c].n]||1,sl=[];for(let i=0;i<400&&sl.length<10;i++){const L=castOf(no_);if(!L[0].t)for(const l of L)if(!sl.some(s=>s.x===l.x))sl.push(l)}
     const W_=450,H_=350,cv=document.createElement('canvas');cv.width=W_;cv.height=H_;const q=cv.getContext('2d',{willReadFrequently:true}),out=[];
     const logo=(px,py)=>{const X=(px-W_/2)*600/H_,Y=300-py*600/H_,x=384+X*1.2,y=(300-Y)*1.2;if(x<45||x>585)return false;const t=(x-40)/547;return y>116-37*t&&y<228-37*t};let n=0;
     for(let c=0;c<CH.length;c++){if(no_.includes(c))continue;const J=sl.filter(s=>s.top<200||big(c)<1.2).map(s=>({w:W_,h:H_,L:[{...s,c}],s}));if(big(c)>=1.4)J.push({w:W_,h:H_,L:[{c,t:1}],s:{x:'ドーン'}});
      const I=artShots(J);for(let i=0;i<I.length;i++){await I[i].decode();q.clearRect(0,0,W_,H_);q.drawImage(I[i],0,0);const D=q.getImageData(0,0,W_,H_).data;let top=0,lg=0,all=0;for(let y=0;y<H_;y++)for(let x=0;x<W_;x++)if(D[(y*W_+x)*4+3]>128){all++;if(y<1)top++;if(logo(x,y))lg++}n++;if(top>0||lg>14||all<200)out.push([CH[c].n,J[i].s.x,'上で切れる'+top,'ロゴに'+lg,'見える'+all].join(' '))}}return[n,...out]}""")
    print('調べた数',r[0],'だめな数',len(r)-1);print('\n'.join(r[1:40]),er)
