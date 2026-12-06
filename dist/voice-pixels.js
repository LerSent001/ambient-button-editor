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
  // grain-geometry.js
  function partGrain(x, y, column, row, trail) {
    let pushX = 0, pushY = 0, strongest = 0, reach = 12;
    for (let segment of trail) {
      let { ax, ay, dx, dy, length2, weight } = segment, along = length2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length2)) : 0, vx = x - (ax + along * dx), vy = y - (ay + along * dy), distance = Math.hypot(vx, vy);
      if (distance >= reach) continue;
      let falloff = 1 - distance / reach, force = weight * falloff * falloff * (3 - 2 * falloff);
      if (force <= strongest) continue;
      strongest = force;
      let angle = distance > 0.05 ? Math.atan2(vy, vx) : column * 2.4 + row * 1.7;
      pushX = Math.cos(angle) * 7.6 * force, pushY = Math.sin(angle) * 5.6 * force;
    }
    return [pushX, pushY];
  }
  function cornerLift(x, width, radius) {
    let dx = Math.max(0, radius - Math.min(x, width - x));
    return radius - Math.sqrt(Math.max(0, radius * radius - dx * dx));
  }
  function grainMark(path, x, y, size, on, energy) {
    if (on && energy >= 0.46)
      path.rect(x - size / 2, y - size / 2, size, size);
    else {
      let r = size * (on ? 0.38 : 0.56);
      path.moveTo(x + r, y), path.arc(x, y, r, 0, Math.PI * 2);
    }
  }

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
  ], LOBE_SPACING = 36, LOBE_SPAN = LOBE_SPACING * voiceLobes.length, voicePalettes = {
    colorful: {
      dark: [
        "rgb(255, 70, 120)",
        "rgb(60, 190, 255)",
        "rgb(175, 70, 255)",
        "rgb(60, 220, 130)",
        "rgb(255, 150, 40)",
        "rgb(90, 100, 255)",
        "rgb(40, 200, 190)"
      ],
      // Candy on white: pinks, sky, lavender, mint, peach, periwinkle,
      // aqua — pastel bodies that the light preset's saturation lifts.
      // Candy on white: gold, sky, violet, rose, peach, periwinkle, aqua —
      // tuned in the Studio; the light preset's saturation lifts them.
      light: [
        "rgb(255, 201, 21)",
        "rgb(126, 196, 255)",
        "rgb(180, 40, 230)",
        "rgb(235, 100, 160)",
        "rgb(255, 176, 122)",
        "rgb(154, 160, 255)",
        "rgb(127, 217, 238)"
      ]
    },
    mono: {
      dark: [
        "rgb(215, 215, 215)",
        "rgb(180, 180, 180)",
        "rgb(190, 190, 190)",
        "rgb(160, 160, 160)",
        "rgb(170, 170, 170)",
        "rgb(150, 150, 150)",
        "rgb(155, 155, 155)"
      ],
      light: [
        "rgb(60, 60, 60)",
        "rgb(90, 90, 90)",
        "rgb(85, 85, 85)",
        "rgb(110, 110, 110)",
        "rgb(105, 105, 105)",
        "rgb(125, 125, 125)",
        "rgb(120, 120, 120)"
      ]
    },
    ocean: {
      dark: [
        "rgb(80, 140, 255)",
        "rgb(40, 200, 230)",
        "rgb(120, 90, 255)",
        "rgb(30, 170, 210)",
        "rgb(160, 80, 240)",
        "rgb(60, 110, 255)",
        "rgb(40, 190, 180)"
      ],
      light: [
        "rgb(40, 100, 240)",
        "rgb(20, 160, 200)",
        "rgb(90, 60, 230)",
        "rgb(20, 130, 180)",
        "rgb(130, 50, 220)",
        "rgb(40, 80, 230)",
        "rgb(20, 150, 150)"
      ]
    },
    sunset: {
      dark: [
        "rgb(255, 110, 60)",
        "rgb(255, 180, 40)",
        "rgb(255, 60, 90)",
        "rgb(255, 210, 80)",
        "rgb(240, 70, 140)",
        "rgb(255, 140, 50)",
        "rgb(230, 50, 110)"
      ],
      light: [
        "rgb(235, 80, 30)",
        "rgb(230, 150, 10)",
        "rgb(230, 30, 70)",
        "rgb(225, 175, 30)",
        "rgb(215, 40, 110)",
        "rgb(235, 110, 20)",
        "rgb(205, 30, 90)"
      ]
    },
    forest: {
      dark: [
        "rgb(70, 220, 120)",
        "rgb(40, 200, 180)",
        "rgb(140, 230, 80)",
        "rgb(30, 170, 140)",
        "rgb(190, 235, 70)",
        "rgb(50, 190, 110)",
        "rgb(30, 150, 120)"
      ],
      light: [
        "rgb(30, 170, 80)",
        "rgb(20, 150, 130)",
        "rgb(90, 180, 30)",
        "rgb(20, 130, 100)",
        "rgb(130, 180, 20)",
        "rgb(30, 150, 80)",
        "rgb(20, 120, 90)"
      ]
    },
    candy: {
      dark: [
        "rgb(255, 90, 170)",
        "rgb(255, 120, 220)",
        "rgb(210, 80, 255)",
        "rgb(255, 150, 190)",
        "rgb(180, 110, 255)",
        "rgb(255, 70, 140)",
        "rgb(230, 100, 240)"
      ],
      light: [
        "rgb(235, 40, 140)",
        "rgb(230, 70, 190)",
        "rgb(180, 40, 230)",
        "rgb(235, 100, 160)",
        "rgb(150, 70, 230)",
        "rgb(230, 30, 110)",
        "rgb(200, 60, 210)"
      ]
    },
    ice: {
      dark: [
        "rgb(150, 230, 255)",
        "rgb(90, 200, 255)",
        "rgb(190, 240, 255)",
        "rgb(120, 190, 255)",
        "rgb(160, 220, 250)",
        "rgb(80, 170, 255)",
        "rgb(200, 235, 255)"
      ],
      light: [
        "rgb(30, 160, 220)",
        "rgb(20, 130, 210)",
        "rgb(60, 180, 230)",
        "rgb(40, 120, 220)",
        "rgb(50, 160, 220)",
        "rgb(20, 110, 220)",
        "rgb(70, 170, 230)"
      ]
    },
    gold: {
      dark: [
        "rgb(255, 200, 70)",
        "rgb(255, 170, 40)",
        "rgb(255, 220, 110)",
        "rgb(240, 150, 30)",
        "rgb(255, 235, 140)",
        "rgb(230, 160, 40)",
        "rgb(250, 210, 90)"
      ],
      light: [
        "rgb(200, 140, 10)",
        "rgb(190, 120, 0)",
        "rgb(210, 160, 30)",
        "rgb(180, 110, 0)",
        "rgb(205, 170, 40)",
        "rgb(175, 115, 5)",
        "rgb(195, 150, 20)"
      ]
    }
  };

  // src/pixel.ts
  var DPR_MAX = 2, DITHER_CELL = 3.2, DITHER_LEVELS = 12;
  function hash(c, r) {
    let h = Math.imul(c, 668265261) ^ Math.imul(r, 374761393);
    return h = Math.imul(h ^ h >>> 15, 2246822507), h ^= h >>> 13, (h >>> 0) / 4294967296;
  }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), GLOW_DOWNSCALE = 4, GHOST_ALPHA = 0.16, liftedCells = /* @__PURE__ */ new WeakMap();
  function lifted(st) {
    let l = liftedCells.get(st.canvas);
    if (!l) return null;
    let now = performance.now(), out = /* @__PURE__ */ new Set();
    return l.forEach((until, cell) => {
      now > until ? l.delete(cell) : out.add(cell);
    }), l.size || liftedCells.delete(st.canvas), out.size ? out : null;
  }
  function pushLit(st, x, y, s, v, rgb, m = -1) {
    if (st.litN >= st.litX.length) {
      let n = Math.max(1024, st.litX.length * 2), grow = (a, make) => {
        let b = make(n);
        return b.set(a), b;
      };
      st.litX = grow(st.litX, (k) => new Float32Array(k)), st.litY = grow(st.litY, (k) => new Float32Array(k)), st.litS = grow(st.litS, (k) => new Float32Array(k)), st.litV = grow(st.litV, (k) => new Float32Array(k)), st.litC = grow(st.litC, (k) => new Int32Array(k)), st.litM = grow(st.litM, (k) => new Int32Array(k));
    }
    let i = st.litN++;
    st.litX[i] = x, st.litY[i] = y, st.litS[i] = s, st.litV[i] = v, st.litC[i] = rgb, st.litM[i] = m;
  }
  var MAGNET_REACH = 140, MAGNET_COUNT = 16, MAGNET_PULL = 0.95, MAGNET_K = 170, MAGNET_DAMP = 13;
  function createPixelState(canvas, glowCanvas) {
    let ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let glowCtx = glowCanvas?.getContext("2d") ?? null, none = new Float32Array(0);
    return {
      canvas,
      ctx,
      glowCanvas: glowCtx ? glowCanvas : null,
      glowCtx,
      magnetKey: "",
      mx: none,
      my: none,
      mvx: none,
      mvy: none,
      litX: none,
      litY: none,
      litS: none,
      litV: none,
      litC: new Int32Array(0),
      litM: new Int32Array(0),
      litN: 0,
      dust: none,
      dustC: new Int32Array(0),
      dustCols: 0,
      dustAny: !1,
      travelX: NaN,
      travelV: 0
    };
  }
  var LOBES = voiceLobes.length, lobeRgb = new Float32Array(LOBES * 3), lobeIrx = new Float32Array(LOBES), lobeIry = new Float32Array(LOBES), weights = new Float32Array(LOBES), hues = new Float32Array(LOBES);
  var HUE_VIVID = 1.35, bandRgb = new Float32Array(9), bandX0 = 0, bandStep = 1, bandYs = new Float32Array(0), bandLen = 0, bandAlpha = 0, bandSigma = 1, bandDy = 0, bandEnds = 0.18, bandV = 0, bandPull = new Float32Array(3), ditherBand = /* @__PURE__ */ new Map(), ditherStyle = () => "", BAND_GLOW_MIN = 0.12, BAND_GLOW_PASSES = 2, BAND_GROW = 0.6, BAND_PULL = 2.5;
  function hueMatrix(deg) {
    let a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [
      0.213 + c * 0.787 - s * 0.213,
      0.715 - c * 0.715 - s * 0.715,
      0.072 - c * 0.072 + s * 0.928,
      0.213 - c * 0.213 + s * 0.143,
      0.715 + c * 0.285 + s * 0.14,
      0.072 - c * 0.072 - s * 0.283,
      0.213 - c * 0.213 - s * 0.787,
      0.715 - c * 0.715 + s * 0.715,
      0.072 + c * 0.928 + s * 0.072
    ];
  }
  function saturateMatrix(s) {
    return [
      0.213 + 0.787 * s,
      0.715 - 0.715 * s,
      0.072 - 0.072 * s,
      0.213 - 0.213 * s,
      0.715 + 0.285 * s,
      0.072 - 0.072 * s,
      0.213 - 0.213 * s,
      0.715 - 0.715 * s,
      0.072 + 0.928 * s
    ];
  }
  function apply(m, r, g, b, out, at) {
    out[at] = Math.min(1, Math.max(0, m[0] * r + m[1] * g + m[2] * b)), out[at + 1] = Math.min(1, Math.max(0, m[3] * r + m[4] * g + m[5] * b)), out[at + 2] = Math.min(1, Math.max(0, m[6] * r + m[7] * g + m[8] * b));
  }
  function prepareBand(config2, f) {
    bandAlpha = 0;
    let pts = f.band;
    if (!pts || pts.length < 2 || config2.bandWidth <= 0 || (bandAlpha = Math.min(1, 0.6 * config2.bandStrength * f.bandAlpha) * 0.85, bandAlpha <= 4e-3)) return;
    bandYs.length < pts.length && (bandYs = new Float32Array(pts.length)), bandLen = pts.length, bandX0 = pts[0][0], bandStep = (pts[pts.length - 1][0] - bandX0) / (pts.length - 1) || 1;
    for (let i = 0; i < pts.length; i++) bandYs[i] = pts[i][1];
    bandSigma = Math.max(0.9, 1.5 * config2.bandWidth * (1 + 0.35 * f.level)), bandDy = f.bandSplit * 0.55, bandEnds = config2.bandTail > 0 ? 0.015 : 0.18;
    let h = hueMatrix(f.hue), sat = saturateMatrix(config2.saturation), b = config2.layers.brightness, tmp = new Float32Array(3), strands = [config2.bandColors.core, config2.bandColors.above, config2.bandColors.below];
    for (let j = 0; j < 3; j++) {
      let [r, g, bl] = strands[j].split(",").map((v) => Number(v) / 255);
      apply(h, r, g, bl, tmp, 0), apply(sat, Math.min(1, tmp[0] * b), Math.min(1, tmp[1] * b), Math.min(1, tmp[2] * b), bandRgb, j * 3);
    }
  }
  function lobeColours(config2, hue) {
    let h = hueMatrix(hue), sat = saturateMatrix(config2.saturation), b = config2.layers.brightness, tmp = new Float32Array(3);
    for (let i = 0; i < LOBES; i++) {
      let [r, g, bl] = config2.palette[i % config2.palette.length];
      apply(h, r / 255, g / 255, bl / 255, tmp, 0), apply(sat, Math.min(1, tmp[0] * b), Math.min(1, tmp[1] * b), Math.min(1, tmp[2] * b), lobeRgb, i * 3);
    }
  }
  var leanCx = 0, leanDir = 0, leanW = 0, leanTail = 1, LEAN = 0.5, domeK = 0, domeCx = 0, domeIhw = 0;
  function domeAt(x) {
    if (domeK <= 0) return 1;
    let u = (x - domeCx) * domeIhw;
    return 1 + domeK * u * u;
  }
  function lobeField(x, y, f, fade) {
    let dark = 1, dome = domeAt(x), column = Math.max(0, Math.min(f.colourColumns.length - 1, Math.round(x)));
    for (let i = 0; i < LOBES; i++) {
      let dx = (x - f.lobeX[i]) * lobeIrx[i], dy = (y - (f.ch + f.lobeY[i])) * lobeIry[i] * dome, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) / fade, v = d < 1 ? 1 - d : 0;
      weights[i] = v, hues[i] = f.colourColumns[column][i], dark *= 1 - v * 0.92;
    }
    return 1 - dark;
  }
  function sample(x, y, f, fade, mrx, mry) {
    let xs = x, taper = 1;
    if (leanDir !== 0) {
      let a = Math.abs(leanDir) * LEAN, front = leanCx + leanDir * leanW * 0.85, u = (x - front) * leanDir, cx, ct;
      u > 0 ? (cx = leanCx + leanDir * u * 4, ct = 1) : (cx = leanCx, ct = Math.pow(Math.max(0, 1 + u / leanTail), 1.35)), xs = x + (cx - x) * a, taper = 1 + (ct - 1) * a;
    }
    sampleBand(xs, y), taper < 1 && (bandV *= taper, bandPull[0] *= taper, bandPull[1] *= taper, bandPull[2] *= taper);
    let mx = (xs - f.beamX) / mrx, my = (y - (f.ch + f.cy)) / mry * domeAt(xs), md = Math.sqrt(mx * mx + my * my);
    if (md >= 1) return 0;
    let mask = md < 0.45 ? 1 - 0.5 * md / 0.45 : 0.5 * (1 - (md - 0.45) / 0.55);
    return lobeField(xs, y, f, fade) * mask * taper;
  }
  function sampleBand(x, y) {
    if (bandV = 0, bandPull[0] = bandPull[1] = bandPull[2] = 0, bandAlpha <= 4e-3 || bandLen < 2) return;
    let u = (x - bandX0) / bandStep;
    if (u < 0 || u > bandLen - 1) return;
    let k = Math.min(bandLen - 2, Math.floor(u)), ly = bandYs[k] + (bandYs[k + 1] - bandYs[k]) * (u - k), t = u / (bandLen - 1), ends = Math.min(1, Math.min(t, 1 - t) / bandEnds), a = bandAlpha * ends;
    if (a <= 4e-3) return;
    let s2 = 1 / (bandSigma * bandSigma), dc = y - ly, da = y - (ly - bandDy), db = y - (ly + bandDy), core = Math.exp(-dc * dc * s2), above = Math.exp(-da * da * s2) * 0.6, below = Math.exp(-db * db * s2) * 0.6;
    bandPull[0] = core * a, bandPull[1] = above * a, bandPull[2] = below * a, bandV = Math.min(1, Math.max(core, above, below) * a);
  }
  var mix = new Float32Array(3);
  function blend() {
    let sw = 0, r = 0, g = 0, b = 0;
    for (let i = 0; i < LOBES; i++) {
      let k = hues[i];
      sw += k, r += lobeRgb[i * 3] * k, g += lobeRgb[i * 3 + 1] * k, b += lobeRgb[i * 3 + 2] * k;
    }
    let pigmentWeight = Math.max(sw, 1e-6), localR = r / pigmentWeight, localG = g / pigmentWeight, localB = b / pigmentWeight;
    for (let j = 0; j < 3; j++) {
      let k = bandPull[j] * BAND_PULL;
      k <= 0 || (sw += k, r += (0.78 * localR + 0.22 * bandRgb[j * 3]) * k, g += (0.78 * localG + 0.22 * bandRgb[j * 3 + 1]) * k, b += (0.78 * localB + 0.22 * bandRgb[j * 3 + 2]) * k);
    }
    if (sw <= 1e-6) return !1;
    r /= sw, g /= sw, b /= sw;
    let l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return mix[0] = Math.min(1, Math.max(0, l + (r - l) * HUE_VIVID)), mix[1] = Math.min(1, Math.max(0, l + (g - l) * HUE_VIVID)), mix[2] = Math.min(1, Math.max(0, l + (b - l) * HUE_VIVID)), !0;
  }
  function drawPixels(st, config2, f) {
    latestState.set(st.canvas, st);
    let { cw, ch } = f, dpr = Math.min(DPR_MAX, typeof window < "u" && window.devicePixelRatio || 1), pw = Math.round(cw * dpr), ph = Math.round(ch * dpr), { canvas, ctx } = st;
    (canvas.width !== pw || canvas.height !== ph) && (canvas.width = pw, canvas.height = ph), ctx.setTransform(dpr, 0, 0, dpr, 0, 0), ctx.clearRect(0, 0, cw, ch), lobeColours(config2, f.hue), prepareBand(config2, f);
    let L = config2.layers, sw = L.glowWidth * 1.15 * L.bloomScale, sh = L.glowHeight * 1.5 * L.bloomScale * L.bloomHeight;
    for (let i = 0; i < LOBES; i++) {
      let lobe = voiceLobes[i];
      lobeIrx[i] = 1 / Math.max(1, Math.round(lobe.w * sw) * f.w), lobeIry[i] = 1 / Math.max(1, Math.round(lobe.h * sh) * f.h * Math.max(0.02, f.lobeL[i]));
    }
    let fade = Math.max(40, Math.min(95, 70 * L.softness)) / 100, mrx = Math.max(1, 170 * config2.rangeWidth * f.w * f.maskWidth), mry = Math.max(1, 64 * config2.rangeHeight * f.h + f.lift), presence = Math.min(1, f.glow * 1.15);
    domeK = Math.max(0, config2.pixelDome) * 2.2, domeCx = cw / 2, domeIhw = 2 / Math.max(1, cw);
    let sumL = 0, sumX = 0;
    for (let i = 0; i < LOBES; i++)
      sumL += f.lobeL[i], sumX += f.lobeX[i] * f.lobeL[i];
    let cx = sumL > 1e-4 ? sumX / sumL : cw / 2, dt = Math.max(0, f.dt);
    if (st.travelX === st.travelX && dt > 0) {
      let vNow = (cx - st.travelX) / dt;
      st.travelV += (vNow - st.travelV) * (1 - Math.exp(-dt / 0.08));
    }
    st.travelX = cx;
    let gather = f.gather ?? 0;
    if (leanCx = cx, leanDir = gather > 0.02 && !config2.reducedMotion ? Math.max(-1, Math.min(1, st.travelV / (cw * 0.33))) * gather : 0, leanDir !== 0) {
      let sumY = 0;
      for (let i = 0; i < LOBES; i++) sumY += f.lobeY[i] * f.lobeL[i];
      let yc = f.ch + (sumL > 1e-4 ? sumY / sumL : 0), peak = lobeField(cx, yc, f, fade), half = 8;
      if (peak > 0.01)
        for (let d = 4; d < cw / 2 && !(lobeField(cx + d, yc, f, fade) + lobeField(cx - d, yc, f, fade) < peak); d += 4)
          half = d;
      leanW = half, leanTail = Math.max(24, half * 3.2);
    }
    let top = Math.max(0, f.ch + f.cy - mry);
    if (bandAlpha > 4e-3) for (let i = 0; i < bandLen; i++) top = Math.min(top, bandYs[i] - 3 * bandSigma - bandDy);
    top = Math.max(0, top);
    let plugin = config2.lookPlugin?.kind === "pixel" ? config2.lookPlugin : null;
    plugin ? plugin.paint(kitFor(st, ctx, config2, f, fade, mrx, mry, presence, top)) : drawDither(st, ctx, config2, f, fade, mrx, mry, presence, top);
    let { glowCanvas, glowCtx } = st;
    if (glowCanvas && glowCtx) {
      let gw = Math.max(1, Math.ceil(cw / GLOW_DOWNSCALE)), gh = Math.max(1, Math.ceil(ch / GLOW_DOWNSCALE));
      if ((glowCanvas.width !== gw || glowCanvas.height !== gh) && (glowCanvas.width = gw, glowCanvas.height = gh), glowCtx.clearRect(0, 0, gw, gh), config2.pixelGlow > 0) {
        if (glowCtx.imageSmoothingEnabled = !0, glowCtx.imageSmoothingQuality = "high", glowCtx.drawImage(canvas, 0, 0, gw, gh), plugin) {
          let passes = Math.max(1, Math.min(4, Math.round(plugin.halo ?? 1)));
          if (passes > 1) {
            glowCtx.globalCompositeOperation = "lighter";
            for (let pass = 1; pass < passes; pass++) glowCtx.drawImage(canvas, 0, 0, gw, gh);
            glowCtx.globalCompositeOperation = "source-over";
          }
        } else if (ditherBand.size) {
          glowCtx.save(), glowCtx.setTransform(gw / cw, 0, 0, gh / ch, 0, 0), glowCtx.globalCompositeOperation = "lighter";
          for (let pass = 0; pass < BAND_GLOW_PASSES; pass++)
            ditherBand.forEach((p, key) => {
              glowCtx.fillStyle = ditherStyle(key), glowCtx.fill(p);
            });
          glowCtx.restore();
        }
      }
    }
  }
  var DUST_MIN_V = 0.3;
  function dustBegin(st, cols, rows, dt, tau) {
    let n = cols * rows;
    if (st.dust.length !== n || st.dustCols !== cols) {
      st.dust = new Float32Array(n), st.dustC = new Int32Array(n), st.dustCols = cols, st.dustAny = !1;
      return;
    }
    if (!st.dustAny || dt <= 0) return;
    let k = tau > 0 ? Math.exp(-dt / tau) : 0, d = st.dust, any = !1;
    for (let i = 0; i < n; i++)
      d[i] <= 0 || (d[i] *= k, d[i] < 0.02 ? d[i] = 0 : any = !0);
    st.dustAny = any;
  }
  function dustDeposit(st, m, v, gather, rgb) {
    if (gather <= 0.05 || v < DUST_MIN_V) return;
    let d = Math.min(1, v * gather);
    d > st.dust[m] && (st.dust[m] = d, st.dustC[m] = rgb, st.dustAny = !0);
  }
  function dustDraw(ctx, st, m, c, r, x, y, size) {
    let d = st.dust[m];
    if (!(d > 0)) return !1;
    let th = 0.22 + 0.78 * hash(c + 17, r + 31);
    if (d < th) return !1;
    let a = Math.min(1, (d - th) * 5) * 0.9, rgb = st.dustC[m];
    return ctx.fillStyle = `rgba(${rgb >> 16 & 255},${rgb >> 8 & 255},${rgb & 255},${a.toFixed(3)})`, ctx.fillRect(x - size / 2, y - size / 2, size, size), !0;
  }
  function magnetBegin(st, config2, f, cols, rows, cell, x0, y0) {
    let magnet = config2.reducedMotion ? 0 : Math.max(0, Math.min(1, config2.pixelMagnet)), key0 = `${cols}x${rows}@${cell.toFixed(2)}`;
    st.magnetKey !== key0 && (st.magnetKey = key0, st.mx = new Float32Array(cols * rows), st.my = new Float32Array(cols * rows), st.mvx = new Float32Array(cols * rows), st.mvy = new Float32Array(cols * rows));
    let sc = Math.sqrt(Math.max(0.05, config2.scale)), reach = MAGNET_REACH * sc * (0.55 + 0.45 * magnet), px = f.pointer && magnet > 0 ? f.pointer.x : NaN, py = f.pointer && magnet > 0 ? f.pointer.y : NaN;
    if (caught.clear(), px === px) {
      let want = Math.max(1, Math.round(MAGNET_COUNT * magnet)), near = [];
      for (let i = 0; i < st.litN; i++) {
        let m = st.litM[i];
        if (m < 0 || m >= cols * rows) continue;
        let hx = x0 + (m % cols + 0.5) * cell, hy = y0 + (Math.floor(m / cols) + 0.5) * cell, d = Math.hypot(px - hx, py - hy);
        d > reach || (near.length < want ? (near.push([d, m]), near.sort((a, b) => a[0] - b[0])) : d < near[want - 1][0] && (near[want - 1] = [d, m], near.sort((a, b) => a[0] - b[0])));
      }
      for (let k = 0; k < near.length; k++) {
        let [d, m] = near[k], edge = d / reach;
        caught.set(m, (1 - edge * edge) * (1 - 0.35 * k / Math.max(1, near.length)));
      }
    }
    let dt = Math.min(0.05, f.dt), steps = dt > 0 ? Math.max(1, Math.ceil(dt / (1 / 120))) : 0;
    return { px, py, steps, h: steps ? dt / steps : 0 };
  }
  function magnetCell(st, mf, m, c, r, x, y) {
    let { mx, my, mvx, mvy } = st, ox = mx[m], oy = my[m], pull = caught.get(m) ?? 0, tx = pull > 0 ? (mf.px - x) * MAGNET_PULL * pull : 0, ty = pull > 0 ? (mf.py - y) * MAGNET_PULL * pull : 0;
    if (mf.steps && (pull > 1e-3 || ox !== 0 || oy !== 0 || mvx[m] !== 0 || mvy[m] !== 0)) {
      let mass = 0.8 + 0.4 * hash(c, r), k = MAGNET_K / mass, damp = MAGNET_DAMP / mass, vx = mvx[m], vy = mvy[m], h = mf.h;
      for (let i = 0; i < mf.steps; i++)
        vx += ((tx - ox) * k - vx * damp) * h, vy += ((ty - oy) * k - vy * damp) * h, ox += vx * h, oy += vy * h;
      pull <= 1e-3 && Math.abs(ox) + Math.abs(oy) < 0.02 && Math.abs(vx) + Math.abs(vy) < 0.05 && (ox = oy = vx = vy = 0), mx[m] = ox, my[m] = oy, mvx[m] = vx, mvy[m] = vy;
    }
    return [ox, oy];
  }
  function drawDither(st, ctx, config2, f, fade, mrx, mry, presence, top) {
    let { cw, ch } = f, cell = DITHER_CELL * Math.sqrt(Math.max(0.05, config2.scale)) * Math.max(0.3, config2.pixelSize), size = Math.max(1, cell - Math.max(0.6, cell * 0.22)), cols = Math.ceil(cw / cell), rows = Math.ceil(ch / cell), y0 = ch - rows * cell, x0 = (cw - cols * cell) / 2, q = DITHER_LEVELS - 1, paths = /* @__PURE__ */ new Map(), ghosts = /* @__PURE__ */ new Map();
    ditherBand.clear();
    let ghostSize = size * 0.42, mf = magnetBegin(st, config2, f, cols, rows, cell, x0, y0);
    dustBegin(st, cols, rows, f.dt, config2.pixelDust);
    let gather = config2.pixelDust > 0 ? f.gather ?? 0 : 0, dustSize = size * 0.8;
    st.litN = 0;
    let hole = lifted(st);
    for (let r = rows - 1; r >= 0; r--) {
      let y = y0 + (r + 0.5) * cell;
      if (y + cell < top) break;
      for (let c = 0; c < cols; c++) {
        let x = x0 + (c + 0.5) * cell, m = r * cols + c, [ox, oy] = magnetCell(st, mf, m, c, r, x, y), wave = f.rippleY[Math.max(0, Math.min(f.cw, Math.round(x)))], floorY = y + oy + wave - cornerLift(x, cw, f.radius), offset = f.trail.length ? partGrain(x, floorY, c, r, f.trail) : null, dxp = x + ox + (offset ? offset[0] : 0), dyp = floorY + (offset ? offset[1] : 0), raw = 1 - (1 - sample(x, y, f, fade, mrx, mry) * presence) * (1 - bandV);
        if (raw <= 4e-3) {
          dustDraw(ctx, st, m, c, r, x, y, dustSize);
          continue;
        }
        let v = Math.min(1, Math.pow(raw, 0.65) * 1.15), t = BAYER[(r & 3) * 4 + (c & 3)], on = v >= t * 0.92 + 0.03;
        if (!on && (dustDraw(ctx, st, m, c, r, x, y, dustSize) || v < 0.06) || !blend()) continue;
        let lift = Math.max(0, v - 0.7) / 0.3, ch3 = (u) => Math.min(q, Math.floor((u + (1 - u) * lift * 0.6) * q + t)), key = (ch3(mix[0]) * DITHER_LEVELS + ch3(mix[1])) * DITHER_LEVELS + ch3(mix[2]);
        if (hole && hole.has(m)) {
          if (on) {
            let c8 = (u) => Math.round(ch3(u) / q * 255), s2 = size * (1 + BAND_GROW * bandV);
            pushLit(st, dxp, dyp, s2, Math.max(v, bandV), c8(mix[0]) << 16 | c8(mix[1]) << 8 | c8(mix[2]), m);
          }
          continue;
        }
        let into = on ? paths : ghosts, p = into.get(key);
        p || (p = new Path2D(), into.set(key, p));
        let s = on ? size * (1 + BAND_GROW * bandV) : ghostSize;
        if (grainMark(p, dxp, dyp, s, on, v), on && bandV > BAND_GLOW_MIN) {
          let bp = ditherBand.get(key);
          bp || (bp = new Path2D(), ditherBand.set(key, bp)), bp.rect(dxp - s / 2, dyp - s / 2, s, s);
        }
        if (on) {
          let c8 = (u) => Math.round(ch3(u) / q * 255), rgb = c8(mix[0]) << 16 | c8(mix[1]) << 8 | c8(mix[2]);
          pushLit(st, dxp, dyp, s, Math.max(v, bandV), rgb, m), dustDeposit(st, m, v, gather, rgb);
        }
      }
    }
    let style2 = (key) => {
      let b = key % DITHER_LEVELS, g = Math.floor(key / DITHER_LEVELS) % DITHER_LEVELS, r = Math.floor(key / (DITHER_LEVELS * DITHER_LEVELS)), c = (u) => Math.round(u / q * 255);
      return `rgb(${c(r)},${c(g)},${c(b)})`;
    };
    ditherStyle = style2, ctx.globalAlpha = GHOST_ALPHA, ghosts.forEach((p, key) => {
      ctx.fillStyle = style2(key), ctx.fill(p);
    }), ctx.globalAlpha = 1, paths.forEach((p, key) => {
      ctx.fillStyle = style2(key), ctx.fill(p);
    });
  }
  var kitSt = null, kitF = null, kitFade = 1, kitMrx = 1, kitMry = 1, kitPresence = 1, kitGather = 0, kitMagnet = { px: NaN, py: NaN, steps: 0, h: 0 }, kitHole = null, kit = {
    ctx: null,
    config: null,
    cw: 0,
    ch: 0,
    top: 0,
    lobes: hues,
    rgb: mix,
    light(x, y) {
      return 1 - (1 - sample(x, y, kitF, kitFade, kitMrx, kitMry) * kitPresence) * (1 - bandV);
    },
    blend,
    hash,
    bayer: (c, r) => BAYER[(r & 3) * 4 + (c & 3)],
    grid(cols, rows, cell, x0, y0) {
      let st = kitSt, f = kitF;
      kitMagnet = magnetBegin(st, kit.config, f, cols, rows, cell, x0, y0), dustBegin(st, cols, rows, f.dt, kit.config.pixelDust), kitGather = kit.config.pixelDust > 0 ? f.gather ?? 0 : 0, st.litN = 0, kitHole = lifted(st);
    },
    pull: (m, c, r, x, y) => magnetCell(kitSt, kitMagnet, m, c, r, x, y),
    away: (m) => kitHole !== null && kitHole.has(m),
    lit(x, y, size, v, rgb, m) {
      pushLit(kitSt, x, y, size, v, rgb, m), kitHole && kitHole.has(m) || dustDeposit(kitSt, m, v, kitGather, rgb);
    },
    dust: (m, c, r, x, y, size) => dustDraw(kit.ctx, kitSt, m, c, r, x, y, size)
  };
  function kitFor(st, ctx, config2, f, fade, mrx, mry, presence, top) {
    return kitSt = st, kitF = f, kitFade = fade, kitMrx = mrx, kitMry = mry, kitPresence = presence, kit.ctx = ctx, kit.config = config2, kit.cw = f.cw, kit.ch = f.ch, kit.top = top, st.litN = 0, kitHole = null, kit;
  }
  var caught = /* @__PURE__ */ new Map();
  var latestState = /* @__PURE__ */ new WeakMap();

  // src/presets.ts
  var voiceDefaults = {
    scale: 1,
    glowSize: 1,
    strokeOpacity: 1,
    innerOpacity: 1,
    bloomOpacity: 1,
    idle: 0.18,
    reach: 1.2,
    spread: 1.05,
    flow: 48,
    bend: 60,
    bandStrength: 1.55,
    bandWidth: 2.15,
    bandPosition: 0.35,
    bandCurve: 1.75,
    bandSpread: 0.87,
    bandSkew: 0.12,
    bandOffset: -27,
    bandTail: 0.59,
    bandTailPosition: 0.67,
    bandTailCurve: 2.4,
    bandTailOverflow: 15,
    bandAberration: 0.89,
    distortion: 0.62,
    distortionDetail: 2.3,
    glowWidth: 0.65,
    glowHeight: 1.25,
    lobeSpacing: 0.85,
    rangeWidth: 0.75,
    rangeHeight: 1,
    softness: 1.07,
    coreSize: 1,
    coreLight: 0,
    coreLightWidth: 1,
    coreLightHeight: 1,
    strokeScale: 1,
    innerScale: 1,
    innerHeight: 1,
    bloomScale: 1,
    bloomHeight: 1,
    pixelSize: 1
  }, voiceTypePresets = {
    default: {},
    pill: {
      scale: 0.45,
      glowSize: 0.95,
      strokeOpacity: 1.2,
      innerOpacity: 0.85,
      reach: 1.35,
      spread: 1.1,
      flow: 0,
      bend: 23,
      bandStrength: 1.55,
      bandWidth: 1.85,
      bandCurve: 1.95,
      bandSpread: 0.38,
      bandOffset: -16,
      bandTail: 0,
      distortion: 0.45,
      distortionDetail: 3,
      glowWidth: 0.65,
      glowHeight: 0.95,
      lobeSpacing: 0.45,
      rangeWidth: 0.8,
      rangeHeight: 0.7,
      softness: 0.88,
      coreSize: 0.25,
      strokeScale: 1.25,
      innerScale: 0.95,
      bloomScale: 1.05,
      bloomHeight: 2.25
    },
    mobile: {
      scale: 1.25,
      spread: 0.45,
      reach: 3,
      flow: 60,
      bend: 70,
      bandWidth: 2.4,
      bandCurve: 1.55,
      bandSpread: 0.9,
      bandOffset: -50,
      bandTail: 0.62,
      bandTailPosition: 0.42,
      bandTailCurve: 2.7,
      bandTailOverflow: 22,
      bandStrength: 1.8,
      distortionDetail: 2,
      glowWidth: 1.15,
      glowHeight: 2.1,
      lobeSpacing: 1.35,
      rangeWidth: 1.25,
      rangeHeight: 1.2,
      softness: 1.1
    }
  }, voiceTypeStyle = {
    // The chat input sits on a dark card, so it runs a touch brighter than
    // the theme's 1.1 (light keeps the theme's own, see below).
    default: { brightness: 1.15 },
    pill: { brightness: 1.35, saturation: 1.5 },
    // The phone screen is large and the glow sits far from the content, so
    // it carries full strength on either theme (light otherwise dims to 0.8)
    // and, on dark, a brighter and richer glow than the theme's 1.1 / 1.2.
    mobile: { strength: 1, brightness: 1.2, saturation: 1.5 }
  }, voiceTypeStyleLight = {
    default: {},
    pill: {},
    mobile: { strength: 1 }
  };
  function resolveVoiceStyle(type = "default", theme = "dark") {
    return (theme === "light" ? voiceTypeStyleLight[type] : void 0) ?? voiceTypeStyle[type];
  }
  var lightTypeOverrides = {
    // The band on white, whatever the dark strengths: 1.7 for the chat
    // input and the phone, 2 for the pill.
    default: { bandStrength: 1.7 },
    pill: { bandStrength: 2 },
    mobile: { bandStrength: 1.7 }
  }, PIXEL_LOOK_MOBILE = {
    scale: 1.05,
    spread: 0.6,
    bandStrength: 3,
    bandPosition: 0.44,
    glowWidth: 1.2,
    rangeHeight: 0.85,
    softness: 1.09,
    innerHeight: 1.2,
    bloomHeight: 0.35
  }, DITHER_LOOK_MOBILE = {
    bend: 68,
    bandStrength: 1.3,
    bandWidth: 2.45,
    bandSkew: 0
  }, DITHER_TYPE = {
    // The ratio left the pill's dither too small to read; tuned in the Studio.
    // The phone's own dither, tuned in the Studio as a whole: only the phone
    // takes it (the other hosts keep their ratios on the shared tuning).
    default: { pixelSize: 0.85 },
    mobile: {
      scale: 1,
      spread: 0.9,
      flow: 56,
      bend: 19,
      bandStrength: 1.05,
      bandWidth: 3,
      bandPosition: 0.5,
      bandTailPosition: 0.21,
      glowWidth: 1.6,
      glowHeight: 3,
      lobeSpacing: 1.2,
      softness: 0.84,
      coreSize: 0.85,
      innerHeight: 1.6,
      bloomHeight: 0.3
    }
  };
  function pixelLookDefaults(g, type, theme, look) {
    let dither = look === "dither", tuning = dither ? { ...PIXEL_LOOK_MOBILE, ...DITHER_LOOK_MOBILE } : PIXEL_LOOK_MOBILE, own = dither ? DITHER_TYPE[type] : look.kind === "pixel" ? look.types?.[type] : void 0;
    if (type === "mobile" && theme === "dark") return { ...g, ...tuning, ...own };
    let phone = resolveVoiceDefaults("mobile", "dark"), out = { ...g };
    for (let key of Object.keys(tuning)) {
      let want = tuning[key];
      out[key] = phone[key] ? Math.round(g[key] * (want / phone[key]) * 1e3) / 1e3 : want;
    }
    return { ...out, ...own };
  }
  function resolveVoiceDefaults(type = "default", theme = "dark", look = "glow") {
    let g = resolveTypeDefaults(type, theme);
    return look === "dither" ? pixelLookDefaults(g, type, theme, "dither") : typeof look == "object" && look.kind === "pixel" ? pixelLookDefaults(g, type, theme, look) : g;
  }
  function resolveTypeDefaults(type, theme) {
    let typePreset = voiceTypePresets[type], themeOverrides = {};
    return theme === "light" && (typePreset.reach === void 0 && (themeOverrides.reach = 1.8), typePreset.spread === void 0 && (themeOverrides.spread = 0.8), typePreset.coreLight === void 0 && (themeOverrides.coreLight = 1.8)), { ...voiceDefaults, ...themeOverrides, ...typePreset, ...theme === "light" ? lightTypeOverrides[type] : void 0 };
  }

  // demo.ts
  function demoLevel(t) {
    if (t % 9 > 6.6) return 0;
    let syllable = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 3.1), word = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.55 + 1), rough = 0.86 + 0.14 * Math.sin(t * 23.7), v = Math.pow(syllable, 1.6) * (0.5 + 0.5 * word) * rough;
    return Math.min(1, v * 1.05);
  }

  // button.js
  var spec = resolveVoiceDefaults("pill", "dark", "dither"), style = resolveVoiceStyle("pill", "dark"), originalPalette = voicePalettes.colorful.dark.map(parseRgb), layers = {
    ...spec,
    brightness: style.brightness,
    glowWidth: spec.glowWidth * spec.scale,
    glowHeight: spec.glowHeight * spec.scale,
    coreSize: spec.coreSize * spec.scale
  }, config = {
    ...spec,
    layers,
    theme: "dark",
    saturation: 1 + (style.saturation - 1) * 0.55,
    pixelDome: 0,
    pixelMagnet: 0,
    pixelDust: 0,
    rangeWidth: 1.4,
    bandWidth: spec.bandWidth * spec.scale,
    bandColors: { core: "255,255,255", above: "205,205,205", below: "230,230,230" }
  }, hz = 120, count = 9 * hz, envelope = new Float32Array(count), level = 0;
  for (let i = 0; i < count * 2; i++) {
    let target = demoLevel(i % count / hz), tau = target > level ? 0.045 : 0.16;
    level += (target - level) * (1 - Math.exp(-1 / (hz * tau))), i >= count && (envelope[i % count] = level);
  }
  function speech(phase, delay) {
    let position = ((phase * count - delay * hz) % count + count) % count, i = Math.floor(position), f = position - i;
    return envelope[i] * (1 - f) + envelope[(i + 1) % count] * f;
  }
  var colourKeys = ["primary", "secondary", "grain-violet", "grain-green", "grain-amber", "grain-indigo", "grain-teal"], colourPositions = [0.66, 0.27, 0.53, 0.11, 0.95, 0.4, 0.015], trailLifetime = 420;
  function pathSegment(a, b, time) {
    let dx = b.x - a.x, dy = b.y - a.y;
    return { ax: a.x, ay: a.y, dx, dy, length2: dx * dx + dy * dy, time };
  }
  var VoicePixels = class extends HTMLElement {
    connectedCallback() {
      this.firstElementChild || this.append(document.createElement("canvas"), document.createElement("canvas")), this.surface = this.lastElementChild, this.pixel = createPixelState(this.surface, this.firstElementChild), this.lastPaint = "", this.trail = [], this.tip = null, this.hostButton = this.closest("button.lumen-grainwave"), this.hostButton && (this.mouseMedia = matchMedia("(any-hover: hover) and (any-pointer: fine)"), this.hostButton.addEventListener("pointerenter", this.pointer), this.hostButton.addEventListener("pointermove", this.pointer), this.hostButton.addEventListener("pointerdown", this.pointer), this.hostButton.addEventListener("pointerleave", this.merge), this.hostButton.addEventListener("pointercancel", this.merge), this.mouseMedia.addEventListener("change", this.merge), window.addEventListener("blur", this.merge)), this.observer = new IntersectionObserver((entries) => {
        cancelAnimationFrame(this.raf), entries.at(-1).isIntersecting && this.isConnected && this.tick();
      }), this.observer.observe(this), this.paintFrame();
    }
    disconnectedCallback() {
      this.observer.disconnect(), cancelAnimationFrame(this.raf), this.hostButton && (this.hostButton.removeEventListener("pointerenter", this.pointer), this.hostButton.removeEventListener("pointermove", this.pointer), this.hostButton.removeEventListener("pointerdown", this.pointer), this.hostButton.removeEventListener("pointerleave", this.merge), this.hostButton.removeEventListener("pointercancel", this.merge), this.mouseMedia.removeEventListener("change", this.merge), window.removeEventListener("blur", this.merge)), this.merge();
    }
    pointer = (event) => {
      if (event.pointerType !== "mouse" || !this.mouseMedia.matches) {
        this.tip = null, this.trail.length = 0;
        return;
      }
      let rect = this.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      let point = {
        x: (event.clientX - rect.left) * this.clientWidth / rect.width,
        y: (event.clientY - rect.top) * this.clientHeight / rect.height
      }, now = performance.now();
      this.tip && Math.hypot(point.x - this.tip.x, point.y - this.tip.y) < 0.45 || (this.trail.push(pathSegment(this.tip || point, point, now)), this.trail.length > 40 && this.trail.shift(), this.tip = point);
    };
    merge = () => {
      this.tip && this.trail.push(pathSegment(this.tip, this.tip, performance.now())), this.tip = null;
    };
    tick = () => {
      this.paintFrame(), this.raf = requestAnimationFrame(this.tick);
    };
    paintFrame() {
      let w = this.clientWidth, h = this.clientHeight;
      if (!w || !h || !this.pixel) return;
      let css = getComputedStyle(this), value = (k) => css.getPropertyValue("--lumen-" + k).trim(), phase = (Number(value("grainwave-phase")) || 0) % 1, now = performance.now();
      for (; this.trail.length && now - this.trail[0].time >= trailLifetime; ) this.trail.shift();
      let trail = this.trail.map((segment) => ({ ...segment, weight: (1 - (now - segment.time) / trailLifetime) ** 2 }));
      this.tip && trail.push({ ...pathSegment(this.tip, this.tip, now), weight: 1 });
      let grain = parseFloat(value("grain")) || 1, radiance = parseFloat(value("radiance") || "60") / 100, radius = Math.min(parseFloat(value("radius")) || 0, w / 2, h / 2), colours = colourKeys.map(value), ratio = Math.min(2, window.devicePixelRatio || 1), key = [w, h, ratio, phase, this.trail.length ? now : 0, this.tip?.x, this.tip?.y, grain, radiance, radius, ...colours].join("|");
      if (key === this.lastPaint) return;
      this.lastPaint = key, this.colourColumns?.length !== w + 1 && (this.colourColumns = Array.from({ length: w + 1 }, (_, x) => colourPositions.map((position) => Math.exp(-0.5 * ((x / w - position) / 0.115) ** 2))));
      let palette = colours.map((colour, i) => parseRgb(colour) || originalPalette[i]), angle = phase * 2 * Math.PI, drive = (position, delay) => 0.21 + 0.1 * Math.sin(3 * angle - 4.8 * position) + 0.065 * Math.sin(5 * angle + 3.4 * position) + 0.82 * speech(phase + 0.12, delay), level2 = drive(0.5, 0), left = drive(0.12, 0.095), right = drive(0.88, 0.17), centre = 0.39 + 1.25 * level2, wingLeft = 0.42 + 1.19 * left, wingRight = 0.41 + 1.18 * right;
      this.rippleY?.length !== w + 1 && (this.rippleY = new Float32Array(w + 1));
      for (let x = 0; x <= w; x++) {
        let u = x / w;
        this.rippleY[x] = 0.62 * Math.sin(3 * angle - 9 * u) + 0.24 * Math.sin(5 * angle + 4 * u);
      }
      let band = Array.from({ length: 49 }, (_, i) => {
        let u = i / 48, edge = Math.abs(2 * u - 1), front = Math.exp(-Math.pow(edge / 0.32, 2)), side = Math.exp(-Math.pow((edge - 0.86) / 0.22, 2));
        return [u * w, h - 0.2 - (2.4 + 5.1 * level2) * front - (1.6 + 5.2 * (u < 0.5 ? left : right)) * side];
      });
      drawPixels(this.pixel, { ...config, palette, pixelSize: grain, pixelGlow: radiance }, {
        cw: w,
        ch: h,
        trail,
        radius,
        rippleY: this.rippleY,
        colourColumns: this.colourColumns,
        lobeX: [0.51, 0.17, 0.71, 0.055, 0.916, 0.36, 0.85].map((u) => u * w),
        lobeY: [0, 0, 0.4, 0, 0, 0.5, 0],
        lobeL: [centre, 0.83 * wingLeft, 0.47 + 0.34 * right, wingLeft, wingRight, 0.49 + 0.36 * left, 0.8 * wingRight],
        w: 2.55 * w / 164,
        h: 1.66 * h / 48,
        maskWidth: 1.8,
        lift: 4,
        cy: 0,
        glow: 0.61 + 0.18 * level2,
        beamX: w / 2,
        hue: 0,
        band,
        bandAlpha: 0.64 + 0.18 * level2,
        bandSplit: 2.6 + 1.8 * level2,
        level: level2,
        dt: 0,
        pointer: null,
        gather: 0
      });
    }
  };
  customElements.define("lumen-voice-pixels", VoicePixels);
})();
}
if(typeof customElements!=="undefined")installLumenVoicePixels();
