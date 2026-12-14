// The city: shared state, procedural textures, merged-geometry builder, plan.
import * as THREE from 'three';
import {ANISO,scene} from '../../core/renderer.js';
import {terrainY} from '../terrain.js';

// city: streets, houses, walls and monuments of late Second Temple Jerusalem
/* ========== THE CITY: streets, houses, walls and monuments of late Second Temple Jerusalem ========== */
let GEOK;const HB=[];const CITY={hs:[],spots:[],info:[],walkers:[],vendors:[],donkeyRoutes:[],flockRoute:null,streets:[],walls:[],lamps:[],chunks:new Map()};

const mkR=seed=>{let s=seed|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const r=mkR(20260313);const rr=(a,b)=>a+r()*(b-a);const TY=terrainY;
const CC=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const cl=v=>v<0?0:v>255?255:v;
const tint=(C,k,rf=r)=>{const f=1+(rf()-.5)*k;return[cl(C[0]*f),cl(C[1]*f),cl(C[2]*f)]};
const mix=(A,B2,t)=>[A[0]+(B2[0]-A[0])*t,A[1]+(B2[1]-A[1])*t,A[2]+(B2[2]-A[2])*t];

/* ----- procedural textures (neutral, tinted by vertex colour) ----- */
function ctex(n,draw){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');draw(g,n);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,ANISO);return t}
const wrapR=(n,x,y,w,h,f)=>{for(const ox of[-n,0,n])for(const oy of[-n,0,n]){const X=x+ox,Y=y+oy;if(X+w<0||X>n||Y+h<0||Y>n)continue;f(X,Y)}};
const rrect=(g,x,y,w,h,rad)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,rad);else g.rect(x,y,w,h)};
const speck=(g,n,k,a)=>{for(let i=0;i<k;i++){g.fillStyle=r()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a})`;g.fillRect(r()*n,r()*n,1+r()*2,1+r()*2)}};
const T_RUB=ctex(256,(g,n)=>{g.fillStyle='#958b7c';g.fillRect(0,0,n,n);const rows=[];let s=0;while(s<n-8){const h=13+r()*12;rows.push(h);s+=h}const k=n/s;let y=0;
  for(const h0 of rows){const h=h0*k;const x0=r()*n;let acc=0;while(acc<n-3){const w=Math.min(14+r()*24,n-acc),v=192+r()*46|0,dy=(r()-.5)*3,rad=3+r()*4;
    wrapR(n,x0+acc,y,w,h,(X,Y)=>{g.fillStyle=`rgb(${v},${v-5},${v-15})`;rrect(g,X+1.6,Y+1.6+dy,w-3.2,h-3.2,rad);g.fill();g.strokeStyle='rgba(55,45,35,.3)';g.lineWidth=1.2;g.stroke()});acc+=w}y+=h}
  speck(g,n,5000,.06)});
const T_ASH=ctex(256,(g,n)=>{g.fillStyle='#b4ab9b';g.fillRect(0,0,n,n);const rows=6,h=n/rows;
  for(let i=0;i<rows;i++){const x0=r()*n;let acc=0;while(acc<n-2){const w=Math.min(h*(1.3+r()*1.7),n-acc),v=212+r()*32|0;
    wrapR(n,x0+acc,i*h,w,h,(X,Y)=>{g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.fillRect(X+1.2,Y+1.2,w-2.4,h-2.4);g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=2;g.strokeRect(X+4,Y+4,w-8,h-8)});acc+=w}}
  speck(g,n,4000,.05)});
const T_PLA=ctex(128,(g,n)=>{g.fillStyle='#e9e3d7';g.fillRect(0,0,n,n);for(let i=0;i<70;i++){const x=r()*n,y=r()*n,s=6+r()*22,a=.03+r()*.05,dk=r()<.55;
    wrapR(n,x,y,s,s,(X,Y)=>{g.fillStyle=dk?`rgba(120,100,80,${a})`:`rgba(255,255,250,${a})`;g.beginPath();g.arc(X+s/2,Y+s/2,s/2,0,7);g.fill()})}speck(g,n,2500,.05)});
const T_DIRT=ctex(128,(g,n)=>{g.fillStyle='#b9a888';g.fillRect(0,0,n,n);for(let i=0;i<260;i++){const x=r()*n,y=r()*n,s=2+r()*6,v=150+r()*80|0,ro=r()*3;
    wrapR(n,x,y,s,s,(X,Y)=>{g.fillStyle=`rgb(${v},${v-10},${v-28})`;g.beginPath();g.ellipse(X+s/2,Y+s/2,s/2,s*.35,ro,0,7);g.fill()})}speck(g,n,3000,.07)});
const T_PAV=ctex(256,(g,n)=>{g.fillStyle='#857c6d';g.fillRect(0,0,n,n);const rows=4,h=n/rows;for(let i=0;i<rows;i++){const x0=r()*n;let acc=0;while(acc<n-2){const w=Math.min(h*(.8+r()*1.5),n-acc),v=196+r()*40|0;
    wrapR(n,x0+acc,i*h,w,h,(X,Y)=>{g.fillStyle=`rgb(${v},${v-6},${v-16})`;g.fillRect(X+1.6,Y+1.6,w-3.2,h-3.2)});acc+=w}}speck(g,n,6000,.07)});
const matT=(t,o={})=>new THREE.MeshStandardMaterial(Object.assign({map:t,vertexColors:true,roughness:.93},o));
const MAT={rub:matT(T_RUB,{bumpMap:T_RUB,bumpScale:.6}),ash:matT(T_ASH,{bumpMap:T_ASH,bumpScale:.4}),roof:matT(T_PLA),pave:matT(T_PAV,{bumpMap:T_PAV,bumpScale:.3}),dirt:matT(T_DIRT),
  det:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88}),glow:new THREE.MeshBasicMaterial({color:'#1d150e'}),far:matT(T_PLA,{roughness:.95}),
  water:new THREE.MeshStandardMaterial({color:'#3f7f8a',roughness:.08,metalness:.3,transparent:true,opacity:.86})};
CITY.MAT=MAT;
const SC={rub:9,ash:7,roof:10,pave:12,dirt:8,det:4,far:10};

/* ----- geometry builder: merged quads with world-space UVs and vertex colours ----- */
class GB{constructor(){this.p=[];this.n=[];this.uv=[];this.c=[];this.ix=[];this.v=0}
  quad(P,N,UV,C,Cb){const a=P[0],b=P[1],c=P[2];const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const flip=(uy*vz-uz*vy)*N[0]+(uz*vx-ux*vz)*N[1]+(ux*vy-uy*vx)*N[2]<0;const o=this.v;
    for(let k=0;k<4;k++){const q=P[k];this.p.push(q[0],q[1],q[2]);this.n.push(N[0],N[1],N[2]);this.uv.push(UV[k][0],UV[k][1]);const cc=(Cb&&k<2)?Cb:C;this.c.push(cc[0],cc[1],cc[2])}
    if(flip)this.ix.push(o,o+2,o+1,o,o+3,o+2);else this.ix.push(o,o+1,o+2,o,o+2,o+3);this.v+=4}
  tri(A,B2,C3,N,C){const ux=B2[0]-A[0],uy=B2[1]-A[1],uz=B2[2]-A[2],vx=C3[0]-A[0],vy=C3[1]-A[1],vz=C3[2]-A[2];
    const flip=(uy*vz-uz*vy)*N[0]+(uz*vx-ux*vz)*N[1]+(ux*vy-uy*vx)*N[2]<0;const o=this.v;
    for(const q of[A,B2,C3]){this.p.push(q[0],q[1],q[2]);this.n.push(N[0],N[1],N[2]);this.uv.push(q[0]*.1,q[1]*.1);this.c.push(C[0],C[1],C[2])}
    if(flip)this.ix.push(o,o+2,o+1);else this.ix.push(o,o+1,o+2);this.v+=3}
  addGeo(g,m,C,us=1){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;const v3=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m);
    for(let i=0;i<P.count;i++){v3.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v3.x,v3.y,v3.z);
      this.uv.push(U?U.getX(i)*us:0,U?U.getY(i)*us:0);this.c.push(C[0],C[1],C[2]);this.ix.push(this.v+i)}this.v+=P.count}
  geo(){if(!this.v)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));g.setAttribute('color',new THREE.Uint8BufferAttribute(this.c,3,true));g.setIndex(this.v>65000?new THREE.Uint32BufferAttribute(this.ix,1):new THREE.Uint16BufferAttribute(this.ix,1));
    g.computeBoundingSphere();return g}}
const mesh=(gb,mat,cast=true,par=scene)=>{const g=gb.geo();if(!g)return null;const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;par.add(m);return m};
// local frame: u along (dx,dz), v along (-dz,dx)
const Wp=(F,u,v)=>[F.x+u*F.dx-v*F.dz,F.z+u*F.dz+v*F.dx];
const WF={x:0,z:0,dx:1,dz:0,ou:0};GEOK={GB,mesh,Wp,box,WF};
function box(gb,F,u0,u1,y0,y1,v0,v1,C,S,o={}){const sh=o.sh??.8,Cb=[C[0]*sh,C[1]*sh,C[2]*sh],ou=F.ou||0;
  const p00=Wp(F,u0,v0),p10=Wp(F,u1,v0),p11=Wp(F,u1,v1),p01=Wp(F,u0,v1);
  const side=(A,B2,N,s0,s1)=>gb.quad([[A[0],y0,A[1]],[B2[0],y0,B2[1]],[B2[0],y1,B2[1]],[A[0],y1,A[1]]],N,[[s0/S+ou,y0/S],[s1/S+ou,y0/S],[s1/S+ou,y1/S],[s0/S+ou,y1/S]],C,Cb);
  if(!o.nf)side(p00,p10,[F.dz,0,-F.dx],u0,u1);
  if(!o.nb)side(p11,p01,[-F.dz,0,F.dx],-u1,-u0);
  if(!o.nl)side(p01,p00,[-F.dx,0,-F.dz],-v1,-v0);
  if(!o.nr)side(p10,p11,[F.dx,0,F.dz],v0,v1);
  if(!o.nt){const T=o.top||C,S2=o.ts||S;gb.quad([[p00[0],y1,p00[1]],[p10[0],y1,p10[1]],[p11[0],y1,p11[1]],[p01[0],y1,p01[1]]],[0,1,0],[[u0/S2,v0/S2],[u1/S2,v0/S2],[u1/S2,v1/S2],[u0/S2,v1/S2]],T)}}
// a vertical quad on the face v=vf of frame F (facing -v if dir<0)
function fq(gb,F,u0,u1,y0,y1,vf,dir,C){const a=Wp(F,u0,vf),b=Wp(F,u1,vf);gb.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],dir<0?[F.dz,0,-F.dx]:[-F.dz,0,F.dx],[[0,0],[1,0],[1,1],[0,1]],C)}
// arch top (half disc) on a face
function farch(gb,F,uc,rad,yb,vf,dir,C,seg=6){const N=dir<0?[F.dz,0,-F.dx]:[-F.dz,0,F.dx];const c=Wp(F,uc,vf);
  for(let i=0;i<seg;i++){const a0=Math.PI*i/seg,a1=Math.PI*(i+1)/seg;const p0=Wp(F,uc+Math.cos(a0)*rad,vf),p1=Wp(F,uc+Math.cos(a1)*rad,vf);
    gb.tri([c[0],yb,c[1]],[p0[0],yb+Math.sin(a0)*rad,p0[1]],[p1[0],yb+Math.sin(a1)*rad,p1[1]],N,C)}}
function cyl(gb,x,y,z,rad,h,C,seg=6,top=true,r2=rad){for(let i=0;i<seg;i++){const a0=i/seg*6.2832,a1=(i+1)/seg*6.2832,am=(a0+a1)/2;
    gb.quad([[x+Math.cos(a0)*rad,y,z+Math.sin(a0)*rad],[x+Math.cos(a1)*rad,y,z+Math.sin(a1)*rad],[x+Math.cos(a1)*r2,y+h,z+Math.sin(a1)*r2],[x+Math.cos(a0)*r2,y+h,z+Math.sin(a0)*r2]],[Math.cos(am),0,Math.sin(am)],[[i/seg,0],[(i+1)/seg,0],[(i+1)/seg,1],[i/seg,1]],C,[C[0]*.85,C[1]*.85,C[2]*.85]);
    if(top)gb.tri([x,y+h,z],[x+Math.cos(a0)*r2,y+h,z+Math.sin(a0)*r2],[x+Math.cos(a1)*r2,y+h,z+Math.sin(a1)*r2],[0,1,0],C)}}

/* ----- geometry of the plan ----- */
const segDist=(x,z,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/L2));return Math.hypot(x-ax-vx*t,z-az-vz*t)};
const plDist=(x,z,pts)=>{let d=1e9;for(let i=0;i<pts.length-1;i++)d=Math.min(d,segDist(x,z,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]));return d};
const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};

// Josephus, War 5.4.2: the first wall from Hippicus to the Xystus and the Temple's west portico; south by Bethso, the Essenes' gate, above Siloam, to Ophel
const W1N=[[-1070,-100],[-1000,-95],[-940,-90],[-850,-85],[-760,-80],[-640,-70],[-560,-45],[-524,-12]];
const W1S=[[-1070,-100],[-1085,120],[-1080,350],[-1030,520],[-930,620],[-760,700],[-560,780],[-400,860],[-250,920],[-80,950],[60,945],[150,900],[220,800],[255,650],[265,480],[258,330],[252,252]];
const W2=[[-760,-80],[-700,-330],[-650,-560]];                 // second wall from the Gennath gate
const W3W=[[-1070,-100],[-1060,-500],[-1042,-940],[-1000,-950]]; // third wall from Hippicus to Psephinus
const W3E=[[330,-700],[300,-420],[252,-252]];
CITY.wallLines=[W1N,W1S,W2,W3W,W3E];
const P_CITY=[...W3W,[200,-950],...W3E,[252,252],...W1S.slice().reverse().slice(1)];
const P_FIRST=[...W1N,[-250,-12],[-250,250],...W1S.slice().reverse()];
const P_SECOND=[[-760,-80],[-700,-330],[-650,-560],[-180,-560],[-180,-330],[-250,-322],[-250,-12],[-524,-12],[-560,-45],[-640,-70]];
function regionAt(x,z){if(inPoly(x,z,P_FIRST))return x<-400?'upper':'lower';if(inPoly(x,z,P_SECOND))return 'market';return 'bez'}
const EX=[[-258,262,-262,262],[-262,-140,-372,-245],[-428,-312,292,368],[-335,-90,240,440],[-324,-264,240,580],[-10,90,762,838],[-520,-300,-645,-540],[-520,-300,-965,-875],
  [-1092,-893,-78,238],[-662,-512,-48,112],[-526,-250,-15,15],[-302,-250,210,234],[-304,-280,226,372],[-32,82,-492,-338],[36,84,532,584],[355,400,-60,45]];
const inEx=(x,z,m=0)=>{for(const e of EX)if(x>e[0]-m&&x<e[1]+m&&z>e[2]-m&&z<e[3]+m)return true;return false};

export {CC,CITY,GB,GEOK,HB,MAT,P_CITY,P_FIRST,P_SECOND,SC,TY,WF,Wp,box,cyl,farch,fq,inEx,inPoly,mesh,mix,mkR,plDist,r,regionAt,rr,segDist,tint};
