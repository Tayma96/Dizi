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
S0, S1p = (5.3, -1.9), (2.55, 1.0)
SDEPO = (1.55, 1.6)

# ================================================================== ECE
E2c = P3.ECE
ECE = {k: v for k, v in E2c.items() if k not in ("konus", "bak", "duygu", "gozSok", "nefes", "tilt", "kirpmaz", "yerW", "diz", "elL", "elR")}
ECE["yerW"] = KF().a(0, *E0, 1.6, 0).a(4.0, *E0, 1.6, 0).a(4.01, *E1p, 1.6, 0).a(25.8, *E1p, 1.6, 0).a(30.8, *EKAPI, 1.6, 0).a(33.9, *EKAPI, 1.6, 0).a(35.4, *EDIS, 1.6, 0).s()
ECE["yuru"] = [[25.8, 30.8], [33.9, 35.4]]
ECE["diz"] = [[0, 2], [0.6, 2], [1.7, 0], [SON, 0]]
ECE["elL"] = [[0, -110, -230], [1.6, -118, -430], [22.0, -118, -430], [22.3, -140, -450], [24.6, -140, -450], [25.0, -118, -430]]
ECE["elR"] = [[0, 110, -230], [1.6, 112, -420], [21.4, 112, -420], [21.8, 190, -560], [22.3, 140, -460], [23.6, 140, -460], [24.3, -20, -470], [24.8, 112, -420]]
ECE["egil"] = [[0, 0], [4.0, 0], [4.01, 8], [8.0, 8], [9.6, 2], [SON, 0]]
ECE["tilt"] = [[0, 4], [1.2, -6], [4.01, 10], [9.6, 2], [14.3, 6], [SON, 0]]
ECE["bak"] = [[0, -0.2, 0.6, -0.2], [1.2, 0.0, 0.2, 0.0], [4.01, -0.2, 0.5, -0.2], [9.0, 0.5, 0.0, 0.4], [14.3, 0.4, 0.1, 0.35], [21.0, 0.3, 0.4, 0.25],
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
         "elL": [[0, -118, -430]],
         "elR": [[0, 112, -440], [20.6, 112, -440], [21.0, 175, -560], [21.6, 175, -560], [22.0, 112, -440], [35.8, 112, -440], [36.4, 120, -600]],
         "bak": [[0, 0.0, 0.0, 0.0], [11.0, -0.4, 0.1, -0.3], [12.0, -0.3, 0.6, -0.25], [12.5, -0.6, 0.0, -0.5], [13.2, -0.5, 0.3, -0.4], [14.3, -0.4, 0.1, -0.3],
                 [19.2, -0.6, -0.1, -0.5], [19.8, -0.4, 0.1, -0.3], [29.4, -0.4, 0.0, -0.3]],
         "duygu": [[0, "mutlu"], [11.6, "supheli"], [14.3, "uzgun"], [18.6, "notr"]],
         "konus": [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in ("S1", "S2", "S3")]}

# ================================================================== nesneler
CANTA = KF().a(0, 1.72, 1.5, 1, -1).a(1.4, 1.72, 1.5, 1, -1).a(1.9, E0[0] + 0.3, E0[1], 1, 0.28).a(4.0, E0[0] + 0.3, E0[1], 1, 0.28)
CANTA.a(4.01, E1p[0] + 0.3, E1p[1], 1, 0.02).a(21.9, E1p[0] + 0.3, E1p[1], 1, 0.02).a(22.3, E1p[0] + 0.165, E1p[1] - 0.15, 1, 0.62)   # göğsünün önünde
CANTA.a(24.6, E1p[0] + 0.165, E1p[1] - 0.15, 1, 0.62).a(25.2, E1p[0] + 0.165, E1p[1] + 0.19, 1, 0.4)                                # yanına indirir
CANTA.a(25.8, E1p[0] + 0.165, E1p[1] + 0.19, 1, 0.4).a(30.8, EKAPI[0] + 0.165, EKAPI[1] + 0.19, 1, 0.4).a(33.9, EKAPI[0] + 0.165, EKAPI[1] + 0.19, 1, 0.4)
CANTA.a(35.4, EDIS[0] + 0.165, EDIS[1] + 0.19, 1, 0.4)
DESTE = [[20.9, 2.78, 1.0, 0.95, 0], [21.0, 2.78, 1.0, 0.95, 1], [21.8, 1.97, 1.0, 0.95, 1], [22.4, 1.97, 1.0, 0.95, 1], [22.9, 1.915, 0.98, 0.85, 1], [23.3, 1.915, 0.82, 0.85, 1], [23.4, 1.915, 0.82, 0.85, 0]]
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
cek(7.4, 11.6, (2.6, 1.4, 0.3, 5.2, 1.2, -1.9, 900, 0), (2.6, 1.4, 0.3, 3.4, 1.2, -0.4, 950, 0))          # C Sabri girer
cek(11.6, 14.2, (2.2, 1.55, 0.2, 2.55, 1.5, 1.0, 1600, 0))                                              # D Sabri yakın: "Mert...?"
cek(14.2, 18.3, (2.0, 1.5, 0.2, 1.75, 1.42, 1.0, 1550, 0))                                                  # E Ece yakın
cek(18.3, 21.9, (2.2, 1.35, -1.25, 2.15, 1.0, 1.0, 1000, 0), (2.2, 1.35, -1.1, 2.15, 1.0, 1.0, 1080, 0))     # F iki kişilik + deste uzatır
cek(21.9, 25.8, (1.95, 1.25, -0.3, 1.9, 0.95, 0.95, 1200, 0), (1.95, 1.25, -0.2, 1.9, 0.95, 0.95, 1300, 0))  # F2 orta: alır, çantaya bastırır, fermuar
cek(25.8, 31.0, (5.05, 1.45, -1.95, 1.9, 0.95, 0.85, 950, 0), (5.05, 1.45, -1.95, 4.2, 1.3, -1.2, 1250, 0))   # H kameraya doğru yürür (yere bakar)
cek(31.0, 33.9, (5.05, 1.45, -1.95, 4.2, 1.35, -1.2, 1300, 0), (5.0, 1.45, -1.9, 4.2, 1.38, -1.2, 1450, 0))   # I durur, gözlerini kaldırır: seyirciye
cek(33.9, 35.6, (3.2, 1.4, -0.6, 5.2, 1.1, -1.9, 950, 0))                                                  # J çıkar
cek(35.6, SON, (2.35, 1.2, 0.55, 1.47, 0.9, 1.9, 1100, 0), (2.25, 1.15, 0.7, 1.47, 0.85, 1.9, 1250, 0))   # K Sabri depoyu açar
SAATLER = ["03:01", "03:30", "04:00", "04:45", "05:20", "06:00", "06:40", "07:10", "07:25", "07:30"]
DS = [[0, "03:01"]] + [[R3(4.1 + i * 0.16), z] for i, z in enumerate(SAATLER)]
KUR = [[0, "yan"], [4.0, "saat"], [5.6, "yan"]]
DEPO = [[0, 0.0], [36.4, 0.0], [37.2, 0.35], [SON, 0.4]]
ORTAK = {**P3.ORTAK, "saat": DS, "duvarSaat": DS, "kurgu": KUR, "cam": {"yan": [[0, 540, 960, 1.0]], "saat": [[0, 540, 960, 1.0]]}, "yanKam": YKAM,
         "kar": {"yan": {"ece": ECE, "mert": SABRI}},
         "flor": [[0, 0.42], [4.0, 0.42], [7.5, 0.75], [SON, 0.75]],
         "gun": [[0, 0], [4.0, 0], [7.6, 1], [SON, 1]],
         "grade": [[0, 0.5, 0.9, 1.25], [4.0, 0.5, 0.9, 1.25], [7.6, 1.0, 1.06, 1.02], [SON, 1.0, 1.06, 1.02]],
         "ton": [[0, 140, 165, 240, 0.45], [4.0, 140, 165, 240, 0.45], [7.6, 255, 228, 196, 0.22], [SON, 255, 228, 196, 0.22]],
         "karart": [[0, 0], [37.4, 0], [SON, 1]], "depo": DEPO, "depoKol": [[0, 0], [36.2, 0], [36.4, 0.35], [36.8, 0]], "depoKara": [[0, 0]],
         "kapiAlt": [[0, 0.0, -1, 0.2, -1, 0, 0]], "kapi": [[0, 0], [7.95, 0], [8.35, 1], [9.4, 1], [9.9, 0], [33.7, 0], [34.1, 1], [35.3, 1], [35.8, 0]],
         "canta": CANTA.s(), "deste": DESTE, "cuceler": CUCE_SON, "izYol": [],
         "yerSaat": [[0, 0, 0, 0]], "cesetYol": [[0, 1.47, 3.2, 0.4, -90.0, 0.0]]}
ORTAK.pop("ceset", None)


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0.0, "muzik/b10p2_drone_alt", 0.3, sure=4.2, zarf=[[0, 1], [3.6, 0.8], [4.2, 0]]),
       E(0.6, "b10p2_diz", 0.5), E(4.0, "b8y_saat_hizli", 0.6, sure=1.7), E(5.4, "ortam/kus_sesleri", 0.45, sure=round(SON - 5.4, 3), zarf=[[0, 0], [1.5, 1], [SON - 5.4, 1]]),
       E(5.6, "ortam/b8_trafik_cam", 0.25, sure=round(SON - 5.6, 3), zarf=[[0, 0], [2.0, 1], [SON - 5.6, 1]]),
       E(5.6, "muzik/hafif_komik", 0.18, sure=round(SON - 6.2, 3), zarf=[[0, 0], [2.0, 1], [SON - 7.0, 1], [SON - 6.2, 0]]),
       E(8.3, "b10e_zil", 0.8), E(9.2, "b10e_poset", 0.6), E(21.0, "b10e_poset", 0.35), E(23.4, "b10e_fermuar", 0.75),
       E(33.9, "b10e_zil", 0.75), E(36.4, "b8y_kol_mandal", 0.6), E(36.7, "kapi_gicirti", 0.5), E(37.2, "b10p2_role_ac", 0.3)]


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
          "endCard": {"text": "Bölüm 11 yarın", "sub": "Takip edin lütfen", "sure": 4}, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn + kart; vuruş {len(beats)}")
