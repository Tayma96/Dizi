"""7/24 B11 P3 (724-12-p3) ücretsiz ses türevleri (numpy sentezi + ffmpeg; ElevenLabs harcaması yok).
Çıktı: public/ses/efekt/b12p3s_*.mp3
 bip / bip2      : rüyadaki monitör bipleri (BIP; 0'dan) ve uyanıştaki gerçek, hızlı bipler (BIP2; T_UY'den)
 uyku_nefes      : uykulu, yavaş nefes
 bosluk          : ritim kesilince odanın sesi çekilir: çok alçak uğultu + uzak, ince ton (yavaşça kabarır)
 yanki           : "Kimse yok mu?!"nun boş koridorda sönen yankısı (A_08'den)
 tak_uzak, tak1-4: toynak vuruşları (b12p3_toynak'tan tek tek ayrılmış; oda yankısı)
 kalp            : Ece'nin kendi kalbi (hızlanan), göğüsten
 savrul          : baş çevirişinde hava/çarşaf hışırtısı
 yaratik_nefes   : perdenin arkasında ıslak, derin nefes
 kumas, kavra, halka_yavas : perdenin gerilmesi, parmakların kumaşı kavraması, halkaların rayda yavaş kayması
 cinlama         : nefes tutulunca kulak çınlaması
 cek             : perde bir anda çekilir (hava + halkaların çığlığı)
 anne_nefes      : annenin irkilip uyanırkenki keskin nefesi
 gicirti         : yatağın gıcırtısı (anne yatağın kenarına oturur)
"""
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from b12_p1_ses import EF, SR, bp_hizli, ff, lp_hizli, rng, t_, yaz  # noqa: E402

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def koy(x, t, s, g=1.0):
    n = int(t * SR)
    e = min(len(x) - n, len(s))
    if e > 0:
        x[n:n + e] += g * s[:e]


def bip(d=0.07, f=880):
    t = t_(d)
    return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.008)


def gum(f0=55, d=0.25, k=18):
    t = t_(d)
    return np.sin(2 * np.pi * f0 * t) * np.exp(-t * k)


if __name__ == "__main__":
    import b12_p3 as B
    x = np.zeros(int((B.DUR + 0.3) * SR))
    for b in B.BIP:
        koy(x, b, bip())
    yaz("b12p3s_bip", x)
    x = np.zeros(int((B.SON - B.T_UY + 0.2) * SR))
    for b in B.BIP2:
        koy(x, b - B.T_UY, bip(0.07, 960))
    yaz("b12p3s_bip2", x)
    t = t_(6.0)
    z = np.maximum(0, np.sin(2 * np.pi * t / 3.2 - 0.6)) ** 1.5
    yaz("b12p3s_uyku_nefes", bp_hizli(rng.standard_normal(len(t)), 700, 0.6) * z)
    d = B.T_K4 - B.DUR
    t = t_(d)
    bo = 0.7 * np.sin(2 * np.pi * 38 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t)) + 0.5 * lp_hizli(rng.standard_normal(len(t)), 90)
    bo += 0.05 * np.sin(2 * np.pi * 1870 * t) * np.minimum(1, t / 6)
    yaz("b12p3s_bosluk", bo)
    ff("b12p3s_yanki", ["-i", f"{K}/public/voice/724-12-p3-ses/A_08.mp3"], "apad=pad_dur=2.5,aecho=0.8:0.85:420|840|1260|1680:0.45|0.3|0.18|0.1,atrim=start=1.45,asetpts=PTS-STARTPTS,lowpass=f=1800,afade=t=out:st=1.6:d=0.9,volume=1.6")
    # toynak vuruşları: kaynaktaki tık başlangıçları
    for i, (a, b) in enumerate([(0.12, 0.42), (0.59, 0.86), (1.14, 1.42), (2.14, 2.42)]):
        ff(f"b12p3s_tak{i + 1}", ["-i", f"{EF}/b12p3_toynak.mp3"], f"atrim={a}:{b},asetpts=PTS-STARTPTS,apad=pad_dur=0.6,aecho=0.6:0.5:60|130:0.3|0.15,afade=t=out:st=0.6:d=0.25")
    ff("b12p3s_tak_uzak", ["-i", f"{EF}/b12p3_toynak.mp3"], "atrim=0.59:0.86,asetpts=PTS-STARTPTS,apad=pad_dur=1.2,lowpass=f=2200,aecho=0.7:0.7:90|210|380:0.4|0.25|0.12,afade=t=out:st=0.9:d=0.5,volume=0.8")
    x = np.zeros(int((B.T_K4 - 7.2 + 0.3) * SR))
    for k in B.KALP:
        koy(x, k - 7.2, gum(52, 0.22, 16))
        koy(x, k - 7.2 + 0.12, gum(44, 0.2, 18), 0.7)
    yaz("b12p3s_kalp", lp_hizli(x, 170))
    t = t_(0.5)
    yaz("b12p3s_savrul", bp_hizli(rng.standard_normal(len(t)), 1800, 0.5) * np.sin(np.pi * t / 0.5) ** 2)
    t = t_(1.7)
    zn = np.maximum(0, np.sin(2 * np.pi * t / 1.7)) ** 1.2
    yn = bp_hizli(rng.standard_normal(len(t)), 260, 0.8) * zn + 0.4 * bp_hizli(rng.standard_normal(len(t)), 900, 1.4) * zn ** 3
    yaz("b12p3s_yaratik_nefes", lp_hizli(yn, 1400))
    t = t_(2.8)
    km = bp_hizli(rng.standard_normal(len(t)), 1300, 0.7) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * t / 1.1))) * np.sin(np.pi * t / 2.8)
    yaz("b12p3s_kumas", km)
    t = t_(0.9)
    kv = bp_hizli(rng.standard_normal(len(t)), 2200, 0.8) * np.exp(-((t - 0.3) / 0.18) ** 2) + 0.4 * bp_hizli(rng.standard_normal(len(t)), 900, 0.6) * np.exp(-((t - 0.55) / 0.2) ** 2)
    yaz("b12p3s_kavra", kv)
    t = t_(1.8)
    hy = 0.25 * bp_hizli(rng.standard_normal(len(t)), 2600, 0.5) * np.sin(np.pi * t / 1.8)
    for i in range(7):
        koy(hy, 0.1 + i * 0.24, np.sin(2 * np.pi * (3200 + 150 * i) * t_(0.05)) * np.exp(-t_(0.05) * 80), 0.35)
    yaz("b12p3s_halka_yavas", hy)
    t = t_(1.4)
    yaz("b12p3s_cinlama", np.sin(2 * np.pi * 6200 * t) * np.minimum(1, t / 0.6) * (1 - np.maximum(0, (t - 1.2) / 0.2)))
    t = t_(0.6)
    ck = bp_hizli(rng.standard_normal(len(t)), 1500, 0.4) * np.exp(-((t - 0.12) / 0.1) ** 2)
    for i in range(12):
        koy(ck, 0.02 + i * 0.018, np.sin(2 * np.pi * (3600 + 90 * i) * t_(0.06)) * np.exp(-t_(0.06) * 50), 0.5)
    yaz("b12p3s_cek", ck)
    t = t_(0.8)
    yaz("b12p3s_anne_nefes", bp_hizli(rng.standard_normal(len(t)), 1100, 0.7) * np.exp(-((t - 0.15) / 0.09) ** 2) + 0.3 * bp_hizli(rng.standard_normal(len(t)), 700, 0.6) * np.exp(-((t - 0.45) / 0.18) ** 2))
    t = t_(0.7)
    gc = np.zeros(len(t))
    for i, tt in enumerate((0.0, 0.18, 0.31)):
        koy(gc, tt, np.sin(2 * np.pi * (420 - 60 * i) * t_(0.16) + 3 * np.sin(2 * np.pi * 37 * t_(0.16))) * np.exp(-t_(0.16) * 14), 0.6)
    yaz("b12p3s_gicirti", gc + 0.2 * gum(70, 0.7, 8))
    # boşa basılan çağırma düğmesi (plastik tık, ses/ışık yok)
    t = t_(0.12)
    yaz("b12p3s_tus_bos", bp_hizli(rng.standard_normal(len(t)), 1800, 1.2) * np.exp(-t * 120))
    # kısa acı nefesi (serum hattı kolu çeker)
    t = t_(0.6)
    yaz("b12p3s_ah", bp_hizli(rng.standard_normal(len(t)), 1300, 0.8) * np.exp(-((t - 0.08) / 0.06) ** 2) + 0.35 * bp_hizli(rng.standard_normal(len(t)), 800, 0.7) * np.exp(-((t - 0.3) / 0.12) ** 2))
    # serum hattının gerilmesi (plastik gıcırtı) + direğin tıkırtısı
    t = t_(0.5)
    ht = 0.3 * np.sin(2 * np.pi * (900 + 400 * t) * t) * np.exp(-((t - 0.1) / 0.08) ** 2)
    koy(ht, 0.12, np.sin(2 * np.pi * 2600 * t_(0.05)) * np.exp(-t_(0.05) * 70), 0.4)
    yaz("b12p3s_hat", ht)
    # toynak sürtmesi (vinilde kayma)
    t = t_(0.5)
    yaz("b12p3s_surt", bp_hizli(rng.standard_normal(len(t)), 2400, 0.6) * np.sin(np.pi * t / 0.5) ** 0.7 * (1 + 0.6 * np.sin(2 * np.pi * 40 * t)) + 0.4 * gum(90, 0.5, 9))
    # hayvansı burun soluması (iki kısa, sert)
    t = t_(1.0)
    br = np.zeros(len(t))
    for tt, g in ((0.0, 1.0), (0.32, 0.7)):
        d = t_(0.3)
        koy(br, tt, (bp_hizli(rng.standard_normal(len(d)), 700, 0.6) + 0.5 * bp_hizli(rng.standard_normal(len(d)), 180, 0.8)) * np.exp(-((d - 0.06) / 0.05) ** 2), g)
    yaz("b12p3s_burun", lp_hizli(br, 2200))
    # tek halka tıkı (rayda)
    t = t_(0.25)
    yaz("b12p3s_halka_tik", (np.sin(2 * np.pi * 3300 * t) + 0.5 * np.sin(2 * np.pi * 5100 * t)) * np.exp(-t * 35) + 0.2 * bp_hizli(rng.standard_normal(len(t)), 3000, 1) * np.exp(-t * 60))
    # titrek nefes verişi (sahte rahatlama)
    t = t_(1.1)
    yaz("b12p3s_titrek_nefes", bp_hizli(rng.standard_normal(len(t)), 800, 0.7) * np.sin(np.pi * t / 1.1) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 9 * t))))
    # Ece'nin çığlığı: rüyada yankılı ve boğuk (ilk 0.55 sn), uyanışta kuru oda sesi (devamı)
    kes = B.T_UY - B.T_K4 - 0.02
    ff("b12p3s_ciglik_ruya", ["-i", f"{K}/public/voice/724-12-p3-ciglik/A_02.mp3"], f"atrim=0:{kes + 0.05:.3f},lowpass=f=2400,aecho=0.8:0.8:90|180|300:0.5|0.35|0.2,volume=1.4,alimiter=limit=0.95")
    ff("b12p3s_ciglik_kuru", ["-i", f"{K}/public/voice/724-12-p3-ciglik/A_02.mp3"], f"atrim=start={kes:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=2.9:d=0.5,atrim=0:3.4")
    # sarı alarm "dıt-dıt-dıt"
    t = t_(2.65)
    al = np.zeros(len(t))
    for k in range(int(2.65 / 0.9) + 1):
        for j in range(3):
            koy(al, k * 0.9 + j * 0.16, bip(0.1, 990), 0.8)
    yaz("b12p3s_alarm", al)
    # koridordan yaklaşan lastik tabanlı adımlar
    t = t_(1.6)
    ad = np.zeros(len(t))
    for i in range(5):
        koy(ad, 0.05 + i * 0.3, lp_hizli(rng.standard_normal(int(0.09 * SR)), 700) * np.exp(-t_(0.09) * 35), 0.4 + 0.15 * i)
    yaz("b12p3s_hemsire_adim", ad)
    print("tamam")
