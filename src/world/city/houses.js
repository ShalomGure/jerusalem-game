// City houses and their level of detail by chunks.
import * as THREE from 'three';
import {scene} from '../../core/renderer.js';
import {CC,CITY,GB,HB,MAT,P_CITY,SC,TY,Wp,box,cyl,farch,fq,inEx,inPoly,mesh,mix,mkR,plDist,regionAt,rr,segDist,tint} from './core.js';
import {SH,ST,shK,streetY} from './streets.js';

/* ----- houses: packed along the streets, in rows, leaving back lanes ----- */
const RP={
 upper:{w:[15,28],d:[16,27],court:.72,st2:.8,ash:.75,col:['#e8dfca','#ddd0b3','#efe8d8','#d9caa9','#e9dfcb','#e3d4b6'],gap:[.2,1.4]},
 lower:{w:[8,15],d:[9,16],court:.28,st2:.45,ash:.08,col:['#cdbd9c','#c2b08e','#b9a786','#d4c5a4','#bcaa8b','#c8b896'],gap:[0,.9]},
 market:{w:[8,14],d:[10,18],court:.3,st2:.55,ash:.3,col:['#d6c8a8','#cbb994','#c5b28d','#dccdb0','#cfc09f'],gap:[0,.8]},
 bez:{w:[10,20],d:[12,22],court:.45,st2:.4,ash:.25,col:['#d4c5a3','#c9b693','#dfd2b4','#c1ae8c','#d8c9aa'],gap:[.5,3]}};
const AWN=['#9b3b2e','#c79a3a','#3f6b6e','#e0d2b0','#6e4a7a','#7d5a3a','#b8a06a','#4e6b8a'];
const GOODS=['#6b8a2f','#b5733d','#d9a33a','#8a3b2e','#e0d6b0','#4f6b3a','#a0603a','#c9b07a','#7a2f3a','#3b4f7a'];
const houses=[];const HH=new Map();const hk=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40);
const corners=(x,z,dx,dz,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2*dx-b*d/2*dz,z+a*w/2*dz+b*d/2*dx]);
function obb(a,b,m){for(const [ax,az] of[[a.dx,a.dz],[-a.dz,a.dx],[b.dx,b.dz],[-b.dz,b.dx]]){
  const pa=Math.abs(a.w/2*(a.dx*ax+a.dz*az))+Math.abs(a.d/2*(-a.dz*ax+a.dx*az)),pb=Math.abs(b.w/2*(b.dx*ax+b.dz*az))+Math.abs(b.d/2*(-b.dz*ax+b.dx*az));
  if(Math.abs((b.x-a.x)*ax+(b.z-a.z)*az)>=pa+pb+m)return false}return true}
const wallNear=(x,z,rad)=>CITY.wallLines.some(l=>plDist(x,z,l)<rad);
function tryHouse(x,z,dx,dz,w,d,reg,front){const c=corners(x,z,dx,dz,w,d);
  if(!inPoly(x,z,P_CITY)||inEx(x,z,1))return null;
  for(const [px,pz] of c){if(!inPoly(px,pz,P_CITY)||inEx(px,pz))return null}
  const probe=[[x,z],...c,[(c[0][0]+c[1][0])/2,(c[0][1]+c[1][1])/2],[(c[1][0]+c[2][0])/2,(c[1][1]+c[2][1])/2],[(c[2][0]+c[3][0])/2,(c[2][1]+c[3][1])/2],[(c[3][0]+c[0][0])/2,(c[3][1]+c[0][1])/2]];
  
  if(wallNear(x,z,Math.max(w,d)/2+9))return null;
  const g=c.map(([px,pz])=>TY(px,pz));const gmin=Math.min(...g),gmax=Math.max(...g);if(gmax-gmin>9)return null;
  const me={x,z,dx,dz,w,d};if(onStreet(me))return null;const cx=Math.floor(x/40),cz=Math.floor(z/40);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=HH.get((cx+a)+','+(cz+b));if(l)for(const o of l)if(obb(me,o,.15))return null}
  const h=Object.assign(me,{reg,gmin,gmax,front,seed:houses.length*7919+17});let l=HH.get(hk(x,z));if(!l)HH.set(hk(x,z),l=[]);l.push(h);houses.push(h);return h}
// raster of street corridors, so no house ever stands on a street or alley
const OG={x0:-1110,z0:-980,s:1,nx:1480,nz:2000};OG.a=new Uint8Array(OG.nx*OG.nz);
const ogI=(x,z)=>{const i=Math.floor((x-OG.x0)/OG.s),j=Math.floor((z-OG.z0)/OG.s);return(i<0||j<0||i>=OG.nx||j>=OG.nz)?-1:j*OG.nx+i};
for(const st of ST){const hw=st.w/2+.1,R=Math.ceil(hw/OG.s)+1;for(const q of st.S){const i0=Math.floor((q.x-OG.x0)/OG.s),j0=Math.floor((q.z-OG.z0)/OG.s);
  for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const i=i0+a,j=j0+b;if(i<0||j<0||i>=OG.nx||j>=OG.nz)continue;const cx=OG.x0+(i+.5)*OG.s,cz=OG.z0+(j+.5)*OG.s;if(Math.hypot(cx-q.x,cz-q.z)<hw)OG.a[j*OG.nx+i]=1}}}
const onStreet=(h)=>{for(let u=-h.w/2;u<=h.w/2+.01;u+=Math.min(1.5,h.w/2)){for(let v=-h.d/2;v<=h.d/2+.01;v+=Math.min(1.5,h.d/2)){const p=Wp(h,u,v),k=ogI(p[0],p[1]);if(k>=0&&OG.a[k])return true}}return false};
const order=[...ST.filter(s=>s.k==='main'),...ST.filter(s=>s.k==='street'),...ST.filter(s=>s.k==='alley')];
for(const st of order){const rows=st.k==='main'?3:st.k==='street'?2:1;
  for(let i=0;i<st.pts.length-1;i++){const [ax,az]=st.pts[i],[bx,bz]=st.pts[i+1];const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L;if(L<8)continue;
    for(const side of[1,-1]){const fdx=dx*side,fdz=dz*side,nx=-fdz,nz=fdx;let off=st.w/2+1.05;
      for(let row=0;row<rows;row++){const reg=regionAt(ax+dx*L/2+nx*(off+8),az+dz*L/2+nz*(off+8)),P=RP[reg];const rowD=rr(P.d[0],P.d[1]);let t=rr(0,3);
        while(t<L-4){const w=Math.min(rr(P.w[0],P.w[1]),L-t),d=rowD*rr(.82,1);if(w<6){t+=w;continue}
          const along=side>0?t+w/2:L-t-w/2;const x=ax+dx*along+nx*(off+d/2),z=az+dz*along+nz*(off+d/2);
          const h=tryHouse(x,z,fdx,fdz,w,d,reg,row===0?st:null);t+=h?w+rr(P.gap[0],P.gap[1]):2.5}
        off+=rowD+rr(3.2,4.6)}}}}
// fill block interiors with smaller compounds
{const bbox=[-1080,330,-945,950];for(let i=0;i<5200;i++){const x=rr(bbox[0],bbox[1]),z=rr(bbox[2],bbox[3]);if(!inPoly(x,z,P_CITY)||inEx(x,z,4))continue;
  const l=SH.get(shK(x,z));let best=null,bd=1e9;if(l)for(const st of l){const d=plDist(x,z,st.pts);if(d<bd){bd=d;best=st}}
  let dx=1,dz=0;if(best){for(let k=0;k<best.pts.length-1;k++){const [ax,az]=best.pts[k],[bx,bz]=best.pts[k+1];if(segDist(x,z,ax,az,bx,bz)<=bd+.01){const L=Math.hypot(bx-ax,bz-az);dx=(bx-ax)/L;dz=(bz-az)/L;break}}}
  const reg=regionAt(x,z),P=RP[reg];tryHouse(x,z,dx,dz,rr(P.w[0],P.w[1])*.85,rr(P.d[0],P.d[1])*.85,reg,null)}}
CITY.houses=houses;
// decide each house's form once (shared by both levels of detail, collisions and street life)
const TREES={olive:[],fig:[],palm:[],cypress:[]};
for(const h of houses){const hr=mkR(h.seed),P=RP[h.reg];const F={x:h.x,z:h.z,dx:h.dx,dz:h.dz};
  h.col=tint(CC(P.col[hr()*P.col.length|0]),.1,hr);h.mat=hr()<P.ash?'ash':'rub';h.SH=6+hr()*1.3;
  const fa=Wp(F,-h.w/2+.5,-h.d/2-.8),fb=Wp(F,h.w/2-.5,-h.d/2-.8);h.gF=Math.max(TY(fa[0],fa[1]),TY(fb[0],fb[1]),streetY(fa[0],fa[1]),streetY(fb[0],fb[1]),h.gmin);
  if(h.gF>h.gmax+1)h.gF=h.gmax+1;
  h.court=h.w>=15&&h.d>=15&&hr()<P.court;h.st=hr()<P.st2?2:1;h.top=h.gmax+h.st*h.SH+hr()*.8;
  if(h.court){h.t=4.6+hr()*2.2;h.tF=h.gmax+(hr()<.6?2:1)*h.SH;h.tB=h.gmax+(hr()<.65?2:1)*h.SH;h.tL=h.gmax+(hr()<.35?2:1)*h.SH;h.tR=h.gmax+(hr()<.35?2:1)*h.SH;
    h.noL=hr()<.2;h.noR=!h.noL&&hr()<.2;h.top=Math.max(h.tF,h.tB,h.tL,h.tR);h.gC=Math.max(h.gmin+.2,TY(h.x,h.z)+.2);h.peri=h.reg==='upper'&&h.w>=21&&h.d>=21&&hr()<.7;
    if(hr()<.5){const k=hr();const p=Wp(F,(hr()-.5)*(h.w-2*h.t-3),(hr()-.5)*(h.d-2*h.t-3));(k<.45?TREES.olive:k<.8?TREES.fig:TREES.palm).push({x:p[0],z:p[1],y:h.gC,s:.75+hr()*.5})}}
  else{h.yard=h.d>12&&hr()<.22;h.aliyah=hr()<(h.st===1?.45:.18)}
  h.vf=h.court?-h.d/2:(h.yard?-h.d/2+2.4:-h.d/2);h.du=(hr()-.5)*(h.w-5);h.arch=hr()<(h.reg==='upper'?.6:.25);
  h.shop=!!(h.front&&h.front.mk&&hr()<.8)||(h.front&&h.front.k==='main'&&h.reg!=='upper'&&hr()<.35);
  if(h.shop){h.so=h.du>0?h.du-4.3:h.du+4.3;if(Math.abs(h.so)>h.w/2-2.6)h.so=-h.du*.9;const p=Wp(F,h.so+(h.so>0?-2.75:2.75),h.vf-1.3);
    CITY.vendors.push({x:p[0],z:p[1],y:h.gF,ry:Math.atan2(h.dz,-h.dx),w:hr()<.35})}
  if(h.front&&hr()<.32){const p=Wp(F,h.du,-h.d/2-.55);CITY.lamps.push([p[0],h.gF+3.9,p[1]])}
  h.hb={x:h.x,z:h.z,w:h.w,d:h.d,c:h.dx,s:h.dz,y0:-1e9,y1:h.top+3,k:h.court?'c':'h',hs:h};HB.push(h.hb)}
console.log('city houses',houses.length,'streets',ST.length);

/* ----- house builders ----- */
const DARK=[34,26,19],WOODC=[104,72,44],RCOL=CC('#ebe4d5');
function farHouse(gb,h){const F={x:h.x,z:h.z,dx:h.dx,dz:h.dz,ou:0},w2=h.w/2,d2=h.d/2,y0=h.gmin-2.5,C=h.col,T=mix(RCOL,C,.25),o={top:T};
  if(h.court){const t=h.t;box(gb,F,-w2,w2,y0,h.tF,-d2,-d2+t,C,10,o);box(gb,F,-w2,w2,y0,h.tB,d2-t,d2,C,10,o);
    if(!h.noL)box(gb,F,-w2,-w2+t,y0,h.tL,-d2+t,d2-t,C,10,o);if(!h.noR)box(gb,F,w2-t,w2,y0,h.tR,-d2+t,d2-t,C,10,o);
    box(gb,F,-w2+t,w2-t,y0,h.gC,-d2+t,d2-t,[205,196,176],10,{nf:1,nb:1,nl:1,nr:1})}
  else{const vf=h.yard?-d2+2.4:-d2;box(gb,F,-w2,w2,y0,h.top,vf,d2,C,10,o)}}
function nearHouse(G,h){const hr=mkR(h.seed+3);const F={x:h.x,z:h.z,dx:h.dx,dz:h.dz,ou:hr()*7},w2=h.w/2,d2=h.d/2,y0=h.gmin-2.5,C=h.col,W=G[h.mat],S=SC[h.mat],gF=h.gF;
  const RC=tint(RCOL,.05,hr),PC=mix(C,RC,.35);
  const slab=(u0,u1,v0,v1,y)=>box(G.roof,F,u0-.18,u1+.18,y-.3,y+.22,v0-.18,v1+.18,RC,SC.roof,{sh:.9});
  const par=(u0,u1,v0,v1,y,s)=>{const t=.45,hh=.95;if(s.includes('f'))box(W,F,u0,u1,y,y+hh,v0,v0+t,PC,S,{sh:1});if(s.includes('b'))box(W,F,u0,u1,y,y+hh,v1-t,v1,PC,S,{sh:1});
    if(s.includes('l'))box(W,F,u0,u0+t,y,y+hh,v0+t,v1-t,PC,S,{sh:1});if(s.includes('r'))box(W,F,u1-t,u1,y,y+hh,v0+t,v1-t,PC,S,{sh:1})};
  const door=(u,vf,yb,dir=-1,wd=2.1,ht=3.5,arch=h.arch)=>{const o=dir<0?-.07:.07;fq(G.det,F,u-wd/2,u+wd/2,yb,yb+ht,vf+o,dir,DARK);
    if(arch)farch(G.det,F,u,wd/2,yb+ht,vf+o,dir,DARK);else box(G.det,F,u-wd/2-.45,u+wd/2+.45,yb+ht,yb+ht+.42,dir<0?vf-.3:vf,dir<0?vf:vf+.3,WOODC,4)};
  const win=(u,vf,y,dir=-1)=>{const lit=hr()<.45,o=dir<0?-.07:.07;fq(lit?G.glow:G.det,F,u-.38,u+.38,y,y+.95,vf+o,dir,DARK);box(G.det,F,u-.55,u+.55,y-.18,y,dir<0?vf-.25:vf,dir<0?vf:vf+.25,PC,4)};
  const beams=(u0,u1,vf,y)=>{for(let u=u0+1.1;u<u1-.6;u+=2.4)box(G.det,F,u-.17,u+.17,y-.34,y,vf-.6,vf,WOODC,4,{nb:1})};
  const shop=(u,vf)=>{const ht=3.3;fq(G.det,F,u-2.1,u+2.1,gF,gF+ht,vf-.07,-1,DARK);box(G.det,F,u-2.4,u+2.4,gF+ht,gF+ht+.4,vf-.3,vf,WOODC,4);
    const A=CC(AWN[hr()*AWN.length|0]),a0=Wp(F,u-2.7,vf),a1=Wp(F,u+2.7,vf),b0=Wp(F,u-2.7,vf-2.7),b1=Wp(F,u+2.7,vf-2.7),yt=gF+ht+.8,yb2=gF+ht-.1;
    G.det.quad([[a0[0],yt,a0[1]],[a1[0],yt,a1[1]],[b1[0],yb2,b1[1]],[b0[0],yb2,b0[1]]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],A);
    G.det.quad([[a0[0],yt-.05,a0[1]],[b0[0],yb2-.05,b0[1]],[b1[0],yb2-.05,b1[1]],[a1[0],yt-.05,a1[1]]],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],mix(A,[0,0,0],.3));
    for(const s of[-1,1]){const p=Wp(F,u+s*2.55,vf-2.55);cyl(G.det,p[0],gF,p[1],.09,yb2-gF,WOODC,4,false)}
    box(G.det,F,u-2,u+2,gF,gF+1.05,vf-1.5,vf-.5,WOODC,4);
    for(let k=0;k<4;k++){const p=Wp(F,u-1.5+k,vf-1);const gc=CC(GOODS[hr()*GOODS.length|0]);if(hr()<.5)cyl(G.goods,p[0],gF+1.05,p[1],.42,.42,gc,6,true,.08);else box(G.goods,F,u-1.5+k-.38,u-1.5+k+.38,gF+1.05,gF+1.4,vf-1.35,vf-.65,gc,4)}
    for(let k=0;k<2;k++){const p=Wp(F,u+(k?1.6:-1.6)+(hr()-.5),vf-2.1);cyl(G.goods,p[0],gF,p[1],.32,.9,CC(hr()<.5?'#a5603a':'#c9a86a'),6,true,.24)}};
  const roofStuff=(u0,u1,v0,v1,y)=>{if(u1-u0<4||v1-v0<4)return;const k=hr();
    if(k<.25){const a=u0+.8,b=Math.min(u1-.8,a+4.5),c=v0+.8,e=Math.min(v1-.8,c+3.5);for(const [pu,pv] of[[a,c],[b,c],[a,e],[b,e]]){const p=Wp(F,pu,pv);cyl(G.det,p[0],y,p[1],.1,2.6,WOODC,4,false)}
      box(G.det,F,a-.3,b+.3,y+2.6,y+2.75,c-.3,e+.3,CC('#c4ac74'),4,{sh:.7})}
    else if(k<.55){for(let j=0;j<2+(hr()*3|0);j++){const p=Wp(F,u0+1+hr()*(u1-u0-2),v0+1+hr()*(v1-v0-2));cyl(G.det,p[0],y,p[1],.34,.85,CC('#a5603a'),6,true,.2)}}
    else if(k<.72){box(G.det,F,u0+1,u0+3.2,y,y+.12,v0+1,v0+4,CC(AWN[hr()*AWN.length|0]),4)}};
  if(!h.court){const vf=h.yard?-d2+2.4:-d2;
    box(W,F,-w2,w2,y0,h.top,vf,d2,C,S,{nt:1});slab(-w2,w2,vf,d2,h.top);par(-w2,w2,vf,d2,h.top+.22,'fblr');
    if(h.shop)shop(h.so,vf);door(h.du,vf,gF);
    if(h.st===2){for(let u=-w2+2.2;u<w2-1.5;u+=4.6)if(Math.abs(u-h.du)>1.8&&(!h.shop||Math.abs(u-h.so)>2.8))win(u,vf,gF+h.SH+1.7)}else if(hr()<.7){const u=h.du>0?h.du-2.8:h.du+2.8;if(!h.shop)win(u,vf,gF+3.6)}
    if(hr()<.65)beams(-w2,w2,vf,h.top-.35);
    if(h.aliyah){const a0=-w2+.4+hr()*w2*.5,a1=Math.min(w2-.4,a0+h.w*(.38+hr()*.2)),v0=d2-(4+hr()*2),v1=d2-.3,yb=h.top+.22;
      box(W,F,a0,a1,yb,yb+5,v0,v1,C,S,{nt:1});slab(a0,a1,v0,v1,yb+5);door((a0+a1)/2,v0,yb,-1,1.6,3,false);roofStuff(-w2+.6,w2-.6,vf+.6,v0-.6,yb)}
    else roofStuff(-w2+.6,w2-.6,vf+.6,d2-.6,h.top+.22);
    if(h.yard){const g2=Math.max(h.gmin,gF);box(W,F,-w2,h.du-1.3,y0,g2+2.3,-d2,-d2+.5,PC,S);box(W,F,h.du+1.3,w2,y0,g2+2.3,-d2,-d2+.5,PC,S);
      const n=Math.ceil((h.top-g2)/.62),run=.72;if(n*run<h.w-4){const s0=h.du>0?-w2+.8:w2-.8-n*run;for(let k=0;k<n;k++){const u=s0+(h.du>0?k*run:(n-1-k)*run);box(W,F,u,u+run,y0,g2+(k+1)*.62,vf-1.6,vf,PC,S)}}}}
  else{const t=h.t,ci=[-w2+t,w2-t,-d2+t,d2-t],gC=h.gC;
    box(W,F,-w2,w2,y0,h.tF,-d2,-d2+t,C,S,{nt:1});slab(-w2,w2,-d2,-d2+t,h.tF);par(-w2,w2,-d2,-d2+t,h.tF+.22,'f');
    box(W,F,-w2,w2,y0,h.tB,d2-t,d2,C,S,{nt:1});slab(-w2,w2,d2-t,d2,h.tB);par(-w2,w2,d2-t,d2,h.tB+.22,'b');
    if(!h.noL){box(W,F,-w2,-w2+t,y0,h.tL,ci[2],ci[3],C,S,{nt:1});slab(-w2,-w2+t,ci[2],ci[3],h.tL);par(-w2,-w2+t,ci[2],ci[3],h.tL+.22,'l')}else box(W,F,-w2,-w2+.7,y0,gC+3.2,ci[2],ci[3],PC,S);
    if(!h.noR){box(W,F,w2-t,w2,y0,h.tR,ci[2],ci[3],C,S,{nt:1});slab(w2-t,w2,ci[2],ci[3],h.tR);par(w2-t,w2,ci[2],ci[3],h.tR+.22,'r')}else box(W,F,w2-.7,w2,y0,gC+3.2,ci[2],ci[3],PC,S);
    box(G.det,F,ci[0],ci[1],gC-1,gC,ci[2],ci[3],tint(CC('#d9cfb9'),.06,hr),4,{nf:1,nb:1,nl:1,nr:1});
    const gu=Math.max(-w2+t*.5+1.5,Math.min(w2-t*.5-1.5,h.du*.6));door(gu,-d2,gF,-1,2.4,3.8);door(gu,-d2+t,gC,1,2.2,3.4,false);
    if(h.shop)shop(h.so,-d2);
    if(h.tF-h.gmax>h.SH+1)for(let u=-w2+2.4;u<w2-1.5;u+=4.8)if(Math.abs(u-gu)>2&&(!h.shop||Math.abs(u-h.so)>2.8))win(u,-d2,gF+h.SH+1.7);
    for(let u=ci[0]+1.6;u<ci[1]-1;u+=4.2)win(u,d2-t,gC+(h.tB-h.gmax>h.SH+1?h.SH+1.6:1.4),1);
    if(hr()<.6)beams(-w2,w2,-d2,h.tF-.35);
    {const p=Wp(F,ci[0]+1.6,ci[3]-1.6);cyl(G.det,p[0],gC,p[1],.8,.55,CC('#cfc5b0'),8,false);cyl(G.det,p[0],gC+.5,p[1],.58,.06,DARK,8)}
    if(hr()<.7){const p=Wp(F,ci[1]-1.4,ci[2]+1.5);cyl(G.det,p[0],gC,p[1],.85,1,CC('#a0603a'),8,true,.55)}
    for(let j=0;j<2+(hr()*3|0);j++){const p=Wp(F,ci[0]+1+hr()*(ci[1]-ci[0]-2),ci[3]-.7);cyl(G.det,p[0],gC,p[1],.33,.9,CC('#a5603a'),6,true,.2)}
    if(!h.noL){const n=Math.ceil((h.tL-gC)/.62),run=.72;if(n*run<ci[3]-ci[2]-2.5)for(let k=0;k<n;k++){const v=ci[3]-1-(k+1)*run;box(W,F,ci[0],ci[0]+1.5,gC-.5,gC+(k+1)*.62,v,v+run,PC,S)}}
    if(h.peri){const CO=CC('#eee8dc'),ph=h.SH-.4,o=1.7,q=[ci[0]+o,ci[1]-o,ci[2]+o,ci[3]-o];
      for(let u=q[0];u<=q[1]+.01;u+=(q[1]-q[0])/Math.max(1,Math.round((q[1]-q[0])/3.6)))for(const v of[q[2],q[3]]){const p=Wp(F,u,v);cyl(G.det,p[0],gC,p[1],.34,ph,CO,8,false)}
      for(let v=q[2]+(q[3]-q[2])/Math.max(1,Math.round((q[3]-q[2])/3.6));v<q[3]-.1;v+=(q[3]-q[2])/Math.max(1,Math.round((q[3]-q[2])/3.6)))for(const u of[q[0],q[1]]){const p=Wp(F,u,v);cyl(G.det,p[0],gC,p[1],.34,ph,CO,8,false)}
      box(G.roof,F,ci[0],ci[1],gC+ph,gC+ph+.6,ci[2],q[2]+.5,RC,SC.roof);box(G.roof,F,ci[0],ci[1],gC+ph,gC+ph+.6,q[3]-.5,ci[3],RC,SC.roof);
      box(G.roof,F,ci[0],q[0]+.5,gC+ph,gC+ph+.6,q[2]+.5,q[3]-.5,RC,SC.roof);box(G.roof,F,q[1]-.5,ci[1],gC+ph,gC+ph+.6,q[2]+.5,q[3]-.5,RC,SC.roof)}
    roofStuff(-w2+.6,w2-.6,d2-t+.5,d2-.6,h.tB+.22)}}

/* ----- level of detail by chunks ----- */
const CH=120;
for(const h of houses){const k=Math.floor(h.x/CH)+','+Math.floor(h.z/CH);let c=CITY.chunks.get(k);if(!c)CITY.chunks.set(k,c={hs:[],cx:(Math.floor(h.x/CH)+.5)*CH,cz:(Math.floor(h.z/CH)+.5)*CH,near:null});c.hs.push(h)}
for(const c of CITY.chunks.values()){const gb=new GB();for(const h of c.hs)farHouse(gb,h);c.far=mesh(gb,MAT.far,true)}
function buildNear(c){const G={rub:new GB(),ash:new GB(),roof:new GB(),det:new GB(),glow:new GB(),goods:new GB()};for(const h of c.hs)nearHouse(G,h);
  const grp=new THREE.Group();mesh(G.rub,MAT.rub,true,grp);mesh(G.ash,MAT.ash,true,grp);mesh(G.roof,MAT.roof,true,grp);mesh(G.det,MAT.det,false,grp);mesh(G.glow,MAT.glow,false,grp);
  const gm=mesh(G.goods,MAT.det,false,grp);if(gm)gm.userData.goods=true;scene.add(grp);c.near=grp}
function dropNear(c){if(!c.near)return;c.near.traverse(o=>{if(o.geometry)o.geometry.dispose()});scene.remove(c.near);c.near=null}
let lodT=0;
CITY.lod=(cam,t,night)=>{if(t-lodT<.2)return;lodT=t;const camH=Math.max(0,cam.y-TY(cam.x,cam.z));let best=null,bd=1e9;
  for(const c of CITY.chunks.values()){const e=Math.hypot(c.cx-cam.x,c.cz-cam.z,camH*1.6);c.e=e;
    if(e<200&&!c.near&&e<bd){bd=e;best=c}if(c.near&&e>340)dropNear(c);
    const showNear=!!c.near&&e<250;c.far.visible=!showNear;if(c.near){c.near.visible=showNear;c.near.children.forEach(m=>{if(m.userData.goods)m.visible=!night})}}
  if(best){buildNear(best);best.near.visible=true;best.far.visible=false}};
CITY.buildAllNear=()=>{for(const c of CITY.chunks.values())if(!c.near)buildNear(c)};

export {AWN,DARK,GOODS,RCOL,TREES,WOODC,houses};
