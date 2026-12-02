"""Bake two independently tintable, seamless dye fields per preset.

The velocity is the curl of a periodic stream function. A reverse step along
that velocity transports the previous density, then diffusion, decay and fresh
dye update the field. Warm-up cycles eliminate the initial empty frame.
"""
import base64
import json
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

width, height, frames, columns = 112, 40, 96, 12
y, x = np.mgrid[:height, :width].astype(float)
u, v = x / (width - 1), y / (height - 1)
tau = 2 * np.pi
# x location, horizontal excursion, depth, emitter width, time offset
sources = {
    'grainshift': [(.36,.20,.81,.11,.1), (.70,.18,.69,.10,2.6)],
    'shieldbloom': [(.50,.31,.83,.14,.7), (.51,.33,.90,.075,.38)],
    'horizonlight': [(.32,.15,.86,.095,1.4), (.71,.16,.82,.085,3.9)],
}


def bake(name, emitters):
    seed = list(sources).index(name) * 1.73
    plates = [Image.new('RGBA', (width*columns, height*(frames//columns))) for _ in emitters]
    dye = [np.zeros_like(x) for _ in emitters]
    for tick in range(frames*3):
        frame = tick % frames
        t = tau * frame/frames
        wave_x = tau*(1.35*u+.18*np.sin(t+seed))
        wave_y = np.pi*(1.22*v+.28*np.cos(t+seed))
        # Horizontal shear and counter-rotating eddies in the lower half.
        dx = .96*np.sin(wave_x)*np.cos(wave_y) + .53*np.cos(2*t + v*3.4 + seed)
        dy = -.57*np.cos(wave_x)*np.sin(wave_y) - .25 + .18*np.sin(2*wave_x+t)
        for i,(center,excursion,depth,breadth,phase) in enumerate(emitters):
            cx = center + excursion*np.sin(t+phase) + .042*np.sin(2*t-phase)
            cy = depth + .08*np.sin(2*t+phase)
            sx = breadth*(1+.29*np.cos(t-phase))
            sy = (.13 if name=='horizonlight' else .17)*(1+.27*np.sin(t+phase))
            plume = np.exp(-.5*((u-cx)/sx)**2-.5*((v-cy)/sy)**2)
            satellite = np.exp(-.5*((u-cx-.19*np.cos(t+phase)) / (.55*sx))**2
                               -.5*((v-cy+.22+.05*np.sin(t+phase)) / (.8*sy))**2)
            source = (.039*plume+.018*satellite)*(.84+.16*np.sin(2*t+phase))
            transported = map_coordinates(dye[i], [y-dy,x-dx],order=1,mode='nearest')
            dye[i] = gaussian_filter(transported,.49)*.955 + source
            if tick < 2*frames: continue
            # Transparent boundary at the top and sides, even when rotated.
            edge = np.clip(v/.53,0,1)
            fade = edge*edge*(3-2*edge) * (1-np.exp(-u*17))*(1-np.exp(-(1-u)*17))
            alpha = np.uint8(255*np.clip(dye[i]*fade,0,1))
            cell = Image.new('RGBA',(width,height),'white')
            cell.putalpha(Image.fromarray(alpha))
            plates[i].paste(cell,((frame%columns)*width,(frame//columns)*height))
    values = []
    for plate in plates:
        buf = BytesIO()
        plate.save(buf,'WEBP',lossless=True,method=5)
        values.append('data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode())
    return values


if __name__ == '__main__':
    data = {name:bake(name,emitters) for name,emitters in sources.items()}
    dest = Path(__file__).resolve().parents[1]/'dist'/'fluid-masks.js'
    dest.write_text('const fluidMasks = '+json.dumps(data,separators=(',',':'))+';\n')
