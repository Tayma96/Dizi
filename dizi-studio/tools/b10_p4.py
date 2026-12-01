"""7/24 Bölüm 10, Parça 4 (kullanıcının metni AYNEN: bolumler.md "Bölüm 10, Parça 4"; onaylı çekim planı sohbette, 30 Kasım).
Ece ayağa kalkar ("Sanırım deliriyorum."), zaman 07:30'a akar, Sabri gelir; deste para; Ece seyirciye kızar; bitiş kartı.
Doğaçlamalar (onaylı): zaman atlaması (saat + sabah ışığı), aynı zil, poğaça poşeti, Sabri'nin gözlerinin iz/depo/kasada gezmesi,
şaşırmayan Sabri, takılan fermuar, Sabri'nin depo kapısına gitmesi, sonda kapı aralığında külah ucu.
Kullanım: python3 tools/b10_p4.py  -> public/episodes/724-10-p4.json + public/voice/724-10-p4/manifest.json
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_ARGV = sys.argv[1:]
sys.argv = [sys.argv[0]]
import b10_p3 as P3  # noqa: E402  (P3 sonu: market, iz, Ece diz çökmüş)
Q = P3.Q
KF, R3, fr, VF = Q.KF, Q.R3, Q.fr, Q.VF
EP = "724-10-p4"
VD = f"{K}/public/voice/{EP}"
SD = f"{K}/public/voice/724-10-p4-ses"
MS = json.load(open(f"{SD}/manifest.json"))
SEC = json.load(open(f"{SD}/secim.json"))
TAKE = {r: MS[SEC[r]] for r in ("E1", "S1", "S2", "E2", "S3", "E3")}
WHO = {"E1": "ece_sivil", "S1": "sabri", "S2": "sabri", "E2": "ece_sivil", "S3": "sabri", "E3": "ece_sivil"}
LABEL = {"E1": "ECE", "S1": "SABRİ", "S2": "SABRİ", "E2": "ECE", "S3": "SABRİ", "E3": "ECE"}
D = {r: TAKE[r]["duration"] for r in TAKE}
BAS = {"E1": 1.2, "S1": 9.6, "S2": 12.6, "E2": 14.3, "S3": 18.6, "E3": 31.2}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 38.0


def ve(r):
    return R3(L[r] + VF + D[r])


for a, b in zip(sorted(L, key=L.get)[:-1], sorted(L, key=L.get)[1:]):
    assert ve(a) + 0.08 <= L[b], (a, b, ve(a), L[b])

# ================================================================== konumlar
E0 = (2.15, 1.5)          # diz çökmüş (P3 sonu)
E1p = (1.75, 1.0)         # zaman atlamasında tezgâh ucunda, çökük
EKAPI = (4.2, -1.2)       # çıkışın önü
EDIS = (5.9, -1.9)        # kapıdan çıkar
S0, S1p = (5.3, -1.9), (2.45, 1.0)
SDEPO = (1.55, 1.6)

# ================================================================== ECE
E2c = P3.ECE
ECE = {k: v for k, v in E2c.items() if k not in ("konus", "bak", "duygu", "gozSok", "nefes", "tilt", "kirpmaz", "yerW", "diz", "elL", "elR")}
ECE["yerW"] = KF().a(0, *E0, 1.6, 0).a(4.0, *E0, 1.6, 0).a(4.01, *E1p, 1.6, 0).a(25.8, *E1p, 1.6, 0).a(30.8, *EKAPI, 1.6, 0).a(33.9, *EKAPI, 1.6, 0).a(35.4, *EDIS, 1.6, 0).s()
ECE["yuru"] = [[25.8, 30.8], [33.9, 35.4]]
ECE["diz"] = [[0, 2], [0.6, 2], [1.7, 0], [SON, 0]]
# sol el: diz üstünde -> yerdeki çantanın sapını kavrar (0,6) -> kalkarken çanta yerden kalkar -> yanında sarkar
EL_L = [[0, -100, -100], [0.2, -100, -100], [0.6, -235, -205], [1.0, -235, -205], [1.7, -125, -392], [21.9, -125, -392],
        [22.4, -30, -470], [24.6, -30, -470], [25.1, -125, -392]]
# yürürken kol + çanta hafif sallanır
for i, t in enumerate([x / 10 for x in range(262, 304, 5)] + [34.3, 34.8, 35.3]):
    EL_L.append([t, -125 + (8 if i % 2 else -8), -392 + (3 if i % 2 else 0)])
EL_L.append([30.8, -125, -392])
EL_L.sort(key=lambda k: k[0])
ECE["elL"] = EL_L
ECE["esyaAci"] = [[0, 0], [25.8, 0]] + [[t, (5 if i % 2 else -5)] for i, t in enumerate([x / 10 for x in range(262, 304, 5)])] + [[30.8, 0], [31.4, 2], [33.9, 0]] + \
                 [[t, (5 if i % 2 else -5)] for i, t in enumerate([34.3, 34.8, 35.3])] + [[35.6, 0]]
ECE["esyaAci"].sort(key=lambda k: k[0])
ECE["tutL"] = [[0, None], [0.6, "paraCantaAcik"], [23.9, "paraCanta"]]
# sağ el: Sabri'den desteyi alır (21,8) -> çantanın ağzına -> içine bırakır (23,0) -> fermuarı soldan sağa çeker -> yanına
ECE["elR"] = [[0, 100, -100], [0.6, 100, -100], [1.7, 112, -420], [21.3, 112, -420], [21.8, 190, -560], [22.2, 170, -540],
              [22.7, 50, -505], [23.0, 30, -415], [23.2, 40, -440], [23.45, -95, -420], [24.25, 95, -418], [24.5, 95, -418], [25.0, 112, -420]]
ECE["tutR"] = [[0, None], [21.8, "deste"], [23.0, None]]
ECE["egil"] = [[0, 0], [4.0, 0], [4.01, 8], [8.0, 8], [9.6, 2], [SON, 0]]
ECE["tilt"] = [[0, 4], [1.2, -6], [4.01, 10], [9.6, 2], [14.3, 6], [14.9, -3], [15.5, 7], [16.2, -2], [17.0, 5], [18.3, 2], [SON, 0]]   # "öldüü": baş sallar
ECE["bak"] = [[0, -0.2, 0.6, -0.2], [1.2, 0.0, 0.2, 0.0], [4.01, -0.2, 0.5, -0.2], [9.0, 0.5, 0.0, 0.4], [14.3, 0.4, 0.1, 0.35], [21.0, 0.3, 0.4, 0.25],
              [21.6, 0.35, 0.3, 0.3], [22.4, 0.0, 0.7, 0.0], [24.6, 0.0, 0.7, 0.0], [25.1, 0.2, 0.3, 0.15],
              [25.8, 0.0, 0.45, 0.0], [30.6, 0.0, 0.45, 0.0], [31.0, 0.0, 0.0, 0.0], [33.9, 0.6, 0.0, 0.5]]           # 31,0: KAMERAYA (seyirciye) bakar
ECE["duygu"] = [[0, "sok"], [1.2, "yorgun"], [9.6, "saskin"], [14.3, "agliyor"], [18.6, "yorgun"], [31.0, "ofkeli"], [33.9, "yorgun"]]
ECE["gozSok"] = [[0, 0.6], [1.2, 0.2], [9.6, 0.6], [14.3, 0.2], [31.0, 0.5]]
ECE["nefes"] = [[0, 3.5], [4.0, 1.5], [14.3, 3.0], [SON, 2.0]]
ECE["konus"] = [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in ("E1", "E2", "E3")]
ECE["kanSicra"] = [[0, 1]]

# ================================================================== SABRİ (cast "sabri"; "mert" yuvasında)
SABRI = {"id": "sabri", "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True,
         "yerW": KF().a(0, 6.6, -1.9, 1.72, 0).a(7.3, 6.6, -1.9, 1.72, 0).a(8.3, 5.45, -1.9, 1.72, 0).a(11.0, *S1p, 1.72, 0).a(26.6, *S1p, 1.72, 0).a(29.4, *SDEPO, 1.72, 0).a(SON, *SDEPO, 1.72, 0).s(),
         "yuru": [[7.3, 11.0], [26.6, 29.4]],
         "gizle": [[0, 7.25]],
         "elL": [[0, -118, -430], [19.6, -118, -430], [20.1, 10, -610], [20.4, 10, -610], [21.0, -200, -525], [21.8, -200, -525], [22.3, -118, -430]],
         "tutL": [[0, None], [20.3, "deste"], [21.8, None]],
         "elR": [[0, 112, -440], [35.8, 112, -440], [36.3, 215, -455], [37.2, 235, -455]],
         "bak": [[0, 0.0, 0.0, 0.0], [9.6, -0.5, 0.0, -0.4], [11.0, -0.4, 0.1, -0.3], [12.0, -0.3, 0.6, -0.25], [12.5, -0.6, 0.0, -0.5], [13.2, -0.5, 0.3, -0.4], [14.3, -0.4, 0.1, -0.3],
                 [19.2, -0.6, -0.1, -0.5], [19.8, -0.4, 0.1, -0.3], [29.4, -0.4, 0.0, -0.3]],
         "duygu": [[0, "mutlu"], [11.6, "supheli"], [14.3, "uzgun"], [18.6, "notr"]],
         "konus": [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in ("S1", "S2", "S3")]}

# ================================================================== nesneler
CANTA = KF().a(0, 1.76, 1.5, 1, -1).a(SON, 1.76, 1.5, 1, -1)
DESTE = [[0, 0, 0, 0, 0]]
IZ_TAM = [[0, x, z] for _t, x, z in P3.IZ]   # cesedin kan damlaları sabah da yerde (Sabri'nin gözü bunlarda gezer)
CUCE_SON = [{"v": 0, "w": [[36.6, 1.47, 2.25, 0, 0, 0, 0], [SON, 1.47, 2.2, 0.9, 0, 0, 0]]}]

# ================================================================== kamera
YKAM = []


def cek(t0, t1, a, b=None):
    if YKAM:
        YKAM.append([R3(t0 - 0.004)] + YKAM[-1][1:])
    YKAM.append([R3(t0)] + list(a) + [960])
    if b:
        YKAM.append([R3(t1 - 0.004)] + list(b) + [960])


cek(0, 4.0, (2.2, 1.1, -0.4, 2.1, 0.9, 1.5, 1200, 0), (2.2, 1.15, -0.3, 2.1, 1.0, 1.5, 1300, 0))          # A ayağa kalkar
cek(5.6, 7.4, (3.6, 1.6, -1.6, 1.6, 0.9, 0.9, 850, 0), (3.5, 1.55, -1.5, 1.6, 0.9, 0.9, 900, 0))          # B sabah ışığı, Ece çökük
cek(7.4, 9.5, (2.6, 1.4, 0.3, 5.2, 1.2, -1.9, 900, 0), (2.6, 1.4, 0.3, 4.9, 1.2, -1.6, 930, 0))            # C1 Sabri camın ardından girer
cek(9.5, 11.6, (1.9, 1.5, -0.25, 4.3, 1.3, -1.0, 950, 0), (1.9, 1.5, -0.25, 2.2, 1.3, 0.95, 1000, 0))        # C2 "Günaydın kızım": yürür, Ece kadraja girer
# C2 kamerası Sabri'yi adım adım izler (pan, yürüyüş yolundan hesaplanır); 11,0'da iki kişilik
_C2 = []
for _t in (9.9, 10.3, 10.7):
    _x, _z = P3.kf(SABRI["yerW"], _t)[:2]
    _C2.append([R3(_t), 1.9, 1.5, -0.25, round(_x - 0.12, 3), 1.3, round(_z - 0.05, 3), round(950 + (_t - 9.5) * 25), 0, 960])
YKAM[-1:-1] = _C2
cek(11.6, 14.2, (2.2, 1.55, 0.2, 2.55, 1.5, 1.0, 1600, 0))                                              # D Sabri yakın: "Mert...?"
cek(14.2, 18.3, (2.0, 1.5, 0.2, 1.75, 1.42, 1.0, 1450, 0), (1.97, 1.48, 0.25, 1.75, 1.42, 1.0, 1700, 0))     # E Ece yakın: yavaş itme
cek(18.3, 21.9, (2.15, 1.4, -0.6, 2.12, 1.1, 1.0, 1050, 0), (2.15, 1.38, -0.5, 2.12, 1.1, 1.0, 1130, 0))      # F iki kişilik, yüzler görünür: deste el ele
cek(21.9, 25.8, (1.85, 1.3, -0.35, 1.75, 1.0, 1.0, 1550, 0), (1.85, 1.3, -0.3, 1.75, 1.0, 1.0, 1650, 0))      # F2 orta (dizden yukarı): desteyi çantaya, fermuar
cek(25.8, 31.0, (5.05, 1.45, -1.95, 1.9, 0.95, 0.85, 950, 0), (5.05, 1.45, -1.95, 4.2, 1.3, -1.2, 1250, 0))   # H kameraya doğru yürür (yere bakar)
cek(31.0, 33.9, (5.05, 1.45, -1.95, 4.2, 1.35, -1.2, 1300, 0), (5.0, 1.45, -1.9, 4.2, 1.38, -1.2, 1450, 0))   # I durur, gözlerini kaldırır: seyirciye
cek(33.9, 35.6, (4.75, 1.45, 0.55, 5.0, 1.15, -1.55, 900, 0), (4.75, 1.45, 0.55, 5.3, 1.15, -1.75, 930, 0))   # J çıkar: yandan (kadrajı yanlamasına kat eder)
cek(35.6, SON, (2.35, 1.2, 0.55, 1.47, 0.9, 1.9, 1100, 0), (2.25, 1.15, 0.7, 1.47, 0.85, 1.9, 1250, 0))   # K Sabri depoyu açar
SAATLER = ["03:01", "03:30", "04:00", "04:45", "05:20", "06:00", "06:40", "07:10", "07:25", "07:30"]
DS = [[0, "03:01"]] + [[R3(4.1 + i * 0.16), z] for i, z in enumerate(SAATLER)]
KUR = [[0, "yan"], [4.0, "saat"], [5.6, "yan"], [7.4, "kapi"], [9.5, "yan"], [33.9, "kapi"], [35.6, "yan"]]

# ================================================================== KAPI görünümü (önceki bölümlerin market kapısı; ekran koordinatı)
# Sabri: kaldırımda soldan gelir (camın ardında), otomatik kapı açılır, içeri girip kameraya doğru yürür
SABRI_K = {"id": "sabri", "yay": 1, "elGoreli": True, "onKol": True, "dogalKol": True,
           "yer": [[0, 120, 1245, 500], [7.4, 120, 1245, 500], [7.95, 470, 1245, 505], [8.45, 545, 1305, 570], [9.5, 610, 1790, 960]],
           "yuru": [[7.4, 9.5]], "gizle": [[9.55, 99]],
           "elL": [[0, -118, -430]], "elR": [[0, 112, -440]],
           "bak": [[0, 0.5, 0.0, 0.45], [7.9, 0.3, 0.0, 0.3], [8.4, 0.0, 0.05, 0.0]], "duygu": [[0, "mutlu"]]}
# Ece: kapının önünden yanlamasına geçer (çanta sol elinde), kapı açılır, kaldırımda sola uzaklaşır
ECE_K = {k: v for k, v in ECE.items() if k not in ("yerW", "yuru", "bak", "konus", "egil", "tilt", "elL", "esyaAci", "elR", "tutR")}
ECE_K.update({"yer": [[0, 1000, 1292, 560], [33.9, 1000, 1292, 560], [34.75, 560, 1290, 555], [35.6, 110, 1246, 510]],
              "yuru": [[33.9, 35.6]], "gizle": [[0, 33.85]], "disarida": None,
              "elL": [[0, -125, -392], [34.2, -117, -389], [34.6, -133, -392], [35.0, -117, -389], [35.4, -133, -392]],
              "esyaAci": [[0, -5], [34.2, 5], [34.6, -5], [35.0, 5], [35.4, -5]],
              "elR": [[0, 112, -420], [34.2, 120, -418], [34.6, 104, -420], [35.0, 120, -418], [35.4, 104, -420]],
              "bak": [[0, -0.55, 0.15, -0.45]], "duygu": [[0, "yorgun"]], "tilt": [[0, 3]]})
ECE_K.pop("disarida")
DEPO = [[0, 0.0], [36.4, 0.0], [37.2, 0.35], [SON, 0.4]]
ORTAK = {**P3.ORTAK, "saat": DS, "duvarSaat": DS, "kurgu": KUR, "cam": {"yan": [[0, 540, 960, 1.0]], "saat": [[0, 540, 960, 1.0]], "kapi": [[0, 540, 960, 1.0], [7.4, 520, 960, 1.0], [9.5, 560, 1000, 1.06], [33.9, 600, 960, 1.04], [35.6, 480, 960, 1.0]]}, "yanKam": YKAM,
         "kar": {"yan": {"ece": ECE, "mert": SABRI}, "kapi": {"ece": ECE_K, "sabri": SABRI_K}},
         "disarida": [[34.75, 99]], "disaridaS": [[0, 8.4]], "sensor": [[7.7, 8.2], [34.2, 34.7]],
         "flor": [[0, 0.42], [4.0, 0.42], [7.5, 0.75], [SON, 0.75]],
         "gun": [[0, 0], [4.0, 0], [7.6, 1], [SON, 1]],
         "grade": [[0, 0.5, 0.9, 1.25], [4.0, 0.5, 0.9, 1.25], [7.6, 1.0, 1.06, 1.02], [SON, 1.0, 1.06, 1.02]],
         "ton": [[0, 140, 165, 240, 0.45], [4.0, 140, 165, 240, 0.45], [7.6, 255, 228, 196, 0.22], [SON, 255, 228, 196, 0.22]],
         "karart": [[0, 0], [37.4, 0], [SON, 1]], "depo": DEPO, "depoKol": [[0, 0], [36.2, 0], [36.4, 0.35], [36.8, 0]], "depoKara": [[0, 0]],
         "kapiAlt": [[0, 0.0, -1, 0.2, -1, 0, 0]], "kapi": [[0, 0], [7.75, 0], [8.15, 1], [9.0, 1], [9.5, 0], [34.25, 0], [34.6, 1], [35.3, 1], [35.7, 0]],
         "canta": CANTA.s(), "cantaElde": [[0.6, 99]], "deste": DESTE, "cuceler": CUCE_SON, "izYol": IZ_TAM,
         "yerSaat": [[0, 0, 0, 0]], "cesetYol": [[0, 1.47, 3.2, 0.4, -90.0, 0.0]]}
ORTAK.pop("ceset", None)


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0.0, "muzik/b10p2_drone_alt", 0.3, sure=4.2, zarf=[[0, 1], [3.6, 0.8], [4.2, 0]]),
       E(0.6, "b10p2_diz", 0.5), E(4.0, "b8y_saat_hizli", 0.6, sure=1.7), E(5.4, "ortam/kus_sesleri", 0.45, sure=round(SON - 5.4, 3), zarf=[[0, 0], [1.5, 1], [SON - 5.4, 1]]),
       E(5.6, "ortam/b8_trafik_cam", 0.25, sure=round(SON - 5.6, 3), zarf=[[0, 0], [2.0, 1], [SON - 5.6, 1]]),
       E(5.6, "muzik/hafif_komik", 0.18, sure=round(SON - 6.2, 3), zarf=[[0, 0], [2.0, 1], [SON - 7.0, 1], [SON - 6.2, 0]]),
       E(7.75, "otomatik_kapi", 0.55), E(8.25, "b10e_zil", 0.8), E(9.0, "otomatik_kapi", 0.35), E(9.2, "b10e_poset", 0.6), E(21.0, "b10e_poset", 0.35), E(23.4, "b10e_fermuar", 0.75),
       E(34.25, "otomatik_kapi", 0.55), E(34.7, "b10e_zil", 0.75), E(36.4, "b8y_kol_mandal", 0.6), E(36.7, "kapi_gicirti", 0.5), E(37.2, "b10p2_role_ac", 0.3)]


def bolumler():
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def yan(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    os.makedirs(VD, exist_ok=True)
    ar = [(a, b) for a, b, _r in bolumler()]
    BOLUK = sfx_bol.bol(SFX, ar, K)
    beats, man = [], {}
    for j, (a, b, r) in enumerate(bolumler()):
        ek = yan(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r]}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Market · sabah", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.18}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 10, "title": "Bölüm 10 · Parça 4",
          "endCard": {"text": "Bölüm 11 yarın", "sub": "Takip edin lütfen", "sure": 4, "sade": True}, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn + kart; vuruş {len(beats)}")
