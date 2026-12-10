"""7/24 Bölüm 17 "Kaydırma" PARÇA 2 (dosyalar 724-18-p2*). Görüntü: goruntu-yonetmeni. Kullanıcı metni ve kararları: docs/diziler/724/b17-senaryo.md "Parça 2".
SADECE KORKU (komedi yok). 2D, market "yan" dünyası (Inserts18 b8_market). P1'in son karesinden devam eder:
  Samara yerde yüzüstü (baş X 0.05, Z 1.62, gövde -X yönünde), Ece (0.42, 0.98) yüzü tezgâha (-Z) dönük gülmesini bastırıyor, floresanlar sönük, TV karlı.
Akış: çıtırtı -> Ece'nin gülmesi söner (göz önce) -> yerde parmaklar tırmalar -> ışık titrer, Samara çömelmiş -> kesik kesik, eklem eklem doğrulur
  -> saç aralığından TEK GÖZ -> yere tam basmayan adımlarla yürür (ıslak iz) -> Ece geri adım, sırtı tezgâha çarpar -> her kesmede Samara daha yakın
  -> DORUK: yüzüne eğilir, başını yatırır, saç yavaşça aralanır, tek göz kocaman açılır, ışık titrer -> kameraya atılır -> kararma (+ karanlıkta tek damla).
Kamera ekseni (180°): Samara (-0.15,1.6) -> Ece (0.45,0.9) çizgisinin hep aynı yanında (sol-ön). Ters açılar = Samara'nın bakış açısı (POV), Ece'nin omzu üstü.
Kullanım: python3 tools/b18_p2.py  -> public/episodes/724-18-p2.json
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
import sfx_bol  # noqa: E402

R3 = H.R3
A = H.anahtar
EP = "724-18-p2"


class KF(list):
    def a(self, t, *v):
        self.append([R3(t), *v])
        return self


# ================================================================== ZAMAN ÇİZELGESİ (~27 sn; her 2-3 sn'de bir korku vuruşu)
T = {}
T["CIT"] = 0.6            # arkasından ıslak bir çıtırtı: gülüş söner
T["S2"] = 1.8             # geniş: yerde Samara, parmaklar tırmalar
T["TIRMA"] = 2.05
T["FLK"] = 3.45           # ışık söner (4 kare): döndüğünde Samara çömelmiş
T["S3"] = 3.7             # alçak açı: kesik kesik, eklem çıtırtılı doğrulma
T["GOZ"] = T["S3"] + 3.25 # saç aralığında tek göz
T["S4"] = T["S3"] + 3.9   # Ece (Samara'nın bakışı): yutkunur, çene titrer
T["S5"] = T["S4"] + 1.9   # Ece omzu üstü: Samara yürümeye başlar, gölgesi ters yöne
T["S6"] = T["S5"] + 2.3   # Samara'nın bakışı ilerler: Ece geri adım, sırtı rafa/tezgâha çarpar
T["GERI1"] = T["S6"] + 0.3
T["GERI2"] = T["S6"] + 0.95
T["CARP"] = T["GERI2"] + 0.25
T["S7"] = T["S6"] + 2.4   # omuz üstü: Samara daha yakın (atlama)
T["SONUK"] = T["S7"] + 1.05   # TAM SESSİZLİK: ışık tamamen söner, ses tamamen kesilir
T["S8"] = T["SONUK"] + 0.7    # ışık döner: Ece (orta), gözleri dolu, nefesini tutar
T["S9"] = T["S8"] + 1.5   # omuz üstü: Samara dibinde, başını yatırır
T["S10"] = T["S9"] + 1.4  # AŞIRI YAKIN: saç ortadan yarılır, kapalıya yakın tek göz
T["S11"] = T["S10"] + 2.5 # ters: Ece'nin dehşeti (göz bebeği küçülür, nefes kesilir, çene titrer)
T["S12"] = T["S11"] + 1.1 # göz: kapak yavaşça sonuna kadar açılır, kırpmaz
T["FLK2"] = T["S12"] + 1.55
T["SESSIZ"] = T["S12"] + 1.75 # atılıştan önce kısa tam sessizlik
T["ATIL"] = T["S12"] + 2.55
T["KARA"] = R3(T["ATIL"] + 0.17)
SON = R3(T["KARA"] + 1.5)

# ================================================================== SAMARA (kuyuKizDugum: yat -> ayakta)
YAT = [0.05, 1.62, 184]
S0 = (-0.15, 1.58)                      # doğrulduğu yer
DUR = (0.27, 1.2)                       # Ece'nin dibinde durduğu yer
ATILW = (0.36, 1.03)                     # kameraya atılış (Ece'nin gözü)
dx, dz = DUR[0] - S0[0], DUR[1] - S0[1]
YAW = round(math.degrees(math.atan2(dz, dx)), 1)        # Ece'ye dönük (-42°)
q = {"yer": YAT, "dus": [[0, 1]], "nefes": [[0, 1]], "belEl": [[0, 1]], "goz": [[0, 0]],
     "kipir": [[0, 0.3], [T["TIRMA"], 0.3], [T["TIRMA"] + 0.2, 1], [T["FLK"], 1]],
     "ayakta": [[0, 0], [T["FLK"] + 0.07, 0], [T["FLK"] + 0.08, 1]],
     "yon": [[0, YAW]], "golge": [90, 0.9, 0.38], "izOmur": 9}
# doğrulma: kesik kesik (tutar, 3 kare içinde atlar); her atlamada eklem ters kırılır gibi (kir) ve baş savrulur (egik)
kalk = KF().a(0, 0)
kir = KF().a(0, 0)
egik = KF().a(0, -10)
ADIMLAR = [(0.0, 0.0, 0.0, -10), (0.5, 0.16, -0.9, -24), (1.1, 0.3, 0.8, 16), (1.65, 0.46, -0.6, -28), (1.78, 0.41, -0.7, -26),
           (2.2, 0.62, 0.9, 30), (2.7, 0.82, -0.4, 22), (3.1, 0.96, 0.25, 26), (3.4, 1.0, 0.0, 14)]
CITLER = []
for dt, kv, ki, eg in ADIMLAR:
    t = T["S3"] - 0.2 + dt
    if dt > 0:
        kalk.a(t - 0.001, kalk[-1][1]); kir.a(t - 0.001, kir[-1][1]); egik.a(t - 0.001, egik[-1][1])
        CITLER.append(R3(t))
    kalk.a(t + 0.1, kv); kir.a(t + 0.1, ki); egik.a(t + 0.12, eg)
kalk.a(T["FLK"], 0)
q["kalk"] = sorted(kalk)
q["kir"] = sorted(kir)
# baş: doğrulunca yavaşça dikleşir (boyun çıtırtısı); yürürken hafif yana; dibinde: eğilir ve başını yatırır
EG = sorted(egik) + [[R3(T["GOZ"] - 0.5), 14], [R3(T["GOZ"]), 10], [R3(T["S9"] + 0.3), 10], [R3(T["S9"] + 1.2), 22], [R3(T["S10"]), 24]]
q["egik"] = EG
q["goz"] = [[0, 0], [T["GOZ"] - 0.02, 0], [T["GOZ"] + 0.12, 0.85]]
q["gozS"] = [[0, 1], [T["S9"], 1], [T["S10"], 1.3]]
q["sacAc"] = [[0, 0], [T["S9"], 0], [T["S10"], 0.35]]
q["boyun"] = [[0, 0], [T["S9"] + 0.3, 0], [T["S9"] + 1.2, 1]]
q["cene"] = [[0, 0]]
q["parmakUcu"] = [[0, 0], [T["S5"], 0.9]]
# yürüyüş: adım evresi (her adım 0.5); yere tam basmaz, süzülür; kesmeler arasında olduğundan fazla yaklaşır (atlama hissi)
W = KF().a(0, *S0)
AD = KF().a(0, 0)
IZ = []


def yuru(t0, t1, p0, p1, adim):
    W.a(t0, *p0).a(t1, *p1)
    AD.a(t0, AD[-1][1]).a(t1, AD[-1][1] + 0.5 * adim)
    nx, nz = -(p1[1] - p0[1]), p1[0] - p0[0]
    L = math.hypot(nx, nz) or 1
    for i in range(adim):
        u = (i + 1) / adim
        ti = t0 + (t1 - t0) * (i + 0.6) / adim
        s = 0.055 if (len(IZ) % 2) else -0.055
        IZ.append([R3(ti), R3(p0[0] + (p1[0] - p0[0]) * u + nx / L * s), R3(p0[1] + (p1[1] - p0[1]) * u + nz / L * s), YAW])


def pnt(u):
    return (R3(S0[0] + dx * u), R3(S0[1] + dz * u))


yuru(T["S5"] + 0.6, T["S6"] + 0.2, pnt(0.0), pnt(0.3), 2)
W.a(T["S7"] - 0.01, *pnt(0.55))                         # S6 sırasında (kadraj dışı) yaklaştı
yuru(T["S7"], T["S8"], pnt(0.55), pnt(0.75), 1)
W.a(T["S9"] - 0.01, *pnt(0.9))
yuru(T["S9"], T["S9"] + 0.8, pnt(0.9), pnt(1.0), 1)
q["ayakW"] = [[R3(a), b, c] for a, b, c in W]
q["adim"] = [[R3(a), b] for a, b in AD]
q["iz"] = IZ
KUYU = q

# ================================================================== ECE (yan)
E0 = (0.42, 0.98)
e = {"id": "ece_sivil", "lookEk": {"sivilce": False, "gozAltiYok": True}, "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "sacDagin": [[0, 0.3]]}
TEL_Y = -555
e["yerW"] = [[0, *E0, 1.62, 0], [T["GERI1"], *E0, 1.62, 0], [T["GERI1"] + 0.35, 0.45, 0.89, 1.62, 0], [T["GERI2"], 0.45, 0.89, 1.62, 0], [T["CARP"], 0.48, 0.8, 1.62, 0], [SON, 0.48, 0.8, 1.62, 0]]
e["tutL"] = [[0, "telefonArka"]]
e["elPozR"] = [[0, "rahat"]]
# P1 sonu: eli ağzında, gülmesini bastırıyor
A(e, "elL", 0, -30, TEL_Y + 40); A(e, "elR", 0, 25, -680)
A(e, "duygu", 0, "gulen"); A(e, "gozKis", 0, 0.45, 0.45); A(e, "bak", 0, 0.0, 0.05, 0.0)
for i in range(5):
    A(e, "egil", 0.05 + i * 0.16, 2 + (1.2 if i % 2 else -0.2))
A(e, "nefes", 0, 3.4)
# çıtırtı: önce gözler (açılır, yana kayar), gülüş söner, el ağızdan yavaşça iner; nefes kesilir
c = T["CIT"]
A(e, "egil", c, 2); A(e, "gozKis", c + 0.08, 0.1, 0.1); A(e, "gozSok", 0, 0); A(e, "gozSok", c + 0.1, 0.45)
A(e, "duygu", c + 0.25, "zorGulumse"); A(e, "duygu", c + 0.7, "supheli")
H.don(e, c + 0.35, (0.0, 0.05, 0.0), (-0.55, 0.15, 0.0), sure=0.05)      # yalnız göz: arkasına doğru
A(e, "nefes", c + 0.1, 0.2)
A(e, "elR", c + 0.5, 25, -680); A(e, "elR", c + 1.3, 60, -600)
A(e, "duygu", c + 1.2, "korkmus")
H.don(e, c + 1.25, (-0.55, 0.15, 0.0), (-0.7, 0.2, -0.25), sure=0.4)     # baş hafifçe yana (dönmeye cesaret edemez)
# S2 geniş: sırtı dönük (yan açıda), kollar yanlarda
e["sirt"] = [[0, 0], [T["S2"] - 0.01, 0], [T["S2"], 1], [T["S4"] - 0.01, 1], [T["S4"], 0], [T["S5"] - 0.01, 0], [T["S5"], 1], [T["S6"] - 0.01, 1], [T["S6"], 0],
             [T["S7"] - 0.01, 0], [T["S7"], 1], [T["S8"] - 0.01, 1], [T["S8"], 0], [T["S9"] - 0.01, 0], [T["S9"], 1], [T["S10"] - 0.01, 1], [T["S10"], 0]]
A(e, "elL", T["S2"], -92, -445); A(e, "elR", T["S2"], 82, -440)
# S4: döndü (kesmede), Samara'ya bakıyor: solgun, telefonu iki eliyle göğsüne bastırır; önce gözler, sonra yutkunma, titreyen çene
BAK = (0.0, 0.12, 0.0)
A(e, "bak", T["S4"], *BAK)
A(e, "duygu", T["S4"], "korkmus"); A(e, "gozSok", T["S4"], 0.55); A(e, "gozKis", T["S4"], 0, 0)
A(e, "elL", T["S4"], -30, TEL_Y + 25); A(e, "elR", T["S4"], 20, TEL_Y + 5); A(e, "elPozR", T["S4"], "rahat")
A(e, "solgun", 0, 0); A(e, "solgun", T["S4"], 0.35); A(e, "solgun", T["S8"], 0.55)
A(e, "egil", T["S4"], -1); A(e, "tilt", T["S4"], 0)
A(e, "yutkun", 0, 0); A(e, "yutkun", T["S4"] + 1.2, 0); A(e, "yutkun", T["S4"] + 1.5, 1); A(e, "yutkun", T["S4"] + 1.6, 0)
A(e, "nefes", T["S4"], 2.8)
# titreyen çene: çok küçük, düzensiz açılıp kapanma
for i in range(int((SON - T["S4"]) / 0.09)):
    t = T["S4"] + 0.05 + i * 0.09
    A(e, "cene", t, 0.06 if i % 2 else 0.0)
# S6: geri adım (iki), sırtı tezgâha çarpar: kısa öne sarsılma, eller arkaya kenarı arar, göz omzunun üstünden arkaya (kaçış yok), sonra yine Samara
A(e, "egil", T["GERI1"], -1); A(e, "egil", T["GERI1"] + 0.2, -4); A(e, "egil", T["GERI1"] + 0.45, -2)
A(e, "egil", T["CARP"] - 0.02, -4); A(e, "egil", T["CARP"] + 0.06, 3); A(e, "egil", T["CARP"] + 0.3, 0)
A(e, "gozSok", T["CARP"], 0.85); A(e, "nefes", T["CARP"], 4.4); A(e, "nefes", T["CARP"] + 0.5, 3.0)
A(e, "elR", T["CARP"] + 0.05, 20, TEL_Y + 5); A(e, "elR", T["CARP"] + 0.3, 120, -430)
H.don(e, T["CARP"] + 0.4, BAK, (0.6, 0.25, 0.35), sure=0.25)                # göz, sonra baş: omzunun üstünden arkaya
H.don(e, T["CARP"] + 1.15, (0.6, 0.25, 0.35), BAK, sure=0.2)
# S8: nefesini tutar, gözleri dolar, dudakları titrer
A(e, "nefes", T["S8"], 0.1); A(e, "tears", 0, 0); A(e, "tears", T["S8"] + 0.3, 0.0); A(e, "tears", T["S8"] + 1.4, 0.32)
A(e, "duygu", T["S8"], "korkmus"); A(e, "gozSok", T["S8"], 0.85)
# S11 (doruktan hemen önce, ters açı): göz bebekleri küçülür (korkmuş -> dehşet), nefes kesilir, baş geri çekilir, çene titrer
A(e, "duygu", T["S11"] + 0.05, "korkmus"); A(e, "duygu", T["S11"] + 0.4, "dehset"); A(e, "gozSok", T["S11"] + 0.4, 1.0)
A(e, "nefes", T["S11"], 2.0); A(e, "nefes", T["S11"] + 0.3, 0.0); A(e, "solgun", T["S11"], 0.7)
A(e, "egil", T["S11"] + 0.3, -5); A(e, "egil", T["S11"] + 0.6, -8)
A(e, "egil", T["S8"], -3); A(e, "egil", T["S8"] + 1.5, -5)
H.bitir(e)
e["isik"] = {"anahtar": {"aci": 100, "renk": "#ffffff", "golge": "#3a3e58", "yumusak": 0.9, "genis": 1.15, "guc": [[0, 0.12]]},
             "dolgu": [[0, 0.35], [T["S2"], 0.14]],
             "kenar": {"aci": -100, "renk": "#bcd4ff", "guc": [[0, 0.7], [T["FLK2"], 0.7]]}, "hacim": 0.35, "ortam": "#dfe2ea"}
e["isikRenk"] = [[0, "#dfe6f4"]]

# ================================================================== KAMERA (yanKam: x,y,z, hx,hy,hz, f, roll)
YK = KF()
SHOTS = []


def kes(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    YK.a(t0, *a).a(t1 - 0.005, *b)


def ots(ece, sam, xe=820, xs=430, d=0.62, yk=1.58, f=1250, hs=1.4):
    """Omuz üstü (Ece'nin omzu sağda): Ece xe'de, Samara xs'de olacak kamerayı arar (180°: kamera hep Samara->Ece çizgisinin sol-ön yanında)."""
    ux, uz = ece[0] - sam[0], ece[1] - sam[1]
    L = math.hypot(ux, uz); ux, uz = ux / L, uz / L
    nx, nz = -uz, ux          # kameranın sol yanı (bakış -u)
    best = None
    for i in range(101):
        yan = -0.9 + i * 0.01
        cx, cz = ece[0] + ux * d + nx * yan, ece[1] + uz * d + nz * yan
        for j in range(161):
            th = math.atan2(-ux, -uz) + math.radians(-40 + j * 0.5)
            SN, CS = math.sin(th), math.cos(th)
            ph = math.atan2(hs - yk, 0.9)
            PS, PC = math.sin(ph), math.cos(ph)

            def sx(X, Z, Y=1.45):     # motorla aynı izdüşüm (eğim dahil), baş yüksekliğinde
                dx, dz = X - cx, Z - cz
                fw = dx * SN + dz * CS
                return 540 + f * (dx * CS - dz * SN) / max(0.05, fw * PC + (Y - yk) * PS)
            fe = (ece[0] - cx) * SN + (ece[1] - cz) * CS
            err = (sx(*ece) - xe) ** 2 + (sx(*sam) - xs) ** 2 + (0 if fe > 0.42 else 1e6)
            if best is None or err < best[0]:
                best = (err, cx, cz, th)
    _, cx, cz, th = best
    return (R3(cx), yk, R3(cz), R3(cx + math.sin(th) * 0.9), hs, R3(cz + math.cos(th) * 0.9), f, 0)


def it_(k, df=60, dz=0.0):
    return (k[0], k[1], R3(k[2] + dz), k[3], k[4], k[5], k[6] + df, 0)


def pov(goz, hedef, f, hy=1.47):
    return (goz[0], goz[1], goz[2], hedef[0], hy, hedef[1], f, 0)


EC = (0.48, 0.8)
# 1: P1'in son karesi (Ece yakın, önden) -> yavaş itme
kes(0, T["S2"], (0.41, 1.43, 0.12, 0.36, 1.4, 1.25, 1850, 0), (0.41, 1.43, 0.15, 0.37, 1.41, 1.25, 2000, 0), "1 Ece gülmesi söner")
# 2: soldan geniş (P1 son planıyla aynı eksen): yerde Samara, arkada Ece
kes(T["S2"], T["S3"], (-1.05, 1.75, 1.05, -0.15, 0.0, 1.5, 1160, 0), (-1.03, 1.73, 1.07, -0.15, 0.0, 1.5, 1210, 0), "2 yerde, parmaklar; ışık söner")
# 3: alçak açı, önden: doğrulma; kamera kalkışı izleyerek yukarı tilt
kes(T["S3"], T["S4"], (0.15, 0.38, 0.72, -0.15, 0.5, 1.58, 900, 0), (0.15, 0.4, 0.72, -0.15, 1.05, 1.58, 860, 0), "3 doğrulma, tek göz")
# 4: Samara'nın bakışı (Ece önden, orta yakın)
kes(T["S4"], T["S5"], pov((-0.12, 1.42, 1.56), (0.42, 0.98), 1650, 1.48), pov((-0.1, 1.42, 1.54), (0.42, 0.98), 1760, 1.48), "4 Ece yüz")
# 5/7/9: Ece'nin omzu üstü, her kesmede Samara daha yakın (kesmeler arasında atlar)
O5 = ots((0.42, 0.98), pnt(0.1), xe=870, xs=330, d=0.7, yk=1.62, f=1200, hs=1.38)
kes(T["S5"], T["S6"], O5, it_(O5, 50), "5 omuz üstü: yürür")
# 6: Samara'nın bakışı ilerler: Ece geri adım, sırtı tezgâha
kes(T["S6"], T["S7"], pov((0.02, 1.43, 1.42), (0.45, 0.9), 1750), pov((0.09, 1.43, 1.35), (0.47, 0.84), 1900), "6 Ece geri, tezgâh")
O7 = ots(EC, pnt(0.62), xe=880, xs=330, d=0.68, yk=1.62, f=1200, hs=1.4)
kes(T["S7"], T["S8"], O7, it_(O7, 60), "7 omuz üstü: daha yakın; ışık söner")
# 8: Samara'nın bakışı (orta): sırtı tezgâhta, gözleri dolu
kes(T["S8"], T["S9"], pov((0.165, 1.42, 1.295), EC, 1050, 1.3), pov((0.17, 1.42, 1.29), EC, 1120, 1.3), "8 Ece orta, gözler dolu")
O9 = ots(EC, pnt(0.95), xe=890, xs=360, d=0.65, yk=1.6, f=1250, hs=1.42)
kes(T["S9"], T["S10"], O9, it_(O9, 80), "9 omuz üstü: dibinde, başını yatırır")
# 10/12: AŞIRI YAKIN yüz (kuyuYakin katmanı; kamera Ece'nin gözünde). 11: ters, Ece'nin dehşeti (Samara'nın bakışı, yakın)
GZ = (0.47, 1.49, 0.84)
kes(T["S10"], T["S11"], pov(GZ, DUR, 760, 1.39), pov(GZ, DUR, 800, 1.39), "10 saç yarılır, tek göz")
kes(T["S11"], T["S12"], pov((0.28, 1.42, 1.18), EC, 680, 1.42), pov((0.285, 1.42, 1.175), EC, 740, 1.42), "11 Ece'nin dehşeti")
kes(T["S12"], SON, pov(GZ, DUR, 800, 1.39), pov(GZ, DUR, 840, 1.39), "12 göz açılır, atılış")

# ================================================================== IŞIK / ORTAM
FT = [[0, 0, 0, 0, 0, 0, 0]]
CIZIR = [[R3(T["FLK"] - 0.35), R3(T["FLK"] + 0.25)], [R3(T["CARP"] + 0.05), R3(T["CARP"] + 0.25)], [R3(T["SONUK"] - 0.3), R3(T["SONUK"])],
         [R3(T["S10"] + 0.9), R3(T["S10"] + 1.05)], [R3(T["FLK2"]), R3(T["FLK2"] + 0.35)], [R3(T["ATIL"] - 0.1), R3(T["ATIL"] + 0.2)]]
FLOR = [[0, 0.3], [T["FLK"] - 0.01, 0.3], [T["FLK"], 0.0], [T["FLK"] + 0.13, 0.0], [T["FLK"] + 0.14, 0.3],
        [T["SONUK"] - 0.01, 0.3], [T["SONUK"], 0.0], [T["S8"] - 0.01, 0.0], [T["S8"], 0.3]]
YAKIN = {"ara": [[T["S10"], T["S11"]], [T["S12"], T["KARA"]]], "isikTam": [[0, 0.3]],
         "ac": [[0, 0], [T["S10"] + 0.3, 0], [T["S10"] + 1.3, 0.45], [T["S10"] + 2.4, 0.8], [T["S12"], 0.82], [T["S12"] + 1.5, 1.0]],
         "kapak": [[0, 0.1], [T["S10"] + 1.5, 0.1], [T["S10"] + 2.4, 0.3], [T["S12"], 0.3], [T["S12"] + 0.3, 0.32], [T["S12"] + 1.5, 1.0]],
         "atil": [[0, 0], [T["ATIL"], 0], [T["ATIL"] + 0.16, 1]],
         "yak": [[0, 1], [T["S10"], 0.94], [T["S11"], 1.0], [T["S12"], 1.0], [T["ATIL"], 1.22]],
         "egik": [[0, 8], [T["S10"] + 2.4, 11], [T["S12"], 11], [T["S12"] + 1.6, 15]],
         "bak": [[0, 0.25, -0.2], [T["S10"] + 1.6, 0.25, -0.2], [T["S10"] + 1.9, 0, 0]]}
DAM = [R3(0.4 + 1.25 * i) for i in range(int((SON - 1) / 1.25))]
SU724 = {"kaynak": [0.36, 2.19, 1.72], "yer": [0.36, 1.66], "damlalar": DAM, "golcuk": [[0, 0.78]], "iz": [[0, 1.0]],
         "yansit": [[0, 1]], "ekran": [0.04, 0.68, 2.215, 2.575, 1.8], "sicra": -9}
ORTAK = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK], "kar": {"yan": {"ece": e}},
         "flor": FLOR, "florTek": FT, "saat": [[0, "03:00"]], "tvMod": [[0, 5]], "tvYak": [[0, 0.9]], "tvKar": [[0, 0.75]],
         "kuyuKiz": KUYU, "kuyuYakin": YAKIN, "su724": SU724, "cizir": CIZIR, "karart": [[0, 0], [T["FLK"] - 0.01, 0], [T["FLK"], 0.9], [T["FLK"] + 0.13, 0.9], [T["FLK"] + 0.14, 0],
                                                    [T["SONUK"] - 0.01, 0], [T["SONUK"], 0.97], [T["S8"] - 0.01, 0.97], [T["S8"], 0], [T["KARA"] - 0.01, 0], [T["KARA"], 1]],
         "sars": [[0, 0], [T["ATIL"] + 0.05, 0], [T["ATIL"] + 0.07, 0.25], [T["KARA"], 0]], "titre": {"yan": 1.0}}

# ================================================================== SES: yalnız damla + nefes; gerçek kayıt türevleri (yeni kredi yok)
E = lambda t, ad, v=0.5, **k: {"name": ad if "/" in ad else f"b17/{ad}", "at": R3(t), "volume": v, **k}
SFX = []
# damla: sahne boyunca düzenli (gerçek damla türevi); tam sessizlik anlarında (SONUK, SESSIZ) susar
SUS = [(T["SONUK"], T["S8"]), (T["SESSIZ"], T["KARA"] + 0.6)]
for i, t in enumerate(DAM):
    if not any(a0 - 0.45 <= t + 0.42 < b0 for a0, b0 in SUS):
        SFX.append(E(t + 0.42, f"gdamla{i % 4}", 0.3))
SFX.append(E(T["CIT"], "efekt/b10p2_eklem_cit_1", 0.45)); SFX.append(E(T["CIT"] + 0.12, "efekt/b13_islak3", 0.12, sure=0.3))
SFX.append(E(T["CIT"] + 0.15, "efekt/el_nefes_tutma", 0.32))
SFX.append(E(T["TIRMA"] + 0.1, "efekt/b10p2_parmak_citlama", 0.3))
SFX.append(E(T["FLK"] - 0.35, "efekt/el_floresan", 0.22, sure=0.6, zarf=[[0, 0], [0.1, 1], [0.6, 0]]))
for i, t in enumerate(CITLER):
    SFX.append(E(t, f"efekt/b10p2_eklem_cit_{1 + i % 3}", 0.42 + 0.04 * (i % 2)))
SFX.append(E(CITLER[-1] + 0.3, "efekt/b10p2_boyun_cit", 0.32))
SFX.append(E(T["S3"] - 0.15, "efekt/b10p2_diz", 0.25))
# Ece'nin nefesi: titrek (S4'ten sonra hep altta), yutkunma, çarpma, tam sessizlikte susar
SFX.append(E(T["S4"], "efekt/b8y4_ece_nefes", 0.3, sure=R3(T["SONUK"] - T["S4"]), zarf=[[0, 0], [0.4, 1], [R3(T["SONUK"] - T["S4"] - 0.15), 1], [R3(T["SONUK"] - T["S4"]), 0]]))
SFX.append(E(T["S4"] + 1.0, "efekt/el_yutkunma", 0.45))
SFX.append(E(T["CARP"], "efekt/b12s_kut", 0.38)); SFX.append(E(T["CARP"] + 0.03, "efekt/b8y3_nefes_korku", 0.22, sure=0.8, zarf=[[0, 1], [0.8, 0]]))
SFX.append(E(T["SONUK"], "efekt/b13_floresan_tik", 0.3))
SFX.append(E(T["S8"] - 0.02, "efekt/b13_floresan_tik", 0.26)); SFX.append(E(T["S8"] + 0.05, "efekt/el_nefes_tutma", 0.34))
SFX.append(E(T["S8"] + 0.8, "efekt/b12p3s_titrek_nefes", 0.26))
SFX.append(E(T["S10"] + 0.35, "efekt/b13_islak3", 0.16, sure=1.4, zarf=[[0, 0], [0.4, 1], [1.4, 0]]))   # ıslak saç aralanır
SFX.append(E(T["S11"] + 0.25, "efekt/el_nefes_tutma", 0.36))
SFX.append(E(T["S12"] + 0.4, "efekt/b12p3s_titrek_nefes", 0.14, sure=1.2, zarf=[[0, 1], [1.0, 1], [1.2, 0]]))
# ıslak çıplak adımlar (kayıttan tek tek): her adım bir iz
for i, (t, *_r) in enumerate(IZ):
    SFX.append(E(t - 0.05, "efekt/el_islak_adim", 0.3 + 0.05 * i, kirp=R3(0.4 + 1.2 * (i % 4)), sure=0.55, zarf=[[0, 1], [0.45, 1], [0.55, 0]]))
SFX.append(E(T["FLK2"], "efekt/b13_floresan_tik", 0.28)); SFX.append(E(T["FLK2"] + 0.2, "efekt/b13_floresan_tik", 0.2))
# alçak uğultu: S5'ten doruğa yükselir, tam sessizlikte (SONUK) kesilir, S8'de geri gelir, atılıştan önce SESSIZ'de tamamen susar
DR = R3(T["SESSIZ"] - T["S5"])
SFX.append(E(T["S5"], "efekt/korku_drone", 0.08, sure=DR, zarf=[[0, 0], [1.5, 0.6], [R3(T["SONUK"] - T["S5"]), 0.8], [R3(T["SONUK"] - T["S5"] + 0.03), 0],
                                                                  [R3(T["S8"] - T["S5"]), 0], [R3(T["S8"] - T["S5"] + 0.3), 0.9], [R3(DR - 0.1), 1.4], [DR, 0]]))
SFX.append(E(T["ATIL"] - 0.03, "efekt/el_korku_vurus", 0.8, kirp=0.55, sure=1.4, zarf=[[0, 1], [1.0, 0.6], [1.4, 0]]))
SFX.append(E(T["ATIL"], "efekt/whoosh", 0.4, kirp=0.3, sure=0.3))
SFX.append(E(T["KARA"] + 0.95, "gdamla1", 0.35))
SFX = sorted(SFX, key=lambda s: s["at"])
# ortam: çıtırtıdan sonra düşer (yalnız damla + nefes); SONUK'ta tamamen söner, sonra çok kısık; doruğa doğru sıfır
AMB = [[0, 0.35], [T["CIT"], 0.35], [T["CIT"] + 0.4, 0.08], [T["SONUK"], 0.08], [T["SONUK"] + 0.02, 0.0], [T["S8"], 0.0], [T["S8"] + 0.1, 0.06],
       [T["S10"], 0.06], [T["S10"] + 0.5, 0.0], [SON, 0.0]]


# ================================================================== VURUŞLAR
def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    SHOTS.sort()
    sinir = sorted(set([0.0, SON] + [s[0] for s in SHOTS if s[0] < SON]))
    ar = list(zip(sinir[:-1], sinir[1:]))
    BOL = sfx_bol.bol(SFX, ar, K)
    beats = []
    for j, (a, b) in enumerate(ar):
        bb = {"type": "insert", "dur": R3(b - a), **ins(a)}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    sah = {"id": "k2", "set": "market_kapi", "time": "gece", "title": "Kaydırma 2", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": [[R3(x), y] for x, y in AMB]}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 17, "title": "Bölüm 17 · Kaydırma (2)", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "efekt", len(SFX), "Samara yaw", YAW)
