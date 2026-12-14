// Doves, the smoke column and glow sprites.
import * as THREE from 'three';
import {renderer,scene} from '../core/renderer.js';
import {glowSpots} from '../temple/courts.js';
import {gc} from '../temple/altar.js';

/* ---------- doves ---------- */
const birds=[];for(let i=0;i<46;i++)birds.push({r:40+Math.random()*130,h:70+Math.random()*90,s:(.12+Math.random()*.15)*(Math.random()<.5?-1:1),a:Math.random()*7,cx:-120+Math.random()*60,cz:-132+Math.random()*40-20,f:9+Math.random()*4});
const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.6,0,0,.7,-1.4,.1,0, 0,0,.7,0,0,-.6,1.4,.1,0],3));bg.computeVertexNormals();
const birdM=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:'#f4f2ee',side:THREE.DoubleSide}),birds.length);scene.add(birdM);
const bd=new THREE.Object3D();
function stepBirds(t){birds.forEach((b,i)=>{const a=b.a+t*b.s;bd.position.set(b.cx+Math.cos(a)*b.r,b.h+Math.sin(t*.4+i)*6,b.cz+Math.sin(a)*b.r);
  bd.rotation.set(0,-a+(b.s>0?0:Math.PI),Math.sin(t*b.f+i)*.5);bd.scale.set(1.6,1.6+Math.sin(t*b.f+i)*.8,1.6);bd.updateMatrix();birdM.setMatrixAt(i,bd.matrix)});birdM.instanceMatrix.needsUpdate=true}

/* ---------- smoke column (Avot 5:5) ---------- */
const NS=260;const sp=new Float32Array(NS*3),sa=new Float32Array(NS),so=new Float32Array(NS*2);
for(let i=0;i<NS;i++){sa[i]=i/NS;so[i*2]=(Math.random()-.5)*5;so[i*2+1]=(Math.random()-.5)*5}
const sgeo=new THREE.BufferGeometry();sgeo.setAttribute('position',new THREE.BufferAttribute(sp,3));sgeo.setAttribute('age',new THREE.BufferAttribute(sa,1));
const smokeMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pr:{value:renderer.getPixelRatio()},light:{value:1}},
  vertexShader:`attribute float age;varying float va;uniform float pr;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);va=age;gl_PointSize=(8.+age*34.)*pr*(320./-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float va;uniform float light;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,.0,d)*(1.-va)*smoothstep(0.,.08,va)*.42;gl_FragColor=vec4(vec3(.78,.76,.72)*light,a);}`});
const smoke=new THREE.Points(sgeo,smokeMat);smoke.frustumCulled=false;scene.add(smoke);
function stepSmoke(dt){for(let i=0;i<NS;i++){sa[i]+=dt/11;if(sa[i]>1)sa[i]-=1;const a=sa[i];
  sp[i*3]=-56+so[i*2]*(1+a*2.2);sp[i*3+1]=27+a*150;sp[i*3+2]=-132+so[i*2+1]*(1+a*2.2)}
  sgeo.attributes.position.needsUpdate=sgeo.attributes.age.needsUpdate=true}

/* ---------- glow sprites ---------- */
const glowMat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0});
for(const p of glowSpots){const s=new THREE.Sprite(glowMat);s.position.set(...p);s.scale.setScalar(16);scene.add(s)}
const lampLight=new THREE.PointLight(0xffb060,0,320,2);lampLight.position.set(52,62,-132);scene.add(lampLight);

export {glowMat,lampLight,smokeMat,stepBirds,stepSmoke};
