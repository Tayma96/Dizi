"""MediaPipe iskeletini (tools/poz_cikar.py çıktısı) 2D rig parametrelerine aktarır (7/24 B13 dansı).
Ekran düzleminde birebir kopya: ekranın solundaki kol (kişinin sağı, 12-14-16) = elL.
Çıktı: kare başına sözlük (t, hx, dy, one, egil, tilt, bak, bacak[L,R], kolL[a1,r1,a2,r2], kolR, omuz)."""
import json
import math

L_OMUZ, R_OMUZ, L_DIR, R_DIR, L_BIL, R_BIL = 11, 12, 13, 14, 15, 16
L_KAL, R_KAL, L_DIZ, R_DIZ = 23, 24, 25, 26
BURUN, L_GOZ, R_GOZ, L_KUL, R_KUL = 0, 2, 5, 7, 8


def _yumusat(seri, w=(0.25, 0.5, 0.25)):
    n = len(seri)
    out = []
    for i in range(n):
        a = seri[max(0, i - 1)]
        b = seri[i]
        c = seri[min(n - 1, i + 1)]
        m = sorted([a, b, c])[1]                     # medyan: tek kare sıçramaları atar
        out.append(w[0] * a + w[1] * m + w[2] * c)
    return out


def _med(x):
    s = sorted(x)
    return s[len(s) // 2]


def _unwrap(seri):
    out = [seri[0]]
    for v in seri[1:]:
        p = out[-1]
        while v - p > 180:
            v -= 360
        while v - p < -180:
            v += 360
        out.append(v)
    return out


def oku(yol, kayma=0.0):
    d = json.load(open(yol))
    W, H = d["w"], d["h"]
    K = []
    for k in d["kareler"]:
        p = [(x * W, y * H, v) for x, y, v in k["p"]]
        K.append((round(k["t"] + kayma, 3), p))
    return K


def aktar(K):
    P = [p for _, p in K]
    T = [t for t, _ in K]

    def mid(p, a, b):
        return ((p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2)

    # ölçek: gövde (omuz ortası - kalça ortası) medyanı = 190 rig birimi
    govde = [math.dist(mid(p, L_OMUZ, R_OMUZ), mid(p, L_KAL, R_KAL)) for p in P]
    g0 = _med(govde)
    olc = 190 / g0
    # kol parça boyları: 95. yüzdelik = tam boy (izdüşüm oranı için)
    def boy(a, b):
        s = sorted(math.dist(p[a][:2], p[b][:2]) for p in P)
        return s[int(len(s) * 0.95)]
    UL = {"L": boy(R_OMUZ, R_DIR), "R": boy(L_OMUZ, L_DIR)}
    FL = {"L": boy(R_DIR, R_BIL), "R": boy(L_DIR, L_BIL)}
    kalX = [mid(p, L_KAL, R_KAL)[0] for p in P]
    dizX = [mid(p, L_DIZ, R_DIZ)[0] for p in P]
    kalY = [mid(p, L_KAL, R_KAL)[1] for p in P]
    kx0 = _med([a - b for a, b in zip(kalX, dizX)])
    ky0 = _med(kalY)
    acL0 = _med([math.degrees(math.atan2(-(p[R_DIZ][0] - p[R_KAL][0]), p[R_DIZ][1] - p[R_KAL][1])) for p in P])
    acR0 = _med([math.degrees(math.atan2(-(p[L_DIZ][0] - p[L_KAL][0]), p[L_DIZ][1] - p[L_KAL][1])) for p in P])
    ham = {k: [] for k in ("hx", "dy", "one", "egil", "tilt", "bakx", "baky", "bL", "bR", "omuz",
                           "a1L", "r1L", "a2L", "r2L", "a1R", "r1R", "a2R", "r2R")}
    for p, g in zip(P, govde):
        om, ka = mid(p, L_OMUZ, R_OMUZ), mid(p, L_KAL, R_KAL)
        dz = mid(p, L_DIZ, R_DIZ)
        ham["hx"].append(((ka[0] - dz[0]) - kx0) * olc)
        ham["dy"].append((ka[1] - ky0) * olc)
        ham["one"].append(max(0.0, min(1.0, (1 - g / g0) / 0.22)))      # gövde kısalıyor = öne eğiliyor
        # gövde ekseni (kalça -> omuz) dikeye göre; + = saat yönü (omuzlar sağa)
        ham["egil"].append(math.degrees(math.atan2(om[0] - ka[0], ka[1] - om[1])))
        gozAci = math.degrees(math.atan2(p[L_GOZ][1] - p[R_GOZ][1], p[L_GOZ][0] - p[R_GOZ][0]))
        omAci = math.degrees(math.atan2(p[L_OMUZ][1] - p[R_OMUZ][1], p[L_OMUZ][0] - p[R_OMUZ][0]))
        ham["tilt"].append(gozAci - omAci)
        kul = mid(p, L_KUL, R_KUL)
        kd = max(1.0, math.dist(p[L_KUL][:2], p[R_KUL][:2]))
        ham["bakx"].append((p[BURUN][0] - kul[0]) / kd)
        ham["baky"].append((kul[1] - p[BURUN][1]) / kd)
        ham["omuz"].append(((kul[1] - om[1]) - 0) / g)                   # kulak-omuz mesafesi (omuz silkme)
        ham["bL"].append(math.degrees(math.atan2(-(p[R_DIZ][0] - p[R_KAL][0]), p[R_DIZ][1] - p[R_KAL][1])) - acL0)
        ham["bR"].append(math.degrees(math.atan2(-(p[L_DIZ][0] - p[L_KAL][0]), p[L_DIZ][1] - p[L_KAL][1])) - acR0)
        for s, (o, dr, bl) in (("L", (R_OMUZ, R_DIR, R_BIL)), ("R", (L_OMUZ, L_DIR, L_BIL))):
            ux, uy = p[dr][0] - p[o][0], p[dr][1] - p[o][1]
            fx, fy = p[bl][0] - p[dr][0], p[bl][1] - p[dr][1]
            ham["a1" + s].append(math.degrees(math.atan2(uy, ux)))
            ham["r1" + s].append(min(1.0, math.hypot(ux, uy) / UL[s]))
            ham["a2" + s].append(math.degrees(math.atan2(fy, fx)))
            ham["r2" + s].append(min(1.0, math.hypot(fx, fy) / FL[s]))
    om0 = _med(ham["omuz"])
    ham["omuz"] = [v - om0 for v in ham["omuz"]]
    for k in ("a1L", "a2L", "a1R", "a2R"):
        ham[k] = _unwrap(ham[k])
    out = {k: _yumusat(v) for k, v in ham.items()}
    out["t"] = T
    return out


if __name__ == "__main__":
    import sys
    o = aktar(oku(sys.argv[1]))
    for k in ("hx", "dy", "one", "egil", "tilt", "bakx", "baky", "bL", "bR", "omuz", "r1L", "r2L"):
        v = o[k]
        print(f"{k:5s} min {min(v):8.2f} max {max(v):8.2f} med {_med(v):8.2f}")
