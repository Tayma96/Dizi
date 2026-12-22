"""7/24 Bölüm 19, final kancası devamı (bölüm id 724-20d; 724-20c'nin ardından ayrı render, kullanıcı kurguda sona ekler, ~22 sn).
Kullanıcı (15 Aralık 2026): "Devam ettir, canavar tüm marketi ele geçirsin." "Sadece devamını render et, ben editte sona eklerim."
Ayrıntıların hepsi [D] ana oturum: üçüncü adım; acil ışığında damarlar delikten zemine/duvara/tavana yayılır; ışıklar tek tek söner;
lider yerden doğrulur, damar ayağına ulaşır, karanlığa sürüklenir ("Nein!"); külahı delikten geri tükürülür; kapıya sıkışan iki cüce;
her yerde gözler açılır; saat; hepsi aynı anda kapanır; delikte tek dev göz çifti; siyah.
Genel modüller: b10p3.tsx DepoCanavar.damar (yayılan damar), CanavarGozler (karanlıkta parlayan gözler, gozKapa).
Kullanım: python3 tools/b20d.py
"""
import json
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b20 as B  # noqa: E402

H, A, R3, KARE, VF = B.H, B.A, B.R3, B.KARE, B.VF
K = B.K
EP = "724-20d"
SD = f"{K}/public/voice/{EP}"
VD = B.SD
os.makedirs(SD, exist_ok=True)
kad, it_ = B.kad, B.it_

# ================================================================== REPLİK [D]: lider sürüklenirken (v4, 34 kredi)
REPLIK = {"NN": ("lider", "Nein! Nein, nein, neiiin!", "(Hayır!)")}
ZM = json.load(open(f"{VD}/zaman.json"))
TAKE, D, L = {}, {}, {}
for r_, (kim, metin, ceviri) in REPLIK.items():
    f = f"{VD}/{r_}.mp3"
    d = B.sure_oku(f)
    words = [{"w": k, "start": a, "end": b} for k, (a, b) in zip(metin.split(), ZM[r_])]
    son = words[-1]
    for c in ceviri.split(" "):
        words.append({"w": c, "start": son["start"], "end": son["end"]})
    TAKE[r_] = {"file": f"voice/{B.EP}/{r_}.mp3", "duration": round(d, 3), "words": words, "mouth": [], "text": metin + " " + ceviri}
    D[r_] = round(d, 3)

# ================================================================== ZAMAN
T = {}
T["ADIM"] = 0.25         # siyah: üçüncü, en büyük adım
T["S1"] = 0.9            # geniş: acil ışığı; damarlar delikten fışkırır
T["DAM0"] = 1.15
T["S2"] = 3.3            # yüksek geniş: damarlar zeminde akar; ışıklar tek tek söner
T["S3"] = 5.2            # lider yerde (alçak): doğrulur, damar ayağına gelir
T["CEK"] = 7.35          # sürükleme başlar
T["S4"] = 7.5            # geniş: lider zeminde sürüklenir, çığlık
L["NN"] = 7.45
T["S5"] = 9.2            # siluet: deliğe girer; sessizlik; külah geri tükürülür
T["YUT"] = 9.55
T["KULAH"] = 10.45
T["S6"] = 11.1           # geniş: tam istila; gözler açılır; kapıya sıkışan iki cüce
T["GOZ0"] = 11.4
T["S7"] = 14.0           # saat: çevresinde gözler açılır, saat söner
T["S8"] = 15.8           # yüksek geniş: her yer göz; ışıklar sıfır
T["S9"] = 17.4           # delik: karanlıkta onlarca göz; hepsi aynı anda kapanır; dev göz açılır
T["KAPA"] = 19.3
T["DEV"] = 20.0
T["SIYAH"] = 21.4
SON = 22.6

# ================================================================== KAMERALAR
DEPO_IC = B.DEPO_IC
KW1, KREV, KSIL, KSAAT = B.KW1, B.KREV, B.KSIL, B.KSAAT
LY = (-1.5, -0.4)                                                                            # liderin düştüğü yer (724-20c sonu)
KMM = kad((-0.15, 1.5, -1.0), [((B.E[0], 1.66, B.E[1]), 500, 760)], f=1000)
KDEL = kad((2.35, 1.3, -0.55), [((1.47, 1.75, 2.4), 540, 880)], f=1250)                     # delik: dev gözler kadrajın ortasında
KYER = kad((-0.2, 0.42, -1.5), [((LY[0], 0.35, LY[1]), 540, 1050)], f=1250)                # yerden, liderin yanından
YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), "yan"])
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


cek(0, T["S1"], KSIL, KSIL, "S0 siyah: üçüncü adım")
cek(T["S1"], T["S2"], it_(KW1, -20), it_(KW1, 40), "S1 acil ışığı; damarlar delikten fışkırır")
cek(T["S2"], T["S3"], KMM, it_(KMM, 70), "S2 damarlar zeminde; ışıklar tek tek söner")
cek(T["S3"], T["S4"], KYER, it_(KYER, 90), "S3 lider doğrulur; damar ayağına")
cek(T["S4"], T["S5"], it_(KREV, 110), it_(KREV, 170), "S4 lider karanlığa sürüklenir: Nein!")
cek(T["S5"], T["S6"], it_(KSIL, -30), it_(KSIL, 40), "S5 deliğe girer; sessizlik; külah geri tükürülür")
cek(T["S6"], T["S7"], it_(KW1, -40), it_(KW1, 50), "S6 tam istila; gözler; kapıya sıkışan cüceler")
cek(T["S7"], T["S8"], KSAAT, it_(KSAAT, 120), "S7 saatin çevresinde gözler; saat söner")
cek(T["S8"], T["S9"], it_(KREV, -30), it_(KREV, 40), "S8 her yer göz; ışık sıfır")
cek(T["S9"], SON, KDEL, it_(KDEL, 220), "S9 hepsi kapanır; dev göz; siyah")
YK.sort(key=lambda x: x[0])

# ================================================================== LİDER [D]
LW = []


def lw(t, X, Z, govde=0, adim=0, egil=0, cene=8, agiz=0, kolR=-25, kolL=10, hav=0.0, cek=0.0):
    LW.append([R3(t), R3(X), R3(Z), govde, adim, egil, cene, agiz, 0, kolR, kolL, R3(hav), cek])


s3, ck = T["S3"], T["CEK"]
lw(0, *LY, egil=-80, cene=0, kolR=150, kolL=160, cek=1.0)                     # yüzüstü (724-20c sonundaki gibi)
lw(s3 + 0.3, *LY, egil=-80, cene=0, kolR=150, kolL=160, cek=1.0)
lw(s3 + 0.7, *LY, egil=-45, cene=10, kolR=60, kolL=70, cek=1.0)               # dirseklerinin üstünde doğrulur
lw(s3 + 1.1, *LY, egil=-12, cene=14, agiz=0.2, kolR=20, kolL=20, cek=1.0)
lw(s3 + 1.35, *LY, govde=-40, egil=-8, cene=12, agiz=0.1, kolR=20, kolL=20, cek=1.0)   # sağa sola bakar
lw(s3 + 1.6, *LY, govde=40, egil=-8, cene=12, agiz=0.1, kolR=20, kolL=20, cek=1.0)
lw(ck - 0.35, *LY, govde=0, egil=14, cene=-8, agiz=0.0, kolR=20, kolL=20, cek=1.0)     # ayağına bakar: damar
lw(ck - 0.05, *LY, govde=0, egil=10, cene=20, agiz=0.9, kolR=40, kolL=50, cek=1.0)     # yüzü bize: dehşet
YOL = [LY, (0.4, -0.55), (1.75, -0.25), (1.8, 0.9), (1.5, 1.7)]                         # tezgâhın önünden dolaşıp deliğe
tY = [ck + 0.1, ck + 0.75, ck + 1.25, ck + 1.65, T["YUT"]]
lw(ck + 0.08, *LY, egil=-85, cene=24, agiz=1.0, kolR=165, kolL=170, cek=1.0)           # çekilir: yüzüstü yere çarpar
for k_, ((X, Z), t) in enumerate(zip(YOL[1:], tY[1:])):
    tir = 1 if k_ % 2 else -1
    lw(t - 0.12, (X + YOL[k_][0]) / 2, (Z + YOL[k_][1]) / 2, egil=-85, cene=24, agiz=0.9 + 0.1 * (k_ % 2), kolR=165 + 10 * tir, kolL=170 - 10 * tir, cek=1.0)  # tırnaklarıyla zemini tırmalar
    lw(t, X, Z, egil=-85, cene=24, agiz=1.0, kolR=165, kolL=170, cek=1.0)
LIDER = {"lider": True, "w": LW, "kip": [[0, "tabanca"]], "esya": [[0, ""]], "parla": [[0, 0.85]], "bit": R3(T["YUT"] + 0.02), "ates": [[0, 0]]}

# ================================================================== KAPIYA SIKIŞAN İKİ CÜCE [D] (sırtı cama, yüzü markete)
CUCELER = [LIDER]
for k_, (X, Z, v) in enumerate([(4.12, -1.62, 2), (4.48, -1.58, 3)]):
    w = [[0, X, Z, 0, 1, 0, 0, 0, 0]]
    for i in range(10):                                                                    # cama yapışık, titreyerek zıplar (sensöre ulaşamaz)
        t = T["S6"] + 0.15 + 0.32 * i + 0.11 * k_
        w += [[R3(t), X, Z, 0, 1, 0, 0, 0.0, 0], [R3(t + 0.14), X, Z, 0, 1, 0, 0, 0.12, 0]]
    w += [[R3(T["S8"]), X, Z, 0, 1, 0, 0, 0, 0], [R3(SON), X, Z, 0, 1, 0, 0, 0, 0]]
    CUCELER.append({"v": v, "kol": [[0, "yukari"], [R3(T["S6"] + 1.2 + 0.3 * k_), "sus"], [R3(T["S6"] + 2.2), "yukari"]], "w": w, "bit": R3(T["S9"])})

# ================================================================== DÜNYA
FLOR = [[0, 0.0], [T["S1"] - 0.05, 0.0], [T["S1"], 0.26], [T["S2"] + 0.4, 0.26], [T["S2"] + 0.45, 0.19], [T["S2"] + 1.1, 0.19],
        [T["S2"] + 1.15, 0.13], [T["S6"], 0.12], [T["S7"] + 1.2, 0.1], [T["S7"] + 1.25, 0.04], [T["S8"] + 0.6, 0.04], [T["S8"] + 0.65, 0.0], [SON, 0.0]]
CIZIR = [[T["S1"], T["S2"] + 1.2], [T["S7"], T["S7"] + 1.3]]
SARS = [[0, 0], [T["ADIM"], 0], [T["ADIM"] + 0.02, 2.1], [T["ADIM"] + 0.6, 0.2], [T["DAM0"], 0.2], [T["DAM0"] + 0.1, 0.7], [T["S2"], 0.4],
        [T["S3"], 0.15], [ck, 0.15], [ck + 0.03, 0.9], [ck + 0.5, 0.35], [T["YUT"], 0.35], [T["YUT"] + 0.03, 0.9], [T["YUT"] + 0.4, 0.0],
        [T["KULAH"], 0.0], [T["S6"], 0.1], [T["S9"], 0.05], [T["DEV"], 0.05], [T["DEV"] + 0.05, 0.5], [T["DEV"] + 1.0, 0.0], [SON, 0]]
KARART = [[0, 1], [T["S1"] - 0.02, 1], [T["S1"], 0], [T["SIYAH"] - 0.4, 0], [T["SIYAH"], 1], [SON, 1]]

rnd = random.Random(19)
GOZ = []
# delik içi (derinde, kümeler)
for i in range(14):
    GOZ.append([R3(T["GOZ0"] + 0.12 * i), R3(0.35 + 2.1 * rnd.random()), R3(0.5 + 2.1 * rnd.random()), R3(2.3 + 0.8 * rnd.random()), R3(0.045 + 0.05 * rnd.random()), 0])
# duvar (deliğin sağı) + tavan
for i in range(10):
    GOZ.append([R3(T["GOZ0"] + 0.5 + 0.15 * i), R3(2.85 + 1.5 * rnd.random()), R3(0.9 + 1.8 * rnd.random()), 1.885, R3(0.05 + 0.05 * rnd.random()), 0])
for i in range(16):
    GOZ.append([R3(T["GOZ0"] + 0.8 + 0.11 * i), R3(-1.8 + 6.0 * rnd.random()), 2.97, R3(-2.8 + 4.4 * rnd.random()), R3(0.06 + 0.06 * rnd.random()), 1])
# saatin çevresi
for i, (X, Y) in enumerate([(4.75, 2.55), (5.72, 2.68), (5.05, 2.25), (5.5, 2.3), (4.95, 2.83), (5.85, 2.4)]):
    GOZ.append([R3(T["S7"] + 0.35 + 0.18 * i), X, Y, -1.88, R3(0.035 + 0.02 * (i % 2)), 0])
GOZ.sort(key=lambda g: g[0])
DEVG = [[0, 0], [T["DEV"], 0], [T["DEV"] + 0.7, 1.0], [SON, 1.0]]
CANAVAR = {"catlak": [[0, 1]], "yik": [[0, 1]], "parmak": [[0, 0]],
           "damar": [[0, 0], [T["DAM0"], 0], [T["DAM0"] + 0.3, 0.22], [T["S2"], 0.42], [T["S3"], 0.62], [T["S6"], 0.72], [T["S6"] + 1.6, 1.0], [SON, 1.0]],
           "goz": DEVG, "gozler": GOZ, "gozKapa": [[0, 0], [T["KAPA"], 0], [T["KAPA"] + 0.12, 1], [SON, 1]]}
UCAN = [{"tur": "kulah", "yol": [[R3(T["KULAH"]), 1.47, 0.9, 2.2, 0], [R3(T["KULAH"] + 0.25), 1.6, 1.25, 1.2, 260], [R3(T["KULAH"] + 0.5), 1.85, 0.02, 0.55, 520],
                                 [R3(T["KULAH"] + 0.6), 1.9, 0.06, 0.48, 540], [R3(T["KULAH"] + 0.7), 1.92, 0.02, 0.46, 545]]}]
URL = ["cips", "kola", "su", "biskuvi", "enerji", "cikolata", "sakiz"]
for k_ in range(10):                                                                       # damar raflara tırmanırken ürünler düşer
    X0 = 1.8 + 1.6 * ((k_ * 7) % 10) / 10
    t0 = T["S1"] + 0.6 + 0.2 * k_
    UCAN.append({"tur": URL[k_ % 7], "v": k_ % 3, "yol": [[R3(t0), X0, R3(0.7 + 0.25 * (k_ % 3)), -0.8, 0], [R3(t0 + 0.35), X0 + 0.1, 0.04, R3(-0.45 + 0.08 * (k_ % 4)), 200 + 40 * k_]]})
UCAN.sort(key=lambda u: u["yol"][0][0])

Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
SFX = [
    Es(T["ADIM"], "efekt/b10_sub", 0.3), Es(T["ADIM"], "efekt/el_kapi_arkasi_gum", 1.0, perde=0.35), Es(T["ADIM"] + 0.04, "efekt/esya_dusme", 0.3, perde=0.6),
    Es(T["S1"], "efekt/b10p2_role_kapa", 0.35, perde=0.6),                                      # acil ışık rölesi
    Es(0.3, "muzik/b9_dehset", 0.2, sure=T["S6"] - 0.3, zarf=[[0, 0], [1.0, 0.7], [T["S5"] - 0.3, 1], [T["S5"], 0.15], [T["S6"] - 0.6, 0.15], [T["S6"] - 0.3, 0]]),
    Es(T["S6"], "muzik/b10p2_muzik", 0.28, sure=T["KAPA"] - T["S6"], zarf=[[0, 0], [0.6, 0.8], [T["KAPA"] - T["S6"] - 0.4, 1], [T["KAPA"] - T["S6"], 0]]),
    Es(T["S1"], "muzik/b10p2_drone_alt", 0.12, sure=T["KAPA"] - T["S1"]),
    *[Es(T["DAM0"] + 0.35 * i, "efekt/b5_kitin_catirti", 0.4, perde=0.45 + 0.05 * (i % 3)) for i in range(7)],
    Es(T["DAM0"], "efekt/b10p2_saat_catlak", 0.55, perde=0.45), Es(T["DAM0"] + 0.9, "efekt/b10p2_saat_catlak", 0.45, perde=0.4),
    Es(T["DAM0"], "efekt/b12p3s_yaratik_nefes", 0.5, perde=0.4),
    Es(T["S1"] + 0.7, "efekt/b8y4_raf_dusus", 0.35), Es(T["S1"] + 1.2, "efekt/b10_cips_carp", 0.3),
    Es(T["S2"] + 0.42, "efekt/cam_kirilma", 0.35, perde=0.9), Es(T["S2"] + 1.12, "efekt/cam_kirilma", 0.3, perde=0.8),
    *[Es(T["S2"] + 0.2 + 0.4 * i, "efekt/b5_kitin_catirti", 0.35, perde=0.5) for i in range(4)],
    Es(T["S3"] + 0.6, "efekt/kumas_burus", 0.3), Es(ck - 0.4, "efekt/b5_kitin_catirti", 0.5, perde=0.6),
    Es(ck, "efekt/b10_sub", 0.25), Es(ck + 0.05, "efekt/b8y3_dusus", 0.5), Es(ck + 0.1, "efekt/el_whoosh_kay", 0.5, perde=0.55),
    *[Es(ck + 0.4 + 0.35 * i, "efekt/kumas_burus", 0.3, perde=0.8) for i in range(5)],
    Es(T["YUT"], "efekt/b10_sub", 0.3), Es(T["YUT"], "efekt/b12p3s_yaratik_nefes", 0.7, perde=0.35),
    Es(T["KULAH"], "efekt/el_whoosh_kay", 0.35, perde=0.9), Es(T["KULAH"] + 0.5, "efekt/b13_topuk_dusus", 0.25, perde=1.3),
    *[Es(T["S6"] + 0.2 + 0.32 * i, "efekt/b12p2_vurus", 0.18, perde=1.2) for i in range(0, 9, 2)],      # cama yumruk
    *[Es(T["GOZ0"] + 0.5 * i, "efekt/b12p3s_yaratik_nefes", 0.25, perde=0.5 + 0.06 * i) for i in range(4)],
    Es(T["S7"] + 1.2, "efekt/b10p2_role_kapa", 0.3, perde=0.5),
    Es(T["S8"] + 0.6, "efekt/b10p2_role_kapa", 0.4, perde=0.4), Es(T["S8"] + 0.62, "efekt/b10_sub", 0.2),
    Es(T["S9"], "muzik/b10p2_drone_metal", 0.12, sure=T["KAPA"] - T["S9"], zarf=[[0, 0], [0.4, 1], [T["KAPA"] - T["S9"] - 0.05, 1], [T["KAPA"] - T["S9"], 0]]),
    Es(T["KAPA"], "efekt/b12p3s_tak1", 0.4, perde=0.5),                                          # bütün gözler aynı anda: tek ıslak tık
    Es(T["DEV"], "muzik/b10p2_sting_ani", 0.5, perde=0.8), Es(T["DEV"] + 0.1, "efekt/b12p3s_yaratik_nefes", 0.8, perde=0.32),
    Es(T["SIYAH"] + 0.1, "efekt/b10_sub", 0.25), Es(T["SIYAH"] + 0.1, "efekt/el_kapi_arkasi_gum", 0.9, perde=0.33),
]
SFX = sorted([x for x in SFX if x["at"] < SON - 0.05], key=lambda s: s["at"])

ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {}}, "raflar": B.RAFLAR, "gun": [[0, 1]], "flor": FLOR, "cizir": CIZIR, "saat": [[0, "12:41"]],
         "tvMod": [[0, 0]], "titre": {"yan": 0.25}, "depo": [[0, -1.05]], "depoKara": [[0, 0.96]], "levha": [[0, 0]], "levhaDy": [[0, 2.25]],
         "sars": SARS, "karart": KARART, "ucan": UCAN, "cuceler": CUCELER, "canavar": CANAVAR, "kapi": [[0, 0]]}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    satir = [(L[x], R3(L[x] + VF + D[x])) for x in L]
    sinir = H.vurus_sinirlari(satir, [s[0] for s in SHOTS], SON)
    ar = list(zip(sinir[:-1], sinir[1:]))
    BOL = B.sfx_bol.bol(SFX, ar, K)
    rl = {v: x for x, v in L.items()}
    beats, man = [], {}
    for j, (a, b) in enumerate(ar):
        ek = ins(a)
        x = rl.get(a)
        if x:
            tk = TAKE[x]
            bb = {"type": "line", "who": "lider_cuce724", "text": tk["text"], "emotion": "korku", "gapAfter": round((b - a) - D[x], 4), "ekle": ek}
            man[f"m1_{j + 1:02d}"] = {"file": tk["file"], "duration": D[x], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{SD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "İstila", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.03, "zarf": [[0, 0], [T["S1"], 0], [T["S1"] + 0.3, 0.5], [T["S8"] + 0.6, 0.5], [T["S8"] + 0.7, 0], [SON, 0]]},
           "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 19, "title": "Bölüm 19 · İstila", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX))
