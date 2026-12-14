// Temple Mount (Middot 2:1), southern steps, plaza, market, Siloam.
import * as THREE from 'three';
import {scene} from '../core/renderer.js';
import {BRONZE,DARK,M,PAVE,STONE,WOOD} from './materials.js';
import {B,wall} from './helpers.js';
import {H} from './terrain.js';

/* ---------- Temple Mount (Middot 2:1) ---------- */
B(-250,250,-140,0,-250,250,STONE);
B(-246,246,0,.1,-246,246,PAVE,false);
B(-130,-112,-40,-26,250,250.8,DARK,false);B(20,58,-40,-26,250,250.8,DARK,false); // Huldah gates
wall('x',-250,250,-248,4,0,30,[{c:-60,w:10,top:20}],STONE);         // north, Tadi
wall('z',-250,250,-248,4,0,30,[{c:0,w:10,top:20},{c:222,w:9,top:18}],STONE);           // west, Kiponos
wall('x',-250,250,248,4,0,52,[{c:-121,w:10,top:20}],STONE);                             // south
wall('z',-250,250,248,4,0,12,[{c:-132.5,w:10,top:20}],STONE);       // east (low, Middot 2:4)
B(244,253,0,34,-146,-137.5,STONE);B(244,253,0,34,-127.5,-119,STONE);B(244,253,20,34,-137.5,-127.5,STONE);
B(253,253.5,23,31,-136,-129,BRONZE,false); // Shushan HaBira relief
/* ---------- Southern steps, plaza, market, Siloam ---------- */
const STAIR_Z=[];
{let z=250,k=1;while(true){const zm=z+1.1,g=H(-121,zm);const top=-k;if(top<g+.6)break;
  B(-131,-111,Math.min(g-8,top-2),top,z,z+2.2,PAVE);B(-132.5,-131,top,top+1.6,z,z+2.2,STONE);B(-111,-109.5,top,top+1.6,z,z+2.2,STONE);z+=2.2;k++}
 STAIR_Z.push(z)}
// paved plaza and street south of the mount
for(let z=380;z<560;z+=10)for(const x0 of[-302,-286]){const y=Math.max(H(x0+8,z),H(x0+8,z+10));B(x0,x0+16,y-3,y+.15,z,z+10,PAVE,false)}
// market stalls along the street
{const aw=['#9b3b2e','#c79a3a','#3f6b6e','#e0d2b0','#6e4a7a'];const goods=M('#b5733d',{roughness:.8}),fruit=M('#6b8a2f',{roughness:.8});
 for(let i=0;i<9;i++)for(const sd of[-1,1]){const x=-294+sd*13,z=390+i*18,y=H(x,z);const am=M(aw[(i+(sd>0?2:0))%5],{roughness:.9});
  B(x-3,x+3,y,y+1.3,z-2,z+2,WOOD);B(x-3.5,x+3.5,y+3.6,y+3.8,z-2.8,z+2.8,am,false);
  for(const px of[-3,3])B(x+px-.15,x+px+.15,y,y+3.6,z+2.4,z+2.7,WOOD,false);
  for(let j=0;j<4;j++){const m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6).scale(1,j%2?1.4:1,1),j%2?goods:fruit);m.position.set(x-2+j*1.3,y+1.75,z);scene.add(m)}}}

export {STAIR_Z};
