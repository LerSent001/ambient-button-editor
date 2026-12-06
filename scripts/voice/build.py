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
    driver = dst/'src/voiceDriver.ts'
    with driver.open('a') as fp:
        fp.write('\nexport { bandPoints, edgeEnvelope, shape, follow, pingPong };\n')
    demo = (root/'sites/home/src/examples/voice-mocks.tsx').read_text()
    start = demo.index('export function demoLevel(')
    (dst/'demo.ts').write_text(demo[start:demo.index('\n}',start)+2])
    shutil.copy(here/'button.js', dst/'button.js')
    subprocess.run([sys.argv[2], 'button.js', '--bundle', '--format=iife', '--target=es2022',
                    '--minify-syntax','--outfile=bundle.js'], cwd=dst, check=True)
    license = (root/'packages/voice-glow/LICENSE').read_text().strip()
    body = (dst/'bundle.js').read_text()
    result = 'function installLumenVoicePixels(){\nif(customElements.get("lumen-voice-pixels"))return;\n/* Voice Glow '+rev+'\n'+license+'\n*/\n'+body+'}\ninstallLumenVoicePixels();\n'
    (here.parent.parent/'dist/voice-pixels.js').write_text(result)
