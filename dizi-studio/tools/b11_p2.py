"""7/24 Bölüm 11, Parça 2 (kullanıcının metni AYNEN: bolumler.md "Bölüm 11, Parça 2"; doğaçlama serbest).
Ece aynada sivilcesini sıkar; irin kameraya (aynaya) fışkırır; "Yırtıllll!" ekran leş gibiyken (kullanıcı: meme);
ıslak mendille siler; kutuyu açıp kremi sürer.
Doğaçlamalar (bildirilir): sıkarken yüz gerilir + kamera titrer, başparmak tırnakları pembe ojeli, mendil iki geçişte siler
(ilk geçiş sıvazlar), kutuda üç tüp; krem sürdükten sonra memnun gülümseme.
Kullanım: python3 tools/b11_p2.py -> public/episodes/724-11-p2.json + public/voice/724-11-p2/manifest.json
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-11-p2"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-11-p2-ses/manifest.json"))
MS.update(json.load(open(f"{K}/public/voice/724-11-p2-ses2/manifest.json")))
SEC = {"E1": "D_01", "E2": "D_03", "E3": "H_02"}     # E3: hırslı "Yırtıllll!" (v2)
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


POP = 11.9
BAS = {"E1": 0.9, "E2": 6.7, "E3": 12.4}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 24.0


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b)


def kesme(liste, t, a, b=None, t1=None):
    if liste:
        liste.append([R3(t - 0.004)] + liste[-1][1:])
    liste.append([R3(t)] + list(a))
    if b:
        liste.append([R3(t1 - 0.004)] + list(b))


KUR = [[0, "ayna"], [3.4, "makro"], [6.6, "ayna"], [9.5, "makro"], [12.35, "ayna"], [14.6, "makro"], [15.6, "ayna"], [21.0, "makro"], [22.4, "ayna"]]
AY = []
kesme(AY, 0, (540, 940, 1.1), (592, 1050, 2.15), 3.4)            # eğilir, kamera onunla yaklaşır
kesme(AY, 6.6, (590, 1060, 2.2), (588, 1055, 2.35), 9.5)         # "Bugün senle vedalaşıyoruz yiğidim"
kesme(AY, 12.35, (590, 1050, 2.25), (590, 1048, 2.3), 13.9)      # irinin ardında: "Yırtıllll!"
kesme(AY, 13.9, (590, 1040, 2.25), (590, 1028, 2.2), 14.6)       # aynaya yaklaşır, inceler
kesme(AY, 15.6, (590, 1030, 2.2), (590, 1036, 2.1), 16.4)
kesme(AY, 16.4, (590, 1040, 2.0), (588, 1044, 2.05), 18.8)       # ıslak mendil
kesme(AY, 18.8, (540, 1180, 1.3), (540, 1170, 1.36), 21.0)       # kutu, tüp
kesme(AY, 22.4, (595, 1060, 2.0), (595, 1052, 2.12), SON)        # memnun
MK = []
kesme(MK, 3.4, (540, 1060, 0.72), (540, 990, 0.95), 6.6)            # makro: zonklama, hafif sıkma, sahte bitiş
kesme(MK, 9.5, (540, 1030, 0.82), (540, 930, 1.3), POP)          # makro: iyice sıkma (sürünerek yaklaşır)
MK += [[POP + 0.05, 540, 915, 1.5], [POP + 0.18, 540, 930, 1.26], [12.346, 540, 925, 1.3]]   # çarpmada kamera geri teper
kesme(MK, 14.6, (540, 905, 1.45), (540, 890, 1.6), 15.6)         # makro: halat gibi çıkmaya devam eden irin (camın ardında)
kesme(MK, 21.0, (540, 920, 1.2), (540, 910, 1.3), 22.4)          # makro: krem
CAM = {"ayna": AY, "makro": MK}

ECE = {"id": "ece_badi", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "sacDagin": True,
       "yer": [[0, 540, 2080, 1300], [0.2, 540, 2080, 1300], [1.4, 560, 2200, 1480], [13.9, 560, 2200, 1480], [14.6, 560, 2260, 1600],
               [16.4, 560, 2200, 1480], [18.8, 560, 2200, 1480], [19.3, 540, 2080, 1300], [22.2, 540, 2080, 1300], [22.4, 560, 2200, 1480]],
       "bak": [[0, 0.0, 0.05, 0.0], [0.6, 0.3, 0.22, -0.15], [3.4, 0.3, 0.22, -0.15], [6.6, 0.05, 0.05, -0.08], [9.3, 0.3, 0.22, -0.15],
               [12.35, 0.0, -0.05, 0.0], [13.9, 0.1, 0.1, -0.05], [16.4, 0.0, 0.0, 0.0], [18.8, -0.4, 0.45, -0.3], [21.0, 0.25, 0.2, -0.1], [22.4, 0.0, 0.0, 0.0]],
       "duygu": [[0, "igrenmis"], [6.6, "kararli"], [12.35, "ofkeli"], [13.9, "supheli"], [16.4, "igrenmis"], [18.8, "notr"], [22.4, "mutlu"], [23.2, "gulen"]],
       "gozKis": [[0, 0, 0], [12.35, 0, 0], [12.4, 0.35, 0.35], [13.9, 0.5, 0.5], [16.4, 0, 0]],
       "goz": [[0, 0], [22.39, 0], [22.4, 1], [22.9, 1], [23.1, 0]],
       "tilt": [[0, 0], [1.4, -9], [6.6, -6], [9.4, -9], [12.35, -2], [12.6, 4], [13.3, -2], [13.9, -8], [16.4, -4], [18.8, 0], [22.4, -5], [24.0, 3]],
       "nefes": [[0, 1.0], [9.2, 1.0], [9.4, 3.0], [9.6, 0.2]],
       "basParmak": [[0, 0], [6.55, 0], [6.6, 1], [12.3, 1], [12.35, 0]],
       "sivSik": [[0, 0.35]], "sivBeyaz": [[0, 1]],
       "sivBitti": [[0, 0], [POP - 0.01, 0], [POP, 1]],
       "krem": [[0, 0], [21.69, 0], [21.7, 1]],
       "elR": [[0, 130, -425], [12.45, 130, -425], [12.7, 150, -950], [13.3, 150, -950], [13.6, 130, -425], [16.3, 130, -425],
               [16.5, 240, -760], [18.8, 240, -760], [19.0, 130, -425], [19.8, 130, -425], [20.1, -150, -430], [20.3, -150, -430], [20.8, 60, -620], [21.0, 60, -620], [22.4, 130, -425]],
       "elL": [[0, -130, -425], [18.9, -130, -425], [19.2, -185, -420], [19.7, -185, -420], [20.0, -130, -425]],
       "tutR": [[0, None], [20.3, "kremTup"], [21.0, None]],
       "agzi": [[21.7, 22.6]],
       "konus": [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in ("E1", "E2", "E3")]}
MAKRO = {"sik": [[0, 0], [4.3, 0], [5.6, 0.45], [6.0, 0.45], [6.5, 0.35], [9.6, 0.35], [11.4, 1.0], [POP, 1.0], [16.4, 1.0], [16.5, 0]],
         "beyaz": [[0, 0.12], [4.6, 0.12], [5.8, 1.0]],
         "parmak": [[0, 0], [3.9, 0], [4.3, 1], [POP + 0.05, 1], [12.3, 0]],
         "titre": [[0, 0], [10.0, 0], [10.8, 0.6], [11.6, 1.0], [POP, 0]],
         "damla": [[0, 0], [10.6, 0], [11.0, 1.0], [11.5, 1.0], [11.6, 0]],
         "halat": [[0, 0], [POP, 0.15], [14.6, 0.4], [15.6, 1.0], [16.4, 1.0], [16.5, 0]],
         "krem": [[0, 0], [21.45, 0], [21.75, 1]],
         "kremEl": [[0, 900, 2400, 0], [21.0, 900, 2400, 0], [21.01, 860, 1700, 1], [21.45, 610, 990, 1], [21.85, 610, 990, 1], [22.35, 900, 1800, 0]]}
ORTAK = {"kurgu": KUR, "cam": CAM, "titre": {"ayna": 1, "makro": 0.6},
         "sars": [[0, 0], [POP - 0.01, 0], [POP + 0.02, 0.55], [POP + 0.12, 0], [12.24, 0.25], [12.32, 0], [16.55, 0], [16.7, 0.05], [18.7, 0.05], [18.8, 0]],
         "fiskir": POP, "irinMerkez": [540, 930], "silme": [16.55, 18.75], "kutuAcik": [[0, 0], [19.2, 0], [19.7, 1]],
         "makro": MAKRO, "kar": {"ayna": {"ece": ECE}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/sehir", 0.07, sure=SON, zarf=[[0, 1], [SON, 1]]),
       E(0, "muzik/hafif_komik", 0.14, sure=9.5, zarf=[[0, 1], [8.9, 1], [9.5, 0]]),
       E(4.5, "b11e_tup", 0.22),                                        # hafif sıkmada deri ezilmesi
       E(9.35, "b11_gerilim", 0.55, sure=2.2, zarf=[[0, 0.5], [2.0, 1], [2.2, 0]]),
       E(9.8, "b11_inleme", 0.7),
       E(POP - 0.04, "b11e_patlama", 0.95), E(POP + 0.08, "el_b5_vurus", 0.55, sure=0.6), E(12.22, "b11e_patlama", 0.45, kirp=0.3),
       E(12.6, "b11e_akis", 0.45), E(14.6, "b11e_akis", 0.4),
       E(16.3, "b11e_mendil", 0.6), E(16.55, "b11e_silme", 0.6, sure=2.2),
       E(16.3, "muzik/hafif_komik", 0.13, sure=R3(SON - 16.3), zarf=[[0, 0], [0.8, 1], [R3(SON - 17.0), 1], [R3(SON - 16.3), 0]]),
       E(19.25, "el_kagit_tezgah", 0.4), E(20.5, "b11e_tup", 0.5), E(21.7, "b11_ohh", 0.8)]


def bolumler():
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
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
            bb = {"type": "line", "who": "ece_sivil", "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": "ECE"}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Ece'nin odası · ayna", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 2", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}")
