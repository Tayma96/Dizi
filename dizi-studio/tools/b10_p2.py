"""7/24 Bölüm 10, Parça 2 (kullanıcının metni AYNEN: bolumler.md "Bölüm 10, Parça 2"; kararlar b10-p2-yonetmen.md; SES KİLİDİ b10-p2-ses-plani.md).
TAM KORKU. Vahşet gölgede: ısırma net, koparma duvardaki gölgeden, kan yalnız Ece'nin yüzünde, ceset omuzdan yukarısı karanlıkta.
Altyapı P1 v2 ile aynı: yan dünyası (market724yan), çekim başına kamera (yanKam), dünya konumlu karakterler (yerW).
Ses: tek katman efekt/b10p2_kok (ortam+efekt+müzik+binaural ense sesleri) + replikler (L1 B_01_bogaz, Y1 B_03, E1 B_05).
Kullanım: python3 tools/b10_p2.py  -> public/episodes/724-10-p2.json + public/voice/724-10-p2/manifest.json
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ARGV = sys.argv[1:]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b10_p1 as P  # noqa: E402  (B9/B10 P1 tabanı: market durumu, depo kapısı, ışık dili)
sys.argv = [sys.argv[0]] + _ARGV
KF, R3, fr = P.KF, P.R3, P.fr
KARE = 30
VF = 2 / KARE

EP = "724-10-p2"
VD = f"{K}/public/voice/{EP}"
SD = f"{K}/public/voice/724-10-p2-ses"
MS = json.load(open(f"{SD}/manifest.json"))
SEC = json.load(open(f"{SD}/secim.json"))
TAKE = {r: dict(MS[SEC[r]]) for r in ("L1", "Y1", "E1")}
TAKE["L1"]["file"] = "voice/724-10-p2-ses/B_01_bogaz.mp3"       # boğazı sıkılmış hâli (genel yönetmen kararı)
WHO = {"L1": "kacan724", "Y1": "yaratik724b", "E1": "ece_sivil"}
LABEL = {"L1": "ELİF", "Y1": "", "E1": "ECE"}
D = {r: TAKE[r]["duration"] for r in TAKE}
# ses planındaki başlangıçlar (ses kilidi): replik sesi tam bu saniyede başlar
SES = {"L1": 27.50, "Y1": 37.30, "E1": 43.90}
L = {r: fr(v - VF) for r, v in SES.items()}
SON = 53.5


def ws(r, i):
    return R3(L[r] + VF + TAKE[r]["words"][i]["start"])


def ve(r):
    return R3(L[r] + VF + D[r])


# ================================================================== konumlar (dünya, m)
E0, E1d, E2 = (1.55, 1.45), (1.75, 1.66), (2.15, 1.5)     # P1 sonu → kapının önü (kol) → açınca yana çekilir
M0, MATIL = (-0.6, 1.28), (1.28, 1.72)                     # kasa → depo kapısına atılır
EL0 = (-0.16, 1.64)                                         # P1 sonu
ELK = (0.35, 1.78)                                          # tavan köşesi (sol)
ELM = (-0.95, 1.6)                                          # Mert'in arkası (sol omzunun gerisi)
YK = (1.47, 2.55)                                           # yaratık: depo içi (kapı boşluğundan)
CES = {"t0": 17.5, "X": 1.45, "Z": 0.95, "aci": 8}          # ceset: omuzlar tezgâh ucunda, ayaklar doğuya
CANTA = (1.72, 1.5)

# ================================================================== ECE
E_W = KF().a(0, *E0, 1.6, 0).a(2.9, *E0, 1.6, 0).a(3.5, *E1d, 1.6, 0).a(12.0, *E1d, 1.6, 0).a(12.45, *E2, 1.6, 0).a(SON, *E2, 1.6, 0)
E_L = KF().a(0, -118, -430).a(3.0, -118, -430).a(3.5, -300, -470).a(12.05, -300, -470).a(12.4, -150, -520).a(15.0, -150, -520).a(15.1, -60, -640)
E_L.a(42.6, -60, -640).a(43.2, -118, -430).a(44.3, -125, -105).a(SON, -125, -105)
E_R = KF().a(0, 112, -420).a(15.0, 112, -420).a(15.1, 60, -650).a(42.6, 60, -650).a(43.2, 30, -690).a(44.3, 125, -105).a(SON, 125, -105)
ELIF_YON = [-0.6, -0.4, -0.45]
CAM_YON = [0.0, 0.0, 0.0]
E_BAK = KF().a(0, -0.6, 0.0, -0.45).a(2.8, -0.5, -0.55, -0.4).a(3.4, -0.55, 0.2, -0.45).a(5.9, -0.7, 0.0, -0.55).a(12.1, 0.55, 0.0, 0.45) \
    .a(15.0, 0.1, 0.0, 0.1).a(20.0, 0.1, 0.0, 0.1).a(20.4, 0.4, -0.5, 0.35).a(26.0, -0.5, -0.6, -0.4).a(31.0, -0.3, -0.8, -0.25).a(36.0, 0.2, 0.4, 0.15) \
    .a(40.5, 0.5, 0.0, 0.4).a(42.6, 0.5, 0.0, 0.4).a(43.2, -0.4, 0.7, -0.35).a(SON, -0.2, 0.6, -0.2)
E_DUY = KF()
for t, d in [(0, "korkmus"), (2.8, "dehset"), (3.5, "korkmus"), (9.0, "dehset"), (15.0, "sok"), (20.0, "dehset"), (27.0, "korkmus"), (36.0, "sok"),
             (43.2, "igrenmis"), (L["E1"], "agliyor"), (47.0, "agliyor")]:
    E_DUY.a(t, d)
ECE = {"id": "ece_sivil", "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "elL": E_L.s(), "elR": E_R.s(), "yerW": E_W.s(), "bak": E_BAK.s(),
       "duygu": E_DUY.s(), "gozSok": [[0, 0.6], [2.8, 1], [3.6, 0.6], [15.0, 1], [18.0, 1], [20.0, 0.8], [42.6, 0.5], [43.5, 0.2]],
       "kirpmaz": [[15.0, 18.0]], "gizle2": [], "nefes": [[0, 3.5], [15.0, 0.2], [18.0, 3.8], [SON, 4.0]], "kanSicra": [[0, 0], [15.0, 0], [15.12, 1], [SON, 1]],
       "egil": [[0, 0], [SON, 0]], "diz": [[0, 0], [44.3, 0], [44.75, 2], [SON, 2]],
       "tilt": [[0, 0], [15.0, 0], [18.0, 0], [43.5, -6], [47.0, 8], [SON, 4]], "sacDagin": 0.8, "tears": 0.4,
       "konus": [{"t": R3(L["E1"] + VF), "cues": TAKE["E1"]["mouth"]}], "gizle": [[2.42, 2.8], [14.0, 15.0], [15.6, 16.65]]}

# ================================================================== MERT (zombi): çene düşer → ısırık ve damarlar → gözler ayrı kayar → Ece'ye kilit → atılır
M_W = KF().a(0, *M0, 1.75, 0).a(12.0, *M0, 1.75, 0).a(12.6, 1.3, 1.72, 1.75, 0).a(13.0, 1.3, 1.76, 1.75, 0.03).a(13.9, 1.3, 1.8, 1.75, 0.12)
M_BAK = KF().a(0, 0.0, 0.1, 0.0).a(5.85, 0.0, 0.1, 0.0).a(6.0, 0.0, 0.9, 0.0).a(7.9, 0.0, 0.9, 0.0).a(8.0, -0.6, 0.3, 0.0).a(8.4, 0.7, -0.2, 0.0).a(8.8, -0.3, 0.5, 0.0) \
    .a(9.0, 0.75, 0.05, 0.35).a(SON, 0.75, 0.05, 0.35)
MERT = {"id": "mert724", "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "yerW": M_W.s(), "bak": M_BAK.s(),
        "elL": [[0, -118, -420], [9.9, -118, -420], [10.4, -150, -470], [12.0, -150, -470], [12.4, -130, -700], [12.85, -130, -700], [13.0, -125, -430]],
        "elR": [[0, 100, -430], [9.9, 100, -430], [10.4, 160, -470], [12.0, 160, -470], [12.4, 200, -720], [12.85, 200, -720], [13.0, 120, -430]],
        "duygu": [[0, "notr"], [5.9, "dehset"]], "hayalet": [[0, 0, 0, 0, 0, 0, 0, 0], [6.1, 0, 0, 0, 0, 0, 0, 0], [8.0, 0, 0, 0.6, 0, 0, 0, 0]], "bosGoz": [[0, 1], [8.9, 1], [9.0, 0]], "kirpmaz": [[0, 999]], "solgun": [[0, 0.7]],
        "isirik": [[0, 0], [6.1, 0], [8.0, 1]], "egil": [[0, 0], [12.0, 0], [12.6, 10]],
        "tilt": [[0, 2], [5.85, 2], [5.95, 9], [7.9, 9], [8.3, 0]], "nefes": [[0, 0.0]], "gozSok": [[0, 0], [13.75, 0], [13.8, 1]],
        "gizle": [[13.95, 999]]}

# ================================================================== ELİF (hayalet, P1 sonu görünüşü)
HY = [[0, 1, 1, 1, 1, 1, 0.4, 1], [3.8, 1, 1, 1, 1, 1, 0.4, 1], [3.95, 1, 1, 1, 1, 1, 1.25, 1], [5.6, 1, 1, 1, 1, 1, 0.6, 1], [26.3, 1, 1, 1, 1, 1, 0.6, 1],
      [26.4, 1, 1, 1, 1, 1, 1.3, 1], [30.9, 1, 1, 1, 1, 1, 1.4, 1]]
EL_W = KF().a(0, *EL0, 1.66, 0.12)
# stop-motion: kare atlayarak Ece'ye yaklaşır (takılmalarda sıçrar)
for i, t in enumerate([0.45, 0.85, 1.2, 1.5, 1.75, 2.0]):
    u = (i + 1) / 6
    X, Z = EL0[0] + (1.1 - EL0[0]) * u, EL0[1] + (1.55 - EL0[1]) * u
    EL_W.a(t - 0.01, *EL_W[-1][1:]).a(t, round(X, 3), round(Z, 3), 1.66, round(0.12 + 0.2 * u, 3))
EL_W.a(2.42, 1.1, 1.55, 1.66, 0.32).a(2.43, *ELK, 1.66, 1.3)                   # karanlıkta yer değiştirir → tavan köşesi
EL_W.a(4.6, *ELK, 1.66, 1.3).a(6.0, *ELM, 1.66, 0.2).a(11.6, *ELM, 1.66, 0.2).a(13.5, *ELK, 1.66, 1.1).a(25.0, *ELK, 1.66, 1.1).a(26.3, 0.5, 1.6, 1.66, 0.95)
EL_W.a(30.85, 0.5, 1.6, 1.66, 0.95).a(31.7, 0.55, 1.6, 1.66, 2.3).a(32.6, 0.55, 1.6, 1.66, 3.2)
ELIF = {"id": "kacan724", "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "yerW": EL_W.s(), "hayalet": HY, "kirpmaz": [[0, 999]], "sacDagin": 0.6,
        "elL": [[0, -112, -430], [11.0, -112, -430], [11.4, -40, -560], [11.7, 60, -540], [12.2, -112, -430], [26.3, -112, -430], [26.6, -60, -640], [30.9, -60, -640]],
        "elR": [[0, 108, -430], [26.9, 108, -430], [27.3, 150, -520], [30.6, 160, -540], [30.9, 108, -430]],
        "bak": [[0, 0.0, 0.0, 0.0], [0.02, 0.7, 0.0, 0.55], [2.43, 0.6, 0.4, 0.5], [5.9, 0.7, 0.2, 0.55], [26.3, 0.3, -0.6, 0.25], [30.3, 0.35, 0.4, 0.3], [31.0, 0.7, 0.6, 0.5]],
        "duygu": [[0, "soguk"], [3.85, "dehset"], [5.6, "alayci"], [11.0, "soguk"], [26.3, "dehset"], [27.4, "korkmus"], [30.9, "soguk"]],
        "agzi": [[3.9, 5.5]], "tilt": [[0, -14], [0.2, 16], [2.42, 8], [2.8, -12], [3.9, 6], [26.3, -18], [30.9, 4]],
        "tavanKirp": [[30.9, 33.5]], "gizle": [[2.42, 2.43], [33.0, 999]],
        "konus": [{"t": R3(L["L1"] + VF), "cues": TAKE["L1"]["mouth"]}]}

# ================================================================== yaratık
YW = KF()   # [t, X, Z, ölçek, faz, gövdeEğil, uzan, uzanBoy, ağız, gözIşık, Y]
YW.a(0, *YK, 0.62, 0, 30, 0, 1, 0, 0, 0).a(12.5, *YK, 0.62, 0, 30, 0, 1, 0, 0, 0).a(12.62, *YK, 0.62, 0, 30, 0, 1, 0, 1, 0)
YW.a(12.75, *YK, 0.62, 0, 30, 0, 1, 0.9, 1, 0).a(12.95, 1.43, 1.95, 0.6, 0, 0, 0, 1, 1, 1, -0.05).a(13.45, 1.43, 1.95, 0.6, 0, 0, 0, 1, 1, 1, -0.3)
YW.a(13.9, 1.43, 1.95, 0.6, 0, 0, 0, 1, 0.8, 1, -0.34).a(14.0, 1.47, 2.4, 0.62, 0, 25, 0, 1, 0.2, 0.6, 0).a(14.9, 1.47, 2.4, 0.62, 0, 25, 0, 1, 0.2, 0.6, 0)
YW.a(20.0, 1.47, 2.4, 0.62, 0, 25, 0, 1, 0, 0.6, 0).a(21.4, 1.47, 1.65, 0.62, 1.5, 10, 0, 1, 0, 0.6, 0).a(22.2, 1.47, 1.55, 0.72, 2.0, 0, 0, 1, 0, 0.7, 0)
YW.a(23.0, 1.5, 1.3, 0.7, 3.0, 8, 0, 1, 0, 0.7, 0).a(23.9, 1.2, 1.35, 0.7, 4.5, 8, 0, 1, 0, 0.7, 0).a(24.7, 0.95, 1.35, 0.7, 6.0, 8, 0, 1, 0, 0.7, 0)
YW.a(25.0, 0.95, 1.35, 0.7, 6.0, 8, 0, 1, 0, 0.7, 0).a(26.3, 0.95, 1.35, 0.7, 6.0, 4, 122, 0.4, 0, 0.7, 0).a(30.2, 0.95, 1.35, 0.7, 6.0, 4, 122, 0.4, 0.2, 0.7, 0)
YW.a(30.3, 0.95, 1.35, 0.7, 6.0, 10, 122, 0.4, 0.2, 1.0, 0).a(30.9, 0.95, 1.35, 0.7, 6.0, 14, 60, 1.0, 0, 1.0, 0).a(33.5, 0.95, 1.35, 0.7, 6.0, 4, 0, 1, 0, 0.6, 0)
YW.a(35.5, 1.6, 1.3, 0.7, 7.5, 4, 0, 1, 0, 0.6, 0).a(36.0, 1.6, 1.3, 0.7, 7.5, 30, 40, 1.1, 0, 0.6, 0).a(36.7, 1.6, 1.3, 0.7, 7.5, 34, 40, 1.1, 0, 0.6, 0)
YW.a(37.3, 1.62, 1.32, 0.7, 7.5, 36, 0, 1, 0.15, 0.7, 0).a(39.8, 1.62, 1.32, 0.7, 7.5, 36, 0, 1, 0.15, 0.7, 0).a(40.2, 1.6, 1.4, 0.7, 7.5, 10, 0, 1, 0, 0.5, 0)
YW.a(41.2, 1.47, 2.4, 0.62, 9.5, 25, 0, 1, 0, 0.3, 0).a(SON, 1.47, 2.4, 0.62, 9.5, 25, 0, 1, 0, 0.0, 0)

# ================================================================== kamera kurulumları [x, y, z, hx, hy, hz, f, roll]
YKAM, KUR = [], []


def gorunum(t, v):
    KUR.append([R3(t), v])


def cek(t0, t1, a, b=None):
    if YKAM:
        YKAM.append([R3(t0 - 0.004)] + YKAM[-1][1:])
    YKAM.append([R3(t0)] + list(a) + [960])
    if b:
        YKAM.append([R3(t1 - 0.004)] + list(b) + [960])


gorunum(0, "yan")
cek(0, 2.42, (1.65, 1.5, 1.2, 0.2, 1.65, 1.6, 1500, 0), (1.62, 1.5, 1.2, 0.6, 1.65, 1.57, 1500, 0))       # 1 Ece POV: Elif'in başı döner, takıla takıla yaklaşır
cek(2.8, 3.5, (1.45, 1.0, 0.8, 0.35, 2.55, 1.78, 1500, 12))                                                  # 2 jump scare: tavan köşesi (alt açı, dutch)
cek(3.5, 3.9, (0.75, 1.35, 1.05, 1.4, 1.2, 1.8, 1150, 0))                                                    # 3 eli kapı kolunda (yakın)
cek(3.9, 5.9, (1.55, 1.9, 0.55, 0.35, 2.5, 1.78, 1350, -8))                                                  # 4 Elif tiz çığlık
cek(5.9, 9.0, (-0.55, 1.58, 0.1, -0.6, 1.55, 1.28, 1900, 0), (-0.55, 1.58, 0.2, -0.6, 1.55, 1.28, 2600, 0))    # 5 Mert: çene düşer, ısırık, damarlar (yavaş itiş)
cek(9.0, 11.05, (1.4, 1.55, 1.35, -0.6, 1.55, 1.28, 2300, 0))                                               # 6 Ece'nin omzu üstünden Mert (gözler kilit)
cek(11.05, 12.0, (0.55, 1.6, 0.55, -0.5, 1.6, 1.45, 1450, 0))                                              # 7 Elif tasmayı çözer gibi iter
cek(12.0, 12.6, (0.6, 1.45, -0.9, 1.4, 1.2, 1.7, 1150, 0))                                                   # 8 geniş yan: atılır + kapı açılır
gorunum(12.6, "isirma")                # 9-10 ISIRMA (özel görünüm): baş karanlıktan belirir → ağız Mert'in başına iner
gorunum(14.0, "yan")
cek(14.0, 15.0, (2.45, 1.45, 0.25, 2.45, 1.45, 1.9, 1250, 0))                # 11 GÖLGE: duvarda koparma
cek(15.0, 15.6, (2.25, 1.5, 0.6, 2.15, 1.5, 1.5, 2000, 0))                                                 # 12a kan yüzüne
cek(15.6, 16.65, (2.45, 1.45, 0.25, 2.45, 1.45, 1.9, 1250, 0), (2.45, 1.45, 0.45, 2.45, 1.45, 1.9, 1350, 0))   # 12b GÖLGE: çöküş, çiğneme, akan kan
cek(16.65, 17.95, (2.25, 1.5, 0.6, 2.15, 1.5, 1.5, 2000, 0))                                                # 12c Ece donmuş                                                 # 12 Ece donar: kan yüzünde
gorunum(17.95, "mertEl")                                                                                     # 13 yerdeki el + çatlak saat
gorunum(20.0, "yan")
cek(20.0, 23.0, (0.2, 0.8, -1.3, 1.5, 1.45, 2.0, 900, 0))                                                   # 14 canavar katlanır metre gibi çıkar
cek(23.0, 23.9, (2.6, 0.22, 0.1, 1.5, 0.6, 1.3, 1000, 0))                                                   # 15 cesede basar (yer seviyesi, flu ön plan)
cek(23.9, 26.3, (-2.2, 2.9, -1.8, 0.8, 0.8, 1.5, 1050, 0))                                                  # 16 tavandan: Elif'e yürür, kol uzanır
cek(26.3, 30.3, (0.75, 1.8, -0.45, 0.5, 2.4, 1.6, 1250, -6), (0.74, 1.8, -0.35, 0.5, 2.4, 1.6, 1350, -6))    # 17-18 boğazından yakalar, altın kalp
cek(30.3, 30.9, (1.6, 2.3, 0.4, 0.95, 2.4, 1.35, 1700, 0))                                                  # 19 tüm gözler kalbe döner
cek(30.9, 33.5, (2.3, 1.35, -0.1, 0.55, 2.35, 1.6, 950, 0))                                                    # 20 kaçış: tavan su gibi dalgalanır (alt açı)
cek(33.5, 36.0, (3.2, 1.3, -0.4, 1.3, 1.6, 1.3, 1000, 0), (3.1, 1.3, -0.3, 1.3, 1.6, 1.3, 1050, 0))       # 21 sallanan lamba: canavar Ece'ye döner
cek(36.0, 37.25, (2.2, 0.3, 0.6, 1.9, 0.5, 1.35, 1100, 0))                                                  # 22 çanta (alçak, 50.000)
cek(37.25, 40.2, (3.1, 1.35, 0.1, 1.85, 1.55, 1.4, 1050, 0))                                                # 23 Ece'nin omzu üstünden canavar (kuru replik)
cek(40.2, 42.6, (0.3, 1.5, -1.5, 1.6, 1.2, 1.9, 950, 0))                                                    # 24 depoya döner, kapı kapanır
cek(42.6, 43.9, (2.0, 1.45, 0.6, 2.15, 1.45, 1.5, 1900, 0))                                                 # 25 Ece döner, cesedi görür
cek(43.9, 47.0, (3.55, 1.05, -0.15, 1.95, 0.55, 1.35, 900, 0), (3.45, 1.0, -0.05, 1.95, 0.55, 1.35, 980, 0))                                                  # 26 öğürür, diz çöker (alçak, ceset gölgede)
cek(47.0, SON, (2.75, 2.7, 0.15, 2.15, 0.55, 1.5, 850, 0), (2.55, 2.5, 0.5, 2.15, 0.7, 1.5, 1250, 0))       # 27 kanca: tavandan iner, saç teli omzuna
KARART = [[0, 0], [2.41, 0], [2.42, 1], [2.79, 1], [2.8, 0], [SON - 0.05, 0], [SON, 1]]
SIRT = []

# ================================================================== ışık: soğuk, sert kontrast; takılmalarda pırpır; sallanan lamba (22,3-42,6)
FLOR = KF().a(0, 0.45)
for t in (0.45, 0.85, 1.2, 1.5, 1.75, 2.0):
    FLOR.a(t, 0.05).a(t + 0.07, 0.5)
FLOR.a(2.4, 0.45).a(2.42, 0.0).a(2.8, 0.0).a(2.82, 0.5).a(12.6, 0.42).a(15.0, 0.36).a(SON, 0.36)
GRADE = [[0, 0.55, 0.95, 1.22], [15.0, 0.45, 0.9, 1.28], [18.0, 0.5, 0.92, 1.25], [SON, 0.5, 0.9, 1.25]]
TON = [[0, 150, 175, 240, 0.4], [SON, 140, 165, 240, 0.45]]
LAMBA = [[0, 0, 2.2], [22.2, 0, 2.2], [22.3, 1.0, 2.2], [36.0, 0.6, 2.4], [42.6, 0.0, 2.6]]
DEPO = [[0, 0.0], [12.05, 0.0], [12.35, 0.95], [41.2, 0.95], [42.2, 0.0], [SON, 0.0]]

G = {k: v for k, v in P.ORTAK.items() if not (k.startswith("guv") or k in ("ucan", "stand", "serpW", "tuyW", "pulW", "eceBacakW", "eceBacakVar", "eceGizle",
                                                                          "sirtEceW", "sirtEceAra", "odak", "odakKirpW", "reyon", "reyonBlur", "reyonAra", "kar", "kurgu", "cam",
                                                                          "yanKam", "grade", "ton", "flor", "cizir", "karart", "sars", "kadinRim", "ayakHal", "ayakkabiDus", "notKalk"))}
ORTAK = {**G, "saat": [[0, "03:00"]], "duvarSaat": [[0, "03:00"]], "kurgu": KUR, "cam": {"yan": [[0, 540, 960, 1.0]], "mertEl": [[0, 540, 960, 1.0], [20.0, 540, 1010, 1.12]]},
         "yanKam": YKAM, "kar": {"yan": {"ece": ECE, "mert": MERT, "kadin": ELIF}}, "flor": FLOR.s(), "cizir": [[0.4, 2.1]], "grade": GRADE, "ton": TON,
         "kadinRim": [[0, 1.0]], "karart": KARART, "depo": DEPO, "depoKol": [[0, 0], [12.0, 0], [12.05, 0.35], [12.35, 0]], "kapiAlt": [[0, 0.0, -1, 0.2, -1, 0, 0]],
         "kapi": [[0, 0]], "depoKara": [[0, 0], [12.1, 0], [12.3, 0.97], [41.0, 0.97], [42.2, 0.0]], "yaratikW": YW.s(), "yaratikVar": [[12.55, 42.2]], "yaratikCo": [[0, 0], [20.2, 0], [20.7, 1], [21.55, 1], [22.3, 0], [40.2, 0], [40.6, 1], [41.6, 1]],
         "golgeW": [[14.0, 2.45, 1.55, 1.895, 0, 0.0], [14.1, 2.45, 1.55, 1.895, 0, 0.88], [14.3, 2.45, 1.55, 1.895, 0.14, 0.88], [14.4, 2.45, 1.55, 1.895, 0.04, 0.88], [14.58, 2.45, 1.55, 1.895, 0.3, 0.88], [14.68, 2.45, 1.55, 1.895, 0.16, 0.88], [14.82, 2.45, 1.55, 1.895, 1.0, 0.88], [16.65, 2.45, 1.55, 1.895, 1.12, 0.88]],
         "golgeFaz": [[14.0, 0, 0, 0, 0], [14.12, 1, 0, 0, 0], [14.8, 1, 0, 0, 0], [14.84, 0.3, 0.05, 0, 0], [15.0, 0, 0.75, 0.1, 0], [15.6, 0, 1.0, 0.35, 1], [16.65, 0, 1.0, 1.0, 1]],
         "golgeVar": [[14.0, 15.0], [15.6, 16.65]],
         "kalpW": [[27.0, 0.62, 2.05, 1.62, 0.0], [27.3, 0.66, 2.12, 1.55, 1.0], [30.55, 0.66, 2.12, 1.55, 1.0], [30.8, 0.9, 2.2, 1.4, 0.5]], "kalpVar": [[27.0, 31.0]],
         "kalpAtis": [27.3, 28.45, 29.6, 30.75],
         "canta": [[36.6, *CANTA, 0], [36.85, *CANTA, 1]], "ceset": CES, "tavanDalga": [[31.0, 0.55, 1.6], [31.6, 0.6, 1.55]],
         "sacTeli": [[52.3, 2.22, 2.1, 1.52, 1.05]], "lambaSal": LAMBA, "mertElT0": 17.95,
         "sirtEceW": [[0, 1.75, 1.5, 1.66, 0.11, 1], [11.1, 1.75, 1.5, 1.66, 0.11, 1], [11.2, 2.15, 1.5, 1.5, 0.11, 1]], "sirtEceAra": SIRT, "eceGizle": SIRT, "titre": {"yan": 0.6, "mertEl": 0.2},
         "sars": [[0, 0], [12.98, 0], [13.0, 0.4], [13.3, 0], [17.5, 0], [17.55, 0.2], [17.8, 0], [22.15, 0], [22.2, 0.3], [22.5, 0], [23.0, 0.25], [23.2, 0]]}
# ISIRMA görünümü: Mert ekran koordinatında (önden, alt yarı), yaratığın başı üstten iner
MERT_IS = {k: v for k, v in MERT.items() if k not in ("yerW", "gizle", "egil")}
MERT_IS.update({"yer": [[0, 0, 0, 0], [12.99, 0, 0, 0], [13.0, 560, 2480, 1800], [14.0, 560, 2500, 1800]], "elGoreli": True, "elL": [[0, -125, -430]], "elR": [[0, 120, -430]],
                "duygu": [[0, "dehset"]], "bosGoz": [[0, 0]], "gozSok": [[0, 0.3], [13.7, 0.3], [13.8, 0.75]], "hayalet": [[0, 0, 0, 0.6, 0, 0, 0, 0], [13.7, 0, 0, 0.6, 0, 0, 0, 0], [13.85, 0, 0, 0.15, 0, 0, 0, 0]],
                "isirik": [[0, 1], [13.7, 1], [13.85, 0.3]], "tilt": [[0, 0], [13.4, 0], [13.5, -5], [13.9, -8]]})
ORTAK["kar"]["isirma"] = {"mert": MERT_IS}
ORTAK["cam"]["isirma"] = [[0, 540, 960, 1.0]]
ORTAK["isirmaY"] = [[12.6, 396, 3970, 900, 0, 0], [12.68, 396, 3970, 900, 0, 1], [12.95, 396, 3930, 900, 2.4, 1], [12.99, 396, 3930, 900, 2.4, 1],
                    [13.0, 477, 2020, 520, 2.4, 1], [13.4, 477, 2470, 520, 2.4, 1], [13.75, 477, 2500, 520, 2.2, 1], [13.9, 477, 2530, 520, 1.2, 1], [14.0, 477, 2530, 520, 1.0, 1]]
ORTAK["kar"]["yan"]["ece"]["gizle"] = ORTAK["kar"]["yan"]["ece"]["gizle"] + SIRT
# B10 P2 v3: ısırmada pençeler Mert'in omuzlarını arkadan kavrar (görünürlük/kavrama, omuz ortası x,y, omuz yarı genişliği)
ORTAK["isirmaPence"] = [[12.9, 0, 560, 1090, 150], [13.05, 0.4, 560, 1095, 150], [13.25, 1, 560, 1100, 150], [13.9, 1, 560, 1110, 150], [14.0, 1, 560, 1110, 150]]


# ================================================================== B10 P2 v3 (kullanıcı: "çok uzun sessiz sahneler var, diyalog ekleyelim")
# Yeni replikler için zaman açılır: 8,9 sn sonrası +3,0; 43,8 sn sonrası toplam +4,4 (görüntü + ses kökü aynı kaydırmayla).
import copy as _copy


def KAY(t):
    return R3(t + 4.4) if t >= 43.8 else (R3(t + 3.0) if t >= 8.9 else t)


_ARALIK = ("Var", "Ara", "gizle", "Gizle", "cizir", "Cizir", "kirpmaz", "agzi", "Kirp", "sensor", "disarida")
_DUZ = ("kalpAtis",)


def _kay(v, ad=""):
    if isinstance(v, dict):
        return {k: (KAY(x) if k in ("t", "t0", "mertElT0") and isinstance(x, (int, float)) else _kay(x, k)) for k, x in v.items()}
    if isinstance(v, list):
        if v and all(isinstance(x, (int, float)) for x in v):
            return [KAY(x) for x in v] if ad in _DUZ else v
        if v and all(isinstance(x, list) and x and isinstance(x[0], (int, float)) for x in v):
            if any(a in ad for a in _ARALIK) and all(len(x) == 2 and all(isinstance(y, (int, float)) for y in x) for x in v):
                return [[KAY(x[0]), KAY(x[1])] for x in v]
            return [[KAY(x[0])] + x[1:] for x in v]
        return [_kay(x, ad) for x in v]
    return v


ORTAK = _kay(_copy.deepcopy(ORTAK))
SON = KAY(53.5)
L = {r: fr(KAY(SES[r]) - VF) for r in SES}
YENI = {"E0": (0.05, "ece_sivil", "ECE"), "L0": (6.0, "kacan724", "ELİF"), "E9": (8.95, "ece_sivil", "ECE"), "M10": (12.62, "mert724", "MERT"),
        "E12": (14.95, "ece_sivil", "ECE"), "L19": (21.0, "kacan724", "ELİF"), "E44": (45.4, "ece_sivil", "ECE")}
_KARAD = {"ece_sivil": "ece", "kacan724": "kadin", "mert724": "mert"}
for r, (t, who, lab) in YENI.items():
    TAKE[r] = dict(MS[SEC[r]])
    WHO[r], LABEL[r], D[r] = who, lab, TAKE[r]["duration"]
    L[r] = fr(t - VF)
    kk = ORTAK["kar"]["yan"].get(_KARAD[who])
    if kk is not None:
        kk.setdefault("konus", []).append({"t": R3(t), "cues": TAKE[r]["mouth"]})
_sira = sorted(L, key=L.get)
for a, b in zip(_sira[:-1], _sira[1:]):
    assert ve(a) + 0.08 <= L[b], (a, b, ve(a), L[b])

def bolumler():
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def yan(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    os.makedirs(VD, exist_ok=True)
    SFX = [{"name": "efekt/b10p2_kok", "at": 0.0, "volume": 1.0},
           {"name": "efekt/b10e_boyun", "at": 0.15, "volume": 0.8},            # açılış: Elif'in başı kamçı gibi döner
           {"name": "efekt/b10e_kalp", "at": 27.25, "volume": 0.55, "sure": 3.0},   # altın kalp atışı (görüntüdeki atışlarla)
           {"name": "efekt/b10e_kalp", "at": 30.2, "volume": 0.4, "sure": 1.0},
           {"name": "efekt/b10e_tirmalama", "at": 31.1, "volume": 0.45, "sure": 2.4, "zarf": [[0, 1], [1.6, 0.8], [2.4, 0]]},   # tavandan kaçış
           {"name": "efekt/b10e_tirmalama", "at": 48.6, "volume": 0.55, "sure": 4.0, "zarf": [[0, 0.3], [2.0, 1], [3.6, 1], [4.0, 0]]}]   # kanca: tam Ece'nin üstünde
    beats, man = [], {}
    import sfx_bol
    _ar = [(a, b) for a, b, _r in bolumler()]
    SFX = [{**x, "at": KAY(x["at"])} for x in SFX]
    BOLUK = sfx_bol.bol(SFX, _ar, K)
    for j, (a, b, r) in enumerate(bolumler()):
        ek = yan(a)
        sfx = BOLUK[j]
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r]}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if sfx:
            bb["sfx"] = sfx
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Market · ısırık", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 10, "title": "Bölüm 10 · Parça 2", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; replik {L}")
