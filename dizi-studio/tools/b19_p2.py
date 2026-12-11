"""7/24 Bölüm 18 PARÇA 2 (bölüm id 724-19-p2): YERDEN BAKIŞ, FİZYOTERAPİST, PARA. Kullanıcı metni: docs/diziler/724/b18-senaryo.md (P2).
Ses planı: docs/diziler/724/b18-p2-ses-plani.md. Görüntü: 2D market "yan" dünyası (Inserts18 b8_market) + "yatPov" (engine/yatanPov.tsx).
Kat (m): Eray kapı önünde yerde (P1 sonu) -> ayağa kalkar R_P; Ece güneyde (POV'da sağda) E_P; Deniz kuzeyde (POV'da solda) D_P; giriş X 5,4 Z -1,9.
180°: Ece-Deniz konuşmasında kameralar hep BATI yanında (içeriden kapıya bakar): Deniz ekranın solunda, Ece sağında (POV ile aynı yön).
Kullanım: python3 tools/b19_p2.py [--zaman]  -> public/episodes/724-19-p2.json + public/voice/724-19-p2/manifest.json
"""
import json
import math
import os
import random
import subprocess
import sys

import numpy as np
import soundfile as sf

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
import sfx_bol  # noqa: E402

R3 = H.R3
A = H.anahtar
KARE = 30
VF = 2 / KARE
fr = lambda v: round(round(v * KARE) / KARE, 4)
EP = "724-19-p2"
SD = f"{K}/public/voice/724-19-p2"
VIS = {}
for _s, _v in (("aâ", "A"), ("e", "E"), ("iıîy", "I"), ("oö", "O"), ("uüû", "U"), ("mbp", "M"), ("fv", "F"), ("lnrtdszşcçjkgğh", "L")):
    for _c in _s:
        VIS[_c] = _v
SESLI = set("aâeıiîoöuüû")


def agiz_kue(words):
    out = []
    for i, w in enumerate(words):
        harf = [VIS[c] for c in w["w"].replace("I", "ı").replace("İ", "i").lower() if c in VIS]
        if not harf:
            continue
        d = (w["end"] - w["start"]) / len(harf)
        for j, v in enumerate(harf):
            if not out or out[-1]["v"] != v:
                out.append({"t": round(w["start"] + j * d, 3), "v": v})
        sonraki = words[i + 1]["start"] if i + 1 < len(words) else None
        if sonraki is None or sonraki - w["end"] > 0.08:
            out.append({"t": round(w["end"], 3), "v": "X"})
    return out


def esit_kelime(metin, sure, bas=0.06, son=0.1):
    """kelime zamanı yoksa: hece (ünlü) sayısına göre dağıt; virgülde kısa durak"""
    ks = metin.replace(",", " ,").split()
    ag = [(0.18 if k == "," else max(1, sum(c in SESLI for c in k.lower()))) for k in ks]
    top = sum(ag)
    t, out = bas, []
    for k, a in zip(ks, ag):
        d = (sure - bas - son) * a / top
        if k != ",":
            out.append({"w": k, "start": round(t, 3), "end": round(t + d * 0.92, 3)})
        t += d
    return out


def sure_oku(p):
    try:
        return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode().strip())
    except Exception:
        return None

# ================================================================== KAMERA ÇÖZÜCÜ (yan dünyası; yan_proj ile aynı izdüşüm)

# ================================================================== REPLİKLER (altyazı kullanıcının yazdığı gibi; kelime zamanları ElevenLabs v4 çıktısından)
REPLIK = {
    "P01": ("ece", "Parmağımı takip et, gözlerinle parmağımı takip et.", [(.08, .56), (.6, .88), (.96, 1.24), (1.44, 1.92), (2.0, 2.4), (2.48, 2.8), (2.92, 3.2)]),
    "P02": ("deniz", "Dur canım dur.", [(.16, .32), (.44, .72), (.88, 1.36)]),
    "P03": ("ece", "Müdür!", [(.24, .96)]),
    "P04": ("deniz", "Sen necisin?", [(.52, .56), (.6, 1.52)]),
    "P05": ("ece", "Bişey değilim.", [(.16, .48), (.56, 1.32)]),
    "P06": ("deniz", "Ben fizyoterapistim.", [(.24, .4), (.48, 1.84)]),
    "P07": ("eray", "İyiyim iyiyim, bişiyim yok.", [(.87, 1.2), (1.28, 2.1), (2.24, 2.56), (2.6, 3.2)]),
    "P08": ("ece", "Param?", [(.08, 1.0)]),
    "P09": ("eray", "Ablacım arabadan cüzdanı alıcaktım, ne celallendin be.", [(.08, .56), (.64, 1.04), (1.08, 1.41), (1.47, 2.16), (2.24, 2.32), (2.4, 2.96), (3.04, 3.36)]),
    "P10": ("ece", "Benim paramı göndersin bağk, daha üstümü başımı almadım yağ.", [(.08, .32), (.44, .6), (.64, 1.12), (1.24, 1.52), (1.68, 1.84), (1.92, 2.24), (2.32, 2.56), (2.68, 2.96), (3.04, 3.36)]),
    "P11": ("deniz", "Sakin ol tatlım, gelir şimdi.", [(.24, .72), (.8, .88), (1.04, 1.573), (1.68, 2.0), (2.12, 2.8)]),
    "P12": ("ece", "Kız da taş gibiymiş.", [(.16, .4), (.48, .56), (.72, .88), (.96, 1.95)]),
    "P13": ("deniz", "Bir şey mi dedin?", [(.16, .24), (.32, .48), (.52, .56), (.64, 1.36)]),
    "P14": ("ece", "Kirpiklerine bayıldım.", [(.08, .8), (.96, 1.92)]),
    "P15": ("eray", "Al ablacım paranı.", [(.32, .56), (.64, .96), (1.04, 1.74)]),
}
SES_VOL = {"P12": 1.15, "P02": 2.6}                 # P02 ağzının içinde (kayıt −32 dB): duyulur seviyeye
TAKE, D, L = {}, {}, {}
for r_, (kim, metin, wt) in REPLIK.items():
    mp3 = f"{SD}/{r_}.mp3"
    d = sure_oku(mp3) or (wt[-1][1] + 0.1)
    tok = metin.split()
    assert len(tok) == len(wt), r_
    words = [{"w": k, "start": a, "end": b} for k, (a, b) in zip(tok, wt)]
    sw = [dict(w, w=w["w"].strip(",.!?").replace("bağk", "bak").replace("yağ", "ya")) for w in words]
    TAKE[r_] = {"file": f"voice/{EP}/{r_}.mp3", "duration": round(d, 3), "words": words, "mouth": agiz_kue(sw), "text": metin}
    D[r_] = round(d, 3)


def at(r_, t):
    L[r_] = fr(t)
    return L[r_]


def ws(r_, i):
    return R3(L[r_] + VF + TAKE[r_]["words"][min(i, len(TAKE[r_]["words"]) - 1)]["start"])


def we(r_, i=-1):
    return R3(L[r_] + VF + TAKE[r_]["words"][i]["end"])


def ve(r_):
    return R3(L[r_] + VF + D[r_])


def konus(r_):
    return {"t": R3(L[r_] + VF), "cues": TAKE[r_]["mouth"]}


# ================================================================== ZAMAN ÇİZELGESİ
T = {}
# A) POV: göz ağır ağır açılır; Ece başparmağını sallar
at("P01", 1.55)
at("P02", ve("P01") + 0.3)
T["DUY"] = R3(we("P02", 1) + 0.12)          # Ece "dur canım"ı duyar: gözü Deniz'e
at("P03", ve("P02") + 0.12)
at("P04", ve("P03") + 0.35)
at("P05", ve("P04") + 0.22)
at("P06", ve("P05") + 0.28)
T["YAN"] = R3(ve("P06") + 0.05)             # Ece'nin "ne alaka" yan bakışı
at("P07", T["YAN"] + 1.05)
T["KALK"] = R3(L["P07"] + 0.55)             # POV doğrulur (kamera kalkar) -> kesme
T["C2"] = R3(T["KALK"] + 0.42)
# B) yan dünyası
at("P08", ve("P07") + 0.3)
T["C3"] = R3(L["P08"] - 0.15)
at("P09", ve("P08") + 0.25)
T["C4"] = R3(L["P09"] - 0.15)
T["DON9"] = R3(ve("P09") - 0.2)             # söylenerek döner, kapıya
T["C5"] = R3(ve("P09") + 1.05)
at("P10", T["C5"] + 0.45)
at("P11", ve("P10") + 0.25)
T["C6"] = R3(L["P11"] - 0.12)
T["C7"] = R3(ve("P11") + 0.1)               # Ece süzer (kıskanç)
at("P12", T["C7"] + 1.05)
at("P13", ve("P12") + 0.2)
T["C8"] = R3(L["P13"] - 0.12)
at("P14", ve("P13") + 0.15)
T["C9"] = R3(L["P14"] - 0.1)
T["C10"] = R3(ve("P14") + 0.15)             # kapı açılır, Eray girer
T["GIR"] = R3(T["C10"] + 0.2)
at("P15", T["GIR"] + 1.45)
T["VER"] = R3(we("P15", 2) + 0.05)          # para elden ele
T["DON15"] = R3(ve("P15") + 0.3)
T["ORTA"] = R3(T["DON15"] + 0.65)           # rakun orta parmak
T["C11"] = R3(T["ORTA"] - 0.25)             # zoom
SON = R3(T["ORTA"] + 2.0)

# ================================================================== KAT PLANI
E = (-0.3, 0.85)
R_P = (4.72, -1.72)                          # Eray ayakta (kapının önü)
E_P = (4.02, -2.32)                          # Ece (güney)
D_P = (4.12, -1.12)                          # Deniz (kuzey)
DIS = (6.1, -1.92)                           # kapının dışı
BOY_E, BOY_R, BOY_D = 1.62, 1.78, 1.68
DOOR_Z, CAM_X = -1.9, 5.4
RU = 462 / 507
U_R = 765 / (BOY_R * 0.93)
RAF_G1 = {"X0": 1.6, "X1": 3.6, "Z": -1.0, "D": 0.5, "H": 1.5}
RAF_G2 = {"X0": 1.6, "X1": 3.6, "Z": -3.0, "D": 0.5, "H": 1.5}
RAF_URUN = [["kola", "su", "kola"], ["cips"], ["biskuvi", "cikolata", "biskuvi"], ["cips", "enerji"]]
EKSIK = [[0, 1, sv, i] for sv, i in ((1, 4), (0, 5), (2, 4), (1, 3), (2, 5), (0, 4))]   # P1'de çalınanlar raftan eksik
bD = lambda P=D_P: (P[0], 1.56, P[1])
bE = lambda P=E_P: (P[0], 1.5, P[1])
bR = lambda P=R_P: (P[0], 1.66, P[1])

# ================================================================== KAMERA ÇÖZÜCÜ
def proj(c, th, ph, f, P):
    SN, CS, PS, PC = math.sin(th), math.cos(th), math.sin(ph), math.cos(ph)
    dx, dy, dz = P[0] - c[0], P[1] - c[1], P[2] - c[2]
    fw = dx * SN + dz * CS
    r = dx * CS - dz * SN
    u, d = dy * PC - fw * PS, max(0.12, fw * PC + dy * PS)
    return 540 + f * r / d, 960 - f * u / d


def kadrajla(c, hedef, f=None):
    """c = kamera (x, y, z); hedef = [((X, Y, Z), sx, sy), ...] -> yanKam (9). f verilmezse aranır (iki hedef gerekir)."""
    P0 = hedef[0][0]
    th0 = math.atan2(P0[0] - c[0], P0[2] - c[2])
    best = None
    fl = [f] if f else [400 + 20 * i for i in range(131)]
    for ff in fl:
        for i in range(-60, 61):
            th = th0 + math.radians(i * 0.5)
            for j in range(-30, 31):
                ph = math.radians(j * 1.0)
                e = 0
                for P, sx, sy in hedef:
                    x, y = proj(c, th, ph, ff, P)
                    e += (x - sx) ** 2 + (0 if sy is None else (y - sy) ** 2)
                if best is None or e < best[0]:
                    best = (e, th, ph, ff)
    _, th, ph, ff = best
    # ince ayar
    for _ in range(2):
        e0 = best
        for i in range(-10, 11):
            th = e0[1] + math.radians(i * 0.05)
            for j in range(-10, 11):
                ph = e0[2] + math.radians(j * 0.1)
                for ff in ([e0[3]] if f else [e0[3] + 4 * k for k in range(-5, 6)]):
                    e = sum((proj(c, th, ph, ff, P)[0] - sx) ** 2 + (0 if sy is None else (proj(c, th, ph, ff, P)[1] - sy) ** 2) for P, sx, sy in hedef)
                    if e < best[0]:
                        best = (e, th, ph, ff)
    _, th, ph, ff = best
    return (R3(c[0]), R3(c[1]), R3(c[2]), R3(c[0] + math.sin(th)), R3(c[1] + math.tan(ph)), R3(c[2] + math.cos(th)), R3(ff), 0, 960)


def it_(k, df=60, dx=0.0, dy=0.0, dz=0.0, roll=None):
    return (R3(k[0] + dx), R3(k[1] + dy), R3(k[2] + dz), R3(k[3] + dx), R3(k[4] + dy), R3(k[5] + dz), R3(k[6] + df), k[7] if roll is None else roll, k[8])


def bas_e(P=E):
    return (P[0], 1.5, P[1])


def bas_r(P):
    return (P[0], 1.66, P[1])




def yol(q, t0, pts, boy, hiz=1.25, bekle=None):
    """çok noktalı yürüyüş (sabit adım hızı; uçlarda yumuşama); varış zamanını döner"""
    v = hiz * boy / 1.62
    t = t0
    A(q, "yerW", t, pts[0][0], pts[0][1], boy, 0)
    top = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts[:-1], pts[1:]))
    sure = max(0.6, top / v)
    s = 0
    for a, b in zip(pts[:-1], pts[1:]):
        s += math.hypot(b[0] - a[0], b[1] - a[1])
        u = s / top
        w = u  # orta noktalar doğrusal; uçlarda yumuşama
        A(q, "yerW", t0 + sure * w, b[0], b[1], boy, 0)
    # kalkış/varış yumuşaması: ilk ve son %12'de yarım hız
    q.setdefault("yuru", []).append([R3(t0), R3(t0 + sure)])
    return R3(t0 + sure)


def bak_kam(q, t, kam, kisi, hedef, boy, hizli=False, son=None):
    return H.yan_bak_kam(q, t, kam, kisi, hedef, boy, hizli, son)




def omuz_dunya(kam, P, boy=BOY_R, sirt=False, hav=0.0):
    """rig omzundaki rakunun dünya noktası (önden sağda, sırttan solda)"""
    x, y, z, hx, hy, hz = kam[:6]
    th = math.atan2(hx - x, hz - z)
    sagx, sagz = math.cos(th), -math.sin(th)
    off = (98 / U_R) * (-1 if sirt else 1)
    return (R3(P[0] + sagx * off), R3(hav + 644 / U_R - 0.05), R3(P[1] + sagz * off))

# ================================================================== KAMERALAR (hepsi batı yanında: Deniz solda, Ece sağda; kapı arkada)
K1 = kadrajla((2.25, 1.5, -1.72), [(bD(), 300, 720), (bE(), 790, None)])                 # üçlü: Eray ortada, arkada cam kapı
K2 = kadrajla((3.0, 1.52, -1.5), [(bE(), 600, 720)], f=1500)                              # Ece tekli
K3 = kadrajla((3.05, 1.62, -2.2), [(bR(), 520, 700)], f=1250)                             # Eray orta plan (kapıya yürür)
K4 = kadrajla((2.7, 1.55, -1.72), [(bD(), 330, 740), (bE(), 760, None)])                 # ikili
K5 = kadrajla((3.0, 1.55, -1.9), [(bD(), 500, 720)], f=1500)                              # Deniz tekli
K6 = kadrajla((3.15, 1.52, -1.75), [(bE(), 560, 700)], f=1900)                            # Ece yakın
K9 = kadrajla((2.5, 1.55, -1.95), [(bE(), 800, 760), ((CAM_X, 1.2, DOOR_Z), 430, None)])  # giriş geniş

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad, view="yan"):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), view])
    if view == "yan":
        YK.append([R3(t0), *a])
        YK.append([R3(t1 - 0.005), *b])


def kam_at(t):
    for i in range(len(YK) - 1):
        a, b = YK[i], YK[i + 1]
        if a[0] <= t < b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            u = u * u * (3 - 2 * u)
            return tuple(x + (y - x) * u for x, y in zip(a[1:], b[1:]))
    return tuple(YK[-1][1:])


# ================================================================== ERAY (yan)
r = H.karakter("gozluk724", dogal=0.5, duyguGecis=0.25)
r["omuzRakun"] = [[0, 1]]
r["rakunBak"] = [[0, -0.3]]
r["rakunKucak"] = [[0, "cips,kola,cikolata,cips,biskuvi,su"]]
A(r, "yerW", 0, R_P[0], R_P[1], BOY_R, 0)
# P07: sersem; sendeler (ağırlık bir yana), "iyiyim iyiyim": eli havada "tamam tamam", mahcup
A(r, "duygu", 0, "yorgun"); A(r, "duygu", ws("P07", 1), "mahcup")
A(r, "egil", T["C2"], -4); A(r, "egil", T["C2"] + 0.35, 3); A(r, "egil", T["C2"] + 0.8, -1.5); A(r, "egil", T["C2"] + 1.3, 0)
A(r, "tilt", T["C2"], 4); A(r, "tilt", T["C2"] + 0.6, -2); A(r, "tilt", T["C2"] + 1.2, 0)
r["elL"] = [[0, *H.GEVSEK_L]]; r["elR"] = [[0, *H.GEVSEK_R]]
H.jest(r, "elR", ws("P07", 0) - 0.15, H.GEVSEK_R, (165, -560), sure=0.3, hazirlik=0.03, asma=0.04)
A(r, "elPozR", ws("P07", 0), "acik")
A(r, "elR", ws("P07", 1), 150, -575); A(r, "elR", ws("P07", 1) + 0.18, 175, -555); A(r, "elR", ws("P07", 2), 160, -570)   # [D] "tamam tamam" sallanan el
H.jest(r, "elR", ve("P07") + 0.1, (160, -570), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.02)
A(r, "elPozR", ve("P07") + 0.4, "rahat")
A(r, "goz", ws("P07", 0) - 0.3, 0); A(r, "goz", ws("P07", 0) - 0.24, 1); A(r, "goz", ws("P07", 0) - 0.12, 0)        # sersem göz kırpma
# P09: savunmacı, sinirli: başparmakla omzunun üstünden dışarıyı gösterir ("arabadan"), söylenerek döner, çıkar
A(r, "duygu", L["P09"] - 0.1, "ofkeli")
H.jest(r, "elR", ws("P09", 1) - 0.2, H.GEVSEK_R, (95, -650), sure=0.25, hazirlik=0.03, asma=0.04)
A(r, "elPozR", ws("P09", 1) - 0.1, "basparmak")
H.jest(r, "elR", ws("P09", 4), (95, -650), (175, -520), sure=0.3, hazirlik=0.02, asma=0.03)                       # "ne celallendin": el açılır
A(r, "elPozR", ws("P09", 4) + 0.1, "acik")
H.jest(r, "elR", T["DON9"], (175, -520), H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.02)
A(r, "elPozR", T["DON9"] + 0.3, "rahat")
A(r, "tilt", ws("P09", 5), -3); A(r, "tilt", ve("P09"), 0)
A(r, "yerW", T["DON9"] + 0.15, R_P[0], R_P[1], BOY_R, 0)
t_cik = yol(r, T["DON9"] + 0.15, [R_P, (5.3, -1.88), DIS], BOY_R, hiz=1.15)
UZAK = (8.5, -1.92)
A(r, "yerW", t_cik + 0.4, DIS[0], DIS[1], BOY_R, 0); A(r, "yerW", t_cik + 0.41, UZAK[0], UZAK[1], BOY_R, 0)
# geri gelir: kapıdan içeri, Ece'nin önüne; parayı uzatır (somurtkan), döner, çıkar
GEL = (4.62, -1.98)
A(r, "yerW", T["GIR"] - 0.01, DIS[0], DIS[1], BOY_R, 0)
t_gel = yol(r, T["GIR"], [DIS, (5.3, -1.92), GEL], BOY_R, hiz=1.1)
A(r, "duygu", T["GIR"], "soguk")
r["tutR"] = [[0, None], [T["GIR"], "para"], [T["VER"], None]]
A(r, "elPozR", T["GIR"], "tut")
H.jest(r, "elR", ws("P15", 1), H.GEVSEK_R, (-60, -560), sure=0.3, hazirlik=0.03, asma=0.04)       # [D] parayı Ece'ye uzatır (göğüs hizası, karşıya)
H.jest(r, "elR", T["VER"] + 0.15, (-60, -560), H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.02)
A(r, "elPozR", T["VER"] + 0.3, "rahat")
A(r, "yerW", T["DON15"], GEL[0], GEL[1], BOY_R, 0)
t_cik2 = yol(r, T["DON15"], [GEL, (5.3, -1.9), DIS], BOY_R, hiz=1.05)
r["sirt"] = [[0, 0], [T["DON9"] - 0.01, 0], [T["DON9"], 1], [T["C5"] - 0.01, 1], [T["C5"], 0], [T["DON15"] - 0.01, 0], [T["DON15"], 1]]
r["omuzRakun"] += [[T["DON9"] - 0.01, 1], [T["DON9"], 0], [T["C10"], 1], [T["DON15"] - 0.01, 1], [T["DON15"], 0]]
r["gizle"] = [[R3(t_cik + 0.3), T["C10"]]]
# bakışlar
for t0, kam, hedef in ((T["C2"], K1, bE()), (T["C3"], K2, bE()), (T["C4"], K3, bE()), (T["C10"], K9, bE())):
    A(r, "bak", t0, *H.yan_bakis(kam, R_P if t0 < T["C10"] else GEL, hedef, BOY_R))
A(r, "bak", T["C2"] + 0.2, *H.yan_bakis(K1, R_P, (R_P[0] - 0.6, 0.4, R_P[1]), BOY_R))       # önce yere (utanç), sonra Ece'ye
A(r, "bak", ws("P07", 2), *H.yan_bakis(K1, R_P, bE(), BOY_R))
r["konus"] = [konus(x) for x in ("P07", "P09", "P15")]
r["rakunBak"] += [[T["C2"], -0.5], [T["C4"], -0.6], [T["C10"], -0.6]]
r["isik"] = {"anahtar": {"aci": -60, "renk": "#fffaf2", "golge": "#4a4a5c", "yumusak": 0.85, "genis": 1.1, "guc": [[0, 0.42]]},
             "dolgu": [[0, 0.58]], "kenar": {"aci": -115, "renk": "#eef4ff", "guc": [[0, 0.26]]}, "hacim": 0.3, "ortam": "#eceef2"}
H.bitir(r)


def eray_konum(t):
    yw = sorted(r["yerW"], key=lambda x: x[0])
    if t <= yw[0][0]:
        return yw[0][1], yw[0][2]
    for a, b in zip(yw[:-1], yw[1:]):
        if a[0] <= t <= b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            return a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u
    return yw[-1][1], yw[-1][2]


# ================================================================== ÇEKİMLER
cek(0, T["C2"], None, None, "A POV: göz açılır, parmağımı takip et, müdür, fizyoterapist, doğrulur", view="yatPov")
cek(T["C2"], T["C3"], K1, it_(K1, 40), "Y1 üçlü: Eray sendeler, iyiyim iyiyim")
cek(T["C3"], T["C4"], K2, it_(K2, 80), "Y2 Ece: param?")
cek(T["C4"], T["C5"], K3, it_(K3, -40), "Y3 Eray: ablacım arabadan..., söylenerek çıkar")
cek(T["C5"], T["C6"], K4, it_(K4, 60), "Y4 ikili: Deniz Ece'ye bakar, benim paramı göndersin")
cek(T["C6"], T["C7"], K5, it_(K5, 70), "Y5 Deniz: sakin ol tatlım")
cek(T["C7"], T["C8"], K6, it_(K6, 140), "Y6 Ece yakın: süzer, kız da taş gibiymiş")
cek(T["C8"], T["C9"], it_(K5, 120), it_(K5, 170), "Y7 Deniz: bir şey mi dedin?")
cek(T["C9"], T["C10"], it_(K6, 60), it_(K6, 150), "Y8 Ece: kirpiklerine bayıldım")
cek(T["C10"], T["C11"], K9, it_(K9, 40), "Y9 giriş: Eray girer, al ablacım paranı, döner")
RK_SON = eray_konum(SON - 0.4)
K10 = kadrajla(K9[:3], [((RK_SON[0], 1.75, RK_SON[1]), 540, 900)], f=4800)
cek(T["C11"], SON, it_(K9, 40), K10, "Y10 rakuna zoom: orta parmak")
YK.sort(key=lambda x: x[0])

# ================================================================== RAKUN (Eray sırtını dönünce omzunda, bize dönük; ganimet kucağında)
rk = {"boy": 0.29, "golge": 0, "durus": [[0, "omuz"]], "kucak": [[0, "cips,kola,cikolata,cips,biskuvi,su"]], "dOn": 0.25, "bak": [[0, -0.1]]}
yw = []
for seg0, seg1 in ((T["DON9"], T["C5"]), (T["DON15"], SON)):
    n = int((seg1 - seg0) / 0.1) + 1
    for i in range(n + 1):
        t_ = min(seg1, seg0 + i * 0.1)
        P = eray_konum(t_)
        yw.append([R3(t_), *omuz_dunya(kam_at(t_ + 0.001), P, sirt=True)])
rk["yerW"] = yw
rk["gor"] = [[T["DON9"], T["C5"]], [T["DON15"], SON]]
o0 = T["ORTA"]
rk["orta"] = [[0, 0], [o0 - 0.25, 0], [o0, 1], [SON, 1]]                   # [D] kollarını kucaktan ayırmadan tek pati: orta parmak
rk["kafa"] = [[0, 0], [o0 - 0.3, 0], [o0 + 0.1, -6], [SON, -6]]
rk["bak"] = [[0, -0.1], [T["DON9"] + 0.4, -0.3], [o0 - 0.3, 0.0]]
rk["agiz"] = [[0, 0], [o0 + 0.05, 0], [o0 + 0.2, 0.12], [SON, 0.12]]      # [D] sırıtma
H.bitir(rk)
RAKUNLAR = [rk]

# ================================================================== ECE (yan)
LOOK_E = {"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}
ECE_ID = "ece_crop_etek"
e = H.karakter(ECE_ID, mk=H.MK_ECE, lookEk=LOOK_E, duyguGecis=0.25, dogal=0.4)
e["yerW"] = [[0, E_P[0], E_P[1], BOY_E, 0]]
e["elL"] = [[0, *H.GEVSEK_L]]; e["elR"] = [[0, *H.GEVSEK_R]]
A(e, "duygu", 0, "supheli")
# Y1: kollar kavuşuk bekler (para meselesi) [D]
H.jest(e, "elR", T["C2"], H.GEVSEK_R, (-40, -520), sure=0.01, hazirlik=0, asma=0); H.jest(e, "elL", T["C2"], H.GEVSEK_L, (40, -500), sure=0.01, hazirlik=0, asma=0)
A(e, "elPozR", T["C2"], "rahat"); A(e, "elPozL", T["C2"], "rahat")
# P08 "Param?": kollar çözülür, sağ el avuç yukarı uzanır; kaş kalkık, düz bakış
H.jest(e, "elL", L["P08"] - 0.2, (40, -500), H.GEVSEK_L, sure=0.3, hazirlik=0.0, asma=0.02)
H.jest(e, "elR", L["P08"] - 0.15, (-40, -520), (165, -520), sure=0.3, hazirlik=0.03, asma=0.04)
A(e, "elPozR", L["P08"], "acik")
A(e, "duygu", L["P08"] - 0.1, "soguk")
A(e, "tilt", L["P08"], 0); A(e, "tilt", ve("P08"), -4)          # [D] başı yana: "hadi"
# P09 boyunca el uzalı kalır, "ne celallendin"de geri çekilir (gözler devrilir)
H.jest(e, "elR", ws("P09", 5), (165, -520), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.02)
A(e, "elPozR", ws("P09", 5) + 0.3, "rahat")
A(e, "duygu", ws("P09", 5), "ofkeli")
# P10: mızmız; iki el açılır (kapıyı gösterir, sonra kendi üstünü)
A(e, "duygu", L["P10"] - 0.1, "ofkeli")                                 # öfkeli sitem (kullanıcı referansı)
H.jest(e, "elR", ws("P10", 1), H.GEVSEK_R, (175, -600), sure=0.3, hazirlik=0.03, asma=0.04)    # kapıya doğru
A(e, "elPozR", ws("P10", 1) + 0.1, "acik")
H.jest(e, "elR", ws("P10", 5), (175, -600), (30, -560), sure=0.3, hazirlik=0.02, asma=0.03)      # "üstümü başımı": kendi göğsüne
A(e, "elPozR", ws("P10", 5) + 0.1, "bitisik")
H.jest(e, "elR", ve("P10"), (30, -560), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.02)
A(e, "elPozR", ve("P10") + 0.3, "rahat")
A(e, "tilt", ws("P10", 3), 3); A(e, "tilt", ws("P10", 8), -3); A(e, "tilt", ve("P10") + 0.2, 0)
A(e, "duygu", ve("P10") + 0.3, "notr")
# Y6: Deniz'i baştan aşağı süzer (göz önce, baş az) -> kıskanç fısıltı; gözü kısılır
c7 = T["C7"]
A(e, "duygu", c7 + 0.1, "supheli")
A(e, "gozKis", c7, 0, 0); A(e, "gozKis", c7 + 0.5, 0.3, 0.3); A(e, "gozKis", ve("P12") + 0.1, 0, 0)
A(e, "duygu", L["P12"], "igrenmis"); A(e, "duygu", ve("P12"), "notr")
# P14: yakalandı -> zoraki gülüş (gulen), sonra tatlı gülümseme
A(e, "duygu", L["P14"], "mutlu")                                         # gülümseyerek (kahkaha yok)
A(e, "tilt", L["P14"], 0); A(e, "tilt", L["P14"] + 0.4, 5); A(e, "tilt", ve("P14") + 0.3, 2)
A(e, "goz", L["P14"] + 0.1, 0); A(e, "goz", L["P14"] + 0.3, 0.6); A(e, "goz", L["P14"] + 0.9, 0)    # gülerken kısılan gözler
# Y9: parayı alır (sağ el uzanır), Eray dönünce paraya bakıp sayar [D]
A(e, "duygu", T["GIR"] + 0.3, "soguk")
H.jest(e, "elR", T["VER"] - 0.35, H.GEVSEK_R, (175, -545), sure=0.3, hazirlik=0.03, asma=0.03)
e["tutR"] = [[0, None], [T["VER"], "para"]]
A(e, "elPozR", T["VER"], "tut")
H.jest(e, "elR", T["VER"] + 0.35, (175, -545), (60, -560), sure=0.35, hazirlik=0.0, asma=0.02)
# bakışlar
BK = lambda kam, hedef, P=E_P: H.yan_bakis(kam, P, hedef)
for t0, kam, hedef in ((T["C2"], K1, bR()), (T["C3"], K2, bR()), (T["C4"], K3, bR()), (T["C5"], K4, (CAM_X, 1.5, DOOR_Z)),
                       (T["C6"], K5, bD()), (T["C8"], K5, bD()), (T["C9"], K6, bD()), (T["C10"], K9, (CAM_X, 1.5, DOOR_Z))):
    A(e, "bak", t0, *BK(kam, hedef))
A(e, "bak", ws("P10", 3), *BK(K4, bD()))
A(e, "bak", c7, *BK(K6, bD())); A(e, "bak", c7 + 0.35, *BK(K6, (D_P[0], 0.5, D_P[1]))); A(e, "bak", c7 + 0.85, *BK(K6, bD()))   # süzme: yüz -> ayak -> yüz
A(e, "bak", L["P12"] - 0.05, *BK(K6, (E_P[0] - 1.2, 1.4, E_P[1] + 0.3)))                                                      # fısıltı: gözünü kaçırır
A(e, "bak", T["GIR"] + 0.6, *BK(K9, bR(GEL)))
A(e, "bak", T["VER"] + 0.4, *BK(K9, (E_P[0] - 0.2, 0.9, E_P[1] + 0.3)))
e["konus"] = [konus(x) for x in ("P08", "P10", "P12", "P14")]
H.dinle(e, [(L["P09"], ve("P09")), (L["P11"], ve("P11")), (L["P13"], ve("P13"))], tohum=219, bas=False)
e["isik"] = {"anahtar": {"aci": -62, "renk": "#fffaf2", "golge": "#4e5068", "yumusak": 0.85, "genis": 1.1, "guc": [[0, 0.4]]},
             "dolgu": [[0, 0.6]], "kenar": {"aci": -120, "renk": "#eef4ff", "guc": [[0, 0.24]]}, "hacim": 0.3, "ortam": "#eceef2"}
H.bitir(e)

# ================================================================== DENİZ (yan) — zarif, sakin, kendinden emin
d = H.karakter("hijab724", dogal=0.4, duyguGecis=0.3)
d["yerW"] = [[0, D_P[0], D_P[1], BOY_D, 0]]
d["elL"] = [[0, *H.GEVSEK_L]]; d["elR"] = [[0, *H.GEVSEK_R]]
A(d, "duygu", 0, "notr")
# çanta askısı omzunda: sol el askıda [D]
A(d, "elL", 0, -60, -640); A(d, "elPozL", 0, "tut")
# P11: yatıştırıcı; sağ el aşağı doğru "sakin" (avuç yere), baş eğik, yumuşak gülümseme
A(d, "duygu", L["P11"], "soguk")                                         # tepeden bakan "sakin ol tatlım"
H.jest(d, "elR", L["P11"], H.GEVSEK_R, (150, -500), sure=0.3, hazirlik=0.03, asma=0.03)
A(d, "elPozR", L["P11"] + 0.1, "bitisik")
A(d, "elR", ws("P11", 2), 150, -490); A(d, "elR", ws("P11", 2) + 0.2, 150, -510); A(d, "elR", ws("P11", 3), 150, -492)
H.jest(d, "elR", ve("P11"), (150, -492), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.02)
A(d, "elPozR", ve("P11") + 0.3, "rahat")
A(d, "tilt", L["P11"], 0); A(d, "tilt", L["P11"] + 0.4, 4); A(d, "tilt", ve("P11") + 0.4, 1)
# Y6 sırasında süzüldüğünü fark etmez; P13 masum merak (kaş kalkık, baş eğik)
A(d, "duygu", L["P13"] - 0.1, "supheli"); A(d, "tilt", L["P13"], 5); A(d, "duygu", ve("P13") + 0.2, "notr")
A(d, "duygu", L["P14"] + 1.4, "notr")
for t0, kam, hedef in ((T["C2"], K1, bR()), (T["C5"], K4, bE()), (T["C6"], K5, bE()), (T["C8"], K5, bE()), (T["C10"], K9, (CAM_X, 1.5, DOOR_Z))):
    A(d, "bak", t0, *H.yan_bakis(kam, D_P, hedef, BOY_D))
A(d, "bak", ws("P10", 0), *H.yan_bakis(K4, D_P, bE(), BOY_D))
A(d, "bak", T["GIR"] + 0.6, *H.yan_bakis(K9, D_P, bR(GEL), BOY_D))
d["konus"] = [konus(x) for x in ("P11", "P13")]
H.dinle(d, [(L["P10"], ve("P10")), (L["P12"], ve("P12")), (L["P14"], ve("P14"))], tohum=227, bas=False)
d["isik"] = e["isik"]
H.bitir(d)

# ================================================================== POV (Eray'ın gözü): Ece sağdan, Deniz soldan eğilir
pe = H.karakter(ECE_ID, mk=H.MK_ECE, lookEk=LOOK_E, duyguGecis=0.25, dogal=0.2)
pe["bas"] = [[0, 740, 720, 2300, -24]]
A(pe, "duygu", 0, "supheli")
A(pe, "bak", 0, -0.05, 0.25, -0.05)                                     # yerdekine (kameraya, aşağı) bakar
pe["elL"] = [[0, *H.GEVSEK_L]]; pe["elR"] = [[0, *H.GEVSEK_R]]; pe["elPozR"] = [[0, "rahat"]]
p01 = L["P01"]
# KULLANICI (11 Ara): "el bağımsız yerden geliyor, başparmak gösteriyor; Ece diğer elini kullansın, el bilekten ayrı olmasın".
# Referans meme: kol lense doğru uzanır (kısalmış üst kol), el büyük ve yüzün önünde, işaret parmağı yukarı; sağa sola sallanır.
# Motor: kolAciL (kol açıları + izdüşüm oranı, ekranda kısalma) + elOlcekL (lense yakın büyük el) + elAciL (parmak yönü). Açılar
# karakter düzleminde: ekran açısı = yerel + eğilme (-24) -> yerel = ekran + 24.
EA = 24
def kol_e(t, a1, r1, a2, r2, el=-90, s=1.0):
    A(pe, "kolAciL", t, a1 + EA, r1, a2 + EA, r2); A(pe, "elAciL", t, el + EA); A(pe, "elOlcekL", t, s)
SARK = (95 - EA, 1.0, 92 - EA, 1.0)                      # sarkık kol (ekranda aşağı)
pe["kolAciAra"] = [[0, T["C2"]]]
kol_e(0, *SARK, el=90 - EA, s=1.0)
kol_e(p01 - 0.45, *SARK, el=90 - EA, s=1.0)
kol_e(p01 - 0.2, -150, 0.6, -95, 0.8, s=1.6)             # telaşla kalkar (aşma)
SALLA = []                                                # (t, ekran a1, a2): parmak iki yüzün arasında sağa sola
for i_, sol in ((0, 1), (1, 0), (2, 1), (3, 0), (4, 1), (5, 0), (6, 1)):
    t_ = ws("P01", i_)
    SALLA.append((t_, -172 if sol else -128, -112 if sol else -78))
for t_, a1_, a2_ in SALLA:
    kol_e(t_, a1_, 0.6, a2_, 0.82, s=1.7)
kol_e(ve("P01") + 0.1, -150, 0.6, -95, 0.82, s=1.7)
kol_e(ve("P01") + 0.5, *SARK, el=90 - EA, s=1.0)
A(pe, "elPozL", 0, "rahat"); A(pe, "elPozL", p01 - 0.25, "isaret"); A(pe, "elPozL", ve("P01") + 0.35, "rahat")
# "Müdür": sol avuç Deniz'e (dur), kısık ve sert; bırakmaz, "Sen necisin?"ten sonra iner
kol_e(L["P03"] - 0.3, *SARK, el=90 - EA, s=1.0)
kol_e(L["P03"] - 0.05, -168, 0.62, -120, 0.85, el=-100, s=1.5)
kol_e(L["P03"] + 0.12, -165, 0.62, -116, 0.85, el=-96, s=1.5)
kol_e(L["P04"] + 0.6, -165, 0.62, -116, 0.85, el=-96, s=1.5)
kol_e(L["P04"] + 0.95, *SARK, el=90 - EA, s=1.0)
A(pe, "elPozL", L["P03"] - 0.2, "dur"); A(pe, "elPozL", L["P04"] + 0.9, "rahat")
A(pe, "duygu", p01 - 0.4, "korkmus")                                     # ilk yardım yapan sivil: panik
A(pe, "tilt", p01, 0); A(pe, "tilt", ws("P01", 3), 3); A(pe, "tilt", ve("P01"), 0)
# "dur canım"ı duyar: göz önce, sonra baş Deniz'e; "Müdür!"
H.don(pe, T["DUY"], (-0.05, 0.25, -0.05), (-0.45, 0.12, -0.4), sure=0.3)
A(pe, "duygu", T["DUY"] + 0.1, "ofkeli")
A(pe, "duygu", L["P05"], "soguk")                                       # "bişey değilim" düz
# P06 sonrası yan bakış: "ne alaka" — göz Deniz'e kayar, kaş kalkar, baş hafif geri
A(pe, "bak", T["YAN"] - 0.1, -0.05, 0.25, -0.05)
A(pe, "bak", T["YAN"] + 0.35, -0.55, 0.1, -0.12)
A(pe, "duygu", T["YAN"] + 0.2, "supheli"); A(pe, "tilt", T["YAN"], 0); A(pe, "tilt", T["YAN"] + 0.4, -4)
A(pe, "gozKis", T["YAN"] + 0.1, 0, 0); A(pe, "gozKis", T["YAN"] + 0.4, 0.25, 0.25)
pe["konus"] = [konus(x) for x in ("P01", "P03", "P05")]
H.bitir(pe)
pd = H.karakter("hijab724", dogal=0.25, duyguGecis=0.3)
pd["bas"] = [[0, 320, 780, 2250, 27]]
A(pd, "duygu", 0, "dusunceli")
A(pd, "bak", 0, 0.3, 0.9, 0.3); A(pd, "goz", 0, 0.45)                                          # başı çantada (kadraj dışı); parmağa BAKMAZ
pd["elL"] = [[0, 60, -420]]; pd["elR"] = [[0, 150, -400]]               # eller çantada (kadraj altı)
for k_, t_ in enumerate([0.5, 1.3, 2.4, 3.6, 4.7, 5.9, 7.1]):          # [D] çantayı karıştıran omuz/kol kıpırtısı
    A(pd, "elR", t_, 150 + (12 if k_ % 2 else -10), -400 + (14 if k_ % 2 else -6))
A(pd, "duygu", L["P02"] - 0.1, "ofkeli")                                # "işime karışma"
A(pd, "tilt", L["P02"], 0); A(pd, "tilt", ws("P02", 1), 4); A(pd, "tilt", ws("P02", 2), -2); A(pd, "tilt", ve("P02") + 0.2, 0)   # bakmadan, başını sallayarak "dur"
# P04: başını kaldırıp Ece'ye döner (göz önce): küçümseyen merak
A(pd, "goz", ve("P03"), 0.45); A(pd, "goz", ve("P03") + 0.15, 0)
H.don(pd, ve("P03") + 0.05, (0.3, 0.9, 0.3), (0.5, 0.05, 0.45), sure=0.35)
A(pd, "duygu", L["P04"] - 0.1, "ofkeli")                                # "sen hayırdır?"
A(pd, "duygu", L["P06"], "soguk")                                        # tepeden, küçümseyen
H.jest(pd, "elR", L["P06"] - 0.1, (150, -400), (40, -600), sure=0.3, hazirlik=0.03, asma=0.03)   # [D] eli göğsünde
A(pd, "elPozR", L["P06"], "bitisik")
A(pd, "tilt", L["P06"], 0); A(pd, "tilt", L["P06"] + 0.4, -3)
pd["konus"] = [konus(x) for x in ("P02", "P04", "P06")]
H.bitir(pd)
# lens dibindeki eller: Ece'nin başparmağı (sallanır, Eray'ın gözü izler) + "Müdür!" dur eli (Deniz'e doğru)
TH = [[p01 - 0.3, 1000, 1080, 150, -100], [p01, 560, 980, 190, -100]]
for i_, x_ in ((2, 300), (3, 300), (4, 800), (5, 800), (6, 330)):
    TH.append([ws("P01", i_), x_, 960 + (i_ % 2) * 20, 190, -100 + (x_ - 540) * 0.03])
TH += [[ve("P01"), 560, 980, 190, -100], [ve("P01") + 0.4, 1000, 1080, 150, -100]]
DUR = [[L["P03"] - 0.25, 1000, 1060, 160, -95], [L["P03"] + 0.05, 470, 1080, 165, -110], [L["P04"] + 0.5, 470, 1080, 165, -110], [L["P04"] + 0.9, 1000, 1060, 160, -95]]
POV_EL = []
# Eray'ın gözü parmağı gecikmeli ve eksik izler (0,1 sn geç, ~%45): dünya ters yöne kayar, parmak yine iki yüzün arasında kalır
BAKX = [[0, 0, 0], [p01 + 0.1, 0, 0]] + [[R3(t + 0.12), -70 if a1 < -150 else 70, 0] for t, a1, _ in SALLA] + [[ve("P01") + 0.3, 0, 0],
        [T["DUY"], -110, 0], [L["P05"], 90, 0], [L["P06"], -110, 0], [T["YAN"] + 0.2, 80, 0], [T["KALK"], 0, 0]]
YATPOV = {"kar": [pd, pe], "el": POV_EL, "bak": BAKX,
          "goz": [[0, 0], [0.35, 0.22], [0.75, 0.04], [1.2, 0.5], [1.5, 0.35], [2.0, 0.85], [2.6, 1], [L["P07"] + 0.25, 1], [L["P07"] + 0.4, 0.4], [L["P07"] + 0.55, 1]],
          "bulan": [[0, 26], [1.2, 16], [2.0, 9], [2.8, 4], [p01 + 0.4, 5], [ve("P01") + 0.3, 2.5], [T["KALK"], 2.5], [T["C2"], 18]],
          "elBulan": [[0, 0]], "kalk": [[0, 0], [T["KALK"], 0], [T["C2"], 0.55]],
          "sarsi": [[0, 6], [3.0, 3], [T["KALK"], 2], [T["C2"], 10]], "isik": [[0, 1.3], [2.5, 1.0]]}

# ================================================================== DÜNYA + SES
RAFLAR = [dict(RAF_G1, urun=RAF_URUN, eksik=EKSIK), dict(RAF_G2, urun=[["su", "kola"], ["biskuvi"], ["cips", "cips", "enerji"], ["cikolata", "sakiz"]])]
KAPI = [[0, 0], [T["DON9"] + 0.5, 0], [T["DON9"] + 1.1, 1], [t_cik + 0.6, 1], [t_cik + 1.3, 0], [T["C10"], 0], [T["C10"] + 0.5, 1], [t_gel + 0.4, 1],
        [t_gel + 1.1, 0], [T["DON15"] + 0.4, 0], [T["DON15"] + 1.0, 1]]
Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
rd = random.Random(1902)
SFX = [Es(0.0, "efekt/b12p3s_cinlama", 0.16, sure=3.2, zarf=[[0, 1], [2.4, 0.6], [3.2, 0]]),          # kulak çınlaması (sersem)
       Es(L["P02"] - 0.5, "efekt/b12p3s_kumas", 0.12, sure=2.6, zarf=[[0, 0], [0.3, 1], [2.3, 1], [2.6, 0]]),   # çanta karıştırma
       Es(L["P02"] + 0.6, "efekt/b10e_fermuar", 0.08, sure=0.6),
       Es(T["KALK"], "efekt/b12p3s_kumas", 0.18, sure=0.8, perde=0.9),                                  # doğrulurken kıyafet
       Es(T["DON9"] + 0.15, "efekt/el_market_adim", 0.12, sure=1.4, zarf=[[0, 0], [0.2, 1], [1.2, 1], [1.4, 0]]),
       Es(T["DON9"] + 1.0, "efekt/otomatik_kapi", 0.26, sure=1.4, zarf=[[0, 1], [1.1, 1], [1.4, 0]]),
       Es(T["C10"] + 0.4, "efekt/otomatik_kapi", 0.26, sure=1.4, zarf=[[0, 1], [1.1, 1], [1.4, 0]]),
       Es(T["C10"] + 0.45, "efekt/el_dingdong", 0.4),
       Es(T["GIR"] + 0.2, "efekt/el_market_adim", 0.12, sure=1.2, zarf=[[0, 0], [0.2, 1], [1.0, 1], [1.2, 0]]),
       Es(T["VER"] - 0.05, "efekt/b13_kagit_titrek", 0.16, sure=0.5),                                 # para hışırtısı
       Es(T["DON15"] + 0.1, "efekt/el_market_adim", 0.12, sure=1.5, zarf=[[0, 0], [0.2, 1], [1.3, 1], [1.5, 0]]),
       Es(T["DON15"] + 0.9, "efekt/otomatik_kapi", 0.26, sure=1.4, zarf=[[0, 1], [1.1, 1], [1.4, 0]])]
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 0.55], [2.6, 1.0], [SON, 1.0]]
ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]], "yatPov": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"ece": e, "eray": dict(r, id="gozluk724"), "deniz": dict(d, id="hijab724")}}, "rakun": RAKUNLAR, "raflar": RAFLAR, "yatPov": YATPOV,
         "flor": [[0, 1.0]], "florTek": [[0, 1, 1, 1, 1, 1, 1]], "saat": [[0, "03:01"]], "tvMod": [[0, 0]], "tvYak": [[0, 0.9]], "kapi": KAPI, "titre": {"yan": 0.3}}
WHO = {"ece": ECE_ID, "eray": "gozluk724", "deniz": "hijab724"}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k, v in sorted({**{k: v for k, v in T.items()}, **{f"L:{x}": t for x, t in L.items()}}.items(), key=lambda kv: kv[1]):
            print(f"{k:10s} {v}")
        print("SON", SON)
        sys.exit()
    satir = [(L[x], ve(x)) for x in L]
    sinir = H.vurus_sinirlari(satir, [s[0] for s in SHOTS], SON)
    ar = list(zip(sinir[:-1], sinir[1:]))
    BOL = sfx_bol.bol(SFX, ar, K)
    rl = {v: x for x, v in L.items()}
    beats, man = [], {}
    for j, (a, b) in enumerate(ar):
        ek = ins(a)
        x = rl.get(a)
        if x:
            tk = TAKE[x]
            bb = {"type": "line", "who": WHO[REPLIK[x][0]], "text": tk["text"], "emotion": "notr", "gapAfter": round((b - a) - D[x], 4), "ekle": ek}
            if x in SES_VOL:
                bb["vol"] = SES_VOL[x]
            man[f"m1_{j + 1:02d}"] = {"file": tk["file"], "duration": D[x], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{SD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "Rakun 2", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 18, "title": "Bölüm 18 · Rakun (2)", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX), "manifest", len(man))
    for q_, ad_ in ((r, "Eray"),):
        yw_ = sorted(q_["yerW"], key=lambda x: x[0])
        for t0, t1 in q_.get("yuru", []):
            seg = [x for x in yw_ if t0 - 1e-6 <= x[0] <= t1 + 1e-6]
            m = sum(math.hypot(b[1] - a[1], b[2] - a[2]) for a, b in zip(seg[:-1], seg[1:]))
            v = m / max(1e-6, t1 - t0)
            if not 0.7 * 1.37 <= v <= 1.3 * 1.37:
                print(f"UYARI {ad_} yürüyüş {t0}-{t1}: {v:.2f} m/sn")
