"""7/24 Bölüm 14 (dosyalar 724-15-*) — TEK PARÇA bölüm üreteci (görüntü yönetmeni, 3 Aralık 2026).
Çekim senaryosu: docs/diziler/724/b14-senaryo.md (replikler aynen). Motor: FPS sahneleri src/studio/engine/fps15.tsx ("b15_fps"),
kasa sahnesi Inserts18 "b8_market" yan dünyası (b14_p5 kat planı).
Sahneler: 1 kasa (03:00) -> 2 FPS dükkân kapısı + rehber cüce -> 3 miting (POV, alçak açı, ters açı) -> 4 uzun koridor -> 5 backrooms.
Dünya planı (metre; fps15.tsx ile AYNI): koridor x -0.9..0.9, z 0..18; dükkân kapısı z 0 (menteşe x +0.45); miting kapısı sol duvarda
z 4.6..5.5 (menteşe z 5.5, odaya açılır); miting odası x -8.2..-0.9, z 0.6..10.2; sandık (-4.6, 5.05); sahne feneri (-3.4, 5.05);
uç kapı z 18 (menteşe x +0.45, backrooms'a açılır); backrooms ana koridoru x -1.3..1.3, z 18..42; yan oda x 1.3..7.4 (açıklık z 18.9..22.9).
"""
import json
import os
import random
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
import b14_p5 as P5  # noqa: E402  (kat planı, kameralar, tezgâhtaki eşyalar)

EK = os.environ.get("EK") == "1"            # ek parça (kullanıcı, 3 Aralık): çığlıktan sonra 15 sn ses baskısı; yalnız bu aralık render edilir
EP = "724-15-ek" if EK else "724-15"
R3 = H.R3
M1 = json.load(open(f"{K}/public/voice/724-15-ses/manifest.json"))
M3 = json.load(open(f"{K}/public/voice/724-15-ses3/manifest.json"))      # Ece v4 (tam kalite, yönlendirilmiş)
M3A = json.load(open(f"{K}/public/voice/724-15-ses3a/manifest.json"))
TK = {"E1": dict(M3["A_01"]), "LD": dict(M1["A_04"]), "E2": dict(M3A["A_01"]), "E3": dict(M3["A_02"]), "OH": dict(M3["A_03"]), "HI": dict(M3["A_04"])}
TK["YA"] = dict(json.load(open(f"{K}/public/voice/724-15-ses4/manifest.json"))["A_01"])   # final çığlık (eleven_v4, 11 kredi)
TK["YA"]["text"] = "Yardım ediiiin!"
TK["YT"] = dict(json.load(open(f"{K}/public/voice/724-15-ses5/manifest.json"))["A_01"])   # ek: "Yeteeer!" (eleven_v4, 8 kredi)
TK["YT"]["text"] = "Yeteeer!"
TK["E1"]["text"] = "Depoda... sayım yapılacak. Haydaaa..."
TK["LD"]["file"] = "voice/724-15-ses/A_04_sert.mp3"
TK["LD"]["duration"] = 7.1                  # sert dosya: aynı zamanlama + 0,9 sn yankı kuyruğu
DUR = {r: (7.1 if r == "LD" else round(float(TK[r]["duration"]), 3)) for r in TK}
WHO = {"YT": "ece_sivil", "YA": "ece_sivil", "E1": "ece_sivil", "E2": "ece_sivil", "E3": "ece_sivil", "OH": "ece_sivil", "HI": "ece_sivil", "LD": "lider_cuce724"}
LABEL = {"YT": "ECE", "YA": "ECE", "E1": "ECE", "E2": "ECE", "E3": "ECE", "OH": "ECE", "HI": "ECE", "LD": "LİDER CÜCE (Almanca)"}
BZ = 18.0                                   # backrooms başlangıcı (= koridor sonu)


def W(r, w, i=0):
    """replik r'nin w kelimesinin bölüm zamanı (başlangıç/bitiş)"""
    for x in TK[r]["words"]:
        if x["w"] == w:
            return R3(BAS[r] + x["start" if i == 0 else "end"])
    raise KeyError(w)


# =====================================================================================================================
# ZAMAN ÇİZELGESİ
# =====================================================================================================================
# 1 KASA
T_KURAL = 3.3                # kâğıt yakın planı
T_YUZ = 5.98                 # Ece'ye dönüş ("Haydaaa")
T_FENA = 8.15                # tezgâhın altına eğilir
T_TIK = 8.85                 # düğmeye basar: yanmaz
T_VUR1, T_VUR2 = 9.35, 9.72  # avucuna iki kez vurur; ikincide yanar (yüzüne)
T_FPS = 10.6
# 2 FPS: dükkân kapısı, rehber cüce
T_ITME = 11.2
T_ESIK0, T_ESIK1 = 12.5, 13.35
T_ASAGI = 13.7               # fener aşağı: cüce!
T_EG, T_DON, T_YUR = 15.1, 15.75, 16.25
REH_HIZ = 0.9
REH_A, REH_B = (-0.05, 0.75), (-0.2, 4.3)
T_VAR = R3(T_YUR + abs(REH_B[1] - REH_A[1]) / REH_HIZ)
T_OMUZ = T_YUR + 2.3         # omzunun üstünden bakar
T_YUZ2 = T_VAR + 0.15        # Ece'ye döner
T_GOS = T_YUZ2 + 0.5         # kapıyı gösterir
T_KENAR = T_GOS + 0.9       # kenara çekilir, hazır ol
T_SOLA = T_KENAR + 0.15      # Ece kapıya döner
# 3 MİTİNG
T_IT2 = T_SOLA + 1.25
T_ACIK = T_IT2 + 2.7         # kapı sonuna kadar açık
T_TARA = T_ACIK + 0.2        # fener soldan sağa tarar
T_SAHNE = T_TARA + 2.4       # sahne feneri yanar (dev gölge)
BAS = {"E1": 3.3, "LD": R3(T_SAHNE + 0.6)}
T_ALT = R3(W("LD", "gezählt!") - 0.05)       # alçak açı: liderin altından
T_SELAM = W("LD", "ZÄHLEN!")
T_POV2 = R3(BAS["LD"] + 6.6)                 # POV'a dönüş
T_HUH = R3(BAS["LD"] + 7.15)
T_BAS = R3(T_HUH + 1.6)                     # kafalar dönmeye başlar
T_TERS = R3(T_BAS + 2.5)
BAS["E2"] = R3(T_TERS + 0.55)
T_CARP = R3(BAS["E2"] + DUR["E2"] + 0.5)
# 4 KORİDOR
T_REH = R3(T_CARP + 1.4)                     # sağa döner: rehber yanında
T_YUR2 = R3(T_REH + 1.4)
KOR_A, KOR_B = (-0.5, 5.05), (-0.08, BZ - 0.75)
KOR_HIZ = 1.4
T_VAR2 = R3(T_YUR2 + (KOR_B[1] - KOR_A[1]) / KOR_HIZ)
T_GERI = R3(T_YUR2 + 3.2)                    # omzunun üstünden geriye bakar
T_KOL = R3(T_VAR2 + 0.45)
T_AC3 = R3(T_KOL + 0.45)                     # uç kapı açılır: sarı ışık
# 5 BACKROOMS
BAS["OH"] = R3(T_AC3 + 1.0)
T_SONDUR = R3(BAS["OH"] + DUR["OH"] + 0.45)  # feneri kapatır
T_GIR = R3(T_SONDUR + 0.35)                  # içeri yürür
GIR_B = (0.05, BZ + 2.3)
T_GIR1 = R3(T_GIR + 2.3)
# kullanıcı (3 Aralık): "kapı kapanıp kontrol ettiği sahne çok uzun, anlaşılmıyor" -> gıcırtıya döner, kapının çarparak kapandığını GÖRÜR, tek deneme
T_ARKA_ = R3(T_GIR1 + 0.05)                  # gıcırtıyla hızla arkasına döner
T_KLIK = R3(T_ARKA_ + 0.75)                  # kapı gözünün önünde çarparak kapanır
T_ARKA = T_ARKA_
T_ARKA1 = R3(T_ARKA + 0.45)
T_KAPIYA = R3(T_KLIK + 0.3)
T_KAPIYA1 = R3(T_KAPIYA + 0.85)
T_FAZLA = R3(T_KAPIYA1 + 0.3)                # fazladan bir adım sesi
T_KOLC = R3(T_KAPIYA1 + 0.1)                   # kolu çevirir: boşta döner
T_OMUZ2 = R3(T_KOLC + 1.25)                  # omzuyla iter (2 kez)
T_DON2 = R3(T_OMUZ2 + 1.25)                   # yavaşça geri döner
T_DON21 = R3(T_DON2 + 1.15)
BAS["HI"] = R3(T_DON21 + 0.35)               # "Hıaağ!" (dosyada çığlık 0,64'te)
T_IRK = R3(BAS["HI"] + 0.56)
BAS["E3"] = R3(BAS["HI"] + DUR["HI"] + 0.45)
T_DUS = R3(BAS["E3"] + DUR["E3"] + 0.9)      # sağda patırtı
T_SAG = R3(T_DUS + 0.14)
T_SAGD = R3(T_DUS + 2.3)                     # yavaşça geri döner
T_BOS = R3(T_SAGD + 0.9)                     # figür yok
T_SON0 = R3(T_BOS + 2.6)                     # lambalar sönmeye başlar
SONME = [9, 8, 7, 6, 5, 14, 4, 13, 3, 12, 11, 1]
ARALIK = [0.7, 0.62, 0.55, 0.5, 0.45, 0.4, 0.36, 0.32, 0.28, 0.25, 0.22]
# FİNAL (kullanıcı, 3 Aralık 2026): ~10 sn Ece'yi karşıdan görürüz (2D rig, 3D backrooms önünde); çömelir, "Yardım ediiiin!"
T_UC = R3(T_BOS + 4.4)                       # kesme: karşıdan Ece, kapıya yaslı
T_COM = R3(T_UC + 4.6)                       # çömelir (0,55 sn)
BAS["YA"] = R3(T_COM + 0.7)
T_EK0 = R3(BAS["YA"] + DUR["YA"] + 0.5)      # EK: elleriyle yüzünü kapatır, sesler etrafını sarar
T_EK1 = R3(T_EK0 + (15.0 if EK else 0.0))
T_YE0 = T_EK1                                # EK-2 (kullanıcı): sesler kesilir, yakın çekimde "Yeteeer!"
T_YE1 = R3(T_YE0 + (4.2 if EK else 0.0))
if EK:
    BAS["YT"] = R3(T_YE0 + 0.3)
T_TEPE_S = R3(BAS["YA"] + DUR["YA"] + 1.3 + (T_EK1 - T_EK0))   # lamba sönme takvimi (önceki render'larla aynı kalsın)
T_KARA_S = R3(T_TEPE_S + 1.3)
T_TEPE = R3(T_TEPE_S + (T_YE1 - T_YE0))     # tepedeki lamba titrer
T_KARA = R3(T_TEPE + 1.3)                    # karartma
_olc = (T_TEPE_S - 0.35 - T_SON0) / sum(ARALIK)  # lambalar bütün final boyunca ona doğru söner
SONT = [T_SON0]
for a in ARALIK:
    SONT.append(R3(SONT[-1] + a * _olc))
SON = R3(T_KARA + 2.2)

# =====================================================================================================================
# SAHNE 1: KASA (yan dünyası; b14_p5 kat planı, P5'in son iç çekimiyle aynı yer)
# =====================================================================================================================
W_EK = P5.W_EK
c_ek_y, c_ek_g = P5.c_ek_y, P5.c_ek_g
YK, KURGU = [], []
H.yan_kes(YK, 0.0, c_ek_y)
H.yan_it(YK, T_KURAL - 0.004, P5.uz(c_ek_y, 90))
KURGU.append([0.0, "yan"])
KURGU.append([T_KURAL, "kural"])
H.yan_kes(YK, T_YUZ, c_ek_g)
H.yan_it(YK, T_FENA, P5.uz(c_ek_g, 70))
H.yan_it(YK, T_FPS, P5.uz(c_ek_g, 160))     # fenerle yüzüne yaklaşan yavaş itme
KURGU.append([T_YUZ, "yan"])


def sessiz_sayma(t0, t1):
    """dudaklar sessizce sayar: küçük ağız işaretleri (ses yok)"""
    cues, t, i = [], t0, 0
    rnd = random.Random(5)
    while t < t1:
        cues.append({"t": R3(t - t0), "v": "EMLAIM"[i % 6]})
        t += 0.11 + 0.05 * rnd.random()
        i += 1
    cues.append({"t": R3(t1 - t0), "v": "X"})
    return {"t": R3(t0), "cues": cues}


ece = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.3, sacGuc=[[0, 1.2]], dogalAra=[[0, 99]],
                 konus=[sessiz_sayma(0.75, 1.85), {"t": BAS["E1"], "cues": TK["E1"]["mouth"]}],
                 duygu=[[0, "soguk"], [2.15, "supheli"], [T_YUZ, "soguk"], [W("E1", "Haydaaa..."), "yorgun"], [W("E1", "Haydaaa...", 1) + 0.2, "soguk"],
                        [T_VUR2 + 0.02, "igrenmis"]],
                 gozSok=[[0, 0], [2.0, 0.45], [2.6, 0.2], [T_VUR2, 0], [T_VUR2 + 0.03, 0]],
                 goz=[[0, 0], [T_VUR2, 0], [T_VUR2 + 0.06, 0.82], [T_FPS, 0.75]])
ece["yerW"] = [[0, *W_EK, P5.BOY_E, 0]]
# deste solda göğüs hizasında; sağ el: parmak ucunu dile değdirir, banknotları sayar
ece["tutL"] = [[0, "deste"], [T_KURAL - 0.3, None]]
ece["elPozL"] = [[0, "tut"], [T_KURAL - 0.3, "acik"]]
H.anahtar(ece, "elL", 0, -70, -560)
H.anahtar(ece, "elR", 0, 40, -560)
H.jest(ece, "elR", 0.12, (40, -560), (22, -742), sure=0.26)          # parmağını yalar
H.jest(ece, "elR", 0.6, (22, -742), (-30, -585), sure=0.2)
for i, tt in enumerate((0.95, 1.22, 1.5, 1.76)):                     # sayma: başparmak banknotu iter
    H.anahtar(ece, "elR", tt, -30, -585)
    H.anahtar(ece, "elR", tt + 0.12, -6, -600)
ece["elPozR"] = [[0, "parmak"], [0.55, "tut"]]
H.anahtar(ece, "elR", 2.05, -6, -600)
H.jest(ece, "elR", 2.4, (-6, -600), (95, -395), sure=0.25)           # kasanın içine uzanır
H.jest(ece, "elR", 2.95, (95, -395), (70, -600), sure=0.25)          # kâğıdı banttan çeker, kaldırır
ece["tutR"] = [[0, None], [2.85, "kagit"], [T_YUZ + 1.55, None], [T_FENA + 0.35, "fenerKapali"], [T_VUR2, "fenerYuz"], [T_VUR2 + 0.55, "fener"]]
H.anahtar(ece, "elL", T_KURAL - 0.32, -70, -560)
H.anahtar(ece, "elL", T_KURAL - 0.05, -110, -470)
v = H.yan_bak_kam(ece, 0, c_ek_y, W_EK, (0.45, 0.95, 0.45), son=(0, 0, 0))            # desteye
v = H.yan_bak_kam(ece, 1.95, c_ek_y, W_EK, (0.35, 0.92, 0.75), son=v)                 # kasanın içindeki bantlı kâğıt
v = H.yan_bak_kam(ece, T_YUZ + 0.04, c_ek_g, W_EK, (1.47, 1.3, 1.9), hizli=True, son=v)   # gözü depo kapısına kayar
ece["egil"] = [[0, 4], [2.3, 4], [2.55, 9], [2.9, 4], [T_YUZ, 2], [W("E1", "Haydaaa...") - 0.05, 2], [W("E1", "Haydaaa...") + 0.5, 8], [T_FENA, 8],
               [T_FENA + 0.3, 17], [T_FENA + 0.55, 17], [T_FENA + 0.85, 3], [T_FPS, 3]]
ece["tilt"] = [[0, 0], [W("E1", "Haydaaa..."), 0], [W("E1", "Haydaaa...") + 0.35, -7], [W("E1", "Haydaaa...", 1), -5], [T_FENA, 0],
               [T_VUR2, 0], [T_VUR2 + 0.08, 9], [T_FPS, 7]]
# Haydaaa: kâğıdı tezgâha bırakır; tezgâhın altından feneri alır
H.jest(ece, "elR", T_YUZ + 1.3, (70, -600), (110, -470), sure=0.25)
H.anahtar(ece, "elR", T_FENA, 110, -470)
H.jest(ece, "elR", T_FENA + 0.05, (110, -470), (135, -330), sure=0.25)          # tezgâhın altına
H.jest(ece, "elR", T_FENA + 0.5, (135, -330), (120, -600), sure=0.3)            # feneri kaldırır
H.anahtar(ece, "elR", T_TIK, 120, -600)
H.jest(ece, "elR", T_TIK + 0.15, (120, -600), (70, -700), sure=0.22)           # içine bakar (yüzüne yakın)
H.jest(ece, "elL", T_TIK, (-110, -470), (-45, -575), sure=0.25)                # sol avuç açılır
for tv in (T_VUR1, T_VUR2):                                                    # avucuna vurur
    H.anahtar(ece, "elR", tv - 0.17, 70, -700)
    H.anahtar(ece, "elR", tv - 0.03, -20, -600)
    H.anahtar(ece, "elR", tv + 0.08, 60, -690)
H.anahtar(ece, "elR", T_VUR2 + 0.3, 70, -700)
H.anahtar(ece, "elR", T_VUR2 + 0.62, 120, -560)                                # ışığı yüzünden çevirir
ece["elPozL"] += [[T_TIK, "avucIc"]]
v = H.yan_bak_kam(ece, T_TIK + 0.12, c_ek_g, W_EK, (0.62, 1.34, 0.95), son=v)  # fenere bakar
ece["bak"] += [[R3(T_VUR2 + 0.04), v[0] - 0.25, v[1] - 0.15, v[2] - 0.35]]      # ışıktan kaçar
H.bitir(ece)
ece.pop("_boy", None)
# fener yüzüne: ekran ışığı (yüz konumu kameradan hesaplanır)
fx_, fy_, _ = H.yan_proj(P5.uz(c_ek_g, 90), W_EK[0], 1.5, W_EK[1])
ISIK_EKRAN = [[0, fx_, fy_, 520, 0], [T_VUR2 - 0.01, fx_, fy_, 520, 0], [T_VUR2 + 0.02, fx_ + 10, fy_ + 20, 700, 1.0], [T_VUR2 + 0.35, fx_ + 30, fy_ + 40, 560, 0.75],
              [T_VUR2 + 0.62, fx_ + 160, fy_ + 220, 520, 0.35], [T_FPS, fx_ + 200, fy_ + 260, 500, 0.3]]
ESYA = [dict(e, t0=0) for e in P5.ESYA if "t1" not in e or e["t1"] > P5.SON]
KASA = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]], "kural": [[T_KURAL, 540, 960, 1.0], [T_YUZ, 540, 985, 1.07]]},
        "titre": {"kural": 0.55}, "yanKam": YK, "kar": {"yan": {"ece": ece}}, "cuceler": [], "sabriEsya": 1, "p5": 1, "kepenkYok": 1,
        "dugme": [[0, 0]], "tabela": [[0, 1]], "esya": ESYA, "kasa": [[0, 3104250]], "kasaSatir": [[0, "ALTIN KÜLÇE"]], "poset": [],
        "depo": [[0, 0]], "depoIcKara": [[0, 1]], "saat": [[0, "03:00"]], "flor": [[0, 1]], "kapi": [[0, 0]],
        "kuralIt": [[T_KURAL, 0], [T_YUZ, 1.4]], "kuralSatir": ["1. Depoda sayım", "yapılacak."], "kuralEl": 1, "isikEkran": ISIK_EKRAN}


# =====================================================================================================================
# FPS İZLERİ
# =====================================================================================================================
class Iz:
    """anahtar kare izi: git = son değerden yumuşak geçiş, kes = anında değişim"""
    def __init__(s, *v0):
        s.k = [[0.0, *v0]]

    def tut(s, t):
        s.k.append([R3(t), *s.k[-1][1:]])
        return s

    def git(s, t0, t1, *v):
        s.tut(t0)
        s.k.append([R3(t1), *v])
        return s

    def kes(s, t, *v):
        s.tut(t - 0.002)
        s.k.append([R3(t), *v])
        return s

    def son(s):
        return s.k[-1][1:]

    def kes_ara(s, t, *v):
        """t anında kes; t'den önceki iz AYNEN korunur (motorla aynı smoothstep ile o anki değer hesaplanır), sonrası atılır"""
        L = s.liste()
        cur = L[-1][1:]
        for a, b in zip(L[:-1], L[1:]):
            if a[0] <= t < b[0]:
                u = max(0.0, min(1.0, (t - a[0]) / (b[0] - a[0]))) if b[0] > a[0] else 1.0
                u = u * u * (3 - 2 * u)
                cur = [x + (y - x) * u for x, y in zip(a[1:], b[1:])]
                break
        else:
            if t < L[0][0]:
                cur = L[0][1:]
        s.k = [r for r in L if r[0] < t - 0.002] + [[R3(t - 0.002), *cur], [R3(t), *v]]
        return s

    def liste(s):
        d = {}
        for r in s.k:
            d[round(r[0], 3)] = [round(x, 4) if isinstance(x, float) else x for x in r]
        return [d[t] for t in sorted(d)]


EY = 1.52                                          # Ece göz yüksekliği
KP = Iz(0.06, EY, -0.95)                           # kamera konumu
KR = Iz(0, 4, 0)                                   # yaw, pitch, roll
FY = Iz(2, 6)                                      # fener yönü (görüşe göre)
YU = Iz(0, 1.9)                                    # yürüme sallantısı [genlik, adım Hz]
TT = Iz(0.15)                                      # titreme (korku)
SR = Iz(0)                                         # sarsıntı
SL = Iz(0, 250, 1500, 8, 1.0)                      # sol el [görünür, x, y, dönüş, ölçek]
FE = Iz(1)                                         # fener eli görünür
FEP = Iz(700, 1390, -18)                           # fener eli ekran konumu
FN = Iz(1)                                         # fener açık
FOV = Iz(1.0)
POZ = Iz(1.0)

# ---- 2: dükkân tarafı -> kapıyı iter
SL.git(T_FPS + 0.15, T_ITME, 1, 300, 1160, 6, 1.0)                  # sol el kapıya
KP.git(T_ITME, T_ITME + 0.9, 0.04, EY, -0.62)
SL.git(T_ITME + 0.4, T_ITME + 1.0, 1, 280, 1080, 2, 0.94)
SL.git(T_ITME + 1.05, T_ITME + 1.5, 0, 260, 1400, 10, 1.0)
KP.git(T_ESIK0, T_ESIK1, 0.03, EY, -0.28)
YU.git(T_ESIK0 - 0.05, T_ESIK0 + 0.1, 0.55, 1.7).git(T_ESIK1 - 0.15, T_ESIK1, 0, 1.7)
KR.git(T_FPS, T_ESIK0, -3, 3, 0).git(T_ESIK0 + 0.1, T_ASAGI - 0.4, 4, 2, 0)
FY.git(T_ESIK0, T_ASAGI - 0.4, -4, 3)
# fener aşağı: cüce burnunun dibinde
KR.git(T_ASAGI, T_ASAGI + 0.17, 1, 41, 0)
FY.git(T_ASAGI, T_ASAGI + 0.15, 0, 4)
SR.git(T_ASAGI + 0.12, T_ASAGI + 0.16, 0.9).git(T_ASAGI + 0.2, T_ASAGI + 0.9, 0)
KP.git(T_ASAGI + 0.12, T_ASAGI + 0.42, 0.06, EY + 0.02, -0.5)         # bir adım geri sıçrar
TT.git(T_ASAGI + 0.1, T_ASAGI + 0.3, 0.9).git(T_ASAGI + 1.5, T_ASAGI + 3.0, 0.45)
FEP.git(T_ASAGI + 0.1, T_ASAGI + 0.3, 720, 1340, -24)
# rehber yürür, Ece izler
KP.git(T_YUR + 0.3, T_VAR + 0.35, -0.1, EY, REH_B[1] - 1.6)
YU.git(T_YUR + 0.25, T_YUR + 0.5, 0.6, 1.65).git(T_VAR + 0.1, T_VAR + 0.35, 0, 1.65)
KR.git(T_YUR - 0.1, T_YUR + 1.0, 0, 26, 0).git(T_OMUZ, T_OMUZ + 0.5, -1, 23, 0).git(T_VAR - 0.6, T_VAR + 0.2, -2, 27, 0)
FY.git(T_YUR - 0.1, T_YUR + 0.8, 1, 3)
TT.git(T_YUR, T_YUR + 1, 0.3)
KR.git(T_YUZ2, T_GOS, -4, 30, 0).git(T_GOS + 0.4, T_GOS + 0.9, -24, 12, 0)                     # gösterilen kapıya bakar
FY.git(T_GOS + 0.4, T_GOS + 0.9, -6, 2)
KP.git(T_SOLA, T_SOLA + 1.15, -0.46, EY, 5.02)
KR.git(T_SOLA, T_SOLA + 1.15, -90, 6, 0)
FY.git(T_SOLA, T_SOLA + 1.1, 0, 2)
YU.git(T_SOLA, T_SOLA + 0.2, 0.45, 1.6).git(T_SOLA + 0.95, T_SOLA + 1.15, 0, 1.6)
# ---- 3: kapıyı yavaşça iter (sol el), kapı sonuna kadar açılır
SL.git(T_IT2 - 0.55, T_IT2, 1, 330, 1120, 4, 1.06)
SL.git(T_IT2 + 0.4, T_IT2 + 1.4, 1, 300, 1030, 0, 1.0)
SL.git(T_IT2 + 1.6, T_IT2 + 2.2, 0, 280, 1400, 10, 1.0)
KP.git(T_IT2 + 0.3, T_ACIK, -0.6, EY, 5.04)
KR.git(T_IT2 + 1.2, T_ACIK, -90, 11, 0).git(T_TARA, T_TARA + 0.4, -100, 13, 0).git(T_TARA + 0.5, T_TARA + 2.6, -80, 12, 0).git(T_TARA + 2.7, T_SAHNE - 0.1, -90, 8, 0)
FY.git(T_TARA, T_TARA + 0.4, -14, 4).git(T_TARA + 0.5, T_TARA + 2.6, 12, 5).git(T_TARA + 2.7, T_SAHNE - 0.1, 1, 4)
# nutuk (POV): bir adım içeri eğilir, sonra alçak açıya kesme
KP.git(BAS["LD"] + 0.4, T_ALT - 0.1, -0.78, EY - 0.03, 5.05)
# alçak açı: koridordaki kalabalığın ortasındaki yoldan, cüce göz hizasından lidere (güç)
KAM_ALT_P, KAM_ALT_R = (-2.25, 0.5, 4.98), (-90, -13, 0)
KP.kes(T_ALT, *KAM_ALT_P).git(T_ALT + 0.05, T_POV2 - 0.05, -2.55, 0.47, 5.0)
KR.kes(T_ALT, *KAM_ALT_R).git(T_ALT + 0.05, T_POV2 - 0.05, -91, -17, 1.5)
FOV.kes(T_ALT, 1.0).kes(T_POV2, 1.0)
YU.kes(T_ALT, 0, 1.6)
TT.kes(T_ALT, 0.05).kes(T_POV2, 0.4)
# POV'a dönüş: HUH, sessizlik, kafalar döner
KP.kes(T_POV2, -0.8, EY - 0.03, 5.05)
KR.kes(T_POV2, -90, 5, 0)
FY.kes(T_POV2, 1, 3)
SR.git(T_HUH + 0.02, T_HUH + 0.06, 0.55).git(T_HUH + 0.1, T_HUH + 0.6, 0)
KP.git(T_BAS + 0.6, T_BAS + 2.4, -0.7, EY - 0.02, 5.05)                                     # geri çekilir (yarım adım)
TT.git(T_BAS, T_BAS + 1.0, 0.95)
FY.git(T_BAS + 0.4, T_BAS + 1.2, -3, 5).git(T_BAS + 1.4, T_BAS + 2.4, 4, 4)
# ters açı: odanın içinden, cüce göz hizasından Ece'ye
KAM_TERS_P, KAM_TERS_R = (-2.7, 0.6, 5.2), (90, -16, 0)
KP.kes(T_TERS, *KAM_TERS_P).git(T_TERS + 0.05, T_CARP - 0.05, -2.52, 0.6, 5.15)
KR.kes(T_TERS, *KAM_TERS_R).git(T_TERS + 0.05, T_CARP - 0.05, 90, -18, -1)
YU.kes(T_TERS, 0, 1.6)
TT.kes(T_TERS, 0.05)
# kapı yüzüne çarpar (POV)
KP.kes(T_CARP - 0.2, -0.66, EY, 5.05)
KR.kes(T_CARP - 0.2, -90, 4, 0)
FY.kes(T_CARP - 0.2, 0, 4)
TT.kes(T_CARP - 0.2, 0.9)
SR.git(T_CARP, T_CARP + 0.03, 1.2).git(T_CARP + 0.08, T_CARP + 1.1, 0)
KP.git(T_CARP, T_CARP + 0.25, -0.22, EY + 0.02, 5.08)
KR.git(T_CARP, T_CARP + 0.25, -87, -3, 3).git(T_CARP + 0.3, T_CARP + 1.4, -90, 4, 0)
FY.git(T_CARP, T_CARP + 0.25, 3, 7).git(T_CARP + 0.3, T_CARP + 1.4, 0, 2)
FEP.git(T_CARP, T_CARP + 0.2, 740, 1460, -12).git(T_CARP + 0.3, T_CARP + 1.2, 700, 1390, -18)
TT.git(T_CARP + 0.4, T_CARP + 1.8, 0.5)
# ---- 4: sağa döner (rehber yanında, ileriyi gösterir); uzun koridor
KR.git(T_REH, T_REH + 0.55, 20, 24, 0)
FY.git(T_REH, T_REH + 0.5, 1, 5)
KP.git(T_YUR2, T_VAR2, KOR_B[0], EY, KOR_B[1])
YU.git(T_YUR2 - 0.1, T_YUR2 + 0.3, 0.85, 2.0).git(T_VAR2 - 0.3, T_VAR2, 0, 2.0)
KR.git(T_YUR2 - 0.1, T_YUR2 + 0.8, 0, 3, 0)
KR.git(T_GERI, T_GERI + 0.55, 165, 24, -2).git(T_GERI + 1.35, T_GERI + 1.9, 0, 3, 0)         # geriye bakış
FY.git(T_YUR2, T_YUR2 + 1.2, -4, 1).git(T_YUR2 + 1.3, T_GERI - 0.1, 4, 2).git(T_GERI + 1.9, T_VAR2 - 2, -3, 0).git(T_VAR2 - 1.9, T_VAR2, 1, 3)
TT.git(T_YUR2, T_YUR2 + 1, 0.35)
SL.git(T_KOL - 0.5, T_KOL, 1, 360, 1210, -6, 0.92)
SL.git(T_KOL + 0.3, T_AC3 + 0.5, 1, 330, 1120, -4, 0.92)
SL.git(T_AC3 + 0.55, T_AC3 + 0.95, 0, 280, 1500, 10, 1.0)
KP.git(T_AC3 + 0.2, T_AC3 + 1.3, -0.05, EY, BZ - 0.5)
# ---- 5: backrooms
FN.git(T_SONDUR - 0.01, T_SONDUR, 0)
FE.git(T_SONDUR + 0.15, T_SONDUR + 0.6, 0)
KP.git(T_GIR, T_GIR1, *(GIR_B[0], EY, GIR_B[1]))
YU.git(T_GIR - 0.05, T_GIR + 0.25, 0.65, 1.6).git(T_GIR1 - 0.3, T_GIR1, 0, 1.6)
KR.git(T_GIR - 0.3, T_GIR + 0.9, -32, 3, 0).git(T_GIR + 1.15, T_GIR + 2.2, 30, 2, 0).git(T_GIR + 2.3, T_GIR1, 0, 3, 0)
KR.git(T_ARKA, T_ARKA1, 180, 4, 0)
SR.git(T_KLIK, T_KLIK + 0.03, 0.5).git(T_KLIK + 0.08, T_KLIK + 0.5, 0)              # kapı çarpınca irkilme
KP.git(T_KAPIYA, T_KAPIYA1, -0.12, EY, BZ + 0.85)
KR.git(T_KAPIYA1 - 0.35, T_KOLC + 0.05, 193, 32, 0).git(T_OMUZ2 - 0.25, T_OMUZ2 + 0.05, 182, 8, 0)   # kola bakar (boşta dönüşü görülsün), sonra kapıya
YU.git(T_KAPIYA - 0.05, T_KAPIYA + 0.2, 0.6, 1.6).git(T_KAPIYA1 - 0.25, T_KAPIYA1, 0, 1.6)
SL.git(T_KOLC - 0.45, T_KOLC, 1, 690, 1230, -10, 0.9)
SL.git(T_KOLC + 1.4, T_KOLC + 1.6, 0, 640, 1500, 0, 0.9)
KP.git(T_KOLC + 1.0, T_KOLC + 1.25, 0.08, EY, BZ + 0.72).git(T_KOLC + 1.3, T_OMUZ - 0.1 if False else T_OMUZ2 - 0.05, 0.08, EY, BZ + 0.6)
for k, to in enumerate((T_OMUZ2, T_OMUZ2 + 0.75)):
    KP.git(to, to + 0.12, 0.12, EY - 0.02, BZ + 0.42).git(to + 0.18, to + 0.45, 0.08, EY, BZ + 0.6)
    KR.git(to, to + 0.12, 186, 6, 6).git(to + 0.18, to + 0.45, 180, 4, 0)
    SR.git(to + 0.1, to + 0.13, 0.55).git(to + 0.16, to + 0.5, 0)
TT.git(T_OMUZ2, T_OMUZ2 + 0.5, 0.6)
KR.git(T_DON2, T_DON21, 360, 3, 0)
SR.git(T_IRK, T_IRK + 0.04, 0.8).git(T_IRK + 0.1, T_IRK + 0.8, 0)
KP.git(T_IRK, T_IRK + 0.18, 0.08, EY + 0.03, BZ + 0.42)
KR.git(T_IRK, T_IRK + 0.18, 362, -3, 2).git(T_IRK + 0.25, T_IRK + 1.2, 360, 2, 0)
TT.git(T_IRK, T_IRK + 0.3, 1.0).git(BAS["E3"] + DUR["E3"], T_DUS, 0.6)
KR.git(T_SAG, T_SAG + 0.28, 421, 6, -2).git(T_SAG + 0.3, T_SAG + 0.6, 420, 5, 0)
SR.git(T_DUS + 0.02, T_DUS + 0.05, 0.25).git(T_DUS + 0.1, T_DUS + 0.5, 0)
KR.git(T_SAGD, T_BOS, 360, 3, 0)
KR.git(T_BOS + 1.4, T_BOS + 2.4, 352, 2, 0).git(T_BOS + 2.6, T_BOS + 3.5, 367, 3, 0).git(T_BOS + 3.6, T_UC - 0.05, 360, 2, 0)
TT.git(T_BOS, T_BOS + 1, 0.5).git(T_SON0, T_UC - 0.05, 1.0)
KP.git(T_SON0 + 1.2, T_UC - 0.05, 0.08, EY - 0.02, BZ + 0.48)                  # geri geri kapıya yaslanır
# final: karşıdan, alçak kamera, hafif yukarı bakar (tavandaki sönen lambalar kadrajda); çok yavaş itme
KP.kes(T_UC, 0.1, 0.95, BZ + 2.55).git(T_UC + 0.05, T_KARA_S, 0.08, 0.9, BZ + 1.95)
KR.kes(T_UC, 180, -5, 0)
TT.kes(T_UC, 0.12)
if EK:   # "Yeteeer!": duygu doruğu -> yakın çekim, alçaktan; bağırınca sarsıntı
    KP.kes_ara(T_YE0, 0.08, 0.8, BZ + 1.55).git(T_YE0 + 0.05, T_YE1, 0.08, 0.8, BZ + 1.42)
    KR.kes_ara(T_YE0, 180, -4, 0)
    SR.git(BAS["YT"] + 0.12, BAS["YT"] + 0.15, 0.35).git(BAS["YT"] + 0.22, BAS["YT"] + 0.9, 0)
POZ.git(T_SON0, T_KARA, 1.0)

# --- kapılar
KD = Iz(0).git(T_ITME + 0.1, T_ITME + 0.4, 0.12).git(T_ITME + 0.45, T_ITME + 1.25, 1.0).git(T_YUR + 3.4, T_YUR + 4.4, 0.0)
KM = Iz(0).git(T_IT2 + 0.15, T_IT2 + 0.7, 0.07).git(T_IT2 + 0.95, T_IT2 + 2.3, 0.55).git(T_IT2 + 2.35, T_ACIK, 1.0)
KM.git(T_CARP - 0.16, T_CARP, 0.0)
KS = Iz(0).git(T_AC3, T_AC3 + 0.25, 0.1).git(T_AC3 + 0.3, T_AC3 + 1.3, 0.92).git(T_GIR1 - 0.9, T_ARKA, 0.4).git(T_ARKA + 0.1, T_KLIK - 0.02, 0.0)
KOL = Iz(0).git(T_KOL, T_KOL + 0.3, -38).git(T_AC3 + 0.3, T_AC3 + 0.6, 0)
KOL.git(T_KOLC, T_KOLC + 0.45, -60).git(T_KOLC + 0.5, T_KOLC + 0.95, -420).git(T_KOLC + 1.0, T_KOLC + 1.35, -780)
ELSOLPOZ = [[0, "it"], [T_KOL - 0.5, "tut"], [T_AC3 + 1.0, "it"], [T_KOLC - 0.5, "tut"]]
ELSOLDON = Iz(0).git(T_KOL, T_KOL + 0.3, -30).git(T_AC3 + 0.3, T_AC3 + 0.6, 0).git(T_KOLC, T_KOLC + 0.45, -40).git(T_KOLC + 0.5, T_KOLC + 0.95, -10).git(T_KOLC + 1.0, T_KOLC + 1.35, -40)

# --- rehber cüce
RYER = Iz(*REH_A).git(T_YUR, T_VAR, *REH_B).git(T_KENAR, T_KENAR + 0.75, 0.42, 5.55).kes(T_REH - 0.5, 0.05, 6.6)
RYON = Iz(180).git(T_DON, T_DON + 0.45, 0).git(T_YUZ2, T_YUZ2 + 0.4, 180).git(T_KENAR, T_KENAR + 0.35, 20).git(T_KENAR + 0.6, T_KENAR + 0.85, -90)
RYON.kes(T_REH - 0.5, 175)
RBAS = Iz(0).git(T_OMUZ, T_OMUZ + 0.3, 140).git(T_OMUZ + 0.75, T_OMUZ + 1.05, 0)
RYON.git(T_YUR2 + 2.0, T_YUR2 + 2.6, 8)
REG = Iz(0).git(T_EG, T_EG + 0.3, 16).git(T_EG + 0.7, T_EG + 0.95, 0).git(T_GOS - 0.3, T_GOS, 6).git(T_GOS + 0.4, T_GOS + 0.6, 0)
RKR = Iz(8).git(T_GOS, T_GOS + 0.3, 100).git(T_KENAR - 0.15, T_KENAR + 0.15, 3).kes(T_REH - 0.5, 3).git(T_REH + 0.5, T_REH + 0.85, 104).git(T_YUR2 + 1.6, T_YUR2 + 2.0, 3)
RKL = Iz(8).git(T_KENAR - 0.15, T_KENAR + 0.15, 3).kes(T_REH - 0.5, 3)
RAD = Iz(0).git(T_YUR - 0.05, T_YUR + 0.1, 1).git(T_VAR - 0.1, T_VAR + 0.05, 0).git(T_KENAR, T_KENAR + 0.05, 1).git(T_KENAR + 0.7, T_KENAR + 0.75, 0)
REHBER = {"yer": RYER.liste(), "yon": RYON.liste(), "bas": RBAS.liste(), "egik": REG.liste(), "kolR": RKR.liste(), "kolL": RKL.liste(), "adim": RAD.liste()}

# --- ordu (miting): sıra sıra, ortada sahneye giden boş yol; stok kolilerinin arasında
random.seed(15)
KOLILER = [(-2.15, 1.25), (-2.55, 9.3), (-2.9, 3.0), (-2.2, 6.95), (-3.3, 1.6), (-3.0, 8.9)]
ETIKET = ["₺9,99", "₺4,50", "%50", "₺12,90", "₺2,99", "₺7,25"]
CUCELER = []
for r, x in enumerate((-1.97, -2.35, -2.73, -3.1)):
    for j in range(22):
        z = 1.2 + j * 0.4 + (0.2 if r % 2 else 0) + random.uniform(-0.06, 0.06)
        if abs(z - 5.05) < 0.34 or z > 9.6:
            continue
        xx = x + random.uniform(-0.06, 0.06)
        if any(abs(xx - a) < 0.32 and abs(z - b) < 0.32 for a, b in KOLILER):
            continue
        et = random.choice(ETIKET) if random.random() < 0.2 else None
        CUCELER.append([round(xx, 3), round(z, 3), round(random.uniform(0.9, 1.06), 3), random.randint(0, 5), round(random.uniform(0, 0.9), 3), et])
LD = TK["LD"]
VIS = {"A": 1.0, "E": 0.75, "I": 0.5, "U": 0.55, "O": 0.8, "L": 0.45, "M": 0.05, "X": 0.0}
AGIZ = [[0, 0]] + [[R3(BAS["LD"] + m["t"]), VIS.get(m["v"], 0.5)] for m in LD["mouth"]] + [[R3(BAS["LD"] + 6.25), 0]]
w = lambda s, i=0: W("LD", s, i)
KOLR = Iz(14).git(w("Kameraden!") - 0.25, w("Kameraden!") + 0.08, 168).git(w("Kameraden!", 1) - 0.1, w("Kameraden!", 1) + 0.1, 150)
for s_ in ("Hundert", "keiner", "gezählt!"):
    KOLR.git(w(s_) - 0.12, w(s_) + 0.05, 168).git(w(s_) + 0.12, w(s_) + 0.3, 128)
KOLR.git(w("Heute"), w("kommt"), 80).git(w("Mensch..."), w("Mensch...") + 0.25, 92)                           # "bir insan": kapıyı gösterir
KOLR.git(w("zum"), w("ZÄHLEN!") - 0.02, 60).git(w("ZÄHLEN!"), w("ZÄHLEN!") + 0.22, 142).git(w("ZÄHLEN!") + 0.3, w("ZÄHLEN!") + 0.5, 138)   # selam
KOLR.git(T_BAS + 0.2, T_BAS + 0.6, 30).git(T_BAS + 0.75, T_BAS + 1.05, 88)                                   # indirir, Ece'yi gösterir
DUZ = Iz(0).kes(w("ZÄHLEN!") + 0.05, 1).kes(T_BAS + 0.35, 0)
ISARET = Iz(0).git(w("Heute"), w("kommt"), 0.6).git(w("zum"), w("zum") + 0.1, 0).git(T_BAS + 0.75, T_BAS + 1.05, 1)
KOLL = Iz(14).git(BAS["LD"] - 0.3, BAS["LD"] + 0.1, 34)
EGIL = Iz(0).git(w("Heute"), w("Heute") + 0.4, 7).git(w("zum"), w("ZÄHLEN!"), -4).git(T_BAS + 0.6, T_BAS + 1.0, 6)
SAHNE = [[0, 0], [T_SAHNE - 0.01, 0], [T_SAHNE, 1], [T_SAHNE + 0.06, 0.15], [T_SAHNE + 0.1, 1], [T_SAHNE + 0.2, 0.6], [T_SAHNE + 0.3, 1]]
ORDU = {"cuceler": CUCELER, "bas": [[0, 0], [T_BAS, 0], [T_BAS + 1.6, 1]], "goz": [[0, 0], [T_BAS + 0.9, 0], [T_BAS + 1.7, 1]],
        "dip": [[0, 0], [T_HUH + 0.02, 0], [T_HUH + 0.09, 3.0], [T_HUH + 0.3, -0.6], [T_HUH + 0.5, 0]], "sahne": SAHNE,
        "lider": {"kolR": KOLR.liste(), "kolL": KOLL.liste(), "duz": DUZ.liste(), "agiz": AGIZ, "egil": EGIL.liste(), "isaret": ISARET.liste(),
                  "goz": [[0, 0], [T_BAS + 0.5, 0], [T_BAS + 1.0, 1]]}}

# --- ters açı: Ece kapı aralığında (rig), fener elinde odaya doğru
T_TES = W("E2", "teşkilat")
ece_t = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.35, sacGuc=[[0, 1.0]], dogalAra=[[0, 0.1]],
                   konus=[{"t": BAS["E2"], "cues": TK["E2"]["mouth"]}],
                   duygu=[[0, "dehset"], [BAS["E2"] - 0.1, "korkmus"], [T_TES - 0.1, "dehset"], [T_TES + 0.6, "korkmus"]],
                   gozSok=[[0, 1.0], [BAS["E2"], 0.85], [T_TES, 1.0], [T_CARP - 0.4, 0.95]],
                   yutkun=[[BAS["E2"] - 0.45, 1]], nefes=[[0, 1.8]],
                   bak=[[0, -0.05, 0.28, 0], [T_TERS + 0.5, 0.07, 0.3, 0.03], [T_TERS + 0.9, -0.03, 0.27, -0.02], [BAS["E2"] + 0.1, 0.0, 0.3, 0],
                        [T_TES, 0.04, 0.32, 0.06], [T_CARP - 0.5, 0.0, 0.3, 0]],
                   egil=[[0, -2], [T_TERS + 0.4, -5], [T_TES - 0.1, -5], [T_TES + 0.35, 1], [T_CARP - 0.3, -3]],
                   tilt=[[0, 0], [T_TES - 0.15, 0], [T_TES + 0.3, 7], [T_CARP - 0.3, 4]],
                   elPozR=[[0, "tut"]], elPozL=[[0, "acik"], [T_TERS + 0.35, "tut"]], tutR=[[0, "fener"]])
ece_t["elL"] = [[0, *H.GEVSEK_L]]
H.jest(ece_t, "elL", T_TERS + 0.05, H.GEVSEK_L, (28, -610), sure=0.4)          # sol el göğsüne: badisini avuçlar
ece_t["dogal"] = 0.6
H.bitir(ece_t)
ece_t.pop("_boy", None)
FEN_T = [-1.08, 1.06, 4.8]                     # ters açıda fenerin camı (Ece'nin fener tutan eli)
_ya = T_COM + 0.22
ece_s = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.6, sacGuc=[[0, 1.0]], dogalAra=[[0, 0.1]],
                   konus=[{"t": BAS["YA"], "cues": TK["YA"]["mouth"]}],
                   duygu=[[0, "korkmus"], [SONT[3], "dehset"], [T_COM + 0.1, "agliyor"], [BAS["YA"] - 0.08, "dehset"], [BAS["YA"] + DUR["YA"] + 0.1, "agliyor"]],
                   gozSok=[[0, 0.9], [SONT[3], 1.0]], nefes=[[0, 2.2], [T_COM, 2.8], [BAS["YA"] + DUR["YA"], 3.0]],
                   bak=[[0, 0.0, 0.25, 0], *[[R3(SONT[i] + 0.12), (-0.14 if i % 2 else 0.12), 0.18, (-0.08 if i % 2 else 0.07)] for i in range(1, 7)],
                        [T_COM, 0.0, 0.12, 0], [BAS["YA"], 0.0, -0.05, 0], [BAS["YA"] + DUR["YA"] + 0.2, 0.02, 0.22, 0]],
                   diz=[[0, 0], [T_COM, 0], [_ya, 2]],
                   tilt=[[0, 0], [BAS["YA"] + DUR["YA"] + 0.3, 0], [BAS["YA"] + DUR["YA"] + 0.9, -6]],
                   tears=[[0, 0], [T_COM, 0.45], [BAS["YA"] + DUR["YA"] + 0.4, 1.0]],
                   elPozR=[[0, "tut"]], elPozL=[[0, "tut"]], tutR=[[0, "fener"]])
ece_s["elL"] = [[0, *H.GEVSEK_L]]
ece_s["elR"] = [[0, *H.GEVSEK_R]]
H.jest(ece_s, "elL", T_UC + 0.6, H.GEVSEK_L, (28, -610), sure=0.4)              # sol el göğsünde
H.jest(ece_s, "elL", T_COM, (28, -610), (-122, -445), sure=0.4)                  # çömelirken: elleri başına (şakaklar)
H.jest(ece_s, "elR", T_COM, H.GEVSEK_R, (122, -445), sure=0.4)
ece_s["elLara"] = ece_s["elRara"] = [[-99, 999]]   # motorun varsayılan el penceresi 99 sn'de bitiyor
if EK:   # elleriyle yüzünü (gözlerini) kapatır (açık avuçlar), fener yere bırakılır, hıçkırarak sallanır
    H.jest(ece_s, "elL", T_EK0, (-122, -445), (-30, -492), sure=0.45)
    H.jest(ece_s, "elR", T_EK0, (122, -445), (30, -492), sure=0.45)
    ece_s["tutR"] += [[R3(T_EK0 - 0.1), None]]
    ece_s["elPozL"] += [[T_EK0, "acik"]]
    ece_s["elPozR"] += [[T_EK0, "acik"]]
    ece_s["nefes"] += [[T_EK0, 3.2]]
    ece_s["tilt"] += [[R3(T_EK0 + 0.4 + 1.3 * i), (-5 if i % 2 else 3)] for i in range(11)]
    ece_s["duygu"] += [[T_EK0, "agliyor"], [R3(T_YE0 + 0.15), "dehset"], [R3(BAS["YT"] + DUR["YT"] + 0.15), "agliyor"]]
    # "Yeteeer!": elleri yüzünden çekip yumruk yapar, başını kaldırır; sonra soluk soluğa
    H.jest(ece_s, "elL", T_YE0 + 0.02, (-30, -492), (-115, -235), sure=0.22)
    H.jest(ece_s, "elR", T_YE0 + 0.02, (30, -492), (115, -235), sure=0.22)
    ece_s["elPozL"] += [[R3(T_YE0 + 0.1), "tut"]]
    ece_s["elPozR"] += [[R3(T_YE0 + 0.1), "tut"]]
    ece_s["konus"] = ece_s["konus"] + [{"t": BAS["YT"], "cues": TK["YT"]["mouth"]}]
    ece_s["bak"] += [[R3(T_YE0 + 0.1), 0.0, -0.12, 0], [R3(BAS["YT"] + DUR["YT"] + 0.3), 0.0, 0.05, 0]]
    ece_s["tilt"] += [[R3(T_YE0 + 0.05), 0], [R3(BAS["YT"] + DUR["YT"] + 0.4), 0]]
    ece_s["nefes"] += [[R3(T_YE0), 2.0], [R3(BAS["YT"] + DUR["YT"]), 3.4]]
    ece_s["diz"] += [[R3(T_YE0), 2], [R3(T_YE0 + 0.25), 1]]   # bağırırken dizlerinin üstüne doğrulur
ece_s["dogal"] = 0.5
H.bitir(ece_s)
ece_s.pop("_boy", None)
ECE_SON = {"w": [0.08, BZ + 0.48], "q": ece_s, "kirmizi": [[0, 0]],
           "isik": [[0, 0.9], [T_UC, 0.9], [SONT[6], 0.78], [SONT[9], 0.62], [SONT[-1], 0.5], [T_TEPE, 0.5], [T_TEPE + 0.15, 0.25], [T_TEPE + 0.3, 0.5],
                    [T_TEPE + 0.7, 0.2], [T_TEPE + 0.8, 0.48], [T_KARA - 0.05, 0.45], [T_KARA, 0.0]],
           "gor": [[0, 0], [T_UC - 0.001, 0], [T_UC, 1], [T_KARA - 0.001, 1], [T_KARA, 0]]}
ECE_TERS = {"w": [-0.95, 5.05], "q": ece_t, "elR3": [-1.0, 1.0, 4.8],
            "gor": [[0, 0], [T_TERS - 0.001, 0], [T_TERS, 1], [T_CARP - 0.201, 1], [T_CARP - 0.2, 0]]}

# --- backrooms panelleri
KAPAT = [[2, 0]] + [[i, t] for i, t in zip(SONME, SONT)] + [[0, T_KARA], [10, T_KARA - 1.0]]
TITRE = []
FIG = [[0, 0], [T_ARKA1 + 1.0, 0], [T_ARKA1 + 1.01, 1], [T_SAG + 0.2, 1], [T_SAG + 0.21, 0]]

# backrooms lambaları: Ece'den (yerel 0,08; -0,5) uzaklığı R'den büyük olanlar söner; R uzaktan yakına adım adım küçülür
BR_R = [[0, 99.0]]
for k_, tk_ in enumerate(SONT):
    r_ = round(15.0 - 12.7 * (k_ + 1) / len(SONT), 2)
    BR_R += [[R3(tk_ - 0.002), BR_R[-1][1]], [tk_, r_]]
# titreyenler [yerel x, yerel z, başla, bitir, olasılık]: figürün arkasındaki panel hep; düşen panel düşünce; tepedeki finalde
BR_TIT = [[0.3, -6.2, 0, 999, 0.1], [3.9, -2.6, T_DUS, T_DUS + 0.7, 0.5], [0.3, -2.6, BAS["E3"] + DUR["E3"] + 0.3, BAS["E3"] + DUR["E3"] + 1.4, 0.45],
          [0.3, -2.6, T_TEPE, T_KARA, 0.55]]
FENER_DUNYA = [[0, -0.98, 1.02, 4.78, -100, 18]]
FENER_DUNYA_VAR = [[0, 0], [T_ALT - 0.001, 0], [T_ALT, 1], [T_POV2 - 0.001, 1], [T_POV2, 0], [T_TERS - 0.001, 0], [T_TERS, 1], [T_CARP - 0.201, 1], [T_CARP - 0.2, 0]]
FENER_DUNYA = [[0, -0.6, 1.25, 5.04, -90, 4], [T_TERS - 0.001, -0.6, 1.25, 5.04, -90, 4], [T_TERS, *FEN_T, -95, 14]]
FLARE = [[0, *FEN_T, 0], [T_TERS - 0.001, *FEN_T, 0], [T_TERS, *FEN_T, 0.75], [BAS["E2"] + 1.2, FEN_T[0], FEN_T[1] + 0.03, FEN_T[2], 0.6], [T_CARP - 0.201, FEN_T[0], FEN_T[1] + 0.03, FEN_T[2], 0.6], [T_CARP - 0.2, *FEN_T, 0]]
ELFEN = FE.liste()
FENEREL = [[t, 0 if T_ALT <= t < T_POV2 or T_TERS <= t < T_CARP - 0.2 else v] for t, v in ELFEN]
# ekran eli görünürlüğü: alçak açı ve ters açıda yok
for t in (T_ALT, T_POV2, T_TERS, T_CARP - 0.2):
    pass
FE_GOR = [[0, 1], [T_ALT - 0.001, 1], [T_ALT, 0], [T_POV2 - 0.001, 0], [T_POV2, 1], [T_TERS - 0.001, 1], [T_TERS, 0], [T_CARP - 0.201, 0], [T_CARP - 0.2, 1],
          [T_SONDUR + 0.15, 1], [T_SONDUR + 0.6, 0]]

FPS = {
    "kamP": KP.liste(), "kamR": KR.liste(), "fenerYon": FY.liste(), "yuru": YU.liste(), "tit": TT.liste(), "sars": SR.liste(),
    "elSol": SL.liste(), "elSolPoz": ELSOLPOZ, "elSolDon": ELSOLDON.liste(), "fenerEl": FE_GOR, "fenerElPoz": FEP.liste(), "fener": FN.liste(),
    "fov": FOV.liste(), "poz": POZ.liste(),
    "kapiDukkan": KD.liste(), "kapiMiting": KM.liste(), "kapiSon": KS.liste(), "kolDon": KOL.liste(),
    "rehber": REHBER, "ordu": ORDU, "toz": T_HUH + 0.05, "ece": ECE_TERS, "ece2": ECE_SON, "eceKirmizi": [[0, 0], [T_TERS, 0.9]], "eceIsik": [[0, 0.5]],
    "fenerDunya": FENER_DUNYA, "fenerDunyaVar": FENER_DUNYA_VAR, "flare": FLARE,
    "kapat": KAPAT, "figurYer": [0.12, BZ + 5.3], "titre": TITRE, "dus": T_DUS, "figur": FIG,
    "karart": [[0, 0], [T_KARA - 0.05, 0], [T_KARA, 1]],
    # gerçek 3D dünya (fps3d/Dunya3D.tsx)
    "uc3": 1, "koliler": KOLILER, "poz3": [[0, 1.9], [T_AC3, 1.9], [T_AC3 + 1.2, 1.25]],
    "brR": BR_R, "brTitre": BR_TIT, "brKara": T_KARA,
}


T_2D0, T_2D1 = R3(T_SOLA + 0.5), R3(T_CARP + 0.05)      # kullanıcı: nutuk sahnesi eski 2D görüntüyle kalsın


def fps_ek(t0):
    p = dict(FPS, t0=R3(t0))
    if T_2D0 - 1e-6 <= t0 < T_2D1 - 1e-6:
        p["uc3"] = 0
    if t0 >= T_REH + 1:                       # miting bitti: ordu ve ters açı yükü gerekmez
        p.pop("ordu", None); p.pop("ece", None)
    if t0 < T_TERS - 0.01 or t0 >= T_CARP:
        p.pop("ece", None)
    if t0 >= T_AC3 - 0.5:
        p.pop("rehber", None)
    return {"kind": "b15_fps", "text": [json.dumps(p, ensure_ascii=False, separators=(",", ":"))]}


def kasa_ek(t0):
    return {"kind": "b8_market", "text": [json.dumps({**KASA, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


# =====================================================================================================================
# SES
# =====================================================================================================================
def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [
    # kasa
    E(0, "ortam/b8_floresan", 0.035, sure=T_FPS + 0.1),
    E(0.7, "el_para_sayma", 0.32, sure=1.3), E(0.18, "el_dil_saplatma", 0.12, sure=0.25),
    E(2.85, "el_kagit", 0.42, sure=0.45), E(T_YUZ + 1.6, "b8_kagit_tezgah", 0.22, sure=0.35),
    E(T_FENA + 0.2, "el_dolap_karistir", 0.25, sure=0.6), E(T_TIK, "b9_kibar_tik", 0.55, sure=0.25), E(T_TIK + 0.22, "b9_kibar_tik", 0.4, sure=0.25),
    E(T_VUR1 - 0.02, "b12p2_vurus", 0.3, sure=0.25), E(T_VUR2 - 0.02, "b12p2_vurus", 0.35, sure=0.25), E(T_VUR2 + 0.02, "b12p2_tik", 0.5),
    # FPS: dükkân -> koridor
    E(T_FPS - 0.12, "ortam/b8_floresan", 0.04, sure=T_YUR + 4.4 - T_FPS, zarf=[[0, 1], [T_ITME + 0.6 - T_FPS, 1], [T_YUR + 4.3 - T_FPS, 0.25], [T_YUR + 4.4 - T_FPS, 0]]),
    E(T_ITME + 0.05, "depo_kapi_kisa", 0.4), E(T_ITME + 0.5, "kapi_gicirti", 0.22),
    E(T_ESIK0, "b8y4_adim_yavas", 0.35, sure=0.9),
    E(T_ASAGI + 0.1, "el_irkilme", 0.55), E(T_ASAGI + 0.16, "b8y3_nefes_korku", 0.4, sure=1.4),
    E(T_DON, "b13_porselen_tik", 0.3), E(T_YUR, "b10e_cuce_adim", 0.3, sure=T_VAR - T_YUR),
    E(T_YUR + 0.45, "b8y4_adim_yavas", 0.32, sure=3.5), E(T_YUR + 3.95, "b8y4_adim_yavas", 0.3, sure=T_VAR - T_YUR - 3.6),
    E(T_YUR + 4.35, "b8y_kol_mandal", 0.3), E(T_OMUZ + 0.05, "b13_porselen_tik", 0.25),
    E(T_FPS + 0.5, "b10_ugultu", 0.04, sure=T_AC3 + 0.5 - T_FPS - 0.5),
    E(T_GOS, "b13_porselen_tik", 0.28), E(T_KENAR + 0.1, "b10e_cuce_adim", 0.25, sure=0.7),
    E(T_SOLA + 0.05, "b8y4_adim_yavas", 0.3, sure=1.0),
    # miting
    E(T_IT2 + 0.1, "b13_kapi_gicirti", 0.42, sure=3.0),
    E(T_TARA + 0.5, "b12p3s_titrek_nefes", 0.35), E(T_SAHNE, "b9_kibar_tik", 0.5, sure=0.3), E(T_SAHNE + 0.1, "b9_kibar_tik", 0.25, sure=0.3),
    E(T_HUH - 0.1, "b15_huh_nara", 0.9), E(T_HUH + 0.02, "el_kapi_arkasi_gum", 0.45, sure=1.2), E(T_HUH + 0.25, "b10p2_toz", 0.22),
    E(T_HUH + 0.6, "el_nefes_tutma", 0.4, sure=1.6),
    *[E(T_BAS + 0.15 + 0.11 * i + 0.05 * (i % 3), "b13_porselen_tik", 0.16 + 0.03 * (i % 4)) for i in range(14)],
    E(T_BAS + 0.1, "b10p2_lamba_gicirti", 0.25, sure=1.4), E(T_BAS + 0.8, "b12p3s_kalp", 0.3, sure=T_CARP - T_BAS - 0.8),
    # kapı çarpar
    E(T_CARP - 0.02, "b13_kapi_carp", 0.85), E(T_CARP + 0.1, "b10p2_toz", 0.3), E(T_CARP + 0.15, "el_kulak_cinlama", 0.16, sure=2.4),
    E(T_CARP + 0.5, "b8y3_nefes_korku", 0.35, sure=1.6),
    # koridor
    E(T_REH + 0.6, "b13_porselen_tik", 0.25),
    E(T_YUR2, "b8y4_adim_yavas", 0.34, sure=3.5), E(T_YUR2 + 3.5, "b8y4_adim_yavas", 0.32, sure=3.5), E(T_YUR2 + 7.0, "b8y4_adim_yavas", 0.3, sure=T_VAR2 - T_YUR2 - 7.0),
    E(T_GERI + 0.3, "b12p3s_titrek_nefes", 0.25),
    E(T_KOL, "b8y_kol_gicirti", 0.4, sure=0.6), E(T_AC3, "kapi_gicirti", 0.35),
    # backrooms
    E(T_AC3 + 0.1, "el_floresan", 0.045, sure=SON - T_AC3, zarf=[[0, 0], [0.5, 1], [T_SON0 - T_AC3, 1], [T_KARA - T_AC3, 0.25], [T_KARA + 0.05 - T_AC3, 0]]),
    E(T_AC3 + 0.1, "b10_vizilti", 0.03, sure=T_KARA - T_AC3),
    E(T_SONDUR, "b9_kibar_tik", 0.45, sure=0.25),
    E(T_GIR + 0.05, "el_islak_adim", 0.34, sure=T_GIR1 - T_GIR),
    E(T_GIR1 - 0.9, "b13_kapi_gicirti", 0.4, sure=1.2), E(T_KLIK - 0.02, "b8y4_kapi_pat", 0.75), E(T_KLIK + 0.05, "b10p2_mandal_tik", 0.4),
    E(T_KAPIYA, "el_islak_adim", 0.32, sure=T_KAPIYA1 - T_KAPIYA), E(T_FAZLA, "b13_islak", 0.22, sure=0.45),
    *[E(T_KOLC + 0.5 + 0.17 * i, "b8y_kol_mandal", 0.28) for i in range(5)], E(T_KOLC + 0.4, "b8y_kol_gicirti", 0.3, sure=1.0),
    E(T_OMUZ2 + 0.1, "el_kapi_arkasi_gum", 0.35, sure=0.6), E(T_OMUZ2 + 0.85, "el_kapi_arkasi_gum", 0.4, sure=0.6),
    E(T_OMUZ2 + 1.2, "b8y3_nefes_korku", 0.3, sure=1.6),
    E(T_IRK + 0.05, "el_kapi_arkasi_gum", 0.2, sure=0.4),
    E(T_DUS, "el_depo_devrilme", 0.42, sure=1.2), E(T_DUS + 0.05, "b5_floresan_kivilcim", 0.3, sure=0.9), E(T_DUS + 0.35, "b10p2_toz", 0.3),
    E(T_DUS + 0.4, "b10p2_lamba_gicirti", 0.22, sure=2.6),
    E(T_SAGD + 0.3, "b12p3s_titrek_nefes", 0.3), E(T_BOS + 1.8, "b8y4_ece_nefes", 0.28, sure=3.0),
    *[E(t, "b13_floresan_tik", 0.3 + 0.03 * i) for i, t in enumerate(SONT)],
    E(T_TEPE, "floresan_cit", 0.35), E(T_TEPE + 0.7, "floresan_cit", 0.3), E(T_KARA - 0.01, "b13_floresan_tik", 0.6),
    E(T_SON0 + 1.0, "b12p3s_kalp", 0.3, sure=T_KARA - T_SON0 - 0.8),
    # karanlıkta: fener avuca iki kez vurulur, yanmaz
    E(T_KARA + 1.1, "b12p2_vurus", 0.3, sure=0.25), E(T_KARA + 1.15, "b9_kibar_tik", 0.4, sure=0.2),
    E(T_KARA + 1.75, "b12p2_vurus", 0.35, sure=0.25), E(T_KARA + 1.8, "b9_kibar_tik", 0.4, sure=0.2),
    E(T_KARA + 2.35, "b12p3s_titrek_nefes", 0.35),
]

# Almanca nutkun Türkçe altyazısı: öbek öbek Almanca kelime zamanlarına dağıtılır
OBEK = [(["Kameraden!"], "Yoldaşlar!"), (["Hundert", "Jahre", "hat", "uns", "keiner", "gezählt!"], "Yüz yıldır kimse bizi saymadı!"),
        (["Heute", "kommt", "ein", "Mensch..."], "Bugün bir insan geliyor..."), (["zum", "ZÄHLEN!"], "SAYMAYA!")]


def tr_kelimeler():
    ws = {x["w"]: x for x in LD["words"]}
    out = []
    for de, tr in OBEK:
        a, b = ws[de[0]]["start"], ws[de[-1]]["end"]
        k = tr.split()
        for i, x in enumerate(k):
            out.append({"w": x, "start": round(a + (b - a) * i / len(k), 3), "end": round(a + (b - a) * (i + 1) / len(k), 3)})
    return out


TEXT = {"YT": TK["YT"]["text"], "YA": TK["YA"]["text"], "E1": TK["E1"]["text"], "LD": "Yoldaşlar! Yüz yıldır kimse bizi saymadı! Bugün bir insan geliyor... SAYMAYA!", "E2": TK["E2"]["text"],
        "E3": TK["E3"]["text"], "OH": TK["OH"]["text"], "HI": TK["HI"]["text"]}

if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    satir = sorted(BAS, key=BAS.get)
    for a, b in zip(satir[:-1], satir[1:]):
        assert BAS[a] + DUR[a] <= BAS[b] + 0.01, (a, b)
    kes = [T_2D0, T_2D1, T_KURAL, T_YUZ, T_FPS, T_ASAGI, T_YUR, T_SOLA, T_ACIK, T_ALT, T_POV2, T_HUH, T_BAS, T_TERS, T_CARP - 0.2, T_REH, T_YUR2, T_GERI, T_AC3,
           T_GIR, T_ARKA, T_KOLC, T_DON2, T_DUS, T_BOS, T_SON0, T_UC, T_COM, T_KARA] + [R3(BAS[r] + DUR[r] + 0.3) for r in BAS]  # altyazı replikten sonra kalkar
    sin = H.vurus_sinirlari([(BAS[r], BAS[r] + DUR[r]) for r in BAS], kes, SON)
    bl = [(a, b) for a, b in zip(sin[:-1], sin[1:]) if b - a > 0.001]
    BOLUK = sfx_bol.bol(SFX, bl, K)
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: r for r, v in BAS.items()}
    beats, man = [], {}
    for j, (a, b) in enumerate(bl):
        ek = kasa_ek(a) if a < T_FPS - 1e-6 else fps_ek(a)
        r = rl.get(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TEXT[r], "emotion": "notr", "gapAfter": round((b - a) - DUR[r], 4), "ekle": ek, "label": LABEL[r], "sozBekle": True, "cumleBol": True}
            m = dict(TK[r], text=TEXT[r])
            if r == "LD":
                m["words"] = tr_kelimeler()
                bb["cumleTek"] = True
            man[f"i_{j + 1:02d}"] = m
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Sayım", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 14, "title": "Bölüm 14", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"toplam {SON} sn; vuruş {len(beats)}; cüce {len(CUCELER)}; boyut {os.path.getsize(f'{K}/public/episodes/{EP}.json') // 1024} KB")
    for ad in ("T_FPS", "T_ASAGI", "T_YUR", "T_VAR", "T_SOLA", "T_IT2", "T_ACIK", "T_SAHNE", "T_ALT", "T_POV2", "T_HUH", "T_BAS", "T_TERS", "T_CARP", "T_REH",
               "T_YUR2", "T_GERI", "T_VAR2", "T_AC3", "T_GIR", "T_KLIK", "T_ARKA", "T_KOLC", "T_OMUZ2", "T_DON2", "T_IRK", "T_DUS", "T_SAG", "T_BOS", "T_SON0", "T_KARA", "SON"):
        print(ad, globals()[ad], end="  ")
    print()
    print("replikler", {r: (BAS[r], R3(BAS[r] + DUR[r])) for r in satir})
