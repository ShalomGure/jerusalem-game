// The Temple service by the clock (Mishnah Tamid, Yoma, Sukkah 5:5).
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {$} from '../core/util.js';
import {camera,scene} from '../core/renderer.js';
import {BRONZE,M,WOOD} from '../world/materials.js';
import {inst} from '../world/helpers.js';
import {CITY} from '../world/city/core.js';
import {SVB,SVG,SVK,SVX,levites,people,turn} from '../actors/crowd.js';
import {sheepG} from '../actors/humans.js';
import {setTime} from '../world/sky.js';
import {tagsEl} from '../ui/hotspots.js';
import {timeIn} from '../ui/controls.js';
import {blocked,groundAt,rc,solids,tp} from '../player/walk.js';
import {fireMat} from './siege.js';
import {NIGHT} from './npc-quests.js';
import {live,expose} from '../core/live.js';
expose({sndToggle});

/* ---------- the Temple service by the clock (Mishnah Tamid, Yoma, Sukkah 5:5, Middot 1; Josephus) ---------- */
const SVS={open:false,snd:false,fire:1,T:0,dt:0,t:0};
const SVclamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SVDAY=new Date().getDay();
const SVWD=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'][SVDAY];
const SVPS=[['כד','לה\' הארץ ומלואה'],['מח','גדול ה\' ומהולל מאד'],['פב','אלהים נצב בעדת אל'],['צד','אל נקמות ה\''],['פא','הרנינו לאלהים עוזנו'],['צג','ה\' מלך גאות לבש'],['צב','מזמור שיר ליום השבת']][SVDAY];
const rampY=z=>16+(-84-z)/34*9;
// --- keyframe routes: [t,x,y,z,ry]
function RT(t0,x,y,z,ry){const k=[[t0,x,y,z,ry]];let t=t0,cx=x,cy=y,cz=z;
  const o={k,go(nx,ny,nz,sp=2.4){t+=Math.hypot(nx-cx,nz-cz,(ny-cy)*.6)/sp;k.push([t,nx,ny,nz]);cx=nx;cy=ny;cz=nz;return o},
    wait(d,ry){t+=d;k.push([t,cx,cy,cz,ry]);return o},until(t2,ry){t=Math.max(t,t2);k.push([t,cx,cy,cz,ry]);return o},get t(){return t}};return o}
const SVused=new Set();
function use(p){p.hide=false;SVused.add(p);return p}
function K(p,T,keys){use(p);let i=0;while(i<keys.length-1&&T>=keys[i+1][0])i++;const a=keys[i],b=keys[i+1];let mv=0,ry=null;
  if(!b||T<=a[0]){p.x=a[1];p.y=a[2];p.z=a[3];ry=a[4]}
  else{const f=(T-a[0])/(b[0]-a[0]),dx=b[1]-a[1],dz=b[3]-a[3];p.x=a[1]+dx*f;p.y=a[2]+(b[2]-a[2])*f;p.z=a[3]+dz*f;
    if(dx*dx+dz*dz>.01){const sp=Math.hypot(dx,dz)/(b[0]-a[0]);mv=sp>3.4?1.35:1;ry=Math.atan2(dx,dz)}else ry=b[4]??a[4]}
  if(ry!=null){if(mv)turn(p,ry,SVS.dt*1.6);else turn(p,ry,SVS.dt*.8)}
  p.svm=mv;p.H.pose=0;p.a1=p.a2=0;return mv}
function atP(p,x,y,z,ry){use(p);p.x=x;p.y=y;p.z=z;turn(p,ry,SVS.dt);p.svm=0;p.H.pose=0;p.a1=p.a2=0}
const arms=(p,a1,a2)=>{p.H.pose=3;p.a1=a1;p.a2=a2};
const bow=(p,b)=>{p.H.pose=4+SVclamp(b,0,1);p.svm=0};
const winT=(T,a,b,r=.6)=>SVclamp(Math.min((T-a)/r,(b-T)/r),0,1);
// --- body points (follow the bow), hands, items
const _v=new THREE.Vector3(),_sd=new THREE.Vector3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4(),_s=new THREE.Vector3(),ZAX=new THREE.Vector3(0,0,1),YAX=new THREE.Vector3(0,1,0);
function bodyW(p,lp,out){let lx=lp[0],ly=lp[1],lz=lp[2];if(p.H.pose>3.5){const bw=SVclamp(p.H.pose-4,0,1),a=1.2*bw,c=Math.cos(a),s=Math.sin(a),y0=ly-1.55;ly=c*y0-s*lz+1.55-1.05*bw;lz=s*y0+c*lz}
  const c=Math.cos(p.ry),s=Math.sin(p.ry),k=p.sc||1;return out.set(p.x+(c*lx+s*lz)*k,p.y+ly*k,p.z+(-s*lx+c*lz)*k)}
const hand=(side,a)=>[side*.43,2.52-1.1*Math.cos(a)-.18*Math.sin(a),-1.1*Math.sin(a)+.18*Math.cos(a)];
const SVI={};
function mkItem(name,geo,mat,n,shadow=true){const im=new THREE.InstancedMesh(geo,mat,n);im.count=0;im.frustumCulled=false;im.castShadow=shadow;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(im);SVI[name]={im,n,u:0}}
function item(name,p,lp,ld,sc=1){const I=SVI[name];if(!I||I.u>=I.n)return;
  if(p){bodyW(p,lp,_v);_q2.setFromAxisAngle(YAX,p.ry);if(ld){_sd.set(ld[0],ld[1],ld[2]).normalize();_q.setFromUnitVectors(ZAX,_sd);_q2.multiply(_q)}}
  else{_v.set(lp[0],lp[1],lp[2]);if(ld){_sd.set(ld[0],ld[1],ld[2]).normalize();_q2.setFromUnitVectors(ZAX,_sd)}else _q2.identity()}
  _m.compose(_v,_q2,_s.setScalar(sc));I.im.setMatrixAt(I.u++,_m)}
const SILVER=M('#dfe3e6',{metalness:.9,roughness:.25}),GOLDI=M('#d8b04a',{metalness:.9,roughness:.3});
mkItem('trumpet',mergeGeometries([new THREE.CylinderGeometry(.24,.035,1.7,12,1,true).rotateX(Math.PI/2).translate(0,0,.95),new THREE.CylinderGeometry(.05,.05,.12,8).rotateX(Math.PI/2).translate(0,0,.06),new THREE.TorusGeometry(.24,.025,5,14).translate(0,0,1.8)]),SILVER,3);
mkItem('shovel',mergeGeometries([new THREE.CylinderGeometry(.035,.035,1.3,6).rotateX(Math.PI/2).translate(0,0,.65),new THREE.BoxGeometry(.5,.08,.55).translate(0,0,1.5)]),SILVER,2);
mkItem('log',new THREE.BoxGeometry(.45,.45,2.4),WOOD,8);
mkItem('limb',new THREE.SphereGeometry(.42,8,6).scale(1,.75,1.5),M('#a8473a',{roughness:.6}),10);
mkItem('bowl',new THREE.CylinderGeometry(.34,.2,.28,14),GOLDI,4);
mkItem('cloth',new THREE.BoxGeometry(.9,.02,1.1).translate(0,0,.55),M('#f6f2e6',{side:THREE.DoubleSide}),1);
mkItem('cymbal',new THREE.CylinderGeometry(.32,.32,.04,16).rotateX(Math.PI/2),BRONZE,2);
mkItem('torch',new THREE.CylinderGeometry(.08,.06,1.4,6).rotateX(Math.PI/2).translate(0,0,.5),WOOD,10);
mkItem('staff',new THREE.CylinderGeometry(.05,.05,3,5).rotateX(Math.PI/2).translate(0,0,.4),WOOD,1);
const SVfl=[];for(let i=0;i<10;i++){const s=new THREE.Sprite(fireMat);s.scale.setScalar(1.8);s.visible=false;scene.add(s);SVfl.push(s)}let SVfu=0;
const smokeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const SVsm=[];for(let i=0;i<9;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:0xf2efe6,transparent:true,opacity:.5,depthWrite:false}));s.visible=false;scene.add(s);SVsm.push(s)}
const lamb=new THREE.Mesh(sheepG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));lamb.castShadow=true;lamb.visible=false;scene.add(lamb);
// the heap of ash in the middle of the altar (Tamid 2:2) and the place east of the ramp where the ashes are put (Tamid 1:4)
{const h=new THREE.Mesh(new THREE.ConeGeometry(2.6,1.5,12),M('#8d8882',{roughness:1}));h.position.set(-63,25.7,-139);scene.add(h);
 const d=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,.12,10),M('#55504a',{roughness:1}));d.position.set(-46.2,16.06,-96);scene.add(d)}
// two harps beside the ten lyres (Arakhin 2:3)
levites.harp=inst(mergeGeometries([new THREE.BoxGeometry(.55,.12,.14),new THREE.CylinderGeometry(.04,.04,1.5,5).translate(-.24,.75,0),new THREE.CylinderGeometry(.035,.035,1.6,5).rotateZ(-.33).translate(.03,.78,0)].map(g=>g.toNonIndexed())),M('#7a4a22',{roughness:.7}),levites.slice(10),(d,p)=>{d.position.set(p.x+.55,p.y+.95,p.z);d.rotation.set(0,Math.PI/2,0)},false);
function fireAt(p,lp){const s=SVfl[SVfu++];if(!s)return;bodyW(p,lp,s.position);s.visible=true;s.scale.setScalar(1.6+.35*Math.sin(SVS.t*11+SVfu))}
// carry in both arms, hold in the right hand, torch, trumpet
const carry=(p,name)=>{p.H.pose=1;item(name,p,[0,1.95,.95],name==='log'?[1,0,0]:null)};
const holdR=(p,name,a=-.9)=>{arms(p,p.a1||0,a);item(name,p,hand(-1,a),[0,-.25,1])};
const torch=p=>{arms(p,p.a1||0,-.9);const h=hand(-1,-.9);item('torch',p,h,[0,1,.18]);fireAt(p,[h[0],h[1]+1.35,h[2]+.25])};
const MOUTH=[0,2.88,.24];
function trumpetOf(p,blow){const a=blow?-1.35:-.45;arms(p,blow?-1.25:0,a);const h=hand(-1,a);
  if(blow)item('trumpet',p,MOUTH,[h[0]-MOUTH[0],h[1]-MOUTH[1],h[2]-MOUTH[2]]);else item('trumpet',p,[h[0],h[1]+.5,h[2]-.1],[0,-1,.15])}
const SVcrowd=people.filter(p=>p.zk==='yisrael'||p.zk==='nashim');
const SVroute=people.filter(p=>p.path&&!p.route&&p.priest),SVpri=people.filter(p=>p.zk==='priests');SVpri.forEach((p,i)=>p.keep=i%6===0);
SVcrowd.forEach(p=>p.pose0=p.H.pose);levites.forEach(p=>p.pose0=p.H.pose);
let SVbowWas=false;
function crowdBow(b){if(b>0){SVbowWas=true;for(const p of SVcrowd){p.bowing=1;p.H.pose=4+b}}else if(SVbowWas){SVbowWas=false;for(const p of SVcrowd){p.bowing=0;p.H.pose=p.pose0}}}
// --- choreography of each part
const PRS=SVK,ALT=[-56,25,-126];
// 1. the crier and the two groups with torches (Tamid 1:3)
const svTorch=(()=>{const A=RT(0,-160,16,-197,Math.PI/2).wait(8).go(-34,16,-197,2.1).go(-34,16,-87,2.1).until(124,Math.PI),
  B=RT(0,-160,16,-197,-Math.PI/2).wait(8).go(-200,16,-197,3).go(-200,16,-70,3).go(-38,16,-70,3.2).go(-36,16,-80,3).until(124,0);return[A.k,B.k]})();
function ph1(T){const[A,B]=svTorch;for(let j=0;j<3;j++){const pa=PRS[j],pb=PRS[3+j];K(pa,T-j*.9,A);K(pb,T-j*.9,B);if(j===0){torch(pa);torch(pb)}}
  const c=SVX.crier;atP(c,-30.8,17.5,-92,Math.PI/2);if(winT(T,3,7,.4)>0||winT(T,40,44,.4)>0)c.H.pose=2;guards(T)}
// 2. terumat hadeshen (Tamid 1:4)
const svTD=RT(0,-92,16,-104,Math.PI/2).go(-80,16,-116,2.4).wait(5,-Math.PI/2).go(-72,16,-90,2.6).go(-66,16,-82,2.6).go(-58,16,-82.5,2.6).go(-56,25,-118,2.6).go(-56,25,-126,2.6).wait(4,Math.PI).go(-56,25,-118,2.6).go(-56,16,-82.5,2.6).go(-46,16,-82.5,2.6).go(-46.5,16,-93,2.6).wait(3,Math.PI).k;
function ph2(T){const p=PRS[0],k=svTD;K(p,T,k);if(T>k[1][0]&&T<k[2][0])p.H.pose=1;if(T>=k[2][0])holdR(p,'shovel');if(T>k[7][0]&&T<k[8][0])bow(p,.55);if(T>k[12][0])bow(p,.6);guards(T)}
// 3. the brothers run up, rake the ash and lay the wood; the fire is lit (Tamid 2:1-5)
const svMA=[0,1,2,3,4].map(j=>RT(0,-76,16,-100-j*2,Math.PI/2).go(-70,16,-82,4.2).go(-58,16,-82.5,4.2).go(-56+(j-2)*1.5,25,-118,3.6).go(-62+j*3,25,-128-(j%2)*6,2.4).until(60).k);
const svLG=[0,1,2,3].map(j=>RT(0,-78,16,-76+j*2,0).wait(4+j*2.5).go(-60,16,-82,2.4).go(-57,25,-118,2.4).go(-60+j*2.2,25,-127,2.4).wait(2.5,Math.PI).go(-57,25,-118,2.4).go(-57,16,-86,2.4).until(60).k);
function ph3(T){svMA.forEach((k,j)=>{const p=PRS[1+j];K(p,T,k);if(T>k[4][0]){arms(p,-1+.35*Math.sin(SVS.t*4+j),-1.1+.35*Math.sin(SVS.t*4+j+1.3));item('shovel',p,hand(-1,p.a2),[0,-.6,1])}});
  svLG.forEach((k,j)=>{const p=PRS[6+j];K(p,T,k);const tl=k[4][0];if(T<tl)carry(p,'log');else if(T<tl+.3)p.H.pose=2});
  SVS.fire=1+.6*winT(T,38,56,3);guards(T)}
// 4. the lottery at the Chamber of Hewn Stone (Tamid 3:1, Yoma 2:1-3)
function ph4(T){for(let j=0;j<12;j++){const a=j/12*Math.PI*2,p=PRS[j];atP(p,-122+Math.cos(a)*4.6,16,-77+Math.sin(a)*4.6,Math.atan2(-Math.cos(a),-Math.sin(a)));if(T>5)arms(p,-1.35,0)}
  const m=SVX.t3;atP(m,-122,16,-77,0);m.ry=T*.5;arms(m,-1.4,0);if(winT(T,2,5,.3)>0)m.H.pose=2;guards(T)}
// 5. barkai (Tamid 3:2)
function ph5(T){const w=SVX.watch;atP(w,-15.5,52,-134,Math.PI/2+.5);if(winT(T,7,12,.4)>0)w.H.pose=2;
  const m=SVX.t3;atP(m,-36,16,-128,Math.PI/2);if(T>4&&T<7)m.H.pose=2;guards(T)}
// 6. the gates open, three blasts (Sukkah 5:5)
function ph6(T){const a=SVX.t1,b=SVX.t2;atP(a,-21.5,13.5,-127,Math.PI/2);atP(b,-21.5,13.5,-138,Math.PI/2);const bl=T>4&&T<9;trumpetOf(a,bl);trumpetOf(b,bl)}
// 7. slaughter, blood, the inner altar and lamps, the limbs to the ramp (Tamid 3-4)
function svSl(ox){const R={};
  R.lead=RT(0,-80+ox,16,-197,Math.PI/2).go(-70+ox,16,-174.5,2.2).wait(3,Math.PI/2).go(-73+ox,16,-170,1.6).until(70,Math.PI/2).k;
  R.sl=RT(0,-60+ox,16,-186,0).until(6,0).go(-66.6+ox,16,-172.6,2).until(19,-Math.PI/2).go(-66+ox,16,-188.4,2).until(35,Math.PI).go(-62+ox,16,-186,2).until(70,Math.PI).k;
  R.bl=(RT(0,ox?-46:-62,16,-170,0).until(15).go(-38.5,16,-150.5,2.4).wait(2.4,-Math.PI*.75).go(-74,16,-150.5,2.4).go(-73.5,16,-113.5,2.4).wait(2.4,-Math.PI/4).go(-66,16,-114.2,2.4).until(70,Math.PI)).k;
  R.sp=[R.bl[2][0],R.bl[5][0]];R.pour=R.bl[R.bl.length-2][0];
  R.hk=[0,1].map(j=>RT(0,-78,16,-141+j*16,-Math.PI/2).until(22).go(-82,16,-131+j*5,2.2).go(-96,22,-131+j*5,2.2).go(-112,22,-133+j*5,2.2).until(50,-Math.PI/2).go(-96,22,-131+j*5,2.2).go(-88.5,19.5,-136+j*7,2.2).until(70,Math.PI/2).k);
  R.lb=[0,1,2,3,4,5].map(j=>RT(0,-64+j*2.2,16,-183,Math.PI).until(30+j*1.1).go(-76,16,-152,3).go(-76,16,-104,3).go(-66.5,16,-88-j*2.2,3).wait(.8,Math.PI/2).until(70,Math.PI/2).k);
  return R}
const SL=[svSl(0),svSl(24)];
const pileP=j=>[-61.5,rampY(-88-j*2.2)+.35,-88-j*2.2];
function ph7(T,R,ox){const[a,b]=[PRS[0],PRS[1]];
  K(PRS[10],T,R.lead);K(a,T,R.sl);K(b,T,R.bl);
  if(T>13.5&&T<18.5)bow(a,.7);if(T>27&&T<35)arms(a,-1.2+.35*Math.sin(SVS.t*5),-1.3+.35*Math.sin(SVS.t*5+1.7));
  if(T>15)holdR(b,'bowl',-.85);for(const s of R.sp)if(T>s&&T<s+2.4)arms(b,0,-1.2+.5*Math.sin((T-s)*7));if(T>R.pour&&T<R.pour+3)bow(b,.5);
  // the lamb: led, bound with its head to the south, then hung on a hook
  lamb.visible=T<34;if(T<12){const l=PRS[10];lamb.position.set(l.x+Math.sin(l.ry)*1.6,16,l.z+Math.cos(l.ry)*1.6);lamb.rotation.set(0,l.ry,0)}
  else if(T<20){lamb.position.set(-68.4+ox,16.5,-174.4);lamb.rotation.set(0,0,T<13?0:Math.PI/2)}
  else{lamb.position.set(-66+ox,17.6,-190.9);lamb.rotation.set(Math.PI/2,0,0)}
  R.hk.forEach((k,j)=>{const p=PRS[2+j];K(p,T,k);p.H.pose=1;item('bowl',p,[0,1.95,.95])});
  R.lb.forEach((k,j)=>{const p=PRS[4+j];K(p,T,k);const ta=k[4][0];if(T>k[1][0]&&T<ta)carry(p,'limb')});
  pile(T,R)}
function pile(T,R,pick){for(let j=0;j<6;j++){const ta=R?R.lb[j][4][0]:-1;if(R&&T<ta)continue;if(pick&&T>pick[j])continue;item('limb',null,pileP(j),[1,0,.2])}}
// 8. Shema in the Chamber of Hewn Stone (Tamid 5:1)
function ph8(T){for(let j=0;j<12;j++){const p=PRS[j];atP(p,-131+(j%6)*2.3,16,-79.5-(j/6|0)*2.6,0)}const m=SVX.t3;atP(m,-125,16,-73.5,Math.PI);if(winT(T,2,5,.3)>0)m.H.pose=2;pile(99)}
// 9. incense; the magrefa is thrown between the porch and the altar (Tamid 5:4-6, 6:1-3)
const svIN=[0,1].map(j=>RT(0,-67,16,-96-j*2,0).go(-78,16,-122+j*2,2.6).go(-82,16,-128+j*2,2.6).go(-96,22,-128+j*2,2.4).go(-114,22,-130+j*2,2.4).until(38,-Math.PI/2).go(-96,22,-129+j*2,2.4).go(-88.5,19.5,-130+j*4,2.4).wait(1,Math.PI/2).until(50,Math.PI/2).k);
const svIH=[0,1].map(j=>RT(0,-84,16,-138+j*12,Math.PI/2).go(-82,16,-136+j*8,2.4).go(-96,22,-136+j*8,2.4).go(-114,22,-136+j*8,2.4).wait(3).go(-96,22,-136+j*8,2.4).go(-88.5,19.5,-140+j*16,2.4).until(50,Math.PI/2).k);
function ph9(T){svIN.forEach((k,j)=>{const p=PRS[j];K(p,T,k);if(j===0)holdR(p,'shovel',-.8);else{p.H.pose=1;item('bowl',p,[0,1.95,.95])}});
  svIH.forEach((k,j)=>K(PRS[3+j],T,k));const m=PRS[2];atP(m,-76,16,-133,Math.PI/2);if(T>7&&T<8.2)m.H.pose=2;
  const sm=winT(T,31,50,3);SVsm.forEach((s,i)=>{const a=((SVS.t*.12+i/SVsm.length)%1);s.visible=sm>0;s.position.set(-104+Math.sin(i*2.1+SVS.t*.3)*2,25+a*28,-132.5+Math.cos(i*1.7)*5);s.scale.setScalar((3+a*9));s.material.opacity=.42*sm*(1-a)});pile(99)}
// 10. the priestly blessing on the steps of the porch (Tamid 7:2, Sotah 7:6)
function ph10(T){for(let j=0;j<12;j++){const p=PRS[j],top=j<9;atP(p,top?-90.5:-86.5,top?20.5:18.5,top?-144+j*2.9:-139+(j-9)*6.5,Math.PI/2);
    const r=winT(T,3,26,1.2);if(r>0)arms(p,-2.75*r,-2.75*r)}pile(99)}
// 11. the limbs go up to the fire (Tamid 4:3, 7:3; Yoma 2:3)
const svUP=[0,1,2,3,4,5,6,7].map(j=>{const[x,y,z]=j<6?pileP(j):[-67,16,-96-(j-6)*2];return RT(0,x-4.6,16,z,Math.PI/2).wait(1+j*1.5).go(-66,16,-82,2.4).go(-58,16,-82.5,2.4).go(-57+(j%3)*1.5,25,-118,2.4).go(-62+(j%4)*3.5,25,-124.5,2.4).wait(1.4,Math.PI).go(-57,25,-118,2.4).until(60,0).k});
function ph11(T){const pick=[];svUP.forEach((k,j)=>{const p=PRS[j];K(p,T,k);const tp0=k[1][0],tt=k[5][0];if(j<6)pick.push(tp0);
    if(T>tp0&&T<tt){if(j<6)carry(p,'limb');else{p.H.pose=1;item('bowl',p,[0,1.95,.95])}}else if(T>=tt&&T<tt+1.2)p.H.pose=2;
    SVS.fire=Math.max(SVS.fire,1+.7*SVclamp(1-(T-tt)/4,0,1)*(T>tt?1:0))});
  const w=PRS[8];atP(w,-58,16,-81,Math.PI);w.H.pose=1;item('bowl',w,[0,1.95,.95]);pile(T,null,pick)}
// 12. the libation and the song of the day (Tamid 7:3-4, Arakhin 2:3-6)
const svTR=[0,1].map(j=>RT(0,-67,16,-94.5-j*4.5,Math.PI/2).wait(7).go(-67,16,-82,3).go(-44,16,-80,3).go(-38,16,-112,3).go(-37,16,-118.5-j*5,3).until(80,-Math.PI/2).k);
const svLIB=RT(0,-58,16,-81,Math.PI).until(10).go(-56,16,-83,2.2).go(-56,25,-118,2.2).go(-68.5,25,-120.8,2.2).until(80,-.8).k;
const SONG=[37,50,63];
function song(T,sg=true){const a=SVX.t1,b=SVX.t2;K(a,T,svTR[0]);K(b,T,svTR[1]);const tb=T>2&&T<6.6||SONG.some(s=>T>s+9&&T<s+13);trumpetOf(a,tb);trumpetOf(b,tb);
  const L=PRS[8];K(L,T,svLIB);if(T<37){L.H.pose=1;item('bowl',L,[0,1.95,.95])}else if(T<41){bow(L,.45);item('bowl',L,[0,1.95,.95])}
  const s=SVX.segan;atP(s,-65.8,25,-119.4,Math.PI/2);const wv=T>34&&T<38;const a1=wv?-2.6+.35*Math.sin(SVS.t*9):0;arms(s,a1,0);item('cloth',s,hand(1,a1),wv?[Math.sin(SVS.t*9)*.5,-1,.3]:[0,-1,.05]);
  const z=SVX.ba;atP(z,-37,16,-121,-Math.PI/2);const cl=T>36&&T<37.4,ca=-1.0,h1=hand(1,ca),h2=hand(-1,ca),g=cl?.36*Math.max(0,Math.sin((T-36)*9)):0;
  arms(z,ca,ca);item('cymbal',z,[h1[0]-g,h1[1],h1[2]]);item('cymbal',z,[h2[0]+g,h2[1],h2[2]]);
  const sing=sg&&SONG.some(s=>T>s&&T<s+9);levites.forEach((p,i)=>{use(p);if(sing)arms(p,-.75+.13*Math.sin(SVS.t*7+i),-.85+.06*Math.sin(SVS.t*3+i));else{p.H.pose=p.pose0;p.a1=p.a2=0}});
  SVB.forEach(p=>{use(p);p.H.pose=0});let bw=0;for(const s of SONG)bw=Math.max(bw,winT(T,s+9.6,s+13.2,.8));crowdBow(bw*.95)}
// the rest of the day: the Levite watch atP night, Ish Har HaBayit, the trumpeter on the corner
function guards(T){SVG.forEach(p=>{use(p);p.H.pose=0});[[-110,16,-66,0],[-60,16,-199,Math.PI],[-160,16,-199,Math.PI]].forEach(([x,y,z,r],j)=>{if(!SVused.has(PRS[9+j]))atP(PRS[9+j],x,y,z,r)})}
const PATROL=[[-214,6,-210],[132,6,-210],[132,6,-55],[-214,6,-55]];const PLEN=PATROL.reduce((s,p,i)=>{const q=PATROL[(i+1)%4];return s+Math.hypot(q[0]-p[0],q[2]-p[2])},0);
function patrolAt(s,o){s=((s%PLEN)+PLEN)%PLEN;for(let i=0;i<4;i++){const p=PATROL[i],q=PATROL[(i+1)%4],L=Math.hypot(q[0]-p[0],q[2]-p[2]);if(s<=L){const f=s/L;o.x=p[0]+(q[0]-p[0])*f;o.z=p[2]+(q[2]-p[2])*f;o.ry=Math.atan2(q[0]-p[0],q[2]-p[2]);return o}s-=L}return o}
const _po={};
function phNight(T){guards(T);const s=T*2.2;for(const[p,o]of[[SVX.ish,0],[SVX.tb,3.2]]){patrolAt(s+o,_po);use(p);p.x=_po.x;p.y=6;p.z=_po.z;turn(p,_po.ry,SVS.dt*3);p.svm=1;p.H.pose=0;p.a1=p.a2=0}
  torch(SVX.tb);arms(SVX.ish,0,-.7);item('staff',SVX.ish,hand(-1,-.7),[0,1,.25])}
function phCorner(T){const p=SVX.t3;atP(p,-246,52,246,-.8);const tb=T%10<4.4;trumpetOf(p,tb)}
// --- the parts of the day
const PH=[];
{let h=3;const add=(o)=>{o.h0=h;h+=o.gm/60;o.h1=h;o.i=PH.length;PH.push(o);return o};
 const vAlt=[-12,40,-84,-56,22,-125],wAlt=[-24,13.5,-110,Math.PI/2+.25],vGz=[-92,38,-38,-122,16,-77],wGz=[-104,16,-70,Math.PI/2+.2],vSl=[-30,45,-150,-62,16,-180],wSl=[-42,16,-160,1.05],
   vIn=[-48,45,-104,-96,26,-132],wIn=[-66,16,-108,Math.PI/2+.35],vBk=[-40,35,-132.5,-90,22,-132.5],wBk=[-62,16,-132.5,Math.PI/2],vSg=[-4,40,-100,-45,18,-125],wSg=[-24,13.5,-104,Math.PI/2+.45];
 add({id:'p1',n:'הכרוז והבדיקה באבוקות',lb:'הכרוז',gm:40,rs:128,pre:1,svc:1,run:ph1,v:[-14,80,-40,-110,16,-150],w:[-24,13.5,-150,Math.PI/2],lp:[-36,20,-197],
   t:'לפני עלות השחר קורא גביני הכרוז: ״עמדו כהנים לעבודתכם, ולויים לדוכנם, וישראלים למעמדם״. הכוהנים נוטלים אבוקות, מתחלקים לשתי קבוצות ומקיפים את העזרה, אלו דרך מזרח ואלו דרך מערב, עד שנפגשים ליד בית עושי החביתין: ״שלום, הכל שלום״.',s:'שקלים ה:א; יומא כ:; תמיד א:ג'});
 add({id:'p2',n:'תרומת הדשן',lb:'תרומת הדשן',gm:40,rs:80,pre:1,svc:1,run:ph2,v:vAlt,w:wAlt,lp:[-56,29,-126],
   t:'הכוהן שזכה מקדש ידיו ורגליו בכיור, נוטל מחתה של כסף ועולה לראש המזבח. הוא חותה מן הגחלים המעוכלות שבפנים, יורד ומניח אותן על הרצפה במזרח הכבש.',s:'תמיד א:ד; יומא ב:א–ב'});
 add({id:'p3',n:'סידור המערכה',lb:'המערכה',gm:30,rs:60,pre:1,svc:1,run:ph3,v:vAlt,w:wAlt,lp:[-56,29,-126],
   t:'״ראוהו אחיו שירד, ורצו ובאו״. הם גורפים את הדשן אל התפוח שבאמצע המזבח, מעלים גזרי עצי תאנה, מסדרים את המערכה הגדולה ואת המערכה השנייה של הקטורת, ומציתים את האש.',s:'תמיד ב:א–ה'});
 add({id:'p4',n:'הפייס בלשכת הגזית',lb:'הפייס',gm:16,rs:30,pre:1,svc:1,run:ph4,v:vGz,w:wGz,lp:[-122,21,-77],
   t:'הכוהנים עומדים במעגל ומוציאים אצבע, והממונה מונה ומכריע מי ישחט, מי יזרוק את הדם, מי ידשן את המזבח הפנימי ואת המנורה, ומי יעלה את האברים לכבש.',s:'תמיד ג:א; יומא ב:א–ג'});
 add({id:'p5',n:'ברקאי',lb:'ברקאי',gm:6,rs:20,pre:1,svc:1,run:ph5,v:[34,66,-98,-15,52,-134],w:[-24,13.5,-128,-Math.PI/2],lp:[-15.5,57,-134],
   t:'הממונה אומר: ״צאו וראו אם הגיע זמן השחיטה״. הצופה עולה למקום גבוה, וכשהשחר מאיר הוא קורא ״ברקאי!״. מתיא בן שמואל אומר: ״האיר פני כל המזרח עד שבחברון?״, והוא אומר: ״הן״.',s:'תמיד ג:ב'});
 add({id:'p6',n:'פתיחת השערים',lb:'פתיחת השערים',gm:8,rs:20,svc:1,run:ph6,v:[24,30,-118,-22,15,-132],w:[12,6,-132.5,Math.PI/2],lp:[-21,19,-132.5],
   t:'שערי העזרה נפתחים, ושני כוהנים תוקעים בחצוצרות הכסף תקיעה, תרועה ותקיעה. אנשי המעמד, נציגי ישראל, נכנסים ועומדים בעזרת ישראל.',s:'סוכה ה:ה; תענית ד:ב'});
 add({id:'p7',n:'שחיטת התמיד',lb:'שחיטת התמיד',gm:52,rs:70,svc:1,run:T=>ph7(T,SL[0],0),v:vSl,w:wSl,lp:[-68,21,-174],
   t:'הטלה נשחט בצפון המזבח, בקרן הצפונית־מערבית, על הטבעת השנייה. מי שזכה בזריקה מקבל את הדם במזרק ונותן ״שתיים שהן ארבע״, בקרן צפונית־מזרחית ובקרן דרומית־מערבית. שני כוהנים נכנסים להיכל לדשן את המזבח הפנימי ולהיטיב את הנרות, ושישה מוליכים את האברים לחצי הכבש התחתון, במערבו.',s:'תמיד ג:ז–ט, ד:א–ג'});
 add({id:'p8',n:'קריאת שמע',lb:'קריאת שמע',gm:15,rs:25,svc:1,run:ph8,v:vGz,w:wGz,lp:[-125,21,-78],
   t:'הכוהנים יורדים ללשכת הגזית. הממונה אומר להם: ״ברכו ברכה אחת״. הם מברכים, קוראים את עשרת הדיברות, ״שמע״, ״והיה אם שמוע״ ו״ויאמר״, ומברכים את העם.',s:'תמיד ה:א'});
 add({id:'p9',n:'הקטורת',lb:'הקטורת',gm:16,rs:50,svc:1,run:ph9,v:vIn,w:wIn,lp:[-96,30,-132.5],
   t:'בין האולם למזבח זורקים את המגרפה, ובירושלים אין אדם שומע את קול חברו מקולה. מי שזכה במחתה צובר גחלים על מזבח הזהב שבהיכל, ומי שזכה בקטורת מקטיר אחרי שכולם יצאו.',s:'תמיד ה:ד–ו, ו:א–ג'});
 add({id:'p10',n:'ברכת כהנים',lb:'ברכת כהנים',gm:12,rs:30,svc:1,run:ph10,v:vBk,w:wBk,lp:[-90,27,-132.5],
   t:'הכוהנים עומדים על מעלות האולם ומברכים את העם ברכה אחת. במקדש אומרים את השם ככתבו, ונושאים את הידיים למעלה מן הראש.',s:'תמיד ז:ב; סוטה ז:ו'});
 add({id:'p11',n:'העלאת האברים',lb:'העלאת האברים',gm:16,rs:42,svc:1,run:ph11,v:vAlt,w:wAlt,lp:[-56,30,-124],
   t:'הכוהנים שזכו באברים נוטלים אותם מן הכבש, עולים לראש המזבח וזורקים אותם על האש. איתם עולות הסולת והחביתין, והיין נשאר לנסכים.',s:'יומא ב:ג–ה; תמיד ז:ג'});
 add({id:'p12',n:'השיר של יום',lb:'השיר של יום',gm:64,rs:80,svc:1,song:1,run:T=>song(T),v:vSg,w:wSg,lp:[-37,22,-121],
   t:'הסגן עומד על קרן המזבח והסודרין בידו. שני כוהנים תוקעים בחצוצרות ועומדים ליד בן ארזא. הכוהן שוחה לנסך את היין, הסגן מניף בסודרין, בן ארזא מקיש בצלצל, והלויים פותחים בשיר. בכל פרק תוקעים, והעם משתחווה. היום יום '+SVWD+', ושרים את מזמור '+SVPS[0]+': ״'+SVPS[1]+'״.',s:'תמיד ז:ג–ד; ערכין ב:ג–ו; סוכה ה:ה'});
 add({id:'day',n:'קרבנות היחיד והציבור',lb:'',gm:(14.5-h)*60,rs:(14.5-h)*20,kind:'day',run:()=>{},v:[-12,40,-84,-56,22,-132],w:[-24,13.5,-132.5,Math.PI/2],
   t:'כל היום מביאים קרבנות: עולות, שלמים, חטאות, תודות ונדרים. הכוהנים עובדים לפי בית האב שלהם, הלויים בדוכן ובשערים, ואנשי המעמד מתפללים. התמיד של בין הערבים נשחט בשמונה שעות ומחצה ביום.',s:'פסחים ה:א; תענית ד:ב'});
 add({id:'pa1',n:'תמיד של בין הערבים',lb:'שחיטת התמיד',gm:44,rs:60,svc:1,run:T=>ph7(T*70/60,SL[1],24),v:[-10,45,-150,-44,16,-180],w:[-30,16,-160,1.3],lp:[-44,21,-174],
   t:'בשמונה שעות ומחצה ביום שוחטים את הטלה השני, הפעם בקרן הצפונית־מזרחית. הדם נזרק כמו בבוקר, והוא קרב בתשע שעות ומחצה.',s:'פסחים ה:א; תמיד ד:א'});
 add({id:'pa2',n:'קטורת והדלקת הנרות',lb:'הקטורת',gm:16,rs:50,svc:1,run:ph9,v:vIn,w:wIn,lp:[-96,30,-132.5],
   t:'בין הערבים מקטירים שוב קטורת ומדליקים את נרות המנורה: ״ובהעלות אהרן את הנרות בין הערבים יקטירנה״.',s:'שמות ל:ז–ח; יומא לג.'});
 add({id:'pa3',n:'העלאת האברים',lb:'העלאת האברים',gm:16,rs:42,svc:1,run:ph11,v:vAlt,w:wAlt,lp:[-56,30,-124],
   t:'אברי התמיד של בין הערבים עולים לאש, ואיתם הסולת והחביתין.',s:'פסחים ה:א; יומא ב:ה'});
 add({id:'pa4',n:'השיר של בין הערבים',lb:'השיר',gm:64,rs:80,svc:1,song:1,run:T=>song(T),v:vSg,w:wSg,lp:[-37,22,-121],
   t:'שוב הסגן מניף בסודרין, בן ארזא מקיש בצלצל והלויים שרים. גם עם התמיד של בין הערבים תוקעים תשע תקיעות, שלוש לכל פרק.',s:'סוכה ה:ה; תמיד ז:ג'});
 const eve={n:'האש על המזבח',lb:'',kind:'eve',run:()=>{},v:[-12,40,-84,-56,22,-132],w:[-24,13.5,-132.5,Math.PI/2],
   t:'אחרי התמיד מקריבים עוד קרבנות עד השקיעה. בלילה מעלים על המזבח את החלבים והאברים שנשארו, והאש דולקת כל הלילה: ״אש תמיד תוקד על המזבח, לא תכבה״.',s:'ויקרא ו:ב–ו; ברכות א:א'};
 const corner=(id,n,t,s)=>({id,n,lb:'התוקע על הפינה',kind:'eve',gm:20,rs:40,run:phCorner,v:[-150,80,330,-246,52,246],w:[-224,0,222,2.36],lp:[-246,58,246],t,s});
 if(SVDAY===5){add(Object.assign({id:'eve',gm:(17.6-h)*60,rs:(17.6-h)*20},eve));add(corner('fri','תקיעות ערב שבת','בערב שבת מוסיפים שש תקיעות: שלוש כדי להבטיל את העם ממלאכה, ושלוש להבדיל בין קודש לחול. יוסף בן מתתיהו מספר על כוהן שעמד על מגדל והודיע בחצוצרה על כניסת השבת ועל יציאתה. בחפירות ליד הפינה הדרומית־מערבית של הר הבית נמצאה אבן שחקוק עליה ״לבית התקיעה״.','סוכה ה:ה; מלחמות היהודים ד, ט:יב'))}
 else if(SVDAY===6){add(Object.assign({id:'eve',gm:(18.33-h)*60,rs:(18.33-h)*20},eve));add(corner('sat','תקיעה במוצאי שבת','השבת יוצאת. הכוהן על הפינה תוקע שוב, כדי להודיע לעם שמותר לחזור למלאכה.','מלחמות היהודים ד, ט:יב'))}
 add(Object.assign({id:'eve2',gm:(19.5-h)*60,rs:(19.5-h)*20},eve));
 add({id:'night',n:'שמירת הלילה',lb:'איש הר הבית',gm:(27-h)*60,rs:(27-h)*20,kind:'night',run:phNight,v:[190,120,-10,-40,6,-132],w:[70,6,-210,Math.PI/2],
   t:'בלילה הכוהנים שומרים בשלושה מקומות, והלויים בעשרים ואחד. איש הר הבית מחזר על כל משמר, ואבוקות דולקות לפניו. שומר שלא עמד ונמצא ישן, איש הר הבית חובט בו במקלו.',s:'מידות א:א–ב'});
 PH.forEach(p=>{p.rs=Math.max(p.rs,1);if(p.id==='night')p.lpF=()=>[SVX.ish.x,11,SVX.ish.z]})}
const phAt=hr=>{const hh=hr<3?hr+24:hr;return PH.find(p=>hh>=p.h0&&hh<p.h1)||PH[PH.length-1]};
let CUR=null,SVlastH=-1,SVkey='',SVlastT=0;
function svcRate(){return(!live.WAR&&SVS.open&&CUR&&CUR.svc)?CUR.gm/CUR.rs/60:1/20}
function svcCats(){const ph=CUR,nt=ph.kind==='night';
  for(const p of SVroute)p.hide=live.WAR?false:!(ph.kind==='day'||ph.kind==='eve');
  for(const p of SVpri)p.hide=live.WAR?false:(nt||(ph.svc&&!p.keep));
  if(!live.WAR){const yis=people.filter(p=>p.zk==='yisrael');for(const p of yis)p.hide=nt||!!ph.pre}else people.forEach(p=>{if(p.zk==='yisrael')p.hide=false});
  const lh=!live.WAR&&(nt||!!ph.pre);levites.forEach(p=>{p.hide=lh;p.H.pose=p.pose0;p.a1=p.a2=0});levites.lyre.visible=levites.harp.visible=!lh}
function svcTick(dt,t){SVS.dt=dt;SVS.t=t;const ph=phAt(live.hour);const key=ph.id+'|'+NIGHT+'|'+live.WAR;
  for(const k in SVI)SVI[k].u=0;SVfu=0;SVS.fire=1;const was=new Set(SVused);SVused.clear();
  if(live.WAR){if(key!==SVkey){SVkey=key;CUR=ph;svcCats();crowdBow(0)}
    for(const p of was){if(!levites.includes(p))p.hide=true;p.svm=null}finishItems();lamb.visible=false;SVsm.forEach(s=>s.visible=false);return}
  const f=(((live.hour<3?live.hour+24:live.hour)-ph.h0)/(ph.h1-ph.h0)),synced=live.flowOn&&SVS.open&&ph.svc;
  if(ph!==CUR||synced||(!live.flowOn&&Math.abs(live.hour-SVlastH)>1e-7))SVS.T=SVclamp(f,0,.9999)*ph.rs;else{SVS.T+=dt;if(SVS.T>=ph.rs)SVS.T-=ph.rs}
  const changed=ph!==CUR;CUR=ph;SVlastH=live.hour;if(key!==SVkey){SVkey=key;svcCats()}
  if(changed){SVlastT=SVS.T;renderSvc();crowdBow(0)}
  lamb.visible=false;let bowWas=SVbowWas;ph.run(SVS.T);if(!ph.song&&bowWas)crowdBow(0);
  if(!ph.song){SVB.forEach(p=>p.hide=true)}
  for(const p of was)if(!SVused.has(p)){if(levites.includes(p)){p.H.pose=p.pose0;p.a1=p.a2=0}else p.hide=true;p.svm=null}
  for(const p of SVused)if(!levites.includes(p)&&!SVB.includes(p)&&p.svm==null)p.svm=0;
  if(ph.run!==ph9&&SVsm[0].visible)SVsm.forEach(s=>s.visible=false);finishItems();
  svcSound(ph,SVlastT,SVS.T);SVlastT=SVS.T;svcPanel()}
function finishItems(){for(const k in SVI){const I=SVI[k];I.im.count=I.u;I.im.instanceMatrix.needsUpdate=true}for(let i=SVfu;i<SVfl.length;i++)SVfl[i].visible=false}
// --- sound: trumpets, cymbal, lyres, the Levites' voices, the gate and the magrefa (behind the sounds toggle)
const SA={};
function saInit(){if(SA.out||!live.AC)return;const o=live.AC.createGain();o.gain.value=0;o.connect(live.AC.destination);
  const n=live.AC.sampleRate*2.2|0,b=live.AC.createBuffer(2,n,live.AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
  const cv=live.AC.createConvolver();cv.buffer=b;const wet=live.AC.createGain();wet.gain.value=.32;SA.in=live.AC.createGain();SA.in.connect(o);SA.in.connect(cv);cv.connect(wet);wet.connect(o);SA.out=o;
  const nb=live.AC.createBuffer(1,live.AC.sampleRate,live.AC.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;SA.noise=nb;SA.g=0}
function sEnv(g,t,a,d,v){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,d-.08));g.gain.linearRampToValueAtTime(0,t+d)}
function sOsc(type,f,t,d,v,dest,o={}){const s=live.AC.createOscillator();s.type=type;s.frequency.setValueAtTime(f*(o.from||1),t);if(o.from)s.frequency.exponentialRampToValueAtTime(f,t+(o.gl||.07));if(o.to)s.frequency.linearRampToValueAtTime(o.to,t+d);
  if(o.det)s.detune.value=o.det;const g=live.AC.createGain();if(o.pluck){g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d)}else sEnv(g,t,o.a||.04,d,v);s.connect(g);g.connect(dest||SA.in);s.start(t);s.stop(t+d+.05);return s}
function sNoise(t,d,v,type,f,q=1,dec){const s=live.AC.createBufferSource();s.buffer=SA.noise;s.loop=true;const fl=live.AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=live.AC.createGain();
  if(dec){g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d)}else sEnv(g,t,.3,d,v);s.connect(fl);fl.connect(g);g.connect(SA.in);s.start(t);s.stop(t+d+.05)}
function trumpet(t,d,f,v=.09){const lp=live.AC.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(800,t);lp.frequency.linearRampToValueAtTime(2800,t+.09);lp.Q.value=2;lp.connect(SA.in);
  for(const det of[-6,7])sOsc('sawtooth',f,t,d,v,lp,{from:.93,det,a:.035})}
function TRT(t){const f=466;trumpet(t,1.25,f);for(let i=0;i<9;i++)trumpet(t+1.45+i*.17,.12,i%2?f*1.122:f,.08);trumpet(t+3.15,1.3,f)}
function cymbal(t){sNoise(t,1.8,.35,'highpass',4500,1,true);for(const f of[540,813,1247,1690])sOsc('square',f,t,1.2,.025,null,{pluck:1})}
function pluck(t,f,v=.12){const lp=live.AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.connect(SA.in);sOsc('triangle',f,t,1.4,v,lp,{pluck:1});sOsc('sine',f*2,t,.8,v*.4,lp,{pluck:1})}
function voice(t,d,f,v,boys){const g=live.AC.createGain();g.gain.value=1;g.connect(SA.in);const fm=boys?[[900,8],[1400,9]]:[[700,7],[1150,8]];const bs=fm.map(([ff,q])=>{const b=live.AC.createBiquadFilter();b.type='bandpass';b.frequency.value=ff;b.Q.value=q;b.connect(g);return b});
  for(const det of[-8,0,9]){const s=live.AC.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(f,t);s.detune.value=det;const l=live.AC.createOscillator(),lg=live.AC.createGain();l.frequency.value=5+Math.random();lg.gain.value=9;l.connect(lg);lg.connect(s.detune);
    const e=live.AC.createGain();sEnv(e,t,.18,d,v);s.connect(e);bs.forEach(b=>e.connect(b));s.start(t);s.stop(t+d+.05);l.start(t);l.stop(t+d+.05)}}
const MEL=[[0,2,3,2,0,-2,0,0],[3,5,7,5,3,2,3,0],[0,3,2,0,-2,-4,-2,0]];const DOR=[-5,-3,0,2,3,5,7,8,10];
const semi=n=>146.83*Math.pow(2,n/12);
function chant(t,k,boys,dur=1.08){MEL[k%3].forEach((n,i)=>{const f=semi(n),tt=t+i*dur;voice(tt,dur*1.02,f,.05,false);voice(tt,dur*1.02,f/2,.035,false);if(boys)voice(tt,dur*1.02,f*2,.03,true);pluck(tt,f*2,.1);pluck(tt+dur*.5,semi(DOR[(i*3+k)%DOR.length])*2,.06)})}
function gate(t){sNoise(t,3.6,.5,'lowpass',150,1);sOsc('sine',44,t,3.2,.25)}
function magrefa(t){sNoise(t,.9,.6,'bandpass',700,.8,true);for(const f of[180,271,433,622])sOsc('square',f,t,1.6,.05,null,{pluck:1})}
function call(t,hi){voice(t,.55,hi?260:220,.12);voice(t+.6,.9,hi?330:262,.12)}
function murmur(t,d){for(let i=0;i<d/1.6;i++)voice(t+i*1.6,1.5,110+((i*7)%5)*6,.05)}
const SEV={p1:[[3,t=>call(t)],[40,t=>call(t)]],p5:[[7.5,t=>call(t,1)]],p6:[[2,gate],[4.3,TRT]],p7:[[30,gate]],pa1:[[25.7,gate]],p8:[[3,t=>murmur(t,14)]],p9:[[7.4,magrefa]],pa2:[[7.4,magrefa]],
  p10:[[4,t=>chant(t,0,false,1.2)],[13,t=>chant(t,1,false,1.2)]],fri:[[.3,TRT],[10,TRT],[20,TRT],[30,TRT]],sat:[[.3,TRT],[10,TRT],[20,TRT],[30,TRT]],
  song:[[2.3,TRT],[36.1,cymbal],...SONG.flatMap((s,k)=>[[s,t=>chant(t,k,true)],[s+9.2,TRT]])]};
let SAt=0;
function svcSound(ph,t0,t1){if(!SVS.snd||!live.AC||!SA.out)return;const now=live.AC.currentTime;
  if(now-SAt>.25){SAt=now;const d=camera.position.distanceTo(_v.set(-45,18,-130));SA.out.gain.setTargetAtTime(live.WAR?0:Math.min(1,1.6/(1+d/90)),now,.4)}
  if(t1<t0||t1-t0>1.5)return;const ev=SEV[ph.song?'song':ph.id];if(!ev)return;
  for(const[te,fn]of ev)if(t0<te&&te<=t1){try{fn(now+.05)}catch(e){console.warn(e)}}}
function sndSync(){const on=SVS.snd;const c=$('#sndChip');if(c)c.classList.toggle('on',on);const b=$('#svSnd');if(b){b.textContent=on?'השתקה':'קולות';b.classList.toggle('on',on)}}
function sndToggle(){try{live.AC=live.AC||new (window.AudioContext||window.webkitAudioContext)();live.AC.resume();SVS.snd=CITY.toggleSound(live.AC);saInit();if(!SVS.snd&&SA.out)SA.out.gain.setTargetAtTime(0,live.AC.currentTime,.2);sndSync()}catch(_){}}
// --- the panel, its buttons and the label
const fmtH=h=>{h=(h+24)%24;const m=Math.round(h*60)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function svcGo(d){const i=(CUR.i+d+PH.length)%PH.length,p=PH[i];live.hour=(p.h0+.002)%24;timeIn.value=live.hour;setTime(live.hour);SVS.T=0}
// where to stand or look from: a spot with a clear line of sight to the work, not under a roof and not behind a wall or the duchan
const _sa=new THREE.Vector3(),_sb=new THREE.Vector3(),SVUP=new THREE.Vector3(0,1,0);
function svLOS(ax,ay,az,bx,by,bz,pad){_sa.set(ax,ay,az);_sb.set(bx-ax,by-ay,bz-az);const L=_sb.length();if(L<.01)return true;rc.set(_sa,_sb.multiplyScalar(1/L));rc.far=Math.max(.1,L-(pad||0));return rc.intersectObjects(solids,false).length===0}
function svRoof(x,y,z,h){_sa.set(x,y,z);rc.set(_sa,SVUP);rc.far=h;return rc.intersectObjects(solids,false).length>0}
function svcFocus(p){const I=SVX.ish;if(p.kind==='night'&&!I.hide)return[I.x,I.y+2,I.z];const l=p.lp||(p.kind==='day'||p.kind==='eve'?[-56,30,-132]:[p.v[3],p.v[4]+3,p.v[5]]);return[l[0],l[1]-3,l[2]]}
function svHit(ax,ay,az,bx,by,bz){_sa.set(ax,ay,az);_sb.set(bx-ax,by-ay,bz-az);const L=_sb.length();if(L<.01)return[0,L];rc.set(_sa,_sb.multiplyScalar(1/L));rc.far=L;const h=rc.intersectObjects(solids,false)[0];return[h?h.distance:1e9,L]}
function svcWalkSpot(p){const f=svcFocus(p),w0=p.w,az0=Math.atan2(w0[2]-f[2],w0[0]-f[0]),C=[];
  for(const r of[9,13,18,24,31])for(let k=0;k<24;k++){const n=Math.ceil(k/2);C.push([r,az0+(k%2?1:-1)*n*Math.PI/12,r*.4+n*1.2])}
  C.sort((u,v)=>u[2]-v[2]);
  // first a spot that sees the work itself; else one where nothing stands between you and it (the altar's side, say)
  for(const near of[1.5,9])for(const[r,a]of C){const x=f[0]+r*Math.cos(a),z=f[2]+r*Math.sin(a);if(Math.abs(x)>240||Math.abs(z)>240)continue;
    const gy=groundAt(x,Math.max(f[1],18)+14,z);if(gy<4||gy>(f[1]>=22&&f[1]<40?24.6:17.6))continue;
    if(svRoof(x,gy+.3,z,10))continue;
    const[hd,L3]=svHit(x,gy+3.3,z,f[0],f[1],f[2]);if(hd<L3-near)continue;
    const dx=f[0]-x,dz=f[2]-z,L=Math.hypot(dx,dz);
    if(!svLOS(x,gy+3.6,z,x-dx/L*8,gy+5.5,z-dz/L*8,0))continue;
    if(blocked(x,gy,z,1,0,.7)||blocked(x,gy,z,-1,0,.7)||blocked(x,gy,z,0,1,.7)||blocked(x,gy,z,0,-1,.7))continue;
    return[x,gy,z,Math.atan2(-dx,-dz),Math.atan2(f[1]-(gy+3.3),L)]}
  return null}
function svcOrbitView(p){const v=p.v,f=[v[3],v[4],v[5]],ok=(x,y,z)=>!svRoof(x,y,z,80)&&svLOS(x,y,z,f[0],f[1],f[2],1);let c=[v[0],v[1],v[2]];
  if(!ok(...c)){const D=Math.hypot(v[0]-f[0],v[1]-f[1],v[2]-f[2]),az0=Math.atan2(v[2]-f[2],v[0]-f[0]);let got=null;
    for(const el of[.55,.75,.95,1.15])for(let k=0;k<18&&!got;k++){const a=az0+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/9,h=D*Math.cos(el),x=f[0]+h*Math.cos(a),y=f[1]+D*Math.sin(el),z=f[2]+h*Math.sin(a);if(ok(x,y,z))got=[x,y,z]}
    if(got)c=got}
  // raise eye and target together, so the work sits below the middle of the screen, under the panel
  const lift=Math.hypot(c[0]-f[0],c[1]-f[1],c[2]-f[2])*.13;
  return[c[0],c[1]+lift,c[2],f[0],f[1]+lift,f[2]]}
function svcMin(on){document.body.classList.toggle('svcMin',on);const b=$('#svMore');if(b)b.textContent=on?'הסבר':'פחות'}
function svcWatch(){const p=CUR;svcMin(true);if(live.walk.on){const s=svcWalkSpot(p);if(s){tp(s);live.walk.pitch=SVclamp(s[4],-.45,.5)}else tp(p.w)}else{$('#sheet').classList.remove('open');live.stopTour();live.fly(svcOrbitView(p))}}
function svcOpen(on){SVS.open=on;document.body.classList.toggle('svcOn',on);SVchips.forEach(b=>b.classList.toggle('on',on));if(on){renderSvc();if(!live.flowOn)live.showHint('הכוהנים חוזרים על השלב הזה. ״זמן זורם״ מתקדם לשלב הבא',5000)}}
function renderSvc(){if(!CUR)return;$('#svTitle').textContent=CUR.n;$('#svText').textContent=CUR.t;$('#svSrc').textContent='מקור: '+CUR.s;
  const nx=PH[(CUR.i+1)%PH.length];$('#svNext').textContent='הבא: '+nx.n+' ב־'+fmtH(nx.h0);SVtag.textContent=CUR.lb||'';SVtag.style.display='none'}
let SVcm=-1;function svcPanel(){if(!SVS.open)return;const m=Math.floor(live.hour*60);if(m!==SVcm){SVcm=m;$('#svClock').textContent=fmtH(live.hour)}}
const SVtag=document.createElement('div');SVtag.className='tag svtag';tagsEl.appendChild(SVtag);const _lv=new THREE.Vector3();
function svcLabel(W,Hh){const p=CUR;if(!SVS.open||live.WAR||!p||!(p.lb)||tagsEl.classList.contains('off')){SVtag.style.display='none';return}
  const L=p.lpF?p.lpF():p.lp;if(!L){SVtag.style.display='none';return}_lv.set(L[0],L[1],L[2]);const d=camera.position.distanceTo(_lv);_lv.project(camera);
  if(_lv.z>1||Math.abs(_lv.x)>1.1||Math.abs(_lv.y)>1.1||d>(live.walk.on?260:2200)){SVtag.style.display='none';return}
  SVtag.style.display='';SVtag.style.transform=`translate(${(_lv.x+1)/2*W}px,${(1-_lv.y)/2*Hh}px) translate(-50%,-100%) translateY(-8px)`}
const SVchips=[];
for(const host of['#chips','#wchips']){const b=document.createElement('button');b.className='chip go';b.type='button';b.textContent='עבודת המקדש';b.onclick=()=>svcOpen(!SVS.open);
  const c=$(host);c.insertBefore(b,c.children[2]||null);SVchips.push(b)}
$('#svX').onclick=()=>svcOpen(false);$('#svPrev').onclick=()=>svcGo(-1);$('#svNextB').onclick=()=>svcGo(1);$('#svGo').onclick=svcWatch;$('#svSnd').onclick=sndToggle;$('#svMore').onclick=()=>svcMin(!document.body.classList.contains('svcMin'));

export {PH,SVS,SVchips,svcLabel,svcOpen,svcRate,svcTick};
