// Walking: movement, collisions, ground height.
import * as THREE from 'three';
import {$} from '../core/util.js';
import {camera,controls,renderer,scene} from '../core/renderer.js';
import {H,terrainY} from '../world/terrain.js';
import {CITY} from '../world/city/core.js';
import {goBtn} from '../ui/controls.js';
import {live,expose} from '../core/live.js';
expose({get walk(){return walk},exitWalk});

/* ---------- walking ---------- */
const solids=[];scene.traverse(o=>{if(o.userData.solid)solids.push(o)});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const walk={on:false,p:new THREE.Vector3(),yaw:0,pitch:0,vy:0,run:false,jx:0,jy:0,keys:{},bob:0};
const rc=new THREE.Raycaster(),DOWN=new THREE.Vector3(0,-1,0),tO=new THREE.Vector3(),tD=new THREE.Vector3();
function groundAt(x,y,z){tO.set(x,y+1.4,z);rc.set(tO,DOWN);rc.far=400;const h=rc.intersectObjects(solids,false)[0];return h?h.point.y:-1e9}
function blocked(x,y,z,dx,dz,dist){tD.set(dx,0,dz);for(const hy of[1.45,3]){tO.set(x,y+hy,z);rc.set(tO,tD);rc.far=dist+.8;if(rc.intersectObjects(solids,false).length)return true}return false}
const SPOTS=[['בתוך האולם',[-102,22,-132.5,Math.PI/2]],['בתוך ההיכל',[-118,22,-132.5,Math.PI/2]],['עזרת נשים',[116,6,-132.5,Math.PI/2]],['שער ניקנור',[-23,13.5,-132.5,Math.PI/2]],['עזרת כהנים',[-36,16,-70,.35]],['מול ההיכל',[-78,16,-162,1.35]],['הר הבית',[190,0,60,.9]],['הסטיו המלכותי',[0,0,165,Math.PI]],['המדרגות הדרומיות',[-121,0,238,Math.PI]],['השוק',[-294,H(-294,385),385,Math.PI]],['בריכת השילוח',[40,H(40,770),770,Math.PI]],['בית קתרוס',[-389,H(-389,330)+1,330,-Math.PI/2]],['המקווה',[-175,H(-175,382)+1,382,Math.PI]],...CITY.spots];
function tp(v){live.RIDE=null;walk.p.set(v[0],v[1],v[2]);walk.yaw=v[3];walk.pitch=.1;walk.vy=0}
function enterWalk(){live.stopTour();live.flight=null;walk.on=true;document.body.classList.add('walk');controls.enabled=false;
  camera.fov=68;camera.near=.2;camera.updateProjectionMatrix();camera.rotation.order='YXZ';tp(SPOTS[2][1]);$('#sheet').classList.remove('open');
  const h=$('#hint');h.textContent='ג׳ויסטיק לתנועה · גררו במסך כדי להסתכל';h.style.opacity=1;setTimeout(()=>{h.style.opacity=0;setTimeout(()=>{if(walk.on)live.showHint('ריצה: כפתור ״ריצה״ או Shift · נכנסים לבתים דרך הדלת',4500)},1200)},6000)}
function exitWalk(){live.duelStop();live.intOff();walk.on=false;live.avatar.visible=false;live.closeTalk();document.body.classList.remove('walk');controls.enabled=true;camera.fov=50;camera.near=.5;camera.updateProjectionMatrix();
  const P=walk.p;controls.target.set(P.x,P.y+3,P.z);live.fly([P.x+70,P.y+60,P.z+70,P.x,P.y+3,P.z])}
const cv0=new THREE.Vector3(),cv1=new THREE.Vector3();
function stepWalk(dt){if(walk.cine){const c=walk.cine;c.k+=dt;const ez=x=>x<.5?2*x*x:1-(-2*x+2)**2/2;
    const e=c.k<2.5?ez(c.k/2.5):c.k>c.dur-2.5?ez(Math.max(0,(c.dur-c.k)/2.5)):1;camera.position.lerpVectors(c.p0,c.p1,e);cv1.lerpVectors(c.l0,c.l1,e);camera.lookAt(cv1);
    if(c.k>=c.dur){walk.cine=null;c.cb()}return}const k=walk.keys;let f=walk.jy,s=walk.jx;
  if(k.KeyW||k.ArrowUp)f+=1;if(k.KeyS||k.ArrowDown)f-=1;if(k.KeyD)s+=1;if(k.KeyA)s-=1;
  if(k.ArrowLeft)walk.yaw+=1.8*dt;if(k.ArrowRight)walk.yaw-=1.8*dt;
  const len=Math.hypot(f,s);if(len>1){f/=len;s/=len}
  const run=walk.run||k.ShiftLeft||k.ShiftRight,sp=(live.RIDE?(run?17:9):(run?12:4.5))*dt;
  const fx=-Math.sin(walk.yaw),fz=-Math.cos(walk.yaw),rx=Math.cos(walk.yaw),rz=-Math.sin(walk.yaw);
  let dx=(fx*f+rx*s)*sp,dz=(fz*f+rz*s)*sp;const P=walk.p;if(live.RIDE&&Math.abs(P.x+dx)<252&&Math.abs(P.z+dz)<249.6){live.noRide();dx=dz=0}
  if(len>.05)walk.mvA=Math.atan2(dx,dz);
  live.updInt(P,performance.now()/1000);const x0=P.x,z0=P.z;if(Math.abs(dx)>1e-5&&!blocked(P.x,P.y,P.z,Math.sign(dx),0,Math.abs(dx))&&!live.hitP(P.x+dx,P.z,P.y))P.x+=dx;
  if(Math.abs(dz)>1e-5&&!blocked(P.x,P.y,P.z,0,Math.sign(dz),Math.abs(dz))&&!live.hitP(P.x,P.z+dz,P.y))P.z+=dz;
  if(P.x===x0&&P.z===z0&&Math.abs(dx)+Math.abs(dz)>1e-5)for(const a of[.45,-.45,.9,-.9]){const c=Math.cos(a),s=Math.sin(a),ex=(dx*c-dz*s)*c,ez=(dx*s+dz*c)*c,l=Math.hypot(ex,ez);if(!blocked(P.x,P.y,P.z,ex/l,ez/l,l)&&!live.hitP(P.x+ex,P.z+ez,P.y)){P.x+=ex;P.z+=ez;break}}
  P.x=clamp(P.x,-1350,1350);P.z=clamp(P.z,-1350,1350);
  const fI=live.intFloor(P.x,P.z),g=fI?fI.y:Math.max(groundAt(P.x,P.y,P.z),terrainY(P.x,P.z),CITY.streetY(P.x,P.z));
  if((walk.jump||k.Space)&&walk.ground){walk.vy=12;walk.ground=false}walk.jump=false;
  if(walk.vy<=0&&g>=P.y-.06){P.y+=(g-P.y)*Math.min(1,dt*14);if(Math.abs(g-P.y)<.02)P.y=g;walk.vy=0;walk.ground=true}
  else{walk.vy-=40*dt;P.y+=walk.vy*dt;walk.ground=false;if(P.y<g&&walk.vy<=0){P.y=g;walk.vy=0;walk.ground=true}}
  if(fI&&P.y>fI.top-3.4){P.y=Math.max(fI.y,fI.top-3.4);walk.vy=Math.min(0,walk.vy)}
  if(len>.1)walk.bob+=dt*(run?14:9);
  live.placeCamera(P,len>.1,dt)}
{const wc=$('#wchips');const ex=document.createElement('button');ex.className='chip go';ex.type='button';ex.textContent='יציאה מהליכה';ex.onclick=exitWalk;wc.appendChild(ex);
 {const b=document.createElement('button');b.className='chip';b.type='button';b.textContent='משימות';b.id='wqBtn';b.onclick=()=>live.openMissions();wc.appendChild(b)}
 {const b=document.createElement('button');b.className='chip';b.type='button';b.textContent='מבט: גוף ראשון';b.onclick=()=>{walk.tp=!walk.tp;b.textContent=walk.tp?'מבט: גוף ראשון':'מבט: גוף שלישי';walk.pitch=walk.tp?.1:0};wc.appendChild(b)}
 {const b=document.createElement('button');b.className='chip';b.type='button';b.textContent='קולות העיר';b.id='sndChip';b.onclick=()=>live.sndToggle();wc.appendChild(b)}
 SPOTS.forEach(([n,v])=>{const b=document.createElement('button');b.className='chip';b.type='button';b.textContent=n;b.onclick=()=>tp(v);wc.appendChild(b)})}
goBtn.onclick=enterWalk;
$('#jump').onclick=()=>{walk.jump=true};
$('#run').onclick=()=>{walk.run=!walk.run;$('#run').classList.toggle('on',walk.run)};
{const joy=$('#joy'),knob=$('#knob');let jid=null;
 const mv=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
   walk.jx=x;walk.jy=-y;knob.style.transform=`translate(${x*36}px,${y*36}px)`};
 joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);mv(e)});
 joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e)});
 const end=e=>{if(e.pointerId!==jid)return;jid=null;walk.jx=walk.jy=0;knob.style.transform=''};
 joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
 const cv=renderer.domElement;let lid=null,lx=0,ly=0;
 cv.addEventListener('pointerdown',e=>{if(!walk.on||lid!==null)return;lid=e.pointerId;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(lid)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;walk.yaw-=(e.clientX-lx)*.005;walk.pitch=clamp(walk.pitch-(e.clientY-ly)*.004,-1.3,1.3);lx=e.clientX;ly=e.clientY});
 const le=e=>{if(e.pointerId===lid)lid=null};cv.addEventListener('pointerup',le);cv.addEventListener('pointercancel',le);
 addEventListener('keydown',e=>{if(walk.on){walk.keys[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault()}});
 addEventListener('keyup',e=>{walk.keys[e.code]=false})}

export {blocked,clamp,enterWalk,groundAt,rc,solids,stepWalk,tp};
