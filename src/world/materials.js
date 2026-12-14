// Procedural textures and the shared materials.
import * as THREE from 'three';
import {R} from '../core/util.js';
import {ANISO} from '../core/renderer.js';

/* ---------- textures ---------- */
function shade(hex,l){const n=parseInt(hex.slice(1),16);const c=[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,v+l)));return`rgb(${c})`}
function ashlar(base,rows,jit,margin,alt){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  g.fillStyle=base;g.fillRect(0,0,512,512);const rh=512/rows;
  for(let r=0;r<rows;r++){let x=-R()*120;while(x<512){const w=rh*(1.4+R()*2.2);
    g.fillStyle=shade(alt&&r%2?alt:base,(R()*2-1)*jit);g.fillRect(x,r*rh,w,rh);
    g.strokeStyle='rgba(60,45,25,.35)';g.lineWidth=2.5;g.strokeRect(x+1,r*rh+1,w-2,rh-2);
    if(margin){g.fillStyle='rgba(70,50,25,.07)';g.fillRect(x+2,r*rh+2,w-4,rh-4);g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=2;g.strokeRect(x+8,r*rh+8,w-16,rh-16);
      g.fillStyle='rgba(255,250,235,.13)';g.fillRect(x+9,r*rh+9,w-18,rh-18)}
    x+=w}}
  for(let i=0;i<14000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.07)';g.fillRect(R()*512,R()*512,1+R()*2,1+R()*2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t}
function slabs(base){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=shade(base,(R()*2-1)*10);g.fillRect(i*128,j*128,128,128)}
  g.strokeStyle='rgba(70,55,35,.35)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,512);g.moveTo(0,i*128);g.lineTo(512,i*128);g.stroke()}
  for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.06)';g.fillRect(R()*512,R()*512,2,2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t}
function stones(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#e9e3d6';g.fillRect(0,0,256,256);
  for(let i=0;i<130;i++){const x=R()*256,y=R()*256,rx=10+R()*22,ry=8+R()*15,ro=R()*3;g.fillStyle=shade('#e4ddcd',(R()*2-1)*14);g.strokeStyle='rgba(80,70,55,.35)';g.lineWidth=2;
    for(const ox of[-256,0,256])for(const oy of[-256,0,256]){g.beginPath();g.ellipse(x+ox,y+oy,rx,ry,ro,0,7);g.fill();g.stroke()}}
  g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t}
function marbleT(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const rows=8,rh=512/rows;
  g.fillStyle='#f3eee4';g.fillRect(0,0,512,512);
  for(let r=0;r<rows;r++){let x=-R()*200;while(x<512){const w=rh*(2.2+R()*2.6);const l=(R()*2-1)*7;
    for(const ox of[0,-512,512]){g.fillStyle=shade(R()<.15?'#efe6d6':'#f5f1e8',l);g.fillRect(x+ox,r*rh,w,rh)}
    g.save();g.beginPath();g.rect(x,r*rh,w,rh);g.clip();
    for(let k=0;k<2;k++){g.strokeStyle=`rgba(120,118,125,${.05+R()*.08})`;g.lineWidth=.6+R()*1.4;g.beginPath();const y0=r*rh+R()*rh;g.moveTo(x,y0);
      g.bezierCurveTo(x+w*.3,y0+(R()-.5)*rh*1.4,x+w*.6,y0+(R()-.5)*rh*1.4,x+w,y0+(R()-.5)*rh);g.stroke()}
    const gr=g.createRadialGradient(x+w*R(),r*rh+rh*R(),2,x+w/2,r*rh+rh/2,w*.7);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(220,205,180,.05)');g.fillStyle=gr;g.fillRect(x,r*rh,w,rh);g.restore();
    g.strokeStyle='rgba(95,85,70,.30)';g.lineWidth=1.6;g.strokeRect(x+.8,r*rh+.8,w-1.6,rh-1.6);x+=w}}
  for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.035)':'rgba(255,255,255,.06)';g.fillRect(R()*512,R()*512,1+R()*1.5,1+R()*1.5)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t}
function plateT(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#f2e6c8');gr.addColorStop(1,'#d9c69c');g.fillStyle=gr;g.fillRect(0,0,256,256);
  g.strokeStyle='#8a6a34';g.lineWidth=7;g.strokeRect(5,5,246,246);g.strokeStyle='#fff6dc';g.lineWidth=3;g.strokeRect(13,13,230,230);
  g.strokeStyle='#9c7a40';g.lineWidth=2;g.strokeRect(22,22,212,212);
  for(let i=0;i<12;i++)for(const [x,y] of[[13+i*20,13],[13+i*20,243],[13,13+i*20],[243,13+i*20]]){g.fillStyle='#fff3d0';g.beginPath();g.arc(x,y,3.2,0,7);g.fill()}
  g.save();g.translate(128,128);
  for(let k=0;k<12;k++){g.rotate(Math.PI/6);g.fillStyle=k%2?'#fff1cc':'#efdcae';g.strokeStyle='#8a6a34';g.lineWidth=2;g.beginPath();g.ellipse(0,-44,15,40,0,0,7);g.fill();g.stroke()}
  for(let k=0;k<12;k++){g.rotate(Math.PI/6);g.fillStyle='#fff8e2';g.beginPath();g.ellipse(0,-20,6,16,0,0,7);g.fill()}
  g.fillStyle='#8a6a34';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.fillStyle='#fff6da';g.beginPath();g.arc(-3,-3,7,0,7);g.fill();g.restore();
  for(let i=0;i<4000;i++){g.fillStyle=R()<.5?'rgba(80,50,10,.07)':'rgba(255,255,255,.08)';g.fillRect(R()*256,R()*256,2,2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t}
function doorT(){const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d');g.fillStyle='#e9dcc0';g.fillRect(0,0,128,512);
  for(let r=0;r<5;r++){const y=12+r*100;g.fillStyle='#8f7448';g.fillRect(12,y,104,88);g.fillStyle='#d8c59c';g.fillRect(20,y+8,88,72);g.fillStyle='#b59a68';g.fillRect(30,y+18,68,52);
    g.fillStyle='#fff2d0';g.beginPath();g.arc(64,y+44,11,0,7);g.fill();g.fillStyle='#8f7448';g.beginPath();g.arc(64,y+44,5,0,7);g.fill()}
  for(let y=6;y<512;y+=20)for(const x of[6,122]){g.fillStyle='#fff2d0';g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t}
const TEX={stone:ashlar('#d6c7a4',8,16,true),marble:marbleT(),pave:slabs('#d9cdb4'),altar:stones(),plate:plateT(),door:doorT()};
const cache={};
function texMat(kind,rx,ry){rx=Math.max(1,Math.round(rx*2)/2);ry=Math.max(1,Math.round(ry*2)/2);const k=kind+rx+'_'+ry;
  if(cache[k])return cache[k];const t=TEX[kind].clone();t.repeat.set(rx,ry);t.needsUpdate=true;
  const m=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:{marble:.4,altar:.9}[kind]??.5,roughness:kind==='marble'?.5:.92});m.userData.tex={kind,rx,ry};return cache[k]=m}
const STONE=(w,h,d)=>texMat('stone',Math.max(w,d)/22,h/11);
const MARBLE=(w,h,d)=>texMat('marble',Math.max(w,d)/26,h/13);
const PAVE=(w,h,d)=>texMat('pave',w/22,d/22);
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
const GOLD=M('#e3b54c',{metalness:1,roughness:.26});
const BRONZE=M('#a8743e',{metalness:.9,roughness:.35});
const GDOOR=M('#e8bb52',{metalness:1,roughness:.28,map:TEX.door,bumpMap:TEX.door,bumpScale:2}),BDOOR=M('#c58a4c',{metalness:.9,roughness:.32,map:TEX.door,bumpMap:TEX.door,bumpScale:2});
const ENVMATS=[GOLD,BRONZE,GDOOR,BDOOR];
const WOOD=M('#6d4a2c',{roughness:.9});
const DARK=M('#1c1611',{roughness:1});
const ALTAR=(w,h,d)=>texMat('altar',Math.max(w,d)/10,h/5);
const RED=M('#a01e1e',{roughness:.8});
const ROOF=M('#b9ab8e',{roughness:.95});
const STEP=M('#e4d9c4',{roughness:.8});
const DOOR=M('#2a1a0c',{emissive:'#ffb45e',emissiveIntensity:.5});

export {ALTAR,BDOOR,BRONZE,DARK,DOOR,ENVMATS,GDOOR,GOLD,M,MARBLE,PAVE,RED,ROOF,STEP,STONE,TEX,WOOD,texMat};
