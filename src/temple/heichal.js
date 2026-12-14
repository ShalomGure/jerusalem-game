// Heichal and Ulam (Middot 3:6-8, 4:6-7).
import * as THREE from 'three';
import {scene} from '../core/renderer.js';
import {DARK,GOLD,M,MARBLE,STEP,STONE,WOOD} from '../world/materials.js';
import {B,inst} from '../world/helpers.js';
import {CO} from './courts.js';
import {gc} from './altar.js';

/* ---------- Heichal & Ulam (Middot 3:6-8, 4:6-7) ---------- */
B(-194,-94,16,22,-182.5,-82.5,STONE);
for(let k=0;k<12;k++)B(-94,-82-k,16,16.5+k*.5,-152.5,-112.5,STEP,false);
// Ulam: front wall 5, interior 11 deep, 15 wider than the heichal on each side (Middot 4:7)
B(-99,-94,22,122,-182.5,-142.5,MARBLE);B(-99,-94,22,122,-122.5,-82.5,MARBLE);B(-99,-94,62,122,-142.5,-122.5,MARBLE);
B(-110,-99,22,122,-182.5,-177.5,MARBLE);B(-110,-99,22,122,-87.5,-82.5,MARBLE);B(-110,-99,62,122,-177.5,-87.5,MARBLE);
// Heichal front wall 6 with its gate 20×10 (Middot 4:1)
B(-116,-110,22,122,-182.5,-137.5,MARBLE);B(-116,-110,22,122,-127.5,-82.5,MARBLE);B(-116,-110,42,122,-137.5,-127.5,MARBLE);
B(-110,-109.2,22,42,-140,-137.5,GOLD);B(-110,-109.2,22,42,-127.5,-125,GOLD);
B(-110,-109,44,44.8,-141,-124,GOLD);
for(let k=0;k<5;k++)B(-94.8,-93.3,62+k*1.6,63.4+k*1.6,-142.5-(k+1),-122.5+(k+1),WOOD);
// Heichal 40, amah traksin 1, Kodesh HaKodashim 20 — interior 20 wide, 40 high (Middot 4:6-7)
B(-194,-116,22,122,-167.5,-142.5,MARBLE);B(-194,-116,22,122,-122.5,-97.5,MARBLE);B(-194,-116,62,122,-142.5,-122.5,MARBLE);
B(-194,-177,22,62,-142.5,-122.5,MARBLE);
const IG=M('#d6a640',{metalness:.55,roughness:.38});
B(-156,-116,22,62,-142.5,-142.2,IG,false);B(-156,-116,22,62,-122.8,-122.5,IG,false);B(-156,-116,61.7,62,-142.5,-122.5,IG,false);
B(-116.3,-116,42,62,-137.5,-127.5,IG,false);
{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');
 ['#2a3a7a','#5a2a6a','#9b1f2a','#efe8da'].forEach((col,i)=>{for(let y=i*8;y<256;y+=32){g.fillStyle=col;g.fillRect(0,y,64,8)}});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const PM=new THREE.MeshStandardMaterial({map:t,roughness:1});
 B(-157,-156.8,22,62,-142.5,-122.5,PM);B(-156.2,-156,22,62,-142.5,-122.5,PM)}
B(-170,-164,22,22.25,-135,-130,M('#9c8f7c',{roughness:1})); // even ha-shtiya
// vessels: shulchan north, menorah south, golden altar between (Menachot 98b; Ex 25)
const flameMat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
{const x=-140,z=-127,y=22;
 const sh=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,3,8),IG);sh.position.set(x,y+1.5,z);scene.add(sh);
 const bs=new THREE.Mesh(new THREE.CylinderGeometry(.45,.65,.4,6),IG);bs.position.set(x,y+.2,z);scene.add(bs);
 for(const r of[.45,.9,1.35]){const a=new THREE.Mesh(new THREE.TorusGeometry(r,.07,6,28,Math.PI),IG);a.rotation.z=Math.PI;a.position.set(x,y+3,z);scene.add(a)}
 for(const dx of[-1.35,-.9,-.45,0,.45,.9,1.35]){const cup=new THREE.Mesh(new THREE.CylinderGeometry(.13,.07,.15,8),IG);cup.position.set(x+dx,y+3.05,z);scene.add(cup);
   const f=new THREE.Sprite(flameMat);f.position.set(x+dx,y+3.3,z);f.scale.setScalar(.65);scene.add(f)}
 const ml=new THREE.PointLight(0xffc070,900,90,2);ml.position.set(x,y+4,z);scene.add(ml)}
{const x=-140,z=-138,y=22;B(x-1,x+1,y+1.38,y+1.5,z-.5,z+.5,IG);for(const a of[-.9,.9])for(const b of[-.4,.4])B(x+a-.06,x+a+.06,y,y+1.38,z+b-.06,z+b+.06,IG);
 const BR=M('#c98d4a',{roughness:.9});for(const a of[-.5,.5])for(let k=0;k<6;k++)B(x+a-.4,x+a+.4,y+1.5+k*.28,y+1.76+k*.28,z-.45,z+.45,BR,false)}
{const x=-133,z=-132.5,y=22;B(x-.5,x+.5,y,y+2,z-.5,z+.5,IG);for(const a of[-.42,.42])for(const b of[-.42,.42])B(x+a-.08,x+a+.08,y+2,y+2.2,z+b-.08,z+b+.08,IG,false)}
for(let k=0;k<6;k++){const x=-188+k*12;B(x,x+2.5,88,100,-167.7,-167.4,DARK,false);B(x,x+2.5,88,100,-97.6,-97.3,DARK,false)}
const band=(x0,x1,z0,z1,y,h,o)=>{B(x0-o,x1+o,y,y+h,z0-o,z0,CO,false);B(x0-o,x1+o,y,y+h,z1,z1+o,CO,false);B(x0-o,x0,y,y+h,z0,z1,CO,false);B(x1,x1+o,y,y+h,z0,z1,CO,false)};
const spikes=[];
function parapet(x0,x1,z0,z1,y){B(x0,x1,y,y+3,z0,z0+1,MARBLE);B(x0,x1,y,y+3,z1-1,z1,MARBLE);B(x0,x0+1,y,y+3,z0,z1,MARBLE);B(x1-1,x1,y,y+3,z0,z1,MARBLE);
  for(let x=x0+1;x<x1;x+=2.5){spikes.push({x,z:z0+.5,y:y+3},{x,z:z1-.5,y:y+3})}for(let z=z0+1;z<z1;z+=2.5){spikes.push({x:x0+.5,z,y:y+3},{x:x1-.5,z,y:y+3})}}
parapet(-116,-94,-182.5,-82.5,122);parapet(-194,-116,-167.5,-97.5,122);
{const g=new THREE.ConeGeometry(.22,1.4,5);g.translate(0,.7,0);inst(g,GOLD,spikes,(d,p)=>{d.position.set(p.x,p.y,p.z)},false)}
