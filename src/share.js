import qrcode from './vendor/qrcode.js';
// The installed-app scope is the shareable home page on any host (GitHub Pages or dist/).
export function appUrl(doc=document){
 const manifest=doc.querySelector('link[rel="manifest"]');
 const url=new URL('./',manifest?.href??doc.baseURI);url.search='';url.hash='';return url.href;
}
export function qrSvg(text,{cell=6,margin=4}={}){
 const qr=qrcode(0,'M');qr.addData(text,'Byte');qr.make();
 const n=qr.getModuleCount(),size=(n+margin*2)*cell;let path='';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))path+=`M${(c+margin)*cell} ${(r+margin)*cell}h${cell}v${cell}h-${cell}z`;
 return `<svg class="share-qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="QR code for the DroneInvest link" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#173f35"/></svg>`;
}
export function qrMatrix(text){const qr=qrcode(0,'M');qr.addData(text,'Byte');qr.make();const n=qr.getModuleCount();return Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>qr.isDark(r,c)));}
export function whatsappUrl(url,message){return 'https://wa.me/?text='+encodeURIComponent(message+' '+url);}
export async function copyText(text,{nav=globalThis.navigator,doc=globalThis.document}={}){
 try{if(nav?.clipboard?.writeText){await nav.clipboard.writeText(text);return true;}}catch{}
 // Fallback for older browsers and non-secure contexts.
 try{const area=doc.createElement('textarea');area.value=text;area.setAttribute('readonly','');area.style.position='fixed';area.style.opacity='0';doc.body.append(area);area.select();const ok=doc.execCommand?.('copy');area.remove();return !!ok;}catch{return false;}
}
