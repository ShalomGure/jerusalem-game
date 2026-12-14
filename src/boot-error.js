// Shows a loading error on the loading screen.
window.addEventListener('error',e=>{const m=document.getElementById('loadmsg');if(m&&!document.getElementById('load').classList.contains('gone'))m.textContent='שגיאה בטעינה: '+(e.message||'')});
