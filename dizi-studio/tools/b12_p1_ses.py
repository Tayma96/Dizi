"""7/24 B11 P1 (724-12-p1) ücretsiz ses türevleri: numpy sentezi + ffmpeg filtreleri (ElevenLabs harcaması yok).
Çıktı: public/ses/efekt/b12s_*.mp3
 ciglik   : B10,5 çığlığı duvarın arkasından (0.9 sn'de kesilir, alçak geçiren + oda yankısı)
 kut      : Ece'nin yere düşüşü, duvar arkasından boğuk vuruş
 tabak    : çay tabağının fırıldaması (hızlanan, sönen tıkırtı + tını)
 kasik    : çay kaşığının tabağa çarpması
 damla    : örtüden yere damlayan çay
 tus      : telefon tuşu (kısa tık + titreşim)
 cagri    : tek çalma sesi (450 Hz) + hat bağlanma tıkı
 siren_dis: Doppler'li siren (yaklaşırken ince, geçince kalın)
 siren_ic : ambulans içinden boğuk siren
 lastik   : ıslak asfaltta lastik vınlaması + birikinti sıçraması
 ekg      : monitör bipleri (b12_p1.BIP ile aynı zamanlar; 22.4'ten)
 oksijen  : sürekli oksijen akış tıslaması
 nefes_ver: annenin titrek nefes verişi (rahatlama)
 tumsek   : yol çukuru: boğuk vuruş + metal tıkırtı
"""
import os
import subprocess
import sys
import wave

import numpy as np

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EF = f"{K}/public/ses/efekt"
SR = 44100
rng = np.random.default_rng(11)


def yaz(isim, x, sr=SR):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x)) or 1
    x = x / m * 0.89
    w = f"/tmp/{isim}.wav" if not os.environ.get("TMPD") else f"{os.environ['TMPD']}/{isim}.wav"
    with wave.open(w, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-ar", "44100", "-b:a", "160k", f"{EF}/{isim}.mp3"], check=True)
    os.remove(w)


def ff(isim, girdi, filtre):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *girdi, "-af" if ";" not in filtre else "-filter_complex", filtre, "-ar", "44100", "-b:a", "160k", f"{EF}/{isim}.mp3"], check=True)


def t_(s):
    return np.arange(int(s * SR)) / SR


def lp(x, fc):
    # tek kutuplu alçak geçiren (iki kez)
    a = np.exp(-2 * np.pi * fc / SR)
    for _ in range(2):
        y = np.zeros_like(x)
        p = 0.0
        for i in range(len(x)):
            p = (1 - a) * x[i] + a * p
            y[i] = p
        x = y
    return x


def lp_hizli(x, fc):
    # FFT ile alçak geçiren (uzun sinyaller)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def bp_hizli(x, f0, q=1.0):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= np.exp(-((np.log(np.maximum(f, 1) / f0)) ** 2) * 4 * q)
    return np.fft.irfft(X, len(x))


if __name__ == "__main__":
    os.makedirs(EF, exist_ok=True)
    # çığlık: duvar arkası
    ff("b12s_ciglik", ["-i", f"{EF}/b11_ciglik.mp3"], "atrim=0:0.9,afade=t=out:st=0.86:d=0.04,lowpass=f=1700,lowpass=f=2200,aecho=0.8:0.5:35|70:0.35|0.2,volume=1.5,alimiter=limit=0.95,apad=pad_dur=0.4")
    # düşüş "küt"ü (boğuk, duvar arkası)
    t = t_(0.7)
    kut = np.sin(2 * np.pi * (70 - 25 * t) * t) * np.exp(-t * 9) + 0.5 * lp_hizli(rng.standard_normal(len(t)), 300) * np.exp(-t * 14)
    kut += 0.25 * np.sin(2 * np.pi * 52 * t) * np.exp(-(t - 0.09).clip(0) * 12) * (t > 0.09)   # ikinci (baş/kol) vuruş
    yaz("b12s_kut", lp_hizli(kut, 500))
    # tabak fırıldaması: vuruş aralıkları kısalır, genlik söner, sonda kesilir
    t = t_(1.7)
    x = np.zeros(len(t))
    tt, ara, g = 0.0, 0.12, 1.0
    while tt < 1.55:
        n = int(tt * SR)
        d = t_(0.05)
        tik = (np.sin(2 * np.pi * 3100 * d) * 0.6 + np.sin(2 * np.pi * 4700 * d) * 0.4) * np.exp(-d * 90) + 0.3 * rng.standard_normal(len(d)) * np.exp(-d * 200)
        e = min(len(x) - n, len(d))
        x[n:n + e] += g * tik[:e]
        tt += ara
        ara = max(0.018, ara * 0.88)
        g *= 0.965
    x += 0.15 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 3) * (t < 1.55)
    yaz("b12s_tabak", x)
    # kaşık
    t = t_(0.5)
    yaz("b12s_kasik", (np.sin(2 * np.pi * 5200 * t) + 0.6 * np.sin(2 * np.pi * 7900 * t) + 0.4 * np.sin(2 * np.pi * 3600 * t)) * np.exp(-t * 18) + 0.2 * rng.standard_normal(len(t)) * np.exp(-t * 300))
    # damla
    t = t_(0.25)
    yaz("b12s_damla", np.sin(2 * np.pi * (900 + 1400 * np.exp(-t * 40)) * t) * np.exp(-t * 30))
    # tuş
    t = t_(0.12)
    yaz("b12s_tus", 0.6 * rng.standard_normal(len(t)) * np.exp(-t * 400) + 0.5 * np.sin(2 * np.pi * 170 * t) * np.exp(-t * 40) * (t < 0.06))
    # çalma + tık
    t = t_(1.0)
    cal = np.sin(2 * np.pi * 450 * t) * ((t > 0.02) & (t < 0.38)) * 0.5
    cal = lp_hizli(cal, 3400)
    tik = np.zeros(len(t))
    n = int(0.66 * SR)
    d = t_(0.03)
    tik[n:n + len(d)] = 0.7 * rng.standard_normal(len(d)) * np.exp(-d * 300)
    yaz("b12s_cagri", cal + tik)
    # siren (iki tonlu salınım) temel sinyal
    def siren(sure, kayma):
        t = t_(sure)
        f = 650 + 300 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 0.95 * t)))   # yüksek/alçak ton
        f = f * kayma(t)
        ph = 2 * np.pi * np.cumsum(f) / SR
        return 0.6 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph), t
    # Doppler: 18.7 başlar; ambulans 20.4 civarı yanından geçer (dosya içinde 1.7 sn)
    s, t = siren(3.9, lambda t: 1 + 0.05 * np.tanh(-(t - 1.75) * 5))
    yak = 0.25 + 0.75 * np.exp(-((t - 1.75) / 0.9) ** 2)
    yaz("b12s_siren_dis", lp_hizli(s * yak, 5000))
    # içeriden boğuk siren
    s, t = siren(8.0, lambda t: np.ones_like(t))
    yaz("b12s_siren_ic", lp_hizli(s, 750) + 0.05 * lp_hizli(rng.standard_normal(len(t)), 200))
    # lastik + sıçrama (19.6'dan; sıçrama 20.36)
    t = t_(2.9)
    gur = bp_hizli(rng.standard_normal(len(t)), 1800, 0.6)
    zarf = 0.2 + 0.8 * np.exp(-((t - 0.85) / 0.45) ** 2)
    x = gur * zarf * 0.6
    n = int(0.76 * SR)
    d = t_(0.5)
    sic = bp_hizli(rng.standard_normal(len(d)), 2600, 0.4) * np.exp(-d * 8)
    x[n:n + len(d)] += 1.4 * sic
    yaz("b12s_lastik", x)
    # EKG bipleri (b12_p1.BIP; dosya 22.4'te başlar)
    import b12_p1
    t = t_(30.0 - 22.4)
    x = np.zeros(len(t))
    for b in b12_p1.BIP:
        n = int((b - 22.4) * SR)
        d = t_(0.07)
        bp = np.sin(2 * np.pi * 1000 * d) * np.minimum(1, d / 0.004) * np.minimum(1, (0.07 - d) / 0.006)
        x[n:n + len(d)] += bp[: max(0, min(len(d), len(x) - n))]
    yaz("b12s_ekg", x)
    # oksijen akışı
    t = t_(5.0)
    oks = bp_hizli(rng.standard_normal(len(t)), 5500, 0.5)
    oks *= np.minimum(1, t / 0.3)
    yaz("b12s_oksijen", oks)
    # titrek nefes verişi
    t = t_(1.3)
    nf = bp_hizli(rng.standard_normal(len(t)), 900, 0.7) * np.exp(-((t - 0.5) / 0.4) ** 2) * (1 + 0.35 * np.sin(2 * np.pi * 11 * t))
    yaz("b12s_nefes_ver", nf)
    # tümsek
    t = t_(0.9)
    tm = np.sin(2 * np.pi * (55 - 15 * t) * t) * np.exp(-t * 8) + 0.4 * lp_hizli(rng.standard_normal(len(t)), 400) * np.exp(-t * 12)
    for k, tt in enumerate([0.05, 0.11, 0.16, 0.24]):
        n = int(tt * SR)
        d = t_(0.06)
        tm[n:n + len(d)] += 0.25 * np.sin(2 * np.pi * (2300 + 500 * k) * d) * np.exp(-d * 70)
    yaz("b12s_tumsek", tm)
    print("tamam")
