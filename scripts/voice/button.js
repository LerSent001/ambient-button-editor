// Grain Wave uses Voice Glow's ordered dither and two-canvas halo. Positions
// are derived from the CSS clock so preview, export and a paused frame agree.
import { BAYER, hash, DPR_MAX, GLOW_DOWNSCALE } from './src/pixel';
import { parseRgb } from './src/color';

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
    this.ctx=this.surface.getContext('2d');
    this.halo=this.firstElementChild;
    this.glowCtx=this.halo.getContext('2d');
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
    if(!w || !h || !this.ctx || !this.glowCtx)return;
    const css=getComputedStyle(this);
    const value=k=>css.getPropertyValue('--lumen-'+k).trim();
    const phase=(Number(value('grainwave-phase'))||0)%1;
    const split=clamp(Number(value('grainwave-split'))||0);
    const pitch=2.05*(parseFloat(value('grain'))||1);
    const radius=Math.min(parseFloat(value('radius'))||0,w/2,h/2);
    const primary=value('primary'),secondary=value('secondary');
    const ratio=Math.min(DPR_MAX,window.devicePixelRatio||1);
    const key=[w,h,ratio,phase,split,pitch,radius,primary,secondary].join('|');
    if(key===this.lastPaint)return;
    this.lastPaint=key;
    const ctx=this.ctx,canvas=this.surface;
    const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
    if(canvas.width!==pw || canvas.height!==ph){canvas.width=pw;canvas.height=ph}
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);

    const mint=parseRgb(primary)||[98,234,194],amber=parseRgb(secondary)||[255,185,111];
    const columns=Math.max(5,Math.round(w/pitch)),step=w/columns;
    const beat=phase*16;
    for(let c=0;c<columns;c++){
      const u=(c+.5)/columns,edge=Math.abs(2*u-1);
      // The compressed column intervals leave four real channels, with the
      // two outside ends anchored to the rounded silhouette.
      const bank=Math.min(4,Math.floor(u*5)),local=u*5-bank;
      const gap=Math.min(w*.038,6)*split;
      const x=bank*((w-4*gap)/5+gap)+local*(w-4*gap)/5;
      const dx=Math.max(0,radius-Math.min(x,w-x));
      const floor=h-.65-radius+Math.sqrt(Math.max(0,radius*radius-dx*dx));
      const centre=Math.exp(-Math.pow(edge/.29,2));
      const wing=Math.exp(-Math.pow((edge-.89)/.245,2));
      const kick=hit(beat-.14*edge,2,2.7);
      const snare=hit(beat-1-.12*(1-edge),2,3.8);
      const hat=hit(beat-.50-.08*edge,.5,5.5);
      const accent=1+.12*Math.cos(tau*phase*4);
      const height=h*(.080+centre*(.115+.11*kick*accent)+wing*(.095+.13*snare)+.028*hat)
        *(.91+.15*hash(c,7));
      const mix=clamp(.07+.88*centre+.08*Math.cos(tau*u*2));
      const rgb=mint.map((v,i)=>Math.round(v+(amber[i]-v)*mix));
      const body='rgb('+rgb.join(',')+')';
      const tip='rgb('+rgb.map(v=>Math.round(v+(255-v)*.38)).join(',')+')';
      const size=Math.min(step*.81,pitch*.84);
      for(let r=0;r*step<height;r++){
        const v=clamp((height-r*step)/step);
        const threshold=BAYER[(r%4)*4+c%4];
        const cap=r>0 && height-r*step<1.7*step && threshold<.66;
        ctx.fillStyle=cap?tip:body;
        const alpha=(cap ? .96 : .59+.39*(1-r*step/height))*(.77+.23*hash(c,r));
        ctx.globalAlpha=alpha*clamp((v-threshold)*2.4+.42);
        ctx.fillRect(x-size*.5,floor-size-r*step,size,size);
      }
    }
    ctx.globalAlpha=1;
    const gw=Math.max(1,Math.ceil(w/GLOW_DOWNSCALE)),gh=Math.max(1,Math.ceil(h/GLOW_DOWNSCALE));
    if(this.halo.width!==gw || this.halo.height!==gh){this.halo.width=gw;this.halo.height=gh}
    this.glowCtx.clearRect(0,0,gw,gh);
    this.glowCtx.drawImage(canvas,0,0,gw,gh);
  }
}
customElements.define('lumen-voice-pixels',VoicePixels);
