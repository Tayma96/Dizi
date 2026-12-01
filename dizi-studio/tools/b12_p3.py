"""7/24 Bölüm 11 (yeni; dosyalar 724-12-*), Parça 3 (kullanıcının metni AYNEN: bolumler.md "Bölüm 11 (yeni) Parça 3"; doğaçlama serbest).
Rüya: Ece gözetim odasında gözlerini açar (FPS, 2D) -> uyuyan anne elini tutuyor -> "Anne..." -> monitörün bipi durur -> "Noluyor?"
-> "Anne! Anne!" (sarsar, uyanmaz) -> "Kimse yok mu?!" -> başını perdeye çevirir: görüntü FOTOĞRAF GERÇEKLİĞİNE geçer (kullanıcı kararı:
yalnız canavar sahnesi gerçekçi) -> perdenin altında toynaklar (tak tak), perde içeriden kabarır, Ece nefes nefese -> perde açılır,
jumpscare (gerçekçi) -> 2D: Ece çığlıkla uyanır, anne irkilir, sarılır: "Bir şey yok kızım, buradayım, tamam."
Gerçekçi kamera (gren, renk kayması, lens bükülmesi) render sonrası ffmpeg ile yalnız 13.2-21.15 aralığına uygulanır (tools/render notu aşağıda).
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-12-p3"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-12-p3-ses/manifest.json"))
SEC = {"E1": "A_01", "E2": "A_04", "E3": "A_05", "E4": "A_08", "A1": "A_10"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"E1": "ece_sivil", "E2": "ece_sivil", "E3": "ece_sivil", "E4": "ece_sivil", "A1": "anne724"}
LABEL = {"E1": "ECE", "E2": "ECE", "E3": "ECE", "E4": "ECE", "A1": "ANNE"}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"E1": 1.0, "E2": 5.9, "E3": 8.0, "E4": 10.55, "A1": 23.2}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 30.0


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


T_FOTO, T_JUMP, T_UYAN = 13.2, 20.4, 21.15
KUR = [[0, "pov2d"], [T_FOTO, "foto"], [T_JUMP, "jump"], [T_UYAN, "uyanis"]]

# ---------------- POV (2D): tavan -> anne -> monitör -> anne (sarsar) -> etrafa -> perdeye savrulur
POV = [[0, 560, 520, 1.15], [1.5, 560, 560, 1.15], [3.0, 400, 1290, 1.12], [5.25, 410, 1300, 1.13], [5.9, 1090, 820, 1.3], [7.5, 1090, 830, 1.32],
       [8.0, 420, 1300, 1.12], [10.4, 430, 1290, 1.12], [11.0, 700, 980, 1.02], [12.2, 690, 1000, 1.03], [12.95, 1060, 1080, 1.08], [13.2, 1560, 1250, 1.12]]
KAPAK = [[0, 0], [0.35, 0], [0.75, 0.32], [1.0, 0.12], [1.5, 0.55], [2.2, 0.8], [3.0, 0.92], [4.2, 0.92], [4.28, 0], [4.36, 0], [4.46, 0.94],
         [8.25, 0.96], [8.33, 0], [8.41, 0], [8.5, 1.0], [12.2, 1.0], [12.28, 0.1], [12.36, 0.1], [12.45, 1.02]]
BULAN = [[0, 16], [1.6, 11], [2.8, 4], [3.4, 1.2], [12.9, 1.2], [13.2, 22]]
BIP = [R3(0.2 + i * 0.95) for i in range(6)]                                        # 0.2 .. 4.95 (sonra ritim durur)
BIP += [R3(T_UYAN + 0.5 + i * 0.52) for i in range(6)]                              # uyanınca hızlı
BIP += [R3(T_UYAN + 0.5 + 6 * 0.52 + i * 0.7) for i in range(9) if T_UYAN + 0.5 + 6 * 0.52 + i * 0.7 < SON]
RITIM_DUR = [5.3, T_UYAN + 0.4]
ANNE_P = {"id": "anne724", "yay": 1, "dogalKol": True, "oje": "#e8b8a0", "yer": [[0, 300, 2420, 1400]], "goz": [[0, 1]],
          "duygu": [[0, "notr"]], "tilt": [[0, 14], [8.1, 14], [8.3, 4], [8.5, 16], [8.7, 6], [8.9, 15], [9.2, 5], [9.5, 15], [10.2, 12]],
          "bak": [[0, 0.1, 0.6, 0.05]], "nefes": [[0, 0.8]], "kirpmaz": [[0, 99]], "egil": [[0, 6]]}

# ---------------- FOTO (gerçekçi): yukarıdan aşağı bakış -> toynaklar -> kabarma
FOTO = [[T_FOTO, 540, 640, 1.38], [13.55, 540, 700, 1.34], [14.5, 540, 1060, 1.12], [16.2, 545, 1040, 1.13], [17.6, 540, 900, 1.2], [20.15, 540, 860, 1.26], [T_JUMP, 540, 860, 1.26]]
TAK_T = [14.1, 14.62, 15.9, 16.45, 17.9, 18.55, 19.3]
TAKLAR = [[t, i % 2] for i, t in enumerate(TAK_T)]
KABAR = [[16.2, 0], [17.2, 0.55], [18.4, 0.85], [19.6, 1.0], [20.12, 1.05], [20.3, 0.3]]
KABAR_YER = [[16.2, 560, 760], [17.6, 520, 745], [19.0, 575, 770], [20.2, 540, 760]]
FOTO_ISIK = [[T_FOTO, 0.7], [13.6, 1.0], [16.0, 0.95], [16.1, 0.82], [16.2, 0.97], [19.0, 0.9], [20.15, 0.75], [20.4, 0.75]]

# ---------------- UYANIŞ (2D): Ece doğrulur, çığlık; anne irkilir, kalkar, sarılır
ECE_U = {"id": "ece_badi_guzel", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]],
         "yer": [[0, 660, 1820, 1100]], "duygu": [[0, "dehset"], [21.9, "korkmus"], [25.6, "agliyor"]],
         "gozSok": [[0, 0.7], [21.6, 0.7], [22.0, 0.35], [25.6, 0.2]], "nefes": [[0, 3.6], [24.0, 3.0], [28.0, 2.2]],
         "bak": [[0, 0.2, 0.1, 0.1], [22.2, -0.6, 0.05, -0.5], [24.4, -0.5, 0.1, -0.4], [26.2, 0.75, 0.05, 0.6], [30, 0.8, 0.05, 0.62]],
         "tilt": [[0, -4], [22.0, 3], [26.2, -2]], "egil": [[0, -6], [21.5, 2]],
         "elL": [[0, -150, -430], [T_UYAN, -170, -470], [21.6, -40, -520], [23.0, -40, -520], [23.4, -150, -430]],
         "elR": [[0, 150, -430], [T_UYAN, 170, -470], [21.6, 40, -520], [23.0, 40, -520], [23.4, 150, -430]],
         "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]]}
ANNE_U = {"id": "anne724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "oje": "#e8b8a0",
          "yer": [[0, 40, 1960, 1180], [21.75, 40, 1960, 1180], [22.35, 440, 1830, 1160]], "otur": [[0, 21.75]], "yuru": [[21.8, 22.35]],
          "goz": [[0, 1], [21.4, 1], [21.5, 0]], "gozSok": [[0, 0], [21.5, 0], [21.55, 0.9], [22.4, 0.3]],
          "duygu": [[0, "notr"], [21.5, "korkmus"], [22.4, "uzgun"]], "tilt": [[0, 14], [21.5, 0], [22.4, 10], [26, 12]],
          "bak": [[0, 0.1, 0.6, 0.05], [21.55, 0.6, -0.1, 0.5], [22.4, 0.7, 0.15, 0.5]],
          "elL": [[0, -150, -430], [22.3, -150, -430], [22.75, 300, -600], [30, 300, -600]],
          "elR": [[0, 150, -430], [22.3, 150, -430], [22.8, 150, -760], [24.0, 150, -760], [24.5, 160, -720], [25.0, 150, -762], [25.5, 160, -720], [26.0, 150, -760]],
          "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "konus": konus(["A1"]), "nefes": [[0, 1.6]]}
UYAN = [[T_UYAN, 600, 1220, 1.08], [21.5, 590, 1230, 1.1], [23.0, 600, 1160, 1.3], [26.4, 640, 1130, 1.34], [SON, 760, 1000, 1.7]]

ORTAK = {"kurgu": KUR, "cam": {"pov2d": POV, "foto": FOTO, "jump": [[T_JUMP, 540, 960, 1.0]], "uyanis": UYAN},
         "titre": {"pov2d": 3.2, "foto": 5.0, "jump": 0, "uyanis": 1.4},
         "roll": {"pov2d": [[0, -6], [3.0, -2], [12.95, 2], [13.2, 9]], "foto": [[T_FOTO, 6], [14.0, 1.5], [17.0, -1], [20.2, 1]]},
         "sars": [[0, 0], [8.05, 0], [8.15, 0.12], [9.9, 0.12], [10.1, 0], [T_UYAN, 0], [T_UYAN + 0.03, 0.35], [21.5, 0]],
         "kapak3": KAPAK, "bulan3": BULAN, "bipler3": BIP, "ritimDur": RITIM_DUR,
         "sarsVar": [[0, 0], [7.85, 0], [8.1, 1], [10.0, 1], [10.3, 0]], "sarsEl": [[0, 420, 1560]],
         "taklar": TAKLAR, "kabar": KABAR, "kabarYer": KABAR_YER, "fotoIsik": FOTO_ISIK, "jumpT": T_JUMP, "anneArka": 22.3,
         "karart": [[0, 0], [SON - 0.45, 0], [SON, 1]],
         "kar": {"pov2d": {"anne": ANNE_P}, "uyanis": {"ece": ECE_U, "anne": ANNE_U}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/hastane", 0.1, sure=T_FOTO, zarf=[[0, 0], [1.0, 1], [12.0, 1], [T_FOTO, 0]]),
       *[E(t, "b12_ekg", 0.32, sure=0.3) for t in BIP],
       E(5.3, "muzik/b10p2_drone_alt", 0.26, sure=R3(T_JUMP - 5.3 - 0.25), zarf=[[0, 0], [2.0, 0.6], [8.0, 1], [R3(T_JUMP - 5.3 - 0.3), 1], [R3(T_JUMP - 5.3 - 0.25), 0]]),
       E(12.95, "whoosh", 0.45),
       E(T_FOTO, "b12p2_kalp", 0.42, sure=R3(T_JUMP - T_FOTO - 0.25)),
       *[E(t - 0.13, "b12p3_toynak", 0.85, kirp=0.13, sure=0.42) for t in TAK_T],
       E(14.6, "b12p3_nefes", 0.55, sure=5.0), E(19.6, "b12p3_nefes", 0.6, kirp=0.6, sure=0.55),
       E(16.25, "b12p2_perde", 0.3), E(18.4, "b12p2_perde", 0.35),
       E(T_JUMP - 0.04, "b12p3_jump", 1.0),
       E(T_UYAN - 0.02, "b12p3_uyan", 0.85),
       E(T_UYAN, "ortam/hastane", 0.1, sure=R3(SON - T_UYAN)),
       E(22.4, "b12p3_nefes", 0.32, kirp=1.0, sure=3.6, zarf=[[0, 1], [3.0, 0.6], [3.6, 0]]),
       E(26.0, "muzik/huzunlu_piyano", 0.08, sure=R3(SON - 26.0), zarf=[[0, 0], [1.2, 1], [R3(SON - 26.4), 1], [R3(SON - 26.0), 0]])]


def bolumler():
    sin = sorted(set([0.0, SON, T_FOTO, T_JUMP, T_UYAN] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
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
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Gözetim odası · rüya", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 3", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; bip {len(BIP)}")
