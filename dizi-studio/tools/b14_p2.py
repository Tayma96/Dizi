"""7/24 Bölüm 13 (dosyalar 724-14-*), Parça 2 (kullanıcı metni AYNEN: bolumler.md "Bölüm 13, Parça 2"; doğaçlama serbest; avukat adı Haydar).
Akış: ODA (ayna açısı) anne odaya girer, yaklaşır: "Topla şu odanı da, hazırlan. Avukat gelecek." -> Ece böbürlenir (saçını savurur, çene
yukarı): "Divalar ayak işi yapmaz, tatlım." (tatlım'da parmak sallar) -> anne ALTTAN ÜSTE ense tokadı (baş öne düşer, saç havalanır) ->
"Ben güzel diva döverim ama." -> Ece başını ovar: "Tamammm, tamamm." -> SALON: zil (J-cut), anne Ece'nin odasından çıkar, yürürken saçını
düzeltir, antreye -> ANTRE: kapıyı açar, sahanlıkta Berkay el sallar: "Merhabalaar!" -> anne: "Avukat Bey?" -> Berkay uzun replik; "ben
geldim"de kameraya döner, göz kırpar (kamera ona yaklaşır) -> anne "buyur" eder, Berkay içeri adım atar -> SALON masa: anne ve Berkay
oturur, klasör masada; Ece odasından hazırlanmış çıkar (küpesini takarak), Berkay ona bakıp başıyla selam verir -> Berkay belgeleri anneye
kaydırır -> BELGE yakın: vasiyetname + devir sözleşmesi, ataşta Sabri'nin vesikalığı; annenin elleri titremeye başlar -> anne yakın: gözleri
açılır, "Sabri?" ; Ece anneye döner (anlamaz).
"""
import json
import sys as _s
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-14-p2"
VF = 2 / 30
MS = json.load(open(f"{K}/public/voice/724-14-p2-ses/manifest.json"))
SEC = {"A1": "A_01", "E1": "A_02", "A2": "A_03", "E2": "A_04", "B1": "A_05", "A3": "A_06", "B2": "A_07", "A4": "A_08"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {r: {"A": "anne724", "E": "ece_sivil", "B": "oyuncu724"}[r[0]] for r in TAKE}
LABEL = {r: {"A": "ANNE", "E": "ECE", "B": "BERKAY"}[r[0]] for r in TAKE}


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"A1": 0.5, "E1": 3.75, "A2": 7.55, "E2": 10.0, "B1": 15.35, "A3": 17.25, "B2": 18.55, "A4": 32.45}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ss(r):
    return R3(L[r] + VF)


def ve(r):
    return R3(ss(r) + D[r])


def ws(r, w):
    return R3(ss(r) + [x["start"] for x in TAKE[r]["words"] if x["w"].lower().startswith(w)][0])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])


def konus(who):
    return [{"t": ss(r), "cues": TAKE[r]["mouth"]} for r in L if WHO[r] == who]


TOKAT = 7.1
C_SALON, C_ANTRE, C_MASA, C_BELGE, C_YAKIN = 12.3, 14.0, 26.6, 30.1, 31.9
ZIL = 12.22
KAPI0, KAPI1 = 14.8, 15.3
BEN = ws("B2", "ben g") if False else R3(ss("B2") + TAKE["B2"]["words"][-2]["start"])   # "ben geldim"
KIRP = R3(BEN + 0.22)
BUYUR = R3(ve("B2") + 0.15)
ECE_GIR = 27.0
KAY0, KAY1 = 29.1, 29.6
SON = R3(ve("A4") + 0.8)
SB = ["sacGuc", "sacSert", "sacSonum"]

# ================= ODA (ayna açısı; kamera = ayna) =================
ANNE_ODA = {"dirsekDisL": [[0, 0], [1.3, 0], [1.5, 1], [6.65, 1], [6.8, 0], [7.85, 0], [8.0, 1]], "dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0", "konus": konus("anne724"),
            "yer": [[0, 800, 1652, 1180], [1.3, 772, 1810, 1440]], "yuru": [[0, 1.3]], "duygu": [[0, "soguk"]],
            "bak": [[0, -0.14, 0.06, 0], [1.3, -0.18, 0.08, 0], [TOKAT + 0.3, -0.2, 0.1, 0]],
            "elL": [[0, -118, -472], [6.7, -118, -472], [6.85, -112, -430], [6.98, -126, -560], [TOKAT, -122, -700], [TOKAT + 0.12, -134, -860], [TOKAT + 0.45, -120, -700], [7.85, -118, -472]],
            "elPozL": [[0, "tut"], [6.8, "acik"], [7.85, "tut"]],
            "elR": [[0, 128, -436]],
            "elPozR": [[0, "acik"]],
            "tilt": [[0, 0], [1.4, -2], [1.85, -2], [2.05, 5], [2.45, -2], [6.6, -2], [6.9, 3], [TOKAT + 0.3, 0], [8.4, -4]],
            "egil": [[0, 0], [6.85, 0], [TOKAT, -4], [TOKAT + 0.3, 0]],
            "goz": [[0, 0], [8.9, 0], [8.98, 1], [9.1, 0]], "nefes": [[0, 0.8]]}

ECE_ODA = {"dirsekDisL": [[0, 0], [0.45, 0.7], [3.8, 0.7], [3.95, 0], [4.7, 0], [4.85, 0.75], [TOKAT, 0.75], [TOKAT + 0.1, 0]], "dirsekDisR": [[0, 0], [3.75, 0], [4.05, 0.75], [5.7, 0.75], [5.85, 0], [6.7, 0], [6.85, 0.75], [TOKAT, 0.75], [TOKAT + 0.1, 0]], "dogal": 1, "dogalAra": [[0, 6.95], [7.6, 99]], "id": "ece_badi_b13", "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]], "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.3, "konus": konus("ece_sivil"),
           "sacGuc": [[0, 1.4]], "sacSert": 50, "sacSonum": 5.5, "sacDalga": [[0, 0.2], [4.05, 0.2], [4.25, 1.0], [4.9, 0.3], [TOKAT, 0.3], [TOKAT + 0.05, 1.0], [TOKAT + 0.6, 0.2]],
           "yer": [[0, 540, 1840, 1500], [TOKAT, 540, 1840, 1500], [TOKAT + 0.05, 548, 1852, 1500], [TOKAT + 0.3, 542, 1842, 1500], [10.0, 540, 1840, 1500], [11.2, 536, 1846, 1500]],
           "duygu": [[0, "supheli"], [1.6, "yorgun"], [3.7, "alayci"], [TOKAT + 0.02, "sok"], [TOKAT + 0.35, "uzgun"]],
           "gozKis": [[0, 0, 0], [3.7, 0, 0], [3.85, 0.5, 0.5], [6.9, 0.5, 0.5], [TOKAT, 0, 0]],
           "goz": [[0, 0], [TOKAT, 0], [TOKAT + 0.03, 1], [TOKAT + 0.22, 1], [TOKAT + 0.3, 0]],
           "bak": [[0, 0.12, 0.05, 0], [1.5, 0.1, -0.25, 0], [2.3, 0.12, 0.05, 0], [3.8, 0.16, -0.14, 0], [6.9, 0.16, -0.14, 0], [TOKAT, 0.1, 0.0, 0],
                   [TOKAT + 0.05, 0.05, 0.34, 0], [TOKAT + 0.35, 0.08, 0.12, 0], [10.0, 0.0, 0.1, 0], [10.6, -0.22, -0.2, 0], [11.2, -0.18, 0.1, 0]],
           "tilt": [[0, 0], [3.8, -6], [6.9, -6], [TOKAT, -2], [TOKAT + 0.05, 9], [TOKAT + 0.4, 3], [10.0, 4], [11.0, -3]],
           "egil": [[0, 0], [TOKAT, 0], [TOKAT + 0.05, 4], [TOKAT + 0.35, 0.5]],
           "omuzDus": [[0, 0], [TOKAT, 0], [TOKAT + 0.06, -1.2], [TOKAT + 0.4, 0], [10.0, 0], [10.4, 0.9]],
           "elL": [[0, -96, -600], [0.45, -118, -472], [3.85, -118, -472], [4.1, -150, -800], [4.3, -175, -760], [4.7, -118, -472], [TOKAT + 0.1, -118, -472], [TOKAT + 0.35, -100, -745], [11.6, -100, -745], [11.9, -150, -440]],
           "elPozL": [[0, "tut"], [3.95, "acik"], [4.7, "tut"], [TOKAT + 0.2, "acik"]],
           "bacakRot": [[0, 2.5, -1.5], [3.7, 2.5, -1.5], [4.0, -2, 3], [TOKAT, -2, 3], [TOKAT + 0.25, 0.5, 0.5], [9.9, 0.5, 0.5], [10.3, 3, -2]],
           "elR": [[0, 55, -736], [0.45, 128, -436], [3.7, 128, -436], [4.0, 118, -472], [5.75, 118, -472],
                   [5.95, 120, -610], [6.05, 132, -612], [6.15, 116, -610], [6.25, 132, -612], [6.35, 118, -610], [6.7, 118, -472], [TOKAT + 0.1, 118, -472], [TOKAT + 0.3, 150, -440]],
           "elPozR": [[0, "sirt"], [0.4, "acik"], [3.9, "tut"], [5.85, "isaret"], [6.7, "tut"], [TOKAT + 0.2, "acik"]],
           "nefes": [[0, 1.2]], "ezil": [[0, 0], [TOKAT, 0], [TOKAT + 0.05, 0.06], [TOKAT + 0.25, 0]]}
# başını ovma: tokattan sonra sol el ense/baş yanında küçük daireler
for i in range(int((11.5 - (TOKAT + 0.4)) / 0.12)):
    t = TOKAT + 0.4 + i * 0.12
    ECE_ODA["elL"].insert(-2, [R3(t), round(-100 + 10 * math.cos(i * 1.6), 1), round(-745 + 9 * math.sin(i * 1.6), 1)])
ECE_ODA["elL"].sort(key=lambda r: r[0])

# ================= SALON =================
# Sahne B: anne Ece'nin odasından çıkar, zil üstüne hızlanır, yürürken saçını düzeltir, antreye geçer.
ANNE_SALON = {"dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0", "konus": konus("anne724"),
              "yer": [[C_SALON, 250, 1640, 1200], [13.95, 830, 1640, 1200], [14.0, 930, 1640, 1200], [C_MASA - 0.01, 930, 1640, 1200], [C_MASA, 330, 1985, 1180]],
              "yuru": [[C_SALON, 13.95]], "otur": [[C_MASA, 99]],
              "duygu": [[0, "yorgun"], [C_SALON + 0.3, "notr"], [C_MASA, "notr"], [C_BELGE - 0.4, "dusunceli"], [C_YAKIN + 0.25, "sok"]],
              "bak": [[0, 0.25, 0, 0], [C_SALON + 0.25, 0.3, 0, 0], [C_MASA, 0.2, 0.02, 0], [ECE_GIR + 0.6, -0.15, -0.05, 0], [KAY0, 0.15, 0.1, 0],
                      [KAY1 + 0.2, 0.05, 0.25, 0], [C_YAKIN, 0.02, 0.24, 0], [C_YAKIN + 0.3, 0.0, 0.0, 0]],
              "elL": [[0, -118, -472], [C_MASA, -128, -404], [KAY1, -128, -404], [KAY1 + 0.25, -80, -470]],
              "elR": [[0, 118, -472], [13.0, 118, -472], [13.25, 100, -800], [13.4, 120, -790], [13.6, 118, -472], [C_MASA, 128, -404], [KAY1 - 0.15, 128, -404], [KAY1 + 0.05, 70, -410], [KAY1 + 0.25, 80, -470]],
              "elPozL": [[0, "acik"], [KAY1 + 0.2, "tut"]], "elPozR": [[0, "acik"], [KAY1 + 0.2, "tut"]],
              "gozSok": [[0, 0], [C_YAKIN + 0.2, 0], [C_YAKIN + 0.4, 1]], "tilt": [[0, 0], [C_YAKIN + 0.2, 0], [C_YAKIN + 0.5, -3]],
              "nefes": [[0, 0.8], [C_YAKIN + 0.3, 0.1]]}
BERKAY_SALON = {"dogal": 1, "id": "oyuncu724", "gor": C_MASA - 0.01, "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "konus": konus("oyuncu724"),
                "yer": [[0, 760, 1985, 1180]], "otur": [[0, 99]], "duygu": [[0, "mutlu"], [KAY0 - 0.3, "kararli"]],
                "bak": [[0, -0.2, 0.05, 0], [ECE_GIR + 0.5, -0.25, -0.06, 0], [27.9, -0.12, -0.12, 0], [28.0, -0.2, 0.18, 0], [28.2, -0.2, 0.18, 0], [28.32, -0.08, -0.14, 0],
                        [28.9, -0.08, -0.14, 0], [29.0, -0.2, 0.18, 0], [KAY1 + 0.3, -0.22, 0.05, 0]],
                "tilt": [[0, 0], [ECE_GIR + 1.7, 0], [ECE_GIR + 1.85, 5], [ECE_GIR + 2.1, 0]],
                "elL": [[0, -126, -404], [KAY0 - 0.25, -110, -410], [KAY0, -160, -410], [KAY1, -236, -414], [KAY1 + 0.35, -126, -404]],
                "elR": [[0, 126, -404], [KAY0 - 0.25, 60, -410], [KAY1 + 0.35, 126, -404]],
                "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "nefes": [[0, 0.8]]}
ECE_SALON = {"dirsekDisR": [[0, 0], [28.4, 0], [28.7, 1]], "dogal": 1, "id": "ece_crop_etek", "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]], "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.3, "sacGuc": [[0, 1.2]],
             "yer": [[0, 150, 1600, 1130], [ECE_GIR, 150, 1600, 1130], [28.4, 700, 1625, 1190]], "yuru": [[ECE_GIR, 28.4]],
             "duygu": [[0, "notr"], [28.35, "supheli"], [C_YAKIN, "supheli"], [33.9, "saskin"]],
             "bak": [[0, 0.2, 0, 0], [28.3, 0.22, 0.04, 0], [KAY0, -0.12, 0.2, 0], [C_YAKIN, -0.1, 0.2, 0], [33.85, -0.3, 0.05, 0]],
             "elL": [[0, -100, -800], [28.0, -100, -800], [28.35, -132, -500]], "elPozL": [[0, "tutam"], [28.2, "acik"]],
             "elR": [[0, 132, -500], [28.2, 132, -500], [28.5, 118, -472]], "elPozR": [[0, "acik"], [28.4, "tut"]],
             "bacakRot": [[0, 0, 0], [28.2, 0, 0], [28.55, -2.5, 3.5], [31.0, -2.5, 3.5], [31.5, 2.5, -2], [33.9, 2.5, -2], [34.3, -2, 3]],
             "tilt": [[0, 0], [28.3, 0], [28.6, 4], [30.5, 2], [31.5, -3], [33.9, 3]], "nefes": [[0, 1.0]]}

# ================= ANTRE =================
ANNE_ANTRE = {"dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0", "konus": konus("anne724"),
              "yer": [[C_ANTRE, 1010, 1770, 1200], [14.6, 800, 1770, 1200], [KAPI1, 800, 1770, 1200], [15.6, 830, 1775, 1200], [BUYUR, 830, 1775, 1200], [BUYUR + 0.5, 900, 1780, 1210]],
              "yuru": [[C_ANTRE, 14.6], [BUYUR, BUYUR + 0.5]],
              "duygu": [[0, "notr"], [ss("A3") - 0.2, "saskin"], [ve("A3") + 0.2, "notr"], [18.8, "supheli"], [21.45, "uzgun"], [KIRP + 0.45, "saskin"], [BUYUR - 0.1, "notr"]],
              "gozSok": [[0, 0], [ss("A3") - 0.1, 0.5], [ve("A3") + 0.3, 0]],
              "bak": [[0, -0.3, 0.02, 0], [KAPI1, -0.25, 0, 0], [19.74, -0.25, 0.0, 0], [19.86, -0.25, 0.4, 0], [20.5, -0.25, 0.25, 0], [21.0, -0.25, -0.04, 0],
                      [KIRP + 0.4, -0.25, 0.0, 0], [KIRP + 0.46, 0.3, 0.0, 0], [KIRP + 0.62, 0.3, 0.0, 0.32], [KIRP + 1.0, 0.3, 0.0, 0.32], [KIRP + 1.06, -0.25, 0.0, 0.32], [KIRP + 1.25, -0.25, 0.0, 0]],
              "goz": [[0, 0], [KIRP + 1.3, 0], [KIRP + 1.34, 1], [KIRP + 1.46, 0]],
              "tilt": [[0, 0], [18.8, 0], [19.1, -3], [21.45, -3], [21.8, 4], [KIRP + 0.4, 4], [KIRP + 0.6, 0]],
              "elL": [[0, -118, -472], [14.55, -118, -472], [14.75, -72, -600], [KAPI1 - 0.1, -110, -600], [15.6, -118, -472], [21.5, -118, -472], [21.85, -45, -640], [23.6, -40, -636], [23.95, -118, -472], [BUYUR, -118, -472], [BUYUR + 0.3, -190, -560], [BUYUR + 0.9, -170, -540]],
              "elPozL": [[0, "acik"], [14.7, "tut"], [15.5, "acik"], [21.7, "tut"], [23.9, "acik"]], "elR": [[0, 130, -440]], "elPozR": [[0, "acik"]], "nefes": [[0, 0.8]]}
BERKAY_ANTRE = {"dogal": 1, "id": "oyuncu724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "konus": konus("oyuncu724"),
                "yer": [[0, 560, 1612, 1080], [BUYUR + 0.3, 560, 1612, 1080], [BUYUR + 0.9, 600, 1700, 1180]], "yuru": [[BUYUR + 0.3, BUYUR + 0.9]],
                "duygu": [[0, "mutlu"], [ss("B2"), "kararli"], [BEN - 0.3, "mutlu"]],
                "bak": [[0, 0.25, 0.02, 0], [BEN - 0.25, 0.25, 0.02, 0], [BEN, 0.0, 0.0, 0], [KIRP + 0.5, 0.0, 0.0, 0], [KIRP + 0.8, 0.25, 0.02, 0]],
                "tilt": [[0, 0], [BEN - 0.1, 0], [BEN + 0.1, -5], [KIRP + 0.6, -2]],
                "gozKis": [[0, 0, 0], [KIRP, 0, 0], [KIRP + 0.06, 0, 1.85], [KIRP + 0.36, 0, 1.85], [KIRP + 0.44, 0, 0]],
                "elR": [[0, 118, -472], [ss("B1") - 0.2, 118, -472], [ss("B1"), 140, -800], [ss("B1") + 0.25, 165, -800], [ss("B1") + 0.5, 140, -800], [ss("B1") + 0.75, 165, -800], [ve("B1"), 118, -472],
                        [ss("B2") + 1.0, 118, -472], [ss("B2") + 1.3, 95, -545], [ss("B2") + 2.6, 102, -550], [ss("B2") + 3.0, 118, -472],
                        [ss("B2") + 4.2, 118, -472], [ss("B2") + 4.5, 95, -590], [ss("B2") + 5.3, 85, -600], [ss("B2") + 5.6, 118, -472]],
                "elPozR": [[0, "tut"], [ss("B1") - 0.1, "acik"], [ve("B1"), "tut"], [ss("B2") + 1.2, "acik"], [ss("B2") + 3.0, "tut"], [ss("B2") + 4.4, "acik"], [ss("B2") + 5.6, "tut"]],
                "elL": [[0, -128, -436]], "elPozL": [[0, "acik"]], "nefes": [[0, 0.8]]}

SABRI = {"id": "sabri", "kirpmaz": [[-99, 999]], "yer": [[0, 705, 1300, 640]], "duygu": [[0, "notr"]], "bak": [[0, 0, 0, 0]], "nefes": [[0, 0]]}

CAM = {
    "dans": [[0, 600, 1060, 1.2], [1.3, 640, 1040, 1.22], [TOKAT - 0.05, 640, 1040, 1.22], [TOKAT + 0.3, 630, 1030, 1.28], [C_SALON, 640, 1040, 1.26]],
    "salon13": [[C_SALON, 380, 1110, 1.2], [13.95, 760, 1110, 1.2], [C_MASA, 560, 1120, 1.12], [KAY0, 560, 1120, 1.14], [C_BELGE, 520, 1130, 1.18],
                [C_YAKIN, 290, 1370, 2.08], [SON, 286, 1362, 2.18]],
    "antre13": [[C_ANTRE, 640, 1130, 1.12], [KAPI1, 620, 1110, 1.15], [ss("B2"), 620, 1110, 1.15], [BEN - 0.9, 620, 1050, 1.3], [BEN, 650, 990, 1.55], [BUYUR, 650, 990, 1.55], [BUYUR + 0.4, 640, 1110, 1.2]],
    "belge13": [[C_BELGE, 540, 960, 1.0], [C_YAKIN, 600, 900, 1.12]],
}
KURGU = [[0, "dans"], [C_SALON, "salon13"], [C_ANTRE, "antre13"], [C_MASA, "salon13"], [C_BELGE, "belge13"], [C_YAKIN, "salon13"]]
ORTAK = {"kurgu": KURGU, "cam": CAM, "titre": {"dans": 0.6, "salon13": 0.8, "antre13": 0.8, "belge13": 0.5},
         "kar": {"dans": {"ece": ECE_ODA, "anne": ANNE_ODA}, "salon13": {"ece": ECE_SALON, "anne": ANNE_SALON, "berkay": BERKAY_SALON},
                 "antre13": {"anne": ANNE_ANTRE, "berkay": BERKAY_ANTRE}, "belge13": {"sabri": SABRI}},
         "kapi": [[0, 1], [C_ANTRE, 0], [KAPI0, 0], [KAPI1, 0.85]], "anneOda": 0.55, "vur": [TOKAT],
         "salonKapi": [[0, 1]], "sandalye": [330, 760], "eceSalon": ECE_GIR - 0.05, "berkayIceri": BUYUR + 0.3,
         "klasorVar": C_MASA, "belgeVar": KAY0 - 0.05, "belgeAl": KAY1 + 0.3, "belgeYer": [[0, 760, 1566, -6], [KAY0, 760, 1566, -6], [KAY1, 420, 1572, 3]],
         "titrek": [[0, 0], [30.9, 0], [31.6, 1]], "gren": [[0, 0.04]],
         "kagitEl": [[0, 330, 1985 - 585, -4]]}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


# ses (senarist notu): tek ense tokadı (EL), terlik/ayakkabı adımları (EL), apartman zili (EL), boğaz temizleme, korku vuruşu yok:
# "Sabri?" öncesi gerilim sessizlikten (salon ortamı çekilir) ve titreyen kâğıdın hışırtısından gelir
SFX = [E(0.0, "b13_terlik", 0.26, sure=1.3), E(TOKAT, "b13_tokat", 0.8),
       E(ZIL, "b13_zil", 0.55), E(12.35, "b13_terlik", 0.28, sure=1.6), E(C_ANTRE, "b13_terlik", 0.26, sure=0.6),
       E(C_SALON, "ortam/b7_salon_aksam", 0.12, sure=SON - C_SALON, zarf=[[0, 1], [C_YAKIN - C_SALON - 0.4, 1], [C_YAKIN - C_SALON + 0.3, 0.25]]),
       E(14.75, "b10p2_mandal_tik", 0.45), E(KAPI0, "b13_kapi_gicirti", 0.2), E(BUYUR + 0.3, "b13_ayakkabi", 0.3),
       E(C_MASA + 0.05, "b12e_sandalye", 0.25), E(ECE_GIR, "b13_kapi_gicirti", 0.12), E(ECE_GIR + 0.1, "b13_terlik", 0.18, sure=1.0),
       E(28.65, "b13_bogaz", 0.4), E(KAY0, "b9_kagit_kay", 0.55), E(KAY1 + 0.25, "el_kagit", 0.45), E(31.0, "b13_kagit_titrek", 0.4, sure=0.8),
       E(C_YAKIN + 0.9, "b13_kagit_titrek", 0.3, sure=0.8)]


def ins(t0, dur):
    return {"type": "insert", "dur": dur, "kind": "b13_wc", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


_s.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: r for r, v in L.items()}
    sin = H.vurus_sinirlari([(L[r], R3(ss(r) + D[r])) for r in L], [k[0] for k in KURGU], SON)
    bl = [(a, b) for a, b in zip(sin[:-1], sin[1:]) if b - a > 0.001]
    BOLUK = sfx_bol.bol(SFX, bl, K)
    beats, man = [], {}
    for j, (a, b) in enumerate(bl):
        ek = ins(a, R3(b - a))
        ek.pop("type"); ek.pop("dur")
        r = rl.get(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r], "sozBekle": True, "cumleBol": True}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Berkay", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Parça 2", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; replikler " + ", ".join(f"{r} {ss(r)}-{ve(r)}" for r in sira) + f"; ben geldim {BEN}, kırp {KIRP}, buyur {BUYUR}")
