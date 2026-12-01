"""7/24 Bölüm 11 (yeni; dosyalar 724-12-*), Parça 4 (+1 dk; kullanıcının metni AYNEN: bolumler.md "Parça 4"; doğaçlama serbest).
Plan: docs/diziler/724/b11-p4-senarist.md (+ kullanıcı kararları). Akış: gözetim odası (03:41, Ece uyuyamamış; perdeye bakar, halka kıpırtısız)
-> serum, lavabo ihtiyacı -> annenin elinden elini yavaşça çeker (anne kıpırdanır, Ece donar) -> karanlık kapı aralığından koridora (FPS)
-> gece modu koridor (lambaların yarısı sönük, cilalı zemin, uzak solunum cihazı/öksürük, ıslak zemin levhası, serum askısının tekeri)
-> baş dönmesi, tırabzana tutunur -> hemşire masası (sola döner): "Daha iyi misin?" / "Evet... sanırım." / [doğaçlama] "Lavabo ilerde,
sağda. Yer ıslak, dikkat et." -> panelde alarm, hemşire koşarak gider -> karanlık aralıktan geçiş -> sağda WC (kapı altından sarı ışık),
karşısında 312 -> eli WC kolunda, sessizlik -> 312'den yaşlı kadın: "Yardım edin!" (baş sola savrulur) -> kırmızı çağrı lambası,
boş masada zil -> zayıf "Yardım edin..." -> yarım adım, eli 312'nin koluna uzanır, yarı yolda durur -> donar, solar -> seçim kartı.
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-12-p4"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-12-p4-ses/manifest.json"))
SEC = {"H1": "A_01", "E1": "A_11", "H2": "A_05", "Y1": "A_08", "Y2": "A_10"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"H1": "hemsire724", "E1": "ece_sivil", "H2": "hemsire724", "Y1": "yasli724", "Y2": "yasli724"}
LABEL = {"H1": "HEMŞİRE", "E1": "ECE", "H2": "HEMŞİRE", "Y1": "İÇERİDEN", "Y2": "İÇERİDEN"}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"H1": 17.4, "E1": 18.85, "H2": 21.25, "Y1": 31.4, "Y2": 35.0}
L = {r: fr(v - VF) for r, v in BAS.items()}
T_ODA, T_KOR, T_MASA, T_KOR2, T_DON, T_KART, SON = 0.0, 6.7, 17.1, 24.8, 39.2, 39.6, 44.6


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


KUR = [[0, "uyanis"], [T_KOR, "koridor"], [T_MASA, "masa"], [T_KOR2, "koridor"]]
Y1_SOZ = R3(L["Y1"] + VF + TAKE["Y1"]["words"][0]["start"])     # "Yardım" başlangıcı

# ================= ODA (2D, ayak ucundan): Ece uyanık oturur; anne koltukta elini tutarak uyur
BIP = [R3(0.3 + i * 0.93) for i in range(8)]
ECE_O = {"id": "ece_hasta724", "yay": 1, "dogalKol": True, "onKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]],
         "yer": [[0, 528, 1750, 1150], [5.6, 528, 1750, 1150], [6.5, 545, 1738, 1150]],
         "duygu": [[0, "yorgun"], [3.8, "korkmus"], [4.6, "yorgun"]], "nefes": [[0, 1.4], [3.85, 0.25], [4.5, 0.25], [4.7, 2.2], [5.6, 1.6]],
         "gozSok": [[0, 0], [3.8, 0], [3.9, 0.45], [4.5, 0.4], [4.7, 0]],
         "bak": [[0, 0.88, 0.05, 0.57], [1.2, 0.88, 0.05, 0.57], [1.6, 0.55, -0.6, 0.35], [2.2, 0.5, -0.6, 0.32], [2.5, -0.6, 0.55, -0.4],
                 [3.8, -0.6, 0.55, -0.4], [3.9, -0.85, 0.25, -0.6], [4.6, -0.8, 0.3, -0.55], [4.9, -0.5, 0.6, -0.35], [5.5, -0.9, -0.05, -0.62], [7, -0.9, -0.05, -0.62]],
         "tilt": [[0, -8], [1.4, -8], [1.8, 2], [2.6, 6], [3.9, 2], [5.5, -4]],
         "elL": [[0, 232, 1314], [2.6, 232, 1314], [3.3, 255, 1305], [3.8, 270, 1298], [4.5, 270, 1298], [5.1, 350, 1280], [5.6, 450, 1290]],
         "elR": [[0, 690, 1300], [1.7, 690, 1300], [2.0, 600, 1270], [2.4, 600, 1270], [2.7, 690, 1300]],
         "elPozL": [[0, "tut"], [5.1, "acik"]], "elPozR": [[0, "tut"], [1.7, "acik"], [2.7, "tut"]], "egil": [[0, 0], [5.6, 0], [6.5, 6]]}
ANNE_O = {"id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "oje": "#e8b8a0", "yer": [[0, 50, 2120, 1180]], "otur": [[0, 99]],
          "goz": [[0, 1]], "duygu": [[0, "notr"]], "nefes": [[0, 0.8], [3.8, 1.8], [4.8, 0.8]], "kirpmaz": [[0, 99]],
          "tilt": [[0, 16], [3.8, 16], [4.05, 9], [4.5, 13], [5.0, 15]], "bak": [[0, 0.1, 0.6, 0.05]],
          "elL": [[0, 10, 1500]], "elR": [[0, 210, 1318], [3.3, 210, 1318], [3.8, 222, 1318], [4.05, 212, 1326], [5.1, 210, 1326], [5.6, 196, 1350]],
          "elPozL": [[0, "acik"]], "elPozR": [[0, "tut"]]}
ODC = [[0, 450, 1130, 1.08], [1.5, 460, 1110, 1.12]]
kesme(ODC, 1.5, (560, 940, 1.5), (560, 930, 1.55), 2.6)              # serum torbası, karnına el
kesme(ODC, 2.6, (300, 1190, 1.45), (310, 1195, 1.5), 5.3)            # eller: yavaşça çeker; anne kıpırdanır, Ece donar
kesme(ODC, 5.3, (520, 1010, 1.4), (520, 1000, 1.45), T_KOR)          # kapıya bakar, kalkar

# ================= KORİDOR (FPS)
KZ = [[T_KOR, -0.9], [7.6, 0.0], [12.3, 5.5], [12.6, 5.7], [13.7, 5.75], [16.3, 10.9], [T_MASA, 11.2],
      [T_KOR2, 11.2], [25.4, 11.5], [30.6, 17.2], [31.2, 17.3], [36.9, 17.3], [37.5, 17.52], [SON, 17.52]]
YAW = [[T_KOR, 0], [12.5, 0], [12.9, -22], [13.6, -22], [14.0, 0], [15.9, 0], [T_MASA, -50], [T_KOR2, -50], [25.4, -4], [30.4, 0], [31.2, 58],
       [33.42, 58], [33.85, -62], [SON, -62]]
KX = [[T_KOR, 0.15], [12.3, -0.2], [13.7, -0.25], [16.3, -0.35], [T_KOR2, -0.35], [26.5, 0.1], [30.6, 0.25], [31.2, 0.45], [SON, 0.45]]
BAS_DON = [[T_KOR, 0], [12.4, 0], [12.8, 1], [13.4, 0.7], [14.0, 0]]
CAGRI = [[0, 0], [34.6, 0], [34.62, 1]]


def kol_ekran():
    """312'nin kapı kolunun ekran konumu (KoridorFPS ile aynı izdüşüm)"""
    W, ZEM = 1.3, 1.6
    X, Y, Z = -W + 0.005 + 0.05, ZEM - 1.0, 18.4 + 1.15 - 0.12
    cz, cx, yaw = 17.52, 0.45, math.radians(-62)
    dx, dz = X - cx, Z - cz
    xr, zr = dx * math.cos(yaw) - dz * math.sin(yaw), dx * math.sin(yaw) + dz * math.cos(yaw)
    return 540 + xr * 860 / zr, 900 + Y * 860 / zr


KX_EK, KY_EK = kol_ekran()
UZAN = [[0, 0, 200, 2000], [36.8, 0, 200, 2000], [37.2, 1, 360, 1640], [38.2, 1, R3(KX_EK - 150), R3(KY_EK + 120)], [38.8, 1, R3(KX_EK - 70), R3(KY_EK + 60)], [SON, 1, R3(KX_EK - 70), R3(KY_EK + 60)]]

# ================= HEMŞİRE: koridorda masanın arkasında görünür (başı eğik, bulmaca), Ece yaklaşınca başını kaldırır; masada konuşur, alarma koşar
HEMK = {"id": "hemsire724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True,
        # bulmaca çözüyor (kalem elinde, küçük yazı hareketi) -> teker gıcırtısını duyar: önce gözleri, sonra başı kalkar; kaygılı bakar, dikleşir
        "duygu": [[0, "okuma"], [14.8, "notr"], [15.3, "saskin"], [15.75, "uzgun"]], "goz": [[0, 0.35], [14.8, 0.35], [15.0, 0]],
        "gozSok": [[0, 0], [15.25, 0], [15.35, 0.35], [15.8, 0.1]],
        "bak": [[0, -0.1, 0.75, -0.05], [14.8, -0.1, 0.75, -0.05], [15.0, -0.45, 0.35, -0.1], [15.35, -0.65, 0.05, -0.48], [16.6, -0.6, 0.0, -0.45]],
        "tilt": [[0, 9], [14.9, 9], [15.4, 2], [16.2, 4]], "egil": [[0, 6], [15.2, 6], [15.6, 0]],
        "elL": [[0, -100, -510]],
        "elR": [[0, 70, -505], [0.4, 90, -500], [0.8, 70, -508], [1.2, 92, -502], [1.6, 70, -505], [14.6, 86, -503], [15.0, 80, -505], [15.4, 100, -540]],
        "tutR": [[0, "kalem"]], "elPozL": [[0, "acik"]], "elPozR": [[0, "tut"]]}
HEM = {"id": "hemsire724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True,
       "yer": [[0, 560, 1660, 1100], [23.55, 560, 1660, 1100], [24.8, 1450, 1640, 1100]], "yuru": [[23.6, 24.8]],
       # kaygılı soru (öne eğilir, başı yana) -> dinler, iki kez başını sallar, gözü serum torbasına kayar -> sağı gösterir (lavabo)
       # -> alarm: başı panele savrulur, irkilir -> "dikkat et" derken kalkar, hızlı yürür, bir kez dönüp bakar
       "duygu": [[0, "notr"], [20.0, "dusunceli"], [20.7, "notr"], [22.62, "saskin"], [22.95, "kararli"], [23.2, "uzgun"], [23.6, "kararli"]],
       "gozSok": [[0, 0], [22.6, 0], [22.68, 0.55], [23.1, 0.2], [23.5, 0]],
       "egil": [[0, 0], [17.2, 0], [17.6, 6], [18.8, 6], [19.1, 3], [21.2, 3], [21.5, 1], [22.6, 1], [22.7, -2], [23.4, 0]],
       "bak": [[0, 0.0, 0.0, 0.0], [17.1, 0.0, 0.02, 0.0], [19.9, 0.0, 0.02, 0.0], [20.1, 0.45, -0.6, 0.3], [20.6, 0.45, -0.6, 0.3], [20.8, 0.0, 0.02, 0.0],
               [21.55, 0.0, 0.0, 0.0], [21.75, 0.75, 0.05, 0.55], [22.3, 0.75, 0.05, 0.55], [22.45, 0.0, 0.0, 0.0], [22.62, 0.0, 0.0, 0.0], [22.72, 0.8, -0.4, 0.6],
               [23.15, 0.8, -0.4, 0.6], [23.3, 0.1, 0.0, 0.05], [23.6, 0.85, 0.0, 0.62], [24.15, 0.85, 0.0, 0.62], [24.3, -0.55, 0.0, -0.4], [24.55, 0.85, 0.0, 0.62]],
       "tilt": [[0, 2], [17.4, 2], [17.8, 8], [18.7, 7], [19.2, 2], [19.4, 7], [19.6, 2], [19.8, 7], [20.0, 3], [21.2, 4], [22.7, -5], [23.2, 2], [23.6, 0]],
       "elL": [[0, -110, -505], [22.75, -110, -505], [23.1, -150, -470], [23.55, -150, -430]],
       "elR": [[0, 110, -500], [17.4, 110, -500], [17.9, 135, -530], [18.6, 135, -530], [18.9, 110, -500], [21.5, 110, -500], [21.85, 330, -650], [22.35, 330, -650],
               [22.6, 120, -510], [23.1, 160, -470], [23.55, 150, -430]],
       "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"], [21.6, "isaret"], [22.45, "acik"]], "konus": konus(["H1", "H2"])}
MSC = [[T_MASA, 560, 1120, 1.04], [T_KOR2, 575, 1110, 1.08]]

ORTAK = {"kurgu": KUR, "cam": {"uyanis": ODC, "koridor": [[T_KOR, 540, 960, 1.0]], "masa": MSC},
         "titre": {"uyanis": 1.2, "koridor": 1.2, "masa": 2.0}, "roll": {"masa": [[T_MASA, -1.2], [T_KOR2, -0.6]]},
         "bipler3": BIP, "ritimDur": [999, 999], "anneArka": 99, "anneEl": [[0, 0]], "sariAlarm": [[0, 0]], "annoBattaniye": [[0, 50, 1520, 1]],
         "serumUc": [[0, 690, 1290]],
         "kz": KZ, "yaw": YAW, "kx": KX, "basDon": BAS_DON, "tirabzanEl": [[0, 0]],
         "wcEl": [[0, 0], [31.0, 0], [31.35, 1], [33.4, 1], [33.6, 0]], "wcKol": [[0, 0], [32.7, 0], [33.1, 0.35], [33.4, 0.35], [33.44, 0]],
         "kolaUzan": UZAN, "cagriLamba": CAGRI, "hemsireVar": [[0, 1], [24.79, 1], [24.8, 0]], "panelAlarm": [[0, 0], [22.6, 0], [22.62, 1]],
         "dondur": T_DON, "solgun4": [[0, 0], [T_DON, 0], [T_DON + 0.5, 1]], "kart": T_KART,
         "gren": [[0, 0.07], [SON, 0.07]],
         "karart": [[0, 0], [6.5, 0], [6.68, 1], [6.8, 1], [7.2, 0]],
         "kar": {"uyanis": {"ece": ECE_O, "anne": ANNE_O}, "koridor": {"hem": HEMK}, "masa": {"hem": HEM}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/oda_tonu", 0.14, sure=T_KOR), E(0, "ortam/hastane", 0.05, sure=T_KOR),
       E(0, "b12p3s_bip", 0.2, sure=T_KOR),
       E(0.2, "b12p3s_uyku_nefes", 0.26, sure=6.4),
       E(3.8, "b12p3s_anne_nefes", 0.4), E(4.7, "b12s_nefes_ver", 0.3),
       E(5.6, "b12p3s_kumas", 0.35), E(6.3, "b12p3s_gicirti", 0.25),
       *[E(T_KOR + i * 9.6, "b12p4_koridor", 0.42, sure=9.8, zarf=[[0, 0], [0.3, 1], [9.5, 1], [9.8, 0]]) for i in range(4)],
       E(T_KOR, "ortam/b8_floresan", 0.07, sure=R3(T_DON - T_KOR)),
       E(7.4, "b12p4_yuruyus", 0.5, sure=5.0), E(12.7, "b12p3s_titrek_nefes", 0.42), E(13.8, "b12p4_yuruyus", 0.5, sure=3.2),
       E(25.2, "b12p4_yuruyus", 0.5, sure=5.6),
       E(22.6, "b11_alarm_bip", 0.32, sure=2.4), E(23.6, "b12p3s_hemsire_adim", 0.5),
       E(31.2, "b10p2_mandal_tik", 0.35), E(33.44, "b10p2_mandal_tik", 0.55),
       E(33.5, "whoosh", 0.18), E(33.9, "b12p3s_titrek_nefes", 0.4),
       E(34.6, "b12p2_tik", 0.5), E(34.8, "b12p4_cagri", 0.32, sure=4.9), E(39.7, "b12p4_cagri", 0.16, sure=4.9, zarf=[[0, 1], [4.4, 1], [4.9, 0]]),
       E(36.9, "b12s_nefes_ver", 0.3),
       E(T_KART, "whoosh", 0.12)]


def bolumler():
    sin = sorted(set([0.0, SON, T_KOR, T_MASA, T_KOR2] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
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
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Gece koridoru", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 4", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; Y1 söz {Y1_SOZ}; kol ekran {KX_EK:.0f},{KY_EK:.0f}")
