// Geometry helpers: boxes, walls with openings, instanced meshes.
import * as THREE from 'three';
import {scene} from '../core/renderer.js';

/* ---------- helpers ---------- */
const UB=new THREE.BoxGeometry(1,1,1);
// boxes made while the world is built; world/batch.js later merges them into a few meshes
const BOXES=[];let trackBoxes=true;
function takeBoxes(){trackBoxes=false;return BOXES.splice(0)}
function B(x0,x1,y0,y1,z0,z1,mat,cast=true){const w=x1-x0,h=y1-y0,d=z1-z0;
  const m=new THREE.Mesh(UB,typeof mat==='function'?mat(w,h,d):mat);m.scale.set(w,h,d);
  m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.castShadow=cast;m.receiveShadow=true;m.userData.solid=true;scene.add(m);if(trackBoxes)BOXES.push(m);return m}
function wall(dir,a0,a1,c,th,y0,y1,gaps,mat){
  const seg=(s0,s1,b0,b1)=>{if(s1-s0<.01||b1-b0<.01)return;dir==='x'?B(s0,s1,b0,b1,c-th/2,c+th/2,mat):B(c-th/2,c+th/2,b0,b1,s0,s1,mat)};
  let cur=a0;for(const g of (gaps||[]).slice().sort((p,q)=>p.c-q.c)){const s=g.c-g.w/2,e=g.c+g.w/2;
    seg(cur,s,y0,y1);seg(s,e,g.top??y1,y1);seg(s,e,y0,g.sill??y0);cur=e}
  seg(cur,a1,y0,y1)}
function inst(geo,mat,list,fn,shadow=true){const im=new THREE.InstancedMesh(geo,mat,list.length);const d=new THREE.Object3D();
  list.forEach((p,i)=>{fn(d,p,i);d.updateMatrix();im.setMatrixAt(i,d.matrix);if(p.col)im.setColorAt(i,new THREE.Color(p.col))});
  im.castShadow=shadow;im.receiveShadow=true;scene.add(im);return im}

export {B,UB,inst,takeBoxes,wall};
