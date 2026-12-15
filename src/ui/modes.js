// Start screen modes: game / tour and learning / sources.
import {$} from '../core/util.js';
import {NPCS} from '../actors/crowd.js';
import {HS} from './hotspots.js';
import {goBtn,qBtn} from './controls.js';
import {QUESTS} from '../systems/missions.js';
import {ROUNDS} from '../systems/siege.js';
import {PH,SVS,SVchips,svcOpen} from '../systems/temple-service.js';
import {live,expose} from '../core/live.js';
expose({get MODE(){return MODE},modeHas});

/* ---------- modes: game / tour and learning / sources ---------- */
let MODE='learn',srcFromModes=false;
const SUB0=$('#topSub').textContent;
function gameQ(q){return !!(q.trail||q.war||q.siege||q.duel||q.hunt)}
function modeHas(q){return MODE==='play'?gameQ(q):!gameQ(q)}
[...$('#chips').children].forEach(b=>{if(b!==goBtn&&b!==qBtn)b.classList.add('lrn')});
SVchips.forEach(b=>b.classList.add('lrn'));
{const nL=QUESTS.filter(q=>!q.npc&&!gameQ(q)).length,nW=QUESTS.filter(q=>!q.npc&&(q.war||q.siege)).length;
 $('#mlLearn').textContent='הליכה חופשית · סיור מודרך · עבודת המקדש · '+nL+' חוויות במקדש';
 $('#mlPlay').textContent='מסלול משימות לילדים · '+nW+' פרקים · אלבום אוסף · חיפוש אוצרות'}
function openModes(){document.querySelectorAll('#modes .mcard').forEach(c=>c.classList.toggle('cur',document.body.classList.contains('has-mode')&&c.dataset.m===MODE));
  $('#missions').classList.remove('open');$('#modes').classList.add('open')}
function closeModes(){$('#modes').classList.remove('open')}
function setMode(m){const play=m==='play';MODE=m;const B=document.body;
  B.classList.add('has-mode');B.classList.toggle('m-play',play);B.classList.toggle('m-learn',!play);
  qBtn.textContent=play?'פרקי המשחק':'חוויות במקדש';const wq=$('#wqBtn');if(wq)wq.textContent=qBtn.textContent;
  $('#topSub').textContent=play?'משחק · מסלול משימות ופרקי המרד הגדול':SUB0;
  $('#missions h2').textContent=play?'פרקי המשחק':'חוויות במקדש';
  $('#missions h2+p').textContent=play?'לילדים: מסלול משימות שבו כל משימה נותנת את הבאה. לגדולים יותר: פרקי המרד, לפי סדר המצור על ירושלים בשנת 70.':'בוחרים חוויה, הולכים בעקבות עמוד האור והחץ, ולומדים את המקור בכל תחנה.';
  if(play){live.stopTour();if(SVS.open)svcOpen(false);$('#sheet').classList.remove('open');HS.forEach(h=>h.el.classList.remove('on'))}
  else if(live.SG.on)live.endSiege(true);
  if(live.Q&&!modeHas(live.Q.q))$('#qClose').click();
  try{localStorage.setItem('temple-mode',m)}catch(_){}}
function buildSrc(){const box=$('#srcAll');if(box.dataset.done)return;box.dataset.done='1';
  const grp=(title,rows)=>{rows=rows.filter(r=>r[0]&&r[1]);if(!rows.length)return;const d=document.createElement('details'),sm=document.createElement('summary');sm.textContent=title+' ('+rows.length+')';d.appendChild(sm);
    const ul=document.createElement('ul');rows.forEach(([a,b])=>{const li=document.createElement('li'),k=document.createElement('b');k.textContent=a+': ';li.append(k,String(b));ul.appendChild(li)});d.appendChild(ul);box.appendChild(d)};
  try{grp('מקומות בעיר ובמקדש',HS.map(h=>[h.n,h.s]));
    grp('עבודת המקדש לפי שעות היום',PH.map(p=>[p.n,p.s]));
    QUESTS.filter(q=>!q.npc&&!gameQ(q)).forEach(q=>grp('חוויה: '+q.n,(q.steps||[]).map(s=>[s.t,s.s])));
    grp('שיחות עם הדמויות',NPCS.flatMap(n=>(n.c||[]).map(c=>[n.n+', '+c[0],c[2]])));
    QUESTS.filter(q=>!q.npc&&gameQ(q)).forEach(q=>grp('משחק: '+q.n,(q.steps||[]).map(s=>[s.t,s.s])));
    live.COL_SETS.forEach(s=>grp('אלבום האוסף: '+s.n,live.COL_ITEMS.filter(i=>i.set===s.id).map(i=>[i.n,i.s])));
    grp('משחק: המצור על החומות',ROUNDS.flatMap(r=>[[r.n,r.src],[r.n+', הסוף',r.endSrc]]))}catch(e){console.warn('sources',e)}}
function openSrc(){buildSrc();$('#about').classList.add('open')}
$('#aboutBtn').onclick=openSrc;
const srcBack=()=>{if(srcFromModes){srcFromModes=false;openModes()}};
$('#aboutClose').addEventListener('click',srcBack);
$('#about').addEventListener('click',e=>{if(e.target.id==='about')srcBack()});
document.querySelectorAll('#modes .mcard').forEach(c=>c.onclick=()=>{const m=c.dataset.m;
  if(m==='src'){closeModes();srcFromModes=true;openSrc();return}
  const same=document.body.classList.contains('has-mode')&&m===MODE;closeModes();if(same)return;setMode(m);if(m==='play')live.openMissions()});
$('#modesX').onclick=closeModes;
$('#modeBtn').onclick=openModes;
