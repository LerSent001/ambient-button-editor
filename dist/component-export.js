// Only list combinations exercised by the export tests. New presets get the
// self-contained document until their component targets have also been checked.
const verifiedComponentPresets = new Set([
  'spectral','glasslens','grainwave','edgetide','subscribeglow','deployglints',
  'krakenscatter','prismhome','liquidsend','shieldbloom','risingmotes','smokepill',
  'silver','lower','prism','comet'
]);

// Snapshot and motion checks on WKWebView 26.4 and Android System WebView 133.
// The three directional fields drift on both. Android also loses the curved
// segments of the prismatic and metal tracks. Add targets after a render check.
const verifiedMobilePresets = {
  ios: new Set(['spectral','glasslens','grainwave','edgetide','subscribeglow','deployglints',
    'prismhome','liquidsend','smokepill','silver','lower','prism','comet']),
  android: new Set(['spectral','glasslens','grainwave','edgetide','subscribeglow','deployglints',
    'smokepill','silver','lower','prism','comet'])
};

function effectRenderer(id) {
  if(id==='smokepill')return installLumenSmoke;
  if(id==='glasslens')return installLumenGlassLens;
  if(id==='grainwave')return installLumenVoicePixels;
  return null;
}

function exportOptions(id) {
  const options=[['web',effectRenderer(id)?'HTML + CSS + JS':'HTML + CSS']];
  if(verifiedComponentPresets.has(id)){
    options.push(['js','JavaScript'],['element','Web Component'],['react','React (JSX)'],['vue','Vue']);
  }
  if(verifiedMobilePresets.ios.has(id))options.push(['ios','Swift · WebView']);
  if(verifiedMobilePresets.android.has(id))options.push(['android','Java · WebView']);
  options.push(['recipe','Agent JSON']);
  return options;
}

// A JS literal may also be pasted inside an HTML script or a Vue SFC.
function sourceString(value) {
  return JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('>','\\u003e');
}

// Keep exported CSS editable as a multiline template literal.
function cssLiteral(css) {
  return '`'+css.replaceAll('\\','\\\\').replaceAll('`','\\`').replaceAll('${','\\${')+'`';
}

function jsxElement(el,depth=0) {
  const indent='  '.repeat(depth);
  const attrs=[];
  for(const attr of el.attributes){
    if(attr.name==='style'){
      const entries=Array.from(el.style,key=>{
        const name=key.startsWith('--')?key:key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
        return sourceString(name)+': '+sourceString(el.style.getPropertyValue(key).trim());
      });
      attrs.push('style={{'+entries.join(', ')+'}}');
    }else{
      attrs.push((attr.name==='class'?'className':attr.name)+'={'+sourceString(attr.value)+'}');
    }
  }
  if(el.localName==='button')attrs.push('onClick={onClick}');
  const isLabel=el.classList.contains('lumen-label');
  if(isLabel)attrs.push('title={label}');
  const open='<'+el.localName+(attrs.length?' '+attrs.join(' '):'');
  if(isLabel)return indent+open+'>{label}</'+el.localName+'>';
  if(!el.children.length)return indent+open+' />';
  return indent+open+'>\n'+Array.from(el.children,child=>jsxElement(child,depth+1)).join('\n')+'\n'+indent+'</'+el.localName+'>';
}

function componentCode(format,wrap,effect) {
  const label=wrap.querySelector('.lumen-label');
  const initial=sourceString(label.textContent);
  label.removeAttribute('title');label.textContent='';
  const install=effectRenderer(effect.id);
  const renderer=install ? install.toString()+'\n\n' : '';
  const css=effect.css;
  if(format==='react'){
    const hook=install?'  useEffect('+install.name+', []);\n':'';
    return '"use client";\nimport React'+(install?', { useEffect }':'')+' from "react";\n\n'+renderer+
      'const css = '+cssLiteral(css)+';\n\nexport default function LumenButton({ label = '+initial+', onClick } = {}) {\n'+hook+
      '  return (\n    <>\n      <style>{css}</style>\n'+jsxElement(wrap,3)+'\n    </>\n  );\n}';
  }
  if(format==='vue'){
    label.setAttribute('v-bind:title','label');label.textContent='{{ label }}';
    wrap.querySelector('button').setAttribute('v-on:click',"$emit('click', $event)");
    // Native custom elements render without host compiler configuration.
    const template=wrap.outerHTML.replace(/<(lumen-[\w-]+)><\/\1>/g,(_,tag)=>'<component :is="\''+tag+'\'" />');
    return '<script setup>\n'+(install?'import { onMounted } from "vue";\n\n':'')+
      'defineProps({ label: { type: String, default: '+initial+' } });\ndefineEmits(["click"]);\n'+
      (install?'\n'+renderer+'onMounted('+install.name+');\n':'')+
      '</script>\n\n<template>\n  '+template+'\n</template>\n\n<style>\n'+css+'\n</style>';
  }
  if(format!=='js' && format!=='element')throw Error('Unknown component format: '+format);
  const setup=renderer+'const css = '+cssLiteral(css)+';\nconst markup = '+sourceString(wrap.outerHTML)+';\n\n'+
    `function installStyles(root) {
  const target = root.head || root;
  if (target.querySelector('style[data-lumen-recipe="${effect.id}"]')) return;
  const style = document.createElement("style");
  style.dataset.lumenRecipe = "${effect.id}";
  style.textContent = css;
  target.append(style);
}

export function createLumenButton({ label = ${initial}, onClick, root = document } = {}) {
  ${install?install.name+'();\n  ':''}installStyles(document);
  if (root !== document) installStyles(root);
  const template = document.createElement("template");
  template.innerHTML = markup;
  const element = template.content.firstElementChild;
  const text = element.querySelector(".lumen-label");
  text.textContent = text.title = label;
  if (onClick) element.querySelector("button").addEventListener("click", onClick);
  return element;
}`;
  if(format==='js')return setup;
  return setup+`\n\n// Import this module, then use <ambient-${effect.id}></ambient-${effect.id}>.
export function defineLumenButton(tag = "ambient-${effect.id}") {
  if (customElements.get(tag)) return;
  customElements.define(tag, class extends HTMLElement {
    static get observedAttributes() { return ["label"]; }
    connectedCallback() {
      const root = this.getRootNode();
      if (this.button) { installStyles(root); return; }
      this.button = createLumenButton({ label: this.getAttribute("label") ?? ${initial}, root });
      this.append(this.button);
    }
    attributeChangedCallback(name, previous, value) {
      const text = this.button?.querySelector(".lumen-label");
      if (text) text.textContent = text.title = value ?? ${initial};
    }
  });
}
defineLumenButton();`;
}
