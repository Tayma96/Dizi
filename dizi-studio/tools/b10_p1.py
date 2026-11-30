"""7/24 Bölüm 10, Parça 1 (kullanıcının metni AYNEN: docs/diziler/724/bolumler.md "Bölüm 10, Parça 1"; çekim listesi b10-p1-yonetmen.md).
Elif'in hayalete dönüşümü · poltergeist · zil ve sessizlik · dudaklı güvercin · tekme · kanca A.
Tek sahne zaman çizelgesi (Inserts18 b8_market): görünümler yan (market), ayak (Elif'in ayakları), kapi (giriş), saat.
B9 P3-6 bitişini (tools/b9_p36.py) temel alır: aynı yerleşim, aynı ışık dili.
Kullanım: python3 tools/b10_p1.py   -> public/episodes/724-10-p1.json (+ public/voice/724-10-p1/manifest.json i_XX)
Parametrik: zamanlar L sözlüğünde; konumlar dünya metresiyle (yan) ya da ekran px'iyle (kapi).
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ARGV = sys.argv[1:]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b9_p36 as B9  # noqa: E402
sys.argv = [sys.argv[0]] + _ARGV
P1 = B9.P1
yI, yP = P1.yI, P1.yP
KARE = 30
VF = 2 / KARE
R3 = lambda v: round(v, 3)
fr = lambda v: round(round(v * KARE) / KARE, 4)

EP = "724-10-p1"
VD = f"{K}/public/voice/{EP}"
SD = f"{K}/public/voice/724-10-p1-ses"
MG = json.load(open(f"{VD}/manifest.json"))
MS = json.load(open(f"{SD}/manifest.json"))
SEC = json.load(open(f"{SD}/secim.json"))
TAKE = {r: MS[SEC[r]] for r in ("E1", "L1", "E2", "E3", "E4", "E5", "E6")}
TAKE.update({"G6": MG["guv_6"], "G11": MG["guv_11"], "G3": dict(MG["guv_3"])})
# guv_3: uçarken uzaklaşarak söner (tools/b10_p1_ses.py ile sönümlü kopya)
TAKE["G3"]["file"] = "voice/724-10-p1/guv_3_uzak.mp3"
# güvercin altyazısı bilerek anlaşılmaz: manifest METNİNİN sözcükleri kelime zamanlarına dağıtılır (karaoke gerçek sözcükleri göstermesin)
for _g in ("G6", "G11", "G3"):
    _tk, _w = TAKE[_g]["text"].split(), [dict(x) for x in TAKE[_g]["words"]]
    if len(_tk) < len(_w):
        _w = _w[:len(_tk) - 1] + [{**_w[len(_tk) - 1], "end": _w[-1]["end"]}]
    for _x, _t in zip(_w, _tk):
        _x["w"] = _t
    TAKE[_g] = {**TAKE[_g], "words": _w[:len(_tk)]}
WHO = {"E1": "ece_sivil", "L1": "kacan724", "E2": "ece_sivil", "E3": "ece_sivil", "E4": "ece_sivil", "E5": "ece_sivil", "E6": "ece_sivil",
       "G6": "guvercin", "G11": "guvercin", "G3": "guvercin"}
D = {r: TAKE[r]["duration"] for r in TAKE}

# ------------------------------------------------------------------ replik başları (sahne sn)
L = {"E1": 0.25, "L1": 3.55, "E2": 17.75, "E3": 20.55, "G6": 34.85, "E4": 40.65, "G11": 44.6, "E5": 52.1, "G3": 54.1, "E6": 57.0}
L = {r: fr(v) for r, v in L.items()}


def ws(r, i):
    return R3(L[r] + VF + TAKE[r]["words"][i]["start"])


def we(r, i):
    return R3(L[r] + VF + TAKE[r]["words"][i]["end"])


def ve(r):
    return R3(L[r] + VF + D[r])


ZIL = R3(ve("E3") - 0.02)          # dua "rac..."ta zille kesilir
DUS = 24.35                        # her şey aynı anda düşer (Elif kapıya döner)
TEKME = R3(ws("E5", 2) + 0.06)    # "git!"
CIK_ZIL = 56.68                    # kuş çıkınca kapı kapanır, aynı zil
SON = 63.7
for a, b in zip(sorted(L, key=L.get)[:-1], sorted(L, key=L.get)[1:]):
    assert ve(a) + 0.08 <= L[b], (a, b, ve(a), L[b])


class KF(list):
    def a(self, t, *v):
        self.append([R3(t), *v])
        return self

    def s(self):
        self.sort(key=lambda k: k[0])
        return list(self)


fy = lambda q, k=0.765: q[1] - k * q[2]


def el(q, dx, dy):
    s = q[2] / 1000
    return [round(q[0] + dx * s, 1), round(q[1] + dy * s, 1)]


def don(k, t, a, b, sure=0.45):
    k.a(t, *a).a(t + 0.12, b[0], b[1], a[2]).a(t + 0.12 + sure, *b)


# ================================================================== yerleşim (B9 bitişi)
EK, MP, ELA = B9.EK, B9.MP, B9.ELA
ELS = yI(1.0, 1.56, 1.66)           # Elif: Mert'in arkasından süzülüp yanına çıkar (tezgâhın arkası)
EF = yI(1.5, 1.42, 1.6)             # Ece: tekme için kapının önünden ayrılır
S_EL = ELS[2] / 1000
HAV = 34                            # ~10 cm havalanma (px, Elif'in derinliğinde)
YAN_KOL, KSR = B9.YAN_KOL, B9.KSR

# ================================================================== ECE
E_YER = KF().a(0, *EK).a(50.6, *EK).a(51.3, *EF).a(SON, *EF)
EL_L, EL_R = KF(), KF()
YL, YR = el(EK, -118, -430), el(EK, 112, -420)
DUA_L, DUA_R = el(EK, -30, -600), el(EK, 30, -600)     # avuçlar göğüs önünde (dua)
EL_L.a(0, YAN_KOL[0] + 4, YAN_KOL[1] - 6).a(L["E2"] - 0.2, YAN_KOL[0] + 4, YAN_KOL[1] - 6).a(L["E2"] + 0.45, *DUA_L)
EL_R.a(0, *KSR).a(L["E2"] - 0.15, *KSR).a(L["E2"] + 0.5, *DUA_R)
for i in range(7):                                       # dua ederken avuçlar titrer
    t = L["E3"] + i * 0.3
    EL_L.a(t, DUA_L[0] - 2, DUA_L[1] + (3 if i % 2 else -3))
    EL_R.a(t, DUA_R[0] + 2, DUA_R[1] + (-3 if i % 2 else 3))
EL_L.a(ZIL + 0.6, *DUA_L).a(ZIL + 1.2, *YL)
EL_R.a(ZIL + 0.6, *DUA_R).a(ZIL + 1.2, *YR)
# "Ne?": avuç yukarı, yarım açılır
EL_R.a(L["E4"] + 0.1, *YR).a(ws("E4", 0), *el(EK, 175, -520)).a(ve("E4") + 0.5, *el(EK, 175, -520)).a(ve("E4") + 1.0, *YR)
# guv_11 sırasında yumruklar sıkılı (yanlarda), tekme sonrası eller dizlerde (soluk soluğa), E6'da elini kapıya doğru savurur
EL_L.a(51.3, *YL).a(SON, *el(EF, -118, -430))
EL_R.a(51.3, *YR).a(L["E6"] + 0.2, *el(EF, 112, -420)).a(ws("E6", 1), *el(EF, 200, -560)).a(we("E6", 4), *el(EF, 230, -540)).a(ve("E6") + 0.3, *el(EF, 112, -420))
CAMERA = [0.18, 0.05, 0.22]                               # kapı/giriş (kameranın arkası, sağ)
ELIF = [-0.5, -0.08, -0.42]
MERT = [-0.75, 0.0, -0.55]
KUS_YER = [0.12, 0.85, 0.1]
KUS_TEZ = [-0.35, 0.45, -0.28]
E_BAK = KF().a(0, *ELIF).a(16.9, *ELIF)
E_BAK.a(17.0, -0.45, 0.6, -0.35).a(17.5, -0.45, 0.6, -0.35)            # ayaklara iner
E_BAK.a(17.75, -0.35, -0.35, -0.3)                                       # yukarı: tavanda uçuşanlar
E_BAK.a(20.4, -0.55, -0.45, -0.4).a(21.3, -0.1, -0.6, -0.1).a(22.0, -0.6, -0.2, -0.45)
don(E_BAK, ZIL + 0.45, [-0.6, -0.2, -0.45], CAMERA, 0.5)                 # zil: kapıya döner
E_BAK.a(DUS, *CAMERA).a(DUS + 0.4, -0.2, 0.1, -0.1).a(28.5, *CAMERA).a(28.9, *KUS_YER).a(30.3, *KUS_YER)
E_BAK.a(30.9, -0.3, 0.2, -0.25).a(31.6, *KUS_TEZ).a(33.6, -0.4, 0.55, -0.3).a(34.6, *KUS_TEZ).a(42.6, *KUS_TEZ).a(43.8, *KUS_YER).a(SON - 8, *KUS_YER)
E_BAK.a(TEKME + 0.3, -0.3, 0.1, -0.25).a(54.6, 0.25, 0.0, 0.3).a(56.9, 0.25, 0.05, 0.3)                    # kapıya bakar
don(E_BAK, L["E6"] + 0.3, [0.25, 0.05, 0.3], [-0.05, 0.1, -0.05], 0.4)
E_BAK.a(SON, -0.05, 0.1, -0.05)
E_DUY = KF()
for t, d in [(0, "dehset"), (L["E1"], "korkmus"), (6.6, "dehset"), (17.0, "dehset"), (L["E2"], "dehset"), (L["E3"], "dehset"),
             (ZIL + 0.2, "saskin"), (DUS, "dehset"), (27.0, "saskin"), (33.6, "igrenmis"), (L["G6"], "saskin"), (38.6, "igrenmis"), (L["E4"], "saskin"),
             (L["G11"], "igrenmis"), (46.4, "ofkeli"), (L["E5"], "ofkeli"), (TEKME + 0.4, "korkmus"), (L["E6"], "uzgun"), (ws("E6", 5) - 0.1, "ofkeli"),
             (ve("E6") + 0.3, "yorgun")]:
    E_DUY.a(t, d)
E_SOK = KF().a(0, 0.8).a(3.0, 0.65).a(6.6, 0.95).a(9.5, 1.0).a(17.0, 1.0).a(L["E2"], 0.9).a(ZIL, 0.85).a(DUS + 1.0, 0.45).a(28.6, 0.6).a(33.6, 0.1).a(L["G11"], 0)
E_SOK.a(TEKME, 0).a(TEKME + 0.4, 0.3).a(L["E6"], 0).a(ve("E6") + 0.3, 0.5).a(SON, 0.7)
E_NEFES = KF().a(0, 3.6).a(9.5, 4.2).a(ZIL, 1.0).a(DUS, 3.6).a(28.0, 2.4).a(L["G11"], 2.0).a(TEKME, 4.4).a(SON, 4.6)
E_TILT = KF().a(0, -3).a(L["E1"] + 1.4, -6).a(9.5, 4).a(17.0, 7).a(L["E2"], 0).a(ZIL + 0.5, -4).a(L["E4"], 9).a(ve("E4") + 0.4, 6).a(L["G11"], 2).a(48.6, -3) \
    .a(L["E6"], 5).a(ws("E6", 5), -6).a(SON, -2)
for _i in range(30):                                       # dehşette titreme (dönüşüm sonrası, dua, E6 nefes nefese)
    E_TILT.a(17.05 + _i * 0.09, -2.5 if _i % 2 else 2.5)
for _i in range(24):
    E_TILT.a(L["E6"] + 0.05 + _i * 0.11, 3 + (2 if _i % 2 else -2))
E_EGIL = KF().a(0, -3).a(9.5, -5).a(L["E2"], 2).a(ZIL, 0).a(48.6, 3).a(L["E5"], 6).a(TEKME + 0.4, 9).a(L["E6"], 6).a(ws("E6", 5), 2).a(SON, 3)
E_GOZKIS = KF().a(0, 0, 0).a(33.6, 0.3, 0.3).a(34.6, 0, 0).a(38.6, 0.4, 0.35).a(L["E4"], 0, 0).a(47.0, 0.35, 0.35).a(48.6, 0.55, 0.5).a(TEKME, 0.6, 0.6) \
    .a(TEKME + 0.4, 0, 0).a(L["E6"], 0.45, 0.45).a(ve("E6"), 0.3, 0.3).a(ve("E6") + 0.4, 0, 0)
E_GOZ = KF().a(0, 0)
for t in (2.9, 20.1, 27.4, 36.6, 42.2, 46.0, 56.3):
    E_GOZ.a(t, 0).a(t + 0.06, 1).a(t + 0.14, 0)
E_YUTKUN = KF().a(0, 0).a(16.9, 0).a(17.3, 1).a(17.31, 0).a(ZIL + 0.9, 0).a(ZIL + 1.3, 1).a(ZIL + 1.31, 0)
ECE = {"id": "ece_sivil", "onKol": True, "dogalKol": True, "yay": 1, "yer": E_YER.s(), "elL": EL_L.s(), "elR": EL_R.s(), "bak": E_BAK.s(),
       "duygu": E_DUY.s(), "tilt": E_TILT.s(), "egil": E_EGIL.s(), "gozKis": E_GOZKIS.s(), "goz": E_GOZ.s(), "gozSok": E_SOK.s(), "nefes": E_NEFES.s(),
       "yutkun": E_YUTKUN.s(), "sacDagin": 0.7,
       "konus": [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in ("E1", "E2", "E3", "E4", "E5", "E6")]}

# ================================================================== MERT (büyülenmiş: boş göz, kırpmaz; yalnız göz bebekleri kayar)
M_BAK = KF().a(0, 0.0, 0.1, 0.0).a(24.95, 0.0, 0.1, 0.0).a(25.25, 0.5, 0.22, 0.0).a(61.95, 0.5, 0.22, 0.0).a(62.3, 0.85, -0.05, 0.0).a(SON, 0.85, -0.05, 0.0)
CIPS_VUR = 21.62
M_TILT = KF().a(0, 2).a(CIPS_VUR, 2).a(CIPS_VUR + 0.06, -4).a(CIPS_VUR + 0.35, 2).a(SON, 2)
MERT = {"id": "mert724", "onKol": True, "dogalKol": True, "yay": 1, "yer": KF().a(0, *MP).s(), "elL": KF().a(0, *el(MP, -118, -420)).s(),
        "elR": KF().a(0, *el(MP, 100, -430)).s(), "bak": M_BAK.s(), "duygu": [[0, "notr"]], "bosGoz": [[0, 1]], "kirpmaz": [[0, 999]], "solgun": [[0, 0.55]],
        "tilt": M_TILT.s(), "nefes": [[0, 0.6]], "sacDagin": 1}

# ================================================================== ELİF (hayalet)
T_SUZ0, T_SUZ1 = 0.5, 2.6
EL_YER = KF().a(0, *ELA).a(T_SUZ0, *ELA).a(T_SUZ1, *ELS)            # adımsız süzülme (yürüyüş yok)
T_HAV0, T_HAV1 = 10.8, 12.6
EL_YER.a(T_HAV0, *ELS).a(T_HAV1, ELS[0], ELS[1] - HAV, ELS[2])
GERI = [ELS[0] + 10, ELS[1] - HAV - 4, ELS[2] * 0.985]             # guv_11'de tiksinip birkaç cm geri süzülür
EL_YER.a(46.9, ELS[0], ELS[1] - HAV, ELS[2]).a(47.7, *GERI).a(SON, *GERI)
GOGUS = el(MP, -10, -560)
EL_L = KF().a(0, *el(MP, -95, -680)).a(T_SUZ0, *el(MP, -95, -680)).a(T_SUZ1, GOGUS[0] + 6, GOGUS[1]).a(16.0, GOGUS[0] + 6, GOGUS[1])
for i in range(5):                                                   # dalgın sıvazlama (guv_11)
    t = 46.9 + i * 0.6
    EL_L.a(t, GOGUS[0] + 6, GOGUS[1] - 6).a(t + 0.3, GOGUS[0] + 10, GOGUS[1] + 14)
EL_L.a(SON, GOGUS[0] + 6, GOGUS[1])
EL_R = KF().a(0, *el(MP, 10, -555)).a(T_SUZ0, *el(MP, 10, -555)).a(T_SUZ1, *el(ELS, 105, -430)).a(19.5, *el(ELS, 105, -430 - HAV / S_EL)) \
    .a(20.3, *el(ELS, 170, -560 - HAV / S_EL)).a(DUS - 0.2, *el(ELS, 175, -565 - HAV / S_EL)).a(DUS + 0.4, *el(ELS, 105, -430 - HAV / S_EL)).a(SON, *el(ELS, 105, -430 - HAV / S_EL))
EL_BAK = KF().a(0, 0.5, 0.05, 0.4).a(T_SUZ0, 0.5, 0.05, 0.4).a(T_SUZ1, 0.55, 0.0, 0.42).a(9.0, 0.2, 0.0, 0.18).a(12.0, 0.05, 0.0, 0.05)
EL_BAK.a(ZIL + 0.9, 0.05, 0.0, 0.05).a(ZIL + 1.25, 0.35, 0.1, 0.35).a(DUS - 0.25, 0.35, 0.1, 0.35).a(DUS + 0.2, 0.6, 0.15, 0.55)   # kapıya döner → her şey düşer
EL_BAK.a(31.8, 0.55, 0.25, 0.45).a(33.0, 0.5, 0.55, 0.3).a(34.2, 0.45, 0.45, 0.35).a(42.6, 0.45, 0.45, 0.35).a(43.8, 0.6, 0.8, 0.45).a(SON, 0.6, 0.6, 0.45)
EL_DUY = KF()
for t, d in [(0, "sahteGulus"), (L["L1"], "alayci"), (ve("L1") + 0.3, "soguk"), (12.5, "notr"), (ZIL + 1.0, "soguk"), (31.8, "saskin"), (33.6, "igrenmis"),
             (L["G6"], "igrenmis"), (L["G11"], "igrenmis"), (49.5, "soguk"), (TEKME + 0.3, "alayci"), (SON, "alayci")]:
    EL_DUY.a(t, d)
EL_TILT = KF().a(0, -10).a(T_SUZ1, 4).a(L["L1"], 8).a(ws("L1", 2), 14).a(ve("L1"), 10).a(12.0, 2).a(20.0, -6).a(ZIL, 0).a(33.6, -8).a(46.9, -12).a(SON, -6)
EL_EGIL = KF().a(0, 0).a(46.9, 0).a(47.7, -6).a(SON, -4)
# hayalet [t, göz, saç, ten, dudak, kolye, yüzen saç, elbise]
HY = KF().a(0, 0, 0, 0, 0, 0, 0, 0).a(4.0, 0, 0, 0, 0, 0, 0, 0)
HY.a(5.2, 0.45, 0, 0, 0, 0, 0, 0).a(7.0, 1, 0, 0, 0, 0, 0, 0)                      # göz: bebek yutar → göz akı kararır → parlama söner
HY.a(7.2, 1, 0.05, 0, 0, 0, 0.1, 0).a(9.0, 1, 1, 0.15, 0, 0, 1, 0)                 # saç dipten uca beyaz + yukarı süzülür
HY.a(10.6, 1, 1, 1, 0.1, 0.1, 1, 1)                                                 # ten ceset beyazı + damarlar, elbise solar
HY.a(11.6, 1, 1, 1, 1, 0.35, 1, 1).a(12.6, 1, 1, 1, 1, 1, 1, 1)                    # en son dudaklar; kolye pul pul
HY.a(ZIL, 1, 1, 1, 1, 1, 1.25, 1).a(ZIL + 0.05, 1, 1, 1, 1, 1, 0.9, 1)          # poltergeistte saç en yüksek, zilde asılı
HY.a(46.9, 1, 1, 1, 1, 1, 0.9, 1).a(47.6, 1, 1, 1, 1, 1, 0.0, 1).a(SON, 1, 1, 1, 1, 1, 0.0, 1)    # tiksinince yüzen saç söner, omzuna düşer
ELIF = {"id": "kacan724", "onKol": True, "dogalKol": True, "yay": 1, "sacDagin": 0.5, "yer": EL_YER.s(), "elL": EL_L.s(), "elR": EL_R.s(),
        "bak": EL_BAK.s(), "duygu": EL_DUY.s(), "tilt": EL_TILT.s(), "egil": EL_EGIL.s(), "kirpmaz": [[4.0, 999]], "hayalet": HY.s(),
        "goz": KF().a(0, 0).a(1.6, 0).a(1.66, 1).a(1.74, 0).s(),
        "konus": [{"t": R3(L["L1"] + VF), "cues": TAKE["L1"]["mouth"]}]}


def goreli(ch):
    yer = ch["yer"]

    def pos(t):
        if t <= yer[0][0]:
            return yer[0][1:]
        for a, b in zip(yer[:-1], yer[1:]):
            if t < b[0]:
                u = (t - a[0]) / max(1e-6, b[0] - a[0])
                return [a[j] + (b[j] - a[j]) * u for j in (1, 2, 3)]
        return yer[-1][1:]
    for k in ("elL", "elR"):
        ch[k] = [[t, round((x - pos(t)[0]) / (pos(t)[2] / 1000), 1), round((y - pos(t)[1]) / (pos(t)[2] / 1000), 1)] for t, x, y in ch[k]]
    ch["elGoreli"] = True


for _c in (ECE, MERT, ELIF):
    goreli(_c)

# ================================================================== güvercin (yan: dünya metresi)
G = {}
GY = KF()
GY.a(28.55, 1.42, 0, -1.05).a(30.35, 1.06, 0, -0.38)                       # içeri yürür (sırtı dönük, eller arkada)
GY.a(30.55, 1.04, 0.35, -0.2).a(30.85, 1.0, 1.28, 0.08).a(31.12, 0.92, 0.96, 0.3)   # kalkış → tezgâha konar (hedefi aşar)
GY.a(31.5, 0.78, 0.95, 0.6).a(31.62, 0.76, 0.93, 0.66).a(31.78, 0.74, 0.62, 0.72)   # cilalı tezgâhta kayar, arka kenardan düşer
for i in range(6):                                                         # kenara tutunur, çırpınır
    t = 31.9 + i * 0.2
    GY.a(t, 0.74, 0.62 + (0.035 if i % 2 else 0), 0.72)
GY.a(33.1, 0.74, 0.63, 0.72).a(33.45, 0.74, 0.95, 0.64).a(34.15, 1.0, 0.95, 0.42)   # tırmanır, öne yürür
GY.a(42.6, 1.0, 0.95, 0.42).a(42.95, 1.26, 0.95, 0.4)                     # kenara yürür
GY.a(43.05, 1.32, 1.02, 0.5).a(43.55, 1.48, 0.42, 0.88).a(43.88, 1.55, 0.0, 1.02)   # paraşüt iniş
GY.a(TEKME, 1.55, 0.0, 1.02).a(TEKME + 0.28, 1.4, 0.75, 0.55).a(TEKME + 0.7, 1.05, 1.35, -0.9)   # tekme: savrulur
G["guvYer"] = GY.s()
G["guvVar"] = [[28.55, TEKME + 0.72]]
G["guvTezArka"] = [[31.66, 33.32]]
G["guvZemin"] = [[0, 0], [30.6, 0], [30.62, 0.95], [31.6, 0.95], [31.62, 0], [33.3, 0], [33.32, 0.95], [43.1, 0.95], [43.12, 0], [SON, 0]]
G["guvArka"] = [[28.55, 30.95]]
G["guvPoz"] = [[0, "arka"], [30.4, "parasut"], [31.12, "savrul"], [31.7, "tutun"], [33.2, "yan"], [33.6, "boyun"], [34.6, "karin"], [ws("G6", 4) - 0.2, "isaret"],
               [ve("G6") + 0.1, "karin"], [43.0, "parasut"], [43.9, "tada"], [44.45, "karin"], [ws("G11", 0) + 0.1, "isaret"], [ws("G11", 2), "yan"],
               [ws("G11", 4), "isaret"], [TEKME, "savrul"]]
G["guvKanat"] = [[0, 0, 20], [30.3, 0, 20], [30.45, 1, 30], [31.0, 1, 30], [31.2, 0, 20], [43.0, 0, 20], [43.12, 1, 42], [43.85, 1, 42], [44.15, 0, 20],
                 [TEKME, 0, 20], [TEKME + 0.08, 1, 25]]
G["guvCirp"] = [[30.45, 31.05, 6.5, 48], [43.12, 43.85, 3.2, 9], [TEKME + 0.08, TEKME + 0.8, 7.5, 50]]
G["guvHiz"] = [[0, 1], [30.3, 1], [30.4, 0], [31.7, 0], [31.75, 1.4], [33.1, 1.4], [33.2, 0], [33.45, 0], [33.5, 0.7], [34.15, 0.7], [34.2, 0], [42.6, 0], [42.65, 0.7],
               [42.95, 0.7], [43.0, 0]]
G["guvSark"] = [[0, 0], [30.5, 0], [30.6, 1], [31.05, 1], [31.15, 0], [31.7, 0], [31.8, 0.7], [33.1, 0.7], [33.3, 0], [43.0, 0], [43.15, 1], [43.8, 1], [43.88, 0],
                [TEKME, 0], [TEKME + 0.1, 1]]
G["guvEz"] = [[0, 0], [31.08, 0], [31.13, 0.22], [31.3, -0.12], [31.5, 0], [43.86, 0], [43.92, 0.28], [44.2, -0.06], [44.4, 0], [TEKME - 0.02, 0], [TEKME + 0.03, 0.35],
              [TEKME + 0.15, -0.15], [TEKME + 0.3, 0]]
G["guvDon"] = [[0, 0], [30.9, 0], [31.12, 0], [31.3, -8], [31.6, 4], [31.7, 0], [TEKME, 0], [TEKME + 0.7, -620]]
G["guvKafa"] = [[0, 0], [33.6, 0], [33.8, 12], [34.4, -6], [34.6, 0], [ve("E4") + 0.05, 0], [ve("E4") + 0.35, 22], [42.5, 22], [42.75, 0], [44.0, 0], [44.1, -8], [44.4, 0]]
G["guvYaw"] = [[0, 0], [34.2, 0], [34.5, 0.5], [42.6, 0.5], [42.7, 0.3], [44.4, 0.3], [44.6, 0.55], [SON, 0.55]]
G["guvBak"] = [[0, 0, 0], [31.7, 0, -0.6], [33.2, 0, 0], [34.5, 0.6, 0], [42.6, 0.6, 0], [44.4, 0.7, -0.3], [SON, 0.7, -0.3]]
G["guvKapak"] = [[0, 0], [33.6, 0], [33.7, 0.45], [34.5, 0.45], [34.6, 0], [ws("G11", 2), 0], [ws("G11", 2) + 0.1, 0.35], [ve("G11") - 0.4, 0.35], [ve("G11"), 0],
                 [TEKME, 0], [TEKME + 0.02, 0.8]]
G["guvKose"] = [[0, 0], [33.6, 0.6], [34.6, 0.3], [43.9, 1], [44.5, 0.4], [TEKME, -1]]
G["guvKas"] = [[0, 0], [ws("G11", 3), 0], [ws("G11", 3) + 0.2, -0.5], [TEKME, -0.5], [TEKME + 0.02, 0.8]]
G["guvElTit"] = [[0, 0], [33.62, 0], [33.7, 1], [34.5, 1], [34.6, 0]]
G["guvKonus"] = [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in ("G6", "G11", "G3")]
# kapı görünümü (ekran px): içeri yürür (önden, eller arkada) / tekmeden sonra kapıdan uçup çıkar (arkadan)
G["guvKapi"] = [[26.0, 540, 1212, 128], [27.3, 540, 1300, 158], [28.6, 565, 1560, 300], [54.05, 620, 1700, 520], [54.6, 560, 1240, 260], [55.4, 545, 1080, 120],
                [55.95, 540, 960, 60]]
G["guvKapiVar"] = [[26.0, 28.62], [54.05, 55.95]]
# kapı görünümünde: 26-28.6 önden yürüme (eller arkada), 53.85-55.75 arkadan uçuş (arkadan görünüş + çırpma)
G["guvArka"] = G["guvArka"] + [[54.05, 56.2]]
G["guvCirp"] = G["guvCirp"]  # tekme çırpması kapıda da sürer (TEKME+0.08..+0.8) → kapıda ek çırpma:
G["guvCirp"].append([54.05, 56.0, 6.0, 45])
G["guvKanat"] = sorted(G["guvKanat"] + [[54.04, 1, 25], [56.0, 1, 25]], key=lambda k: k[0])
G["guvHiz"] = sorted(G["guvHiz"] + [[26.0, 1], [28.6, 1], [28.62, 1]], key=lambda k: k[0])
G["guvPoz"] = sorted(G["guvPoz"] + [[25.9, "arka"], [54.04, "savrul"]], key=lambda k: k[0])
G["guvDon"] = sorted(G["guvDon"] + [[54.04, 0], [56.0, 8]], key=lambda k: k[0])

# ================================================================== uçan eşyalar (dünya metresi): yol + titreşim
def yP3(X, Y, Z):
    return yP(X, Y, Z)


UCAN = []
RENK = ["#d8402e", "#2f6fd0", "#e8a628", "#2f9e5a", "#e86a9a", "#f2f0e6", "#7a4ad0", "#e85a1a"]
T_KALK = 20.15


def esya(tip, renk, P0, P1_, t0, dusY, rot, sal=0.025, gec=None, zem=None):
    """P0 başlangıç → P1_ (asılı kalınan yer). DUS'ta (ya da gec'te) düşer."""
    td = gec if gec else DUS + 0.03 * (len(UCAN) % 4)
    k = [[R3(t0 - 0.01), *P0, 0], [R3(t0 + 0.35), P0[0], P0[1] + 0.05, P0[2], rot * 0.1], [R3(t0 + 0.9), *P1_, rot * 0.6], [R3(ZIL), *P1_, rot],
         [R3(td), *P1_, rot]]
    Xd, Zd = (zem if zem else (P1_[0], P1_[2]))
    k.append([R3(td + 0.42), Xd, dusY, Zd, rot + 70])
    UCAN.append({"tip": tip, "renk": renk, "k": k, "sal": [R3(t0), R3(ZIL), sal]})


# sigara dolabından sırayla fırlayan paketler
for i in range(9):
    X0, Y0 = -1.0 + (i % 3) * 0.22, 1.2 + (i // 3) * 0.24
    esya("sigara", RENK[i % 8], [X0, Y0, 1.82], [X0 + 0.25 + 0.06 * i, Y0 + 0.25 - 0.04 * i, 1.25 - 0.05 * i], T_KALK + 0.11 * i, 0.0, (i * 77) % 360 - 180)
# kazı kazan kartları (Mert'in arkası)
for i in range(4):
    esya("kart", ["#f2c830", "#3ab86a", "#e8402e", "#2a7ad8"][i], [0.05 + i * 0.1, 1.45, 1.84], [0.0 + i * 0.22, 1.9 + 0.08 * i, 1.55], T_KALK + 0.25 + 0.15 * i, 0.0, 40 * i - 60, 0.03)
# tezgâhtaki stand: sakız/çikolata
for i in range(5):
    esya("sakiz" if i % 2 else "cikolata", RENK[(i + 3) % 8], [0.05 + 0.04 * i, 1.08, 0.3], [-0.1 + 0.12 * i, 1.35 + 0.1 * i, 0.15 + 0.05 * i], T_KALK + 0.4 + 0.1 * i, 0.97,
         (i * 53) % 180 - 90, 0.03)
# Mert'in kafasına çarpan cips (sekip havada kalır)
UCAN.append({"tip": "cips", "renk": "#d8402e", "k": [[R3(CIPS_VUR - 0.32), -0.3, 1.5, 1.0, 0], [CIPS_VUR, 0.44, 1.78, 1.24, 40], [R3(CIPS_VUR + 0.3), 0.25, 2.15, 1.1, 140],
                                                    [R3(ZIL), 0.2, 2.15, 1.1, 160], [R3(DUS), 0.2, 2.15, 1.1, 160], [R3(DUS + 0.45), 0.2, 0.97, 0.5, 250]],
             "sal": [R3(CIPS_VUR + 0.3), R3(ZIL), 0.02]})
# geç kalan tek cips "pıt" (Mert'in önüne, tezgâha)
T_PIT = 25.5
esya("cips", "#2f6fd0", [0.3, 1.1, 0.4], [0.3, 2.2, 0.75], T_KALK + 0.7, 0.97, 25, 0.03, gec=T_PIT, zem=(0.25, 0.35))
# rafın üstünden kutu içecekler
for i in range(3):
    esya("kutu", ["#c81e2a", "#2a8a4a", "#2a5ad8"][i], [-0.5 + 0.15 * i, 1.0, 0.25], [-0.6 + 0.25 * i, 1.4 + 0.12 * i, 0.0], T_KALK + 0.55 + 0.12 * i, 0.97, 30 * i, 0.03)

STAND = {"yer": [0.05, 0.3], "don": [[0, 0], [T_KALK + 0.3, 0], [ZIL, 900], [SON, 900]]}

# ================================================================== kamera (yan, ayak, kapi, saat)
VIEWS = ("yan", "ayak", "kapi", "saat")
for v in VIEWS:
    P1.SINIR[v] = (0, 1080, 0, 1920)
P1.SINIR["ayak"] = (-600, 1680, -400, 2320)
P1.SINIR["kapi"] = (-100, 1180, 0, 1920)
CAM = {v: [] for v in VIEWS}
KURGU = []


def kes(t, v, cx, cy, z):
    k = CAM[v]
    if k:
        k.append([R3(t - 0.004)] + k[-1][1:])
    k.append([R3(t)] + P1.kirp(v, cx, cy, z))
    KURGU.append([R3(t), v])


def it(t, v, cx, cy, z):
    CAM[v].append([R3(t)] + P1.kirp(v, cx, cy, z))


fE, fM, fL = fy(EK), fy(MP), fy(ELS)
gp = lambda X, Y, Z: yP(X, Y, Z)
# 1) açılış: üçlü (Ece sağda, Mert + arkasında Elif solda), yavaş itiş; Elif Mert'in arkasından süzülür
kes(0, "yan", (MP[0] + EK[0]) / 2 + 10, fM + 250, 1.78); it(2.75, "yan", (MP[0] + EK[0]) / 2 - 5, fM + 225, 1.98)
# 2) dönüşüm: belden yukarı solo (tek çekim), çok yavaş itiş → saçla hafif yukarı → aşağı tilt
kes(2.75, "yan", ELS[0] + 8, fL + 120, 2.75); it(7.0, "yan", ELS[0] + 4, fL + 90, 3.35); it(9.6, "yan", ELS[0] + 4, fL + 70, 3.35)
it(12.1, "yan", ELS[0] + 4, fL + 60 - HAV, 3.4); it(13.25, "yan", ELS[0] + 4, fL + 330 - HAV, 3.4)
# 3) ayaklar (eşleşen tilt sürer): etek → baldır → ayaklar; ayakkabı düşer, ayaklar yerden kesilir, notlar kalkar
kes(13.25, "ayak", 650, 420, 1.45); it(14.3, "ayak", 650, 1080, 1.45); it(17.0, "ayak", 650, 1120, 1.55)
# 4) Ece: ayaklardan yukarı, "Bismillah"
kes(17.0, "yan", EK[0] + 12, fE + 150, 2.65); it(20.05, "yan", EK[0] + 10, fE + 125, 2.95)
# 5) poltergeist geniş
kes(20.05, "yan", 560, 1000, 1.22); it(21.3, "yan", 555, 990, 1.28)
kes(21.3, "yan", MP[0] + 30, fM + 70, 3.0); it(22.05, "yan", MP[0] + 30, fM + 60, 3.1)          # cips Mert'in kafasına
kes(22.05, "yan", EK[0] + 5, fE + 100, 3.25); it(ZIL, "yan", EK[0] + 5, fE + 95, 3.35)            # dua + serpantin
# 6) zil: asılı kalan her şey (geniş), sessizlik; Elif dönünce şangır
kes(ZIL, "yan", 560, 1000, 1.28); it(24.95, "yan", 560, 1000, 1.3)
# 7) Mert'in göz bebekleri kapıya (yüz kıpırdamaz) + geç kalan cips
kes(24.95, "yan", MP[0] + 25, fM + 95, 3.0); it(25.95, "yan", MP[0] + 25, fM + 95, 3.08)
# 8) kapı POV: göz hizası boş → aşağı tilt → çıplak ayaklar
kes(25.95, "kapi", 540, 610, 2.15); it(26.45, "kapi", 540, 615, 2.2); it(27.3, "kapi", 545, 1150, 2.7); it(28.55, "kapi", 555, 1330, 2.2)
# 9) yan: güvercin içeri yürür (sırtı dönük), kalkar, tezgâha konar, kayar, tutunur, tırmanır, tüy düzeltir
g0 = gp(1.42, 0.25, -1.05)
kes(28.55, "yan", g0[0] - 40, g0[1] - 60, 1.85); it(30.3, "yan", gp(1.06, 0.3, -0.3)[0] - 60, gp(1.06, 0.3, -0.3)[1] - 160, 1.9)
c1 = gp(0.9, 0.95, 0.5)
it(30.9, "yan", c1[0], c1[1] - 120, 2.05); it(34.75, "yan", c1[0] + 10, c1[1] - 110, 2.25)
# 10) guv_6 (tezgâh üstü, kamera iner: Mert'in boş yüzü üstte)
g6 = gp(1.0, 0.95, 0.42)
kes(34.75, "yan", g6[0] + 10, g6[1] - 150, 3.0); it(37.7, "yan", g6[0] + 10, g6[1] - 145, 3.2)
kes(37.7, "yan", EK[0] + 8, fE + 120, 2.95); it(39.1, "yan", EK[0] + 8, fE + 115, 3.05)                   # dinleyen Ece
kes(39.1, "yan", g6[0] + 20, g6[1] - 140, 2.7); it(L["E4"], "yan", g6[0] + 20, g6[1] - 140, 2.75)
kes(L["E4"], "yan", EK[0] + 5, fE + 95, 3.35); it(ve("E4") + 0.15, "yan", EK[0] + 5, fE + 95, 3.4)          # "Ne?"
kes(R3(ve("E4") + 0.15), "yan", g6[0] + 10, g6[1] - 150, 3.2); it(42.55, "yan", g6[0] + 10, g6[1] - 150, 3.3)  # kafa yatırır
# 11) paraşüt iniş + ta-da (orta-geniş)
gi = gp(1.45, 0.4, 0.8)
kes(42.55, "yan", gi[0] - 10, gi[1] - 170, 1.9); it(44.55, "yan", gi[0] - 5, gi[1] - 160, 2.0)
# 12) guv_11: alçak iki kişilik (önde kuş, arkada dev Ece), Elif tiksinir, Ece öfkelenir, Ece öne çıkar
gl = gp(1.55, 0.25, 1.02)
kes(44.55, "yan", gl[0] - 30, fE + 470, 1.62); it(46.85, "yan", gl[0] - 30, fE + 455, 1.72)
kes(46.85, "yan", ELS[0] + 4, fL + 100 - HAV, 3.0); it(48.4, "yan", ELS[0] + 8, fL + 95 - HAV, 3.1)
kes(48.4, "yan", EK[0] + 5, fE + 100, 3.2); it(49.9, "yan", EK[0] + 5, fE + 92, 3.5)
kes(49.9, "yan", gl[0] - 20, fE + 455, 1.72); it(ve("G11"), "yan", gl[0] - 20, fE + 440, 1.82)
# 13) "Lan... siktir" (alçaktan Ece, güçlü) → "git!": tekme yakın plan → kuş fırlar
kes(L["E5"], "yan", EF[0] + 10, fy(EF) + 150, 2.35); it(TEKME - 0.12, "yan", EF[0] + 10, fy(EF) + 135, 2.5)
gk = gp(1.5, 0.3, 1.02)
kes(R3(TEKME - 0.12), "yan", gk[0] - 20, gk[1] - 120, 2.6); it(TEKME + 0.7, "yan", gk[0] - 60, gk[1] - 200, 2.4)
# 14) kapı: kuş kapıdan uçup çıkar (sırtı), kapı kapanır, zil
kes(R3(TEKME + 0.71), "kapi", 540, 1050, 1.5); it(56.95, "kapi", 540, 1000, 1.62)
# 15) Ece soluk soluğa: "Ne söylediğini kendi bile anlamıyor... Göt!"
kes(56.9, "yan", EF[0] + 10, fy(EF) + 140, 2.75); it(ve("E6") + 0.25, "yan", EF[0] + 8, fy(EF) + 120, 3.0)
# 16) kanca: depo kapısı aralık (Ece'nin arkası), Mert'in göz bebekleri Ece'nin arkasına; saat 02:59 → 03:00; kararma
kes(R3(ve("E6") + 0.25), "yan", EK[0] - 55, fM + 230, 1.8); it(61.75, "yan", EK[0] - 45, fM + 215, 1.92)
kes(61.75, "yan", MP[0] + 25, fM + 95, 3.1); it(62.45, "yan", MP[0] + 25, fM + 95, 3.2)
kes(62.45, "saat", 540, 900, 1.0); it(SON, "saat", 540, 900, 1.1)

# ================================================================== ışık ve renk senaryosu
FLOR = KF().a(0, 0.66).a(3.0, 0.66).a(9.0, 0.56).a(17.0, 0.56).a(19.6, 0.6)
for i, c in enumerate(TAKE["E3"]["mouth"]):                                 # duada her hecede pırpır
    t = L["E3"] + VF + c["t"]
    if c["v"] != "X" and i % 2 == 0:
        FLOR.a(t, 0.12).a(t + 0.06, 0.6)
FLOR.a(ZIL - 0.01, 0.6).a(ZIL + 0.02, 0.88).a(53.0, 0.88).a(TEKME + 0.5, 0.7).a(60.0, 0.66).a(SON, 0.58)
CIZIR = [[19.6, R3(ZIL)], [DUS, DUS + 0.35]]
# grade [t, doyma, parlaklık, kontrast]; ton [t, r, g, b, opaklık] (multiply)
GRADE = [[0, 0.95, 1.1, 1.04], [3.2, 0.95, 1.1, 1.04], [9.0, 0.62, 1.08, 1.1], [13.0, 0.58, 1.08, 1.12], [19.6, 0.62, 1.04, 1.16], [ZIL, 0.64, 1.04, 1.14],
         [ZIL + 0.02, 1.0, 1.1, 1.02], [53.0, 1.0, 1.1, 1.02], [TEKME + 0.5, 0.82, 1.06, 1.06], [60.2, 0.74, 1.02, 1.1], [SON, 0.68, 0.98, 1.12]]
TON = [[0, 200, 210, 235, 0.1], [3.2, 200, 210, 235, 0.1], [9.0, 160, 190, 255, 0.3], [13.0, 150, 185, 255, 0.32], [ZIL, 160, 188, 255, 0.3],
       [ZIL + 0.02, 255, 236, 205, 0.12], [53.0, 255, 236, 205, 0.12], [TEKME + 0.5, 190, 205, 240, 0.22], [60.2, 160, 185, 250, 0.32], [SON, 150, 175, 250, 0.38]]
RIM = [[0, 0], [3.4, 0], [9.0, 1.0], [SON, 1.0]]
KARART = [[0, 0], [SON - 0.5, 0], [SON - 0.02, 1], [SON, 1]]
ODAK = [[0, 0], [2.74, 0], [2.75, 1], [13.24, 1], [13.25, 0], [46.84, 0], [46.85, 0.8], [48.39, 0.8], [48.4, 0]]
SARS = [[0, 0], [20.3, 0], [20.6, 0.12], [ZIL, 0.18], [ZIL + 0.02, 0], [DUS, 0], [DUS + 0.03, 0.4], [DUS + 0.3, 0], [TEKME - 0.02, 0], [TEKME, 0.5], [TEKME + 0.25, 0]]
# depo kapısı: Ece kapının önünden ayrılınca aralık kalır (kanca)
DEPO = [[0, 0], [51.4, 0], [52.0, 0.015], [60.4, 0.02], [61.3, 0.12], [SON, 0.125]]
KA = [[0, 0.7, 0.55, 0.14, -1, 0, 0.9], [ZIL, 0.7, 0.55, 0.14, -1, 0, 0.9], [ZIL + 0.02, 0.85, 0.55, 0.14, -1, 0, 0.0], [SON, 0.85, 0.55, 0.14, -1, 0, 0.0]]

# kolye pulları (Elif'in boynu), tüyler
neck = [ELS[0], ELS[1] - 620 * S_EL]
PUL = [[R3(11.3 + 0.13 * i), round(neck[0] - 18 + (i * 13) % 36, 1), round(neck[1] + 6 + (i % 3) * 4 - (HAV * min(1, (11.3 + 0.13 * i - T_HAV0) / (T_HAV1 - T_HAV0))), 1)]
       for i in range(10)]
imp = gp(1.55, 0.25, 1.02)
TUY = [[R3(TEKME + 0.05), round(imp[0] + 10, 1), round(imp[1] - 20, 1), 330, 0.8], [R3(TEKME + 0.12), round(imp[0] - 30, 1), round(imp[1] - 60, 1), 380, 0.7],
       [R3(L["E6"] - 0.3), EF[0] + 135, round(fy(EF) - 120, 1), 380, 0.6]]
TUY_KAPI = [[54.7, 600, 1180, 420, 0.8], [55.1, 470, 1080, 380, 0.6]]
SERP = [[20.35, 21.25, 830, 1], [22.08, R3(ZIL - 0.05), round(fE + 150, 1), -1]]
KAPI = [[0, 0], [ZIL - 0.05, 0], [ZIL + 0.45, 1], [56.05, 1], [56.6, 0], [SON, 0]]
SENSOR = [[ZIL - 0.25, ZIL + 0.4], [55.8, 56.6]]
AYAK_HAL = [[0, 0, 1], [14.6, 0, 1], [15.6, 1, 1], [SON, 1, 1]]

ORTAK = {**B9.ORTAK, "saat": [[0, "02:59"], [62.95, "03:00"]], "duvarSaat": [[0, "02:59"], [62.95, "03:00"]], "flor": FLOR.s(), "cizir": CIZIR,
         "depo": DEPO, "depoKol": [[0, 0.12], [51.4, 0.12], [51.8, 0]], "kapiAlt": KA, "kapiAltBas": 0.6, "sars": SARS, "karart": KARART,
         "yanPara": [], "paraYakin": [], "dusen": [], "orumcek": [[0, 0, 1, 0, 1]], "kadinOnde": [], "kadinArka": [[-99, 999]],
         "odak": ODAK, "odakKirp": round(yP(1.0, 0.95, 0.65)[1] + 2, 1), "grade": GRADE, "ton": TON, "kadinRim": RIM, "ucan": UCAN, "stand": STAND, "serp": SERP, "tuy": TUY, "tuyKapi": TUY_KAPI, "pul": PUL,
         "kapi": KAPI, "sensor": SENSOR, "ayakHal": AYAK_HAL, "ayakkabiDus": 14.35, "notKalk": 15.5,
         "eceGizle": [[R3(TEKME - 0.12), R3(TEKME + 0.72)]], "eceBacakVar": [[R3(TEKME - 0.12), R3(TEKME + 0.72)]],
         "kurgu": KURGU, "cam": CAM, "kar": {"yan": {"ece": ECE, "mert": MERT, "kadin": ELIF}},
         "titre": {"yan": 1.0, "ayak": 0.6, "kapi": 0.8, "saat": 0.3}, **G}

# tekme bacağı: kalça (Ece'nin işareti üstünde), dönme açısı
hip = gp(1.5, 0.86, 1.42)
pm = 1600 / P1.yD(1.5, 1.42) if hasattr(P1, "yD") else None
if pm is None:
    _a, _b = gp(1.5, 0.0, 1.42), gp(1.5, 1.0, 1.42)
    pm = _a[1] - _b[1]
ORTAK["eceBacak"] = [[R3(TEKME - 0.12), round(hip[0], 1), round(hip[1], 1), round(pm, 1), -8], [R3(TEKME - 0.05), round(hip[0], 1), round(hip[1], 1), round(pm, 1), -32],
                     [TEKME, round(hip[0], 1), round(hip[1], 1), round(pm, 1), 6], [R3(TEKME + 0.2), round(hip[0], 1), round(hip[1], 1), round(pm, 1), 48],
                     [R3(TEKME + 0.7), round(hip[0], 1), round(hip[1], 1), round(pm, 1), 20]]


# ================================================================== v2 (çok kurulum): karakterler dünya konumunda (yerW), çekim başına kamera (yanKam)
# Kurallar: herkes yere basar (yerW → derinlikle boy/gölge), çizim sırası derinliğe göre (motor), eşyalar yüzlerin önünden geçmez.
W_ECE, W_ECE2 = (1.47, 1.74), (1.55, 1.45)          # depo kapısının önü → tekme için bir adım öne
W_MERT = (-0.6, 1.28)                              # kasada (tezgâhın arkası), Ece'den ~2 m
W_EL0, W_EL1, W_EL2 = (-0.72, 1.55), (-0.1, 1.56), (-0.16, 1.64)   # Mert'in arkası → yanına süzülür → tiksinip geri süzülür
HAVm = 0.1


def gor(ch, yerW):
    """el anahtarlarını rig birimine çevir (el() çıktısı ekran; v2'de doğrudan göreli [dx,dy])"""
    ch = dict(ch)
    ch["yerW"] = yerW
    ch.pop("yer", None)
    return ch


def rel(k):
    return [[t, x, y] for t, x, y in k]


# --- Ece (eller göreli, rig birimi)
EL_Lr = KF().a(0, -205, -500).a(L["E2"] - 0.2, -205, -500).a(L["E2"] + 0.45, -30, -600)
EL_Rr = KF().a(0, 150, -560).a(L["E2"] - 0.15, 150, -560).a(L["E2"] + 0.5, 30, -600)
for i in range(7):
    t = L["E3"] + i * 0.3
    EL_Lr.a(t, -32, -600 + (3 if i % 2 else -3))
    EL_Rr.a(t, 32, -600 + (-3 if i % 2 else 3))
EL_Lr.a(ZIL + 0.6, -30, -600).a(ZIL + 1.2, -118, -430)
EL_Rr.a(ZIL + 0.6, 30, -600).a(ZIL + 1.2, 112, -420)
EL_Rr.a(L["E4"] + 0.1, 112, -420).a(ws("E4", 0), 175, -520).a(ve("E4") + 0.5, 175, -520).a(ve("E4") + 1.0, 112, -420)
EL_Lr.a(SON, -118, -430)
EL_Rr.a(L["E6"] + 0.05, 112, -420).a(ws("E6", 1), 130, -892).a(we("E6", 4), 124, -900).a(ws("E6", 5), 250, -600).a(ve("E6") + 0.2, 240, -580).a(ve("E6") + 0.7, 112, -420).a(SON, 112, -420)
ECE2 = gor({**ECE, "elL": EL_Lr.s(), "elR": EL_Rr.s(), "elGoreli": True},
           [[0, *W_ECE, 1.6, 0], [50.6, *W_ECE, 1.6, 0], [51.3, *W_ECE2, 1.6, 0], [SON, *W_ECE2, 1.6, 0]])
MERT2 = gor({**MERT, "elL": [[0, -118, -420]], "elR": [[0, 100, -430]], "elGoreli": True}, [[0, *W_MERT, 1.75, 0]])
ELIF2 = gor({**ELIF, "elL": [[0, -150, -560], [T_SUZ0, -150, -560], [T_SUZ1, -112, -430]] + [[R3(46.9 + i * 0.3), -112, -430 + (12 if i % 2 else 0)] for i in range(10)],
             "elR": [[0, 108, -430], [19.5, 108, -430], [20.3, 175, -560], [DUS - 0.2, 180, -565], [DUS + 0.4, 108, -430]], "elGoreli": True},
            [[0, *W_EL0, 1.66, 0], [T_SUZ0, *W_EL0, 1.66, 0], [T_SUZ1, *W_EL1, 1.66, 0], [T_HAV0, *W_EL1, 1.66, 0], [T_HAV1, *W_EL1, 1.66, HAVm],
             [46.9, *W_EL1, 1.66, HAVm], [47.7, *W_EL2, 1.66, HAVm + 0.02], [SON, *W_EL2, 1.66, HAVm + 0.02]])
# Elif'in bakışı: Ece sağında (çoğu kamerada); B9 tablosu korunur

# --- güvercin (dünya metresi) + yön (derece: 0 doğu, 90 kuzey)
G2 = dict(G)
G2["guvKapiArka"] = [[54.0, 56.2]]
GY = KF()
GY.a(26.0, 5.15, 0, -1.9).a(30.3, 2.3, 0, 0.15)                                  # girişten Ece'ye doğru yürür
GY.a(30.55, 2.0, 0.4, 0.2).a(30.85, 1.4, 1.3, 0.25).a(31.12, 1.08, 0.95, 0.3)    # kalkış → tezgâha konar
GY.a(31.5, 0.96, 0.95, 0.58).a(31.62, 0.94, 0.93, 0.66).a(31.78, 0.93, 0.62, 0.72)   # kayar, arka kenardan düşer
for i in range(6):
    t = 31.9 + i * 0.2
    GY.a(t, 0.93, 0.62 + (0.035 if i % 2 else 0), 0.72)
GY.a(33.1, 0.93, 0.63, 0.72).a(33.45, 0.93, 0.95, 0.62).a(34.15, 1.05, 0.95, 0.42)
GY.a(42.6, 1.05, 0.95, 0.42).a(42.95, 1.28, 0.95, 0.45)
GY.a(43.05, 1.34, 1.02, 0.55).a(43.55, 1.52, 0.42, 0.9).a(43.88, 1.6, 0.0, 1.05)
GY.a(TEKME, 1.6, 0.0, 1.05).a(TEKME + 0.35, 2.3, 0.9, 0.55).a(TEKME + 1.2, 3.4, 1.3, -0.6).a(55.9, 5.6, 1.25, -1.9)
G2["guvYer"] = GY.s()
G2["guvVar"] = [[26.0, 56.0]]
G2["guvTezArka"] = [[31.66, 33.32]]
G2["guvYon"] = [[0, 144], [30.3, 144], [30.5, 120], [31.1, 100], [31.7, 100], [33.6, 100], [34.2, 72], [42.6, 72], [42.65, 10], [43.0, 20], [43.9, 72],
                [TEKME, 72], [TEKME + 0.1, -30], [56.0, -36]]
G2["guvYon"] = sorted(G2["guvYon"] + [[48.35, 72], [48.4, 40], [49.85, 40], [49.9, 72]], key=lambda k: k[0])
G2.pop("guvArka", None)
G2["guvKafa"] = G["guvKafa"]
G2["guvYaw"] = [[0, 0]]

# --- uçan eşyalar: yüzlerin önünden geçmez; kafaların ÜSTÜNDE ve yanlarda asılı kalır
UCAN.clear()
for i in range(9):                                  # sigara dolabı (Mert'in solu, yukarı)
    X0, Y0 = -1.3 + (i % 3) * 0.2, 1.25 + (i // 3) * 0.22
    esya("sigara", RENK[i % 8], [X0, Y0, 1.82], [X0 - 0.35 + 0.04 * i, 2.0 + 0.05 * (i % 4), 1.5 - 0.06 * i], T_KALK + 0.11 * i, 0.0, (i * 77) % 360 - 180)
for i in range(4):                                  # kazı kazan kartları (yukarı)
    esya("kart", ["#f2c830", "#3ab86a", "#e8402e", "#2a7ad8"][i], [0.05 + i * 0.1, 1.45, 1.84], [0.25 + i * 0.2, 2.1 + 0.08 * i, 1.6], T_KALK + 0.25 + 0.15 * i, 0.0, 40 * i - 60, 0.03)
for i in range(5):                                  # tezgâhtaki stand (sağ uçta, yukarı)
    esya("sakiz" if i % 2 else "cikolata", RENK[(i + 3) % 8], [0.05 + 0.04 * i, 1.08, 0.3], [0.5 + 0.12 * i, 2.05 + 0.08 * i, 0.25 + 0.06 * i], T_KALK + 0.4 + 0.1 * i, 0.97, (i * 53) % 180 - 90, 0.03)
UCAN.append({"tip": "cips", "renk": "#d8402e", "k": [[R3(CIPS_VUR - 0.32), -1.35, 1.78, 1.32, 0], [CIPS_VUR, -0.74, 1.74, 1.26, 40], [R3(CIPS_VUR + 0.3), -0.9, 2.25, 1.2, 140],
                                                    [R3(ZIL), -0.95, 2.25, 1.2, 160], [R3(DUS), -0.95, 2.25, 1.2, 160], [R3(DUS + 0.45), -0.95, 0.97, 0.5, 250]],
             "sal": [R3(CIPS_VUR + 0.3), R3(ZIL), 0.02]})
esya("cips", "#2f6fd0", [0.3, 1.1, 0.4], [-0.2, 2.25, 0.9], T_KALK + 0.7, 0.97, 25, 0.03, gec=T_PIT, zem=(-0.25, 0.35))
for i in range(3):
    esya("kutu", ["#c81e2a", "#2a8a4a", "#2a5ad8"][i], [0.9 + 0.12 * i, 1.0, 0.3], [0.9 + 0.2 * i, 1.95 + 0.1 * i, 0.2], T_KALK + 0.55 + 0.12 * i, 0.97, 30 * i, 0.03)
STAND = {"yer": [0.05, 0.3], "don": [[0, 0], [T_KALK + 0.3, 0], [ZIL, 900], [SON, 900]]}

# --- kamera kurulumları: [x, y, z, hedefX, hedefY, hedefZ, odak, roll]
YK = []


def cek(t0, t1, a, b=None):
    """çekim: t0'da a kurulumu, t1'e kadar b'ye kayar (yoksa sabit); kesmede önceki anahtar t0−0.004'e taşınır"""
    if YK:
        YK.append([R3(t0 - 0.004)] + YK[-1][1:])
    YK.append([R3(t0)] + list(a) + [960])
    if b:
        YK.append([R3(t1 - 0.004)] + list(b) + [960])


KUR = []


def gorunum(t, v):
    KUR.append([R3(t), v])


gorunum(0, "yan")
cek(0, 2.75, (-0.75, 1.68, -2.45, 0.55, 1.15, 1.45, 980, 0), (-0.6, 1.65, -2.2, 0.55, 1.15, 1.45, 1020, 0))                     # A kuruluş (ön planda flu reyon)
cek(2.75, 7.0, (0.85, 1.48, -0.3, -0.1, 1.5, 1.56, 1750, 0), (0.85, 1.48, -0.3, -0.1, 1.5, 1.56, 2150, 0))                  # B Elif solo: yavaş itiş
cek(7.0, 12.1, (0.85, 1.48, -0.3, -0.1, 1.5, 1.56, 2150, 0), (0.85, 1.5, -0.3, -0.1, 1.6, 1.56, 2150, 0))
cek(12.1, 13.25, (0.85, 1.5, -0.3, -0.1, 1.6, 1.56, 2150, 0), (0.85, 1.5, -0.3, -0.1, 0.9, 1.56, 2150, 0))                  # aşağı tilt
gorunum(13.25, "ayak")
gorunum(17.0, "yan")
cek(17.0, 20.05, (1.22, 1.5, 0.3, 1.47, 1.48, 1.74, 1850, 0), (1.22, 1.5, 0.3, 1.47, 1.48, 1.74, 2100, 0))                  # D Ece MCU
cek(20.05, 21.3, (-2.3, 2.92, -2.5, 0.3, 0.75, 1.1, 1080, 0), (-2.2, 2.9, -2.35, 0.3, 0.75, 1.1, 1120, 0))                       # E tavan yüksek açı
cek(21.3, 22.05, (-0.55, 1.62, -0.25, -0.6, 1.62, 1.28, 2000, 0))                                                         # F Mert MCU (cips)
cek(22.05, ZIL, (0.8, 1.5, -0.2, 1.47, 1.42, 1.74, 1650, 7), (0.8, 1.5, -0.2, 1.47, 1.42, 1.74, 1750, 7))                  # G dutch dua
cek(ZIL, 24.95, (3.3, 1.72, -1.1, 0.3, 1.25, 1.2, 950, 0), (3.2, 1.7, -1.0, 0.3, 1.25, 1.2, 980, 0))                      # H girişten içeri: asılı kalan her şey
cek(24.95, 25.95, (-0.6, 1.62, 0.05, -0.6, 1.62, 1.28, 2300, 0))                                                          # I Mert göz bebekleri
gorunum(25.95, "kapi")
gorunum(28.55, "yan")
cek(25.95, 26.5, (1.45, 1.52, 1.5, 5.4, 1.45, -1.9, 1150, 0))                                                             # J Ece POV giriş → aşağı tilt
cek(26.5, 28.55, (1.45, 1.52, 1.5, 5.4, 1.45, -1.9, 1150, 0), (1.45, 1.52, 1.5, 3.4, 0.15, -0.6, 1500, 0))
cek(28.55, 30.4, (4.0, 0.25, -0.3, 1.5, 0.5, 1.0, 850, 0), (3.9, 0.25, -0.2, 1.5, 0.55, 1.0, 870, 0))                      # K yer seviyesi
cek(30.4, 34.75, (2.6, 1.35, -1.2, 1.0, 1.0, 0.5, 1150, 0), (2.5, 1.35, -1.1, 0.98, 1.05, 0.5, 1200, 0))                   # L kalkış/konma/tutunma
cek(34.75, 37.7, (1.47, 1.5, 1.6, 1.05, 1.12, 0.42, 1350, 0), (1.45, 1.48, 1.5, 1.05, 1.12, 0.42, 1500, 0))                  # M profil iki kişilik
cek(37.7, 39.1, (0.45, 1.2, -0.45, 1.47, 1.42, 1.74, 1300, 0))                                                             # N kuşun omzu üstünden Ece
cek(39.1, L["E4"], (1.42, 1.45, 1.42, 1.05, 1.12, 0.42, 1850, 0))                                                            # O kuş profil yakın
cek(L["E4"], R3(ve("E4") + 0.15), (0.75, 1.15, 0.05, 1.47, 1.45, 1.74, 1550, 0))                                               # P "Ne?"
cek(R3(ve("E4") + 0.15), 42.55, (1.4, 1.45, 1.6, 1.05, 1.08, 0.42, 1500, 0))                                               # Q Ece'nin gözünden kuş (kafa yatırır)
cek(42.55, 44.55, (3.0, 1.35, -0.6, 1.4, 0.6, 0.9, 1000, 0))                                                               # R paraşüt iniş
cek(44.55, 46.85, (1.48, 1.45, 1.62, 1.6, 0.28, 1.05, 1350, 0), (1.5, 1.4, 1.55, 1.6, 0.28, 1.05, 1550, 0))                 # S alçak: kuşun sırtı, Ece dev
cek(46.85, 48.4, (0.6, 1.5, -0.1, -0.15, 1.5, 1.62, 1600, 0))                                                              # T Elif tiksinir
cek(48.4, 49.9, (2.65, 1.3, 1.82, 1.55, 0.45, 1.15, 900, 0))                                                              # U Ece'nin omzu üstünden kuş
cek(49.9, L["E5"], (1.25, 1.45, 0.55, 1.47, 1.47, 1.74, 1900, -5))                                                         # V Ece öfke (dutch)
cek(L["E5"], R3(TEKME - 0.12), (1.62, 0.3, 0.45, 1.55, 1.2, 1.5, 1050, 0))                                                 # W alçak açı Ece
cek(R3(TEKME - 0.12), R3(TEKME + 0.75), (2.5, 0.5, 1.85, 1.55, 0.4, 1.1, 880, 0))                                        # X tekme
gorunum(R3(TEKME + 0.75), "kapi")
gorunum(56.95, "yan")
cek(R3(TEKME + 0.75), 56.95, (2.4, 1.6, 0.2, 5.4, 1.2, -1.9, 1100, 0))                                                     # Y kuş kapıdan çıkar
cek(56.95, R3(ve("E6") + 0.25), (1.2, 1.5, 0.5, 1.55, 1.5, 1.45, 1850, 0), (1.2, 1.5, 0.5, 1.55, 1.5, 1.45, 1950, 0))      # Z E6
cek(R3(ve("E6") + 0.25), 61.75, (-0.1, 1.6, -1.6, 0.9, 1.2, 1.6, 900, 0), (-0.05, 1.6, -1.45, 0.9, 1.2, 1.6, 930, 0))     # AA kanca: depo kapısı aralık
cek(61.75, 62.45, (-0.6, 1.62, 0.05, -0.6, 1.62, 1.28, 2300, 0))                                                          # AB Mert göz bebekleri
gorunum(62.45, "saat")
KUR.sort(key=lambda k: k[0])
CAMv2 = {"yan": [[0, 540, 960, 1.0]], "ayak": CAM["ayak"], "saat": CAM["saat"], "kapi": CAM["kapi"]}
ODAKv2 = [[0, 0], [2.74, 0], [2.75, 1], [13.24, 1], [13.25, 0], [46.84, 0], [46.85, 0.8], [48.39, 0.8], [48.4, 0]]
GIZLE = [[25.95, 28.55], [34.75, 37.7], [39.1, L["E4"]], [R3(ve("E4") + 0.15), 42.55], [44.55, 46.85], [48.4, 49.9], [R3(TEKME - 0.12), R3(TEKME + 0.75)]]
TUYW = [[R3(TEKME + 0.05), 1.66, 0.35, 1.0, 0.34, 1.0], [R3(TEKME + 0.12), 1.7, 0.5, 0.95, 0.5, 0.8], [R3(L["E6"] - 0.3), 1.8, 1.8, 1.3, 1.6, 0.8]]
PULW = [[R3(11.3 + 0.13 * i), -0.1 + 0.02 * ((i * 7) % 5 - 2), 1.36 + HAVm * min(1, max(0, (11.3 + 0.13 * i - T_HAV0) / (T_HAV1 - T_HAV0))), 1.5] for i in range(10)]
SERPW = [[20.35, 21.25, 2.3, -1.2, -3.0, 3.0], [22.08, R3(ZIL - 0.05), 0.75, 1.25, 0.3, 2.6]]
EBW = [[R3(TEKME - 0.12), 1.55, 0.86, 1.45, -8], [R3(TEKME - 0.05), 1.55, 0.86, 1.45, -32], [TEKME, 1.55, 0.86, 1.45, 8], [R3(TEKME + 0.2), 1.55, 0.86, 1.45, 50],
       [R3(TEKME + 0.7), 1.55, 0.86, 1.45, 18]]
ORTAK = {**ORTAK, **G2, "kurgu": KUR, "cam": CAMv2, "yanKam": YK, "kar": {"yan": {"ece": ECE2, "mert": MERT2, "kadin": ELIF2}}, "ucan": UCAN, "stand": STAND,
         "odak": ODAKv2, "odakKirpW": [0.15, 0.95, 0.65], "eceGizle": GIZLE, "eceBacakW": EBW, "eceBacakVar": [[R3(TEKME - 0.12), R3(TEKME + 0.75)]],
         "tuyW": TUYW, "pulW": PULW, "serpW": SERPW, "reyon": [[-3.6, -1.5, -2.2]], "reyonBlur": [[0, 6]], "reyonAra": [[0, 2.75]],
         "sirtEceW": [[0, 1.47, 1.5, 1.74, 0.11, 1]], "sirtEceAra": [[48.4, 49.9]], "kapi": KAPI}
for _k in ("serp", "tuy", "tuyKapi", "pul", "eceBacak", "odakKirp", "ayakkabi", "ayakkabiIz"):
    ORTAK.pop(_k, None)


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


# ================================================================== ses
SFX = [E(0.0, "muzik/b9_dehset", 0.22, sure=3.4, zarf=[[0, 1], [2.6, 0.8], [3.4, 0]]),
       E(2.9, "b10_vizilti", 0.5, sure=14.2, zarf=[[0, 0], [1.0, 1], [13.0, 1], [14.2, 0.4]]),
       E(5.0, "b10_ses_pes", 0.0),            # yer tutucu (sesin pes katmanı ayrı sfx olarak aşağıda)
       E(R3(ws("L1", 2) - 0.03), "b10_tatlim_pes", 0.55),
       E(6.2, "b10e_donusum", 0.75), E(6.55, "b10_sub", 0.5), E(8.9, "b10_sac", 0.25), E(11.0, "b10e_donusum", 0.5),
       E(3.2, "muzik/market_gerilim", 0.3, sure=round(ZIL - 3.2, 3), zarf=[[0, 0], [1.5, 1], [ZIL - 3.2 - 0.3, 1], [ZIL - 3.2, 0]]), E(11.35, "b10_tin", 0.5), E(11.9, "b10_tin", 0.42), E(12.4, "b10_tin", 0.35),
       E(12.6, "b10_sub", 0.45), E(14.35, "b10_ayakkabi_tak", 0.7), E(15.45, "b10_esinti", 0.4),
       E(17.0, "b10_kalp", 0.5, sure=3.0),
       E(18.9, "b10e_poltergeist", 0.75, sure=round(ZIL - 18.9, 3), zarf=[[0, 0], [0.6, 1], [ZIL - 18.9 - 0.05, 1], [ZIL - 18.9, 0]]),
       E(19.4, "b10_ugultu", 0.25, sure=round(ZIL - 19.4, 3), zarf=[[0, 0], [1.2, 0.8], [ZIL - 19.4 - 0.05, 1], [ZIL - 19.4, 0]]),
       E(19.6, "b9_floresan", 0.5, sure=round(ZIL - 19.6, 3)), E(20.2, "b10_firlama", 0.45), E(20.6, "b10_firlama", 0.35), E(21.0, "b10_firlama", 0.4),
       E(CIPS_VUR - 0.02, "b10_cips_carp", 0.6), E(20.35, "b10_serp", 0.35, sure=0.9), E(22.05, "b10_serp", 0.45, sure=0.8),
       E(ZIL, "b10e_zil", 0.85), E(DUS, "b10e_sangir", 0.85), E(T_PIT + 0.18, "b10_pit", 0.7),
       E(26.55, "b10e_sap", 0.7, sure=3.0), E(29.5, "b10e_sap", 0.55, sure=0.9),
       E(DUS + 1.4, "muzik/hafif_komik", 0.22, sure=round(TEKME - DUS - 1.4, 3), zarf=[[0, 0], [1.2, 1], [TEKME - DUS - 1.4 - 0.4, 1], [TEKME - DUS - 1.4, 0]]),
       E(30.35, "b10e_kanat", 0.75, sure=1.0), E(31.12, "b10e_kayma", 0.75), E(31.7, "b10_tutun", 0.5), E(31.8, "b10_cirpin", 0.4, sure=1.3),
       E(33.5, "b10e_sap", 0.4, sure=0.7), E(33.65, "b10_tuy_duz", 0.4),
       E(34.5, "muzik/b8_komik_dusus", 0.0),
       E(42.68, "b10e_sap", 0.4, sure=0.5), E(43.0, "b10e_kanat", 0.6, sure=1.0), E(43.88, "b10e_sap", 0.6, sure=0.4), E(43.95, "b10_tada", 0.35),
       E(TEKME - 0.03, "b10e_tekme", 0.9), E(TEKME + 0.1, "b10e_kanat", 0.6, sure=1.4), E(54.1, "b10e_kanat", 0.4, sure=1.6),
       E(55.85, "b7_otomatik_isik_kapi", 0.0), E(CIK_ZIL, "b10e_zil", 0.7),
       E(L["E6"] - 0.6, "b8y4_ece_nefes", 0.45, sure=0.7), E(CIK_ZIL + 0.4, "muzik/market_tedirgin", 0.18, sure=round(61.0 - CIK_ZIL - 0.4, 3), zarf=[[0, 0], [1.0, 1], [61.0 - CIK_ZIL - 1.0, 1], [61.0 - CIK_ZIL - 0.4, 0]]),
       E(60.4, "b8y_kol_gicirti", 0.45, sure=1.2), E(60.9, "b10_sub", 0.4), E(61.0, "muzik/gerilim", 0.25, sure=round(SON - 61.0, 3), zarf=[[0, 0], [1.0, 1], [2.7, 1]]),
       E(62.95, "b8y_saat_bip", 0.55), E(SON - 0.5, "b10_sub", 0.55)]
SFX = [s for s in SFX if s["volume"] > 0]
AMB = [[0, 0.8], [2.9, 0.8], [3.6, 0.25], [17.0, 0.3], [19.4, 0.6], [ZIL - 0.02, 0.6], [ZIL, 0.0], [DUS, 0.0], [DUS + 0.05, 0.9], [60.0, 0.8], [SON - 0.01, 0.5], [SON, 0]]


def bolumler():
    # replik vuruşu sesten ~0,35 sn sonra biter (altyazı ekranda asılı kalmasın); kalan süre insert
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def yan(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    if _ARGV and _ARGV[0] == "--kare":
        os.makedirs(f"{K}/out/b10", exist_ok=True)
        json.dump([{"etiket": t, "text": json.dumps({**ORTAK, "t0": float(t)}, ensure_ascii=False)} for t in _ARGV[1:]], open(f"{K}/out/b10/kare.json", "w"))
        print("out/b10/kare.json", len(_ARGV) - 1)
        sys.exit()
    beats = []
    man = {k: v for k, v in MG.items() if not k.startswith("i_")}
    import sfx_bol
    _ar = [(a, b) for a, b, _r in bolumler()]
    BOLUK = sfx_bol.bol(SFX, _ar, K)
    for j, (a, b, r) in enumerate(bolumler()):
        ek = yan(a)
        sfx = BOLUK[j]
        if r:
            assert b - a - D[r] >= 0.08, (r, a, b)
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek}
            if WHO[r] == "guvercin":
                bb["label"] = "GÜVERCİN"
            elif WHO[r] == "kacan724":
                bb["label"] = "ELİF"
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if sfx:
            bb["sfx"] = sfx
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Market · hayalet ve güvercin", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.24, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 10, "title": "Bölüm 10 · Parça 1", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; ZIL {ZIL} TEKME {TEKME} ELS {ELS} EF {EF}")
