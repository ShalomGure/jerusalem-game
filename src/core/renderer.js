// WebGL renderer, scene, camera and orbit controls.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {wrap} from './util.js';

/* ---------- renderer ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(wrap.clientWidth,wrap.clientHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.55;
wrap.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,wrap.clientWidth/wrap.clientHeight,.5,22000);
camera.position.set(400,230,360);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.set(-30,10,-60);controls.enableDamping=true;controls.dampingFactor=.08;
controls.maxPolarAngle=1.52;controls.minDistance=4;controls.maxDistance=3200;
const ANISO=renderer.capabilities.getMaxAnisotropy();

export {ANISO,camera,controls,renderer,scene};
