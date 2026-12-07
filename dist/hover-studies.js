// Each study supplies only decorative light layers inside the shared button.
const hoverStudies = (() => {
  const reveal = `
.$ .hs-reveal {position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:var(--lit,0);
 transition:opacity var(--lumen-attack,320ms) cubic-bezier(.22,.68,.28,1)}
`;
  // Distribute independent sparks along the two long edges. A few larger,
  // defocused points give the small, sharp embers a foreground.
  const dust = Array.from({length:26},(_,i)=>{
    const x=4+(i*37)%93, upper=i%2===0, near=i%5===0;
    const vars=[
      '--x:'+x+'%', '--y:'+(upper?3:97)+'%',
      '--dx:'+((x-50)*.13).toFixed(1)+'px', '--dy:'+(upper?-1:1)*(8+i%8)+'px',
      '--size:'+(near?2.6:1.1+(i%3)*.25)+'px','--soft:'+(near ? .6 : 0)+'px',
      '--delay:'+(-((i*13)%29)/29).toFixed(3)
    ];
    return '<b class="hs-spark" style="'+vars.join(';')+'"></b>';
  }).join('');
  const subscribe={
    id:'subscribeglow',name:'Subscribe Glow',category:'Sparkle',
    primary:'#ff0752',secondary:'#ff89ac',speed:2.4,
    source:'https://dribbble.com/shots/25687673-Rive-Glowing-Interactive-Subscribe-Button-Animation',
    description:'移入点亮莓红色按钮，一道粉白反光划过上沿，上下沿的微粒从玫红辉光中浮出。',
    controls:[['attack','点亮时长',100,1000,240,'ms',''],['dust','微粒亮度',0,100,75,'%','@ .hs-dust {opacity:VALUE}']],
    surface:'<i class="hs-reveal"><b class="hs-enamel"></b><i class="hs-dust">'+dust+'</i></i>',
    css:reveal+`
.$ .hs-enamel {position:absolute;inset:0;border-radius:inherit;overflow:hidden;
 background:radial-gradient(ellipse 85% 125% at 40% -36%,color-mix(in srgb,var(--lumen-secondary) 62%,transparent),transparent 85%),
 linear-gradient(175deg,color-mix(in srgb,var(--glow) 84%,var(--lumen-base)),var(--glow) 46%,color-mix(in srgb,var(--glow) 69%,var(--lumen-base)));
 box-shadow:inset 0 1px 1px color-mix(in srgb,var(--lumen-secondary) 82%,transparent),inset 0 -3px 9px color-mix(in srgb,var(--lumen-base) 16%,transparent),
 0 0 5px color-mix(in srgb,var(--glow) 74%,transparent),0 0 13px color-mix(in srgb,var(--glow) 55%,transparent),0 0 23px -5px color-mix(in srgb,var(--glow) 38%,transparent)}
.$ .hs-enamel::before {content:"";position:absolute;inset:0;
 background:radial-gradient(ellipse 24% 1.6px at 50% 1px,#fff6f7 4%,var(--lumen-secondary) 33%,transparent 100%),
 radial-gradient(ellipse 28% 11px at 50% -4px,color-mix(in srgb,var(--lumen-secondary) 85%,transparent),transparent 95%);
 animation:$-gleam var(--speed) var(--lumen-curve,ease-in-out) infinite;animation-play-state:var(--running,paused)}
@keyframes $-gleam {0%,100%{transform:translateX(-24%);opacity:.55}47%{transform:translateX(28%);opacity:1}}
.$ .hs-enamel::after {content:"";position:absolute;inset:1px;border-radius:max(0px,calc(var(--lumen-radius) - 1px));padding:1px;box-sizing:border-box;
 background:conic-gradient(from var(--$-glint),transparent 0 60%,var(--lumen-secondary) 74%,#fff3f7 79%,transparent 88%);
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:$-glint var(--speed) var(--lumen-curve,linear) infinite;animation-play-state:var(--running,paused)}
@property --$-glint {syntax:"<angle>";inherits:false;initial-value:24deg}
@keyframes $-glint {to{--$-glint:384deg}}
.$ .hs-dust {position:absolute;inset:0 min(var(--lumen-radius),50%)}
.$ .hs-spark {position:absolute;left:var(--x);top:var(--y);width:var(--size);height:var(--size);border-radius:50%;filter:blur(var(--soft));background:color-mix(in srgb,var(--lumen-secondary) 78%,white);box-shadow:0 0 3px var(--glow);
 animation:$-scatter var(--speed) var(--lumen-curve,linear) calc(var(--delay)*var(--speed)) infinite;animation-play-state:var(--running,paused)}
@keyframes $-scatter {0%,100%{opacity:0}19%{opacity:.98}54%{opacity:.67}85%{opacity:.12}from{transform:translate(0,0) scale(.65)}to{transform:translate(var(--dx),var(--dy)) scale(.92)}}`
  };
  // A dash and its opposite share the same perimeter clock. Nested, centred
  // dashes taper the light along the outline, including around either corner.
  function glintBands(count){
    return Array.from({length:count},(_,i)=>
      '<rect pathLength="1000" style="--band:'+((count-i)/count).toFixed(4)+'"></rect>'
    ).join('');
  }
  const deploy={
    id:'deployglints',name:'Deploy Glints',category:'描边光边',
    primary:'#85ecd4',secondary:'#b5f9ef',speed:6,
    source:'https://x.com/jh3yy/status/1720595836608872892',
    description:'两束薄荷色反光从相对的边缘滑过，转到圆角时收成短弧。',
    controls:[['fan','光束开角',28,132,82,'deg',''],['attack','入光时长',100,1100,260,'ms','']],
    surface:'<i class="hs-reveal"><svg class="hs-orbit" aria-hidden="true"><g class="hs-bloom">'+glintBands(8)+'</g><g class="hs-rim">'+glintBands(32)+'</g></svg></i>',
    css:reveal+`
.$ {overflow:hidden}
.$ .hs-orbit {position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;
 --reach:calc(45 + 85 * sin(var(--lumen-fan,82deg) / 2));
 animation:$-orbit var(--speed) var(--lumen-curve,linear) infinite;animation-play-state:var(--running,paused)}
.$ .hs-orbit rect {x:.75px;y:.75px;width:calc(100% - 1.5px);height:calc(100% - 1.5px);
 rx:max(0px,calc(var(--lumen-radius) - .75px));ry:max(0px,calc(var(--lumen-radius) - .75px));
 --half:calc(var(--reach) * var(--band));--gap:calc(250 - var(--half));
 stroke-dasharray:0 var(--gap) calc(2 * var(--half)) var(--gap)}
.$ .hs-rim {stroke-width:1.5px;stroke:var(--glow)}
.$ .hs-rim rect {stroke-opacity:.07}
.$ .hs-rim rect:nth-last-child(-n+12) {stroke:var(--lumen-secondary);stroke-opacity:.065}
.$ .hs-bloom {stroke:var(--glow);stroke-width:9px;filter:blur(2.8px)}
.$ .hs-bloom rect {stroke-opacity:.055}
@keyframes $-orbit {from{stroke-dashoffset:130}to{stroke-dashoffset:-870}}`
  };
  // Basit's Figma study concentrates both the emission and its reflection
  // at the lower lip. Embers climb through a clipped surface above that seam.
  const embers=Array.from({length:19},(_,i)=>{
    const x=24+(i*23)%53, travel=5+(i*7)%15, delay=(i*11)%19/19;
    const style=[
      'left:'+x+'%', '--rise:'+travel+'px', '--drift:'+((i%5)-2)*.32+'px',
      '--length:'+(i%5===0?3.8:.65+(i%4)*.35)+'px',
      '--alpha:'+(.19+(i%4)*.075), 'animation-delay:calc(-'+delay.toFixed(3)+' * var(--speed))'
    ];
    return '<b class="vl-ember" style="'+style.join(';')+'"></b>';
  }).join('');
  const violetLip={
    id:'violetlip',name:'Violet Lip',category:'内部氛围光',
    primary:'#5919ff',secondary:'#efbdff',speed:1.45,
    source:'https://x.com/basit_designs/status/1833989701575057584',
    description:'悬停时，下沿中央的紫白细光透过紫色玻璃，星点从内侧上浮。',
    controls:[['attack','点亮时长',100,1200,900,'ms',''],['depth','光区高度',18,80,49,'%',''],['dust','微粒亮度',0,100,72,'%','@ .vl-dust {opacity:VALUE}']],
    surface:'<i class="hs-reveal"><b class="vl-spill"></b><i class="vl-glass"><i class="vl-dust">'+embers+'</i></i></i>',
    css:reveal+`
.$ {background:linear-gradient(180deg,color-mix(in srgb,var(--glow) 10%,transparent),transparent 65%);
 box-shadow:inset 0 0 0 .65px color-mix(in srgb,var(--lumen-secondary) 40%,transparent),inset 0 -1px 4px color-mix(in srgb,var(--glow) 16%,transparent)}
.$ .hs-reveal {transition:opacity var(--lumen-attack,900ms) cubic-bezier(.44,.02,.27,1)}
.$ .vl-spill {position:absolute;bottom:-19%;left:8%;width:84%;height:38%;pointer-events:none;
 background:radial-gradient(ellipse closest-side,color-mix(in srgb,var(--lumen-secondary) 67%,transparent),color-mix(in srgb,var(--glow) 58%,transparent) 38%,transparent);filter:blur(2px)}
.$ .vl-glass {position:absolute;inset:0;overflow:hidden;border-radius:inherit;
 background:radial-gradient(ellipse 34% 4% at 50% 99%,var(--lumen-secondary),transparent),
 radial-gradient(ellipse 43% 14% at 50% 101%,color-mix(in srgb,var(--lumen-secondary) 82%,var(--glow)),color-mix(in srgb,var(--glow) 64%,transparent) 56%,transparent),
 radial-gradient(ellipse 60% var(--lumen-depth,49%) at 50% 102%,var(--glow),color-mix(in srgb,var(--glow) 57%,transparent) 39%,transparent),
 linear-gradient(170deg,color-mix(in srgb,var(--glow) 13%,transparent),color-mix(in srgb,var(--glow) 7%,transparent) 65%);
 box-shadow:inset 0 -1px 1.5px color-mix(in srgb,var(--lumen-secondary) 46%,transparent),inset 0 -3px 7px -2px color-mix(in srgb,var(--glow) 80%,transparent),inset 0 1px 3px color-mix(in srgb,var(--glow) 20%,transparent)}
.$ .vl-glass::after {content:"";position:absolute;left:6%;right:6%;bottom:0;height:1.2px;
 background:radial-gradient(ellipse closest-side,var(--lumen-secondary) 12%,color-mix(in srgb,var(--lumen-secondary) 78%,transparent) 44%,transparent)}
.$ .vl-dust {position:absolute;inset:0;opacity:.72}
.$ .vl-ember {position:absolute;bottom:2%;width:.55px;height:var(--length);border-radius:50%;
 background:linear-gradient(to top,transparent,var(--lumen-secondary));box-shadow:0 0 1px var(--glow);
 animation:$-ascend var(--speed) var(--lumen-curve,linear) infinite;animation-play-state:var(--running,paused)}
@keyframes $-ascend {0%{transform:translate(0,0) scaleY(.6);opacity:0}
 20%{opacity:var(--alpha)}67%{opacity:calc(.6 * var(--alpha))}
 100%{transform:translate(var(--drift),calc(-1 * var(--rise))) scaleY(1.22);opacity:0}}`
  };
  return [subscribe,deploy,violetLip];
})();
