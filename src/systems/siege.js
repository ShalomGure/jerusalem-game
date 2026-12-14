// The siege of 70 CE.
import * as THREE from 'three';
import {$} from '../core/util.js';
import {camera,controls,renderer,scene} from '../core/renderer.js';
import {BRONZE,GOLD,M,STONE,WOOD} from '../world/materials.js';
import {UB} from '../world/helpers.js';
import {H} from '../world/terrain.js';
import {gc} from '../temple/altar.js';
import {people} from '../actors/crowd.js';
import {dmy,flockIM,herdIM} from '../actors/humans.js';
import {setTime} from '../world/sky.js';
import {timeIn} from '../ui/controls.js';
import {tp} from '../player/walk.js';
import {QUESTS,chime,doneQ,el,renderQ,startQuest} from './missions.js';
import {live,expose} from '../core/live.js';
expose({get sacks(){return sacks},applyWar,setHour,get SG(){return SG},startSiege,endSiege});

/* ---------- the siege of 70 CE ---------- */
const warG=new THREE.Group();warG.visible=false;scene.add(warG);
function seg(x0,z0,x1,z1,h,th,mat,par){const L=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;
  const g0=Math.min(H(x0,z0),H(x1,z1),H(cx,cz))-8,top=H(cx,cz)+h;
  const m=new THREE.Mesh(UB,typeof mat==='function'?mat(L,top-g0,th):mat);m.scale.set(L+.6,top-g0,th);m.position.set(cx,(g0+top)/2,cz);m.rotation.y=-Math.atan2(z1-z0,x1-x0);
  m.castShadow=m.receiveShadow=true;(par||scene).add(m);return m}
function cityWall(pts,h){const segs=[];for(let k=0;k<pts.length-1;k++){const [x0,z0]=pts[k],[x1,z1]=pts[k+1];const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/20);
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;const m=seg(x0+(x1-x0)*a,z0+(z1-z0)*a,x0+(x1-x0)*b,z0+(z1-z0)*b,h,8,STONE);m.userData.cx=m.position.x;segs.push(m);
    if(i%5===2){const tw=seg(m.position.x-7,m.position.z,m.position.x+7,m.position.z,h+12,14,STONE);tw.rotation.y=m.rotation.y;tw.userData.cx=m.position.x;segs.push(tw)}}}
  return segs}
const thirdSegs=cityWall([[-1000,-950],[200,-950],[330,-700]],22);
const secondSegs=cityWall([[-650,-560],[-180,-560],[-180,-330]],22);
// Roman camps (War 5.2.3)
const tentG=new THREE.CylinderGeometry(1.8,1.8,5,3).rotateZ(Math.PI/2).rotateX(-Math.PI/2).translate(0,.9,0);
const campSpots=[];
function camp(cx,cz,size){const y=H(cx,cz),hw=size/2,wm=M('#7b5a3a',{roughness:1});
  for(const [x0,x1,z0,z1] of[[-hw,hw,-hw,-hw+2],[-hw,hw,hw-2,hw],[-hw,-hw+2,-hw,hw],[hw-2,hw,-hw,hw]]){const m=new THREE.Mesh(UB,wm);m.scale.set(x1-x0,9,z1-z0);m.position.set(cx+(x0+x1)/2,H(cx+(x0+x1)/2,cz+(z0+z1)/2)+2.5,cz+(z0+z1)/2);m.castShadow=true;warG.add(m)}
  for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){const m=new THREE.Mesh(UB,wm);m.scale.set(7,18,7);m.position.set(cx+a*hw,H(cx+a*hw,cz+b*hw)+7,cz+b*hw);warG.add(m)}
  const L=[];for(let x=-hw+12;x<hw-10;x+=9)for(let z=-hw+12;z<hw-10;z+=11)if(Math.abs(x)>14||Math.abs(z)>14)L.push({x:cx+x,z:cz+z,col:Math.random()<.15?'#b8a07a':'#e6dac0'});
  const im=new THREE.InstancedMesh(tentG,new THREE.MeshStandardMaterial({roughness:1}),L.length);L.forEach((p,i)=>{dmy.position.set(p.x,H(p.x,p.z),p.z);dmy.rotation.set(0,0,0);dmy.scale.set(1,1,1);dmy.updateMatrix();im.setMatrixAt(i,dmy.matrix);im.setColorAt(i,new THREE.Color(p.col))});warG.add(im);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,14,6),WOOD);pole.position.set(cx,y+7,cz);const eag=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),GOLD);eag.position.set(cx,y+14.5,cz);warG.add(pole,eag);
  for(let i=0;i<50;i++)campSpots.push([cx+(Math.random()-.5)*(size-30),cz+(Math.random()-.5)*(size-30)])}
camp(450,-2250,300);camp(1150,-80,260);
const legion=people.filter(p=>p.legion);
legion.forEach((p,i)=>{if(i<campSpots.length){[p.x,p.z]=campSpots[i];p.y=H(p.x,p.z)}else{p.x=0;p.z=-3000;p.y=-200}});
// burning grain stores (Gittin 56a)
const storeG=new THREE.Group();storeG.visible=false;scene.add(storeG);const storeFl=[];
{const FM=new THREE.MeshBasicMaterial({color:0xff9a3a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});
 for(const [x,z] of[[-210,80],[-185,105],[-205,128]]){const m=new THREE.Mesh(UB,M('#7a6a55',{roughness:1}));m.scale.set(18,10,14);m.position.set(x,5,z);m.castShadow=true;storeG.add(m);
   for(let k=0;k<5;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(2+Math.random()*2,8+Math.random()*6,7),FM);f.position.set(x+(Math.random()-.5)*14,13,z+(Math.random()-.5)*10);storeG.add(f);storeFl.push(f)}}
 const l=new THREE.PointLight(0xff7a2a,6000,260,2);l.position.set(-200,25,105);storeG.add(l)}
// hidden food and torches
const fireMat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),color:0xffb050,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
const sacks=[[104,6,-184],[-238,0,60],[-5,6,-80]].map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8).scale(1,1.2,1),M('#9b7a4a',{roughness:1}));m.position.set(p[0],p[1]+.8,p[2]);m.visible=false;scene.add(m);return m});
const patrols=people.filter(p=>p.patrol);const torches=patrols.map(()=>{const s=new THREE.Sprite(fireMat);s.scale.setScalar(5);s.visible=false;scene.add(s);return s});
let WARc=0;
function applyWar(){warG.visible=live.WAR>0;storeG.visible=live.WAR===3;
  live.refreshHide();
  flockIM.visible=herdIM.visible=live.WAR<3;sacks.forEach(s=>s.visible=live.WAR===3);torches.forEach(t=>t.visible=live.WAR===3);
  engines.forEach(e=>e.g.visible=live.WAR===2);
  if(live.WAR===0){thirdSegs.concat(secondSegs).forEach(m=>m.visible=true)}
  setTime(live.hour)}
function setHour(h){live.hour=h;timeIn.value=h;live.flowOn=false;$('#flow').classList.remove('on');setTime(h)}

/* siege engines (War 5.7.2) */
const engines=[];
{const wm=M('#5a4027',{roughness:.95}),im=M('#55595c',{metalness:.7,roughness:.5});
 for(let k=0;k<3;k++){const g=new THREE.Group();const ram=k===1;
  if(ram){const s=new THREE.Mesh(UB,wm);s.scale.set(12,9,22);s.position.y=4.5;g.add(s);const r=new THREE.Mesh(UB,im);r.scale.set(13,1,23);r.position.y=9.5;g.add(r);
    const log=new THREE.Mesh(new THREE.CylinderGeometry(1,1,28,10).rotateX(Math.PI/2),wm);log.position.set(0,4,6);g.add(log);const hd=new THREE.Mesh(new THREE.SphereGeometry(1.6,10,8),BRONZE);hd.position.set(0,4,20);log.add(hd);hd.position.set(0,0,14);g.userData.log=log}
  else{const s=new THREE.Mesh(UB,wm);s.scale.set(12,46,12);s.position.y=23;g.add(s);const p=new THREE.Mesh(UB,im);p.scale.set(12.6,28,12.6);p.position.y=30;g.add(p);
    const t=new THREE.Mesh(UB,wm);t.scale.set(14,1.5,14);t.position.y=46.5;g.add(t)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const fl=[];for(let i=0;i<5;i++){const s=new THREE.Sprite(fireMat);s.position.set((Math.random()-.5)*10,(ram?4:8)+Math.random()*(ram?8:36),(Math.random()-.5)*10);s.scale.setScalar(12);s.visible=false;g.add(s);fl.push(s)}
  g.visible=false;scene.add(g);engines.push({g,ram,fl,z:0,sp:5,burn:0,lane:0,esc:legion.slice(100+k*20,120+k*20)})}}
const wallFires=[];for(let i=0;i<6;i++){const s=new THREE.Sprite(fireMat);s.scale.setScalar(11);s.visible=false;scene.add(s);wallFires.push({s,on:false})}
const ROUNDS=[
 {n:'החומה השלישית',wz:-950,lanes:[-450,-400,-350],start:-1160,segs:thirdSegs,day:'יום 15 למצור',
  intro:'טיטוס תקף מצפון, שם החומה השלישית. הרומאים בנו סוללות, הציבו עליהן מגדלים מצופים ברזל, ואיל הברזל הגדול, שהיהודים כינו "ניקון" (המנצח), הלם בחומה. המגינים יצאו שוב ושוב להצית את המכונות.',src:'מלחמות היהודים ה, ו:ב–ה; ה, ז:ב',
  end:'בהיסטוריה החומה השלישית נפלה ביום ה־15 למצור. לילה קודם לכן קרס אחד המגדלים הרומיים מעצמו. המגינים נסוגו אל החומה השנייה.',endSrc:'מלחמות היהודים ה, ז:א–ב'},
 {n:'החומה השנייה',wz:-560,lanes:[-465,-415,-365],start:-770,segs:secondSegs,day:'5 ימים אחרי',counter:true,
  intro:'חמישה ימים אחרי נפילת החומה השלישית, טיטוס פרץ פרצה בחומה השנייה ונכנס לסמטאות השוק. המגינים, שהכירו כל סמטה, היו מוכנים להתקפת נגד.',src:'מלחמות היהודים ה, ח:א',
  end:'היהודים הדפו את הרומאים מהחומה השנייה ושלטו בה שוב שלושה ימים. ביום הרביעי טיטוס כבש אותה סופית והרס את כל החלק הצפוני שלה. נותרו אנטוניה, המקדש והעיר העליונה.',endSrc:'מלחמות היהודים ה, ח:ב'}];
const SG={on:false};
function siegeUI(mode){if(mode!=='play')document.body.classList.remove('playing');const r=ROUNDS[SG.r];$('#wTitle').textContent='פרק 2: '+r.n;$('#wDay').textContent=r.day;
  $('#wPlay').style.display=mode==='play'?'block':'none';const B=$('#wRes');B.textContent='';B.style.display=mode==='play'?'none':'block';
  if(mode==='intro'){B.append(el('p',r.intro),el('div','מקור: '+r.src,'src'),el('p','הקישו על אש בחומה כדי לכבות אותה. כשפס היציאה מלא, הקישו על מגדל או על האיל כדי לצאת ולהצית אותו.','tip'));
    const bt=el('div',null,'btns');const b=el('button','להגנה על החומה');b.type='button';b.onclick=()=>playRound();bt.appendChild(b);B.appendChild(bt)}
  if(mode==='end'){const days=Math.max(1,Math.round((SG.t/SG.dur)*8+SG.burned*1.5+SG.put*.3));
    B.append(el('div',`החזקתם מעמד ${days} ימים · הצתתם ${SG.burned} מכונות · כיביתם ${SG.put} שריפות`,'ok'),el('p',(SG.r===1&&!SG.countered?'לא הספקתם לצאת להתקפת הנגד. ':'')+r.end),el('div','מקור: '+r.endSrc,'src'));
    const bt=el('div',null,'btns');
    if(SG.r===0){const b=el('button','לחומה השנייה');b.type='button';b.onclick=()=>startRound(1);bt.appendChild(b)}
    else{doneQ.war2=1;try{localStorage.setItem('temple-quests',JSON.stringify(doneQ))}catch(_){}const b=el('button','לפרק 3: הרעב');b.type='button';b.onclick=()=>{endSiege(true);startQuest(QUESTS.find(q=>q.id==='war3'))};bt.appendChild(b)}
    const x=el('button','יציאה');x.type='button';x.onclick=()=>endSiege();bt.appendChild(x);B.appendChild(bt)}}
function startSiege(){live.duelStop();if(live.walk.on){live.walk.on=false;document.body.classList.remove('walk');camera.fov=50;camera.near=.5;camera.updateProjectionMatrix()}
  live.Q=null;document.body.classList.remove('questing');live.stopTour();$('#sheet').classList.remove('open');$('#missions').classList.remove('open');
  live.WAR=2;applyWar();setHour(15.5);SG.on=true;document.body.classList.add('sieging');startRound(0)}
function startRound(r){const R0=ROUNDS[r];Object.assign(SG,{r,t:0,dur:70,integ:100,sally:0,burned:0,put:0,phase:'intro',spawn:3,countered:false,cw:0});
  R0.segs.forEach(m=>m.visible=true);
  const tx=R0.lanes[1],tz=R0.wz-110,ty=H(tx,R0.wz);controls.enabled=false;live.fly([tx,ty+190,R0.wz+140,tx,ty,R0.wz-70],2.5);
  engines.forEach((e,k)=>{e.lane=R0.lanes[k];e.z=R0.start-Math.random()*30;e.burn=0;e.fl.forEach(f=>f.visible=false);e.sp=(R0.wz-14-R0.start)/(38+Math.random()*16);placeEngine(e)});
  wallFires.forEach(f=>{f.on=false;f.s.visible=false});siegeUI('intro')}
function placeEngine(e){const R0=ROUNDS[SG.r];e.g.position.set(e.lane,H(e.lane,e.z),e.z);
  e.esc.forEach((p,i)=>{p.x=e.lane+(i%5-2)*2.4;p.z=e.z-16-(i/5|0)*2.6;p.y=H(p.x,p.z);p.ry=0;p.hide=false})}
function playRound(){SG.phase='play';document.body.classList.add('playing');siegeUI('play')}
function breach(){const R0=ROUNDS[SG.r];if(R0.counter&&!SG.countered&&SG.phase==='play'){SG.phase='counter';SG.cw=6;$('#wAct').classList.add('show');buzz();return}
  SG.phase='end';$('#wAct').classList.remove('show');R0.segs.forEach(m=>{if(Math.abs(m.userData.cx-R0.lanes[1])<30)m.visible=false});
  wallFires.forEach(f=>{f.on=false;f.s.visible=false});buzz();siegeUI('end')}
$('#wAct').onclick=()=>{if(SG.phase!=='counter')return;SG.countered=true;SG.phase='play';SG.integ=45;SG.t=Math.max(SG.t,SG.dur-25);$('#wAct').classList.remove('show');chime();
  engines.forEach(e=>{e.z-=50;placeEngine(e)})};
function endSiege(keep){SG.on=false;$('#wAct').classList.remove('show');document.body.classList.remove('sieging');controls.enabled=true;
  engines.forEach(e=>e.g.visible=false);wallFires.forEach(f=>f.s.visible=false);legion.slice(100).forEach(p=>{p.hide=true});
  if(!keep){live.WAR=0;applyWar();live.fly([400,230,360,-30,10,-60])}}
$('#wExit').onclick=()=>endSiege();
function siegeTick(dt,t){if(!SG.on)return;const R0=ROUNDS[SG.r];
  engines.forEach(e=>{if(e.burn>0){e.fl.forEach((f,i)=>f.scale.setScalar(10+3*Math.sin(t*9+i)))}if(e.ram&&e.g.userData.log)e.g.userData.log.position.z=6+(SG.phase==='play'&&e.z>=R0.wz-14.5&&e.burn<=0?Math.sin(t*5)*3:0)});
  wallFires.forEach((f,i)=>{if(f.on)f.s.scale.setScalar(9+3*Math.sin(t*8+i))});
  if(SG.phase==='counter'){SG.cw-=dt;if(SG.cw<=0){SG.countered=false;SG.phase='late';breach()}return}
  if(SG.phase!=='play')return;
  SG.t+=dt;SG.sally=Math.max(0,SG.sally-dt);SG.spawn-=dt;
  if(SG.spawn<=0){SG.spawn=3+Math.random()*3;const f=wallFires.find(f=>!f.on);if(f){f.on=true;const x=R0.lanes[1]+(Math.random()-.5)*130;f.s.position.set(x,H(x,R0.wz)+24,R0.wz);f.s.visible=true}}
  let dmg=0;wallFires.forEach(f=>{if(f.on)dmg+=.55});
  engines.forEach(e=>{if(e.burn>0){e.burn-=dt;if(e.burn<=0){e.fl.forEach(f=>f.visible=false);e.z=R0.start-20;placeEngine(e)}return}
    if(e.z<R0.wz-14){e.z=Math.min(R0.wz-14,e.z+e.sp*dt);placeEngine(e)}else dmg+=e.ram?2.6:1.5});
  SG.integ-=dmg*dt;
  $('#wInteg').style.width=Math.max(0,SG.integ)+'%';$('#wInteg').style.background=SG.integ<30?'#d9573b':'#e2b552';
  $('#wSally').style.width=(100-SG.sally/7*100)+'%';$('#wSallyT').textContent=SG.sally>0?'היציאה הבאה בעוד '+Math.ceil(SG.sally)+' שניות':'מוכנים לצאת: הקישו על מכונה';
  $('#wTime').textContent='זמן: '+Math.max(0,Math.ceil(SG.dur-SG.t));
  if(SG.integ<=0||SG.t>=SG.dur)breach()}
function buzz(){try{live.AC=live.AC||new (window.AudioContext||window.webkitAudioContext)();const t0=live.AC.currentTime,o=live.AC.createOscillator(),g=live.AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(140,t0);o.frequency.exponentialRampToValueAtTime(60,t0+.5);g.gain.setValueAtTime(.12,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.6);o.connect(g).connect(live.AC.destination);o.start(t0);o.stop(t0+.7)}catch(_){}}
{const cv=renderer.domElement,rcT=new THREE.Raycaster(),ndc=new THREE.Vector2();let dx=0,dy=0;rcT.camera=camera;
 cv.addEventListener('pointerdown',e=>{dx=e.clientX;dy=e.clientY});
 cv.addEventListener('pointerup',e=>{if(!SG.on||SG.phase!=='play'||Math.hypot(e.clientX-dx,e.clientY-dy)>12)return;
   const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rcT.setFromCamera(ndc,camera);
   const fires=wallFires.filter(f=>f.on);const hf=rcT.intersectObjects(fires.map(f=>f.s),false)[0];
   if(hf){const f=fires.find(f=>f.s===hf.object);f.on=false;f.s.visible=false;SG.put++;tick();return}
   const he=rcT.intersectObjects(engines.map(e=>e.g),true)[0];
   if(he){const e=engines.find(e=>{let o=he.object;while(o){if(o===e.g)return true;o=o.parent}return false});
     if(e&&e.burn<=0){if(SG.sally>0){buzz();return}e.burn=12;SG.sally=7;SG.burned++;e.fl.forEach(f=>f.visible=true);chime()}}})}
function tick(){try{live.AC=live.AC||new (window.AudioContext||window.webkitAudioContext)();const t0=live.AC.currentTime,o=live.AC.createOscillator(),g=live.AC.createGain();o.frequency.value=520;g.gain.setValueAtTime(.08,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.15);o.connect(g).connect(live.AC.destination);o.start(t0);o.stop(t0+.2)}catch(_){}}

/* stealth (chapter 3) */
function stealthTick(t){if(live.WAR!==3)return;patrols.forEach((p,i)=>{torches[i].position.set((p.cx??0)+Math.sin(p.ry)*.6,(p.cy??0)+3.9,(p.cz??0)+Math.cos(p.ry)*.6);torches[i].scale.setScalar(4.5+.6*Math.sin(t*11+i))});
  storeFl.forEach((f,i)=>f.scale.y=.7+.5*Math.abs(Math.sin(t*5+i)));
  if(!live.Q||!live.Q.q.stealth||live.Q.carry==null||live.Q.reward||!live.walk.on)return;const P=live.walk.p;
  for(const p of patrols){const dx=P.x-p.cx,dz=P.z-p.cz,d=Math.hypot(dx,dz);if(Math.abs(P.y-p.cy)>4)continue;
    const fd=(Math.sin(p.ry)*dx+Math.cos(p.ry)*dz)/(d||1);if(d<4.5||(d<17&&fd>.5)){caught();return}}}
function caught(){sacks[live.Q.carry].visible=true;live.Q.carry=null;live.Q.i-=2;buzz();
  live.Q.reward={t:'נתפסתם!',bad:true,i:'השומר החרים את המזון. אנשי הפלגים חיפשו אוכל בכל מקום ולקחו גם את המעט שהיה. נסו שוב, והתרחקו מאור הלפידים.',s:'מלחמות היהודים ה, י:ב'};
  tp(live.Q.q.safe);$('#act').classList.remove('show');renderQ()}

export {ROUNDS,buzz,fireMat,siegeTick,stealthTick};
