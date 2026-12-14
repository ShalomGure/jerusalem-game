// Palaces, bridges, arches, shops, pools, synagogue, tombs, gardens.
import {CC,CITY,P_CITY,SC,TY,WF,Wp,box,cyl,farch,fq,inPoly,mix,plDist,r} from './core.js';
import {streetY} from './streets.js';
import {AWN,DARK,GOODS,RCOL,TREES,WOODC} from './houses.js';
import {BRZ,GRN,MARB,SOL,WALLC,WG,column,drape,gMax,gMin,hbPush,merlons,rot,slab,stoa,tower} from './walls.js';

/* ----- Herod's palace (War 5.4.4): walled round 30 cubits, two great wings, gardens, canals, bronze statues, dovecotes ----- */
const PAL={X0:-1062,X1:-905,Z0:-62,Z1:230};
{const {X0,X1,Z0,Z1}=PAL,TH=4;
 const blk=(x0,x1,z0,z1,hh,C=WALLC,mat='ash')=>{const g0=gMin(WF,x0,x1,z0,z1),g1=gMax(WF,x0,x1,z0,z1);box(WG[mat],{...WF,ou:r()*5},x0,x1,g0-6,g1+hh,z0,z1,C,SC[mat],{top:mix(C,RCOL,.45)});hbPush((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,1,0,-1e9,g1+hh+2);return g1+hh};
 const pw=(x0,x1,z0,z1)=>{const t=blk(x0,x1,z0,z1,30);const al=x1-x0>z1-z0,F=al?{x:(x0+x1)/2,z:(z0+z1)/2,dx:1,dz:0}:{x:(x0+x1)/2,z:(z0+z1)/2,dx:0,dz:1},L=al?x1-x0:z1-z0;
   merlons(WG.ash,F,-L/2,L/2,-2,-1.2,t,WALLC);merlons(WG.ash,F,-L/2,L/2,1.2,2,t,WALLC)};
 pw(X0,X1,Z0,Z0+TH);pw(X0,X1,Z1-TH,Z1);pw(X0,X0+TH,Z0+TH,Z1-TH);pw(X1-TH,X1,Z0+TH,103);pw(X1-TH,X1,117,Z1-TH);
 tower(X1-3,96,0,1,11,36);tower(X1-3,124,0,1,11,36);{const g=TY(X1-2,110);box(WG.ash,{...WF},X1-TH,X1,g+16,g+31,103,117,WALLC,SC.ash)}
 // the two wings, named by Josephus after Caesar and Agrippa
 const wing=(z0,z1,face)=>{const t=blk(-1048,-920,z0,z1,26,MARB);const F={x:0,z:0,dx:1,dz:0},vf=face<0?z0:z1;
   for(let x=-1044;x<-924;x+=6){const g=TY(x,vf);fq(r()<.4?WG.glow:WG.det,F,x,x+1.4,g+15,g+18.5,vf+(face<0?-.07:.07),face,DARK)}
   stoa(F,-1046,-922,face<0?z0-7:z1+7,face<0?z0:z1,13,MARB,.6,5.2);for(let k=0;k<2;k++)merlons(WG.ash,F,-1048,-920,k?z1-.8:z0,k?z1:z0+.8,t,MARB,4,2.2,1.4)};
 wing(-50,8,1);wing(164,220,-1);
 // gardens: lawns, gravel walks, canals and a round pond
 drape(WG.lawn,-1050,-918,16,156,.18,GRN,8,6,.12);drape(WG.det,-1050,-918,84,92,.26,CC('#d8c9a8'));drape(WG.det,-988,-980,16,156,.27,CC('#d8c9a8'));
 for(const zc of[52,128]){for(let x=-1040;x<-932;x+=9){const y=Math.max(TY(x,zc),TY(x+9,zc))+.35;box(WG.det,WF,x,x+9,y-1,y+.25,zc-2.6,zc-1.8,CC('#e7dfcc'),4,{nl:1,nr:1});box(WG.det,WF,x,x+9,y-1,y+.25,zc+1.8,zc+2.6,CC('#e7dfcc'),4,{nl:1,nr:1});slab(WG.water,WF,x,x+9,zc-1.8,zc+1.8,y+.05,[255,255,255],8)}}
 {const y=TY(-984,88)+.4;cyl(WG.det,-984,y-1,88,9,1.2,CC('#e7dfcc'),16,false);cyl(WG.water,-984,y-.9,88,8.3,1,[255,255,255],16,true)}
 for(const [x,z] of[[-1030,70],[-1000,70],[-968,70],[-938,70],[-1030,108],[-938,108]]){const g=TY(x,z);box(WG.det,{x,z,dx:1,dz:0},-1,1,g-.5,g+1.6,-1,1,MARB,4);cyl(WG.det,x,g+1.6,z,.45,2.1,BRZ,7,false,.32);cyl(WG.det,x,g+3.7,z,.26,.5,BRZ,7,true,.2);hbPush(x,z,2,2,1,0,-1e9,g+4)}
 for(const [x,z] of[[-1045,30],[-1045,145],[-923,30],[-923,145]]){const F={x,z,dx:1,dz:0},g=TY(x,z);box(WG.ash,F,-2.5,2.5,g-1,g+11,-2.5,2.5,WALLC,SC.ash,{top:RCOL});
   for(let k=0;k<4;k++){const Fk=rot(F,k);for(let y=g+5;y<g+10;y+=1.6)for(let u=-1.6;u<1.8;u+=1.1)fq(WG.det,Fk,u-.25,u+.25,y,y+.5,-2.57,-1,DARK)}hbPush(x,z,5,5,1,0,-1e9,g+12)}
 for(let i=0;i<14;i++){const x=-1040+r()*112,z=20+r()*134;if(Math.abs(z-52)<5||Math.abs(z-128)<5||Math.abs(z-88)<5||Math.abs(x+984)<12)continue;(r()<.55?TREES.palm:TREES.cypress).push({x,z,y:TY(x,z),s:.85+r()*.4})}
 for(const z of[24,40,136,150])for(let x=-1040;x<-925;x+=14)TREES.cypress.push({x:x+r()*3,z,y:TY(x,z),s:.8+r()*.3})}

/* ----- the Hasmonean palace above the Xystus, the Xystus and the council house (War 2.16.3, 5.4.2) ----- */
{const g=gMax(WF,-618,-562,54,98);box(WG.ash,{...WF,ou:3},-618,-562,gMin(WF,-618,-562,54,98)-6,g+24,54,98,CC('#e4d9c2'),SC.ash,{top:RCOL});hbPush(-590,76,56,44,1,0,-1e9,g+26,'h');
 box(WG.ash,{...WF,ou:1},-574,-560,g,g+40,60,76,CC('#e4d9c2'),SC.ash,{top:RCOL});hbPush(-567,68,14,16,1,0,-1e9,g+42,'h');
 for(let k=0;k<4;k++){const Fk=rot({x:-567,z:68,dx:1,dz:0},k);merlons(WG.ash,Fk,-7,7,-8,-7.2,g+40,CC('#e4d9c2'));fq(WG.glow,Fk,-1.5,1.5,g+33,g+37,-8.07,-1,DARK)}
 const F={x:0,z:0,dx:1,dz:0};for(let x=-614;x<-566;x+=5.5){fq(r()<.4?WG.glow:WG.det,F,x,x+1.3,g+14,g+17.5,53.93,-1,DARK);fq(WG.det,F,x,x+1.3,g+6,g+9,53.93,-1,DARK)}
 // Xystus: an open paved place with porticoes
 drape(WG.pave,-650,-566,-38,30,.3,CC('#e9e1cf'),SC.pave,6);
 stoa({x:0,z:0,dx:1,dz:0},-648,-568,-30,-38,11);stoa({x:0,z:0,dx:0,dz:1},-28,26,644,650,11);
 // council house (bouleuterion)
 {const g2=gMax(WF,-556,-530,24,50);box(WG.ash,{...WF,ou:2},-556,-530,gMin(WF,-556,-530,24,50)-5,g2+16,24,50,MARB,SC.ash,{top:RCOL});hbPush(-543,37,26,26,1,0,-1e9,g2+18,'h');
  for(let x=-553;x<=-533;x+=6.6)column(WG.det,x,TY(x,20)-.3,20,14,.6,MARB);box(WG.roof,WF,-557,-529,g2+13.5,g2+14.6,17,24,RCOL,SC.roof);fq(WG.det,WF,-545,-541,g2-.2,g2+6,23.93,-1,DARK)}
 drape(WG.pave,-544,-520,-15,15,.3,CC('#e9e1cf'),SC.pave,6)}

/* ----- the bridge from the Xystus to the Temple (Wilson's Arch), War 6.8.1 ----- */
const BR={xE:-250,xW:-524,HW:8};BR.yW=TY(-528,0)+.3;BR.y=x=>(BR.yW)*(x-BR.xE)/(BR.xW-BR.xE);
{const {xE,xW,HW}=BR,dY=BR.y,PC=CC('#d9ceb6');
 for(let x=xE;x>xW+.01;x-=4){const x2=Math.max(xW,x-4);SOL.quad([[x,dY(x),-HW],[x2,dY(x2),-HW],[x2,dY(x2),HW],[x,dY(x),HW]],[0,1,0],[[x/SC.pave,-HW/SC.pave],[x2/SC.pave,-HW/SC.pave],[x2/SC.pave,HW/SC.pave],[x/SC.pave,HW/SC.pave]],CC('#e6dccb'));
   const xm=(x+x2)/2,ym=Math.min(dY(x),dY(x2));for(const sd of[-1,1]){box(WG.ash,{x:xm,z:sd*(HW-.4),dx:1,dz:0},-2.05,2.05,ym-.6,ym+1.7,-.4,.4,PC,SC.ash,{sh:1});hbPush(xm,sd*(HW-.4),4,.8,1,0,ym-4,ym+1.8)}}
 const piers=[-250,-289,-328,-367,-406,-445,-484,-524];
 for(let i=0;i<piers.length-1;i++){const xb=piers[i]-(i?3.5:0),xa=piers[i+1]+(i<piers.length-2?3.5:0),xc=(xa+xb)/2,R=(xb-xa)/2,yc=dY(xc)-3,ys=yc-R,N=12;
   for(let k=0;k<N;k++){const a0=Math.PI*k/N,a1=Math.PI*(k+1)/N,p0=[xc+R*Math.cos(a0),ys+R*Math.sin(a0)],p1=[xc+R*Math.cos(a1),ys+R*Math.sin(a1)],t0=dY(p0[0])-.02,t1=dY(p1[0])-.02;
     for(const sd of[-1,1])WG.ash.quad([[p0[0],p0[1],sd*HW],[p1[0],p1[1],sd*HW],[p1[0],t1,sd*HW],[p0[0],t0,sd*HW]],[0,0,sd],[[p0[0]/SC.ash,p0[1]/SC.ash],[p1[0]/SC.ash,p1[1]/SC.ash],[p1[0]/SC.ash,t1/SC.ash],[p0[0]/SC.ash,t0/SC.ash]],PC);
     const am=(a0+a1)/2;WG.ash.quad([[p0[0],p0[1],-HW],[p1[0],p1[1],-HW],[p1[0],p1[1],HW],[p0[0],p0[1],HW]],[-Math.cos(am),-Math.sin(am),0],[[0,a0],[0,a1],[2,a1],[2,a0]],mix(PC,[90,80,70],.2))}
   if(i<piers.length-2){const p=piers[i+1],g=gMin(WF,p-3.5,p+3.5,-HW,HW);box(WG.ash,{...WF,ou:p/7},p-3.5,p+3.5,g-6,dY(p)-.02,-HW,HW,PC,SC.ash,{nt:1});hbPush(p,0,7,HW*2,1,0,-1e9,dY(p)-4.5)}}
 // the first wall runs on along the bridge to the Temple's western portico (War 5.4.2)
}

/* ----- Robinson's Arch: a great stair from the Tyropoeon street up to the Royal Stoa ----- */
const RB={x0:-300,x1:-288,zA:214,zB:230};
{const {x0,x1,zA,zB}=RB,PC=CC('#d9ceb6');
 SOL.quad([[x0,0,zA],[-250,0,zA],[-250,0,zB],[x0,0,zB]],[0,1,0],[[0,0],[4,0],[4,1.3],[0,1.3]],CC('#e6dccb'));
 {const g=gMin(WF,x0,x1,zA,zB);box(WG.ash,{...WF,ou:3},x0,x1,g-6,-.02,zA,zB,PC,SC.ash,{nt:1});hbPush((x0+x1)/2,(zA+zB)/2,x1-x0,zB-zA,1,0,-1e9,-4)}
 {const xa=x1,xb=-250,xc=(xa+xb)/2,R=(xb-xa)/2,ys=-2.5-R,N=12;
  for(let k=0;k<N;k++){const a0=Math.PI*k/N,a1=Math.PI*(k+1)/N,p0=[xc+R*Math.cos(a0),ys+R*Math.sin(a0)],p1=[xc+R*Math.cos(a1),ys+R*Math.sin(a1)];
    for(const zz of[zA,zB])WG.ash.quad([[p0[0],p0[1],zz],[p1[0],p1[1],zz],[p1[0],-.02,zz],[p0[0],-.02,zz]],[0,0,zz===zA?-1:1],[[p0[0]/SC.ash,p0[1]/SC.ash],[p1[0]/SC.ash,p1[1]/SC.ash],[p1[0]/SC.ash,0],[p0[0]/SC.ash,0]],PC);
    const am=(a0+a1)/2;WG.ash.quad([[p0[0],p0[1],zA],[p1[0],p1[1],zA],[p1[0],p1[1],zB],[p0[0],p0[1],zB]],[-Math.cos(am),-Math.sin(am),0],[[0,a0],[0,a1],[2,a1],[2,a0]],mix(PC,[90,80,70],.2))}}
 for(const [xa,xb,za,zb] of[[x0,-250,zA,zA+.8],[x1,-250,zB-.8,zB],[x0,x0+.8,zA+.8,zB]]){box(WG.ash,WF,xa,xb,-.6,1.5,za,zb,PC,SC.ash,{sh:1})}
 hbPush(-275,zA+.4,50,.8,1,0,-6,1.8);hbPush(-269,zB-.4,38,.8,1,0,-6,1.8);hbPush(x0+.4,(zA+zB)/2,.8,16,1,0,-6,1.8);
 // the stair, on rising vaults, seven steps and a landing at a time
 let y=0,z=zB,k=0;const FX={x:0,z:0,dx:0,dz:1};
 while(z<zB+150){const ny=y-(k%8===7?0:.76),zz=z+(k%8===7?1.3:1);const g=Math.max(TY(-294,zz),streetY(-294,zz));if(ny<=g+.2)break;
   SOL.quad([[x0,ny,z],[x1,ny,z],[x1,ny,zz],[x0,ny,zz]],[0,1,0],[[0,z/6],[2,z/6],[2,zz/6],[0,zz/6]],CC('#e6dccb'));
   if(ny<y)SOL.quad([[x0,ny,z],[x1,ny,z],[x1,y,z],[x0,y,z]],[0,0,1],[[0,0],[2,0],[2,.12],[0,.12]],CC('#cfc3aa'));
   const gb=Math.min(TY(x0,z),TY(x1,zz))-5;box(WG.ash,{...WF,ou:z/7},x0,x1,gb,ny-.02,z,zz,PC,SC.ash,{nt:1,nf:1,nb:1});
   box(WG.ash,WF,x0,x0+.7,ny,ny+1.3,z,zz,PC,SC.ash,{sh:1});box(WG.ash,WF,x1-.7,x1,ny,ny+1.3,z,zz,PC,SC.ash,{sh:1});
   if(k%8===4&&ny-g>7){fq(WG.det,FX,z-1,z+2,g+.1,g+3.6,-x1-.07,-1,DARK);farch(WG.det,FX,z+.5,1.5,g+3.6,-x1-.07,-1,DARK)}
   y=ny;z=zz;k++}
 RB.zEnd=z;RB.yEnd=y;
 {const L=z-zB;hbPush(x0+.35,zB+L/2,.7,L,1,0,-1e9,1e9);hbPush(x1-.35,zB+L/2,.7,L,1,0,-1e9,1e9)}}

/* ----- shops along the Herodian street at the foot of the Temple Mount ----- */
{const PC=CC('#e0d5be');for(const [za,zb] of[[30,198],[-232,-22]]){for(let z=za;z<zb-6;z+=7){const zc=z+3.5,gy=Math.max(TY(-260,zc),streetY(-263,zc));if(gy<-900)continue;
   const F={x:-253,z:zc,dx:0,dz:-1,ou:z/7};box(WG.ash,F,-3.5,3.5,gy-3,gy+6.5,-3,3,PC,SC.ash,{top:RCOL});
   fq(WG.det,F,-1.9,1.9,gy,gy+3.4,-3,-1,DARK);farch(WG.det,F,0,1.9,gy+3.4,-3.07,-1,DARK);
   const A=CC(AWN[r()*AWN.length|0]),a0=Wp(F,-3,-3),a1=Wp(F,3,-3),b0=Wp(F,-3,-5.6),b1=Wp(F,3,-5.6);
   WG.det.quad([[a0[0],gy+5.6,a0[1]],[a1[0],gy+5.6,a1[1]],[b1[0],gy+4.6,b1[1]],[b0[0],gy+4.6,b0[1]]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],A);
   WG.det.quad([[a0[0],gy+5.55,a0[1]],[b0[0],gy+4.55,b0[1]],[b1[0],gy+4.55,b1[1]],[a1[0],gy+5.55,a1[1]]],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],mix(A,[0,0,0],.3));
   box(WG.det,F,-2.2,2.2,gy,gy+1.05,-4.6,-3.4,WOODC,4);for(let i=0;i<4;i++){const p=Wp(F,-1.6+i*1.05,-4);const gc=CC(GOODS[r()*GOODS.length|0]);cyl(WG.det,p[0],gy+1.05,p[1],.42,.42,gc,6,true,.08)}
   if(r()<.55){const p=Wp(F,r()<.5?-2.8:2.8,-4.2);CITY.vendors.push({x:p[0],z:p[1],y:gy,ry:Math.atan2(-1,0)+(r()-.5)*.6,w:r()<.3})}
   hbPush(-253,zc,6,7,1,0,-1e9,gy+7,'h')}}}

/* ----- the pool of Bethesda, with five porticoes (John 5:2), by the Sheep Gate ----- */
const BET={x0:-20,x1:70,zN:-480,zM0:-425,zM1:-415,zS:-350};
{const {x0,x1,zN,zM0,zM1,zS}=BET;let mx=-1e9;for(let x=x0;x<=x1;x+=10)for(let z=zN;z<=zS;z+=10)mx=Math.max(mx,TY(x,z));const yw=mx+.3;BET.y=yw;
 for(const [za,zb] of[[zN,zM0],[zM1,zS]]){slab(WG.water,WF,x0,x1,za,zb,yw,[255,255,255],10);
   for(const [a,b,c,d] of[[x0-1.5,x1+1.5,za-1.5,za],[x0-1.5,x1+1.5,zb,zb+1.5],[x0-1.5,x0,za,zb],[x1,x1+1.5,za,zb]])box(WG.ash,{...WF},a,b,gMin(WF,a,b,c,d)-2,yw+.55,c,d,CC('#e4dac6'),SC.ash);
   hbPush((x0+x1)/2,(za+zb)/2,x1-x0,zb-za,1,0,-1e9,yw+3)}
 box(WG.ash,WF,x0,x1,gMin(WF,x0,x1,zM0,zM1)-2,yw+.55,zM0,zM1,CC('#e4dac6'),SC.ash);
 const S=(F,u0,u1,vc,vb)=>stoa(F,u0,u1,vc,vb,8.5,CC('#efe9dc'),.5,5);
 S({x:0,z:0,dx:1,dz:0},x0-6,x1+6,zN-2,zN-8);S({x:0,z:0,dx:1,dz:0},x0-6,x1+6,zS+2,zS+8);S({x:0,z:0,dx:1,dz:0},x0,x1,(zM0+zM1)/2,(zM0+zM1)/2-.01);
 S({x:0,z:0,dx:0,dz:1},zN-6,zS+6,-(x0-2),-(x0-8));S({x:0,z:0,dx:0,dz:1},zN-6,zS+6,-(x1+2),-(x1+8));
 for(const [x,z] of[[x0-12,zN-10],[x1+12,zN-12],[x0-12,zS+12],[x1+13,zS+10],[x1+14,(zM0+zM1)/2]])TREES.palm.push({x,z,y:TY(x,z),s:.9+r()*.3})}

/* ----- the synagogue of Theodotos son of Vettenos (inscription found in the City of David) ----- */
{const F={x:58,z:553,dx:0,dz:1,ou:1},g0=gMin(F,-13,13,-16,16),g1=gMax(F,-13,13,-16,16);
 box(WG.ash,F,-13,13,g0-5,g1+13,-16,16,CC('#e2d7bf'),SC.ash,{top:RCOL});hbPush(58,553,32,26,1,0,-1e9,g1+15,'h');
 const Fe={x:58,z:553,dx:0,dz:-1};fq(WG.det,Fe,-1.6,1.6,g1-1.8,g1+3.2,-16,-1,DARK);farch(WG.det,Fe,0,1.6,g1+3.2,-16.07,-1,DARK);
 for(const u of[-8,-4,4,8])fq(WG.det,Fe,u-.4,u+.4,g1+7,g1+9.5,-16,-1,DARK);
 for(let k=0;k<4;k++)merlons(WG.ash,rot(F,k),-13,13,-16,-15.3,g1+13,CC('#e2d7bf'),4,2,1);
 const g2=gMax(WF,44,64,567,582);box(WG.rub,{...WF,ou:2},44,64,gMin(WF,44,64,567,582)-4,g2+8,567,582,CC('#d3c4a4'),SC.rub,{top:RCOL});hbPush(54,574.5,20,15,1,0,-1e9,g2+10,'h');
 {const g=TY(76,578);cyl(WG.det,76,g,578,1.6,.6,CC('#cfc5b0'),10,false);cyl(WG.det,76,g+.55,578,1.2,.06,DARK,10)}}

/* ----- tombs in the Kidron valley (the pillar called Absalom's, the tomb called Zechariah's) ----- */
{const tomb=(x,z,s,cap)=>{const F={x,z,dx:1,dz:0},h=s/2,g0=gMin(F,-h,h,-h,h),g1=gMax(F,-h,h,-h,h),C=CC('#d6c7a4');
   box(WG.ash,F,-h,h,g0-4,g1+s,-h,h,C,SC.ash,{top:C});for(let k=0;k<4;k++){const Fk=rot(F,k);for(const u of[-h*.55,-h*.18,h*.18,h*.55])fq(WG.det,Fk,u-.18,u+.18,g1+.8,g1+s-1.6,-h-.07,-1,mix(C,[60,50,40],.45))}
   box(WG.ash,F,-h-.5,h+.5,g1+s,g1+s+1.4,-h-.5,h+.5,C,SC.ash,{top:C});
   if(cap==='cone'){box(WG.ash,F,-h+1,h-1,g1+s+1.4,g1+s+4.5,-h+1,h-1,C,SC.ash);cyl(WG.det,x,g1+s+4.5,z,h*.7,3,C,12,false,h*.62);cyl(WG.det,x,g1+s+7.5,z,h*.62,9,C,12,true,.25);hbPush(x,z,s,s,1,0,-1e9,g1+s+18,'h')}
   else{const p=g1+s+1.4,a=h+.5,t=p+s*.8;for(const [A,B2,N] of[[[-a,-a],[a,-a],[0,-.6]],[[a,-a],[a,a],[.6,0]],[[a,a],[-a,a],[0,.6]],[[-a,a],[-a,-a],[-.6,0]]])WG.det.tri([x+A[0],p,z+A[1]],[x+B2[0],p,z+B2[1]],[x,t,z],[N[0],.8,N[1]],C);hbPush(x,z,s,s,1,0,-1e9,t,'h')}};
 tomb(368,-28,14,'cone');tomb(374,24,11,'pyr')}

/* ----- vegetable plots in the new quarter, left open on the line where the Romans broke in (War 5.7.2) ----- */
drape(WG.lawn,-470,-360,-860,-660,.2,CC('#8b8f55'),8,10,.25);for(let i=0;i<40;i++){const x=-470+r()*110,z=-860+r()*200;if(Math.abs(x+415)>50)TREES.olive.push({x,z,y:TY(x,z),s:.7+r()*.4})}

/* ----- orchards and gardens outside the walls ----- */
for(let i=0;i<2600&&TREES.olive.length<900;i++){const x=-1300+r()*1560,z=-1150+r()*2250;if(inPoly(x,z,P_CITY)||x>250&&z>-300&&z<300)continue;
  let d=1e9;for(const wl of CITY.wallLines)d=Math.min(d,plDist(x,z,wl));if(d<22||d>260)continue;if(Math.abs(z+950)<40&&x>-1000&&x<330)continue;if(x>-480&&x<-330&&z<-940)continue;
  const k=r();(k<.72?TREES.olive:k<.86?TREES.fig:TREES.cypress).push({x,z,y:TY(x,z),s:.8+r()*.5})}

export {BR,RB};
