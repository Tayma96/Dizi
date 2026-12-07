"""7/24 B15 aşama 3 efektleri (kodla sentez, ücretsiz) + havuz akustiği. Çıktı: public/ses/efekt/b16_*.mp3, public/ses/b15/uzak_hapsu_havuz.wav
Genel yardımcılar b16_uzak_ses'ten (bant, uzaklastir). Çalıştır: /opt/tts/venv/bin/python tools/b16_a3_ses.py"""
import os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from b16_uzak_ses import bant, uzaklastir, dürtü, SR

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EF = f"{K}/public/ses/efekt"
r = np.random.default_rng(1516)
t_ = lambda s: np.arange(int(s * SR)) / SR


def yaz(ad, x, tepe=0.85):
    x = x / (np.max(np.abs(x)) + 1e-9) * tepe
    w = f"/tmp/{ad}.wav"
    sf.write(w, x.astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-ac", "1", "-b:a", "160k", f"{EF}/{ad}.mp3"], check=True)
    os.remove(w)


def zarf(n, a, d):
    e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    e[:na] = np.linspace(0, 1, na) if na else 1
    e[-nd:] *= np.linspace(1, 0, nd)
    return e


def oda(x, rt60, islak, hi=9000):
    h = dürtü(rt60=rt60, sure=min(3.0, rt60 * 1.3))
    y = fftconvolve(bant(x, lo=60, hi=hi), h / np.sqrt(np.sum(h ** 2)), mode="full")[: len(x) + int(rt60 * SR)]
    return np.pad(x, (0, len(y) - len(x))) + islak * y


def damla(s=0.05, f0=None):
    f0 = f0 or r.uniform(900, 1700)
    t = t_(s)
    return np.sin(2 * np.pi * (f0 + 2200 * np.exp(-t * 90)) * t) * np.exp(-t * 70)


# 1) ince su sızıntısı (delikten halıya): filtreli gürültü + seyrek damla
n = r.standard_normal(int(4 * SR))
x = bant(n, 1500, 6000) * (0.35 + 0.25 * np.sin(2 * np.pi * 0.7 * t_(4)) ** 2)
for k in range(14):
    i = int(r.uniform(0, 3.9) * SR); d = damla(0.04); x[i:i + len(d)] += 2.5 * d[: len(x) - i]
yaz("b16_su_sizinti", oda(x * zarf(len(x), 0.3, 0.5), 0.6, 0.3), 0.5)

# 2) boru kayması: ıslak gövde sürtünmesi (orta bant), borunun rezonansı (düşük uğultu), lastik gıcırtı, su şapırtısı
s = 3.6; t = t_(s); n = r.standard_normal(len(t))
sur = bant(n, 250, 2200) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.1 * t)))
rez = sum(np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * a for f, a in [(72, 0.5), (144, 0.25), (211, 0.12)]) * (0.5 + 0.5 * t / s)
gic = np.zeros(len(t))
for k in range(5):
    i = int(r.uniform(0.2, 3.2) * SR); L = int(0.18 * SR); tt = np.arange(L) / SR
    gic[i:i + L] += np.sin(2 * np.pi * (r.uniform(700, 1100) + 300 * np.sin(2 * np.pi * 9 * tt)) * tt) * np.hanning(L) * 0.35
sap = bant(r.standard_normal(len(t)), 800, 5000) * (np.sin(2 * np.pi * 5.3 * t) > 0.7) * 0.5
x = (sur * 0.8 + rez * 0.6 + gic + sap) * zarf(len(t), 0.15, 0.25) * np.linspace(0.7, 1.15, len(t))
yaz("b16_boru_kayma", oda(x, 1.4, 0.55, 5000), 0.8)

# 3) suya sırtüstü düşüş (sığ su): gövde tokluğu + püskürme + damlalar
s = 1.6; t = t_(s)
tok = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18) * 0.9
pus = bant(r.standard_normal(len(t)), 700, 9000) * np.exp(-t * 5) * 0.9
x = tok + pus
for k in range(22):
    i = int(r.uniform(0.15, 1.4) * SR); d = damla(0.05); x[i:i + len(d)] += 0.5 * d[: len(x) - i]
yaz("b16_sicrama", oda(x, 2.4, 0.45), 0.9)

# 4) sığ suda kayma: sürekli yırtılan su (V iz) + gövde sürtünmesi, giderek hafifler
s = 1.3; t = t_(s)
x = bant(r.standard_normal(len(t)), 500, 7000) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * t)) * np.linspace(1, 0.55, len(t))
yaz("b16_su_kayma", oda(x * zarf(len(t), 0.03, 0.15), 2.2, 0.4), 0.7)

# 5) baş fayansa: tok "bonk" (kafatası, ~190 Hz rezonans) + seramik çatlama (ince, kırık tıkırtılar)
s = 1.2; t = t_(s)
bonk = np.sin(2 * np.pi * (185 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 14) + 0.5 * np.sin(2 * np.pi * 92 * t) * np.exp(-t * 20)
bonk += bant(r.standard_normal(len(t)), 300, 3000) * np.exp(-t * 60) * 0.6
cat = np.zeros(len(t))
for k in range(9):
    i = int((0.03 + k * 0.012 + r.uniform(0, 0.01)) * SR); L = int(0.012 * SR)
    cat[i:i + L] += bant(r.standard_normal(L), 3000, 12000) * np.hanning(L) * r.uniform(0.3, 0.7)
yaz("b16_bonk_fayans", oda(bonk + cat, 2.6, 0.35), 0.95)

# 6) dalga şapırtısı: fayans kenarına vuran küçük dalgalar, giderek durulur
s = 3.0; t = t_(s); x = np.zeros(len(t))
for k, tt in enumerate([0.1, 0.55, 1.0, 1.5, 2.1, 2.55]):
    i = int(tt * SR); L = int(0.35 * SR); g = 0.9 ** (k * 2)
    x[i:i + L] += bant(r.standard_normal(L), 400, 4000)[:L] * np.hanning(L) * g
yaz("b16_dalga", oda(x, 2.4, 0.45), 0.6)

# 7) havuz ortamı (12 sn, döngü): çok kısık havalandırma uğultusu + seyrek, uzak damlalar (uzun fayans yankısı)
s = 12; t = t_(s)
ug = bant(r.standard_normal(len(t)), 60, 400) * 0.35 + 0.1 * np.sin(2 * np.pi * 50 * t)
dm = np.zeros(len(t))
for tt in [0.8, 2.9, 3.6, 6.1, 8.4, 9.0, 11.0]:
    i = int(tt * SR); d = damla(0.06); dm[i:i + len(d)] += d * r.uniform(0.4, 0.9)
yaz("b16_havuz_ortam", oda(ug + oda(dm, 3.0, 0.8)[: len(ug)], 0.4, 0.2), 0.6)

# 8) yaratığın yutkunması: Ece'ninkinden bir oktav pes, ıslak (el_yutkunma yavaşlatılır + alçak geçiren)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{EF}/el_yutkunma.mp3", "-af", "asetrate=44100*0.55,aresample=44100,lowpass=f=1800,volume=1.6",
                "-b:a", "160k", f"{EF}/b16_yutkun_pes.mp3"], check=True)
# 9) boğuk zil: kancadaki zil sesinin aynısı, "suyun altından" (alçak geçiren + havuz yankısı)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{EF}/b16_zil.mp3", "-t", "3.2", "-af",
                "lowpass=f=520,lowpass=f=700,aecho=0.8:0.7:90|210|380:0.45|0.3|0.2,volume=1.8,afade=t=out:st=2.7:d=0.5", "-b:a", "160k", f"{EF}/b16_zil_boguk.mp3"], check=True)

# 10) hapşırık + "Çok yaşa" havuz akustiğinde (fayans: uzun, parlak yankı; uzak)
def oku(p):
    w = f"/tmp/_{os.path.basename(p)}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p, "-ac", "1", "-ar", str(SR), w], check=True)
    a, _ = sf.read(w); os.remove(w); return a
V = f"{K}/public/voice/724-16-ses"
a, b = oku(f"{V}/U_01.mp3"), oku(f"{V}/U_02.mp3")
x = np.zeros(int(4.2 * SR)); x[: len(a)] += a[: len(x)]; i = int(2.31 * SR); x[i:i + len(b)] += b[: len(x) - i]
y = uzaklastir(x, islak=0.95, hava_hz=5200, dogrudan=0.32, rt60=2.6)
y = y / np.max(np.abs(y)) * 0.5
sf.write(f"{K}/public/ses/b15/uzak_hapsu_havuz.wav", y.astype(np.float32), SR)
print("tamam", len(y) / SR)
