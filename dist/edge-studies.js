// Optical studies of the four linked demos. Each recipe exports only its own markup and styles.
const edgeStudies = (() => {
  const ids = ['prismhome', 'liquidsend', 'grainshift', 'shieldbloom', 'risingmotes'];
  const ring = id => id === 'prismhome' || id === 'liquidsend';
  const home = '<path fill="currentColor" d="M2 11.1 12 2l10 9.1-1.7 1.8-1.7-1.5V22h-5.1v-7.4h-3V22H5.4V11.4l-1.7 1.5z"/>';
  const arrow = '<path d="M12 20V4m-6.8 6.8L12 4l6.8 6.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>';
  function motes() {
    let seed = 977;
    function random() {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return seed / 4294967296;
    }
    return Array.from({length:44},(_,n)=>{
      const x=(random()+random())*48+2;
      const travel=20+random()**1.4*80;
      const size=(.7+random()**1.7*1.5).toFixed(2);
      const style='--n:'+n+';--x:'+x.toFixed(1)+'%;--rise:'+travel.toFixed(1)+'cqh;--drift:'+((random()-.5)*13).toFixed(1)+'px;--delay:'+(-random()).toFixed(3)+';--diam:'+size+'px';
      return '<b class="ls-mote" style="'+style+'"></b>';
    }).join('');
  }
  function surface(id) {
    if(ring(id)){
      // Only the two neighbouring light profiles are visible between measured phases.
      const slices=rimProfiles[id].rows.map(()=>'<b class="ls-slice"></b>').join('');
      return '<i class="ls-medal" aria-hidden="true"><b class="ls-optics">'+slices+'</b><b class="ls-face"><svg viewBox="0 0 24 24">'+(id==='prismhome'?home:arrow)+'</svg></b></i>';
    }
    const layers = id==='grainshift' ? ['cobalt','ruby','iris','citrus'].map(s=>'<b class="ls-film ls-'+s+'"></b>').join('') : id==='risingmotes' ? motes() : '<b class="ls-bloom"></b>';
    return '<i class="ls-zone" aria-hidden="true"><b class="ls-axis">'+layers+'</b></i>';
  }
  function sampledRing(id) {
    const homeRing=id==='prismhome';
    const {colors,rows}=rimProfiles[id];
    const ink=colors.map((hex,i)=>{
      const rgb=hex.match(/../g).map(byte=>parseInt(byte,16));
      const warm=homeRing && rgb[0]>rgb[2]+10;
      const anchor=homeRing?(warm?[255,204,128]:[121,221,255]):[236,235,247];
      const key=warm?'--lumen-secondary':'--glow';
      const channels=rgb.map((c,j)=>`calc(${c} + (${'rgb'[j]} - ${anchor[j]}) * .62)`);
      return `--ls-ink-${i}:rgb(from var(${key}) ${channels.join(' ')});`;
    }).join('\n');
    const films=rows.map((row,i)=>{
      const stops=Array.from(atob(row),byte=>'var(--ls-ink-'+byte.charCodeAt(0)+')');
      return `.$ .ls-slice:nth-child(${i+1}) {background-image:conic-gradient(from var(--lumen-direction,0deg),${stops.concat(stops[0]).join(',')});animation-delay:calc(var(--speed) * ${i/rows.length-1})}`;
    }).join('\n');
    const interval=100/rows.length;
    const base=`
.$ {padding:.25em 1.15em .25em .3em;gap:.72em;min-height:3.2em;color:#f2f1f0;font-weight:510;letter-spacing:-.015em;border-width:1px}
.$ > svg {display:none}
.$ .ls-medal {position:relative;display:block;flex:none;width:2.58em;height:2.58em;border-radius:50%;isolation:isolate;${ink}}
.$ .ls-optics,.$ .ls-slice {position:absolute;inset:0;display:block;border-radius:50%}
.$ .ls-optics {background:#060609;isolation:isolate}
.$ .ls-slice {opacity:0;mix-blend-mode:plus-lighter;animation:$-profile var(--speed) linear infinite}
.$ .ls-face {position:absolute;inset:var(--lumen-rim);z-index:1;border-radius:50%;display:grid;place-items:center}
.$ .ls-face svg {width:45%;height:45%;display:block}
@keyframes $-profile {0%,100%{opacity:1}${interval}%,${100-interval}%{opacity:0}}
@media(prefers-reduced-motion:reduce){.$ .ls-slice{animation:none!important;opacity:0}.$ .ls-slice:first-child{opacity:1}}
${films}`;
    if(homeRing)return base+`
.$ {background:linear-gradient(165deg,#202021,#161617);border-color:#29292c;box-shadow:inset 0 1px #ffffff0c}
.$ .ls-slice::before {content:"";position:absolute;inset:-.05em;border-radius:inherit;background-image:inherit;filter:blur(.16em);opacity:.72}
.$ .ls-face {background:linear-gradient(152deg,#3c3939e0,#222023f1 48%,#18171bf0);color:#e3e2e1;box-shadow:inset .05em .05em .22em #ffffff18}
.$ .ls-face svg {filter:drop-shadow(0 1px 2px #0009)}
`;
    return base+`
.$ {padding:.24em .28em .24em 1.25em;background:#030304;border-color:#171719;color:#b9b9bd;gap:.95em}
.$ .ls-medal {order:1}
.$ .ls-face {background:linear-gradient(180deg,var(--lumen-secondary),#121214 56%,#020203 90%);color:#77777c;box-shadow:inset 0 1px #ffffff12}
`;
  }
  // The source edge and the emitter rotate together; the button and its caption stay upright.
  const field = `
.$ {min-width:10em;min-height:3.35em;overflow:hidden;border:1px solid #35323e;background:linear-gradient(160deg,#171820,#0b0c12 65%);box-shadow:inset 0 1px #ffffff08}
.$ .ls-zone {position:absolute;inset:0;overflow:hidden;pointer-events:none;container-type:size}
.$ .ls-axis {--a:var(--lumen-direction,0deg);position:absolute;display:block;left:calc(50% - 50% * sin(var(--a)));top:calc(50% + 50% * cos(var(--a)));width:calc(100cqw * abs(cos(var(--a))) + 100cqh * abs(sin(var(--a))));height:var(--lumen-depth,48%);transform-origin:50% 100%;transform:translate(-50%,-100%) rotate(var(--a));container-type:size}
`;
  const diffuser = `
.$ .ls-axis::after {content:"";position:absolute;inset:0;pointer-events:none;opacity:.16;mix-blend-mode:soft-light;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='64'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.77' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='%23808080' filter='url(%23n)' d='M0 0h96v64H0z'/%3E%3C/svg%3E");mask-image:linear-gradient(transparent,#000 80%)}
`;
  const grain = field+diffuser+`
 .$ .ls-axis {mask-image:radial-gradient(ellipse 95% 96% at 63% 100%,#000 26%,#000d 58%,transparent 100%)}
.$ .ls-citrus::before {content:"";position:absolute;width:31%;height:170%;left:29%;top:28%;border-radius:50%;border:1px solid transparent;border-top-color:#faf8bb8c;transform:rotate(-13deg);filter:blur(.035em)}
.$ .ls-film {position:absolute;inset:0;display:block;background-size:110% 110%;animation-duration:var(--speed);animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.$ .ls-cobalt {background-image:radial-gradient(ellipse 30% 170% at 91% 100%,var(--lumen-secondary),transparent 78%),linear-gradient(153deg,#020211 21%,var(--glow) 65%,#07224d 86%);animation-name:$-cobalt}
.$ .ls-citrus {background-image:radial-gradient(ellipse 32% 135% at 47% 112%,hsl(from var(--glow) calc(h + -124) 60 9) 5%,hsl(from var(--glow) calc(h + -146) 52 21) 57%,hsl(from var(--glow) calc(h + -153) 48 48) 84%,transparent 101%),radial-gradient(ellipse 65% 135% at 49% 51%,hsl(from var(--lumen-secondary) calc(h + -121) 68 64) 30%,hsl(from var(--lumen-secondary) calc(h + -144) 100 64) 72%,hsl(from var(--lumen-secondary) calc(h + 177) 79 64) 100%);animation-name:$-citrus}
.$ .ls-ruby {background-image:radial-gradient(ellipse 50% 19% at 47% 70%,hsl(from var(--lumen-secondary) calc(h + -149) 100 71),hsl(from var(--glow) calc(h + 133) 62 44) 36%,transparent 83%),linear-gradient(135deg,hsl(from var(--glow) calc(h + 113) 79 15),hsl(from var(--glow) calc(h + 120) 69 47) 36%,hsl(from var(--glow) calc(h + 83) 72 7) 73%,hsl(from var(--glow) calc(h + 119) 74 38));animation-name:$-ruby}
.$ .ls-iris {background-image:radial-gradient(ellipse 20% 44% at 43% 62%,hsl(from var(--glow) calc(h + 38) 58 16) 48%,hsl(from var(--lumen-secondary) calc(h + 97) 46 65) 67%,transparent 83%),linear-gradient(145deg,hsl(from var(--glow) calc(h + 50) 64 22),hsl(from var(--lumen-secondary) calc(h + 95) 87 70) 42%,hsl(from var(--glow) calc(h + 51) 63 21) 74%,hsl(from var(--glow) calc(h + 57) 60 57));animation-name:$-iris}
@keyframes $-citrus {0%,13%,92%,100%{opacity:1;background-position:25% 65%}23%,80%{opacity:0;background-position:80% 20%}}
@keyframes $-ruby {0%,13%,35%,100%{opacity:0;background-position:0 55%}24%,26%{opacity:1;background-position:90% 45%}}
@keyframes $-cobalt {0%,22%,76%,100%{opacity:0;background-position:0 55%}36%,60%{opacity:1;background-position:85% 15%}}
@keyframes $-iris {0%,60%,92%,100%{opacity:0;background-position:95% 55%}73%,78%{opacity:1;background-position:25% 45%}}
`;
  const shield = field+diffuser+`
@property --$-hotspot {syntax:"<percentage>";inherits:true;initial-value:21%}
.$ {background:linear-gradient(154deg,#171a23,#0a0b12 72%);border-color:#383642}
.$ .ls-bloom {position:absolute;inset:-28% -4% 0;background:
 radial-gradient(ellipse 36% 27% at var(--$-hotspot) 99%,#fffbff 8%,#ffe4fe 38%,transparent 94%),
 radial-gradient(ellipse 44% 80% at var(--$-hotspot) 116%,color-mix(in srgb,var(--lumen-secondary) 80%,white) 14%,color-mix(in srgb,var(--lumen-secondary) 62%,transparent) 50%,transparent 98%),
 radial-gradient(ellipse 54% 79% at var(--$-hotspot) 114%,var(--lumen-secondary) 19%,color-mix(in srgb,var(--lumen-secondary) 79%,transparent) 48%,transparent 96%),
 radial-gradient(ellipse 92% 96% at calc(22% + var(--$-hotspot)*.56) 115%,var(--glow) 32%,color-mix(in srgb,var(--glow) 48%,transparent) 64%,transparent 100%);
 animation:$-breathe var(--speed) ease-in-out infinite}
.$ .ls-bloom::after {content:"";position:absolute;inset:0;background:repeating-linear-gradient(91deg,transparent 0 9%,#b7a5ff24 12%,transparent 16% 23%);mask:radial-gradient(ellipse 46% 63% at var(--$-hotspot) 103%,#000,transparent)}
@keyframes $-breathe {0%,100%{--$-hotspot:12%}10%{--$-hotspot:16%}38%{--$-hotspot:84%}50%{--$-hotspot:88%}60%{--$-hotspot:84%}88%{--$-hotspot:16%}}
`;
  const dust = field+`
.$ .ls-axis::before {content:"";position:absolute;inset:0;background:radial-gradient(ellipse 54% 49% at 50% 110%,color-mix(in srgb,var(--glow) 47%,transparent),transparent 98%)}
.$ .ls-mote {--on:clamp(0,var(--lumen-count,28) - var(--n),1);display:block;position:absolute;left:var(--x);top:100%;width:var(--diam);height:var(--diam);border-radius:50%;background:var(--glow);box-shadow:0 0 3px var(--glow);animation:$-ascend var(--speed) linear calc(var(--delay)*var(--speed)) infinite}
.$ .ls-mote:nth-child(3n) {background:var(--lumen-secondary);box-shadow:0 0 2px var(--lumen-secondary)}
@keyframes $-ascend {0%{opacity:0;transform:translate(0,1px) scale(.55)}16%{opacity:var(--on)}48%{opacity:calc(var(--on)*.85);transform:translate(calc(var(--drift)*.36),calc(var(--rise)*-.49)) scale(1)}100%{opacity:0;transform:translate(var(--drift),calc(-1*var(--rise))) scale(.32)}}
`;
  const reduced = '\n@media(prefers-reduced-motion:reduce){.$ .ls-medal,.$ .ls-axis * {animation:none!important}.$ .ls-film:not(.ls-cobalt){opacity:0}.$ .ls-mote {opacity:calc(var(--on)*.7);transform:translateY(calc(var(--rise)*var(--delay)))}}';
  const rules = {grainshift:grain,shieldbloom:shield,risingmotes:dust};
  return {ids,ring,surface,css:id=>(ring(id)?sampledRing(id):rules[id])+reduced};
})();
