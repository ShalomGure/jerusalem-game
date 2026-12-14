// Houses you can enter: the Burnt House, the mikveh.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {scene} from '../core/renderer.js';
import {M,PAVE,ROOF,STEP,STONE,WOOD} from './materials.js';
import {B,inst,wall} from './helpers.js';
import {H} from './terrain.js';

/* ---------- houses you can enter ---------- */
let HLAMP=null;
const HOUSE_INFO=[];let MIKVEH_Y=0;const CLAY=M('#a0603a',{roughness:.95}),SV=M('#e9e3d6',{roughness:.7});
{// The Burnt House (Katros family)
 const x0=-382,x1=-358,z0=318,z1=342;let mx=-1e9;for(const x of[x0,x1])for(const z of[z0,z1])mx=Math.max(mx,H(x,z));const y=mx+.3;
 B(x0,x1,y-9,y,z0,z1,PAVE);
 wall('x',x0,x1,z0,.8,y,y+8,[],STONE);wall('x',x0,x1,z1,.8,y,y+8,[],STONE);wall('z',z0,z1,x0,.8,y,y+8,[{c:330,w:3,top:y+5.5}],STONE);
 wall('z',z0,z1,x1,.8,y,y+8,[{c:330,w:3,top:y+5.5}],STONE);wall('z',z0,z1,-370,.6,y,y+8,[{c:326,w:2.6,top:y+5.5}],STONE);
 B(x0-.5,x1+.5,y+8,y+8.6,z0-.5,z1+.5,WOOD);
 for(let k=1;k<30;k++){const top=y-k*.55,xa=x1+(k-1)*1.1;if(top<H(xa+.55,330)-.2)break;B(xa,xa+1.1,top-8,top,327,333,STEP)}
 for(let k=1;k<12;k++){const top=y-k*.55,xa=x0-k*1.1;if(top<H(xa+.55,330)-.2)break;B(xa,xa+1.1,top-8,top,327,333,STEP)}
 const ov=new THREE.Mesh(new THREE.CylinderGeometry(1,1.2,1.6,14),CLAY);ov.position.set(-378,y+.8,322);ov.castShadow=true;scene.add(ov);
 const lg=new THREE.LatheGeometry([[0,0],[.35,0],[.42,.25],[.38,.9],[.45,1.05],[0,1.05]].map(([a,b])=>new THREE.Vector2(a,b)),16);
 for(let i=0;i<5;i++){const m=new THREE.Mesh(lg,SV);m.position.set(-379+i*1.1,y,338.5);m.scale.setScalar(.8+i%2*.4);scene.add(m)}
 for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8).scale(1,1.5,1),CLAY);m.position.set(-360.5,y+.8,320.5+i*1.3);scene.add(m)}
 B(-366,-362,y+1.3,y+1.5,z0+6,z0+9,WOOD);for(const a of[-365.7,-362.3])for(const b of[z0+6.3,z0+8.7])B(a-.12,a+.12,y,y+1.3,b-.12,b+.12,WOOD,false);
 const l=new THREE.PointLight(0xffb060,260,40,2);l.position.set(-370,y+6,330);scene.add(l);HLAMP=l;
 HOUSE_INFO.push({r:[x0,x1,z0,z1],y0:y-1,y1:y+8,t:'בית קתרוס (הבית השרוף)',i:'בעיר העליונה נחשף בית שנשרף בחורבן, ובו משקולת אבן עם הכתובת "בר קתרוס". משפחת קתרוס הייתה משפחה כוהנית עשירה, ועליה נאמר: "אוי לי מבית קתרוס, אוי לי מקולמוסן". בבית נמצאו כלי אבן כמו אלה שכאן. כלי אבן אינם מקבלים טומאה, ולכן היו נפוצים בירושלים.',s:'פסחים נז.; כלים י:א; חפירות נחמן אביגד ברובע היהודי'})}
{// ritual bath (mikveh) by the southern steps
 const x0=-185,x1=-165,z0=392,z1=408;let mx=-1e9;for(const x of[x0,x1])for(const z of[z0,z1])mx=Math.max(mx,H(x,z));const y=mx+.3,yp=y+3.5;MIKVEH_Y=y;
 B(x0,x1,y-7,yp,z0,z0+4,PAVE);B(x0,x0+2,y-7,yp,z0+4,z1,PAVE);B(x1-2,x1,y-7,yp,z0+4,z1,PAVE);B(x0+2,x1-2,y-7,yp,z1-2,z1,PAVE);B(x0+2,x1-2,y-7,y+.5,z0+4,z1-2,STEP);
 for(let k=0;k<3;k++)B(x0+2,x1-2,y+.5,yp-(k+1)*.75,z0+4+k*1.5,z0+4+(k+1)*1.5,STEP);
 for(let k=0;k<12;k++){const top=yp-k*.7,za=z0-(k+1)*1.2;if(top<H(-175,za+.6)-.2)break;B(-179,-171,top-6,top,za,za+1.2,STEP)}
 const w=new THREE.Mesh(new THREE.PlaneGeometry(16,10),new THREE.MeshStandardMaterial({color:'#4f8f9c',roughness:.05,metalness:.3,transparent:true,opacity:.8}));w.rotation.x=-Math.PI/2;w.position.set(-175,y+2.2,z0+4+5);scene.add(w);
 wall('x',x0,x1,z0,.8,yp,yp+7,[{c:-175,w:3,top:yp+5}],STONE);wall('x',x0,x1,z1,.8,yp,yp+7,[],STONE);wall('z',z0,z1,x0,.8,yp,yp+7,[],STONE);wall('z',z0,z1,x1,.8,yp,yp+7,[],STONE);
 B(x0-.5,x1+.5,yp+7,yp+7.5,z0-.5,z1+.5,WOOD);
 const l=new THREE.PointLight(0xffd0a0,220,36,2);l.position.set(-175,yp+5,400);scene.add(l);
 HOUSE_INFO.push({r:[x0,x1,z0,z1],y0:y-1,y1:yp+7,t:'מקווה טהרה',i:'מקווה כשר צריך להכיל לפחות ארבעים סאה מים. ליד המדרגות הדרומיות של הר הבית נמצאו בחפירות עשרות מקוואות, ובהם טבלו העולים לפני שנכנסו למקדש. לרוב יש בהם מדרגות רחבות, ולפעמים מחיצה נמוכה שמפרידה בין הירידה הטמאה לעלייה הטהורה.',s:'מקוואות א:ז; ממצאי החפירות בעופל'})}

// Pool of Siloam (Sukkah 4:9)
let POOL_Y=0;
{const x0=10,x1=70,z0=785,z1=815;let mx=-1e9;for(const x of[x0,x1,(x0+x1)/2])for(const z of[z0,z1,(z0+z1)/2])mx=Math.max(mx,H(x,z));const y=mx+.4;POOL_Y=y;
 B(x0,x1,y-9,y-1.4,z0,z1,STONE,false);
 for(let k=0;k<3;k++){B(x0-2-k*1.6,x0-k*1.6,y-9,y+.5-k*.6,z0-2,z1+2,STEP);B(x1+k*1.6,x1+2+k*1.6,y-9,y+.5-k*.6,z0-2,z1+2,STEP);B(x0,x1,y-9,y+.5-k*.6,z1+k*1.6,z1+2+k*1.6,STEP)}
 const w=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0+2),new THREE.MeshStandardMaterial({color:'#3d7f8c',roughness:.08,metalness:.3,transparent:true,opacity:.86}));
 w.rotation.x=-Math.PI/2;w.position.set((x0+x1)/2,y-.2,(z0+z1)/2);scene.add(w)}

// porticoes
const cols=[];
for(let x=-240;x<=240;x+=10){cols.push({x,z:-236,h:24},{x,z:-227,h:24})}
for(let z=-218;z<=180;z+=10)cols.push({x:-233,z,h:24});
for(let x=-240;x<=240;x+=12)for(const z of[190,204,230,243])cols.push({x,z,h:28});
B(-246,246,24,26,-246,-225,ROOF);B(-246,-232,24,26,-225,186,ROOF);
B(-246,246,28,30,186,205,ROOF);B(-246,246,28,30,229,246,ROOF);
B(-246,246,28,48,203,205,STONE);B(-246,246,28,48,229,231,STONE);B(-246,246,48,50,202,232,ROOF);
{const CM=M('#efe8da',{roughness:.5});
 const sg=new THREE.CylinderGeometry(1,1.1,1,48,1,true);{const q=sg.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),k=1-.045*Math.abs(Math.sin(Math.atan2(z,x)*6));q.setX(i,x*k);q.setZ(i,z*k)}sg.computeVertexNormals();sg.translate(0,.5,0)}
 inst(sg,CM,cols,(d,p)=>{d.position.set(p.x,.6,p.z);d.scale.set(1,p.h-2.6,1)}).userData.solid=true;
 const bg=mergeGeometries([new THREE.BoxGeometry(2.8,.3,2.8).translate(0,.15,0),new THREE.TorusGeometry(1.2,.17,6,20).rotateX(Math.PI/2).translate(0,.42,0)]);
 inst(bg,CM,cols,(d,p)=>{d.position.set(p.x,0,p.z);d.scale.set(1,1,1)});
 const cap=new THREE.LatheGeometry([[0,0],[1.02,0],[1.08,.2],[1.2,.7],[1.38,1.15],[1.55,1.5],[0,1.5]].map(([a,b])=>new THREE.Vector2(a,b)),32);
 {const q=cap.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),r=Math.hypot(x,z);if(r<.01||y<.15||y>1.45)continue;
   const a=Math.atan2(z,x),k=1+.13*Math.max(0,Math.sin(a*8+(y>.8?Math.PI/8*8:0)))*Math.sin(Math.PI*((y-.15)/1.3));q.setX(i,x*k);q.setZ(i,z*k)}cap.computeVertexNormals()}
 const cg=mergeGeometries([cap.toNonIndexed(),new THREE.BoxGeometry(3.3,.5,3.3).translate(0,1.75,0).toNonIndexed()]);
 inst(cg,CM,cols,(d,p)=>{d.position.set(p.x,p.h-2,p.z);d.scale.set(1,1,1)})}

export {HLAMP,HOUSE_INFO,MIKVEH_Y,POOL_Y,SV};
