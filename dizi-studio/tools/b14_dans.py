"""7/24 Bölüm 13 (dosyalar 724-14-*): Ece ayna karşısında dans (deneme). Kamera = ayna.
Referans: kullanıcının gönderdiği "snap dance" kaydı; analiz docs/diziler/724/b13-dans-analizi.md (143 BPM, 8 hareket).
Şarkı videoya gömülmez (telif); kullanıcı paylaşırken platformdan ekler. Zamanlar referansla birebir (0 sn = referansın 0 sn'si).
"""
import json
import math
import os

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = "724-14-dans"
FPS = 30
SON = 6.3
P = 60 / 143.55                       # vuruş aralığı
VUR = [round(3.16 + k * P, 3) for k in range(-8, 7) if 0 <= 3.16 + k * P <= SON]


def R3(x):
    return round(x, 3)


def sst(a, b, t):
    u = min(1, max(0, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def vurus(t):
    """son vuruştan beri sönen darbe 0..1"""
    v = 0
    for b in VUR:
        if b <= t < b + 0.35:
            v = max(v, math.exp(-(t - b) / 0.09))
    return v


# kol hedefleri (rig birimi, ayak noktasına göre): ekranın solu = elL, sağı = elR; omuz ±72,-628; bel ±115,-470
BEL_L, BEL_R = (-118, -472), (118, -472)
SEG = [  # (başlangıç, L, R, pozL, pozR)
    (0.00, BEL_L, (150, -790), "tut", "acik"),       # 1 yüz yanında el sallama
    (0.28, BEL_L, BEL_R, "tut", "tut"),               # 2 eller belde, kalça sallama
    (1.00, BEL_L, (235, -410), "tut", "acik"),        # 3 kol aşağı-yana savrulur, gövde döner
    (1.28, (-28, -600), (28, -600), "acik", "acik"),  # 4 göğüste alkış / ovuşturma
    (1.98, (-172, -700), (172, -700), "acik", "acik"),  # 5 jazz hands
    (2.45, BEL_L, (95, -862), "tut", "isaret"),       # 6 kol dimdik yukarı, öbürü belde
    (3.95, (-150, -830), (150, -830), "acik", "acik"),  # 7 eller başın yanında
    (4.48, (-110, -600), (110, -600), "acik", "acik"),  # 8 göğüste gevşek bilek çırpma
    (5.78, BEL_L, BEL_R, "tut", "tut"),               # bitiş pozu
]
GECIS = 0.12                                          # segmentler arası yumuşak geçiş


def kol(t):
    i = max(j for j, s in enumerate(SEG) if s[0] <= t)
    a = SEG[i]
    if i > 0 and t < a[0] + GECIS:
        p = SEG[i - 1]
        u = sst(a[0], a[0] + GECIS, t)
        L = [p[1][k] + (a[1][k] - p[1][k]) * u for k in (0, 1)]
        Rr = [p[2][k] + (a[2][k] - p[2][k]) * u for k in (0, 1)]
    else:
        L, Rr = list(a[1]), list(a[2])
    s = a[0]
    # segment içi ritmik süslemeler
    if s == 0.00:
        Rr[0] += 18 * math.sin(t * 2 * math.pi * 5)
    elif s == 1.28:                                   # alkış: sekizlikte açılıp kapanır
        ac = 0.5 + 0.5 * math.cos((t - 1.28) * 2 * math.pi / (P / 2))
        L[0] -= 42 * ac
        Rr[0] += 42 * ac
    elif s == 1.98:                                   # jazz: hızlı titreme
        L[1] += 9 * math.sin(t * 2 * math.pi * 12)
        Rr[1] += 9 * math.sin(t * 2 * math.pi * 12 + 1)
    elif s == 2.45:                                   # kalkık kol vuruşta sağa-sola
        Rr[0] += 38 * math.sin((t - 2.45) * 2 * math.pi / (2 * P))
    elif s == 3.95:
        L[0] -= 10 * math.sin(t * 2 * math.pi * 8)
        Rr[0] += 10 * math.sin(t * 2 * math.pi * 8)
    elif s == 4.48:                                   # bilek çırpma: yarım vuruşta aşağı-yukarı
        L[1] += 32 * math.sin((t - 4.48) * 2 * math.pi / (P / 2))
        Rr[1] += 32 * math.sin((t - 4.48) * 2 * math.pi / (P / 2) + math.pi / 3)
    return [round(v, 1) for v in L], [round(v, 1) for v in Rr], a[3], a[4]


YER, EGIL, TILT, OMUZ, BAK, ELL, ELR, EZ = [], [], [], [], [], [], [], []
POZL, POZR = [], []
for n in range(int(SON * FPS) + 1):
    t = n / FPS
    v = vurus(t)
    faz = 2 * math.pi * (t - 3.16) / (2 * P)          # iki vuruşta bir sağ-sol
    sallan = math.sin(faz)
    guc = 1.0 if 0.28 <= t < 1.0 or 2.45 <= t < 3.95 else 0.55
    x = 540 + 14 * guc * sallan
    if 1.0 <= t < 1.28:                               # dönüş: gövde savrulur
        x += 20 * math.sin((t - 1.0) / 0.28 * math.pi)
    y = 1840 + 9 * v
    YER.append([R3(t), round(x, 1), round(y, 1), 1500])
    eg = 3 * guc * sallan + (-9 * math.sin((t - 1.0) / 0.28 * math.pi) if 1.0 <= t < 1.28 else 0) + (4 if 1.3 <= t < 1.9 else 0)
    EGIL.append([R3(t), round(eg, 2)])
    tl = 7 * math.sin(faz + 0.6) + (-10 if 3.95 <= t < 4.45 else 0)
    TILT.append([R3(t), round(tl, 2)])
    OMUZ.append([R3(t), round(-0.7 * v, 3)])
    EZ.append([R3(t), round(0.03 * v, 4)])
    by = -0.25 if 3.95 <= t < 4.45 else 0.05      # başı geri atınca yukarı bakar
    BAK.append([R3(t), round(0.12 * math.sin(faz), 3), by, round(0.1 * math.sin(faz), 3)])
    L, Rr, pl, pr = kol(t)
    ELL.append([R3(t), *L])
    ELR.append([R3(t), *Rr])
    if not POZL or POZL[-1][1] != pl:
        POZL.append([R3(t), pl])
    if not POZR or POZR[-1][1] != pr:
        POZR.append([R3(t), pr])

ECE = {"id": "ece_badi_guzel", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.3,
       "yer": YER, "egil": EGIL, "tilt": TILT, "omuzDus": OMUZ, "bak": BAK, "elL": ELL, "elR": ELR, "elPozL": POZL, "elPozR": POZR, "ezil": EZ,
       "duygu": [[0, "mutlu"], [1.3, "gulen"], [1.95, "mutlu"], [3.95, "gulen"], [4.5, "mutlu"]],
       "agzi": [[0.0, 0.3], [2.0, 2.4], [4.0, 4.3]], "nefes": [[0, 1.6]],
       "gozKis": [[0, 0, 0], [1.3, 0.35, 0.35], [1.9, 0, 0], [3.95, 0.4, 0.4], [4.45, 0, 0]]}
CAM = [[0, 540, 1060, 1.42], [SON, 540, 1050, 1.48]]
ORTAK = {"kurgu": [[0, "dans"]], "cam": {"dans": CAM}, "titre": {"dans": 0.6}, "kar": {"dans": {"ece": ECE}}, "vurus": VUR, "gren": [[0, 0.04]]}


def ins(t0, dur):
    return {"type": "insert", "dur": dur, "kind": "b13_wc", "text": [json.dumps({**ORTAK, "t0": t0}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Dans", "transition": "kesme", "cast": {}, "music": {"name": "yok"},
           "beats": [ins(0.0, SON)]}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Dans (deneme)", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"{SON} sn, vuruşlar {VUR}")
