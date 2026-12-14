// Chapter 4: sword fight in the Temple court (War 6.1.7-8).
import * as THREE from 'three';
import {$,wrap} from '../core/util.js';
import {camera,renderer,scene} from '../core/renderer.js';
import {BRONZE,GOLD,M,WOOD} from '../world/materials.js';
import {UB} from '../world/helpers.js';
import {terrainY} from '../world/terrain.js';
import {rnd,skins} from '../actors/crowd.js';
import {HUM} from '../actors/humans.js';
import {groundAt} from '../player/walk.js';
import {QUESTS,chime,complete,el} from './missions.js';
import {buzz,fireMat} from './siege.js';
import {live,expose} from '../core/live.js';
expose({duelStop});

/* ---------- chapter 4: sword fight in the Temple court (War 6.1.7-8) ---------- */
const DC={x:-120,z:30,r:23};
const D={on:false,phase:'idle',lives:3,wave:0,en:[],block:false,blockT:-9,stabT:9,stabAt:-9,stabCd:0,inv:0,kbx:0,kbz:0,shake:0,tok:1,atk:null,lookT:-1e9,tpWas:true,t:0,y:0,pT:0,W:null};
const WAVES=[
 {n:2,hp:2,sp:3.4,wind:.95,guard:.2,gap:[1.4,2.6],tok:1.1,txt:'שני לגיונרים פורצים מכיוון אנטוניה.'},
 {n:3,hp:3,sp:3.8,wind:.8,guard:.5,gap:[1.1,2.2],tok:.8,txt:'הם חוסמים חלק מהדקירות במגן. חכו שיתקיפו, חסמו, ומיד דקרו.'},
 {n:1,boss:true,hp:8,sp:4.4,wind:.66,guard:.6,gap:[.8,1.6],tok:.55,txt:'יוליאנוס הקנטוריון: מהיר וחזק, אבל נעליו המסומרות מחליקות.'}];
const duelG=new THREE.Group();duelG.visible=false;scene.add(duelG);
{const ring=new THREE.Mesh(new THREE.TorusGeometry(DC.r+.6,.15,6,96),new THREE.MeshBasicMaterial({color:0xd9573b,transparent:true,opacity:.7}));ring.rotation.x=Math.PI/2;ring.position.set(DC.x,.2,DC.z);duelG.add(ring);
 const rm=M('#8f8068',{roughness:1});let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2+.2,rr=DC.r+2.6+r()*2.6;const m=new THREE.Mesh(UB,rm);m.scale.set(1.2+r()*2.2,.6+r()*1.3,1+r()*1.8);m.position.set(DC.x+Math.cos(a)*rr,m.scale.y/2,DC.z+Math.sin(a)*rr);m.rotation.y=r()*3;m.castShadow=m.receiveShadow=true;duelG.add(m)}
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,7,6),WOOD);pole.position.set(DC.x,3.5,DC.z-DC.r-4);const eg=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),GOLD);eg.position.set(DC.x,7.4,DC.z-DC.r-4);
 const flag=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.1,.05),M('#9b2323'));flag.position.set(DC.x,5.9,DC.z-DC.r-4);duelG.add(pole,eg,flag)}
// the player's sword and shield
const gear=new THREE.Group();gear.visible=false;live.avatar.add(gear);
const swP=new THREE.Group();swP.position.set(-.45,1.7,.15);gear.add(swP);live.AVARMS=()=>gear.visible?[shP.position.y>1.9?-1.15:-.4,-.35-Math.max(0,swP.position.z-.15)*.85]:null;
{const bl=new THREE.Mesh(new THREE.BoxGeometry(.08,.04,1.15).translate(0,0,.75),M('#d9dde0',{metalness:.85,roughness:.3}));const gd=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.07).translate(0,0,.15),BRONZE);
 const hl=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.3,6).rotateX(Math.PI/2),M('#5a3b24'));swP.add(bl,gd,hl);bl.castShadow=true}
const shP=new THREE.Group();shP.position.set(.62,1.75,.3);gear.add(shP);
{const s=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.09,20).rotateX(Math.PI/2),M('#7a5230',{roughness:.9}));const rim=new THREE.Mesh(new THREE.TorusGeometry(.62,.05,6,24),BRONZE);
 const bo=new THREE.Mesh(new THREE.SphereGeometry(.14,10,6),BRONZE);bo.position.z=.06;shP.add(s,rim,bo);shP.traverse(o=>{if(o.isMesh)o.castShadow=true})}
const warnTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#d9573b';g.beginPath();g.arc(32,32,28,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',32,35);return new THREE.CanvasTexture(c)})();
const sparks=[0,1,2].map(()=>{const s=new THREE.Sprite(fireMat);s.visible=false;scene.add(s);return{s,l:0}});
function spark(x,y,z){const k=sparks.find(k=>k.l<=0)||sparks[0];k.l=.2;k.s.position.set(x,y,z);k.s.visible=true}
function mkLeg(boss){const g=new THREE.Group(),mats=[];const add=(geo,c,o={},glow)=>{const mt=M(c,o);const m=new THREE.Mesh(geo,mt);m.castShadow=true;g.add(m);if(glow)mats.push(mt);return m};
  {const body=HUM.solo({legion:true,skin:rnd(skins),beard:'#2d2018',bs:.001},g,{arms:()=>[-.6,-.55]});g.add(body);mats.push(body.material);body.castShadow=true}
  const sw=new THREE.Group();sw.position.set(-.45,1.68,.62);g.add(sw);
  const bl=new THREE.Mesh(new THREE.BoxGeometry(.09,.04,.9).translate(0,0,.6),M('#cfd4d8',{metalness:.85,roughness:.3}));sw.add(bl,new THREE.Mesh(new THREE.BoxGeometry(.26,.07,.07).translate(0,0,.12),BRONZE));
  const sh=new THREE.Group();sh.position.set(.62,1.7,.35);g.add(sh);const sc=new THREE.Mesh(new THREE.BoxGeometry(.95,1.45,.1),M('#8e1f1f',{roughness:.7}));const so=new THREE.Mesh(new THREE.SphereGeometry(.15,10,6),GOLD);so.position.z=.07;
  const st=new THREE.Mesh(new THREE.BoxGeometry(.06,1.3,.02),GOLD);st.position.z=.06;sh.add(sc,st,so);sh.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const mk=new THREE.Sprite(new THREE.SpriteMaterial({map:warnTex,depthTest:false,transparent:true}));mk.position.y=4.3;mk.renderOrder=6;mk.visible=false;g.add(mk);
  const hc=document.createElement('canvas');hc.width=128;hc.height=20;const ht=new THREE.CanvasTexture(hc);const hs=new THREE.Sprite(new THREE.SpriteMaterial({map:ht,depthTest:false,transparent:true}));hs.position.y=3.85;hs.scale.set(1.5,.24,1);hs.renderOrder=6;g.add(hs);
  if(boss)g.scale.setScalar(1.1);scene.add(g);return{g,mats,sw,sh,mk,hc,ht,boss}}
function drawHp(e){const c=e.hc.getContext('2d');c.clearRect(0,0,128,20);const w=128/e.max;for(let i=0;i<e.max;i++){c.fillStyle=i<e.hp?'#e2b552':'rgba(0,0,0,.5)';c.fillRect(i*w+2,3,w-4,14)}e.ht.needsUpdate=true}
// sounds
let NB=null;const noiseB=a=>{if(!NB){NB=a.createBuffer(1,a.sampleRate*.5|0,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB};
function sfx(fn){try{live.AC=live.AC||new (window.AudioContext||window.webkitAudioContext)();if(live.AC.state==='suspended')live.AC.resume();fn(live.AC,live.AC.currentTime)}catch(_){}}
const nz=(a,t0,f,type,v,len)=>{const n=a.createBufferSource();n.buffer=noiseB(a);const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;const g=a.createGain();g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+len);n.connect(b).connect(g).connect(a.destination);n.start(t0);n.stop(t0+len+.02);return b};
const clang=(v=1)=>sfx((a,t0)=>{[1870,2630,3920,5210].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type=i?'sine':'triangle';o.frequency.value=f*(.97+Math.random()*.06);g.gain.setValueAtTime(.08*v/(i*.6+1),t0);g.gain.exponentialRampToValueAtTime(.0008,t0+.35+i*.05);o.connect(g).connect(a.destination);o.start(t0);o.stop(t0+.6)});nz(a,t0,2500,'highpass',.18*v,.08)});
const whoosh=(v=.08)=>sfx((a,t0)=>{const b=nz(a,t0,500,'bandpass',v*2,.25);b.Q.value=1.4;b.frequency.exponentialRampToValueAtTime(2200,t0+.2)});
const thwack=()=>sfx((a,t0)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(220,t0);o.frequency.exponentialRampToValueAtTime(70,t0+.15);g.gain.setValueAtTime(.22,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.2);o.connect(g).connect(a.destination);o.start(t0);o.stop(t0+.25);nz(a,t0,900,'lowpass',.25,.12)});
const thud=()=>sfx((a,t0)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(130,t0);o.frequency.exponentialRampToValueAtTime(45,t0+.35);g.gain.setValueAtTime(.35,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.4);o.connect(g).connect(a.destination);o.start(t0);o.stop(t0+.45)});
const warnS=()=>sfx((a,t0)=>{[0,.11].forEach((d,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=i?740:520;const s=t0+d;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(.045,s+.01);g.gain.exponentialRampToValueAtTime(.001,s+.12);o.connect(g).connect(a.destination);o.start(s);o.stop(s+.15)})});
const horn=()=>sfx((a,t0)=>{[[392,0],[523,.22],[659,.44],[784,.66]].forEach(([f,d])=>{const o=a.createOscillator(),lp=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=1400;const s=t0+d;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(.07,s+.04);g.gain.exponentialRampToValueAtTime(.001,s+(d>.6?1.2:.3));o.connect(lp).connect(g).connect(a.destination);o.start(s);o.stop(s+1.3)})});
// HUD
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.1 1.8-1.9 3.3-3.1 5.4-3.1 3.7 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21z" fill="F" stroke="#f3c6b8" stroke-width="1.2"/></svg>';
function drawHearts(){$('#dHearts').innerHTML=[0,1,2].map(i=>HEART.replace('F',i<D.lives?'#e0453a':'rgba(255,255,255,.12)')).join('');$('#dHearts').setAttribute('aria-label','חיים: '+D.lives+' מתוך 3')}
const pops=[],pv=new THREE.Vector3();
function pop(txt,e,c,big){const d=el('div',txt);d.style.color=c||'#fff4dc';if(big)d.style.fontSize='22px';$('#dPop').appendChild(d);pops.push({d,e,l:1.2,x:e?e.x:null,z:e?e.z:null})}
function banner(t,sub,ms=1800){const b=$('#dBanner');b.textContent=t;if(sub)b.appendChild(el('small',sub));b.classList.add('show');clearTimeout(banner.t);banner.t=setTimeout(()=>b.classList.remove('show'),ms)}
function card(kind){const C=$('#duelCard'),B=$('#dCardBody');B.textContent='';const bt=el('div',null,'btns');
  if(kind==='intro'){B.append(el('h2','לקרב!'),el('p','הלגיונרים פורצים לחצר מכיוון אנטוניה. הדפו שלושה גלים. יש לכם שלושה חיים.'));
    const ul=el('ul');[['מגן: ','החזיקו את הכפתור כשלגיונר מניף חרב ונצבע באדום.'],['דקירה: ','הקישו מיד אחרי חסימה, כשהוא מתנודד. אז הדקירה תמיד פוגעת.'],['תנועה: ','הג׳ויסטיק. המבט מכוון לבד אל היריב הקרוב.']].forEach(([a,b])=>{const li=el('li');li.append(el('b',a),b);ul.appendChild(li)});
    B.append(ul,el('p','במקלדת: חצים או WASD לתנועה, J לדקירה, להחזיק K למגן.','keys'));
    const b=el('button','לגל הראשון');b.type='button';b.onclick=()=>startWave(0);bt.appendChild(b)}
  if(kind==='lost'){B.append(el('h2','הלגיונרים דחקו אתכם אחורה'),el('p',`נגמרו שלושת החיים בגל ${D.wave+1}.`),el('p',D.wave===2?'טיפ: כשיוליאנוס מחליק, כל דקירה שווה פי שניים.':'טיפ: אל תדקרו כשהלגיונר מוגן. חכו לסימן האדום, חסמו, ואז דקרו.'));
    const b=el('button','לנסות שוב');b.type='button';b.onclick=()=>startWave(D.wave,true);const x=el('button','יציאה מהמשימה','sec');x.type='button';x.onclick=()=>$('#qClose').click();bt.append(b,x)}
  B.appendChild(bt);C.classList.add('open');setTimeout(()=>{const f=bt.querySelector('button');if(f)f.focus()},50)}
function clearEnemies(){D.en.forEach(e=>{scene.remove(e.g)});D.en=[];D.atk=null}
function duelBegin(){D.on=true;D.tpWas=live.walk.tp;live.walk.tp=true;gear.visible=true;duelG.visible=true;live.closeTalk();live.RIDE=null;
  D.y=Math.max(groundAt(DC.x,6,DC.z),terrainY(DC.x,DC.z));if(!(D.y>-50))D.y=0;duelG.position.y=D.y;
  live.walk.p.set(DC.x,D.y,DC.z+8);live.walk.yaw=0;live.walk.ary=Math.PI;live.walk.vy=0;D.lives=3;D.wave=0;D.phase='intro';document.body.classList.add('dueling');drawHearts();$('#dWave').textContent='פרק 4: הקרב בחצר';card('intro')}
function startWave(i,retry){D.lostCard=false;$('#duelCard').classList.remove('open');clearEnemies();D.wave=i;const W=D.W=WAVES[i];if(retry){D.lives=3;live.walk.p.set(DC.x,D.y,DC.z+8);live.walk.yaw=0;live.walk.ary=Math.PI}
  drawHearts();D.inv=0;D.kbx=D.kbz=0;D.tok=1.4;D.block=false;$('#dBlock').classList.remove('on');
  for(let k=0;k<W.n;k++){const e=mkLeg(W.boss);Object.assign(e,{x:DC.x+(k-(W.n-1)/2)*7,z:DC.z-DC.r+2,ry:0,hp:W.hp,max:W.hp,sp:W.sp,wind:W.wind,guard:W.guard,st:'approach',tm:0,gT:1,flash:0,swT:0,kx:0,kz:0,dir:k%2?1:-1,bob:0});
    e.ang=Math.atan2(e.x-live.walk.p.x,e.z-live.walk.p.z);drawHp(e);D.en.push(e)}
  $('#dWave').textContent=W.boss?'גל 3 מתוך 3: יוליאנוס':`גל ${i+1} מתוך 3`;D.phase='banner';D.pT=1.8;document.body.classList.add('dfight');horn();banner(W.boss?'יוליאנוס!':`גל ${i+1}`,W.txt,2400)}
function duelStop(){$('#duelCard').classList.remove('open');$('#dBanner').classList.remove('show');if(!D.on)return;D.on=false;D.phase='idle';clearEnemies();gear.visible=false;duelG.visible=false;live.walk.tp=D.tpWas;
  D.block=false;$('#dBlock').classList.remove('on');document.body.classList.remove('dueling','dfight');pops.forEach(p=>p.d.remove());pops.length=0;sparks.forEach(k=>{k.l=0;k.s.visible=false})}
const angD=a=>Math.atan2(Math.sin(a),Math.cos(a));
const blocking=()=>D.block&&D.t-D.stabAt>.35;
function stab(){if(!D.on||D.phase!=='fight'||D.stabCd>0)return;D.stabCd=.42;D.stabT=0;D.stabAt=D.t;whoosh(.06);
  const P=live.walk.p,fx=Math.sin(live.walk.ary),fz=Math.cos(live.walk.ary);let e=null,bd=4.6;
  for(const c of D.en){if(c.st==='flee')continue;const dx=c.x-P.x,dz=c.z-P.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/(d||1)>.3){bd=d;e=c}}
  if(!e)return;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1;
  const vul=e.st==='windup'||e.st==='recover'||e.st==='stagger'||e.st==='slip';
  if(!vul&&Math.random()<e.guard){clang(.6);spark(e.x-dx/d*.8,D.y+2,e.z-dz/d*.8);e.kx=dx/d*3;e.kz=dz/d*3;pop('נחסם במגן',e,'#e8dcc2');e.gT=Math.min(e.gT,e.tm+.5);return}
  const dmg=e.st==='slip'?2:1;e.hp=Math.max(0,e.hp-dmg);drawHp(e);e.flash=.22;thwack();e.kx=dx/d*7;e.kz=dz/d*7;
  if(e.st==='stagger'||e.st==='slip')e.dur=Math.min(e.dur,e.tm+.55);
  if(e.hp<=0){e.st='flee';e.tm=0;if(D.atk===e)D.atk=null;pop(e.boss?'יוליאנוס נסוג!':'נסוג!',e,'#9fd98a',1);e.mk.visible=false}
  else{pop(dmg>1?'פגיעה כפולה!':'פגיעה!',e,'#fff4dc');if(e.st==='guard'||e.st==='approach'){e.st='hit';e.tm=0}}}
function hurtP(e){D.lives--;D.inv=1.5;D.shake=.4;const P=live.walk.p,dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;D.kbx=dx/d*11;D.kbz=dz/d*11;
  const h=$('#hurt');h.style.transition='none';h.style.opacity=1;setTimeout(()=>{h.style.transition='opacity .8s';h.style.opacity=0},40);
  thud();buzz();try{navigator.vibrate&&navigator.vibrate(150)}catch(_){}drawHearts();
  if(D.lives<=0){D.phase='lost';D.pT=1;document.body.classList.remove('dfight');D.block=false;$('#dBlock').classList.remove('on')}else pop('נפגעתם!',null,'#f08a6a',1)}
function strike(e,d,ux,uz){e.swT=.24;D.atk=null;D.tok=D.W.tok*(.8+Math.random()*.6);e.tm=0;
  const P=live.walk.p,face=Math.sin(live.walk.ary)*-ux+Math.cos(live.walk.ary)*-uz;
  if(d>4.9||D.inv>0||D.phase!=='fight'){e.st='recover';e.dur=.7;whoosh(.1);return}
  if(blocking()&&face>-.35){const perfect=D.t-D.blockT<.3;clang(1);spark((P.x+e.x)/2,D.y+2.2,(P.z+e.z)/2);D.shake=.12;e.kx=-ux*5;e.kz=-uz*5;
    if(e.boss&&(perfect||Math.random()<.5)){e.st='slip';e.dur=2.6;thud();pop('יוליאנוס החליק על המרצפות!',e,'#ffd27a',1)}
    else{e.st='stagger';e.dur=perfect?1.9:1.3;pop(perfect?'חסימה מושלמת!':'חסימה!',e,'#9fd98a')}return}
  e.st='recover';e.dur=.9;hurtP(e)}
function duelTick(dt,t){const st=live.Q&&!live.Q.fin&&!live.Q.reward?live.Q.q.steps[live.Q.i]:null;
  if(!D.on){if(st&&st.fight&&live.walk.on&&!live.walk.cine)duelBegin();return}
  if(!live.walk.on||!st||!st.fight){duelStop();return}
  D.t+=dt;D.stabCd-=dt;D.stabT+=dt;D.inv=Math.max(0,D.inv-dt);const P=live.walk.p;
  // player knockback and arena bounds
  if(Math.abs(D.kbx)+Math.abs(D.kbz)>.05){P.x+=D.kbx*dt;P.z+=D.kbz*dt;const k=Math.exp(-7*dt);D.kbx*=k;D.kbz*=k}
  {const dx=P.x-DC.x,dz=P.z-DC.z,d=Math.hypot(dx,dz);if(d>DC.r-.5){P.x=DC.x+dx/d*(DC.r-.5);P.z=DC.z+dz/d*(DC.r-.5)}}
  if(D.phase==='banner'){D.pT-=dt;if(D.pT<=0)D.phase='fight'}
  if(D.phase==='fight'){D.tok-=dt;if(D.en.every(e=>e.gone)){if(D.wave<2){D.phase='between';D.pT=2.4;chime();banner('הגל נהדף!',D.wave===0?'עוד שני גלים':'ועכשיו המפקד שלהם…',2200)}
      else{D.phase='won';D.pT=2.2;horn();chime();banner('ניצחון!','הלגיונרים נהדפו אל אנטוניה',2400);document.body.classList.remove('dfight')}}}
  else if(D.phase==='between'){D.pT-=dt;if(D.pT<=0)startWave(D.wave+1)}
  else if(D.phase==='won'){D.pT-=dt;if(D.pT<=0){const s=st;duelStop();complete(Object.assign({},s,{t:'ניצחתם! הלגיונרים נהדפו אל אנטוניה'}));return}}
  else if(D.phase==='lost'){D.pT-=dt;if(D.pT<=0&&!D.lostCard){D.lostCard=true;card('lost')}}
  // enemies
  let tgt=null,td=14;
  for(const e of D.en){if(e.gone)continue;e.tm+=dt;e.flash=Math.max(0,e.flash-dt);
    const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01,ux=dx/d,uz=dz/d;let mv=0;
    if(Math.abs(e.kx)+Math.abs(e.kz)>.05){e.x+=e.kx*dt;e.z+=e.kz*dt;const k=Math.exp(-8*dt);e.kx*=k;e.kz*=k}
    if(e.st==='flee'){e.x-=ux*6*dt;e.z-=uz*6*dt;e.ry=Math.atan2(-ux,-uz);mv=1;if(e.tm>2.4){e.gone=true;e.g.visible=false;continue}}
    else{e.ry+=angD(Math.atan2(ux,uz)-e.ry)*Math.min(1,dt*8);
      const fight=D.phase==='fight'||D.phase==='banner';
      if(e.st==='approach'||e.st==='guard'){if(fight){e.ang+=e.dir*dt*(e.st==='guard'?.45:.1);const R0=3.4,tx=P.x+Math.sin(e.ang)*R0,tz=P.z+Math.cos(e.ang)*R0,mx=tx-e.x,mz=tz-e.z,md=Math.hypot(mx,mz);
          const sp=e.st==='guard'?1.7:e.sp;if(md>.2){const s=Math.min(md,sp*dt);e.x+=mx/md*s;e.z+=mz/md*s;mv=1}}
        if(e.st==='approach'&&d<4.6){e.st='guard';e.tm=0;e.gT=D.W.gap[0]+Math.random()*(D.W.gap[1]-D.W.gap[0])}
        if(e.st==='guard'&&d>6.5)e.st='approach';
        if(e.st==='guard'&&D.phase==='fight'&&e.tm>e.gT&&!D.atk&&D.tok<=0&&D.inv<=.2&&d<5.5){e.st='windup';e.tm=0;D.atk=e;warnS();if(D.wave===0)pop('מגן עכשיו!',e,'#ff9a7a',1)}}
      else if(e.st==='windup'){if(d>3.1){const s=Math.min(d-3.1,2.4*dt);e.x+=ux*s;e.z+=uz*s;mv=1}if(e.tm>=e.wind)strike(e,d,ux,uz)}
      else if(e.st==='hit'){if(e.tm>.32){e.st='guard';e.tm=0;e.gT=.5+Math.random()*.6}}
      else if(e.tm>e.dur){e.st='guard';e.tm=0;e.gT=D.W.gap[0]*.7+Math.random()*.6}
      if(D.phase==='lost'&&D.atk===e){D.atk=null}
      if(d<14&&d<td){td=d;tgt=e}}
    // separation, bounds
    for(const o of D.en){if(o===e||o.gone||o.st==='flee')continue;const sx=e.x-o.x,sz=e.z-o.z,sd=Math.hypot(sx,sz);if(sd<2.3&&sd>.01){const k=(2.3-sd)*.5;e.x+=sx/sd*k;e.z+=sz/sd*k}}
    if(e.st!=='flee'){const cx=e.x-DC.x,cz=e.z-DC.z,cd=Math.hypot(cx,cz);if(cd>DC.r+.5){e.x=DC.x+cx/cd*(DC.r+.5);e.z=DC.z+cz/cd*(DC.r+.5)}
      const pd=Math.hypot(P.x-e.x,P.z-e.z);if(pd<1.7&&pd>.01){const k=1.7-pd;P.x+=(P.x-e.x)/pd*k;P.z+=(P.z-e.z)/pd*k}}
    // pose
    if(mv)e.bob+=dt*9;const slip=e.st==='slip';
    e.g.position.set(e.x,D.y+(slip?-.3:0)+(mv?Math.abs(Math.sin(e.bob))*.08:0),e.z);e.g.rotation.set(slip?-.5:e.st==='stagger'?-.18:e.st==='hit'?-.12:0,e.ry,slip?.2*Math.sin(D.t*6):0);
    let sx=({windup:-2.1,stagger:1.0,slip:1.2,recover:.75,hit:.6,flee:.9})[e.st]??.3;if(e.swT>0){e.swT-=dt;sx=1.05}
    e.sw.rotation.x+=(sx-e.sw.rotation.x)*Math.min(1,dt*(e.swT>0?40:10));
    const low=e.st==='stagger'||e.st==='slip'||e.st==='recover'||e.st==='hit'||e.st==='flee',gd=e.st==='guard'||e.st==='approach';
    const sp=low?[.8,1.25,.15]:gd?[.25,1.95,.62]:[.7,1.6,.3];e.sh.position.x+=(sp[0]-e.sh.position.x)*Math.min(1,dt*10);e.sh.position.y+=(sp[1]-e.sh.position.y)*Math.min(1,dt*10);e.sh.position.z+=(sp[2]-e.sh.position.z)*Math.min(1,dt*10);
    e.sh.rotation.z+=((low?.55:0)-e.sh.rotation.z)*Math.min(1,dt*10);e.sh.rotation.y+=((gd?0:-.5)-e.sh.rotation.y)*Math.min(1,dt*10);
    const wu=e.st==='windup';e.mk.visible=wu;if(wu)e.mk.scale.setScalar(.9+.25*Math.sin(D.t*18));
    const gl=e.flash>0?e.flash*4:wu?.35+.3*Math.sin(D.t*20):0;e.mats.forEach(m=>{if(e.flash>0)m.emissive.setRGB(gl,gl,gl);else m.emissive.setRGB(gl,0,0)})}
  // the player: face the attacker or the nearest legionary, aim the camera at it
  if(D.atk&&!D.atk.gone)tgt=D.atk;
  if(tgt&&D.phase!=='lost'){const dx=tgt.x-P.x,dz=tgt.z-P.z;live.walk.ary+=angD(Math.atan2(dx,dz)-live.walk.ary)*Math.min(1,dt*(td<8||tgt===D.atk?25:12));live.avatar.rotation.y=live.walk.ary;
    if(performance.now()-D.lookT>1500)live.walk.yaw+=angD(Math.atan2(-dx,-dz)-live.walk.yaw)*Math.min(1,dt*2.5)}
  const bl=blocking()?1:0,f=D.stabT<.3?Math.sin(D.stabT/.3*Math.PI):0,k=Math.min(1,dt*16);
  shP.position.x+=((bl?.12:.62)-shP.position.x)*k;shP.position.y+=((bl?2.05:1.75)-shP.position.y)*k;shP.position.z+=((bl?.78:.3)-shP.position.z)*k;shP.rotation.y+=((bl?0:-.5)-shP.rotation.y)*k;
  swP.position.z=.15+f*1.05;swP.rotation.x=(bl&&!f?.9:.5)*(1-f)-.05*f;
  if(D.inv>0&&D.phase!=='lost')live.avatar.visible=((D.t*12)|0)%2===0;
  if(D.shake>0){D.shake-=dt;const a=D.shake*.6;camera.position.x+=(Math.random()-.5)*a;camera.position.y+=(Math.random()-.5)*a;camera.position.z+=(Math.random()-.5)*a}
  sparks.forEach(s=>{if(s.l>0){s.l-=dt;s.s.scale.setScalar(2+(.2-s.l)*14);if(s.l<=0)s.s.visible=false}});
  // floating words
  const W=wrap.clientWidth,Hh=wrap.clientHeight;
  for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.l-=dt;if(p.l<=0){p.d.remove();pops.splice(i,1);continue}
    let x=W/2,y=Hh*.42;if(p.e){pv.set(p.e.gone?p.x:p.e.x,D.y+4.6,p.e.gone?p.z:p.e.z).project(camera);x=(pv.x+1)/2*W;y=(1-pv.y)/2*Hh;if(!p.e.gone){p.x=p.e.x;p.z=p.e.z}}
    p.d.style.transform=`translate(${x}px,${y-(1.2-p.l)*40}px) translate(-50%,-100%)`;p.d.style.opacity=Math.min(1,p.l*3)}}
{const bB=$('#dBlock'),sB=$('#dStab');
 const bOn=()=>{if(!D.block){D.block=true;D.blockT=D.t}bB.classList.add('on')},bOff=()=>{D.block=false;bB.classList.remove('on')};
 bB.addEventListener('pointerdown',e=>{e.preventDefault();try{bB.setPointerCapture(e.pointerId)}catch(_){}bOn()});['pointerup','pointercancel','lostpointercapture'].forEach(n=>bB.addEventListener(n,bOff));
 sB.addEventListener('pointerdown',e=>{e.preventDefault();stab();sB.classList.add('on');setTimeout(()=>sB.classList.remove('on'),130)});
 [bB,sB].forEach(b=>b.addEventListener('contextmenu',e=>e.preventDefault()));
 addEventListener('keydown',e=>{if(!D.on||$('#duelCard').classList.contains('open'))return;if(e.code==='KeyJ'||e.code==='KeyE'){if(!e.repeat)stab();e.preventDefault()}if(e.code==='KeyK'||e.code==='KeyQ'){bOn();e.preventDefault()}});
 addEventListener('keyup',e=>{if(e.code==='KeyK'||e.code==='KeyQ')bOff()});
 addEventListener('blur',bOff);
 renderer.domElement.addEventListener('pointermove',e=>{if(D.on&&e.buttons)D.lookT=performance.now()});
 $('#dQuit').onclick=()=>$('#qClose').click()}
QUESTS.splice(QUESTS.findIndex(q=>q.id==='war3')+1,0,
 {id:'war4',war:4,duel:true,time:16.8,n:'פרק 4: הקרב בחצר המקדש',d:'קיץ שנת 70. הרומאים כבשו את אנטוניה ופורצים לחצר הר הבית. קרב בחרבות בשלושה גלים: חוסמים במגן, דוקרים בחרב, ויש שלושה חיים.',start:[-88,0,112,.37],steps:[
  {t:'הצטרפו למגינים',d:'לכו אל המגינים בחצר הר הבית, בכיוון מצודת אנטוניה שבצפון־מערב.',p:[DC.x,0,DC.z],r:8,a:'להתייצב לקרב',
   i:'בחודש תמוז כבשו הרומאים את מצודת אנטוניה, שעמדה בפינה הצפונית־מערבית של הר הבית, והרסו חלק ממנה כדי לפתוח דרך אל המקדש. מכאן והלאה נלחמו בחצרות פנים אל פנים, בחרבות ובמגינים.',s:'מלחמות היהודים ו, א:ז; ו, ב:א'},
  {t:'הדפו את הלגיונרים',d:'שלושה גלים של לגיונרים. חסמו כשהם מניפים חרב, ודקרו כשהם מתנודדים.',p:[DC.x,0,DC.z],r:1,fight:true,
   i:'יוסף בן מתתיהו מספר על יוליאנוס, קנטוריון מביתיניה, שרדף לבדו אחרי המגינים בחצר המקדש. בנעליו היו מסמרים חדים, כמו בנעלי כל החיילים, והוא החליק על אבני הרצפה ונפל. המגינים גברו עליו, ובאותו יום נהדפו הרומאים בחזרה אל אנטוניה. המקדש עמד עוד כמה שבועות, עד תשעה באב.',s:'מלחמות היהודים ו, א:ח; תענית ד:ו'}]});
QUESTS.find(q=>q.id==='war3').next='duel';

export {duelTick};
