// Optical studies of the four linked demos. Each recipe exports only its own markup and styles.
const edgeStudies = (() => {
  const ids = ['horizonlight','prismhome', 'liquidsend', 'grainshift', 'shieldbloom', 'risingmotes'];
  const ring = id => id === 'prismhome' || id === 'liquidsend';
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
      return '<i class="ls-optics">'+slices+'</i>';
    }
    const layers = id==='risingmotes' ? motes() : '<b class="ls-fluid ls-first"></b><b class="ls-fluid ls-second"></b>';
    return '<i class="ls-zone" aria-hidden="true"><b class="ls-axis">'+layers+'</b></i>';
  }
  function sampledRing(id) {
    const homeRing=id==='prismhome';
    const {colors,rows}=rimProfiles[id];
    const ink=colors.map((hex,i)=>{
      const rgb=hex.match(/../g).map(byte=>parseInt(byte,16));
      const warm=homeRing && rgb[0]>rgb[2]+10;
      const anchor=homeRing?(warm?[255,204,128]:[121,221,255]):Math.max(...rgb)<142?[53,53,56]:[236,235,247];
      const darkMetal=!homeRing && Math.max(...rgb)<142;
      const key=warm||darkMetal?'--lumen-secondary':'--glow';
      const channels=rgb.map((c,j)=>`calc(${c} + (${'rgb'[j]} - ${anchor[j]}) * .62)`);
      return `--ls-ink-${i}:rgb(from var(${key}) ${channels.join(' ')});`;
    }).join('\n');
    const films=rows.map((row,i)=>{
      const stops=Array.from(atob(row),byte=>'var(--ls-ink-'+byte.charCodeAt(0)+')');
      return `.$ .ls-slice:nth-child(${i+1}) {background-image:conic-gradient(from var(--lumen-direction,0deg),${stops.concat(stops[0]).join(',')});animation-delay:calc(var(--speed) * ${i/rows.length-1})}`;
    }).join('\n');
    const interval=100/rows.length;
    return `
.$ .ls-optics {position:absolute;inset:0;box-sizing:border-box;display:block;border-radius:inherit;isolation:isolate;padding:var(--lumen-rim,1.5px);
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;${ink}}
.$ .ls-slice {position:absolute;inset:0;border-radius:inherit;opacity:0;mix-blend-mode:plus-lighter;animation:$-profile var(--speed) linear infinite}
@keyframes $-profile {0%,100%{opacity:1}${interval}%,${100-interval}%{opacity:0}}
@media(prefers-reduced-motion:reduce){.$ .ls-slice{animation:none!important;opacity:0}.$ .ls-slice:first-child{opacity:1}}
${films}`;
  }
  // The source edge and the emitter rotate together; the button and its caption stay upright.
  const field = `
.$ {overflow:hidden}
.$ .ls-zone {position:absolute;inset:0;overflow:hidden;pointer-events:none;container-type:size}
.$ .ls-axis {--a:var(--lumen-direction,0deg);position:absolute;display:block;left:calc(50% - 50% * sin(var(--a)));top:calc(50% + 50% * cos(var(--a)));width:calc(100cqw * abs(cos(var(--a))) + 100cqh * abs(sin(var(--a))));height:var(--lumen-depth,48%);transform-origin:50% 100%;transform:translate(-50%,-100%) rotate(var(--a));container-type:size}
`;
  function fluid(id){
    const frames=96,cols=12,rows=8;
    const phases=Array.from({length:frames},(_,i)=>
      `${(i/frames*100).toFixed(6)}%{mask-position:${i%cols/(cols-1)*100}% ${Math.floor(i/cols)/(rows-1)*100}%}`
    ).join('');
    const pigment=id==='grainshift'?`
.$ .ls-fluid {animation-name:$-advection,$-pigment}
.$ .ls-second {animation-name:$-advection,$-undertone}
@keyframes $-pigment {0%,100%{background-color:hsl(from var(--glow) calc(h - 158) 64 58)}25%{background-color:hsl(from var(--glow) calc(h + 116) 75 55)}50%{background-color:var(--glow)}75%{background-color:hsl(from var(--glow) calc(h + 42) 78 63)}}
@keyframes $-undertone {0%,100%{background-color:hsl(from var(--lumen-secondary) calc(h - 141) 85 64)}25%{background-color:#f59a73}50%{background-color:var(--lumen-secondary)}75%{background-color:#ca81f8}}`:'';
    return field+`
.$ .ls-axis {mask-image:linear-gradient(to bottom,transparent,#000 16%,#000 calc(100% - 2px),transparent)}
.$ .ls-fluid {position:absolute;inset:0;display:block;background-color:var(--glow);mask-size:1200% 800%;mask-repeat:no-repeat;animation:$-advection var(--speed) steps(1,end) infinite}
.$ .ls-first {mask-image:url(${fluidMasks[id][0]})}
.$ .ls-second {background-color:${id==='shieldbloom'?'color-mix(in srgb,var(--lumen-secondary) 65%,#fff2fd)':'var(--lumen-secondary)'};mask-image:url(${fluidMasks[id][1]})}
@keyframes $-advection {${phases}100%{mask-position:0% 0%}}
${pigment}
`+(id==='grainshift'?' .$ .ls-fluid {animation-duration:var(--speed),var(--speed);animation-timing-function:steps(1,end),ease-in-out;animation-iteration-count:infinite,infinite}':'');
  }
  const dust = field+`
.$ .ls-axis::before {content:"";position:absolute;inset:0;background:radial-gradient(ellipse 54% 49% at 50% 110%,color-mix(in srgb,var(--glow) 47%,transparent),transparent 98%)}
.$ .ls-mote {--on:clamp(0,var(--lumen-count,28) - var(--n),1);display:block;position:absolute;left:var(--x);top:100%;width:var(--diam);height:var(--diam);border-radius:50%;background:var(--glow);box-shadow:0 0 3px var(--glow);animation:$-ascend var(--speed) linear calc(var(--delay)*var(--speed)) infinite}
.$ .ls-mote:nth-child(3n) {background:var(--lumen-secondary);box-shadow:0 0 2px var(--lumen-secondary)}
@keyframes $-ascend {0%{opacity:0;transform:translate(0,1px) scale(.55)}16%{opacity:var(--on)}48%{opacity:calc(var(--on)*.85);transform:translate(calc(var(--drift)*.36),calc(var(--rise)*-.49)) scale(1)}100%{opacity:0;transform:translate(var(--drift),calc(-1*var(--rise))) scale(.32)}}
`;
  const reduced = '\n@media(prefers-reduced-motion:reduce){.$ .ls-axis * {animation:none!important}.$ .ls-mote {opacity:calc(var(--on)*.7);transform:translateY(calc(var(--rise)*var(--delay)))}}';
  return {ids,ring,surface,css:id=>(ring(id)?sampledRing(id):id==='risingmotes'?dust:fluid(id))+reduced};
})();
