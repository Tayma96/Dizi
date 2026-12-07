"""7/24 B15 (724-16) aşama 1: ücretsiz, kodla sentezlenen efektler (özgün; telif yok). Çıktı: public/ses/efekt/b16_*.mp3
- b16_zil: özgün zil melodisi (marimba benzeri), halıda yatan telefonun küçük hoparlöründen (bant + hafif boğukluk)
- b16_titresim: titreşim motoru halıda (boğuk vızıltı darbeleri)
- b16_kaydir_tik / b16_hop_tik: dokunmatik ekran tıkları (kısa, yumuşak)
- b16_tus1: tuş sesi (DTMF "1" = 697 + 1209 Hz; standart sinyal tonu)
- b16_kum: telefonun kuma dönüşmesi: ince tanecik dökülmesi (granüler gürültü), halıya düşüş
"""
import os
import subprocess
import numpy as np

SR = 44100
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f"{K}/public/ses/efekt"
rng = np.random.default_rng(1615)


def biquad(x, b, a):
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(x):
        o = b[0] * v + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2
        x2, x1, y2, y1 = x1, v, y1, o
        y[i] = o
    return y


def bp(x, f0, q):
    w = 2 * np.pi * f0 / SR
    al = np.sin(w) / (2 * q)
    b = np.array([al, 0, -al]); a = np.array([1 + al, -2 * np.cos(w), 1 - al])
    return biquad(x, b / a[0], a / a[0])


def lp(x, f0, q=0.707):
    w = 2 * np.pi * f0 / SR
    al = np.sin(w) / (2 * q); c = np.cos(w)
    b = np.array([(1 - c) / 2, 1 - c, (1 - c) / 2]); a = np.array([1 + al, -2 * c, 1 - al])
    return biquad(x, b / a[0], a / a[0])


def hp(x, f0, q=0.707):
    w = 2 * np.pi * f0 / SR
    al = np.sin(w) / (2 * q); c = np.cos(w)
    b = np.array([(1 + c) / 2, -(1 + c), (1 + c) / 2]); a = np.array([1 + al, -2 * c, 1 - al])
    return biquad(x, b / a[0], a / a[0])


def yaz(ad, x, peak=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    w = f"/tmp/{ad}.wav"
    import wave
    with wave.open(w, "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-b:a", "160k", f"{OUT}/{ad}.mp3"], check=True)
    os.remove(w)
    print(ad, round(len(x) / SR, 2), "sn")


def nota(f, d, gain=1.0):
    t = np.arange(int(d * SR)) / SR
    env = np.exp(-t * 7.5) * (1 - np.exp(-t * 900))
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 18) + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)
    return s * env * gain


def zil():
    # özgün motif (C majör pentatonik, 2 ölçü): G5 E5 A5 G5 | C6 A5 G5 -  ; 1,6 sn'de bir tekrar
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    motif = [(79, 0.0), (76, 0.16), (81, 0.32), (79, 0.48), (84, 0.72), (81, 0.88), (79, 1.04)]
    L = 5.0
    x = np.zeros(int(L * SR))
    for r in range(3):
        for m, tt in motif:
            i = int((r * 1.6 + tt) * SR)
            n = nota(hz(m), 0.6, 0.9 if m != 84 else 1.0)
            j = min(len(x), i + len(n)); x[i:j] += n[: j - i]
    # telefon hoparlörü halıya dönük değil, yukarı bakıyor: bant 500-6000, küçük hoparlör tınısı + hafif halı yutması
    x = hp(x, 520, 0.8); x = lp(x, 6200, 0.7); x = x + 0.4 * bp(x, 1900, 1.2)
    x = np.tanh(x * 1.8)
    # oda (backrooms): kısa yankı
    y = x.copy()
    for d, g in ((0.031, 0.28), (0.057, 0.2), (0.093, 0.14), (0.141, 0.09)):
        k = int(d * SR); y[k:] += g * x[:-k]
    yaz("b16_zil", y, 0.75)


def titresim():
    L = 4.2
    t = np.arange(int(L * SR)) / SR
    motor = np.sin(2 * np.pi * 148 * t) + 0.5 * np.sin(2 * np.pi * 296 * t + 0.3) + 0.25 * rng.standard_normal(len(t))
    # desen: 0,45 sn açık / 0,35 sn kapalı (zil ile yarı uyumlu)
    ac = ((t % 0.8) < 0.45).astype(float)
    ac = np.convolve(ac, np.ones(400) / 400, mode="same")
    x = lp(motor * ac, 900) + 0.6 * bp(rng.standard_normal(len(t)) * ac, 2600, 2.5) * 0.15   # halı tüylerinin hışırtısı
    yaz("b16_titresim", x, 0.7)


def tik(ad, f0=3200, d=0.05, govde=180):
    t = np.arange(int(0.12 * SR)) / SR
    x = rng.standard_normal(len(t)) * np.exp(-t / (d / 6))
    x = bp(x, f0, 2.0) + 0.6 * np.sin(2 * np.pi * govde * t) * np.exp(-t * 60)
    yaz(ad, x, 0.6)


def tus1():
    d = 0.16
    t = np.arange(int(d * SR)) / SR
    env = np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.01)
    x = (np.sin(2 * np.pi * 697 * t) + np.sin(2 * np.pi * 1209 * t)) * env
    x = hp(x, 450); x = lp(x, 5000)
    yaz("b16_tus1", np.concatenate([x, np.zeros(int(0.05 * SR))]), 0.55)


def kum():
    # 2,8 sn: başta ince tıkırtılı ufalanma, ortada akış (yoğun tanecik), sonda halıya seyrelen düşüş
    L = 3.0
    n = int(L * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    yog = np.interp(t, [0, 0.3, 0.9, 2.0, 2.6, 3.0], [40, 300, 1400, 1400, 200, 0])   # tane/sn
    p = yog / SR
    olay = rng.random(n) < p
    for i in np.nonzero(olay)[0]:
        m = int(SR * (0.002 + rng.random() * 0.004))
        g = rng.standard_normal(m) * np.exp(-np.arange(m) / (m / 4)) * (0.3 + rng.random())
        j = min(n, i + m); x[i:j] += g[: j - i]
    x = hp(x, 1800); x = lp(x, 11000)
    # halıya düşen kütlenin boğuk sürtünmesi
    alt = lp(rng.standard_normal(n), 600) * np.interp(t, [0, 0.8, 1.2, 2.4, 3.0], [0, 0, 0.5, 0.5, 0])
    yaz("b16_kum", x + alt * 0.8, 0.7)


if __name__ == "__main__":
    zil(); titresim(); tik("b16_kaydir_tik", 2600, 0.04, 150); tik("b16_hop_tik", 3600, 0.03, 220); tus1(); kum()
