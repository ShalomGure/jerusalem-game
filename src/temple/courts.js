// Soreg, Cheil, Ezrat Nashim, Nikanor gate, Azarah, architectural detail.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {R} from '../core/util.js';
import {scene} from '../core/renderer.js';
import {BDOOR,DARK,GDOOR,GOLD,M,PAVE,STEP,STONE,WOOD} from '../world/materials.js';
import {B,UB,inst,wall} from '../world/helpers.js';

/* ---------- Soreg & Cheil (Middot 2:3) ---------- */
for(let i=0;i<12;i++){const e=(11-i)*.6;B(-220-e,137+e,0,(i+1)*.5,-215-e,-50+e,PAVE,false)}
{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.strokeStyle='#7a5532';g.lineWidth=5;
 g.strokeRect(2,2,124,60);g.lineWidth=3;for(let i=-64;i<128;i+=16){g.beginPath();g.moveTo(i,62);g.lineTo(i+60,2);g.moveTo(i,2);g.lineTo(i+60,62);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
 const side=(len,x,z,ry)=>{const tt=t.clone();tt.needsUpdate=true;tt.repeat.set(len/3,1);
   const m=new THREE.Mesh(new THREE.PlaneGeometry(len,1.67),new THREE.MeshStandardMaterial({map:tt,alphaTest:.5,side:THREE.DoubleSide,roughness:.9}));
   m.position.set(x,.84,z);m.rotation.y=ry;m.castShadow=true;scene.add(m)};
 side(377,-41,-225,0);side(377,-41,-40,0);side(185,-229.5,-132.5,Math.PI/2);side(185,147.5,-132.5,Math.PI/2)}

/* ---------- Ezrat Nashim (Middot 2:5) ---------- */
wall('x',-15.5,127,-202.5,5,6,30,[{c:55,w:10,top:26}],STONE);
wall('x',-15.5,127,-62.5,5,6,30,[{c:55,w:10,top:26}],STONE);
wall('z',-205,-60,124.5,5,6,30,[{c:-132.5,w:10,top:26}],STONE);
B(122,131,6,36,-146,-137.5,STONE);B(122,131,6,36,-127.5,-119,STONE);B(122,131,26,36,-137.5,-127.5,STONE);
for(const [a,b,z] of[[-13,27,-160],[82,122,-160],[-13,27,-105],[82,122,-105]])wall('x',a,b,z,2,6,22,[{c:(a+b)/2,w:6,top:16}],STONE);
for(const [a,b,x] of[[-200,-160,27],[-200,-160,82],[-105,-65,27],[-105,-65,82]])wall('z',a,b,x,2,6,22,[{c:(a+b)/2,w:6,top:16}],STONE);
B(27,82,16,17,-200,-195,STONE);B(27,82,16,17,-70,-65,STONE);B(117,122,16,17,-160,-105,STONE); // gzuztra
B(27,82,17,18.6,-195.4,-195,WOOD);B(27,82,17,18.6,-70,-69.6,WOOD);B(116.6,117,17,18.6,-160,-105,WOOD);
{const L=[];for(let i=0;i<60;i++)L.push({x:88+R()*28,z:-196+R()*30,y:6.4+(i%6)*.8,r:R()*3});
 inst(new THREE.CylinderGeometry(.35,.35,6,6),WOOD,L,(d,p)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(Math.PI/2,0,p.r)})}
// golden lamps of Simchat Beit HaShoeva (Sukkah 5:2)
const lampPos=[[35,-150],[70,-150],[35,-115],[70,-115]];const glowSpots=[];
for(const [x,z] of lampPos){const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.9,50,10),GOLD);p.position.set(x,31,z);p.castShadow=true;scene.add(p);
  for(const [dx,dz] of[[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]]){const bw=new THREE.Mesh(new THREE.CylinderGeometry(1.1,.6,1,10),GOLD);bw.position.set(x+dx,56,z+dz);scene.add(bw);
    B(x+Math.min(0,dx)-.2,x+Math.max(0,dx)+.2,55.2,55.6,z+Math.min(0,dz)-.2,z+Math.max(0,dz)+.2,GOLD);glowSpots.push([x+dx,57.2,z+dz])}}

/* ---------- Nikanor gate & 15 steps ---------- */
wall('z',-205,-60,-15.5,5,6,46,[{c:-132.5,w:10,sill:13.5,top:33.5}],STONE);
B(-20,-11,6,52,-150,-137.5,STONE);B(-20,-11,6,52,-127.5,-115,STONE);B(-20,-11,33.5,52,-137.5,-127.5,STONE);
B(-11,-10.5,13.5,33.5,-142.6,-137.5,BDOOR);B(-11,-10.5,13.5,33.5,-127.5,-122.4,BDOOR);
for(let i=0;i<15;i++){const r=20-i*.5,h=(i+1)*.5;const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,48,1,false,0,Math.PI),STEP);
  m.position.set(-11,6+h/2,-132.5);m.receiveShadow=true;m.userData.solid=true;m.castShadow=i<2;scene.add(m)}

/* ---------- Azarah 187×135 (Middot 5:1) ---------- */
B(-205,-29,6,16,-200,-65,PAVE,false);B(-29,-18,6,13.5,-200,-65,PAVE,false);
B(-32.5,-29,16,17.5,-168,-97,STEP); // duchan
B(-29,-28,13.5,14.75,-196,-176,STEP);B(-29,-28,13.5,14.75,-89,-69,STEP);
const gates=[-50,-100,-150];
wall('x',-210,-18,-202.5,5,6,46,gates.map(c=>({c,w:10,sill:16,top:36})),STONE);
wall('x',-210,-18,-62.5,5,6,46,gates.map(c=>({c,w:10,sill:16,top:36})),STONE);
wall('z',-205,-60,-207.5,5,6,46,[],STONE);
for(const c of gates)for(const [z,s] of[[-202.5,-1],[-62.5,1]]){
  B(c-9,c-5,6,54,z-4,z+4,STONE);B(c+5,c+9,6,54,z-4,z+4,STONE);B(c-5,c+5,46,54,z-4,z+4,STONE);
  for(let k=0;k<10;k++){const o=z+s*2.5,e=o+s*(10-k);B(c-5,c+5,6,7+k,Math.min(o,e),Math.max(o,e),STEP,false)}}

/* ---------- architectural detail ---------- */
{const merG=mergeGeometries([new THREE.BoxGeometry(1.7,1.6,1.1).translate(0,.8,0),new THREE.BoxGeometry(1.1,1.1,1.1).translate(0,2.15,0)]);
 const L=[];const run=(dir,a0,a1,c,y,step=3.2)=>{for(let a=a0+1.2;a<a1-.8;a+=step)L.push(dir==='x'?{x:a,z:c,y}:{x:c,z:a,y})};
 run('x',-250,250,-249.3,30);run('z',-250,250,-249.3,30);run('x',-250,250,249.3,52);run('z',-250,-146,249.3,12);run('z',-119,250,249.3,12);
 run('x',-210,-18,-204.3,46);run('x',-210,-18,-60.7,46);run('z',-205,-60,-209.3,46);
 run('x',-13,127,-204.3,30);run('x',-13,127,-60.7,30);run('z',-205,-60,126.3,30);
 inst(merG,M('#ddd0b0',{roughness:.9}),L,(d,p)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(0,Math.abs(p.x)>249||Math.abs(p.x+209.3)<.1||Math.abs(p.x-126.3)<.1?Math.PI/2:0,0)});
 const P=[];const pil=(dir,a0,a1,c,y0,h,skip=[])=>{for(let a=a0+4;a<a1-2;a+=8)if(!skip.some(g=>Math.abs(a-g)<7))P.push({dir,a,c,y0,h})};
 pil('x',-250,250,-250.35,0,30,[-60]);pil('z',-250,250,-250.35,0,30,[0]);pil('x',-250,250,250.35,0,52,[-121]);pil('z',-250,250,250.35,0,12,[-132.5,-140,-125]);
 pil('x',-210,-18,-205.35,6,40,[-50,-100,-150]);pil('x',-210,-18,-59.65,6,40,[-50,-100,-150]);pil('z',-205,-60,-210.35,6,40);
 pil('x',-13,127,-205.35,6,24,[55]);pil('x',-13,127,-59.65,6,24,[55]);pil('z',-205,-60,127.35,6,24,[-132.5]);
 inst(UB,M('#d3c3a0',{roughness:.9}),P,(d,p)=>{if(p.dir==='x'){d.position.set(p.a,p.y0+p.h/2,p.c);d.scale.set(2.2,p.h,.7)}else{d.position.set(p.c,p.y0+p.h/2,p.a);d.scale.set(.7,p.h,2.2)}});
 const W=[];for(let x=-234;x<=234;x+=12)W.push({x,z:202.8},{x,z:231.2});
 inst(UB,DARK,W,(d,p)=>{d.position.set(p.x,40,p.z);d.scale.set(3,7,.4)},false)}
const CO=M('#ece4d2',{roughness:.6});
B(-246,246,24,25.2,-225,-224.4,CO);B(-246,246,25.2,26.7,-225,-223.8,CO);
B(-232,-231.4,24,25.2,-225,186,CO);B(-232,-230.8,25.2,26.7,-225,186,CO);
B(-246,246,28,29.2,185.4,186,CO);B(-246,246,29.2,30.7,184.8,186,CO);B(-246,246,49.2,50.7,201,202,CO);
// gates plated with gold, except Nikanor (Middot 2:3)
{const lf=(x0,x1,y0,y1,z0,z1)=>B(x0,x1,y0,y1,z0,z1,GDOOR,false);
 for(const c of gates){lf(c-10,c-5,16,36,-198.5,-198.2);lf(c+5,c+10,16,36,-198.5,-198.2);lf(c-10,c-5,16,36,-66.8,-66.5);lf(c+5,c+10,16,36,-66.8,-66.5)}
 lf(45,50,6,26,-200,-199.7);lf(60,65,6,26,-200,-199.7);lf(45,50,6,26,-65.3,-65);lf(60,65,6,26,-65.3,-65);
 lf(121.7,122,6,26,-142.5,-137.5);lf(121.7,122,6,26,-127.5,-122.5);
 lf(243.7,244,0,20,-142.5,-137.5);lf(243.7,244,0,20,-127.5,-122.5);
 lf(-70,-65,0,20,-246,-245.7);lf(-55,-50,0,20,-246,-245.7);lf(-246,-245.7,0,20,-10,-5);lf(-246,-245.7,0,20,5,10)}

export {CO,gates,glowSpots};
