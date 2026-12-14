// Sky, sun, moon, stars and the time of day.
import * as THREE from 'three';
import {GFX} from '../core/quality.js';
import {Sky} from 'three/addons/objects/Sky.js';
import {$,ss} from '../core/util.js';
import {renderer,scene} from '../core/renderer.js';
import {DOOR,ENVMATS} from './materials.js';
import {glowMat,lampLight,smokeMat} from './effects.js';
import {live,expose} from '../core/live.js';
expose({get WAR(){return WAR},set WAR(v){WAR=v}});

/* ---------- sky, sun, stars ---------- */
const mkSky=()=>{const s=new Sky();s.scale.setScalar(12000);const u=s.material.uniforms;u.turbidity.value=3.5;u.rayleigh.value=1.3;u.mieCoefficient.value=.004;u.mieDirectionalG.value=.85;return s};
const sky=mkSky();scene.add(sky);const envScene=new THREE.Scene();const sky2=mkSky();envScene.add(sky2);
const envGround=new THREE.Mesh(new THREE.CircleGeometry(20000,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#9c8462'}));envGround.position.y=-60;envScene.add(envGround);
const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null;
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=GFX.shadowMap>0;sun.shadow.mapSize.set(GFX.shadowMap||1024,GFX.shadowMap||1024);
Object.assign(sun.shadow.camera,{left:-340,right:340,top:340,bottom:-340,near:10,far:2600});sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;
sun.target.position.set(-20,0,-40);scene.add(sun,sun.target);
const moon=new THREE.DirectionalLight(0x8fa8ff,0);moon.position.set(-400,600,300);scene.add(moon);
const hemi=new THREE.HemisphereLight(0xd6e4ff,0x8a7556,1);scene.add(hemi);
scene.fog=new THREE.Fog(0xc8d3dd,900,5200);
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:4500},(_,i)=>{const u=Math.random()*2*Math.PI,v=Math.acos(Math.random()*.95);return[Math.sin(v)*Math.cos(u)*9000,Math.cos(v)*9000,Math.sin(v)*Math.sin(u)*9000]}).flat(),3)),
  new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));scene.add(stars);
const sunDir=new THREE.Vector3();let night=0,lastEnv=-99;
const fogDay=new THREE.Color('#cfd7dc'),fogDusk=new THREE.Color('#d9a67a'),fogNight=new THREE.Color('#0b0f1c');
let WAR=0;
function setTime(hr){const a=(hr-6)/12*Math.PI;sunDir.set(Math.cos(a),Math.sin(a)*.93,.42*Math.max(.2,Math.sin(a))+.08).normalize();
  sky.material.uniforms.sunPosition.value.copy(sunDir);sky2.material.uniforms.sunPosition.value.copy(sunDir);
  const day=ss(-.1,.16,sunDir.y),dusk=ss(.35,.03,sunDir.y)*ss(-.12,.03,sunDir.y);night=1-day;
  sun.position.copy(sun.target.position).addScaledVector(sunDir,1200);sun.intensity=3.4*ss(-.02,.12,sunDir.y);
  sun.color.setRGB(1,.8+.2*ss(.05,.4,sunDir.y),.62+.38*ss(.05,.45,sunDir.y));
  hemi.intensity=.12+1.05*day;moon.intensity=.35*night;
  renderer.toneMappingExposure=.5+.15*night;
  scene.fog.color.copy(fogNight).lerp(fogDay,day).lerp(fogDusk,dusk*.6);
  stars.material.opacity=ss(.04,-.12,sunDir.y);glowMat.opacity=WAR?0:ss(.1,-.05,sunDir.y);
  DOOR.emissiveIntensity=.4+2.4*night;smokeMat.uniforms.light.value=.25+.75*day;
  lampLight.intensity=WAR?0:9000*ss(.1,-.05,sunDir.y);
  if(Math.abs(hr-lastEnv)>.4){lastEnv=hr;envGround.material.color.setRGB(.61,.52,.38).multiplyScalar(.04+.96*day);if(envRT)envRT.dispose();envRT=pmrem.fromScene(envScene,0,1,30000);ENVMATS.forEach(m=>{m.envMap=envRT.texture;m.needsUpdate=true})}
  const h=Math.floor(hr)%24,m=Math.floor((hr%1)*60);$('#clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')}

export {night,setTime,sun,sunDir};
