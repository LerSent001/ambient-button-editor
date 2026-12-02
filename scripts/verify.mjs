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
async function checkEffects() {
 const assert = (ok,message) => { if(!ok) throw Error(message) };
 const input = (id,value) => {
  const node=document.getElementById(id);
  node.value=value;
  node.dispatchEvent(new Event('input',{bubbles:true}));
 };
 const snapshots = (button,time) => {
  const animations=button.getAnimations({subtree:true});
  assert(animations.length,'Missing CSS animation');
  for(const a of animations){a.pause();a.currentTime=time}
  const layers=[[button,null],[button,'::before'],[button,'::after'],[button.querySelector('span'),null]];
  if(button.querySelector('i')) layers.push([button.querySelector('i'),null],[button.querySelector('i'),'::before']);
  const light=button.querySelector('.lumen-light');layers.push([light,null],[light,'::before'],[light,'::after']);
  const surface=button.querySelector('.lumen-surface');if(surface)layers.push([surface,null],[surface,'::before']);
  for(const node of button.querySelectorAll('.ls-optics,.ls-metal,.ls-flare,.ls-reflector,.ls-axis,.ls-bubble,.ls-bokeh,.ls-kraken-volume,.ls-fluid,.ls-mote'))layers.push([node,null]);
  return layers.map(([node,pseudo])=>{
   const s=getComputedStyle(node,pseudo);
   return ['stroke','fill','offsetDistance','padding','borderWidth','rotate','scale','translate','maskPosition','backgroundImage','backgroundColor','backgroundPosition','boxShadow','textShadow','borderColor','opacity','transform','filter','top','width','height','color','animationDuration'].map(k=>s[k]).join('|');
  }).join('\n');
 };
 const names=[];
 for(const tile of document.querySelectorAll('.tile')){
  tile.click();
  const name=tile.dataset.id;
  // Reset ensures the same baseline when the suite runs twice.
  document.querySelector('#reset').click();
  input('label','试用 <&> '+name);
  input('primary','#22ccaa'); input('secondary','#ee5522');
  for(const slider of document.querySelectorAll('.special-field input'))input(slider.id,slider.max);
  input('radius','18');input('size','19');input('speed','2');input('glow','8');
  document.querySelector('#copy').click();
  let snippet='';
  for(let n=0;n<25;n++){
   snippet=await navigator.clipboard.readText();
   if(snippet.includes('试用 &lt;&amp;&gt; '+name)) break;
   await new Promise(r=>setTimeout(r,25));
  }
  assert(snippet.includes('试用 &lt;&amp;&gt; '+name),name+' clipboard');
  const frame=document.createElement('iframe');
  frame.style.cssText='position:fixed;left:-2000px;width:720px;height:240px';
  const loaded=new Promise(resolve=>frame.onload=resolve);
  frame.srcdoc='<!doctype html><meta charset="utf-8">'+snippet;
  document.body.append(frame);await loaded;
  const live=document.querySelector('#sample button');
  const copy=frame.contentDocument.querySelector('button');
  assert(copy.textContent===live.textContent,name+' label');
  assert(getComputedStyle(copy).borderRadius==='18px' && getComputedStyle(copy).fontSize==='19px',name+' dimensions');
  assert(getComputedStyle(copy.parentElement).filter===getComputedStyle(live.parentElement).filter,name+' outer glow');
  const samples=new Set();
  for(const time of [0,550,1100,1440,1700]){
   const a=snapshots(live,time), b=snapshots(copy,time);
   assert(a===b,name+' standalone paint at '+time);
   samples.add(b);
  }
  assert(samples.size>1,name+' static animation');
  for(const animation of copy.getAnimations({subtree:true})) assert(Math.abs(animation.effect.getTiming().duration-(animation.animationName.endsWith('dictation-spin')?2000*44/17:2000))<.05,name+' speed');
  for(const [key,changed] of [['primary','#cc1177'],['secondary','#1188dd']]){
   input(key,changed);
   assert([0,550,1100,1440,1700].some(t=>snapshots(live,t)!==snapshots(copy,t)),name+' inactive '+key);
   input(key,key==='primary'?'#22ccaa':'#ee5522');
  }
  for(const slider of document.querySelectorAll('.special-field input')){
   input(slider.id,slider.id==='fx-direction'?180:slider.min);
   assert(snapshots(live,700)!==snapshots(copy,700),name+' inactive '+slider.id);
   input(slider.id,slider.max);
  }
  frame.remove();names.push(name);
 }
 return names;
}
try {
 await command('Page.bringToFront',{}); await command('Emulation.setFocusEmulationEnabled',{enabled:true});
 await command('Browser.grantPermissions',{origin:new URL(site).origin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 await visit('./','.tile');
 for(const id of ['zenith','horizonlight','grainshift','codewiki']){
  await visit('./?preset='+id,'.tile');
  assert.equal(await evaluate("document.querySelector('.tile[aria-pressed=true]').dataset.id"),'spectral');
  assert.equal(await evaluate("!!document.querySelector('.tile[data-id="+id+"]')"),false);
 }
 const names=await evaluate('('+checkEffects+')()');assert.equal(names.length,12);
 for(const id of ['prismhome','liquidsend']){
  const trace=await evaluate(`(()=>{
   document.querySelector('[data-id="${id}"]').click();document.querySelector('#reset').click();
   const button=document.querySelector('#sample button');
   const layers=[...button.querySelectorAll('.ls-metal,.ls-flare')];
   return layers.map(layer=>{
    const animation=layer.getAnimations()[0];animation.pause();
    const duration=animation.effect.getTiming().duration;
    return Array.from({length:121},(_,i)=>{
     animation.currentTime=duration*i/120;
     const m=new DOMMatrixReadOnly(getComputedStyle(layer).transform);
     return Math.atan2(m.b,m.a)*180/Math.PI;
    });
   })
  })()`);
  assert.equal(trace.length,2);
  for(const angles of trace){
   assert(Math.max(...angles)-Math.min(...angles)>25,id+' reflection motion');
   assert(Math.abs(angles[0]-angles.at(-1))<.01,id+' loop seam');
   assert(angles.slice(1).every((v,i)=>Math.abs(v-angles[i])<3.5),id+' jumped between phases');
  }
 }
 console.log('12 presets: clipboard, independent HTML, five animation samples, timing and dimensions passed.');
 await visit('./?reload=1','.tile');
 assert.equal(await evaluate("document.querySelector('#label').value"),'试用 <&> comet');
 await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await evaluate("document.querySelector('#size').scrollIntoView({block:'center'})");
 const mobile=await evaluate("({width:document.documentElement.scrollWidth,top:document.querySelector('.canvas').getBoundingClientRect().top,slider:document.querySelector('#size').getBoundingClientRect().top,bottom:document.querySelector('.canvas').getBoundingClientRect().bottom})");
 assert.equal(mobile.width,390);assert(mobile.top>=-1 && mobile.slider>=mobile.bottom && mobile.slider<844,JSON.stringify(mobile));
 const behavior=await evaluate(`(()=>{
  document.querySelector('#reset').click();
  const reset=document.querySelector('#label').value==='试用 <&> comet';
  document.querySelector('#resetFace').click();
  document.querySelector('#pause').click();
  const paused=document.querySelector('#sample button').getAnimations({subtree:true}).every(a=>a.playState==='paused');
  document.querySelector('#dots').click();
  return reset && paused && document.querySelector('.canvas').classList.contains('plain');
 })()`);assert(behavior,'reset, pause or grid');
 await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 assert.equal(await evaluate("document.querySelector('#sample button').getAnimations({subtree:true}).length"),0);
 await command('Emulation.setEmulatedMedia',{features:[]});
 await visit('./?preset=tesla','.tile');
 assert.equal(await evaluate("document.querySelector('.tile[aria-pressed=true]').dataset.id"),'spectral');
 const sharedFace=await evaluate(`(()=>{
  const input=(key,value)=>{const el=document.getElementById(key);el.value=value;el.dispatchEvent(new Event('input'))};
  input('label','同一枚按钮');input('radius','19');input('size','18');input('base','#272334');
  const original=document.querySelector('#sample button');
  return Array.from(document.querySelectorAll('.tile'),tile=>{
   tile.click();const b=document.querySelector('#sample button');const st=getComputedStyle(b);
   if(b!==original)throw Error('Replaced the shared button');
   return [b.textContent,st.backgroundColor,st.borderRadius,st.fontSize,b.offsetWidth,b.offsetHeight].join('|');
  });
 })()`);
 assert.equal(new Set(sharedFace).size,1);assert.equal(sharedFace[0],'同一枚按钮|rgb(39, 35, 52)|19px|18px|164|48');
 await visit('./?preset=shieldbloom','.tile');assert.equal(await evaluate("document.querySelector('#label').value"),'同一枚按钮');
 console.log('Shared face, deleted links, draft recovery and mobile controls passed.');
} finally {
 socket.close();await fetch(debuggerUrl+'/json/close/'+target.id);
}
