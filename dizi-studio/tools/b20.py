"""7/24 Bölüm 19 (bölüm id 724-20): "BOZUK PARA". Kullanıcı metni: docs/diziler/724/b19-senaryo.md (aynen); çekim tasarımı ve
doğaçlamalar [D] ana oturum (kullanıcı: "doğaçlama serbest", Deniz toza dönüşür, müzik/edit bölümün içinde).
2D yan dünyası (Inserts18 b8_market). Genel modüller: toz2d (q.toz: karakter toza dönüşür), Lider2D yan dünyasında (p.cuceler[{lider}]),
depo kapısı dışa açılış (p.depo < 0), hareket.kadrajla (kamera çözücü).
Sesler public/voice/724-20/ (ElevenLabs v4). Ses dosyası yoksa tahmini süreli SESSİZ yer tutucu yazılır (zaman.json'da yoksa kelimeler eşit bölünür).
Kullanım: python3 tools/b20.py [--zaman]  -> public/episodes/724-20.json + public/voice/724-20/manifest.json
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
EP = "724-20"
SD = f"{K}/public/voice/{EP}"
os.makedirs(SD, exist_ok=True)
VIS = {}
for _s, _v in (("aâ", "A"), ("e", "E"), ("iıîy", "I"), ("oöü", "O"), ("uû", "U"), ("mbp", "M"), ("fvw", "F"), ("lnrtdszşcçjkgğhx", "L")):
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


# ================================================================== REPLİKLER (altyazı = kullanıcı metni; [D] = doğaçlama)
REPLIK = {
    "E1": ("ece", "Yüz altmış.", 0.95),                                          # [D] (kullanıcı: "160 tutar")
    "E2": ("ece", "Bozuğum kalmamış, on liranız var mı?", 2.3),                  # kullanıcı
    "M1": ("meric", "Yahudi aklı buna da çözüm buldu.", 2.9),                   # kullanıcı (sonunda kıkırdama)
    "E3": ("ece", "Yok yok, öyle demek istemedi, yanlış anladın!", 2.5),        # kullanıcı
    "L1": ("lider", "Beschlagnahmt.", 1.1),                                     # [D] Almanca "el konuldu"
    "E4": ("ece", "Bozuğum hâlâ yok.", 1.6),                                     # [D]
}
ALTYAZI = {"L1": "(Almanca) El konuldu."}
ZM = json.load(open(f"{SD}/zaman.json")) if os.path.exists(f"{SD}/zaman.json") else {}
YER_TUTUCU = []
TAKE, D, L = {}, {}, {}
for r_, (kim, metin, est) in REPLIK.items():
    tok = metin.split()
    f = f"{SD}/{r_}.mp3"
    if not os.path.exists(f):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(est), "-q:a", "9", f], check=True)
        YER_TUTUCU.append(r_)
    d = sure_oku(f)
    if r_ in ZM:
        wt = ZM[r_]
    else:
        n = len(tok)
        wt = [[round(0.1 + (d - 0.25) * i / n, 3), round(0.1 + (d - 0.25) * (i + 0.85) / n, 3)] for i in range(n)]
    assert len(tok) == len(wt), r_
    words = [{"w": k, "start": a, "end": b} for k, (a, b) in zip(tok, wt)]
    sw = [dict(w, w=w["w"].strip(",.!?")) for w in words]
    TAKE[r_] = {"file": f"voice/{EP}/{r_}.mp3", "duration": round(d, 3), "words": words, "mouth": agiz_kue(sw), "text": ALTYAZI.get(r_, metin)}
    D[r_] = round(d, 3)


def at(r_, t):
    L[r_] = R3(round(t * KARE) / KARE)
    return L[r_]


def ws(r_, i):
    return R3(L[r_] + VF + TAKE[r_]["words"][min(i, len(TAKE[r_]["words"]) - 1)]["start"])


def ve(r_):
    return R3(L[r_] + VF + D[r_])


def konus(r_):
    return {"t": R3(L[r_] + VF), "cues": TAKE[r_]["mouth"]}


# ================================================================== ZAMAN ÇİZELGESİ (sn)
T = {}
T["C2"] = 1.3                        # geniş: zil, Meriç girer, Ece kapıya döner
T["C3"] = 3.4                        # Ece yakın: gözler Deniz'e geri döner
T["C4"] = 4.6                        # Deniz: el sallar, toza dönüşür (arkada Meriç rafta)
T["SALLA"] = 5.0
T["TOZ0"], T["TOZ1"] = 5.55, 8.4
T["C5"] = 9.0                        # Ece yakın: iki yavaş göz kırpma -> TAK
T["TAK"] = 9.95
T["C6"] = 10.25                      # omuz üstü: barkod, "Yüz altmış", 200 TL
T["BIP"] = [10.75, 11.25]
at("E1", 11.55)
T["PARA_VER"] = R3(ve("E1") + 0.55)
T["C7"] = R3(T["PARA_VER"] + 0.75)   # Ece orta: çekmece, "Bozuğum kalmamış..."
T["CEK"] = R3(T["C7"] + 0.1)
at("E2", T["C7"] + 0.7)
T["C8"] = R3(ve("E2") + 0.2)         # yan iki çekim: cepler, çikolata
T["CEP"] = R3(T["C8"] + 0.1)
T["YAN"] = R3(T["C8"] + 0.95)        # yana adım
T["ALIR"] = R3(T["YAN"] + 0.65)
T["GERI"] = R3(T["ALIR"] + 0.25)
T["KOY"] = R3(T["GERI"] + 0.75)
T["BIP3"] = R3(T["KOY"] + 0.35)
T["C9"] = R3(T["BIP3"] + 0.45)       # Meriç orta (tezgâhın arkasından): Yahudi aklı...
at("M1", T["C9"] + 0.1)
T["PUNCH"] = ws("M1", 3)             # "çözüm": hızlı içe itiş (edit)
T["C10"] = R3(ve("M1") - 0.35)       # Ece: zoraki kıkırdama
T["SUS"] = R3(T["C10"] + 0.55)       # müzik kesilir
T["PAT"] = R3(T["SUS"] + 0.4)        # depo kapısı tekmeyle açılır
T["C11"] = R3(T["PAT"] - 0.04)
T["C12"] = R3(T["PAT"] + 2.1)        # Meriç yakın: donmuş, yutkunur
T["C13"] = R3(T["C12"] + 1.0)        # alçak açı: lider kapıdan çıkar
T["CIK0"] = R3(T["C13"] + 0.2)
T["CIK1"] = R3(T["CIK0"] + 1.7)
T["C14"] = R3(T["C13"] + 2.5)        # Ece: "Yok yok..."
at("E3", T["C14"] + 0.15)
T["DOLAN0"] = R3(T["C14"] - 0.1)     # lider tezgâhın ucundan dolanır (çekim dışında)
T["DOLAN1"] = R3(ve("E3") + 0.6)
T["C15"] = R3(ve("E3") + 0.25)       # iki çekim: lider Meriç'in yanında, çikolatayı işaret eder
T["GOZ"] = R3(T["DOLAN1"] + 0.3)
T["ISARET"] = R3(T["GOZ"] + 0.55)
at("L1", T["ISARET"] + 0.15)
T["UZAT"] = R3(ve("L1") + 0.35)
T["VER"] = R3(T["UZAT"] + 0.8)
T["C16"] = R3(T["VER"] + 0.6)        # geniş: lider depoya döner, kapı çarpar
T["DON1"] = R3(T["C16"] + 1.5)
T["KAPAN"] = R3(T["DON1"] + 0.3)
T["C17"] = R3(T["KAPAN"] + 0.55)     # Ece: çekmeceye bakar, "Bozuğum hâlâ yok"
at("E4", T["C17"] + 0.45)
T["C18"] = R3(ve("E4") + 0.35)       # Meriç: göz rafa, el uzanır -> kapı gıcırdar -> donar
T["EL"] = R3(T["C18"] + 0.6)
T["GICIR"] = R3(T["EL"] + 0.45)
T["SIYAH"] = R3(T["GICIR"] + 1.15)
SON = R3(T["SIYAH"] + 0.6)

# ================================================================== KAT PLANI (m)
E = (-0.3, 0.85)
D2 = (-0.28, -0.52)                  # Deniz: tezgâhın karşısında (B18 sonu)
M_S = (0.45, -0.42)                  # Meriç tezgâhta
M_Y = (1.05, -0.62)                  # çikolata için yana adım
KAPI_DIS, KAPI_IC = (6.25, -1.92), (4.3, -1.86)
RAF_M = (2.9, -1.68)                 # Meriç rafın güney yüzünde (cips/kola)
DONUS = (1.35, -1.52)
CIK = (1.62, 0.88, -0.76)            # çikolata: G1 batı ucu, kuzey yüzü 3. tahta
DEPO_IC, DEPO_ON = (1.47, 2.12), (1.52, 1.45)
LIDER_YAN = (1.02, -0.5)            # Meriç'in sağında
BOY_E, BOY_D, BOY_M = 1.62, 1.68, 1.80
RAF_G1 = {"X0": 1.6, "X1": 3.6, "Z": -1.0, "D": 0.5, "H": 1.5}
RAF_G2 = {"X0": 1.6, "X1": 3.6, "Z": -3.0, "D": 0.5, "H": 1.5}
RAF_URUN = [["kola", "su", "kola"], ["cips"], ["biskuvi", "cikolata", "biskuvi"], ["cips", "enerji"]]
bE = (E[0], 1.5, E[1])
bD = (D2[0], 1.56, D2[1])
bM = lambda P=M_S: (P[0], 1.66, P[1])
KAPI_M = (1.47, 1.05, 1.9)

# ================================================================== KAMERALAR
kad, it_ = H.kadrajla, H.kam_it
KD2 = it_(kad((0.3, 1.5, 1.5), [(bD, 540, 800)], f=2100), 0)                                  # B18 son planıyla aynı: Deniz "şşşt"
KW1 = kad((-2.1, 1.62, -1.55), [(bE, 300, 760), ((5.0, 1.75, -1.9), 870, 690)])               # geniş: kasa + giriş
KE = kad((1.15, 1.45, -0.25), [(bE, 560, 720)], f=1850)                                       # Ece yakın (müşteri tarafı)
KE2 = it_(KE, 300)
KD = kad((0.4, 1.5, 1.7), [(bD, 470, 800), ((RAF_M[0], 1.66, RAF_M[1]), 860, None)], f=1350)  # Deniz orta; arkada rafta Meriç
K4 = kad((-0.95, 1.56, 1.25), [(bE, -60, 700), (bM(), 640, 690)])                             # omuz üstü: Ece önde, Meriç karşıda
KEM = kad((0.95, 1.5, -0.55), [(bE, 520, 760), ((E[0], 0.95, E[1] - 0.3), 520, None)], f=1500)  # Ece orta (çekmece)
K6 = kad((-1.5, 1.72, -2.35), [(bE, 300, 720), (bM(), 600, 700)])                             # yan iki çekim
KM = kad((-0.9, 1.6, 0.95), [(bM(), 560, 720)], f=1500)                                       # Meriç orta (tezgâhın arkasından)
KMY = it_(KM, 260)
KP = kad((-2.2, 1.65, -1.6), [(bE, 300, 780), (KAPI_M, 690, 900)])                            # PAT geniş: Ece, depo kapısı
KL = kad((1.8, 0.45, 0.25), [((1.5, 0.75, 1.9), 540, 860)], f=1050)                           # alçak açı: kapıdan çıkan lider
KLC = kad((2.35, 1.15, -1.95), [(bM(), 360, 640), ((LIDER_YAN[0], 0.55, LIDER_YAN[1]), 640, 1120)])   # lider + Meriç

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), "yan"])
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


cek(0, T["C2"], KD2, it_(KD2, 40), "C1 Deniz: şşşt (B18'in son anı), zil")
cek(T["C2"], T["C3"], KW1, it_(KW1, 40), "C2 geniş: Meriç girer, Ece kapıya döner")
cek(T["C3"], T["C4"], KE2, it_(KE2, 90), "C3 Ece yakın: gözler Deniz'e")
cek(T["C4"], T["C5"], KD, it_(KD, 180), "C4 Deniz: el sallar, toza dönüşür; arkada Meriç rafta")
cek(T["C5"], T["C6"], KE2, it_(KE2, 60), "C5 Ece yakın: iki göz kırpma, TAK irkilme")
cek(T["C6"], T["C7"], K4, it_(K4, 50), "C6 omuz üstü: barkod, Yüz altmış, 200 TL")
cek(T["C7"], T["C8"], KEM, it_(KEM, 70), "C7 Ece: çekmece, Bozuğum kalmamış")
cek(T["C8"], T["C9"], K6, it_(K6, 40), "C8 yan: cepler, çikolata")
cek(T["C9"], T["C10"], KM, KMY, "C9 Meriç: Yahudi aklı buna da çözüm buldu (çözüm'de itiş)")
YK[-1:-1] = [[T["PUNCH"] - 0.01, *it_(KM, 30)], [R3(T["PUNCH"] + 0.12), *it_(KM, 230)]]
cek(T["C10"], T["C11"], KE, it_(KE, 30), "C10 Ece: zoraki kıkırdama -> sessizlik")
cek(T["C11"], T["C12"], it_(KP, 60), KP, "C11 PAT: depo kapısı, lider eşikte (geri itiş)")
cek(T["C12"], T["C13"], KMY, it_(KMY, 120), "C12 Meriç yakın: donmuş, yutkunur")
cek(T["C13"], T["C14"], KL, it_(KL, 90, dy=-0.05), "C13 alçak açı: lider kapıdan çıkar")
cek(T["C14"], T["C15"], KEM, it_(KEM, 110), "C14 Ece: Yok yok, yanlış anladın")
cek(T["C15"], T["C16"], KLC, it_(KLC, 120), "C15 lider + Meriç: Beschlagnahmt, çikolata")
cek(T["C16"], T["C17"], KP, it_(KP, 30), "C16 geniş: lider depoya döner, kapı çarpar")
cek(T["C17"], T["C18"], KEM, it_(KEM, 80), "C17 Ece: Bozuğum hâlâ yok")
cek(T["C18"], SON, KM, it_(KM, 260), "C18 Meriç: el rafa -> gıcırtı -> donar")
YK.sort(key=lambda x: x[0])
KAM_AT = lambda t: [y for y in YK if y[0] <= t][-1][1:]

# ================================================================== ECE
LOOK_E = {"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}
ECE_ID = "ece_crop_etek"
e = H.karakter(ECE_ID, mk=H.MK_ECE, lookEk=LOOK_E, duyguGecis=0.25, dogal=0.4)
e["yerW"] = [[0, E[0], E[1], BOY_E, 0]]
BK = lambda kam, hedef: H.yan_bakis(kam, E, hedef, BOY_E)
KAPI_GIR = (5.1, 1.6, -1.9)
# C1-C3: dehşet; zil -> kapıya (göz önce), geri Deniz'e
A(e, "duygu", 0, "dehsetGercek"); A(e, "gozSok", 0, 0.5)
A(e, "bak", 0, *BK(KW1, bD))
H.don(e, T["C2"] + 0.25, BK(KW1, bD), BK(KW1, KAPI_GIR), sure=0.35)
A(e, "bak", T["C3"] - 0.01, *BK(KE2, KAPI_GIR))
H.don(e, T["C3"] + 0.25, BK(KE2, KAPI_GIR), BK(KE2, bD), sure=0.55)
e["kirpmaz"] = [[0, T["C5"]]]
# C5: iki yavaş göz kırpma; TAK: irkilir
c5 = T["C5"]
for t_ in (c5 + 0.15, c5 + 0.55):
    A(e, "goz", t_, 0); A(e, "goz", t_ + 0.12, 1); A(e, "goz", t_ + 0.3, 1); A(e, "goz", t_ + 0.42, 0)
A(e, "duygu", c5, "saskin"); A(e, "gozSok", c5, 0.35)
A(e, "bak", c5, *BK(KE2, bD))
A(e, "ezil", 0, 0); A(e, "ezil", T["TAK"], 0); A(e, "ezil", T["TAK"] + 0.04, 0.05); A(e, "ezil", T["TAK"] + 0.14, -0.02); A(e, "ezil", T["TAK"] + 0.3, 0)
A(e, "gozSok", T["TAK"], 0.35); A(e, "gozSok", T["TAK"] + 0.05, 0.8); A(e, "gozSok", T["TAK"] + 0.5, 0.15)
A(e, "duygu", T["TAK"] + 0.05, "korkmus")
A(e, "bak", T["TAK"] + 0.05, *BK(KE2, bM()))
# C6: barkod (sol elde okuyucu), göz bir an Deniz'in boşalan yerine kayar [D]
A(e, "duygu", T["C6"] + 0.1, "yorgun"); A(e, "gozSok", T["C6"], 0.1)
e["tutL"] = [[0, None], [R3(T["C6"] + 0.05), "barkodOkuyucu"]]
OK_A, OK_B = (-150, -520), (-80, -505)
A(e, "elL", T["C6"], *OK_A)
for tb in T["BIP"] + [T["BIP3"]]:
    e["tutL"] += [[R3(tb - 0.03), "barkodOkuyucuIsik"], [R3(tb + 0.15), "barkodOkuyucu"]]
    H.jest(e, "elL", tb - 0.25, OK_A, OK_B, sure=0.2, hazirlik=0.0, asma=0.04)
    H.jest(e, "elL", tb + 0.05, OK_B, OK_A, sure=0.2, hazirlik=0.0, asma=0.0)
A(e, "bak", T["C6"], *BK(K4, (M_S[0] - 0.15, 0.98, 0.15)))
A(e, "bak", T["BIP"][1] + 0.15, *BK(K4, (D2[0], 1.0, D2[1]))); A(e, "bak", T["BIP"][1] + 0.55, *BK(K4, (M_S[0] - 0.15, 0.98, 0.15)))
A(e, "bak", L["E1"], *BK(K4, bM()))
e["tutL"].append([R3(ve("E1") + 0.05), None])
A(e, "elL", ve("E1") + 0.05, *H.GEVSEK_L)
# 200 TL: Meriç uzatır, Ece sağ eliyle alır
PARA_EL_E = H.yan_el_hedef(E, M_S, (-150, -560), BOY_E, BOY_M)
H.jest(e, "elR", T["PARA_VER"] - 0.15, H.GEVSEK_R, (60, -560), sure=0.3, hazirlik=0.0, asma=0.03)
e["tutR"] = [[0, None], [R3(T["PARA_VER"] + 0.2), "paraTek"]]
# C7: çekmece (sağ el aşağı), parayı koyar, bozuk gözüne bakar
H.jest(e, "elR", T["CEK"], (60, -560), (40, -470), sure=0.3, hazirlik=0.0, asma=0.0)
e["tutR"].append([R3(T["CEK"] + 0.45), None])
A(e, "egil", T["C7"], 0); A(e, "egil", T["CEK"] + 0.2, 6); A(e, "egil", L["E2"] + 0.4, 2)
A(e, "bak", T["C7"], *BK(KEM, (E[0], 0.85, E[1] - 0.3)))
A(e, "duygu", T["CEK"] + 0.3, "supheli")
A(e, "bak", ws("E2", 3), *BK(KEM, bM()))                          # "on liranız": Meriç'e
A(e, "duygu", ws("E2", 3), "notr")
H.jest(e, "elR", ws("E2", 4), (40, -470), H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.0)
A(e, "tilt", ws("E2", 4), 0); A(e, "tilt", ws("E2", 4) + 0.3, 4)
# C8: Meriç'i izler; çikolatayı okutur
A(e, "bak", T["C8"], *BK(K6, bM()))
A(e, "bak", T["YAN"] + 0.1, *BK(K6, bM(M_Y)))
A(e, "bak", T["KOY"], *BK(K6, (M_S[0], 0.98, 0.15)))
# C10: zoraki kıkırdama (omuzlar, ağız gülüşü; ses yok) [D]
A(e, "bak", T["C9"], *BK(KM, bM()))
A(e, "duygu", T["C10"], "mutlu"); A(e, "tilt", T["C10"], 2)
e["gulme"] = [[0, 0], [T["C10"], 0], [T["C10"] + 0.1, 0.5], [T["SUS"], 0.3], [T["SUS"] + 0.1, 0]]
A(e, "duygu", T["SUS"], "notr")
# PAT: irkilir, kapıya döner
P = T["PAT"]
A(e, "ezil", P, 0); A(e, "ezil", P + 0.04, 0.06); A(e, "ezil", P + 0.15, -0.02); A(e, "ezil", P + 0.32, 0)
A(e, "gozSok", P, 0); A(e, "gozSok", P + 0.05, 0.9); A(e, "duygu", P + 0.04, "korkmus")
H.don(e, P + 0.1, BK(KP, bM()), BK(KP, KAPI_M), sure=0.22)
# C14: eller yukarı, yatıştırıcı gergin gülümseme: "Yok yok..."
A(e, "duygu", T["C14"], "mahcup"); A(e, "gozSok", T["C14"], 0.4)
A(e, "bak", T["C14"], *BK(KEM, (1.4, 0.6, 1.2)))
H.jest(e, "elL", L["E3"] - 0.05, H.GEVSEK_L, (-170, -720), sure=0.25, hazirlik=0.03, asma=0.05)
H.jest(e, "elR", L["E3"] - 0.02, H.GEVSEK_R, (170, -720), sure=0.25, hazirlik=0.03, asma=0.05)
A(e, "elPozL", L["E3"], "acik"); A(e, "elPozR", L["E3"], "acik")
for i, tw in enumerate([ws("E3", 0), ws("E3", 1), ws("E3", 4)]):            # "yok yok ... yanlış": eller sallanır
    A(e, "elL", tw, -190, -705); A(e, "elL", tw + 0.12, -150, -735)
    A(e, "elR", tw, 190, -705); A(e, "elR", tw + 0.12, 150, -735)
A(e, "bak", ws("E3", 2), *BK(KEM, (1.2, 0.5, 0.2))); A(e, "tilt", ws("E3", 2), -5); A(e, "tilt", ve("E3"), 0)
H.jest(e, "elL", ve("E3") + 0.5, (-150, -735), H.GEVSEK_L, sure=0.35, hazirlik=0.0, asma=0.0)
H.jest(e, "elR", ve("E3") + 0.52, (150, -735), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.0)
A(e, "elPozL", ve("E3") + 0.6, "rahat"); A(e, "elPozR", ve("E3") + 0.6, "rahat")
# C16 kapı çarpar: omuzlar kalkar; C17 çekmeceye bakar, "Bozuğum hâlâ yok" (yorgun, düz)
A(e, "ezil", T["KAPAN"], 0); A(e, "ezil", T["KAPAN"] + 0.05, 0.04); A(e, "ezil", T["KAPAN"] + 0.25, 0)
A(e, "bak", T["C16"], *BK(KP, KAPI_M))
A(e, "duygu", T["C17"], "yorgun"); A(e, "gozSok", T["C17"], 0)
A(e, "bak", T["C17"], *BK(KEM, (E[0], 0.85, E[1] - 0.3))); A(e, "egil", T["C17"], 4)
A(e, "bak", ws("E4", 2), *BK(KEM, bM())); A(e, "egil", ws("E4", 2), 1)
e["konus"] = [konus(x) for x in ("E1", "E2", "E3", "E4")]
e["isik"] = {"anahtar": {"aci": -62, "renk": "#fffaf2", "golge": "#4e5068", "yumusak": 0.85, "genis": 1.1, "guc": [[0, 0.4]]},
             "dolgu": [[0, 0.6]], "kenar": {"aci": -120, "renk": "#eef4ff", "guc": [[0, 0.24]]}, "hacim": 0.3, "ortam": "#eceef2"}
e["gizle"] = [[0, R3(T["C2"] - 0.001)], [T["C4"], R3(T["C5"] - 0.001)], [T["C9"], R3(T["C10"] - 0.001)], [T["C12"], R3(T["C14"] - 0.001)],
              [T["C15"], R3(T["C16"] - 0.001)], [T["C18"], 999]]
H.bitir(e)

# ================================================================== DENİZ: "şşşt" -> el sallar -> toza dönüşür [D]
d = H.karakter("hijab724", dogal=0.15, duyguGecis=0.4)
d["yerW"] = [[0, D2[0], D2[1], BOY_D, 0]]
A(d, "duygu", 0, "mutlu")
A(d, "bak", 0, *H.yan_bakis(KD2, D2, bE, BOY_D))
A(d, "elPozR", 0, "isaretYukari"); A(d, "elR", 0, 6, -692)
d["elAciR"] = [[0, -100], [T["C4"], -100]]
A(d, "elL", 0, -40, -540); A(d, "elPozL", 0, "rahat")
d["kirpmaz"] = [[0, SON]]
A(d, "bak", T["C4"], *H.yan_bakis(KD, D2, bE, BOY_D))
# parmak iner, el omuz hizasında küçük veda: parmaklar kıpırdar (iki kez) [D]
H.jest(d, "elR", T["SALLA"] - 0.3, (6, -692), (110, -690), sure=0.35, hazirlik=0.0, asma=0.03)
A(d, "elPozR", T["SALLA"] - 0.2, "acik")
d["elAciR"] += [[T["SALLA"] - 0.1, -80]]
for i in range(3):
    A(d, "elR", T["SALLA"] + 0.2 + 0.22 * i, 125, -700); A(d, "elR", T["SALLA"] + 0.31 + 0.22 * i, 100, -688)
A(d, "tilt", T["SALLA"], 0); A(d, "tilt", T["SALLA"] + 0.5, 5)
d["toz"] = [[0, 0], [T["TOZ0"], 0], [T["TOZ1"], 1]]
d["tozYon"] = [190, -70]                 # dolaba (sağ arka) doğru savrulur
d["tozRenk"] = "#dff0ff"                 # kırağı ışıltısı
d["isik"] = e["isik"]
H.bitir(d)

# ================================================================== MERİÇ
m = H.karakter("kot724b", dogal=0.5, duyguGecis=0.25)
m["_boy"] = BOY_M
BKM = lambda kam, P, hedef: H.yan_bakis(kam, P, hedef, BOY_M)


def yol(q, t0, pts, boy, hiz=1.15):
    v = hiz * boy / 1.62
    top = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts[:-1], pts[1:]))
    sure = max(0.6, top / v)
    A(q, "yerW", t0, pts[0][0], pts[0][1], boy, 0)
    s = 0
    for a, b in zip(pts[:-1], pts[1:]):
        s += math.hypot(b[0] - a[0], b[1] - a[1])
        A(q, "yerW", t0 + sure * s / top, b[0], b[1], boy, 0)
    q.setdefault("yuru", []).append([R3(t0), R3(t0 + sure)])
    return R3(t0 + sure)


# giriş: kapı açılır (zil), eller cepte rahat; rafa yürür, cips + kola alır, etikete bakar, tezgâha [D]
A(m, "yerW", 0, KAPI_DIS[0] - 0.2, KAPI_DIS[1], BOY_M, 0)
t_raf = yol(m, 0.15, [(KAPI_DIS[0] - 0.2, KAPI_DIS[1]), KAPI_IC, RAF_M], BOY_M)
A(m, "bak", 0, *BKM(KW1, (5.0, -1.9), (2.5, 1.2, -1.2)))
A(m, "bak", t_raf - 0.3, *BKM(KD, RAF_M, (2.9, 0.9, -1.25)))
A(m, "duygu", 0, "notr")
RAF_EL = H.yan_el_dunya(KD, RAF_M, (2.85, 1.15, -1.25), BOY_M)
H.jest(m, "elR", t_raf + 0.4, H.GEVSEK_R, RAF_EL, sure=0.35, hazirlik=0.03, asma=0.04)
m["tutR"] = [[0, None], [R3(t_raf + 0.8), "cips"]]
H.jest(m, "elR", t_raf + 0.85, RAF_EL, (100, -520), sure=0.3, hazirlik=0.0, asma=0.03)
H.jest(m, "elL", t_raf + 1.1, H.GEVSEK_L, (RAF_EL[0] - 70, RAF_EL[1] - 120), sure=0.35, hazirlik=0.03, asma=0.04)
m["tutL"] = [[0, None], [R3(t_raf + 1.5), "kola"]]
H.jest(m, "elL", t_raf + 1.55, (RAF_EL[0] - 70, RAF_EL[1] - 120), (-40, -650), sure=0.3, hazirlik=0.0, asma=0.03)   # etikete bakar
A(m, "bak", t_raf + 1.7, *BKM(KD, RAF_M, (RAF_M[0] - 0.05, 1.2, RAF_M[1] + 0.25)))
H.jest(m, "elL", t_raf + 2.6, (-40, -650), (-60, -520), sure=0.3, hazirlik=0.0, asma=0.0)
t_tez = yol(m, R3(t_raf + 2.75), [RAF_M, DONUS, M_S], BOY_M)
# Deniz'in tozunun içinden geçer: elini yüzünün önünde sallar (sinek kovar gibi) [D] — tozun son zerreleri
A(m, "bak", t_raf + 2.8, *BKM(K4, DONUS, bE))
T_VAR = t_tez
# TAK: ürünleri tezgâha koyar (TAK'ta varmış olmalı)
assert T_VAR <= T["TAK"] + 0.05, (T_VAR, T["TAK"])
KOY_R, KOY_L = (110, -560), (-90, -560)
H.jest(m, "elR", T["TAK"] - 0.25, (100, -520), KOY_R, sure=0.2, hazirlik=0.0, asma=0.0)
H.jest(m, "elL", T["TAK"] - 0.22, (-60, -520), KOY_L, sure=0.2, hazirlik=0.0, asma=0.0)
m["tutR"].append([R3(T["TAK"]), None]); m["tutL"].append([R3(T["TAK"] + 0.02), None])
H.jest(m, "elR", T["TAK"] + 0.1, KOY_R, H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.0)
H.jest(m, "elL", T["TAK"] + 0.12, KOY_L, H.GEVSEK_L, sure=0.3, hazirlik=0.0, asma=0.0)
A(m, "bak", T["TAK"], *BKM(K4, M_S, bE))
# 200 TL: arka cepten [D]
H.jest(m, "elR", T["PARA_VER"] - 0.75, H.GEVSEK_R, (150, -380), sure=0.3, hazirlik=0.0, asma=0.0)
m["tutR"].append([R3(T["PARA_VER"] - 0.4), "paraTek"])
PARA_M = H.yan_el_hedef(M_S, E, (60, -560), BOY_M, BOY_E)
H.jest(m, "elR", T["PARA_VER"] - 0.35, (150, -380), PARA_M, sure=0.3, hazirlik=0.0, asma=0.02)
m["tutR"].append([R3(T["PARA_VER"] + 0.2), None])
H.jest(m, "elR", T["PARA_VER"] + 0.25, PARA_M, H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.0)
# C8: ceplerini yoklar (iki el kalçaya, iki pat), başını iki yana sallar; rafa bakar, yana adım, çikolata
c = T["CEP"]
for k_, t_ in ((0, c), (1, c + 0.35)):
    H.jest(m, "elL", t_, H.GEVSEK_L if k_ == 0 else (-150, -470), (-150, -460), sure=0.18, hazirlik=0.0, asma=0.0)
    H.jest(m, "elR", t_, H.GEVSEK_R if k_ == 0 else (150, -470), (150, -460), sure=0.18, hazirlik=0.0, asma=0.0)
    A(m, "elL", t_ + 0.24, -150, -475); A(m, "elR", t_ + 0.24, 150, -475)
H.jest(m, "elL", c + 0.65, (-150, -475), H.GEVSEK_L, sure=0.25, hazirlik=0.0, asma=0.0)
H.jest(m, "elR", c + 0.65, (150, -475), H.GEVSEK_R, sure=0.25, hazirlik=0.0, asma=0.0)
A(m, "duygu", c, "supheli")
A(m, "tilt", c + 0.4, -3); A(m, "tilt", c + 0.6, 3); A(m, "tilt", c + 0.8, 0)
A(m, "bak", c, *BKM(K6, M_S, bE)); A(m, "bak", T["YAN"] - 0.3, *BKM(K6, M_S, CIK))
A(m, "yerW", T["YAN"], M_S[0], M_S[1], BOY_M, 0); A(m, "yerW", R3(T["YAN"] + 0.55), M_Y[0], M_Y[1], BOY_M, 0)
m["yuru"].append([T["YAN"], R3(T["YAN"] + 0.55)])
CIK_EL = H.yan_el_dunya(K6, M_Y, CIK, BOY_M)
H.jest(m, "elR", T["ALIR"] - 0.3, H.GEVSEK_R, CIK_EL, sure=0.28, hazirlik=0.02, asma=0.03)
m["tutR"].append([R3(T["ALIR"]), "cikolata"])
A(m, "duygu", T["ALIR"], "alayci")
A(m, "yerW", T["GERI"], M_Y[0], M_Y[1], BOY_M, 0); A(m, "yerW", R3(T["GERI"] + 0.55), M_S[0], M_S[1], BOY_M, 0)
m["yuru"].append([T["GERI"], R3(T["GERI"] + 0.55)])
H.jest(m, "elR", T["GERI"], CIK_EL, (100, -540), sure=0.3, hazirlik=0.0, asma=0.0)
A(m, "bak", T["GERI"], *BKM(K6, M_S, bE))
H.jest(m, "elR", T["KOY"] - 0.25, (100, -540), (-10, -565), sure=0.22, hazirlik=0.0, asma=0.0)
m["tutR"].append([R3(T["KOY"]), None])
H.jest(m, "elR", T["KOY"] + 0.1, (-10, -565), H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.0)
# C9: kendinden memnun: "Yahudi aklı buna da çözüm buldu" + kıkırdar; başparmak ile kendini işaret eder [D]
A(m, "bak", T["C9"], *BKM(KM, M_S, bE))
A(m, "duygu", T["C9"], "alayci"); A(m, "tilt", L["M1"], 0); A(m, "tilt", ws("M1", 3), -5)
H.jest(m, "elR", ws("M1", 1), H.GEVSEK_R, (20, -720), sure=0.25, hazirlik=0.03, asma=0.04)      # şakağına dokunur ("akıl")
A(m, "elPozR", ws("M1", 1), "isaret")
H.jest(m, "elR", ws("M1", 3), (20, -720), H.GEVSEK_R, sure=0.3, hazirlik=0.0, asma=0.0)
A(m, "elPozR", ws("M1", 4) + 0.2, "rahat")
A(m, "duygu", ws("M1", 4), "mutlu")
m["gulme"] = [[0, 0], [ws("M1", 4), 0], [ws("M1", 4) + 0.15, 0.9], [T["SUS"], 0.6], [T["SUS"] + 0.15, 0]]
# PAT: irkilir, kapıya döner; C12 donmuş, yutkunur
A(m, "ezil", 0, 0); A(m, "ezil", P, 0); A(m, "ezil", P + 0.04, 0.05); A(m, "ezil", P + 0.15, -0.02); A(m, "ezil", P + 0.32, 0)
A(m, "duygu", P + 0.04, "korkmus"); A(m, "gozSok", P, 0); A(m, "gozSok", P + 0.05, 0.85)
H.don(m, P + 0.08, BKM(KP, M_S, bE), BKM(KP, M_S, KAPI_M), sure=0.2)
A(m, "bak", T["C12"], *BKM(KMY, M_S, KAPI_M))
m["yutkun"] = [[0, 0], [T["C12"] + 0.35, 0], [T["C12"] + 0.55, 1], [T["C12"] + 0.85, 0]]
m["kirpmaz"] = [[P, T["C16"]]]
# C15: lider yanında; aşağı bakar, çikolatayı yavaşça alıp ona uzatır
LY_B = (LIDER_YAN[0], 0.6, LIDER_YAN[1])
A(m, "bak", T["C15"], *BKM(KLC, M_S, LY_B)); A(m, "egil", T["C15"], 4)
A(m, "bak", L["L1"] + 0.3, *BKM(KLC, M_S, (M_S[0] - 0.1, 0.98, 0.15)))
CIK_T = (M_S[0] - 0.05, 0.98, 0.15)
EL_T = H.yan_el_dunya(KLC, M_S, CIK_T, BOY_M)
EL_V = H.yan_el_dunya(KLC, M_S, (LIDER_YAN[0] - 0.12, 0.62, LIDER_YAN[1]), BOY_M)
H.jest(m, "elR", T["UZAT"] - 0.45, H.GEVSEK_R, EL_T, sure=0.4, hazirlik=0.0, asma=0.0)
m["tutR"].append([R3(T["UZAT"]), "cikolata"])
H.jest(m, "elR", T["UZAT"] + 0.05, EL_T, EL_V, sure=0.6, hazirlik=0.0, asma=0.0)
A(m, "bak", T["UZAT"] + 0.1, *BKM(KLC, M_S, LY_B))
m["tutR"].append([R3(T["VER"]), None])
H.jest(m, "elR", T["VER"] + 0.15, EL_V, H.GEVSEK_R, sure=0.4, hazirlik=0.0, asma=0.0)
A(m, "egil", T["VER"] + 0.3, 0)
# C18: göz rafa kayar, el usulca uzanır; gıcırtıda donar, el geri çekilir
A(m, "duygu", T["C17"], "notr")
A(m, "bak", T["C17"], *BKM(KEM, M_S, bE))
A(m, "bak", T["C18"] + 0.2, *BKM(KM, M_S, bE)); A(m, "bak", T["C18"] + 0.45, *BKM(KM, M_S, (CIK[0], 1.0, CIK[2])))
A(m, "duygu", T["C18"] + 0.4, "alayci")
H.jest(m, "elR", T["EL"], H.GEVSEK_R, (210, -560), sure=0.5, hazirlik=0.0, asma=0.0)
A(m, "elR", T["GICIR"] + 0.05, 225, -565)
A(m, "duygu", T["GICIR"] + 0.08, "korkmus"); A(m, "gozSok", T["GICIR"] + 0.08, 0.7)
H.don(m, T["GICIR"] + 0.15, BKM(KM, M_S, (CIK[0], 1.0, CIK[2])), BKM(KM, M_S, KAPI_M), sure=0.3)
H.jest(m, "elR", T["GICIR"] + 0.45, (225, -565), H.GEVSEK_R, sure=0.45, hazirlik=0.0, asma=0.0)
m["konus"] = [konus("M1")]
m["isik"] = e["isik"]
H.bitir(m)

# ================================================================== LİDER CÜCE (Lider2D; B14 tasarımı) [D] oyunculuk
# w: [t, X, Z, govde, adim, egil, cene, agiz, tekme, kolR, kolL, hav]
LW = []
def lw(t, X, Z, govde=0, adim=0, egil=0, cene=6, agiz=0, tekme=0, kolR=10, kolL=10):
    LW.append([R3(t), X, Z, govde, adim, egil, cene, agiz, tekme, kolR, kolL, 0])


lw(0, *DEPO_IC)
lw(P - 0.08, *DEPO_IC, tekme=0.15, egil=-6)
lw(P, *DEPO_IC, tekme=1.0, egil=-8)
lw(P + 0.35, *DEPO_IC, tekme=0.85, egil=-4)
lw(P + 0.7, *DEPO_IC, tekme=0, egil=0, cene=10)
lw(T["CIK0"], *DEPO_IC, cene=10)
lw(T["CIK0"] + 0.85, (DEPO_IC[0] + DEPO_ON[0]) / 2, (DEPO_IC[1] + DEPO_ON[1]) / 2, adim=1, cene=10)
lw(T["CIK1"], *DEPO_ON, adim=0, cene=12)
lw(T["DOLAN0"], *DEPO_ON, cene=12)
lw(R3(T["DOLAN0"] + 0.9), 1.72, 0.85, govde=-60, adim=1, cene=8)
lw(R3(T["DOLAN0"] + 1.9), 1.65, -0.2, govde=-30, adim=1, cene=8)
lw(T["DOLAN1"], *LIDER_YAN, govde=0, adim=0, cene=20)          # Meriç'e yukarıdan bakar (çene havada)
lw(T["GOZ"], *LIDER_YAN, govde=-10, cene=14)
lw(T["ISARET"], *LIDER_YAN, govde=-15, cene=10, kolR=10)
lw(T["ISARET"] + 0.25, *LIDER_YAN, govde=-15, cene=10, kolR=118)
lw(T["UZAT"], *LIDER_YAN, govde=-10, cene=16, kolR=118)
lw(T["UZAT"] + 0.3, *LIDER_YAN, govde=-10, cene=16, kolR=150)  # avucu yukarı açık bekler
lw(T["VER"], *LIDER_YAN, govde=-10, cene=16, kolR=150)
lw(T["VER"] + 0.35, *LIDER_YAN, govde=-5, cene=10, kolR=40)
lw(T["C16"] - 0.01, *LIDER_YAN, govde=-5, cene=10, kolR=40)
lw(T["C16"], 1.62, 0.7, govde=70, adim=1, cene=10, kolR=40)
lw(T["DON1"] - 0.6, *DEPO_ON, govde=80, adim=1, cene=10, kolR=40)
lw(T["DON1"], *DEPO_IC, govde=80, adim=1, cene=10, kolR=40)
LIDER = {"lider": True, "w": LW, "kip": [[0, "arka"], [R3(T["ISARET"]), "yan"], [R3(T["C16"]), "yan"]],
         "esya": [[0, ""], [R3(T["VER"]), "cikolata"]],
         "parla": [[0, 0.35], [T["CIK0"], 0.4], [T["CIK1"], 1.0]],
         "bit": T["DON1"] + 0.3}
# ağız (Almanca replik): kelime içinde açık/kapalı titreşim
AG = []
for w in TAKE["L1"]["words"]:
    a0, a1 = L["L1"] + VF + w["start"], L["L1"] + VF + w["end"]
    n = max(2, int((a1 - a0) / 0.11))
    for j in range(n + 1):
        AG.append([R3(a0 + (a1 - a0) * j / n), 0.85 if j % 2 else 0.25])
    AG.append([R3(a1 + 0.05), 0])


def lider_konum(t):
    for i in range(1, len(LW)):
        if LW[i][0] >= t:
            a, b = LW[i - 1], LW[i]
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            return [a[k] + (b[k] - a[k]) * u for k in range(1, 12)]
    return LW[-1][1:]


for t, v in AG:
    r = lider_konum(t)
    r[6] = v
    LW.append([t, *[R3(x) if isinstance(x, float) else x for x in r]])
LW.sort(key=lambda r: r[0])

# ================================================================== DÜNYA (kapılar, ürünler, kasa, sarsıntı)
KAPI = [[0, 0.15], [0.05, 0.6], [0.6, 1], [2.2, 1], [3.0, 0]]                   # giriş kapısı (Meriç)
DEPO = [[0, 0], [P - 0.01, 0], [P + 0.09, -1.02], [P + 0.24, -0.82], [P + 0.42, -0.96], [P + 0.65, -0.9],
        [T["DON1"], -0.9], [T["KAPAN"] - 0.13, -0.88], [T["KAPAN"], 0.0], [T["KAPAN"] + 0.06, 0.02], [T["KAPAN"] + 0.14, 0],
        [T["GICIR"], 0], [T["GICIR"] + 0.7, -0.06], [SON, -0.06]]
LEVHA = [[0, 0], [P, 0]] + [[R3(P + 0.02 + i * 0.04), R3(9 * math.exp(-2.6 * i * 0.04) * math.sin(11 * i * 0.04))] for i in range(30)]
LEVHA += [[T["KAPAN"], 0]] + [[R3(T["KAPAN"] + 0.02 + i * 0.04), R3(6 * math.exp(-3 * i * 0.04) * math.sin(11 * i * 0.04))] for i in range(25)]
LEVHA.sort(key=lambda k: k[0])
TOZ_K = [[0, 0], [P, 0], [P + 0.9, 1], [P + 0.91, 0], [T["KAPAN"], 0], [T["KAPAN"] + 0.7, 0.8], [T["KAPAN"] + 0.71, 0]]
SARS = [[0, 0], [T["TAK"] - 0.01, 0], [T["TAK"] + 0.02, 0.12], [T["TAK"] + 0.12, 0], [P - 0.01, 0], [P + 0.02, 1.25], [P + 0.35, 0.25], [P + 0.7, 0],
        [T["KAPAN"] - 0.01, 0], [T["KAPAN"] + 0.02, 0.6], [T["KAPAN"] + 0.3, 0]]
URUNW = [{"tur": "cips", "X": R3(M_S[0] - 0.28), "Z": 0.16, "v": 3, "t0": R3(T["TAK"])},
         {"tur": "kola", "X": R3(M_S[0] - 0.02), "Z": 0.2, "v": 1, "t0": R3(T["TAK"] + 0.02)},
         {"tur": "cikolata", "X": R3(M_S[0] + 0.12), "Z": 0.14, "v": 2, "t0": R3(T["KOY"]), "t1": R3(T["UZAT"])}]
BIPW = [[R3(tb - 0.02), R3(tb + 0.2), R3(M_S[0] - 0.15), 1.08, 0.05, 0.26] for tb in T["BIP"]] + [[R3(T["BIP3"] - 0.02), R3(T["BIP3"] + 0.2), R3(M_S[0] + 0.12), 1.0, 0.1, 0.16]]
EKRAN = [[0, ""], [T["BIP"][0], "₺ 85,00"], [T["BIP"][1], "₺ 160,00"], [T["BIP3"], "₺ 200,00"]]
RAFLAR = [dict(RAF_G1, urun=RAF_URUN), dict(RAF_G2, urun=[["su", "kola"], ["biskuvi"], ["cips", "cips", "enerji"], ["cikolata", "sakiz"]])]
FLOR = [[0, 1.0]]
KARART = [[0, 0], [T["SIYAH"] - 0.01, 0], [T["SIYAH"], 1], [SON, 1]]

# ================================================================== SES: efekt + müzik (ücretsiz kütüphane; "kulak yormayan" düzeyler)
Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
SFX = [
    Es(0.0, "muzik/b10p2_drone_alt", 0.18, sure=T["C5"] + 0.2, zarf=[[0, 1], [T["TOZ0"], 1], [T["C5"], 0.4], [T["C5"] + 0.2, 0]]),   # B18'in gerilimi sürer
    Es(0.05, "efekt/el_dingdong", 0.45),
    Es(0.25, "efekt/el_otomatik_kapi", 0.3),
    Es(T["TOZ0"] - 0.15, "efekt/el_toza_donusme", 0.55),
    Es(T["TAK"] - 0.02, "efekt/el_kasa", 0.35, sure=0.4),
    Es(T["TAK"] + 0.05, "muzik/hafif_komik", 0.13, sure=T["SUS"] - T["TAK"], zarf=[[0, 0], [0.4, 1], [T["SUS"] - T["TAK"] - 0.12, 1], [T["SUS"] - T["TAK"], 0]]),
    Es(T["PARA_VER"] - 0.5, "efekt/b13_kagit_titrek", 0.18),
    Es(T["CEK"] + 0.1, "efekt/kasa_cekmece", 0.4),
    Es(T["PUNCH"] - 0.02, "efekt/el_whoosh_kay", 0.18, sure=0.35),                       # edit: içe itiş
    Es(P - 0.02, "efekt/b10_tekme", 0.75),
    Es(P, "efekt/b8y4_kapi_pat", 0.8),
    Es(P, "muzik/b10p2_sting_ani", 0.5),
    Es(P + 0.02, "muzik/b10p2_sub_kabaran", 0.45),
    Es(P + 0.4, "muzik/market_tedirgin", 0.1, sure=T["KAPAN"] - P, zarf=[[0, 0], [1.2, 1], [T["KAPAN"] - P - 0.3, 1], [T["KAPAN"] - P, 0]]),
    Es(T["C12"] + 0.5, "efekt/b16_yutkun_pes", 0.3, sure=0.9),
    Es(T["KAPAN"], "efekt/b13_kapi_carp", 0.6),
    Es(T["GICIR"], "efekt/kapi_gicirti", 0.4, sure=0.9),
    Es(T["GICIR"] + 0.55, "muzik/b8_komik_buton", 0.35),
]
# liderin tok adımları (kapıdan çıkış, dolanma, dönüş) [D]
ADIM_T = [T["CIK0"] + 0.15 + 0.42 * i for i in range(4)] + [T["DOLAN0"] + 0.1 + 0.45 * i for i in range(7)] + [T["C16"] + 0.1 + 0.4 * i for i in range(4)]
for i, t_ in enumerate(ADIM_T):
    SFX.append(Es(t_, "efekt/b10_tekme", 0.12 + 0.03 * (i % 2), perde=0.55, sure=0.25))
for tb in T["BIP"] + [T["BIP3"]]:
    SFX.append(Es(tb, "efekt/barkod_bip", 0.36))
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 1.0], [T["SUS"], 1.0], [T["SUS"] + 0.05, 0.6], [P, 0.6], [P + 1, 1.0], [T["SIYAH"], 1.0], [T["SIYAH"] + 0.1, 0], [SON, 0]]

ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"ece": e, "deniz": dict(d, id="hijab724"), "meric": dict(m, id="kot724b")}}, "raflar": RAFLAR,
         "cuceler": [LIDER], "flor": FLOR, "saat": [[0, "03:06"]], "tvMod": [[0, 0]], "titre": {"yan": 0.25},
         "kapi": KAPI, "depo": DEPO, "levha": LEVHA, "toz": TOZ_K, "sars": SARS, "urunW": URUNW, "barkodIsik": BIPW, "kasaEkran": EKRAN,
         "karart": KARART}
WHO = {"ece": ECE_ID, "meric": "kot724b", "lider": "lider_cuce724"}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k_, v in sorted({**{a: b for a, b in T.items() if not isinstance(b, list)}, **{f"L:{x}": t for x, t in L.items()}}.items(), key=lambda kv: kv[1]):
            print(f"{k_:10s} {v}  kare {round(v * KARE)}")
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
            man[f"m1_{j + 1:02d}"] = {"file": tk["file"], "duration": D[x], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{SD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "Bozuk para", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 19, "title": "Bölüm 19 · Bozuk para", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX), "yer tutucu ses:", YER_TUTUCU)
