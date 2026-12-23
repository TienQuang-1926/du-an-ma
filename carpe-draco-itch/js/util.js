'use strict';
/* Carpe Draco: helpers, text, colours, saving, and the optional CrazyGames link. */
const {min,max,abs,sin,cos,floor,ceil,round,hypot,atan2,exp,sqrt,PI,random}=Math,TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const hash=n=>{n=Math.imul((n|0)^0x9E3779B9,0x85EBCA6B);n^=n>>>13;n=Math.imul(n,0xC2B2AE35);return((n^n>>>16)>>>0)/4294967296};
const makeRng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const $=id=>document.getElementById(id);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOUCH=matchMedia('(pointer:coarse)').matches;

/* ---------- text ---------- */
const TEXT={
en:{
  goal:'Leap nine waterfalls to turn a carp into a dragon.',
  play:'Play',startT:'Tap anywhere to start',startK:'Click anywhere or press Space',
  best:'Best',shop:'Upgrades',skins:'Skins',missions:'Missions',back:'Back',
  sound:'Sound',music:'Music',lang:'Tiếng Việt',
  paused:'Paused',resume:'Resume',restart:'Restart',home:'Main screen',tip:'Hold to dive, let go to leap.',pauseTip:'P pauses, M mutes.',
  over:'Caught in the net',again:'Swim again',newBest:'New best!',
  distance:'Distance',falls:'Falls',pearls:'Pearls',
  cut:'Cut the net',cutFor:'Keep swimming for {n} pearls',adCut:'Watch an ad to keep swimming',adDbl:'Watch an ad to double your pearls',
  holdT:'Touch and hold to dive',holdK:'Hold Space or the mouse button to dive',
  rel:'Let go to leap',land:'Press again just as you land',fall:'Leap over the waterfall!',retry:'Dive deep, then let go',net:'Stay ahead of the net!',
  perfect:'Perfect',good:'Good',flop:'Belly flop',deep:'Deep dive',ouch:'Ouch!',lotus:'Saved by the lotus',rush:'Thunder rush!',over1:'Boat hop',
  fallN:'Fall {n} of 9',fallX:'Fall {n}',dragon:'You are a dragon!',fly:'Fly! Grab every pearl',netAt:'Net {n} m behind',
  evo:['','Your whiskers grow','Your tail flows','Your scales turn gold','Your crest rises','Your body stretches','Antlers bud','Claws appear','Antlers in full','Dragon!'],
  up:{tail:['Strong tail','Leap higher'],fins:['Quick fins','Swim faster'],barb:['Pearl sense','Pull in pearls from further away'],lotus:['Lotus guard','Start with a lotus that takes one hit']},
  lotus2:'A new lotus every 3 falls',lotus3:'A new lotus every 2 falls',
  max:'Max',use:'Choose',used:'Chosen',lockDragon:'Become a dragon to unlock',
  skin:{son:'Vermilion',dongho:'Folk print',cham:'Indigo',muc:'Ink',vang:'Gold leaf',ngoc:'Jade',den:'Lantern'},
  mis:{falls:'Clear {n} falls in one run',falls1:'Clear your first fall',perfect:'Make {n} perfect dives in one run',pearls:'Collect {n} pearls in one run',dist:'Swim {n} m in one run',lantern:'Bounce off {n} lanterns',boats:'Leap over {n} boats',flow:'Build a streak of {n}'},
  misDone:'Mission done',allDone:'Every mission is done. The river is yours.',streak:'Streak',times:'pearls ×{n}',bestFlag:'Best',load:'Loading'
},
vi:{
  goal:'Vượt chín thác nước để cá chép hóa rồng.',
  play:'Chơi',startT:'Chạm vào đâu cũng được để bắt đầu',startK:'Bấm vào đâu cũng được, hoặc nhấn Space',
  best:'Kỷ lục',shop:'Nâng cấp',skins:'Chọn cá',missions:'Nhiệm vụ',back:'Quay lại',
  sound:'Âm thanh',music:'Nhạc',lang:'English',
  paused:'Tạm dừng',resume:'Chơi tiếp',restart:'Chơi lại từ đầu',home:'Màn hình chính',tip:'Giữ để lặn, thả để phóng lên.',pauseTip:'P để tạm dừng, M để tắt tiếng.',
  over:'Mắc lưới rồi',again:'Chơi lại',newBest:'Kỷ lục mới!',
  distance:'Quãng đường',falls:'Thác đã vượt',pearls:'Ngọc trai',
  cut:'Cắt lưới',cutFor:'Bơi tiếp với {n} ngọc trai',adCut:'Xem quảng cáo để bơi tiếp',adDbl:'Xem quảng cáo để nhân đôi ngọc trai',
  holdT:'Chạm và giữ để lặn',holdK:'Giữ phím Space hoặc chuột để lặn',
  rel:'Thả tay để phóng lên',land:'Nhấn lại đúng lúc chạm nước',fall:'Phóng qua thác nước!',retry:'Lặn thật sâu rồi thả tay',net:'Bơi nhanh kẻo mắc lưới!',
  perfect:'Tuyệt',good:'Được',flop:'Đập bụng',deep:'Lặn sâu',ouch:'Ối!',lotus:'Hoa sen cứu bạn',rush:'Sấm sét!',over1:'Vượt thuyền',
  fallN:'Thác {n}/9',fallX:'Thác {n}',dragon:'Bạn đã hóa rồng!',fly:'Bay đi! Nhặt hết ngọc',netAt:'Lưới cách {n} m',
  evo:['','Râu dài ra','Đuôi uốn lượn','Vảy ánh vàng','Mọc bờm','Thân dài hơn','Nhú sừng','Mọc vuốt','Sừng trọn vẹn','Hóa rồng!'],
  up:{tail:['Đuôi khỏe','Phóng cao hơn'],fins:['Vây nhanh','Bơi nhanh hơn'],barb:['Râu hút ngọc','Hút ngọc trai từ xa hơn'],lotus:['Sen hộ thân','Bắt đầu với một đóa sen đỡ một cú va']},
  lotus2:'Cứ 3 thác có thêm một đóa sen',lotus3:'Cứ 2 thác có thêm một đóa sen',
  max:'Tối đa',use:'Chọn',used:'Đang chọn',lockDragon:'Hóa rồng để mở khóa',
  skin:{son:'Đỏ son',dongho:'Tranh Đông Hồ',cham:'Cá chàm',muc:'Mực tàu',vang:'Thếp vàng',ngoc:'Cá ngọc',den:'Đèn lồng'},
  mis:{falls:'Vượt {n} thác trong một lượt',falls1:'Vượt thác đầu tiên',perfect:'Lặn chuẩn {n} lần trong một lượt',pearls:'Nhặt {n} ngọc trai trong một lượt',dist:'Bơi {n} m trong một lượt',lantern:'Nảy trên {n} chiếc đèn lồng',boats:'Phóng qua {n} chiếc thuyền',flow:'Đạt chuỗi {n} lần lặn chuẩn'},
  misDone:'Xong nhiệm vụ',allDone:'Bạn đã xong mọi nhiệm vụ. Dòng sông là của bạn.',streak:'Chuỗi',times:'ngọc trai ×{n}',bestFlag:'Kỷ lục',load:'Đang tải'
}};
let L=TEXT.en;
const say=(s,n)=>s.replace('{n}',n);

/* ---------- colours, one set per stretch of river ---------- */
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const css=(c,a)=>a===undefined?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const PALS=[
 /* dawn */    {skyT:'#f08c78',skyB:'#ffe2b8',sun:'#fff6d8',far:'#f0ab93',mid:'#d57f77',near:'#93485a',watT:'#57bdb0',watB:'#0b4556',bed:'#5d3342',rock:'#86505a',leaf:'#4b8a63',fx:0},
 /* morning */ {skyT:'#6cc6e0',skyB:'#f4f3da',sun:'#ffffff',far:'#a9d6d3',mid:'#6fb0ad',near:'#3f7f78',watT:'#35b1b6',watB:'#083f5a',bed:'#6c5440',rock:'#8a6f55',leaf:'#5c9a4c',fx:0},
 /* noon */    {skyT:'#2f9fdc',skyB:'#cdeefa',sun:'#fffbe0',far:'#8fcbd8',mid:'#5aa88c',near:'#2f7554',watT:'#22a6cf',watB:'#063a66',bed:'#7a5f3f',rock:'#94784f',leaf:'#6aa63e',fx:0},
 /* monsoon */ {skyT:'#5b7482',skyB:'#c3cfcd',sun:'#e8eeea',far:'#9aabae',mid:'#6f848a',near:'#43585f',watT:'#4d8b93',watB:'#112f3b',bed:'#474441',rock:'#66625b',leaf:'#547f5e',fx:1},
 /* gold */    {skyT:'#ee7a3f',skyB:'#ffdc8a',sun:'#fff4c4',far:'#f0a468',mid:'#c9634b',near:'#7c3140',watT:'#e58f55',watB:'#5e2238',bed:'#46202c',rock:'#73393d',leaf:'#8a7a3a',fx:0},
 /* dusk */    {skyT:'#8d2f55',skyB:'#ff9d80',sun:'#ffe3c0',far:'#d0687a',mid:'#97405f',near:'#562544',watT:'#c25d70',watB:'#331333',bed:'#2f1429',rock:'#5a2c42',leaf:'#6b5a4a',fx:0},
 /* lanterns */{skyT:'#122447',skyB:'#4a7a9a',sun:'#fff3cf',far:'#36608a',mid:'#224470',near:'#142c4e',watT:'#2c6d92',watB:'#07132a',bed:'#141c30',rock:'#2c3a55',leaf:'#2f6a5c',fx:2},
 /* mist */    {skyT:'#0e3a40',skyB:'#9fd0bd',sun:'#f2ffe9',far:'#6aa79c',mid:'#3a7a76',near:'#1c4f52',watT:'#4aa396',watB:'#06262d',bed:'#12302f',rock:'#33564f',leaf:'#4f9a6d',fx:2},
 /* storm */   {skyT:'#1c1f35',skyB:'#7b83a0',sun:'#dfe6ff',far:'#5b6383',mid:'#3d4564',near:'#242a45',watT:'#50638c',watB:'#0a0f22',bed:'#1a1c2c',rock:'#3d425c',leaf:'#4a6a66',fx:3},
 /* heaven */  {skyT:'#ff9a5c',skyB:'#fff0c2',sun:'#ffffff',far:'#ffc894',mid:'#f79c7c',near:'#c75a5c',watT:'#ffb27a',watB:'#8a2f4a',bed:'#6a2438',rock:'#a04a50',leaf:'#b08a3e',fx:0}
].map(p=>{const o={};for(const k in p)o[k]=k==='fx'?p[k]:rgb(p[k]);return o});

/* ---------- carp, upgrades, missions ---------- */
const SKINS=[
 {id:'son',cost:0,body:'#fff3df',belly:'#ffcfa6',patch:'#e03420',fin:'#ff8457',line:'#4e0f1a',d:{body:'#e23a22',belly:'#ffd98a',mane:'#ffb32e',line:'#4e0f1a',horn:'#fff0cf'}},
 {id:'dongho',cost:200,body:'#f8e5b8',belly:'#ee9a63',patch:'#2b6f8e',fin:'#dd5531',line:'#2c1810',d:{body:'#2f7896',belly:'#f8e5b8',mane:'#e35a33',line:'#1e1412',horn:'#f8e5b8'}},
 {id:'cham',cost:450,body:'#a9cde0',belly:'#ffa56b',patch:'#25548a',fin:'#ff7f50',line:'#0f2340',d:{body:'#2c62a3',belly:'#cfe6ef',mane:'#ff8a56',line:'#0f2340',horn:'#eaf6ff'}},
 {id:'muc',cost:800,body:'#33323d',belly:'#6b6977',patch:'#f5f0e4',fin:'#8a8796',line:'#0c0b12',d:{body:'#2c2b36',belly:'#e9e3d3',mane:'#e23a22',line:'#0c0b12',horn:'#f5f0e4'}},
 {id:'vang',cost:1400,body:'#ffd964',belly:'#fff2ba',patch:'#f0941c',fin:'#ffb52e',line:'#662f08',d:{body:'#f7b52c',belly:'#fff2ba',mane:'#e24a1f',line:'#662f08',horn:'#fffbe8'}},
 {id:'ngoc',cost:2200,body:'#c9f4de',belly:'#f6fff2',patch:'#1f9f86',fin:'#66d6b4',line:'#0b4542',d:{body:'#26ac8f',belly:'#e6ffe9',mane:'#ffd36a',line:'#0b4542',horn:'#f6fff2'}},
 {id:'den',cost:-1,body:'#ff6a80',belly:'#ffd9b8',patch:'#ffe88a',fin:'#ffa7b4',line:'#470c2a',d:{body:'#f04a68',belly:'#ffe88a',mane:'#7fe0d2',line:'#470c2a',horn:'#fff6d8'}}
];
const UPS=[
 {id:'tail',cost:[40,110,250,480,850]},
 {id:'fins',cost:[40,110,250,480,850]},
 {id:'barb',cost:[30,80,190,380,700]},
 {id:'lotus',cost:[150,500,1200]}
];
const MISSIONS=[
 {k:'falls',n:[1,2,3,4,5,6,7,8,9]},
 {k:'perfect',n:[3,6,10,16,24,36]},
 {k:'pearls',n:[25,70,150,300,500,800]},
 {k:'lantern',n:[3,10,25,60],sum:1},
 {k:'dist',n:[150,350,600,900,1300,1800]},
 {k:'flow',n:[3,5,7,9]},
 {k:'boats',n:[2,8,20,50],sum:1}
];
const reward=tier=>15+tier*20;

/* ---------- CrazyGames, only when its script is on the page ---------- */
const Site={sdk:null,mute:false,playing:false,lastAd:0,
  async init(){
    const s=window.CrazyGames&&window.CrazyGames.SDK;
    if(!s)return;
    try{
      await Promise.race([s.init(),new Promise((_,no)=>setTimeout(()=>no(new Error('late')),8000))]);
      if(s.environment!=='crazygames'&&s.environment!=='local')return;
      this.sdk=s;
      const seen=v=>{this.mute=!!(v&&v.muteAudio);if(window.Snd)Snd.apply()};
      this.ask(x=>{seen(x.game.settings);x.game.addSettingsChangeListener(seen)});
    }catch(e){}
  },
  ask(f){if(!this.sdk)return;try{return f(this.sdk)}catch(e){}},
  play(on){if(on===this.playing)return;this.playing=on;this.ask(s=>on?s.game.gameplayStart():s.game.gameplayStop())},
  cheer(){this.ask(s=>s.game.happytime())},
  locale(){return this.ask(s=>s.user.systemInfo.locale)||''},
  /* Calls done(true) if the ad was watched, done(false) if none could be shown. */
  ad(kind,done){
    if(!this.sdk)return done(false);
    let once=false;const end=ok=>{if(once)return;once=true;Snd.hush(false);this.lastAd=performance.now();done(ok)};
    try{this.sdk.ad.requestAd(kind,{adStarted:()=>Snd.hush(true),adFinished:()=>end(true),adError:()=>end(false)})}catch(e){end(false)}
  }
};

/* ---------- saving ---------- */
const KEY='carpe-draco-1';
const Save={d:{best:0,falls:0,pearls:0,up:{},own:['son'],skin:'son',m:{},c:{},runs:0,dragons:0,tut:0,snd:1,mus:1,lang:''},
  load(){
    let s=null;
    try{s=Site.sdk&&Site.sdk.data.getItem(KEY)}catch(e){}
    if(!s)try{s=localStorage.getItem(KEY)}catch(e){}
    if(s)try{const o=JSON.parse(s);if(o&&typeof o==='object')Object.assign(this.d,o)}catch(e){}
    if(!SKINS.some(k=>k.id===this.d.skin))this.d.skin='son';
  },
  put(){
    const s=JSON.stringify(this.d);
    try{if(Site.sdk){Site.sdk.data.setItem(KEY,s);return}}catch(e){}
    try{localStorage.setItem(KEY,s)}catch(e){}
  }
};
const upLv=id=>Save.d.up[id]||0;
const skinNow=()=>SKINS.find(k=>k.id===Save.d.skin)||SKINS[0];
