"""Kırmızı Düğme kd2: replik seslerinden kare başına (30 fps) ses zarfı (0..1) → src/studio/kd2/zarf.json (dudak senkronu)."""
import json, subprocess, sys, glob, os
import numpy as np
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
dosyalar = sorted(glob.glob("public/voice/kd-b1-yeni/*.mp3")) + sorted(glob.glob("public/voice/kd-b1-p2b/*.mp3")) + ["public/voice/kd-gobek-sive/sive_02.mp3"]
out = {}
for f in dosyalar:
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    n = len(a) // 1600
    r = np.array([np.sqrt(np.mean(a[i * 1600:(i + 1) * 1600] ** 2)) for i in range(n)])
    r = r / (np.percentile(r, 97) + 1e-6)
    out[os.path.basename(f)[:-4]] = [round(float(min(1, v)), 2) for v in r]
json.dump(out, open("src/studio/kd2/zarf.json", "w"))
print(len(out), "dosya")
