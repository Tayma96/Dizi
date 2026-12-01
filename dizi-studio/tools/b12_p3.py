"""7/24 Bölüm 11 (yeni; dosyalar 724-12-*), Parça 3 (kullanıcının metni AYNEN: bolumler.md "Parça 3"; doğaçlama serbest) — görüntü yönetmeni sürümü (v2).
Senarist yardımcısı notları: docs/diziler/724/b11-p3-senarist.md. Kullanıcı kararları: Ece hasta önlüğü + bileklik + serum; canavar gözü yuvarlak sarı;
kapanış B (raydaki halka kendi kendine sallanır); ~40 sn.
Rüya (POV, 2D): uyanış (kirpik arası, iki ağır kırpma) -> ayak ucu, saat 03:07 (saniye kolu donuk) -> anne koltukta Ece'nin elini tutarak uyuyor,
"Anne..." -> bip ve oda sesi kesilir (alarmsız düz çizgi = rüya ipucu), Ece'nin kendi kalbi -> "Noluyor?" -> göğsündeki kabloyu yoklar ->
"Anne! Anne!" (sarsar; annenin eli daha sıkı kavrar) -> kapıya (altından ışık yok) "Kimse yok mu?!" (yankı) -> hemşire çağırma düğmesi
(ışık yok), kalkmaya yeltenir, serum hattı kolunu çeker -> uzaktan tek "tak" -> baş isteksizce perdeye döner, gergin kırpma ->
GERÇEKÇİ k2: boş perde altı, toynaklar sağdan düzensiz girer, burun soluması -> 2D tepki 1 -> k2: toynaklar ilerler, kabarma adımlarla
ilerler, halkalar şıngırdar -> 2D tepki 2 (annenin elini sıkar, nefesini tutar) -> k3: gri parmaklar kenarı kavrar, halkalar tek tek kayar,
aralık açılır, sarı göz bakar, karanlığa çekilir (sahte rahatlama) -> k4 atılma + rüya çığlığı (yankılı) -> 2D UYANIŞ: çığlık kuru oda sesine
taşar, dirseklere kalkar; gerçek monitör hızlı öter + sarı alarm; anne elin sıkılması ve çığlıkla uyanır, bir an şaşkın, yatağın kenarına
oturur, sarılır "Bir şey yok kızım, buradayım, tamam." -> Ece kaskatı, sonra çözülür; koridordan hemşire adımları -> Ece'nin gözleri perdeye
-> perde: etek boş, raydaki halka kendi kendine hafifçe sallanır -> Ece'nin gözleri.
Önce: python3 tools/b12_p3_ses.py, sonra bu betik; render sonrası: bash tools/b12_p3_son.sh
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-12-p3"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-12-p3-ses/manifest.json"))
SEC = {"E1": "A_01", "E2": "A_04", "E3": "A_05", "E4": "A_08", "A1": "A_10"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"E1": "ece_sivil", "E2": "ece_sivil", "E3": "ece_sivil", "E4": "ece_sivil", "A1": "anne724"}
LABEL = {"E1": "ECE", "E2": "ECE", "E3": "ECE", "E4": "ECE", "A1": "ANNE"}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"E1": 3.6, "E2": 8.0, "E3": 10.8, "E4": 13.6, "A1": 35.0}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 40.8


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])


def konus(rs):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in rs]


def kesme(liste, t, a, b=None, t1=None):
    if liste:
        liste.append([R3(t - 0.004)] + liste[-1][1:])
    liste.append([R3(t)] + list(a))
    if b:
        liste.append([R3(t1 - 0.004)] + list(b))


T_K2, T_T1, T_K2B, T_T2, T_K3, T_K4, T_UY = 18.55, 21.6, 22.9, 25.8, 27.0, 32.2, 32.75
T_GOZ, T_PERDE, T_SON2 = 38.6, 39.2, 40.2
KUR = [[0, "povOda"], [T_K2, "k2"], [T_T1, "tepki"], [T_K2B, "k2"], [T_T2, "tepki"], [T_K3, "k3"], [T_K4, "k4"], [T_UY, "uyanis"],
       [T_PERDE, "perdeSon"], [T_SON2, "uyanis"]]

# ---------------- ses zamanları (görüntüyle ortak)
DUR = 6.6                                                     # rüyada monitörün ritmi durur
BIP = [R3(i * 0.93) for i in range(8) if i * 0.93 < DUR]
t, ara, BIP2 = T_UY + 0.05, 0.42, []
while t < SON:
    BIP2.append(R3(t))
    t += ara
    ara = min(0.74, ara * 1.035)
TAK_UZAK = 17.1
TAKLAR = [(19.15, 1.0), (19.9, 0.55), (20.3, 0.8), (23.6, 0.9), (24.5, 0.85)]   # (zaman, şiddet): düzensiz
SURT = 24.1                                                   # toynak zeminde sürtünür
KALP = []
t, ara = 7.2, 0.95
while t < T_K4:
    KALP.append(R3(t))
    t += ara
    ara = max(0.42, ara * (0.985 if t < 17 else 0.97))
HALKA = [28.55, 28.85, 29.2, 29.5, 29.85]                     # halkalar tek tek kayar

# ================= POV (2D)
POV = [[0, 560, 520, 1.0], [0.6, 560, 540, 1.0], [2.6, 560, 1120, 0.95], [3.1, 570, 1130, 0.95], [3.9, 1480, 1380, 1.02], [6.95, 1490, 1390, 1.03],
       [7.15, 1470, 1300, 1.03], [7.6, 1230, 420, 1.05], [9.3, 1235, 430, 1.06], [9.8, 640, 2260, 1.0], [10.3, 650, 2270, 1.0],
       [10.75, 1500, 1450, 1.0], [12.7, 1505, 1455, 1.0], [13.3, 60, 900, 0.92], [15.2, 30, 860, 0.98],
       [15.6, 160, 1720, 1.0], [16.4, 170, 1730, 1.0], [16.6, 170, 1640, 1.0], [16.8, 170, 1760, 1.0], [17.25, 60, 1200, 0.97],
       [18.45, -820, 1300, 1.0], [T_K2, -850, 1300, 1.0]]
KAPAK = [[0, 0.34], [0.25, 0.38], [0.7, 0.55], [0.9, 0.08], [1.1, 0.5], [1.7, 0.75], [2.2, 0.12], [2.45, 0.85], [3.0, 0.95], [5.0, 0.95], [5.06, 0], [5.14, 0], [5.24, 0.97],
         [9.9, 0.97], [9.96, 0], [10.04, 0], [10.14, 1.0], [12.7, 1.0], [13.3, 1.05], [15.25, 1.05], [15.31, 0], [15.38, 0], [15.48, 1.05], [17.1, 1.05], [17.15, 1.12], [18.4, 1.12], [18.47, 0], [T_K2, 0], [T_K2 + 0.08, 1.12],
         [SON, 1.12]]
ANNE_P = {"id": "anne724", "yay": 1, "dogalKol": True, "oje": "#e8b8a0", "yer": [[0, 1700, 2520, 1720]], "goz": [[0, 1]], "kirpmaz": [[0, 99]],
          "duygu": [[0, "notr"]], "nefes": [[0, 0.7]],
          "tilt": [[0, 15], [10.9, 15], [11.1, 7], [11.3, 18], [11.55, 6], [11.8, 17], [12.1, 8], [12.4, 16], [12.8, 14]],
          "bak": [[0, 0.1, 0.7, 0.08]],
          "elL": [[0, 1452, 1712], [10.9, 1452, 1712], [11.1, 1470, 1724], [11.3, 1440, 1704], [11.55, 1470, 1724], [11.8, 1442, 1706], [12.1, 1466, 1720], [12.8, 1446, 1716]],
          "elR": [[0, 1860, 1850]], "elPozL": [[0, "tut"]], "elPozR": [[0, "acik"]]}
POV_P = {"solEl": [[0, 300, 2900, 0], [9.5, 300, 2900, 0], [9.85, 700, 2560, 1], [10.25, 660, 2590, 1], [10.5, 300, 2900, 0], [10.85, 1480, 1600, 1], [12.7, 1480, 1600, 1],
                   [13.1, 400, 2900, 0], [15.4, 300, 2900, 0], [15.65, 170, 2280, 1], [16.4, 170, 2280, 1], [16.65, 260, 2160, 1], [16.85, 180, 2330, 1], [17.4, 300, 2900, 0]],
         "sagEl": [[0, 1430, 1730], [3.9, 1430, 1730], [4.4, 1424, 1722], [4.7, 1434, 1734], [5.0, 1424, 1722], [5.3, 1432, 1732], [10.9, 1430, 1730], [11.1, 1446, 1740],
                   [11.3, 1420, 1722], [11.55, 1446, 1740], [11.8, 1422, 1724], [12.1, 1440, 1736], [12.8, 1436, 1734]],
         "sarsVar": [[0, 0], [10.85, 0], [10.95, 1], [12.6, 1], [12.8, 0]], "dalgin": [[0, 1]],
         "kumanda": [[0, 160, 2330, 1]], "kumBas": [[15.7, 0], [15.76, 1], [15.9, 0], [16.08, 0], [16.13, 1], [16.32, 0]],
         "serumGer": [[0, 0], [16.5, 0], [16.65, 1], [16.9, 0.2]]}

# ================= GERÇEKÇİ k2
K2C = [[T_K2, 560, 1210, 1.24], [T_T1, 548, 1196, 1.29]]
kesme(K2C, T_K2B, (545, 1150, 1.27), (500, 900, 1.2), T_T2)
TOY = [[0, 450, 0, 420, 0], [18.9, 450, 0, 420, 0], [19.05, 450, 0, 300, 1], [19.15, 450, 0, 210, 0], [19.7, 450, 0, 210, 0], [19.82, 360, 0.6, 210, 0], [19.9, 300, 0, 210, 0],
       [20.2, 300, 0, 210, 0], [20.25, 300, 0, 120, 0.7], [20.3, 300, 0, 30, 0], [20.85, 300, 0, 30, 0], [20.95, 150, 0.4, 30, 0], [21.05, 40, 0, 30, 0],
       [23.4, 40, 0, 30, 0], [23.52, 40, 0, -50, 1], [23.6, 40, 0, -110, 0], [24.0, 40, 0, -110, 0], [24.1, -20, 0.1, -110, 0], [24.25, -60, 0, -110, 0],
       [24.38, -100, 0.8, -110, 0], [24.5, -150, 0, -110, 0]]
KABAR = [[0, 0], [23.0, 0], [23.4, 0.55], [23.8, 0.85], [24.5, 1.0], [25.2, 0.9], [T_T2, 0.7]]
KABAR_YER = [[23.0, 600, 800], [24.6, 420, 790], [T_T2, 400, 790]]
FISIK = [[T_K2, 0.82], [19.0, 1.0], [25.0, 0.9]]
# ================= GERÇEKÇİ k3
K3C = [[T_K3, 540, 980, 1.06], [29.9, 525, 800, 1.16], [31.2, 505, 650, 1.32], [T_K4, 500, 640, 1.36]]
PANEL = [[T_K3, 130], [28.5, 130], [28.55, 118], [28.85, 100], [29.2, 72], [29.5, 46], [29.85, 12], [30.0, 0]]
ELG = [[T_K3, 0], [27.25, 0], [28.0, 1]]
GOZCEK = [[0, 0], [31.2, 0], [31.8, 1]]
# ================= TEPKİ (2D, ayak ucundan, rüya rengi)
ECE_T = {"id": "ece_hasta724", "yay": 1, "dogalKol": True, "onKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]],
         "yer": [[0, 560, 1930, 1150]], "duygu": [[0, "korkmus"]], "gozSok": [[0, 0.55], [T_T2, 0.7]], "kirpmaz": [[0, 99]], "nefes": [[0, 3.2], [T_T2 + 0.5, 0.2]],
         "bak": [[0, 0.85, 0.05, 0.55], [T_T2, 0.8, 0.05, 0.5]], "tilt": [[0, 3]], "yutkun": [[0, 0], [22.15, 0], [22.6, 1]],
         "parilti": [[0, 0, 0], [T_T2 + 0.4, 0, 0], [T_T2 + 0.9, 1, 1]],
         "elL": [[0, 430, 1340], [T_T2, 300, 1340]], "elR": [[0, 660, 1350], [21.9, 660, 1350], [22.3, 620, 1290], [T_T2, 660, 1350]],
         "elPozL": [[0, "tut"]], "elPozR": [[0, "tut"]]}
ANNE_T = {"id": "anne724", "yay": 1, "dogalKol": True, "oje": "#e8b8a0", "yer": [[0, 50, 2120, 1180]], "otur": [[0, 99]], "goz": [[0, 1]], "kirpmaz": [[0, 99]],
          "duygu": [[0, "notr"]], "tilt": [[0, 16]], "nefes": [[0, 0.7]], "bak": [[0, 0.1, 0.6, 0.05]],
          "elR": [[0, 285, 1340]], "elL": [[0, 0, 1700]], "elPozR": [[0, "tut"]]}
TEP = [[T_T1, 600, 990, 1.85], [T_K2B, 600, 980, 1.92]]
kesme(TEP, T_T2, (430, 1120, 1.45), (440, 1100, 1.55), T_K3)

# ================= UYANIŞ (2D, ayak ucundan)
ECE_U = {"id": "ece_hasta724", "yay": 1, "dogalKol": True, "onKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]],
         "yer": [[0, 550, 1930, 1150], [T_UY, 550, 1930, 1150], [T_UY + 0.35, 550, 1735, 1150], [T_UY + 0.6, 550, 1752, 1150], [34.0, 550, 1745, 1150], [34.5, 528, 1750, 1150]],
         "egil": [[0, 0], [T_UY, -10], [T_UY + 0.4, 3], [T_UY + 0.7, 0], [34.0, 0], [34.5, -5]],
         "duygu": [[0, "dehset"], [34.1, "korkmus"], [37.0, "agliyor"]], "gozSok": [[0, 0.85], [34.0, 0.85], [34.8, 0.55], [37.0, 0.2]],
         "tears": [[0, 0], [37.0, 0], [37.6, 0.16]], "parilti": [[0, 0, 0], [35.5, 0, 0], [36.2, 1, 1]], "nefes": [[0, 4.0], [35.0, 3.4], [37.0, 2.8], [39.0, 2.2]],
         "agzi": [[34.1, 34.9]], "kirpmaz": [[0, 35.8]],
         "bak": [[0, 0.0, 0.05, 0.0], [T_UY + 0.4, 0.85, 0.0, 0.55], [33.7, -0.2, -0.2, 0.0], [34.1, -0.6, 0.1, -0.4], [35.0, 0.7, 0.05, 0.45], [37.0, -0.3, 0.2, -0.2],
                 [37.9, 0.2, 0.0, 0.1], [38.2, -0.3, 0.15, -0.2], [38.75, 0.88, 0.05, 0.57], [SON, 0.9, 0.05, 0.58]],
         "tilt": [[0, 0], [T_UY + 0.4, 3], [34.5, -14], [37.0, -16], [38.6, -10]],
         "elL": [[0, 420, 1280], [T_UY + 0.3, 420, 1300], [34.0, 420, 1300], [34.5, 380, 1150], [37.5, 384, 1160]],
         "elR": [[0, 680, 1280], [T_UY + 0.3, 690, 1300], [34.0, 690, 1300], [34.5, 610, 1270]],
         "elPozL": [[0, "tut"]], "elPozR": [[0, "tut"]]}
ANNE_U = {"id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "oje": "#e8b8a0",
          "yer": [[0, 50, 2120, 1180], [33.55, 50, 2120, 1180], [33.75, 60, 1960, 1200], [34.15, 280, 1900, 1330], [34.6, 290, 1900, 1330]],
          "otur": [[0, 33.6]], "yuru": [[33.75, 34.15]],
          "goz": [[0, 1], [32.92, 1], [33.0, 0], [36.9, 0], [37.05, 0.85], [37.3, 0.85], [37.45, 0]],
          "gozSok": [[0, 0], [32.98, 0], [33.04, 1.0], [33.5, 0.6], [34.4, 0.2], [35.0, 0]],
          "duygu": [[0, "notr"], [33.0, "saskin"], [33.45, "korkmus"], [34.4, "uzgun"]], "nefes": [[0, 0.8], [33.0, 3.0], [35.0, 1.6]],
          "tilt": [[0, 16], [33.0, 2], [34.4, 14], [35.0, 17], [38, 15]],
          "bak": [[0, 0.1, 0.6, 0.05], [33.05, -0.5, -0.2, -0.3], [33.25, 0.4, -0.3, 0.2], [33.45, 0.8, -0.1, 0.55], [34.4, 0.7, 0.15, 0.5], [37.0, 0.6, 0.25, 0.45]],
          "elL": [[0, 10, 1500], [33.55, 10, 1500], [34.15, 200, 1300], [34.5, 440, 1230], [35.4, 440, 1230], [36.0, 452, 1200], [36.6, 440, 1230], [37.2, 452, 1200], [37.8, 440, 1230]],
          "elR": [[0, 285, 1340], [32.9, 285, 1340], [33.05, 300, 1350], [33.55, 120, 1520], [34.15, 360, 1300], [34.5, 570, 1060]],
          "elPozL": [[0, "acik"]], "elPozR": [[0, "tut"], [33.1, "acik"]], "konus": konus(["A1"])}
UYC = [[T_UY, 440, 1160, 1.02], [34.3, 450, 1150, 1.06]]
kesme(UYC, 34.3, (440, 1010, 1.42), (470, 970, 1.6), T_GOZ)
kesme(UYC, T_GOZ, (560, 820, 2.25), (565, 815, 2.35), T_PERDE)
kesme(UYC, T_SON2, (585, 790, 2.6), (590, 786, 2.75), SON)
PSON = [[T_PERDE, 540, 980, 1.0], [T_SON2, 560, 900, 1.06]]

CAM = {"povOda": POV, "k2": K2C, "tepki": TEP, "k3": K3C, "k4": [[T_K4, 540, 960, 1.0]], "uyanis": UYC, "perdeSon": PSON}
ORTAK = {"kurgu": KUR, "cam": CAM, "titre": {"povOda": 2.0, "k2": 3.5, "tepki": 2.2, "k3": 2.8, "k4": 0, "uyanis": 1.6, "perdeSon": 0.6},
         "roll": {"povOda": [[0, -5], [2.6, -2], [12.7, -1], [13.3, 1.5], [17.1, 0], [18.45, -4]], "k2": [[T_K2, 3], [19.0, 1], [21, -0.6], [25.8, 0.5]],
                  "k3": [[T_K3, -0.6], [T_K4, 0.4]]},
         "sars": [[0, 0], [16.62, 0], [16.66, 0.08], [16.8, 0], [T_UY, 0], [T_UY + 0.04, 0.28], [T_UY + 0.45, 0]],
         "kapak3": KAPAK,
         "bulanik": [[0, 9], [1.0, 6], [2.2, 3], [3.0, 0.8], [18.3, 0.8], [18.47, 4], [T_K2, 6], [T_K2 + 0.3, 0.6], [T_K4, 0.6], [T_K4 + 0.01, 0]],
         "nefesSal": [[0, 6], [12.7, 6], [13.3, 12], [17.1, 4], [18.4, 6], [T_K2, 14], [25.8, 16], [27.0, 6], [29.9, 2], [T_K4, 2], [T_UY, 0]],
         "nefesHiz": [[0, 1.4], [12.7, 2.6], [17.1, 1.2], [18.5, 3.4], [27.0, 1.0]],
         "gren": [[0, 0.18], [T_K2 - 0.01, 0.18], [T_K2, 0.32], [T_UY - 0.01, 0.32], [T_UY, 0.06], [SON, 0.06]],
         "bipler3": BIP + BIP2, "ritimDur": [DUR, T_UY], **POV_P,
         "toynak": TOY, "kabar": KABAR, "kabarYer": KABAR_YER, "fotoIsik": FISIK, "fotoIsik3": [[T_K3, 0.9], [30.0, 1.0], [31.8, 0.85]],
         "panelKay": PANEL, "elGor": ELG, "gozCek": GOZCEK, "cek": [[0, 0]], "jumpT": T_K4,
         "anneArka": 34.1, "anneEl": [[0, 0], [34.5, 0], [34.65, 1]], "sariAlarm": [[0, 0], [T_UY, 1], [T_UY + 2.6, 1], [T_UY + 2.65, 0]],
         "annoBattaniye": [[0, 50, 1520, 1], [33.1, 50, 1520, 1], [33.6, 110, 1900, 1]],
         "serumUc": [[0, 690, 1290], [T_UY + 0.3, 700, 1310], [34.0, 700, 1310], [34.5, 620, 1280]],
         "halkaT": T_PERDE + 0.35,
         "karart": [[0, 0], [SON - 0.05, 0], [SON, 1]],
         "kar": {"povOda": {"anne": ANNE_P}, "tepki": {"ece": ECE_T, "anne": ANNE_T}, "uyanis": {"ece": ECE_U, "anne": ANNE_U}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/oda_tonu", 0.16, sure=7.0, zarf=[[0, 1], [DUR, 1], [DUR + 0.12, 0]]),
       E(0, "ortam/hastane", 0.06, sure=7.0, zarf=[[0, 1], [DUR, 1], [DUR + 0.12, 0]]),
       E(0, "b12p3s_bip", 0.34, sure=DUR + 0.2),
       E(0.2, "b12p3s_uyku_nefes", 0.32, sure=6.0),
       E(DUR, "b12p3s_bosluk", 0.5, sure=R3(T_K4 - DUR), zarf=[[0, 0], [1.5, 0.45], [10.0, 0.7], [20.0, 1.0], [R3(T_K4 - DUR - 1.1), 1.0], [R3(T_K4 - DUR - 0.9), 0.15], [R3(T_K4 - DUR), 0.15]]),
       E(7.2, "b12p3s_kalp", 0.5, sure=R3(T_K4 - 7.2), zarf=[[0, 0.35], [10.0, 0.7], [17.0, 1.0], [R3(T_K4 - 7.2), 1.0]]),
       E(9.85, "el_kumas_dus", 0.18), E(10.85, "el_kumas_dus", 0.2),
       E(12.8, "b12p3_nefes", 0.28, sure=4.2, zarf=[[0, 0.5], [3.0, 0.9], [4.2, 0.6]]),
       E(15.1, "b12p3s_yanki", 0.45),
       E(15.74, "b12p3s_tus_bos", 0.4), E(16.11, "b12p3s_tus_bos", 0.5),
       E(16.62, "b12p3s_ah", 0.42), E(16.65, "b12p3s_hat", 0.3),
       E(TAK_UZAK, "b12p3s_tak_uzak", 0.6),
       *[E(t - 0.02, f"b12p3s_tak{i % 4 + 1}", R3(0.9 * g)) for i, (t, g) in enumerate(TAKLAR)],
       E(SURT, "b12p3s_surt", 0.6),
       E(T_K2 + 0.1, "b12p3_nefes", 0.42, sure=3.0, zarf=[[0, 0.8], [3.0, 1]]),
       E(21.1, "b12p3s_burun", 0.75),
       E(T_K2B + 0.2, "b12p3_nefes", 0.42, sure=2.7),
       E(23.0, "b12p3s_kumas", 0.55, sure=2.8), E(23.3, "b12p2_perde", 0.3),
       E(25.2, "b12p3s_burun", 0.55),
       E(27.25, "b12p3s_kavra", 0.55),
       *[E(t, "b12p3s_halka_tik", 0.5) for t in HALKA],
       E(30.1, "b12p3s_yaratik_nefes", 0.5, sure=1.3),
       E(30.3, "b12p3s_cinlama", 0.18, sure=1.5),
       E(31.6, "b12p3s_titrek_nefes", 0.4),
       E(T_K4 - 0.02, "b12p3_jump", 1.0),
       E(T_K4 + 0.02, "b12p3s_ciglik_ruya", 0.9, sure=R3(T_UY - T_K4)),
       E(T_UY, "b12p3s_ciglik_kuru", 1.0),
       E(T_UY, "ortam/oda_tonu", 0.16, sure=R3(SON - T_UY)),
       E(T_UY, "ortam/hastane", 0.08, sure=R3(SON - T_UY)),
       E(T_UY, "b12p3s_bip2", 0.3, sure=R3(SON - T_UY)),
       E(T_UY, "b12p3s_alarm", 0.22, sure=2.65),
       E(33.0, "b12p3s_anne_nefes", 0.45), E(33.5, "el_kumas_dus", 0.35),
       E(34.15, "b12p3s_gicirti", 0.4), E(34.4, "el_kumas_dus", 0.3),
       E(37.0, "hickirik", 0.3),
       E(37.4, "b12p3s_hemsire_adim", 0.35)]


def bolumler():
    sin = sorted(set([0.0, SON] + [k[0] for k in KUR] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def ins(t0):
    return {"kind": "b12_acil", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    os.makedirs(VD, exist_ok=True)
    ar = [(a, b) for a, b, _r in bolumler()]
    BOLUK = sfx_bol.bol(SFX, ar, K)
    beats, man = [], {}
    for j, (a, b, r) in enumerate(bolumler()):
        ek = ins(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r], "sozBekle": True, "cumleBol": True}
            if r == "A1":
                bb["altyazi"] = "alt"
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Gözetim odası · rüya", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 3", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; bip {len(BIP)}+{len(BIP2)}; kalp {len(KALP)}")
