// Houses you can walk into: doorways, furnished rooms, courtyards.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {$} from '../core/util.js';
import {camera,scene} from '../core/renderer.js';
import {DARK,M} from './materials.js';
import {H,terrainY} from './terrain.js';
import {CITY} from './city/core.js';
import {HLAMP,HOUSE_INFO,SV} from './landmark-houses.js';
import {NPCS} from '../actors/crowd.js';
import {HUM} from '../actors/humans.js';
import {clamp,rc,solids} from '../player/walk.js';
import {QUESTS,chime,doneQ,el,startQuest} from '../systems/missions.js';
import {HG,hitHouse} from '../player/avatar.js';
import {live,expose} from '../core/live.js';
expose({hitP,intFloor,intOff,updInt,get avatar(){return avatar},get AVARMS(){return AVARMS},set AVARMS(v){AVARMS=v},get talkN(){return talkN},set talkN(v){talkN=v},closeTalk,placeCamera});

/* ---------- houses you can walk into: open doorways, simple furnished rooms, courtyards ---------- */
const INT={h:null,g:null,t:-1,inside:false,lamp:null,mats:null};
const hLoc=(h,x,z)=>{const ex=x-h.x,ez=z-h.z;return[ex*h.dx+ez*h.dz,-ex*h.dz+ez*h.dx]};
const hWp=(h,u,v)=>[h.x+u*h.dx-v*h.dz,h.z+u*h.dz+v*h.dx];
function iRng(s){s|=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function iGround(h,u0,u1,v0,v1){let m=-1e9;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const p=hWp(h,u0+(u1-u0)*i/4,v0+(v1-v0)*j/4);m=Math.max(m,terrainY(p[0],p[1]),H(p[0],p[1]))}return m}
// furniture of one room; P collects boxes/meshes when building, obstacles always (same random sequence both times)
function furnish(h,R,P){const rr=iRng(h.seed*31+Math.round(R.v0*10)+7),rich=h.reg==='upper',{u0,u1,v0,v1,y}=R,du=R.door.u;
  const W=u1-u0,Dp=v1-v0,clearU=(a,b)=>b<du-2.2||a>du+2.2;
  // oil lamp on a wooden shelf on the back wall
  const lu=Math.abs(du-(u0+u1)/2)<1.5?(u0+u1)/2+(du>(u0+u1)/2?-1.8:1.8):(u0+u1)/2;
  P.box('wood',lu-.6,lu+.6,y+2.25,y+2.35,v1-.45,v1);P.box('clay',lu-.17,lu+.17,y+2.35,y+2.46,v1-.32,v1-.1);P.box('flame',lu-.04,lu+.04,y+2.46,y+2.64,v1-.26,v1-.18);
  P.lamp(lu,y+2.9,v1-1.2);
  // storage jars in the back corner away from the door
  const left=du>(u0+u1)/2,cu=left?u0+.8:u1-.8,dir=left?1:-1,nj=2+(rr()*3|0);
  for(let k=0;k<nj;k++){const u=cu+dir*k*1.05,s=.85+rr()*.3;P.mesh('jar','clay',u,y,v1-.75,s)}
  P.obs(Math.min(cu,cu+dir*(nj-1)*1.05)-.55,Math.max(cu,cu+dir*(nj-1)*1.05)+.55,v1-1.35,v1);
  // sleeping mats with a folded blanket and bolster along a side wall
  const ms=rr()<.5?-1:1,mu=ms<0?u0+.15:u1-2.15,mv0=Math.min(v1-4.4,v0+2.8),mv1=Math.min(v1-1.5,mv0+3.6);
  if(mv1-mv0>2){const cl=['cloth1','cloth2','cloth3'][rr()*3|0];P.box('mat',mu,mu+2,y,y+.12,mv0,mv1);P.box(cl,mu+.1,mu+1.9,y+.12,y+.3,mv1-1.2,mv1-.3);P.mesh('bolster',cl,mu+1,y+.3,mv0+.45,1)}
  // a low table with stone vessels and bread
  const tu=(u0+u1)/2+(du>(u0+u1)/2?-1:1)*Math.min(1.5,W*.12),tv=Math.min(v1-2.8,(v0+v1)/2+.6);
  if(tv-v0>2.6){P.box('wood',tu-1,tu+1,y+.62,y+.72,tv-.55,tv+.55);for(const a of[-.85,.85])for(const b of[-.42,.42])P.box('wood',tu+a-.06,tu+a+.06,y,y+.62,tv+b-.06,tv+b+.06);
    P.mesh('cup','sv',tu-.45,y+.72,tv,.55);P.mesh('cup','sv',tu+.1,y+.72,tv+.15,.45);P.mesh('bowl','clay',tu+.55,y+.72,tv-.1,1);P.mesh('bread','bread',tu+.55,y+.78,tv-.1,1);
    P.obs(tu-1.05,tu+1.05,tv-.6,tv+.6)}
  // the other side wall: a loom, or an oven with a hand mill
  const os=-ms,ou=os<0?u0:u1;
  if(W>7&&Dp>6&&rr()<.5){const lv=(v0+v1)/2+.4,a=lv-1.1,b=lv+1.1,uu=ou-os*.55;
    for(const vv of[a,b])P.box('wood',uu-.09,uu+.09,y,y+3.1,vv-.09,vv+.09);P.box('wood',uu-.1,uu+.1,y+2.85,y+3.0,a-.2,b+.2);P.box('wood',uu-.06,uu+.06,y+1.9,y+2,a,b);
    P.box(['cloth1','cloth2','cloth3'][rr()*3|0],uu-.025,uu+.025,y+1.95,y+2.85,a+.12,b-.12);P.box('thread',uu-.012,uu+.012,y+.7,y+1.95,a+.12,b-.12);
    for(let k=0;k<7;k++)P.mesh('weight','clay',uu,y+.62,a+.25+k*(b-a-.5)/6,1);
    P.obs(Math.min(uu,ou)-.3,Math.max(uu,ou)+.3,a-.3,b+.3)}
  else{const fu=ou-os*1.1,fv=v0+(clearU(fu-1,fu+1)?1.3:Math.min(v1-2,4.2));if(fv<v1-1.6){P.mesh('oven','clay',fu,y,fv,1);P.obs(fu-.95,fu+.95,fv-.95,fv+.95);
      if(fv+2.2<v1-1.2){P.mesh('mill','basalt',fu,y,fv+1.9,1);P.obs(fu-.6,fu+.6,fv+1.3,fv+2.5)}}}
  // a wealthy house of the Upper City: painted wall panels, a mosaic carpet and a chest of stone vessels
  if(rich){P.box('mosaic',(u0+u1)/2-Math.min(3,W/2-1.6),(u0+u1)/2+Math.min(3,W/2-1.6),y,y+.03,v0+1.6,Math.max(v0+2.6,v1-2.2));
    const band=(a,b,c,ax)=>{for(let s=a;s<b-.4;s+=2.4){const e=Math.min(b,s+2.4);if(ax==='u'){if(c<v0+.1&&!(e<du-1.2||s>du+1.2))continue;P.box('fresco',s+.06,e-.06,y+.5,y+2.1,c<v0+.1?c:c-.04,c<v0+.1?c+.04:c)}else P.box('fresco',c<u0+.1?c:c-.04,c<u0+.1?c+.04:c,y+.5,y+2.1,s+.06,e-.06)}};
    band(u0,u1,v1,'u');band(u0,u1,v0,'u');band(v0,v1,u0,'v');band(v0,v1,u1,'v');
    const cu2=left?u1-1.2:u0+1.2;P.box('wood',cu2-.55,cu2+.55,y,y+.8,v1-1.1,v1-.2);for(let k=0;k<3;k++)P.mesh('cup','sv',cu2-.35+k*.35,y+.8,v1-.65,.7+k*.15);P.obs(cu2-.6,cu2+.6,v1-1.15,v1)}}
function layoutOf(h){if(h._L!==undefined)return h._L;h._L=null;
  const w2=h.w/2,d2=h.d/2,L={rects:[],cam:[],obs:[],rooms:[],pass:null,dq:[],court:!!h.court,yardY:null};
  const room=(u0,u1,v0,v1,base,top,door)=>{const fl=Math.max(base,iGround(h,u0,u1,v0,v1)+.08);if(fl-base>1.1)return null;
    const ih=Math.min(h.SH-.4,top-fl-.7);if(ih<4.3||u1-u0<4||v1-v0<3.2)return null;
    const R={u0,u1,v0,v1,y:fl,ih,door,base};const dw=door.w/2-.36,dtop=Math.min(base+door.ht,fl+ih);
    L.rects.push({u0:u0+.36,u1:u1-.36,v0:v0+.36,v1:v1-.36,fl:()=>fl,top:fl+ih,in:1,rm:1});
    L.rects.push({u0:door.u-dw,u1:door.u+dw,v0:v0-1.75,v1:v0+.62,fl:(u,v)=>v<v0-.5?null:v>=v0?fl:base+(fl-base)*(v-v0+.5)/.5,top:dtop,ent:door.ent,in:1});
    L.cam.push([u0+.2,u1-.2,v0+.2,v1-.2,fl+.25,fl+ih-.25],[door.u-door.w/2+.15,door.u+door.w/2-.15,v0-.95,v0+.5,base+.2,dtop-.15]);
    {const a=door.u-door.w/2;L.obs.push([a-.3,a+.12,v0,v0+door.w-.12])}
    L.rooms.push(R);return R};
  if(!h.court){const vf=h.vf;if(!room(-w2+.5,w2-.5,vf+.5,d2-.5,h.gF,h.top,{u:h.du,w:2.1,ht:3.5,ent:!h.yard}))return null;
    if(h.yard){L.rects.push({u0:-w2+.85,u1:w2-.85,v0:-d2+.85,v1:vf-.3,fl:()=>null,top:1e9,in:0},{u0:h.du-.92,u1:h.du+.92,v0:-d2-1.75,v1:-d2+1.1,fl:()=>null,top:1e9,ent:1,in:0});
      L.cam.push([-w2+.2,w2-.2,-d2+.55,vf-.05,-1e9,1e9],[h.du-1.2,h.du+1.2,-d2-.6,-d2+.7,-1e9,1e9]);
      const g2=Math.max(h.gmin,h.gF),n=Math.ceil((h.top-g2)/.62),run=.72;if(n*run<h.w-4){const s0=h.du>0?-w2+.8:w2-.8-n*run;if(s0+n*run<h.du-1.2||s0>h.du+1.2)L.obs.push([s0,s0+n*run,vf-1.6,vf])}}}
  else{const t=h.t,ci=[-w2+t,w2-t,-d2+t,d2-t],gC=h.gC,gF=h.gF;if(Math.abs(gC-gF)>2.6||ci[1]-ci[0]<4||ci[3]-ci[2]<4)return null;
    const gu=Math.max(-w2+t*.5+1.5,Math.min(w2-t*.5-1.5,h.du*.6)),top=Math.max(gF+3.8,gC+3.4);
    L.pass={u:gu,v0:-d2,v1:-d2+t,gF,gC,top};
    L.rects.push({u0:gu-.84,u1:gu+.84,v0:-d2-1.75,v1:-d2+t+.9,fl:(u,v)=>v<-d2+.05?null:v>-d2+t?gC:gF+(gC-gF)*(v+d2)/t,top,ent:1,in:1});
    L.rects.push({u0:ci[0]+.36,u1:ci[1]-.36,v0:ci[2]+.36,v1:ci[3]-.36,fl:()=>gC,top:1e9,in:1,rm:1,ct:1});
    L.cam.push([gu-1.0,gu+1.0,-d2-.7,-d2+t+.6,Math.min(gF,gC)+.2,top-.15],[ci[0]+.2,ci[1]-.2,ci[2]+.2,ci[3]-.2,gC+.1,1e9]);
    L.obs.push([ci[0]+.75,ci[0]+2.45,ci[3]-2.45,ci[3]-.75],[ci[1]-2.3,ci[1]-.5,ci[2]+.6,ci[2]+2.4]);
    if(!h.noL){const n=Math.ceil((h.tL-gC)/.62),run=.72;if(n*run<ci[3]-ci[2]-2.5)L.obs.push([ci[0],ci[0]+1.5,ci[3]-1-n*run,ci[3]-1])}
    const ub=ci[0]+3.7;if(ub<ci[1]-1.6&&room(-w2+.5,w2-.5,d2-t+.5,d2-.5,gC,h.tB,{u:ub,w:2,ht:3.3}))L.dq.push({u:ub,v:d2-t-.07,y:gC,w:2,ht:3.3})}
  if(!L.rects.some(r=>r.ent))return null;
  const P={box(){},mesh(){},lamp(u,y,v){if(!L.lamp)L.lamp=[u,y,v]},obs:(a,b,c,d)=>L.obs.push([a,b,c,d])};for(const R of L.rooms)furnish(h,R,P);
  return h._L=L}
const inRects=(L,u,v)=>{for(const r of L.rects)if(u>r.u0&&u<r.u1&&v>r.v0&&v<r.v1)return r;return null};
const obsHit=(L,u,v)=>{for(const o of L.obs)if(u>o[0]-.35&&u<o[1]+.35&&v>o[2]-.35&&v<o[3]+.35)return true;return false};
// the player's collision test with houses: open doorways and rooms of the house you are at
function hitP(x,z,y){const A=INT.h;if(A&&A._L){const [u,v]=hLoc(A,x,z);if(inRects(A._L,u,v))return obsHit(A._L,u,v)||hitHouse(x,z,y,A.hb)}return hitHouse(x,z,y)}
function intFloor(x,z){const A=INT.h;if(!A||!A._L)return null;const [u,v]=hLoc(A,x,z);let f=null,top=1e9;
  for(const r of A._L.rects)if(u>r.u0&&u<r.u1&&v>r.v0&&v<r.v1){const q=r.fl(u,v);if(q!=null&&f==null)f=q;top=Math.min(top,r.top)}return f==null?null:{y:f,top}}
// is this a free spot for the follow camera (not inside a house's walls)?
function camFree(x,y,z){const A=INT.h;if(A&&A._L){const [u,v]=hLoc(A,x,z);for(const b of A._L.cam)if(u>b[0]&&u<b[1]&&v>b[2]&&v<b[3]&&y>b[4]&&y<b[5])return true}
  const Lc=HG.get(Math.floor(x/40)+','+Math.floor(z/40));if(!Lc)return true;
  for(const h of Lc){const top=h.hs?h.y1-3:h.y1;if(y>top+.25||(h.y0!==undefined&&y<h.y0-2.5))continue;const c=h.c??1,s=h.s??0,ex=x-h.x,ez=z-h.z;
    if(Math.abs(ex*c+ez*s)<h.w/2+.3&&Math.abs(-ex*s+ez*c)<h.d/2+.3)return false}return true}
const cS=new THREE.Vector3();
function camRoom(o,d,D){for(let s=.3;s<=D;s+=.3){cS.copy(o).addScaledVector(d,s);if(!camFree(cS.x,cS.y,cS.z))return Math.max(.55,s-.45)}return D}
function intMats(){if(INT.mats)return INT.mats;const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
  const mos=cv(256,256,(g,w)=>{g.fillStyle='#e8dcc4';g.fillRect(0,0,w,w);g.strokeStyle='#7a3b2a';g.lineWidth=10;g.strokeRect(14,14,w-28,w-28);g.strokeStyle='#30302c';g.lineWidth=5;g.strokeRect(34,34,w-68,w-68);
    g.fillStyle='#7a3b2a';for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g.beginPath();g.ellipse(128+Math.cos(a)*34,128+Math.sin(a)*34,26,9,a,0,7);g.fill()}g.fillStyle='#30302c';g.beginPath();g.arc(128,128,12,0,7);g.fill();
    g.fillStyle='rgba(0,0,0,.07)';for(let y=0;y<w;y+=4)for(let x=(y/4%2)*2;x<w;x+=4)g.fillRect(x,y,1,1)});
  const fre=cv(128,128,(g,w)=>{g.fillStyle='#a8372a';g.fillRect(0,0,w,w);g.fillStyle='#e0b85a';g.fillRect(10,10,w-20,w-20);g.fillStyle='#a8372a';g.fillRect(18,18,w-36,w-36);g.strokeStyle='#f1e6cf';g.lineWidth=3;g.strokeRect(30,30,w-60,w-60);
    g.fillStyle='rgba(30,20,10,.25)';g.beginPath();g.arc(64,64,12,0,7);g.fill()});
  const E={emissive:'#24180c'};
  return INT.mats={plas:M('#e3d7c0',{roughness:.95,...E}),floor:M('#9b8163',{roughness:1,...E}),stone:M('#d3c7b0',{roughness:.9,...E}),wood:M('#6d4a2c',{roughness:.9,...E}),clay:M('#a0603a',{roughness:.95,...E}),sv:SV,
    basalt:M('#4c4844',{roughness:.95}),mat:M('#b89d66',{roughness:1,...E}),cloth1:M('#7e3428',{roughness:1,...E}),cloth2:M('#39577a',{roughness:1,...E}),cloth3:M('#ae8746',{roughness:1,...E}),thread:M('#e6dcc6',{roughness:1,...E}),
    bread:M('#b07a3c',{roughness:1}),flame:M('#ffd27a',{emissive:'#ffb347',emissiveIntensity:3}),dark:DARK,mosaic:M('#ffffff',{map:mos,roughness:.8}),fresco:M('#ffffff',{map:fre,roughness:.9,...E})}}
const IGEO={};
function iGeo(k){if(IGEO[k])return IGEO[k];const V=a=>a.map(([x,y])=>new THREE.Vector2(x,y));let g;
  if(k==='jar')g=new THREE.LatheGeometry(V([[0,0],[.25,0],[.42,.35],[.46,.75],[.34,1.15],[.16,1.3],[.2,1.42],[0,1.42]]),12);
  else if(k==='cup')g=new THREE.LatheGeometry(V([[0,0],[.35,0],[.42,.25],[.38,.9],[.45,1.05],[0,1.05]]),12);
  else if(k==='bowl')g=new THREE.LatheGeometry(V([[0,0],[.15,0],[.3,.1],[.34,.16],[0,.16]]),12);
  else if(k==='bread')g=new THREE.SphereGeometry(.2,8,5).scale(1,.4,1);
  else if(k==='bolster')g=new THREE.CylinderGeometry(.16,.16,1.7,8).rotateZ(Math.PI/2).translate(0,.16,0);
  else if(k==='weight')g=new THREE.SphereGeometry(.08,6,4).scale(1,1.3,1);
  else if(k==='oven')g=mergeGeometries([new THREE.CylinderGeometry(.62,.85,.95,14).translate(0,.475,0),new THREE.TorusGeometry(.5,.08,5,14).rotateX(Math.PI/2).translate(0,.95,0)]);
  else if(k==='mill')g=mergeGeometries([new THREE.CylinderGeometry(.5,.55,.3,12).translate(0,.15,0),new THREE.CylinderGeometry(.44,.46,.2,12).translate(0,.4,0),new THREE.CylinderGeometry(.04,.04,.35,5).translate(.32,.6,0)]);
  return IGEO[k]=g}
function intBuild(h){const L=h._L,Mt=intMats(),G={};const add=(k,g)=>(G[k]||(G[k]=[])).push(g);
  const box=(k,u0,u1,y0,y1,v0,v1)=>{if(u1-u0<.005||y1-y0<.005||v1-v0<.005)return;const g=new THREE.BoxGeometry(u1-u0,y1-y0,v1-v0);
    if(k==='mosaic'||k==='fresco'){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(Math.max(u1-u0,v1-v0)/(k==='fresco'?2.3:6))),uv.getY(i))}
    add(k,g.translate((u0+u1)/2,(y0+y1)/2,(v0+v1)/2))};
  const P={box,mesh:(g,k,u,y,v,s)=>add(k,iGeo(g).clone().scale(s,s,s).translate(u,y,v)),lamp(){},obs(){}};
  for(const R of L.rooms){const {u0,u1,v0,v1,y,ih,door}=R,T=.3,yb=y-.3,yt=y+ih,fk=h.reg==='upper'?'stone':'floor';
    box(fk,u0-T,u1+T,y-.3,y+.01,v0-T,v1+T);box('plas',u0-T,u1+T,yt,yt+.3,v0-T,v1+T);
    for(let u=u0+1.1;u<u1-.5;u+=2.3)box('wood',u-.15,u+.15,yt-.3,yt,v0,v1);
    box('plas',u0-T,u0,yb,yt,v0-T,v1+T);box('plas',u1,u1+T,yb,yt,v0-T,v1+T);box('plas',u0,u1,yb,yt,v1,v1+T);
    const a=door.u-door.w/2,b=door.u+door.w/2,dt=Math.min(R.base+door.ht,yt);box('plas',u0,a,yb,yt,v0-T,v0);box('plas',b,u1,yb,yt,v0-T,v0);box('plas',a,b,dt,yt,v0-T,v0);
    box('wood',a-.18,a,yb,dt,v0-.04,v0+.04);box('wood',b,b+.18,yb,dt,v0-.04,v0+.04);box('wood',a-.18,b+.18,dt,dt+.2,v0-.05,v0+.05);
    if(y>R.base+.05)for(let k=0;k<2;k++)box('stone',a,b,R.base,R.base+(y-R.base)*(k+1)/2,v0-.5+k*.25,v0-.25+k*.25);
    // the wooden door, swung open into the room
    {const lw=door.w-.12,lh=Math.min(door.ht-.1,dt-y-.05),g=new THREE.BoxGeometry(lw,lh,.09).translate(lw/2,lh/2,0);const pos=g.attributes.position;
      const c=Math.cos(-1.74),s=Math.sin(-1.74);for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setXYZ(i,a+.06+x*c+z*s,y+pos.getY(i),v0+.12-x*s+z*c)}g.computeVertexNormals();add('wood',g)}
    furnish(h,R,P)}
  if(L.pass){const p=L.pass,a=p.u-1.2,b=p.u+1.2,n=Math.max(1,Math.ceil(Math.abs(p.gC-p.gF)/.3));
    for(let k=0;k<n;k++){const v0=p.v0+(p.v1-p.v0)*k/n,v1=p.v0+(p.v1-p.v0)*(k+1)/n,yy=p.gF+(p.gC-p.gF)*(k+.5)/n;box('stone',a,b,Math.min(p.gF,p.gC)-.4,yy+.02,v0,v1)}
    const y0=Math.min(p.gF,p.gC)-.4;box('plas',a-.3,a,y0,p.top+.3,p.v0+.05,p.v1-.05);box('plas',b,b+.3,y0,p.top+.3,p.v0+.05,p.v1-.05);box('plas',a-.3,b+.3,p.top,p.top+.3,p.v0+.05,p.v1-.05)}
  for(const q of L.dq){const g=new THREE.PlaneGeometry(q.w,q.ht).rotateY(Math.PI).translate(q.u,q.y+q.ht/2,q.v);add('dark',g)}
  const grp=new THREE.Group();for(const k in G){const m=new THREE.Mesh(mergeGeometries(G[k]),Mt[k]);m.receiveShadow=true;m.castShadow=false;grp.add(m)}
  grp.position.set(h.x,0,h.z);grp.rotation.y=Math.atan2(-h.dz,h.dx);return grp}
function intOn(h){INT.h=h;INT.inside=false;INT.g=intBuild(h);scene.add(INT.g);
  if(HLAMP&&h._L.lamp){INT.lamp={p:HLAMP.position.clone(),d:HLAMP.distance,i:HLAMP.intensity};const [u,y,v]=h._L.lamp,p=hWp(h,u,v);HLAMP.position.set(p[0],y,p[1]);HLAMP.distance=Math.max(h.w,h.d)+6;HLAMP.intensity=200}}
function intOff(){if(!INT.h)return;if(INT.g){scene.remove(INT.g);INT.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
  if(INT.lamp&&HLAMP){HLAMP.position.copy(INT.lamp.p);HLAMP.distance=INT.lamp.d;HLAMP.intensity=INT.lamp.i}INT.h=null;INT.g=null;INT.lamp=null;INT.inside=false}
const INT_TXT={house:'בית מגורים: מחצלות, כדי חרס ומנורת שמן',rich:'בית אמיד בעיר העליונה: ציורי קיר ופסיפס',court:'בית חצר: חצר משותפת, בור מים ותנור'};
function updInt(P,t){if(!live.walk.on||live.RIDE){if(INT.h)intOff();return}
  const A=INT.h;if(A){const [u,v]=hLoc(A,P.x,P.z),r=inRects(A._L,u,v);
    if(r){if(r.rm&&!INT.inside){INT.inside=true;if(INT.said!==A){INT.said=A;live.showHint(r.ct?INT_TXT.court:A.reg==='upper'?INT_TXT.rich:INT_TXT.house,4000)}}else if(!r.rm)INT.inside=false;return}}
  if(t-INT.t<.15)return;INT.t=t;
  const Lc=HG.get(Math.floor(P.x/40)+','+Math.floor(P.z/40));let best=null,bd=3.2;
  if(Lc)for(const e of Lc){const h=e.hs;if(!h)continue;const [u,v]=hLoc(h,P.x,P.z);if(Math.abs(u)>h.w/2+5||Math.abs(v)>h.d/2+5)continue;const L=layoutOf(h);if(!L)continue;
    for(const r of L.rects){if(!r.ent)continue;const d=Math.hypot(Math.max(r.u0-u,0,u-r.u1),Math.max(r.v0-v,0,v-r.v1));if(d<bd){bd=d;best=h}}}
  if(best===A)return;if(A&&!best){const [u,v]=hLoc(A,P.x,P.z);if(Math.abs(u)<A.w/2+8&&Math.abs(v)<A.d/2+8)return}
  if(A)intOff();if(best)intOn(best)}
const avatar=new THREE.Group();let AVARMS=()=>null;
avatar.add(HUM.solo({robe:'#2f5d8a',skin:'#c4936b',beard:'#3b2a1e',belt:'#7a4a24',cap:'#efe7d4',mantle:'#e9e3d4',Fx:(1<<0)|(1<<1)|(1<<3)|(1<<5)|(1<<6)|(1<<15)|(1<<16)|(1<<18)},avatar,{arms:()=>AVARMS(),ride:()=>!!live.RIDE}));
avatar.visible=false;scene.add(avatar);live.walk.tp=true;live.walk.ary=0;
const markTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#e2b552';g.beginPath();g.arc(32,32,28,0,7);g.fill();g.fillStyle='#1a130a';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',32,35);return new THREE.CanvasTexture(c)})();
let talked={};try{talked=JSON.parse(localStorage.getItem('temple-talked')||'{}')}catch(_){}
NPCS.forEach(N=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:markTex,depthTest:false,transparent:true}));s.scale.setScalar(1.1);s.position.set(N.p.x,N.p.y+4.4,N.p.z);s.renderOrder=5;s.visible=false;scene.add(s);N.mk=s});
let nearN=null,talkN=null;
function openTalk(N,i){talkN=N;document.body.classList.add('talking');const B=$('#talkBody');B.textContent='';B.appendChild(el('h3',N.n));
  if(i==null)B.appendChild(el('p',N.hi));else{const c=N.c[i];B.appendChild(el('p',c[1]));if(c[2])B.appendChild(el('div','מקור: '+c[2],'src'))}
  const bt=el('div',null,'btns');N.c.forEach((c,k)=>{if(k===i)return;const b=el('button',c[0]);b.type='button';b.onclick=()=>openTalk(N,k);bt.appendChild(b)});
  if(N.task){const q=QUESTS.find(q=>q.id===N.task);if(live.Q&&live.Q.q===q&&!live.Q.fin){}else if(doneQ[q.id])B.appendChild(el('div','תודה על העזרה!','src'));else{const tb=el('button','משימה: '+N.taskL,'task');tb.type='button';tb.onclick=()=>{closeTalk();startQuest(q);chime()};bt.appendChild(tb)}}
  const x=el('button','להתראות','bye');x.type='button';x.onclick=closeTalk;bt.appendChild(x);B.appendChild(bt);
  talked[N.id]=1;try{localStorage.setItem('temple-talked',JSON.stringify(talked))}catch(_){}
  const P=live.walk.p;N.p.ry=Math.atan2(P.x-N.p.x,P.z-N.p.z)}
function closeTalk(){talkN=null;document.body.classList.remove('talking')}
$('#talkBtn').onclick=()=>{if(nearN)openTalk(nearN)};
function talkTick(){const on=live.walk.on&&!live.walk.cine;let best=null,bd=4.5;
  NPCS.forEach(N=>{N.mk.visible=on&&(!talked[N.id]||(N.task&&!doneQ[N.task]&&!(live.Q&&!live.Q.fin)))&&!N.p.hide;if(!on||N.p.hide)return;const P=live.walk.p,d=Math.hypot(P.x-N.p.x,P.z-N.p.z);if(d<bd&&Math.abs(P.y-N.p.y)<3){bd=d;best=N}});
  if(best!==nearN){nearN=best;$('#talkBtn').textContent=best?'דברו עם '+best.n:'';$('#talkBtn').classList.toggle('show',!!best)}
  if(talkN&&talkN!=='info'&&(!on||Math.hypot(live.walk.p.x-talkN.p.x,live.walk.p.z-talkN.p.z)>8))closeTalk()}
// minimap
const mm=$('#mini'),mg=mm.getContext('2d');let mmT=0;
function drawMini(t){if(!live.walk.on||t-mmT<.15)return;mmT=t;const W=mm.width,S=W/520,P=live.walk.p,X=x=>(x-P.x)*S+W/2,Z=z=>(z-P.z)*S+W/2;
  mg.clearRect(0,0,W,W);mg.fillStyle='rgba(185,165,123,.9)';mg.fillRect(0,0,W,W);
  CITY.mini(mg,X,Z,S,W);
  mg.fillStyle='#e8dcc0';mg.fillRect(X(-250),Z(-250),500*S,500*S);mg.fillStyle='#f6f0e2';mg.fillRect(X(-220),Z(-215),357*S,165*S);
  mg.fillStyle='#ffffff';mg.fillRect(X(-194),Z(-182.5),100*S,100*S);mg.fillStyle='#e3b54c';mg.fillRect(X(-94),Z(-182.5),2,100*S);
  mg.fillStyle='#3d7f8c';mg.fillRect(X(10),Z(785),60*S,30*S);
  for(const h of HOUSE_INFO){mg.fillStyle='#7a4a24';mg.fillRect(X(h.r[0]),Z(h.r[2]),(h.r[1]-h.r[0])*S,(h.r[3]-h.r[2])*S)}
  NPCS.forEach(N=>{if(N.p.hide)return;const tk=N.task&&!doneQ[N.task];mg.fillStyle=tk?'#d9573b':'#e2b552';mg.beginPath();mg.arc(X(N.p.x),Z(N.p.z),tk?4.5:3,0,7);mg.fill();if(tk){mg.fillStyle='#fff';mg.font='bold 8px sans-serif';mg.textAlign='center';mg.fillText('!',X(N.p.x),Z(N.p.z)+3)}});
  if(live.Q&&!live.Q.fin&&!live.Q.reward){const st=live.Q.q.hunt?null:live.Q.q.steps[live.Q.i];if(st&&st.p){mg.fillStyle='#d9573b';mg.beginPath();mg.arc(Math.max(4,Math.min(W-4,X(st.p[0]))),Math.max(4,Math.min(W-4,Z(st.p[2]))),4,0,7);mg.fill()}}
  live.colMini(mg,X,Z,W);
  mg.save();mg.translate(W/2,W/2);mg.rotate(-live.walk.yaw);mg.fillStyle='#1a130a';mg.beginPath();mg.moveTo(0,-7);mg.lineTo(5,6);mg.lineTo(0,3);mg.lineTo(-5,6);mg.closePath();mg.fill();mg.restore();
  mg.strokeStyle='rgba(0,0,0,.4)';mg.strokeRect(.5,.5,W-1,W-1)}
const camV=new THREE.Vector3(),headV=new THREE.Vector3(),dirV=new THREE.Vector3();
function placeCamera(P,moving,dt){avatar.visible=live.walk.tp;const ry=live.RIDE?1.25:0;
  if(moving)live.walk.ary+=Math.atan2(Math.sin(live.walk.mvA-live.walk.ary),Math.cos(live.walk.mvA-live.walk.ary))*Math.min(1,dt*10);
  if(!live.walk.tp){camera.position.set(P.x,P.y+3.3+ry+Math.sin(live.walk.bob)*.07,P.z);camera.rotation.set(live.walk.pitch,live.walk.yaw,0);return}
  const bob=moving?Math.abs(Math.sin(live.walk.bob))*.12:0;avatar.position.set(P.x,P.y+bob+ry,P.z);avatar.rotation.set(0,live.walk.ary,moving?Math.sin(live.walk.bob)*.04:0);
  const cp=clamp(.28-live.walk.pitch,-.35,1.25),D=live.RIDE?9:7.5,hy=P.y+3+ry;live.walk.hy=live.walk.hy==null||Math.abs(live.walk.hy-hy)>3?hy:live.walk.hy+(hy-live.walk.hy)*Math.min(1,dt*12);headV.set(P.x,live.walk.hy,P.z);
  dirV.set(Math.sin(live.walk.yaw)*Math.cos(cp),Math.sin(cp),Math.cos(live.walk.yaw)*Math.cos(cp));rc.set(headV,dirV);rc.far=D;
  const h=rc.intersectObjects(solids,false)[0];let d=h?Math.max(.8,h.distance-.5):D;d=Math.min(d,camRoom(headV,dirV,d));
  live.walk.camD=live.walk.camD==null||d<live.walk.camD?d:live.walk.camD+(d-live.walk.camD)*Math.min(1,dt*2.5);if(live.walk.camD<1.05)avatar.visible=false;
  camV.copy(headV).addScaledVector(dirV,live.walk.camD);camera.position.copy(camV);camera.lookAt(headV.x,headV.y+.2,headV.z)}

export {drawMini,talkTick};
