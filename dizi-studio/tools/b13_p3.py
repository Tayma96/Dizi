"""7/24 Bölüm 12 (final; dosyalar 724-13-*), Parça 3 (kullanıcının metni AYNEN: bolumler.md "Bölüm 12, Parça 3"; doğaçlama serbest).
v2 (kullanıcı: "bok gibi olmuş, didik didik incele"): senarist + görüntü yönetmeni yorumlarıyla (yalnız yorum) ana oturum düzeltti.
Akış: kapı açılır, Elif (sarışın) "Merhabaa!" -> Ece irkilir, yorganı çenesine çeker (monitör bipleri hızlanır) -> anne yarım doğrulur, Elif'in
kısa elbisesini aşağıdan yukarı süzer, "Merhaba kızım." -> Elif (eli göğsünde) "...geçmiş olsun demeye geldim" (araya Ece'nin yutkunması)
-> Ece "Arkadaşım mııı?" (tek kaş, baş yana) -> Elif "Hı hıı." TEK GÖZ kırpar -> anne kalkar (kolçaklardan destek), Ece'ye bakar, yatağın önünden
kapıya -> kapı "klik": Elif'in gülüşü tek karede düşer -> yaklaşır "Naber fakir?... Ha ha ha!" (omuzlar zıplar, baş geride, el ağızda)
-> 0,3 sn sessizlik -> Ece "O nasıl gülüş, at ağızlı?" -> yorganı atar, kalkar (yarım çömelme -> dik), yumruklar sıkılı; Elif bir adım geri
-> hayalet: "Senle de bi hesa—" TOKAT (hızlı geri çekiş, vuruş, devam) -> 0,5 sn sessizlik, Elif'in eli yanağında -> "Ne o—" erken TOKAT
-> Ece atılır, Elif kolları havada geriye devrilir (Ece solda kalır) -> kuşbakışı (göğüsten yukarı): Elif'in elleri başının yanında, bir el yüzünü
korur; her kelimede bir yumruk (dördüncüsü geniş hazırlıklı, en sert), baş ters yöne savrulur, gövde sarsılır -> oda (yakın): Ece Elif'in
arkasında ayakta, eller dizlerde soluk soluğa, saçını iter, önlüğünü düzeltir -> kısa TEKME, Elif sarsılır -> "Şıllık!" -> yakın: Elif "Iıııh..."
burnunu düzeltmeye çalışır, "çıt" diye burnu öbür yana yamulur -> "...burnum..." [D]
Vuruş hissi: b13.tsx p.vur (2 kare donma + sarsıntı + yakınlaşma + parlama).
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
for r, kes, son in (("L9", 1.22, "hesa—"), ("L10", 0.62, "o—")):
    T = TAKE[r]
    T["file"] = T["file"].replace(".mp3", "c.mp3")
    T["duration"] = kes
    T["mouth"] = [c for c in T["mouth"] if c["t"] < kes - 0.05] + [{"t": round(kes - 0.05, 3), "v": "X"}]
    T["words"] = [dict(w) for w in T["words"] if w["start"] < kes]
    T["words"][-1]["w"] = son
    T["words"][-1]["end"] = min(T["words"][-1]["end"], kes)
    T["text"] = {"L9": "Senle de bi hesa—", "L10": "Ne o—"}[r]
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {r: {"L": "kacan724", "A": "anne724", "E": "ece_sivil"}[r[0]] for r in TAKE}
LABEL = {r: {"L": "ELİF", "A": "ANNE", "E": "ECE"}[r[0]] for r in TAKE}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"L1": 0.35, "A2": 2.9, "L3": 4.4, "E4": 9.3, "L5": 11.35, "A6": 12.85, "L7": 15.75, "E8": 22.45, "L9": 26.3, "L10": 28.15,
       "E11": 30.75, "E12": 37.25, "L13": 39.0}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ve(r):
    return R3(L[r] + VF + D[r])


def ws(r, i):
    return R3(L[r] + VF + TAKE[r]["words"][i]["start"])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])

TOKAT1 = ve("L9")                  # "hesa—" kesilir
TOKAT2 = ve("L10")                 # "Ne o—" kesilir
DUSUS = 30.3
YUMRUK = [R3(ws("E11", i) + 0.03) for i in range(4)]
TEKME = 37.0
CIT = R3(L["L13"] + VF + 1.15)     # "Iıııh..." ile "burnum..." arasında
KLIK = 14.85                       # kapı kapanır: Elif'in maskesi düşer
SON = R3(ve("L13") + 0.6)
KALK = 24.95                       # Ece yataktan kalkar

KUR = [[0, "oda"], [1.0, "odaE"], [2.15, "odaA"], [4.25, "oda"], [6.15, "odaE"], [6.85, "oda"], [9.15, "odaE"], [11.2, "odaL"], [12.75, "oda"],
       [KLIK - 0.25, "odaL"], [19.2, "odaE"], [20.4, "odaL"], [22.35, "odaE"], [24.65, "oda"], [25.6, "kavga"], [30.45, "yer"], [35.2, "oda"],
       [38.75, "yerY"]]
CAM = {}


def cam(v, t0, t1, a, b=None):
    CAM.setdefault(v, [])
    CAM[v] += [[t0, *a], [t1, *(b or a)]]


cam("oda", 0, 1.0, [600, 1150, 0.86], [620, 1150, 0.88])
cam("odaE", 1.0, 2.15, [640, 1060, 1.75], [640, 1050, 1.85])
cam("odaA", 2.15, 4.25, [90, 1360, 1.2], [90, 1330, 1.32])
cam("oda", 4.25, 6.15, [640, 1150, 0.9], [660, 1150, 0.93])
cam("odaE", 6.15, 6.85, [640, 1040, 1.95])
cam("oda", 6.85, 9.15, [670, 1150, 0.93], [690, 1150, 0.96])
cam("odaE", 9.15, 11.2, [640, 1040, 1.8], [640, 1030, 1.9])
cam("odaL", 11.2, 12.75, [1030, 1080, 1.7], [1030, 1075, 1.78])
cam("oda", 12.75, KLIK - 0.25, [560, 1200, 0.85], [700, 1200, 0.88])
cam("odaL", KLIK - 0.25, 19.2, [1030, 1080, 1.75], [930, 1090, 1.62])
cam("odaE", 19.2, 20.4, [640, 1040, 1.86], [640, 1035, 1.95])
cam("odaL", 20.4, 22.35, [920, 1090, 1.62], [920, 1085, 1.7])
cam("odaE", 22.35, 24.65, [640, 1040, 1.86], [640, 1030, 1.92])
cam("oda", 24.65, 25.6, [640, 1220, 1.05], [700, 1220, 1.12])
cam("kavga", 25.6, 28.5, [790, 1180, 1.3], [810, 1185, 1.34])
CAM["kavga"] += [[28.9, 880, 1190, 1.3], [29.6, 920, 1200, 1.3], [30.45, 950, 1260, 1.32]]   # sendeleyen Elif'i takip eder
cam("yer", 30.45, 35.2, [540, 1010, 1.4], [540, 1000, 1.48])
cam("oda", 35.2, 38.75, [700, 1500, 1.32], [700, 1490, 1.38])
cam("yerY", 38.75, SON, [540, 975, 2.4], [540, 975, 2.55])


def konus(who):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in L if WHO[r] == who]


# ================= ECE
EL0 = [[-120, -420], [120, -420]]          # yatakta: eller yorganın üstünde, gevşek
ECE = {"id": "ece_hasta724", "sivBitti": [[0, 2]], "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "konus": konus("ece_sivil"),
       "bacakYok": [[0, KALK], [36.85, 37.55]],
       "yer": [[0, 640, 1745, 1150], [0.45, 640, 1745, 1150], [0.6, 638, 1722, 1150], [1.0, 640, 1735, 1150], [KALK - 0.01, 640, 1745, 1150],
               [KALK, 650, 1905, 1150], [25.35, 660, 1965, 1150], [29.3, 660, 1965, 1150], [29.8, 740, 1985, 1150], [DUSUS, 860, 2320, 1150],
               [35.19, 860, 2320, 1150], [35.2, 600, 1975, 1100], [SON, 600, 1975, 1100]],
       "egil": [[0, 0], [24.3, 0], [24.6, 6], [KALK, 12], [25.35, 4], [TOKAT1 - 0.15, 4], [TOKAT1, 10], [TOKAT1 + 0.3, 3], [TOKAT2 - 0.15, 3], [TOKAT2, 10],
                [TOKAT2 + 0.3, 4], [29.3, 4], [29.8, 18], [DUSUS, 34], [35.19, 34], [35.2, 9], [36.2, 7], [36.6, 2], [TEKME - 0.2, -4], [TEKME + 0.1, 6],
                [37.4, 2], [37.6, 9], [38.6, 6]],
       "duygu": [[0, "soguk"], [0.45, "sok"], [1.4, "korkmus"], [4.3, "supheli"], [6.15, "korkmus"], [6.9, "supheli"], [12.9, "korkmus"], [15.7, "supheli"],
                 [17.4, "ofkeli"], [22.35, "ofkeli"], [25.0, "ofkeli"], [TOKAT1 - 0.2, "kararli"], [TOKAT1 + 0.2, "ofkeli"], [TOKAT2 - 0.2, "kararli"],
                 [TOKAT2 + 0.2, "ofkeli"], [35.2, "aci"], [36.7, "ofkeli"], [38.6, "kararli"]],
       "gozSok": [[0, 0], [0.45, 0], [0.52, 0.75], [1.1, 0.6], [1.7, 0.15], [2.0, 0]],
       "gozKis": [[0, 0, 0], [9.2, 0, 0], [9.4, 0.15, 0.6], [11.0, 0.15, 0.6], [11.2, 0, 0], [17.4, 0.3, 0.3], [24.6, 0.35, 0.35], [26.0, 0.5, 0.5], [35.2, 0.3, 0.3]],
       "yutkun": [[0, 0], [6.3, 0], [6.45, 1], [6.6, 0]],
       "bak": [[0, 0.8, 0.1, 0.5], [0.5, 0.85, 0.05, 0.6], [2.0, 0.6, 0.1, 0.4], [4.3, 0.7, 0.1, 0.5], [9.2, 0.65, 0.15, 0.45], [12.9, -0.6, 0.15, -0.4],
               [14.6, 0.6, 0.15, 0.4], [15.7, 0.65, 0.1, 0.45], [17.0, 0.6, -0.4, 0.4], [17.35, 0.65, 0.1, 0.45], [19.2, 0.65, 0.05, 0.45], [25.0, 0.7, 0.05, 0.5],
               [35.2, 0.3, 0.65, 0.2], [36.3, 0.3, 0.5, 0.2], [37.0, 0.25, 0.7, 0.15], [38.6, 0.3, 0.6, 0.2]],
       "tilt": [[0, 0], [0.5, -8], [1.4, -4], [9.2, -2], [9.7, 7], [10.9, 5], [11.2, 0], [17.4, 3], [22.45, -5], [23.2, 4], [24.0, -4], [24.6, 0],
                [TOKAT1, -5], [TOKAT1 + 0.3, 0], [TOKAT2, -5], [TOKAT2 + 0.3, 0], [35.2, 4], [36.3, -6], [36.6, 0], [TEKME, -6], [37.6, 0]],
       "nefes": [[0, 1.0], [0.5, 2.8], [2.0, 1.4], [17.4, 2.0], [24.6, 2.6], [TOKAT1 + 0.1, 3.0], [35.2, 3.4], [36.8, 2.6], [38.6, 2.0]],
       "omuzDus": [[0, 0], [0.5, -1.3], [2.0, -0.6], [4.3, 0], [35.2, 1.2], [35.45, 0.2], [35.7, 1.2], [35.95, 0.2], [36.2, 1.1], [36.45, 0.3], [36.7, 0.8], [37.6, 0]],
       # yatakta: eller yorgan üstünde; irkilince yorganı çenesine çeker; "O nasıl gülüş": sağ el Elif'i gösterir
       "elL": [[0, *EL0[0]], [0.45, *EL0[0]], [0.65, -60, -630], [3.5, -60, -630], [4.3, *EL0[0]], [6.15, *EL0[0]], [6.3, -70, -470], [6.8, *EL0[0]],
               [KALK, -150, -470], [26.0, -150, -480], [29.3, -150, -480], [29.7, -40, -720],
               [35.2, -80, -300], [36.55, -80, -300], [36.7, -30, -640], [36.95, -30, -640], [37.1, -150, -470], [38.6, -150, -470]],
       "elR": [[0, *EL0[1]], [0.45, *EL0[1]], [0.65, 60, -630], [3.5, 60, -630], [4.3, *EL0[1]], [22.4, *EL0[1]], [22.7, 190, -630], [23.9, 185, -625], [24.4, *EL0[1]],
               [KALK, 150, -470], [27.1, 150, -470], [TOKAT1 - 0.16, 200, -660], [TOKAT1, 268, -752], [TOKAT1 + 0.12, 285, -600], [TOKAT1 + 0.45, 150, -480],
               [TOKAT2 - 0.3, 150, -480], [TOKAT2 - 0.14, 200, -660], [TOKAT2, 262, -752], [TOKAT2 + 0.12, 285, -600], [TOKAT2 + 0.45, 160, -500],
               [29.3, 160, -500], [29.7, 90, -720],
               [35.2, 80, -300], [36.2, 80, -300], [36.35, 40, -900], [36.55, 80, -880], [36.7, 80, -300], [37.4, 80, -300], [37.6, 150, -560], [38.6, 150, -560]],
       "elPozL": [[0, "acik"], [0.6, "tut"], [4.3, "acik"], [6.25, "tut"], [6.8, "acik"], [KALK, "tut"], [35.2, "acik"], [36.65, "tut"], [37.05, "acik"]],
       "elPozR": [[0, "acik"], [0.6, "tut"], [4.3, "acik"], [22.6, "isaret"], [24.3, "acik"], [KALK, "tut"], [TOKAT1 - 0.2, "acik"], [TOKAT1 + 0.4, "tut"],
                  [TOKAT2 - 0.2, "acik"], [TOKAT2 + 0.4, "tut"], [35.2, "acik"], [37.55, "isaret"]]}

# ================= ANNE
ANNE_KALK = 13.3
ANNE = {"id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "oje": "#e8b8a0", "elGoreli": True, "otur": [[0, ANNE_KALK + 0.45]], "konus": konus("anne724"),
        "yer": [[0, 40, 2120, 1180], [2.2, 40, 2120, 1180], [2.5, 46, 2100, 1180], [4.2, 46, 2100, 1180], [4.5, 40, 2120, 1180], [ANNE_KALK, 40, 2120, 1180],
                [ANNE_KALK + 0.45, 70, 2040, 1180], [ANNE_KALK + 0.6, 150, 2050, 1220], [15.6, 1500, 2050, 1220]],
        "yuru": [[ANNE_KALK + 0.6, 15.6]],
        "egil": [[0, 0], [2.2, 0], [2.5, 6], [4.2, 6], [4.5, 0], [ANNE_KALK, 0], [ANNE_KALK + 0.2, 12], [ANNE_KALK + 0.5, 3], [ANNE_KALK + 0.7, 0]],
        "duygu": [[0, "uzgun"], [1.0, "sok"], [2.2, "supheli"], [2.85, "notr"], [9.8, "supheli"], [11.8, "notr"], [ANNE_KALK, "notr"]],
        # Elif'i aşağıdan yukarı süzer (bakış y: bacaklar -> yüz), kaşı kalkar, sonra nezaket
        "bak": [[0, 0.8, 0.05, 0.55], [1.0, 0.85, 0.0, 0.6], [2.2, 0.85, 0.0, 0.6], [2.4, 0.85, 0.75, 0.6], [2.8, 0.85, -0.05, 0.6], [9.8, 0.4, 0.1, 0.3],
                [11.8, 0.85, 0.0, 0.6], [ANNE_KALK + 0.7, 0.85, 0.0, 0.6], [14.1, -0.4, 0.05, -0.3], [14.5, 0.85, 0.0, 0.6]],
        "gozKis": [[0, 0, 0], [2.4, 0, 0], [2.55, 0.35, 0.35], [2.8, 0, 0]],
        "tilt": [[0, 4], [2.4, -6], [2.85, 6], [4.2, 2], [12.9, 6], [ANNE_KALK, 0]], "nefes": [[0, 1.0]],
        "elR": [[0, 50, -480], [ANNE_KALK - 0.1, 50, -480], [ANNE_KALK, 230, -470], [ANNE_KALK + 0.5, 230, -470], [ANNE_KALK + 0.6, 90, -470]],
        "elL": [[0, -50, -480], [ANNE_KALK - 0.1, -50, -480], [ANNE_KALK, -230, -470], [ANNE_KALK + 0.5, -230, -470], [ANNE_KALK + 0.6, -90, -470]],
        "elRara": [[0, ANNE_KALK + 0.6]], "elLara": [[0, ANNE_KALK + 0.6]],
        "elPozR": [[0, "tut"]], "elPozL": [[0, "tut"]]}

# ================= ELİF
GIR1 = 1.6
HY = [[0, 0, 0, 0, 0, 0, 0, 0], [25.0, 0, 0, 0, 0, 0, 0, 0], [25.4, 0.8, 0, 0, 0, 0, 0, 0], [25.8, 1, 0.6, 0.3, 0, 0, 0.6, 0],
      [26.2, 1, 1, 1, 0.6, 0.5, 1, 1], [26.4, 1, 1, 1, 1, 1, 1, 1], [TOKAT1, 1, 1, 1, 1, 1, 1, 1], [TOKAT1 + 0.3, 1, 1, 1, 1, 1, 0.5, 1],
      [DUSUS, 1, 1, 1, 1, 1, 0.4, 1], [SON, 1, 1, 1, 1, 1, 0.2, 1]]
LAUGH0 = ws("L7", 5) - 0.05       # "Ha"
ELIF_YER = [[0, 1500, 1990, 1150], [GIR1, 1040, 1985, 1150], [15.6, 1040, 1985, 1150], [16.6, 900, 1980, 1150]]
for i in range(6):                 # kahkahada omuzlar zıplar
    t = LAUGH0 + i * 0.19
    ELIF_YER += [[R3(t), 900, 1980, 1150], [R3(t + 0.09), 900, 1968, 1150]]
ELIF_YER += [[R3(LAUGH0 + 1.2), 900, 1980, 1150], [24.95, 900, 1980, 1150], [25.4, 975, 1980, 1150], [TOKAT1, 975, 1980, 1150],
             [TOKAT1 + 0.1, 1005, 1980, 1150], [TOKAT1 + 0.5, 985, 1980, 1150], [TOKAT2, 985, 1980, 1150], [TOKAT2 + 0.1, 955, 1980, 1150],
             [TOKAT2 + 0.5, 965, 1980, 1150], [29.5, 965, 1980, 1150], [29.95, 1000, 2000, 1150], [DUSUS, 1020, 2380, 1150],
             [35.19, 1020, 2380, 1150], [35.2, 1050, 1905, 1000], [TEKME + 0.08, 1050, 1905, 1000], [TEKME + 0.18, 1062, 1912, 1000], [SON, 1056, 1908, 1000]]
ELIF = {"id": "kacan724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.4, "konus": konus("kacan724"), "hayalet": HY,
        "yer": ELIF_YER, "yuru": [[0, GIR1], [15.6, 16.6]],
        "yat": [[0, 0], [29.5, 0], [29.95, 22], [DUSUS, 60], [35.19, 60], [35.2, -90], [SON, -90]],
        "duygu": [[0, "notr"], [GIR1, "sahteGulus"], [9.4, "supheli"], [11.3, "alayci"], [12.6, "sahteGulus"], [KLIK, "sahteGulus"], [KLIK + 0.04, "soguk"],
                  [15.7, "alayci"], [LAUGH0, "sahteGulus"], [23.0, "sok"], [24.6, "soguk"], [25.2, "ofkeli"], [TOKAT1, "sok"], [TOKAT1 + 0.4, "aci"],
                  [TOKAT2, "sok"], [29.5, "dehset"], [35.2, "aci"]],
        "gozKis": [[0, 0, 0], [11.55, 0, 0], [11.62, 1.85, 0], [11.95, 1.85, 0], [12.02, 0, 0]],          # TEK göz kırpma
        "gozSok": [[0, 0], [TOKAT1, 0], [TOKAT1 + 0.05, 0.6], [TOKAT1 + 0.6, 0.2], [TOKAT2, 0.2], [TOKAT2 + 0.05, 0.7], [29.5, 0.5]],
        "goz": [[0, 0], [35.19, 0], [35.2, 0.8], [TEKME + 0.1, 0.8], [TEKME + 0.15, 1], [TEKME + 0.5, 0.8], [SON, 0.8]],
        "bak": [[0, -0.6, 0.05, -0.4], [GIR1, -0.75, 0.05, -0.5], [2.2, -0.9, 0.0, -0.65], [4.3, -0.9, 0.0, -0.65], [6.0, -0.6, 0.05, -0.4],
                [9.4, -0.6, 0.1, -0.4], [11.3, -0.3, 0.0, -0.2], [12.9, -0.9, 0.0, -0.6], [KLIK, -0.9, 0.0, -0.6], [KLIK + 0.3, -0.55, 0.1, -0.4],
                [LAUGH0, -0.3, -0.45, -0.2], [R3(LAUGH0 + 1.2), -0.6, 0.15, -0.4], [25.2, -0.6, 0.1, -0.4], [TOKAT1, -0.6, 0.1, -0.4],
                [TOKAT1 + 0.08, 0.85, 0.2, 0.6], [TOKAT1 + 0.45, 0.6, 0.2, 0.4], [28.1, -0.5, 0.1, -0.35], [TOKAT2, -0.5, 0.1, -0.35],
                [TOKAT2 + 0.08, -0.95, 0.25, -0.7], [29.4, -0.6, 0.1, -0.4]],
        "tilt": [[0, -4], [GIR1, 4], [4.3, 8], [9.4, 3], [11.3, 6], [11.62, 10], [12.0, 5], [15.7, 4], [17.0, 8], [LAUGH0, -10], [R3(LAUGH0 + 1.2), -6],
                 [22.0, 2], [24.6, 0], [TOKAT1, 0], [TOKAT1 + 0.08, 15], [TOKAT1 + 0.4, 10], [28.1, 4], [TOKAT2, 4], [TOKAT2 + 0.08, -15], [TOKAT2 + 0.4, -10], [29.5, -6]],
        "egil": [[0, 0], [15.6, 0], [16.6, 9], [LAUGH0 - 0.1, 9], [LAUGH0 + 0.2, -6], [R3(LAUGH0 + 1.2), -3], [22.2, 2], [25.0, 0], [25.4, -3], [TOKAT1, -2],
                 [TOKAT1 + 0.1, 7], [TOKAT2 + 0.1, -7], [29.4, -4]],
        "nefes": [[0, 1.0], [LAUGH0, 2.4], [22.0, 1.0], [TOKAT1, 2.6]],
        # el jestleri: girerken ve yaklaşırken kollar yürüyüşte doğal sallanır (elLara/elRara dışında rig kolu)
        "elL": [[0, -90, -470], [4.3, -30, -650], [6.0, -30, -650], [6.4, -90, -480], [11.3, -90, -480], [16.6, -100, -520], [LAUGH0, -100, -520],
                [LAUGH0 + 0.25, -25, -720], [R3(LAUGH0 + 1.1), -25, -720], [R3(LAUGH0 + 1.4), -100, -520], [25.2, -100, -560],
                [TOKAT1, -100, -560], [TOKAT1 + 0.25, -45, -760], [TOKAT2 - 0.15, -45, -760], [TOKAT2, -90, -600], [29.5, -170, -920], [DUSUS, -190, -960]],
        "elR": [[0, 90, -470], [4.3, 90, -500], [6.0, 160, -470], [8.9, 160, -470], [9.3, 90, -500], [16.6, 130, -560], [17.2, 140, -620], [20.8, 130, -560],
                [25.2, 110, -480], [29.4, 110, -480], [29.6, 170, -920], [DUSUS, 190, -960]],
        "elLara": [[2.0, 15.6], [16.6, 99]], "elRara": [[2.0, 15.6], [16.6, 99]],
        "elPozL": [[0, "acik"], [4.3, "tutam"], [6.4, "acik"]], "elPozR": [[0, "acik"], [6.0, "tut"], [9.3, "acik"], [17.2, "isaret"], [20.8, "acik"]]}
# ================= kuşbakışı (yer / yerY): göğüsten yukarı; eller başın yanında; bir el yüzünü korur; baş ters yöne savrulur
YT, YB, YY, YEL = [], [], [], []
for i, t in enumerate(YUMRUK):
    sg = 1 if i % 2 == 0 else -1
    YT += [[R3(t - 0.01), YT[-1][1] if YT else 0], [R3(t + 0.06), 14 * sg], [R3(t + 0.45), 7 * sg]]
    YB += [[R3(t - 0.01), YB[-1][1] if YB else 0, 0.1, 0], [R3(t + 0.06), 0.8 * sg, 0.2, 0.55 * sg], [R3(t + 0.45), 0.45 * sg, 0.1, 0.3 * sg]]
    YY += [[R3(t - 0.01), 540, 2350, 1800], [R3(t + 0.05), 540, 2364, 1800], [R3(t + 0.3), 540, 2350, 1800]]
YAMUK = [[0, 0]] + [[R3(t + 0.05), round(0.28 * (i + 1), 2)] for i, t in enumerate(YUMRUK)] + [[SON, 1]]
ELIF_Y = {"id": "kacan724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 1.0, "hayalet": [[0, 1, 1, 1, 1, 1, 0.1, 1]],
          "konus": konus("kacan724"), "yamuk": YAMUK, "burunTers": [[0, 0], [CIT, 1]],
          "yer": [[0, 540, 2350, 1800]] + YY + [[38.7, 540, 2350, 1800], [CIT, 540, 2350, 1800], [CIT + 0.06, 540, 2362, 1800], [CIT + 0.3, 540, 2350, 1800]],
          "duygu": [[0, "dehset"], [YUMRUK[0], "aci"], [38.7, "aci"]],
          "goz": [[0, 0.2], [YUMRUK[0], 0.7], [38.7, 0.55], [39.6, 0.75], [40.0, 0.5], [CIT, 1], [CIT + 0.4, 0.6], [SON, 0.65]],
          "tilt": [[0, 0]] + YT + [[38.7, -6], [CIT, -6], [CIT + 0.06, 6], [CIT + 0.4, 2], [SON, 0]], "bak": [[0, 0, 0.1, 0]] + YB + [[38.7, 0.25, 0.2, 0.15]],
          # eller başın iki yanında yerde; ikinci-üçüncü yumruk arasında sağ el yüzünü korumaya kalkar, düşer; sonda burnunu düzeltmeye çalışır
          "elL": [[0, -235, -900]],
          "elR": [[0, 235, -900], [YUMRUK[1] + 0.35, 235, -900], [YUMRUK[1] + 0.6, 70, -770], [YUMRUK[2] - 0.05, 70, -770], [YUMRUK[2] + 0.15, 235, -900],
                  [39.2, 235, -900], [39.7, 25, -738], [39.85, 31, -742], [40.0, 24, -736], [40.15, 30, -741], [CIT, 25, -738], [CIT + 0.15, 235, -900]],
          "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"], [39.4, "tutam"], [CIT + 0.1, "acik"]], "nefes": [[0, 2.6], [38.7, 1.8]]}

# ================= KAVGA v3 (kullanıcı: "iç içe girmesinler, vuruşlar ve darbe tepkileri hissedilsin"): pencere [25.0, 30.4] yeniden kurulur
def degis(lst, t0, t1, yeni):
    """anahtar kare listesinde [t0, t1] aralığını yeni karelerle değiştirir"""
    kal = [k for k in lst if not (t0 <= k[0] <= t1)]
    return sorted(kal + [[R3(k[0]), *k[1:]] for k in yeni], key=lambda k: k[0])


T1, T2 = TOKAT1, TOKAT2
EX0, LX0 = 585, 1000                      # Ece solda, Elif sağda: aralarında boşluk (iç içe değil)
# --- ECE: her tokatta öne adım (hazırlıkta geri yaslanır), vuruşta gövde savrulur, sonra geri çekilir; sonra iki eliyle iterek atılır
ECE["yer"] = degis(ECE["yer"], 25.3, DUSUS, [
    [25.35, EX0, 1965, 1150], [T1 - 0.3, EX0, 1965, 1150], [T1 - 0.06, EX0 + 70, 1960, 1150], [T1 + 0.25, EX0 + 75, 1962, 1150], [T1 + 0.6, EX0 + 30, 1965, 1150],
    [T2 - 0.3, EX0 + 30, 1965, 1150], [T2 - 0.06, EX0 + 110, 1960, 1150], [T2 + 0.3, EX0 + 115, 1962, 1150], [29.3, EX0 + 90, 1965, 1150],
    [29.75, EX0 + 210, 1975, 1150], [DUSUS, 840, 2320, 1150]])
ECE["egil"] = degis(ECE["egil"], 25.3, DUSUS, [
    [25.35, 3], [T1 - 0.3, 2], [T1 - 0.12, -7], [T1 + 0.03, 12], [T1 + 0.35, 5], [T2 - 0.3, 4], [T2 - 0.12, -8], [T2 + 0.03, 13], [T2 + 0.35, 6],
    [29.3, 6], [29.75, 20], [DUSUS, 34]])
ECE["elR"] = degis(ECE["elR"], 25.3, DUSUS, [
    [25.35, 150, -470], [T1 - 0.3, 150, -470], [T1 - 0.13, 110, -860], [T1, 262, -728], [T1 + 0.1, 250, -560], [T1 + 0.45, 150, -470],
    [T2 - 0.3, 150, -470], [T2 - 0.13, 110, -860], [T2, 255, -728], [T2 + 0.1, 245, -560], [T2 + 0.45, 150, -470],
    [29.4, 150, -470], [29.75, 250, -660], [DUSUS, 260, -700]])
ECE["elL"] = degis(ECE["elL"], 25.3, DUSUS, [[25.35, -150, -470], [29.4, -150, -470], [29.75, 120, -640], [DUSUS, 140, -680]])
ECE["elPozR"] = [[0, "acik"], [0.6, "tut"], [4.3, "acik"], [22.6, "isaret"], [24.3, "acik"], [KALK, "tut"], [T1 - 0.15, "acik"], [T1 + 0.4, "tut"],
                 [T2 - 0.15, "acik"], [T2 + 0.4, "tut"], [29.5, "acik"], [35.2, "acik"], [37.55, "isaret"]]
ECE["elPozL"] = [[0, "acik"], [0.6, "tut"], [4.3, "acik"], [6.25, "tut"], [6.8, "acik"], [KALK, "tut"], [29.5, "acik"], [35.2, "acik"], [36.65, "tut"], [37.05, "acik"]]
ECE["duygu"] = degis(ECE["duygu"], 25.3, DUSUS, [[25.35, "ofkeli"], [T1 - 0.15, "kararli"], [T1 + 0.25, "ofkeli"], [T2 - 0.15, "kararli"], [T2 + 0.25, "ofkeli"],
                                                 [29.5, "kararli"]])
# --- ELİF: her darbede baş savrulur (+aşma), gövde ezilir ve yana sendeler, saç geç gelir (yay), yanakta tokat izi; ilkinden sonra eli yanağında
ELIF["yer"] = degis(ELIF["yer"], 25.3, DUSUS, [
    [25.4, LX0, 1980, 1150], [T1, LX0, 1980, 1150], [T1 + 0.07, LX0 + 55, 1975, 1150], [T1 + 0.3, LX0 + 70, 1980, 1150], [T1 + 0.6, LX0 + 60, 1980, 1150],
    [T2, LX0 + 60, 1980, 1150], [T2 + 0.07, LX0 + 120, 1975, 1150], [T2 + 0.35, LX0 + 140, 1985, 1150], [29.45, LX0 + 130, 1980, 1150],
    [29.8, LX0 + 150, 1990, 1150], [DUSUS, 1090, 2380, 1150]])
ELIF["ezil"] = [[0, 0], [T1, 0], [T1 + 0.04, 0.09], [T1 + 0.22, -0.02], [T1 + 0.4, 0], [T2, 0], [T2 + 0.04, 0.1], [T2 + 0.22, -0.02], [T2 + 0.4, 0],
                [29.75, 0], [29.8, 0.06], [30.0, 0]]
ELIF["tokatIz"] = [[0, 0], [T1, 0], [T1 + 0.1, 0.8], [T2, 0.8], [T2 + 0.1, 1]]
ELIF["tilt"] = degis(ELIF["tilt"], 25.3, DUSUS, [
    [25.4, 0], [T1, 0], [T1 + 0.07, 20], [T1 + 0.16, 14], [T1 + 0.5, 9], [T2 - 0.1, 7], [T2, 7], [T2 + 0.07, 24], [T2 + 0.18, 17], [T2 + 0.5, 12],
    [29.45, 10], [29.8, -10], [DUSUS, -14]])
ELIF["egil"] = degis(ELIF["egil"], 25.3, DUSUS, [
    [25.4, -3], [T1, -2], [T1 + 0.08, 11], [T1 + 0.4, 6], [T2, 6], [T2 + 0.08, 14], [T2 + 0.45, 8], [29.45, 6], [29.8, -12], [DUSUS, -16]])
ELIF["bak"] = degis(ELIF["bak"], 25.3, DUSUS, [
    [25.4, -0.6, 0.1, -0.4], [T1, -0.6, 0.1, -0.4], [T1 + 0.07, 0.9, 0.25, 0.65], [T1 + 0.5, 0.6, 0.2, 0.4], [T2 - 0.3, -0.55, 0.1, -0.4],
    [T2, -0.55, 0.1, -0.4], [T2 + 0.07, 0.95, 0.3, 0.7], [T2 + 0.5, 0.7, 0.25, 0.5], [29.45, -0.3, -0.2, -0.2], [29.8, -0.2, -0.5, -0.1]])
ELIF["gozSok"] = [[0, 0], [T1, 0], [T1 + 0.05, 0.7], [T1 + 0.6, 0.25], [T2, 0.25], [T2 + 0.05, 0.8], [29.45, 0.6], [29.8, 0.9]]
ELIF["goz"] = degis(ELIF["goz"], 25.3, DUSUS, [[25.4, 0], [T1, 0], [T1 + 0.03, 1], [T1 + 0.18, 0], [T2, 0], [T2 + 0.03, 1], [T2 + 0.2, 0], [DUSUS, 0]])
ELIF["elL"] = degis(ELIF["elL"], 25.0, DUSUS, [
    [25.2, -100, -560], [T1, -100, -560], [T1 + 0.08, -180, -600], [T1 + 0.3, -50, -745], [T2 - 0.05, -50, -745], [T2 + 0.06, -150, -640],
    [29.45, -140, -600], [29.75, -190, -940], [DUSUS, -200, -980]])
ELIF["elR"] = degis(ELIF["elR"], 25.0, DUSUS, [
    [25.2, 110, -480], [T1, 110, -480], [T1 + 0.08, 200, -560], [T1 + 0.4, 130, -500], [T2, 130, -500], [T2 + 0.08, 220, -600], [29.45, 160, -540],
    [29.75, 190, -940], [DUSUS, 200, -980]])
ELIF["yat"] = [[0, 0], [29.7, 0], [29.95, 20], [DUSUS, 58], [35.19, 58], [35.2, -90], [SON, -90]]
ELIF["duygu"] = degis(ELIF["duygu"], 25.3, DUSUS, [[25.4, "ofkeli"], [T1, "sok"], [T1 + 0.4, "aci"], [T2, "sok"], [T2 + 0.4, "aci"], [29.5, "dehset"]])
# --- kuşbakışı: her yumrukta yüz ezilir, eller zıplar, gözler sıkılır
YZ, YG2 = [[0, 0]], [[0, 0.2]]
for i, t in enumerate(YUMRUK):
    YZ += [[R3(t - 0.01), 0], [R3(t + 0.03), 0.07 + (0.03 if i == 3 else 0)], [R3(t + 0.2), -0.015], [R3(t + 0.35), 0]]
    YG2 += [[R3(t - 0.01), 0.6], [R3(t + 0.02), 1], [R3(t + 0.3), 0.7]]
ELIF_Y["ezil"] = YZ + [[CIT, 0], [CIT + 0.04, 0.05], [CIT + 0.25, 0]]
ELIF_Y["goz"] = YG2 + [[38.7, 0.55], [39.6, 0.75], [40.0, 0.5], [CIT, 1], [CIT + 0.4, 0.6], [SON, 0.65]]
EL_ZIP = []
for i, t in enumerate(YUMRUK):
    EL_ZIP += [[R3(t - 0.01), -235, -900], [R3(t + 0.04), -250, -840], [R3(t + 0.3), -235, -900]]
ELIF_Y["elL"] = [[0, -235, -900]] + EL_ZIP
# tekme: Elif'in gövdesi ezilir, kayar
ELIF["ezil"] += [[R3(TEKME + 0.1), 0], [R3(TEKME + 0.14), 0.08], [R3(TEKME + 0.35), 0]]

KO = {"ece": ECE, "anne": ANNE, "elif": ELIF}
KAR = {v: KO for v in ("oda", "odaE", "odaA", "odaL", "kavga")}
KAR["yer"] = {"elif": ELIF_Y}
KAR["yerY"] = {"elif": ELIF_Y}
VUR = [TOKAT1, TOKAT2, DUSUS] + YUMRUK + [R3(TEKME + 0.12)]

# monitör: normalde 0,96 sn; Elif girince ve Ece öfkelenirken hızlanır
BIP, t = [], 0.0
while t < SON:
    BIP.append(R3(t))
    t += 0.5 if (0.6 < t < 3.5 or 17.5 < t < 24.9) else 0.96
ORTAK = {"kurgu": KUR, "cam": CAM, "kar": KAR, "gren": [[0, 0.05]], "koltukX": 40, "anneKalk": ANNE_KALK + 0.45, "anneOnde": ANNE_KALK + 0.45, "huzme": 0.45,
         "titre": {"oda": 1.0, "odaE": 0.9, "odaA": 1.0, "odaL": 0.9, "kavga": 1.6, "yer": 1.4, "yerY": 0.8},
         "sabah": [[0, 1]], "kapiIsik": [[0, 0.9], [0.9, 0.9], [1.7, 0], [14.2, 0], [14.4, 0.7], [KLIK - 0.1, 0.7], [KLIK, 0]],
         "yorgan": [[0, 1150], [0.45, 1150], [0.65, 1010], [3.5, 1030], [4.3, 1100], [24.5, 1100], [24.95, 1500]], "eceYatak": 0, "eceKalk": KALK,
         "telKomodin": [[0, "ters"]], "telYorgan": [[0, 0, 600, 1335, -14]], "bipler": BIP, "torbaSal": [[0, 0]], "hortumX": [[0, 790]], "hortumY": [[0, 1240]],
         "soguk3": [[0, 0], [25.0, 0], [26.4, 0.5], [DUSUS, 0.5], [35.2, 0.3]],
         "vur": VUR, "yumruk": YUMRUK, "eceOnde": [26.9, 29.6],
         "tekme": [[0, 0], [TEKME - 0.22, 0], [TEKME + 0.12, 1], [TEKME + 0.32, 0.75], [TEKME + 0.55, 0]],
         "tekmeK": [612, 1655, 612, 1960, 735, 1840]}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/oda_tonu", 0.12, sure=SON), E(0, "ortam/kus_sesleri", 0.06, sure=SON), E(0, "ortam/sehir", 0.04, sure=SON),
       E(0, "kapi_acilma", 0.4), E(0.1, "ayak_sesleri", 0.35, sure=1.5),
       E(0.5, "b12s_nefes_ver", 0.3), E(0.6, "kumas_dus", 0.3), E(6.3, "b12s_nefes_ver", 0.15),
       E(ANNE_KALK, "kumas_dus", 0.25), E(ANNE_KALK + 0.6, "ayak_sesleri", 0.25, sure=1.5), E(KLIK - 0.05, "kapi_kapanma", 0.4),
       E(15.6, "ayak_sesleri", 0.3, sure=1.0),
       E(24.5, "kumas_dus", 0.5), E(24.95, "b12s_nefes_ver", 0.35), E(25.0, "b10e_donusum", 0.6),
       E(TOKAT1 - 0.12, "whoosh", 0.4), E(TOKAT1, "b13p3_tokat", 1.0), E(TOKAT1, "tokat", 0.5),
       E(TOKAT2 - 0.11, "whoosh", 0.4), E(TOKAT2, "b13p3_tokat", 1.0), E(TOKAT2, "tokat", 0.55),
       E(29.4, "el_whoosh_kay", 0.45), E(DUSUS, "b13p3_dusus", 1.0), E(DUSUS + 0.04, "korku_vurus", 0.4),
       E(35.3, "b12s_nefes_ver", 0.5), E(35.9, "b12s_nefes_ver", 0.45), E(36.35, "kumas_dus", 0.2), E(36.7, "kumas_dus", 0.2),
       E(TEKME - 0.1, "whoosh", 0.35), E(TEKME + 0.12, "b10e_tekme", 0.9), E(TEKME + 0.12, "b13p3_yumruk", 0.7),
       E(CIT, "b12p2_tik", 0.9), E(CIT, "b10p2_mandal_tik", 0.5)]
for i, t in enumerate(YUMRUK):
    SFX += [E(t - 0.13, "whoosh", 0.28 + (0.1 if i == 3 else 0)), E(t, "b13p3_yumruk", 1.0), E(t + 0.01, "korku_vurus", 0.3 + (0.15 if i == 3 else 0.05 * (i % 2)))]
for b in BIP:
    if b < 24.9:
        SFX.append(E(b, "b12p3s_bip", 0.012 if (0.6 < b < 3.5 or 17.5 < b < 24.9) else 0.008))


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
    print(f"toplam {SON} sn; vuruş {len(beats)}; tokat {TOKAT1}/{TOKAT2}; yumruk {YUMRUK}; çıt {CIT}")
