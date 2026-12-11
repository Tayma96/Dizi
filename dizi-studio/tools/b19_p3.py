"""7/24 Bölüm 18 PARÇA 3 (bölüm id 724-19-p3): "DOLABIN İÇİNDE". Çekim senaryosu: docs/diziler/724/b18-senaryo.md (P3 revizyonu).
Her şey ana oturumun doğaçlaması [D] (kullanıcı: "sen çıkar çekim senaryosunu, doğaçlama serbest"). Doğaüstü YOK (Elif'e benzemez):
Deniz bütün gece içecek dolabının içinde saklanıp Ece'yi izlemiş; final: canlı kayıtta dolapta İKİNCİ bir Deniz.
2D yan dünyası (Inserts18 b8_market) + GENEL modüller: güvenlik kamerası (engine/guvenlikKamera.tsx, p.cctv*), dolap önü (DolapOn, p.dolapOn),
buhar (BuharW, p.buhar). Kayıt görüntüleri (CCTV) aynı dünyanın tavan kamerasından; geçmiş olaylar çekim kesmelerinde yeniden kurulur.
Kullanım: python3 tools/b19_p3.py [--zaman]  -> public/episodes/724-19-p3.json + public/voice/724-19-p3/manifest.json
"""
import json
import math
import os
import subprocess
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
import sfx_bol  # noqa: E402

R3 = H.R3
A = H.anahtar
KARE = 30
VF = 2 / KARE
fr = lambda v: round(round(v * KARE) / KARE, 4)
EP = "724-19-p3"
SD = f"{K}/public/voice/{EP}"
VIS = {}
for _s, _v in (("aâ", "A"), ("e", "E"), ("iıîy", "I"), ("oö", "O"), ("uüû", "U"), ("mbp", "M"), ("fv", "F"), ("lnrtdszşcçjkgğh", "L")):
    for _c in _s:
        VIS[_c] = _v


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


def sure_oku(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode().strip())


# ================================================================== REPLİKLER (kelime zamanları ElevenLabs v4 çıktısından; zaman.json)
ZM = json.load(open(f"{SD}/zaman.json"))
REPLIK = {
    "P01": ("ece", "Paracıklarrr... gelin annenize gelin."),
    "P02": ("ece", "Dur bi dakka... o rakun ne aşırdı lan?"),
    "P03": ("ece", "Bak bak bak... kapüşona dolduruyo şerefsiz."),
    "P04": ("ece", "Fizyoterapist abla...?"),
}
SES_VOL = {"P04": 1.35}
TAKE, D, L = {}, {}, {}
for r_, (kim, metin) in REPLIK.items():
    tok = metin.split()
    wt = ZM[r_]
    assert len(tok) == len(wt), r_
    words = [{"w": k, "start": a, "end": b} for k, (a, b) in zip(tok, wt)]
    sw = [dict(w, w=w["w"].strip(",.!?").replace("rrr", "r")) for w in words]
    d = sure_oku(f"{SD}/{r_}.mp3")
    TAKE[r_] = {"file": f"voice/{EP}/{r_}.mp3", "duration": round(d, 3), "words": words, "mouth": agiz_kue(sw), "text": metin}
    D[r_] = round(d, 3)


def at(r_, t):
    L[r_] = fr(t)
    return L[r_]


def ws(r_, i):
    return R3(L[r_] + VF + TAKE[r_]["words"][min(i, len(TAKE[r_]["words"]) - 1)]["start"])


def ve(r_):
    return R3(L[r_] + VF + D[r_])


def konus(r_):
    return {"t": R3(L[r_] + VF), "cues": TAKE[r_]["mouth"]}


# ================================================================== ZAMAN ÇİZELGESİ (sn)
T = {}
at("P01", 0.35)                      # S1 kasa: para sevinci
T["C2"] = 4.3                        # Ece yakın: raftaki boşluk
at("P02", 4.75)
T["CC1"] = R3(ve("P02") + 0.2)       # CCTV canlı -> geri sar -> rakun kapüşona dolduruyor
T["SAR1"] = R3(T["CC1"] + 0.5)
T["OYN1"] = R3(T["SAR1"] + 1.3)
at("P03", T["OYN1"] + 0.05)
T["C4"] = R3(ws("P03", 2) + 0.35)    # Ece yakın: kıkırdar
T["CC2"] = R3(ve("P03") + 0.25)      # daha da geri: 01:12, Ece telefonu öper
T["OYN2"] = R3(T["CC2"] + 0.9)
T["C6"] = R3(T["OYN2"] + 1.75)       # Ece yakın: utanç -> gözü bir şeye takılır
T["CC3"] = R3(T["C6"] + 1.45)        # dolaba yakınlaştırma
T["ATL1"] = R3(T["CC3"] + 2.9)       # saat atlamaları (hep orada)
T["ATL2"] = R3(T["ATL1"] + 0.7)
T["ATL3"] = R3(T["ATL2"] + 0.7)
T["C8"] = R3(T["ATL3"] + 0.75)       # Ece yakın: dehşet, yutkunur
T["CC4"] = R3(T["C8"] + 1.5)         # ileri sar: Eray cama, düşer; bozulma; dolap kapısı kapanıyor, Deniz Eray'ın başında
T["OYN4"] = R3(T["CC4"] + 0.5)
T["BONK"] = R3(T["OYN4"] + 0.55)
T["BOZ"] = R3(T["BONK"] + 1.15)
T["BOZ2"] = R3(T["BOZ"] + 0.38)
T["C10"] = R3(T["BOZ2"] + 1.6)       # Ece yakın: gözler yavaşça kalkar
T["KD"] = R3(T["C10"] + 1.6)         # ters: Deniz karşısında
T["MOTOR"] = R3(T["KD"] + 0.75)
at("P04", T["KD"] + 2.65)
T["C12"] = R3(L["P04"] - 0.2)        # Ece yakın: fısıltı
T["CC5"] = R3(ve("P04") + 0.25)      # CANLI: dolapta ikinci yüz
T["GOZ5"] = R3(T["CC5"] + 2.0)
T["KD2"] = R3(T["CC5"] + 3.0)        # Deniz "şşşt"
T["SUS"] = R3(T["KD2"] + 0.4)
T["C14"] = R3(T["KD2"] + 1.9)        # Ece çok yakın
T["ZIL"] = R3(T["C14"] + 0.45)
T["SIYAH"] = R3(T["ZIL"] + 0.3)
SON = R3(T["SIYAH"] + 1.3)

# ================================================================== KAT PLANI (m)
E = (-0.3, 0.85)            # Ece tezgâhın arkasında
E_P = (4.02, -2.32)         # P2'de Eray'ın başında
D1 = (2.6, 0.92)           # S1: Deniz içecek dolabının önünde, sırtı dönük [D] (dolaba bakıyor: sonraki kayıtların habercisi)
D2 = (-0.28, -0.52)         # şimdi: tezgâhın tam karşısında
D_P = (4.12, -1.12)         # P2'de Eray'ın başında
DF = (4.2, 1.52)             # dolabın içi (kapı 2 ortası; kapılar 1-3 önde yeniden çizilir)
R_F1 = (2.75, -1.5)         # kayıt 02:58: Eray rafın önünde (kameraya dönük), rakun omzunda
KOS0, CAMK, YER = (3.25, -1.62), (5.24, -1.6), (4.95, -1.6)
BOY_E, BOY_R, BOY_D = 1.62, 1.78, 1.68
DF_HAV = 0.06               # dolaptaki yüzün gözleri iki raf arasındaki boşlukta
MON = (-0.3, 0.72, 0.55)    # tezgâhın altındaki monitör (Ece tarafı)
CAM_X, DOOR_Z = 5.4, -1.9
RAF_G1 = {"X0": 1.6, "X1": 3.6, "Z": -1.0, "D": 0.5, "H": 1.5}
RAF_G2 = {"X0": 1.6, "X1": 3.6, "Z": -3.0, "D": 0.5, "H": 1.5}
RAF_URUN = [["kola", "su", "kola"], ["cips"], ["biskuvi", "cikolata", "biskuvi"], ["cips", "enerji"]]
EKSIK = [[0, 1, sv, i] for sv, i in ((1, 4), (0, 5), (2, 4), (1, 3), (2, 5), (0, 4))]
bE = lambda P=E: (P[0], 1.5, P[1])
bD = lambda P=D2: (P[0], 1.56, P[1])
DOLAP2 = (DF[0], 1.55, 1.29)  # dolap kapısı 2: Deniz.in yüzü hizası (camda)


# ================================================================== KAMERA ÇÖZÜCÜ (b19_p2 ile aynı izdüşüm)
def proj(c, th, ph, f, P):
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
                e = sum((proj(c, th, ph, ff, P)[0] - sx) ** 2 + (0 if sy is None else (proj(c, th, ph, ff, P)[1] - sy) ** 2) for P, sx, sy in hedef)
                if best is None or e < best[0]:
                    best = (e, th, ph, ff)
    for _ in range(2):
        e0 = best
        for i in range(-10, 11):
            for j in range(-10, 11):
                for ff in ([e0[3]] if f else [e0[3] + 4 * k for k in range(-5, 6)]):
                    th, ph = e0[1] + math.radians(i * 0.05), e0[2] + math.radians(j * 0.1)
                    e = sum((proj(c, th, ph, ff, P)[0] - sx) ** 2 + (0 if sy is None else (proj(c, th, ph, ff, P)[1] - sy) ** 2) for P, sx, sy in hedef)
                    if e < best[0]:
                        best = (e, th, ph, ff)
    _, th, ph, ff = best
    return (R3(c[0]), R3(c[1]), R3(c[2]), R3(c[0] + math.sin(th)), R3(c[1] + math.tan(ph)), R3(c[2] + math.cos(th)), R3(ff), 0, 960)


def it_(k, df=60, dx=0.0, dy=0.0, dz=0.0, roll=None):
    return (R3(k[0] + dx), R3(k[1] + dy), R3(k[2] + dz), R3(k[3] + dx), R3(k[4] + dy), R3(k[5] + dz), R3(k[6] + df), k[7] if roll is None else roll, k[8])


# ================================================================== KAMERALAR
KS1 = kadrajla((-1.3, 1.5, -0.25), [(bE(), 330, 760), ((D1[0], 1.62, D1[1]), 850, None)])     # S1: Ece tezgâhta, arkada Deniz içecek dolabının önünde sırtı dönük
KE = kadrajla((1.15, 1.45, -0.25), [(bE(), 560, 720)], f=1850)                                    # Ece yakın (yan, müşteri tarafı)
KE2 = it_(KE, 300)                                    # Ece çok yakın, hafif alttan (monitör ışığı)
KC = kadrajla((-3.4, 2.7, 0.6), [(bE(), 420, 1180), (DOLAP2, 540, 620)])   # KAM 2 KASA: tezgâhın ucunun üstü, tezgâh boyunca; Ece önde (alt), içecek dolabı arkada (üst) — dikey kadrajda ikisi de okunur
KC4 = kadrajla((5.1, 2.7, -3.9), [((3.25, 1.65, -1.62), 250, None), ((4.95, 0.3, -1.6), 760, 1250)])   # KAM 1 KAPI: girişin iç köşesi; Eray koşup cama çarpar, yere düşer
KC3 = kadrajla((0.75, 2.6, -2.15), [((R_F1[0], 1.66, R_F1[1]), 560, 860)], f=1100)                       # KAM 3 REYON: rafların arası
KC3Z = kadrajla(KC3[:3], [((R_F1[0], 1.45, R_F1[1]), 540, 860)], f=KC3[6] * 2.4)                          # aynı kameradan Eray+rakuna dijital yakınlaşma (2.4x)
KCZ = kadrajla(KC4[:3], [((DF[0], 1.55, DF[1]), 540, 860)], f=KC4[6] * 4.5)                                        # aynı kameradan dolaba dijital yakınlaşma
KD = kadrajla((0.45, 1.52, 1.75), [(bD(), 560, 760)], f=1700)                                     # ters: Ece'nin yanından Deniz (tezgâhın ardında)
KD2 = it_(kadrajla((0.3, 1.5, 1.5), [(bD(), 540, 800)], f=2100), 0)

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), "yan"])
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


cek(0, T["C2"], KS1, it_(KS1, 60), "S1 kasa: Paracıklarrr, para öpülür; arkada Deniz sırtı dönük")
cek(T["C2"], T["CC1"], KE, it_(KE, 90), "S2 Ece yakın: rafta boşluk, dur bi dakka, monitöre eğilir")
cek(T["CC1"], T["C4"], KC3, KC3Z, "CC1 kayıt: canlı -> geri sar -> 02:58 rakun kapüşona dolduruyor (oynatınca Eray'a yakınlaşır)")
YK[-1:-1] = [[R3(T["OYN1"] + 0.3), *KC3], [R3(T["OYN1"] + 1.5), *KC3Z]]                              # yakınlaşma yalnız oynatma başlayınca
cek(T["C4"], T["CC2"], KE2, it_(KE2, 70), "S4 Ece çok yakın (monitör ışığı): kıkırdar, şerefsiz")
cek(T["CC2"], T["C6"], KC, KC, "CC2 kayıt: daha geri, 01:12, Ece telefonu öper; dolapta yüz (seyirci görür)")
cek(T["C6"], T["CC3"], KE2, it_(KE2, 50), "S6 Ece: utanç, sonra gözü takılır")
cek(T["CC3"], T["C8"], KC4, KCZ, "CC3 kayıt: dolaba yakınlaşma -> Deniz şişelerin arasında; saat atlamaları")
YK[-1:-1] = [[R3(T["CC3"] + 2.6), *KCZ]]                                                          # yakınlaşma etiketle (ZOOM) aynı anda biter
cek(T["C8"], T["CC4"], KE2, it_(KE2, 120), "S8 Ece: dehşet, yutkunur")
cek(T["CC4"], T["C10"], KC4, KC4, "CC4 kayıt: ileri sar, Eray cama, düşer; bozulma; dolap kapısı kapanıyor, Deniz Eray'ın başında")
cek(T["C10"], T["KD"], KE, it_(KE, 140), "S10 Ece: gözler monitörden yavaşça kalkar")
cek(T["KD"], T["C12"], KD, it_(KD, 160), "S11 ters: Deniz karşısında, gülümser, nefesi buhar; motor susar")
cek(T["C12"], T["CC5"], KE2, it_(KE2, 140), "S12 Ece: Fizyoterapist abla...?")
cek(T["CC5"], T["KD2"], KC4, KCZ, "CC5 CANLI: dolapta ikinci yüz, gözler kameraya")
cek(T["KD2"], T["C14"], KD2, it_(KD2, 120), "S14 Deniz: şşşt")
cek(T["C14"], SON, KE2, it_(KE2, 420), "S15 Ece çok yakın -> zil -> siyah")
YK.sort(key=lambda x: x[0])
CCTV_ARA = [(T["CC1"], T["C4"]), (T["CC2"], T["C6"]), (T["CC3"], T["C8"]), (T["CC4"], T["C10"]), (T["CC5"], T["KD2"])]


def ara_dis(t0, t1):
    """[t0,t1) dışı (gizle aralıkları için)"""
    return [[-1, R3(t0 - 0.001)], [R3(t1), 999]]


# ================================================================== ECE (şimdi + kayıttaki geçmiş hâli)
LOOK_E = {"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}
ECE_ID = "ece_crop_etek"
e = H.karakter(ECE_ID, mk=H.MK_ECE, lookEk=LOOK_E, duyguGecis=0.25, dogal=0.4)
e["yerW"] = [[0, E[0], E[1], BOY_E, 0]]
BK = lambda kam, hedef, P=E: H.yan_bakis(kam, P, hedef)
# S1: iki eliyle para destesi; "Paracıklarrr" yelpaze, öpücük (para dudakta), "gelin annenize" göğse bastırır [D]
e["tutR"] = [[0, "para"], [T["C2"], None]]
A(e, "duygu", 0, "mutlu")
A(e, "elPozR", 0, "tut")
H.jest(e, "elR", 0.0, H.GEVSEK_R, (70, -600), sure=0.3, hazirlik=0.03, asma=0.04)
A(e, "elR", ws("P01", 0) + 0.5, 95, -640); A(e, "elR", ws("P01", 0) + 0.9, 60, -620); A(e, "elR", ws("P01", 0) + 1.3, 90, -650)   # yelpaze gibi sallar
H.jest(e, "elR", ws("P01", 1) - 0.25, (90, -650), (18, -770), sure=0.22, hazirlik=0.02, asma=0.03)                               # öpücük: para dudakta
A(e, "egil", ws("P01", 1) - 0.2, 0); A(e, "egil", ws("P01", 1), 3); A(e, "egil", ws("P01", 1) + 0.4, 0)
A(e, "goz", ws("P01", 1) - 0.1, 0); A(e, "goz", ws("P01", 1), 0.9); A(e, "goz", ws("P01", 1) + 0.35, 0)
H.jest(e, "elR", ws("P01", 1) + 0.3, (18, -770), (-30, -610), sure=0.25, hazirlik=0.0, asma=0.03)                                  # göğse bastırır
A(e, "tilt", 0, 3); A(e, "tilt", ws("P01", 0) + 0.6, -4); A(e, "tilt", ws("P01", 0) + 1.2, 4); A(e, "tilt", ws("P01", 2), -3); A(e, "tilt", ve("P01"), 0)
A(e, "bak", 0, *BK(KS1, (E[0] + 0.3, 1.0, E[1] - 0.6)))                                                                            # paraya
# S2: eller iner, gözü raftaki boşluğa takılır, kaş çatılır; "dur bi dakka"; monitöre eğilir
H.jest(e, "elR", T["C2"] - 0.05, (-30, -610), H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.02)
A(e, "elPozR", T["C2"], "rahat")
A(e, "duygu", T["C2"] + 0.25, "supheli")
A(e, "bak", T["C2"], *BK(KE, (2.6, 0.9, -0.8))); A(e, "bak", T["C2"] + 0.9, *BK(KE, (2.6, 0.75, -0.8)))
A(e, "gozKis", T["C2"] + 0.3, 0, 0); A(e, "gozKis", T["C2"] + 0.7, 0.35, 0.35)
A(e, "bak", ws("P02", 3), *BK(KE, MON))                                                                                              # "o rakun": monitöre
A(e, "tilt", ws("P02", 3), 0); A(e, "tilt", ws("P02", 3) + 0.3, 6)
A(e, "egil", ws("P02", 3), 0); A(e, "egil", ve("P02"), 6)
# kayıt 02:58 (CC1 oynatma): geçmişteki Ece tezgâhta, rafın önündeki Eray'a bakar (tarafsız)
A(e, "egil", T["SAR1"] - 0.01, 6); A(e, "egil", T["SAR1"], 0)
A(e, "bak", T["SAR1"], *BK(KC3, (R_F1[0], 1.6, R_F1[1])))
A(e, "duygu", T["SAR1"], "notr"); A(e, "gozKis", T["SAR1"], 0, 0)
# S4 (şimdi): monitöre eğik, kıkırdar (burundan), "şerefsiz" [D]
A(e, "egil", T["C4"] - 0.01, 0); A(e, "egil", T["C4"], 6)
A(e, "bak", T["C4"], *BK(KE2, MON))
A(e, "duygu", T["C4"], "alayci"); A(e, "tilt", T["C4"], 6); A(e, "tilt", T["C4"] + 0.5, 3)
# CC2 kayıt 01:12: Ece telefonla öz çekim, telefonu öpmeye uzanır (P1 açılışı) [D]
O2 = T["OYN2"]
e["tutR"] += [[T["CC2"], "telefonArka16"], [T["C6"], None]]
A(e, "elR", T["CC2"] - 0.01, *H.GEVSEK_R)                                                       # S4 boyunca el yerinde kalsın
A(e, "egil", T["CC2"] - 0.01, 6); A(e, "egil", T["CC2"], 0)
A(e, "duygu", T["CC2"], "mutlu")
A(e, "elR", T["CC2"], 60, -760); A(e, "elPozR", T["CC2"], "tut")
A(e, "bak", T["CC2"], *BK(KC, (E[0] + 0.2, 1.62, E[1] - 0.35)))
A(e, "elR", O2 + 0.4, 60, -760); A(e, "elR", O2 + 0.75, 30, -800); A(e, "egil", O2 + 0.4, 0); A(e, "egil", O2 + 0.75, 5)       # telefona doğru
A(e, "goz", O2 + 0.7, 0); A(e, "goz", O2 + 0.8, 0.9); A(e, "goz", O2 + 1.4, 0.9); A(e, "goz", O2 + 1.5, 0)
# S6 (şimdi): utanç (yüzünü buruşturur, eli alnına), sonra gözü monitörde bir şeye takılır, donar
A(e, "egil", T["C6"] - 0.01, 5); A(e, "egil", T["C6"], 6); A(e, "goz", T["C6"], 0)
A(e, "duygu", T["C6"], "mahcup")
A(e, "elR", T["C6"] - 0.01, 30, -800); A(e, "elR", T["C6"], *H.GEVSEK_R)                        # kayıttaki telefon eli şimdiye taşınmasın
A(e, "elPozR", T["C6"], "bitisik")
H.jest(e, "elR", T["C6"] + 0.05, H.GEVSEK_R, (40, -800), sure=0.3, hazirlik=0.03, asma=0.03)                                        # eli alnına
A(e, "bak", T["C6"], *BK(KE2, MON))
A(e, "goz", T["C6"] + 0.2, 0); A(e, "goz", T["C6"] + 0.35, 0.6); A(e, "goz", T["C6"] + 0.65, 0)
A(e, "duygu", T["C6"] + 0.95, "supheli")
H.jest(e, "elR", T["C6"] + 0.9, (40, -800), H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.02)
A(e, "elPozR", T["C6"] + 1.2, "rahat")
A(e, "gozKis", T["C6"] + 0.95, 0, 0); A(e, "gozKis", T["C6"] + 1.2, 0.3, 0.3)
A(e, "tilt", T["C6"] + 0.9, 6); A(e, "tilt", T["C6"] + 1.3, 2)
# CC3 kayıt (geniş -> dolap): Ece tezgâhta telefonla (önemsiz; kadrajdan çıkar)
# S8 (şimdi): dehşet, göz kırpmaz, yutkunur
c8 = T["C8"]
A(e, "duygu", c8, "korkuGercek"); A(e, "gozKis", c8, 0, 0); A(e, "gozSok", c8, 0.2); A(e, "gozSok", c8 + 0.5, 0.5)
A(e, "bak", c8, *BK(KE2, MON)); A(e, "egil", c8, 6)
e["yutkun"] = [[0, 0], [c8 + 0.6, 0], [c8 + 0.8, 1], [c8 + 1.1, 0]]
# CC4 kayıt (03:00:41, P1 sonu): Eray cama çarpar; Ece tezgâhtan fırlar, dolanır (kosma) -> bozulma sonrası Eray'ın başında
A(e, "egil", T["CC4"] - 0.01, 6); A(e, "egil", T["CC4"], 0); A(e, "gozSok", T["CC4"], 0)
A(e, "duygu", T["CC4"], "notr")
A(e, "bak", T["CC4"], *BK(KC4, (4.0, 1.5, -1.6)))
A(e, "duygu", T["BONK"] + 0.15, "korkmus")
A(e, "yerW", T["BONK"] + 0.25, E[0], E[1], BOY_E, 0)
A(e, "yerW", T["BOZ"], 1.6, 0.95, BOY_E, 0)                                                     # tezgâhın ucuna koşar
e.setdefault("kos", []).append([R3(T["BONK"] + 0.25), T["BOZ"]])
A(e, "yerW", T["BOZ2"] - 0.01, 1.6, 0.95, BOY_E, 0); A(e, "yerW", T["BOZ2"], E_P[0], E_P[1], BOY_E, 0)   # bozulmadan sonra Eray'ın başında
A(e, "bak", T["BOZ2"], *BK(KC4, (YER[0], 0.3, YER[1]), E_P)); A(e, "egil", T["BOZ2"], 8)
# S10 (şimdi): tezgâhta; gözler monitörden yavaşça kalkar (önce göz, sonra baş)
A(e, "yerW", T["C10"] - 0.01, E_P[0], E_P[1], BOY_E, 0); A(e, "yerW", T["C10"], E[0], E[1], BOY_E, 0)
A(e, "egil", T["C10"] - 0.01, 8); A(e, "egil", T["C10"], 6); A(e, "egil", T["C10"] + 1.3, 0)
A(e, "duygu", T["C10"], "korkuGercek"); A(e, "gozSok", T["C10"], 0.4)
A(e, "bak", T["C10"], *BK(KE, MON)); A(e, "bak", T["C10"] + 0.75, *BK(KE, (D2[0], 1.0, D2[1]))); A(e, "bak", T["C10"] + 1.35, *BK(KE, bD()))
A(e, "tilt", T["C10"], 5); A(e, "tilt", T["C10"] + 1.3, 0)
e["kirpmaz"] = [[T["C8"], T["CC4"]], [T["C10"], SON]]
# S11: kadrajda değil (KD Ece'nin yanından) -> gizli; S12: fısıltı, kıpırdamaz; S15: çok yakın, gözü yavaşça omzuna doğru kayar
A(e, "duygu", T["C12"], "dehsetGercek"); A(e, "gozSok", T["C12"], 0.55)
A(e, "bak", T["C12"], *BK(KE2, bD()))
A(e, "bak", T["C14"], *BK(KE2, bD())); A(e, "bak", T["C14"] + 0.35, *BK(KE2, (E[0] + 0.9, 1.4, E[1] + 0.4)))
e["konus"] = [konus(x) for x in ("P01", "P02", "P03", "P04")]
e["isik"] = {"anahtar": {"aci": -62, "renk": "#fffaf2", "golge": "#4e5068", "yumusak": 0.85, "genis": 1.1, "guc": [[0, 0.4]]},
             "dolgu": [[0, 0.6]], "kenar": {"aci": -120, "renk": "#eef4ff", "guc": [[0, 0.24]]}, "hacim": 0.3, "ortam": "#eceef2"}
e["isikRenk"] = [[0, "#fffaf2"], [T["C4"], "#d6f4e6"], [T["CC2"], "#fffaf2"], [T["C6"], "#d6f4e6"], [T["CC3"], "#fffaf2"], [T["C8"], "#d6f4e6"],
                 [T["CC4"], "#fffaf2"], [T["C10"], "#d6f4e6"]]
e["gizle"] = [[T["KD"], R3(T["C12"] - 0.001)], [T["KD2"], R3(T["C14"] - 0.001)]]
H.bitir(e)

# ================================================================== DENİZ (şimdi): S1 rafın önünde sırtı dönük; S11+ tezgâhın karşısında; kayıtlarda dolabın içinde
d = H.karakter("hijab724", dogal=0.15, duyguGecis=0.4)
d["yerW"] = [[0, D1[0], D1[1], BOY_D, 0]]
d["sirt"] = [[0, 1], [T["SAR1"], 0]]
A(d, "elL", 0, -60, -640); A(d, "elPozL", 0, "tut")                    # çanta askısı
A(d, "duygu", 0, "notr")
# kayıtlar (geri sarmadan itibaren): dolabın içinde; gözleri iki raf arasındaki boşlukta, Ece'ye kilitli [D]
A(d, "yerW", T["SAR1"] - 0.01, D1[0], D1[1], BOY_D, 0); A(d, "yerW", T["SAR1"], DF[0], DF[1], BOY_D, DF_HAV)
A(d, "bak", T["SAR1"], *H.yan_bakis(KC3, DF, bE(), BOY_D)); A(d, "bak", T["CC2"], *H.yan_bakis(KC, DF, bE(), BOY_D))
A(d, "duygu", T["SAR1"], "notr")
A(d, "bak", T["CC3"], *H.yan_bakis(KCZ, DF, bE(), BOY_D))
d["kirpmaz"] = [[T["SAR1"], SON]]
# kayıtlarda yalnız yüzü görünür: kapı 2 camında iki raf (1.36 / 1.72 m) arasındaki boşluk; kapı açılınca (BOZ2) çıkar
YUZ_PENCERE = [3.9, 4.5, 1.3, 1.74, 1.29]
T_AC = R3(T["BONK"] + 0.6)          # kayıtta dolap kapağı açılır (Eray yerde) [D]
d["kirpW"] = [[T["SAR1"], R3(T_AC + 0.3), *YUZ_PENCERE]]
# kayıttaki Deniz (yalnız CCTV kayıtlarında): tekinsiz yüz — kalem ucu gözbebeği, pörtlek göz, allık yok, mum gibi solgun; şimdiki Deniz aynen kalır (kullanıcı) [D]
KAYIT_YUZ = {"tekinsiz": {"gozKapak": 0.08, "gozBuyuk": 1.2, "bebek": 0.62, "kirpmaz": True}, "allikK": 0, "gozAlti": True}
d["lookEk"] = KAYIT_YUZ
d["lookEkAra"] = [[T["SAR1"], T["C10"]]]
d["mumParlak"] = [[0, 0], [T["SAR1"] - 0.01, 0], [T["SAR1"], 0.25], [T["C10"] - 0.01, 0.25], [T["C10"], 0]]
# gece kaydı: yüz karanlıkta seçilmez, yalnız gözler kızılötesinde parlar; kameraya bakınca yansıma en güçlü [D]
d["karanlik"] = [[0, 0], [T["SAR1"] - 0.01, 0], [T["SAR1"], 1], [R3(T_AC + 0.3), 1], [R3(T_AC + 1.0), 0.8], [T["C10"] - 0.01, 0.8], [T["C10"], 0]]
d["gozParla"] = [[0, 0], [T["SAR1"] - 0.01, 0], [T["SAR1"], 0.45], [T["ATL3"], 0.45], [R3(T["ATL3"] + 0.25), 1], [T["C10"] - 0.01, 1], [T["C10"], 0]]
A(d, "bak", T["ATL3"], *H.yan_bakis(KCZ, DF, KC4[:3], BOY_D))                  # 02:57: gözler kayıt kamerasına döner
# saat atlamalarında baş açısı küçük farklar (hep aynı yerde ama hep izliyor)
A(d, "tilt", T["ATL1"], 3); A(d, "tilt", T["ATL2"], -2); A(d, "tilt", T["ATL3"], 1)
# CC4: bozulmadan sonra Eray'ın başında, yere bakar
# kapak açılır, soğuk buhar; Deniz dolaptan iner ve sakin adımlarla yerdeki Eray'a yürür (kesintisiz, görünür) [D]
A(d, "yerW", T_AC, DF[0], DF[1], BOY_D, DF_HAV); A(d, "yerW", R3(T_AC + 0.55), DF[0], 1.05, BOY_D, 0)
A(d, "yerW", R3(T_AC + 2.3), D_P[0], D_P[1], BOY_D, 0)
d.setdefault("yuru", []).append([R3(T_AC + 0.55), R3(T_AC + 2.3)])
A(d, "bak", T_AC, *H.yan_bakis(KC4, DF, (YER[0], 0.3, YER[1]), BOY_D))
A(d, "bak", R3(T_AC + 2.3), *H.yan_bakis(KC4, D_P, (YER[0], 0.3, YER[1]), BOY_D))
# S11+ şimdi: tezgâhın karşısında; eller önde kavuşuk; yumuşak gülümseme; göz kırpmaz; çok yavaş baş eğme
A(d, "yerW", T["C10"] - 0.01, D_P[0], D_P[1], BOY_D, 0); A(d, "yerW", T["C10"], D2[0], D2[1], BOY_D, 0)
A(d, "elL", T["C10"], -40, -540); A(d, "elR", T["C10"], 30, -545); A(d, "elPozL", T["C10"], "rahat"); A(d, "elPozR", T["C10"], "rahat")
A(d, "duygu", T["KD"], "mutlu")
A(d, "bak", T["KD"], *H.yan_bakis(KD, D2, bE(), BOY_D))
A(d, "tilt", T["KD"], 0); A(d, "tilt", T["KD"] + 2.4, 4)
# CC5 canlı kayıtta tezgâhın önünde (kameradan uzak, önemsiz); S14 "şşşt": sağ işaret parmağı dudağına, yavaş [D]
A(d, "bak", T["KD2"], *H.yan_bakis(KD2, D2, bE(), BOY_D))
A(d, "elPozR", T["KD2"] + 0.2, "isaretYukari")
H.jest(d, "elR", T["SUS"], (30, -545), (6, -692), sure=0.55, hazirlik=0.0, asma=0.01)
A(d, "duygu", T["SUS"] + 0.3, "notr")
d["elAciR"] = [[R3(T["SUS"] + 0.5), -100]]                                      # parmak dik, dudakların üstünde (ilk anahtardan önce kol yönü)
d["konus"] = []
d["isik"] = e["isik"]
H.bitir(d)

# ikinci Deniz (CANLI kayıtta dolabın içinde): yalnız CC5'te
d2 = H.karakter("hijab724", dogal=0.0, duyguGecis=0.5)
d2["yerW"] = [[0, DF[0], DF[1], BOY_D, DF_HAV]]
KC5 = YK[[i for i, y in enumerate(YK) if y[0] == T["CC5"]][0]][1:]
A(d2, "bak", 0, *H.yan_bakis(KC5, DF, bE(), BOY_D))
A(d2, "bak", T["GOZ5"], *H.yan_bakis(KC5, DF, KC4[:3], BOY_D))           # gözler yavaşça güvenlik kamerasına (seyirciye)
A(d2, "bak", T["GOZ5"] + 0.5, *H.yan_bakis(KC5, DF, KC4[:3], BOY_D))
A(d2, "duygu", 0, "notr")
d2["kirpmaz"] = [[0, SON]]
d2["lookEk"] = KAYIT_YUZ; d2["mumParlak"] = [[0, 0.25]]
d2["karanlik"] = [[0, 1]]
d2["gozParla"] = [[0, 0.4], [T["GOZ5"], 0.4], [T["GOZ5"] + 0.3, 1]]      # canlı: gözler kameraya dönünce parlar
d2["kirpW"] = [[0, SON, *YUZ_PENCERE]]
d2["gizle"] = ara_dis(T["CC5"], T["KD2"])
H.bitir(d2)

# ================================================================== ERAY + RAKUN (yalnız kayıtlarda)
r = H.karakter("gozluk724", dogal=0.4, duyguGecis=0.25)
r["omuzRakun"] = [[0, 1]]
r["rakunBak"] = [[0, -0.3]]
KUCAK = ["cips,kola,cikolata,cips,biskuvi", "cips,kola,cikolata,cips", "cips,kola,cikolata", "cips,kola", "cips", ""]
r["rakunKucak"] = [[0, KUCAK[0]]]
for i, k_ in enumerate(KUCAK[1:]):
    r["rakunKucak"].append([R3(T["OYN1"] + 0.35 + 0.42 * i), k_])                     # rakun ganimeti tek tek kapüşona atar
    r["rakunBak"] += [[R3(T["OYN1"] + 0.2 + 0.42 * i), 0.5], [R3(T["OYN1"] + 0.38 + 0.42 * i), -0.2]]
A(r, "yerW", 0, R_F1[0], R_F1[1], BOY_R, 0)
A(r, "bak", 0, *H.yan_bakis(KC3, R_F1, bE(), BOY_R))
# oynatmada: rakun doldururken Eray etrafı kollar (önce kasaya, sonra girişe, sonra kameraya kısa bakış) [D]
A(r, "bak", T["OYN1"] + 0.4, *H.yan_bakis(KC3Z, R_F1, bE(), BOY_R)); A(r, "bak", T["OYN1"] + 1.3, *H.yan_bakis(KC3Z, R_F1, (5.3, 1.5, -1.9), BOY_R))
A(r, "bak", T["OYN1"] + 2.1, *H.yan_bakis(KC3Z, R_F1, KC3[:3], BOY_R)); A(r, "bak", T["OYN1"] + 2.5, *H.yan_bakis(KC3Z, R_F1, bE(), BOY_R))
r["rakunUzan"] = [[0, 0]] + [x for i in range(5) for x in ([R3(T["OYN1"] + 0.2 + 0.42 * i), 0], [R3(T["OYN1"] + 0.3 + 0.42 * i), 0.7], [R3(T["OYN1"] + 0.4 + 0.42 * i), 0])]   # her ürün için kapüşona uzanır
A(r, "duygu", 0, "notr")
# geri sarmada (SAR1..OYN1) Eray rafın önünde ileri geri titrek yürür (geri sarılan görüntü) [D]
for i in range(6):
    t_ = R3(T["SAR1"] + 0.2 * i)
    A(r, "yerW", t_, R_F1[0] + (0.35 if i % 2 else -0.1), R_F1[1] - 0.05 * (i % 3), BOY_R, 0)
A(r, "yerW", T["OYN1"], R_F1[0], R_F1[1], BOY_R, 0)
# CC4: koşar, cama kafa, düşer (P1 sonu, kayıttan)
A(r, "yerW", T["CC4"], KOS0[0] - 0.6, KOS0[1], BOY_R, 0)
A(r, "yerW", T["OYN4"], KOS0[0], KOS0[1], BOY_R, 0)
A(r, "yerW", T["BONK"], CAMK[0], CAMK[1], BOY_R, 0)
r["kos"] = [[T["CC4"], T["BONK"]]]
r["sirt"] = [[0, 0], [T["CC4"], 1], [T["BONK"] + 0.1, 0]]
B = T["BONK"]
A(r, "duygu", B, "aci")
r["ezil"] = [[0, 0], [B - 0.01, 0], [B + 0.03, 0.04], [B + 0.1, -0.01], [B + 0.18, 0]]
A(r, "yerW", B + 0.4, CAMK[0] - 0.12, CAMK[1], BOY_R, 0)
A(r, "yerW", B + 0.75, CAMK[0] - 0.25, CAMK[1], BOY_R, -0.25)
A(r, "yerW", B + 1.0, CAMK[0] - 0.3, CAMK[1], BOY_R, -1.2)
A(r, "egil", B, 0); A(r, "egil", B + 0.08, -4); A(r, "egil", B + 0.75, -14); A(r, "egil", B + 1.0, -22)
A(r, "duygu", B + 0.25, "baygin")
A(r, "yerW", T["BOZ2"] - 0.01, CAMK[0] - 0.3, CAMK[1], BOY_R, -1.2); A(r, "yerW", T["BOZ2"], YER[0], YER[1], BOY_R, 0)
r["yat"] = [[0, 0], [T["BOZ2"] - 0.01, 0], [T["BOZ2"], -90]]
A(r, "egil", T["BOZ2"] - 0.01, -22); A(r, "egil", T["BOZ2"], 0)
A(r, "goz", T["BOZ2"], 1)
r["omuzRakun"] += [[R3(B + 0.7), 1], [R3(B + 0.71), 0]]
r["gizle"] = [[-1, R3(T["SAR1"] - 0.001)], [T["C4"], R3(T["CC4"] - 0.001)], [T["C10"], 999]]
r["isik"] = e["isik"]
H.bitir(r)

# Deniz'in S1'deki ve şimdiki hâli kayıtlarda (geri sarma -> CC4) ve dolaptaki hâli: aynı karakter. CC5 (canlı) sırasında şimdiki yerinde.
d["gizle"] = [[T["C2"], R3(T["CC1"] - 0.001)], [T["SAR1"], R3(T["C4"] - 0.001)], [T["C4"], R3(T["CC2"] - 0.001)], [T["C6"], R3(T["CC3"] - 0.001)], [T["C8"], R3(T["CC4"] - 0.001)],
              [T["C10"], R3(T["KD"] - 0.001)], [T["C12"], R3(T["CC5"] - 0.001)], [T["C14"], 999]]

# ================================================================== GÜVENLİK KAMERASI (genel modül parametreleri)
sn = lambda h, m, s: h * 3600 + m * 60 + s
CCTV = [[0, 0]]
SAAT = []
for t0, t1 in CCTV_ARA:
    CCTV.append([t0, 4]); CCTV.append([R3(t1), 0])
CCTV += [[T["SAR1"], 2], [T["OYN1"], 1], [T["CC2"], 2], [T["OYN2"], 1], [T["CC3"], 1], [T["CC4"], 3], [T["OYN4"], 1], [T["CC5"], 4]]
CCTV = sorted(CCTV, key=lambda x: x[0])
SAAT += [[T["CC1"], sn(3, 4, 12)], [T["SAR1"], sn(3, 4, 12.5)], [T["OYN1"] - 0.01, sn(2, 58, 20)], [T["C4"], sn(2, 58, 20) + (T["C4"] - T["OYN1"])],
         [T["CC2"], sn(2, 58, 24)], [T["OYN2"] - 0.01, sn(1, 12, 3)], [T["C6"], sn(1, 12, 3) + (T["C6"] - T["OYN2"])],
         [T["CC3"], sn(1, 12, 5)], [T["ATL1"] - 0.01, sn(1, 12, 5) + (T["ATL1"] - T["CC3"])], [T["ATL1"], sn(2, 5, 41)], [T["ATL2"] - 0.01, sn(2, 5, 41.7)],
         [T["ATL2"], sn(2, 40, 12)], [T["ATL3"] - 0.01, sn(2, 40, 12.7)], [T["ATL3"], sn(2, 57, 30)], [T["C8"], sn(2, 57, 30.75)],
         [T["CC4"], sn(2, 58, 30)], [T["OYN4"] - 0.01, sn(3, 0, 39)], [T["BOZ"], sn(3, 0, 39) + (T["BOZ"] - T["OYN4"])], [T["BOZ2"], sn(3, 0, 52)],
         [T["C10"], sn(3, 0, 52) + (T["C10"] - T["BOZ2"])], [T["CC5"], sn(3, 5, 40)], [T["KD2"], sn(3, 5, 40) + (T["KD2"] - T["CC5"])]]
BOZ = [[0, 0], [T["SAR1"], 0.5], [T["OYN1"] - 0.05, 0.5], [T["OYN1"], 0.05], [T["CC2"], 0.5], [T["OYN2"], 0.05],
       [T["ATL1"] - 0.02, 0.05], [T["ATL1"], 0.9], [T["ATL1"] + 0.12, 0.05], [T["ATL2"] - 0.02, 0.05], [T["ATL2"], 0.9], [T["ATL2"] + 0.12, 0.05],
       [T["ATL3"] - 0.02, 0.05], [T["ATL3"], 0.9], [T["ATL3"] + 0.12, 0.05], [T["CC4"], 0.4], [T["OYN4"], 0.05],
       [T["BOZ"] - 0.02, 0.05], [T["BOZ"], 1.0], [T["BOZ2"] - 0.02, 1.0], [T["BOZ2"] + 0.1, 0.1], [T["CC5"], 0.05], [T["GOZ5"], 0.05], [T["GOZ5"] + 0.6, 0.35]]
ZOOM = [[0, 1], [T["OYN1"] + 0.3, 1], [T["OYN1"] + 1.5, 2.4], [T["C4"] - 0.01, 2.4], [T["C4"], 1], [T["CC3"], 1], [T["CC3"] + 2.6, 4.5], [T["C8"], 4.5], [T["CC4"], 1], [T["CC5"], 1], [T["KD2"] - 0.01, 4.5], [T["KD2"], 1]]
HIZ = [[0, "x8"], [T["CC2"], "x32"], [T["CC4"], "x4"]]
KAMY = [[0, "KAM 3  REYON"], [T["C4"], "KAM 2  KASA"], [T["CC3"], "KAM 1  KAPI"]]
# dolap kapısı 2: CC4 bozulmasından sonra açık, yavaşça kapanır; alttan soğuk buhar
DOLAP = {"kapilar": [1, 2, 3], "ara": [[T["SAR1"], T["C4"]], [T["CC2"], T["C6"]], [T["CC3"], T["C8"]], [T["CC4"], T["C10"]], [T["CC5"], T["KD2"]]],
         "aci": [[0, 2, 0], [T_AC, 2, 0], [R3(T_AC + 0.35), 2, 72], [R3(T_AC + 1.6), 2, 66], [R3(T_AC + 2.4), 2, 0]]}
BUHAR = []
for i in range(9):
    t_ = R3(T_AC + 0.12 * i)
    BUHAR.append([t_, 4.05 + 0.06 * (i % 4), 0.12 + 0.05 * (i % 3), 1.2 - 0.05 * (i % 2), 0.22, 0.12, 1.8])
for t_ in (T["KD"] + 0.35, T["KD"] + 1.55, T["KD"] + 2.6, T["SUS"] + 0.6):             # Deniz'in nefesi buhar (dolapta saatlerce üşümüş) [D]
    BUHAR.append([R3(t_), D2[0] + 0.02, 1.5, D2[1] + 0.12, 0.05, 0.12, 1.3])

# ================================================================== DÜNYA + SES
RAFLAR = [dict(RAF_G1, urun=RAF_URUN, eksik=EKSIK), dict(RAF_G2, urun=[["su", "kola"], ["biskuvi"], ["cips", "cips", "enerji"], ["cikolata", "sakiz"]])]
Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
SFX = [Es(0.25, "efekt/b13_kagit_titrek", 0.2), Es(ws("P01", 0) + 0.6, "efekt/b13_kagit_titrek", 0.16),
       Es(T["CC1"] + 0.05, "efekt/b12_tus", 0.25),
       Es(T_AC, "efekt/el_buzdolabi", 0.55, sure=2.4),   # kayıtta dolap kapağının contası açılır [D]
                                                                # monitör düğmesi
       Es(T["SAR1"], "efekt/b11_cizirti", 0.12, perde=1.7, sure=1.25),                                      # geri sarma vızıltısı
       Es(T["CC2"] + 0.02, "efekt/b12_tus", 0.22), Es(T["CC2"] + 0.05, "efekt/b11_cizirti", 0.12, perde=1.9, sure=0.88),
       Es(T["ATL1"], "efekt/b11_cizirti", 0.08, sure=0.15), Es(T["ATL2"], "efekt/b11_cizirti", 0.08, sure=0.15), Es(T["ATL3"], "efekt/b11_cizirti", 0.08, sure=0.15),
       Es(T["C8"] + 0.55, "efekt/b16_yutkun_pes", 0.35, sure=1.0),
       Es(T["CC4"] + 0.02, "efekt/b12_tus", 0.22), Es(T["CC4"] + 0.04, "efekt/b11_cizirti", 0.1, perde=1.5, sure=0.45),
       Es(T["BOZ"], "efekt/b11_cizirti", 0.2, sure=0.4),
       Es(T["MOTOR"], "efekt/b13_kompresor", 0.35),                                                         # buzdolabı motoru durur: tık
       Es(T["C12"] - 0.3, "efekt/b12p3s_titrek_nefes", 0.3),
       Es(T["CC5"], "muzik/b10p2_drone_alt", 0.22, sure=T["ZIL"] - T["CC5"], zarf=[[0, 0], [1.5, 0.6], [T["ZIL"] - T["CC5"] - 0.05, 1], [T["ZIL"] - T["CC5"], 0]]),
       Es(T["GOZ5"] + 0.3, "efekt/b11_cizirti", 0.1, sure=0.5),
       Es(T["ZIL"], "efekt/el_dingdong", 0.5)]
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 1.0], [T["MOTOR"] - 0.05, 1.0], [T["MOTOR"] + 0.1, 0.35], [T["ZIL"], 0.35], [T["ZIL"] + 0.05, 0.0], [SON, 0.0]]
FLOR = [[0, 1.0], [T["MOTOR"], 1.0], [T["MOTOR"] + 0.15, 0.82], [SON, 0.82]]
KARART = [[0, 0], [T["SIYAH"] - 0.01, 0], [T["SIYAH"], 1], [SON, 1]]
ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"ece": e, "eray": dict(r, id="gozluk724"), "deniz": dict(d, id="hijab724"), "deniz2": dict(d2, id="hijab724")}}, "raflar": RAFLAR,
         "flor": FLOR, "saat": [[0, "03:05"]], "tvMod": [[0, 0]], "titre": {"yan": 0.2},
         "cctv": CCTV, "cctvSaat": sorted(SAAT, key=lambda x: x[0]), "cctvBoz": BOZ, "cctvZoom": ZOOM, "cctvHiz": HIZ, "cctvKam": KAMY,
         "dolapOn": DOLAP, "buhar": BUHAR, "karart": KARART}
WHO = {"ece": ECE_ID}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k, v in sorted({**T, **{f"L:{x}": t for x, t in L.items()}}.items(), key=lambda kv: kv[1]):
            print(f"{k:10s} {v}  kare {round(v * KARE)}")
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
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "Dolabın içinde", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 18, "title": "Bölüm 18 · Rakun (3)", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX), "manifest", len(man))
