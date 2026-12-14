// People, donkeys and flocks of the city.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {scene} from '../../core/renderer.js';
import {CITY,TY,r} from './core.js';
import {ST,streetY} from './streets.js';
import {BR,RB} from './monuments.js';
import {cg} from './meshes.js';

/* ----- people of the city ----- */
CITY.addPeople=(mk,people)=>{const routes=[],wts=[];
  for(const st of ST){if(!st.S||st.S.length<6)continue;const step=st.k==='alley'?3:4,fw=[],bw=[];const off=st.k==='alley'?.6:st.w*.22;
    for(let i=0;i<st.S.length;i+=step){const q=st.S[i];fw.push([q.x-q.dz*off,q.L,q.z+q.dx*off]);bw.push([q.x+q.dz*off,q.L,q.z-q.dx*off])}
    const l=st.S[st.S.length-1];fw.push([l.x-l.dz*off,l.L,l.z+l.dx*off]);bw.push([l.x+l.dz*off,l.L,l.z-l.dx*off]);
    let len=0;for(let i=1;i<st.S.length;i++)len+=1.2;routes.push(fw.concat(bw.reverse()));wts.push(len*(st.mk?2.4:st.k==='main'?1.5:st.k==='street'?1:.3))}
  const tot=wts.reduce((a,b)=>a+b,0),N=300;let made=0;
  routes.forEach((rt,i)=>{const n=Math.round(N*wts[i]/tot);for(let k=0;k<n;k++){people.push(mk({path:true,route:rt,seg:(r()*rt.length)|0,t:r(),sp:1.1+r()*.9,zk:'city',woman:r()<.35}));made++}});
  // pilgrims crossing the bridge and climbing Robinson's stair to the Royal Stoa
  const yW=BR.y(-524);for(let k=0;k<26;k++){const o=(r()-.5)*9;people.push(mk({path:true,route:[[-540,TY(-540,o)+.2,o],[-524,yW,o],[-250,0,o],[-232,0,o*.6],[-250,0,-o],[-524,yW,-o]],seg:(r()*5)|0,t:r(),sp:1.2+r()*.6,zk:'city',woman:r()<.3}))}
  for(let k=0;k<14;k++){const o=-294+(r()-.5)*7;people.push(mk({path:true,route:[[o,RB.yEnd,RB.zEnd+3],[o,RB.yEnd,RB.zEnd],[o,0,RB.zB],[o,0,222],[-245,0,222],[-226,0,218],[-245,0,222],[o,0,222],[o,0,RB.zB],[o,RB.yEnd,RB.zEnd]],seg:(r()*9)|0,t:r(),sp:1.1+r()*.5,zk:'city',woman:r()<.3}))}
  for(const v of CITY.vendors.slice(0,150))people.push(mk({fixed:true,x:v.x,y:v.y,z:v.z,ry:v.ry,zk:'city',woman:v.w}));
  CITY.peopleCount=made};

/* ----- donkeys with loads and a flock brought in by the Sheep Gate ----- */
const AN={donk:[],sheep:[]};
CITY.addAnimals=(donkeyG,sheepG)=>{const pick=n=>ST.filter(s=>s.k!=='alley'&&s.S&&s.S.length>20).sort(()=>r()-.5).slice(0,n);
  for(const st of pick(16)){const rt=[];for(let i=0;i<st.S.length;i+=5){const q=st.S[i];rt.push([q.x-q.dz*st.w*.18,q.L,q.z+q.dx*st.w*.18])}const bw=[];for(let i=st.S.length-1;i>=0;i-=5){const q=st.S[i];bw.push([q.x+q.dz*st.w*.18,q.L,q.z-q.dx*st.w*.18])}
    AN.donk.push({rt:rt.concat(bw),seg:(r()*rt.length)|0,t:0,sp:1.3+r()*.4,ph:r()*9})}
  const sr=[[100,TY(100,-935),-935],[110,TY(110,-700),-700],[130,TY(130,-500),-500],[120,TY(120,-345),-345],[96,TY(96,-300),-300]];const L=[];
  for(let i=0;i<sr.length-1;i++){const a=sr[i],b=sr[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/6);for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[2]+(b[2]-a[2])*k/n;L.push([x,Math.max(TY(x,z),streetY(x,z)),z])}}
  AN.srt=L.concat(L.slice().reverse());for(let i=0;i<22;i++)AN.sheep.push({lag:i*1.8+r()*2,ox:(r()-.5)*5,oz:(r()-.5)*5,ph:r()*9});AN.sh=0;
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
  AN.dIM=new THREE.InstancedMesh(donkeyG,mat,AN.donk.length);AN.dIM.castShadow=true;AN.dIM.frustumCulled=false;scene.add(AN.dIM);
  const pack=mergeGeometries([cg(new THREE.BoxGeometry(1.2,.7,.9).translate(.75,1.6,0),'#a8875a'),cg(new THREE.BoxGeometry(1.2,.7,.9).translate(-.75,1.6,0),'#9a6f45'),cg(new THREE.CylinderGeometry(.35,.35,1.6,8).rotateZ(Math.PI/2).translate(0,2.05,0),'#cdb58a')]);
  AN.pIM=new THREE.InstancedMesh(pack,mat,AN.donk.length);AN.pIM.castShadow=true;AN.pIM.frustumCulled=false;scene.add(AN.pIM);
  AN.sIM=new THREE.InstancedMesh(sheepG,mat,AN.sheep.length);AN.sIM.castShadow=true;AN.sIM.frustumCulled=false;scene.add(AN.sIM)};
const _d=new THREE.Object3D();
function animTick(dt,t,hidden){if(!AN.dIM)return;
  AN.donk.forEach((a,i)=>{const rt=a.rt,p0=rt[a.seg],p1=rt[(a.seg+1)%rt.length],L=Math.hypot(p1[0]-p0[0],p1[2]-p0[2])||1;a.t+=a.sp*dt/L;if(a.t>=1){a.t=0;a.seg=(a.seg+1)%rt.length}
    const x=p0[0]+(p1[0]-p0[0])*a.t,z=p0[2]+(p1[2]-p0[2])*a.t,y=p0[1]+(p1[1]-p0[1])*a.t;_d.position.set(x,y+Math.abs(Math.sin(t*5+a.ph))*.06,z);_d.rotation.set(0,Math.atan2(p1[0]-p0[0],p1[2]-p0[2]),0);_d.scale.setScalar(hidden?.001:1);_d.updateMatrix();
    AN.dIM.setMatrixAt(i,_d.matrix);AN.pIM.setMatrixAt(i,_d.matrix)});AN.dIM.instanceMatrix.needsUpdate=AN.pIM.instanceMatrix.needsUpdate=true;
  const R=AN.srt;AN.sh=(AN.sh+dt*.55/6)%R.length;AN.sheep.forEach((s,i)=>{let f=(AN.sh-s.lag/6+R.length)%R.length;const k=Math.floor(f),u=f-k,a=R[k],b=R[(k+1)%R.length];
    const x=a[0]+(b[0]-a[0])*u+s.ox,z=a[2]+(b[2]-a[2])*u+s.oz;_d.position.set(x,Math.max(a[1]+(b[1]-a[1])*u,TY(x,z))+Math.abs(Math.sin(t*6+s.ph))*.05,z);_d.rotation.set(0,Math.atan2(b[0]-a[0],b[2]-a[2])+Math.sin(t*.7+s.ph)*.3,0);_d.scale.setScalar(hidden?.001:1);_d.updateMatrix();AN.sIM.setMatrixAt(i,_d.matrix)});
  AN.sIM.instanceMatrix.needsUpdate=true}

export {animTick};
