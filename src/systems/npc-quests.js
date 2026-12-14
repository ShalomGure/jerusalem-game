// Riding donkeys, NPC quests and the night.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {$} from '../core/util.js';
import {scene} from '../core/renderer.js';
import {BRONZE} from '../world/materials.js';
import {inst} from '../world/helpers.js';
import {H,terrainY} from '../world/terrain.js';
import {CITY} from '../world/city/core.js';
import {STAIR_Z} from '../world/temple-mount.js';
import {HOUSE_INFO,MIKVEH_Y} from '../world/landmark-houses.js';
import {NPCS,people} from '../actors/crowd.js';
import {col,legs,sheepG} from '../actors/humans.js';
import {QUESTS,el} from './missions.js';
import {fireMat} from './siege.js';
import {live,expose} from '../core/live.js';
expose({get RIDE(){return RIDE},set RIDE(v){RIDE=v},showHint,noRide,refreshHide});

/* ---------- donkeys, NPC quests, night ---------- */
let RIDE=null,hintT=0;
function showHint(t,ms=3500){const h=$('#hint');h.textContent=t;h.style.opacity=1;clearTimeout(showHint.t);showHint.t=setTimeout(()=>h.style.opacity=0,ms)}
const donkeyG=mergeGeometries([col(new THREE.SphereGeometry(1,12,8).scale(.42,.48,.95).translate(0,1.3,0),'#8d8478'),col(new THREE.BoxGeometry(.3,.38,.75).rotateX(-.5).translate(0,1.78,1.08),'#837a6e'),
  col(new THREE.BoxGeometry(.26,.22,.3).translate(0,1.55,1.42),'#d2c9ba'),col(new THREE.BoxGeometry(.07,.42,.1).translate(.1,2.18,.92),'#6d655a'),col(new THREE.BoxGeometry(.07,.42,.1).translate(-.1,2.18,.92),'#6d655a'),
  col(new THREE.BoxGeometry(.9,.1,.9).translate(0,1.8,0),'#9b3b2e'),col(new THREE.CylinderGeometry(.04,.03,.7,4).rotateX(.3).translate(0,1.1,-.95),'#6d655a'),
  ...legs(.07,.95,[[.24,.55],[-.24,.55],[.24,-.55],[-.24,-.55]],'#6d655a')]);
CITY.addAnimals(donkeyG,sheepG);
const donkeys=[[-100,null,404,Math.PI/2],[-318,null,372,0],[78,null,768,-Math.PI/2]].map(([x,y,z,r])=>{const m=new THREE.Mesh(donkeyG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));
  m.position.set(x,H(x,z),z);m.rotation.y=r;m.castShadow=true;scene.add(m);return{m}});
$('#rideBtn').onclick=()=>{if(RIDE){const d=RIDE;RIDE=null;const P=live.walk.p;P.x+=Math.cos(live.walk.ary)*1.6;P.z-=Math.sin(live.walk.ary)*1.6;d.m.position.y=Math.max(terrainY(d.m.position.x,d.m.position.z),d.m.position.y);showHint('ירדתם מהחמור');return}
  const d=nearDonkey();if(d){RIDE=d;live.walk.p.set(d.m.position.x,d.m.position.y,d.m.position.z);live.walk.ary=d.m.rotation.y;showHint('רוכבים! לא נכנסים עם החמור להר הבית')}};
function nearDonkey(){const P=live.walk.p;return donkeys.find(d=>Math.hypot(d.m.position.x-P.x,d.m.position.z-P.z)<4&&Math.abs(d.m.position.y-P.y)<3)}
function noRide(){if(performance.now()-hintT>5000){hintT=performance.now();showHint('השאירו את החמור למטה: לא נכנסים להר הבית בקלות ראש (ברכות ט:ה)',4500)}}
let lastRide='';
function rideTick(t){const b=$('#rideBtn');let txt='';
  if(live.walk.on&&!live.walk.cine){if(RIDE)txt='ירידה מהחמור';else if(nearDonkey())txt='רכיבה על החמור'}
  if(txt!==lastRide){lastRide=txt;b.textContent=txt;b.classList.toggle('show',!!txt)}
  if(RIDE){const P=live.walk.p;RIDE.m.position.set(P.x,P.y,P.z);RIDE.m.rotation.set(0,live.walk.ary,0)}
  houseTick()}
// entering houses shows their story
function houseTick(){if(!live.walk.on)return;const P=live.walk.p;
  for(const h of HOUSE_INFO){const inside=P.x>h.r[0]&&P.x<h.r[1]&&P.z>h.r[2]&&P.z<h.r[3]&&P.y>h.y0&&P.y<h.y1;
    if(inside&&!h.in){h.in=true;openInfo(h.t,h.i,h.s)}if(!inside&&h.in){h.in=false;if(live.talkN==='info')live.closeTalk()}}}
function openInfo(t,i,s){live.talkN='info';document.body.classList.add('talking');const B=$('#talkBody');B.textContent='';B.append(el('h3',t),el('p',i),el('div','מקור: '+s,'src'));
  const bt=el('div',null,'btns');const x=el('button','סגירה','bye');x.type='button';x.onclick=live.closeTalk;bt.appendChild(x);B.appendChild(bt)}
// shofarot (Shekalim 6:5)
{const g=mergeGeometries([new THREE.BoxGeometry(1.3,1.6,1).translate(0,.8,0),new THREE.CylinderGeometry(.12,.55,1.6,10).translate(0,2.4,0)]);
 const L=[];for(let i=0;i<13;i++)L.push({x:30+i*3.9});inst(g,BRONZE,L,(d,p)=>{d.position.set(p.x,6,-193.4)})}
// NPC quests
const npcPos=id=>{const N=NPCS.find(n=>n.id===id);return[N.p.x,N.p.y,N.p.z]};
QUESTS.push(
 {id:'n_doves',npc:true,here:true,n:'קן לקרבן',steps:[
  {t:'טבלו במקווה',d:'לפני העלייה למקדש יורדים לטבול. המקווה נמצא ברחבה, ממערב לתחתית המדרגות הדרומיות. רדו במדרגות אל המים.',p:[-175,MIKVEH_Y,402],r:5,ym:MIKVEH_Y+2.6,a:'טבילה',
   i:'טבלתם. עכשיו אפשר לעלות במדרגות הדרומיות ולהיכנס להר הבית דרך שערי חולדה.',s:'מקוואות א:ז'},
  {t:'הביאו את הקן לכוהן',d:'עלו להר הבית ועברו דרך עזרת נשים ושער ניקנור אל אלעזר הכוהן, ליד הכיור.',p:npcPos('kohen'),r:4,a:'מסירת הקן',
   i:'"קן" הוא זוג עופות. אלעזר הכוהן מקבל אותו ממכם. את קרבן העוף הכוהן עושה ביד, במליקה, בלי סכין.',s:'קינים א:א; זבחים ו:ד'}]},
 {id:'n_shekel',npc:true,here:true,n:'השקלים מבבל',steps:[
  {t:'השליכו לשופרות',d:'בעזרת נשים, לאורך הכותל הצפוני, עומדות 13 תיבות תרומה בצורת שופר.',p:[55,6,-191],r:9,a:'נתינת השקלים',
   i:'"שלש עשרה שופרות היו במקדש", ועל כל אחד היה כתוב למה מיועד הכסף: "תקלין חדתין", "תקלין עתיקין", "קינין", "גוזלי עולה", "עצים", "לבונה", "זהב לכפורת", ועוד שישה לנדבה.',s:'שקלים ו:א, ו:ה'},
  {t:'חזרו לנתן',d:'ספרו לנתן מבבל שהשקלים הגיעו ליעדם. הוא מחכה ברחבה המזרחית של הר הבית.',p:npcPos('olah'),r:4,a:'דיווח לנתן',
   i:'נתן מודה לכם מכל הלב. מחר הוא מתחיל את הדרך הארוכה חזרה לבבל, עם בשורה לקהילה.',s:'קדמוניות היהודים יח, ט:א'}]},
 {id:'n_tekia',npc:true,here:true,n:'בית התקיעה',steps:[
  {t:'מצאו את בית התקיעה',d:'עלו להר הבית ולכו אל הפינה הדרומית־מערבית שלו, בקצה הסטיו המלכותי.',p:[-238,0,238],r:9,
   i:'בפינה הזאת, על ראש הגג, עמד כוהן ותקע בחצוצרה כדי להודיע לעם על כניסת השבת ועל יציאתה. בחפירות נמצאה למטה אבן מעקה עם הכתובת "לבית התקיעה".',s:'מלחמות היהודים ד, ט:יב; ממצאי החפירות בפינה הדרומית־מערבית'},
  {t:'חזרו לחנן',d:'רדו במדרגות הדרומיות וספרו לחנן הבנאי מה מצאתם.',p:npcPos('banai'),r:4,a:'סיפור לחנן',
   i:'חנן צוחק: "את האבן הזאת אני בעצמי סיתתי!"',s:'הכתובת מוצגת היום במוזיאון ישראל'}]});
Object.assign(NPCS.find(n=>n.id==='yonim'),{task:'n_doves',taskL:'אני רוצה לקנות קן לקרבן'});
Object.assign(NPCS.find(n=>n.id==='olah'),{task:'n_shekel',taskL:'אוכל לעזור לך עם השקלים?'});
Object.assign(NPCS.find(n=>n.id==='banai'),{task:'n_tekia',taskL:'יש לך עבודה בשבילי?'});
// night: market closes, streets empty, torches
const torchSpots=[[-294,385],[-294,430],[-294,475],[-121,STAIR_Z[0]+2],[-175,388],[-357,330],[40,776]].map(([x,z])=>{const s=new THREE.Sprite(fireMat);s.position.set(x+(x===-294?-10:0),H(x,z)+4.2,z);s.scale.setScalar(3.5);s.visible=false;scene.add(s);return s});
const marketGoods=[];scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='SphereGeometry'&&o.position.x<-270&&o.position.x>-320&&o.position.z>380&&o.position.z<560)marketGoods.push(o)});
let NIGHT=null;
function refreshHide(){for(const p of people){if(p.patrol||p.fam)p.hide=live.WAR!==3;else if(p.legion)p.hide=live.WAR===0;
  else if(p.npc)p.hide=live.WAR>0||(NIGHT&&p.npc.id==='sochr');
  else if(p.zk&&['outer','stoa','nashim','city'].includes(p.zk))p.hide=(live.WAR===3&&p.r85)||(live.WAR===4&&(p.zk!=='city'||p.r85))||(!live.WAR&&NIGHT&&p.rn)}}
function applyNight(){marketGoods.forEach(m=>m.visible=!NIGHT);torchSpots.forEach(s=>s.visible=!!NIGHT);refreshHide()}
function nightTick(t){const n=live.hour<5.5||live.hour>19.5;if(n!==NIGHT){NIGHT=n;applyNight()}if(NIGHT)torchSpots.forEach((s,i)=>s.scale.setScalar(3.2+.5*Math.sin(t*9+i)))}

export {NIGHT,nightTick,npcPos,rideTick};
