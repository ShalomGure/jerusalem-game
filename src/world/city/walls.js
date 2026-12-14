// City walls, towers and gates (Josephus, War 5.4.2-3).
import {CC,CITY,GB,HB,P_CITY,P_FIRST,P_SECOND,SC,TY,Wp,box,cyl,fq,inPoly,mix,r,tint} from './core.js';
import {ST} from './streets.js';
import {DARK,RCOL} from './houses.js';

/* ----- shared builders for walls and monuments ----- */
const WG={ash:new GB(),rub:new GB(),det:new GB(),glow:new GB(),roof:new GB(),pave:new GB(),water:new GB(),lawn:new GB()};
const SOL=new GB();                       // walkable surfaces (bridge deck, stairs); rendered and used for the ground ray
const WALLC=CC('#ddd2ba'),MARB=CC('#f1ece0'),BRZ=CC('#8a6a3a'),GRN=CC('#7d8f4e');
const hbPush=(x,z,w,d,dx,dz,y0,y1,k='w')=>HB.push({x,z,w,d,c:dx,s:dz,y0,y1,k});
const lineLen=wl=>{let a=0;for(let i=0;i<wl.length-1;i++)a+=Math.hypot(wl[i+1][0]-wl[i][0],wl[i+1][1]-wl[i][1]);return a};
function ptAt(wl,s){let acc=0;for(let i=0;i<wl.length-1;i++){const a=wl[i],b=wl[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(s<=acc+L||i===wl.length-2){const t=Math.max(0,Math.min(1,(s-acc)/L));return{x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L}}acc+=L}}
const gSm=(F,u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1],[(u0+u1)/2,(v0+v1)/2]].map(([u,v])=>{const p=Wp(F,u,v);return TY(p[0],p[1])});
const gMin=(...a)=>Math.min(...gSm(...a)),gMax=(...a)=>Math.max(...gSm(...a));
const rot=(F,k)=>{let dx=F.dx,dz=F.dz;for(let i=0;i<k;i++)[dx,dz]=[-dz,dx];return{x:F.x,z:F.z,dx,dz,ou:F.ou||0}};
function merlons(gb,F,u0,u1,v0,v1,y,C,step=3.4,mw=1.7,mh=1.8){const n=Math.max(1,Math.floor((u1-u0+step-mw)/step)),s0=u0+(u1-u0-(n-1)*step-mw)/2;
  for(let k=0;k<n;k++){const u=s0+k*step;box(gb,F,u,u+mw,y,y+mh,v0,v1,C,SC.ash,{sh:1})}}
function column(gb,x,y,z,h,rad,C){cyl(gb,x,y+.5,z,rad,h-1,C,8,false,rad*.88);const F={x,z,dx:1,dz:0};box(gb,F,-rad*1.35,rad*1.35,y,y+.5,-rad*1.35,rad*1.35,C,4);box(gb,F,-rad*1.45,rad*1.45,y+h-.5,y+h,-rad*1.45,rad*1.45,C,4)}
// a stoa: columns on the line v=vc of frame F, roof back to v=vb
function stoa(F,u0,u1,vc,vb,h,C=MARB,rad=.55,step=5){const n=Math.max(1,Math.round((u1-u0)/step));let top=-1e9;
  for(let k=0;k<=n;k++){const u=u0+(u1-u0)*k/n,p=Wp(F,u,vc),g=TY(p[0],p[1]);top=Math.max(top,g+h)}
  for(let k=0;k<=n;k++){const u=u0+(u1-u0)*k/n,p=Wp(F,u,vc),g=TY(p[0],p[1]);column(WG.det,p[0],g-.6,p[1],top-g+.6,rad,C)}
  const va=Math.min(vc,vb)-1,vz=Math.max(vc,vb)+(vb>vc?0:1);box(WG.roof,F,u0-1.2,u1+1.2,top,top+1.1,va,vz,RCOL,SC.roof,{sh:.85});return top}
function tower(x,z,dx,dz,sz,above,C=WALLC){const F={x,z,dx,dz,ou:r()*5},h=sz/2,g0=gMin(F,-h,h,-h,h),g1=gMax(F,-h,h,-h,h),top=g1+above;
  box(WG.ash,F,-h,h,g0-6,top,-h,h,C,SC.ash,{top:mix(C,RCOL,.35)});
  for(let k=0;k<4;k++){const Fk=rot(F,k);merlons(WG.ash,Fk,-h,h,-h,-h+.8,top,C);
    for(const yy of[top-8,top-16])if(yy>g1+4)fq(WG.det,Fk,-.35,.35,yy,yy+2.4,-h-.07,-1,DARK)}
  hbPush(x,z,sz,sz,dx,dz,-1e9,top+2);return top}
function slab(gb,F,u0,u1,v0,v1,y,C,S){const P=(u,v)=>{const p=Wp(F,u,v);return[p[0],y,p[1]]};gb.quad([P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)],[0,1,0],[[u0/S,v0/S],[u1/S,v0/S],[u1/S,v1/S],[u0/S,v1/S]],C)}
// ground-following quads (gardens, plazas)
function drape(gb,x0,x1,z0,z1,lift,C,S=8,step=6,jit=0){for(let x=x0;x<x1-.01;x+=step)for(let z=z0;z<z1-.01;z+=step){const xa=x,xb=Math.min(x1,x+step),za=z,zb=Math.min(z1,z+step);
  const c=jit?tint(C,jit):C;gb.quad([[xa,TY(xa,za)+lift,za],[xb,TY(xb,za)+lift,za],[xb,TY(xb,zb)+lift,zb],[xa,TY(xa,zb)+lift,zb]],[0,1,0],[[xa/S,za/S],[xb/S,za/S],[xb/S,zb/S],[xa/S,zb/S]],c)}}

/* ----- city walls with towers and gates (Josephus, War 5.4.2-3) ----- */
function crossT(a,b,c,d){const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;if(Math.abs(den)<1e-9)return null;
  const t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/den,u=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/den;return(t>=0&&t<=1&&u>=0&&u<=1)?t:null}
const GATES=[];
CITY.wallLines.forEach((wl,li)=>{let acc=0;for(let i=0;i<wl.length-1;i++){const a=wl[i],b=wl[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(const st of ST){if(st.k==='alley')continue;for(let k=0;k<st.pts.length-1;k++){const t=crossT(a,b,st.pts[k],st.pts[k+1]);
    if(t!=null&&!GATES.some(g=>g.li===li&&Math.abs(g.s-(acc+t*L))<20))GATES.push({li,s:acc+t*L,x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,w:st.w+4,n:st.n})}}
  acc+=L}});
CITY.gates=GATES;
const TOW=[{n:'היפיקוס',x:-1070,z:-100,sz:25,solid:30,h:80},{n:'פצאל',x:-1000,z:-95,sz:40,solid:40,h:90},{n:'מרים',x:-940,z:-90,sz:20,solid:20,h:50}];
const INSIDE=[P_FIRST,P_FIRST,P_SECOND,P_CITY,P_CITY];
CITY.wallLines.forEach((wl,li)=>{const LL=lineLen(wl);let acc=0,nextT=34;
  for(let i=0;i<wl.length-1;i++){const a=wl[i],b=wl[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,inner=inPoly(mx-dz*16,mz+dx*16,INSIDE[li])?1:-1,outer=-inner,n=Math.max(1,Math.ceil(L/8));
    for(let k=0;k<n;k++){const s0=acc+L*k/n,s1=acc+L*(k+1)/n,sm=(s0+s1)/2,hl=L/n/2,px=a[0]+dx*L*(k+.5)/n,pz=a[1]+dz*L*(k+.5)/n;
      const F={x:px,z:pz,dx,dz,ou:sm/SC.ash},g0=gMin(F,-hl,hl,-4,4),g1=gMax(F,-hl,hl,-4,4),top=g1+22;
      const gt=GATES.find(g=>g.li===li&&Math.abs(g.s-sm)<g.w/2+hl);
      if(gt){box(WG.ash,F,-hl-.05,hl+.05,g1+15,top,-4,4,WALLC,SC.ash,{top:mix(WALLC,RCOL,.4)});gt.g=Math.min(gt.g??1e9,g0)}
      else{box(WG.ash,F,-hl-.05,hl+.05,g0-6,top,-4,4,WALLC,SC.ash,{top:mix(WALLC,RCOL,.4)});hbPush(px,pz,hl*2+.2,8,dx,dz,-1e9,top+2)}
      merlons(WG.ash,F,-hl,hl,outer>0?3.2:-4,outer>0?4:-3.2,top,WALLC);box(WG.ash,F,-hl,hl,top,top+.8,outer>0?-4:3.4,outer>0?-3.4:4,WALLC,SC.ash);
      if(s0>=nextT&&s1<LL-12&&!GATES.some(g=>g.li===li&&Math.abs(g.s-sm)<g.w/2+16)&&!TOW.some(t=>Math.hypot(t.x-px,t.z-pz)<t.sz/2+18)){tower(px,pz,dx,dz,13,30);nextT=s0+50+r()*20}}
    acc+=L}});
for(const g of GATES){const wl=CITY.wallLines[g.li];for(const sd of[-1,1]){const p=ptAt(wl,g.s+sd*(g.w/2+6.6));tower(p.x,p.z,p.dx,p.dz,13,32)}
  const p=ptAt(wl,g.s),F={x:p.x,z:p.z,dx:p.dx,dz:p.dz},gy=(g.g??TY(p.x,p.z))+15;for(const sd of[-1,1]){fq(WG.det,F,-g.w/2,g.w/2,gy-.6,gy,sd*4.07,sd,CC('#6b5a48'))}}
// Hippicus, Phasael and Mariamne (War 5.4.3): solid bases, rooms above, Phasael with a cloister and a second tower like the Pharos
for(const T of TOW){const F={x:T.x,z:T.z,dx:1,dz:0,ou:r()*4},h=T.sz/2,g0=gMin(F,-h,h,-h,h),g1=gMax(F,-h,h,-h,h),yS=g1+T.solid,yT=g1+T.h;
  box(WG.ash,F,-h,h,g0-6,yS,-h,h,MARB,SC.ash,{top:MARB});
  if(T.n==='פצאל'){for(let k=0;k<4;k++){const Fk=rot(F,k);for(let u=-h+2;u<=h-2+.01;u+=(T.sz-4)/7){const p=Wp(Fk,u,-h+1.6);column(WG.det,p[0],yS,p[1],10,.6,MARB)}}
    box(WG.roof,F,-h,h,yS+10,yS+11,-h,h,RCOL,SC.roof);const i2=h*.62;box(WG.ash,F,-i2,i2,yS,yT,-i2,i2,MARB,SC.ash,{top:MARB});
    for(let k=0;k<4;k++){const Fk=rot(F,k);merlons(WG.ash,Fk,-h,h,-h,-h+.8,yS+11,MARB);merlons(WG.ash,Fk,-i2,i2,-i2,-i2+.8,yT,MARB);
      for(let y=yS+16;y<yT-4;y+=8)for(let u=-i2+3;u<i2-2;u+=5)fq(r()<.5?WG.glow:WG.det,Fk,u-.6,u+.6,y,y+2.6,-i2-.07,-1,DARK)}}
  else{const i2=h-.8;box(WG.ash,F,-i2,i2,yS,yT,-i2,i2,MARB,SC.ash,{top:MARB});
    for(let k=0;k<4;k++){const Fk=rot(F,k);merlons(WG.ash,Fk,-i2,i2,-i2,-i2+.8,yT,MARB);for(let y=yS+5;y<yT-4;y+=8)for(let u=-i2+3;u<i2-2;u+=5)fq(r()<.5?WG.glow:WG.det,Fk,u-.6,u+.6,y,y+2.6,-i2-.07,-1,DARK)}}
  hbPush(T.x,T.z,T.sz,T.sz,1,0,-1e9,yT+2);T.top=yT}
// Psephinus, the octagonal tower at the north-west corner, 70 cubits high (War 5.4.3)
{const x=-1042,z=-940,g=TY(x,z),top=g+70;cyl(WG.det,x,g-6,z,14,top-g+6,MARB,8,true);for(let k=0;k<8;k++){const a=(k+.5)/8*6.2832;const F={x:x+Math.cos(a)*12.6,z:z+Math.sin(a)*12.6,dx:-Math.sin(a),dz:Math.cos(a)};box(WG.ash,F,-2.4,2.4,top,top+2,-.6,.6,MARB,SC.ash)}
  hbPush(x,z,26,26,1,0,-1e9,top+2);CITY.psephinus=top}

export {BRZ,GATES,GRN,MARB,SOL,WALLC,WG,column,drape,gMax,gMin,hbPush,merlons,rot,slab,stoa,tower};
