const $=s=>document.querySelector(s);
const style=document.createElement('style');
style.textContent=effects.map(e=>e.css).join('\n');
document.head.append(style);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let current, settings, zoom=150, paused=reducedMotion.matches, manualPlay=false, toastTimer;
const fields=[
 ['speed','动画周期',.5,20,.01,'s'],
 ['radius','圆角',0,48,1,'px'],
 ['glow','外部光晕',0,24,1,'px'],
 ['size','文字大小',12,28,1,'px']
];
const storageKey = 'lumen.button-drafts.v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
const requested = new URLSearchParams(location.search).get('preset') || saved.selected;
const sharedDefaults={label:'Generate',base:'#101116',text:'#f5f5f8',focus:'#ffffff',radius:14,size:15};
const shared={...sharedDefaults};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
// Old drafts stored a different template face on each preset. Recover only intentional edits.
const oldFaces={
 spectral:['Think with AI',13],horizonlight:['Generate',16],zenith:['Compose',14],silver:['Continue',14],
 lower:['Illuminate',14],smokepill:['Searching…',32],prism:['Prism Orbit',28],codewiki:['Search repos',28],
 dictation:['Transcribing',16],comet:['Comet',13],prismhome:['Home',30],liquidsend:['Send',30],
 grainshift:['Explore',15],shieldbloom:['Secure Shield',15],risingmotes:['Imagine',15],silk:['Refine',14],
 capsule:['Thinking',40],swarm:['Press anywhere',12],tesla:['Press anywhere',12],fireworks:['Press anywhere',12]
};
const last=saved.selected, previous=saved.shared||saved.drafts?.[last];
if(previous){
 const legacy=oldFaces[last]||[];
 const defaultWord=last==='capsule'?['Thinking','Listening','Monitoring'][previous.mode||0]:legacy[0];
 if(typeof previous.label==='string' && (saved.shared||previous.label!==defaultWord))shared.label=previous.label.slice(0,60);
 if(Number.isFinite(previous.radius)&&(saved.shared||previous.radius!==legacy[1]))shared.radius=clamp(previous.radius,0,48);
 if(Number.isFinite(previous.size))shared.size=clamp(previous.size,12,28);
 for(const key of ['base','text','focus'])if(/^#[0-9a-f]{6}$/i.test(previous[key]))shared[key]=previous[key];
}
const cache = Object.create(null);
for (const effect of effects) {
 const draft=saved.drafts?.[effect.id];
 if (!draft || typeof draft !== 'object') continue;
 const value=defaults(effect);
 for(const key of ['primary','secondary'])if(/^#[0-9a-f]{6}$/i.test(draft[key]))value[key]=draft[key];
 for(const [key,,min,max] of fields)if(key in value && Number.isFinite(draft[key]))value[key]=clamp(draft[key],min,key==='speed'?effect.maxPeriod:max);
 for(const {key,min,max} of effect.controls)if(Number.isFinite(draft[key]))value[key]=clamp(draft[key],min,max);
 for(const {key} of effect.colors)if(/^#[0-9a-f]{6}$/i.test(draft.colors?.[key]))value.colors[key]=draft.colors[key];
 cache[effect.id]=value;
}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify({selected:current.id,shared,drafts:cache}))}catch{}
}
function owner(key){return Object.hasOwn(shared,key)?shared:settings}
for(const cat of ['全部类型',...new Set(effects.map(e=>e.category))])$('#category').add(new Option(cat,cat));
for(const [key,title,min,max,step,unit] of fields){
 const row=document.createElement('div');
 row.innerHTML='<div class="rangehead"><label for="'+key+'">'+title+'</label><output></output></div><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'">';
 $(key in shared?'#faceSliders':'#sliders').append(row);
 row.lastChild.oninput=()=>{
  const value=row.lastChild.valueAsNumber;
  row.querySelector('output').textContent=value+unit;
  if(key==='speed')changePeriod(value);
  else {owner(key)[key]=value;update()}
 };
}
function defaults(e){
 return {colors:{},...Object.fromEntries(e.controls.map(c=>[c.key,c.initial])),primary:e.primary,secondary:e.secondary,speed:e.speed,glow:0};
}
function applyFace(button){
 button.querySelector('.lumen-label').textContent=shared.label;
 button.style.setProperty('--lumen-radius',shared.radius+'px');
 button.style.setProperty('--lumen-base',shared.base);
 for(const key of ['text','focus'])button.style.setProperty('--lumen-'+key,shared[key]);
 button.style.fontSize=shared.size+'px';
}
function paint(button,e,values){
 applyFace(button);
 button.style.setProperty('--lumen-primary',values.primary);
 button.style.setProperty('--lumen-secondary',values.secondary);
 button.style.setProperty('--lumen-speed',values.speed+'s');
 if(e.revealOnHover && !e.inside)button.style.setProperty('--lumen-extra-glow',values.glow+'px');
 for(const {key} of e.colors){
  if(values.colors[key])button.style.setProperty('--lumen-'+key,values.colors[key]);
  else button.style.removeProperty('--lumen-'+key);
 }
 for(const {key,unit} of e.controls)button.style.setProperty('--lumen-'+key,values[key]+unit);
}
function changePeriod(next){
 const previous=settings.speed;
 if(previous===next || !Number.isFinite(next))return;
 const button=$('#sample button');
 const thumb=document.querySelector('.tile[aria-pressed=true] .thumb div')?.firstElementChild;
 const animations=[...button.getAnimations({subtree:true}),...(thumb?.getAnimations({subtree:true})??[])];
 const loops=animations.filter(a=>typeof a.animationName==='string');
 const times=loops.map(animation=>animation.currentTime);
 settings.speed=next;
 button.style.setProperty('--lumen-speed',next+'s');
 thumb?.style.setProperty('--lumen-speed',next+'s');
 // CSS duration edits reinterpret elapsed time from the start. Preserve each
 // layer's phase, including animations with a negative delay proportional to speed.
 getComputedStyle(button).getPropertyValue('--lumen-speed');
 loops.forEach((animation,i)=>{
  if(times[i]!==null)animation.currentTime=times[i]*next/previous;
 });
 persist();
}
function outerGlow(e=current,v=settings){return e.revealOnHover || !v.glow ? '' : 'drop-shadow(0 0 '+v.glow+'px '+(v.colors.halo||v.primary)+'99)'}
function markup(){
 const template=document.createElement('template');template.innerHTML=current.html;
 const button=template.content.firstElementChild;paint(button,current,settings);
 const wrap=document.createElement('span');wrap.style.display='inline-grid';
 wrap.style.filter=outerGlow();
 wrap.append(button);return wrap;
}
function code(){return markup().outerHTML+'\n\n<style>\n'+current.css+'\n</style>'}
function update(){
 persist();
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
  old.parentElement.style.filter=outerGlow();
 }
 sample.querySelector('button').toggleAttribute('data-motion-preview',manualPlay);
 sample.querySelector('button').toggleAttribute('data-hover-preview',current.hover && $('#hoverPreview').getAttribute('aria-pressed')==='true');
 for(const tile of document.querySelectorAll('.tile')){
  const face=tile.querySelector('.thumb div').firstElementChild;
  face.toggleAttribute('data-motion-preview',manualPlay && tile.dataset.id===current.id);
  if(tile.dataset.id===current.id){paint(face,current,settings);face.parentElement.style.filter=outerGlow()}else applyFace(face);
 }
 for(const key of ['primary','secondary','base','text','focus'])$('#'+key).nextElementSibling.textContent=owner(key)[key].toUpperCase();
 for(const input of $('#palette').querySelectorAll('input')){
  const entry=current.colors.find(c=>c.key===input.dataset.paint);
  const value=paletteValue(entry);
  if(input.value!==value)input.value=value;
  if(!entry.sample)input.nextElementSibling.textContent=value.toUpperCase();
 }
}
function paletteValue(entry){
 const override=settings.colors[entry.key];
 if(override)return override;
 if(!entry.follow)return entry.initial;
 if(!entry.sample)return settings[entry.follow];
 // Match the relative-RGB tint in the exported material until a stop is edited.
 const bytes=hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16));
 const anchor=bytes(current[entry.follow]), tint=bytes(settings[entry.follow]);
 return '#'+bytes(entry.initial).map((n,i)=>clamp(Math.round(n+(tint[i]-anchor[i])*.62),0,255).toString(16).padStart(2,'0')).join('');
}
function paletteControls(){
 const panel=$('#palette');panel.replaceChildren();
 const chips=document.createElement('div');chips.className='chips';
 const heading=document.createElement('div');heading.className='palette-heading';
 heading.innerHTML='<span>反光色标</span><output></output>';
 for(const entry of current.colors){
  const input=document.createElement('input');input.type='color';input.dataset.paint=entry.key;
  const title=entry.title||('反光色标 '+entry.initial.toUpperCase());input.setAttribute('aria-label',title);input.title=title;
  if(entry.sample){
   chips.append(input);
   const show=()=>{heading.lastChild.textContent=input.value.toUpperCase()};
   input.onfocus=show;input.onpointerenter=show;
  }else{
   const label=document.createElement('label');label.className='color';label.append(title,input,document.createElement('output'));panel.append(label);
  }
  input.oninput=()=>{
   settings.colors[entry.key]=input.value;
   if(entry.sample)heading.lastChild.textContent=input.value.toUpperCase();
   update();
  };
 }
 if(chips.childElementCount)panel.append(heading,chips);
}
function specialControls(){
 document.querySelectorAll('.special-field').forEach(el=>el.remove());
 for(const {key,title,min,max,unit} of current.controls){
  const row=document.createElement('div');row.className='special-field';
  row.innerHTML='<div class="rangehead"><label></label><output></output></div><input type="range">';
  const slider=row.lastChild, label=row.querySelector('label'), output=row.querySelector('output');
  slider.id='fx-'+key;label.htmlFor=slider.id;label.textContent=title;
  Object.assign(slider,{min,max,step:Number.isInteger(min)?1:.5,value:settings[key]});output.textContent=settings[key]+unit;
  slider.oninput=()=>{settings[key]=Number(slider.value);output.textContent=owner(key)[key]+unit;update()};
  $('#sliders').append(row);
 }
}
function controls(){paletteControls();$('#glow').parentElement.hidden=!!current.inside;$('#hoverPreview').hidden=!current.hover;$('#speed').max=current.maxPeriod;specialControls();for(const k of ['label','primary','secondary','base','text','focus'])$('#'+k).value=owner(k)[k];for(const [k,,,,,unit] of fields){$('#'+k).value=owner(k)[k];$('#'+k).previousElementSibling.querySelector('output').textContent=owner(k)[k]+unit}update()}
function syncThumbnail(){
 const live=$('#sample button').getAnimations({subtree:true}).filter(a=>a.animationName);
 const thumb=$('.tile[aria-pressed=true] .thumb div')?.firstElementChild;
 thumb?.getAnimations({subtree:true}).filter(a=>a.animationName).forEach((a,i)=>{
  if(live[i]?.animationName===a.animationName && live[i].currentTime!==null)a.currentTime=live[i].currentTime;
 });
}
function select(e){if(current!==e)$('#hoverPreview').setAttribute('aria-pressed','false');current=e;settings=cache[e.id]??=defaults(e);$('#dialogCopy').textContent='复制成品代码';document.querySelectorAll('.tile').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===e.id));controls();syncThumbnail()}
function tiles(){const list=effects.filter(e=>$('#category').selectedIndex===0||e.category===$('#category').value);$('#num').textContent=list.length+' 款';$('#presets').replaceChildren();for(const e of list){const b=document.createElement('button');b.className='tile';b.dataset.id=e.id;b.setAttribute('aria-label',e.name);b.innerHTML='<span class="thumb"><div></div></span><span class="tit"></span>';const thumb=b.querySelector('.thumb div');thumb.innerHTML=e.html.replace('<button ','<span ').replace('</button>','</span>');const values=cache[e.id]||defaults(e);paint(thumb.firstElementChild,e,values);thumb.style.filter=outerGlow(e,values);thumb.firstElementChild.toggleAttribute('data-hover-preview',e.hover);thumb.setAttribute('aria-hidden','true');b.lastChild.textContent=e.name;b.onclick=()=>select(e);$('#presets').append(b)}select(list.includes(current)?current:list[0])}
$('#category').onchange=tiles;
$('#hoverPreview').onclick=()=>{
 const on=$('#hoverPreview').getAttribute('aria-pressed')!=='true';
 $('#hoverPreview').setAttribute('aria-pressed',String(on));
 $('#sample button').toggleAttribute('data-hover-preview',on);
};
for(const k of ['label','primary','secondary','base','text','focus'])$('#'+k).oninput=e=>{owner(k)[k]=e.target.value;update()};
$('#reset').onclick=()=>{settings=cache[current.id]=defaults(current);controls()};
$('#resetFace').onclick=()=>{Object.assign(shared,sharedDefaults);controls()};
function magnify(n){zoom=Math.max(50,Math.min(200,zoom+n));$('#scale').textContent=zoom+'%';$('#sample').style.setProperty('--zoom',zoom/100)}
$('#minus').onclick=()=>magnify(-25);$('#plus').onclick=()=>magnify(25);
function playback(){
 document.body.classList.toggle('preview-paused',paused);
 $('#sample').classList.toggle('paused',paused);
 $('.tile[aria-pressed=true] .thumb div')?.firstElementChild.toggleAttribute('data-motion-preview',manualPlay);
 $('#sample button')?.toggleAttribute('data-motion-preview',manualPlay);
 $('#pause').textContent=paused?'播放':'暂停';
}
$('#pause').onclick=()=>{paused=!paused;manualPlay=reducedMotion.matches;playback()};
reducedMotion.addEventListener('change',()=>{manualPlay=false;paused=reducedMotion.matches;playback()});
playback();
$('#dots').onclick=()=>$('#dots').setAttribute('aria-pressed',!$('.canvas').classList.toggle('plain'));
function showCode(){$('textarea').value=code();if(!$('dialog').open)$('dialog').showModal()}
function message(s){$('.toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('.toast').textContent='',2000)}
async function copy(){try{await navigator.clipboard.writeText(code());message('已复制当前按钮的成品代码');if($('dialog').open)$('dialog').close()}catch{showCode();$('textarea').select()}}
$('#view').onclick=showCode;$('.close').onclick=()=>$('dialog').close();$('#copy').onclick=copy;$('#dialogCopy').onclick=copy;
current=effects.find(e=>e.id===requested);tiles();
