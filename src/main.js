// Entry point: imports every part in order, then runs the frame loop.
import './core/util.js';
import './core/renderer.js';
import './world/materials.js';
import './world/helpers.js';
import './world/terrain.js';
import './world/city/core.js';
import './world/city/streets.js';
import './world/city/houses.js';
import './world/city/walls.js';
import './world/city/monuments.js';
import './world/city/meshes.js';
import './world/city/life.js';
import './audio/city-sounds.js';
import './world/city/tick.js';
import './world/city/places.js';
import './world/vegetation.js';
import './world/temple-mount.js';
import './world/landmark-houses.js';
import './temple/courts.js';
import './temple/altar.js';
import './temple/heichal.js';
import './temple/detail.js';
import './world/antonia.js';
import './actors/crowd.js';
import './actors/humans.js';
import './world/effects.js';
import './world/sky.js';
import './ui/hotspots.js';
import './ui/controls.js';
import './player/walk.js';
import './systems/missions.js';
import './player/avatar.js';
import './world/interiors.js';
import './systems/siege.js';
import './systems/npc-quests.js';
import './systems/missions-extra.js';
import './systems/duel.js';
import './systems/temple-service.js';
import './ui/modes.js';
import './systems/kids-trail.js';
import './systems/collection.js';
import * as THREE from 'three';
import {$,wrap} from './core/util.js';
import {camera,controls,renderer,scene} from './core/renderer.js';
import {CITY} from './world/city/core.js';
import {fireLight,flames} from './temple/altar.js';
import {stepPeople} from './actors/humans.js';
import {stepBirds,stepSmoke} from './world/effects.js';
import {night,setTime,sun,sunDir} from './world/sky.js';
import {HS} from './ui/hotspots.js';
import {timeIn} from './ui/controls.js';
import {stepWalk} from './player/walk.js';
import {questTick} from './systems/missions.js';
import {drawMini,talkTick} from './world/interiors.js';
import {siegeTick,stealthTick} from './systems/siege.js';
import {NIGHT,nightTick,rideTick} from './systems/npc-quests.js';
import {duelTick} from './systems/duel.js';
import {colTick} from './systems/collection.js';
import {SVS,svcLabel,svcRate,svcTick} from './systems/temple-service.js';
import {live} from './core/live.js';
import {GFX,resolutionGovernor} from './core/quality.js';
import {batchStaticBoxes} from './world/batch.js';
import {mountQualityMenu} from './ui/quality-menu.js';

/* ---------- before the first frame ---------- */
const BATCH=batchStaticBoxes();
console.log('graphics',GFX.level,GFX.auto?'(auto)':'(chosen)',GFX.gpu||'','| boxes merged',BATCH.boxes-BATCH.kept,'into',BATCH.meshes,'meshes');
mountQualityMenu();
const gov=resolutionGovernor(renderer);

/* ---------- loop ---------- */
let W=wrap.clientWidth,Hh=wrap.clientHeight;
const ro=new ResizeObserver(()=>{W=wrap.clientWidth;Hh=wrap.clientHeight;renderer.setSize(W,Hh);camera.aspect=W/Hh;camera.updateProjectionMatrix()});ro.observe(wrap);
// place labels: touch the page only when something changed (style writes every frame make the browser redo layout)
const setStyle=(h,disp,tr)=>{if(h._d!==disp){h._d=disp;h.el.style.display=disp}if(tr!==undefined&&h._t!==tr){h._t=tr;h.el.style.transform=tr}};
let shF=0;
setTime(live.hour);
const clock=new THREE.Clock();const v=new THREE.Vector3();let first=true;
renderer.setAnimationLoop(()=>{const raw=clock.getDelta(),dt=Math.min(raw,.05),t=clock.elapsedTime;gov.tick(raw);
  if(live.flight&&!live.walk.on){live.flight.k=Math.min(1,live.flight.k+dt/live.flight.dur);const e=live.flight.k<.5?4*live.flight.k**3:1-(-2*live.flight.k+2)**3/2;
    camera.position.lerpVectors(live.flight.p0,live.flight.p1,e);controls.target.lerpVectors(live.flight.t0,live.flight.t1,e);if(live.flight.k>=1)live.flight=null}
  if(live.walk.on)stepWalk(dt);else controls.update();
  questTick(t);colTick(dt,t);duelTick(dt,t);siegeTick(dt,t);stealthTick(t);talkTick();drawMini(t);rideTick(t);nightTick(t);
  if(live.flowOn){live.hour=(live.hour+dt*svcRate())%24;timeIn.value=live.hour;setTime(live.hour)}
  CITY.tick(dt,t,{camera,night:NIGHT,war:live.WAR,walk:live.walk,sun,sunDir});svcTick(dt,t);stepPeople(dt,t);stepBirds(t);stepSmoke(dt);
  const fl=.85+.15*Math.sin(t*13)*Math.sin(t*7.3);flames.forEach((f,i)=>{f.scale.set(SVS.fire,(.7+.5*Math.abs(Math.sin(t*6+i*1.7)))*SVS.fire,SVS.fire)});
  fireLight.intensity=(1500+5500*night)*fl*SVS.fire;
  if(++shF>=GFX.shadowEvery){shF=0;renderer.shadowMap.needsUpdate=true}
  renderer.render(scene,camera);
  for(const h of HS){v.copy(h.v3).project(camera);const d=camera.position.distanceTo(h.v3);
    if(v.z>1||Math.abs(v.x)>1.1||Math.abs(v.y)>1.1||d>(live.walk.on?170:2200)){setStyle(h,'none');continue}
    const sc=Math.max(.75,Math.min(1,500/d));
    setStyle(h,'',`translate(${Math.round((v.x+1)/2*W)}px,${Math.round((1-v.y)/2*Hh)}px) translate(-50%,-100%) translateY(-8px) scale(${sc.toFixed(3)})`)}
  svcLabel(W,Hh);
  if(first){first=false;$('#load').classList.add('gone')}});
