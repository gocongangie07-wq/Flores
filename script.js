/* ---------- Data ---------- */
const CATS=['All tools','Power tools','Hand tools','Gardening','Cleaning','Home & DIY'];
const TOOLS=[
 {id:1,name:'Cordless Power Drill',cat:'Power tools',owner:'Miguel R.',ini:'MR',km:.3,avail:true,art:'drill',desc:'18V cordless drill with two batteries and a bit set. Great for shelves, furniture and quick fixes.'},
 {id:2,name:'Pressure Washer',cat:'Cleaning',owner:'Anna L.',ini:'AL',km:.5,avail:true,art:'washer',desc:'Electric pressure washer for patios, motorbikes and walls. Hose and nozzle included.'},
 {id:3,name:'Complete Tool Set',cat:'Hand tools',owner:'Carlo D.',ini:'CD',km:.8,avail:true,art:'toolbox',desc:'Toolbox with hammers, screwdrivers, wrenches and pliers — everything for basic repairs.'},
 {id:4,name:'Aluminum Step Ladder',cat:'Home & DIY',owner:'Sofia M.',ini:'SM',km:.4,avail:true,art:'ladder',desc:'Lightweight 4-step ladder. Perfect for painting, changing bulbs and reaching high shelves.'},
 {id:5,name:'Electric Lawn Mower',cat:'Gardening',owner:'Daniel P.',ini:'DP',km:.7,avail:false,art:'mower',desc:'Corded electric mower with grass catcher. Currently out on a project — check back soon!'},
 {id:6,name:'Orbital Sander',cat:'Power tools',owner:'Bea S.',ini:'BS',km:.6,avail:true,art:'sander',desc:'Random orbital sander with sanding pads. Smooth finishes for wood furniture and DIY projects.'}
];
const ART={
 drill:`<g><rect x="60" y="40" width="130" height="50" rx="22" fill="#2e6b4a"/><rect x="20" y="52" width="50" height="22" rx="4" fill="#333"/><rect x="2" y="58" width="20" height="10" fill="#777"/><path d="M110 85h45l-8 70h-34z" fill="#1d4a33"/><rect x="100" y="148" width="62" height="26" rx="6" fill="#222"/></g>`,
 washer:`<g><rect x="70" y="20" width="22" height="100" rx="6" fill="#222"/><rect x="60" y="80" width="110" height="110" rx="16" fill="#f1722a"/><rect x="80" y="100" width="70" height="40" rx="8" fill="#d9581a"/><ellipse cx="190" cy="165" rx="28" ry="16" fill="none" stroke="#222" stroke-width="7"/></g>`,
 toolbox:`<g><path d="M20 110 100 70 200 100 120 150z" fill="#d9322a"/><rect x="60" y="90" width="130" height="60" rx="4" fill="#2a2a2a"/><g fill="#bbb"><rect x="76" y="70" width="8" height="40" rx="3"/><rect x="96" y="70" width="8" height="40" rx="3"/><rect x="116" y="70" width="8" height="40" rx="3"/></g><rect x="30" y="150" width="170" height="30" rx="4" fill="#c42a22"/></g>`,
 ladder:`<g stroke="#a6a6a6" stroke-width="9" stroke-linecap="round"><path d="M70 30 40 190M120 30l30 160M60 80h70M52 130h96"/></g>`,
 mower:`<g><path d="M60 40 120 30" stroke="#333" stroke-width="7" stroke-linecap="round"/><rect x="40" y="100" width="150" height="46" rx="14" fill="#56c13a"/><rect x="20" y="86" width="50" height="40" rx="6" fill="#2b2b2b"/><circle cx="60" cy="160" r="18" fill="#222"/><circle cx="170" cy="160" r="18" fill="#222"/><circle cx="60" cy="160" r="7" fill="#999"/><circle cx="170" cy="160" r="7" fill="#999"/></g>`,
 sander:`<g><ellipse cx="110" cy="150" rx="72" ry="18" fill="#333"/><ellipse cx="110" cy="132" rx="72" ry="30" fill="#f1722a"/><ellipse cx="110" cy="124" rx="38" ry="14" fill="#c9561b"/><path d="M110 112 170 80" stroke="#444" stroke-width="12" stroke-linecap="round"/></g>`
};
const art=k=>`<svg class="art" viewBox="0 0 220 200">${ART[k]}</svg>`;

/* ---------- State (persisted) ---------- */
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let saved=load('toolly_saved',[]);       // tool ids
let borrowed=load('toolly_borrowed',[]); // tool ids
let history=load('toolly_history',[]);   // {id,date}
const view={ov:{cat:'All tools',q:''},br:{cat:'All tools',q:''},sv:{cat:'All tools',q:''}};

/* ---------- Helpers ---------- */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const arrow='<svg class="arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const isOut=t=>!t.avail||borrowed.includes(t.id);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)}

function card(t){
  const out=isOut(t), on=saved.includes(t.id);
  return `<article class="card" data-open="${t.id}">
    <div class="thumb">${art(t.art)}
      <span class="tag ${out?'out':''}">${out?'Out on a project':'Available now'}</span>
      <button class="heart ${on?'on':''}" data-heart="${t.id}" aria-label="Save tool"><svg viewBox="0 0 24 24"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/></svg></button>
    </div>
    <div class="info"><div class="cat">${t.cat}</div><h3>${t.name}</h3>
      <div class="owner"><span class="avatar">${t.ini}</span>${t.owner}<span class="d"><svg viewBox="0 0 24 24" stroke-width="2"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/></svg>${t.km} km away</span></div>
      <div class="foot"><span><b>Free</b><small>to borrow</small></span><span class="link">View tool ${arrow}</span></div>
    </div></article>`;
}
function filtered(scope,{onlySaved=false,avail=false,sort='rec'}={}){
  const {cat,q}=view[scope];
  let list=TOOLS.filter(t=>(cat==='All tools'||t.cat===cat)&&t.name.toLowerCase().includes(q.toLowerCase()));
  if(onlySaved)list=list.filter(t=>saved.includes(t.id));
  if(avail)list=list.filter(t=>!isOut(t));
  if(sort==='near')list.sort((a,b)=>a.km-b.km);
  if(sort==='az')list.sort((a,b)=>a.name.localeCompare(b.name));
  return list;
}

/* ---------- Render ---------- */
function renderChips(){
  $$('.chips').forEach(c=>{const s=c.dataset.scope;
    c.innerHTML=CATS.map(x=>`<button class="chip ${view[s].cat===x?'on':''}" data-chip="${s}" data-cat="${x}">${x}</button>`).join('')});
}
function renderBrowse(){
  const l=filtered('br',{avail:$('#availBr').checked,sort:$('#sortBr').value});
  $('#grid-br').innerHTML=l.length?l.map(card).join(''):`<p class="sub">No tools match your search.</p>`;
  $('#browseCount').textContent=`${l.length} useful tools from people in your community.`;
}
function renderOverview(){
  const l=filtered('ov');
  $('#grid-ov').innerHTML=l.length?l.map(card).join(''):`<p class="sub">No tools match your search.</p>`;
  $('#statActive').textContent=String(borrowed.length).padStart(2,'0');
  $('#statShared').textContent=216+history.length;
}
function renderSaved(){
  const l=filtered('sv',{onlySaved:true,avail:$('#availSv').checked,sort:$('#sortSv').value});
  $('#savedCount').textContent=`${saved.length} useful tools saved for your next project.`;
  $('#savedBody').innerHTML=l.length?`<div class="grid">${l.map(card).join('')}</div>`:
   `<div class="empty"><div class="ic" style="background:none"><svg viewBox="0 0 24 24" style="width:34px;height:34px;stroke:#6d8a5e"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/></svg></div>
   <h3>Make room for your next idea</h3><p>Tap the heart on a tool to save it here.</p>
   <button class="btn" data-go="browse">Browse all tools ${arrow}</button></div>`;
}
function renderBorrow(){
  const l=borrowed.map(id=>TOOLS.find(t=>t.id===id));
  $('#borrowBody').innerHTML=l.length?`<div class="list">${l.map(t=>`
    <div class="row"><div class="rthumb">${art(t.art)}</div>
    <div class="grow"><h4>${t.name}</h4><small>Borrowed from ${t.owner} · ${t.km} km away</small></div>
    <span class="pill">In your hands</span>
    <button class="btn sm" data-return="${t.id}">Return tool</button></div>`).join('')}</div>`:
   `<div class="empty"><div class="ic"><svg viewBox="0 0 24 24"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/></svg></div>
   <h3>Your next project is waiting</h3><p>Borrow something useful from a neighbor — without buying something new.</p>
   <button class="btn" data-go="browse">Explore the tool library ${arrow}</button></div>`;
}
function renderHistory(){
  $('#historyBody').innerHTML=history.length?`<div class="list">${history.slice().reverse().map(h=>{const t=TOOLS.find(x=>x.id===h.id);return `
    <div class="row"><div class="rthumb">${art(t.art)}</div>
    <div class="grow"><h4>${t.name}</h4><small>From ${t.owner} · returned ${h.date}</small></div><span class="pill">Returned ✓</span></div>`}).join('')}</div>`:
   `<div class="empty"><div class="ic"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/></svg></div>
   <h3>Your sharing story starts here</h3><p>Borrow something useful from a neighbor — without buying something new.</p>
   <button class="btn" data-go="browse">Explore the tool library ${arrow}</button></div>`;
}
function renderAll(){renderChips();renderOverview();renderBrowse();renderSaved();renderBorrow();renderHistory()}

/* ---------- Navigation ---------- */
const TITLES={overview:'Overview',browse:'Browse tools',borrowings:'My borrowings',history:'Returns & history',saved:'Saved tools'};
function go(p){
  $$('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+p));
  $$('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===p));
  $('#crumb').textContent=TITLES[p];
  window.scrollTo({top:0,behavior:'smooth'});
  history_state=p;try{location.hash=p}catch{}
}
let history_state='overview';

/* ---------- Modal ---------- */
function openTool(id){
  const t=TOOLS.find(x=>x.id===id), out=isOut(t), mine=borrowed.includes(id);
  $('#sheet').innerHTML=`<div class="thumb">${art(t.art)}<span class="tag ${out?'out':''}">${out?'Out on a project':'Available now'}</span></div>
  <div class="body"><div class="cat">${t.cat}</div><h3>${t.name}</h3>
  <p>${t.desc}<br><br>Shared by <b>${t.owner}</b> · ${t.km} km away · Free to borrow</p>
  <div class="acts"><button class="btn sm" data-borrow="${id}" ${out?'disabled':''}>${mine?'Already borrowed':out?'Not available':'Borrow this tool'}</button>
  <button class="ghost" data-close>Close</button></div></div>`;
  $('#modal').classList.add('open');
}
const closeModal=()=>$('#modal').classList.remove('open');

/* ---------- Events ---------- */
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]'); if(g){go(g.dataset.go);return}
  const n=e.target.closest('#nav button'); if(n){go(n.dataset.page);return}
  const h=e.target.closest('[data-heart]');
  if(h){e.stopPropagation();const id=+h.dataset.heart;
    saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];save('toolly_saved',saved);
    toast(saved.includes(id)?'Saved for later ♥':'Removed from saved');renderAll();return}
  const c=e.target.closest('[data-chip]'); if(c){view[c.dataset.chip].cat=c.dataset.cat;renderAll();return}
  const o=e.target.closest('[data-open]'); if(o){openTool(+o.dataset.open);return}
  const b=e.target.closest('[data-borrow]');
  if(b&&!b.disabled){const id=+b.dataset.borrow;borrowed.push(id);save('toolly_borrowed',borrowed);closeModal();toast('Borrowed! Enjoy your project 🛠️');renderAll();return}
  const r=e.target.closest('[data-return]');
  if(r){const id=+r.dataset.return;borrowed=borrowed.filter(x=>x!==id);
    history.push({id,date:new Date().toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})});
    save('toolly_borrowed',borrowed);save('toolly_history',history);toast('Thanks for returning it with care 💚');renderAll();return}
  if(e.target.matches('[data-close]')||e.target.id==='modal')closeModal();
});
document.addEventListener('input',e=>{
  if(e.target.dataset.scope){view[e.target.dataset.scope].q=e.target.value;
    const s=e.target.dataset.scope;
    if(s==='ov')renderOverview();if(s==='br')renderBrowse();if(s==='sv')renderSaved()}
});
['availBr','sortBr'].forEach(i=>$('#'+i).addEventListener('change',renderBrowse));
['availSv','sortSv'].forEach(i=>$('#'+i).addEventListener('change',renderSaved));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

renderAll();
const start=(location.hash||'').slice(1); if(TITLES[start])go(start);
