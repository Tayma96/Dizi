"""7/24 Bölüm 12 (final; dosyalar 724-13-*), Parça 3 (kullanıcının metni AYNEN: bolumler.md "Bölüm 12, Parça 3"; doğaçlama serbest).
Akış: kapı açılır, Elif (sarışın) "Merhabaa!" -> Ece irkilir, yorganı çeker -> anne "Merhaba kızım." -> Elif "...geçmiş olsun demeye geldim"
-> Ece "Arkadaşım mııı?" -> Elif "Hı hıı." (göz kırpar) -> anne "Ben sizi yalnız bırakayım." kalkar, çıkar -> Elif yaklaşır: "Naber fakir?...
Ha ha ha!" -> Ece "O nasıl gülüş, at ağızlı?" yorganı atar, kalkar -> Elif hayalete döner: "Senle de bi hesa-" TOKAT -> "Ne olu-" TOKAT
-> Ece saldırır, yere yatırır -> kuşbakışı: her yumrukta bir kelime "Seni! Kodumun! Orospusu! Seni!" -> doğrulur, soluk soluğa -> TEKME
"Şıllık!" -> Elif'in yamuk yüzü: "Iıııh... burnum..." [D]
Vuruş hissi: darbede 2 kare donma + sönen sarsıntı + %5 yakınlaşma + tek kare parlama (b13.tsx p.vur), darbeden önce whoosh, katmanlı darbe sesi.
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-13-p3"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-13-p3-ses/manifest.json"))
MS2 = json.load(open(f"{K}/public/voice/724-13-p3-ses2/manifest.json"))
SEC = {"L1": "A_01", "A2": "A_02", "L3": "A_03", "E4": "A_04", "L5": "A_05", "L7": "A_08", "E8": "A_09", "L9": "A_10", "L10": "A_11",
       "E11": "A_12", "E12": "A_13", "L13": "A_14"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
TAKE["A6"] = dict(MS2["A_01"])
# yarıda kesilen replikler (tokat keser): ses dosyası kırpıldı, ağız/kelime işaretleri kesilir
for r, kes in (("L9", 1.22), ("L10", 0.9)):
    T = TAKE[r]
    T["file"] = T["file"].replace(".mp3", "c.mp3")
    T["duration"] = kes
    T["mouth"] = [c for c in T["mouth"] if c["t"] < kes - 0.05] + [{"t": round(kes - 0.05, 3), "v": "X"}]
    T["words"] = [dict(w) for w in T["words"] if w["start"] < kes]
    T["words"][-1]["w"] = {"L9": "hesa—", "L10": "olu—"}[r]
    T["words"][-1]["end"] = min(T["words"][-1]["end"], kes)
    T["text"] = {"L9": "Senle de bi hesa—", "L10": "Ne olu—"}[r]
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {r: {"L": "kacan724", "A": "anne724", "E": "ece_sivil"}[r[0]] for r in TAKE}
LABEL = {r: {"L": "ELİF", "A": "ANNE", "E": "ECE"}[r[0]] for r in TAKE}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"L1": 0.35, "A2": 2.25, "L3": 3.85, "E4": 8.85, "L5": 10.95, "A6": 12.55, "L7": 15.75, "E8": 22.35, "L9": 26.3, "L10": 28.25,
       "E11": 30.75, "E12": 37.05, "L13": 39.0}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])

S_L9 = R3(L["L9"] + VF)
TOKAT1 = R3(S_L9 + D["L9"])                 # "hesa—" kesilir
TOKAT2 = R3(L["L10"] + VF + D["L10"])       # "Ne olu—" kesilir
DUSUS = 30.4
W = TAKE["E11"]["words"]
YUMRUK = [R3(L["E11"] + VF + w["start"] + 0.04) for w in W]          # her kelimede bir yumruk
TEKME = 37.0
SON = R3(ve("L13") + 0.6)

KUR = [[0, "oda"], [1.95, "odaE"], [2.15, "odaA"], [3.75, "oda"], [8.75, "odaE"], [10.85, "odaL"], [12.45, "oda"], [15.6, "odaL"],
       [19.2, "odaE"], [20.4, "odaL"], [22.25, "odaE"], [24.65, "oda"], [25.6, "kavga"], [30.45, "yer"], [35.2, "oda"], [38.75, "yerY"]]
CAM = {}


def cam(v, t0, t1, a, b=None):
    CAM.setdefault(v, [])
    CAM[v] += [[t0, *a], [t1, *(b or a)]]


cam("oda", 0, 1.95, [560, 1150, 0.82], [580, 1150, 0.85])
cam("odaE", 1.95, 2.15, [640, 1040, 1.8])
cam("odaA", 2.15, 3.75, [80, 1330, 1.3], [85, 1320, 1.36])
cam("oda", 3.75, 8.75, [600, 1150, 0.86], [620, 1150, 0.9])
cam("odaE", 8.75, 10.85, [640, 1040, 1.8], [640, 1030, 1.86])
cam("odaL", 10.85, 12.45, [1030, 1080, 1.7], [1030, 1075, 1.76])
cam("oda", 12.45, 15.6, [560, 1150, 0.85], [600, 1150, 0.86])
cam("odaL", 15.6, 19.2, [960, 1100, 1.5], [940, 1090, 1.62])
cam("odaE", 19.2, 20.4, [640, 1040, 1.86], [640, 1035, 1.95])
cam("odaL", 20.4, 22.25, [940, 1090, 1.62], [940, 1085, 1.7])
cam("odaE", 22.25, 24.65, [640, 1040, 1.86], [640, 1030, 1.92])
cam("oda", 24.65, 25.6, [620, 1180, 0.95], [680, 1180, 1.05])
cam("kavga", 25.6, 30.45, [800, 1180, 1.32], [810, 1180, 1.42])
cam("yer", 30.45, 35.2, [540, 1000, 1.08], [540, 990, 1.16])
cam("oda", 35.2, 38.75, [520, 1380, 0.9], [540, 1380, 0.95])
cam("yerY", 38.75, SON, [540, 820, 2.2], [540, 815, 2.35])


def konus(who):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in L if WHO[r] == who]


# ================= ECE: önce yatakta (oturur), sonra kalkar; kavga; yerde (görünmez: yer görünümünde yalnız dizler/yumruklar); ayakta soluk soluğa + tekme
KALK = 24.95
ECE = {"id": "ece_hasta724", "sivBitti": [[0, 2]], "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "konus": konus("ece_sivil"),
       "bacakYok": [[0, KALK], [36.6, 37.6]],
       "yer": [[0, 640, 1745, 1150], [0.35, 640, 1745, 1150], [0.5, 640, 1725, 1150], [0.8, 640, 1745, 1150], [KALK - 0.01, 640, 1745, 1150],
               [KALK, 650, 1900, 1150], [25.4, 660, 1965, 1150], [29.9, 660, 1965, 1150], [30.4, 820, 2350, 1150],
               [35.19, 820, 2350, 1150], [35.2, 560, 1760, 1050], [SON, 560, 1760, 1050]],
       "egil": [[0, 0], [24.2, 0], [24.7, 8], [KALK, 0], [29.85, 0], [30.1, 16], [30.4, 30], [35.19, 30], [35.2, 22], [36.4, 18], [36.8, 0], [37.0, -10], [37.4, 0]],
       "duygu": [[0, "soguk"], [0.4, "sok"], [1.2, "korkmus"], [3.8, "supheli"], [8.85, "supheli"], [12.5, "korkmus"], [15.7, "supheli"], [18.0, "ofkeli"],
                 [22.3, "ofkeli"], [25.0, "ofkeli"], [27.4, "kararli"], [27.7, "ofkeli"], [35.2, "yorgun"], [36.7, "ofkeli"], [38.6, "kararli"]],
       "gozSok": [[0, 0], [0.38, 0], [0.45, 0.7], [1.2, 0.3], [2.0, 0], [25.3, 0], [25.5, 0.35], [26.3, 0.1], [26.6, 0]],
       "gozKis": [[0, 0, 0], [8.8, 0, 0], [9.0, 0.45, 0.45], [10.8, 0.4, 0.4], [11.0, 0, 0], [18.0, 0.3, 0.3], [24.6, 0.35, 0.35], [26.0, 0.5, 0.5], [35.2, 0.3, 0.3]],
       "bak": [[0, 0.8, 0.1, 0.5], [0.5, 0.8, 0.1, 0.55], [2.0, 0.6, 0.1, 0.4], [3.8, 0.7, 0.1, 0.5], [8.85, 0.65, 0.15, 0.45], [12.5, -0.6, 0.15, -0.4],
               [15.3, 0.7, 0.1, 0.5], [19.2, 0.65, 0.05, 0.45], [25.0, 0.7, 0.05, 0.5], [35.2, 0.4, 0.6, 0.3], [36.6, 0.3, 0.7, 0.2], [38.0, 0.3, 0.6, 0.2]],
       "tilt": [[0, 0], [0.45, -8], [1.2, -3], [8.85, -4], [9.6, 4], [10.6, -2], [18.0, 3], [22.4, -5], [23.2, 4], [24.0, -4], [24.6, 0], [27.3, -6], [27.55, 8],
                [27.9, 0], [29.1, -6], [29.35, 8], [29.7, 0], [35.2, 6], [36.0, -2], [37.0, -8], [37.6, 0]],
       "nefes": [[0, 1.0], [0.45, 2.6], [1.6, 1.4], [18.0, 2.0], [24.6, 2.6], [27.5, 2.8], [35.2, 3.2], [36.8, 2.4], [38.6, 1.8]],
       "omuzDus": [[0, 0], [0.45, -1.2], [1.6, -0.6], [3.8, 0], [35.2, 1.4], [36.6, 0.6], [37.6, 0]],
       # yatakta: yorganı tutan eller; kalkınca: tokat (sağ el / ekranın sağı, Elif'e doğru), soluklanırken eller dizlerde
       "elL": [[0, -120, -500], [0.45, -110, -640], [1.6, -110, -620], [3.8, -120, -520], [KALK, -150, -480], [26.0, -160, -520], [29.9, -160, -520],
               [30.2, -40, -700], [35.2, -150, -440], [36.6, -150, -440], [36.9, -210, -560], [37.6, -160, -480]],
       "elR": [[0, 120, -500], [0.45, 110, -640], [1.6, 110, -620], [3.8, 120, -520], [24.4, 120, -520], [24.7, 200, -560], [KALK, 160, -480],
               [26.8, 160, -480], [27.25, 150, -880], [TOKAT1 - 0.12, 150, -880], [TOKAT1, 215, -752], [TOKAT1 + 0.25, 230, -720], [28.9, 210, -720],
               [29.1, 130, -900], [TOKAT2 - 0.12, 130, -900], [TOKAT2, 225, -752], [TOKAT2 + 0.25, 230, -700], [29.9, 200, -700], [30.2, 80, -720],
               [35.2, 150, -440], [36.6, 150, -440], [36.9, 210, -560], [37.6, 160, -480]],
       "elPozL": [[0, "tut"], [KALK, "acik"], [35.2, "acik"]], "elPozR": [[0, "tut"], [KALK, "acik"], [35.2, "acik"]]}

# ================= ANNE: koltukta; "Merhaba kızım"; "Ben sizi yalnız bırakayım" -> kalkar, çantasını alır, kapıya yürür
ANNE_KALK = 13.4
ANNE = {"id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "oje": "#e8b8a0", "elGoreli": True, "otur": [[0, ANNE_KALK]], "konus": konus("anne724"),
        "yer": [[0, 40, 2120, 1180], [ANNE_KALK, 40, 2120, 1180], [13.8, 160, 1990, 1180], [15.4, 1500, 1990, 1180]], "yuru": [[13.8, 15.4]],
        "duygu": [[0, "uzgun"], [1.0, "saskin"], [2.2, "notr"], [9.5, "supheli"], [11.5, "notr"], [13.0, "notr"]],
        "bak": [[0, 0.8, 0.05, 0.55], [1.0, 0.85, 0.0, 0.6], [9.5, 0.4, 0.1, 0.3], [11.5, 0.85, 0.0, 0.6], [13.8, 0.8, 0.0, 0.6], [14.6, -0.5, 0.0, -0.4], [15.0, 0.8, 0, 0.6]],
        "tilt": [[0, 4], [2.3, 8], [3.6, 2], [12.6, 6], [13.4, 0]], "nefes": [[0, 1.0]],
        "elR": [[0, 50, -480], [ANNE_KALK, 50, -480], [13.8, 90, -470]], "elL": [[0, -50, -480], [ANNE_KALK, -50, -480], [13.8, -90, -470]],
        "elPozR": [[0, "tut"]], "elPozL": [[0, "tut"]]}

# ================= ELİF: sarışın girer (topuk sesleri), tatlı-sahte; yaklaşır, alay eder; hayalete döner; tokatlar; yere düşer (oda: yatar, yat=-90)
GIR0, GIR1 = 0.0, 1.6
# hayalet [t, göz, saç, ten, dudak, kolye, yüzen saç, elbise]
HY = [[0, 0, 0, 0, 0, 0, 0, 0], [25.0, 0, 0, 0, 0, 0, 0, 0], [25.4, 0.8, 0, 0, 0, 0, 0, 0], [25.8, 1, 0.6, 0.3, 0, 0, 0.6, 0],
      [26.2, 1, 1, 1, 0.6, 0.5, 1, 1], [26.4, 1, 1, 1, 1, 1, 1, 1], [TOKAT1, 1, 1, 1, 1, 1, 1, 1], [TOKAT1 + 0.3, 1, 1, 1, 1, 1, 0.5, 1],
      [30.4, 1, 1, 1, 1, 1, 0.4, 1], [SON, 1, 1, 1, 1, 1, 0.2, 1]]
ELIF = {"id": "kacan724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.4, "konus": konus("kacan724"), "hayalet": HY,
        "yer": [[0, 1500, 1990, 1150], [GIR1, 1040, 1985, 1150], [15.6, 1040, 1985, 1150], [16.6, 900, 1980, 1150], [24.6, 900, 1980, 1150], [25.4, 910, 1980, 1150], [TOKAT1, 910, 1980, 1150],
                [TOKAT1 + 0.12, 945, 1980, 1150], [TOKAT1 + 0.5, 925, 1980, 1150], [TOKAT2, 925, 1980, 1150], [TOKAT2 + 0.12, 890, 1980, 1150],
                [TOKAT2 + 0.5, 905, 1980, 1150], [29.95, 905, 1980, 1150], [30.4, 1010, 2380, 1150],
                [35.19, 1010, 2380, 1150], [35.2, 1000, 1890, 1000], [TEKME + 0.08, 1000, 1890, 1000], [TEKME + 0.2, 1015, 1900, 1000], [SON, 1010, 1895, 1000]],
        "yuru": [[GIR0, GIR1], [15.6, 16.6]],
        "yat": [[0, 0], [29.95, 0], [30.4, -55], [35.19, -55], [35.2, -90], [SON, -90]],
        "duygu": [[0, "notr"], [1.6, "notr"], [3.9, "sahteGulus"], [8.7, "supheli"], [11.0, "alayci"], [15.7, "alayci"], [19.5, "sahteGulus"],
                  [23.0, "saskin"], [24.6, "soguk"], [25.2, "ofkeli"], [TOKAT1, "sok"], [28.3, "saskin"], [TOKAT2, "sok"], [29.9, "dehset"],
                  [35.2, "aci"]],
        "gozKis": [[0, 0, 0], [11.4, 0, 0], [11.55, 1, 0], [11.95, 1, 0], [12.1, 0, 0]],
        "gozSok": [[0, 0], [TOKAT1, 0], [TOKAT1 + 0.05, 0.6], [TOKAT1 + 0.6, 0.2], [TOKAT2, 0.2], [TOKAT2 + 0.05, 0.7], [29.9, 0.5]],
        "goz": [[0, 0], [35.19, 0], [35.2, 0.8], [SON, 0.8]],
        "bak": [[0, -0.6, 0.05, -0.4], [GIR1, -0.75, 0.05, -0.5], [2.2, -0.9, 0.0, -0.65], [3.9, -0.9, 0.0, -0.65], [8.7, -0.6, 0.1, -0.4], [11.0, -0.3, 0.0, -0.2],
                [15.7, -0.6, 0.15, -0.4], [19.5, -0.3, -0.3, -0.2], [21.6, -0.6, 0.15, -0.4], [25.2, -0.6, 0.1, -0.4], [TOKAT1, -0.6, 0.1, -0.4],
                [TOKAT1 + 0.08, 0.85, 0.2, 0.6], [28.2, 0.5, 0.1, 0.3], [28.6, -0.5, 0.1, -0.35], [TOKAT2, -0.5, 0.1, -0.35], [TOKAT2 + 0.08, -0.95, 0.25, -0.7],
                [29.6, -0.6, 0.1, -0.4]],
        "tilt": [[0, -4], [1.6, 6], [3.9, 10], [8.7, 4], [11.0, 8], [15.7, 6], [19.5, -14], [20.5, -18], [21.8, -6], [24.6, 0],
                 [TOKAT1, 0], [TOKAT1 + 0.08, 26], [TOKAT1 + 0.35, 18], [28.4, 6], [TOKAT2, 6], [TOKAT2 + 0.08, -28], [TOKAT2 + 0.35, -20], [29.9, -8]],
        "egil": [[0, 0], [15.6, 0], [16.6, 8], [19.4, 6], [19.6, -8], [21.6, -6], [22.0, 2], [25.2, 4], [TOKAT1, 4], [TOKAT1 + 0.1, 10], [TOKAT2 + 0.1, -10], [29.9, -4]],
        "nefes": [[0, 1.0], [19.5, 2.2], [22.0, 1.0], [TOKAT1, 2.6]],
        "elL": [[0, -90, -470], [3.9, -20, -640], [8.7, -60, -540], [15.7, -90, -470], [17.0, -100, -560], [19.5, -40, -700], [21.6, -100, -560], [25.2, -110, -640],
                [TOKAT1, -110, -640], [28.3, -40, -760], [29.6, -150, -600]],
        "elR": [[0, 90, -470], [3.9, 40, -600], [8.7, 90, -500], [15.7, 120, -540], [17.0, 140, -620], [21.6, 110, -560], [25.2, 140, -660], [29.6, 160, -600]],
        "elPozL": [[0, "acik"], [3.9, "tutam"], [8.7, "acik"], [19.4, "acik"], [28.2, "acik"]], "elPozR": [[0, "acik"], [17.0, "isaret"], [21.6, "acik"]]}
# kuşbakışı (yer / yerY): Elif sırtüstü (önden çizim), saçı yayılmış; her yumrukta baş yana savrulur; yüz giderek yamulur
YT, YB, YG = [], [], []
for i, t in enumerate(YUMRUK):
    sg = 1 if i % 2 == 0 else -1
    YT += [[R3(t - 0.01), YT[-1][1] if YT else 0], [R3(t + 0.06), 24 * sg], [R3(t + 0.45), 12 * sg]]
    YB += [[R3(t - 0.01), YB[-1][1] if YB else 0, 0.1, 0], [R3(t + 0.06), 0.9 * sg, 0.2, 0.6 * sg], [R3(t + 0.45), 0.5 * sg, 0.1, 0.3 * sg]]
YAMUK = [[0, 0]] + [[R3(t + 0.05), round(0.28 * (i + 1), 2)] for i, t in enumerate(YUMRUK)] + [[SON, 1]]
ELIF_Y = {"id": "kacan724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 1.0, "hayalet": [[0, 1, 1, 1, 1, 1, 0.15, 1]],
          "konus": konus("kacan724"), "yamuk": YAMUK,
          "yer": [[0, 540, 2000, 1750], [38.7, 540, 2000, 1750], [38.75, 540, 1900, 1750]],
          "duygu": [[0, "dehset"], [YUMRUK[0], "aci"], [38.7, "aci"]], "goz": [[0, 0], [YUMRUK[0], 0.7], [38.7, 0.55], [40.2, 0.7], [SON, 0.6]],
          "tilt": [[0, 0]] + YT + [[38.7, -8], [SON, -10]], "bak": [[0, 0, 0.1, 0]] + YB + [[38.7, 0.3, 0.2, 0.2]],
          "elL": [[0, -300, -560]], "elR": [[0, 300, -555]], "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "nefes": [[0, 2.4], [38.7, 1.6]]}

KO = {"ece": ECE, "anne": ANNE, "elif": ELIF}
KAR = {v: KO for v in ("oda", "odaE", "odaA", "odaL", "kavga")}
KAR["yer"] = {"elif": ELIF_Y}
KAR["yerY"] = {"elif": ELIF_Y}
CAM["kavga"] = CAM.pop("kavga")
VUR = [TOKAT1, TOKAT2, DUSUS] + YUMRUK + [R3(TEKME + 0.12)]

BIP = [R3(i * 0.96) for i in range(int(SON / 0.96) + 1)]
ORTAK = {"kurgu": KUR, "cam": CAM, "kar": KAR, "gren": [[0, 0.05]], "koltukX": 40, "anneKalk": ANNE_KALK,
         "titre": {"oda": 1.0, "odaE": 0.9, "odaA": 1.0, "odaL": 0.9, "kavga": 1.6, "yer": 1.4, "yerY": 0.8},
         "sabah": [[0, 1]], "kapiIsik": [[0, 0.9], [0.9, 0.9], [1.7, 0], [14.9, 0], [15.1, 0.7], [15.5, 0.7], [15.8, 0]],
         "yorgan": [[0, 1150], [0.45, 1080], [24.4, 1080], [24.9, 1500]], "eceYatak": 0, "eceKalk": KALK,
         "telKomodin": [[0, "ters"]], "telYorgan": [[0, 0, 600, 1335, -14]], "bipler": BIP, "torbaSal": [[0, 0]], "hortumX": [[0, 790]], "hortumY": [[0, 1240]],
         "soguk3": [[0, 0], [25.0, 0], [26.4, 0.55], [30.4, 0.55], [35.2, 0.35]],
         "vur": VUR, "eceOnde": [26.9, 29.9], "yumruk": YUMRUK, "tekme": [[0, 0], [TEKME - 0.25, 0], [TEKME + 0.12, 1], [TEKME + 0.4, 0.6], [TEKME + 0.7, 0]],
         "tekmeK": [600, 1270, 600, 1760, 820, 1800]}
# not: yer/yerY görünümlerinde Oda yok; vur listesi tüm görünümlerde sarsıntı verir


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/oda_tonu", 0.12, sure=SON), E(0, "ortam/kus_sesleri", 0.07, sure=SON), E(0, "ortam/sehir", 0.04, sure=SON),
       E(0, "kapi_acilma", 0.4), E(0.1, "ayak_sesleri", 0.35, sure=1.5),
       E(0.45, "b12s_nefes_ver", 0.3), E(0.5, "kumas_dus", 0.25),
       E(13.4, "kumas_dus", 0.2), E(13.8, "ayak_sesleri", 0.25, sure=1.6), E(15.1, "kapi_kapanma", 0.3),
       E(15.6, "ayak_sesleri", 0.3, sure=1.0),
       E(24.5, "kumas_dus", 0.45), E(24.9, "b12s_nefes_ver", 0.35),
       E(25.0, "b10e_donusum", 0.6),
       # tokatlar: önce savrulma sesi, darbe (iki katman)
       E(TOKAT1 - 0.13, "whoosh", 0.35), E(TOKAT1, "b13p3_tokat", 1.0), E(TOKAT1, "tokat", 0.5),
       E(TOKAT2 - 0.13, "whoosh", 0.35), E(TOKAT2, "b13p3_tokat", 1.0), E(TOKAT2, "tokat", 0.55),
       E(29.95, "el_whoosh_kay", 0.4), E(DUSUS, "b13p3_dusus", 0.95), E(DUSUS + 0.05, "korku_vurus", 0.35),
       E(35.4, "b12s_nefes_ver", 0.45), E(36.1, "b12s_nefes_ver", 0.4),
       E(TEKME, "whoosh", 0.3), E(TEKME + 0.12, "b10e_tekme", 0.9), E(TEKME + 0.12, "b13p3_yumruk", 0.6)]
for i, t in enumerate(YUMRUK):
    SFX += [E(t - 0.12, "whoosh", 0.25), E(t, "b13p3_yumruk", 1.0), E(t + 0.01, "korku_vurus", 0.28 + 0.06 * (i % 2))]
for b in BIP:
    if b < 24.9:
        SFX.append(E(b, "b12p3s_bip", 0.008))


def bolumler():
    sin = sorted(set([0.0, SON] + [k[0] for k in KUR] + list(L.values())))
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
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Elif", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 12, "title": "Bölüm 12 · Parça 3", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; tokat {TOKAT1}/{TOKAT2}; yumruk {YUMRUK}")
