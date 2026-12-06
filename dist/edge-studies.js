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
      const edges=['top','tr','right','br','bottom','bl','left','tl'];
      const sectors=edges.map(edge=>'<b class="ls-'+edge+'"></b>').join('');
      const finishes=id==='liquidsend'?['core','mid','near','lip','far']:['core','near','mid','far'];
      const layers=finishes.map(layer=>
        '<i class="ls-emission ls-'+layer+'"><i class="ls-optics"><i class="ls-track">'+sectors+'</i></i></i>');
      return '<i class="ls-rim-field">'+layers.join('')+'</i>';
    }
    if(id==='shieldbloom')return '<i class="ls-zone"><b class="ls-fluid ls-wash"></b><b class="ls-fluid ls-wake"></b><b class="ls-fluid ls-echo"></b><b class="ls-fluid ls-core"></b></i>';
    const layers = id==='krakenscatter'
      ? '<b class="ls-kraken-volume"></b><b class="ls-far">'+bubbleCloud(64,378,false)+'</b><b class="ls-bokeh">'+bubbleCloud(14,835,true)+'</b>'
      : motes();
    return '<i class="ls-zone" aria-hidden="true"><b class="ls-axis">'+layers+'</b></i>';
  }
  // Resting RGB stops, second reflectance colours and periodic fit coefficients
  // measured around the reference rims. Response indices share similar curves.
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
        'fefcfe f7fefe fcfefe f1fded fefdfe fefdfe fefcfe fefdfe f1fded fefcfe fefcfe fefcfe',
        'f1fded fefcfe fdfdd0 fefcfe fefcfe fefcfe fefdfe fdfefe fdfefe fdfdd0 fdfdd0 fdfdd0',
        'fdfdd0 fdfdd0 f1fded e6fdfe cffef3 cffef3 b0dcd1 fdfdd0 f1fded fefcfe e9e9f5 fefcfe',
        'cffef3 e6fdfe e9e9f5 cffef3 cffef3 fcfefe fefdfe fefcfe fdfdd0 fefcfe e6fdfe f1fded',
        'fdff9d fdff9d fdff9d 6b1b21 33150c 0d0303 020102 33150c 0d0303 030207 0a091b 080a3d',
        '355bc0 355bc0 6ad6cf 6ffef9 6ffef9 6d5a3e 6d5d90 355bc0 cffef3 e6fdfe e6fdfe fdfdd0',
      ].join(' '),
      shift: [
        [0.0306, 0.0111, -0.0101, 0.0228],
        [0.0227, 0.0117, -0.0138, 0.0158],
        [0.0094, 0.0106, -0.0113, 0.0072],
        [0.0016, 0.0085, -0.0073, 0.0006],
        [-0.001, 0.0044, -0.0031, 0.0001],
        [-0.0006, 0.0018, -0.0025, 0.0006],
        [0.0053, 0.0019, -0.0041, 0.0033],
        [0.0271, 0.0079, -0.0175, 0.016],
        [0.0331, 0.0093, -0.0206, 0.0196],
        [0.0337, 0.0093, -0.0194, 0.0202],
        [0.0348, 0.0096, -0.0137, 0.0224],
        [0.0326, 0.0106, -0.0097, 0.0239],
      ],
      response: [7, 7, 7, 7, 7, 0, 0, 0, 0, 0, 0, 0, 9, 9, 9, 9, 3, 3, 3, 3, 3, 3, 3, 3, 11, 11, 2, 2, 2, 2, 8, 8, 8, 8, 8, 8, 8, 8, 5, 5, 5, 5, 10, 10, 1, 1, 1, 12, 4, 4, 4, 13, 13, 13, 10, 10, 5, 5, 4, 4, 6, 10, 13, 13, 2, 6, 6, 6, 5, 5, 7, 5],
      light: [
        [0.0944, 0.5074, -0.0094, -0.1218, -0.0519, -0.0136],
        [0.0447, 0.195, -0.1122, 0.1979, 0.2224, 0.0766],
        [0.0671, 0.2063, 0.2378, -0.0288, -0.0798, 0.1104],
        [-0.0931, 0.3926, 0.1386, -0.2011, -0.0502, 0.0673],
        [-0.1139, 0.3675, 0.0897, -0.037, 0.1401, 0.0835],
        [0.1034, 0.4206, 0.1329, 0.1671, 0.0452, 0.0678],
        [-0.1922, 0.1382, 0.0979, 0.074, -0.0135, -0.0588],
        [0.0786, 0.5799, 0.0394, -0.0325, 0.0032, -0.0717],
        [0.0275, 0.2866, 0.3073, -0.0053, -0.152, 0.0596],
        [0.0711, 0.4008, 0.0876, -0.1838, -0.0639, 0.1097],
        [0.0292, 0.2146, -0.0941, 0.2924, 0.0611, -0.0122],
        [-0.0471, 0.3066, 0.1701, -0.1364, -0.074, 0.0749],
        [-0.0185, 0.2738, -0.038, 0.0639, 0.2739, 0.1166],
        [0.1518, -0.0304, -0.1993, 0.4, 0.0546, 0.0725],
      ],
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
        '1e1e24 0c0b0d 14131a 1e1e24 14131a 181621 0d0d1d 0d0d1d 2a2d3f 3f3a4a 363f5e 363f5e',
        '363f5e 363f5e 363f5e 363f5e 363f5e 1d213d 363f5e 1d213d 363f5e dfdadd 525367 44465c',
        '3f3a4a cccadd d1d3e0 dfdadd cccadd cccadd cccadd b0abb7 010002 0d0d1d 0d0d1d 0d0d1d',
        'bfdbed 292736 d8daec d8daec cccadd cccadd cccadd ebeaf3 bdc3da 44465c 292736 b0abb7',
        '363f5e 64322d 080304 1e1e24 080304 120e16 0c0b0d 120e16 525367 595c72 b0abb7 b4b5cc',
        'cccadd ebebfa ebebfa ebeaf3 9ca7bb 1e1e24 bc926a bfdbed 1e1e24 080304 14131a 120e16',
      ].join(' '),
      shift: [
        [0.0301, 0.0631, 0.0181, -0.0258],
        [0.0112, 0.0603, 0.0064, -0.0227],
        [-0.0034, 0.0553, -0.0082, -0.0165],
        [-0.0102, 0.055, -0.0168, -0.0182],
        [-0.0139, 0.0502, -0.0205, -0.018],
        [-0.0149, 0.0294, -0.0124, -0.0104],
        [-0.0035, 0.0124, 0.0, -0.0063],
        [0.0001, 0.0376, 0.0128, -0.0207],
        [0.008, 0.0505, 0.0225, -0.0181],
        [0.017, 0.0552, 0.0214, -0.0169],
        [0.0281, 0.0598, 0.0187, -0.018],
        [0.0359, 0.0618, 0.0205, -0.0212],
      ],
      response: [10, 10, 10, 10, 10, 10, 7, 7, 7, 7, 7, 7, 13, 13, 13, 2, 2, 2, 2, 2, 2, 6, 8, 5, 5, 7, 10, 13, 13, 8, 8, 8, 10, 10, 4, 9, 11, 5, 3, 3, 3, 3, 3, 11, 3, 5, 9, 6, 9, 12, 0, 0, 0, 0, 0, 0, 0, 11, 12, 0, 0, 0, 0, 0, 0, 1, 6, 6, 4, 4, 4, 10],
      light: [
        [-0.16, 0.0726, 0.0885, 0.1004, 0.0245, -0.0642],
        [0.2497, 0.3954, -0.0373, 0.0723, -0.2174, 0.1695],
        [0.2466, 0.2518, -0.0972, 0.0741, -0.0331, -0.0291],
        [-0.3605, 0.2209, 0.0521, 0.0952, 0.0324, 0.0082],
        [0.1083, 0.4869, 0.0569, 0.0275, 0.0515, -0.0117],
        [0.4426, -0.0053, 0.0242, 0.2216, -0.0034, 0.1762],
        [-0.1912, -0.1477, 0.0903, 0.2125, 0.2041, 0.2085],
        [-0.1189, 0.261, -0.1842, 0.1261, 0.1014, 0.0073],
        [0.2603, 0.0366, -0.0801, 0.1871, -0.1043, -0.0715],
        [0.2861, 0.3234, -0.0214, 0.1058, -0.0124, 0.0739],
        [-0.1769, 0.4373, 0.0557, 0.025, 0.0275, 0.0044],
        [-0.2862, 0.0747, 0.0113, 0.1182, 0.0292, 0.0411],
        [-0.0216, 0.2321, 0.0784, 0.1163, -0.1202, -0.1031],
        [0.1921, 0.154, -0.1492, 0.1299, 0.0489, -0.086],
      ],
    },
  };
  function opticalRing(id){
    const profile=rimColors[id];
    const rest=profile.rest.split(' ');
    const exposure=profile.exposure.split(' ');
    const colors=samples(id).map(s=>s.initial.slice(1));
    const inks=colors.map(hex=>{
      const rgb=hex.match(/../g).map(byte=>parseInt(byte,16));
      const prism=id==='prismhome';
      const secondary=prism ? rgb[0]>rgb[2]+10 : Math.max(...rgb)<142;
      const anchor=prism ? (secondary?[255,204,128]:[121,221,255]) : (secondary?[53,53,56]:[236,235,247]);
      const channels=rgb.map((value,i)=>`calc(${value} + (${'rgb'[i]} - ${anchor[i]}) * .62)`);
      return `--ink-${hex}:var(--lumen-ink-${hex},rgb(from var(${secondary?'--lumen-secondary':'--glow'}) ${channels.join(' ')}));`;
    });
    // Twelve tracked material regions, fitted to two periodic harmonics of the
    // original rim. Neighbouring colour stops interpolate between their anchors.
    // Widths and exposures therefore evolve independently on the same arc length.
    const harmonic=coeffs=>coeffs.map((c,i)=>`var(--wave${i}) * ${c}`).join(' + ');
    const registers=[
      ...rest.map((_,i)=>`@property --$-coat${i} {syntax:"<color>";inherits:true;initial-value:transparent}`),
      ...profile.shift.map((_,i)=>`@property --$-offset${i} {syntax:"<number>";inherits:true;initial-value:0}`),
      ...profile.light.map((_,i)=>`@property --$-shine${i} {syntax:"<percentage>";inherits:true;initial-value:0%}`)
    ].join('\n');
    // Resolve each mixed colour once on the common track; all eight gradient
    // sectors inherit the computed colour instead of repeating the same mix.
    function coat(hex,i){
      const original=`color-mix(in srgb,var(--ink-${exposure[i]}) var(--$-shine${profile.response[i]}),var(--ink-${hex}))`;
      if(id!=='liquidsend')return original;
      // Two reflected softboxes across a polished graphite shell. The broad
      // shoulders stay silver while the narrow specular cores approach white.
      const at=i/rest.length;
      const reflection=(center,width)=>{
        const distance=Math.abs(at-center);
        return Math.exp(-Math.pow(Math.min(distance,1-distance)/width,4));
      };
      const level=(12 + 33*reflection(.17,.24) + 54*reflection(.18,.11)
        - 31*reflection(.048,.033) + 28*reflection(.017,.017)
        + 26*reflection(.70,.20) + 59*reflection(.68,.068)
        - 17*reflection(.79,.024) + 38*reflection(.838,.024)).toFixed(2);
      // Resolve the silver in sRGB channels. Nested color-mix with a clamped
      // exposure can terminate WebKit's style resolver during gallery layout.
      const shine=`tan(atan2(var(--$-shine${profile.response[i]}),100%))`;
      const mix=`clamp(0,calc(${level}/100 + .16 * ${shine}),1)`;
      const channel=(key,lo,hi)=>`calc(var(--lumen-metal-low-${key},${lo}) + (var(--lumen-metal-high-${key},${hi}) - var(--lumen-metal-low-${key},${lo})) * ${mix})`;
      const silver=`rgb(${channel('r',52.73,244.17)} ${channel('g',54.35,243.60)} ${channel('b',58.97,250.44)})`;
      return `color-mix(in srgb,${silver} 95%,${original})`;
    }
    const material=[
      ...rest.map((hex,i)=>`--$-coat${i}:${coat(hex,i)};`),
      ...profile.shift.map((row,i)=>`--$-offset${i}:calc(${i}/12 + .78 * (${harmonic(row)}));`),
      ...profile.light.map((row,i)=>`--$-shine${i}:clamp(0%,calc(100% * (${harmonic(row)})),100%);`)
    ].join('\n');
    const stops=rest.map((_,i)=>{
      const region=Math.floor(i/6);
      const ink=`var(--$-coat${i})`;
      return i%6 ? ink : ink+` calc(var(--from) + var(--span) * var(--$-offset${region}))`;
    });
    stops.push(stops[0].replace('var(--$-offset0)','(1 + var(--$-offset0))'));
    const metalEdge=id==='liquidsend' ? `

/* Each slice reflects a different direction of the same environment, like
   the changing surface normal across a rounded strip of polished chrome. */
.$ .ls-rim-field .ls-far {opacity:.16;filter:blur(2.5px)}
.$ .ls-rim-field .ls-mid,.$ .ls-rim-field .ls-near,.$ .ls-lip {mix-blend-mode:normal;opacity:1}
.$ .ls-rim-field .ls-mid {z-index:3;--facet:.026;filter:blur(.16px) brightness(1.08)}
.$ .ls-rim-field .ls-near {z-index:4;--facet:.078;filter:blur(.15px) brightness(1.14)}
.$ .ls-lip {z-index:5;--facet:.137;filter:brightness(.84)}
.$ .ls-mid .ls-optics {padding:calc(var(--lumen-rim) * .79)}
.$ .ls-near .ls-optics {padding:calc(var(--lumen-rim) * .47)}
.$ .ls-lip .ls-optics {padding:calc(var(--lumen-rim) * .18)}
.$ :is(.ls-mid,.ls-near,.ls-lip) .ls-track {--travel:calc(var(--loop) * (var(--advance) + var(--facet) + tan(atan2(var(--lumen-direction,0deg),1turn))) + var(--h) / 2)}
.$::before {content:"";position:absolute;z-index:3;pointer-events:none;inset:var(--lumen-rim);border-radius:max(0px,calc(var(--lumen-radius) - var(--lumen-rim)));
 padding:clamp(.5px,calc(var(--lumen-rim) * .42),.9px);background:linear-gradient(160deg,var(--ink-62647b),var(--ink-363f5e) 36%,var(--ink-1e1e24) 65%,var(--ink-707288));
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.$ .ls-track::after {content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
 box-shadow:inset 0 0 0 min(.55px,calc(var(--lumen-rim) * .26)) color-mix(in srgb,var(--ink-9292a8) 72%,transparent)}` : '';
    return `
${registers}
@property --$-walk {syntax:"<number>";inherits:true;initial-value:0}
.$ {container-type:size;
 ${inks.join('\n')}}
.$ .ls-rim-field {position:absolute;inset:0;border-radius:inherit;
 --orbit:calc(var(--$-walk) * 1turn);
 --t:calc(var(--orbit) + 18deg * sin(var(--orbit)));
 --wave0:sin(var(--t));--wave1:calc(1 - cos(var(--t)));--wave2:sin(2 * var(--t));--wave3:calc(1 - cos(2 * var(--t)));
 --wave4:sin(3 * var(--t));--wave5:calc(1 - cos(3 * var(--t)));
 ${material}
 --advance:calc(var(--$-walk) + .045 * sin(var(--orbit)) + .011 * (1 - cos(2 * var(--orbit))));
 animation:$-clockwise var(--speed) var(--lumen-curve,linear) infinite}
.$ .ls-emission {position:absolute;inset:0;border-radius:inherit;pointer-events:none}
.$ .ls-near,.$ .ls-mid,.$ .ls-far {mix-blend-mode:screen}
.$ .ls-far {filter:blur(9px);opacity:${id==='prismhome'?'.64':'.38'}}
.$ .ls-mid {filter:blur(4px);opacity:${id==='prismhome'?'.78':'.52'}}
.$ .ls-near {filter:blur(1.3px);opacity:.85}
.$ .ls-core {z-index:2}
.$ .ls-rim-field::before {content:"";position:absolute;inset:var(--lumen-rim);border-radius:max(0px,calc(var(--lumen-radius) - var(--lumen-rim)));background:var(--lumen-base);z-index:1}
.$ .ls-optics {position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;padding:var(--lumen-rim);
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;overflow:hidden}
.$ .ls-track {position:absolute;inset:0;display:grid;border-radius:inherit;
 --bend:max(var(--lumen-rim),min(var(--lumen-radius),50cqw,50cqh));
 --h:calc(100cqw - 2 * var(--bend));--v:calc(100cqh - 2 * var(--bend));
 --arc:calc(pi * .5 * (var(--bend) - var(--lumen-rim) / 2));
 --half:calc(var(--h) + var(--v) + 2 * var(--arc));--loop:calc(2 * var(--half));
 --travel:calc(var(--loop) * (var(--advance) + tan(atan2(var(--lumen-direction,0deg),1turn))) + var(--h) / 2);
 grid-template:var(--bend) 1fr var(--bend) / var(--bend) 1fr var(--bend);
 grid-template-areas:"tl top tr" "left . right" "bl bottom br";direction:ltr}
.$ .ls-track>b {display:block;--colors:${stops.join(',')};--from:calc(var(--travel) - var(--start));--span:var(--loop);background:repeating-linear-gradient(var(--bearing),var(--colors))}
.$ .ls-track>:is(.ls-tr,.ls-br,.ls-bl,.ls-tl) {--from:calc(90deg * tan(atan2(var(--travel) - var(--start),var(--arc))));--span:calc(90deg * tan(atan2(var(--loop),var(--arc))));background:repeating-conic-gradient(from var(--bearing) at var(--pivot),var(--colors))}
.$ .ls-top {grid-area:top;--start:0px;--bearing:90deg}
.$ .ls-tr {grid-area:tr;--start:var(--h);--bearing:0deg;--pivot:0% 100%}
.$ .ls-right {grid-area:right;--start:calc(var(--h) + var(--arc));--bearing:180deg}
.$ .ls-br {grid-area:br;--start:calc(var(--half) - var(--arc));--bearing:90deg;--pivot:0% 0%}
.$ .ls-bottom {grid-area:bottom;--start:var(--half);--bearing:270deg}
.$ .ls-bl {grid-area:bl;--start:calc(var(--half) + var(--h));--bearing:180deg;--pivot:100% 0%}
.$ .ls-left {grid-area:left;--start:calc(var(--half) + var(--h) + var(--arc));--bearing:0deg}
.$ .ls-tl {grid-area:tl;--start:calc(var(--loop) - var(--arc));--bearing:270deg;--pivot:100% 100%}
@keyframes $-clockwise {to{--$-walk:1}}
${metalEdge}`;
  }
  // Integrate the tangent over four lines and four circular arcs. This keeps
  // the emitter on the physical contour, including a square corner at radius 0.
  const turns=['var(--h)','var(--half) - var(--q)','var(--half) + var(--h)','var(--perimeter) - var(--q)']
    .map((start,i)=>`--turn${i}:calc(90deg * clamp(0,tan(atan2(var(--s) - (${start}),max(.001px,var(--q)))),1));`).join('\n');
  const field = `
.$ {overflow:hidden}
.$ .ls-zone {position:absolute;inset:0;border-radius:inherit;pointer-events:none;container-type:size;
 --a:var(--lumen-direction,0deg);--fraction:tan(atan2(var(--a),1turn));
 --corner:tan(atan2(asin(sin(2 * var(--a))),90deg))}
.$ .ls-zone>b {
 --r:min(var(--lumen-radius),50cqw,50cqh);--h:calc(100cqw - 2 * var(--r));--v:calc(100cqh - 2 * var(--r));
 --q:calc(.5 * pi * var(--r));--half:calc(var(--h) + var(--v) + 2 * var(--q));--perimeter:calc(2 * var(--half));
 --at:calc(var(--h)/2 + var(--perimeter) * (.5 + var(--fraction)) + (var(--h) - var(--v)) * .25 * var(--corner));
 --along:calc(100cqw * pow(cos(var(--a)),2) + 100cqh * pow(sin(var(--a)),2));
 --s:mod(calc(var(--at) + var(--shift,0px)),var(--perimeter));
 ${turns}
 --x:calc(var(--r) + clamp(0px,var(--s),var(--h)) - clamp(0px,var(--s) - var(--half),var(--h))
  + var(--r) * (sin(var(--turn0)) + cos(var(--turn1)) - sin(var(--turn2)) - cos(var(--turn3))));
 --y:calc(clamp(0px,var(--s) - var(--h) - var(--q),var(--v)) - clamp(0px,var(--s) - var(--half) - var(--h) - var(--q),var(--v))
  + var(--r) * (cos(var(--turn2)) - cos(var(--turn0)) + sin(var(--turn1)) - sin(var(--turn3))));
 --tangent:calc(var(--turn0) + var(--turn1) + var(--turn2) + var(--turn3) - 180deg);
 position:absolute;display:block;left:var(--x);top:var(--y)}
.$ .ls-axis {width:var(--along);height:var(--lumen-depth,48%);transform-origin:50% 100%;
 transform:translate(-50%,-100%) rotate(var(--tangent));container-type:size}
`;
  // The original bloom was painted on a 106% by 107% plane. Keep its
  // four radial profiles and phase curves, positioning each on the contour.
  const shield=field+`
@property --$-phase {syntax:"<angle>";inherits:true;initial-value:0deg}
.$ .ls-zone {animation:$-tide var(--speed) var(--lumen-curve,linear) infinite;filter:blur(.65px)}
.$ .ls-fluid {
 --t:var(--$-phase);--hot:calc(.23 * sin(var(--t)));
 --wake:calc(.19 * sin(var(--t) - 32deg));
 --straight:max(0px,calc(var(--along) - 2 * var(--r)));--shift:calc(-1 * var(--straight) * var(--center));
 width:calc(2.12 * var(--along) * var(--rx));height:calc(2.14 * var(--lumen-depth,65%) * var(--ry));
 transform:translate(-50%,-50%) rotate(var(--tangent))}
.$ .ls-fluid::before {content:"";position:absolute;inset:0;
 transform:translateY(calc(100% * var(--outset) / (2.14 * var(--ry))));
 background:radial-gradient(ellipse closest-side,var(--paint))}
.$ .ls-wash {--center:var(--wake);--rx:.56;--ry:calc(.96 + .09 * sin(2 * var(--t)));--outset:.244;
 --paint:var(--glow) 5%,color-mix(in srgb,var(--glow) 65%,transparent) 43%,transparent 99%}
.$ .ls-wake {--center:var(--hot);--rx:.37;--ry:.60;--outset:.1905;
 --paint:var(--lumen-secondary) 8%,color-mix(in srgb,var(--lumen-secondary) 63%,transparent) 49%,transparent 98%}
.$ .ls-echo {--center:calc(var(--wake) - .12);--rx:.17;--ry:calc(.35 + .12 * sin(var(--t) + 40deg));--outset:.0942;
 --paint:color-mix(in srgb,var(--lumen-secondary) 68%,transparent),transparent 98%}
.$ .ls-core {--center:var(--hot);--rx:calc(.21 + .05 * cos(var(--t)));--ry:.41;--outset:.137;
 --paint:#fff9fa 0%,color-mix(in srgb,var(--lumen-secondary) 40%,white) 36%,transparent 97%}
@keyframes $-tide {to{--$-phase:360deg}}
`;
  const kraken=field+`
@property --$-phase {syntax:"<angle>";inherits:true;initial-value:0deg}
.$ .ls-axis {--t:var(--$-phase);--surge:calc(pow((1 + cos(var(--t) - 148deg)) / 2,12) + .78 * pow((1 + cos(var(--t) - 293deg)) / 2,18));
 --near:calc(.13 + .87 * pow((1 + cos(var(--t) + 8deg)) / 2,5));
 animation:$-dive var(--speed) var(--lumen-curve,linear) infinite;mask-image:linear-gradient(transparent,#000 32%,#000),linear-gradient(90deg,transparent,#000 12% 88%,transparent);mask-composite:intersect}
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
.$ .ls-mote {--on:clamp(0,var(--lumen-count,28) - var(--n),1);display:block;position:absolute;left:var(--x);top:100%;width:var(--diam);height:var(--diam);border-radius:50%;background:var(--glow);box-shadow:0 0 3px var(--glow);animation:$-ascend var(--speed) var(--lumen-curve,linear) calc(var(--delay)*var(--speed)) infinite}
.$ .ls-mote:nth-child(3n) {background:var(--lumen-secondary);box-shadow:0 0 2px var(--lumen-secondary)}
@keyframes $-ascend {0%{opacity:0;transform:translate(0,1px) scale(.55)}16%{opacity:var(--on)}48%{opacity:calc(var(--on)*.85);transform:translate(calc(var(--drift)*.36),calc(var(--rise)*-.49)) scale(1)}100%{opacity:0;transform:translate(var(--drift),calc(-1*var(--rise))) scale(.32)}}
`;
  const reduced = '\n@media(prefers-reduced-motion:reduce){.$ .ls-mote {opacity:calc(var(--on)*.7);transform:translateY(calc(var(--rise)*var(--delay)))}}';
  function samples(id){
    if(!ring(id))return [];
    const {rest,exposure}=rimColors[id];
    const liners=id==='liquidsend'?' 62647b 363f5e 1e1e24 707288 9292a8':'';
    return [...new Set((rest+' '+exposure+liners).split(' '))].map(hex=>{
      const [r,g,b]=hex.match(/../g).map(v=>parseInt(v,16));
      const warm=id==='prismhome' ? r>b+10 : Math.max(r,g,b)<142;
      return {key:'ink-'+hex,initial:'#'+hex,follow:warm?'secondary':'primary',sample:true};
    });
  }
  return {ids,ring,surface,samples,css:id=>(ring(id)?opticalRing(id):id==='krakenscatter'?kraken:id==='risingmotes'?dust:shield)+reduced};
})();
