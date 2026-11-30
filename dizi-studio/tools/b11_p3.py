"""7/24 Bölüm 10,5 (dosyalar 724-11-*), Parça 3 (kullanıcının metni AYNEN: bolumler.md; doğaçlama serbest).
Ece saçını açar, adım adım makyaj (sünger/fondöten -> sivilce kaybolur, pudra, far, eyeliner, rimel, kaş, allık, ruj);
son hâl B (doğal + hafif dudak rengi; kullanıcı onaylı). 4 numaralı bakış (yan, süzen), öpücük, gülüp işaret parmağını dişine;
aynada arkasında başsız Mert, kolunun altında başı: "Beni neden öldürdün Ece..". Bitiş kartı 7/24 + BÖLÜM 10,5.
Kullanım: python3 tools/b11_p3.py -> public/episodes/724-11-p3.json + public/voice/724-11-p3/manifest.json
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-11-p3"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-11-p3-ses/manifest.json"))
M1 = dict(MS["J_01"])
M1["file"] = "voice/724-11-p3-ses/J_01_eko.mp3"
M1["duration"] = 2.4   # altyazı kelimelerle biter; yankılı ses dosyası (3,79 sn) sonuna kadar çalar
M1["text"] = "Beni neden öldürdün Ece.."
D = float(M1["duration"])
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


GOR = 24.0          # Mert belirmeye başlar
BAS_M = 25.7        # replik
L = {"M1": fr(BAS_M - VF)}
CIG = 28.3                                     # çığlık: Mert'in cümlesi bitince
SON = 30.4
KS = json.load(open(f"{K}/public/voice/724-11-p3-ses2/manifest.json"))["K_02"]


def kesme(liste, t, a, b=None, t1=None):
    if liste:
        liste.append([R3(t - 0.004)] + liste[-1][1:])
    liste.append([R3(t)] + list(a))
    if b:
        liste.append([R3(t1 - 0.004)] + list(b))


AY = []
kesme(AY, 0, (560, 1000, 1.6), (560, 990, 1.72), 3.2)            # saç
kesme(AY, 3.2, (637, 1100, 4.0), (637, 1102, 4.3), 6.6)          # sünger: sivilce kaybolur
kesme(AY, 6.6, (585, 1040, 2.0), (580, 1035, 2.1), 8.0)          # pudra
kesme(AY, 8.0, (619, 1040, 5.2), (619, 1042, 5.6), 11.6)         # göz: far, eyeliner, rimel (ağız açık)
kesme(AY, 11.6, (600, 1000, 3.0), (600, 1002, 3.1), 12.6)        # kaş
kesme(AY, 12.6, (605, 1065, 2.6), (605, 1062, 2.7), 14.0)        # allık
kesme(AY, 14.0, (560, 1155, 4.6), (560, 1155, 5.0), 17.6)        # dudak: ruj, mm-pa, parlatıcı
kesme(AY, 17.6, (560, 1100, 3.0), (560, 1010, 1.55), 20.6)       # açılış: yavaşça geri çekilir
kesme(AY, 20.6, (585, 1035, 2.1), (585, 1030, 2.2), GOR)         # 4 no bakış, öpücük, gülüş, parmak dişte
AY += [[GOR + 1.4, 650, 1050, 1.3], [27.2, 640, 1048, 1.36], [CIG - 0.004, 625, 1046, 1.48], [CIG + 0.12, 585, 1035, 2.5], [SON, 585, 1032, 2.7]]   # Mert belirir -> ikisi -> çığlıkta yüze hızla

# makyaj: [fondöten, kaş, far, eyeliner, rimel, allık, aydınlatıcı, ruj, parlatıcı] (B: yalnız fondöten + ruj + parlatıcı görünür)
MK = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [3.5, 0, 0, 0, 0, 0, 0, 0, 0, 0], [6.3, 1, 0, 0, 0, 0, 0, 0, 0, 0],
      [14.5, 1, 0, 0, 0, 0, 0, 0, 0, 0], [16.3, 1, 0, 0, 0, 0, 0, 0, 1, 0], [16.9, 1, 0, 0, 0, 0, 0, 0, 1, 0], [17.2, 1, 0, 0, 0, 0, 0, 0, 1, 1]]

# sağ el: aletler (uç yukarı; el = uç hedefi + alet boyu)
# el hedefleri = alet UCU hedefi - alet ofseti (alet 0,55 ölçek, sağ elde 15° eğik: uç = el + (0,26T, -0,97T))
OF = {"sunger": (21, -80), "pudraFirca": (29, -107), "farFirca": (23, -85), "eyeliner": (20, -74), "kasKalemi": (18, -68), "rimel": (17, -64), "ruj": (14, -51)}


def el(alet, x, y):
    ox, oy = OF[alet]
    return [x - ox, y - oy]


ER = [[0, 130, -425], [0.3, 130, -425], [0.8, 115, -905], [1.0, 115, -905], [1.25, 160, -960], [1.7, 140, -700], [2.0, 130, -425], [3.2, 130, -425]]
t = 3.4
while t < 6.3:                                                     # süngerle sivilceye tıpırtı (yanak)
    ER.append([R3(t)] + el("sunger", 52, -738)); ER.append([R3(t + 0.15)] + el("sunger", 60, -722)); t += 0.3
ER += [[6.45, 130, -425], [6.7] + el("pudraFirca", 62, -735), [7.1] + el("pudraFirca", 10, -860), [7.4] + el("pudraFirca", -10, -870), [7.7] + el("pudraFirca", -58, -735), [7.95] + el("pudraFirca", 30, -760),
       [8.1] + el("farFirca", 28, -806), [8.4] + el("farFirca", 55, -808), [8.7] + el("farFirca", 30, -806), [8.95] + el("farFirca", 55, -810),
       [9.05] + el("eyeliner", 20, -797), [10.1] + el("eyeliner", 66, -803),
       [10.2] + el("rimel", 40, -790), [10.45] + el("rimel", 40, -812), [10.65] + el("rimel", 40, -790), [10.9] + el("rimel", 42, -814), [11.1] + el("rimel", 40, -790), [11.35] + el("rimel", 42, -814), [11.55, 130, -425],
       [11.7] + el("kasKalemi", 22, -824), [12.0] + el("kasKalemi", 48, -830), [12.2] + el("kasKalemi", 26, -824), [12.5] + el("kasKalemi", 60, -828),
       [12.7] + el("pudraFirca", 55, -735), [13.0] + el("pudraFirca", 68, -748), [13.3] + el("pudraFirca", 50, -722), [13.6] + el("pudraFirca", 64, -740), [13.9] + el("pudraFirca", 55, -730), [13.98, 130, -425],
       [14.1] + el("ruj", -20, -704), [14.6] + el("ruj", 20, -704), [15.2] + el("ruj", -18, -699), [15.6] + el("ruj", 18, -699), [16.2] + el("ruj", 0, -702), [16.4, 130, -425],
       [22.0, 130, -425], [22.5, 6, -656], [24.6, 6, -656], [25.3, 40, -600], [CIG - 0.1, 40, -600], [CIG + 0.15, 70, -735], [SON, 72, -738]]   # parmak dişte -> korkuyla iner -> yanağına
EL = [[0, -130, -425], [0.3, -130, -425], [0.8, -115, -905], [1.0, -115, -905], [1.3, -150, -860], [1.8, -150, -790], [2.4, -140, -650], [2.8, -130, -425],
      [18.4, -130, -425], [18.75, -140, -760], [19.2, -175, -560], [19.7, -130, -425], [CIG - 0.1, -130, -425], [CIG + 0.15, -70, -735], [SON, -72, -738]]           # saçını omzundan geri atar
ECE = {"id": "ece_badi", "idler": [[0, "ece_badi"], [1.05, "ece_badi_guzel"]], "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True,
       "yer": [[0, 560, 2200, 1480]], "mk": MK, "elR": sorted(ER, key=lambda k: k[0]), "elL": EL,
       "tutR": [[0, None], [0.95, "toka"], [1.7, None], [3.3, "sunger"], [6.4, None], [6.6, "pudraFirca"], [8.0, "farFirca"], [9.0, "eyeliner"],
                [10.15, "rimel"], [11.55, None], [11.65, "kasKalemi"], [12.6, "pudraFirca"], [13.98, None], [14.05, "ruj"], [16.35, None]],
       "elPozR": [[0, "tut"], [9.0, "tutam"], [11.55, "tut"], [11.65, "tutam"], [12.6, "tut"], [14.05, "tutam"], [16.35, "acik"], [22.0, "isaret"], [25.0, "acik"]],
       "elPozL": [[0, "tut"], [1.8, "acik"]], "solgun": [[0, 0], [24.6, 0], [25.4, 0.7]], "nefes": [[0, 1.0], [24.6, 1.0], [24.9, 3.6]],
       "gozSok": [[0, 0], [24.55, 0], [24.8, 0.95], [CIG - 0.05, 0.95], [CIG, 1.0]],
       "konus": [{"t": R3(CIG), "cues": KS["mouth"]}],
       "sivBitti": [[0, 1]], "krem": [[0, 1]],
       "tilt": [[0, 0], [1.05, -12], [1.45, 11], [1.85, -8], [2.25, 6], [2.65, -3], [3.0, 0], [3.2, -8], [8.0, -4], [14.0, 0], [18.6, 8], [19.4, -3], [20.6, -6],
                [22.0, 7], [GOR, 6], [24.6, 4]] + [[R3(24.8 + i * 0.16), (2.2 if i % 2 else -2.2)] for i in range(21)] + [[CIG, 0], [CIG + 0.3, -6], [SON, -4]],
       "bak": [[0, 0.1, 0.1, 0.0], [3.2, 0.3, 0.2, -0.15], [8.0, 0.2, 0.1, -0.1], [14.0, 0.0, 0.25, 0.0], [17.6, 0.0, 0.0, 0.0],
               [20.6, 0.6, -0.1, 0.38], [21.3, 0.55, -0.12, 0.35], [22.0, 0.3, -0.1, 0.25], [24.5, 0.3, -0.1, 0.25], [24.75, 0.75, -0.05, 0.15], [CIG, 0.75, -0.05, 0.15], [CIG + 0.1, 0.0, -0.1, 0.0]],
       "duygu": [[0, "mutlu"], [3.2, "notr"], [8.0, "dusunceli"], [10.15, "agizAcik"], [11.55, "notr"], [14.0, "notr"], [17.6, "mutlu"],
                 [20.6, "alayci"], [21.3, "notr"], [21.9, "gulen"], [23.0, "mutlu"], [24.6, "korkmus"], [CIG, "dehset"]],
       "gozKis": [[0, 0, 0], [20.5, 0, 0], [20.7, 0.4, 0.4], [21.9, 0.25, 0.25]],
       "opucuk": [[0, 0], [21.2, 0], [21.3, 1], [21.85, 1], [21.9, 0]],
       "agzi": [[22.0, 22.9]], "sacDagin": True,
       # saç açılınca dalgalanır (savrulur), sonra canlı kalır
       "sacDalga": [[0, 0], [1.0, 0], [1.2, 1.0], [2.6, 1.0], [3.4, 0.35], [18.4, 0.35], [18.8, 0.9], [19.8, 0.35]]}
MERT = {"id": "mert724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "yer": [[0, 780, 1720, 1050]],
        "elL": [[0, -130, -430]], "elR": [[0, 150, -470]], "elPozR": [[0, "acik"]], "elPozL": [[0, "acik"]], "duygu": [[0, "notr"]]}
MERT_BAS = {"id": "mert724", "yer": [[0, 1010, 1700, 1050]], "basYer": [[0, 925, 1165, -16]], "solgun": [[0, 1]], "duygu": [[0, "uzgun"]],
            "bak": [[0, -0.6, 0.0, -0.5]], "bosGoz": [[0, 0.45]], "elLara": [[99, 99]], "elRara": [[99, 99]],
            "konus": [{"t": R3(L["M1"] + VF), "cues": M1["mouth"]}]}
ORTAK = {"kurgu": [[0, "ayna"]], "cam": {"ayna": AY}, "titre": {"ayna": 1}, "kutuAcik": [[0, 1]],
         "mertGor": [[0, 0], [GOR, 0], [GOR + 1.0, 1]], "titrek": [[GOR - 0.4, GOR + 0.8]], "soguk": [[0, 0], [GOR - 0.1, 0], [GOR + 0.6, 1]],
         "karart": [[0, 0], [SON - 0.45, 0], [SON - 0.15, 1]], "hepsiTitrer": [[CIG, SON]],
         "sars": [[0, 0], [CIG - 0.01, 0], [CIG + 0.05, 0.45], [SON, 0.3]],
         "buyu": [[0, 0], [1.0, 0], [1.3, 1], [2.8, 1], [3.4, 0]], "buyuT": 1.0,
         "kar": {"ayna": {"ece": ECE, "mert": MERT, "mertBas": MERT_BAS}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/sehir", 0.06, sure=GOR, zarf=[[0, 1], [GOR, 1]]),
       E(0, "muzik/romantik", 0.18, sure=R3(GOR - 0.1), zarf=[[0, 0], [1.0, 1], [16.0, 1], [17.6, 1.4], [GOR - 0.6, 1.3], [GOR - 0.1, 0]]),
       E(1.0, "el_kumas_burus", 0.35), E(1.05, "b11_buyu", 0.55),
       E(3.5, "b11e_sunger", 0.55), E(5.0, "b11e_sunger", 0.5), E(6.7, "b11e_firca", 0.5), E(8.1, "b11e_firca", 0.35),
       E(12.7, "b11e_firca", 0.45), E(14.05, "b11e_ruj", 0.6), E(16.6, "b11e_mmpa", 0.6),
       E(21.4, "b11e_mmpa", 0.55), E(22.0, "b11_kikir", 0.6),
       E(GOR - 0.4, "b11_cizirti", 0.55), E(24.6, "el_nefes_tutma", 0.5), E(CIG, "b11_ciglik", 1.0), E(CIG, "b11_cizirti", 0.5), E(GOR - 0.1, "muzik/b10p2_drone_alt", 0.45, sure=R3(SON - GOR + 0.1), zarf=[[0, 0], [0.8, 1], [R3(CIG - GOR), 1.3], [R3(SON - GOR + 0.1), 1.3]])]


def bolumler():
    sin = sorted(set([0.0, SON, CIG] + list(L.values())))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def ins(t0):
    return {"kind": "b11_ev", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    os.makedirs(VD, exist_ok=True)
    ar = [(a, b) for a, b, _r in bolumler()]
    BOLUK = sfx_bol.bol(SFX, ar, K)
    beats, man = [], {}
    for j, (a, b, r) in enumerate(bolumler()):
        ek = ins(a)
        if r:
            bb = {"type": "line", "who": "mert724", "text": M1["text"], "emotion": "notr", "gapAfter": round((b - a) - D, 4), "ekle": ek, "label": "MERT"}
            man[f"i_{j + 1:02d}"] = M1
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Ece'nin odası · ayna", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 10, "title": "Bölüm 10,5 · Parça 3",
          "endCard": {"no": "10,5", "yazisiz": True, "sure": 4}, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn + kart; vuruş {len(beats)}")
