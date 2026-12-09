const WIDGETS=[
 ['todo','To-do','pink'],['notes','Notes','yellow'],['sticky','Sticky note','yellow'],['pomodoro','Pomodoro','coral'],
 ['world','World clock','sky'],['weather','Weather','sky'],['calendar','Calendar','lavender'],['events','Events','peach'],
 ['folder','App folder','mint'],['gmail','Gmail','pink'],['github','GitHub','lavender'],['gitlab','GitLab','coral'],
 ['jira','Jira','sky'],['pinterest','Pinterest','pink'],['watch','Keep Watching','teal']
];
const ENGINES={brave:q=>`https://search.brave.com/search?q=${enc(q)}`,google:q=>`https://www.google.com/search?q=${enc(q)}`,youtube:q=>`https://www.youtube.com/results?search_query=${enc(q)}`,github:q=>`https://github.com/search?q=${enc(q)}`,chatgpt:q=>`https://chatgpt.com/?q=${enc(q)}`,claude:q=>`https://claude.ai/new?q=${enc(q)}`,perplexity:q=>`https://www.perplexity.ai/search?q=${enc(q)}`,duckduckgo:q=>`https://duckduckgo.com/?q=${enc(q)}`};
function enc(s){return encodeURIComponent(s)} const $=id=>document.getElementById(id); const uid=()=>Math.random().toString(36).slice(2,10);
function defaultWidgets(){return WIDGETS.map(([id],i)=>({id,visible:['todo','notes','pomodoro','weather'].includes(id),size:'s',x:20+(i%4)*300,y:20+Math.floor(i/4)*190}))}
function makeMode(id,name,apps,theme='lavender'){return{id,name,theme,customWallpaper:'',foreground:'',blur:0,dim:8,night:false,hour24:false,smallClock:true,clockSize:150,clockWeight:850,clockFade:100,clockPos:0,clockColour:'',apps,todos:[],notes:'',sticky:'',events:[],widgets:defaultWidgets()}}
const app=(name,url)=>({id:uid(),type:'app',name,url});
const DEFAULTS={mode:'chill',sound:false,searchEngine:'brave',dockStyle:'bar',widgetLayout:'grid',weatherCity:'Pune',weatherCoords:null,watchEnabled:true,
 modes:[
  makeMode('chill','Chill',[app('YouTube','https://www.youtube.com'),app('Instagram','https://www.instagram.com'),app('Spotify','https://open.spotify.com'),{id:uid(),type:'folder',name:'Watch',children:[app('Netflix','https://www.netflix.com'),app('Prime Video','https://www.primevideo.com'),app('JioHotstar','https://www.hotstar.com')]},app('Reddit','https://www.reddit.com')],'lavender'),
  makeMode('work','Work',[app('GitHub','https://github.com'),app('LinkedIn','https://www.linkedin.com'),app('Notion','https://www.notion.so'),app('Gmail','https://mail.google.com'),app('ChatGPT','https://chatgpt.com'),app('Claude','https://claude.ai')],'sky')
 ],notes:[],services:{gmail:{},github:{username:'',token:''},gitlab:{username:'',token:''},jira:{base:'',email:'',token:''},pinterest:{token:''}}};
let state=structuredClone(DEFAULTS),editing={index:-1,parent:''},activeNote='',pomo={seconds:1500,timer:null,break:false},serviceCache={},weatherCache=null;
const store={async get(k){if(globalThis.chrome?.storage?.local){const d=await chrome.storage.local.get(k);return d[k]}try{return JSON.parse(localStorage.getItem(k))}catch{return null}},
 async set(k,v){if(globalThis.chrome?.storage?.local)await chrome.storage.local.set({[k]:v});else localStorage.setItem(k,JSON.stringify(v))},
 async remove(k){if(globalThis.chrome?.storage?.local)await chrome.storage.local.remove(k);else localStorage.removeItem(k)}};
const save=()=>store.set('doodletab',state); const mode=()=>state.modes.find(m=>m.id===state.mode)||state.modes[0];
function merge(saved){if(!saved)return structuredClone(DEFAULTS);const s={...structuredClone(DEFAULTS),...saved};s.services={...structuredClone(DEFAULTS.services),...(saved.services||{})};if(!Array.isArray(s.modes)||!s.modes.length)s.modes=structuredClone(DEFAULTS.modes);s.modes.forEach(m=>{m.widgets=mergeWidgets(m.widgets);m.apps=m.apps||[];m.todos=m.todos||[];m.events=m.events||[]});return s}
function mergeWidgets(list){const base=defaultWidgets();if(!Array.isArray(list))return base;const seen=new Set();const out=[];list.forEach(w=>{if(base.some(b=>b.id===w.id)&&!seen.has(w.id)){out.push({...base.find(b=>b.id===w.id),...w});seen.add(w.id)}});base.forEach(b=>{if(!seen.has(b.id))out.push(b)});return out}
let audioCtx;function pop(){if(!state.sound)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.setValueAtTime(520,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(760,audioCtx.currentTime+.09);g.gain.setValueAtTime(.08,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.12);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.13)}catch{}}
document.addEventListener('click',e=>{if(e.target.closest('button'))pop()});
function normalizeUrl(v){v=v.trim();return /^https?:\/\//i.test(v)?v:'https://'+v}
function favicon(url){return globalThis.chrome?.runtime?.getURL?chrome.runtime.getURL(`/_favicon/?pageUrl=${enc(url)}&size=64`):''}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function requestOrigin(origin){if(!globalThis.chrome?.permissions?.request)return true;try{return await chrome.permissions.request({origins:[origin]})}catch{return false}}
async function hasOrigin(origin){if(!globalThis.chrome?.permissions?.contains)return false;try{return await chrome.permissions.contains({origins:[origin]})}catch{return false}}

function renderClock(){const m=mode(),now=new Date();$('date-line').textContent=now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
 const t=now.toLocaleTimeString(undefined,{hour:m.hour24?'2-digit':'numeric',minute:'2-digit',hour12:!m.hour24}).replace(/\s?[AP]M/i,'');$('clock').textContent=t;
 $('small-clock').textContent=m.smallClock?now.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'';
 const h=now.getHours();$('greeting').textContent=h<5?'Still up, Yash?':h<12?'Good morning, Yash':h<17?'Good afternoon, Yash':h<22?'Good evening, Yash':'Wind down, Yash';}
function renderModes(){const wrap=$('mode-switch');wrap.replaceChildren();state.modes.forEach(m=>{const b=document.createElement('button');b.className='mode'+(m.id===state.mode?' active':'');b.textContent=m.name;b.onclick=async()=>{state.mode=m.id;await save();render()};wrap.append(b)})}
function appButton(item,index,parent=''){const b=document.createElement('button');b.className='app';b.type='button';b.draggable=!parent;b.title=`${item.name} (right-click to edit)`;
 const icon=document.createElement('div');icon.className='app-icon'+(item.type==='folder'?' folder-icon':'');
 if(item.type==='folder'){icon.innerHTML='<i></i><i></i><i></i><i></i>'}else{icon.textContent=item.name.charAt(0).toUpperCase();const src=favicon(item.url);if(src){const img=new Image();img.alt='';img.src=src;img.onload=()=>icon.replaceChildren(img)}}
 const label=document.createElement('span');label.textContent=item.name;b.append(icon,label);
 b.onclick=()=>item.type==='folder'?openFolder(item):location.href=item.url;
 b.oncontextmenu=e=>{e.preventDefault();openAppDialog(index,parent)};
 b.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',String(index)));
 b.addEventListener('dragover',e=>e.preventDefault());
 b.addEventListener('drop',async e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));if(!Number.isInteger(from)||from===index)return;const apps=mode().apps;const[moved]=apps.splice(from,1);apps.splice(index,0,moved);await save();renderDock()});
 b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const apps=[...$('dock').querySelectorAll('.app')];const i=apps.indexOf(b);apps[(i+(e.key==='ArrowRight'?1:-1)+apps.length)%apps.length]?.focus()}});
 return b}
function renderDock(){const dock=$('dock');dock.replaceChildren();mode().apps.forEach((item,i)=>dock.append(appButton(item,i)));
 const add=document.createElement('button');add.className='app add-app';add.innerHTML='<div class="app-icon">+</div><span>Add app</span>';add.onclick=()=>openAppDialog(-1,'');dock.append(add);
 const drawer=state.dockStyle==='drawer';$('drawer-toggle').classList.toggle('hidden',!drawer);dock.classList.toggle('drawer-closed',drawer&&!dock.dataset.open)}
$('drawer-toggle').onclick=()=>{const d=$('dock');d.dataset.open=d.dataset.open?'':'1';renderDock()};
function openFolder(folder){$('folder-title').textContent=folder.name;const grid=$('folder-grid');grid.replaceChildren();
 (folder.children||[]).forEach((child,i)=>grid.append(appButton(child,i,folder.id)));
 const add=document.createElement('button');add.className='app add-app';add.innerHTML='<div class="app-icon">+</div><span>Add app</span>';add.onclick=()=>{$('folder-dialog').close();openAppDialog(-1,folder.id)};grid.append(add);$('folder-dialog').showModal()}
$('folder-close').onclick=()=>$('folder-dialog').close();
function parentList(parent){if(!parent)return mode().apps;const f=mode().apps.find(a=>a.id===parent);return f?(f.children=f.children||[]):mode().apps}
function openAppDialog(index,parent){editing={index,parent};const item=index>=0?parentList(parent)[index]:null;
 $('app-dialog-title').textContent=item?'Edit app':'Add app';$('app-type').value=item?.type||'app';$('app-name').value=item?.name||'';$('app-url').value=item?.url||'';
 $('app-delete').style.display=item?'':'none';const sel=$('app-parent');sel.innerHTML='<option value="">Dock</option>'+mode().apps.filter(a=>a.type==='folder').map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join('');sel.value=parent||'';
 syncAppType();$('app-dialog').showModal();$('app-name').focus()}
function syncAppType(){$('app-url-wrap').style.display=$('app-type').value==='folder'?'none':''}
$('app-type').onchange=syncAppType;$('app-cancel').onclick=()=>$('app-dialog').close();
$('app-form').onsubmit=async e=>{e.preventDefault();const type=$('app-type').value,name=$('app-name').value.trim();if(!name)return;
 const old=editing.index>=0?parentList(editing.parent)[editing.index]:null;
 const item=type==='folder'?{id:old?.id||uid(),type,name,children:old?.children||[]}:{id:old?.id||uid(),type,name,url:normalizeUrl($('app-url').value)};
 const targetParent=$('app-parent').value;
 if(editing.index>=0&&targetParent===editing.parent)parentList(editing.parent)[editing.index]=item;
 else{if(editing.index>=0)parentList(editing.parent).splice(editing.index,1);parentList(targetParent).push(item)}
 await save();$('app-dialog').close();renderDock();renderWidgets()};
$('app-delete').onclick=async()=>{if(editing.index<0)return;parentList(editing.parent).splice(editing.index,1);await save();$('app-dialog').close();renderDock();renderWidgets()};
function flattenApps(){const out=[];mode().apps.forEach(a=>{if(a.type==='folder')(a.children||[]).forEach(c=>out.push(c));else out.push(a)});return out}
$('search-input').addEventListener('input',()=>{const q=$('search-input').value.trim().toLowerCase();const box=$('app-results');
 const hits=q?flattenApps().filter(a=>a.name.toLowerCase().includes(q)).slice(0,6):[];
 box.className=hits.length?'show':'';box.innerHTML=hits.map(a=>`<button type="button" class="result" data-url="${esc(a.url)}">${esc(a.name)} <span class="muted">${esc(a.url)}</span></button>`).join('');
 box.querySelectorAll('.result').forEach(b=>b.onclick=()=>location.href=b.dataset.url)});
$('search-form').onsubmit=async e=>{e.preventDefault();const q=$('search-input').value.trim();if(!q)return;state.searchEngine=$('search-engine').value;await save();
 const hit=flattenApps().find(a=>a.name.toLowerCase()===q.toLowerCase());if(hit)location.href=hit.url;
 else if(/^[^\s]+\.[^\s]+$/.test(q))location.href=normalizeUrl(q);else location.href=ENGINES[state.searchEngine](q)};
document.addEventListener('keydown',e=>{const tag=document.activeElement?.tagName;const typing=/INPUT|TEXTAREA|SELECT/.test(tag||'');
 if(!typing&&(e.key==='/'||(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey))){e.preventDefault();$('search-input').focus();if(e.key!=='/')$('search-input').value+=e.key;$('search-input').dispatchEvent(new Event('input'))}
 if(e.key==='Escape'){$('settings').classList.remove('open');$('notes-app').classList.add('hidden');$('depth-editor').classList.add('hidden')}});

function widgetMeta(id){return WIDGETS.find(w=>w[0]===id)}
function renderWidgets(){const wrap=$('widgets');wrap.className=state.widgetLayout==='free'?'free':'';wrap.replaceChildren();
 mode().widgets.filter(w=>w.visible).forEach(cfg=>{const[,title,accent]=widgetMeta(cfg.id);const card=document.createElement('article');
  card.className=`widget accent-${accent} size-${cfg.size}`;card.dataset.id=cfg.id;
  if(state.widgetLayout==='free'){card.style.left=cfg.x+'px';card.style.top=cfg.y+'px'}
  card.innerHTML=`<div class="widget-head"><h2>${title}</h2><div class="widget-tools"><button class="mini size-btn" title="Cycle size">Size</button><button class="mini hide-btn" title="Hide widget">Hide</button></div></div><div class="widget-body"></div>`;
  card.querySelector('.size-btn').onclick=async()=>{cfg.size=cfg.size==='s'?'m':cfg.size==='m'?'l':'s';await save();renderWidgets()};
  card.querySelector('.hide-btn').onclick=async()=>{cfg.visible=false;await save();renderWidgets();renderWidgetToggles()};
  const head=card.querySelector('.widget-head');head.draggable=state.widgetLayout==='grid';
  head.addEventListener('dragstart',e=>e.dataTransfer.setData('text/widget',cfg.id));
  card.addEventListener('dragover',e=>e.preventDefault());
  card.addEventListener('drop',async e=>{e.preventDefault();const fromId=e.dataTransfer.getData('text/widget');if(!fromId||fromId===cfg.id)return;const list=mode().widgets;const from=list.findIndex(w=>w.id===fromId),to=list.findIndex(w=>w.id===cfg.id);const[moved]=list.splice(from,1);list.splice(to,0,moved);await save();renderWidgets()});
  if(state.widgetLayout==='free')makeFreeDrag(card,cfg);
  wrap.append(card);fillWidget(cfg.id,card.querySelector('.widget-body'))})}
function makeFreeDrag(card,cfg){const head=card.querySelector('.widget-head');head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const sx=e.clientX-cfg.x,sy=e.clientY-cfg.y;
 const move=ev=>{cfg.x=Math.max(0,ev.clientX-sx);cfg.y=Math.max(0,ev.clientY-sy);card.style.left=cfg.x+'px';card.style.top=cfg.y+'px'};
 const up=async()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);await save()};addEventListener('pointermove',move);addEventListener('pointerup',up)})}
function fillWidget(id,body){const m=mode();
 if(id==='todo'){body.innerHTML=`<form class="inline-form"><input placeholder="Add one task" maxlength="90"><button class="pill primary">Add</button></form><ul class="list"></ul>`;
  const list=body.querySelector('.list');m.todos.forEach((t,i)=>{const li=document.createElement('li');if(t.done)li.className='done';li.innerHTML=`<input type="checkbox" ${t.done?'checked':''}><span>${esc(t.text)}</span><button class="mini">×</button>`;
   li.querySelector('input').onchange=async e=>{t.done=e.target.checked;await save();renderWidgets()};li.querySelector('button').onclick=async()=>{m.todos.splice(i,1);await save();renderWidgets()};list.append(li)});
  body.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=e.target.querySelector('input').value.trim();if(v){m.todos.unshift({text:v,done:false});await save();renderWidgets()}};return}
 if(id==='notes'){body.innerHTML=`<textarea placeholder="Quick note for this mode">${esc(m.notes)}</textarea><button class="pill ghost">Open notes app</button>`;
  const ta=body.querySelector('textarea');ta.oninput=()=>{m.notes=ta.value;clearTimeout(ta._t);ta._t=setTimeout(save,250)};body.querySelector('button').onclick=openNotes;return}
 if(id==='sticky'){body.classList.add('sticky');body.innerHTML=`<textarea placeholder="Sticky thought">${esc(m.sticky)}</textarea>`;const ta=body.querySelector('textarea');ta.oninput=()=>{m.sticky=ta.value;clearTimeout(ta._t);ta._t=setTimeout(save,250)};return}
 if(id==='pomodoro'){body.innerHTML=`<div class="big-time" id="pomo-time"></div><div class="row"><button class="pill primary" id="pomo-toggle"></button><button class="pill ghost" id="pomo-reset">Reset</button><span class="muted" id="pomo-label"></span></div>`;renderPomo();
  body.querySelector('#pomo-toggle').onclick=togglePomo;body.querySelector('#pomo-reset').onclick=resetPomo;return}
 if(id==='world'){const zones=[['Pune','Asia/Kolkata'],['London','Europe/London'],['New York','America/New_York'],['Tokyo','Asia/Tokyo']];
  body.innerHTML=zones.map(([n,z])=>`<div class="row" style="justify-content:space-between"><b>${n}</b><span>${new Date().toLocaleTimeString(undefined,{timeZone:z,hour:'numeric',minute:'2-digit'})}</span></div>`).join('');return}
 if(id==='weather'){body.innerHTML=weatherCache?`<div class="big-time">${Math.round(weatherCache.temp)}°C</div><div><b>${esc(weatherCache.place)}</b></div><div class="muted">${esc(weatherCache.label)} · Wind ${Math.round(weatherCache.wind)} km/h</div>`:`<p class="hint">Weather for ${esc(state.weatherCity)} loads from Open-Meteo after permission.</p><button class="pill primary">Load weather</button>`;
  body.querySelector('button')?.addEventListener('click',loadWeather);return}
 if(id==='calendar'){const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),first=new Date(y,mo,1).getDay(),days=new Date(y,mo+1,0).getDate();
  let cells=['S','M','T','W','T','F','S'].map(d=>`<b>${d}</b>`).join('')+Array(first).fill('<span></span>').join('');
  for(let d=1;d<=days;d++)cells+=`<span class="${d===now.getDate()?'today':''}">${d}</span>`;
  body.innerHTML=`<b>${now.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><div class="calendar-grid">${cells}</div>`;return}
 if(id==='events'){body.innerHTML=`<form class="inline-form"><input type="date" required><input placeholder="Event" required><button class="pill primary">Add</button></form><ul class="list"></ul>`;
  const list=body.querySelector('.list');[...m.events].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,6).forEach(ev=>{const li=document.createElement('li');li.innerHTML=`<b>${esc(ev.date.slice(5))}</b><span>${esc(ev.title)}</span>`;list.append(li)});
  body.querySelector('form').onsubmit=async e=>{e.preventDefault();const[d,t]=e.target.querySelectorAll('input');m.events.push({date:d.value,title:t.value.trim()});await save();renderWidgets()};return}
 if(id==='folder'){const folders=m.apps.filter(a=>a.type==='folder');body.innerHTML=folders.length?folders.map(f=>`<button class="watch-card" data-id="${f.id}"><b>${esc(f.name)}</b><span class="muted">${(f.children||[]).length} apps</span></button>`).join(''):'<p class="hint">Add a folder from the dock + button.</p>';
  body.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>openFolder(folders.find(f=>f.id===b.dataset.id)));return}
 if(id==='watch'){body.innerHTML='<p class="hint">Loading local watch history…</p>';renderWatch(body);return}
 if(['gmail','github','gitlab','jira','pinterest'].includes(id)){renderService(id,body);return}
}
function renderPomo(){const el=$('pomo-time');if(!el)return;el.textContent=`${String(Math.floor(pomo.seconds/60)).padStart(2,'0')}:${String(pomo.seconds%60).padStart(2,'0')}`;
 $('pomo-toggle').textContent=pomo.timer?'Pause':'Start';$('pomo-label').textContent=pomo.break?'Break':'Focus'}
function togglePomo(){if(pomo.timer){clearInterval(pomo.timer);pomo.timer=null}else{pomo.timer=setInterval(()=>{pomo.seconds--;if(pomo.seconds<=0){clearInterval(pomo.timer);pomo.timer=null;pomo.break=!pomo.break;pomo.seconds=pomo.break?300:1500}renderPomo()},1000)}renderPomo()}
function resetPomo(){clearInterval(pomo.timer);pomo={seconds:1500,timer:null,break:false};renderPomo()}
async function renderWatch(body){const items=await store.get('doodletab-watch')||[];
 if(!state.watchEnabled){body.innerHTML='<p class="hint">Keep Watching is off.</p>';return}
 if(!items.length){body.innerHTML='<p class="hint">Watch something on Netflix, Prime Video or JioHotstar in Brave. Progress saved locally will appear here.</p>';return}
 body.innerHTML=items.slice(0,5).map(w=>`<button class="watch-card" data-url="${esc(w.url)}">${w.poster?`<img src="${esc(w.poster)}" alt="">`:''}<span><b>${esc(w.title)}</b><br><span class="muted">${esc(w.episode||w.service)}</span><span class="progress"><i style="width:${Math.min(100,Math.max(0,w.progress||0))}%"></i></span></span></button>`).join('');
 body.querySelectorAll('[data-url]').forEach(b=>b.onclick=()=>location.href=b.dataset.url)}

const SERVICE_ORIGINS={gmail:'https://mail.google.com/*',github:'https://api.github.com/*',gitlab:'https://gitlab.com/*',jira:'https://*.atlassian.net/*',pinterest:'https://api.pinterest.com/*'};
function renderService(id,body){const cached=serviceCache[id];
 if(cached?.html){body.innerHTML=cached.html;return}
 body.innerHTML=`<p class="hint">${serviceHint(id)}</p><div class="row"><button class="pill primary">Connect / refresh</button><button class="pill ghost">Settings</button></div><div class="service-out"></div>`;
 const[out]=[body.querySelector('.service-out')];
 body.querySelector('.primary').onclick=async()=>{out.innerHTML='<p class="hint">Connecting…</p>';try{const html=await loadService(id);serviceCache[id]={html};body.innerHTML=html}catch(err){out.innerHTML=`<p class="hint">${esc(err.message||err)}</p>`}};
 body.querySelector('.ghost').onclick=()=>{$('settings').classList.add('open')}}
function serviceHint(id){return{gmail:'Reads Gmail inbox feeds for signed-in accounts after permission. No mail is sent anywhere else.',github:'Shows profile and contribution total when a token is added.',gitlab:'Shows GitLab profile and project count.',jira:'Shows issues assigned to you from your Jira Cloud site.',pinterest:'Shows your Pinterest account and boards with your access token.'}[id]}
async function loadService(id){const ok=await requestOrigin(SERVICE_ORIGINS[id]);if(!ok)throw new Error('Permission was not granted.');
 if(id==='gmail'){let cards=[];for(let i=0;i<4;i++){try{const r=await fetch(`https://mail.google.com/mail/u/${i}/feed/atom`,{credentials:'include'});if(!r.ok)continue;const text=await r.text();const doc=new DOMParser().parseFromString(text,'text/xml');const title=doc.querySelector('title')?.textContent||'';const email=(title.match(/[\w.+-]+@[\w.-]+/)||[])[0]||`Account ${i+1}`;const count=doc.querySelectorAll('entry').length;cards.push(`<a class="watch-card" href="https://mail.google.com/mail/u/${i}/"><span><b>${esc(email)}</b><br><span class="muted">${count} unread in feed</span></span></a>`)}catch{}}
  if(!cards.length)throw new Error('No signed-in Gmail feed could be read in Brave.');return cards.join('')}
 if(id==='github'){const cfg=state.services.github;if(!cfg.username)throw new Error('Add your GitHub username in Settings first.');
  const headers=cfg.token?{Authorization:`Bearer ${cfg.token}`}:{};const r=await fetch(`https://api.github.com/users/${enc(cfg.username)}`,{headers});if(!r.ok)throw new Error('GitHub profile could not be loaded.');const u=await r.json();
  let contrib='Add a token in Settings for contribution total.';
  if(cfg.token){const gr=await fetch('https://api.github.com/graphql',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({query:'query{viewer{contributionsCollection{contributionCalendar{totalContributions}}}}'})});const gj=await gr.json();const total=gj?.data?.viewer?.contributionsCollection?.contributionCalendar?.totalContributions;if(total!=null)contrib=`${total} contributions in the last year.`}
  return `<div class="big-time">${u.public_repos}</div><b>@${esc(u.login)}</b><p class="hint">${u.followers} followers · ${esc(contrib)}</p>`}
 if(id==='gitlab'){const cfg=state.services.gitlab;if(!cfg.username)throw new Error('Add your GitLab username in Settings first.');
  const headers=cfg.token?{'PRIVATE-TOKEN':cfg.token}:{};const r=await fetch(`https://gitlab.com/api/v4/users?username=${enc(cfg.username)}`,{headers});const users=await r.json();if(!users?.length)throw new Error('GitLab user not found.');
  const pr=await fetch(`https://gitlab.com/api/v4/users/${users[0].id}/projects?per_page=100`,{headers});const projects=await pr.json();
  return `<div class="big-time">${Array.isArray(projects)?projects.length:0}</div><b>@${esc(users[0].username)}</b><p class="hint">Visible projects loaded from GitLab.</p>`}
 if(id==='jira'){const cfg=state.services.jira;if(!cfg.base||!cfg.email||!cfg.token)throw new Error('Add Jira site, email and API token in Settings first.');
  const base=cfg.base.replace(/\/$/,'');const r=await fetch(`${base}/rest/api/3/search?jql=${enc('assignee=currentUser() ORDER BY updated DESC')}&maxResults=5`,{headers:{Authorization:'Basic '+btoa(`${cfg.email}:${cfg.token}`),Accept:'application/json'}});
  if(!r.ok)throw new Error('Jira request failed. Check site, email and token.');const data=await r.json();
  return (data.issues||[]).map(i=>`<div class="watch-card"><span><b>${esc(i.key)}</b><br><span class="muted">${esc(i.fields?.summary||'')}</span></span></div>`).join('')||'<p class="hint">No assigned issues found.</p>'}
 if(id==='pinterest'){const cfg=state.services.pinterest;if(!cfg.token)throw new Error('Add a Pinterest access token in Settings first.');
  const headers={Authorization:`Bearer ${cfg.token}`};const r=await fetch('https://api.pinterest.com/v5/user_account',{headers});if(!r.ok)throw new Error('Pinterest request failed. Check the token.');const u=await r.json();
  const br=await fetch('https://api.pinterest.com/v5/boards?page_size=5',{headers});const boards=await br.json();
  return `<b>@${esc(u.username||'Pinterest')}</b><p class="hint">${(boards.items||[]).map(b=>esc(b.name)).join(' · ')||'No boards returned.'}</p>`}
 throw new Error('Unknown service.')}
async function loadWeather(){const origins=['https://api.open-meteo.com/*','https://geocoding-api.open-meteo.com/*'];
 for(const o of origins){if(!await requestOrigin(o))return}
 let coords=state.weatherCoords,place=state.weatherCity;
 if(!coords){const gr=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${enc(place)}&count=1`);const gj=await gr.json();const hit=gj.results?.[0];if(!hit)return;coords={lat:hit.latitude,lon:hit.longitude};place=`${hit.name}, ${hit.country||''}`}
 const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code,wind_speed_10m`);
 const data=await r.json();const labels={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy',45:'Fog',51:'Drizzle',61:'Rain',71:'Snow',80:'Showers',95:'Thunderstorm'};
 weatherCache={temp:data.current.temperature_2m,wind:data.current.wind_speed_10m,label:labels[data.current.weather_code]||'Weather',place};renderWidgets()}

function openNotes(){$('notes-app').classList.remove('hidden');if(!state.notes.length)state.notes.push({id:uid(),title:'First note',body:'',starred:false,updated:Date.now()});activeNote=activeNote||state.notes[0].id;renderNotes()}
function renderNotes(){const q=$('note-search').value.toLowerCase();const list=$('note-list');list.replaceChildren();
 [...state.notes].sort((a,b)=>(b.starred-a.starred)||b.updated-a.updated).filter(n=>(n.title+n.body).toLowerCase().includes(q)).forEach(n=>{
  const b=document.createElement('button');b.className='note-list-item'+(n.id===activeNote?' active':'');b.innerHTML=`<b>${n.starred?'★ ':''}${esc(n.title||'Untitled')}</b><div class="muted">${esc(n.body.slice(0,80))}</div>`;
  b.onclick=()=>{activeNote=n.id;renderNotes()};list.append(b)});
 const note=state.notes.find(n=>n.id===activeNote);$('note-title').value=note?.title||'';$('note-body').value=note?.body||'';$('note-star').textContent=note?.starred?'Unstar':'Star'}
$('notes-open').onclick=openNotes;$('notes-close').onclick=()=>$('notes-app').classList.add('hidden');$('note-search').oninput=renderNotes;
$('note-new').onclick=async()=>{const n={id:uid(),title:'New note',body:'',starred:false,updated:Date.now()};state.notes.unshift(n);activeNote=n.id;await save();renderNotes()};
function editNote(field,value){const n=state.notes.find(x=>x.id===activeNote);if(!n)return;n[field]=value;n.updated=Date.now();clearTimeout(editNote.t);editNote.t=setTimeout(async()=>{await save();renderNotes()},350)}
$('note-title').oninput=e=>editNote('title',e.target.value);$('note-body').oninput=e=>editNote('body',e.target.value);
$('note-star').onclick=async()=>{const n=state.notes.find(x=>x.id===activeNote);if(n){n.starred=!n.starred;await save();renderNotes()}};
$('note-delete').onclick=async()=>{state.notes=state.notes.filter(n=>n.id!==activeNote);activeNote=state.notes[0]?.id||'';await save();renderNotes()};

function renderWidgetToggles(){const wrap=$('widget-toggles');wrap.innerHTML=mode().widgets.map(w=>{const[,title]=widgetMeta(w.id);return `<label class="check"><input type="checkbox" data-widget="${w.id}" ${w.visible?'checked':''}> ${title}</label>`}).join('');
 wrap.querySelectorAll('[data-widget]').forEach(input=>input.onchange=async()=>{mode().widgets.find(w=>w.id===input.dataset.widget).visible=input.checked;await save();renderWidgets()})}
function renderServiceSettings(){const s=state.services;$('service-settings').innerHTML=`
 <div class="service-box"><h4>GitHub</h4><label>Username<input data-s="github.username" value="${esc(s.github.username)}"></label><label>Token (optional)<input type="password" data-s="github.token" value="${esc(s.github.token)}"></label></div>
 <div class="service-box"><h4>GitLab</h4><label>Username<input data-s="gitlab.username" value="${esc(s.gitlab.username)}"></label><label>Token (optional)<input type="password" data-s="gitlab.token" value="${esc(s.gitlab.token)}"></label></div>
 <div class="service-box"><h4>Jira Cloud</h4><label>Site<input data-s="jira.base" placeholder="https://yourteam.atlassian.net" value="${esc(s.jira.base)}"></label><label>Email<input data-s="jira.email" value="${esc(s.jira.email)}"></label><label>API token<input type="password" data-s="jira.token" value="${esc(s.jira.token)}"></label></div>
 <div class="service-box"><h4>Pinterest</h4><label>Access token<input type="password" data-s="pinterest.token" value="${esc(s.pinterest.token)}"></label></div>
 <button id="service-save" class="pill primary">Save service settings</button>`;
 $('service-save').onclick=async()=>{document.querySelectorAll('[data-s]').forEach(input=>{const[a,b]=input.dataset.s.split('.');state.services[a][b]=input.value.trim()});serviceCache={};await save();renderWidgets()}}
function renderSettings(){const m=mode();$('theme-select').value=m.theme;$('blur-range').value=m.blur;$('dim-range').value=m.dim;$('night-mode').checked=m.night;
 $('hour24').checked=m.hour24;$('small-clock-toggle').checked=m.smallClock;$('clock-size').value=m.clockSize;$('clock-weight').value=m.clockWeight;
 $('clock-fade').value=m.clockFade;$('clock-pos').value=m.clockPos;$('clock-colour').value=m.clockColour||'#111111';
 $('dock-style').value=state.dockStyle;$('widget-layout').value=state.widgetLayout;$('sound-toggle').checked=state.sound;
 $('weather-city').value=state.weatherCity;$('watch-toggle').checked=state.watchEnabled;renderWidgetToggles();renderServiceSettings()}
function render(){const m=mode();document.body.dataset.theme=m.theme;const root=document.documentElement.style;
 root.setProperty('--clock-size',m.clockSize+'px');root.setProperty('--clock-weight',m.clockWeight);root.setProperty('--clock-fade',m.clockFade/100);
 root.setProperty('--clock-y',m.clockPos+'px');root.setProperty('--clock-colour',m.clockColour||(m.theme==='lavender'||m.theme==='peach'?'#111111':'#17324a'));
 root.setProperty('--blur',m.blur+'px');root.setProperty('--dim',String(Math.min(.78,(m.dim+(m.night?28:0))/100)));
 $('wallpaper').style.backgroundImage=m.customWallpaper?`url("${m.customWallpaper}")`:'';
 const fg=$('foreground');fg.src=m.foreground||'';fg.style.display=m.foreground?'block':'none';
 $('hills-front').style.display=m.foreground?'none':'';$('search-engine').value=state.searchEngine;
 renderModes();renderClock();renderDock();renderWidgets();renderSettings()}
$('settings-open').onclick=()=>{$('settings').classList.add('open');$('settings').setAttribute('aria-hidden','false')};
$('settings-close').onclick=()=>{$('settings').classList.remove('open');$('settings').setAttribute('aria-hidden','true')};
function bindMode(id,key,parse=v=>v){$(id).addEventListener('input',async e=>{mode()[key]=parse(e.target.type==='checkbox'?e.target.checked:e.target.value);await save();render()})}
bindMode('theme-select','theme');bindMode('blur-range','blur',Number);bindMode('dim-range','dim',Number);bindMode('night-mode','night');
bindMode('hour24','hour24');bindMode('small-clock-toggle','smallClock');bindMode('clock-size','clockSize',Number);bindMode('clock-weight','clockWeight',Number);
bindMode('clock-fade','clockFade',Number);bindMode('clock-pos','clockPos',Number);bindMode('clock-colour','clockColour');
$('clock-auto').onclick=async()=>{mode().clockColour='';await save();render()};
$('dock-style').onchange=async e=>{state.dockStyle=e.target.value;$('dock').dataset.open='';await save();render()};
$('widget-layout').onchange=async e=>{state.widgetLayout=e.target.value;await save();render()};
$('sound-toggle').onchange=async e=>{state.sound=e.target.checked;await save()};
$('mode-add').onclick=async()=>{const name=prompt('Mode name');if(!name)return;const m=makeMode(uid(),name.trim(),structuredClone(mode().apps),'mint');state.modes.push(m);state.mode=m.id;await save();render()};
$('mode-rename').onclick=async()=>{const name=prompt('Rename mode',mode().name);if(name){mode().name=name.trim();await save();render()}};
$('mode-delete').onclick=async()=>{if(state.modes.length<2)return alert('Keep at least one mode.');if(confirm(`Delete ${mode().name} mode?`)){state.modes=state.modes.filter(m=>m.id!==state.mode);state.mode=state.modes[0].id;await save();render()}};
$('wallpaper-file').onchange=e=>{const file=e.target.files[0];if(!file)return;if(file.size>4500000)return alert('Pick an image under 4.5 MB for Version 1.');
 const r=new FileReader();r.onload=async()=>{mode().customWallpaper=String(r.result);await save();render()};r.readAsDataURL(file)};
$('wallpaper-clear').onclick=async()=>{mode().customWallpaper='';mode().foreground='';await save();render()};
$('weather-save').onclick=async()=>{state.weatherCity=$('weather-city').value.trim()||'Pune';state.weatherCoords=null;weatherCache=null;await save();loadWeather()};
$('weather-geo').onclick=()=>{navigator.geolocation?.getCurrentPosition(async pos=>{state.weatherCoords={lat:pos.coords.latitude,lon:pos.coords.longitude};state.weatherCity='Current location';weatherCache=null;await save();loadWeather()},()=>alert('Location was not allowed.'))};
$('watch-toggle').onchange=async e=>{state.watchEnabled=e.target.checked;await store.set('doodletab-watch-enabled',state.watchEnabled);if(!state.watchEnabled)await store.remove('doodletab-watch');await save();renderWidgets()};
$('watch-clear').onclick=async()=>{await store.remove('doodletab-watch');renderWidgets()};
$('export-settings').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sketlo-settings.json';a.click();URL.revokeObjectURL(a.href)};
$('import-settings').onchange=e=>{const file=e.target.files[0];if(!file)return;file.text().then(async text=>{try{state=merge(JSON.parse(text));await save();render()}catch{alert('That JSON file could not be imported.')}})};
$('reset-all').onclick=async()=>{if(!confirm('Reset Sketlo modes, apps, notes, widgets and settings?'))return;await store.remove('doodletab');await store.remove('doodletab-watch');state=structuredClone(DEFAULTS);weatherCache=null;serviceCache={};render()};

let depth={tool:'paint',img:null,undo:[],drawing:false};
function depthCanvases(){return{bg:$('depth-bg'),fg:$('depth-fg')}}
function snapshotDepth(){const{fg}=depthCanvases();depth.undo.push(fg.toDataURL());if(depth.undo.length>20)depth.undo.shift()}
async function openDepth(){if(!mode().customWallpaper)return alert('Upload a custom photo first, then open the depth editor.');
 $('depth-editor').classList.remove('hidden');const img=new Image();img.src=mode().customWallpaper;await img.decode();depth.img=img;
 const{bg,fg}=depthCanvases();const stage=$('depth-stage');const w=stage.clientWidth,h=stage.clientHeight;
 [bg,fg].forEach(c=>{c.width=w;c.height=h});bg.getContext('2d').drawImage(img,0,0,w,h);
 const fctx=fg.getContext('2d');fctx.clearRect(0,0,w,h);
 if(mode().foreground){const old=new Image();old.src=mode().foreground;await old.decode();fctx.drawImage(old,0,0,w,h)}
 depth.undo=[];$('depth-clock').textContent=$('clock').textContent}
$('depth-open').onclick=openDepth;$('depth-close').onclick=()=>$('depth-editor').classList.add('hidden');
document.querySelectorAll('.depth-tool').forEach(b=>b.onclick=()=>{depth.tool=b.dataset.tool;document.querySelectorAll('.depth-tool').forEach(x=>x.className='pill depth-tool '+(x===b?'primary':'ghost'))});
$('depth-bottom').onclick=()=>{const{fg}=depthCanvases();snapshotDepth();const ctx=fg.getContext('2d');const y=fg.height*.55;ctx.clearRect(0,0,fg.width,fg.height);
 ctx.drawImage(depth.img,0,depth.img.height*.55,depth.img.width,depth.img.height*.45,0,y,fg.width,fg.height*.45)};
$('depth-undo').onclick=async()=>{const last=depth.undo.pop();if(!last)return;const{fg}=depthCanvases();const ctx=fg.getContext('2d');const img=new Image();img.src=last;await img.decode();ctx.clearRect(0,0,fg.width,fg.height);ctx.drawImage(img,0,0)};
$('depth-save').onclick=async()=>{mode().foreground=depthCanvases().fg.toDataURL('image/png');await save();$('depth-editor').classList.add('hidden');render()};
function depthPoint(e){const rect=$('depth-fg').getBoundingClientRect();return{x:(e.clientX-rect.left)*( $('depth-fg').width/rect.width),y:(e.clientY-rect.top)*($('depth-fg').height/rect.height)}}
function depthStroke(e){const{fg}=depthCanvases();const ctx=fg.getContext('2d');const p=depthPoint(e);const r=Number($('brush-size').value)/2;
 ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.clip();
 if(depth.tool==='erase'){ctx.globalCompositeOperation='destination-out';ctx.fillRect(p.x-r,p.y-r,r*2,r*2)}
 else{ctx.globalCompositeOperation='source-over';ctx.drawImage(depth.img,0,0,fg.width,fg.height)}
 ctx.restore()}
$('depth-fg').addEventListener('pointerdown',e=>{snapshotDepth();depth.drawing=true;$('depth-fg').setPointerCapture(e.pointerId);depthStroke(e)});
$('depth-fg').addEventListener('pointermove',e=>{if(depth.drawing)depthStroke(e)});
$('depth-fg').addEventListener('pointerup',()=>depth.drawing=false);

(async()=>{state=merge(await store.get('doodletab'));const watchEnabled=await store.get('doodletab-watch-enabled');if(typeof watchEnabled==='boolean')state.watchEnabled=watchEnabled;
 render();setInterval(renderClock,1000);
 if(mode().widgets.some(w=>w.id==='weather'&&w.visible)&&await hasOrigin('https://api.open-meteo.com/*'))loadWeather()})();
