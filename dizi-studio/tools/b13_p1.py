"""7/24 Bölüm 12 (final; dosyalar 724-13-*), Parça 1 (kullanıcının metni AYNEN: bolumler.md "Bölüm 12, Parça 1"; doğaçlama serbest).
Çekim metni: docs/diziler/724/b12-p1-senarist.md (v2 + kullanıcı düzeltmeleri: "burda da mı rahat yok" ECE; adam hiç konuşmaz, ürkütücü;
"Girseydim keşke" yok; Ece öğürür).
Akış: B11 son FPS karesi çözülür + damga "SİZ SEÇTİNİZ · B · GİRMESİN", el koldan çekilir -> 2D koridor: Ece kameraya "Siz dediniz ha..."
-> 312'den zayıf "Yardım edin..." -> "Yok yok, ben almıyım, sağ ol." -> WC: askı önce kabine, teker takılır, kaldırır, girer, kilit DOLU
-> kabin: ıkınma, tiz osuruk, "Hı-hı.", "Kapı." -> dış kapı gıcırdar, sürünen adımlar -> kapı altı: kunduralar durur (2 sn)
-> "Ee ebenin ağı, artık burda da mı rahat yok?" -> cevap yok; kemer, fermuar, pantolon bileklere -> "Yok... yapmaz..." -> ıslak ses
(kamera yüzde) -> kapı altından damlalar, terlikler havaya -> "Iğğğğhhh!" -> "Öğğh!" -> pantolon çekilir, koşar, kapı çarpar (musluk YOK)
-> "Pislik be! Pislik! Pislik! Elini de yıkamadı!"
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
SEC = {"E1": "A_01", "E2": "A_04", "HH": "A_05", "KP": "A_06", "EE": "A_07", "YP": "A_09", "IG": "A_10", "OG": "A_11", "PS": "A_14"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
TAKE["Y2"] = dict(MS11["A_10"])          # B11'in zayıf "Yardım edin..." (kredi yok)
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {r: "ece_sivil" for r in TAKE}
WHO["Y2"] = "yasli724"
LABEL = {r: "ECE" for r in TAKE}
LABEL["Y2"] = "İÇERİDEN"
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"E1": 2.6, "Y2": 7.0, "E2": 8.9, "HH": 19.4, "KP": 21.5, "EE": 29.8, "YP": 37.2, "IG": 43.6, "OG": 46.2, "PS": 50.9}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])

T_KOR, T_WC, T_KAB1, T_ALT1, T_KAB2, T_ALT2, T_KAB3, T_ALT3, T_KAB4, T_ALT4, T_KAB5 = 2.3, 11.5, 16.2, 25.2, 29.6, 34.2, 37.0, 42.0, 43.4, 48.6, 50.3
SON = R3(ve("PS") + 0.55)
KUR = [[0, "acil"], [T_KOR, "koridorOn"], [T_WC, "wc"], [T_KAB1, "kabin"], [T_ALT1, "alt"], [T_KAB2, "kabin"], [T_ALT2, "alt"],
       [T_KAB3, "kabin"], [T_ALT3, "alt"], [T_KAB4, "kabin"], [T_ALT4, "alt"], [T_KAB5, "kabin"]]


def konus(rs):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in rs if WHO[r] == "ece_sivil"]


# ================= 0: B11 P4'ün son FPS karesi (b12_acil): donmuş renk geri gelir, el koldan "sıcak sobaya değmiş gibi" çekilir
import b12_p4  # noqa: E402

AC = json.loads(json.dumps(b12_p4.ORTAK))
AC.pop("kart", None)
B = 39.2                                     # B11 P4'ün donma anı (iç zaman)
KX_E, KY_E = R3(b12_p4.KX_EK - 70), R3(b12_p4.KY_EK + 60)
AC.update({"kurgu": [[0, "koridor"]], "dondur": 999, "t0": B,
           "solgun4": [[0, 1], [B + 0.05, 1], [B + 0.45, 0]],
           "kolaUzan": [[0, 1, KX_E, KY_E], [B + 0.85, 1, KX_E, KY_E], [B + 0.98, 1, KX_E - 60, KY_E + 120], [B + 1.2, 0, 300, 2100]],
           "kz": [[0, 17.52], [B + 0.9, 17.52], [B + 1.3, 17.36]], "yaw": [[0, -62], [B + 1.3, -62], [B + 2.2, -40]],
           "kx": [[0, 0.45]], "karart": [[0, 0]], "gren": [[0, 0.07]]})

# ================= KORİDOR (2D): Ece kapıların arasında, kameraya bakar; askı sol elinde (ekranın solu)
ECE_K = {"id": "ece_hasta724", "yay": 1, "dogalKol": True, "onKol": True, "boy": 1.0, "konus": konus(["E1", "E2"]),
         "yerW": [[T_KOR, 0.02, 17.6], [9.9, 0.02, 17.6], [10.4, 0.12, 17.7], [11.5, 0.75, 18.4]], "yuru": [[10.35, 11.5]],
         "direk": [[0, -300, 0, 0, 0]], "direkEl": "L",
         "duygu": [[T_KOR, "korkmus"], [2.75, "alayci"], [5.2, "supheli"], [6.75, "korkmus"], [8.85, "zorGulumse"], [10.4, "korkmus"]],
         "bak": [[T_KOR, -0.85, 0.05, -0.6], [2.6, -0.85, 0.05, -0.6], [2.85, 0.0, 0.02, 0.0], [6.7, 0.0, 0.02, 0.0], [6.95, -0.85, 0.0, -0.62],
                 [8.7, -0.85, 0.0, -0.62], [8.9, -0.6, 0.0, -0.45], [10.2, -0.6, 0.0, -0.45], [10.45, 0.85, 0.0, 0.55]],
         "tilt": [[T_KOR, -4], [2.8, 4], [4.4, -3], [6.7, 0], [7.0, -6], [8.9, 3], [10.2, 0]],
         "elGoreli": True,
         "elR": [[T_KOR, 120, -300], [2.9, 120, -300], [3.25, 150, -800], [3.45, 175, -805], [3.65, 140, -808], [3.85, 175, -805], [4.05, 140, -808],
                 [4.5, 160, -800], [6.0, 160, -800], [6.4, 120, -300], [8.95, 120, -300], [9.25, -80, -610], [9.45, -40, -600], [9.65, -80, -610],
                 [9.85, -40, -600], [10.35, 120, -300]],
         "elPozR": [[0, "acik"], [3.0, "isaret"], [6.2, "acik"]],
         "nefes": [[T_KOR, 2.0], [3.0, 1.2], [7.0, 0.3], [8.2, 1.6]], "gozSok": [[0, 0], [7.0, 0], [7.1, 0.35], [7.6, 0.1], [8.0, 0]]}
KOR = {"kz": [[0, 16.2]], "yaw": [[0, 0]], "kx": [[0, 0.0]], "govdeYok": 1, "cagriLamba": [[0, 1]], "hemsireVar": [[0, 0]], "dondur": 999}
KOR_CAM = [[T_KOR, 540, 1180, 1.45], [6.6, 535, 1170, 1.52], [6.9, 520, 1190, 1.45], [10.3, 540, 1200, 1.4], [11.5, 640, 1240, 1.3]]

# ================= WC: önce askı, sonra Ece; kilit DOLU
ECE_W = {"id": "ece_hasta724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True,
         "yer": [[T_WC, -160, 1800, 1050], [12.5, 520, 1790, 1040], [14.15, 520, 1790, 1040], [14.9, 820, 1700, 960]], "yuru": [[T_WC, 12.5], [14.15, 14.9]],
         "direk": [[T_WC, 210, 0, 0, 0], [12.85, 210, 0, 0, 0], [13.25, 420, 40, 0, 0], [13.32, 420, 40, -9, 0], [13.45, 412, 40, -3, 0],
                   [13.7, 420, 110, 0, 0], [13.95, 470, 150, 0, 0], [14.15, 300, 20, 0, 0]], "direkEl": "R",
         "elL": [[T_WC, -150, -440], [12.0, -150, -440], [12.25, 180, -560], [12.6, 180, -560], [12.85, -150, -440]], "elPozL": [[0, "acik"], [12.2, "tut"], [12.8, "acik"]],
         "duygu": [[T_WC, "yorgun"], [13.3, "ofkeli"], [13.7, "yorgun"]],
         "bak": [[T_WC, 0.5, 0.05, 0.35], [12.4, 0.75, 0.0, 0.55], [13.2, 0.75, 0.2, 0.5], [13.4, 0.85, 0.35, 0.55], [14.0, 0.6, 0.0, 0.4]],
         "tilt": [[T_WC, 0], [13.3, 6], [13.8, 0]], "nefes": [[0, 1.2], [13.3, 2.4], [14.0, 1.2]]}
WC_CAM = [[T_WC, 540, 1080, 1.0], [14.0, 620, 1060, 1.06], [16.2, 650, 1050, 1.1]]

# ================= KABİN (belden yukarı): her dönüşte aynı karakter, tek zaman çizgisi
ELL0 = [-170, -380]     # sağ eli (ekranın solu, serum) dizinde
ece_c = {"id": "ece_hasta724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "otur": [[0, 999]],
         "yer": [[0, 540, 2000, 1350]], "konus": konus(["HH", "KP", "EE", "YP", "IG", "OG", "PS"]),
         "direk": [[0, -380, 0, 0, 0], [16.4, -380, 0, 0, 0], [16.6, -380, 0, 0, 1], [18.4, -380, 0, 0, 1], [18.5, -380, 0, 0, 0]], "direkEl": "L", "direkBirak": 0,
         "duygu": [[0, "yorgun"], [16.4, "aci"], [18.55, "saskin"], [18.95, "mahcup"], [23.0, "korkmus"], [29.8, "ofkeli"], [33.3, "korkmus"],
                   [37.2, "dehset"], [39.7, "sok"], [40.2, "igrenmis"], [43.4, "igrenmis"], [46.1, "aci"], [48.5, "igrenmis"], [50.9, "ofkeli"], [53.6, "igrenmis"]],
         "gozKis": [[0, 0, 0], [16.4, 0, 0], [16.7, 0.8, 0.8], [18.4, 0.8, 0.8], [18.55, 0, 0], [46.2, 0, 0], [46.4, 0.75, 0.75], [48.4, 0.75, 0.75], [48.6, 0, 0]],
         "gozSok": [[0, 0], [18.5, 0], [18.6, 0.5], [19.1, 0.15], [19.4, 0], [23.0, 0], [23.1, 0.35], [24.0, 0.2], [37.2, 0.2], [37.4, 0.5], [39.4, 0.3], [39.7, 0.55], [40.3, 0.2], [41.0, 0]],
         "bak": [[0, 0, 0.05, 0], [16.4, 0, 0.25, 0], [18.4, 0, 0.25, 0], [18.6, 0, -0.05, 0], [19.2, -0.3, 0.3, -0.2], [21.4, 0.7, 0.1, 0.5], [21.9, 0.1, 0.05, 0.05],
                 [23.0, 0.0, -0.02, 0.0], [29.8, 0.0, 0.0, 0.0], [33.3, 0.0, 0.1, 0.0], [37.2, 0.0, 0.25, 0.0], [39.7, 0.0, 0.05, 0.0], [43.4, 0.0, 0.3, 0.0],
                 [46.2, 0.0, 0.4, 0.0], [48.4, 0.0, 0.05, 0.0], [50.3, 0.0, 0.3, 0.0], [50.8, 0.0, 0.02, 0.0]],
         "tilt": [[0, 0], [16.4, 0], [16.8, -3], [17.4, 3], [18.0, -2], [18.5, 0], [21.5, 6], [22.0, 0], [23.0, 0], [29.8, -5], [31.0, 3], [32.6, -3], [33.3, 2],
                  [37.2, 0], [39.7, -6], [40.6, 0], [43.6, 4], [46.2, 0], [51.0, -4], [52.0, 4], [53.0, -4], [54.0, 2]],
         "egil": [[0, 0], [16.4, 0], [16.8, 5], [18.4, 5], [18.6, -2], [19.4, 0], [29.8, 3], [31.0, 3], [33.3, -1], [46.2, 0], [46.5, 8], [46.9, 4], [47.4, 9], [48.4, 2], [50.9, 4]],
         "nefes": [[0, 1.0], [16.4, 0.2], [18.4, 0.2], [18.6, 1.8], [19.4, 1.0], [23.0, 0.15], [29.6, 0.2], [29.8, 1.4], [33.3, 0.2], [39.7, 2.2], [43.4, 2.6], [50.9, 2.4]],
         "mk": [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [16.4, 0, 0, 0, 0, 0, 0, 0, 0, 0], [17.8, 0, 0, 0, 0, 0, 0.9, 0, 0, 0], [18.5, 0, 0, 0, 0, 0, 0.9, 0, 0, 0],
                [19.2, 0, 0, 0, 0, 0, 0.55, 0, 0, 0], [22.6, 0, 0, 0, 0, 0, 0.55, 0, 0, 0], [23.2, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
         "yanak": [[0, 0], [16.5, 0], [16.9, 0.7], [18.4, 0.7], [18.5, 0], [46.2, 0], [46.35, 0.9], [46.9, 0.5], [47.3, 0.95], [48.2, 0.4], [48.5, 0]],
         "tears": [[0, 0], [47.0, 0], [47.6, 0.6], [55, 0.6]],
         "elL": [[0, *ELL0], [16.4, *ELL0], [16.7, -150, -400], [18.4, -150, -400], [18.6, *ELL0], [43.3, *ELL0], [43.4, -120, -560], [55, -120, -560]],
         "elR": [[0, 170, -380], [19.25, 170, -380], [19.45, 30, -700], [20.9, 30, -700], [21.2, 170, -380], [40.0, 170, -380], [40.3, 18, -738],
                 [43.3, 18, -738], [43.4, 110, -560], [46.15, 110, -560], [46.3, 10, -712], [48.4, 10, -712], [48.6, 110, -560], [50.9, 110, -560],
                 [51.15, 60, -900], [51.5, 80, -880], [51.8, 60, -900], [52.4, 70, -890], [53.4, 110, -560]],
         "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"], [19.3, "tut"], [21.0, "acik"], [51.0, "isaret"], [53.3, "acik"]]}
KAB_CAM = [[T_KAB1, 540, 1030, 1.6], [18.4, 540, 1020, 1.66], [18.5, 540, 1030, 1.6], [23.0, 540, 1030, 1.6], [25.2, 540, 1010, 1.68],
           [T_KAB2, 540, 1030, 1.62], [33.4, 540, 1020, 1.67], [T_KAB3, 540, 1020, 1.68], [39.4, 540, 1015, 1.72], [42.0, 540, 1010, 1.78],
           [T_KAB4, 540, 1050, 1.56], [48.6, 540, 1045, 1.6], [T_KAB5, 540, 1050, 1.56], [SON, 540, 1035, 1.62]]
DIZ = [[0, 0], [T_KAB4 - 0.01, 0], [T_KAB4, 1]]

# ================= KAPI ALTI: kunduralar (step + sürünme), pantolon, damlalar, terlikler
ADAM = [[0, -400, 1040, 1]]
X = -260
t = 25.45
while X < 540:
    X2 = min(540, X + 170)
    ADAM += [[R3(t), X, 1040, 1], [R3(t + 0.18), X2, 1040, 1]]
    X, t = X2, t + 0.56
ADAM += [[36.3, 540, 1040, 1], [36.7, 540, 1010, 0.94], [49.1, 540, 1010, 0.94], [49.7, -520, 1010, 0.94]]
SURUN = [[0, 0]]
t = 25.45
for i in range(8):
    SURUN += [[R3(t + 0.18), 1], [R3(t + 0.5), 0]]
    t += 0.56
PANT = [[0, 0], [35.4, 0], [35.8, 1], [48.7, 1], [49.0, 0]]
TERLIK = [[0, 0], [42.65, 0], [43.05, 1]]
KAKA = [[0, 0], [39.7, 0], [40.6, 1]]
ALT_CAM = [[T_ALT1, 540, 980, 1.0], [27.6, 540, 1000, 1.06], [29.6, 540, 1010, 1.12], [T_ALT2, 540, 1000, 1.05], [T_ALT3, 540, 1100, 1.0], [T_ALT4, 540, 1000, 1.02]]

ORTAK = {"kurgu": KUR, "acil": AC, "kor": KOR, "damga": 0.0, "damgaBit": 2.05,
         "cam": {"koridorOn": KOR_CAM, "wc": WC_CAM, "kabin": KAB_CAM, "alt": ALT_CAM},
         "titre": {"koridorOn": 1.4, "wc": 1.2, "kabin": 1.0, "alt": 0.6},
         "wcKapi": [[0, 0.04], [12.15, 0.04], [12.55, 1.0], [14.95, 1.0], [15.4, 0.0]], "wcIc": 14.4, "wcDolu": 15.7,
         "dizUst": DIZ, "adam": ADAM, "surun": SURUN, "pantolon": PANT, "terlik": TERLIK, "kaka": KAKA, "damla": 42.2,
         "gren": [[0, 0.06]],
         "kar": {"koridorOn": {"ece": ECE_K}, "wc": {"ece": ECE_W}, "kabin": {"ece": ece_c}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/hastane", 0.05, sure=T_WC), E(0, "b12p4_koridor", 0.4, sure=9.8, zarf=[[0, 1], [9.5, 1], [9.8, 0]]),
       E(9.6, "b12p4_koridor", 0.4, sure=2.0, zarf=[[0, 1], [1.7, 1], [2.0, 0]]),
       E(0, "b12p4_cagri", 0.3, sure=4.9), E(4.9, "b12p4_cagri", 0.18, sure=4.9), E(9.8, "b12p4_cagri", 0.1, sure=1.7, zarf=[[0, 1], [1.4, 1], [1.7, 0]]),
       E(0.02, "b12p2_vurus", 0.55), E(0.85, "b12s_nefes_ver", 0.4), E(0.9, "whoosh", 0.14),
       E(10.35, "b12p2_teker", 0.35),
       # WC
       E(T_WC, "ortam/b8_floresan", 0.07, sure=R3(SON - T_WC)), E(T_WC, "ortam/oda_tonu", 0.12, sure=R3(SON - T_WC)),
       E(T_WC, "b12p4_yuruyus", 0.45, sure=1.0), E(12.15, "b12p3s_gicirti", 0.35), E(12.85, "b12p2_teker", 0.4, sure=1.2),
       E(13.3, "b12p2_tik", 0.6), E(13.34, "b5_vurus", 0.25), E(13.4, "b12s_nefes_ver", 0.35),
       E(14.15, "b12p4_yuruyus", 0.4, sure=0.8), E(14.95, "b12p3s_gicirti", 0.25), E(15.35, "b12p2_tik", 0.5), E(15.7, "b10p2_mandal_tik", 0.6),
       # kabin
       E(16.5, "b12p3s_titrek_nefes", 0.25), E(18.5, "b13_tiz_osuruk", 0.85),
       E(23.0, "b12e_kapi", 0.45), E(23.6, "b13_surunen_adim", 0.75),
       E(34.3, "b13_kemer", 0.85),
       E(39.6, "b13_islak", 0.9),
       E(48.6, "b13_kemer", 0.55, kirp=0.0, sure=0.9), E(49.05, "adim_kosu_1", 0.6), E(49.35, "adim_kosu_2", 0.55), E(49.9, "b7_oda_kapi_kut", 0.55)]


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
