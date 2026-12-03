"""7/24 Bölüm 13 (dosyalar 724-14-*), Parça 5 "Kapatıyorum" (onaylı akış: bolumler.md "Bölüm 13, Parça 5"; B13 doğaçlama izni).
Görüntü yönetmeni doğaçlaması; replikler yalnız 4 (A_01..A_04), yeni replik YOK. Tamamı market YAN DÜNYASINDA (+2 yakın plan).
Kat planı (metre, X doğu, Z kuzey; b14_p4.py ile aynı): tezgâh X -2.2..1.35, Z 0..0.65 | DEPO arka duvarda X 1.05..1.9 (Z 1.9) |
  GİRİŞ doğu duvarı X 5.4, Z -2.7..-1.1; KEPENK camın iç tarafında (X 5.33), DÜĞME kapının güneyinde (Z -2.95),
  kapının kuzeyinde gazoz kasaları + çerçeveli SÖZLEŞME + AÇIK/KAPALI tabelası (engine/b13p5.tsx).
  Bütün kameralar batı/güneybatı tarafta: girişte Ece kapının önünde; tezgâhta Ece (arkada, kuzey) ekranda SOLDA, müşteri SAĞDA (180°).
Akış: düğme "Kapatıyorum!" -> kepenk iner, yarıda durur, "ding", geri çıkar -> iki kez daha basar, aynı -> demire asılır, kepenk onu
kaldırır (topuklar havada, bacaklar çırpınır) -> bırakır, düşer, sendeler, eteğini düzeltir, etrafa bakar -> depo gıcırdar, cüce çıkar,
kasalara tırmanır, sözleşmeye tıklar (MADDE 7 yakın plan) -> tabelayı AÇIK'a çevirir, Ece'ye bakar, iner, gider -> SAAT ATLAR (LED saat):
23:47 soluk adam (sakız + altın, "Üstü kalsın.") -> 01:12 uyurgezer (deste deste) -> kasa ekranı -> 02:36 mavi cüce (40 cips + külçe,
poşeti sürükler) -> kasa ekranı -> Ece: korku -> açgözlü gülümseme "Tamam... kapatmıyoruz." -> 03:05 anne termosla girer, kasayı görür:
"Marketi satmıyoruz!" Kesme.
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

EP = "724-14-p5"
VF = 2 / 30
MS = json.load(open(f"{K}/public/voice/724-14-p5-ses/manifest.json"))
SEC = {"E1": "A_01", "S1": "A_02", "E2": "A_03", "A1": "A_04"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"E1": "ece_sivil", "E2": "ece_sivil", "S1": "soluk724", "A1": "anne724"}
LABEL = {"E1": "ECE", "E2": "ECE", "S1": "SOLUK ADAM", "A1": "ANNE"}
R3, fr = H.R3, H.fr
BAS = {"E1": 0.55, "S1": 30.6, "E2": 43.3, "A1": 47.9}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ss(r):
    return R3(L[r] + VF)


def ve(r):
    return R3(ss(r) + D[r])


def konus(who):
    return [{"t": ss(r), "cues": TAKE[r]["mouth"]} for r in L if WHO[r] == who]


BOY_E, BOY_A, BOY_S, BOY_U = 1.62, 1.6, 1.74, 1.76
W_SW = (4.93, -2.6)          # düğmenin önü
W_KP = (5.0, -1.9)           # kepenk demirinin altı (kapı ortası)
W_DUS = (4.78, -1.96)        # düşüp sendelediği yer
W_EK = (0.5, 1.15)           # tezgâh arkası (kasa)
W_MK = (0.75, -0.5)          # tezgâhın önü (müşteri)
DUGME = (5.392, 1.27, -2.95)
TEZ = (0.78, 0.95, 0.12)     # müşterinin bıraktığı yer (tezgâh üstü, ön kenar)

# ------------------------------------------------------------------ zaman çizelgesi
BAS1, BAS2, BAS3 = 1.45, 6.15, 6.42
DING1, DING2 = 3.95, 8.35
TUT = 8.95                   # demiri yakalar
DUS = 12.25                  # bırakır
GICIR = 15.5
T_SOLUK, T_UYUR, T_CUCE2, T_ANNE = 26.2, 33.9, 38.3, 46.0
SON = 49.9

KEP = [[0, 2.3, 0], [1.62, 2.3, 0.3], [3.55, 1.12, 0.35], [3.6, 1.12, 1.0], [3.85, 1.12, 0.1], [4.1, 1.12, 0.3], [5.75, 2.3, 0.35], [5.85, 2.3, 0.7],
       [6.1, 2.3, 0], [6.55, 2.3, 0.3], [7.95, 0.98, 0.35], [8.0, 0.98, 1.0], [8.3, 0.98, 0.1], [8.5, 0.98, 0.3], [TUT, 1.15, 0.6],
       [9.25, 1.02, 1.0], [9.65, 1.0, 1.0], [10.75, 2.28, 0.6], [10.85, 2.28, 1.0], [11.3, 2.28, 0.2], [DUS, 2.28, 0.2], [DUS + 0.08, 2.3, 0.9], [12.9, 2.3, 0]]


def kep_y(t):
    for a, b in zip(KEP[:-1], KEP[1:]):
        if a[0] <= t <= b[0]:
            return a[1] + (b[1] - a[1]) * (t - a[0]) / max(1e-6, b[0] - a[0])
    return KEP[-1][1]


# ================= KAMERALAR =================
K_KAP = (2.85, 1.55, -3.7, 5.05, 1.2, -1.7, 860, 0, 960)                          # geniş: düğme, kapı, kepenk, kasalar
K_KAP2 = (3.15, 1.5, -3.55, 5.1, 1.25, -1.95, 900, 0, 960)
c_sw_y = H.yan_cek(*W_SW, BOY_E, "yakin", yon=(-1, -0.35), d=2.6, yuz_x=470)
c_sw_o = H.yan_cek(*W_SW, BOY_E, "orta", yon=(-1, -0.45), d=2.8, yuz_x=470, yuz_y=640)
K_ASIL = (3.0, 0.75, -2.75, 5.1, 1.35, -1.9, 980, 0, 1040)                        # alçak, boy: asılma
K_AYAK = (3.85, 0.12, -2.3, 5.05, 0.5, -1.92, 1000, 0, 900)                      # topuklar havada
K_ASIL2 = (2.8, 1.2, -3.0, 5.0, 1.0, -1.92, 900, 0, 980)
c_dus_o = H.yan_cek(*W_DUS, BOY_E, "orta", yon=(-1, -0.25), d=2.8, yuz_x=560, yuz_y=640)
K_GEN2 = (0.9, 1.65, -4.45, 3.3, 1.0, 0.3, 760, 0, 960)                           # geniş: depo solda-arkada, giriş sağda
K_KASA = (3.75, 1.05, -1.95, 5.25, 1.05, -0.62, 1250, 0, 1000)                    # kasalar + çerçeve + tabela
K_KASA2 = (3.55, 1.25, -2.4, 5.15, 0.95, -0.85, 1000, 0, 980)                     # tabela + Ece sağda
c_ok_y = H.yan_cek(*W_DUS, BOY_E, "yakin", yon=(-1, -0.15), d=2.6, yuz_x=600)
K_TEZ = (-2.1, 1.6, -1.7, 2.6, 1.15, -0.45, 820, 0, 960)                          # geniş: tezgâh solda, giriş derinde sağda
c_ek_g = H.yan_cek(*W_EK, BOY_E, "genis_orta", yon=(-1, -0.95), d=3.0, yuz_x=470, yuz_y=650)
c_ek_y = H.yan_cek(*W_EK, BOY_E, "yakin", yon=(-1, -0.95), d=2.6, yuz_x=470)
c_mus = H.yan_cek(*W_MK, BOY_S, "orta", yon=(-1, -0.25), d=2.8, yuz_x=600, yuz_y=640)
K_IKI = (-1.75, 1.5, -1.2, 0.65, 1.2, 0.35, 1000, 0, 900)                          # tezgâh üstünden ikili
c_anne = H.yan_cek(3.1, -1.05, BOY_A, "orta", yon=(-1, -0.25), d=2.8, yuz_x=600, yuz_y=640)


def uz(k, df, **deg):
    k = list(k)
    k[6] = round(k[6] + df, 1)
    for i, ad in enumerate(("x", "y", "z", "hx", "hy", "hz")):
        if ad in deg:
            k[i] = round(k[i] + deg[ad], 3)
    return tuple(k)


CEKIM = [
    (0.0, K_KAP, uz(K_KAP, 60)),                 # geniş: düğme "Kapatıyorum!", kepenk iner
    (2.85, c_sw_y, uz(c_sw_y, 120)),             # Ece yakın: kurum -> durur -> ding
    (4.5, K_KAP2, uz(K_KAP2, 70)),               # kepenk çıkar; iki kez basar; yine iner
    (6.95, c_sw_o, uz(c_sw_o, 160)),             # Ece orta: umut -> durur -> ding -> atılır (hareket üstünde kesme)
    (8.45, K_ASIL, uz(K_ASIL, 80, y=0.15)),      # alçak boy: yakalar, çeker, kepenk onu kaldırır
    (11.15, K_AYAK, uz(K_AYAK, 90)),             # topuklar havada çırpınır
    (12.0, K_ASIL2, uz(K_ASIL2, 60)),            # aşağı bakar, bırakır, düşer, sendeler
    (13.4, c_dus_o, uz(c_dus_o, 120)),           # eteğini düzeltir, etrafa bakar
    (GICIR, K_GEN2, uz(K_GEN2, 60)),             # depo gıcırdar; cüce çıkar, kasalara yürür
    (19.0, K_KASA, uz(K_KASA, 120)),             # cüce kasalara tırmanır, çerçeveye tıklar
    (20.05, "p5soz", None),                      # MADDE 7 (okunur)
    (22.35, c_ok_y, uz(c_ok_y, 140)),            # Ece yakın: okur, yutkunur
    (23.6, K_KASA2, uz(K_KASA2, 40)),            # cüce camdaki tabelaya uzanır
    (24.0, "p5tabela", None),                    # DIŞARIDAN: tabela sokağa "AÇIK" döner (kullanıcı: AÇIK dışarıyı göstermeli)
    (25.0, K_KASA2, uz(K_KASA2, 80)),            # içeriden arka yüz "KAPALI"; cüce Ece'ye bakar, iner, gider
    (T_SOLUK, K_TEZ, uz(K_TEZ, 70)),             # 23:47 soluk adam girer
    (28.0, c_ek_g, uz(c_ek_g, 90)),              # Ece izler
    (29.4, c_mus, uz(c_mus, 110)),               # sakız + altın, "Üstü kalsın."
    (32.3, c_ek_y, uz(c_ek_y, 100)),             # Ece altını ışığa tutar
    (T_UYUR, K_TEZ, uz(K_TEZ, 60)),              # 01:12 uyurgezer
    (35.5, K_IKI, uz(K_IKI, 80)),                # deste deste
    (37.0, "p5kasa", None),                      # kasa ekranı büyür
    (T_CUCE2, K_IKI, uz(K_IKI, 120)),            # 02:36 mavi cüce tezgâhta: külçe
    (39.6, K_TEZ, uz(K_TEZ, 60)),                # poşeti sürükler
    (41.4, "p5kasa", None),                      # kasa ekranı: milyonlar
    (42.4, c_ek_y, uz(c_ek_y, 260)),             # korku -> açgözlülük (yavaş itme)
    (T_ANNE, K_TEZ, uz(K_TEZ, 70)),              # 03:05 anne termosla girer
    (47.6, c_anne, uz(c_anne, 140)),             # "Marketi satmıyoruz!"
]
SINIR = [c[0] for c in CEKIM] + [SON]
YK, KURGU = [], []
for (t0, k0, k1), t1 in zip(CEKIM, SINIR[1:]):
    tur = k0 if isinstance(k0, str) else "yan"
    KURGU.append([t0, tur])
    if tur == "yan":
        H.yan_kes(YK, t0, k0)
        if k1:
            H.yan_it(YK, t1 - 0.004, k1)


def kam(t):
    """t anında etkin yan kamerası (bakış/el hedefleri için)."""
    k = None
    for t0, k0, _ in CEKIM:
        if t0 <= t + 1e-6 and not isinstance(k0, str):
            k = k0
    return k


# ================= ECE =================
ece = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.3, sacGuc=[[0, 1.2]], konus=konus("ece_sivil"), _boy=BOY_E,
                 dogalAra=[[0, 8.3], [13.3, 26.1], [26.3, 99]],
                 duygu=[[0, "kararli"], [1.75, "mutlu"], [3.6, "saskin"], [4.05, "supheli"], [6.05, "ofkeli"], [6.7, "kararli"], [7.95, "saskin"],
                        [DING2, "ofkeli"], [10.0, "korkmus"], [12.6, "sok"], [13.5, "supheli"], [GICIR, "korkmus"], [20.0, "saskin"], [22.45, "sok"],
                        [24.4, "korkmus"], [T_SOLUK, "uzgun"], [28.3, "supheli"], [30.4, "saskin"], [T_UYUR, "uzgun"], [35.9, "sok"],
                        [T_CUCE2, "saskin"], [42.4, "korkmus"], [43.0, "dusunceli"], [43.75, "mutlu"], [44.8, "alayci"], [T_ANNE, "mutlu"], [47.35, "sok"]],
                 gozSok=[[0, 0], [3.6, 0.5], [4.2, 0], [12.5, 0.8], [13.3, 0], [GICIR, 0.7], [17.0, 0.3], [22.4, 0.9], [23.4, 0.4], [24.0, 0.8], [25.5, 0.2],
                         [T_SOLUK, 0], [35.9, 0.6], [37.0, 0], [42.4, 0.5], [43.4, 0], [47.35, 0.9]])
ece["yerW"] = [[0, *W_SW, BOY_E, 0]]
H.yan_yuru(ece, DING2 + 0.05, W_SW, W_KP, sure=0.55)                   # demire atılır
# asılma: eller demirde; demir yükselince önce kollar uzar, sonra topuklar yerden kesilir
UZAN = 1.72                                                          # kollar yukarıda el yüksekliği (m)
t = TUT
HAV = []
while t <= DUS + 1e-6:
    hav = max(0.0, kep_y(t) - UZAN) if t >= 9.65 else 0.0
    HAV.append((R3(t), round(hav, 3)))
    t += 0.1
for t, hav in HAV:
    H.anahtar(ece, "yerW", t, *W_KP, BOY_E, hav)
H.anahtar(ece, "yerW", DUS + 0.13, *W_KP, BOY_E, HAV[-1][1] * 0.55)    # düşüş (yerçekimi)
H.anahtar(ece, "yerW", DUS + 0.24, *W_KP, BOY_E, 0)
H.yan_yuru(ece, DUS + 0.28, W_KP, W_DUS, hiz=0.9)                       # sendeleyerek geri iki adım
ece["yuru"].append([10.35, 11.95])                                     # havada bacaklar çırpınır
# eller: düğme (K_KAP / K_KAP2'de), demir (K_ASIL'de)
H.anahtar(ece, "elR", 0, 150, -520); H.anahtar(ece, "elL", 0, *H.GEVSEK_L)
D1 = H.yan_el_dunya(K_KAP, W_SW, DUGME, BOY_E)
D2 = H.yan_el_dunya(K_KAP2, W_SW, DUGME, BOY_E)
H.jest(ece, "elR", 0.9, (150, -520), D1, sure=0.35)
H.anahtar(ece, "elR", BAS1 + 0.12, *D1)
H.jest(ece, "elR", BAS1 + 0.25, D1, H.BEL_R, sure=0.35)                 # kurumla ele bel
ece["dirsekDisR"] = [[0, 0], [BAS1 + 0.5, 0], [BAS1 + 0.8, 0.6], [5.6, 0.6], [5.8, 0]]
H.jest(ece, "elR", 5.55, H.BEL_R, D2, sure=0.3)
for tb in (BAS2, BAS3):                                                 # iki sert basış
    H.anahtar(ece, "elR", tb - 0.1, D2[0] - 25, D2[1] + 10); H.anahtar(ece, "elR", tb, *D2)
H.jest(ece, "elR", BAS3 + 0.2, D2, (110, -560), sure=0.3)
H.anahtar(ece, "elR", 7.6, 110, -560); H.anahtar(ece, "elR", 7.9, 118, -590)   # "hadi": yumruk sıkılır
H.anahtar(ece, "elL", 7.6, *H.GEVSEK_L)
EL_DY = 110       # büyük başlı rigde el hedefi dünya hesabından ~0,2 m yukarıda çıkıyor (kontakla ölçüldü)


def dyk(h, dy):
    return (h[0], h[1] + dy)


for t, hav in HAV:
    y = kep_y(t)
    H.anahtar(ece, "elL", t, *dyk(H.yan_el_dunya(K_ASIL, W_KP, (5.27, y + 0.035, -1.45), BOY_E, hav), dy=EL_DY))
    H.anahtar(ece, "elR", t, *dyk(H.yan_el_dunya(K_ASIL, W_KP, (5.27, y + 0.035, -2.35), BOY_E, hav), dy=EL_DY))
H.jest(ece, "elL", DUS + 0.15, ece["elL"][-1][1:], (-250, -690), sure=0.22, hazirlik=0)     # düşüşte kollar savrulur
H.jest(ece, "elR", DUS + 0.17, ece["elR"][-1][1:], (250, -690), sure=0.22, hazirlik=0)
H.jest(ece, "elL", 13.05, (-250, -690), H.GEVSEK_L, sure=0.35)
H.jest(ece, "elR", 13.1, (250, -690), H.GEVSEK_R, sure=0.35)
for i, t0 in enumerate((13.55, 13.95)):                                 # eteğini aşağı düzeltir (iki sıvazlama)
    H.anahtar(ece, "elL", t0, -70, -440); H.anahtar(ece, "elL", t0 + 0.28, -82, -372)
    H.anahtar(ece, "elR", t0 + 0.06, 70, -440); H.anahtar(ece, "elR", t0 + 0.34, 82, -372)
H.jest(ece, "elL", 14.45, (-82, -372), H.GEVSEK_L, sure=0.3)
H.jest(ece, "elR", 14.5, (82, -372), H.GEVSEK_R, sure=0.3)
ece["elPozR"] = [[0, "acik"], [0.95, "isaret"], [BAS1 + 0.35, "acik"], [5.6, "isaret"], [BAS3 + 0.3, "tut"], [8.2, "acik"], [TUT - 0.1, "tut"], [DUS, "acik"]]
ece["elPozL"] = [[0, "acik"], [TUT - 0.1, "tut"], [DUS, "acik"]]
ece["egil"] = [[0, 0], [TUT, 0], [9.2, -9], [9.65, -9], [10.1, 0], [DUS + 0.24, 0], [DUS + 0.32, 14], [12.9, 6], [13.3, 0], [13.5, 0], [13.65, 8],
               [14.35, 8], [14.5, 0]]
ece["tilt"] = [[0, 0], [3.65, 0], [3.9, -5], [4.6, 0], [14.55, 0], [14.75, -4], [15.2, 4], [15.45, 0]]
# kasa (saat atlar): tezgâhın arkasında
H.anahtar(ece, "yerW", T_SOLUK - 0.004, *W_DUS, BOY_E, 0)
H.anahtar(ece, "yerW", T_SOLUK, *W_EK, BOY_E, 0)
# altını alır, ışığa tutar
AL0 = H.yan_el_dunya(c_ek_y, W_EK, (0.72, 0.97, 0.2), BOY_E)
H.anahtar(ece, "elR", 32.0, *H.GEVSEK_R)
H.jest(ece, "elR", 32.15, H.GEVSEK_R, AL0, sure=0.28)
H.jest(ece, "elR", 32.55, AL0, (185, -690), sure=0.4)
H.jest(ece, "elR", 33.65, (185, -690), H.GEVSEK_R, sure=0.3)
# mavi cüceye barkod: sağ el tezgâhta hızlı hızlı
for i in range(4):
    H.anahtar(ece, "elR", 38.35 + i * 0.15, 150, -470); H.anahtar(ece, "elR", 38.42 + i * 0.15, 175, -500)
H.anahtar(ece, "elR", 39.0, *H.GEVSEK_R)
# açgözlülük: iki eliyle tezgâhtaki parayı kendine doğru toplar
H.jest(ece, "elL", 44.9, H.GEVSEK_L, (-120, -480), sure=0.3)
H.jest(ece, "elR", 44.95, H.GEVSEK_R, (120, -480), sure=0.3)
H.jest(ece, "elL", 45.4, (-120, -480), (-70, -520), sure=0.3)
H.jest(ece, "elR", 45.45, (120, -480), (70, -520), sure=0.3)
H.jest(ece, "elL", 47.4, (-70, -520), H.GEVSEK_L, sure=0.3)               # anneyi görünce bırakır
H.jest(ece, "elR", 47.42, (70, -520), H.GEVSEK_R, sure=0.3)
ece["elPozR"] += [[32.15, "tut"], [33.7, "acik"], [44.9, "avucIc"], [47.4, "acik"]]
ece["elPozL"] += [[44.9, "avucIc"], [47.4, "acik"]]
ece["tutR"] = [[0, None], [32.42, "altin"], [33.85, None]]
ece["egil"] += [[42.4, 0], [43.0, 5], [44.9, 5], [45.2, 9], [45.6, 4], [47.4, 4], [47.6, 0]]
# bakışlar (dünyadaki hedefe, o anki çekimin kamerasıyla)
KEP_O = (5.3, 1.6, -1.9)
DEPO = (1.47, 1.2, 1.9)
CER = (5.39, 1.45, -0.46)
TAB = (5.39, 1.27, -0.86)
v = (0.1, 0.0, 0.05)
H.anahtar(ece, "bak", 0, -0.32, -0.08, -0.38)                                    # "Kapatıyorum!": depoya ilan eder
v = H.yan_bak_kam(ece, 1.25, kam(1.25), W_SW, DUGME, son=(-0.32, -0.08, -0.38))
v = H.yan_bak_kam(ece, 1.8, kam(1.8), W_SW, KEP_O, son=v)
v = H.yan_bak_kam(ece, 3.75, kam(3.75), W_SW, (5.3, 1.1, -1.9), son=v)          # durdu
v = H.yan_bak_kam(ece, 4.2, kam(4.2), W_SW, (5.3, 2.0, -1.9), son=v)            # çıkışı izler
v = H.yan_bak_kam(ece, 5.5, kam(5.5), W_SW, DUGME, son=v)
v = H.yan_bak_kam(ece, 6.6, kam(6.6), W_SW, (5.3, 1.3, -1.9), son=v)
v = H.yan_bak_kam(ece, TUT, kam(TUT), W_KP, (5.3, 1.6, -1.9), son=v)            # demir
v = H.yan_bak_kam(ece, 11.9, kam(11.9), W_KP, (5.0, 0.0, -1.9), son=v)          # aşağı: yer ne kadar uzak
v = H.yan_bak_kam(ece, 13.5, kam(13.5), W_DUS, (4.8, 0.3, -1.6), son=v)         # eteğine
v = H.yan_bak_kam(ece, 14.55, kam(14.55), W_DUS, (2.0, 1.4, -4.0), son=v)       # etrafa: bir yana
v = H.yan_bak_kam(ece, 15.0, kam(15.0), W_DUS, (2.0, 1.4, 1.5), son=v)          # öbür yana
v = H.yan_bak_kam(ece, GICIR + 0.05, kam(GICIR + 0.05), W_DUS, DEPO, hizli=True, son=v)
v = H.yan_bak_kam(ece, 18.0, kam(18.0), W_DUS, (4.8, 0.3, -0.6), son=v)         # cüceyi izler
v = H.yan_bak_kam(ece, 19.5, kam(19.5), W_DUS, CER, son=v)
v = H.yan_bak_kam(ece, 22.35, kam(22.35), W_DUS, CER, son=v)
v = H.yan_bak_kam(ece, 23.9, kam(23.9), W_DUS, TAB, son=v)
v = H.yan_bak_kam(ece, 25.3, kam(25.3), W_DUS, DEPO, son=v)                     # cüce gider
v = H.yan_bak_kam(ece, T_SOLUK + 0.2, kam(T_SOLUK + 0.2), W_EK, (5.0, 1.5, -1.9), son=v)    # girişe
v = H.yan_bak_kam(ece, 28.5, kam(28.5), W_EK, (W_MK[0], 1.6, W_MK[1]), son=v)
v = H.yan_bak_kam(ece, 30.25, kam(30.25), W_EK, TEZ, son=v)
v = H.yan_bak_kam(ece, 30.75, kam(30.75), W_EK, (W_MK[0], 1.62, W_MK[1]), son=v)
v = H.yan_bak_kam(ece, 32.5, kam(32.5), W_EK, (0.62, 1.62, 0.9), son=v)          # altına
v = H.yan_bak_kam(ece, T_UYUR + 0.2, kam(T_UYUR + 0.2), W_EK, (2.6, 1.6, -0.75), son=v)
v = H.yan_bak_kam(ece, 35.8, kam(35.8), W_EK, TEZ, son=v)
v = H.yan_bak_kam(ece, 37.0, kam(37.0), W_EK, (3.0, 1.6, -1.0), son=v)          # gidenin arkasından
v = H.yan_bak_kam(ece, T_CUCE2, kam(T_CUCE2), W_EK, (0.95, 1.2, 0.25), son=v)   # tezgâhtaki cüce
v = H.yan_bak_kam(ece, 39.8, kam(39.8), W_EK, (3.0, 0.4, -1.2), son=v)
v = H.yan_bak_kam(ece, 42.4, kam(42.4), W_EK, (0.55, 0.95, 0.3), son=v)          # tezgâhtaki yığına
v = H.yan_bak_kam(ece, 46.4, kam(46.4), W_EK, (4.5, 1.5, -1.8), son=v)          # kapı açılır
v = H.yan_bak_kam(ece, 47.5, kam(47.5), W_EK, (3.1, 1.5, -1.05), son=v)
H.dinle(ece, [(ss("A1"), ve("A1"))], tohum=3)
H.bitir(ece)

# ================= SOLUK ADAM (80'ler, solgun) =================
soluk = H.karakter("soluk724", konus=konus("soluk724"), _boy=BOY_S, gor=T_SOLUK - 0.01, bit=T_UYUR - 0.01, solgun=[[0, 1]], dogal=0,
                   duygu=[[0, "notr"]], dogalAra=[[29.6, 33.0]])
soluk["yerW"] = [[0, 4.65, -1.85, BOY_S, 0]]
H.yan_yuru(soluk, T_SOLUK, (4.65, -1.85), W_MK, hiz=1.25)
SK = H.yan_el_dunya(c_mus, W_MK, (0.74, 0.97, 0.1), BOY_S)
SA = H.yan_el_dunya(c_mus, W_MK, (0.78, 0.97, 0.14), BOY_S)
H.jest(soluk, "elR", 29.5, H.GEVSEK_R, SK, sure=0.3)
H.jest(soluk, "elR", 29.95, SK, (120, -520), sure=0.25)
H.jest(soluk, "elR", 30.05, (120, -520), SA, sure=0.25)
H.jest(soluk, "elR", 30.5, SA, H.GEVSEK_R, sure=0.35)
soluk["tutR"] = [[0, None], [29.5, None], [29.9, None], [30.0, "altin"], [30.35, None]]
soluk["elPozR"] = [[0, "acik"], [29.5, "tut"], [30.55, "acik"]]
H.anahtar(soluk, "bak", 0, -0.3, 0.0, -0.3)
H.anahtar(soluk, "bak", 29.5, -0.3, 0.0, -0.3)
H.anahtar(soluk, "bak", 29.7, -0.2, 0.3, -0.2)                                  # tezgâha
H.anahtar(soluk, "bak", 30.45, -0.2, 0.3, -0.2)
H.anahtar(soluk, "bak", 30.6, -0.34, -0.06, -0.3)                               # Ece'ye: "Üstü kalsın."
soluk["tilt"] = [[0, 0], [30.6, 0], [31.0, 3], [31.9, 0], [32.0, 0]]
H.anahtar(soluk, "bak", 32.0, -0.34, -0.06, -0.3)
H.anahtar(soluk, "bak", 32.2, 0.4, 0.0, 0.4)
H.yan_yuru(soluk, 32.25, W_MK, (4.7, -1.9), hiz=1.25)
H.bitir(soluk)

# ================= UYURGEZER (pijama, gözler kapalı) =================
uyur = H.karakter("uyurgezer724", _boy=BOY_U, gor=T_UYUR - 0.01, bit=T_CUCE2 - 0.01, goz=[[0, 0.92]], duygu=[[0, "uzgun"]], dogal=0,
                  tilt=[[0, 6]], egil=[[0, 3]])
uyur["yerW"] = [[0, 2.7, -0.8, BOY_U, 0]]
H.yan_yuru(uyur, T_UYUR, (2.7, -0.8), W_MK, hiz=1.05)
U_ON_L, U_ON_R = (-110, -600), (110, -600)                                       # kollar hafif önde (uyurgezer)
H.anahtar(uyur, "elL", 0, *U_ON_L); H.anahtar(uyur, "elR", 0, *U_ON_R)
UT = H.yan_el_dunya(K_IKI, W_MK, (0.7, 0.97, 0.12), BOY_U)
for i, td in enumerate((35.9, 36.25, 36.6)):
    yan = "elR" if i % 2 == 0 else "elL"
    son = U_ON_R if yan == "elR" else U_ON_L
    H.jest(uyur, yan, td - 0.3, son, (UT[0] + (20 if yan == "elR" else -20), UT[1]), sure=0.22, hazirlik=0.05)
    H.jest(uyur, yan, td + 0.05, (UT[0] + (20 if yan == "elR" else -20), UT[1]), son, sure=0.22, hazirlik=0)
uyur["tutR"] = [[0, "deste"], [35.9, None], [36.0, "deste"], [36.6, None]]
uyur["tutL"] = [[0, "deste"], [36.25, None]]
uyur["elPozR"] = [[0, "tut"], [36.7, "acik"]]
uyur["elPozL"] = [[0, "tut"], [36.35, "acik"]]
H.anahtar(uyur, "bak", 0, -0.2, 0.15, -0.25)
H.anahtar(uyur, "bak", 36.9, -0.2, 0.15, -0.25); H.anahtar(uyur, "bak", 37.1, 0.35, 0.15, 0.35)
H.yan_yuru(uyur, 37.0, W_MK, (4.6, -1.8), hiz=1.05)
H.bitir(uyur)

# ================= ANNE (termos) =================
anne = H.karakter("anne724", oje="#e8b8a0", konus=konus("anne724"), _boy=BOY_A, gor=T_ANNE - 0.01,
                  duygu=[[0, "mutlu"], [47.2, "sok"], [47.85, "mutlu"]], gozSok=[[0, 0], [47.2, 1], [48.3, 0.6]], dogalAra=[[47.8, 99]])
anne["yerW"] = [[0, 4.75, -1.85, BOY_A, 0]]
H.yan_yuru(anne, T_ANNE, (4.75, -1.85), (3.1, -1.05), hiz=1.15)
TERMOS_UST = (105, -640)
H.anahtar(anne, "elR", 0, *TERMOS_UST); H.anahtar(anne, "elL", 0, *H.GEVSEK_L)
H.jest(anne, "elR", 47.25, TERMOS_UST, (118, -470), sure=0.45, hazirlik=0)     # termosu indirir
H.jest(anne, "elL", 48.0, H.GEVSEK_L, (-150, -520), sure=0.3)                   # "satmıyoruz!": avuç tezgâha
anne["tutR"] = [[0, "termos"]]
anne["elPozR"] = [[0, "tut"]]
anne["elPozL"] = [[0, "acik"], [48.0, "avucIc"]]
H.anahtar(anne, "bak", 0, -0.3, 0.0, -0.3)
H.anahtar(anne, "bak", 46.9, -0.3, 0.0, -0.3); H.anahtar(anne, "bak", 47.1, -0.36, 0.22, -0.32)     # gözü tezgâha kayar
anne["egil"] = [[0, 0], [47.6, 0], [47.9, 4], [49.6, 4]]
H.bitir(anne)

# ================= CÜCELER =================
C_KAS = (5.19, -0.74)
CW = [[0, 1.47, 2.35, 0, 0, 0, 0, 0], [15.9, 1.47, 2.35, 0, 0, 0, 0, 0], [16.3, 1.47, 2.2, 0, 0, 1, 0, 0], [17.0, 1.6, 1.0, 0, 0, 1, 0, 0],
      [18.95, 4.78, -0.6, 0, 0, 1, 0, 0], [19.05, 4.8, -0.6, 0, 0, 0, 0, 0], [19.22, 4.98, -0.61, 0, 0, 0, 0, 0.42], [19.38, *C_KAS, 0, 0, 0, 0, 0.6],
      [23.6, *C_KAS, 0, 0, 0, 0, 0.6], [23.8, *C_KAS, 0, 0, 0, 0.5, 0.6], [24.5, *C_KAS, 0, 0, 0, 0, 0.6], [24.65, *C_KAS, -0.8, 0, 0, 0, 0.6],
      [25.0, *C_KAS, -0.8, 0, 0, 0, 0.6], [25.18, 4.95, -0.62, 0, 0, 0, 0, 0.38], [25.32, 4.78, -0.62, 0, 0, 0, 0, 0], [25.45, 4.75, -0.6, 0, 0, 1, 0, 0],
      [26.15, 3.6, 0.0, 0, 0, 1, 0, 0]]
CUCE1 = {"v": 0, "w": CW, "kol": [[0, "yan"], [19.45, "parmak"], [20.0, "yan"], [23.7, "uzan"], [24.5, "yan"]],
         "yon": [[0, 1], [19.2, 1], [19.3, 1], [23.6, 1], [23.7, -1], [24.6, -1], [24.7, 1]], "karanlik": 1, "bit": T_SOLUK}
C2 = (0.98, 0.3)
CW2 = [[T_CUCE2, *C2, 0, 0, 0, 0, 0.95], [38.85, *C2, 0, 0, 0, 0.4, 0.95], [39.15, *C2, 0, 0, 0, 0, 0.95], [39.35, *C2, -0.8, 0, 0, 0, 0.95],
       [39.5, 1.1, -0.15, 0, 0, 0, 0, 0.5], [39.6, 1.15, -0.45, 0, 0, 0, 0, 0], [39.7, 1.2, -0.5, 0, 0, 1, 0, 0], [41.4, 3.55, -1.35, 0, 0, 1, 0, 0]]
CUCE2 = {"v": 2, "w": CW2, "kol": [[0, "yan"], [38.8, "uzan"], [39.2, "yan"], [39.65, "uzan"]], "yon": [[0, 1], [39.6, 1], [39.7, -1]],
         "bit": 41.45}
POSET = [[39.6, 1.0, -0.45, 1], [39.7, 1.0, -0.42, 1]] + [[R3(39.7 + (41.4 - 39.7) * u + 0.12), round(1.2 + 2.35 * u - 0.38, 3), round(-0.5 - 0.85 * u + 0.12, 3), 1]
                                                          for u in (0.25, 0.5, 0.75, 1.0)] + [[41.45, 3.2, -1.25, 0]]

# ================= TEZGÂH ÜSTÜ + KASA =================
ESYA = [{"t0": 29.95, "t1": T_UYUR, "tur": "sakiz", "X": 0.74, "Z": 0.1, "r": 8},
        {"t0": 30.35, "t1": 32.42, "tur": "altin", "X": 0.78, "Z": 0.14},
        {"t0": 33.9, "tur": "altin", "X": 0.42, "Z": 0.3}]
ESYA += [{"t0": td + 0.02, "tur": "deste", "X": 0.7 + dx, "Z": 0.13 + dz, "r": r} for td, dx, dz, r in ((35.9, 0.0, 0.0, -6), (36.25, -0.12, 0.05, 9), (36.6, 0.06, 0.07, -2))]
ESYA += [{"t0": T_CUCE2, "t1": 39.6, "tur": "cips", "X": 0.3, "Z": 0.32}, {"t0": 39.05, "tur": "kulce", "X": 0.86, "Z": 0.22, "r": -8}]
KASA = [[0, 0], [30.35, 0], [30.4, 4250], [37.15, 4250], [37.95, 354250], [41.5, 354250], [42.25, 3104250]]
TABELA = [[0, 0], [24.1, 0], [24.55, 1]]
TSAL = [[0, 2], [0.8, -1.5], [1.6, 0], [24.55, 0], [24.7, 12], [24.95, -8], [25.2, 5], [25.5, -2], [25.8, 0]]
CERC = [[0, 0], [19.58, 0], [19.62, 1], [19.75, 0], [19.83, 1], [19.95, 0], [20.28, 0], [20.32, 1], [20.45, 0], [20.53, 1], [20.68, 0]]
SAAT = [[0, "20:58"], [T_SOLUK, "23:47"], [T_UYUR, "01:12"], [T_CUCE2, "02:36"], [T_ANNE, "03:05"]]
KAPI = [[0, 0], [T_SOLUK - 0.004, 0], [T_SOLUK, 0.85], [26.9, 0.85], [27.6, 0], [33.0, 0], [33.5, 0.9], [T_UYUR - 0.004, 0.9], [T_UYUR, 0],
        [37.3, 0], [37.8, 0.9], [T_CUCE2 - 0.004, 0.9], [T_CUCE2, 0], [40.9, 0], [41.35, 0.6], [T_ANNE - 0.004, 0.6], [T_ANNE, 0.85], [46.7, 0.85], [47.3, 0]]
DEPO = [[0, 0], [GICIR + 0.1, 0], [GICIR + 0.3, 0.05], [16.3, 0.42], [T_SOLUK - 0.004, 0.42], [T_SOLUK, 0]]
ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]], "p5soz": [[20.05, 540, 980, 1.0], [22.35, 540, 1010, 1.07]], "p5tabela": [[24.0, 540, 900, 1.0], [25.0, 540, 880, 1.06]],
                                  "p5kasa": [[37.0, 540, 880, 1.0], [38.3, 540, 870, 1.05], [41.4, 540, 880, 1.03], [42.4, 540, 860, 1.12]]},
         "titre": {"p5soz": 0.4, "p5kasa": 0.5, "p5tabela": 0.6}, "yanKam": YK, "kar": {"yan": {"ece": ece, "soluk": soluk, "uyur": uyur, "anne": anne}},
         "cuceler": [CUCE1, CUCE2], "sabriEsya": 1, "p5": 1, "kepenk": KEP, "dugme": [[0, 0], [BAS1, 1], [BAS1 + 0.3, 0], [BAS2, 1], [BAS2 + 0.15, 0], [BAS3, 1], [BAS3 + 0.25, 0]],
         "tabela": TABELA, "cuceDis": [[24.0, 0.6], [24.25, 1.0], [24.75, 1.0], [24.95, 0.7]], "tabelaSal": TSAL, "cerceve": CERC, "parmak": [[20.05, 0], [20.15, 1], [21.8, 1], [22.1, 0]], "esya": ESYA, "kasa": KASA,
         "kasaSatir": [[0, "NAKİT"], [41.4, "ALTIN KÜLÇE"]], "poset": POSET, "depo": DEPO, "depoIcKara": [[0, 1]], "saat": SAAT, "flor": [[0, 1]],
         "kapi": KAPI}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/b8_floresan", 0.13, sure=SON, zarf=[[0, 1], [DUS, 1], [DUS + 0.1, 0.5], [13.4, 1], [GICIR, 1], [GICIR + 0.2, 0.35], [19.0, 0.35], [19.5, 1]]),
       E(BAS1, "b13_dugme", 0.5), E(1.62, "el_kepenk", 0.5, sure=1.95), E(DING1, "asansor_ding", 0.32, sure=1.3), E(4.1, "el_kepenk_acilma", 0.42, sure=1.75),
       E(BAS2, "b13_dugme", 0.55), E(BAS3, "b13_dugme", 0.6), E(6.55, "el_kepenk", 0.5, sure=1.45), E(DING2, "asansor_ding", 0.34, sure=1.0),
       E(TUT - 0.05, "b13_kepenk_zorla", 0.55), E(9.65, "el_kepenk_acilma", 0.45, sure=1.2), E(10.8, "b13_kepenk_zorla", 0.3, sure=0.6),
       E(DUS + 0.2, "b13_topuk_dusus", 0.55), E(GICIR, "b13_kapi_gicirti", 0.5), E(16.3, "b10e_cuce_adim", 0.34, sure=2.65),
       E(19.36, "b13_porselen_tik", 0.4), E(19.6, "b13_porselen_tik", 0.32), E(19.83, "b13_porselen_tik", 0.32), E(20.3, "b13_porselen_tik", 0.45),
       E(20.53, "b13_porselen_tik", 0.45), E(24.1, "b8_kagit_tezgah", 0.3, sure=0.45), E(25.3, "b13_porselen_tik", 0.35),
       E(25.45, "b10e_cuce_adim", 0.3, sure=0.65),
       E(T_SOLUK - 0.15, "b13_otokapi", 0.3), E(T_SOLUK + 0.1, "b13_fayans_adim", 0.22, sure=3.2), E(29.95, "b9_kibar_tik", 0.25), E(30.35, "b13_altin", 0.5),
       E(32.3, "b13_fayans_adim", 0.18, sure=1.5), E(T_UYUR, "b13_surunen_adim", 0.25, sure=1.6),
       E(35.9, "el_deste_kapma", 0.45), E(36.25, "el_deste_kapma", 0.42), E(36.6, "el_deste_kapma", 0.45), E(37.95, "el_kaching", 0.45),
       *[E(38.35 + i * 0.15, "barkod_bip", 0.3) for i in range(4)], E(39.05, "b13_porselen_tik", 0.35), E(39.08, "b13_altin", 0.22),
       E(39.65, "b10e_poset", 0.4), E(39.7, "b10e_cuce_adim", 0.3, sure=1.65), E(42.25, "el_kaching", 0.5),
       E(T_ANNE - 0.15, "b13_otokapi", 0.3), E(T_ANNE + 0.1, "b13_fayans_adim", 0.22, sure=1.4)]


def ins(t0, dur):
    return {"type": "insert", "dur": dur, "kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    uyar = []
    for ad, q in (("ece", ece), ("soluk", soluk), ("uyur", uyur), ("anne", anne)):
        q.pop("_boy", None)
    sira = sorted(L, key=L.get)
    for a, b in zip(sira[:-1], sira[1:]):
        assert ve(a) + 0.05 <= L[b], (a, b)
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: r for r, v in L.items()}
    sin = H.vurus_sinirlari([(L[r], ve(r)) for r in L], [k[0] for k in KURGU], SON)
    bl = [(a, b) for a, b in zip(sin[:-1], sin[1:]) if b - a > 0.001]
    BOLUK = sfx_bol.bol(SFX, bl, K)
    beats, man = [], {}
    for j, (a, b) in enumerate(bl):
        ek = ins(a, R3(b - a))
        ek.pop("type"); ek.pop("dur")
        r = rl.get(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r], "sozBekle": True, "cumleBol": True}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Kapatıyorum", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Parça 5", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; çekim {len(CEKIM)}; replikler " + ", ".join(f"{r} {ss(r)}-{ve(r)}" for r in sira))
