"""7/24 B10 P1 efektleri: ücretsiz sentez (numpy) + replik türevleri (ffmpeg). Önce bunu, sonra tools/b10_p1.py çalıştır.
Çıktı: public/ses/efekt/b10_*.mp3, public/voice/724-10-p1/guv_3_uzak.mp3 (uzaklaşarak söner), efekt/b10_tatlim_pes.mp3 (bir oktav pes katman).
"""
import json
import os
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
EF = f"{K}/public/ses/efekt"
rng = np.random.default_rng(10)


def t_(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)


def lp(x, f, o=2):
    return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)


def env(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.exp(-np.linspace(0, 6, nr))
    return e


def kaydet(ad, x, tepe=0.9):
    x = x / (np.max(np.abs(x)) + 1e-9) * tepe
    w = f"/tmp/{ad}.wav"
    wavfile.write(w, SR, (x * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-b:a", "160k", f"{EF}/{ad}.mp3"], check=True)
    os.remove(w)


def place(buf, x, at):
    i = int(at * SR)
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]
    return buf


def zil():
    # neşeli, tenekemsi market ding-dong (iki nota, inharmonik kısmîler, ufak hoparlör filtresi)
    out = np.zeros(int(2.0 * SR))
    for at, f0 in ((0.0, 1318.5), (0.42, 1046.5)):
        t = t_(1.5)
        x = sum(a * np.sin(2 * np.pi * f0 * m * t) * np.exp(-t * (3.0 + m)) for m, a in ((1, 1.0), (2.01, 0.45), (2.76, 0.3), (5.4, 0.12)))
        place(out, x, at)
    out = bp(out, 600, 5200)
    out = np.tanh(out * 2.2) * 0.8
    return out


def vizilti(d=15.0):
    t = t_(d)
    x = 0.6 * np.sin(2 * np.pi * 100 * t) + 0.3 * np.sin(2 * np.pi * 200 * t) + 0.12 * np.sin(2 * np.pi * 300 * t)
    x += 0.15 * bp(rng.standard_normal(len(t)), 2000, 6000)
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.31 * t)
    return x


def sub(d=3.0):
    t = t_(d)
    f = 34 + 10 * t / d
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    x += 0.2 * lp(rng.standard_normal(len(t)), 120) * np.sin(np.pi * t / d)
    return x


def tin():
    t = t_(0.9)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((4180, 1, 9), (6120, 0.5, 12), (8900, 0.25, 16)))
    return x * env(len(t), 0.001, 0.2)


def ugultu(d=4.0):
    t = t_(d)
    n = rng.standard_normal(len(t))
    x = lp(n, 220, 3) * 3 + bp(n, 300, 900) * (0.4 + 0.6 * t / d)
    x += 0.4 * np.sin(2 * np.pi * (40 + 8 * np.sin(2 * np.pi * 0.7 * t)) * t)
    return x * np.linspace(0.3, 1, len(t))


def whoosh(d, lo, hi):
    t = t_(d)
    x = bp(rng.standard_normal(len(t)), lo, hi) * np.sin(np.pi * t / d) ** 2
    return x


def darbe(f=90, d=0.35, kirik=0.5):
    t = t_(d)
    x = np.sin(2 * np.pi * f * t * (1 - 0.4 * t / d)) * np.exp(-t * 18) + kirik * bp(rng.standard_normal(len(t)), 500, 3000) * np.exp(-t * 40)
    return x


def sangir():
    out = np.zeros(int(2.2 * SR))
    for i in range(26):
        at = abs(rng.normal(0.12, 0.12))
        f = rng.uniform(1500, 6000)
        t = t_(0.5)
        x = bp(rng.standard_normal(len(t)), f * 0.6, min(15000, f * 1.6)) * np.exp(-t * rng.uniform(20, 50)) * rng.uniform(0.3, 1)
        place(out, x, at)
    for i in range(9):
        place(out, darbe(rng.uniform(80, 180), 0.3, 0.8) * rng.uniform(0.4, 1), abs(rng.normal(0.1, 0.1)))
    return out


def sap():
    t = t_(0.18)
    x = bp(rng.standard_normal(len(t)), 700, 4500) * np.exp(-t * 55) + 0.6 * np.sin(2 * np.pi * 120 * t) * np.exp(-t * 40)
    return x


def kanat(d=0.9, hz=7.0):
    t = t_(d)
    n = bp(rng.standard_normal(len(t)), 250, 2500)
    e = np.maximum(0, np.sin(2 * np.pi * hz * t)) ** 3
    return n * e * np.sin(np.pi * t / d) ** 0.5


def kayma():
    t = t_(0.55)
    f = 900 + 500 * np.sin(np.pi * t / 0.55)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + 0.5 * bp(rng.standard_normal(len(t)), 1500, 5000)
    return x * env(len(t), 0.01, 0.25) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))


def pit():
    t = t_(0.25)
    return (bp(rng.standard_normal(len(t)), 1800, 6000) * np.exp(-t * 60) + 0.4 * np.sin(2 * np.pi * 900 * t) * np.exp(-t * 50))


def tada():
    t = t_(0.7)
    x = np.zeros(len(t))
    for i, f in enumerate((784, 1046.5)):
        tt = t - i * 0.12
        x += np.where(tt > 0, np.sin(2 * np.pi * f * np.clip(tt, 0, None)) * np.exp(-np.clip(tt, 0, None) * 6), 0)
    return x


def kalp(d=3.0):
    out = np.zeros(int(d * SR))
    for k in np.arange(0, d - 0.3, 0.62):
        place(out, darbe(55, 0.25, 0.0), k)
        place(out, 0.6 * darbe(50, 0.25, 0.0), k + 0.2)
    return lp(out, 200)


if __name__ == "__main__":
    os.makedirs(EF, exist_ok=True)
    kaydet("b10_zil", zil(), 0.85)
    kaydet("b10_vizilti", vizilti(), 0.6)
    kaydet("b10_sub", sub(), 0.95)
    kaydet("b10_tin", tin(), 0.7)
    kaydet("b10_ugultu", ugultu(4.0), 0.9)
    kaydet("b10_firlama", whoosh(0.35, 600, 4000), 0.7)
    kaydet("b10_serp", whoosh(0.9, 1200, 7000) * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t_(0.9))), 0.6)
    kaydet("b10_cips_carp", darbe(180, 0.3, 1.6), 0.8)
    kaydet("b10_sangir", sangir(), 0.95)
    kaydet("b10_pit", pit(), 0.7)
    kaydet("b10_sap", sap(), 0.8)
    kaydet("b10_kanat", kanat(0.9, 7.0), 0.75)
    kaydet("b10_cirpin", kanat(1.3, 11.0) * 0.8, 0.6)
    kaydet("b10_kayma", kayma(), 0.7)
    kaydet("b10_tutun", darbe(140, 0.2, 0.6), 0.6)
    kaydet("b10_tuy_duz", whoosh(0.8, 2000, 8000) * (0.5 + 0.5 * np.sin(2 * np.pi * 12 * t_(0.8))), 0.4)
    kaydet("b10_tada", tada(), 0.5)
    kaydet("b10_tekme", darbe(70, 0.45, 1.2) + np.pad(whoosh(0.4, 400, 3000), (int(0.05 * SR), 0))[: int(0.45 * SR)], 0.95)
    kaydet("b10_ayakkabi_tak", darbe(220, 0.25, 1.4), 0.8)
    kaydet("b10_esinti", whoosh(1.6, 200, 1500), 0.6)
    kaydet("b10_sac", whoosh(1.2, 3000, 9000), 0.35)
    kaydet("b10_kalp", kalp(3.0), 0.9)
    # replik türevleri
    sd = f"{K}/public/voice/724-10-p1-ses"
    sec = json.load(open(f"{sd}/secim.json"))
    m = json.load(open(f"{sd}/manifest.json"))[sec["L1"]]
    w = m["words"][2]
    a, d = w["start"] - 0.03, w["end"] - w["start"] + 0.25
    # "tatlım": bir oktav pes (aynı süre), hafif yankı → asıl sesin altında katman
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", f"{K}/public/{m['file']}",
                    "-af", "asetrate=44100*0.5,aresample=44100,atempo=2.0,aecho=0.8:0.6:60:0.3,lowpass=f=2500", "-b:a", "160k", f"{EF}/b10_tatlim_pes.mp3"], check=True)
    # guv_3: uçarken uzaklaşarak söner (ses kısılır, tizler azalır)
    vd = f"{K}/public/voice/724-10-p1"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{vd}/guv_3.wav", "-af", "afade=t=out:st=0.5:d=2.1,highshelf=f=3000:g=-6,aecho=0.6:0.5:90:0.25",
                    "-b:a", "160k", f"{vd}/guv_3_uzak.mp3"], check=True)
    print("tamam")
