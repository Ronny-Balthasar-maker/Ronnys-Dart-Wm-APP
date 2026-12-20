const views={
 live:{title:'Live-Ticker',sub:'Aktuelle Spiele und Spielstände der PDC-WM.',url:'https://dartsscores.co.uk/live',label:'LIVE-ANSICHT'},
 fixtures:{title:'Spielplan',sub:'Heutige und kommende Begegnungen mit Anwurfzeiten.',url:'https://dartsscores.co.uk/fixtures',label:'SPIELPLAN'},
 results:{title:'Ergebnisse',sub:'Abgeschlossene WM-Spiele und Tagesübersichten.',url:'https://dartsscores.co.uk/results',label:'ERGEBNISSE'},
 rankings:{title:'PDC Order of Merit',sub:'Die aktuelle Weltrangliste nach Preisgeld.',url:'https://dartsscores.co.uk/rankings',label:'RANGLISTE'},
 players:{title:'Spielerprofile',sub:'Spieler, Form, Titel und Head-to-Head-Daten.',url:'https://dartsscores.co.uk/players',label:'SPIELER'}
};
const frame=document.getElementById('dataFrame'),title=document.getElementById('viewTitle'),sub=document.getElementById('viewSub'),source=document.getElementById('openSource'),fallbackLink=document.getElementById('fallbackLink'),fallback=document.getElementById('fallback'),updated=document.getElementById('lastUpdated');
let current='live';
function showView(key){const v=views[key]||views.live;current=key;title.textContent=v.title;sub.textContent=v.sub;source.href=v.url;fallbackLink.href=v.url;updated.textContent=v.label;document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===key));fallback.classList.remove('show');frame.src=v.url;}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
document.querySelectorAll('.quick-card').forEach(a=>a.addEventListener('click',e=>{const key=a.getAttribute('href').slice(1);if(views[key]){e.preventDefault();showView(key);document.getElementById('contentPanel').scrollIntoView({behavior:'smooth'});}}));
document.getElementById('refresh').addEventListener('click',()=>{fallback.classList.remove('show');frame.src=views[current].url;});
frame.addEventListener('load',()=>{/* The source link above remains available if the remote site blocks framing. */});
document.getElementById('todayLabel').textContent=new Intl.DateTimeFormat('de-DE',{weekday:'long',day:'2-digit',month:'long'}).format(new Date()).toUpperCase();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
