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
    "LK": ("lider", "Zehn Lira fehlen.", "(On lira eksik.)"),  # Mert'in ağzından liderin sesi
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
T["C1"] = R3(T["C0"] + 1.3)          # geniş: Ece (dinlenmiş) + arkasında Meriç girer
T["C2"] = R3(T["C1"] + 2.6)          # Ece orta: "Vardiyayı devralıyorum!"
at("E10", T["C2"] + 0.35)
T["C3"] = R3(ve("E10") + 0.2)        # Mert yakın: ağzı açılır, liderin sesi: "Zehn Lira fehlen."
at("LK", T["C3"] + 0.6)
T["C4"] = R3(ve("LK") + 0.2)         # Ece: donar, iki göz kırpma
T["C5"] = R3(T["C4"] + 1.4)          # iki çekim: Ece başını yavaşça Meriç'e çevirir
T["C6"] = R3(T["C5"] + 1.3)          # Meriç: suçlu; cebinden çikolatayı çıkarıp uzatır
T["C7"] = R3(T["C6"] + 2.2)          # iki çekim: Ece alır, ifadesiz ısırır, çiğner
T["ISIR"] = R3(T["C7"] + 1.05)
T["C8"] = R3(T["C7"] + 3.0)          # Mert yakın: avuç kapanır, tek baş selamı (hesap kapandı)
T["SIYAH2"] = R3(T["C8"] + 1.9)
SON = R3(T["SIYAH2"] + 0.6)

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
KMT = kad((1.15, 1.55, -0.25), [(bMT, 560, 720)], f=1850)                                  # Mert yakın (müşteri tarafı)
KT = kad((-0.9, 1.52, 0.95), [(bT, 560, 720)], f=1500)                                     # teyze yakın (tezgâh arkasından)
K4T = kad((-0.95, 1.66, 1.25), [(bMT, -60, 640), (bT, 640, 720)])                           # omuz üstü: Mert önde, teyze karşıda
KMM = kad((1.3, 1.5, -0.6), [(bMT, 540, 760)], f=1000)                                    # Mert orta (gövde tezgâh üstünde)
KMMW = kad((1.3, 1.5, -0.6), [(bMT, 560, 700)], f=800)                                    # Mert orta-geniş: iki kol + önde teyze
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
cek(T["C0"], T["C1"], KSAAT, it_(KSAAT, 60), "C0 insert: LED saat 19:00")
cek(T["C1"], T["C2"], KW1, it_(KW1, 40), "C1 geniş: Ece ve Meriç girer")
cek(T["C2"], T["C3"], KEC, it_(KEC, 60), "C2 Ece: Vardiyayı devralıyorum!")
cek(T["C3"], T["C4"], KMT, it_(KMT, 160), "C3 Mert: ağzından liderin sesi, Zehn Lira fehlen.")
cek(T["C4"], T["C5"], KEC, it_(KEC, 90), "C4 Ece: donar")
cek(T["C5"], T["C6"], KEMP, it_(KEMP, 40), "C5 iki çekim: Ece yavaşça Meriç'e döner")
cek(T["C6"], T["C7"], KMP, it_(KMP, 80), "C6 Meriç: cebinden çikolata, uzatır")
cek(T["C7"], T["C8"], KEMP, it_(KEMP, 70), "C7 iki çekim: Ece alır, ifadesiz ısırır")
cek(T["C8"], SON, KMT, it_(KMT, 50), "C8 Mert: avuç kapanır, baş selamı -> siyah")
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
mt["kirpmaz"] = [[0, R3(T["A8"])], [T["C3"], SON]]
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
A(mt, "duygu", L["LK"], "notr"); A(mt, "gozSok", L["LK"], 0.1)            # ses gelince yüz boşalır
A(mt, "egil", L["LK"], 0); A(mt, "egil", ws("LK", 0), -3)
H.jest(mt, "elR", ws("LK", 1), H.GEVSEK_R, (150, -560), sure=0.35, hazirlik=0.0, asma=0.03)   # avuç açık, uzatır
A(mt, "elPozR", ws("LK", 1) + 0.1, "acik")
A(mt, "elPozR", T["C8"] + 0.35, "yumruk")                                    # C8: avuç kapanır
A(mt, "egil", T["C8"] + 0.6, 0); A(mt, "egil", T["C8"] + 0.8, 8); A(mt, "egil", T["C8"] + 1.05, 0)   # tek baş selamı
A(mt, "duygu", T["C8"] + 0.9, "mutlu")
H.jest(mt, "elR", T["C8"] + 1.2, (150, -560), H.GEVSEK_R, sure=0.4, hazirlik=0.0, asma=0.0)
A(mt, "bak", T["C8"], *BKT(KMT, bEC))
mt["konus"] = [konus("MT3"), konus("MT4"), konus("LK")]
mt["isik"] = ISIK
# tezgâh arkası kameralarında (yakın plan) Mert kameranın dibinde: gizle
mt["gizle"] = [[T["A3"], R3(T["A4"] - 0.001)], [T["A5"], R3(T["A6"] - 0.001)], [T["C2"], R3(T["C3"] - 0.001)], [T["C4"], R3(T["C8"] - 0.001)]]
H.bitir(mt)

# ================================================================== TEYZE [D]
ty = H.karakter("teyze80", dogal=0.4, duyguGecis=0.3)
ty["_boy"] = BOY_T
BKY = lambda kam, P, hedef: H.yan_bakis(kam, P, hedef, BOY_T)
T0P = (3.4, -1.8)
A(ty, "yerW", 0, *T0P, BOY_T, 0)
ty["gizle"] = [[0, R3(T["A1"] + 0.1)], [T["A2"], R3(T["A3"] - 0.001)], [T["A6"], R3(T["A7"] - 0.001)], [R3(T["A8"]), SON]]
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
e["gizle"] = [[0, R3(T["C1"] - 0.001)], [T["C3"], R3(T["C4"] - 0.001)], [T["C8"], SON]]
BKE = lambda kam, P, hedef: H.yan_bakis(kam, P, hedef, BOY_E)
t_e = YOL(e, T["C1"] + 0.1, [E0P, (1.35, -1.4), EC], BOY_E, hiz=1.3)
A(e, "duygu", 0, "mutlu"); A(e, "bak", 0, *BKE(KW1, E0P, bMT))
A(e, "yerW", SON, *EC, BOY_E, 0)
c2 = T["C2"]
A(e, "bak", c2, *BKE(KEC, EC, bMT)); A(e, "duygu", c2, "mutlu"); A(e, "tilt", c2, 3)
H.jest(e, "elL", L["E10"] - 0.1, H.GEVSEK_L, (-150, -640), sure=0.2, hazirlik=0.03, asma=0.05)    # eller birleşir: "hadi bakalım"
H.jest(e, "elR", L["E10"] - 0.08, H.GEVSEK_R, (150, -640), sure=0.2, hazirlik=0.03, asma=0.05)
A(e, "elL", ws("E10", 1), -40, -640); A(e, "elR", ws("E10", 1), 40, -640)            # el çırpma
A(e, "elL", ws("E10", 1) + 0.25, -60, -640); A(e, "elR", ws("E10", 1) + 0.25, 60, -640)
H.jest(e, "elL", ve("E10") + 0.1, (-60, -640), H.GEVSEK_L, sure=0.35, hazirlik=0.0, asma=0.0)
H.jest(e, "elR", ve("E10") + 0.12, (60, -640), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.0)
A(e, "egil", L["E10"], 0); A(e, "egil", ws("E10", 1), -4); A(e, "egil", ve("E10") + 0.2, 0)
# C4: donar; gülümseme yavaşça söner, iki göz kırpma
c4 = T["C4"]
A(e, "bak", c4, *BKE(KEC, EC, bMT)); A(e, "duygu", c4, "mutlu"); A(e, "duygu", c4 + 0.35, "notr"); A(e, "tilt", c4, 0)
for t_ in (c4 + 0.55, c4 + 0.95):
    A(e, "goz", t_, 0); A(e, "goz", t_ + 0.08, 1); A(e, "goz", t_ + 0.16, 1); A(e, "goz", t_ + 0.24, 0)
e["kirpmaz"] = [[c4 + 1.25, SON]]
# C5: baş yavaşça Meriç'e (göz önce)
c5 = T["C5"]
A(e, "bak", c5, *BKE(KEMP, EC, bMT))
H.don(e, c5 + 0.15, BKE(KEMP, EC, bMT), BKE(KEMP, EC, bMP), sure=0.95)
A(e, "duygu", c5 + 0.6, "supheli"); A(e, "gozKis", c5 + 0.6, 0); A(e, "gozKis", c5 + 1.0, 0.3)
# C7: çikolatayı alır, ifadesiz ısırır, Meriç'e bakarak çiğner
c7 = T["C7"]
AL = (130, -580)
A(e, "bak", c7, *BKE(KEMP, EC, bMP)); A(e, "duygu", c7, "notr"); A(e, "gozKis", c7, 0.3)
H.jest(e, "elR", c7 + 0.1, H.GEVSEK_R, AL, sure=0.3, hazirlik=0.0, asma=0.0)
e["tutR"] = [[0, None], [R3(c7 + 0.42), "cikolata"]]
H.jest(e, "elR", c7 + 0.5, AL, (30, -700), sure=0.4, hazirlik=0.0, asma=0.0)          # ağzına
e["agzi"] = [[R3(T["ISIR"] - 0.15), R3(T["ISIR"] + 0.05)]]
for k_ in range(4):
    e["agzi"].append([R3(T["ISIR"] + 0.35 + 0.32 * k_), R3(T["ISIR"] + 0.47 + 0.32 * k_)])
H.jest(e, "elR", T["ISIR"] + 0.25, (30, -700), (80, -560), sure=0.35, hazirlik=0.0, asma=0.0)
A(e, "egil", T["ISIR"] - 0.1, 0); A(e, "egil", T["ISIR"], 3); A(e, "egil", T["ISIR"] + 0.2, 0)
e["konus"] = [konus("E10")]
e["isik"] = ISIK
H.bitir(e)

# ================================================================== MERİÇ (P4) [D]
m = H.karakter("kot724b", dogal=0.5, duyguGecis=0.25)
m["_boy"] = BOY_M
BKM = lambda kam, P, hedef: H.yan_bakis(kam, P, hedef, BOY_M)
A(m, "yerW", 0, *M0P, BOY_M, 0)
m["gizle"] = [[0, R3(T["C1"] - 0.001)], [T["C8"], SON]]
YOL(m, T["C1"] + 0.45, [M0P, (1.9, -1.4), MP], BOY_M, hiz=1.15)
A(m, "bak", 0, *BKM(KW1, M0P, bEC)); A(m, "duygu", 0, "mutlu")
A(m, "elL", 0, -60, -470); A(m, "elPozL", 0, "rahat")                             # sol el cepte (çikolata orada)
A(m, "bak", T["C3"], *BKM(KEMP, MP, bMT))
A(m, "duygu", T["C4"] + 0.2, "mahcup")
c5 = T["C5"]
A(m, "bak", c5, *BKM(KEMP, MP, bMT)); A(m, "bak", c5 + 0.9, *BKM(KEMP, MP, bEC))      # Ece döndüğünde göz göze
A(m, "duygu", c5 + 1.0, "mahcup")
c6 = T["C6"]
A(m, "bak", c6, *BKM(KMP, MP, (MP[0], 1.0, MP[1] + 0.4))); A(m, "duygu", c6, "mahcup"); A(m, "tilt", c6, -4)    # gözü yerde
m["yutkun"] = [[0, 0], [c6 + 0.3, 0], [c6 + 0.45, 1], [c6 + 0.65, 0]]
H.jest(m, "elR", c6 + 0.6, H.GEVSEK_R, (110, -470), sure=0.3, hazirlik=0.0, asma=0.0)    # cebe
m["tutR"] = [[0, None], [R3(c6 + 0.95), "cikolata"]]
H.jest(m, "elR", c6 + 1.1, (110, -470), (-120, -600), sure=0.5, hazirlik=0.0, asma=0.03)  # yavaşça uzatır
A(m, "elPozR", c6 + 1.2, "rahat")
H.don(m, c6 + 1.4, BKM(KMP, MP, (MP[0], 1.0, MP[1] + 0.4)), BKM(KMP, MP, bEC), sure=0.3)
A(m, "tilt", c6 + 1.4, -2)
m["tutR"].append([R3(T["C7"] + 0.42), None])
A(m, "elR", T["C7"] + 0.4, -120, -600)
H.jest(m, "elR", T["C7"] + 0.55, (-120, -600), H.GEVSEK_R, sure=0.4, hazirlik=0.0, asma=0.0)
A(m, "bak", T["C7"], *BKM(KEMP, MP, bEC))
A(m, "duygu", T["ISIR"] + 0.2, "utangac"); A(m, "gozSok", T["ISIR"], 0.4)
m["isik"] = ISIK
H.bitir(m)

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
    Es(L["LK"] + 0.2, "muzik/b10p2_sub_kabaran", 0.22, sure=1.6),
    Es(T["C6"] + 0.9, "efekt/kumas_burus", 0.22), Es(T["C7"] + 0.4, "efekt/b13_kagit_titrek", 0.15),
    Es(T["ISIR"], "efekt/b10_isirma", 0.45),
    Es(T["C8"] + 1.1, "muzik/b8_komik_buton", 0.35),
]
for tb in T["BIP"]:
    SFX.append(Es(tb, "efekt/barkod_bip", 0.34))
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 0], [0.3, 0.6], [T["SIYAH"], 0.6], [T["SIYAH"] + 0.1, 0], [T["C0"], 0], [T["C0"] + 0.5, 0.8], [T["SIYAH2"], 0.8], [T["SIYAH2"] + 0.1, 0], [SON, 0]]

ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"mert": mt, "teyze": ty, "ece": e, "meric": m}}, "raflar": B.RAFLAR,
         "gun": [[0, 1], [R3(T["C0"] - 0.01), 1], [T["C0"], 0]], "flor": [[0, 1.0]], "saat": [[0, "12:00"], [T["C0"], "19:00"]],
         "tvMod": [[0, 0]], "titre": {"yan": 0.25}, "kapi": KAPI, "depo": [[0, 0]], "urunW": URUNW, "barkodIsik": BIPW, "kasaEkran": EKRAN,
         "karart": KARART, "ucan": UCAN}
WHO = {"ece": B.ECE_ID, "meric": "kot724b", "lider": "mert724", "mert": "mert724", "teyze": "teyze80"}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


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
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "Vardiya", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 19, "title": "Bölüm 19 · Vardiya", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX))
