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
    # Keep the upstream sampling, quantisation, ghost pass and bloom intact.
    # Modify only the three drawing sites in the pinned dither implementation.
    pixel = dst/'src/pixel.ts'
    body = pixel.read_text()
    for before, after in [
        ('const dxp = x + ox;', 'const dxp = grainX(x + ox, cw, f.split);'),
        ('const dyp = y + oy;', 'const dyp = y + oy - cornerLift(dxp, cw, f.radius);'),
        ('      p.rect(dxp - s / 2, dyp - s / 2, s, s);', '      grainMark(p, dxp, dyp, s, on, v);'),
    ]:
        if body.count(before) != 1:
            raise ValueError('Unexpected upstream drawing code: '+before)
        body = body.replace(before, after)
    pixel.write_text("import {grainX,cornerLift,grainMark} from '../grain-geometry';\n"+body)
    shutil.copy(here/'grain-geometry.js', dst/'grain-geometry.js')
    shutil.copy(here/'button.js', dst/'button.js')
    subprocess.run([sys.argv[2], 'button.js', '--bundle', '--format=iife', '--target=es2022',
                    '--minify-syntax','--outfile=bundle.js'], cwd=dst, check=True)
    license = (root/'packages/voice-glow/LICENSE').read_text().strip()
    body = (dst/'bundle.js').read_text()
    result = 'function installLumenVoicePixels(){\nif(customElements.get("lumen-voice-pixels"))return;\n/* Voice Glow '+rev+'\n'+license+'\n*/\n'+body+'}\nif(typeof customElements!=="undefined")installLumenVoicePixels();\n'
    (here.parent.parent/'dist/voice-pixels.js').write_text(result)
