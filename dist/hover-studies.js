// Each study supplies only decorative light layers inside the shared button.
const hoverStudies = (() => {
  const reveal = `
.$ .hs-reveal {position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:var(--lit,0);
 transition:opacity var(--lumen-attack,320ms) cubic-bezier(.22,.68,.28,1)}
`;
  const night = {
    id:'nightripple', name:'Night Ripple', category:'内部氛围光',
    primary:'#4849ff',secondary:'#8bf5ff',speed:3.3,inside:true,
    source:'https://dribbble.com/shots/25877566-Animated-Night-Mode-Button',
    description:'移入后，左侧蓝光从一点扩开，青色波峰绕着月白亮核回旋。光停留在按钮内部。',
    controls:[['attack','显现时长',120,1400,560,'ms',''],['diameter','光环直径',30,82,56,'px','@ .hs-lens {width:VALUE}']],
    surface:'<i class="hs-reveal"><i class="hs-lens"><i class="hs-swell"><b class="hs-wave"></b><b class="hs-crest"></b><b class="hs-core"></b></i></i></i>',
    css:reveal+`
.$ {overflow:hidden}
.$ .hs-lens {position:absolute;left:18%;top:55%;width:56px;aspect-ratio:1;transform:translate(-50%,-50%)}
.$ .hs-swell {position:absolute;inset:0;transform:scale(calc(.34 + .66 * var(--lit,0)));
 transition:transform var(--lumen-attack,560ms) cubic-bezier(.17,.74,.23,1);
 background:radial-gradient(circle,var(--glow) 0%,color-mix(in srgb,var(--glow) 65%,transparent) 34%,transparent 71%)}
.$ .hs-wave,.$ .hs-crest {position:absolute;border-radius:50%;animation:$-eddy var(--speed) linear infinite;animation-play-state:var(--running,paused)}
.$ .hs-wave {inset:6% 4% 5% 5%;background:conic-gradient(from 35deg,var(--glow),var(--lumen-secondary) 28%,var(--glow) 55%,color-mix(in srgb,var(--glow) 38%,transparent) 76%,var(--glow));
 mask:radial-gradient(ellipse 52% 48% at 51% 52%,transparent 35%,#000 58%,#000a 72%,transparent 99%);filter:blur(.65px)}
.$ .hs-crest {inset:16% 12% 14% 18%;background:conic-gradient(from -42deg,transparent 3%,var(--lumen-secondary) 29%,var(--glow) 57%,transparent 77%);
 mask:radial-gradient(ellipse 51% 47% at 45% 53%,transparent 46%,#000 65%,#0009 78%,transparent 98%);filter:blur(.65px)}
.$ .hs-core {position:absolute;inset:35%;border-radius:50%;background:radial-gradient(circle at 40% 31%,#fffaf3 0%,#e3e8f7 47%,color-mix(in srgb,var(--lumen-secondary) 44%,#b9bddb) 78%,var(--glow) 100%);box-shadow:0 0 3px color-mix(in srgb,var(--lumen-secondary) 55%,transparent)}
.$ .hs-core::after {content:"";position:absolute;left:36%;top:25%;width:32%;height:40%;border-radius:50%;box-shadow:-1px 1px 1px #687aa256;transform:rotate(-22deg)}
.$ .hs-crest {animation-name:$-curl}
@keyframes $-eddy {to{transform:rotate(-1turn)}}
@keyframes $-curl {0%{transform:rotate(-18deg) scale(.92)}50%{transform:rotate(-198deg) scale(1.08)}100%{transform:rotate(-378deg) scale(.92)}}`
  };
  // These deterministic emitter coordinates describe points, not animation frames.
  const dust=Array.from({length:22},(_,i)=>{
    const x=(i*37+11)%100,y=i%3===0?(i*17)%100:i%2===0?2:98;
    return '<b class="hs-spark" style="--x:'+x+'%;--y:'+y+'%;--dx:'+((x-50)*.15).toFixed(1)+'px;--dy:'+((y-50)*.18).toFixed(1)+'px;--size:'+(i%4===0?1.45:.8)+'px;--delay:'+(-((i*13)%23)/23).toFixed(3)+'"></b>';
  }).join('');
  const subscribe={
    id:'subscribeglow',name:'Subscribe Glow',category:'Sparkle',
    primary:'#ff0752',secondary:'#ff89ac',speed:2.4,
    source:'https://dribbble.com/shots/25687673-Rive-Glowing-Interactive-Subscribe-Button-Animation',
    description:'移入点亮莓红色按钮，细反光贴着上沿移动，稀疏微粒从边缘向外散开。',
    controls:[['attack','点亮时长',100,1000,240,'ms',''],['dust','微粒亮度',0,100,75,'%','@ .hs-dust {opacity:VALUE}']],
    surface:'<i class="hs-reveal"><b class="hs-enamel"></b><i class="hs-dust">'+dust+'</i></i>',
    css:reveal+`
.$ .hs-enamel {position:absolute;inset:0;border-radius:inherit;overflow:hidden;
 background:linear-gradient(165deg,color-mix(in srgb,var(--glow) 85%,var(--lumen-base)),var(--glow) 41%,color-mix(in srgb,var(--glow) 72%,var(--lumen-base)));
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--lumen-secondary) 60%,transparent),0 0 5px color-mix(in srgb,var(--glow) 64%,transparent),0 0 14px color-mix(in srgb,var(--glow) 34%,transparent)}
.$ .hs-enamel::after {content:"";position:absolute;inset:1px;border-radius:inherit;padding:1px;box-sizing:border-box;
 background:conic-gradient(from var(--$-glint),transparent 0 60%,var(--lumen-secondary) 74%,#fff3f7 79%,transparent 88%);
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:$-glint var(--speed) linear infinite;animation-play-state:var(--running,paused)}
@property --$-glint {syntax:"<angle>";inherits:false;initial-value:24deg}
@keyframes $-glint {to{--$-glint:384deg}}
.$ .hs-dust {position:absolute;inset:0}
.$ .hs-spark {position:absolute;left:var(--x);top:var(--y);width:var(--size);height:var(--size);border-radius:50%;background:var(--lumen-secondary);box-shadow:0 0 2px var(--glow);
 animation:$-scatter var(--speed) linear calc(var(--delay)*var(--speed)) infinite;animation-play-state:var(--running,paused)}
@keyframes $-scatter {0%,100%{opacity:0}18%{opacity:.85}84%{opacity:.07}from{transform:translate(0,0) scale(.5)}to{transform:translate(var(--dx),var(--dy)) scale(.8)}}`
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
 background-size:46% 100%;background-repeat:no-repeat;animation:$-spill var(--speed) ease-in-out infinite;animation-play-state:var(--running,paused)}
@keyframes $-spill {0%,100%{background-position:0 0,100% 0}50%{background-position:100% 0,0 0}}
.$ .hs-rail {position:absolute;inset:0;container-type:size;border-radius:inherit;overflow:hidden;padding:1.5px;box-sizing:border-box;
 mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.$ .hs-beam {position:absolute;left:0;top:0;height:100%;aspect-ratio:1;animation:$-shuttle var(--speed) ease-in-out infinite;animation-play-state:var(--running,paused)}
.$ .hs-beam::before {content:"";position:absolute;inset:-60%;background:conic-gradient(from 228deg,transparent,var(--glow) calc(var(--lumen-fan,82deg)*.64),var(--lumen-secondary) var(--lumen-fan,82deg),transparent calc(var(--lumen-fan,82deg) + 14deg));
 animation:$-twist var(--speed) linear infinite;animation-play-state:var(--running,paused)}
.$ .hs-beam:nth-child(2),.$ .hs-beam:nth-child(2)::before {animation-delay:calc(var(--speed)*-.5)}
@keyframes $-shuttle {0%,100%{transform:translateX(0)}50%{transform:translateX(calc(100cqw - 100%))}}
@keyframes $-twist {to{transform:rotate(1turn)}}`
  };
  return [night,subscribe,deploy];
})();
