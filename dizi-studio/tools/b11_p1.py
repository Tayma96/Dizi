"""7/24 Bölüm 11, Parça 1 (kullanıcının metni AYNEN: bolumler.md "Bölüm 11, Parça 1"; doğaçlama serbest, 30 Kasım 2026).
Ece 18:00 alarmıyla uyanır (göz bandı, paraya gömülü yatak), anne salondan seslenir, sofrada atışma, flashback, sivilce kutusu, ayna.
Doğaçlamalar (kullanıcıya bildirilir): alarmı susturmaya çalışırken önce bardağa, sonra desteye vurur, üçüncüde SNOOZE;
yanağına yapışmış banknot uyanınca kayar; esneme; kapı ışığında annenin geçen gölgesi; kalkarken üstünden düşen banknotlar,
gerinme; annesini öperken eğilme; flashback sonrası ağzındaki lokma donar; kutu "Ece'ye ♥" etiketli; aynada sivilcesine dokunur.
Kullanım: python3 tools/b11_p1.py  -> public/episodes/724-11-p1.json + public/voice/724-11-p1/manifest.json
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-11-p1"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-11-p1-ses/manifest.json"))
MS.update(json.load(open(f"{K}/public/voice/724-11-p1-ses2/manifest.json")))
MS.update(json.load(open(f"{K}/public/voice/724-11-p1-ses3/manifest.json")))
SEC = {"E1": "D_01", "A1": "D_02", "A2": "D_03", "E2": "D_04", "A3": "D_05", "E3": "D_06", "A4": "D_08", "E4": "D_09", "A5": "D_10",
       "A6": "G_01", "E5": "D_14", "A7": "D_16", "E6": "D_17", "A8": "D_18", "E7": "D_20"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
TAKE["A6"]["text"] = "O**uspu mu olcan kızım sen başımıza?"
TAKE["A6"]["words"] = [dict(w, w=("O**uspu" if i == 0 else w["w"])) for i, w in enumerate(TAKE["A6"]["words"])]   # v4 telaffuzu için "Orrospu" yazılarak üretildi; altyazı doğru yazımla
WHO = {r: ("ece_sivil" if r[0] == "E" else "anne724") for r in SEC}
LABEL = {r: ("ECE" if r[0] == "E" else "ANNE") for r in SEC}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
KARE = 1 / 30
VF = 2 * KARE


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


# replik sesinin başladığı an (sahne zamanı)
BAS = {"E1": 12.9, "A1": 16.9, "A2": 20.0, "E2": 33.5, "A3": 37.6, "E3": 41.3, "A4": 45.45, "E4": 47.4, "A5": 50.3, "A6": 54.85,
       "E5": 58.45, "A7": 59.95, "E6": 63.55, "A8": 67.5, "E7": 71.1}
SH = 4.8                      # B11 P1 v3: uyku çekimi kısaldı (kanca); eski 16,6 sn sonrası her şey 4,8 sn öne
BAS["E1"] = 8.0
BAS = {r: (R3(v - SH) if v >= 16.6 else v) for r, v in BAS.items()}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = R3(80.0 - SH)


def ve(r):
    return R3(L[r] + VF + D[r])


def ws(r, i=0):
    return R3(L[r] + VF + float(TAKE[r]["words"][i]["start"]))


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])


def konus(rs):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in rs]


ECE_R = [r for r in SEC if r[0] == "E"]
ANNE_R = [r for r in SEC if r[0] == "A"]

# ================================================================== KURGU
KUR = [[0, "saat"], [5.4, "tepe"], [16.6, "oda"], [31.0, "salon"], [39.3, "flash"], [40.8, "salon"], [67.3, "kutu"], [71.0, "salon"], [75.0, "ayna"]]
CAM = {"saat": [[0, 540, 1000, 1.0], [5.4, 560, 1010, 1.08]],
       "tepe": [[5.4, 1060, 1500, 1.75], [5.85, 1010, 1440, 1.6], [6.8, 540, 1000, 0.84], [7.3, 540, 860, 0.98], [8.0, 540, 700, 1.16], [11.8, 540, 690, 1.24]],
       "kutu": [[67.3, 560, 1050, 1.0], [71.0, 560, 1080, 1.08]],
       "ayna": [[75.0, 540, 980, 1.0], [80.0, 540, 940, 1.1]]}


def kesme(liste, t, a, b=None, t1=None):
    """aynı görünümde kamera kesmesi: t'de a; t1'e kadar b'ye kayar"""
    if liste:
        liste.append([R3(t - 0.004)] + liste[-1][1:])
    liste.append([R3(t)] + list(a))
    if b:
        liste.append([R3(t1 - 0.004)] + list(b))


ODA = []
kesme(ODA, 16.6, (560, 1000, 0.95), (540, 1010, 1.0), 22.3)        # O1 geniş: yatak, kapı aralığı, annenin sesi
kesme(ODA, 22.3, (440, 1060, 1.3), (440, 1100, 1.36), 24.6)        # O2 orta: doğrulur, yorganı atar
kesme(ODA, 24.6, (480, 1180, 1.02), (500, 1150, 1.08), 28.4)       # O3 boy: kalkar, banknotlar düşer, gerinir
kesme(ODA, 28.4, (620, 1100, 0.95), (680, 1080, 0.98), 31.0)       # O4 kapıya yürür
CAM["oda"] = ODA
SAL = []
kesme(SAL, 31.0, (540, 1150, 1.0), (540, 1130, 1.04), 35.0)        # S1 geniş: anne sofrada, Ece odadan gelir, öper
kesme(SAL, 35.0, (540, 1250, 1.2), (540, 1240, 1.26), 39.3)       # S2 iki kişilik: yemek, "Nasıl geçti iş?"
kesme(SAL, 40.8, (450, 1300, 1.9), (450, 1290, 2.05), 45.4)          # S3 Ece yakın: donuk lokma, "Çok güzeldi anne..."
kesme(SAL, 45.4, (730, 1290, 1.85))                                  # S4 anne yakın
kesme(SAL, 47.35, (450, 1300, 1.9))                                  # S5 Ece yakın
kesme(SAL, 50.25, (730, 1290, 1.75), (730, 1280, 2.05), 58.4)       # S6 anne yakın: kızgın -> üzgün (itme)
kesme(SAL, 58.4, (450, 1290, 2.15))                                  # S7 Ece: "Anneeeğğ!" (sıçrar)
kesme(SAL, 59.9, (730, 1290, 1.9))                                   # S8 anne: tehdit
kesme(SAL, 63.5, (540, 1250, 1.2), (540, 1240, 1.26), 67.3)        # S9 iki kişilik: teslim olur
kesme(SAL, 71.0, (450, 1250, 1.7), (450, 1240, 1.8), 73.4)         # S10 Ece: "Yüce haşmetlum"
kesme(SAL, 73.4, (540, 1150, 1.0))                                  # S11 geniş: kutuyla odasına
CAM["salon"] = SAL

# ================================================================== SAAT: alarm, el, üç vuruş
VUR = [2.0, 3.0, 4.0]
EL = [[0, -300, 1060, 0], [1.25, -300, 1060, 0], [1.6, 60, 820, 1], [2.0, 230, 905, 0], [2.3, 420, 900, 1], [3.0, 860, 1230, 0],
      [3.35, 640, 700, 1], [4.0, 560, 790, 0], [4.4, 548, 800, 0], [5.4, 540, 812, 0]]

# ================================================================== TEPE: uyuyan Ece (üstten); uyanır, göz bandını iter, gerinir, esner
U = 7.0   # uyanma başlar (kancadan hemen sonra)
YE = BAS["E1"]   # esneme sesi başlar; kelimeler ws("E1")
ECE_T = {"id": "ece_badi", "yer": [[0, 540, 1580, 1350]], "elGoreli": True, "dogalKol": True, "yay": 1,
         "gozBandi": [[0, 1], [U + 0.6, 1], [U + 1.0, 2]],
         "goz": [[0, 1], [U + 0.9, 1], [U + 1.2, 0.6], [YE, 0.7], [ws("E1") - 0.2, 0.85], [ws("E1"), 0.35]],
         "duygu": [[0, "notr"], [U + 0.9, "yorgun"]],
         "elL": [[0, -330, -470], [YE + 0.1, -330, -470], [YE + 0.6, -560, -820], [ws("E1") - 0.3, -560, -820], [ws("E1") + 0.3, -330, -470]],
         "elR": [[0, 330, -470], [U, 330, -470], [U + 0.4, 40, -880], [U + 0.9, 30, -960], [YE + 0.1, 120, -700], [YE + 0.6, 560, -820], [ws("E1") - 0.3, 560, -820], [ws("E1") + 0.3, 300, -520]],
         "bacakRot": [[0, 0, -28]], "nefes": [[0, 0.6], [U, 0.6], [U + 1, 1.0]], "sacDagin": True,
         "konus": konus(["E1"]), "agzi": [[YE, ws("E1") - 0.1]], "tilt": [[0, -6], [U, -6], [YE, 4], [ws("E1"), -2], [ws("E1") + 1.0, 3]],
         "bak": [[0, 0, 0, 0], [ws("E1"), 0.1, -0.2, 0.05], [ws("E1") + 0.8, -0.2, 0.1, -0.1], [ws("E1") + 1.5, 0.15, 0.0, 0.1]]}

# ================================================================== ODA: annenin sesi; Ece doğrulur, kalkar, gerinir, kapıya
ECE_O = {"id": "ece_badi", "elGoreli": True, "dogalKol": True, "onKol": True, "yay": 1, "sacDagin": True, "gozBandi": [[0, 2], [25.69, 2], [25.7, 0]],
         "tutR": [[0, None], [25.7, "gozBandiEl"], [26.0, None]],
         "yer": [[0, 440, 2100, 1000], [17.2, 440, 2100, 1000], [17.6, 440, 2290, 1000], [20.2, 440, 2290, 1000], [20.6, 440, 2150, 1000], [22.4, 440, 2140, 1000], [23.6, 440, 1720, 1000], [24.6, 440, 1720, 1000], [25.4, 400, 1890, 1180],
                 [28.4, 400, 1890, 1180], [30.8, 1180, 1700, 1080]],
         "yuru": [[24.6, 25.4], [28.4, 30.8]],
         "duygu": [[0, "yorgun"], [20.1, "ofkeli"], [22.4, "yorgun"], [25.6, "mutlu"], [28.4, "notr"]],
         "bak": [[0, 0.5, 0.0, 0.4], [17.0, 0.55, 0.0, 0.5], [22.4, 0.1, 0.1, 0.05], [25.6, 0.0, 0.0, 0.0], [28.3, 0.5, 0.0, 0.45]],
         "goz": [[0, 0.5], [17.0, 0.2], [20.0, 0.6], [22.4, 0.3], [25.6, 0.0]],
         "elL": [[0, -230, -440], [23.6, -230, -440], [23.9, -60, -960], [24.3, -40, -980], [24.6, -230, -440], [25.4, -165, -410], [25.8, -165, -410], [26.4, -150, -1000], [27.9, -150, -1000], [28.4, -165, -410]],
         "elR": [[0, 230, -440], [22.8, 230, -440], [23.1, 55, -790], [23.4, 75, -800], [23.6, 230, -440], [24.6, 230, -440], [25.4, 165, -410], [25.58, 40, -1010], [25.72, 40, -1010], [26.0, 270, -640], [26.4, 60, -1020], [27.9, 60, -1020], [28.4, 165, -410]],
         "egil": [[0, 0], [26.4, 0], [26.9, -7], [27.9, -7], [28.4, 0]],
         "tilt": [[0, 0], [26.4, 0], [26.9, 8], [27.9, 8], [28.4, 0], [29.0, 4]],
         "gizle": [[30.8, 99]]}
DUSEN = [[24.9, 380, 1300, -60, 520], [25.0, 470, 1260, 80, 560], [25.15, 420, 1420, -120, 420], [25.3, 500, 1380, 140, 470]]

# ================================================================== SALON
AX = 730
# ölçek: masa üstü y≈1520 = boyun %45'i; oturan kalça koltukta (ayakta-oturma farkı ~130 px). Eller masada rel ≈ -525
ANNE_S = {"id": "anne724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "yer": [[0, AX, 2220, 1250]], "otur": [[0, 99]],
          "bak": [[0, -0.4, 0.3, -0.15], [31.3, -0.5, 0.0, -0.4], [32.8, -0.4, -0.35, -0.3], [34.6, -0.4, -0.35, -0.3], [35.0, -0.1, 0.4, -0.1],
                  [37.3, -0.5, 0.0, -0.4], [45.3, -0.55, 0.05, -0.45], [54.7, -0.3, 0.3, -0.25], [56.8, -0.5, 0.0, -0.4], [63.5, -0.2, 0.35, -0.15],
                  [65.5, -0.5, 0.0, -0.4], [67.3, -0.5, 0.05, -0.4], [71.0, -0.45, -0.15, -0.35], [73.4, -0.5, -0.3, -0.4], [74.5, -0.7, -0.1, -0.55]],
          "duygu": [[0, "notr"], [33.6, "mutlu"], [37.4, "notr"], [45.3, "supheli"], [50.2, "ofkeli"], [54.7, "uzgun"], [59.9, "ofkeli"], [63.5, "notr"], [67.3, "mutlu"]],
          "elR": [[0, 95, -588], [35.4, 95, -588], [35.8, 40, -715], [36.1, 95, -588], [36.9, 95, -588], [37.2, 40, -715], [37.5, 95, -588],
                  [44.0, 95, -588], [44.4, 40, -715], [44.8, 95, -588], [50.4, 95, -588], [50.9, -90, -690], [53.6, -90, -690], [54.2, 95, -588],
                  [59.6, 95, -588], [59.95, 130, -790], [60.05, 110, -522], [67.0, 95, -588]],
          "elL": [[0, -95, -588], [54.8, -95, -588], [55.3, -60, -600], [58.2, -60, -600], [58.6, -95, -588], [66.6, -95, -588], [67.0, -120, -400]],
          "tutR": [[0, "catal"]],
          "tilt": [[0, 0], [33.8, 0], [34.1, -10], [34.7, -10], [35.1, 0], [54.8, 0], [55.4, -8], [58.3, -6], [59.9, 0]]}
ANNE_S["konus"] = [k for k in konus(ANNE_R) if k["t"] > 31 - SH]
ECE_S = {"id": "ece_badi", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "sacDagin": True,
         # odasının kapısından (arka duvar, uzak = küçük) masaya doğru yürür (yaklaştıkça büyür); sandalyeyi çeker, oturur (kalça ~130 px iner)
         "yer": [[0, 150, 1610, 1000], [31.2, 150, 1610, 1000], [32.7, 450, 2050, 1180], [33.0, 450, 2050, 1180], [33.5, 450, 2180, 1180],
                 [73.4, 450, 2180, 1180], [73.8, 450, 2050, 1180], [75.0, 150, 1610, 1000]],
         "yuru": [[31.2, 32.7], [73.8, 75.0]], "agzi": [[31.3, 31.9]], "otur": [[33.4, 73.5]],
         "elLara": [[32.6, 75.1]], "elRara": [[31.4, 32.4], [32.6, 75.1]],
         "egil": [[0, 0], [33.6, 0], [34.0, 12], [34.7, 12], [35.1, 0]],
         "bak": [[0, 0.3, -0.1, 0.25], [31.6, 0.35, 0.3, 0.3], [32.3, 0.6, -0.05, 0.5], [33.6, 0.6, -0.1, 0.5], [35.0, 0.1, 0.45, 0.05],
                 [37.3, 0.55, 0.0, 0.45], [38.8, 0.05, 0.0, 0.0], [40.8, 0.0, 0.0, 0.0], [41.3, 0.25, 0.05, 0.2], [45.4, 0.5, 0.0, 0.4],
                 [47.3, 0.45, -0.05, 0.4], [50.3, 0.1, 0.4, 0.05], [52.5, 0.5, 0.0, 0.45], [54.8, 0.55, -0.05, 0.45], [58.4, 0.55, -0.1, 0.45],
                 [59.9, 0.3, 0.25, 0.2], [61.5, 0.5, 0.0, 0.4], [63.5, 0.2, 0.3, 0.15], [64.6, 0.5, 0.0, 0.4], [67.3, 0.45, 0.2, 0.4],
                 [70.4, 0.1, 0.3, 0.05], [71.0, 0.0, -0.2, 0.0], [72.9, 0.5, -0.1, 0.4], [73.8, -0.5, 0.0, -0.45]],
         "duygu": [[0, "yorgun"], [32.3, "mutlu"], [35.0, "notr"], [37.6, "yorgun"], [39.0, "sok"], [41.3, "yorgun"], [47.3, "saskin"], [50.3, "ofkeli"], [54.8, "sok"],
                   [58.4, "saskin"], [59.9, "korkmus"], [63.5, "yorgun"], [67.3, "saskin"], [70.4, "mutlu"]],
         "gozSok": [[0, 0], [38.9, 0], [39.0, 0.9], [40.8, 0.9], [41.3, 0.0], [58.3, 0.0], [58.4, 1.0], [59.4, 1.0], [59.9, 0.0]],
         "bosGoz": [[0, 0], [40.7, 0], [40.8, 1], [45.3, 1], [45.6, 0]],
         "elR": [[0, 95, -588], [31.4, 120, -700], [31.7, 40, -1000], [32.2, 40, -1000], [32.4, 120, -700], [32.6, 95, -588], [33.6, 95, -588],
                 [33.9, 160, -630], [34.7, 160, -630], [35.1, 95, -588], [36.5, 95, -588], [36.9, 40, -715], [37.2, 95, -588], [38.6, 95, -588],
                 [38.95, 40, -715], [41.0, 40, -715], [41.8, 95, -588], [58.4, 95, -588], [58.55, 90, -620], [59.4, 95, -588],
                 [63.7, 95, -588], [64.0, 130, -860], [65.0, 130, -860], [65.4, 95, -588], [70.0, 95, -588], [70.5, 95, -640], [71.1, 95, -640],
                 [71.5, 95, -1010], [72.9, 95, -1010], [73.3, 95, -640], [75.1, 95, -640]],
         "elL": [[0, -95, -588], [32.6, -150, -560], [32.75, -210, -560], [33.1, -210, -560], [33.5, -95, -588], [63.7, -95, -588],
                 [64.0, -130, -860], [65.0, -130, -860], [65.4, -95, -588], [70.0, -95, -588], [70.5, -95, -640], [71.1, -95, -640],
                 [71.5, -95, -1010], [72.9, -95, -1010], [73.3, -95, -640], [75.1, -95, -640]],
         "tutR": [[0, None], [36.5, "catal"], [70.0, None], [70.5, "hediyeKutu"]],
         "tilt": [[0, 0], [31.4, -5], [32.3, 3], [33.6, 0], [36.0, -3], [38.0, 2], [63.5, 0], [64.0, -6], [67.0, 0], [71.1, 8], [73.3, 0]],
         "gizle": [[75.0, 99]]}
ECE_S["konus"] = [k for k in konus(ECE_R) if k["t"] > 31 - SH]

# ================================================================== KUTU (sofranın üstü) + AYNA
KUTU = [[67.3, 1300, 1250, -14], [67.9, 1300, 1250, -14], [69.2, 640, 1150, -4], [70.0, 600, 1150, -2], [70.8, 560, 1700, 4]]
ANNE_EL = [[67.3, 1720, 1260, 0], [67.6, 1540, 1250, 1], [67.9, 1540, 1250, 1], [69.2, 880, 1150, 1], [69.8, 880, 1150, 1], [70.3, 1500, 1200, 0]]
ECE_EL = [[67.3, 600, 2500, 0], [69.6, 600, 2500, 0], [70.0, 600, 1170, 1], [70.8, 560, 1720, 1]]
ECE_A = {"id": "ece_badi", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "sacDagin": True,
         "yer": [[0, 1250, 1640, 1300], [75.0, 1250, 1640, 1300], [76.0, 540, 1640, 1300], [76.6, 540, 2080, 1300]],
         "yuru": [[75.0, 76.0]],
         "bak": [[0, -0.5, 0.0, -0.45], [76.0, 0.0, 0.05, 0.0], [77.4, 0.15, 0.0, 0.1], [78.6, 0.0, 0.0, 0.0]],
         "duygu": [[0, "mutlu"], [76.6, "notr"], [77.4, "uzgun"], [78.8, "kararli"]],
         "elR": [[0, 95, -555], [75.9, 95, -555], [76.6, 130, -425], [77.4, 95, -690], [78.4, 95, -690], [78.8, 130, -425]],
         "elL": [[0, -95, -555], [75.9, -95, -555], [76.6, -130, -425]],
         "tutR": [[0, "hediyeKutu"], [76.5, None]],
         "tilt": [[0, 0], [77.4, -6], [78.6, 4]]}

ORTAK = {"kurgu": KUR, "cam": CAM, "titre": {"saat": 2, "tepe": 1.5, "oda": 2, "salon": 1.5, "kutu": 1, "ayna": 1},
         "zil": [[0.6, VUR[2]]], "vurus": VUR, "el": EL, "uyan": [[U, 0], [U + 1.2, 1]], "yanakPara": U + 0.5,
         "odaKapi": [[0, 0.12], [28.8, 0.12], [29.8, 0.9]], "golge": [[16.6, 0, 0], [16.9, 0.1, 1], [21.8, 0.9, 1], [22.2, 1, 0]],
         "yorganAc": [[0, 0], [23.8, 0], [24.5, 1]], "tumsek": [[0, 0], [17.2, 0], [17.6, 1], [20.2, 1], [20.6, 0.4], [22.4, 0.4], [23.0, 0]],
         "roll": {"tepe": [[5.4, -14], [6.8, -5], [8.0, -1.5], [11.8, 0]]}, "sandalye": [[0, 0], [32.7, 0], [33.0, 45], [33.5, 0]], "masaVur": 60.05, "bantYatak": 26.05, "eceOnde": [[24.6, 99]], "dusenPara": DUSEN,
         "salonKapi": [[0, 0], [31.0, 0], [31.2, 1], [32.0, 1], [32.3, 0], [74.3, 0], [74.6, 1], [75.0, 1]],
         "flashT": 39.3, "kutu": KUTU, "anneEl": ANNE_EL, "eceEl": ECE_EL,
         "kar": {"tepe": {"ece": ECE_T}, "oda": {"ece": ECE_O}, "salon": {"ece": ECE_S, "anne": ANNE_S}, "ayna": {"ece": ECE_A}}}


# ================================================================== CANLI BAKIŞ: göz/baş mikro hareketleri (1-2 sn'de bir küçük sakkad)
def _ara(keys, t):
    if t <= keys[0][0]:
        return list(keys[0][1:])
    for a, b in zip(keys[:-1], keys[1:]):
        if t <= b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            return [x + (y - x) * u for x, y in zip(a[1:], b[1:])]
    return list(keys[-1][1:])


def canli(keys, t0, t1, tohum, amp):
    import random
    rnd = random.Random(tohum)
    base = sorted(keys, key=lambda k: k[0])
    out = [list(k) for k in base]
    t, onceki = t0 + rnd.uniform(0.3, 0.9), [0.0] * len(amp)
    while t < t1:
        if all(abs(t - k[0]) > 0.4 for k in base):
            off = [rnd.uniform(-a, a) for a in amp]
            out.append([R3(t - 0.1)] + [R3(v + o) for v, o in zip(_ara(base, t - 0.1), onceki)])
            out.append([R3(t)] + [R3(v + o) for v, o in zip(_ara(base, t), off)])
            onceki = off
        else:
            onceki = [0.0] * len(amp)
        t += rnd.uniform(0.9, 1.8)
    return sorted(out, key=lambda k: k[0])


ECE_O["bak"] = canli(ECE_O["bak"], 16.6, 31.0, 11, (0.12, 0.07, 0.07))
ECE_S["bak"] = canli(ECE_S["bak"], 31.0, 75.0, 12, (0.1, 0.07, 0.06))
ANNE_S["bak"] = canli(ANNE_S["bak"], 31.0, 75.0, 13, (0.1, 0.06, 0.06))
ECE_A["bak"] = canli(ECE_A["bak"], 75.0, 80.0, 14, (0.08, 0.05, 0.05))
ECE_S["tilt"] = canli(ECE_S["tilt"], 31.0, 75.0, 15, (2.5,))
ANNE_S["tilt"] = canli(ANNE_S["tilt"], 31.0, 75.0, 16, (2.5,))
ECE_O["tilt"] = canli(ECE_O["tilt"], 16.6, 26.0, 17, (2.0,))

# ================================================================== ZAMAN KAYDIRMA (eski 16,6 sn ve sonrası -> SH sn öne)
ARALIK = {"yuru", "gizle", "agzi", "zil", "eceOnde", "elLara", "elRara", "otur"}
SKALER = {"masaVur", "flashT", "yanakPara", "bantYatak"}


def _k(t):
    return R3(t - SH) if isinstance(t, (int, float)) and t >= 16.6 else t


def kaydir(o, ad=None):
    if isinstance(o, dict):
        for key, v in o.items():
            if key == "konus":
                continue
            if key in SKALER:
                o[key] = _k(v)
            elif key in ARALIK and isinstance(v, list):
                o[key] = [[_k(a), _k(b)] for a, b in v]
            else:
                kaydir(v, key)
    elif isinstance(o, list):
        for x in o:
            if isinstance(x, list) and x and isinstance(x[0], (int, float)):
                x[0] = _k(x[0])
            elif isinstance(x, (dict, list)):
                kaydir(x)


kaydir(ORTAK)


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0.6, "b11_alarm_bip", 0.55, sure=R3(VUR[2] - 0.6)),
       E(VUR[0], "b11_bardak", 0.7), E(VUR[1], "el_para_sayma", 0.5, sure=0.8), E(VUR[2], "el_b5_vurus", 0.55, sure=0.5),
       E(5.4, "ortam/sehir", 0.1, sure=R3(31.0 - SH - 5.4), zarf=[[0, 0], [1.0, 1], [R3(31.0 - SH - 5.4), 1]]),
       E(5.4, "muzik/hafif_komik", 0.16, sure=R3(31.0 - SH - 5.4), zarf=[[0, 0], [0.6, 1], [R3(31.0 - SH - 6.4), 1], [R3(31.0 - SH - 5.4), 0]]),
       E(U, "el_kumas_burus", 0.4),
       E(17.25, "el_kumas_burus", 0.5), E(23.8, "el_kumas_firlat", 0.55), E(24.9, "el_kagit", 0.4), E(26.0, "el_kumas_dus", 0.3), E(28.4, "ayak_sesleri", 0.3, sure=2.4),
       E(31.0, "ortam/b7_salon_aksam", 0.18, sure=R3(80.0 - 31.0 - 5.0), zarf=[[0, 0], [1.0, 1], [43.0, 1], [44.0, 0]]),
       E(31.2, "ayak_sesleri", 0.28, sure=1.6), E(34.1, "el_opucuk", 0.55),
       E(35.0, "muzik/b7_sofra_komik", 0.14, sure=4.2, zarf=[[0, 0], [1.0, 1], [3.6, 1], [4.2, 0]]),
       E(36.9, "el_catal_tik", 0.35),
       E(39.25, "el_sok_vurgu", 0.6), E(39.3, "b11_flash_ses", 0.8), E(40.8, "b10e_kalp", 0.4, sure=1.6, zarf=[[0, 1], [1.6, 0]]),
       E(60.05, "el_b5_vurus", 0.7, sure=0.6), E(60.08, "el_tabak_tak", 0.5),
       E(63.5, "muzik/b7_sofra_komik", 0.13, sure=R3(80.0 - 63.5), zarf=[[0, 0], [1.2, 1], [80.0 - 63.5 - 1.5, 1], [80.0 - 63.5, 0]]),
       E(68.0, "el_kagit_tezgah", 0.45), E(74.0, "ayak_sesleri", 0.28, sure=1.2)]
for e in SFX:
    if e["at"] >= 16.6:
        e["at"] = R3(e["at"] - SH)


def bolumler():
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def ins(t0):
    return {"kind": "b11_ev", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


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
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Ece'nin evi · akşam", "transition": "kesme", "cast": {},
           "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 1", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}")
