// Each recipe expands into an independent HTML + CSS snippet.
const effects = (() => {
  // Palette anchors are actual painted stops, shadows or surfaces in each recipe.
  const presets = {
    krakenscatter:['#7458d8',10], prismhome:['#ffcc80',4.98], liquidsend:['#353538',3.34],
    shieldbloom:['#f389ff',5.2], risingmotes:['#e5d4ff',3.6],
    glasslens:['#accaf5',7], grainwave:['#3cbeff',9], edgetide:['#9b8dff',7.25], spectral:['#ffab62',5], silver:['#353c4b',4], lower:['#ffc986',5],  smokepill:['#1d295c',5],
    prism:['#8af4ff',3.8], comet:['#33505c',2.3]
  };
  const list = [];
  // Only paints become controls. Mask values encode coverage.
  const paintNames={
    'fff9fa':'亮核','ffffff':'白色反光','fff3f7':'边缘高光','fff6f7':'上沿亮斑',
    '284cbc':'深层散射','747785':'玻璃边缘','d8e0ff':'玻璃内光','8aa8ff':'烟光外晕',
    '9385ff':'紫色光带','ffc1cb':'粉色光带','38383d':'上段轮廓','202126':'下段轮廓',
    '7b7cff':'蓝紫光带','e4ffac':'黄绿光带','ffba76':'橙色光带','7066ff':'左侧光晕','ff639a':'右侧光晕',
    '24222e':'暗面','fbffff':'冷白亮核','fffef1':'暖白亮核','f8e79b':'金色折射','b54e63':'红色折射',
    '45323c':'暖暗面','17161f':'冷暗面','6c50ef':'紫色折射','76cfff':'蓝色折射','defcff':'冰蓝亮部',
    'fff8e9':'暖白亮部','493239':'反射暗部'
  };
  function exposePaints(rules,colors){
    const tokens=/url\([^)]*\)|(?:-webkit-)?mask(?:-image)?\s*:[^;}]*|#[a-f\d]{3,8}\b|\bwhite\b/gi;
    return rules.replace(tokens,token=>{
      if(token[0]!=='#' && token!=='white')return token;
      let hex=token==='white'?'ffffff':token.slice(1).toLowerCase();
      if(hex.length<5)hex=[...hex].map(c=>c+c).join('');
      const rgb=hex.slice(0,6), key='paint-'+rgb;
      if(!colors.some(c=>c.key===key))colors.push({key,initial:'#'+rgb,title:paintNames[rgb]||'反光色'});
      const variable='var(--lumen-'+key+',#'+rgb+')';
      return hex.length===6 ? variable : 'color-mix(in srgb,'+variable+' '+(parseInt(hex.slice(6),16)*100/255).toFixed(4)+'%,transparent)';
    });
  }
  function add(id, name, category, color, source, description, rules, interaction) {
    const cls = 'lumen-' + id;
    const [secondary, speed] = interaction ? [interaction.secondary,interaction.speed] : presets[id];
    // Keep the alpha of translucent palette anchors when colors are edited.
    const palette = new RegExp(secondary + '([a-f0-9]{2})?', 'gi');
    rules = rules.replace(palette, (_, alpha) => alpha
      ? `color-mix(in srgb,var(--lumen-secondary) ${Math.round(parseInt(alpha,16) / 255 * 100)}%,transparent)`
      : 'var(--lumen-secondary)');
    rules = rules.replaceAll(` ${speed}s `, ' var(--lumen-speed) ');
    const colors=edgeStudies.samples(id);
    rules=exposePaints(rules,colors);
    // Accent stops follow the corresponding theme until individually overridden.
    const themeStops={
      grainwave:[['grain-violet','grain-amber'],['grain-teal','grain-green','grain-indigo']],
      lower:[['paint-9385ff'],['paint-ffc1cb']],
      prism:[['paint-ffba76','paint-ff639a'],['paint-7b7cff','paint-e4ffac','paint-7066ff']],
      spectral:[['paint-76cfff','paint-6c50ef'],['paint-f8e79b','paint-b54e63']]
    };
    if(id==='grainwave'){
      for(const [key,initial,title] of [
        ['grain-teal','#28c8be','左端色'],['grain-green','#3cdc82','左翼色'],
        ['grain-indigo','#5a64ff','左中过渡色'],['grain-violet','#af46ff','中央过渡色'],
        ['grain-amber','#ff9628','右端色']
      ])colors.push({key,initial,title});
    }
    for(const [index,keys] of (themeStops[id]||[]).entries()){
      for(const entry of colors)if(keys.includes(entry.key))entry.theme=index===0?'primary':'secondary';
    }
    if(id==='liquidsend')colors.push({key:'paint-ffffff',initial:'#ffffff',title:'白色反光'});
    const baseRim=!/\.\$\s*\{[^}]*box-shadow\s*:/.test(rules);
    if(baseRim)colors.push({key:'outline',initial:'#ffffff',title:'基础边线'});
    colors.push({key:'halo',initial:color,title:'外晕色',follow:'primary'});
    let css = `
.$ {
  --lumen-primary: ${color};
  --lumen-secondary: ${secondary};
  --lumen-speed: ${speed}s;
  --lumen-radius: 14px;
  --lumen-base: #101116;
  --glow: var(--lumen-primary);
  --speed: var(--lumen-speed);
  all:unset; text-transform:none; text-align:center; white-space:normal; appearance: none; position: relative; isolation: isolate;
  box-sizing: border-box; display: inline-flex; align-items: center;
  justify-content:center; width:164px; max-width:100%; height:48px;
  padding:0 12px; border:0; border-radius:var(--lumen-radius);
  background:var(--lumen-base); color:var(--lumen-text,#f5f5f8); font:600 15px/1.25 system-ui,sans-serif;
  letter-spacing:0;cursor:pointer;
}
.$ .lumen-light {box-sizing:border-box;position:absolute;inset:0;display:block;border-radius:inherit;pointer-events:none;isolation:isolate;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--lumen-outline,#ffffff) 12.55%,transparent)}
.$ .lumen-light::before,.$ .lumen-light::after {box-sizing:border-box;pointer-events:none}
.$ .lumen-label {position:relative;z-index:2;min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:inherit;color:inherit;text-transform:none}
.$:focus-visible {outline:2px solid var(--lumen-focus,#ffffff);outline-offset:4px}
${rules.trim().replaceAll('.$', '.$ .lumen-light').replaceAll('BUTTON', '.$')}
${interaction?.inside ? '.$:focus-visible{outline-offset:-3px}' : interaction ? '.$ .hs-reveal{filter:drop-shadow(0 0 var(--lumen-extra-glow,0px) color-mix(in srgb,var(--lumen-halo,var(--glow)) 60%,transparent))}' : ''}
${interaction ? '.$ {--lit:0;--running:paused;touch-action:manipulation}\n@media(hover:hover){.$:hover{--lit:1;--running:running}}\n@media(hover:none){.$:is(:focus,:hover){--lit:1;--running:running}}\n.$:is(:active,:focus-visible,[data-hover-preview]){--lit:1;--running:running}' : ''}
@media (prefers-reduced-motion: reduce) {
  .$:not([data-motion-preview]), .$:not([data-motion-preview]) *, .$:not([data-motion-preview]) *::after, .$:not([data-motion-preview]) *::before { animation: none !important; transition: none !important; }
}`.trim().replaceAll('$', cls);
    if (source.includes("github.com/magicuidesign/") || id==="deployglints") css = '/* MIT License\n\nCopyright (c) Magic UI\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE. */\n' + css;
    if(id==='shieldbloom')css="/* The MIT License\n\nCopyright (c) 2010-2012 Tween.js authors.\n\nEasing equations Copyright (c) 2001 Robert Penner http://robertpenner.com/easing/\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in\nall copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\nTHE SOFTWARE. */\n"+css;
    const study=edgeStudies.ids.includes(id);
    const surface=id==='smokepill' ? '<lumen-smoke-field></lumen-smoke-field>' : id==='glasslens' ? '<lumen-glass-lens></lumen-glass-lens>' : id==='grainwave' ? '<lumen-voice-pixels></lumen-voice-pixels>' : id==='edgetide' ? '<i class="eg-well"></i><i class="eg-wave"></i>' : interaction ? interaction.surface : id==='spectral' ? '<i class="sp-aura"></i><i class="sp-aura sp-wide"></i>' : id==='lower' ? '<i class="foot-halo"></i>' : id==='prism' ? '<i class="prism-aura"></i>' : study ? edgeStudies.surface(id) : '';
    const html=`<button type="button" class="${cls}"><i class="lumen-light" aria-hidden="true">${surface}</i><span class="lumen-label">Generate</span></button>`;
    const controls=[];
    function control(key,title,min,max,initial,unit,rule) {
      controls.push({key,title,min,max,initial,unit});
      css += '\n' + rule.replaceAll('@', '.'+cls+' .lumen-light').replaceAll('VALUE', 'var(--lumen-'+key+', '+initial+unit+')');
    }
    if(interaction){
      for(const field of interaction.controls)control(...field);
    } else if(study){
      control('direction',edgeStudies.ring(id)?'反光角度':'光源方向',0,360,0,'deg','');
      if(edgeStudies.ring(id)){
        control('rim','反光环宽度',.5,4,id==='prismhome'?2.5:3,'px','@ .ls-optics {padding:VALUE}');
      }else{
        const depth=id==='krakenscatter'?84:id==='risingmotes'?64:65;
        control('depth',id==='risingmotes'?'粒子上升高度':'光区高度',18,id==='krakenscatter'?100:78,depth,'%',id==='shieldbloom'?'':'@ .ls-axis {height:VALUE}');
        if(id==='krakenscatter'){
          control('haze','散射光强度',10,100,100,'%','@ .ls-kraken-volume {opacity:VALUE}');
          control('bokeh','前景散景亮度',10,100,100,'%','@ .ls-bokeh {opacity:VALUE}');
        }
        if(id==='risingmotes')control('count','粒子数量',6,44,28,'','');
      }
    } else if(id==='glasslens'){
      control('refraction','折射强度',0,350,190,'','');
      control('dispersion','色散',0,12,4,'','');
    } else if(id==='grainwave'){
      control('grain','颗粒尺寸',.5,2,1,'','');
      control('radiance','颗粒辉光',0,100,60,'%','');
    } else if(id==='edgetide'){
      control('depth','光区高度',25,90,62,'%','@ .eg-well::before {height:VALUE}');
    } else if(id==='smokepill'){
      control('density','烟光浓度',20,100,100,'%','@ lumen-smoke-field {opacity:VALUE}');
    } else if(category==='描边光边'){
      control('stroke','光边宽度',1,5,id==='prism'||id==='comet'?2:1,'px','@ {border-width:VALUE}');
    } else if(id==='lower'){
      control('spread','光晕扩散',2,12,5,'px','@ .foot-halo {filter:blur(VALUE)}');
    } else {
      control('lift','光源高度',-12,12,0,'px','@::before {translate:0 VALUE}');
    }
    list.push({ hasCurve:rules.includes('var(--lumen-curve,'),hover:!!interaction||id==='prism',revealOnHover:!!interaction,inside:id==='grainwave'||!!interaction?.inside,colors,controls, id, name, category, css, html, source, description, primary:color, secondary, speed,
      maxPeriod:20 });
  }
  const sean = 'https://x.com/seanaiux/status/2122693663885344982';
  const magic = 'https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/';
  const orbit = `
@property --$-phase { syntax:"<angle>"; inherits:true; initial-value:12deg }
.$ { --arc:conic-gradient(from var(--$-phase),#24222e 0deg 38deg,var(--glow) 56deg,#fbffff 65deg,#fffef1 81deg,#f8e79b 86deg,#ffab62 90deg,#b54e63 94deg,#45323c 102deg,#17161f 118deg 208deg,#6c50ef 229deg,#76cfff 238deg,#defcff 244deg,#fff8e9 252deg,#493239 270deg,#24222e 310deg);border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,var(--arc) border-box;animation:$-orbit var(--speed) var(--lumen-curve,linear) infinite; }
.$ .sp-aura {position:absolute;inset:calc(-1 * var(--lumen-stroke,1px));border-radius:inherit;filter:blur(1.6px);opacity:.76}
.$ .sp-wide {filter:blur(5.5px);opacity:.43}
.$ .sp-aura::before {content:"";position:absolute;inset:0;border-radius:inherit;padding:1.7px;box-sizing:border-box;background:var(--arc);mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
@keyframes $-orbit {to{--$-phase:372deg}}`;
  add('spectral','Spectral Edge','描边光边','#74cfff',sean,'参照 Sean 的黑底按钮，将冷白、琥珀和彩色折射压在两段窄边上。',orbit);
  add('glasslens','Glass Lens','混合光效','#f4ece6','https://x.com/imbabybrooklyn/status/2129279745951207654','Glassen 玻璃光学着色器。圆角玻璃折射局部流动的反光。',`
@property --$-phase {syntax:"<number>";inherits:false;initial-value:0}
.$ {overflow:hidden;box-shadow:none}
.$ lumen-glass-lens {position:absolute;inset:0;border-radius:inherit;display:block;overflow:hidden;
 animation:$-reflect var(--speed) var(--lumen-curve,linear) infinite;
 --phase:calc(var(--$-phase) * 1turn);
 --rim:calc(3% + var(--lumen-refraction,190) * .014%);
 --fringe:calc(1% + var(--lumen-dispersion,4) * .13%);
 background:
 radial-gradient(ellipse 32% 17% at calc(22% + 8% * sin(var(--phase))) calc(24% + 2% * cos(var(--phase))),color-mix(in srgb,var(--glow) 28%,transparent),transparent),
 radial-gradient(ellipse 29% calc(13% + var(--rim)) at calc(77% + 7% * cos(var(--phase))) calc(76% + 2% * sin(var(--phase))),color-mix(in srgb,var(--lumen-secondary) 35%,transparent),transparent),
 linear-gradient(calc(135deg + 24deg * sin(var(--phase))),color-mix(in srgb,var(--glow) 32%,transparent),color-mix(in srgb,var(--glow) 4%,transparent) 42% 58%,color-mix(in srgb,var(--lumen-secondary) 26%,transparent) calc(89% + var(--fringe)),transparent);
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--glow) 46%,transparent),inset 0 -1px calc(2px + var(--lumen-refraction,190) * .018px) color-mix(in srgb,var(--lumen-secondary) 40%,transparent)}
.$ lumen-glass-lens::before {content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset calc(var(--lumen-dispersion,4) * .16px) 1px 1px var(--glow)}
.$ canvas {position:absolute;inset:0;width:100%;height:100%;display:block}
.$ canvas[hidden]{display:none}
@keyframes $-reflect {to{--$-phase:1}}`);
  add('grainwave','Grain Wave','内部氛围光','#ff4678','https://libraries.dev/voice','基于 Voice Glow 的有序抖动颗粒与双层辉光，随演示语音起伏。',`
@property --$-phase {syntax:"<number>";inherits:false;initial-value:0}
.$ {overflow:hidden}
.$ lumen-voice-pixels {display:block;position:absolute;inset:0;pointer-events:none;
 animation:$-voice var(--speed) linear infinite}
.$ canvas {display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.$ canvas:first-child {filter:blur(3.6px) saturate(1.25);opacity:var(--lumen-radiance,60%)}
@keyframes $-voice {to{--$-phase:1}}`);
  // The source rises from the lower lip, travels up both sides, then settles
  // into a two-tone rim. The loop replaces the gesture and its release.
  add('edgetide','Edge Tide','混合光效','#79e4ff','https://x.com/insporadesign/status/2125833315521380646','依据 sucodeee 的 SwiftUI Edge Glow，将底部聚光、双侧上行和全缘余辉编排成自动循环。',`
.$ {
  --cool:#9b8dff;
  --ice:color-mix(in srgb,var(--glow) 38%,white);
  --lilac:color-mix(in srgb,var(--cool) 45%,white);
  --cycle:var(--speed) var(--lumen-curve,ease-in-out) infinite;
  box-shadow:0 1px 3px color-mix(in srgb,var(--glow) 18%,transparent);
  animation:$-spill var(--cycle);
}
.$::before,.$::after,.$ .eg-well,.$ .eg-wave {
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
}
.$::before,.$::after {
  box-shadow:inset 0 0 0 .75px var(--edge),inset 0 0 3px var(--edge),
    inset 0 0 9px color-mix(in srgb,var(--edge) 52%,transparent),
    0 0 3px color-mix(in srgb,var(--edge) 30%,transparent);
}
.$::before {
  --edge:var(--glow);mask-image:linear-gradient(to top,black 8%,transparent 95%);
  animation:$-lower var(--cycle);
}
.$::after {
  --edge:var(--cool);mask-image:linear-gradient(to bottom,black 5%,transparent 88%);
  animation:$-upper var(--cycle);
}
.$ .eg-well {overflow:hidden}
.$ .eg-well::before {
  content:"";position:absolute;inset:auto -4% 0;height:62%;transform-origin:center bottom;
  background:
    radial-gradient(ellipse 35% 26% at 54% 104%,var(--ice) 8%,var(--glow) 36%,transparent 100%),
    radial-gradient(ellipse 29% 100% at 62% 107%,var(--glow),transparent 100%),
    radial-gradient(ellipse 32% 112% at 36% 114%,var(--cool),transparent 97%),
    radial-gradient(ellipse 72% 40% at 50% 112%,var(--ice),transparent 98%);
  animation:$-gather var(--cycle);
}
.$ .eg-wave {
  box-shadow:inset 2px 0 2px -1px var(--lilac),inset -2px 0 2px -1px var(--ice),
    inset 5px 0 7px -3px var(--cool),inset -5px 0 7px -3px var(--glow);
  mask-image:linear-gradient(to bottom,transparent 31%,black 50%,transparent 69%);
  mask-size:100% 210%;mask-repeat:no-repeat;animation:$-rise var(--cycle);
}
@keyframes $-gather {
  0%,100% {opacity:.8;transform:scale(.95,.5)}
  15% {opacity:.83;transform:scale(1,.63)}
  29%,31% {opacity:1;transform:scale(1.04,1)}
  38%,88% {opacity:0;transform:scale(1.07,.84)}
}
@keyframes $-rise {
  0%,27% {mask-position:50% 0%;opacity:0}
  31% {mask-position:50% 9%;opacity:.9}
  39% {mask-position:50% 88%;opacity:.92}
  45%,100% {mask-position:50% 100%;opacity:0}
}
@keyframes $-spill {
  0%,100% {box-shadow:0 1px 3px color-mix(in srgb,var(--glow) 18%,transparent)}
  30% {box-shadow:0 2px 5px color-mix(in srgb,var(--glow) 38%,transparent)}
  40% {box-shadow:0 0 2px color-mix(in srgb,var(--cool) 14%,transparent)}
  65%,83% {box-shadow:0 -1px 4px color-mix(in srgb,var(--cool) 30%,transparent),0 1px 3px color-mix(in srgb,var(--glow) 24%,transparent)}
}
@keyframes $-lower {0%,100%{opacity:.34} 30%{opacity:.91} 39%{opacity:.25} 63%,82%{opacity:.78}}
@keyframes $-upper {0%,27%,100%{opacity:0} 42%{opacity:.28} 65%,83%{opacity:.87}}
`);
  for(const h of hoverStudies)add(h.id,h.name,h.category,h.primary,h.source,h.description,h.css,h);
  const studies = [
    ['krakenscatter','Kraken Scatter','Sparkle','#bea8ff','https://x.com/alyx_so/status/2127832748203126931','蓝紫雾光中，远处细亮的粒群随速度变化聚散，近处失焦的气泡在前景掠过。'],
    ['prismhome','Prismatic Refraction','描边光边','#79ddff','https://x.com/tojawuzik/status/2030958608112902316','白金亮斑带着青、黄和暖红色散，沿圆角边缘顺时针流动。'],
    ['liquidsend','Liquid Metal','描边光边','#ecebf7','https://x.com/BrettFromDJ/status/2002114751078543846','银白反射、暗带与细小的色散沿按钮外缘顺时针流动。'],
    ['shieldbloom','Shield Bloom','内部氛围光','#6841ff','https://x.com/alex_barashkov/status/1720489133401895106','紫罗兰柔光托住粉白亮核，沿边缘扩散、汇聚。复刻 Pixel Point 卡片底部的发光层。'],
    ['risingmotes','Rising Motes','Sparkle','#8fe3f4','https://bewelge.github.io/CSS-Button-Particles/','细小光点从底边错峰升起，在到达文字前逐渐消散。可转动发射方向，调整数量与飞行高度。']
  ];
  for(const [id,...recipe] of studies)add(id,...recipe,edgeStudies.css(id));
  add('smokepill','Smoke Pill','内部氛围光','#e3d8c9','https://metalforge.xyz/smokepill','观察 MetalForge 的公开 Smoke Pill 动画重建。暖灰烟丝在玻璃胶囊内翻卷，蓝色底光留在下半部。',`
.$ {overflow:hidden;border:1px solid #747785;background:radial-gradient(ellipse 80% 60% at 50% 115%,#1d295c,transparent);box-shadow:inset 0 1px 2px #ffffff45,inset 1px -1px 3px #d8e0ff3d,0 0 17px #8aa8ff29}
@property --$-phase {syntax:"<number>";inherits:false;initial-value:0}
.$ lumen-smoke-field {position:absolute;display:block;inset:0;animation:$-curl var(--speed) linear infinite}
.$ canvas {position:absolute;inset:0;width:100%;height:100%;display:block}
@keyframes $-curl {to{--$-phase:1}}`);
  add('silver','Silver Trace','描边光边','#eef4ff',magic+'shimmer-button.tsx','暗银轮廓上只有一小束白光绕行，内侧保留玻璃反光。',`
@property --$-phase {syntax:"<angle>";inherits:false;initial-value:66deg}
.$ {border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,conic-gradient(from var(--$-phase),#353c4b 0 78%,var(--glow) 94%,#353c4b 99%) border-box;box-shadow:inset 0 -4px 7px #ffffff0d;animation:$-spin var(--speed) var(--lumen-curve,linear) infinite}
@keyframes $-spin{to{--$-phase:426deg}}`);
  add('lower','Prismatic Footlight','混合光效','#85cfff',magic+'rainbow-button.tsx','复用三层背景与下沿投光，让移动色带只从底边透出。',`
.$ {--strip:linear-gradient(90deg,var(--glow),#9385ff,#ffc986,#ffc1cb,var(--glow));border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,linear-gradient(#38383d 5%,#202126 55%,transparent) border-box,var(--strip) border-box;background-size:100% 100%,100% 100%,200% 100%;animation:$-flow var(--speed) var(--lumen-curve,linear) infinite}
.$ .foot-halo {position:absolute;inset:-1px;border-radius:inherit;filter:blur(5px)}
.$ .foot-halo::before {content:"";position:absolute;inset:0;border-radius:inherit;box-sizing:border-box;padding:2px;
 background:var(--strip);background-size:200% 100%;animation:$-foot var(--speed) var(--lumen-curve,linear) infinite;
 mask:linear-gradient(to bottom,transparent 53%,#000 96%),linear-gradient(#000 0 0),linear-gradient(#000 0 0) content-box;
 mask-composite:intersect,exclude}
@keyframes $-flow{to{background-position:0 0,0 0,200% 0}}@keyframes $-foot{to{background-position:200% 0}}`);
  add('prism', 'Prism Orbit', '描边光边', '#ff93da', 'https://x.com/jh3yy/status/1767746216203333857', '多色光点沿封闭边缘旋转，中央保留暗色以衬托光边。', `
@property --$-angle { syntax:"<angle>"; initial-value:0deg; inherits:true; }
.$ { --orbit-colors:conic-gradient(from var(--$-angle),#7b7cff,#8af4ff,#e4ffac,#ffba76,var(--glow),#7b7cff); border:2px solid transparent; background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,var(--orbit-colors) border-box; box-shadow:-4px 0 14px #7066ff4a,4px 0 14px #ff639a35; animation:$-orbit var(--speed) var(--lumen-curve,linear) infinite; }
.$ .prism-aura {position:absolute;inset:calc(-1 * var(--lumen-stroke,2px));border-radius:inherit;filter:blur(3px);opacity:0;transition:opacity .28s ease-out}
.$ .prism-aura::before {content:"";position:absolute;inset:0;border-radius:inherit;padding:var(--lumen-stroke,2px);background:var(--orbit-colors);mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
@media(hover:hover){BUTTON:hover .prism-aura {opacity:.82}}
@media(hover:none){BUTTON:is(:focus,:hover) .prism-aura {opacity:.82}}
BUTTON:is(:active,:focus-visible,[data-hover-preview]) .prism-aura {opacity:.82}
@keyframes $-orbit { to { --$-angle:360deg; } }`);
  add('comet','Comet Rail','描边光边','#78eeff','https://codefronts.com/components/css-glowing-border-buttons/pure-css-animated-border-trace-button/','青白彗尾依次掠过四条边，尾端渐隐。',`
@property --$-angle { syntax:"<angle>"; initial-value:35deg; inherits:false; }
.$ { border:2px solid transparent; background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,conic-gradient(from var(--$-angle),#33505c 62%,var(--glow) 89%,white 92%,#33505c 94%) border-box; animation:$-track 2.3s var(--lumen-curve,linear) infinite; }
@keyframes $-track { to { --$-angle:395deg; } }`);
  return list;
})();
