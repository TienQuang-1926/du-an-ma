'use strict';
/* All sound is made here: plucked strings for the music, shaped noise for the water. */
const Snd=(()=>{
  let ac=null,out,sfx,mus,noise,strings=new Map(),beat=0,next=0,run=0,runT=0,hushed=false,mood=0,fly=false;
  const SP=.265,SC=[0,2,5,7,9];
  const note=(d,base=261.63)=>base*2**((SC[((d%5)+5)%5]+12*floor(d/5))/12);
  const TUNE=['5.43.45.','6.54.34.','3.45.654','3..23...','5.67.65.','8.76.56.','5.43.234','5..35...',
              '33.5.43.','2.34.32.','44.6.54.','5...3456','7.65.45.','6.54.34.','3.21.23.','0..35...'];
  const ROOT=[0,2,5,0,5,7,-3,0,0,-3,5,7,5,2,-3,0];

  function boot(){
    const K=window.AudioContext||window.webkitAudioContext;
    if(ac||!K)return;
    try{ac=new K()}catch(e){ac=null;return}
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.16;
    out=ac.createGain();out.connect(comp);comp.connect(ac.destination);
    sfx=ac.createGain();sfx.connect(out);
    mus=ac.createGain();mus.connect(out);
    const n=ac.sampleRate|0;noise=ac.createBuffer(1,n,n);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=random()*2-1;
    apply();
  }
  /* Browsers start audio only from a tap or key, and iOS can suspend it again later. */
  function unlock(){boot();if(ac&&ac.state!=='running')ac.resume().catch(()=>{})}
  function apply(){
    if(!ac)return;const t=ac.currentTime,off=hushed||Site.mute;
    out.gain.setTargetAtTime(off?0:.9,t,.02);
    sfx.gain.setTargetAtTime(Save.d.snd?.85:0,t,.02);
    mus.gain.setTargetAtTime(Save.d.mus?.42:0,t,.05);
  }
  function string(f){
    const key=round(12*Math.log2(f/55));let b=strings.get(key);if(b)return b;
    const sr=ac.sampleRate,hz=55*2**(key/12),N=max(2,round(sr/hz-.5)),n=floor(sr*(hz>500?1.3:1.9));
    const buf=ac.createBuffer(1,n,sr),d=buf.getChannelData(0),ring=new Float32Array(N);
    let q=0;for(let i=0;i<N;i++){q=q*.42+(random()*2-1)*.58;ring[i]=q}
    let k=0;const damp=hz>500?.9965:.998;
    for(let i=0;i<n;i++){const j=k+1===N?0:k+1,a=ring[k];d[i]=a;ring[k]=(a+ring[j])*.5*damp;k=j}
    const tail=floor(n*.12);for(let i=0;i<tail;i++)d[n-1-i]*=i/tail;
    b={buf,rate:hz*(N+.5)/sr};strings.set(key,b);return b;
  }
  function pluck(f,t,v,to=mus,bend=true){
    const b=string(f),s=ac.createBufferSource(),g=ac.createGain();s.buffer=b.buf;
    if(bend){s.playbackRate.setValueAtTime(b.rate*.972,t);s.playbackRate.linearRampToValueAtTime(b.rate,t+.055)}else s.playbackRate.value=b.rate;
    g.gain.value=v;s.connect(g);g.connect(to);s.start(t);
  }
  function tone(f0,f1,dur,v,type='sine',t=ac.currentTime,to=sfx){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(max(20,f1),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(to);o.start(t);o.stop(t+dur+.02);
  }
  function hiss(dur,f0,f1,q,v,type='bandpass',t=ac.currentTime,to=sfx){
    const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;
    b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(max(40,f1),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(b);b.connect(g);g.connect(to);s.start(t,random()*.5);s.stop(t+dur+.03);
  }
  function gong(v){for(const [r,a,d] of [[1,1,2.6],[1.48,.5,2],[2.02,.42,1.6],[2.74,.28,1.1],[3.6,.16,.8]])tone(98*r,97*r,d,v*a*.4)}

  const FX={
    in:v=>{hiss(.34+v*.2,1500,320,.8,.16+v*.3);tone(210,70,.16,.1+v*.16)},
    out:v=>hiss(.24+v*.12,700,2600,.9,.08+v*.14),
    flop:()=>{hiss(.4,900,240,.6,.5);tone(120,55,.2,.4,'triangle')},
    pearl:()=>{const t=ac.currentTime;run=t-runT<.7?min(run+1,14):0;runT=t;pluck(note(5+run),t,.5,sfx,false);tone(note(10+run),note(10+run),.12,.09)},
    big:()=>{const t=ac.currentTime;[5,7,9,12].forEach((d,i)=>pluck(note(d),t+i*.05,.5,sfx,false))},
    perfect:n=>{const t=ac.currentTime;pluck(note(4+n),t,.6,sfx);pluck(note(7+n),t+.07,.55,sfx)},
    deep:()=>tone(130,330,.2,.16,'triangle'),
    lantern:()=>{tone(320,820,.18,.2,'triangle');pluck(note(9),ac.currentTime,.5,sfx)},
    hit:()=>{tone(170,48,.28,.6,'triangle');hiss(.18,500,160,.7,.4)},
    smash:()=>{hiss(.22,1800,300,.7,.45);tone(240,70,.2,.35,'square')},
    guard:()=>{const t=ac.currentTime;[9,7,5].forEach((d,i)=>pluck(note(d),t+i*.06,.5,sfx))},
    rush:()=>{hiss(1,260,70,.5,.6,'lowpass');tone(80,300,.5,.24,'sawtooth')},
    fall:n=>{gong(.9);const t=ac.currentTime;[0,2,3,5,7].forEach((d,i)=>pluck(note(d+3+n%3),t+.05+i*.085,.55,sfx))},
    dragon:()=>{gong(1.2);const t=ac.currentTime;[0,2,3,5,7,8,10,12].forEach((d,i)=>pluck(note(d+2),t+.1+i*.1,.6,sfx));hiss(1.6,120,60,.4,.6,'lowpass')},
    beat:()=>{tone(66,44,.16,.5);tone(60,40,.16,.35,'sine',ac.currentTime+.17)},
    caught:()=>{const t=ac.currentTime;[7,5,4,2,0].forEach((d,i)=>pluck(note(d),t+i*.13,.6,sfx));hiss(.5,700,200,.7,.4)},
    ui:()=>tone(520,700,.06,.12,'triangle'),
    buy:()=>{const t=ac.currentTime;[5,8,10].forEach((d,i)=>pluck(note(d),t+i*.07,.6,sfx,false))}
  };
  function play(k,v=0){if(!ac||ac.state!=='running'||!Save.d.snd||hushed||Site.mute)return;try{FX[k](v)}catch(e){}}

  function schedule(t){
    const bar=beat>>3,b=beat&7,c=TUNE[bar][b],root=130.81*2**(ROOT[bar]/12);
    if(c!=='.'){pluck(note(+c),t,b?.42:.52);if(fly)pluck(note(+c+5),t+.03,.2)}
    if(b===0)pluck(root,t,.62,mus,false);
    if(b===4)pluck(root*1.5,t,.32,mus,false);
    if(b===2||b===6)pluck(root*2,t,.2,mus,false);
    if(mood>0&&(b===0||b===3||b===6))tone(b?920:760,b?860:700,.05,b?.09:.14,'triangle',t,mus);
    if(mood>2&&b%2)hiss(.05,6500,5200,1.2,.06,'bandpass',t,mus);
    if(mood>4&&(b===0||b===5))tone(120,52,.17,.42,'sine',t,mus);
    if(b===0){for(const m of [1,1.5]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=root*m;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05,t+.5);g.gain.linearRampToValueAtTime(.0001,t+SP*8+.35);o.connect(g);g.connect(mus);o.start(t);o.stop(t+SP*8+.4)}}
  }
  function tick(){
    if(!ac||ac.state!=='running'||!Save.d.mus||hushed||Site.mute)return;
    const now=ac.currentTime;if(next<now-.25)next=now+.06;
    while(next<now+.2){schedule(next);next+=SP;beat=(beat+1)%128}
  }
  return{unlock,apply,play,tick,hush(v){hushed=v;apply()},set mood(v){mood=v},set fly(v){fly=v}};
})();
window.Snd=Snd;
