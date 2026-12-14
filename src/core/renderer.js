// WebGL renderer, scene, camera and orbit controls.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {wrap} from './util.js';
import {GFX} from './quality.js';

/* ---------- renderer ---------- */
const renderer=new THREE.WebGLRenderer({antialias:GFX.antialias,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,GFX.pixelRatio));
renderer.setSize(wrap.clientWidth,wrap.clientHeight);
renderer.shadowMap.enabled=GFX.shadowMap>0;renderer.shadowMap.type=GFX.softShadows?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
// the sun moves slowly: its shadow map is redrawn only when something asks for it (see main.js)
renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.55;
wrap.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,wrap.clientWidth/wrap.clientHeight,.5,22000);
camera.position.set(400,230,360);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.set(-30,10,-60);controls.enableDamping=true;controls.dampingFactor=.08;
controls.maxPolarAngle=1.52;controls.minDistance=4;controls.maxDistance=3200;
const ANISO=Math.min(renderer.capabilities.getMaxAnisotropy(),GFX.anisotropy);

export {ANISO,camera,controls,renderer,scene};
