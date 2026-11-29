// Independent drawings based on MetalForge's public, interactive previews.
const metalButtons = (() => {
  const kinds = ['tesla', 'swarm', 'fireworks'];
  const fixed = n => Number(n.toFixed(2));
  function randomSequence(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function drawArcs() {
    const next = randomSequence(423);
    function bolt(x,y,angle,length,steps,branches) {
      const points = [[x,y]];
      let d = 'M'+x+' '+y;
      for (let i=1;i<=steps;i++) {
        const a=angle+(next()-.5)*1.6;
        x+=Math.cos(a)*length/steps;
        y+=Math.sin(a)*length/steps;
        points.push([x,y]); d+='L'+fixed(x)+' '+fixed(y);
      }
      if(branches) for(let i=2;i<steps-1;i+=4) {
        const [bx,by]=points[i];
        d+=bolt(fixed(bx),fixed(by),angle+(next()>.5?1:-1)*(.4+next()),length*(.12+.22*next()),5,false);
      }
      return d;
    }
    let marks='';
    for(let i=0;i<18;i++) marks+=bolt(0,0,i*Math.PI/9+next()*.35,6+next()*19,8,true);
    let groups='';
    for(let frame=0;frame<9;frame++){
      let lines='';
      for(let j=0;j<2;j++) lines+=bolt(0,0,next()*Math.PI*2,50+next()*75,26,true);
      groups+='<g class="mf-strike" style="--lag:'+fixed(-frame/9)+'"><path class="mf-halo" d="'+lines+'"/><path class="mf-core" d="'+lines+'"/></g>';
    }
    return '<path class="mf-scar" d="'+marks+'"/>'+groups;
  }
  function drawSwarm() {
    const next=randomSequence(781);
    return Array.from({length:48},(_,i)=>{
      const theta=next()*Math.PI*2, r=7+next()*29;
      const orbit=Array.from({length:4},(_,j)=>{
        const a=theta+j*Math.PI/2;
        return '--x'+j+':'+fixed(r*Math.cos(a))+'px;--y'+j+':'+fixed(r*.85*Math.sin(a)+2*Math.sin(2*a+i))+'px';
      }).join(';');
      return '<circle class="mf-fly" r="'+fixed(1.2+next()*2.45)+'" style="'+orbit+';--lag:'+fixed(-next())+';--alpha:'+fixed(.52+next()*.48)+'"/>';
    }).join('');
  }
  function drawFirework() {
    const next=randomSequence(552);
    return '<path class="mf-rocket" d="M-10 54 Q-5 19 0 0"/><circle class="mf-flash" r="5"/>'+Array.from({length:60},(_,i)=>{
      const angle=i*2.4+next()*.25, length=3+Math.pow(next(),.8)*64;
      const x=Math.cos(angle)*length, y=Math.sin(angle)*length;
      const tail='M0 0 l'+fixed(-x*.16)+' '+fixed(-y*.16);
      return '<g class="mf-spark" style="--x:'+fixed(x)+'px;--y:'+fixed(y)+'px;--end-y:'+fixed(y+7+next()*8)+'px;--weight:'+fixed(.75+next()*1.2)+';--lag:'+fixed(next()*.06)+'"><path d="'+tail+'"/><circle r="'+fixed(.55+next()*1.05)+'" fill="currentColor" stroke="none"/></g>';
    }).join('');
  }
  const artwork={tesla:drawArcs,swarm:drawSwarm,fireworks:drawFirework};
  function surface(id) {
    return '<i class="mf-field" aria-hidden="true"><svg class="mf-art" viewBox="-64 -32 128 64" fill="none">'+artwork[id]()+'</svg></i>';
  }
  // This function is also serialized into the copied HTML. Keep it self-contained.
  function bind(button,kind) {
    let held=false, lastStart=-Infinity;
    const field=button.querySelector('.mf-field');
    function locate(event) {
      const rect=button.getBoundingClientRect();
      const limit=n=>Math.min(100,Math.max(0,n))+'%';
      field.style.setProperty('--press-x',event?limit((event.clientX-rect.left)/rect.width*100):'50%');
      field.style.setProperty('--press-y',event?limit((event.clientY-rect.top)/rect.height*100):'50%');
    }
    function begin(event) {
      lastStart=performance.now();
      button.removeAttribute('data-lit');
      void field.getBoundingClientRect();
      locate(event);
      button.setAttribute('data-lit','');
      held=true;
    }
    function end() {
      if(!held)return;
      held=false;
      if(kind==='tesla'){
        const scar=field.querySelector('.mf-art').cloneNode(false);
        scar.removeAttribute('class');scar.classList.add('mf-remnant');
        scar.style.left=field.style.getPropertyValue('--press-x');
        scar.style.top=field.style.getPropertyValue('--press-y');
        scar.append(field.querySelector('.mf-scar').cloneNode(true));
        field.prepend(scar);
        const scars=field.querySelectorAll('.mf-remnant');
        if(scars.length>10)scars[scars.length-1].remove();
      }
      if(kind!=='fireworks')button.removeAttribute('data-lit');
    }
    field.addEventListener('animationend',event=>{
      if(event.target===field&&kind==='fireworks')button.removeAttribute('data-lit');
    });
    button.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0)return;
      begin(event);button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove',event=>{if(held&&event.isPrimary&&kind!=='fireworks')locate(event)});
    for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])button.addEventListener(type,end);
    button.addEventListener('keydown',event=>{
      if(!event.repeat&&(event.key===' '||event.key==='Enter'))begin();
    });
    button.addEventListener('keyup',event=>{
      if(event.key===' '||event.key==='Enter'){lastStart=performance.now();end()}
    });
    button.addEventListener('click',event=>{
      if(event.detail===0&&!held&&kind==='fireworks'&&performance.now()-lastStart>350)begin();
    });
  }
  function rules(kind) {
    const base=`
.$ {overflow:hidden;touch-action:manipulation;user-select:none;width:14.44em;min-height:4.66em;background:var(--lumen-secondary);border-color:color-mix(in srgb,var(--lumen-secondary),white 12%);color:#f5f3f6;font-weight:700}
.$ > svg {display:none}
.$ .mf-field {position:absolute;z-index:2;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit}
.$ .mf-art,.$ .mf-remnant {position:absolute;z-index:0;left:var(--press-x,62%);top:var(--press-y,52%);transform:translate(-50%,-50%);width:8em;height:4em;overflow:visible;color:var(--glow)}
.$ .mf-art {opacity:0;transition:opacity .14s}
.$[data-lit] .mf-art {opacity:1}
.$[data-lit] {filter:none}
.$ .lumen-label {z-index:1;pointer-events:none}
@media(prefers-reduced-motion:reduce){.$ .mf-art * {animation:none!important}.$[data-lit] .mf-art::after {animation:none!important}}
`;
    if(kind==='swarm')return base+`
.$ .mf-fly {mix-blend-mode:plus-lighter;fill:color-mix(in srgb,var(--glow) 64%,#fff);opacity:var(--alpha);filter:blur(.78px) drop-shadow(0 0 1.9px var(--glow)) drop-shadow(0 0 2px var(--glow));transform-origin:0 0}
.$[data-lit] .mf-art {transition:opacity .14s,left .18s ease-out,top .18s ease-out}
.$ .mf-fly:nth-child(3n){fill:#fffce8}
.$[data-lit] .mf-fly {animation:$-flock var(--speed) linear calc(var(--speed)*var(--lag)) infinite}
@keyframes $-flock {0%,100%{transform:translate(var(--x0),var(--y0))}25%{transform:translate(var(--x1),var(--y1))}50%{transform:translate(var(--x2),var(--y2))}75%{transform:translate(var(--x3),var(--y3))}}`;
    if(kind==='tesla')return base+`
.$ .mf-strike {opacity:0;stroke-linecap:round;stroke-linejoin:round}
.$[data-lit] .mf-strike {animation:$-strike var(--speed) steps(1,end) calc(var(--speed)*var(--lag)) infinite}
.$ .mf-core {stroke:white;stroke-width:.52}
.$ .mf-halo {stroke:var(--glow);stroke-width:1.8;filter:drop-shadow(0 0 1.6px var(--glow))}
.$ .mf-scar {stroke:var(--glow);opacity:.42;stroke-width:.29}
.$ .mf-remnant {opacity:.55}
.$[data-lit] .lumen-label {text-shadow:0 0 .45em var(--glow)}
.$[data-lit] .mf-field {background:radial-gradient(circle at var(--press-x) var(--press-y),color-mix(in srgb,var(--glow) 24%,transparent),transparent 49%)}
@keyframes $-strike {0%{opacity:1}11.11%,100%{opacity:0}}`;
    return base+`
.$[data-lit] .mf-field {animation:$-duration var(--speed) linear}
@keyframes $-duration {from{visibility:visible}to{visibility:visible}}
.$ .mf-rocket {stroke:#fffae2;stroke-width:.95;stroke-dasharray:8 70;stroke-dashoffset:9;opacity:0}
.$[data-lit] .mf-rocket {animation:$-launch var(--speed) linear both}
.$ .mf-flash {fill:#fff7d9;filter:blur(1.8px) drop-shadow(0 0 3px var(--glow));opacity:0}
.$[data-lit] .mf-flash {animation:$-flash var(--speed) linear both}
@keyframes $-flash {0%,15%{opacity:0;transform:scale(.15)}19%{opacity:1;transform:scale(1.6)}32%{opacity:.85}55%,100%{opacity:0;transform:scale(.7)}}
.$ .mf-spark {stroke:var(--glow);stroke-linecap:round;stroke-width:var(--weight);opacity:0;filter:drop-shadow(0 0 .8px var(--glow))}
.$ .mf-spark:nth-child(4n){stroke:#fffcd5}
.$[data-lit] .mf-spark {animation:$-burst var(--speed) cubic-bezier(.12,.52,.36,1) calc(var(--speed)*var(--lag)) both}
@keyframes $-launch {0%{stroke-dashoffset:9;opacity:1}17%{stroke-dashoffset:-55;opacity:1}18%,100%{opacity:0}}
@keyframes $-burst {0%,16%{opacity:0;transform:translate(0,0) scale(.2)}18%{opacity:1}44%{opacity:1;transform:translate(calc(var(--x)*.68),calc(var(--y)*.68))}83%,100%{opacity:0;transform:translate(var(--x),var(--end-y)) scale(.65)}}`;
  }
  return {kinds,surface,bind,rules};
})();
