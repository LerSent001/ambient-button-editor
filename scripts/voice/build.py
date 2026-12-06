"""Build the offline button renderer from a pinned Libraries.dev checkout.
Usage: python3 scripts/voice/build.py /path/to/Libraries.dev /path/to/esbuild
"""
from pathlib import Path
import sys, subprocess, tempfile, shutil
rev = '5dce62116d141d4d30b5ba52b9b2c98a565c8319'
root = Path(sys.argv[1]).resolve()
here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
    dst = Path(tmp)
    shutil.copytree(root/'packages/voice-glow/src', dst/'src')
    # Adapt colour interpolation and grain placement in the pinned renderer.
    pixel = dst/'src/pixel.ts'
    body = pixel.read_text()
    for before, after in [
        ('const DITHER_LEVELS = 6;', 'const DITHER_LEVELS = 12;'),
        ('const dome = domeAt(x);', 'const dome = domeAt(x); const column = Math.max(0,Math.min(f.colourColumns.length-1,Math.round(x)));'),
        ('hues[i] = f.lobeL[i] > 0.01 ? Math.exp(-d2 / (HUE_REACH * HUE_REACH)) * Math.min(1, f.lobeL[i]) : 0;',
         'hues[i] = f.colourColumns[column][i];'),
        # Let the luminous strand brighten the local pigment without bleaching it.
        ("// The band's strands, which win where the band is lit.",
         'const pigmentWeight = Math.max(sw, 1e-6); const localR = r/pigmentWeight, localG = g/pigmentWeight, localB = b/pigmentWeight;'),
        *[(f'{c} += bandRgb[j * 3{offset}] * k;',
           f'{c} += (.78 * local{c.upper()} + .22 * bandRgb[j * 3{offset}]) * k;')
          for c, offset in [('r',''), ('g',' + 1'), ('b',' + 2')]],
        ('const dxp = x + ox;',
         'const wave = f.rippleY[Math.max(0,Math.min(f.cw,Math.round(x)))]; const floorY = y + oy + wave - cornerLift(x, cw, f.radius); const offset = f.trail.length ? partGrain(x, floorY, c, r, f.trail) : null; const dxp = x + ox + (offset ? offset[0] : 0);'),
        ('const dyp = y + oy;', 'const dyp = floorY + (offset ? offset[1] : 0);'),
        ('      p.rect(dxp - s / 2, dyp - s / 2, s, s);', '      grainMark(p, dxp, dyp, s, on, v);'),
    ]:
        if body.count(before) != 1:
            raise ValueError('Unexpected upstream drawing code: '+before)
        body = body.replace(before, after)
    pixel.write_text("import {partGrain,cornerLift,grainMark} from '../grain-geometry';\n"+body)
    shutil.copy(here/'grain-geometry.js', dst/'grain-geometry.js')
    demo = (root/'sites/home/src/examples/voice-mocks.tsx').read_text()
    start = demo.index('export function demoLevel(')
    (dst/'demo.ts').write_text(demo[start:demo.index('\n}',start)+2])
    shutil.copy(here/'button.js', dst/'button.js')
    subprocess.run([sys.argv[2], 'button.js', '--bundle', '--format=iife', '--target=es2022',
                    '--minify-syntax','--outfile=bundle.js'], cwd=dst, check=True)
    license = (root/'packages/voice-glow/LICENSE').read_text().strip()
    body = (dst/'bundle.js').read_text()
    result = 'function installLumenVoicePixels(){\nif(customElements.get("lumen-voice-pixels"))return;\n/* Voice Glow '+rev+'\n'+license+'\n*/\n'+body+'}\nif(typeof customElements!=="undefined")installLumenVoicePixels();\n'
    (here.parent.parent/'dist/voice-pixels.js').write_text(result)
