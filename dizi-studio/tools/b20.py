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
    "E3": ("ece", "Yok. Yok! Öyle değil, yanlış anladın abi!", 2.6),            # kullanıcı (panik, durdurmaya çalışır)
    "E4": ("ece", "Biz de bunlarla uğraşıyoruz işte.", 1.9),                      # kullanıcı (Meriç'e; sonra yapmacık gülümseme)
    # SABAH 07:30 (kullanıcı metni)
    "M2": ("meric", "İstersen seni eve bırakabilirim.", 2.64),
    "E5": ("ece", "Yaa şapşiik!", 1.92),                                         # cilveli
    "E6": ("ece", "Güzel olur ama öğle vardiyası için kimse yok.", 4.8),
    "MT": ("mert", "Taa taaa!", 1.52),                                           # kollarını açarak
    # kullanıcı metni 4 + senarist yardımcısı doğaçlaması [D]
    "E7": ("ece", "Bi bu eksikti... hıamınağ..", 2.64),                          # kullanıcı
    "M3": ("meric", "Tanıyor musun?", 1.28),                                     # [D] fısıltı
    "E8": ("ece", "Kafası koptu. Gözümün önünde.", 2.56),                        # [D] B10 sürekliliği
    "MT2": ("mert", "Öğle vardiyası bende!", 1.76),                              # [D]
    "E9": ("ece", "Hadi biz kaçtık.", 1.28),                                     # kullanıcı (v3): Meriç'le çıkar -> araba
}
ALTYAZI = {}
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
# v2 (kullanıcı düzeltmesi): Deniz, Meriç kapıdan girdiği an (zil) toza dönüşür; ölü an yok
T["SALLA"] = 0.42                    # zil -> göz kapıya -> Ece'ye son bakış + küçük veda
T["TOZ0"], T["TOZ1"] = 0.75, 2.7
T["C2"] = 1.9                        # geniş: son toz zerreleri boş yere çöker, Meriç içeride rafa yürür; Ece donmuş
T["C3"] = 4.4                        # Ece yakın: boş yere bakar, iki yavaş göz kırpma, yutkunur
T["C4"] = 6.2                        # omuz üstü (Ece'nin ensesi önde): Meriç rafdan tezgâha gelir (kameraya doğru)
T["TAK"] = 7.8
T["C5"] = R3(T["TAK"] - 0.12)        # Ece yakın: TAK irkilme
T["C6"] = R3(T["TAK"] + 0.85)        # yan iki çekim: barkod, "Yüz altmış", 200 TL
T["BIP"] = [R3(T["TAK"] + 1.35), R3(T["TAK"] + 1.85)]
at("E1", T["TAK"] + 2.15)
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
T["SUS"] = R3(T["C10"] + 0.55)       # müzik kesilir; gülüş söner
T["TOK"] = R3(T["SUS"] + 0.12)       # depodan tek, tok bir adım sesi; Ece'nin gözü kapıya kayar [D]
T["C10B"] = R3(T["SUS"] + 0.45)      # kapı insert'i: kıpırtısız kapı, sürünen itiş, sessizlik
T["PAT"] = R3(T["C10B"] + 0.95)      # tekme: kapı kameraya doğru patlar
T["C10C"] = R3(T["PAT"] + 0.14)      # eşleşen kesme: kanat savrulurken ikinci açı; siluet, hüzmeler, gölge
T["C11"] = R3(T["PAT"] + 1.25)       # yüksek geniş: ikisi donmuş, gölge onlara uzanıyor
T["C12"] = R3(T["C11"] + 1.4)       # Meriç yakın: donmuş, yutkunur
T["C13"] = R3(T["C12"] + 1.0)        # cüce tam boy (hafif yatık): karanlıktan ışığa çıkar, eller arkada
T["CIK0"] = R3(T["C13"] + 0.15)
T["CIK1"] = R3(T["CIK0"] + 1.6)
T["C13B"] = R3(T["CIK1"] + 0.1)      # insert: el kılıfa iner, tabanca yarıya çekilir
T["SILAH"] = R3(T["C13B"] + 0.2)
T["C14"] = R3(T["C13B"] + 0.95)      # Ece: "Yok. Yok! Öyle değil..." (panik, itişle)
at("E3", T["C14"] + 0.12)
T["C15"] = R3(ve("E3") + 0.15)       # cüce yüz yakın: bakış... alarm geçti, uzun nefes
T["SAKIN"] = R3(T["C15"] + 0.8)
T["C15B"] = R3(T["SAKIN"] + 0.5)     # insert: tabanca kılıfa geri, tık
T["BEL0"] = R3(T["C15B"] + 0.08)
T["C15C"] = R3(T["C15B"] + 0.75)     # cüce tam boy: eller arkada, kısa baş selamı, döner
T["ARKA"] = R3(T["C15C"] + 0.05)
T["DON0"] = R3(T["ARKA"] + 0.6)
T["C16"] = R3(T["DON0"] + 0.5)       # yüksek geniş: içeri girer, kapı sertçe çarpar
T["DON1"] = R3(T["C16"] + 1.0)
T["KAPAN"] = R3(T["DON1"] + 0.2)
T["C17"] = R3(T["KAPAN"] + 0.8)      # Ece yakın: Meriç'e döner, "Bizde bunlarla uğraşıyoruz işte." + yapmacık gülümseme
at("E4", T["C17"] + 0.5)
T["GUL"] = R3(ve("E4") + 0.08)
T["C18"] = R3(T["GUL"] + 0.9)        # Meriç: boş bakış, yavaş tek baş sallama
T["SIYAH"] = R3(T["C18"] + 1.6)
# ------------------------------------------------------------------ SABAH 07:30 (kullanıcı metni; [D] ayrıntılar)
S0 = T["S0"] = R3(T["SIYAH"] + 1.2)    # siyahtan açılış (geniş): camda gün ışığı, LED saat 07:30; Ece başı avucunda uyukluyor [D]
T["ESNE"] = R3(S0 + 0.75)            # esner (el ağzında) [D]
T["SB"] = R3(S0 + 2.7)               # insert: LED saat 07:30
T["SC"] = R3(T["SB"] + 1.1)          # Ece yakın: uykulu; saatten depoya kayan bakış ("market kapanmayacaksa ben ne yapacağım")
T["SD"] = R3(T["SC"] + 1.7)          # Meriç: "İstersen seni eve bırakabilirim."
at("M2", T["SD"] + 0.25)
T["SE"] = R3(ve("M2") + 0.15)        # Ece: "Yaa şapşiik!" (cilveli)
at("E5", T["SE"] + 0.2)
T["SF"] = R3(ve("E5") + 0.1)         # Meriç: "noluyo lan" bakışı; kola ağzının önünde donar [D]
T["SG"] = R3(T["SF"] + 1.3)          # Ece orta: "Güzel olur ama öğle vardiyası için kimse yok."
at("E6", T["SG"] + 0.1)
T["SG2"] = R3(ws("E6", 3) - 0.1)     # [D] insert: depo kapısı aralanır, lider aralıktan dinler; "kimse yok"ta karar verir
T["ARAL"] = R3(T["SG2"] - 0.35)      # kapı sessizce aralanır (Ece arkası dönük, görmez)
T["DUY"] = ws("E6", 6)               # "kimse yok": lider duydu
T["SH"] = R3(ve("E6") + 1.25)        # yüksek geniş: kapı gıcırdayarak açılır, üç cüce çıkar
T["DK0"] = R3(T["SH"] + 0.05)
T["SI"] = R3(max(ve("E6") + 0.2, T["SH"] + 2.0))   # cüce kulesi: omuzlara tırmanış
T["SJ"] = R3(T["SI"] + 1.6)          # Ece yakın: boş bakış; ekran dışı kumaş hışırtısı (eliptik kesme) [D]
T["SK"] = R3(T["SJ"] + 1.3)          # paltolu kule; 4. cüce maskeyi fırlatır, lider tutar, şapkayı kafayla fırlatır
T["SL"] = R3(T["SK"] + 2.9)          # lider yüz: maske yüze, el iner; gülen maske net görünür
T["SM"] = R3(T["SL"] + 1.25)          # eşleşen kesme: Mert! geri çekilen kamera
at("MT", T["SM"] + 0.4)
T["SN"] = R3(ve("MT") + 0.3)         # Ece yakın: donar; B10 ses geri dönüşü (kopma, güm, çınlama), göz seğirir [D]
at("E7", T["SN"] + 1.7)              # "Bi bu eksikti... hıamınağ.." (küfürde elleri yüzünü aşağı sıvazlar) [D]
T["SO"] = R3(ve("E7") + 0.2)         # Meriç: eğilip fısıldar "Tanıyor musun?" [D]
at("M3", T["SO"] + 0.3)
T["SP"] = R3(ve("M3") + 0.1)         # Ece: kırpmadan "Kafası koptu. Gözümün önünde." [D]
at("E8", T["SP"] + 0.3)
T["SQ"] = R3(ve("E8") + 0.15)        # Meriç: başını yavaşça Mert'e çevirir, yutkunur [D]
T["SR"] = R3(T["SQ"] + 1.3)          # Mert: gülümser; başı fazla yana kayar (boyun gıcırtısı), iki eliyle tak diye düzeltir [D]
T["KAY"] = R3(T["SR"] + 0.35)
T["TAKB"] = R3(T["SR"] + 1.0)
at("MT2", T["SR"] + 1.45)            # "Öğle vardiyası bende!" (başparmakla göğsü) [D]
T["SS"] = R3(ve("MT2") + 0.2)        # Ece: "Hadi biz kaçtık." (kullanıcı; gözü Mert'te, sonra Meriç'e)
at("E9", T["SS"] + 0.35)
T["SU"] = R3(ve("E9") + 0.15)        # son tablo: Meriç iki hızlı baş sallar, Mert el sallar; komik buton [D]
T["SIYAH2"] = R3(T["SU"] + 1.7)
SON = R3(T["SIYAH2"] + 0.6)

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
# v2: Ece tekleri eksenin Meriç tarafında, Meriç'in bakış çizgisine yakın (3/4); Meriç ve ürünler kadraj dışında (temiz tek)
KE = kad((-0.42, 1.5, -0.8), [(bE, 480, 740)], f=1700)                                       # Ece yakın
KE2 = it_(KE, 280)
KD = kad((-1.9, 1.5, 1.1), [(bD, 700, 800), ((RAF_M[0], 1.66, RAF_M[1]), 380, None)], f=1350)  # tezgâhın arkasından: Deniz orta, arkada rafta Meriç
KEM = kad((-0.5, 1.55, -0.9), [(bE, 500, 640)], f=1300)                                      # Ece orta (çekmece görünür)
KEP = kad((0.95, 1.25, 1.55), [(bE, 560, 760)], f=1500)                                      # Ece: cüceye (alçak, cücenin yanından)
K6 = kad((-1.05, 1.62, -1.75), [(((E[0] + M_S[0]) / 2, 1.3, (E[1] + M_S[1]) / 2), 520, 880)], f=1000)   # yan iki çekim                             # yan iki çekim
KM = kad((-1.25, 1.62, 1.25), [(bM(), 690, 700)], f=1250)                                     # omuz üstü: Ece'nin sırtı solda (üçte bir), Meriç 3/4                                     # omuz üstü: önde Ece'nin ensesi (bulanık), Meriç 3/4
KMY = it_(KM, 260)
K4 = it_(KM, -420)                                                                            # aynı eksen, geniş: Meriç raftan tezgâha gelir
KP = kad((-2.2, 1.65, -1.6), [(bE, 300, 780), (KAPI_M, 690, 900)])                            # PAT geniş: Ece, depo kapısı
LON = (1.52, 0.6, 1.45)
LAYAK = (1.52, 0.35, 1.45)
# NOT (motor sınırı, rehbere işlendi): yan dünyasında kamera Y < ~0,8 m ya da tezgâhın sağ ucunun dibi (X 1,6–2,0, Z 0–0,3) boş/gri kare verir.
KDK = kad((1.55, 1.0, 0.7), [((1.47, 1.15, 1.9), 540, 900)], f=850)                          # kapı insert'i (göz hizasının altından)
KREV = kad((2.6, 2.3, -0.55), [(bE, 330, 820), ((1.47, 0.3, 1.9), 760, 1120)])              # yüksek geniş: tezgâh + kapı + cüce
KL = kad((2.2, 0.5, -0.3), [(LAYAK, 540, 1250)], f=1450)                                  # cüce tam boy
KL = (*KL[:7], -4, KL[8])                                                                   # hafif yatık (dutch) [D]
KHIP = kad((1.85, 0.85, 0.85), [((1.44, 0.2, 1.45), 560, 960)], f=2600)                     # insert: kılıf/el
KSIL = kad((2.35, 1.3, -0.55), [((1.47, 0.5, 2.12), 540, 1080)], f=1250)                    # siluet: kapı boşluğu + hüzme + gölge
KTILT = lambda hedef, sy, f: kad((1.72, 0.95, 0.72), [(hedef, 540, sy)], f=f)              # ayaktan yüze yükselen açılış
KYUZ = kad((1.68, 0.9, 0.7), [((1.52, 0.47, 1.45), 540, 1060)], f=2300)                     # cüce yüz yakın (hafif alttan)
KYUZ = (*KYUZ[:7], -3, KYUZ[8])
# sabah
ST = (1.62, 1.15)                                                                           # cüce kulesi / Mert
SAAT_W = (5.25, 2.6, -1.9)                                                                  # LED saat (giriş üstü)
LY = 0.8 + 0.45                                                                             # kuledeki liderin yüz yüksekliği
KARAL = kad((1.3, 0.95, 0.95), [((1.47, 0.5, 1.97), 560, 1000)], f=2100)                    # kapı aralığı (cücenin yüz hizasına hafif üstten)
KSAAT = kad((0.6, 1.55, 1.0), [(SAAT_W, 540, 900)], f=3400)                               # Ece'nin yanından saate
KST = kad((2.35, 1.45, -0.55), [((ST[0] - 0.05, 0.85, ST[1] + 0.15), 540, 1000)], f=1150)  # kule (kapı arkada)
KFL = kad((2.0, 1.32, 0.25), [((ST[0], LY, ST[1] - 0.02), 540, 860)], f=2500)              # lider yüz yakın
KFM = kad((2.0, 1.32, 0.25), [((ST[0], 1.66, ST[1]), 540, 860)], f=1350)                   # Mert yüz yakın (aynı ekran yeri)
KMG = kad((2.3, 1.4, -0.5), [((ST[0], 0.9, ST[1]), 540, 1000)], f=1000)                   # Mert tam boy + yerdeki şapka
KSON = kad((2.6, 2.0, -0.55), [(bM(), 150, 690), ((ST[0], 1.0, ST[1]), 850, 1050)])          # son tablo: Ece, Meriç, kollarını açmış Mert
lerp = lambda a, b, u: tuple(R3(x + (y - x) * u) for x, y in zip(a, b))

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), "yan"])
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


cek(0, T["C2"], KD2, it_(KD2, 60), "C1 Deniz: şşşt, zil -> kapıya bakar, veda, toza dönüşür")
cek(T["C2"], T["C3"], KW1, it_(KW1, 40), "C2 geniş: son toz çöker; Meriç girer, rafa yürür; Ece donmuş")
cek(T["C3"], T["C4"], KE2, it_(KE2, 90), "C3 Ece yakın: boş yere bakar, iki yavaş göz kırpma")
cek(T["C4"], T["C5"], K4, it_(K4, 120), "C4 omuz üstü: Meriç raftan tezgâha gelir")
cek(T["C5"], T["C6"], KE2, it_(KE2, 30), "C5 Ece yakın: TAK irkilme")
cek(T["C6"], T["C7"], K6, it_(K6, 50), "C6 yan iki çekim: barkod, Yüz altmış, 200 TL")
cek(T["C7"], T["C8"], KEM, it_(KEM, 70), "C7 Ece: çekmece, Bozuğum kalmamış")
cek(T["C8"], T["C9"], K6, it_(K6, 40), "C8 yan: cepler, çikolata")
cek(T["C9"], T["C10"], KM, KMY, "C9 Meriç: Yahudi aklı buna da çözüm buldu (çözüm'de itiş)")
YK[-1:-1] = [[T["PUNCH"] - 0.01, *it_(KM, 30)], [R3(T["PUNCH"] + 0.12), *it_(KM, 230)]]
cek(T["C10"], T["C10B"], KE, it_(KE, 30), "C10 Ece: zoraki kıkırdama -> söner, gözü kapıya kayar")
cek(T["C10B"], T["C10C"], KDK, it_(KDK, 70), "C10B kapı insert'i: sessizlik, kapı altındaki ışık kararır -> PAT")
YK[-1:-1] = [[R3(T["PAT"] - 0.01), *it_(KDK, 60)]]
cek(T["C10C"], T["C11"], it_(KSIL, -60), KSIL, "C10C eşleşen kesme: kanat duvara çarpar; siluet, hüzmeler, uzanan gölge")
cek(T["C11"], T["C12"], KREV, it_(KREV, 50), "C11 yüksek geniş: donmuşlar, eşikte cüce, toz")
cek(T["C12"], T["C13"], KMY, it_(KMY, 120), "C12 Meriç yakın: donmuş, yutkunur")
SHOTS.append((T["C13"], "C13 ayaktan yüze: botlar eşikten ışığa, kamera gövde boyunca yükselir"))
KURGU.append([T["C13"], "yan"])
c0, c1 = T["CIK0"], T["CIK1"]
for t_, hd, sy, ff in [(T["C13"], (1.47, 0.0, 2.08), 1250, 5200), (c0 + 0.5, (1.48, 0.02, 1.92), 1230, 4900), (c0 + 0.95, (1.5, 0.18, 1.7), 1080, 4000),
                       (c0 + 1.35, (1.52, 0.36, 1.52), 960, 3100), (c1, (1.52, 0.45, 1.45), 920, 2750), (R3(T["C13B"] - 0.005), (1.52, 0.47, 1.45), 900, 2700)]:
    YK.append([R3(t_), *KTILT(hd, sy, ff)])
cek(T["C13B"], T["C14"], KHIP, it_(KHIP, 120), "C13B insert: el kılıfta, tabanca yarıya")
cek(T["C14"], T["C15"], KEP, it_(KEP, 160), "C14 Ece: Yok. Yok! Öyle değil, yanlış anladın abi! (panik)")
cek(T["C15"], T["C15B"], KYUZ, it_(KYUZ, 140), "C15 cüce yüz: bakış -> alarm geçti, nefes")
cek(T["C15B"], T["C15C"], KHIP, it_(KHIP, 60), "C15B insert: tabanca kılıfa, tık")
cek(T["C15C"], T["C16"], KL, it_(KL, 40), "C15C cüce: eller arkada, baş selamı, döner")
cek(T["C16"], T["C17"], KREV, it_(KREV, 30), "C16 yüksek geniş: içeri girer, kapı sertçe çarpar")
cek(T["C17"], T["C18"], KE, it_(KE, 70), "C17 Ece: Bizde bunlarla uğraşıyoruz işte + yapmacık gülümseme")
cek(T["C18"], S0, KM, it_(KM, 120), "C18 Meriç: boş bakış, yavaş baş sallama -> siyah")
cek(S0, T["SB"], KW1, it_(KW1, 50), "S0 07:30 geniş: camda gün, Ece uyukluyor, esner; Meriç kola ile")
cek(T["SB"], T["SC"], KSAAT, it_(KSAAT, 60), "SB insert: LED saat 07:30")
cek(T["SC"], T["SD"], KE, it_(KE, 80), "SC Ece yakın: uykulu, saatten depoya bakar (düşünür)")
cek(T["SD"], T["SE"], KM, it_(KM, 60), "SD Meriç: İstersen seni eve bırakabilirim")
cek(T["SE"], T["SF"], KE2, it_(KE2, 50), "SE Ece: Yaa şapşiik (cilveli)")
cek(T["SF"], T["SG"], KMY, it_(KMY, 40), "SF Meriç: noluyo lan bakışı, kola ağzında donar")
cek(T["SG"], T["SG2"], KEM, it_(KEM, 60), "SG Ece: Güzel olur ama öğle vardiyası...")
cek(T["SG2"], T["SH"], KARAL, it_(KARAL, 90), "SG2 [D] depo kapısı aralığı: lider dinler, 'kimse yok'ta karar verir, içeri işaret eder")
cek(T["SH"], T["SI"], KREV, it_(KREV, 30), "SH yüksek geniş: depo kapısı gıcırdar, üç cüce çıkar")
cek(T["SI"], T["SJ"], KST, it_(KST, 40), "SI cüce kulesi: omuzlara tırmanış")
cek(T["SJ"], T["SK"], KE, it_(KE, 40), "SJ Ece: boş bakış (eliptik kesme, kumaş hışırtısı)")
cek(T["SK"], T["SL"], KST, it_(KST, 60), "SK paltolu kule: maske fırlatılır, tutulur; şapka kafayla fırlatılır")
cek(T["SL"], T["SM"], KFL, it_(KFL, 80), "SL lider yüz: maske yüze (lastik şaklaması)")
cek(T["SM"], T["SN"], KFM, it_(KMG, 15), "SM eşleşen kesme: Mert! geri çekilir, Taa taaa")
sm = T["SM"]
YK += [[R3(sm + 0.2), *KFM], [R3(sm + 0.45), *lerp(KFM, KMG, 0.6)], [R3(sm + 0.7), *lerp(KFM, KMG, 0.92)], [R3(sm + 0.95), *KMG]]
cek(T["SN"], T["SO"], KE2, it_(KE2, 140), "SN Ece yakın: donar, B10 ses geri dönüşü; Bi bu eksikti... hıamınağ..")
cek(T["SO"], T["SP"], KM, it_(KM, 60), "SO Meriç: Tanıyor musun? (fısıltı)")
cek(T["SP"], T["SQ"], KE2, it_(KE2, 60), "SP Ece: Kafası koptu. Gözümün önünde.")
cek(T["SQ"], T["SR"], KMY, it_(KMY, 70), "SQ Meriç: başı yavaşça Mert'e döner, yutkunur")
cek(T["SR"], T["SS"], it_(KMG, 250), it_(KMG, 300), "SR Mert: baş kayar, iki eliyle düzeltir; Öğle vardiyası bende!")
cek(T["SS"], T["SU"], KE2, it_(KE2, 40), "SS Ece: Hadi biz kaçtık.")
cek(T["SU"], SON, KSON, it_(KSON, 40), "SU son tablo: Meriç baş sallar, Mert el sallar -> siyah")
YK.sort(key=lambda x: x[0])
KAM_AT = lambda t: [y for y in YK if y[0] <= t][-1][1:]

# ================================================================== ECE
LOOK_E = {"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}
ECE_ID = "ece_crop_etek"
e = H.karakter(ECE_ID, mk=H.MK_ECE, lookEk=LOOK_E, duyguGecis=0.25, dogal=0.4)
e["yerW"] = [[0, E[0], E[1], BOY_E, 0]]
BK = lambda kam, hedef: H.yan_bakis(kam, E, hedef, BOY_E)
KAPI_GIR = (5.1, 1.6, -1.9)
# C2: donmuş; gözü Deniz'in boşalan yerinde (toz çöker); Meriç rafa varınca göz ona kayar, sonra geri boşluğa
BOS = (D2[0], 1.2, D2[1])
A(e, "duygu", 0, "dehsetGercek"); A(e, "gozSok", 0, 0.6)
A(e, "bak", 0, *BK(KW1, BOS))
A(e, "bak", T["C2"] + 1.3, *BK(KW1, BOS))
H.don(e, T["C2"] + 1.4, BK(KW1, BOS), BK(KW1, (RAF_M[0], 1.5, RAF_M[1])), sure=0.4)
# C3: yakın: Meriç'ten boşluğa geri döner; iki yavaş göz kırpma, yutkunur
c3 = T["C3"]
A(e, "bak", c3, *BK(KE2, (RAF_M[0], 1.5, RAF_M[1])))
H.don(e, c3 + 0.25, BK(KE2, (RAF_M[0], 1.5, RAF_M[1])), BK(KE2, BOS), sure=0.5)
e["kirpmaz"] = [[0, R3(c3 + 0.75)]]
for t_ in (c3 + 0.8, c3 + 1.25):
    A(e, "goz", t_, 0); A(e, "goz", t_ + 0.12, 1); A(e, "goz", t_ + 0.3, 1); A(e, "goz", t_ + 0.42, 0)
A(e, "duygu", c3 + 0.75, "saskin"); A(e, "gozSok", c3 + 0.75, 0.35)
e["yutkun"] = [[0, 0], [c3 + 1.35, 0], [c3 + 1.5, 1], [c3 + 1.7, 0]]
c5 = T["C5"]
A(e, "bak", c5, *BK(KE2, BOS))
A(e, "ezil", 0, 0); A(e, "ezil", T["TAK"], 0); A(e, "ezil", T["TAK"] + 0.04, 0.05); A(e, "ezil", T["TAK"] + 0.14, -0.02); A(e, "ezil", T["TAK"] + 0.3, 0)
A(e, "gozSok", T["TAK"], 0.35); A(e, "gozSok", T["TAK"] + 0.05, 0.8); A(e, "gozSok", T["TAK"] + 0.5, 0.15)
A(e, "duygu", T["TAK"] + 0.05, "korkmus")
A(e, "bak", T["TAK"] + 0.05, *BK(KE2, bM()))
# C6: barkod (sol elde okuyucu), göz bir an Deniz'in boşalan yerine kayar [D]
A(e, "duygu", T["C6"] + 0.1, "yorgun"); A(e, "gozSok", T["C6"], 0.1)
e["tutL"] = [[0, None], [R3(T["C6"] + 0.05), "barkodOkuyucu"]]
OK_A, OK_B = (-150, -520), (-80, -505)
A(e, "elL", 0, *H.GEVSEK_L)
H.jest(e, "elL", T["C6"] - 0.1, H.GEVSEK_L, OK_A, sure=0.3, hazirlik=0.0, asma=0.0)
for tb in T["BIP"] + [T["BIP3"]]:
    e["tutL"] += [[R3(tb - 0.03), "barkodOkuyucuIsik"], [R3(tb + 0.15), "barkodOkuyucu"]]
    H.jest(e, "elL", tb - 0.25, OK_A, OK_B, sure=0.2, hazirlik=0.0, asma=0.04)
    H.jest(e, "elL", tb + 0.05, OK_B, OK_A, sure=0.2, hazirlik=0.0, asma=0.0)
A(e, "bak", T["C6"], *BK(K6, (M_S[0] - 0.15, 0.98, 0.15)))
A(e, "bak", T["BIP"][1] + 0.15, *BK(K6, (D2[0], 1.0, D2[1]))); A(e, "bak", T["BIP"][1] + 0.55, *BK(K6, (M_S[0] - 0.15, 0.98, 0.15)))   # göz bir an Deniz'in yerine kayar
A(e, "bak", L["E1"], *BK(K6, bM()))
e["tutL"].append([R3(ve("E1") + 0.05), None])
e["tutL"] += [[R3(T["BIP3"] - 0.5), "barkodOkuyucu"], [R3(T["BIP3"] + 0.5), None]]     # çikolatayı okutmak için alır, sonra bırakır
e["tutL"].sort(key=lambda k: k[0])
e["tutL"] = [k for k in e["tutL"] if not (ve("E1") + 0.05 < k[0] < T["BIP3"] - 0.5 and k[1])]
H.jest(e, "elL", T["BIP3"] - 0.75, H.GEVSEK_L, OK_A, sure=0.25, hazirlik=0.0, asma=0.0)
H.jest(e, "elL", T["BIP3"] + 0.55, OK_A, H.GEVSEK_L, sure=0.3, hazirlik=0.0, asma=0.0)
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
A(e, "bak", T["C8"], *BK(KSON, bM()))
A(e, "bak", T["YAN"] + 0.1, *BK(K6, bM(M_Y)))
A(e, "bak", T["KOY"], *BK(K6, (M_S[0], 0.98, 0.15)))
# C10: zoraki kıkırdama (omuzlar, ağız gülüşü; ses yok) [D]
A(e, "bak", T["C9"], *BK(KM, bM()))
A(e, "duygu", T["C10"], "mutlu"); A(e, "tilt", T["C10"], 2)
e["gulme"] = [[0, 0], [T["C10"], 0], [T["C10"] + 0.1, 0.5], [T["SUS"], 0.3], [T["SUS"] + 0.1, 0]]
A(e, "duygu", T["SUS"], "notr")
H.don(e, T["TOK"] + 0.08, BK(KE, bM()), BK(KE, KAPI_M), sure=0.4)              # [D] tok adım: göz önce, sonra baş
A(e, "duygu", T["TOK"] + 0.3, "supheli")
# PAT: irkilir, kapıya döner
P = T["PAT"]
A(e, "ezil", P, 0); A(e, "ezil", P + 0.04, 0.06); A(e, "ezil", P + 0.15, -0.02); A(e, "ezil", P + 0.32, 0)
A(e, "gozSok", P, 0); A(e, "gozSok", P + 0.05, 0.9); A(e, "duygu", P + 0.04, "korkmus")
A(e, "bak", T["C11"], *BK(KREV, KAPI_M))
# C14: panik: "Yok. Yok!": eller avuç öne, durdurmaya çalışır; öne eğilir; kelimelerde eller titrer
LB = (LON[0], 1.0, LON[2])
A(e, "duygu", T["C14"], "korkmus"); A(e, "gozSok", T["C14"], 0.6)
A(e, "bak", T["C14"], *BK(KEP, LB))
H.jest(e, "elL", L["E3"] - 0.12, H.GEVSEK_L, (-170, -720), sure=0.22, hazirlik=0.03, asma=0.06)
H.jest(e, "elR", L["E3"] - 0.1, H.GEVSEK_R, (170, -720), sure=0.22, hazirlik=0.03, asma=0.06)
A(e, "elPozL", L["E3"] - 0.05, "acik"); A(e, "elPozR", L["E3"] - 0.05, "acik")
A(e, "egil", T["C14"], 1); A(e, "egil", L["E3"] + 0.2, 5)
for tw in [ws("E3", 0), ws("E3", 1), ws("E3", 3), ws("E3", 5)]:
    A(e, "elL", tw, -195, -700); A(e, "elL", tw + 0.12, -160, -735)
    A(e, "elR", tw, 195, -700); A(e, "elR", tw + 0.12, 160, -735)
A(e, "tilt", ws("E3", 2), -4); A(e, "tilt", ws("E3", 5), 3); A(e, "tilt", ve("E3"), 0)
A(e, "duygu", ws("E3", 2), "mahcup")                                   # "öyle değil": yalvaran yarım gülümseme
# C16: eller yavaşça iner (rahatlama), kapı çarpar: irkilir, gözler kapanır
A(e, "bak", T["C16"], *BK(KREV, KAPI_M))
A(e, "elL", T["C16"], -160, -735); A(e, "elR", T["C16"], 160, -735)
H.jest(e, "elL", T["C16"] + 0.3, (-160, -735), H.GEVSEK_L, sure=0.6, hazirlik=0.0, asma=0.0)
H.jest(e, "elR", T["C16"] + 0.34, (160, -735), H.GEVSEK_R, sure=0.6, hazirlik=0.0, asma=0.0)
A(e, "elPozL", T["C16"] + 0.8, "rahat"); A(e, "elPozR", T["C16"] + 0.8, "rahat"); A(e, "egil", T["C16"] + 0.5, 0)
A(e, "duygu", T["C16"] + 0.4, "yorgun")
K_ = T["KAPAN"]
A(e, "ezil", K_, 0); A(e, "ezil", K_ + 0.05, 0.06); A(e, "ezil", K_ + 0.2, -0.02); A(e, "ezil", K_ + 0.4, 0)
A(e, "goz", K_ + 0.02, 0); A(e, "goz", K_ + 0.06, 1); A(e, "goz", K_ + 0.32, 1); A(e, "goz", K_ + 0.42, 0)
A(e, "gozSok", K_, 0.2)
# C17: kapıdan Meriç'e döner (göz önce), yorgun düz söyler; sonra yapmacık gülümseme
A(e, "bak", T["C17"], *BK(KE, KAPI_M))
H.don(e, T["C17"] + 0.12, BK(KE, KAPI_M), BK(KE, bM()), sure=0.35)
A(e, "duygu", T["C17"], "yorgun"); A(e, "gozSok", T["C17"], 0)
A(e, "tilt", L["E4"], 0); A(e, "tilt", ws("E4", 3), 3)
A(e, "duygu", T["GUL"], "sahteGulus")
A(e, "tilt", T["GUL"], 3); A(e, "tilt", T["GUL"] + 0.3, 6)
# ---- SABAH 07:30 [D]: çenesi avucunda uyukluyor, esner (el ağzında); saate bakar; bakışı depoya kayar (düşünür)
s0, es = S0, T["ESNE"]
GOZ_ST = (ST[0], 1.05, ST[1])
A(e, "duygu", s0 - 0.02, "yorgun"); A(e, "gozSok", s0 - 0.02, 0); A(e, "goz", s0 - 0.02, 0.55)
A(e, "bak", s0 - 0.02, *BK(KW1, (E[0] + 0.3, 0.95, E[1] - 0.4)))
A(e, "tilt", s0 - 0.02, 7); A(e, "egil", s0 - 0.02, 9)
A(e, "elR", s0 - 0.02, 45, -705); A(e, "elPozR", s0 - 0.02, "rahat")
H.jest(e, "elR", es - 0.12, (45, -705), (15, -690), sure=0.25, hazirlik=0.0, asma=0.0)
A(e, "elPozR", es, "acik")
A(e, "egil", es, 9); A(e, "egil", es + 0.35, -7); A(e, "egil", es + 1.25, 2)
A(e, "tilt", es + 0.35, 2)
A(e, "goz", es, 0.55); A(e, "goz", es + 0.2, 1); A(e, "goz", es + 1.05, 1); A(e, "goz", es + 1.35, 0.45)
e["agzi"] = [[R3(es + 0.15), R3(es + 1.05)]]
H.jest(e, "elR", es + 1.15, (15, -690), H.GEVSEK_R, sure=0.4, hazirlik=0.0, asma=0.0)
A(e, "elPozR", es + 1.3, "rahat")
A(e, "bak", es + 1.45, *BK(KW1, SAAT_W))
sc = T["SC"]
A(e, "bak", sc, *BK(KE, SAAT_W)); A(e, "goz", sc, 0.45); A(e, "egil", sc, 2); A(e, "tilt", sc, 3)
A(e, "goz", sc + 0.35, 1); A(e, "goz", sc + 0.6, 1); A(e, "goz", sc + 0.8, 0.45)              # ağır göz kırpma
H.don(e, sc + 0.85, BK(KE, SAAT_W), BK(KE, KAPI_M), sure=0.5)                                 # saatten depoya: kim duracak?
A(e, "duygu", sc + 0.9, "uzgun"); A(e, "nefes", sc + 1.0, 0); A(e, "nefes", sc + 1.3, 1); A(e, "nefes", sc + 1.65, 0)
A(e, "bak", T["SD"] + 0.6, *BK(KE2, bM()))
# SE: "Yaa şapşiik!": cilveli: baş yana, omuz kalkar, gözler kısılır, elinin tersiyle havaya hafif "hadi canım" itişi [D]
le5 = L["E5"]
A(e, "bak", T["SE"], *BK(KE2, bM())); A(e, "goz", T["SE"], 0.15); A(e, "duygu", T["SE"], "mutlu")
A(e, "duygu", le5 + 0.1, "utangac"); A(e, "tilt", le5, 2); A(e, "tilt", ws("E5", 1), 10)
A(e, "omuzKalk", 0, 0); A(e, "omuzKalk", le5, 0); A(e, "omuzKalk", ws("E5", 1), 0.45); A(e, "omuzKalk", ve("E5") + 0.3, 0.1)
A(e, "gozKis", le5, 0); A(e, "gozKis", ws("E5", 1), 0.35); A(e, "gozKis", ve("E5") + 0.5, 0)
A(e, "egil", le5, 0); A(e, "egil", ws("E5", 1), 4)
H.jest(e, "elR", ws("E5", 1) - 0.12, H.GEVSEK_R, (120, -610), sure=0.18, hazirlik=0.03, asma=0.05)
A(e, "elPozR", ws("E5", 1) - 0.1, "acik")
H.jest(e, "elR", ws("E5", 1) + 0.25, (120, -610), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.0)
A(e, "elPozR", ws("E5", 1) + 0.6, "rahat")
# SG: işe döner: "Güzel olur ama..." (gülümseme söner, "kimse yok"ta omuz düşer)
A(e, "bak", T["SG"], *BK(KEM, bM())); A(e, "tilt", T["SG"], 4); A(e, "duygu", L["E6"], "notr"); A(e, "omuzKalk", T["SG"], 0)
A(e, "tilt", ws("E6", 2), -2); A(e, "tilt", ws("E6", 3), 2)
A(e, "duygu", ws("E6", 2), "uzgun"); A(e, "omuzDus", ws("E6", 5), 0); A(e, "omuzDus", ws("E6", 6), 0.5); A(e, "omuzDus", T["SI"], 0)
A(e, "bak", T["SH"], *BK(KREV, bM()))   # (SG2'de Ece kadraj dışı)
H.don(e, T["SH"] + 0.45, BK(KREV, bM()), BK(KREV, KAPI_M), sure=0.35)                         # gıcırtıya döner
A(e, "duygu", T["SH"] + 0.6, "saskin")
# SJ: boş bakış (tek yavaş göz kırpma)
A(e, "bak", T["SJ"], *BK(KE, GOZ_ST)); A(e, "duygu", T["SJ"], "notr"); A(e, "gozSok", T["SJ"], 0.3)
A(e, "goz", T["SJ"] + 0.55, 0); A(e, "goz", T["SJ"] + 0.72, 1); A(e, "goz", T["SJ"] + 0.95, 1); A(e, "goz", T["SJ"] + 1.12, 0)
# SN: ölü Mert karşısında: şok -> travma (B10 sesleri kafasında) -> bitkin teslimiyet [D]
sn = T["SN"]
GOZ_M = (ST[0], 1.62, ST[1])
A(e, "bak", sn, *BK(KE2, GOZ_M)); A(e, "duygu", sn, "sok"); A(e, "gozSok", sn, 0.9); A(e, "egil", sn, 0); A(e, "tilt", sn, 0)
A(e, "solgun", 0, 0); A(e, "solgun", sn + 0.3, 0); A(e, "solgun", sn + 1.0, 0.7)
e["kirpmaz"].append([sn, R3(T["SO"])])
for k_ in range(3):                                                             # alt göz kapağı seğirir
    A(e, "gozKis", sn + 0.95 + 0.14 * k_, 0); A(e, "gozKis", sn + 1.0 + 0.14 * k_, 0.45); A(e, "gozKis", sn + 1.07 + 0.14 * k_, 0)
e["yutkun"] += [[sn + 1.25, 0], [sn + 1.4, 1], [sn + 1.6, 0]]
A(e, "duygu", L["E7"], "yorgun"); A(e, "gozSok", L["E7"], 0.2)
w3 = ws("E7", 3)                                                               # "hıamınağ": elleri yüze kalkar, aşağı sıvazlar
H.jest(e, "elR", w3 - 0.35, H.GEVSEK_R, (40, -800), sure=0.25, hazirlik=0.0, asma=0.0)      # tek el alnına (facepalm)
A(e, "elPozR", w3 - 0.3, "acik")
A(e, "elR", w3 + 0.6, 45, -700)                                                             # el yüzünden çeneye sıvazlanır
H.jest(e, "elR", w3 + 0.7, (45, -700), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.0)
A(e, "egil", w3 - 0.2, 0); A(e, "egil", w3 + 0.1, 7); A(e, "egil", w3 + 0.8, 2)
A(e, "elPozR", w3 + 1.0, "rahat")
# SP: kırpmadan, düz: "Kafası koptu. Gözümün önünde."
sp = T["SP"]
A(e, "bak", sp, *BK(KE2, GOZ_M)); A(e, "duygu", sp, "notr"); A(e, "gozSok", sp, 0.45); A(e, "egil", sp, 0); A(e, "tilt", sp, -1)
e["kirpmaz"].append([sp, R3(T["SQ"])])
A(e, "solgun", T["SS"], 0.7); A(e, "solgun", SON, 0.4)
# SS: "Bırak beni eve." gözü Mert'te, "eve"de Meriç'e kayar
ss = T["SS"]
A(e, "bak", ss, *BK(KE2, GOZ_M)); A(e, "duygu", ss, "yorgun"); A(e, "gozSok", ss, 0.1); A(e, "goz", ss, 0.2)
H.don(e, ws("E9", 2) - 0.1, BK(KE2, GOZ_M), BK(KE2, bM()), sure=0.3)
A(e, "bak", T["SU"], *BK(KSON, bM()))
e["konus"] = [konus(x) for x in ("E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9")]
e["isik"] = {"anahtar": {"aci": -62, "renk": "#fffaf2", "golge": "#4e5068", "yumusak": 0.85, "genis": 1.1, "guc": [[0, 0.4]]},
             "dolgu": [[0, 0.6]], "kenar": {"aci": -120, "renk": "#eef4ff", "guc": [[0, 0.24]]}, "hacim": 0.3, "ortam": "#eceef2"}
SIRT = [[T["C4"], R3(T["C5"] - 0.001)], [T["C9"], R3(T["C10"] - 0.001)], [T["C12"], R3(T["C13"] - 0.001)], [T["C18"], R3(S0 - 0.001)],
        [T["SD"], R3(T["SE"] - 0.001)], [T["SF"], R3(T["SG"] - 0.001)], [T["SO"], R3(T["SP"] - 0.001)], [T["SQ"], R3(T["SR"] - 0.001)]]
e["sirt"] = [[0, 0]]
for a_, b_ in SIRT:
    e["sirt"] += [[R3(a_ - 0.002), 0], [a_, 1], [b_, 1], [R3(b_ + 0.002), 0]]
e["gizle"] = sorted([[0, R3(T["C2"] - 0.001)], [T["C13"], R3(T["C14"] - 0.001)], [T["C15"], R3(T["C16"] - 0.001)],
                            [T["SB"], R3(T["SC"] - 0.001)], [T["SG2"], R3(T["SH"] - 0.001)]])
H.bitir(e)

# ================================================================== DENİZ: "şşşt" -> el sallar -> toza dönüşür [D]
d = H.karakter("hijab724", dogal=0.15, duyguGecis=0.4)
d["yerW"] = [[0, D2[0], D2[1], BOY_D, 0]]
A(d, "duygu", 0, "mutlu")
A(d, "bak", 0, *H.yan_bakis(KD2, D2, bE, BOY_D))
A(d, "elPozR", 0, "isaretYukari"); A(d, "elR", 0, 6, -692)
d["elAciR"] = [[0, -100], [0.2, -100]]
A(d, "elL", 0, -40, -540); A(d, "elPozL", 0, "rahat")
d["kirpmaz"] = [[0, SON]]
# [D] zil: gözü kapıya kayar (Meriç geldi) -> Ece'ye son bakış, yarım gülümseme, parmak iner, küçük veda; o anda dağılır
sl = T["SALLA"]
A(d, "bak", 0.12, *H.yan_bakis(KD2, D2, bE, BOY_D)); A(d, "bak", 0.22, *H.yan_bakis(KD2, D2, KAPI_GIR, BOY_D))
A(d, "bak", sl, *H.yan_bakis(KD2, D2, KAPI_GIR, BOY_D)); A(d, "bak", sl + 0.12, *H.yan_bakis(KD2, D2, bE, BOY_D))
H.jest(d, "elR", sl - 0.05, (6, -692), (110, -690), sure=0.25, hazirlik=0.0, asma=0.03)
A(d, "elPozR", sl, "acik")
d["elAciR"] += [[sl + 0.05, -80]]
for i in range(3):
    A(d, "elR", sl + 0.22 + 0.16 * i, 125, -700); A(d, "elR", sl + 0.3 + 0.16 * i, 100, -688)
A(d, "tilt", sl, 0); A(d, "tilt", sl + 0.35, 5)
d["toz"] = [[0, 0], [T["TOZ0"], 0], [T["TOZ1"], 1]]
d["tozYon"] = [190, -70]                 # dolaba (sağ arka) doğru savrulur
d["tozRenk"] = "#dff0ff"                 # kırağı ışıltısı
d["isik"] = e["isik"]
H.bitir(d)

# ================================================================== MERİÇ
m = H.karakter("kot724b", dogal=0.7, duyguGecis=0.25)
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
A(m, "bak", t_raf - 0.3, *BKM(KW1, RAF_M, (2.9, 0.9, -1.25)))
A(m, "duygu", 0, "notr")
RAF_EL = H.yan_el_dunya(KW1, RAF_M, (2.85, 1.15, -1.25), BOY_M)
H.jest(m, "elR", t_raf + 0.4, H.GEVSEK_R, RAF_EL, sure=0.35, hazirlik=0.03, asma=0.04)
m["tutR"] = [[0, None], [R3(t_raf + 0.8), "cips"]]
H.jest(m, "elR", t_raf + 0.85, RAF_EL, (100, -520), sure=0.3, hazirlik=0.0, asma=0.03)
H.jest(m, "elL", t_raf + 1.1, H.GEVSEK_L, (RAF_EL[0] - 70, RAF_EL[1] - 120), sure=0.35, hazirlik=0.03, asma=0.04)
m["tutL"] = [[0, None], [R3(t_raf + 1.5), "kola"]]
H.jest(m, "elL", t_raf + 1.55, (RAF_EL[0] - 70, RAF_EL[1] - 120), (-40, -650), sure=0.3, hazirlik=0.0, asma=0.03)   # etikete bakar
A(m, "bak", t_raf + 1.7, *BKM(KW1, RAF_M, (RAF_M[0] - 0.05, 1.2, RAF_M[1] + 0.25)))
H.jest(m, "elL", t_raf + 2.6, (-40, -650), (-60, -520), sure=0.3, hazirlik=0.0, asma=0.0)
t_tez = yol(m, R3(t_raf + 2.55), [RAF_M, DONUS, M_S], BOY_M)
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
H.dinle(m, [(T["C6"] + 0.2, T["PARA_VER"] - 0.8), (T["C7"], T["C8"])], tohum=7)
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
A(m, "egil", L["M1"], 0); A(m, "egil", ws("M1", 4), -4); A(m, "egil", ve("M1"), 0)          # [D] "çözüm buldu": göğsü kabarır
A(m, "omuzKalk", 0, 0); A(m, "omuzKalk", ws("M1", 5) + 0.3, 0); A(m, "omuzKalk", ws("M1", 5) + 0.45, 0.35); A(m, "omuzKalk", ve("M1"), 0)   # kıkırdarken omuz
m["gulme"] = [[0, 0], [ws("M1", 4), 0], [ws("M1", 4) + 0.15, 0.9], [T["SUS"], 0.6], [T["SUS"] + 0.15, 0]]
# PAT: irkilir, kapıya döner; C12 donmuş, yutkunur
A(m, "ezil", 0, 0); A(m, "ezil", P, 0); A(m, "ezil", P + 0.04, 0.05); A(m, "ezil", P + 0.15, -0.02); A(m, "ezil", P + 0.32, 0)
A(m, "duygu", P + 0.04, "korkmus"); A(m, "gozSok", P, 0); A(m, "gozSok", P + 0.05, 0.85)
H.don(m, P + 0.08, BKM(KREV, M_S, bE), BKM(KREV, M_S, KAPI_M), sure=0.2)
A(m, "bak", T["C12"], *BKM(KMY, M_S, KAPI_M))
m["yutkun"] = [[0, 0], [T["C12"] + 0.35, 0], [T["C12"] + 0.55, 1], [T["C12"] + 0.85, 0]]
m["kirpmaz"] = [[P, T["KAPAN"]]]
# C16: kapıyı izler; çarpışta irkilir, göz kırpar
A(m, "bak", T["C16"], *BKM(KREV, M_S, KAPI_M))
A(m, "ezil", T["KAPAN"], 0); A(m, "ezil", T["KAPAN"] + 0.05, 0.05); A(m, "ezil", T["KAPAN"] + 0.22, 0)
A(m, "goz", T["KAPAN"] + 0.03, 0); A(m, "goz", T["KAPAN"] + 0.07, 1); A(m, "goz", T["KAPAN"] + 0.25, 1); A(m, "goz", T["KAPAN"] + 0.34, 0)
# C17-C18: Ece'ye döner; boş bakış, iki yavaş göz kırpma, tek yavaş baş sallama [D]
A(m, "bak", T["C17"] + 0.3, *BKM(KE, M_S, bE))
A(m, "duygu", T["C17"], "saskin"); A(m, "gozSok", T["C17"], 0.3)
A(m, "bak", T["C18"], *BKM(KM, M_S, bE)); A(m, "duygu", T["C18"], "notr"); A(m, "gozSok", T["C18"], 0.25)
for t_ in (T["C18"] + 0.3, T["C18"] + 0.85):
    A(m, "goz", t_, 0); A(m, "goz", t_ + 0.1, 1); A(m, "goz", t_ + 0.22, 1); A(m, "goz", t_ + 0.32, 0)
A(m, "egil", T["C18"] + 0.95, 0); A(m, "egil", T["C18"] + 1.15, 6); A(m, "egil", T["C18"] + 1.45, 0)
# ---- SABAH [D]: gece boyu kalmış; elinde kola, tezgâhta boş kutular
s0 = S0
A(m, "duygu", s0 - 0.02, "yorgun"); A(m, "gozSok", s0 - 0.02, 0); A(m, "goz", s0 - 0.02, 0.25); A(m, "egil", s0 - 0.02, 3); A(m, "tilt", s0 - 0.02, 0)
A(m, "bak", s0 - 0.02, *BKM(KW1, M_S, (M_S[0] + 0.3, 0.98, 0.25)))
m["tutR"].append([R3(s0 - 0.02), "kola"]); A(m, "elR", s0 - 0.02, 100, -540)
A(m, "bak", T["ESNE"] + 0.35, *BKM(KW1, M_S, bE))
A(m, "goz", T["SD"], 0); A(m, "egil", T["SD"], 0)
A(m, "bak", T["SD"], *BKM(KM, M_S, (E[0], 1.0, E[1] - 0.3))); A(m, "duygu", L["M2"], "utangac"); A(m, "tilt", L["M2"], 0); A(m, "tilt", ws("M2", 2), -4)
H.don(m, ws("M2", 1), BKM(KM, M_S, (E[0], 1.0, E[1] - 0.3)), BKM(KM, M_S, bE), sure=0.3)          # [D] önce tezgâha, sonra Ece'ye
H.jest(m, "elL", L["M2"] - 0.15, H.GEVSEK_L, (-95, -790), sure=0.3, hazirlik=0.03, asma=0.03)     # [D] eli enseye (mahcup)
A(m, "elPozL", L["M2"] - 0.1, "acik")
H.jest(m, "elL", ws("M2", 3), (-95, -790), H.GEVSEK_L, sure=0.35, hazirlik=0.0, asma=0.0)
A(m, "elPozL", ws("M2", 3) + 0.3, "rahat"); A(m, "duygu", ws("M2", 3), "mutlu")
H.jest(m, "elR", L["E5"] + 0.15, (100, -540), (18, -680), sure=0.35, hazirlik=0.0, asma=0.0)      # kola ağzına...
A(m, "bak", T["SF"], *BKM(KMY, M_S, bE)); A(m, "duygu", T["SF"], "saskin"); A(m, "gozSok", T["SF"], 0.45)
A(m, "egil", T["SF"], 0); A(m, "egil", T["SF"] + 0.25, -6); A(m, "tilt", T["SF"] + 0.25, 2)            # ...ve orada donar; baş geri çekilir
for t_ in (T["SF"] + 0.45, T["SF"] + 0.8):
    A(m, "goz", t_, 0); A(m, "goz", t_ + 0.08, 1); A(m, "goz", t_ + 0.16, 1); A(m, "goz", t_ + 0.24, 0)
H.jest(m, "elR", T["SF"] + 1.0, (18, -680), (100, -540), sure=0.35, hazirlik=0.0, asma=0.0)
A(m, "egil", T["SG"], -2); A(m, "duygu", T["SG"], "notr"); A(m, "gozSok", T["SG"], 0.1)
A(m, "bak", T["SH"], *BKM(KREV, M_S, bE))
H.don(m, T["SH"] + 0.55, BKM(KREV, M_S, bE), BKM(KREV, M_S, KAPI_M), sure=0.3)
# SO: Ece'ye eğilip fısıldar; gözü bir Mert'e bir Ece'ye [D]
so = T["SO"]
GOZ_M = (ST[0], 1.62, ST[1])
A(m, "bak", so, *BKM(KM, M_S, GOZ_M)); A(m, "duygu", so, "supheli"); A(m, "gozSok", so, 0.3)
A(m, "egil", so, 0); A(m, "egil", so + 0.3, 7); A(m, "tilt", so + 0.3, 6)
H.don(m, L["M3"] + 0.05, BKM(KM, M_S, GOZ_M), BKM(KM, M_S, bE), sure=0.25)
H.jest(m, "elL", L["M3"] - 0.2, H.GEVSEK_L, (-70, -705), sure=0.25, hazirlik=0.0, asma=0.02)      # [D] ağzını Mert'ten siper eder
A(m, "elPozL", L["M3"] - 0.15, "acik")
H.jest(m, "elL", ve("M3") + 0.25, (-70, -705), H.GEVSEK_L, sure=0.3, hazirlik=0.0, asma=0.0)
# SQ: "Kafası koptu"nun ardından başı yavaşça Mert'e döner; yutkunur
sq = T["SQ"]
A(m, "bak", sq, *BKM(KMY, M_S, bE)); A(m, "egil", sq, 3); A(m, "tilt", sq, 3); A(m, "duygu", sq, "saskin")
H.don(m, sq + 0.25, BKM(KMY, M_S, bE), BKM(KMY, M_S, GOZ_M), sure=0.85)
A(m, "duygu", sq + 0.9, "korkmus"); A(m, "gozSok", sq + 0.9, 0.6)
m["yutkun"] += [[sq + 0.95, 0], [sq + 1.1, 1], [sq + 1.3, 0]]
m["kirpmaz"].append([sq, R3(T["SS"])])
# SU: Ece "bırak beni eve" -> iki hızlı baş sallama, hâlâ korkmuş [D]
su = T["SU"]
A(m, "bak", su, *BKM(KSON, M_S, bE)); A(m, "duygu", su, "korkmus"); A(m, "egil", su, 0)
for k_ in range(2):
    A(m, "egil", su + 0.2 + 0.24 * k_, 7); A(m, "egil", su + 0.32 + 0.24 * k_, 0)
m["konus"] = [konus("M1"), konus("M2"), konus("M3")]
m["isik"] = e["isik"]
H.bitir(m)

# ================================================================== LİDER CÜCE (Lider2D; B14 tasarımı) [D] oyunculuk
# w: [t, X, Z, govde, adim, egil, cene, agiz, tekme, kolR, kolL, hav, cek]
LW = []
def lw(t, X, Z, govde=0, adim=0, egil=0, cene=6, agiz=0, tekme=0, kolR=10, kolL=10, cek=1):
    LW.append([R3(t), X, Z, govde, adim, egil, cene, agiz, tekme, kolR, kolL, 0, cek])


lw(0, *DEPO_IC)
lw(P - 0.08, *DEPO_IC, tekme=0.15, egil=-6)
lw(P, *DEPO_IC, tekme=1.0, egil=-8)
lw(P + 0.35, *DEPO_IC, tekme=0.85, egil=-4)
lw(P + 0.7, *DEPO_IC, tekme=0, egil=0, cene=10)
lw(T["CIK0"], *DEPO_IC, cene=12)
lw(T["CIK0"] + 0.8, (DEPO_IC[0] + DEPO_ON[0]) / 2, (DEPO_IC[1] + DEPO_ON[1]) / 2, adim=1, cene=14)
lw(T["CIK1"], *DEPO_ON, adim=0, cene=16)
lw(T["C13B"], *DEPO_ON, cene=14, kolR=-25, cek=0)
lw(T["SILAH"], *DEPO_ON, cene=14, egil=2, kolR=-25, cek=0)
lw(T["SILAH"] + 0.4, *DEPO_ON, cene=10, egil=4, kolR=-25, cek=0.42)        # yarıya çekilmiş: namlu aşağı
lw(T["SAKIN"], *DEPO_ON, cene=10, egil=4, kolR=-25, cek=0.42)
lw(T["SAKIN"] + 0.3, *DEPO_ON, cene=2, egil=-4, kolR=-25, cek=0.42)        # derin nefes: göğüs kalkar, çene iner
lw(T["BEL0"], *DEPO_ON, cene=6, egil=1, kolR=-25, cek=0.58)                 # (kip bel: 1-0.42)
lw(T["BEL0"] + 0.4, *DEPO_ON, cene=8, egil=0, kolR=-25, cek=1.0)            # tabanca kılıfına
lw(T["ARKA"], *DEPO_ON, cene=10, egil=0)
lw(T["ARKA"] + 0.2, *DEPO_ON, cene=4, egil=8)                               # kısa, resmî baş selamı
lw(T["ARKA"] + 0.45, *DEPO_ON, cene=10, egil=0)
lw(T["DON0"], *DEPO_ON, cene=10, egil=0)
lw(T["DON0"] + 0.4, *DEPO_ON, govde=80, cene=10)
lw(T["C16"] + 0.1, *DEPO_ON, govde=80, cene=10)
lw(T["DON1"], *DEPO_IC, govde=80, adim=1, cene=10)
LIDER = {"lider": True, "w": LW, "kip": [[0, "arka"], [R3(T["C13B"]), "tabanca"], [R3(T["BEL0"]), "bel"], [R3(T["ARKA"]), "arka"]],
         "esya": [[0, ""]],
         "parla": [[0, 0.3], [T["CIK0"] + 0.45, 0.32], [T["CIK1"] - 0.3, 1.0], [T["C16"] + 0.5, 1.0], [T["DON1"], 0.6]],
         "bit": T["DON1"] + 0.15}

# ================================================================== SABAH: CÜCE KULESİ -> PALTO -> MASKE -> MERT (kullanıcı metni; [D] oyunculuk)
DK0, SI, SK, SL = T["DK0"], T["SI"], T["SK"], T["SL"]
L2 = []
def lw2(t, X, Z, hav=0, adim=0, egil=0, kolR=10, kolL=10, cene=8, govde=0):
    L2.append([R3(t), R3(X), R3(Z), govde, adim, egil, cene, 0, 0, kolR, kolL, R3(hav), 1])


LP = (ST[0] - 0.16, ST[1] - 0.12)
LT = (ST[0], ST[1] - 0.02)            # kulenin tepesi (ön: en son çizilir)
# [D] SG2: Ece konuşurken kapı aralanır; lider aralıktan dinler (öne eğik), "kimse yok"ta çenesi kalkar (fikir),
# içeriye döner, kolla "gelin" işareti, kameraya dönüp kararlı tek baş sallama -> kapı açılır, yürüyüş
AR, DY = T["ARAL"], T["DUY"]
ARALIK = (1.47, 1.98)
lw2(AR, *ARALIK, egil=0, cene=8)
lw2(AR + 0.6, *ARALIK, egil=7, cene=6)                                          # kulak kesilir
lw2(DY, *ARALIK, egil=7, cene=6)
lw2(DY + 0.2, *ARALIK, egil=-3, cene=18)                                        # "kimse yok": baş kalkar
lw2(DY + 0.75, *ARALIK, egil=-3, cene=16)
lw2(DY + 1.0, *ARALIK, govde=70, cene=12)                                       # içeriye döner
lw2(DY + 1.15, *ARALIK, govde=70, cene=12, kolR=150)                            # "gelin"
lw2(DY + 1.35, *ARALIK, govde=70, cene=12, kolR=110)
lw2(DY + 1.5, *ARALIK, govde=70, cene=12, kolR=150)
lw2(DY + 1.7, *ARALIK, govde=0, cene=12, kolR=10)
lw2(DY + 1.85, *ARALIK, govde=0, egil=10, cene=8)                               # kararlı baş sallama
lw2(DY + 2.05, *ARALIK, govde=0, egil=0, cene=12)
lw2(DK0 + 0.25, *ARALIK)
lw2(DK0 + 1.45, *LP, adim=1)
lw2(DK0 + 1.5, *LP)
lw2(SI + 0.7, *LP, egil=6)                                                    # çömelir
lw2(SI + 0.95, (LP[0] + LT[0]) / 2, (LP[1] + LT[1]) / 2, hav=0.62, egil=-4, kolR=70, kolL=70)
lw2(SI + 1.08, *LT, hav=0.95, egil=-2, kolR=60, kolL=60)
lw2(SI + 1.25, *LT, hav=0.8, egil=5, kolR=80, kolL=80)                       # iner, dengesini bulur (kollar açık) [D]
lw2(SI + 1.55, *LT, hav=0.8, egil=0, kolR=10, kolL=10, cene=12)
lw2(SK, *LT, hav=0.8, cene=10)
lw2(SK + 1.05, *LT, hav=0.8, cene=10)
lw2(SK + 1.3, *LT, hav=0.8, cene=16, kolR=165)                                # maskeyi karşılamak için el kalkar
lw2(SK + 1.5, *LT, hav=0.8, cene=14, kolR=165)
lw2(SK + 1.58, *LT, hav=0.8, cene=12, kolR=150, egil=3)                        # tutar (el hafif düşer)
lw2(SK + 1.95, *LT, hav=0.8, cene=10, kolR=40)
lw2(SK + 2.05, *LT, hav=0.8, cene=10, kolR=40, egil=-8)                        # kafa hareketi: hazırlık...
lw2(SK + 2.16, *LT, hav=0.8, cene=6, kolR=40, egil=16)                         # ...şapkayı fırlatır
lw2(SK + 2.45, *LT, hav=0.8, cene=10, kolR=40, egil=0)
lw2(SL + 0.1, *LT, hav=0.8, cene=10, kolR=40)
lw2(SL + 0.4, *LT, hav=0.8, cene=10, kolR=218)                                # maske yüze
lw2(SL + 0.6, *LT, hav=0.8, cene=10, kolR=212)                               # maskeyi oturtur
lw2(SL + 0.85, *LT, hav=0.8, cene=14, kolR=40, egil=-3)                       # el iner: gülen maske net (0,4 sn tutulur)
lw2(T["SM"], *LT, hav=0.8, cene=14, kolR=40, egil=-3)
LIDER2 = {"lider": True, "w": L2, "kip": [[0, "yan"]], "parla": [[0, 0.35], [AR, 0.6], [DK0 + 0.5, 0.6], [DK0 + 1.0, 1.0]],
          "palto": [[0, 0], [R3(SK - 0.002), 0], [SK, 1]], "paltoUzun": 78, "sapka": [[0, 1], [R3(SK + 2.15), 0]],
          "maske": [[0, 0], [R3(SL + 0.35), 0], [R3(SL + 0.5), 1]], "esya": [[0, ""], [R3(SK + 1.5), "maske"], [R3(SL + 0.36), ""]],
          "bit": T["SM"]}
# alttaki iki cüce (w: [t, X, Z, kafa, kolF, hiz, egil, hav]); konan ağırlıkla çökerler [D]
BP0 = (ST[0] + 0.15, ST[1] - 0.1)
BT = (ST[0], ST[1] - 0.01)
CA = {"v": 1, "karanlik": 1, "bit": SK, "kol": [[0, "yan"], [R3(SI + 0.45), "yukari"]],
      "w": [[R3(DK0 + 0.45), *DEPO_IC, 0, 0, 1, 0, 0], [R3(DK0 + 1.65), *ST, 0, 0, 1, 0, 0], [R3(DK0 + 1.7), *ST, 0, 0, 0, 0, 0],
            [R3(SI + 0.55), *ST, 0, 0, 0, 0, 0], [R3(SI + 0.62), *ST, 0, 0, 0, 9, 0], [R3(SI + 0.8), *ST, 0, 0, 0, 0, 0],
            [R3(SI + 1.2), *ST, 0, 0, 0, 0, 0], [R3(SI + 1.28), *ST, 0, 0, 0, 12, 0], [R3(SI + 1.5), *ST, -0.3, 0, 0, 2, 0]]}
CB = {"v": 2, "karanlik": 1, "bit": SK, "kol": [[0, "yan"], [R3(SI + 0.3), "yukari"]],
      "w": [[R3(DK0 + 0.65), *DEPO_IC, 0, 0, 1, 0, 0], [R3(DK0 + 1.8), *BP0, 0, 0, 1, 0, 0], [R3(DK0 + 1.85), *BP0, 0, 0, 0, 0, 0],
            [R3(SI + 0.1), *BP0, 0, 0, 0, 0, 0], [R3(SI + 0.2), *BP0, 0, 0, 0, 7, 0],
            [R3(SI + 0.4), R3((BP0[0] + BT[0]) / 2), R3((BP0[1] + BT[1]) / 2), 0, 0, 0, -4, 0.66],
            [R3(SI + 0.6), *BT, 0, 0, 0, 0, 0.4], [R3(SI + 0.66), *BT, 0, 0, 0, 7, 0.37], [R3(SI + 0.85), *BT, 0, 0, 0, 0, 0.4],
            [R3(SI + 1.22), *BT, 0, 0, 0, 0, 0.4], [R3(SI + 1.3), *BT, 0, 0, 0, 8, 0.36], [R3(SI + 1.5), *BT, 0.3, 0, 0, 0, 0.4]]}
# 4. cüce: depodan maskeyle (başının üstünde) çıkar, fırlatır, kalır izler [D]
D4P = (1.95, 1.6)
CD = {"v": 3, "karanlik": 1, "kol": [[0, "yukari"], [R3(SK + 1.05), "uzan"], [R3(SK + 1.6), "yan"]],
      "w": [[R3(SK + 0.15), *DEPO_IC, 0, 0, 1, 0, 0], [R3(SK + 0.85), *D4P, 0, 0, 1, 0, 0], [R3(SK + 0.9), *D4P, 0, 0, 0, 0, 0],
            [R3(SK + 1.0), *D4P, 0, 0, 0, -6, 0], [R3(SK + 1.1), *D4P, 0, 0, 0, 9, 0], [R3(SK + 1.4), *D4P, 0, 0, 0, 0, 0]]}
HX, HZ = ST[0] - 0.14, ST[1] - 0.08    # liderin kalkık sağ eli (KST'de)
UCAN = [{"tur": "maske", "bit": R3(SK + 1.5),
         "yol": [[R3(SK + 0.15), DEPO_IC[0], 0.86, DEPO_IC[1], 0], [R3(SK + 0.85), D4P[0], 0.86, D4P[1], 0], [R3(SK + 1.0), D4P[0], 0.78, D4P[1], -15],
                 [R3(SK + 1.1), D4P[0], 0.9, D4P[1] - 0.02, 0], [R3(SK + 1.3), R3((D4P[0] + HX) / 2), 1.55, R3((D4P[1] + HZ) / 2), 180],
                 [R3(SK + 1.5), R3(HX), 1.28, R3(HZ), 360]]},
        {"tur": "kulah",
         "yol": [[R3(SK + 2.15), ST[0], 1.36, ST[1] - 0.03, -24], [R3(SK + 2.4), ST[0] + 0.3, 1.8, ST[1] + 0.05, 160],
                 [R3(SK + 2.62), ST[0] + 0.5, 0.75, ST[1] + 0.12, 300], [R3(SK + 2.72), ST[0] + 0.55, 0.06, ST[1] + 0.15, 380],
                 [R3(SK + 2.8), ST[0] + 0.57, 0.12, ST[1] + 0.16, 420], [R3(SK + 2.9), ST[0] + 0.58, 0.06, ST[1] + 0.16, 450]]}]

# ---- MERT: maskenin ardından (eşleşen kesme) kulenin yerinde; kollarını açar: "Taa taaa!"
mt = H.karakter("mert724", dogal=0.4, duyguGecis=0.2)
BOY_MT = 1.78
mt["_boy"] = BOY_MT
mt["yerW"] = [[0, ST[0], ST[1], BOY_MT, 0]]
mt["gizle"] = [[0, R3(T["SM"] - 0.001)]]
ORTA = ((E[0] + M_S[0]) / 2, 1.5, (E[1] + M_S[1]) / 2)
A(mt, "bak", 0, *H.yan_bakis(KFM, ST, ORTA, BOY_MT)); A(mt, "duygu", 0, "mutlu")
A(mt, "elL", 0, *H.GEVSEK_L); A(mt, "elR", 0, *H.GEVSEK_R)
lmt = L["MT"]
H.jest(mt, "elL", lmt - 0.05, H.GEVSEK_L, (-330, -780), sure=0.3, hazirlik=0.06, asma=0.06)
H.jest(mt, "elR", lmt - 0.05, H.GEVSEK_R, (330, -780), sure=0.3, hazirlik=0.06, asma=0.06)
A(mt, "elPozL", lmt, "acik"); A(mt, "elPozR", lmt, "acik")
A(mt, "tilt", lmt, 0); A(mt, "tilt", ws("MT", 1), 5); A(mt, "egil", lmt, 0); A(mt, "egil", ws("MT", 1), -4)
A(mt, "duygu", ws("MT", 1), "gulen")
# SR: gülümseme sabit; baş fazla yana kayar (boyun gıcırtısı), iki eliyle kavrayıp tak diye düzeltir; kollar yine açık [D]
sr, ky, tk = T["SR"], T["KAY"], T["TAKB"]
KR_ = it_(KMG, 250)
A(mt, "bak", sr, *H.yan_bakis(KR_, ST, ORTA, BOY_MT)); A(mt, "duygu", sr, "mutlu"); A(mt, "tilt", sr, 5); A(mt, "egil", sr, 0)
A(mt, "tilt", ky, 5); A(mt, "tilt", ky + 0.4, 55)
H.jest(mt, "elL", tk - 0.3, (-330, -780), (-115, -800), sure=0.22, hazirlik=0.0, asma=0.0)
H.jest(mt, "elR", tk - 0.28, (330, -780), (115, -800), sure=0.22, hazirlik=0.0, asma=0.0)
A(mt, "tilt", tk - 0.04, 55); A(mt, "tilt", tk, -3); A(mt, "tilt", tk + 0.12, 0)
H.jest(mt, "elL", tk + 0.2, (-115, -800), (-330, -780), sure=0.3, hazirlik=0.0, asma=0.04)
H.jest(mt, "elR", tk + 0.22, (115, -800), (40, -640), sure=0.3, hazirlik=0.0, asma=0.0)     # sağ el göğse: "bende"
A(mt, "elPozR", tk + 0.3, "isaret")
A(mt, "duygu", L["MT2"], "gulen"); A(mt, "egil", ws("MT2", 2), -3)
H.jest(mt, "elR", ve("MT2") + 0.1, (40, -640), (330, -780), sure=0.3, hazirlik=0.0, asma=0.0)
A(mt, "elPozR", ve("MT2") + 0.15, "acik")
# SU: el sallar (sağ el)
A(mt, "bak", T["SU"], *H.yan_bakis(KSON, ST, ORTA, BOY_MT))
for k_ in range(3):
    A(mt, "elR", T["SU"] + 0.3 + 0.22 * k_, 300, -820); A(mt, "elR", T["SU"] + 0.41 + 0.22 * k_, 350, -760)
mt["konus"] = [konus("MT"), konus("MT2")]
mt["isik"] = e["isik"]
H.bitir(mt)

# ================================================================== DÜNYA (kapılar, ürünler, kasa, sarsıntı)
KAPI = [[0, 0.15], [0.05, 0.6], [0.6, 1], [2.2, 1], [3.0, 0]]                   # giriş kapısı (Meriç)
DEPO = [[0, 0], [P - 0.01, 0], [P + 0.09, -1.02], [P + 0.24, -0.82], [P + 0.42, -0.96], [P + 0.65, -0.9],
        [T["DON1"], -0.9], [T["KAPAN"] - 0.11, -0.86], [T["KAPAN"], 0.0], [T["KAPAN"] + 0.05, 0.03], [T["KAPAN"] + 0.12, -0.012], [T["KAPAN"] + 0.2, 0],
        [T["ARAL"], 0], [T["ARAL"] + 0.7, -0.2], [DK0, -0.2], [DK0 + 0.7, -0.72], [DK0 + 0.9, -0.78], [SON, -0.78]]   # sabah: aralanır (lider dinler), sonra gıcırdayarak açılır
LEVHA = [[0, 0], [P, 0]] + [[R3(P + 0.02 + i * 0.04), R3(9 * math.exp(-2.6 * i * 0.04) * math.sin(11 * i * 0.04))] for i in range(30)]
LEVHA += [[T["KAPAN"], 0]] + [[R3(T["KAPAN"] + 0.02 + i * 0.04), R3(9 * math.exp(-2.4 * i * 0.04) * math.sin(11 * i * 0.04))] for i in range(25)]
LEVHA.sort(key=lambda k: k[0])
TOZ_K = [[0, 0], [P, 0], [P + 0.9, 1], [P + 0.91, 0], [T["KAPAN"], 0], [T["KAPAN"] + 0.9, 1], [T["KAPAN"] + 0.91, 0]]
SARS = [[0, 0], [T["TAK"] - 0.01, 0], [T["TAK"] + 0.02, 0.12], [T["TAK"] + 0.12, 0], [P - 0.01, 0], [P + 0.02, 1.25], [P + 0.35, 0.25], [P + 0.7, 0],
        [T["KAPAN"] - 0.01, 0], [T["KAPAN"] + 0.02, 1.0], [T["KAPAN"] + 0.3, 0.2], [T["KAPAN"] + 0.55, 0]]
URUNW = [{"tur": "cips", "X": R3(M_S[0] - 0.28), "Z": 0.16, "v": 3, "t0": R3(T["TAK"])},
         {"tur": "kola", "X": R3(M_S[0] - 0.02), "Z": 0.2, "v": 1, "t0": R3(T["TAK"] + 0.02)},
         {"tur": "cikolata", "X": R3(M_S[0] + 0.12), "Z": 0.14, "v": 2, "t0": R3(T["KOY"])}]
BIPW = [[R3(tb - 0.02), R3(tb + 0.2), R3(M_S[0] - 0.15), 1.08, 0.05, 0.26] for tb in T["BIP"]] + [[R3(T["BIP3"] - 0.02), R3(T["BIP3"] + 0.2), R3(M_S[0] + 0.12), 1.0, 0.1, 0.16]]
EKRAN = [[0, ""], [T["BIP"][0], "₺ 85,00"], [T["BIP"][1], "₺ 160,00"], [T["BIP3"], "₺ 200,00"]]
RAFLAR = [dict(RAF_G1, urun=RAF_URUN), dict(RAF_G2, urun=[["su", "kola"], ["biskuvi"], ["cips", "cips", "enerji"], ["cikolata", "sakiz"]])]
KP_ = T["KAPAN"]
FLOR = [[0, 1.0], [KP_, 1.0], [KP_ + 0.04, 0.5], [KP_ + 0.1, 1.0], [KP_ + 0.17, 0.72], [KP_ + 0.26, 1.0]]   # [D] çarpışta floresan titrer
HUZME = [[0, 0], [P - 0.01, 0], [P + 0.12, 1], [T["KAPAN"], 1], [T["KAPAN"] + 0.3, 0]]
KAPI_ALT = [[0, 0.75, -1, 0.2, -1, 0, 1], [P - 0.42, 0.75, -1, 0.2, -1, 0, 1], [P - 0.3, 0.22, -1, 0.2, -1, 0, 1], [P, 0.22, -1, 0.2, -1, 0, 1]]  # [D] biri lambanın önüne geçer
GOLGE = []
for r in LW:
    t_, X_, Z_ = r[0], r[1], r[2]
    if t_ > T["DON1"] + 0.2:
        continue
    op = max(0.25, min(1.0, (Z_ - 1.4) / 0.5))                # floresan altına çıktıkça zayıflar
    GOLGE.append([t_, X_, Z_, 0.98, 0.42, R3(op)])
GOLGE.append([R3(T["DON1"] + 0.25), DEPO_IC[0], DEPO_IC[1], 0.98, 0.42, 1.0])
GOLGE.append([R3(T["KAPAN"] + 0.3), DEPO_IC[0], DEPO_IC[1], 0.98, 0.42, 0.0])
KARART = [[0, 0], [T["SIYAH"] - 0.01, 0], [T["SIYAH"], 1], [S0, 1], [S0 + 0.7, 0], [T["SIYAH2"] - 0.01, 0], [T["SIYAH2"], 1], [SON, 1]]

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
    Es(T["TOK"], "efekt/b10_tekme", 0.22, perde=0.5, sure=0.3),                         # [D] depodan tek tok adım
    Es(T["C10B"], "efekt/b13_floresan_tik", 0.06),                                       # sessizlikte floresan
    Es(P - 0.02, "efekt/b10_tekme", 0.75),
    Es(P + 0.22, "efekt/darbe", 0.35),                                                   # kanat duvara çarpar (ikinci açı)
    Es(P + 0.3, "efekt/cinlama", 0.05, sure=1.4, zarf=[[0, 0], [0.15, 1], [1.4, 0]]),   # [D] kulak çınlaması (çok kısık)
    Es(P, "efekt/b8y4_kapi_pat", 0.8),
    Es(P, "muzik/b10p2_sting_ani", 0.5),
    Es(P + 0.02, "muzik/b10p2_sub_kabaran", 0.45),
    Es(P + 0.4, "muzik/market_tedirgin", 0.1, sure=T["KAPAN"] - P, zarf=[[0, 0], [1.2, 1], [T["SAKIN"] - P - 0.4, 1], [T["SAKIN"] - P, 0.45], [T["KAPAN"] - P - 0.05, 0.45], [T["KAPAN"] - P, 0]]),
    Es(T["C12"] + 0.5, "efekt/b16_yutkun_pes", 0.3, sure=0.9),
    Es(T["SILAH"] - 0.05, "efekt/b13_kemer", 0.4, sure=0.6),                          # deri kılıf
    Es(T["SILAH"] + 0.38, "efekt/b10p2_mandal_tik", 0.35),                              # metal: yarıya çekiş
    Es(T["SAKIN"] + 0.05, "efekt/b10p2_ense_nefes_ver", 0.35),                         # alarm geçti: uzun nefes
    Es(T["BEL0"] + 0.1, "efekt/b13_kemer", 0.3, sure=0.5),
    Es(T["BEL0"] + 0.4, "efekt/b10p2_mandal_tik", 0.3),                               # kılıfa oturur
    Es(T["KAPAN"] - 0.02, "efekt/b13_kapi_carp", 0.85),
    Es(T["KAPAN"], "efekt/b8y4_kapi_pat", 0.45),
    Es(T["KAPAN"] + 0.01, "muzik/b10p2_sub_kabaran", 0.3, sure=1.2),
    Es(T["KAPAN"] + 0.03, "efekt/b13_floresan_tik", 0.25),
    Es(T["GUL"] + 0.35, "muzik/b8_komik_buton", 0.35),
    # SABAH
    Es(S0, "ortam/kus_sesleri", 0.04, sure=SON - S0, zarf=[[0, 0], [0.7, 1], [SON - S0 - 0.5, 1], [SON - S0, 0]]),
    Es(S0 + 0.5, "muzik/hafif_komik", 0.09, sure=T["SH"] - S0 - 0.5, zarf=[[0, 0], [0.8, 1], [T["SH"] - S0 - 0.9, 1], [T["SH"] - S0 - 0.5, 0]]),
    Es(T["ESNE"] + 0.1, "efekt/b7_esneme", 0.4),
    Es(T["ARAL"], "efekt/kapi_gicirti", 0.07, sure=0.7),                                # [D] çok kısık: aralanış
    Es(DK0, "efekt/kapi_gicirti", 0.3),
    Es(T["SH"] + 0.3, "muzik/b7_sofra_komik", 0.1, sure=T["SM"] - T["SH"] - 0.3, zarf=[[0, 0], [0.5, 1], [T["SM"] - T["SH"] - 0.6, 1], [T["SM"] - T["SH"] - 0.3, 0]]),
    Es(SI + 0.22, "efekt/b16_hop_tik", 0.35), Es(SI + 0.6, "efekt/b16_hop_tik", 0.3), Es(SI + 0.62, "efekt/darbe", 0.08),
    Es(SI + 0.75, "efekt/b16_hop_tik", 0.35), Es(SI + 1.25, "efekt/b16_hop_tik", 0.3), Es(SI + 1.27, "efekt/darbe", 0.08),
    Es(T["SJ"] + 0.15, "efekt/el_kumas_firlat", 0.3), Es(T["SJ"] + 0.6, "efekt/kumas_burus", 0.25),
    Es(SK + 1.08, "efekt/el_whoosh_kay", 0.18, sure=0.4), Es(SK + 1.5, "efekt/kumas_dus", 0.2, sure=0.4),
    Es(SK + 2.12, "efekt/el_whoosh_kay", 0.16, sure=0.35), Es(SK + 2.72, "efekt/b16_hop_tik", 0.25), Es(SK + 2.88, "efekt/b16_hop_tik", 0.12),
    Es(SL + 0.45, "efekt/b12s_lastik", 0.45, sure=0.6),
    # B10 geri dönüşü (kafasının içinde, uzak ve boğuk) [D]
    Es(T["SN"] + 0.3, "efekt/b10_kopma_bogk", 0.22), Es(T["SN"] + 0.75, "efekt/b10p2_ceset_gum", 0.2),
    Es(T["SN"] + 0.35, "efekt/cinlama", 0.05, sure=1.4, zarf=[[0, 0], [0.2, 1], [1.4, 0]]),
    Es(T["KAY"] + 0.05, "efekt/b10e_boyun", 0.35, sure=0.5), Es(T["TAKB"], "efekt/b10p2_mandal_tik", 0.4),
    Es(T["SU"] + 0.6, "muzik/b8_komik_buton", 0.35),
]
# liderin tok adımları (kapıdan çıkış, dolanma, dönüş) [D]
ADIM_T = [T["CIK0"] + 0.12 + 0.4 * i for i in range(4)] + [T["DON0"] + 0.45 + 0.38 * i for i in range(3)]
for i, t_ in enumerate(ADIM_T):
    SFX.append(Es(t_, "efekt/b10_tekme", 0.12 + 0.03 * (i % 2), perde=0.55, sure=0.25))
for tb in T["BIP"] + [T["BIP3"]]:
    SFX.append(Es(tb, "efekt/barkod_bip", 0.36))
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 1.0], [T["SUS"], 1.0], [T["SUS"] + 0.05, 0.45], [P, 0.45], [P + 1, 1.0], [T["KAPAN"], 1.0], [T["KAPAN"] + 0.05, 0.5], [T["C17"], 0.5], [T["C17"] + 0.6, 1.0], [T["SIYAH"], 1.0], [T["SIYAH"] + 0.1, 0], [S0, 0], [S0 + 0.6, 0.6], [T["SIYAH2"], 0.6], [T["SIYAH2"] + 0.1, 0], [SON, 0]]

ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"ece": e, "deniz": dict(d, id="hijab724"), "meric": dict(m, id="kot724b"), "mert": dict(mt, id="mert724")}}, "raflar": RAFLAR,
         "cuceler": [LIDER, CA, CB, CD, LIDER2], "ucan": UCAN, "gun": [[0, 0], [R3(S0 - 0.01), 0], [S0, 1]], "flor": FLOR, "saat": [[0, "03:06"], [S0, "07:30"]], "tvMod": [[0, 0]], "titre": {"yan": 0.25},
         "kapi": KAPI, "depo": DEPO, "levha": LEVHA, "toz": TOZ_K, "sars": SARS, "urunW": URUNW, "barkodIsik": BIPW, "kasaEkran": EKRAN,
         "karart": KARART, "huzme": HUZME, "kapiGolge": GOLGE, "huzmeK": [1.47, 1.45, 2.95], "kapiAlt": KAPI_ALT,}
WHO = {"ece": ECE_ID, "meric": "kot724b", "lider": "lider_cuce724", "mert": "mert724"}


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
