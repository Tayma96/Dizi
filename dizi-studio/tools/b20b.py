"""7/24 Bölüm 19, Parça 3-4 (bölüm id 724-20b; 724-20'nin devamı, ayrı render edilip uç uca eklenir).
Kullanıcı: "2 parça daha lazım", "sen hazırla yeter" (doğaçlama serbest). Hepsi [D] ana oturum; ayrıntı docs/diziler/724/b19-senaryo.md.
P3 12:00: Mert-cüceler kasada tek başına; teyze müşteri. Kollar uyumsuz (biri okutur, biri el sallar), "Oğlum, iyi misin? Rengin bembeyaz.",
   karnından boğuk "Schneller!", "Açlık."; teyze almadan çıkar; diz çöker, kısalır, küçük külah tezgâha fırlar, iki sıçrayışla boy yerine gelir.
P4 19:00: Ece dinlenmiş döner (Meriç arkasında): "Vardiyayı devralıyorum!"; Mert ağzını açar, liderin sesi: "Zehn Lira fehlen." (on lira eksik);
   Ece yavaşça Meriç'e döner; Meriç suçlu suçlu cebinden çikolatayı uzatır; Ece alır, ifadesiz ısırır. Siyah.
Genel modüller b20.py'den (kamera çözücü, yürüyüş, kat planı); bölüme özel olan yalnız zaman çizelgesi.
Kullanım: python3 tools/b20b.py [--zaman]
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b20 as B  # noqa: E402  (b20'nin modül düzeyi hesapları; dosya yazmaz)

H, A, R3, KARE, VF = B.H, B.A, B.R3, B.KARE, B.VF
K = B.K
EP = "724-20b"
SD = f"{K}/public/voice/{EP}"
VD = B.SD                      # sesler 724-20 klasöründe
os.makedirs(SD, exist_ok=True)
kad, it_, lerp = B.kad, B.it_, B.lerp

# ================================================================== REPLİKLER (hepsi [D])
REPLIK = {
    "T1": ("teyze", "Oğlum, iyi misin? Rengin bembeyaz.", None),
    "MT3": ("mert", "Çok iyiyim teyzeciğim!", None),
    "LBb": ("lider", "Schneller!", "(Daha hızlı!)"),        # Mert'in karnından, boğuk
    "MT4": ("mert", "Açlık.", None),
    "E10": ("ece", "Vardiyayı devralıyorum!", None),
    "FA": ("lider", "Feierabend!", "(Mesai bitti!)"),          # v2: depodan boğuk (cüceler eve döndü)
}
ZM = json.load(open(f"{VD}/zaman.json"))
TAKE, D, L = {}, {}, {}
for r_, (kim, metin, ceviri) in REPLIK.items():
    f = f"{VD}/{r_}.mp3"
    d = B.sure_oku(f)
    wt = ZM[r_]
    tok = metin.split()
    assert len(tok) == len(wt), r_
    words = [{"w": k, "start": a, "end": b} for k, (a, b) in zip(tok, wt)]
    mouth = B.agiz_kue([dict(w, w=w["w"].strip(",.!?")) for w in words])
    if ceviri:                 # altyazıda çeviri: aynı öbekte görünsün diye son sözcükle birlikte
        son = words[-1]
        for c in ceviri.split():
            words.append({"w": c, "start": son["start"], "end": son["end"]})
    TAKE[r_] = {"file": f"voice/{B.EP}/{r_}.mp3", "duration": round(d, 3), "words": words, "mouth": mouth,
                "text": metin + (" " + ceviri if ceviri else "")}
    D[r_] = round(d, 3)


def at(r_, t):
    L[r_] = R3(round(t * KARE) / KARE)
    return L[r_]


def ws(r_, i):
    return R3(L[r_] + VF + TAKE[r_]["words"][min(i, len(TAKE[r_]["words"]) - 1)]["start"])


def ve(r_):
    return R3(L[r_] + VF + D[r_])


def konus(r_):
    return {"t": R3(L[r_] + VF), "cues": TAKE[r_]["mouth"]}


# ================================================================== ZAMAN ÇİZELGESİ
T = {}
# ---- P3 12:00
T["A1"] = 1.4                        # geniş: teyze girer; Mert kasada donuk gülümseme, el sallıyor
T["A2"] = 3.7                        # omuz üstü: teyze kolayı koyar; Mert 5 kez okutur, öbür eli hâlâ sallıyor
T["KOY"] = 4.75
T["BIP"] = [5.35, 5.6, 5.85, 6.1, 6.35]
T["A3"] = 7.35                       # teyze yakın: "Oğlum, iyi misin? Rengin bembeyaz."
at("T1", T["A3"] + 0.45)
T["A4"] = R3(ve("T1") + 0.15)        # Mert yakın (solgun): "Çok iyiyim teyzeciğim!" ... karnından "Schneller!"
at("MT3", T["A4"] + 0.3)
at("LBb", ve("MT3") + 0.45)
T["A5"] = R3(ve("LBb") + 0.1)        # teyze: gözü karnına iner, geri kalkar
T["A6"] = R3(T["A5"] + 1.5)          # Mert orta: karnını sıvazlar; "Açlık."
at("MT4", T["A6"] + 0.1)
T["A7"] = R3(ve("MT4") + 0.1)        # geniş: teyze almadan geri geri çekilir, döner, çıkar
T["A8"] = R3(T["A7"] + 4.7)          # Mert orta: yalnız; gülümseme düşer, dizler çöker, külah fırlar, boy iki sıçrayışla düzelir
T["COK"] = R3(T["A8"] + 0.6)
T["KUL"] = R3(T["COK"] + 0.32)
T["KALK"] = R3(T["COK"] + 0.5)
T["KAP"] = R3(T["KALK"] + 0.75)      # külahı kapıp aşağı tıkar
T["H1"] = R3(T["KAP"] + 0.55)
T["H2"] = R3(T["H1"] + 0.38)
T["SIYAH"] = R3(T["H2"] + 1.5)
# ---- P4 19:00
T["C0"] = R3(T["SIYAH"] + 0.6)       # insert: saat 19:00
T["C1"] = R3(T["C0"] + 1.3)          # geniş: Ece (dinlenmiş) tek başına gece vardiyasına girer; Mert donuk el sallar
T["C2"] = R3(T["C1"] + 2.6)          # Ece: "Vardiyayı devralıyorum!"
at("E10", T["C2"] + 0.35)
T["C3"] = R3(ve("E10") + 0.2)        # Mert yakın: gülümseme sabit; derin rahatlama nefesi, asker selamı [D]
T["SELAM"] = R3(T["C3"] + 0.65)
T["C4"] = R3(T["C3"] + 1.75)         # yüksek geniş: Mert tezgâhın arkasından depoya hızlı, kaskatı adımlarla; kapı açılır [D]
T["YUR0"] = R3(T["C4"] + 0.2)
T["C5"] = R3(T["C4"] + 1.9)          # Ece yakın: ekran dışı kapı çarpar; içeriden boğuk "Feierabend!" [D]
T["CARP"] = R3(T["C5"] + 0.2)
at("FA", T["C5"] + 0.75)
T["SIYAH2"] = R3(ve("FA") + 1.5)
SON = R3(T["SIYAH"] + 0.6)            # v3 (kullanıcı): P4 (19:00 akşam vardiyası) kaldırıldı; bölüm P3 ile biter, B20 evde

# ================================================================== KAT PLANI
E, M_S = B.E, B.M_S
BOY_MT, BOY_T, BOY_E, BOY_M = 1.78, 1.58, B.BOY_E, B.BOY_M
BOY_KISA = 1.56                      # bir cüce aşağı kaydı
EC = M_S                             # P4: Ece müşteri tarafında
MP = (1.35, -0.6)                    # Meriç bir adım arkasında/yanında
bMT = (E[0], 1.66, E[1])
bT = (M_S[0], 1.47, M_S[1])
bEC = (EC[0], 1.5, EC[1])
bMP = (MP[0], 1.66, MP[1])
KAPI_IC, DONUS = B.KAPI_IC, B.DONUS
KAPI3 = (KAPI_IC[0], 1.5, KAPI_IC[1])
KAPI_DIS = B.KAPI_DIS

# ================================================================== KAMERALAR
KW1, KSAAT = B.KW1, B.KSAAT
KMT = kad((-0.1, 1.55, -0.75), [(bMT, 470, 720)], f=1700)                                  # Mert yakın (eksenin tek tarafı; temiz tek)
KT = kad((-0.9, 1.52, 0.95), [(bT, 560, 720)], f=1500)                                     # teyze yakın (tezgâh arkasından)
K4T = kad((-0.95, 1.66, 1.25), [(bMT, -60, 640), (bT, 640, 720)])                           # omuz üstü: Mert önde, teyze karşıda
KMM = kad((-0.15, 1.5, -1.0), [(bMT, 500, 760)], f=1000)                                  # Mert orta (gövde tezgâh üstünde)
KMMW = kad((0.15, 1.5, -1.35), [(bMT, 430, 700)], f=820)                                   # omuz üstü: önde teyzenin sırtı, Mert karşıda
KEC = kad((-0.9, 1.55, 0.95), [(bEC, 560, 720)], f=1500)                                   # Ece orta (tezgâh arkasından)
KMP = kad((-0.9, 1.6, 0.95), [(bMP, 560, 720)], f=1450)                                    # Meriç orta
KEMP = kad((-0.9, 1.58, 0.95), [(((EC[0] + MP[0]) / 2, 1.58, (EC[1] + MP[1]) / 2), 540, 720)], f=1250)                          # iki çekim: Ece + Meriç

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), "yan"])
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


cek(0, T["A1"], KSAAT, it_(KSAAT, 60), "A0 insert: LED saat 12:00")
cek(T["A1"], T["A2"], KW1, it_(KW1, 40), "A1 geniş: teyze girer, Mert kasada el sallıyor")
cek(T["A2"], T["A3"], KMMW, it_(KMMW, 60), "A2 orta: önde teyze: kola, beş bip, öbür el sallıyor")
cek(T["A3"], T["A4"], KT, it_(KT, 70), "A3 teyze: Oğlum, iyi misin? Rengin bembeyaz.")
cek(T["A4"], T["A5"], KMT, it_(KMT, 120), "A4 Mert yakın: Çok iyiyim teyzeciğim! ... karından Schneller!")
cek(T["A5"], T["A6"], KT, it_(KT, 60), "A5 teyze: göz karna iner, geri kalkar")
cek(T["A6"], T["A7"], KMM, it_(KMM, 50), "A6 Mert orta: karnını sıvazlar, Açlık.")
cek(T["A7"], T["A8"], KW1, it_(KW1, 30), "A7 geniş: teyze almadan çıkar, Mert el sallar")
cek(T["A8"], T["C0"], KMM, it_(KMM, 90), "A8 Mert yalnız: çöker, külah, iki sıçrayış -> siyah")
YK.sort(key=lambda x: x[0])

ISIK = B.e["isik"]
YOL = B.yol

# ================================================================== MERT (kasada, Ece'nin yerinde)
mt = H.karakter("mert724", dogal=0.25, duyguGecis=0.2)
mt["_boy"] = BOY_MT
BKT = lambda kam, hedef, boy=BOY_MT: H.yan_bakis(kam, E, hedef, boy)
OK_A, OK_B = (-150, -520), (-80, -505)
SAL_A, SAL_B = (300, -820), (350, -760)
mt["yerW"] = [[0, E[0], E[1], BOY_MT, 0]]
A(mt, "duygu", 0, "mutlu"); A(mt, "solgun", 0, 0.35); A(mt, "gozSok", 0, 0.25)
mt["kirpmaz"] = [[0, R3(T["A8"])], [T["C3"] + 1.0, SON]]
A(mt, "bak", 0, *BKT(KW1, KAPI3))


def salla(q, t0, t1, hiz=0.22):
    """Sağ el: durmadan el sallama (gülümseme kadar donuk)."""
    k = 0
    t = t0
    while t < t1:
        A(q, "elR", t, *SAL_A); A(q, "elR", t + hiz / 2, *SAL_B)
        t += hiz
        k += 1


H.jest(mt, "elR", T["A1"] - 0.3, H.GEVSEK_R, SAL_A, sure=0.25, hazirlik=0.0, asma=0.0)
A(mt, "elPozR", T["A1"] - 0.1, "acik")
salla(mt, T["A1"], T["A3"] - 0.05)
# A2: sol el okuyucu; beş bip (tek kolaya), sağ el sallamaya devam [D]
mt["tutL"] = [[0, None], [R3(T["A2"] + 0.05), "barkodOkuyucu"]]
A(mt, "elL", T["A2"], *OK_A)
for tb in T["BIP"]:
    mt["tutL"] += [[R3(tb - 0.03), "barkodOkuyucuIsik"], [R3(tb + 0.1), "barkodOkuyucu"]]
    A(mt, "elL", tb - 0.1, *OK_A); A(mt, "elL", tb, *OK_B)
A(mt, "elL", T["BIP"][-1] + 0.15, *OK_A)
mt["tutL"].append([R3(T["BIP"][-1] + 0.45), None])                           # okuyucuyu bırakır
H.jest(mt, "elL", T["BIP"][-1] + 0.25, OK_A, H.GEVSEK_L, sure=0.3, hazirlik=0.0, asma=0.0)
A(mt, "bak", T["A2"], *BKT(KMMW, bT))
# A4: solgun; "Çok iyiyim teyzeciğim!" fazla hızlı; sonra karından ses: göz aşağı kayar, gülümseme sabit
A(mt, "elR", T["A3"], *H.GEVSEK_R); A(mt, "elPozR", T["A3"], "rahat")
a4 = T["A4"]
A(mt, "bak", a4, *BKT(KMT, bT)); A(mt, "solgun", a4, 0.75); A(mt, "duygu", a4, "mutlu")
A(mt, "duygu", L["MT3"], "gulen"); A(mt, "tilt", L["MT3"], 0); A(mt, "tilt", ws("MT3", 2), 6)
lb = ws("LBb", 0)
A(mt, "ezil", 0, 0); A(mt, "ezil", lb - 0.02, 0); A(mt, "ezil", lb + 0.03, 0.05); A(mt, "ezil", lb + 0.15, -0.015); A(mt, "ezil", lb + 0.3, 0)
A(mt, "tilt", lb + 0.1, 6); A(mt, "tilt", lb + 0.3, 0)
H.don(mt, lb + 0.35, BKT(KMT, bT), BKT(KMT, (E[0] + 0.15, 1.05, E[1] - 0.3)), sure=0.25)   # göz karnına
H.don(mt, lb + 0.95, BKT(KMT, (E[0] + 0.15, 1.05, E[1] - 0.3)), BKT(KMT, bT), sure=0.2)
mt["yutkun"] = [[0, 0], [lb + 1.0, 0], [lb + 1.15, 1], [lb + 1.35, 0]]
# A6: karnını iki kez sıvazlar (sessizlik), "Açlık." [D]
a6 = T["A6"]
A(mt, "bak", a6, *BKT(KMM, bT))
H.jest(mt, "elR", a6 + 0.1, H.GEVSEK_R, (60, -470), sure=0.3, hazirlik=0.0, asma=0.0)
A(mt, "elPozR", a6 + 0.2, "acik")
for k_ in range(3):
    A(mt, "elR", a6 + 0.5 + 0.3 * k_, 60, -470); A(mt, "elR", a6 + 0.62 + 0.3 * k_, 75, -445)
A(mt, "tilt", ws("MT4", 0) - 0.1, 0); A(mt, "tilt", ws("MT4", 0) + 0.15, 7)
H.jest(mt, "elR", ve("MT4") + 0.05, (60, -470), SAL_A, sure=0.3, hazirlik=0.0, asma=0.0)
# A7: teyzeye el sallar, gözle kapıya kadar izler
salla(mt, ve("MT4") + 0.35, T["A8"] - 0.4, hiz=0.26)
A(mt, "bak", T["A7"], *BKT(KW1, bT)); A(mt, "bak", T["A7"] + 2.6, *BKT(KW1, KAPI3))
# A8: yalnız. Gülümseme düşer; dizler çöker; külah fırlar; kalkar (kısa); bakar; külahı kapıp aşağı tıkar; iki sıçrayışla boyu düzelir; gülümseme geri [D]
a8 = T["A8"]
A(mt, "elR", a8 - 0.4, *SAL_A)
H.jest(mt, "elR", a8 - 0.35, SAL_A, H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.0)
A(mt, "elPozR", a8 - 0.1, "rahat")
A(mt, "bak", a8, *BKT(KMM, (KAPI_IC[0], 1.5, KAPI_IC[1]))); A(mt, "duygu", a8 + 0.25, "yorgun"); A(mt, "solgun", a8, 0.5)
A(mt, "nefes", a8 + 0.25, 0); A(mt, "nefes", a8 + 0.5, 1); A(mt, "nefes", a8 + 0.75, 0)
co = T["COK"]
mt["yerW"] += [[co, E[0], E[1], BOY_MT, 0], [R3(co + 0.12), E[0], E[1], BOY_MT, -0.3], [R3(co + 0.2), E[0], E[1], BOY_MT, -0.24],
               [R3(co + 0.3), E[0], E[1], BOY_MT, -0.33], [R3(T["KALK"]), E[0], E[1], BOY_MT, -0.33],
               [R3(T["KALK"] + 0.12), E[0], E[1], BOY_KISA, 0.02], [R3(T["KALK"] + 0.2), E[0], E[1], BOY_KISA, 0],
               [R3(T["H1"] - 0.02), E[0], E[1], BOY_KISA, 0], [R3(T["H1"] + 0.06), E[0], E[1], 1.67, 0.04], [R3(T["H1"] + 0.14), E[0], E[1], 1.67, 0],
               [R3(T["H2"] - 0.02), E[0], E[1], 1.67, 0], [R3(T["H2"] + 0.06), E[0], E[1], BOY_MT, 0.04], [R3(T["H2"] + 0.14), E[0], E[1], BOY_MT, 0]]
A(mt, "duygu", co, "korkmus"); A(mt, "gozSok", co, 0.8)
A(mt, "egil", co, 0); A(mt, "egil", co + 0.12, 8); A(mt, "egil", T["KALK"] + 0.15, 0)
KUL_YER = (E[0] + 0.32, 1.03, E[1] - 0.55)           # tezgâhın üstüne düşer
A(mt, "bak", T["KALK"] + 0.25, *BKT(KMM, (E[0] + 0.1, 0.9, E[1] - 0.2), BOY_KISA))     # kendine bakar (aşağı)
H.don(mt, T["KALK"] + 0.55, BKT(KMM, (E[0] + 0.1, 0.9, E[1] - 0.2), BOY_KISA), BKT(KMM, KUL_YER, BOY_KISA), sure=0.15)
kp = T["KAP"]
H.jest(mt, "elR", kp - 0.2, H.GEVSEK_R, (170, -430), sure=0.15, hazirlik=0.0, asma=0.03)
A(mt, "elPozR", kp - 0.1, "acik")
H.jest(mt, "elR", kp + 0.05, (170, -430), (90, -300), sure=0.18, hazirlik=0.0, asma=0.0)    # aşağı tıkar
H.jest(mt, "elR", kp + 0.3, (90, -300), H.GEVSEK_R, sure=0.2, hazirlik=0.0, asma=0.0)
A(mt, "elPozR", kp + 0.45, "rahat")
A(mt, "bak", kp + 0.3, *BKT(KMM, (KAPI_IC[0], 1.5, KAPI_IC[1]), BOY_KISA))
for h in (T["H1"], T["H2"]):
    A(mt, "gozSok", h, 0.9); A(mt, "gozSok", h + 0.25, 0.4)
A(mt, "duygu", T["H2"] + 0.35, "mutlu"); A(mt, "solgun", T["H2"] + 0.35, 0.35)
A(mt, "bak", T["H2"] + 0.35, *BKT(KMM, (KAPI_IC[0], 1.5, KAPI_IC[1])))
# P4: kapıya el sallar (aynı donuk gülümseme); C3: Ece'ye bakar, ağzından liderin sesi; avucunu açar [D]
c1 = T["C1"]
A(mt, "bak", c1, *BKT(KW1, KAPI3)); A(mt, "duygu", c1, "mutlu"); A(mt, "solgun", c1, 0.35)
H.jest(mt, "elR", c1 + 0.4, H.GEVSEK_R, SAL_A, sure=0.25, hazirlik=0.0, asma=0.0)
A(mt, "elPozR", c1 + 0.5, "acik")
salla(mt, c1 + 0.65, T["C2"] - 0.1)
H.jest(mt, "elR", T["C2"], SAL_A, H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.0)
c3 = T["C3"]
A(mt, "bak", c3, *BKT(KMT, bEC)); A(mt, "duygu", c3, "mutlu"); A(mt, "gozSok", c3, 0.3)
A(mt, "nefes", c3 + 0.1, 0); A(mt, "nefes", c3 + 0.35, 1); A(mt, "nefes", c3 + 0.7, 0)          # [D] derin rahatlama (vardiya bitti)
A(mt, "egil", c3 + 0.35, 0); A(mt, "egil", c3 + 0.6, 3); A(mt, "solgun", c3 + 0.6, 0.2)
sl = T["SELAM"]                                                                                  # [D] kaskatı asker selamı (cücelerin disiplini)
H.jest(mt, "elR", sl - 0.15, H.GEVSEK_R, (95, -830), sure=0.18, hazirlik=0.02, asma=0.03)
A(mt, "elPozR", sl - 0.1, "acik"); A(mt, "egil", sl, -3)
H.jest(mt, "elR", sl + 0.75, (95, -830), H.GEVSEK_R, sure=0.2, hazirlik=0.0, asma=0.0)
A(mt, "elPozR", sl + 0.9, "rahat")
# C4: tezgâhın arkasından depoya: hızlı, kısa, kaskatı adımlar; kapı açılınca sırtı kameraya [D]
DEPO_ON = B.DEPO_ON
t_d = YOL(mt, T["YUR0"], [E, (0.55, 1.25), DEPO_ON], BOY_MT, hiz=1.55)
T["VARD"] = t_d
A(mt, "bak", T["C4"], *H.yan_bakis(B.KREV, E, (DEPO_ON[0], 1.5, 1.9), BOY_MT)); A(mt, "duygu", T["C4"], "mutlu")
A(mt, "elL", T["C4"], *H.GEVSEK_L); A(mt, "elR", T["C4"], *H.GEVSEK_R)
mt["sirt"] = [[0, 0], [R3(t_d - 0.25), 0], [R3(t_d - 0.2), 1]]
mt["konus"] = [konus("MT3"), konus("MT4")]
mt["isik"] = ISIK
# tezgâh arkası kameralarında (yakın plan) Mert kameranın dibinde: gizle
mt["gizle"] = [[T["A3"], R3(T["A4"] - 0.001)], [T["A5"], R3(T["A6"] - 0.001)], [T["C2"], R3(T["C3"] - 0.001)], [T["C5"], SON]]
H.bitir(mt)

# ================================================================== TEYZE [D]
ty = H.karakter("teyze80", dogal=0.4, duyguGecis=0.3)
ty["_boy"] = BOY_T
BKY = lambda kam, P, hedef: H.yan_bakis(kam, P, hedef, BOY_T)
T0P = (3.4, -1.8)
A(ty, "yerW", 0, *T0P, BOY_T, 0)
ty["gizle"] = [[0, R3(T["A1"] + 0.1)], [T["A6"], R3(T["A7"] - 0.001)], [R3(T["A8"]), SON]]
ty["sirt"] = [[0, 0], [R3(T["A2"] - 0.002), 0], [T["A2"], 1], [R3(T["A3"] - 0.002), 1], [T["A3"], 0]]
t_var = YOL(ty, T["A1"] + 0.15, [T0P, DONUS, M_S], BOY_T, hiz=1.25)
T["VARIS"] = t_var
A(ty, "bak", 0, *BKY(KW1, T0P, (2.0, 1.4, -1.0))); A(ty, "bak", T["A1"] + 1.2, *BKY(KW1, DONUS, bMT))
A(ty, "duygu", 0, "notr")
ty["tutR"] = [[0, "kola"], [R3(T["KOY"]), None]]
A(ty, "elR", 0, 110, -520)
H.jest(ty, "elR", T["KOY"] - 0.3, (110, -520), (90, -560), sure=0.3, hazirlik=0.0, asma=0.0)
H.jest(ty, "elR", T["KOY"] + 0.05, (90, -560), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.0)
A(ty, "bak", T["A2"], *BKY(KMMW, M_S, bMT))
A(ty, "bak", T["BIP"][1], *BKY(KMMW, M_S, (E[0] + 0.3, 1.1, 0.1)))            # bip sayısına bakar
A(ty, "duygu", T["BIP"][2], "supheli"); A(ty, "tilt", T["BIP"][2], 4)
H.don(ty, T["BIP"][-1] + 0.3, BKY(KMMW, M_S, (E[0] + 0.3, 1.1, 0.1)), BKY(KMMW, M_S, bMT), sure=0.3)
a3 = T["A3"]
A(ty, "bak", a3, *BKY(KT, M_S, bMT)); A(ty, "duygu", a3, "uzgun"); A(ty, "tilt", a3, -3)
A(ty, "egil", L["T1"], 0); A(ty, "egil", ws("T1", 1), 4); A(ty, "tilt", ws("T1", 3), 3)
H.jest(ty, "elL", ws("T1", 3) - 0.2, H.GEVSEK_L, (-120, -560), sure=0.3, hazirlik=0.0, asma=0.0)   # eli yanağına (şefkat)
H.jest(ty, "elL", ve("T1") + 0.2, (-120, -560), H.GEVSEK_L, sure=0.4, hazirlik=0.0, asma=0.0)
a5 = T["A5"]
KARIN = (E[0], 1.0, E[1])
A(ty, "bak", a5, *BKY(KT, M_S, bMT)); A(ty, "duygu", a5, "supheli"); A(ty, "gozSok", a5, 0.3)
H.don(ty, a5 + 0.2, BKY(KT, M_S, bMT), BKY(KT, M_S, KARIN), sure=0.5)        # yavaşça karnına
H.don(ty, a5 + 1.0, BKY(KT, M_S, KARIN), BKY(KT, M_S, bMT), sure=0.3)
A(ty, "egil", a5, 0); A(ty, "egil", a5 + 0.4, -5)
# A7: kolayı bırakır; geri geri iki adım, döner, hızlı çıkar
a7 = T["A7"]
GERI = (M_S[0] + 0.25, M_S[1] - 0.3)
A(ty, "duygu", a7, "korkmus"); A(ty, "bak", a7, *BKY(KW1, M_S, bMT))
A(ty, "yerW", a7 + 0.2, *M_S, BOY_T, 0); A(ty, "yerW", a7 + 0.9, *GERI, BOY_T, 0)
ty.setdefault("yuru", []).append([R3(a7 + 0.2), R3(a7 + 0.9)])
t_cik = YOL(ty, a7 + 1.0, [GERI, DONUS, KAPI_IC, (KAPI_DIS[0] - 0.2, KAPI_DIS[1])], BOY_T, hiz=1.6)
A(ty, "bak", a7 + 1.0, *BKY(KW1, DONUS, (KAPI_IC[0], 1.4, KAPI_IC[1])))
H.jest(ty, "elL", a7 + 0.15, H.GEVSEK_L, (-90, -600), sure=0.25, hazirlik=0.0, asma=0.0)    # el göğsünde
H.jest(ty, "elL", a7 + 1.1, (-90, -600), H.GEVSEK_L, sure=0.3, hazirlik=0.0, asma=0.0)
T["TCIK"] = t_cik
ty["konus"] = [konus("T1")]
ty["isik"] = ISIK
H.bitir(ty)

# ================================================================== ECE (P4) [D]
e = H.karakter(B.ECE_ID, mk=H.MK_ECE, lookEk=B.LOOK_E, duyguGecis=0.25, dogal=0.4)
E0P, M0P = (3.3, -1.75), (3.95, -1.88)
A(e, "yerW", 0, *E0P, BOY_E, 0)
e["gizle"] = [[0, R3(T["C1"] - 0.001)], [T["C3"], R3(T["C4"] - 0.001)]]
BKE = lambda kam, P, hedef: H.yan_bakis(kam, P, hedef, BOY_E)
t_e = YOL(e, T["C1"] + 0.1, [E0P, (1.35, -1.4), EC], BOY_E, hiz=1.3)
A(e, "duygu", 0, "mutlu"); A(e, "bak", 0, *BKE(KW1, E0P, bMT))

c2 = T["C2"]
A(e, "bak", c2, *BKE(KEC, EC, bMT)); A(e, "duygu", c2, "mutlu"); A(e, "tilt", c2, 3)
H.jest(e, "elL", L["E10"] - 0.1, H.GEVSEK_L, (-150, -560), sure=0.2, hazirlik=0.03, asma=0.05)    # eller birleşir: "hadi bakalım"
H.jest(e, "elR", L["E10"] - 0.08, H.GEVSEK_R, (150, -560), sure=0.2, hazirlik=0.03, asma=0.05)
A(e, "elL", ws("E10", 1), -40, -560); A(e, "elR", ws("E10", 1), 40, -560)            # el çırpma
A(e, "elL", ws("E10", 1) + 0.25, -60, -560); A(e, "elR", ws("E10", 1) + 0.25, 60, -560)
H.jest(e, "elL", ve("E10") + 0.1, (-60, -560), H.GEVSEK_L, sure=0.35, hazirlik=0.0, asma=0.0)
H.jest(e, "elR", ve("E10") + 0.12, (60, -560), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.0)
A(e, "egil", L["E10"], 0); A(e, "egil", ws("E10", 1), -4); A(e, "egil", ve("E10") + 0.2, 0)
# C4: Mert'i gözüyle depoya kadar izler (göz önce, sonra baş) [D]
c4 = T["C4"]
A(e, "bak", c4, *BKE(B.KREV, EC, bMT)); A(e, "duygu", c4, "saskin"); A(e, "tilt", c4, 0)
H.don(e, c4 + 0.5, BKE(B.KREV, EC, bMT), BKE(B.KREV, EC, (B.DEPO_ON[0], 1.2, 1.9)), sure=0.6)
# C5: çarpışta küçük irkilme, tek yavaş göz kırpma; "Feierabend!"de tek omuz silkme, burnundan nefes [D]
c5 = T["C5"]; cp = T["CARP"]
A(e, "bak", c5, *BKE(KEC, EC, (B.DEPO_ON[0], 1.2, 1.9))); A(e, "duygu", c5, "notr")
A(e, "ezil", 0, 0); A(e, "ezil", cp, 0); A(e, "ezil", cp + 0.05, 0.05); A(e, "ezil", cp + 0.2, 0)
A(e, "goz", cp + 0.02, 0); A(e, "goz", cp + 0.08, 1); A(e, "goz", cp + 0.3, 1); A(e, "goz", cp + 0.42, 0)
fa = ve("FA")
H.don(e, fa + 0.15, BKE(KEC, EC, (B.DEPO_ON[0], 1.2, 1.9)), BKE(KEC, EC, (E[0], 1.1, E[1])), sure=0.4)   # kasaya döner
A(e, "duygu", fa + 0.2, "yorgun")
A(e, "omuzKalk", 0, 0); A(e, "omuzKalk", fa + 0.35, 0); A(e, "omuzKalk", fa + 0.55, 0.45); A(e, "omuzKalk", fa + 0.95, 0)
A(e, "nefes", fa + 0.5, 0); A(e, "nefes", fa + 0.8, 1); A(e, "nefes", fa + 1.2, 0)
e["konus"] = [konus("E10")]
e["isik"] = ISIK
H.bitir(e)

# ================================================================== DÜNYA
KAPI = [[0, 0], [T["A1"] - 0.3, 0], [T["A1"] - 0.1, 0.6], [T["A1"] + 0.5, 1], [T["A1"] + 1.6, 1], [T["A1"] + 2.4, 0],
        [T["A7"] + 2.9, 0], [T["A7"] + 3.1, 0.7], [T["A7"] + 3.5, 1], [T["A8"], 1], [T["A8"] + 0.8, 0],
        [T["C1"] - 0.3, 0], [T["C1"] - 0.1, 0.6], [T["C1"] + 0.4, 1], [T["C1"] + 1.8, 1], [T["C2"] + 0.5, 0]]
URUNW = [{"tur": "kola", "X": R3(M_S[0] - 0.1), "Z": 0.18, "v": 1, "t0": R3(T["KOY"])}]
BIPW = [[R3(tb - 0.02), R3(tb + 0.12), R3(M_S[0] - 0.1), 1.08, 0.05, 0.26] for tb in T["BIP"]]
EKRAN = [[0, ""]] + [[tb, f"₺ {25 * (i + 1)},00"] for i, tb in enumerate(T["BIP"])] + [[T["SIYAH"], ""]]
KARART = [[0, 1], [0.01, 0], [T["SIYAH"] - 0.4, 0], [T["SIYAH"], 1], [T["C0"], 1], [T["C0"] + 0.4, 0], [T["SIYAH2"] - 0.01, 0], [T["SIYAH2"], 1], [SON, 1]]
SON_URUN = T["A8"]                       # kola tezgâhta kalır (almadı)
UCAN = [{"tur": "kulah", "bit": R3(T["KAP"] + 0.05),
         "yol": [[R3(T["KUL"]), E[0] + 0.05, 0.7, E[1] - 0.05, 0], [R3(T["KUL"] + 0.18), E[0] + 0.2, 1.6, E[1] - 0.3, 200],
                 [R3(T["KUL"] + 0.36), KUL_YER[0], KUL_YER[1] + 0.06, KUL_YER[2], 340], [R3(T["KUL"] + 0.44), KUL_YER[0], KUL_YER[1] + 0.1, KUL_YER[2], 350],
                 [R3(T["KUL"] + 0.52), *KUL_YER, 360], [R3(T["KAP"]), *KUL_YER, 360]]}]

Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
SFX = [
    Es(0.1, "ortam/kus_sesleri", 0.035, sure=T["SIYAH"], zarf=[[0, 0], [0.6, 1], [T["SIYAH"] - 0.6, 1], [T["SIYAH"], 0]]),
    Es(0.4, "muzik/hafif_komik", 0.09, sure=T["A3"] - 0.4, zarf=[[0, 0], [0.8, 1], [T["A3"] - 1.0, 1], [T["A3"] - 0.4, 0]]),
    Es(T["A1"] - 0.25, "efekt/el_dingdong", 0.4), Es(T["A1"] - 0.2, "efekt/el_otomatik_kapi", 0.25),
    Es(T["KOY"], "efekt/kola_koy" if os.path.exists(f"{K}/public/ses/efekt/kola_koy.mp3") else "efekt/darbe", 0.08),
    Es(lb - 0.05, "efekt/b16_hop_tik", 0.12),
    Es(T["A7"] + 0.4, "muzik/b8_komik_dusus_kesik", 0.18),
    Es(T["A7"] + 3.0, "efekt/el_dingdong", 0.35), Es(T["A7"] + 3.0, "efekt/el_otomatik_kapi", 0.22),
    Es(T["COK"] + 0.05, "efekt/darbe", 0.12), Es(T["COK"] + 0.1, "efekt/kumas_burus", 0.25),
    Es(T["KUL"] + 0.02, "efekt/el_whoosh_kay", 0.15, sure=0.35), Es(T["KUL"] + 0.52, "efekt/b16_hop_tik", 0.22),
    Es(T["KAP"] + 0.05, "efekt/kumas_dus", 0.2, sure=0.4),
    Es(T["H1"], "efekt/b16_hop_tik", 0.35), Es(T["H1"] + 0.02, "efekt/b10e_boyun", 0.18, sure=0.3),
    Es(T["H2"], "efekt/b16_hop_tik", 0.35), Es(T["H2"] + 0.02, "efekt/b10e_boyun", 0.18, sure=0.3),
    Es(T["H2"] + 0.5, "muzik/b8_komik_buton", 0.3),
    # P4
    Es(T["C1"] - 0.25, "efekt/el_dingdong", 0.4), Es(T["C1"] - 0.2, "efekt/el_otomatik_kapi", 0.25),
    Es(T["C1"] + 0.3, "muzik/hafif_komik", 0.08, sure=T["C3"] - T["C1"], zarf=[[0, 0], [0.6, 1], [T["C3"] - T["C1"] - 0.4, 1], [T["C3"] - T["C1"], 0]]),
    Es(ws("E10", 1), "efekt/b10_cirpin", 0.2, sure=0.3),
    Es(T["SELAM"] - 0.1, "efekt/kumas_burus", 0.18),
    *[Es(T["YUR0"] + 0.05 + 0.2 * i, "efekt/b10_tekme", 0.1, perde=0.7, sure=0.2) for i in range(int((T["VARD"] - T["YUR0"]) / 0.2))],   # [D] kaskatı kısa adımlar
    Es(T["VARD"] - 0.3, "efekt/kapi_gicirti", 0.18, sure=0.6),
    Es(T["CARP"] - 0.02, "efekt/b13_kapi_carp", 0.55),
    Es(ve("FA") + 0.4, "muzik/b8_komik_buton", 0.3),
]
for tb in T["BIP"]:
    SFX.append(Es(tb, "efekt/barkod_bip", 0.34))
SFX = sorted([x for x in SFX if x["at"] < SON - 0.05], key=lambda s: s["at"])
AMB = [[0, 0], [0.3, 0.6], [T["SIYAH"], 0.6], [T["SIYAH"] + 0.1, 0], [T["C0"], 0], [T["C0"] + 0.5, 0.8], [T["SIYAH2"], 0.8], [T["SIYAH2"] + 0.1, 0], [R3(T["SIYAH2"] + 0.6), 0]]

ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"mert": mt, "teyze": ty, "ece": e}}, "raflar": B.RAFLAR,
         "gun": [[0, 1], [R3(T["C0"] - 0.01), 1], [T["C0"], 0]], "flor": [[0, 1.0]], "saat": [[0, "12:00"], [T["C0"], "19:00"]],
         "tvMod": [[0, 0]], "titre": {"yan": 0.25}, "kapi": KAPI, "depo": [[0, 0], [R3(T["VARD"] - 0.3), 0], [R3(T["VARD"] + 0.25), -0.7], [T["CARP"] - 0.05, -0.7], [T["CARP"], 0]], "urunW": URUNW, "barkodIsik": BIPW, "kasaEkran": EKRAN,
         "karart": KARART, "ucan": UCAN}
WHO = {"ece": B.ECE_ID, "meric": "kot724b", "lider": "lider_cuce724", "mert": "mert724", "teyze": "teyze80"}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


# ================================================================== ARABA (v3, kullanıcı: "Hadi biz kaçtık" -> araba; Meriç romantik, Ece odun) [D]
# Sabah güneşi, ön camdan; solda yolcu Ece (yorgun, gözleri kapalı), sağda şoför Meriç.
ECE_A, MER_A = "ece_crop_etek", "kot724b"
ARABA = [  # (tür, replik/süre, çekim, cast değişikliği, sfx)
    ("a", 2.6, {"type": "genis", "move": "yaklas"}, {MER_A: {"emotion": "utangac", "bakSira": [{"at": 0.7, "x": -0.5, "yaw": -0.4}, {"at": 1.5, "x": 0.0, "yaw": 0.0}, {"at": 2.0, "x": -0.4, "yaw": -0.3}]}}, []),
    ("l", "M4", {"type": "orta", "on": MER_A, "move": "yaklas"}, {MER_A: {"emotion": "utangac", "lookAt": ECE_A}}, []),
    ("l", "E11", {"type": "orta", "on": ECE_A, "move": "yaklas"}, {ECE_A: {"emotion": "yorgun", "eyesClosed": 1}}, []),
    ("a", 0.9, {"type": "iki", "on": ECE_A, "with": MER_A}, {MER_A: {"emotion": "saskin", "bakSira": [{"at": 0.5, "x": 0.0, "yaw": 0.0}]}}, []),
    ("l", "M5", {"type": "orta", "on": MER_A, "move": "yaklas"}, {MER_A: {"emotion": "mutlu", "lookAt": ECE_A}}, []),
    ("l", "E12", {"type": "yakin", "on": ECE_A}, {ECE_A: {"emotion": "notr", "eyesClosed": 1}}, []),
    ("a", 1.3, {"type": "orta", "on": MER_A}, {MER_A: {"emotion": "dusunceli", "bakSira": [{"at": 0.2, "x": 0.0, "yaw": 0.0}, {"at": 0.8, "x": 0.25, "y": 0.3, "yaw": 0.2}]}},
     [{"name": "efekt/b8y4_radyo_kapan", "at": 0.85, "volume": 0.25}, {"name": "muzik/b8y_rom_1", "at": 0.95, "volume": 0.12, "zarf": [[0, 0], [0.5, 1], [6.6, 1], [6.65, 0]]}]),
    ("l", "M6", {"type": "iki", "on": MER_A, "with": ECE_A}, {MER_A: {"emotion": "gulen", "lookAt": ECE_A}}, []),
    ("l", "E13", {"type": "orta", "on": ECE_A}, {ECE_A: {"emotion": "yorgun", "eyesClosed": 1}}, [{"name": "efekt/b8y4_radyo_kapan", "at": 1.25, "volume": 0.3}]),
    ("a", 1.8, {"type": "genis"}, {MER_A: {"emotion": "uzgun", "omuzDus": 0.7, "bakSira": [{"at": 0.1, "x": 0.0, "yaw": 0.0}]}}, []),
    ("l", "E14", {"type": "yakin", "on": ECE_A, "move": "yaklas"}, {ECE_A: {"emotion": "mutlu", "eyesClosed": 1, "basEgim": 6}}, []),
    ("a", 1.1, {"type": "yakin", "on": MER_A}, {MER_A: {"emotion": "gulen", "omuzDus": 0, "lookAt": ECE_A}},
     [{"name": "efekt/el_korna_yaklasan", "at": 0.6, "volume": 0.35}]),
    ("l", "E15", {"type": "iki", "on": ECE_A, "with": MER_A}, {ECE_A: {"emotion": "ofkeli", "eyesClosed": 0, "basEgim": 0}, MER_A: {"emotion": "korkmus", "bakSira": [{"at": 0.3, "x": 0.0, "yaw": 0.0}]}}, []),
    ("a", 1.6, {"type": "genis", "move": "uzaklas"}, {MER_A: {"emotion": "gulen"}, ECE_A: {"emotion": "notr", "eyesClosed": 0.6}}, [{"name": "muzik/b8_komik_buton", "at": 0.3, "volume": 0.3}]),
]
ARABA_METIN = {"M4": ("meric", "Gün doğarken seninle olmak... güzelmiş."), "E11": ("ece", "Güneş her gün doğuyor."), "M5": ("meric", "Saçların ışıkta altın gibi parlıyor."),
               "E12": ("ece", "Üç gündür yıkamadım."), "M6": ("meric", "Bu şarkı bizim şarkımız olabilir."), "E13": ("ece", "Uykum var."),
               "E14": ("ece", "Ama... iyi ki geldin."), "E15": ("ece", "Yola bak! Yola bak!")}


def araba_sahne(man):
    beats = []
    for i, (tur, x, shot, cast, sfx) in enumerate(ARABA):
        bb = {"shot": shot, "cast": cast, "turb": 0.06}
        if sfx:
            bb["sfx"] = sfx
        if tur == "a":
            bb.update({"type": "action", "dur": x})
        else:
            kim, metin = ARABA_METIN[x]
            f = f"{VD}/{x}.mp3"
            d = B.sure_oku(f)
            words = [{"w": k, "start": a_, "end": b_} for k, (a_, b_) in zip(metin.split(), ZM[x])]
            mouth = B.agiz_kue([dict(w, w=w["w"].strip(",.!?")) for w in words])
            bb.update({"type": "line", "who": ECE_A if kim == "ece" else MER_A, "text": metin, "emotion": "notr", "gapAfter": 0.35})
            man[f"a_{i + 1:02d}"] = {"file": f"voice/{B.EP}/{x}.mp3", "duration": round(d, 3), "words": words, "mouth": mouth, "text": metin}
        beats.append(bb)
    beats[0]["fade"] = "giris"
    beats[-1]["fade"] = "cikis"
    cast0 = {ECE_A: {"mark": "anne", "emotion": "yorgun", "eyesClosed": 0.85, "basEgim": 9, "lookAt": MER_A},
             MER_A: {"mark": "baba", "emotion": "mutlu", "gesture": "direksiyon", "bak": {"x": 0.0, "y": 0.0, "yaw": 0.0}}}
    return {"id": "a", "set": "araba_sabah", "time": "gunduz", "title": "Araba", "look": "sicak",
            "ambience": {"name": "efekt/el_araba_ici", "volume": 0.05}, "music": {"name": "yok"}, "cast": cast0, "beats": beats}


for x_ in [k for k, v in L.items() if v >= SON]:      # v3: P4 replikleri bölümde yok
    del L[x_]


if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k_, v in sorted({**{a: b for a, b in T.items() if not isinstance(b, list)}, **{f"L:{x}": t for x, t in L.items()}}.items(), key=lambda kv: kv[1]):
            print(f"{k_:10s} {v}  kare {round(v * KARE)}")
        print("SON", SON)
        sys.exit()
    satir = [(L[x], ve(x)) for x in L]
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
            bb = {"type": "line", "who": WHO[REPLIK[x][0]], "text": tk["text"], "emotion": "notr", "gapAfter": round((b - a) - D[x], 4), "ekle": ek}
            man[f"m1_{j + 1:02d}"] = {"file": tk["file"], "duration": D[x], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{SD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sahA = araba_sahne(man)
    json.dump(man, open(f"{SD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "Vardiya", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 19, "title": "Bölüm 19 · Vardiya", "endCard": False, "scenes": [sahA, sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX))
