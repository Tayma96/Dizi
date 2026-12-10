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
import random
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


# ================================================================== ZAMAN ÇİZELGESİ (~27,4 sn; her 2-3 sn'de bir korku vuruşu)
T = {}
T["CIT"] = 0.6            # arkasından ıslak bir çıtırtı: gülüş söner
T["S2"] = 1.9             # geniş: yerde Samara, parmaklar tırmalar
T["TIRMA"] = 2.15
T["FLK"] = 3.5            # ışık söner (4 kare): döndüğünde Samara çömelmiş
T["S3"] = 3.75            # alçak açı: kesik kesik, eklem çıtırtılı doğrulma (ara pozlarla)
T["GOZ"] = T["S3"] + 3.3  # saç aralığında tek göz
T["S4"] = T["S3"] + 3.9   # Ece (Samara'nın bakışı): korku, yutkunur, çene titrer
T["S5"] = T["S4"] + 2.0   # Ece omzu üstü: Samara yürümeye başlar (büyük)
T["S6"] = T["S5"] + 2.4   # Samara'nın bakışı ilerler: Ece iki adım geri, sırtı tezgâha çarpar
T["GERI1"] = T["S6"] + 0.35
T["GERI2"] = T["S6"] + 0.95
T["CARP"] = T["GERI2"] + 0.42
T["S7"] = T["S6"] + 2.6   # omuz üstü: Samara daha yakın (atlama)
T["SONUK"] = T["S7"] + 1.1    # TAM SESSİZLİK: ışık tamamen söner, ses tamamen kesilir
T["S8"] = T["SONUK"] + 0.7    # ışık döner: Ece (orta yakın), gözleri dolar, nefesini tutar
T["S9"] = T["S8"] + 1.6   # omuz üstü: Samara dibinde, başını yatırır
T["S10"] = T["S9"] + 1.45 # AŞIRI YAKIN: saç ortadan yarılır, kapalıya yakın tek göz
T["S11"] = T["S10"] + 2.5 # ters: Ece'nin dehşeti
T["S12"] = T["S11"] + 1.15 # göz: kapak yavaşça sonuna kadar açılır, kırpmaz
T["FLK2"] = T["S12"] + 1.55
T["SESSIZ"] = T["S12"] + 1.75 # atılıştan önce kısa tam sessizlik
T["ATIL"] = T["S12"] + 2.55
T["KARA"] = R3(T["ATIL"] + 0.17)
SON = R3(T["KARA"] + 1.5)

# ================================================================== SAMARA (kuyuKizDugum: yat -> ayakta)
YAT = [0.05, 1.62, 184]
S0 = (-0.15, 1.58)                      # doğrulduğu yer
DUR = (0.27, 1.2)                       # Ece'nin dibinde durduğu yer
dx, dz = DUR[0] - S0[0], DUR[1] - S0[1]
YAW = round(math.degrees(math.atan2(dz, dx)), 1)        # Ece'ye dönük (-42°)
q = {"yer": YAT, "dus": [[0, 1]], "nefes": [[0, 1]], "belEl": [[0, 1]], "goz": [[0, 0]],
     "kipir": [[0, 0.3], [T["TIRMA"], 0.3], [T["TIRMA"] + 0.2, 1], [T["FLK"], 1]],
     "ayakta": [[0, 0], [T["FLK"] + 0.07, 0], [T["FLK"] + 0.08, 1]],
     "yon": [[0, YAW]], "golge": [90, 0.9, 0.38], "izOmur": 9}
# DOĞRULMA (v2): kesik kesik ama ARA POZLU. Her sarsıntı: hazırlık (0,06 sn ters), 0,16-0,2 sn yumuşak geçiş, hedefi aşar (+0,05), 0,1 sn'de yerleşir;
# tutuşlarda donmaz: gövde çok yavaş süzülür (+0,015), titrer (kir ±0,08). Eklem ters kırılır (kir), baş savrulur (egik).
kalk = KF().a(0, 0)
kir = KF().a(0, 0)
egik = KF().a(0, -10)
ADIMLAR = [(0.0, 0.0, 0.0, -10), (0.45, 0.16, -0.9, -24), (1.05, 0.3, 0.8, 16), (1.6, 0.45, -0.6, -28),
           (2.15, 0.62, 0.9, 30), (2.65, 0.8, -0.4, 22), (3.05, 0.94, 0.25, 26), (3.4, 1.0, 0.0, 14)]
CITLER = []
t_bas = T["S3"] - 0.2
for j, (dt, kv, ki, eg) in enumerate(ADIMLAR):
    t = t_bas + dt
    if j == 0:
        continue
    pk, pi, pe = kalk[-1][1], kir[-1][1], egik[-1][1]
    # tutuş: yavaş süzülme + titreme (donmaz)
    th = t - 0.07
    kalk.a(th - 0.18, pk + 0.008).a(th, pk + 0.015)
    kir.a(th - 0.18, pi + 0.07).a(th - 0.09, pi - 0.06).a(th, pi + 0.04)
    egik.a(th, pe + 2)
    # hazırlık (ters yöne küçük çöküş) -> geçiş + aşma -> yerleşme
    kalk.a(t, pk - 0.02)
    kir.a(t, pi - 0.15 * (ki - pi))
    over = 0.05 if kv < 1 else 0.02
    kalk.a(t + 0.17, min(1.03, kv + over)).a(t + 0.28, kv)
    kir.a(t + 0.17, ki * 1.15).a(t + 0.28, ki)
    egik.a(t + 0.15, eg + (6 if eg > pe else -6)).a(t + 0.3, eg)
    CITLER.append(R3(t + 0.05))
kalk.a(T["FLK"], 0)
q["kalk"] = sorted(kalk)
q["kir"] = sorted(kir)
# baş: doğrulunca yavaşça dikleşir; yürürken hafif yana; dibinde: eğilir ve başını yatırır
EG = sorted(egik) + [[R3(T["GOZ"] - 0.4), 14], [R3(T["GOZ"]), 10], [R3(T["S5"]), 12], [R3(T["S9"] + 0.3), 12], [R3(T["S9"] + 1.2), 24], [R3(T["S10"]), 24]]
q["egik"] = EG
q["goz"] = [[0, 0], [T["GOZ"] - 0.02, 0], [T["GOZ"] + 0.2, 0.85]]
q["gozS"] = [[0, 1], [T["S9"], 1], [T["S10"], 1.3]]
q["sacAc"] = [[0, 0], [T["S9"], 0], [T["S10"], 0.35]]
# baş öne (yürürken boyun uzar, yüze doğru); dibinde tamamen öne
q["boyun"] = [[0, 0], [T["S5"], 0], [T["S5"] + 0.6, 0.35], [T["S9"] + 0.3, 0.4], [T["S9"] + 1.2, 1]]
q["cene"] = [[0, 0]]
q["parmakUcu"] = [[0, 0], [T["S5"], 0.6]]
# YÜRÜYÜŞ: her adım 0,5 sn (sol/sağ), arada 0,12 sn duraksama; konum YALNIZ adımda ilerler (ayak kaymaz); kesmeler arasında olduğundan
# fazla yaklaşır (atlama hissi)
W = KF().a(0, *S0)
AD = KF().a(0, 0)
IZ = []


def pnt(u):
    return (R3(S0[0] + dx * u), R3(S0[1] + dz * u))


def adimla(t0, u0, u1, n, sure=0.5, dur=0.12):
    t = t0
    W.a(t - 0.001, *pnt(u0))
    AD.a(t - 0.001, AD[-1][1])
    for i in range(n):
        ua, ub = u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n
        W.a(t, *pnt(ua)).a(t + sure, *pnt(ub))
        AD.a(t, AD[-1][1]).a(t + sure, AD[-1][1] + 0.5)
        px, pz = pnt(ub)
        nx, nz = -dz, dx
        L = math.hypot(nx, nz) or 1
        s = 0.055 if (len(IZ) % 2) else -0.055
        IZ.append([R3(t + sure * 0.85), R3(px + nx / L * s), R3(pz + nz / L * s), YAW])
        t += sure + dur
    return t


adimla(T["S5"] + 0.45, 0.0, 0.28, 3)                     # S5: üç ağır adım (görünür)
adimla(T["S6"] + 0.2, 0.28, 0.5, 2)                      # S6 (kadraj dışı: kamera onun gözü)
W.a(T["S7"] - 0.01, *pnt(0.6))                           # kesmede atlama
adimla(T["S7"] + 0.05, 0.6, 0.72, 1, sure=0.55)
W.a(T["S9"] - 0.01, *pnt(0.9))
adimla(T["S9"] + 0.05, 0.9, 1.0, 1, sure=0.6)
q["ayakW"] = [[R3(a), b, c] for a, b, c in sorted(W)]
q["adim"] = [[R3(a), b] for a, b in sorted(AD)]
q["iz"] = IZ
KUYU = q

# ================================================================== ECE (B16 ile birebir: ece_crop_etek; GERÇEK korku, hiçbir karede donmaz)
E0 = (0.42, 0.98)
EC = (0.48, 0.8)
TEL_Y = -555
e = H.karakter("ece_crop_etek", mk=H.MK_ECE, lookEk={"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}, duyguGecis=0.35, yasGercek=True,
               dogal=0.35, kolSabit=True)
e["tutL"] = [[0, "telefonArka"]]
e["elPozR"] = [[0, "rahat"]]
e["elL"] = [[0, -30, TEL_Y + 40]]
e["elR"] = [[0, 25, -680]]
# konum: iki küçük geri adım (her biri bir yürüyüş yarım döngüsü ~0,42 sn), sonra sırtı tezgâhta
e["yerW"] = [[0, *E0, 1.62, 0], [T["GERI1"], *E0, 1.62, 0], [T["GERI1"] + 0.42, 0.45, 0.89, 1.62, 0], [T["GERI2"], 0.45, 0.89, 1.62, 0],
             [T["GERI2"] + 0.42, *EC, 1.62, 0], [SON, *EC, 1.62, 0]]
e["yuru"] = [[T["GERI1"], R3(T["GERI1"] + 0.42)], [T["GERI2"], R3(T["GERI2"] + 0.42)]]
# P1 sonu: eli ağzında, gülmesini bastırıyor (kıkırdama: omuzlar)
A(e, "duygu", 0, "gulen"); A(e, "gozKis", 0, 0.45, 0.45); A(e, "bak", 0, 0.0, 0.05, 0.0)
for i in range(5):
    A(e, "egil", 0.05 + i * 0.15, 2 + (1.2 if i % 2 else -0.2))
A(e, "nefes", 0, 3.4)
c = T["CIT"]
# çıtırtı -> 2 kare gecikme (algı) -> ÖNCE gözler açılır ve arkaya kayar -> kıkırdama söner -> yüz korkuya döner -> el ağızdan yavaşça iner
A(e, "egil", c + 0.06, 2.6); A(e, "egil", c + 0.3, 1.5)
A(e, "gozKis", c + 0.07, 0.45, 0.45); A(e, "gozKis", c + 0.2, 0.0, 0.0)
A(e, "gozSok", 0, 0); A(e, "gozSok", c + 0.08, 0.0); A(e, "gozSok", c + 0.22, 0.25); A(e, "gozSok", c + 0.8, 0.12)
H.don(e, c + 0.2, (0.0, 0.05, 0.0), (-0.6, 0.12, 0.0), sure=0.05)          # yalnız göz: arkasına
A(e, "duygu", c + 0.08, "mutlu"); A(e, "duygu", c + 0.5, "notr"); A(e, "duygu", c + 0.85, "korkuGercek")
A(e, "nefes", c + 0.1, 3.4); A(e, "nefes", c + 0.3, 0.6)
A(e, "nefesKesik", 0, 0); A(e, "nefesKesik", c + 0.5, 0); A(e, "nefesKesik", c + 0.9, 1)
A(e, "omuzKalk", 0, 0); A(e, "omuzKalk", c + 0.35, 0); A(e, "omuzKalk", c + 0.75, 0.55)
A(e, "titre", 0, 0); A(e, "titre", c + 0.6, 0); A(e, "titre", c + 1.1, 0.35)
H.jest(e, "elR", c + 0.55, [25, -680], [40, -640], sure=0.3, hazirlik=0.05, asma=0.05)      # parmaklar dudaktan ayrılır
H.jest(e, "elR", c + 1.0, [40, -640], [22, TEL_Y + 10], sure=0.42, hazirlik=0.04, asma=0.06)  # telefonu tutan elin üstüne iner
H.don(e, c + 1.05, (-0.6, 0.12, 0.0), (-0.72, 0.15, -0.22), sure=0.35)    # baş hafifçe yana (dönmeye cesaret edemez)
# S2 (geniş, sırtı dönük) / S4 (önden) / omuz üstü planlarda sırt
SIRT = [(T["S2"], T["S4"]), (T["S5"], T["S6"]), (T["S7"], T["S8"]), (T["S9"], T["S10"])]
e["sirt"] = [[0, 0]] + sum([[[R3(a - 0.01), 0], [R3(a), 1], [R3(b - 0.01), 1], [R3(b), 0]] for a, b in SIRT], [])
A(e, "elL", T["S2"], -30, TEL_Y + 30); A(e, "elR", T["S2"], 22, TEL_Y + 10)
# S4: döndü (kesmede), Samara'ya bakıyor: telefon iki eliyle göğsünde; ÖNCE göz (açılır), sonra yutkunma, dudak titrer
BAK = (0.0, 0.12, 0.0)
A(e, "bak", T["S4"], *BAK)
A(e, "duygu", T["S4"], "korkuGercek")
A(e, "gozSok", T["S4"], 0.12); A(e, "gozSok", T["S4"] + 0.35, 0.3); A(e, "gozSok", T["S4"] + 1.6, 0.22)
A(e, "solgun", 0, 0); A(e, "solgun", T["S4"], 0.3); A(e, "solgun", T["S8"], 0.45)
A(e, "egil", T["S4"], 0); A(e, "egil", T["S4"] + 0.4, -1.5)
A(e, "tilt", 0, 0); A(e, "tilt", T["S4"], 1); A(e, "tilt", T["S4"] + 1.2, -1)
A(e, "titre", T["S4"], 0.45)
A(e, "omuzKalk", T["S4"], 0.6)
A(e, "yutkun", 0, 0); A(e, "yutkun", T["S4"] + 0.95, 0); A(e, "yutkun", T["S4"] + 1.25, 1); A(e, "yutkun", T["S4"] + 1.35, 0)
A(e, "dudakTitre", 0, 0); A(e, "dudakTitre", T["S4"] + 0.2, 0.5)
# korkuda seyrek, yavaş göz kırpma (otomatik kırpmaya ek)
for tb in (T["S4"] + 1.55, T["S8"] + 0.9):
    A(e, "goz", tb - 0.01, 0); A(e, "goz", tb + 0.08, 1); A(e, "goz", tb + 0.2, 1); A(e, "goz", tb + 0.34, 0)
# S6: geri adımlar (ağırlık geriye: gövde geri yatar, adımda omuz iner), sırtı tezgâha ÇARPAR: gövde öne sarsılır, gasp (ağız açılır),
# sağ el arkaya tezgâhın kenarına tutunur, göz omzunun üstünden kaçış arar (göz -> baş), yok, yine Samara'ya
for g0 in (T["GERI1"], T["GERI2"]):
    A(e, "egil", g0 - 0.02, -1.5); A(e, "egil", g0 + 0.12, -4.5); A(e, "egil", g0 + 0.38, -2.5)
A(e, "egil", T["CARP"] - 0.01, -3.5); A(e, "egil", T["CARP"] + 0.07, 3.5); A(e, "egil", T["CARP"] + 0.22, -1); A(e, "egil", T["CARP"] + 0.4, 0.5); A(e, "egil", T["CARP"] + 0.6, -0.5)
A(e, "omuzKalk", T["CARP"] - 0.01, 0.6); A(e, "omuzKalk", T["CARP"] + 0.06, 1.0); A(e, "omuzKalk", T["CARP"] + 0.6, 0.75)
A(e, "gozSok", T["CARP"], 0.22); A(e, "gozSok", T["CARP"] + 0.05, 0.6); A(e, "gozSok", T["CARP"] + 0.7, 0.3)
A(e, "duygu", T["CARP"] + 0.02, "dehsetGercek"); A(e, "duygu", T["CARP"] + 0.75, "korkuGercek")
A(e, "nefes", T["CARP"], 4.4); A(e, "nefes", T["CARP"] + 0.5, 1.5)
A(e, "elR", T["CARP"] + 0.04, 22, TEL_Y + 10)
H.jest(e, "elR", T["CARP"] + 0.08, [22, TEL_Y + 10], [150, -432], sure=0.26, hazirlik=0.03, asma=0.05)   # arkaya, tezgâhın kenarına
A(e, "elPozR", T["CARP"] + 0.3, "tut")
A(e, "elL", T["CARP"] - 0.01, -30, TEL_Y + 30); A(e, "elL", T["CARP"] + 0.07, -30, TEL_Y + 18); A(e, "elL", T["CARP"] + 0.3, -32, TEL_Y + 28)
H.don(e, T["CARP"] + 0.5, BAK, (0.75, 0.3, 0.32), sure=0.22)                # omzunun üstünden arkaya
H.don(e, T["CARP"] + 1.15, (0.75, 0.3, 0.32), BAK, sure=0.2)
# S8: ışık döner: nefesini tutar (göğüs durur, omuzlar kalkık), gözleri dolar, dudak titrer
A(e, "nefes", T["S8"] - 0.1, 2.6); A(e, "nefes", T["S8"] + 0.2, 0.15)
A(e, "nefesKesik", T["S8"] - 0.1, 1); A(e, "nefesKesik", T["S8"] + 0.15, 0); A(e, "nefesKesik", T["S8"] + 1.2, 0); A(e, "nefesKesik", T["S8"] + 1.5, 1)
A(e, "tears", 0, 0); A(e, "tears", T["S8"], 0.15); A(e, "tears", T["S8"] + 1.3, 0.55); A(e, "tears", T["S11"], 0.62); A(e, "tears", T["S11"] + 0.6, 0.95)
A(e, "dudakTitre", T["S8"], 0.8); A(e, "titre", T["S8"], 0.6)
A(e, "egil", T["S8"], -1); A(e, "egil", T["S8"] + 1.5, -2.5)
A(e, "bak", T["S8"] + 0.5, 0.0, 0.18, 0.0); A(e, "bak", T["S8"] + 0.75, 0.0, 0.08, 0.0)   # göz bir an aşağı (eli), geri
# S11 (doruktan hemen önce, ters açı): korku -> DEHŞET (yumuşak geçiş): kaşlar en yukarı, göz akı, bebek iğne ucu; ağız yarı açık gergin;
# nefes kesilir; baş yavaşça geri çekilir; omuzlar kulaklara
A(e, "duygu", T["S11"] + 0.12, "dehsetGercek"); A(e, "gozSok", T["S11"], 0.3); A(e, "gozSok", T["S11"] + 0.5, 0.5)
A(e, "nefes", T["S11"], 2.0); A(e, "nefes", T["S11"] + 0.25, 0.0); A(e, "nefesKesik", T["S11"], 0.6); A(e, "nefesKesik", T["S11"] + 0.3, 0)
A(e, "solgun", T["S11"], 0.6)
A(e, "egil", T["S11"] + 0.15, -2.0); A(e, "egil", T["S11"] + 0.9, -3.5)
H.don(e, R3(T["S11"] + 0.02), BAK, (-0.3, 0.06, -0.2), sure=0.12)          # doğrudan ona (kameraya) bakar
A(e, "omuzKalk", T["S11"], 0.75); A(e, "omuzKalk", T["S11"] + 0.6, 1.0)
A(e, "titre", T["S11"], 0.8); A(e, "dudakTitre", T["S11"], 1.0)
e["kirpmaz"] = [[R3(T["S11"] - 0.05), R3(T["S12"])]]
H.bitir(e)
e["isik"] = {"anahtar": {"aci": 100, "renk": "#ffffff", "golge": "#3a3e58", "yumusak": 0.9, "genis": 1.15, "guc": [[0, 0.16], [T["S8"], 0.22]]},
             "dolgu": [[0, 0.35], [T["S2"], 0.18]],
             "kenar": {"aci": -100, "renk": "#bcd4ff", "guc": [[0, 0.7], [T["FLK2"], 0.7]]}, "hacim": 0.35, "ortam": "#dfe2ea"}
e["isikRenk"] = [[0, "#dfe6f4"]]

# ================================================================== KAMERA (yanKam: x,y,z, hx,hy,hz, f, roll)
YK = KF()
SHOTS = []


def kes(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    YK.a(t0, *a).a(t1 - 0.005, *b)


def ots(ece, sam, **kw):
    """Omuz üstü kamera: genel çözücü hareket.yan_ots (motorun izdüşümüyle)."""
    return H.yan_ots(ece, sam, **kw)


def it_(k, df=60, dz=0.0):
    return (k[0], k[1], R3(k[2] + dz), k[3], k[4], k[5], k[6] + df, 0)


def pov(goz, hedef, f, hy=1.47):
    return (goz[0], goz[1], goz[2], hedef[0], hy, hedef[1], f, 0)


# 1: P1'in son karesi (Ece yakın, önden) -> yavaş itme
kes(0, T["S2"], (0.41, 1.43, 0.12, 0.36, 1.4, 1.25, 1850, 0), (0.41, 1.43, 0.15, 0.37, 1.41, 1.25, 2000, 0), "1 Ece gülmesi söner")
# 2: soldan geniş (P1 son planıyla aynı eksen): yerde Samara, arkada Ece
kes(T["S2"], T["S3"], (-1.05, 1.75, 1.05, -0.15, 0.0, 1.5, 1160, 0), (-1.03, 1.73, 1.07, -0.15, 0.0, 1.5, 1210, 0), "2 yerde, parmaklar; ışık söner")
# 3: alçak açı, önden: doğrulma; kamera kalkışı izleyerek yukarı tilt
kes(T["S3"], T["GOZ"] - 0.35, (0.15, 0.38, 0.72, -0.15, 0.5, 1.58, 900, 0), (0.15, 0.42, 0.76, -0.15, 1.2, 1.58, 820, 0), "3 doğrulma")
# 3b: yakın (Ece'nin göz hizasından): ıslak saç perdesi, aralıktan TEK GÖZ belirir; kamera çok yavaş iter
kes(T["GOZ"] - 0.35, T["S4"], (0.3, 1.42, 1.02, -0.15, 1.33, 1.58, 2000, 0), (0.29, 1.42, 1.03, -0.15, 1.33, 1.58, 2250, 0), "3b tek göz")
# 4: Samara'nın bakışı (Ece önden, orta yakın)
kes(T["S4"], T["S5"], pov((-0.12, 1.42, 1.56), (0.42, 0.98), 1650, 1.48), pov((-0.1, 1.42, 1.54), (0.42, 0.98), 1760, 1.48), "4 Ece yüz")
# 5/7/9: Ece'nin omzu üstü (tezgâh üstünden), her kesmede Samara daha yakın ve BÜYÜK (kadrajın en az üçte biri): uzun lens, Ece'nin saçı/omzu ön planda sağda
O5 = ots(E0, pnt(0.16), xe=1250, xs=330, d=0.36, yk=1.5, f=1500, hs=1.34)
T["S5b"] = R3(T["S5"] + 1.3)
kes(T["S5"], T["S5b"], O5, it_(O5, 60), "5 omuz üstü: yürür")
# 5b: yer hizası (önündeki yoldan): çıplak, ıslak, parmak ucundaki ayaklar adım adım kameraya gelir, arkada ıslak izler parlar
FA, FB = pnt(0.78), pnt(0.2)
kes(T["S5b"], T["S6"], (FA[0], 0.2, FA[1], FB[0], 0.27, FB[1], 760, 0), (FA[0] + 0.01, 0.19, FA[1] - 0.01, FB[0], 0.27, FB[1], 820, 0), "5b ayaklar, ıslak izler")
# 6: Samara'nın bakışı ilerler (kamera onun gözünde, adımlarıyla ileri): Ece geri adım, sırtı tezgâha; eller kenarda görünür
P6a, P6b = pnt(0.28), pnt(0.5)
kes(T["S6"], T["S7"], pov((P6a[0], 1.38, P6a[1]), E0, 1450, 1.4), pov((P6b[0], 1.38, P6b[1]), EC, 1560, 1.41), "6 Ece geri, tezgâh")
O7 = ots(EC, pnt(0.68), xe=1280, xs=330, d=0.32, yk=1.46, f=1700, hs=1.32)
kes(T["S7"], T["S8"], O7, it_(O7, 80), "7 omuz üstü: daha yakın; ışık söner")
# 8: Samara'nın bakışı (orta yakın, göz hizası): sırtı tezgâhta, gözleri dolu; tezgâhın kırmızı kenarı kadraj dışında
P8 = pnt(0.8)
kes(T["S8"], T["S9"], pov((P8[0], 1.4, P8[1]), EC, 1500, 1.43), pov((P8[0] + 0.005, 1.4, P8[1] - 0.005), EC, 1600, 1.43), "8 Ece orta yakın, gözler dolu")
# 9: Ece'nin gözünden (dibinde: omuz üstünden Samara Ece'nin saçının arkasında kalıyordu): yüzüne eğilir, başını yatırır; kamera titrek, yavaşça geri kaçar
GZ = (0.47, 1.49, 0.84)
kes(T["S9"], T["S10"], pov(GZ, pnt(0.95), 1050, 1.3), pov((0.475, 1.485, 0.835), DUR, 1000, 1.32), "9 Ece'nin gözünden: dibinde, başını yatırır")
# 10/12: AŞIRI YAKIN yüz (kuyuYakin katmanı; kamera Ece'nin gözünde). 11: ters, Ece'nin dehşeti (Samara'nın bakışı, yakın)
kes(T["S10"], T["S11"], pov(GZ, DUR, 760, 1.39), pov(GZ, DUR, 800, 1.39), "10 saç yarılır, tek göz")
kes(T["S11"], T["S12"], pov((0.245, 1.43, 1.33), (0.41, 0.8), 760, 1.43), pov((0.25, 1.43, 1.325), (0.41, 0.8), 880, 1.44), "11 Ece'nin dehşeti")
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
# damlalar DÜZENSİZ (kullanıcı: "sürekli tekrar eden seslerden kaçın"): 1,7-4,2 sn arası rastgele aralık (tohumlu), metronom yok
_rd = random.Random(1718)
DAM, _t = [], 0.6
while _t < SON - 1:
    DAM.append(R3(_t)); _t += _rd.uniform(1.7, 4.2)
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
DV = []
for _ in DAM:
    DV.append(_rd.choice([v for v in range(4) if not DV or v != DV[-1]]))
for i, t in enumerate(DAM):
    if not any(a0 - 0.45 <= t + 0.42 < b0 for a0, b0 in SUS):
        SFX.append(E(t + 0.42, f"gdamla{DV[i]}", R3(_rd.uniform(0.22, 0.32)), perde=R3(_rd.uniform(0.9, 1.1))))
SFX.append(E(T["CIT"], "efekt/b10p2_eklem_cit_1", 0.45)); SFX.append(E(T["CIT"] + 0.12, "efekt/b13_islak3", 0.12, sure=0.3))
SFX.append(E(T["CIT"] + 0.15, "efekt/el_nefes_tutma", 0.32))
SFX.append(E(T["TIRMA"] + 0.1, "efekt/b10p2_parmak_citlama", 0.3))
SFX.append(E(T["FLK"] - 0.35, "efekt/el_floresan", 0.22, sure=0.6, zarf=[[0, 0], [0.1, 1], [0.6, 0]]))
for i, t in enumerate(CITLER):
    SFX.append(E(t, f"efekt/b10p2_eklem_cit_{1 + i % 3}", R3(_rd.uniform(0.38, 0.47)), perde=R3(_rd.uniform(0.86, 1.12))))
SFX.append(E(CITLER[-1] + 0.3, "efekt/b10p2_boyun_cit", 0.32))
SFX.append(E(T["S3"] - 0.15, "efekt/b10p2_diz", 0.25))
# Ece'nin nefesi: titrek (S4'ten sonra hep altta), yutkunma, çarpma, tam sessizlikte susar
# nefes yatağı döngü DEĞİL: farklı kayıtlar/dilimler + duruşlar (ayak insertinde nefes tutulur)
SFX.append(E(T["S4"], "efekt/b8y4_ece_nefes", 0.3, sure=3.6, zarf=[[0, 0], [0.4, 1], [3.2, 1], [3.6, 0]]))
SFX.append(E(T["S6"] + 0.1, "efekt/b8y3_nefes_korku", 0.2, kirp=2.2, sure=1.1, zarf=[[0, 0], [0.2, 1], [0.9, 1], [1.1, 0]]))
SFX.append(E(T["CARP"] + 0.95, "efekt/b8y4_ece_nefes", 0.24, kirp=2.0, sure=R3(T["SONUK"] - T["CARP"] - 0.95), perde=1.05,
             zarf=[[0, 0], [0.25, 1], [R3(T["SONUK"] - T["CARP"] - 1.1), 1], [R3(T["SONUK"] - T["CARP"] - 0.95), 0]]))
SFX.append(E(T["S4"] + 1.0, "efekt/el_yutkunma", 0.45))
SFX.append(E(T["CARP"], "efekt/b12s_kut", 0.38)); SFX.append(E(T["CARP"] + 0.03, "efekt/b8y3_nefes_korku", 0.22, sure=0.8, zarf=[[0, 1], [0.8, 0]]))
SFX.append(E(T["SONUK"], "efekt/b13_floresan_tik", 0.3, sure=0.16, zarf=[[0, 1], [0.1, 1], [0.16, 0]]))
SFX.append(E(T["S8"] - 0.02, "efekt/b13_floresan_tik", 0.26, perde=0.92)); SFX.append(E(T["S8"] + 0.05, "efekt/el_nefes_tutma", 0.34, kirp=0.3, perde=0.95))
SFX.append(E(T["S8"] + 0.8, "efekt/b12p3s_titrek_nefes", 0.26))
SFX.append(E(T["S10"] + 0.35, "efekt/b13_islak3", 0.16, sure=1.4, zarf=[[0, 0], [0.4, 1], [1.4, 0]]))   # ıslak saç aralanır
SFX.append(E(T["S11"] + 0.25, "efekt/el_nefes_tutma", 0.36, kirp=0.1, perde=1.07))
SFX.append(E(T["S12"] + 0.4, "efekt/b12p3s_titrek_nefes", 0.14, perde=0.93, sure=1.2, zarf=[[0, 1], [1.0, 1], [1.2, 0]]))
# ıslak çıplak adımlar (kayıttan tek tek): her adım bir iz
for i, (t, *_r) in enumerate(IZ):
    SFX.append(E(t - 0.05, "efekt/el_islak_adim", 0.3 + 0.05 * i, kirp=R3(0.4 + 1.2 * (i % 4)), sure=0.55, zarf=[[0, 1], [0.45, 1], [0.55, 0]], perde=R3(_rd.uniform(0.9, 1.08))))
SFX.append(E(T["FLK2"], "efekt/b13_floresan_tik", 0.28, perde=1.08, sure=0.16, zarf=[[0, 1], [0.1, 1], [0.16, 0]])); SFX.append(E(T["FLK2"] + 0.12, "efekt/b13_floresan_tik", 0.2, perde=0.96, sure=0.06, zarf=[[0, 1], [0.03, 1], [0.06, 0]]))
# alçak uğultu: S5'ten doruğa yükselir, tam sessizlikte (SONUK) kesilir, S8'de geri gelir, atılıştan önce SESSIZ'de tamamen susar
# (10 sn'lik kayıt 15 sn'ye yayılınca doruktan önce bitiyor, 2,5 sn boşluk kalıyordu: iki ayrı dilim, ikincisi farklı perdede)
D1 = R3(T["SONUK"] - T["S5"] + 0.03)
SFX.append(E(T["S5"], "efekt/korku_drone", 0.08, sure=D1, zarf=[[0, 0], [1.5, 0.6], [R3(D1 - 0.03), 0.8], [D1, 0]]))
D2 = R3(T["SESSIZ"] - T["S8"])
SFX.append(E(T["S8"], "efekt/korku_drone", 0.08, kirp=R3(10.0 - D2 - 0.05), sure=D2, perde=0.94, zarf=[[0, 0], [0.3, 0.9], [R3(D2 - 0.1), 1.4], [D2, 0]]))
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
