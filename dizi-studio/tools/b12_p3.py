"""7/24 Bölüm 11 (yeni; dosyalar 724-12-*), Parça 3 (kullanıcının metni AYNEN: bolumler.md "Parça 3"; doğaçlama serbest) — görüntü yönetmeni sürümü.
Rüya: Ece gözetim odasında gözlerini açar (POV) -> ayak ucu, saat 03:07 -> başını sağa çevirir: refakatçi koltuğunda elini tutarak uyuyan anne,
"Anne..." -> monitörün bipi kesilir, odanın sesi çekilir -> monitöre bakar (düz çizgi, sessiz alarm) "Noluyor?" -> sol eliyle anneyi sarsar
"Anne! Anne!" (uyanmaz) -> dirseklerinde doğrulup kapıya "Kimse yok mu?!" (yankı) -> sessizlik, soldan tek "tak" -> başını perdeye çevirir
(kamera savrulur) -> GERÇEKÇİ: perdenin altından toynaklar sağdan girer (tak tak), durur, arkada nefes; perde içeriden kabarır ve kayar ->
yakın: uzun gri parmaklar perdenin kenarını kavrar, aralık yavaş yavaş açılır, tek sarı keçi gözü bakar (Ece nefesini tutar) -> perde bir anda
çekilir, canavar atılır; Ece'nin çığlığı -> 2D: Ece çığlıkla doğrulur, gerçek monitör hızlı öter; anne irkilip uyanır, battaniyesi düşer,
yanına gelip sarılır "Bir şey yok kızım, buradayım, tamam." -> Ece'nin gözleri perdeye kayar -> perdenin eteği: boş, kıpırtısız -> Ece'nin gözleri.
Önce: python3 tools/b12_p3_ses.py (ses türevleri), sonra bu betik; render sonrası gerçekçi kamera işlemi: tools/b12_p3_son.sh
"""
import json
import os
import shutil
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-12-p3"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-12-p3-ses/manifest.json"))
SEC = {"E1": "A_01", "E2": "A_04", "E3": "A_05", "E4": "A_08", "A1": "A_10"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"E1": "ece_sivil", "E2": "ece_sivil", "E3": "ece_sivil", "E4": "ece_sivil", "A1": "anne724"}
LABEL = {"E1": "ECE", "E2": "ECE", "E3": "ECE", "E4": "ECE", "A1": "ANNE"}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"E1": 3.6, "E2": 8.0, "E3": 10.0, "E4": 13.1, "A1": 33.2}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 38.0


def ve(r):
    return R3(L[r] + VF + D[r])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])


def konus(rs):
    return [{"t": R3(L[r] + VF), "cues": TAKE[r]["mouth"]} for r in rs]


def kesme(liste, t, a, b=None, t1=None):
    if liste:
        liste.append([R3(t - 0.004)] + liste[-1][1:])
    liste.append([R3(t)] + list(a))
    if b:
        liste.append([R3(t1 - 0.004)] + list(b))


T_K2, T_K3, T_K4, T_UY, T_ETEK, T_SON = 16.75, 24.2, 29.55, 30.4, 36.6, 37.4
KUR = [[0, "povOda"], [T_K2, "k2"], [T_K3, "k3"], [T_K4, "k4"], [T_UY, "uyanis"], [T_ETEK, "perdeEtek"], [T_SON, "uyanis"]]

# ---------------- ses zamanları (görüntüyle ortak)
DUR = 6.6                                                     # rüyada monitörün ritmi durur
BIP = [R3(0.15 + i * 0.93) for i in range(8) if 0.15 + i * 0.93 < DUR]
t, ara, BIP2 = T_UY + 0.05, 0.42, []
while t < SON:
    BIP2.append(R3(t))
    t += ara
    ara = min(0.72, ara * 1.04)
TAK_UZAK = 15.6
TAKLAR = [17.6, 18.2, 18.8, 19.4, 22.1, 22.9]
KALP = []
t, ara = 15.65, 0.8
while t < 29.3:
    KALP.append(R3(t))
    t += ara
    ara = max(0.42, ara * 0.975)

# ================= POV (2D)
POV = [[0, 560, 260, 1.0], [0.6, 560, 280, 1.0], [2.8, 560, 1120, 0.95], [3.1, 570, 1130, 0.95], [3.9, 1480, 1380, 1.02], [6.9, 1490, 1390, 1.03],
       [7.6, 1230, 420, 1.05], [9.3, 1235, 430, 1.06], [9.8, 1500, 1450, 1.0], [12.4, 1505, 1455, 1.0], [13.0, 60, 900, 0.92], [15.9, 10, 820, 1.04],
       [16.5, -600, 1200, 0.98], [16.75, -1100, 1300, 1.0]]
KAPAK = [[0, 0], [0.25, 0], [0.6, 0.35], [0.9, 0.15], [1.4, 0.6], [2.2, 0.85], [3.0, 0.95], [4.3, 0.95], [4.36, 0], [4.44, 0], [4.54, 0.95],
         [9.55, 0.97], [9.61, 0], [9.69, 0], [9.78, 1.0], [12.4, 1.0], [13.0, 1.05], [16.75, 1.05], [SON, 1.05]]
ANNE_P = {"id": "anne724", "yay": 1, "dogalKol": True, "oje": "#e8b8a0", "yer": [[0, 1700, 2520, 1720]], "goz": [[0, 1]], "kirpmaz": [[0, 99]],
          "duygu": [[0, "notr"]], "nefes": [[0, 0.7]],
          "tilt": [[0, 15], [10.1, 15], [10.3, 7], [10.5, 18], [10.75, 6], [11.0, 17], [11.3, 8], [11.6, 16], [12.0, 14]],
          "bak": [[0, 0.1, 0.7, 0.08]],
          "elL": [[0, 1452, 1712], [10.1, 1452, 1712], [10.3, 1470, 1724], [10.5, 1440, 1704], [10.75, 1470, 1724], [11.0, 1442, 1706], [11.3, 1466, 1720], [12.0, 1452, 1712]],
          "elR": [[0, 1860, 1850]], "elPozL": [[0, "tut"]], "elPozR": [[0, "acik"]]}
POV_P = {"solEl": [[0, 300, 2900, 0], [9.6, 300, 2900, 0], [10.05, 1480, 1600, 1], [12.0, 1480, 1600, 1], [12.4, 400, 2900, 0]],
         "sagEl": [[0, 1430, 1730], [3.9, 1430, 1730], [4.6, 1424, 1722], [4.9, 1432, 1732], [10.1, 1430, 1730], [10.3, 1446, 1740], [10.5, 1420, 1722], [10.75, 1446, 1740], [11.0, 1422, 1724], [12.0, 1430, 1730]],
         "sarsVar": [[0, 0], [10.05, 0], [10.15, 1], [11.9, 1], [12.1, 0]], "dalgin": [[0, 1]]}

# ================= GERÇEKÇİ k2: toynaklar sağdan girer, durur; kabarma kayar
K2C = [[T_K2, 560, 1210, 1.24], [19.5, 545, 1190, 1.3], [21.0, 545, 1150, 1.28], [22.6, 520, 900, 1.2], [24.2, 500, 880, 1.22]]
TOY = [[T_K2, 450, 0, 420, 0], [17.3, 450, 0, 420, 0], [17.45, 450, 0, 310, 1], [17.6, 450, 0, 200, 0], [17.9, 450, 0, 200, 0], [18.05, 340, 1, 200, 0], [18.2, 230, 0, 200, 0],
       [18.5, 230, 0, 200, 0], [18.65, 230, 0, 100, 1], [18.8, 230, 0, 0, 0], [19.1, 230, 0, 0, 0], [19.25, 115, 1, 0, 0], [19.4, 0, 0, 0, 0],
       [21.8, 0, 0, 0, 0], [21.95, 0, 0, -60, 1], [22.1, 0, 0, -120, 0], [22.6, 0, 0, -120, 0], [22.75, -60, 1, -120, 0], [22.9, -130, 0, -120, 0]]
KABAR = [[T_K2, 0], [21.0, 0], [21.8, 0.7], [22.4, 0.95], [23.3, 1.0], [23.6, 0.6], [24.2, 0.15]]
KABAR_YER = [[21.0, 600, 800], [23.4, 380, 790]]
FISIK = [[T_K2, 0.85], [17.2, 1.0], [21.0, 0.95], [23.5, 0.85], [24.2, 0.85]]
# ================= GERÇEKÇİ k3: parmaklar, aralık yavaşça açılır, tek göz; çekiş
K3C = [[T_K3, 540, 980, 1.06], [27.5, 525, 800, 1.16], [29.3, 505, 640, 1.34], [T_K4, 505, 640, 1.34]]
PANEL = [[T_K3, 130], [25.9, 130], [27.6, 0], [29.3, 0]]
ELG = [[T_K3, 0], [24.7, 0], [25.7, 1]]
CEK = [[29.3, 0], [29.5, 1]]

# ================= UYANIŞ (2D, ayak ucundan)
ECE_U = {"id": "ece_badi_guzel", "yay": 1, "dogalKol": True, "onKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]],
         "yer": [[0, 550, 1960, 1150], [T_UY, 550, 1960, 1150], [T_UY + 0.22, 550, 1712, 1150], [T_UY + 0.4, 550, 1726, 1150], [31.9, 550, 1722, 1150], [32.4, 528, 1730, 1150]],
         "egil": [[0, 0], [T_UY, -14], [T_UY + 0.3, 3], [T_UY + 0.5, 0], [32.0, 0], [32.4, -5]],
         "duygu": [[0, "dehset"], [31.9, "korkmus"], [34.0, "agliyor"]], "gozSok": [[0, 0.85], [31.9, 0.85], [32.6, 0.45], [34.5, 0.25]],
         "tears": [[0, 0], [33.8, 0], [34.6, 0.7]], "nefes": [[0, 4.0], [33.0, 3.2], [36.0, 2.4]], "agzi": [[31.95, 32.9]],
         "bak": [[0, 0.0, 0.05, 0.0], [31.0, -0.4, 0.0, -0.25], [32.4, -0.5, 0.15, -0.35], [35.8, -0.3, 0.1, -0.2], [36.1, 0.85, 0.05, 0.55], [SON, 0.88, 0.05, 0.57]],
         "tilt": [[0, 0], [T_UY + 0.4, 3], [32.4, -14], [35.8, -12], [36.2, -6]],
         "elL": [[0, 420, 1280], [32.0, 420, 1280], [32.5, 380, 1150], [35.5, 384, 1160]], "elR": [[0, 680, 1280], [32.0, 680, 1280], [32.5, 610, 1270]],
         "elPozL": [[0, "tut"]], "elPozR": [[0, "tut"]]}
ANNE_U = {"id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "oje": "#e8b8a0",
          "yer": [[0, 50, 2120, 1180], [30.95, 50, 2120, 1180], [31.15, 60, 1960, 1200], [31.7, 280, 1900, 1330], [32.4, 290, 1900, 1330]],
          "otur": [[0, 31.0]], "yuru": [[31.15, 31.7]], "goz": [[0, 1], [T_UY + 0.12, 1], [T_UY + 0.2, 0], [34.9, 0], [35.1, 0.8], [35.4, 0.8], [35.6, 0]],
          "gozSok": [[0, 0], [T_UY + 0.18, 0], [T_UY + 0.24, 1.0], [31.8, 0.4], [32.6, 0]],
          "duygu": [[0, "notr"], [T_UY + 0.18, "korkmus"], [32.2, "uzgun"]], "nefes": [[0, 0.8], [T_UY + 0.2, 3.0], [33.0, 1.6]],
          "tilt": [[0, 16], [T_UY + 0.2, 2], [32.2, 14], [33.2, 17], [36, 15]],
          "bak": [[0, 0.1, 0.6, 0.05], [T_UY + 0.22, 0.75, -0.15, 0.55], [32.2, 0.7, 0.15, 0.5], [35.0, 0.6, 0.25, 0.45]],
          "elL": [[0, 10, 1500], [31.0, 10, 1500], [31.7, 200, 1300], [32.1, 440, 1230], [33.0, 440, 1230], [33.6, 452, 1200], [34.2, 440, 1230], [34.8, 452, 1200], [35.4, 440, 1230]],
          "elR": [[0, 120, 1520], [31.0, 120, 1520], [31.7, 360, 1300], [32.1, 570, 1060]],
          "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "konus": konus(["A1"])}
UYC = [[T_UY, 440, 1160, 1.02], [31.9, 450, 1150, 1.06]]
kesme(UYC, 31.9, (440, 1010, 1.42), (470, 970, 1.6), 35.8)
kesme(UYC, 35.8, (560, 820, 2.25), (565, 815, 2.35), T_ETEK)
kesme(UYC, T_SON, (585, 790, 2.6), (590, 786, 2.75), SON)
ETEK = [[T_ETEK, 540, 1250, 1.35], [T_SON, 560, 1290, 1.45]]

CAM = {"povOda": POV, "k2": K2C, "k3": K3C, "k4": [[T_K4, 540, 960, 1.0]], "uyanis": UYC, "perdeEtek": ETEK}
ORTAK = {"kurgu": KUR, "cam": CAM, "titre": {"povOda": 2.0, "k2": 3.5, "k3": 2.8, "k4": 0, "uyanis": 1.6, "perdeEtek": 0.8},
         "roll": {"povOda": [[0, -5], [2.8, -2], [12.4, -1], [13.0, 1.5], [16.0, 0], [16.75, -7]], "k2": [[T_K2, 5], [17.2, 1], [21, -0.6], [24.2, 0.5]],
                  "k3": [[T_K3, -0.6], [29.3, 0.4], [29.5, 6]]},
         "sars": [[0, 0], [T_UY, 0], [T_UY + 0.04, 0.28], [T_UY + 0.45, 0]],
         "kapak3": KAPAK, "bulanik": [[0, 18], [1.5, 10], [2.8, 3], [3.3, 0.8], [16.2, 0.8], [16.6, 9], [16.75, 16], [17.15, 0.6], [29.3, 0.6], [29.5, 6], [29.6, 0], [T_UY, 0]],
         "supur": [[0, 0], [16.3, 0], [16.75, 0.08], [17.05, 0], [29.3, 0], [29.5, 0.1], [29.6, 0]],
         "nefesSal": [[0, 6], [12.4, 6], [13.0, 12], [16.75, 14], [21.0, 16], [27.6, 10], [27.9, 2], [29.3, 2], [T_UY, 0]],
         "nefesHiz": [[0, 1.4], [12.4, 2.6], [17.0, 3.6], [27.8, 1.0]],
         "gren": [[0, 0.1], [16.6, 0.1], [T_K2, 0.32], [T_UY - 0.01, 0.32], [T_UY, 0.08], [SON, 0.08]],
         "bipler3": BIP + BIP2, "ritimDur": [DUR, T_UY], **POV_P,
         "toynak": TOY, "kabar": KABAR, "kabarYer": KABAR_YER, "fotoIsik": FISIK, "fotoIsik3": [[T_K3, 0.9], [27.6, 1.0]],
         "panelKay": PANEL, "elGor": ELG, "cek": CEK, "jumpT": T_K4,
         "anneArka": 31.65, "anneEl": [[0, 0], [32.05, 0], [32.2, 1]], "annoBattaniye": [[0, 50, 1520, 1], [T_UY + 0.3, 50, 1520, 1], [T_UY + 0.8, 110, 1900, 1]],
         "karart": [[0, 0], [SON - 0.35, 0], [SON, 1]],
         "kar": {"povOda": {"anne": ANNE_P}, "uyanis": {"ece": ECE_U, "anne": ANNE_U}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/oda_tonu", 0.16, sure=7.0, zarf=[[0, 0], [1.2, 1], [DUR, 1], [DUR + 0.3, 0]]),
       E(0, "ortam/hastane", 0.07, sure=7.0, zarf=[[0, 0], [1.5, 1], [DUR, 1], [DUR + 0.25, 0]]),
       E(0, "b12p3s_bip", 0.34, sure=DUR + 0.2),
       E(0.3, "b12p3s_uyku_nefes", 0.32, sure=6.0),
       E(DUR, "b12p3s_bosluk", 0.5, sure=R3(T_K4 - DUR), zarf=[[0, 0], [1.5, 0.5], [9.0, 0.7], [15.0, 1.0], [R3(T_K4 - DUR - 1.4), 1.0], [R3(T_K4 - DUR - 1.2), 0.25], [R3(T_K4 - DUR), 0.25]]),
       E(10.0, "el_kumas_dus", 0.2),
       E(12.4, "b12p3_nefes", 0.3, sure=4.3, zarf=[[0, 0.5], [3.0, 0.9], [4.3, 0.9]]),
       E(14.6, "b12p3s_yanki", 0.45),
       E(TAK_UZAK, "b12p3s_tak_uzak", 0.55),
       E(15.65, "b12p3s_kalp", 0.55, sure=R3(29.35 - 15.65)),
       E(16.45, "b12p3s_savrul", 0.35),
       *[E(t - 0.02, f"b12p3s_tak{i % 4 + 1}", 0.85) for i, t in enumerate(TAKLAR)],
       E(17.0, "b12p3_nefes", 0.45, sure=4.6, zarf=[[0, 0.8], [4.6, 1]]),
       E(19.6, "b12p3s_yaratik_nefes", 0.5, sure=1.6),
       E(21.0, "b12p3s_kumas", 0.55, sure=2.8), E(21.2, "b12p2_perde", 0.25),
       E(21.6, "b12p3_nefes", 0.42, sure=2.6),
       E(24.7, "b12p3s_kavra", 0.55),
       E(25.9, "b12p3s_halka_yavas", 0.5),
       E(26.0, "b12p3_nefes", 0.3, kirp=1.0, sure=1.8),
       E(27.55, "b12p3s_yaratik_nefes", 0.55, sure=1.7),
       E(27.9, "b12p3s_cinlama", 0.22, sure=1.4),
       E(29.28, "b12p3s_cek", 0.85),
       E(T_K4 - 0.05, "b12p3_jump", 1.0),
       E(T_K4 + 0.07, "b12p3_ece_ciglik", 1.0, sure=3.45, zarf=[[0, 1], [2.9, 1], [3.45, 0]]),
       E(T_UY, "ortam/oda_tonu", 0.14, sure=R3(SON - T_UY)),
       E(T_UY, "b12p3s_bip2", 0.3, sure=R3(SON - T_UY)),
       E(T_UY + 0.2, "b12p3s_anne_nefes", 0.45),
       E(T_UY + 0.45, "el_kumas_dus", 0.35),
       E(31.75, "b12p3s_gicirti", 0.4), E(31.9, "el_kumas_dus", 0.3),
       E(34.0, "hickirik", 0.32),
       E(34.6, "muzik/huzunlu_piyano", 0.1, sure=R3(SON - 34.6), zarf=[[0, 0], [1.0, 1], [R3(SON - 35.0), 1], [R3(SON - 34.6), 0]])]


def bolumler():
    sin = sorted(set([0.0, SON, T_K2, T_K3, T_K4, T_UY, T_ETEK, T_SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def ins(t0):
    return {"kind": "b12_acil", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    os.makedirs(VD, exist_ok=True)
    shutil.copy(f"{K}/public/voice/724-12-p3-ciglik/A_02.mp3", f"{K}/public/ses/efekt/b12p3_ece_ciglik.mp3")
    ar = [(a, b) for a, b, _r in bolumler()]
    BOLUK = sfx_bol.bol(SFX, ar, K)
    beats, man = [], {}
    for j, (a, b, r) in enumerate(bolumler()):
        ek = ins(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r], "sozBekle": True, "cumleBol": True}
            if r == "A1":
                bb["altyazi"] = "alt"
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Gözetim odası · rüya", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 3", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}; bip {len(BIP)}+{len(BIP2)}; kalp {len(KALP)}")
