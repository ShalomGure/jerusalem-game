// Missions (quests) engine and the first quests.
import * as THREE from 'three';
import {$} from '../core/util.js';
import {camera,scene} from '../core/renderer.js';
import {H} from '../world/terrain.js';
import {qBtn} from '../ui/controls.js';
import {enterWalk,tp} from '../player/walk.js';
import {live,expose} from '../core/live.js';
expose({get Q(){return Q},set Q(v){Q=v},get AC(){return AC},set AC(v){AC=v},openMissions});

/* ---------- missions ---------- */
const QUESTS=[
 {id:'pilgrim',n:'העלייה לרגל',d:'מהסטיו המלכותי בדרום, דרך הסורג ו־15 המעלות, עד עזרת ישראל מול המזבח.',start:[-40,0,170,0],steps:[
  {t:'גשו אל הסורג',d:'לכו צפונה אל גדר הסבכה הנמוכה שמקיפה את המקדש.',p:[-40,0,-36],r:9,
   i:'על הסורג עמדו לוחות אזהרה ביוונית ובלטינית שאסרו על נכרים להיכנס. שניים מהם נמצאו בחפירות. מכאן והלאה נכנסים רק ישראלים טהורים.',s:'מידות ב:ג; מלחמות היהודים ה, ה:ב'},
  {t:'היכנסו לעזרת נשים',d:'עלו במעלות החיל והיכנסו לעזרת נשים, בשער הדרומי או המזרחי.',p:[60,6,-132.5],r:30,y:5.5,
   i:'עזרת נשים פתוחה לכל ישראל, גברים ונשים. בארבע פינותיה לשכות לא מקורות: הנזירים, דיר העצים, המצורעים ובית שמניה.',s:'מידות ב:ה'},
  {t:'עלו לשער ניקנור',d:'טפסו מערבה ב־15 המעלות העגולות אל שער הנחושת.',p:[-14,13.5,-132.5],r:5,y:13,
   i:'שם השקו את הסוטות, וטיהרו את היולדות ואת המצורעים. המעלות כנגד 15 שירי המעלות שבתהלים.',s:'סוטה א:ה; מידות ב:ה'},
  {t:'עמדו בעזרת ישראל',d:'עברו בשער ועמדו מול המזבח.',p:[-24,13.5,-132.5],r:4,
   i:'עזרת ישראל רחבה 11 אמה בלבד. לעזרת הכהנים ישראלים נכנסים רק לסמיכה, לשחיטה ולתנופה.',s:'מידות ה:א; כלים א:ח'},
  {t:'הקשיבו לשירת הלויים',d:'גשו צפונה אל הדוכן שעליו עומדים הלויים עם כינורות.',p:[-24,13.5,-152],r:6,
   i:'בכל יום שרו הלויים את "השיר של יום". ביום ראשון "לה\' הארץ ומלואה", בשני "גדול ה\' ומהולל מאד", בשלישי "אלהים נצב בעדת אל".',s:'תמיד ז:ד'}]},
 {id:'priest',n:'יום עבודה של כוהן',d:'סדר עבודת התמיד לפי המשנה: קידוש בכיור, תרומת הדשן, הטבת הנרות, קטורת וברכת כהנים.',start:[-80,16,-72,.05],steps:[
  {t:'קדשו ידיים ורגליים',d:'גשו אל כיור הנחושת שבין האולם למזבח.',p:[-83,16,-114],r:4.5,a:'קידוש ידיים ורגליים',
   i:'אין כוהן עובד עד שמקדש ידיו ורגליו מן הכיור. בן קטין עשה לכיור 12 דדים, כדי ש־12 כוהנים יתקדשו בבת אחת.',s:'שמות ל:יט–כא; יומא ג:י'},
  {t:'תרומת הדשן',d:'עלו בכבש שבדרום המזבח אל ראש המזבח.',p:[-56,25,-130],r:6,y:24,a:'תרומת הדשן',
   i:'מי שזכה בפייס חותה במחתה מן הדשן שבראש המזבח, יורד ומניח אותה ברצפה במזרח הכבש.',s:'תמיד א:ד; ויקרא ו:ג'},
  {t:'טלה התמיד',d:'רדו מהמזבח ולכו צפונה אל הטבעות, שם קושרים את הטלאים.',p:[-60,16,-174],r:5,a:'הבאת הטלה',
   i:'טלה התמיד נבדק לאור האבוקות לפני שהובא. עולות נשחטות בצפון המזבח, במקום הטבעות.',s:'תמיד ג:ד; זבחים ה:א'},
  {t:'הטבת הנרות',d:'עלו במדרגות האולם, היכנסו להיכל וגשו אל המנורה בצד הדרומי.',p:[-140,22,-127],r:3.5,a:'הטבת הנרות',
   i:'הכוהן נכנס להיכל, ניקה את הנרות מהפתילות השרופות ומהשמן והדליק את הכבויים.',s:'תמיד ג:ט, ו:א'},
  {t:'הקטרת הקטורת',d:'גשו אל מזבח הזהב שבאמצע ההיכל.',p:[-133,22,-132.5],r:3,a:'הקטרת הקטורת',
   i:'"חדשים לקטורת, בואו והפיסו". כוהן זכה בקטורת רק פעם אחת בחייו, כי אמרו שהיא מעשירה.',s:'יומא ב:ד; תמיד ו:ג'},
  {t:'ברכת כהנים',d:'צאו מההיכל ועמדו על מעלות האולם, מול העם.',p:[-90,19,-132.5],r:6,y:18,a:'ברכת כהנים',
   i:'באו ועמדו על מעלות האולם ובירכו את העם. במקדש אמרו את שם ה\' ככתבו, ואת שלושת הפסוקים כברכה אחת.',s:'תמיד ז:ב; סוטה ז:ו'},
  {t:'השיר של יום',d:'גשו אל הדוכן של הלויים, בגבול עזרת הכהנים.',p:[-36,16,-140],r:5,
   i:'אחרי ניסוך היין שרו הלויים. בכל הפסקה תקעו הכוהנים בחצוצרות, והעם השתחווה.',s:'תמיד ז:ג'}]},
 {id:'hunt',n:'חיפוש אוצרות',hunt:true,d:'מצאו שבעה פרטים מוסתרים ברחבי המקדש, בכל סדר שתרצו. עמודי האור מסמנים אותם.',start:[116,6,-132.5,Math.PI/2],steps:[
  {t:'דלתות ניקנור',p:[-9,13.5,-132.5],r:6,i:'כל השערים הוחלפו בזהב חוץ משערי ניקנור, "מפני שנעשה בהן נס".',s:'יומא לח.; מידות ב:ג'},
  {t:'לשכת דיר העצים',p:[102,6,-180],r:12,i:'כאן כוהנים בעלי מום בדקו את עצי המערכה, ועץ שנמצאה בו תולעת נפסל למזבח.',s:'מידות ב:ה'},
  {t:'הכיור',p:[-83,16,-114],r:5,i:'שנים עשר דדים היו לכיור, מעשה בן קטין.',s:'יומא ג:י'},
  {t:'חוט הסיקרא',p:[-76,16,-132],r:5,i:'חוט אדום חגר את המזבח באמצע גובהו. הוא סימן אילו דמים נזרקים למעלה ממנו ואילו למטה.',s:'מידות ג:א'},
  {t:'גפן הזהב',p:[-104,22,-132.5],r:5,y:21,i:'מי שהתנדב עלה, גרגר או אשכול, הביא ותלה בגפן.',s:'מידות ג:ח'},
  {t:'שער שושן',p:[240,0,-132.5],r:8,i:'על השער המזרחי הייתה צורת שושן הבירה, זכר לשיבה מפרס.',s:'מידות א:ג'},
  {t:'המנורה',p:[-140,22,-127],r:4,i:'גובה המנורה 18 טפחים, כשלוש אמות, והיא עמדה בדרום ההיכל.',s:'מנחות כח:; שמות כה:לא'}]}];
QUESTS.push(
 {id:'war1',war:1,time:7.6,n:'פרק 1: פסח, טיטוס מגיע',next:'siege',d:'אביב שנת 70. המקדש מלא עולי רגל, ולגיונות רומא מתקרבים. עלו לתצפית והזהירו את העם.',start:[180,0,-60,-Math.PI/2],steps:[
  {t:'עלו לתצפית בשער שושן',d:'לכו מזרחה אל שער שושן, ומשם הביטו אל הר הזיתים.',p:[236,0,-132.5],r:9,a:'תצפית מהחומה',cine:[[262,52,-150],[1150,H(1150,-80)+12,-80]],
   i:'על הר הזיתים חונה הלגיון העשירי, ועל הר הצופים טיטוס עם שני לגיונות נוספים. הם הקיפו את העיר דווקא בימי הפסח, כשהייתה מלאה עולי רגל.',s:'מלחמות היהודים ה, ב:ג'},
  {t:'הזהירו את עולי הרגל מהגליל',d:'קבוצת עולים חונה ברחבה המזרחית של הר הבית.',p:[170,0,20],r:10,a:'הזהירו',
   i:'המון עצום עלה לחג ונסגר בעיר כשהמצור התחיל. לפי יוסף בן מתתיהו, זו הסיבה העיקרית לרעב ולמספר הנספים הגדול.',s:'מלחמות היהודים ו, ט:ג'},
  {t:'שימו לב לאנשי יוחנן',d:'גשו אל עזרת נשים. משהו חשוד קורה בכניסה.',p:[100,6,-132.5],r:12,a:'הסתכלו מקרוב',
   i:'בחג הפסח הכניס יוחנן מגוש חלב לוחמים שהסתירו נשק תחת בגדיהם, והשתלט על המקדש מידי אלעזר בן שמעון. המלחמה בין הפלגים נמשכה גם כשהרומאים כבר עמדו בחוץ.',s:'מלחמות היהודים ה, ג:א'},
  {t:'הזהירו את המשפחות בסטיו',d:'בסטיו המלכותי שבדרום מחכות משפחות שהביאו קרבן פסח.',p:[40,0,205],r:12,a:'הזהירו',
   i:'יוסף בן מתתיהו מספר על מפקד קרבנות פסח שנערך כמה שנים לפני כן, ונמנו בו 256,500 קרבנות. על כל קרבן נמנתה חבורה של עשרה אנשים לפחות.',s:'מלחמות היהודים ו, ט:ג'},
  {t:'פתחו את המעבר בשערי חולדה',d:'הובילו את כולם אל השערים הדרומיים, כדי שירדו למחסה בעיר.',p:[-121,0,236],r:10,a:'פתחו את המעבר',
   i:'עולי הרגל ירדו מהר הבית דרך שערי חולדה אל העיר. מעכשיו איש לא יוצא מירושלים: הרומאים מתחילים לבנות סוללות מול החומה השלישית.',s:'מידות א:ג; מלחמות היהודים ה, ג:ב'}]},
 {id:'war2',siege:true,n:'פרק 2: החומות נפרצות',d:'מיני־משחק אסטרטגי: כבו שריפות, צאו להצית את מגדלי המצור ואת איל הברזל, ונסו להחזיק את החומה השלישית ואת השנייה.',steps:[{},{}]},
 {id:'war3',war:3,stealth:true,time:23.2,n:'פרק 3: הרעב',d:'לילה בהר הבית. הבריחו מזון למשפחות רעבות בלי שהשומרים עם הלפידים יתפסו אתכם.',start:[-120,0,-20,Math.PI],safe:[-120,0,-20,Math.PI],steps:[
  {t:'האוצרות בוערים',d:'גשו אל מחסני התבואה בצד המערבי של הר הבית. משהו בוער שם.',p:[-180,0,100],r:20,
   i:'הבריונים שרפו את מחסני החיטים והשעורים כדי לאלץ את העם להילחם ברומאים. יוסף בן מתתיהו מספר שבמלחמה בין הפלגים נשרפה תבואה שהייתה מספיקה לשנים רבות.',s:'גיטין נו.; מלחמות היהודים ה, א:ד'},
  {t:'אספו שק קמח',d:'שק קמח מוסתר בלשכת דיר העצים, בפינה הצפונית־מזרחית של עזרת נשים. היזהרו מהשומרים עם הלפידים.',p:[104,6,-184],r:4,a:'איסוף',pick:0,
   i:'שק קמח שווה עכשיו הון. אנשים מכרו את כל רכושם תמורת מידה אחת של חיטה.',s:'מלחמות היהודים ה, י:ב'},
  {t:'הביאו לאם ולילדיה',d:'משפחה רעבה מסתתרת בסטיו המלכותי שבדרום. אם שומר יראה אתכם עם האוכל, הוא יחרים אותו.',p:[100,0,214],r:4.5,a:'מסירה',drop:true,
   i:'אנשי הפלגים פרצו לבתים וחיפשו מזון. בית נעול נחשב סימן שיש בו אוכל.',s:'מלחמות היהודים ה, י:ב'},
  {t:'אספו את הסולת',d:'כד סולת מוסתר בסטיו המערבי, בין העמודים.',p:[-238,0,60],r:4,a:'איסוף',pick:1,
   i:'מרתה בת בייתוס, מעשירות ירושלים, שלחה את משרתה לקנות סולת, והוא לא מצא אפילו קמח שעורים.',s:'גיטין נו.'},
  {t:'הביאו למשפחה ליד שערי חולדה',d:'משפחה נוספת מחכה בצד הדרומי־מערבי של הסטיו.',p:[-120,0,180],r:4.5,a:'מסירה',drop:true,
   i:'מי שמצא מעט מזון אכל אותו בסתר, ולעתים חטפו ממנו גם את זה.',s:'מלחמות היהודים ה, י:ג'},
  {t:'אספו את הגרוגרות',d:'גרוגרות (תאנים מיובשות) הוסתרו בלשכת בית שמניה, בפינה הדרומית־מערבית של עזרת נשים.',p:[-5,6,-80],r:4,a:'איסוף',pick:2,
   i:'רבי צדוק ישב בתענית ארבעים שנה שלא תיחרב ירושלים, ובסוף התקיים ממציצת גרוגרות.',s:'גיטין נו.'},
  {t:'הביאו ללשכת הנזירים',d:'אם וילדיה מסתתרים בלשכת הנזירים, בפינה הדרומית־מזרחית של עזרת נשים.',p:[100,6,-80],r:4.5,a:'מסירה',drop:true,
   i:'חכמי ירושלים, ובראשם רבן יוחנן בן זכאי, ביקשו לעשות שלום עם הרומאים, אבל הבריונים לא הסכימו.',s:'גיטין נו.'},
  {t:'עלו לשער ניקנור',d:'עלו ב־15 המעלות. מכאן רואים את מגדל אנטוניה, שם הרומאים כבר בונים סוללות.',p:[-14,13.5,-132.5],r:5,y:13,
   i:'בי"ז בתמוז, כשהמזון אזל והרומאים כבשו את אנטוניה, בטל קרבן התמיד. מכאן ממשיך הסיפור לפרקים הבאים.',s:'תענית ד:ו; מלחמות היהודים ו, ב:א'}]});
let Q=null,AC=null,doneQ={};try{doneQ=JSON.parse(localStorage.getItem('temple-quests')||'{}')}catch(_){}
const beamMat=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const ringMat=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.9});
const beams=[];for(let i=0;i<8;i++){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,70,20,1,true),beamMat);c.position.y=35;
  const r=new THREE.Mesh(new THREE.TorusGeometry(2.2,.12,6,36),ringMat);r.rotation.x=Math.PI/2;r.position.y=.25;g.add(c,r);g.visible=false;scene.add(g);beams.push(g)}
function chime(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
  [784,988,1319].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;const s0=t+i*.12;
    g.gain.setValueAtTime(0,s0);g.gain.linearRampToValueAtTime(.14,s0+.02);g.gain.exponentialRampToValueAtTime(.001,s0+.9);o.connect(g).connect(AC.destination);o.start(s0);o.stop(s0+1)})}catch(_){}}
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
function openMissions(){const L=$('#mlist');L.textContent='';if(live.MODE==='play'){live.trCard(L);live.colCard(L)}
  QUESTS.filter(q=>!q.npc&&live.modeHas(q)).sort((a,b)=>(!!a.hunt)-(!!b.hunt)).forEach((q,qi)=>{if(qi===0)L.appendChild(el('h3',live.MODE==='play'?'המרד הגדול, לגדולים יותר':'חוויות במקדש','sec'));if(q.hunt&&live.MODE==='play')L.appendChild(el('h3','עוד משחק','sec'));const a=el('article');const h=el('h3',q.n);if(doneQ[q.id])h.appendChild(el('span','הושלמה ✓','st'));a.append(h,el('p',q.d+(q.siege||q.duel?'':' ('+q.steps.length+' תחנות)')));
    const b=el('button',doneQ[q.id]?'לשחק שוב':'התחלה');b.type='button';b.onclick=()=>q.siege?live.startSiege():startQuest(q);a.appendChild(b);L.appendChild(a)});
  $('#missions').classList.add('open')}
$('#mClose').onclick=()=>$('#missions').classList.remove('open');
qBtn.onclick=openMissions;
function startQuest(q){live.duelStop();try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(_){}
  $('#missions').classList.remove('open');if(live.SG.on)live.endSiege(true);if(!live.walk.on)enterWalk();if(!q.here)tp(q.start);Q={q,i:0,found:new Set(),reward:null,fin:false,carry:null};
  live.WAR=q.war||0;live.applyWar();if(q.time!=null)live.setHour(q.time);live.sacks.forEach(s=>s.visible=live.WAR===3);document.body.classList.add('questing');renderQ()}
$('#qClose').onclick=()=>{live.duelStop();Q=null;live.walk.cine=null;if(live.WAR){live.WAR=0;live.applyWar()}document.body.classList.remove('questing');$('#act').classList.remove('show');beams.forEach(b=>b.visible=false)};
function renderQ(){if(Q.q.trail)return live.trRender();const B=$('#qBody');B.textContent='';const q=Q.q;$('#qName').textContent=q.n;
  const n=q.steps.length,k=q.hunt?Q.found.size:Q.i;$('#qProg').textContent=Q.fin?'הושלמה':q.hunt?`נמצאו ${k} מתוך ${n}`:`תחנה ${Math.min(k+1,n)} מתוך ${n}`;
  $('#qNav').style.display=Q.fin||Q.reward?'none':'flex';
  if(Q.fin){B.append(el('h3','כל הכבוד!'),el('p','השלמתם את המשימה "'+q.n+'".'));const bt=el('div',null,'btns');if(q.next==='siege'){const n=el('button','לפרק 2: החומות');n.type='button';n.onclick=()=>live.startSiege();bt.appendChild(n)}if(q.next==='duel'){const n=el('button','לפרק 4: הקרב בחצר');n.type='button';n.onclick=()=>startQuest(QUESTS.find(x=>x.id==='war4'));bt.appendChild(n)}
    const b=el('button',q.war?'לכל המשימות':'משימה נוספת');b.type='button';b.onclick=openMissions;bt.appendChild(b);B.appendChild(bt);return}
  if(Q.reward){const r=Q.reward;B.append(el('div',(r.bad?'✗ ':'✓ ')+r.t,r.bad?'bad':'ok'),el('p',r.i),el('div','מקור: '+r.s,'src'));const bt=el('div',null,'btns');const b=el('button','המשך');b.type='button';b.onclick=nextQ;bt.appendChild(b);B.appendChild(bt);return}
  if(q.hunt){const left=q.steps.filter((_,j)=>!Q.found.has(j)).map(s=>s.t);B.append(el('h3','מה עוד חסר?'),el('p',left.join(' · ')))}
  else{const st=q.steps[Q.i];B.append(el('h3',st.t),el('p',st.d));if(Q.carry!=null)B.appendChild(el('div','אתם נושאים מזון. היזהרו מהלפידים!','bad'))}}
let rewardTimer=null;
function complete(st){if(st.toTime!=null)live.setHour(st.toTime);if(st.pick!=null){Q.carry=st.pick;live.sacks[st.pick].visible=false}if(st.drop)Q.carry=null;Q.reward=st;chime();$('#act').classList.remove('show');renderQ();clearTimeout(rewardTimer);if(Q.q.trail){live.trRun(st);return}rewardTimer=setTimeout(()=>{if(Q&&Q.reward===st)nextQ()},14000)}
function nextQ(){if(!Q)return;Q.reward=null;const q=Q.q;if(!q.hunt)Q.i++;
  if((q.hunt&&Q.found.size>=q.steps.length)||(!q.hunt&&Q.i>=q.steps.length)){Q.fin=true;doneQ[q.id]=1;try{localStorage.setItem('temple-quests',JSON.stringify(doneQ))}catch(_){}chime()}
  renderQ()}
$('#act').onclick=()=>{if(!Q||Q.reward||Q.q.hunt||live.walk.cine)return;const st=Q.q.steps[Q.i];
  if(st.cine){$('#act').classList.remove('show');live.walk.cine={k:0,dur:9,p0:camera.position.clone(),p1:new THREE.Vector3(...st.cine[0]),l0:camera.position.clone().add(new THREE.Vector3(-Math.sin(live.walk.yaw),0,-Math.cos(live.walk.yaw)).multiplyScalar(40)),l1:new THREE.Vector3(...st.cine[1]),cb:()=>complete(st)};return}
  complete(st)};
const inRange=(st,P)=>Math.hypot(st.p[0]-P.x,st.p[2]-P.z)<st.r&&(st.y==null||P.y>=st.y-.3)&&(st.ym==null||P.y<=st.ym);
let lastDist='',lastAct='';
function questTick(t){if(live.walk.cine){beams.forEach(b=>b.visible=false);return}if(Q&&!Q.fin&&!Q.reward&&Q.q.steps[Q.i]&&Q.q.steps[Q.i].fight){beams.forEach(b=>b.visible=false);$('#act').classList.remove('show');return}if(!Q||!live.walk.on||Q.fin){beams.forEach(b=>b.visible=false);return}
  const q=Q.q,P=live.walk.p;let tg=[];
  if(!Q.reward){if(q.hunt)q.steps.forEach((st,j)=>{if(!Q.found.has(j))tg.push([st,j])});else tg=[[q.steps[Q.i],Q.i]]}
  beams.forEach((b,k)=>{const e=tg[k];b.visible=!!e;if(e){b.position.set(...e[0].p);b.children[1].scale.setScalar(1+.25*Math.sin(t*3));b.children[1].material.opacity=.6+.3*Math.sin(t*3)}});
  if(!tg.length)return;
  let best=null,bd=1e9;for(const [st,j] of tg){const d=Math.hypot(st.p[0]-P.x,st.p[2]-P.z);if(d<bd){bd=d;best=[st,j]}}
  const [st,j]=best;
  if(inRange(st,P)){if(q.hunt){Q.found.add(j);complete(st);return}
    if(st.a){if(lastAct!==st.a){$('#act').textContent=st.a;lastAct=st.a}$('#act').classList.add('show')}else{complete(st);return}}
  else $('#act').classList.remove('show');
  const fx=-Math.sin(live.walk.yaw),fz=-Math.cos(live.walk.yaw),rx=Math.cos(live.walk.yaw),rz=-Math.sin(live.walk.yaw),dx=st.p[0]-P.x,dz=st.p[2]-P.z;
  $('#qArrow').style.transform=`rotate(${Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz)*180/Math.PI}deg)`;
  const dy=st.p[1]-P.y,txt=(q.hunt?st.t+': ':'')+'עוד '+Math.round(bd)+' אמה'+(dy>2?' · למעלה':dy<-2?' · למטה':'');
  if(txt!==lastDist){$('#qDist').textContent=txt;lastDist=txt}}
const _exit=live.exitWalk;

export {QUESTS,chime,complete,doneQ,el,nextQ,questTick,renderQ,startQuest};
