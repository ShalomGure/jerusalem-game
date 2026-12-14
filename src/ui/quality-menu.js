// The graphics quality choice on the start screen (automatic, low, medium, high).
import {$} from '../core/util.js';
import {GFX,LEVELS,choice,setChoice} from '../core/quality.js';

export function mountQualityMenu(){
  const box=$('#gq'),note=$('#gqNote');if(!box)return;
  box.querySelectorAll('button').forEach(b=>{
    const c=b.dataset.q;b.setAttribute('aria-checked',String(c===choice));
    if(c==='auto')b.textContent='אוטומטית'+(GFX.auto?' ('+LEVELS[GFX.level].label+')':'');
    b.onclick=()=>{if(c===choice)return;note.textContent='טוען מחדש עם האיכות החדשה…';setChoice(c)}});
  note.textContent='איכות נמוכה יותר רצה חלק יותר במחשב חלש ובטלפון. שינוי טוען את המשחק מחדש.';
}
