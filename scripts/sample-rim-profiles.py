"""Measure angular colour stops from the two public reference clips, without embedding frames.
Usage: python3 scripts/sample-rim-profiles.py <home.mp4> <send.mp4>
"""
import base64
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image


def profile(path, radii, duration, phases, sectors=72):
    capture = cv2.VideoCapture(path)
    samples = []
    angles = np.arange(sectors) * 2 * np.pi / sectors
    for phase in range(phases):
        capture.set(cv2.CAP_PROP_POS_MSEC, phase / phases * duration * 1000)
        ok, frame = capture.read()
        if not ok:
            raise ValueError(f"Missing phase {phase} in {path}")
        height, width = frame.shape[:2]
        values = []
        for radius in radii:
            for offset in [-.018, 0, .018]:
                x = np.rint((width-1)/2 + height*radius*np.sin(angles+offset)).astype(int)
                y = np.rint((height-1)/2 - height*radius*np.cos(angles+offset)).astype(int)
                values.append(frame[y,x,::-1])
        samples.append(np.median(values,axis=0))
    capture.release()
    quantized = Image.fromarray(np.uint8(samples)).quantize(colors=64)
    palette = np.array(quantized.getpalette(),dtype=np.uint8).reshape(-1,3)[:64]
    return dict(colors=[bytes(color).hex() for color in palette],
                rows=[base64.b64encode(row.tobytes()).decode() for row in np.asarray(quantized)])


if __name__ == '__main__':
    profiles = {
        'prismhome': profile(sys.argv[1],[.158,.162,.166],4.983,30),
        'liquidsend': profile(sys.argv[2],[.18,.183,.186],3.34,24)
    }
    dest = Path(__file__).resolve().parents[1] / 'dist/rim-profiles.js'
    dest.write_text('const rimProfiles = ' + json.dumps(profiles,indent=2) + ';\n')
