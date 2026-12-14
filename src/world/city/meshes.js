// City meshes, trees and night lamps.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {scene} from '../../core/renderer.js';
import {CITY,MAT,TY,mesh,r} from './core.js';
import {ST} from './streets.js';
import {TREES} from './houses.js';
import {GATES,SOL,WG} from './walls.js';
import {BR} from './monuments.js';

/* ----- meshes ----- */
mesh(WG.ash,MAT.ash,true);mesh(WG.rub,MAT.rub,true);mesh(WG.det,MAT.det,true);mesh(WG.glow,MAT.glow,false);mesh(WG.roof,MAT.roof,true);mesh(WG.pave,MAT.pave,false);mesh(WG.water,MAT.water,false);
MAT.lawn=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});mesh(WG.lawn,MAT.lawn,false);
{const m=mesh(SOL,MAT.pave,true);m.userData.solid=true}

/* ----- trees (instanced) ----- */
const cg=(g,c)=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');const cc=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=cc.r;a[i*3+1]=cc.g;a[i*3+2]=cc.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const TG={olive:mergeGeometries([cg(new THREE.CylinderGeometry(.32,.55,3,6).translate(0,1.5,0),'#6b5a46'),cg(new THREE.IcosahedronGeometry(1,1).scale(3.1,2,3.1).translate(0,4.1,0),'#7f8c5e'),cg(new THREE.IcosahedronGeometry(1,0).scale(2,1.5,2).translate(1.5,3.5,.9),'#6f7d52')]),
 fig:mergeGeometries([cg(new THREE.CylinderGeometry(.35,.6,2.4,6).translate(0,1.2,0),'#8a7d6a'),cg(new THREE.IcosahedronGeometry(1,1).scale(3.8,1.9,3.8).translate(0,3.4,0),'#4f6d2f'),cg(new THREE.IcosahedronGeometry(1,0).scale(2.2,1.3,2.2).translate(-1.6,2.9,1),'#5a7836')]),
 palm:mergeGeometries([cg(new THREE.CylinderGeometry(.28,.45,10,6).translate(0,5,0),'#8b7355'),cg(new THREE.ConeGeometry(4,2.4,7).rotateX(Math.PI).translate(0,9.5,0),'#5f7f3a'),cg(new THREE.IcosahedronGeometry(1,0).scale(3.4,.8,3.4).translate(0,10.4,0),'#6d8c42')]),
 cypress:mergeGeometries([cg(new THREE.CylinderGeometry(.22,.3,1.4,5).translate(0,.7,0),'#5b4a3a'),cg(new THREE.ConeGeometry(1.35,10,7).translate(0,6,0),'#3f5a32')])};
{const TM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,flatShading:true});const d=new THREE.Object3D(),c=new THREE.Color();
 for(const k in TREES){const L=TREES[k];if(!L.length)continue;const im=new THREE.InstancedMesh(TG[k],TM,L.length);
   L.forEach((p,i)=>{d.position.set(p.x,p.y-.2,p.z);d.rotation.set(0,r()*6.28,0);d.scale.setScalar(p.s);d.updateMatrix();im.setMatrixAt(i,d.matrix);c.setRGB(.85+r()*.3,.85+r()*.3,.85+r()*.2);im.setColorAt(i,c)});
   im.castShadow=true;im.receiveShadow=true;scene.add(im)}}
CITY.treeCount=Object.values(TREES).reduce((a,l)=>a+l.length,0);

/* ----- lamps for the night ----- */
{for(const st of ST)if(st.k==='main'&&st.S)for(let i=6;i<st.S.length;i+=26){const q=st.S[i],sd=(i/26|0)%2?1:-1;CITY.lamps.push([q.x-q.dz*sd*(st.w/2-.6),q.L+3.6,q.z+q.dx*sd*(st.w/2-.6)])}
 for(let x=-262;x>-520;x-=24)for(const sd of[-1,1])CITY.lamps.push([x,BR.y(x)+2.4,sd*(BR.HW-.4)]);
 for(const g of GATES)CITY.lamps.push([g.x,(g.g??TY(g.x,g.z))+9,g.z]);
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.18,'rgba(255,190,100,.85)');gr.addColorStop(1,'rgba(255,140,40,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(CITY.lamps.flat(),3));
 const pm=new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:5,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffc070'});
 CITY.lampPts=new THREE.Points(g,pm);CITY.lampPts.visible=false;CITY.lampPts.frustumCulled=false;scene.add(CITY.lampPts)}

export {cg};
