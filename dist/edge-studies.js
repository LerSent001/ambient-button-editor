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
      return '<i class="ls-optics"><b class="ls-plane"><b class="ls-rotor"><b class="ls-ink"></b></b></b></i>';
    }
    const layers = id==='krakenscatter'
      ? '<b class="ls-kraken-volume"></b><b class="ls-far">'+bubbleCloud(64,378,false)+'</b><b class="ls-bokeh">'+bubbleCloud(14,835,true)+'</b>'
      : id==='risingmotes' ? motes() : '<b class="ls-fluid"></b>';
    return '<i class="ls-zone" aria-hidden="true"><b class="ls-axis">'+layers+'</b></i>';
  }
  // Original angular RGB samples from the two reference clips (ecd53f3, resting phase).
  // Each row uses the original 72 RGB stops. The second exposure uses the brightest
  // prism frame / darkest silver frame, registered by luminance rank to the resting
  // band so highlights change intensity without jumping to another point on the rim.
  const rimColors = {
    prismhome: {
      rest: [
        '6d5a3e 6d5a3e a72728 1c0a09 160a0a 0d0303 0d0303 060202 060202 060202 030207 060424',
        '0c175c 0e275c 343736 343736 6b1b21 6b1b21 33150c 1c0a09 1c0a09 060202 020102 020102',
        '020102 020102 020102 020102 020102 030207 030207 07040e 080a3d 080a3d 0e275c 355bc0',
        '3696b4 56b8ba e19a8c efb68b 8f95a4 efb68b a65a55 663b52 35213b 0d142c 080a3d 0c175c',
        '0c175c 2d3b87 3696b4 3696b4 6d5a3e 6d5a3e 6d5d90 917672 6d5a3e 3c5c57 6d5d90 3c5c57',
        '3c5c57 3c5c57 6392a7 56b8ba b0bab9 e6fdfe cffef3 e6fdfe fdff9d fdfe6e efb68b a65a55',
      ].join(' '),
      exposure: [
        'f7fefe fdfdd0 e6fdfe e9e9f5 efb68b 56b8ba 917672 df5e50 a65a55 355bc0 355bc0 efb68b',
        'cffef3 cffef3 fdff9d fdff9d fdfe6e fdfe6e cffef3 e9e9f5 91fef8 df5e50 2d3b87 0a091b',
        '160a0a 1c0a09 0d142c 0c175c 33150c a72728 355bc0 6ad6cf b0dcd1 91fef8 fdfe6e f1fded',
        'fefdfe fcfefe fcfefe fcfefe fcfefe fcfefe fdfdff e6fdfe fdfe6e e9e9f5 6ffef9 e9e9f5',
        'cffef3 e6fdfe fdfdff fdfdff fefcfe f7fefe fdfdff fdfdff fefcfe e6fdfe fdfdff e6fdfe',
        'e6fdfe f1fded fcfefe fcfefe fcfefe fdfefe fdfefe fdfefe fdfefe fdfefe fcfefe fdfdff',
      ].join(' '),
      peak: 53.3333,
    },
    liquidsend: {
      rest: [
        'cccadd bebfc8 b0abb7 9ca7bb 9292a8 9292a8 83839f 9292a8 969aae b0abb7 b4b5cc cccadd',
        'd7d8dd e0e0ea ebeaf3 ebeaf3 f2f2f4 fbfbfb fbfbfb fbfbfb fbfbfb 83839f bdc3da f8f8f9',
        'bc926a 14131a 14131a 14131a 120e16 120e16 0d0d1d 1d213d 595c72 969aae cccadd e4e9f8',
        '331016 bfdbed 64322d 000000 000000 010002 010002 080304 120e16 bc926a bfdbed 363f5e',
        'f1f2fa ebeaf3 e4e8e6 e4e8e6 e4e8e6 f2f2f4 f8f8f9 dfdadd bebfc8 9292a8 76676d 4f4b5b',
        '333145 1e1e24 120e16 0c0b0d 331016 e4e8e6 363f5e 64322d ebebfa ebeaf3 d8daec d1d3e0',
      ].join(' '),
      exposure: [
        '525367 44465c 64322d 3f3a4a 363648 292736 25222f 2a2d3f 3f3a4a 3f3a4a 363f5e 525367',
        '707288 737b92 969aae b4b5cc bfdbed f2f2f4 f1f2fa f3f8fb eeede1 292736 44465c ebebfa',
        '363648 020000 020000 010002 000001 000001 000001 0d0d1d 1d213d 363648 44465c 83839f',
        '080304 595c72 120e16 000000 000000 000000 000000 000000 010002 363648 62647b 14131a',
        'e0e0ea b0abb7 83839f 83839f 83839f d1d3e0 eeede1 707288 363f5e 333145 1d213d 181621',
        '120e16 0c0b0d 010002 000000 000100 737b92 14131a 120e16 d1d3e0 83839f 707288 525367',
      ].join(' '),
      peak: 41.6667,
    },
  };
  function opticalRing(id){
    const profile=rimColors[id];
    const rest=profile.rest.split(' ');
    const exposure=profile.exposure.split(' ');
    const colors=[...new Set([...rest,...exposure])];
    const inks=colors.map(hex=>{
      const rgb=hex.match(/../g).map(byte=>parseInt(byte,16));
      const prism=id==='prismhome';
      const secondary=prism ? rgb[0]>rgb[2]+10 : Math.max(...rgb)<142;
      const anchor=prism ? (secondary?[255,204,128]:[121,221,255]) : (secondary?[53,53,56]:[236,235,247]);
      const channels=rgb.map((value,i)=>`calc(${value} + (${'rgb'[i]} - ${anchor[i]}) * .62)`);
      return `--ink-${hex}:rgb(from var(${secondary?'--lumen-secondary':'--glow'}) ${channels.join(' ')});`;
    });
    const stops=rest.map((hex,i)=>`color-mix(in srgb,var(--ink-${exposure[i]}) var(--$-exposure),var(--ink-${hex}))`);
    const gradient=[...stops,stops[0]].join(',');
    // The inverse scale preserves the initial color map on the rectangular button.
    // Turning the normalized plane prevents the long edges from flashing past the corners.
    return `
@property --$-exposure {syntax:"<percentage>";inherits:false;initial-value:0%}
.$ {container-type:size}
.$ .ls-optics {position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;padding:var(--lumen-rim);
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;overflow:hidden;transform:translateZ(0)}
.$ .ls-plane {--side:max(150cqw,150cqh);position:absolute;left:50%;top:50%;width:var(--side);height:var(--side);
 transform:translate(-50%,-50%) scaleY(tan(atan2(100cqh,100cqw)))}
.$ .ls-rotor {position:absolute;inset:0;direction:ltr;transform:rotate(var(--lumen-direction,0deg));animation:$-clockwise var(--speed) linear infinite;will-change:transform}
.$ .ls-ink {position:absolute;inset:0;transform:scaleY(tan(atan2(100cqw,100cqh)));${inks.join('\n')}
 background:conic-gradient(${gradient});animation:$-expose var(--speed) ease-in-out infinite}
@keyframes $-expose {0%,100%{--$-exposure:0%}${profile.peak}%{--$-exposure:100%}}
@keyframes $-clockwise {from{transform:rotate(var(--lumen-direction,0deg))}to{transform:rotate(calc(var(--lumen-direction,0deg) + 1turn))}}
`;
  }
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
  return {ids,ring,surface,css:id=>(ring(id)?opticalRing(id):id==='krakenscatter'?kraken:id==='risingmotes'?dust:shield)+reduced};
})();
