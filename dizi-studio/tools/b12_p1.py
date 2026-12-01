"""7/24 Bölüm 11 (yeni; dosyalar 724-12-*), Parça 1 (kullanıcının metni AYNEN: bolumler.md "Bölüm 11, Parça 1"; doğaçlama serbest).
Görüntü yönetmeni + senarist yardımcısı (docs/diziler/724/b11-p1-senarist.md) önerileriyle baştan kuruldu.
Akış: salon (akşam çayı, ECE kapısı kadrajda) -> boğuk çığlık + düşüş "küt"ü -> bardak masaya çarpar, devrilir, altlık fırıldar, anne fırlar,
koşar, "Eceee!" -> oda: kapı çarpar, eşikte donma (ışık kaması, uzun gölge), ayna -> yer (bakış açısı), diz çöker, başını dizine alır,
"Ece kızım! Eceee! Ne oldu?!" -> telefon yakın (titreyen el, 1-1-2, ekrana düşen gözyaşı) -> "Alo, 112!..." (yakından genişe çekilen kamera)
-> ambulans dış (birikinti, sıçrama, komşu penceresi, arka cama itme) -> ambulans iç (iki parmakla nabız, maske elden yüze, SpO2 89->96)
-> üst açı: Ece'nin yüzü; göz kapağı seğirir, bip hızlanır, bipin ortasında siyaha kesiş.
Önce ses türevleri: python3 tools/b12_p1_ses.py ; sonra bu betik.
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-12-p1"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-12-p1-ses/manifest.json"))
SEC = {"A1": "A_02", "A2": "A_03", "A3": "A_06", "P1": "A_07"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"A1": "anne724", "A2": "anne724", "A3": "anne724", "P1": "saglikci112"}
LABEL = {"A1": "ANNE", "A2": "ANNE", "A3": "ANNE", "P1": "SAĞLIKÇI"}
SOZBEKLE = {"A2", "A3"}   # baştaki hıçkırık/nefes boyunca altyazı beklesin
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"A1": 2.4, "A2": 7.4, "A3": 14.2, "P1": 23.6}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 30.0


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])


def konus(rs):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in rs]


def kelime(r, i):
    """r repliğinin i. kelimesinin sahne zamanı (başlangıç, bitiş)"""
    w = TAKE[r]["words"][i]
    return R3(L[r] + VF + w["start"]), R3(L[r] + VF + w["end"])


def kesme(liste, t, a, b=None, t1=None):
    if liste:
        liste.append([R3(t - 0.004)] + liste[-1][1:])
    liste.append([R3(t)] + list(a))
    if b:
        liste.append([R3(t1 - 0.004)] + list(b))


# ---------------- yatırılmış Ece: göreli (rig birimi, ayak noktasına göre) <-> dünya
def dunya(yer, yat, rel):
    x, y, size = yer
    S = size / 1000
    dx, dy = rel[0] * S, rel[1] * S
    t = math.radians(yat)
    return (R3(x + dx * math.cos(t) - dy * math.sin(t)), R3(y + dx * math.sin(t) + dy * math.cos(t)))


def goreli(yer, yat, w):
    x, y, size = yer
    S = size / 1000
    t = math.radians(-yat)
    dx, dy = w[0] - x, w[1] - y
    return (round((dx * math.cos(t) - dy * math.sin(t)) / S, 1), round((dx * math.sin(t) + dy * math.cos(t)) / S, 1))


def anneRel(yer, w):
    x, y, size = yer
    S = size / 1000
    return (round((w[0] - x) / S, 1), round((w[1] - y) / S, 1))


# ================= KURGU (görünümler) ve KAMERA
KUR = [[0, "salon"], [3.45, "oda"], [11.8, "telefon"], [15.2, "oda"], [19.6, "ambDis"], [22.4, "ambIc"], [27.4, "ambYuz"]]
SAL = []
kesme(SAL, 0, (520, 1240, 1.32), (528, 1236, 1.34), 0.3)          # orta: anne sağ üçte birde, ECE kapısı solda (dramatik ironi)
kesme(SAL, 0.3, (528, 1236, 1.34))                                # çığlık: kamera bir an durur
SAL += [[0.62, 690, 1185, 1.62], [1.15, 700, 1170, 1.66], [1.5, 705, 1120, 1.6]]   # irkilme: hızlı itme (gerilim), anne kalkınca hafif yukarı
kesme(SAL, 1.55, (600, 1170, 1.1))                                # geniş: koşu (kamera 0.15 sn gecikip izler, hedefi aşıp döner)
SAL += [[1.72, 598, 1170, 1.1], [2.5, 392, 1150, 1.12], [2.85, 410, 1150, 1.12], [3.45, 345, 1140, 1.16]]
ODA = []
kesme(ODA, 3.45, (1070, 960, 1.4))                              # orta: kapı çarpar, eşikte siluet (Ece kadraj dışında)
ODA += [[4.25, 1075, 955, 1.42], [5.05, 1150, 940, 2.05]]         # eşikte donma -> yüzüne itme (gerilim)
kesme(ODA, 5.1, (880, 690, 1.42))                                 # bakış açısı: ayna (boş) ...
ODA += [[5.4, 880, 700, 1.42], [6.3, 700, 1380, 1.08]]          # ... aşağı iner: Ece yerde; anne kadraja koşar, diz çöker
kesme(ODA, 6.45, (640, 1480, 1.4))                                # yakın: başını dizine alır (yavaş itme)
ODA += [[11.8, 630, 1470, 1.56]]
kesme(ODA, 15.2, (660, 1330, 2.0))                                # 112: orta-yakın (panik doruğu) ...
ODA += [[16.4, 655, 1345, 1.9], [19.2, 640, 1420, 1.08], [19.6, 640, 1420, 1.07]]   # ... "Yardım edin!"de geniş: boş, nakit dolu oda
TEL = [[11.8, 540, 960, 1.0], [15.2, 545, 940, 1.07]]
DIS = [[19.6, 540, 1520, 1.25], [20.5, 540, 1260, 1.0], [21.85, 540, 1250, 1.0], [22.4, 175, 1078, 3.4]]
IC = [[22.4, 1200, 640, 1.7], [22.95, 680, 1150, 1.3], [24.8, 660, 1170, 1.36], [27.4, 670, 1180, 1.42]]
YUZ = [[27.4, 540, 900, 1.0], [29.75, 540, 860, 1.17]]
CAM = {"salon": SAL, "oda": ODA, "telefon": TEL, "ambDis": DIS, "ambIc": IC, "ambYuz": YUZ}

# ---------------- EKG bipleri: 22.4'ten; 27.5'ten sonra hızlanır (cliffhanger), son bip 29.70; kesme bipin ortasında
BIP = []
t = 22.62
while t < 26.6:
    BIP.append(R3(t))
    t += 0.98
t -= 0.98
for ara in (0.92, 0.84, 0.76, 0.68):
    t += ara
    BIP.append(R3(t))
SON_BIP = BIP[-1]
KES = R3(SON_BIP + 0.035)

# ================= SALON: anne (oturur, çay; irkilir, bardağı çarpar, fırlar, koşar)
SA = (730, 2100, 1250)
TB = 0.86                                         # bardağın masaya çarptığı an
CAY_YER = (820, 1574)
ANNE_S = {"id": "anne724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "oje": "#e8b8a0",
          "yer": [[0, *SA], [1.15, *SA], [1.45, 722, 1990, 1250], [1.6, 712, 1985, 1240], [3.3, 205, 1645, 1060], [3.45, 170, 1640, 1050]],
          "otur": [[0, 1.2]], "kos": [[1.58, 3.3]],
          "ezil": [[0.31, 0], [0.36, -0.05], [0.46, 0]],
          "tutR": [[0, "cay"], [TB, None]], "elPozR": [[0, "tut"], [TB + 0.04, "acik"]],
          "esyaAci": [[0, 2], [0.34, 2], [0.4, 14], [0.52, -4], [0.62, 2]],
          "elR": [[0, 18, -515], [0.3, 18, -515], [0.36, 26, -532], [0.5, 22, -512], [0.72, 60, -470], [TB, 72, -418], [1.0, 70, -428], [1.12, 74, -430], [1.4, 90, -470], [1.6, 110, -420]],
          "elL": [[0, -70, -438], [1.1, -70, -438], [1.3, -80, -440], [1.6, -120, -420]], "elPozL": [[0, "acik"]],
          "elLara": [[0, 1.62]], "elRara": [[0, 1.62]],
          "goz": [[0, 0.5], [0.3, 0.5], [0.33, 0]], "duygu": [[0, "mutlu"], [0.33, "korkmus"], [1.2, "dehset"]],
          "gozSok": [[0, 0], [0.32, 0], [0.38, 0.75], [1.18, 0.75], [1.24, 1.0], [2.0, 0.6]],
          "bak": [[0, 0.05, 0.45, 0.0], [0.33, 0.05, 0.1, 0.0], [0.5, -0.75, -0.1, 0.0], [0.66, -0.75, -0.1, -0.55], [1.5, -0.7, 0.0, -0.6], [1.6, -0.8, 0.0, -0.7]],
          "tilt": [[0, 5], [0.36, -4], [1.2, 0], [1.6, -4]], "nefes": [[0, 1.0], [0.4, 2.8]],
          "konus": konus(["A1"])}
SALON_P = {"cayBirak": TB, "cayYer": list(CAY_YER), "cayEl": [0.37, 756, 1400], "saat": [19, 45],
           "sandalye": [[0, 0, 0, 0], [1.15, 0, 0, 0], [1.42, 44, -30, -6], [1.7, 50, -34, -4]],
           "salonKapi": [[0, 0], [3.22, 0], [3.42, 0.85]]}

# ================= ODA
ECE_Y0 = (1450, 1830, 1000)
ECE_O = {"id": "ece_badi_guzel", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": False, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]],
         "yer": [[0, *ECE_Y0], [6.75, *ECE_Y0], [7.15, 1440, 1832, 1000]],
         "yat": [[0, -90], [6.85, -90], [7.2, -71], [7.45, -79], [7.7, -77], [9.35, -77], [9.45, -75], [9.6, -78], [9.75, -76], [9.9, -77.5], [10.05, -77]],
         "goz": [[0, 1]], "solgun": [[0, 0.6]], "sacDalga": [[0, 0.2], [6.9, 0.2], [7.25, 0.42], [7.8, 0.25]], "duygu": [[0, "baygin"]], "nefes": [[0, 0.15]],
         "elL": [[0, 40, -430], [6.9, 40, -430], [7.25, -60, -400], [7.5, -250, -300], [7.62, -232, -318], [7.75, -240, -310]],
         "elR": [[0, 120, -420]], "elPozR": [[0, "acik"]], "elPozL": [[0, "acik"]],
         "tilt": [[0, 8], [7.2, 26], [7.45, 14], [7.7, 18], [9.35, 18], [9.45, 24], [9.6, 12], [9.8, 18]]}
# kucak: Ece'nin yüzü / omzu (dünya) -> annenin el hedefleri
YER_K = (1440, 1832, 1000)
YUZ_K = dunya(YER_K, -77, (0, -770))
OMUZ_K = dunya(YER_K, -77, (70, -640))
SAC_K = dunya(YER_K, -77, (-30, -900))
AK = (612, 1745, 1100)                            # annenin diz çöktüğü yer (Ece'nin başının arkası)
yz, om, sc = anneRel(AK, YUZ_K), anneRel(AK, OMUZ_K), anneRel(AK, SAC_K)
TEL_KULAK = (112, -440)
ANNE_O = {"id": "anne724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "oje": "#e8b8a0",
          "yer": [[0, 1190, 1500, 860], [3.45, 1190, 1500, 860], [3.6, 1150, 1500, 860], [5.4, 1150, 1500, 860], [6.15, 650, 1735, 1085], [6.35, *AK]],
          "kos": [[5.42, 6.15]], "diz": [[0, 0], [6.12, 0], [6.4, 2]], "elLara": [[0, 5.42], [6.15, 99]], "elRara": [[0, 5.42], [6.15, 99]],
          "duygu": [[0, "korkmus"], [4.7, "dehset"], [5.6, "agliyor"]], "gozSok": [[0, 0.5], [4.6, 0.5], [4.72, 1.0], [5.6, 1.0], [6.4, 0.35]],
          "tears": [[0, 0], [9.9, 0], [10.6, 0.5], [11.8, 0.8]],
          "kirpmaz": [[4.0, 4.9]],
          "bak": [[0, -0.3, 0.0, -0.2], [3.65, -0.5, -0.35, -0.35], [4.25, -0.45, -0.3, -0.3], [4.7, -0.45, 0.75, -0.25], [5.6, -0.55, 0.5, -0.45],
                  [6.4, 0.25, 0.75, 0.15], [10.15, 0.25, 0.75, 0.15], [10.3, -0.3, -0.35, -0.1], [10.75, 0.4, -0.3, 0.1], [11.0, 0.3, 0.6, 0.15], [11.4, 0.05, 0.8, 0.0],
                  [15.2, 0.05, 0.1, -0.05], [17.1, 0.25, 0.75, 0.15], [18.3, 0.1, -0.45, 0.05], [19.3, 0.25, 0.7, 0.15]],
          "nefes": [[0, 3.0], [4.0, 0.2], [4.9, 3.2]],
          "elL": [[0, -120, -400], [5.4, -120, -400], [6.15, -120, -330], [6.4, -110, -170], [6.75, sc[0] - 30, sc[1] + 20], [7.0, sc[0], sc[1]],
                  [7.25, yz[0] - 40, yz[1] - 30], [7.6, yz[0] - 10, yz[1]], [8.35, yz[0] - 10, yz[1]], [8.45, yz[0] + 12, yz[1] + 6], [8.55, yz[0] - 10, yz[1]], [8.85, yz[0] - 10, yz[1]],
                  [8.95, yz[0] + 12, yz[1] + 6], [9.05, yz[0] - 10, yz[1]], [10.6, yz[0] - 10, yz[1]],
                  [15.2, sc[0], sc[1] + 20], [15.8, yz[0] - 20, yz[1] - 20], [16.4, sc[0], sc[1] + 20], [17.0, yz[0] - 20, yz[1] - 20], [17.6, sc[0], sc[1] + 20],
                  [18.3, om[0] - 20, om[1]], [19.6, om[0] - 20, om[1]]],
          "elR": [[0, 105, -400], [3.6, 105, -400], [4.3, 105, -400], [4.55, 20, -560], [5.4, 20, -560], [6.15, 120, -330], [6.4, 110, -170], [6.8, om[0], om[1] - 10],
                  [9.35, om[0], om[1] - 10], [9.45, om[0] + 20, om[1] - 4], [9.55, om[0] - 12, om[1] - 14], [9.65, om[0] + 20, om[1] - 4], [9.75, om[0] - 12, om[1] - 14], [9.9, om[0], om[1] - 10],
                  [10.6, om[0], om[1] - 10], [10.85, 95, -110], [10.95, 99, -86], [11.1, 96, -120], [11.5, 40, -300], [11.8, 36, -310],
                  [15.2, *TEL_KULAK], [19.6, *TEL_KULAK]],
          "tutR": [[0, None], [10.85, "telefon"]], "elPozR": [[0, "acik"], [4.5, "tut"], [5.4, "acik"], [10.8, "tut"]],
          "elPozL": [[0, "acik"]],
          "omuzDus": [[0, 0], [17.15, 0], [17.3, 0.6], [17.55, 0.1]],
          "egil": [[0, 0], [3.45, 4], [3.62, 0], [15.2, 0], [17.0, 2], [18.2, -1], [19.2, 0], [19.5, 4]],
          "tilt": [[0, 0], [4.7, -4], [6.45, 8], [9.4, 4], [10.3, -4], [11.0, 6], [15.2, -6], [17.1, 8], [18.3, -5], [19.3, 10]],
          "konus": konus(["A2", "A3"])}
ODA_P = {"siluet": [[0, 1], [5.0, 1], [5.1, 0]], "odaKapi": [[0, 0.12], [3.45, 0.12], [3.56, 1.0], [3.68, 0.86], [3.85, 0.95]], "soguk": [[0, 0.8]], "saat": "19:46", "gece": True, "sandalyeYok": True,
         "yorganAc": [[0, 1]], "golge": [[0, 0, 0]]}

# ================= TELEFON
TUS = [12.3, 12.75, 13.2, 13.75]
TEL_P = {"tuslar": TUS, "damla": 12.92}

# ================= AMBULANS DIŞ
DIS_P = {"ambX": [[19.6, -900], [20.55, 380], [21.2, 520], [22.4, 560]], "kay": [[19.6, 0], [20.55, 60], [21.2, 700], [22.4, 2200]],
         "sicra": 20.36, "pencere": [20.7, 20.95], "beyaz": [[0, 0], [22.2, 0], [22.4, 0.9], [22.7, 0]]}

# ================= AMBULANS İÇ
EA_Y = (1300, 1420, 980)
EA_YAT = -82
EA_YUZ = dunya(EA_Y, EA_YAT, (0, -770))
EA_BOYUN = dunya(EA_Y, EA_YAT, (-28, -655))
EL_TUT = (842, 1338)                              # annenin kaldırıp tuttuğu el (dünya)
el_tut_rel = goreli(EA_Y, EA_YAT, EL_TUT)
el_eg = goreli(EA_Y, EA_YAT, (850, 1300))        # anne alnını ellerine yaslarken el biraz kalkar
ECE_A = {"id": "ece_badi_guzel", "yay": 1, "elGoreli": True, "dogalKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]], "yer": [[0, *EA_Y]], "yat": [[0, EA_YAT]],
         "goz": [[0, 1]], "solgun": [[0, 0.55], [26.5, 0.4]], "sacDalga": [[0, 0.25]], "duygu": [[0, "baygin"]],
         "oksijen": [[0, 0], [25.02, 0], [25.06, 1]], "nefes": [[0, 0.15], [25.1, 0.15], [25.6, 1.0]],
         "elL": [[0, *el_tut_rel]], "elPozL": [[0, "acik"]],
         "tilt": [[0, 20]]}
BUGU = [[0, 0]]
t = 25.45
while t < 30:
    BUGU += [[R3(t), 0], [R3(t + 0.3), 1], [R3(t + 1.1), 0]]
    t += 3.1
ECE_A["maskeBugu"] = BUGU
SAG_Y = (600, 1830, 1150)
HOOK = (403, 905)
SAG = {"id": "saglikci112", "yay": 1, "dogalKol": True, "oje": "#e2b8a0",
       "yer": [[0, *SAG_Y]], "egil": [[0, 4], [22.8, 7], [24.3, 3], [24.9, 8], [25.5, 6]],
       "elR": [[0, 720, 1230], [22.85, 720, 1230], [23.15, EA_BOYUN[0] + 4, EA_BOYUN[1] - 6], [24.35, EA_BOYUN[0] + 4, EA_BOYUN[1] - 6], [24.65, 730, 1240],
               [26.3, 730, 1240], [26.55, 745, 1345], [26.8, 760, 1325], [27.0, 752, 1336], [27.4, 752, 1336]],
       "elL": [[0, 500, 1250], [23.2, 500, 1250], [23.45, 560, 1160], [24.1, 560, 1160], [24.35, HOOK[0] + 4, HOOK[1] - 30], [24.5, HOOK[0] + 4, HOOK[1] - 30],
               [24.95, EA_YUZ[0] - 20, EA_YUZ[1] - 20], [25.5, EA_YUZ[0] - 20, EA_YUZ[1] - 20], [25.85, 620, 1430], [26.4, 620, 1430], [26.7, 700, 1420], [27.4, 690, 1425]],
       "elPozR": [[0, "acik"], [22.95, "iki"], [24.4, "acik"]], "elPozL": [[0, "acik"], [23.3, "tut"], [24.1, "acik"], [24.4, "tut"], [25.1, "acik"]],
       "tutL": [[0, None], [24.42, "maske"], [25.04, None]],
       "bak": [[0, -0.2, 0.7, -0.1], [23.3, 0.5, -0.6, 0.3], [23.6, -0.3, 0.75, -0.2], [24.15, 0.6, 0.2, 0.35], [24.35, -0.5, 0.3, -0.3], [24.7, -0.3, 0.75, -0.2],
               [25.6, 0.5, -0.6, 0.3], [26.3, 0.4, 0.6, 0.25]],
       "duygu": [[0, "kararli"]], "tilt": [[0, 6], [24.15, 0], [24.5, 8]], "konus": konus(["P1"])}
AA_Y = (975, 1800, 1100)
ANNE_A = {"id": "anne724", "yay": 1, "dogalKol": True, "oje": "#e8b8a0",
          "yer": [[0, *AA_Y]],
          "elL": [[0, EL_TUT[0] - 14, EL_TUT[1] + 16], [23.6, EL_TUT[0] - 14, EL_TUT[1] + 16], [24.0, EL_TUT[0] - 6, EL_TUT[1] + 14], [24.4, EL_TUT[0] - 14, EL_TUT[1] + 16],
                  [24.8, EL_TUT[0] - 6, EL_TUT[1] + 14], [25.2, EL_TUT[0] - 14, EL_TUT[1] + 16]],
          "elR": [[0, EL_TUT[0] + 22, EL_TUT[1] - 12], [26.5, EL_TUT[0] + 22, EL_TUT[1] - 12], [26.8, EL_TUT[0] + 16, EL_TUT[1] - 4], [27.1, EL_TUT[0] + 22, EL_TUT[1] - 12]],
          "elPozL": [[0, "tut"]], "elPozR": [[0, "tut"]],
          "duygu": [[0, "agliyor"]], "tears": [[0, 0.8]],
          "bak": [[0, -0.5, 0.5, -0.35], [23.2, -0.75, 0.0, -0.5], [24.3, -0.6, 0.5, -0.4], [25.0, -0.75, 0.3, -0.5], [26.4, -0.2, 0.8, -0.1]],
          "omuzDus": [[0, 0], [23.95, 0], [24.3, 0.8], [25.5, 0.4]], "nefes": [[0, 2.4], [24.0, 1.2], [25.0, 2.0]],
          "goz": [[0, 0], [26.7, 0], [26.9, 0.85]],
          "tilt": [[0, -8], [24.3, -4], [26.6, -14]]}

# ================= AMBULANS ÜST AÇI
ECE_Z = {"id": "ece_badi_guzel", "yay": 1, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]], "yer": [[0, 540, 2700, 2600]],
         "goz": [[0, 1], [28.0, 1], [28.05, 0.93], [28.12, 1], [28.62, 1], [28.66, 0.9], [28.72, 0.97], [28.78, 0.92], [28.86, 1], [29.3, 1], [29.33, 0.9], [29.4, 1], [29.55, 0.92], [29.62, 1]],
         "duygu": [[0, "baygin"], [28.55, "aci"]], "solgun": [[0, 0.4]], "sacDalga": [[0, 0.25]], "oksijen": [[0, 1]], "nefes": [[0, 1.2], [28.5, 2.0]],
         "maskeBugu": BUGU, "tilt": [[0, -3], [28.6, -1], [29.2, -4]], "bak": [[0, 0, 0, 0], [28.6, -0.15, 0, -0.06], [29.3, 0.1, 0, 0.05]]}
YUZ_P = {"bantYuz": [28.55, 29.35]}

ORTAK = {"kurgu": KUR, "cam": CAM, "titre": {"salon": 1.5, "oda": 2.2, "telefon": 0, "ambDis": 2, "ambIc": 2.2, "ambYuz": 1.4},
         "roll": {"ambIc": [[22.4, -1.0], [24.0, 0.8], [25.6, -1.2], [27.4, 0.9]], "ambYuz": [[27.4, 0], [29.75, -2.2]], "ambDis": [[21.85, 0], [22.4, -4]]},
         "sars": [[0, 0], [0.3, 0], [0.34, 0.18], [0.5, 0], [TB, 0], [TB + 0.02, 0.1], [TB + 0.12, 0], [3.45, 0], [3.56, 0.32], [3.8, 0],
                  [6.38, 0], [6.42, 0.12], [6.55, 0], [27.6, 0], [27.62, 0.22], [27.9, 0]],
         **SALON_P, **ODA_P, **TEL_P, **DIS_P, **YUZ_P,
         "bipler": BIP, "spo": [[22.4, 89], [25.1, 89], [26.5, 92], [28.6, 96]], "maskeAl": 24.42, "cukur": 27.6,
         "karart": [[0, 0], [KES - 0.001, 0], [KES, 1]],
         "kar": {"salon": {"anne": ANNE_S}, "oda": {"ece": ECE_O, "anne": ANNE_O}, "ambIc": {"ece": ECE_A, "sag": SAG, "anne": ANNE_A}, "ambYuz": {"ece": ECE_Z}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/b7_salon_aksam", 0.18, sure=3.45, zarf=[[0, 1], [0.3, 1], [0.34, 0], [0.75, 0], [1.2, 1], [3.45, 1]]),
       E(0, "ortam/saat_tiklama", 0.1, sure=3.45),
       E(0.04, "el_catal_tik", 0.22),
       E(0.3, "b12s_ciglik", 1.0), E(0.36, "nefes_kesilme", 0.3),
       E(TB, "b12e_bardak", 0.7), E(TB + 0.03, "b12s_tabak", 0.55), E(TB + 0.3, "b12s_kasik", 0.35),
       E(1.2, "b12s_kut", 0.9), E(1.25, "b12e_sandalye", 0.55),
       E(1.62, "adim_kosu_1", 0.5), E(2.55, "adim_kosu_2", 0.45),
       E(TB + 1.5, "b12s_damla", 0.3), E(TB + 2.05, "b12s_damla", 0.25),
       E(3.45, "b12e_kapi", 0.85),
       E(3.45, "muzik/b10p2_drone_alt", 0.28, sure=16.15, zarf=[[0, 0], [0.8, 1], [15.2, 0.8], [16.15, 0]]),
       E(3.95, "el_nefes_tutma", 0.42),
       E(5.62, "adim_kosu_3", 0.4), E(6.4, "b12e_diz", 0.6), E(6.42, "el_kagit", 0.25),
       E(10.8, "el_cep_hisirti", 0.4),
       *[E(t, "b12s_tus", 0.5) for t in TUS], E(12.92, "b12s_damla", 0.12),
       E(13.97, "b12s_cagri", 0.5),
       E(18.7, "b12s_siren_dis", 0.5, sure=3.7, zarf=[[0, 0.15], [0.9, 0.5], [1.7, 1], [3.7, 0.85]]),
       E(19.6, "ortam/sehir_gece", 0.22, sure=2.8),
       E(19.6, "b12s_lastik", 0.42),
       E(19.6, "muzik/dram_huzun", 0.16, sure=6.0, zarf=[[0, 0], [1.2, 1], [4.0, 1], [6.0, 0]]),
       E(22.4, "b12s_siren_ic", 0.4, sure=R3(KES - 22.4)),
       E(22.4, "el_araba_ici", 0.32, sure=R3(KES - 22.4)),
       E(22.4, "b12s_ekg", 0.5, sure=R3(SON - 22.4)),
       E(24.42, "el_kumas_dus", 0.25), E(25.05, "b12s_oksijen", 0.32, sure=R3(KES - 25.05)),
       E(24.1, "b12s_nefes_ver", 0.3),
       E(27.6, "b12s_tumsek", 0.6)]


def bolumler():
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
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
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r]}
            if r in SOZBEKLE:
                bb["sozBekle"] = True
                bb["altyazi"] = "alt"   # kucak çekimlerinde yüzler altyazı bandında; altyazı aşağıda
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Ece'nin evi · ambulans", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 1", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; bip {len(BIP)} son {SON_BIP} kes {KES}")
    print("yüz", YUZ_K, "omuz", OMUZ_K, "anne rel yüz", yz, "omuz", om, "saç", sc)
    print("amb yüz", EA_YUZ, "boyun", EA_BOYUN, "el rel", el_tut_rel)
