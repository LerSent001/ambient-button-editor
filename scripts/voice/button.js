// Use the original dark Pill / Dither renderer with a beat-driven light field.
import { createPixelState, drawPixels } from './src/pixel';
import { voicePalettes } from './src/styles';
import { resolveVoiceDefaults, resolveVoiceStyle } from './src/presets';
import { parseRgb } from './src/color';

const spec=resolveVoiceDefaults('pill','dark','dither');
const style=resolveVoiceStyle('pill','dark');
const originalPalette=voicePalettes.colorful.dark.map(parseRgb);
const layers={...spec,brightness:style.brightness,glowWidth:spec.glowWidth*spec.scale,
  glowHeight:spec.glowHeight*spec.scale,coreSize:spec.coreSize*spec.scale};
const config={...spec,layers,theme:'dark',saturation:style.saturation,
  pixelDome:0,pixelMagnet:0,pixelDust:0,rangeWidth:1.4,
  bandWidth:spec.bandWidth*spec.scale,bandColors:{core:'255,255,255',above:'255,70,80',below:'80,140,255'}};
const tau=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
function hit(time,period,decay){
  const age=((time%period)+period)%period;
  return (1-Math.exp(-age*28))*Math.exp(-age*decay);
}

class VoicePixels extends HTMLElement {
  connectedCallback(){
    if(!this.firstElementChild)this.append(document.createElement('canvas'),document.createElement('canvas'));
    this.surface=this.lastElementChild;
    this.pixel=createPixelState(this.surface,this.firstElementChild);
    this.lastPaint='';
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
  pointer=event=>this.toggleAttribute('data-split',event.pointerType==='mouse' && this.mouseMedia.matches);
  merge=()=>this.removeAttribute('data-split');
  tick=()=>{this.paintFrame();this.raf=requestAnimationFrame(this.tick)};
  paintFrame(){
    const w=this.clientWidth,h=this.clientHeight;
    if(!w || !h || !this.pixel)return;
    const css=getComputedStyle(this);
    const value=k=>css.getPropertyValue('--lumen-'+k).trim();
    const phase=(Number(value('grainwave-phase'))||0)%1;
    const split=clamp(Number(value('grainwave-split'))||0);
    const grain=parseFloat(value('grain'))||1;
    const radiance=parseFloat(value('radiance')||'60')/100;
    const radius=Math.min(parseFloat(value('radius'))||0,w/2,h/2);
    const primary=value('primary'),secondary=value('secondary');
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const key=[w,h,ratio,phase,split,grain,radiance,radius,primary,secondary].join('|');
    if(key===this.lastPaint)return;
    this.lastPaint=key;
    const beat=phase*16;
    const kick=hit(beat,2,2.7),snare=hit(beat-1,2,3.8),hat=hit(beat-.5,.5,5.5);
    // Seven overlapping pools, with quieter bridges between the centre and
    // the two wings. The original sampler blends their hues at each cell.
    const centre=.64+.55*kick,wing=.82+.70*snare;
    const palette=originalPalette.slice();
    palette[0]=parseRgb(primary)||palette[0];
    palette[1]=parseRgb(secondary)||palette[1];
    const level=.42+.38*kick+.22*snare;
    const band=Array.from({length:49},(_,i)=>{
      const u=i/48,edge=Math.abs(2*u-1);
      const front=Math.exp(-Math.pow(edge/.32,2));
      const side=Math.exp(-Math.pow((edge-.86)/.22,2));
      return [u*w,h+1.8-(3.6+2.4*kick)*front-(2.9+2.4*snare)*side];
    });
    drawPixels(this.pixel,{...config,palette,pixelSize:grain,pixelGlow:radiance},{
      cw:w,ch:h,split,radius,
      lobeX:[.51,.17,.71,.055,.916,.36,.85].map(u=>u*w),
      lobeY:[0,0,1,0,0,2,0],
      lobeL:[centre,.78*wing,.39+.15*hat,wing,wing,.41+.16*hat,.76*wing],
      w:1.85*w/164,h:1.66*h/48,maskWidth:1.8,lift:4,cy:0,
      glow:.61+.18*level,beamX:w/2,hue:8*Math.sin(tau*phase),
      band,bandAlpha:.64+.18*level,bandSplit:2.8+1.25*hat,
      level,dt:0,pointer:null,gather:0
    });
  }
}
customElements.define('lumen-voice-pixels',VoicePixels);
