// Run against a disposable Chromium profile with remote debugging enabled.
import assert from 'node:assert/strict';
const site = process.argv[2] || 'http://127.0.0.1:8467/';
const debuggerUrl = process.env.CHROME_DEBUG_URL || 'http://127.0.0.1:9376';
const target = await (await fetch(debuggerUrl + '/json/new?about:blank', {method:'PUT'})).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => socket.addEventListener('open', resolve, {once:true}));
let sequence = 0;
const requests = new Map();
socket.onmessage = ({data}) => {
 const {id,result,error} = JSON.parse(data);
 if (!requests.has(id)) return;
 const {resolve,reject} = requests.get(id);
 requests.delete(id);
 error ? reject(Error(error.message)) : resolve(result);
};
function command(method,params) {
 const id = ++sequence;
 return new Promise((resolve,reject) => {
  requests.set(id,{resolve,reject});
  socket.send(JSON.stringify({id,method,params}));
 });
}
async function evaluate(expression) {
 const r = await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
 if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
 return r.result.value;
}
async function visit(path,ready) {
 const url=new URL(path,site);
 for(const [key,value] of new URL(site).searchParams)if(!url.searchParams.has(key))url.searchParams.set(key,value);
 await command('Page.navigate',{url:url.href});
 for (let n=0;n<100;n++) {
  if(await evaluate('!!document.querySelector('+JSON.stringify(ready)+')')) return;
  await new Promise(resolve=>setTimeout(resolve,100));
 }
 throw Error('Page did not become ready: '+path);
}

try {
 await command('Page.bringToFront',{});await command('Emulation.setFocusEmulationEnabled',{enabled:true});
 await command('Browser.grantPermissions',{origin:new URL(site).origin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 await visit('./','.tile');
 await evaluate(`document.body.append(document.querySelector('#sample'));document.querySelector('#sample').style.cssText='position:fixed;inset:0 auto auto 0;width:300px;height:140px;display:grid;place-items:center;transform:none;max-width:none;background:#121218;z-index:9999';true`);
 const ids=await evaluate("Array.from(document.querySelectorAll('.tile'),t=>t.dataset.id)");
 let count=0;
 const angled=['prismhome','liquidsend','grainshift','shieldbloom','risingmotes'];
 const cases=ids.flatMap(id=>angled.includes(id)
  ? [0,45,90,180,270].map(angle=>({id,mode:0,angle}))
  : (id==='capsule'?[0,1,2]:[0]).map(mode=>({id,mode,angle:null})));
 for(const {id,mode,angle} of cases){
  await evaluate(`(async()=>{
   document.querySelector('[data-id="${id}"]').click();
   document.querySelector('#reset').click();
   if(${angle!==null}){
    const direction=document.querySelector('#fx-direction');
    direction.value=${angle};direction.dispatchEvent(new Event('input'));
   }else for(const el of document.querySelectorAll('.special-field input')){el.value=String((+el.min + +el.max)*.5);el.dispatchEvent(new Event('input'))}
   const modes=document.querySelector('#fx-mode');
   if(modes){modes.selectedIndex=${mode};modes.dispatchEvent(new Event('change'))}
   await copy();
   const snippet=await navigator.clipboard.readText();
   const frame=document.createElement('iframe');frame.id='independent';
   frame.style.cssText='position:fixed;left:0;top:0;width:300px;height:140px;border:0;z-index:10000;visibility:hidden';
   const ready=new Promise(r=>frame.onload=r);
   frame.srcdoc='<!doctype html><style>html,body{margin:0;width:100%;height:100%}body{display:grid;place-items:center;background:#121218}button{font:32px Georgia;padding:25px;text-transform:uppercase;border:6px solid red}button svg{width:34px;height:34px}</style>'+snippet;
   document.body.append(frame);await ready;
   for(const b of [document.querySelector('#sample button'),frame.contentDocument.querySelector('button')]){
    if(b.querySelector('.mf-field'))b.dispatchEvent(new KeyboardEvent('keydown',{key:' '}));
    const animations=b.getAnimations({subtree:true});for(const a of animations)a.pause();await Promise.all(animations.map(a=>a.ready))
   }
   return true;
  })()`);
  for(const time of (id==='fireworks'?[120,340,650]:[350,1750,3150])){
   await evaluate(`for(const b of [document.querySelector('#sample button'),document.querySelector('#independent').contentDocument.querySelector('button')])for(const a of b.getAnimations({subtree:true}))a.currentTime=${time};true`);
   const pixels=[];
   for(const visible of [false,true]){
    await evaluate(`document.querySelector('#independent').style.visibility='${visible?'visible':'hidden'}';new Promise(r=>setTimeout(()=>r(true),35))`);
    pixels.push((await command('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:300,height:140,scale:1}})).data);
   }
   if(pixels[0]!==pixels[1]){
    const difference=await evaluate(`(async()=>{const arrays=[];for(const png of ${JSON.stringify(pixels)}){const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();const c=document.createElement('canvas');c.width=300;c.height=140;const g=c.getContext('2d');g.drawImage(img,0,0);arrays.push(g.getImageData(0,0,300,140).data)}let sum=0,peak=0;for(let i=0;i<arrays[0].length;i++){const delta=Math.abs(arrays[0][i]-arrays[1][i]);sum+=delta;peak=Math.max(peak,delta)}return {sum,peak}})()`);
    assert(difference.sum<=400 && difference.peak<=4,id+' differs at '+time+'ms '+JSON.stringify(difference));
   }
   count++;
  }
  await evaluate("document.querySelector('#independent').remove()");
 }
 console.log(ids.length+' presets, '+count+' clipboard screenshot comparisons within raster tolerance.');
} finally {socket.close();await fetch(debuggerUrl+'/json/close/'+target.id)}
