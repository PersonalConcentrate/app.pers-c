(function(){
function rate(s) {
  const raw=s.trim().replace('.',',')
  if (!/^\d{1,4}(,\d{1,2})?$/.test(raw))return null
  const [rub,frac='']=raw.split(',')
  const kopeks=Number(rub)*100+Number(frac.padEnd(2,'0'))
  if(!kopeks)return null
  return {label:String(Number(rub))+(frac.length?','+frac:''),hundred:String(kopeks).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
}
function caption(first,second,tone){
  const u=rate(first),g=rate(second)
  if(!u||!g)return null
  const middle='1 USDT = '+u.label+' ₽  ·  1 GRAM = '+g.label+' ₽'
  if(tone==='example')return ['⚡ 100 USDT — это '+u.hundred+' ₽ по новому курсу',middle,'Обменять →']
  if(tone==='short')return ['⚡ Курсы обновились. Меняем?',middle,'Обменять →']
  return ['⚡ Сколько выйдет в рублях?',middle,'Обменять →']
}

function drawFX(canvas, assets, layout, first, second, time=0, prior=null){
 let c=canvas.getContext("2d");const W=1200,H=900, slope=Math.PI/180, white='#f6faf6', green='#44f06b';
 c.save(); c.scale(canvas.width/W,canvas.height/H);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(assets[layout],0,0,W,H);
 const stops=(grad,cs)=>{cs.forEach((col,i)=>{if(Array.isArray(col))grad.addColorStop(col[0],col[1]);else grad.addColorStop(i/(cs.length-1),col)});return grad}
 const l=(a,b,x,y,...cs)=>stops(c.createLinearGradient(a,b,x,y),cs);
 const circle=(cx,cy,r,f)=>{c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.fillStyle=f;c.fill()};
 function glow(x,y,rx,ry,color){c.save();c.translate(x,y);c.scale(rx,ry);circle(0,0,1,stops(c.createRadialGradient(0,0,0,0,0,1),[color,'rgba(0,0,0,0)']));c.restore()}
 function round(x,y,w,h,r,f,s=null,sz=1){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=sz;c.strokeStyle=s;c.stroke()}}
 function label(str,x,y,size,f='FxBold',color=white,spacing=-.04,align='left',max=1600){
    c.save(); c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';
    do {c.font=size+'px '+f;c.letterSpacing=(size*spacing)+'px';if(c.measureText(str).width<=max||size<22)break;size-=.5;} while(true)
    const wd=c.measureText(str).width;
    c.fillText(str,x,y);c.restore();return wd
 }
 function title(str,x,y,size,max){
    const wd=label(str,x,y,size,'FxBold',white,-.063,'left',max-24);
    circle(x+wd+12,y-5,size*.079,green)
 }
 function logo(x,y,w){c.drawImage(assets.logo,x,y,w,w*151/490)}
 function rule(x,y,w){round(x,y,w,1.7,.8,l(x,y,x+w,y,'#93c09b88','#bbebc48a','#d4ffe336'))}
 function coin(x,y,size,key,fancy){
    const isU=key==='usdt';const tone=isU?'26,240,177':'28,155,255';
    c.save();c.translate(x,y);c.scale(size/128,size/128);
    if(fancy){
      glow(0,0,121,121,'rgba('+tone+',.34)');
      c.save();c.shadowColor='#000a';c.shadowBlur=15;c.shadowOffsetY=12;
      circle(-2,4,65,l(0,-67,0,70,'#fff','#789389','#364448','#bfd5d5','#566561','#e8eae8','#424346'));c.restore()
      circle(0,0,65,l(-31,-68,28,66,'#fff','#b5fffa','#457e87','#faffff','#446667'));
    }
    c.drawImage(assets[key],-63,-63,126,126);
    if(fancy){
      circle(0,0,63,l(-28,-60,23,61,'#ffffff66','#ffffff02','#101e3200','#071d2c42'));
      c.beginPath();c.arc(0,0,60,3.4,5.12); c.lineWidth=1.9;c.strokeStyle='#ffffff99';c.stroke()
    }
    c.restore()
 }
 function panel(x,y,angle,s){
    const type=s.key;
    const isU=type==='usdt',a=isU?'64,250,160':'84,192,255',r=isU?'121,255,190':'95,196,254', w=532,h=209;
    c.save();c.translate(x,y);c.rotate(angle*slope);c.translate(-w/2,-h/2);
    // Separate edge, surface and rim lighting on the editable glass.
    glow(w*.34,h*.52,w*.87,h*1.2,'rgba('+a+',.16)');
    c.save(); c.shadowColor='#010606b8';c.shadowOffsetY=23;c.shadowBlur=30;
    round(0,5,w,h,44,l(0,0,w,h,'#182f27','#09211a','#244337','#09120f'));c.restore()
    c.save();c.shadowColor='rgba('+a+',.65)';c.shadowBlur=14;
    round(0,1,w,h,44,l(0,0,w,h,'rgba('+r+',.22)','#1d352c','#0d201e','#263633'),l(0,h,w*.93,0,'rgba('+r+',.89)','#d7fff284','#61706d66','rgba('+r+',.9)'),3);c.restore()
    c.save();round(0,0,w,h,44,l(0,0,w*.97,h,'rgba('+a+',.26)',isU?'#142823':'#132731','#0b1716',isU?'#21342c':'#233535'));c.clip();
    glow(80,0,280,240,'rgba('+a+',.22)');
    glow(480,230,180,95,'rgba('+r+',.28)');
    glow(445,0,135,40,'#ffffff19');
    glow(32,190,200,40,'rgba('+a+',.14)');
    c.restore();
    round(0,0,w,h,44,null,l(0,0,w,h,'#ffffff',[.155,'rgba('+r+',.3)'],[.31,'#cafff544'],[.61,'rgba('+r+',.43)'],[.82,'rgba('+r+',.94)'],'#ffffff86'),2.4);
    round(3,3,w-6,h-6,41,null,l(0,h,w,0,'rgba('+r+',.64)','#ffffff00','#ffffff11','#dffffa66'),1.5)
    c.save();round(0,0,w,h,44,null);c.clip();reflection(-102,h/2,w+204,h*2,span(.74+.25*s.i,1.91+.25*s.i,4.08+.25*s.i,5.37+.25*s.i),.22,.45);c.restore();
    medallion(105,104,119,s,true);
    movingValues(s,201,104,306,181,'panel');
    c.restore()
 }

// All frames share the same source rates. No interpolated monetary values.
const clamp=v=>Math.max(0,Math.min(1,v)), ease=v=>{v=clamp(v);return .5-.5*Math.cos(Math.PI*v)}, tau=2*Math.PI;
const ramp=(a,b)=>ease((time-a)/(b-a)), span=(a,b,d,e)=>ramp(a,b)-ramp(d,e);
const phase=(i)=>prior?span(1.20,2.04,4.38,5.22):span(1.10+.21*i,1.94+.21*i,4.27+.21*i,5.11+.21*i);
const diffMode=!!prior, intro=diffMode?'Курс сейчас':'Новый курс';
function display(key){
 const i=key==='usdt'?0:1, text=i?'GRAM':'USDT',raw=i?second:first,k=phase(i), reverse=k>=.5;
 const r=rate(raw),previous=diffMode?rate(prior[i]):null;
 let pretty=reverse?(diffMode?previous.label:r.hundred):r.label,
    tag=(reverse&&!diffMode?'100 ':'1 ')+text;
 let delta=null;
 if(diffMode){
    const step=Number(r.hundred.replace(/ /g,''))-Number(previous.hundred.replace(/ /g,''));
    delta=(step>0?'+':step<0?'−':'')+(Math.abs(step)/100).toFixed(2).replace(/\.00$/,'').replace('.',',')+' ₽'
 }
 return {i,key,tag,value:pretty+'\u00a0₽',k,reverse,delta,spin:Math.PI*k};
}
function flare(x,y,size,a,turn=0,clr='153,255,190'){
 if(a<=0.001)return;
 c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(turn);
 glow(0,0,size*1.35,size*1.35,'rgba('+clr+',.38)');
 for(const ratio of [1,.52]){
   c.save();c.scale(ratio,1);glow(0,0,size*1.9,size*.072,'rgba('+clr+',.92)');c.restore()
   c.rotate(Math.PI/2)
 }
 glow(0,0,size*.21,size*.21,'white');circle(0,0,Math.max(size*.04,1.75),'white');c.restore()
}
function reflection(x,y,w,h,t,alpha=.32,angle=0){
 if(t<=0||t>=1)return;
 c.save();c.translate(x+w*t,y);c.rotate(angle);c.globalAlpha*=alpha*Math.sin(t*Math.PI);
 const a=w*.125;
 c.fillStyle=l(-a,0,a,0,'#ffffff00','#c8ffeb20','#d5fff87a','#ffffffcc','#cbf9ff3a','#ffffff00');
 c.fillRect(-a,-h*.72,2*a,1.44*h);c.restore()
}
function medallion(x,y,size,s,fancy=true){
 // A cylindrical token with a metal edge. Its two minted faces carry the same logo.
 const cs=Math.abs(Math.cos(s.spin)),sn=Math.abs(Math.sin(s.spin)),depth=17*sn;
 if(sn<.0001){coin(x,y,size,s.key,fancy);return}
 c.save();c.translate(x,y);c.scale(size/128,size/128);
 const edge=l(0,-65,0,65,'#598376','#fffeef','#627978','#263532','#adc8bf','#f0fff5','#536159');
 const width=64*cs;
 c.fillStyle=edge;c.beginPath();
 c.moveTo(-depth/2,-64);c.lineTo(depth/2,-64);
 c.ellipse(depth/2,0,Math.max(.01,width),64,0,-Math.PI/2,Math.PI/2);
 c.lineTo(-depth/2,64);c.ellipse(-depth/2,0,Math.max(.01,width),64,0,Math.PI/2,Math.PI*1.5);
 c.closePath();c.fill()
 if(cs>.015){
   c.translate((s.k<.5?1:-1)*depth*.5,0);c.scale(cs,1);
   coin(0,0,128,s.key,fancy);circle(0,0,63,'rgba(14,31,29,'+(.41*sn)+')')
   c.clip();reflection(-70,0,140,128,(s.k*2)%1,.54,.4)
 }
 c.restore()
}
function flipHeading(x,y,sz,w,base){
 const a=diffMode?phase(0):span(1.33,1.92,4.51,5.11),back=a>.5;
 const text=back?(diffMode?'Было':'А за 100?'):(diffMode?intro:base);
 c.save();c.translate(x,y+(back?1-a:-a)*41);c.globalAlpha*=Math.abs(Math.cos(Math.PI*a));
 if(back&&!diffMode)label(text,0,0,sz,'FxBold',white,-.063,'left',w)
 else title(text,0,0,sz,w);
 c.restore()
}
function movingValues(s,x,y,w,h,style){
 // Keep quantity and result together on a single rotating face.
 const k=s.k, cs=Math.abs(Math.cos(Math.PI*k)), sn=Math.sin(Math.PI*k);
 if(cs<.025)return;
 c.save();c.translate(x,y);
 c.beginPath();c.rect(-4,-h*.52,w+8,h*1.04);c.clip();
 c.translate(0,(s.reverse?1-k:-k)*h*.55);c.scale(1,cs);c.globalAlpha*=Math.min(1,cs*2.2);
 if(style==='panel'){
    label(s.tag,2,-30,42,'FxSemi',s.i?'#d8edff':'#e1fff1',-.037,'left',w);
    label(s.value,0,61,98,'FxBold',s.reverse&&!diffMode?'#8effaa':white,-.056,'left',w)
 }else{
    label(s.tag,0,14, s.reverse&&!diffMode?32:42,'FxSemi','#eff5ee',-.045,'left',s.reverse&&!diffMode?151:150);
    label(s.value,w,23,78,'FxBold',s.reverse&&!diffMode?'#8effaa':white,-.056,'right',s.reverse&&!diffMode?177:192)
 }
 c.restore();
}
function compareNote(x,y,sz){
 if(!diffMode)return
 const u=display('usdt'),g=display('gram')
 const k=span(1.32,1.58,4.81,5.08);
 c.save();c.globalAlpha*=1-k;c.shadowColor='#010302';c.shadowBlur=7;
 label('USDT '+u.delta+'   ·   GRAM '+g.delta,x,y,sz,'FxSemi','#c6dece',-.026,'left',layout==='lynx'?507:483)
 c.restore()
}

function heroCard(s,top){
 const x=61,w=576,h=174,cy=top+h/2,cx=x+w/2;
 const cos=Math.abs(Math.cos(s.spin)),sn=Math.sin(s.spin),sign=s.reverse?-1:1;
 const hot=s.reverse&&!diffMode,accent=hot?'#b8ffcc':'#ffffff';
 function face(){
    const radius=34;
    round(0,0,w,h,radius,l(0,0,w,0,hot?'#1d633c':'#1a3027',hot?'#0d4224':'#10221c',hot?'#0b341f':'#0b1714'),l(0,0,w,h,'#b3ffd5','#47906f','#375e48',hot?'#7dff89':'#5daf72'),2.2);
    c.save();round(1,1,w-2,h-2,radius-1,null);c.clip()
    glow(44,6,254,185,s.i?'#249eff3d':'#23db7b40');
    glow(451,180,280,90,hot?'#48ed7566':'#41d66521');
    round(0,0,w,h,34,l(0,0,0,h,'#ffffff14','#ffffff00','#00000013'));
    if(sn>.01)round(0,0,w,h,34,l(0,0,0,h,'rgba(233,255,243,'+(sn*(sign>0?.47:.06))+')','rgba(6,12,11,'+(sn*.40)+')','rgba(0,0,0,'+(.4*sn)+')'))
    const sweep=span(2.05+.2*s.i,3.05+.2*s.i,5.1+.2*s.i,5.95+.03*s.i);
    reflection(-60,h/2,w+120,h*2,sweep,.23,.44);
    c.restore()
    coin(hot?65:82,h/2,hot?84:100,s.key,true);
    const left=hot?122:157;
    const len=label(s.tag,left,hot?99:102,hot?36:44,'FxSemi',white,-.046,'left',hot?203:168)
    const ax=left+len+(hot?14:21);
    const maxW=w-ax-80, size=hot?71:88;
    c.save();c.translate(ax,h/2-1);c.lineWidth=4.8;c.lineCap='round';c.lineJoin='round';c.strokeStyle=green;
    c.beginPath();c.moveTo(0,0);c.lineTo(31,0);c.moveTo(20,-11);c.lineTo(31,0);c.lineTo(20,11);c.stroke();c.restore();
    let fontSize=size;
    while(fontSize>22){c.save();c.font=fontSize+'px FxBold';c.letterSpacing=(-.057*fontSize)+'px';const wd=c.measureText(s.value).width;c.restore();if(wd<=maxW+7)break;fontSize-=.5;}
    label(s.value,w-29,h/2+fontSize*.355,fontSize,'FxBold',accent,-.057,'right',maxW+7)
 }
 c.save();c.translate(cx,cy-9*sn);
 const r=sn*7;
 if(sn>.005){
    // Cylindrical lip and perspective foreshortening of an actual rotating rectangular plate.
    const depth=h*.5*cos;
    const topW=w/(1+sn*sign*.069),bottomW=w/(1-sn*sign*.069);
    const edgeY=(sign>0?depth:-depth) / (1-.069*sn),edgeW=(sign>0?bottomW:topW)-50*cos;
    round(-edgeW*.5+8,edgeY-r,edgeW-16,2*r,Math.max(.2,r),l(0,edgeY-r,0,edgeY+r,'#225939','#39ef8d','#c8ffeb','#476d58','#0a3520'))
    if(cos>.025){
      const target=c,buf=assets.plate||(assets.plate=assets.create(588,186));
      c=buf.getContext('2d');c.clearRect(0,0,588,186);c.save();c.translate(6,6);face();c.restore();c=target;
      const factor=y=>1/(1-(y-h*.5)*sn*sign/1260);
      const yy=y=>(y-h*.5)*cos*factor(y);
      const steps=76;
      for(let i=0;i<steps;i++){
        const a=i*(h+10)/steps-5,b=(i+1)*(h+10)/steps-5,f=factor((a+b)/2);
        const start=yy(a),d=yy(b)-start;
        c.drawImage(buf,0,a+6,w+12,b-a,-(w*.5+6)*f,start-.4,(w+12)*f,d+.8)
      }
    }
 }else{
    c.translate(-w/2,-h/2);face()
 }
 c.restore();
}
function heroGlasses(){
 const t=span(.20,1.16,3.71,4.64);
 if(t<=0||t>=1)return;
 c.save();
 c.beginPath();
 c.moveTo(735,327);c.bezierCurveTo(758,315,800,312,823,316);c.bezierCurveTo(826,343,809,371,764,366);c.quadraticCurveTo(744,362,735,327);
 c.moveTo(849,324);c.bezierCurveTo(865,303,921,291,940,294);c.bezierCurveTo(959,334,918,351,881,348);c.quadraticCurveTo(863,348,849,324);c.closePath();
 c.clip();reflection(680,330,330,150,t,.8,.42);c.restore();
 flare(941,291,56,.8*Math.pow(Math.sin(t*Math.PI),5),-.21);
}
function glassLight(){
 // The highlight follows the original steel orbit in front of the X.
 const p=span(.22,2.37,3.42,5.73);
 if(p<=0||p>=1)return
 const q=1-p;
 const x=q*q*q*554+3*q*q*p*535+3*q*p*p*874+p*p*p*977;
 const y=q*q*q*386+3*q*q*p*455+3*q*p*p*584+p*p*p*600;
 const k=Math.sin(Math.PI*p);
 c.save();c.globalCompositeOperation='screen';
 glow(x,y,101,78,'rgba(88,255,122,'+.46*k+')');flare(x,y,64,.96*k,.36);
 c.restore()
 const t=span(1.36,3.02,3.18,4.94)
 c.save();c.beginPath();c.ellipse(1031,578,78,75,.55,0,tau);c.clip();reflection(900,575,248,200,t,.63,.38);c.restore();
 c.save();c.beginPath();
 const outer=[[603,181],[622,158],[744,140],[819,296],[946,119],[1095,96],[1132,119],[912,426],[1101,724],[1088,753],[932,744],[796,490],[665,723],[559,720],[535,700],[721,411]];
 outer.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.clip();
 c.globalCompositeOperation='screen';reflection(290,389,1070,900,p,.29,.45);c.restore()
}
const us=display('usdt'),gr=display('gram');
if(layout==='lynx'){
  logo(61,47,209);flipHeading(545,143,74,603,'Курсы обмена')
  const shift=span(.44,2.1,3.78,5.44);
  panel(797+shift*17,332-shift*8,-5.25+4.35*shift,us);
  panel(871-30*shift,586+shift*7,4.7-3.9*shift,gr);
  compareNote(635,765,29)
  label('@FlipXpaybot',1138,835,33,'FxSemi','#73f89a',-.036,'right');
  flare(269,641,41,Math.pow(Math.max(0,Math.sin((time-.19)*Math.PI/.90)),4)*span(.12,.28,1.22,1.42),-.13)
}else if(layout==='glass'){
  glassLight();logo(64,57,226);flipHeading(64,276,71,544,'Курсы обмена');
  const row=(y,s)=>{
    medallion(102,y,75,s,false)
    movingValues(s,155,y,357,130,'line')
  };
  rule(65,344,447);row(425,us);rule(65,507,447);row(587,gr);rule(65,666,447);
  compareNote(65,736,29);label('@FlipXpaybot',64,827,33,'FxSemi','#6df58a',-.04)
}else{
  logo(62,55,220);heroGlasses()
  flipHeading(60,270,85,575,'Новый курс')
  heroCard(us,334);heroCard(gr,533);
  compareNote(64,761,31);label('@FlipXpaybot',64,832,35,'FxSemi','#6df58a',-.04)
}
c.restore()
}

/* Local GIF89a encoder. Fixed palette per design. Store only changed pixels. */
function createGIF(w,h,colors){
 const out=[],table=new Int16Array(1<<18).fill(-1);
 const bytes=(...a)=>{for(let i=0;i<a.length;i++)out.push(a[i]&255)};
 const str=s=>{for(const ch of s)bytes(ch.charCodeAt(0))};
 const word=n=>bytes(n,n>>8)
 str('GIF89a');word(w);word(h);bytes(247,0,0);
 for(let i=0;i<768;i++)out.push(colors[i])
 bytes(33,255,11);str('NETSCAPE2.0');bytes(3,1,0,0,0);
 const dither=[-4,0,-3,1,2,-2,3,-1,-3,1,-4,0,3,-1,2,-2]
 function nearest(idx){
   let r=(idx>>12)*4+2,g=((idx>>6)&63)*4+2,b=(idx&63)*4+2,best=1e10,k=0;
   for(let i=0;i<765;i+=3){
     let dr=r-colors[i],dg=g-colors[i+1],db=b-colors[i+2],d=3*dr*dr+4*dg*dg+2*db*db;
     if(d<best){best=d;k=i/3;if(d<3)break}
   }
   return table[idx]=k
 }
 function encode(a){
    bytes(8)
    let hash=new Int32Array(16384),codes=new Uint16Array(16384),next=258,bits=9,num=0,nbit=0;
    let block=out.length;out.push(0)
    const push=n=>{
      num|=n<<nbit;nbit+=bits;
      while(nbit>=8){
        out.push(num&255);num>>>=8;nbit-=8;
        if(++out[block]===255){block=out.length;out.push(0)}
      }
    }
    push(256);let prev=a[0];
    for(let i=1;i<a.length;i++){
       const v=a[i],key=1+((prev<<8)|v);let b=((prev*547)^(v*199))&16383;
       while(hash[b]!==0&&hash[b]!==key)b=(b+1)&16383;
       if(hash[b]){prev=codes[b];continue}
       push(prev)
       if(next===(1<<bits)&&bits<12)bits++
       if(next<4096){hash[b]=key;codes[b]=next++}
       else{push(256);hash.fill(0);next=258;bits=9}
       prev=v
    }
    push(prev);if(next===(1<<bits)&&bits<12)bits++;push(257)
    if(nbit){out.push(num&255);++out[block]}
    if(out[block])out.push(0)
 }
 let last=null,delayAt;
 function add(rgba,delay){
   const frame=new Uint8Array(w*h)
   let l=w,r=-1,t=h,b=-1;
   const sat=v=>v<0?0:v>255?255:v;
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
      const p=i<<2,d=dither[(y%4)*4+(x%4)];
      const j=(sat(rgba[p]+d)>>2)<<12|(sat(rgba[p+1]+d)>>2)<<6|(sat(rgba[p+2]+d)>>2);
      const q=table[j]===-1?nearest(j):table[j];frame[i]=q;
      if(last&&last[i]===q)continue;
      if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y
   }
   if(r<0){
      const sum=delay+out[delayAt]+256*out[delayAt+1]
      out[delayAt]=sum&255;out[delayAt+1]=sum>>8;return
   }
   let part=frame;
   if(last){
     part=new Uint8Array((r-l+1)*(b-t+1));let n=0;
     for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){let i=y*w+x;part[n++]=frame[i]===last[i]?255:frame[i]}
   }
   bytes(33,249,4,last?5:4);delayAt=out.length;word(delay);bytes(255,0,44);
   word(l);word(t);word(r-l+1);word(b-t+1);bytes(0);
   encode(part);last=frame
 }
 return {add,finish(){out.push(59);return Uint8Array.from(out)}}
}


function phoneRates(g,art,first,second,t){
  const [logo,usd,gram]=art,green='#44f06b',white='#f5f8f6',pale='#bcffce'
  const step=(a,b)=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,(t-a)/(b-a))))
  const mix=(n)=>step(1.342+n,1.886+n)-step(4.069+n,4.674+n)
  const number=(v,m)=>{let r=Math.round(v*100)*m
    return (Math.floor(r/100)+'').replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+(r%100?','+('0'+r%100).slice(-2).replace(/0$/,''):'')}
  function tx(s,x,y,size,col,width,weight='SemiBold',space=-.05,align='left'){
    g.save();g.fillStyle=col;g.textAlign=align
    do{g.font=size+'px Fx'+weight;g.letterSpacing=(size*space)+'px';if(g.measureText(s).width<=width)break;size-=.5}while(size>=15)
    g.fillText(s,x,y);let w=g.measureText(s).width;g.restore();return w
  }
  function line(x,y,w,c0,c1){
    let grad=g.createLinearGradient(x,y,x+w,y);grad.addColorStop(0,c0);grad.addColorStop(1,c1)
    g.fillStyle=grad;g.fillRect(x,y,w,2)
  }
  function turn(v,x,y,h,f){
    let b=v>.5,d=b?1-v:v
    const a=1-d*2
    if(a<.008)return
    g.save();g.beginPath();g.rect(x-5,y-h*.58,760,h*1.16);g.clip()
    g.translate(x,y+(b?1:-1)*h*d*.97)
    g.scale(1,.4+.6*a);g.globalAlpha*=Math.min(1,a*2.12)
    f(b);g.restore()
  }
  function row(i,cy,val,name,src){
    const k=mix(i*.084),angle=Math.cos(k*Math.PI),a=1-Math.abs(angle)
    g.save()
    let gg=g.createRadialGradient(135,cy,1,135,cy,124)
    gg.addColorStop(0,i?'#0398fd34':'#04cc9150');gg.addColorStop(1,'#0adaff00');g.fillStyle=gg;g.fillRect(0,cy-125,275,250)
    g.translate(135,cy);g.scale(Math.max(.07,Math.abs(angle)),1)
    g.beginPath();g.arc(0,0,55,0,Math.PI*2);g.fillStyle='#d9e9ef';g.fill()
    g.drawImage(src,-53,-53,106,106)
    let light=g.createLinearGradient(-30,-50,37,48)
    light.addColorStop(0,'#ffffff76');light.addColorStop(.41,'#ffffff00');light.addColorStop(1,'#07203026');g.fillStyle=light;g.fill();g.restore()
    turn(k,214,cy,117,(b)=>{
      let face=(b?'100 ':'1 ')+name
      const end=tx(face,0,18,b?45:52,white,b?244:218,'SemiBold',-.052)
      let x=end+21
      let amt=number(val,b?100:1)+'\u00a0₽'
      let space=524-x-60
      g.save();g.lineWidth=6.8;g.lineJoin='round';g.lineCap='round';g.strokeStyle=green;g.beginPath()
      g.moveTo(x,0);g.lineTo(x+40,0);g.moveTo(x+24,-15);g.lineTo(x+40,0);g.lineTo(x+24,15);g.stroke();g.restore()
      tx(amt,525,b?24:29,b?70:84,b?pale:white,space,'SemiBold',-.052,'right')
    })
    const flare=Math.sin(k*Math.PI)**5
    if(flare>.01){
      g.save();let l=g.createLinearGradient(202,cy,747,cy)
      l.addColorStop(0,'#4aff7200');l.addColorStop(.51,'#b9ffcf');l.addColorStop(1,'#4aff7200')
      g.fillStyle=l;g.globalAlpha=flare;g.shadowBlur=16;g.shadowColor='#4aff72';g.fillRect(202,cy-2,545,4);g.restore()
    }
    g.restore()
  }
  g.save()
  g.drawImage(logo,81,88,299,92.1)
  turn(mix(-.057),76,342,155,b=>{
    const title=b?'А за 100':'Новый курс'
    let n=tx(title,0,36,112,white,638,'SemiBold',-.061)
    tx(b?'?':'.',n,36,112,green,64,'SemiBold',-.065)
  })
  line(81,458,663,'#d9f3df55','#d9f3df20')
  row(0,556,first,'USDT',usd)
  line(81,654,663,'#d9f3df55','#d9f3df20')
  row(1,754,second,'GRAM',gram)
  line(81,854,663,'#d9f3df55','#d9f3df20')
  tx('@FlipXpaybot',81,979,45,green,560,'Medium',-.037)
  g.restore()
}

function touchRates(g,art,first,second,t){
  const [logo,usd,gram]=art,green='#44f06b',white='#f5f8f6',pale='#bcffce'
  const step=(a,b)=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,(t-a)/(b-a))))
  const mix=(n)=>step(1.36+n,1.837+n)-step(4.069+n,4.674+n)
  const number=(v,m)=>{let r=Math.round(v*100)*m
    return (Math.floor(r/100)+'').replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+(r%100?','+('0'+r%100).slice(-2).replace(/0$/,''):'')}
  function tx(s,x,y,size,col,width,weight='SemiBold',space=-.05,align='left'){
    g.save();g.fillStyle=col;g.textAlign='left'
    do{g.font=size+'px Fx'+weight;g.letterSpacing=(size*space)+'px';if(g.measureText(s).width<=width)break;size-=.5}while(size>=15)
    let w=g.measureText(s).width;g.fillText(s,x-(align==='right'?w:0),y);g.restore();return w
  }
  function line(x,y,w,c0,c1){
    let grad=g.createLinearGradient(x,y,x+w,y);grad.addColorStop(0,c0);grad.addColorStop(1,c1)
    g.fillStyle=grad;g.fillRect(x,y,w,2)
  }
  function turn(v,x,y,h,f){
    let b=v>.5,d=b?1-v:v
    const a=1-d*2
    if(a<.008)return
    g.save();g.beginPath();g.rect(x-5,y-h*.58,760,h*1.16);g.clip()
    g.translate(x,y+(b?1:-1)*h*d*.97)
    g.scale(1,.4+.6*a);g.globalAlpha*=Math.min(1,a*2.12)
    f(b);g.restore()
  }
  function row(i,cy,val,name,src){
    g.save();const k=mix(i*.084),angle=Math.cos(k*Math.PI),a=1-Math.abs(angle)
    g.save()
    let gg=g.createRadialGradient(135,cy,1,135,cy,124)
    gg.addColorStop(0,i?'#0398fd34':'#04cc9150');gg.addColorStop(1,'#0adaff00');g.fillStyle=gg;g.fillRect(0,cy-125,275,250)
    g.translate(135,cy);g.scale(Math.max(.07,Math.abs(angle)),1)
    g.beginPath();g.arc(0,0,55,0,Math.PI*2);g.fillStyle='#d9e9ef';g.fill()
    g.drawImage(src,-53,-53,106,106)
    let light=g.createLinearGradient(-30,-50,37,48)
    light.addColorStop(0,'#ffffff76');light.addColorStop(.41,'#ffffff00');light.addColorStop(1,'#07203026');g.fillStyle=light;g.fill();g.restore()
    turn(k,214,cy,117,(b)=>{
      let face=(b?'100 ':'1 ')+name
      const end=tx(face,0,18,b?45:52,white,b?244:218,'SemiBold',-.052)
      let x=Math.max(b?234:193,end+15)
      let amt=number(val,b?100:1)+'\u00a0₽'
      let space=524-x-60
      g.save();g.lineWidth=6.8;g.lineJoin='round';g.lineCap='round';g.strokeStyle=green;g.beginPath()
      g.moveTo(x,0);g.lineTo(x+40,0);g.moveTo(x+24,-15);g.lineTo(x+40,0);g.lineTo(x+24,15);g.stroke();g.restore()
      tx(amt,525,b?24:29,b?70:84,b?pale:white,space,'SemiBold',-.052,'right')
    })
    const flare=Math.sin(k*Math.PI)**5
    if(flare>.01){
      g.save();let l=g.createLinearGradient(202,cy,747,cy)
      l.addColorStop(0,'#4aff7200');l.addColorStop(.51,'#b9ffcf');l.addColorStop(1,'#4aff7200')
      g.fillStyle=l;g.globalAlpha=flare;g.shadowBlur=16;g.shadowColor='#4aff72';g.fillRect(202,cy-2,545,4);g.restore()
    }
    g.restore()
  }
  g.save()
  g.translate(-7,0);g.scale(.931,.931);g.translate(0,36);g.drawImage(logo,81,88,299,92.1)
  turn(step(1.186,1.625)-step(3.999,4.539),76,342,155,b=>{
    const title=b?'А за $100':'Новый курс'
    let n=tx(title,0,36,112,white,638,'SemiBold',b?-.045:-.061)
    tx(b?'?':'.',n,36,112,green,64,'SemiBold',-.065)
  })
  line(81,458,663,'#d9f3df55','#d9f3df20')
  row(0,556,first,'USDT',usd)
  line(81,654,663,'#d9f3df55','#d9f3df20')
  row(1,754,second,'GRAM',gram)
  line(81,854,663,'#d9f3df55','#d9f3df20')
  tx('@FlipXpaybot',81,979,45,green,560,'Medium',-.037)
  g.restore()
}


const palettes={"lynx":[0,0,0,0,6,5,0,6,5,0,8,6,1,1,1,1,1,1,1,4,2,1,7,6,1,9,8,1,11,8,1,16,10,1,144,224,2,7,7,2,12,10,2,14,11,2,152,235,3,5,5,3,10,10,3,18,11,3,20,12,4,3,3,4,16,14,4,23,13,5,22,17,6,27,16,6,27,19,7,6,7,8,26,22,8,33,20,9,8,9,9,31,23,10,22,23,10,36,23,11,39,24,12,12,12,13,25,26,13,30,30,13,42,26,14,47,29,15,15,15,15,29,34,15,35,43,16,20,20,16,41,50,16,43,34,16,51,30,17,29,28,17,35,34,17,37,31,17,51,35,18,34,39,18,42,39,19,18,19,19,40,53,19,57,32,21,49,42,21,57,39,22,41,37,22,62,35,22,70,37,23,22,23,23,34,32,23,56,65,25,39,45,25,40,40,25,125,185,25,138,204,26,47,54,27,26,27,28,38,35,28,55,48,29,57,46,29,88,64,30,29,31,31,41,39,33,77,37,34,32,34,34,54,62,34,63,76,34,88,39,34,98,71,35,67,44,35,110,78,36,37,40,36,76,55,36,164,236,37,45,42,37,71,87,38,120,88,38,121,85,39,37,36,40,44,48,40,63,56,40,81,102,40,137,101,40,157,121,43,99,47,43,141,97,44,139,96,45,106,139,45,147,111,46,71,61,46,85,58,46,91,115,46,99,127,47,42,40,47,51,53,47,119,66,49,151,104,49,154,106,50,49,44,50,113,148,50,132,103,50,161,123,54,109,136,54,130,90,55,122,158,55,162,111,56,53,49,56,121,154,56,125,163,57,111,86,57,138,59,58,94,66,60,59,60,60,117,21,61,153,100,64,59,52,65,242,105,67,78,77,69,66,66,70,78,64,72,66,59,73,140,176,73,171,136,74,111,54,74,122,142,74,170,114,76,88,86,78,72,68,79,87,73,83,76,72,83,159,199,83,172,221,84,95,103,84,127,106,85,98,81,86,132,55,87,81,77,87,181,145,89,149,46,91,94,91,92,86,81,92,184,234,93,105,112,95,146,121,97,91,91,97,128,75,98,108,90,100,167,42,101,92,84,101,140,151,103,101,98,103,113,108,108,197,138,108,242,143,110,101,93,110,135,125,111,122,117,111,182,49,113,109,107,114,116,122,114,144,92,115,109,108,115,119,104,118,110,101,120,144,134,122,118,116,122,198,50,123,118,116,124,214,149,125,190,164,126,118,109,126,165,139,127,155,144,129,128,123,129,136,119,129,170,156,129,234,76,130,127,130,130,134,138,130,216,72,132,127,123,132,184,209,133,128,118,134,126,123,134,153,159,136,126,116,136,166,108,137,254,162,139,138,133,140,137,141,140,189,98,140,211,179,140,254,168,141,137,132,143,136,132,143,138,128,143,204,223,144,164,170,144,253,173,146,136,127,147,230,173,148,148,143,149,232,155,151,147,142,151,147,151,152,149,138,153,146,142,153,158,140,156,147,138,157,161,156,158,185,133,159,226,197,160,204,113,161,180,180,161,221,235,162,159,163,163,159,154,163,160,149,164,157,154,167,158,149,171,178,165,172,201,147,174,169,164,174,228,96,182,177,173,183,197,194,188,244,215,191,220,157,192,188,185,196,242,176,201,199,197,201,214,211,207,232,244,211,210,210,219,241,251,223,224,224,227,237,230,235,239,236,237,251,247,239,243,240,242,246,243,246,249,246,253,254,254,0,255,0],"glass":[0,0,0,0,1,1,0,1,2,0,2,2,0,3,3,0,4,4,0,6,4,0,7,5,0,8,3,0,9,7,0,10,4,0,12,6,0,15,5,0,19,4,0,19,7,0,22,8,0,23,4,0,23,8,0,25,10,0,26,3,0,26,7,0,26,9,0,29,11,0,30,11,0,31,2,0,33,13,0,35,2,0,35,14,0,37,16,0,38,3,0,41,3,0,45,5,0,49,18,0,54,3,0,57,7,1,0,1,1,0,2,1,0,3,1,1,1,1,1,2,1,1,3,1,2,3,1,3,3,1,3,4,1,4,5,1,7,6,1,12,4,1,14,6,1,15,6,1,18,7,1,25,10,1,29,13,1,30,8,1,34,7,1,38,13,1,39,16,1,41,13,1,45,18,1,49,5,1,52,15,1,55,17,1,60,12,1,64,13,1,72,19,1,73,7,1,76,15,1,86,12,1,98,20,1,152,235,2,2,4,2,7,6,2,11,7,2,34,15,2,57,20,2,67,15,2,81,18,2,92,16,2,102,23,3,2,5,3,21,9,3,42,18,3,106,25,4,6,7,4,13,8,4,132,27,4,139,29,4,152,230,5,86,26,5,110,26,5,147,32,7,91,28,7,110,165,7,115,30,7,143,220,7,154,38,8,24,13,8,77,26,9,40,19,9,130,197,10,120,32,10,161,42,11,61,23,11,171,43,12,96,31,13,27,16,13,71,26,13,125,35,13,191,54,14,51,24,14,228,62,15,44,23,15,180,51,16,33,20,22,101,38,23,30,24,23,130,45,24,57,30,26,36,26,26,75,35,26,202,66,27,81,38,27,137,50,30,61,36,32,41,32,32,145,55,32,214,71,35,86,44,35,168,63,36,158,119,37,46,36,37,108,50,37,158,121,37,188,74,38,97,50,39,161,123,40,51,40,41,151,117,42,57,42,42,155,63,43,65,45,44,176,72,48,70,50,49,54,47,49,116,59,49,239,92,53,198,86,54,61,52,54,75,56,55,225,93,56,108,108,57,153,84,57,248,103,58,92,61,58,125,67,59,66,57,59,81,61,60,166,108,61,105,69,61,135,73,65,90,71,66,72,64,67,169,84,70,210,98,72,77,70,74,116,79,74,184,92,75,100,77,76,109,88,76,235,111,77,149,89,78,83,75,79,162,211,82,110,93,83,136,109,85,90,82,85,112,88,85,134,153,86,194,103,87,129,91,87,222,114,91,96,88,91,165,106,91,246,127,95,101,92,101,106,98,101,142,106,102,125,103,104,204,119,106,111,103,106,122,107,106,235,132,107,182,121,110,123,106,111,129,116,112,132,121,113,115,110,113,159,121,116,139,116,119,246,145,120,122,116,120,218,137,121,136,121,121,200,137,124,138,119,127,129,123,128,176,139,128,254,158,133,240,156,134,215,151,135,137,131,137,151,134,138,204,154,140,200,189,144,145,141,144,252,170,145,147,139,146,233,161,147,161,144,149,151,150,150,151,153,151,201,163,152,153,149,156,172,154,157,159,151,159,251,180,160,161,157,161,228,181,165,167,166,166,167,168,166,168,160,168,169,165,171,180,169,177,251,194,179,178,175,180,190,179,190,189,186,191,200,190,195,251,209,202,201,198,204,214,206,213,212,210,215,231,219,222,222,220,227,232,228,228,244,232,230,230,228,238,240,238,239,243,240,239,251,244,241,246,242,243,248,244,244,247,245,244,249,246,248,250,249,254,255,254,0,255,0],"hero":[0,0,0,0,1,1,0,1,2,0,7,2,1,0,1,1,2,1,1,2,3,1,4,1,1,4,2,1,11,3,1,136,210,1,145,226,1,152,236,2,0,2,2,1,1,2,1,3,2,5,3,2,8,4,2,14,4,3,2,4,3,17,5,3,20,7,4,2,1,4,23,8,5,4,2,5,4,5,5,26,9,5,132,201,6,16,6,6,31,10,7,7,5,8,6,6,8,36,13,9,10,6,9,29,17,9,41,15,10,57,16,11,10,8,11,48,18,11,123,186,12,56,28,12,64,20,13,15,9,14,12,11,15,14,11,15,29,26,15,62,36,15,68,27,16,23,18,17,15,13,17,62,38,17,67,38,17,77,20,18,19,14,18,34,28,18,37,30,19,17,15,20,54,31,20,66,41,20,76,38,21,20,19,21,41,34,21,54,38,21,73,44,21,75,43,22,20,20,22,21,18,22,21,19,22,36,32,23,25,21,23,45,38,23,77,49,23,83,47,23,86,25,25,24,22,26,62,46,26,82,53,26,107,25,27,29,24,27,41,39,27,42,39,27,51,47,27,62,39,27,72,44,27,91,54,28,26,25,28,27,25,28,94,33,29,71,51,30,17,9,30,41,31,30,122,21,31,25,21,31,157,230,32,60,58,32,90,64,34,33,30,34,34,27,34,49,46,34,78,50,35,77,59,36,104,66,36,147,116,39,38,36,39,39,33,40,86,62,41,86,70,41,156,116,42,97,78,43,47,35,43,56,54,44,160,126,45,18,5,45,34,26,45,67,71,45,135,29,46,114,107,47,45,42,47,114,103,49,103,86,49,117,117,51,163,121,52,86,50,52,113,79,52,116,65,52,175,240,53,55,37,55,53,50,55,131,107,56,74,77,57,101,40,59,127,74,61,65,56,62,25,7,63,66,38,64,139,177,64,152,40,65,239,105,66,116,30,67,38,21,67,172,140,67,175,236,68,114,94,69,62,57,69,125,93,70,81,81,73,76,67,75,77,46,78,31,9,80,74,69,81,143,103,81,172,50,82,86,84,82,127,40,84,140,117,84,197,98,85,41,19,85,147,58,88,93,62,88,95,91,91,230,121,93,51,25,94,184,156,98,104,100,99,161,117,103,168,62,104,160,138,105,47,19,105,186,164,106,63,34,109,110,88,109,185,142,110,115,111,111,135,98,114,111,58,115,132,125,115,139,60,115,191,39,116,248,147,117,81,53,119,58,26,122,188,98,126,155,116,127,220,146,127,249,116,128,128,127,133,66,32,133,210,194,134,208,51,137,158,74,138,149,144,139,197,209,140,179,161,140,217,115,144,213,166,144,227,71,147,76,38,147,95,54,147,124,106,152,198,176,154,170,175,155,145,137,156,175,115,157,86,45,164,167,164,168,93,51,168,231,217,170,237,195,171,108,54,174,111,71,174,240,160,180,191,126,181,251,204,182,99,57,182,206,215,183,119,64,183,186,185,183,208,196,188,242,78,188,244,136,188,255,210,194,110,65,196,131,91,196,134,74,197,254,181,200,130,83,201,158,95,201,206,140,207,119,72,207,128,76,210,224,214,214,141,92,215,225,224,216,128,79,218,220,220,222,176,116,224,135,86,227,149,101,228,221,159,229,240,230,232,160,112,234,236,235,234,241,238,237,168,119,238,193,138,241,176,129,242,245,243,242,247,242,243,239,180,244,190,146,244,251,246,246,185,141,246,248,246,249,205,162,254,254,254,0,255,0]}
const picture={"usdt":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiB2aWV3Qm94PSIwIDAgNDAgNDAiIGZpbGw9Im5vbmUiIGFyaWEtbGFiZWw9IlVTRFQiPgogICAgICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIyMCIgZmlsbD0iIzI2QTE3QiIgLz4KICAgICAgPHJlY3QgeD0iMTAiIHk9IjExIiB3aWR0aD0iMjAiIGhlaWdodD0iNCIgcng9IjIiIGZpbGw9IndoaXRlIiAvPgogICAgICA8cmVjdCB4PSIxNyIgeT0iMTEiIHdpZHRoPSI2IiBoZWlnaHQ9IjE4IiByeD0iMiIgZmlsbD0id2hpdGUiIC8+CiAgICAgIDxyZWN0IHg9IjEzIiB5PSIyMCIgd2lkdGg9IjE0IiBoZWlnaHQ9IjMuNSIgcng9IjEuNzUiIGZpbGw9IndoaXRlIiAvPgogICAgPC9zdmc+","gram":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiB2aWV3Qm94PSIwIDAgNTYgNTYiIGZpbGw9Im5vbmUiIGFyaWEtbGFiZWw9IkdSQU0iPgogICAgICA8Y2lyY2xlIGN4PSIyOCIgY3k9IjI4IiByPSIyOCIgZmlsbD0iIzAwOThFQSIgLz4KICAgICAgPHBhdGgKICAgICAgICBmaWxsPSJ3aGl0ZSIKICAgICAgICBkPSJNMzcuNTggMTUuNEgxOC40MmMtMy41MiAwLTUuNzYgMy44LTMuOTkgNi44N2wxMS44MiAyMC40OWMuNzcgMS4zNCAyLjcgMS4zNCAzLjQ3IDBsMTEuODMtMjAuNDljMS43Ni0zLjA2LS40Ny02Ljg3LTMuOTktNi44N1pNMjYuMjYgMzYuNjFsLTIuNTctNC45OC02LjIxLTExLjFjLS40MS0uNzEuMS0xLjYzLjk1LTEuNjNoNy44M3YxNy43MVptMTIuMjYtMTYuMDktNi4yIDExLjExLTIuNTggNC45OFYxOC45aDcuODNjLjg1IDAgMS4zNi45Mi45NSAxLjYyWiIKICAgICAgLz4KICAgIDwvc3ZnPg==","logo":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0OTAiIGhlaWdodD0iMTUxIiB2aWV3Qm94PSIwIDAgNDkwIDE1MSI+PGcgdHJhbnNmb3JtPSJzY2FsZSguOTQ5IDEpIiBmaWxsPSIjZjZmYWY2Ij48cGF0aCBkPSJNMiA2IEgxMDdWMzJIMzNWNTBIOTZWNzVIMzNWMTAySDJaIE0xMTggNkgxNTBWNzZIMjIxVjEwMkgxMThaIE0yMzEgNkgyNjJWMTAySDIzMVoiLz48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0yNzYgNmg3NGMyMyAwIDM0IDEyIDM0IDM0IDAgMjEtMTIgMzQtMzQgMzRoLTQzdjI4aC0zMXptMzEgMjV2MThoMzdxOSAwIDktOXQtOS05eiIvPjwvZz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzNjEgLjMpIHNjYWxlKDEuMDQgMS4xMTcpIj48cGF0aCBmaWxsPSIjNDRmMDZiIiBkPSJNMCA1SDM2TDU2IDMwTDM3IDUyWiBNNCA5MUw3MyA1SDExMUw0MiA5MVoiLz48cGF0aCBmaWxsPSIjNDRmMDZiIiBkPSJNNjQgNjNMODMgNDBMMTI0IDkxSDg2WiIvPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2U9IiNmNmZhZjYiIHN0cm9rZS13aWR0aD0iNS45IiBzdHJva2UtbGluZWpvaW49Im1pdGVyIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNTcgMTIzKSI+PHBhdGggZD0iTTAgMGw2IDIxaDNsNy0xNSA3IDE1aDNsNi0yMW0xNCAyM0w1NyAxaDJsMTIgMjJNNTAgMTZoMTdNOTAgMHYyMWgxOU0xMjggMHYyMWgxOW00My0yMGgtMjN2MjBoMjNtLTIzLTEwaDE5TTIwNyAxaDIzbS0xMSAwdjIzIi8+PC9nPjwvc3ZnPg=="}
const jobs=new Map
window.fxAssets={}
async function pictureFrom(src){
 const x=new Image;x.src=src;await x.decode();return x
}
const create=(width,height)=>Object.assign(document.createElement('canvas'),{width,height})
async function load(key){
 if(!jobs.has(key))jobs.set(key,build(key).catch(e=>{jobs.delete(key);throw e}))
 return jobs.get(key)
}
async function build(key){
 if(!fxAssets[key])await new Promise((res,rej)=>{const s=document.createElement("script");s.onload=res;s.onerror=()=>rej(Error('Не удалось открыть ресурсы.'));s.src=asset(key+'.src.js');document.body.append(s)})
 const src=fxAssets[key],phone=typeof src!=='string'
 await Promise.all(['FxBold','FxSemi','FxSemiBold','FxMedium'].map(f=>document.fonts.load('36px '+f)))
 if(phone){
  const art=await Promise.all(src.art.map(pictureFrom))
  let vid=document.createElement('video');vid.loop=true;vid.playsInline=true;vid.muted=true
  await new Promise((ok,no)=>{vid.onloadeddata=ok;vid.onerror=()=>no(Error('Ошибка видео'));vid.src=src.movie;vid.load()})
  const paint=key==='phone'?phoneRates:touchRates
  return {vid,pal:src.pal,art,paint(c,u,g,t,media=vid){const ctx=c.getContext('2d');ctx.save();ctx.scale(c.width/1440,c.height/1080);ctx.imageSmoothingQuality='high';ctx.drawImage(media,0,0,1440,1080);paint(ctx,art,u,g,t);ctx.restore()}}
 }
 const assets={create}
 await Promise.all(Object.entries({...picture,[key]:src}).map(async ([k,url])=>assets[k]=await pictureFrom(url)))
 return {pal:palettes[key],paint(c,u,g,t){drawFX(c,assets,key,String(u),String(g),t)}}
}
function seek(player,t){
 return new Promise((res,rej)=>{
 if(Math.abs(player.currentTime-t)<.0001&&player.readyState>=2&&!player.seeking){res();return}
 const clean=()=>{player.onseeked=player.onerror=null;clearTimeout(timer)}
 const timer=setTimeout(()=>{clean();rej(Error('Декодирование прервано'))},3900)
 player.onseeked=()=>{clean();res()};player.onerror=()=>{clean();rej(Error('Не удалось прочитать видео'))};player.currentTime=t
 })
}
async function gif(key,u,g,progress){
 const data=await load(key), w=800,h=600,c=create(w,h),ctx=c.getContext('2d',{willReadFrequently:true})
 const encoder=createGIF(w,h,data.pal)
 let m=null
 if(data.vid){m=document.createElement('video');m.muted=true;m.playsInline=true;await new Promise((res,rej)=>{m.onloadeddata=res;m.onerror=rej;m.src=fxAssets[key].movie;m.load()})}
 try{
  for(let n=0,nf=m?100:120;n<nf;n++){
    if(n%2===0){progress(Math.max(1,Math.round(100*n/nf)));await new Promise(r=>setTimeout(r,0))}
    const t=n/20;if(m)await seek(m,t)
    data.paint(c,u,g,t,m)
    encoder.add(ctx.getImageData(0,0,w,h).data,5)
  }
  progress(100)
  return new Blob([encoder.finish()],{type:'image/gif'})
 }finally{if(m){m.removeAttribute('src');m.load()}}
}
window.rateArt={load,gif}

})();