// Shared by the editor and the offline recipe renderer.
const fields=[
 ['speed','动画周期',.5,20,.01,'s'],
 ['radius','圆角',0,24,1,'px'],
 ['glow','外部光晕',0,24,1,'px'],
 ['size','文字大小',12,28,1,'px']
];
const curves={
 default:['默认',null],
 fastStart:['先快后慢','cubic-bezier(.2,.5,.58,.9)'],
 slowStart:['先慢后快','cubic-bezier(.42,.1,.8,.5)'],
 fastMiddle:['两边慢中间快','cubic-bezier(.48,.1,.52,.9)'],
 slowMiddle:['两边快中间慢','cubic-bezier(.16,.52,.84,.48)']
};
const faceDefaults={label:'Generate',base:'#101116',text:'#f5f5f8',focus:'#ffffff',radius:14,size:15};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
function defaults(e){
 return {...faceDefaults,curve:'default',colors:{},...Object.fromEntries(e.controls.map(c=>[c.key,c.initial])),primary:e.primary,secondary:e.secondary,speed:e.speed,glow:0};
}
function restore(effect,draft){
 const value=defaults(effect);
 if(!draft || typeof draft!=='object')return value;
 if(typeof draft.label==='string')value.label=draft.label.slice(0,60);
 if(effect.hasCurve && Object.hasOwn(curves,draft.curve))value.curve=draft.curve;
 for(const key of ['base','text','focus','primary','secondary']){
  if(typeof draft[key]==='string' && /^#[0-9a-f]{6}$/i.test(draft[key]))value[key]=draft[key];
 }
 for(const [key,,min,max] of fields){
  if(Number.isFinite(draft[key]))value[key]=clamp(draft[key],min,key==='speed'?effect.maxPeriod:max);
 }
 for(const {key,min,max} of effect.controls)if(Number.isFinite(draft[key]))value[key]=clamp(draft[key],min,max);
 for(const {key} of effect.colors)if(typeof draft.colors?.[key]==='string' && /^#[0-9a-f]{6}$/i.test(draft.colors[key]))value.colors[key]=draft.colors[key];
 return value;
}
function outerGlow(e,v){return e.inside || e.revealOnHover || !v.glow ? '' : 'drop-shadow(0 0 '+v.glow+'px '+(v.colors.halo||v.primary)+'99)'}
function paletteColor(effect,values,entry){
 if(values.colors[entry.key])return values.colors[entry.key];
 if(entry.follow)return values[entry.follow];
 const anchor=entry.theme;
 if(!anchor || effect[anchor]===values[anchor])return entry.initial;
 const rgb=hex=>hex.slice(1).match(/../g).map(channel=>parseInt(channel,16));
 const stock=rgb(effect[anchor]),chosen=rgb(values[anchor]),accent=rgb(entry.initial);
 const delta=chosen.map((v,i)=>v-stock[i]);
 const retain=Math.max(0,1-Math.hypot(...delta)/255);
 return '#'+chosen.map((v,i)=>Math.round(clamp(v+retain*(accent[i]-stock[i]),0,255))
  .toString(16).padStart(2,'0')).join('');
}
function buttonStyle(e,values){
 const style={};
 style['--lumen-radius']=values.radius+'px';
 for(const key of ['base','text','focus'])style['--lumen-'+key]=values[key];
 style['font-size']=values.size+'px';
 style['--lumen-primary']=values.primary;
 style['--lumen-secondary']=values.secondary;
 style['--lumen-speed']=values.speed+'s';
 if(e.id==='liquidsend'){
  const channels=hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16));
  const mirror=channels(values.primary),fill=channels(values.secondary);
  const white=channels(values.colors['paint-ffffff']||'#ffffff');
  ['r','g','b'].forEach((key,i)=>{
   style['--lumen-metal-high-'+key]=mirror[i]*.57+white[i]*.43;
   style['--lumen-metal-low-'+key]=fill[i]*.73+[52,58,67][i]*.27;
  });
 }
 const easing=e.hasCurve && curves[values.curve][1];
 if(easing)style['--lumen-curve']=easing;
 else style['--lumen-curve']=null;
 if(e.revealOnHover && !e.inside)style['--lumen-extra-glow']=values.glow+'px';
 for(const entry of e.colors){
  style['--lumen-'+entry.key]=entry.theme?paletteColor(e,values,entry):values.colors[entry.key]||null;
 }
 for(const {key,unit} of e.controls)style['--lumen-'+key]=values[key]+unit;
 return style;
}

const recipeVersion='recipes-v10';
function agentRecipe(effect,settings){
 return {version:recipeVersion,preset:effect.id,settings,
  source:'https://github.com/LerSent001/ambient-button-editor/tree/'+recipeVersion,
  render:'node scripts/render-recipe.mjs button.json > button.html'};
}
function htmlText(value){
 return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function recipeHTML(effect,values){
 const style=Object.entries(buttonStyle(effect,values)).filter(([,v])=>v!==null)
  .map(([key,value])=>key+': '+value+';').join(' ');
 const label=htmlText(values.label);
 const button=effect.html.replace('<button type="button"',()=>'<button type="button" style="'+style+'"')
  .replace('<span class="lumen-label">Generate</span>',()=>'<span class="lumen-label" title="'+label.replaceAll('"','&quot;')+'">'+label+'</span>');
 const glow=outerGlow(effect,values);
 const renderer=effectRenderer(effect.id);
 return '<span style="display: inline-grid;'+(glow?' filter: '+glow+';':'')+'">'+button+'</span>\n\n<style>\n'+effect.css+
  '\n</style>'+(renderer?'\n<script>('+renderer.toString()+')()</script>':'');
}
function renderRecipe(recipe){
 if(recipe?.version!==recipeVersion)throw Error('Unsupported recipe version. Use the release named in the recipe.');
 const effect=effects.find(e=>e.id===recipe.preset);
 if(!effect)throw Error('Unknown preset');
 const input=recipe.settings;
 if(!input || typeof input!=='object' || Array.isArray(input))throw Error('Expected a settings object');
 const values=restore(effect,input);
 for(const key of Object.keys(input)){
  if(key==='colors'){
   if(!input.colors || typeof input.colors!=='object'||Array.isArray(input.colors)||
      Object.keys(input.colors).some(k=>values.colors[k]!==input.colors[k]))throw Error('Invalid colors');
  }else if(!Object.hasOwn(values,key)||values[key]!==input[key])throw Error('Invalid setting: '+key);
 }
 return recipeHTML(effect,values);
}
