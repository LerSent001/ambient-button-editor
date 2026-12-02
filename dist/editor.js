const $=s=>document.querySelector(s);
const style=document.createElement('style');
style.textContent=effects.map(e=>e.css).join('\n');
document.head.append(style);
let current, settings, zoom=150, paused=false, toastTimer;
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
const legacyTop = requested === 'zenith';
const cache = Object.create(null);
for (const effect of effects) {
 const draft = effect.id==='horizonlight' && legacyTop
  ? {label:'Compose',primary:'#b1fff2',secondary:'#9a93ff',speed:5,radius:14,...saved.drafts?.zenith,direction:180}
  : saved.drafts?.[effect.id];
 if (!draft || typeof draft !== 'object') continue;
 const value = defaults(effect);
 if (typeof draft.label === 'string') value.label = draft.label.slice(0,60);
 for (const key of ['primary','secondary']) {
  if (/^#[0-9a-f]{6}$/i.test(draft[key])) value[key] = draft[key];
 }
 for (const [key,,min,max] of fields) {
  if (Number.isFinite(draft[key])) value[key] = Math.min(max, Math.max(min, draft[key]));
 }
 for(const {key,min,max} of effect.controls){
  if(Number.isFinite(draft[key])) value[key]=Math.min(max,Math.max(min,draft[key]));
 }
 cache[effect.id] = value;
}
function persist() {
 try { localStorage.setItem(storageKey, JSON.stringify({selected:current.id, drafts:cache})); } catch {}
}
for(const cat of ['全部类型',...new Set(effects.map(e=>e.category))])$('#category').add(new Option(cat,cat));
for(const [key,title,min,max,step,unit] of fields){
 const row=document.createElement('div');
 row.innerHTML='<div class="rangehead"><label for="'+key+'">'+title+'</label><output></output></div><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'">';
 $('#sliders').append(row);
 row.lastChild.oninput=()=>{settings[key]=+row.lastChild.value;row.querySelector('output').textContent=settings[key]+unit;update()};
}
function defaults(e){return {...Object.fromEntries(e.controls.map(c=>[c.key,c.initial])),label:e.label,primary:e.primary,secondary:e.secondary,speed:e.speed,radius:e.radius,glow:0,size:15}}
function makeButton(){
 const t=document.createElement('template');t.innerHTML=current.html;const b=t.content.firstElementChild;
 b.querySelector('.lumen-label').textContent=settings.label;b.style.setProperty('--lumen-primary',settings.primary);b.style.setProperty('--lumen-secondary',settings.secondary);b.style.setProperty('--lumen-speed',settings.speed+'s');b.style.setProperty('--lumen-radius',settings.radius+'px');b.style.fontSize=settings.size+'px';
 for(const {key,unit} of current.controls)b.style.setProperty('--lumen-'+key,settings[key]+unit);
 if(current.id==='capsule') b.dataset.mode=settings.mode;
 return b;
}
function markup(){const w=document.createElement('span');w.style.display='inline-grid';if(settings.glow)w.style.filter='drop-shadow(0 0 '+settings.glow+'px '+settings.primary+'99)';w.append(makeButton());return w}
function code(){
 const binding=current.interactive?'\n<script>('+metalButtons.bind.toString()+')(document.currentScript.previousElementSibling.querySelector("button"),'+JSON.stringify(current.id)+');</script>':'';
 return markup().outerHTML+binding+'\n\n<style>\n'+current.css+'\n</style>'}
function update(){
 persist();
 const sample=$('#sample'),old=sample.querySelector('button'),wrap=markup();
 if(old&&old.className===wrap.firstChild.className){old.style.cssText=wrap.firstChild.style.cssText;if(current.id==='capsule')old.dataset.mode=settings.mode;old.querySelector('.lumen-label').textContent=settings.label;sample.firstChild.style.cssText=wrap.style.cssText}else {sample.replaceChildren(wrap);if(current.interactive)metalButtons.bind(wrap.firstChild,current.id)}
 $('.frame').style.setProperty('--light',settings.primary);
 for(const k of ['primary','secondary'])$('#'+k).nextElementSibling.textContent=settings[k].toUpperCase();
}
function specialControls(){
 document.querySelectorAll('.special-field').forEach(el=>el.remove());
 for(const {key,title,min,max,unit,options} of current.controls){
  const row=document.createElement('div');row.className='special-field';
  if(options){
   const label=document.createElement('label'), select=document.createElement('select');
   label.textContent=title;select.id='fx-'+key;label.htmlFor=select.id;
   options.forEach((text,value)=>select.add(new Option(text,value)));select.value=settings[key];
   select.onchange=()=>{const previous=settings[key];settings[key]=Number(select.value);
    if(current.id==='capsule'&&key==='mode'){
     const words=['Thinking','Listening','Monitoring'];if(settings.label===words[previous])$('#label').value=settings.label=words[settings[key]];
    }
    update()};
   row.append(label,select);$('#sliders').append(row);continue;
  }
  row.innerHTML='<div class="rangehead"><label></label><output></output></div><input type="range">';
  const slider=row.lastChild, label=row.querySelector('label'), output=row.querySelector('output');
  slider.id='fx-'+key;label.htmlFor=slider.id;label.textContent=title;
  Object.assign(slider,{min,max,step:Number.isInteger(min)?1:.5,value:settings[key]});output.textContent=settings[key]+unit;
  slider.oninput=()=>{settings[key]=Number(slider.value);output.textContent=settings[key]+unit;update()};
  $('#sliders').append(row);
 }
}
function controls(){specialControls();for(const k of ['label','primary','secondary'])$('#'+k).value=settings[k];for(const [k,,,,,unit] of fields){$('#'+k).value=settings[k];$('#'+k).previousElementSibling.querySelector('output').textContent=settings[k]+unit}update()}
function select(e){current=e;settings=cache[e.id]??=defaults(e);$('#name').textContent=e.name;$('#desc').textContent=e.description;$('#kind').textContent=e.category;$('#source').href=e.source;$('.topline > span:last-child').textContent=e.interactive?'HTML + CSS + JS':'HTML + CSS';$('#dialogCopy').textContent='复制成品代码';document.querySelectorAll('.tile').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===e.id));controls()}
function tiles(){const list=effects.filter(e=>$('#category').selectedIndex===0||e.category===$('#category').value);$('#num').textContent=list.length+' 款';$('#presets').replaceChildren();for(const e of list){const b=document.createElement('button');b.className='tile';b.dataset.id=e.id;b.setAttribute('aria-label',e.name);b.innerHTML='<span class="thumb"><div></div></span><span class="tit"></span>';const thumb=b.querySelector('.thumb div');thumb.innerHTML=e.html.replace('<button ','<span ').replace('</button>','</span>');if(e.interactive)thumb.firstElementChild.setAttribute('data-lit','');thumb.setAttribute('aria-hidden','true');b.lastChild.textContent=e.name;b.onclick=()=>select(e);$('#presets').append(b)}select(list.includes(current)?current:list[0])}
$('#category').onchange=tiles;
for(const k of ['label','primary','secondary'])$('#'+k).oninput=e=>{settings[k]=e.target.value;update()};
$('#reset').onclick=()=>{settings=cache[current.id]=defaults(current);controls()};
function magnify(n){zoom=Math.max(50,Math.min(200,zoom+n));$('#scale').textContent=zoom+'%';$('#sample').style.setProperty('--zoom',zoom/100)}
$('#minus').onclick=()=>magnify(-25);$('#plus').onclick=()=>magnify(25);
$('#pause').onclick=()=>{paused=!paused;$('#sample').classList.toggle('paused',paused);$('#pause').textContent=paused?'播放':'暂停'};
$('#dots').onclick=()=>$('#dots').setAttribute('aria-pressed',!$('.canvas').classList.toggle('plain'));
function showCode(){$('textarea').value=code();if(!$('dialog').open)$('dialog').showModal()}
function message(s){$('.toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('.toast').textContent='',2000)}
async function copy(){try{await navigator.clipboard.writeText(code());message('已复制当前按钮的成品代码');if($('dialog').open)$('dialog').close()}catch{showCode();$('textarea').select()}}
$('#view').onclick=showCode;$('.close').onclick=()=>$('dialog').close();$('#copy').onclick=copy;$('#dialogCopy').onclick=copy;
current=effects.find(e=>e.id===(legacyTop?'horizonlight':requested));tiles();
