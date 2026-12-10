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
import random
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
# v2 (kullanıcı düzeltmesi, 9 Aralık 2026): "yapmacık, sıkışma anlaşılmıyor, alakasız şeyler çok, Ece'ye çok dönülüyor, parmak silme kötü,
# TV'den düşme kötü, halka küçük". ANA ANLATI = telefon (Ece'nin eli + akış). Ece'ye yalnız: açılış, "Yeter be kadın!", "Lan!", "Sürtük seni",
# TV'yi fark etme, final. Sıkışma TEK FİKİR: kız alt kenara tutunur, kaydırma videoyu yukarı iter, iki video arasındaki dikiş kollarını ezer/gerer.
T = {}
# SAHNE 1 "Vitrin" · Ece yakın (ilk kare kaydırma anı), üç replik, telefon kameraya döner
T["SW0"] = 0.05
at("V_01", 0.32)
T["SW1"] = R3(ve("V_01") + 0.26)
at("V_02", T["SW1"] + 0.3)
T["SW2"] = R3(ve("V_02") + 0.2)
at("V_03", T["SW2"] + 0.26)
T["DON1"] = R3(we("V_03", 0) + 0.05)        # "Ooo,"dan sonra telefonu kameraya çevirmeye başlar
T["C1c"] = R3(ve("V_03") - 0.1)             # hareket üstünde kesme -> TELEFON (bundan sonra ana anlatı telefon)
T["SW3"] = R3(T["C1c"] + 0.75)              # çatı -> sarı araba
T["SW4"] = R3(T["SW3"] + 1.25)              # -> HALKA (neşe kesilir, cızırtı)
# SAHNE 2 "Daire" (telefonda; Ece'nin sesi ekran üstüne)
at("V_04", T["SW4"] + 1.0)
T["SW5"] = R3(ve("V_04") + 0.1)             # parmak UCUYLA, iğrenerek -> kuyu uzak
T["SW6"] = R3(T["SW5"] + 1.35)              # başparmak geçer -> çocuk
at("V_05", T["SW6"] + 0.75)
T["OTO"] = R3(ve("V_05") + 0.1)             # parmak havada, akış KENDİ kayar
T["OTO1"] = R3(T["OTO"] + 1.5)
T["C2dR"] = R3(T["OTO1"] + 0.3)             # Ece: tek yavaş göz kırpma, burundan nefes
at("V_06", T["C2dR"] + 0.85)
T["KADIN"] = ws("V_06", 2)                  # vurgu: başparmak sertçe iner
T["C2dT"] = R3(T["KADIN"] - 0.14)
# SAHNE 3 "Parmak" (gerçek korku)
T["SUS"] = R3(we("V_06", 2) + 0.02)         # ses vakumu
T["CEV"] = R3(T["SUS"] + 0.5)               # baş kesik kesik üç adımda yana
T["SU"] = R3(T["SUS"] + 2.0)                # cam su olur
T["ELC"] = R3(T["SU"] + 0.55)               # parmak uçları camdan çıkar
T["C3c"] = R3(T["SU"] + 3.05)               # ekstrem yakın: parmak
T["KAV"] = R3(T["C3c"] + 0.15)
T["KAV1"] = R3(T["KAV"] + 1.05)
T["GOZ"] = R3(T["KAV1"] + 0.25)             # tek göz (12 kare)
T["GOZ1"] = R3(T["GOZ"] + 0.4)
T["C3d"] = T["GOZ1"]
at("P_01", T["C3d"] - 0.1)
T["LAN"] = ws("P_01", 0)
T["CEK"] = R3(T["LAN"] + 0.08)              # parmak çekilir (Ece planında)
T["C3dT"] = R3(ve("P_01") + 0.05)           # telefon: el boşluğu yoklar
T["GERI"] = R3(T["C3dT"] + 0.6)             # el suya geri girer (sıçrama) -> kız videoda emekleyerek alt kenara atılır
# SAHNE 4 "Kaydırma" (ters köşe 1): tek fiziksel fikir
T["TUT"] = R3(T["GERI"] + 1.25)             # alt kenarı iki eliyle kavrar
T["SERT"] = R3(T["TUT"] + 0.45)             # Ece kaydırır: video yukarı, eller kenarda -> parmaklar dikişte ezilir
at("P_03", T["SERT"] + 0.12 - KELIME["P_03"][0][1] - VF)   # "Hıkk" ezilmenin üstüne
T["RUB"] = R3(T["SERT"] + 0.55)             # akış lastik gibi geri
at("P_02", T["RUB"] + 0.95)
HIT = [ws("P_02", i) for i in range(4)]
T["C4d"] = R3(we("P_02", 3) + 0.4)          # bitkin, gerilmiş: soluklanır
at("P_04", T["C4d"] + 0.45)
T["C4e"] = R3(ve("P_04") + 0.12)            # Ece: sırıtış (kesme)
at("P_05", T["C4e"] + 0.3)
T["SAHTE"] = R3(ve("P_05") + 0.08)          # telefon: başparmak yavaşça kalkar (sahte kaydırma)
T["BIRAK"] = R3(T["SAHTE"] + 0.6)           # kız irkilir, bırakır: akış onu yukarı süpürür
T["KARAR"] = R3(T["BIRAK"] + 1.05)          # ekran kendiliğinden kararır: yansıma
T["TVAC"] = R3(T["KARAR"] + 0.7)            # yansımada TV cızırtıyla açılır
T["TVHALKA"] = R3(T["TVAC"] + 0.6)
# SAHNE 5 "Halka" (gerçek korku 2)
T["C5a"] = R3(T["TVHALKA"] + 0.55)
T["SONDUR"] = [R3(T["C5a"] + 0.4 + 0.32 * i) for i in range(6)]   # floresanlar tek tek söner
T["C5b"] = R3(T["C5a"] + 2.6)               # TV alt kenarı: su birikir, düşer
T["DAMLA"] = [R3(T["C5b"] + d) for d in (0.35, 1.2, 1.85, 2.4, 2.9, 3.35, 3.75, 4.1, 4.4, 4.68, 4.92, 5.15, 5.36, 5.56, 5.75, 5.93, 6.1, 6.26, 6.42, 6.58, 6.74, 6.9, 7.06, 7.2, 7.34, 7.48, 7.62)]
_rd = random.Random(1717)   # kullanıcı: "sürekli tekrar eden seslerden kaçın": hızlanan damlaya küçük düzensizlik (metronom değil)
T["DAMLA"] = [R3(t + (_rd.uniform(-0.05, 0.05) if i > 2 else 0)) for i, t in enumerate(T["DAMLA"])]
T["C5c"] = R3(T["C5b"] + 1.8)               # Ece duyar: göz, sonra baş
T["YER"] = R3(T["C5c"] + 1.2)               # üst açı: gölcük + halka yansıması, tilt yukarı
T["C5d"] = R3(T["YER"] + 1.35)              # alçak açı: çıkış (baş aşağı, filmdeki gibi yavaş)
T["CIK0"] = R3(T["C5d"] + 0.3)
T["CIKB"] = R3(T["CIK0"] + 2.3)             # baş + saç sarktı (ara kesme: daha yakın)
T["BEL"] = R3(T["CIK0"] + 4.6)              # beline kadar çıktı, durur
T["KRAK"] = R3(T["BEL"] + 0.45)             # çerçeve çatırdar
# SAHNE 6 "Bel" (ters köşe 2)
T["DUS"] = R3(T["KRAK"] + 0.25)             # ağırlık öne kayar (denge kaybı)
T["PAT"] = R3(T["DUS"] + 0.75)              # yüzüstü "pat"
at("B_01", T["PAT"] + 0.95)                 # bir an sessizlik
T["GUL"] = R3(we("B_01", 1) + 0.4)          # Ece: kameraya, bastırılmış gülme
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
    {"tur": "kuyu", "ad": "@______", "yazi": "", "begeni": "0"},                                                                           # 7 yakın (sıkışma)
    {"tur": "dans", "ad": "@minik.dansci", "yazi": "yeni akım #dans", "begeni": "1,2M"},                                                   # 8 parlak: dikişin altı okunur
    {"tur": "villa", "ad": "@ege.evleri", "yazi": "taş ev, begonvil, deniz", "begeni": "44B"},                                                # 9
]
# her videonun Ece'nin yüzüne vurduğu ışık rengi (telefon ekranı alttan anahtar ışık)
IR = {0: "#fff0e2", 1: "#e6faf6", 2: "#f0eaff", 3: "#fff5da", 4: "#eef2fa", 5: "#e8eeee", 6: "#ffeedc", 7: "#e6ecec", 8: "#ffeaf4", 9: "#fff6ea"}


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
# 2b: başparmak geçer
PAR.a(T["SW6"] - 0.3, 720, 1420)
kaydir(T["SW6"], 5, 6, d=0.3)
# 2d: parmak havada (dokunmuyor), akış KENDİ kayar: yavaş, ağır, düzgün
PAR.a(T["OTO"] - 0.2, 760, 1440).a(T["OTO1"] + 0.6, 770, 1450)
kay_git(T["OTO"], 6, 7, T["OTO1"] - T["OTO"], ease="yum")
# "kadın": başparmak sertçe iner ve ekranda kalır (donmuş parmak)
PARMAK_DUR = (604, 1262)
PAR.a(T["KADIN"] - 0.16, 700, 1330).a(T["KADIN"], *PARMAK_DUR)
TEMAS.append([R3(T["KADIN"]), R3(T["CEK"] + 0.02)])
PAR.a(T["CEK"], *PARMAK_DUR).a(T["CEK"] + 0.1, 640, 1190).a(T["CEK"] + 0.3, 900, 1700).a(T["SERT"] - 0.45, 900, 1700)

# Sahne 4: SIKIŞMA. Başparmak kızın sağında (videonun üst kısmında) basar; akış ne kadar giderse kızın gövdesi o kadar yukarı, elleri kenarda kalır.
# Parmak içerikle birlikte gider (neden-sonuç), kızın direnci yüzünden kısa ve zorlu; her seferinde akış lastik gibi biraz geri gelir.
SX = 770


def sikistir(t, a, b, geri_to, d=0.22, y0=1010, sure_geri=0.42):
    dy = (b - a) * 1270
    PAR.a(t - 0.16, SX + 40, y0 + 70).a(t - 0.03, SX, y0)
    TEMAS.append([R3(t - 0.03), R3(t + d + 0.03)])
    PAR.a(t + d, SX - 12, R3(y0 - dy * 1.1)).a(t + d + 0.12, SX - 5, R3(y0 - dy * 1.1 - 50)).a(t + d + 0.42, SX + 60, y0 + 160)
    kay_git(t, a, b, d)
    kay_git(t + d + 0.04, b, geri_to, sure_geri, ease="yum")


sikistir(T["SERT"], 7.0, 7.11, 7.05)
T["SERT_SON"] = R3(T["SERT"] + 0.68)
# dört "Hıaa!": her biri daha sert; akış her seferinde biraz daha ileride kalır (kız yoruldukça)
PEAK = [7.15, 7.2, 7.25, 7.3]
REST = [7.08, 7.12, 7.16, 7.21]
onceki = 7.05
for i, h in enumerate(HIT):
    sikistir(h + 0.02, onceki, PEAK[i], REST[i], d=0.2 - 0.02 * i)
    onceki = REST[i]
PAR.a(T["C4d"], SX + 60, 1150).a(T["SAHTE"] - 0.05, *DINLEN)
# sahte kaydırma: başparmak yavaşça kalkar, ekrana yaklaşır, havada durur (dokunmaz) -> kız bırakır, akış onu süpürür
PAR.a(T["SAHTE"] + 0.4, SX, 1040).a(T["BIRAK"] - 0.02, SX, 1030)
TEMAS.append([R3(T["BIRAK"] - 0.02), R3(T["BIRAK"] + 0.25)])
PAR.a(T["BIRAK"] + 0.22, SX - 10, 640).a(T["BIRAK"] + 0.6, *DINLEN)
kay_git(T["BIRAK"], REST[3], 8.0, 0.32)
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
V[7]["don"] = [[0, 0], [T["SUS"], 1], [T["GERI"] - 0.01, 1], [T["GERI"], 0]]
V[7]["goz"] = [[0, 0], [T["GOZ"], 0], [T["GOZ"] + 0.03, 1], [T["GOZ1"] - 0.03, 1], [T["GOZ1"], 0],
               # sıkışmada saç aralanır: acı içinde göz (her ezilmede), sahte kaydırmada parmağa bakar
               [T["SERT"] + 0.1, 0], [T["SERT"] + 0.2, 0.7], [T["RUB"] + 0.4, 0.35], [T["C4d"], 0.6], [T["SAHTE"] + 0.2, 1], [T["BIRAK"], 1]]
# el suya girerken kısa bozulma: poz değişimi (ayakta -> emekleme) VHS yırtılmasının içinde
V[7]["bozul"] = [[0, 0], [T["SUS"], 0.15], [T["SU"], 0.35], [T["C3d"], 0.1], [T["GERI"] - 0.05, 0.1], [T["GERI"], 0.9], [T["GERI"] + 0.2, 0.15]]
V[7]["kol"] = [[0, 0.04], [T["SU"] - 0.3, 0.04], [T["ELC"], 0.9]]
V[7]["sur"] = [[0, 0], [T["GERI"] - 0.01, 0], [T["GERI"], 1]]
V[7]["surYak"] = [[0, 0], [T["GERI"], 0.0], [T["TUT"], 0.33]]   # s≈8: kız ekranın alt üçte birinde, dikiş ve alttaki video görünür
V[7]["sikis"] = [[0, 0], [T["TUT"] - 0.01, 0], [T["TUT"], 1]]
V[7]["sikisG"] = [[0, 1], [T["BIRAK"], 1], [T["BIRAK"] + 0.12, 0]]
V[7]["sark"] = [[0, 0.25], [T["SERT"], 0.3], [HIT[1], 0.5], [T["C4d"], 0.65]]       # saç öne düşer, dikişin üstüne sarkar
V[7]["sacDag"] = [[0, 0.3], [T["SERT"], 0.4], [HIT[3] + 0.3, 0.8]]
V[7]["cene"] = [[0, 0], [T["TUT"], 0.4], [T["SERT"], 0.9]]
# acı: her ezilmede kısa kıvranma (titreme + dişler), sonra söner
AC = [[0, 0]]
for t in [T["SERT"]] + [h + 0.02 for h in HIT]:
    AC += [[R3(t + 0.05), 0], [R3(t + 0.12), 1], [R3(t + 0.55), 0.25]]
AC += [[R3(T["C4d"]), 0.15], [R3(T["SAHTE"] + 0.3), 0.15], [R3(T["SAHTE"] + 0.45), 0.7]]
V[7]["acG"] = AC
V[7]["dis"] = [[0, 0], [T["SERT"], 0], [T["SERT"] + 0.1, 1], [T["C4d"], 1], [T["C4d"] + 0.25, 0]]


def agiz_kf(r, oran=1.0):
    """replik ağız işaretlerinden (manifest) açıklık anahtarları: KuyuSurKiz agiz 0..1"""
    ac = {"A": 1.0, "E": 0.7, "I": 0.45, "O": 0.85, "U": 0.55, "M": 0.0, "F": 0.2, "L": 0.4, "X": 0.0}
    out = [[R3(L[r] + VF - 0.01), 0]]
    for c in TAKE[r]["mouth"]:
        out.append([R3(L[r] + VF + c["t"]), R3(ac.get(c["v"], 0.3) * oran)])
    out.append([R3(ve(r) + 0.05), 0])
    return out


V[7]["agiz"] = [[0, 0]] + agiz_kf("P_03", 0.6) + agiz_kf("P_04")
for v in V:
    for k, x in list(v.items()):
        if isinstance(x, list):
            v[k] = [[R3(a[0]), *a[1:]] for a in x]

# ================================================================== TELEFONDAN ÇIKAN EL (telkiz2d)
EL0 = (215, 1160)   # camdaki çıkış noktası (telefon yerel)
kiz = {"kavraU": 236}
el = KF()
el.a(0, *EL0, 200, 36, 0).a(T["ELC"], *EL0, 200, 36, 0)
# kesik kesik çıkış (2-3 kare tutar, sonra atlar): parmak uçları -> el -> bilek
for i, (dt, c) in enumerate([(0.0, 0.0), (0.25, 0.14), (0.5, 0.16), (0.62, 0.3), (0.95, 0.33), (1.1, 0.5), (1.45, 0.52), (1.6, 0.66), (2.0, 0.7)]):
    el.a(T["ELC"] + dt, *EL0, 200, 36, c)
    el.a(T["ELC"] + dt + 0.066, *EL0, 200, 36, c)
# "Lan!": parmak çekilince el dışarıda kalır, boşluğu yoklar, sonra suya geri girer
el.a(T["KAV"], *EL0, 200, 36, 0.72).a(T["CEK"], *EL0, 200, 36, 0.95).a(T["CEK"] + 0.3, *EL0, 205, 30, 1.0).a(T["GERI"] - 0.25, 215, 1100, 205, 26, 1.0)
el.a(T["GERI"], *EL0, 200, 36, 0.3).a(T["GERI"] + 0.12, *EL0, 200, 36, 0)
kiz["el"] = el
kiz["elPoz"] = [[0, 0], [T["CEK"] + 0.15, 1], [T["GERI"], 0]]
# kavrama: parmak parmak, kesik (her parmak 2 kare atlar); "Lan!"da bırakır
kv = KF().a(0, 0).a(T["KAV"], 0)
for i, c in enumerate([0.12, 0.3, 0.48, 0.66, 0.84, 1.0]):
    kv.a(T["KAV"] + 0.15 * i + 0.1, R3(c - 0.18) if i else 0).a(T["KAV"] + 0.15 * i + 0.166, c)
kv.a(T["CEK"], 1).a(T["CEK"] + 0.08, 0)
kiz["kavra"] = [[R3(a), b] for a, b in sorted(dict((k[0], k[1]) for k in kv).items())]
kiz["sacUc"] = [[0, 0], [T["ELC"] + 1.2, 0], [T["ELC"] + 2.1, 0.8], [T["CEK"] + 0.4, 0.9], [T["GERI"], 0]]

# su: cam su yüzeyine döner; sıkışmada sakinleşir (dikiş okunsun), bırakınca dalgalanır
SU = [[0, 0], [T["SU"], 0], [T["SU"] + 0.6, 1], [T["GERI"] + 0.4, 1], [T["TUT"], 0.15], [T["BIRAK"], 0.15], [T["BIRAK"] + 0.3, 0.7], [T["KARAR"] + 0.4, 0.3]]
SUH = [[T["SU"] + 0.2, 300, 640, 0.6], [T["ELC"], EL0[0], EL0[1], 1.0], [T["ELC"] + 0.62, EL0[0], EL0[1], 0.7], [T["ELC"] + 1.1, EL0[0], EL0[1], 0.6],
       [T["KAV"] + 0.1, 330, 820, 0.5], [T["CEK"] + 0.1, 330, 820, 0.9], [T["GERI"], EL0[0], EL0[1], 1.0], [T["BIRAK"] + 0.1, 300, 1200, 0.8]]

TCAM = KF()   # [t, cx, cy, z]


def tcam(t0, t1, a, b):
    TCAM.a(t0, *a).a(t1 - 0.005, *b)


ISLAK = [[0, 0], [T["KAV"] + 0.3, 0], [T["KAV1"], 0.8], [SON, 0.8]]
SW_ALL = [T["SERT"]] + [h + 0.02 for h in HIT]
TEL = {"kurgu": [[0, "telefon"]], "elA": True, "titre": {"telefon": 0.9}, "elTitre": 0.25, "kolRenk": "ten", "telSaat": [[0, "03:00"]],
       "akis": {"kay": [[R3(a), b] for a, b in KAY], "kayDuz": True, "videolar": V},
       "parmak": [[R3(a), b, c] for a, b, c in PAR], "temas": TEMAS, "islak": ISLAK,
       "su": SU, "suHalka": [[R3(a), b, c, d] for a, b, c, d in SUH], "kiz": kiz,
       "flor": [[0, 1], [T["CEV"] + 0.7, 1], [T["CEV"] + 0.74, 0.25], [T["CEV"] + 0.8, 1], [T["CEV"] + 0.86, 0.4], [T["CEV"] + 0.95, 1]],
       "karart": [[0, 0], [T["SUS"], 0], [T["SUS"] + 0.6, 0.45], [T["CEK"], 0.45], [T["CEK"] + 0.3, 0.1], [T["BIRAK"] + 0.6, 0.1], [T["KARAR"], 0.5]],
       "yansima": [[0, 0], [T["KARAR"], 0], [T["KARAR"] + 0.3, 1]], "yansimaTv": [[0, 4], [T["TVAC"], 5], [T["TVHALKA"], 6]],
       "yansimaTvG": [[0, 0], [T["TVAC"], 0], [T["TVAC"] + 0.12, 1]],
       "sars": [[0, 0]] + sum([[[R3(t + 0.1), 0], [R3(t + 0.12), 0.05 + 0.025 * i], [R3(t + 0.3), 0]] for i, t in enumerate(SW_ALL)], []),
       "isik": {"film": {"grain": 0.18, "vinyet": 0.5}}}

# ================================================================== ECE (yan) — oyunculuk DOĞAL: önce göz, sonra yüz; küçük açılar
EX, EZ = 0.36, 1.25
# B16 ile birebir (kullanıcı, 10 Aralık 2026: "Ece neden 16. Bölümdeki Ece değil?"): beyaz crop + siyah pileli mini etek, altın kemer/küpe,
# açık dalgalı saç, yalnız fondöten (H.MK_ECE), göz altı çizgisi yok, küçük allık, temiz boyun; POV kolu çıplak (ten), doğal tırnak
e = {"id": "ece_crop_etek", "mk": H.MK_ECE, "lookEk": {"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}, "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "duyguGecis": 0.3}
e["yerW"] = [[0, EX, EZ, 1.62, 0]]
TEL_Y = -555                                  # telefon göğüs önünde
e["tutL"] = [[0, "telefonArka"]]
e["elL"] = [[0, -26, TEL_Y]]
e["elR"] = [[0, -6, TEL_Y - 12]]          # iki elle tutuş: sağ el telefonun alt-sağ kenarında (başparmakla kaydırır; ekran ona dönük)
e["elPozR"] = [[0, "isaret"]]
BAKT = (0.03, 0.62, 0.0)                     # gözler telefonda
A(e, "bak", 0, *BAKT)
A(e, "nefes", 0, 1.2)
A(e, "goz", 0, 0)
A(e, "gozKis", 0, 0, 0)
A(e, "cene", 0, 0)
# ışık: telefon ekranı alttan (renk akıştaki videoya göre), floresan tepeden dolgu; TV arkadan kenar (sahne 5)
IRK = [[0, "#ffeaf4"], [T["SW0"], IR[0]]]
for t, i in [(T["SW1"], 1), (T["SW2"], 2), (T["SW3"], 3), (T["SW4"], 4), (T["SW5"], 5), (T["SW6"], 6), (T["OTO"] + 0.7, 7), (T["BIRAK"] + 0.2, 8)]:
    IRK.append([R3(t + 0.06), IR[i]])
IRK.append([T["KARAR"], "#dfe6f4"])
e["isikRenk"] = IRK
e["isik"] = {"anahtar": {"aci": 100, "renk": "#ffffff", "golge": "#3a3e58", "yumusak": 0.9, "genis": 1.15,
                         "guc": [[0, 0.55], [T["SW4"], 0.55], [T["SW4"] + 0.1, 0.42], [T["SW5"], 0.48], [T["SUS"], 0.6], [T["BIRAK"], 0.55], [T["KARAR"], 0.55], [T["KARAR"] + 0.5, 0.1]]},
             "dolgu": [[0, 0.5], [T["SUS"], 0.5], [T["SUS"] + 0.3, 0.22], [T["CEK"], 0.22], [T["CEK"] + 0.4, 0.45], [T["C5a"], 0.45], [T["SONDUR"][5], 0.12], [T["GUL"], 0.12], [T["GUL"] + 0.4, 0.35]],
             "kenar": {"aci": -100, "renk": "#bcd4ff", "guc": [[0, 0.12], [T["TVAC"], 0.12], [T["C5a"] + 0.2, 0.35], [T["SONDUR"][5], 0.75], [T["DUS"], 0.75]]},
             "hacim": 0.35, "ortam": "#dfe2ea"}

# --- Sahne 1: küçük, gerçek tepkiler: kaş, dudak köşesi, göz; baş en çok 3-4°
A(e, "duygu", 0, "mutlu")
A(e, "duygu", L["V_01"] + 0.15, "alayci")          # tek dudak köşesi + kaş (uzman edası)
A(e, "tilt", 0, 1); A(e, "tilt", L["V_01"] + 0.4, 3)
A(e, "duygu", T["SW1"] + 0.2, "mutlu")
A(e, "bak", L["V_02"] + 0.5, 0.08, 0.52, 0.04); A(e, "tilt", L["V_02"] + 0.6, 4)   # gözü bir an telefondan kayar: hayal
A(e, "bak", T["SW2"] + 0.08, *BAKT)
A(e, "gozSok", 0, 0); A(e, "gozSok", T["SW2"] + 0.1, 0.3); A(e, "gozSok", T["SW2"] + 0.7, 0.05)   # önce göz açılır
A(e, "duygu", T["SW2"] + 0.2, "saskin")                                                         # sonra yüz
A(e, "tilt", T["SW2"] + 0.2, 1)
A(e, "egil", 0, 2); A(e, "egil", T["SW2"] + 0.25, -2)
A(e, "duygu", we("V_03", 0), "gulen")
# telefonu kameraya çevirir (sol el öne-yukarı), gözler kameraya
A(e, "elL", T["DON1"], -26, TEL_Y); A(e, "elL", T["DON1"] + 0.35, -4, -572); A(e, "elL", T["C1c"] + 0.2, -4, -572)   # göğüs hizası: ağzı kapatmasın
A(e, "tutL", T["DON1"] + 0.18, "telefon")
A(e, "bak", T["DON1"] + 0.12, 0.0, 0.1, 0.0)
A(e, "elL", T["C1c"] + 0.45, -26, TEL_Y); A(e, "tutL", T["C1c"] + 0.4, "telefonArka")
A(e, "bak", T["C1c"] + 0.4, *BAKT)
A(e, "duygu", T["C1c"] + 0.5, "mutlu")
# --- 2d (Ece'ye ilk dönüş): tek yavaş göz kırpma, burundan nefes, "Yeter be kadın!" (bıkkın)
A(e, "duygu", T["C2dR"] - 0.2, "yorgun")
A(e, "egil", T["C2dR"] - 0.2, 2); A(e, "tilt", T["C2dR"] - 0.2, 1)
gt = T["C2dR"] + 0.15
A(e, "goz", gt, 0); A(e, "goz", gt + 0.14, 1); A(e, "goz", gt + 0.36, 1); A(e, "goz", gt + 0.5, 0)
A(e, "nefes", T["C2dR"] + 0.45, 1.2); A(e, "nefes", T["C2dR"] + 0.7, 3.2); A(e, "nefes", L["V_06"], 1.5)
A(e, "duygu", L["V_06"] + 0.02, "ofkeli")
A(e, "gozKis", L["V_06"], 0.15, 0.2)
A(e, "egil", T["KADIN"] - 0.1, 2); A(e, "egil", T["KADIN"], 3.5)
A(e, "elR", T["KADIN"] - 0.2, 50, TEL_Y - 20); A(e, "elR", T["KADIN"], 30, TEL_Y - 35)
A(e, "gozKis", T["C2dT"] + 0.3, 0, 0)
# --- 3: donar (telefonda görülür); yüz yalnız "Lan!" planında
A(e, "duygu", T["SUS"] + 0.3, "supheli"); A(e, "duygu", T["SU"] + 0.4, "korkuGercek")
A(e, "nefes", T["SUS"] + 0.5, 0.3); A(e, "gozSok", T["SU"] + 0.5, 0.5)
A(e, "egil", T["SU"], 4)
# --- 3d "Lan!": gözler açılır (0-2 kare) -> baş geri (3-6) -> el telefondan çekilir (6-10); büyük değil, hızlı
w0 = T["LAN"]
A(e, "gozSok", T["C3d"] + 0.05, 0.6); A(e, "gozSok", w0 - 0.04, 0.95)
A(e, "duygu", w0 - 0.05, "dehset")
A(e, "egil", w0 + 0.02, 4); A(e, "egil", w0 + 0.16, -5); A(e, "tilt", w0 + 0.16, -2)
A(e, "elR", w0 + 0.08, 30, TEL_Y - 35); A(e, "elR", w0 + 0.28, 110, -470)
A(e, "nefes", w0 - 0.25, 4.2); A(e, "nefes", w0 + 0.6, 2.6)
A(e, "elR", T["C3dT"] + 0.4, -6, TEL_Y - 12)
# --- 4: (telefonda) iki elle tutar, dişini sıkar — yalnız sırıtma planında görünür
A(e, "duygu", T["C3dT"] + 0.5, "kararli")
A(e, "gozSok", T["C3dT"] + 0.3, 0.1)
# 4e: kötü kız sırıtışı (önce gözler kısılır, sonra tek dudak köşesi); burundan kıkırdar; "Sürtük seni!"
A(e, "duygu", T["C4e"] - 0.2, "yorgun"); A(e, "egil", T["C4e"] - 0.2, 2); A(e, "tilt", T["C4e"] - 0.2, 0)
A(e, "gozKis", T["C4e"] + 0.05, 0.25, 0.4)
A(e, "duygu", T["C4e"] + 0.2, "alayci")
# NOT: rig "sirit" B9'un kulaklara uzanan canavar gülüşüdür, sırıtma DEĞİL; tek köşe sırıtma = duygu "alayci"
A(e, "tilt", T["C4e"] + 0.3, 3)
A(e, "bak", T["C4e"] + 0.15, 0.1, 0.6, 0.06)      # göz ucuyla süzer
e["kikir"] = [[R3(L["P_05"] + VF), we("P_05", 0)]]
e["konus"] = [konus(r) for r in ("V_01", "V_02", "V_03", "V_04", "V_05", "V_06", "P_01", "P_02", "P_05")]
for i in range(4):
    A(e, "egil", L["P_05"] + 0.2 + 0.28 * i, 2 + (1.2 if i % 2 else 0))   # kıkırdarken omuzlar hafifçe
A(e, "tilt", ws("P_05", 1), 1); A(e, "bak", ws("P_05", 1), *BAKT)
# telefonu indirir (ekran karardı); önüne bakar
A(e, "elL", T["KARAR"] + 0.2, -30, TEL_Y); A(e, "elL", T["KARAR"] + 0.8, -40, -470)
A(e, "elR", T["KARAR"] + 0.2, 30, TEL_Y + 10); A(e, "elR", T["KARAR"] + 0.8, 120, -430); A(e, "elPozR", T["KARAR"] + 0.7, "rahat")
A(e, "duygu", T["KARAR"], "notr"); A(e, "bak", T["KARAR"] + 0.5, 0.0, 0.3, 0.0)
A(e, "gozKis", T["KARAR"], 0, 0)
A(e, "egil", T["KARAR"], 1); A(e, "tilt", T["KARAR"], 1)
# --- 5a: floresanlar sönerken: önce fark etmez, son ışık sönünce kıpırdamaz, nefesi yavaşlar
A(e, "duygu", T["SONDUR"][3], "supheli"); A(e, "bak", T["SONDUR"][4], -0.15, 0.1, 0.0)
A(e, "nefes", T["SONDUR"][5], 0.8)
# --- 5c: önce gözler yana kayar (baş gelmez), sonra yere, sonra iz boyunca yukarı
A(e, "duygu", T["C5c"], "korkuGercek")
H.don(e, T["C5c"] + 0.25, (-0.15, 0.1, 0.0), (-0.75, 0.05, 0.0), sure=0.05)        # yalnız göz
H.don(e, T["C5c"] + 0.85, (-0.75, 0.05, 0.0), (-0.5, 0.85, -0.45), sure=0.35)      # baş yere (arkaya-aşağı)
A(e, "bak", T["YER"] + 0.1, -0.5, 0.85, -0.45)
H.don(e, T["YER"] + 0.4, (-0.5, 0.85, -0.45), (-0.55, -0.7, -0.6), sure=0.7)       # iz boyunca yukarı (TV)
A(e, "gozSok", T["C5c"], 0.3); A(e, "gozSok", T["YER"] + 0.9, 0.7)
A(e, "nefes", T["YER"] + 0.9, 0.3)
# --- 5d: arkasını döner (kesmede), TV'ye bakar; yavaşça bir adım geri, telefon kalça hizasında
e["sirt"] = [[0, 0], [T["C5d"] - 0.01, 0], [T["C5d"], 1], [T["GUL"] - 0.01, 1], [T["GUL"], 0]]
A(e, "bak", T["C5d"], 0.0, -0.75, 0.0)
e["yerW"] = [[0, EX, EZ, 1.62, 0], [T["CIKB"], EX, EZ, 1.62, 0], [T["CIKB"] + 1.1, EX + 0.06, 0.98, 1.62, 0], [SON, EX + 0.06, 0.98, 1.62, 0]]   # yavaşça bir adım geri
A(e, "egil", T["C5d"], -2); A(e, "egil", T["CIKB"] + 0.9, -4)
# sırt görünüşünde eller gövdenin önünde olamaz: kollar yanlarda, telefon kalça hizasında
A(e, "elL", T["C5d"] + 0.4, -85, -455); A(e, "elL", T["C5d"] + 0.9, -92, -445)
A(e, "elR", T["C5d"] + 0.5, 78, -445); A(e, "elR", T["CIKB"] + 0.9, 82, -440)
A(e, "nefes", T["C5d"], 0.2); A(e, "nefes", T["BEL"], 0.15)
A(e, "egil", T["PAT"] - 0.02, -4); A(e, "egil", T["PAT"] + 0.06, -9); A(e, "egil", T["PAT"] + 0.4, -5)   # düşüşte irkilir
# --- 6b: kameraya döner (kesmede): bastırılmış gülme; önce gözler aşağıda (Samara), sonra kameraya, dudaklar sıkılır, el ağza
A(e, "duygu", T["GUL"], "zorGulumse"); A(e, "bak", T["GUL"], -0.35, 0.55, -0.2)
H.don(e, T["GUL"] + 0.7, (-0.35, 0.55, -0.2), (0.0, 0.05, 0.0), sure=0.3)          # aşağıdan (Samara) kameraya
A(e, "elL", T["GUL"], -92, -445); A(e, "elR", T["GUL"], 82, -440)
A(e, "elL", T["GUL"] + 0.35, -30, TEL_Y + 40)        # dönünce telefonu yine göğsüne kaldırır
A(e, "elR", T["GUL"] + 0.9, 150, -520); A(e, "elR", T["GUL"] + 1.25, 25, -680); A(e, "elPozR", T["GUL"] + 1.0, "rahat")
A(e, "duygu", T["GUL"] + 1.25, "gulen")
for i in range(int((SON - T["GUL"] - 1.25) / 0.16)):
    A(e, "egil", T["GUL"] + 1.3 + i * 0.16, 2 + (1.2 if i % 2 else -0.2))
A(e, "nefes", T["GUL"] + 1.2, 3.4)
A(e, "gozKis", T["GUL"] + 1.2, 0.45, 0.45)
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
kes(T["C1c"], "T", "1c akış"); tcam(T["C1c"], T["SW4"] + 0.2, (540, 960, 1.04), (540, 950, 1.0))
# Sahne 2 (telefonda kalır; halka yavaşça yaklaşır)
kes(T["SW4"] + 0.2, "T", "2a halka"); tcam(T["SW4"] + 0.2, T["SW5"], (540, 930, 1.0), (540, 880, 1.12))
kes(T["SW5"], "T", "2b kuyu uzak, çocuk"); tcam(T["SW5"], T["OTO"], (540, 960, 1.0), (540, 955, 1.03))
kes(T["OTO"], "T", "2d kendi kayar"); tcam(T["OTO"], T["C2dR"], (540, 960, 1.0), (540, 900, 1.14))
kes(T["C2dR"], "M", "2d bıkkın"); kcek(T["C2dR"], T["C2dT"], *yakin(1950, 2000, x=0.47, hy=1.42))
kes(T["C2dT"], "T", "parmak iner + sessizlik"); tcam(T["C2dT"], T["SU"], (540, 960, 1.0), (548, 990, 1.1))
# Sahne 3
kes(T["SU"], "T", "3b cam su olur, el çıkar"); tcam(T["SU"], T["C3c"], (548, 990, 1.1), (505, 1085, 1.3))
kes(T["C3c"], "T", "3c parmak ekstrem"); tcam(T["C3c"], T["GOZ"], (590, 1225, 2.1), (595, 1230, 2.3))
kes(T["GOZ"], "T", "3c tek göz"); tcam(T["GOZ"], T["GOZ1"], (668, 1118, 3.4), (669, 1114, 3.75))
kes(T["C3d"], "M", "3d Lan"); kcek(T["C3d"], T["C3dT"], *yakin(1650, 1600))
kes(T["C3dT"], "T", "3d el yoklar, geri girer"); tcam(T["C3dT"], T["GERI"] + 0.3, (540, 1000, 1.08), (540, 1010, 1.12))
# Sahne 4: TEK GENİŞ-YAKIN PLAN: telefonun alt yarısı (kız + dikiş + başparmak) — sıkışma okunur, kesme yok
kes(T["GERI"] + 0.3, "T", "4a emekler, kenara tutunur"); tcam(T["GERI"] + 0.3, T["SERT"], (550, 1130, 1.3), (552, 1180, 1.4))
kes(T["SERT"], "T", "4a-4c sıkışma"); tcam(T["SERT"], T["C4d"], (552, 1180, 1.4), (554, 1185, 1.46))
kes(T["C4d"], "T", "4d yeter"); tcam(T["C4d"], T["C4e"], (554, 1185, 1.46), (552, 1200, 1.56))
kes(T["C4e"], "M", "4e sırıtış, Sürtük seni"); kcek(T["C4e"], T["SAHTE"], *yakin(1900, 1980, x=0.55))
kes(T["SAHTE"], "T", "4f sahte kaydırma, bırakır, kararır"); tcam(T["SAHTE"], T["KARAR"], (552, 1170, 1.42), (545, 1000, 1.2))
kes(T["KARAR"], "T", "4f yansıma"); tcam(T["KARAR"], T["C5a"], (540, 960, 1.15), (520, 760, 1.22))
# Sahne 5
kes(T["C5a"], "M", "5a geniş"); kcek(T["C5a"], T["C5b"], (0.95, 1.42, -1.05, EX, 1.78, 1.6, 1250, 0), (0.92, 1.42, -0.95, EX, 1.78, 1.6, 1270, 0))
kes(T["C5b"], "M", "5b TV alt kenarı"); kcek(T["C5b"], T["C5c"], (0.55, 1.9, 1.0, 0.36, 2.12, 1.8, 2500, 0), (0.55, 1.9, 1.04, 0.36, 2.12, 1.8, 2600, 0))
kes(T["C5c"], "M", "5c duyar"); kcek(T["C5c"], T["YER"], *yakin(1850, 1950, hy=1.42))
kes(T["YER"], "M", "5c gölcük + tilt"); kcek(T["YER"], T["C5d"], (0.95, 2.1, 0.7, 0.42, 0.0, 1.66, 1300, 0), (0.95, 2.1, 0.7, 0.36, 1.9, 1.8, 1300, 0))
# 5d: alçak açı (Ece'nin omzu önde, TV ve çıkış kadrajı doldurur); baş sarkınca daha yakın açıya kesme (hareket üstünde)
kes(T["C5d"], "M", "5d alçak açı: eller, baş"); kcek(T["C5d"], T["CIKB"], (0.95, 1.3, 0.3, 0.36, 2.0, 1.8, 1500, 0), (0.93, 1.3, 0.35, 0.36, 2.0, 1.8, 1600, 0))
kes(T["CIKB"], "M", "5d omuzlar, bel"); kcek(T["CIKB"], T["DUS"] + 0.3, (0.9, 1.3, 0.7, 0.36, 1.85, 1.8, 1500, 0), (0.88, 1.3, 0.74, 0.36, 1.8, 1.8, 1560, 0))
# Sahne 6: düşüş TEK GENİŞ YAN PLAN (TV + döşeme aynı karede, ölçek okunur); yerde sessizlik ve "Ahh belimm" aynı planda
# tezgâhın ARKASINDAN (tezgâh önünden döşeme görünmüyordu): Ece solda sırtı dönük, TV ve döşeme aynı karede
kes(T["DUS"] + 0.3, "M", "6a düşüş"); kcek(T["DUS"] + 0.3, L["B_01"] - 0.25, (1.35, 1.4, 0.85, 0.3, 1.3, 1.72, 720, 0), (1.34, 1.38, 0.87, 0.3, 1.25, 1.72, 735, 0))
kes(L["B_01"] - 0.25, "M", "6a yerde: Ahh belimm"); kcek(L["B_01"] - 0.25, T["GUL"], (-1.05, 1.75, 1.05, -0.15, 0.0, 1.5, 1100, 0), (-1.02, 1.72, 1.07, -0.15, 0.0, 1.5, 1160, 0))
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
# baş aşağı çıkış: halka2d kuyuKizDugum (cik 0..0.25 eller kenarı kavrar, ..0.6 baş/saç sarkar, ..1 omuzlar sırayla bele kadar)
# filmdeki gibi YAVAŞ ve kesik: kısa duraksamalar (2-4 kare), sonra kayma; her atlamada TV parazitlenir
CIK = [(0.0, 0.0), (0.35, 0.08), (0.55, 0.1), (1.0, 0.22), (1.2, 0.25), (1.7, 0.4), (1.95, 0.42), (2.35, 0.58), (2.6, 0.6),
       (3.0, 0.72), (3.25, 0.74), (3.7, 0.86), (3.95, 0.88), (4.45, 0.99), (4.6, 1.0)]
KUYU = {"cik": [[0, 0]], "sark": [[0, 0.5], [T["CIK0"] + 1.2, 0.5], [T["CIKB"], 0.85], [T["BEL"], 0.9]],
        "omuz": [[0, 0], [T["CIK0"] + 2.9, 0], [T["CIK0"] + 3.25, -1], [T["CIK0"] + 3.7, -1], [T["CIK0"] + 3.95, 1], [T["CIK0"] + 4.45, 1], [T["BEL"], 0]],
        "goz": [[0, 0]],
        # ağırlık öne kayar (0..0,3, yavaş), sonra serbest düşüş (0,3..1, ivmeli; halka2d karesel)
        "dus": [[0, 0], [T["DUS"], 0], [T["DUS"] + 0.45, 0.3], [T["PAT"], 1]],
        "yer": [0.05, 1.62, 184], "kipir": [[0, 0], [T["PAT"] + 0.3, 0], [T["PAT"] + 0.45, 1], [T["PAT"] + 0.7, 0], [L["B_01"], 0], [L["B_01"] + 0.2, 0.6], [ve("B_01"), 0.3]],
        "kavrar": [[0, 0], [T["CIK0"] + 1.0, 0], [T["CIK0"] + 1.3, 1], [T["BEL"], 1], [T["KRAK"], 1.4]],
        "belEl": [[0, 0], [ws("B_01", 1) - 0.3, 0], [ws("B_01", 1) + 0.5, 1]], "nefes": [[0, 1]]}
KUYU["agiz"] = [[0, 0]] + agiz_kf("B_01")      # "Ahh, belimm!": yüz saçın altında; inleme sırtta (hece başına kabarma)
CIZ = []
for dt, c in CIK:
    KUYU["cik"].append([R3(T["CIK0"] + dt), c])
    if c > 0 and dt in (0.35, 1.0, 1.7, 2.35, 3.0, 3.7, 4.45):
        CIZ.append([R3(T["CIK0"] + dt - 0.03), R3(T["CIK0"] + dt + 0.1)])
KUYU = {k: (v if k == "yer" else [[R3(a[0]), *a[1:]] for a in v]) for k, v in KUYU.items()}
DAM = T["DAMLA"]
SU724 = {"kaynak": [0.36, 2.19, 1.72], "yer": [0.36, 1.66], "damlalar": DAM,
         "golcuk": [[0, 0.0], [T["C5b"] + 0.3, 0.0], [DAM[1] + 0.2, 0.08], [T["YER"], 0.32], [T["C5d"], 0.42], [T["PAT"], 0.5], [T["PAT"] + 0.3, 0.75], [SON, 0.78]],
         "iz": [[0, 0.0], [0.4, 0.0], [8.0, 0.12], [T["C5a"], 0.18], [T["C5b"], 0.6], [T["YER"], 1.0]],
         "yansit": [[0, 0], [T["C5b"], 0], [T["C5c"], 1]], "ekran": [0.04, 0.68, 2.215, 2.575, 1.8], "sicra": T["PAT"]}
ORTAK = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK], "kar": {"yan": {"ece": e}},
         "flor": [[0, 1.0], [T["SUS"], 1.0], [T["SU"] + 1.0, 0.75], [T["CEK"], 1.0], [T["SONDUR"][5], 1.0], [T["SONDUR"][5] + 0.02, 0.3]],
         "florTek": FT, "saat": [[0, "03:00"]],
         "tvMod": [[0, 4], [T["TVAC"], 5], [T["TVHALKA"], 6], [T["C5d"] + 0.25, 7], [T["PAT"] + 0.2, 5]],
         "tvYak": [[0, 0.9]], "tvKar": [[0, 0.75]], "kuyuKiz": KUYU, "su724": SU724,
         "cizir": CIZ + [[T["KRAK"], R3(T["KRAK"] + 0.2)]],
         "sars": [[0, 0], [T["PAT"], 0], [T["PAT"] + 0.02, 0.32], [T["PAT"] + 0.28, 0]],
         "titre": {"yan": 1.0}}

# ================================================================== SES (efekt): küresel zaman; kaynak: tools/b18_ses.py (ücretsiz türevler)
E = lambda t, ad, v=0.5, **k: {"name": ad if "/" in ad else f"b17/{ad}", "at": R3(t), "volume": v, **k}
SFX = []
for i, t in enumerate([T["SW0"], T["SW1"], T["SW2"], T["SW3"], T["SW4"], T["SW5"], T["SW6"]]):
    SFX.append(E(t - 0.02, f"tik{i % 3}", 0.45))
    SFX.append(E(t, f"vuh{i % 6}", 0.28))
# akış videolarının mini müzikleri (kaydırınca kesilir)
for t0, t1, ad in [(T["SW0"] + 0.1, T["SW1"], "j_araba"), (T["SW1"] + 0.15, T["SW2"], "j_villa"), (T["SW2"] + 0.15, T["SW3"], "j_cati"), (T["SW3"] + 0.12, T["SW4"], "j_araba2"),
                   (T["SW6"] + 0.15, T["OTO"] + 1.0, "j_cocuk")]:
    d = min(0.7, t1 - t0)
    SFX.append(E(t0, ad, 0.16, sure=R3(d), zarf=[[0, 1], [max(0.0, d - 0.08), 1], [d, 0]]))
SFX.append(E(T["DON1"] + 0.15, "efekt/el_whoosh_kay", 0.35, kirp=0.3, sure=0.6))      # 1b: telefon kameraya
SFX.append(E(T["SW4"] + 0.15, "halka_cizirti", 0.35))
SFX.append(E(T["SW5"] + 0.2, "efekt/korku_drone", 0.12, sure=0.9, zarf=[[0, 0], [0.15, 1], [0.8, 1], [0.9, 0]]))
SFX.append(E(T["OTO"], "efekt/korku_drone", 0.1, sure=R3(T["SUS"] - T["OTO"]), zarf=[[0, 0], [1.2, 1], [R3(T["SUS"] - T["OTO"]), 1.2]]))
SFX.append(E(T["KADIN"], "efekt/b12s_kut", 0.55))
# 3: sessizlik — kısık ekran cızıltısı, tek damla, ıslak çıkış, ters nefes, kalp
SFX.append(E(T["SUS"] + 0.1, "ekran_vizilti", 0.25))
SFX.append(E(T["CEV"] + 1.2, "gdamla1", 0.35))
SFX.append(E(T["CEV"], "efekt/b10_sap", 0.12)); SFX.append(E(T["CEV"] + 0.45, "efekt/b10_sap", 0.1)); SFX.append(E(T["CEV"] + 0.8, "efekt/b10_sap", 0.14))
SFX.append(E(T["CEV"] + 0.72, "floresan_son", 0.22))
SFX.append(E(T["SU"] - 0.1, "efekt/korku_drone", 0.18, kirp=2.0, sure=R3(T["CEK"] - T["SU"] + 0.1), zarf=[[0, 0], [0.8, 1], [R3(T["CEK"] - T["SU"]), 1], [R3(T["CEK"] - T["SU"] + 0.1), 0]]))
SFX.append(E(T["SU"] + 0.05, "efekt/b13_islak2", 0.25, kirp=1.0, sure=1.2, zarf=[[0, 0], [0.3, 1], [1.2, 0]]))
SFX.append(E(T["ELC"], "islak_cikis", 0.5))
SFX.append(E(T["ELC"] + 0.6, "ters_nefes", 0.45))
for i in range(4):
    SFX.append(E(T["ELC"] + 0.3 + 0.62 * i + _rd.uniform(-0.03, 0.03), "kalp_tek", 0.32 + 0.06 * i, perde=R3(_rd.uniform(0.95, 1.04))))
SFX.append(E(T["KAV"] + 0.05, "islak_kavra", 0.55))
SFX.append(E(T["GOZ"], "efekt/b10_sub", 0.35, sure=0.5))
SFX.append(E(T["CEK"] - 0.02, "efekt/el_whoosh_kay", 0.4, kirp=0.35, sure=0.5))
SFX.append(E(T["CEK"] + 0.05, "efekt/b13_islak3", 0.2, kirp=2.4, sure=0.4))
# 4: el suya geri girer (sıçrama), emekleme (ıslak sürtünme), her ezilmede kaydırma + çıt + lastik gerilmesi
SFX.append(E(T["GERI"], "islak_cikis", 0.4))
for i in range(4):
    SFX.append(E(T["GERI"] + 0.2 + 0.28 * i, "efekt/b13_islak3", 0.12, kirp=1.0 + 0.3 * i, sure=0.3, perde=R3(_rd.uniform(0.9, 1.1))))
SFX.append(E(T["TUT"], "efekt/b12s_kut", 0.25))
for i, t in enumerate(SW_ALL):
    SFX.append(E(t, f"vuh{(i + 2) % 6}", 0.4 + 0.05 * i)); SFX.append(E(t + 0.12, "cit", 0.38 + 0.07 * i, perde=R3(_rd.uniform(0.88, 1.12))))
    SFX.append(E(t + 0.08, "efekt/b12s_lastik", 0.16 + 0.03 * i, sure=0.35, perde=R3(_rd.uniform(0.9, 1.12))))
SFX.append(E(T["C4d"] + 0.1, "efekt/b12p3s_yaratik_nefes", 0.16, sure=1.0))
SFX.append(E(T["BIRAK"], "efekt/whoosh", 0.3, kirp=0.3, sure=0.45))
SFX.append(E(T["BIRAK"] + 0.32, "j_dans", 0.12, sure=0.6, zarf=[[0, 1], [0.5, 1], [0.6, 0]]))
SFX.append(E(T["KARAR"], "efekt/b10_sub", 0.25, sure=0.6))
SFX.append(E(T["TVAC"], "tv_ac", 0.35, zarf=[[0, 0.6], [0.6, 0.6]]))
# 5
SFX.append(E(T["C5a"], "efekt/parazit", 0.12, sure=0.5))
SFX.append(E(T["C5a"], "halka_cizirti", 0.18, zarf=[[0, 1], [1.2, 1]]))
for t in SONDUR:
    SFX.append(E(t - 0.04, "floresan_son", R3(_rd.uniform(0.32, 0.42)), perde=R3(_rd.uniform(0.88, 1.12))))
SFX.append(E(T["SONDUR"][5] + 0.2, "efekt/korku_drone", 0.16, sure=R3(T["DUS"] - T["SONDUR"][5]), zarf=[[0, 0], [1.5, 1], [R3(T["DUS"] - T["SONDUR"][5] - 0.4), 1.3], [R3(T["DUS"] - T["SONDUR"][5]), 0]]))
_dv = []
for i, t in enumerate(DAM):
    _dv.append(_rd.choice([v for v in range(4) if not _dv or v != _dv[-1]]))
    SFX.append(E(t + 0.42, f"gdamla{_dv[-1]}", R3((0.42 if t < T["C5d"] else 0.28) * _rd.uniform(0.8, 1.05)), perde=R3(_rd.uniform(0.88, 1.12))))
for a, b in CIZ:
    SFX.append(E(a, "efekt/parazit", R3(_rd.uniform(0.16, 0.22)), kirp=R3(_rd.uniform(0, 0.4)), sure=0.22, perde=R3(_rd.uniform(0.9, 1.1))))
SFX.append(E(T["CIK0"] + 0.3, "gicir_cerceve", 0.3)); SFX.append(E(T["CIK0"] + 3.0, "gicir_cerceve", 0.25))
SFX.append(E(T["CIK0"] + 1.2, "efekt/b12p3s_yaratik_nefes", 0.25))
SFX.append(E(T["KRAK"], "krak", 0.6))
# 6
SFX.append(E(T["DUS"] + 0.4, "efekt/whoosh", 0.3, kirp=0.3, sure=0.45))
SFX.append(E(T["PAT"], "efekt/b13p3_dusus", 0.8)); SFX.append(E(T["PAT"] + 0.02, "sapirti", 0.7))
SFX = sorted([s for s in SFX if s["volume"] > 0], key=lambda s: s["at"])
# market ortamı: kısık (0,045) — vakum (2b), sessizlik (3a-3d), düşüşten sonra bir an tam sessizlik
AMB = [[0, 1], [T["SW5"] + 0.25, 1], [T["SW5"] + 0.4, 0.0], [T["SW6"] + 0.3, 0.0], [T["SW6"] + 0.45, 1], [T["SUS"] - 0.02, 1], [T["SUS"] + 0.1, 0],
       [T["CEK"], 0], [T["CEK"] + 0.1, 1], [T["C5a"], 1], [T["SONDUR"][5], 0.35], [T["PAT"] + 0.3, 0.35], [T["PAT"] + 0.4, 0.1], [L["B_01"], 0.1], [L["B_01"] + 0.3, 0.35], [SON, 0.35]]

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


WHO = {"ece": "ece_crop_etek", "kiz": "kiz724"}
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
            if r in ("P_03", "P_02", "P_04"):
                bb["altyazi"] = "alt"         # sıkışma planı: kızın elleri/dikiş altyazı bandında kalmasın (altyazı telefonun altına)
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
