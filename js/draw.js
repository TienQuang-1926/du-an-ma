'use strict';
/* Everything on the canvas is drawn from code. Light comes from the upper left. */
const cv=$('c');
let g=cv.getContext('2d',{alpha:false});
const V={W:800,H:450,dpr:1,cap:2,s:.55,vw:1460,vh:820,x:-400,y:0,lvl:0,lead:0,fx:.3,shake:0};
const REST=66;
let C={};                                   /* colours of this frame */
const INK=[43,10,20],ink=(c,k)=>mix(c,INK,k),pale=(c,k)=>mix(c,[255,250,232],k);

function resize(w=innerWidth,h=innerHeight){
  V.W=max(200,w);V.H=max(160,h);V.dpr=min(V.cap,window.devicePixelRatio||1);
  cv.width=round(V.W*V.dpr);cv.height=round(V.H*V.dpr);
  V.s=max(min(V.H/820,V.W/720),V.W/3300);V.vw=V.W/V.s;V.vh=V.H/V.s;
}
function camera(dt,snap){
  const p=S.p,r=reachAt(p.x),k=v=>snap?1:1-exp(-v*dt),title=S.mode==='title',wide=V.W>V.H;
  V.lvl+=(r.level-V.lvl)*k(3.2);
  const near=smooth((p.x-(r.x1-950))/750)*r.H*.36,f=V.vh>1150?.34:.5,d=p.y-V.lvl;
  const dy=d<-430?-430*f+(d+430):min(d,400)*f;
  V.y+=(V.lvl-REST-near+dy-V.y)*k(S.fly>0?9.5:7.5);
  V.lead+=(clamp((p.vx-420)*.16,-70,70)-V.lead)*k(2.6);
  V.fx+=((title?(wide?.34:.4):S.fly>0?(wide?.36:.52):wide?.27:.24)-V.fx)*k(1.8);
  V.x=p.x-V.vw*V.fx-V.lead;
  if(V.shake>0)V.shake=max(0,V.shake-dt*34);
}

/* ---------- small stored pictures ---------- */
const SP={};
function spr(w,h,f){const c=document.createElement('canvas'),k=3;c.width=w*k;c.height=h*k;const keep=g;g=c.getContext('2d');g.scale(k,k);f(w,h);g=keep;c.w=w;c.h=h;return c}
const put=(s,x,y,k=1)=>g.drawImage(s,x-s.w*k/2,y-s.h*k/2,s.w*k,s.h*k);
function sprites(){
  const glow=c=>spr(120,120,()=>{const a=g.createRadialGradient(60,60,0,60,60,60);a.addColorStop(0,css(c,.85));a.addColorStop(.4,css(c,.32));a.addColorStop(1,css(c,0));g.fillStyle=a;g.fillRect(0,0,120,120)});
  SP.gold=glow([255,212,96]);SP.white=glow([255,255,255]);SP.pink=glow([255,150,180]);SP.red=glow([255,110,70]);
  const pearlPic=(r,rim)=>spr(r*2+8,r*2+8,w=>{
    const c=w/2;g.fillStyle='#4e1a26';g.beginPath();g.arc(c,c,r+2,0,TAU);g.fill();
    const a=g.createRadialGradient(c-r*.35,c-r*.4,r*.1,c,c,r*1.05);a.addColorStop(0,'#ffffff');a.addColorStop(.45,'#fff1df');a.addColorStop(1,rim);
    g.fillStyle=a;g.beginPath();g.arc(c,c,r,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(c-r*.35,c-r*.42,r*.26,r*.17,-.6,0,TAU);g.fill()});
  SP.pearl=pearlPic(9.5,'#f2a59a');SP.big=pearlPic(18,'#ffbf3f');
  const LAN=[['#e8371f','#b01d18'],['#ffb52e','#d9821a'],['#24a08d','#126c66'],['#ff7f9d','#cf4870']];
  SP.lan=LAN.map(([a,b])=>spr(76,112,()=>{
    g.lineWidth=2.4;g.strokeStyle='#4a0f18';g.lineJoin='round';
    g.beginPath();g.moveTo(38,2);g.lineTo(38,14);g.stroke();
    g.fillStyle=a;g.beginPath();g.ellipse(38,46,32,29,0,0,TAU);g.fill();
    g.save();g.clip();g.fillStyle=b;g.beginPath();g.ellipse(56,52,30,34,0,0,TAU);g.fill();
    g.fillStyle='rgba(255,240,190,.5)';g.beginPath();g.ellipse(30,44,13,22,0,0,TAU);g.fill();
    g.strokeStyle='rgba(74,15,24,.42)';g.lineWidth=1.6;for(const k of[-22,-11,0,11,22]){g.beginPath();g.ellipse(38,46,abs(k)+.1,29,0,k<0?PI/2:-PI/2,k<0?PI*1.5:PI/2);g.stroke()}
    g.restore();g.strokeStyle='#4a0f18';g.lineWidth=2.4;g.beginPath();g.ellipse(38,46,32,29,0,0,TAU);g.stroke();
    g.fillStyle='#ffd36a';for(const y of[13,71]){g.beginPath();g.rect(25,y,26,7);g.fill();g.stroke()}
    g.strokeStyle='#ffd36a';g.lineWidth=2.4;for(const k of[-7,-2.5,2.5,7]){g.beginPath();g.moveTo(38+k*.5,79);g.quadraticCurveTo(38+k,92,38+k*1.1,104);g.stroke()}}));
  SP.cloud=[0,1,2].map(v=>spr(250,104,()=>{
    const B=[[[56,64,28],[104,44,38],[152,52,32],[192,68,20]],[[50,70,20],[92,54,32],[138,40,36],[186,62,28]],[[62,62,30],[112,54,34],[166,58,30]]][v];
    g.fillStyle='#fff';g.beginPath();for(const[x,y,r]of B){g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}g.fill();
    g.beginPath();g.ellipse(125,82,112,13,0,0,TAU);g.fill();
    g.strokeStyle='rgba(222,120,96,.42)';g.lineWidth=2.6;g.lineCap='round';
    for(const[x,y,r]of B){g.beginPath();for(let a=0;a<TAU*1.35;a+=.2){const q=r*(.8-a*.075);g.lineTo(x+cos(a+2.4)*q,y+sin(a+2.4)*q)}g.stroke()}}));
  SP.lotus=spr(84,64,()=>{
    g.strokeStyle='#8c2748';g.lineWidth=2;g.lineJoin='round';
    const petal=(a,l,w,c)=>{g.save();g.translate(42,54);g.rotate(a);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,-l*.3,-w*.8,-l*.8,0,-l);g.bezierCurveTo(w*.8,-l*.8,w,-l*.3,0,0);g.fillStyle=c;g.fill();g.stroke();g.restore()};
    for(const s of[-1,1]){petal(s*1.28,36,11,'#ff9dba');petal(s*.86,42,13,'#ffb4ca');}
    petal(0,48,15,'#ffc9d8');for(const s of[-1,1])petal(s*.42,44,14,'#ffdbe5');petal(0,34,12,'#fff0f4');
    g.fillStyle='#ffc93f';g.beginPath();g.ellipse(42,48,9,5,0,0,TAU);g.fill();g.stroke()});
  SP.bolt=spr(76,76,()=>{
    g.fillStyle='#fff3da';g.strokeStyle='#5a1a22';g.lineWidth=2.6;g.lineJoin='round';
    g.beginPath();g.arc(24,30,14,PI*.6,PI*1.7);g.arc(40,20,15,PI*1.15,PI*1.95);g.arc(56,31,12,PI*1.4,PI*.45);g.closePath();g.fill();g.stroke();
    g.fillStyle='#ffc21f';g.beginPath();g.moveTo(43,30);g.lineTo(27,53);g.lineTo(38,53);g.lineTo(32,73);g.lineTo(54,45);g.lineTo(42,45);g.lineTo(51,30);g.closePath();g.fill();g.stroke()});
}

/* ---------- the carp, and the dragon it becomes ---------- */
const N=56,fX=new Float32Array(N),fY=new Float32Array(N),nX=new Float32Array(N),nY=new Float32Array(N),hW=new Float32Array(N),PX=new Float32Array(N*2+4),PY=new Float32Array(N*2+4);
const CARP=[.42,.72,.9,.99,1,.97,.9,.8,.68,.54,.42,.33,.28,.25],SNAKE=[.7,.82,.93,1,1,.98,.95,.9,.84,.76,.66,.52,.36,.16];
const prof=(a,t)=>{t*=a.length-1;const i=min(a.length-2,floor(t));return lerp(a[i],a[i+1],t-i)};
function loopPath(m){g.beginPath();g.moveTo((PX[m-1]+PX[0])/2,(PY[m-1]+PY[0])/2);for(let j=0;j<m;j++){const q=j+1===m?0:j+1;g.quadraticCurveTo(PX[j],PY[j],(PX[j]+PX[q])/2,(PY[j]+PY[q])/2)}g.closePath()}
function fin(x,y,a,l,w,c,line,rays=2){
  g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-2,-4);g.bezierCurveTo(l*.3,-w,l*.75,-w*1.05,l,-w*.3);g.bezierCurveTo(l*.86,w*.35,l*.4,w*.5,-2,5);g.closePath();
  g.fillStyle=c;g.fill();g.strokeStyle=line;g.lineWidth=2.2;g.stroke();g.globalAlpha*=.5;g.lineWidth=1.3;
  for(let k=1;k<=rays;k++){const q=k/(rays+1);g.beginPath();g.moveTo(3,0);g.quadraticCurveTo(l*.5,lerp(-w*.8,w*.3,q),l*.84,lerp(-w*.62,w*.1,q));g.stroke()}g.restore();
}
function antler(x,y,a,k,c,line){
  if(k<=0)return;g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.lineCap='round';g.lineJoin='round';
  for(const[w,s]of[[8.4,line],[4.6,c]]){g.lineWidth=w;g.strokeStyle=s;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(16,-3,24,-15);g.moveTo(10,-2);g.quadraticCurveTo(18,5,28,3);g.moveTo(19,-8);g.quadraticCurveTo(27,-9,34,-17);g.stroke()}
  g.restore();
}
function wisp(x,y,a,l,ph,c,line,w=2.6){
  if(l<4)return;g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';const s=sin(ph)*l*.13;
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.2,l*.22+s,l*.6,l*.2-s,l,s*1.5-l*.05);
  g.strokeStyle=line;g.lineWidth=w+2.6;g.stroke();g.strokeStyle=c;g.lineWidth=w;g.stroke();g.restore();
}
function claw(x,y,a,k,c,line){
  if(k<=0)return;g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.lineCap='round';g.lineJoin='round';
  for(const[w,s]of[[11,line],[6.6,c]]){g.lineWidth=w;g.strokeStyle=s;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(14,-5,20,6);g.stroke()}
  for(const b of[-.5,.15,.8]){g.save();g.translate(20,6);g.rotate(b);g.beginPath();g.moveTo(0,-3);g.quadraticCurveTo(9,-4,12,2);g.quadraticCurveTo(6,1,0,3);g.closePath();g.fillStyle='#fff3da';g.fill();g.lineWidth=1.7;g.strokeStyle=line;g.stroke();g.restore()}
  g.restore();
}
function flame(x,y,a,l,w,c,line){
  g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-2,-w*.5);g.bezierCurveTo(l*.35,-w,l*.6,-w*.1,l,-w*.3);g.bezierCurveTo(l*.65,w*.5,l*.3,w*.9,-2,w*.5);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=line;g.lineWidth=2;g.stroke();g.restore();
}
function eye(x,y,a,r,o,line,iris){
  g.save();g.translate(x,y);g.rotate(a);
  if(o.hurt){g.strokeStyle=line;g.lineWidth=2.8;g.lineCap='round';g.beginPath();g.moveTo(-4,-4);g.lineTo(3,0);g.lineTo(-4,4);g.stroke();g.restore();return}
  g.fillStyle='#fff';g.strokeStyle=line;g.lineWidth=2.2;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.stroke();
  if(iris){g.fillStyle=iris;g.beginPath();g.arc(r*.14,0,r*.8,0,TAU);g.fill()}
  g.fillStyle='#1d070d';g.beginPath();g.arc(r*.25,r*.05,r*.56,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(r*.05,-r*.3,r*.24,0,TAU);g.fill();
  if(o.hold){g.strokeStyle=line;g.lineWidth=2.8;g.lineCap='round';g.beginPath();g.moveTo(-r*1.05,-r*1.15);g.lineTo(r*1.05,-r*.45);g.stroke()}
  g.restore();
}
/* c: chain of points, K: a skin, o: {evo,t,wet,hold,hurt,vy} */
function drawFish(c,K,o){
  const n=c.n,e=o.evo,dr=e>=9,P=dr?K.d:K,t=o.t,wet=o.wet,line=P.line,f=k=>clamp(e-k+1,0,1);
  const hw=dr?17.5:19.5,pf=dr?SNAKE:CARP,fr=wet?(o.hold?16:11):7,am=wet?6.5:4;
  for(let i=0;i<n;i++){
    const a=i?i-1:0,b=i<n-1?i+1:i,q=i/(n-1);let tx=c.x[a]-c.x[b],ty=c.y[a]-c.y[b];const l=hypot(tx,ty)||1;tx/=l;ty/=l;
    const w=sin(t*fr-q*(dr?11:4.6))*am*(dr?.3+q*1.2:q*q*1.3);
    fX[i]=c.x[i]+ty*w;fY[i]=c.y[i]-tx*w;nX[i]=ty;nY[i]=-tx;hW[i]=hw*prof(pf,q);
  }
  const at=(q,s)=>{const i=min(n-1,q*(n-1)|0),h=hW[i]*s;return[fX[i]+nX[i]*h,fY[i]+nY[i]*h,atan2(nX[i],-nY[i]),i]};
  const head=atan2(nX[0],-nY[0]),flap=sin(t*(wet?8:15));
  g.lineJoin='round';g.lineCap='round';

  if(dr){
    for(const q of[.24,.6]){const[x,y,a]=at(q+.025,-.7);claw(x,y,a+PI-1.15+sin(t*6+q*9)*.25,1,css(ink(rgb(P.body),.32)),line)}
    const z=n-1;for(const[a,l]of[[-.55,40],[0,52],[.55,40]])flame(fX[z],fY[z],atan2(nX[z],-nY[z])+PI+a+sin(t*8)*.2,l,17,P.mane,line);
    g.fillStyle=P.mane;g.strokeStyle=line;g.lineWidth=2;
    for(let i=3;i<n-2;i+=2){const h=hW[i],s=9+3*sin(i*1.7);g.beginPath();g.moveTo(fX[i-1]+nX[i-1]*h*.8,fY[i-1]+nY[i-1]*h*.8);g.lineTo(fX[i]+nX[i]*(h+s)+nY[i]*9,fY[i]+nY[i]*(h+s)-nX[i]*9);g.lineTo(fX[i+1]+nX[i+1]*h*.8,fY[i+1]+nY[i+1]*h*.8);g.closePath();g.fill();g.stroke()}
  }else{
    const[px,py,pa]=at(.3,-.4);fin(px,py,pa+PI-(wet?.75:-.5)+flap*.2,30,13,css(ink(rgb(P.fin),.25)),line);
    const z=n-1,ta=atan2(nX[z],-nY[z])+PI,Lt=36+20*f(2),sw=sin(t*fr-5.4);
    g.save();g.translate(fX[z],fY[z]);g.rotate(ta+sw*.3);g.beginPath();g.moveTo(-6,-5);
    g.bezierCurveTo(Lt*.3,-Lt*.2,Lt*.5,-Lt*.72,Lt*1.04,-Lt*.62+sw*8);g.bezierCurveTo(Lt*.92,-Lt*.34,Lt*.72,-Lt*.14,Lt*.56,0);
    g.bezierCurveTo(Lt*.72,Lt*.14,Lt*.92,Lt*.36,Lt*1.04,Lt*.64+sw*8);g.bezierCurveTo(Lt*.5,Lt*.72,Lt*.3,Lt*.2,-6,5);g.closePath();
    g.fillStyle=P.fin;g.fill();g.strokeStyle=line;g.lineWidth=2.4;g.stroke();g.globalAlpha*=.45;g.lineWidth=1.4;
    for(const k of[-.52,-.3,.3,.52]){g.beginPath();g.moveTo(2,k*6);g.quadraticCurveTo(Lt*.45,k*Lt*.62,Lt*.86,k*Lt*1.02+sw*6);g.stroke()}g.restore();
    /* back fin */
    const a=max(2,n*.27|0),b=n*.66|0;g.beginPath();g.moveTo(fX[a]+nX[a]*hW[a]*.7,fY[a]+nY[a]*hW[a]*.7);
    for(let i=a;i<=b;i++){const q=(i-a)/(b-a),h=hW[i]*.9+(6+17*sin(q**.55*PI*.86))*(1+.25*f(4));g.lineTo(fX[i]+nX[i]*h+nY[i]*h*.34,fY[i]+nY[i]*h-nX[i]*h*.34)}
    g.lineTo(fX[b]+nX[b]*hW[b]*.7,fY[b]+nY[b]*hW[b]*.7);g.closePath();g.fillStyle=P.fin;g.fill();g.strokeStyle=line;g.lineWidth=2.2;g.stroke();
    const k4=f(4);if(k4>0){g.fillStyle='#ffc23d';g.lineWidth=1.9;for(let i=1;i<n-1;i+=(i<3?1:2)){const h=hW[i]*.9,s=(i<4?12:9)*k4;g.beginPath();g.moveTo(fX[i-1]+nX[i-1]*h*.9,fY[i-1]+nY[i-1]*h*.9);g.lineTo(fX[i]+nX[i]*(h+s)+nY[i]*8,fY[i]+nY[i]*(h+s)-nX[i]*8);g.lineTo(fX[i+1]+nX[i+1]*h*.9,fY[i+1]+nY[i+1]*h*.9);g.closePath();g.fill();g.stroke()}}
    const[ax,ay,aa]=at(.72,-.7);fin(ax,ay,aa+PI-.65+sw*.12,17,8,P.fin,line,1);
    const k7=f(7);if(k7>0)for(const q of[.3,.6]){const[x,y,a2]=at(q,-.75);claw(x,y,a2+PI-1.2+sin(t*7+q*8)*.25,.72*k7,P.body,line)}
  }

  /* body */
  let m=0;const add=(x,y)=>{PX[m]=x;PY[m++]=y};
  add(fX[0]+cos(head)*hw*.62,fY[0]+sin(head)*hw*.62);
  for(let i=0;i<n;i++)add(fX[i]+nX[i]*hW[i]*.97,fY[i]+nY[i]*hW[i]*.97);
  for(let i=n-1;i>=0;i--)add(fX[i]-nX[i]*hW[i]*1.04,fY[i]-nY[i]*hW[i]*1.04);
  loopPath(m);g.fillStyle=P.body;g.fill();g.save();g.clip();
  const band=(s0,s1,color,q0=0,q1=1)=>{const a=floor(q0*(n-1)),b=ceil(q1*(n-1));g.beginPath();for(let i=a;i<=b;i++)g.lineTo(fX[i]+nX[i]*hW[i]*s0,fY[i]+nY[i]*hW[i]*s0);for(let i=b;i>=a;i--)g.lineTo(fX[i]+nX[i]*hW[i]*s1,fY[i]+nY[i]*hW[i]*s1);g.closePath();g.fillStyle=color;g.fill()};
  if(!dr){
    /* patches sit on the back, with ragged lower edges */
    for(const[q0,q1,d]of[[0,.17,-.1],[.3,.5,-.45],[.62,.8,-.7]]){
      const a=q0*(n-1),b=q1*(n-1);g.beginPath();g.moveTo(...at(q0,1.4).slice(0,2));
      for(let k=0;k<=8;k++){const q=lerp(q0,q1,k/8),s=lerp(1.2,d,sin(k/8*PI)**.6)+(k%2?.16:0);const v=at(q,s);g.lineTo(v[0],v[1])}
      g.lineTo(...at(q1,1.4).slice(0,2));g.closePath();g.fillStyle=P.patch;g.fill()}
    band(-.42,-1.3,P.belly);
  }else band(-.2,-1.3,P.belly);
  /* scales */
  const gold=f(3);g.lineWidth=dr?1.7:1.5;g.strokeStyle=dr?css(ink(rgb(P.body),.5),.75):gold>0?css(mix(rgb(line),[255,190,40],gold),.35+.5*gold):css(rgb(line),.3);
  g.beginPath();
  for(let i=dr?2:3;i<n-2;i++)for(let j=-1;j<=(dr?1:1);j++){const s=(j+(i%2?.5:0))*.52+(dr?.42:.12);if(s<-.45||s>.95)continue;const x=fX[i]+nX[i]*hW[i]*s,y=fY[i]+nY[i]*hW[i]*s,a=atan2(nX[i],-nY[i]),r=max(2.5,hW[i]*.3);g.moveTo(x+cos(a+PI*.62)*r,y+sin(a+PI*.62)*r);g.arc(x,y,r,a+PI*.62,a+PI*1.38)}
  g.stroke();
  if(dr){g.strokeStyle=css(rgb(line),.45);g.lineWidth=1.6;g.beginPath();for(let i=2;i<n-1;i++){g.moveTo(fX[i]-nX[i]*hW[i]*.2,fY[i]-nY[i]*hW[i]*.2);g.quadraticCurveTo(fX[i]-nX[i]*hW[i]*.7+nY[i]*4,fY[i]-nY[i]*hW[i]*.7-nX[i]*4,fX[i]-nX[i]*hW[i]*1.1,fY[i]-nY[i]*hW[i]*1.1)}g.stroke()}
  band(.98,.62,'rgba(255,255,255,.34)',.1,.8);band(-.8,-1.3,css(rgb(line),.16));
  if(gold>0||dr){const q=(t*.55)%1.5;if(q<1){const[x,y]=at(q,.1);g.globalAlpha=.75;put(SP.white,x,y,.42);g.globalAlpha=1}}
  g.restore();loopPath(m);g.strokeStyle=line;g.lineWidth=2.7;g.stroke();

  if(dr){
    for(const q of[.21,.57]){const[x,y,a]=at(q,-.72);claw(x,y,a+PI-1.25+sin(t*6+q*9+2)*.25,1.08,P.body,line)}
    dragonHead(fX[0]+cos(head)*7,fY[0]+sin(head)*7,head,P,t,o);return;
  }
  /* face */
  const hx=(u,v)=>[fX[0]+cos(head)*u-sin(head)*v,fY[0]+sin(head)*u+cos(head)*v];
  const G=at(.2,.86),H=at(.2,-.8),Q=at(.27,.05);g.strokeStyle=css(rgb(line),.6);g.lineWidth=2;g.beginPath();g.moveTo(G[0],G[1]);g.quadraticCurveTo(Q[0],Q[1],H[0],H[1]);g.stroke();
  const w1=11+32*f(1),[bx,by]=hx(9,6);wisp(bx,by,head+PI*.62,w1*.8,t*6,P.fin,line,2.2);wisp(bx+1,by-3,head+PI*.8,w1,t*6+1,P.fin,line,2.2);
  const k6=f(6)*.55+f(8)*.5;if(k6>0){const[x,y]=at(.12,.85);antler(x+cos(head)*5,y+sin(head)*5,head-2.35,k6*.8,css(ink(rgb('#ffe9bd'),.2)),line);antler(x,y,head-2.05,k6,'#fff0cf',line)}
  const[ex,ey]=hx(-1,-5.5);eye(ex,ey,head,6.4,o,line);
  g.strokeStyle=line;g.lineWidth=2.2;g.beginPath();const a1=hx(14,3),a2=hx(9,7.5),a3=hx(4.5,6.5);g.moveTo(a1[0],a1[1]);g.quadraticCurveTo(a2[0],a2[1],a3[0],a3[1]);g.stroke();
  const[qx,qy,qa]=at(.27,-.55);fin(qx,qy,qa+PI-(wet?(o.hold?.25:.7):-.75)+flap*(wet?.18:.4),wet?31:39,wet?14:17,P.fin,line,3);
}
function dragonHead(x,y,a,P,t,o){
  const line=P.line;g.save();g.translate(x,y);g.rotate(a);g.scale(1.14,1.14);
  for(let j=0;j<7;j++)flame(-9,(j-3)*3,PI+(j-3)*.33+sin(t*8+j)*.1,31+(j%2)*10,14,j%2?P.mane:css(mix(rgb(P.mane),rgb(P.body),.4)),line);
  antler(1,-17,-2.5,1.05,css(ink(rgb(P.horn),.22)),line);antler(-6,-16,-2.2,1.18,P.horn,line);
  g.lineWidth=2.5;g.strokeStyle=line;
  /* open mouth, lower jaw */
  g.beginPath();g.moveTo(2,4);g.lineTo(36,3);g.lineTo(30,13);g.lineTo(4,12);g.closePath();g.fillStyle='#7a1220';g.fill();
  g.beginPath();g.moveTo(-16,7);g.bezierCurveTo(-4,12,14,8,33,10);g.bezierCurveTo(39,12,35,19,26,19);g.bezierCurveTo(8,22,-10,21,-20,13);g.closePath();g.fillStyle=P.belly;g.fill();g.stroke();
  for(const[b,l]of[[2.2,15],[1.85,18],[2.55,13]])flame(10,19,b+sin(t*7+b)*.12,l,8,P.mane,line);
  const skull=()=>{g.beginPath();g.moveTo(-21,-13);g.bezierCurveTo(-9,-28,8,-27,16,-18);g.bezierCurveTo(23,-12,31,-15,36,-19);g.bezierCurveTo(47,-24,55,-13,52,-5);g.bezierCurveTo(50,3,43,6,37,5);g.bezierCurveTo(26,3,15,3,5,8);g.bezierCurveTo(-6,15,-20,14,-24,7);g.closePath()};
  skull();g.fillStyle=P.body;g.fill();g.save();g.clip();g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(0,-23,17,6,.1,0,TAU);g.fill();g.beginPath();g.ellipse(43,-17,8,3.4,.2,0,TAU);g.fill();g.fillStyle=css(rgb(line),.2);g.beginPath();g.ellipse(6,12,30,7,-.08,0,TAU);g.fill();g.restore();g.lineWidth=2.5;g.strokeStyle=line;skull();g.stroke();
  g.fillStyle='#fff8e8';g.lineWidth=1.5;for(const u of[37,29,21]){g.beginPath();g.moveTo(u-3.4,4);g.lineTo(u+3.4,4);g.lineTo(u,u>30?12:9.500);g.closePath();g.fill();g.stroke()}
  g.fillStyle=line;g.beginPath();g.ellipse(45,-11,3,2,-.5,0,TAU);g.fill();
  eye(9,-9,0,6.4,o,line,'#ffd34d');
  flame(14,-18,PI+.12,23,6.5,P.mane,line);
  g.restore();
  const X=(u,v)=>x+cos(a)*u-sin(a)*v,Y=(u,v)=>y+sin(a)*u+cos(a)*v;
  const back=atan2(fY[9]-fY[0],fX[9]-fX[0]);wisp(X(47,0),Y(47,0),back-.42,78,t*4.4,P.mane,line,3);wisp(X(46,-12),Y(46,-12),back+.5,92,t*4.4+1.4,P.mane,line,3);
}

/* ---------- far away ---------- */
const horizon=p=>V.H/2+V.s*(REST*(1-p)+(V.lvl-V.y)*p);
function sky(){
  const{W,H,s}=V,t=S.t,a=g.createLinearGradient(0,0,0,max(H*.5,horizon(.15)));
  a.addColorStop(0,css(C.skyT));a.addColorStop(1,css(C.skyB));g.fillStyle=a;g.fillRect(0,0,W,H);
  const sx=W*(W>H?.3:.34),r=(W>H?62:78)*max(s,.62),sy=horizon(.08)-(W>H?.32:.27)*H;
  if(C.fx!==3&&C.fx!==1){g.globalAlpha=.5;put(SP.white,sx,sy,r/20);g.globalAlpha=1;g.fillStyle=css(C.sun);g.beginPath();g.arc(sx,sy,r,0,TAU);g.fill()}
  if(C.fx===2)for(let i=0;i<46;i++){g.globalAlpha=.25+.55*abs(sin(t*.9+i*2.1));g.fillStyle='#fff6da';g.beginPath();g.arc(hash(i*3)*W,hash(i*3+1)*H*.5,.7+hash(i)*1.2,0,TAU);g.fill()}
  g.globalAlpha=C.fx===3?.3:C.fx===2?.2:C.fx===1?.5:.85;
  for(let i=0;i<5;i++){const w=W+520*s,x=((hash(i*17)*w-(V.x*.05+t*7)*s*(.6+hash(i)*.7))%w+w)%w-260*s;put(SP.cloud[i%3],x,horizon(.1)-H*(.2+hash(i*5+1)*.27),s*(.75+hash(i*9)*.7))}
  g.globalAlpha=1;
}
function karst(par,vp,gap,h0,h1,c,seed){
  const s=V.s*(V.vh>1150?1.3:1),sp=gap*s,off=V.x*par*V.s,base=horizon(vp)+16*V.s,W=V.W,a=css(c),b=css(ink(c,.13));
  for(let i=floor((off-sp*1.4)/sp),z=ceil((off+W+sp*1.4)/sp);i<=z;i++){
    const u=hash(i*7+seed),v=hash(i*13+seed*3+1),d=hash(i*29+seed*5+2),x=i*sp+(u-.5)*sp*.8-off,w=sp*(.72+v*.8),h=(h0+d*d*h1)*s;
    const right=()=>{g.bezierCurveTo(x+w*.2,base-h*1.03,x+w*.23,base-h*.76,x+w*.31,base-h*.55);g.bezierCurveTo(x+w*.4,base-h*.34,x+w*.43,base-h*.1,x+w*.53,base)};
    g.fillStyle=a;g.beginPath();g.moveTo(x-w*.5,base);g.bezierCurveTo(x-w*.41,base-h*.48,x-w*.35,base-h*.97,x-w*.06,base-h);right();g.fill();
    g.fillStyle=b;g.beginPath();g.moveTo(x-w*.06,base-h);right();g.lineTo(x+w*.17,base);g.bezierCurveTo(x+w*.02,base-h*.24,x+w*.17,base-h*.5,x+w*.07,base-h*.72);g.bezierCurveTo(x+w*.03,base-h*.84,x+w*.04,base-h*.95,x-w*.06,base-h);g.fill();
  }
}
/* mist that hides where a row of mountains stands, and the far water below it */
function haze(vp,h,a){
  const y=horizon(vp)+17*V.s,z=h*V.s,k=g.createLinearGradient(0,y-z,0,y),m=mix(C.skyB,C.watT,vp*.8);k.addColorStop(0,css(m,0));k.addColorStop(.62,css(m,a*.8));k.addColorStop(1,css(m,.98));
  g.fillStyle=k;g.fillRect(0,y-z,V.W,z+1);if(y<V.H){g.fillStyle=css(m);g.fillRect(0,y,V.W,V.H-y)}
}
function shore(){
  const{W,s}=V,k=s*(V.vh>1150?1.25:1),off=V.x*.4*s,base=horizon(.62)+10*s,t=S.t;
  /* junks on the far water */
  for(let i=floor((V.x*.22*s-90)/(760*k)),z=ceil((V.x*.22*s+W+90)/(760*k));i<=z;i++){if(hash(i*41)<.4)continue;sail(i*760*k+hash(i*3)*300*k-V.x*.22*s+t*3*s,base-27*k,k*(.8+hash(i)*.4))}
  const hill=u=>(24+sin(u*.0061)*15+sin(u*.0173+2)*8)*k,cA=css(C.near),cB=css(ink(C.near,.2));
  const gap=250*k;
  for(let i=floor((off-gap)/gap),z=ceil((off+W+gap)/gap);i<=z;i++){
    const h=hash(i*19+7),x=i*gap+hash(i*5)*gap*.55-off,y=base-hill((x+off)/s)+3*k;
    if(h<.24)bamboo(x,y,k*(.85+hash(i)*.4),i);else if(h<.42)palm(x,y,k*(.85+hash(i)*.5),i);else if(h<.56)hut(x,y,k);else if(h<.68)tower(x,y,k*(.85+hash(i)*.35));else if(h<.88)grove(x,y,k*(.8+hash(i)*.5));
  }
  g.fillStyle=cA;g.beginPath();g.moveTo(0,V.H);for(let x=0;x<=W+30;x+=30)g.lineTo(x,base-hill((x+off)/s));g.lineTo(W+30,V.H);g.fill();
  g.fillStyle=cB;g.beginPath();g.moveTo(0,V.H);for(let x=0;x<=W+30;x+=30)g.lineTo(x,base-hill((x+off)/s+70)*.42);g.lineTo(W+30,V.H);g.fill();
}
function sail(x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=css(ink(C.mid,.5));g.beginPath();g.moveTo(-34,-6);g.lineTo(34,-9);g.quadraticCurveTo(26,8,14,8);g.lineTo(-20,8);g.closePath();g.fill();
  g.fillStyle=css(mix(C.mid,[196,66,40],.6));for(const[a,h]of[[-20,42],[4,58]]){g.beginPath();g.moveTo(a,-8);g.quadraticCurveTo(a-9,-h*.6,a-2,-h);g.quadraticCurveTo(a+22,-h*.7,a+22,-9);g.closePath();g.fill()}g.restore();
}
function bamboo(x,y,k,i){
  const a=css(ink(C.near,.1)),b=css(mix(ink(C.near,.18),C.leaf,.22));g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';
  for(let j=0;j<7;j++){
    const u=(j-3)*9,h=100+hash(i*7+j)*76,l=(j-3)*7+sin(S.t*1.1+j+i)*3.5;g.strokeStyle=a;g.lineWidth=3.8;g.beginPath();g.moveTo(u,4);g.quadraticCurveTo(u+l*.2,-h*.6,u+l*2,-h);g.stroke();
    g.fillStyle=b;g.beginPath();
    for(let q=0;q<7;q++){const z=.42+q*.095,X=u+l*2*z*z,Y=-h*z,d=q%2?1:-1,e=.55+hash(j*9+q)*.5,n=17+hash(q+j)*8,c=cos(e)*n*d,v=sin(e)*n;g.moveTo(X,Y);g.quadraticCurveTo(X+c*.5+v*.16,Y+v*.3-3,X+c,Y+v);g.quadraticCurveTo(X+c*.36,Y+v*.62,X,Y)}
    g.fill();
  }
  g.restore();
}
function palm(x,y,k,i){
  const a=css(ink(C.near,.22)),b=css(mix(C.near,C.leaf,.38)),l=(hash(i)-.5)*46;g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';
  g.strokeStyle=a;g.lineWidth=7;g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(l*.1,-70,l,-138);g.stroke();
  g.strokeStyle=b;g.lineWidth=6.4;for(let j=0;j<8;j++){const q=-PI+j*PI/7+sin(S.t*1.3+j+i)*.05,r=46+(j%2)*8;g.beginPath();g.moveTo(l,-138);g.quadraticCurveTo(l+cos(q)*r*.7,-138+sin(q)*r*.9-10,l+cos(q)*r*1.15,-138+sin(q)*r*.5+20);g.stroke()}
  g.restore();
}
function hut(x,y,k){
  const a=css(ink(C.near,.34)),b=css(mix(C.near,[222,164,92],.34)),n=C.fx>=2;g.save();g.translate(x,y);g.scale(k,k);
  g.fillStyle=a;for(const u of[-34,-12,12,34])g.fillRect(u-2.5,-26,5,32);g.fillRect(-42,-60,84,36);g.fillStyle=n?'#ffd98a':css(ink(C.near,.6));g.fillRect(-24,-50,14,16);g.fillRect(8,-50,14,16);
  g.fillStyle=b;g.beginPath();g.moveTo(-60,-54);g.quadraticCurveTo(-32,-74,-26,-98);g.lineTo(26,-98);g.quadraticCurveTo(32,-74,60,-54);g.closePath();g.fill();g.fillStyle=css(rgb('#2b0a14'),.16);g.beginPath();g.moveTo(6,-98);g.lineTo(26,-98);g.quadraticCurveTo(32,-74,60,-54);g.lineTo(16,-54);g.closePath();g.fill();g.restore();
}
function tower(x,y,k){
  const a=css(mix(C.near,[205,92,66],.34)),b=css(ink(C.near,.36));g.save();g.translate(x,y);g.scale(k,k);let w=36,z=4;
  for(let j=0;j<6;j++){const h=25-j*1.6;g.fillStyle=a;g.fillRect(-w/2,z-h,w,h);g.fillStyle=css(INK,.2);g.fillRect(w*.08,z-h,w*.42,h);g.fillStyle=b;g.beginPath();g.moveTo(-w*.5-12,z-h-3);g.quadraticCurveTo(-w*.4,z-h,-w*.36,z-h-11);g.lineTo(w*.36,z-h-11);g.quadraticCurveTo(w*.4,z-h,w*.5+12,z-h-3);g.lineTo(w*.5,z-h+3);g.lineTo(-w*.5,z-h+3);g.closePath();g.fill();z-=h+7;w*=.86}
  g.beginPath();g.moveTo(-3.5,z-3);g.lineTo(0,z-28);g.lineTo(3.5,z-3);g.fill();g.restore();
}
function grove(x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=css(ink(C.near,.3));g.fillRect(-5,-40,9,44);g.fillStyle=css(mix(C.near,C.leaf,.3));
  g.beginPath();for(const[a,b,r]of[[-26,-50,24],[0,-68,31],[27,-50,24],[4,-44,28]]){g.moveTo(a+r,b);g.arc(a,b,r,0,TAU)}g.fill();g.fillStyle=css(C.near,.5);g.beginPath();for(const[a,b,r]of[[34,-46,18],[12,-40,22],[14,-66,20]]){g.moveTo(a+r,b);g.arc(a,b,r,0,TAU)}g.fill();g.restore();
}

/* ---------- the river ---------- */
function seen(){const a=V.x-60,b=V.x+V.vw+60;return S.r.filter(r=>r.x1>a-200&&r.x0<b+100)}
function surfPath(r,a,b){g.beginPath();g.moveTo(a,surfY(a,r));for(let k=floor(a/WS)+1;k*WS<b;k++)g.lineTo(k*WS,surfY(k*WS,r));g.lineTo(b,surfY(b,r))}
function span(r){return[max(V.x-30,r.x0),min(V.x+V.vw+30,r.x1)]}
function water(r){
  const[a,b]=span(r);if(b<=a)return;const y=r.level,end=y+r.depth+130,t=S.t;
  surfPath(r,a,b);g.lineTo(b,end);g.lineTo(a,end);g.closePath();
  const k=g.createLinearGradient(0,y-8,0,y+r.depth+60);k.addColorStop(0,css(pale(C.watT,.14)));k.addColorStop(.16,css(C.watT));k.addColorStop(1,css(C.watB));g.fillStyle=k;g.fill();
  g.save();g.clip();
  g.fillStyle=css(pale(C.watT,.5),.075);for(let i=floor((a-300)/250);i*250<b+200;i++){const x=i*250+hash(i*3)*140+sin(t*.4+i)*20,w=36+hash(i)*70;g.beginPath();g.moveTo(x,y-10);g.lineTo(x+w,y-10);g.lineTo(x+w-150,end);g.lineTo(x-210-w*.4,end);g.fill()}
  g.strokeStyle=css(pale(C.watT,.45),.3);g.lineWidth=3;g.lineCap='round';g.beginPath();
  for(let i=floor(a/210);i*210<b+210;i++)for(let j=0;j<3;j++){const h=hash(i*31+j*7),x=i*210+((h*210-t*(46+j*26))%210+210)%210,l=20+h*46,q=y+40+j*92+hash(i+j*3)*50;if(q>bedY(r,x)-20)continue;g.moveTo(x,q);g.quadraticCurveTo(x+l*.5,q-5,x+l,q)}
  g.stroke();g.restore();
}
function bed(r){
  const[a,b]=span(r);if(b<=a)return;const low=V.y+V.vh/2+40,t=S.t,st=34;
  const run=(o,m)=>{g.beginPath();g.moveTo(a,low);g.lineTo(a,bedY(r,a)+o);for(let k=floor(a/st)+1;k*st<b;k++)g.lineTo(k*st,bedY(r,k*st)+o+m*sin(k*1.9));g.lineTo(b,bedY(r,b)+o);g.lineTo(b,low);g.closePath()};
  /* plants behind the bank */
  for(let i=floor(a/92);i*92<b+92;i++){
    const h=hash(i*23+r.i),x=i*92+h*50;if(x<r.x0+230||x>r.x1-330)continue;const y=bedY(r,x)+10;
    if(h<.55){g.strokeStyle=css(mix(C.leaf,C.watB,.35+h*.4));g.lineCap='round';for(let j=0;j<4;j++){const l=44+hash(i*5+j)*72,s=sin(t*1.5+i+j*.7)*13;g.lineWidth=6.5-j;g.beginPath();g.moveTo(x+j*9-14,y);g.quadraticCurveTo(x+j*9-14-s,y-l*.55,x+j*9-14+s-7,y-l);g.stroke()}}
    else if(h>.84){/* lotus from the bed to the surface */
      const Y=surfY(x,r),s=sin(t*.9+i)*7;g.strokeStyle=css(mix(C.leaf,C.watB,.45));g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+22,y-120,x-26,Y+110,x+s,Y+4);g.stroke();
      r.pads=r.pads||[];if(!r.pads.includes(i)&&!r.e.some(e=>(e.t==='boat'||e.t==='hook')&&abs(e.x-x)<175))r.pads.push(i)}
  }
  const k=g.createLinearGradient(0,r.level+r.depth-20,0,r.level+r.depth+430);k.addColorStop(0,css(C.bed));k.addColorStop(1,css(ink(C.bed,.72)));run(0,2.5);g.fillStyle=k;g.fill();
  g.strokeStyle=css(pale(C.bed,.24));g.lineWidth=7;g.lineJoin='round';g.beginPath();for(let x=a,z=1;z;){g.lineTo(x,bedY(r,x)+3+2.5*sin(round(x/st)*1.9));if(x>=b)z=0;x=min(b,(floor(x/st)+1)*st)}g.stroke();
  run(64,11);g.fillStyle=css(ink(C.bed,.3),.6);g.fill();run(172,18);g.fillStyle=css(ink(C.bed,.5),.6);g.fill();
  /* pebbles, jars, and bronze drums asleep in the clay */
  for(let i=floor((a-60)/128);i*128<b+60;i++){
    const h=hash(i*37+3),x=i*128+h*70;if(x<r.x0+90||x>r.x1-60)continue;const y=bedY(r,x);
    if(h<.5){g.fillStyle=css(pale(C.rock,.12));g.beginPath();g.ellipse(x,y+3,11+h*22,7+h*9,0,0,TAU);g.fill();g.fillStyle=css(ink(C.rock,.3));g.beginPath();g.ellipse(x+5,y+7,9+h*16,5+h*5,0,0,TAU);g.fill()}
    else if(h<.6){g.save();g.translate(x,y+4);g.rotate(.5);g.fillStyle=css(mix(C.bed,[190,104,64],.5));g.beginPath();g.moveTo(-9,-40);g.lineTo(9,-40);g.bezierCurveTo(30,-26,22,2,10,4);g.lineTo(-10,4);g.bezierCurveTo(-22,2,-30,-26,-9,-40);g.fill();g.fillStyle=css(INK,.25);g.beginPath();g.moveTo(2,-40);g.lineTo(9,-40);g.bezierCurveTo(30,-26,22,2,10,4);g.lineTo(2,4);g.fill();g.restore()}
    else if(h>.8&&y+150<low+60)drum(x,y+138,46,css(mix(C.bed,[214,162,84],.2+.1*h)));
  }
}
function drum(x,y,r,c){
  g.save();g.translate(x,y);g.rotate(-.12);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=2.4;
  for(const k of[1,.9,.62,.55]){g.beginPath();g.arc(0,0,r*k,0,TAU);g.stroke()}
  g.beginPath();for(let i=0;i<28;i++){const a=i*PI/14,q=i%2?r*.16:r*.46;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath();g.fill();
  for(let i=0;i<16;i++){const a=i*PI/8;g.beginPath();g.arc(cos(a)*r*.76,sin(a)*r*.76,r*.055,0,TAU);g.fill()}g.restore();
}
function pads(r){
  if(!r.pads)return;const[a,b]=span(r);
  for(const i of r.pads){
    const h=hash(i*23+r.i),x=i*92+h*50+sin(S.t*.9+i)*7;if(x<a-60||x>b+60)continue;const y=surfY(x,r),l=mix(C.leaf,C.watT,.12);
    g.fillStyle=css(ink(l,.25));g.beginPath();g.ellipse(x,y+3,41,9,0,0,TAU);g.fill();g.fillStyle=css(l);g.beginPath();g.ellipse(x-2,y,40,8,0,0,TAU);g.fill();g.fillStyle=css(pale(l,.25));g.beginPath();g.ellipse(x-12,y-1.5,18,3.4,0,0,TAU);g.fill();
    if(i%2)put(SP.lotus,x+17,y-17,.68);
  }
}
function cliff(r){
  const n=S.r[r.i+1];if(!n)return;const x=r.x1,T=n.level,low=min(r.level+r.depth+260,V.y+V.vh/2+60),e=k=>hash(k*7+r.i);if(x<V.x-160||x>V.x+V.vw+80)return;
  g.beginPath();g.moveTo(x+4,T+30);for(let u=0;u<=78;u+=13)g.lineTo(x+4+u,bedY(n,x+4+u)+1);
  for(let y=T+118,k=0;y<low;y+=52,k++)g.lineTo(x+62+e(k+40)*34,y);g.lineTo(x+60,low);g.lineTo(x-20,low);
  for(let k=ceil((low-T)/46),y=T+k*46;y>T+60;y-=46,k--)g.lineTo(x-8-e(k)*20-(k%2)*7,y);
  g.closePath();g.fillStyle=css(C.rock);g.fill();
  g.save();g.clip();g.fillStyle=css(ink(C.rock,.22));for(let y=T+92,k=0;y<low;y+=66,k++){const w=40+e(k+9)*50;g.beginPath();g.moveTo(x-40,y);g.lineTo(x+w,y+10);g.lineTo(x+w-12,y+27);g.lineTo(x-40,y+15);g.fill()}
  g.fillStyle=css(ink(C.rock,.34),.55);g.beginPath();g.moveTo(x+60,T);g.lineTo(x+46,low);g.lineTo(x+130,low);g.lineTo(x+130,T);g.fill();
  g.strokeStyle=css(pale(C.rock,.34),.8);g.lineWidth=7;g.lineJoin='round';g.beginPath();g.moveTo(x+4,T+30);for(let y=T+92,k=2;y<low;y+=46,k++)g.lineTo(x-8-e(k)*20-(k%2)*7,y);g.stroke();g.restore();
}
function falls(r){
  const n=S.r[r.i+1];if(!n)return;const x=r.x1,T=n.level,B=r.level,t=S.t;
  if(x<V.x-160||x>V.x+V.vw+220)return;
  const f=pale(C.watT,.86),k=g.createLinearGradient(0,T,0,B+30);k.addColorStop(0,css(f,.98));k.addColorStop(.55,css(pale(C.watT,.62),.96));k.addColorStop(1,css(f,.95));
  g.fillStyle=k;g.beginPath();g.moveTo(x+46,T-3);g.bezierCurveTo(x+2,T-9,x-26,T+2,x-36,T+44);g.lineTo(x-56,B+26);g.lineTo(x+4,B+26);g.lineTo(x+2,T+54);g.quadraticCurveTo(x+8,T+18,x+46,T+17);g.closePath();g.fill();
  g.save();g.clip();g.lineCap='round';
  for(let j=0;j<9;j++){const q=j/8,l=18+hash(j)*34;g.strokeStyle=j%3?css(C.watT,.5):'rgba(255,255,255,.9)';g.lineWidth=3+hash(j*3)*3.4;g.setLineDash([l,16+hash(j*5)*26]);g.lineDashOffset=-t*(330+hash(j*11)*200);g.beginPath();g.moveTo(x+40,T+lerp(-2,16,q));g.quadraticCurveTo(x+lerp(-26,4,q),T+4,x+lerp(-32,2,q),T+50);g.lineTo(x+lerp(-52,2,q),B+30);g.stroke()}
  g.setLineDash([]);g.restore();
  for(let j=0;j<9;j++){const q=(t*.7+hash(j*9))%1;g.globalAlpha=.42*(1-q);g.fillStyle=css(f);g.beginPath();g.arc(x-26+(hash(j*4)-.5)*74-q*26,B+6-q*50,16+q*26,0,TAU);g.fill()}
  g.globalAlpha=1;if(random()<.5)poke(x-30-random()*46,(random()-.5)*190,1);
}
function gate(r){
  if(!r.i)return;const x=r.x0+168,y=r.level,big=r.i%9===0,k=big?1.4:1;if(x<V.x-260||x>V.x+V.vw+260)return;
  const red=big?'#f0a922':'#c9321f',dk=big?'#b9701a':'#8e1c1a',tile=big?'#a3231c':css(mix(rgb('#1f5f5b'),C.near,.25)),tl=big?'#d2452c':css(mix(rgb('#2f8178'),C.near,.2));
  g.save();g.translate(x,y);g.scale(k,k);g.lineJoin='round';
  for(const u of[-84,84]){g.fillStyle=red;g.fillRect(u-9,-196,18,250);g.fillStyle=dk;g.fillRect(u+2,-196,7,250);g.fillStyle=css(pale(C.rock,.2));g.fillRect(u-14,-16,28,66);g.fillStyle=css(ink(C.rock,.2));g.fillRect(u+3,-16,11,66)}
  g.fillStyle=red;g.fillRect(-108,-196,216,15);g.fillRect(-94,-160,188,10);g.fillStyle=dk;g.fillRect(-108,-184,216,4);g.fillRect(-94,-153,188,3);
  const roof=(w,b,h)=>{g.fillStyle=tile;g.beginPath();g.moveTo(-w-26,b-24);g.quadraticCurveTo(-w+2,b-4,-w*.72,b-h);g.lineTo(w*.72,b-h);g.quadraticCurveTo(w-2,b-4,w+26,b-24);g.quadraticCurveTo(w+12,b+5,w-8,b+4);g.lineTo(-w+8,b+4);g.quadraticCurveTo(-w-12,b+5,-w-26,b-24);g.closePath();g.fill();
    g.save();g.clip();g.strokeStyle=tl;g.lineWidth=4;for(let u=-w;u<=w;u+=15){g.beginPath();g.moveTo(u*.76,b-h);g.lineTo(u*1.08,b+6);g.stroke()}g.restore();g.fillStyle='#f3b53a';g.fillRect(-w*.76,b-h-5,w*1.52,6)};
  roof(112,-198,40);g.fillStyle=red;g.fillRect(-46,-258,92,24);g.fillStyle=dk;g.fillRect(6,-258,40,24);roof(56,-258,30);
  g.fillStyle='#f3b53a';g.beginPath();g.arc(0,-302,9,0,TAU);g.fill();
  g.fillStyle='#5b0f18';g.fillRect(-25,-192,50,42);g.strokeStyle='#f3b53a';g.lineWidth=3;g.strokeRect(-25,-192,50,42);
  g.fillStyle='#ffd873';g.font='27px Dela,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(r.i,0,-170);g.restore();
}
function bestFlag(){
  if(S.mode!=='run'||Save.d.best<60)return;const x=Save.d.best*M;if(x<V.x-120||x>V.x+V.vw+120)return;
  const y=reachAt(x).level;g.fillStyle='#6d3a22';g.fillRect(x-3,y-190,6,250);g.save();g.translate(x+3,y-186);
  const w=u=>sin(S.t*5+u*.07)*4*u/60;
  ['#2a7f8e','#f4b62f','#e0402a','#fff1d6','#38905c'].forEach((c,i)=>{const a=i*7;g.fillStyle=c;g.beginPath();g.moveTo(a,a*.8);for(let u=a;u<=74-a;u+=6)g.lineTo(u,a*.8+w(u)-(i?0:(u/6%2)*4));for(let u=74-a;u>=a;u-=6)g.lineTo(u,60-a*.8+w(u)+(i?0:(u/6%2)*4));g.closePath();g.fill()});
  g.fillStyle='#fff6e2';g.strokeStyle='#4e0f1a';g.lineWidth=5;g.font='17px Dela,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';const s=L.bestFlag+' '+Save.d.best;g.strokeText(s,36,-14);g.fillText(s,36,-14);g.restore();
}

/* ---------- things to grab and things to dodge ---------- */
function rock(e,r){
  const b=bedY(r,e.x)+40,h=e.h+24,m=7,side=(d,v,i)=>[e.x+d*e.w*(1.24-.8*v**1.25)*(.9+hash(e.s+i*7+(d>0?50:0))*.24),b-h*v],P0=[];
  for(let i=0;i<m;i++)P0.push(side(-1,i/m*.97,i));P0.push([e.x-e.w*.2,b-h*1.01],[e.x+e.w*.16,b-h]);for(let i=m-1;i>=0;i--)P0.push(side(1,i/m*.97,i));
  const path=()=>{g.beginPath();g.moveTo(P0[0][0],P0[0][1]);for(let i=1;i<P0.length;i++){const a=P0[i-1],c=P0[i];g.quadraticCurveTo(a[0],a[1],(a[0]+c[0])/2,(a[1]+c[1])/2)}g.lineTo(P0[P0.length-1][0],b);g.closePath()};
  path();g.fillStyle=css(pale(C.rock,.12));g.fill();g.save();g.clip();
  g.fillStyle=css(ink(C.rock,.3));g.beginPath();g.moveTo(e.x+e.w*.04,b-h*1.1);g.lineTo(e.x+e.w*.3,b-h*.7);g.lineTo(e.x+e.w*.06,b-h*.46);g.lineTo(e.x+e.w*.38,b-h*.2);g.lineTo(e.x+e.w*.24,b);g.lineTo(e.x+e.w*1.8,b);g.lineTo(e.x+e.w*1.8,b-h*1.1);g.fill();
  g.fillStyle=css(mix(C.leaf,C.watT,.15));g.beginPath();g.moveTo(e.x-e.w,b-h*1.1);g.lineTo(e.x-e.w,b-h*.86);for(let i=0;i<=8;i++)g.lineTo(e.x-e.w+i*e.w*.25,b-h*(.84+(i%2)*.07));g.lineTo(e.x+e.w,b-h*1.1);g.fill();
  g.strokeStyle=css(pale(C.rock,.5),.6);g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(e.x-e.w*.72,b-h*.3);g.lineTo(e.x-e.w*.5,b-h*.62);g.stroke();g.restore();
  path();g.strokeStyle=css(ink(C.rock,.74));g.lineWidth=3.4;g.lineJoin='round';g.stroke();
}
function boatPic(e,r){
  const y=surfY(e.x,r),a=sin(S.t*1.5+e.q)*.03,f=-38+(e.s-1)*14,D='#3a1710';g.save();g.translate(e.x,y);g.rotate(a);g.lineJoin='round';g.lineWidth=3;g.strokeStyle=D;
  /* rower */
  g.fillStyle='#6b4030';g.beginPath();g.moveTo(f-15,-4);g.quadraticCurveTo(f-17,-46,f-7,-58);g.lineTo(f+7,-58);g.quadraticCurveTo(f+18,-44,f+17,-4);g.closePath();g.fill();g.stroke();
  g.fillStyle='#e9ab7c';g.beginPath();g.ellipse(f-1,-62,8.5,8,0,0,TAU);g.fill();g.stroke();
  g.fillStyle='#f6dfa6';g.beginPath();g.moveTo(f-33,-63);g.quadraticCurveTo(f-13,-80,f,-95);g.quadraticCurveTo(f+13,-80,f+33,-63);g.quadraticCurveTo(f,-55,f-33,-63);g.fill();g.stroke();g.strokeStyle='rgba(120,70,30,.5)';g.lineWidth=1.5;g.beginPath();g.moveTo(f-21,-68);g.quadraticCurveTo(f,-62,f+21,-68);g.moveTo(f-11,-78);g.quadraticCurveTo(f,-74,f+11,-78);g.stroke();
  g.strokeStyle=D;g.lineWidth=6.5;g.beginPath();g.moveTo(f-34,-66+sin(S.t*2+e.q)*3);g.lineTo(f-64,26);g.stroke();g.strokeStyle='#b98147';g.lineWidth=3;g.stroke();
  /* woven cover */
  g.strokeStyle=D;g.lineWidth=3;g.fillStyle='#d2a560';g.beginPath();g.moveTo(2,-6);g.quadraticCurveTo(4,-50,42,-50);g.quadraticCurveTo(80,-50,82,-6);g.closePath();g.fill();g.stroke();g.save();g.clip();g.strokeStyle='rgba(110,62,24,.5)';g.lineWidth=2;for(let u=-30;u<120;u+=13){g.beginPath();g.moveTo(u,0);g.lineTo(u+46,-56);g.moveTo(u+30,0);g.lineTo(u-16,-56);g.stroke()}g.fillStyle='rgba(60,20,16,.22)';g.fillRect(52,-60,40,60);g.restore();
  /* hull */
  g.fillStyle='#8a4a2a';g.strokeStyle=D;g.beginPath();g.moveTo(-108,-34);g.quadraticCurveTo(-74,-9,-34,-8);g.lineTo(58,-8);g.quadraticCurveTo(88,-10,108,-28);g.quadraticCurveTo(88,34,34,38);g.lineTo(-36,38);g.quadraticCurveTo(-86,34,-108,-34);g.closePath();g.fill();g.save();g.clip();g.fillStyle='#b4683a';g.fillRect(-120,-40,240,40);g.fillStyle='#6b341f';g.fillRect(-120,22,240,30);g.restore();g.stroke();
  g.fillStyle='#fff6e2';g.beginPath();g.ellipse(-70,8,12,8,.35,0,TAU);g.fill();g.lineWidth=2.4;g.stroke();g.fillStyle='#1d070d';g.beginPath();g.arc(-72,8,4.4,0,TAU);g.fill();g.restore();
}
function hookPic(e,r){
  const y=surfY(e.x,r),s=sin(S.t*1.3+e.q)*5,d=r.level+e.d;g.lineCap='round';
  g.strokeStyle='#2b0d14';g.lineWidth=4.6;g.beginPath();g.moveTo(e.x,y);g.quadraticCurveTo(e.x+s,(y+d)/2,e.x+s*.4,d-26);g.stroke();g.strokeStyle='#ffeccb';g.lineWidth=2;g.stroke();
  g.save();g.translate(e.x+s*.4,d-26);for(const[w,c]of[[9.5,'#2b0d14'],[5,'#eef3f5']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,0);g.lineTo(0,22);g.arc(-10,22,10,0,PI);g.lineTo(-20,14);g.stroke()}
  g.fillStyle='#ff7d8f';g.strokeStyle='#2b0d14';g.lineWidth=2;g.beginPath();g.ellipse(-10,31,9,5.4,.3,0,TAU);g.fill();g.stroke();g.restore();
  g.fillStyle='#fff6e2';g.strokeStyle='#2b0d14';g.lineWidth=2.8;g.beginPath();g.arc(e.x,y-3,12,0,TAU);g.fill();g.fillStyle='#e0402a';g.beginPath();g.arc(e.x,y-3,12,PI,0);g.fill();g.beginPath();g.arc(e.x,y-3,12,0,TAU);g.moveTo(e.x,y-15);g.lineTo(e.x,y-25);g.stroke();
}
function heronPic(e){
  const w=sin(S.t*8+e.q),D='#33434d';g.save();g.translate(e.x,e.y);if(e.fl)g.rotate(-.6);g.lineCap='round';g.lineJoin='round';
  g.strokeStyle=D;g.lineWidth=3;g.beginPath();g.moveTo(24,5);g.lineTo(60,12);g.moveTo(24,8);g.lineTo(58,18);g.stroke();
  const wing=(k,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(-10,-3);g.quadraticCurveTo(-8,-34*w*k-6,16,-52*w*k-4);g.quadraticCurveTo(38,-44*w*k,46,-26*w*k+4);g.quadraticCurveTo(30,-6*w,20,4);g.closePath();g.fill();g.lineWidth=2.4;g.stroke()};
  wing(.8,'#c9d6da');g.fillStyle='#fff';g.beginPath();g.ellipse(4,2,27,11,.06,0,TAU);g.fill();g.stroke();
  for(const[z,c]of[[11,D],[6.4,'#fff']]){g.strokeStyle=c;g.lineWidth=z;g.beginPath();g.moveTo(-18,0);g.bezierCurveTo(-38,6,-28,-20,-44,-17);g.stroke()}
  g.strokeStyle=D;g.lineWidth=2.4;g.fillStyle='#fff';g.beginPath();g.arc(-46,-17,7.4,0,TAU);g.fill();g.stroke();g.fillStyle='#ffb52e';g.beginPath();g.moveTo(-51,-20);g.lineTo(-75,-12);g.lineTo(-51,-12);g.closePath();g.fill();g.stroke();g.fillStyle='#1d070d';g.beginPath();g.arc(-48,-19,1.8,0,TAU);g.fill();
  wing(1,'#fff');g.restore();
}
function ventPic(e,r){
  const b=bedY(r,e.x),y=r.level,t=S.t,k=g.createLinearGradient(0,y,0,b);k.addColorStop(0,'rgba(255,255,255,.05)');k.addColorStop(1,'rgba(255,255,255,.3)');g.fillStyle=k;g.beginPath();g.moveTo(e.x-e.w*.62,y);g.lineTo(e.x+e.w*.62,y);g.lineTo(e.x+22,b);g.lineTo(e.x-22,b);g.fill();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.4;for(let i=0;i<13;i++){const q=(t*(.55+hash(i)*.3)+hash(i*3))%1,z=4+hash(i*5)*8;g.beginPath();g.arc(e.x+(hash(i*7)-.5)*e.w*(.3+q*.75)+sin(t*3+i)*4,lerp(b-10,y+8,q),z,0,TAU);g.stroke()}
  g.lineCap='round';g.lineJoin='round';g.lineWidth=7;for(let i=0;i<3;i++){const q=(t*.7+i/3)%1;g.globalAlpha=sin(q*PI)*.6;g.strokeStyle='#fff';g.beginPath();const Y=lerp(b-40,y+40,q);g.moveTo(e.x-20,Y+14);g.lineTo(e.x,Y);g.lineTo(e.x+20,Y+14);g.stroke()}g.globalAlpha=1;
  g.fillStyle=css(pale(C.rock,.15));g.strokeStyle=css(ink(C.rock,.7));g.lineWidth=3;for(const u of[-30,26]){g.beginPath();g.ellipse(e.x+u,b+4,22,15,0,0,TAU);g.fill();g.stroke()}
}
function things(r){
  const a=V.x-140,b=V.x+V.vw+140,t=S.t;
  for(const e of r.e){
    if(e.x<a)continue;if(e.x>b)break;if(e.off||e.t==='rock')continue;
    if(e.t==='pearl')put(e.v>1?SP.big:SP.pearl,e.x,e.y+sin(t*3+e.q)*3);
    else if(e.t==='boat')boatPic(e,r);else if(e.t==='hook')hookPic(e,r);else if(e.t==='heron')heronPic(e);else if(e.t==='vent')ventPic(e,r);
    else if(e.t==='lantern'){const y=e.y+sin(t*1.6+e.q)*7;g.globalAlpha=.7;put(SP.red,e.x,y,1.35);g.globalAlpha=1;g.save();g.translate(e.x,y);g.rotate(sin(t*1.3+e.q)*.09);put(SP.lan[e.c],0,8);g.restore()}
    else{const y=e.y+sin(t*2.4+e.q)*8;put(e.t==='lotus'?SP.pink:SP.gold,e.x,y,1.25+sin(t*5)*.1);put(SP[e.t],e.x,y,1.05)}
  }
}
function netPic(){
  if(S.mode!=='run'||(!S.netOn&&!S.over))return;const x=S.net;if(x<V.x-330)return;
  const r=reachAt(x),T=r.level-250,B=min(bedY(r,x)+26,V.y+V.vh),t=S.t,W=430;
  const k=g.createLinearGradient(x-W*.9,0,x+20,0);k.addColorStop(0,'rgba(26,6,14,.86)');k.addColorStop(1,'rgba(26,6,14,.16)');g.fillStyle=k;g.beginPath();g.moveTo(x+14,T);g.quadraticCurveTo(x-60,(T+B)/2,x+14,B);g.lineTo(V.x-20,B+60);g.lineTo(V.x-20,T-120);g.closePath();g.fill();
  g.strokeStyle='#f1d9a4';g.lineWidth=2.6;g.beginPath();
  const at=(u,v)=>{const m=sin(v*PI);return[x+14-u*W-m*(78+u*70)+sin(t*3+v*7+u*5)*5,lerp(T-u*90,B+u*50,v)]};
  for(let i=0;i<=11;i++){for(let j=0;j<=8;j++){const q=at(i/11,j/8);j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}}
  for(let j=0;j<=12;j++){for(let i=0;i<=8;i++){const q=at(i/8,j/12);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}}
  g.stroke();g.strokeStyle='#8c4a26';g.lineWidth=8;g.beginPath();for(let j=0;j<=14;j++){const q=at(0,j/14);j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();g.strokeStyle='#d8904a';g.lineWidth=3.4;g.stroke();
  for(let j=0;j<=6;j++){const q=at(0,j/6);g.fillStyle=j%2?'#e0402a':'#fff1d6';g.strokeStyle='#3a1710';g.lineWidth=2.6;g.beginPath();g.arc(q[0],q[1],10,0,TAU);g.fill();g.stroke()}
}

/* ---------- one frame ---------- */
const DOT={0:null,2:'#fff3da',3:'#ff9fba',4:'#a5643a',5:'#ffffff'};
function specks(){
  const foam=css(pale(C.watT,.8));
  for(const f of S.fx){
    const q=f.t/f.life;g.globalAlpha=1-q*q;
    if(f.k===0){g.fillStyle=foam;g.beginPath();g.ellipse(f.x,f.y,f.z*(1-q*.4),f.z*(1+abs(f.vy)/900),atan2(f.vy,f.vx)+PI/2,0,TAU);g.fill()}
    else if(f.k===1){g.strokeStyle=foam;g.lineWidth=2;g.beginPath();g.arc(f.x,f.y,f.z,0,TAU);g.stroke()}
    else if(f.k===2){g.fillStyle=f.c||DOT[2];g.save();g.translate(f.x,f.y);g.rotate(f.a+f.t*3);const z=f.z*(1.5-q);g.beginPath();g.moveTo(0,-z*1.5);g.quadraticCurveTo(0,0,z*1.5,0);g.quadraticCurveTo(0,0,0,z*1.5);g.quadraticCurveTo(0,0,-z*1.5,0);g.quadraticCurveTo(0,0,0,-z*1.5);g.fill();g.restore()}
    else if(f.k===3||f.k===4){g.fillStyle=f.c||DOT[f.k];g.save();g.translate(f.x,f.y);g.rotate(f.a+f.t*5);g.beginPath();g.ellipse(0,0,f.z*1.5,f.z*.7,0,0,TAU);g.fill();g.restore()}
    else{g.strokeStyle=f.c||'#fff';g.lineWidth=5*(1-q);g.beginPath();g.arc(f.x,f.y,f.z+q*70,0,TAU);g.stroke()}
  }
  g.globalAlpha=1;
}
const trail=[];
function hero(){
  const p=S.p,c=S.c;trail.unshift([p.x,p.y]);if(trail.length>30)trail.pop();
  if(S.mode==='run'&&(p.flow>1||p.rush>0||p.boost>90)&&trail.length>8){
    g.lineCap='round';g.lineJoin='round';const hot=p.rush>0;
    for(const[w,cl,al]of[[30,hot?'#ffe66b':'#ffd34d',.16],[12,'#fff6d8',.3]]){g.strokeStyle=cl;g.globalAlpha=al*clamp((p.flow+(hot?6:0))/6,.3,1);g.lineWidth=w;g.beginPath();g.moveTo(trail[2][0],trail[2][1]);for(let i=3;i<min(trail.length,12+p.flow*2);i++)g.lineTo(trail[i][0],trail[i][1]);g.stroke()}g.globalAlpha=1}
  if(p.rush>0)put(SP.gold,p.x-10,p.y,2.1+sin(S.t*20)*.15);else if(S.evo>=9||p.wow>0){g.globalAlpha=p.wow>0?.55:.4;put(SP.gold,p.x-20,p.y,1.9);g.globalAlpha=1}
  if(p.inv>0&&S.fly<=0&&!S.over&&floor(S.t*14)%2&&p.rush<=0)g.globalAlpha=.55;
  drawFish(c,skinNow(),{evo:S.evo,t:S.t,wet:p.wet,hold:p.hold,hurt:p.hurt>0||S.over,vy:p.vy});g.globalAlpha=1;
  if(p.shield&&S.fly<=0){g.strokeStyle='rgba(255,190,210,.9)';g.lineWidth=3;g.beginPath();g.arc(p.x-10,p.y,47,0,TAU);g.stroke();for(let i=0;i<6;i++){const a=S.t*1.7+i*TAU/6;g.save();g.translate(p.x-10+cos(a)*47,p.y+sin(a)*47);g.rotate(a);g.fillStyle='#ffb4ca';g.strokeStyle='#8c2748';g.lineWidth=2;g.beginPath();g.ellipse(0,0,6,12,0,0,TAU);g.fill();g.stroke();g.restore()}}
}
function weather(){
  const{W,H,s}=V,t=S.t;
  if(C.fx===1||C.fx===3){g.strokeStyle='rgba(235,245,250,.42)';g.lineWidth=1.6;g.beginPath();for(let i=0;i<60;i++){const v=900+hash(i)*500,x=((hash(i*3)*W*1.3-t*v*.35-V.x*s*.5)%(W*1.3)+W*1.3)%(W*1.3)-W*.1,y=(hash(i*7)*H+t*v)%H;g.moveTo(x,y);g.lineTo(x-7,y+22)}g.stroke()}
  if(C.fx===3&&!CALM){const q=t%7.3;if(q<.16||(q>.24&&q<.32)){g.fillStyle='rgba(225,232,255,.2)';g.fillRect(0,0,W,H)}}
  if(C.fx===0)for(let i=0;i<11;i++){const v=34+hash(i*3)*40,w=W+60,x=((hash(i)*w-(t*v+V.x*(.7+hash(i)*.5))*s)%w+w)%w-30,y=(hash(i*5)*H+t*v*.6)%(H*.62);g.fillStyle=i%3?'#ffc1cd':'#fff0e6';g.globalAlpha=.85;g.save();g.translate(x,y);g.rotate(t*1.4+i);g.beginPath();g.ellipse(0,0,6*max(s,.7),3.4*max(s,.7),0,0,TAU);g.fill();g.restore();g.globalAlpha=1}
  if(C.fx===2)for(let i=0;i<8;i++){const w=W+80,x=((hash(i*9)*w-V.x*s*(.12+hash(i)*.1)+sin(t*.5+i)*14)%w+w)%w-40,y=horizon(.1)-H*(.06+((hash(i*4)+t*.012)%1)*.42),k=s*(.26+hash(i)*.18);g.globalAlpha=.5;put(SP.red,x,y,k*2);put(SP.lan[i%4],x,y,k);g.globalAlpha=1}
}
function cloudSea(){
  const up=V.lvl-V.y;if(up<520)return;const{W,H,s}=V,k=smooth((up-520)/520);
  g.globalAlpha=k;
  for(let j=0;j<3;j++){const y=H*(1.18-.1*k)-(2-j)*H*.11,p=.25+j*.28,w=300*s*(1+j*.3);g.globalAlpha=k*(.55+j*.2);for(let i=floor(V.x*p*s/w)-1;i*w<V.x*p*s+W+w;i++)put(SP.cloud[(i%3+3)%3],i*w-V.x*p*s+hash(i*3+j)*90*s,y-hash(i*7+j)*26*s,s*(1.75+j*.45))}
  g.globalAlpha=1;
}
function paint(){
  const a=PALS[S.pal]||PALS[0],b=PALS[S.palTo]||PALS[0],k=smooth(S.palT);C={fx:k>.5?b.fx:a.fx};for(const q in a)if(q!=='fx')C[q]=k>=1?b[q]:mix(a[q],b[q],k);
  const{W,H,s,dpr}=V;g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;
  sky();const hz=V.H/2+(V.lvl-V.y)*s;
  if(hz<H+700*s){karst(.05,.12,340,150,330,C.far,11);haze(.12,190,.62);karst(.11,.26,300,90,250,C.mid,57);haze(.26,150,.5);shore()}
  cloudSea();
  const jx=V.shake?(random()-.5)*V.shake:0,jy=V.shake?(random()-.5)*V.shake:0;
  g.setTransform(dpr*s,0,0,dpr*s,dpr*(-V.x+jx)*s,dpr*(H/2+(-V.y+jy)*s));
  const R=seen();for(const r of R)gate(r);bestFlag();for(const r of R)water(r);for(const r of R)for(const e of r.e)if(e.t==='rock'&&!e.off&&e.x>V.x-120&&e.x<V.x+V.vw+120)rock(e,r);
  for(const r of R)bed(r);for(const r of R)cliff(r);for(const r of R)falls(r);for(const r of R)things(r);
  hero();specks();
  for(const r of R){const[a0,b0]=span(r);if(b0<=a0)continue;surfPath(r,a0,b0);for(let x=b0,z=1;z;){g.lineTo(x,bedY(r,x));if(x<=a0)z=0;x=max(a0,x-34)}g.closePath();g.fillStyle=css(C.watT,.13);g.fill();
    surfPath(r,a0,b0);g.lineJoin='round';g.lineCap='butt';g.strokeStyle=css(pale(C.watT,.72),.34);g.lineWidth=13;g.stroke();g.strokeStyle=css(pale(C.watT,.9));g.lineWidth=4;g.stroke();pads(r)}
  netPic();
  g.setTransform(dpr,0,0,dpr,0,0);weather();
  if(S.mode==='run'&&S.netOn){const q=clamp(1-(S.p.x-S.net-70)/430,0,1);if(q>0){const z=g.createLinearGradient(0,0,W*.42,0);z.addColorStop(0,`rgba(150,12,20,${q*.55*(.8+.2*sin(S.t*9))})`);z.addColorStop(1,'rgba(150,12,20,0)');g.fillStyle=z;g.fillRect(0,0,W*.42,H)}}
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const p of S.pops){const q=p.t/1.15,z=max(18,p.z*s*1.35)*(q<.12?.6+q*3.4:1);g.globalAlpha=q>.7?(1-q)/.3:1;g.font=z+'px Dela,sans-serif';const w=g.measureText(p.text).width/2+10,x=clamp((p.x-V.x)*s,w,W-w),y=H/2+(p.y-V.y)*s;g.strokeStyle='#4e0f1a';g.lineWidth=z*.22;g.strokeText(p.text,x,y);g.fillStyle=p.c;g.fillText(p.text,x,y)}
  g.globalAlpha=1;if(S.flash>0){g.fillStyle=`rgba(255,248,226,${S.flash*.8})`;g.fillRect(0,0,W,H)}
}
