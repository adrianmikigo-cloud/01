import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const html=await readFile(new URL('../prosty-admin.html',import.meta.url),'utf8');
const script=await readFile(new URL('../js/prosty-admin.js',import.meta.url),'utf8');
const fixture=[{id:'one',title:'Pierwsze',startDate:'2027-01-01',city:'Tczew',image:{jpg:'approved.jpg'},gallery:[{jpg:'approved.jpg'}],sourceUrl:'https://example.com/one',isFree:false},{id:'two',title:'Drugie',startDate:'2027-01-02',city:'Świecie',image:{jpg:'existing.jpg'}}];
const data={'events.json':fixture,'source-event-media-review.json':{events:{one:{images:['https://example.com/old.jpg','https://example.com/new.jpg']}}},'source-event-media.json':{events:{one:{images:['https://example.com/old.jpg']}}},'source-event-text-review.json':{events:{one:{text:'Tekst źródłowy'}}}};
async function mount(memory=new Map(), opts={}) {
 const {document,window}=parseHTML(html); let blob, requests={};
 document.querySelector('#filter option').setAttribute('selected','');
 document.querySelector('#period option').setAttribute('selected','');
 const localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>{if(opts.quota)throw Error('quota');memory.set(k,v)}};
 const fetch=async path=>{const name=path.split('/').at(-1).split('?')[0];requests[name]=(requests[name]||0)+1;if(opts.retry&&name==='events.json'&&requests[name]===1)return {ok:true,json:async()=>{throw Error('empty')}};return {ok:true,json:async()=>name==='events.json'&&opts.events?opts.events:data[name]}};
 class FakeURL extends URL {} FakeURL.createObjectURL=x=>{blob=x;return 'blob:test'};FakeURL.revokeObjectURL=()=>{};
 const Clock = opts.now ? class extends Date { constructor(...args) { super(...(args.length ? args : [opts.now])); } static now() { return new Date(opts.now).getTime(); } } : Date;
 const context={document,localStorage,fetch,URL:FakeURL,Blob,Date:Clock,Set,Map,Promise,console,location:{href:'https://example.com/prosty-admin.html'},navigator:{},matchMedia:()=>({matches:false}),setTimeout};
 vm.runInNewContext(script,context);await new Promise(r=>setTimeout(r,15));
 const click=el=>el.dispatchEvent(new window.Event('click',{bubbles:true}));
 const input=(el,value,type='input')=>{if(el.tagName==='SELECT'){for(const option of el.querySelectorAll('option')) option.removeAttribute('selected');el.querySelector(`option[value="${value}"]`).setAttribute('selected','');}else el.value=value;el.dispatchEvent(new window.Event(type,{bubbles:true}));};
 return {document,click,input,memory,requests,getBlob:()=>blob};
}
let app=await mount(new Map(),{retry:true}),{document:d,click,input}=app;
assert.equal(app.requests['events.json'],2,'retry on invalid JSON');
assert.equal(d.querySelectorAll('[data-open]').length,2,'all events shown, including those with no source media');
click(d.querySelector('[data-open="one"]'));
assert.equal(d.querySelectorAll('[data-photo]').length,3, 'existing catalog image also appears beside source photos');
input(d.querySelector('[data-field="title"]'),'Poprawiony tytuł');
input(d.querySelector('[data-field="city"]'),'Starogard');
input(d.querySelector('[data-main-image]'),'https://example.com/main.jpg');
input(d.querySelector('[data-photo="https://example.com/new.jpg"]'),'event','change');
input(d.querySelector('[data-photo="https://example.com/old.jpg"]'),'place','change');
click(d.querySelector('#approve'));
let state=JSON.parse(app.memory.get('kociewie.prosty-admin.v1'));
assert.equal(state.one.status,'approved');
click(d.querySelector('#export'));
const out=JSON.parse(await app.getBlob().text());
assert.equal(out.autoPublish,false);assert.equal(out.events.length,1);assert.equal(out.events[0].event.title,'Poprawiony tytuł');
assert.deepEqual(out.events[0].event.image,fixture[0].image,'original images preserved');assert.equal(out.events[0].editorial.proposedMainImageUrl,'https://example.com/main.jpg');
assert.deepEqual(out.events[0].editorial.existingApprovedSourceImages,['https://example.com/old.jpg']);
assert.deepEqual(out.events[0].editorial.photoDecisions.map(x=>x.decision),['event','place']);
input(d.querySelector('[data-field="title"]'),'Jeszcze zmieniony');
assert.equal(JSON.parse(app.memory.get('kociewie.prosty-admin.v1')).one.status,'draft','an edit revokes approval');
assert.equal(d.querySelector('#export').disabled,true);
click(d.querySelector('[data-open="two"]'));click(d.querySelector('#approve'));
assert.equal(JSON.parse(app.memory.get('kociewie.prosty-admin.v1')).two.status,'approved');
app=await mount(app.memory);d=app.document;click=app.click;input=app.input;click(d.querySelector('[data-open="one"]'));
assert.equal(d.querySelector('[data-field="title"]').value,'Jeszcze zmieniony','draft survives reload');
assert.equal(d.querySelector('[data-photo="https://example.com/new.jpg"]').value,'event');
input(d.querySelector('[data-field="endDate"]'),'2026-01-01');click(d.querySelector('#approve'));
assert.match(d.querySelector('#save-status').textContent,/Data zakończenia/);assert.equal(JSON.parse(app.memory.get('kociewie.prosty-admin.v1')).one.status,'draft');
const broken=await mount(new Map(),{quota:true});broken.click(broken.document.querySelector('[data-open="one"]'));broken.click(broken.document.querySelector('#approve'));
assert.match(broken.document.querySelector('#save-status').textContent,/Nie zapisano/);assert.equal(broken.document.querySelector('#export').disabled,true);
const corrupt=new Map([['kociewie.prosty-admin.v1','not JSON']]);const unsafe=await mount(corrupt);unsafe.click(unsafe.document.querySelector('[data-open="one"]'));unsafe.input(unsafe.document.querySelector('[data-field="title"]'),'a');assert.equal(corrupt.get('kociewie.prosty-admin.v1'),'not JSON','corrupt storage not overwritten');
// A source candidate or added URL can be selected as the main photo without changing the catalog.
const photoApp=await mount(), photoDoc=photoApp.document;
photoApp.click(photoDoc.querySelector('[data-open="one"]'));
const sourceSelect=photoDoc.querySelector('[data-photo="https://example.com/new.jpg"]');
// linkedom exposes select.value as a getter only; browsers also have a setter.
Object.defineProperty(sourceSelect,'value',{configurable:true,get(){return this.querySelector('option[selected]')?.getAttribute('value')||'unchanged'},set(v){for(const option of this.querySelectorAll('option'))option.removeAttribute('selected');this.querySelector(`option[value="${v}"]`).setAttribute('selected','')}});
photoApp.click(photoDoc.querySelector('[data-set-main="https://example.com/new.jpg"]'));
assert.equal(photoDoc.querySelector('[data-main-image]').value,'https://example.com/new.jpg');
assert.equal(sourceSelect.value,'event');
assert.equal(photoDoc.querySelector('[data-set-main="https://example.com/new.jpg"]').getAttribute('aria-pressed'),'true');
assert.equal(photoDoc.querySelector('#main-preview').hidden,false);
photoApp.input(sourceSelect,'place','change');photoApp.click(photoDoc.querySelector('#approve'));
assert.match(photoDoc.querySelector('#save-status').textContent,/nie może być jednocześnie/);
photoApp.input(sourceSelect,'event','change');
photoApp.input(photoDoc.querySelector('#add-photo-url'),'javascript:alert(1)');photoApp.click(photoDoc.querySelector('#add-photo'));
assert.match(photoDoc.querySelector('#photo-error').textContent,/poprawny adres/);
photoApp.input(photoDoc.querySelector('#add-photo-url'),'https://example.com/new.jpg');photoApp.click(photoDoc.querySelector('#add-photo'));
assert.match(photoDoc.querySelector('#photo-error').textContent,/już jest/);
photoApp.input(photoDoc.querySelector('#add-photo-url'),'https://example.com/custom.jpg');photoApp.click(photoDoc.querySelector('#add-photo'));
assert.ok(photoDoc.querySelector('[data-photo="https://example.com/custom.jpg"]'));
photoApp.input(photoDoc.querySelector('[data-photo="https://example.com/custom.jpg"]'),'event','change');
photoApp.click(photoDoc.querySelector('#approve'));photoApp.click(photoDoc.querySelector('#export'));
const photoOut=JSON.parse(await photoApp.getBlob().text()).events[0];
assert.equal(photoOut.editorial.proposedMainImageUrl,'https://example.com/new.jpg');
assert.deepEqual(photoOut.editorial.addedPhotoCandidates,['https://example.com/custom.jpg']);
assert.ok(photoOut.editorial.photoDecisions.some(x=>x.url==='https://example.com/custom.jpg'&&x.decision==='event'));
assert.deepEqual(photoOut.event.image,fixture[0].image,'the original catalog is not overwritten');
const reloadedPhotoApp=await mount(photoApp.memory);reloadedPhotoApp.click(reloadedPhotoApp.document.querySelector('[data-open="one"]'));
assert.equal(reloadedPhotoApp.document.querySelector('[data-main-image]').value,'https://example.com/new.jpg');
assert.ok(reloadedPhotoApp.document.querySelector('[data-remove-photo="https://example.com/custom.jpg"]'));
reloadedPhotoApp.click(reloadedPhotoApp.document.querySelector('[data-remove-photo="https://example.com/custom.jpg"]'));
assert.equal(JSON.parse(photoApp.memory.get('kociewie.prosty-admin.v1')).one.status,'draft','changing images revokes approval');
assert.equal(reloadedPhotoApp.document.querySelector('[data-photo="https://example.com/custom.jpg"]'),null);
reloadedPhotoApp.click(reloadedPhotoApp.document.querySelector('#reset-main'));
assert.equal(reloadedPhotoApp.document.querySelector('[data-main-image]').value,'');

// At this instant it is already January 1 in Poland, but still December 31 UTC.
const dated = [
 {id:'past',title:'Archiwum',startDate:'2026-12-30',endDate:'2026-12-31'},
 {id:'ongoing',title:'Trwa',startDate:'2026-12-30',endDate:'2027-01-01'},
 {id:'today',title:'Dziś',startDate:'2027-01-01',featured:true},
 {id:'last',title:'Trzeci dzień',startDate:'2027-01-03'},
 {id:'later',title:'Później',startDate:'2027-01-04',featured:true},
 {id:'unknown',title:'Bez daty',featured:true}
];
const filters=await mount(new Map(),{events:dated,now:'2026-12-31T23:30:00Z'});
const ids=()=>[...filters.document.querySelectorAll('[data-open]')].map(el=>el.dataset.open);
const selectPeriod=value=>filters.input(filters.document.querySelector('#period'),value,'change');
selectPeriod('upcoming');assert.deepEqual(ids(),['ongoing','today','last','later']);
selectPeriod('archive');assert.deepEqual(ids(),['past']);
selectPeriod('three-days');assert.deepEqual(ids(),['ongoing','today','last']);
selectPeriod('featured');assert.deepEqual(ids(),['today','later','unknown']);
filters.input(filters.document.querySelector('#search'),'później');assert.deepEqual(ids(),['later']);
filters.input(filters.document.querySelector('#search'),'');
filters.click(filters.document.querySelector('[data-open="later"]'));
filters.input(filters.document.querySelector('[data-field="featured"]'),'false');
assert.deepEqual(ids(),['today','unknown'],'local edit updates the featured filter immediately');
selectPeriod('all');filters.input(filters.document.querySelector('#filter'),'draft','change');assert.deepEqual(ids(),['later'],'period and editorial filters combine');
assert.ok(filters.memory.has('kociewie.prosty-admin.v1'),'filtering did not erase edits');
console.log('OK: prosty admin — retry, all events, editing, photo decisions, approvals, export, reload, storage and calendar filters');
