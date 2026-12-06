"""B14 (724-15) ücretsiz ses işleme: kalabalık "HUH!" narası (5 ElevenLabs sesi x 4 perde kopyası) + liderin nutkuna depo yankısı ve sertlik.
Kullanım: /opt/tts/venv/bin/python tools/b15_ses.py   (çıktılar public/voice/724-15-ses/ ve public/ses/efekt/)"""
import os
import subprocess
import numpy as np
import librosa
import soundfile as sf

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
V2 = f"{K}/public/voice/724-15-ses2"
rng = np.random.default_rng(1415)


def yukle(f):
    y, _ = librosa.load(f, sr=SR, mono=True)
    return y


def ir(sure, dusus, on=0.012, yogun=1.0):
    """Sentetik oda tepkisi: erken yansımalar + üstel kuyruk (beton depo)."""
    n = int(SR * sure)
    t = np.arange(n) / SR
    h = rng.standard_normal(n) * np.exp(-t / dusus) * 0.35 * yogun
    for d, g in [(on, 0.5), (on * 1.9, 0.33), (on * 3.1, 0.22), (on * 4.6, 0.15)]:
        h[int(d * SR)] += g
    h[0] = 1.0
    return h / np.abs(h).sum() * 6


def baslangic(y):
    i = np.argmax(np.abs(y) > 0.08 * np.abs(y).max())
    return y[max(0, i - int(0.01 * SR)):]


def mp3(y, yol, ekstra=None):
    y = y / (np.abs(y).max() + 1e-9) * 0.89
    tmp = yol + ".wav"
    sf.write(tmp, y.astype(np.float32), SR)
    cmd = ["ffmpeg", "-y", "-v", "quiet", "-i", tmp]
    if ekstra:
        cmd += ["-af", ekstra]
    subprocess.run(cmd + ["-b:a", "192k", yol], check=True)
    os.remove(tmp)


# ---------------- kalabalık nara: 5 ses x 4 perde, birlikte ama kusursuz değil (insan gibi)
kaynak = [baslangic(yukle(f"{V2}/A_0{i}.mp3")) for i in range(3, 8)]
L = int(SR * 1.9)
nara = np.zeros(L)
for y in kaynak:
    for k in range(4):
        st = rng.uniform(1.5, 5.5)                              # cüceler küçük: perde biraz yukarı
        z = librosa.effects.pitch_shift(y, sr=SR, n_steps=st)
        z = librosa.effects.time_stretch(z, rate=rng.uniform(0.92, 1.12))
        o = int(SR * abs(rng.normal(0.0, 0.018)))               # ~18 ms dağılım: organize ama mekanik değil
        g = rng.uniform(0.45, 1.0)
        n = min(len(z), L - o)
        nara[o:o + n] += z[:n] * g
nara = np.tanh(nara / np.abs(nara).max() * 1.6)               # hafif doygunluk: tek ağızdan gür nara
nara = np.convolve(nara, ir(1.4, 0.35), mode="full")[:L]
mp3(nara, f"{K}/public/ses/efekt/b15_huh_nara.mp3", "highpass=f=90,lowpass=f=9000")

# ---------------- nutuk: sertlik (kompresyon + hafif doygunluk + 2,5 kHz varlık) + depo yankısı
y = yukle(f"{K}/public/voice/724-15-ses/A_04.mp3")
pad = np.concatenate([y, np.zeros(int(SR * 0.9))])
kuru = np.tanh(pad * 2.2) / np.tanh(2.2)
islak = np.convolve(kuru, ir(1.6, 0.42), mode="full")[:len(pad)]
mp3(kuru * 0.8 + islak * 0.38, f"{K}/public/voice/724-15-ses/A_04_sert.mp3",
    "acompressor=threshold=-18dB:ratio=4:attack=5:release=80,equalizer=f=2600:t=q:w=1.2:g=3,equalizer=f=180:t=q:w=1:g=2,highpass=f=70")
print("tamam: efekt/b15_huh_nara.mp3, 724-15-ses/A_04_sert.mp3")
