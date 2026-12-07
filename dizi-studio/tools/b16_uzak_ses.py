"""B15 (724-16): koridorun uzağından gelen ses (kullanıcı kaydı).

Kayıtta önce uzaktan konuşan biri (kısık), sonda mikrofonun dibinde bağıran biri (yüksek) var.
Kullanıcı: "başları yakın olsun, sonları uzak olsun; güzel oranla."
-> baş bölüm öne çekilir (+kazanç, hafif sıkıştırma), son bağırışlar geri itilir (-kazanç),
   sonra hepsi aynı "uzaklık" işleminden geçer; son bölüm daha da uzak (daha ıslak, daha boğuk).

Uzaklık = hava sönümü (alçak geçiren) + az doğrudan ses + backrooms yankısı (sentetik dürtü yanıtı:
erken yansımalar duvar aralıklarından, kuyruk halı/akustik tavan yüzünden kısa ama uzun koridorda seyrek).
Kullanım: /opt/tts/venv/bin/python tools/b16_uzak_ses.py giris.wav cikis.wav [--bas 0,5.3] [--son 7.5,10]
"""
import argparse
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000


def bant(x, lo=None, hi=None, sr=SR):
    if lo:
        x = sosfilt(butter(2, lo, "hp", fs=sr, output="sos"), x)
    if hi:
        x = sosfilt(butter(2, hi, "lp", fs=sr, output="sos"), x)
    return x


def yumusak_sikistir(x, esik_db=-26.0, oran=3.0, sr=SR):
    """basit tepe izleyen sıkıştırıcı (5 ms atak, 120 ms bırakma)"""
    a, r = np.exp(-1 / (0.005 * sr)), np.exp(-1 / (0.12 * sr))
    env, g = 0.0, np.ones_like(x)
    for i, v in enumerate(np.abs(x)):
        env = a * env + (1 - a) * v if v > env else r * env + (1 - r) * v
        db = 20 * np.log10(env + 1e-9)
        if db > esik_db:
            g[i] = 10 ** ((esik_db + (db - esik_db) / oran - db) / 20)
    return x * g


def dürtü(rt60=1.1, sure=2.2, sr=SR, tohum=7):
    """backrooms yankısı: seyrek erken yansımalar (2-9 m duvarlar) + üstel sönen yoğun kuyruk; yüksekler hızlı söner"""
    rng = np.random.default_rng(tohum)
    n = int(sure * sr)
    h = np.zeros(n)
    for d in [2.4, 3.6, 4.8, 6.1, 7.4, 9.0, 11.5, 14.0]:
        i = int(d * 2 / 343 * sr)
        h[i] += (0.5 + 0.5 * rng.random()) * (1.6 / d)
    t = np.arange(n) / sr
    kuyruk = rng.standard_normal(n) * np.exp(-6.91 * t / rt60)
    kuyruk[: int(0.012 * sr)] = 0
    kuyruk = bant(kuyruk, hi=2600)
    h += kuyruk * 0.09
    return h / np.max(np.abs(h))


def uzaklastir(x, islak, hava_hz, dogrudan, rt60=1.1):
    # bölgeler arası seviye farkı korunsun diye ortak ölçek: dürtü enerjisi 1'e (kendi tepesine normalize ETME)
    kuru = bant(x, lo=180, hi=hava_hz)
    h = dürtü(rt60=rt60)
    yan = fftconvolve(kuru, h / np.sqrt(np.sum(h**2)), mode="full")[: len(x) + int(1.5 * SR)]
    k = np.pad(kuru, (0, len(yan) - len(kuru)))
    return dogrudan * k + islak * yan


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("giris")
    ap.add_argument("cikis")
    ap.add_argument("--bas", default="0,5.3", help="öne çekilecek bölüm (sn)")
    ap.add_argument("--son", default="7.5,10", help="geri itilecek bölüm (sn)")
    ap.add_argument("--bas_db", type=float, default=4.0)
    ap.add_argument("--son_db", type=float, default=-10.0)
    ap.add_argument("--son_fark", type=float, default=-5.0, help="işlenmiş son bölüm, işlenmiş konuşmadan kaç dB aşağıda")
    ap.add_argument("--bas_islak", type=float, default=0.15)
    ap.add_argument("--bas_hava", type=float, default=6500)
    a = ap.parse_args()
    x, sr = sf.read(a.giris)
    if x.ndim > 1:
        x = x.mean(axis=1)
    assert sr == SR, f"örnekleme {sr}, 48000 bekleniyor"
    b0, b1 = [float(v) for v in a.bas.split(",")]
    s0, s1 = [float(v) for v in a.son.split(",")]
    # bölgesel kazanç zarfı (yumuşak geçişli)
    t = np.arange(len(x)) / SR
    def pencere(t0, t1, kenar=0.15):
        return np.clip(np.minimum((t - t0) / kenar + 1, (t1 - t) / kenar + 1), 0, 1)
    wb, ws = pencere(b0, b1), pencere(s0, s1)
    kaz_db = a.bas_db * wb + a.son_db * ws
    x = x * 10 ** (kaz_db / 20)
    x = yumusak_sikistir(x, esik_db=-20.0, oran=2.0)
    # baş: uzak; son: daha uzak (daha ıslak, daha boğuk)
    # konuşma anlaşılır kalmalı (kullanıcı: "ilk 5-6 sn hiç anlaşılmıyor"): baş bölüm çoğunlukla doğrudan, az yankı, geniş bant;
    # uzaklık hissini son bölümün bağırışları ve hafif yankı kuyruğu taşır
    uz_bas = uzaklastir(x * (1 - ws), islak=a.bas_islak, hava_hz=a.bas_hava, dogrudan=1.0, rt60=0.55)
    uz_son = uzaklastir(x * ws, islak=0.7, hava_hz=3000, dogrudan=0.45)
    # oran: son bölüm (yakın mikrofondaki bağırış) işlenmiş konuşmanın son_fark dB altına oturur
    def sev(y, t0, t1):
        s_ = y[int(t0 * SR):int(t1 * SR)]
        return 20 * np.log10(np.sqrt(np.mean(s_**2)) + 1e-9)
    hedef = sev(uz_bas, b0 + 0.5, b1 - 0.5) + a.son_fark
    uz_son *= 10 ** ((hedef - sev(uz_son, s0, s1)) / 20)
    y = uz_bas + uz_son
    # baş/son yumuşak (tık olmasın)
    f = int(0.03 * SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    # -20 LUFS civarı (kaba: RMS), tepe -3 dBFS
    rms = np.sqrt(np.mean(y[y != 0] ** 2))
    y *= 10 ** (-18.5 / 20) / (rms + 1e-9)
    tepe = np.max(np.abs(y))
    if tepe > 0.7:
        y *= 0.7 / tepe
    sf.write(a.cikis, y.astype(np.float32), SR)
    print(f"tamam {a.cikis} {len(y) / SR:.2f} sn")


if __name__ == "__main__":
    main()
