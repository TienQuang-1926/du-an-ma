'use strict';
/* Screens, buttons, input and the main loop. */
const keys=new Set(),held=new Set();
const UI={state:'title',from:'title',tab:'ups',seen:{},banT:0,toastT:0,misT:0,overAt:0,busy:false,
  to(s){
    this.state=s;
    $('hud').hidden=s!=='run'&&s!=='pause';
    for(const[k,id]of[['title','sTitle'],['over','sOver'],['pause','sPause'],['shop','sShop']])$(id).hidden=s!==k;
    this.dirty=true;
  },
  words(){
    document.documentElement.lang=L===TEXT.vi?'vi':'en';
    for(const e of document.querySelectorAll('[data-t]'))e.textContent=L[e.dataset.t];
    $('tTip').textContent=TOUCH?L.startT:L.startK;$('pTip').textContent=L.tip+(TOUCH?'':' '+L.pauseTip);
    $('hPause').setAttribute('aria-label',L.paused);$('shBack').setAttribute('aria-label',L.back);
    this.toggles();this.best();if(this.state==='shop')this.shop();if(this.state==='over')this.result();
  },
  toggles(){
    for(const[c,k,n]of[['snd','snd',L.sound],['mus','mus',L.music]])for(const b of document.getElementsByClassName(c)){b.classList.toggle('off',!Save.d[k]);b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',!!Save.d[k])}
  },
  best(){const b=$('tBest');b.hidden=!Save.d.best;b.textContent=`${L.best}: ${Save.d.best} m, ${Save.d.falls}/9 ${L.falls.toLowerCase()}`},
  banner(a,b){const e=$('hBan');e.children[0].textContent=a;e.children[1].textContent=b||'';e.classList.add('show');this.banT=S.fly>0?3.4:2.1},
  toast(a,b){const e=$('hToast');e.textContent='';const m=document.createElement('em');m.textContent=a;e.append(m,b);e.classList.add('show');this.toastT=2.8},
  falls(){
    const e=$('hGates'),n=S.p.ri;
    e.innerHTML=[...Array(9)].map((_,i)=>`<svg viewBox="0 0 28 26" class="${i<n?'done':i===n?'next':''}"><use href="#gate"/></svg>`).join('');
  },
  hud(dt){
    const set=(id,v)=>{if(this.seen[id]!==v){this.seen[id]=v;$(id).textContent=v}};
    set('hDist',S.stat.dist);set('hGot',S.got);
    const p=S.p,f=p.flow;if(this.seen.f!==f){this.seen.f=f;$('hFlow').hidden=f<1;$('hFlow').children[0].textContent=f;$('hTimes').textContent=f>2?say(L.times,times()):''}
    const h=S.over?'':S.hint;if(this.seen.h!==h){this.seen.h=h;const e=$('hHint');e.hidden=!h;e.dataset.k=S.tut||0;if(h)e.children[1].textContent=h}
    const gap=(p.x-S.net)/M,show=S.netOn&&!S.over&&S.net<V.x-40&&gap<19;if(this.seen.n!==show){this.seen.n=show;$('hNet').hidden=!show}
    if(show)set('hNet',say(L.netAt,max(1,round(gap))));
    if(this.banT>0&&(this.banT-=dt)<=0)$('hBan').classList.remove('show');
    if(this.toastT>0&&(this.toastT-=dt)<=0)$('hToast').classList.remove('show');
    if((this.misT-=dt)<0){this.misT=.3;checkMissions()}
  },
  finish(){
    const d=S.stat.dist,s=Save.d;this.isNew=d>s.best&&s.best>0||this.isNew&&S.cuts>0;
    s.best=max(s.best,d);s.falls=max(s.falls,min(9,S.stat.falls));
    checkMissions();bank();Save.put();if(this.isNew)Site.cheer();
    this.overAt=performance.now();Site.play(false);this.result();this.to('over');
  },
  result(){
    $('oHead').textContent=S.stat.falls>=9?L.dragon:L.over;$('oDist').textContent=S.stat.dist;$('oNew').hidden=!this.isNew;
    $('oFalls').textContent=S.stat.falls>9?S.stat.falls:S.stat.falls+'/9';$('oGot').textContent='+'+S.got+(S.dbl?' ×2':'');$('oBest').textContent=Save.d.best+' m';
    $('oMis').innerHTML=missionRows();
    const c=$('oCut'),n=cutCost(),ad=!!Site.sdk&&S.cuts===0;c.hidden=!(ad||(S.cuts<2&&Save.d.pearls>=n&&S.stat.dist>40));
    c.textContent=ad?L.adCut:say(L.cutFor,n);$('oDbl').hidden=!Site.sdk||S.dbl||S.got<5;
  },
  shop(){
    const d=Save.d,body=$('shBody'),t=this.tab;$('shBank').lastElementChild.textContent=d.pearls;
    for(const b of $('shTabs').children)b.setAttribute('aria-selected',b.dataset.a===t);
    if(t==='ups')body.innerHTML='<div class="ups">'+UPS.map(u=>{
      const v=upLv(u.id),m=u.cost.length,[n,x]=L.up[u.id],tx=u.id==='lotus'?[x,L.lotus2,L.lotus3][min(v,2)]:x;
      return`<div class="up"><strong>${n}</strong><p>${tx}</p><div class="pips">${u.cost.map((_,i)=>`<i class="${i<v?'f':''}"></i>`).join('')}</div>${v>=m?`<button class="btn sel" disabled>${L.max}</button>`:`<button class="btn" data-a="buy" data-id="${u.id}" aria-label="${n}, ${u.cost[v]}" ${d.pearls<u.cost[v]?'disabled':''}><i class="pearl"></i>${u.cost[v]}</button>`}</div>`}).join('')+'</div>';
    else if(t==='skins'){
      body.innerHTML='<div class="skins">'+SKINS.map(k=>{
        const own=d.own.includes(k.id),on=d.skin===k.id;
        return`<div class="skin ${on?'sel':''}"><canvas data-k="${k.id}"></canvas><strong>${L.skin[k.id]}</strong>${on?`<button class="btn sel" disabled>${L.used}</button>`:own?`<button class="btn" data-a="wear" data-id="${k.id}">${L.use}</button>`:k.cost<0?`<button class="btn" disabled>${L.lockDragon}</button>`:`<button class="btn" data-a="wear" data-id="${k.id}" aria-label="${L.skin[k.id]}, ${k.cost}" ${d.pearls<k.cost?'disabled':''}><i class="pearl"></i>${k.cost}</button>`}</div>`}).join('')+'</div>';
      for(const c of body.querySelectorAll('canvas'))portrait(c,SKINS.find(k=>k.id===c.dataset.k));
    }else body.innerHTML=`<ul class="mis">${missionRows()}</ul>`;
  }
};
const cutCost=()=>40*3**S.cuts;

/* A carp and the dragon it can become, for the skin cards. */
function portrait(c,k){
  const w=c.clientWidth||160,h=c.clientHeight||126,q=min(3,window.devicePixelRatio||1)*1.2;c.width=w*q;c.height=h*q;const keep=g;g=c.getContext('2d');
  const one=(n,evo,x,y,z,bend)=>{g.setTransform(q*z,0,0,q*z,q*x,q*y);const ch={x:new Float32Array(56),y:new Float32Array(56),n,seg:7.7};for(let i=0;i<n;i++){ch.x[i]=-i*7.7;ch.y[i]=sin(i*.33+bend)*(n>20?15:4)}drawFish(ch,k,{evo,t:1.32,wet:n>20,hold:false,vy:0})};
  one(40,9,w*.8,h*.24,min(.36,w/500),2.6);one(14,1.2,w*.66,h*.72,min(.62,w/250),.5);g=keep;
}

/* ---------- missions and pearls ---------- */
const bankOf=()=>S.bank||(S.bank={got:0,lantern:0,boats:0});
const worth=m=>{if(m.sum)return(Save.d.c[m.k]||0)+(S&&S.mode==='run'?S.stat[m.k]-bankOf()[m.k]:0);return S&&S.mode==='run'?S.stat[m.k]:0};
const openMissions=()=>MISSIONS.map((m,i)=>({m,i,tier:Save.d.m[m.k]||0})).filter(o=>o.tier<o.m.n.length).sort((a,b)=>a.tier-b.tier||a.i-b.i).slice(0,3);
const missionText=(m,n)=>m.k==='falls'&&n===1?L.mis.falls1:say(L.mis[m.k],n);
function checkMissions(){
  for(let z=0;z<4;z++){
    const o=openMissions().find(o=>worth(o.m)>=o.m.n[o.tier]);if(!o)return;
    const r=reward(o.tier);Save.d.m[o.m.k]=o.tier+1;Save.d.pearls+=r;Save.put();
    UI.toast(L.misDone+' +'+r,missionText(o.m,o.m.n[o.tier]));Snd.play('buy');
  }
}
function missionRows(){
  const a=openMissions();if(!a.length)return`<li>${L.allDone}</li>`;
  return a.map(o=>{const n=o.m.n[o.tier],v=min(n,worth(o.m));return`<li><span>${missionText(o.m,n)}<em><i class="pearl"></i>${reward(o.tier)}</em></span><div class="bar"><i style="width:${v/n*100}%"></i></div></li>`}).join('');
}
function bank(){
  const b=bankOf(),d=Save.d;d.pearls+=S.got-b.got;b.got=S.got;
  for(const k of['lantern','boats']){d.c[k]=(d.c[k]||0)+S.stat[k]-b[k];b[k]=S.stat[k]}
  if(S.stat.falls>=9&&!S.crowned){S.crowned=true;d.dragons++;if(!d.own.includes('den'))d.own.push('den')}
}

/* ---------- moving between screens ---------- */
function startRun(){
  if(UI.busy)return;Snd.unlock();if(document.activeElement)document.activeElement.blur();
  const go=()=>{
    UI.busy=false;UI.isNew=false;Save.d.runs++;newRun('run');trail.length=0;camera(0,true);UI.seen={};UI.banT=UI.toastT=.01;UI.falls();UI.to('run');
    held.clear();keys.clear();IN.hold=false;Snd.mood=0;Snd.fly=false;Site.play(true);
  };
  /* On CrazyGames: a short ad between runs, never in the first three and at most every three minutes. */
  if(Site.sdk&&Save.d.runs>=3&&performance.now()-Site.lastAd>18e4){UI.busy=true;Site.play(false);Site.ad('midgame',go)}else go();
}
function goHome(){if(S.mode==='run'&&UI.state==='pause'){bank();const s=Save.d;s.best=max(s.best,S.stat.dist);s.falls=max(s.falls,min(9,S.stat.falls));Save.put()}
  Site.play(false);newRun('title');trail.length=0;camera(0,true);Snd.mood=0;Snd.fly=false;UI.best();UI.to('title')}
function pause(auto){if(UI.state!=='run'||S.over)return;IN.hold=false;held.clear();keys.clear();if(!auto)Site.play(false);UI.to('pause')}
function resume(){Snd.unlock();S.slow=.15;S.slowT=.45;UI.to('run');if(document.activeElement)document.activeElement.blur();Site.play(true)}
function openShop(tab){if(UI.state!=='shop')UI.from=UI.state;UI.tab=tab;UI.to('shop');UI.shop();$('shBody').scrollTop=0}
const ACT={
  play:startRun,again:()=>{bank();const s=Save.d;s.best=max(s.best,S.stat.dist);Save.put();startRun()},home:goHome,pause:()=>pause(),resume,
  ups:()=>openShop('ups'),skins:()=>openShop('skins'),mis:()=>openShop('mis'),
  back(){UI.to(UI.from);if(UI.from==='over')UI.result()},
  snd(){Save.d.snd=+!Save.d.snd;Save.put();Snd.apply();UI.toggles()},
  mus(){Save.d.mus=+!Save.d.mus;Save.put();Snd.apply();UI.toggles()},
  lang(){L=L===TEXT.vi?TEXT.en:TEXT.vi;Save.d.lang=L===TEXT.vi?'vi':'en';Save.put();UI.words()},
  buy(b){const u=UPS.find(u=>u.id===b.dataset.id),v=upLv(u.id),c=u.cost[v];if(c===undefined||Save.d.pearls<c)return;Save.d.pearls-=c;Save.d.up[u.id]=v+1;Save.put();Snd.play('buy');UI.shop()},
  wear(b){const k=SKINS.find(k=>k.id===b.dataset.id),d=Save.d;if(!d.own.includes(k.id)){if(k.cost<0||d.pearls<k.cost)return;d.pearls-=k.cost;d.own.push(k.id);Snd.play('buy')}d.skin=k.id;Save.put();UI.shop()},
  cut(){
    const back=()=>{rescue();trail.length=0;UI.to('run');held.clear();IN.hold=false;S.slow=.2;S.slowT=.5;Site.play(true)};
    if(Site.sdk&&S.cuts===0){UI.busy=true;Site.ad('rewarded',ok=>{UI.busy=false;if(ok)back();else{S.cuts=1;UI.result()}});return}
    const n=cutCost();if(Save.d.pearls<n)return;Save.d.pearls-=n;Save.put();back();
  },
  dbl(){UI.busy=true;Site.ad('rewarded',ok=>{UI.busy=false;if(ok){S.dbl=true;Save.d.pearls+=S.got;Save.put();Snd.play('buy')}else $('oDbl').hidden=true;UI.result();if(!ok)$('oDbl').hidden=true})}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||b.disabled||UI.busy)return;Snd.unlock();if(b.dataset.a!=='buy')Snd.play('ui');ACT[b.dataset.a](b);
});

/* ---------- one button: hold or let go ---------- */
const grip=()=>{IN.hold=UI.state==='run'&&(held.size>0||keys.size>0)};
$('game').addEventListener('pointerdown',e=>{
  Snd.unlock();if(e.target.closest('button,a,.panel,claude-share')||e.button>0)return;e.preventDefault();
  if(UI.state==='title')startRun();else if(UI.state==='run'){held.add(e.pointerId);grip()}
});
const lift=e=>{held.delete(e.pointerId);grip()};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
addEventListener('touchend',()=>Snd.unlock(),{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
const HOLD=new Set(['Space','ArrowDown','ArrowUp','Enter']);
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const on=document.activeElement,btn=on&&on.tagName==='BUTTON';
  const ch=(e.key||'').toLowerCase();
  if(ch==='p'){if(UI.state==='run')pause();else if(UI.state==='pause')resume();return}
  if(ch==='m'){const v=+!(Save.d.snd||Save.d.mus);Save.d.snd=Save.d.mus=v;Save.put();Snd.apply();UI.toggles();return}
  if(!HOLD.has(e.code))return;
  if(UI.state==='run'){e.preventDefault();if(!e.repeat){Snd.unlock();keys.add(e.code);grip()}return}
  if(btn||e.repeat||e.code.startsWith('Arrow'))return;e.preventDefault();
  if(UI.state==='title')startRun();else if(UI.state==='pause')resume();else if(UI.state==='over'&&performance.now()-UI.overAt>650)startRun();
});
addEventListener('keyup',e=>{keys.delete(e.code);grip()});
addEventListener('blur',()=>{held.clear();keys.clear();grip();pause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
addEventListener('resize',()=>{resize();if(S)camera(0,true);UI.dirty=true;if(UI.state==='shop')UI.shop()});

/* ---------- loop ---------- */
let last=0,slowSum=0,slowN=0;
function advance(dt){
  if(S.slowT>0)S.slowT-=dt;S.slow+=((S.slowT>0?.3:1)-S.slow)*(1-exp(-11*dt));
  const d=dt*S.slow,n=max(1,ceil(d*120));for(let i=0;i<n;i++)step(d/n);
  effects(d);camera(d);
}
function frame(now){
  requestAnimationFrame(frame);const raw=(now-last)/1000;last=now;if(!(raw>0))return;const dt=min(raw,.05);
  if(UI.state!=='pause'&&!UI.busy){advance(dt);if(UI.state==='run')UI.hud(dt);paint();Snd.tick()}else if(UI.dirty)paint();
  UI.dirty=false;
  /* On a slow phone, draw fewer pixels instead of fewer frames. */
  if(UI.state==='run'&&raw<.25){slowSum+=raw;if(++slowN>=100){if(slowSum/slowN>1/43&&V.dpr>1){V.cap=max(1,V.dpr-.35);resize()}slowSum=slowN=0}}
}
(async()=>{
  resize();sprites();Site.ask(s=>s.game.loadingStart());
  const face=document.fonts?Promise.all([document.fonts.load('20px Dela','Aắ'),document.fonts.load('800 16px BVP','Aắ')]).catch(()=>{}):0;
  await Promise.all([Site.init(),Promise.race([face,new Promise(r=>setTimeout(r,2500))])]);
  Site.ask(s=>s.game.loadingStart());Save.load();
  const code=Save.d.lang||(Site.locale()||navigator.language||'en').slice(0,2);L=code==='vi'?TEXT.vi:TEXT.en;
  newRun('title');camera(0,true);UI.words();UI.to('title');Snd.apply();Site.ask(s=>s.game.loadingStop());
  requestAnimationFrame(t=>{last=t;frame(t+1)});
})();
