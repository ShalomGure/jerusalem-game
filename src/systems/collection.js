// Collection: 24 things to find around the city and the Temple, in three sets, and an album that fills up.
// Coins are found lying in the streets. Temple vessels and people are cards that tell about them,
// found near the place they belong to. Progress is saved in the browser ('temple-album').
// A finished set gives a gold seal; the first finished set opens the gold compass (an arrow to a
// missing item, picked in the album); all 24 give a certificate.
// Cost: a few small meshes per item, shown only when the player walks within VIS cubits of it.
import * as THREE from 'three';
import {$} from '../core/util.js';
import {scene} from '../core/renderer.js';
import {chime,el} from './missions.js';
import {enterWalk} from '../player/walk.js';
import {qBtn} from '../ui/controls.js';
import {live,expose} from '../core/live.js';
expose({colCard,colMini,get COL_ITEMS(){return ITEMS},get COL_SETS(){return SETS}});

/* ---------- the items ---------- */
const SETS=[
 {id:'coins',n:'מטבעות עתיקים',all:'כל 8 המטבעות',seal:'חותם הזהב של המטבעות',d:'מטבעות שנפלו לאנשים ברחובות. מהחשמונאים ועד המרד הגדול.'},
 {id:'vessels',n:'כלי המקדש',all:'כל 8 כלי המקדש',seal:'חותם הזהב של כלי המקדש',d:'את הכלים עצמם אי אפשר לקחת. ליד כל כלי מחכה קלף שמספר עליו.'},
 {id:'people',n:'קלפי דמויות',all:'כל 8 הדמויות',seal:'חותם הזהב של הדמויות',d:'אנשים אמיתיים שחיו בירושלים בימי הבית השני. הקלף שלהם מחכה במקום שקשור אליהם.'}];
// p: where it lies (checked walkable). ic: drawing for the album. m: metal of a coin.
const ITEMS=[
 {id:'c_hyrc',set:'coins',m:'b',ic:'horns',n:'פרוטה של יוחנן הורקנוס',p:[-570,-5.57,40],h:'ליד ארמון החשמונאים, מעל האקסיסטוס.',
  f:'יוחנן הורקנוס, הכוהן הגדול מבית חשמונאי, טבע פרוטות קטנות מנחושת. כתוב עליהן בכתב עברי עתיק "יהוחנן הכהן הגדול וחבר היהודים", ובצד השני שתי קרני שפע ורימון ביניהן.',s:'מטבעות החשמונאים (ממצא ארכאולוגי)'},
 {id:'c_yannai',set:'coins',m:'b',ic:'anchor',n:'פרוטה של אלכסנדר ינאי',p:[-515,-6.21,0],h:'על גשר וילסון, בדרך מהעיר העליונה להר הבית.',
  f:'המלך ינאי טבע פרוטות שעליהן עוגן בצד אחד וכוכב בצד השני. בין קרני הכוכב כתוב "יהונתן המלך". אלה מהמטבעות הנפוצים ביותר מימי הבית השני.',s:'מטבעות אלכסנדר ינאי (ממצא ארכאולוגי)'},
 {id:'c_antig',set:'coins',m:'b',ic:'menorah',n:'פרוטת המנורה של אנטיגונוס',p:[-505,-11.62,-159],h:'בשוק הצמר, בצפון העיר.',
  f:'מתתיהו אנטיגונוס, המלך האחרון מבית חשמונאי, טבע את המטבע היחיד מימי הבית השני שיש עליו מנורת שבעת הקנים. הוא נלחם בהורדוס, ובשנת 37 לפני הספירה הורדוס כבש את ירושלים.',s:'מטבע מתתיהו אנטיגונוס (ממצא ארכאולוגי); קדמוניות היהודים יד, טז'},
 {id:'c_herod',set:'coins',m:'b',ic:'tripod',n:'מטבע של הורדוס המלך',p:[-268,-72.57,125],h:'ברחוב ההרודיאני, לאורך הכותל המערבי.',
  f:'על מטבעות הורדוס כתוב ביוונית "של המלך הורדוס". על רובם אין פנים של אדם, כדי לא לפגוע ביהודים. על המטבע הזה יש חצובה, כלי עם שלוש רגליים. בחפירות לאורך הכותל נמצאו מטבעות רבים.',s:'מטבעות הורדוס (ממצא ארכאולוגי)'},
 {id:'c_tyre',set:'coins',m:'s',ic:'eagle',n:'שקל צורי',p:[52,0.1,200],h:'בסטיו המלכותי, ליד השולחנות של מחליפי הכסף.',
  f:'מטבע כסף מהעיר צור, ועליו נשר. את כסף המקדש נתנו דווקא בשקל הזה, כי הכסף שלו טהור ומשקלו מדויק. לפני פסח ישבו השולחנים במקדש והחליפו לאנשים כסף.',s:'בכורות ח:ז; שקלים א:ג'},
 {id:'c_pilate',set:'coins',m:'b',ic:'lituus',n:'פרוטה של פונטיוס פילטוס',p:[-90,-93.75,700],h:'ברחוב המדורג, בין השילוח להר הבית.',
  f:'פונטיוס פילטוס, הנציב הרומי, טבע פרוטות שעליהן מקל מעוקל של כוהני רומא. מתחת לרחוב המדורג נמצאו מטבעות כאלה, ובזכותם יודעים שהרחוב נבנה בימיו, בשנות ה־30 לספירה.',s:'חפירות עיר דוד (ריי ושוקרון), 2004–2019'},
 {id:'c_agrippa',set:'coins',m:'b',ic:'canopy',n:'פרוטה של אגריפס הראשון',p:[25,-55.41,-492],h:'ליד בריכות בית חסדא, בצפון העיר.',
  f:'אגריפס הראשון, הנכד של הורדוס, טבע פרוטה שעליה סוכך, מין שמשייה של מלך, ובצד השני שלוש שיבולים. הוא גם התחיל לבנות את החומה השלישית בצפון העיר.',s:'מטבע אגריפס הראשון (ממצא ארכאולוגי); מלחמות היהודים ה, ד:ב'},
 {id:'c_revolt',set:'coins',m:'s',ic:'chalice',n:'שקל המרד הגדול',p:[-380,-70.51,330],h:'ליד בית קתרוס, בעיר העליונה.',
  f:'בימי המרד ברומאים, בשנים 66–70, טבעו היהודים בירושלים שקלי כסף משלהם. כתוב עליהם "שקל ישראל" ו"ירושלים הקדושה", ועליהם גביע וענף עם שלושה רימונים. בבית קתרוס, "הבית השרוף", נמצאו מטבעות מימי המרד.',s:'מטבעות המרד הגדול (ממצא ארכאולוגי); חפירות הבית השרוף'},
 {id:'v_menorah',set:'vessels',ic:'menorah',n:'המנורה',p:[-137,22,-127],h:'בתוך ההיכל, בצד הדרומי.',
  f:'מנורת זהב עם שבעה קנים, שנעשתה מחתיכת זהב אחת. בכל בוקר ובכל ערב כוהן הטיב את הנרות. היא עמדה בדרום ההיכל.',s:'שמות כה:לא–לז; תמיד ג:ט'},
 {id:'v_table',set:'vessels',ic:'table',n:'שולחן לחם הפנים',p:[-137,22,-139],h:'בתוך ההיכל, בצד הצפוני.',
  f:'על שולחן מצופה זהב היו מונחים שנים עשר לחמים בשתי שורות. בכל שבת החליפו אותם בלחם חדש, ואת הלחם הישן אכלו הכוהנים.',s:'ויקרא כד:ה–ט; מנחות יא:ז'},
 {id:'v_altar',set:'vessels',ic:'altar',n:'מזבח הזהב',p:[-129,22,-136],h:'באמצע ההיכל, בין המנורה לשולחן.',
  f:'מזבח קטן מצופה זהב, שעליו הקטירו קטורת בבוקר ובערב. הכוהנים הפילו גורל מי יקטיר, וכל כוהן זכה בזה רק פעם אחת בחייו.',s:'שמות ל:א–ח; יומא ב:ד'},
 {id:'v_kiyor',set:'vessels',ic:'kiyor',n:'הכיור',p:[-97,16,-123],h:'בעזרת הכוהנים, בין האולם למזבח.',
  f:'כיור נחושת גדול. כל כוהן רחץ ממנו ידיים ורגליים לפני העבודה. בן קטין עשה לו שנים עשר ברזים, כדי ששנים עשר כוהנים יוכלו לרחוץ בבת אחת.',s:'שמות ל:יח–כא; יומא ג:י'},
 {id:'v_machta',set:'vessels',ic:'shovel',n:'מחתת הכסף',p:[-58,25,-138],h:'בראש המזבח הגדול. עולים לשם בכבש.',
  f:'בכל בוקר עלה כוהן לראש המזבח, חתה במחתה של כסף מן האפר שבאמצע המזבח, ירד והניח אותו ליד הכבש. זו "תרומת הדשן".',s:'תמיד א:ד; ויקרא ו:ג'},
 {id:'v_magrefa',set:'vessels',ic:'rake',n:'המגרפה',p:[-80,16,-146],h:'בין האולם למזבח, בצד הצפוני.',
  f:'כלי גדול שזרקו אותו על הרצפה בין האולם למזבח. הקול שלו היה כל כך חזק, שלפי המשנה שמעו אותו עד יריחו! כשהכוהנים והלויים שמעו אותו, ידעו שהגיע הזמן להיכנס ולשיר.',s:'תמיד ג:ח, ה:ו'},
 {id:'v_trumpets',set:'vessels',ic:'trumpets',n:'חצוצרות הכסף',p:[-226,0.1,224],h:'בפינה הדרומית־מערבית של הר הבית.',
  f:'כוהנים תקעו בחצוצרות כסף כשפתחו את השערים, בזמן הקרבנות ובכניסת השבת. בפינה הזאת נמצאה אבן שכתוב עליה "לבית התקיעה", המקום שבו עמד הכוהן שתקע כדי להודיע לעם שהשבת נכנסת.',s:'במדבר י:א–י; סוכה ה:ה; מלחמות היהודים ד, ט:יב'},
 {id:'v_flask',set:'vessels',ic:'flask',n:'צלוחית הזהב',p:[30,-100.62,770],h:'בבריכת השילוח, בעיר התחתונה.',
  f:'בכל בוקר של חג סוכות מילא כוהן צלוחית של זהב במי השילוח, ועלה איתה למקדש כדי לשפוך את המים על המזבח. זה "ניסוך המים".',s:'סוכה ד:ט'},
 {id:'p_herod',set:'people',e:'👑',n:'הורדוס המלך',p:[-890,28.72,110],h:'בארמון המלך, בקצה המערבי של העיר העליונה.',
  f:'הורדוס היה מלך יהודה בחסות רומא. הוא בנה את הר הבית הגדול, את הארמון הזה ואת המגדלים. אמרו: "מי שלא ראה בניין הורדוס, לא ראה בניין נאה מימיו". אבל הוא גם היה מלך אכזרי וחשדן.',s:'בבא בתרא ד.; קדמוניות היהודים טו'},
 {id:'p_nikanor',set:'people',e:'🚪',n:'ניקנור מאלכסנדריה',p:[-24,13.5,-126],h:'ליד השער שבראש 15 המעלות.',
  f:'ניקנור הביא באונייה דלתות נחושת לשער. סערה כמעט הטביעה את האונייה, והמלחים זרקו לים דלת אחת. כשרצו לזרוק את השנייה, ניקנור לא הסכים, והים נרגע. בנמל עכו הדלת שנזרקה צפה מתחת לאונייה.',s:'יומא ג:י; יומא לח.'},
 {id:'p_helena',set:'people',e:'🪔',n:'הילני המלכה',p:[-100,22,-128],h:'באולם, מול הפתח של ההיכל.',
  f:'הילני הייתה מלכת חדייב, ממלכה רחוקה במזרח, והצטרפה לעם ישראל. היא תרמה נברשת של זהב שנתלתה מעל פתח ההיכל. בשנת רעב היא קנתה תבואה במצרים ותאנים בקפריסין, וחילקה אותן לרעבים בירושלים.',s:'יומא ג:י; קדמוניות היהודים כ, ב:ה'},
 {id:'p_agrippa',set:'people',e:'🧺',n:'אגריפס המלך',p:[-110,0.1,150],h:'ברחבת הר הבית, מעל שערי חולדה.',
  f:'גם המלך הביא ביכורים כמו כל אחד מהעם: "אפילו אגריפס המלך נוטל הסל על כתפו ונכנס, עד שמגיע לעזרה".',s:'ביכורים ג:ד'},
 {id:'p_hillel',set:'people',e:'📜',n:'הלל הזקן',p:[-66,16,-178],h:'בצפון העזרה, במקום שבו שוחטים את קרבן הפסח.',
  f:'הלל עלה מבבל ולמד תורה, והיה עני מאוד. פעם ערב פסח יצא בשבת, ואף אחד לא זכר אם מקריבים את הפסח בשבת. הלל הראה שכן, ומינו אותו לנשיא. הוא לימד: "מה ששנוא עליך, אל תעשה לחברך".',s:'פסחים סו.; שבת לא.'},
 {id:'p_rybz',set:'people',e:'📖',n:'רבן יוחנן בן זכאי',p:[-150,16,-86],h:'בעזרה, בצל ההיכל, בצד הדרומי.',
  f:'רבן יוחנן בן זכאי ישב בצל ההיכל ולימד את תלמידיו. בזמן המצור הוא יצא מירושלים בתוך ארון, וביקש מהרומאים את העיר יבנה ואת חכמיה, כדי שהתורה תמשיך גם אחרי החורבן.',s:'פסחים כו.; גיטין נו.'},
 {id:'p_yosef',set:'people',e:'🪶',n:'יוסף בן מתתיהו',p:[-960,33.37,-70],h:'ליד שלושת המגדלים של הורדוס.',
  f:'יוסף בן מתתיהו היה כוהן ומפקד בגליל בזמן המרד, ונפל בשבי הרומאים. הוא כתב את "מלחמות היהודים" ותיאר בו את ירושלים, את המגדלים ואת המקדש. הרבה ממה שבנינו כאן בנוי לפי התיאור שלו.',s:'מלחמות היהודים ה, ד–ה'},
 {id:'p_choni',set:'people',e:'⭕',n:'חוני המעגל',p:[-293,-84.54,397],h:'בשוק, ברחוב שמתחת להר הבית.',
  f:'פעם לא ירד גשם, וביקשו מחוני שיתפלל. הוא עשה עיגול, עמד בתוכו ואמר שלא יצא ממנו עד שירד גשם. ירד גשם, ואז ירד יותר מדי! חוני אמר: "צאו וראו אם נמחתה אבן הטועים". על האבן הזאת הכריזו בירושלים על חפצים שנמצאו, כמו שאתם מוצאים כאן.',s:'תענית ג:ח; בבא מציעא כח:'}];
const BYID=Object.fromEntries(ITEMS.map(i=>[i.id,i]));

/* ---------- saved progress ---------- */
const KEY='temple-album';
let S={f:{},seal:{},cert:0,name:''};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');if(o&&typeof o==='object')S=Object.assign(S,o);S.f=S.f||{};S.seal=S.seal||{}}catch(_){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}}
const has=id=>!!S.f[id];
const setItems=sid=>ITEMS.filter(i=>i.set===sid);
const setCount=sid=>setItems(sid).filter(i=>has(i.id)).length;
const total=()=>ITEMS.filter(i=>has(i.id)).length;
const compassOn=()=>SETS.some(s=>S.seal[s.id]);

/* ---------- 3D markers ---------- */
const VIS=70,PICK=2.6;
const haloTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'rgba(255,240,190,1)');r.addColorStop(.35,'rgba(255,214,120,.55)');r.addColorStop(1,'rgba(255,200,90,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const haloMat=new THREE.SpriteMaterial({map:haloTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
const colMat=new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const colGeo=new THREE.CylinderGeometry(.28,.28,7,10,1,true).translate(0,3.5,0);
const coinGeo=new THREE.CylinderGeometry(.42,.42,.08,22).rotateX(Math.PI/2);
const cardGeo=new THREE.BoxGeometry(.72,1,.04),frameGeo=new THREE.BoxGeometry(.84,1.12,.03);
const MAT={b:new THREE.MeshStandardMaterial({color:0xb3783f,metalness:.85,roughness:.35,emissive:0x4a2a10}),
  s:new THREE.MeshStandardMaterial({color:0xd8d8dc,metalness:.9,roughness:.3,emissive:0x3a3a40}),
  card:new THREE.MeshStandardMaterial({color:0xf3e2b8,roughness:.8,emissive:0x5a4a2a}),
  vessels:new THREE.MeshStandardMaterial({color:0xe2b552,metalness:.8,roughness:.3,emissive:0x5a3c08}),
  people:new THREE.MeshStandardMaterial({color:0x4f6fa8,metalness:.3,roughness:.5,emissive:0x16243e})};
const MK=new Map();
ITEMS.forEach(it=>{const g=new THREE.Group();g.position.set(it.p[0],it.p[1],it.p[2]);const spin=new THREE.Group();spin.position.y=1.5;
  if(it.set==='coins')spin.add(new THREE.Mesh(coinGeo,MAT[it.m]));
  else{const fr=new THREE.Mesh(frameGeo,MAT[it.set]);fr.position.z=-.03;spin.add(new THREE.Mesh(cardGeo,MAT.card),fr)}
  const halo=new THREE.Sprite(haloMat);halo.scale.setScalar(2.6);halo.position.y=1.5;
  g.add(spin,halo,new THREE.Mesh(colGeo,colMat));g.visible=false;g.userData.spin=spin;g.userData.halo=halo;g.userData.ph=it.p[0]*.37+it.p[2]*.11;
  scene.add(g);MK.set(it.id,g)});

/* ---------- drawings for the album ---------- */
const NS='http://www.w3.org/2000/svg';
const ICON={
 horns:'<path d="M22 39 C13 35 9 25 12 13 M26 39 C35 35 39 25 36 13"/><path d="M9 14 C10 10 15 10 15 14 M33 14 C33 10 38 10 39 14"/><circle cx="24" cy="24" r="4.5"/><path d="M21.5 19.5 L22.5 17 L24 19 L25.5 17 L26.5 19.5"/>',
 anchor:'<circle cx="24" cy="10" r="3"/><path d="M24 13 V38 M17 18 H31 M11 29 C13 37 19 39 24 39 C29 39 35 37 37 29 M11 29 L9 32 M37 29 L39 32"/>',
 menorah:'<path d="M24 12 V36 M16 36 H32 M20 40 H28 M24 36 V40"/><path d="M15 12 C15 26 24 27 24 27 C24 27 33 26 33 12 M10 12 C10 30 24 31 24 31 C24 31 38 30 38 12 M19.5 12 C19.5 22 24 23 24 23 C24 23 28.5 22 28.5 12"/><g fill="currentColor" stroke="none"><circle cx="10" cy="11" r="1.8"/><circle cx="15" cy="11" r="1.8"/><circle cx="19.5" cy="11" r="1.8"/><circle cx="24" cy="11" r="1.8"/><circle cx="28.5" cy="11" r="1.8"/><circle cx="33" cy="11" r="1.8"/><circle cx="38" cy="11" r="1.8"/></g>',
 tripod:'<path d="M13 16 H35 C35 22 30 25 24 25 C18 25 13 22 13 16 Z"/><path d="M17 23 L12 40 M31 23 L36 40 M24 25 V40"/>',
 eagle:'<path d="M24 14 C21 14 20 17 21 19 L14 16 L8 18 L16 22 L12 26 L20 25 L22 32 L19 38 L24 35 L29 38 L26 32 L28 25 L36 26 L32 22 L40 18 L34 16 L27 19 C28 17 27 14 24 14 Z"/><path d="M24 14 L21 12"/>',
 lituus:'<path d="M20 40 L26 18 C28 10 37 10 37 17 C37 22 31 22 31 18 C31 15 34 15 34 17"/>',
 canopy:'<path d="M9 26 C12 15 18 10 24 10 C30 10 36 15 39 26 Z"/><path d="M9 26 V30 M14 26 V30 M19 26 V30 M24 26 V30 M29 26 V30 M34 26 V30 M39 26 V30"/><path d="M24 10 V7"/>',
 chalice:'<path d="M13 12 H35 C35 22 30 27 24 27 C18 27 13 22 13 12 Z"/><path d="M24 27 V35 M16 38 C16 35 32 35 32 38 Z"/><circle cx="15" cy="10" r="1.4"/><circle cx="24" cy="10" r="1.4"/><circle cx="33" cy="10" r="1.4"/>',
 table:'<path d="M8 26 H40 M11 26 V40 M37 26 V40 M11 34 H37"/><path d="M14 26 V22 H22 V26 M26 26 V22 H34 V26 M14 22 V18 H22 V22 M26 22 V18 H34 V22 M14 18 V14 H22 V18 M26 18 V14 H34 V18"/>',
 altar:'<path d="M13 16 H35 V38 H13 Z M13 22 H35 M11 38 H37"/><path d="M13 16 V11 L16 13 M35 16 V11 L32 13"/><path d="M22 10 C20 7 24 6 23 3 M27 10 C25 8 28 7 27 4"/>',
 kiyor:'<path d="M10 16 H38 C38 24 32 28 24 28 C16 28 10 24 10 16 Z"/><path d="M24 28 V34 M14 40 H34 L30 34 H18 Z"/><path d="M13 21 L9 23 M17 25 L14 28 M35 21 L39 23 M31 25 L34 28"/>',
 shovel:'<path d="M10 14 H28 V28 C28 31 26 33 23 33 H15 C12 33 10 31 10 28 Z"/><path d="M28 21 H40"/><path d="M13 19 L25 19"/>',
 rake:'<path d="M10 30 H38 V36 H10 Z M14 30 V24 M19 30 V24 M24 30 V24 M29 30 V24 M34 30 V24"/><path d="M24 30 V8"/>',
 trumpets:'<path d="M9 39 L36 12 M12 42 L39 15" stroke-width="2"/><path d="M36 12 C38 8 42 8 42 8 C42 8 42 12 39 15 Z M9 39 L6 42 M12 42 L9 45"/><path d="M39 39 L12 12 M36 42 L9 15" stroke-width="2"/><path d="M12 12 C10 8 6 8 6 8 C6 8 6 12 9 15 Z"/>',
 flask:'<path d="M20 8 H28 M21 8 V15 C13 18 11 24 11 29 C11 36 17 41 24 41 C31 41 37 36 37 29 C37 24 35 18 27 15 V8"/><path d="M15 29 C18 26 30 26 33 29"/>'};
function iconEl(it,big){const w=document.createElement('div');w.className='ci '+it.set+(it.m?' m'+it.m:'')+(big?' big':'');
  if(it.e){w.appendChild(el('span',it.e,'e'));return w}
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 48 48');s.setAttribute('aria-hidden','true');s.innerHTML='<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+ICON[it.ic]+'</g>';w.appendChild(s);return w}

/* ---------- UI ---------- */
const box=(id,cls)=>{const d=document.createElement('div');d.id=id;if(cls)d.className=cls;document.body.appendChild(d);return d};
const toast=box('colToast');toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
const nav=box('colNav');nav.innerHTML='<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="rgba(226,181,82,.18)"/><path d="M15 4 L23 20 L15 16 L7 20 Z" fill="#e2b552"/></svg><span></span><button type="button" aria-label="הפסקת המצפן">×</button>';
const alb=box('album');alb.setAttribute('role','dialog');alb.setAttribute('aria-modal','true');alb.setAttribute('aria-label','האלבום שלי');
const cel=box('colCel');cel.setAttribute('role','dialog');cel.setAttribute('aria-modal','true');
const btn=(t,f,cls)=>{const b=el('button',t,cls);b.type='button';b.onclick=f;return b};
// chips: in the walking bar and in the main bar
const chips=[];
function mkChip(parent,after){const b=el('button','','chip colchip');b.type='button';b.onclick=()=>openAlbum();if(after&&after.nextSibling)parent.insertBefore(b,after.nextSibling);else parent.appendChild(b);chips.push(b)}
mkChip($('#wchips'),$('#wqBtn'));mkChip($('#chips'),qBtn);
function updChips(){const t='אלבום '+total()+'/'+ITEMS.length;chips.forEach(c=>c.textContent=t)}
updChips();

let tab=SETS[0].id,sel=null,target=null;
function openAlbum(focus){if(focus){const it=BYID[focus];tab=it.set;sel=focus}renderAlbum();alb.classList.add('open');hideToast()}
function closeAlbum(){alb.classList.remove('open');sel=null}
function renderAlbum(){alb.textContent='';const c=el('div',null,'in');alb.appendChild(c);
  const hd=el('div',null,'hd');hd.append(el('h2','האלבום שלי'),btn('×',closeAlbum,'x'));hd.lastChild.setAttribute('aria-label','סגירה');c.appendChild(hd);
  const n=total();c.appendChild(el('p','מצאתם '+n+' מתוך '+ITEMS.length+'. מסתובבים בעיר ובמקדש ומחפשים אור נוצץ. כשמתקרבים, הפריט נכנס לאלבום.','sub'));
  const bar=el('div',null,'pbar');const i=el('i');i.style.width=(n/ITEMS.length*100)+'%';bar.appendChild(i);c.appendChild(bar);
  const tabs=el('div',null,'tabs');tabs.setAttribute('role','tablist');
  SETS.forEach(s=>{const b=btn('',()=>{tab=s.id;sel=null;renderAlbum()},'tab'+(tab===s.id?' on':''));b.setAttribute('role','tab');b.setAttribute('aria-selected',tab===s.id);
    b.append(el('span',s.n,'tn'),el('span',(S.seal[s.id]?'🏅 ':'')+setCount(s.id)+'/8','tc'));tabs.appendChild(b)});c.appendChild(tabs);
  const set=SETS.find(s=>s.id===tab);c.appendChild(el('p',set.d,'sd'));
  if(S.seal[set.id])c.appendChild(el('div','🏅 '+set.seal,'sealb'));
  const grid=el('div',null,'grid');
  setItems(tab).forEach(it=>{const got=has(it.id);const b=btn('',()=>{sel=sel===it.id?null:it.id;renderAlbum()},'slot'+(got?' got':'')+(sel===it.id?' sel':''));
    if(got){b.append(iconEl(it),el('span',it.n,'sn'))}else{b.append(el('div','?','ci none'),el('span','עוד לא נמצא','sn'))}
    b.setAttribute('aria-label',got?it.n:'פריט שעוד לא נמצא');grid.appendChild(b)});
  c.appendChild(grid);
  if(sel){const it=BYID[sel],got=has(it.id),d=el('div',null,'det');
    if(got){d.append(iconEl(it,true),el('h3',it.n),el('p',it.f),el('div','מקור: '+it.s,'src'),el('div','מצאתם אותו: '+it.h,'src'))}
    else{d.append(el('h3','איפה לחפש?'),el('p',it.h));
      if(compassOn()){d.appendChild(btn(target===it.id?'המצפן כבר מכוון לכאן':'🧭 המצפן יוביל אתכם',()=>{startCompass(it.id)},'go'))}
      else d.appendChild(el('div','כשתשלימו סט אחד, תקבלו את מצפן הזהב, והוא יוביל אתכם לפריטים שחסרים.','src'))}
    c.appendChild(d);setTimeout(()=>d.scrollIntoView&&d.scrollIntoView({block:'nearest'}),0)}
  const rw=el('div',null,'rw');rw.appendChild(el('h3','פרסים'));
  const ul=el('ul');SETS.forEach(s=>ul.appendChild(el('li',(S.seal[s.id]?'🏅 ':'○ ')+s.seal+(S.seal[s.id]?'':' · משלימים את '+s.all))));
  ul.appendChild(el('li',(compassOn()?'🧭 ':'○ ')+'מצפן הזהב'+(compassOn()?': בוחרים פריט שחסר, והחץ מוביל אליו':' · נפתח כשמשלימים סט ראשון')));
  ul.appendChild(el('li',(n>=ITEMS.length?'📜 ':'○ ')+'תעודת חוקרי ירושלים · מוצאים את כל 24'));rw.appendChild(ul);
  if(n>=ITEMS.length)rw.appendChild(btn('לתעודה שלי',()=>{closeAlbum();showCert()},'go'));
  c.appendChild(rw);
  const rs=el('div',null,'reset');let arm=false;const rb=btn('להתחיל את האוסף מחדש',()=>{if(!arm){arm=true;rb.textContent='בטוח? כל מה שמצאתם יימחק. הקישו שוב כדי למחוק';return}
    S={f:{},seal:{},cert:0,name:S.name};save();stopCompass();updChips();refreshVis(true);renderAlbum()},'rst');rs.appendChild(rb);c.appendChild(rs)}
alb.addEventListener('click',e=>{if(e.target===alb)closeAlbum()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&alb.classList.contains('open'))closeAlbum()});

// toast after finding something
let toastT=null;
function showToast(it){toast.textContent='';const set=SETS.find(s=>s.id===it.set);const b=btn('',()=>openAlbum(it.id),'tb');
  b.append(iconEl(it),el('span',null,'tt'));b.lastChild.append(el('b','מצאתם! '+it.n),el('span',set.n+': '+setCount(it.set)+' מתוך 8 · לחצו לאלבום'));toast.appendChild(b);
  toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(hideToast,6000)}
function hideToast(){toast.classList.remove('show')}

// celebrations (wait until no other window is open)
const pending=[];
function modalOpen(){return !!document.querySelector('#tr.open,#missions.open,#album.open,#colCel.open,#modes.open,#about.open,#duelCard.open')||(document.body.classList.contains('talking')&&live.talkN!=='info')}
function fanfare(){chime();setTimeout(chime,380);setTimeout(chime,760)}
function showSeal(sid,first){const s=SETS.find(x=>x.id===sid);cel.textContent='';const c=el('div',null,'card');
  c.append(el('div','🏅','gem'),el('h3','השלמתם את הסט: '+s.n+'!'),el('p','קיבלתם את '+s.seal+'. הוא מחכה לכם באלבום.'));
  const row=el('div',null,'row');setItems(sid).forEach(it=>row.appendChild(iconEl(it)));c.appendChild(row);
  if(first)c.appendChild(el('p','🧭 ועוד פרס: מצפן הזהב! באלבום בוחרים פריט שעוד חסר, וחץ מוביל אתכם אליו.','big'));
  const left=SETS.filter(x=>!S.seal[x.id]).length;c.appendChild(el('p',left?'נשארו עוד '+left+(left===1?' סט':' סטים')+' לאסוף.':'אספתם הכול! עכשיו מקבלים תעודה.','small'));
  const bt=el('div',null,'btns');bt.append(btn('לאלבום',()=>{cel.classList.remove('open');openAlbum()},'go'),btn(left?'להמשיך לחפש':'לתעודה',()=>{cel.classList.remove('open');if(!left)showCert()},'alt'));c.appendChild(bt);
  cel.appendChild(c);cel.classList.add('open');fanfare()}
function showCert(){let nm=S.name;if(!nm){try{nm=(JSON.parse(localStorage.getItem('temple-trail')||'{}')||{}).name||''}catch(_){}}
  cel.textContent='';const c=el('div',null,'card cert');c.append(el('div','📜','gem'),el('h3','תעודת חוקרי ירושלים'),el('p','כתבו את השם שלכם:'));
  const inp=document.createElement('input');inp.type='text';inp.maxLength=30;inp.value=nm||'';inp.setAttribute('aria-label','השם שלכם');c.appendChild(inp);
  c.appendChild(btn('לקבל תעודה',()=>{S.name=inp.value.trim();S.cert=1;save();cel.textContent='';const d=el('div',null,'card cert');
    d.append(el('div','📜','gem'),el('h3','תעודת חוקרי ירושלים'),el('p','מעידים בזה ש'+(S.name||'החוקר או החוקרת')+' מצאו בירושלים 8 מטבעות עתיקים, 8 כלי מקדש ו־8 דמויות, ולמדו מה מספרים עליהם המקורות.','big'));
    const row=el('div',null,'row');ITEMS.forEach(it=>row.appendChild(iconEl(it)));d.appendChild(row);d.appendChild(el('div','🏅 🏅 🏅','seals'));
    d.appendChild(btn('סיום',()=>cel.classList.remove('open'),'go'));cel.appendChild(d);fanfare()},'go'));
  c.appendChild(btn('אחר כך',()=>cel.classList.remove('open'),'alt'));cel.appendChild(c);cel.classList.add('open')}

/* ---------- the gold compass ---------- */
function startCompass(id){target=id;closeAlbum();if(!live.walk.on)enterWalk();nav.classList.add('on');nav.querySelector('span').textContent=BYID[id].n;lastNav=''}
function stopCompass(){target=null;nav.classList.remove('on')}
nav.querySelector('button').onclick=stopCompass;

/* ---------- finding ---------- */
function collect(it){if(has(it.id))return;S.f[it.id]=Date.now();const g=MK.get(it.id);g.visible=false;
  if(target===it.id)stopCompass();
  const first=!compassOn();let sealNow=null;if(setCount(it.set)===8&&!S.seal[it.set]){S.seal[it.set]=1;sealNow=it.set}
  save();updChips();chime();showToast(it);if(sealNow)pending.push(()=>showSeal(sealNow,first));
  if(total()===ITEMS.length&&!S.cert)pending.push(()=>showCert());
  if(alb.classList.contains('open'))renderAlbum()}
// what is visible: only while walking, only in peace time (the war chapters change the city), only near
let visT=0,lastNav='';const near=[];
function blockedNow(){return !live.walk.on||live.WAR>0||(live.SG&&live.SG.on)}
function refreshVis(force){near.length=0;const off=blockedNow(),P=live.walk.p;
  ITEMS.forEach(it=>{const g=MK.get(it.id);const v=!off&&!has(it.id)&&Math.abs(it.p[0]-P.x)<VIS&&Math.abs(it.p[2]-P.z)<VIS&&Math.hypot(it.p[0]-P.x,it.p[2]-P.z)<VIS;if(g.visible!==v)g.visible=v;if(v)near.push(it)})}
function colTick(dt,t){if(t-visT>.3){visT=t;refreshVis()}
  if(!near.length&&!target){if(pending.length&&!modalOpen())pending.shift()();return}
  const P=live.walk.p;
  for(const it of near){const g=MK.get(it.id),sp=g.userData.spin,ph=g.userData.ph;sp.rotation.y=t*1.6+ph;sp.position.y=1.5+Math.sin(t*2.2+ph)*.15;
    g.userData.halo.scale.setScalar(2.4+.35*Math.sin(t*3+ph));
    if(!live.walk.cine&&Math.hypot(it.p[0]-P.x,it.p[2]-P.z)<PICK&&Math.abs(it.p[1]-P.y)<3)collect(it)}
  if(pending.length&&!modalOpen())pending.shift()();
  if(target&&live.walk.on){const it=BYID[target],fx=-Math.sin(live.walk.yaw),fz=-Math.cos(live.walk.yaw),rx=Math.cos(live.walk.yaw),rz=-Math.sin(live.walk.yaw),dx=it.p[0]-P.x,dz=it.p[2]-P.z;
    nav.firstChild.style.transform=`rotate(${Math.round(Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz)*180/Math.PI)}deg)`;
    const dy=it.p[1]-P.y,txt=it.n+' · עוד '+Math.round(Math.hypot(dx,dz))+' אמה'+(dy>2.5?' · למעלה':dy<-2.5?' · למטה':'');if(txt!==lastNav){nav.querySelector('span').textContent=txt;lastNav=txt}}}
// minimap: sparkles near you, and the compass target at the edge
function colMini(g,X,Z,W){if(blockedNow())return;g.fillStyle='#fff2b0';g.strokeStyle='#8a5a12';g.lineWidth=1;
  for(const it of near){const x=X(it.p[0]),z=Z(it.p[2]);g.beginPath();g.arc(x,z,3,0,7);g.fill();g.stroke()}
  if(target){const it=BYID[target];g.fillStyle='#e2b552';g.beginPath();g.arc(Math.max(4,Math.min(W-4,X(it.p[0]))),Math.max(4,Math.min(W-4,Z(it.p[2]))),4.5,0,7);g.fill();g.stroke()}}

/* ---------- card in the game list ---------- */
function colCard(L){L.appendChild(el('h3','אוסף ואלבום','sec'));const a=el('article');a.classList.add('colc');const h=el('h3','האלבום של ירושלים');if(total()===ITEMS.length)h.appendChild(el('span','הושלם ✓','st'));
  a.append(h,el('p','24 אוצרות מפוזרים בעיר ובמקדש: 8 מטבעות עתיקים, 8 כלי מקדש ו־8 דמויות. מוצאים, ממלאים את האלבום ומקבלים חותמי זהב. מצאתם עד עכשיו '+total()+'.'));
  const bt=el('div',null,'btns');bt.append(btn('לפתוח את האלבום',()=>{$('#missions').classList.remove('open');openAlbum()}),btn('לצאת לחפש',()=>{$('#missions').classList.remove('open');if(!live.walk.on)enterWalk()},'alt'));a.appendChild(bt);L.appendChild(a)}

export {ITEMS,SETS,colTick,openAlbum};
