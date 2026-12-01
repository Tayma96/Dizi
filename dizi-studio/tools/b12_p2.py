"""7/24 Bölüm 11 (yeni; dosyalar 724-12-*), Parça 2 (kullanıcının metni AYNEN: bolumler.md "Bölüm 11 (yeni; dosyalar 724-12-*), Parça 2").
Senarist yardımcısı planı: docs/diziler/724/b11-p2-senarist.md. Kullanıcı kararları: doğaçlama replikler onaylı (sağlıkçı "Yine bayıldı! Hızlı gidelim!",
anne "Kızım!"); yorgun kadın doktor (doktor724, başında gözlük); kapanış A; POV'daki Mert kusursuz (iz yok), konuşmaz, göz kırpmaz.
Akış: gözler açılır (bip) -> POV: ters ışıkta siluet, ışık bandında gözler maviye döner, göz kırpma, netleme kayar, Mert (gülümser, alnına
uzanır, maskeyi düzeltir) -> çığlık maskenin içinde kalır (buğu, eller battaniyede) -> POV: Mert eğilir, kararır -> ambulans içi: yeniden bayılır,
"Kızım!", sağlıkçı "Yine bayıldı! Hızlı gidelim!" (kabin bölmesine vurur) -> hastane girişi (ACİL, ambulans durur, kapılar) -> koridor (tekerler,
ayaklar; tavandan floresanlar, kanatlı kapı) -> perde annenin önünde kapanır -> göz makrosu (ışık kalemi, göz bebeği küçülür) -> muayene
(steteskop, tansiyon, oksimetre) -> perde önü: doktor D1, D2 -> kapanış A.
Önce ses türevleri: python3 tools/b12_p2_ses.py ; sonra bu betik.
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-12-p2"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-12-p2-ses/manifest.json"))
SEC = {"A1": "A_04", "S1": "A_01", "D1": "A_06", "D2": "A_08"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"A1": "anne724", "S1": "saglikci112", "D1": "doktor724", "D2": "doktor724"}
LABEL = {"A1": "ANNE", "S1": "SAĞLIKÇI", "D1": "DOKTOR", "D2": "DOKTOR"}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"A1": 7.35, "S1": 8.5, "D1": 19.1, "D2": 24.6}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 30.0


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])


def konus(rs):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in rs]


def kel(r, i):
    w = TAKE[r]["words"][i]
    return R3(L[r] + VF + w["start"]), R3(L[r] + VF + w["end"])


def kesme(liste, t, a, b=None, t1=None):
    if liste:
        liste.append([R3(t - 0.004)] + liste[-1][1:])
    liste.append([R3(t)] + list(a))
    if b:
        liste.append([R3(t1 - 0.004)] + list(b))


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


# ================= KURGU
KUR = [[0, "ambYuz"], [0.4, "ambPov"], [4.6, "ambYuz"], [6.0, "ambPov"], [7.2, "ambIc"], [10.4, "hastaneDis"], [11.9, "koridorAyak"],
       [12.8, "koridorTavan"], [14.2, "perdeDis"], [15.2, "gozMakro"], [16.6, "muayene"], [18.4, "perdeOnu"], [27.2, "kapanis"]]
YUZ = []
kesme(YUZ, 0, (540, 860, 1.17), (540, 870, 1.2), 0.4)
kesme(YUZ, 4.6, (540, 940, 1.22), (540, 930, 1.32), 6.0)        # çığlık: yavaş yaklaşma (gerilim)
POV = [[0.4, 540, 960, 1.0], [7.2, 540, 960, 1.0]]
IC = []
kesme(IC, 7.2, (670, 1180, 1.3), (660, 1170, 1.38), 10.4)
DIS = [[10.4, 530, 1150, 0.98], [11.9, 525, 1170, 1.03]]
AYAK = [[11.9, 540, 1800, 1.12], [12.8, 560, 1800, 1.14]]
TAV = [[12.8, 540, 880, 1.12], [14.2, 540, 860, 1.2]]
PDIS = [[14.2, 600, 1200, 1.22], [15.2, 640, 1170, 1.3]]
GOZ = [[15.2, 540, 980, 1.0], [16.6, 548, 970, 1.08]]
MUA = [[16.6, 700, 1190, 1.28], [18.4, 700, 1170, 1.36]]
PON = []
kesme(PON, 18.4, (560, 1200, 1.12), (560, 1180, 1.16), 19.6)      # doktor perdeyi aralar (geniş-orta)
kesme(PON, 19.6, (560, 1150, 1.34), (560, 1140, 1.38), 21.0)      # iki çekim: D1 başlar
kesme(PON, 21.0, (760, 1160, 1.95), (760, 1150, 2.05), 24.4)      # anne yakın: rahatlama -> "şok"ta kaş çatma
kesme(PON, 24.4, (330, 1150, 1.95), (330, 1140, 2.02), 26.3)      # doktor yakın: D2, not alır
kesme(PON, 26.3, (560, 1150, 1.34), (560, 1140, 1.38), 27.2)      # iki çekim: anne başını sallar, gözü perdede
# kapanış: önce perde aralığında uyuyan Ece (sol), sonra kamera sağa kayıp koridordaki sağlıkçıyı orta planda yakalar
KAP = [[27.2, 300, 1280, 1.05], [27.9, 310, 1280, 1.07], [28.45, 800, 1180, 1.32], [30, 810, 1170, 1.36]]
CAM = {"ambYuz": YUZ, "ambPov": POV, "ambIc": IC, "hastaneDis": DIS, "koridorAyak": AYAK, "koridorTavan": TAV, "perdeDis": PDIS,
       "gozMakro": GOZ, "muayene": MUA, "perdeOnu": PON, "kapanis": KAP}

# ---------------- EKG: P1'in yarım kalan bipi 0.0'da tamamlanır; uyanınca hızlanır, çığlıkta sıçrar, bayılınca yavaşlar (ambulans 0-10.4)
BIP = [0.0]
t = 0.0
for ara in [0.66] * 6 + [0.46] * 4 + [0.42] * 4 + [0.6, 0.7, 0.8] + [0.9] * 3:
    t += ara
    if t > 10.4:
        break
    BIP.append(R3(t))
# hastane monitörü: sakin (~72/dk)
BIP2 = [R3(16.7 + i * 0.83) for i in range(17) if 16.7 + i * 0.83 < 30]
# kalp atışı (POV; Ece'nin kendi kalbi, hızlı)
KALP = [R3(0.45 + i * 0.5) for i in range(9)] + [R3(4.6 + i * 0.38) for i in range(4)] + [R3(6.0 + i * 0.42) for i in range(3)]

# ================= ÜST AÇI (Ece'nin yüzü)
BUGU = [[0, 0.2], [0.1, 0.6], [0.4, 0.1], [4.6, 0.2], [4.7, 1.0], [5.95, 1.0], [6.0, 0.4]]
ECE_Z = {"id": "ece_badi_guzel", "yay": 1, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]], "yer": [[0, 540, 2700, 2600]],
         "goz": [[0, 1], [0.06, 1], [0.16, 0], [4.6, 0]], "gozSok": [[0, 0], [0.12, 0.45], [4.6, 0.5], [4.68, 0.62]],
         "duygu": [[0, "korkmus"], [4.62, "korkmus"]], "solgun": [[0, 0.45]], "sacDalga": [[0, 0.25]], "oksijen": [[0, 1]], "nefes": [[0, 2.6], [4.6, 3.2]],
         "maskeBugu": BUGU, "bak": [[0, 0, -0.4, 0], [0.2, 0.2, -0.6, 0.05], [4.6, 0.3, -0.7, 0.1], [5.3, -0.2, -0.7, -0.05], [5.8, 0.25, -0.65, 0.08]],
         "tilt": [[0, -3], [4.62, -6], [4.8, 2], [5.0, -5], [5.2, 3], [5.5, -4], [5.9, 1]], "kirpmaz": [[0, 99]]}
YUZ_P = {"tutun": [[0, 0], [4.7, 0], [4.85, 1], [5.95, 1], [6.0, 0]]}
# koridorda sedyede (gözler kapalı)
ECE_K = {"id": "ece_badi_guzel", "yay": 1, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]], "yer": [[0, 540, 2700, 2600]], "goz": [[0, 1]], "duygu": [[0, "baygin"]],
         "solgun": [[0, 0.5]], "sacDalga": [[0, 0.25]], "oksijen": [[0, 1]], "nefes": [[0, 1.2]],
         "maskeBugu": [[12.8, 0], [13.0, 0.8], [13.6, 0], [14.0, 0.6]], "tilt": [[0, -2], [13.5, 2]]}
BANT = []
t, ara = 12.85, 0.42
while t < 14.2:
    BANT.append([R3(t), R3(t + 0.36)])
    t += ara
    ara = max(0.26, ara * 0.9)

# ================= POV (Ece'nin gözünden): sağlıkçı (gölgede) / Mert (ışıkta)
FIG = {"yay": 1, "dogalKol": True, "yer": [[0, 540, 2822, 2600]], "elL": [[0, 120, 2700]], "elR": [[0, 960, 2700]], "kirpmaz": [[0, 99]],
       "bak": [[0, 0, 0.15, 0]], "tilt": [[0, -2]]}
SAG_P = {**FIG, "id": "saglikci112", "duygu": [[0, "kararli"]], "iris": [[0, None], [2.66, "#3f8fd8"], [3.2, None]]}
MERT_P = {**FIG, "id": "mert_pov724", "duygu": [[0, "notr"], [4.15, "mutlu"]], "tilt": [[0, -2], [4.2, 4], [7.2, 6]],
          "bak": [[0, 0, 0.15, 0], [4.0, 0.05, 0.2, 0.02]]}
POV_P = {"kapak": [[0.4, 0.3], [0.75, 0.62], [1.1, 0.5], [1.7, 0.78], [3.26, 0.78], [3.33, 0], [3.41, 0], [3.5, 0.85], [4.6, 0.88],
                   [6.0, 0.9], [6.55, 0.62], [6.85, 0.38], [7.05, 0.1], [7.2, 0]],
         "bgBlur": [[0.4, 11], [3.45, 9], [3.62, 0], [3.95, 0], [4.25, 6], [6.0, 6], [7.2, 16]],
         "yuzBlur": [[0.4, 10], [2.4, 7], [3.45, 9], [3.95, 8], [4.3, 0], [6.0, 0], [6.6, 4], [7.2, 14]],
         "yuzIsik": [[0.4, 0.12], [2.45, 0.12], [2.8, 1.0], [3.15, 0.15], [3.55, 0.15], [3.85, 1.0], [4.15, 0.85], [6.0, 0.82], [7.2, 0.5]],
         "povBant": [[2.45, 3.25], [3.55, 4.2]], "mertK": [[0, 0], [3.42, 0], [3.8, 1]],
         "egilPov": [[0.4, 0, 0, 1], [4.6, 0, 40, 1.05], [6.0, 0, 50, 1.06], [7.2, 0, 160, 1.38]],
         "povBugu": [[0.4, 0.15], [0.9, 0.6], [1.4, 0.1], [1.9, 0.55], [2.4, 0.1], [2.9, 0.6], [3.4, 0.1], [3.9, 0.7], [4.4, 0.1], [6.0, 0.3], [6.5, 0.8], [7.2, 0.4]],
         "kalp": KALP,
         "elAlin": [[0.4, 640, -300, 0], [3.85, 640, -300, 0], [4.08, 600, 110, 1], [4.3, 596, 130, 1], [4.5, 640, -200, 0]],
         "elMaske": [[0.4, 600, 2500, 0], [4.25, 600, 2500, 0], [4.45, 640, 1700, 1], [4.6, 646, 1696, 1], [6.0, 646, 1696, 1], [6.3, 600, 2500, 0]]}

# ================= AMBULANS İÇİ (P1 düzeni)
EA_Y = (1300, 1420, 980)
EA_YAT = -82
EA_BOYUN = dunya(EA_Y, EA_YAT, (-28, -655))
EA_OMUZ = dunya(EA_Y, EA_YAT, (75, -585))
EL_TUT = (842, 1338)
el_tut_rel = goreli(EA_Y, EA_YAT, EL_TUT)
ECE_A = {"id": "ece_badi_guzel", "yay": 1, "elGoreli": True, "dogalKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]], "yer": [[0, *EA_Y]], "yat": [[0, EA_YAT]],
         "goz": [[0, 1]], "solgun": [[0, 0.55]], "sacDalga": [[0, 0.25]], "duygu": [[0, "baygin"]], "oksijen": [[0, 1]], "nefes": [[0, 1.0]],
         "maskeBugu": [[7.2, 0.5], [7.6, 0], [8.6, 0.6], [9.4, 0], [10.2, 0.5]], "elL": [[0, *el_tut_rel]], "elPozL": [[0, "acik"]],
         "tilt": [[0, 22], [7.25, 22], [7.55, 38], [7.75, 32], [7.95, 35]]}
SAG = {"id": "saglikci112", "yay": 1, "dogalKol": True, "onKol": True, "oje": "#e2b8a0", "yer": [[0, 600, 1830, 1150]], "egil": [[0, 6], [8.4, 2], [8.6, -4], [10.0, -2]],
       "elR": [[0, 730, 1240], [7.3, 730, 1240], [7.6, EA_OMUZ[0], EA_OMUZ[1] - 6], [7.75, EA_OMUZ[0] + 10, EA_OMUZ[1] - 2], [7.9, EA_OMUZ[0] - 4, EA_OMUZ[1] - 8], [8.05, EA_OMUZ[0] + 10, EA_OMUZ[1] - 2], [8.4, EA_OMUZ[0], EA_OMUZ[1] - 6], [8.7, 730, 1240], [10.4, 730, 1240]],
       "elL": [[0, 430, 1185], [8.45, 430, 1185], [8.75, 330, 1000], [9.0, 300, 1010], [9.12, 322, 1004], [9.25, 300, 1010], [9.4, 322, 1004], [9.9, 420, 1150], [10.4, 430, 1185]],
       "elPozR": [[0, "acik"]], "elPozL": [[0, "acik"]],
       "bak": [[0, -0.3, 0.75, -0.2], [7.25, 0.5, -0.5, 0.3], [7.8, -0.2, 0.7, -0.1], [8.45, -0.8, -0.2, -0.6], [10.0, -0.5, 0.3, -0.3]],
       "duygu": [[0, "kararli"], [7.3, "sok"], [8.45, "ofkeli"], [10.0, "kararli"]], "tilt": [[0, 6], [8.5, -4]], "konus": konus(["S1"])}
ANNE_A = {"id": "anne724", "yay": 1, "dogalKol": True, "oje": "#e8b8a0", "yer": [[0, 975, 1800, 1100]],
          "elL": [[0, EL_TUT[0] - 14, EL_TUT[1] + 16], [7.35, EL_TUT[0] - 14, EL_TUT[1] + 16], [7.5, EL_TUT[0] - 4, EL_TUT[1] + 8]],
          "elR": [[0, EL_TUT[0] + 22, EL_TUT[1] - 12], [7.35, EL_TUT[0] + 22, EL_TUT[1] - 12], [7.5, EL_TUT[0] + 12, EL_TUT[1] - 2]],
          "elPozL": [[0, "tut"]], "elPozR": [[0, "tut"]], "duygu": [[0, "agliyor"], [7.3, "dehset"], [8.4, "agliyor"]], "tears": [[0, 0.8]],
          "gozSok": [[0, 0], [7.28, 0], [7.35, 1.0], [8.4, 0.5]],
          "bak": [[0, -0.5, 0.5, -0.35], [7.3, -0.7, 0.4, -0.5], [8.5, -0.8, -0.2, -0.6], [9.6, -0.6, 0.5, -0.45]],
          "nefes": [[0, 2.6]], "tilt": [[0, -8], [7.35, -2], [8.4, -10]], "konus": konus(["A1"])}

# ================= KORİDOR (alçak takip)
SAG_AY = {"id": "saglikci112", "yay": 1, "yer": [[0, 260, 1900, 2400]], "kos": [[0, 99]]}
ANNE_AY = {"id": "anne724", "yay": 1, "yer": [[0, 860, 1965, 2500]], "kos": [[0, 99]], "duygu": [[0, "agliyor"]]}

# ================= PERDE DIŞI: hemşire anneyi tutar, perde kapanır
ANNE_PD = {"id": "anne724", "yay": 1, "dogalKol": True, "oje": "#e8b8a0", "yer": [[0, 720, 1900, 1150], [14.6, 690, 1900, 1150]],
           "elL": [[0, 560, 1260], [14.5, 520, 1200], [14.9, 560, 1240]], "elR": [[0, 730, 1260], [14.6, 720, 1250]], "elPozR": [[0, "tut"]], "elPozL": [[0, "acik"]],
           "duygu": [[0, "agliyor"]], "tears": [[0, 0.8]], "bak": [[0, -0.7, 0.1, -0.5], [14.8, -0.5, 0.2, -0.35]], "nefes": [[0, 3.0]],
           "tilt": [[0, -6], [14.9, 4]]}
HEM = {"id": "hemsire724", "yay": 1, "dogalKol": True, "yer": [[0, 400, 1900, 1110]], "elR": [[0, 600, 1190]], "elL": [[0, 610, 1310]],
       "elPozR": [[0, "acik"]], "elPozL": [[0, "acik"]], "duygu": [[0, "uzgun"]], "bak": [[0, 0.7, 0.1, 0.5]], "tilt": [[0, 6]]}
PDIS_P = {"perdeKenar": [[14.2, -640], [14.95, 560], [15.2, 560]]}

# ================= GÖZ MAKROSU
GOZ_P = {"kapakAc": [[15.2, 0], [15.5, 0], [15.82, 1]], "basparmak": [[15.2, 640, 400, 0], [15.42, 560, 830, 1], [15.82, 560, 712, 1]],
         "kalemVar": [[15.2, 0], [15.55, 1]], "kalemIsik": [[15.95, 0], [16.0, 1]], "bebek": [[16.0, 0], [16.5, 1]]}

# ================= MUAYENE
EM_Y = EA_Y
EM_YAT = -82
STET = dunya(EM_Y, EM_YAT, (10, -540))
MANSON = dunya(EM_Y, EM_YAT, (-112, -585))
OKS = dunya(EM_Y, EM_YAT, (-150, -425))
ECE_M = {"id": "ece_badi_guzel", "yay": 1, "elGoreli": True, "dogalKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]], "yer": [[0, *EM_Y]], "yat": [[0, EM_YAT]],
         "goz": [[0, 1]], "solgun": [[0, 0.45]], "sacDalga": [[0, 0.25]], "duygu": [[0, "baygin"]], "oksijen": [[0, 1]], "nefes": [[0, 1.0]],
         "maskeBugu": [[16.6, 0.4], [17.0, 0], [17.9, 0.6], [18.4, 0.2]], "elL": [[0, -150, -430]], "elPozL": [[0, "acik"]], "tilt": [[0, 22]]}
DOK_Y = (790, 1830, 1150)
DOK_BOYUN = (790, R3(1830 - 1150 * 0.66))
DOK_M = {"id": "doktor724", "yay": 1, "dogalKol": True, "yer": [[0, *DOK_Y]], "egil": [[0, 2], [17.0, 6], [18.1, 2]],
         "elR": [[0, 810, 1200], [16.6, 810, 1200], [16.7, 790, 1192], [16.8, 818, 1204], [16.9, 790, 1192], [17.05, STET[0] + 14, STET[1] - 6], [18.1, STET[0] + 14, STET[1] - 6], [18.4, 850, 1210]],
         "elL": [[0, 770, 1210], [16.6, 770, 1210], [16.7, 796, 1202], [16.8, 768, 1212], [16.9, 796, 1202], [17.05, 720, 1180], [18.4, 720, 1180]],
         "elPozR": [[0, "tutam"]], "elPozL": [[0, "tut"]], "tutL": [[0, None], [17.05, "kalem"]], "duygu": [[0, "notr"], [17.3, "dusunceli"], [18.1, "notr"]],
         "bak": [[0, -0.2, 0.6, -0.1], [17.1, -0.5, 0.4, -0.2], [17.9, 0.7, -0.5, 0.35], [18.25, -0.7, 0.1, -0.5]], "tilt": [[0, 2], [17.1, 8], [18.0, 2]]}
MUA_P = {"stet": list(STET), "stetK": [[16.6, 0], [17.0, 0], [17.05, 1], [18.1, 1], [18.2, 0]], "manson": [[16.6, 0.1], [17.2, 0.1], [18.2, 1.0], [18.4, 0.9]],
         "mansonYer": [*MANSON, -82 + 90], "oksimetre": list(OKS), "dokBoyun": list(DOK_BOYUN), "spo2": [[16.6, 96], [18.4, 98]]}

# ================= PERDE ÖNÜ: doktor (solda) + anne (sağda)
d1yok = kel("D1", 4)       # "yok."
d1sok = kel("D1", 6)       # "şoktan"
DOK_P = {"id": "doktor724", "yay": 1, "dogalKol": True, "elGoreli": True, "onKol": True, "yer": [[0, 330, 1900, 1150]],
         "bak": [[0, -0.6, 0.0, -0.45], [18.75, 0.45, 0.0, 0.35], [25.0, 0.2, 0.6, 0.15], [25.9, 0.45, 0.0, 0.35]],
         "duygu": [[0, "yorgun"], [19.1, "notr"], [d1yok[1], "yorgun"], [24.6, "notr"], [27.6, "yorgun"]],
         "tutL": [[0, "pano"]], "tutR": [[0, None], [24.9, "kalem"], [27.1, None]],
         "elL": [[0, -175, -330], [24.6, -175, -330], [24.9, -70, -500], [26.0, -70, -500], [26.3, -175, -330]],
         "elR": [[0, 110, -360], [18.4, 90, -600], [18.75, 110, -360], [24.7, 110, -360], [24.95, -10, -520], [25.2, 4, -515], [25.45, -12, -522], [25.7, 6, -514], [26.0, -10, -520], [26.6, 40, -560], [27.0, 52, -585], [27.3, 110, -380]],
         "elPozL": [[0, "tut"]], "elPozR": [[0, "acik"], [24.9, "tut"], [27.1, "acik"]],
         "tilt": [[0, 0], [21.2, -3], [24.6, 2], [27.0, -2]], "konus": konus(["D1", "D2"])}
ANNE_P = {"id": "anne724", "yay": 1, "dogalKol": True, "elGoreli": True, "onKol": True, "oje": "#e8b8a0", "yer": [[0, 760, 1900, 1120]],
          "bak": [[0, -0.6, 0.0, -0.4], [d1sok[0], -0.95, 0.1, -0.7], [d1sok[0] + 1.2, -0.6, 0.0, -0.45], [26.4, -0.95, 0.05, -0.75]],
          "duygu": [[0, "korkmus"], [d1yok[1], "agliyor"], [d1sok[0], "dusunceli"], [26.5, "uzgun"]],
          "tears": [[0, 0.4], [d1yok[1], 0.7]],
          "nefes": [[0, 0.3], [d1yok[1], 3.2], [d1yok[1] + 1.2, 1.4]], "omuzDus": [[0, 0], [d1yok[1], 0], [d1yok[1] + 0.35, 0.9], [24.6, 0.5]],
          "goz": [[0, 0], [d1yok[1], 0], [d1yok[1] + 0.15, 0.7], [d1yok[1] + 0.6, 0.6], [d1yok[1] + 0.8, 0]],
          "elL": [[0, -30, -500], [d1yok[1], -30, -500], [d1yok[1] + 0.4, -20, -540]], "elR": [[0, 20, -490], [d1yok[1], 20, -490], [d1yok[1] + 0.4, 30, -545]],
          "elPozL": [[0, "tut"]], "elPozR": [[0, "tut"]],
          "tilt": [[0, 2], [26.45, 2], [26.6, 8], [26.75, 1], [26.9, 7], [27.1, 2]]}
PON_P = {"perdeAc": [[18.4, 0], [18.8, 1]]}

# ================= KAPANIŞ
ECE_KP = {"id": "ece_badi_guzel", "yay": 1, "elGoreli": True, "dogalKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]], "yer": [[0, 470, 1440, 600]], "yat": [[0, -82]],
          "goz": [[0, 1]], "duygu": [[0, "baygin"]], "oksijen": [[0, 1]], "nefes": [[0, 1.0]], "elL": [[0, -150, -430]], "tilt": [[0, 22]]}
SAG_K = {"id": "saglikci112", "yay": 1, "dogalKol": True, "elGoreli": True, "onKol": True, "yer": [[0, 760, 1750, 895], [27.2, 760, 1750, 895], [28.0, 900, 1760, 900], [29.45, 900, 1760, 900], [30, 1180, 1770, 905]],
         "yuru": [[27.2, 28.0], [29.45, 30]],
         "bak": [[0, 0.6, 0.1, 0.5], [28.3, 0.6, 0.1, 0.5], [28.6, -0.85, 0.05, -0.75], [28.95, -0.6, 0.45, -0.5], [29.35, -0.6, 0.45, -0.5], [29.5, 0.7, 0.1, 0.6]],
         "elR": [[0, 150, -430], [28.6, 150, -430], [28.85, 125, -600], [29.0, 112, -650], [29.15, 124, -632], [29.3, 110, -655], [29.45, 150, -430]],
         "elL": [[0, -150, -430]], "elPozR": [[0, "acik"], [28.8, "tut"], [29.45, "acik"]], "elPozL": [[0, "acik"]],
         "duygu": [[0, "yorgun"], [28.6, "dusunceli"]], "tilt": [[0, 0], [28.6, -4], [28.9, -12], [29.4, -6], [29.6, 0]]}

ORTAK = {"kurgu": KUR, "cam": CAM, "titre": {"ambYuz": 1.6, "ambPov": 3.0, "ambIc": 2.4, "hastaneDis": 2.0, "koridorAyak": 6, "koridorTavan": 4, "perdeDis": 2.2,
                                             "gozMakro": 1.2, "muayene": 1.4, "perdeOnu": 1.2, "kapanis": 1.0},
         "roll": {"ambIc": [[7.2, -1.0], [8.8, 0.9], [10.4, -0.8]], "koridorTavan": [[12.8, -2], [13.5, 2], [14.2, -1.5]], "ambYuz": [[4.6, 0], [6.0, -2]]},
         "sars": [[0, 0], [8.95, 0], [9.0, 0.08], [9.1, 0], [9.22, 0.08], [9.32, 0], [11.0, 0], [11.05, 0.12], [11.25, 0], [14.0, 0], [14.05, 0.15], [14.25, 0]],
         **YUZ_P, **POV_P, **PDIS_P, **GOZ_P, **MUA_P, **PON_P,
         "ambX2": [[10.4, 1750], [11.1, 268], [11.9, 262]], "fren": [[10.4, 0], [10.95, 0], [11.0, 1]], "arkaKapi": [[11.3, 0], [11.7, 1]], "camKapi": [[11.2, 0], [11.6, 1]],
         "kay2": [[11.9, 0], [12.8, 1000]], "bantlar": BANT, "kanat": [13.95, 14.24],
         "bipler": BIP, "bipler2": BIP2, "maskeAl": 0, "spo": [[0, 93], [5.0, 91], [10.4, 94]],
         "karart": [[0, 0], [29.7, 0], [30, 1]],
         "kar": {"ambYuz": {"ece": ECE_Z}, "ambPov": {"sag": SAG_P, "mert": MERT_P}, "ambIc": {"ece": ECE_A, "sag": SAG, "anne": ANNE_A},
                 "koridorAyak": {"sag": SAG_AY, "anne": ANNE_AY}, "koridorTavan": {"ece": ECE_K}, "perdeDis": {"anne": ANNE_PD, "hem": HEM},
                 "muayene": {"ece": ECE_M, "dok": DOK_M}, "perdeOnu": {"dok": DOK_P, "anne": ANNE_P}, "kapanis": {"ece": ECE_KP, "sag": SAG_K}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "b12p2_ekg", 0.32, sure=10.6),
       E(0, "b12p2_su_alti", 0.28, sure=7.3, zarf=[[0, 0.3], [0.4, 1], [7.0, 1], [7.3, 0.4]]),
       E(0.4, "b12p2_kalp", 0.5, sure=6.9),
       E(0.4, "b12p2_maske_nefes", 0.28, sure=6.8),
       E(0.4, "muzik/b10p2_drone_alt", 0.22, sure=10.0, zarf=[[0, 0], [1.0, 1], [8.5, 1], [10.0, 0]]),
       E(2.5, "b12p2_vin", 0.25), E(3.33, "b12p2_kirp", 0.3),
       E(4.05, "b12p2_eldiven", 0.35), E(4.45, "b12p2_maske_tik", 0.45),
       E(4.62, "b12p2_maske_ciglik", 0.85),
       E(7.2, "b12s_siren_ic", 0.28, sure=3.9), E(7.2, "el_araba_ici", 0.3, sure=3.3),
       E(8.98, "b12p2_vurus", 0.6), E(9.2, "b12p2_vurus", 0.55),
       E(10.4, "b12p2_siren_dur", 0.55), E(10.4, "ortam/sehir_gece", 0.18, sure=1.5),
       E(10.95, "b12p2_fren", 0.35), E(11.2, "asansor_kapi", 0.35), E(11.3, "b12p2_klak", 0.5), E(11.72, "b12p2_klak", 0.6),
       E(11.9, "ortam/hastane", 0.25, sure=18.1, zarf=[[0, 1], [6.5, 1], [7.5, 0.6], [18.1, 0.6]]),
       E(11.9, "b12p2_teker", 0.5, sure=2.3), E(11.95, "adim_kosu_4", 0.4), E(12.6, "adim_kosu_1", 0.35),
       E(12.8, "ortam/b8_floresan", 0.12, sure=1.4),
       E(14.0, "b12p2_kanat", 0.6), E(14.25, "b12p2_perde", 0.5), E(14.3, "b12s_nefes_ver", 0.25),
       E(15.45, "b12p2_eldiven", 0.25), E(15.95, "b12p2_tik", 0.55),
       E(16.6, "b12p2_ekg_sakin", 0.22, sure=13.4),
       E(16.7, "b12p2_eldiven", 0.25), E(17.2, "b12p2_manson", 0.45), E(17.6, "b12p2_anons", 0.16),
       E(18.4, "b12p2_perde", 0.45),
       E(18.6, "muzik/huzunlu_piyano", 0.1, sure=11.4, zarf=[[0, 0], [1.5, 1], [10.6, 1], [11.4, 0]]),
       E(21.15, "b12s_nefes_ver", 0.35), E(26.95, "b12p2_tik", 0.35),
       E(27.2, "b12p2_adim_uzak", 0.3), E(29.45, "b12p2_adim_uzak", 0.25)]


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
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r], "sozBekle": True, "cumleBol": True}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Ambulans · hastane", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 2", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; bip {len(BIP)}; D1 yok {d1yok} şok {d1sok}")
