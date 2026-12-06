// Use the original dark Pill / Dither renderer with the original demo speech and a three-peak light field.
import { createPixelState, drawPixels } from './src/pixel';
import { voicePalettes } from './src/styles';
import { resolveVoiceDefaults, resolveVoiceStyle } from './src/presets';
import { demoLevel } from './demo';
import { parseRgb } from './src/color';

const spec=resolveVoiceDefaults('pill','dark','dither');
const style=resolveVoiceStyle('pill','dark');
const originalPalette=voicePalettes.colorful.dark.map(parseRgb);
const layers={...spec,brightness:style.brightness,glowWidth:spec.glowWidth*spec.scale,
  glowHeight:spec.glowHeight*spec.scale,coreSize:spec.coreSize*spec.scale};
const config={...spec,layers,theme:'dark',saturation:1+(style.saturation-1)*.55,
  pixelDome:0,pixelMagnet:0,pixelDust:0,rangeWidth:1.4,
  bandWidth:spec.bandWidth*spec.scale,bandColors:{core:'255,255,255',above:'205,205,205',below:'230,230,230'}};
// Integrate the source's speech phrase on a periodic timeline. Seeking or
// changing duration therefore needs no audio permission or live audio clock.
const hz=120,count=9*hz,envelope=new Float32Array(count);
let level=0;
for(let i=0;i<count*2;i++){
  const target=demoLevel((i%count)/hz);
  const tau=target>level ? .045 : .16;
  level+=(target-level)*(1-Math.exp(-1/(hz*tau)));
  if(i>=count)envelope[i%count]=level;
}
function speech(phase,delay){
  const position=((phase*count-delay*hz)%count+count)%count;
  const i=Math.floor(position),f=position-i;
  return envelope[i]*(1-f)+envelope[(i+1)%count]*f;
}
const colourKeys=['primary','secondary','grain-violet','grain-green','grain-amber','grain-indigo','grain-teal'];
const colourPositions=[.66,.27,.53,.11,.95,.40,.015];
const trailLifetime=420;
function pathSegment(a,b,time){
  const dx=b.x-a.x,dy=b.y-a.y;
  return {ax:a.x,ay:a.y,dx,dy,length2:dx*dx+dy*dy,time};
}

class VoicePixels extends HTMLElement {
  connectedCallback(){
    if(!this.firstElementChild)this.append(document.createElement('canvas'),document.createElement('canvas'));
    this.surface=this.lastElementChild;
    this.pixel=createPixelState(this.surface,this.firstElementChild);
    this.lastPaint='';
    this.trail=[];
    this.tip=null;
    this.hostButton=this.closest('button.lumen-grainwave');
    if(this.hostButton){
      this.mouseMedia=matchMedia('(any-hover: hover) and (any-pointer: fine)');
      this.hostButton.addEventListener('pointerenter',this.pointer);
      this.hostButton.addEventListener('pointermove',this.pointer);
      this.hostButton.addEventListener('pointerdown',this.pointer);
      this.hostButton.addEventListener('pointerleave',this.merge);
      this.hostButton.addEventListener('pointercancel',this.merge);
      this.mouseMedia.addEventListener('change',this.merge);
      window.addEventListener('blur',this.merge);
    }
    this.observer=new IntersectionObserver(entries=>{
      cancelAnimationFrame(this.raf);
      if(entries.at(-1).isIntersecting && this.isConnected)this.tick();
    });
    this.observer.observe(this);
    this.paintFrame();
  }
  disconnectedCallback(){
    this.observer.disconnect();
    cancelAnimationFrame(this.raf);
    if(this.hostButton){
      this.hostButton.removeEventListener('pointerenter',this.pointer);
      this.hostButton.removeEventListener('pointermove',this.pointer);
      this.hostButton.removeEventListener('pointerdown',this.pointer);
      this.hostButton.removeEventListener('pointerleave',this.merge);
      this.hostButton.removeEventListener('pointercancel',this.merge);
      this.mouseMedia.removeEventListener('change',this.merge);
      window.removeEventListener('blur',this.merge);
    }
    this.merge();
  }
  pointer=event=>{
    if(event.pointerType!=='mouse' || !this.mouseMedia.matches){
      this.tip=null;this.trail.length=0;return;
    }
    const rect=this.getBoundingClientRect();
    if(!rect.width || !rect.height)return;
    const point={x:(event.clientX-rect.left)*this.clientWidth/rect.width,
      y:(event.clientY-rect.top)*this.clientHeight/rect.height};
    const now=performance.now();
    if(this.tip && Math.hypot(point.x-this.tip.x,point.y-this.tip.y)<.45)return;
    this.trail.push(pathSegment(this.tip||point,point,now));
    if(this.trail.length>40)this.trail.shift();
    this.tip=point;
  };
  merge=()=>{
    if(this.tip)this.trail.push(pathSegment(this.tip,this.tip,performance.now()));
    this.tip=null;
  };
  tick=()=>{this.paintFrame();this.raf=requestAnimationFrame(this.tick)};
  paintFrame(){
    const w=this.clientWidth,h=this.clientHeight;
    if(!w || !h || !this.pixel)return;
    const css=getComputedStyle(this);
    const value=k=>css.getPropertyValue('--lumen-'+k).trim();
    const phase=(Number(value('grainwave-phase'))||0)%1;
    const now=performance.now();
    while(this.trail.length && now-this.trail[0].time>=trailLifetime)this.trail.shift();
    const trail=this.trail.map(segment=>({...segment,weight:(1-(now-segment.time)/trailLifetime)**2}));
    if(this.tip)trail.push({...pathSegment(this.tip,this.tip,now),weight:1});
    const grain=parseFloat(value('grain'))||1;
    const radiance=parseFloat(value('radiance')||'60')/100;
    const radius=Math.min(parseFloat(value('radius'))||0,w/2,h/2);
    const colours=colourKeys.map(value);
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const key=[w,h,ratio,phase,this.trail.length?now:0,this.tip?.x,this.tip?.y,grain,radiance,radius,...colours].join('|');
    if(key===this.lastPaint)return;
    this.lastPaint=key;
    if(this.colourColumns?.length!==w+1){
      this.colourColumns=Array.from({length:w+1},(_,x)=>colourPositions.map(position=>
        Math.exp(-.5*((x/w-position)/.115)**2)));
    }
    const palette=colours.map((colour,i)=>parseRgb(colour)||originalPalette[i]);
    // The speech recording has rests. Keep a travelling ripple underneath it.
    // Integer harmonics and a periodic envelope meet smoothly across the seam.
    const angle=phase*2*Math.PI;
    const drive=(position,delay)=>.21+.10*Math.sin(3*angle-4.8*position)
      +.065*Math.sin(5*angle+3.4*position)+.82*speech(phase+.12,delay);
    const level=drive(.5,0),left=drive(.12,.095),right=drive(.88,.17);
    const centre=.39+1.25*level,wingLeft=.42+1.19*left,wingRight=.41+1.18*right;
    // Subpixel displacement carries the motion through low-energy dither thresholds.
    if(this.rippleY?.length!==w+1)this.rippleY=new Float32Array(w+1);
    for(let x=0;x<=w;x++){
      const u=x/w;
      this.rippleY[x]=.62*Math.sin(3*angle-9*u)+.24*Math.sin(5*angle+4*u);
    }
    const band=Array.from({length:49},(_,i)=>{
      const u=i/48,edge=Math.abs(2*u-1);
      const front=Math.exp(-Math.pow(edge/.32,2));
      const side=Math.exp(-Math.pow((edge-.86)/.22,2));
      return [u*w,h-.20-(2.4+5.1*level)*front-(1.6+5.2*(u<.5?left:right))*side];
    });
    drawPixels(this.pixel,{...config,palette,pixelSize:grain,pixelGlow:radiance},{
      cw:w,ch:h,trail,radius,rippleY:this.rippleY,colourColumns:this.colourColumns,
      lobeX:[.51,.17,.71,.055,.916,.36,.85].map(u=>u*w),
      lobeY:[0,0,.4,0,0,.5,0],
      lobeL:[centre,.83*wingLeft,.47+.34*right,wingLeft,wingRight,.49+.36*left,.80*wingRight],
      w:2.55*w/164,h:1.66*h/48,maskWidth:1.8,lift:4,cy:0,
      glow:.61+.18*level,beamX:w/2,hue:0,
      band,bandAlpha:.64+.18*level,bandSplit:2.6+1.8*level,
      level,dt:0,pointer:null,gather:0
    });
  }
}
customElements.define('lumen-voice-pixels',VoicePixels);
