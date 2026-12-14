"""Hareket kütüphanesi (2D motor, b13_wc ve benzeri insert üreteçleri için).
Görüntü yönetmeni alt ajanının B8–B12 tekniklerinin kalıcı hâli + kullanıcı düzeltmeleri. Kurallar: docs/goruntu-kalite-rehberi.md
Kullanım (üreteçte):
    import hareket as H
    ece = H.karakter("ece_crop_etek", yer=[[0, 540, 1840, 1500]], mk=H.MK_ECE)
    t1 = H.yuru(ece, 2.0, (200, 1640, 1200), (560, 1640, 1220))       # süreyi adım hızından kendisi hesaplar
    H.jest(ece, "elR", 3.1, (118, -472), (150, -800), sure=0.3)        # hazırlık + aşma + yerleşme
    H.don(ece, 4.0, (0.0, 0.0, 0), (0.3, 0.05, 0))                      # önce gözler, sonra baş
    H.dinle(anne, [(5.0, 8.4)], tohum=3)                                # dinleyen her ~1,5 sn tepki verir
    H.kes(CAM, KURGU, 0.0, "salon13", 560, 1120, 1.14); H.it(CAM, 3.0, "salon13", 560, 1110, 1.2)
    H.bitir(ece)                                                        # anahtarları sırala, aynı anı ayıkla
"""
import math
import random

FPS = 30
MK_ECE = [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]]      # yalnız fondöten (gözaltı); ruj YOK
YURUME_HIZI = 330                              # px/sn, boy 1200 için (adım ±9,5°, tempo frame/4) -> ayak kaymaz
GEVSEK_L, GEVSEK_R = (-128, -436), (128, -436)  # gevşek kollar (rig birimi)
BEL_L, BEL_R = (-118, -472), (118, -472)        # el belde (dirsekDis ile "ele bel")


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * FPS) / FPS, 4)


def sst(a, b, t):
    u = min(1.0, max(0.0, (t - a) / max(1e-9, b - a)))
    return u * u * (3 - 2 * u)


# ------------------------------------------------------------------ karakter
def karakter(id_, **kw):
    """İnsan gibi duran bir karakterin temel ayarları: yaylı hareket, doğal kollar, doğal duruş (ağırlık aktarımı), gevşek eller."""
    q = {"id": id_, "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "elEgil": True, "dogal": 1,
         "elL": [[0, *GEVSEK_L]], "elR": [[0, *GEVSEK_R]], "elPozL": [[0, "rahat"]], "elPozR": [[0, "rahat"]], "nefes": [[0, 1.0]]}
    q.update(kw)
    return q


def anahtar(q, ad, t, *deger):
    """q[ad] listesine [t, ...] ekler (liste yoksa açar)."""
    q.setdefault(ad, []).append([R3(t), *deger])


def bitir(q):
    """Tüm anahtar listelerini zamana göre sıralar; aynı anda iki anahtar varsa sonuncusu kalır."""
    for k, v in list(q.items()):
        if isinstance(v, list) and v and isinstance(v[0], list) and v[0] and isinstance(v[0][0], (int, float)):
            d = {}
            for row in v:
                d[round(row[0], 3)] = row
            q[k] = [d[t] for t in sorted(d)]
    return q


# ------------------------------------------------------------------ jest: hazırlık + aşma + yerleşme
def jest(q, ad, t, a, b, sure=0.3, hazirlik=0.1, asma=0.07):
    """Pozdan poza atlamadan geçiş: t'de a; kısa ters yönlü hazırlık; hedefi biraz aşar; yerleşir. En az 8 kare."""
    sure = max(sure, 8 / FPS)
    d = [y - x for x, y in zip(a, b)]
    anahtar(q, ad, t, *a)
    if hazirlik:
        anahtar(q, ad, t + hazirlik, *[round(x - 0.08 * dd, 2) for x, dd in zip(a, d)])
    t2 = t + hazirlik + sure * 0.8
    anahtar(q, ad, t2, *[round(y + asma * dd, 2) for y, dd in zip(b, d)])
    anahtar(q, ad, t + hazirlik + sure + 0.08, *b)
    return t + hazirlik + sure + 0.08


def don(q, t, a, b, sure=0.45):
    """Bakış dönüşü: önce gözler (lookX/lookY), 0,12 sn sonra baş (yaw) yetişir. a, b = (lookX, lookY, yaw)."""
    anahtar(q, "bak", t, *a)
    anahtar(q, "bak", t + 0.06, b[0], b[1], a[2])
    anahtar(q, "bak", t + 0.12 + sure, *b)
    return t + 0.12 + sure


# ------------------------------------------------------------------ yürüyüş
def yuru(q, t0, a, b, hiz=YURUME_HIZI, sure=None):
    """a=(x,y,boy) -> b. Süre verilmezse adım hızından hesaplanır (ayak kaymaz). Kalkış/varışta yumuşama; yuru aralığı eklenir.
    Dönüş: varış zamanı."""
    boy = (a[2] + b[2]) / 2
    mesafe = math.hypot(b[0] - a[0], (b[1] - a[1]) * 0.6) + abs(b[2] - a[2]) * 0.5   # derinlik: boy değişimi de mesafe sayılır
    if sure is None:
        sure = max(0.6, mesafe / (hiz * boy / 1200))
    t1 = t0 + sure
    for u, w in ((0.0, 0.0), (0.18, 0.08), (0.5, 0.5), (0.82, 0.92), (1.0, 1.0)):
        anahtar(q, "yer", t0 + sure * u, *[round(x + (y - x) * w, 1) for x, y in zip(a, b)])
    q.setdefault("yuru", []).append([R3(t0), R3(t1)])
    return R3(t1)


def hiz_kontrol(q, ad="?"):
    """Yürüyüş aralıklarında ekran hızını adım hızıyla karşılaştırır; uyarı listesi döner."""
    uyar = []
    yer = sorted(q.get("yer", []), key=lambda r: r[0])
    for t0, t1 in q.get("yuru", []):
        def pos(t):
            for p0, p1 in zip(yer[:-1], yer[1:]):
                if p0[0] <= t <= p1[0]:
                    u = (t - p0[0]) / max(1e-6, p1[0] - p0[0])
                    return [p0[i] + (p1[i] - p0[i]) * u for i in (1, 2, 3)]
            return yer[-1][1:]
        a, b = pos(t0), pos(t1)
        v = math.hypot(b[0] - a[0], (b[1] - a[1]) * 0.6) / max(1e-6, t1 - t0)
        beklenen = YURUME_HIZI * ((a[2] + b[2]) / 2) / 1200
        if v > beklenen * 1.35:
            uyar.append(f"{ad}: {t0}-{t1} yürüyüş hızlı ({v:.0f} px/sn, adım ≈{beklenen:.0f}) -> ayak kayar; süreyi uzat ya da mesafeyi kısalt")
    return uyar


# ------------------------------------------------------------------ yaşam katmanı
def dinle(q, araliklar, tohum=1, kirp=True, bas=True):
    """Dinleyen boş kalmaz: her ~1,5 sn'de bir küçük tepki (göz kırpma, baş eğme/onay)."""
    rnd = random.Random(tohum)
    for a, b in araliklar:
        t = a + rnd.uniform(0.3, 0.8)
        while t < b - 0.3:
            if kirp and rnd.random() < 0.6:
                anahtar(q, "goz", t - 0.01, 0); anahtar(q, "goz", t + 0.05, 1); anahtar(q, "goz", t + 0.14, 0)
            if bas:
                v = rnd.choice([-3, -2, 2, 3, 4])
                anahtar(q, "tilt", t, 0); anahtar(q, "tilt", t + 0.25, v); anahtar(q, "tilt", t + 0.9, 0)
            t += rnd.uniform(1.2, 1.9)


def canli(keys, t0, t1, tohum, amp):
    """(Ajanın B11 tekniği) Anahtar listesine her 0,9–1,8 sn'de küçük rastgele sapma ekler: duran el/baş donmaz."""
    rnd = random.Random(tohum)
    base = sorted(keys, key=lambda k: k[0])

    def ara(t):
        if t <= base[0][0]:
            return list(base[0][1:])
        for a, b in zip(base[:-1], base[1:]):
            if t <= b[0]:
                u = (t - a[0]) / max(1e-6, b[0] - a[0])
                return [x + (y - x) * u for x, y in zip(a[1:], b[1:])]
        return list(base[-1][1:])
    out = [list(k) for k in base]
    t = t0 + rnd.uniform(0.3, 0.9)
    while t < t1:
        if all(abs(t - k[0]) > 0.4 for k in base):
            off = [rnd.uniform(-x, x) for x in amp]
            out.append([R3(t)] + [R3(v + o) for v, o in zip(ara(t), off)])
        t += rnd.uniform(0.9, 1.8)
    return sorted(out, key=lambda k: k[0])


# ------------------------------------------------------------------ kamera
def kes(cam, kurgu, t, v, cx, cy, z):
    """Kesme: t'de v görünümüne yeni kadraj (önceki kadraj t-0,004'e kadar sürer). Kurguya ekler."""
    k = cam.setdefault(v, [])
    if k:
        k.append([R3(t - 0.004)] + k[-1][1:])
    k.append([R3(t), cx, cy, z])
    if not kurgu or kurgu[-1][1] != v:
        kurgu.append([R3(t), v])


def it(cam, t, v, cx, cy, z):
    """Çekim içinde motive kamera hareketi (itme/kaydırma): son kadrajdan t'ye kadar yumuşak geçer."""
    cam.setdefault(v, []).append([R3(t), cx, cy, z])


def yuz_kadraj(yer, olcek="yakin"):
    """Karakter işaretine (x, y, boy) göre hazır çekim boyları: (cx, cy, z). Yüz kadrajın üst-ortasında."""
    x, y, s = yer
    S = s / 1000
    yuz_y = y - 765 * S
    tablo = {"boy": (x, y - 520 * S, 1080 / (1.15 * 1000 * S)), "orta": (x, yuz_y + 260 * S, 1.0 / S * 1.05),
             "yakin": (x, yuz_y + 140 * S, 1.0 / S * 1.7), "cok_yakin": (x, yuz_y + 60 * S, 1.0 / S * 2.6)}
    return tuple(round(v, 3) for v in tablo[olcek])


# ------------------------------------------------------------------ MARKET YAN DÜNYASI (sets/market724yan.tsx; Inserts18 "b8_market" görünüm "yan")
# Kural (B13): market içi sahneler bu dünyada çekilir. Karakterler dünya konumunda (yerW [[t, X, Z, boy_m, havalanma]]),
# kamera çekim başına gerçek konum+hedef+odak (yanKam). Böylece bakış yönü, derinlik, boy ve 180° kuralı kendiliğinden tutar.
# Dünya (m): X doğu (+ekranda sağ, varsayılan kamerada), Y yukarı, Z kuzey (+derin). Tezgâh X -2.2..1.35, Z 0..0.65;
# arka duvar Z 1.9; DEPO kapısı X 1.05..1.9 (arka duvarda); GİRİŞ (sürgülü cam) doğu duvarı X 5.4, Z -2.7..-1.1.
# Reyonlar X -3.6..-1.4, Z -2.0 / -3.4. Dışarıdaki karakter (X > 5.4) yalnız giriş camından görünür.
def yan_proj(kam, X, Y, Z):
    """kam = (x, y, z, hx, hy, hz, f, roll, vy) -> ekran (px, py, derinlik). market724yan.yanP ile aynı hesap."""
    x, y, z, hx, hy, hz, f = kam[:7]
    roll = kam[7] if len(kam) > 7 else 0
    vy = kam[8] if len(kam) > 8 else 960
    th = math.atan2(hx - x, hz - z); SN, CS = math.sin(th), math.cos(th)
    ph = math.atan2(hy - y, math.hypot(hx - x, hz - z)); PS, PC = math.sin(ph), math.cos(ph)
    RS, RC = math.sin(math.radians(roll)), math.cos(math.radians(roll))
    dx, dy, dz = X - x, Y - y, Z - z
    fw = dx * SN + dz * CS
    r = dx * CS - dz * SN
    u, d = dy * PC - fw * PS, max(0.12, fw * PC + dy * PS)
    sx, sy = f * r / d, f * u / d
    return (540 + sx * RC - sy * RS, vy - (sx * RS + sy * RC), d)


def yan_boy(kam, X, Z, boy):
    """karakterin ekrandaki rig ölçeği (1000 = rig birimi 1:1); Inserts18 ile aynı (göz hizası boy·0.93)."""
    d = yan_proj(kam, X, boy * 0.55, Z)[2]
    return kam[6] * boy * 0.93 / d / 765 * 1000


# ekrandaki rig ölçeği (film ölçekleri; büyük başlı çizgide baş ≈ 0,25 × ölçek px): boy = tam boy, genis_orta = dizden yukarı,
# orta = belden yukarı (diyalog), yakin = baş-omuz (duygu), cok_yakin = yüz (şok). yuz_kadraj()'ın "yakin"ı burada "orta"dır.
OLCEK_RIG = {"boy": 800, "genis_orta": 1200, "orta": 1700, "yakin": 2500, "cok_yakin": 3400}


def yan_cek(X, Z, boy=1.62, olcek="orta", yon=(0.25, -1.0), d=2.6, yuz_y=700, yuz_x=540, kamY=None, roll=0):
    """Bir karakteri (X, Z, boy) istenen ölçekte çeken kamera: yon = karakterden kameraya yatay yön (dx, dz; -Z = güney, önden),
    d = kamera uzaklığı (m; uzun = yassı perspektif), yüz ekranda (yuz_x, yuz_y)'de. Dönüş: yanKam demeti (9 değer).
    yuz_x 540'tan farklıysa hedef yana kaydırılır (kişi kadrajın bir yanında, baktığı yöne boşluk)."""
    n = math.hypot(*yon); ux, uz = yon[0] / n, yon[1] / n
    gy = boy * 0.9
    cy = gy if kamY is None else kamY
    cx, cz = X + ux * d, Z + uz * d
    sz = OLCEK_RIG.get(olcek, olcek) if isinstance(olcek, str) else olcek
    f = sz * 765 * d / (1000 * boy * 0.93)
    # yana kaydırma: hedefi kameranın sağ eksenine göre ötele (ekranda yüz yuz_x'e gelsin)
    kayma = (540 - yuz_x) * d / f
    # kameranın bakışı b = (-ux, -uz); yanP: r = dx·CS - dz·SN, th = atan2(bx, bz) -> sağ eksen = (bz, -bx)
    bx, bz = -ux, -uz
    sagx, sagz = bz, -bx
    hx, hz = X + sagx * kayma, Z + sagz * kayma
    return tuple(round(v, 3) for v in (cx, cy, cz, hx, gy, hz, f, roll, yuz_y))


def yan_kes(YK, t, kam):
    """yanKam'da kesme: t'de yeni kurulum (önceki kurulum t-0,004'e kadar sürer)."""
    if YK:
        YK.append([R3(t - 0.004)] + list(YK[-1][1:]))
    YK.append([R3(t)] + list(kam))


def yan_it(YK, t, kam):
    """yanKam'da motive kamera hareketi: son kurulumdan t'ye yumuşak geçiş."""
    YK.append([R3(t)] + list(kam))


def yan_yuru(q, t0, a, b, hiz=1.25, sure=None):
    """dünya yürüyüşü: a=(X, Z) -> b, insan adımı ≈ 1,25 m/sn (ayak kaymaz; adım tempo frame/4 ile uyumlu). yerW ve yuru ekler."""
    boy = q.get("_boy", 1.62)
    m = math.hypot(b[0] - a[0], b[1] - a[1])
    if sure is None:
        sure = max(0.6, m / (hiz * boy / 1.62))
    for u, w in ((0.0, 0.0), (0.18, 0.08), (0.5, 0.5), (0.82, 0.92), (1.0, 1.0)):
        anahtar(q, "yerW", t0 + sure * u, round(a[0] + (b[0] - a[0]) * w, 3), round(a[1] + (b[1] - a[1]) * w, 3), boy, 0)
    q.setdefault("yuru", []).append([R3(t0), R3(t0 + sure)])
    return R3(t0 + sure)


def yan_bakis(kam, kisi, hedef, boy=1.62, hboy=None):
    """kisi (X, Z) hedefe (X, Y, Z) bakarken ekrandaki göz yönü (lookX, lookY, yaw): hedefin ekran konumu ile yüz arasındaki fark.
    Kamera değişse de doğru yöne bakar; derinlikteki hedefte (ekranda üst üste) baş dönüşü (yaw) yanal farktan gelir."""
    fx, fy, _ = yan_proj(kam, kisi[0], boy * 0.9, kisi[1])
    hx, hy, _ = yan_proj(kam, *hedef)
    dx, dy = hx - fx, hy - fy
    # dünya yanal farkı: kişinin yüzünün baktığı (kameraya) eksende hedef ne kadar sağda
    lx = max(-0.45, min(0.45, dx / 900))
    ly = max(-0.3, min(0.45, dy / 1200))
    return (round(lx, 3), round(ly, 3), round(lx * 0.8, 3))


def yan_el_hedef(kimden, kime, el_rel, boy_kimden=1.62, boy_kime=1.62):
    """İki karakter arası el teması (yan dünyası): kimden=(X, Z) karakterinin elini, kime=(X, Z) karakterinin rig-göreli
    el_rel=(x, y) noktasına götüren hedef (kimden'in rig biriminde, elGoreli). Bilek tutma, el tutma, saç düzeltme için.
    Rig birimi: göz hizası (boy·0,93 m) = 765 birim. Derinlik farkı küçükse (≤0,3 m) temas doğru oturur."""
    u_f = 765 / (boy_kimden * 0.93)
    u_t = 765 / (boy_kime * 0.93)
    dx = (kime[0] - kimden[0]) * u_f
    return (round(dx + el_rel[0] * u_f / u_t, 1), round(el_rel[1] * u_f / u_t, 1))


# ------------------------------------------------------------------ kurgu: vuruş sınırları
def vurus_sinirlari(satirlar, ek, son, bas=0.0):
    """Bölüm vuruş sınırları. satirlar: [(baslangic, bitis), ...] replik vuruşları (ses aralığı); ek: kurgu kesmeleri vb.
    Bir replik sürerken düşen kesme sınır YAPILMAZ: replik vuruşu sesin sonuna kadar uzar (yoksa ses kesilir, kullanıcı: "mektubun
    tamamını okumuyor"). Görüntü kesmesi insert'in kurgu parametresiyle replik içinde yine olur."""
    ic = lambda t: any(a < t < b for a, b in satirlar)
    return sorted(set([bas, son] + [a for a, _ in satirlar] + [t for t in ek if not ic(t)]))


def satir_kontrol(beats):
    """Replik vuruşu sesten kısa mı (negatif gapAfter)? Varsa hata verir."""
    kotu = [(b.get("who"), b.get("text", "")[:30], b["gapAfter"]) for b in beats if b.get("type") == "line" and b.get("gapAfter", 0) < -0.02]
    assert not kotu, f"Replik sesi vuruştan uzun, kesilir: {kotu}"


def yan_el_dunya(kam, kisi, nokta, boy=1.62, hav=0.0):
    """(B13 P5) Elin dünyadaki bir noktaya (düğme, kepenk demiri, tezgâh üstü) gitmesi için rig hedefi (elGoreli, ayak orijinli),
    VERİLEN kamerada. kisi=(X, Z) ayak konumu, nokta=(X, Y, Z), hav = yerden yükseklik. Inserts18'in boy hesabıyla aynı ölçek.
    Kamera değişince hedef değişir: jesti, o an etkin olan çekimin kamerasıyla hesapla."""
    X, Z = kisi
    fx, fy, _ = yan_proj(kam, X, hav, Z)
    gx, gy, _ = yan_proj(kam, X, hav + boy * 0.93, Z)
    sz = max(1e-3, (fy - gy) / 765 * 1000)
    px, py, _ = yan_proj(kam, *nokta)
    return (round((px - fx) / sz * 1000, 1), round((py - fy) / sz * 1000, 1))


def yan_el_ekran(kam, kisi, el, boy=1.62, hav=0.0):
    """(B17 P3, GENEL) yan_el_dunya'nın tersi: kisi=(X, Z) karakterin elGoreli el hedefi `el`=(x, y) bu kamerada ekranın neresinde?
    -> (px, py, ölçek). Kadraj dışından uzanan ekran kolunun (`p.ekranKol`) öbür karakterin eline gitmesi için."""
    X, Z = kisi
    fx, fy, _ = yan_proj(kam, X, hav, Z)
    gx, gy, _ = yan_proj(kam, X, hav + boy * 0.93, Z)
    sz = (fy - gy) / 765
    return (round(fx + el[0] * sz, 3), round(fy + el[1] * sz, 3), sz)


def yan_bak_kam(q, t, kam, kisi, hedef, boy=1.62, hizli=False, son=None):
    """(B13 P5) Bakışı dünyadaki hedefe çevirir (önce gözler, sonra baş). son: önceki bakış (lookX, lookY, yaw); verilmezse
    q['bak'] listesinin sonuncusu. Kamera, bakışın görüleceği çekimin kamerasıdır. Dönüş: yeni bakış."""
    v = yan_bakis(kam, kisi, hedef, boy)
    a = son or (tuple(q["bak"][-1][1:]) if q.get("bak") else (0, 0, 0))
    if hizli:
        anahtar(q, "bak", t, *a); anahtar(q, "bak", t + 0.15, *v)
    else:
        don(q, t, a, v)
    return v


# ------------------------------------------------------------------ 3D sahne (fps16/fps17 "sahne3d") kamera yardımcıları (B16, genel)
def kam3(x, y, z, tx, ty, tz, fov, roll=0.0):
    """Kamera3D anahtarı: konum + bakılan nokta -> [x, y, z, yaw, pitch, roll, fov] (yaw 0 = −z'ye bakış, + = sola)."""
    dx, dy, dz = tx - x, ty - y, tz - z
    yaw = math.degrees(math.atan2(-dx, -dz))
    pitch = math.degrees(math.atan2(dy, math.hypot(dx, dz)))
    return [round(x, 3), round(y, 3), round(z, 3), round(yaw, 2), round(pitch, 2), roll, fov]


def cer3(w, goz, olcek, yon, fov=38, yuzY=660, yan=0.0, kamY=None, taban=0.0):
    """Bir kişiyi (ayak dünya noktası w=(x,z), göz yüksekliği goz m) istenen ölçekte çeken 3D kamera.
    yon: kameranın kişiye göre yatay açısı (0 = kişinin +z yanı, 90 = +x yanı). Kişi govdeYon=g ile duruyorsa ÖNDEN çekim yon = g + 180
    (3/4 için ±25..40). yuzY: gözün ekran yüksekliği (px, 1920'lik). olcek: hareket.OLCEK_RIG adı ya da rig boyu."""
    size = OLCEK_RIG.get(olcek, olcek) if isinstance(olcek, str) else olcek
    ppm = size * 0.8226 / 1.62
    d = 1920 / (ppm * 2 * math.tan(math.radians(fov / 2)))
    r = math.radians(yon)
    cx, cz = w[0] + d * math.sin(r), w[1] + d * math.cos(r)
    dl = (960 - yuzY) / ppm
    g = goz + taban
    ky = g - 0.04 if kamY is None else kamY
    return kam3(cx, ky, cz, w[0] + yan * math.cos(r), g - dl, w[1] - yan * math.sin(r), fov)


def govde_yon(a, b):
    """a noktasından b'ye bakan gövdenin yaw'ı (Kamera3D kuralı: 0 = −z'ye bakar, + = sola)."""
    return round(math.degrees(math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))), 2)


def bak3(kam, hedefler, fov=None, yuzY=700, pay=0.12, oran=9 / 16, fov_min=24, fov_max=70):
    """(B16 P2, genel) Kamera konumu verilir, hedef noktalar (baş/göz dünya noktaları [(x, y, z), ...]) kadraja oturtulur:
    yatayda hedeflerin açısal ortası kadraj ortasına; dikeyde hedeflerin ortalama yüksekliği ekranda yuzY'ye; fov verilmezse
    hedefler yatay genişliğin (1 - 2*pay)'ına sığacak kadar (9:16'da yatay görüş dar: iki kişi DERİNLİKTE sahnelenir).
    Dönüş: kam3 anahtarı [x, y, z, yaw, pitch, roll, fov]."""
    x, y, z = kam
    acilar = [math.degrees(math.atan2(-(p[0] - x), -(p[2] - z))) for p in hedefler]
    ref = acilar[0]
    acilar = [ref + ((a - ref + 180) % 360 - 180) for a in acilar]
    yaw = (max(acilar) + min(acilar)) / 2
    yay = (max(acilar) - min(acilar)) / 2
    if fov is None:
        th = math.tan(math.radians(yay)) / max(0.05, 1 - 2 * pay) if yay > 0.01 else math.tan(math.radians(fov_min / 2)) * oran
        fov = max(fov_min, min(fov_max, 2 * math.degrees(math.atan(th / oran))))
    F = 960 / math.tan(math.radians(fov / 2))
    el = sum(math.degrees(math.atan2(p[1] - y, math.hypot(p[0] - x, p[2] - z))) for p in hedefler) / len(hedefler)
    pitch = el - math.degrees(math.atan((960 - yuzY) / F))
    return [round(x, 3), round(y, 3), round(z, 3), round(yaw, 2), round(pitch, 2), 0.0, round(fov, 1)]


# ------------------------------------------------------------------ omuz üstü (yan dünyası)
def yan_ots(ece, sam, xe=820, xs=430, d=0.62, yk=1.58, f=1250, hs=1.4):
    """B17 P2 (GENEL): omuz üstü kamera çözücüsü (yan dünyası). ece = öndeki (sırtı kameraya) kişinin (X, Z), sam = bakılan kişi.
    Öndeki başı ekranda xe'ye, bakılanı xs'ye koyan kamerayı arar (d: öndekinin arkasındaki uzaklık, yk kamera yüksekliği, hs hedef yüksekliği).
    180°: kamera hep sam->ece çizgisinin aynı yanında. Ders (B17 P2 v2): büyük başlı 2D'de öndeki baş ~2 kat geniştir; bakılanı açmak için
    xe'yi kadraj dışına (≈1250) taşı, d≈0,35 (öndekinin yalnız saç/omuz kenarı görünür); iki kişi 0,5 m'den yakınsa omuz üstü yerine POV kullan."""
    ux, uz = ece[0] - sam[0], ece[1] - sam[1]
    L = math.hypot(ux, uz); ux, uz = ux / L, uz / L
    nx, nz = -uz, ux          # kameranın sol yanı (bakış -u)
    best = None
    for i in range(141):
        yan = -1.4 + i * 0.02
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


# ------------------------------------------------------------------ (B18 P3 -> B19 GENEL) yan dünyası kamera çözücüsü
# kadrajla(konum, [(dünya noktası, ekran x, ekran y|None), ...], f=None) -> yanKam anahtarı (9 değer); kam_it(k, df, dx, dy, dz, roll): itiş/kaydırma
def kam_proj(c, th, ph, f, P):
    SN, CS, PS, PC = math.sin(th), math.cos(th), math.sin(ph), math.cos(ph)
    dx, dy, dz = P[0] - c[0], P[1] - c[1], P[2] - c[2]
    fw = dx * SN + dz * CS
    r = dx * CS - dz * SN
    u, d = dy * PC - fw * PS, max(0.12, fw * PC + dy * PS)
    return 540 + f * r / d, 960 - f * u / d


def kadrajla(c, hedef, f=None):
    P0 = hedef[0][0]
    th0 = math.atan2(P0[0] - c[0], P0[2] - c[2])
    best = None
    fl = [f] if f else [300 + 20 * i for i in range(141)]
    for ff in fl:
        for i in range(-60, 61):
            th = th0 + math.radians(i * 0.5)
            for j in range(-40, 41):
                ph = math.radians(j * 1.0)
                e = sum((kam_proj(c, th, ph, ff, P)[0] - sx) ** 2 + (0 if sy is None else (kam_proj(c, th, ph, ff, P)[1] - sy) ** 2) for P, sx, sy in hedef)
                if best is None or e < best[0]:
                    best = (e, th, ph, ff)
    for _ in range(2):
        e0 = best
        for i in range(-10, 11):
            for j in range(-10, 11):
                for ff in ([e0[3]] if f else [e0[3] + 4 * k for k in range(-5, 6)]):
                    th, ph = e0[1] + math.radians(i * 0.05), e0[2] + math.radians(j * 0.1)
                    e = sum((kam_proj(c, th, ph, ff, P)[0] - sx) ** 2 + (0 if sy is None else (kam_proj(c, th, ph, ff, P)[1] - sy) ** 2) for P, sx, sy in hedef)
                    if e < best[0]:
                        best = (e, th, ph, ff)
    _, th, ph, ff = best
    return (R3(c[0]), R3(c[1]), R3(c[2]), R3(c[0] + math.sin(th)), R3(c[1] + math.tan(ph)), R3(c[2] + math.cos(th)), R3(ff), 0, 960)


def kam_it(k, df=60, dx=0.0, dy=0.0, dz=0.0, roll=None):
    return (R3(k[0] + dx), R3(k[1] + dy), R3(k[2] + dz), R3(k[3] + dx), R3(k[4] + dy), R3(k[5] + dz), R3(k[6] + df), k[7] if roll is None else roll, k[8])


