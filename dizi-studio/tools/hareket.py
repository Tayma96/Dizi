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
    q = {"id": id_, "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "dogal": 1,
         "elL": [[0, *GEVSEK_L]], "elR": [[0, *GEVSEK_R]], "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "nefes": [[0, 1.0]]}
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
