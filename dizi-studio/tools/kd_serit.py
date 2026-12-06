"""Hareket denetimi: videodan [t0,t1] aralığında her 'adim' saniyede bir kare → tek şerit PNG (satır başına 10 kare)."""
import sys, subprocess, os, tempfile
from PIL import Image, ImageDraw
v, t0, t1, adim, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
d = tempfile.mkdtemp()
ts, t = [], t0
while t <= t1 + 1e-6: ts.append(round(t, 2)); t += adim
ims = []
for i, t in enumerate(ts):
    f = os.path.join(d, f"{i:04d}.png")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(t), "-i", v, "-vframes", "1", "-vf", "scale=180:-1", f])
    if os.path.exists(f): ims.append((t, Image.open(f)))
w, h = ims[0][1].size
n = 10
s = Image.new("RGB", (n * w, ((len(ims) + n - 1) // n) * h), "white")
for i, (t, im) in enumerate(ims):
    s.paste(im, ((i % n) * w, (i // n) * h)); ImageDraw.Draw(s).text(((i % n) * w + 3, (i // n) * h + 3), f"{t:.1f}", fill="red")
s.save(out); print(out, len(ims))
