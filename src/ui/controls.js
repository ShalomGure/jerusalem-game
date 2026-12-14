// Camera flights and the control bar.
import * as THREE from 'three';
import {$} from '../core/util.js';
import {camera,controls} from '../core/renderer.js';
import {CITY} from '../world/city/core.js';
import {setTime} from '../world/sky.js';
import {HS,show,tagsEl} from './hotspots.js';
import {live,expose} from '../core/live.js';
expose({get flight(){return flight},set flight(v){flight=v},fly,stopTour,get hour(){return hour},set hour(v){hour=v},get flowOn(){return flowOn},set flowOn(v){flowOn=v}});

/* ---------- camera flight ---------- */
let flight=null;
function fly(v,dur=2.6){flight={p0:camera.position.clone(),t0:controls.target.clone(),p1:new THREE.Vector3(v[0],v[1],v[2]),t1:new THREE.Vector3(v[3],v[4],v[5]),k:0,dur}}
controls.addEventListener('start',()=>{flight=null;stopTour()});

/* ---------- controls UI ---------- */
const VIEWS=[['מבט על',[400,230,360,-30,10,-60]],['מהר הזיתים',HS[15].v],['בגובה אדם',[118,9.6,-132.5,40,22,-132.5]],['ליד המזבח',[-12,40,-84,-56,22,-132]],['מול האולם',[-26,36,-132.5,-100,60,-132.5]],['בתוך העזרה',[-150,22,-80,-80,40,-140]]];
VIEWS.splice(1,0,CITY.view);
const chips=$('#chips');let tourTimer=null,tourOn=false;
const goBtn=document.createElement('button');goBtn.className='chip go';goBtn.type='button';goBtn.textContent='הליכה ברגל';chips.appendChild(goBtn);
const qBtn=document.createElement('button');qBtn.className='chip go';qBtn.type='button';qBtn.textContent='משימות';chips.appendChild(qBtn);
const tourBtn=document.createElement('button');tourBtn.className='chip';tourBtn.type='button';tourBtn.textContent='סיור מודרך';chips.appendChild(tourBtn);
VIEWS.forEach(([n,v])=>{const b=document.createElement('button');b.className='chip';b.type='button';b.textContent=n;b.onclick=()=>{stopTour();$('#sheet').classList.remove('open');fly(v)};chips.appendChild(b)});
const tagBtn=document.createElement('button');tagBtn.className='chip on';tagBtn.type='button';tagBtn.textContent='תוויות';chips.appendChild(tagBtn);
tagBtn.onclick=()=>{tagsEl.classList.toggle('off');tagBtn.classList.toggle('on')};
function stopTour(){if(!tourOn)return;tourOn=false;clearTimeout(tourTimer);tourBtn.classList.remove('on');tourBtn.textContent='סיור מודרך'}
function tourStep(i){if(!tourOn)return;show(i);tourTimer=setTimeout(()=>tourStep((i+1)%HS.length),11000)}
tourBtn.onclick=()=>{if(live.walk.on)live.exitWalk();if(tourOn){stopTour();return}tourOn=true;tourBtn.classList.add('on');tourBtn.textContent='עצירת הסיור';tourStep(0)};
const timeIn=$('#time');let hour=+timeIn.value,flowOn=false;
timeIn.addEventListener('input',()=>{hour=+timeIn.value;setTime(hour)});
$('#flow').onclick=()=>{flowOn=!flowOn;$('#flow').classList.toggle('on',flowOn)};
$('#aboutBtn').onclick=()=>$('#about').classList.add('open');
$('#aboutClose').onclick=()=>$('#about').classList.remove('open');
$('#about').addEventListener('click',e=>{if(e.target.id==='about')$('#about').classList.remove('open')});
setTimeout(()=>$('#hint').style.opacity=0,6000);

export {goBtn,qBtn,timeIn};
