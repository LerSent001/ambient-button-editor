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
  .$, .$::before, .$::after, .$ svg, .$ span { animation: none !important; transition: none !important; }
}`.trim().replaceAll('$', cls);
    if (source.includes("github.com/magicuidesign/")) css = '/* MIT License\n\nCopyright (c) Magic UI\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE. */\n' + css;
    const html = `<button type="button" class="${cls}">\n  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[icon]}</svg>\n  <span class="lumen-label">${label}</span>\n</button>`;
    const controls=[];
    function control(key,title,min,max,initial,unit,rule) {
      controls.push({key,title,min,max,initial,unit});
      css += '\n' + rule.replaceAll('@', '.'+cls).replaceAll('VALUE', 'var(--lumen-'+key+', '+initial+unit+')');
    }
    if (Object.hasOwn(motionFrames,id)) {
      control('spread', '光区大小',45,160,100,'%', '@::before {scale:VALUE}');
      control('lift','光源高度',-24,24,0,'px','@::before {translate:0 VALUE}');
      if (['god-rays','color-panels','confluence','liquid-metal'].includes(id))
        control('beamAngle','光束倾角',-45,45,0,'deg','@::before {rotate:VALUE}');
      if (['smoke-ring','gem-smoke','neuro-noise','perlin-noise'].includes(id))
        control('softness','烟光柔化',0,5,0,'px','@::before {filter:blur(VALUE)}');

    } else if(category==='描边光边'){
      control('stroke','光边宽度',1,5,id==='prism'||id==='comet'?2:1,'px','@ {border-width:VALUE}');
    } else if(id==='lower'||id==='caustic'){
      control('pool','光带宽度',20,100,id==='lower'?60:100,'%',id==='lower'?'@::after {width:VALUE}':'@::before,@::after {width:VALUE}');
    } else if(id==='silk'){
      control('angle','扫光角度',65,155,108,'deg','');
      css=css.replace('108deg','var(--lumen-angle,108deg)');
    } else if(id==='eclipse'){
      control('tilt','暗面角度',0,180,100,'deg','');css=css.replace('100deg','var(--lumen-tilt,100deg)');
    } else {
      control('lift','光源高度',-12,12,0,'px','@::before {translate:0 VALUE}');
    }
    list.push({ controls, id, name, category, label, css, html, source:workReferences[id] || sources[source] || source, description, primary:color, secondary, speed, radius });
  }
  const sean = 'https://x.com/seanaiux/status/2122693667572064713';
  const magic = 'https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/';
  const orbit = `
@property --$-phase { syntax:"<angle>"; inherits:true; initial-value:12deg }
.$ { --arc:conic-gradient(from var(--$-phase),#24222e 0deg 38deg,var(--glow) 65deg,#fdffec 79deg,#ffab62 89deg,#45323c 102deg,#17161f 118deg 208deg,#6c50ef 229deg,#76cfff 245deg,#fff1cf 252deg,#493239 270deg,#24222e 310deg);border:1px solid transparent;background:linear-gradient(160deg,#121018,#07060c 70%) padding-box,var(--arc) border-box;animation:$-orbit var(--speed) linear infinite; }
.$::before {content:"";position:absolute;z-index:-1;inset:-3px;border-radius:inherit;background:var(--arc);filter:blur(4px);opacity:.52;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;padding:3px}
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
  motionStudies.push(...[
 [
  "spiral",
  "Spiral Filament",
  "Focus",
  "orbit",
  "#c9a6ff",
  "#78a6ff",
  "细螺线在右侧卷进暗面。",
  "44%",
  "-20%",
  "74%",
  "142%"
 ],
 [
  "grain-gradient",
  "Grain Bloom",
  "Synthesize",
  "star",
  "#ecbda9",
  "#9f9deb",
  "渐变从微粒间浮出，柔光只占左下角。",
  "-12%",
  "20%",
  "85%",
  "106%"
 ],
 [
  "dithering",
  "Signal Dust",
  "Decode",
  "ray",
  "#b7d9bf",
  "#8ebbcf",
  "点阵亮度以离散的颗粒变化，沿底面展开。",
  "22%",
  "38%",
  "88%",
  "76%"
 ],
 [
  "perlin-noise",
  "Cloud Pocket",
  "Gather",
  "spark",
  "#95c1eb",
  "#b5a0d6",
  "连续噪声形成起伏的云团，右侧明暗缓慢变换。",
  "35%",
  "4%",
  "86%",
  "110%"
 ],
 [
  "simplex-noise",
  "Contour Drift",
  "Trace",
  "wave",
  "#b1cec4",
  "#94a2de",
  "有机曲线从按钮内侧滑过，层次随时间交叠。",
  "-18%",
  "27%",
  "96%",
  "99%"
 ],
 [
  "voronoi",
  "Crystal Cells",
  "Facet",
  "gem",
  "#9fd1dd",
  "#b59cde",
  "相邻晶格的分界随采样点移动，光留在下角。",
  "47%",
  "22%",
  "74%",
  "128%"
 ],
 [
  "gem-smoke",
  "Opal Mist",
  "Discover",
  "gem",
  "#b5aafa",
  "#b3e1d6",
  "体积烟光在小块宝石切面中翻转。",
  "-17%",
  "-15%",
  "72%",
  "135%"
 ],
 [
  "liquid-metal",
  "Mercury Glint",
  "Polish",
  "sun",
  "#d7dfef",
  "#8ea6cb",
  "液态金属的亮纹在边角回折，中央保持暗面。",
  "48%",
  "9%",
  "73%",
  "116%"
 ]
]);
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
  // The caustic on the source poster is brightest where it grazes the face.
  presets.caustic = ['#f4b66d',4.8,13];
  const upperSpectrum = 'url(data:image/png;base64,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)';
  const lowerSpectrum = 'url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAJYAAAAABCAIAAABuexJ0AAA3xElEQVR4nN29+Y9syZXf9z0nIu6Wa+1Vb+mN3eyNHA6HpGZMcjTSsIeckQY25B8MAxIgwP73DAmwJEMyLMsbBAGCx1qGGq69vX6v6tWS611jOcc/ZNXr1+xucsQRLdLxQyLz3puZkfcT58SJs0TSg6Ozqqpm0/nR0clrr71ajkZDil0YinHVx8xms2I8tWZWudm8mj84PZpPqoP90d5ByUaFfNJBNIoIKZGSsRi5bGTUqSeOIXWAOGcAJKSoIWhKiKqEXWOjUIWFlFCjZAELvT1JRM8ed1eTAiCAAQCimgBVCABAgQQoICAFoGQibGCX2KSMOpVtCuuM1irroBuxW68duw6mHRRt3q3Q3Xg8bvxVNNfn9urHYfvBq82P76Un86IdFSuuCiozKq0riphRyCyNxmk209GIJzOaHmA012Lmbdly3rsycBbF9EG9sIBUJAR474aOfdAQfApRRSSGfuijV5XMS9Y0+fKm77fd9nrZLa/M48d8cROGDZolfIPUASugBzzQAgGIBAGSPvv5t80A6d78nrLmppjNDs5OvzCbHVflMdNx4arEG5NJNR5Pp7NxMZ5Wo+Ozg8PJdG+v2jssvRl8GrrYttqS4crZsTMly7giaznG1HpJRGQYxM8xAvQZJoNPNMYtd/74Wnr+AkMaAb27QBUR1D/3i25HhqoCUOaIPFCenBlAHekacW1kK7QMVIvZJO4V/cB+yPyahivvL7t01fLlDV29b5c/PunefaiPj7JlWbRmVFBlUVqTF8FRyjJMJjKbUVagGtFkruM9LScpn3hb9iZvKY+wkqiPiMopUQoYYgqD8QP5JGEIwXtVCj6GXkI0gzdtY9Y3Tbuq28XSL5Zycc6rFXsfhxW6NUID7YAa8IAHtoAAkaCfx/fBfJYxzdie5aNv5jSazUfz/XuKw2Kv23NpL2plthXX1nF1aPleNZmNppODo8P5fK+oSlfmbJFZS4aDqgJKEL29z6KqRCB8Ht9P4vsEXwKgECjkTp5BRB1RvD1JCSRKpAwio0oQQDmpTcQJKZo8ESWm3pitpjXJGui8bpNZB9r26ELWLIb+sqantX1yUV4+Oqo/PN382ch2VRaKgqlgtZQy1jJLpdW8kLKU8YjHc5SV5iVGE2Yrroz5uHfVwJnnzJML0YSkSZCSRpGhV99p8OpjiD5okmHwPkRJVQh5jNz2drOOzaqtl+v+6kovr7BcYruWfoV+g7CBrIEOiIAABESgBxogAkQwQPxMvl86mpwaer2sfns6eWsesv39qxJjDFW+f1GOVllBVdEYk0wx3T/dPzi9d+/h4dFJWY3KYqzWJCIhUv1Y4xJICAKjupMyUiJiEqjsBEyIAAIB9Kwru/4YIdY7+RXRFEUHgpAhIgKCYd7pIgBCIgwFoBYgVVKQh0vWeuYBWjtKAlLumLaEOmmfyA/YtNj22KxTez3gsrbv/uTkR//qIH44c32WhbwgrvqYpZgZLXI2nJxLo1KLUShHZjrL5vuUl8nmyVXJFJkQjItZ2Zi8J9sTB/AQNQqpQFKSKDGp7zF05CWGIaQQJYW+G1KyIZY3F2mzjO2q6W4W8WoRry5ps0Cz1X6NYQnZAO0d2QR4oADSHd9k2TFskFY/nqH0Gd9vvHR4mtkvFNlvzbJ7Xyw1nz5JZe44Zgep2j86O3tw9tKDBw9H40kxGkueCYiMiZoSoCChW5lT3eEjIgJByahyYiSQgokoQD1JD/FEpDAgC2ahXIxTAyUlVEFzHxMF1qhMiaCQpIkYREQmGWKCgBKARBAmVQRA1Aq7YLJgTQfpSWujQWwE9UlqQQi2bqnuQAt01705X9n/8KPp08tp+vfT8oktCblPTiQ3mmWJbcfwhe2n5cwUJstlPHbTPcrLaBwVUzF5YDuw7Y0rEYlB7ERLUZvUCIxPGoVSQohpq6HtuPMaUgy9b5voO7e8kfVNaJZts9z4xZVe3ujyBtsb7VcYasQ1sAEABGAAOkK6m4A+IRMKdcYaoiH2n+JLgH713snEZfuj/N7p5PT+fHp0un94en9vPj2Yn529cLh3z4ymyAsByNqgkqAKKEgJYNoph3Q75akSEyCMxBzViOpA2jFaDREUDUXLZTIZbA6TRZoOapKaJE4iJVGKMArmBBURZlaSpMJMBGKTiGhnRylRMByIBRQ4i2QHMoNBy+gIg1LytCEN0aQW2w66Tf2V94tennzEF9fj1aNp8+djsyUTyAqbSIVyxq3hx0UVs0yme1pNCi7ZGVNVOqpSQTQq86LIkkpWKmUMy5pAEAYZ+0m+SIIg1HhdbPrFutusU72hxWXfrlO3brvFTbi64uVCbq60uUZYIjVIAzAQeoUnxDugqtDnXv7H8f3Ga29Pq/LFo8O/9uXXv/n7Xzs4Oqkm4/HegeYmEcCJs+AVSUlhkHJRJRCRFWIwg4zCCAFKSTWSBqVIOkAG1ZrRU4qkxM4wlWIm0Tq1RUARpAgpC8lBVFNiJYhyAgkzAUhQtayAciIGoEIqxAkciNVwgIvMyWJQ0xMGQ4NQB+0jD5GjR9chbZGufLfozOWNnp+71aW0H+ZxmdPGmRqkgqgcjQ2wMdqsz4pllcd8nqZ7cTwesTGOYRllqUXm8srYzLCzphRyyTjNC5jSk/Mw2zYtV13XYbMJq2VbL9t20fbLtm26sOqGxSZuNtIs0dcYtuhqhAaxhQ6ABwKQgN0MFgF53l65O/7L8P1bX/u9k/nkrS++/M1vf+PLX3l7NNuPlJC5mKk1maYkPCRITAaSqyIBDDZkkzo1pMSiHEhFMUAbowO0I/SkAak17FkINA12ktx+sjMPG6WMksdkVEVVGcoq6tkAHBVJDYOgrKDdfK4JSETRmkQmwkbixOyJB0O90UCmV/SCQSgEEwKGDkOjaRHlosOTDZ5e8OIxbT5y8SqarTW9Y2+QlOLGyBo+GglF1ueTUM40L1HNaFJxYeeGqqrKxyOu8owJpgxutEylKEflIaLttOu03oSuTZttt7yu+2VfX2/61SZs67TZaLPB0EtbwzfwNVKH1EM9EAlxx1RvTabPbLKbiH5pvv/df/1Hk8n49Te+8M1vfv3+C/fL0SixqHOaUaYz9blwq6QhsoqFOoEQmMkmNhHakzRGvKKBDoyBUm94ICFgkoqzlieRs4RMREjKqGOvwSgQwZ5tUHjYJJwUABGQAVZJErGAiIyyAZlEJpD1oETkiQbCYHlL0moKQVpRcZnCpZZ8j9hQWCR93OnFkh69R49/YMIl05q5AfeEYEjA4o1sWDYm1ZwiY8itL2eSz8fZiEZzGldcuqk1TfGgoWnULHrXddI1aXGz2Szabtk01xu/bULTpfWGNlutVxg2CDVSC613K1NAgfBs4fZZ+HY4zOcg/qvy/e//7h8VVf6F11765re+8erZa+PROEZ1rkIG4skgFtQIUYis4qAsBAIxTG+oZd0itSxRNVoCUaZmlMwoubGYSfBKkjQpRIkSWyZvtIFxQmYnnEY9Qwk7o5lJgd2C59Z4o8FQZArgAErEA6E31BvaIPUiQQjqAtvoNQ4UG/YbSTdDfLLmxxf65IO0fJz6hUirWgf0A/sooTbSZ5DcpNI5NiqSWNS4mE9SMbdUSTaLbhbNVKpxYHt9Xdc3Q7Oo28Wm3zR+u8WyRr1GvUC3gKxJa0X36Zt/RyR9DtxnBOXz+e5WnPqX5os7PX/L9+//vT8ox+WrX3zpm9/83ZdP3hyPxhKddZU6slxGEaFOCZ/kywQaDAdCICQCAKMwCijbdNtRVnGqrIqfxzc+x9fQrfOJAQhRYgpMnuDZRHDADi5aRiNpUIrJSuIUTBjga4kLSZetnF/r+RO5eN9vnsa48LrupAvwg0m9FYnUsfiCpcoymyvGEaXPKGVZzGfB7Mf6oImhG9J244d+6B9dpYtLNCs0NxhWiDsPw8698GzGTJ8vob+w/ZX5WueMDb7bnY4anu/P3/+73yvHxatffOmb3/zGyydvj0djida6ERzBZIMKqBejIZAmB9gEJZBR01koJJH+lfiKMOGWr+z8HiBlAiKTt9QDvTMDkQd6QwNTo9KqeJgohoJxPYeOUgO/COGq0fOr9PgjufxoWJ57uYla99KvdBhIequDY6emgwwFS5VntlQzC24WytHgy17dkGx9o30zDOttv1jqdounj7S5hmwQWmAAAiHpnRUEADCfI7nP2ifof5oiffIsPXcJEQFERMTPfLAKYiI1Rq1LUMPMYAo+VCOeTmPb9tfXiP62W3/37/1pnru333zjT975o/HewSgfI+bWFXAG1vaIyr0Y9Z5UHGAFSiBWIyTm1tG7owkDQHFL7vaH7ZzD//F8FcHSYKkjdNZ4ogBtDfdEDVKr4tUg5ewt6pRWJi18vNzoxXX/0fvh6Udh8zRg2aVtK31NvubkM4I1KWmfk5Y55SXxqKkO1e0Jz5qmqOs4NGF9tQyrVlYr3S6wuUZzA/GQFrIF2juBlU8is59P9pnp+2wC/QRfBhkQQRjsjDGGd96g2zery7NU2JRxKhztH+R7B9l4mh2fZeOJ3T+YPXz4gnHF0Qv5/J5HHGfmhaxEUZl/+S/i//zP/vl77z7umvjiC1/MC/f2W2/8yTvvjOeHo2LHt4RjWNMj/NJ8VVVpp1hEAGFmikwdYJWM7mIH+rnyG5g6wxtremAw3BsESFAKqh5pUKMp58GiSbIyaeHT5UbOr6+fvj/cPO6XT/p41YRNr23PfmuCWE7OpTyH4ZiZkLmU5ZpNQKfE96IfbVtut7FZ1O35Mq2Xul3o5prajdIGukH6XL4M+3OtX7nDKgaJQYZBABmTMzOBSFjBrIVFxiHPsFfa4+OqGvPxiZvtjfaO0suvu/2T/cP9/eneXjU/tGYvYsR2rDEPSoqDJPeLvBVUfV30bXr/8U//6T/9X//9v/vB9dX65VdOs8x96e03/vid70z2Dkf5WENusxLWqOOBerAXlk/rZwUgSqKsUChH5QQm4qRQISJAlBVQYoEhpkgkYNl5J3ajQNky+Faf/6fmu5Flg03KhqHIk6HkXMysGhttluxI7JT4UDkjnoocdCEbOm1W/Xa9DZt2WK7i6krrJTYfYriBbJ9z/+odYiGAwJaUSW5FT8mAiTUjcZyIkkoFksrJiFJmaVSZ4+NiMjcnJ5PpHMf3+M2vFkdnh/ODg7ycGjujbBLURrHAiKQkYqHIyCntQ/YUFakRqBJUwJyTISSTFbViwnEy+PCv/+xf/fP/5X//8Y/eu7q8fum1s8/m60y0WksTKYGjFyvIBUaIScGJTGIrZBK5AB+8BK8hOlARlZXYsnGRKALRGigTuUguCQflSJRAUKLIOdRBM6iDWiV+ji8Gw60xA1HP9B/Ld4hXK102tJZsiOU4MQdnfM6wRvICbo9xquleNGvKBXQPOm463rY+Jem3oVksusVVXF1I6im1Oqyx6cjXrFuhFQewBKZE7B0jJxplyI3Pia2l6czt7ZtRRUenbrqXZtUbVdWenJZ7R/ODo6qodDwpq9GE7R6yYsA0pTeSTlQs1Gv2PqU9RkasyomIVBMkEVklAZSIRGbGkrEmRWyuXbc5cjrrhqv3371oa704X/5f/8e//Ml7/2G9veq69rt/+nJWuTfffuN773znaHI4zscp5SkvyZl1jivud1Lqk0mohKwoCRgg6pFvQGvxy6ZfrdD3frXYPP7xw/n0aDwdV2WWo9wrijG5PKmJZD0VIRVeih48CIkwq96LsAJ3G/9FDrhdACKCEhhgFSQmbznBJYIYDkBQiipZ0L0WUVg8k7fc4SkWvh7ay7pvvbXDoAs3GiI6QBUmUhaZgy1gHTPBWKlGUlW2Kq21t3OKaJLkfQjeJ0L+wwu7bJIEa5Yuk9jXNAyzPZ6M7Ww+mkxsjouq9KPKGOOMnXNRBkJMVlERjRUVzEyRA0ZVVESJRFV0p7cTcTA8AB5GTMYAed92DWI37lq62YQn592jD9t6E/vWbRbD0MX1zSL1vYQQYxz6nqnQkGL44bgaXj/eFLj6QX1+fRP7gMbTN771R9nYvfnWG9/7zjuzvYNxMYnJDYbEmXVBl6YLpEIImkWtInIhMoGwhi7RPkH7NORDuv7Bv+XNaoK2vf7hnvMvHs6P5rPRQTWdT83UFPsmq8jkgfKomadRL24QE4URcBRQCUaQCcQ94wtAiXfi/KxFoaQqCrmd74h2FygRmIVpQAghiQjBIygN4J2nxBMBYFWXiBR8N2MagIhNVpXOGHwilwAEONE8BReDDn0UZjbGiKMWHEFBGcqOyCXwzp8oanbu4gQLgBSsUI2qmnYxU/JMgdmDBnYKNiGhixJ8vl7Hy+v+yZP+8eO63qJrUC/jUPt2tdaht0NtQqfdNtPui1/o9/bl1deqe6/W5WjIXsj5RKbZAeI0Mw6c/u33//wf/8P333s3X16n49MvZSP71ltv/PE770znB+N8MqirMxqc2eZY0RCQokqvmUfVsgs9mUTtTbp+moZ/l9U/rLNhm5Z1XF6b5mI0PDqs+inXpzN7Mh8f3jPz47zaK/K5ySfGzJNOOik9il6zTnKfMB90GtMBxVNISbKnMrkL75ISPb/u+Bm+DDJECrDy7qASG2USlZiUgkVgFqLECM/AyS7CdTs4DO2CzkoM4l3YhEUJ2B0Tu/OxE8yO151NdWfhIib1EUHp2VopgQJAIK8qIEqIClWoJPGSNo1eXA03W2xqrBdpu4wxUnM1+D7GoZbNeTl8cJSv78/j/QfDC68Wx/fM/pHls+lAXRBRGjGsogSNRUbWWMTc2D2l/TiUpNS33Y9++t4/+Sf//P0PLm+W3eHRsavcW2+//sfv/FG+dzIqJ53IdUahML3lTkOkGCGdZB6jDlnoib1ZnffLx1r/G7Ln3Fxe6Tra9oY2jw5dPeFNHi6OR/H+JN97UfZPsv3DkTuwbmpG+waTQWY1sqD5kIouYj7oOKYjCvehBdIxZLa7/7q7nZx+AV+Cys5MZ4Dz4KL4qL2DsEmGlQHDsoPKzFHBzLRryUJFJQG7kZLACiaIAbESCKzECqJdysHP8hWFF82JJKkPJnoNChDIUAB1whJhbtbFukmrdVithn7L0lJopV5366b33bWkNWxplj94dXr15Qf9w1fL6XE2OsqyA9vINsGARoopa65aEVWkJciSjqDTEKYWzlAEl4r9JBAdhm7xo3f//B//o3/x/ofXy8328GDuquytt97443e+Y49nVTnpIm6sG3JqHbbaB9UI7ZB5HgVQCkw+u3nUbj7S1f8Dc2mai0uuk20u7ebJiemmZpOHi6Mqnk3z45KOju3+qZscVG7ucBRwssVoQNVpNaQ8qB43NAl6SP7BL8n3Tn4VBLAoMUBJYGLO0UKJ1JJViSpKZHeGPRF2QWQQkkKUlSzAhs3uk599qUIUSvQZ8quQpL415CkIEtSABzIaRYeEzpt1nVbb2DW8WYbQAj36Om7W51j/8E1+7/6D+uFL5fzIVTNXHJtW2kBQFKAKKAk51CkqkgnpAVNJUkLHksbJfMjISCYxTSzImcSUJy4jWsN939XvfvD9f/Q//p8ffPh0sV6V05EbZW+99cafvPOd7HCvqCaNmhXpULit1RttO9IEHZAHjEUtidleaX2Omz/v/PuUzkO8WWVDj8Wj0bCphI5dW6arMZanIzre19kknZ4Ws5Oi2svMAWg/4LDGZNCy1cz3pqwxjjg06ZS1JD2B7hEMpFLNFAwOn8d3J5K7e87MqsrKKruZk1XJSTIkxsBQolv9ybhNvyO9XYqSqKiGz+SrIqIpqeLZNzKBiWn3OdppEpLbeB55MamDbaVoO+0aajep3wa0ISzX2t04WZRlOnJXZ9Nm7yjZcWcrYwojzifNQCVQkhaQEVAwFSpTkUyVmVU5J5QqVYpZonNDBekkxIkjyk3LsJ/Ht5qOXJW99fYt37KcNDALYMh5ZeRCmgFGCZ7KyFNNhkHbS9QXtPjzfvujIT7pddXkocfyo9GwrpKcZH2Zrsa0PK1wvM+zaTo+tAenVbWf2X3gMOGwxbTTskXmO/ufhu+tRSQKMInerqOJiEFQwm49TgDdpX7tFDQThJBAt+JvzK2c3uoQUZEodxlgn8k3qQprMGlwsaWsjabtqNtqv06y9elmzc3NVC6Px8uTvXr/UMqxIPPBBXWcQALDZAkFUBIKSC6aQyvGBFRAR1AB1crFL8d3Mhk908/uaK+sJq2aBWHIzMLE81QPZOWW70STNUrbK6rPsfj+sPh+78+D2bR56Gn1UdGtiiEe5+0IywmtD7J4PNfDOeYzObo3nh5k5THRScJhh0mvVavF0LvRf2a+z7//Oft5l2OgCpGIu4TB5/kSkKANUlJEF7yVHq4R03Xc1TqsJaz6tN5QvWqHeiyXZ+Ptvb3m4GiYTHNTUkcNF1ZAopzYGGSEAr8KvtP8mX3lDuc7vkuizvHG0NPUNUqJEbhIZiwpZ6Bb0Paxrn/qH//rfng8mG2Xh54WHxX9qvThyDUTWk94vef80YyO9mk+Scf3qtl+Xp0aPv1Pxnc3Be6WrLvnBsRsDT5eVhFBNRH0V8E37vhCB0et4S6ZvqOVd8uawrqXmzo1a+lX28V5aJeUNtM83a+uXHVYFvzS3mr/aJjNS1eNBokxYzEmKjNZaMHICBmhFKkIFWmpZvRL8p2Jq6q33vzyH3/ne+7gqBxNOsgSGhwWGX0kXQtKBM9F5DE0R6K4QXdNqx+FJ3/WNh/UtPVZ15vNU9dcl97vczPj7YTWc9edTnGyh72pHJ0W88NRebLl0xs6SJgBVUCJ1u43GIffTL4J6FkTVAwFQx1zl3jb07qhZcP15aa/XsRtt1y8uF2Fft01iyVWy77/EesTJ2stzvcO9ey+ffhSOtnnSWVnZVbZtjQHs+l0NM04yzrqkc1iPEiiBEfIiUqWfWhJVMY4smbKLACTySI6Q33fbd/9cMf3crFeTachq6q33vry9/7wu9nBvaKatIoVKDq6yeMj1C04EUUUiatEliWXnv0S9aN0/Rdy9RfrcDHYdnDN0m2uym61R83c1CNs5qY5m+Bkrnuz/x/yxW2wVYholyEaVCJpJIrMidElu+3Rtdw30tx09dI9feQ2V9rWqVmuhvVNWC9jt2ibi+vVe4Haob/xzQ0pc/ZYpCYybJgZxMJWsyzlo6Goki2IrWGb8opdxtZWk/KssEeIPudxact1U//o8qOfvP/RYl37pH/nD3/HVfatN7/0x9/5br73cjGat2RqppDxhQ3va9OAnvEVYmhGarVHWFL7VK9+MFz9hzo8abkd8vXq4PpyRts51yNZzV17OO6OZ/L/KV8ydLuywq2Y/Wrm391lcpf5ffdGxi6VdOfPIoCUBKxJSYQxsLFBMw/Xmyby1pu0prOP+na9XV7S0yfarbvV8Hi7Ou83m3UbwrAJYQ3UUA/qiYZMwyhpFqOJwUZFhtNSHySq+4Zcfp8msVv9b/bH31/XHwhdqb76337ZVebNN7/0J+98dzZ9uajmLXFjOFg+z/BTdFuFJ47slAuFCjKBIzgTOGwxXGH5fnjyb7abR3X1tHnp4mIs9ZTWlS7nrr0/SQfTdHBojk7K8iCVZxucXWFuMAlaqLhssNkvzXdXhAJRVjVkCPRsXcMfO752+Q/4VfDdHdVP1GDw7bp9B31n/t0GSZ/Ff+n5CP5umDwXIDa4Gxl3/d/lez+fP8CqKiopQsHISCQOfnDGKmtu7fm7P/qH/+Cf/cUP37tZrw4OLss5ffnLX/zuH/zt2fylorzXqmvZdo663N1wWKoOqgPsQDYYHcAJRoVFMomIW8GCwqPQvOfTB764CLPHl66/KWVxIOvjg6fHe/HkqJifmOpwyE5rHC2xbzHymiO63LNp/wp8CeCkelcOwwDDsBJ0R1/IiHLY3RzelUFR2lXMAMTqAENk9M4jRXcDYyf5UHNbwrbjpSBi8Cf4qDw/Qu7cXHfQScG3uvyvxFcguFNXu1GkkBQBMGUkEr33xpAQcmvP3/vJP/gf/qe/+MFPF9vN6dHjbGre/vKD7/7hd/f2Hpbl/SCj3pS9tZqPhkE2SXrDPagHeqs90UDwqoFYyWpiHrRcs90gX1NxHYcPa7fsJ7WfX2ynR9/fP+nGh1ru99lxbeYdqoCKxVEw1qOMHAP2FIdG9qET0jkwhhpIjl15y3PyFRVJkZ7xBTiJDfEur0xZ1TBUEiQl0URebNQ8EQluq6A47vJilZJSJKvIwNmtqBNFRYIGQVJVERGJXEZQipGSxLbPyE5GY00xxRRiEBEoksiuTialKKJJRCTdhqJSapo6aXz2Q1QV+vyQUJVbviHGtms1pawoyry4VSY7LaCiUOtsVVbGGsPGOWeNoaTU+1xZo1wvlzD00aP3/uzP/u8Pfvrh1eOnIcl3vsb7h/r6W/f/+u///uHRtBqdCarBTQbKMjqiptiEOFjXE3mCMEc1HUtnpDUFCWxiF03mNfNUJiqCZh2Vrcsbxaovyw/zqkHe6yRyRdY2zta9M2I0sUnINO4pV0BFWkEz6K4+9HlpAilEVUBR7+4PQCGxEhMZ0qghphBSiMkrh0RDQoAiAWKTZCkZgaqAglJQ2yPrxPaaRaUoeUKeyALoQvKwPlG/5bZuBl8L0s1ivVrU/VZCaJt+1TSrvtsmH+PQp2GgEFPoECLFpFHgE4sk7yUlRC8xKUhUpE/a9xh6xERIqhEpEsWdcuCP0wZ22oA+wR8K/URy188Iv94pBybDzDF1z5/9+3/6WjV1X/hi9Xf+m9+dnp3l+VylHOys42yCM7OZrGMksQJWwwQX2Q7W9A6SkRvIRNqpIhYYASsZve0Dg5yqJdpNSZp2nRFoAEVwghHlpJyEDKSEWlZ+Vl8mICFWQSBWEFQ5RkrGwFiyljiK73yvZFZtul4ut+t1s15unR/Y10PdpND0beAQbFRWAEnFE0U5GDQbMBn0gFKRuqpfS+x9GOpl319e3tCjm9h0Wnfc9tz76D+Ev0Ha1esFoAGaT97gn6lyfb4JEIHhef38fC7WLZ/bg5/Z6FOPP9M+zt40ZJg4yCf4/ldfeelgSg8f0Le/8+Jf+863yr17IbmcJsFOmKbdYHtYQxnIEBkbcyXrDfUOwToNhEhKlAhQEkCIdmJG0IxQwlsVBgsywBJAknBHUCmCouqusmaXE8sJBooAFt2NBpCCYFmtUY1DIbBd8m3drTfNZtXcXNdtVzfNdrtZt+2wDctONh3aXmMnIamKaiL1JD2JV1UZB8lSHIk/4Oi03+/WnGInm66/fIThCv49DA1SD3R3BZgeGD7r9uodwWd0fuYJ4eNq9J/fflV83z47mOZ8bLJvHNgX749Hp3v2/uEX7u0Xe3vl6cHo5CgWJdlMTUa2BDLlUsgKQcXsAutGeWAncCKGhFVu882sfmyOihqoYcBKVDCUFRqRhHaCTxLFswFR0hhVDGYi1PZbNVvDJcEmoeTZ0Ch61zTDctGt1pv1elU3m01zWffrZlg1sup826pvNQ0RHsYrBtHOO8ZIeieDSX0emiRtis0QN08w3CCuEQfEAN0CW8DfpVelu2JbukOwe/4sFXnX0idl89eL7+un+3uEh9a8atwbhwnTYuXcvsbR8V43ntHBvb2D8d7YHB1PpgcjN8uyw/1g80iZycdRAsgYHhOcSgktoBbidlaRAKo5diFz5NDbFG6GQkmhiW4ll5SMEFSD4cB0W2gGIUCTJckBk1IMvYuRuw5N069XzWqxXa/r5Wr5dP1k1dws2+tlWIXge1AbIKlCqhofTVUMHUvvwjZKF2UIfrPEsMFwBb+FLoAtwM8lq+/g7rjoJ4//5vEdF+NMkYOdsW+w7Bt7mmevZimfl8aoNWIKjjmrtZRlm4m1xown5enZ0eH+3vx0f3q8V+1PzXQUM+OdDcRqKuiEdQxxihKwd6sPBpwi+6T5dLsKUFXAJGiCJkVgBEI0xjM9K6VjtdZmUE6dinC96jfnfvlTu366WF1ebVdPN82Ti+6iTV0bQ5N87zWojcgCXPDo+gHeT7Z9CHVMnehAnGLfJt8DIUURCQqvt9r4WWHCcFdG9JdEQ5968nPe+5dp+nM/ge66SgQYclH7509PijErSNWCLKAKZnbsDpg4Y2fohMyZoeMKUxsOSkdHIzOprHP3T47yvCjz/OzwKD/KqsMRHU9wUMXcBZeiScJGNFdYIqtkIVOoUyKkEWkJzRUGWoIswM8sRgUF5UTaMxqLpUtbA8/YGZoDGMgsXCWuTMCNmAvuz3X90bA+X2+ul8vNxbJ+uvWr7VDXaRhUBpUeqR36bmiDD9W2iaEJqRH1UIG6FEm6QeFF0y6cmxAUEYh6CzoCAaDnSnuetefKCn4W668F33k530mRARGISWFN5mwVaDAmOZsjF9aSzRjsWPcyN4c9MNV+lc+zyb7jmVun0lTjalQV48KNp2l6OKbCVQeHarf2hOnMILvwM4m5FVNGrWI6hZypnpG/R1yCzK3DhwAQU66K21U/SUSMpIHhGVdEK8O9s7XoVpM3uecxCbLe5DWlS81bojXCtXRXvmubftnU15uu3yy7j66313U7+O5m0z/t4yaGEIdaUlJJKfjdulpUoaqqKgkpxlvJTXpby7kzhtvn2P26853Oz4iMM6WjMrejqsg19IyYxTRWnRLP2JUZT5yWhGhHBxnGwNiU+TxzVUAR3IiLshqPq9l8PD4oy8mE82k2OTSTWTMu8lhMwija6ZpkI7Tx2ISU8jwfj0Zlds93bAgZKfWkY5gI16ppNfsJzIogCCculaQ5KBPuJR0nGg8ktZGVTWtnFy73wk1MiV3gwnhrG+O2RAtyW6QVtTd92Miw7dc3y816uVw9ebp4vO5vts3iZvkTaFJJSVok1ZQkClRFZOeaFIkiId1uXfIbyfe1F88m0+lsOj0+Pvytr3wlzzMV631yMMN6a32y3mqokQZLEsXYLOY2n+WTeT4+kDcPyodVlSONKPNqWOjY+nNJIR9NTTlnrrWopJj0+dCx68c/Mvf+dT7dTg+8sSGlUhf/pYJhvIBE3aPKXuRsBsqQZzQugr7Yvse6TxiBHXNrVZlISELGGyOqMhvS1ujKYZW7tWQfOoToXGOLtsg3kIAI0CW4h19j2PhY281iu1kutpurp8uLp8ufrusPL9fviq+hQZNIiCKAqIrorWtSkSRJVKR0W8wbn+2McUf515Tvw4cHxDSf7d07ffDyyy8ZtkMXVEQD9rv4gprK5TlpgWyvmI3t/r55sRqPiyMTKFDeuCq5AjrxaRRlRFLZYbyNeacj4om7cl9osB8lTyblAhcyFwtHKyeV1Yo0KyMDKiTRikp2UZhLR+oJKApbOoFLndViv1ucdlegU0vCDLB6y1uXCH5/aAfywdJg3CbZxzlt1TaDXSHXvjSNzVorylhB10otUqehlmETmmW7Xd+sNqvl5nq5vbpevVu3T9v26RDOKUFiUhG9iwepgHe5OpoEQW5N1nBXlBSfK/L9NN+fX//7q+X7xXsvnJryYTV5OJt/q3rl5OHDrBzNdTQqs87lNJ2WM0255anyzMcsYcw6Il/GPi+arPCZhdUmnycdJ1hveyPGJmsTwwS3uzdMCZqEvEoi3Tl8DEyBfJKcZafGJiJNlKIMXmqfmtjXXdc3jV+utA3jpjno2nFOr+PwwBm739u9wUyVS6OqwaRojSfuVEJZbqk4H+iRctdzv9kP2+M0CGpBC+opF8c9hSbGRraLtquprv1ieXmzvVhuzlebj3x4tx8Wg99CE0dVTVCI6Ofzjb+I788pHf2V8/3qy68euuLV8dFbs4ff/cJXxmdnfVnmbhRKFwAuXcoyjDqeaMyTTlhH0hfUFXnnxkTsoS0RswXbRByYOLIVGDBJ9rSQNoGDywDH2Taziywrd+WfLboV0rnPYhgL9pKWJMun5xcffdRs1/XiPIR1SNu+W4VmPfZxL9nppPjm6MFrk+nJvbI4bouzSHNFVmE+grEC9o77wt2oXqSwoLSti8vrg+v1WdM2RozxJuuLXKo8ltKqDmiXsd2Y5LPlqr7e3Ky31zfLDzbtD7r+ad9fSWoJETFBVH9j+X7p9df3XXm/mH/txTe//JUvV3t7y1ExHOzVFWcpmxbjtOe6qfgphhJtNh4oF2hAv5YyIAV2hJGKSwOFDn2H9bWPPt48vbl5epGWr+hVpOVq2a583WbrJr9et3GV2qW0GxO6Ub8y2lvurNkWEGdax70jBxeVknE8OthL2rHEXHEwHp1U468cv/Db+/fuz0ejo5ifELKUDgtzOkIWkFLMzaU21zQsUrxq9h/1Rz/djmSTtKm4GRd+z0CykOWpGBpqlmJQxehWy2G5ulo1V1fLR5v6h91w3g9XKdSsCTHRbzLfF978qpvO9s7un7702uTbb57sn9rRZPvgyI65AAdyTZ4UGagAchZdL9GuYqz91cXFzU/zeAG7WC62y2F5xcsVL7a+eYph63xdDIsgeYIqkkLlNgomgFeIaCJIMseFdKU0zsTC1I5MRpS5TQYLq8lINco1Z5BY0gllhzN6dW/6WwcP3jy6f3RkxnOigjExmDsc5NCNl2El6SKYp83ee83ow5avesV2FAMoWU4Zi9XepSEjHfnaiB+lzm2XbT3U2+ZitXlv077bdlfRrwleY2RJpAoRFVVNoiHd7vQogAf6X3O+D377b+r+S+OzV05++3fo9x++Mpkou4/2i7zqsmVeP3Gx4f4q3XywWL//dPPkilZrubnQ9VPqN6lZa2yhvdw6AXRX+XHbLRUSYLe/iu4CdBE0PPPdMWykh0XqS2mcSYVtHFFGlNk6g4GDWK2qsWTY8Z06dzI2r+3vf/nw3utHp8eHJptTGlF2VNIYkf0m9VvBeeBHLb3X0nVr6o7jwLFzKWQSnXqoGJJ8qNnGvX6DlGaSRvUmtEO9Xj9pmkft8GgYFinWlIJKIAmsUVP8pP3s78JJny7n//Xi++pXvxcPXq7OXjv76tf633v5xfGYSG9GI6Y6PApXP5btufqL2j+92j75QBaPqF7q0Ei30dCoetVImuTWhnyer6r4u4GtAFjjbdDvNmAEBmXspxbTUUZGRzM33R/N5qOqKkZK46rMx3nMcyXriCpDe1nxYP/ghb3Ds/FsXLGhpBw4h7FDh36V/NOkdd9dRvtoMJcRTc/DYPsOoXcxZhKtBEKAhny71JIOYpvVdR48t81N3Zx3zUdN85Hv19BWk0fyvIs8a8JvLN/Xv/o9f/Bycfbava9+rf7dV18YTxylRTVCqOO5X36Y1k+0v6jD0+v6/FH0Nd2co1lj2MahNmlBd4EzRnJQy8K7sj8oECmLbNJo5MbT3DnZn7oHx7O3jx5M9qeT/fLe2cFLX3x1MtvLs8JmBo4CaQRBOZIXjknRDcd9GIjJWQflKpqKXM4miEgUy1oY+L5dpM3TtFzG9cVYFpCbblg17U0KvKrGN7NmCENLQ8Ohd8GPpLfNKnB0cWuaVdutV13zpG4fdc3T6DdInchAyZMKVDhGpJ1ODndejuFuu7ln7sqfv/79z8v3u/7w1eLeq/e+8rXu22/cH09c7P8yfFNfs/wivo7Z6nhkJ9Mic7I/sQ9P5m8c3Z/sTyf71f37By+89nAymef5L80XueXYt4u0vk6rm7S5qMICshj8sm6vU6BVMbqZtX0aOhs69p0Jw0gHVy89eZvqrF5tu/VN11zU7Yd9/TQNG2ij0atESCQVjlFv51z/HN/0m8L31d/5Tjh+o3jhzXu/83XzzpdP8sJ07ZXNRDo8Htbvh9UFNedNuF7W5x/GZk3rp6iXGOrUbiXdEOrbbBJNfLt3lRgmUjhDxpGxOpkW47HLczmY5i+c7L1xdDbem072qhdeOD57+fTz+aakHPy0DaIgZw0L54EKuIKzJCKaiJWdJvVd6LapXmh94fwV+5WGi3W9bodhlWE5TjVSyuJgQ8u+r2Jnm5XXwWhX1FerfnnTted182HfXKZ+GWXBKZkYKQbBzlO5M6j658Q23YF7tgHdrynfr/zOt+LBvfLlNx78/t+Y/e23TsfTrNN1lalqVnuKbjBZaNOwjrH2282V9Mk3g/EpT81saMvUW04lxcyKY6kyOx25k8Pp6f5sVubzLK8yJojAkHMwvFtfkLBhQ0QgEU36qf6LiI8pKdRkQxQFG2YXyAiVcBVnSWS3Y3lASuw1l4FjLf3jPDa59Zxrmg+dsjdOXSAagh3URZNPa1krLtr2uq6Hra0X22az7tpVX/frerXcLCXxdhFCo7EL0mzMh+9iewMNKbSUBsVwt316wMdBh19f+f2tr/+WOTmuvvDF+9/+m19753deGu2NV6koxyOwDBtBmzHEiioZyg04DGw5M0RGUAAWYIUCpGKJDKszzExMSqpA2G0OKh+P87tOqxLR7jEl6WMUQ+Cs95Gsy9RSEgISJQJsgovIlQ0p065+k5RTNKG3fZe2gRGcGayN1nnkUXKkzKnJkymTMbDiXEPYRF0YuFrbbf9R2yw268Xmpt0s2Q+Cje+bQSm+/EI1zDiUYbBNna7bfNOm1Xq9XV3265UuNrjcpuYCzRq+RWxpEPhG0QD1nUe6/ySC/5x8v/b1r1UH07NXXvr6t//g9/7Gf7F/cJzFlOXgOkKIVGxuCVBSJXW7kmhigHZBPbrby4J1l1RsniuCFlBiCDSlXdEtVCTt4IqKMgHqJYWkUOdl5BvptunpjbZX/mrRxrZ5my+nFPb3eXZqJ/tzmpXRBa6CIww8DDYFVs2CZztQHjiP8SCiEMoguYIowUStAgpxRK4WDH0aNmmzam822+v28nJ7ve23kjqlOoR+gPqTWSn7VsaaskC5yXp1MkgMwWsKUUwbR4iDBqjaoLy8HJpl6jex7du+XrebZWpq1Gu0DZoNmjXgIQEfpw3gzgKnu7Wz3u12+Jm5dvpzPdi/gO+3vvGN8iA7e+WFr//+H/7et/76/uk9DT7LlLbRGWIDISYRVjxX1GOAZxHb2/yTT/FVVhHS26xzGpKmIfReAmnRIV902YeXqXnc3tRYXm/S+VOO/ahu94bu4Sg/fXh19NAdvjTh2cJNMpqYmCdvo2MSpZhYCUokmmuakoHHZMDcy0zEeuUEhvLuqxn8jG8T0S2GdtVvNs11vbxpPqqHtdrBuiZk5K2LrhBrg8309j8ELMEqjLKhZxMtQYigBjBCu73ZLCjrPa9XvG152+hqE2+umm65issrf7mS7QbtBu0a3QZNj7gLP+0WWc+s8WdZBMs7+rjDHT4nOecX8/2jr31xb+5euXf6N3/7d1/99l+rjh7ATbKikEGECZmFdbTbt2uXeKxg4mdJoUqaSGNKIXFk15AJDW1qur4OzXV/fklh0ZWbzUl/dWyqk6M0O1udPDzM7mW+CqlIpaioRGgwlJwkCtCYJY6pIFgiQ2BlIbYKmzSDGigDtMOnylBSvU0BUuJIiESJd4qDApDYVB6FZJ/mu9k+2dSPY1pa6ohAtjTVJI4Kn2XeUDCUXKbshAzYAlAG5TbLM1hLRGwNyCighskwYHbBrZ0fR0VIuF2F1dXQLbmt7abRm2W/vtn0q3W4vh5ullSvtV6jXqJbYRggO8ttfff3N7uXLbD6/CSuX8D3r7/y9shlR6b4+uELf/rwq+Xx2SqDXTTw8SfJ/VBzqeZ1lklWueneKrM2xSIr83JGkyHLuG07eN4LtD+0M/F7s9Fs3uTToThgOqT94cBOs9ZtevTWEBCZkRNHTQmqrIUySUwqn+YLtUwGzMpElEEziBV1H29vqaRqoO75CiBlRCLPFA2iIhEio3MGIIIlZN+3fdelvtWmlSf9Mn+kxXnql5fjzVPqL1mX1TgZ0zMJGSujCYpMbDIZ1JapmA3jsZ9XNsu8Jcoy6zJrS+LbTRlVjYqqqAqLSFKkhAQSqB96FWzOzdClrkW3cas6rZbd8mZVLxfh5opu1nJxpasVUgO/QmrvDLkauAEMAbhN89s9ua2/unspn73+feVsNC1GVfnqg1e+8OIr+9k8y8eeOJ/P7ORwdvKgOjYHWVnMCip4HqzLMk1gZUpMuiv6cJ81rpQlgRJpYo3GKLMoBbJCNIgOESGxCPWqQiBWm9QSKRnS24IgAzW35Qy3e9zlu1qxZ8pKgXRb5PVsVkAkCkzBQBMSIRh0GRpDA3OE6cheAAuk6LWvEerUb327Wfv3Y3a9rq7Ppxf/rkQ94mGSaVWIVn0agUYjyZizJHkm1URGB8O01L0p8pkUR3BjIQcokklEgSAJSWKMmpLuMgUkIYn4FiwxDtG3Nkb1A0myhvO6puV1e3W+WFxdDIt1uFmFp9fSLE1bp2aFYQPdAjXQ0q3H+zalUz/OA9TP5PvGqy9yIeOxfeuVl37rS2+9ePLAiC1H0+rkXnmwl88m5WycR5OTIWJKhgBKRMJkkhBUYfCpeqmddIkHJdUA8Swimrjrx14Uqugl8zThYFJ0gZ1kJD2rUqYpUzhIBs2AHJr/FflGA09oMx4MBSJD2TXwFGml2jc0DOwHE2rpNu1w0clHTXFVj24e6dVPs+FJNW6+aoYjE6iAFmRzF0pej6F5EUZZqAodTcN8lsYHsZxpOVFXRnKBKIBFJAYNiaJKipBI0Wvf7qzJSGaIXRkHG7yq6tChrbVrue+G9bJrVtvmZtFf3WCzkvVCF1doNwi7PU5bYKDbWdvfJYZ9Pt/XHrhKpnv29dfOvvF7v318cpLZ8uDkqDg4q20+jAoZlUKmBxrFhkaC3V+YpH4VtHPSutDw0Axh69Oq9x/edNu6X2269TK224fyeD8Neya7P9s7Go33x3ywr/OzrLg/klOHgxhzKyawS8ziSUVHKmNBiTiDjKDFL+T7s7Ym4TbjmhAVgTAY9ZAu48GyJyK4G6Ib0pWkTcc+ahLbegpb6Vd9f9Wkx0N+WRfXl3T5rg1Xo+7Rvly/UIWXdRgXyiPjR1kobD0y3chiXIVx2U1mYXoo0z2enaV86jkfyHggqQnJSiIPSkLilQb1HWKIol4TpZj3fYqpFcHQwQ8m+awbdL1sVzeb7WIx3FzL9bVeXcvqCu0aoYY2hFZvd6Ie9Dmvy2fy/X8Byq0OeLAQrR4AAAAASUVORK5CYII=)';
  add('caustic','Chromatic Caustic','混合光效','Think with AI','spark','#81c8ff',sean,'短促的冷暖折射在上下沿错位游走，光心发白，两侧逐渐散开。',`
.$ {border:1px solid transparent;background:linear-gradient(#090810,#08070d) padding-box,conic-gradient(from 45deg,#676eed 0deg,#75ffdf 12deg,#f8be6c 23deg,#70323a 33deg,#25202c 53deg 179deg,#62495e 190deg,#2e2944 211deg,#16121c 250deg 354deg,#676eed) border-box;box-shadow:inset 0 1px 5px #afa3ff14,2px -1px 6px #8775ff16}
.$::before,.$::after {content:"";position:absolute;height:2px;width:var(--lumen-pool,100%);left:50%;translate:-50% 0;top:-1px;
 background-image:linear-gradient(90deg,color-mix(in srgb,var(--glow) 42%,#808080),color-mix(in srgb,#f4b66d 42%,#808080)),${upperSpectrum};
 background-blend-mode:soft-light;background-size:100% 100%,6000% 100%;mask-image:linear-gradient(90deg,transparent,#000 6% 94%,transparent);
 filter:drop-shadow(0 0 2px var(--glow));animation:$-refract var(--speed) steps(59,end) infinite}
.$::after {top:auto;bottom:-1px;background-image:linear-gradient(90deg,color-mix(in srgb,var(--glow) 42%,#808080),color-mix(in srgb,#f4b66d 42%,#808080)),${lowerSpectrum}}
@keyframes $-refract {from{background-position:0 0,0% 0}to{background-position:0 0,100% 0}}`);
  return list;
})();
