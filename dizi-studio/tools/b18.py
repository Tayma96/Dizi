"""7/24 Bölüm 17 "Kaydırma" (dosyalar 724-18-*) — bölüm üreteci (görüntü). Senaryo: docs/diziler/724/b17-senaryo.md (son A), devir: b17-devir.md.
Mevcut market: Inserts18 "b8_market" yan görünümü (market724yan, YAN_TV arka duvarda yüksekte) + TV yakın planı (tv724 TvEkran).
Yeni genel modüller: engine/halka2d.tsx (HalkaYayin mod 5..8, kuyuKizDugum), engine/kuyukiz2d.tsx (KuyuKiz).
Kullanım: python3 tools/b18.py [test]  -> public/episodes/724-18[-test].json
Dünya (yan): X doğu, Z kuzey; tezgâh X −2.2..1.35 Z 0..0.65; Ece tezgâh arkasında (0.36, 1.25); TV X 0.04..0.68 Y 2.215..2.575 Z 1.8.
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

R3 = H.R3
A = H.anahtar
TEST = len(sys.argv) > 1 and sys.argv[1] == "test"
EP = "724-18-test" if TEST else "724-18"

# ---------------------------------------------------------------- zaman (sn) — TV bölümü (telefon bölümü ayrı insert, sonra eklenecek)
Z = {}
Z["BAS"] = 0.0          # Ece tezgâhta, telefonu ters bıraktı; arkada TV karlanır
Z["KARLI"] = 0.9
Z["HALKA"] = 2.0        # TV yakın: halka
Z["YUTKUN"] = 4.2       # Ece yakın: yutkunur, TV ışığı arkadan
Z["DON"] = 5.0          # gözler, sonra baş TV'ye
Z["KUYU"] = 6.6         # TV yakın: kuyu, kız kesik kesik yaklaşır
Z["CAM"] = 10.4         # kız camda
Z["CIK"] = 11.4         # alçak açı: el TV'den çıkar
Z["GOZ"] = 14.0         # saç arasından tek göz
Z["DUS"] = 15.6         # TV duvarda yukarıda: aşağı düşer
Z["KUT"] = R3(Z["DUS"] + 0.42)
Z["KUM"] = R3(Z["KUT"] + 0.25)
Z["SON"] = R3(Z["KUT"] + 1.3)          # üst açı: yerde yüzüstü
Z["L1"] = R3(Z["SON"] + 1.2)           # kız: "...Bir şey deme."
Z["L2"] = R3(Z["L1"] + 2.0)            # Ece: "Demiyorum."
Z["GUL"] = R3(Z["L2"] + 0.9)
SURE = R3(Z["GUL"] + 2.6)

EX, EZ = 0.36, 1.25     # Ece tezgâh arkasında, TV'nin tam altında
KUR, CAMK = [], []


def gorunum(t, v):
    KUR.append([R3(t), v])


def cek(t, *k):
    CAMK.append([R3(t), *k])


# ---------------------------------------------------------------- çekimler (yanKam: x,y,z, hx,hy,hz, f, roll)
gorunum(0, "yan")
cek(0, 0.95, 1.42, -1.05, EX, 1.78, 1.6, 1250, 0)                       # orta: Ece tezgâhta, TV başının üstünde
cek(Z["HALKA"] - 0.01, 0.92, 1.42, -0.95, EX, 1.78, 1.6, 1270, 0)
gorunum(Z["HALKA"], "tv")
gorunum(Z["YUTKUN"], "yan")
cek(Z["YUTKUN"], 0.5, 1.5, 0.05, EX, 1.52, EZ, 1900, 0)                 # yakın: yüz, arkada TV ışığı
cek(Z["KUYU"] - 0.01, 0.49, 1.5, 0.12, EX, 1.53, EZ, 1960, 0)          # yavaş itiş
gorunum(Z["KUYU"], "tv")
gorunum(Z["CIK"], "yan")
cek(Z["CIK"], 0.62, 1.22, 0.05, 0.36, 2.05, 1.8, 1020, -3)              # alçak açı: Ece önde (yüzü), TV başının üstünde
cek(Z["DUS"], 0.6, 1.2, 0.18, 0.36, 2.0, 1.8, 1060, -3)
cek(Z["SON"] - 0.01, 0.6, 1.2, 0.18, 0.36, 1.55, 1.8, 1060, -3)
cek(Z["SON"], 1.05, 2.45, 0.55, 0.55, 0.0, 1.62, 1000, 0)              # üst açı: tezgâh arkası, yerde kız, Ece bakıyor
cek(SURE, 1.0, 2.38, 0.62, 0.55, 0.0, 1.62, 1040, 0)

# ---------------------------------------------------------------- Ece
e = {"id": "ece_sivil", "lookEk": {"sivilce": False}, "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "sacDagin": 0.4}
e["yerW"] = [[0, EX, EZ, 1.62, 0], [SURE, EX, EZ, 1.62, 0]]
A(e, "duygu", 0, "alayci"); A(e, "duygu", Z["KARLI"] + 0.5, "supheli"); A(e, "duygu", Z["YUTKUN"], "korkmus")
A(e, "duygu", Z["CIK"], "dehset"); A(e, "duygu", Z["KUT"] + 0.05, "sok"); A(e, "duygu", Z["SON"] + 0.4, "saskin")
A(e, "duygu", Z["L2"], "zorGulumse"); A(e, "duygu", Z["GUL"], "gulen")
# bakış: telefon tezgâhta (aşağı) -> arkadaki ışığa yan bakış -> yutkunur -> gözler, sonra baş geri/yukarı -> aşağı (yerdeki kız)
A(e, "bak", 0, 0.0, 0.55, 0.0)
H.don(e, Z["KARLI"] + 0.6, (0.0, 0.55, 0.0), (-0.6, -0.15, -0.25), sure=0.5)
H.don(e, Z["DON"], (-0.6, -0.15, -0.25), (-0.85, -0.7, -0.6), sure=0.9)
A(e, "bak", Z["DUS"] + 0.2, -0.85, -0.7, -0.6)
H.don(e, Z["DUS"] + 0.3, (-0.85, -0.7, -0.6), (-0.3, 0.9, -0.35), sure=0.25)
A(e, "bak", Z["SON"], -0.2, 0.9, -0.2)
A(e, "yutkun", 0, 0); A(e, "yutkun", Z["YUTKUN"] + 0.7, 0); A(e, "yutkun", Z["YUTKUN"] + 1.1, 1); A(e, "yutkun", Z["YUTKUN"] + 1.11, 0)
A(e, "nefes", 0, 1.2); A(e, "nefes", Z["YUTKUN"], 3.4); A(e, "nefes", Z["CIK"], 4.6); A(e, "nefes", Z["SON"], 2.0); A(e, "nefes", Z["GUL"], 4.0)
A(e, "gozSok", 0, 0); A(e, "gozSok", Z["CIK"], 0.6); A(e, "gozSok", Z["GOZ"] + 0.3, 1.0); A(e, "gozSok", Z["SON"] + 0.4, 0.2)
A(e, "goz", 0, 0); A(e, "goz", 2.9, 0); A(e, "goz", 2.96, 1); A(e, "goz", 3.04, 0)
A(e, "egil", 0, 2); A(e, "egil", Z["CIK"], -4); A(e, "egil", Z["KUT"] + 0.05, -9); A(e, "egil", Z["SON"] + 0.4, 6)
A(e, "tilt", 0, 0); A(e, "tilt", Z["CIK"], -4)
# gülmesini tutarken omuzları titrer
for i in range(14):
    A(e, "egil", R3(Z["GUL"] + i * 0.16), 6 + (2.5 if i % 2 else -0.5))
# eller: tezgâhın üstünde, telefon sağ elin altında ters; gülerken ağız kapatılır
e["elL"] = [[0, -118, -430], [Z["CIK"], -150, -470], [Z["KUT"], -170, -520], [Z["SON"], -118, -430]]
e["elR"] = [[0, 112, -420], [Z["CIK"], 150, -470], [Z["KUT"], 175, -520], [Z["SON"], 112, -420], [Z["GUL"], 112, -420], [R3(Z["GUL"] + 0.35), 30, -890], [SURE, 30, -890]]

# ---------------------------------------------------------------- kız (TV'den çıkış, düşüş, yerde)
KIZ = {"cik": [[0, 0], [Z["CIK"], 0], [R3(Z["CIK"] + 0.8), 0.18], [R3(Z["CIK"] + 1.4), 0.2], [R3(Z["CIK"] + 2.4), 0.55], [R3(Z["CIK"] + 3.2), 0.62], [R3(Z["DUS"] - 0.4), 0.92]],
       "sark": [[0, 0], [R3(Z["CIK"] + 2.0), 0], [R3(Z["DUS"] - 0.3), 0.7]],
       "goz": [[0, 0], [Z["GOZ"], 0], [R3(Z["GOZ"] + 0.25), 1], [R3(Z["DUS"] - 0.15), 1], [R3(Z["DUS"]), 0]],
       "dus": [[0, 0], [Z["DUS"], 0], [R3(Z["DUS"] + 0.12), 0.08], [Z["KUT"], 1]],
       "yer": [0.12, 1.62, 3],
       "nefes": [[0, 0], [R3(Z["L1"] - 0.3), 0], [Z["L1"], 1]],
       "kipir": [[0, 0], [R3(Z["SON"] + 0.6), 0], [R3(Z["SON"] + 0.7), 1], [R3(Z["SON"] + 1.0), 0]],
       "kumanda": [[0, 0], [Z["KUM"], 0], [R3(Z["KUM"] + 0.4), 0.7], [R3(Z["KUM"] + 0.75), 1]]}

ORTAK = {
    "kurgu": KUR, "cam": {"yan": [[0, 540, 960, 1.0]], "tv": [[0, 540, 960, 1.0]]}, "yanKam": CAMK,
    "kar": {"yan": {"ece": e}},
    "flor": [[0, 1.0], [Z["KARLI"], 1.0], [R3(Z["KARLI"] + 0.3), 0.35], [Z["YUTKUN"], 0.22], [Z["SON"], 0.22], [R3(Z["SON"] + 0.8), 0.55]],
    "cizir": [[Z["KARLI"], R3(Z["KARLI"] + 0.6)], [R3(Z["CIK"] - 0.2), R3(Z["CIK"] + 0.4)]],
    "saat": [[0, "03:12"]],
    "tvMod": [[0, 4], [Z["KARLI"], 5], [R3(Z["HALKA"] - 0.3), 6], [Z["KUYU"], 7], [Z["CAM"], 8], [R3(Z["DUS"] + 0.3), 5]],
    "tvYak": [[0, 0], [Z["KUYU"], 0], [R3(Z["CAM"] - 0.2), 1]],
    "tvKar": [[0, 0.75]],
    "kuyuKiz": KIZ,
    "titre": {"yan": 1.2, "tv": 2.0},
}


# ---------------------------------------------------------------- TELEFON bölümü: telefon yakını (b12_acil + akis2d) ile Ece tepki yakınları kesişir (gerçek zaman: telefon saati kesmelerde de akar)
T = {"S1": 2.9, "S2": 5.4, "S3": 7.6, "YAK": 8.1, "CAM": 12.1, "CAT": 12.3, "CIK": 13.0, "PANIK": 14.7, "GERI": 16.6, "BAGIR": 17.0,
     "BAS": 19.8, "SEC": 20.9, "SON": 22.6}
def kaydir(t0, a, b, d=0.32):
    return [[R3(t0), a], [R3(t0 + d), b]]
KAY = [[0, 0]] + kaydir(T["S1"], 0, 1) + kaydir(T["S2"], 1, 2) + kaydir(T["S3"], 2, 3) + kaydir(T["PANIK"], 3, 4, 0.22) + kaydir(T["GERI"], 4, 3, 0.3) + kaydir(T["SEC"] + 0.3, 3, 4, 0.3)
def surukle(t0, d=0.32):   # parmak: aşağıdan yukarı hızlı kaydırma
    return [[R3(t0 - 0.25), 700, 1330], [R3(t0 - 0.05), 640, 1260], [R3(t0 + d * 0.8), 610, 640], [R3(t0 + d + 0.25), 760, 1420]]
PARMAK = [[0, 760, 1420]] + surukle(T["S1"]) + surukle(T["S2"]) + surukle(T["S3"]) + \
    [[R3(T["PANIK"] - 0.12), 660, 1300], [T["PANIK"], 620, 1250], [R3(T["PANIK"] + 0.2), 600, 520], [R3(T["PANIK"] + 0.5), 820, 1500]] + \
    [[R3(T["GERI"] - 0.3), 640, 520], [R3(T["GERI"] - 0.05), 620, 560], [R3(T["GERI"] + 0.28), 640, 1300], [R3(T["GERI"] + 0.6), 800, 1460]] + \
    [[R3(T["BAS"] - 0.3), 560, 1000], [T["BAS"], 540, 940], [R3(T["BAS"] + 0.6), 542, 942], [R3(T["SEC"] - 0.25), 470, 1290], [T["SEC"], 450, 1266], [R3(T["SEC"] + 0.4), 800, 1480], [T["SON"], 820, 1500]]
TEMAS = [[R3(t - 0.05), R3(t + 0.3)] for t in (T["S1"], T["S2"], T["S3"], T["PANIK"], T["GERI"])] + [[T["BAS"], R3(T["BAS"] + 0.62)], [T["SEC"], R3(T["SEC"] + 0.1)]]
TEL = {
    "kurgu": [[0, "telefon"]], "titre": {"telefon": 0.8},
    "cam": {"telefon": [[0, 540, 960, 1.0], [T["S3"], 540, 960, 1.0], [T["CAM"], 540, 880, 1.14], [R3(T["PANIK"] - 0.02), 540, 860, 1.22], [T["PANIK"], 540, 960, 1.0],
                        [T["BAGIR"], 540, 960, 1.0], [R3(T["BAGIR"] + 0.15), 540, 900, 1.12], [R3(T["BAS"] - 0.4), 540, 900, 1.12], [T["BAS"], 540, 960, 1.0], [T["SON"], 540, 960, 1.04]]},
    "sars": [[0, 0], [T["CAT"], 0], [R3(T["CAT"] + 0.02), 0.55], [R3(T["CAT"] + 0.3), 0], [T["BAGIR"], 0], [R3(T["BAGIR"] + 0.02), 0.35], [R3(T["BAGIR"] + 0.5), 0]],
    "akis": {"kay": KAY,
             "videolar": [{"tur": "araba", "ad": "@gece.garaj", "yazi": "sabah 7'de bu arabayla çıkmak 🔥", "fiyat": "₺14.750.000", "renk": "#d81e1e", "begeni": "84,1B"},
                          {"tur": "araba", "ad": "@hiz.tutkusu", "yazi": "0-100: 2,8 sn", "fiyat": "₺38.900.000", "renk": "#e8b020", "begeni": "212B"},
                          {"tur": "villa", "ad": "@bodrum.yasam", "yazi": "sonsuzluk havuzu + gün batımı", "begeni": "67,3B"},
                          {"tur": "koridor", "ad": "@...", "yazi": "", "begeni": "0"},
                          {"tur": "dans", "ad": "@minik.dansci", "yazi": "yeni akım 💃 #dans", "begeni": "1,2M"}],
             "koridor": {"yak": [[0, 0], [T["YAK"], 0], [R3(T["CAM"] - 0.1), 1]], "cam": [[0, 0], [T["CAM"], 0], [R3(T["CAM"] + 0.01), 1]]},
             "menu": [[0, 0], [T["BAS"] + 0.4, 0], [R3(T["BAS"] + 0.65), 1], [R3(T["SEC"] + 0.15), 1], [R3(T["SEC"] + 0.35), 0]],
             "sec": [[0, 0], [T["SEC"], 0], [R3(T["SEC"] + 0.01), 1]],
             "bildirim": [[0, 0], [R3(T["SEC"] + 0.3), 0], [R3(T["SEC"] + 0.5), 1], [R3(T["SON"] - 0.3), 1], [T["SON"], 0]]},
    "parmak": PARMAK, "temas": TEMAS, "elTitre": 0.3, "kolRenk": "#34363e",
    "catlak": [[0, 0], [T["CAT"], 0], [R3(T["CAT"] + 0.12), 0.35], [R3(T["CAT"] + 0.5), 0.4], [R3(T["CAT"] + 0.62), 0.85]],
    "cikis": [[0, 0], [T["CIK"], 0], [R3(T["CIK"] + 0.5), 0.3], [R3(T["CIK"] + 0.9), 0.32], [R3(T["PANIK"] - 0.05), 0.78], [R3(T["PANIK"] + 0.1), 0],
              [R3(T["GERI"] + 0.3), 0], [R3(T["GERI"] + 0.42), 0.5], [R3(T["BAGIR"] + 0.05), 0.62], [R3(T["BAGIR"] + 0.4), 0.55], [R3(T["BAS"] - 0.1), 0.55], [R3(T["BAS"] + 0.3), 0]],
    "cikisGoz": [[0, 0], [R3(T["CIK"] + 1.0), 0], [R3(T["CIK"] + 1.3), 1]],
    "flor": [[0, 1], [T["CAM"], 1], [R3(T["CAM"] + 0.2), 0.3], [T["PANIK"], 0.3], [R3(T["PANIK"] + 0.3), 1]],
    "karart": [[0, 0], [T["YAK"], 0], [T["CAM"], 0.6], [T["PANIK"], 0.6], [R3(T["PANIK"] + 0.3), 0]],
}


def ece_kisa(sure, duy, bak, elR, egil=2, **ek):
    q = {"id": "ece_sivil", "lookEk": {"sivilce": False}, "onKol": True, "dogalKol": True, "yay": 1, "elGoreli": True, "sacDagin": 0.4,
         "tutR": [[0, "telefon"]], "elPozR": [[0, "tut"]], "elPozL": [[0, "tut"]]}
    q["yerW"] = [[0, EX, EZ, 1.62, 0], [sure, EX, EZ, 1.62, 0]]
    q["duygu"], q["bak"], q["elR"] = duy, bak, elR
    q["elL"] = [[0, -50, -480], [sure, -50, -480]]
    q["egil"] = egil if isinstance(egil, list) else [[0, egil]]
    q["nefes"] = [[0, 1.2]]
    q["goz"] = [[0, 0], [1.2, 0], [1.26, 1], [1.34, 0]]
    q.update(ek)
    return q


def market_kisa(sure, ece, kam, flor=1.0):
    d = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": kam, "kar": {"yan": {"ece": ece}},
         "flor": flor if isinstance(flor, list) else [[0, flor]], "saat": [[0, "03:11"]], "tvMod": [[0, 4]], "titre": {"yan": 1.0}}
    return {"type": "insert", "dur": sure, "kind": "b8_market", "text": [json.dumps(d, ensure_ascii=False, separators=(",", ":"))]}


ELT = [[0, 50, -480]]            # telefonu tutan el (göğüs altı)
BAKT = [[0, 0.05, 0.75, 0.0]]    # gözler telefonda
YAKIN = lambda d, f0, f1, roll=0: [[0, 0.5, 1.47, 0.05, EX, 1.47, EZ, f0, roll], [d, 0.49, 1.47, 0.1, EX, 1.47, EZ, f1, roll]]
ON = lambda d, f0, f1: [[0, EX, 1.5, 0.1, EX, 1.5, EZ, f0, 0], [d, EX, 1.5, 0.12, EX, 1.5, EZ, f1, 0]]   # tam önden (bilinçli deadpan)

# açılış: Ece tezgâhta telefona gömülmüş (orta plan, hafif itiş)
ACILIS = market_kisa(2.0, ece_kisa(2.0, [[0, "mutlu"]], BAKT, ELT, tilt=[[0, 4]]),
                     [[0, 0.85, 1.45, -0.95, EX, 1.45, 1.4, 1550, 0], [2.0, 0.8, 1.45, -0.8, EX, 1.45, 1.4, 1650, 0]])
# TEPKİLER (telefon saatinin şu aralıklarını kaplar)
TEPKI = {
    # "Bu alınır be." — hayran, dudak ucunda gülümseme, baş yana
    (1.4, 2.6): (ece_kisa(1.2, [[0, "mutlu"], [0.5, "gulen"]], [[0, 0.05, 0.75, 0.0], [0.6, 0.1, 0.6, 0.05]], ELT, tilt=[[0, 4], [0.6, 9]], egil=[[0, 2], [0.6, 4]]), YAKIN(1.2, 1750, 1820)),
    # koridor videosu: gülümseme söner, kaşlar çatılır, telefona doğru eğilir (ağır itiş)
    (9.0, 10.4): (ece_kisa(1.4, [[0, "supheli"], [0.7, "dusunceli"]], BAKT, [[0, 50, -480], [1.4, 50, -520]], egil=[[0, 2], [1.4, 9]], gozKis=[[0, 0, 0], [1.0, 0.45, 0.45]], tilt=[[0, 0], [1.4, -5]]),
                  YAKIN(1.4, 1800, 2250)),
    # çatlama: geriye sıçrar, telefonu gövdeden uzaklaştırır, nefesi kesilir
    (12.45, 13.05): (ece_kisa(0.6, [[0, "saskin"], [0.08, "dehset"]], [[0, 0.05, 0.75, 0.0], [0.1, 0.05, 0.5, 0.0]], [[0, 50, -520], [0.12, 120, -440]], egil=[[0, 9], [0.1, -7]],
                            gozSok=[[0, 0], [0.1, 1]], nefes=[[0, 1.2], [0.1, 4.6]], goz=[[0, 0]]), YAKIN(0.6, 2250, 2150, -2)),
    # dans videosu: nefesini verir, bir an rahatlar, sonra kuşkuyla telefona bakar
    (15.6, 16.5): (ece_kisa(0.9, [[0, "korkmus"], [0.35, "yorgun"], [0.7, "supheli"]], BAKT, [[0, 120, -460], [0.9, 60, -490]], egil=[[0, -5], [0.5, 2]],
                            nefes=[[0, 4.6], [0.4, 0.6], [0.9, 1.4]], goz=[[0, 0], [0.3, 0], [0.36, 1], [0.46, 0]]), YAKIN(0.9, 1650, 1700)),
    # "BENİ KAYDIRMA!" sonrası: donuk, iki yavaş göz kırpma (tam önden deadpan)
    (18.5, 19.5): (ece_kisa(1.0, [[0, "sok"], [0.5, "soguk"]], [[0, 0.0, 0.3, 0.0]], ELT, egil=[[0, -3], [1.0, 0]],
                            goz=[[0, 0], [0.3, 0], [0.4, 1], [0.55, 0], [0.75, 0], [0.85, 1], [1.0, 0]]), ON(1.0, 1900, 1930)),
}
# sırıtma: "ilgilenmiyorum" sonrası yakın; gıcıklık yaptığı için sırıtır, telefonu ters bırakır
_SR = 2.6
_q = ece_kisa(_SR, [[0, "supheli"], [0.35, "alayci"]], [[0, 0.05, 0.75, 0.0], [0.9, 0.05, 0.75, 0.0], [1.3, 0.35, 0.1, 0.15], [_SR, 0.35, 0.1, 0.15]],
              [[0, 50, -480], [1.5, 50, -480], [2.0, 112, -430], [_SR, 112, -420]], tilt=[[0, 0], [0.4, 6]])
_q["tutR"] = [[0, "telefon"], [2.0, None]]; _q["elPozR"] = [[0, "tut"], [2.0, "acik"]]; _q["elL"] = [[0, -50, -480], [1.4, -50, -480], [1.9, -118, -430], [_SR, -118, -430]]
SIRIT = market_kisa(_SR, _q, [[0, 0.5, 1.5, 0.05, EX, 1.52, EZ, 1900, 0], [_SR, 0.49, 1.5, 0.1, EX, 1.52, EZ, 1950, 0]])


def tel(t0, dur):
    return {"type": "insert", "dur": R3(dur), "kind": "b12_acil", "text": [json.dumps({**TEL, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


def telefon_bolumu():
    out, t = [], 0.0
    for (a, b), (q, kam) in sorted(TEPKI.items()):
        if a > t:
            out.append(tel(t, a - t))
        out.append(market_kisa(R3(b - a), q, kam, flor=0.35 if a > T["CAM"] else 1.0))
        t = b
    out.append(tel(t, T["SON"] - t))
    return out


def yan(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    beats = [{"type": "insert", "dur": SURE, **yan(0)}]
    if not (len(sys.argv) > 2 and sys.argv[2] == "tv"):
        beats = [ACILIS] + telefon_bolumu() + [SIRIT] + beats
    sah = {"id": "k", "set": "market_kapi", "time": "gece", "title": "Kaydırma", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.04}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 17, "title": "Bölüm 17 · Kaydırma", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SURE, {k: v for k, v in Z.items()})
