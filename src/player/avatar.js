// Open world: the avatar, talking, minimap hookup.
import {HB} from '../world/city/core.js';

/* ---------- open world: avatar, talk, minimap ---------- */
const HG=new Map();HB.forEach(h=>{const R=Math.hypot(h.w,h.d)/2+1;for(let a=Math.floor((h.x-R)/40);a<=Math.floor((h.x+R)/40);a++)for(let b=Math.floor((h.z-R)/40);b<=Math.floor((h.z+R)/40);b++){const k=a+','+b;if(!HG.has(k))HG.set(k,[]);HG.get(k).push(h)}});
function hitHouse(x,z,y=0,skip=null){const L=HG.get(Math.floor(x/40)+','+Math.floor(z/40));if(!L)return false;for(const h of L){if(h===skip)continue;if(h.y0!==undefined&&(y<h.y0-2.5||y>h.y1))continue;const c=h.c??1,s=h.s??0,ex=x-h.x,ez=z-h.z;
  if(Math.abs(ex*c+ez*s)<h.w/2+.7&&Math.abs(-ex*s+ez*c)<h.d/2+.7)return true}return false}

export {HG,hitHouse};
