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
.$ .hs-enamel::after {content:"";position:absolute;inset:1px;border-radius:inherit;padding:1px;box-sizing:border-box;
 background:conic-gradient(from var(--$-glint),transparent 0 60%,var(--lumen-secondary) 74%,#fff3f7 79%,transparent 88%);
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:$-glint var(--speed) var(--lumen-curve,linear) infinite;animation-play-state:var(--running,paused)}
@property --$-glint {syntax:"<angle>";inherits:false;initial-value:24deg}
@keyframes $-glint {to{--$-glint:384deg}}
.$ .hs-dust {position:absolute;inset:0}
.$ .hs-spark {position:absolute;left:var(--x);top:var(--y);width:var(--size);height:var(--size);border-radius:50%;filter:blur(var(--soft));background:color-mix(in srgb,var(--lumen-secondary) 78%,white);box-shadow:0 0 3px var(--glow);
 animation:$-scatter var(--speed) var(--lumen-curve,linear) calc(var(--delay)*var(--speed)) infinite;animation-play-state:var(--running,paused)}
@keyframes $-scatter {0%,100%{opacity:0}19%{opacity:.98}54%{opacity:.67}85%{opacity:.12}from{transform:translate(0,0) scale(.65)}to{transform:translate(var(--dx),var(--dy)) scale(.92)}}`
  };
  const deploy={
    id:'deployglints',name:'Deploy Glints',category:'描边光边',
    primary:'#85ecd4',secondary:'#b5f9ef',speed:3.4,
    source:'https://x.com/jh3yy/status/1720595836608872892',
    description:'两束薄荷色反光从相对的边缘滑过，转到圆角时收成短弧。',
    controls:[['fan','光束开角',28,132,82,'deg',''],['attack','入光时长',100,1100,260,'ms','']],
    surface:'<i class="hs-reveal"><i class="hs-rail"><b class="hs-beam"></b><b class="hs-beam"></b></i></i>',
    css:reveal+`
.$ {overflow:hidden}
.$ .hs-reveal {background:radial-gradient(ellipse 48% 56% at 51% 115%,color-mix(in srgb,var(--glow) 18%,transparent),transparent)}
.$ .hs-reveal::before {content:"";position:absolute;inset:0;border-radius:inherit;
 background:radial-gradient(ellipse 50% 40% at 50% 0%,color-mix(in srgb,var(--glow) 24%,transparent),transparent),radial-gradient(ellipse 50% 40% at 50% 100%,color-mix(in srgb,var(--lumen-secondary) 20%,transparent),transparent);
 background-size:46% 100%;background-repeat:no-repeat;animation:$-spill var(--speed) var(--lumen-curve,ease-in-out) infinite;animation-play-state:var(--running,paused)}
@keyframes $-spill {0%,100%{background-position:0 0,100% 0}50%{background-position:100% 0,0 0}}
.$ .hs-rail {position:absolute;inset:0;container-type:size;border-radius:inherit;overflow:hidden;padding:1.5px;box-sizing:border-box;
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.$ .hs-beam {position:absolute;left:0;top:0;height:100%;aspect-ratio:1;animation:$-shuttle var(--speed) var(--lumen-curve,ease-in-out) infinite;animation-play-state:var(--running,paused)}
.$ .hs-beam::before {content:"";position:absolute;inset:-60%;background:conic-gradient(from 228deg,transparent,var(--glow) calc(var(--lumen-fan,82deg)*.64),var(--lumen-secondary) var(--lumen-fan,82deg),transparent calc(var(--lumen-fan,82deg) + 14deg));
 animation:$-twist var(--speed) var(--lumen-curve,linear) infinite;animation-play-state:var(--running,paused)}
.$ .hs-beam:nth-child(2),.$ .hs-beam:nth-child(2)::before {animation-delay:calc(var(--speed)*-.5)}
@keyframes $-shuttle {0%,100%{transform:translateX(0)}50%{transform:translateX(calc(100cqw - 100%))}}
@keyframes $-twist {to{transform:rotate(1turn)}}`
  };
  return [subscribe,deploy];
})();
