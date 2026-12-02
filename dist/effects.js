// Each recipe expands into an independent HTML + CSS snippet.
const effects = (() => {
  const icons = {
    star:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z" fill="currentColor" stroke="none"/>',
    orbit:'<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-36 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    ray:'<path d="m14 2-9 12h6l-1 8 9-13h-7Z" fill="currentColor" stroke="none"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    wave:'<path d="M2 9c3-6 6 6 10 0s7 6 10 0M2 15c3-6 6 6 10 0s7 6 10 0"/>',
    gem:'<path d="m3 8 4-5h10l4 5-9 13Zm0 0h18M7 3l5 18 5-18"/>',
    spark:'<path d="m9 4 1.9 5.1L16 11l-5.1 1.9L9 18l-1.9-5.1L2 11l5.1-1.9ZM18 1l1.1 3L22 5l-2.9 1L18 9l-1-3-3-1 3-1Z" fill="currentColor" stroke="none"/>'
  };
  // Palette anchors are actual painted stops, shadows or surfaces in each recipe.
  const presets = {
    prismhome:['#ffcc80',4.98,30], liquidsend:['#353538',3.34,30], grainshift:['#8bfffc',7.25,15],
    shieldbloom:['#f389ff',3,15], risingmotes:['#e5d4ff',3.6,15],
    spectral:['#ffab62',5,13], horizonlight:['#9780ff',5,16], silver:['#353c4b',4,14], lower:['#ffc986',5,14],  smokepill:['#1d295c',5,32], silk:['#343547',4,14],
    codewiki:['#ffffff',15,28], dictation:['#be78ff',1.7,16],
    capsule:['#665e59',1.8,40], tesla:['#251736',.6,12], swarm:['#1e142e',1.6,12], fireworks:['#150e21',1.3,12],
    prism:['#8af4ff',3.8,28], comet:['#33505c',2.3,13]
  };
  const list = [];
  function add(id, name, category, label, icon, color, source, description, rules) {
    const cls = 'lumen-' + id;
    const [secondary, speed, radius] = presets[id];
    // Keep the alpha of translucent palette anchors when colors are edited.
    const palette = new RegExp(secondary + '([a-f0-9]{2})?', 'gi');
    rules = rules.replace(palette, (_, alpha) => alpha
      ? `color-mix(in srgb,var(--lumen-secondary) ${Math.round(parseInt(alpha,16) / 255 * 100)}%,transparent)`
      : 'var(--lumen-secondary)');
    rules = rules.replaceAll(` ${speed}s `, ' var(--lumen-speed) ');
    let css = `
.$ {
  --lumen-primary: ${color};
  --lumen-secondary: ${secondary};
  --lumen-speed: ${speed}s;
  --lumen-radius: ${radius}px;
  --glow: var(--lumen-primary);
  --speed: var(--lumen-speed);
  all:unset; text-transform:none; text-align:center; white-space:normal; appearance: none; position: relative; isolation: isolate;
  box-sizing: border-box; display: inline-flex; align-items: center;
  justify-content: center; max-width: 100%; overflow-wrap: anywhere; gap: .55em; min-height: 46px;
  padding: .75em 1.4em; border: 1px solid var(--glow);
  border-radius: 13px; background: #16151f; color: #fff;
  font: 600 15px/1.2 system-ui, sans-serif; letter-spacing: .01em;
  cursor: pointer; transition: transform .2s, filter .25s;
}
.$ svg { width: 1.15em; height: 1.15em; flex: none; }
.$ svg, .$ span { position: relative; z-index: 2; }
.$::before, .$::after { box-sizing:border-box; pointer-events:none; }
.$ svg {display:block;}
.$ .lumen-label {font:inherit; color:inherit; text-transform:none;}
.$:is(:hover,:focus-visible) { filter: brightness(1.2);  }
.$:focus-visible { outline: 2px solid white; outline-offset: 5px; }
.$:active { filter: brightness(1.08); }
${rules.trim()}
.$ { border-radius:var(--lumen-radius); }
@media (prefers-reduced-motion: reduce) {
  .$, .$::before, .$::after,  .$ svg, .$ span, .$ i::before { animation: none !important; transition: none !important; }
}`.trim().replaceAll('$', cls);
    if (source.includes("github.com/magicuidesign/")) css = '/* MIT License\n\nCopyright (c) Magic UI\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE. */\n' + css;
    const originalLicense = {
      codewiki: 'Copyright (c) 2025 Chen XI',
      dictation: 'Copyright (c) 2026 dsh-siri-voice contributors',
    }[id];
    if (originalLicense) css = '/* '+"MIT License\n\nOWNER\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.".replace('OWNER',originalLicense)+' */\n'+css;
    const interactive = metalButtons.kinds.includes(id);
    const study=edgeStudies.ids.includes(id);
    const surface = study ? edgeStudies.surface(id) : interactive ? metalButtons.surface(id) : id==='capsule' ? '<i class="mf-dots" aria-hidden="true"></i>' : id==='codewiki' || id==='dictation' ? '<i class="lumen-surface" aria-hidden="true"></i>' : '';
    const html = `<button type="button" class="${cls}">${surface}\n  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[icon]}</svg>\n  <span class="lumen-label">${label}</span>\n</button>`;
    const controls=[];
    function control(key,title,min,max,initial,unit,rule) {
      controls.push({key,title,min,max,initial,unit});
      css += '\n' + rule.replaceAll('@', '.'+cls).replaceAll('VALUE', 'var(--lumen-'+key+', '+initial+unit+')');
    }
    if(study){
      control('direction',edgeStudies.ring(id)?'反光角度':'光源方向',0,360,0,'deg','');
      if(edgeStudies.ring(id)){
        control('rim','反光环宽度',.5,4,id==='prismhome'?2.5:1.5,'px','@ .ls-face {inset:VALUE}');
      }else{
        const depth=id==='risingmotes'?64:id==='shieldbloom'?43:40;
        control('depth',id==='risingmotes'?'粒子上升高度':'光区高度',18,78,depth,'%','@ .ls-axis {height:VALUE}');
        if(id==='risingmotes')control('count','粒子数量',6,44,28,'','');
      }
    } else if(id==='capsule'){
      controls.push({key:'mode',title:'点阵动作',min:0,max:2,initial:0,unit:'',options:['思考 · Thinking','聆听 · Listening','监测 · Monitoring']});
      control('lamp','点阵亮度',35,100,100,'%','@ .mf-dots {opacity:VALUE}');
    } else if(interactive){
      const title={tesla:'电弧跨度',swarm:'萤群半径',fireworks:'烟花半径'}[id];
      control('spread',title,50,165,100,'%','@ .mf-art,@ .mf-remnant {scale:VALUE;transform-origin:0 0}');
    } else if(id==='horizonlight'){
      control('direction','光源方向',0,360,0,'deg','');
      control('lift','光源高度',-12,12,0,'px','@::before {translate:0 VALUE}');
    } else if(id==='smokepill'){
      control('density','烟光浓度',20,100,100,'%','@::before {opacity:VALUE}');
    } else if(id==='codewiki'){
      control('tail','彗尾长度',20,70,43,'%','@::before,@::after {width:VALUE}');
    } else if(id==='dictation'){
      control('ring','光环宽度',0.5,4,1.5,'px','@ .lumen-surface {padding:VALUE}');
    } else if(category==='描边光边'){
      control('stroke','光边宽度',1,5,id==='prism'||id==='comet'?2:1,'px','@ {border-width:VALUE}');
    } else if(id==='lower'){
      control('pool','光带宽度',20,100,60,'%','@::after {width:VALUE}');
    } else if(id==='silk'){
      control('angle','扫光角度',65,155,108,'deg','');
      css=css.replace('108deg','var(--lumen-angle,108deg)');
    } else {
      control('lift','光源高度',-12,12,0,'px','@::before {translate:0 VALUE}');
    }
    list.push({ interactive, controls, id, name, category, label, css, html, source, description, primary:color, secondary, speed, radius });
  }
  const sean = 'https://x.com/seanaiux/status/2122693667572064713';
  const magic = 'https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/';
  const orbit = `
@property --$-phase { syntax:"<angle>"; inherits:true; initial-value:12deg }
.$ { --arc:conic-gradient(from var(--$-phase),#24222e 0deg 38deg,var(--glow) 65deg,#fdffec 79deg,#ffab62 89deg,#45323c 102deg,#17161f 118deg 208deg,#6c50ef 229deg,#76cfff 245deg,#fff1cf 252deg,#493239 270deg,#24222e 310deg);border:1px solid transparent;background:linear-gradient(160deg,#121018,#07060c 70%) padding-box,var(--arc) border-box;animation:$-orbit var(--speed) linear infinite; }
.$::before {content:"";position:absolute;z-index:-1;inset:-4px;border:3px solid transparent;border-radius:inherit;background:linear-gradient(#100e15,#100e15) padding-box,var(--arc) border-box;filter:blur(4px);opacity:.67}
@keyframes $-orbit {to{--$-phase:372deg}}`;
  add('spectral','Spectral Edge','描边光边','Think with AI','spark','#74cfff',sean,'参照 Sean 的黑底按钮，将冷白、琥珀和彩色折射压在两段窄边上。',orbit);
  const studies = [
    ['prismhome','Prism Home','内部氛围光','Home','spark','#79ddff','https://x.com/tojawuzik/status/2030958608112902316','Home 图标上方的白金折射缓缓展开，又退回细小的彩色亮斑。'],
    ['liquidsend','Liquid Send','内部氛围光','Send','ray','#ecebf7','https://x.com/BrettFromDJ/status/2002114751078543846','黑色发送键右端的金属圆钮上，两段宽银光与细小的色散亮点交替游走。'],
    ['grainshift','Grainient Shift','内部氛围光','Explore','orbit','#2365ff','https://x.com/basit_designs/status/2099771881159098710','取自卡片轮播的四种光场。金绿、玫红、钴蓝和紫色依次沿同一侧交接，光区高度可调。'],
    ['shieldbloom','Shield Bloom','内部氛围光','Secure Shield','gem','#6841ff','https://x.com/alex_barashkov/status/1720489133401895106','紫罗兰柔光托住粉白亮核，沿边缘从左向右往返。复刻 Pixel Point 卡片底部的发光层。'],
    ['risingmotes','Rising Motes','Sparkle','Imagine','spark','#8fe3f4','https://bewelge.github.io/CSS-Button-Particles/','细小光点从底边错峰升起，在到达文字前逐渐消散。可转动发射方向，调整数量与飞行高度。']
  ];
  for(const [id,...recipe] of studies)add(id,...recipe,edgeStudies.css(id));
  add('horizonlight','Inner Horizon','内部氛围光','Generate','spark','#7ad9fb',magic+'rainbow-button.tsx','两束色光沿内壁流动。转动光源方向即可在下沿、侧面和上沿之间切换。',`
@property --$-drift {syntax:"<number>";inherits:false;initial-value:0}
.$ {overflow:hidden;background:#101016;border-color:#36343f;box-shadow:inset 0 1px #ffffff10}
.$::before {content:"";position:absolute;inset:0;--a:var(--lumen-direction,0deg);--s:sin(var(--a));--c:cos(var(--a));--p:calc(22% + 9% * var(--$-drift));
 --rx:calc(50% - 28% * abs(var(--s)));--ry:calc(28% + 37% * abs(var(--s)));
 background:radial-gradient(ellipse var(--rx) var(--ry) at calc(50% - 52% * var(--s) - var(--p) * var(--c)) calc(50% + 54% * var(--c) - var(--p) * var(--s)),var(--glow),transparent),radial-gradient(ellipse var(--rx) var(--ry) at calc(50% - 52% * var(--s) + var(--p) * var(--c)) calc(50% + 54% * var(--c) + var(--p) * var(--s)),#9780ff,transparent);filter:blur(2px);animation:$-slide var(--speed) ease-in-out infinite alternate}
@keyframes $-slide{from{--$-drift:-1}to{--$-drift:1}}`);
  add('smokepill','Smoke Pill','内部氛围光','Searching…','spark','#e3d8c9','https://metalforge.xyz/smokepill','观察 MetalForge 的公开 Smoke Pill 动画重建。暖灰烟丝在玻璃胶囊内翻卷，蓝色底光留在下半部。',`
.$ {overflow:hidden;border:1px solid #747785;background:linear-gradient(180deg,#08090d 0%,#0b0e16 40%,#1d295c 100%);box-shadow:inset 0 1px 2px #ffffff45,inset 1px -1px 3px #d8e0ff3d,0 0 17px #8aa8ff29;min-width:10.6em;font-weight:400;color:#e6e7ec}
.$ svg {display:none}
.$::before {position:absolute;content:"";inset:0;background:var(--glow);mask-image:url(${smokeMask});mask-size:9600% 100%;mask-repeat:no-repeat;animation:$-curl var(--speed) steps(96,end) infinite}
@keyframes $-curl{from{mask-position:0% 0}to{mask-position:101.05263158% 0}}`);
  add('capsule','Capsule States','内部氛围光','Thinking','spark','#ffa135','https://metalforge.xyz/capsules','黑色胶囊左侧的琥珀点阵可以切换三种原型动作：游走的光点、随声起伏的光带，以及横向扫描的脉冲。',`
.$ {min-width:9.5em;overflow:hidden;border-color:#171514;background:#030303;color:#665e59;font-weight:500;gap:.65em;box-shadow:0 .25em .9em #0005}
.$ > svg {display:none}
.$ .lumen-label {font-size:1.17em;color:transparent;background:linear-gradient(105deg,#665e59 20%,color-mix(in srgb,var(--glow) 34%,#ccc1b2) 43%,#665e59 65%);background-size:230% 100%;background-clip:text;animation:$-word var(--speed) ease-in-out infinite alternate}
.$ .mf-dots {position:relative;display:block;flex:none;width:1.98em;height:1.98em;--dots:radial-gradient(circle closest-side,#000 66%,transparent 82%) 0 0 / calc(100% / 7) calc(100% / 7);background:radial-gradient(circle closest-side,color-mix(in srgb,var(--glow) 19%,#050301) 67%,transparent 82%) 0 0 / calc(100% / 7) calc(100% / 7)}

.$ .mf-dots::before,.$ .mf-dots::after {content:"";position:absolute;inset:0;background:radial-gradient(circle closest-side,#ffda69 0% 22%,var(--glow) 48%,transparent 100%) no-repeat;background-size:56% 56%;animation:$-wander var(--speed) linear infinite}
.$ .mf-dots::before {mask:var(--dots)}
.$ .mf-dots::after {filter:blur(.1em);opacity:.22}
.$[data-mode="1"] .mf-dots::before,.$[data-mode="1"] .mf-dots::after {background:radial-gradient(ellipse at center,#ffda76 5%,var(--glow) 40%,transparent 75%) center / 132% 100% no-repeat;animation:$-listen var(--speed) ease-in-out infinite}
.$[data-mode="2"] .mf-dots::before,.$[data-mode="2"] .mf-dots::after {background:radial-gradient(ellipse closest-side,#ffdd70,var(--glow) 50%,transparent) no-repeat,radial-gradient(ellipse closest-side,#ffe294,var(--glow) 52%,transparent) no-repeat;background-size:38% 100%,45% 26%;animation:$-scan var(--speed) linear infinite}
@keyframes $-wander {0%,100%{background-position:0 58%}15%{background-position:36% 3%}33%{background-position:99% 19%}55%{background-position:52% 100%}75%{background-position:5% 20%}88%{background-position:72% 73%}}
@keyframes $-listen {0%,46%,100%{transform:scaleY(.26)}16%,72%{transform:scaleY(.95)}31%,87%{transform:scaleY(.5)}}
@keyframes $-scan {0%{background-position:72% 70%,-45% 70%;background-size:30% 8%,45% 26%}47%{background-position:72% 70%,56% 70%;background-size:30% 8%,45% 26%}60%{background-position:72% 50%,75% 70%;background-size:44% 100%,45% 26%}75%,100%{background-position:72% 70%,145% 70%;background-size:30% 8%,45% 26%}}
@keyframes $-word {from{background-position:0 0}to{background-position:100% 0}}
@media(prefers-reduced-motion:reduce){.$ .mf-dots::before,.$ .mf-dots::after{animation:none!important}}
`);
  for(const [id,name,category,color,description] of [
    ['swarm','Swarm','内部氛围光','#ffdf80','按住按钮并移动手指，萤火在触点附近聚集、盘旋。松开后光点消退。'],
    ['tesla','Tesla','内部氛围光','#d3a5ff','按住任意位置，明亮的分叉电弧从触点向边缘跳动。松开会在该处留下淡淡的电痕。'],
    ['fireworks','Fireworks','Sparkle','#d6fc78','点按按钮，光迹从下方升到触点，在按钮内部炸开并逐渐熄灭。再次点按即可重放。']
  ]) add(id,name,category,'Press anywhere','spark',color,'https://metalforge.xyz/buttons/'+id,description,metalButtons.rules(id));
  add('silver','Silver Trace','描边光边','Continue','orbit','#eef4ff',magic+'shimmer-button.tsx','暗银轮廓上只有一小束白光绕行，内侧保留玻璃反光。',`
@property --$-phase {syntax:"<angle>";inherits:false;initial-value:66deg}
.$ {border:1px solid transparent;background:linear-gradient(#17191f,#101116) padding-box,conic-gradient(from var(--$-phase),#353c4b 0 78%,var(--glow) 94%,#353c4b 99%) border-box;box-shadow:inset 0 -4px 7px #ffffff0d;animation:$-spin var(--speed) linear infinite}
@keyframes $-spin{to{--$-phase:426deg}}`);
  add('lower','Prismatic Footlight','混合光效','Illuminate','spark','#85cfff',magic+'rainbow-button.tsx','复用三层背景与下沿投光，让移动色带只从底边透出。',`
.$ {--strip:linear-gradient(90deg,var(--glow),#9385ff,#ffc986,#ffc1cb,var(--glow));border:1px solid transparent;background:linear-gradient(#16171b,#101014) padding-box,linear-gradient(#38383d 5%,#202126 55%,transparent) border-box,var(--strip) border-box;background-size:100% 100%,100% 100%,200% 100%;animation:$-flow var(--speed) linear infinite}
.$::after{content:"";position:absolute;top:100%;left:20%;width:60%;height:4px;background:var(--strip);background-size:200% 100%;filter:blur(5px);animation:$-foot var(--speed) linear infinite}
@keyframes $-flow{to{background-position:0 0,0 0,200% 0}}@keyframes $-foot{to{background-position:200% 0}}`);
  add('silk','Silk Reflection','Shimmer','Refine','gem','#cbd6f1','https://ui.aceternity.com/components/tailwindcss-buttons','依据 Shimmer 示例的 200% 背景位移，在炭黑按钮表面缓缓掠过一道窄高光。',`
.$ {border-color:#343547;background:linear-gradient(108deg,#101116 25%,#101116 40%,color-mix(in srgb,var(--glow) 16%,#101116) 49%,#101116 58%,#101116 80%);background-size:220% 100%;animation:$-reflect var(--speed) linear infinite}
@keyframes $-reflect{from{background-position:180% 0}to{background-position:-3% 0}}`);
  add('prism', 'Prism Orbit', '描边光边', 'Prism Orbit', 'orbit', '#ff93da', 'https://x.com/jh3yy/status/1767746216203333857', '多色光点沿封闭边缘旋转，中央保留暗色以衬托光边。', `
@property --$-angle { syntax:"<angle>"; initial-value:0deg; inherits:false; }
.$ { border:2px solid transparent; border-radius:28px; background:linear-gradient(#18141e,#100e16) padding-box, conic-gradient(from var(--$-angle),#7b7cff,#8af4ff,#e4ffac,#ffba76,var(--glow),#7b7cff) border-box; box-shadow:-4px 0 14px #7066ff4a,4px 0 14px #ff639a35; animation:$-orbit var(--speed) linear infinite; }
@keyframes $-orbit { to { --$-angle:360deg; } }`);
  add('codewiki','Code Wiki Trail','混合光效','Search repos','orbit','#007af4',
    'https://github.com/xc1427/glowing-border-effect-codewiki-google/blob/20a9e1b106797148c9098383937bf73ec171cfaa/glowing-border-effect.html',
    '来自 Code Wiki 搜索框的开源复现。两束蓝白光相隔半圈，以 15 秒为周期沿胶囊移动，内层暗玻璃压住尾光。',`
.$ { overflow:hidden;border:0;background:#2a3548;box-shadow:0 -16px 23px 7px color-mix(in srgb,var(--glow) 15%,transparent) }
.$::before,.$::after { content:"";position:absolute;width:43%;aspect-ratio:2/1;background:radial-gradient(100% 100% at right,#000,#ffffff 5%,var(--glow) 40%,transparent 80%);offset-path:border-box;offset-anchor:100% 50%;filter:blur(3px);animation:$-trail var(--speed) linear infinite }
.$::before {opacity:.5}
.$::after {animation-delay:calc(var(--speed) * -.5)}
.$ .lumen-surface {box-sizing:border-box;position:absolute;inset:1px;border-radius:inherit;background:rgb(0 0 0/.92);backdrop-filter:blur(8px);z-index:1;pointer-events:none}
@keyframes $-trail {from{offset-distance:0%}to{offset-distance:100%}}`);
  add('dictation','Transcription Glow','混合光效','Transcribing','wave','#6096ff',
    'https://github.com/saul-dsh/dsh-siri-voice/blob/e1b5bc1aaef3c43f8d02a7220caac6356c760419/client.js',
    '来自 DeepSeek Harness 语音输入插件的转写状态。底部内光每 1.7 秒呼吸一次，细蓝紫弧以独立的 4.4 秒周期绕行。',`
.$ {overflow:hidden;border:0;background:radial-gradient(140% 120% at 50% 100%,color-mix(in srgb,var(--glow) 10%,transparent),transparent 68%),#101115;animation:$-breath var(--speed) ease-in-out infinite}
.$ .lumen-surface {box-sizing:border-box;position:absolute;inset:0;border-radius:inherit;padding:1.5px;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;pointer-events:none}
.$ .lumen-surface::before {content:"";position:absolute;inset:-150%;background:conic-gradient(from 0deg,transparent 0 55%,color-mix(in srgb,var(--glow) 95%,transparent) 70%,#be78fff2 82%,transparent 96%);animation:$-spin calc(var(--speed) * 44 / 17) linear infinite}
@keyframes $-spin {to{transform:rotate(360deg)}}
@keyframes $-breath {0%,100%{box-shadow:inset 0 0 12px color-mix(in srgb,var(--glow) 12%,transparent)}50%{box-shadow:inset 0 0 30px color-mix(in srgb,var(--glow) 34%,transparent)}}`);
  add('comet','Comet Rail','描边光边','Comet','ray','#78eeff','https://codefronts.com/components/css-glowing-border-buttons/pure-css-animated-border-trace-button/','青白彗尾依次掠过四条边，尾端渐隐。',`
@property --$-angle { syntax:"<angle>"; initial-value:35deg; inherits:false; }
.$ { border:2px solid transparent; background:linear-gradient(#0d252e,#101a22) padding-box,conic-gradient(from var(--$-angle),#33505c 62%,var(--glow) 89%,white 92%,#33505c 94%) border-box; animation:$-track 2.3s linear infinite; }
@keyframes $-track { to { --$-angle:395deg; } }`);
  return list;
})();
