"""Referans videodan iskelet (MediaPipe Pose Landmarker, Apache-2.0) çıkarır -> JSON (30 kare/sn).
Kullanım: /opt/mp/bin/python tools/poz_cikar.py <video> <cikti.json> [--kontrol kontrol.png]
Noktalar (MediaPipe sırası): 0 burun, 11/12 omuz (sol/sağ), 13/14 dirsek, 15/16 bilek, 23/24 kalça, 25/26 diz, 27/28 bilek(ayak)...
Not: MediaPipe 'sol' = kişinin solu (ekranın sağı)."""
import json, sys
import cv2
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

vid, out = sys.argv[1], sys.argv[2]
kontrol = sys.argv[sys.argv.index("--kontrol") + 1] if "--kontrol" in sys.argv else None
opts = vision.PoseLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path="/opt/mp/model/pose_full.task"),
                                    running_mode=vision.RunningMode.VIDEO, num_poses=1, min_pose_detection_confidence=0.4, min_tracking_confidence=0.4)
det = vision.PoseLandmarker.create_from_options(opts)
cap = cv2.VideoCapture(vid)
src_fps = cap.get(cv2.CAP_PROP_FPS) or 30
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
kareler, n, hedef = [], 0, 0.0
ornek = []
while True:
    ok, fr = cap.read()
    if not ok:
        break
    t = n / src_fps
    n += 1
    if t + 1e-6 < hedef:
        continue
    hedef += 1 / 30
    rgb = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
    res = det.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(t * 1000))
    if res.pose_landmarks:
        lm = res.pose_landmarks[0]
        kareler.append({"t": round(t, 3), "p": [[round(p.x, 4), round(p.y, 4), round(p.visibility or 0, 2)] for p in lm]})
    else:
        kareler.append({"t": round(t, 3), "p": None})
    if kontrol and len(kareler) % 15 == 1:
        img = fr.copy()
        if res.pose_landmarks:
            pts = [(int(p.x * W), int(p.y * H)) for p in res.pose_landmarks[0]]
            for a, b in [(11, 12), (11, 13), (13, 15), (12, 14), (14, 16), (11, 23), (12, 24), (23, 24), (23, 25), (25, 27), (24, 26), (26, 28), (0, 11), (0, 12)]:
                cv2.line(img, pts[a], pts[b], (0, 255, 0), 10)
            for q in pts[:29]:
                cv2.circle(img, q, 14, (0, 0, 255), -1)
        cv2.putText(img, f"{t:.2f}", (30, 120), cv2.FONT_HERSHEY_SIMPLEX, 4, (0, 255, 255), 8)
        ornek.append(cv2.resize(img, (W // 8, H // 8)))
json.dump({"kaynak": vid, "w": W, "h": H, "fps": 30, "kareler": kareler}, open(out, "w"))
bos = sum(1 for k in kareler if k["p"] is None)
print(f"{len(kareler)} kare, bulunamayan {bos}")
if kontrol and ornek:
    import numpy as np
    sat = [np.hstack(ornek[i:i + 8] + [np.zeros_like(ornek[0])] * (8 - len(ornek[i:i + 8]))) for i in range(0, len(ornek), 8)]
    cv2.imwrite(kontrol, np.vstack(sat))
