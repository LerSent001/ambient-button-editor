// Optical studies of the four linked demos. Each recipe exports only its own markup and styles.
const edgeStudies = (() => {
  const ids = ['krakenscatter', 'prismhome', 'liquidsend', 'shieldbloom', 'risingmotes'];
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
  function bubbleCloud(count,seed,near){
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    return Array.from({length:count},()=>{
      const data={
        x: near ? random()*100 : (random()<.58 ? 20 : 69)+(random()+random()-1)*33,
        y: random()*100,
        phase: random()*360,
        radius: (near ? 2.1+random()*3.4 : .65+random()**2*1.6),
        orbit: 3+random()*(near?15:7),
        lift: 7+random()*22,
        light: .45+random()*.55
      };
      const units={x:'%',y:'%',phase:'deg',radius:'px',orbit:'cqw',lift:'cqh',light:''};
      const style=Object.entries(data).map(([k,v])=>'--kr-'+k+':'+v.toFixed(3)+units[k]).join(';');
      return '<b class="ls-bubble" style="'+style+'"></b>';
    }).join('');
  }
  function surface(id) {
    if(ring(id)){
      return '<i class="ls-optics"><b class="ls-plane"><b class="ls-reflector"><b class="ls-metal"></b><b class="ls-flare"></b></b></b></i>';
    }
    const layers = id==='krakenscatter'
      ? '<b class="ls-kraken-volume"></b><b class="ls-far">'+bubbleCloud(64,378,false)+'</b><b class="ls-bokeh">'+bubbleCloud(14,835,true)+'</b>'
      : id==='risingmotes' ? motes() : '<b class="ls-fluid"></b>';
    return '<i class="ls-zone" aria-hidden="true"><b class="ls-axis">'+layers+'</b></i>';
  }
  // Paint on a square optical plane, then fit it to the button so corner highlights
  // travel on the same continuous curve as those across the long edges.
  const rim = `
.$ {container-type:size}
.$ .ls-optics {position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;padding:var(--lumen-rim);
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;overflow:hidden;transform:translateZ(0)}
.$ .ls-plane {position:absolute;left:0;top:0;width:100cqw;height:100cqw;transform-origin:0 0;transform:scaleY(tan(atan2(100cqh,100cqw)))}
.$ .ls-reflector {position:absolute;inset:-22%}
.$ .ls-metal,.$ .ls-flare {position:absolute;inset:0;will-change:transform}
`;
  const refraction=rim+`
.$ .ls-optics {background:#17151e}
.$ .ls-metal {background:conic-gradient(from -35deg,#100e16 0deg,#26427a 16deg,var(--glow) 25deg,#fff8d8 36deg,var(--lumen-secondary) 46deg,#904d35 53deg,#281b21 64deg,#0e1016 91deg,#163879 110deg,var(--glow) 121deg,#7762c1 132deg,#473167 139deg,#13111a 153deg,#261b22 183deg,#a96149 201deg,#fff0c0 213deg,var(--glow) 224deg,#314889 237deg,#211731 252deg,#131017 286deg,#4c345e 312deg,#588da3 321deg,#251e2c 338deg,#100e16);animation:$-refract var(--speed) ease-in-out infinite}
.$ .ls-flare {background:conic-gradient(from -42deg,transparent 0deg,#ffedaf00 18deg,var(--glow) 37deg,#fffee7 56deg,#fff8da 82deg,var(--lumen-secondary) 99deg,#af6b80 108deg,#7d85bc 115deg,transparent 129deg 173deg,#c39ae8 193deg,#ffe9b6 213deg,transparent 244deg 360deg);animation:$-caustic var(--speed) ease-in-out infinite}
@keyframes $-refract {0%,100%{transform:rotate(calc(var(--lumen-direction,0deg) + -9deg))}52%{transform:rotate(calc(var(--lumen-direction,0deg) + 28deg))}}
@keyframes $-caustic {0%,100%{transform:rotate(calc(var(--lumen-direction,0deg) + -22deg));opacity:.08}50%{transform:rotate(calc(var(--lumen-direction,0deg) + 31deg));opacity:.98}}
`;
  const liquid=rim+`
.$ .ls-optics {--silver:var(--glow);--steel:var(--lumen-secondary);background:var(--steel)}
.$ .ls-metal {background:conic-gradient(from -18deg,#0c0c0f 0deg,var(--steel) 15deg,#93909c 33deg,var(--silver) 54deg,#fff 68deg,#a8a7b7 85deg,var(--steel) 111deg,#08080b 142deg,#17151c 172deg,var(--steel) 191deg,#8e9097 214deg,var(--silver) 237deg,#b5b4bf 258deg,var(--steel) 290deg,#111115 316deg,#0c0c0f);animation:$-roll var(--speed) ease-in-out infinite}
.$ .ls-flare {background:conic-gradient(from -18deg,transparent 0deg 21deg,#766da1 24deg,#ffcda3 28deg,#fff8de 31deg,transparent 37deg 173deg,#55587b 177deg,#e3fbff 182deg,transparent 189deg 305deg,#8c7896 310deg,var(--silver) 315deg,transparent 321deg 360deg);animation:$-glint var(--speed) ease-in-out infinite}
@keyframes $-roll {0%,100%{transform:rotate(calc(var(--lumen-direction,0deg) + -29deg))}50%{transform:rotate(calc(var(--lumen-direction,0deg) + 50deg))}}
@keyframes $-glint {0%,100%{opacity:.85;transform:rotate(calc(var(--lumen-direction,0deg) + -23deg))}50%{opacity:.54;transform:rotate(calc(var(--lumen-direction,0deg) + 64deg))}}
`;
  // The source edge and the emitter rotate together; the button and its caption stay upright.
  const field = `
.$ {overflow:hidden}
.$ .ls-zone {position:absolute;inset:0;overflow:hidden;pointer-events:none;container-type:size}
.$ .ls-axis {--a:var(--lumen-direction,0deg);position:absolute;display:block;left:calc(50% - 50% * sin(var(--a)));top:calc(50% + 50% * cos(var(--a)));width:calc(100cqw * abs(cos(var(--a))) + 100cqh * abs(sin(var(--a))));height:var(--lumen-depth,48%);transform-origin:50% 100%;transform:translate(-50%,-100%) rotate(var(--a));container-type:size}
`;
  const shield=field+`
@property --$-phase {syntax:"<angle>";inherits:true;initial-value:0deg}
.$ .ls-axis {animation:$-tide var(--speed) linear infinite}
.$ .ls-fluid {--t:var(--$-phase);--hot:calc(50% + 34% * sin(var(--t)) + 6% * sin(2 * var(--t) + 65deg));
 --wake:calc(50% + 28% * sin(var(--t) - 32deg));position:absolute;inset:-4% -3% -3%;
 background:radial-gradient(ellipse calc(21% + 5% * cos(var(--t))) 41% at var(--hot) 110%,#fff9fa 0%,color-mix(in srgb,var(--lumen-secondary) 40%,white) 36%,transparent 97%),
 radial-gradient(ellipse 17% calc(35% + 12% * sin(var(--t) + 40deg)) at calc(var(--wake) - 12%) 106%,color-mix(in srgb,var(--lumen-secondary) 68%,transparent),transparent 98%),
 radial-gradient(ellipse 37% 60% at var(--hot) 115%,var(--lumen-secondary) 8%,color-mix(in srgb,var(--lumen-secondary) 63%,transparent) 49%,transparent 98%),
 radial-gradient(ellipse 56% calc(96% + 9% * sin(2 * var(--t))) at var(--wake) 120%,var(--glow) 5%,color-mix(in srgb,var(--glow) 65%,transparent) 43%,transparent 99%);background-repeat:no-repeat;filter:blur(.65px)}
@keyframes $-tide {to{--$-phase:360deg}}
`;
  const kraken=field+`
@property --$-phase {syntax:"<angle>";inherits:true;initial-value:0deg}
.$ .ls-axis {--t:var(--$-phase);--surge:calc(pow((1 + cos(var(--t) - 148deg)) / 2,12) + .78 * pow((1 + cos(var(--t) - 293deg)) / 2,18));
 --near:calc(.13 + .87 * pow((1 + cos(var(--t) + 8deg)) / 2,5));
 animation:$-dive var(--speed) linear infinite;mask-image:linear-gradient(transparent,#000 32%,#000)}
.$ .ls-kraken-volume,.$ .ls-far,.$ .ls-bokeh {position:absolute;inset:0}
.$ .ls-kraken-volume {filter:blur(1px);background:radial-gradient(ellipse 65% 110% at 64% 93%,#284cbcb3,transparent 95%);background-repeat:no-repeat}
.$ .ls-kraken-volume::before,.$ .ls-kraken-volume::after {content:"";position:absolute;inset:-4% -28%;background-repeat:no-repeat}
.$ .ls-kraken-volume::before {background-image:radial-gradient(ellipse 38% 110% at 49% 120%,var(--lumen-secondary),transparent 93%);transform:translateX(calc(13% * sin(var(--t) - 33deg)))}
.$ .ls-kraken-volume::after {background-image:radial-gradient(ellipse 28% 73% at 41% 96%,color-mix(in srgb,var(--glow) 38%,transparent),transparent 95%);transform:translateX(calc(10% * sin(var(--t))))}
.$ .ls-bubble {--p:calc(var(--kr-phase) + var(--t));--z:calc((1 + sin(var(--p))) / 2);
 --drift:calc(sin(var(--p)) + .24 * sin(2 * var(--p) - 20deg));position:absolute;display:block;border-radius:50%;
 left:var(--kr-x);bottom:var(--kr-y);width:var(--kr-radius);height:var(--kr-radius);
 transform:translate(calc(var(--kr-orbit) * var(--drift) + 5cqw * sin(var(--t)) + 6cqw * var(--surge) * cos(var(--kr-phase))),calc(var(--kr-lift) * cos(var(--p)) - 12cqh * var(--surge))) scale(calc(.55 + .65 * var(--z)));
 opacity:clamp(0,calc(var(--kr-light) * (.12 + .34 * var(--near) + 1.48 * var(--surge)) * (.55 + .45 * var(--z))),1);
 background:color-mix(in srgb,var(--glow) 72%,white);box-shadow:0 0 1.2px var(--glow)}
.$ .ls-bokeh .ls-bubble {background:radial-gradient(circle at 40% 34%,color-mix(in srgb,var(--glow) 65%,white),color-mix(in srgb,var(--lumen-secondary) 60%,transparent) 50%,transparent 75%);
 background-repeat:no-repeat;filter:blur(.38px);opacity:calc(var(--near) * var(--kr-light) * .94);transform:translate(calc(var(--kr-orbit) * var(--drift)),calc(var(--kr-lift) * cos(var(--p)))) scale(calc(.85 + 1.25 * var(--z)))}
@keyframes $-dive {to{--$-phase:360deg}}
`;
  const dust = field+`
.$ .ls-axis::before {content:"";position:absolute;inset:0;background:radial-gradient(ellipse 54% 49% at 50% 110%,color-mix(in srgb,var(--glow) 47%,transparent),transparent 98%)}
.$ .ls-mote {--on:clamp(0,var(--lumen-count,28) - var(--n),1);display:block;position:absolute;left:var(--x);top:100%;width:var(--diam);height:var(--diam);border-radius:50%;background:var(--glow);box-shadow:0 0 3px var(--glow);animation:$-ascend var(--speed) linear calc(var(--delay)*var(--speed)) infinite}
.$ .ls-mote:nth-child(3n) {background:var(--lumen-secondary);box-shadow:0 0 2px var(--lumen-secondary)}
@keyframes $-ascend {0%{opacity:0;transform:translate(0,1px) scale(.55)}16%{opacity:var(--on)}48%{opacity:calc(var(--on)*.85);transform:translate(calc(var(--drift)*.36),calc(var(--rise)*-.49)) scale(1)}100%{opacity:0;transform:translate(var(--drift),calc(-1*var(--rise))) scale(.32)}}
`;
  const reduced = '\n@media(prefers-reduced-motion:reduce){.$ .ls-axis * {animation:none!important}.$ .ls-mote {opacity:calc(var(--on)*.7);transform:translateY(calc(var(--rise)*var(--delay)))}}';
  return {ids,ring,surface,css:id=>(id==='prismhome'?refraction:id==='liquidsend'?liquid:id==='krakenscatter'?kraken:id==='risingmotes'?dust:shield)+reduced};
})();
