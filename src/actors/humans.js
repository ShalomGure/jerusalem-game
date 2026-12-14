// Detailed people animated on the GPU, with near and far detail; animals.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {camera,scene} from '../core/renderer.js';
import {ENVMATS,M} from '../world/materials.js';
import {inst} from '../world/helpers.js';
import {levites,moveAgent,people,pick,rnd,route,turn,zones} from './crowd.js';
import {live} from '../core/live.js';
import {GFX} from '../core/quality.js';

/* ---------- people: detailed bodies, animated on the GPU (bones: torso, head, arms, legs, skirt), near and far detail ---------- */
const HUM=(()=>{
const G={BASE:0,LONG:1,SHORT:2,BEARD:3,HAIRM:4,HEADCL:5,MANTLE:6,VEIL:7,HAIRW:8,PRIEST:9,HP:10,LEG:11,LAMB:12,BASKET:13,DOVES:14,BELT:15,CLAVI:16,SATCHEL:17,SANDAL:18};
const U={uT:{value:0}};
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
const V2=a=>a.map(([x,y])=>new THREE.Vector2(x,y));
// lathe with cloth folds; returns geometry with userData.ao (darker in the valleys of the folds)
function lathe(pts,seg,o={}){if(pts[0][1]>pts[pts.length-1][1])pts=pts.slice().reverse();const g=new THREE.LatheGeometry(V2(pts),seg,o.p0||0,o.pl||Math.PI*2);g.deleteAttribute('uv');
  const P=g.attributes.position,ao=new Float32Array(P.count).fill(1);const sc=o.s||1,fz=o.fz||1;
  for(let i=0;i<P.count;i++){let x=P.getX(i)*sc,y=P.getY(i),z=P.getZ(i)*sc;
    if(o.k){const a=Math.atan2(x,z),am=o.amp*(o.ay?o.ay(y):1),s=Math.sin(a*o.k+(o.tw||0)*y);x*=1+am*s;z*=1+am*s;ao[i]=1-.22*(1-s)/2*(am/o.amp)}
    P.setXYZ(i,x,y,z*fz)}
  g.computeVertexNormals();g.userData.ao=ao;return g}
const cl01=v=>Math.max(0,Math.min(1,v));
// tag a geometry with bone, group, palette slot, fixed colour/multiplier and baked shading
function part(L,geo,o){if(L.f&&!L.f(o.g||0))return null;if(geo.attributes.uv)geo.deleteAttribute('uv');if(!geo.index){const n=geo.attributes.position.count;geo.setIndex([...Array(n).keys()])}
  const P=geo.attributes.position,n=P.count,hd=new Float32Array(n*4),fc=new Float32Array(n*3);const f=o.f?(typeof o.f==='string'?lin(o.f):o.f):[1,1,1];const ao0=geo.userData.ao;
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const b=typeof o.b==='function'?o.b(x,y,z):(o.b||0);
    let ao=(o.ao??1)*(ao0?ao0[i]:1)*(o.fy?o.fy(y,x,z):1);if(o.c!==5&&o.c!==6)ao*=.82+.18*cl01(y/1.2);   // a little darker towards the ground
    hd[i*4]=b;hd[i*4+1]=o.g||0;hd[i*4+2]=o.c??5;hd[i*4+3]=ao;fc[i*3]=f[0];fc[i*3+1]=f[1];fc[i*3+2]=f[2]}
  geo.setAttribute('hd',new THREE.BufferAttribute(hd,4));geo.setAttribute('fc',new THREE.BufferAttribute(fc,3));L.push(geo);return geo}
const at=(g,x,y,z)=>g.translate(x,y,z);
// a cylinder between two points
function seg(r0,r1,a,b,n=7){const A=new THREE.Vector3(...a),B2=new THREE.Vector3(...b),d=B2.clone().sub(A),L=d.length();
  const g=new THREE.CylinderGeometry(r1,r0,L,n,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
  const m=A.clone().add(B2).multiplyScalar(.5);return g.translate(m.x,m.y,m.z)}
const SKIN=2,ROBE=0,MANT=1,HAIR=3,ACC=4,FIX=5,MET=6;
const headB=(y)=>y>2.62?7+cl01((y-2.6)/.32)*.98:0;     // weighted head turn for hoods and veils
const TORSO=[[.001,1.56],[.33,1.58],[.355,1.75],[.4,1.98],[.435,2.2],[.46,2.38],[.445,2.5],[.36,2.6],[.2,2.67],[.11,2.7],[.001,2.71]];
const SKIRT=[[.35,1.72],[.37,1.55],[.395,1.3],[.42,1.0],[.455,.65],[.485,.36],[.495,.26],[.49,.15],[.36,.13]];
const SKO={k:10,amp:.055,ay:y=>cl01((1.65-y)/1.4),fz:.8};
const TOO={k:6,amp:.012,fz:.66};

const SPEC=new Set([G.PRIEST,G.HP,G.LEG]),CIVO=new Set([G.HEADCL,G.MANTLE,G.VEIL,G.HAIRW,G.LAMB,G.BASKET,G.DOVES,G.CLAVI,G.SATCHEL,G.SANDAL]);
const kf=k=>k==='civ'?g=>!SPEC.has(g):g=>!CIVO.has(g);
function nearGeo(k){const L=[];L.f=kf(k);
  // torso, neck, head and face
  part(L,lathe(TORSO,12,TOO),{b:0,g:G.BASE,c:ROBE});
  part(L,at(new THREE.CylinderGeometry(.085,.1,.24,10),0,2.72,0),{b:1,g:G.BASE,c:SKIN});
  part(L,at(new THREE.SphereGeometry(.215,12,9).scale(1,1.13,1.08),0,2.97,.02),{b:1,g:G.BASE,c:SKIN});
  part(L,at(new THREE.SphereGeometry(.17,9,6).scale(1,.82,1),0,2.87,.06),{b:1,g:G.BASE,c:SKIN});
  part(L,at(new THREE.BoxGeometry(.055,.1,.08).rotateX(-.25),0,2.95,.245),{b:1,g:G.BASE,c:SKIN,ao:.92});
  for(const s of[1,-1]){
    part(L,at(new THREE.SphereGeometry(.055,5,4).scale(.45,1,.8),.212*s,2.96,.01),{b:1,g:G.BASE,c:SKIN,ao:.9});
    part(L,at(new THREE.SphereGeometry(.036,6,4).scale(1,.75,.6),.077*s,3.0,.205),{b:1,g:G.BASE,c:FIX,f:'#e6ded0'});
    part(L,at(new THREE.SphereGeometry(.021,5,3),.077*s,3.0,.221),{b:1,g:G.BASE,c:FIX,f:'#22160e'});
    part(L,at(new THREE.BoxGeometry(.1,.022,.03).rotateZ(-.14*s),.08*s,3.055,.214),{b:1,g:G.BASE,c:HAIR,ao:.85});}
  part(L,at(new THREE.BoxGeometry(.085,.017,.02),0,2.872,.222),{b:1,g:G.BASE,c:FIX,f:'#6e3f33'});
  // hair, beard, headcloth with cord
  part(L,at(new THREE.SphereGeometry(.232,12,6,0,Math.PI*2,0,Math.PI*.52).scale(1,1.12,1.08).rotateX(-.38),0,2.97,.02),{b:1,g:G.HAIRM,c:HAIR});
  part(L,at(new THREE.SphereGeometry(.226,10,5,0,Math.PI*2,0,Math.PI*.5).scale(1,1.1,1.08).rotateX(-.12),0,2.98,.02),{b:1,g:G.HAIRW,c:HAIR});
  part(L,at(new THREE.SphereGeometry(.18,9,6).scale(1.05,1.12,.78),0,2.815,.1),{b:1,g:G.BEARD,c:HAIR,ao:.95});
  part(L,at(new THREE.BoxGeometry(.15,.035,.05),0,2.905,.216),{b:1,g:G.BEARD,c:HAIR});
  part(L,at(new THREE.SphereGeometry(.245,12,6,0,Math.PI*2,0,Math.PI*.5).scale(1,1.12,1.12).rotateX(-.1),0,2.99,.0),{b:1,g:G.HEADCL,c:ACC});
  part(L,lathe([[.255,3.0],[.27,2.88],[.3,2.74],[.36,2.58],[.42,2.48]],8,{p0:Math.PI*.42,pl:Math.PI*1.16,k:5,amp:.04}),{b:headB,g:G.HEADCL,c:ACC});
  part(L,at(new THREE.TorusGeometry(.252,.022,3,12).rotateX(Math.PI/2).scale(1,1,1.1),0,3.08,0),{b:1,g:G.HEADCL,c:FIX,f:'#2b2119'});
  // arms: shoulder, sleeve, bell cuff, hand
  for(const s of[1,-1]){const b=s>0?2:3;
    part(L,at(new THREE.SphereGeometry(.135,7,5),.4*s,2.47,0),{b,g:G.BASE,c:ROBE});
    part(L,seg(.125,.108,[.41*s,2.5,0],[.455*s,1.98,-.02],7),{b,g:G.BASE,c:ROBE});
    part(L,seg(.108,.135,[.455*s,1.98,-.02],[.435*s,1.5,.15],7),{b,g:G.BASE,c:ROBE,fy:y=>y<1.57?.86:1});
    part(L,at(new THREE.SphereGeometry(.068,7,5).scale(.85,1.35,.72),.43*s,1.42,.18),{b,g:G.BASE,c:SKIN});
    part(L,at(new THREE.SphereGeometry(.03,4,3),.4*s,1.47,.23),{b,g:G.BASE,c:SKIN})}
  // long robe with hem band, clavi stripes and belt
  part(L,lathe(SKIRT,14,SKO),{b:6,g:G.LONG,c:ROBE,fy:y=>y<.25?.72:1});
  for(const [p0,b] of[[.36,6],[-.5,6],[Math.PI-.5,6],[Math.PI+.36,6]]){
    part(L,lathe(SKIRT.slice(0,8),3,Object.assign({},SKO,{p0,pl:.14,s:1.018})),{b,g:G.CLAVI,c:ACC});
    part(L,lathe(TORSO.slice(2,8),3,Object.assign({},TOO,{p0,pl:.14,s:1.03})),{b:0,g:G.CLAVI,c:ACC})}
  part(L,lathe([[.35,1.6],[.375,1.65],[.38,1.75],[.36,1.8]],12,{fz:.7}),{b:0,g:G.BELT,c:ACC,ao:.9});
  part(L,at(new THREE.BoxGeometry(.06,.34,.025),.12,1.48,.29),{b:6,g:G.BELT,c:ACC,ao:.9});
  // feet: under a long robe (barefoot priests have no sandals), or bare legs with caligae
  for(const s of[1,-1]){const b=s>0?4:5;
    part(L,seg(.07,.08,[.13*s,.12,.02],[.13*s,.75,0],5),{b,g:G.LONG,c:SKIN});
    part(L,at(new THREE.SphereGeometry(.1,6,4).scale(.78,.5,1.5),.13*s,.075,.08),{b,g:G.LONG,c:SKIN});
    part(L,at(new THREE.BoxGeometry(.17,.035,.36),.13*s,.018,.07),{b,g:G.SANDAL,c:FIX,f:'#5a3a20'});
    part(L,at(new THREE.BoxGeometry(.19,.03,.045),.13*s,.1,.13),{b,g:G.SANDAL,c:FIX,f:'#5a3a20'});
    part(L,seg(.068,.088,[.14*s,.14,0],[.14*s,1.1,0],6),{b,g:G.SHORT,c:SKIN});
    part(L,at(new THREE.BoxGeometry(.18,.13,.34),.14*s,.065,.06),{b,g:G.SHORT,c:FIX,f:'#4a3120'});
    part(L,at(new THREE.CylinderGeometry(.09,.085,.2,6,1,true),.14*s,.24,0),{b,g:G.SHORT,c:FIX,f:'#4a3120'})}
  part(L,lathe([[.35,1.72],[.38,1.45],[.43,1.15],[.465,.98],[.44,.95],[.36,.95]],12,{k:8,amp:.05,fz:.8}),{b:6,g:G.SHORT,c:ROBE});
  // man's mantle (tallit) with fringes: lower wrap, back drape, fold from the left shoulder
  const MO={k:7,amp:.05,ay:y=>cl01((1.4-y)/.8),fz:.82};
  part(L,lathe([[.4,1.42],[.46,1.3],[.5,1.0],[.53,.75],[.535,.62],[.51,.59]],12,Object.assign({p0:.5,pl:Math.PI*2-1},MO)),{b:6,g:G.MANTLE,c:MANT,fy:y=>y<.66?.8:1});
  part(L,lathe([[.3,2.62],[.47,2.5],[.5,2.3],[.48,1.95],[.47,1.6],[.47,1.38]],8,{p0:Math.PI*.7,pl:Math.PI*.6,k:4,amp:.03,fz:.85}),{b:0,g:G.MANTLE,c:MANT});
  part(L,at(new THREE.BoxGeometry(.3,1.25,.06).rotateZ(-.52),.02,1.98,.3),{b:0,g:G.MANTLE,c:MANT,ao:.95});
  part(L,at(new THREE.SphereGeometry(.16,7,4).scale(1,.55,1.2),.3,2.52,.02),{b:0,g:G.MANTLE,c:MANT});
  const tz=(x,y,z,b)=>{for(let k=0;k<2;k++)part(L,at(new THREE.BoxGeometry(.018,.3,.012),x+(k-.5)*.02,y-.15,z),{b,g:G.MANTLE,c:FIX,f:k?'#2b4c8c':'#f1ece2'})};
  tz(.24,.6,.44,6);tz(-.24,.6,.44,6);tz(.21,1.38,-.37,0);tz(-.21,1.38,-.37,0);
  // woman's veil over head and body
  const VE=[[.001,3.28],[.14,3.26],[.235,3.18],[.275,3.03],[.287,2.88],[.29,2.76],[.36,2.62],[.47,2.5],[.52,2.3],[.53,1.9],[.55,1.4],[.57,.9],[.58,.64],[.555,.6]];
  part(L,lathe(VE,14,{p0:.62,pl:Math.PI*2-1.24,k:9,amp:.05,ay:y=>cl01((2.5-y)/1.4),fz:.86}),{b:(x,y)=>y>2.62?headB(y):y<1.6?6:0,g:G.VEIL,c:MANT,fy:y=>y<.7?.78:1});
  // priest: turban (migba'at) and the long sash (avnet) of white, blue, purple and scarlet
  part(L,lathe([[.001,3.43],[.17,3.42],[.26,3.34],[.288,3.2],[.283,3.06],[.258,2.99],[.24,2.98]],12,{k:12,amp:.03,tw:9}),{b:1,g:G.PRIEST,c:FIX,f:'#f6f3ea'});
  ['#f3efe4','#2d4f8e','#6b2552','#a5212b'].forEach((c,k)=>part(L,lathe([[.39,1.76+k*.055],[.4,1.815+k*.055]],12,{fz:.72}),{b:0,g:G.PRIEST,c:FIX,f:c}));
  part(L,at(new THREE.BoxGeometry(.07,.8,.025).rotateZ(.05),.07,1.38,.3),{b:6,g:G.PRIEST,c:FIX,f:'#6b2552'});
  part(L,at(new THREE.BoxGeometry(.07,.72,.025).rotateZ(-.04),-.03,1.42,.31),{b:6,g:G.PRIEST,c:FIX,f:'#2d4f8e'});
  // the High Priest: bells and pomegranates, ephod, breastplate with twelve stones, shoulder stones, golden plate (Ex 28; Yoma 7:5)
  for(let k=0;k<18;k++){const a=k/18*Math.PI*2,x=Math.sin(a)*.51,z=Math.cos(a)*.51*.8;
    part(L,at(new THREE.SphereGeometry(.04,5,4).scale(1,1.2,1),x,.2,z),k%2?{b:6,g:G.HP,c:MET,f:'#d9ae4c'}:{b:6,g:G.HP,c:FIX,f:'#a52a2a'})}
  for(const [p0,s] of[[-.75,1],[Math.PI-.75,1]])part(L,lathe([[.375,1.74],[.4,1.5],[.425,1.2],[.44,1.02]],5,{p0,pl:1.5,fz:.8,s:1.03}),{b:6,g:G.HP,c:MET,f:'#c9a24a',fy:y=>.75+.25*Math.round((Math.sin(y*40)+1)/2)});
  part(L,lathe([[.36,1.62],[.395,1.66],[.4,1.78],[.37,1.82]],12,{fz:.72}),{b:0,g:G.HP,c:MET,f:'#c9a24a'});
  for(const s of[1,-1]){part(L,at(new THREE.BoxGeometry(.13,.05,.62),.27*s,2.57,0),{b:0,g:G.HP,c:MET,f:'#c9a24a'});part(L,at(new THREE.SphereGeometry(.06,8,6),.27*s,2.62,.05),{b:0,g:G.HP,c:FIX,f:'#2f7a62'})}
  part(L,at(new THREE.BoxGeometry(.36,.36,.05),0,2.14,.33),{b:0,g:G.HP,c:MET,f:'#d4a945'});
  ['#c0392b','#e8d36a','#27ae60','#16a085','#2c3e9f','#e8e8e8','#d35400','#8e44ad','#7f5a3c','#1abc9c','#34495e','#2ecc71'].forEach((c,i)=>part(L,at(new THREE.BoxGeometry(.075,.065,.03),-.1+(i%3)*.1,2.27-(i/3|0)*.085,.36),{b:0,g:G.HP,c:FIX,f:c}));
  part(L,at(new THREE.BoxGeometry(.3,.065,.02),0,3.08,.29),{b:1,g:G.HP,c:MET,f:'#f0c75a'});
  // Roman legionary: helmet with neck guard, cheek pieces and crest; banded armour; belt with apron; scarf
  part(L,lathe([[.001,3.3],[.15,3.28],[.24,3.19],[.272,3.05],[.278,2.96],[.262,2.93]],12),{b:1,g:G.LEG,c:MET,f:'#b48a4e'});
  part(L,lathe([[.27,2.97],[.33,2.86],[.37,2.82],[.36,2.8]],10,{p0:Math.PI*.55,pl:Math.PI*.9}),{b:1,g:G.LEG,c:MET,f:'#b48a4e'});
  part(L,at(new THREE.TorusGeometry(.272,.018,4,16,Math.PI*.9).rotateX(Math.PI/2).rotateY(Math.PI*.05),0,3.03,0),{b:1,g:G.LEG,c:MET,f:'#c9a165'});
  for(const s of[1,-1])part(L,at(new THREE.BoxGeometry(.03,.24,.15).rotateY(-.25*s),.235*s,2.85,.08),{b:1,g:G.LEG,c:MET,f:'#b48a4e'});
  part(L,at(new THREE.BoxGeometry(.05,.07,.5),0,3.3,-.02),{b:1,g:G.LEG,c:MET,f:'#8b6a3a'});
  part(L,at(new THREE.BoxGeometry(.07,.2,.46).translate(0,.1,0),0,3.32,-.02),{b:1,g:G.LEG,c:FIX,f:'#a51f1f'});
  for(let k=0;k<6;k++){const y=1.74+k*.09,r=.37+k*.019;part(L,lathe([[r,y],[r+.03,y+.012],[r+.03,y+.08],[r,y+.095]],12,{fz:.7}),{b:0,g:G.LEG,c:MET,f:k%2?'#9ea4a8':'#b3b8bb'})}
  part(L,lathe([[.47,2.28],[.48,2.38],[.43,2.5],[.36,2.58],[.24,2.63]],12,{fz:.7}),{b:0,g:G.LEG,c:MET,f:'#b3b8bb'});
  for(const s of[1,-1])for(let k=0;k<3;k++)part(L,at(new THREE.CylinderGeometry(.16-k*.012,.16-k*.012,.36,8,1,true,-Math.PI/2,Math.PI).rotateX(Math.PI/2).rotateZ(-.5*s),.42*s,2.5-k*.1,0),{b:s>0?2:3,g:G.LEG,c:MET,f:k%2?'#9ea4a8':'#b3b8bb'});
  part(L,lathe([[.39,1.6],[.405,1.62],[.405,1.7],[.39,1.72]],12,{fz:.72}),{b:0,g:G.LEG,c:FIX,f:'#3b2a1c'});
  for(let k=0;k<5;k++)part(L,at(new THREE.BoxGeometry(.035,.45,.015),-.1+k*.05,1.38,.3+Math.abs(k-2)*-.006),{b:6,g:G.LEG,c:FIX,f:'#3b2a1c'});
  for(let k=0;k<5;k+=2)part(L,at(new THREE.BoxGeometry(.045,.05,.02),-.1+k*.05,1.14,.305),{b:6,g:G.LEG,c:MET,f:'#c9a165'});
  part(L,at(new THREE.TorusGeometry(.15,.05,6,14).rotateX(Math.PI/2),0,2.63,.02),{b:0,g:G.LEG,c:FIX,f:'#e3dccb'});
  // offerings: a lamb in the arms, a basket of first fruits on the head, two doves on a tray
  part(L,at(new THREE.SphereGeometry(.5,9,6).scale(1,.42,.52),0,1.98,.72),{b:0,g:G.LAMB,c:FIX,f:'#ece6d6'});
  part(L,at(new THREE.SphereGeometry(.13,6,5).scale(.8,.85,1.35),.5,2.07,.8),{b:0,g:G.LAMB,c:FIX,f:'#e3dccb'});
  part(L,at(new THREE.SphereGeometry(.06,6,4),.58,2.04,.93),{b:0,g:G.LAMB,c:FIX,f:'#3e3028'});
  for(const s of[1,-1])part(L,at(new THREE.BoxGeometry(.12,.03,.05).rotateZ(.4*s),.46+.05*s,2.14,.8),{b:0,g:G.LAMB,c:FIX,f:'#d8cfbc'});
  for(const [x,z] of[[.28,.62],[.28,.82],[-.28,.62],[-.28,.82]])part(L,seg(.03,.025,[x,1.92,z],[x,1.62,z+.05],5),{b:0,g:G.LAMB,c:FIX,f:'#4a3a2e'});
  part(L,at(new THREE.SphereGeometry(.14,6,4),-.5,1.98,.72),{b:0,g:G.LAMB,c:FIX,f:'#efe9da'});
  part(L,lathe([[.001,3.22],[.2,3.22],[.3,3.3],[.335,3.47],[.31,3.5],[.295,3.46]],10,{k:14,amp:.02}),{b:1,g:G.BASKET,c:FIX,f:'#a8814e'});
  part(L,at(new THREE.TorusGeometry(.13,.04,5,12).rotateX(Math.PI/2),0,3.22,0),{b:1,g:G.BASKET,c:FIX,f:'#d9cdb0'});
  [['#5c3a5e',.1,.08],['#4b2e5a',-.12,.06],['#a5212b',0,-.1],['#6c7a3a',.14,-.08],['#d6b04c',-.08,-.14],['#5c3a5e',-.02,.16],['#a5212b',.18,.1]].forEach(([c,x,z])=>part(L,at(new THREE.SphereGeometry(.085,5,4),x,3.47,z),{b:1,g:G.BASKET,c:FIX,f:c}));
  part(L,at(new THREE.BoxGeometry(.52,.1,.32),0,1.86,.84),{b:0,g:G.DOVES,c:FIX,f:'#a8814e'});
  for(const s of[1,-1]){part(L,at(new THREE.SphereGeometry(.1,6,4).scale(.85,.8,1.5),.12*s,1.99,.84),{b:0,g:G.DOVES,c:FIX,f:'#efede6'});
    part(L,at(new THREE.SphereGeometry(.055,7,5),.12*s,2.08,.98),{b:0,g:G.DOVES,c:FIX,f:'#e2ded6'})}
  // satchel of a traveller or merchant
  part(L,at(new THREE.BoxGeometry(.06,1.15,.02).rotateZ(.62),.02,2.0,.31),{b:0,g:G.SATCHEL,c:FIX,f:'#6b4a2e'});
  part(L,at(new THREE.BoxGeometry(.06,1.15,.02).rotateZ(-.62),.02,2.0,-.31),{b:0,g:G.SATCHEL,c:FIX,f:'#6b4a2e'});
  part(L,at(new THREE.BoxGeometry(.11,.26,.3),.4,1.52,0),{b:0,g:G.SATCHEL,c:FIX,f:'#7a5534'});
  return mergeGeometries(L)}

function farGeo(k){const L=[];L.f=kf(k);
  part(L,lathe([[.001,1.58],[.34,1.6],[.43,2.2],[.45,2.42],[.3,2.62],[.1,2.71],[.001,2.72]],6,{fz:.68}),{b:0,g:G.BASE,c:ROBE});
  part(L,at(new THREE.SphereGeometry(.23,7,5).scale(1,1.12,1.06),0,2.95,.02),{b:1,g:G.BASE,c:SKIN});
  for(const s of[1,-1]){{const c=seg(.12,.12,[.42*s,2.5,0],[.44*s,1.5,.1],4);part(L,c,{b:s>0?2:3,g:G.BASE,c:ROBE})}}
  part(L,lathe([[.35,1.66],[.42,1.0],[.49,.2],[.38,.13]],6,{fz:.8}),{b:6,g:G.LONG,c:ROBE});
  part(L,lathe([[.35,1.66],[.46,.98],[.36,.95]],6,{fz:.8}),{b:6,g:G.SHORT,c:ROBE});
  for(const s of[1,-1])part(L,seg(.08,.08,[.14*s,.05,0],[.14*s,1.05,0],3),{b:s>0?4:5,g:G.SHORT,c:SKIN});
  part(L,at(new THREE.SphereGeometry(.24,6,3,0,Math.PI*2,0,Math.PI*.5).rotateX(-.35),0,2.97,.02),{b:1,g:G.HAIRM,c:HAIR});
  part(L,at(new THREE.SphereGeometry(.17,5,3).scale(1,1.1,.8),0,2.82,.1),{b:1,g:G.BEARD,c:HAIR});
  part(L,at(new THREE.SphereGeometry(.255,6,3,0,Math.PI*2,0,Math.PI*.5),0,2.98,0),{b:1,g:G.HEADCL,c:ACC});
  part(L,lathe([[.26,2.98],[.3,2.74],[.42,2.5]],5,{p0:Math.PI*.45,pl:Math.PI*1.1}),{b:0,g:G.HEADCL,c:ACC});
  part(L,lathe([[.4,1.4],[.5,1.0],[.53,.6]],6,{p0:.5,pl:Math.PI*2-1,fz:.82}),{b:6,g:G.MANTLE,c:MANT});
  part(L,lathe([[.3,2.62],[.49,2.4],[.47,1.4]],4,{p0:Math.PI*.7,pl:Math.PI*.6,fz:.85}),{b:0,g:G.MANTLE,c:MANT});
  part(L,lathe([[.001,3.27],[.24,3.17],[.29,2.9],[.36,2.62],[.52,2.3],[.56,1.2],[.58,.62]],7,{p0:.62,pl:Math.PI*2-1.24,fz:.86}),{b:0,g:G.VEIL,c:MANT});
  part(L,lathe([[.001,3.42],[.26,3.34],[.285,3.06],[.24,2.98]],6),{b:1,g:G.PRIEST,c:FIX,f:'#f6f3ea'});
  part(L,lathe([[.38,1.76],[.4,1.98]],6,{fz:.72}),{b:0,g:G.PRIEST,c:FIX,f:'#6b2552'});
  part(L,at(new THREE.BoxGeometry(.36,.36,.05),0,2.14,.33),{b:0,g:G.HP,c:MET,f:'#d4a945'});
  part(L,lathe([[.001,3.3],[.24,3.19],[.278,2.96],[.37,2.82]],6),{b:1,g:G.LEG,c:MET,f:'#b48a4e'});
  part(L,at(new THREE.BoxGeometry(.07,.22,.46),0,3.4,-.02),{b:1,g:G.LEG,c:FIX,f:'#a51f1f'});
  part(L,lathe([[.38,1.72],[.48,2.3],[.36,2.58]],6,{fz:.7}),{b:0,g:G.LEG,c:MET,f:'#a9aeb1'});
  part(L,at(new THREE.SphereGeometry(.5,5,3).scale(1,.42,.52),0,1.98,.72),{b:0,g:G.LAMB,c:FIX,f:'#ece6d6'});
  part(L,lathe([[.001,3.22],[.3,3.3],[.33,3.5],[.001,3.52]],5),{b:1,g:G.BASKET,c:FIX,f:'#a8814e'});
  part(L,at(new THREE.BoxGeometry(.52,.22,.32),0,1.9,.84),{b:0,g:G.DOVES,c:FIX,f:'#d9d2c4'});
  return mergeGeometries(L)}

const HEAD=`uniform float uT;attribute vec4 hd;attribute vec3 fc;attribute vec4 iA;attribute vec4 iB;attribute vec4 iC0;attribute vec4 iC1;attribute vec4 iC2;attribute vec4 iC3;
mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void humX(inout vec3 p,inout vec3 n){int m=int(iB.y+.5),g=int(hd.y+.5);if(((m>>g)&1)==0){p=vec3(0.);return;}
 float bn=hd.x,ph=iA.x,mv=min(iA.y,1.),rn=clamp(iA.y-1.,0.,1.),sw=sin(ph),pose=iA.w,sd=iA.z*13.7;
 bool lg=((m>>1)&1)==1;float lp=lg?1.5:1.55,la=(lg?.3:.46)*(1.+.6*rn)*mv;
 float look=iA.z*.65*sin(uT*.31+sd)*(1.-.6*mv);
 mat3 R=mat3(1.);vec3 pv=vec3(0.);
 if(bn>6.5){pv=vec3(0.,2.72,0.);R=rY(look*clamp((bn-7.)/.98,0.,1.));}
 else if(bn>5.5){float sl=sin(sw*la),k=smoothstep(-.17,.17,p.x),dr=max(lp-.05-p.y,0.);
   p.z+=mix(sl,-sl,k)*dr;p.y+=abs(sl)*dr*dr*.12;
   pv=vec3(0.,1.75,0.);R=rX(-.03*mv+sin(ph*2.)*.025*mv)*rZ(sw*.045*mv+sin(uT*.9+sd)*.012);}
 else if(bn>3.5){float s=bn<4.5?1.:-1.;pv=vec3(.13*s,lp,0.);R=rX(sw*s*la);}
 else if(bn>1.5){float s=bn<2.5?1.:-1.;pv=vec3(.4*s,2.52,0.);
   float a=-sw*s*.52*mv*(1.+.55*rn)+sin(uT*1.2+sd+s)*.05*(1.-mv);
   if(pose>.5&&pose<1.5)a=-.8+sin(uT*1.4+sd)*.03;
   else if(pose>1.5&&pose<2.5)a=s>0.?-2.85:a;
   else if(pose>2.5&&pose<3.5)a=s>0.?iB.z:iB.w;
   R=rX(a)*rZ(s*(.07+.05*mv+.06*rn));}
 else if(bn>.5){pv=vec3(0.,2.72,0.);R=rY(look)*rX(sin(uT*.5+sd)*.05+.06*abs(sw)*mv);}
 p=R*(p-pv)+pv;n=R*n;
 if(bn<3.5||bn>6.5){mat3 T=rY(-sw*.08*mv)*rX(.04*mv);p=T*p;n=T*n;
   if(rn>0.){mat3 Q=rX(.2*rn);p=Q*(p-vec3(0.,1.6,0.))+vec3(0.,1.6,0.);n=Q*n;}
   p.y+=sin(uT*1.6+sd)*.008*(p.y-1.6);}
 if(pose>3.5){float bw=clamp(pose-4.,0.,1.);if(bn<3.5||bn>6.5){mat3 B=rX(1.2*bw);p=B*(p-vec3(0.,1.55,0.))+vec3(0.,1.55,0.);n=B*n;}p.y-=1.05*bw;}
 p.y+=abs(cos(ph))*.07*mv*(1.+1.3*rn);}
`;
const SH={k:'hum4'};
function humMat(){const m=new THREE.MeshStandardMaterial({roughness:.9,metalness:0,side:THREE.DoubleSide});m.envMapIntensity=1.2;
  m.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;
    sh.vertexShader=HEAD+'varying vec3 vPal;varying float vMet;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal);vec3 _hp=vec3(position);humX(_hp,objectNormal);')
      .replace('#include <begin_vertex>','vec3 transformed=_hp;float _pc=hd.z;vec3 _c4=vec3(iC0.w,iC1.w,iC2.w);vec3 _col=_pc<.5?iC0.rgb:_pc<1.5?iC1.rgb:_pc<2.5?iC2.rgb:_pc<3.5?iC3.rgb:_pc<4.5?_c4:fc;vPal=(_pc<4.5?_col*fc:_col)*hd.w;vMet=_pc>5.5?1.:0.;');
    sh.fragmentShader='varying vec3 vPal;varying float vMet;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vPal;')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,vMet);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,1.,vMet);')};
  m.customProgramCacheKey=()=>SH.k;ENVMATS.push(m);if(ENVMATS[0].envMap)m.envMap=ENVMATS[0].envMap;return m}
function humDepth(){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  m.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.vertexShader=HEAD+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position);vec3 _n=vec3(0.,1.,0.);humX(transformed,_n);')};
  m.customProgramCacheKey=()=>SH.k+'d';return m}
function mkIM(base,n,shadow){const g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);g.setIndex(base.index);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.7,0),4);const A={};
  for(const k of['iA','iB','iC0','iC1','iC2','iC3']){A[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);A[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,A[k])}
  const im=new THREE.InstancedMesh(g,humMat(),n);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.customDepthMaterial=humDepth();im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;return{im,A}}
// what each person wears
const MANTC=['#e9e3d4','#d8cdb6','#c9b89a','#efe9dc','#bfae8c','#8a7458','#e2dccd','#6d6250'];
const bit=(...a)=>a.reduce((s,k)=>s|(1<<G[k]),0);
function dress(p){if(p.H)return p.H;const rr=Math.random,H={pose:0,look:.25+rr()*.75};let F,c0=p.robe,c1=p.robe,c4=p.belt||'#5a3b24',c3=p.beard||'#2d2018';
  const kid=(p.sc||1)<.7,temple=['outer','stoa','nashim','yisrael'].includes(p.zk)||(p.zk==='city'&&p.path&&p.route&&p.route.length<=10&&rr()<.5);
  if(p.hp){F=bit('BASE','LONG','PRIEST','HP','BEARD');c0='#24387e';H.look=.3}
  else if(p.legion||p.cap==='#b08d57'){F=bit('BASE','SHORT','LEG');c0='#9b2323';c4='#3b2a1c'}
  else if(p.priest){F=bit('BASE','LONG','PRIEST','BEARD');c0='#f4f1e8'}
  else if(p.woman){F=bit('BASE','LONG','VEIL','HAIRW','SANDAL','BELT');c1=p.cap&&p.cap!==p.robe?p.cap:rnd(MANTC);if(rr()<.45)F|=bit('CLAVI');c4=rnd(['#7a3b2e','#3f5a6e','#c79a3a','#5e4a6e','#efe5d0']);
    if(!kid){const q=rr();if(q<.16){F|=bit('BASKET');H.pose=2}else if(temple&&q<.26){F|=bit('DOVES');H.pose=1}}}
  else{F=bit('BASE','LONG','SANDAL','BELT');if(!kid&&(p.bs??1)>.01)F|=bit('BEARD');
    const hc=rr();if(hc<.62){F|=bit('HEADCL');c4=p.cap||rnd(['#e9e1cf','#cfc2a3','#8c6d4c'])}else F|=bit('HAIRM');
    if(!kid&&rr()<(p.robe==='#ece8dc'?.2:.55)){F|=bit('MANTLE');c1=rnd(MANTC)}
    if(rr()<.4)F|=bit('CLAVI');if(!kid&&rr()<.1&&!p.fixed)F|=bit('SATCHEL');
    if(!kid&&!p.fixed&&!p.npc&&!p.patrol){const q=rr();if(temple&&q<.11){F|=bit('LAMB');H.pose=1}else if(temple&&q<.16){F|=bit('DOVES');H.pose=1}}
    if(p.robe==='#ece8dc'&&p.fixed&&!p.npc)H.pose=1}
  if(p.npc&&p.npc.id==='levi')H.pose=0;
  if(p.Fx!=null)F=p.Fx;if(p.mantle)c1=p.mantle;H.F=F;H.c=[lin(c0),lin(c1),lin(p.skin||'#b88560'),lin(c3),lin(c4)];return p.H=H}
function putCol(S,j,p){const H=dress(p),c=H.c,o=j*4,A=S.A;
  A.iC0.array.set([c[0][0],c[0][1],c[0][2],c[4][0]],o);A.iC1.array.set([c[1][0],c[1][1],c[1][2],c[4][1]],o);A.iC2.array.set([c[2][0],c[2][1],c[2][2],c[4][2]],o);A.iC3.array.set([c[3][0],c[3][1],c[3][2],0],o);
  A.iB.array[o]=0;A.iB.array[o+1]=H.F;A.iB.array[o+2]=p.a1||0;A.iB.array[o+3]=p.a2||0}
function putAnim(S,j,p){const o=j*4,a=S.A.iA.array;a[o]=p.ph2||0;a[o+1]=p.mvS||0;a[o+2]=p.H.look;a[o+3]=p.H.pose}
function putMat(S,j,x,y,z,ry,sc){const e=S.im.instanceMatrix.array,o=j*16,c=Math.cos(ry)*sc,s=Math.sin(ry)*sc;
  e[o]=c;e[o+1]=0;e[o+2]=-s;e[o+3]=0;e[o+4]=0;e[o+5]=sc;e[o+6]=0;e[o+7]=0;e[o+8]=s;e[o+9]=0;e[o+10]=c;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1}
const KIND=p=>(dress(p).F&((1<<G.PRIEST)|(1<<G.HP)|(1<<G.LEG)))?'spec':'civ';
const NM=GFX.nearPeople,NR=GFX.nearRadius,FAR2=GFX.farPeople**2;let frame=0;const P={},BASE={};
function init(people){for(const k of['civ','spec']){BASE[k]=nearGeo(k);const list=people.filter(p=>KIND(p)===k);
    P[k]={list,near:mkIM(BASE[k],NM[k],true),far:mkIM(farGeo(k),Math.max(1,list.length),false),sel:[]};
    list.forEach((p,i)=>{p.ph2=Math.random()*6.3;p.mvS=0;p.fi=i;putCol(P[k].far,i,p)});
    for(const q in P[k].far.A)P[k].far.A[q].needsUpdate=true;scene.add(P[k].near.im,P[k].far.im);
    console.log('people verts',k,BASE[k].attributes.position.count,P[k].far.im.geometry.attributes.position.count,list.length)}}
// called every frame; near people get the detailed body, the rest the simple one
function update(people,cam,walking){frame++;const R2=walking?NR*NR:(cam.position.y<120?(NR*.8)**2:0),RS=walking?NR*NR:(cam.position.y<160?(NR*1.7)**2:0),cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
  for(const k in P){const Q=P[k],sel=Q.sel;sel.length=0;
    for(const p of Q.list){if(p.hide){putMat(Q.far,p.fi,0,-500,0,0,0);continue}const d2=(p.px-cx)**2+(p.py-cy)**2+(p.pz-cz)**2;p.d2=d2;if(d2<(k==='spec'?RS:R2)){sel.push(p);p.nf=frame}}
    if(sel.length>NM[k]){sel.sort((a,b)=>a.d2-b.d2);for(let i=NM[k];i<sel.length;i++)sel[i].nf=0;sel.length=NM[k]}
    let fb=0;for(const p of Q.list){if(p.hide)continue;if(p.nf===frame||p.d2>FAR2)putMat(Q.far,p.fi,0,-500,0,0,0);else{putMat(Q.far,p.fi,p.px,p.py,p.pz,p.ry,p.sc||1);putAnim(Q.far,p.fi,p);if(p.svc){const o=p.fi*4,b=Q.far.A.iB.array;b[o+2]=p.a1||0;b[o+3]=p.a2||0;fb=1}}}if(fb)Q.far.A.iB.needsUpdate=true;
    sel.forEach((p,j)=>{putMat(Q.near,j,p.px,p.py,p.pz,p.ry,p.sc||1);putCol(Q.near,j,p);putAnim(Q.near,j,p)});
    Q.near.im.count=sel.length;Q.near.im.instanceMatrix.needsUpdate=true;Q.far.im.instanceMatrix.needsUpdate=true;
    for(const q of['iA','iB','iC0','iC1','iC2','iC3'])Q.near.A[q].needsUpdate=true;Q.far.A.iA.needsUpdate=true}}
// single figures (the walker, the legionaries of the duel); they move by their parent object and are animated from its speed
const solos=[];const wv=new THREE.Vector3();
function solo(spec,obj,opt={}){const p=Object.assign({ph2:0,mvS:0},spec);dress(p);const S=mkIM(BASE[KIND(p)],1,true);putCol(S,0,p);putMat(S,0,0,0,0,0,1);
  for(const k in S.A)S.A[k].needsUpdate=true;S.im.instanceMatrix.needsUpdate=true;S.im.count=1;const o={S,p,obj,last:null,opt};solos.push(o);return S.im}
function tickSolos(dt){for(let i=solos.length-1;i>=0;i--){const o=solos[i];if(!o.obj.parent&&o.obj.type!=='Scene'){if(o.dead)solos.splice(i,1);o.dead=true;continue}
  o.obj.getWorldPosition(wv);let sp=0;if(o.last&&dt>0)sp=Math.hypot(wv.x-o.last.x,wv.z-o.last.z)/dt;o.last=o.last||new THREE.Vector3();o.last.copy(wv);
  if(o.opt.ride&&o.opt.ride())sp=0;const p=o.p,mv=sp>.35?(sp<5.5?Math.min(1,sp/1.6):1+Math.min(1,(sp-5.5)/5)):0;p.mvS+=(mv-p.mvS)*Math.min(1,dt*8);p.ph2+=dt*(sp<5?sp*2.3:11.5+(Math.min(sp,18)-5)*.62);
  if(o.opt.arms){const a=o.opt.arms();if(a){p.H.pose=3;p.a1=a[0];p.a2=a[1]}else p.H.pose=o.opt.pose||0;const A=o.S.A.iB;A.array[2]=p.a1||0;A.array[3]=p.a2||0;A.needsUpdate=true}
  putAnim(o.S,0,p);o.S.A.iA.needsUpdate=true}}
return{G,U,init,update,solo,tickSolos,dress}})();

HUM.init(people);
const dmy=new THREE.Object3D(),mA=new THREE.Matrix4();
// animals (illustrative: fat-tailed sheep and oxen of the region)
const col=(g,c)=>{g=g.index?g.toNonIndexed():g;const cc=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=cc.r;a[i*3+1]=cc.g;a[i*3+2]=cc.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const legs=(r,h,pts,c)=>pts.map(([x,z])=>col(new THREE.CylinderGeometry(r,r*.8,h,5).translate(x,h/2,z),c));
const sheepG=mergeGeometries([col(new THREE.SphereGeometry(1,12,8).scale(.42,.4,.7).translate(0,.9,0),'#ece5d3'),col(new THREE.SphereGeometry(.24,8,6).translate(0,.8,-.66),'#e6dfcc'),
  col(new THREE.SphereGeometry(1,8,6).scale(.15,.17,.27).translate(0,1.1,.8),'#6b4a33'),col(new THREE.BoxGeometry(.24,.05,.1).translate(.15,1.15,.72),'#5a3e2b'),col(new THREE.BoxGeometry(.24,.05,.1).translate(-.15,1.15,.72),'#5a3e2b'),
  ...legs(.055,.62,[[.2,.4],[-.2,.4],[.2,-.4],[-.2,-.4]],'#3b2c22')]);
const oxG=mergeGeometries([col(new THREE.SphereGeometry(1,14,10).scale(.72,.78,1.5).translate(0,1.95,0),'#8a5a37'),col(new THREE.BoxGeometry(.55,.62,.85).translate(0,2.05,1.75),'#7d5132'),
  col(new THREE.BoxGeometry(.46,.36,.28).translate(0,1.85,2.24),'#3a2a20'),col(new THREE.ConeGeometry(.07,.55,5).rotateZ(-1.1).translate(.48,2.45,1.62),'#ddd3bd'),col(new THREE.ConeGeometry(.07,.55,5).rotateZ(1.1).translate(-.48,2.45,1.62),'#ddd3bd'),
  col(new THREE.CylinderGeometry(.04,.03,1.1,4).rotateX(.25).translate(0,1.55,-1.5),'#5e3d26'),...legs(.15,1.35,[[.42,.95],[-.42,.95],[.42,-.95],[-.42,-.95]],'#5e3d26')]);
const flock=[],herd=[];
for(let i=0;i<34;i++){const zn=zones.flock,[x,z]=pick(zn),[tx,tz]=pick(zn);flock.push({zn,x,z,y:0,tx,tz,sp:.55,w:Math.random()*12,pause:14,ry:Math.random()*6.3})}
for(const [x,z] of[[-68,-176.8],[-60,-176.8],[-52,-172.8],[-44,-168.8],[-60,-164.8],[-52,-160.8]])flock.push({fixed:true,x,z,y:16,ry:Math.random()*6.3});
for(let i=0;i<7;i++){const zn=zones.herd,[x,z]=pick(zn),[tx,tz]=pick(zn);herd.push({zn,x,z,y:0,tx,tz,sp:.75,w:Math.random()*14,pause:18,ry:Math.random()*6.3,col:rnd(['#ffffff','#d9c6b2','#b8a491','#fff1e2'])})}
const mkIM=(g,arr)=>{const im=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),arr.length);arr.forEach((p,i)=>im.setColorAt(i,new THREE.Color(p.col||'#ffffff')));im.castShadow=true;im.frustumCulled=false;scene.add(im);return im};
const flockIM=mkIM(sheepG,flock),herdIM=mkIM(oxG,herd);
// lyres for the Levites
{const lyG=mergeGeometries([new THREE.BoxGeometry(.38,.26,.1),new THREE.CylinderGeometry(.025,.025,.62,5).rotateZ(-.25).translate(.15,.32,0),new THREE.CylinderGeometry(.025,.025,.62,5).rotateZ(.25).translate(-.15,.32,0),new THREE.CylinderGeometry(.02,.02,.5,5).rotateZ(Math.PI/2).translate(0,.6,0)].map(g=>g.toNonIndexed()));
 levites.lyre=inst(lyG,M('#8a5a2b',{roughness:.7}),levites.slice(0,10),(d,p)=>{d.position.set(p.x+.5,p.y+1.75,p.z);d.rotation.set(0,Math.PI/2,.2)},false)}
function stepPeople(dt,t){HUM.U.uT.value=t;
  for(const p of people){let x,y,z,mv=0;
    if(p.path){const rt=p.route||route,a=rt[p.seg],b=rt[(p.seg+1)%rt.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      p.t+=p.sp*dt/L;if(p.t>=1){p.t=0;p.seg=(p.seg+1)%rt.length}
      x=a[0]+(b[0]-a[0])*p.t;y=a[1]+(b[1]-a[1])*p.t;z=a[2]+(b[2]-a[2])*p.t;turn(p,Math.atan2(b[0]-a[0],b[2]-a[2]),dt);mv=1;p.cx=x;p.cy=y;p.cz=z}
    else{if(p.svm!=null)mv=p.svm;else if(p.bowing)mv=0;else if(!p.fixed)mv=moveAgent(p,dt);x=p.x;y=p.y;z=p.z}
    p.px=x;p.py=y;p.pz=z;p.mvS+=(mv-p.mvS)*Math.min(1,dt*5);p.ph2+=dt*p.mvS*(p.sp||1.3)*2.4}
  HUM.update(people,camera,live.walk.on);HUM.tickSolos(dt);
  for(const [arr,im] of[[flock,flockIM],[herd,herdIM]]){arr.forEach((p,i)=>{if(!p.fixed)moveAgent(p,dt);dmy.position.set(p.x,p.y,p.z);dmy.rotation.set(0,p.ry,0);dmy.updateMatrix();im.setMatrixAt(i,dmy.matrix)});im.instanceMatrix.needsUpdate=true}}

export {HUM,col,dmy,flockIM,herdIM,legs,sheepG,stepPeople};
