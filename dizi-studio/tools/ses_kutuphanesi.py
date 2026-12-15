#!/usr/bin/env python3
"""Telifsiz ses kütüphanesi üretici (tamamen kodla sentez).
Çıktı: public/ses/{ortam,efekt,muzik}/*.mp3 + public/ses/katalog.json
Kullanım: /opt/tts/venv/bin/python tools/ses_kutuphanesi.py [isim ...]
"""
import json
import os
import subprocess
import sys

import numpy as np
import scipy.signal as sg
import soundfile as sf

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "ses")
rng = np.random.default_rng(7)
CATALOG = {}


def t_(d):
    return np.arange(int(SR * d)) / SR


def noise(d, color="white"):
    n = rng.standard_normal(int(SR * d))
    if color == "pink":
        b, a = [0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400]
        n = sg.lfilter(b, a, n) * 4
    elif color == "brown":
        n = np.cumsum(n)
        n = sg.lfilter([1, -1], [1, -0.995], n) / 30
    return n


def bp(x, lo, hi, order=2):
    sos = sg.butter(order, [lo / (SR / 2), hi / (SR / 2)], "bandpass", output="sos")
    return sg.sosfilt(sos, x)


def lp(x, f, order=2):
    return sg.sosfilt(sg.butter(order, f / (SR / 2), "lowpass", output="sos"), x)


def hp(x, f, order=2):
    return sg.sosfilt(sg.butter(order, f / (SR / 2), "highpass", output="sos"), x)


def env(n, a=0.01, r=0.2, total=None):
    total = total or n / SR
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(r, 1e-4))
    return e


def reverb(x, seconds=2.0, mix=0.3, damp=4000):
    n = int(SR * seconds)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / seconds))
    ir = lp(ir, damp)
    ir /= np.sqrt(np.sum(ir**2))
    wet = sg.fftconvolve(x, ir)[: len(x)]
    return (1 - mix) * x + mix * wet * 0.9


def fade(x, fi=0.05, fo=0.3):
    n = len(x)
    a, b = int(fi * SR), int(fo * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def loopable(x, xf=1.5):
    """Crossfade tail into head so the file loops seamlessly."""
    n = int(xf * SR)
    head, tail = x[:n].copy(), x[-n:].copy()
    w = np.linspace(0, 1, n)
    x = x[:-n].copy()
    x[:n] = head * w + tail * (1 - w)
    return x


def norm(x, peak=0.89):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def save(cat, name, x, desc, loop=False, stereo_width=0.0):
    if "gerçek kayıt" in CATALOG.get(f"{cat}/{name}", {}).get("desc", ""):
        print("= atlandı (gerçek kayıt var):", cat, name)
        return
    os.makedirs(os.path.join(OUT, cat), exist_ok=True)
    x = norm(np.nan_to_num(x))
    if stereo_width:
        d = int(0.012 * SR)
        r = np.concatenate([np.zeros(d), x[:-d]])
        st = np.stack([x, x * (1 - stereo_width) + r * stereo_width], 1)
    else:
        st = np.stack([x, x], 1)
    wav = os.path.join(OUT, cat, name + ".wav")
    mp3 = os.path.join(OUT, cat, name + ".mp3")
    sf.write(wav, st.astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-q:a", "3", mp3], check=True)
    os.remove(wav)
    CATALOG[f"{cat}/{name}"] = {"file": f"ses/{cat}/{name}.mp3", "category": cat, "duration": round(len(x) / SR, 2), "loop": loop, "desc": desc}
    print("+", cat, name, round(len(x) / SR, 1), "s")


# ---------------------------------------------------------------- instruments
def piano_note(freq, d=3.0, vel=0.8, bright=1.0):
    t = t_(d)
    x = np.zeros_like(t)
    for k in range(1, 9):
        f = freq * k * (1 + 0.0004 * k * k)
        if f > SR / 2.2:
            break
        amp = vel * (0.7 ** (k - 1)) * (1 if k == 1 else bright)
        x += amp * np.sin(2 * np.pi * f * t) * np.exp(-t * (1.2 + k * 0.7))
    x *= np.minimum(1, t / 0.004)
    return x


def pad_note(freq, d, detune=0.004):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * freq * (1 + dd) * t + rng.random() * 6) for dd in (-detune, 0, detune))
    x += 0.4 * sum(np.sin(2 * np.pi * freq * 2 * (1 + dd) * t) for dd in (-detune, detune))
    x = lp(x, 1800)
    a = min(1.5, d / 3)
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / a)
    return x * e * 0.25


def bell(freq, d=4.0):
    t = t_(d)
    ratios = [1, 2.0, 2.76, 5.4, 8.93]
    return sum((0.6 ** i) * np.sin(2 * np.pi * freq * r * t) * np.exp(-t * (1.5 + i)) for i, r in enumerate(ratios))


def mix(*xs):
    n = max(len(x) for x in xs)
    out = np.zeros(n)
    for x in xs:
        out[: len(x)] += x
    return out


def place(buf, x, at):
    i = int(at * SR)
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


CHORDS = {  # midi notes
    "Am": [57, 60, 64], "F": [53, 57, 60], "C": [48, 52, 55], "G": [55, 59, 62], "Dm": [50, 53, 57], "E": [52, 56, 59],
    "Em": [52, 55, 59], "D": [50, 54, 57], "Bb": [46, 50, 53], "Fmaj7": [53, 57, 60, 64], "Cmaj7": [48, 52, 55, 59],
}


# ---------------------------------------------------------------- music
def m_huzunlu_piyano():
    bpm = 66
    beat = 60 / bpm
    prog = ["Am", "F", "C", "G"] * 4
    d = len(prog) * 4 * beat + 4
    buf = np.zeros(int(d * SR))
    for i, ch in enumerate(prog):
        t0 = i * 4 * beat
        notes = CHORDS[ch]
        place(buf, piano_note(midi(notes[0] - 12), 4 * beat + 1, 0.6), t0)
        arp = [notes[0], notes[1], notes[2], notes[1] + 12 if len(notes) > 1 else notes[0] + 12]
        for j in range(8):
            n = arp[j % 4] + 12
            place(buf, piano_note(midi(n), 2.5, 0.32 + 0.08 * (j == 0)), t0 + j * beat / 2)
        if i % 2 == 1:
            mel = notes[2] + 24 if i % 4 == 1 else notes[1] + 24
            place(buf, piano_note(midi(mel), 3.5, 0.45, 0.8), t0 + 2 * beat)
    buf = reverb(buf, 2.8, 0.35)
    save("muzik", "huzunlu_piyano", loopable(buf, 3), "Hüzünlü piyano (La minör, 66 bpm). Ayrılık, kayıp, iç ses.", loop=True, stereo_width=0.6)


def m_gerilim():
    d = 64
    t = t_(d)
    drone = 0.35 * np.sin(2 * np.pi * 55 * t) + 0.2 * np.sin(2 * np.pi * 58.27 * t)  # A + Bb (minor 2nd)
    drone = lp(drone + 0.2 * noise(d, "brown"), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t))
    buf = drone.copy()
    beat = 60 / 90
    for i in range(int(d / beat)):
        if i % 4 in (0, 3) or (i // 16) % 2 == 1:
            k = piano_note(midi(33), 0.6, 0.9, 0.3) * 0.8
            place(buf, k, i * beat)
    hi = 0.05 * np.sin(2 * np.pi * 1244.5 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t)) ** 3
    buf += hi
    buf = reverb(buf, 2.2, 0.3)
    save("muzik", "gerilim", loopable(buf, 3), "Gerilim yatağı: düşük drone + nabız gibi bas + tiz disonans. Sırlar, tehdit.", loop=True, stereo_width=0.5)


def m_gizem():
    bpm = 72
    beat = 60 / bpm
    mel = [69, 72, 76, 75, 72, 69, 68, 71, 74, 72, 71, 68, 69, 72, 76, 81, 80, 76, 74, 71]
    d = len(mel) * beat * 2 + 6
    buf = np.zeros(int(d * SR))
    for r in range(2):
        for i, n in enumerate(mel):
            place(buf, bell(midi(n + 12), 3) * 0.35, (r * len(mel) + i) * beat)
    for i in range(int(d / (beat * 8))):
        place(buf, pad_note(midi(45 if i % 2 == 0 else 44), beat * 8 + 2), i * beat * 8)
    buf = reverb(buf, 3.5, 0.45, 6000)
    save("muzik", "gizem", loopable(buf, 3), "Gizem: müzik kutusu/çelesta melodisi + karanlık pad. Geçmiş, sır, flashback.", loop=True, stereo_width=0.7)


def m_umut():
    bpm = 76
    beat = 60 / bpm
    prog = ["C", "G", "Am", "F"] * 4
    d = len(prog) * 4 * beat + 4
    buf = np.zeros(int(d * SR))
    for i, ch in enumerate(prog):
        t0 = i * 4 * beat
        for n in CHORDS[ch]:
            place(buf, pad_note(midi(n), 4 * beat + 1.5), t0)
        place(buf, piano_note(midi(CHORDS[ch][0] - 12), 4 * beat, 0.5), t0)
        for j, n in enumerate([CHORDS[ch][2] + 12, CHORDS[ch][1] + 24, CHORDS[ch][2] + 24]):
            place(buf, piano_note(midi(n), 2, 0.3), t0 + (j + 1) * beat)
    buf = reverb(buf, 2.5, 0.35)
    save("muzik", "umut", loopable(buf, 3), "Umut / sıcaklık: majör akorlar, yumuşak pad ve piyano. Barışma, kavuşma.", loop=True, stereo_width=0.6)


def m_romantik():
    bpm = 60
    beat = 60 / bpm
    prog = ["Fmaj7", "Cmaj7", "Fmaj7", "Cmaj7", "Dm", "G", "Em", "Am"] * 2
    d = len(prog) * 4 * beat + 4
    buf = np.zeros(int(d * SR))
    for i, ch in enumerate(prog):
        t0 = i * 4 * beat
        notes = CHORDS[ch]
        place(buf, piano_note(midi(notes[0] - 12), 5, 0.45), t0)
        for j, n in enumerate(notes):
            place(buf, piano_note(midi(n + 12), 4, 0.25), t0 + j * 0.12)
        place(buf, piano_note(midi(notes[-1] + 24), 3, 0.35), t0 + 2 * beat)
    buf = reverb(buf, 3, 0.4)
    save("muzik", "romantik", loopable(buf, 3), "Romantik: yavaş maj7 piyano. Bakışmalar, itiraf.", loop=True, stereo_width=0.6)


def m_aksiyon():
    bpm = 120
    beat = 60 / bpm
    d = 48
    buf = np.zeros(int(d * SR))
    for i in range(int(d / beat * 2)):
        tt = i * beat / 2
        if i % 4 == 0 or i % 8 == 6:
            k = np.sin(2 * np.pi * 60 * t_(0.5) * np.exp(-t_(0.5) * 8)) * np.exp(-t_(0.5) * 9)
            place(buf, k * 1.0, tt)
        if i % 4 == 2:
            s = hp(noise(0.25), 1500) * np.exp(-t_(0.25) * 22) * 0.4
            place(buf, s, tt)
        place(buf, hp(noise(0.05), 6000) * np.exp(-t_(0.05) * 80) * 0.15, tt)
    for i in range(int(d / (beat * 16))):
        for n in (45, 48, 52):
            place(buf, pad_note(midi(n), beat * 16 + 1) * 0.6, i * beat * 16)
    ost = [57, 57, 60, 57, 62, 57, 60, 59]
    for i in range(int(d / (beat / 2))):
        place(buf, piano_note(midi(ost[i % 8] - 12), 0.4, 0.35, 0.5), i * beat / 2)
    buf = reverb(buf, 1.2, 0.18)
    save("muzik", "aksiyon", loopable(buf, 2), "Aksiyon/kovalamaca: 120 bpm davul + ostinato. Kaçış, yüzleşme, zaman baskısı.", loop=True, stereo_width=0.4)


def m_hafif():
    bpm = 104
    beat = 60 / bpm
    mel = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 83, 79, 77, 74]
    prog = ["C", "F", "G", "C"]
    d = 4 * len(prog) * 4 * beat
    buf = np.zeros(int(d * SR))
    for r in range(4):
        for i, ch in enumerate(prog):
            t0 = (r * 4 + i) * 4 * beat
            for j in range(4):
                n = CHORDS[ch][0] - 12 if j % 2 == 0 else CHORDS[ch][2] - 12
                x = piano_note(midi(n), 0.3, 0.6, 0.4) * np.exp(-t_(0.3) * 10)
                place(buf, x, t0 + j * beat)
        for i, n in enumerate(mel):
            place(buf, piano_note(midi(n), 0.5, 0.35, 0.6) * np.exp(-t_(0.5) * 6), r * 16 * beat + i * beat)
    buf = reverb(buf, 1.0, 0.15)
    save("muzik", "hafif_komik", loopable(buf, 1), "Hafif/komik: pizzicato hissi, 104 bpm. Çocuklar, günlük hayat, mizah.", loop=True)


def m_jenerik():
    beat = 60 / 70
    motif = [69, 72, 71, 69, 76, 74, 72, 71, 69]
    durs = [1, 1, 1, 1, 2, 1, 1, 1, 3]
    d = sum(durs) * beat + 5
    buf = np.zeros(int(d * SR))
    t0 = 0.0
    for n, du in zip(motif, durs):
        place(buf, piano_note(midi(n), du * beat + 2, 0.6, 0.9), t0)
        place(buf, piano_note(midi(n - 12), du * beat + 2, 0.25), t0)
        t0 += du * beat
    for n in (45, 52, 57):
        place(buf, pad_note(midi(n), d), 0)
    place(buf, np.sin(2 * np.pi * 45 * t_(4)) * np.exp(-t_(4) * 1.2) * 0.9, t0 - 3 * beat)
    buf = fade(reverb(buf, 3.5, 0.4), 0.01, 1.5)
    save("muzik", "jenerik_tema", buf, "Dizinin ana teması (leitmotif). Açılış/kapanış jeneriği, 9 notalık motif.")


def m_cliffhanger():
    d = 7
    t = t_(d)
    rise = np.sin(2 * np.pi * (110 + 400 * (t / 5) ** 2) * t) * np.minimum(1, t / 5) * (t < 5)
    nz = hp(noise(d), 800) * np.minimum(1, t / 5) ** 2 * (t < 5) * 0.4
    buf = (rise * 0.4 + nz)
    hit = (np.sin(2 * np.pi * 50 * t) * np.exp(-(t - 5) * 1.5) + lp(noise(d, "brown"), 200) * np.exp(-(t - 5) * 3)) * (t >= 5)
    buf = reverb(buf + hit, 2.5, 0.35)
    save("muzik", "cliffhanger", fade(buf, 0.01, 0.5), "Bölüm sonu: 5 sn yükselen gerilim + darbe. Sır açığa çıkmadan kesme.")


# ---------------------------------------------------------------- ambiences (loops)
def a_all():
    d = 62
    t = t_(d)
    rain = hp(noise(d, "pink"), 400) * 0.6 + bp(noise(d), 3000, 9000) * 0.15 * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 11 * t)))
    save("ortam", "yagmur", loopable(lp(rain, 7000)), "Yağmur (pencere arkası). Gece sahneleri.", loop=True, stereo_width=0.8)

    hum = lp(noise(d, "brown"), 180) * 1.5 + bp(noise(d, "pink"), 200, 1200) * 0.3
    for i in range(10):
        at = rng.uniform(2, d - 6)
        car = bp(noise(4, "pink"), 150, 1500) * np.hanning(int(4 * SR)) * rng.uniform(0.4, 1)
        place(hum, car, at)
    for i in range(3):
        at = rng.uniform(5, d - 3)
        place(hum, (np.sign(np.sin(2 * np.pi * 420 * t_(0.4))) * 0.08 * np.hanning(int(0.4 * SR))), at)
    save("ortam", "sehir", loopable(hum), "Şehir uğultusu: uzaktan trafik, korna. Sokak, ofis penceresi.", loop=True, stereo_width=0.7)

    murmur = np.zeros(int(d * SR))
    for v in range(14):
        f0 = rng.uniform(110, 240)
        syll = (np.clip(np.sin(2 * np.pi * rng.uniform(3, 5) * t + rng.random() * 6), 0, 1) ** 2) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(0.05, 0.2) * t + rng.random() * 6) > 0.3)
        voice = bp(noise(d, "pink"), f0 * 2, f0 * 9) * syll
        murmur += voice * rng.uniform(0.3, 1)
    for i in range(12):
        place(murmur, bell(rng.uniform(2200, 3500), 0.6) * 0.15, rng.uniform(1, d - 2))
    save("ortam", "kafe_kalabalik", loopable(reverb(murmur, 1.2, 0.3)), "Kafe/restoran: kalabalık uğultusu + fincan şıngırtısı.", loop=True, stereo_width=0.8)

    room = lp(noise(d, "brown"), 120) * 0.6 + bp(noise(d, "pink"), 300, 900) * 0.05
    save("ortam", "oda_tonu", loopable(room), "Sessiz oda tonu. Diyalog altına 'boşluk' hissi.", loop=True)

    beep = np.zeros(int(d * SR))
    for i in range(int(d / 1.0)):
        place(beep, np.sin(2 * np.pi * 980 * t_(0.12)) * np.hanning(int(0.12 * SR)) * 0.25, i * 1.0)
    hosp = room * 0.8 + beep + bp(noise(d, "pink"), 100, 400) * 0.1
    save("ortam", "hastane", loopable(hosp), "Hastane odası: monitör bip + havalandırma.", loop=True)

    wind = bp(noise(d, "pink"), 200, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.08 * t) ** 2) + bp(noise(d), 1500, 3000) * 0.05 * (np.sin(2 * np.pi * 0.13 * t) > 0.6)
    save("ortam", "ruzgar", loopable(wind), "Rüzgâr: mezarlık, gece dışarı, yalnızlık.", loop=True, stereo_width=0.8)

    birds = 0.15 * lp(noise(d, "pink"), 800)
    for i in range(60):
        at = rng.uniform(0, d - 1)
        dd = rng.uniform(0.06, 0.18)
        tt = t_(dd)
        f = rng.uniform(2500, 4500)
        ch = np.sin(2 * np.pi * (f + 900 * np.sin(2 * np.pi * rng.uniform(15, 40) * tt)) * tt) * np.hanning(len(tt))
        for k in range(rng.integers(1, 4)):
            place(birds, ch * rng.uniform(0.2, 0.6), at + k * dd * 1.3)
    save("ortam", "kus_sesleri", loopable(birds), "Kuş cıvıltısı: park, sabah, gündüz dış mekân.", loop=True, stereo_width=0.8)

    cr = np.zeros(int(d * SR))
    for c in range(4):
        f = rng.uniform(4000, 5200)
        pulse = (np.sin(2 * np.pi * rng.uniform(2.5, 4) * t + rng.random() * 6) > 0.4) * (np.sin(2 * np.pi * 30 * t) > 0)
        cr += np.sin(2 * np.pi * f * t) * pulse * rng.uniform(0.1, 0.3)
    cr += lp(noise(d, "brown"), 150) * 0.4
    save("ortam", "gece_cekirge", loopable(cr), "Gece cırcır böceği: yaz gecesi, bahçe, köy.", loop=True, stereo_width=0.6)

    tick = np.zeros(int(d * SR))
    for i in range(int(d)):
        place(tick, hp(noise(0.02), 2000) * np.exp(-t_(0.02) * 300) * (0.5 if i % 2 else 0.35), i + 0.0)
    save("ortam", "saat_tiklama", loopable(tick + room * 0.3), "Duvar saati tik-tak: bekleyiş, gerilim, sessiz ev.", loop=True)


# ---------------------------------------------------------------- foley / sfx
def e_all():
    def thump(f=80, d=0.35, dec=14):
        tt = t_(d)
        return (np.sin(2 * np.pi * f * tt * np.exp(-tt * 3)) * np.exp(-tt * dec) + lp(noise(d), 600) * np.exp(-tt * 30) * 0.6)

    knock = np.zeros(int(1.6 * SR))
    for i, at in enumerate([0.0, 0.28, 0.56]):
        place(knock, mix(thump(140, 0.3, 25), bp(noise(0.3), 800, 2500) * np.exp(-t_(0.3) * 60) * 0.5), at)
    save("efekt", "kapi_vurma", reverb(knock, 0.6, 0.2), "Kapıya 3 kez vurma.")

    hard = np.zeros(int(1.6 * SR))
    for i, at in enumerate([0.0, 0.2, 0.4, 0.6, 0.8]):
        place(hard, thump(110, 0.3, 18) * 1.2, at)
    save("efekt", "kapi_yumruk", reverb(hard, 0.6, 0.2), "Kapıya sert/telaşlı yumruk.")

    tt = t_(2.4)
    dong = (np.where(tt < 0.7, 1, 0) * (0.45 * np.sin(2 * np.pi * 659 * tt) + 0.15 * np.sin(2 * np.pi * 1318 * tt)) * np.exp(-tt * 3.2)
            + np.where(tt >= 0.6, 1, 0) * (0.45 * np.sin(2 * np.pi * 523 * tt) + 0.15 * np.sin(2 * np.pi * 1046 * tt)) * np.exp(-np.maximum(0, tt - 0.6) * 2.2))
    save("efekt", "kapi_zili", reverb(dong, 1.0, 0.2), "Kapı zili (ding-dong).")

    slam = thump(70, 1.2, 6) * 1.2 + lp(noise(1.2, "brown"), 300) * np.exp(-t_(1.2) * 5)
    save("efekt", "kapi_carpma", reverb(slam, 1.5, 0.35), "Kapı çarpma / sert kapanma.")

    tt = t_(1.6)
    creak = np.sin(2 * np.pi * np.cumsum(180 + 60 * np.sin(2 * np.pi * 3 * tt) + 40 * tt) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt)) * np.minimum(1, tt * 4) * np.maximum(0, 1 - tt / 1.6)
    save("efekt", "kapi_gicirti", bp(creak, 300, 2500), "Kapı gıcırtısı (yavaş açılış).")

    steps = np.zeros(int(4 * SR))
    for i in range(8):
        place(steps, mix(thump(rng.uniform(90, 120), 0.25, 30) * 0.8, bp(noise(0.12), 1500, 5000) * np.exp(-t_(0.12) * 50) * 0.3), i * 0.5)
    save("efekt", "ayak_sesleri", reverb(steps, 0.8, 0.25), "Ayak sesleri (yürüme, 8 adım).")

    steps2 = np.zeros(int(3 * SR))
    for i in range(10):
        place(steps2, thump(110, 0.2, 35) * 0.9, i * 0.27)
    save("efekt", "kosma", reverb(steps2, 0.6, 0.2), "Koşan ayak sesleri.")

    tt = t_(2.5)
    vib = np.sin(2 * np.pi * 170 * tt) * (np.sin(2 * np.pi * 2 * tt) > 0) * 0.8
    vib = lp(vib + 0.3 * np.sign(np.sin(2 * np.pi * 85 * tt)) * (np.sin(2 * np.pi * 2 * tt) > 0), 500)
    save("efekt", "telefon_titresim", vib, "Telefon titreşimi (masa üstünde).")

    ring = np.zeros(int(4 * SR))
    for r in range(2):
        for i, n in enumerate([76, 79, 84, 79, 76, 72]):
            place(ring, bell(midi(n), 0.6) * 0.5, r * 1.8 + i * 0.15)
    save("efekt", "telefon_zil", reverb(ring, 0.6, 0.15), "Telefon zil melodisi.")

    notif = bell(midi(84), 1.2) * 0.6
    place(notif, bell(midi(91), 1.0) * 0.5, 0.12)
    save("efekt", "bildirim", notif, "Mesaj bildirimi (ding).")

    glass = np.zeros(int(2.5 * SR))
    for i in range(40):
        place(glass, bell(rng.uniform(2500, 7000), 0.4) * rng.uniform(0.05, 0.3), rng.exponential(0.25))
    place(glass, hp(noise(0.3), 2000) * np.exp(-t_(0.3) * 15), 0)
    save("efekt", "cam_kirilma", reverb(glass, 1.0, 0.25), "Cam/bardak kırılması.")

    slap = hp(noise(0.25), 800) * np.exp(-t_(0.25) * 35) + thump(200, 0.25, 40) * 0.4
    save("efekt", "tokat", reverb(slap, 0.4, 0.15), "Tokat sesi.")

    tt = t_(0.9)
    gasp = bp(noise(0.9, "pink"), 600, 3000) * np.sin(np.pi * np.minimum(1, tt / 0.5)) ** 2 * (tt < 0.5)
    save("efekt", "nefes_kesilme", gasp, "Şaşkınlıkla nefes çekme (gasp).")

    tt = t_(1.2)
    wh = bp(noise(1.2), 300, 4000) * np.sin(np.pi * tt / 1.2) ** 3
    wh = sg.sosfilt(sg.butter(2, [400 / (SR / 2), 2400 / (SR / 2)], "bandpass", output="sos"), wh)
    save("efekt", "whoosh", wh, "Geçiş whoosh'u (sahne/kamera geçişi).")

    tt = t_(4)
    riser = np.sin(2 * np.pi * np.cumsum(200 + 900 * (tt / 4) ** 2) / SR) * (tt / 4) ** 2 * 0.5 + hp(noise(4), 1500) * (tt / 4) ** 3 * 0.5
    save("efekt", "riser", fade(riser, 0.01, 0.05), "Yükselen gerilim (4 sn), darbe öncesi.")

    tt = t_(4)
    boom = np.sin(2 * np.pi * (70 - 30 * tt / 4) * tt) * np.exp(-tt * 1.4) + lp(noise(4, "brown"), 200) * np.exp(-tt * 2)
    save("efekt", "darbe", reverb(boom, 2.5, 0.35), "Dramatik darbe/sting (gerçek ortaya çıkınca).")

    tt = t_(5)
    th = lp(noise(5, "brown"), 300) * np.where(tt < 0.08, tt / 0.08, np.exp(-(tt - 0.08) * 0.9))
    save("efekt", "gok_gurultusu", th, "Gök gürültüsü.")

    hb = np.zeros(int(6 * SR))
    for i in range(7):
        place(hb, thump(52, 0.3, 26), i * 0.857)
        place(hb, thump(48, 0.3, 30) * 0.65, i * 0.857 + 0.22)
    save("efekt", "kalp_atisi", lp(hb, 160), "Kalp atışı (70 bpm). Korku/heyecan.")

    drop = mix(thump(160, 0.5, 18), bell(900, 0.4) * 0.15)
    save("efekt", "esya_dusme", reverb(drop, 0.5, 0.2), "Bir eşyanın yere düşmesi.")

    tt = t_(3)
    carpass = bp(noise(3, "pink"), 120, 1800) * np.exp(-((tt - 1.5) ** 2) * 2.5)
    save("efekt", "araba_gecis", carpass, "Yanından geçen araba.", stereo_width=0.9)

    tt = t_(1.5)
    brake = np.sin(2 * np.pi * np.cumsum(2400 - 300 * tt) / SR) * np.sin(np.pi * tt / 1.5) * 0.4 + bp(noise(1.5), 1500, 5000) * 0.2
    save("efekt", "fren", brake, "Araba freni / lastik sürtünmesi.")

    tt = t_(0.5)
    click = hp(noise(0.03), 2000) * np.exp(-t_(0.03) * 200)
    save("efekt", "tik", click, "Küçük tık (anahtar, ışık düğmesi).")

    pour = bp(noise(2.5), 800, 3500) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t_(2.5))) * np.hanning(int(2.5 * SR))
    save("efekt", "cay_dokme", pour, "Çay/su dökme (bardağa).")

    tt = t_(2.5)
    cry = np.zeros(int(2.5 * SR))
    for i in range(4):
        tt2 = t_(0.35)
        place(cry, bp(noise(0.35, "pink"), 500, 2500) * np.sin(np.pi * tt2 / 0.35) ** 2 * 0.6, i * 0.45)
    save("efekt", "hickirik", cry, "Hıçkırarak ağlama nefesleri.")


# ---------------------------------------------------------------- 7/24 B10 P2 (korku) — kendi sentezimiz
def _yukle(rel):
    """public/ altındaki bir sesi mono SR float olarak okur (türev efektler için)."""
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "public", rel), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, stdin=subprocess.DEVNULL, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)


def _perde(x, st):
    """Yarım ton kadar perde kaydırır (süre de değişir: bant hızı gibi)."""
    k = 2 ** (st / 12)
    n = int(len(x) / k)
    return np.interp(np.arange(n) * k, np.arange(len(x)), x)


def _tik(lo=1500, hi=6000, dec=0.003, d=0.03):
    tt = t_(d)
    return bp(noise(d), lo, hi) * np.exp(-tt / dec)


def _vizz(d, f=100, gate_hz=0):
    """Floresan balast vızıltısı (harmonikli 100 Hz); gate_hz>0 ise pırpır."""
    tt = t_(d)
    x = sum((0.7 ** k) * np.sin(2 * np.pi * f * (k + 1) * tt) for k in range(12))
    x += hp(noise(d), 3000) * 0.08
    if gate_hz:
        g = (rng.random(int(d * gate_hz) + 2) > 0.45).astype(float)
        x *= np.repeat(g, int(SR / gate_hz) + 1)[: len(x)]
    return x


def e_b10p2():
    R = "B10 P2 (korku)"
    # 1) boyun kemiği çıtırtısı: kamçı gibi dönen baş
    x = np.zeros(int(0.55 * SR))
    for i in range(9):
        place(x, _tik(1500, 6500, 0.0025) * rng.uniform(0.35, 1.0), 0.02 + i * 0.026 + rng.uniform(0, 0.008))
    for at in (0.05, 0.23):
        place(x, _tik(300, 1300, 0.012, 0.08) * 1.2, at)
    place(x, np.sin(2 * np.pi * 120 * t_(0.12)) * np.exp(-t_(0.12) / 0.03) * 0.8, 0.23)
    save("efekt", "b10p2_boyun_cit", fade(reverb(x, 0.3, 0.1), 0.0, 0.05), f"{R}: boyun kemiği çıtırtısı (9 kemik tıkı + 2 derin pop), kuru.")
    # 2) floresan röle: kapanış / açılış
    x = np.zeros(int(0.4 * SR))
    place(x, _vizz(0.08) * 0.3, 0)
    place(x, _tik(2000, 8000, 0.004) * 1.0, 0.08)
    place(x, np.sin(2 * np.pi * 3200 * t_(0.2)) * np.exp(-t_(0.2) / 0.04) * 0.05, 0.09)
    save("efekt", "b10p2_role_kapa", x, f"{R}: floresan röle 'tık' + vızıltı kesilir (ışık söner).")
    x = np.zeros(int(0.7 * SR))
    place(x, _tik(2000, 8000, 0.004) * 1.0, 0)
    place(x, _tik(2000, 8000, 0.003) * 0.5, 0.035)
    place(x, _vizz(0.6, gate_hz=30) * 0.35 * np.minimum(1, t_(0.6) / 0.02), 0.05)
    save("efekt", "b10p2_role_ac", fade(x, 0, 0.1), f"{R}: floresan röle 'tık-tık' + pırpırla yanan vızıltı (ışık geri gelir).")
    # 3) stop-motion takılma darbeleri (3 varyant)
    for i, k in enumerate((1.0, 0.86, 1.15), 1):
        d = 0.42
        tt = t_(d)
        thud = np.sin(2 * np.pi * 90 * k * tt * np.exp(-tt * 9)) * np.exp(-tt / 0.06)
        x = thud + lp(noise(d), 2000) * np.exp(-tt / 0.02) * 0.4
        place(x, _tik(3000, 8000, 0.0015) * 0.7, 0)
        place(x, _vizz(0.14, 100 * k, gate_hz=40) * 0.22, 0.01)
        save("efekt", f"b10p2_takilma_{i}", fade(x, 0, 0.08), f"{R}: stop-motion takılma darbesi {i}: tok vuruş + kare tıkı + floresan pırpırı.")
    # 4) eklem çıtlaması (3 varyant) + parmak dizisi
    eks = []
    for i in range(3):
        x = np.zeros(int(0.25 * SR))
        for j in range(rng.integers(2, 4)):
            place(x, _tik(1200, 5000, rng.uniform(0.002, 0.004)) * rng.uniform(0.5, 1.0), 0.005 + j * rng.uniform(0.015, 0.035))
        place(x, _tik(400, 1500, 0.006, 0.05) * 0.6, 0.0)
        eks.append(x)
        save("efekt", f"b10p2_eklem_cit_{i + 1}", x, f"{R}: tek eklem çıtlaması {i + 1} (parmak/kol).")
    x = np.zeros(int(1.45 * SR))
    for j, at in enumerate((0.0, 0.27, 0.49, 0.8, 1.08)):
        place(x, eks[j % 3] * (0.75 + 0.05 * j), at)
    save("efekt", "b10p2_parmak_citlama", x, f"{R}: parmaklar eklem eklem çıtlar (5 çıt, düzensiz).")
    # 5) kulak çınlaması: 7 kHz + 6.23 kHz, yavaş söner, ilk saniye basınç
    d = 8.0
    tt = t_(d)
    x = np.sin(2 * np.pi * 7000 * tt) * np.exp(-tt / 2.8) * (1 + 0.08 * np.sin(2 * np.pi * 0.5 * tt))
    x += 0.35 * (np.sin(2 * np.pi * 6230 * tt) + np.sin(2 * np.pi * 6236 * tt)) * 0.5 * np.exp(-tt / 1.6)
    x *= np.minimum(1, tt / 0.04)
    x += lp(noise(d, "brown"), 150) * np.exp(-tt / 0.5) * 0.6
    save("efekt", "b10p2_cinlama", fade(x, 0, 1.0), f"{R}: kulak çınlaması (tinnitus) 7 + 6,23 kHz, 8 sn yavaş söner; başta boğuk basınç.")
    # 6) tek kan damlası
    d = 0.6
    tt = t_(0.03)
    plip = np.sin(2 * np.pi * np.cumsum(900 + 1500 * tt / 0.012) / SR) * np.exp(-tt / 0.012)
    x = np.zeros(int(d * SR))
    place(x, _tik(3000, 9000, 0.001) * 0.3, 0)
    place(x, plip, 0.002)
    save("efekt", "b10p2_damla", reverb(x, 0.6, 0.25, 6000), f"{R}: tek kan damlası 'tıp' (yere), küçük oda yankısı.")
    # 7) ceset 'güm' (boğuk)
    d = 1.3
    tt = t_(d)
    x = np.sin(2 * np.pi * np.cumsum(38 + 32 * np.exp(-tt / 0.08)) / SR) * np.exp(-tt / 0.25)
    x += lp(noise(d, "brown"), 300) * np.exp(-tt / 0.12) * 0.8
    sec = np.sin(2 * np.pi * 60 * t_(0.3)) * np.exp(-t_(0.3) / 0.06) * 0.4
    place(x, sec + lp(noise(0.3), 400) * np.exp(-t_(0.3) / 0.03) * 0.3, 0.19)
    place(x, bp(noise(0.2), 600, 2000) * np.exp(-t_(0.2) / 0.03) * 0.08, 0.0)
    x = lp(x, 500, 4)
    save("efekt", "b10p2_ceset_gum", fade(reverb(x, 1.2, 0.25, 800), 0, 0.3), f"{R}: başsız ceset yere düşer: boğuk 'güm' + kol çarpması (alçak geçiren, şok altında duyulur).")
    # 8) katlanır metre gibi açılma (canavar kapıdan çıkar)
    d = 2.5
    x = np.zeros(int(d * SR))
    at, gap = 0.05, 0.33
    for j in range(8):
        k = 1 + 0.06 * j
        c = _tik(700, 2600, 0.006, 0.06) + np.sin(2 * np.pi * rng.uniform(900, 1400) * t_(0.06)) * np.exp(-t_(0.06) / 0.02) * 0.3
        place(x, c * (0.6 + 0.05 * j), at)
        place(x, _tik(2500, 7000, 0.002) * 0.4, at + 0.01)
        at += gap
        gap *= 0.8
    big = _tik(500, 2500, 0.01, 0.2) * 1.4 + np.sin(2 * np.pi * 60 * t_(0.2)) * np.exp(-t_(0.2) / 0.05)
    place(x, big, at + 0.05)
    tt = t_(d)
    groan = bp(np.sign(np.sin(2 * np.pi * np.cumsum(52 + 6 * np.sin(2 * np.pi * 0.7 * tt)) / SR)) * (1 + 0.5 * noise(d)), 200, 800)
    x += groan * np.minimum(1, tt / 0.4) * np.exp(-tt / 1.6) * 0.15
    save("efekt", "b10p2_metre_acilma", fade(reverb(x, 0.8, 0.2), 0, 0.2), f"{R}: canavar katlanır metre gibi açılır: hızlanan 8 kemik/eklem 'klak' + kilitlenme + alçak inilti.")
    # 9) kol uzanma (fazladan eklemli kol, daha yavaş ve alçak)
    x = np.zeros(int(1.4 * SR))
    for j, at in enumerate((0.0, 0.24, 0.45, 0.7, 0.9, 1.15)):
        place(x, mix(_perde(eks[j % 3], -5) * 0.9, _tik(500, 1800, 0.008, 0.05) * 0.4), at)
    save("efekt", "b10p2_kol_uzanma", reverb(x, 0.5, 0.15), f"{R}: fazladan eklemli kol eklem eklem tıklayarak uzanır (6 tık, alçak).")
    # 10) lamba sallanma gıcırtısı (20 sn, sönen sarkaç; yarım periyot 0,8 sn)
    d = 20.0
    x = np.zeros(int(d * SR))
    for j in range(int(d / 0.8)):
        at = j * 0.8
        amp = np.exp(-at / 6.0)
        n = 0.32
        tt = t_(n)
        rate = 90 + 70 * np.sin(np.pi * tt / n) + (20 if j % 2 else 0)
        imp = (np.diff(np.floor(np.cumsum(rate) / SR), prepend=0) > 0).astype(float)
        cr = bp(sg.lfilter([1], [1, -0.6], imp) + 0.05 * noise(n), 900, 2600) * np.sin(np.pi * tt / n) ** 2
        place(x, cr * amp, at)
    save("efekt", "b10p2_lamba_gicirti", fade(reverb(x, 0.7, 0.15), 0, 1.0), f"{R}: sallanan tavan lambasının zincir/askı gıcırtısı; 0,8 sn'de bir, 20 sn'de söner (pan: sarkaçla L-R).")
    # 11) altın kalp 'tum' (derin, metalik halkalı) — tek atış
    d = 2.4
    tt = t_(d)
    x = np.zeros(int(d * SR))
    lub = np.sin(2 * np.pi * 48 * t_(0.5)) * np.exp(-t_(0.5) / 0.12) + lp(noise(0.5), 200) * np.exp(-t_(0.5) / 0.02) * 0.4
    place(x, lub, 0)
    place(x, lub * 0.7, 0.24)
    ring = sum((0.55 ** i) * (np.sin(2 * np.pi * 196 * r * tt) + np.sin(2 * np.pi * 196 * r * 1.003 * tt)) * np.exp(-tt * (0.9 + 0.6 * i))
               for i, r in enumerate((1, 2.76, 5.4, 8.93, 13.3)))
    x += ring * 0.12 * np.minimum(1, tt / 0.01)
    x += np.sin(2 * np.pi * 3100 * tt) * (1 + np.sin(2 * np.pi * 11 * tt)) * np.exp(-tt / 0.6) * 0.01
    save("efekt", "b10p2_kalp_tum", fade(reverb(x, 2.0, 0.3), 0, 0.3), f"{R}: altın kalp atışı: derin 'tum-tum' + metalik çan halkası (196 Hz, inharmonik).")
    # 12) tavanda tırmalama: uzaklaşan / geri gelen (tavan arkası: alçak geçiren)
    def tirmala(d, rate=0.34):
        x = np.zeros(int(d * SR))
        at = 0.0
        while at < d - 0.3:
            n = rng.uniform(0.14, 0.28)
            tt = t_(n)
            rough = np.repeat(rng.random(int(n * 300) + 2), int(SR / 300) + 1)[: len(tt)]
            s = bp(noise(n), 1500, 5000) * rough * np.sin(np.pi * tt / n) ** 0.7
            for o in (0.0, 0.011, 0.023):
                place(x, s * rng.uniform(0.5, 1.0), at + o)
            if rng.random() < 0.35:
                place(x, np.sin(2 * np.pi * 120 * t_(0.1)) * np.exp(-t_(0.1) / 0.02) * 0.5, at)
            at += rate * rng.uniform(0.7, 1.3)
        return x
    d = 3.6
    tt = t_(d)
    raw = tirmala(d)
    m = np.clip(1 - tt / d, 0, 1)
    x = (lp(raw, 3500) * m + lp(raw, 700) * (1 - m)) * (0.08 + 0.92 * m ** 1.5)
    save("efekt", "b10p2_tirmalama_uzak", fade(x, 0, 0.3), f"{R}: tavanın üstünde tırmalama, uzaklaşır (3,6 sn; parlaklık ve seviye düşer).")
    d = 3.0
    tt = t_(d)
    raw = tirmala(d, 0.3) * (tt < 2.65)
    m = np.clip(tt / 2.6, 0, 1)
    x = (lp(raw, 3500) * m + lp(raw, 700) * (1 - m)) * (0.08 + 0.92 * m ** 1.5)
    x[int(2.65 * SR):] = 0
    save("efekt", "b10p2_tirmalama_gelen", x, f"{R}: tırmalama geri gelir, yaklaşır ve 2,65 sn'de tam tepede KESİLİR (sonrası sessiz).")
    # 13) mandal 'tık' (yumuşak kapanış)
    x = np.zeros(int(0.6 * SR))
    place(x, np.sin(2 * np.pi * 90 * t_(0.2)) * np.exp(-t_(0.2) / 0.05) * 0.6 + lp(noise(0.2), 300) * np.exp(-t_(0.2) / 0.02) * 0.3, 0)
    place(x, _tik(2500, 7000, 0.003) * 0.8, 0.035)
    place(x, _tik(2500, 7000, 0.002) * 0.35, 0.062)
    place(x, np.sin(2 * np.pi * 2800 * t_(0.2)) * np.exp(-t_(0.2) / 0.08) * 0.06, 0.035)
    save("efekt", "b10p2_mandal_tik", reverb(x, 0.5, 0.15), f"{R}: depo kapısı yumuşakça oturur, mandal 'tık'.")
    # 14) çatlak saat: 3 düzenli tık + takılan saniye (ileri-geri)
    x = np.zeros(int(4.0 * SR))
    def tk(a=1.0):
        return (_tik(3000, 8000, 0.0015) + np.sin(2 * np.pi * 4100 * t_(0.03)) * np.exp(-t_(0.03) / 0.015) * 0.2) * a
    for at in (0.2, 1.2, 2.2):
        place(x, tk(), at)
        place(x, _tik(6000, 9000, 0.004) * 0.15, at + 0.006)
    for at, a in ((3.2, 1.0), (3.27, 0.6), (3.34, 0.4)):
        place(x, tk(a), at)
    save("efekt", "b10p2_saat_catlak", x, f"{R}: Mert'in çatlak kol saati: 3 tık + takılan saniye (tık-tık-tık).")
    # 15) çene düşmesi, damar yayılması, göz kayma/kilit, göz kümesi, ağız yarığı, gerilme, ağır adım, diz, toz, tavan dalgası
    x = np.zeros(int(0.5 * SR))
    place(x, _tik(400, 1500, 0.008, 0.06), 0)
    place(x, np.sin(2 * np.pi * 150 * t_(0.15)) * np.exp(-t_(0.15) / 0.03) * 0.7, 0.07)
    place(x, lp(noise(0.12), 900) * np.exp(-t_(0.12) / 0.03) * 0.3, 0.06)
    save("efekt", "b10p2_cene_dus", reverb(x, 0.3, 0.1), f"{R}: Mert'in çenesi ip kopmuş gibi göğsüne düşer: tendon pop + tok kemik.")
    d = 1.8
    x = np.zeros(int(d * SR))
    for j in range(60):
        at = (j / 60) ** 0.8 * (d - 0.1)
        place(x, _tik(2000, 7000, 0.001, 0.01) * rng.uniform(0.2, 0.6), at)
    tt = t_(d)
    x += lp(noise(d, "brown"), 250) * np.sin(np.pi * tt / d) * 0.5
    save("efekt", "b10p2_damar", x, f"{R}: kararmış damarlar yayılır: buz çatlağı gibi ince çıtırtı + alçak ıslak hışırtı.")
    x = np.zeros(int(0.6 * SR))
    sq = bp(noise(0.08), 800, 3000) * np.sin(np.pi * t_(0.08) / 0.08) * 0.6
    place(x, sq, 0)
    place(x, sq * 0.8, 0.35)
    save("efekt", "b10p2_goz_kayma", x, f"{R}: göz bebekleri ayrı ayrı kayar: iki küçük ıslak kayma.")
    x = np.zeros(int(0.9 * SR))
    place(x, _tik(1500, 6000, 0.002) * 1.0, 0)
    place(x, _tik(1500, 6000, 0.002) * 1.0, 0.008)
    tt = t_(0.8)
    place(x, np.sin(2 * np.pi * 45 * tt) * np.exp(-tt / 0.25) * 0.9, 0.0)
    save("efekt", "b10p2_goz_kilit", x, f"{R}: iki göz aynı anda kilitlenir: kuru çift tık + sub 'tum'.")
    x = np.zeros(int(0.6 * SR))
    for j in range(14):
        place(x, bp(noise(0.03), 600, 2500) * np.exp(-t_(0.03) / 0.006) * rng.uniform(0.3, 0.8), rng.uniform(0, 0.3))
    tt = t_(0.6)
    x += lp(noise(0.6, "pink"), 400) * np.sin(np.pi * tt / 0.6) * 0.3
    save("efekt", "b10p2_goz_kumesi", x, f"{R}: göz kümesi açılır/döner: onlarca ıslak göz kapağı tıkı + alçak nefes.")
    d = 0.7
    tt = t_(d)
    st = bp(noise(d), 300, 2000) * (np.repeat(rng.random(int(d * 80) + 2), int(SR / 80) + 1)[: len(tt)] ** 3) * np.sin(np.pi * tt / d)
    st += np.sin(2 * np.pi * np.cumsum(70 - 20 * tt / d) / SR) * np.sin(np.pi * tt / d) * 0.4
    save("efekt", "b10p2_agiz_yarik", reverb(st, 1.0, 0.25, 2000), f"{R}: dikey yarık ağız açılır: ıslak gerilme/salya iplikleri + alçak inilti.")
    d = 0.6
    tt = t_(d)
    cr = bp(np.sign(np.sin(2 * np.pi * np.cumsum(30 + 25 * tt / d) / SR)) * (1 + noise(d) * 0.3), 150, 1200) * np.minimum(1, tt / 0.2) * 0.6
    save("efekt", "b10p2_gerilme", fade(cr, 0, 0.05), f"{R}: gölgede çekiş: gerilen doku/tendon gıcırtısı (kopmadan hemen önce).")
    d = 0.7
    tt = t_(d)
    x = np.sin(2 * np.pi * np.cumsum(45 + 25 * np.exp(-tt / 0.05)) / SR) * np.exp(-tt / 0.18) + lp(noise(d, "brown"), 250) * np.exp(-tt / 0.08) * 0.6
    place(x, _perde(eks[1], -7) * 0.25, 0.02)
    save("efekt", "b10p2_agir_adim", fade(reverb(x, 0.8, 0.2, 1500), 0, 0.1), f"{R}: canavarın ağır adımı: alçak gövde + eklem gıcırtısı.")
    x = np.zeros(int(0.6 * SR))
    for at, a in ((0.0, 1.0), (0.09, 0.8)):
        place(x, (np.sin(2 * np.pi * 110 * t_(0.2)) * np.exp(-t_(0.2) / 0.03) + lp(noise(0.2), 700) * np.exp(-t_(0.2) / 0.015) * 0.4) * a, at)
    save("efekt", "b10p2_diz", reverb(x, 0.5, 0.15), f"{R}: Ece diz çöker: iki diz fayansa, tok.")
    d = 1.6
    x = np.zeros(int(d * SR))
    for j in range(80):
        place(x, _tik(4000, 10000, 0.0008, 0.005) * rng.uniform(0.1, 0.5) * np.exp(-j / 40), rng.uniform(0, d - 0.1) ** 1.2 / (d - 0.1) ** 0.2)
    save("efekt", "b10p2_toz", x, f"{R}: tavandan toz/sıva taneleri dökülür.")
    d = 2.0
    tt = t_(d)
    w = lp(noise(d, "pink"), 600) * (0.6 + 0.4 * np.sin(2 * np.pi * (6 + 4 * tt) * tt))
    w += np.sin(2 * np.pi * np.cumsum(60 + 30 * np.sin(2 * np.pi * 1.5 * tt)) / SR) * 0.5
    save("efekt", "b10p2_tavan_dalga", fade(reverb(w * np.sin(np.pi * tt / d), 1.5, 0.3), 0.05, 0.3), f"{R}: tavan su yüzeyi gibi dalgalanır: alçak sulu çalkantı.")
    # 16) ElevenLabs efektlerinden türevler (ham dosyalar korunur)
    k = _yukle("ses/efekt/b10_kopma.mp3")[int(0.55 * SR): int(1.35 * SR)]
    k = lp(k, 900, 4) * 1.6 + np.sin(2 * np.pi * 55 * t_(len(k) / SR)) * np.exp(-t_(len(k) / SR) / 0.12) * 0.5 * np.max(np.abs(k))
    save("efekt", "b10_kopma_bogk", fade(k, 0.005, 0.15), f"{R}: b10_kopma (ElevenLabs) 0,55-1,35 sn, 900 Hz alçak geçiren + 55 Hz gövde: boğuk-kısa (gölge çekimi).")
    c = _yukle("ses/efekt/b10_hayalet_ciglik.mp3")[: int(2.1 * SR)]
    up = _perde(c, 5)
    up = np.concatenate([up, np.zeros(len(c) - len(up))])
    x = c * 0.8 + hp(up, 1500) * 0.6
    save("efekt", "b10_hayalet_ciglik_tiz", fade(reverb(x, 1.6, 0.3, 7000), 0.0, 0.25), f"{R}: b10_hayalet_ciglik + 5 yarım ton tiz katman (1,5 kHz üstü) + depo yankısı.")
    c = _yukle("ses/efekt/b10_hayalet_ciglik.mp3")[int(0.6 * SR): int(2.1 * SR)]
    c = _perde(c, -3)
    tt = t_(len(c) / SR)
    m = np.clip(tt / (len(c) / SR), 0, 1)
    trem = 1 - 0.7 * (0.5 + 0.5 * np.sin(2 * np.pi * (7 + 5 * m) * tt))
    x = (lp(c, 4000) * (1 - m) + lp(c, 700) * m) * trem
    save("efekt", "b10_hayalet_bogulma", fade(x, 0.02, 0.3), f"{R}: Elif'in çığlığı boğazı sıkılınca hırıltıya döner (b10_hayalet_ciglik türevi: -3 yt, kapanan filtre, hızlanan titreşim).")
    z = _perde(_yukle("ses/efekt/b10_zombi_hirilti.mp3"), -3)
    save("efekt", "b10_zombi_hirilti_bogaz", fade(lp(z, 2500), 0.02, 0.3), f"{R}: b10_zombi_hirilti -3 yt, 2,5 kHz alçak geçiren: daha boğazdan, çene oynamadan.")
    s = _yukle("ses/efekt/b10_isirma.mp3")
    tt = t_(len(s) / SR)
    s = s + np.sin(2 * np.pi * np.cumsum(60 - 25 * np.minimum(1, tt / 0.2)) / SR) * np.exp(-tt / 0.15) * 0.5 * np.max(np.abs(s))
    save("efekt", "b10_isirma_agir", fade(s, 0, 0.2), f"{R}: b10_isirma + çene kapanış gövdesi (60→35 Hz).")
    v = _perde(_yukle("ses/efekt/b10_kusma.mp3")[: int(1.2 * SR)], -2)
    v = lp(v, 3500) + lp(v, 300) * 1.5
    save("efekt", "b10_kusma_dolgun", fade(reverb(v, 0.6, 0.2, 3000), 0, 0.2), f"{R}: b10_kusma -2 yt, 3,5 kHz üstü kısıldı, 300 Hz altı gövde: ince/hışırtılı ham dosyadan daha dolgun.")


def m_b10p2():
    """B10 P2 müzik katmanları (döngü yatakları + vuruşlar + bozuk leitmotif)."""
    R = "B10 P2 (korku)"
    d = 20.0
    tt = t_(d)
    x = np.sin(2 * np.pi * 36.7 * tt) + np.sin(2 * np.pi * 38.9 * tt) * 0.8 + 0.4 * np.sin(2 * np.pi * 73.4 * tt)
    saw = sum(np.sin(2 * np.pi * 55 * k * tt) / k for k in range(1, 20))
    x += lp(saw, 300) * 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt))
    x += lp(noise(d, "brown"), 120) * 0.4
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * tt)
    save("muzik", "b10p2_drone_alt", loopable(x, 2.0), f"{R}: alçak drone yatağı (Re1/Mi♭1 vuruşlu küme + filtreli testere), döngü.", loop=True)
    x = np.zeros_like(tt)
    for i, r in enumerate((1, 2.32, 4.25, 6.63)):
        f = 311 * r * (1 + 0.004 * np.sin(2 * np.pi * (0.13 + 0.05 * i) * tt))
        x += (0.6 ** i) * np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.07 + 0.03 * i) * tt + i)) ** 2
    x += bp(noise(d), 2500, 4000) * 0.15 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.09 * tt))
    save("muzik", "b10p2_drone_metal", loopable(reverb(x, 3.0, 0.4), 2.0), f"{R}: yaylı metal (sul ponticello) yüksek drone, inharmonik 311 Hz, döngü.", loop=True)
    d = 2.0
    tt = t_(d)
    x = hp(noise(d), 1000) * np.exp(-tt / 0.08)
    for n in (84, 85, 86, 90, 91):
        x += lp(sum(np.sin(2 * np.pi * midi(n) * k * tt) / k for k in range(1, 6)), 6000) * np.exp(-tt / 0.5) * np.minimum(1, tt / 0.005) * 0.25
    x += np.sin(2 * np.pi * np.cumsum(28 + 62 * np.exp(-tt / 0.2)) / SR) * np.exp(-tt / 0.6)
    save("muzik", "b10p2_sting_ani", fade(reverb(x, 2.5, 0.35), 0, 0.3), f"{R}: jump scare vuruşu: tiz disonant küme + sub düşüş.")
    d = 3.0
    tt = t_(d)
    x = np.sin(2 * np.pi * np.cumsum(30 + 30 * np.exp(-tt / 0.1)) / SR) * np.exp(-tt / 0.9) + lp(noise(d, "brown"), 150) * np.exp(-tt / 0.3)
    x += bp(noise(d), 3000, 6000) * np.exp(-tt / 0.4) * 0.08
    save("muzik", "b10p2_sting_isirma", fade(reverb(x, 2.5, 0.3, 2000), 0, 0.5), f"{R}: ısırma anı alçak darbe.")
    d = 1.6
    tt = t_(d)
    r = (tt / d) ** 3
    x = hp(noise(d), 600) * r * 0.5 + np.sin(2 * np.pi * np.cumsum(80 + 600 * r) / SR) * r * 0.5
    save("muzik", "b10p2_riser_ters", x, f"{R}: ters şişme (1,6 sn), sonunda ölü kesilir (kapı açılışına).")
    d = 2.6
    tt = t_(d)
    x = np.sin(2 * np.pi * np.cumsum(30 + 6 * tt / d) / SR) * np.sin(np.pi * tt / d * 0.5) ** 2 + lp(noise(d, "brown"), 80) * 0.3 * tt / d
    save("muzik", "b10p2_sub_kabaran", fade(x, 0.1, 0.15), f"{R}: Ece cesedi görür: 2,6 sn kabaran sub.")
    beat = 1.25
    motif, durs = [57, 60, 59, 57, 64], [1, 1, 1, 1, 2]
    d = sum(durs) * beat + 3
    buf = np.zeros(int(d * SR))
    t0 = 0.0
    for n, du in zip(motif, durs):
        nd = du * beat + 2
        tt = t_(nd)
        drift = 1 - 0.025 * (t0 / (sum(durs) * beat))
        f = midi(n) * drift * (1 + 0.012 * np.sin(2 * np.pi * 0.7 * (tt + t0)))
        ph = 2 * np.pi * np.cumsum(f) / SR
        note = sum((0.6 ** i) * np.sin(ph * r) * np.exp(-tt * (1.4 + i)) for i, r in enumerate((1, 2.0, 2.76, 5.4)))
        place(buf, note * np.minimum(1, tt / 0.003) * 0.5, t0)
        t0 += du * beat
    save("muzik", "b10p2_motif_bozuk", fade(reverb(buf, 3.0, 0.45), 0, 1.0), f"{R}: jenerik_tema motifinin ilk 5 notası, alt oktav, akordu kayan/bant titremeli çan (bozuk leitmotif).")


def _fisiltilastir(x, order=18, fr=0.02):
    """LPC ile sesi fısıltıya çevirir: ses tellerinin titreşimi yerine gürültü (formantlar kalır)."""
    from scipy.linalg import solve_toeplitz
    x = sg.lfilter([1, -0.97], [1], x)
    n, h = int(fr * SR), int(fr * SR / 2)
    w = np.hanning(n)
    out = np.zeros(len(x) + n)
    for i in range(0, len(x) - n, h):
        f = x[i:i + n] * w
        r = np.correlate(f, f, "full")[n - 1:n + order]
        if r[0] < 1e-8:
            continue
        a = solve_toeplitz(r[:order], -r[1:order + 1])
        err = max(r[0] + np.dot(a, r[1:order + 1]), 1e-12)
        y = sg.lfilter([np.sqrt(err / n)], np.concatenate([[1], a]), rng.standard_normal(n))
        out[i:i + n] += y * w
    out = sg.lfilter([1], [1, -0.97], out[: len(x)])
    return hp(out, 250)


def e_b10p2_ense():
    """B10 P2 'ensede gezen' sesler (mono kaynak; binaural konum b10p2_miks.py'de verilir).
    Fısıltılar Elif'in kendi repliği B_01'den (ElevenLabs, bizim üretim) LPC fısıltılaştırma + ters çevirme ile: anlaşılmaz hece."""
    R = "B10 P2 ensede (Elif hayaleti)"
    v = _yukle("voice/724-10-p2-ses/B_01.mp3")
    fs = _fisiltilastir(v)
    seg = lambda a, b: fs[int(a * SR): int(b * SR)].copy()
    tamam, al, tamaam = seg(0.02, 0.58), seg(0.66, 1.26), seg(1.46, 2.62)
    def yumusat(x, f=0.02):
        return fade(x.copy(), f, f * 2)
    ters = lambda x: yumusat(x[::-1])
    def dizi(parcalar, bosluk=0.05):
        out = np.zeros(int(SR * (sum(len(p) / SR + bosluk for p in parcalar) + 0.1)))
        t0 = 0.0
        for p in parcalar:
            place(out, p, t0)
            t0 += len(p) / SR + bosluk
        return out
    sss = bp(noise(0.45), 3500, 8000) * np.sin(np.pi * t_(0.45) / 0.45) ** 2 * 0.25
    x = dizi([ters(tamam), ters(al)[: int(0.4 * SR)], sss], 0.04)
    save("efekt", "b10p2_ense_fisilti_1", x, f"{R}: kulak dibinde anlaşılmaz fısıltı (B_01'in ters fısıltısı: 'mamat-la' + 'sss'), 1,4 sn.")
    hece = [ters(tamam[: int(0.3 * SR)]), ters(tamaam[int(0.5 * SR):]), yumusat(_perde(al, -1)[: int(0.35 * SR)][::-1]),
            ters(tamaam[: int(0.45 * SR)]), sss * 0.7, ters(tamam[int(0.25 * SR):])]
    x = dizi(hece, 0.07)
    save("efekt", "b10p2_ense_fisilti_2", x, f"{R}: ensede dolaşan uzun fısıltı akışı (6 ters/kırpık hece + 'sss'), ~3 sn.")
    save("efekt", "b10p2_ense_hece", yumusat(ters(tamam[: int(0.34 * SR)]), 0.015), f"{R}: tek fısıltı hecesi (kanca, kesmeden hemen önce).")
    def nefes(d, al_mi=True):
        tt = t_(d)
        e = (tt / d) ** 1.5 if al_mi else (1 - tt / d) ** 0.8 * np.minimum(1, tt / 0.08)
        e *= 1 + 0.25 * np.sin(2 * np.pi * 9 * tt) * (0 if al_mi else 1)  # verirken titrek
        n = bp(noise(d, "pink"), 350, 2600 if al_mi else 1800) + bp(noise(d), 2500, 5500) * (0.35 if al_mi else 0.12)
        n += bp(noise(d), 900, 1300) * 0.4
        return fade(n * e, 0.02, 0.06)
    save("efekt", "b10p2_ense_nefes_al", nefes(0.9, True), f"{R}: çok yakın, kuru nefes alma (kulak arkasında).")
    save("efekt", "b10p2_ense_nefes_ver", nefes(1.3, False), f"{R}: çok yakın, yavaş ve titrek nefes verme.")
    x = np.zeros(int(0.55 * SR))
    for at, a in ((0.0, 1.0), (0.17, 0.6), (0.36, 0.8)):
        tt = t_(0.03)
        c = bp(noise(0.03), 1200, 4500) * np.exp(-tt / 0.003) + np.sin(2 * np.pi * rng.uniform(1600, 2400) * tt) * np.exp(-tt / 0.006) * 0.5
        place(x, c * a, at)
    save("efekt", "b10p2_ense_dudak", x, f"{R}: dudak/dil şıpırtısı (3 ıslak tık), kulak dibinde.")


# ---------------------------------------------------------------- genel ses tasarım araçları (B16 P1 ile eklendi, parametreli)
EARSHOT = "/opt/earshot/bin/earshot"


def _yukle_yol(path):
    """Herhangi bir ses dosyasını mono SR float olarak okur."""
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, stdin=subprocess.DEVNULL, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)


def earshot(sound=None, want=None, seed=1, **kw):
    """Earshot (MIT, kodla sentez, ağsız) katalog sesi (sound='door/creak') ya da sözlü istek (want=...). Mono dizi döndürür."""
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, "x.wav")
        cmd = [EARSHOT, "make", "--seed", str(seed), "-o", out]
        cmd += ["--sound", sound] if sound else [want]
        for k, v in kw.items():
            cmd += [f"--{k}", str(v)]
        subprocess.run(cmd, check=True, capture_output=True)
        return _yukle_yol(out)


def kirp(x, a, b=None, fi=0.004, fo=0.03):
    """x[a:b] (sn) + kısa açılış/kapanış (tık olmasın)."""
    y = x[int(a * SR): None if b is None else int(b * SR)].copy()
    return fade(y, min(fi, len(y) / SR / 4), min(fo, len(y) / SR / 3))


def ilk_olay(x, esik_db=-30, pay=0.01):
    """Sesin başındaki sessizliği atar (ilk tepe -esik dB içinde)."""
    a = np.abs(x)
    i = np.argmax(a > a.max() * 10 ** (esik_db / 20))
    return x[max(0, i - int(pay * SR)):]


def ir_mekan(rt60=2.4, on_gecikme=0.025, damp=5000, erken=(0.011, 0.023, 0.037), seed=3):
    """Sentetik oda dürtü yanıtı: erken yansımalar + üstel sönen, yüksek frekansı sönümlenen kuyruk."""
    r = np.random.default_rng(seed)
    n = int(SR * (on_gecikme + rt60))
    ir = np.zeros(n)
    k = int(on_gecikme * SR)
    tt = np.arange(n - k) / SR
    kuyruk = r.standard_normal(n - k) * np.exp(-tt * 6.9 / rt60)
    # zamanla koyulaşan ton: ilk 0,2 sn parlak, sonra damp'a iner
    kuyruk = 0.35 * kuyruk + 0.65 * lp(kuyruk, damp, 2)
    ir[k:] = kuyruk
    for i, e in enumerate(erken):
        ir[int(e * SR)] += 0.6 * (0.8 ** i)
    ir[0] = 1.0
    return ir / np.sqrt(np.sum(ir ** 2))


def yankila(x, ir, islak=0.25, kuyruk=1.2, toplam_max=None):
    """Kuru + ıslak karışım; kuyruk sn kadar uzar, toplam_max verilirse o sürede kesilir (son 0,15 sn sönüm)."""
    wet = sg.fftconvolve(x, ir)[: len(x) + int(kuyruk * SR)]
    dry = np.concatenate([x, np.zeros(len(wet) - len(x))])
    y = (1 - islak) * dry + islak * wet * 1.4
    if toplam_max:
        y = y[: int(toplam_max * SR)]
    return fade(y, 0.0, min(0.15, len(y) / SR / 3))


def bant_hizi(x, hiz_bas, hiz_son):
    """Değişken hızla okuma (teyp gibi): hız bas->son arasında üstel değişir; perde de birlikte kayar."""
    n_out = int(len(x) / np.sqrt(hiz_bas * hiz_son))
    h = hiz_bas * (hiz_son / hiz_bas) ** (np.arange(n_out) / max(1, n_out))
    pos = np.cumsum(h)
    pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x)


def geri_sarma(parcalar, d=1.4, durus=0.12):
    """Flashback geri sarma: verilen sesler TERS ve giderek hızlanarak (teyp/VHS gibi) akar, altında perdesi
    yükselen teyp vınlaması; sonda kısa 'tak' ve sessiz duruş. Toplam d sn (<=2 sn)."""
    akis = np.concatenate([p[::-1] for p in parcalar])
    akis = bant_hizi(akis, 1.6, 7.0)
    n = int((d - durus) * SR)
    akis = np.resize(akis, n) if len(akis) < n else akis[:n]
    tt = t_(d - durus)
    # vınlama: dar bantlı gürültü + sinüs, 300 -> 2600 Hz
    f = 300 * (2600 / 300) ** (tt / tt[-1]) ** 1.6
    vin = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR) * 0.08
    vin += bp(noise(d - durus), 1500, 7000) * 0.18
    vin *= np.minimum(1, tt / 0.15)
    wow = 1 + 0.25 * np.sin(2 * np.pi * 11 * tt)        # bant titremesi (seviye)
    gov = hp(akis, 250) * np.minimum(1, tt / 0.08) * wow
    gov = gov / (np.max(np.abs(gov)) or 1)
    x = gov * 0.8 + vin
    x[-int(0.05 * SR):] *= np.linspace(1, 0.3, int(0.05 * SR))
    tak = _tik(800, 4000, 0.006, 0.05) * 1.6 + np.sin(2 * np.pi * 140 * t_(0.05)) * np.exp(-t_(0.05) / 0.012) * 0.6
    out = np.concatenate([x, np.zeros(int(durus * SR))])
    place(out, tak, d - durus - 0.01)
    return out


def cinlama(f1=6300, f2=6900, d=2.0, ac=0.15, kapa_bas=1.6):
    """Kulak çınlaması: iki yakın sinüs (vuru), d sn; ac'de açılır, kapa_bas'tan sonra söner."""
    tt = t_(d)
    x = np.sin(2 * np.pi * f1 * tt) + 0.7 * np.sin(2 * np.pi * f2 * tt + 1.3)
    x *= 1 + 0.15 * np.sin(2 * np.pi * 0.7 * tt)
    e = np.minimum(1, tt / ac) * np.clip((d - tt) / max(1e-3, d - kapa_bas), 0, 1)
    return x * e ** 1.5


def kese(vurus=4, ara=0.28, seed=11):
    """Kese 'şırt-şırt': her vuruş farklı perde/şiddet, pembe gürültü 1,5–5 kHz, ileri-geri sürtme zarfı."""
    r = np.random.default_rng(seed)
    x = np.zeros(int((vurus * ara + 0.3) * SR))
    for i in range(vurus):
        d = ara * r.uniform(0.8, 0.95)
        tt = t_(d)
        lo, hi = 1500 * r.uniform(0.85, 1.2), 5000 * r.uniform(0.85, 1.15)
        z = np.sin(np.pi * tt / d) ** 0.6 * (1 + 0.5 * np.sin(2 * np.pi * r.uniform(28, 40) * tt))  # pürüzlü kumaş
        s = bp(noise(d, "pink"), lo, hi) * z * r.uniform(0.6, 1.0)
        place(x, s, i * ara + r.uniform(-0.02, 0.02) + 0.02)
    return x


def damla(f0=1100, f1=2600, d=0.06):
    """Tek su damlası 'tıp': yükselen cıvıltı + çok kısa çarpma."""
    tt = t_(d)
    f = f0 * (f1 / f0) ** (tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.012)
    x[: int(0.004 * SR)] += bp(noise(0.004), 2000, 8000) * 0.4
    return x


def yutkunma(d=0.38, seed=5):
    """Yakın yutkunma: ıslak dil tıkı + dar bant 'glk' (180–900 Hz) + kısa boğaz kapanması."""
    r = np.random.default_rng(seed)
    x = np.zeros(int(d * SR))
    place(x, _tik(1200, 3500, 0.004, 0.03) * 0.5, 0.02)
    tt = t_(0.16)
    glk = bp(noise(0.16, "pink"), 180, 900) * np.sin(np.pi * tt / 0.16) ** 2
    glk += np.sin(2 * np.pi * (260 - 400 * tt) * tt) * np.exp(-tt / 0.05) * 0.5
    place(x, glk, 0.08)
    place(x, _tik(300, 1200, 0.008, 0.04) * 0.6, 0.25 + r.uniform(-0.01, 0.01))
    return x


def ten_sapir(govde_hz=140, d=0.2):
    """Islak avuç teni 'şlap': kısa parlak gürültü + gövde vuruşu."""
    tt = t_(d)
    x = bp(noise(d), 900, 7000) * np.exp(-tt / 0.012)
    x += np.sin(2 * np.pi * govde_hz * tt) * np.exp(-tt / 0.035) * 0.7
    x += bp(noise(d), 3000, 9000) * np.exp(-np.maximum(0, tt - 0.015) / 0.03) * 0.15 * (tt > 0.015)  # su sıçrantısı
    return x


def konusma_mirilti(d=4.0, f0=118, seed=21):
    """Anlaşılmaz konuşma mırıltısı (kendi sentezimiz): ses tellerine benzer darbe dizisi, hece hızında
    gezinen formantlar; kelime seçilemez. Radyo/uzaktaki ses için."""
    r = np.random.default_rng(seed)
    tt = t_(d)
    perde = f0 * (1 + 0.08 * np.sin(2 * np.pi * 0.4 * tt) + 0.04 * np.sin(2 * np.pi * 1.7 * tt + 1))
    faz = np.cumsum(perde) / SR
    kaynak = (faz % 1 < 0.08).astype(float) - 0.08
    out = np.zeros_like(tt)
    hece = 0.0
    while hece < d:
        hd = r.uniform(0.12, 0.24)
        i, j = int(hece * SR), min(len(tt), int((hece + hd) * SR))
        seg = kaynak[i:j]
        for f, b, a in ((r.uniform(350, 800), 120, 1.0), (r.uniform(900, 2200), 180, 0.6), (r.uniform(2300, 3000), 250, 0.25)):
            out[i:j] += bp(seg, f - b, f + b) * a * np.sin(np.pi * np.arange(j - i) / max(1, j - i)) ** 0.7
        hece += hd + (r.uniform(0.15, 0.35) if r.random() < 0.18 else 0.0)  # cümle arası duraklar
    return out


def am_radyo(x, seed=4):
    """Eski AM radyo: 300–3000 Hz, bit azaltma, zayıf antenle dalgalanan seviye, cızırtı."""
    r = np.random.default_rng(seed)
    y = bp(x, 300, 3000, 3)
    y = y / (np.max(np.abs(y)) or 1)
    q = 2 ** 9
    y = 0.75 * y + 0.25 * np.round(y * q) / q
    tt = np.arange(len(y)) / SR
    k = np.interp(tt, np.arange(0, tt[-1] + 0.31, 0.3), r.uniform(0.65, 1.0, len(np.arange(0, tt[-1] + 0.31, 0.3))))
    y *= lp(k, 8)
    y += bp(noise(len(y) / SR, "pink"), 2000, 6000) * 0.05
    return y


def makam_ezgi(notalar, sure=0.3, d=4.6, oktav=0):
    """Basit telli çalgı ezgisi (kendi sentezimiz): notalar MIDI, her biri 'sure' sn; altta bas dem."""
    x = np.zeros(int(d * SR))
    for i, n in enumerate(notalar):
        if n is None:
            continue
        place(x, piano_note(midi(n + 12 * oktav), 0.9, 0.6, 1.4), i * sure)
    x += pad_note(midi(notalar[0] - 12 + 12 * oktav), d) * 0.5
    return x


def e_b16p1():
    R = "7/24 B16 P1 (hamam + 80'ler sokak)"
    C = "b16"
    ir = ir_mekan(2.4, 0.025, 5000, (0.011, 0.023, 0.037))
    os.makedirs(os.path.join(OUT, C), exist_ok=True)
    sf.write(os.path.join(OUT, C, "hamam_ir.wav"), (ir / np.max(np.abs(ir)) * 0.9).astype(np.float32), SR)
    CATALOG[f"{C}/hamam_ir"] = {"file": f"ses/{C}/hamam_ir.wav", "category": C, "duration": round(len(ir) / SR, 2), "loop": False,
                                "desc": f"{R}: hamam dürtü yanıtı (RT60 2,4 sn, ön gecikme 25 ms, 5 kHz sönüm, erken yansımalar 11/23/37 ms). ffmpeg afir ile diyalog yankısı için."}
    H = lambda x, w, kuy=1.2, mx=None: yankila(x, ir, w, kuy, mx)

    # 0) geri sarma (flashback, 1,4 sn): hamamdaki sesler tersten, hızlanarak
    zil = _yukle("ses/efekt/b16_zil_boguk.mp3")
    parca = [kese(3, 0.2, 5), earshot("drink/pour")[: int(1.2 * SR)], earshot("door/creak")[: int(0.9 * SR)],
             earshot("splash/big"), zil[-int(0.8 * SR):]]
    save(C, "geri_sarma", H(geri_sarma(parca, 1.4), 0.12, 0.0), f"{R}: flashback GERİ SARMA, 1,4 sn. Hamam sesleri (kese, tas, kapı, suya düşüş, boğuk zil) tersten ve giderek hızlanarak + perdesi yükselen teyp vınlaması + sonda 'tak'. Kendi sentezimiz + earshot (MIT).")
    # 1) boğuk zil kuyruğu (B15 dosyasının son 0,3 sn'si)
    save(C, "zil_kuyruk", kirp(zil, len(zil) / SR - 0.3, None, 0.01, 0.04), f"{R}: B15 boğuk zilin son 0,3 sn'si (su altı, kuru).")
    # 2) TOK: seramik vuruş -6 yt + 90 Hz gövde, %20 yankı, toplam 1,2 sn
    tok = _perde(ilk_olay(earshot("plate/ceramic")), -6)[: int(0.25 * SR)]
    tt = t_(0.06)
    tok = mix(tok / np.max(np.abs(tok)), np.sin(2 * np.pi * 90 * tt) * np.exp(-tt / 0.02) * 0.9)
    save(C, "tok", H(fade(tok, 0, 0.03), 0.2, 1.0, 1.2), f"{R}: TOK, alın mermer kurna kenarına (0,2 sn + yankı, toplam 1,2 sn).")
    # 3) kulak çınlaması 2,0 sn (sınır)
    save(C, "cinlama", cinlama(6300, 6900, 2.0), f"{R}: kulak çınlaması, 6,3 + 6,9 kHz vuru, tam 2,0 sn (kafanın içi, kuru).")
    # 4) parmaklar arası ıslaklık
    rs = earshot("cloth/rustle")
    save(C, "islak_parmak", H(kirp(hp(ilk_olay(rs), 2000), 0, 0.2), 0.1, 0.3), f"{R}: parmaklar arasında ıslaklık (insert), 0,2 sn.")
    # 5) ahşap kapı gıcırtısı 0,8
    save(C, "kapi_gicirti", H(kirp(ilk_olay(earshot("door/creak")), 0, 0.8, 0.01, 0.1), 0.3, 1.0, 1.8), f"{R}: ahşap hamam kapısı gıcırtısı (0,8 sn + yankı).")
    # 6) kese 4 vuruş 1,2 sn + sünger dokusu
    sung = _yukle("ses/efekt/b11e_sunger.mp3")
    k4 = kese(4, 0.28)
    place(k4, kirp(sung, 0.1, 0.2) * 0.3, 0.05)
    save(C, "kese", H(k4[: int(1.2 * SR)], 0.25, 0.4, 1.6), f"{R}: kese 'şırt-şırt', 4 vuruş, 1,2 sn. Kuru kesilecek şekilde düz bitiş yok: mikste 10,6'da kesilir.")
    # 7) Tas 1 'şarrr' 0,7: tas dökme (gürültülü orta bölüm) + yere çarpma
    dp = earshot("drink/pour")
    t1 = kirp(dp, 1.6, 2.3, 0.03, 0.12)
    place(t1, ilk_olay(earshot("splash/plunge"))[: int(0.4 * SR)] * 0.5, 0.25)
    save(C, "tas1_sarr", H(t1, 0.3, 1.0, 1.7), f"{R}: Tas 1 tam dökme 'şarrr' (0,7 sn + yankı).")
    # 8) tas kenarından süzülme 0,4
    fr = earshot("faucet/run")
    save(C, "tas_suzulme", H(kirp(hp(fr, 1200), 1.0, 1.4, 0.02, 0.15), 0.35, 0.8), f"{R}: tas kenarından ince süzülme, 0,4 sn.")
    # 9) ıslak sırt mermerde sürtünme 0,3 (B12 dosyası, -2 yt)
    surt = _perde(_yukle("ses/efekt/b12p3s_surt.mp3"), -2)
    save(C, "sirt_surtunme", H(kirp(ilk_olay(surt), 0, 0.3, 0.02, 0.08), 0.25, 0.8), f"{R}: ıslak sırtın mermerde sürtünmesi, 0,3 sn (b12p3s_surt -2 yarım ton).")
    # 10) pirinç musluk gıcırtısı + kapanma 0,4 (+2 yt)
    mus = _perde(_yukle("ses/efekt/b7_musluk_kapat.mp3"), 2)
    save(C, "musluk_gicirti", H(kirp(ilk_olay(mus), 0, 0.4, 0.005, 0.06), 0.35, 1.0), f"{R}: pirinç musluk gıcırtısı ve kapanması, 0,4 sn (b7_musluk_kapat +2 yarım ton).")
    # 11) fil gözünden damla, %50 yankı, kuyruk 1,4
    save(C, "damla", H(damla(), 0.5, 1.4, 1.5), f"{R}: fil gözünden tek damla 'tıp' (0,06 sn + kubbe yankısı 1,4 sn). Sessizliğin tek sesi.")
    # 12) tasın kurnaya dalışı 'glup' 0,3
    gl = kirp(ilk_olay(earshot("splash/plunge")), 0, 0.3, 0.003, 0.08)
    place(gl, ilk_olay(earshot("water/plop"))[: int(0.25 * SR)] * 0.5, 0.05)
    save(C, "tas_dalis", H(gl, 0.25, 0.8), f"{R}: tasın kurnaya dalışı 'glup', 0,3 sn.")
    # 13) Tas 2 'şırıl' yavaş, ince (drink/pour başlangıcı, Tas 1'den farklı bölüm)
    save(C, "tas2_siril", H(kirp(dp, 0.15, 0.65, 0.06, 0.12), 0.25, 0.8), f"{R}: Tas 2 yavaş ince şerit 'şırıl', 0,5 sn (Tas 1'den farklı bölüm).")
    # 14) göbekte 'şlap' 0,2: earshot hit/slap -3 yt + gövde
    sl = _perde(ilk_olay(earshot("hit/slap")), -3)[: int(0.2 * SR)]
    sl = mix(sl / np.max(np.abs(sl)), ten_sapir(140, 0.2) * 0.6)
    save(C, "gobek_slap", H(fade(sl, 0, 0.03), 0.2, 0.7), f"{R}: ıslak avuç göbekte 'şlap', 0,2 sn.")
    # 15) el yordamıyla kapıyı itme 0,15
    save(C, "kapi_itme", H(kirp(ilk_olay(earshot("knock/hollow")), 0, 0.15), 0.2, 0.5), f"{R}: el yordamıyla kapıyı itme (boğuk ahşap), 0,15 sn.")
    # 16) iç kapı 'küt' 0,3 (-4 yt)
    save(C, "ic_kapi_kut", H(kirp(_perde(ilk_olay(earshot("cupboard/shut")), -4), 0, 0.3, 0.003, 0.08), 0.25, 1.0), f"{R}: iç kapı kapanması 'küt', 0,3 sn (açılış gıcırtısından farklı).")
    # 17) buhar savrulması 0,4
    save(C, "buhar_savrulma", H(kirp(earshot("whoosh/heavy"), 0.15, 0.55, 0.05, 0.15), 0.3, 0.6), f"{R}: kapanan kapının ardında buhar savrulması, 0,4 sn.")
    # 18) Tas 3 boş tas metal 'tın' 0,2 + %40 yankı
    save(C, "tas3_tin", H(kirp(ilk_olay(earshot("pot/clang")), 0, 0.2, 0.002, 0.05), 0.4, 1.4, 1.6), f"{R}: Tas 3 boş bakır tas 'tın', 0,2 sn + yankı.")
    # 19) dış kapı 'bam' 0,3 + kısa dış yansıma
    bam = kirp(ilk_olay(earshot("door/slam")), 0, 0.3, 0.002, 0.08)
    bam = mix(bam, np.concatenate([np.zeros(int(0.035 * SR)), bam * 0.25]))
    save(C, "dis_kapi_bam", bam, f"{R}: dış kapı çarparak açılır 'bam', 0,3 sn + 35 ms bina yansıması (kuru, dış mekân).")
    # 20) ıslak taban 'şap' (B? el_islak_adim'dan tek adım)
    ad = _yukle("ses/efekt/el_islak_adim.mp3")
    save(C, "islak_taban", kirp(ilk_olay(ad), 0, 0.2, 0.003, 0.05), f"{R}: ıslak çıplak taban basamakta 'şap', 0,2 sn.")
    # 21) Murat 131 korna (+2 yt, tenekemsi)
    hn = _perde(ilk_olay(earshot("car_horn/honk")), 2)
    save(C, "korna_80ler", kirp(bp(hn, 400, 4000), 0, 0.4, 0.005, 0.06), f"{R}: 80'ler ince tenekemsi taksi kornası, 0,4 sn.")
    # 22) egzozu delik Murat 124 'pat-pat' 0,6
    eng = earshot("car_engine/start")
    pp = kirp(eng, 2.6, 2.9, 0.03, 0.08)
    pp = np.concatenate([pp, np.zeros(int(0.3 * SR))])
    for at in (0.12, 0.38):
        place(pp, lp(ilk_olay(earshot("balloon/burst")), 250, 3)[: int(0.15 * SR)] * 2.2, at)
    save(C, "egzoz_patpat", pp[: int(0.6 * SR)], f"{R}: egzozu delik araba rölanti + iki patlama 'pat-pat', 0,6 sn.")
    # 23) Amerikan dolmuş geçişi 0,8 (1,5 kHz alçak geçiren)
    save(C, "dolmus_gecis", kirp(lp(earshot("pass/car"), 1500, 3), 2.2, 3.0, 0.15, 0.25), f"{R}: eski V8 dolmuş geçişi, 0,8 sn.")
    # 24) baston
    save(C, "baston", kirp(ilk_olay(earshot("crutch/tap")), 0, 0.12), f"{R}: bastonun kaldırıma dokunuşu, 0,12 sn.")
    # 25) file çanta hışırtısı (cloth/rustle'ın farklı bölümü, alçak geçiren: file + naylon)
    save(C, "file_canta", kirp(rs, 0.3, 0.6, 0.02, 0.08), f"{R}: file çantanın göğse bastırılması, 0,3 sn.")
    # 26) hasır sandalye gıcırtısı (+4 yt)
    save(C, "hasir_sandalye", kirp(_perde(earshot("floor/creak"), 4), 0.1, 0.5, 0.02, 0.08), f"{R}: hasır/ahşap sandalye gıcırtısı, 0,4 sn.")
    # 27) tespih şıkırtısı ×3
    tg = ilk_olay(earshot("tick/glass"))[: int(0.08 * SR)]
    te = np.zeros(int(0.3 * SR))
    for i, at in enumerate((0.0, 0.07, 0.15)):
        place(te, _perde(tg, (-2, 1, -4)[i]) * (1, 0.7, 0.85)[i], at)
    save(C, "tespih", te, f"{R}: tespih taneleri şıkırtısı (3 tık), 0,3 sn.")
    # 28) yutkunma
    save(C, "yutkunma", yutkunma(), f"{R}: Ece'nin yakın yutkunması (kanca öncesi), 0,38 sn. Kendi sentezimiz.")

    # ---- ortamlar (döngü, JSON'da 0,03–0,05)
    oda = _yukle("ses/ortam/oda_tonu.mp3")
    n = int(20 * SR)
    oda = np.resize(oda, n)
    su = np.resize(lp(fr, 800, 3), n) * 0.35
    ham = H(mix(oda / (np.max(np.abs(oda)) or 1) * 0.8, su), 0.45, 0.0)
    save(C, "hamam_ortam", loopable(ham, 1.5), f"{R}: hamam ortamı döngüsü: oda tonu (BigSoundBank #2458, CC0) + uzak akan su (earshot faucet/run, 800 Hz alçak geçiren) + hamam yankısı.", loop=True, stereo_width=0.4)
    oda_y = H(oda / (np.max(np.abs(oda)) or 1), 0.45, 0.0)
    save(C, "hamam_ortam_susuz", loopable(oda_y, 1.5), f"{R}: hamam ortamının su katmanı kesilmiş hâli (musluk kapandıktan sonra, sessizlik bölümü).", loop=True, stereo_width=0.4)
    save(C, "hamam_ortam_boguk", loopable(lp(ham, 600, 4), 1.5), f"{R}: hamam ortamı 600 Hz alçak geçiren (kulak çınlaması sırasında boğuk dünya).", loop=True)
    sk = _yukle("ses/ortam/sehir_kavsak.mp3")
    kf = _yukle("ses/ortam/kafe_kalabalik.mp3")
    sk = lp(np.resize(sk, n), 3000, 3)
    kf = hp(np.resize(kf, n), 200)
    sok = mix(sk / np.max(np.abs(sk)), kf / np.max(np.abs(kf)) * 0.33)
    sok = mix(sok, np.concatenate([np.zeros(int(0.035 * SR)), sok * 0.15]))[:n]
    save(C, "sokak80_ortam", loopable(sok, 1.5), f"{R}: 80'ler sokak döngüsü: kavşak (BigSoundBank #0608, 3 kHz alçak geçiren) + açık hava kalabalık (BigSoundBank #2561, 1/3, 200 Hz yüksek geçiren) + 35 ms bina yansıması.", loop=True, stereo_width=0.6)
    # radyo: kendi sentez ezgi (Hicaz dizisi) + anlaşılmaz spiker mırıltısı, AM
    hicaz = [69, 70, 73, 74, 76, 74, 73, 70, 69, None, 74, 73, 70, 69, 70, 73]
    ezgi = makam_ezgi(hicaz, 0.28, 4.6)
    mir = konusma_mirilti(4.6)
    rad = am_radyo(mix(ezgi / np.max(np.abs(ezgi)) * 0.6, mir / np.max(np.abs(mir)) * 0.8))
    save(C, "radyo_80ler", fade(rad, 0.3, 0.4), f"{R}: dükkân önü radyosu 4,6 sn: Hicaz dizisinde basit telli ezgi + anlaşılmaz spiker mırıltısı (ikisi de kendi sentezimiz), AM süzgeci, zayıf anten dalgalanması, cızırtı.")


def e_b16p2():
    """7/24 B16 P2 'Cin Bakkal': 80'ler bakkal içi + depo. Hepsi kendi sentezimiz + earshot (MIT) + önceki kendi dosyalarımız."""
    R = "7/24 B16 P2 (Cin Bakkal)"
    C = "b16p2"
    os.makedirs(os.path.join(OUT, C), exist_ok=True)
    ir_dukkan = ir_mekan(0.45, 0.006, 4500, (0.004, 0.009, 0.013), seed=8)      # küçük ahşap dükkân
    ir_depo = ir_mekan(1.6, 0.02, 3000, (0.013, 0.029, 0.044), seed=9)          # uzun, boş depo koridoru
    D = lambda x, w=0.2, k=0.5, mx=None: yankila(x, ir_dukkan, w, k, mx)
    P = lambda x, w=0.4, k=1.4, mx=None: yankila(x, ir_depo, w, k, mx)
    r = np.random.default_rng(16)

    # --- S1 dış
    pc = earshot("pass/car", seed=3)
    an = lp(_perde(pc, -3), 1800, 3)                                    # eski, kalın Anadol motoru
    an = kirp(an, 1.2, 3.4, 0.25, 0.4)
    tt = t_(len(an) / SR)
    an *= 1 + 0.25 * np.sin(2 * np.pi * 31 * tt)                        # 4 silindir pırpırı
    save(C, "anadol_gecis", an, f"{R}: ön planda soldan sağa geçen Anadol, 2,2 sn (earshot pass/car -3 yt, 1,8 kHz alçak geçiren, 31 Hz motor pırpırı). Mikste soldan sağa pan.")
    vz = _vizz(1.4, 100) * 0.35
    vz = lp(vz, 2500)
    tik = earshot("switch/wall")
    ta = np.zeros(int(1.5 * SR))
    place(ta, ilk_olay(tik)[: int(0.1 * SR)], 0.0)
    g = np.ones(int(1.4 * SR)); g[int(0.12 * SR): int(0.2 * SR)] = 0.15  # bir kez titreyip yanar
    place(ta, vz * g * np.minimum(1, t_(1.4) / 0.03), 0.04)
    save(C, "tabela_ampul_tik_vizz", fade(ta, 0, 0.3), f"{R}: tabela kol lambası 'tık-vızz': şalter tıkı + bir kez titreyen 100 Hz ampul vızıltısı, 1,5 sn (kısık kullan, 0,15-0,25).")
    vl = lp(_vizz(12, 100) * 0.3 + hp(noise(12), 4000) * 0.01, 2200)
    save(C, "ampul_vizilti_dongu", loopable(vl, 1.0), f"{R}: çıplak ampul/tabela sürekli vızıltısı döngüsü (50 Hz şebeke, 100 Hz harmonikli). Sürekli ortam: 0,03.", loop=True)

    # --- kapı çıngırağı (yaylı pirinç dükkân zili) + kapı
    zil = np.zeros(int(1.8 * SR))
    for i, at in enumerate((0.0, 0.07, 0.15, 0.26, 0.4, 0.58)):
        f = 2350 * r.uniform(0.97, 1.03)
        place(zil, bell(f, 1.2) * (0.9 ** i) * r.uniform(0.6, 1.0), at)
    zil = hp(zil, 900)
    kap = _perde(kirp(ilk_olay(earshot("door/opening")), 0, 1.1, 0.005, 0.2), -2)
    save(C, "kapi_cingirak", D(mix(zil * 0.6, kap * 0.5), 0.15, 0.4), f"{R}: dükkân kapısı itilir + yay üstündeki pirinç zil 'çıngır-çıngır' (6 vuruş, sönerek), 1,8 sn + dükkân yankısı. Kendi sentezimiz + earshot door/opening.")

    # --- radyo: Uşşak benzeri saz ezgisi (P1'den farklı), cızırtılı, AM; döngü + kısılma
    ussak = [62, 64, 65, 67, 65, 64, 62, None, 69, 67, 65, 64, 65, 64, 62, None, 60, 62, 64, 65, 64, 62, 60, 62]
    ez = makam_ezgi(ussak, 0.36, 9.0, oktav=1)
    rad = am_radyo(ez / np.max(np.abs(ez)) * 0.7)
    save(C, "radyo_saz_dongu", D(loopable(rad, 0.8), 0.12, 0.3), f"{R}: tezgâhtaki el radyosundan cızırtılı eski saz ezgisi döngüsü (Uşşak benzeri dizi, kendi sentezimiz, AM süzgeci). Seviye 0,03.", loop=True)
    kis = rad[: int(2.0 * SR)].copy()
    tt = t_(2.0)
    kis = kis * np.clip(1 - tt / 1.4, 0, 1) ** 1.5 + bp(noise(2.0), 1500, 6000) * 0.25 * np.sin(np.pi * np.clip(tt / 2.0, 0, 1)) ** 2
    save(C, "radyo_cizirti_kisilma", fade(kis, 0, 0.3), f"{R}: ışık titremeye başlarken radyo ezgisinin cızırtıya boğulup sönmesi, 2,0 sn (vuruş 18).")

    # --- buzdolabı
    tt = t_(12)
    mot = sum((0.6 ** k) * np.sin(2 * np.pi * 50 * (k + 1) * tt + k) for k in range(6)) * 0.4 + lp(noise(12, "brown"), 300) * 0.6
    mot *= 1 + 0.05 * np.sin(2 * np.pi * 0.3 * tt)
    save(C, "buzdolabi_motor_dongu", loopable(lp(mot, 600), 1.0), f"{R}: ahşap kasalı eski buzdolabı kompresör uğultusu döngüsü. Sürekli: 0,03-0,04; karanlık aralarında (vuruş 18) tek ses, 0,06'ya kadar.", loop=True)
    rt = _tik(400, 2500, 0.01, 0.12) * 0.8 + np.sin(2 * np.pi * 70 * t_(0.12)) * np.exp(-t_(0.12) / 0.03) * 0.6
    save(C, "buzdolabi_tik", D(fade(rt, 0, 0.03), 0.2, 0.3), f"{R}: buzdolabı rölesi tek 'tık' (yaşlı Sabri yansıması anı, vuruş 11; kısık 0,2).")
    vik = np.zeros(int(0.9 * SR))
    tt = t_(0.18)
    place(vik, bp(noise(0.18), 300, 1600) * np.sin(np.pi * tt / 0.18) * 0.7 + np.sin(2 * np.pi * (180 + 500 * tt) * tt) * np.exp(-tt / 0.08) * 0.4, 0.0)
    place(vik, lp(noise(0.7, "pink"), 900) * np.exp(-t_(0.7) / 0.35) * 0.25, 0.12)
    save(C, "buzdolabi_kapak", D(vik, 0.15, 0.3), f"{R}: buzdolabı kapak lastiği 'vık' + soğuk hava üflemesi, 0,9 sn (vuruş 15).")

    # --- şişe, su, kum
    cl = earshot("bottle/clink")
    save(C, "sise_alma", D(kirp(ilk_olay(cl), 0, 0.4, 0.002, 0.1), 0.15, 0.3), f"{R}: cam şişe raftan/kasadan alınırken tıngırtı, 0,4 sn.")
    tt = t_(3.0)
    kum = np.zeros(len(tt))
    for _ in range(900):
        at = r.uniform(0, 2.9)
        place(kum, _tik(2500, 9000, 0.0015, 0.01) * r.uniform(0.05, 0.3) * np.exp(-at / 1.5), at)
    su = bp(earshot("drink/pour")[: int(3.0 * SR)], 200, 1200) * 0.15
    gird = mix(kum, su * np.exp(-tt / 1.2)[: len(su)])
    save(C, "sise_kum_girdap", fade(gird, 0.05, 0.6), f"{R}: şişedeki bulanık suda kumun girdapla çökmesi, cama sürten ince kum hışırtısı + çok kısık su çalkantısı, 3,0 sn (vuruş 16; 0,1-0,15).")
    ac = ilk_olay(earshot("can/open"))[: int(0.5 * SR)]
    tin = ilk_olay(earshot("tick/metal"))[: int(0.15 * SR)]
    pis = np.zeros(int(0.8 * SR))
    place(pis, tin * 0.6, 0.0)
    place(pis, ac * 0.8, 0.05)
    save(C, "sise_acma_piss", D(pis, 0.15, 0.3), f"{R}: tezgâh açacağıyla şişe kapağı: metal 'tın' + 'pıss', 0,8 sn (vuruş 21).")
    tok = mix(ilk_olay(earshot("knock/table"))[: int(0.2 * SR)], ilk_olay(earshot("tick/glass"))[: int(0.2 * SR)] * 0.5)
    save(C, "sise_tezgah_tok", D(fade(tok, 0, 0.05), 0.2, 0.4), f"{R}: dolu cam şişenin ahşap tezgâha konması 'tok', 0,2 sn + oda.")

    # --- ışık söner-yanar (vuruş 17-19)
    def yan():
        y = np.zeros(int(0.35 * SR))
        place(y, ilk_olay(earshot("switch/lamp"))[: int(0.08 * SR)] * 0.5, 0)
        place(y, lp(_vizz(0.3, 100), 2500) * 0.25 * np.minimum(1, t_(0.3) / 0.02), 0.01)
        return y
    save(C, "ampul_yanma_tik", D(fade(yan(), 0, 0.1), 0.15, 0.3), f"{R}: ampulün geri yanması 'tık' + vızıltı başlangıcı, 0,35 sn (her yanışta).")
    so = np.zeros(int(0.25 * SR))
    place(so, _tik(300, 1500, 0.006, 0.05) * 0.5, 0)
    place(so, lp(_vizz(0.06, 100), 2000) * 0.2 * np.linspace(1, 0, int(0.06 * SR)), 0)
    save(C, "ampul_sonme", fade(so, 0, 0.05), f"{R}: ampulün sönmesi: vızıltının kesildiği kuru 'cıt', 0,25 sn.")
    # tam dizi: senaryo 0:40-0:46,5 (17 vızz-tık; 18: 4 kez söner-yanar, karanlıklar 6-10 kare; 19 tam yanma)
    dz = np.zeros(int(6.6 * SR))
    place(dz, lp(_vizz(0.9, 100, gate_hz=18), 2500) * 0.2, 0.0)              # 17: titreme
    t = 1.0
    for kare in (7, 9, 6, 10):
        place(dz, so * 0.9, t)
        t += kare / 30
        place(dz, yan(), t)
        t += r.uniform(0.75, 0.95)
    place(dz, lp(_vizz(1.2, 100), 2500) * 0.3 * np.minimum(1, t_(1.2) / 0.01), t)   # 19: tam yanma vızıltısı
    save(C, "isik_titreme_dizi", D(fade(dz, 0.01, 0.4), 0.12, 0.3), f"{R}: vuruş 17-19 hazır ışık dizisi 6,6 sn: titreme, 4 sönüş (karanlık 7/9/6/10 kare) ve yanış, sonda tam yanma vızıltısı. Ayrı parçalar: ampul_sonme, ampul_yanma_tik.")

    # --- boyun (abartısız, kısık)
    cit = _yukle("ses/efekt/b10p2_boyun_cit.mp3")
    save(C, "boyun_citirti_kisik", kirp(lp(ilk_olay(cit), 3500), 0, 0.25, 0.002, 0.08) * 0.5, f"{R}: tek kısık eklem çıtırtısı (vuruş 14; b10p2_boyun_cit, 3,5 kHz alçak geçiren). Mikste −24 dB, 0,06 civarı.")
    cr = _perde(earshot("floor/creak", seed=5), -9)
    tt = t_(1.3)
    ger = lp(cr[: len(tt)], 1200) * np.sin(np.pi * tt / 1.3) ** 1.5
    ger += bp(noise(1.3, "pink"), 120, 700) * 0.25 * np.sin(np.pi * tt / 1.3) ** 2   # et/kas gerilmesi
    save(C, "boyun_uzama_gerilme", fade(ger, 0.1, 0.3), f"{R}: boyun uzaması: çok kısık, alçak tonlu doku/eklem gerilmesi, 1,3 sn (karanlık aralarda yalnız biri, 0,05-0,08; abartısız). earshot floor/creak -9 yt + pembe gürültü.")

    # --- depo
    def porselen(st=0, a=1.0):
        return _perde(ilk_olay(earshot("plate/ceramic")), st)[: int(0.12 * SR)] * a
    tk = np.zeros(int(2.0 * SR))
    for at, st, a in ((0.0, -3, 1.0), (0.62, -1, 0.8), (0.78, -4, 0.9)):
        place(tk, mix(porselen(st, a), ilk_olay(earshot("knock/hollow"))[: int(0.12 * SR)] * 0.5 * a), at)
    save(C, "depo_takirti", P(lp(tk, 4000), 0.35, 1.2), f"{R}: depodan düzensiz porselen-ahşap 'TAK… TAK-TAK', depo yankısı (vuruş 23). Kapalı kapı arkası: mikste 3 kHz alçak geçiren önerilir.")
    pat = mix(ilk_olay(earshot("door/slam")), np.concatenate([np.zeros(int(0.09 * SR)), ilk_olay(earshot("knock/table"))[: int(0.2 * SR)] * 0.8]))
    save(C, "depo_kapi_pat", P(kirp(pat, 0, 0.6, 0.001, 0.1), 0.3, 1.0), f"{R}: depo kapısı PAT diye açılıp duvara çarpar (çarpma + 90 ms sonra duvara vuruş), 0,6 sn + yankı (vuruş 24).")
    pg = earshot("page/turn")
    yp = np.zeros(int(2.0 * SR))
    for i, at in enumerate((0.1, 0.45, 0.9)):
        place(yp, kirp(hp(pg, 1500), 0.1 * i, 0.1 * i + 0.5, 0.02, 0.15) * (0.7 - 0.15 * i), at)
    save(C, "takvim_yaprak", D(yp, 0.15, 0.4), f"{R}: yaprak takvimden savrulup düşen 3 yaprağın hışırtısı, 2,0 sn.")
    save(C, "depo_damla", P(damla(900, 2100), 0.55, 1.6), f"{R}: depo karanlığında tek damla (vuruş 25), uzun depo yankısı.")
    ad = np.zeros(int(8.0 * SR))
    for i in range(12):
        place(ad, porselen(r.uniform(-5, -2), r.uniform(0.6, 0.9)), 0.2 + i * 0.62 + r.uniform(-0.03, 0.03))
    save(C, "cuce_adim_dongu", P(lp(ad, 5000), 0.35, 0.8, 8.0), f"{R}: lider cücenin ağır, küçük porselen adımları 'tık… tık…' (0,62 sn aralık), 8 sn, depo yankısı (vuruş 26-28; yaklaştıkça 0,15->0,35).")
    gi = _perde(earshot("floor/creak", seed=9), 9)
    save(C, "cuce_egilme_gicirti", P(kirp(hp(gi, 1500), 0.1, 0.45, 0.02, 0.1) * 0.6, 0.3, 0.6), f"{R}: lider geçerken öne eğilen cücelerin ince porselen gıcırtısı, 0,35 sn (birkaç kez, farklı anlarda).")
    sira = np.zeros(int(0.5 * SR))
    for k in range(14):
        place(sira, porselen(r.uniform(-4, 2), r.uniform(0.3, 0.6)), r.uniform(0, 0.035))
    save(C, "cuce_sira_tik", P(sira, 0.35, 1.0), f"{R}: iki sıra cücenin aynı anda bir adım geri çekilmesi: 14 porselen tık neredeyse üst üste (vuruş 34).")

    # --- tabanca
    rus = kirp(earshot("cloth/rustle", seed=4), 0.05, 0.4, 0.02, 0.08) * 0.5
    kl = ilk_olay(earshot("gun/reload"))
    kl = kl[int(0.42 * SR): int(0.62 * SR)]
    tb = np.zeros(int(0.9 * SR))
    place(tb, rus, 0)
    place(tb, _perde(kl, 3) * 0.8, 0.5)
    save(C, "tabanca_cek_klik", P(tb, 0.2, 0.5), f"{R}: palto altından minicik tabanca: kumaş hışırtısı + ince horoz 'klik', 0,9 sn (vuruş 29).")
    ex = ilk_olay(earshot("explosion/near"))
    gs = ilk_olay(earshot("gunshot/rifle"))
    tt = t_(0.6)
    gov = np.sin(2 * np.pi * (70 - 30 * tt) * tt) * np.exp(-tt / 0.18)
    bam = mix(gs[: int(1.2 * SR)] * 0.9, ex[: int(1.2 * SR)] * 0.7, gov * 1.2)
    bam = P(bam, 0.35, 1.2)
    bam = mix(bam, np.concatenate([np.zeros(int(0.15 * SR)), cinlama(4200, 4600, 1.2, 0.05, 0.6) * 0.06]))
    save(C, "tabanca_bam", fade(bam, 0, 0.3), f"{R}: minicik tabancadan boyuna göre absürt büyük BAM: tüfek + yakın patlama + 70 Hz gövde, depo yankısı, altında kısa çınlama (vuruş 30). Tepe −3 dB.")
    zn = np.zeros(int(1.6 * SR))
    for i in range(5):
        place(zn, _perde(ilk_olay(earshot("tick/metal", seed=i + 2))[: int(0.1 * SR)], r.uniform(-6, -2)) * 0.25 * (0.8 ** i), i * 0.28)
    save(C, "ampul_sallanma", D(zn, 0.15, 0.4), f"{R}: patlamadan sonra sallanan ampulün zincir/duy tıkırtısı, 1,6 sn.")

    # --- kum akışı, düşüş, anahtar
    ks = np.zeros(int(6.0 * SR))
    for _ in range(3000):
        at = r.uniform(0, 5.95)
        place(ks, _tik(1800, 8000, 0.001, 0.008) * r.uniform(0.05, 0.25), at)
    ks = mix(ks, bp(noise(6.0, "pink"), 2000, 7000) * 0.05)
    save(C, "kum_akisi_dongu", loopable(ks, 0.8), f"{R}: gömlekteki delikten akan ince kum (kum saati hışırtısı) döngüsü (vuruş 31-34; tezgâh arkasından: 0,08-0,12).", loop=True)
    pf = ilk_olay(earshot("person/fall"))
    tahta = mix(lp(pf[: int(1.0 * SR)], 1500) * 0.8, np.sin(2 * np.pi * 90 * t_(0.25)) * np.exp(-t_(0.25) / 0.06) * 0.7)
    save(C, "tahta_dusus_tok", D(fade(tahta, 0, 0.2), 0.2, 0.5), f"{R}: dizleri bükülmeden tahta gibi geriye, tezgâh arkasına düşüş 'tok', 1,0 sn (vuruş 31).")
    ky = earshot("keys/bunch", seed=2)
    save(C, "anahtar_singirti", P(kirp(ky, 0.3, 1.3, 0.03, 0.25) * 0.7, 0.2, 0.5), f"{R}: lider anahtarlığı uzatır, sallanan anahtar şıngırtısı, 1,0 sn (vuruş 33).")
    st = earshot("step/floorboard")
    ec = np.zeros(int(0.8 * SR))
    place(ec, ilk_olay(st)[: int(0.3 * SR)] * 0.8, 0)
    place(ec, ilk_olay(earshot("step/floorboard", seed=4))[: int(0.3 * SR)] * 0.7, 0.36)
    save(C, "ece_adim_tahta", D(ec, 0.15, 0.3), f"{R}: Ece'nin buzdolabına iki hızlı adımı (eski tahta döşeme), 0,8 sn (vuruş 13).")
    save(C, "yutkunma", yutkunma(0.38, 7), f"{R}: Ece'nin yakın yutkunması (vuruş 16, şişeye bakarken), 0,38 sn.")

    # --- ortamlar (0,03-0,05)
    n = int(20 * SR)
    oda = _yukle("ses/ortam/oda_tonu.mp3")
    oda = np.resize(oda, n) / (np.max(np.abs(oda)) or 1)
    sok = _yukle("ses/b16/sokak80_ortam.mp3")
    sok = lp(np.resize(sok, n), 900, 3) / (np.max(np.abs(sok)) or 1)
    ic = D(mix(oda * 0.7, sok * 0.35, np.resize(lp(mot, 600), n) * 0.25), 0.2, 0.0)
    save(C, "bakkal_ic_ortam", loopable(ic, 1.5), f"{R}: bakkal içi ortam döngüsü: oda tonu (BigSoundBank #2458 CC0) + camdan boğuk 80'ler sokak (b16/sokak80_ortam, 900 Hz alçak geçiren) + uzak buzdolabı uğultusu. 0,04.", loop=True, stereo_width=0.4)
    dep = P(mix(oda * 0.5, lp(noise(20, "brown"), 120) * 0.3), 0.5, 0.0)
    save(C, "depo_ortam", loopable(lp(dep, 2500), 1.5), f"{R}: depo içi neredeyse sessiz, büyük boş hacim tonu döngüsü (vuruş 25-34; 0,03). 'Hiçbir ses' anlarında da dijital sessizlik olmasın diye.", loop=True, stereo_width=0.5)

    # --- parça sonu (çözülmeyen alt drone, müzik değil): Almanca çağrının altında + yaşlı Sabri el sallar
    tt = t_(6.0)
    dr = (np.sin(2 * np.pi * midi(38) * tt) + 0.5 * np.sin(2 * np.pi * midi(39) * tt) + 0.3 * np.sin(2 * np.pi * midi(45) * tt)) * np.minimum(1, tt / 2.5)
    dr = lp(dr + bp(noise(6.0, "pink"), 60, 400) * 0.4, 800)
    save(C, "parca_sonu_drone", fade(dr, 0.5, 0.15), f"{R}: parça sonu C altında yükselen, ÇÖZÜLMEYEN alçak drone (D2+D#2 yarım ton sürtünmesi + A2), 6 sn; karartmada kuru kesilir (final hissi yok). 0,12-0,18.")


# ---------------------------------------------------------------- GENEL: yükselen montaj (B19 v4, kullanıcı: "hiç yükseliş yok")
def _kick(v=1.0):
    d = t_(0.35)
    return np.sin(2 * np.pi * 55 * d * (1 + 2.2 * np.exp(-d * 30))) * np.exp(-d * 11) * v


def _snare(v=1.0, d=0.22):
    tt = t_(d)
    return (hp(noise(d), 1800) * 0.8 + np.sin(2 * np.pi * 190 * tt) * 0.5) * np.exp(-tt * 24) * v


def _hat(v=0.3):
    return hp(noise(0.05), 7000) * np.exp(-t_(0.05) * 90) * v


def _crash(v=0.6, d=1.6):
    tt = t_(d)
    return hp(noise(d), 4500) * np.exp(-tt * 2.6) * v


def _pluck(f, v=0.5, d=0.32):
    tt = t_(d)
    x = (sg.sawtooth(2 * np.pi * f * tt) * 0.6 + np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 13)
    return lp(x, 2600) * v


def montaj_yukselis(sure, vurgular, bpm0=112, bpm1=168, kok=50, rulo=1.4):
    """Genel yükselen montaj müziği: tempo bpm0->bpm1 hızlanır; her `vurgular` zamanında (kesme) kick+zil vurgusu
    ve ostinato yarım ton yükselir (kesmeye oturan modülasyon); son `rulo` sn trampet rulosu kreşendo + gürültü yükselişi;
    sonda KURU kesilir (ardından sessizlik bırakılır: şaka/vuruş sessizlikte oturur). Döner: mono dizi."""
    buf = np.zeros(int(sure * SR) + SR)
    # 8'lik vuruş zamanları (tempo doğrusal artar)
    zam, faz, t, dt = [], 0.0, 0.0, 0.001
    while t < sure - rulo:
        bpm = bpm0 + (bpm1 - bpm0) * t / sure
        faz += dt * bpm / 60 * 2
        if faz >= len(zam):
            zam.append(t)
        t += dt
    ost = [0, 3, 7, 3, 10, 7, 3, 5]
    for i, tt in enumerate(zam):
        kaydir = sum(1 for v in vurgular if v <= tt)
        g = 0.55 + 0.45 * tt / sure                         # genel kreşendo
        if i % 4 == 0:
            place(buf, _kick(0.8 * g), tt)
        if i % 4 == 2:
            place(buf, _snare(0.45 * g), tt)
        place(buf, _hat(0.22 * g), tt)
        place(buf, _pluck(midi(kok + kaydir + ost[i % 8]), 0.42 * g), tt)
    # vurgular: kesmelerde kick + kısa zil + alçak dize
    for v in vurgular:
        place(buf, _kick(1.0), v)
        place(buf, _crash(0.28, 0.9), v)
    # son rulo: 16'lık -> 32'lik, kreşendo + yükselen gürültü
    r0 = sure - rulo
    n = 0
    tt = r0
    while tt < sure - 0.02:
        a = (tt - r0) / rulo
        place(buf, _snare(0.25 + 0.75 * a, 0.12), tt)
        tt += 0.09 - 0.06 * a
        n += 1
    sw = noise(rulo)
    tr = t_(rulo)
    sweep = np.zeros_like(sw)
    for k in range(8):                                  # parça parça yükselen bant geçiren
        a0, a1 = int(len(sw) * k / 8), int(len(sw) * (k + 1) / 8)
        sweep[a0:a1] = bp(sw, 400 * 1.45 ** k, 900 * 1.45 ** k)[a0:a1]
    place(buf, sweep * (tr / rulo) ** 2 * 0.5, r0)
    buf = reverb(buf, 0.9, 0.12)
    buf = buf[: int(sure * SR)]
    buf[-int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))   # kuru kesme
    return buf


def montaj_vurus():
    """Genel: 'ta-daa' vuruşu (majör akor üflemeli + kick + zil), 2 sn."""
    d = 2.0
    tt = t_(d)
    ak = sum(sg.sawtooth(2 * np.pi * midi(n) * tt * (1 + 0.002 * j)) for j, n in enumerate((50, 57, 62, 66, 69)))
    ak = lp(ak, 3200) * np.minimum(1, tt / 0.015) * np.exp(-tt * 1.6) * 0.35
    return reverb(mix(ak, _kick(1.0), _crash(0.5, 2.0)), 1.4, 0.2)


def m_montaj_b19():
    # 724-20 dönüşüm montajı: SH+0,3 (85,583) -> SL+0,85 (95,933); kesmeler SI, SJ0, SJ, SK, SKM, SK2, SL
    b = 85.583
    v = [x - b for x in (87.283, 88.883, 90.283, 91.583, 93.183, 94.133, 95.083)]
    save("muzik", "montaj_yukselis_b19", montaj_yukselis(95.933 - b, v), "GENEL montaj_yukselis() ile: B19 dönüşüm montajı, 112->168 bpm, kesmelere oturan vurgular, yarım ton yükselen ostinato, sonda trampet rulosu + kuru kesme (10,35 sn).", stereo_width=0.35)
    save("muzik", "montaj_tada", montaj_vurus(), "GENEL montaj_vurus(): ta-daa majör akor vuruşu + kick + zil (2 sn). Montaj sonrası sessizliğin ardından.")


if __name__ == "__main__":
    want = set(sys.argv[1:])
    jobs = {
        "muzik": [m_huzunlu_piyano, m_gerilim, m_gizem, m_umut, m_romantik, m_aksiyon, m_hafif, m_jenerik, m_cliffhanger, m_b10p2],
        "ortam": [a_all],
        "efekt": [e_all, e_b10p2, e_b10p2_ense],
        "b16": [e_b16p1],
        "b16p2": [e_b16p2],
        "montaj": [m_montaj_b19],
    }
    cat_path = os.path.join(OUT, "katalog.json")
    if os.path.exists(cat_path):
        CATALOG.update(json.load(open(cat_path, encoding="utf-8")))
    for group, fns in jobs.items():
        for fn in fns:
            if want and fn.__name__ not in want and group not in want:
                continue
            fn()
    json.dump(dict(sorted(CATALOG.items())), open(cat_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Katalog:", len(CATALOG), "ses")
