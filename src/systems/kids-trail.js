// Kids mission trail: a day of Sukkot.
import * as THREE from 'three';
import {$} from '../core/util.js';
import {scene} from '../core/renderer.js';
import {M} from '../world/materials.js';
import {H} from '../world/terrain.js';
import {MIKVEH_Y} from '../world/landmark-houses.js';
import {groundAt,tp} from '../player/walk.js';
import {chime,el,nextQ,renderQ,startQuest} from './missions.js';
import {npcPos} from './npc-quests.js';
import {live,expose} from '../core/live.js';
expose({trRun,trRender,trCard});

/* ---------- kids mission trail: יום של סוכות ---------- */
const TRN=11,TRK='temple-trail';
const TRQ=(q,o,c,h,x,s)=>({q,o,c,h,x,s});
const TRAIL={id:'trail',trail:true,n:'יום של סוכות',time:9,start:[40,H(40,758),758,Math.PI],steps:[
 {m:0,t:'מצאו את מרים',d:'מרים מחכה ליד בריכת השילוח. לכו בעקבות עמוד האור.',p:npcPos('miriam'),r:4.5,a:'דברו עם מרים',who:'מרים',
  say:'שלום! אני מרים. היום חג סוכות, וכל העם עולה לרגל לבית המקדש. גם אתם? מצוין! אבל קודם, חידה קטנה.',
  rid:[TRQ('אני יוצא ממעיין הגיחון, עובר בנקבה ארוכה מתחת לעיר, וממלא את הבריכה הזאת. מה אני?',['מים','יין','שמן'],0,'הסתכלו מה יש בבריכה','חזקיהו המלך חצב נקבה שמביאה את מי הגיחון אל בריכת השילוח.','דברי הימים ב לב:ל')],
  gift:{e:'🏺',n:'כד חרס',t:'מרים ממלאת לכם כד חרס במים לדרך.'}},
 {m:1,t:'לכו אל יעקב הסוחר',d:'יעקב, האח של מרים, מוכר בשוק שברחוב שמתחת להר הבית. עלו בעקבות עמוד האור.',p:npcPos('sochr'),r:4.5,a:'דברו עם יעקב',who:'יעקב הסוחר',
  say:'אחותי מרים שלחה אתכם? יופי! בסוכות לוקחים ארבעה מינים. יש לי כאן שישה. בחרו את הארבעה הנכונים.',game:'species',
  after:'נכון! עכשיו, לפני שעולים למקדש, טובלים במקווה.'},
 {m:1,t:'טבלו במקווה',d:'המקווה נמצא ברחבה, ממערב לתחתית המדרגות הדרומיות. רדו במדרגות אל המים.',p:[-175,MIKVEH_Y,402],r:5,ym:MIKVEH_Y+2.6,a:'טבילה',
  say:'טבלתם במים. עכשיו אפשר לעלות להר הבית. בדרך, חידה מיעקב:',
  rid:[TRQ('בניין ענק שבנו אותו יותר משמונים שנה, ויש בו אבנים גדולות יותר מבית שלם. מה הוא?',['הר הבית','הבית של יעקב','ארמון בבבל'],0,'עליו עומד המקדש','הורדוס התחיל להרחיב את הר הבית, והבנייה נגמרה רק בימי המלך אגריפס.','בבא בתרא ד.; קדמוניות היהודים כ, ט:ז')],
  gift:{e:'🌿',n:'ארבעת המינים',t:'יעקב נותן לכם אתרוג, לולב, הדסים וערבות.',s:'ויקרא כג:מ'}},
 {m:2,t:'לכו אל חנן הבנאי',d:'חנן עומד למטה, ליד תחתית המדרגות הדרומיות.',p:npcPos('banai'),r:4.5,a:'דברו עם חנן',who:'חנן הבנאי',
  say:'שלום, אני חנן הבנאי! יותר משמונים שנה בנינו את הר הבית, ועוד נשארו כמה אבנים. עזרו לי להשלים את הקיר: כל אבן במקום שלה.',game:'stone',
  rid:[TRQ('השערים שבראש המדרגות האלה נקראים על שם נביאה. איך קוראים להם?',['שערי חולדה','שערי דבורה','שערי מרים'],0,'חיה קטנה שחופרת באדמה','"שני שערי חולדה מן הדרום, משמשים כניסה ויציאה". השם הוא של חולדה הנביאה.','מידות א:ג')],
  gift:{e:'🔨',n:'פטיש קטן',t:'חנן נותן לכם פטיש קטן של בנאי, למזכרת.'}},
 {m:3,t:'עלו בשערי חולדה',d:'עלו במדרגות הדרומיות ועברו במנהרה של שערי חולדה אל הר הבית.',p:[-121,0,236],r:8,y:-.6,
  say:'עברתם במנהרה, ועכשיו אתם על הר הבית! שמעון השולחני יושב בסטיו המלכותי, בצד הדרומי של הר הבית.'},
 {m:3,t:'לכו אל שמעון השולחני',d:'שמעון יושב ליד השולחן שלו בסטיו המלכותי.',p:npcPos('shulchani'),r:4.5,a:'דברו עם שמעון',who:'שמעון השולחני',
  say:'שלום! אני שמעון השולחני. במקדש נותנים רק מטבע אחד: השקל הצורי. איזה מהם הוא?',game:'coin',
  rid:[TRQ('בעזרת נשים עומדות תיבות לתרומה. הן צרות למעלה ורחבות למטה, כמו כלי שתוקעים בו. איך קוראים להן?',['שופרות','כינורות','חצוצרות'],0,'תוקעים בו בראש השנה','התיבות נקראו "שופרות", ועל כל אחת היה כתוב למה הכסף שבה.','שקלים ו:ה')],
  gift:{e:'🪙',n:'שקל צורי',t:'שמעון נותן לכם שקל צורי. שימו אותו בשופר של העצים למזבח.',s:'בכורות ח:ז'}},
 {m:4,t:'מצאו את השופרות',d:'עלו לעזרת נשים. השופרות עומדים לאורך הכותל הצפוני שלה.',p:[55,6,-191],r:9,y:5.5,a:'נתינת המטבע',
  say:'הנה השופרות! על כל אחד כתוב למה הכסף. שמעון ביקש לשים את המטבע בשופר של העצים למזבח.',game:'box',
  rid:[TRQ('כמה שופרות עמדו במקדש?',['7','13','24'],1,'יותר מעשר ופחות מעשרים','"שלוש עשרה שופרות היו במקדש".','שקלים ו:א, ו:ה')],
  gift:{e:'✋',n:'חותמת "נתתי"',t:'נתתם תרומה למקדש. הלויים מחכים לכם.'}},
 {m:5,t:'לכו אל יהונתן הלוי',d:'יהונתן עומד בעזרת נשים, ליד המעלות שעולות אל שער ניקנור.',p:npcPos('levi'),r:4.5,a:'דברו עם יהונתן',who:'יהונתן הלוי',
  say:'אני יהונתן הלוי, מן המשוררים. בחג אנחנו מנגנים על המעלות. הקשיבו ונגנו אחריי!',game:'music',
  rid:[TRQ('כמה מעלות עולות מעזרת נשים אל שער ניקנור?',['10','15','18'],1,'כמו שירי המעלות שבתהלים','"חמש עשרה מעלות", כנגד חמישה עשר שירי המעלות. עליהן עמדו הלויים וניגנו.','מידות ב:ה; סוכה ה:ד')],
  gift:{e:'🎵',n:'תו זהב',t:'יהונתן נותן לכם תו של זהב, כי ניגנתם יפה.'}},
 {m:6,t:'עלו אל עזרת ישראל',d:'עלו ב־15 המעלות ועברו בשער ניקנור. עמדו מול המזבח.',p:[-24,13.5,-132.5],r:5,y:13,a:'הסתכלו על המזבח',cine:[[-26,25,-132.5],[-56,22,-132]],who:'אלעזר הכוהן',
  say:'שלום, אני אלעזר הכוהן. סביב המזבח זקפו ערבות ארוכות, וראשיהן נוטים מעל המזבח. בכל יום של סוכות מקיפים את המזבח פעם אחת, וביום השביעי שבע פעמים. בואו ננענע יחד את הלולב!',game:'lulav',
  rid:[TRQ('מה אומרים כשמקיפים את המזבח?',["אנא ה' הושיעה נא",'שבת שלום','בוקר טוב'],0,'זו בקשה: שה׳ יושיע אותנו','"בכל יום מקיפים את המזבח פעם אחת, ואומרים: אנא ה׳ הושיעה נא".','סוכה ד:ה')],
  gift:{e:'🍃',n:'עלה ערבה',t:'אלעזר נותן לכם עלה מן הערבות של המזבח.'}},
 {m:7,t:'גפן הזהב',d:'הישארו בעזרת ישראל והסתכלו על פתח ההיכל.',p:[-24,13.5,-132.5],r:6,y:13,a:'הסתכלו על הגפן',cine:[[-50,30,-132.5],[-104,24,-132.5]],who:'אלעזר הכוהן',
  say:'מעל פתח ההיכל תלויה גפן של זהב. מי שרוצה לתרום מביא עלה או גרגר של זהב, והכוהנים תולים אותו על הגפן. אני תולה עכשיו גרגר קטן בשבילכם.',
  rid:[TRQ('על גפן הזהב תלו עלים, גרגרים ו...?',['אשכולות','קוצים','נוצות'],0,'כמו של הענבים שקונים בשוק','"מי שהוא מתנדב עלה או גרגר או אשכול, מביא ותולה בה".','מידות ג:ח'),
       TRQ('עכשיו לכו אל נתן. הוא בא לחג מארץ רחוקה, שבה גלו היהודים בימי נבוכדנאצר. מאיפה הוא?',['בבל','מצרים','רומא'],0,'שם זורמים הנהרות חידקל ופרת','יהודי בבל שלחו בכל שנה לירושלים את כסף מחצית השקל.','קדמוניות היהודים יח, ט:א')],
  gift:{e:'🍇',n:'גרגר זהב',t:'הגרגר שלכם תלוי עכשיו על גפן הזהב.'}},
 {m:8,t:'לכו אל נתן מבבל',d:'צאו מן העזרה ולכו אל הרחבה המזרחית של הר הבית.',p:npcPos('olah'),r:4.5,a:'דברו עם נתן',who:'נתן מבבל',toTime:18,
  say:'שלום, אני נתן מבבל! השמש שוקעת, ובלילה תהיה שמחת בית השואבה. בשביל המנורות הגדולות צריך פתילות. עזרו לי לאסוף ארבע פתילות שנפלו כאן ברחבה.'},
 ...[[132,0,52],[110,0,74],[140,0,72],[104,0,48]].map((p,k)=>({m:8,quick:k+1,t:'אספו פתילה '+(k+1)+' מתוך 4',d:'הפתילות פזורות ברחבה, ליד נתן. לכו אל עמוד האור.',p,r:3})),
 {m:8,t:'חזרו אל נתן',d:'יש לכם ארבע פתילות. תנו אותן לנתן.',p:npcPos('olah'),r:4.5,a:'מסירה לנתן',who:'נתן מבבל',toTime:20.5,
  say:'כל הכבוד, אספתם את כולן! עכשיו כבר לילה. לפני שנלך לעזרת נשים, חידה:',
  rid:[TRQ('ממה עשו את הפתילות של מנורות בית השואבה?',['מבגדי כוהנים ישנים','מנוצות של יונים','מעלי לולב'],0,'במקדש לא זורקים בגד שכבר שימש בעבודה','"מבלאי מכנסי כוהנים ומהמייניהם היו מפקיעים, ובהם היו מדליקים".','סוכה ה:ג')],
  gift:{e:'🧵',n:'פתילה',t:'נתן נותן לכם פתילה אחת להביא לכוהנים.'}},
 {m:9,t:'לכו אל מנורות הזהב',d:'בלילה, בעזרת נשים, עומדות מנורות זהב גבוהות. הביאו אליהן את הפתילה.',p:[52,6,-132.5],r:14,y:5.5,a:'מסירת הפתילה',cine:[[52,14,-96],[52,46,-132.5]],
  say:'פרחי כהונה, כוהנים צעירים, עולים בסולמות עם כדי שמן גדולים, ומדליקים את מנורות הזהב. הכול מואר!',
  rid:[TRQ('האור ממנורות בית השואבה היה חזק כל כך, ש...',['בכל חצר בירושלים אפשר היה לברור חיטים','ראו אותו עד רומא','הירח התבייש'],0,'חצר של בית בעיר, בלילה','"לא הייתה חצר בירושלים שאינה מאירה מאור בית השואבה". אישה הייתה יכולה לברור חיטים לאורו.','סוכה ה:ג; ירושלמי סוכה ה:א')],
  gift:{e:'✨',n:'אור מהמנורה',t:'האור של בית השואבה הולך איתכם.'}},
 {m:10,t:'הצטרפו לריקוד',d:'לכו אל תחתית 15 המעלות. שם רוקדים עם לפידים.',p:[8,6,-132.5],r:9,y:5.5,a:'מצטרפים לריקוד',who:'רבן שמעון בן גמליאל',
  say:'חסידים ואנשי מעשה רוקדים כאן עם לפידים. רבן שמעון בן גמליאל היה רוקד עם שמונה לפידים, ואף אחד לא נפל! נסו לתפוס שמונה.',game:'torches',cert:1,s:'סוכה ה:ד; סוכה נג.'}]};
const TRM=[];TRAIL.steps.forEach((s,i)=>{if(!TRM[s.m])TRM[s.m]=i});
let trSave0={};try{trSave0=JSON.parse(localStorage.getItem(TRK)||'{}')||{}}catch(_){}
function trSave(o){trSave0=o;try{localStorage.setItem(TRK,JSON.stringify(o))}catch(_){}}
// aravot around the altar (Sukkah 4:5)
const aravot=new THREE.Group();{const g=new THREE.CylinderGeometry(.09,.14,11,5).translate(0,5.5,0),m=M('#6f8a3c',{roughness:.9}),lf=M('#8fae4e',{roughness:.9,side:THREE.DoubleSide}),lg=new THREE.PlaneGeometry(.5,2.6);
 const pts=[];for(let k=0;k<7;k++){const f=k/6;pts.push([-73,-149+34*f,1,0],[-39,-149+34*f,-1,0]);if(k&&k<6)pts.push([-73+34*f,-149,0,1])}
 for(const [x,z,ix,iz] of pts){const s=new THREE.Group();s.add(new THREE.Mesh(g,m));for(let j=0;j<3;j++){const l=new THREE.Mesh(lg,lf);l.position.set(0,8.6+j*.9,0);l.rotation.y=j*1.2;s.add(l)}
   s.position.set(x-ix*.6,16,z-iz*.6);const a=.22;s.rotation.x=iz*a;s.rotation.z=-ix*a;aravot.add(s)}
 aravot.visible=false;scene.add(aravot)}
const trEl=document.createElement('div');trEl.id='tr';trEl.setAttribute('role','dialog');trEl.setAttribute('aria-modal','true');document.body.appendChild(trEl);
let trTimers=[];const trLater=(f,ms)=>{const t=setTimeout(f,ms);trTimers.push(t);return t};
function trClear(){trTimers.forEach(clearTimeout);trTimers=[];trEl.classList.remove('open');trEl.textContent='';try{speechSynthesis.cancel()}catch(_){}}
function trSpeak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='he-IL';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){}}
function trBtn(t,f,cls){const b=el('button',t,cls);b.type='button';b.onclick=f;return b}
function trCardEl(who,txt){trClear();trEl.classList.add('open');const c=el('div',null,'card');if(who)c.appendChild(el('div',who,'who'));if(txt){const p=el('p',txt);c.appendChild(p)}trEl.appendChild(c);return c}
function trSnd(f,type,d){try{live.AC=live.AC||new (window.AudioContext||window.webkitAudioContext)();live.AC.resume();const t=live.AC.currentTime,o=live.AC.createOscillator(),g=live.AC.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+(d||.5));o.connect(g).connect(live.AC.destination);o.start(t);o.stop(t+(d||.5)+.05)}catch(_){}}
const trOops=()=>trSnd(196,'sine',.25);
function trScroll(n){const d=el('div',null,'scroll');for(let k=0;k<TRN;k++)d.appendChild(el('span',k<n?'✓':String(k+1),k<n?'on':''));return d}
function trBag(){return live.Q&&live.Q.bag&&live.Q.bag.length?live.Q.bag.map(g=>g.e).join(' '):''}
// --- sequence for one step
function trRun(st){const seq=[];
  if(st.quick){chime();live.showHint('מצאתם פתילה '+st.quick+' מתוך 4!',2200);trLater(()=>{if(live.Q&&live.Q.reward===st)nextQ()},600);return}
  if(st.say)seq.push(nx=>{const c=trCardEl(st.who,st.say);const b=el('div',null,'btns');b.append(trBtn('🔊',()=>trSpeak(st.say),'snd'),trBtn('המשך',nx,'go'));c.appendChild(b)});
  if(st.game)seq.push(nx=>trGame(st,nx));
  if(st.after)seq.push(nx=>{const c=trCardEl(st.who,st.after);c.appendChild(trBtn('המשך',nx,'go'))});
  (st.rid||[]).forEach(r=>seq.push(nx=>trRiddle(st,r,nx)));
  if(st.gift)seq.push(nx=>trGift(st,nx));
  if(st.cert)seq.push(nx=>trCert(nx));
  let k=0;const go=()=>{if(!live.Q||live.Q.reward!==st)return;if(k<seq.length)seq[k++](go);else{trClear();nextQ()}};go()}
function trRiddle(st,r,nx){const c=trCardEl(st.who,null);c.appendChild(el('div','חידה','tag'));c.appendChild(el('p',r.q,'q'));
  const msg=el('div',null,'msg'),os=el('div',null,'opts');let wrong=0;
  const done=(ok)=>{os.querySelectorAll('button').forEach(b=>b.disabled=true);if(ok&&!wrong){live.Q.stars++;}
    msg.textContent='';msg.className='msg ok';msg.append(el('b',ok?(wrong?'נכון! ':'נכון! ⭐ '):'התשובה היא: '+r.o[r.c]+'. '),r.x);if(r.s)msg.appendChild(el('div','מקור: '+r.s,'src'));
    c.appendChild(trBtn('המשך',nx,'go'))};
  r.o.forEach((o,i)=>{const b=trBtn(o,()=>{if(i===r.c){chime();b.classList.add('right');done(true)}else{trOops();b.classList.add('wrong');b.disabled=true;wrong++;
      if(wrong>=2){done(false)}else{msg.className='msg';msg.textContent='כמעט! נסו שוב. רמז: '+r.h}}},'opt');os.appendChild(b)});
  const tools=el('div',null,'tools');tools.append(trBtn('💡 רמז',()=>{if(!wrong){msg.className='msg';msg.textContent='רמז: '+r.h}},'snd'),trBtn('🔊 הקראה',()=>trSpeak(r.q+' '+r.o.join(', או ')),'snd'));
  c.append(os,msg,tools)}
function trGift(st,nx){const g=st.gift;live.Q.bag.push({e:g.e,n:g.n});const done=st.m+1;const nextI=live.Q.i+1;trSave({i:nextI<TRAIL.steps.length?nextI:0,bag:live.Q.bag,stars:live.Q.stars,best:Math.max(trSave0.best||0,done)});
  chime();const c=trCardEl(null,null);c.classList.add('giftc');c.append(el('div','משימה '+done+' הושלמה!','tag'),el('div',g.e,'gem'),el('h3','קיבלתם: '+g.n),el('p',g.t));if(g.s)c.appendChild(el('div','מקור: '+g.s,'src'));
  c.appendChild(trScroll(done));const nq=TRAIL.steps[nextI];
  if(nq){c.appendChild(el('div','המשימה הבאה','tag'));c.appendChild(el('p',nq.t+': '+nq.d,'next'));c.appendChild(trBtn('יוצאים לדרך',nx,'go'))}else c.appendChild(trBtn('המשך',nx,'go'))}
function trCert(nx){const c=trCardEl(null,null);c.classList.add('cert');c.append(el('div','🏅','gem'),el('h3','תעודת עולה לרגל של ירושלים'),el('p','כתבו את השם שלכם:'));
  const inp=document.createElement('input');inp.type='text';inp.maxLength=30;inp.value=trSave0.name||'';inp.setAttribute('aria-label','השם שלכם');c.appendChild(inp);
  c.appendChild(trBtn('לקבל תעודה',()=>{const nm=inp.value.trim();const o=Object.assign({},trSave0,{name:nm,fin:1,i:0,bag:[],stars:0,lastStars:live.Q.stars});trSave(o);live.Q.bag.push({e:'🔥',n:'לפיד'});
    const d=trCardEl(null,null);d.classList.add('cert');d.append(el('div','🏅','gem'),el('h3','תעודת עולה לרגל של ירושלים'),el('p','מעידים בזה ש'+(nm||'הילד או הילדה')+' עלו לרגל לבית המקדש בחג הסוכות, השלימו 11 משימות ופתרו את כל החידות.','big'),
      el('div','⭐ '+live.Q.stars+' כוכבים על תשובה נכונה בניסיון הראשון','src'),el('div',live.Q.bag.map(g=>g.e).join(' '),'bagl'),trScroll(TRN));d.appendChild(trBtn('סיום',nx,'go'));chime()},'go'))}
// --- mini-games
function trGame(st,nx){const c=trCardEl(st.who,null),gm=st.game,msg=el('div',null,'msg'),box=el('div',null,'game '+gm);
  const win=(t)=>{chime();msg.className='msg ok';msg.textContent=t;box.querySelectorAll('button').forEach(b=>b.disabled=true);c.appendChild(trBtn('המשך',nx,'go'))};
  const head=(t,h)=>{c.appendChild(el('p',t,'q'));if(h)c.appendChild(trBtn('💡 רמז',()=>{msg.className='msg';msg.textContent='רמז: '+h},'snd hintb'))};
  if(gm==='species'){head('הקישו על ארבעת המינים.','אחד צהוב ומריח כמו לימון. אחד ארוך וישר כמו חרב. לשניים האחרים עלים קטנים וירוקים.');
    const it=[['אתרוג','🍋',1],['תפוח','🍎',0],['לולב','🌴',1],['ורד','🌹',0],['הדס','🌿',1],['ערבה','🍃',1]];let got=0;
    it.forEach(([n,e,ok])=>{const b=trBtn('',()=>{if(ok){b.classList.add('right');b.disabled=true;got++;trSnd(523+got*90);if(got===4)win('נכון! אתרוג, לולב, הדס וערבה. "ולקחתם לכם ביום הראשון פרי עץ הדר, כפות תמרים, וענף עץ עבות וערבי נחל".')}
      else{trOops();b.classList.add('wrong');b.disabled=true;msg.className='msg';msg.textContent=n+' זה לא מארבעת המינים. נסו שוב.'}},'tile');b.append(el('span',e,'e'),el('span',n));box.appendChild(b)})}
  else if(gm==='coin'||gm==='box'){const coin=gm==='coin';
    head(coin?'איזה מטבע הוא השקל הצורי?':'באיזה שופר שמים את המטבע?',coin?'הכי מבריק, ועליו ציפור גדולה':'מה שורפים על המזבח כדי שתהיה אש?');
    const it=coin?[['נחושת קטנה','🟤',0],['כסף ועליו נשר','🦅',1],['אבן עגולה','🪨',0]]:[['קטורת','💨',0],['קינים (יונים)','🕊️',0],['עצים','🪵',1],['זהב לכפורת','🟨',0]];
    it.forEach(([n,e,ok])=>{const b=trBtn('',()=>{if(ok){b.classList.add('right');win(coin?'נכון! השקל הצורי עשוי כסף טהור, ועליו נשר. בו נותנים את כסף המקדש.':'נכון! "עצים": הכסף קונה עצים לאש של המזבח. המטבע נפל לתוך השופר. קלינג!')}
      else{trOops();b.classList.add('wrong');b.disabled=true;msg.className='msg';msg.textContent='לא זה. נסו שוב.'}},'tile');b.append(el('span',e,'e'),el('span',n));box.appendChild(b)})}
  else if(gm==='stone'){head('הקישו על אבן, ואז על החור שמתאים לה.');let sel=null,left=3;const W=[1,2,3];const wall=el('div',null,'wall'),pile=el('div',null,'pile');
    const holes=[2,3,1].map(w=>{const h=trBtn('',()=>{if(!sel||h.disabled)return;if(+sel.dataset.w===w){h.classList.add('full');h.disabled=true;sel.remove();sel=null;left--;trSnd(330,'square',.15);if(!left)win('הקיר שלם! אבני הר הבית מסותתות במסגרת יפה מסביב, ואפשר לראות אותן עד היום.')}
      else{trOops();msg.className='msg';msg.textContent='האבן לא מתאימה לחור הזה. נסו חור אחר.';sel.classList.remove('sel');sel=null}},'hole');h.style.width=(w*46)+'px';h.setAttribute('aria-label','חור באורך '+w);return h});wall.append(...holes);
    [3,1,2].forEach(w=>{const s=trBtn('',()=>{if(sel)sel.classList.remove('sel');sel=s;s.classList.add('sel');msg.textContent=''},'stone');s.dataset.w=w;s.style.width=(w*46)+'px';s.setAttribute('aria-label','אבן באורך '+w);pile.appendChild(s)});
    box.append(wall,pile)}
  else if(gm==='music'){const INS=[['כינור','🪕',523,'triangle'],['מצלתיים','🔔',988,'square'],['חצוצרה','🎺',392,'sawtooth']];const bs=INS.map(([n,e,f,ty],i)=>{const b=trBtn('',()=>press(i),'tile');b.append(el('span',e,'e'),el('span',n));box.appendChild(b);return b});
    let round=0,seq=[],inp=[],busy=false;const ROUNDS=[[0,2,1],[2,0,1,0]];
    const play=()=>{busy=true;inp=[];seq.forEach((k,j)=>trLater(()=>{const [,,f,ty]=INS[k];trSnd(f,ty,.45);bs[k].classList.add('lit');trLater(()=>bs[k].classList.remove('lit'),420)},300+j*650));trLater(()=>busy=false,300+seq.length*650)};
    const press=(i)=>{if(busy)return;const [,,f,ty]=INS[i];trSnd(f,ty,.35);inp.push(i);const j=inp.length-1;if(inp[j]!==seq[j]){msg.className='msg';msg.textContent='לא בדיוק. הקשיבו שוב.';trLater(play,700);return}
      if(inp.length===seq.length){round++;if(round<ROUNDS.length){msg.className='msg ok';msg.textContent='יפה! עכשיו מנגינה ארוכה יותר.';seq=ROUNDS[round];trLater(play,900)}else win('ניגנתם בדיוק כמו הלויים על המעלות!')}};
    head('הקשיבו למנגינה ונגנו אותה בחזרה.');c.appendChild(trBtn('▶ השמיעו שוב',()=>{if(!busy)play()},'snd'));seq=ROUNDS[0];trLater(play,600)}
  else if(gm==='lulav'){head('נענעו את הלולב לכל ששת הכיוונים.');const lv=el('div','🌴','lv');c.appendChild(lv);let left=6;
    [['קדימה','⬆'],['אחורה','⬇'],['ימינה','➡'],['שמאלה','⬅'],['למעלה','⤴'],['למטה','⤵']].forEach(([n,e])=>{const b=trBtn('',()=>{b.classList.add('right');b.disabled=true;left--;lv.classList.remove('shake');void lv.offsetWidth;lv.classList.add('shake');trSnd(440+(6-left)*60,'triangle',.3);if(!left)win('הושענא! הלולב נענע לכל הכיוונים.')},'tile');b.append(el('span',e,'e'),el('span',n));box.appendChild(b)})}
  else if(gm==='torches'){head('הקישו על הלפיד שמאיר. צריך לתפוס 8.');let got=0,hot=-1;const cnt=el('div','0 מתוך 8','cnt');c.appendChild(cnt);
    const ts=[0,1,2].map(i=>{const b=trBtn('🔥',()=>{if(i===hot){got++;hot=-1;ts.forEach(t=>t.classList.remove('lit'));trSnd(660+got*40,'triangle',.25);cnt.textContent=got+' מתוך 8';if(got>=8){stop=1;win('שמונה לפידים, ואף אחד לא נפל! "מי שלא ראה שמחת בית השואבה, לא ראה שמחה מימיו".')}}},'torch');box.appendChild(b);return b});
    let stop=0;const tick=()=>{if(stop||!trEl.contains(box))return;let n;do n=Math.floor(Math.random()*3);while(n===hot);hot=n;ts.forEach((t,k)=>t.classList.toggle('lit',k===n));trLater(tick,1300)};trLater(tick,500)}
  c.append(box,msg)}
// --- quest panel
let trTi=-1,trT0=0;
function trGoNear(st){const P=st.p;let best=null;for(let k=0;k<12;k++){const a=k*Math.PI/6,d=Math.min(2.5,(st.r||4)*.6),x=P[0]+Math.sin(a)*d,z=P[2]+Math.cos(a)*d,gy=groundAt(x,P[1]+3,z);if(Math.abs(gy-P[1])<1.6&&(st.ym==null||gy<=st.ym)){best=[x,gy,z,a];break}}
  if(!best)best=[P[0],P[1],P[2],0];tp(best)}
function trRender(){live.Q.bag=live.Q.bag||[];live.Q.stars=live.Q.stars||0;const B=$('#qBody');B.textContent='';$('#qName').textContent=TRAIL.n;const st=TRAIL.steps[live.Q.i];
  $('#qProg').textContent=live.Q.fin?'הושלם':'משימה '+(st.m+1)+' מתוך '+TRN;$('#qNav').style.display=live.Q.fin||live.Q.reward?'none':'flex';
  if(live.Q.fin){B.append(el('h3','כל הכבוד!'),el('p','השלמתם את כל 11 המשימות של יום סוכות. ⭐ '+live.Q.stars));const bt=el('div',null,'btns');bt.append(trBtn('לשחק שוב',()=>trStart(false)),trBtn('לכל המשחקים',live.openMissions));B.appendChild(bt);return}
  if(live.Q.reward){B.append(el('p',st.t));return}
  if(trTi!==live.Q.i){trTi=live.Q.i;trT0=Date.now();const i=live.Q.i;trLater(()=>{if(live.Q&&live.Q.q===TRAIL&&live.Q.i===i&&!live.Q.reward)renderQ()},61000)}
  B.append(el('h3',st.t),el('p',st.d));const bag=trBag();B.appendChild(el('div',(bag?'בתרמיל: '+bag+'   ':'')+'⭐ '+live.Q.stars,'src'));
  if(Date.now()-trT0>60000){const bt=el('div',null,'btns');bt.appendChild(trBtn('קחו אותי לשם',()=>trGoNear(st)));B.appendChild(bt)}}
function trStart(resume){const sv=trSave0;startQuest(TRAIL);trTi=-1;live.Q.bag=[];live.Q.stars=0;
  if(resume&&sv.i>0&&sv.i<TRAIL.steps.length){live.Q.i=sv.i;live.Q.bag=(sv.bag||[]).slice();live.Q.stars=sv.stars||0;let h=TRAIL.time;for(let k=0;k<live.Q.i;k++)if(TRAIL.steps[k].toTime!=null)h=TRAIL.steps[k].toTime;live.setHour(h);trGoNear(TRAIL.steps[live.Q.i-1]);renderQ()}}
function trCard(L){L.appendChild(el('h3','מסלול משימות לילדים','sec'));const a=el('article');a.classList.add('trc');const h=el('h3','יום של סוכות');if(trSave0.fin)h.appendChild(el('span','הושלם ✓','st'));
  a.append(h,el('p','11 משימות ביום חג בירושלים, בשנת 64. כל משימה נותנת את המשימה הבאה, ובדרך פותרים חידות, אוספים מתנות לתרמיל ומקבלים תעודה. מתאים לילדים מגיל 8.'));
  const sv=trSave0,can=sv.i>0&&sv.i<TRAIL.steps.length;const bt=el('div',null,'btns');
  if(can){bt.append(trBtn('להמשיך ממשימה '+(TRAIL.steps[sv.i].m+1),()=>trStart(true)),trBtn('להתחיל מחדש',()=>{trSave({best:sv.best,name:sv.name,fin:sv.fin});trStart(false)},'alt'))}
  else bt.appendChild(trBtn(sv.fin?'לשחק שוב':'התחלה',()=>trStart(false)));a.appendChild(bt);L.appendChild(a)}
$('#qClose').addEventListener('click',()=>{trClear();aravot.visible=false});
setInterval(()=>{aravot.visible=!!(live.Q&&live.Q.q===TRAIL&&!live.Q.fin&&TRAIL.steps[live.Q.i]&&TRAIL.steps[live.Q.i].m>=6&&TRAIL.steps[live.Q.i].m<=7)},1000);
