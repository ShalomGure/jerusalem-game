// Temple facade orders, gilded plating, the golden vine.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {R} from '../core/util.js';
import {ANISO,scene} from '../core/renderer.js';
import {ENVMATS,M,TEX} from '../world/materials.js';
import {GEOK} from '../world/city/core.js';
import {gates} from './courts.js';

/* ---------- Temple detail: façade orders, gilded plating, vine (Middot 3:8, 4:7; Josephus War 5.5.4-5) ---------- */
{
const {GB,mesh,Wp,box,WF}=GEOK;
const S=13,WH=[248,244,236],WM=[236,229,214],GC=[255,255,255],GS=[205,180,140];
const mt=TEX.marble.clone();mt.needsUpdate=true;
const MD=new THREE.MeshStandardMaterial({map:mt,bumpMap:mt,bumpScale:.25,roughness:.42,vertexColors:true});
const GDm=new THREE.MeshStandardMaterial({color:'#e8b94c',metalness:1,roughness:.22,vertexColors:true});
const GP=new THREE.MeshStandardMaterial({color:'#ecc05a',metalness:1,roughness:.3,map:TEX.plate,bumpMap:TEX.plate,bumpScale:1.4});
ENVMATS.push(GDm,GP);
const gm=new GB(),gg=new GB(),gp=new GB();
const T=new THREE.Matrix4();
const uvS=(g,cu,cv)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*cu,u.getY(i)*cv);return g};
// gilded Corinthian capital, height 3.2 from y=0 (Josephus: the Temple's columns were "Corinthian")
const CAP=(()=>{const parts=[new THREE.LatheGeometry([[1.4,0],[1.5,.3],[1.66,1.3],[2.0,2.35],[2.35,2.7]].map(p=>new THREE.Vector2(p[0],p[1])),12),
  new THREE.BoxGeometry(5,.55,5).translate(0,2.95,0)];
 for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a=(i+r*.5)/8*Math.PI*2,rad=r?1.95:1.62;
   const l=new THREE.SphereGeometry(1,4,2).scale(.5,r?.75:.95,.22).rotateX(-.35).rotateY(-a+Math.PI/2);l.translate(Math.cos(a)*rad,r?2.05:1.05,Math.sin(a)*rad);parts.push(l)}
 for(const [x,z] of[[1.9,1.9],[-1.9,1.9],[1.9,-1.9],[-1.9,-1.9]])parts.push(new THREE.TorusGeometry(.34,.12,3,6).rotateY(Math.atan2(x,z)+Math.PI/2).translate(x,2.45,z));
 return mergeGeometries(parts.map(g=>g.toNonIndexed()))})();
const CAP2=mergeGeometries([new THREE.BoxGeometry(2.6,1.5,2.6).translate(0,.75,0),new THREE.BoxGeometry(3.3,.7,3.3).translate(0,1.85,0),new THREE.BoxGeometry(3.9,.6,3.9).translate(0,2.9,0),new THREE.BoxGeometry(3.6,.4,3.6).translate(0,2.4,0)].map(g=>g.toNonIndexed()));
function col(F,u,y0,y1,r){const [x,z]=Wp(F,u,0);
  gm.addGeo(uvS(new THREE.CylinderGeometry(r*1.38,r*1.48,1.3,14),1,.1),T.makeTranslation(x,y0+.65,z),WM);
  gm.addGeo(new THREE.TorusGeometry(r*1.15,r*.22,5,14).rotateX(Math.PI/2),T.makeTranslation(x,y0+1.45,z),WH);
  const h=y1-3.2-(y0+1.3);gm.addGeo(uvS(new THREE.CylinderGeometry(r*.92,r,h,14,1,true),r*6.3/S,h/S),T.makeTranslation(x,y0+1.3+h/2,z),WH);
  gm.addGeo(new THREE.TorusGeometry(r*.95,.13,4,14).rotateX(Math.PI/2),T.makeTranslation(x,y1-3.25,z),WM);
  gg.addGeo(CAP,new THREE.Matrix4().makeTranslation(x,y1-3.2,z).multiply(new THREE.Matrix4().makeScale(r/1.5,1,r/1.5)),GC)}
function pil(F,u,y0,y1,w=1.3,o=.75){box(gm,F,u-w*1.25,u+w*1.25,y0,y0+1.2,-o-.35,.05,WM,S);box(gm,F,u-w,u+w,y0+1.2,y1-2.2,-o,.05,WH,S);
  const [x,z]=Wp(F,u,-o*.4);gg.addGeo(CAP2,new THREE.Matrix4().makeTranslation(x,y1-3.2,z).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(-F.dz,F.dx))).multiply(new THREE.Matrix4().makeScale(w/1.4,1,.45)),GC)}
function plate(F,u0,u1,y0,y1,v,cell){const a=Wp(F,u0,v),b=Wp(F,u1,v),rx=Math.max(1,Math.round((u1-u0)/cell)),ry=Math.max(1,Math.round((y1-y0)/cell));
  gp.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[F.dz,0,-F.dx],[[0,0],[rx,0],[rx,ry],[0,ry]],[255,255,255])}
function panel(F,u0,u1,y0,y1,cell){plate(F,u0,u1,y0,y1,-.14,cell??Math.min(u1-u0,7));const f=.65,o=-.42;
  box(gm,F,u0-f,u1+f,y0-f,y0,o,.05,WM,S,{sh:.75});box(gm,F,u0-f,u1+f,y1,y1+f,o,.05,WM,S,{sh:.75});box(gm,F,u0-f,u0,y0,y1,o,.05,WM,S);box(gm,F,u1,u1+f,y0,y1,o,.05,WM,S)}
// entablature: two-fascia architrave, gilded rosette frieze, dentils, cornice
function ent(F,u0,u1,y,big){const a=big?2.4:2,f=big?2:1.6;
  box(gm,F,u0,u1,y,y+a*.5,-.95,.05,WM,S,{sh:.7});box(gm,F,u0,u1,y+a*.5,y+a,-1.15,.05,WH,S,{sh:.7});
  box(gg,F,u0,u1,y+a,y+a+f,-1,.05,GS,S,{nf:true});plate(F,u0,u1,y+a,y+a+f,-1.01,f);
  const yd=y+a+f;box(gm,F,u0,u1,yd,yd+.25,-1.25,.05,WM,S);
  for(let u=u0+.4;u<u1-.6;u+=1.15)box(gm,F,u,u+.6,yd+.25,yd+.85,-1.75,-1.2,WH,S,{nb:true,sh:.6});
  box(gm,F,u0-.5,u1+.5,yd+.85,yd+1.35,-2.15,.05,WM,S,{sh:.5});box(gm,F,u0-.7,u1+.7,yd+1.35,yd+1.75,-2.45,.05,WH,S,{sh:.6});
  box(gm,F,u0-.5,u1+.5,yd+1.75,yd+2.1,-2.2,.05,WM,S);return yd+2.1}
function plinth(F,u0,u1,y,o=1.6){box(gm,F,u0,u1,y,y+2,-o,.05,WM,S,{sh:.7});box(gm,F,u0+.4,u1-.4,y+2,y+4.4,-o+.5,.05,WH,S);box(gm,F,u0+.2,u1-.2,y+4.4,y+5,-o+.2,.05,WM,S,{sh:.7})}

/* --- Ulam façade, 100×100 (Middot 4:7), entrance 40×20 without doors (Middot 3:7); Josephus: the whole front covered in gold --- */
const FA={x:-94,z:-132.5,dx:0,dz:1,ou:0};
const CU=[17,27,37],AL=[...CU,...CU.map(u=>-u)];
plinth(FA,-50,-11.6,22);plinth(FA,11.6,50,22);
for(const u of AL){col(FA,u,27,61,1.55);col(FA,u,66.6,113,1.45)}
for(const s of[-1,1]){pil(FA,s*48.7,27,61,1.3,.8);pil(FA,s*48.7,66.6,113,1.3,.8);
  const L=[[38.6,47.1],[28.6,35.4],[18.6,25.4]];
  for(const [a,b] of L){const u0=s<0?-b:a,u1=s<0?-a:b;panel(FA,u0+.7,u1-.7,29,57.6);panel(FA,u0+.7,u1-.7,70,109.6)}
  const d0=s<0?-15.35:11.9,d1=s<0?-11.9:15.35;panel(FA,d0+.6,d1-.6,29,57.6,3.4);
  // doorway: stepped marble jambs with a gilded inner moulding
  box(gm,FA,s<0?-11.9:10,s<0?-10:11.9,22,62,-1,.05,WH,S);box(gg,FA,s<0?-10.45:10,s<0?-10:10.45,22,62,-1.15,.05,GC,S);
  ent(FA,s<0?-50:15.2,s<0?-15.2:50,61,false)}
panel(FA,-14.8,14.8,72,109.6,10);
ent(FA,-50,50,113,true);box(gm,FA,-50,50,119.8,122,-.25,.05,WH,S);
/* Ulam shoulders: sides and the back faces that stand out 15 cubits beyond the Heichal */
const FS={x:-105,z:-182.5,dx:1,dz:0,ou:0},FN={x:-105,z:-82.5,dx:-1,dz:0,ou:0};
for(const F of[FS,FN]){plinth(F,-11,11,22,.9);pil(F,-9.6,27,61,1.1,.7);pil(F,-9.6,66.6,113,1.1,.7);
  panel(F,-6.9,9.3,29,57.6,8);panel(F,-6.9,9.3,70,109.6,8);ent(F,-11,11,61,false);ent(F,-11,11,113,true)}
for(const zc of[-175,-90]){const F={x:-116,z:zc,dx:0,dz:-1,ou:0};plinth(F,-7.5,7.5,22,.9);ent(F,-7.5,7.5,61,false);ent(F,-7.5,7.5,113,true)}
/* Heichal sides and back: pilasters, cornices, framed windows (Middot 4:6; windows "wide within, narrow without" Menachot 86b) */
const FHS={x:-155,z:-167.5,dx:1,dz:0,ou:0},FHN={x:-155,z:-97.5,dx:-1,dz:0,ou:0},FBK={x:-194,z:-132.5,dx:0,dz:-1,ou:0};
for(const [F,sg] of[[FHS,1],[FHN,-1]]){plinth(F,-39,39,22,.9);
  for(let k=0;k<6;k++){const u=sg*(-27+12*k);pil(F,u,27,61);pil(F,u,66.6,113);
    const w0=sg>0?-33+12*k:30.5-12*k,w1=w0+2.5;box(gm,F,w0-.7,w1+.7,86.8,88,-.5,.05,WM,S,{sh:.7});box(gm,F,w0-.7,w1+.7,100,101.4,-.6,.05,WM,S,{sh:.7});
    box(gm,F,w0-.7,w0,88,100,-.4,.05,WH,S);box(gm,F,w1,w1+.7,88,100,-.4,.05,WH,S)}
  for(const u of[-37.7,37.7]){pil(F,u,27,61,1.3);pil(F,u,66.6,113,1.3)}
  ent(F,-39,39,61,false);ent(F,-39,39,113,true)}
plinth(FBK,-35,35,22,.9);for(const u of[-23.3,-11.7,0,11.7,23.3,-33.7,33.7]){pil(FBK,u,27,61);pil(FBK,u,66.6,113)}
ent(FBK,-35,35,61,false);ent(FBK,-35,35,113,true);
/* gate towers of the Azarah, Nikanor and the Court of Women: crowning cornices with dentils */
function crown(x0,x1,z0,z1,y){const W=(u0,u1,a,b,c,o)=>box(gm,WF,x0-o,x1+o,a,b,z0-o,z1+o,c,S,{sh:.6});
  W(0,0,y-2.2,y-1.6,WM,.35);W(0,0,y-.9,y-.45,WM,.95);W(0,0,y-.45,y,WH,1.2);
  const d=(xa,za,xb,zb)=>box(gm,WF,xa,xb,y-1.6,y-.9,za,zb,WH,S,{sh:.6});
  for(let x=x0+.3;x<x1-.5;x+=1.15){d(x,z0-.75,x+.55,z0);d(x,z1,x+.55,z1+.75)}
  for(let z=z0+.3;z<z1-.5;z+=1.15){d(x0-.75,z,x0,z+.55);d(x1,z,x1+.75,z+.55)}}
for(const c of gates)for(const z of[-202.5,-62.5])crown(c-9,c+9,z-4,z+4,54);
crown(-20,-11,-150,-115,52);crown(122,131,-146,-119,36);
/* the golden vine over the Heichal gate, trained on poles, with clusters "as tall as a man" (Middot 3:8; War 5.5.4) */
{const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push(new THREE.Vector3(-108.9,47.2+Math.sin(t*Math.PI*5)*.9,-141.5+t*18))}
 const curve=new THREE.CatmullRomCurve3(pts);gg.addGeo(new THREE.TubeGeometry(curve,60,.22,5),T.identity(),[196,150,70]);
 for(let i=0;i<=30;i++){const t=i/30,p=curve.getPoint(t);const l=new THREE.SphereGeometry(1,5,3).scale(.75,.6,.1).rotateY(Math.PI/2).rotateX(i*1.7);
   gg.addGeo(l,T.makeTranslation(p.x+.15,p.y+(i%2?.55:-.45),p.z+(i%3-1)*.3),[255,226,150])}
 const g1=new THREE.SphereGeometry(.26,5,3);
 for(let k=0;k<9;k++){const p=curve.getPoint((k+.5)/9);for(let r=0;r<6;r++)for(let j=0;j<=Math.max(0,4-Math.floor(r*.7));j++){const a=j*2.2+r;const rad=(5-r)*.13;
   gg.addGeo(g1,T.makeTranslation(p.x+.35+Math.cos(a)*rad*.5,p.y-.6-r*.42,p.z+Math.sin(a)*rad),[235,190,95])}}
 for(const z of[-141.8,-132.5,-123.2])gg.addGeo(new THREE.CylinderGeometry(.14,.14,6,6),T.makeTranslation(-109.1,45.6,z),GC)}
/* golden chains hanging from the Ulam's ceiling beams (Middot 3:8) */
{const lk=new THREE.TorusGeometry(.32,.08,3,6);for(const z of[-170,-158,-107,-95])for(let i=0;i<30;i++)gg.addGeo(lk,new THREE.Matrix4().makeTranslation(-104.5,118-i*.55,z).multiply(new THREE.Matrix4().makeRotationY(i%2?Math.PI/2:0)),GC)}
mesh(gm,MD,true);mesh(gg,GDm,true);mesh(gp,GP,false);
/* warning stelae along the Soreg, in Greek (Josephus War 5.5.2; the stone found in 1871) */
{const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');g.fillStyle='#e9e0cc';g.fillRect(0,0,256,384);
 for(let i=0;i<5000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.06)':'rgba(255,255,255,.08)';g.fillRect(R()*256,R()*384,2,2)}
 g.fillStyle='#8f2a1c';g.font='bold 25px serif';g.textAlign='center';
 ['ΜΗΘΕΝΑ ΑΛΛΟ','ΓΕΝΗ ΕΙΣΠΟ','ΡΕΥΕΣΘΑΙ ΕΝ','ΤΟΣ ΤΟΥ ΠΕ','ΡΙ ΤΟ ΙΕΡΟΝ','ΤΡΥΦΑΚΤΟΥ','ΚΑΙ ΠΕΡΙΒΟ','ΛΟΥ ΟΣ Δ ΑΝ','ΛΗΦΘΗ ΕΑΥ','ΤΩΙ ΑΙΤΙΟΣ','ΕΣΤΑΙ ΔΙΑ','ΤΟ ΕΞΑΚΟ','ΛΟΥΘΕΙΝ','ΘΑΝΑΤΟΝ'].forEach((s,i)=>g.fillText(s,128,34+i*25.5));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;
 const sm=M('#ddd3bd',{roughness:.9}),im=new THREE.MeshStandardMaterial({map:t,roughness:.85});
 const geo=new THREE.BoxGeometry(1.7,2.5,.45);
 const put=(x,z,ry)=>{const m=new THREE.Mesh(geo,[sm,sm,sm,sm,im,im]);m.position.set(x,1.25,z);m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;scene.add(m)};
 for(const x of[-200,-130,-60,10,80])put(x,-223.4,0),put(x,-41.6,0);
 for(const z of[-185,-80])put(145.8,z,Math.PI/2),put(-227.8,z,Math.PI/2)}
}
