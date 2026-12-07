import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const dom=new JSDOM(readFileSync(new URL('../index.html',import.meta.url),'utf8'),{url:'https://example.test/droneinvestcalc/',pretendToBeVisual:true});
for(const key of ['window','document','localStorage','MutationObserver','CustomEvent','Event'])globalThis[key]=dom.window[key];
window.scrollTo=()=>{};window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
let copied;Object.defineProperty(globalThis,'navigator',{value:{clipboard:{writeText:async v=>{copied=v;}}},configurable:true});
await import('../src/app.js');
const {setLanguage}=await import('../src/i18n.js');
const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
test('Share app opens a QR dialog with WhatsApp and copy-link actions',async()=>{
 document.querySelector('[data-action=share]').click();
 const dialog=document.querySelector('#share-dialog');assert.ok(dialog.open);
 assert.ok(dialog.querySelector('svg.share-qr path'));
 assert.equal(dialog.querySelector('.share-url').textContent,'https://example.test/droneinvestcalc/');
 const wa=new URL(dialog.querySelector('.whatsapp').href);assert.equal(wa.host,'wa.me');
 assert.match(wa.searchParams.get('text'),/https:\/\/example\.test\/droneinvestcalc\/$/);
 document.querySelector('[data-action=copy-link]').click();await tick();
 assert.equal(copied,'https://example.test/droneinvestcalc/');
 assert.equal(document.querySelector('#toast').textContent,'Link copied to clipboard.');
});
test('Share dialog and WhatsApp message follow the chosen language',async()=>{
 setLanguage('ms');await tick();
 document.querySelector('[data-action=share]').click();await tick();
 assert.equal(document.querySelector('#share-dialog h2').textContent,'Kongsi DroneInvest');
 assert.match(new URL(document.querySelector('.whatsapp').href).searchParams.get('text'),/^Cuba DroneInvest/);
 setLanguage('en');
});
