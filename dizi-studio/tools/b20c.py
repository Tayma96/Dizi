"""7/24 Bölüm 19, final kancası (bölüm id 724-20c; 724-20b'nin ardından ayrı render edilip uç uca eklenir, ~15 sn).
Kullanıcı (15 Aralık 2026): "Markette büyük bir kaos olmalı, cücelerin depodan fırlaması lazım ama dışarı çıkmak için değil de
sanki depoyu savunuyorlarmış da depodaki bir şey bunları dışarı fırlatmış gibi olsun. O depodaki bir şey marketi yok edecek hale gelsin."
20. bölüm final (evde). Ayrıntıların hepsi [D] ana oturum; varlık hiç gösterilmez (yalnız eli, gözü, duvara verdiği hasar).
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

# ================================================================== REPLİK [D]: depo içinden, boğuk
REPLIK = {"HSb": ("lider", "Haltet die Stellung!", "(Mevziyi\u00a0koruyun!)")}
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

# ================================================================== ZAMAN ÇİZELGESİ
T = {}
T["S1"] = 0.9          # Mert orta: donuk gülümseme; gümleme, ışık titrer; gözü depoya kayar
T["GUM1"] = 0.35
T["GUM2"] = 1.3
T["ATES1"] = [1.95, 2.12, 2.26, 2.6, 2.72]          # içeriden boğuk silah sesleri
L["HSb"] = 2.3
T["S2"] = 3.35         # kapı insert'i: kapı altından namlu ışıkları; kükreme; ışık söner
T["FLAS"] = [3.45, 3.58, 3.7, 3.86, 3.95]
T["KUK"] = 4.1
T["S3"] = 4.85         # siluet: kapı patlar, cüceler + ürünler fırlar
T["PAT"] = 5.0
T["S4"] = 6.35         # yüksek geniş: kalkarlar; lider karanlığa ateş eder
T["ATES2"] = [7.22, 7.42, 7.6, 7.8]
T["S5"] = 8.15         # varlığın bakışı (kapı tarafından): lider namluyu indirir; karanlıktan nefes
T["NEFES"] = 8.35
T["S6"] = 9.6          # kapı: dev parmaklar kasayı kavrar, duvar çatlar, ışıklar patlar
T["PAR0"] = 9.75
T["CAT0"] = 10.25
T["S7"] = 11.45        # Mert: gülümseme düşer, kule tezgâhın arkasına çöker
T["COK"] = 11.95
T["S8"] = 12.7         # geniş: ışık sönük; derinde iki göz açılır
T["GOZ"] = 13.25
T["SIYAH"] = 14.55
T["ADIM"] = 14.85      # siyahta: tek, dev ayak sesi
SON = 15.6

# ================================================================== KAT PLANI / KAMERALAR
E = B.E
BOY_MT = 1.78
bMT = (E[0], 1.66, E[1])
DEPO_IC, DEPO_ON = B.DEPO_IC, B.DEPO_ON
KAPI3 = (1.47, 1.2, 1.9)
LND = {"L": (2.2, 1.12), "a": (2.8, 0.55), "b": (0.62, 1.12), "c": (1.95, 0.38)}   # iniş yerleri
KMM = kad((-0.15, 1.5, -1.0), [(bMT, 500, 760)], f=1000)
KSAAT, KW1, KSIL, KREV, KDK = B.KSAAT, B.KW1, B.KSIL, B.KREV, B.KDK
KPOV = kad((1.5, 0.62, 1.72), [((LND["L"][0], 0.5, LND["L"][1]), 540, 1020)], f=1900)   # varlığın gözünden (kapı eşiği, alçak)
KOTS = kad((2.85, 0.8, 0.15), [((1.95, 0.6, 1.35), 560, 980)], f=1450)   # sağ önden: lider profilde, solundaki karanlık boşluğa ateş
KSIL2 = kad((2.2, 1.45, -0.35), [((1.47, 1.35, 1.9), 540, 860)], f=1050)                 # kapı + duvar (parmaklar, çatlak)

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), "yan"])
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


cek(0, T["S1"], KSAAT, it_(KSAAT, 50), "S0 saat 12:41; uzaktan gümleme")
cek(T["S1"], T["S2"], KMM, it_(KMM, 70), "S1 Mert: gülümseme donuk; ikinci gümleme, ışık titrer; içeriden silah sesi + Haltet die Stellung!")
cek(T["S2"], T["S3"], KDK, it_(KDK, 90), "S2 kapı: altından namlu ışıkları; kükreme; ışık kesilir")
cek(T["S3"], T["S4"], it_(KSIL, -40), it_(KSIL, 30), "S3 kapı patlar: cüceler ve ürünler fırlar")
cek(T["S4"], T["S5"], KOTS, it_(KOTS, 80), "S4 yüksek geniş: lider kalkar, karanlığa ateş eder")
cek(T["S5"], T["S6"], KPOV, it_(KPOV, 110), "S5 varlığın gözünden: lider namluyu indirir; nefes")
cek(T["S6"], T["S7"], KSIL2, it_(KSIL2, 80), "S6 dev parmaklar kasayı kavrar, duvar çatlar, ışıklar patlar")
cek(T["S7"], T["S8"], KMM, it_(KMM, 40), "S7 Mert: gülümseme düşer, kule çöker")
cek(T["S8"], SON, it_(KSIL, 20), it_(KSIL, 160), "S8 kapı (yavaş itme): karanlık; derinde iki göz; siyah; dev adım")
YK.sort(key=lambda x: x[0])
ISIK = B.e["isik"]

# ================================================================== MERT (kasada)
mt = H.karakter("mert724", dogal=0.2, duyguGecis=0.15)
mt["_boy"] = BOY_MT
BKT = lambda kam, hedef: H.yan_bakis(kam, E, hedef, BOY_MT)
mt["yerW"] = [[0, E[0], E[1], BOY_MT, 0]]
A(mt, "duygu", 0, "mutlu"); A(mt, "solgun", 0, 0.35); A(mt, "gozSok", 0, 0.25)
mt["kirpmaz"] = [[0, SON]]
A(mt, "bak", 0, *BKT(KMM, (1.0, 1.5, -1.2)))
g2 = T["GUM2"]
A(mt, "ezil", g2, 0); A(mt, "ezil", g2 + 0.05, 0.04); A(mt, "ezil", g2 + 0.18, 0)
H.don(mt, g2 + 0.35, BKT(KMM, (1.0, 1.5, -1.2)), BKT(KMM, KAPI3), sure=0.35)          # yalnız göz ve baş: depoya
A(mt, "gozSok", T["ATES1"][0], 0.9)
A(mt, "yutkun", 0, 0); A(mt, "yutkun", L["HSb"] + 0.4, 0); A(mt, "yutkun", L["HSb"] + 0.55, 1); A(mt, "yutkun", L["HSb"] + 0.75, 0)
s7 = T["S7"]
A(mt, "bak", s7, *BKT(KMM, KAPI3)); A(mt, "duygu", s7 + 0.15, "korkmus"); A(mt, "solgun", s7 + 0.15, 0.8)
A(mt, "gozSok", s7 + 0.15, 1.0)
co = T["COK"]
mt["yerW"] += [[co, E[0], E[1], BOY_MT, 0], [R3(co + 0.1), E[0], E[1], BOY_MT, -0.12], [R3(co + 0.3), E[0], E[1], BOY_MT, -1.25]]
A(mt, "egil", co, 0); A(mt, "egil", co + 0.25, 12)
mt["gizle"] = [[T["S2"], R3(T["S7"] - 0.001)], [R3(co + 0.32), SON]]
mt["isik"] = ISIK
H.bitir(mt)

# ================================================================== CÜCELER: depoyu savunuyorlar; içerideki şey onları dışarı fırlatır [D]
P = T["PAT"]
LW = []


def lw(t, X, Z, govde=0, adim=0, egil=0, cene=8, agiz=0, kolR=-25, kolL=10, hav=0.0, cek=0.0):
    LW.append([R3(t), R3(X), R3(Z), govde, adim, egil, cene, agiz, 0, kolR, kolL, R3(hav), cek])


LX, LZ = LND["L"]
lw(0, *DEPO_IC, govde=180)
lw(P, *DEPO_IC, govde=180, egil=-10)
lw(P + 0.18, (DEPO_IC[0] + LX) / 2, (DEPO_IC[1] + LZ) / 2, govde=180, egil=-60, hav=0.95, cene=-10, kolL=150)   # sırtüstü fırlar
lw(P + 0.42, LX, LZ, govde=180, egil=-88, hav=0.05, kolL=120)
lw(P + 0.5, LX, LZ - 0.12, govde=180, egil=-84, hav=0.0, kolL=60)                                            # sırtüstü kayar
lw(T["S4"] + 0.1, LX, LZ - 0.12, govde=180, egil=-84)
lw(T["S4"] + 0.45, LX, LZ - 0.12, govde=80, egil=-30, cene=4)                                                # doğrulur
lw(T["S4"] + 0.55, LX, LZ - 0.12, govde=80, egil=0, cene=10, kolR=-25, cek=0.0)
lw(T["S4"] + 0.82, LX, LZ - 0.12, govde=80, egil=4, cene=12, kolR=88, cek=1.0)                                # nişan: karanlığa
for k_, ta in enumerate(T["ATES2"]):
    lw(ta, LX, LZ - 0.12, govde=80, egil=4 - 3 * (k_ % 2), cene=12, kolR=90, cek=1.0)
    lw(ta + 0.08, LX, LZ - 0.12, govde=80, egil=6, cene=12, kolR=104, cek=1.0)                               # geri tepme
s5 = T["S5"]
lw(s5, LX, LZ - 0.12, govde=0, egil=2, cene=14, agiz=0.2, kolR=70, cek=1.0)
lw(s5 + 0.45, LX, LZ - 0.12, govde=0, egil=-2, cene=10, agiz=0.5, kolR=55, cek=1.0)
lw(T["NEFES"] + 0.4, LX, LZ - 0.12, govde=0, egil=-6, cene=4, agiz=0.7, kolR=12, cek=1.0)                      # namlu iner, çene düşer
lw(T["NEFES"] + 0.9, LX, LZ - 0.25, govde=0, adim=1, egil=-8, cene=2, agiz=0.7, kolR=12, cek=1.0)                # geri geri bir adım
lw(T["S6"] + 0.3, LX, LZ - 0.4, govde=180, adim=1, egil=-6, cene=8, agiz=0.5, kolR=12, cek=1.0)
lw(T["S7"], LX + 0.05, LZ - 0.85, govde=180, adim=1, egil=-4, cene=8, kolR=12, cek=1.0)
lw(SON, LX + 0.05, LZ - 0.85, govde=180, egil=-4, cene=8, kolR=12, cek=1.0)
ATES = [[0, 0]]
for ta in T["ATES2"]:
    ATES += [[R3(ta - 0.01), 0], [R3(ta), 1], [R3(ta + 0.05), 0.4], [R3(ta + 0.09), 0]]
LIDER = {"lider": True, "w": LW, "kip": [[0, "tabanca"]], "esya": [[0, ""]], "ates": ATES,
         "parla": [[0, 0.3], [P + 0.2, 1.0], [SON, 1.0]]}


def ucus(c, lnd, t0, dt, hav, don, kafa=0):
    """cüce: depodan yay çizerek fırlar (dönerek), iner, kayar; w [t, X, Z, kafa, kolF, hiz, egil, hav, dön°]."""
    X0, Z0 = DEPO_IC
    X1, Z1 = lnd
    c["w"] += [[R3(t0), X0, Z0, kafa, 1, 0, 0, 0.2, 0], [R3(t0 + dt * 0.5), R3((X0 + X1) / 2), R3((Z0 + Z1) / 2), kafa, 1, 0, 0, hav, R3(don * 0.5)],
               [R3(t0 + dt), X1, Z1, kafa, 1, 0, 0, 0.0, don], [R3(t0 + dt + 0.12), R3(X1 + (X1 - X0) * 0.08), R3(Z1 + (Z1 - Z0) * 0.08), kafa, 1, 0, 0, 0.0, don]]


CA = {"v": 1, "karanlik": 1, "kol": [[0, "yukari"], [R3(P + 0.1), "uzan"]], "w": [[0, *DEPO_IC, 0, 1, 0, 0, 0, 0]]}
CB = {"v": 2, "karanlik": 1, "kol": [[0, "yukari"], [R3(P + 0.1), "uzan"]], "w": [[0, *DEPO_IC, 0, 1, 0, 0, 0, 0]]}
CC = {"v": 3, "karanlik": 1, "kol": [[0, "yukari"], [R3(P + 0.1), "uzan"]], "w": [[0, *DEPO_IC, 0, 1, 0, 0, 0, 0]]}
ucus(CA, LND["a"], P + 0.03, 0.4, 1.3, 450)
ucus(CB, LND["b"], P + 0.07, 0.42, 1.15, -400)
ucus(CC, LND["c"], P + 0.11, 0.38, 0.85, 270)
# kalkış ve kaçış: lider ateş ederken arkasına sinerler, parmaklar belirince kameraya doğru kaçarlar
for c, (X1, Z1), don, kac in ((CA, LND["a"], 450, (2.9, -0.4)), (CB, LND["b"], -400, (0.2, -0.3)), (CC, LND["c"], 270, (2.1, -0.9))):
    Xs, Zs = c["w"][-1][1], c["w"][-1][2]
    c["w"] += [[R3(T["S4"] + 0.2), Xs, Zs, 0, 1, 0, 0, 0, don], [R3(T["S4"] + 0.5), Xs, Zs, 0, 1, 0, 0, 0, round(don / 360) * 360],   # doğrulur
               [R3(T["S6"] + 0.55), Xs, Zs, 0, 1, 0, 0, 0, round(don / 360) * 360],
               [R3(T["S8"] + 0.6), kac[0], kac[1], 0, 1, 2.6, 0, 0, round(don / 360) * 360]]                            # koşar
    c["kol"] += [[R3(T["S4"] + 0.5), "yan"], [R3(T["S6"] + 0.6), "yukari"]]
CUCELER = [LIDER, CA, CB, CC]

# ================================================================== DÜNYA
DEPO = [[0, 0], [P - 0.9, 0], [P - 0.85, -0.04], [P - 0.75, 0.02], [P - 0.6, 0], [P - 0.01, 0], [P + 0.05, -1.05], [SON, -1.05]]   # kükremede titrer, sonra patlar
KAPIALT = [[0, 0.0, -1, 0.2, -1, 0, 1]]
for tf in T["FLAS"]:
    KAPIALT += [[R3(tf - 0.01), 0.0, -1, 0.2, -1, 0, 1], [R3(tf), 1.0, -1, 0.2, -1, 0, 1], [R3(tf + 0.05), 0.0, -1, 0.2, -1, 0, 1]]
SARS = [[0, 0], [T["GUM1"], 0], [T["GUM1"] + 0.02, 0.45], [T["GUM1"] + 0.3, 0], [g2, 0], [g2 + 0.02, 0.55], [g2 + 0.3, 0],
        [T["KUK"], 0], [T["KUK"] + 0.05, 0.6], [T["KUK"] + 0.8, 0.15], [P, 0.1], [P + 0.02, 1.4], [P + 0.45, 0.35], [P + 0.9, 0],
        [T["CAT0"], 0], [T["CAT0"] + 0.1, 0.35], [T["CAT0"] + 1.0, 0.25], [T["S7"], 0.1], [co, 0.1], [co + 0.3, 0.4], [co + 0.6, 0],
        [T["ADIM"], 0], [T["ADIM"] + 0.02, 1.6], [T["ADIM"] + 0.5, 0.2], [SON, 0]]
FLOR_ATES = True
FLOR = [[0, 1.0], [T["KUK"], 1.0], [T["KUK"] + 0.1, 0.55], [P, 0.7], [P + 0.03, 0.3], [P + 0.4, 0.75], [T["CAT0"] + 0.5, 0.7], [T["CAT0"] + 0.55, 0.35],
        [T["S8"] - 0.3, 0.3], [T["S8"], 0.16], [SON, 0.16]]
for ta in T["ATES2"]:                       # namlu ışığı ortamı bir an aydınlatır
    FLOR += [[R3(ta - 0.01), 0.75], [R3(ta), 1.25], [R3(ta + 0.06), 0.75]]
FLOR.sort(key=lambda k: k[0])
CIZIR = [[g2, g2 + 0.5], [T["KUK"], T["KUK"] + 0.7], [P, P + 1.1], [T["CAT0"], T["S8"] + 0.4]]
KARART = [[0, 1], [0.01, 0], [T["S8"] - 0.02, 0], [T["S8"], 0.35], [T["SIYAH"] - 0.3, 0.45], [T["SIYAH"], 1], [SON, 1]]
CANAVAR = {"parmak": [[0, 0], [T["PAR0"], 0], [T["PAR0"] + 0.25, 0.35], [T["PAR0"] + 0.5, 0.4], [T["PAR0"] + 0.9, 1.0]],
           "catlak": [[0, 0], [T["CAT0"], 0], [T["CAT0"] + 0.12, 0.3], [T["CAT0"] + 0.5, 0.45], [T["CAT0"] + 0.62, 0.8], [T["S7"], 1.0]],
           "goz": [[0, 0], [T["GOZ"], 0], [T["GOZ"] + 0.45, 1.0], [T["GOZ"] + 0.9, 1.0], [T["GOZ"] + 0.98, 0.05], [T["GOZ"] + 1.08, 1.0]]}
DEPOKARA = [[0, 0], [P, 0.0], [P + 0.04, 0.96], [SON, 0.96]]
LEVHA = [[0, 0], [P, 0]] + [[R3(P + 0.02 + i * 0.04), R3(14 * (0.9 ** i) * (1 if i % 2 else -1))] for i in range(12)]
LEVHADY = [[0, 0], [T["CAT0"] + 0.45, 0], [T["CAT0"] + 0.7, 2.25], [SON, 2.25]]                       # tabela kopar, düşer
TOZ = [[0, 0], [P, 0], [P + 0.9, 1], [P + 0.91, 0], [T["CAT0"], 0], [T["CAT0"] + 0.9, 1], [T["CAT0"] + 0.91, 0]]
# depodan saçılan ürünler (koliler patlamış) [D]
UR = [("cips", 0, 2.1, 0.55, 520), ("kola", 1, 0.85, 0.7, -380), ("enerji", 0, 1.6, 0.25, 700), ("su", 0, 2.55, 0.35, -260),
      ("biskuvi", 0, 0.35, 0.65, 410), ("cips", 2, 1.2, 0.15, -600), ("cikolata", 0, 0.9, 1.25, 800)]
UCAN = []
for k_, (tur, v, X1, Z1, don) in enumerate(UR):
    t0 = P + 0.02 + 0.025 * k_
    X0, Z0 = DEPO_IC[0] + 0.1 * ((k_ % 3) - 1), DEPO_IC[1]
    UCAN.append({"tur": tur, "v": v, "yol": [[R3(t0), X0, 0.9, Z0, 0], [R3(t0 + 0.18), R3((X0 + X1) / 2), 1.25 + 0.3 * (k_ % 2), R3((Z0 + Z1) / 2), R3(don * 0.5)],
                                             [R3(t0 + 0.4), X1, 0.04, Z1, don], [R3(t0 + 0.5), X1, 0.1, Z1, don + 20], [R3(t0 + 0.6), X1, 0.04, Z1, don + 30]]})
UCAN.append({"tur": "kulah", "bit": SON, "yol": [[R3(co + 0.1), E[0], 1.75, E[1], 0], [R3(co + 0.35), E[0] + 0.1, 2.05, E[1] - 0.1, 160],
                                                [R3(co + 0.65), E[0] + 0.2, 1.08, E[1] - 0.35, 330], [R3(co + 0.72), E[0] + 0.2, 1.03, E[1] - 0.35, 345]]})

Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
SFX = [
    Es(0.05, "ortam/kus_sesleri", 0.03, sure=P, zarf=[[0, 0], [0.4, 1], [P - 0.5, 1], [P, 0]]),
    Es(T["GUM1"], "efekt/el_kapi_arkasi_gum", 0.5, perde=0.6), Es(T["GUM1"], "efekt/b10_sub", 0.4),
    Es(g2, "efekt/el_kapi_arkasi_gum", 0.65, perde=0.55), Es(g2, "efekt/b10_sub", 0.5), Es(g2 + 0.1, "efekt/el_floresan_kivilcim", 0.15),
    *[Es(ta, "efekt/ates", 0.16, perde=0.8) for ta in T["ATES1"]],
    *[Es(tf, "efekt/ates", 0.22, perde=0.85) for tf in T["FLAS"]],
    Es(T["KUK"], "efekt/b9_kukreme", 0.75, perde=0.5), Es(T["KUK"], "muzik/b10p2_sub_kabaran", 0.5),
    Es(T["KUK"] + 0.05, "efekt/el_floresan_kivilcim", 0.2),
    Es(P - 0.02, "muzik/b10p2_sting_ani", 0.55), Es(P, "efekt/b13_kapi_carp", 0.9, perde=0.7), Es(P, "efekt/b11e_patlama", 0.45),
    Es(P + 0.02, "efekt/el_depo_devrilme", 0.5), Es(P + 0.42, "efekt/b13_topuk_dusus", 0.4), Es(P + 0.45, "efekt/b8y3_dusus", 0.35),
    Es(P + 0.5, "efekt/esya_dusme", 0.35), Es(P + 0.55, "efekt/b10_cips_carp", 0.3), Es(P + 0.15, "efekt/cam_kirilma", 0.3),
    Es(P + 0.05, "efekt/el_floresan_kivilcim", 0.3),
    Es(P + 0.3, "muzik/market_gerilim", 0.12, sure=T["SIYAH"] - P - 0.3, zarf=[[0, 0], [1.0, 1], [T["SIYAH"] - P - 0.4, 1], [T["SIYAH"] - P - 0.3, 0]]),
    *[Es(ta, "efekt/ates", 0.55) for ta in T["ATES2"]],
    Es(T["NEFES"], "efekt/b12p3s_yaratik_nefes", 0.7, perde=0.55),
    Es(T["PAR0"], "efekt/b5_kitin_catirti", 0.45, perde=0.5), Es(T["PAR0"] + 0.5, "efekt/b5_kitin_catirti", 0.4, perde=0.45),
    Es(T["CAT0"], "efekt/b10p2_saat_catlak", 0.6, perde=0.5), Es(T["CAT0"] + 0.15, "efekt/el_depo_devrilme", 0.3, perde=0.7),
    Es(T["CAT0"] + 0.62, "efekt/b10p2_saat_catlak", 0.55, perde=0.45), Es(T["CAT0"] + 0.7, "efekt/b8y4_raf_dusus", 0.4),
    Es(T["CAT0"] + 0.55, "efekt/el_floresan_kivilcim", 0.35), Es(T["S8"] - 0.05, "efekt/el_floresan_kivilcim", 0.3),
    Es(co + 0.1, "efekt/kumas_dus", 0.35), Es(co + 0.3, "efekt/el_tezgah_carpma", 0.35),
    Es(T["S8"] + 0.1, "muzik/b10p2_drone_alt", 0.22, sure=T["SIYAH"] - T["S8"]),
    Es(T["GOZ"] + 0.1, "efekt/b12p3s_yaratik_nefes", 0.5, perde=0.45),
    Es(T["ADIM"], "efekt/b10_sub", 0.9), Es(T["ADIM"], "efekt/el_kapi_arkasi_gum", 0.9, perde=0.4), Es(T["ADIM"] + 0.03, "efekt/b8y4_raf_dusus", 0.25, perde=0.7),
]
SFX = sorted([x for x in SFX if x["at"] < SON - 0.05], key=lambda s: s["at"])

ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"mert": mt}}, "raflar": B.RAFLAR,
         "gun": [[0, 1]], "flor": FLOR, "cizir": CIZIR, "saat": [[0, "12:41"]],
         "tvMod": [[0, 0]], "titre": {"yan": 0.25}, "kapi": [[0, 0]], "depo": DEPO, "kapiAlt": KAPIALT, "depoKara": DEPOKARA,
         "levha": LEVHA, "levhaDy": LEVHADY, "toz": TOZ, "sars": SARS, "karart": KARART, "ucan": UCAN, "cuceler": CUCELER, "canavar": CANAVAR}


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
            bb = {"type": "line", "who": "lider_cuce724", "text": tk["text"], "emotion": "notr", "gapAfter": round((b - a) - D[x], 4), "ekle": ek}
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
