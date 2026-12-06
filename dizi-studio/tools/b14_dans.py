"""7/24 Bölüm 13 (dosyalar 724-14-*): Ece ayna karşısında dans (deneme v2). Kamera = ayna.
Referans: kullanıcının "snap dance" kaydı, 0,10 sn aralıkla incelendi (docs/diziler/724/b13-dans-analizi.md). 143 BPM.
v2 (kullanıcı: "bazı yerlerde soft bazı yerlerde vuruş yapıyor; vuruşları sadece kolla değil, kol yukarıdayken kalçayla da vuruyor"):
kalça = olay listesi (YUMUŞAK: sinüs geçiş / SERT: 0,06 sn'de vurur, tutar); gövde kalçaya karşı eğilir (omuzlar ters yöne),
sert vuruşlarda çökme + ezilme + kol sıçraması. Şarkı videoya gömülmez (telif); zamanlar referansla birebir.
"""
import json
import math
import os

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = "724-14-dans"
FPS = 30
SON = 6.3
P = 60 / 143.55


def R3(x):
    return round(x, 3)


def sst(a, b, t):
    u = min(1, max(0, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


# ---------------- KALÇA (ekran x kayması, px; + = ekranın sağı). (zaman, hedef, tür) ; S = sert vuruş, Y = yumuşak
KALCA = [(0.0, -10, "Y"), (0.35, 16, "Y"), (0.55, -18, "S"), (0.75, 18, "S"), (0.95, -6, "Y"), (1.1, -22, "S"), (1.35, -14, "Y"),
         (1.65, -10, "Y"), (1.95, 4, "Y"), (2.2, 12, "Y"), (2.45, 0, "Y"), (2.68, -24, "S"), (3.16, 26, "S"), (3.55, -26, "S"),
         (3.92, 10, "Y"), (4.1, -8, "S"), (4.45, 12, "Y"), (4.83, -14, "S"), (5.25, 14, "S"), (5.67, -12, "S"), (6.0, 0, "Y")]
# havadaki el: 4 belirgin vuruş, içten dışa (kullanıcı: "soldan sağa yani içten dışa vurmalı 4 kere belirgin şekilde"); atımlarda
KOLVUR = [round(3.16 + k * P, 3) for k in (-1, 0, 1, 2)]      # 2.742, 3.16, 3.578, 3.997
SERT = [t for t, _, k in KALCA if k == "S"] + [1.42, 1.62, 1.82] + [v for v in KOLVUR if v not in (3.16,)]


def kalca(t):
    for (t0, x0, _), (t1, x1, k1) in zip(KALCA[:-1], KALCA[1:]):
        if t0 <= t < t1:
            if k1 == "S":                       # vuruşa kadar bekle, son 0,06 sn'de vur
                return x0 + (x1 - x0) * sst(t1 - 0.06, t1, t)
            return x0 + (x1 - x0) * sst(t0, t1, t)
    return KALCA[-1][1] if t >= KALCA[-1][0] else KALCA[0][1]


def darbe(t):
    v = 0
    for s in SERT:
        if s <= t < s + 0.45:
            v = max(v, math.exp(-(t - s) / 0.11))
    return v


# ---------------- KOLLAR (rig birimi, ayak noktasına göre; elL ekranın solu)
BEL_L, BEL_R = (-118, -472), (118, -472)
SEG = [(0.00, BEL_L, (150, -790), "tut", "acik"),        # el yüz yanında sallanır
       (0.30, BEL_L, BEL_R, "tut", "tut"),                # eller belde
       (1.00, (-205, -430), (205, -430), "acik", "acik"),  # kırbaç: kollar gevşek aşağı-dışa, saç savrulur
       (1.30, (-30, -560), (30, -560), "acik", "acik"),   # öne uzanır, önde (göğüs hizasında) şaklatır
       (1.90, (-150, -650), (150, -650), "acik", "acik"),  # jazz hands (yükselir)
       (2.50, BEL_L, (150, -700), "tut", "acik"),         # hazırlık: kol kalkmaya başlar
       (2.62, BEL_L, (236, -800), "tut", "isaret"),       # SERT: kol yukarı; 4 vuruş kol() içinde (çıkış dış konumdan)
       (4.05, BEL_L, (150, -640), "tut", "acik"),         # 4. vuruştan sonra kol iner
       (4.16, (-150, -830), (150, -830), "acik", "acik"),  # eller başın yanında, baş geride
       (4.48, (-110, -600), (110, -600), "acik", "acik"),  # göğüste gevşek bilek çırpma
       (5.78, BEL_L, BEL_R, "tut", "tut")]
GECIS = {2.62: 0.07, 4.05: 0.16}
ALKIS = [1.42, 1.62, 1.82]                                  # şaklatma anları (vuruş + yarım vuruş)                                       # sert geçişler


def kol(t):
    i = max(j for j, s in enumerate(SEG) if s[0] <= t)
    a = SEG[i]
    g = GECIS.get(a[0], 0.12)
    if i > 0 and t < a[0] + g:
        p = SEG[i - 1]
        u = sst(a[0], a[0] + g, t)
        L = [p[1][k] + (a[1][k] - p[1][k]) * u for k in (0, 1)]
        Rr = [p[2][k] + (a[2][k] - p[2][k]) * u for k in (0, 1)]
    else:
        L, Rr = list(a[1]), list(a[2])
    s, d = a[0], darbe(t)
    if s == 0.00:
        Rr[0] += 20 * math.sin(t * 2 * math.pi * 5)
    elif s == 1.30:                                        # öne uzanıp şaklatma: eller açılır, vuruşta "şak" diye birleşir
        ac = 1.0
        for c in ALKIS:
            if c - 0.14 <= t < c:
                ac = 1 - sst(c - 0.06, c, t)            # son 0,06 sn'de sert kapanış
            elif c <= t < c + 0.08:
                ac = 0.0
            elif c + 0.08 <= t < c + 0.2:
                ac = sst(c + 0.08, c + 0.2, t)
        L[0] -= 70 * ac
        Rr[0] += 70 * ac
        L[1] -= 30 * (1 - ac)
        Rr[1] -= 30 * (1 - ac)
    elif s == 1.90:                                        # jazz: açılarak yükselir + titrer
        up = sst(1.9, 2.4, t)
        L[0] -= 30 * up
        Rr[0] += 30 * up
        L[1] -= 110 * up
        Rr[1] -= 110 * up
        L[1] += 9 * math.sin(t * 2 * math.pi * 12)
        Rr[1] += 9 * math.sin(t * 2 * math.pi * 12 + 1)
    elif s == 2.62:                                        # kalkık kol: içte (başın üstü) bekler, vuruşta 0,06 sn'de dışa çapraz fırlar
        ICI, DIS = (76, -868), (262, -772)
        dis = 0.0
        for h in KOLVUR:
            if h - 0.06 <= t < h:
                dis = max(dis, sst(h - 0.06, h, t))
            elif h <= t < h + 0.13:
                dis = 1.0                                          # vuruşta tutar (net okunur)
            elif h + 0.13 <= t < h + 0.34:
                dis = max(dis, 1 - sst(h + 0.13, h + 0.34, t))   # yumuşakça içe döner
        geri = math.exp(-max(0.0, t - max([h for h in KOLVUR if h <= t] or [-9])) / 0.05) if t >= KOLVUR[0] else 0
        Rr = [ICI[0] + (DIS[0] - ICI[0]) * dis + 10 * geri, ICI[1] + (DIS[1] - ICI[1]) * dis + 6 * geri]   # vuruşta küçük sekme
        if t < 2.69:                                       # kalkış: önceki pozdan sert ama kesintisiz
            u = sst(2.62, 2.69, t)
            Rr = [150 + (Rr[0] - 150) * u, -700 + (Rr[1] + 700) * u]
    elif s == 3.95:
        L[0] -= 12 * math.sin(t * 2 * math.pi * 8)
        Rr[0] += 12 * math.sin(t * 2 * math.pi * 8)
    elif s == 4.48:                                        # bilek çırpma: iki el karşılıklı fazda, yarım vuruşta
        L[1] += 34 * math.sin((t - 4.48) * 2 * math.pi / (P / 2))
        Rr[1] += 34 * math.sin((t - 4.48) * 2 * math.pi / (P / 2) + math.pi)
        L[1] -= 20 * d
        Rr[1] -= 20 * d
    return [round(v, 1) for v in L], [round(v, 1) for v in Rr], a[3], a[4]


# ---------------- KARMA (kullanıcı: "bunun belden altını, öncekinin belden üstünü al"): kalça kayması, zıplama ve bacaklar
# MediaPipe iskeletinden; kollar, eller, alkış, baş ve gövde elle yapılan sürümden (gövde yeni kalçaya karşı eğilir).
KARMA = os.environ.get("DANS_MP", "karma") == "karma"
if KARMA:
    import sys
    sys.path.insert(0, os.path.join(K, "tools"))
    from poz_aktar import aktar, oku
    MK = aktar(oku(os.path.join(K, "public/dans/snap_ref1.json")))

    def mk(ad, t):
        T = MK["t"]
        if t >= T[-1]:
            return MK[ad][-1] * (1 - sst(T[-1], T[-1] + 0.3, t))      # referans bitince yumuşakça ortaya döner
        j = max(0, min(len(T) - 2, next((i for i in range(len(T)) if T[i] > t), len(T)) - 1))
        u = (t - T[j]) / max(1e-6, T[j + 1] - T[j])
        return MK[ad][j] + (MK[ad][j + 1] - MK[ad][j]) * max(0, min(1, u))
YER, EGIL, TILT, OMUZ, BAK, ELL, ELR, EZ, POZL, POZR, BACAK = [], [], [], [], [], [], [], [], [], [], []
for n in range(int(SON * FPS) + 1):
    t = n / FPS
    hx = kalca(t) if not KARMA else 2.4 * 1.5 * mk("hx", t)     # px; çizgide okunsun diye abartılı
    d = darbe(t)
    # hafif yaylanma her vuruşta (yumuşak), sert vuruşta derin çökme
    ritim = 0
    for k in range(-8, 8):
        b = 3.16 + k * P
        if b <= t < b + 0.3:
            ritim = max(ritim, math.exp(-(t - b) / 0.1))
    one = sst(1.25, 1.4, t) * (1 - sst(1.85, 2.0, t))      # öne uzanma
    y = 1840 + 5 * ritim + 12 * d + 60 * one
    if KARMA:
        y = 1840 + 0.8 * 1.5 * mk("dy", t) + 6 * d + 60 * one      # zıplama referanstan, vuruş çökmesi hafif
    YER.append([R3(t), round(540 + hx, 1), round(y, 1), round(1500 + 90 * one)])
    # ağırlık aktarımı: kalça kayarken ayaklar yerde kalır (bacaklar kalçadan döner), yük almayan bacak dışa açılır
    a = math.degrees(math.atan2(hx / 1.5, 350))
    serbestL = 4 * sst(4, 18, hx)                          # yük sağdaysa sol bacak serbest
    serbestR = -4 * sst(4, 18, -hx)
    if KARMA:
        BACAK.append([R3(t), round(mk("bL", t), 2), round(mk("bR", t), 2)])
    else:
        BACAK.append([R3(t), round(a + serbestL, 2), round(a + serbestR, 2)])
    # gövde kalçaya karşı eğilir: kalça sola giderken omuzlar sağa (egil + = saat yönü)
    eg = 0.24 * hx
    if 1.0 <= t < 1.4:
        eg += -4 * math.sin((t - 1.0) / 0.4 * math.pi)     # kırbaç: gövde sola savrulur
    EGIL.append([R3(t), round(eg, 2)])
    tl = -0.18 * hx + 4 * math.sin(2 * math.pi * t / (2 * P)) + (-12 if 3.97 <= t < 4.45 else 0) + (6 if 1.3 <= t < 1.85 else 0)
    # baş kırbacı: hızlı bir yana savrulur, geri gelir (saç momentumla peşinden)
    for k0, gen in ((1.02, -22), (4.0, 18)):
        if k0 <= t < k0 + 0.42:
            u = (t - k0) / 0.42
            tl += gen * math.sin(u * math.pi) * (1 - 0.3 * u)
    TILT.append([R3(t), round(tl, 2)])
    OMUZ.append([R3(t), round(-0.5 * ritim - 0.9 * d, 3)])
    EZ.append([R3(t), round(0.02 * ritim + 0.05 * d, 4)])
    by = -0.25 if 3.97 <= t < 4.45 else (0.05 + 0.25 * one)
    BAK.append([R3(t), round(-0.004 * hx, 3), by, round(-0.003 * hx, 3)])
    L, Rr, pl, pr = kol(t)
    ELL.append([R3(t), *L])
    ELR.append([R3(t), *Rr])
    if not POZL or POZL[-1][1] != pl:
        POZL.append([R3(t), pl])
    if not POZR or POZR[-1][1] != pr:
        POZR.append([R3(t), pr])

def _segd(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    u = max(0, min(1, ((px - ax) * vx + (py - ay) * vy) / max(1e-6, vx * vx + vy * vy)))
    return math.hypot(ax + u * vx - px, ay + u * vy - py)


def bas_payi(yan, a1, r1, a2, r2, bas=(0, -772), R=112):
    """Çizgi karakterin başı gerçek insandan büyük: yukarı kalkan kol yüzün üstünden geçmesin, kol omuzdan dışa açılır."""
    ox, oy = (-72 if yan == "L" else 72), -628
    yon = -1 if yan == "L" else 1
    for _ in range(40):
        ex, ey = ox + math.cos(math.radians(a1)) * 140 * r1, oy + math.sin(math.radians(a1)) * 140 * r1
        hx, hy = ex + math.cos(math.radians(a2)) * 124 * r2, ey + math.sin(math.radians(a2)) * 124 * r2
        if min(_segd(*bas, ox, oy, ex, ey), _segd(*bas, ex, ey, hx, hy)) >= R:
            break
        a1 += 2 * yon
        a2 += 2 * yon
    # dar omuzlu rigde dirsek göbeğin üstüne geçmesin: el gerçek yerinde kalır, dirsek dışa kırılır (ele bel)
    ex = ox + math.cos(math.radians(a1)) * 140 * r1
    ey = oy + math.sin(math.radians(a1)) * 140 * r1
    if ey > oy and (ex > -78 if yan == "L" else ex < 78):
        hx = ex + math.cos(math.radians(a2)) * 124 * r2
        hy = ey + math.sin(math.radians(a2)) * 124 * r2
        d = max(30.0, min(262.0, math.hypot(hx - ox, hy - oy)))
        ah = math.atan2(hy - oy, hx - ox)
        al = math.acos(max(-1, min(1, (140 ** 2 + d * d - 124 ** 2) / (2 * 140 * d))))
        c = [ah + al, ah - al]
        ac = min(c, key=lambda u: math.cos(u)) if yan == "L" else max(c, key=lambda u: math.cos(u))
        ex, ey = ox + 140 * math.cos(ac), oy + 140 * math.sin(ac)
        hx, hy = ox + d * math.cos(ah), oy + d * math.sin(ah)
        a1 = math.degrees(ac)
        a2 = math.degrees(math.atan2(hy - ey, hx - ex))
        return a1, a2, 1.0, 1.0
    return a1, a2, r1, r2


# ---------------- MediaPipe aktarımı (kullanıcı: "MediaPipe ile yap"): gövde/baş/bacak/kol referans iskeletten, kare kare
MP = os.environ.get("DANS_MP", "karma") == "tam"
if MP:
    import sys
    sys.path.insert(0, os.path.join(K, "tools"))
    from poz_aktar import aktar, oku
    M = aktar(oku(os.path.join(K, "public/dans/snap_ref1.json")))
    SON = round(M["t"][-1], 2)
    GX = 2.4                                   # kalça salınımı çizgi stilde okunsun diye abartılır
    YER, EGIL, TILT, BAK, BACAK, KOLL, KOLR, OMUZ = [], [], [], [], [], [], [], []
    for i, t in enumerate(M["t"]):
        eg = 1.0 * M["egil"][i]
        hxr = GX * M["hx"][i]
        one = M["one"][i]
        S_ = 1.5
        YER.append([R3(t), round(540 + (hxr - 470 * math.sin(math.radians(eg))) * S_, 1), round(1840 + 0.8 * M["dy"][i] * S_ + 60 * one, 1), round(1500 + 90 * one)])
        EGIL.append([R3(t), round(eg, 2)])
        TILT.append([R3(t), round(M["tilt"][i] - 2.6, 2)])
        BAK.append([R3(t), round(max(-0.3, min(0.3, 1.6 * M["bakx"][i])), 3), round(0.05 - 1.5 * (M["baky"][i] + 0.07), 3), round(-0.004 * hxr, 3)])
        BACAK.append([R3(t), round(M["bL"][i], 2), round(M["bR"][i], 2)])
        for yan, liste in (("L", KOLL), ("R", KOLR)):
            a1, r1, a2, r2 = (M[k + yan][i] for k in ("a1", "r1", "a2", "r2"))
            a1, a2, r1, r2 = bas_payi(yan, a1, r1, a2, r2)
            liste.append([R3(t), round(a1, 2), round(r1, 3), round(a2, 2), round(r2, 3)])
        OMUZ.append([R3(t), round(-3 * M["omuz"][i], 3)])
    # açı sürekliliği: 360 sarması açılır, kare başına en fazla 36° (vuruş 2 karede biter, mod geçişi sıçramaz)
    for liste in (KOLL, KOLR):
        for k in (1, 3):
            for j in range(1, len(liste)):
                v, p = liste[j][k], liste[j - 1][k]
                while v - p > 180:
                    v -= 360
                while v - p < -180:
                    v += 360
                liste[j][k] = round(p + max(-36, min(36, v - p)), 2)

ECE = {"id": "ece_badi_b13", "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]], "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.3,
       "sacGuc": 2.4, "sacSert": 38, "sacSonum": 4.5, "sacDalga": [[0, 0.5]],   # momentumlu saç: gevşek yay, geç gelir, sallanıp oturur
       "yer": YER, "bacakRot": BACAK, "egil": EGIL, "tilt": TILT, "omuzDus": OMUZ, "bak": BAK, "elL": ELL, "elR": ELR, "elPozL": POZL, "elPozR": POZR, "ezil": EZ,
       "duygu": [[0, "mutlu"], [1.3, "gulen"], [1.9, "mutlu"], [3.95, "gulen"], [4.5, "mutlu"]],
       "agzi": [[0.0, 0.3], [2.0, 2.45], [4.0, 4.35]], "nefes": [[0, 1.6]],
       "gozKis": [[0, 0, 0], [1.3, 0.35, 0.35], [1.85, 0, 0], [3.97, 0.45, 0.45], [4.45, 0, 0]]}
if MP:
    ECE.update({"yer": YER, "egil": EGIL, "tilt": TILT, "bak": BAK, "bacakRot": BACAK, "kolAciL": KOLL, "kolAciR": KOLR, "omuzDus": OMUZ})
# ---------------- SON SAHNE (kullanıcı metni aynen, bolumler.md "Bölüm 13"): kapı açılır, anne; Ece yakalanır, panik.
# Görsel ayrıntılar (görüntü yönetmeni): anne kapıyı Ece fark etmeden açar (izleyici önce görür); koridorun soğuk floresanı odanın
# gün batımına karşı; Ece pozunu bitirip kendine gülümserken gözü aynada anneye takılır, gülüşü yavaşça söner, omuzlar kalkar, eller
# göğse; gövde donar ama saç savrulmasını bitirir. Anne kapı kolunu bırakmaz, diğer eli belde, tek yavaş göz kırpma.
DANS_SON = SON
KAPI_TIK, KAPI_AC0, KAPI_AC1 = 4.6, 4.75, 5.55
FARK = 6.4                                    # Ece anneyi aynada görür
VF = 2 / 30                                    # replik vuruşu başlar, ses 2 kare sonra (motor düzeni)
MS = json.load(open(f"{K}/public/voice/724-14-ses/manifest.json"))
TAKE = {"A": dict(MS["A_02"]), "E": dict(MS["A_04"])}   # A_01 Whisper'da "maf" -> A_02; Ece A_04 (A_03'ün başında 1 sn gülüş, tempo)
A1, A1D = 6.95, float(TAKE["A"]["duration"])    # anne: "Napıyon mal."
E1 = round(A1 + A1D + 0.22, 3)                  # Ece: "Ne kadar ayıp sultanım, dans ediyorum, katıl bana!"
E1D = float(TAKE["E"]["duration"])
KATIL = round(E1 + [w["start"] for w in TAKE["E"]["words"] if w["w"].startswith("katıl")][0] - 0.06, 3)
KATIL_SUR = 6 * P                              # "katıl bana" hareketi: 6 vuruş (~2,5 sn), şarkının atım ızgarasında
SON = round(max(E1 + E1D + 0.6, KATIL + KATIL_SUR + 0.3), 2)


def ek(liste, *kareler):
    liste.extend([[R3(k[0])] + list(k[1:]) for k in kareler])


son = lambda L: L[-1][1:]
ek(ELL, (FARK + 0.08, *son(ELL)), (FARK + 0.2, -62, -612), (E1 - 0.1, -58, -606), (E1 + 0.15, -40, -640), (E1 + 1.1, -40, -640), (E1 + 1.35, -180, -640), (KATIL - 0.05, -180, -640))
# v2 (görüntü yönetmeni): yakalanma refleksi zinciri (donuk 2,2 sn kırılır): gözler aynadaki anneye iki kez kayar; kalkık sağ el yavaşça
# iner, saçını kulağının arkasına sıkıştırır (toparlanma); dudak içe kıvrılır, yutkunur. Sol el tek başına göğüste kalır.
ek(ELR, (FARK + 0.1, *son(ELR)), (FARK + 0.22, 58, -606), (7.45, 58, -606), (7.9, 98, -762), (8.15, 94, -758), (8.5, 54, -600), (E1 - 0.25, 54, -600), (E1 + 0.05, 118, -472), (KATIL - 0.05, 118, -472))
POZR.extend([[7.55, "sirt"], [8.35, "acik"]])
POZL.extend([[R3(FARK + 0.08), "acik"], [R3(E1 + 0.15), "tut"], [R3(E1 + 1.2), "acik"], [R3(KATIL + 0.06), "sirt"]])
POZR.extend([[R3(FARK + 0.1), "acik"], [R3(E1 + 0.05), "tut"], [R3(KATIL + 0.06), "sirt"]])
# ---- "KATIL BANA" hareketi (kullanıcının 2. referansı; kamera boy çekim): sol el (ekranın sağı) yüzde, yan açık el burnun üstünde,
# baş hafif önde; sağ el (ekranın solu) karın hizasında öne uzanmış, her vuruşta yelpaze gibi bir sağa bir sola; ayaklar iki vuruşta bir yana adım.
KB = [round(3.16 + k * P, 3) for k in range(0, 60) if KATIL - 0.05 <= 3.16 + k * P <= KATIL + KATIL_SUR + 0.01]
ek(ELR, (KATIL + 0.06, 55, -736), (SON, 55, -736))
# sol el (fotoğraf): elin sırtı kameraya, parmaklar yatay (ekranın soluna), burun+ağız kapalı; bilek sağ yanakta, önkol aşağı-dışa
ECE["kolAciAra"] = [[KATIL + 0.06, 99]]
ECE["kolAciR"] = [[0, 22, 0.3, -112, 1.0]]
ECE["elAciR"] = [[0, 170]]
ECE["elOlcekR"] = [[0, 1.55]]
# sağ el (ekranın solu; kullanıcının videosu): göğüs hizasında öne-dışa uzanmış, avuç yukarı açık, parmaklar dışarı; her vuruşta açılır,
# arada bilekten içe kıvrılır (yelpaze). elAciL: el yönü (180 = dışarı), elOlcekL: okunurluk için büyük el.
# Kullanıcı: "kol çok uzun, el daha ileri itsin, kol kısa görünsün, el bir tık büyük" -> kameraya doğru kısaltılmış kol (FK):
# üst kol öne-aşağı kısa, önkol öne-dışa kısa; el göğsün önünde, büyük. [t, üstkol açısı, oran, önkol açısı, oran]
def _kolL(hx, hy, a1=100, r1=0.55):
    ex, ey = -72 + math.cos(math.radians(a1)) * 140 * r1, -628 + math.sin(math.radians(a1)) * 140 * r1
    return [a1, r1, round(math.degrees(math.atan2(hy - ey, hx - ex)), 1), round(math.hypot(hx - ex, hy - ey) / 124, 3)]


ECE["kolAciL"] = [[R3(KATIL + 0.06), *_kolL(-96, -600)]]
ECE["elAciL"] = [[0, 0], [KATIL + 0.03, 0], [KATIL + 0.1, -10]]
ECE["elOlcekL"] = [[0, 1], [KATIL + 0.03, 1], [KATIL + 0.1, 1.7]]
for i, b in enumerate(KB[1:], 1):
    m = b - P / 2                                          # iki vuruşun ortası: içe kıvrık
    for tt, hx, hy in ((m - 0.06, -96, -601), (m, -92, -606), (b - 0.07, -93, -605), (b, -98, -598), (b + 0.08, -96, -600)):
        ECE["kolAciL"].append([R3(tt), *_kolL(hx, hy)])
# kullanıcı: "parmaklar dimdik karşıya, avuç tamamen sola bakıyor, saat 10 ile 2 arasında git gel": dik el, başparmak üstte;
# yukarıdan bakışta ±60° (10 <-> 2). Vuruşta bir uçta, iki vuruşun ortasında öbür uçta (kosinüs: uçlarda yavaşlar).
ECE["elAciL"] = [[0, 0]]
ECE["elYawL"] = [[R3(KATIL + 0.06 + k / 30), round(-60 * math.cos(math.pi * (KATIL + 0.06 + k / 30 - KB[0]) / P), 1)] for k in range(int((SON - KATIL) * 30) + 1)]
for i, b in enumerate(KB):
    yon = 1 if (i // 2) % 2 == 0 else -1                   # iki vuruşta bir adım: sağ, sağ, sol, sol...
    if i % 2 == 0:
        ek(YER, (b - 0.02, YER[-1][1], 1840, 1500), (b + 0.1, round((YER[-1][1] + 540 + 30 * yon) / 2, 1), 1830, 1500), (b + 0.2, 540 + 30 * yon, 1840, 1500))
        ek(BACAK, (b, 0, 0), (b + 0.1, 3 * yon, 3 * yon - 5 * yon), (b + 0.22, 0, 0))
ek(BAK, (KATIL, 0.18, 0.02, 0), (KATIL + 0.2, 0.0, 0.1, 0))   # baş düz, bakış hafif aşağı
ek(TILT, (KATIL + 0.15, 3), *[(b + 0.1, 3 + (2.5 if i % 2 else -2.5)) for i, b in enumerate(KB)])
ek(EGIL, (KATIL + 0.15, 2.5), *[(b + 0.15, (1.5 if (i // 2) % 2 == 0 else -1.5) + 2.5) for i, b in enumerate(KB)])
ek(YER, (FARK + 0.1, 540, 1840, 1500), (FARK + 0.2, 540, 1830, 1500), (FARK + 0.45, 540, 1840, 1500), (E1, 540, 1840, 1500))
ek(BACAK, (FARK, 0, 0), (SON, 0, 0))
ek(EGIL, (FARK + 0.1, 0), (FARK + 0.25, -1.5), (E1, -1.5), (E1 + 0.3, 1.2))
ek(TILT, (FARK + 0.1, 0), (E1 - 0.1, 0), (E1 + 0.35, -7), (KATIL, -5), (KATIL + 0.3, 4))
ek(BAK, (FARK - 0.05, 0, 0.05, 0), (FARK + 0.1, 0.16, 0.02, 0), (7.0, 0.16, 0.02, 0), (7.07, 0.0, 0.06, 0), (7.2, 0.0, 0.06, 0), (7.27, 0.16, 0.02, 0),
   (7.42, 0.16, 0.02, 0), (7.49, 0.0, 0.06, 0), (7.6, 0.0, 0.06, 0), (7.67, 0.16, 0.02, 0), (E1 - 0.1, 0.16, 0.02, 0), (E1 + 0.3, 0.24, -0.04, 0))
ek(OMUZ, (FARK + 0.1, 0), (FARK + 0.25, -1.3), (E1 - 0.2, -1.1), (E1 + 0.2, 0))
ek(EZ, (FARK, 0), (SON, 0))
for _L in (YER, BACAK, EGIL, TILT, BAK, OMUZ, EZ, ELL, ELR):
    _L.sort(key=lambda r: r[0])
ECE["duygu"] += [[5.9, "mutlu"], [FARK + 0.12, "sok"], [FARK + 0.6, "korkmus"], [E1 - 0.05, "alayci"], [KATIL, "notr"]]   # kullanıcı videosu: sakin, umursamaz yüz (iğrenme YOK), göz kapakları yarı kapalı
ECE["gozKis"] = ECE["gozKis"] + [[KATIL - 0.05, 0, 0], [KATIL + 0.12, 0.5, 0.5]]
ECE["gozSok"] = [[0, 0], [FARK + 0.1, 0], [FARK + 0.25, 1], [E1 - 0.2, 0.8], [E1 + 0.1, 0]]
ECE["agzi"] = ECE["agzi"] + [[FARK + 0.14, FARK + 0.5]]
TILT.extend([[8.1, 0], [8.25, 2.5], [8.45, 0]]); TILT.sort(key=lambda r: r[0])      # yutkunma: çene içe
ECE["nefes"] = [[0, 1.6], [FARK + 0.15, 0.2], [E1 - 0.5, 1.2]]
ANNE = {"dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0",
        "yer": [[0, 800, 1652, 1180], [E1 + 1.2, 800, 1652, 1180], [KATIL - 0.2, 862, 1652, 1180], [13.75, 862, 1652, 1180], [14.12, 838, 1680, 1200]],
        "yuru": [[E1 + 1.2, KATIL - 0.2], [13.75, 14.12]],
        "duygu": [[0, "soguk"], [13.15, "supheli"]], "bak": [[0, -0.14, 0.06, 0], [E1 + 1.2, -0.14, 0.06, 0], [KATIL - 0.2, -0.2, 0.06, 0]],
        "elL": [[0, -118, -472]], "elPozL": [[0, "tut"]],
        "elR": [[KAPI_AC0, -40, -560], [KAPI_AC1, 92, -552], [12.35, 92, -552], [12.75, 118, -472]], "elPozR": [[0, "tut"]],
        "dirsekDisR": [[0, 0], [12.6, 0], [12.85, 0.6]],
        "goz": [[0, 0], [A1 - 0.32, 0], [A1 - 0.24, 1], [A1 - 0.12, 0], [11.6, 0], [11.75, 1], [12.0, 1], [12.15, 0]],
        "tilt": [[0, 0], [A1 - 0.1, 0], [A1 + 0.15, -3]], "nefes": [[0, 0.8]]}
ECE["konus"] = [{"t": R3(E1), "cues": TAKE["E"]["mouth"]}]
ANNE["konus"] = [{"t": R3(A1), "cues": TAKE["A"]["mouth"]}]
CAM = [[0, 540, 1060, 1.42], [KAPI_TIK, 572, 1056, 1.44], [FARK - 0.1, 606, 1030, 1.27], [E1 - 0.2, 606, 1030, 1.27], [E1 + 0.4, 590, 1010, 1.33], [KATIL - 0.3, 586, 1006, 1.35], [KATIL + 0.05, 600, 1110, 1.1], [SON, 610, 1108, 1.12]]
VUR = [round(3.16 + k * P, 3) for k in range(-8, 7) if 0 <= 3.16 + k * P <= DANS_SON]
ORTAK = {"kurgu": [[0, "dans"]], "cam": {"dans": CAM}, "titre": {"dans": 0.6}, "kar": {"dans": {"ece": ECE, "anne": ANNE}}, "vurus": VUR,
         "gren": [[0, 0.04]], "kapi": [[0, 0], [KAPI_AC0, 0], [KAPI_AC0 + 0.25, 0.25], [KAPI_AC1, 1]], "kapiKol": [[0, 0], [KAPI_TIK, 0], [KAPI_TIK + 0.08, 1], [KAPI_AC0 + 0.2, 0]]}


def E_(t, isim, vol=0.5):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol}


SFX = [E_(KAPI_TIK, "b10p2_mandal_tik", 0.35), E_(KAPI_AC0, "b13_kapi_gicirti", 0.28)]   # Ece'nin nefes/inilti efekti kaldırıldı (kullanıcı)


def ins(t0, dur):
    return {"type": "insert", "dur": dur, "kind": "b13_wc", "text": [json.dumps({**ORTAK, "t0": t0}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    REP = [("A", A1, "anne724", "ANNE"), ("E", E1, "ece_sivil", "ECE")]
    bas = {round(round((t - VF) * 30) / 30, 4): (r, w, lb) for r, t, w, lb in REP}
    sin = sorted(set([0.0, SON] + list(bas)))
    bl = list(zip(sin[:-1], sin[1:]))
    BOLUK = sfx_bol.bol(SFX, bl, K)
    beats, man = [], {}
    for j, (a0, b0) in enumerate(bl):
        ek_ = ins(a0, R3(b0 - a0))
        ek_.pop("type"); ek_.pop("dur")
        if a0 in bas:
            r, w, lb = bas[a0]
            T = TAKE[r]
            bb = {"type": "line", "who": w, "text": T["text"], "emotion": "notr", "gapAfter": round((b0 - a0) - float(T["duration"]), 4), "ekle": ek_, "label": lb, "sozBekle": True, "cumleBol": True}
            man[f"i_{j + 1:02d}"] = T
        else:
            bb = {"type": "insert", "dur": R3(b0 - a0), **ek_}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Dans", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Dans", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"{SON} sn; anne {A1}-{R3(A1 + A1D)}; ece {E1}-{R3(E1 + E1D)}; katıl {KATIL}; vuruş {len(beats)}")
