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
    aurora: ['#ff82e7', 3.8, 30], prism: ['#8af4ff', 3.8, 28],
    gilt: ['#76522c', 3.8, 9], tide: ['#148f9c', 6, 24],
    ember: ['#391712', 2.8, 13], nebula: ['#6e51c7', 7, 24],
    horizon: ['#20558e', 3.8, 13], ripple: ['#442443', 3, 24],
    comet: ['#33505c', 2.3, 13], bracket: ['#122219', 2, 3],
    filament: ['#281b25', 2.8, 8], radar: ['#142b24', 2.8, 25],
    foil: ['#8196af', 3.8, 24], scanner: ['#302442', 2.5, 6],
    satin: ['#552539', 5, 18], afterglow: ['#271322', 5, 8],
    cathode: ['#202f20', 2.4, 4], starlit: ['#493364', 1.8, 28],
    meteor: ['#182237', 2.9, 13],
    spectrum: ['#eea7c4', 4, 25], dichroic: ['#8c72b9', 3.8, 13],
    halo: ['#a96629', 2.7, 25], intelligence: ['#8798ff', 3.6, 17],
    eclipse: ['#26354e', 4.3, 30]
  };
  const borderLibrary = 'https://codefronts.com/components/css-glowing-border-buttons/';
  const gradientLibrary = 'https://codefronts.com/components/css-gradient-buttons/';
  const workReferences = {
    prism: borderLibrary + 'rotating-rainbow-gradient-glowing-border-button/',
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
    const css = `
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
.$:is(:hover,:focus-visible) { filter: brightness(1.2); transform: translateY(-2px); }
.$:focus-visible { outline: 2px solid white; outline-offset: 5px; }
.$:active { transform: scale(.97); }
${rules.trim()}
.$ { border-radius:var(--lumen-radius); }
@media (prefers-reduced-motion: reduce) {
  .$, .$::before, .$::after, .$ svg, .$ span { animation: none !important; transition: none !important; }
}`.trim().replaceAll('$', cls);
    const html = `<button type="button" class="${cls}">\n  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[icon]}</svg>\n  <span class="lumen-label">${label}</span>\n</button>`;
    list.push({ id, name, category, label, css, html, source:workReferences[id] || sources[source], description, primary:color, secondary, speed, radius });
  }
  add('aurora', 'Aurora Drift', '内部氛围光', 'Aurora', 'spark', '#a783ff', 'radial', '紫色极光从底边漫入，冰蓝和玫红光团在按钮内交错。', `
.$ { overflow:hidden; border-color:#d7b3ffb8; border-radius:30px; background:#281149; box-shadow:0 0 19px #9639fc55,inset 0 1px 5px #eed8ff61; text-shadow:0 1px 5px #280b49; }
.$::before { content:""; position:absolute; inset:-60% -32%; background:radial-gradient(ellipse at 24% 90%,#ff82e7 2%,transparent 47%),radial-gradient(ellipse at 70% 89%,#93c6ff 3%,transparent 41%),radial-gradient(ellipse at 52% 85%,var(--glow) 4%,transparent 50%),radial-gradient(ellipse at 80% 32%,#5930ac,transparent 51%); animation:$-drift var(--speed) ease-in-out infinite alternate; }
@keyframes $-drift { to { transform:translate(-7%,-8%) rotate(-9deg) scale(1.12); } }`);
  add('prism', 'Prism Orbit', '描边光边', 'Prism Orbit', 'orbit', '#ff93da', 'prism', '多色光点沿封闭边缘旋转，中央保留暗色以衬托光边。', `
@property --$-angle { syntax:"<angle>"; initial-value:0deg; inherits:false; }
.$ { border:2px solid transparent; border-radius:28px; background:linear-gradient(#18141e,#100e16) padding-box, conic-gradient(from var(--$-angle),#7b7cff,#8af4ff,#e4ffac,#ffba76,var(--glow),#7b7cff) border-box; box-shadow:-4px 0 14px #7066ff4a,4px 0 14px #ff639a35; animation:$-orbit var(--speed) linear infinite; }
@keyframes $-orbit { to { --$-angle:360deg; } }`);
  add('gilt', 'Gilded Sweep', 'Shimmer', 'Shine', 'sun', '#ffe0a1', 'sweep', '窄而亮的斜切镜面从琥珀色金属表面掠过。', `
.$ { overflow:hidden; color:#ffe8b8; border-radius:9px; border-color:#cba265; background:linear-gradient(165deg,#76522c,#503216 48%,#29180c 49%,#5d3c20); box-shadow:inset 0 1px 2px #ffdda385,0 0 20px #df93252d; }
.$::before { content:""; position:absolute; inset:-100% 0; background:linear-gradient(105deg,transparent 34%,#ffe3ac13 40%,var(--glow) 46%,#ffe3ac14 49%,transparent 55%); animation:$-shine var(--speed) ease-in-out infinite; }
@keyframes $-shine { 0%,15% { transform:translateX(-85%); } 70%,100% { transform:translateX(95%); } }`);
  add('tide','Tidal Glass','内部氛围光','Tidal Glass','wave','#64efd8','radial','两层扁圆水光从底部交替上浮，形成流动水线。',`
.$ { overflow:hidden; background:#0c363b; border-color:#64efd888; border-radius:24px; }
.$::before,.$::after { content:""; position:absolute; width:150%; height:160%; border-radius:42%; top:57%; left:-23%; background:#148f9c; animation:$-roll 6s linear infinite; }
.$::after { top:71%; background:var(--glow); opacity:.65; animation-direction:reverse; }
@keyframes $-roll { to { transform:rotate(360deg); } }`);
  add('ember','Ember Well','内部氛围光','Ignite','ray','#ff9a4e','glow','中心暖光周期性聚拢，按钮四角维持暗红色。',`
.$ { overflow:hidden; border-color:#a9573f; background:#391712; }
.$::before { content:""; position:absolute; inset:-70% -12%; background:radial-gradient(ellipse at 50% 77%,var(--glow),#cc4b1844 37%,transparent 63%); animation:$-breathe 2.8s ease-in-out infinite alternate; }
@keyframes $-breathe { to { transform:scale(.6); opacity:.6; } }`);
  add('nebula','Nebula Core','内部氛围光','Nebula','star','#b995ff','radial','按钮内部的星云围绕偏心轴缓慢转动。',`
.$ { overflow:hidden; background:#150e2d; border-color:#a58bcb; border-radius:24px 7px; }
.$::before { content:""; position:absolute; width:170px; aspect-ratio:1; background:conic-gradient(from 50deg,#241744,var(--glow),#30214d,#6e51c7,#180a2c); border-radius:44%; filter:blur(8px); animation:$-spin 7s linear infinite; }
@keyframes $-spin { to { transform:rotate(360deg); } }`);
  add('horizon','Blue Horizon','内部氛围光','Horizon','sun','#79d5ff','glow','冰蓝色地平线从底部升起，在深蓝表面留下窄光带。',`
.$ { overflow:hidden; background:#11243d; border-color:#4581b7; }
.$::before { content:""; position:absolute; width:140%; height:90%; top:76%; border-radius:50%; background:#20558e; border-top:2px solid var(--glow); box-shadow:0 -4px 13px #61b3ff; animation:$-rise var(--speed) ease-in-out infinite alternate; }
@keyframes $-rise { to { transform:translateY(-30%); } }`);
  add('ripple','Echo Bloom','内部氛围光','Bloom','wave','#e8a3ed','radial','同心光环从按钮中心向内壁扩散。',`
.$ { overflow:hidden; background:#442443; border-color:#bb84b4; border-radius:24px; }
.$::before { content:""; position:absolute; width:40px; height:40px; border-radius:50%; border:2px solid var(--glow); box-shadow:0 0 0 8px #e8a3ed30,0 0 0 11px #e8a3ed50; animation:$-echo 3s ease-out infinite; }
@keyframes $-echo { from { transform:scale(.3); opacity:.8; } to { transform:scale(3.4); opacity:0; } }`);
  add('comet','Comet Rail','描边光边','Comet','ray','#78eeff','prism','青白彗尾依次掠过四条边，尾端渐隐。',`
@property --$-angle { syntax:"<angle>"; initial-value:35deg; inherits:false; }
.$ { border:2px solid transparent; background:linear-gradient(#0d252e,#101a22) padding-box,conic-gradient(from var(--$-angle),#33505c 62%,var(--glow) 89%,white 92%,#33505c 94%) border-box; animation:$-track 2.3s linear infinite; }
@keyframes $-track { to { --$-angle:395deg; } }`);
  add('bracket','Corner Signal','描边光边','Signal','gem','#aafb9a','prism','两道发亮的直角标记沿边框相向收拢。',`
.$ { background:#122219; border-color:#344b3a; border-radius:3px; }
.$::before,.$::after { content:""; position:absolute; width:17%; height:38%; border:2px solid var(--glow); animation:$-lock 2s ease-in-out infinite alternate; }
.$::before { top:-2px; left:-2px; border-width:2px 0 0 2px; } .$::after { bottom:-2px; right:-2px; border-width:0 2px 2px 0; }
@keyframes $-lock { to { width:37%; height:56%; filter:drop-shadow(0 0 4px var(--glow)); } }`);
  add('filament','Twin Filament','描边光边','Filament','ray','#ffb1ca','prism','平行的上下灯丝沿相反方向横移，转折处保留暗角。',`
.$ { overflow:hidden; border-color:#654451; background:#281b25; border-radius:8px; }
.$::before,.$::after { content:""; position:absolute; width:65%; height:2px; background:linear-gradient(90deg,transparent,var(--glow),white,transparent); animation:$-pass 2.8s ease-in-out infinite alternate; }
.$::before { top:0; } .$::after { bottom:0; animation-direction:alternate-reverse; }
@keyframes $-pass { from { transform:translateX(-55%); } to { transform:translateX(55%); } }`);
  add('radar','Radar Frame','描边光边','Radar','orbit','#9bddbf','prism','外框缓缓脱离按钮并淡出，如从边缘发出的回声。',`
.$ { border-radius:25px; color:#c9f7dc; background:#142b24; }
.$::after { content:""; position:absolute; inset:-1px; border:1px solid var(--glow); border-radius:inherit; animation:$-expand 2.8s ease-out infinite; }
@keyframes $-expand { from { transform:scale(1); opacity:.85; } to { transform:scale(1.2,1.65); opacity:0; } }`);
  add('foil','Liquid Foil','Shimmer','Liquid Foil','gem','#d6e6ff','shine','银箔上的反射带连续变宽、变窄，呈现液态金属质感。',`
.$ { border-color:#dbe7f7; color:#192137; background:linear-gradient(115deg,#79889f 0%,#e4edfa 23%,#92a6be 41%,var(--glow) 48%,#8196af 59%,#d3dfee 80%); background-size:240% 100%; animation:$-foil var(--speed) ease-in-out infinite alternate; border-radius:24px; }
@keyframes $-foil { to { background-position:100% 0; } }`);
  add('scanner','Violet Scan','Shimmer','Scan','wave','#d79aff','sweep','水平扫描线沿垂直方向往返，穿过紫色玻璃。',`
.$ { overflow:hidden; background:repeating-linear-gradient(0deg,#251a38 0 2px,#302442 2px 3px); border-color:#84629c; border-radius:6px; }
.$::after { content:""; position:absolute; left:0; right:0; height:1px; top:0; background:var(--glow); box-shadow:0 -4px 11px 3px #b66af788; animation:$-scan 2.5s ease-in-out infinite alternate; }
@keyframes $-scan { to { top:100%; } }`);
  add('satin','Satin Fold','Shimmer','Satin','wave','#ffacc7','shine','数条宽窄不一的绸缎高光从玫瑰色表面滑过。',`
.$ { border-color:#d492a8; background:repeating-linear-gradient(121deg,#552539 0 20px,#8c435d 28px,var(--glow) 34px,#89455f 38px,#60283d 46px); background-size:230% 100%; text-shadow:0 1px 4px #3b0b25; animation:$-fold 5s ease-in-out infinite alternate; border-radius:18px 6px; }
@keyframes $-fold { to { background-position:100% 0; } }`);
  add('afterglow','Neon Afterglow','霓虹','Afterglow','ray','#ff79ce','neon','粉色霓虹灯管与文字在短暂闪烁后一起恢复亮度。',`
.$ { color:var(--glow); background:#271322; border:2px solid var(--glow); border-radius:8px; text-shadow:0 0 7px var(--glow); box-shadow:0 0 5px var(--glow),inset 0 0 8px #ff66b977,0 0 20px #ff4cbd60; animation:$-blink 5s linear infinite; }
@keyframes $-blink { 70%,75%,78%,100% { opacity:1; } 72%,77% { opacity:.65; } }`);
  add('cathode','Cathode Glow','霓虹','Cathode','ray','#9dff67','neon','荧光绿字符在栅格底纹上呼吸，模拟显像管的余辉。',`
.$ { border-radius:4px; border-color:#52713e; color:var(--glow); font-family:ui-monospace,monospace; background:repeating-linear-gradient(0deg,#18271a 0 2px,#202f20 2px 4px); }
.$ span { animation:$-phosphor 2.4s ease-in-out infinite alternate; }
@keyframes $-phosphor { to { text-shadow:0 0 3px #edffe9,0 0 10px var(--glow),0 0 18px var(--glow); } }`);
  add('starlit','Starlit Dust','Sparkle','Starlight','spark','#e7c8ff','stars','四角星和微小星尘在文字两旁错落闪现。',`
.$ { overflow:hidden; padding-inline:1.8em; border-radius:28px; background:linear-gradient(135deg,#493364,#261937); border-color:#9677ad; }
.$::before,.$::after { position:absolute; content:"✦"; color:var(--glow); font-size:13px; animation:$-twinkle 1.8s ease-in-out infinite alternate; }
.$::before { left:8%; bottom:8%; } .$::after { right:6%; top:8%; font-size:9px; animation-delay:-1.2s; }
@keyframes $-twinkle { to { transform:rotate(45deg) scale(.35); opacity:.35; } }`);
  add('meteor','Meteor Trail','Sparkle','Meteor','star','#b6e6ff','stars','一颗流星拖着尖细尾迹穿过按钮上半部。',`
.$ { overflow:hidden; background:#182237; border-color:#607d9e; }
.$::after { content:""; position:absolute; width:35%; height:2px; top:25%; left:-40%; background:linear-gradient(90deg,transparent,var(--glow),white); border-radius:100%; box-shadow:0 0 5px #93c9ff; animation:$-meteor 2.9s ease-in infinite; }
@keyframes $-meteor { 0%,20% { transform:translate(0,-10px) rotate(15deg); } 68%,100% { transform:translate(430%,24px) rotate(15deg); } }`);
  add('spectrum','Spectrum Flow','彩虹渐变','Spectrum','wave','#9ce2f4','wave','柔和彩谱横向连续循环，整个按钮表面一同变色。',`
.$ { color:#282336; border-color:#e7d8f2; border-radius:25px; background:linear-gradient(90deg,#eea7c4,#f5c199,#d6e6ab,var(--glow),#bbafea,#eea7c4); background-size:200% 100%; animation:$-spectrum 4s linear infinite; }
@keyframes $-spectrum { to { background-position:200% 0; } }`);
  add('dichroic','Dichroic Glass','彩虹渐变','Dichroic','gem','#66e5ce','wave','带有虹彩的棱镜切面在按钮内倾转，形成锐利交界。',`
.$ { overflow:hidden; background:#252957; border-color:#bfc4ef; }
.$::before { content:""; position:absolute; inset:-80% -20%; background:conic-gradient(from 25deg at 53% 52%,#7e69a6 0 20%,#595e96 20% 45%,#558d94 45% 60%,var(--glow) 60% 74%,#8c72b9 74%); animation:$-tilt var(--speed) ease-in-out infinite alternate; }
@keyframes $-tilt { to { transform:rotate(17deg) translateX(5%); } }`);
  add('halo','Solar Halo','混合光效','Solar Halo','sun','#ffbf75','glow','按钮内侧的暖光向外投射成椭圆光池。',`
.$ { color:#ffe3ac; border-color:#cd975d; border-radius:25px; background:radial-gradient(ellipse at 50% 110%,#a96629,#3c251b 75%); }
.$::after { content:""; position:absolute; inset:auto 10% -16px; height:9px; border-radius:50%; background:var(--glow); filter:blur(8px); animation:$-pool 2.7s ease-in-out infinite alternate; }
@keyframes $-pool { to { opacity:.38; transform:scaleX(.63); } }`);
  add('intelligence','Iridescent Aura','混合光效','Imagine','spark','#ec94f1','wave','多色内阴影与边缘外的弥散光同步换位，呈现智能助手风格的柔光。',`
.$ { background:#262234; border:1px solid #e5caff; border-radius:17px; box-shadow:inset 5px 2px 12px #7e6dc8,inset -5px -3px 12px #ba747d,-4px 1px 16px #9980fb88,5px 1px 16px #ef929a73; animation:$-aura 3.6s ease-in-out infinite alternate; }
@keyframes $-aura { to { box-shadow:inset -5px -2px 13px #767fd1,inset 5px 3px 12px #b77099,4px 0 17px #8798ff88,-5px 0 16px var(--glow); } }`);
  add('eclipse','Lunar Eclipse','混合光效','Eclipse','orbit','#9cbdff','glow','一道新月形反光横移，背光从按钮的另一侧溢出。',`
.$ { border-color:#8da4cc; border-radius:30px; background:linear-gradient(100deg,#26354e,#151a28 68%); box-shadow:inset 5px 0 6px #b7d3ffb3,-4px 0 12px #8aafff62; animation:$-eclipse 4.3s ease-in-out infinite alternate; }
@keyframes $-eclipse { to { box-shadow:inset -6px 0 7px var(--glow),5px 0 17px #8aafff81; } }`);
  return list;
})();
