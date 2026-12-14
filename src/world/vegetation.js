// Olive trees and other vegetation outside the city.
import * as THREE from 'three';
import {R} from '../core/util.js';
import {M} from './materials.js';
import {inst} from './helpers.js';
import {H} from './terrain.js';

// olive trees
{const L=[];for(let i=0;i<1100;i++){const x=400+R()*1100,z=-1000+R()*1900;L.push({x,z,s:4+R()*4,y:H(x,z)})}
 for(let i=0;i<200;i++){const x=265+R()*140,z=-500+R()*1000;L.push({x,z,s:3+R()*3,y:H(x,z)})}
 inst(new THREE.IcosahedronGeometry(1,0),M('#56633a',{flatShading:true}),L,(d,p)=>{d.position.set(p.x,p.y+p.s*.8,p.z);d.scale.set(p.s,p.s*.8,p.s);d.rotation.set(0,0,0)})}
