// Small shared helpers: DOM query, seeded random numbers, smoothstep.

const $=s=>document.querySelector(s);
const wrap=$('#view');
let rs=1234567;const R=()=>{rs|=0;rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

export {$,R,ss,wrap};
