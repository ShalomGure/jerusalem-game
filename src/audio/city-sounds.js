// Sounds of the city (WebAudio, made on the fly).
import {CITY,plDist} from '../world/city/core.js';
import {SH,ST,shK} from '../world/city/streets.js';

/* ----- sounds of the city (WebAudio, made on the fly) ----- */
const SND={on:false};
CITY.toggleSound=(AC)=>{SND.on=!SND.on;if(!SND.on){if(SND.g)SND.g.gain.setTargetAtTime(0,AC.currentTime,.3);return false}
  if(!SND.g){const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6+(Math.random()*2-1)*.05}
    const s=AC.createBufferSource();s.buffer=b;s.loop=true;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=520;bp.Q.value=.7;const g=AC.createGain();g.gain.value=0;
    const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.23;lg.gain.value=120;lfo.connect(lg);lg.connect(bp.frequency);lfo.start();
    s.connect(bp);bp.connect(g);g.connect(AC.destination);s.start();SND.g=g;SND.ac=AC;SND.next=0;SND.dove=0}return true};
function ping(AC,f,v,d){const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05)}
function coo(AC,v){const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(430,t);o.frequency.linearRampToValueAtTime(360,t+.55);g.gain.setValueAtTime(0,t);
  for(let k=0;k<3;k++){g.gain.linearRampToValueAtTime(v,t+k*.22+.06);g.gain.linearRampToValueAtTime(v*.2,t+k*.22+.18)}g.gain.linearRampToValueAtTime(0,t+.75);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.8)}
function soundTick(t,P,night,walkOn){if(!SND.on||!SND.g)return;const AC=SND.ac;let crowd=0;
  if(walkOn){const l=SH.get(shK(P.x,P.z));if(l)for(const st of l){const d=plDist(P.x,P.z,st.pts);if(d<40)crowd=Math.max(crowd,(st.mk?1:st.k==='main'?.7:st.k==='street'?.45:.25)*(1-d/40))}
    if(Math.abs(P.x)<250&&Math.abs(P.z)<250)crowd=Math.max(crowd,.55)}else crowd=.15;
  if(night)crowd*=.15;SND.g.gain.setTargetAtTime(crowd*.16,AC.currentTime,.5);
  if(walkOn&&!night&&t>SND.next){const smith=ST.find(s=>s.n==='רחוב הנפחים');if(smith&&plDist(P.x,P.z,smith.pts)<70){const v=.05*(1-plDist(P.x,P.z,smith.pts)/70);ping(AC,1900+Math.random()*900,v,.35);if(Math.random()<.5)setTimeout(()=>ping(AC,2100+Math.random()*700,v*.7,.3),160)}SND.next=t+.6+Math.random()*1.2}
  if(!night&&t>SND.dove){coo(AC,walkOn?.035:.015);SND.dove=t+6+Math.random()*10}}

export {soundTick};
