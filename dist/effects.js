// Each recipe expands into an independent HTML + CSS snippet.
const effects = (() => {
  const sources = {
    radial: 'https://codepen.io/LukyVj/pen/vYzXNev',
    glow: 'https://github.com/JamshidElmi/CSS-Glowing-Button',
    prism: 'https://codefronts.com/components/css-glowing-border-buttons/',
    sweep: 'https://github.com/msk-css/intermediate/blob/main/practical-interactive-button-and-card-effects.md',
    shine: 'https://codepen.io/akibh7373/pen/eYqxVXW',
    neon: 'https://codepen.io/fooontic/pen/yLGmKVE',
    wave: 'https://codepen.io/iam-amanxz/pen/VwerOER',
    stars: 'https://codeshack.io/ai-sparkle-button-animation-css/'
  };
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
    spectral:['#ffab62',5,13], horizonlight:['#9780ff',5,16], silver:['#353c4b',4,14], lower:['#ffc986',5,14],  zenith:['#9a93ff',5,14], silk:['#343547',4,14],
    prism:['#8af4ff',3.8,28], comet:['#33505c',2.3,13], eclipse:['#26354e',4.3,30]
  };
  const borderLibrary = 'https://codefronts.com/components/css-glowing-border-buttons/';
  const gradientLibrary = 'https://codefronts.com/components/css-gradient-buttons/';
  const workReferences = {
    prism: 'https://x.com/jh3yy/status/1767746216203333857',
    comet: borderLibrary + 'pure-css-animated-border-trace-button/',
    bracket: borderLibrary + 'cyberpunk-sci-fi-glowing-corner-border-button/',
    gilt: gradientLibrary + 'css-shiny-gradient-button-effect/',
    radar: 'https://animatedbuttons.colorion.co/effects/pulse/',
    afterglow: 'https://animatedbuttons.colorion.co/effects/neon-edge/'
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
  appearance: none; position: relative; isolation: isolate;
  box-sizing: border-box; display: inline-flex; align-items: center;
  justify-content: center; max-width: 100%; overflow-wrap: anywhere; gap: .55em; min-height: 46px;
  padding: .75em 1.4em; border: 1px solid var(--glow);
  border-radius: 13px; background: #16151f; color: #fff;
  font: 600 15px/1.2 system-ui, sans-serif; letter-spacing: .01em;
  cursor: pointer; transition: transform .2s, filter .25s;
}
.$ svg { width: 1.15em; height: 1.15em; flex: none; }
.$ svg, .$ span { position: relative; z-index: 2; }
.$::before, .$::after { pointer-events: none; }
.$:is(:hover,:focus-visible) { filter: brightness(1.2);  }
.$:focus-visible { outline: 2px solid white; outline-offset: 5px; }
.$:active { filter: brightness(1.08); }
${rules.trim()}
.$ { border-radius:var(--lumen-radius); }
@media (prefers-reduced-motion: reduce) {
  .$, .$::before, .$::after, .$ svg, .$ span { animation: none !important; transition: none !important; }
}`.trim().replaceAll('$', cls);
    if (source.includes("github.com/magicuidesign/")) css = '/* MIT License\n\nCopyright (c) Magic UI\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE. */\n' + css;
    const html = `<button type="button" class="${cls}">\n  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[icon]}</svg>\n  <span class="lumen-label">${label}</span>\n</button>`;
    list.push({ id, name, category, label, css, html, source:workReferences[id] || sources[source] || source, description, primary:color, secondary, speed, radius });
  }
  const sean = 'https://x.com/seanaiux/status/2122693667572064713';
  const magic = 'https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/';
  const orbit = `
@property --$-phase { syntax:"<angle>"; inherits:true; initial-value:12deg }
.$ { --arc:conic-gradient(from var(--$-phase),#24222e 0deg 38deg,var(--glow) 65deg,#fdffec 79deg,#ffab62 89deg,#45323c 102deg,#17161f 118deg 208deg,#6c50ef 229deg,#76cfff 245deg,#fff1cf 252deg,#493239 270deg,#24222e 310deg);border:1px solid transparent;background:linear-gradient(160deg,#121018,#07060c 70%) padding-box,var(--arc) border-box;animation:$-orbit var(--speed) linear infinite; }
.$::before {content:"";position:absolute;z-index:-1;inset:-4px;border:3px solid transparent;border-radius:inherit;background:linear-gradient(#100e15,#100e15) padding-box,var(--arc) border-box;filter:blur(4px);opacity:.67}
@keyframes $-orbit {to{--$-phase:372deg}}`;
  add('spectral','Spectral Edge','描边光边','Think with AI','spark','#74cfff',sean,'参照 Sean 的黑底按钮，将冷白、琥珀和彩色折射压在两段窄边上。',orbit);
  // Each strip contains 56 consecutive frames of one source animation.
  // Step through the strip in both directions so the loop has no seam.
  const motionStudies = [
 [
  "confluence",
  "Prompt Confluence",
  "Ask Gemini",
  "spark",
  "#94c5ff",
  "#eda9fa",
  "五束细线从内部两侧汇向中轴，依次点亮。",
  "0%",
  "41%",
  "100%",
  "61%"
 ],
 [
  "smoke-ring",
  "Vapor Halo",
  "Listen",
  "orbit",
  "#b8abff",
  "#79cde0",
  "小烟环在图标后方翻卷，中心始终留空。",
  "-17%",
  "-22%",
  "79%",
  "146%"
 ],
 [
  "mesh-gradient",
  "Latent Fold",
  "Imagine",
  "spark",
  "#88c5eb",
  "#bc96fa",
  "柔软的蓝紫色场在右下角折叠，亮面随褶皱出现。",
  "35%",
  "33%",
  "82%",
  "85%"
 ],
 [
  "metaballs",
  "Liquid Merge",
  "Blend",
  "wave",
  "#85e2d0",
  "#8d9df2",
  "两团液光在左侧靠近、粘连，再分开。",
  "-29%",
  "-12%",
  "99%",
  "124%"
 ],
 [
  "god-rays",
  "Slant Light",
  "Explore",
  "sun",
  "#ffe0ad",
  "#e0abc5",
  "细光束从上方同一点展开，束间暗隙缓慢漂移。",
  "-8%",
  "-12%",
  "95%",
  "92%"
 ],
 [
  "color-panels",
  "Glass Pages",
  "Compose",
  "gem",
  "#a7cefb",
  "#c6b7f4",
  "叠合的半透明面板绕轴转动，交叠处浮起亮线。",
  "29%",
  "25%",
  "94%",
  "101%"
 ],
 [
  "neuro-noise",
  "Neural Mist",
  "Reason",
  "star",
  "#99cbea",
  "#b6a3ef",
  "低频噪声带在左上角游走，明暗纹理连续变化。",
  "-9%",
  "-28%",
  "85%",
  "115%"
 ],
 [
  "swirl",
  "Vortex Well",
  "Dream",
  "orbit",
  "#a1a3fc",
  "#81c7d3",
  "弯曲细流绕右侧偏心点盘旋，越接近文字越淡。",
  "46%",
  "-17%",
  "68%",
  "134%"
 ],
 [
  "dot-orbit",
  "Orbit Seeds",
  "Cluster",
  "spark",
  "#f4c8a4",
  "#c2adf7",
  "几个柔光点沿各自的小轨道错相运动，限定在下沿。",
  "9%",
  "44%",
  "80%",
  "55%"
 ],
 [
  "warp",
  "Field Warp",
  "Transform",
  "wave",
  "#a4e0c7",
  "#7aa8d3",
  "一条液态分界线被流场拉长，在角落弯成弧面。",
  "-22%",
  "29%",
  "84%",
  "89%"
 ],
 [
  "pulsing-border",
  "Prompt Pulse",
  "Ask AI",
  "spark",
  "#91b9ff",
  "#e4a6ff",
  "借鉴对话输入框的待命光，柔光沿长短边交替聚集和消退。",
  "-25%",
  "-27%",
  "150%",
  "154%"
 ]
];
  for (const [id,name,label,icon,primary,secondary,description,left,top,width,height] of motionStudies) {
    const source = id === 'confluence'
      ? 'https://ui.aceternity.com/components/google-gemini-effect'
      : 'https://shaders.paper.design/' + id;
    presets[id] = [secondary, 3.8, 15];
    add(id,name,id === 'pulsing-border' ? '混合光效' : '内部氛围光',label,icon,primary,source,description,`
.$ {overflow:hidden;background:linear-gradient(165deg,#181922,#0d0e14 78%);border-color:#40404c;box-shadow:inset 0 1px #ffffff09}
.$::before {content:"";position:absolute;left:${left};top:${top};width:${width};height:${height};
 background:linear-gradient(115deg,var(--glow) 14%,${secondary} 82%);
 mask-image:url(data:image/webp;base64,${motionFrames[id]});mask-size:5600% 100%;mask-repeat:no-repeat;
 animation:$-motion var(--speed) steps(55,end) infinite alternate}
@keyframes $-motion {from{mask-position:0% 0}to{mask-position:100% 0}}`);
  }
  add('horizonlight','Inner Horizon','内部氛围光','Generate','spark','#7ad9fb',magic+'rainbow-button.tsx','将 Rainbow Button 的下沿光带移入按钮，保留上方暗面。',`
.$ {overflow:hidden;background:#101016;border-color:#36343f;box-shadow:inset 0 1px #ffffff10}
.$::before {content:"";position:absolute;left:-12%;bottom:-6px;width:110%;height:23px;background:radial-gradient(ellipse at 30% 80%,var(--glow),transparent 41%),radial-gradient(ellipse at 70% 94%,#9780ff,transparent 47%);filter:blur(3px);animation:$-slide var(--speed) ease-in-out infinite alternate}
@keyframes $-slide{to{transform:translateX(20%) scaleY(1.4)}}`);
  add('silver','Silver Trace','描边光边','Continue','orbit','#eef4ff',magic+'shimmer-button.tsx','暗银轮廓上只有一小束白光绕行，内侧保留玻璃反光。',`
@property --$-phase {syntax:"<angle>";inherits:false;initial-value:66deg}
.$ {border:1px solid transparent;background:linear-gradient(#17191f,#101116) padding-box,conic-gradient(from var(--$-phase),#353c4b 0 78%,var(--glow) 94%,#353c4b 99%) border-box;box-shadow:inset 0 -4px 7px #ffffff0d;animation:$-spin var(--speed) linear infinite}
@keyframes $-spin{to{--$-phase:426deg}}`);
  add('lower','Prismatic Footlight','混合光效','Illuminate','spark','#85cfff',magic+'rainbow-button.tsx','复用三层背景与下沿投光，让移动色带只从底边透出。',`
.$ {--strip:linear-gradient(90deg,var(--glow),#9385ff,#ffc986,#ffc1cb,var(--glow));border:1px solid transparent;background:linear-gradient(#16171b,#101014) padding-box,linear-gradient(#38383d 5%,#202126 55%,transparent) border-box,var(--strip) border-box;background-size:100% 100%,100% 100%,200% 100%;animation:$-flow var(--speed) linear infinite}
.$::after{content:"";position:absolute;top:100%;left:20%;width:60%;height:4px;background:var(--strip);background-size:200% 100%;filter:blur(5px);animation:$-foot var(--speed) linear infinite}
@keyframes $-flow{to{background-position:0 0,0 0,200% 0}}@keyframes $-foot{to{background-position:200% 0}}`);
  add('zenith','Polar Aperture','内部氛围光','Compose','spark','#b1fff2',magic+'shiny-button.tsx','从 Shiny Button 的顶侧径向照明取样，细亮弧下方只留下薄薄一层内光。',`
.$ {overflow:hidden;border-color:#43434c;background:#101115}
.$::before{content:"";position:absolute;inset:0 -18%;background:radial-gradient(ellipse 45% 48% at 40% -10%,var(--glow),transparent),radial-gradient(ellipse 48% 40% at 69% -9%,#9a93ff,transparent);animation:$-travel var(--speed) ease-in-out infinite alternate}
@keyframes $-travel{from{transform:translateX(-12%)}to{transform:translateX(14%) scaleY(1.35)}}`);
  add('silk','Silk Reflection','Shimmer','Refine','gem','#cbd6f1','https://ui.aceternity.com/components/tailwindcss-buttons','依据 Shimmer 示例的 200% 背景位移，在炭黑按钮表面缓缓掠过一道窄高光。',`
.$ {border-color:#343547;background:linear-gradient(108deg,#101116 25%,#101116 40%,color-mix(in srgb,var(--glow) 16%,#101116) 49%,#101116 58%,#101116 80%);background-size:220% 100%;animation:$-reflect var(--speed) linear infinite}
@keyframes $-reflect{from{background-position:180% 0}to{background-position:-3% 0}}`);
  add('prism', 'Prism Orbit', '描边光边', 'Prism Orbit', 'orbit', '#ff93da', 'prism', '多色光点沿封闭边缘旋转，中央保留暗色以衬托光边。', `
@property --$-angle { syntax:"<angle>"; initial-value:0deg; inherits:false; }
.$ { border:2px solid transparent; border-radius:28px; background:linear-gradient(#18141e,#100e16) padding-box, conic-gradient(from var(--$-angle),#7b7cff,#8af4ff,#e4ffac,#ffba76,var(--glow),#7b7cff) border-box; box-shadow:-4px 0 14px #7066ff4a,4px 0 14px #ff639a35; animation:$-orbit var(--speed) linear infinite; }
@keyframes $-orbit { to { --$-angle:360deg; } }`);
  add('comet','Comet Rail','描边光边','Comet','ray','#78eeff','prism','青白彗尾依次掠过四条边，尾端渐隐。',`
@property --$-angle { syntax:"<angle>"; initial-value:35deg; inherits:false; }
.$ { border:2px solid transparent; background:linear-gradient(#0d252e,#101a22) padding-box,conic-gradient(from var(--$-angle),#33505c 62%,var(--glow) 89%,white 92%,#33505c 94%) border-box; animation:$-track 2.3s linear infinite; }
@keyframes $-track { to { --$-angle:395deg; } }`);
  add('eclipse','Lunar Eclipse','混合光效','Eclipse','orbit','#9cbdff','glow','一道新月形反光横移，背光从按钮的另一侧溢出。',`
.$ { border-color:#8da4cc; border-radius:30px; background:linear-gradient(100deg,#26354e,#151a28 68%); box-shadow:inset 5px 0 6px #b7d3ffb3,-4px 0 12px #8aafff62; animation:$-eclipse 4.3s ease-in-out infinite alternate; }
@keyframes $-eclipse { to { box-shadow:inset -6px 0 7px var(--glow),5px 0 17px #8aafff81; } }`);
  return list;
})();
