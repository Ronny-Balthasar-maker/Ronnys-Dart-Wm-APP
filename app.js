const STORE_KEY = "dartwm_private_data_v1";
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const dateAdd = (iso,n) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const fmtDate = iso => new Intl.DateTimeFormat("de-DE",{weekday:"long",day:"2-digit",month:"long",year:"numeric"}).format(new Date(`${iso}T12:00:00`));
const fmtShort = iso => new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit"}).format(new Date(`${iso}T12:00:00`));
const $ = s => document.querySelector(s);
let data = loadData();
let selectedDate = todayISO();
let activeFilter = "all";
let deferredInstall = null;

function loadData(){ try{return JSON.parse(localStorage.getItem(STORE_KEY)) || {matches:[],players:[],updatedAt:null};}catch{return {matches:[],players:[],updatedAt:null};} }
function saveData(){data.updatedAt=new Date().toISOString();localStorage.setItem(STORE_KEY,JSON.stringify(data));renderAll();}
function safe(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function statusOf(m){const s=(m.status||"upcoming").toLowerCase();return ["live","finished","upcoming"].includes(s)?s:"upcoming";}
function statusLabel(s){return s==="live"?"LIVE":s==="finished"?"BEENDET":"AUSSTEHEND";}
function renderMatches(){
  const all=data.matches.filter(m=>m.date===selectedDate).sort((a,b)=>(a.time||"").localeCompare(b.time||""));
  const list=all.filter(m=>activeFilter==="all"||statusOf(m)===activeFilter);
  $("#selectedDateLabel").textContent=selectedDate===todayISO()?"Heute":fmtDate(selectedDate);
  $("#todayDate").textContent=fmtDate(todayISO());
  $("#matchCount").textContent=`${list.length} ${list.length===1?"Spiel":"Spiele"}`;
  $("#matchesList").innerHTML=list.length?list.map(m=>{
    const s=statusOf(m), score=s==="upcoming"?"–":`${m.scoreA??0} : ${m.scoreB??0}`;
    const pA=playerByName(m.playerA),pB=playerByName(m.playerB);
    return `<article class="match-card"><div class="match-top"><span class="match-meta">${safe(m.time||"Zeit offen")} · ${safe(m.round||"WM")}</span><span class="status ${s}">${statusLabel(s)}</span></div><div class="match-main"><div class="competitor"><strong>${safe(m.playerA)}</strong><small>${pA?.rank?`#${safe(pA.rank)} Order of Merit`:safe(pA?.country||"")}</small></div><div class="score ${s==="upcoming"?"pending":""}">${safe(score)}</div><div class="competitor"><strong>${safe(m.playerB)}</strong><small>${pB?.rank?`#${safe(pB.rank)} Order of Merit`:safe(pB?.country||"")}</small></div></div><div class="match-bottom"><span>${m.bestOf?`Best of ${safe(m.bestOf)}`:"PDC-WM"}</span><button data-player="${safe(m.playerA)}">Spielerinfo ↗</button></div></article>`;
  }).join(""):`<div class="empty-state"><b>Keine Spiele für diesen Tag hinterlegt.</b>${selectedDate===todayISO()?"Importiere einen aktuellen Spielplan oder öffne den offiziellen PDC-Spielplan.":"Wähle einen anderen Tag oder importiere die Turnierdaten."}<br><br><a class="button button-outline" href="https://www.pdc.tv/tournaments/paddy-power-world-darts-championship" target="_blank" rel="noopener">PDC-Spielplan öffnen ↗</a></div>`;
  $("#matchesList").querySelectorAll("[data-player]").forEach(b=>b.addEventListener("click",()=>showPlayer(b.dataset.player)));
}
function playerByName(name){return data.players.find(p=>p.name.toLowerCase()===String(name||"").toLowerCase());}
function renderPlayers(){
 const q=($("#playerSearch").value||"").toLowerCase();
 const players=data.players.filter(p=>p.name.toLowerCase().includes(q)).sort((a,b)=>(Number(a.rank)||9999)-(Number(b.rank)||9999));
 $("#playersList").innerHTML=players.length?players.map(p=>`<div class="player-row" data-player="${safe(p.name)}"><div class="avatar">${safe(p.name.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase())}</div><div><strong>${safe(p.name)}</strong><small>${safe(p.country||"Spielerprofil")}${p.rank?` · Order of Merit #${safe(p.rank)}`:""}</small></div><span class="player-rank">${p.rank?`#${safe(p.rank)}`:"›"}</span></div>`).join(""):`<div class="empty-state"><b>Noch keine Spielerprofile.</b>Importiere Spielerdaten, um Profile und Statistiken in der App zu sehen.</div>`;
 $("#playersList").querySelectorAll("[data-player]").forEach(el=>el.addEventListener("click",()=>showPlayer(el.dataset.player)));
}
function showPlayer(name){
 const p=playerByName(name); if(!p)return;
 const stats=[["Order of Merit",p.rank?`#${p.rank}`:"Nicht hinterlegt"],["3-Dart-Average",p.average??"Nicht hinterlegt"],["Checkout-Quote",p.checkout?`${p.checkout}%`:"Nicht hinterlegt"],["180er",p.oneEighty??"Nicht hinterlegt"],["Höchstes Finish",p.highFinish??"Nicht hinterlegt"],["Dartgewicht",p.dartWeight?`${p.dartWeight} g`:"Nicht hinterlegt"]];
 $("#playerDetail").innerHTML=`<div class="avatar">${safe(name.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase())}</div><div class="detail-name">${safe(p.name)}</div><p class="muted">${safe(p.country||"")} ${p.hand?`· ${safe(p.hand)}-Händer`:""}</p><div class="detail-grid">${stats.map(x=>`<div class="detail-stat"><small>${x[0]}</small><strong>${safe(x[1])}</strong></div>`).join("")}</div><h3>Erfolge & Dart-Setup</h3><p class="no-data">${safe((p.achievements||[]).join(" · ")||"Keine Erfolge hinterlegt.")}</p><p class="no-data">${safe(p.dartModel?`Dart: ${p.dartModel}`:"Dartmodell nicht hinterlegt.")}</p>${p.website?`<a class="button button-outline" href="${safe(p.website)}" target="_blank" rel="noopener">Spielerquelle öffnen ↗</a>`:""}`;
 $("#playerDialog").showModal();
}
function renderBracket(){
 const rounds=[...new Set(data.matches.map(m=>m.round||"Weitere Spiele"))];
 $("#bracketList").innerHTML=rounds.length?rounds.map(r=>`<div class="ranking-card"><h2>${safe(r)}</h2>${data.matches.filter(m=>(m.round||"Weitere Spiele")===r).map(m=>`<p>${safe(m.playerA)} <b>${statusOf(m)==="upcoming"?"vs.":`${m.scoreA??0} : ${m.scoreB??0}`}</b> ${safe(m.playerB)} <span class="muted">· ${safe(m.date)}</span></p>`).join("")}</div>`).join(""):`<div class="empty-state">Noch keine Turnierdaten importiert.</div>`;
}
function renderStats(){
 $("#gamesTotal").textContent=data.matches.length;$("#playersTotal").textContent=data.players.length;
 $("#lastUpdated").textContent=data.updatedAt?new Date(data.updatedAt).toLocaleDateString("de-DE"):"–";
}
function renderAll(){renderMatches();renderPlayers();renderBracket();renderStats();}
function setDate(d){selectedDate=d;document.querySelectorAll(".day-tabs button").forEach(b=>b.classList.toggle("selected",Number(b.dataset.day)===Math.round((new Date(`${d}T12:00:00`)-new Date(`${todayISO()}T12:00:00`))/86400000)));renderMatches();}
function go(view){
 document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));
 document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.view===view));
 window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
document.querySelectorAll(".day-tabs button").forEach(b=>b.addEventListener("click",()=>setDate(dateAdd(todayISO(),Number(b.dataset.day)))));
$("#prevDay").addEventListener("click",()=>setDate(dateAdd(selectedDate,-1)));
$("#nextDay").addEventListener("click",()=>setDate(dateAdd(selectedDate,1)));
$("#jumpToday").addEventListener("click",()=>setDate(todayISO()));
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("selected",x===b));renderMatches();}));
$("#playerSearch").addEventListener("input",renderPlayers);
$("#closeDialog").addEventListener("click",()=>$("#playerDialog").close());
$("#jsonImport").addEventListener("change",async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const parsed=JSON.parse(await file.text());
  if(!Array.isArray(parsed.matches)||!Array.isArray(parsed.players))throw new Error("Die Datei muss die Arrays matches und players enthalten.");
  data={matches:parsed.matches,players:parsed.players,updatedAt:new Date().toISOString()};
  saveData();$("#importStatus").textContent=`Import erfolgreich: ${data.matches.length} Spiele, ${data.players.length} Spieler.`;
 }catch(err){$("#importStatus").textContent=`Import fehlgeschlagen: ${err.message}`;}
 e.target.value="";
});
$("#downloadTemplate").addEventListener("click",()=>{
 const template={matches:[{date:"2026-12-20",time:"20:00",round:"Achtelfinale",playerA:"Spieler A",playerB:"Spieler B",status:"upcoming",scoreA:null,scoreB:null,bestOf:7}],players:[{name:"Spieler A",country:"England",rank:1,average:100.5,checkout:42,oneEighty:5,highFinish:170,dartWeight:23,dartModel:"Modellname",hand:"Rechts",achievements:["Major-Titel"]}]};
 download("dart-wm-datenvorlage.json",JSON.stringify(template,null,2));
});
$("#exportData").addEventListener("click",()=>download("dart-wm-backup.json",JSON.stringify(data,null,2)));
$("#clearData").addEventListener("click",()=>{if(confirm("Alle lokal gespeicherten Spiel- und Spielerdaten löschen?")){data={matches:[],players:[],updatedAt:null};localStorage.removeItem(STORE_KEY);renderAll();$("#importStatus").textContent="Lokale Daten wurden gelöscht."; }});
function download(name,content){const a=document.createElement("a");const url=URL.createObjectURL(new Blob([content],{type:"application/json"}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("#installBtn").hidden=false;});
$("#installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("#installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
renderAll();
