"""7/24 Bölüm 17 "Kaydırma" (dosyalar 724-18-*), senaryo v4 (docs/diziler/724/b17-senaryo.md). Görüntü: goruntu-yonetmeni.
2D YALNIZ: market "yan" görünümü (Inserts18 b8_market, dünya metresi kamerası) + telefon yakını (b12_acil "telefon": AkisEkran + telkiz2d + su).

SESE GÖRE ESNEYEN ZAMAN ÇİZELGESİ (koordinatör isteği):
  * REPLIK sözlüğü: her replik (metin, tahmini süre, kim). public/voice/724-18-ses/manifest.json varsa GERÇEK süre ve kelime zamanları oradan okunur.
  * Her olay bir öncekine göre (replik başı + kelime zamanı + süre) hesaplanır; mutlak saniye yazılmaz. Ses değişirse yalnız bu üreteç yeniden çalışır.
  * Ağız (konus) ve altyazı (manifest words) AYNI kaynaktan: TAKE[r]. Kelime zamanı elle düzeltilen repliklerde (KELIME) ağız işaretleri
    bu zamanlardan yeniden üretilir (agiz_kue).
  * TEK KÜRESEL SAAT: her vuruş insert'i aynı ORTAK/TEL sözlüğünü t0 = vuruşun küresel başlangıcı ile kullanır; kesmeler arasında her şey akar.
Kullanım: python3 tools/b18.py                -> public/episodes/724-18.json + public/voice/724-18/manifest.json
          python3 tools/b18.py --zaman        -> olay zamanlarını yazar
Dünya (yan): X doğu, Z kuzey; tezgâh X -2.2..1.35 Z 0..0.65; Ece tezgâh arkasında (0.36, 1.25); TV X 0.04..0.68 Y 2.215..2.575 Z 1.8.
Telefon yakını: telefon ekranı ekran px (250..850, 300..1570), -4° yatık; kız/el/saç TELEFON YEREL (0..600, 0..1270).
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
import sfx_bol  # noqa: E402

R3 = H.R3
A = H.anahtar
KARE = 30
VF = 2 / KARE                       # Episode: ses vuruş başından 2 kare sonra başlar
fr = lambda v: round(round(v * KARE) / KARE, 4)
EP = "724-18"

# ================================================================== REPLİKLER (tek kaynak)
REPLIK = {   # id: (metin, tahmini süre, kim)
    "V_01": ("Bu iyiymiş.", 1.5, "ece"), "V_02": ("Bu da iyiymiş...", 1.7, "ece"), "V_03": ("Ooo, bu da iyi!", 2.0, "ece"),
    "V_04": ("Iyy... bu neymiş be.", 2.3, "ece"), "V_05": ("Uuu... bu daha iyiymiş.", 2.5, "ece"), "V_06": ("Yeter be kadın!", 1.3, "ece"),
    "P_01": ("Lan!", 1.3, "ece"), "P_02": ("Hıaa! Hıaa! Hıaa! Hıaa!", 6.0, "ece"), "P_03": ("Hıkk...", 2.3, "kiz"),
    "P_04": ("Yeter... kaydırma... yeter!", 3.9, "kiz"), "P_05": ("Hihi... Sürtük seni!", 3.1, "ece"), "B_01": ("Ahh, belimm! Ihh...", 3.55, "kiz"),
}
# ses yönetmeninin ölçtüğü iç zamanlar (manifest kelime hizası bu repliklerde kaba): (kelime, başla, bitir)
KELIME = {
    "P_01": [("Lan!", 0.64, 1.12)],
    "P_02": [("Hıaa!", 0.16, 0.84), ("Hıaa!", 1.52, 2.20), ("Hıaa!", 3.68, 4.36), ("Hıaa!", 4.96, 6.00)],
    "P_03": [("Hıkk...", 1.2, 1.9)],
    "P_04": [("Yeter...", 0.48, 1.40), ("kaydırma...", 1.68, 2.64), ("yeter!", 2.88, 3.84)],
    "P_05": [("Hihi...", 0.0, 1.52), ("Sürtük", 1.76, 2.42), ("seni!", 2.42, 3.04)],
    "B_01": [("Ahh,", 0.16, 0.76), ("belimm!", 0.88, 1.76), ("Ihh...", 2.72, 3.52)],
}
VIS = {}
for _s, _v in (("aâ", "A"), ("e", "E"), ("iıîy", "I"), ("oö", "O"), ("uüû", "U"), ("mbp", "M"), ("fv", "F"), ("lnrtdszşcçjkgğh", "L")):
    for _c in _s:
        VIS[_c] = _v


def agiz_kue(words):
    """kelime zamanlarından ağız işaretleri: harfler kelime süresine eşit dağılır, kelime arası > 0,08 sn ise ağız kapanır."""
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


SD = f"{K}/public/voice/724-18-ses"
MS = json.load(open(f"{SD}/manifest.json")) if os.path.exists(f"{SD}/manifest.json") else {}
TAKE = {}
for r, (metin, sure, kim) in REPLIK.items():
    if r in MS:
        tk = dict(MS[r])
        tk["words"] = [{"w": (x.get("w") or x.get("word")), "start": x["start"], "end": x["end"]} for x in tk.get("words", [])]
    else:   # ses yoksa tahmini süre, kelimeler eşit
        ks = metin.split()
        tk = {"file": None, "duration": sure, "text": metin, "words": [{"w": k, "start": round(i * sure / len(ks), 3), "end": round((i + 1) * sure / len(ks), 3)} for i, k in enumerate(ks)]}
        tk["mouth"] = agiz_kue(tk["words"])
    if r in KELIME:
        tk["words"] = [{"w": w, "start": a, "end": b} for w, a, b in KELIME[r]]
        tk["mouth"] = agiz_kue(tk["words"])
    tk["text"] = metin
    TAKE[r] = tk
D = {r: TAKE[r]["duration"] for r in TAKE}
L = {}


def at(r, t):
    L[r] = fr(t)
    return L[r]


def ws(r, i):
    return R3(L[r] + VF + TAKE[r]["words"][i]["start"])


def we(r, i):
    return R3(L[r] + VF + TAKE[r]["words"][i]["end"])


def ve(r):
    return R3(L[r] + VF + D[r])


def konus(r):
    return {"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]}


# ================================================================== ZAMAN ÇİZELGESİ (her olay bir öncekine bağlı)
T = {}
# SAHNE 1 "Vitrin" · Ece yakın (ilk kare kaydırma anı), üç replik, telefon kameraya döner
T["SW0"] = 0.05
at("V_01", 0.32)
T["SW1"] = R3(ve("V_01") + 0.26)
at("V_02", T["SW1"] + 0.3)
T["SW2"] = R3(ve("V_02") + 0.2)
at("V_03", T["SW2"] + 0.26)
T["DON1"] = R3(we("V_03", 0) + 0.05)        # "Ooo,"dan sonra telefonu kameraya çevirmeye başlar
T["C1c"] = R3(ve("V_03") - 0.1)             # hareket üstünde kesme -> TELEFON
T["SW3"] = R3(T["C1c"] + 0.7)               # çatı -> sarı araba
T["ISIR"] = R3(T["SW3"] + 0.85)             # Ece dudak ısırır (0,6 sn)
T["ISIR1"] = R3(T["ISIR"] + 0.6)
T["SW4"] = R3(T["ISIR1"] + 0.35)            # -> HALKA (neşe kesilir, cızırtı)
# SAHNE 2 "Daire"
T["C2a"] = R3(T["SW4"] + 1.05)
at("V_04", T["C2a"] + 0.12)
T["C2aT"] = R3(ve("V_04") + 0.1)            # telefon: parmak ucuyla, iğrenerek kaydırır
T["SW5"] = R3(T["C2aT"] + 0.3)              # -> kuyu uzak
T["SW6"] = R3(T["SW5"] + 0.3 + 0.9)         # 0,9 sn ekranda; başparmak otomatik geçer -> çocuk
T["C2c"] = R3(T["SW6"] + 0.3 + 1.0)         # çocuk saçını atar; tepki
at("V_05", T["C2c"] + 0.18)
T["C2d"] = R3(ve("V_05") + 0.15)            # telefon: parmak havada, akış KENDİ kayar
T["OTO"] = R3(T["C2d"] + 0.45)
T["OTO1"] = R3(T["OTO"] + 1.5)
T["C2dR"] = R3(T["OTO1"] + 0.35)            # Ece: iki yavaş göz kırpma, burundan nefes
at("V_06", T["C2dR"] + 1.3)
T["KADIN"] = ws("V_06", 2)                  # vurgu: başparmak sertçe iner
T["C2dT"] = R3(T["KADIN"] - 0.14)
# SAHNE 3 "Parmak" (gerçek korku)
T["SUS"] = R3(we("V_06", 2) + 0.02)         # ses vakumu
T["CEV"] = R3(T["SUS"] + 0.5)               # baş kesik kesik üç adımda yana
T["SU"] = R3(T["SUS"] + 2.0)                # cam su olur
T["ELC"] = R3(T["SU"] + 0.55)               # parmak uçları camdan çıkar
T["DONUK"] = R3(T["SU"] + 1.35)             # ara kesme: Ece donmuş (0,6 sn)
T["DONUK1"] = R3(T["DONUK"] + 0.6)
T["C3c"] = R3(T["SU"] + 3.05)               # ekstrem yakın: parmak
T["KAV"] = R3(T["C3c"] + 0.15)
T["KAV1"] = R3(T["KAV"] + 1.05)
T["GOZ"] = R3(T["KAV1"] + 0.25)             # tek göz (12 kare)
T["GOZ1"] = R3(T["GOZ"] + 0.4)
T["C3d"] = T["GOZ1"]
at("P_01", T["C3d"] - 0.1)
T["LAN"] = ws("P_01", 0)
T["CEK"] = R3(T["LAN"] + 0.08)              # parmak çekilir (6-10 kare)
T["C3dT"] = R3(ve("P_01") + 0.05)           # telefon: el boşluğu yoklar
T["SIL"] = R3(T["C3dT"] + 1.0)              # Ece parmağını yeleğine siler (iki kez)
# SAHNE 4 "Kaydırma" (ters köşe 1)
T["C4a"] = R3(T["SIL"] + 1.05)              # iki elle tutar, dişini sıkar
T["C4aT"] = R3(T["C4a"] + 0.65)
T["SERT"] = R3(T["C4aT"] + 0.12)            # sert kaydırma
T["SIKIS"] = R3(T["SERT"] + 0.4)            # parmaklar üst kenarda sıkışır
at("P_03", T["SIKIS"] - 1.2 + 0.05)         # "hıkk" sesi sıkışmanın üstüne
T["SILK"] = R3(we("P_03", 0) + 0.05)        # parmaklarını silkeler, geri çeker
T["C4b"] = R3(T["SILK"] + 0.75)             # sürünme (yürüyen bant)
T["C4bR"] = R3(T["C4b"] + 1.3)              # Ece zorlanarak sürükler (0,8)
T["C4bT"] = R3(T["C4bR"] + 0.8)
T["ASIL"] = R3(T["C4bT"] + 0.75)            # sınıra varır: üst gövdesi asılı
at("P_02", T["ASIL"] + 0.45)
HIT = [ws("P_02", i) for i in range(4)]
C4c = [(R3(HIT[0] - 0.4), R3(HIT[0] + 0.2)), (R3(HIT[1] - 0.3), R3(HIT[1] + 0.1)), (R3(HIT[2] - 0.25), R3(HIT[2] + 0.05)), (R3(HIT[3] - 0.2), R3(HIT[3]))]   # Ece atılır (R) aralıkları
T["C4d"] = R3(we("P_02", 3) + 0.45)          # pes: üfleme
at("P_04", T["C4d"] + 0.9)
T["DINLE"] = we("P_04", 0)                  # kelimeler arasında Ece'ye kes
T["DINLE1"] = R3(ws("P_04", 2) - 0.1)
T["C4e"] = R3(ve("P_04") + 0.15)            # sırıtış
at("P_05", T["C4e"] + 0.35)
T["SAHTE"] = R3(L["P_05"] + VF + 0.2)       # sahte kaydırma (telefon)
T["SAHTE1"] = R3(we("P_05", 0) + 0.12)
T["C4f"] = R3(ve("P_05") + 0.3)             # geri çekiliş
T["KARAR"] = R3(T["C4f"] + 1.2)             # ekran kararır: yansıma
T["TVAC"] = R3(T["KARAR"] + 0.75)           # yansımada TV cızırtıyla açılır
T["TVHALKA"] = R3(T["TVAC"] + 0.6)
# SAHNE 5 "Halka" (gerçek korku 2)
T["C5a"] = R3(T["TVHALKA"] + 0.55)
T["SONDUR"] = [R3(T["C5a"] + 0.5 + 0.38 * i) for i in range(6)]   # floresanlar tek tek söner
T["C5b"] = R3(T["C5a"] + 3.0)               # TV alt kenarı: su birikir, düşer
T["DAMLA"] = [R3(T["C5b"] + d) for d in (0.35, 1.2, 1.85, 2.4, 2.9, 3.35, 3.75, 4.1, 4.4, 4.68, 4.92, 5.15, 5.36, 5.56, 5.75, 5.93, 6.1, 6.26, 6.42, 6.58, 6.74, 6.9, 7.06)]
T["C5c"] = R3(T["C5b"] + 2.0)               # Ece duyar: göz, sonra baş
T["YER"] = R3(T["C5c"] + 1.2)               # üst açı: gölcük + halka yansıması, tilt yukarı
T["YUTKUN"] = R3(T["YER"] + 1.25)
T["C5d"] = R3(T["YUTKUN"] + 0.9)            # alçak açı: çıkış
T["KALCA"] = R3(T["C5d"] + 1.5)             # kalçası tezgâha çarpar
T["BEL"] = R3(T["C5d"] + 3.8)               # beline kadar çıktı, durur
T["KRAK"] = R3(T["BEL"] + 0.55)
# SAHNE 6 "Bel" (ters köşe 2)
T["DUS"] = R3(T["KRAK"] + 0.35)
T["PAT"] = R3(T["DUS"] + 0.42)
at("B_01", T["PAT"] + 0.75)
T["GUL"] = R3(we("B_01", 1) + 0.35)          # Ece: kameraya, bastırılmış gülme
SON = R3(ve("B_01") + 1.5)
for a, b in zip(sorted(L, key=L.get)[:-1], sorted(L, key=L.get)[1:]):
    assert ve(a) <= L[b] + 0.05, ("replik çakışması", a, b, ve(a), L[b])

# ================================================================== AKIŞ (telefon içi videolar)
V = [
    {"tur": "araba", "ad": "@gece.garaj", "yazi": "sabah 7'de bu arabayla çıkmak", "fiyat": "₺14.750.000", "renk": "#d81e1e", "begeni": "84,1B"},   # 0
    {"tur": "villa", "ad": "@bodrum.yasam", "yazi": "sonsuzluk havuzu + gün batımı", "begeni": "67,3B"},                                    # 1
    {"tur": "cati", "ad": "@sehrin.tepesi", "yazi": "42. kat, gece manzarası", "begeni": "128B"},                                           # 2
    {"tur": "araba", "ad": "@hiz.tutkusu", "yazi": "0-100: 2,8 sn", "fiyat": "₺38.900.000", "renk": "#e8b020", "begeni": "212B"},            # 3
    {"tur": "halka", "ad": "@______", "yazi": "", "begeni": "0"},                                                                          # 4
    {"tur": "kuyu", "ad": "@______", "yazi": "", "begeni": "0"},                                                                           # 5 uzak
    {"tur": "cocuk", "ad": "@kerem.balkon", "yazi": "akşam modu", "begeni": "301B"},                                                         # 6
    {"tur": "kuyu", "ad": "@______", "yazi": "", "begeni": "0"},                                                                           # 7 yakın
    {"tur": "dans", "ad": "@minik.dansci", "yazi": "yeni akım #dans", "begeni": "1,2M"},                                                   # 8
    {"tur": "villa", "ad": "@ege.evleri", "yazi": "taş ev, begonvil, deniz", "begeni": "44B"},                                                # 9
    {"tur": "cocuk", "ad": "@kerem.balkon", "yazi": "akşam modu", "begeni": "301B"},                                                         # 10
    {"tur": "araba", "ad": "@gece.garaj", "yazi": "sabah 7'de bu arabayla çıkmak", "fiyat": "₺14.750.000", "renk": "#d81e1e", "begeni": "84,1B"},  # 11
]
# her videonun Ece'nin yüzüne vurduğu ışık rengi (telefon ekranı alttan anahtar ışık)
IR = {0: "#fff0e2", 1: "#e6faf6", 2: "#f0eaff", 3: "#fff5da", 4: "#eef2fa", 5: "#e8eeee", 6: "#ffeedc", 7: "#e6ecec", 8: "#ffeaf4", 9: "#fff6ea", 10: "#ffeedc", 11: "#fff0e2"}


class KF(list):
    def a(self, t, *v):
        self.append([R3(t), *v])
        return self


KAY = KF().a(0, -0.0)
PAR = KF()           # parmak ucu yolu (ekran px)
TEMAS = []
DINLEN = (830, 1560)  # parmağın boştaki yeri (telefonun sağ altında, ekrandan kalkık)
PAR.a(0, 700, 1330)


def kay_git(t, a, b, d, ease="cik"):
    """akış kaydırması: a -> b, d sn; ease cik = hızlı başlar yumuşak durur (gerçek parmak fırlatması)"""
    KAY.a(t, a)
    for u in (0.15, 0.35, 0.6, 0.85):
        w = 1 - (1 - u) ** 3 if ease == "cik" else (u * u * (3 - 2 * u) if ease == "yum" else u)
        KAY.a(t + d * u, R3(a + (b - a) * w))
    KAY.a(t + d, b)


def kaydir(t, a, b, d=0.34, x=640, y0=1270, y1=640, geri=True, sert=1.0):
    """parmak ekrana iner (t-0.18), aşağıdan yukarı sürükler, kalkar; akış a -> b"""
    PAR.a(t - 0.2, x + 60, y0 + 90).a(t - 0.04, x, y0).a(t + d * 0.7, x - 25 * sert, y1).a(t + d * 0.7 + 0.12, x - 20, y1 - 60)
    if geri:
        PAR.a(t + d + 0.35, *DINLEN)
    TEMAS.append([R3(t - 0.04), R3(t + d * 0.7 + 0.04)])
    kay_git(t, a, b, d)


# Sahne 1: ilk kare kaydırmanın sonunda (araba yeni geliyor) — yalnız ışık; telefonda: 0 -> 1 -> 2
KAY.a(0, 0.0)
PAR.a(0.3, *DINLEN)
kaydir(T["SW1"], 0, 1)
kaydir(T["SW2"], 1, 2)
kaydir(T["SW3"], 2, 3)
kaydir(T["SW4"], 3, 4)
# 2a: parmak UCUYLA, iğrenerek (yavaş iner, kısa dokunur, hızlı kaçar)
PAR.a(T["SW5"] - 0.45, 700, 1420).a(T["SW5"] - 0.12, 662, 1300)
kaydir(T["SW5"], 4, 5, d=0.3, x=650, y0=1290, y1=820, geri=False)
PAR.a(T["SW5"] + 0.45, 760, 1500)
# 2b: başparmak otomatik (bakmadan) geçer
PAR.a(T["SW6"] - 0.3, 720, 1420)
kaydir(T["SW6"], 5, 6, d=0.3)
# 2d: parmak havada (dokunmuyor), akış KENDİ kayar: yavaş, ağır, düzgün
PAR.a(T["OTO"] - 0.2, 760, 1440).a(T["OTO1"] + 0.6, 770, 1450)
kay_git(T["OTO"], 6, 7, T["OTO1"] - T["OTO"], ease="yum")
# "kadın": başparmak sertçe iner ve ekranda kalır (donmuş parmak)
PARMAK_DUR = (604, 1262)
PAR.a(T["KADIN"] - 0.16, 700, 1330).a(T["KADIN"], *PARMAK_DUR)
TEMAS.append([R3(T["KADIN"]), R3(T["CEK"] + 0.02)])
PAR.a(T["CEK"], *PARMAK_DUR).a(T["CEK"] + 0.1, 640, 1190).a(T["CEK"] + 0.3, 900, 1700).a(T["C4aT"] - 0.2, 900, 1700)

# Sahne 4a: sert kaydırma; el videoyla üst kenara sürüklenir, sıkışır (lastik gibi biraz geri)
PAR.a(T["SERT"] - 0.12, 660, 1380)
TEMAS.append([R3(T["SERT"] - 0.02), R3(T["SERT"] + 0.36)])
PAR.a(T["SERT"] - 0.02, 650, 1340).a(T["SERT"] + 0.3, 600, 760).a(T["SERT"] + 0.45, 640, 700).a(T["SERT"] + 0.9, *DINLEN)
kay_git(T["SERT"], 7, 7.47, 0.36)
KAY.a(T["SIKIS"] + 0.1, 7.43).a(T["SILK"], 7.43)
# 4b: yürüyen bant: Ece sürekli kısa itişlerle kaydırır, akış onu geri götürür
for i, t in enumerate([T["C4b"] + 0.1, T["C4b"] + 0.75, T["C4bR"] + 0.15, T["C4bT"] + 0.05, T["C4bT"] + 0.45]):
    a0 = 7.43 + 0.055 * i
    PAR.a(t - 0.1, 690, 1330).a(t, 680, 1300)
    TEMAS.append([R3(t), R3(t + 0.26)])
    PAR.a(t + 0.26, 662, 1060).a(t + 0.36, 700, 1120)
    kay_git(t, a0, R3(a0 + 0.055), 0.26, ease="yum")
KAY.a(T["ASIL"], 7.7)
# 4c: dört "Hıaa!": her biri bir öncekinden hızlı ve sert
SW = [HIT[0] + 0.02, HIT[1] + 0.02, HIT[2] + 0.02, HIT[3] + 0.02]
for i, (t, (a, b), d) in enumerate(zip(SW, [(7.7, 8.0), (8.0, 8.62), (9.0, 10.0), (10.0, 11.0)], [0.3, 0.28, 0.24, 0.2])):
    PAR.a(t - 0.14, 690, 1420).a(t - 0.03, 680, 1380)
    TEMAS.append([R3(t - 0.03), R3(t + d * 0.75)])
    PAR.a(t + d * 0.75, 610 - 10 * i, 560).a(t + d + 0.1, 650, 640).a(t + d + 0.45, *DINLEN)
    if i == 1:   # 2. kaydırma yarıda takılır (saç), lastik gibi geri, sonra kopar
        kay_git(t, a, b, d)
        KAY.a(t + d + 0.25, 8.3)
        T["SACKOP"] = R3(t + d + 0.75)
        kay_git(T["SACKOP"], 8.3, 9.0, 0.22)
    else:
        kay_git(t, a, b, d)
# 4e: sahte kaydırma: başparmak ekranın üstünde yavaşça kalkar, havada durur (dokunmaz)
PAR.a(T["SAHTE"] - 0.1, *DINLEN).a(T["SAHTE"] + 0.35, 690, 1250).a(T["SAHTE1"], 690, 1240).a(T["SAHTE1"] + 0.5, 700, 1260).a(T["C4f"], 760, 1400).a(SON, *DINLEN)
PAR.sort(key=lambda k: k[0])
KAY.sort(key=lambda k: k[0])

# video içi anahtarlar
V[5]["yak"] = [[0, 0.1], [T["SW5"], 0.12], [T["SW6"] + 0.3, 0.3]]
V[5]["egik"] = [[0, 12]]
V[6]["egik"] = [[0, -4]]
V[6]["goz"] = [[0, 0], [T["SW6"] + 0.9, 0], [T["SW6"] + 0.95, 1], [T["SW6"] + 1.05, 0]]
V[7]["yak"] = [[0, 0.62], [T["OTO"], 0.62], [T["SUS"], 0.8]]
# 3a: donar; baş kesik kesik üç adımda yana (her adım 2 kare)
eg = [[0, 8]]
for i, t in enumerate([T["CEV"], T["CEV"] + 0.45, T["CEV"] + 0.8]):
    eg += [[R3(t), 8 + 9 * i], [R3(t + 0.066), 8 + 9 * (i + 1)]]
V[7]["egik"] = eg
V[7]["don"] = [[0, 0], [T["SUS"], 1], [T["C4b"] - 0.01, 1], [T["C4b"], 0]]
V[7]["goz"] = [[0, 0], [T["GOZ"], 0], [T["GOZ"] + 0.03, 1], [T["GOZ1"] - 0.03, 1], [T["GOZ1"], 0]]
V[7]["bozul"] = [[0, 0], [T["SUS"], 0.15], [T["SU"], 0.35], [T["C3d"], 0.1]]
V[7]["kol"] = [[0, 0.04], [T["SU"] - 0.3, 0.04], [T["ELC"], 0.9]]
# 4b: sürünme (dirsekleri üstünde, ekrana doğru büyür; çene ve sıkılmış dişler)
V[7]["sur"] = [[0, 0], [T["C4b"] - 0.01, 0], [T["C4b"], 1]]
V[7]["surYak"] = [[0, 0], [T["C4b"], 0.1], [T["ASIL"], 1]]
V[7]["cene"] = [[0, 0], [T["C4bR"], 0], [T["C4bT"], 0.7]]
V[7]["dis"] = [[0, 0], [T["C4bR"], 0], [T["C4bT"], 1]]
V[7]["sacDag"] = [[0, 0], [T["C4b"], 0.3], [T["ASIL"], 0.6]]
# 4c: çocuk videosunda asılı Samara'yı göz ucuyla görür, gülüşü donar, kayarak çıkar
# (komşu videoya sarkan bacak denendi: asılı gövdenin arkasında okunmuyordu, çıkarıldı)
V[10]["bak"] = [[0, 0], [SW[2] + 0.5, 0], [SW[2] + 0.62, 1]]
V[10]["kac"] = [[0, 0], [SW[2] + 0.85, 0], [SW[2] + 1.25, 1]]
V[11]["alarm"] = [[0, 0], [SW[3] + 0.32, 0], [SW[3] + 0.33, 1], [SW[3] + 1.25, 1], [SW[3] + 1.26, 0]]
for v in V:
    for k, x in list(v.items()):
        if isinstance(x, list):
            v[k] = [[R3(a[0]), *a[1:]] for a in x]

# ================================================================== TELEFONDAN ÇIKAN KIZ (telkiz2d)
EL0 = (215, 1160)   # camdaki çıkış noktası (telefon yerel)
kiz = {"kavraU": 236}
el = KF()
el.a(0, *EL0, 200, 36, 0).a(T["ELC"], *EL0, 200, 36, 0)
# kesik kesik çıkış (2-3 kare tutar, sonra atlar): parmak uçları -> el -> bilek
for i, (dt, c) in enumerate([(0.0, 0.0), (0.25, 0.14), (0.5, 0.16), (0.62, 0.3), (0.95, 0.33), (1.1, 0.5), (1.45, 0.52), (1.6, 0.66), (2.0, 0.7)]):
    el.a(T["ELC"] + dt, *EL0, 200, 36, c)
    el.a(T["ELC"] + dt + 0.066, *EL0, 200, 36, c)
# "Lan!": parmak çekilince el dışarıda kalır, boşluğu yoklar (parmağın bırakıldığı yere uzanır)
el.a(T["KAV"], *EL0, 200, 36, 0.72).a(T["CEK"], *EL0, 200, 36, 0.95).a(T["CEK"] + 0.3, *EL0, 205, 30, 1.0).a(T["C4aT"], 215, 1100, 205, 26, 1.0)
# 4a: video kayınca el de sürüklenir: üst kenara çarpar, sıkışır (parmaklar kenara kıvrık), silkeler, geri çekilir
el.a(T["SERT"], 215, 1100, 205, 26, 1).a(T["SERT"] + 0.36, 300, 40, 215, 0, 1).a(T["SIKIS"] + 0.1, 300, 58, 215, 0, 1)
el.a(T["SILK"], 300, 58, 215, 0, 1).a(T["SILK"] + 0.45, 320, 220, 200, 20, 0.85).a(T["C4b"] - 0.05, 320, 260, 200, 20, 0)
kiz["el"] = el
kiz["elPoz"] = [[0, 0], [T["CEK"] + 0.15, 1], [T["SERT"] + 0.3, 2], [T["SILK"], 3], [T["C4b"], 0]]
kiz["kizar"] = [[0, 0], [T["SIKIS"], 0], [T["SIKIS"] + 0.5, 0.6], [T["C4d"], 0.9], [SON, 0.9]]
# kavrama: parmak parmak, kesik (her parmak 2 kare atlar); "Lan!"da bırakır
kv = KF().a(0, 0).a(T["KAV"], 0)
for i, c in enumerate([0.12, 0.3, 0.48, 0.66, 0.84, 1.0]):
    kv.a(T["KAV"] + 0.15 * i + 0.1, R3(c - 0.18) if i else 0).a(T["KAV"] + 0.15 * i + 0.166, c)
kv.a(T["CEK"], 1).a(T["CEK"] + 0.08, 0)
kiz["kavra"] = [[R3(a), b] for a, b in sorted(dict((k[0], k[1]) for k in kv).items())]
kiz["sacUc"] = [[0, 0], [T["ELC"] + 1.2, 0], [T["ELC"] + 2.1, 0.8], [T["CEK"] + 0.4, 0.9], [T["C4b"], 0]]
# 4c-4f: asılı üst gövde (üst kenardan)
G = [[0, 0], [T["ASIL"] - 0.3, 0], [T["ASIL"], 1], [T["C4f"] + 0.3, 1], [T["C4f"] + 1.0, 0]]
asil = {"g": G, "x": [[0, 300]], "s": [[0, 13.5]],
        # sınıra varırken aşağıdan yukarı çekilir; her kaydırmada yukarı sürüklenir
        "y": [[0, 18], [T["ASIL"] - 0.3, 260], [T["ASIL"], 30], [SW[0], 30], [SW[0] + 0.2, 4], [SW[0] + 0.5, 14], [SW[1] + 0.15, 0], [T["SACKOP"], 0], [T["SACKOP"] + 0.15, 16], [SON, 16]],
        "kivR": [[0, 0.6], [SW[0], 0.6], [SW[0] + 0.15, 1.0]], "kivL": [[0, 0.3], [SW[0], 0.3], [SW[0] + 0.15, 1.0]],
        "bas": [[0, 0], [T["C4d"], 0], [T["C4d"] + 0.35, 0.8], [T["C4e"] + 0.9, 0.8], [T["C4f"], 0.3]],
        "cene": [[0, 0.6], [T["C4d"], 0.7], [T["C4d"] + 0.3, 1]],
        "dis": [[0, 1], [T["C4d"], 1], [T["C4d"] + 0.2, 0]],
        "sacDag": [[0, 0.5], [SW[1], 0.5], [SW[1] + 0.3, 0.9], [T["C4d"], 1]],
        "ufle": [[0, 0], [T["C4d"] + 0.15, 0], [T["C4d"] + 0.4, 1], [L["P_04"] - 0.05, 1], [L["P_04"] + 0.2, 0]],
        "siper": [[0, 0], [T["SAHTE"] + 0.25, 0], [T["SAHTE"] + 0.4, 1], [T["C4f"] - 0.2, 1], [T["C4f"] + 0.2, 0]],
        "gerL": [[0, 0], [T["C4f"], 0], [T["C4f"] + 0.5, 1]], "gerR": [[0, 0], [T["C4f"] + 0.1, 0], [T["C4f"] + 0.6, 1]],
        "damla": [[0, 1]], "govdeSon": [[0, 62]]}
kiz["asil"] = {k: [[R3(a[0]), *a[1:]] for a in v] for k, v in asil.items()}
kiz["konus"] = [konus("P_04")]
# 2. kaydırma: bir tutam saç önceki videoda kalır, lastik gibi gerilir, "pıt" diye kopar
kiz["sacGer"] = [[0, 0, 0], [SW[1] + 0.05, 0, 0], [SW[1] + 0.28, 760, 0], [T["SACKOP"], 520, 0], [T["SACKOP"] + 0.02, 520, 0.4], [T["SACKOP"] + 0.25, 520, 1]]
kiz["sacGer"] = [[R3(a), b, c] for a, b, c in kiz["sacGer"]]
# kullanıcı metni "saçı bacağı falan sıkışır": 3. kaydırmada bacağı ekranın alt kenarına takılır; her kaydırmada gerilir
kiz["bacakSik"] = [[R3(a), b, c] for a, b, c in [[0, 0, 0], [SW[2] + 0.04, 0, 0], [SW[2] + 0.16, 1, 1], [SW[2] + 0.55, 1, 0.15], [SW[3] + 0.02, 1, 0.15],
                                                 [SW[3] + 0.14, 1, 1], [SW[3] + 0.6, 1, 0.25], [T["C4f"] + 0.2, 1, 0.25], [T["C4f"] + 0.5, 1, 1], [T["C4f"] + 0.7, 0, 0]]]
kiz["bacakSikX"] = 0.11

# su: cam su yüzeyine döner; halkalar parmak uçlarının çıktığı yerden ve parmaktan
SU = [[0, 0], [T["SU"], 0], [T["SU"] + 0.6, 1], [T["CEK"] + 0.5, 1], [T["C4b"], 0.55], [T["C4f"], 0.55], [T["C4f"] + 0.8, 1], [T["KARAR"] + 0.4, 0.3]]
SUH = [[T["SU"] + 0.2, 300, 640, 0.6], [T["ELC"], EL0[0], EL0[1], 1.0], [T["ELC"] + 0.62, EL0[0], EL0[1], 0.7], [T["ELC"] + 1.1, EL0[0], EL0[1], 0.6],
       [T["KAV"] + 0.1, 330, 820, 0.5], [T["CEK"] + 0.1, 330, 820, 0.9], [T["C4f"] + 0.4, 300, 300, 0.8], [T["C4f"] + 0.9, 300, 600, 0.6]]

TCAM = KF()   # [t, cx, cy, z]


def tcam(t0, t1, a, b):
    TCAM.a(t0, *a).a(t1 - 0.005, *b)


ISLAK = [[0, 0], [T["KAV"] + 0.3, 0], [T["KAV1"], 0.8], [SON, 0.8]]
TEL = {"kurgu": [[0, "telefon"]], "elA": True, "titre": {"telefon": 0.9}, "elTitre": 0.25, "kolRenk": "#c8902a", "telSaat": [[0, "03:00"]],
       "akis": {"kay": [[R3(a), b] for a, b in KAY], "kayDuz": True, "videolar": V,
                "hiz": [[0, 0], [SW[3] + 0.02, 0], [SW[3] + 0.08, 1], [SW[3] + 0.3, 0]]},
       "parmak": [[R3(a), b, c] for a, b, c in PAR], "temas": TEMAS, "oje": "#b0243c", "islak": ISLAK,
       "su": SU, "suHalka": [[R3(a), b, c, d] for a, b, c, d in SUH], "kiz": kiz,
       "flor": [[0, 1], [T["CEV"] + 0.7, 1], [T["CEV"] + 0.74, 0.25], [T["CEV"] + 0.8, 1], [T["CEV"] + 0.86, 0.4], [T["CEV"] + 0.95, 1]],
       "karart": [[0, 0], [T["SUS"], 0], [T["SUS"] + 0.6, 0.45], [T["CEK"], 0.45], [T["CEK"] + 0.3, 0.1], [T["C4f"], 0.1], [T["KARAR"], 0.5]],
       "yansima": [[0, 0], [T["KARAR"], 0], [T["KARAR"] + 0.45, 1]], "yansimaTv": [[0, 4], [T["TVAC"], 5], [T["TVHALKA"], 6]],
       "yansimaTvG": [[0, 0], [T["TVAC"], 0], [T["TVAC"] + 0.12, 1]],
       "sars": [[0, 0], [T["SIKIS"], 0], [T["SIKIS"] + 0.02, 0.18], [T["SIKIS"] + 0.25, 0]] + sum([[[R3(t), 0], [R3(t + 0.02), 0.12 + 0.05 * i], [R3(t + 0.22), 0]] for i, t in enumerate(SW)], []),
       "isik": {"film": {"grain": 0.18, "vinyet": 0.5}}}

# ================================================================== ECE (yan)
EX, EZ = 0.36, 1.25
e = {"id": "ece_sivil", "lookEk": {"sivilce": False, "gozAltiYok": True}, "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "sacDagin": [[0, 0.35]]}
e["yerW"] = [[0, EX, EZ, 1.62, 0]]
TEL_Y = -555                                  # telefon göğüs önünde
e["tutL"] = [[0, "telefonArka"]]
e["elL"] = [[0, -26, TEL_Y]]
e["elR"] = [[0, 44, TEL_Y + 40]]
e["elPozR"] = [[0, "isaret"]]
BAKT = (0.03, 0.62, 0.0)                     # gözler telefonda
A(e, "bak", 0, *BAKT)
A(e, "nefes", 0, 1.2)
A(e, "goz", 0, 0)
# ışık: telefon ekranı alttan (renk akıştaki videoya göre), floresan tepeden dolgu; TV arkadan kenar (sahne 5)
IRK = [[0, "#ffeaf4"], [T["SW0"], IR[0]]]
for t, i in [(T["SW1"], 1), (T["SW2"], 2), (T["SW3"], 3), (T["SW4"], 4), (T["SW5"], 5), (T["SW6"], 6), (T["OTO"] + 0.7, 7), (SW[0] + 0.15, 8), (SW[1] + 0.15, 9), (SW[2] + 0.12, 10), (SW[3] + 0.1, 11)]:
    IRK.append([R3(t + 0.06), IR[i]])
IRK.append([T["KARAR"], "#dfe6f4"])
e["isikRenk"] = IRK
e["isik"] = {"anahtar": {"aci": 100, "renk": "#ffffff", "golge": "#3a3e58", "yumusak": 0.9, "genis": 1.15,
                         "guc": [[0, 0.55], [T["SW4"], 0.55], [T["SW4"] + 0.1, 0.42], [T["SW5"], 0.48], [T["SUS"], 0.6], [T["C4f"], 0.55], [T["KARAR"], 0.55], [T["KARAR"] + 0.5, 0.1]]},
             "dolgu": [[0, 0.5], [T["SUS"], 0.5], [T["SUS"] + 0.3, 0.22], [T["CEK"], 0.22], [T["CEK"] + 0.4, 0.45], [T["C5a"], 0.45], [T["SONDUR"][5], 0.12], [T["GUL"], 0.12], [T["GUL"] + 0.4, 0.35]],
             "kenar": {"aci": -100, "renk": "#bcd4ff", "guc": [[0, 0.12], [T["TVAC"], 0.12], [T["C5a"] + 0.2, 0.35], [T["SONDUR"][5], 0.75], [T["DUS"], 0.75]]},
             "hacim": 0.35, "ortam": "#dfe2ea"}

# --- Sahne 1: uzman edası -> hayal -> şaşkın sevinç, telefonu kameraya çevirir
A(e, "duygu", 0, "mutlu")
A(e, "duygu", L["V_01"] + 0.1, "alayci")          # dudak büzer, kaş kalkar (uzman)
A(e, "tilt", 0, 2); A(e, "tilt", L["V_01"] + 0.3, 5)
A(e, "duygu", T["SW1"] + 0.15, "mutlu")
A(e, "tilt", L["V_02"], 5); A(e, "tilt", L["V_02"] + 0.6, 11)   # başını yana eğer, hayal kurar
A(e, "bak", L["V_02"] + 0.5, 0.12, 0.5, 0.05)
A(e, "duygu", T["SW2"] + 0.12, "saskin")          # gözler açılır
A(e, "gozSok", 0, 0); A(e, "gozSok", T["SW2"] + 0.15, 0.4); A(e, "gozSok", T["SW2"] + 0.6, 0.1)
A(e, "tilt", T["SW2"], 11); A(e, "tilt", T["SW2"] + 0.3, 2)
A(e, "egil", 0, 3); A(e, "egil", T["SW2"] + 0.1, 3); A(e, "egil", T["SW2"] + 0.35, -4)   # geri çekilir
A(e, "duygu", we("V_03", 0), "gulen")
A(e, "bak", T["SW2"] + 0.1, *BAKT)
# 1b: "gösterme" jesti: telefonu kameraya çevirir (sol el öne-yukarı), gözler kameraya
A(e, "elL", T["DON1"], -26, TEL_Y); A(e, "elL", T["DON1"] + 0.35, 0, -610); A(e, "elL", T["C1c"] + 0.2, 0, -610)
A(e, "tutL", T["DON1"] + 0.18, "telefon")
A(e, "bak", T["DON1"] + 0.1, 0.0, 0.1, 0.0)
A(e, "elL", T["C1c"] + 0.45, -26, TEL_Y); A(e, "tutL", T["C1c"] + 0.4, "telefonArka")
A(e, "bak", T["C1c"] + 0.4, *BAKT)
A(e, "egil", T["C1c"], 2)
# dudak ısırma (0,6 sn): sarı araba
A(e, "duygu", T["ISIR"] + 0.08, "mahcup"); A(e, "duygu", T["ISIR1"] - 0.02, "mutlu")   # mahcup = alt dudağı ısırır (ağız "isir")
A(e, "tilt", T["ISIR"], 6); A(e, "bak", T["ISIR"] + 0.2, 0.08, 0.55, 0.06)
# --- Sahne 2a: tiksinme zinciri: burun -> üst dudak -> telefonu uzaklaştırır -> baş geri
A(e, "duygu", T["SW4"] + 0.3, "supheli")
A(e, "duygu", T["C2a"] + 0.02, "igrenmis")
A(e, "tilt", T["C2a"], 4); A(e, "tilt", T["C2a"] + 0.4, -6)
A(e, "elL", T["C2a"] + 0.25, -26, TEL_Y); A(e, "elL", T["C2a"] + 0.5, -18, TEL_Y + 55)
A(e, "elR", T["C2a"] + 0.25, 44, TEL_Y + 40); A(e, "elR", T["C2a"] + 0.5, 50, TEL_Y + 95)
A(e, "egil", T["C2a"] + 0.4, 2); A(e, "egil", T["C2a"] + 0.75, -6)
A(e, "gozKis", 0, 0, 0); A(e, "gozKis", T["C2a"] + 0.1, 0.35, 0.45); A(e, "gozKis", T["C2aT"], 0, 0)
A(e, "bak", T["C2a"] + 0.4, 0.03, 0.7, 0.0)
A(e, "elL", T["C2aT"] + 0.6, -26, TEL_Y); A(e, "elR", T["C2aT"] + 0.6, 44, TEL_Y + 40); A(e, "egil", T["C2aT"] + 0.6, 2)
A(e, "duygu", T["SW5"] + 0.3, "notr")
# --- 2c: hafif âşık: dudak ısırma, saçını kulağının arkasına atar, telefonu yüzüne yaklaştırır, ağırlık tek ayakta
A(e, "duygu", T["SW6"] + 0.4, "utangac")
A(e, "duygu", T["C2c"] + 0.05, "mahcup"); A(e, "duygu", L["V_05"] + 0.02, "utangac")
A(e, "duygu", L["V_05"] + 0.5, "mutlu")
A(e, "elR", L["V_05"] + 0.4, 44, TEL_Y + 40); A(e, "elPozR", L["V_05"] + 0.45, "rahat")
A(e, "elR", L["V_05"] + 0.75, 112, -690); A(e, "elR", L["V_05"] + 1.0, 118, -700)   # saç kulak arkasına
A(e, "sacDagin", L["V_05"] + 0.75, 0.35); A(e, "sacDagin", L["V_05"] + 1.0, 0.15)
A(e, "elR", L["V_05"] + 1.4, 44, TEL_Y + 40); A(e, "elPozR", L["V_05"] + 1.4, "isaret")
A(e, "elL", L["V_05"] + 0.9, -26, TEL_Y); A(e, "elL", L["V_05"] + 1.6, -22, TEL_Y - 45)   # telefon yüze yaklaşır
A(e, "tilt", L["V_05"], 3); A(e, "tilt", L["V_05"] + 0.6, 9)
A(e, "bak", L["V_05"] + 1.5, 0.03, 0.5, 0.0)
# --- 2d: iki yavaş göz kırpma, burundan derin nefes, "Yeter be kadın!" (bıkkın öfke)
A(e, "duygu", T["C2dR"] - 0.1, "notr")
A(e, "elL", T["C2dR"], -22, TEL_Y - 45)
for gt in (T["C2dR"] + 0.2, T["C2dR"] + 0.75):
    A(e, "goz", gt, 0); A(e, "goz", gt + 0.12, 1); A(e, "goz", gt + 0.3, 1); A(e, "goz", gt + 0.42, 0)
A(e, "nefes", T["C2dR"] + 0.9, 1.2); A(e, "nefes", T["C2dR"] + 1.15, 4.0); A(e, "nefes", L["V_06"], 1.5)
A(e, "duygu", T["C2dR"] + 0.6, "yorgun")
A(e, "duygu", L["V_06"] + 0.02, "ofkeli")
A(e, "tilt", L["V_06"], 2); A(e, "egil", L["V_06"], 1); A(e, "egil", T["KADIN"], 5)
A(e, "elR", T["KADIN"] - 0.2, 50, TEL_Y - 20); A(e, "elR", T["KADIN"], 30, TEL_Y - 35)
# --- 3: donar; parmak ekranda, yüzü suyun dalgalı ışığında
A(e, "duygu", T["SUS"] + 0.3, "supheli"); A(e, "duygu", T["SU"] + 0.4, "korkmus")
A(e, "nefes", T["SUS"] + 0.5, 0.3); A(e, "gozSok", T["SU"] + 0.5, 0.5); A(e, "gozSok", T["DONUK"], 0.75)
A(e, "egil", T["SU"], 4); A(e, "egil", T["DONUK1"], 6)
# --- 3d: "Lan!": gözler fal taşı (0-2 kare), omuz/baş geri (3-6), kol geri (6-10)
w0 = T["LAN"]
A(e, "duygu", w0 - 0.07, "dehset"); A(e, "gozSok", w0 - 0.1, 0.75); A(e, "gozSok", w0 - 0.04, 1.0)
A(e, "egil", w0 + 0.02, 6); A(e, "egil", w0 + 0.18, -9); A(e, "tilt", w0 + 0.02, 2); A(e, "tilt", w0 + 0.18, -5)
A(e, "elR", w0 + 0.1, 30, TEL_Y - 35); A(e, "elR", w0 + 0.33, 150, -430)
A(e, "elL", w0 + 0.1, -22, TEL_Y - 45); A(e, "elL", w0 + 0.33, -30, TEL_Y + 40)
A(e, "nefes", w0 - 0.25, 4.6); A(e, "nefes", w0 + 0.6, 3.0)
A(e, "bak", w0 + 0.1, 0.03, 0.6, 0.0)
# ıslak parmağını iğrenerek yeleğine siler, iki kez
A(e, "duygu", T["SIL"] - 0.1, "igrenmis"); A(e, "gozSok", T["SIL"], 0.2)
for i in range(2):
    s0 = T["SIL"] + 0.12 + 0.36 * i
    A(e, "elR", s0, 70, -600); A(e, "elR", s0 + 0.2, 64, -470)
A(e, "egil", T["SIL"], -4); A(e, "egil", T["SIL"] + 0.5, -1)
A(e, "bak", T["SIL"] + 0.1, 0.1, 0.75, 0.15)
# --- 4a: iki elle tutar, dişini sıkar (savaş modu)
A(e, "duygu", T["C4a"], "kararli")
A(e, "elR", T["C4a"], 64, -470); A(e, "elR", T["C4a"] + 0.25, 30, TEL_Y + 10); A(e, "elPozR", T["C4a"] + 0.2, "tut")
A(e, "elL", T["C4a"], -30, TEL_Y + 40); A(e, "elL", T["C4a"] + 0.25, -30, TEL_Y)
A(e, "bak", T["C4a"] + 0.1, *BAKT); A(e, "egil", T["C4a"] + 0.2, 6)
A(e, "gozKis", T["C4a"] + 0.15, 0.35, 0.35)
A(e, "cene", 0, 0)
# 4b: zorlanır
A(e, "duygu", T["C4bR"], "ofkeli"); A(e, "egil", T["C4bR"], 7); A(e, "egil", T["C4bR"] + 0.4, 9); A(e, "tilt", T["C4bR"], -3)
# 4c: her "Hıaa!"da omuz ileri atılır, saç dağılır
for i, (a, b) in enumerate(C4c):
    h = HIT[i]
    A(e, "egil", h - 0.12, 4); A(e, "egil", h + 0.02, 8 + 0.7 * i); A(e, "egil", h + 0.3, 6)   # 3-4° öne atılım (13° baş kadrajdan çıkıyordu)
    A(e, "tilt", h + 0.02, -1.5 if i % 2 == 0 else -4)   # pozitif tilt tüm gövdeyi sağa yatırıyor, yakında baş kadrajdan çıkar
    A(e, "sacDagin", h + 0.05, 0.35 + 0.15 * (i + 1))
A(e, "gozKis", HIT[0] - 0.1, 0.5, 0.5); A(e, "gozKis", HIT[3] + 0.2, 0.6, 0.6)
# 4d: dinler (Samara "yeter..."): kaşlar kalkar, sonra yavaş yavaş keyiflenir
A(e, "gozKis", T["C4d"], 0.1, 0.1); A(e, "egil", T["C4d"], 3)
A(e, "duygu", T["C4d"] + 0.2, "saskin"); A(e, "duygu", T["DINLE"] + 0.45, "supheli")
A(e, "tilt", T["DINLE"], 0); A(e, "tilt", T["DINLE"] + 0.6, 6)
# 4e: kötü kız sırıtışı: tek dudak köşesi, tek kaş; burundan kıkırdar; "Sürtük seni!"
A(e, "duygu", T["C4e"], "alayci")
# NOT: rig "sirit" B9'un kulaklara uzanan canavar gülüşüdür, sırıtma DEĞİL; tek köşe sırıtma = duygu "alayci"
A(e, "gozKis", T["C4e"], 0.2, 0.45)
A(e, "tilt", T["C4e"], 6); A(e, "tilt", T["C4e"] + 0.4, 10)
A(e, "bak", T["C4e"] + 0.1, 0.18, 0.6, 0.12)      # göz ucuyla süzer
e["kikir"] = [[R3(L["P_05"] + VF), we("P_05", 0)]]
e["konus"] = [konus(r) for r in ("V_01", "V_02", "V_03", "V_04", "V_05", "V_06", "P_01", "P_02", "P_05")]
A(e, "egil", L["P_05"] + 0.2, 4); A(e, "egil", L["P_05"] + 0.5, 6); A(e, "egil", L["P_05"] + 0.8, 4); A(e, "egil", L["P_05"] + 1.1, 6)
# 4f: telefonu indirir (ekran karardı); önüne bakar
A(e, "elL", T["C4f"] + 0.6, -30, TEL_Y); A(e, "elL", T["KARAR"] + 0.6, -40, -470)
A(e, "elR", T["C4f"] + 0.6, 30, TEL_Y + 10); A(e, "elR", T["KARAR"] + 0.6, 120, -430); A(e, "elPozR", T["KARAR"] + 0.5, "rahat")
A(e, "duygu", T["KARAR"], "mutlu"); A(e, "bak", T["KARAR"] + 0.4, 0.0, 0.3, 0.0)
A(e, "egil", T["KARAR"], 2); A(e, "tilt", T["KARAR"], 3)
# --- 5a: floresanlar sönerken: önce fark etmez, son ışık sönünce kıpırdamaz, nefesi yavaşlar
A(e, "duygu", T["SONDUR"][3], "supheli"); A(e, "bak", T["SONDUR"][4], -0.15, 0.1, 0.0)
A(e, "nefes", T["SONDUR"][5], 0.8)
# --- 5c: önce gözler yana kayar (baş gelmez), sonra yere, sonra iz boyunca yukarı; yutkunur
A(e, "duygu", T["C5c"], "korkmus")
H.don(e, T["C5c"] + 0.25, (-0.15, 0.1, 0.0), (-0.75, 0.05, 0.0), sure=0.05)        # yalnız göz
H.don(e, T["C5c"] + 0.85, (-0.75, 0.05, 0.0), (-0.5, 0.85, -0.45), sure=0.35)      # baş yere (arkaya-aşağı)
A(e, "bak", T["YER"] + 0.1, -0.5, 0.85, -0.45)
H.don(e, T["YER"] + 0.4, (-0.5, 0.85, -0.45), (-0.55, -0.7, -0.6), sure=0.7)       # iz boyunca yukarı (TV)
A(e, "yutkun", 0, 0); A(e, "yutkun", T["YUTKUN"] + 0.25, 0); A(e, "yutkun", T["YUTKUN"] + 0.55, 1); A(e, "yutkun", T["YUTKUN"] + 0.6, 0)
A(e, "gozSok", T["C5c"], 0.3); A(e, "gozSok", T["YUTKUN"], 0.7)
A(e, "nefes", T["YUTKUN"], 0.3)
# --- 5d: arkasını döner (kesmede), TV'ye bakar; geri geri tezgâha (kalçası çarpar), telefonu göğsüne bastırır
e["sirt"] = [[0, 0], [T["C5d"] - 0.01, 0], [T["C5d"], 1], [T["GUL"] - 0.01, 1], [T["GUL"], 0]]
A(e, "bak", T["C5d"], 0.0, -0.75, 0.0)
e["yerW"] = [[0, EX, EZ, 1.62, 0], [T["C5d"] + 0.3, EX, EZ, 1.62, 0], [T["KALCA"] - 0.05, EX + 0.02, 0.82, 1.62, 0], [T["KALCA"] + 0.08, EX + 0.02, 0.86, 1.62, 0], [SON, EX + 0.02, 0.86, 1.62, 0]]
A(e, "egil", T["C5d"], -2); A(e, "egil", T["KALCA"], -8); A(e, "egil", T["KALCA"] + 0.15, -4)
# sırt görünüşünde eller gövdenin önünde olamaz (telefon sırtın üstünde çiziliyordu): kollar yanlarda, telefon kalça hizasında;
# tezgâha çarpınca sağ el geriye, tezgâh kenarına gider
A(e, "elL", T["C5d"] + 0.4, -95, -455); A(e, "elL", T["C5d"] + 0.9, -120, -430)
A(e, "elR", T["C5d"] + 0.5, 120, -430); A(e, "elR", T["KALCA"] + 0.1, 150, -390)
A(e, "nefes", T["C5d"], 0.2); A(e, "nefes", T["KALCA"], 4.2); A(e, "nefes", T["KALCA"] + 0.4, 0.2)
A(e, "egil", T["PAT"] - 0.02, -4); A(e, "egil", T["PAT"] + 0.06, -11); A(e, "egil", T["PAT"] + 0.4, -6)   # düşüşte irkilir
# --- 6b: kameraya döner (kesmede): bastırılmış gülme, dudaklarını sıkar, eli ağzına, omuzları sarsılır
A(e, "duygu", T["GUL"], "zorGulumse"); A(e, "bak", T["GUL"], -0.35, 0.55, -0.2)
H.don(e, T["GUL"] + 0.7, (-0.35, 0.55, -0.2), (0.0, 0.05, 0.0), sure=0.3)          # aşağıdan (Samara) kameraya
A(e, "elL", T["GUL"], -120, -430); A(e, "elR", T["GUL"], 150, -390)
A(e, "elL", T["GUL"] + 0.35, -30, TEL_Y + 40)        # dönünce telefonu yine göğsüne kaldırır
A(e, "elR", T["GUL"] + 0.9, 150, -520); A(e, "elR", T["GUL"] + 1.25, 25, -680); A(e, "elPozR", T["GUL"] + 1.0, "rahat")
A(e, "duygu", T["GUL"] + 1.25, "gulen")
for i in range(int((SON - T["GUL"] - 1.25) / 0.15)):
    A(e, "egil", T["GUL"] + 1.3 + i * 0.15, 3 + (2.2 if i % 2 else -0.4))
A(e, "nefes", T["GUL"] + 1.2, 4.0)
A(e, "gozKis", T["GUL"] + 1.2, 0.5, 0.5)
H.bitir(e)

# ================================================================== MARKET (yan) kamerası ve kurgu
YK = KF()   # [t, x, y, z, hx, hy, hz, f, roll]


def kcek(t0, t1, a, b):
    YK.a(t0, *a).a(t1 - 0.005, *b)


def yakin(f0=1780, f1=1840, x=0.52, y=1.43, hy=1.4, roll=0, hz=None):
    hz = EZ if hz is None else hz
    return (x, y, 0.08, EX, hy, hz, f0, roll), (x - 0.01, y, 0.12, EX, hy, hz, f1, roll)


SHOTS = []   # (t0, görünüm, ad)


def kes(t, g, ad):
    SHOTS.append((R3(t), g, ad))


# Sahne 1
kes(0, "M", "1a yakın"); kcek(0, T["C1c"], *yakin(1700, 1850))
kes(T["C1c"], "T", "1c akış"); tcam(T["C1c"], T["ISIR"], (540, 960, 1.04), (540, 950, 1.0))
kes(T["ISIR"], "M", "dudak ısırma"); kcek(T["ISIR"], T["ISIR1"], *yakin(2300, 2380, hy=1.47))
kes(T["ISIR1"], "T", "halka gelir"); tcam(T["ISIR1"], T["C2a"], (540, 950, 1.0), (540, 930, 1.06))
# Sahne 2
kes(T["C2a"], "M", "2a tiksinme"); kcek(T["C2a"], T["C2aT"], *yakin(1900, 1940, x=0.47))
kes(T["C2aT"], "T", "2a-2b uçla geçer, kuyu uzak"); tcam(T["C2aT"], T["C2c"], (540, 960, 1.0), (540, 960, 1.02))
kes(T["C2c"], "M", "2c hafif âşık"); kcek(T["C2c"], T["C2d"], *yakin(1750, 1800, x=0.55, roll=-1))
kes(T["C2d"], "T", "2d kendi kayar"); tcam(T["C2d"], T["C2dR"], (540, 960, 1.0), (540, 900, 1.14))
kes(T["C2dR"], "M", "2d bıkkın"); kcek(T["C2dR"], T["C2dT"], (EX, 1.46, 0.12, EX, 1.43, EZ, 2000, 0), (EX, 1.46, 0.14, EX, 1.43, EZ, 2040, 0))   # tam önden deadpan
kes(T["C2dT"], "T", "parmak iner + sessizlik"); tcam(T["C2dT"], T["SU"], (540, 960, 1.0), (548, 990, 1.1))
# Sahne 3
kes(T["SU"], "T", "3b cam su olur"); tcam(T["SU"], T["DONUK"], (548, 990, 1.1), (520, 1060, 1.2))
kes(T["DONUK"], "M", "3b Ece donmuş"); kcek(T["DONUK"], T["DONUK1"], *yakin(2350, 2420, hy=1.47, x=0.45))
kes(T["DONUK1"], "T", "3b el çıkar"); tcam(T["DONUK1"], T["C3c"], (515, 1070, 1.22), (500, 1090, 1.3))
kes(T["C3c"], "T", "3c parmak ekstrem"); tcam(T["C3c"], T["GOZ"], (590, 1225, 2.1), (595, 1230, 2.3))
kes(T["GOZ"], "T", "3c tek göz"); tcam(T["GOZ"], T["GOZ1"], (668, 1118, 3.4), (669, 1114, 3.75))
kes(T["C3d"], "M", "3d Lan"); kcek(T["C3d"], T["C3dT"], *yakin(1650, 1600, roll=1))
kes(T["C3dT"], "T", "3d el yoklar"); tcam(T["C3dT"], T["SIL"], (540, 1000, 1.08), (540, 1000, 1.1))
kes(T["SIL"], "M", "3d siler"); kcek(T["SIL"], T["C4aT"], *yakin(1550, 1580, x=0.6, hy=1.32))
# Sahne 4
kes(T["C4aT"], "T", "4a sıkışır"); tcam(T["C4aT"], T["C4b"], (540, 960, 1.0), (540, 900, 1.06))
kes(T["C4b"], "T", "4b sürünür"); tcam(T["C4b"], T["C4bR"], (540, 1000, 1.0), (540, 1000, 1.06))
kes(T["C4bR"], "M", "4b zorlanır"); kcek(T["C4bR"], T["C4bT"], *yakin(2100, 2200, hy=1.45))
kes(T["C4bT"], "T", "4b sınıra varır"); tcam(T["C4bT"], C4c[0][0], (540, 960, 1.06), (540, 940, 1.1))
for i, (a, b) in enumerate(C4c):
    kes(a, "M", f"4c Hıaa {i + 1}")
    kcek(a, b, (0.5 - 0.03 * i, 1.4, 0.1, EX + 0.03, 1.41, EZ, 1750 + 100 * i, -2), (0.5 - 0.03 * i, 1.4, 0.16, EX + 0.03, 1.41, EZ, 1800 + 100 * i, -2))
    son = C4c[i + 1][0] if i < 3 else T["C4d"] + 0.9
    # sonuç planları sıkışmayı gösterir: 2. kaydırma -> üst kenarda gerilen saç; 3. -> alt kenara takılan bacak; 4. -> bacak + alarm
    hedef = [(540, 960, 1.02), (520, 640, 1.42), (440, 1250, 1.4), (470, 1150, 1.22)][i]
    kes(b, "T", f"4c sonuç {i + 1}"); tcam(b, son, (540, 960, 1.0), hedef)
kes(T["C4d"] + 0.9, "T", "4d yeter"); tcam(T["C4d"] + 0.9, T["DINLE"], (540, 820, 1.16), (540, 800, 1.2))
kes(T["DINLE"], "M", "4d Ece dinler"); kcek(T["DINLE"], T["DINLE1"], *yakin(1800, 1830))
kes(T["DINLE1"], "T", "4d yeter!"); tcam(T["DINLE1"], T["C4e"], (540, 800, 1.2), (540, 790, 1.24))
kes(T["C4e"], "M", "4e sırıtış"); kcek(T["C4e"], T["SAHTE"], *yakin(1950, 2000, x=0.56))
kes(T["SAHTE"], "T", "4e sahte kaydırma"); tcam(T["SAHTE"], T["SAHTE1"] + 0.1, (540, 960, 1.0), (540, 960, 1.03))
kes(T["SAHTE1"] + 0.1, "M", "4e Sürtük seni"); kcek(T["SAHTE1"] + 0.1, T["C4f"], *yakin(2000, 2080, x=0.56))
kes(T["C4f"], "T", "4f çekiliş + yansıma"); tcam(T["C4f"], T["C5a"], (540, 960, 1.0), (520, 760, 1.18))
# Sahne 5
kes(T["C5a"], "M", "5a geniş"); kcek(T["C5a"], T["C5b"], (0.95, 1.42, -1.05, EX, 1.78, 1.6, 1250, 0), (0.92, 1.42, -0.95, EX, 1.78, 1.6, 1270, 0))
kes(T["C5b"], "M", "5b TV alt kenarı"); kcek(T["C5b"], T["C5c"], (0.55, 1.9, 1.0, 0.36, 2.12, 1.8, 2500, 0), (0.55, 1.9, 1.04, 0.36, 2.12, 1.8, 2600, 0))
kes(T["C5c"], "M", "5c duyar"); kcek(T["C5c"], T["YER"], *yakin(1850, 1950, hy=1.42))
kes(T["YER"], "M", "5c gölcük + tilt"); kcek(T["YER"], T["YUTKUN"], (0.95, 2.1, 0.7, 0.42, 0.0, 1.66, 1300, 0), (0.95, 2.1, 0.7, 0.36, 1.9, 1.8, 1300, 0))
kes(T["YUTKUN"], "M", "5c yutkunur"); kcek(T["YUTKUN"], T["C5d"], *yakin(2200, 2300, hy=1.46, x=0.48))
# 5d: alçak açı; TV ve çıkış kadrajı doldurur (f 1000'de çıkış küçük kalıyordu), belden çıkarken daha da yaklaşır
kes(T["C5d"], "M", "5d alçak açı çıkış"); kcek(T["C5d"], T["KALCA"], (0.62, 1.05, 0.08, 0.36, 2.06, 1.8, 1650, -3), (0.6, 1.05, 0.12, 0.36, 2.06, 1.8, 1780, -3))
kes(T["KALCA"], "M", "5d belden çıkış"); kcek(T["KALCA"], T["DUS"], (0.58, 1.0, 0.14, 0.36, 1.98, 1.8, 1950, -4), (0.57, 1.0, 0.18, 0.36, 1.96, 1.8, 2100, -4))
# Sahne 6
kes(T["PAT"] - 0.05, "M", "6a üst açı düşüş"); kcek(T["PAT"] - 0.05, T["GUL"], (1.05, 2.45, 0.55, 0.45, 0.0, 1.72, 1350, 0), (1.0, 2.38, 0.62, 0.45, 0.0, 1.72, 1420, 0))
kes(T["GUL"], "M", "6b Ece kameraya"); kcek(T["GUL"], SON, *yakin(1750, 1850, x=0.42))
SHOTS.sort()

# ================================================================== TV + su + kız (yan)
SONDUR = T["SONDUR"]
FT = [[0, 1, 1, 1, 1, 1, 1]]
for i, t in enumerate(SONDUR):   # sıra: uzaktakiler önce, Ece'nin tepesindeki en son
    sira = [5, 4, 3, 1, 2, 0][i]
    onceki = FT[-1][1:]
    yeni = list(onceki)
    yeni[sira] = 0
    FT.append([R3(t - 0.06), *onceki])
    FT.append([R3(t - 0.03), *[(0.4 if j == sira else v) for j, v in enumerate(onceki)]])
    FT.append([R3(t), *yeni])
KUYU = {"cik": [[0, 0], [T["C5d"] + 0.3, 0]], "sark": [[0, 0], [T["C5d"] + 1.0, 0], [T["BEL"], 0.6]],
        "goz": [[0, 0]], "dus": [[0, 0], [T["DUS"], 0], [T["DUS"] + 0.12, 0.08], [T["DUS"] + 0.22, 0.08], [T["PAT"], 1]],
        "yer": [0.18, 1.6, 4], "kipir": [[0, 0], [T["PAT"] + 0.3, 0], [T["PAT"] + 0.45, 1], [T["PAT"] + 0.7, 0]],
        "kavrar": [[0, 0], [T["BEL"], 0], [T["BEL"] + 0.3, 1]],
        "belEl": [[0, 0], [ws("B_01", 1) - 0.3, 0], [ws("B_01", 1) + 0.6, 1]], "nefes": [[0, 1]]}
# kesik kesik çıkış: her çıkışta TV parazitlenir
CIK = [(0.0, 0.0), (0.35, 0.1), (0.8, 0.13), (1.0, 0.28), (1.6, 0.31), (1.8, 0.5), (2.4, 0.53), (2.6, 0.72), (3.3, 0.75), (3.5, 0.92)]
CIZ = []
for dt, c in CIK:
    KUYU["cik"].append([R3(T["C5d"] + 0.3 + dt), c])
    KUYU["cik"].append([R3(T["C5d"] + 0.3 + dt + 0.1), c])
    if c > 0:
        CIZ.append([R3(T["C5d"] + 0.3 + dt - 0.03), R3(T["C5d"] + 0.3 + dt + 0.12)])
KUYU = {k: (v if k == "yer" else [[R3(a[0]), *a[1:]] for a in v]) for k, v in KUYU.items()}
DAM = T["DAMLA"]
SU724 = {"kaynak": [0.36, 2.19, 1.72], "yer": [0.36, 1.66], "damlalar": DAM,
         "golcuk": [[0, 0.0], [T["C5b"] + 0.3, 0.0], [DAM[1] + 0.2, 0.08], [T["YER"], 0.32], [T["C5d"], 0.42], [T["PAT"], 0.5], [T["PAT"] + 0.3, 0.75], [SON, 0.78]],
         "iz": [[0, 0.0], [0.4, 0.0], [8.0, 0.12], [T["C5a"], 0.18], [T["C5b"], 0.6], [T["YER"], 1.0]],
         "yansit": [[0, 0], [T["C5b"], 0], [T["C5c"], 1]], "ekran": [0.04, 0.68, 2.215, 2.575, 1.8], "sicra": T["PAT"]}
ORTAK = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK], "kar": {"yan": {"ece": e}},
         "flor": [[0, 1.0], [T["SUS"], 1.0], [T["DONUK"], 0.75], [T["CEK"], 1.0], [T["SONDUR"][5], 1.0], [T["SONDUR"][5] + 0.02, 0.3]],
         "florTek": FT, "saat": [[0, "03:00"]],
         "tvMod": [[0, 4], [T["TVAC"], 5], [T["TVHALKA"], 6], [T["C5d"] + 0.25, 7], [T["BEL"] - 0.4, 8], [T["PAT"] + 0.2, 5]],
         "tvYak": [[0, 0.9]], "tvKar": [[0, 0.75]], "kuyuKiz": KUYU, "su724": SU724,
         "cizir": [[T["DONUK"], R3(T["DONUK"] + 0.25)]] + CIZ + [[T["KRAK"], R3(T["KRAK"] + 0.2)]],
         "sars": [[0, 0], [T["PAT"], 0], [T["PAT"] + 0.02, 0.3], [T["PAT"] + 0.3, 0], [T["KALCA"], 0], [T["KALCA"] + 0.02, 0.08], [T["KALCA"] + 0.2, 0]],
         "titre": {"yan": 1.0}}

# ================================================================== SES (efekt): küresel zaman; kaynak: tools/b18_ses.py (ücretsiz türevler)
E = lambda t, ad, v=0.5, **k: {"name": ad if "/" in ad else f"b17/{ad}", "at": R3(t), "volume": v, **k}
SFX = []
for i, t in enumerate([T["SW0"], T["SW1"], T["SW2"], T["SW3"], T["SW4"], T["SW5"], T["SW6"]]):
    SFX.append(E(t - 0.02, f"tik{i % 3}", 0.45))
    SFX.append(E(t, f"vuh{i % 6}", 0.28))
# akış videolarının mini müzikleri (kaydırınca kesilir)
for t0, t1, ad in [(T["SW0"] + 0.1, T["SW1"], "j_araba"), (T["SW1"] + 0.15, T["SW2"], "j_villa"), (T["SW2"] + 0.15, T["SW3"], "j_cati"), (T["SW3"] + 0.12, T["SW4"], "j_araba2"),
                   (T["SW6"] + 0.15, T["C2d"] + 1.0, "j_cocuk")]:
    d = min(0.7, t1 - t0)
    SFX.append(E(t0, ad, 0.16, sure=R3(d), zarf=[[0, 1], [max(0.0, d - 0.08), 1], [d, 0]]))
SFX.append(E(T["DON1"] + 0.15, "efekt/el_whoosh_kay", 0.35, kirp=0.3, sure=0.6))      # 1b: telefon kameraya
SFX.append(E(T["SW4"] + 0.15, "halka_cizirti", 0.35))
SFX.append(E(T["SW5"] + 0.2, "efekt/korku_drone", 0.12, sure=0.9, zarf=[[0, 0], [0.15, 1], [0.8, 1], [0.9, 0]]))
SFX.append(E(T["SW6"] + 0.32, "efekt/whoosh", 0.12, kirp=0.4, sure=0.4))
SFX.append(E(T["OTO"], "efekt/korku_drone", 0.1, sure=R3(T["SUS"] - T["OTO"]), zarf=[[0, 0], [1.2, 1], [R3(T["SUS"] - T["OTO"]), 1.2]]))
SFX.append(E(T["KADIN"], "efekt/b12s_kut", 0.55))
# 3: sessizlik — kısık ekran cızıltısı, tek damla, ıslak çıkış, ters nefes, kalp
SFX.append(E(T["SUS"] + 0.1, "ekran_vizilti", 0.25))
SFX.append(E(T["CEV"] + 1.2, "damla1", 0.35))
SFX.append(E(T["CEV"], "efekt/b10_sap", 0.12)); SFX.append(E(T["CEV"] + 0.45, "efekt/b10_sap", 0.1)); SFX.append(E(T["CEV"] + 0.8, "efekt/b10_sap", 0.14))
SFX.append(E(T["CEV"] + 0.72, "floresan_son", 0.22))
SFX.append(E(T["SU"] - 0.1, "efekt/korku_drone", 0.18, kirp=2.0, sure=R3(T["CEK"] - T["SU"] + 0.1), zarf=[[0, 0], [0.8, 1], [R3(T["CEK"] - T["SU"]), 1], [R3(T["CEK"] - T["SU"] + 0.1), 0]]))
SFX.append(E(T["SU"] + 0.05, "efekt/b13_islak2", 0.25, kirp=1.0, sure=1.2, zarf=[[0, 0], [0.3, 1], [1.2, 0]]))
SFX.append(E(T["ELC"], "islak_cikis", 0.5))
SFX.append(E(T["ELC"] + 0.6, "ters_nefes", 0.45))
for i in range(4):
    SFX.append(E(T["ELC"] + 0.3 + 0.62 * i, "kalp_tek", 0.32 + 0.06 * i))
SFX.append(E(T["KAV"] + 0.05, "islak_kavra", 0.55))
SFX.append(E(T["GOZ"], "efekt/b10_sub", 0.35, sure=0.5))
SFX.append(E(T["CEK"] - 0.02, "efekt/el_whoosh_kay", 0.4, kirp=0.35, sure=0.5))
SFX.append(E(T["CEK"] + 0.05, "efekt/b13_islak3", 0.2, kirp=2.4, sure=0.4))
for i in range(2):
    SFX.append(E(T["SIL"] + 0.14 + 0.36 * i, "efekt/b12s_lastik", 0.12, sure=0.25))
# 4
SFX.append(E(T["SERT"], "vuh3", 0.45)); SFX.append(E(T["SIKIS"], "cit", 0.6)); SFX.append(E(T["SIKIS"] + 0.03, "efekt/b12s_kut", 0.3))
for i in range(5):
    SFX.append(E(T["C4b"] + 0.1 + 0.6 * i, "efekt/b13_islak3", 0.12, kirp=1.0 + 0.3 * i, sure=0.35))
for i, t in enumerate(SW):
    SFX.append(E(t, f"vuh{(i + 2) % 6}", 0.5 + 0.05 * i)); SFX.append(E(t + 0.18 - 0.03 * i, "cit", 0.35 + 0.08 * i))
SFX.append(E(T["SACKOP"], "efekt/b10_pit", 0.6))
SFX.append(E(SW[2] + 0.62, "j_cocuk", 0.12, sure=0.45, zarf=[[0, 1], [0.35, 1], [0.45, 0]]))
SFX.append(E(SW[3] + 0.32, "alarm_kisa", 0.4))
SFX.append(E(T["C4d"] + 0.4, "efekt/b12p3s_yaratik_nefes", 0.18, sure=1.0))
SFX.append(E(T["C4f"] + 0.2, "efekt/b13_islak2", 0.22, kirp=2.0, sure=1.2, zarf=[[0, 0], [0.2, 1], [1.2, 0]]))
SFX.append(E(T["KARAR"], "efekt/b10_sub", 0.25, sure=0.6))
SFX.append(E(T["TVAC"], "tv_ac", 0.35, zarf=[[0, 0.6], [0.6, 0.6]]))
# 5
SFX.append(E(T["C5a"], "efekt/parazit", 0.12, sure=0.5))
SFX.append(E(T["C5a"], "halka_cizirti", 0.18, zarf=[[0, 1], [1.2, 1]]))
for t in SONDUR:
    SFX.append(E(t - 0.04, "floresan_son", 0.4))
SFX.append(E(T["SONDUR"][5] + 0.2, "efekt/korku_drone", 0.16, sure=R3(T["DUS"] - T["SONDUR"][5]), zarf=[[0, 0], [1.5, 1], [R3(T["DUS"] - T["SONDUR"][5] - 0.4), 1.3], [R3(T["DUS"] - T["SONDUR"][5]), 0]]))
for i, t in enumerate(DAM):
    SFX.append(E(t + 0.42, f"damla{i % 4}", 0.42 if t < T["C5d"] else 0.3))
SFX.append(E(T["YUTKUN"] + 0.5, "efekt/b12s_lastik", 0.08, sure=0.2))
for dt, c in CIK[1:]:
    SFX.append(E(T["C5d"] + 0.3 + dt - 0.02, "efekt/parazit", 0.22, sure=0.25))
SFX.append(E(T["C5d"] + 0.3, "gicir_cerceve", 0.3)); SFX.append(E(T["C5d"] + 1.6, "gicir_cerceve", 0.25))
SFX.append(E(T["C5d"] + 0.5, "efekt/b12p3s_yaratik_nefes", 0.25))
SFX.append(E(T["KALCA"], "efekt/b12s_kut", 0.5))
SFX.append(E(T["KRAK"], "krak", 0.6))
# 6
SFX.append(E(T["DUS"], "efekt/whoosh", 0.3, kirp=0.3, sure=0.45))
SFX.append(E(T["PAT"], "efekt/b13p3_dusus", 0.8)); SFX.append(E(T["PAT"] + 0.02, "sapirti", 0.7))
SFX = sorted([s for s in SFX if s["volume"] > 0], key=lambda s: s["at"])
# market ortamı: kısık (0,04) — vakum (2b), sessizlik (3a-3d), düşüş (5a)
AMB = [[0, 1], [T["SW5"] + 0.25, 1], [T["SW5"] + 0.4, 0.0], [T["SW6"] + 0.3, 0.0], [T["SW6"] + 0.45, 1], [T["SUS"] - 0.02, 1], [T["SUS"] + 0.1, 0],
       [T["CEK"], 0], [T["CEK"] + 0.1, 1], [T["C5a"], 1], [T["SONDUR"][5], 0.35], [SON, 0.35]]


# ================================================================== VURUŞLAR
def bolumler():
    sinir = sorted(set([0.0, SON] + [s[0] for s in SHOTS if s[0] < SON] + [L[r] for r in L]))
    return list(zip(sinir[:-1], sinir[1:]))


def gorunum(t):
    g = "M"
    for t0, gg, _ in SHOTS:
        if t0 <= t + 1e-6:
            g = gg
    return g


def ins(g, t0):
    if g == "M":
        return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}
    return {"kind": "b12_acil", "text": [json.dumps({**TEL, "cam": {"telefon": [list(k) for k in sorted(TCAM)]}, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


WHO = {"ece": "ece_sivil", "kiz": "kiz724"}
if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k, v in sorted({**T, **{f"L:{r}": t for r, t in L.items()}}.items(), key=lambda kv: kv[1] if not isinstance(kv[1], list) else kv[1][0]):
            print(f"{k:10s} {v}")
        print("SON", SON)
        sys.exit()
    ar = bolumler()
    BOL = sfx_bol.bol(SFX, ar, K)
    rl = {v: r for r, v in L.items()}
    beats, man = [], {}
    for j, (a, b) in enumerate(ar):
        ek = ins(gorunum(a), a)
        r = rl.get(a)
        if r:
            tk = TAKE[r]
            bb = {"type": "line", "who": WHO[REPLIK[r][2]], "text": tk["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek}
            if (b - a) < D[r] + 0.05:
                bb["tasma"] = True
            if REPLIK[r][2] == "kiz":
                bb["label"] = "SAMARA"
            if r == "P_02":
                bb["biriktir"] = True        # her "Hıaa!" kendi vuruşunda belirir
            if tk.get("file"):
                man[f"k_{j + 1:02d}"] = {"file": tk["file"], "duration": D[r], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
            else:
                bb["sure"] = D[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    os.makedirs(f"{K}/public/voice/{EP}", exist_ok=True)
    json.dump(man, open(f"{K}/public/voice/{EP}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "k", "set": "market_kapi", "time": "gece", "title": "Kaydırma", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": [[R3(a), b] for a, b in AMB]}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 17, "title": "Bölüm 17 · Kaydırma", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX))
