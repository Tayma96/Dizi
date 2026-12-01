"""7/24 Bölüm 10, Parça 3 (kullanıcının metni AYNEN: bolumler.md "Bölüm 10, Parça 3"; onaylı çekim planı sohbette, 30 Kasım).
Ece diz çökmüş; depo kapısı açılır, 6 bahçe cücesi çıkar, cesedi başlarının üstünde depoya taşır. Ton: tekinsiz + hafif kara mizah.
Replik: Ece "Pamuk Prenses'in zabıtaları mısınız abi siz?" (C_01, korkarak).
Doğaçlamalar (kullanıcı onayladı): porselen adımlar, aynı anda baş çevirme, düdük, karınca gibi kaldırma, iş şarkısı, saati alan cüce, "şşş", iz, ışığın sönmesi.
Kullanım: python3 tools/b10_p3.py  -> public/episodes/724-10-p3.json + public/voice/724-10-p3/manifest.json
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_ARGV = sys.argv[1:]
sys.argv = [sys.argv[0]]
import b10_p2 as Q  # noqa: E402  (P2 sonu: market durumu, Ece diz çökmüş, ceset, çanta)
KF, R3, fr = Q.KF, Q.R3, Q.fr
VF = Q.VF
EP = "724-10-p3"
VD = f"{K}/public/voice/{EP}"
SD = f"{K}/public/voice/724-10-p3-ses"
MS = json.load(open(f"{SD}/manifest.json"))
TAKE = {"E1": MS["C_01"]}
D = {"E1": TAKE["E1"]["duration"]}
L = {"E1": fr(9.8 - VF)}
SON = 32.0


def ve(r):
    return R3(L[r] + VF + D[r])


def son(k):
    """P2 sonundaki değer: anahtar listesinin son değeri, sabit"""
    return [[0] + list(k[-1][1:])]


# ================================================================== ECE (P2 sonu: diz çökmüş, elleri yerde, yüzü kanlı)
E2 = Q.ORTAK["kar"]["yan"]["ece"]
ECE = {k: v for k, v in E2.items() if k not in ("konus", "gizle", "gizle2")}
for k in ("yerW", "elL", "elR", "nefes", "kanSicra", "diz", "tilt", "egil"):
    if k in ECE and isinstance(ECE[k], list) and ECE[k]:
        ECE[k] = son(ECE[k])
ECE["elL"] = [[0, -100, -100]]   # diz üstünde, uyluklarda (yeni diz çökme pozu)
ECE["elR"] = [[0, 100, -100]]
ECE["bak"] = [[0, -0.2, 0.6, -0.2], [0.9, -0.2, 0.6, -0.2], [1.3, -0.5, 0.0, -0.4], [6.0, -0.5, 0.05, -0.4], [6.6, -0.3, 0.3, -0.25], [9.5, -0.25, 0.35, -0.2],
              [12.6, -0.3, 0.3, -0.25], [14.4, -0.35, 0.0, -0.3], [20.2, -0.35, 0.4, -0.3], [22.4, -0.5, 0.0, -0.4], [27.6, -0.5, 0.0, -0.4], [28.4, -0.2, 0.6, -0.2]]
ECE["duygu"] = [[0, "agliyor"], [1.0, "korkmus"], [6.4, "sok"], [9.6, "korkmus"], [13.9, "saskin"], [20.2, "sok"], [24.6, "korkmus"], [28.0, "uzgun"]]
ECE["gozSok"] = [[0, 0.3], [1.0, 0.3], [1.3, 1.0], [6.4, 1.0], [9.6, 0.8], [13.9, 1.0], [24.6, 1.0], [28.0, 0.4]]
ECE["nefes"] = [[0, 3.8], [1.0, 0.3], [9.6, 2.5], [SON, 3.0]]
ECE["tilt"] = [[0, 4], [1.0, 0], [6.4, -6], [9.6, 4], [13.9, -3], [24.6, 0], [28.0, 6], [SON, 6]]
ECE["konus"] = [{"t": R3(L["E1"] + VF), "cues": TAKE["E1"]["mouth"]}]
ECE["kirpmaz"] = [[1.0, 9.6]]

# ================================================================== ceset: taşıma yolu [t, X, Z, Y, açı, görünürlük]
C0 = (1.45, 0.95, 0.0, 8.0, 1.0)
CYOL = [[0, *C0], [14.2, *C0], [15.0, 1.45, 0.95, 0.5, 8.0, 1.0], [15.8, 1.45, 0.95, 0.5, 8.0, 1.0], [18.5, 1.47, 1.45, 0.5, -90.0, 1.0],
        [23.0, 1.47, 2.9, 0.5, -90.0, 1.0], [23.4, 1.47, 3.2, 0.5, -90.0, 0.0]]


def kf(k, t):
    if t <= k[0][0]:
        return k[0][1:]
    for a, b in zip(k[:-1], k[1:]):
        if t <= b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            e = u * u * (3 - 2 * u)
            return [x + (y - x) * e for x, y in zip(a[1:], b[1:])]
    return k[-1][1:]


def govdeNokta(t, u, v):
    X, Z, Y, aci, _ = kf(CYOL, t)
    a = math.radians(aci)
    return X + u * math.cos(a) - v * math.sin(a), Z + u * math.sin(a) + v * math.cos(a)


# ================================================================== cüceler [t, X, Z, kafa, kol, hız, eğil]
YER = [(0.15, -0.2), (0.15, 0.2), (0.7, -0.2), (0.8, 0.2), (1.25, -0.2), (1.3, 0.2)]   # gövde boyunca (u, v)
CUCE = []
for i, (u, v) in enumerate(YER):
    t0 = 2.6 + 0.45 * i
    hx, hz = govdeNokta(0, u, v)
    w = KF().a(t0, 1.47, 2.7, 0, 0, 1, 0).a(t0 + 1.1, 1.47, 1.95, 0, 0, 1, 0).a(t0 + 1.8, 1.62, 1.6, 0, 0, 1, 0)
    w.a(6.6 + 0.45 * i, round(hx, 3), round(hz, 3), 0, 0, 0, 0)
    w.a(9.0, round(hx, 3), round(hz, 3), 0, 0, 0, 0).a(9.15, round(hx, 3), round(hz, 3), 0.9, 0, 0, 0)          # altısı aynı anda Ece'ye döner
    w.a(13.5, round(hx, 3), round(hz, 3), 0.9, 0, 0, 0).a(13.7, round(hx, 3), round(hz, 3), 0, 0, 0, 0)
    w.a(13.9, round(hx, 3), round(hz, 3), 0, 0, 0, 0).a(14.4, round(hx, 3), round(hz, 3), 0, 1, 0, 0)          # kollar yukarı (karınca gibi)
    son_t = 23.0 if i != 5 else 20.2
    t = 15.8
    while t <= son_t + 1e-6:
        x, z = govdeNokta(t, u, v)
        w.a(round(t, 3), round(x, 3), round(z, 3), 0, 1, 1 if t > 15.85 else 0, 0)
        t += 0.4
    if i != 5:
        w.a(23.4, 1.47 + 0.05 * (i % 2), 3.3, 0, 1, 1, 0)
    else:   # en arkadaki: saati alır, cebine koyar, kapıda döner, "şşş", girer
        w.a(20.9, 1.32, 0.86, 0, 0, 1, 0).a(21.0, 1.32, 0.86, 0, 3, 0, 18).a(21.5, 1.32, 0.86, 0, 3, 0, 18).a(21.9, 1.32, 0.86, 0, 0, 0, 0)
        w.a(23.8, 1.47, 1.82, 0, 0, 1, 0).a(24.1, 1.47, 1.82, 0, 0, 0, 0).a(24.4, 1.47, 1.82, 0.9, 0, 0, 0).a(24.6, 1.47, 1.82, 0.9, 2, 0, 0)
        w.a(26.0, 1.47, 1.82, 0.9, 2, 0, 0).a(26.2, 1.47, 1.82, 0, 0, 0, 0).a(26.8, 1.47, 2.4, 0, 0, 1, 0)
    CUCE.append({"v": i, "w": w.s()})
IZ = [[15.8, 1.45, 0.95]] + [[round(t, 2), *[round(c, 3) for c in kf(CYOL, t)[:2]]] for t in (16.6, 17.4, 18.2, 19.0, 20.0, 21.0, 22.0)]

# ================================================================== kamera kurulumları
YKAM = []


def cek(t0, t1, a, b=None):
    if YKAM:
        YKAM.append([R3(t0 - 0.004)] + YKAM[-1][1:])
    YKAM.append([R3(t0)] + list(a) + [960])
    if b:
        YKAM.append([R3(t1 - 0.004)] + list(b) + [960])


cek(0, 3.0, (2.0, 1.0, -0.8, 1.8, 0.9, 1.6, 1000, 0), (2.0, 1.0, -0.6, 1.75, 0.9, 1.6, 1080, 0))     # A Ece diz çökmüş; arkasında kapı açılır
cek(3.0, 6.0, (1.2, 0.18, 0.45, 1.47, 0.3, 2.1, 1000, 0))                                          # B yer seviyesi: ışıkta küçük külahlar
cek(6.0, 9.7, (3.4, 1.3, -0.6, 1.9, 0.45, 1.3, 850, 0), (3.3, 1.3, -0.5, 1.9, 0.45, 1.3, 900, 0))   # C geniş: tek sıra çıkış, baş çevirme
cek(9.7, 12.6, (2.08, 1.13, 1.0, 2.15, 1.05, 1.5, 1500, 0))                                         # D Ece yakın: replik
cek(12.6, 16.0, (3.25, 0.8, 0.15, 1.95, 0.45, 1.1, 950, 0), (3.15, 0.8, 0.25, 1.95, 0.45, 1.1, 1050, 0))                                            # E tepeden: çevreler, düdük, kaldırır
cek(16.0, 20.2, (0.55, 0.25, 0.3, 1.55, 0.5, 1.6, 900, 0), (0.7, 0.25, 0.7, 1.5, 0.55, 1.95, 950, 0))   # F alçak açı takip: kafile
cek(20.2, 22.4, (2.1, 0.5, 0.15, 1.28, 0.12, 0.84, 1150, 0))                                         # G saat: en arkadaki cüce alır
cek(22.4, 27.6, (1.25, 0.75, 0.55, 1.47, 0.5, 1.85, 1100, 0), (1.3, 0.65, 0.75, 1.47, 0.45, 1.85, 1300, 0))  # H kapı: döner, "şşş", kapatır
cek(27.6, SON, (2.9, 2.2, -0.2, 1.8, 0.2, 1.4, 900, 0), (2.8, 2.1, -0.05, 1.8, 0.2, 1.4, 980, 0))   # I kanca: iz, ışık söner
KUR = [[0, "yan"]]

DEPO = [[0, 0.0], [1.0, 0.0], [2.6, 0.95], [26.8, 0.95], [27.35, 0.0]]
ORTAK = {**Q.G, "saat": [[0, "03:01"]], "duvarSaat": [[0, "03:01"]], "kurgu": KUR, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": YKAM,
         "kar": {"yan": {"ece": ECE}}, "flor": [[0, 0.42], [30.45, 0.42], [30.5, 0.3]], "grade": [[0, 0.5, 0.9, 1.25]], "ton": [[0, 140, 165, 240, 0.45]],
         "karart": [[0, 0], [31.4, 0], [SON, 1]], "depo": DEPO, "depoKol": [[0, 0], [0.5, 0], [0.8, 0.35], [1.1, 0]], "depoKara": [[0, 0]],
         "kapiAlt": [[0, 0.0, -1, 0.2, -1, 0, 0], [27.3, 0.0, -1, 0.2, -1, 0, 0], [27.4, 0.9, -1, 0.2, -1, 0, 0], [30.4, 0.9, -1, 0.2, -1, 0, 0], [30.5, 0.0, -1, 0.2, -1, 0, 0]],
         "kapi": [[0, 0]], "ceset": {"t0": 0, "X": 1.45, "Z": 0.95, "aci": 8}, "cesetYol": CYOL, "canta": [[0, *Q.CANTA, 1]],
         "cuceler": CUCE, "izYol": IZ, "yerSaat": [[0, 1.25, 0.78, 1], [21.15, 1.25, 0.78, 1], [21.2, 1.25, 0.78, 0]], "titre": {"yan": 0.4}}
for k in ("yaratikW", "yaratikVar", "yaratikCo", "golgeW", "golgeVar", "golgeFaz", "kalpW", "kalpVar", "isirmaY", "isirmaPence", "sacTeli", "tavanDalga", "lambaSal", "sirtEceW", "sirtEceAra", "eceGizle", "sars", "mertElT0"):
    ORTAK.pop(k, None)


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0.0, "muzik/b10p2_drone_alt", 0.35, sure=12.8, zarf=[[0, 0.6], [1.0, 1], [12.0, 1], [12.8, 0]]),
       E(12.4, "muzik/market_tedirgin", 0.22, sure=15.4, zarf=[[0, 0], [1.2, 1], [14.6, 1], [15.4, 0.3]]),
       E(27.4, "muzik/b10p2_drone_metal", 0.35, sure=4.6, zarf=[[0, 0], [0.8, 1], [4.6, 0.6]]),
       E(0.0, "b8y3_nefes_korku", 0.45), E(0.55, "b8y_kol_mandal", 0.6), E(1.0, "kapi_gicirti", 0.55),
       E(2.7, "b10e_cuce_adim", 0.55, sure=4.0), E(6.6, "b10e_cuce_adim", 0.42, sure=2.3, zarf=[[0, 1], [1.9, 1], [2.3, 0]]),
       E(9.05, "b10p2_eklem_cit_1", 0.45), E(13.0, "b10e_cuce_duduk", 0.65), E(14.2, "b10p2_gerilme", 0.35),
       E(15.6, "b10e_cuce_sarki", 0.6, sure=8.0), E(23.6, "b10e_cuce_sarki", 0.45, kirp=4.0, sure=3.2, zarf=[[0, 1], [2.4, 0.6], [3.2, 0]]),
       E(15.8, "b10e_cuce_adim", 0.42, sure=4.0), E(19.8, "b10e_cuce_adim", 0.38, sure=4.0),
       E(21.2, "b10p2_saat_catlak", 0.55), E(25.0, "b10e_cuce_sss", 0.75), E(26.8, "kapi_kapanma", 0.55), E(27.35, "b10p2_mandal_tik", 0.6),
       E(30.5, "b10p2_role_kapa", 0.55)]


def bolumler():
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def yan(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    os.makedirs(VD, exist_ok=True)
    if _ARGV and _ARGV[0] == "--kare":
        os.makedirs(f"{K}/out/b10", exist_ok=True)
        json.dump([{"etiket": t, "text": json.dumps({**ORTAK, "t0": float(t)}, ensure_ascii=False)} for t in _ARGV[1:]], open(f"{K}/out/b10/kare.json", "w"))
        sys.exit()
    ar = [(a, b) for a, b, _r in bolumler()]
    BOLUK = sfx_bol.bol(SFX, ar, K)
    beats, man = [], {}
    for j, (a, b, r) in enumerate(bolumler()):
        ek = yan(a)
        if r:
            bb = {"type": "line", "who": "ece_sivil", "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": "ECE"}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Market · cüceler", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.22}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 10, "title": "Bölüm 10 · Parça 3", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}")
