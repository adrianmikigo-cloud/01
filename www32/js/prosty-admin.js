const key = 'kociewie.prosty-admin.v1';
const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = value => { try { const u = new URL(value, location.href); return ['http:', 'https:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
const fields = [
  ['title','Tytuł','text',true], ['shortDescription','Krótki opis','textarea',true], ['description','Pełny opis','textarea',true],
  ['startDate','Data rozpoczęcia','date'], ['startTime','Godzina rozpoczęcia','time'], ['endDate','Data zakończenia','date'], ['endTime','Godzina zakończenia','time'],
  ['city','Miejscowość','text'], ['venue','Miejsce','text'], ['address','Adres','text'], ['locationId','Identyfikator miejscowości','text'], ['lat','Szerokość geograficzna','number'], ['lng','Długość geograficzna','number'], ['organizer','Organizator','text'],
  ['category','Kategoria główna (identyfikator)','text'], ['categories','Kategorie (identyfikatory po przecinku)','text'], ['price','Cena / informacja o wstępie','text'],
  ['isFree','Bezpłatne','boolean'], ['familyFriendly','Dla rodzin','boolean'], ['featured','Wyróżnione','boolean'], ['status','Status wydarzenia (np. scheduled)','text'], ['timezone','Strefa czasowa','text'], ['sourceName','Nazwa źródła','text'], ['sourceUrl','Link do źródła','url'], ['ticketUrl','Link do biletów','url'], ['dataNotes','Notatka o danych','textarea',true]
];
const names = {new:'Do sprawdzenia',draft:'W edycji',approved:'Zatwierdzone'};
let events = [], queue = {}, media = {}, texts = {}, drafts = {}, selected = null, storageHealthy = true, storageReadable = true;
const message = $('#message'), list = $('#list'), editor = $('#editor');
try {
  const raw = localStorage.getItem(key);
  if (raw) { const parsed = JSON.parse(raw); if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error('bad state'); drafts = parsed; }
} catch {
  storageHealthy = false; storageReadable = false;
  message.textContent = 'Nie można odczytać zapisanych zmian. Nic nie zostało usunięte ani nadpisane. Sprawdź dostępność pamięci przeglądarki.';
  message.className = 'warning';
}
function persist() {
  if (!storageReadable) return false;
  try { localStorage.setItem(key, JSON.stringify(drafts)); storageHealthy = true; return true; }
  catch { storageHealthy = false; message.textContent = 'Nie udało się zapisać zmian w przeglądarce. Nie zamykaj strony; sprawdź miejsce i dostęp do pamięci, a następnie ponów zatwierdzenie.'; message.className = 'warning'; return false; }
}
function state(id) { return drafts[id]?.status || 'new'; }
function current(event) { return {...event, ...(drafts[event.id]?.fields || {})}; }
function draft(id) { return drafts[id] ||= {status:'draft', fields:{}, photos:{}, note:''}; }
function updateCounts() {
  const approved = events.filter(e => state(e.id) === 'approved').length;
  $('#approved-count').textContent = `Zatwierdzone: ${approved} / ${events.length}`;
  $('#export').disabled = !approved || !storageHealthy;
}
// Use the calendar day in Poland, independent of the administrator's time zone.
function warsawToday() {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Warsaw', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
  const get = name => parts.find(part => part.type === name).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
function addCalendarDays(date, days) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}
function matchesPeriod(event, period, today, lastDay) {
  if (period === 'all') return true;
  if (period === 'featured') return event.featured === true;
  const start = event.startDate, end = event.endDate || start;
  if (!start || !end) return false;
  if (period === 'archive') return end < today;
  if (period === 'upcoming') return end >= today;
  if (period === 'three-days') return start <= lastDay && end >= today;
  return false;
}
function renderList() {
  const q = $('#search').value.trim().toLocaleLowerCase('pl'), filter = $('#filter').value, period = $('#period').value;
  const today = warsawToday(), lastDay = addCalendarDays(today, 2);
  const visible = events.filter(e => { const v = current(e); return matchesPeriod(v, period, today, lastDay) && (filter === 'all' || state(e.id) === filter) && [v.title,v.city,v.venue].some(s => String(s || '').toLocaleLowerCase('pl').includes(q)); });
  $('#count').textContent = `Pokazano ${visible.length} z ${events.length}`;
  list.innerHTML = visible.map(e => {const v=current(e), s=state(e.id);return `<button type="button" class="event-item ${selected===e.id?'active':''}" data-open="${esc(e.id)}" ${selected===e.id?'aria-current="true"':''}><strong>${esc(v.title)}</strong><small>${esc(v.startDate || 'Brak daty')} · ${esc(v.city || 'Brak miejscowości')}</small><span class="badge ${esc(s)}">${names[s] || names.draft}</span></button>`}).join('') || '<p class="empty">Brak wydarzeń dla tych filtrów.</p>';
  updateCounts();
}
function inputField(event, [name,label,type,full]) {
  let value = event[name] ?? ''; if (Array.isArray(value)) value=value.join(', ');
  const attr = `data-field="${name}"`; const element = type === 'textarea' ? `<textarea ${attr} rows="4">${esc(value)}</textarea>` : type === 'boolean' ? `<select ${attr}>${[['','Nie określono'],['true','Tak'],['false','Nie']].map(([v,l])=>`<option value="${v}" ${String(value)===v?'selected':''}>${l}</option>`).join('')}</select>` : `<input ${attr} type="${type}" ${type==='number'?'step="any"':''} value="${esc(value)}">`;
  return `<label class="field ${full?'full':''}"><span>${label}</span>${element}</label>`;
}
function photoData(event) {
  const approved = Array.isArray(media[event.id]?.images) ? media[event.id].images : [];
  const candidates = Array.isArray(queue[event.id]?.images) ? queue[event.id].images : [];
  return [...new Set([...approved, ...candidates])].filter(url => typeof url === 'string' && safeUrl(url) && /^https?:\/\//i.test(url)).map(url=>({url, approved:approved.includes(url)}));
}
function renderEditor() {
  const base=events.find(e=>e.id===selected); if (!base) return;
  const event=current(base), d=drafts[base.id] || {}, photos=photoData(base), source=safeUrl(event.sourceUrl), sourceText=texts[base.id]?.text;
  const catalogImage = safeUrl(event.image?.webp || event.image?.jpg || event.image?.avif || (typeof event.image === 'string' ? event.image : ''));
  editor.innerHTML=`<div class="editor-head"><p class="eyebrow">EDYCJA WYDARZENIA</p><h2>${esc(event.title)}</h2><p>${esc(base.id)} ${source?` · <a class="source-link" href="${esc(source)}" target="_blank" rel="noopener noreferrer">Otwórz źródło ↗</a>`:''}</p><span class="badge ${esc(state(base.id))}" id="editor-badge">${names[state(base.id)]}</span></div>
    <div class="editor-body"><h3 class="section-title">Dane wydarzenia</h3><p class="section-help">Zmiany zapisują się automatycznie w tej przeglądarce. Zmiana zatwierdzonego wydarzenia cofa jego zatwierdzenie.</p><div class="fields">${fields.map(f=>inputField(event,f)).join('')}</div>
    <details><summary>Pełny tekst ze źródła ${sourceText?'':'· brak'}</summary><p class="section-help">Materiał pomocniczy — nie jest publikowany automatycznie. W razie potrzeby opracuj go redakcyjnie w polu opisu.</p><div class="source-text">${esc(sourceText || 'Brak pobranego tekstu źródłowego.')}</div></details>
    <details><summary>Zdjęcie główne i zdjęcia ze źródła · ${photos.length}</summary><p class="section-help">Obecne zdjęcie katalogowe pozostanie bez zmian, dopóki redakcja nie wprowadzi nowej grafiki ręcznie.</p>${catalogImage?`<div class="photo catalog-photo"><a href="${esc(catalogImage)}" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="${esc(catalogImage)}" alt="Obecne zdjęcie główne"></a><div class="photo-content"><small>Obecne zdjęcie główne w katalogu</small><a href="${esc(catalogImage)}" target="_blank" rel="noopener noreferrer">Otwórz obraz ↗</a></div></div>`:''}<label class="field"><span>Propozycja nowego zdjęcia głównego (pełny adres HTTP lub HTTPS; puste = bez zmiany)</span><input data-main-image type="url" value="${esc(d.mainImageUrl||'')}" placeholder="https://…"></label><p class="section-help">Adres trafia do eksportu jako propozycja zmiany, nie zastępuje automatycznie obecnych wariantów zdjęcia ani galerii.</p><p class="section-help">Zdecyduj osobno o każdym zdjęciu. „Bez zmiany” zachowuje dotychczasowy stan. Nowi kandydaci nie są zatwierdzani automatycznie. Grafika może być reklamą lub zdjęciem innego wydarzenia.</p><div class="photos">${photos.map(({url,approved},i)=>{const value=d.photos?.[url]||'unchanged';return `<article class="photo"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(url)}" alt="Zdjęcie ${i+1} wydarzenia ${esc(event.title)}"></a><div class="photo-content"><small>${approved?'Już zatwierdzone zdjęcie wydarzenia':'Kandydat do sprawdzenia'}</small><label><span class="eyebrow">DECYZJA</span><select data-photo="${esc(url)}" aria-label="Decyzja dla zdjęcia ${i+1}">${[['unchanged','Bez zmiany'],['event','Do wydarzenia'],['place','Do miejsca'],['reject','Odrzuć / usuń']].map(([v,l])=>`<option value="${v}" ${value===v?'selected':''}>${l}</option>`).join('')}</select></label><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Otwórz oryginał ↗</a></div></article>`}).join('') || '<p class="empty">Brak zdjęć źródłowych do sprawdzenia. Obecne grafiki katalogowe pozostają bez zmian.</p>'}</div></details>
    <details><summary>Notatka redakcyjna</summary><label class="field"><span>Uwagi do ręcznej publikacji</span><textarea data-note rows="3">${esc(d.note||'')}</textarea></label></details>
    <div class="actions"><span class="save-status" id="save-status">${storageHealthy?'Zmiany zapisywane lokalnie':'Pamięć niedostępna'}</span><button type="button" id="approve" class="primary">${state(base.id)==='approved'?'Zatwierdzone ✓':'Zatwierdź wydarzenie'}</button></div></div>`;
}
function changed() {
  const d=draft(selected); d.status='draft'; delete d.approvedAt;
  const ok=persist(); $('#save-status').textContent=ok?'Zapisano lokalnie · wymaga zatwierdzenia':'Nie zapisano — sprawdź pamięć'; $('#save-status').className=`save-status ${ok?'':'warning'}`;
  $('#editor-badge').textContent=names.draft; $('#editor-badge').className='badge draft'; $('#approve').textContent='Zatwierdź wydarzenie'; renderList();
}
editor.addEventListener('input', e=>{
  if (!selected || (!e.target.matches('[data-field], [data-note], [data-main-image]'))) return;
  const d=draft(selected);
  if (e.target.hasAttribute('data-note')) d.note=e.target.value;
  else if (e.target.hasAttribute('data-main-image')) d.mainImageUrl=e.target.value;
  else {const name=e.target.dataset.field; d.fields[name]=name==='categories'?e.target.value.split(',').map(s=>s.trim()).filter(Boolean):['isFree','familyFriendly','featured'].includes(name)?(e.target.value===''?null:e.target.value==='true'):['lat','lng'].includes(name)?(e.target.value===''?null:Number(e.target.value)):(['startTime','endTime','price','ticketUrl'].includes(name)&&!e.target.value?null:e.target.value);}
  changed();
});
editor.addEventListener('change', e=>{if (!selected || !e.target.matches('[data-photo]')) return; const d=draft(selected); d.photos ||= {}; if (e.target.value==='unchanged') delete d.photos[e.target.dataset.photo]; else d.photos[e.target.dataset.photo]=e.target.value; changed();});
function validate(event) {
  if (!event.title?.trim()) return 'Uzupełnij tytuł wydarzenia.';
  if (!event.startDate) return 'Uzupełnij datę rozpoczęcia.';
  if (event.endDate && event.endDate < event.startDate) return 'Data zakończenia nie może być wcześniejsza od daty rozpoczęcia.';
  if (event.startTime && event.endTime && (!event.endDate || event.endDate===event.startDate) && event.endTime < event.startTime) return 'Godzina zakończenia nie może być wcześniejsza od godziny rozpoczęcia tego samego dnia.';
  for (const name of ['sourceUrl','ticketUrl']) if (event[name] && (!/^https?:\/\//i.test(event[name]) || !safeUrl(event[name]))) return 'Linki muszą zaczynać się od http:// lub https://.';
  return '';
}
editor.addEventListener('click', e=>{
  if (e.target.id!=='approve') return;
  const base=events.find(x=>x.id===selected), imageUrl=drafts[selected]?.mainImageUrl, problem=validate(current(base)) || (imageUrl && (!/^https?:\/\//i.test(imageUrl) || !safeUrl(imageUrl)) ? 'Adres nowego zdjęcia musi zaczynać się od http:// lub https://.' : '');
  if (problem) { $('#save-status').textContent=problem; $('#save-status').className='save-status warning'; return; }
  const d=draft(selected); d.status='approved'; d.approvedAt=new Date().toISOString();
  if (!persist()) { d.status='draft'; delete d.approvedAt; $('#save-status').textContent='Nie zapisano zatwierdzenia — sprawdź pamięć przeglądarki.'; $('#save-status').className='save-status warning'; renderList(); return; }
  renderList(); renderEditor(); $('#save-status').textContent='Zatwierdzono lokalnie. Zmiany nie zostały opublikowane.';
});
list.addEventListener('click', e=>{const button=e.target.closest('[data-open]');if(!button)return;selected=button.dataset.open;renderList();renderEditor();if(matchMedia('(max-width: 800px)').matches)editor.scrollIntoView({behavior:'smooth',block:'start'});});
$('#search').addEventListener('input',renderList); $('#filter').addEventListener('change',renderList); $('#period').addEventListener('change',renderList);
$('#export').addEventListener('click',()=>{
  if (!storageHealthy) return;
  const records=events.filter(e=>state(e.id)==='approved').map(e=>({event:current(e), originalEvent:e, editorial:{status:'approved',approvedAt:drafts[e.id].approvedAt,note:drafts[e.id].note||'', proposedMainImageUrl:drafts[e.id].mainImageUrl||null, photoDecisions:Object.entries(drafts[e.id].photos||{}).map(([url,decision])=>({url,decision})), existingApprovedSourceImages:media[e.id]?.images||[], sourceUrl:queue[e.id]?.sourceUrl||e.sourceUrl||null}}));
  if (!records.length) return;
  const output={format:'kociewie-event-editorial-review-v1',generatedAt:new Date().toISOString(),autoPublish:false,instructions:'Do ręcznej weryfikacji i publikacji. Decyzje zdjęć są zmianami, nie pełnym zamiennikiem galerii. Pozostałe zdjęcia pozostają bez zmian.',events:records};
  const url=URL.createObjectURL(new Blob([JSON.stringify(output,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='wydarzenia-zatwierdzone-do-publikacji.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
async function load(name) {
  for (let n=0;n<3;n++) {try {const r=await fetch(`./data/${name}${n?`?retry=${Date.now()}-${n}`:''}`,{cache:'no-store'});if(!r.ok)throw Error(`HTTP ${r.status}`);return await r.json();} catch(e) {if(n===2)throw Error(`${name}: ${e.message}`);}}
}
async function init() {
  try {
    const [all,q,m,t]=await Promise.all(['events.json','source-event-media-review.json','source-event-media.json','source-event-text-review.json'].map(load));
    if (!Array.isArray(all)||!q?.events||!m?.events||!t?.events) throw Error('Nieprawidłowa struktura danych');
    events=all;queue=q.events;media=m.events;texts=t.events;$('#total').textContent=events.length;$('#workspace').hidden=false;
    if(storageReadable) { message.textContent='';message.className=''; }
    renderList();
  } catch(e) { message.textContent=`Nie udało się wczytać danych: ${e.message}. Odśwież stronę, aby spróbować ponownie. Lokalne zmiany pozostają bez zmian.`;message.className='warning'; }
}
if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});
init();
