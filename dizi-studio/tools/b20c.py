"""7/24 Bölüm 19, final kancası (bölüm id 724-20c; 724-20b'nin ardından ayrı render edilip uç uca eklenir, ~15 sn).
Kullanıcı (15 Aralık 2026): "Markette büyük bir kaos olmalı, cücelerin depodan fırlaması lazım ama dışarı çıkmak için değil de
sanki depoyu savunuyorlarmış da depodaki bir şey bunları dışarı fırlatmış gibi olsun. O depodaki bir şey marketi yok edecek hale gelsin."
v3 (kullanıcı: "lider Mert'in içinde değil mi? Yarıda kesme, iyice kaosa çevir"): lider kuleden fırlar. 20. bölüm final (evde). Ayrıntıların hepsi [D] ana oturum; varlık hiç gösterilmez (yalnız eli, gözü, duvara verdiği hasar).
Genel modüller: b20.py (kamera, kat planı), b10p3.tsx DepoCanavar (catlak/parmak/goz), cüce dönüşü (w 8. değer), ucan ürünleri, lider ates.
Kullanım: python3 tools/b20c.py [--zaman]
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b20 as B  # noqa: E402

H, A, R3, KARE, VF = B.H, B.A, B.R3, B.KARE, B.VF
K = B.K
EP = "724-20c"
SD = f"{K}/public/voice/{EP}"
VD = B.SD
os.makedirs(SD, exist_ok=True)
kad, it_ = B.kad, B.it_

# ================================================================== REPLİK [D]: kulenin tepesindeki lider, Mert'in ağzından (maskenin ardından, hafif boğuk)
REPLIK = {"HSm": ("lider", "Haltet die Stellung!", "(Mevziyi koruyun!)")}
ZM = json.load(open(f"{VD}/zaman.json"))
TAKE, D, L = {}, {}, {}
for r_, (kim, metin, ceviri) in REPLIK.items():
    f = f"{VD}/{r_}.mp3"
    d = B.sure_oku(f)
    words = [{"w": k, "start": a, "end": b} for k, (a, b) in zip(metin.split(), ZM[r_])]
    mouth = B.agiz_kue([dict(w, w=w["w"].strip(",.!?")) for w in words])
    son = words[-1]
    for c in ceviri.split(" "):
        words.append({"w": c, "start": son["start"], "end": son["end"]})
    TAKE[r_] = {"file": f"voice/{B.EP}/{r_}.mp3", "duration": round(d, 3), "words": words, "mouth": mouth, "text": metin + " " + ceviri}
    D[r_] = round(d, 3)

# ================================================================== ZAMAN ÇİZELGESİ (v3: lider Mert'in içinde; tam kaos, kesilmeden doruğa)
T = {}
T["GUM1"] = 0.35
T["S1"] = 0.9          # Mert: donuk gülümseme; gümleme; içeriden silah sesi; ağzından liderin emri
T["GUM2"] = 1.3
T["ATES1"] = [1.7, 1.86, 1.98, 2.12]
L["HSm"] = 2.3
T["S2"] = 3.6          # kapı insert'i: kapı altından namlu ışıkları; kükreme
T["FLAS"] = [3.7, 3.82, 3.93, 4.08, 4.16]
T["KUK"] = 4.35
T["S3"] = 5.1          # kapı patlar: beş cüce + koliler fırlar
T["PAT"] = 5.25
T["S4"] = 6.6          # Mert: kule patlar; lider kıyafetten fırlayıp tezgâha çıkar, tabancayı çeker
T["COK"] = 6.8
T["S5"] = 8.0          # tezgâhın arkasından: lider tezgâhın üstünde, karanlık boşluğa ateş
T["ATES2"] = [8.35, 8.55, 8.72, 8.9, 9.1, 9.25]
T["S6"] = 9.6          # varlığın gözünden: ateş kesilir; karanlıktan nefes
T["NEFES"] = 9.85
T["S7"] = 11.0         # kapı: dev parmaklar kasayı kavrar, duvar çatlar
T["PAR0"] = 11.1
T["CAT0"] = 11.65
T["S8"] = 12.9         # geniş: duvar yırtılır, moloz, tavan, ışıklar patlar
T["YIK"] = 13.05
T["S9"] = 14.8         # geniş (giriş tarafı): raflardan ürün yağar, giriş kapısı çıldırır, cüceler kaçar
T["S10"] = 16.6        # lider yakın: tık tık (mermi bitti); yukarı bakar
T["TIK"] = [16.95, 17.2]
T["S11"] = 18.05       # dev el delikten uzanır, tezgâha çarpar; lider fırlar
T["CARP"] = 18.6
T["S12"] = 19.7        # geniş: el geri çekilir; tavan çöker; tek floresan cızırdar
T["S13"] = 21.1        # delik: gözler açılır (büyük), kırpar
T["GOZ"] = 21.6
T["SIYAH"] = 23.35
T["ADIM"] = [23.7, 24.55]
SON = 25.6

# ================================================================== KAT PLANI / KAMERALAR
E = B.E
BOY_MT = 1.78
bMT = (E[0], 1.66, E[1])
DEPO_IC, DEPO_ON = B.DEPO_IC, B.DEPO_ON
KAPI3 = (1.47, 1.2, 1.9)
TZ = (0.1, 0.33)                       # liderin tezgâhın üstündeki yeri (tezgâh 0,95 m)
TZH = 0.95
LND = {"a": (2.8, 0.55), "b": (0.62, 1.12), "c": (1.95, 0.38), "d": (2.4, 1.25), "e": (1.2, 0.7)}
KAPI_IC = B.KAPI_IC
KMM = kad((-0.15, 1.5, -1.0), [(bMT, 500, 760)], f=1000)
KSAAT, KW1, KSIL, KREV, KDK = B.KSAAT, B.KW1, B.KSIL, B.KREV, B.KDK
KTEZ = kad((-1.6, 1.5, 1.4), [((TZ[0], 1.45, TZ[1]), 700, 900)], f=1350)                       # tezgâh arkasından: lider sağda, karanlık boşluk solda
KPOV = kad((1.5, 1.25, 1.72), [((TZ[0], 1.45, TZ[1]), 540, 1000)], f=1600)                 # varlığın gözünden: tezgâhtaki lider
KSIL2 = kad((2.2, 1.45, -0.35), [((1.47, 1.35, 1.9), 540, 860)], f=1050)
KLY = kad((0.75, 1.55, -0.55), [((TZ[0], 1.42, TZ[1]), 540, 1000)], f=2000)               # lider yakın (tezgâhta, alttan)
KGIR = kad((4.6, 1.7, -1.4), [((2.0, 1.0, 0.6), 540, 980)], f=850)                          # giriş tarafından geniş

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), "yan"])
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


cek(0, T["S1"], KSAAT, it_(KSAAT, 50), "S0 saat 12:41; uzaktan gümleme")
cek(T["S1"], T["S2"], KMM, it_(KMM, 70), "S1 Mert: içeriden silah sesi; ağzından liderin emri: Haltet die Stellung!")
cek(T["S2"], T["S3"], KDK, it_(KDK, 90), "S2 kapı: namlu ışıkları; kükreme")
cek(T["S3"], T["S4"], it_(KSIL, -40), it_(KSIL, 30), "S3 kapı patlar: beş cüce + koliler")
cek(T["S4"], T["S5"], KMM, it_(KMM, 60), "S4 kule patlar; lider tezgâha çıkar")
cek(T["S5"], T["S6"], KTEZ, it_(KTEZ, 90), "S5 lider tezgâhta: karanlığa ateş")
cek(T["S6"], T["S7"], KPOV, it_(KPOV, 120), "S6 varlığın gözünden: nefes")
cek(T["S7"], T["S8"], KSIL2, it_(KSIL2, 80), "S7 dev parmaklar, çatlak")
cek(T["S8"], T["S9"], it_(KSIL, -60), it_(KSIL, 10), "S8 duvar yırtılır, moloz, tavan, ışık patlar")
cek(T["S9"], T["S10"], KW1, it_(KW1, 60), "S9 genel kaos: raflardan ürün, giriş kapısı, kaçan cüceler")
cek(T["S10"], T["S11"], KLY, it_(KLY, 120), "S10 lider: mermi bitti, yukarı bakar")
cek(T["S11"], T["S12"], KREV, it_(KREV, 50), "S11 dev el tezgâha çarpar, lider fırlar")
cek(T["S12"], T["S13"], it_(KW1, 30), it_(KW1, 90), "S12 el çekilir, tavan çöker")
cek(T["S13"], SON, it_(KSIL, 20), it_(KSIL, 170), "S13 delikte gözler; siyah; iki dev adım")
YK.sort(key=lambda x: x[0])
ISIK = B.e["isik"]

# ================================================================== MERT (kule: tepede lider) [D]
mt = H.karakter("mert724", dogal=0.2, duyguGecis=0.15)
mt["_boy"] = BOY_MT
BKT = lambda kam, hedef: H.yan_bakis(kam, E, hedef, BOY_MT)
mt["yerW"] = [[0, E[0], E[1], BOY_MT, 0]]
A(mt, "duygu", 0, "mutlu"); A(mt, "solgun", 0, 0.35); A(mt, "gozSok", 0, 0.25)
mt["kirpmaz"] = [[0, SON]]
A(mt, "bak", 0, *BKT(KMM, (1.0, 1.5, -1.2)))
g2 = T["GUM2"]
A(mt, "ezil", g2, 0); A(mt, "ezil", g2 + 0.05, 0.04); A(mt, "ezil", g2 + 0.18, 0)
H.don(mt, g2 + 0.3, BKT(KMM, (1.0, 1.5, -1.2)), BKT(KMM, KAPI3), sure=0.3)              # maskeli yüz depoya döner
A(mt, "tilt", L["HSm"] - 0.1, 0); A(mt, "tilt", L["HSm"] + 0.2, -6)                    # emir: baş öne
A(mt, "gozSok", T["ATES1"][0], 0.9)
co = T["COK"]
A(mt, "bak", T["S4"], *BKT(KMM, KAPI3))
mt["yerW"] += [[co, E[0], E[1], BOY_MT, 0], [R3(co + 0.06), E[0], E[1], BOY_MT, 0.06], [R3(co + 0.12), E[0], E[1], BOY_MT, -0.2]]
mt["gizle"] = [[T["S2"], R3(T["S4"] - 0.001)], [R3(co + 0.12), SON]]
mt["konus"] = [{"t": R3(L["HSm"] + VF), "cues": TAKE["HSm"]["mouth"]}]
mt["isik"] = ISIK
H.bitir(mt)

# ================================================================== LİDER: Mert'in içinden fırlar, tezgâha çıkar, ateş eder; elle fırlatılır [D]
LW = []


def lw(t, X, Z, govde=0, adim=0, egil=0, cene=8, agiz=0, kolR=-25, kolL=10, hav=0.0, cek=0.0):
    LW.append([R3(t), R3(X), R3(Z), govde, adim, egil, cene, agiz, 0, kolR, kolL, R3(hav), cek])


lw(co + 0.1, E[0], E[1], hav=1.0, cene=14, kolL=150)                                    # kıyafetin yakasından fırlar
lw(co + 0.32, (E[0] + TZ[0]) / 2, (E[1] + TZ[1]) / 2, hav=1.45, egil=-10, cene=16, kolL=160)
lw(co + 0.5, *TZ, hav=TZH, egil=10, cene=6, kolL=90)                                    # tezgâha konar (çöker)
lw(co + 0.62, *TZ, hav=TZH, egil=0, cene=12, kolL=10)
lw(co + 0.85, *TZ, hav=TZH, egil=-3, cene=16, kolR=-25, cek=0.0)                         # dikilir, çene yukarı
lw(co + 1.0, *TZ, hav=TZH, govde=80, egil=0, cene=14, kolR=-25, cek=0.0)
lw(T["S5"] + 0.1, *TZ, hav=TZH, govde=80, egil=2, cene=14, kolR=88, cek=1.0)               # nişan: karanlığa
for k_, ta in enumerate(T["ATES2"]):
    lw(ta, *TZ, hav=TZH, govde=80, egil=4 - 3 * (k_ % 2), cene=12, kolR=90, cek=1.0)
    lw(ta + 0.08, *TZ, hav=TZH, govde=80, egil=6, cene=12, kolR=104, cek=1.0)
s6 = T["S6"]
lw(s6, *TZ, hav=TZH, govde=0, egil=2, cene=14, agiz=0.2, kolR=70, cek=1.0)
lw(T["NEFES"] + 0.5, *TZ, hav=TZH, govde=0, egil=-4, cene=6, agiz=0.6, kolR=40, cek=1.0)
lw(T["S7"], *TZ, hav=TZH, govde=80, egil=0, cene=12, kolR=88, cek=1.0)                    # yeniden nişan
lw(T["S10"], *TZ, hav=TZH, govde=0, egil=2, cene=10, kolR=88, cek=1.0)
for tk in T["TIK"]:
    lw(tk, *TZ, hav=TZH, govde=0, egil=3, cene=8, kolR=92, cek=1.0); lw(tk + 0.06, *TZ, hav=TZH, govde=0, egil=1, cene=8, kolR=86, cek=1.0)
lw(T["TIK"][1] + 0.25, *TZ, hav=TZH, govde=0, egil=10, cene=-4, kolR=40, cek=1.0)          # tabancaya bakar
lw(T["TIK"][1] + 0.6, *TZ, hav=TZH, govde=0, egil=-12, cene=30, agiz=0.8, kolR=20, cek=1.0)  # yukarı bakar: gölge
cp = T["CARP"]
lw(cp - 0.02, *TZ, hav=TZH, govde=0, egil=-12, cene=30, agiz=0.8, kolR=20, cek=1.0)
lw(cp + 0.2, -0.6, 0.1, hav=1.9, egil=-120, cene=0, agiz=0.9, kolR=150, kolL=160, cek=1.0)  # elin darbesiyle fırlar
lw(cp + 0.45, -1.3, -0.3, hav=0.6, egil=-260, agiz=0.9, kolR=150, kolL=160, cek=1.0)
lw(cp + 0.6, -1.5, -0.4, hav=0.0, egil=-280, agiz=0.9, cek=1.0)
LIDER = {"lider": True, "w": LW, "kip": [[0, "tabanca"]], "esya": [[0, ""]], "parla": [[0, 1.0]], "bit": R3(cp + 0.62),
         "ates": [[0, 0]] + [x for ta in T["ATES2"] for x in ([R3(ta - 0.01), 0], [R3(ta), 1], [R3(ta + 0.05), 0.4], [R3(ta + 0.09), 0])]}
LIDER_W0 = LW[0][0]

# ================================================================== CÜCELER: depoyu savunanlar fırlatılır [D]
P = T["PAT"]


def ucus(c, lnd, t0, dt, hav, don):
    X0, Z0 = DEPO_IC
    X1, Z1 = lnd
    c["w"] += [[R3(t0), X0, Z0, 0, 1, 0, 0, 0.2, 0], [R3(t0 + dt * 0.5), R3((X0 + X1) / 2), R3((Z0 + Z1) / 2), 0, 1, 0, 0, hav, R3(don * 0.5)],
               [R3(t0 + dt), X1, Z1, 0, 1, 0, 0, 0.0, don], [R3(t0 + dt + 0.12), R3(X1 + (X1 - X0) * 0.08), R3(Z1 + (Z1 - Z0) * 0.08), 0, 1, 0, 0, 0.0, don]]


CUCELER = [LIDER]
KAC = {"a": (3.3, -0.9), "b": (0.9, -1.2), "c": (3.6, -1.4), "d": (4.1, -1.7), "e": (3.0, -1.9)}
for k_, (ad, v, dt, hv, don) in enumerate([("a", 1, 0.4, 1.3, 450), ("b", 2, 0.42, 1.15, -400), ("c", 3, 0.38, 0.85, 270), ("d", 1, 0.45, 1.6, -520), ("e", 2, 0.36, 0.7, 380)]):
    c = {"v": v, "karanlik": 1, "kol": [[0, "yukari"], [R3(P + 0.1), "uzan"]], "w": [[0, *DEPO_IC, 0, 1, 0, 0, 0, 0]]}
    ucus(c, LND[ad], P + 0.03 + 0.04 * k_, dt, hv, don)
    Xs, Zs = c["w"][-1][1], c["w"][-1][2]
    d0 = round(don / 360) * 360
    c["w"] += [[R3(T["S4"] + 0.3), Xs, Zs, 0, 1, 0, 0, 0, don], [R3(T["S4"] + 0.6), Xs, Zs, 0, 1, 0, 0, 0, d0],
               [R3(T["YIK"] - 0.2 + 0.1 * k_), Xs, Zs, 0, 1, 0, 0, 0, d0],
               [R3(T["S9"] + 1.2 + 0.15 * k_), *KAC[ad], 0, 1, 2.8, 0, 0, d0]]
    c["kol"] += [[R3(T["S4"] + 0.6), "yan"], [R3(T["YIK"]), "yukari"]]
    c["bit"] = R3(T["S10"])
    CUCELER.append(c)
# kulenin alttaki iki cücesi: Mert dağılınca tezgâhın arkasından fırlar, kaçar
for k_, (v, kac) in enumerate([(3, (-1.6, 1.6)), (1, (-2.0, 0.5))]):
    CUCELER.append({"v": v, "kol": [[0, "yukari"]], "bit": R3(T["S5"] + 1.5),
                    "w": [[R3(co + 0.1), E[0] + 0.1 * k_, E[1], 0, 1, 0, 0, 0.6, 0], [R3(co + 0.35), E[0] - 0.3 - 0.2 * k_, E[1] + 0.15, 0, 1, 0, 0, 0.9, 200 * (1 - 2 * k_)],
                          [R3(co + 0.6), E[0] - 0.5 - 0.3 * k_, E[1] + 0.2, 0, 1, 0, 0, 0.0, 360 * (1 - 2 * k_)], [R3(co + 1.4), *kac, 0, 1, 2.8, 0, 0, 360 * (1 - 2 * k_)]]})

# ================================================================== DÜNYA
DEPO = [[0, 0], [P - 0.9, 0], [P - 0.85, -0.05], [P - 0.75, 0.03], [P - 0.6, 0], [P - 0.01, 0], [P + 0.05, -1.05], [SON, -1.05]]
KAPIALT = [[0, 0.0, -1, 0.2, -1, 0, 1]]
for tf in T["FLAS"]:
    KAPIALT += [[R3(tf - 0.01), 0.0, -1, 0.2, -1, 0, 1], [R3(tf), 1.0, -1, 0.2, -1, 0, 1], [R3(tf + 0.05), 0.0, -1, 0.2, -1, 0, 1]]
YK0 = T["YIK"]
SARS = [[0, 0], [T["GUM1"], 0], [T["GUM1"] + 0.02, 0.45], [T["GUM1"] + 0.3, 0], [g2, 0], [g2 + 0.02, 0.55], [g2 + 0.3, 0],
        [T["KUK"], 0], [T["KUK"] + 0.05, 0.6], [T["KUK"] + 0.8, 0.15], [P, 0.1], [P + 0.02, 1.4], [P + 0.45, 0.35], [P + 0.9, 0.05],
        [co, 0.05], [co + 0.05, 0.5], [co + 0.3, 0.05], [T["CAT0"], 0.05], [T["CAT0"] + 0.1, 0.45], [T["CAT0"] + 1.0, 0.3],
        [YK0, 0.3], [YK0 + 0.03, 1.6], [YK0 + 0.5, 0.9], [YK0 + 0.55, 1.4], [YK0 + 1.4, 0.7], [T["S10"], 0.25], [T["TIK"][1] + 0.6, 0.2],
        [cp, 0.2], [cp + 0.02, 1.9], [cp + 0.6, 0.6], [T["S12"] + 0.4, 0.9], [T["S12"] + 1.2, 0.4], [T["S13"], 0.15], [T["SIYAH"], 0.1]]
for ta in T["ADIM"]:
    SARS += [[R3(ta), 0.1], [R3(ta + 0.02), 1.9], [R3(ta + 0.5), 0.2]]
SARS += [[SON, 0]]
FLOR = [[0, 1.0], [T["KUK"], 1.0], [T["KUK"] + 0.1, 0.55], [P, 0.7], [P + 0.03, 0.3], [P + 0.4, 0.75], [YK0, 0.7], [YK0 + 0.05, 0.25],
        [YK0 + 0.6, 0.5], [T["S10"], 0.4], [T["TIK"][1] + 0.55, 0.4], [T["TIK"][1] + 0.65, 0.18], [cp, 0.3], [T["S12"], 0.3], [T["S12"] + 0.8, 0.12], [SON, 0.12]]
for ta in T["ATES2"]:
    FLOR += [[R3(ta - 0.01), 0.75], [R3(ta), 1.25], [R3(ta + 0.06), 0.75]]
FLOR.sort(key=lambda k: k[0])
CIZIR = [[g2, g2 + 0.5], [T["KUK"], T["KUK"] + 0.7], [P, P + 1.1], [T["CAT0"], SON]]
KARART = [[0, 1], [0.01, 0], [T["S13"] - 0.02, 0], [T["S13"], 0.3], [T["SIYAH"] - 0.3, 0.45], [T["SIYAH"], 1], [SON, 1]]
CANAVAR = {"parmak": [[0, 0], [T["PAR0"], 0], [T["PAR0"] + 0.25, 0.35], [T["PAR0"] + 0.5, 0.4], [T["PAR0"] + 0.9, 1.0]],
           "catlak": [[0, 0], [T["CAT0"], 0], [T["CAT0"] + 0.12, 0.3], [T["CAT0"] + 0.5, 0.45], [T["CAT0"] + 0.62, 0.8], [YK0, 1.0]],
           "yik": [[0, 0], [YK0, 0], [YK0 + 0.05, 0.35], [YK0 + 0.5, 0.42], [YK0 + 0.56, 0.75], [YK0 + 1.4, 0.82], [T["S12"] + 0.3, 0.85], [T["S12"] + 0.4, 1.0]],
           "goz": [[0, 0], [T["GOZ"], 0], [T["GOZ"] + 0.5, 1.0], [T["GOZ"] + 1.0, 1.0], [T["GOZ"] + 1.08, 0.05], [T["GOZ"] + 1.18, 1.0]],
           "el": [[0, 1.5, 1.4, 2.4, 0.0, 0], [cp - 0.5, 1.5, 1.4, 2.4, 0.0, 0], [cp - 0.45, 1.4, 1.6, 1.85, 0.75, 0], [cp - 0.15, 0.7, 1.7, 1.0, 0.9, 0],
                  [cp, TZ[0] + 0.1, 1.02, TZ[1] + 0.05, 0.95, 0.2], [cp + 0.8, TZ[0] + 0.1, 1.02, TZ[1] + 0.05, 0.95, 0.5],
                  [T["S12"] + 0.5, 0.9, 1.3, 1.3, 0.9, 0.6], [T["S12"] + 0.9, 1.45, 1.5, 2.3, 0.6, 0.7], [T["S12"] + 1.0, 1.5, 1.5, 2.5, 0.0, 0.7]]}
DEPOKARA = [[0, 0], [P, 0.0], [P + 0.04, 0.96], [SON, 0.96]]
LEVHA = [[0, 0], [P, 0]] + [[R3(P + 0.02 + i * 0.04), R3(14 * (0.9 ** i) * (1 if i % 2 else -1))] for i in range(12)]
LEVHADY = [[0, 0], [T["CAT0"] + 0.45, 0], [T["CAT0"] + 0.7, 2.25], [SON, 2.25]]
TOZ = [[0, 0], [P, 0], [P + 0.9, 1], [P + 0.91, 0], [YK0, 0], [YK0 + 0.9, 1], [YK0 + 0.91, 0], [cp, 0], [cp + 0.9, 1], [cp + 0.91, 0]]
# giriş kapısı çıldırır (sensör: kaçan cüceler, sarsıntı)
GIRIS = [[0, 0], [T["S9"] - 0.2, 0]] + [[R3(T["S9"] + 0.25 * i), 1 if i % 2 else 0.25] for i in range(12)] + [[SON, 0.6]]

UCAN = []


def at_(tur, t0, p0, p1, tepe, don, sure=0.45, v=0, kal=True):
    X0, Y0, Z0 = p0
    X1, Y1, Z1 = p1
    yol = [[R3(t0), X0, Y0, Z0, 0], [R3(t0 + sure * 0.45), R3((X0 + X1) / 2), R3(max(Y0, Y1) + tepe), R3((Z0 + Z1) / 2), R3(don * 0.5)],
           [R3(t0 + sure), X1, Y1, Z1, don], [R3(t0 + sure + 0.08), X1, Y1 + 0.05, Z1, don + 15], [R3(t0 + sure + 0.16), X1, Y1, Z1, don + 20]]
    UCAN.append({"tur": tur, "v": v, "yol": yol})


# depodan saçılan koli içerikleri
for k_, (tur, v, X1, Z1, don) in enumerate([("cips", 0, 2.1, 0.55, 520), ("kola", 1, 0.85, 0.7, -380), ("enerji", 0, 1.6, 0.25, 700), ("su", 0, 2.55, 0.35, -260),
                                            ("biskuvi", 0, 0.35, 0.65, 410), ("cips", 2, 1.2, 0.15, -600), ("cikolata", 0, 0.9, 1.25, 800)]):
    at_(tur, P + 0.02 + 0.025 * k_, (DEPO_IC[0] + 0.1 * ((k_ % 3) - 1), 0.9, DEPO_IC[1]), (X1, 0.04, Z1), 0.35 + 0.3 * (k_ % 2), don, 0.4, v)
# duvar yırtılırken moloz + tavan plakaları
for k_ in range(12):
    a = k_ / 12
    X0 = 0.3 + 2.4 * a
    at_("moloz", YK0 + 0.02 * k_, (X0, 1.2 + 1.4 * ((k_ * 7) % 5) / 5, 1.88), (X0 + 0.3 * (a - 0.5), 0.04, 1.6 - 1.4 * ((k_ * 3) % 7) / 7), 0.4, 300 + 90 * k_, 0.5)
for k_, (X, Z) in enumerate([(1.1, 1.2), (2.3, 0.8), (0.6, 0.3), (1.9, -0.2), (2.8, 0.1)]):
    at_("tavan", YK0 + 0.35 + 0.18 * k_, (X, 2.95, Z), (X + 0.1, 0.03, Z - 0.1), 0.05, 60 + 40 * k_, 0.55)
# raflardan yağan ürünler (S9) ve tezgâh darbesi
URL = ["cips", "kola", "su", "biskuvi", "enerji", "cikolata", "sakiz"]
for k_ in range(16):
    X0 = 1.7 + 1.8 * ((k_ * 5) % 16) / 16
    at_(URL[k_ % 7], T["S9"] - 0.1 + 0.09 * k_, (X0, 0.6 + 0.9 * ((k_ * 3) % 4) / 4, -0.78), (X0 + 0.2, 0.04, -0.35 + 0.3 * ((k_ * 7) % 5) / 5), 0.2, 250 + 47 * k_, 0.42, k_ % 3)
for k_ in range(6):
    at_("cam", T["S9"] + 0.6 + 0.07 * k_, (KAPI_IC[0] + 0.3 * (k_ % 3 - 1), 1.2 + 0.3 * (k_ % 2), KAPI_IC[1]), (KAPI_IC[0] - 0.5 + 0.2 * k_, 0.03, KAPI_IC[1] + 0.4 + 0.1 * k_), 0.3, 200 + 70 * k_, 0.45)
for k_ in range(5):
    at_(URL[k_], cp + 0.01 * k_, (TZ[0] - 0.2 + 0.1 * k_, 1.0, 0.3), (-1.5 + 0.5 * k_, 0.04, -0.6 - 0.1 * k_), 0.8, 400 - 160 * k_, 0.5, k_ % 3)
# Mert'in kıyafeti ve maskesi (kule patlar)
# (maske uçmaz: kopan baş gibi okunur; maske kıyafetle birlikte savrulur)
UCAN.append({"tur": "kiyafet", "bit": R3(T["S5"]), "yol": [[R3(co + 0.12), E[0], 1.3, E[1], 0], [R3(co + 0.45), E[0] - 0.25, 1.7, E[1] + 0.1, -160], [R3(co + 0.8), E[0] - 0.4, 0.05, E[1] + 0.2, -300]]})
UCAN.sort(key=lambda u: u["yol"][0][0])

Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
SFX = [
    Es(0.05, "ortam/kus_sesleri", 0.03, sure=P, zarf=[[0, 0], [0.4, 1], [P - 0.5, 1], [P, 0]]),
    Es(T["GUM1"], "efekt/el_kapi_arkasi_gum", 0.5, perde=0.6), Es(T["GUM1"], "efekt/b10_sub", 0.12),
    Es(g2, "efekt/el_kapi_arkasi_gum", 0.65, perde=0.55), Es(g2, "efekt/b10_sub", 0.15),
    *[Es(ta, "efekt/silah_boguk", 0.5, perde=1.0 - 0.04 * (i % 3)) for i, ta in enumerate(T["ATES1"])],
    *[Es(tf, "efekt/silah_boguk", 0.6, perde=1.0 - 0.03 * (i % 3)) for i, tf in enumerate(T["FLAS"])],
    Es(T["KUK"], "efekt/b9_kukreme", 0.8, perde=0.5), Es(T["KUK"], "muzik/b10p2_sub_kabaran", 0.5),
   
    Es(P - 0.02, "muzik/b10p2_sting_ani", 0.55), Es(P, "efekt/b13_kapi_carp", 0.9, perde=0.7), Es(P, "efekt/b11e_patlama", 0.45),
    Es(P + 0.02, "efekt/el_depo_devrilme", 0.5), Es(P + 0.42, "efekt/b13_topuk_dusus", 0.4), Es(P + 0.45, "efekt/b8y3_dusus", 0.35),
    Es(P + 0.5, "efekt/esya_dusme", 0.35), Es(P + 0.55, "efekt/b10_cips_carp", 0.3), Es(P + 0.15, "efekt/cam_kirilma", 0.3),
    Es(co, "efekt/kumas_burus", 0.4), Es(co + 0.05, "efekt/el_whoosh_kay", 0.3), Es(co + 0.5, "efekt/el_tezgah_carpma", 0.45),
    Es(co + 0.8, "efekt/b12s_lastik", 0.3, sure=0.5), Es(co + 0.95, "efekt/b10e_boyun", 0.3, sure=0.3),
    *[Es(ta, "efekt/silah_tabanca", 0.8, perde=1.0 - 0.03 * (i % 3)) for i, ta in enumerate(T["ATES2"])],
    Es(T["NEFES"], "efekt/b12p3s_yaratik_nefes", 0.75, perde=0.55),
    Es(T["PAR0"], "efekt/b5_kitin_catirti", 0.45, perde=0.5), Es(T["PAR0"] + 0.5, "efekt/b5_kitin_catirti", 0.4, perde=0.45),
    Es(T["CAT0"], "efekt/b10p2_saat_catlak", 0.6, perde=0.5), Es(T["CAT0"] + 0.62, "efekt/b10p2_saat_catlak", 0.55, perde=0.45),
    Es(T["CAT0"] + 0.7, "efekt/b8y4_raf_dusus", 0.4),
    Es(0.3, "muzik/b10p2_muzik", 0.3, sure=T["SIYAH"] - 0.3, zarf=[[0, 0], [1.2, 0.55], [P - 0.3, 0.75], [P, 1], [T["S13"] - 0.3, 1], [T["SIYAH"] - 0.6, 0.8], [T["SIYAH"] - 0.3, 0]]),
    Es(YK0, "muzik/b9_dehset", 0.22, sure=T["S13"] - YK0, zarf=[[0, 0], [0.3, 1], [T["S13"] - YK0 - 0.5, 1], [T["S13"] - YK0, 0]]),
    Es(T["S6"], "muzik/b10p2_drone_metal", 0.12, sure=T["S8"] - T["S6"], zarf=[[0, 0], [0.5, 1], [T["S8"] - T["S6"] - 0.3, 1], [T["S8"] - T["S6"], 0]]),
    Es(YK0, "efekt/b11e_patlama", 0.6, perde=0.6), Es(YK0, "efekt/el_depo_devrilme", 0.6, perde=0.6), Es(YK0 + 0.05, "efekt/b9_kukreme", 0.7, perde=0.42),
    Es(YK0 + 0.55, "efekt/b10p2_saat_catlak", 0.6, perde=0.4), Es(YK0 + 0.6, "efekt/cam_kirilma", 0.35),
    *[Es(YK0 + 0.5 + 0.18 * k, "efekt/esya_dusme", 0.3, perde=0.8) for k in range(5)],
    Es(T["S9"], "efekt/b8y4_raf_dusus", 0.5), Es(T["S9"] + 0.3, "efekt/b10_cips_carp", 0.35), Es(T["S9"] + 0.6, "efekt/cam_kirilma", 0.5),
    *[Es(T["S9"] + 0.25 * i, "efekt/el_otomatik_kapi", 0.15) for i in range(0, 7, 2)], Es(T["S9"] + 0.4, "efekt/el_dingdong", 0.3), Es(T["S9"] + 1.1, "efekt/el_dingdong", 0.3),
    *[Es(tk, "efekt/el_catal_tik", 0.5, perde=0.7) for tk in T["TIK"]],
    Es(T["TIK"][1] + 0.6, "efekt/b12p3s_yaratik_nefes", 0.6, perde=0.5),
    Es(cp - 0.45, "efekt/el_whoosh_kay", 0.5, perde=0.5), Es(cp, "efekt/b10_sub", 0.27), Es(cp, "efekt/el_tezgah_carpma", 0.8, perde=0.6),
    Es(cp, "efekt/b11e_patlama", 0.4), Es(cp + 0.05, "efekt/cam_kirilma", 0.4),
    Es(cp + 0.6, "efekt/b13_topuk_dusus", 0.35),
    Es(T["S12"] + 0.4, "efekt/el_depo_devrilme", 0.6, perde=0.5), Es(T["S12"] + 0.5, "efekt/b8y4_raf_dusus", 0.45),
    Es(T["S13"], "muzik/b10p2_drone_alt", 0.14, sure=T["SIYAH"] - T["S13"]),
    Es(T["GOZ"] + 0.2, "efekt/b12p3s_yaratik_nefes", 0.6, perde=0.42),
    *[x for ta in T["ADIM"] for x in (Es(ta, "efekt/b10_sub", 0.3), Es(ta, "efekt/el_kapi_arkasi_gum", 0.95, perde=0.38), Es(ta + 0.03, "efekt/esya_dusme", 0.25, perde=0.6))],
]
SFX = sorted([x for x in SFX if x["at"] < SON - 0.05], key=lambda s: s["at"])

ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"mert": mt}}, "raflar": B.RAFLAR,
         "gun": [[0, 1]], "flor": FLOR, "cizir": CIZIR, "saat": [[0, "12:41"]],
         "tvMod": [[0, 0]], "titre": {"yan": 0.25}, "depo": DEPO, "kapiAlt": KAPIALT, "depoKara": DEPOKARA,
         "levha": LEVHA, "levhaDy": LEVHADY, "toz": TOZ, "sars": SARS, "karart": KARART, "ucan": UCAN, "cuceler": CUCELER, "canavar": CANAVAR, "kapi": GIRIS}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k_, v in sorted({a: b for a, b in T.items() if not isinstance(b, list)}.items(), key=lambda kv: kv[1]):
            print(f"{k_:8s} {v}  kare {round(v * KARE)}")
        sys.exit()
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
            bb = {"type": "line", "who": "mert724", "text": tk["text"], "emotion": "notr", "gapAfter": round((b - a) - D[x], 4), "ekle": ek}
            man[f"m1_{j + 1:02d}"] = {"file": tk["file"], "duration": D[x], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{SD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "Depo", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.04, "zarf": [[0, 0], [0.3, 0.6], [T["SIYAH"], 0.6], [T["SIYAH"] + 0.1, 0], [SON, 0]]},
           "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 19, "title": "Bölüm 19 · Depo", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX))
