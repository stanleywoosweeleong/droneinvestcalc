import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import jsQR from 'jsqr';
import {qrMatrix,qrSvg,whatsappUrl,copyText,appUrl} from '../src/share.js';
const decode=text=>{const m=qrMatrix(text),scale=4,quiet=4,n=m.length,size=(n+quiet*2)*scale;const data=new Uint8ClampedArray(size*size*4).fill(255);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const r=Math.floor(y/scale)-quiet,c=Math.floor(x/scale)-quiet;if(r>=0&&c>=0&&r<n&&c<n&&m[r][c]){const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=0;}}
 return jsQR(data,size,size)?.data;};
test('QR code decodes back to the published app link',()=>{
 const url='https://stanleywoosweeleong.github.io/droneinvestcalc/';
 assert.equal(decode(url),url);
 assert.match(qrSvg(url),/^<svg class="share-qr"[^>]*viewBox="0 0 \d+ \d+"/);
});
test('Share link is the app home page, without hash or query',()=>{
 for(const page of ['index.html','dist/index.html']){
  const dom=new JSDOM(readFileSync(new URL('../'+page,import.meta.url),'utf8'),{url:'https://example.test/droneinvestcalc/?x=1#report'});
  assert.equal(appUrl(dom.window.document),'https://example.test/droneinvestcalc/');dom.window.close();
 }
});
test('WhatsApp link carries the message and URL',()=>{
 const link=new URL(whatsappUrl('https://example.test/app/','Try this:'));
 assert.equal(link.origin+link.pathname,'https://wa.me/');assert.equal(link.searchParams.get('text'),'Try this: https://example.test/app/');
});
test('Copy uses the clipboard API and falls back when it is unavailable',async()=>{
 let copied;assert.equal(await copyText('a',{nav:{clipboard:{writeText:async v=>{copied=v;}}}}),true);assert.equal(copied,'a');
 const dom=new JSDOM('<body></body>');let used=false;dom.window.document.execCommand=()=>{used=true;return true;};
 assert.equal(await copyText('b',{nav:{clipboard:{writeText:async()=>{throw new Error('denied');}}},doc:dom.window.document}),true);assert.ok(used);
 assert.equal(dom.window.document.querySelector('textarea'),null);
});
