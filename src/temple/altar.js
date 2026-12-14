// The altar, the Kiyor and the slaughter area.
import * as THREE from 'three';
import {R} from '../core/util.js';
import {scene} from '../core/renderer.js';
import {ALTAR,BRONZE,M,MARBLE,RED,STONE,WOOD,texMat} from '../world/materials.js';
import {B,inst} from '../world/helpers.js';

/* ---------- Altar (Middot 3:1-4) ---------- */
B(-72,-40,16,17,-148,-116,ALTAR);
B(-71,-41,17,22,-147,-117,ALTAR);
B(-71.15,-40.85,20.8,21.15,-147.15,-116.85,RED,false);
B(-70,-42,22,25,-146,-118,ALTAR);
for(const x of[-70,-43])for(const z of[-146,-119])B(x,x+1,25,26,z,z+1,ALTAR);
{const g=new THREE.BoxGeometry(16,9,34);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0&&p.getZ(i)>0)p.setY(i,-4.5);g.computeVertexNormals();
 const m=new THREE.Mesh(g,texMat('altar',3,3));m.position.set(-56,20.5,-101);m.castShadow=m.receiveShadow=true;m.userData.solid=true;scene.add(m)}
{const L=[];for(let i=0;i<14;i++)L.push({x:-56+(R()-.5)*10,z:-132+(R()-.5)*10,r:R()*3,y:25.4+(i%3)*.5});
 inst(new THREE.BoxGeometry(5,.7,.7),WOOD,L,(d,p)=>{d.position.set(p.x,p.y,p.z);d.rotation.y=p.r})}
const flames=[];const FL=new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});
for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(1.2+R(),4+R()*3,7),FL);f.position.set(-56+(R()-.5)*7,27.5,-132+(R()-.5)*7);scene.add(f);flames.push(f)}
const fireLight=new THREE.PointLight(0xff8a3a,0,220,2);fireLight.position.set(-56,32,-132);scene.add(fireLight);

/* ---------- Kiyor (Middot 3:6, Yoma 3:10) ---------- */
B(-85.5,-80.5,16,17,-118.5,-113.5,BRONZE);
{const k=new THREE.Mesh(new THREE.CylinderGeometry(2.4,1.8,4,20),BRONZE);k.position.set(-83,19,-116);k.castShadow=true;scene.add(k);
 const L=[];for(let i=0;i<12;i++)L.push({a:i/12*Math.PI*2});
 inst(new THREE.CylinderGeometry(.12,.12,1,5),BRONZE,L,(d,p)=>{d.position.set(-83+Math.cos(p.a)*2.4,18.2,-116+Math.sin(p.a)*2.4);d.rotation.set(0,-p.a,Math.PI/2)},false)}

/* ---------- Slaughter area (Middot 3:5) ---------- */
{const L=[];for(let r=0;r<6;r++)for(let c=0;c<4;c++)L.push({x:-68+c*8,z:-178+r*4});
 inst(new THREE.TorusGeometry(.6,.14,6,14),M('#4a4038',{metalness:.7,roughness:.5}),L,(d,p)=>{d.position.set(p.x,16.15,p.z);d.rotation.x=Math.PI/2},false)}
for(let i=0;i<8;i++){const x=-70+i*4;B(x-.4,x+.4,16,20,-192.4,-191.6,STONE);B(x-1.5,x+1.5,17.6,18,-187.5,-184.5,MARBLE);B(x-.3,x+.3,16,17.6,-186.3,-185.7,STONE)}
B(-71,-41,20,20.6,-193,-191,WOOD);

/* glow texture */
const gc=document.createElement('canvas');gc.width=gc.height=64;{const g=gc.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,230,170,1)');gr.addColorStop(.3,'rgba(255,170,80,.6)');gr.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}

export {fireLight,flames,gc};
