"""7/24 Bölüm 13 (dosyalar 724-14-*), Parça 5 "Kapatıyorum" — v3 (kullanıcı düzeltmesi, 3 Aralık 2026):
"bir önceki parçaya bağlanmıyor; Ece marketin İÇİNDEYKEN kepengi kapatmaya çalışıyor, animasyonlar kötü; sondaki müşteriler oldu bittiye
gelmiş; annesinin dönüşü ne alaka" -> v3:
  A (iç, P4'ün son çekiminden devam): Ece depoya bakıyor; depo kolu bir daha sarsılır; Ece geri geri çekilir, depoya "Kapatıyorum!", çıkar.
  B (DIŞ, gece, yağmur): kapı tabelasını KAPALI'ya çevirir; duvardaki anahtarla kepengi indirir, el çırpar, gider; kepenk kendiliğinden geri
    çıkar, neon yanar. Geri döner, anahtarı çevirip TUTAR: kepenk yarıda takılır; camın ardında cüce çerçeveli sözleşmeyi cama dayar
    (MADDE 7 yakın planı); Ece anahtarı bırakır, kepenk çıkar; cüce tabelayı sokağa "AÇIK" çevirir. Ece omuzları düşük, içeri döner.
  C (iç, saat atlar): soluk adam (sakız + altın, "Üstü kalsın.") -> uyurgezer (Ece gözünün önünde el sallar, tepki yok; deste deste) ->
    mavi cüce (cips + külçe) -> Ece: korku -> açgözlü gülümseme "Tamam... kapatmıyoruz.", parayı kendine toplar.
  Son: dışarıdan geniş: yağmur, kepenk açık, "AÇIK" tabelası ve neon. ANNE DÖNMEZ (A_04 kullanılmaz).
Replikler: A_01..A_03 (mevcut ses; yeni kredi yok). Sözsüz ayrıntılar doğaçlamadır.
İç kat planı (metre, X doğu, Z kuzey; b14_p4.py ile aynı). Dış: Market724DisBG (cephe Z 5, kapı X -0.2..1.2, anahtar kutusu X -1.55).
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
SEC = {"E1": "A_01", "S1": "A_02", "E2": "A_03"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"E1": "ece_sivil", "E2": "ece_sivil", "S1": "soluk724"}
LABEL = {"E1": "ECE", "E2": "ECE", "S1": "SOLUK ADAM"}
R3, fr = H.R3, H.fr
BOY_E, BOY_S, BOY_U = 1.62, 1.74, 1.76

# ------------------------------------------------------------------ DIŞ zaman çizelgesi (önce hesaplanır: iç bölümün kayması buna bağlı)
DIS_F, DIS_VY = 900, 1050


def d(X, Z):
    return (round(540 + X * DIS_F / Z, 1), round(DIS_VY + 1.5 * DIS_F / Z, 1), round(1.66 * DIS_F / Z / 0.98, 1))


T_DIS = 5.5                                  # dış çekime kesme (Ece kapıdan çıkar)
ED = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.3, sacGuc=[[0, 1.2]], konus=[], dogalAra=[[0, 0.1]])
P_KAPI, P_TAB, P_KUTU, P_SAG = (0.5, 5.05), (0.98, 4.55), (1.72, 4.65), (0.55, 4.4)   # kutu kapının sağında (X 2.19)
HZ = 400                                     # dış yürüyüş hızı (px/sn, boy 1200 için)
H.anahtar(ED, "yer", 0, *d(*P_KAPI))
t = H.yuru(ED, T_DIS + 0.05, d(*P_KAPI), d(*P_TAB), hiz=HZ)
T_TAB = R3(t + 0.05)                         # kapı tabelasına şaplak: KAPALI
t = H.yuru(ED, T_TAB + 0.45, d(*P_TAB), d(*P_KUTU), hiz=HZ)
KEY1 = R3(t + 0.45)                          # anahtarı çevirir
KEP_IN1 = KEY1 + 0.2                         # kepenk iner (2,0 sn)
TERS = KEY1 + 2.75                           # kepenk geri çıkmaya başlar
t_git = KEY1 + 2.35
t = H.yuru(ED, t_git, d(*P_KUTU), d(*P_SAG), hiz=HZ)
FARK = KEY1 + 3.35                           # ışık arkasından vurur, durur
YAKIN1 = R3(KEY1 + 3.75)
GENIS2 = R3(YAKIN1 + 1.25)
t = H.yuru(ED, GENIS2 + 0.1, d(*P_SAG), d(*P_KUTU), hiz=HZ * 1.15)   # öfkeli, hızlı
KEY2 = R3(t + 0.3)
YARI = KEY2 + 1.3                            # kepenk yarıda takılır
INS1 = R3(KEY2 + 1.75)                       # camın ardında cüce: çerçeve
SOZ = R3(INS1 + 1.6)                         # MADDE 7 yakın
YAKIN2 = R3(SOZ + 2.3)                       # Ece okur, yutkunur, anahtarı bırakır
BIRAK = YAKIN2 + 0.6
INS2 = R3(YAKIN2 + 1.35)                     # cüce tabelayı AÇIK'a çevirir
GENIS3 = R3(INS2 + 1.1)
t_ice = GENIS3 + 0.9
t = H.yuru(ED, t_ice, d(*P_KUTU), d(0.6, 4.95), hiz=HZ)
T_SOLUK = R3(t + 0.25)                       # içeri: saat atlar
OFF1 = R3(T_SOLUK - 26.2)                    # v2 iç zamanlarının kayması


def S(t):
    """v2 iç zamanı -> v3 zamanı (uyurgezer şakası +1,7 sn, cüce +0,8 sn, Ece'nin son yakın planı +0,6 sn)."""
    if t < 26.2 - 1e-9:
        return R3(t)
    if t < 35.82:
        return R3(t + OFF1)
    if t < 38.3:
        return R3(t + OFF1 + 1.7)
    if t < 38.8:
        return R3(t + OFF1 + 1.8)
    if t < 42.4:
        return R3(t + OFF1 + 2.6)
    return R3(t + OFF1 + 3.2)


T_SON_DIS = S(46.0)
SON = R3(T_SON_DIS + 2.0)
BAS = {"E1": 3.75, "S1": S(30.6), "E2": S(43.3)}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ss(r):
    return R3(L[r] + VF)


def ve(r):
    return R3(ss(r) + D[r])


def konus(who):
    return [{"t": ss(r), "cues": TAKE[r]["mouth"]} for r in L if WHO[r] == who]

O_SOLUK, O_UYUR, O_CUCE2 = 26.2, 33.9, 38.3     # v2 iç zamanları (aşağıdaki müşteri/cüce blokları bu zamanlarla yazılı; sonra S() ile kaydırılır)
W_E2 = (2.1, -0.98)          # P4 sonu: Ece depoya bakıyor
W_GERI = (2.5, -1.35)        # geri geri çekildiği yer
W_CIK = (4.9, -1.95)         # giriş kapısının önü
W_EK = (0.5, 1.15)           # tezgâh arkası (kasa)
W_MK = (0.75, -0.5)          # tezgâhın önü (müşteri)
TEZ = (0.78, 0.95, 0.12)
DEPO_N = (1.47, 1.2, 1.9)

# ================= KAMERALAR (iç) =================
K_SON1 = H.yan_cek(*W_E2, BOY_E, 2100, yon=(-0.2, -1), d=3.0, yuz_x=600, yuz_y=720)   # P4'ün son çekimi (süreklilik)
K_KOL = (1.66, 1.08, 0.15, 1.2, 0.98, 1.9, 1450, 0, 960)                              # depo kolu (P4 ile aynı)
K_GEN2 = (0.9, 1.65, -4.45, 3.3, 1.0, 0.3, 760, 0, 960)                               # geniş: depo solda-arkada, giriş sağda
K_TEZ = (-2.1, 1.6, -1.7, 2.6, 1.15, -0.45, 820, 0, 960)
c_ek_g = H.yan_cek(*W_EK, BOY_E, "genis_orta", yon=(-1, -0.95), d=3.0, yuz_x=470, yuz_y=650)
c_ek_y = H.yan_cek(*W_EK, BOY_E, "yakin", yon=(-1, -0.95), d=2.6, yuz_x=470)
c_mus = H.yan_cek(*W_MK, BOY_S, "orta", yon=(-1, -0.25), d=2.8, yuz_x=600, yuz_y=640)
K_IKI = (-1.75, 1.5, -1.2, 0.65, 1.2, 0.35, 1000, 0, 900)


def uz(k, df, **deg):
    k = list(k)
    k[6] = round(k[6] + df, 1)
    for i, ad in enumerate(("x", "y", "z", "hx", "hy", "hz")):
        if ad in deg:
            k[i] = round(k[i] + deg[ad], 3)
    return tuple(k)


CEKIM = [
    (0.0, K_SON1, uz(K_SON1, 60)),               # P4'ün son karesi: Ece depoya bakıyor; kol bir daha takırdar (ses)
    (1.7, K_KOL, uz(K_KOL, 100)),                # depo kolu iki kez sarsılır
    (2.85, K_GEN2, uz(K_GEN2, 50)),              # Ece geri geri çekilir, "Kapatıyorum!", girişe yürür
    (T_DIS, "marketDis13", None),                # DIŞ: tabela KAPALI, anahtar, kepenk iner -> geri çıkar
    (YAKIN1, "marketDis13", None),               # Ece yakın (dış)
    (GENIS2, "marketDis13", None),               # geri döner, anahtarı tutar, kepenk yarıda takılır
    (INS1, "p5tabela", None),                    # camın ardında cüce: çerçeveli sözleşme
    (SOZ, "p5soz", None),                        # MADDE 7 (okunur)
    (YAKIN2, "marketDis13", None),               # Ece okur, yutkunur, anahtarı bırakır
    (INS2, "p5tabela", None),                    # cüce tabelayı sokağa AÇIK çevirir
    (GENIS3, "marketDis13", None),               # Ece içeri döner
    (T_SOLUK, K_TEZ, uz(K_TEZ, 70)),             # 23:47 soluk adam girer
    (S(28.0), c_ek_g, uz(c_ek_g, 90)),
    (S(29.4), c_mus, uz(c_mus, 110)),            # sakız + altın, "Üstü kalsın."
    (S(32.3), c_ek_y, uz(c_ek_y, 100)),          # Ece altını ışığa tutar
    (S(O_UYUR), K_TEZ, uz(K_TEZ, 60)),           # 01:12 uyurgezer
    (S(35.3), K_IKI, uz(K_IKI, 150)),            # Ece gözünün önünde el sallar; tepki yok; deste deste
    (S(37.5), "p5kasa", None),
    (S(O_CUCE2), K_IKI, uz(K_IKI, 120)),         # 02:36 mavi cüce tezgâhta: barkod barkod, külçe
    (S(39.6), K_TEZ, uz(K_TEZ, 60)),             # poşeti sürükler
    (S(41.6), "p5kasa", None),                   # kasa: milyonlar
    (S(42.4), c_ek_y, uz(c_ek_y, 260)),          # korku -> açgözlülük (yavaş itme)
    (T_SON_DIS, "marketDis13", None),            # dışarıdan: yağmur, AÇIK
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
    k = None
    for t0, k0, _ in CEKIM:
        if t0 <= t + 1e-6 and not isinstance(k0, str):
            k = k0
    return k


def remap(q):
    """v2 zamanlarıyla yazılmış bir karakter/cüce sözlüğünü S() ile kaydırır."""
    for k, v in list(q.items()):
        if k in ("gor", "bit") and isinstance(v, (int, float)):
            q[k] = S(v)
        elif isinstance(v, list) and v and isinstance(v[0], list) and v[0] and isinstance(v[0][0], (int, float)):
            if k in ("yuru", "dogalAra", "gizle", "kos", "otur"):
                q[k] = [[S(a), S(b)] + r[2:] for a, b, *r in [(x[0], x[1], *x[2:]) for x in v]]
            else:
                q[k] = [[S(r[0])] + list(r[1:]) for r in v]
    return q


# ================= ECE (iç) =================
G0 = R3(35.85 + OFF1)        # uyurgezer şakası: Ece el sallar (1,55 sn)
ece = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.3, sacGuc=[[0, 1.2]], konus=konus("ece_sivil"), _boy=BOY_E,
                 dogalAra=[[0, 2.9], [T_SOLUK + 0.1, 99]],
                 duygu=[[0, "korkmus"], [0.62, "sok"], [1.4, "korkmus"], [3.65, "kararli"],
                        [T_SOLUK, "uzgun"], [S(28.3), "supheli"], [S(30.4), "saskin"], [S(O_UYUR), "uzgun"], [G0, "supheli"], [G0 + 1.4, "saskin"],
                        [S(36.2), "sok"], [S(O_CUCE2), "saskin"], [S(42.4), "korkmus"], [S(43.0), "dusunceli"], [S(43.75), "mutlu"], [S(44.8), "alayci"]],
                 gozSok=[[0, 0.3], [0.62, 1.0], [1.4, 0.5], [3.6, 0.2], [T_SOLUK, 0], [S(36.2), 0.6], [S(37.3), 0], [S(42.4), 0.5], [S(43.4), 0]])
ece["yerW"] = [[0, *W_E2, BOY_E, 0]]
H.yan_yuru(ece, 2.95, W_E2, W_GERI, hiz=0.7)                 # geri geri (gözü depoda)
H.yan_yuru(ece, 4.3, W_GERI, W_CIK, hiz=1.5)                # döner, girişe hızlı
H.anahtar(ece, "yerW", T_SOLUK - 0.004, *W_CIK, BOY_E, 0)
H.anahtar(ece, "yerW", T_SOLUK, *W_EK, BOY_E, 0)
# irkilme (kol takırdayınca), "Kapatıyorum!" depoyu işaret eder
H.jest(ece, "elL", 0.62, H.GEVSEK_L, (-95, -600), sure=0.15, hazirlik=0)
H.jest(ece, "elR", 0.64, H.GEVSEK_R, (95, -600), sure=0.15, hazirlik=0)
H.jest(ece, "elL", 1.35, (-95, -600), H.GEVSEK_L, sure=0.4)
H.jest(ece, "elR", 1.4, (95, -600), H.GEVSEK_R, sure=0.4)
H.jest(ece, "elL", 3.55, H.GEVSEK_L, (-260, -650), sure=0.25)
H.jest(ece, "elL", 4.3, (-260, -650), H.GEVSEK_L, sure=0.3)
ece["elPozL"] = [[0, "acik"], [3.6, "isaret"], [4.4, "acik"]]
ece["egil"] = [[0, 0], [0.62, 0], [0.75, -6], [1.4, 0]]
v = H.yan_bak_kam(ece, 0, kam(0), W_E2, DEPO_N, son=(0, 0, 0))
v = H.yan_bak_kam(ece, 0.05, kam(0.05), W_E2, DEPO_N, son=v)
v = H.yan_bak_kam(ece, 2.9, kam(2.9), W_E2, DEPO_N, son=v)
v = H.yan_bak_kam(ece, 4.3, kam(4.3), W_GERI, (5.3, 1.5, -1.95), hizli=True, son=v)
# tezgâh: altını alır, ışığa tutar (v2 zamanları S ile)
AL0 = H.yan_el_dunya(c_ek_y, W_EK, (0.72, 0.97, 0.2), BOY_E)
H.anahtar(ece, "elR", S(32.0), *H.GEVSEK_R)
H.jest(ece, "elR", S(32.15), H.GEVSEK_R, AL0, sure=0.28)
H.jest(ece, "elR", S(32.55), AL0, (185, -690), sure=0.4)
H.jest(ece, "elR", S(33.65), (185, -690), H.GEVSEK_R, sure=0.3)
# uyurgezer: gözünün önünde el sallar ("alo?"), öne eğilir; adam kıpırdamaz
H.jest(ece, "elR", G0, H.GEVSEK_R, (150, -690), sure=0.25)
for i in range(6):
    H.anahtar(ece, "elR", G0 + 0.3 + i * 0.17, 205 if i % 2 == 0 else 120, -700)
H.jest(ece, "elR", G0 + 1.35, (120, -700), H.GEVSEK_R, sure=0.3)
ece["egil"] += [[G0, 0], [G0 + 0.25, 8], [G0 + 1.3, 8], [G0 + 1.6, 0]]
ece["tilt"] = [[0, 0], [G0, 0], [G0 + 0.3, -5], [G0 + 1.3, -5], [G0 + 1.6, 0]]
# mavi cüce: barkod barkod (hızlanarak)
tb = S(O_CUCE2) + 0.05
for i in range(8):
    H.anahtar(ece, "elR", tb, 150, -470); H.anahtar(ece, "elR", tb + 0.07, 175, -500)
    tb += 0.17 - i * 0.008
H.anahtar(ece, "elR", tb + 0.1, *H.GEVSEK_R)
# açgözlülük: iki eliyle parayı kendine toplar (son kareye kadar)
H.jest(ece, "elL", S(44.9), H.GEVSEK_L, (-120, -480), sure=0.3)
H.jest(ece, "elR", S(44.95), H.GEVSEK_R, (120, -480), sure=0.3)
H.jest(ece, "elL", S(45.4), (-120, -480), (-70, -520), sure=0.3)
H.jest(ece, "elR", S(45.45), (120, -480), (70, -520), sure=0.3)
ece["elPozR"] = [[0, "acik"], [S(32.15), "tut"], [S(33.7), "acik"], [S(44.9), "avucIc"]]
ece["elPozL"] += [[S(44.9), "avucIc"]]
ece["tutR"] = [[0, None], [S(32.42), "altin"], [S(33.85), None]]
ece["egil"] += [[S(42.4), 0], [S(43.0), 5], [S(44.9), 5], [S(45.2), 9], [S(45.6), 4]]
v = H.yan_bak_kam(ece, T_SOLUK + 0.2, kam(T_SOLUK + 0.2), W_EK, (5.0, 1.5, -1.9), son=v)
for to, h in ((28.5, (W_MK[0], 1.6, W_MK[1])), (30.25, TEZ), (30.75, (W_MK[0], 1.62, W_MK[1])), (32.5, (0.62, 1.62, 0.9)),
              (O_UYUR + 0.2, (2.6, 1.6, -0.75)), (35.6, (W_MK[0], 1.72, W_MK[1])), (36.2, TEZ), (37.4, (3.0, 1.6, -1.0)),
              (O_CUCE2, (0.95, 1.2, 0.25)), (39.8, (3.0, 0.4, -1.2)), (42.4, (0.55, 0.95, 0.3))):
    v = H.yan_bak_kam(ece, S(to), kam(S(to)), W_EK, h, son=v)
H.bitir(ece)
# ================= SOLUK ADAM (80'ler, solgun) =================
soluk = H.karakter("soluk724", konus=konus("soluk724"), _boy=BOY_S, gor=O_SOLUK - 0.01, bit=O_UYUR - 0.01, solgun=[[0, 1]], dogal=0,
                   duygu=[[0, "notr"]], dogalAra=[[29.6, 33.0]])
soluk["yerW"] = [[0, 4.65, -1.85, BOY_S, 0]]
H.yan_yuru(soluk, O_SOLUK, (4.65, -1.85), W_MK, hiz=1.25)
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
uyur = H.karakter("uyurgezer724", _boy=BOY_U, gor=O_UYUR - 0.01, bit=O_CUCE2 - 0.01, goz=[[0, 0.92]], duygu=[[0, "uzgun"]], dogal=0,
                  tilt=[[0, 6]], egil=[[0, 3]])
uyur["yerW"] = [[0, 2.7, -0.8, BOY_U, 0]]
H.yan_yuru(uyur, O_UYUR, (2.7, -0.8), W_MK, hiz=1.05)
U_ON_L, U_ON_R = (-110, -600), (110, -600)                                       # kollar hafif önde (uyurgezer)
H.anahtar(uyur, "elL", 0, *U_ON_L); H.anahtar(uyur, "elR", 0, *U_ON_R)
UT = H.yan_el_dunya(K_IKI, W_MK, (0.7, 0.97, 0.12), BOY_U)
for i, td in enumerate((36.2, 36.55, 36.9)):
    yan = "elR" if i % 2 == 0 else "elL"
    son = U_ON_R if yan == "elR" else U_ON_L
    H.jest(uyur, yan, td - 0.3, son, (UT[0] + (20 if yan == "elR" else -20), UT[1]), sure=0.22, hazirlik=0.05)
    H.jest(uyur, yan, td + 0.05, (UT[0] + (20 if yan == "elR" else -20), UT[1]), son, sure=0.22, hazirlik=0)
uyur["tutR"] = [[0, "deste"], [36.2, None], [36.0, "deste"], [36.9, None]]
uyur["tutL"] = [[0, "deste"], [36.55, None]]
uyur["elPozR"] = [[0, "tut"], [37.0, "acik"]]
uyur["elPozL"] = [[0, "tut"], [36.65, "acik"]]
H.anahtar(uyur, "bak", 0, -0.2, 0.15, -0.25)
H.anahtar(uyur, "bak", 37.2, -0.2, 0.15, -0.25); H.anahtar(uyur, "bak", 37.4, 0.35, 0.15, 0.35)
H.yan_yuru(uyur, 37.3, W_MK, (4.6, -1.8), hiz=1.05)
H.bitir(uyur)


# ================= ECE (DIŞ) =================
KEY = (186, -637)                                          # anahtar kutusu (rig, ayak orijinli; d(P_KUTU) ölçeğinde)
TAB_EL = (-122, -731)                                       # kapı tabelası (P_TAB'dan)
ED["duygu"] = [[0, "korkmus"], [T_DIS, "kararli"], [KEY1 + 1.0, "mutlu"], [FARK, "saskin"], [YAKIN1 + 0.35, "sok"], [YAKIN1 + 0.9, "ofkeli"],
               [YARI, "saskin"], [INS1, "korkmus"], [YAKIN2, "sok"], [BIRAK + 0.2, "uzgun"]]
ED["gozSok"] = [[0, 0], [FARK, 0], [YAKIN1 + 0.35, 0.8], [YAKIN1 + 1.0, 0.2], [YAKIN2, 0.9], [YAKIN2 + 0.9, 0.3], [GENIS3, 0]]
ED["bak"] = [[0, 0, 0, 0], [T_DIS, 0.1, 0, 0], [T_TAB - 0.3, -0.3, -0.15, -0.2], [T_TAB + 0.35, 0.3, 0, 0.2], [KEY1 - 0.4, 0.35, 0.05, 0.3],
             [KEY1 + 0.4, -0.25, -0.25, -0.25], [KEY1 + 1.0, 0, 0.3, 0], [t_git, -0.3, 0, -0.2], [FARK + 0.15, 0.35, -0.1, 0.45],
             [YAKIN1 + 0.2, 0.3, -0.2, 0.3], [GENIS2, 0.35, 0, 0.25], [KEY2 - 0.3, 0.35, 0.05, 0.3], [KEY2 + 0.3, -0.25, -0.25, -0.25],
             [YARI + 0.3, -0.3, -0.05, -0.3], [INS1, -0.35, 0.05, -0.3], [YAKIN2 + 0.6, -0.3, 0.1, -0.25], [BIRAK + 0.2, 0, 0.3, 0],
             [GENIS3 + 0.6, -0.3, 0, -0.2]]
ED["omuzDus"] = [[0, 0], [GENIS3, 0], [GENIS3 + 0.4, -0.8], [t_ice + 0.3, -0.5]]
ED["nefes"] = [[0, 1.0], [GENIS3, 2.0]]
H.jest(ED, "elL", T_TAB - 0.22, H.GEVSEK_L, TAB_EL, sure=0.2, hazirlik=0.05)            # tabelaya fiske: KAPALI
H.jest(ED, "elL", T_TAB + 0.12, TAB_EL, H.GEVSEK_L, sure=0.3)
H.jest(ED, "elR", KEY1 - 0.4, H.GEVSEK_R, KEY, sure=0.3)                              # anahtar (sağ el)
H.anahtar(ED, "elR", KEY1 + 0.15, KEY[0] - 6, KEY[1] - 4)
H.jest(ED, "elR", KEY1 + 0.45, (KEY[0] - 6, KEY[1] - 4), H.GEVSEK_R, sure=0.3)
for tc in (KEY1 + 1.1, KEY1 + 1.38):                                                    # el çırpar: iş bitti
    H.anahtar(ED, "elL", tc - 0.12, -95, -520); H.anahtar(ED, "elR", tc - 0.12, 95, -520)
    H.anahtar(ED, "elL", tc, -32, -522); H.anahtar(ED, "elR", tc, 32, -518)
H.jest(ED, "elL", KEY1 + 1.55, (-32, -522), H.GEVSEK_L, sure=0.3)
H.jest(ED, "elR", KEY1 + 1.55, (32, -518), H.GEVSEK_R, sure=0.3)
H.jest(ED, "elR", KEY2 - 0.35, H.GEVSEK_R, KEY, sure=0.3)                             # anahtarı çevirip TUTAR
H.anahtar(ED, "elR", KEY2 + 0.12, KEY[0] - 6, KEY[1] - 4)
H.anahtar(ED, "elR", BIRAK, KEY[0] - 6, KEY[1] - 4)
H.jest(ED, "elR", BIRAK + 0.05, (KEY[0] - 6, KEY[1] - 4), H.GEVSEK_R, sure=0.4)
H.jest(ED, "elL", YAKIN1 + 0.9, H.GEVSEK_L, (-118, -470), sure=0.25)                  # yumruk sıkılır
H.jest(ED, "elL", GENIS2 + 0.2, (-118, -470), H.GEVSEK_L, sure=0.3)
ED["elPozR"] = [[0, "acik"], [KEY1 - 0.2, "tut"], [KEY1 + 0.5, "acik"], [KEY2 - 0.15, "tut"], [BIRAK, "acik"]]
ED["elPozL"] = [[0, "acik"], [YAKIN1 + 0.95, "tut"], [GENIS2 + 0.3, "acik"]]
ED["egil"] = [[0, 0], [BIRAK + 0.2, 0], [BIRAK + 0.5, 4], [GENIS3 + 0.5, 4], [GENIS3 + 0.9, 0]]
H.bitir(ED)
_y = d(0.6, 4.95)
H.anahtar(ED, "yer", T_SON_DIS - 0.004, *_y)
H.anahtar(ED, "yer", T_SON_DIS, _y[0], _y[1], 0)          # son dış planda Ece içeride (görünmez)
H.bitir(ED)
remap(soluk)
remap(uyur)
uyur["tilt"] = [[0, 6], [G0, 6], [G0 + 0.8, 10], [G0 + 1.5, 6]]       # el sallanırken başı uykuda hafifçe düşer

# ================= MAVİ CÜCE (v2 zamanlarıyla, S ile kaydırılır) =================
C2 = (0.98, 0.3)
CW2 = [[O_CUCE2, *C2, 0, 0, 0, 0, 0.95], [38.85, *C2, 0, 0, 0, 0.4, 0.95], [39.15, *C2, 0, 0, 0, 0, 0.95], [39.35, *C2, -0.8, 0, 0, 0, 0.95],
       [39.5, 1.1, -0.15, 0, 0, 0, 0, 0.5], [39.6, 1.15, -0.45, 0, 0, 0, 0, 0], [39.7, 1.2, -0.5, 0, 0, 1, 0, 0], [41.4, 3.55, -1.35, 0, 0, 1, 0, 0]]
CUCE2 = {"v": 2, "w": CW2, "kol": [[0, "yan"], [38.8, "uzan"], [39.2, "yan"], [39.65, "uzan"]], "yon": [[0, 1], [39.6, 1], [39.7, -1]],
         "bit": 41.45}
POSET = [[39.6, 1.0, -0.45, 1], [39.7, 1.0, -0.42, 1]] + [[R3(39.7 + (41.4 - 39.7) * u + 0.12), round(1.2 + 2.35 * u - 0.38, 3), round(-0.5 - 0.85 * u + 0.12, 3), 1]
                                                          for u in (0.25, 0.5, 0.75, 1.0)] + [[41.45, 3.2, -1.25, 0]]

remap(CUCE2)
POSET = [[S(r[0])] + r[1:] for r in POSET]
CUCE2["w"] = [[S(r[0])] + r[1:] for r in CUCE2["w"]] if CUCE2["w"][0][0] == O_CUCE2 else CUCE2["w"]

# ================= TEZGÂH ÜSTÜ + KASA =================
ESYA = [{"t0": 29.95, "t1": O_UYUR, "tur": "sakiz", "X": 0.74, "Z": 0.1, "r": 8},
        {"t0": 30.35, "t1": 32.42, "tur": "altin", "X": 0.78, "Z": 0.14},
        {"t0": 33.9, "tur": "altin", "X": 0.42, "Z": 0.3}]
ESYA += [{"t0": td + 0.02, "tur": "deste", "X": 0.7 + dx, "Z": 0.13 + dz, "r": r} for td, dx, dz, r in ((36.2, 0.0, 0.0, -6), (36.55, -0.12, 0.05, 9), (36.9, 0.06, 0.07, -2))]
ESYA += [{"t0": O_CUCE2, "t1": 39.6, "tur": "cips", "X": 0.3, "Z": 0.32}, {"t0": 39.05, "tur": "kulce", "X": 0.86, "Z": 0.22, "r": -8}]
for e in ESYA:
    e["t0"] = S(e["t0"])
    if "t1" in e:
        e["t1"] = S(e["t1"])
KASA = [[0, 0], [S(30.35), 0], [S(30.4), 4250], [S(37.7), 4250], [S(38.2), 354250], [S(41.7), 354250], [S(42.3), 3104250]]
SAAT = [[0, "20:58"], [T_SOLUK, "23:47"], [S(O_UYUR), "01:12"], [S(O_CUCE2), "02:36"]]
KAPI = [[0, 0], [4.85, 0], [5.3, 0.85], [T_SOLUK - 0.004, 0.85], [T_SOLUK, 0.85]] + \
       [[S(t), v] for t, v in ((26.9, 0.85), (27.6, 0), (33.0, 0), (33.5, 0.9), (O_UYUR - 0.004, 0.9), (O_UYUR, 0), (37.6, 0), (38.0, 0.9),
                               (O_CUCE2 - 0.004, 0.9), (O_CUCE2, 0), (40.9, 0), (41.35, 0.6), (42.4, 0.6), (43.0, 0))]
DEPOKOL = [[0, 0], [0.55, 0], [0.65, 0.7], [0.8, 0.1], [0.95, 0.8], [1.15, 0], [1.95, 0], [2.05, 0.75], [2.2, 0.1], [2.35, 0.85], [2.6, 0]]
# dış: kepenk (0 yukarı .. 1 yerde), sarsıntı, anahtar, neon, kapı tabelası (1 = dışa AÇIK)
KEPD = [[0, 0], [KEP_IN1, 0], [KEP_IN1 + 2.0, 1], [TERS, 1], [TERS + 1.5, 0], [KEY2 + 0.15, 0], [YARI, 0.5], [BIRAK + 0.1, 0.5], [BIRAK + 0.8, 0]]
SARS = [[0, 0], [KEP_IN1, 0.3], [KEP_IN1 + 2.0, 0.3], [KEP_IN1 + 2.05, 0], [TERS - 0.05, 0], [TERS, 1], [TERS + 0.15, 0.3], [TERS + 1.5, 0.3],
        [TERS + 1.55, 0], [KEY2 + 0.15, 0.3], [YARI, 0.3], [YARI + 0.02, 1], [YARI + 0.4, 0.6], [BIRAK + 0.1, 0.6], [BIRAK + 0.15, 0.3], [BIRAK + 0.8, 0.3],
        [BIRAK + 0.85, 0]]
ANH = [[0, 0], [KEY1 - 0.05, 0], [KEY1 + 0.12, 1], [KEY1 + 0.45, 1], [KEY1 + 0.55, 0], [KEY2 - 0.05, 0], [KEY2 + 0.12, 1], [BIRAK, 1], [BIRAK + 0.1, 0]]
NEON = [[0, 1], [KEY1 + 0.1, 1], [KEY1 + 0.14, 0], [KEY1 + 0.2, 1], [KEY1 + 0.26, 0], [TERS + 1.5, 0], [TERS + 1.54, 1], [TERS + 1.6, 0], [TERS + 1.7, 1],
        [KEY2 + 0.15, 1], [KEY2 + 0.19, 0], [BIRAK + 0.85, 0], [BIRAK + 0.9, 1]]
TABD = [[0, 1], [T_TAB, 1], [T_TAB + 0.35, 0], [INS2 + 0.1, 0], [INS2 + 0.5, 1]]
MKAPI = [[0, 1], [T_DIS + 0.5, 1], [T_DIS + 0.9, 0], [T_SOLUK - 0.9, 0], [T_SOLUK - 0.5, 1], [T_SON_DIS - 0.004, 1], [T_SON_DIS, 0]]
W_D, W_D2 = (640, 1120, 1.5), (640, 1110, 1.58)
y1 = d(*P_SAG); yk = d(*P_KUTU)
C_SAG = (y1[0], round(y1[1] - y1[2] * 0.92 + 120, 1))
C_KUTU = (round(yk[0] - 10, 1), round(yk[1] - yk[2] * 0.92 + 120, 1))
CAM_DIS = [[T_DIS, *W_D], [YAKIN1 - 0.004, *W_D2], [YAKIN1, *C_SAG, 2.6], [GENIS2 - 0.004, C_SAG[0], C_SAG[1] - 10, 2.75],
           [GENIS2, *W_D], [INS1 - 0.004, *W_D2], [YAKIN2, *C_KUTU, 2.6], [INS2 - 0.004, C_KUTU[0], C_KUTU[1] - 10, 2.75],
           [GENIS3, *W_D], [T_SOLUK - 0.004, *W_D2], [T_SON_DIS, 540, 1060, 1.15], [SON, 540, 1050, 1.25]]
ORTAK = {"kurgu": KURGU,
         "cam": {"yan": [[0, 540, 960, 1.0]], "marketDis13": CAM_DIS,
                 "p5soz": [[SOZ, 540, 980, 1.0], [YAKIN2, 540, 1010, 1.07]],
                 "p5tabela": [[INS1, 540, 900, 1.0], [SOZ - 0.004, 540, 890, 1.05], [INS2, 540, 900, 1.0], [GENIS3, 540, 880, 1.06]],
                 "p5kasa": [[S(37.5), 540, 880, 1.0], [S(O_CUCE2) - 0.004, 540, 870, 1.05], [S(41.6), 540, 880, 1.03], [S(42.4) - 0.004, 540, 860, 1.12]]},
         "titre": {"p5soz": 0.4, "p5kasa": 0.5, "p5tabela": 0.6, "marketDis13": 0.6}, "yanKam": YK,
         "kar": {"yan": {"ece": ece, "soluk": soluk, "uyur": uyur}, "marketDis13": {"ece": ED}},
         "cuceler": [CUCE2], "sabriEsya": 1, "p5": 1, "kepenkYok": 1, "dugme": [[0, 0]],
         "tabela": [[0, 1], [T_TAB, 1], [T_TAB + 0.3, 0], [INS2 + 0.1, 0], [INS2 + 0.5, 1]],
         "tabelaSal": [[0, 0], [INS2 + 0.5, 0], [INS2 + 0.65, 12], [INS2 + 0.85, -8], [INS2 + 1.0, 5], [INS2 + 1.1, 0]],
         "cuceDis": [[0, 0], [INS2 - 0.004, 0.6], [INS2 + 0.2, 1.0], [INS2 + 0.8, 1.0], [INS2 + 1.0, 0.7]],
         "cerDis": [[0, 0], [INS1 + 0.15, 0], [INS1 + 0.55, 1], [INS2 - 0.1, 1], [INS2 - 0.096, 0]],
         "kepUst": [[0, 0], [INS1 - 0.004, 0], [INS1, 1090], [SOZ, 1090], [SOZ + 0.004, 0]],
         "cerceve": [[0, 0], [SOZ, 0.35]], "parmak": [[0, 0], [SOZ + 0.3, 0], [SOZ + 0.45, 1], [SOZ + 1.9, 1], [SOZ + 2.1, 0]],
         "esya": ESYA, "kasa": KASA, "kasaSatir": [[0, "NAKİT"], [S(41.4), "ALTIN KÜLÇE"]], "poset": POSET,
         "depo": [[0, 0]], "depoKol": DEPOKOL, "depoIcKara": [[0, 1]], "saat": SAAT, "flor": [[0, 1]], "kapi": KAPI,
         "mkapi": MKAPI, "disFlor": [[0, 1]], "kepenkDis": KEPD, "kepSarsDis": SARS, "anahtar": ANH, "neon": NEON, "tabelaDis": TABD}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


def Eo(t, isim, vol=0.5, **kw):
    """v2 zamanıyla yazılmış iç efekt."""
    return E(S(t), isim, vol, **kw)


SFX = [E(0, "ortam/b8_floresan", 0.035, sure=SON, zarf=[[0, 1], [T_DIS - 0.01, 1], [T_DIS, 0], [T_SOLUK - 0.01, 0], [T_SOLUK, 1], [T_SON_DIS - 0.01, 1], [T_SON_DIS, 0]]),
       E(0, "ortam/yagmur", 0.07, sure=SON, zarf=[[0, 0], [T_DIS - 0.01, 0], [T_DIS, 1], [SOZ, 1], [SOZ + 0.01, 0.5], [YAKIN2, 0.5], [YAKIN2 + 0.01, 1],
                                                [T_SOLUK - 0.01, 1], [T_SOLUK, 0.12], [T_SON_DIS - 0.01, 0.12], [T_SON_DIS, 1]]),
       E(0, "ortam/sehir_gece", 0.035, sure=SON, zarf=[[0, 0], [T_DIS - 0.01, 0], [T_DIS, 1], [T_SOLUK - 0.01, 1], [T_SOLUK, 0], [T_SON_DIS - 0.01, 0], [T_SON_DIS, 1]]),
       # A: depo kolu iki kez takırdar; geri geri adımlar; otomatik kapı
       E(0.55, "b13_depo_kol", 0.45), E(1.95, "b13_depo_kol", 0.6), E(2.95, "b13_fayans_adim", 0.18, sure=0.85), E(4.3, "b13_fayans_adim", 0.24, sure=1.2),
       E(4.95, "b13_otokapi", 0.32),
       # B: dış
       E(T_TAB - 0.02, "b8_kagit_tezgah", 0.35, sure=0.4), E(KEY1, "el_anahtar_kap", 0.5), E(KEY1 + 0.1, "b13_neon", 0.25, sure=0.35),
       E(KEP_IN1, "el_kepenk", 0.55, sure=2.0), E(KEY1 + 1.1, "b10_cirpin", 0.3, sure=0.45),
       E(TERS - 0.12, "asansor_ding", 0.28, sure=1.0), E(TERS, "el_kepenk_acilma", 0.5, sure=1.6), E(TERS + 1.5, "b13_neon", 0.3, sure=1.0),
       E(KEY2, "el_anahtar_kap", 0.55), E(KEY2 + 0.19, "b13_neon", 0.2, sure=0.3), E(KEY2 + 0.15, "el_kepenk", 0.55, sure=1.15),
       E(YARI - 0.05, "b13_kepenk_zorla", 0.55), E(INS1 + 0.9, "b13_kepenk_zorla", 0.28, sure=1.2),
       E(INS1 + 0.6, "b13_porselen_tik", 0.45), E(INS1 + 0.8, "b13_porselen_tik", 0.4),
       E(SOZ + 0.45, "b13_porselen_tik", 0.4), E(SOZ + 0.75, "b13_porselen_tik", 0.4), E(YAKIN2 + 0.25, "el_yutkunma", 0.5),
       E(BIRAK, "el_anahtar_kap", 0.35), E(BIRAK + 0.1, "el_kepenk_acilma", 0.42, sure=0.8), E(BIRAK + 0.85, "b13_neon", 0.25, sure=1.0),
       E(INS2 + 0.05, "b13_porselen_tik", 0.35), E(INS2 + 0.1, "b8_kagit_tezgah", 0.3, sure=0.45),
       E(T_SOLUK - 0.6, "b13_otokapi", 0.28),
       # C: gece müşterileri (v2 zamanları)
       Eo(26.25, "b13_fayans_adim", 0.22, sure=3.2), Eo(29.95, "b9_kibar_tik", 0.25), Eo(30.35, "b13_altin", 0.5),
       Eo(32.3, "b13_fayans_adim", 0.18, sure=1.5), Eo(O_UYUR, "b13_surunen_adim", 0.25, sure=1.6),
       Eo(36.2, "el_deste_kapma", 0.45), Eo(36.55, "el_deste_kapma", 0.42), Eo(36.9, "el_deste_kapma", 0.45), Eo(37.75, "el_kaching", 0.45),
       *[E(S(O_CUCE2) + 0.05 + sum(0.17 - j * 0.008 for j in range(i)), "barkod_bip", 0.28) for i in range(8)],
       Eo(39.05, "b13_porselen_tik", 0.35), Eo(39.08, "b13_altin", 0.22),
       Eo(39.65, "b10e_poset", 0.4), Eo(39.7, "b10e_cuce_adim", 0.3, sure=1.65), Eo(42.25, "el_kaching", 0.5),
       E(T_SON_DIS, "b13_neon", 0.18, sure=2.0)]


def gorunum(t):
    v = KURGU[0][1]
    for t0, g in KURGU:
        if t0 <= t + 1e-6:
            v = g
    return v


def ins(t0, dur):
    tur = "b13_wc" if gorunum(t0) == "marketDis13" else "b8_market"     # dış cephe b13 eklentisinde, iç + yakın planlar yan dünyasında
    return {"type": "insert", "dur": dur, "kind": tur, "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    for q in (ece, soluk, uyur, ED):
        q.pop("_boy", None)
    for ad, q in (("ED", ED),):
        H.hiz_kontrol(q, ad)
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
    print("T_DIS", T_DIS, "T_TAB", T_TAB, "KEY1", R3(KEY1), "TERS", R3(TERS), "YAKIN1", YAKIN1, "GENIS2", GENIS2, "KEY2", KEY2, "INS1", INS1, "SOZ", SOZ,
          "YAKIN2", YAKIN2, "INS2", INS2, "GENIS3", GENIS3, "T_SOLUK", T_SOLUK, "T_SON_DIS", T_SON_DIS)
