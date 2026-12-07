const $=s=>document.querySelector(s);
const style=document.createElement('style');
style.textContent=effects.map(e=>e.css).join('\n');
document.head.append(style);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let current, settings, zoom=200, paused=reducedMotion.matches, manualPlay=false, toastTimer;
for(const [key,[title,easing]] of Object.entries(curves)){
 const label=document.createElement('label');label.className='curve-choice';label.dataset.tip=title;
 const input=document.createElement('input');input.type='radio';input.name='easing';input.value=key;input.dataset.label=title;
 const [x1,y1,x2,y2]=easing?easing.match(/[.\d]+/g).map(Number):[0,0,1,1];
 const path='M4 27 C'+[4+32*x1,27-22*y1,4+32*x2,27-22*y2,36,5].join(' ');
 label.innerHTML='<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M4 4v23h33" class="axis"/><path d="'+path+'"/></svg>';
 label.prepend(input);$('#curve').append(label);
}
const draftPrefix='lumen.button-drafts.v2.';
function readStored(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function writeStored(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}catch{}
}
const selectionKey=draftPrefix+'selected';
const lastSelected=readStored(selectionKey);
const legacy=lastSelected?{}:(readStored('lumen.button-drafts.v1')||{});
const requested=new URLSearchParams(location.search).get('preset') || lastSelected || legacy.selected;
// Old drafts stored a different template face on each preset. Recover only intentional edits.
const oldFaces={
 spectral:['Think with AI',13],horizonlight:['Generate',16],zenith:['Compose',14],silver:['Continue',14],
 lower:['Illuminate',14],smokepill:['Searching…',32],prism:['Prism Orbit',28],codewiki:['Search repos',28],
 comet:['Comet',13],prismhome:['Home',30],liquidsend:['Send',30],
 grainshift:['Explore',15],shieldbloom:['Secure Shield',15],risingmotes:['Imagine',15],silk:['Refine',14],
 capsule:['Thinking',40],swarm:['Press anywhere',12],tesla:['Press anywhere',12],fireworks:['Press anywhere',12]
};
const cache=Object.create(null);
// Old shared appearance has only one identifiable owner: the last selected preset.
for(const effect of effects){
 const old=legacy.drafts?.[effect.id];
 const face=effect.id===legacy.selected?legacy.shared:null;
 if(!old && !face)continue;
 const key=draftPrefix+effect.id;
 if(readStored(key))continue;
 const draft={...old,...face};
 if(!legacy.shared){
  const [word,radius]=oldFaces[effect.id]||[];
  if(draft.label===word)delete draft.label;
  if(draft.radius===radius)delete draft.radius;
 }
 const version=Number(legacy.opticsVersion)||0;
 if(version<2){
  const oldSpeed={shieldbloom:3,deployglints:3.4,grainwave:5.6}[effect.id];
  if(draft.speed===oldSpeed)delete draft.speed;
  if(effect.id==='grainwave'){
   delete draft.grain;
   if(draft.primary==='#69ead4')delete draft.primary;
   if(draft.secondary==='#ee93cd')delete draft.secondary;
  }
 }
 if(effect.id==='shieldbloom' && version<3)draft.direction=0;
 cache[effect.id]=restore(effect,draft);
 writeStored(key,cache[effect.id]);
}
// Migrate the former stock mint/amber pair once. Keep custom palettes and
// all non-colour edits, including the saved cycle and grain size.
const grainPaletteKey='lumen.grain-palette.v4';
if(!readStored(grainPaletteKey)){
 const key=draftPrefix+'grainwave',draft=readStored(key);
 if(draft?.primary==='#62eac2' && draft.secondary==='#ffb96f'){
  const effect=effects.find(e=>e.id==='grainwave');
  cache.grainwave=restore(effect,{...draft,primary:effect.primary,secondary:effect.secondary});
  writeStored(key,cache.grainwave);
 }
 writeStored(grainPaletteKey,true);
}
function persist(){writeStored(draftPrefix+current.id,settings)}
window.addEventListener('storage',event=>{
 if(!event.key?.startsWith(draftPrefix) || event.key===selectionKey)return;
 const id=event.key.slice(draftPrefix.length);
 delete cache[id];
 if(id===current?.id){
  settings=cache[id]=restore(current,readStored(event.key));
  controls();
 }
});
for(const cat of ['全部类型',...new Set(effects.map(e=>e.category))])$('#category').add(new Option(t(cat),cat));
for(const [key,title,min,max,step,unit] of fields){
 const row=document.createElement('div');
 row.innerHTML='<div class="rangehead"><label for="'+key+'">'+title+'</label><output></output></div><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'">';
 if(key==='speed')$('#curveRow').before(row);
 else $(key in faceDefaults?'#faceSliders':'#sliders').append(row);
 row.querySelector('label').dataset.i18n=title;
 row.lastChild.oninput=()=>{
  const value=row.lastChild.valueAsNumber;
  row.querySelector('output').textContent=value+unit;
  if(key==='speed')changePeriod(value);
  else {settings[key]=value;update()}
 };
}
function paint(button,e,values){
 const label=button.querySelector('.lumen-label');
 label.textContent=values.label;
 label.title=values.label;
 for(const [key,value] of Object.entries(buttonStyle(e,values))){
  if(value===null)button.style.removeProperty(key);
  else button.style.setProperty(key,value);
 }
}
function changePeriod(next){
 const previous=settings.speed;
 if(previous===next || !Number.isFinite(next))return;
 const button=$('#sample button');
 const loops=button.getAnimations({subtree:true}).filter(a=>typeof a.animationName==='string');
 const times=loops.map(animation=>animation.currentTime);
 settings.speed=next;
 button.style.setProperty('--lumen-speed',next+'s');
 // CSS duration edits reinterpret elapsed time from the start. Preserve each
 // layer's phase, including animations with a negative delay proportional to speed.
 getComputedStyle(button).getPropertyValue('--lumen-speed');
 loops.forEach((animation,i)=>{
  if(times[i]!==null)animation.currentTime=times[i]*next/previous;
 });
 persist();
}
function markup(){
 const template=document.createElement('template');template.innerHTML=current.html;
 const button=template.content.firstElementChild;paint(button,current,settings);
 const wrap=document.createElement('span');wrap.style.display='inline-grid';
 wrap.style.filter=outerGlow(current,settings);
 wrap.append(button);return wrap;
}
function code(){return recipeHTML(current,settings)}
function update(){persist();render()}
function render(){
 const sample=$('#sample'),old=sample.querySelector('button');
 if(!old)sample.replaceChildren(markup());
 else{
  if(!old.classList.contains('lumen-'+current.id)){
   const next=markup().firstElementChild;
   old.className=next.className;
   old.removeAttribute('style');
   old.querySelector('.lumen-light').replaceWith(next.querySelector('.lumen-light'));
  }
  paint(old,current,settings);
  old.parentElement.style.filter=outerGlow(current,settings);
 }
 sample.querySelector('button').toggleAttribute('data-motion-preview',manualPlay);
 sample.querySelector('button').toggleAttribute('data-hover-preview',current.hover && $('#hoverPreview').getAttribute('aria-pressed')==='true');
 for(const input of $('#palette').querySelectorAll('input')){
  const entry=current.colors.find(c=>c.key===input.dataset.paint);
  const value=paletteColor(current,settings,entry);
  if(input.value!==value)input.value=value;
 }
 if($('dialog').open)$('textarea').value=exportCode();
}
function paletteControls(){
 const panel=$('#palette');panel.replaceChildren();
 for(const entry of current.colors){
  if(entry.sample || (entry.key==='halo' && current.inside))continue;
  const input=document.createElement('input');input.type='color';input.dataset.paint=entry.key;
  const label=document.createElement('label');label.className='color';
  label.append(t(entry.title),input);panel.append(label);
  input.oninput=()=>{settings.colors[entry.key]=input.value;update()};
 }
 $('#moreColors').hidden=!panel.childElementCount;
}
function specialControls(){
 document.querySelectorAll('.special-field').forEach(el=>el.remove());
 for(const {key,title,min,max,unit} of current.controls){
  const row=document.createElement('div');row.className='special-field';
  row.innerHTML='<div class="rangehead"><label></label><output></output></div><input type="range">';
  const slider=row.lastChild, label=row.querySelector('label'), output=row.querySelector('output');
  slider.id='fx-'+key;label.htmlFor=slider.id;label.textContent=t(title);
  Object.assign(slider,{min,max,step:Number.isInteger(min)?1:.5,value:settings[key]});output.textContent=settings[key]+unit;
  slider.oninput=()=>{settings[key]=Number(slider.value);output.textContent=settings[key]+unit;update()};
  $('#sliders').append(row);
 }
}
function controls(){paletteControls();$('#curveRow').hidden=!current.hasCurve;$('#curve input[value="'+settings.curve+'"]').checked=true;$('#glow').parentElement.hidden=!!current.inside;$('#hoverPreview').hidden=!current.hover;$('#speed').max=current.maxPeriod;specialControls();for(const k of ['label','primary','secondary','base','text'])$('#'+k).value=settings[k];for(const [k,,,,,unit] of fields){$('#'+k).value=settings[k];$('#'+k).previousElementSibling.querySelector('output').textContent=settings[k]+unit}render()}
function select(e){
 if(current!==e){
  $('#hoverPreview').setAttribute('aria-pressed','false');
  $('#moreColors').open=false;
 }
 tip($('#hoverPreview'),$('#hoverPreview').getAttribute('aria-pressed')==='true'?'结束悬停预览':'预览悬停');
 current=e;
 syncExportOptions(e.id);
 settings=cache[e.id]??=restore(e,readStored(draftPrefix+e.id));
 writeStored(selectionKey,e.id);
 const url=new URL(location.href);
 if(url.searchParams.has('preset') && url.searchParams.get('preset')!==e.id){
  url.searchParams.set('preset',e.id);history.replaceState(history.state,'',url);
 }
 for(const tile of document.querySelectorAll('.tile'))tile.setAttribute('aria-pressed',tile.dataset.id===e.id);
 controls();
}
const presetGrid=$('#presets');
const galleryOrder=[
 'spectral','glasslens','grainwave','subscribeglow','lower','violetlip','krakenscatter',
 'prismhome','liquidsend','shieldbloom','risingmotes','smokepill','silver','deployglints',
 'prism','comet','edgetide'
];
const ranks=new Map(galleryOrder.map((id,index)=>[id,index]));
const gallery=effects.slice().sort((a,b)=>
 (ranks.get(a.id)??galleryOrder.length)-(ranks.get(b.id)??galleryOrder.length)
);
function updatePresetFade(){
 const remaining=presetGrid.scrollHeight-presetGrid.clientHeight-presetGrid.scrollTop;
 const fade=remaining<=1?0:Math.min(38,remaining);
 presetGrid.style.setProperty('--preset-fade',fade+'px');
}
presetGrid.addEventListener('scroll',updatePresetFade,{passive:true});
new ResizeObserver(updatePresetFade).observe(presetGrid);
function tiles(){
 const list=gallery.filter(e=>$('#category').selectedIndex===0||e.category===$('#category').value);
 presetGrid.replaceChildren();
 for(const e of list){
  const tile=document.createElement('button');
  tile.className='tile';tile.dataset.id=e.id;tile.setAttribute('aria-label',e.name);
  tile.innerHTML='<span class="thumb" aria-hidden="true"><div></div></span>';
  const thumb=tile.querySelector('.thumb div');
  thumb.innerHTML=e.html.replace('<button ','<span ').replace('</button>','</span>');
  paint(thumb.firstElementChild,e,defaults(e));
  thumb.firstElementChild.toggleAttribute('data-hover-preview',e.hover);
  tile.onclick=()=>select(e);
  presetGrid.append(tile);
 }
 updatePresetFade();
 select(list.includes(current)?current:list[0]);
}
$('#category').onchange=tiles;
$('#hoverPreview').onclick=()=>{
 const on=$('#hoverPreview').getAttribute('aria-pressed')!=='true';
 $('#hoverPreview').setAttribute('aria-pressed',String(on));
 $('#sample button').toggleAttribute('data-hover-preview',on);
 tip($('#hoverPreview'),on?'结束悬停预览':'预览悬停');
};
for(const k of ['label','primary','secondary','base','text'])$('#'+k).oninput=e=>{settings[k]=e.target.value;update()};
$('#curve').onchange=e=>{settings.curve=e.target.value;update()};
$('#reset').onclick=()=>{
 settings=cache[current.id]=defaults(current);
 persist();controls();
};
function magnify(step){
 const canvas=$('.canvas'),scale=$('#scale');
 const maximum=Math.min(250,Math.floor((canvas.clientWidth-20)*100/164));
 if(step)zoom=clamp(Math.min(zoom,maximum)+step,50,maximum);
 const shown=Math.min(zoom,maximum);
 scale.textContent=shown+'%';$('#sample').style.setProperty('--zoom',shown/100);
 $('#minus').disabled=shown<=50;$('#plus').disabled=shown>=maximum;
}
new ResizeObserver(()=>magnify(0)).observe($('.canvas'));
$('#minus').onclick=()=>magnify(-25);$('#plus').onclick=()=>magnify(25);
function playback(){
 $('#sample').classList.toggle('paused',paused);
 $('#sample button')?.toggleAttribute('data-motion-preview',manualPlay);
 icon($('#pause'),paused?'play':'pause');tip($('#pause'),paused?'播放':'暂停');
}
$('#pause').onclick=()=>{paused=!paused;manualPlay=reducedMotion.matches;playback()};
reducedMotion.addEventListener('change',()=>{manualPlay=false;paused=reducedMotion.matches;playback()});
playback();
const format=$('#platform');
function syncExportOptions(id){
 const options=exportOptions(id),previous=format.value;
 for(const menu of [format,$('#dialogPlatform')]){
  menu.replaceChildren(...options.map(([value,name])=>new Option(name,value)));
  menu.value=options.some(([value])=>value===previous)?previous:'web';
 }
}
function exportCode(){
 if(!exportOptions(current.id).some(([value])=>value===format.value))throw Error('Unsupported export format');
 if(format.value==='recipe')return JSON.stringify(agentRecipe(current,settings),null,2);
 if(format.value==='web')return code();
 return componentCode(format.value,markup(),current);
}
function setPlatform(value){
 format.value=value;$('#dialogPlatform').value=value;
 if($('dialog').open)$('textarea').value=exportCode();
}
format.onchange=()=>setPlatform(format.value);
$('#dialogPlatform').onchange=e=>setPlatform(e.target.value);
function showCode(){$('textarea').value=exportCode();if(!$('dialog').open)$('dialog').showModal()}
function message(s){$('.toast').textContent=t(s);clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('.toast').textContent='',2000)}
async function copy(){try{await navigator.clipboard.writeText(exportCode());message('已复制代码');if($('dialog').open)$('dialog').close()}catch{showCode();$('textarea').select()}}
$('#view').onclick=showCode;$('.close').onclick=()=>$('dialog').close();$('#copy').onclick=copy;$('#dialogCopy').onclick=copy;
for(const button of document.querySelectorAll('[data-lang]'))button.onclick=()=>{
 language=button.dataset.lang;try{localStorage.setItem('lumen.language',language)}catch{}
 localize();
 for(const opt of $('#category').options)opt.textContent=t(opt.value);
 controls();playback();
};
localize();current=effects.find(e=>e.id===requested);tiles();magnify(0);
