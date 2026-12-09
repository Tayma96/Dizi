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


def yan(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    beats = [{"type": "insert", "dur": SURE, **yan(0)}]
    sah = {"id": "k", "set": "market_kapi", "time": "gece", "title": "Kaydırma · TV", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.04}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 17, "title": "Bölüm 17 · Kaydırma", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SURE, {k: v for k, v in Z.items()})
