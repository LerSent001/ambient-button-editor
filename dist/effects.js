// Each recipe expands into an independent HTML + CSS snippet.
const effects = (() => {
  // Palette anchors are actual painted stops, shadows or surfaces in each recipe.
  const presets = {
    krakenscatter:['#7458d8',10], prismhome:['#ffcc80',4.98], liquidsend:['#353538',3.34],
    shieldbloom:['#f389ff',3], risingmotes:['#e5d4ff',3.6],
    grainwave:['#ee93cd',5.6], edgetide:['#9b8dff',7.25], spectral:['#ffab62',5], silver:['#353c4b',4], lower:['#ffc986',5],  smokepill:['#1d295c',5],
    dictation:['#be78ff',1.7],
    prism:['#8af4ff',3.8], comet:['#33505c',2.3]
  };
  const list = [];
  // Only paints become controls. Mask values encode coverage, and the smoke
  // atlas encodes opacity. Recolouring either would change the geometry.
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
    if (source.includes("github.com/magicuidesign/")) css = '/* MIT License\n\nCopyright (c) Magic UI\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE. */\n' + css;
    const originalLicense = {
      dictation: 'Copyright (c) 2026 dsh-siri-voice contributors',
    }[id];
    if (originalLicense) css = '/* '+"MIT License\n\nOWNER\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.".replace('OWNER',originalLicense)+' */\n'+css;
    const study=edgeStudies.ids.includes(id);
    const surface=id==='grainwave' ? grainSurface() : id==='edgetide' ? '<i class="eg-well"></i><i class="eg-wave"></i>' : interaction ? interaction.surface : id==='spectral' ? '<i class="sp-aura"></i><i class="sp-aura sp-wide"></i>' : id==='prism' ? '<i class="prism-aura"></i>' : study ? edgeStudies.surface(id) : id==='dictation' ? '<i class="lumen-surface"></i>' : '';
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
    } else if(id==='grainwave'){
      control('depth','光区高度',20,56,47,'%','@ .gw-field {height:VALUE}');
      control('grain','颗粒间距',1.5,3.5,2.25,'px','');
      control('radiance','颗粒辉光',0,100,60,'%','');
    } else if(id==='edgetide'){
      control('depth','光区高度',25,90,62,'%','@ .eg-well::before {height:VALUE}');
    } else if(id==='smokepill'){
      control('density','烟光浓度',20,100,100,'%','@::before {opacity:VALUE}');
    } else if(id==='dictation'){
      control('ring','光环宽度',0.5,4,1.5,'px','@ .lumen-surface {padding:VALUE}');
    } else if(category==='描边光边'){
      control('stroke','光边宽度',1,5,id==='prism'||id==='comet'?2:1,'px','@ {border-width:VALUE}');
    } else if(id==='lower'){
      control('spread','光晕扩散',2,12,5,'px','@::after {filter:blur(VALUE)}');
    } else {
      control('lift','光源高度',-12,12,0,'px','@::before {translate:0 VALUE}');
    }
    list.push({ hasCurve:rules.includes('var(--lumen-curve,'),hover:!!interaction||id==='prism',revealOnHover:!!interaction,inside:id==='grainwave'||!!interaction?.inside,colors,controls, id, name, category, css, html, source, description, primary:color, secondary, speed,
      // The smoke atlas contains 96 poses. Keep at least 15 updates per second.
      maxPeriod:id==='smokepill'?96/15:20 });
  }
  const sean = 'https://x.com/seanaiux/status/2122693663885344982';
  const magic = 'https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/';
  const orbit = `
@property --$-phase { syntax:"<angle>"; inherits:true; initial-value:12deg }
.$ { --arc:conic-gradient(from var(--$-phase),#24222e 0deg 38deg,var(--glow) 56deg,#fbffff 65deg,#fffef1 81deg,#f8e79b 86deg,#ffab62 90deg,#b54e63 94deg,#45323c 102deg,#17161f 118deg 208deg,#6c50ef 229deg,#76cfff 238deg,#defcff 244deg,#fff8e9 252deg,#493239 270deg,#24222e 310deg);border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,var(--arc) border-box;animation:$-orbit var(--speed) var(--lumen-curve,linear) infinite; }
.$ .sp-aura {position:absolute;inset:-1px;border-radius:inherit;filter:blur(1.6px);opacity:.76}
.$ .sp-wide {filter:blur(5.5px);opacity:.43}
.$ .sp-aura::before {content:"";position:absolute;inset:0;border-radius:inherit;padding:1.7px;box-sizing:border-box;background:var(--arc);mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
@keyframes $-orbit {to{--$-phase:372deg}}`;
  add('spectral','Spectral Edge','描边光边','#74cfff',sean,'参照 Sean 的黑底按钮，将冷白、琥珀和彩色折射压在两段窄边上。',orbit);
  // Each grain keeps its identity and its own orbit. The two streams share
  // an envelope, with slight differences in spacing, travel time and lift.
  function grainSurface(){
    let seed=31415;
    const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const dots=[];
    for(const side of [-1,1]){
      for(let i=0;i<80;i++){
        const u=((i%16)+noise())/16*2-1;
        const layer=(Math.floor(i/16)+noise())/5;
        const arch=Math.exp(-2.6*u*u);
        const home=50+side*(30+u*15+noise()*2);
        const middle=50+side*(u*13-2.6+noise()*3);
        const values={
          home:home+'cqw',middle:middle+'cqw',lane:side*u*8,
          rest:-(3+arch*layer*48+noise()*7)+'cqh',
          crest:-(5+arch*layer*82+noise()*7)+'cqh',
          low:-(3+arch*layer*33+noise()*4)+'cqh',
          bow:-(4+layer*30+15*Math.sin((u+1)*2.4))+'cqh',
          lag:-.065*(1-layer)-.045*noise(),
          drift:side*(.4+2.2*layer)+'cqw',
          diam:(.68+noise()*.83)+'px',ink:(16+58*layer+noise()*19)+'%'
        };
        const style=Object.entries(values).map(([key,value])=>
          '--gw-'+key+':'+String(value).replace(/(\d+\.\d{3})\d+/,'$1')).join(';');
        dots.push('<b class="gw-dot" style="'+style+'"></b>');
      }
    }
    return '<i class="gw-field"><i class="gw-haze gw-left"></i><i class="gw-haze gw-right"></i>'+dots.join('')+'</i>';
  }
  add('grainwave','Grain Wave','内部氛围光','#69ead4','https://x.com/Jakubantalik/status/2123457524070273426','底部两束粒流向中央汇聚，快速抬升、缓慢回落，随后向两侧散开。',`
.$ {overflow:hidden}
.$ .gw-field {position:absolute;inset:auto 0 0;height:47%;container-type:size;pointer-events:none;
 --gain:var(--lumen-radiance,60%);--cool:var(--glow);--warm:#ee93cd;
 --ease:var(--lumen-curve,cubic-bezier(.42,0,.45,1))}
.$ .gw-dot,.$ .gw-haze {
 position:absolute;left:0;bottom:0;display:block;
 --spacing:calc(var(--gw-lane,0) * (var(--lumen-grain,2.25px) - 2.25px));
 --outer:calc(var(--gw-home) + var(--spacing));--inner:calc(var(--gw-middle) + var(--spacing));
 translate:var(--outer) 0;transform:translateY(var(--gw-rest));
 animation:$-collect var(--speed) var(--ease) calc(var(--gw-lag,0) * var(--speed)) infinite,
           $-lift var(--speed) var(--ease) calc(var(--gw-lag,0) * var(--speed)) infinite}
.$ .gw-dot {
 --tone:color-mix(in oklch,var(--cool) var(--gw-ink),var(--warm));
 width:var(--gw-diam);height:var(--gw-diam);border-radius:50%;
 background-color:color-mix(in srgb,var(--tone) 78%,white);
 box-shadow:0 0 1px var(--tone),0 0 3px color-mix(in srgb,var(--tone) var(--gain),transparent),
 0 0 6px color-mix(in srgb,var(--tone) calc(var(--gain) * .55),transparent)}
.$ .gw-dot:nth-child(n+83){--tone:color-mix(in oklch,var(--warm) var(--gw-ink),var(--cool))}
.$ .gw-haze {width:40cqw;height:90cqh;margin-left:-20cqw;margin-bottom:-35cqh;
 --gw-home:20cqw;--gw-middle:48cqw;--gw-drift:1cqw;--gw-rest:-3cqh;--gw-bow:-7cqh;--gw-low:-6cqh;--gw-crest:-17cqh;
 background:radial-gradient(ellipse closest-side,var(--cool),transparent);
 opacity:calc(var(--gain) * .64);filter:blur(2px)}
.$ .gw-right {--gw-home:80cqw;--gw-middle:52cqw;--gw-drift:-1cqw;
 background:radial-gradient(ellipse closest-side,var(--warm),transparent)}
@keyframes $-collect {
 0%,100% {translate:var(--outer) 0}
 43% {translate:var(--inner) 0}
 59% {translate:calc(var(--inner) + var(--gw-drift)) 0}
}
@keyframes $-lift {
 0%,100% {transform:translateY(var(--gw-rest))}
 23%,78% {transform:translateY(var(--gw-bow))}
 41% {transform:translateY(var(--gw-low))}
 47% {transform:translateY(var(--gw-crest))}
 62% {transform:translateY(var(--gw-low))}
}
`);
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
.$::before {position:absolute;content:"";inset:0;background:var(--glow);mask-image:url(${smokeMask});mask-size:9600% 100%;mask-repeat:no-repeat;animation:$-curl var(--speed) steps(96,end) infinite}
@keyframes $-curl{from{mask-position:0% 0}to{mask-position:101.05263158% 0}}`);
  add('silver','Silver Trace','描边光边','#eef4ff',magic+'shimmer-button.tsx','暗银轮廓上只有一小束白光绕行，内侧保留玻璃反光。',`
@property --$-phase {syntax:"<angle>";inherits:false;initial-value:66deg}
.$ {border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,conic-gradient(from var(--$-phase),#353c4b 0 78%,var(--glow) 94%,#353c4b 99%) border-box;box-shadow:inset 0 -4px 7px #ffffff0d;animation:$-spin var(--speed) var(--lumen-curve,linear) infinite}
@keyframes $-spin{to{--$-phase:426deg}}`);
  add('lower','Prismatic Footlight','混合光效','#85cfff',magic+'rainbow-button.tsx','复用三层背景与下沿投光，让移动色带只从底边透出。',`
.$ {--strip:linear-gradient(90deg,var(--glow),#9385ff,#ffc986,#ffc1cb,var(--glow));border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,linear-gradient(#38383d 5%,#202126 55%,transparent) border-box,var(--strip) border-box;background-size:100% 100%,100% 100%,200% 100%;animation:$-flow var(--speed) var(--lumen-curve,linear) infinite}
.$::after{content:"";position:absolute;top:calc(100% - 1.5px);left:calc(var(--lumen-radius) * .35);right:calc(var(--lumen-radius) * .35);height:3px;border-radius:50% / 35%;background:var(--strip);background-size:200% 100%;filter:blur(5px);animation:$-foot var(--speed) var(--lumen-curve,linear) infinite}
@keyframes $-flow{to{background-position:0 0,0 0,200% 0}}@keyframes $-foot{to{background-position:200% 0}}`);
  add('prism', 'Prism Orbit', '描边光边', '#ff93da', 'https://x.com/jh3yy/status/1767746216203333857', '多色光点沿封闭边缘旋转，中央保留暗色以衬托光边。', `
@property --$-angle { syntax:"<angle>"; initial-value:0deg; inherits:true; }
.$ { --orbit-colors:conic-gradient(from var(--$-angle),#7b7cff,#8af4ff,#e4ffac,#ffba76,var(--glow),#7b7cff); border:2px solid transparent; background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,var(--orbit-colors) border-box; box-shadow:-4px 0 14px #7066ff4a,4px 0 14px #ff639a35; animation:$-orbit var(--speed) var(--lumen-curve,linear) infinite; }
.$ .prism-aura {position:absolute;inset:-2px;border-radius:inherit;filter:blur(3px);opacity:0;transition:opacity .28s ease-out}
.$ .prism-aura::before {content:"";position:absolute;inset:0;border-radius:inherit;padding:2px;background:var(--orbit-colors);mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
@media(hover:hover){BUTTON:hover .prism-aura {opacity:.82}}
@media(hover:none){BUTTON:is(:focus,:hover) .prism-aura {opacity:.82}}
BUTTON:is(:active,:focus-visible,[data-hover-preview]) .prism-aura {opacity:.82}
@keyframes $-orbit { to { --$-angle:360deg; } }`);
  add('dictation','Transcription Glow','混合光效','#6096ff',
    'https://github.com/saul-dsh/dsh-siri-voice/blob/e1b5bc1aaef3c43f8d02a7220caac6356c760419/client.js',
    '来自 DeepSeek Harness 语音输入插件的转写状态。底部内光每 1.7 秒呼吸一次，细蓝紫弧以独立的 4.4 秒周期绕行。',`
.$ {overflow:hidden;border:0;box-shadow:inset 0 0 12px color-mix(in srgb,var(--glow) 12%,transparent);background:radial-gradient(140% 120% at 50% 100%,color-mix(in srgb,var(--glow) 10%,transparent),transparent 68%),var(--lumen-base);animation:$-breath var(--speed) ease-in-out infinite}
.$ .lumen-surface {box-sizing:border-box;position:absolute;inset:0;border-radius:inherit;padding:1.5px;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;pointer-events:none}
.$ .lumen-surface::before {content:"";position:absolute;inset:-150%;background:conic-gradient(from 0deg,transparent 0 55%,color-mix(in srgb,var(--glow) 95%,transparent) 70%,#be78fff2 82%,transparent 96%);animation:$-spin calc(var(--speed) * 44 / 17) var(--lumen-curve,linear) infinite}
@keyframes $-spin {to{transform:rotate(360deg)}}
@keyframes $-breath {0%,100%{box-shadow:inset 0 0 12px color-mix(in srgb,var(--glow) 12%,transparent)}50%{box-shadow:inset 0 0 30px color-mix(in srgb,var(--glow) 34%,transparent)}}`);
  add('comet','Comet Rail','描边光边','#78eeff','https://codefronts.com/components/css-glowing-border-buttons/pure-css-animated-border-trace-button/','青白彗尾依次掠过四条边，尾端渐隐。',`
@property --$-angle { syntax:"<angle>"; initial-value:35deg; inherits:false; }
.$ { border:2px solid transparent; background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,conic-gradient(from var(--$-angle),#33505c 62%,var(--glow) 89%,white 92%,#33505c 94%) border-box; animation:$-track 2.3s var(--lumen-curve,linear) infinite; }
@keyframes $-track { to { --$-angle:395deg; } }`);
  return list;
})();
