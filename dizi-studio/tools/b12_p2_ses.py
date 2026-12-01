"""7/24 B11 P2 (724-12-p2) ücretsiz ses türevleri (numpy sentezi + ffmpeg); ElevenLabs harcaması yok.
Çıktı: public/ses/efekt/b12p2_*.mp3
 ekg / ekg_sakin : b12_p2.BIP (ambulans, 0'dan) ve BIP2 (hastane, 16.6'dan) zamanlarında bip
 su_alti        : POV'da "su altı" kabin: boğuk siren + motor (alçak geçiren)
 kalp           : Ece'nin kendi kalp atışı (b12_p2.KALP zamanlarında, POV başlangıcı 0.4)
 maske_nefes    : maskenin içinde hızlı nefes (yakın, plastik tını)
 vin / kirp     : ışık bandında hafif yükselen ton, göz kırpmada kesik nefes
 eldiven / maske_tik : el sürtünmesi, maske plastiği tıkırtısı
 maske_ciglik   : B10,5 çığlığından türetilmiş, maskenin içinde boğulan çığlık
 vurus          : kabin bölmesine avuçla vuruş
 siren_dur, fren, klak : siren susar, fren, sedye ayağı kilidi
 teker, kanat, perde, tik, manson, anons, adim_uzak : koridor ve muayene sesleri
"""
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from b12_p1_ses import EF, SR, bp_hizli, ff, lp_hizli, rng, t_, yaz  # noqa: E402


def koy(x, t, s, g=1.0):
    n = int(t * SR)
    e = min(len(x) - n, len(s))
    if e > 0:
        x[n:n + e] += g * s[:e]


def bip(d=0.07, f=1000):
    t = t_(d)
    return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.006)


def gum(f0=55, d=0.25, k=18):
    t = t_(d)
    return np.sin(2 * np.pi * f0 * t) * np.exp(-t * k)


if __name__ == "__main__":
    import b12_p2 as B
    # EKG
    x = np.zeros(int(10.6 * SR))
    for b in B.BIP:
        koy(x, b, bip())
    yaz("b12p2_ekg", x)
    x = np.zeros(int(13.4 * SR))
    for b in B.BIP2:
        koy(x, b - 16.6, bip(0.06, 880), 0.7)
    yaz("b12p2_ekg_sakin", x)
    # su altı kabin
    s = np.zeros(int(7.3 * SR))
    t = t_(7.3)
    fq = 650 + 300 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 0.95 * t)))
    s += 0.4 * np.sin(2 * np.pi * np.cumsum(fq) / SR)
    s += 0.8 * lp_hizli(rng.standard_normal(len(t)), 120)
    yaz("b12p2_su_alti", lp_hizli(s, 420))
    # kalp atışı (lub-dub), POV 0.4'ten
    x = np.zeros(int(7.0 * SR))
    for k in B.KALP:
        koy(x, k - 0.4, gum(52, 0.22, 16))
        koy(x, k - 0.4 + 0.13, gum(44, 0.2, 18), 0.7)
    yaz("b12p2_kalp", lp_hizli(x, 160))
    # maske içi nefes (hızlı)
    t = t_(6.9)
    zarf = np.maximum(0, np.sin(2 * np.pi * t / 0.95)) ** 2
    nf = bp_hizli(rng.standard_normal(len(t)), 1400, 0.5) * zarf
    nf += 0.3 * bp_hizli(rng.standard_normal(len(t)), 3200, 1.2) * zarf
    yaz("b12p2_maske_nefes", nf)
    # vın (ışık bandı) ve kırpma
    t = t_(1.2)
    yaz("b12p2_vin", np.sin(2 * np.pi * (300 + 180 * t) * t) * np.sin(np.pi * t / 1.2) * 0.5 + 0.2 * bp_hizli(rng.standard_normal(len(t)), 2000, 1) * np.sin(np.pi * t / 1.2))
    t = t_(0.35)
    yaz("b12p2_kirp", bp_hizli(rng.standard_normal(len(t)), 900, 0.8) * np.exp(-((t - 0.08) / 0.06) ** 2))
    # eldiven sürtünmesi, maske tıkırtısı
    t = t_(0.6)
    yaz("b12p2_eldiven", bp_hizli(rng.standard_normal(len(t)), 2600, 0.6) * np.sin(np.pi * t / 0.6) * (1 + 0.5 * np.sin(2 * np.pi * 9 * t)))
    t = t_(0.3)
    tk = np.zeros(len(t))
    for tt in (0.0, 0.07):
        koy(tk, tt, bp_hizli(rng.standard_normal(int(0.04 * SR)), 4200, 1.0) * np.exp(-t_(0.04) * 120))
    yaz("b12p2_maske_tik", tk)
    # maske içinde boğulan çığlık: B10,5 çığlığı -> güçlü alçak geçiren + kısa plastik rezonans + nefes gürültüsü
    ff("b12p2_maske_ciglik", ["-i", f"{EF}/b11_ciglik.mp3"], "atrim=0:1.3,afade=t=out:st=1.1:d=0.2,lowpass=f=650,lowpass=f=900,equalizer=f=1200:t=q:w=3:g=6,aecho=0.7:0.4:6:0.5,volume=2.2,alimiter=limit=0.95")
    # kabin bölmesine avuç vuruşu
    t = t_(0.3)
    yaz("b12p2_vurus", gum(120, 0.3, 22) + 0.6 * lp_hizli(rng.standard_normal(len(t)), 900) * np.exp(-t * 40))
    # siren susar (perde düşer)
    t = t_(1.4)
    f = (650 + 300 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 0.95 * t)))) * np.where(t < 0.6, 1.0, np.maximum(0.35, 1 - (t - 0.6) * 0.8))
    sr = 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.where(t < 0.6, 1, np.maximum(0, 1 - (t - 0.6) / 0.8))
    yaz("b12p2_siren_dur", lp_hizli(sr, 5000))
    # fren
    t = t_(0.7)
    yaz("b12p2_fren", bp_hizli(rng.standard_normal(len(t)), 3600, 2.0) * np.sin(np.pi * t / 0.7) * 0.5 + 0.3 * np.sin(2 * np.pi * 2900 * t) * np.sin(np.pi * t / 0.7) * 0.3)
    # sedye ayağı "klak"
    t = t_(0.35)
    kl = np.zeros(len(t))
    koy(kl, 0, (np.sin(2 * np.pi * 1800 * t_(0.08)) + 0.6 * np.sin(2 * np.pi * 2700 * t_(0.08))) * np.exp(-t_(0.08) * 60))
    koy(kl, 0.06, gum(160, 0.2, 20), 0.8)
    yaz("b12p2_klak", kl)
    # teker tıkırtısı (hızlı)
    t = t_(2.3)
    tek = bp_hizli(rng.standard_normal(len(t)), 700, 0.5) * 0.4
    for i in range(int(2.3 / 0.11)):
        koy(tek, i * 0.11, bp_hizli(rng.standard_normal(int(0.02 * SR)), 2400, 1) * np.exp(-t_(0.02) * 200), 0.6)
    yaz("b12p2_teker", tek)
    # çift kanatlı kapı
    t = t_(1.0)
    kn = gum(70, 1.0, 9) + 0.5 * lp_hizli(rng.standard_normal(len(t)), 600) * np.exp(-t * 14)
    koy(kn, 0.35, gum(60, 0.4, 12), 0.4)
    yaz("b12p2_kanat", kn)
    # perde rayı (halkalar)
    t = t_(0.7)
    pr = bp_hizli(rng.standard_normal(len(t)), 3000, 0.4) * np.sin(np.pi * t / 0.7) * 0.6
    for i in range(9):
        koy(pr, 0.04 + i * 0.07, np.sin(2 * np.pi * (3800 + 200 * i) * t_(0.03)) * np.exp(-t_(0.03) * 150), 0.4)
    yaz("b12p2_perde", pr)
    # ışık kalemi tık
    t = t_(0.12)
    yaz("b12p2_tik", (np.sin(2 * np.pi * 3400 * t) + rng.standard_normal(len(t)) * 0.5) * np.exp(-t * 160))
    # tansiyon manşonu: pompa vuruşları + hava
    t = t_(1.2)
    mn = 0.25 * bp_hizli(rng.standard_normal(len(t)), 500, 0.5) * np.minimum(1, t / 0.2)
    for i in range(6):
        koy(mn, 0.05 + i * 0.19, bp_hizli(rng.standard_normal(int(0.1 * SR)), 900, 0.6) * np.sin(np.pi * t_(0.1) / 0.1), 0.8)
    yaz("b12p2_manson", mn)
    # sözsüz anons ding-dong
    t = t_(1.4)
    dg = np.zeros(len(t))
    for tt, f0 in ((0.0, 659), (0.45, 523)):
        d = t_(0.9)
        koy(dg, tt, (np.sin(2 * np.pi * f0 * d) + 0.3 * np.sin(4 * np.pi * f0 * d)) * np.exp(-d * 3.5))
    yaz("b12p2_anons", lp_hizli(dg, 3000) + 0.02 * rng.standard_normal(len(t)))
    # uzaklaşan adımlar (koridor ucunda)
    t = t_(1.5)
    ad = np.zeros(len(t))
    for i, tt in enumerate((0.05, 0.5, 0.9, 1.25)):
        koy(ad, tt, lp_hizli(rng.standard_normal(int(0.08 * SR)), 900) * np.exp(-t_(0.08) * 40), 1 - 0.2 * i)
    yaz("b12p2_adim_uzak", ad)
    print("tamam")
