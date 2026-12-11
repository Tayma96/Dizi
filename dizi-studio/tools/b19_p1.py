"""7/24 Bölüm 18 PARÇA 1 (bölüm id 724-19): SELFIE, RAKUN, CAM KAPI. Görüntü: goruntu-yonetmeni. Kullanıcı metni: docs/diziler/724/b18-senaryo.md.
Ses planı: docs/diziler/724/b18-p1-ses-plani.md. Çekim listesi + [D] listesi + replik zaman tablosu: docs/diziler/724/b18-p1-goruntu.md.

2D, market "yan" dünyası (Inserts18 b8_market) + "onKam" (ön kamera POV, engine/onKamera2d.tsx). Kat planı (m):
  Ece tezgâhın arkasında E (-0.3, 0.85); Eray müşteri tarafında S (-0.05, -0.38), boy 1,78; giriş (sürgülü cam) doğu duvarı X 5,4, Z -1,9.
  Gondol G1 X 1,6..3,6 Z -1,0 (kuzey yüzü tezgâha bakar: rakun buradan çalar), G2 X 1,6..3,6 Z -3,0; koridor Z ≈ -1,9 kapıya.
180°: Ece-Eray diyaloğunda kameralar hep BATI yanında (Ece ekranın solunda, Eray sağında, kapı sağda). Kaçışta hareket ekranın sağına (kapıya);
  kapı çarpması dışarıdan (kapı POV'u, doğudan batıya).
SES-ESNEK: replikler public/voice/724-19-p1/<id>.mp3 olarak gelince süreleri ffprobe ile okunur, zaman çizelgesi kendiliğinden kayar;
  dosya yoksa TAHMİNİ süre kullanılır (altyazı ve ağız yine çalışır, ses çalmaz). Başlangıçlar tek yerde: ZAMAN ÇİZELGESİ.
  Kelime zamanları varsa public/voice/724-19-p1/<id>.json ({"words": [{w, start, end}]}), yoksa heceye göre eşit dağıtılır.
Rakun + Eray kaçış sesleri: kullanıcının kaydı (public/ses/b18/*.wav -> mp3), tek parça, kayıttaki zamanlamayla.
Kullanım: python3 tools/b19_p1.py [--zaman | --kadraj]  -> public/episodes/724-19.json + public/voice/724-19/manifest.json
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
EP = "724-19"
SD = f"{K}/public/voice/724-19-p1"       # yapay replik sesleri (gelince)
SES18 = f"{K}/public/ses/b18"

# ================================================================== REPLİKLER (metin kullanıcının yazdığı gibi; tahmini süre ses planından)
REPLIK = {
    "E01": ("oha, oha çok güzelim lan, baya iyiyim", "ece", 3.2),
    "E02": ("ıhım", "ece", 0.6),
    "E03": ("hoş geldinizz", "ece", 1.2),
    "R01": ("Teşekkürler hoş buldum", "eray", 1.5),
    "E04": ("ay ne tatlı o evcil mi?", "ece", 1.8),
    "R02": ("yok otostop çekti kıramadım aldım", "eray", 2.4),
    "E05": ("nasıl yani?", "ece", 0.9),
    "R03": ("ablacım dalga mı geçiyon evcil tabi", "eray", 2.4),
    "E06": ("1200 tl", "ece", 1.3),
    "E07": ("lan şaka gözlüğü gel buraya ne aldın sen", "ece", 2.6),
    "E08": ("parasını ödeyin", "ece", 1.3),
}
SOYLE = {"E06": "bin iki yüz te le"}    # ağız için söylenen hâli (altyazı kullanıcının yazdığı gibi kalır)
# kayıt (kaçış): [(başlangıç, bitiş, kim, metin)] kayıt içi zaman (sn); altyazı vuruşları bunlardan
KAYIT = [(0.0, 0.95, "rakun", "ÖDEMEYECEĞİZ!"), (0.80, 1.12, "eray", "sus"), (2.15, 3.35, "rakun", "ödeyemeyikk"),
         (3.62, 4.56, "rakun", "paramuz bitti"), (4.56, 6.15, "rakun", "ödeyemeyuk"), (6.35, 7.98, "rakun", "icra gönderin yarın"),
         (7.98, 9.05, "rakun", "ödeyemeyuk"), (9.15, 10.83, "eray", "olm sussana")]   # kullanıcı: eski rakun kaydı birebir; sussana sona (çakışmaz)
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


# kelime/öbek zamanları (sn, ses dosyası içinde): ana oturumun verdiği aralıklar + Whisper (public/voice/724-19-p1/<id>.json) okunarak düzeltildi.
# Öbek içinde kelimeler heceye göre dağıtılır; ağız bunlardan üretilir.
OBEK = {
    "E01": [(0.16, 0.96, "Oha"), (1.12, 1.44, "oha"), (1.48, 2.80, "çok güzelim lan"), (3.04, 4.02, "baya iyiyim")],
    "E02": [(0.80, 1.60, "Ihım")],
    "E03": [(0.16, 0.92, "Hoş geldinizz")],
    "R01": [(0.14, 0.78, "Teşekkürler"), (1.06, 1.56, "hoş buldum")],
    "E04": [(0.12, 0.56, "Ay ne"), (0.58, 1.2, "tatlı"), (1.5, 2.36, "o evcil mi")],
    "R02": [(0.06, 0.26, "Yok"), (0.6, 1.54, "otostop çekti"), (1.78, 2.6, "kıramadım aldım")],
    "E05": [(0.08, 1.0, "Nasıl yani")],
    "R03": [(0.16, 1.68, "Ablacım dalga mı geçiyon"), (1.96, 2.72, "evcil tabi")],
    "E06": [(0.16, 1.5, "bin iki yüz te le")],
    "E07": [(0.06, 0.3, "Lan"), (0.36, 1.2, "şaka gözlüğü"), (1.36, 1.96, "gel buraya"), (2.08, 3.04, "ne aldın sen")],
    "E08": [(0.12, 1.02, "Parasını ödeyin")],
}
SES_VOL = {"E07": 0.8, "E08": 0.8}       # bağırışlar (-14 dB) fısıltı E01 (+5,5 dB normalize) ve monoton E06 (+7 dB) ile dengelenir
ALTY = {}
_rj = f"{SD}/replikler.json"
if os.path.exists(_rj):
    ALTY = {k: v["altyazi"] for k, v in json.load(open(_rj)).items()}


def obek_kelime(obekler):
    out = []
    for a, b, metin in obekler:
        ks = metin.split()
        ag = [max(1, sum(c in SESLI for c in k.lower())) for k in ks]
        t = a
        for k, g in zip(ks, ag):
            d = (b - a) * g / sum(ag)
            out.append({"w": k, "start": round(t, 3), "end": round(t + d * 0.94, 3)})
            t += d
    return out


TAKE, D = {}, {}
for r, (metin, kim, tahmin) in REPLIK.items():
    mp3 = f"{SD}/{r}.mp3"
    var = os.path.exists(mp3)
    d = sure_oku(mp3) if var else None
    d = d or tahmin
    if var and r in OBEK:
        words = obek_kelime(OBEK[r])
    else:
        words = esit_kelime(SOYLE.get(r, metin), d)
    mouth = agiz_kue(words)              # ağız SÖYLENENDEN ("bin iki yüz te le")
    alt = ALTY.get(r, metin)
    tok = alt.split()
    if len(tok) == len(words):           # karaoke altyazı kelimeleri = altyazı metni (noktalama korunur), zamanlar söyleyişten
        words = [dict(w, w=k) for w, k in zip(words, tok)]
    else:                                # söylenen ≠ yazılan (1200 TL): altyazı kelimeleri söyleyiş süresine yayılır
        a0, b0 = words[0]["start"], words[-1]["end"]
        words = [{"w": k, "start": round(a0 + (b0 - a0) * i / len(tok), 3), "end": round(a0 + (b0 - a0) * (i + 0.94) / len(tok), 3)} for i, k in enumerate(tok)]
    TAKE[r] = {"file": f"voice/724-19-p1/{r}.mp3", "duration": round(d, 3), "words": words, "mouth": mouth, "text": alt, "var": var}
    D[r] = round(d, 3)
L = {}


def at(r, t):
    L[r] = fr(t)
    return L[r]


def ws(r, i):
    return R3(L[r] + VF + TAKE[r]["words"][min(i, len(TAKE[r]["words"]) - 1)]["start"])


def ve(r):
    return R3(L[r] + VF + D[r])


def konus(r):
    return {"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]}


# ================================================================== KAYIT: mp3'e çevir, rakun ağzı zarftan
def mp3_yap(ad):
    src, dst = f"{SES18}/{ad}.wav", f"{SES18}/{ad}.mp3"
    if os.path.exists(src) and not os.path.exists(dst):   # var olan mp3'e dokunma (Eray sözleri ana oturumca yeni sese çevrildi)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ar", "44100", "-b:a", "192k", dst], check=True)


for _ad in ("rakun_tam", "eray_E1_sus", "eray_E2_olm_sussana"):
    mp3_yap(_ad)


def zarf(ad, adim=0.04):
    a, sr = sf.read(f"{SES18}/{ad}.wav")
    a = a if a.ndim == 1 else a.mean(1)
    h = int(sr * adim)
    env = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)])
    env = env / max(1e-6, np.percentile(env, 97))
    return [(round(i * adim, 3), float(min(1.0, v))) for i, v in enumerate(env)]


RZARF = zarf("rakun_tam")        # kullanıcının kaydı birebir (kullanıcı: eski rakun sesleri dursun)
KAYIT_SURE = 9.1

# ================================================================== ZAMAN ÇİZELGESİ (her olay bir öncekine bağlı; başlangıçlar YALNIZ burada)
T = {}
# S1 selfie (ön kamera POV)
at("E01", 0.45)
T["YAK"] = R3(ve("E01") + 0.08)          # telefonu yüzüne yaklaştırır, dudak büzer
T["ZIL"] = R3(T["YAK"] + 0.95)           # kapı zili: dudaklar ekrana değmek üzere
T["C2"] = R3(T["ZIL"] + 0.32)            # J-kesme: zili ekranda donmuş yüzle duyarız
# S2 Ece yakın: donar, göz kapıya, telefonu indirir, "ıhım"
T["GOZ2"] = R3(T["C2"] + 0.12)
T["INDIR"] = R3(T["C2"] + 0.5)
at("E02", T["INDIR"] + 0.42)
T["C3"] = R3(ve("E02") + 0.32)
# S3 kapı: Ece'nin sırtı ön planda, Eray omzunda rakunla girer
at("E03", T["C3"] + 0.4)
T["C4"] = R3(ve("E03") + 0.12)
# S4 Ece'nin omzu üstünden Eray tezgâha gelir; "Teşekkürler..."; rakun el sallar
at("R01", T["C4"] + 0.18)
T["SALLA"] = R3(ve("R01") + 0.05)
T["C5"] = R3(T["SALLA"] + 1.15)
# S5 Ece yakın: "ay ne tatlı..."
at("E04", T["C5"] + 0.2)
T["C6"] = R3(ve("E04") + 0.12)
# S6 iki kişi (batıdan): "yok otostop çekti..."
at("R02", T["C6"] + 0.25)
T["C7"] = R3(ve("R02") + 0.1)
# S7 Ece yakın: boş bakış (sessizlik) -> "nasıl yani?"
at("E05", T["C7"] + 0.75)
T["C8"] = R3(ve("E05") + 0.1)
# S8 Eray yakın: "ablacım dalga mı..." + rakun facepalm, kafa sallar
at("R03", T["C8"] + 0.15)
T["FACE"] = R3(L["R03"] + 0.3)
T["C9"] = R3(ve("R03") + 0.55)
# S9 geniş: rakun omuzdan iner; Eray rafa gider, birkaç ürün alır, tezgâha koyar
T["INIS"] = R3(T["C9"] + 0.25)
T["C10"] = R3(T["C9"] + 3.75)
# S10 Ece'nin omzu üstünden: okutma (bip), arkada rakun çalar
T["KOY"] = R3(T["C10"] - 0.25)
T["BIP"] = [R3(T["C10"] + x) for x in (0.55, 1.05, 1.4, 1.85)]   # ikinci okutma tutmaz (bip yok), yeniden
T["C10b"] = R3(T["C10"] + 0.75)
T["C11"] = R3(T["C10"] + 3.75)          # hırsızlık okunur olsun: kollar, 6 ürün, yığın büyür
# S11 kasa ekranı: "1200 tl"
at("E06", T["C11"] + 0.12)
T["C12"] = R3(ve("E06") + 0.05)
# S12 Ece yakın: göz rakuna kayar (önce göz, sonra baş)
T["FARK"] = R3(T["C12"] + 0.3)
T["C13"] = R3(T["C12"] + 1.3)
# S13 rakun yakın: yakalanır, donar, kameraya bakar
T["C14"] = R3(T["C13"] + 1.2)
# S14 Ece yakın: "lan şaka gözlüğü..."
at("E07", T["C14"] + 0.1)
T["C15"] = R3(ve("E07") + 0.12)
# S15 geniş: Eray rakunu omzuna alır; "parasını ödeyin"
T["ALIR"] = R3(T["C15"] + 1.05)          # rakun raftan omza sıçrar (kalkış)
at("E08", T["C15"] + 0.55)
T["ESC"] = R3(max(ve("E08"), T["ALIR"] + 0.45) + 0.15)
E0 = T["ESC"]                            # kayıt (rakun_tam) başlangıcı
T["X2"] = R3(E0 + 1.3)                   # Ece tepki (ödeyemeyikk)
T["X3"] = R3(E0 + 3.45)                  # koridor, Ece tarafından: Eray geri geri kapıya, rakun bağırır; arkada cam
T["X4"] = R3(E0 + 6.25)                  # Ece: "icra"yı duyar
T["X5"] = R3(E0 + 7.95)                  # koridor: son "ödeyemeyuk", kapıya iyice yaklaşır
T["X6"] = R3(E0 + 9.08)                  # dışarıdan: döner, "olm sussana" (başı rakunda), koşar
T["KOS"] = R3(E0 + 10.1)
T["BONK"] = R3(E0 + 10.86)          # temiz v4 "Olm, sussana!" (1,68 sn) biter bitmez
T["X7"] = R3(T["BONK"] + 1.35)           # içeriden geniş: baygın, rakun göğsünde
T["GEC"] = R3(T["X7"] + 1.6)             # kapı GEÇ açılır (sensör yerdekini görür)
SON = R3(T["GEC"] + 1.9)
for a, b in zip(sorted(L, key=L.get)[:-1], sorted(L, key=L.get)[1:]):
    assert ve(a) <= L[b] + 0.05, ("replik çakışması", a, b, ve(a), L[b])

# ================================================================== KAT PLANI
E = (-0.3, 0.85)
S = (-0.05, -0.38)
BOY_E, BOY_R = 1.62, 1.78
DOOR_Z = -1.9
CAM_X = 5.4
RAF_G1 = {"X0": 1.6, "X1": 3.6, "Z": -1.0, "D": 0.5, "H": 1.5}
RAF_G2 = {"X0": 1.6, "X1": 3.6, "Z": -3.0, "D": 0.5, "H": 1.5}
RAF_SEV = [0.12, 0.5, 0.88, 1.26]
RAF_URUN = [["kola", "su", "kola"], ["cips"], ["biskuvi", "cikolata", "biskuvi"], ["cips", "enerji"]]
RU = 462 / 507                                   # Eray rig birimi / Ece rig birimi (boy oranı)
U_R = 765 / (BOY_R * 0.93)                       # Eray: rig birimi / m


def raf_x(r, sv, i, adim=0.17):
    return r["X0"] + 0.03 + adim * (i + 0.5)


# ================================================================== KAMERA ÇÖZÜCÜ (yan dünyası; yan_proj ile aynı izdüşüm)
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


# ---- kat noktaları (Eray)
KAPI_DIS = (6.25, -1.92)
KAPI_IC = (4.3, -1.86)
DONUS = (1.35, -1.52)
RAF_ON = (1.32, -0.62)                    # G1'in batı ucunun önü (ürün alır, rakunu alır)
KACIS = [(1.35, -1.55), (3.3, -1.62), (4.32, -1.62), (5.24, -1.6)]   # koridor -> cam (X3 sonu, X5 durak, X6 cam)

# ---- kameralar
RAF_RK = (2.92, 0.5, -0.72)               # rakunun çaldığı yer (G1 kuzey yüzünün önü, 2. tahta)
# S2/S5/S7/S12/S14: Ece tekli (güneybatıdan, 3/4; Eray kadraj dışı sağda)
KE = kadrajla((-1.05, 1.48, -0.75), [(bas_e(), 430, 700), ((E[0], 0.95, E[1]), 430, None)], f=1700)
KE2 = kadrajla((-1.0, 1.45, -0.6), [(bas_e(), 440, 690)], f=2300)          # daha yakın (E07 bağırış, E05)
# S8: Eray tekli (kuzeybatıdan, tezgâhın arkasından; Ece gizli)
KR = kadrajla((-1.1, 1.62, 0.95), [(bas_r(S), 620, 700)], f=1650)
# S6: iki kişi batıdan (Ece solda, Eray sağda, arkada kapı)
K6 = kadrajla((-1.45, 1.75, -2.35), [(bas_e(), 330, 720), (bas_r(S), 650, 700)])
# S3: kapı; Ece'nin sırtı sol önde (kuzeybatıdan), kapı sağ arkada
K3 = kadrajla((-0.35, 1.45, -1.75), [(bas_r((3.2, -1.7)), 560, 720)], f=1150)        # koridorun batı ucundan kapıya: Eray girer, bize doğru yürür
# S4: Ece'nin sol omzu üstünden Eray (gelirken takip, tezgâhta durur)
K4b = kadrajla((-0.95, 1.56, 1.25), [(bas_e(), -60, 700), (bas_r(S), 640, 690)])
K4a = kadrajla((-0.95, 1.56, 1.25), [(bas_e(), -60, 700), (bas_r((1.2, -1.4)), 640, 760)])
# S9/S15: geniş (güneybatıdan, yüksek): tezgâh, Ece, Eray, G1
K9 = kadrajla((-0.95, 1.4, -2.15), [(bas_r(S), 360, 720), ((2.5, 0.55, -0.72), 900, 1100)])
# S10: Ece'nin omzu üstünden Eray + arkada G1 kuzey yüzü (rakun)
K10 = kadrajla((-1.15, 1.6, 0.95), [(bas_r(S), 700, 680), ((RAF_RK[0], 0.75, RAF_RK[2]), 210, None)])
# S11: kasa müşteri ekranı (önden, yakın)
K11 = kadrajla((-1.2, 1.25, -0.3), [((-1.225, 1.15, 0.33), 540, 900)], f=1500)
# S13: rakun yakın (kuzeyden, tezgâh hizasından; Ece'nin bakışı)
K10z = kadrajla((-1.15, 1.6, 0.95), [((RAF_RK[0], RAF_RK[1] + 0.2, RAF_RK[2]), 560, 800)], f=3000)   # S10b sonu: belgesel zumu, rakun çalarken
K13 = kadrajla((1.9, 1.05, 0.25), [((RAF_RK[0], RAF_RK[1] + 0.2, RAF_RK[2]), 540, 820)], f=2200)
# Kaçış
KX1 = kadrajla((-1.0, 1.6, 0.9), [(bas_r(RAF_ON), 600, 720)], f=1500)        # Eray + rakun (tezgâhın arkasından)
KX3 = kadrajla((-0.35, 1.45, -1.75), [(bas_r((2.4, -1.6)), 560, 720)], f=1150)   # Ece tarafından koridor: kapı arkada görünür
KX6 = kadrajla((6.75, 1.6, -1.95), [(bas_r((4.4, -1.85)), 540, 640)], f=1350)
KX6b = kadrajla((6.75, 1.6, -1.95), [(bas_r((5.24, -1.9)), 540, 620)], f=1350)
KX7 = kadrajla((4.25, 1.1, -3.0), [((4.1, 0.2, -1.6), 470, 1150), ((CAM_X, 1.62, -1.6), 920, 720)])

YK, SHOTS, KURGU = [], [], []


def cek(t0, t1, a, b, ad, view="yan"):
    SHOTS.append((R3(t0), ad))
    KURGU.append([R3(t0), view])
    if view == "yan":
        YK.append([R3(t0), *a])
        YK.append([R3(t1 - 0.005), *b])


T["C1"] = 0.0
cek(0, T["C2"], None, None, "S1 ön kamera POV: selfie, öpücük, zil", view="onKam")
cek(T["C2"], T["C3"], KE, it_(KE, 120), "S2 Ece yakın: donar, ıhım")
cek(T["C3"], T["C4"], K3, it_(K3, -120), "S3 koridor: Eray kapıdan bize yürür, hoş geldinizz (Ece kadraj dışı)")
cek(T["C4"], T["C5"], K4a, K4b, "S4 Ece omzu üstü: Eray gelir, R01, rakun el sallar")
cek(T["C5"], T["C6"], KE, it_(KE, 140), "S5 Ece yakın: ay ne tatlı")
cek(T["C6"], T["C7"], K6, it_(K6, 50), "S6 iki kişi: otostop")
cek(T["C7"], T["C8"], KE2, it_(KE2, 160), "S7 Ece yakın: boş bakış, nasıl yani")
cek(T["C8"], T["C9"], KR, it_(KR, 90), "S8 Eray yakın: ablacım + facepalm")
cek(T["C9"], T["C10"], K9, it_(K9, 30), "S9 geniş: rakun iner, Eray ürün alır")
cek(T["C10"], T["C10b"], KE, it_(KE, 90), "S10a Ece okutur (bip, tutmayan okutma)")
cek(T["C10b"], T["C11"], K10, K10z, "S10b Eray bekler; kamera arkadaki rakuna kayar (kaydir+yaklas): çalıyor")
YK.insert(len(YK) - 1, [R3(T["C10b"] + 0.4), *K10])
cek(T["C11"], T["C12"], K11, it_(K11, 120), "S11 kasa ekranı: 1200 tl")
cek(T["C12"], T["C13"], KE, it_(KE, 110), "S12 Ece: gözü rakuna kayar")
cek(T["C13"], T["C14"], K13, it_(K13, 260), "S13 rakun yakın: yakalandı")
cek(T["C14"], T["C15"], KE2, it_(KE2, 140), "S14 Ece: lan şaka gözlüğü")
cek(T["C15"], E0, K9, it_(K9, 60), "S15 geniş: rakunu omza alır, parasını ödeyin")
cek(E0, T["X2"], KX1, it_(KX1, 60), "X1 Eray+rakun: ÖDEMEYECEĞİZ, sus")
cek(T["X2"], T["X3"], KE2, it_(KE2, 120), "X2 Ece tepki")
cek(T["X3"], T["X4"], KX3, it_(KX3, 45), "X3 koridor: Eray geri geri kapıya, rakun bağırır, arkada cam kapı")
cek(T["X4"], T["X5"], KE2, it_(KE2, 120), "X4 Ece: icra?!")
cek(T["X5"], T["X6"], it_(KX3, 45), it_(KX3, 75), "X5 koridor: son ödeyemeyuk")
cek(T["X6"], T["X7"], KX6, KX6b, "X6 dışarıdan: döner, olm sussana, koşar, BONK")
cek(T["X7"], SON, KX7, it_(KX7, 50), "X7 içeriden: baygın, kapı geç açılır")
YK.sort(key=lambda r: r[0])
SHOT_T = [s[0] for s in SHOTS] + [SON]


def kam_at(t):
    for i in range(len(YK) - 1):
        a, b = YK[i], YK[i + 1]
        if a[0] <= t < b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            u = u * u * (3 - 2 * u)
            return tuple(x + (y - x) * u for x, y in zip(a[1:], b[1:]))
    return tuple(YK[-1][1:])


def kam_s(t):
    """t anındaki çekimin (başındaki) kamerası"""
    for (t0, _), t1 in zip(SHOTS, SHOT_T[1:]):
        if t0 <= t < t1:
            return kam_at(t0 + 0.01)
    return kam_at(t)


def aralik_ic(t):
    for (t0, ad), t1 in zip(SHOTS, SHOT_T[1:]):
        if t0 <= t < t1:
            return ad
    return ""


# ================================================================== YARDIMCILAR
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
    """rig omzundaki rakunun (rig 298,356 = gövde merkezinden +98, ayaktan 644 birim) dünya noktası, verilen kamerada.
    Önden: rakun ekranın sağında (Eray'ın sol omzu); sırttan: solda."""
    x, y, z, hx, hy, hz = kam[:6]
    th = math.atan2(hx - x, hz - z)
    sagx, sagz = math.cos(th), -math.sin(th)
    off = (98 / U_R) * (-1 if sirt else 1)
    return (R3(P[0] + sagx * off), R3(hav + 644 / U_R - 0.05), R3(P[1] + sagz * off))


def omuz_arka(kam, P, boy=BOY_R):
    """sırttan çekimde rakunun ayak noktası (omuz üstü, biraz arkada; taşıyıcının önünde çizilsin diye dOn ile)"""
    return omuz_dunya(kam, P, boy, sirt=True)


RK_OM = omuz_dunya(K4b, S)
K4c = kadrajla(K4b[:3], [((RK_OM[0], RK_OM[1] + 0.12, RK_OM[2]), 600, 760), (bas_r(S), 330, None)])
YK[:] = [k for k in YK if not (T["C4"] < k[0] < T["C5"])]
YK += [[R3(T["SALLA"] - 0.1), *K4b], [R3(T["C5"] - 0.005), *K4c]]
RK_OM8 = omuz_dunya(KR, S)
KRc = kadrajla(KR[:3], [((RK_OM8[0], RK_OM8[1] + 0.12, RK_OM8[2]), 640, 800), (bas_r(S), 360, None)])
YK[:] = [k for k in YK if not (T["C8"] < k[0] < T["C9"])]
YK += [[R3(T["FACE"] - 0.05), *KR], [R3(T["C9"] - 0.005), *KRc]]
YK.sort(key=lambda r: r[0])

# ================================================================== ECE
LOOK_E = {"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}   # B15-B17 ile aynı (ece_crop_etek: açık dalgalı saç, sivilce yok)
ECE_ID = "ece_crop_etek"                  # görüntü kostümü; ses eşlemesi 724-19-p1-ses.json'da ece724 (önceki bölümler gibi)
e = H.karakter(ECE_ID, mk=H.MK_ECE, lookEk=LOOK_E, duyguGecis=0.25, dogal=0.4, kolSabit=True)
e["yerW"] = [[0, E[0], E[1], BOY_E, 0]]
A(e, "duygu", 0, "mutlu")
A(e, "nefes", 0, 1.0)
A(e, "tilt", 0, 0); A(e, "egil", 0, 0)
BAK_R = lambda kam: H.yan_bakis(kam, E, bas_r(S))
# S2: telefon yüzünün önünde (sağ el), donmuş; göz kapıya, baş gelir; telefonu indirir; yumruk ağza: "ıhım"; sonra tatlı gülümseme
TEL_YUZ = (150, -615)
e["tutR"] = [[0, "telefonArka"]]
A(e, "elR", 0, *TEL_YUZ); A(e, "elPozR", 0, "tut")
A(e, "duygu", T["C2"], "notr")
A(e, "opucuk", 0, 0.7); A(e, "opucuk", T["C2"] + 0.15, 0.7); A(e, "opucuk", T["C2"] + 0.35, 0)
A(e, "goz", 0, 0)
BAK_KAPI_E = H.yan_bakis(KE, E, (CAM_X, 1.5, DOOR_Z))
A(e, "bak", 0, -0.05, 0.1, -0.05)
H.don(e, T["GOZ2"], (-0.05, 0.1, -0.05), BAK_KAPI_E, sure=0.3)
H.jest(e, "elR", T["INDIR"], TEL_YUZ, (115, -470), sure=0.25, hazirlik=0.03, asma=0.05)
e["tutR"].append([R3(T["INDIR"] + 0.3), None])
A(e, "elPozR", T["INDIR"] + 0.3, "rahat")
A(e, "duygu", T["INDIR"] + 0.05, "mahcup")
YUM = (-35, -655)
H.jest(e, "elL", L["E02"] - 0.3, H.GEVSEK_L, YUM, sure=0.25, hazirlik=0.03, asma=0.04)
A(e, "elPozL", L["E02"] - 0.3, "yumruk")
A(e, "tilt", L["E02"] - 0.1, 0); A(e, "tilt", L["E02"] + 0.15, -1.5); A(e, "tilt", ve("E02") + 0.1, 0)
H.jest(e, "elL", ve("E02") + 0.05, YUM, H.GEVSEK_L, sure=0.3, hazirlik=0.0, asma=0.03)
A(e, "elPozL", ve("E02") + 0.3, "rahat")
A(e, "duygu", ve("E02") + 0.05, "mutlu")
# S3 (sırt): "hoş geldinizz" baş yana eğilir (tatlılık), elleri tezgâhta
e["sirt"] = [[0, 0], [T["C3"] - 0.01, 0], [T["C3"], 1], [T["C5"] - 0.01, 1], [T["C5"], 0]]
A(e, "tilt", L["E03"], 0); A(e, "tilt", L["E03"] + 0.3, 4); A(e, "tilt", ve("E03") + 0.6, 2)
# S5: "ay ne tatlı": eller göğse (avuç içleri birleşik), gözler kısılır, baş eğik
A(e, "duygu", L["E04"] - 0.1, "mutlu")
H.jest(e, "elR", L["E04"] + 0.03, (115, -470), (40, -560), sure=0.35, hazirlik=0.03, asma=0.02)
A(e, "elPozR", L["E04"] + 0.2, "bitisik")
A(e, "tilt", L["E04"] + 0.2, 3); A(e, "gozKis", L["E04"], 0.0, 0.0); A(e, "gozKis", L["E04"] + 0.3, 0.2, 0.2); A(e, "gozKis", ve("E04") + 0.2, 0.1, 0.1)
# S6: R02 boyunca gülümseme söner (mutlu -> notr), eller iner
A(e, "duygu", T["C6"], "mutlu")
A(e, "duygu", ws("R02", 2), "notr")
H.jest(e, "elR", T["C6"] + 0.25, (40, -560), (115, -470), sure=0.35, hazirlik=0.0, asma=0.03)
A(e, "elPozL", T["C6"] + 0.6, "rahat"); A(e, "elPozR", T["C6"] + 0.6, "rahat")
A(e, "tilt", T["C6"], 2); A(e, "tilt", ws("R02", 3), 0)
# S7: boş bakış: kıpırtısız, tek yavaş kırpma, sonra "nasıl yani?" (kaşlar çatılır)
A(e, "duygu", T["C7"], "notr")
kb = T["C7"] + 0.3
A(e, "goz", kb - 0.01, 0); A(e, "goz", kb + 0.12, 1); A(e, "goz", kb + 0.28, 1); A(e, "goz", kb + 0.42, 0)
A(e, "duygu", L["E05"] - 0.05, "supheli")
A(e, "tilt", L["E05"], 0); A(e, "tilt", L["E05"] + 0.3, -2.5); A(e, "egil", L["E05"], 0); A(e, "egil", L["E05"] + 0.3, 1)
# S8 (Ece görünmez; gizli) -> S9: tezgâha dirsek, Eray'ı izler
A(e, "duygu", T["C9"], "yorgun")
A(e, "tilt", T["C9"], 0); A(e, "egil", T["C9"], 0)
# S10: okuyucu sol elde (sırttan; okutma kolu), bip ışığı
e["tutL"] = [[0, None], [R3(T["C10"] - 0.4), "barkodOkuyucu"]]
for i, tb in enumerate(T["BIP"]):
    e["tutL"].append([R3(tb - 0.03), "barkodOkuyucuIsik"]); e["tutL"].append([R3(tb + 0.15), "barkodOkuyucu"])
OK_A, OK_B = (-150, -520), (-80, -505)
A(e, "elL", T["C10"] - 0.4, *OK_A)
for tb in T["BIP"]:
    H.jest(e, "elL", tb - 0.25, OK_A, OK_B, sure=0.2, hazirlik=0.0, asma=0.04)
    H.jest(e, "elL", tb + 0.05, OK_B, OK_A, sure=0.2, hazirlik=0.0, asma=0.0)
A(e, "bak", T["C10"] - 0.3, *H.yan_bakis(KE, E, (S[0] - 0.15, 0.98, 0.15))); A(e, "bak", T["C11"] - 0.1, *H.yan_bakis(KE, E, (S[0] - 0.15, 0.98, 0.15)))
A(e, "tilt", T["BIP"][1] + 0.1, 0); A(e, "tilt", T["BIP"][1] + 0.3, -4); A(e, "tilt", T["BIP"][2], 0)   # tutmayan okutmada baş eğer
# S11 -> S12: "1200 tl" (monoton) -> Eray'a bakar; göz rakuna kayar (sağ arka), sonra baş; kaşlar iner
A(e, "duygu", T["C11"], "yorgun")
e["tutL"].append([R3(T["C11"] + 0.2), None])
A(e, "elL", T["C11"] + 0.2, *H.GEVSEK_L)
BAK_RAK_E = H.yan_bakis(KE, E, RAF_RK)
BAK_R_KE = BAK_R(KE)
A(e, "bak", T["C12"], *BAK_R_KE)
A(e, "bak", T["FARK"], *BAK_R_KE)
A(e, "bak", T["FARK"] + 0.12, BAK_RAK_E[0], BAK_RAK_E[1], BAK_R_KE[2])
A(e, "bak", T["FARK"] + 0.55, *BAK_RAK_E)
A(e, "duygu", T["FARK"] + 0.2, "supheli")
A(e, "gozKis", T["FARK"] + 0.15, 0, 0); A(e, "gozKis", T["FARK"] + 0.45, 0.35, 0.35)
# S14: "lan şaka gözlüğü": öne atılır, işaret parmağı rakuna, öfke
A(e, "duygu", L["E07"] - 0.05, "ofkeli")
A(e, "gozKis", L["E07"], 0, 0)
BAK_RAK_E2 = H.yan_bakis(KE2, E, RAF_RK)
A(e, "bak", T["C14"], *BAK_RAK_E2)
ISA = (210, -700)
H.jest(e, "elR", L["E07"] - 0.08, (115, -470), ISA, sure=0.25, hazirlik=0.06, asma=0.08)
A(e, "elPozR", L["E07"] - 0.08, "isaret")
for i, tt in enumerate((ws("E07", 3), ws("E07", 5), ws("E07", 7))):   # "gel", "ne", "sen": parmak vurgusu
    A(e, "elR", tt - 0.02, *ISA); A(e, "elR", tt + 0.08, ISA[0] + 7, ISA[1] + 9); A(e, "elR", tt + 0.2, *ISA)
A(e, "egil", L["E07"], 0); A(e, "egil", L["E07"] + 0.25, 3); A(e, "egil", ve("E07") + 0.4, 2)
# S15: "parasını ödeyin": tezgâhın üstüne eğilir, sol el tezgâha dayanır, sağ el açık uzanır
A(e, "duygu", L["E08"] - 0.05, "ofkeli")
H.jest(e, "elR", T["C15"] + 0.1, ISA, (170, -560), sure=0.3, hazirlik=0.0, asma=0.04)
A(e, "elPozR", T["C15"] + 0.3, "acik")
A(e, "egil", T["C15"], 2); A(e, "egil", L["E08"] + 0.1, 5)
# Kaçış: X2 ağzı açık kalakalır -> öfke; X4 şaşkın: "icra"yı duyunca göz kırpar, baş geri çekilir
A(e, "duygu", T["X2"], "saskin"); A(e, "duygu", T["X2"] + 0.9, "ofkeli")
A(e, "egil", T["X2"], 4); A(e, "egil", T["X3"], 1)
A(e, "elR", T["X2"], 170, -560); H.jest(e, "elR", T["X2"] + 0.6, (170, -560), (130, -470), sure=0.3, hazirlik=0.0, asma=0.0)
A(e, "elPozR", T["X2"] + 0.9, "rahat")
# X4: "icra"yı duyunca göz kırpar, baş geri çekilir, kaşlar şüpheyle
A(e, "duygu", T["X4"], "saskin"); A(e, "duygu", T["X4"] + 1.0, "supheli")
A(e, "tilt", T["X4"], 0); A(e, "tilt", T["X4"] + 0.4, -3); A(e, "egil", T["X4"], 0); A(e, "egil", T["X4"] + 0.4, -1.5)
kb = T["X4"] + 0.55
A(e, "goz", kb - 0.01, 0); A(e, "goz", kb + 0.06, 1); A(e, "goz", kb + 0.12, 0); A(e, "goz", kb + 0.2, 1); A(e, "goz", kb + 0.26, 0)
A(e, "bak", T["X4"], *H.yan_bakis(KE2, E, (3.4, 1.5, -1.7)))
# bakış: her çekimde Eray'a (kendi kamerasında), kaçışta kapı yönüne
for t0, kam in ((T["C5"], KE), (T["C6"], K6), (T["C7"], KE2), (T["C9"], K9), (T["C14"] + 0.9, KE2), (T["C15"], K9)):
    A(e, "bak", t0, *H.yan_bakis(kam, E, bas_r(S)))
A(e, "bak", T["X2"], *H.yan_bakis(KE2, E, (3.0, 1.5, -1.7)))
# dinleyen canlılığı (R01/R02/R03 sırasında küçük kırpma ve baş)
H.dinle(e, [(L["R02"], ve("R02"))], tohum=191, bas=False)
e["konus"] = [konus(r) for r in ("E02", "E03", "E04", "E05", "E06", "E07", "E08")]
e["gizle"] = [[T["C8"], R3(T["C9"] - 0.001)], [T["C10b"], R3(T["C11"] - 0.001)], [T["C13"], R3(T["C14"] - 0.001)], [E0, R3(T["X2"] - 0.001)], [T["X3"], R3(T["X4"] - 0.001)], [T["X5"], R3(T["X6"] - 0.001)]]
e["isik"] = {"anahtar": {"aci": -62, "renk": "#fffaf2", "golge": "#4e5068", "yumusak": 0.85, "genis": 1.1, "guc": [[0, 0.4]]},
             "dolgu": [[0, 0.6]], "kenar": {"aci": -120, "renk": "#eef4ff", "guc": [[0, 0.24]]}, "hacim": 0.3, "ortam": "#eceef2"}
H.bitir(e)

# ================================================================== ERAY (omzunda rakun; rahat, umursamaz)
r = H.karakter("gozluk724", dogal=0.5, duyguGecis=0.25)
r["_boy"] = BOY_R
A(r, "duygu", 0, "notr")
r["omuzRakun"] = [[0, 1]]
r["rakunBak"] = [[0, -0.2]]
# giriş: dışarıda kapıya gelir (zil = sensör), kapı açılır, içeri, tezgâha
T["GIR"] = R3(T["ZIL"] - 0.15)
A(r, "yerW", 0, KAPI_DIS[0] + 0.6, KAPI_DIS[1], BOY_R, 0)
A(r, "yerW", T["GIR"] - 0.01, KAPI_DIS[0] + 0.6, KAPI_DIS[1], BOY_R, 0)
t_ic = yol(r, T["GIR"], [(KAPI_DIS[0] + 0.6, KAPI_DIS[1]), KAPI_IC], BOY_R)
# [D] içeri girince bir an durup rafları süzer (müşteri refleksi), sonra tezgâha; varış R01'in sonuna denk gelir
T["SUZ"] = t_ic
A(r, "yerW", R3(T["C3"] - 0.35), KAPI_IC[0], KAPI_IC[1], BOY_R, 0)
VARIS = yol(r, R3(T["C3"] - 0.35), [KAPI_IC, DONUS, S], BOY_R)
T["VARIS"] = VARIS
# yüz/bakış: yürürken önüne (kamera hangi çekimdeyse), tezgâha gelince Ece'ye
BAK_E_KR = H.yan_bakis(KR, S, bas_e(), BOY_R)
for t0, kam in ((T["C3"], K3), (T["C4"], K4a)):
    A(r, "bak", t0, *H.yan_bakis(kam, (2.0, -1.6), bas_e(), BOY_R))
A(r, "bak", VARIS - 0.3, *H.yan_bakis(K4b, S, bas_e(), BOY_R))
for t0, kam in ((T["C6"], K6), (T["C8"], KR), (T["C9"], K9), (T["C10b"], K10)):
    A(r, "bak", t0, *H.yan_bakis(kam, S, bas_e(), BOY_R))
# R01 (yürürken, rahat), rakun el sallar (omuzdaki rig rakunu)
A(r, "duygu", L["R01"], "mutlu")
A(r, "duygu", ve("R01") + 0.2, "notr")
r["rakunEl"] = [[0, 0], [T["SALLA"], 0], [T["SALLA"] + 0.2, 1], [T["SALLA"] + 0.95, 1], [T["SALLA"] + 1.12, 0]]
r["rakunBak"] += [[T["SALLA"] - 0.1, -0.2], [T["SALLA"] + 0.1, -0.5], [T["SALLA"] + 1.0, -0.5], [T["C6"], -0.35]]
# R02: tam ciddi (deadpan): kıpırtısız, tek göz kırpma; rakun Ece'ye bakar
A(r, "duygu", L["R02"] - 0.1, "notr")
A(r, "goz", ve("R02") + 0.05, 0); A(r, "goz", ve("R02") + 0.12, 1); A(r, "goz", ve("R02") + 0.25, 0)
# R03: alınganlık; eller "ne var bunda" açılır; rakun facepalm + kafa sallar
A(r, "duygu", L["R03"] - 0.05, "supheli")
r["elL"] = [[0, *H.GEVSEK_L]]; r["elR"] = [[0, *H.GEVSEK_R]]
H.jest(r, "elL", ws("R03", 1) - 0.1, H.GEVSEK_L, (-150, -490), sure=0.3, hazirlik=0.05, asma=0.06)
H.jest(r, "elR", ws("R03", 1) - 0.08, H.GEVSEK_R, (150, -490), sure=0.3, hazirlik=0.05, asma=0.06)
A(r, "elPozL", ws("R03", 1), "acik"); A(r, "elPozR", ws("R03", 1), "acik")
H.jest(r, "elL", ve("R03") + 0.1, (-150, -490), H.GEVSEK_L, sure=0.35, hazirlik=0.0, asma=0.03)
H.jest(r, "elR", ve("R03") + 0.12, (150, -490), H.GEVSEK_R, sure=0.35, hazirlik=0.0, asma=0.03)
A(r, "elPozL", ve("R03") + 0.5, "rahat"); A(r, "elPozR", ve("R03") + 0.5, "rahat")
A(r, "tilt", L["R03"], 0); A(r, "tilt", ws("R03", 2), -2.5); A(r, "tilt", ve("R03") + 0.2, 0)
r["rakunFace"] = [[0, 0], [T["FACE"], 0], [T["FACE"] + 0.25, 1], [ve("R03") + 0.3, 1], [ve("R03") + 0.5, 0]]
KAF = [[0, 0], [T["FACE"] + 0.3, 0]]
tk = T["FACE"] + 0.35
yon = 1
while tk < ve("R03") + 0.15:
    KAF.append([R3(tk), 8 * yon]); yon = -yon; tk += 0.34
KAF.append([R3(tk + 0.1), 0])
r["rakunKafa"] = KAF
# S9: rakun omuzdan iner (omuz rigde kapanır, bağımsız rakun oyuncusu devralır); Eray rafa gider, ürün alır, tezgâha koyar
r["omuzRakun"] += [[T["INIS"] - 0.01, 1], [T["INIS"], 0]]
T["GIT"] = R3(T["INIS"] + 0.35)
t_raf = yol(r, T["GIT"], [S, RAF_ON], BOY_R)
A(r, "bak", T["GIT"], 0.3, 0.1, 0.35)                  # rafa (ekranın sağı)
URUN_AL = [("cips", 1.0), ("kola", 0.92), ("cikolata", 1.18)]
RAF_EL = H.yan_el_dunya(K9, RAF_ON, (1.72, 1.0, -0.76), BOY_R)
A(r, "elR", t_raf, *H.GEVSEK_R)
H.jest(r, "elR", t_raf + 0.02, H.GEVSEK_R, RAF_EL, sure=0.3, hazirlik=0.03, asma=0.04)
r["tutR"] = [[0, None], [R3(t_raf + 0.42), "cips"]]
r["tutL"] = [[0, None], [R3(t_raf + 0.62), "kola"]]
H.jest(r, "elL", t_raf + 0.25, H.GEVSEK_L, (RAF_EL[0] - 60, RAF_EL[1] + 30), sure=0.28, hazirlik=0.0, asma=0.03)
TASI_R, TASI_L = (95, -520), (-60, -520)
H.jest(r, "elR", t_raf + 0.48, RAF_EL, TASI_R, sure=0.28, hazirlik=0.0, asma=0.03)
H.jest(r, "elL", t_raf + 0.66, (RAF_EL[0] - 60, RAF_EL[1] + 30), TASI_L, sure=0.28, hazirlik=0.0, asma=0.03)
t_don = yol(r, R3(t_raf + 1.0), [RAF_ON, S], BOY_R)
r["kolSabit"] = [[T["GIT"] - 0.01, R3(t_don + 0.6)]]
A(r, "bak", t_raf + 1.0, -0.3, 0.1, -0.35)
# koyar (tezgâh: X S-0.25..S+0.25, Z 0.2)
KOY_EL = H.yan_el_dunya(K10, S, (S[0] - 0.2, 0.98, 0.15), BOY_R)
H.jest(r, "elR", T["KOY"] - 0.1, TASI_R, (TASI_R[0] - 20, -560), sure=0.22, hazirlik=0.0, asma=0.0)
H.jest(r, "elL", T["KOY"] - 0.08, TASI_L, (TASI_L[0] + 10, -560), sure=0.22, hazirlik=0.0, asma=0.0)
r["tutR"].append([R3(T["KOY"] + 0.15), None]); r["tutL"].append([R3(T["KOY"] + 0.18), None])
H.jest(r, "elR", T["KOY"] + 0.2, (TASI_R[0] - 20, -560), (120, -470), sure=0.3, hazirlik=0.0, asma=0.0)
H.jest(r, "elL", T["KOY"] + 0.22, (TASI_L[0] + 10, -560), (-120, -470), sure=0.3, hazirlik=0.0, asma=0.0)
URUNW = [{"tur": "cips", "X": R3(S[0] - 0.28), "Z": 0.16, "v": 1, "t0": R3(T["KOY"] + 0.15)},
         {"tur": "kola", "X": R3(S[0] + 0.02), "Z": 0.2, "v": 2, "t0": R3(T["KOY"] + 0.18)},
         {"tur": "cikolata", "X": R3(S[0] - 0.12), "Z": 0.12, "v": 0, "t0": R3(T["KOY"] + 0.15)}]
# S10: Eray bekler; cebinden telefonuna bakar gibi değil (gözü Ece'de); parmakları tezgâhta tıkırdar
for i in range(4):
    tt = T["C10"] + 0.3 + 0.45 * i
    A(r, "elR", tt, 120, -470); A(r, "elR", tt + 0.08, 122, -480); A(r, "elR", tt + 0.16, 120, -470)
# S12-S14: Eray hiçbir şeyden habersiz (ıslık çalar gibi tavana bakar) -> S14'te Ece bağırınca gözler rakuna
A(r, "bak", T["C11"], 0.15, -0.35, 0.1)
A(r, "duygu", T["C15"], "saskin")
# S15: rafa döner, rakun omzuna sıçrar (bağımsız rakun -> omuz rigi), "parasını ödeyin"
T["GIT2"] = R3(T["C15"] + 0.12)
t_raf2 = yol(r, T["GIT2"], [S, RAF_ON], BOY_R)
A(r, "bak", T["GIT2"], 0.35, 0.05, 0.38)
A(r, "duygu", t_raf2, "notr")
r["omuzRakun"] += [[R3(T["ALIR"] + 0.42), 0], [R3(T["ALIR"] + 0.43), 1]]
r["rakunKucak"] = [[0, ""], [R3(T["ALIR"] + 0.43), "cips,kola,cikolata,cips,biskuvi,su"]]
r["rakunBak"] += [[R3(T["ALIR"] + 0.43), -0.6]]
# kaçış: X1 rakun Ece'ye bağırır (omuzda, Ece'ye dönük), Eray "sus" (başını rakuna çevirir)
RAG = []
for t_, v_ in RZARF:
    RAG.append([R3(E0 + t_), R3(min(1.0, v_ * 1.1))])
r["rakunAgiz"] = [[0, 0]] + RAG + [[R3(E0 + KAYIT_SURE + 0.1), 0]]
A(r, "bak", E0, *H.yan_bakis(KX1, RAF_ON, bas_e(), BOY_R))
A(r, "bak", E0 + 0.72, 0.42, 0.05, 0.45)               # "sus": rakuna (omuzuna) döner
A(r, "duygu", E0 + 0.7, "ofkeli")
A(r, "duygu", E0 + 1.2, "notr")
# kaçış: X2 (görünmez) geri çekilmeye başlar; X3 Ece'ye dönük geri geri kapıya (camı seyirci görür, o görmez);
# X6 kesmede dönmüştür: "olm sussana" derken başı omzundaki rakunda, KOŞAR -> cam (önüne bakmıyor)
GERI = (4.0, -1.62)
A(r, "yerW", T["X2"], RAF_ON[0], RAF_ON[1], BOY_R, 0)
GERI0 = (1.95, -1.58)
yol(r, T["X2"] + 0.1, [RAF_ON, KACIS[0], GERI0], BOY_R, hiz=1.15)
A(r, "yerW", T["X3"], GERI0[0], GERI0[1], BOY_R, 0)
# iki ürkek geri adım dizisi (replik aralarında; adım hızı gerçek, ayak kaymaz), arada duraksar
ARA, ARA2 = (2.9, -1.6), (3.45, -1.61)
for (t0_, t1_, P0, P1) in ((T["X3"] + 0.2, T["X3"] + 0.86, GERI0, ARA), (E0 + 5.0, E0 + 5.4, ARA, ARA2), (T["X5"] + 0.15, T["X5"] + 0.56, ARA2, GERI)):
    A(r, "yerW", R3(t0_), P0[0], P0[1], BOY_R, 0); A(r, "yerW", R3(t1_), P1[0], P1[1], BOY_R, 0)
    r.setdefault("yuru", []).append([R3(t0_), R3(t1_)])
A(r, "bak", T["X3"], *H.yan_bakis(KX3, GERI0, bas_e(), BOY_R))
A(r, "duygu", T["X3"], "saskin")
A(r, "bak", E0 + 3.7, 0.42, 0.05, 0.45); A(r, "bak", E0 + 4.3, *H.yan_bakis(KX3, (2.6, -1.6), bas_e(), BOY_R))   # "paramuz bitti": rakuna ters bakış, sonra Ece'ye
A(r, "bak", E0 + 6.5, 0.42, 0.08, 0.45); A(r, "duygu", E0 + 6.45, "supheli")                                     # "icra?!": başı rakuna, inanamaz
A(r, "bak", T["X5"], *H.yan_bakis(KX3, ARA2, bas_e(), BOY_R)); A(r, "duygu", T["X5"], "saskin")
A(r, "yerW", T["X6"], GERI[0], GERI[1], BOY_R, 0)
A(r, "yerW", T["KOS"], GERI[0] + 0.05, GERI[1], BOY_R, 0)
A(r, "yerW", T["BONK"], KACIS[3][0], KACIS[3][1], BOY_R, 0)
r.setdefault("kos", []).append([T["KOS"], T["BONK"]])
r["sirt"] = [[0, 0]]
A(r, "bak", T["X6"], 0.05, 0.0, 0.0)
A(r, "bak", E0 + 9.15, 0.42, 0.05, 0.45)
A(r, "duygu", E0 + 9.12, "ofkeli")
r["rakunBak"] += [[T["X6"], -0.6]]
B = T["BONK"]
A(r, "bak", B - 0.06, 0.42, 0.05, 0.45); A(r, "bak", B, 0.0, -0.05, 0.0)
A(r, "duygu", B, "aci")
r["ezil"] = [[0, 0], [B - 0.01, 0], [B + 0.03, 0.04], [B + 0.1, -0.01], [B + 0.18, 0]]
A(r, "egil", B - 0.01, 0); A(r, "egil", B + 0.08, -4); A(r, "egil", B + 0.45, -2)
A(r, "goz", B + 0.1, 0); A(r, "goz", B + 0.2, 1)
A(r, "duygu", B + 0.25, "baygin")
# sendeler, geriye düşer (cam görüntüsünden aşağı çıkar)
A(r, "yerW", B, KACIS[3][0], KACIS[3][1], BOY_R, 0)
A(r, "yerW", B + 0.4, KACIS[3][0] - 0.12, KACIS[3][1], BOY_R, 0)
A(r, "yerW", B + 0.75, KACIS[3][0] - 0.25, KACIS[3][1], BOY_R, -0.25)
A(r, "yerW", B + 1.0, KACIS[3][0] - 0.3, KACIS[3][1], BOY_R, -1.2)
A(r, "egil", B + 0.75, -14); A(r, "egil", B + 1.0, -22)
# X7: yerde baygın (baş batıda: yat -90 güneyden bakan kamerada)
YER = (4.95, -1.6)
A(r, "yerW", T["X7"] - 0.01, KACIS[3][0] - 0.3, KACIS[3][1], BOY_R, -1.2)
A(r, "yerW", T["X7"], YER[0], YER[1], BOY_R, 0)
r["yat"] = [[0, 0], [T["X7"] - 0.01, 0], [T["X7"], -90]]
A(r, "egil", T["X7"] - 0.01, -22); A(r, "egil", T["X7"], 0)
r["omuzRakun"] += [[R3(B + 0.7), 1], [R3(B + 0.71), 0]]
r["kolSabit"] += [[T["X2"], SON]]
r["goz"] = r.get("goz", []) + [[T["X7"], 1]]
r["konus"] = [konus(x) for x in ("R01", "R02", "R03")] + [
    {"t": R3(E0 + 0.8), "cues": agiz_kue([{"w": "sus", "start": 0.0, "end": 0.3}])},
    {"t": R3(E0 + 9.15), "cues": agiz_kue([{"w": "olm", "start": 0.16, "end": 0.64}, {"w": "sussana", "start": 0.72, "end": 1.62}])}]
r["gizle"] = [[0, T["C3"] - 0.001], [T["C2"], R3(T["C3"] - 0.001)], [T["C10"], R3(T["C10b"] - 0.001)], [T["C5"], R3(T["C6"] - 0.001)], [T["C7"], R3(T["C8"] - 0.001)],
              [T["C11"], R3(T["C14"] - 0.001)], [T["X2"], R3(T["X3"] - 0.001)], [T["X4"], R3(T["X5"] - 0.001)]]
r["isik"] = {"anahtar": {"aci": -60, "renk": "#fffaf2", "golge": "#4a4a5c", "yumusak": 0.85, "genis": 1.1, "guc": [[0, 0.42]]},
             "dolgu": [[0, 0.58]], "kenar": {"aci": -115, "renk": "#eef4ff", "guc": [[0, 0.26]]}, "hacim": 0.3, "ortam": "#eceef2"}
r.pop("_boy", None)
H.bitir(r)

# ================================================================== RAKUN (bağımsız oyuncu: S9-S15, kaçışta sırttan çekimlerde omuz, X6 sonrası göğüs)
BOY_RK = 0.29
rk = {"boy": BOY_RK, "golge": 0.3}
# S9: omuzdan tezgâha, tezgâhtan yere, dört ayak G1 kuzey yüzüne, rafa sıçrar
OM9 = omuz_dunya(K9, S)
TZG = (R3(S[0] + 0.95), 0.95, 0.06)
YER1 = (R3(S[0] + 1.15), 0.0, -0.3)
RAF_ALT = (RAF_RK[0] - 0.1, 0.0, -0.58)
ti = T["INIS"]
rk["yerW"] = [[0, *OM9], [ti, *OM9], [ti + 0.45, *TZG], [ti + 0.75, *TZG], [ti + 1.1, *YER1], [ti + 1.2, *YER1], [ti + 3.2, *RAF_ALT], [ti + 3.35, *RAF_ALT], [ti + 3.7, *RAF_RK]]
rk["zipla"] = [[ti, ti + 0.45, 0.12], [ti + 0.75, ti + 1.1, 0.08], [ti + 3.35, ti + 3.7, 0.25]]
rk["durus"] = [[0, "omuz"], [ti + 0.1, "ayakta"], [ti + 0.5, "otur"], [ti + 0.75, "dort"], [ti + 3.35, "ayakta"]]
rk["ayna"] = [[0, 0]]
rk["adimAra"] = [[ti + 1.2, ti + 3.2]]
c10 = T["C10"]
rk["bak"] = [[0, 0.3], [ti + 3.7, 0.5], [c10 + 0.8, 0.5], [c10 + 0.95, -0.15], [c10 + 1.15, -0.15], [c10 + 1.25, 0.5],   # sinsi kollama: Ece'ye bakar
             [c10 + 2.0, 0.5], [c10 + 2.1, -0.2], [c10 + 2.2, 0.15], [c10 + 2.3, -0.2], [c10 + 2.38, 0.5]]
# S10: çalar: uzanır, alır, kucağa; ürün eksilir (G1 kuzey yüzü = +1)
c10 = T["C10"]
KUCAK = [[0, ""]]
EKSIK = []
CALIS = [(c10 + 1.35, 1, 4, "cips"), (c10 + 1.75, 0, 5, "kola"), (c10 + 2.5, 2, 4, "cikolata"), (c10 + 2.85, 1, 3, "cips"),
         (c10 + 3.15, 2, 5, "biskuvi"), (c10 + 3.45, 0, 4, "su")]   # (t, seviye, sıra, tür): kollar, iki alır, kollar, hırsla dört daha
uz = [[0, 0]]
kc = []
for k_, (t_, sv, i_, tur) in enumerate(CALIS):
    g_ = min(0.3, (CALIS[k_ + 1][0] - t_) if k_ + 1 < len(CALIS) else 0.3)   # hızlanan kapışlarda kısa uzanma
    uz += [[R3(t_ - g_ * 0.95), 0], [R3(t_ - g_ * 0.4), 1], [R3(t_ + g_ * 0.15), 1], [R3(t_ + g_ * 0.8), 0]]
    EKSIK.append([R3(t_), 1, sv, i_])
    kc.append(tur)
    KUCAK.append([R3(t_ + 0.08), ",".join(kc)])
rk["uzan"] = uz
rk["kucak"] = KUCAK
# S12/S13: yakalanır: donar, kafasını yavaşça kameraya (Ece'ye) çevirir; ağız açık kalır
c13 = T["C13"]
rk["kafa"] = [[0, 0], [c13 + 0.35, 0], [c13 + 0.6, -5], [c13 + 1.0, -5]]
rk["bak"] += [[c13 + 0.3, 0.5], [c13 + 0.55, -0.1]]
rk["agiz"] = [[0, 0], [c13 + 0.6, 0], [c13 + 0.75, 0.18], [T["C14"] + 0.3, 0.18], [T["C14"] + 0.5, 0]]
rk["gozKapa"] = [[0, 0]]
# S15: raftan Eray'ın omzuna sıçrar
OM15 = omuz_dunya(K9, RAF_ON)
ta = T["ALIR"]
rk["yerW"] += [[ta, *RAF_RK], [ta + 0.42, *OM15]]
rk["zipla"].append([ta, ta + 0.42, 0.35])
rk["durus"] += [[ta, "ayakta"], [ta + 0.3, "omuz"]]
# kaçış X3/X5 (sırttan): omuzda, kameraya (geriye, Ece'ye) dönük bağırır; konum Eray'la birlikte
rk["gor"] = [[T["INIS"], R3(T["ALIR"] + 0.43)], [R3(B + 0.7), SON]]
rk["dOn"] = 0.0
H.bitir(rk)
RAKUNLAR = [rk]


def eray_konum(t):
    yerW = r["yerW"]
    if t <= yerW[0][0]:
        return yerW[0][1], yerW[0][2]
    for a, b in zip(yerW[:-1], yerW[1:]):
        if a[0] <= t <= b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            return a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u
    return yerW[-1][1], yerW[-1][2]


# X6 sonrası: düşerken omuzdan atlar, X7'de baygın Eray'ın göğsünde oturur, kucağında ganimet; etrafa bakar
GOGUS = (R3(YER[0] - 1.22), 0.2, R3(YER[1] - 0.02))
rk3 = {"boy": BOY_RK, "golge": 0.25, "durus": [[0, "otur"]], "kucak": [[0, "cips,kola,cikolata,cips,biskuvi,su"]], "yerW": [[0, *GOGUS]], "gor": [[T["X7"], SON]], "dOn": 0.2,
       "bak": [[0, 0], [T["X7"] + 0.4, 0], [T["X7"] + 0.7, -0.6], [T["X7"] + 1.4, -0.6], [T["X7"] + 1.7, 0.6], [T["GEC"] + 0.2, 0.6], [T["GEC"] + 0.45, 0.9]],
       "kafa": [[0, 0], [T["GEC"] + 0.3, 0], [T["GEC"] + 0.5, -8]]}
H.bitir(rk3)
RAKUNLAR = [rk, rk3]
rk["gor"] = [[T["INIS"], R3(T["ALIR"] + 0.43)]]
rk["dOn"] = 0.3

# ================================================================== ÖN KAMERA (S1): telefonda Ece'nin aynalı görüntüsü
ok = H.karakter(ECE_ID, mk=H.MK_ECE, lookEk=LOOK_E, duyguGecis=0.3, dogal=0.2)
for k_ in ("elL", "elR", "elPozL", "elPozR"):
    ok.pop(k_, None)
ok["elR"] = [[0, 330, -330]]
ok["elPozR"] = [[0, "tut"]]
OK_Y = [[0, 540, 2800, 2700], [L["E01"], 540, 2800, 2700], [T["YAK"], 545, 2880, 2850], [T["ZIL"], 548, 4150, 4400], [T["C2"], 548, 4170, 4430]]
ok["yer"] = OK_Y
A(ok, "duygu", 0, "mutlu")
A(ok, "duygu", ws("E01", 0), "mutlu")
A(ok, "duygu", ws("E01", 2), "gulen")
A(ok, "duygu", ws("E01", 5), "mutlu")
A(ok, "tilt", 0, -2); A(ok, "tilt", ws("E01", 2), 3); A(ok, "tilt", ws("E01", 4), -3); A(ok, "tilt", ve("E01"), 1)
A(ok, "bak", 0, 0.02, 0.05, -0.1); A(ok, "bak", ws("E01", 2), 0.0, 0.03, 0.12); A(ok, "bak", ws("E01", 5), 0.0, 0.03, -0.08); A(ok, "bak", T["YAK"], 0, 0, 0)
A(ok, "opucuk", 0, 0); A(ok, "opucuk", T["YAK"], 0); A(ok, "opucuk", T["YAK"] + 0.4, 0.85)
A(ok, "goz", 0, 0); A(ok, "goz", T["YAK"] + 0.3, 0); A(ok, "goz", T["YAK"] + 0.55, 1); A(ok, "goz", T["ZIL"] + 0.04, 1); A(ok, "goz", T["ZIL"] + 0.1, 0)
A(ok, "duygu", T["ZIL"] + 0.05, "saskin")
ok["konus"] = [konus("E01")]
# kaş kaldırma (kendini beğenme) + gözler aşağı-yukarı (kendini süzer)
A(ok, "bak", ws("E01", 3), 0.0, 0.25, 0.1); A(ok, "bak", ws("E01", 3) + 0.4, 0.0, 0.0, 0.1)
H.bitir(ok)
TEL = [[0, 560, 960, 0.98, -4], [L["E01"] + 0.6, 555, 955, 0.99, -2], [ws("E01", 4), 562, 962, 0.98, 3], [T["YAK"], 556, 950, 1.0, 0],
       [T["ZIL"], 550, 900, 1.32, 1], [T["C2"], 552, 905, 1.33, 1]]
ONKAM = {"kar": ok, "tel": TEL, "titre": 2.5, "kol": "#eec4a2", "ekranIsik": [[0, 0.6], [T["YAK"], 0.8]], "ui": 1}

# ================================================================== DÜNYA: raflar, ürünler, kapı, iz
RAFLAR = [dict(RAF_G1, urun=RAF_URUN, eksik=EKSIK), dict(RAF_G2, urun=[["su", "kola"], ["biskuvi"], ["cips", "cips", "enerji"], ["cikolata", "sakiz"]])]
KAPI = [[0, 0], [T["ZIL"] - 0.12, 0], [T["ZIL"] + 0.5, 1], [T["C3"] + 0.3, 1], [T["C3"] + 1.0, 0], [T["GEC"], 0], [T["GEC"] + 0.6, 1]]
GTIT = [[0, 0], [B - 0.01, 0], [B + 0.02, 0.8], [B + 0.5, 0.2], [B + 0.9, 0]]
GIZ = [[0, 0, 1.62, DOOR_Z, 0], [B - 0.01, 0, 1.62, DOOR_Z, 0], [B + 0.05, 1, 1.62, R3(KACIS[3][1]), 1], [B + 1.3, 1, 1.62, R3(KACIS[3][1]), 0.5],
       [T["GEC"], 1, 1.62, R3(KACIS[3][1]), 0.3]]
SARS = [[0, 0], [B - 0.01, 0], [B + 0.02, 0.45], [B + 0.25, 0]]
BIPW = []
for i, tb in enumerate(T["BIP"]):
    if i == 1:
        continue                                        # tutmayan okutma: ışık yanar, bip yok
    BIPW.append([R3(tb - 0.02), R3(tb + 0.18), S[0] - 0.12, 1.0, 0.1, 0.22])
EKRAN = [[0, ""], [T["BIP"][0], "₺ 85,00"], [T["BIP"][2], "₺ 130,00"], [T["BIP"][3], "₺ 1.200,00"]]
ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]], "onKam": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK],
         "kar": {"yan": {"ece": e, "eray": dict(r, id="gozluk724")}}, "rakun": RAKUNLAR, "raflar": RAFLAR, "urunW": URUNW, "onKam": ONKAM,
         "flor": [[0, 1.0]], "florTek": [[0, 1, 1, 1, 1, 1, 1]], "saat": [[0, "03:00"]], "tvMod": [[0, 0]], "tvYak": [[0, 0.9]],
         "kapi": KAPI, "girisTit": GTIT, "girisIz": GIZ, "barkodIsik": BIPW, "kasaEkran": EKRAN, "sars": SARS, "titre": {"yan": 0.3}}

# ================================================================== SES (yeni kredi yok: kütüphane kayıtları + kullanıcının kaydı)
Es = lambda t, ad, v=0.5, **k: {"name": ad, "at": R3(t), "volume": v, **k}
rd = random.Random(1901)
SFX = []
SFX.append(Es(T["ZIL"] - 0.12, "efekt/otomatik_kapi", 0.32, sure=1.4, zarf=[[0, 1], [1.1, 1], [1.4, 0]]))
SFX.append(Es(T["ZIL"], "efekt/el_dingdong", 0.5))
SFX.append(Es(T["YAK"] + 0.55, "efekt/el_opucuk", 0.14, sure=0.45, zarf=[[0, 0], [0.1, 1], [0.35, 1], [0.45, 0]]))   # öpücüğe hazırlanan dudak (kısa)
SFX.append(Es(T["C3"] + 0.3, "efekt/b13_otokapi_kapan", 0.18))
# Eray'ın adımları (yalnız görünen girişte; kısık), terlik değil spor ayakkabı
SFX.append(Es(T["C3"] + 0.1, "efekt/el_market_adim", 0.14, sure=R3(VARIS - T["C3"]), zarf=[[0, 0], [0.3, 1], [R3(VARIS - T["C3"] - 0.3), 1], [R3(VARIS - T["C3"]), 0]]))
# telefonu tezgâha bırakma
SFX.append(Es(T["INDIR"] + 0.28, "efekt/b12s_kut", 0.16, perde=1.1))
# rakun: tezgâha iner (tık), yere atlar
SFX.append(Es(T["INIS"] + 0.45, "efekt/b12s_kut", 0.12, perde=1.4))
SFX.append(Es(T["INIS"] + 1.1, "efekt/b12s_kut", 0.08, perde=1.25))
# Eray raftan alır (ambalaj), tezgâha koyar
SFX.append(Es(t_raf + 0.4, "efekt/el_ambalaj", 0.22, sure=0.5))
SFX.append(Es(T["KOY"] + 0.15, "efekt/b10_cips_carp", 0.28))
# okutma: 3 bip (ikincisi tutmaz), çalınan ürün hışırtıları (kısık; arka plan)
for i, tb in enumerate(T["BIP"]):
    if i != 1:
        SFX.append(Es(tb, "efekt/barkod_bip", R3(0.36 + 0.02 * i), perde=R3(rd.uniform(0.98, 1.03))))
for t_, sv, i_, tur in CALIS:
    SFX.append(Es(t_, "efekt/el_ambalaj", 0.07, kirp=R3(rd.uniform(0, 0.5)), sure=0.4, perde=R3(rd.uniform(1.05, 1.2))))
SFX.append(Es(T["C11"] + 0.05, "efekt/el_kaching", 0.12))
# rakunun omza sıçrayışı
SFX.append(Es(T["ALIR"] + 0.42, "efekt/el_ambalaj", 0.18, sure=0.4))
# kaçış kaydı: tek parça (kullanıcının kaydı), Eray'ın "sus" / "olm sussana" sözleri
SFX.append(Es(E0, "b18/rakun_tam", 0.95))
SFX.append(Es(E0 + 0.8, "b18/eray_E1_sus", 0.9))
SFX.append(Es(E0 + 9.15, "b18/eray_E2_olm_sussana", 0.95))
for t0_, d_ in ((T["X3"] + 0.2, 0.66), (E0 + 5.0, 0.4), (T["X5"] + 0.15, 0.41)):
    SFX.append(Es(t0_, "efekt/el_market_adim", 0.11, kirp=1.0, sure=d_, zarf=[[0, 0], [0.08, 1], [d_ - 0.1, 1], [d_, 0]]))
SFX.append(Es(T["KOS"], "efekt/el_market_adim", 0.13, kirp=2.4, sure=0.7, perde=1.18, zarf=[[0, 0], [0.08, 1], [0.6, 1], [0.7, 0]]))
# BONK: cama kafa (iki katman: tok vuruş + camın titreşimi), düşüş
SFX.append(Es(B, "efekt/b8y3_kafa_cit", 0.7))
SFX.append(Es(B + 0.01, "efekt/b16_bonk_fayans", 0.32, sure=1.4, perde=1.25, zarf=[[0, 1], [0.9, 0.4], [1.4, 0]]))
SFX.append(Es(B + 0.95, "efekt/b13p3_dusus", 0.55))
# kapı GEÇ açılır (sensör): motor + zil
SFX.append(Es(T["GEC"] - 0.05, "efekt/otomatik_kapi", 0.3, sure=1.6, zarf=[[0, 1], [1.3, 1], [1.6, 0]]))
SFX.append(Es(T["GEC"] + 0.05, "efekt/el_dingdong", 0.42, perde=0.97))
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 1.0], [SON, 1.0]]

# ================================================================== VURUŞLAR (replik + kayıt altyazıları)
WHO = {"ece": ECE_ID, "eray": "gozluk724", "rakun": "gozluk724", "ikisi": "gozluk724"}


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


# kayıt altyazıları: "sus" rakunla çakışır -> R1 vuruşu 0..0.8, "sus" 0.8..2.15; son ikili tek vuruş
KAY_V = [(0.0, 0.8, "rakun", "ÖDEMEYECEĞİZ!"), (0.8, 2.15, "eray", "sus"), (2.15, 3.62, "rakun", "ödeyemeyikk"), (3.62, 4.56, "rakun", "paramuz bitti"),
         (4.56, 6.35, "rakun", "ödeyemeyuk"), (6.35, 7.98, "rakun", "İcra gönderin, yarın!"), (7.98, 9.15, "rakun", "ödeyemeyuk"), (9.15, 10.86, "eray", "olm sussana")]

if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k, v in sorted({**{k: v for k, v in T.items() if not isinstance(v, list)}, **{f"L:{x}": t for x, t in L.items()}}.items(), key=lambda kv: kv[1]):
            print(f"{k:10s} {v}")
        print("SON", SON, "| sesi olan replikler:", [x for x in TAKE if TAKE[x]["var"]])
        sys.exit()
    if "--kadraj" in sys.argv:
        for t0, ad in SHOTS:
            if "POV" in ad:
                continue
            k = kam_at(t0 + 0.02)
            pe = H.yan_proj(k, E[0], 1.5, E[1])
            Px, Pz = eray_konum(t0 + 0.02)
            pr = H.yan_proj(k, Px, 1.66, Pz)
            print(f"{t0:6.2f} {ad:52s} Ece ({pe[0]:5.0f},{pe[1]:5.0f}) d{pe[2]:.1f} | Eray ({pr[0]:5.0f},{pr[1]:5.0f}) d{pr[2]:.1f} f{k[6]:.0f}")
        sys.exit()
    satir = [(L[x], ve(x)) for x in L]
    kay = [(R3(E0 + a), R3(E0 + b)) for a, b, _, _ in KAY_V]
    sinir = H.vurus_sinirlari(satir + kay, [s[0] for s in SHOTS] + [B], SON)
    ar = list(zip(sinir[:-1], sinir[1:]))
    BOL = sfx_bol.bol(SFX, ar, K)
    rl = {v: x for x, v in L.items()}
    kl = {a: (a, b, kim, m) for (a, b), (_, _, kim, m) in zip(kay, KAY_V)}
    beats, man = [], {}
    for j, (a, b) in enumerate(ar):
        ek = ins(a)
        x = rl.get(a)
        if x:
            tk = TAKE[x]
            bb = {"type": "line", "who": WHO[REPLIK[x][1]], "text": tk["text"], "emotion": "notr", "gapAfter": round((b - a) - D[x], 4), "ekle": ek}
            if x in SES_VOL:
                bb["vol"] = SES_VOL[x]
            if tk["var"]:
                man[f"m1_{j + 1:02d}"] = {"file": tk["file"], "duration": D[x], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
            else:
                bb["sure"] = D[x]
        elif a in kl:
            _, b_, kim, m = kl[a]
            bb = {"type": "line", "who": WHO[kim], "text": m, "emotion": "ofkeli", "sure": R3(min(b, b_) - a), "gapAfter": round((b - a) - (min(b, b_) - a), 4), "ekle": ek}
            if kim == "rakun":
                bb["label"] = "RAKUN"
            elif kim == "ikisi":
                bb["label"] = ""
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    os.makedirs(f"{K}/public/voice/{EP}", exist_ok=True)
    json.dump(man, open(f"{K}/public/voice/{EP}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "m1", "set": "market_kapi", "time": "gece", "title": "Rakun 1", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 18, "title": "Bölüm 18 · Rakun (1)", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX), "manifest", len(man))
    yer = r["yerW"]
    for t0, t1 in r["yuru"]:
        seg = [x for x in yer if t0 - 1e-6 <= x[0] <= t1 + 1e-6]
        m = sum(math.hypot(b[1] - a[1], b[2] - a[2]) for a, b in zip(seg[:-1], seg[1:]))
        v, bek = m / max(1e-6, t1 - t0), 1.25 * BOY_R / 1.62
        if not 0.7 * bek <= v <= 1.3 * bek:
            print(f"UYARI yürüyüş {t0}-{t1}: {v:.2f} m/sn (adım {bek:.2f}) -> ayak kayar ({aralik_ic(t0)})")
