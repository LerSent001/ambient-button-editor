function installLumenVoicePixels(){
if(customElements.get("lumen-voice-pixels"))return;
/* Voice Glow 5dce62116d141d4d30b5ba52b9b2c98a565c8319
MIT License

Copyright (c) 2026 Jakub Antalik

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
  // src/color.ts
  function parseRgb(color) {
    let c = color.trim(), hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      let h = hex[1].length === 3 ? hex[1].split("").map((ch) => ch + ch).join("") : hex[1];
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    let fn = c.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    return fn ? [Math.round(+fn[1]), Math.round(+fn[2]), Math.round(+fn[3])] : null;
  }

  // src/styles.ts
  var voiceLobes = [
    { x: 0, w: 74, h: 46, band: 0 },
    { x: -36, w: 54, h: 40, band: 1 },
    { x: 36, w: 54, h: 40, band: 1 },
    { x: -72, w: 48, h: 32, band: 2 },
    { x: 72, w: 48, h: 32, band: 2 },
    { x: -108, w: 42, h: 26, band: 1 },
    { x: 108, w: 42, h: 26, band: 1 }
  ], LOBE_SPACING = 36, LOBE_SPAN = LOBE_SPACING * voiceLobes.length;

  // src/pixel.ts
  var DPR_MAX = 2;
  function hash(c, r) {
    let h = Math.imul(c, 668265261) ^ Math.imul(r, 374761393);
    return h = Math.imul(h ^ h >>> 15, 2246822507), h ^= h >>> 13, (h >>> 0) / 4294967296;
  }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), GLOW_DOWNSCALE = 4;
  var LOBES = voiceLobes.length, lobeRgb = new Float32Array(LOBES * 3), lobeIrx = new Float32Array(LOBES), lobeIry = new Float32Array(LOBES), weights = new Float32Array(LOBES), hues = new Float32Array(LOBES);
  var bandRgb = new Float32Array(9);
  var bandYs = new Float32Array(0);
  var bandPull = new Float32Array(3);
  var mix = new Float32Array(3);

  // button.js
  var tau = 2 * Math.PI, clamp = (x) => Math.max(0, Math.min(1, x));
  function hit(time, period, decay) {
    let age = (time % period + period) % period;
    return (1 - Math.exp(-age * 28)) * Math.exp(-age * decay);
  }
  var VoicePixels = class extends HTMLElement {
    connectedCallback() {
      this.firstElementChild || this.append(document.createElement("canvas"), document.createElement("canvas")), this.surface = this.lastElementChild, this.ctx = this.surface.getContext("2d"), this.halo = this.firstElementChild, this.glowCtx = this.halo.getContext("2d"), this.lastPaint = "", this.hostButton = this.closest("button.lumen-grainwave"), this.hostButton && (this.mouseMedia = matchMedia("(any-hover: hover) and (any-pointer: fine)"), this.hostButton.addEventListener("pointerenter", this.pointer), this.hostButton.addEventListener("pointermove", this.pointer), this.hostButton.addEventListener("pointerdown", this.pointer), this.hostButton.addEventListener("pointerleave", this.merge), this.hostButton.addEventListener("pointercancel", this.merge), this.mouseMedia.addEventListener("change", this.merge), window.addEventListener("blur", this.merge)), this.observer = new IntersectionObserver((entries) => {
        cancelAnimationFrame(this.raf), entries.at(-1).isIntersecting && this.isConnected && this.tick();
      }), this.observer.observe(this), this.paintFrame();
    }
    disconnectedCallback() {
      this.observer.disconnect(), cancelAnimationFrame(this.raf), this.hostButton && (this.hostButton.removeEventListener("pointerenter", this.pointer), this.hostButton.removeEventListener("pointermove", this.pointer), this.hostButton.removeEventListener("pointerdown", this.pointer), this.hostButton.removeEventListener("pointerleave", this.merge), this.hostButton.removeEventListener("pointercancel", this.merge), this.mouseMedia.removeEventListener("change", this.merge), window.removeEventListener("blur", this.merge)), this.merge();
    }
    pointer = (event) => this.toggleAttribute("data-split", event.pointerType === "mouse" && this.mouseMedia.matches);
    merge = () => this.removeAttribute("data-split");
    tick = () => {
      this.paintFrame(), this.raf = requestAnimationFrame(this.tick);
    };
    paintFrame() {
      let w = this.clientWidth, h = this.clientHeight;
      if (!w || !h || !this.ctx || !this.glowCtx) return;
      let css = getComputedStyle(this), value = (k) => css.getPropertyValue("--lumen-" + k).trim(), phase = (Number(value("grainwave-phase")) || 0) % 1, split = clamp(Number(value("grainwave-split")) || 0), pitch = 2.05 * (parseFloat(value("grain")) || 1), radius = Math.min(parseFloat(value("radius")) || 0, w / 2, h / 2), primary = value("primary"), secondary = value("secondary"), ratio = Math.min(DPR_MAX, window.devicePixelRatio || 1), key = [w, h, ratio, phase, split, pitch, radius, primary, secondary].join("|");
      if (key === this.lastPaint) return;
      this.lastPaint = key;
      let ctx = this.ctx, canvas = this.surface, pw = Math.round(w * ratio), ph = Math.round(h * ratio);
      (canvas.width !== pw || canvas.height !== ph) && (canvas.width = pw, canvas.height = ph), ctx.setTransform(ratio, 0, 0, ratio, 0, 0), ctx.clearRect(0, 0, w, h);
      let mint = parseRgb(primary) || [98, 234, 194], amber = parseRgb(secondary) || [255, 185, 111], columns = Math.max(5, Math.round(w / pitch)), step = w / columns, beat = phase * 16;
      for (let c = 0; c < columns; c++) {
        let u = (c + 0.5) / columns, edge = Math.abs(2 * u - 1), bank = Math.min(4, Math.floor(u * 5)), local = u * 5 - bank, gap = Math.min(w * 0.038, 6) * split, x = bank * ((w - 4 * gap) / 5 + gap) + local * (w - 4 * gap) / 5, dx = Math.max(0, radius - Math.min(x, w - x)), floor = h - 0.65 - radius + Math.sqrt(Math.max(0, radius * radius - dx * dx)), centre = Math.exp(-Math.pow(edge / 0.29, 2)), wing = Math.exp(-Math.pow((edge - 0.89) / 0.245, 2)), kick = hit(beat - 0.14 * edge, 2, 2.7), snare = hit(beat - 1 - 0.12 * (1 - edge), 2, 3.8), hat = hit(beat - 0.5 - 0.08 * edge, 0.5, 5.5), accent = 1 + 0.12 * Math.cos(tau * phase * 4), height = h * (0.08 + centre * (0.115 + 0.11 * kick * accent) + wing * (0.095 + 0.13 * snare) + 0.028 * hat) * (0.91 + 0.15 * hash(c, 7)), mix2 = clamp(0.07 + 0.88 * centre + 0.08 * Math.cos(tau * u * 2)), rgb = mint.map((v, i) => Math.round(v + (amber[i] - v) * mix2)), body = "rgb(" + rgb.join(",") + ")", tip = "rgb(" + rgb.map((v) => Math.round(v + (255 - v) * 0.38)).join(",") + ")", size = Math.min(step * 0.81, pitch * 0.84);
        for (let r = 0; r * step < height; r++) {
          let v = clamp((height - r * step) / step), threshold = BAYER[r % 4 * 4 + c % 4], cap = r > 0 && height - r * step < 1.7 * step && threshold < 0.66;
          ctx.fillStyle = cap ? tip : body;
          let alpha = (cap ? 0.96 : 0.59 + 0.39 * (1 - r * step / height)) * (0.77 + 0.23 * hash(c, r));
          ctx.globalAlpha = alpha * clamp((v - threshold) * 2.4 + 0.42), ctx.fillRect(x - size * 0.5, floor - size - r * step, size, size);
        }
      }
      ctx.globalAlpha = 1;
      let gw = Math.max(1, Math.ceil(w / GLOW_DOWNSCALE)), gh = Math.max(1, Math.ceil(h / GLOW_DOWNSCALE));
      (this.halo.width !== gw || this.halo.height !== gh) && (this.halo.width = gw, this.halo.height = gh), this.glowCtx.clearRect(0, 0, gw, gh), this.glowCtx.drawImage(canvas, 0, 0, gw, gh);
    }
  };
  customElements.define("lumen-voice-pixels", VoicePixels);
})();
}
if(typeof customElements!=="undefined")installLumenVoicePixels();
