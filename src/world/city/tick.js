// Per-frame city work and the minimap.
import * as THREE from 'three';
import {CITY,HB,MAT} from './core.js';
import {ST} from './streets.js';
import {animTick} from './life.js';
import {soundTick} from '../../audio/city-sounds.js';

/* ----- per-frame work ----- */
const _sv=new THREE.Vector3();
CITY.tick=(dt,t,o)=>{CITY.lod(o.camera.position,t,o.night);
  const n=!!o.night;if(n!==CITY._n){CITY._n=n;CITY.lampPts.visible=n;MAT.glow.color.set(n?'#f2a24e':'#1d150e')}
  if(n)CITY.lampPts.material.size=4.6+.5*Math.sin(t*7);
  animTick(dt,t,o.war===3||(n&&false));soundTick(t,o.walk.p,n,o.walk.on);
  const sun=o.sun,sc=sun.shadow.camera;
  if(o.walk.on){const P=o.walk.p;sun.target.position.set(Math.round(P.x/8)*8,0,Math.round(P.z/8)*8);if(sc.right!==170){Object.assign(sc,{left:-170,right:170,top:170,bottom:-170});sc.updateProjectionMatrix()}}
  else{sun.target.position.set(-20,0,-40);if(sc.right!==340){Object.assign(sc,{left:-340,right:340,top:340,bottom:-340});sc.updateProjectionMatrix()}}
  sun.position.copy(sun.target.position).addScaledVector(o.sunDir,1200)};

/* ----- minimap ----- */
CITY.mini=(mg,X,Z,S,W)=>{mg.lineCap='round';mg.lineJoin='round';
  for(const st of ST){mg.strokeStyle=st.k==='alley'?'rgba(222,205,170,.9)':'#efe4cc';mg.lineWidth=Math.max(1,st.w*S);mg.beginPath();st.pts.forEach(([x,z],i)=>{const a=X(x),b=Z(z);i?mg.lineTo(a,b):mg.moveTo(a,b)});mg.stroke()}
  for(const h of HB){const x=X(h.x),z=Z(h.z);if(x<-40||x>W+40||z<-40||z>W+40)continue;mg.fillStyle=h.k==='w'?'#8f7f66':h.k==='c'?'#c2ad86':'#cdbb98';
    const c=h.c??1,s=h.s??0,a=h.w/2,b=h.d/2;mg.beginPath();for(const [u,v] of[[-a,-b],[a,-b],[a,b],[-a,b]])mg.lineTo(X(h.x+u*c-v*s),Z(h.z+u*s+v*c));mg.closePath();mg.fill()}};
