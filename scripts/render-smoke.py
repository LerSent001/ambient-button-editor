"""Build a seamless smoke luminance strip from bent, advected contours."""
from io import BytesIO
from pathlib import Path
import base64
import numpy as np
from PIL import Image

width, height, count = 148, 46, 96
y, x = np.mgrid[-.7:.7:complex(height*2), -2.25:2.25:complex(width*2)]
strip = Image.new('RGBA', (width * count, height))
for index in range(count):
    t = index * 2 * np.pi / count
    u, v = x.copy(), y.copy()
    for cx, cy, spin in [(-1.25,-.05,3.3),(.36,.48,-2.8),(1.48,-.3,3.1)]:
        dx = u - cx - .25*np.sin(t+cx)
        dy = v - cy - .24*np.cos(t+cy)
        angle = (spin+.8*np.sin(t+cx))*np.exp(-(dx*dx+dy*dy)/.42)
        u += dx*(np.cos(angle)-1)-dy*np.sin(angle)
        v += dx*np.sin(angle)+dy*(np.cos(angle)-1)
    for layer, strength in enumerate([.45, .29, .13]):
        u += strength * np.sin(2.8*v + .55*np.sin(t) + layer*2.1 + .4*np.sin(2*u-t))
        v += strength * np.sin(2.65*u + .52*np.cos(t) + layer*1.5)
    field = np.sin(u*3.35 + .42*np.sin(t)) + .55*np.cos(v*3.3+u)
    ridge = np.exp(-((field-.28)/.115)**2)
    veil = np.exp(-((field-.16)/.35)**2)
    fold = np.exp(-((field+.32)/.15)**2)
    light = (.62+.38*np.sin(2.7*u-1.8*v+.8*np.cos(t))) * (.44*ridge+.43*veil+.23*fold)
    light += .16*np.exp(-((field+.12)/.52)**2) * (.5+.5*np.sin(3*u+4*v+t))
    light += .13*np.exp(-((field-.48)/.042)**2) * (.5+.5*np.sin(u*7+v*3+t))
    light *= .62+.38*np.minimum(1,abs(x)/1.8+abs(y))
    alpha = Image.fromarray(np.uint8(np.clip(light,0,1)*255)).resize((width,height), Image.Resampling.LANCZOS)
    frame = Image.new('RGBA', (width,height), 'white')
    frame.putalpha(alpha)
    strip.paste(frame, (width*index, 0))
buf = BytesIO()
strip.save(buf, 'WEBP', lossless=True, method=5)
out = Path(__file__).resolve().parents[1]/'dist'/'smoke-mask.js'
out.write_text("const smokeMask = 'data:image/webp;base64,"+base64.b64encode(buf.getvalue()).decode()+"';\n")
