"""7/24 B14 ek parça (15 sn): Ece yüzünü kapatmış, önceki bölümlerin sesleri etrafını sarar (ücretsiz: eski kayıtlar).

Kullanım: python3 tools/b15_ek_ses.py <ham_video.mp4> <cikis.mp4>
Pan kuralı (kullanıcı düzeltmesi, 3 Aralık 2026): pan -1 = İZLEYİCİNİN solu = sol kanal; ekranda solda olan sol hoparlörden gelir (ayna DEĞİL).
"Ense" sesleri: yakın, kuru, sert pan + kulaklar arası gecikme (ITD); uzak sesler: kısık, alçak geçiren + yankı.
"""
import subprocess
import sys

import numpy as np

SR = 48000
V = "public/voice/"
DUR = 15.0


def oku(yol, a=0.0, b=None):
    x = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(x, np.float32).copy()
    x = x[int(a * SR): int(b * SR) if b else None]
    n = int(0.015 * SR)                      # tık olmasın: kenar yumuşatma
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    r = np.sqrt(np.mean(x ** 2)) + 1e-9
    return x * (0.1 / r)                     # ~-20 dB RMS


rng = np.random.default_rng(1415)
IR = rng.standard_normal(int(0.9 * SR)) * np.exp(-np.linspace(0, 7, int(0.9 * SR)))   # backrooms yankısı (geniş, boş)
IR /= np.sqrt(np.sum(IR ** 2))


def alcak(x, k):
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):                  # tek kutuplu alçak geçiren (kısa klipler, yeterince hızlı)
        acc += k * (x[i] - acc)
        y[i] = acc
    return y


def yerlestir(mix, t, x, pan, mesafe):
    """mesafe: 'ense' (yakın fısıltı), 'orta', 'uzak'"""
    if mesafe == "uzak":
        x = alcak(x, 0.25)
        y = np.convolve(x, IR)[: len(x) + int(0.6 * SR)]
        x = 0.45 * np.pad(x, (0, len(y) - len(x))) + 0.55 * y
        g = 0.32
    elif mesafe == "orta":
        x = 0.8 * np.pad(x, (0, int(0.4 * SR))) + 0.25 * np.convolve(x, IR)[: len(x) + int(0.4 * SR)]
        g = 0.55
    else:
        g = 0.85
    a = (pan + 1) * np.pi / 4                # sabit güç: pan -1 -> yalnız SOL
    L, R = np.cos(a) * x * g, np.sin(a) * x * g
    itd = int(abs(pan) * 0.0006 * SR) if mesafe == "ense" else 0
    if itd:                                  # uzak kulağa ses biraz geç varır
        if pan < 0:
            R = np.concatenate([np.zeros(itd), R])[: len(R)]
        else:
            L = np.concatenate([np.zeros(itd), L])[: len(L)]
    i = int(t * SR)
    j = min(len(mix), i + len(L))
    mix[i:j, 0] += L[: j - i]
    mix[i:j, 1] += R[: j - i]


# (zaman, dosya, başla, bitir, pan, mesafe)  — 1-2 kelime parçalar
SAB = V + "724-01/c_08.mp3"                  # Sabri: "Ece! Kızım,"
KIZ = V + "724-02-p1/c_03.mp3"               # kız: "Ablaaa, bu çukulatadan alabilir miyimm?"
BEZ = V + "724-09-p1/Y1d_01.mp3"             # yaratık: "Sayın bezmenler"
ELF = V + "724-10-p2-ses/B_09.mp3"           # Elif: "...tatlım."
ELF2 = V + "724-10-p1-ses/A_03.mp3"          # Elif: "Merakını gidereyim, tatlım."
ELF3 = V + "724-10-p2-ses/B_17.mp3"          # "Sıra sende."
MRT = V + "724-10-p2-ses/B_13k.mp3"          # Mert: "E... ce..."
MRT2 = V + "724-11-p3-ses/J_01_eko.mp3"      # Mert: "Beni neden öldürdün Ece.."
YAR = V + "724-09-p3b/B_19.mp3"              # yaratık: "Lütfen... onu bana geri verin."
BOR = V + "724-09-p3/A1_08.mp3"              # "Borcunuzu ödeyin."
MIS = V + "724-09-p3b/B_05.mp3"              # "Misafir başına elli bin."
ALO = V + "724-10-p2-ses/B_15.mp3"           # "Al onu!"
ANN = [V + f"724-05-p2-ses/a{i}_01.mp3" for i in range(1, 9)]   # "Kızım…" fısıltıları

OLAY = [
    (0.6, ANN[0], 0, None, -0.85, "ense"),
    (1.7, SAB, 0.0, 1.45, 0.6, "orta"),
    (2.9, KIZ, 0.0, 0.95, -0.35, "uzak"),
    (3.7, ANN[2], 0, None, 0.9, "ense"),
    (4.5, BEZ, 0.2, 1.35, 0.25, "orta"),
    (5.4, ELF, 1.42, 2.35, -0.95, "ense"),
    (6.1, MRT, 0.55, 2.1, 0.5, "uzak"),
    (6.8, KIZ, 1.2, 3.3, 0.8, "orta"),
    (7.4, YAR, 0, None, -0.55, "orta"),
    (8.0, MRT2, 0, None, 0.1, "ense"),
    (8.6, SAB, 0.85, 1.45, -0.75, "orta"),
    (9.0, ELF3, 0, None, 0.92, "ense"),
    (9.4, BOR, 0.0, 1.45, -0.2, "uzak"),
    (9.9, ANN[4], 0, None, -0.9, "ense"),
    (10.3, ELF2, 0, None, 0.5, "orta"),
    (10.7, MIS, 0, None, -0.6, "uzak"),
    (11.1, BEZ, 0.2, 1.35, 0.85, "ense"),
    (11.4, KIZ, 0.0, 0.95, -0.9, "ense"),
    (11.7, SAB, 0.0, 0.75, 0.3, "orta"),
    (12.0, ANN[6], 0, None, 0.0, "ense"),
    (12.25, ALO, 0, None, -0.4, "orta"),
    (12.45, MRT, 0.55, 2.1, 0.7, "ense"),
    (12.6, ANN[1], 0, None, -0.8, "ense"),
    (12.75, ELF, 1.42, 2.35, 0.95, "ense"),
    (12.9, ANN[3], 0, None, 0.8, "ense"),
    (13.05, YAR, 0, 1.2, -0.3, "uzak"),
    (13.2, ANN[5], 0, None, -0.6, "ense"),
    (13.35, SAB, 0.85, 1.45, 0.45, "ense"),
    (13.5, ANN[7], 0, None, 0.2, "ense"),
]
SUS = 14.3                                   # sesler aniden kesilir (sessizlik vurgusu); ortam sürer

mix = np.zeros((int(DUR * SR) + SR, 2), np.float32)
for t, f, a, b, pan, m in OLAY:
    x = oku(f, a, b) * (0.75 + 0.35 * t / SUS)   # baskı giderek artar
    yerlestir(mix, t, x, pan, m)
n = int(SUS * SR)
mix[n:] = 0
mix[n - int(0.01 * SR): n] *= np.linspace(1, 0, int(0.01 * SR))[:, None]
mix = mix[: int(DUR * SR)]

ham, cikis = sys.argv[1], sys.argv[2]
ort = subprocess.run(["ffmpeg", "-v", "error", "-i", ham, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
ort = np.frombuffer(ort, np.float32).reshape(-1, 2).copy()
m = min(len(ort), len(mix))
top = ort[:m] + mix[:m] * 0.9
top /= max(1.0, np.abs(top).max() / 0.95)
open("/tmp/claude-0/-home-user-Dizi/e5ae3736-a96e-5070-be70-d400c8f2090e/scratchpad/ek_ses.f32", "wb").write(top.astype(np.float32).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ham, "-f", "f32le", "-ar", str(SR), "-ac", "2",
                "-i", "/tmp/claude-0/-home-user-Dizi/e5ae3736-a96e-5070-be70-d400c8f2090e/scratchpad/ek_ses.f32",
                "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=192000,alimiter=limit=0.72:level=false:attack=1:release=80,aresample=48000",
                "-c:a", "aac", "-b:a", "192k", cikis], check=True)
print("tamam", cikis)
