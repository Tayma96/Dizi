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


BAS = {"H1": 27.6, "E1": 29.25, "H2": 31.75, "Y1": 46.6, "Y2": 50.85}
L = {r: fr(v - VF) for r, v in BAS.items()}
T_ODA, T_KOR, T_MASA, T_KOR2, T_DON, T_KART, SON = 0.0, 11.0, 27.0, 35.4, 55.0, 55.5, 60.5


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
BIP = [R3(0.3 + i * 0.93) for i in range(12)]
ECE_O = {"id": "ece_hasta724", "yay": 1, "dogalKol": True, "onKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]],
         "yer": [[0, 528, 1750, 1150], [9.6, 528, 1750, 1150], [10.4, 540, 1740, 1150]],
         "duygu": [[0, "yorgun"], [6.2, "korkmus"], [8.3, "yorgun"]], "nefes": [[0, 1.4], [7.25, 0.25], [8.1, 0.25], [8.4, 2.2], [9.4, 1.4]],
         "gozSok": [[0, 0], [7.2, 0], [7.3, 0.45], [8.1, 0.4], [8.4, 0]],
         "bak": [[0, 0.88, 0.05, 0.57], [2.6, 0.88, 0.05, 0.57], [3.3, 0.55, -0.6, 0.35], [4.4, 0.5, -0.6, 0.32], [4.9, 0.1, 0.6, 0.05], [5.6, -0.6, 0.55, -0.4],
                 [7.2, -0.6, 0.55, -0.4], [7.3, -0.85, 0.25, -0.6], [8.2, -0.8, 0.3, -0.55], [8.6, -0.5, 0.6, -0.35], [9.6, -0.9, -0.05, -0.62], [11, -0.9, -0.05, -0.62]],
         "tilt": [[0, -8], [3.0, -8], [3.6, 2], [5.4, 6], [7.3, 2], [9.6, -4]],
         "elL": [[0, 232, 1314], [5.8, 232, 1314], [6.6, 255, 1305], [7.2, 280, 1295], [8.1, 280, 1295], [8.9, 350, 1280], [9.4, 450, 1290]],
         "elR": [[0, 690, 1300], [4.6, 690, 1300], [5.0, 600, 1270], [5.6, 600, 1270], [6.0, 690, 1300]],
         "elPozL": [[0, "tut"], [8.9, "acik"]], "elPozR": [[0, "tut"], [4.6, "acik"], [6.0, "tut"]], "egil": [[0, 0], [9.6, 0], [10.4, 6]]}
ANNE_O = {"id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "oje": "#e8b8a0", "yer": [[0, 50, 2120, 1180]], "otur": [[0, 99]],
          "goz": [[0, 1]], "duygu": [[0, "notr"]], "nefes": [[0, 0.8], [7.2, 1.8], [8.2, 0.8]], "kirpmaz": [[0, 99]],
          "tilt": [[0, 16], [7.2, 16], [7.45, 9], [7.9, 13], [8.4, 15]], "bak": [[0, 0.1, 0.6, 0.05]],
          "elL": [[0, 10, 1500]], "elR": [[0, 210, 1318], [6.6, 210, 1318], [7.2, 222, 1318], [7.45, 212, 1326], [8.9, 210, 1326], [9.4, 196, 1350]],
          "elPozL": [[0, "acik"]], "elPozR": [[0, "tut"]]}
ODC = [[0, 440, 1160, 1.02], [3.0, 450, 1120, 1.08]]
kesme(ODC, 3.0, (560, 930, 1.55), (560, 920, 1.62), 5.6)             # serum torbasına bakış, karnına el
kesme(ODC, 5.6, (300, 1190, 1.45), (310, 1195, 1.5), 9.5)            # eller: yavaşça çeker; anne kıpırdanır, Ece donar
kesme(ODC, 9.5, (520, 1010, 1.4), (520, 1000, 1.45), T_KOR)          # kapıya bakar, kalkmaya hazırlanır

# ================= KORİDOR (FPS)
KZ = [[T_KOR, -0.9], [12.1, 0.0], [22.0, 7.5], [22.4, 7.6], [24.6, 7.62], [26.7, 11.2], [27.0, 11.3],
      [T_KOR2, 11.3], [36.3, 11.6], [44.6, 21.0], [45.6, 21.3], [52.0, 21.3], [52.6, 21.52], [SON, 21.52]]
YAW = [[T_KOR, 0], [21.9, 0], [22.5, -30], [24.4, -30], [25.0, 0], [25.9, 0], [27.0, -50], [T_KOR2, -50], [36.3, -4], [44.6, 0], [45.6, 58], [48.6, 58], [48.72, 58], [49.15, -62], [SON, -62]]
KX = [[T_KOR, 0.15], [22.0, -0.2], [24.6, -0.25], [26.7, -0.35], [T_KOR2, -0.35], [37.5, 0.1], [44.6, 0.25], [45.6, 0.45], [SON, 0.45]]
BAS_DON = [[T_KOR, 0], [21.9, 0], [22.5, 1], [23.8, 0.8], [24.6, 0]]
CAGRI = [[0, 0], [50.0, 0], [50.02, 1]]


def kol_ekran():
    """312'nin kapı kolunun 54.4'teki ekran konumu (KoridorFPS ile aynı izdüşüm)"""
    W, ZEM = 1.3, 1.6
    X, Y, Z = -W + 0.005 + 0.05, ZEM - 1.0, 22.4 + 1.15 - 0.12
    cz, cx, yaw = 21.52, 0.45, math.radians(-62)
    dx, dz = X - cx, Z - cz
    xr, zr = dx * math.cos(yaw) - dz * math.sin(yaw), dx * math.sin(yaw) + dz * math.cos(yaw)
    return 540 + xr * 860 / zr, 900 + Y * 860 / zr


KX_EK, KY_EK = kol_ekran()
UZAN = [[0, 0, 160, 2100], [52.2, 0, 160, 2100], [52.5, 1, 260, 1800], [53.6, 1, R3(KX_EK - 150), R3(KY_EK + 120)], [54.4, 1, R3(KX_EK - 70), R3(KY_EK + 60)], [SON, 1, R3(KX_EK - 70), R3(KY_EK + 60)]]

# ================= HEMŞİRE MASASI
HEM = {"id": "hemsire724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "yer": [[0, 560, 1660, 1100], [33.85, 560, 1660, 1100], [35.3, 1500, 1640, 1100]],
       "otur": [[0, 33.6]], "yuru": [[33.85, 35.3]], "duygu": [[0, "yorgun"], [27.5, "notr"], [32.6, "saskin"], [33.0, "kararli"]],
       "bak": [[0, -0.4, 0.55, -0.3], [27.25, -0.4, 0.55, -0.3], [27.5, 0.0, 0.0, 0.0], [32.55, 0.0, 0.0, 0.0], [32.75, 0.75, -0.35, 0.55], [33.6, 0.85, 0.0, 0.6]],
       "tilt": [[0, 6], [27.5, 0], [29.6, 4], [31.5, 0], [32.75, -4]],
       "elL": [[0, -110, -505], [32.6, -110, -505], [33.0, -150, -470], [33.6, -150, -430]], "elR": [[0, 110, -500], [29.8, 110, -500], [30.2, 120, -560], [30.8, 110, -500], [32.6, 110, -500], [33.0, 160, -470], [33.6, 150, -430]],
       "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "konus": konus(["H1", "H2"])}
MSC = [[T_MASA, 560, 1120, 1.04], [T_KOR2, 575, 1110, 1.08]]

ORTAK = {"kurgu": KUR, "cam": {"uyanis": ODC, "koridor": [[T_KOR, 540, 960, 1.0]], "masa": MSC},
         "titre": {"uyanis": 1.2, "koridor": 1.4, "masa": 2.2}, "roll": {"masa": [[T_MASA, -1.2], [T_KOR2, -0.6]]},
         "bipler3": BIP, "ritimDur": [999, 999], "anneArka": 99, "anneEl": [[0, 0]], "sariAlarm": [[0, 0]], "annoBattaniye": [[0, 50, 1520, 1]],
         "serumUc": [[0, 690, 1290]],
         "kz": KZ, "yaw": YAW, "kx": KX, "basDon": BAS_DON, "tirabzanEl": [[0, 0]],
         "wcEl": [[0, 0], [45.6, 0], [45.95, 1], [48.62, 1], [48.85, 0]], "wcKol": [[0, 0], [47.9, 0], [48.3, 0.35], [48.62, 0.35], [48.66, 0]],
         "kolaUzan": UZAN, "cagriLamba": CAGRI, "hemsireVar": [[0, 1], [T_KOR2, 0]], "panelAlarm": [[0, 0], [32.5, 0], [32.52, 1]],
         "dondur": T_DON, "solgun4": [[0, 0], [T_DON, 0], [T_DON + 0.6, 1]], "kart": T_KART,
         "gren": [[0, 0.07], [SON, 0.07]],
         "karart": [[0, 0], [10.78, 0], [10.98, 1], [11.12, 1], [11.6, 0]],
         "kar": {"uyanis": {"ece": ECE_O, "anne": ANNE_O}, "masa": {"hem": HEM}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/oda_tonu", 0.14, sure=T_KOR), E(0, "ortam/hastane", 0.05, sure=T_KOR),
       E(0, "b12p3s_bip", 0.2, sure=T_KOR),
       E(0.2, "b12p3s_uyku_nefes", 0.26, sure=10.5),
       E(7.2, "b12p3s_anne_nefes", 0.4), E(8.15, "b12s_nefes_ver", 0.3),
       E(9.7, "b12p3s_kumas", 0.35), E(10.6, "b12p3s_gicirti", 0.25),
       # koridor ortamı (döngü)
       *[E(T_KOR + i * 9.6, "b12p4_koridor", 0.42, sure=9.8, zarf=[[0, 0], [0.3, 1], [9.5, 1], [9.8, 0]]) for i in range(5)],
       E(T_KOR, "ortam/b8_floresan", 0.07, sure=R3(T_DON - T_KOR)),
       # yürüyüş: terlik + serum askısının tekeri
       E(11.9, "b12p4_yuruyus", 0.5, sure=5.8), E(17.6, "b12p4_yuruyus", 0.5, sure=4.4),
       E(22.15, "b12p3s_titrek_nefes", 0.45), E(24.7, "b12p4_yuruyus", 0.45, sure=2.3),
       E(36.0, "b12p4_yuruyus", 0.5, sure=5.8), E(41.7, "b12p4_yuruyus", 0.5, sure=3.0),
       # masa: alarm, hemşire koşarak uzaklaşır
       E(32.5, "b11_alarm_bip", 0.32, sure=2.8), E(33.9, "b12p3s_hemsire_adim", 0.5),
       # kapılar
       E(45.9, "b10p2_mandal_tik", 0.35), E(48.66, "b10p2_mandal_tik", 0.55),
       E(48.75, "whoosh", 0.18), E(49.2, "b12p3s_titrek_nefes", 0.4),
       E(50.0, "b12p2_tik", 0.5), E(50.2, "b12p4_cagri", 0.32, sure=4.9), E(55.1, "b12p4_cagri", 0.16, sure=4.9, zarf=[[0, 1], [4.4, 1], [4.9, 0]]),
       E(52.3, "b12s_nefes_ver", 0.3),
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
