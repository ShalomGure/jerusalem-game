// City streets, steps, curbs and retaining edges.
import {CC,CITY,GB,MAT,P_CITY,SC,TY,inEx,inPoly,mesh,mix,plDist,r,tint} from './core.js';

/* ----- streets (main = paved Herodian streets, street = paved lanes, alley = beaten earth) ----- */
const ST=[
 {n:'הרחוב ההרודיאני',w:12,k:'main',mk:1,curb:1,pts:[[-268,-246],[-268,-130],[-268,0],[-268,130],[-268,252],[-272,320],[-286,378]]},
 {n:'הרחוב המדורג',w:14,k:'main',mk:1,curb:1,pts:[[-286,563],[-262,598],[-200,640],[-130,679],[-60,722],[0,760],[22,775]]},
 {w:10,k:'street',pts:[[-121,430],[-75,515],[-30,606],[14,697],[36,760]]},
 {w:12,k:'main',pts:[[-760,-60],[-764,50],[-770,200],[-780,360],[-800,500],[-850,575],[-945,632]]},
 {w:11,k:'main',pts:[[-890,-48],[-760,-56],[-664,-44]]},
 {w:10,k:'street',pts:[[-892,110],[-770,115],[-640,124],[-545,136],[-470,152],[-420,170],[-380,186],[-330,200],[-275,206]]},
 {w:10,k:'street',pts:[[-888,290],[-780,298],[-650,300],[-540,292],[-460,305],[-412,326],[-397,330]]},
 {w:7,k:'street',pts:[[-316,330],[-276,334]]},
 {w:10,k:'street',pts:[[-880,470],[-790,478],[-650,470],[-520,480],[-420,500],[-340,520],[-304,520]]},
 {w:8,k:'street',pts:[[-596,116],[-600,300],[-620,470],[-640,640],[-662,735]]},
 {w:8,k:'street',pts:[[-468,158],[-478,300],[-470,480],[-500,640],[-540,760]]},
 {w:9,k:'street',pts:[[-90,452],[0,456],[100,461],[205,470]]},
 {w:9,k:'street',pts:[[88,464],[92,560],[84,660],[72,756]]},
 {w:7,k:'street',pts:[[-318,600],[-372,680],[-418,760],[-440,840]]},
 {w:7,k:'street',pts:[[-200,646],[-172,740],[-112,830],[-30,905]]},
 {w:9,k:'street',pts:[[40,836],[34,880],[16,972]]},
 {n:'שוק הצמר',w:10,k:'main',mk:1,pts:[[-690,-150],[-560,-160],[-440,-152],[-330,-140],[-274,-140]]},
 {n:'רחוב הנפחים',w:9,k:'main',mk:1,pts:[[-680,-300],[-520,-292],[-400,-282],[-300,-268],[-274,-252]]},
 {w:9,k:'street',pts:[[-268,-252],[-300,-320],[-322,-420],[-332,-535]]},
 {w:8,k:'street',pts:[[-425,-24],[-425,-150],[-420,-282],[-412,-420],[-420,-530]]},
 {w:8,k:'street',pts:[[-620,-74],[-615,-200],[-600,-300],[-592,-450],[-600,-545]]},
 {w:10,k:'main',pts:[[-160,-375],[-150,-460],[-160,-600],[-140,-760],[-122,-935]]},
 {w:9,k:'street',pts:[[-160,-605],[-60,-610],[60,-620],[200,-640],[300,-648]]},
 {w:8,k:'street',pts:[[-140,-380],[-60,-372],[-56,-560]]},
 {w:8,k:'street',pts:[[120,-345],[130,-500],[110,-700],[100,-935]]},
 {w:8,k:'street',pts:[[-138,-780],[60,-790],[250,-770]]},
 {w:9,k:'street',pts:[[-1040,-330],[-900,-330],[-640,-338]]},
 {w:8,k:'street',pts:[[-1040,-560],[-850,-560],[-662,-570]]},
 {w:9,k:'street',pts:[[-900,-120],[-900,-330],[-880,-560],[-880,-760],[-862,-930]]},
 {w:8,k:'street',pts:[[-1040,-760],[-880,-762],[-640,-770]]},
 {n:'שער גנת',w:9,k:'street',pts:[[-748,-62],[-742,-110],[-722,-148],[-694,-150]]}];
// resample a polyline into stations
function stations(pts,step){const S=[];let acc=0;for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L;
  for(let t=(i?0:0);t<L;t+=step){S.push({x:ax+dx*t,z:az+dz*t,dx,dz,s:acc+t})}acc+=L}const l=pts[pts.length-1],p=pts[pts.length-2],L=Math.hypot(l[0]-p[0],l[1]-p[1]);S.push({x:l[0],z:l[1],dx:(l[0]-p[0])/L,dz:(l[1]-p[1])/L,s:acc});return S}
// spatial hash of street segments for corridor tests
const SH=new Map();const shK=(x,z)=>Math.floor(x/30)+','+Math.floor(z/30);
function shAdd(st){for(let i=0;i<st.pts.length-1;i++){const [ax,az]=st.pts[i],[bx,bz]=st.pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/10);
  for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const key=(Math.floor(x/30)+a)+','+(Math.floor(z/30)+b);let l=SH.get(key);if(!l)SH.set(key,l=[]);if(l[l.length-1]!==st)l.push(st)}}}}
function nearStreet(x,z,pad,skip){const l=SH.get(shK(x,z));if(!l)return null;for(const st of l){if(st===skip)continue;if(plDist(x,z,st.pts)<st.w/2+pad)return st}return null}
ST.forEach(shAdd);
// cross alleys branching from streets (narrow, bending lanes)
{const base=ST.slice();for(const st of base){if(st.k==='alley')continue;const S=stations(st.pts,4);let next=20+r()*40;
  for(const q of S){if(q.s<next)continue;next=q.s+55+r()*40;for(const side of[1,-1]){if(r()<.25)continue;
    let x=q.x+(-q.dz)*side*(st.w/2+.3),z=q.z+q.dx*side*(st.w/2+.3),dx=-q.dz*side,dz=q.dx*side;const pts=[[x,z]];let L=0,ok=true;
    for(let k=0;k<40;k++){if(k%4===3){const a=(r()-.5)*.7,c=Math.cos(a),s=Math.sin(a);[dx,dz]=[dx*c-dz*s,dx*s+dz*c]}
      const nx=x+dx*5,nz=z+dz*5;if(!inPoly(nx,nz,P_CITY)||inEx(nx,nz,2)){ok=L>30;break}
      if(nearStreet(nx,nz,1.2,st)&&L>6)break;x=nx;z=nz;L+=5;if(k%4===3)pts.push([x,z]);if(L>150)break}
    {const l=pts[pts.length-1];if(l[0]!==x||l[1]!==z)pts.push([x,z])}
    if(ok&&L>=24&&pts.length>=2){const a={w:3.8+r()*1.4,k:'alley',pts};ST.push(a);shAdd(a)}}}}}
CITY.streets=ST;

/* ----- street surfaces: stepped levels, curbs, retaining edges ----- */
const SG=new Map();const sgK=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
function streetY(x,z){const l=SG.get(sgK(x,z));if(!l)return -1e9;let y=-1e9;for(const q of l){const ex=x-q.x,ez=z-q.z,al=Math.abs(ex*q.dx+ez*q.dz),ac=Math.abs(-ex*q.dz+ez*q.dx);if(al<=.75&&ac<=q.hw&&q.L>y)y=q.L}return y}
CITY.streetY=streetY;
const RIS=.45;
{const gbs={pave:new GB(),dirt:new GB(),rub:new GB()};
 for(const st of ST){const S=stations(st.pts,1.2),hw=st.w/2,gb=st.k==='alley'?gbs.dirt:gbs.pave,S0=st.k==='alley'?SC.dirt:SC.pave;
   const Cst=st.k==='alley'?CC('#c9b796'):st.k==='main'?CC('#e6dbc6'):CC('#d8ccb4');let L=null;
   for(const q of S){const nx=-q.dz,nz=q.dx;const t=Math.max(TY(q.x,q.z),TY(q.x+nx*hw,q.z+nz*hw)-.25,TY(q.x-nx*hw,q.z-nz*hw)-.25)+.3;
     if(L===null)L=t;else if(t>L+RIS)L+=RIS*Math.floor((t-L)/RIS);else if(t<L-RIS)L-=RIS*Math.floor((L-t)/RIS);q.L=L;q.hw=hw;
     const key=sgK(q.x,q.z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k2=(Math.floor(q.x/8)+a)+','+(Math.floor(q.z/8)+b);let l=SG.get(k2);if(!l)SG.set(k2,l=[]);l.push(q)}}
   st.S=S;
   for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],na=[-a.dz,a.dx],nb=[-b.dz,b.dx],y=a.L;
     const A0=[a.x+na[0]*hw,y,a.z+na[1]*hw],A1=[a.x-na[0]*hw,y,a.z-na[1]*hw],B0=[b.x+nb[0]*hw,y,b.z+nb[1]*hw],B1=[b.x-nb[0]*hw,y,b.z-nb[1]*hw];
     const C=tint(Cst,.06);gb.quad([A1,A0,B0,B1],[0,1,0],[[-hw/S0,a.s/S0],[hw/S0,a.s/S0],[hw/S0,b.s/S0],[-hw/S0,b.s/S0]],C);
     if(b.L!==a.L){const up=b.L>a.L,y2=b.L,N=up?[-b.dx,0,-b.dz]:[b.dx,0,b.dz];gb.quad([[B1[0],Math.min(y,y2),B1[2]],[B0[0],Math.min(y,y2),B0[2]],[B0[0],Math.max(y,y2),B0[2]],[B1[0],Math.max(y,y2),B1[2]]],N,[[0,0],[st.w/S0,0],[st.w/S0,.04],[0,.04]],mix(C,[90,80,65],.25))}
     for(const sd of[1,-1]){const P0=sd>0?A0:A1,P1=sd>0?B0:B1,N=[na[0]*sd,0,na[1]*sd];
       gbs.rub.quad([[P0[0],y-3,P0[2]],[P1[0],y-3,P1[2]],[P1[0],y,P1[2]],[P0[0],y,P0[2]]],N,[[a.s/SC.rub,(y-3)/SC.rub],[b.s/SC.rub,(y-3)/SC.rub],[b.s/SC.rub,y/SC.rub],[a.s/SC.rub,y/SC.rub]],CC('#b9ab92'),CC('#8f846f'));
       if(st.curb){const i0=[P0[0]-na[0]*sd*.9,y,P0[2]-na[1]*sd*.9],i1=[P1[0]-nb[0]*sd*.9,y,P1[2]-nb[1]*sd*.9];
         gb.quad([[i0[0],y+.32,i0[2]],[P0[0],y+.32,P0[2]],[P1[0],y+.32,P1[2]],[i1[0],y+.32,i1[2]]],[0,1,0],[[0,a.s/S0],[.08,a.s/S0],[.08,b.s/S0],[0,b.s/S0]],CC('#eee6d4'));
         gb.quad([[i0[0],y,i0[2]],[i1[0],y,i1[2]],[i1[0],y+.32,i1[2]],[i0[0],y+.32,i0[2]]],[-na[0]*sd,0,-na[1]*sd],[[0,0],[.1,0],[.1,.03],[0,.03]],CC('#cfc3aa'))}}}}
 mesh(gbs.pave,MAT.pave,false);mesh(gbs.dirt,MAT.dirt,false);mesh(gbs.rub,MAT.rub,false)}

export {SH,ST,shK,streetY};
