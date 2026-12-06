// Built against the pinned MIT Voice Glow sources by build.py.
import { createPixelState, drawPixels } from './src/pixel';
import { voiceLobes, voicePalettes, LOBE_SPAN } from './src/styles';
import { resolveVoiceDefaults, resolveVoiceStyle } from './src/presets';
import { parseRgb } from './src/color';
import { bandPoints, edgeEnvelope, follow, shape, pingPong } from './src/voiceDriver';
import { demoLevel } from './demo';

const spec = resolveVoiceDefaults('pill', 'dark', 'dither');
const style = resolveVoiceStyle('pill', 'dark');
const config = {...spec, theme:'dark', pixelDome:0, pixelMagnet:0, pixelDust:0,
  saturation:style.saturation, palette:voicePalettes.colorful.dark.map(parseRgb),
  layers:{...spec, brightness:style.brightness},
  bandColors:{core:'255,255,255',above:'255,70,80',below:'80,140,255'}};
for (const key of ['rangeWidth','rangeHeight','bandWidth','bandOffset','bandTailOverflow','bend','lobeSpacing']) config[key] *= spec.scale;
for (const key of ['glowWidth','glowHeight','coreSize']) config.layers[key] *= spec.scale;

// One repeatable phrase. Integrate the original envelope once, so a seek,
// pause or change of duration paints the same signal in every host.
const hz = 120, frames = hz * 9, envelope = [];
let previous = [0,0,0,0];
for (let i = 0; i < frames * 2; i++) {
  const t = (i % frames) / hz, raw = demoLevel(t);
  const bands = [raw,raw,raw*(.72+.28*Math.sin(t*9.1)),raw*(.6+.4*Math.sin(t*13.7+2))];
  previous = bands.map((value,b) => follow(previous[b],shape(value,b ? .009 : .015),1/hz,.325,b ? .989 : .86));
  if (i >= frames) envelope.push(previous);
}

class VoicePixels extends HTMLElement {
  connectedCallback() {
    if (!this.firstElementChild) this.append(document.createElement('canvas'),document.createElement('canvas'));
    this.pixel = createPixelState(this.lastElementChild,this.firstElementChild);
    this.lastPaint = '';
    this.observer = new IntersectionObserver(entries => {
      cancelAnimationFrame(this.raf);
      if (entries.at(-1).isIntersecting && this.isConnected) this.tick();
    });
    this.observer.observe(this);
    this.paintFrame();
  }
  disconnectedCallback() { this.observer.disconnect(); cancelAnimationFrame(this.raf); }
  tick = () => { this.paintFrame(); this.raf = requestAnimationFrame(this.tick); };
  paintFrame() {
    if (!this.pixel || !this.clientWidth || !this.clientHeight) return;
    const css = getComputedStyle(this);
    const phase = Number(css.getPropertyValue('--lumen-grainwave-phase')) || 0;
    const cw = this.clientWidth, ch = this.clientHeight;
    const t = (phase * 9 + 2) % 9, sample = t * hz;
    const left = Math.floor(sample) % frames, fraction = sample % 1;
    const key = [phase,cw,ch,devicePixelRatio, ...['primary','secondary','grain','radiance'].map(k=>css.getPropertyValue('--lumen-'+k))].join('/');
    if (key === this.lastPaint) return;
    this.lastPaint = key;
    const channels = envelope[left].map((v,k)=>v+(envelope[(left+1)%frames][k]-v)*fraction);
    const level = channels[0], eff = level + (1-level)*spec.idle*(.5+.5*Math.sin(2*Math.PI*t/5.2));
    const h = .5 + spec.reach*eff, w = .85 + spec.spread*eff, lift = config.bend*eff;
    const span = LOBE_SPAN*config.lobeSpacing;
    const x = voiceLobes.map(l=>l.x*config.lobeSpacing);
    const palette = [...config.palette];
    palette[0] = parseRgb(css.getPropertyValue('--lumen-primary')) || palette[0];
    palette[1] = parseRgb(css.getPropertyValue('--lumen-secondary')) || palette[1];
    const paint = {...config,palette,pixelSize:parseFloat(css.getPropertyValue('--lumen-grain'))||spec.pixelSize,
      pixelGlow:parseFloat(css.getPropertyValue('--lumen-radiance') || '60')/100};
    const band = bandPoints(paint,{cx:0,w,h,mw:1,lift,level,corner:0},cw,ch);
    drawPixels(this.pixel,paint,{cw,ch,lobeX:x.map(v=>cw/2+v*w),lobeY:x.map(()=>0),
      lobeL:x.map((v,i)=>(.6+.7*channels[1+voiceLobes[i].band])*edgeEnvelope(v,span)),
      w,h,maskWidth:1,lift,cy:0,glow:.15+.85*eff,beamX:cw/2,hue:-24+48*pingPong(t/12),
      band,bandAlpha:eff,bandSplit:(4+12*config.bandAberration*(.35+.65*level))*spec.scale,
      level,dt:0,pointer:null,gather:0});
  }
}
if (!customElements.get('lumen-voice-pixels')) customElements.define('lumen-voice-pixels',VoicePixels);
