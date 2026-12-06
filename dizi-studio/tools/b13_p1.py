"""7/24 Bölüm 12 (final; dosyalar 724-13-*), Parça 1 · v2 (senarist v2 notu: docs/diziler/724/b12-p1-v2-senarist.md).
Kullanıcının metni AYNEN; adam hiç konuşmaz, yüzü görünmez; anime efekti yok; dışkı yalnız 2 küçük damla.
Akış: acil (B11 son karesi + damga) -> koridor MS "Siz dediniz ha..." -> INSERT 312 kapısı (kırmızı çağrı lambası) "Yardım edin..."
-> koridor 3/4: kibar ret "Yok yok, ben almıyım, sağ ol." -> WC WS (lavabolar, LÜTFEN ELLERİNİZİ YIKAYINIZ, damlayan musluk; teker eşiğe takılır,
iki elle kaldırır, kapı kapanır, kilit DOLU) -> kabin MS (oturur, ohh, 3 kademe ıkınma, osuruk, donma, "Hı-hı.") -> MCU "Kapı." -> gerçek gıcırtı
-> TABAN POV (ışık üçgeni, sürünen adımlar, lavabolara) -> MCU rahatlama -> TABAN POV kunduralar çok yakın -> MCU nefes tutma -> MS "Ee ebenin ağı..."
-> TABAN POV kemer/pantolon -> MCU "Yok... yapmaz..." + ses dizisi (yüz kademeli) -> TABAN POV 2 damla, terlikler kalkar -> MS dizler göğüste "Iğğğğhhh!"
-> MCU öğürme -> TABAN POV pantolon çekilir, koşar -> MCU musluk beklenir, kapı çarpar -> MS "Pislik be! Pislik! Pislik!" -> MCU "Elini de yıkamadı!"
-> kameraya sessiz bakış (A kapanışı).
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-13-p1"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-13-p1-ses/manifest.json"))
MS11 = json.load(open(f"{K}/public/voice/724-12-p4-ses/manifest.json"))
SEC = {"E1": "A_01", "E2": "A_04", "HH": "A_05", "KP": "A_06", "EE": "A_07", "YP": "A_09", "IG": "A_10", "OG": "A_11"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
TAKE["Y2"] = dict(MS11["A_10"])          # B11'in zayıf "Yardım edin..." (kredi yok)
# "Pislik be! Pislik! Pislik!" | "Elini de yıkamadı!": aynı kayıt (A_14) 2,78 sn'deki doğal boşlukta ikiye bölündü (kredi yok)
_P = MS["A_14"]
BOL = 2.8
TAKE["P1"] = {**_P, "file": "voice/724-13-p1-ses/A_14a.mp3", "text": "Pislik be! Pislik! Pislik!", "duration": 2.821,
              "words": [w for w in _P["words"] if w["start"] < BOL], "mouth": [c for c in _P["mouth"] if c["t"] < BOL] + [{"t": 2.7, "v": "X"}]}
TAKE["P2"] = {**_P, "file": "voice/724-13-p1-ses/A_14b.mp3", "text": "Elini de yıkamadı!", "duration": 1.149,
              "words": [{**w, "start": round(w["start"] - BOL, 3), "end": round(w["end"] - BOL, 3)} for w in _P["words"] if w["start"] >= BOL],
              "mouth": [{**c, "t": round(max(0.0, c["t"] - BOL), 3)} for c in _P["mouth"] if c["t"] >= BOL - 0.05]}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {r: "ece_sivil" for r in TAKE}
WHO["Y2"] = "yasli724"
LABEL = {r: "ECE" for r in TAKE}
LABEL["Y2"] = "312"
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


MS2 = json.load(open(f"{K}/public/voice/724-13-p1-ses2/manifest.json"))
for r, k in {"N1": "A_02", "N3": "A_03", "N4": "A_05"}.items():      # kullanıcı: "gerçekte biri olsa söver bağırır" (doğaçlama küfür/bağırış)
    TAKE[r] = dict(MS2[k]); D[r] = float(TAKE[r]["duration"]); WHO[r] = "ece_sivil"; LABEL[r] = "ECE"
BAS = {"E1": 2.35, "Y2": 6.6, "E2": 8.5, "HH": 17.6, "KP": 19.65, "EE": 29.1, "YP": 35.75, "N1": 38.75, "N3": 41.15, "IG": 44.35, "N4": 46.9, "P1": 51.85, "P2": 55.15}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])

# ---------------------------------------------------------------- kurgu (sn)
T_KOR, T_312, T_KOR2, T_WC, T_KAB = 2.3, 6.5, 7.65, 10.95, 14.75
T_KY1 = 19.55                     # MCU "Kapı." + gıcırtı
T_A1 = 22.35                      # TABAN POV: ışık üçgeni, adımlar
T_KY2 = 25.2                      # MCU rahatlama
T_A2 = 25.95                      # TABAN POV: kunduralar yakın
T_KY3 = 28.05                     # MCU nefes tutma (yavaş yakınlaşma)
T_KM2 = 29.0                      # MS "Ee ebenin ağı"
T_A3 = 33.2                       # TABAN POV: kemer
T_KY4 = 35.65                     # MCU "Yok... yapmaz..." + ses dizisi
T_AX, T_KYX = 40.6, 41.7         # sıçma: kapı altı (patlamalar) / MCU küfür
T_A4 = 43.3                      # TABAN POV: damlalar, terlikler
T_KM3 = 44.3                     # MS dizler göğüste "Iğğğğhhh!"
T_KY5 = 46.75                      # MCU öğürme
T_A5 = 49.15                       # TABAN POV: kaçış
T_KY6 = 50.8                     # MCU musluk beklenir, kapı çarpar
T_KM4 = 51.75                     # MS "Pislik"
T_KY7 = 55.0                      # MCU "Elini de yıkamadı!" + kameraya bakış
SON = 57.45
KUR = [[0, "acil"], [T_KOR, "koridorOn"], [T_312, "k312"], [T_KOR2, "koridorOn"], [T_WC, "wc"], [T_KAB, "kabin"], [T_KY1, "kabinY"], [T_A1, "alt"],
       [T_KY2, "kabinY"], [T_A2, "alt"], [T_KY3, "kabinY"], [T_KM2, "kabin"], [T_A3, "alt"], [T_KY4, "kabinY"], [T_AX, "alt"], [T_KYX, "kabinY"], [T_A4, "alt"], [T_KM3, "kabin"],
       [T_KY5, "kabinY"], [T_A5, "alt"], [T_KY6, "kabinY"], [T_KM4, "kabin"], [T_KY7, "kabinY"]]


def konus(rs):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in rs if WHO[r] == "ece_sivil"]


# ================= 0: B11 P4'ün son FPS karesi (b12_acil): donmuş renk geri gelir, el koldan "sıcak sobaya değmiş gibi" çekilir
import b12_p4  # noqa: E402

AC = json.loads(json.dumps(b12_p4.ORTAK))
AC.pop("kart", None)
B = 39.2
KX_E, KY_E = R3(b12_p4.KX_EK - 70), R3(b12_p4.KY_EK + 60)
AC.update({"kurgu": [[0, "koridor"]], "dondur": 999, "t0": B,
           "solgun4": [[0, 1], [B + 0.05, 1], [B + 0.45, 0]],
           "kolaUzan": [[0, 1, KX_E, KY_E], [B + 0.85, 1, KX_E, KY_E], [B + 0.98, 1, KX_E - 60, KY_E + 120], [B + 1.2, 0, 300, 2100]],
           "kz": [[0, 17.52], [B + 0.9, 17.52], [B + 1.3, 17.36]], "yaw": [[0, -62], [B + 1.3, -62], [B + 2.2, -40]],
           "kx": [[0, 0.45]], "karart": [[0, 0]], "gren": [[0, 0.07]]})

# ================= KORİDOR: Ece kameraya ("Siz dediniz ha"), sonra 3/4 sola (312'ye): kibar ret
ECE_K = {"id": "ece_hasta724", "sivBitti": [[0, 2]], "terlik": "#a8cfe6", "yay": 1, "dogalKol": True, "onKol": True, "boy": 1.0, "konus": konus(["E1", "E2"]),
         "yerW": [[T_KOR, 0.02, 17.6], [10.15, 0.02, 17.6], [10.6, 0.1, 17.68], [10.9, 0.45, 18.0]], "yuru": [[10.2, 11.0]],
         "direk": [[0, -300, 0, 0, 0], [10.1, -300, 0, 0, 0], [10.35, -300, 0, 0, 0.6], [10.9, -300, 0, 0, 0.2]], "direkEl": "L",
         "duygu": [[T_KOR, "korkmus"], [2.6, "supheli"], [5.0, "supheli"], [7.7, "supheli"], [8.4, "kararli"], [10.35, "soguk"]],
         "bak": [[T_KOR, -0.85, 0.05, -0.6], [2.45, -0.85, 0.05, -0.6], [2.7, 0.0, 0.02, 0.0], [7.65, 0.0, 0.02, 0.0], [7.95, -0.85, 0.0, -0.62],
                 [9.7, -0.8, 0.02, -0.58], [10.1, -0.7, 0.0, -0.5], [10.45, 0.8, 0.05, 0.5]],
         "tilt": [[T_KOR, -4], [2.65, 4], [4.2, -3], [6.4, 0], [7.95, -2], [8.45, -7], [9.3, -5], [9.9, -8], [10.4, 0]],
         "elGoreli": True,
         "elR": [[T_KOR, 120, -300], [2.75, 120, -300], [3.1, 150, -800], [3.3, 175, -805], [3.5, 140, -808], [3.7, 175, -805], [3.9, 140, -808],
                 [4.35, 160, -800], [5.7, 160, -800], [6.25, 120, -300], [8.45, 120, -300], [8.8, -20, -600], [9.05, -50, -610], [9.3, -20, -600],
                 [9.55, -45, -608], [9.85, -30, -602], [10.25, 120, -300]],
         "elPozR": [[0, "acik"], [2.95, "isaret"], [6.0, "acik"]],
         "nefes": [[T_KOR, 2.0], [3.0, 1.2], [7.65, 0.6], [8.3, 1.2], [10.3, 1.8]],
         "gozSok": [[0, 0], [7.75, 0], [7.9, 0.25], [8.3, 0.05], [8.5, 0]],
         "mk": [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]}
KOR = {"kz": [[0, 16.2]], "yaw": [[0, 0]], "kx": [[0, 0.0]], "govdeYok": 1, "cagriLamba": [[0, 1]], "hemsireVar": [[0, 0]], "dondur": 999}
KOR_CAM = [[T_KOR, 540, 1180, 1.45], [T_312, 535, 1170, 1.52], [T_KOR2, 470, 1150, 1.6], [10.15, 478, 1150, 1.63], [10.9, 640, 1190, 1.45]]
# 312 insert: koridorun sol duvarı, 312'nin aralık kapısı + yanıp sönen kırmızı çağrı lambası; yavaş itme
K312 = {"kz": [[T_312, 16.75], [T_KOR2, 16.95]], "yaw": [[0, -58]], "kx": [[0, 0.35]], "govdeYok": 1, "cagriLamba": [[0, 1]], "hemsireVar": [[0, 0]], "dondur": 999}

# ================= WC WS: lavabolar + tabela (soldan), kamera Ece'yle sağa kayar; teker eşiğe takılır, iki elle kaldırır; kapı kapanır, DOLU
ECE_W = {"id": "ece_hasta724", "sivBitti": [[0, 2]], "terlik": "#a8cfe6", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True,
         "yer": [[T_WC, -430, 1800, 1050], [12.45, 520, 1790, 1040], [13.4, 520, 1790, 1040], [14.05, 820, 1700, 960]], "yuru": [[T_WC, 12.45], [13.4, 14.05]],
         "direk": [[T_WC, 220, 0, 0, 0], [12.45, 220, 0, 0, 0.4], [12.72, 262, 0, 0, 0], [12.78, 262, 0, -8, 1], [12.9, 255, 0, -2, 0.7],
                   [13.12, 170, 0, 0, 0.4], [13.32, 175, 120, 0, 0.6], [13.7, 205, 125, 0, 0.3], [13.95, 215, 0, 0, 0.5], [14.4, 215, 0, 0, 0]], "direkEl": "R",
         "elL": [[T_WC, -150, -440], [13.08, -150, -440], [13.3, 110, -470], [13.72, 120, -480], [13.95, -150, -440]],
         "elPozL": [[0, "acik"], [13.22, "tut"], [13.9, "acik"]],
         "duygu": [[T_WC, "soguk"], [12.78, "ofkeli"], [13.4, "soguk"]],
         "bak": [[T_WC, 0.5, 0.05, 0.35], [12.4, 0.75, 0.0, 0.55], [12.8, 0.6, 0.35, 0.45], [13.1, 0.4, 0.4, 0.3], [13.45, 0.6, 0.0, 0.4]],
         "tilt": [[T_WC, 0], [12.78, 6], [13.2, 2], [13.6, 0]], "nefes": [[0, 1.2], [12.8, 2.4], [13.6, 1.4]]}
WC_CAM = [[T_WC, -120, 1090, 1.0], [11.75, -110, 1090, 1.0], [12.75, 560, 1070, 1.02], [14.0, 640, 1060, 1.06], [T_KAB, 650, 1050, 1.08]]

# ================= KABİN: tek oyuncu, tek zaman çizgisi; MS (kabin) ve MCU (kabinY) aynı oyunu farklı ölçekte görür
HUP = 0.25                         # dizler göğüse: T_A4 içinde (terlikler kalkarken)
ece_c = {"id": "ece_hasta724", "sivBitti": [[0, 2]], "terlik": "#a8cfe6", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "otur": [[0, 999]], "bacakYok": [[0, 999]],
         "yer": [[0, 540, 1950, 1350], [T_KAB, 540, 1950, 1350], [14.98, 540, 2000, 1350],
                 # ilk patlama: irkilir; "Defol git": öne doğru kalkar gibi
                 [38.2, 540, 2000, 1350], [38.3, 540, 1980, 1350], [38.6, 540, 2000, 1350],
                 [46.8, 540, 2000, 1350], [47.0, 540, 1984, 1356], [48.4, 540, 1990, 1354], [48.9, 540, 2000, 1350],
                 # kapı çarpınca irkilme
                 [51.4, 540, 2000, 1350], [51.48, 540, 1984, 1350], [51.7, 540, 2000, 1350]],
         "konus": konus(["HH", "KP", "EE", "YP", "N1", "N3", "IG", "N4", "P1", "P2"]),
         "direk": [[0, -390, 0, 0, 0], [15.4, -390, 0, 0, 0.2], [15.9, -390, 0, 0, 0.9], [16.85, -390, 0, 0, 0.9], [17.0, -390, 0, 0, 0.1],
                   [41.3, -390, 0, 0, 0.1], [41.55, -390, 0, 0, 1.0], [42.3, -390, 0, 0, 0.3], [51.38, -390, 0, 0, 0.1], [51.5, -390, 0, 0, 1.0], [52.6, -390, 0, 0, 0.2]],
         "direkEl": "L", "direkBirak": 0,
         "duygu": [[0, "soguk"], [15.0, "soguk"], [15.4, "aci"], [16.9, "sok"], [17.6, "uzgun"], [19.6, "kararli"], [21.25, "sok"], [21.6, "korkmus"],
                   [25.25, "soguk"], [28.05, "korkmus"], [29.05, "ofkeli"], [32.6, "supheli"], [35.7, "korkmus"], [38.25, "sok"], [38.7, "ofkeli"],
                   [40.95, "igrenmis"], [41.1, "ofkeli"], [43.4, "dehset"], [44.3, "igrenmis"], [46.75, "ofkeli"], [49.2, "igrenmis"], [50.8, "supheli"],
                   [51.4, "sok"], [51.75, "ofkeli"], [54.1, "igrenmis"], [54.7, "sok"], [55.15, "ofkeli"], [56.4, "supheli"]],
         "goz": [[0, 0], [15.0, 0], [15.15, 0.85], [15.35, 0.85], [15.45, 0]],
         "gozKis": [[0, 0, 0], [15.45, 0, 0], [15.55, 0.5, 0.5], [16.0, 0.85, 0.85], [16.85, 0.85, 0.85], [16.95, 0, 0], [43.6, 0, 0], [43.75, 0.5, 0.5], [45.9, 0.4, 0.4],
                    [46.1, 0, 0], [46.55, 0, 0], [46.7, 0.75, 0.75], [48.7, 0.7, 0.7], [50.5, 0.9, 0.9], [50.8, 0.95, 0.1], [51.38, 0.95, 0.1], [51.45, 0, 0]],
         "gozSok": [[0, 0], [16.9, 0], [17.0, 0.3], [17.5, 0.15], [17.7, 0], [21.25, 0], [21.6, 0.15], [22.2, 0.45], [25.2, 0.1], [25.9, 0], [28.05, 0.2], [28.9, 0.35],
                    [29.05, 0], [38.2, 0], [38.3, 0.6], [38.7, 0.15], [39.0, 0], [43.35, 0], [43.45, 0.5], [43.9, 0.1], [44.2, 0], [51.4, 0], [51.45, 0.5], [51.75, 0.1], [52.0, 0], [54.7, 0], [54.85, 0.3], [55.2, 0.1], [55.5, 0]],
         "kirpmaz": [[16.9, 17.6], [21.15, 21.7], [27.9, 29.0], [38.1, 38.7], [56.45, 57.2]],
         "bak": [[0, 0, 0.3, 0], [15.0, 0, 0.3, 0], [15.4, 0, 0.25, 0], [16.9, 0, 0.25, 0], [17.0, 0, 0.25, 0], [17.55, 0.05, 0.02, 0.03], [17.8, -0.3, 0.3, -0.2],
                 [19.25, -0.25, 0.2, -0.15], [19.6, 0.05, 0.02, 0.05], [20.9, 0.0, 0.02, 0.0], [21.3, 0.0, 0.0, 0.0], [25.2, 0.0, 0.15, 0.0], [25.9, 0.1, 0.35, 0.05],
                 [28.05, 0.0, 0.45, 0.0], [29.0, 0.0, 0.45, 0.0], [29.2, 0.1, -0.6, 0.05], [29.55, 0.0, 0.05, 0.0], [32.6, 0.0, 0.0, 0.0], [35.7, 0.0, 0.1, 0.0],
                 [36.0, 0.35, 0.1, 0.25], [36.4, -0.35, 0.1, -0.25], [36.8, 0.3, 0.1, 0.2], [37.2, -0.3, 0.1, -0.2], [37.6, 0.0, 0.1, 0.0], [40.9, 0.0, 0.05, 0.0],
                 [41.4, 0.0, 0.02, 0.0], [42.3, 0.0, 0.05, 0.0], [43.55, 0.0, 0.2, 0.0], [46.4, 0.0, 0.25, 0.0], [50.5, 0.0, 0.2, 0.0], [50.8, 0.55, 0.1, 0.4],
                 [51.38, 0.55, 0.1, 0.4], [51.5, 0.1, 0.05, 0.05], [51.75, 0.0, 0.05, 0.0], [54.6, 0.0, 0.05, 0.0], [54.9, 0.7, 0.05, 0.5], [55.9, 0.65, 0.05, 0.45],
                 [56.5, 0.0, 0.0, 0.0]],
         "tilt": [[0, 0], [15.0, 0], [15.3, -4], [15.5, 0], [15.9, -2], [16.3, 2], [16.6, -2], [16.85, 0], [17.6, 0], [17.9, -4], [19.2, 2], [19.65, 0],
                  [20.0, 5], [20.3, 1], [21.3, 1], [25.2, 0], [25.5, -4], [28.0, 0], [29.0, 0], [29.3, -5], [30.4, 4], [31.5, -4], [32.6, 6], [33.2, 4],
                  [35.7, 0], [38.2, 0], [38.3, -6], [38.75, 2], [39.2, -4], [39.7, 4], [40.3, -3], [41.2, 3], [41.8, -5], [42.4, 4], [43.0, -3], [43.6, 3], [45.0, -2], [46.75, 0], [47.0, -5], [47.5, 5], [48.0, -5], [48.5, 3], [48.9, 0], [50.5, 0], [50.8, 7],
                  [51.38, 7], [51.5, 0], [51.9, -4], [52.95, 4], [53.75, -3], [54.6, 0], [55.2, -3], [56.4, 0]],
         "omuzDus": [[0, 0], [15.0, 0], [15.3, 1.0], [15.5, 0.6], [16.0, -0.6], [16.85, -0.6], [17.0, 0], [25.2, 0], [25.6, 1.0], [25.95, 0.5],
                     [28.05, -0.5], [29.0, 0], [43.55, -1.5], [45.9, -1.2], [46.2, 0], [46.5, -0.6], [48.8, 0], [54.0, 0.8], [54.5, 0.3], [55.0, 0]],
         "nefes": [[0, 1.0], [15.0, 1.4], [15.4, 0.1], [16.85, 0.1], [17.0, 0.4], [17.5, 1.2], [21.25, 0.2], [22.3, 1.6], [25.2, 2.0], [25.95, 1.2], [28.05, 0.05],
                   [29.0, 0.05], [29.1, 2.4], [29.4, 1.4], [33.2, 1.0], [38.1, 0.4], [42.5, 0.6], [43.55, 2.2], [46.5, 2.6], [48.8, 1.6], [51.75, 2.4], [54.6, 1.2], [56.5, 0.6]],
         "yutkun": [[0, 0], [28.55, 0], [28.65, 1], [28.8, 0], [48.2, 0], [48.32, 1], [48.5, 0]],
         "solgun": [[0, 0], [41.3, 0], [42.4, 0.55], [43.55, 0.35], [46.4, 0.5], [49.0, 0.4], [51.75, 0.15], [54.0, 0.35], [55.0, 0.15]],
         "parilti": [[0, 0, 0], [46.9, 0, 0], [47.6, 0.9, 0.9], [57.5, 0.7, 0.7]],
         "mk": [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [15.4, 0, 0, 0, 0, 0, 0, 0, 0, 0], [16.4, 0, 0, 0, 0, 0, 1.0, 0, 0, 0], [16.9, 0, 0, 0, 0, 0, 1.0, 0, 0, 0],
                [17.6, 0, 0, 0, 0, 0, 0.8, 0, 0, 0], [19.4, 0, 0, 0, 0, 0, 0.5, 0, 0, 0], [21.3, 0, 0, 0, 0, 0, 0.3, 0, 0, 0], [22.3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [29.0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [29.6, 0, 0, 0, 0, 0, 0.45, 0, 0, 0], [32.6, 0, 0, 0, 0, 0, 0.3, 0, 0, 0], [33.2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [51.75, 0, 0, 0, 0, 0, 0, 0, 0, 0], [52.3, 0, 0, 0, 0, 0, 0.55, 0, 0, 0], [54.0, 0, 0, 0, 0, 0, 0.2, 0, 0, 0]],
         "yanak": [[0, 0]],
         # sağ el (ekranın solu, serum kolu): dizde; dizler kalkınca dizi sarar
         "elL": [[0, -100, -390], [15.0, -100, -390], [43.55, -100, -390], [43.56, -60, -520], [46.4, -60, -520], [46.41, -100, -390]],
         "elPozL": [[0, "acik"], [43.55, "tut"], [46.4, "acik"]],
         # sol el (ekranın sağı): tutunma barı / yumruk ağızda / yaka burunda / el ağızda / işaret
         "elR": [[0, 100, -390], [15.4, 100, -390], [15.7, 230, -560], [16.85, 230, -560], [17.15, 100, -390],
                 [17.6, 100, -390], [17.95, 26, -700], [19.15, 26, -700], [19.45, 100, -390],
                 [21.5, 100, -390], [21.85, 40, -620], [25.2, 40, -620], [25.6, 100, -390], [28.05, 60, -600], [28.9, 50, -610],
                 [29.6, 100, -390], [30.2, 120, -600], [30.5, 140, -640], [31.0, 100, -390],
                 [38.3, 100, -390], [38.55, 140, -480], [38.9, 160, -650], [39.3, 180, -665], [39.7, 160, -650], [40.1, 180, -665], [40.6, 150, -600], [41.3, 130, -560],
                 [41.6, 150, -760], [42.1, 170, -750], [42.6, 150, -760], [43.2, 150, -700], [43.6, 100, -560], [46.7, 100, -560], [46.9, 160, -690], [47.2, 185, -730],
                 [47.5, 160, -690], [47.8, 185, -730], [48.2, 160, -690], [48.8, 140, -560], [50.5, 120, -520], [51.75, 120, -520],
                 [51.85, 200, -560], [52.0, 310, -660], [52.45, 250, -610], [52.95, 300, -650], [53.45, 240, -600], [53.8, 275, -625], [54.25, 100, -390],
                 [55.0, 100, -390]],
         "elPozR": [[0, "acik"], [15.55, "tut"], [17.0, "acik"], [17.8, "tut"], [19.3, "acik"], [21.7, "tut"], [25.4, "acik"], [27.95, "tut"], [29.2, "acik"],
                    [38.6, "acik"], [41.4, "isaret"], [43.5, "acik"], [46.8, "tut"], [48.7, "acik"], [51.8, "isaret"], [54.1, "acik"]],
         # önlüğün yakası burna çekili (0..1)
         "yaka": [[0, 0]],
         "dizUst": [[0, 0], [T_A4 + 0.7, 0], [T_A4 + 0.95, 1], [T_KY5, 1], [T_KY5 + 0.01, 0]],
         "hortum": 1}
# MS (bel-diz) / MCU (göğüs-baş) kameraları; MCU'da yalnız motive edilmiş iki yakınlaşma
KAB_CAM = [[T_KAB, 540, 1240, 1.12], [T_KY1, 540, 1250, 1.13], [T_KM2, 540, 1250, 1.12], [T_A3, 540, 1255, 1.14], [T_KM3, 540, 1240, 1.12], [T_KY5, 540, 1245, 1.13],
           [T_KM4, 540, 1250, 1.12], [T_KY7, 540, 1260, 1.14]]
KY_CAM = [[T_KY1, 540, 1110, 1.75], [T_A1, 540, 1108, 1.77], [T_KY2, 540, 1110, 1.75], [T_A2, 540, 1110, 1.76],
          [T_KY3, 540, 1110, 1.75], [T_KM2, 540, 1085, 1.84],
          [T_KY4, 540, 1110, 1.74], [38.1, 540, 1108, 1.75], [T_A4, 540, 1090, 1.86],
          [T_KY5, 540, 1110, 1.76], [T_A5, 540, 1108, 1.78], [T_KY6, 540, 1110, 1.76], [T_KM4, 540, 1110, 1.77], [T_KY7, 540, 1110, 1.76], [SON, 540, 1100, 1.8]]

# ================= TABAN POV: kunduralar (ayak başına anahtar kare: [t, x, ölçek(yakınlık), kalk, yön(-1 sola profil..0 kameraya..1 sağa profil)])
AL, AR = [], []


def koy(lst, t, x, s, k=0.0, y=0.0):
    lst.append([R3(t), round(x, 1), round(s, 3), round(k, 3), round(y, 3)])


def yuru(t, x1, s1, n, dt, yon, surun=False, kalk=0.35):
    """n adım: ayaklar sırayla öne geçer (öndeki ayak bir sonraki noktaya basar); sağ ayak sürünür (kalkmaz) -> bağcık sürtünür"""
    x0 = (AL[-1][1] + AR[-1][1]) / 2
    s0 = (AL[-1][2] + AR[-1][2]) / 2
    for i in range(n):
        u = (i + 1) / n
        xb, sb = x0 + (x1 - x0) * u, s0 + (s1 - s0) * u
        ayak, diger = (AL, AR) if i % 2 == 0 else (AR, AL)
        ta, tb = t + i * dt, t + (i + 1) * dt
        xa, sa = ayak[-1][1], ayak[-1][2]
        sur = surun and ayak is AR
        koy(ayak, ta, xa, sa, 0, yon)
        koy(diger, ta, diger[-1][1], diger[-1][2], 0, yon)
        koy(ayak, ta + dt * 0.5, (xa + xb) / 2, (sa + sb) / 2, 0.0 if sur else kalk, yon)
        koy(ayak, tb, xb, sb, 0, yon)
        koy(diger, tb, diger[-1][1], diger[-1][2], 0, yon)
    return t + n * dt


AYAK_ARA = 290      # iki kundura arası (ölçek 1'de, px)
# başlangıç: kadraj dışı solda
koy(AL, 0, -700, 0.6, 0, 1)
koy(AR, 0, -700 + AYAK_ARA * 0.6, 0.6, 0, 1)
koy(AL, 23.0, -640, 0.62, 0, 1)
koy(AR, 23.0, -560, 0.62, 0, 1)
# 1) kapı kapanınca: soldan sağa (sol kabinin önü -> lavabolar), uzaklaşarak; sağ ayak sürünür
tt = yuru(23.0, 1000, 0.36, 6, 0.42, 1, surun=True, kalk=0.25)
# lavabolarda durur (sağda, uzakta: kadraj kenarında yarım kalmasın diye içeride)
koy(AL, 25.6, AL[-1][1], AL[-1][2], 0, 0.6)
koy(AR, 25.6, AR[-1][1], AR[-1][2], 0, 0.6)
# 2) geri döner: sağdan merkeze, YAKLAŞARAK; kameraya döner
koy(AL, 26.05, AL[-1][1], AL[-1][2], 0, -1)
koy(AR, 26.05, AR[-1][1], AR[-1][2], 0, -1)
tt = yuru(26.1, 600, 0.86, 3, 0.36, -1, surun=True, kalk=0.3)
# son yaklaşma: kayarak eşiğe, kameraya dönük
koy(AL, 27.35, 540 - AYAK_ARA * 0.5, 1.0, 0, 0)
koy(AR, 27.5, 540 + AYAK_ARA * 0.5, 1.0, 0, 0)
# 3) kemer: pantolon iner (34.45-34.85), sekerek kısa geri adım (35.25), çömelme (35.6-36.0)
for lst, sg in ((AL, -1), (AR, 1)):
    koy(lst, 35.2, 540 + sg * AYAK_ARA * 0.5, 1.0, 0, 0)
    koy(lst, 35.32, 540 + sg * AYAK_ARA * 0.47, 0.96, 0.3, 0)
    koy(lst, 35.45, 540 + sg * AYAK_ARA * 0.45, 0.9, 0, 0)
    koy(lst, 49.3, 540 + sg * AYAK_ARA * 0.45, 0.9, 0, 0)
# 4) kaçış: pantolon çekilir (48.95-49.25), sağa döner, koşar (lavabolara)
for lst in (AL, AR):
    koy(lst, 49.75, lst[-1][1], 0.9, 0, 0.9)
tt = yuru(49.85, 1500, 0.5, 5, 0.2, 1, surun=False, kalk=0.5)
SURT = [[0, 0], [23.0, 0], [25.6, 1], [26.1, 1], [27.6, 0]]          # bağcığın sürtünme fazı (görsel)
BAGCIK = [[0, 0], [27.6, 0], [28.0, 0], [28.6, -6], [29.0, -6], [33.2, -6], [33.6, -14]]   # bağcık ucunun geri kayması (px)
BURUN = [[0, 0], [27.6, 0], [28.0, 0], [29.0, 5], [33.2, 5], [34.4, 0]]                   # sağ kundura burnu Ece'ye döner (derece)
PANT = [[0, 0], [34.42, 0], [34.85, 1], [49.3, 1], [49.6, 0]]
COMEL = [[0, 0], [35.55, 0], [36.05, 1], [49.25, 1], [49.45, 0]]
ISIK = [[0, 0], [T_A1, 0.85], [22.75, 1.0], [23.2, 0.0]]                      # dış kapıdan düşen ışık üçgeni
TERLIK = [[0, 0], [T_A4 + 0.65, 0], [T_A4 + 0.95, 1]]
DAMLA = R3(T_A4 + 0.12)
ALT_CAM = [[T_A1, 540, 960, 1.0], [T_A2, 540, 960, 1.0], [T_A3, 540, 965, 1.01], [T_A4, 540, 965, 1.0], [T_A5, 540, 960, 1.0]]

ORTAK = {"kurgu": KUR, "acil": AC, "kor": KOR, "k312": K312, "damga": 0.0, "damgaBit": 2.05,
         "cam": {"koridorOn": KOR_CAM, "wc": WC_CAM, "kabin": KAB_CAM, "kabinY": KY_CAM, "alt": ALT_CAM, "k312": [[T_312, 520, 900, 1.0], [T_KOR2, 520, 870, 1.07]]},
         "titre": {"koridorOn": 1.4, "wc": 1.2, "kabin": 1.0, "kabinY": 0.9, "alt": 0.5, "k312": 1.2},
         "wcKapi": [[0, 0.04], [12.5, 0.04], [12.75, 1.0], [14.05, 1.0], [14.4, 0.0]], "wcIc": 13.72, "wcDolu": 14.55,
         "ayakL": AL, "ayakR": AR, "surt": SURT, "bagcik": BAGCIK, "burun": BURUN, "pantolon": PANT, "comel": COMEL, "isikKapi": ISIK,
         "terlik": TERLIK, "damla": DAMLA, "patla": [38.25, 38.75, 40.75, 41.2, 42.5, 42.95], "kaka": [[0, 0], [38.3, 0], [43.4, 1]], "gren": [[0, 0.06]],
         "kar": {"koridorOn": {"ece": ECE_K}, "wc": {"ece": ECE_W}, "kabin": {"ece": ece_c}, "kabinY": {"ece": ece_c}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/hastane", 0.05, sure=T_WC), E(0, "b12p4_koridor", 0.4, sure=9.8, zarf=[[0, 1], [9.5, 1], [9.8, 0]]),
       E(9.6, "b12p4_koridor", 0.4, sure=1.3, zarf=[[0, 1], [1.0, 1], [1.3, 0]]),
       E(0, "b12p4_cagri", 0.22, sure=4.9), E(4.9, "b12p4_cagri", 0.3, sure=4.9, zarf=[[0, 0.6], [1.65, 1], [2.75, 1], [3.6, 0.5]]),
       E(9.8, "b12p4_cagri", 0.1, sure=1.1, zarf=[[0, 1], [0.8, 1], [1.1, 0]]),
       E(0.02, "b12p2_vurus", 0.55), E(0.85, "b12s_nefes_ver", 0.4), E(0.9, "whoosh", 0.14),
       E(10.2, "b12p2_teker", 0.3, sure=0.8),
       # WC: floresan + oda tonu; adam kapıdayken (öznel) -6 dB
       E(T_WC, "ortam/b8_floresan", 0.08, sure=R3(SON - T_WC), zarf=[[0, 1], [26.0 - T_WC, 1], [26.4 - T_WC, 0.5], [33.2 - T_WC, 0.5], [33.6 - T_WC, 1]]),
       E(T_WC, "ortam/oda_tonu", 0.12, sure=R3(SON - T_WC), zarf=[[0, 1], [26.0 - T_WC, 1], [26.4 - T_WC, 0.5], [33.2 - T_WC, 0.5], [33.6 - T_WC, 1]]),
       E(T_WC, "b12p4_yuruyus", 0.42, sure=1.5), E(12.75, "b12p2_teker", 0.42, sure=0.5), E(12.78, "b5_vurus", 0.3), E(12.8, "b12p2_tik", 0.55),
       E(12.85, "b12s_nefes_ver", 0.3), E(13.3, "b12p2_teker", 0.25, kirp=0.6, sure=0.5),
       E(13.45, "b12p4_yuruyus", 0.36, sure=0.65), E(14.0, "b12p3s_gicirti", 0.22), E(14.38, "b12p2_tik", 0.45), E(14.55, "b10p2_mandal_tik", 0.6),
       # kabin
       E(15.0, "b12s_nefes_ver", 0.2), E(15.5, "b12p3s_titrek_nefes", 0.22), E(16.95, "b13_tiz_osuruk", 0.85),
       E(21.15, "b13_kapi_gicirti", 0.7, sure=2.5, zarf=[[0, 1], [2.2, 1], [2.5, 0]]), E(23.15, "b12e_kapi", 0.32, kirp=0.3, sure=0.8),
       E(23.0, "b13_surunen_adim", 0.7, sure=2.75, zarf=[[0, 0.9], [1.6, 0.75], [2.4, 0.4], [2.75, 0]]),
       E(26.1, "b13_surunen_adim", 0.85, kirp=0.4, sure=1.45, zarf=[[0, 0.5], [0.6, 1], [1.2, 1], [1.45, 0]]),
       E(33.3, "b13_kemer", 0.85),
       E(38.15, "b13_sic2", 1.0),                       # kullanıcı seçimi (C): patlayıcı ıslak patlama + fayansa sıçrama
       E(40.65, "b13_sic2a", 1.0),                      # ikinci patlama (biraz kalın)
       E(42.4, "b13_sic2b", 0.95),                      # üçüncü (biraz ince)
       E(38.7, "b13_islak2g", 0.4, sure=4.6, zarf=[[0, 0], [0.4, 1], [4.2, 1], [4.6, 0]]),   # aralarda süren ıslak fokurtu (alttan)
       E(DAMLA + 0.3, "b12s_damla", 0.55), E(DAMLA + 0.42, "b12s_damla", 0.45), E(T_A4 + 0.65, "b12s_lastik", 0.2),
       E(49.3, "b13_kemer", 0.55, kirp=0.0, sure=0.85), E(49.8, "b13_kosar_adim", 0.75), E(51.35, "b13_kapi_carp", 0.75)]
# musluk damlası: WC boyunca ~1,15 sn'de bir (sessizliklerde duyulur; konuşmada kısık)
t = T_WC + 0.4
konusma = [(L[r], ve(r)) for r in L]
while t < SON - 0.2:
    kis = any(a - 0.1 < t < b for a, b in konusma)
    alt_icinde = 26.0 < t < 33.2
    SFX.append(E(t, "b12s_damla", 0.1 if kis else (0.32 if alt_icinde else 0.22)))
    t += 1.15 if int(t * 10) % 2 else 1.05


def bolumler():
    sin = sorted(set([0.0, SON] + [k[0] for k in KUR] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
    sin = [s for s in sin if s <= SON]
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:]) if b - a > 0.001]


def ins(t0):
    return {"kind": "b13_wc", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    os.makedirs(VD, exist_ok=True)
    bl = bolumler()
    BOLUK = sfx_bol.bol(SFX, [(a, b) for a, b, _r in bl], K)
    beats, man = [], {}
    for j, (a, b, r) in enumerate(bl):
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
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "WC", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 12, "title": "Bölüm 12 · Parça 1", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}")
