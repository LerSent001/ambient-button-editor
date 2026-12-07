// Run against a disposable Chromium profile with remote debugging enabled.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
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
  const animations=button.getAnimations({subtree:true}).filter(a=>a.animationName);
  assert(animations.length,'Missing CSS animation');
  for(const a of animations){a.pause();a.currentTime=time}
  const layers=[[button,null],[button,'::before'],[button,'::after'],[button.querySelector('span'),null]];
  if(button.querySelector('i')) layers.push([button.querySelector('i'),null],[button.querySelector('i'),'::before']);
  const light=button.querySelector('.lumen-light');layers.push([light,null],[light,'::before'],[light,'::after']);
  const surface=button.querySelector('.lumen-surface');if(surface)layers.push([surface,null],[surface,'::before']);
  for(const node of button.querySelectorAll('.hs-beam,.hs-enamel,.eg-well,.ls-fluid,.foot-halo'))layers.push([node,'::before'],[node,'::after']);
  for(const node of button.querySelectorAll('.hs-soft,.eg-wave,.ls-optics,.ls-track,.ls-track>b,.ls-axis,.ls-bubble,.ls-bokeh,.ls-kraken-volume,.ls-fluid,.ls-mote,.hs-reveal,.sp-aura,.prism-aura,.hs-enamel,.hs-dust,.hs-spark,.hs-beam,.foot-halo'))layers.push([node,null]);
  const smoke=button.querySelector('lumen-smoke-field');
  if(smoke){
   smoke.paintFrame();
   return smoke.canvas.toDataURL()+'|'+getComputedStyle(smoke).opacity+'|'+getComputedStyle(light).backgroundImage;
  }
  const glass=button.querySelector('lumen-glass-lens');
  if(glass){
   glass.paintFrame();
   const c=glass.querySelector('canvas');
   assert(c,'missing glass renderer');
   return c.hidden?getComputedStyle(glass).backgroundImage+getComputedStyle(glass).boxShadow+getComputedStyle(glass,'::before').boxShadow:c.toDataURL();
  }
  const voice=button.querySelector('lumen-voice-pixels');
  if(voice){
   voice.paintFrame();
   const pixels=Array.from(voice.querySelectorAll('canvas'),c=>c.toDataURL());
   if(!pixels.length)throw Error('Voice renderer did not initialize');
   return pixels.join('|')+getComputedStyle(voice.firstElementChild).opacity;
  }
  return layers.map(([node,pseudo])=>{
   const s=getComputedStyle(node,pseudo);
   return ['stroke','fill','offsetDistance','padding','borderWidth','rotate','scale','translate','maskPosition','maskImage','maskSize','backgroundImage','backgroundColor','backgroundPosition','boxShadow','textShadow','borderColor','opacity','transform','filter','top','width','height','color','animationDuration','transitionDuration'].map(k=>s[k]).join('|');
  }).join('\n');
 };
 const names=[];
 for(const tile of document.querySelectorAll('.tile')){
  tile.click();
  const name=tile.dataset.id;
  // Reset ensures the same baseline when the suite runs twice.
  document.querySelector('#reset').click();
  const curve=document.querySelector('#curve'), row=document.querySelector('#curveRow');
  assert(row.hidden===(['smokepill','grainwave'].includes(name)),name+' motion control visibility');
  assert(!document.querySelector('#palette [data-paint^="ink-"],#focus'),name+' obsolete controls');
  if(!row.hidden){
   const original=document.querySelector('#sample button');
   assert(curve.querySelector('input:checked').value==='default' && curve.querySelectorAll('input[type=radio]').length===5,name+' default curve');
   for(const key of ['fastStart','slowStart','fastMiddle','slowMiddle','default']){
    curve.querySelector('input[value='+key+']').click();
    const easing=original.style.getPropertyValue('--lumen-curve');
    assert(key==='default'?!easing:!!easing,name+' missing curve '+key);
    assert(!tile.querySelector('.thumb div').firstElementChild.style.getPropertyValue('--lumen-curve'),name+' draft curve leaked into thumbnail');
   }
   curve.querySelector('input[value=fastMiddle]').click();
  }
  const interactive=!document.querySelector('#hoverPreview').hidden;
  if(interactive){document.querySelector('#hoverPreview').click();await new Promise(r=>setTimeout(r,650))}
  assert(!tile.querySelector('.tit') && tile.getAttribute('aria-label'),name+' visual tile must have only an accessible name');
  const selection=getComputedStyle(tile).boxShadow;
  assert(selection!=='none' && !selection.includes('inset'),name+' missing outer selection glow');
  const thumb=tile.querySelector('.thumb div').firstElementChild;
  assert(thumb.getAnimations({subtree:true}).every(a=>a.playState==='paused'),name+' thumbnail must remain at its initial phase');
  if(name==='edgetide'||name==='grainwave'){
   const live=document.querySelector('#sample button');
   const period=Number(document.querySelector('#speed').value)*1000;
   assert(!interactive && live.getAnimations({subtree:true}).every(a=>a.playState==='running'),name+' should play on load');
   assert(snapshots(live,0)===snapshots(live,period),name+' discontinuous loop');
   if(name==='edgetide'){
    const layer=live.querySelector('.lumen-light'),pool=layer.querySelector('.eg-well'),sides=layer.querySelector('.eg-wave');
    const poolPaint=getComputedStyle(pool,'::before');
    assert(poolPaint.backgroundRepeat.split(',').every(repeat=>repeat.trim()==='no-repeat'),'edge pool tiles across its fractional top edge');
    const tracks=live.getAnimations({subtree:true});
    let previous;
    for(let i=0;i<=200;i++){
     for(const a of tracks)a.currentTime=period*i/200;
     const opacity=[getComputedStyle(pool,'::before'),getComputedStyle(sides),getComputedStyle(layer,'::after')].map(s=>Number(s.opacity));
     if(previous){
      const change=Math.max(...opacity.map((v,j)=>Math.abs(v-previous[j])));
      assert(change>0 && change<.06,'edge light held or jumped at '+i);
     }
     previous=opacity;
    }
   }
   if(name==='grainwave'){
    const pixels=live.querySelector('lumen-voice-pixels');
    assert(pixels?.querySelectorAll('canvas').length===2,'missing dither or halo canvas');
    // Inspect painted frames on the first beat, throughout the former rest and across the wrap.
    for(const seconds of [.5,period/1000,20]){
     input('speed',seconds);
     for(const phase of [0,.02,.12,.45,.68,.74,.8,.86,.92,.98]){
      const t=seconds*1000*phase;
      assert(snapshots(live,t)!==snapshots(live,t+Math.min(45,seconds*10)),'still grain wave at '+phase+' / '+seconds+'s');
     }
    }
    input('speed',period/1000);
    const extra=document.querySelector('[data-paint="grain-amber"]');
    const initialAccent=extra.value;
    input('primary','#48d17b');assert(extra.value!==initialAccent,'theme did not tint adjacent grain colours');
    extra.value='#ccff77';extra.dispatchEvent(new Event('input'));
    input('primary','#dd3355');assert(extra.value==='#ccff77','theme overwrote custom pigment');
    document.querySelector('#reset').click();
    const time=period*.25;
    const pigments=[...document.querySelectorAll('#primary,#secondary,#palette input[data-paint^="grain-"]')];
    assert(pigments.length===7,'expected seven editable grain colours');
    for(const swatch of pigments){
     const original=swatch.value,before=snapshots(live,time);
     swatch.value='#dfcf12';swatch.dispatchEvent(new Event('input'));
     assert(snapshots(live,time)!==before,'inactive pigment: '+(swatch.dataset.paint||swatch.id));
     swatch.value=original;swatch.dispatchEvent(new Event('input'));
    }
    const joined=snapshots(live,time);
    const box=pixels.getBoundingClientRect();
    const point=(type,u,v)=>new PointerEvent('pointermove',{pointerType:type,clientX:box.left+u*box.width,clientY:box.top+v*box.height});
    if(matchMedia('(any-hover:hover) and (any-pointer:fine)').matches){
     live.dispatchEvent(point('mouse',.3,.1));
     assert(snapshots(live,time)===joined,'hover over empty face moved grains');
     live.dispatchEvent(point('mouse',.3,.95));
     assert(snapshots(live,time)!==joined,'nearby grains did not part');
     live.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));
     await new Promise(r=>setTimeout(r,500));
     assert(snapshots(live,time)===joined,'grain trail did not settle');
    }
    for(const type of ['touch','pen']){
     live.dispatchEvent(point(type,.5,.96));
     assert(snapshots(live,time)===joined,type+' activated grain separation');
    }
    assert(new Set([0,.19,.57,.81].map(phase=>snapshots(live,phase*period))).size===4,'dither field did not evolve');
   }
   for(const a of live.getAnimations({subtree:true}))a.play();
  }
  if(name==='shieldbloom'){
   const bulb=document.querySelector('#sample .ls-core');
   const zone=document.querySelector('#sample .ls-zone');
   const cycle=zone.getAnimations()[0];
   cycle.pause();
   for(const radius of [0,1,6,14,24]){
    input('radius',radius);
    for(let step=0;step<=32;step++){
     cycle.currentTime=cycle.effect.getTiming().duration*step/32;
     const style=getComputedStyle(bulb),x=parseFloat(style.left),y=parseFloat(style.top);
     assert(Math.abs(y-zone.offsetHeight)<.1 && x>zone.offsetWidth/3 && x<zone.offsetWidth*2/3,'Shield core left bottom straight');
    }
   }
   input('radius',14);cycle.play();
  }
  if(name==='glasslens'){
   const lens=document.querySelector('#sample lumen-glass-lens');
   const reflectionClock=lens.getAnimations()[0];
   reflectionClock.pause();
   const centreLight=[];
   for(let step=0;step<12;step++){
    reflectionClock.currentTime=reflectionClock.effect.getTiming().duration*step/12;
    lens.paintFrame();
    if(lens.canvas.hidden)break;
    const {width,height}=lens.canvas;
    const {data}=lens.context.getImageData(Math.floor(width*.3),Math.floor(height*.3),Math.floor(width*.4),Math.floor(height*.4));
    let sum=0;
    for(let i=0;i<data.length;i+=4)sum+=.21*(data[i]-16)+.72*(data[i+1]-17)+.07*(data[i+2]-22);
    centreLight.push(sum/(data.length/4));
   }
   // The original glass has a faint, moving reflection through its face.
   // Catch both a flat centre and a bright wash at the default settings.
   if(centreLight.length){
    const low=Math.min(...centreLight),high=Math.max(...centreLight);
    assert(low>6 && high<40 && high-low>2,'glass centre light: '+low+' to '+high);
   }
   input('radius',0);
   // Measure across each former diagonal at a fixed raster density. Comparing
   // two exports alone would pass even if both renderers had the same seam.
   const zoom=document.querySelector('#sample');
   const transform=zoom.style.transform;
   zoom.style.transform='scale('+4/devicePixelRatio+')';
   const clock=lens.getAnimations()[0];clock.pause();
   for(const time of [0,2700]){
    clock.currentTime=time;lens.paintFrame();
    if(lens.canvas.hidden)continue;
    const {width:w,height:h}=lens.canvas;
    const {data}=lens.context.getImageData(0,0,w,h);
    let peak=0;
    for(const right of [false,true])for(const bottom of [false,true]){
     for(let d=8;d<h*.16;d++){
      const x=right?w-1-d:d,y=bottom?h-1-d:d;
      const side=(y*w+x+(right?-1:1))*4,cap=((y+(bottom?-1:1))*w+x)*4;
      for(let c=0;c<3;c++)peak=Math.max(peak,Math.abs(data[side+c]-data[cap+c]));
     }
    }
    assert(peak<40,'glass has a visible diagonal seam: '+peak);
   }
   zoom.style.transform=transform;input('radius',14);clock.play();
  }
  const initialTiles=document.querySelector('#presets').innerHTML;
  const advanced=document.querySelector('#moreColors');
  assert(!advanced.open && advanced.hidden===!advanced.querySelector('input'),name+' color disclosure');
  if(!advanced.hidden){
   advanced.querySelector('summary').click();
   assert(advanced.open && advanced.querySelector('input').getBoundingClientRect().width===41,name+' expanded swatch width');
   advanced.querySelector('summary').click();
  }
  input('size','28');
  for(const text of ['Generate','继续','W'.repeat(60),'界'.repeat(60)]){
   input('label',text);
   const button=document.querySelector('#sample button'),label=button.querySelector('.lumen-label');
   assert(button.offsetHeight===48 && button.offsetWidth===164 && label.textContent===text,name+' label changed button size');
   if(text.length<10)assert(label.clientWidth>=label.scrollWidth,name+' clipped normal label at 28px');
   else assert(label.scrollWidth>label.clientWidth && label.title===text,name+' long label fallback');
  }
  const speed=document.querySelector('#speed');
  const main=document.querySelector('#sample button');
  const animations=main.getAnimations({subtree:true}).filter(a=>a.animationName);
  await Promise.all(animations.map(a=>a.ready));
  for(const a of animations)a.currentTime=a.effect.getTiming().duration*.47;
  for(const seconds of [speed.min,speed.max,1.37,speed.max,speed.min]){
   const before=animations.map(a=>a.currentTime/a.effect.getTiming().duration);
   input('speed',seconds);
   animations.forEach((a,i)=>{
    assert(Math.abs(a.currentTime/a.effect.getTiming().duration-before[i])<.001,name+' phase jumped on retiming');
   });
  }
  const first=animations[0].currentTime;
  await new Promise(r=>setTimeout(r,90));
  assert(animations[0].currentTime>first && animations[0].playState==='running',name+' stopped after scrubbing');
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
  const platform=document.querySelector('#platform');
  const expected=['web','element','react','vue','recipe'];
  assert(Array.from(platform.options,o=>o.value).join()===expected.join(),name+' format availability');
  assert(platform.innerHTML===document.querySelector('#dialogPlatform').innerHTML,name+' dialog formats');
  const renderers=['glasslens','grainwave','smokepill'];
  const author={grainwave:'2026 Jakub Antalik',glasslens:'2026 Brooklyn Nicholson',silver:'Magic UI',
   lower:'Magic UI',deployglints:'Magic UI',shieldbloom:'2010-2012 Tween.js authors.'}[name];
  const checkNotice=source=>{
   if(author)assert(source.includes('Copyright (c) '+author) && source.includes('Permission is hereby granted') &&
    source.includes('THE SOFTWARE IS PROVIDED "AS IS"'),name+' missing upstream notice');
  };
  checkNotice(snippet);
  assert(platform.options[0].text===(renderers.includes(name)?'HTML + CSS + JS':'HTML + CSS'),name+' document dependencies');
  for(const kind of expected.slice(1)){
   platform.value=kind;platform.dispatchEvent(new Event('change'));
   assert(document.querySelector('#dialogPlatform').value===kind,name+' format sync');
   await navigator.clipboard.writeText('');document.querySelector('#copy').click();
   let source='';
   for(let attempt=0;attempt<30&&!source;attempt++){
    await new Promise(r=>setTimeout(r,20));source=await navigator.clipboard.readText();
   }
   if(kind!=='recipe')checkNotice(source);
   if(kind==='recipe'){
    const recipe=JSON.parse(source);
    assert(recipe.preset===name && renderRecipe(recipe)===snippet,name+' agent recipe');
   }else if(kind==='element'){
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    const host=document.body.appendChild(document.createElement('div'));
    try{
     const {createLumenButton}=await import(url);
     let hitsFactory=0;
     const plain=createLumenButton({onClick:()=>hitsFactory++});
     plain.querySelector('button').click();
     assert(hitsFactory===1 && plain.textContent===main.textContent,name+' JavaScript factory');
     const shadow=host.attachShadow({mode:'open'});
     const el=document.createElement('ambient-'+name);shadow.append(el);
     const button=el.querySelector('button');
     assert(button.textContent===main.textContent && getComputedStyle(button).borderRadius==='18px',name+' web component mount');
     el.setAttribute('label','Updated');let hits=0;el.onclick=()=>hits++;button.click();
     assert(button.textContent==='Updated' && hits===1,name+' web component interaction');
     el.removeAttribute('label');document.body.append(host);
     assert(el.querySelectorAll('button').length===1 && button.textContent===main.textContent,name+' web component reconnect');
    }finally{host.remove();URL.revokeObjectURL(url)}
   }else{
    assert(source.includes(kind==='vue'?'<script setup>':'export default function LumenButton'),name+' component source');
   }
  }
  platform.value='web';platform.dispatchEvent(new Event('change'));
  const frame=document.createElement('iframe');
  frame.style.cssText='position:fixed;left:-2000px;width:720px;height:240px';
  const loaded=new Promise(resolve=>frame.onload=resolve);
  frame.srcdoc='<!doctype html><meta charset="utf-8">'+snippet;
  document.body.append(frame);await loaded;
  const live=document.querySelector('#sample button');
  const copy=frame.contentDocument.querySelector('button');
  if(name==='smokepill'){
   assert(!/data:image|mask-image:url|<video/i.test(snippet),'smoke export contains recorded frames');
  }
  if(name==='smokepill'||name==='glasslens'){
   copy.style.transform='scale('+live.getBoundingClientRect().width/live.offsetWidth+')';
  }
  if(interactive){
   assert(!copy.hasAttribute('data-hover-preview'),name+' preview state exported');
   copy.setAttribute('data-hover-preview','');
   for(const b of [live,copy]){getComputedStyle(b.querySelector('.hs-reveal,.prism-aura')).opacity;for(const a of b.getAnimations({subtree:true}))if(a.transitionProperty)a.finish()}
  }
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
  for(const animation of copy.getAnimations({subtree:true}).filter(a=>a.animationName)) assert(Math.abs(animation.effect.getTiming().duration-2000)<.05,name+' speed');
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
  for(const swatch of document.querySelectorAll('#palette input')){
   swatch.value='#07ed91';swatch.dispatchEvent(new Event('input'));
   const property='--lumen-'+swatch.dataset.paint;
   assert(live.style.getPropertyValue(property)==='#07ed91',name+' colour preview '+property);
   assert(code().includes(property+': #07ed91'),name+' colour export '+property);
  }
  assert(document.querySelector('#presets').innerHTML===initialTiles,name+' editing modified the preset library');
  frame.remove();names.push(name);
 }
 return names;
}
try {
 await command('Page.bringToFront',{}); await command('Emulation.setFocusEmulationEnabled',{enabled:true});
 await command('Browser.grantPermissions',{origin:new URL(site).origin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 await visit('./','.tile');
 for(const id of ['zenith','horizonlight','dictation','grainshift','codewiki','nightripple']){
  await visit('./?preset='+id,'.tile');
  assert.equal(await evaluate("document.querySelector('.tile[aria-pressed=true]').dataset.id"),'spectral');
  assert.equal(await evaluate("!!document.querySelector('.tile[data-id="+id+"]')"),false);
 }
 // Reopen the actual pre-fix state without clicking Reset. The thumbnail uses
 // defaults, whereas the main preview and exported code read the saved draft.
 await evaluate(`for(const key of Object.keys(localStorage))if(key.startsWith('lumen.button-drafts.v2.'))localStorage.removeItem(key);
 localStorage.setItem('lumen.button-drafts.v1',JSON.stringify({opticsVersion:2,selected:'shieldbloom',shared:{label:'Saved',radius:48},drafts:{grainwave:{glow:24},shieldbloom:{direction:80,depth:52,speed:6.3}}}))`);
 await visit('./?preset=shieldbloom','.tile');
 assert.equal(await evaluate("document.querySelector('#radius').value"),'24');
 await evaluate("document.querySelector('[data-id=grainwave]').click()");
 assert.deepEqual(await evaluate("['label','radius','speed'].map(k=>document.getElementById(k).value)"),['Generate','14','9']);
 assert.equal(await evaluate("document.querySelector('#sample button').parentElement.style.filter"),'');
 await evaluate("document.querySelector('[data-id=shieldbloom]').click()");
 const draftPosition=()=>[document.querySelector('#fx-direction').value,
  document.querySelector('#sample button').style.getPropertyValue('--lumen-direction'),
  document.querySelector('#label').value,document.querySelector('#fx-depth').value,document.querySelector('#speed').value];
 assert.deepEqual(await evaluate('('+draftPosition+')()'),['0','0deg','Saved','52','6.3']);
 assert(await evaluate("code().includes('--lumen-direction: 0deg')"));
 await evaluate("const direction=document.querySelector('#fx-direction');direction.value=90;direction.dispatchEvent(new Event('input'));");
 await visit('./?preset=shieldbloom','.tile');
 assert.deepEqual(await evaluate('('+draftPosition+')()'),['90','90deg','Saved','52','6.3']);
 assert(await evaluate("code().includes('--lumen-direction: 90deg')"));
 const names=await evaluate('('+checkEffects+')()');assert.equal(names.length,16);assert(names.includes('grainwave'));
 console.log(names.length+' presets: verified format menus, clipboard exports, standalone HTML, Web Component, upstream notices, timing and dimensions passed.');
 for(const id of names){
  const [json,html]=await evaluate(`(()=>{select(effects.find(e=>e.id===${JSON.stringify(id)}));return [JSON.stringify(agentRecipe(current,settings)),code()]})()`);
  const rendered=execFileSync(process.execPath,[fileURLToPath(new URL('./render-recipe.mjs',import.meta.url)),'-'],{input:json,encoding:'utf8'});
  assert.equal(rendered,html,id+' offline generator drift');
 }
 console.log('16 Agent JSON recipes regenerated byte-identical HTML offline.');
 await visit('./?reload=1','.tile');
 assert.equal(await evaluate("document.querySelector('#label').value"),'试用 <&> '+names.at(-1));
 await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await evaluate("document.querySelector('#size').scrollIntoView({block:'center'})");
 const mobile=await evaluate("({width:document.documentElement.scrollWidth,top:document.querySelector('.canvas').getBoundingClientRect().top,slider:document.querySelector('#size').getBoundingClientRect().top,bottom:document.querySelector('.canvas').getBoundingClientRect().bottom})");
 assert.equal(mobile.width,390);assert(mobile.top>=-1 && mobile.slider>=mobile.bottom && mobile.slider<844,JSON.stringify(mobile));
 const behavior=await evaluate(`(()=>{
  document.querySelector('#reset').click();
  const reset=document.querySelector('#label').value==='Generate' && document.querySelector('#primary').value===current.primary && document.querySelector('#curve input:checked').value==='default' && !document.querySelector('#resetFace');
  document.querySelector('#pause').click();
  const paused=document.querySelector('#sample button').getAnimations({subtree:true}).every(a=>a.playState==='paused');
  return reset && paused && !document.querySelector('#dots') && getComputedStyle(document.querySelector('.canvas'),'::before').maskImage.includes('radial-gradient');
 })()`);assert(behavior,'reset, pause or grid');
 await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 assert.equal(await evaluate("document.querySelector('#sample button').getAnimations({subtree:true}).length"),0);
 assert.equal(await evaluate("document.querySelector('#pause').getAttribute('data-tip')"),'播放');
 await evaluate("document.querySelector('#pause').click()");
 assert(await evaluate("document.querySelector('#sample button').getAnimations({subtree:true}).some(a=>a.playState==='running')"));
 assert(!await evaluate("code().includes('data-motion-preview=')"),'preview override leaked into markup');
 await command('Emulation.setEmulatedMedia',{features:[]});
 await visit('./?preset=tesla','.tile');
 assert.equal(await evaluate("document.querySelector('.tile[aria-pressed=true]').dataset.id"),'spectral');
 const switches=await evaluate(`(()=>{
  const menu=document.querySelector('#platform'),dialog=document.querySelector('#dialogPlatform');
  const select=id=>document.querySelector('[data-id="'+id+'"]').click();
  select('spectral');menu.value='element';menu.dispatchEvent(new Event('change'));
  select('glasslens');const retained=menu.value;
  select('prismhome');const nextFormat=menu.value;
  dialog.value='vue';dialog.dispatchEvent(new Event('change'));
  select('shieldbloom');return [retained,nextFormat,menu.value,dialog.value];
 })()`);
 assert.deepEqual(switches,['element','element','vue','vue']);
 await evaluate("document.querySelector('#platform').value='web';document.querySelector('#platform').dispatchEvent(new Event('change'))");
 // Give every preset its own face and clock through the real inspector.
 const draftIds=await evaluate(`(()=>{
  const tiles=[...document.querySelectorAll('.tile')],button=document.querySelector('#sample button');
  const input=(key,value)=>{const el=document.getElementById(key);el.value=value;el.dispatchEvent(new Event('input'))};
  for(const [i,tile] of tiles.entries()){
   tile.click();input('label',tile.dataset.id);input('radius',i);input('size',12+i);
   input('base','#2323'+(32+i).toString(16));input('speed',(i+1)/2);
   if(document.querySelector('#sample button')!==button)throw Error('Replaced the preview button');
  }
  return tiles.map(t=>t.dataset.id);
 })()`);
 const inspectDrafts=()=>Array.from(document.querySelectorAll('.tile'),tile=>{
  tile.click();
  const b=document.querySelector('#sample button');
  const sample=document.createElement('template');sample.innerHTML=exportCode();
  const copy=sample.content.querySelector('button');
  if(b.style.cssText!==copy.style.cssText||b.textContent!==copy.textContent)throw Error('Export drift: '+tile.dataset.id);
  return [b.textContent,b.style.getPropertyValue('--lumen-radius'),b.style.fontSize,
   b.style.getPropertyValue('--lumen-base'),b.style.getPropertyValue('--lumen-speed'),
   ...['radius','speed'].map(k=>document.getElementById(k).value)];
 });
 const expected=draftIds.map((id,i)=>[id,i+'px',12+i+'px','#2323'+(32+i).toString(16),(i+1)/2+'s',String(i),String((i+1)/2)]);
 assert.deepEqual(await evaluate('('+inspectDrafts+')()'),expected);
 await visit('./?reload=drafts','.tile');
 assert.deepEqual(await evaluate('('+inspectDrafts+')()'),expected);
 await evaluate("document.querySelector('[data-id=glasslens]').click();document.querySelector('#reset').click()");
 expected[draftIds.indexOf('glasslens')]=['Generate','14px','15px','#101116','7s','14','7'];
 assert.deepEqual(await evaluate('('+inspectDrafts+')()'),expected);
 const edgeError=await evaluate(`(()=>{
  let maxError=0;
  for(const id of ['shieldbloom','krakenscatter','risingmotes']){
   document.querySelector('[data-id="'+id+'"]').click();
   const zone=document.querySelector('#sample .ls-zone'),marker=document.createElement('i');
   marker.style.cssText='position:absolute;left:50%;top:'+(id==='shieldbloom'?'50%':'100%')+';width:0;height:0';
   zone.querySelector(id==='shieldbloom'?'.ls-core':'.ls-axis').append(marker);
   for(const radius of [0,1,6,14,24]){
    const set=(key,value)=>{const e=document.querySelector(key);e.value=value;e.dispatchEvent(new Event('input'))};
    set('#radius',radius);
    for(let angle=0;angle<=360;angle+=15){
     set('#fx-direction',angle);
     const box=zone.getBoundingClientRect(),point=marker.getBoundingClientRect();
     const r=Math.min(radius*box.width/zone.offsetWidth,box.width/2,box.height/2);
     const x=Math.abs(point.x-box.x-box.width/2)-(box.width/2-r);
     const y=Math.abs(point.y-box.y-box.height/2)-(box.height/2-r);
     const distance=Math.hypot(Math.max(x,0),Math.max(y,0))+Math.min(Math.max(x,y),0)-r;
     maxError=Math.max(maxError,Math.abs(distance));
    }
   }
   marker.remove();
  }
  return maxError;
 })()`);
 assert(edgeError<1,'directional light left the button perimeter by '+edgeError+'px');
 console.log('Per-preset settings, isolated reset, deleted links, draft recovery and mobile controls passed.');
} finally {
 socket.close();await fetch(debuggerUrl+'/json/close/'+target.id);
}
