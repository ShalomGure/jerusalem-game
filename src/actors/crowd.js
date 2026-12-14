// People and animals: who stands and walks where.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {H} from '../world/terrain.js';
import {CITY} from '../world/city/core.js';
import {STAIR_Z} from '../world/temple-mount.js';

/* ---------- people & animals ---------- */
const zones={
  outer:{x0:-228,x1:240,z0:-222,z1:184,y:0,ok:(x,z)=>!(x>-233&&x<151&&z>-229&&z<-36)&&!(x>155&&z<-40)},
  stoa:{x0:-236,x1:236,z0:192,z1:240,y:0,ok:()=>true},
  nashim:{x0:-6,x1:118,z0:-196,z1:-69,y:6,ok:(x,z)=>!((x<29||x>80)&&(z<-158||z>-107))&&!(x<12&&Math.abs(z+132.5)<22)},
  yisrael:{x0:-27.5,x1:-20,z0:-197,z1:-68,y:13.5,ok:()=>true},
  priests:{x0:-92,x1:-35,z0:-197,z1:-68,y:16,ok:(x,z)=>!(x>-75&&x<-37&&z>-151&&z<-81)&&!(x<-80&&z>-155&&z<-110)},
  flock:{x0:162,x1:232,z0:-222,z1:-142,y:0,ok:()=>true},
  herd:{x0:166,x1:232,z0:-112,z1:-46,y:0,ok:()=>true}};
const pick=zn=>{for(let k=0;k<60;k++){const x=zn.x0+Math.random()*(zn.x1-zn.x0),z=zn.z0+Math.random()*(zn.z1-zn.z0);if(zn.ok(x,z))return[x,z]}return[zn.x0,zn.z0]};
const turn=(p,a,dt)=>{let df=a-p.ry;df=Math.atan2(Math.sin(df),Math.cos(df));p.ry+=df*Math.min(1,dt*5)};
function moveAgent(p,dt){if(p.w>0){p.w-=dt;return 0}const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);
  if(d<.6){p.w=p.pause*Math.random();[p.tx,p.tz]=pick(p.zn);return 0}
  p.x+=dx/d*p.sp*dt;p.z+=dz/d*p.sp*dt;turn(p,Math.atan2(dx,dz),dt);return 1}
const rnd=a=>a[Math.random()*a.length|0];
const robesM=['#8b6f4e','#a3906d','#6e5a43','#c4b08a','#5b4f6b','#7a3e2e','#d8cfb8','#4a5d6b','#9b7b4a','#3f4a3a','#e2d8c2'];
const robesW=['#3f5a7e','#8a3b2e','#b58a3c','#d9cbb0','#5e4a6e','#2f5d55','#a86b4a'];
const capsM=['#e9e1cf','#cfc2a3','#8c6d4c','#6b7b8c','#efe7d4'],capsW=['#d9c9a8','#7d4b3a','#3f5a6e','#efe5d0','#6b2f3a'];
const skins=['#b88560','#c4936b','#a8744f','#d0a37b','#9c6b48'],beards=['#2d2018','#3b2a1e','#5a4636','#1f1712','#8a8178'];
function mk(o){const w=o.woman,pr=o.priest;o.r85=Math.random()<.85;o.rn=Math.random()<.75;
  const p=Object.assign({robe:pr?'#f7f5ef':rnd(w?robesW:robesM),cap:pr?'#f8f6f0':rnd(w?capsW:capsM),skin:rnd(skins),beard:rnd(beards),belt:pr?'#5d3a78':'#5a3b24',
    hs:pr?[1,1.4,1]:w?[1.15,1,1.18]:[1.04,.62,1.08],bs:w||Math.random()<.12?.001:1,ry:Math.random()*6.28,ph:Math.random()*9,pause:6},o);
  p.hm=new THREE.Matrix4().makeTranslation(0,2.98,-.02).multiply(new THREE.Matrix4().makeScale(...p.hs));
  p.bm=new THREE.Matrix4().makeTranslation(0,2.82,.14).multiply(new THREE.Matrix4().makeScale(p.bs,p.bs,p.bs));return p}
const people=[];
const addP=(zone,n,priest,wf=0)=>{for(let i=0;i<n;i++){const zn=zones[zone];const[x,z]=pick(zn);const[tx,tz]=pick(zn);
  people.push(mk({zn,zk:zone,x,z,y:zn.y,tx,tz,sp:priest?2.2:1.3+Math.random()*.8,w:Math.random()*5,priest,woman:Math.random()<wf}))}};
addP('outer',240,false,.3);CITY.addPeople(mk,people);addP('stoa',70,false,.2);addP('nashim',140,false,.6);addP('yisrael',36);addP('priests',46,true);
const levites=[];for(let i=0;i<12;i++){const p=mk({fixed:true,x:-30.8,z:-162+i*5.5,y:17.5,ry:Math.PI/2,robe:'#ece8dc'});people.push(p);levites.push(p)}
// the Temple service by the clock: priests, trumpeters, Ben Arza, the watcher, the night guards (built here, moved by svcTick)
const SVK=[];for(let i=0;i<12;i++){const p=mk({fixed:true,priest:true,svc:1,x:0,y:-300,z:0,ry:0,hide:true,sp:2.2});people.push(p);SVK.push(p)}
const SVX={};
for(const k of['t1','t2','t3','segan','watch'])SVX[k]=mk({fixed:true,priest:true,svc:1,x:0,y:-300,z:0,ry:0,hide:true,sp:2.2});
for(const k of['ba','crier','ish','tb'])SVX[k]=mk({fixed:true,svc:1,robe:'#ece8dc',x:0,y:-300,z:0,ry:0,hide:true,sp:2.2});
Object.values(SVX).forEach(p=>people.push(p));
// Middot 1:1: five gates of the Mount, its four corners, five gates of the Azarah, its four corners outside, the chambers of the offering and of the curtain, behind the Kapporet
const SVG=[[-60,0,-243,0],[-243,0,0,Math.PI/2],[-243,0,222,Math.PI/2],[-121,0,244,Math.PI],[242,0,-132.5,-Math.PI/2],
  [-240,0,-240,.8],[240,0,-240,-.8],[-240,0,240,2.3],[240,0,240,-2.3],
  [-50,6,-208,Math.PI],[-150,6,-208,Math.PI],[-50,6,-57,0],[-150,6,-57,0],[-3,6,-132.5,Math.PI/2],
  [-214,6,-212,-2.3],[-214,6,-53,-.8],[-12,6,-210,2.3],[-12,6,-55,.8],
  [-160,16,-190,0],[-160,16,-76,Math.PI],[-200,16,-132.5,Math.PI/2]].map(([x,y,z,ry])=>{const p=mk({fixed:true,svc:1,robe:'#ece8dc',x,y,z,ry,hide:true});people.push(p);return p});
// Levite boys atP the foot of the platform (Arakhin 2:6)
const SVB=[0,1,2,3].map(j=>{const p=mk({fixed:true,svc:1,robe:'#ece8dc',x:-28.2,y:13.5,z:-150+j*9,ry:Math.PI/2,sc:.6,hide:true});people.push(p);return p});
levites.forEach(p=>p.svc=1);
const route=[[-56,16,-82],[-56,25,-118],[-66,25,-124],[-66,25,-140],[-46,25,-140],[-46,25,-124],[-56,25,-118],[-56,16,-82],[-83,16,-111],[-70,16,-78]];
for(let i=0;i<7;i++)people.push(mk({path:true,priest:true,seg:(i*1.4|0)%route.length,t:Math.random(),sp:2}));
[[[150,0,-20],[150,0,150],[-150,0,150],[-150,0,-20]],[[200,0,-222],[200,0,-10],[232,0,-10],[232,0,-222]],[[-205,0,197],[205,0,197]],[[12,6,-186],[112,6,-186],[112,6,-78],[12,6,-78]]]
  .forEach(rt=>people.push(mk({path:true,route:rt,seg:0,t:Math.random(),sp:3,patrol:true,hide:true,robe:'#3a2f28',cap:'#2b2420'})));
for(const [x,y,z,ry] of[[100,0,216,Math.PI],[-120,0,180,Math.PI],[100,6,-80,0]]){people.push(mk({fixed:true,fam:true,hide:true,woman:true,x,y,z,ry,robe:'#6e5a43'}));
  people.push(mk({fixed:true,fam:true,hide:true,x:x+1.2,y,z:z+.6,ry,sc:.62}),mk({fixed:true,fam:true,hide:true,woman:true,x:x-1.1,y,z:z+.8,ry,sc:.58}))}
for(let i=0;i<160;i++)people.push(mk({fixed:true,legion:true,hide:true,x:0,y:-200,z:-3000,robe:'#9b2323',cap:'#b08d57',hs:[1.1,1.15,1.12],bs:.001,ry:0}));
const NPCS=[
 {id:'kohen',n:'אלעזר הכוהן',at:[-86,16,-104,0],o:{priest:true},hi:'שלום לך! אני כוהן ממשמרת ידעיה. השבוע המשמרת שלנו עובדת במקדש.',
  c:[['איך מחליטים מי עובד?','בהתחלה זכה מי שהקדים ורץ ראשון בכבש. פעם שני כוהנים רצו יחד, אחד דחף את חברו, ורגלו נשברה. מאז מטילים פיס: עומדים במעגל וכל אחד מוציא אצבע.','יומא ב:א–ב'],
     ['מה זה משמרת?','הכוהנים מחולקים ל־24 משמרות, וכל משמרת עובדת שבוע. בעיר שלה נשארים "אנשי מעמד" שמתפללים על קרבן אחיהם.','תענית ד:ב']]},
 {id:'levi',n:'יהונתן הלוי',at:[18,6,-116,-Math.PI/2],o:{robe:'#ece8dc'},hi:'שמעת את השיר? אני מן המשוררים.',
  c:[['למה יש כאן 15 מעלות?','כנגד 15 שירי המעלות שבתהלים. בשמחת בית השואבה הלויים עומדים עליהן עם כינורות, נבלים, מצלתיים וחצוצרות, בלי מספר.','סוכה ה:ד'],
     ['בן כמה מתחילים לשרת?','לוי לומד מגיל עשרים וחמש ומתחיל לעבוד בגיל שלושים.','חולין כד.']]},
 {id:'shulchani',n:'שמעון השולחני',at:[70,0,212,Math.PI],o:{robe:'#5b4f6b'},hi:'מחצית השקל! מחליפים כאן לשקל צורי!',
  c:[['למה צריך להחליף?','כל אחד מישראל נותן מחצית השקל בשנה לקרבנות הציבור. את השקלים נותנים במטבע צורי, שהכסף בו טהור ומשקלו מדויק. בכ"ה באדר מציבים את השולחנות במקדש.','שקלים א:ג; בכורות ח:ז'],
     ['כמה זה עולה לי?','השולחני לוקח עמלה קטנה, שנקראת "קלבון".','שקלים א:ו']]},
 {id:'yonim',n:'רבקה מוכרת היונים',at:[30,0,214,Math.PI],o:{woman:true,robe:'#8a3b2e'},hi:'קנים! קנים! זוג תורים או בני יונה לקרבן!',
  c:[['כמה עולה זוג?','היום רבע דינר כסף. פעם המחיר עלה לדינר זהב, עד שרבן שמעון בן גמליאל פסק להקל על הנשים שחייבות בקרבנות. באותו יום ירד המחיר לרבע דינר.','כריתות א:ז'],
     ['מי מביא יונים?','מי שאין לו כסף לכבש. יולדת ענייה מביאה שתי תורים או שני בני יונה.','ויקרא יב:ח']]},
 {id:'olah',n:'נתן מבבל',at:[120,0,60,Math.PI/2],o:{robe:'#4a5d6b'},hi:'הגעתי עכשיו מבבל, אחרי חודשים בדרך!',
  c:[['איפה תישן בירושלים?','יש מקום לכולם. אומרים שמעולם לא אמר אדם לחברו "צר לי המקום שאלין בירושלים".','אבות ה:ה'],
     ['מה הבאת איתך?','את מטבעות מחצית השקל של כל הקהילה. בבבל אוספים אותם בנהרדעא ובנציבין ושולחים בשיירה שמורה לירושלים.','קדמוניות היהודים יח, ט:א']]},
 {id:'romai',n:'לוקיוס',at:[-200,0,-20,Math.PI/2],o:{robe:'#9b2323',cap:'#b08d57',hs:[1.1,1.15,1.12],bs:.001},hi:'אל תתקרב יותר מדי, יהודי.',
  c:[['מה אתה עושה בהר הבית?','אנחנו חונים במצודת אנטוניה. בחגים מציבים אותנו על גגות הסטווים, כדי לשמור שהמון העולים לא יתפרע.','קדמוניות היהודים כ, ה:ג'],
     ['אתה מבין עברית?','קצת ארמית. כאן כולם מדברים ארמית, הסוחרים יוונית, ואני לטינית.','']]},
 {id:'banai',n:'חנן הבנאי',at:[-121,null,0,Math.PI],o:{robe:'#9b7b4a'},hi:'סוף סוף גמרנו! יותר משמונים שנה בנו את הר הבית.',
  c:[['מי בנה את כל זה?','הורדוס התחיל, ואנחנו סיימנו רק עכשיו. אומרים: "מי שלא ראה בניין הורדוס, לא ראה בניין נאה מימיו".','בבא בתרא ד.'],
     ['ומה תעשה עכשיו?','נשארו 18,000 פועלים בלי עבודה. המלך אגריפס החליט שנרצף את רחובות העיר באבן לבנה, כדי שתהיה לנו פרנסה.','קדמוניות היהודים כ, ט:ז']]},
 {id:'sochr',n:'יעקב הסוחר',at:[-284,null,372,-Math.PI/2],o:{robe:'#c4b08a'},hi:'תאנים מן העמק! יין מחברון! שמן מן הגליל!',
  c:[['מה הכי נמכר כאן?','לפני הרגלים הכול נמכר: יין לנסכים, סולת ושמן למנחות, ואוכל לעולי הרגל. החנויות שלנו בנויות לאורך הרחוב שמתחת לכותלי הר הבית.','ממצאי החפירות לאורך הכותל המערבי'],
     ['אפשר לקנות כאן במעשר שני?','בוודאי! את מעשר שני אוכלים בירושלים. אפשר גם לחלל אותו על כסף, ובכסף קונים כאן אוכל ושתייה.','דברים יד:כב–כו']]},
 {id:'miriam',n:'מרים',at:[40,null,778,Math.PI],o:{woman:true,robe:'#3f5a7e'},hi:'באת לטבול? המים של השילוח זורמים כל הזמן.',
  c:[['מאיפה באים המים?','ממעיין הגיחון, דרך הנקבה שחצב חזקיהו המלך מתחת לעיר.','דברי הימים ב לב:ל'],
     ['מה עושים כאן בסוכות?','בכל בוקר של סוכות כוהן ממלא כאן צלוחית של זהב, והמים מנוסכים על המזבח. מזה באה שמחת בית השואבה.','סוכה ד:ט']]}];
NPCS.forEach(N=>{let [x,y,z,ry]=N.at;if(N.id==='banai')z=STAIR_Z[0]+6;if(y==null)y=H(x,z);N.p=mk(Object.assign({fixed:true,npc:N,x,y,z,ry},N.o));people.push(N.p)});
const NP=people.length;
const L2=(pts,sg=12)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),sg);
const robeG=mergeGeometries([L2([[0,0],[.56,0],[.5,.6],[.42,1.4],[.37,1.95],[.45,2.35],[.36,2.58],[.14,2.68],[0,2.7]]).scale(1,1,.78).toNonIndexed(),
  new THREE.CylinderGeometry(.11,.14,1,6).translate(.47,1.95,.03).toNonIndexed(),new THREE.CylinderGeometry(.11,.14,1,6).translate(-.47,1.95,.03).toNonIndexed()]);
const skinG=mergeGeometries([new THREE.SphereGeometry(.25,12,9).translate(0,2.96,0),new THREE.CylinderGeometry(.1,.11,.3,6).translate(0,2.75,0),
  new THREE.SphereGeometry(.09,6,5).translate(.48,1.4,.07),new THREE.SphereGeometry(.09,6,5).translate(-.48,1.4,.07)].map(g=>g.toNonIndexed()));
const headG=mergeGeometries([new THREE.SphereGeometry(.28,12,6,0,Math.PI*2,0,Math.PI*.55),new THREE.CylinderGeometry(.285,.285,.14,12,1,true)].map(g=>g.toNonIndexed()));
const beardG=new THREE.SphereGeometry(.17,8,6).scale(1,1.15,.8);
const beltG=new THREE.CylinderGeometry(.41,.41,.14,12).scale(1,1,.8).translate(0,1.72,0);
people.push(mk({fixed:true,hp:true,x:-97,y:22,z:-132.5,ry:Math.PI/2,robe:'#24387e',skin:'#b88560',beard:'#3b2a1e'}));

export {NPCS,SVB,SVG,SVK,SVX,levites,moveAgent,people,pick,rnd,route,skins,turn,zones};
