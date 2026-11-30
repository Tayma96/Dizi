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
SEC = {"E1": "D_01", "E2": "D_03", "E3": "D_05"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


POP = 11.2
BAS = {"E1": 2.2, "E2": 6.9, "E3": POP + 0.35}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 20.0


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b)

CAM = [[0, 540, 940, 1.1], [2.0, 600, 1090, 2.6], [4.6, 605, 1105, 3.0], [5.0, 607, 1115, 3.6], [6.7, 607, 1116, 3.8],
       [6.9, 590, 1080, 2.6], [9.4, 592, 1085, 2.75], [9.6, 607, 1118, 4.0], [POP, 607, 1118, 4.3], [14.7, 607, 1118, 4.3],
       [15.3, 540, 1180, 1.3], [17.0, 540, 1170, 1.35], [17.4, 600, 1090, 2.0], [SON, 602, 1095, 2.3]]
ECE = {"id": "ece_badi", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "sacDagin": True,
       "yer": [[0, 540, 2080, 1300]],
       "bak": [[0, 0.0, 0.05, -0.12], [4.6, 0.1, 0.25, -0.15], [6.9, 0.0, 0.0, -0.05], [9.5, 0.1, 0.25, -0.15], [POP + 0.3, 0.0, 0.0, -0.05],
               [12.9, 0.0, 0.0, 0.0], [15.3, -0.4, 0.4, -0.3], [16.8, 0.0, 0.1, -0.1], [18.4, 0.0, 0.0, 0.0]],
       "duygu": [[0, "ofkeli"], [4.6, "kararli"], [6.9, "kararli"], [9.6, "ofkeli"], [POP + 0.3, "gulen"], [14.7, "mutlu"], [17.9, "gulen"]],
       "gozKis": [[0, 0, 0], [9.6, 0, 0], [10.0, 0.6, 0.6], [POP, 0.6, 0.6], [POP + 0.2, 0, 0]],
       "tilt": [[0, -4], [4.6, -7], [9.6, -7], [10.4, -10], [POP, -8], [POP + 0.4, 2], [14.7, 0], [17.4, -6], [18.4, 0]],
       "basParmak": [[0, 0], [4.6, 0], [5.0, 1], [POP + 0.2, 1], [POP + 0.6, 0]],
       "sivSik": [[0, 0], [5.0, 0], [5.8, 0.4], [9.6, 0.4], [11.0, 1.0], [POP, 1.0]],
       "sivBeyaz": [[0, 0], [5.0, 0], [6.2, 1.0]],
       "sivBitti": [[0, 0], [POP - 0.01, 0], [POP, 1]],
       "krem": [[0, 0], [17.89, 0], [17.9, 1]],
       "elL": [[0, -130, -425], [15.4, -130, -425], [15.7, -185, -420], [16.2, -185, -420], [16.5, -130, -425]],
       "elR": [[0, 130, -425], [16.3, 130, -425], [16.6, -150, -430], [16.9, -150, -430], [17.5, 95, -690], [18.1, 95, -690], [18.5, 130, -425]],
       "tutR": [[0, None], [16.8, "kremTup"], [18.4, None]],
       "konus": [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in ("E1", "E2", "E3")]}
ORTAK = {"kurgu": [[0, "ayna"]], "cam": {"ayna": CAM}, "titre": {"ayna": 1}, "sars": [[0, 0], [9.6, 0], [10.2, 0.12], [POP, 0.2], [POP + 0.3, 0]],
         "fiskir": POP, "irinMerkez": [545, 950], "silme": [12.95, 14.7], "kutuAcik": [[0, 0], [15.6, 0], [16.1, 1]],
         "kar": {"ayna": {"ece": ECE}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/sehir", 0.08, sure=SON, zarf=[[0, 1], [SON, 1]]),
       E(0, "muzik/hafif_komik", 0.14, sure=9.6, zarf=[[0, 1], [9.0, 1], [9.6, 0]]),
       E(POP - 0.05, "b11e_patlama", 0.8), E(12.95, "b11e_silme", 0.6, sure=1.75),
       E(15.6, "el_kagit_tezgah", 0.45),
       E(14.7, "muzik/hafif_komik", 0.14, sure=R3(SON - 14.7), zarf=[[0, 0], [0.8, 1], [R3(SON - 15.5), 1], [R3(SON - 14.7), 0]])]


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
