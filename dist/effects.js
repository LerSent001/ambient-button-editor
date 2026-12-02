// Each recipe expands into an independent HTML + CSS snippet.
const effects = (() => {
  // Palette anchors are actual painted stops, shadows or surfaces in each recipe.
  const presets = {
    prismhome:['#ffcc80',4.98], liquidsend:['#353538',3.34], grainshift:['#8bfffc',7.25],
    shieldbloom:['#f389ff',3], risingmotes:['#e5d4ff',3.6],
    spectral:['#ffab62',5], horizonlight:['#9780ff',5], silver:['#353c4b',4], lower:['#ffc986',5],  smokepill:['#1d295c',5],
    codewiki:['#ffffff',15], dictation:['#be78ff',1.7],
    prism:['#8af4ff',3.8], comet:['#33505c',2.3]
  };
  const list = [];
  function add(id, name, category, color, source, description, rules) {
    const cls = 'lumen-' + id;
    const [secondary, speed] = presets[id];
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
  --lumen-radius: 14px;
  --lumen-base: #101116;
  --glow: var(--lumen-primary);
  --speed: var(--lumen-speed);
  all:unset; text-transform:none; text-align:center; white-space:normal; appearance: none; position: relative; isolation: isolate;
  box-sizing: border-box; display: inline-flex; align-items: center;
  justify-content:center; width:164px; max-width:100%; min-height:48px;
  overflow-wrap:anywhere; padding:10px 16px; border:0; border-radius:var(--lumen-radius);
  background:var(--lumen-base); color:#f5f5f8; font:600 15px/1.25 system-ui,sans-serif;
  letter-spacing:0;cursor:pointer;
}
.$ .lumen-light {box-sizing:border-box;position:absolute;inset:0;display:block;border-radius:inherit;pointer-events:none;isolation:isolate;box-shadow:inset 0 0 0 1px #ffffff20}
.$ .lumen-light::before,.$ .lumen-light::after {box-sizing:border-box;pointer-events:none}
.$ .lumen-label {position:relative;z-index:2;font:inherit;color:inherit;text-transform:none}
.$:focus-visible {outline:2px solid white;outline-offset:4px}
${rules.trim().replaceAll('.$', '.$ .lumen-light')}
@media (prefers-reduced-motion: reduce) {
  .$, .$ *, .$ *::after, .$ *::before { animation: none !important; transition: none !important; }
}`.trim().replaceAll('$', cls);
    if (source.includes("github.com/magicuidesign/")) css = '/* MIT License\n\nCopyright (c) Magic UI\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE. */\n' + css;
    const originalLicense = {
      codewiki: 'Copyright (c) 2025 Chen XI',
      dictation: 'Copyright (c) 2026 dsh-siri-voice contributors',
    }[id];
    if (originalLicense) css = '/* '+"MIT License\n\nOWNER\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.".replace('OWNER',originalLicense)+' */\n'+css;
    const study=edgeStudies.ids.includes(id);
    const surface=study ? edgeStudies.surface(id) : id==='codewiki'||id==='dictation' ? '<i class="lumen-surface"></i>' : '';
    const html=`<button type="button" class="${cls}"><i class="lumen-light" aria-hidden="true">${surface}</i><span class="lumen-label">Generate</span></button>`;
    const controls=[];
    function control(key,title,min,max,initial,unit,rule) {
      controls.push({key,title,min,max,initial,unit});
      css += '\n' + rule.replaceAll('@', '.'+cls+' .lumen-light').replaceAll('VALUE', 'var(--lumen-'+key+', '+initial+unit+')');
    }
    if(study){
      control('direction',edgeStudies.ring(id)?'反光角度':'光源方向',0,360,0,'deg','');
      if(edgeStudies.ring(id)){
        control('rim','反光环宽度',.5,4,id==='prismhome'?2.5:1.5,'px','@ .ls-optics {padding:VALUE}');
      }else{
        const depth=id==='risingmotes'?64:id==='horizonlight'?48:65;
        control('depth',id==='risingmotes'?'粒子上升高度':'光区高度',18,78,depth,'%','@ .ls-axis {height:VALUE}');
        if(id==='risingmotes')control('count','粒子数量',6,44,28,'','');
      }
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
    } else {
      control('lift','光源高度',-12,12,0,'px','@::before {translate:0 VALUE}');
    }
    list.push({ controls, id, name, category, css, html, source, description, primary:color, secondary, speed });
  }
  const sean = 'https://x.com/seanaiux/status/2122693667572064713';
  const magic = 'https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/';
  const orbit = `
@property --$-phase { syntax:"<angle>"; inherits:true; initial-value:12deg }
.$ { --arc:conic-gradient(from var(--$-phase),#24222e 0deg 38deg,var(--glow) 65deg,#fdffec 79deg,#ffab62 89deg,#45323c 102deg,#17161f 118deg 208deg,#6c50ef 229deg,#76cfff 245deg,#fff1cf 252deg,#493239 270deg,#24222e 310deg);border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,var(--arc) border-box;animation:$-orbit var(--speed) linear infinite; }
.$::before {content:"";position:absolute;z-index:-1;inset:-4px;border:3px solid transparent;border-radius:inherit;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,var(--arc) border-box;filter:blur(4px);opacity:.67}
@keyframes $-orbit {to{--$-phase:372deg}}`;
  add('spectral','Spectral Edge','描边光边','#74cfff',sean,'参照 Sean 的黑底按钮，将冷白、琥珀和彩色折射压在两段窄边上。',orbit);
  const studies = [
    ['prismhome','Prismatic Refraction','描边光边','#79ddff','https://x.com/tojawuzik/status/2030958608112902316','按钮边缘的白金折射缓缓展开，又退回细小的彩色亮斑。'],
    ['liquidsend','Liquid Metal','描边光边','#ecebf7','https://x.com/BrettFromDJ/status/2002114751078543846','银色反射与细小的色散沿按钮外缘交替游走。'],
    ['horizonlight','Inner Horizon','内部氛围光','#7ad9fb',magic+'rainbow-button.tsx','两团冷色薄光沿内壁舒展，边缘逐渐消散。'],
    ['grainshift','Grainient Shift','内部氛围光','#2365ff','https://x.com/basit_designs/status/2099771881159098710','取自卡片轮播的四种光场。金绿、玫红、钴蓝和紫色在局部光雾里渐次交融，光区高度可调。'],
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
.$ {border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,conic-gradient(from var(--$-phase),#353c4b 0 78%,var(--glow) 94%,#353c4b 99%) border-box;box-shadow:inset 0 -4px 7px #ffffff0d;animation:$-spin var(--speed) linear infinite}
@keyframes $-spin{to{--$-phase:426deg}}`);
  add('lower','Prismatic Footlight','混合光效','#85cfff',magic+'rainbow-button.tsx','复用三层背景与下沿投光，让移动色带只从底边透出。',`
.$ {--strip:linear-gradient(90deg,var(--glow),#9385ff,#ffc986,#ffc1cb,var(--glow));border:1px solid transparent;background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,linear-gradient(#38383d 5%,#202126 55%,transparent) border-box,var(--strip) border-box;background-size:100% 100%,100% 100%,200% 100%;animation:$-flow var(--speed) linear infinite}
.$::after{content:"";position:absolute;top:100%;left:20%;width:60%;height:4px;background:var(--strip);background-size:200% 100%;filter:blur(5px);animation:$-foot var(--speed) linear infinite}
@keyframes $-flow{to{background-position:0 0,0 0,200% 0}}@keyframes $-foot{to{background-position:200% 0}}`);
  add('prism', 'Prism Orbit', '描边光边', '#ff93da', 'https://x.com/jh3yy/status/1767746216203333857', '多色光点沿封闭边缘旋转，中央保留暗色以衬托光边。', `
@property --$-angle { syntax:"<angle>"; initial-value:0deg; inherits:false; }
.$ { border:2px solid transparent; background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box, conic-gradient(from var(--$-angle),#7b7cff,#8af4ff,#e4ffac,#ffba76,var(--glow),#7b7cff) border-box; box-shadow:-4px 0 14px #7066ff4a,4px 0 14px #ff639a35; animation:$-orbit var(--speed) linear infinite; }
@keyframes $-orbit { to { --$-angle:360deg; } }`);
  add('codewiki','Code Wiki Trail','混合光效','#007af4',
    'https://github.com/xc1427/glowing-border-effect-codewiki-google/blob/20a9e1b106797148c9098383937bf73ec171cfaa/glowing-border-effect.html',
    '来自 Code Wiki 搜索框的开源复现。两束蓝白光相隔半圈，以 15 秒为周期沿胶囊移动，内层暗玻璃压住尾光。',`
.$ { overflow:hidden;border:0;background:color-mix(in srgb,var(--lumen-base) 72%,#8193b2);box-shadow:0 -16px 23px 7px color-mix(in srgb,var(--glow) 15%,transparent) }
.$::before,.$::after { content:"";position:absolute;width:43%;aspect-ratio:2/1;background:radial-gradient(100% 100% at right,#000,#ffffff 5%,var(--glow) 40%,transparent 80%);offset-path:border-box;offset-anchor:100% 50%;filter:blur(3px);animation:$-trail var(--speed) linear infinite }
.$::before {opacity:.5}
.$::after {animation-delay:calc(var(--speed) * -.5)}
.$ .lumen-surface {box-sizing:border-box;position:absolute;inset:1px;border-radius:inherit;background:color-mix(in srgb,var(--lumen-base) 96%,transparent);backdrop-filter:blur(8px);z-index:1;pointer-events:none}
@keyframes $-trail {from{offset-distance:0%}to{offset-distance:100%}}`);
  add('dictation','Transcription Glow','混合光效','#6096ff',
    'https://github.com/saul-dsh/dsh-siri-voice/blob/e1b5bc1aaef3c43f8d02a7220caac6356c760419/client.js',
    '来自 DeepSeek Harness 语音输入插件的转写状态。底部内光每 1.7 秒呼吸一次，细蓝紫弧以独立的 4.4 秒周期绕行。',`
.$ {overflow:hidden;border:0;background:radial-gradient(140% 120% at 50% 100%,color-mix(in srgb,var(--glow) 10%,transparent),transparent 68%),var(--lumen-base);animation:$-breath var(--speed) ease-in-out infinite}
.$ .lumen-surface {box-sizing:border-box;position:absolute;inset:0;border-radius:inherit;padding:1.5px;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;pointer-events:none}
.$ .lumen-surface::before {content:"";position:absolute;inset:-150%;background:conic-gradient(from 0deg,transparent 0 55%,color-mix(in srgb,var(--glow) 95%,transparent) 70%,#be78fff2 82%,transparent 96%);animation:$-spin calc(var(--speed) * 44 / 17) linear infinite}
@keyframes $-spin {to{transform:rotate(360deg)}}
@keyframes $-breath {0%,100%{box-shadow:inset 0 0 12px color-mix(in srgb,var(--glow) 12%,transparent)}50%{box-shadow:inset 0 0 30px color-mix(in srgb,var(--glow) 34%,transparent)}}`);
  add('comet','Comet Rail','描边光边','#78eeff','https://codefronts.com/components/css-glowing-border-buttons/pure-css-animated-border-trace-button/','青白彗尾依次掠过四条边，尾端渐隐。',`
@property --$-angle { syntax:"<angle>"; initial-value:35deg; inherits:false; }
.$ { border:2px solid transparent; background:linear-gradient(var(--lumen-base),var(--lumen-base)) padding-box,conic-gradient(from var(--$-angle),#33505c 62%,var(--glow) 89%,white 92%,#33505c 94%) border-box; animation:$-track 2.3s linear infinite; }
@keyframes $-track { to { --$-angle:395deg; } }`);
  return list;
})();
