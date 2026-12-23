'use strict';
/* The river and the rules. Lengths are world units; y grows downward; M units make one metre. */
const M=40,GRAV=1900,DIVE=2600,RISE=2350,DRAG=1.4,BODY=19,GAP=1080,CLIMB=80;
const LEN=[2500,3100,3500,3900,4200,4500,4800,5100,5500],HGT=[112,132,156,182,212,240,268,296,330];
const IN={hold:false};
let S=null;

/* ---------- water surface: a row of springs that follows the camera ---------- */
const WS=14,WN=256,wh=new Float32Array(WN),wv=new Float32Array(WN),wk=new Int32Array(WN).fill(-1e9);
const col=k=>{const j=k&255;if(wk[j]!==k){wk[j]=k;wh[j]=0;wv[j]=0}return j};
function waves(h){
  const a=floor(V.x/WS)-3,b=min(a+WN-6,ceil((V.x+V.vw)/WS)+3);
  for(let k=a;k<=b;k++){const j=col(k);wv[j]+=((wh[col(k-1)]+wh[col(k+1)]-2*wh[j])*520-wh[j]*26-wv[j]*2.1)*h}
  for(let k=a;k<=b;k++){const j=k&255;wh[j]=clamp(wh[j]+wv[j]*h,-70,70)}
}
function poke(x,v,w=2){const c=round(x/WS);for(let k=-w;k<=w;k++)wv[col(c+k)]+=v*(1-abs(k)/(w+1))}
function reachAt(x){let i=min(S.p.ri,S.r.length-1);while(i>0&&x<S.r[i].x0)i--;while(S.r[i+1]&&x>=S.r[i].x1)i++;return S.r[i]}
function surfY(x,r=reachAt(x)){
  const k=floor(x/WS),f=x/WS-k;
  return r.level+sin(x*.012+S.t*1.7)*4+sin(x*.027-S.t*2.3)*2.4+lerp(wh[col(k)],wh[col(k+1)],f);
}
function bedY(r,x){
  let y=r.level+r.depth+sin(x*.0041+r.i)*20+sin(x*.0113)*11;
  if(r.i>0)y=lerp(r.level+50,y,smooth((x-r.x0-36)/230));
  return y+smooth((x-r.x1+780)/330)*86; /* a deep pool below each waterfall */
}

/* ---------- what is in the river ---------- */
const pearl=(r,x,y,v=1)=>r.e.push({t:'pearl',x,y,v,q:hash(x*3|0)*6});
const dip=(r,x,w,d,n=7)=>{for(let k=0;k<n;k++){const s=(k+.5)/n;pearl(r,x+w*s,r.level+30+r.depth*d*sin(s*PI))}};
const hop=(r,x,w,h,n=7)=>{for(let k=0;k<n;k++){const s=(k+.5)/n;pearl(r,x+w*s,r.level-34-h*4*s*(1-s))}};
function rhythm(r,x,R){const h=95+R()*(60+r.i*8);dip(r,x,370,.6+R()*.12);hop(r,x+400,440,h);return 880}
function lanterns(r,x,R){
  const n=2+(r.i>1)+(r.i>4);
  for(let k=0;k<n;k++)r.e.push({t:'lantern',x:x+200+k*225,y:r.level-100-k*52-R()*14,c:floor(R()*4),q:R()*6});
  pearl(r,x+200+n*225,r.level-150-n*52,10);dip(r,x+240+n*225,300,.55,5);return 560+n*225;
}
function rocks(r,x,R){
  const n=r.i>3&&R()<.5?2:1;
  for(let k=0;k<n;k++){
    const h=r.depth*(.36+R()*.2+min(r.i,9)*.012),w=52+R()*22,rx=x+230+k*410;
    r.e.push({t:'rock',x:rx,h,w,s:floor(R()*1e6)});
    for(let j=-2;j<=2;j++)pearl(r,rx+j*48,r.level+r.depth-h-70+j*j*12);
  }
  return 330+n*410;
}
function boat(r,x,R){
  const bx=x+260;r.e.push({t:'boat',x:bx,s:floor(R()*3),q:R()*6});
  if(R()<.5)hop(r,bx-230,460,205,7);else dip(r,bx-200,400,.62,7);
  return 640;
}
function vent(r,x,R){
  const vx=x+230;r.e.push({t:'vent',x:vx,w:104});
  for(let k=0;k<5;k++)pearl(r,vx+30+k*34,r.level-90-k*46);pearl(r,vx+230,r.level-340,10);dip(r,vx+330,330,.6,6);return 930;
}
function hooks(r,x,R){
  const n=2+(r.i>5);
  for(let k=0;k<n;k++){const hx=x+180+k*340,d=58+R()*(70+r.i*7);r.e.push({t:'hook',x:hx,d,q:R()*6});if(R()<.6)pearl(r,hx,r.level+min(d+95,r.depth-40),1)}
  return 250+n*340;
}
function herons(r,x,R){
  const y=r.level-120-R()*110;r.e.push({t:'heron',x:x+760,y,y0:y,q:R()*6});
  dip(r,x+80,360,.6,6);hop(r,x+470,360,60+R()*30,6);return 860;
}
function squeeze(r,x,R){
  r.e.push({t:'boat',x:x+260,s:floor(R()*3),q:R()*6},{t:'rock',x:x+640,h:r.depth*.42,w:60,s:floor(R()*1e6)});
  dip(r,x+80,360,.68,7);hop(r,x+440,400,120,6);return 960;
}
const PATS=[[0,3,rhythm],[0,2,lanterns],[1,3,rocks],[1,3,boat],[2,2,vent],[2,3,hooks],[3,2.4,herons],[5,2.4,squeeze]];
function runUp(r){ /* pearls that draw the line over the waterfall */
  const x=r.x1,B=r.level,T=B-r.H;
  for(let k=0;k<4;k++){const s=k/3;pearl(r,x-760+s*180,B+34+r.depth*.8*sin(s*PI/2))}
  for(let k=1;k<4;k++){const s=k/4;pearl(r,x-580+s*190,B+34+r.depth*.8*cos(s*PI/2))}
  for(let k=0;k<7;k++){const s=k/6;pearl(r,x-360+s*560,lerp(B-20,T-30,s)-(110+r.H*.36)*4*s*(1-s)*.8)}
}
function fill(r,title){
  const R=S.rnd,i=r.i;let x=i?r.x0+640:820,last=null;
  if(i===9&&!title){
    const cy=r.level-1350;
    for(let k=0;k<78;k++){const s=k*96;r.e.push({t:'pearl',x:r.x0+1150+s,y:cy+sin(s/390)*205+sin(s/151)*28,v:k%13===12?10:1,q:k,sky:1})}
    x=r.x0+10300;
  }
  const end=r.x1-880;let pow=!title&&i>0?x+(end-x)*(.2+R()*.5):1e9;
  while(x<end-260){
    if(title){x+=rhythm(r,x,R)+40;continue}
    if(x>pow){
      pow=1e9;const up=R()<.55;
      r.e.push({t:R()<.5?'lotus':'bolt',x:x+150,y:up?r.level-150-R()*80:r.level+r.depth*.72,q:R()*6});x+=290;continue;
    }
    const o=PATS.filter(p=>p[0]<=i&&p[2]!==last);let z=R()*o.reduce((a,p)=>a+p[1],0),f=o[0][2];
    for(const p of o){z-=p[1];if(z<=0){f=p[2];break}}
    last=f;x+=f(r,x,R)+max(40,150-i*9);
  }
  runUp(r);r.e.sort((a,b)=>a.x-b.x);
}
function reach(i){
  while(S.r.length<=i){
    const k=S.r.length,q=S.r[k-1],title=S.mode==='title';
    let len=title?(k?1750:1300):k<9?LEN[k]:k===9?15600:5200;if(!k&&S.tut)len=4300;
    const r={i:k,x0:q?q.x1:-2400,level:q?q.level-q.H:0,depth:350+min(k,9)*6,e:[],fail:0};
    r.x1=(q?q.x1:0)+len;r.H=k<9?HGT[k]*(title?.75:1):230+S.rnd()*100;
    fill(r,title);S.r.push(r);
  }
  return S.r[i];
}

/* ---------- a new run ---------- */
const bodyLen=e=>e>=9?40:e>=8?20:e>=5?17:14;
function newRun(mode,seed=(random()*1e9)|0){
  const up=id=>mode==='run'?upLv(id):0;
  S={mode,t:0,slow:1,slowT:0,rnd:makeRng(seed),r:[],over:false,overT:0,done:false,
    p:{x:0,y:-190,vx:500,vy:60,wet:false,hold:false,tp:-9,air:1,wait:0,kick:false,flow:0,boost:0,inv:0,wash:0,shield:up('lotus')>0?1:0,rush:0,hurt:0,mud:false,ri:0,wow:0,free:true},
    leap:1+.045*up('tail'),spd:1+.03*up('fins'),mag:46+30*up('barb'),
    net:-930,netOn:false,snag:0,pulse:0,fly:0,flyY:0,evo:0,evoTo:0,pal:0,palTo:0,palT:1,flash:0,
    got:0,stat:{perfect:0,pearls:0,lantern:0,boats:0,flow:0,falls:0,dist:0},clean:0,
    ah:false,fx:[],pops:[],cuts:0,tut:mode==='run'&&!Save.d.tut?1:0,hint:'',hintT:0,
    c:{x:new Float32Array(56),y:new Float32Array(56),n:14,seg:7.7}};
  for(let i=0;i<56;i++){S.c.x[i]=-i*7.7;S.c.y[i]=-190-i*2}
  S.netOn=mode==='run'&&!S.tut;
  wk.fill(-1e9);reach(0);reach(1);
}

/* ---------- small effects ---------- */
function puff(k,x,y,vx,vy,z,life,c){if(S.fx.length<280)S.fx.push({k,x,y,vx,vy,z,t:0,life,c,a:random()*TAU})}
function splash(x,y,v,down){
  const n=clamp(v/48,4,24)|0;poke(x,down?v*1.1:-v*.7,2);
  for(let i=0;i<n;i++){const a=-PI/2+(random()-.5)*(down?1.7:1),s=v*(.18+random()*.4);puff(0,x+(random()-.5)*26,y,cos(a)*s+S.p.vx*.32,sin(a)*s,2+random()*4.5,.5+random()*.5)}
  if(down)for(let i=0;i<n*.6;i++)puff(1,x+(random()-.5)*40,y+random()*60,S.p.vx*.3+(random()-.5)*80,90+random()*170,2+random()*5,.6+random()*.6);
}
function pop(text,x,y,c='#fff3da',z=26){if(S.mode!=='run')return;S.pops.push({text,x,y,c,z,t:0});if(S.pops.length>7)S.pops.shift()}
function burst(k,x,y,n,sp,c){for(let i=0;i<n;i++){const a=random()*TAU,s=sp*(.3+random()*.8);puff(k,x,y,cos(a)*s,sin(a)*s,3+random()*5,.5+random()*.7,c)}}
function effects(h){
  for(let i=S.fx.length-1;i>=0;i--){
    const f=S.fx[i];f.t+=h;if(f.t>f.life){S.fx[i]=S.fx[S.fx.length-1];S.fx.pop();continue}
    f.x+=f.vx*h;f.y+=f.vy*h;
    if(f.k===0||f.k===4){f.vy+=1500*h;if(f.k===0&&f.vy>0&&f.y>surfY(f.x)+6)f.t=f.life}
    else if(f.k===1){f.vx*=1-3*h;f.vy+=(-130-f.vy)*3*h;if(f.y<surfY(f.x))f.t=f.life}
    else if(f.k===2){f.vx*=1-2.4*h;f.vy=f.vy*(1-2.4*h)+60*h}
    else if(f.k===3){f.vx+=(-90-f.vx)*h;f.vy+=(55-f.vy)*h}
  }
  for(let i=S.pops.length-1;i>=0;i--){const p=S.pops[i];p.t+=h;p.y-=46*h;p.x+=S.p.vx*.72*h;if(p.t>1.15)S.pops.splice(i,1)}
}

/* ---------- rules ---------- */
const times=()=>1+floor(S.p.flow/3);
function gain(v,x,y){v*=times();S.got+=v;S.stat.pearls+=v;Snd.play(v>9?'big':'pearl');if(v>9){pop('+'+v,x,y-20,'#ffe08a',30);burst(2,x,y,14,240,'#ffe9b0')}else burst(2,x,y,4,110,'#fff3da')}
function judge(early){
  const p=S.p;
  if(early<.27){
    p.flow=min(9,p.flow+1);p.boost=min(190,p.boost+75);p.vy=max(p.vy,p.vin)*1.06;p.wow=.5;p.free=false;S.stat.perfect++;S.clean++;S.stat.flow=max(S.stat.flow,p.flow);
    pop(L.perfect+(p.flow>1?' '+p.flow:''),p.x+30,reachAt(p.x).level-74,'#ffd34d',24+min(10,p.flow*1.6));Snd.play('perfect',p.flow);
    puff(5,p.x,p.y,0,0,20,.5,'#ffd34d');
  }else{S.clean++;p.vy=max(p.vy,p.vin*.98);p.boost=min(190,p.boost+22)}
}
function flop(){
  const p=S.p;if(p.free||(S.tut&&S.tut<3)){p.free=false;return}p.flow=max(0,p.flow-2);p.boost=0;p.vx*=.8;p.vy*=.5;Snd.play('flop');
  pop(L.flop,p.x+20,reachAt(p.x).level-66,'#ffe3d0',22);splash(p.x,surfY(p.x),620,true);
}
function hurt(){
  const p=S.p;if(p.inv>0||S.mode!=='run')return false;
  if(p.shield){p.shield=0;p.inv=1.3;pop(L.lotus,p.x,p.y-50,'#ffc6d6',26);burst(3,p.x,p.y,16,260,'#ff9fba');Snd.play('guard');return false}
  p.flow=0;p.boost=0;p.vx*=.32;p.inv=1.15;p.hurt=.75;V.shake=CALM?0:13;Snd.play('hit');pop(L.ouch,p.x+10,p.y-46,'#ffd9c9',26);burst(0,p.x,p.y,8,260);return true;
}
function crossed(n){
  const p=S.p;p.ri=n.i;S.stat.falls=max(S.stat.falls,n.i);
  if(S.mode==='title'){S.evoTo=n.i%10;if(n.i%10===0){S.evo=0;S.c.n=14}S.palTo=n.i%PALS.length;S.pal=S.palWas||0;S.palWas=S.palTo;S.palT=0;return}
  S.net=max(p.x-1200,S.net-430);S.slowT=.42;S.flash=CALM?0:.34;p.inv=max(p.inv,.5);
  S.pal=S.palTo;S.palTo=n.i<=9?n.i:(n.i-9)%9;S.palT=0;
  S.evoTo=min(9,n.i);burst(3,p.x,p.y,18,320,'#ffb3a0');
  const lv=upLv('lotus');if(!p.shield&&((lv===2&&n.i%3===0)||(lv===3&&n.i%2===0)))p.shield=1;
  if(n.i===9){S.fly=13;S.flyY=n.level-1350;S.netOn=false;p.hold=false;Snd.play('dragon');Snd.fly=true;Site.cheer();S.slowT=.8;burst(2,p.x,p.y,40,520,'#ffe08a');UI.banner(L.dragon,L.fly)}
  else{Snd.play('fall',n.i);UI.banner(say(n.i<9?L.fallN:L.fallX,n.i),n.i<9?L.evo[n.i]:'')}
  Snd.mood=n.i;UI.falls();
}
function touch(r,h){
  const p=S.p,run=S.mode==='run',mag=p.rush>0||S.fly>0?max(170,S.mag):S.mag;
  for(let ri=max(0,p.ri-1);ri<=p.ri+1&&S.r[ri];ri++){
    const q=S.r[ri];
    for(const e of q.e){
      if(e.off)continue;
      const dx=e.x-p.x;if(dx>1500)break;if(dx<-900)continue;
      switch(e.t){
      case'pearl':{
        const dy=e.y-p.y,d=hypot(dx,dy);
        if(d<30+(e.v>1?8:0)){e.off=1;if(run)gain(e.v,e.x,e.y)}
        else if(e.pull||(run&&d<mag)){e.pull=(e.pull||0)+h;const k=min(1,(7+e.pull*26)*h);e.x-=dx*k;e.y-=dy*k}
        break}
      case'lantern':
        if(e.up){e.y-=e.up*h;e.up+=340*h;e.x+=30*h;if(e.y<q.level-1500)e.off=1}
        else if(abs(dx)<44&&abs(e.y+sin(S.t*1.6+e.q)*7-p.y)<48&&!p.wet){
          e.up=120;p.vy=min(p.vy,0)-0;p.vy=-640;p.boost=min(190,p.boost+45);p.air=max(p.air,.3);p.wow=.4;
          if(run){S.stat.lantern++;S.got+=2;S.stat.pearls+=2}pop('+2',e.x,e.y-30,'#ffe08a',22);burst(2,e.x,e.y,12,260,'#ffd08a');Snd.play('lantern')}
        break;
      case'rock':{
        if(abs(dx)>e.w+BODY)break;const by=bedY(q,e.x)+8,a=dx/(e.w*.92+BODY*.6),b=(by-p.y)/(e.h+BODY*.6);
        if(a*a+b*b<1&&p.y<by+20)knock(e);break}
      case'boat':{
        const y=q.level;
        if(!e.seen&&dx<-120){e.seen=1;if(run&&e.over){S.stat.boats++;S.got+=3;S.stat.pearls+=3;pop(L.over1+' +3',p.x,p.y-52,'#ffe08a',22)}}
        if(abs(dx)<60&&p.y<y-70)e.over=1;
        if(boatHit(e,q,p.x,p.y,0))knock(e);break}
      case'hook':if(abs(dx)<11+BODY*.55&&p.y>q.level-12-BODY*.4&&p.y<q.level+e.d+12+BODY*.4)knock(e);break;
      case'heron':
        if(e.fl){e.x+=e.fl*h;e.y-=260*h;break}
        if(dx<1100)e.x-=95*h;e.y=e.y0+sin(S.t*1.4+e.q)*16;
        if(hypot(dx,e.y-p.y)<27+BODY*.7)knock(e);break;
      case'vent':if(p.wet&&abs(dx)<e.w*.55&&!p.hold)p.vy-=2300*h;break;
      case'lotus':case'bolt':
        if(hypot(dx,e.y-p.y)<46){e.off=1;if(e.t==='lotus'){p.shield=1;Snd.play('guard');burst(3,e.x,e.y,14,240,'#ff9fba')}
          else{p.rush=4.6;Snd.play('rush');pop(L.rush,p.x,p.y-60,'#ffe66b',30);burst(2,e.x,e.y,22,380,'#fff2a0')}}
      }
    }
  }
}
function boatHit(e,r,x,y,m){
  const d=x-e.x,z=r.level,b=BODY*.5+m;
  if(abs(d)<90+BODY*.3+m&&y>z-20-b&&y<z+34+b)return true;              /* hull */
  if(d>2-m&&d<82+m&&y>z-46-b&&y<z)return true;                          /* cover */
  return abs(d+38-(e.s-1)*14)<17+b*.8&&y>z-90-b*.5&&y<z;                /* rower */
}
function knock(e){
  const p=S.p;if(S.mode!=='run')return;
  if(p.rush>0){if(e.t!=='heron')e.off=1;else e.fl=420;S.got+=3;S.stat.pearls+=3;pop('+3',e.x,p.y-40,'#ffe08a',24);burst(4,e.x,p.y,14,460,e.t==='rock'?'#8d6f62':'#a5643a');V.shake=CALM?0:8;Snd.play('smash');return}
  hurt();
}
/* The title screen plays itself. */
function pilot(r){
  const p=S.p,far=r.x1-p.x;
  if(p.wet){
    const d=p.y-r.level;
    if(far<390&&far>120&&!p.hold&&p.vy<0&&!r.sure){r.sure=1}
    if(p.hold){if(d>r.depth*.72)S.ah=false}else if(p.vy>-90&&d<60&&p.air===0)S.ah=true;
    if(far<420)S.ah=d<r.depth*.5&&far>330;
    if(far<310&&far>0&&!S.ah){const need=-sqrt(2*GRAV*(r.H+165));if(p.y<r.level+60&&p.vy>need)p.vy=need}
  }else if(p.vy>0)S.ah=(surfY(p.x)-p.y)/max(90,p.vy)<.13;else S.ah=false;
}
function lesson(r){
  const p=S.p;let s='';
  if(S.tut===1){s=TOUCH?L.holdT:L.holdK;if(p.hold&&p.wet&&p.y>r.level+140)S.tut=2}
  else if(S.tut===2){s=L.rel;if(!p.hold&&!p.wet&&p.y<r.level-50)S.tut=3}
  else if(S.tut===3){s=L.land;if(S.clean>1)S.tut=4}
  if(S.tut>2&&r.i===0&&r.x1-p.x<1050)s=L.fall;
  if(S.tut&&r.i>0){S.tut=0;S.netOn=true;S.net=p.x-GAP;Save.d.tut=1;Save.put();S.hintT=3.4}
  if(S.hintT>0&&!S.tut)s=L.net;
  if(r.fail&&p.ri===r.i)s=L.retry;                        /* each knock back makes the next leap stronger */
  S.hint=s;
}
function step(h){
  const p=S.p;S.t+=h;waves(h);
  if(S.palT<1)S.palT=min(1,S.palT+h*.75);
  if(S.evo<S.evoTo){S.evo=min(S.evoTo,S.evo+h*1.8);const n=bodyLen(S.evo),c=S.c;for(let i=c.n;i<n;i++){c.x[i]=c.x[i-1]-3;c.y[i]=c.y[i-1]}if(n>c.n)c.n=n}
  for(const k of['inv','hurt','wow','wash'])if(p[k]>0)p[k]-=h;
  if(S.flash>0)S.flash-=h*1.8;if(S.hintT>0)S.hintT-=h;
  if(p.rush>0){p.rush-=h;if(random()<h*50)puff(2,p.x-20,p.y+(random()-.5)*36,-120,0,4+random()*4,.5,'#fff2a0')}
  if(S.over)return ending(h);
  const r=reach(p.ri);reach(p.ri+2);
  if(S.mode==='title')pilot(r);else lesson(r);
  const want=S.mode==='title'?S.ah:IN.hold,was=p.hold;p.hold=want;
  if(want&&!was){p.tp=S.t;if(p.wait>0){p.wait=0;judge(0)}}
  if(!want&&was&&p.wet&&!p.kick&&S.fly<=0&&p.y>r.level+r.depth*.7&&p.vy>-50){p.kick=true;puff(5,p.x,p.y,0,0,14,.4,'#ffffff');burst(1,p.x,p.y,8,160);Snd.play('deep');if(p.flow>0||S.mode==='title')p.boost=min(190,p.boost+20);if(S.mode==='run')pop(L.deep,p.x+24,p.y-34,'#d9fff5',18)}
  if(S.fly>0)return soar(h,r);

  /* forward speed */
  const aim=p.wash>0?-430:(382+9*min(p.ri,12))*S.spd+p.flow*20+p.boost+(p.rush>0?190:0);
  p.vx+=(aim-p.vx)*(1-exp(-(p.wash>0?6:p.wet?2.6:.6)*h));p.boost*=exp(-.9*h);
  /* up and down */
  const sy=surfY(p.x);
  if(p.wet){
    p.vy+=(p.hold?DIVE:-RISE*S.leap*(1+p.flow*.012+min(3,r.fail)*.13)*(p.kick?1.17:1))*h;p.vy*=exp(-DRAG*h);
    if(p.wait>0){p.wait-=h;if(p.wait<=0)flop()}
    const by=bedY(r,p.x)-BODY*.8;
    if(p.y>by){p.y=by;if(!p.mud){p.mud=true;p.vx*=.9;burst(1,p.x,by,8,120);puff(5,p.x,by,0,0,10,.35,'#cbb79a')}p.vy=min(p.vy,0)*.4-30}
    if(random()<h*(8+abs(p.vy)*.012))puff(1,p.x-14,p.y+(random()-.5)*18,p.vx*.35,-30,2+random()*3.5,.5+random()*.5);
    if(p.y<sy-5&&p.vy<0){p.wet=false;p.air=0;p.mud=false;p.kick=false;if(p.vy<-260){splash(p.x,sy,-p.vy,false);Snd.play('out',min(1,-p.vy/1100))}}
  }else{
    p.air+=h;p.vy=min(1500,p.vy+GRAV*(p.hold?1.9:1)*h);
    if(p.flow>3&&random()<h*30)puff(2,p.x-30,p.y+(random()-.5)*16,-40,20,3+random()*3,.6,'#ffd34d');
    if(p.y>sy+2&&p.vy>0){
      p.wet=true;const v=p.vy;splash(p.x,sy,v*(p.air<.36?.5:1),true);p.vin=v;
      if(p.air<.36){if(!p.hold)p.vy*=.5}
      else{Snd.play('in',min(1,v/1300));if(p.hold)judge(S.t-p.tp);else{p.wait=.13;p.vy*=.86}}
      p.air=0;
    }
  }
  p.x+=p.vx*h;p.y+=p.vy*h;
  /* the waterfall ahead */
  const n=S.r[p.ri+1],edge=r.x1;
  if(p.x+BODY>edge-10){
    const lip=n.level;
    if(p.y>lip+CLIMB+min(3,r.fail)*34){
      if(p.rush>0||S.mode==='title'||p.shield){if(p.shield&&p.rush<=0&&S.mode==='run'){p.shield=0;pop(L.lotus,p.x,p.y-50,'#ffc6d6',26);Snd.play('guard')}p.y=lip;p.vy=-560;p.wet=false;p.air=.3;burst(0,p.x,p.y,16,420)}
      else{p.x=edge-10-BODY;p.wash=.76+random()*.3;p.vx=-580;S.snag=2;r.fail++;p.vy=min(p.vy,0)*.3;p.flow=0;p.boost=0;p.hurt=.7;p.wait=0;V.shake=CALM?0:11;Snd.play('hit');burst(0,p.x,p.y,18,420);pop(L.ouch,p.x-40,p.y-46,'#ffd9c9',26)}
    }else if(p.y>lip-2){ /* close enough: wriggle up the last stretch */
      p.x=min(p.x,edge-6-BODY);p.vy=min(p.vy,-660);p.wet=false;p.air=max(p.air,.2);if(random()<h*60)puff(0,p.x+16,p.y+10,-150-random()*200,-60,3+random()*4,.5);
    }else if(p.x>=edge)crossed(n);
  }
  touch(r,h);follow(p.x,p.y);
  if(S.mode!=='run')return;
  S.stat.dist=max(S.stat.dist,floor(p.x/M));
  /* the net behind */
  if(S.netOn){
    if(S.snag>0)S.snag-=h;
    S.net=max(S.net+(296+22*min(p.ri,14)+max(0,p.ri-9)*9)*(S.snag>0?.5:1)*h,p.x-(p.ri>8?GAP*.9:GAP));
    const gap=p.x-S.net;
    if(gap<340){S.pulse-=h;if(S.pulse<=0){S.pulse=lerp(.42,.95,clamp(gap/340,0,1));Snd.play('beat')}}
    if(gap<34&&p.rush<=0){
      if(p.shield){p.shield=0;S.net-=620;p.boost=190;pop(L.lotus,p.x,p.y-50,'#ffc6d6',28);burst(3,p.x,p.y,18,300,'#ff9fba');Snd.play('guard')}
      else{S.over=true;S.overT=0;S.hint='';Snd.play('caught');Snd.fly=false}
    }
  }
}
function soar(h,r){
  const p=S.p;S.fly-=h;p.wet=false;p.air=1;p.inv=1;
  const off=p.y-S.flyY,rise=off>420;
  p.vx+=((rise?560:660)-p.vx)*(1-exp(-2*h));
  if(rise)p.vy+=(-1150-p.vy)*(1-exp(-3*h));
  else{p.vy+=(p.hold?2300:-2300)*h;p.vy*=exp(-2.7*h);if(off>250)p.vy-=(off-250)*22*h;if(off<-250)p.vy-=(off+250)*22*h}
  if(random()<h*36)puff(2,S.c.x[20],S.c.y[20],-60,30,3+random()*4,.9,'#ffe08a');
  p.x+=p.vx*h;p.y+=p.vy*h;touch(r,h);follow(p.x,p.y);S.stat.dist=max(S.stat.dist,floor(p.x/M));
  if(S.fly<=0){S.fly=0;Snd.fly=false;p.tp=S.t;S.netOn=true;S.net=p.x-1500;S.pal=S.palTo;S.palTo=0;S.palT=0;p.vy=min(p.vy,200)}
}
function follow(x,y){
  const c=S.c;c.x[0]=x;c.y[0]=y;
  for(let i=1;i<c.n;i++){let a=c.x[i]-c.x[i-1],b=c.y[i]-c.y[i-1];const d=hypot(a,b)||1;c.x[i]=c.x[i-1]+a/d*c.seg;c.y[i]=c.y[i-1]+b/d*c.seg}
}
function ending(h){
  const p=S.p;S.overT+=h;const sy=surfY(p.x)+70;
  p.vx*=exp(-4*h);p.vy=(sy-p.y)*3;p.x+=(p.vx-40)*h;p.y+=p.vy*h;S.net+=(p.x+46-S.net)*(1-exp(-7*h));follow(p.x,p.y+sin(S.t*22)*5);
  if(random()<h*24)puff(1,p.x-random()*70,p.y+(random()-.5)*30,0,-40,3+random()*4,.7);
  if(S.overT>1.25&&!S.done){S.done=true;UI.finish()}
}
function rescue(){ /* carry on after being caught */
  const p=S.p;S.over=false;S.done=false;S.cuts++;S.net=p.x-1250;S.netOn=true;p.inv=2.4;p.vx=420;p.vy=-760;p.wet=false;p.air=.3;p.y=min(p.y,reachAt(p.x).level-10);p.flow=2;p.boost=150;p.wash=0;p.wait=0;
  burst(2,p.x,p.y,20,360,'#ffe08a');
}
