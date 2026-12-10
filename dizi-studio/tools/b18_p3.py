"""7/24 Bölüm 17 "Kaydırma" PARÇA 3 (dosyalar 724-18-p3*): KASA. Görüntü: goruntu-yonetmeni. Kullanıcı metni: docs/diziler/724/b17-senaryo.md "Parça 3".
TERS KÖŞE KOMEDİ: P2'nin kararmasından DOĞRUDAN kasaya kesilir (geçiş yazısı yok). Aynı market, aynı gece (03:00), aynı Ece (ece_crop_etek), aynı Samara
(ıslak, saç önde; kuyuAyakta). Sıradan, yorgun gece alışverişi; komik olan donukluk ve sıradanlık (abartı yüz yok, anime efekti yok).
2D, market "yan" dünyası (Inserts18 b8_market). Kat planı:
  Ece kasada, tezgâhın arkasında E (-0.55, 0.85), yüzü müşteriye (-Z); sağında (batı) yazar kasa (X -1.45..-1.0), arkasında sigara dolabı (arka duvar).
  Samara müşteri tarafında S (-0.5, -0.25), yüzü Ece'ye (+Z), dolaba/rafa karşı. Tezgâhta 12'li kağıt havlu kolisi (Ece'nin sağ önünde).
180°: kamera hep doğu yanında (S1 yan iki kişi; S2 Samara'nın omzu üstünden Ece; S3 Ece'nin omzu üstünden Samara) -> Samara hep solda, Ece sağda.
SES-ESNEK: replik süreleri ve kelime zamanları public/voice/724-18-p3-ses/manifest.json'dan; ağız ve altyazı aynı kaynaktan.
Kullanım: python3 tools/b18_p3.py [--zaman | --kadraj]  -> public/episodes/724-18-p3.json + public/voice/724-18-p3/manifest.json
"""
import json
import math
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
VF = 2 / KARE                        # Episode: ses vuruş başından 2 kare sonra başlar
fr = lambda v: round(round(v * KARE) / KARE, 4)
EP = "724-18-p3"
U = 507                               # rig birimi / metre (göz hizası boy·0,93 = 765 birim)

# ================================================================== REPLİKLER (tek kaynak; altyazı kullanıcının yazdığı gibi)
REPLIK = {"K_01": ("Evet 1 koli kağıt havlu, 1 de kısa parlament alıyım.", "kiz"), "K_02": ("Yaşın tutuyomu. Yaşın kaç?", "ece"),
          "K_03": ("150", "kiz"), "K_04": ("yarasınn, şifa olsun", "ece"), "K_05": ("poşet veriyim mi?", "ece"), "K_06": ("olur", "kiz")}
# tek kelimelik Whisper hizası kaba: enerji zarfından ölçülen hece zamanları (ağız bunlardan üretilir)
KELIME = {"K_03": [("Yüz", 0.05, 0.22), ("elli", 0.25, 0.64)], "K_06": [("Olur", 0.05, 0.55)]}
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


SD = f"{K}/public/voice/724-18-p3-ses"
MS = json.load(open(f"{SD}/manifest.json"))
TAKE = {}
for r, (metin, kim) in REPLIK.items():
    tk = dict(MS[r])
    tk["words"] = [{"w": x["w"], "start": x["start"], "end": x["end"]} for x in tk["words"]]
    if r in KELIME:
        tk["mouth"] = agiz_kue([{"w": w, "start": a, "end": b} for w, a, b in KELIME[r]])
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


def agiz_kf(r, oran=1.0):
    """replik ağız işaretlerinden açıklık anahtarları (KuyuKiz agiz 0..1)"""
    ac = {"A": 1.0, "E": 0.7, "I": 0.45, "O": 0.85, "U": 0.55, "M": 0.0, "F": 0.2, "L": 0.4, "X": 0.0}
    out = [[R3(L[r] + VF - 0.01), 0]]
    for c in TAKE[r]["mouth"]:
        out.append([R3(L[r] + VF + c["t"]), R3(ac.get(c["v"], 0.3) * oran)])
    out.append([R3(ve(r) + 0.05), 0])
    return out


# ================================================================== ZAMAN ÇİZELGESİ (her olay bir öncekine bağlı)
T = {}
T["BIP1"] = 0.1                         # kesme anında: okuyucu koliyi okur (bip), ekranda tutar belirir
at("K_01", T["BIP1"] + 0.62)            # "Evet..." (Ece'nin "başka?" sorusuna cevap gibi; soru duyulmaz, sahne ortasından girer)
T["C2"] = R3(ws("K_01", 5) - 0.1)       # "1 de kısa parlament": Ece (Samara'nın omzu üstünden)
T["PARL"] = ws("K_01", 8)               # "parlament": Ece'nin gözü dolaba kayar (baş gelmez), geri döner
at("K_02", ve("K_01") + 0.38)           # "Yaşın tutuyo mu? ... Yaşın kaç?"
T["C3"] = R3(ve("K_02") + 0.12)         # ters: Samara
at("K_03", T["C3"] + 0.42)              # "150" (saç hafif aralanır, çene ve ağız görünür)
T["C4"] = R3(ve("K_03") + 0.18)         # Ece: bir göz kırpışı kadar duraksama (çiğneme durur)
T["KIRP"] = R3(T["C4"] + 0.12)
at("K_04", T["KIRP"] + 0.55)            # "Yarasın, şifa olsun" (dolaba döner)
T["DON"] = R3(ws("K_04", 1) - 0.05)     # "şifa": göz -> baş dolaba
T["C5"] = R3(ws("K_04", 2) + 0.05)      # geniş: sırtı dönük, dolaptan paket alır
T["AL"] = R3(T["C5"] + 0.55)            # paket elde
T["C6"] = R3(T["AL"] + 0.62)            # Ece önden: paketi okutur
T["BIP2"] = R3(T["C6"] + 0.5)
T["POS"] = R3(T["BIP2"] + 0.55)         # okuyucuyu bırakır, tezgâhın altından katlı poşet
at("K_05", T["POS"] + 0.32)             # "Poşet vereyim mi?"
T["C7"] = R3(ve("K_05") + 0.1)          # ters: Samara "Olur."
at("K_06", T["C7"] + 0.36)
T["C8"] = R3(ve("K_06") + 0.12)         # Ece: poşeti açar (silker), paketi koyar, uzatır; Samara'nın eli alır; Ece telefona
T["SILK"] = R3(T["C8"] + 0.12)
T["KOY"] = R3(T["SILK"] + 0.55)
T["UZAT"] = R3(T["KOY"] + 0.42)
T["ALIR"] = R3(T["UZAT"] + 0.62)        # Samara'nın eli poşeti kavrar
T["BIRAK"] = R3(T["ALIR"] + 0.12)
T["TEL"] = R3(T["BIRAK"] + 0.3)         # Ece telefonu alır (tezgâhtan), kaydırır
T["KAYDIR"] = R3(T["TEL"] + 0.75)
SON = R3(T["KAYDIR"] + 1.05)
for a, b in zip(sorted(L, key=L.get)[:-1], sorted(L, key=L.get)[1:]):
    assert ve(a) <= L[b] + 0.05, ("replik çakışması", a, b, ve(a), L[b])

# ================================================================== KAT PLANI
E = (-0.55, 0.85)                       # Ece (tezgâhın 0,2 m arkasında)
S = (-0.5, -0.25)                       # Samara (tezgâhın 0,22 m önünde)
BOY_E, BOY_S = 1.62, 1.55
KOLI = (-0.86, 0.3)                     # kağıt havlu kolisi (taban merkezi), Ece'nin sağ önü
KOLI_O = (0.36, 0.3, 0.26)              # w, h, d


# ================================================================== KAMERALAR (yanKam: x, y, z, hx, hy, hz, f, roll, vy)
def kam(x, y, z, hx, hy, hz, f, roll=0, vy=960):
    return (R3(x), R3(y), R3(z), R3(hx), R3(hy), R3(hz), R3(f), roll, vy)


def ots(on, hedef, **kw):
    return tuple(H.yan_ots(on, hedef, **kw)) + (960,)


def it_(k, df=60, dx=0.0, dz=0.0):
    return (R3(k[0] + dx), k[1], R3(k[2] + dz), k[3], k[4], k[5], R3(k[6] + df), k[7], k[8])


# S1: iki kişi, doğudan (müşteri tarafı, tezgâhın sağ ucunun önünden): Samara solda, Ece sağda, arkada sigara dolabı; sabit (deadpan)
K1 = kam(0.62, 1.36, -0.95, -0.66, 1.12, 0.36, 1420)
# S2: Samara'nın sol omzu üstünden Ece (Samara kadrajın sol kenarında, saçı/omzu ön planda)
K2 = ots(S, E, xe=-330, xs=640, d=0.5, yk=1.5, f=1500, hs=1.42)
# S3: Ece'nin omzu üstünden Samara (Ece sağ kenarda)
K3 = ots(E, S, xe=1900, xs=520, d=0.55, yk=1.45, f=2700, hs=1.36)
# S5: geniş, müşteri tarafından yüksek: Samara'nın sırtı, tezgâh, Ece sırtı dönük dolapta, "18 YAŞ ALTINA SİGARA SATILMAZ" levhası
K5 = kam(1.0, 1.7, -1.25, -1.1, 1.2, 1.2, 1000)
# S8: S2 ile aynı eksen, biraz geniş (poşet el değiştirir)
K8 = ots(S, E, xe=-300, xs=630, d=0.55, yk=1.48, f=1360, hs=1.36)

YK = []
SHOTS = []


def kes(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


kes(0, T["C2"], K1, it_(K1, 25), "S1 iki kişi: bip, Evet...")
kes(T["C2"], T["C3"], K2, it_(K2, 150), "S2 Ece dinler, yaşın kaç (yavaş itme)")
kes(T["C3"], T["C4"], K3, it_(K3, 40), "S3 Samara: 150")
kes(T["C4"], T["C5"], it_(K2, 170), it_(K2, 230), "S4 Ece: göz kırpışı, yarasın")
kes(T["C5"], T["C6"], K5, it_(K5, 30), "S5 geniş: dolaptan paket")
kes(T["C6"], T["C7"], K2, it_(K2, 60), "S6 Ece: okutur, poşet vereyim mi")
kes(T["C7"], T["C8"], it_(K3, 60), it_(K3, 90), "S7 Samara: olur")
kes(T["C8"], SON, K8, it_(K8, 30), "S8 poşet el değiştirir, telefon")
YK.sort(key=lambda r: r[0])


def kam_at(t):
    """t anındaki kamera (yanKam doğrusal değil, smoothstep; kare hesabı için yaklaşık yeter)"""
    for i in range(len(YK) - 1):
        a, b = YK[i], YK[i + 1]
        if a[0] <= t < b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0])
            u = u * u * (3 - 2 * u)
            return tuple(x + (y - x) * u for x, y in zip(a[1:], b[1:]))
    return tuple(YK[-1][1:])


def ekran_olcek(k, X, Z, boy):
    """Inserts18 ile aynı: ayak ekran noktası + rig ölçeği (1000 = 1:1)"""
    fx, fy, _ = H.yan_proj(k, X, 0, Z)
    gx, gy, _ = H.yan_proj(k, X, boy * 0.93, Z)
    return fx, fy, (fy - gy) / 765 * 1000


def el_ekran(k, kisi, boy, el):
    fx, fy, sz = ekran_olcek(k, kisi[0], kisi[1], boy)
    return (R3(fx + el[0] * sz / 1000), R3(fy + el[1] * sz / 1000), sz / 1000)


# ================================================================== ECE (B16 ile birebir; yorgun gece kasiyeri: sakız, yarı kapalı gözler, rutin hareket)
e = H.karakter("ece_crop_etek", mk=H.MK_ECE, lookEk={"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}, duyguGecis=0.35, dogal=0.3, kolSabit=True)
e["yerW"] = [[0, E[0], E[1], BOY_E, 0]]
# sakız: çiğneme aralıkları (konuşurken durur; "150"den sonra bir an durur), yanak çok hafif
CIGNE = [[0.0, R3(L["K_02"] + 0.02)], [R3(ve("K_02") + 0.15), T["KIRP"]], [R3(T["KIRP"] + 0.42), R3(L["K_04"] + 0.03)],
         [R3(ve("K_04") + 0.1), R3(L["K_05"] + 0.02)], [R3(ve("K_05") + 0.15), SON]]
e["cigneAra"] = CIGNE
e["yanak"] = [[0, 0.1]]
A(e, "duygu", 0, "yorgun")
A(e, "gozKis", 0, 0.22, 0.22)
A(e, "nefes", 0, 1.0)
# eller: sağ elde okuyucu (koli üstünde), sol el tezgâhın kenarında
BAS_R = H.yan_el_dunya(K1, E, (KOLI[0] + 0.12, 1.2, KOLI[1] + 0.12), BOY_E)   # okuyucu kolinin üstünde (S1 kamerasında)
DIN_R = (-110, -472)                     # okuyucu elde, tezgâhın üstünde dinlenir
e["tutL"] = [[0, "barkodOkuyucuIsik"], [T["BIP1"] + 0.2, "barkodOkuyucu"]]
e["esyaAciL"] = [[0, 58], [T["BIP1"] + 0.3, 58], [T["BIP1"] + 0.6, 25]]
e["elL"] = [[0, *BAS_R]]
e["elR"] = [[0, 95, -472]]
e["elPozR"] = [[0, "rahat"]]
# okuduktan sonra okuyucuyu göğüs önüne çeker (bekler), sol el tezgâhta parmaklarıyla hafifçe tıkırdatır
H.jest(e, "elL", T["BIP1"] + 0.35, BAS_R, DIN_R, sure=0.4, hazirlik=0.05, asma=0.04)
for i in range(4):
    t = T["BIP1"] + 0.9 + 0.55 * i
    A(e, "elR", t, 95, -472); A(e, "elR", t + 0.08, 97, -479); A(e, "elR", t + 0.16, 95, -472)
# bakış: kesmede okuyucuya bakıyor -> önce gözler Samara'ya kalkar, sonra baş (küçük)
BAK_KOLI = (-0.2, 0.55, -0.1)
BAK_S1 = H.yan_bakis(K1, E, (S[0], 1.35, S[1]))
BAK_S2 = H.yan_bakis(K2, E, (S[0], 1.35, S[1]))
A(e, "bak", 0, *BAK_KOLI)
H.don(e, T["BIP1"] + 0.3, BAK_KOLI, BAK_S1, sure=0.35)
A(e, "tilt", 0, 1); A(e, "egil", 0, 1.5)
# S2'de kesme: bakış bu kamerada Samara'ya (kadrajın sol dışına)
A(e, "bak", T["C2"] - 0.01, *BAK_S1); A(e, "bak", T["C2"], *BAK_S2)
# "parlament": gözler arkadaki dolaba kayar (baş gelmez), sonra geri
H.don(e, T["PARL"] + 0.1, BAK_S2, (0.42, -0.1, BAK_S2[2]), sure=0.05)
H.don(e, T["PARL"] + 0.75, (0.42, -0.1, BAK_S2[2]), BAK_S2, sure=0.05)
# yavaş göz kırpmaları (sıkılmış) + bitişte burundan nefes
for tb in (T["BIP1"] + 1.6, T["C2"] + 0.35, ve("K_01") + 0.05):
    A(e, "goz", tb - 0.01, 0); A(e, "goz", tb + 0.1, 1); A(e, "goz", tb + 0.26, 1); A(e, "goz", tb + 0.4, 0)
A(e, "nefes", ve("K_01") - 0.1, 1.0); A(e, "nefes", ve("K_01") + 0.15, 2.2); A(e, "nefes", ve("K_01") + 0.55, 1.0)
# "Yaşın tutuyo mu?": gözler aşağı iner, yukarı çıkar (baştan ayağa süzer; baş kıpırdamaz); "Yaşın kaç?": düz bakış
A(e, "duygu", L["K_02"], "notr")
A(e, "gozKis", L["K_02"], 0.15, 0.15)
w1 = ws("K_02", 1)
A(e, "bak", w1, *BAK_S2); A(e, "bak", w1 + 0.35, BAK_S2[0], 0.5, BAK_S2[2]); A(e, "bak", w1 + 0.85, BAK_S2[0], -0.05, BAK_S2[2]); A(e, "bak", ws("K_02", 2), *BAK_S2)
A(e, "tilt", ws("K_02", 2), 1); A(e, "tilt", ws("K_02", 3), 2.5)
A(e, "duygu", ve("K_02") + 0.1, "yorgun"); A(e, "gozKis", ve("K_02") + 0.1, 0.22, 0.22)
# C4: "150" -> bir göz kırpışı kadar duraklama: çiğneme durur, tek yavaş kırpma, kaş kıpırdamaz; sonra omuz düzelir
kb = T["KIRP"]
A(e, "goz", kb - 0.01, 0); A(e, "goz", kb + 0.12, 1); A(e, "goz", kb + 0.3, 1); A(e, "goz", kb + 0.44, 0)
A(e, "tilt", T["C4"], 2.5); A(e, "tilt", kb + 0.5, 1)
# "Yarasın, şifa olsun": "şifa"da göz -> baş dolaba (sağ arkası; ekranın sağı), sol el omzunun üstünden dolaba kalkar
A(e, "duygu", L["K_04"], "notr")
H.don(e, T["DON"], BAK_S2, (0.6, -0.15, 0.55), sure=0.3)
H.jest(e, "elR", T["DON"] + 0.15, (95, -472), (150, -640), sure=0.3, hazirlik=0.04, asma=0.04)
# S5: sırtı dönük (kesmede dönmüş), sol el dolaba uzanır, paketi çeker
e["sirt"] = [[0, 0], [T["C5"] - 0.01, 0], [T["C5"], 1], [T["C6"] - 0.01, 1], [T["C6"], 0]]
A(e, "elR", T["C5"], 150, -720)
H.jest(e, "elR", T["C5"] + 0.05, (150, -720), (175, -795), sure=0.3, hazirlik=0.03, asma=0.03)
A(e, "elR", T["AL"] - 0.05, 175, -795); A(e, "elR", T["AL"] + 0.12, 170, -770); A(e, "elR", T["C6"] - 0.02, 150, -700)
A(e, "elL", T["C5"], *DIN_R); A(e, "elL", T["C6"] - 0.02, -100, -560)
e["tutR"] = [[0, None], [R3(T["AL"]), "sigaraPaket"]]
A(e, "bak", T["C5"], 0.0, -0.3, 0.0)
# S6: önden: sol elde paket göğüs önünde, sağ elle okutur (bip), okuyucuyu bırakır (eller kadraj altında), katlı poşetle gelir
A(e, "bak", T["C6"], 0.05, 0.5, -0.05)
A(e, "elR", T["C6"], 70, -560)
H.jest(e, "elR", T["C6"] + 0.08, (70, -560), (35, -568), sure=0.25, hazirlik=0.03, asma=0.03)
H.jest(e, "elL", T["C6"] + 0.1, DIN_R, (-60, -562), sure=0.28, hazirlik=0.03, asma=0.03)
e["esyaAciL"] += [[T["C6"], 25], [T["C6"] + 0.35, 10]]
e["tutL"] += [[T["BIP2"] - 0.02, "barkodOkuyucuIsik"], [T["BIP2"] + 0.18, "barkodOkuyucu"]]
# okuyucuyu bırak: el kadrajın altına iner, katlı poşetle döner; paket sol elden tezgâha (kadraj altı)
H.jest(e, "elL", T["BIP2"] + 0.22, (-60, -562), (-150, -430), sure=0.25, hazirlik=0.0, asma=0.0)
e["tutL"] += [[R3(T["BIP2"] + 0.5), "posetKatli"]]
e["esyaAciL"] += [[T["BIP2"] + 0.5, -10]]
H.jest(e, "elL", T["BIP2"] + 0.55, (-150, -430), (-70, -555), sure=0.3, hazirlik=0.0, asma=0.05)
A(e, "elR", T["BIP2"] + 0.25, 35, -568); A(e, "elR", T["BIP2"] + 0.5, 110, -470)
e["tutR"] += [[R3(T["BIP2"] + 0.5), None]]
A(e, "bak", T["BIP2"] + 0.25, 0.05, 0.6, -0.05)
H.don(e, L["K_05"] - 0.1, (0.05, 0.6, -0.05), BAK_S2, sure=0.2)
# "Poşet vereyim mi?": katlı poşeti hafifçe kaldırır (teklif), kaş yerinde, düz
A(e, "elL", ws("K_05", 0), -70, -555); A(e, "elL", ws("K_05", 0) + 0.25, -62, -575); A(e, "elL", ve("K_05") + 0.2, -66, -565)
A(e, "tilt", L["K_05"], 2); A(e, "egil", L["K_05"], 2.5)
# S8: "Olur"dan sonra (cevabı beklemeden zaten): poşeti silkeleyip açar, paketi (tezgâhtan) içine atar, Samara'ya uzatır
SILK_R = (-40, -585)
H.jest(e, "elL", T["SILK"] - 0.1, (-66, -565), SILK_R, sure=0.2, hazirlik=0.03, asma=0.05)
e["tutL"] += [[T["SILK"], "posetAcik"]]
e["esyaAciL"] += [[T["SILK"], 0]]
for i in range(3):   # silkeleme (naylon açılır)
    t = T["SILK"] + 0.04 + 0.13 * i
    A(e, "elL", t, SILK_R[0], SILK_R[1]); A(e, "elL", t + 0.065, SILK_R[0] + 6, SILK_R[1] + 14)
A(e, "elL", T["SILK"] + 0.45, *SILK_R)
A(e, "bak", T["SILK"], 0.05, 0.55, -0.05)
# paket: sol el tezgâhtan (kadraj altı) alır, poşetin ağzına bırakır
H.jest(e, "elR", T["SILK"] + 0.1, (110, -470), (60, -560), sure=0.25, hazirlik=0.0, asma=0.0)
e["tutR"] += [[R3(T["SILK"] + 0.22), "sigaraPaket"]]
H.jest(e, "elR", T["KOY"] - 0.25, (60, -560), (-10, -600), sure=0.22, hazirlik=0.02, asma=0.03)
e["tutR"] += [[T["KOY"], None]]
e["tutL"] += [[T["KOY"], "posetDolu"]]
H.jest(e, "elR", T["KOY"] + 0.05, (-10, -600), (110, -472), sure=0.3, hazirlik=0.0, asma=0.0)
# uzatır: sağ el poşeti Samara'ya (kadrajın sol önüne) doğru; bakış Samara'ya, sonra hemen tezgâha (telefon)
UZ_R = (-140, -600)
H.jest(e, "elL", T["UZAT"] - 0.3, SILK_R, UZ_R, sure=0.3, hazirlik=0.03, asma=0.03)
H.don(e, T["UZAT"] - 0.3, (0.05, 0.55, -0.05), H.yan_bakis(K8, E, (S[0], 1.35, S[1])), sure=0.15)
e["tutL"] += [[T["BIRAK"], None]]
A(e, "elPozL", T["BIRAK"], "rahat")
H.jest(e, "elL", T["BIRAK"] + 0.02, UZ_R, (-110, -470), sure=0.3, hazirlik=0.0, asma=0.0)
# telefon: gözler tezgâha (telefon), iki el aşağı -> telefonu göğüs önüne getirir, başparmakla kaydırır
A(e, "bak", T["BIRAK"] + 0.05, *H.yan_bakis(K8, E, (S[0], 1.35, S[1])))
A(e, "bak", T["BIRAK"] + 0.12, 0.05, 0.75, -0.05)
TEL_Y = -580
e["tutR"] += [[R3(T["TEL"] + 0.1), "telefonArka"]]
H.jest(e, "elR", T["TEL"] - 0.15, (110, -472), (110, -455), sure=0.2, hazirlik=0.0, asma=0.0)
H.jest(e, "elR", T["TEL"] + 0.12, (110, -455), (-20, TEL_Y), sure=0.35, hazirlik=0.0, asma=0.04)
H.jest(e, "elL", T["TEL"] + 0.2, (-110, -470), (-4, TEL_Y - 14), sure=0.35, hazirlik=0.0, asma=0.03)
e["elPozL"] += [[R3(T["TEL"] + 0.45), "isaret"]]
A(e, "bak", T["TEL"] + 0.3, 0.03, 0.62, 0.0)
# başparmak kaydırma
for i, t in enumerate((T["KAYDIR"], T["KAYDIR"] + 0.55)):
    A(e, "elL", t - 0.02, -4, TEL_Y - 14); A(e, "elL", t + 0.12, 2, TEL_Y - 44); A(e, "elL", t + 0.3, -4, TEL_Y - 14)
e["isikRenk"] = [[0, "#f6f3ec"], [R3(T["TEL"] + 0.45), "#eef2ff"]]
e["isik"] = {"anahtar": {"aci": -78, "renk": "#ffffff", "golge": "#4a4e64", "yumusak": 0.9, "genis": 1.15, "guc": [[0, 0.42]]},
             "dolgu": [[0, 0.62]], "kenar": {"aci": -110, "renk": "#e8f0ff", "guc": [[0, 0.22]]}, "hacim": 0.3, "ortam": "#eceef2"}
e["konus"] = [konus(r) for r in ("K_02", "K_04", "K_05")]
e["gizle"] = [[T["C3"], R3(T["C4"] - 0.001)], [T["C7"], R3(T["C8"] - 0.001)]]   # S3/S7 temiz tekli: öndeki Ece (yalnız el/okuyucu parçası kalıyordu) çizilmez
H.bitir(e)

# ================================================================== SAMARA (kuyuAyakta): donuk müşteri; nefes, saç salınımı, damla, mikro baş
YAW_S = round(math.degrees(math.atan2(E[1] - S[1], E[0] - S[0])), 1)
rd = random.Random(1803)
q = {"ayakta": [[0, 1]], "ayakW": [[0, *S]], "yon": [[0, YAW_S]], "kalk": [[0, 1]], "nefes": [[0, 0.8]], "goz": [[0, 0]], "gozS": [[0, 1]],
     "sacAc": [[0, 0]], "boyun": [[0, 0.1]], "parmakUcu": [[0, 0]], "kir": [[0, 0]], "golge": [80, 0.55, 0.3], "izOmur": 40}
# baş: çok yavaş, küçük eğim değişimleri (donuk ama canlı); konuşurken hecelerde küçük öne itiş
EGK = [[0, 9]]
t = 0.0
while t < SON:
    t += rd.uniform(1.4, 2.4)
    EGK.append([R3(t), R3(9 + rd.uniform(-2.5, 2.5))])
q["egik"] = EGK
# konuşma: çene + ağız. "Evet..." (S1, küçük): saç az aralanır; "150" ve "Olur" (S3/S7 yakın): saç aralanır, solgun çene ve morumsu dudak
CENE = [[0, 0]]
for r, ac in (("K_01", 0.32), ("K_03", 0.85), ("K_06", 0.8)):
    CENE += [[R3(L[r] + VF - 0.35), 0], [R3(L[r] + VF - 0.05), ac], [R3(ve(r) + 0.15), ac], [R3(ve(r) + 0.55), 0]]
q["cene"] = CENE
q["agiz"] = [[0, 0]] + agiz_kf("K_01", 0.8) + agiz_kf("K_03") + agiz_kf("K_06")
# "Olur": tek küçük onay (baş öne)
q["boyun"] = [[0, 0.1], [ws("K_06", 0) + 0.1, 0.1], [ws("K_06", 0) + 0.3, 0.35], [ws("K_06", 0) + 0.65, 0.1]]
# ıslak ayak izleri: reyondan tezgâha (çoktan gelmiş; yarı kurumuş), dibinde damla gölcüğü
IZ = []
P0 = (-1.9, -1.35)
for i in range(7):
    u = (i + 1) / 7
    x, z = P0[0] + (S[0] - P0[0]) * u, P0[1] + (S[1] - P0[1]) * u
    yw = math.degrees(math.atan2(S[1] - P0[1], S[0] - P0[0]))
    nx, nz = -(S[1] - P0[1]), S[0] - P0[0]
    Ln = math.hypot(nx, nz)
    s_ = 0.06 if i % 2 else -0.06
    IZ.append([R3(-30 + i * 1.6), R3(x + nx / Ln * s_), R3(z + nz / Ln * s_), round(yw, 1)])
q["iz"] = IZ
KUYU = q

# ================================================================== SAMARA'NIN ELİ (S8: kadrajın sol önünden uzanır, poşeti alır)
k8 = K8
el_e = el_ekran(k8, E, BOY_E, UZ_R)                    # Ece'nin eli (poşetin kavrama noktası) bu kamerada
HX, HY, SE = el_ekran(k8, E, BOY_E, UZ_R)
KOK = (-120, 1500)
EKOL = {"kok": [[0, *KOK]], "el": [[0, -120, 1650], [T["UZAT"], -120, 1650], [T["ALIR"] - 0.05, R3(HX - 18), R3(HY + 26)], [T["ALIR"], R3(HX - 18), R3(HY + 26)],
                                    [T["BIRAK"] + 0.1, R3(HX - 30), R3(HY + 40)], [T["BIRAK"] + 0.75, -60, 1500]],
        "g": [[0, 0], [T["UZAT"] - 0.01, 0], [T["UZAT"], 1], [T["BIRAK"] + 0.75, 1], [T["BIRAK"] + 0.76, 0]],
        "poz": [[0, "rahat"], [T["ALIR"] - 0.12, "tut"]], "esya": [[0, None], [T["BIRAK"], "posetDolu"]],
        "u": R3(95 * SE), "s": R3(SE), "esyaDx": 18, "esyaDy": -26, "ten": "#c5cfd1", "golge": "#7a8a90", "tirnak": "#3e3238", "ayna": True,
        "islak": 1, "kalin": R3(70 * SE), "uzun": 1.16, "ince": 0.9, "boy": 900}

# ================================================================== DÜNYA EŞYALARI, IŞIK, ORTAM
KASA = [{"tur": "kagitHavlu", "X": KOLI[0], "Z": KOLI[1], "w": KOLI_O[0], "h": KOLI_O[1], "d": KOLI_O[2]}]
BIPW = [[T["BIP1"] - 0.02, R3(T["BIP1"] + 0.2), KOLI[0], R3(0.95 + KOLI_O[1] * 0.55), R3(KOLI[1] - KOLI_O[2] / 2 - 0.002), 0.26]]
EKRAN = [[0, "₺ 189,90"], [T["BIP2"] + 0.05, "₺ 314,90"]]
ORTAK = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in YK], "kar": {"yan": {"ece": e}},
         "flor": [[0, 1.0]], "florTek": [[0, 1, 1, 1, 1, 1, 1]], "saat": [[0, "03:00"]], "tvMod": [[0, 0]], "tvYak": [[0, 0.9]],
         "kuyuKiz": KUYU, "kasaEsya": KASA, "barkodIsik": BIPW, "kasaEkran": EKRAN, "ekranKol": [EKOL], "titre": {"yan": 0.35}}

# ================================================================== SES (yeni kredi yok: kütüphane kayıtları; tohumlu varyasyon, tekrar yok)
Es = lambda t, ad, v=0.5, **k: {"name": ad if "/" in ad else f"b17/{ad}", "at": R3(t), "volume": v, **k}
SFX = []
SFX.append(Es(T["BIP1"], "efekt/barkod_bip", 0.42))
SFX.append(Es(T["BIP2"], "efekt/barkod_bip", 0.38, perde=1.03))
# sakız: çiğneme kaydından kısa, farklı dilimler (yalnız S2/S4 yakın planlarında duyulur, çok kısık)
for i, (a0, b0) in enumerate(CIGNE[:4]):
    if b0 - a0 < 0.6:
        continue
    d = R3(min(1.4, b0 - a0 - 0.1))
    SFX.append(Es(a0 + 0.05, "efekt/el_cigneme", 0.07, kirp=R3(0.05 * i), sure=d, perde=R3(rd.uniform(0.95, 1.06)), zarf=[[0, 0], [0.15, 1], [R3(d - 0.15), 1], [d, 0]]))
# sigara dolabı: cam kapak + paket kayması
SFX.append(Es(T["C5"] + 0.15, "efekt/b13_porselen_tik", 0.12, perde=0.8))
SFX.append(Es(T["AL"] - 0.02, "efekt/b9_kagit_kay", 0.22, sure=0.3))
# okuyucuyu tezgâha bırakma, poşet (katlı) çekme, silkeleme/açılma, paketin poşete düşmesi
SFX.append(Es(T["BIP2"] + 0.42, "efekt/b12s_kut", 0.14, perde=1.2))
SFX.append(Es(T["BIP2"] + 0.5, "efekt/el_cep_hisirti", 0.22, sure=0.45, zarf=[[0, 1], [0.35, 1], [0.45, 0]]))
SFX.append(Es(T["SILK"], "efekt/b10e_poset", 0.32, sure=0.7, zarf=[[0, 1], [0.55, 1], [0.7, 0]]))
SFX.append(Es(T["KOY"], "efekt/b10e_poset", 0.2, kirp=0.5, sure=0.35, perde=1.1))
SFX.append(Es(T["ALIR"], "efekt/b10e_poset", 0.18, kirp=0.25, sure=0.4, perde=0.92))
# telefon kaydırma
SFX.append(Es(T["KAYDIR"], "tik1", 0.3)); SFX.append(Es(T["KAYDIR"] + 0.55, "tik2", 0.28))
# Samara'nın saçından yere damlayan su: düzensiz (1,6-3,8 sn), varyant arka arkaya aynı değil, perde/ses değişir; repliklerin üstüne binmez
DAM, dv, t = [], [], 0.9
while t < SON - 0.6:
    if not any(L[r] + VF - 0.1 <= t <= ve(r) + 0.1 for r in L):
        dv.append(rd.choice([v for v in range(4) if not dv or v != dv[-1]]))
        DAM.append(t)
        SFX.append(Es(t, f"gdamla{dv[-1]}", R3(rd.uniform(0.07, 0.11)), perde=R3(rd.uniform(0.92, 1.12))))
    t += rd.uniform(1.6, 3.8)
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 1.0], [SON, 1.0]]


# ================================================================== VURUŞLAR
def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


WHO = {"ece": "ece_crop_etek", "kiz": "kiz724"}
if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k, v in sorted({**T, **{f"L:{r}": t for r, t in L.items()}}.items(), key=lambda kv: kv[1]):
            print(f"{k:10s} {v}")
        print("SON", SON)
        sys.exit()
    if "--kadraj" in sys.argv:
        print("BAS_R", BAS_R)
        for t0, ad in SHOTS:
            k = kam_at(t0 + 0.05)
            pe = H.yan_proj(k, E[0], 1.5, E[1]); ps = H.yan_proj(k, S[0], 1.41, S[1])
            print(f"{t0:6.2f} {ad:42s} Ece baş ({pe[0]:5.0f},{pe[1]:5.0f}) ölçek {ekran_olcek(k, E[0], E[1], BOY_E)[2]:5.0f} | Samara baş ({ps[0]:5.0f},{ps[1]:5.0f}) d {ps[2]:.2f}")
        print("Ece eli (S8 uzatma)", el_e)
        sys.exit()
    sinir = H.vurus_sinirlari([(L[r], ve(r)) for r in L], [s[0] for s in SHOTS], SON)
    ar = list(zip(sinir[:-1], sinir[1:]))
    BOL = sfx_bol.bol(SFX, ar, K)
    rl = {v: r for r, v in L.items()}
    beats, man = [], {}
    for j, (a, b) in enumerate(ar):
        ek = ins(a)
        r = rl.get(a)
        if r:
            tk = TAKE[r]
            bb = {"type": "line", "who": WHO[REPLIK[r][1]], "text": tk["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek}
            if REPLIK[r][1] == "kiz":
                bb["label"] = "SAMARA"
            man[f"k3_{j + 1:02d}"] = {"file": tk["file"], "duration": D[r], "words": tk["words"], "mouth": tk["mouth"], "text": tk["text"]}
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    os.makedirs(f"{K}/public/voice/{EP}", exist_ok=True)
    json.dump(man, open(f"{K}/public/voice/{EP}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "k3", "set": "market_kapi", "time": "gece", "title": "Kaydırma 3", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 17, "title": "Bölüm 17 · Kaydırma (3)", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX))
