(() => {
  'use strict';
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const toggle = $('.nav-toggle');
  const nav = $('#navigation');
  function closeNav() { if (toggle && nav) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); } }
  toggle?.addEventListener('click', () => { const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
  nav?.addEventListener('click', (event) => { if (event.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeNav(); });
  const read = (key, fallback) => { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

  const sos = $('#sos-form');
  sos?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!sos.reportValidity()) return;
    const data = new FormData(sos);
    const subject = encodeURIComponent(`Zgłoszenie techniczne — ${data.get('typ')}`);
    const body = encodeURIComponent(`Rodzaj problemu: ${data.get('typ')}\nImię: ${data.get('imie')}\nKontakt: ${data.get('kontakt')}\n\nOpis:\n${data.get('opis')}`);
    $('#sos-status').textContent = 'Otwieramy aplikację pocztową. Sprawdź wiadomość i wyślij ją samodzielnie.';
    location.href = `mailto:adrianmikigo@gmail.com?subject=${subject}&body=${body}`;
  });

  for (const form of $$('[data-chat-form]')) {
    const type = form.dataset.chatForm, log = $(`#${type}-log`), status = $(`#${type}-status`);
    const key = 'odnowione-ghost-messages-v1';
    let messages = type === 'ghost' ? read(key, []) : [];
    if (!Array.isArray(messages)) messages = [];
    messages = messages.filter((item) => typeof item === 'string').slice(-100);
    function render() {
      log.replaceChildren();
      const intro = document.createElement('div'); intro.className = 'bubble';
      intro.textContent = type === 'ghost' ? 'To lokalny notatnik rozmowy. Dodaj tekst, aby zobaczyć, jak wygląda wiadomość.' : 'To jedynie podgląd interfejsu. Wiadomości nie są nigdzie wysyłane.';
      log.append(intro);
      for (const text of messages) { const bubble = document.createElement('div'); bubble.className = 'bubble mine'; bubble.textContent = text; log.append(bubble); }
      log.scrollTop = log.scrollHeight;
    }
    form.addEventListener('submit', (event) => {
      event.preventDefault(); const input = $('input', form); const text = input.value.trim();
      if (!text) { status.textContent = 'Wpisz treść wiadomości.'; return; }
      messages.push(text); messages = messages.slice(-100);
      if (type === 'ghost' && !save(key, messages)) status.textContent = 'Nie udało się zapisać lokalnie — wpis jest widoczny tylko w tej karcie.';
      else status.textContent = type === 'ghost' ? 'Dodano lokalnie. Wiadomość nie została wysłana.' : 'Dodano do podglądu. Wiadomość nie została wysłana.';
      input.value = ''; render(); input.focus();
    });
    $(`[data-chat-clear="${type}"]`)?.addEventListener('click', () => { messages = []; if (type === 'ghost') save(key, []); render(); status.textContent = 'Wyczyszczono podgląd.'; });
    render();
  }

  const erp = $('#erp-form');
  if (erp) {
    const key = 'odnowione-erp-demo-v1';
    const sample = () => [{name:'Przygotować zakres prac',project:'Projekt A',done:false},{name:'Ustalić termin spotkania',project:'Projekt B',done:false},{name:'Uporządkować dokumenty',project:'Projekt A',done:true}];
    let tasks = read(key, sample());
    if (!Array.isArray(tasks)) tasks = sample();
    tasks = tasks.filter(t => t && typeof t.name === 'string' && typeof t.project === 'string').slice(0,100);
    const status = $('#erp-status');
    const persist = () => { if (!save(key,tasks)) status.textContent = 'Nie udało się zapisać lokalnie — zmiany są tymczasowe.'; };
    function render() {
      $('#erp-total').textContent = tasks.length; $('#erp-open').textContent = tasks.filter(t => !t.done).length; $('#erp-done').textContent = tasks.filter(t => t.done).length;
      const list = $('#erp-list'); list.replaceChildren();
      if (!tasks.length) { const empty=document.createElement('li');empty.className='empty';empty.textContent='Brak zadań. Dodaj pierwszy wpis.';list.append(empty);return; }
      tasks.forEach((task,index) => {
        const row=document.createElement('li'), info=document.createElement('div'), title=document.createElement('strong'), subtitle=document.createElement('small'), actions=document.createElement('div');
        title.textContent=task.name; subtitle.textContent=`${task.project} · ${task.done ? 'ukończone' : 'do zrobienia'}`;info.append(title,subtitle);
        const complete=document.createElement('button');complete.type='button';complete.className='icon-btn';complete.textContent=task.done?'↺':'✓';complete.setAttribute('aria-label',`${task.done?'Przywróć':'Ukończ'} zadanie ${task.name}`);complete.addEventListener('click',()=>{task.done=!task.done;persist();render();});
        const remove=document.createElement('button');remove.type='button';remove.className='icon-btn';remove.textContent='×';remove.setAttribute('aria-label',`Usuń zadanie ${task.name}`);remove.addEventListener('click',()=>{tasks.splice(index,1);persist();render();});
        actions.style.display='flex';actions.style.gap='6px';actions.append(complete,remove);row.append(info,actions);list.append(row);
      });
    }
    erp.addEventListener('submit',(event)=>{event.preventDefault();const data=new FormData(erp);const name=String(data.get('name')).trim(),project=String(data.get('project')).trim();if(!name||!project){status.textContent='Uzupełnij nazwę i projekt.';return;}if(tasks.length>=100){status.textContent='Limit 100 zadań w wersji demonstracyjnej.';return;}tasks.push({name,project,done:false});status.textContent='Dodano zadanie lokalnie.';persist();render();erp.reset();});
    $('#erp-reset').addEventListener('click',()=>{tasks=sample();status.textContent='Przywrócono przykładowe zadania.';persist();render();});render();
  }

  function localEntries(formSelector, key, listSelector, statusSelector, defaultEntries, build, describe, update) {
    const form = $(formSelector); if (!form) return;
    let entries = read(key, defaultEntries); if (!Array.isArray(entries)) entries = defaultEntries;
    entries = entries.filter((item) => item && typeof item === 'object').slice(0,100);
    const list = $(listSelector), status = $(statusSelector);
    function render() {
      list.replaceChildren();
      if (!entries.length) { const empty = document.createElement('li'); empty.className = 'empty'; empty.textContent = 'Brak wpisów.'; list.append(empty); }
      entries.forEach((item,index) => {
        const row=document.createElement('li'), text=document.createElement('span'), remove=document.createElement('button');
        text.textContent=describe(item);remove.type='button';remove.className='icon-btn';remove.textContent='×';remove.setAttribute('aria-label',`Usuń wpis: ${describe(item)}`);
        remove.addEventListener('click',()=>{entries.splice(index,1);if(!save(key,entries))status.textContent='Nie udało się zapisać zmian lokalnie.';render();});
        row.append(text,remove);list.append(row);
      });
      update?.(entries);
    }
    form.addEventListener('submit',(event)=>{
      event.preventDefault();if(!form.reportValidity())return;
      if(entries.length>=100){status.textContent='Limit 100 wpisów w wersji demonstracyjnej.';return;}
      const entry=build(new FormData(form));if(!entry){status.textContent='Uzupełnij wszystkie pola.';return;}
      entries.push(entry);status.textContent=save(key,entries)?'Dodano wpis lokalnie.':'Nie udało się zapisać lokalnie — wpis jest tymczasowy.';form.reset();render();
    });render();
  }
  localEntries('#hours-form','odnowione-erp-hours-v1','#hours-list','#hours-status',[{project:'Projekt A',hours:4}], data=>{
    const project=String(data.get('project')).trim(),hours=Number(data.get('hours'));
    return project && Number.isFinite(hours) && hours>=0.25 && hours<=24 ? {project,hours} : null;
  }, item=>`${item.project} · ${item.hours} h`, entries=>{$('#hours-total').textContent=entries.reduce((sum,item)=>sum+(Number(item.hours)||0),0).toLocaleString('pl-PL');});
  localEntries('#journal-form','odnowione-erp-journal-v1','#journal-list','#journal-status',[{text:'Przykład: omówiono następny etap prac.'}], data=>{
    const text=String(data.get('entry')).trim();return text?{text}:null;
  }, item=>item.text);

  const numi = $('#numi-form');
  if (numi) {
    let type='coin'; const buttons=$$('[data-numi-type]'), result=$('#numi-result'), copy=$('#numi-copy'), status=$('#numi-status');
    buttons.forEach(button=>button.addEventListener('click',()=>{type=button.dataset.numiType;buttons.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});$('#numi-detail-label').textContent=type==='coin'?'Rok / nominał':'Rozmiar / skład';numi.elements.detail.placeholder=type==='coin'?'Np. 1985 / 10 zł':'Np. M / bawełna';}));
    numi.addEventListener('submit',event=>{event.preventDefault();const data=new FormData(numi), title=String(data.get('title')).trim();if(!title){status.textContent='Podaj tytuł ogłoszenia.';return;}const condition=String(data.get('condition')).trim(),detail=String(data.get('detail')).trim(),notes=String(data.get('notes')).trim();const lines=[title,'',type==='coin'?'Przedmiot z kategorii numizmatyka.':'Przedmiot z kategorii odzież.'];if(condition)lines.push(`Stan: ${condition}`);if(detail)lines.push(`${type==='coin'?'Rok / nominał':'Rozmiar / skład'}: ${detail}`);if(notes)lines.push('',notes);lines.push('','Zapraszam do kontaktu w razie pytań.');result.textContent=lines.join('\n');copy.disabled=false;status.textContent='Opis gotowy — sprawdź go przed publikacją.';});
    copy.addEventListener('click',async()=>{try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(result.textContent);status.textContent='Opis skopiowany.';}catch{status.textContent='Nie udało się skopiować automatycznie. Zaznacz i skopiuj opis ręcznie.';}});
  }
  const hypeButtons=$$('[data-hype-filter]');
  hypeButtons.forEach(button=>button.addEventListener('click',()=>{hypeButtons.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});$$('[data-hype-card]').forEach(card=>{card.hidden=button.dataset.hypeFilter!=='all'&&card.dataset.hypeCard!==button.dataset.hypeFilter;});}));
})();
