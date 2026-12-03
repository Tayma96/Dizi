"""v2 (görüntü yönetmeni, B13 inceleme): Berkay çıkışı 1,2 sn; dış çekim 3 sn (neon titrer); MARKET İÇİ YAN DÜNYASINDA (P4 ile aynı
coğrafya: giriş doğu duvarında; Ece kapıya yakın SAĞDA durur, anne onu geçip dükkânın içine SOLA yürür; depo arkada ikisinin arasında;
tezgâhta Sabri'nin hırkası + yarım çay bardağı). Anne vesikalığı yüzüstü çevirir (P2'deki şokun sessiz devamı).
7/24 Bölüm 13 (dosyalar 724-14-*), Parça 3 (kullanıcı metni AYNEN: bolumler.md "Bölüm 13, Parça 3"; doğaçlama serbest; Ece'de ruj yok).
Akış: SALON Berkay kalemi uzatır: "Devir işlemleri için imzanızı atın lütfen." Anne donmuş, kâğıtlar elinde; Ece anneyi beklemeden yanına
gelir, kâğıdı masaya çeker, kalemi kapar -> İMZA yakın: Ece'nin eli (pembe oje) devralan satırına hızlı, kıvrımlı imza atar -> SALON
Berkay: "Hayırlı olsun." Kalkar, hırkasını düzeltir, yavaşça çıkar; Ece gözüyle uğurlar, anne hâlâ donuk -> MARKET DIŞ (gece): Ece ve
annesi kaldırımdan kapıya gelir; Ece tabelaya bakar, yutkunur, duraksar; otomatik kapı açılır (sensör kırmızı), Ece tedirgin adımlarla
girer -> MARKET İÇ (kapıya bakış): Ece kapıdan girip durur, etrafına bakınır; anne girer, elleri belinde dükkânı süzer: "Demek artık
burası bizim." -> Ece anneye döner: "Evet de... Sen niye Sabri Abi'yi görünce şok oldun?" -> anne yere bakar, hırkasının ucuyla oynar:
"Şey kızım... Baban... O, sen çocukken bizi bırakıp giden adam. Baban o." -> kamera Ece'ye yavaşça yaklaşır; "Baban o"da Ece donar
(gözler açılır, nefes kesilir, ağız aralanır, eli göğsüne gider); floresan uğultusu çekilir.
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
EP = "724-14-p3"
VF = 2 / 30
MS = json.load(open(f"{K}/public/voice/724-14-p3-ses/manifest.json"))
SEC = {"B3": "A_01", "B4": "A_02", "A5": "A_03", "E3": "A_04", "A6": "A_05"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {r: {"A": "anne724", "E": "ece_sivil", "B": "oyuncu724"}[r[0]] for r in TAKE}
LABEL = {r: {"A": "ANNE", "E": "ECE", "B": "BERKAY"}[r[0]] for r in TAKE}


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


KISALT = 2.4                                 # Berkay çıkışı + dış çekim kısaldı (senarist notu: ölü bölge)
BAS = {"B3": 0.35, "B4": 5.15, "A5": 16.0 - KISALT, "E3": 18.3 - KISALT, "A6": 22.5 - KISALT}
L = {r: fr(v - VF) for r, v in BAS.items()}


def ss(r):
    return R3(L[r] + VF)


def ve(r):
    return R3(ss(r) + D[r])


def ws(r, i):
    return R3(ss(r) + TAKE[r]["words"][i]["start"])


sira = sorted(L, key=L.get)
for a, b in zip(sira[:-1], sira[1:]):
    assert ve(a) + 0.05 <= L[b], (a, b, ve(a), L[b])


def konus(who):
    return [{"t": ss(r), "cues": TAKE[r]["mouth"]} for r in L if WHO[r] == who]


MK = [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]]          # fondöten (gözaltı), ruj YOK
C_IMZA, C_SALON2, C_DIS, C_IC = 3.5, 5.0, 7.95, 11.0
FOTO = 5.6                                   # anne vesikalığı yüzüstü çevirir, avucunu üstüne bastırır
IMZA = [3.95, 4.75]
KALK = 6.65
BABAN = ws("A6", 2)                          # "Baban..."
BABAN_O = ws("A6", 10)                       # son "Baban o"
SON = R3(ve("A6") + 1.3)
Y = 1985

# ================= SALON (devam): masa =================
ANNE_SALON = {"dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0", "konus": konus("anne724"),
              "yer": [[0, 330, Y, 1180]], "otur": [[0, 99]], "duygu": [[0, "sok"]], "gozSok": [[0, 0.7]],
              "bak": [[0, 0.02, 0.2, 0], [3.0, 0.02, 0.2, 0], [3.3, 0.0, 0.26, 0]],
              "elL": [[0, -80, -470], [3.05, -80, -470], [3.3, -128, -404]],
              "elR": [[0, 80, -470], [3.05, 80, -470], [3.3, 128, -404], [FOTO - 0.45, 128, -404], [FOTO - 0.12, 118, -392], [FOTO, 112, -384], [FOTO + 0.12, 108, -380], [C_DIS, 108, -380]],
              "elPozL": [[0, "tut"], [3.2, "acik"]], "elPozR": [[0, "tut"], [3.2, "acik"], [FOTO - 0.2, "isaret"], [FOTO + 0.1, "sirt"]], "nefes": [[0, 0.2]], "kirpmaz": [[0, 4.5]],
              "goz": [[0, 0], [6.9, 0], [6.95, 1], [7.5, 1], [7.6, 0]]}
ANNE_SALON["bak"] = [[0, 0.02, 0.2, 0], [3.0, 0.02, 0.2, 0], [3.3, 0.0, 0.26, 0], [FOTO - 0.5, 0.06, 0.3, 0], [FOTO + 0.3, 0.1, 0.38, 0]]
BERKAY_SALON = {"dogal": 1, "id": "oyuncu724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "konus": konus("oyuncu724"),
                "yer": [[0, 760, Y, 1180], [KALK, 760, Y, 1180], [KALK + 0.35, 760, 1640, 1200], [6.9, 770, 1640, 1200], [8.15, 1180, 1640, 1200]],
                "otur": [[0, KALK + 0.2]], "yuru": [[6.9, 8.15]],
                "duygu": [[0, "kararli"], [ss("B4") - 0.2, "mutlu"]],
                "bak": [[0, -0.22, 0.08, 0], [2.6, -0.2, 0.2, 0], [5.0, -0.22, 0.12, 0], [ss("B4"), -0.25, 0.02, 0], [6.9, 0.2, 0.0, 0]],
                "tilt": [[0, 0], [ve("B4") - 0.4, 0], [ve("B4") - 0.25, 5], [ve("B4"), 0]],
                "elL": [[0, -126, -404], [0.6, -126, -404], [0.9, -200, -414], [2.6, -200, -414], [2.9, -126, -404], [KALK, -126, -404], [KALK + 0.4, -118, -472]],
                "elPozL": [[0, "acik"], [0.8, "isaret"], [2.8, "acik"], [KALK + 0.3, "tut"]],
                "elR": [[0, 126, -404], [KALK, 126, -404], [KALK + 0.4, 110, -560], [6.85, 110, -560], [7.0, 118, -472]],
                "elPozR": [[0, "acik"], [KALK + 0.3, "tut"]],
                "tutL": [[0, None]], "nefes": [[0, 0.8]]}
# kalem: Berkay işaret ederken masada anneye doğru kayar; Ece kapar
ECE_SALON = {"dirsekDisR": [[0, 1], [2.85, 1], [3.0, 0], [5.4, 0], [5.6, 1]], "dogal": 1, "dogalAra": [[0, 2.7], [5.6, 99]], "id": "ece_crop_etek", "mk": MK, "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.3, "sacGuc": [[0, 1.2]],
             "yer": [[0, 560, 1640, 1220], [2.7, 560, 1640, 1220], [3.3, 470, 1648, 1230], [C_SALON2, 470, 1648, 1230], [5.6, 520, 1640, 1220]], "yuru": [[2.7, 3.3]],
             "duygu": [[0, "supheli"], [2.9, "kararli"], [C_SALON2 + 0.1, "alayci"], [6.9, "supheli"]],
             "bak": [[0, -0.1, 0.2, 0], [2.6, 0.1, 0.25, 0], [3.3, 0.0, 0.4, 0], [C_SALON2, 0.05, 0.3, 0], [C_SALON2 + 0.4, 0.2, 0.05, 0], [6.9, 0.3, 0.02, 0], [8.7, 0.38, 0.0, 0]],
             "egil": [[0, 0], [3.2, 0], [3.45, -6], [C_SALON2, -6], [5.4, 0]],
             "elL": [[0, -132, -500], [3.1, -132, -500], [3.45, -150, -330]], "elPozL": [[0, "acik"]],
             "elR": [[0, 118, -472], [2.9, 118, -472], [3.35, 40, -330], [C_SALON2, 40, -330], [5.4, 118, -472]],
             "elPozR": [[0, "tut"], [3.2, "acik"], [5.3, "tut"]], "tutR": [[0, None], [3.4, "kalem"], [5.3, None]],
             "bacakRot": [[0, -2.5, 3.5], [5.6, 2.5, -2]], "tilt": [[0, 3], [6.9, 5]], "nefes": [[0, 1.0]]}

# ================= MARKET DIŞ (gece) =================
DIS_F, DIS_VY = 900, 1050


def disYer(X, Z, boy=1.0):
    return [round(540 + X * DIS_F / Z, 1), round(DIS_VY + 1.5 * DIS_F / Z, 1), round(1.66 * DIS_F / Z / 0.98 * 1000 / 1000 * boy, 1)]


ECE_DIS = {"dogal": 1, "id": "ece_crop_etek", "mk": MK, "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.3, "konus": [],
           "yer": [[C_DIS, *disYer(-0.35, 4.3)], [10.4, *disYer(0.3, 4.3)], [12.0, *disYer(0.3, 4.3)], [13.2, *disYer(0.45, 5.0)]],
           "yuru": [[C_DIS, 10.4], [12.0, 13.2]],
           "duygu": [[0, "supheli"], [10.5, "korkmus"]],
           "bak": [[0, 0.2, 0, 0], [10.4, 0.0, -0.1, 0], [10.7, 0.0, -0.35, 0], [11.4, 0.05, 0.0, 0], [11.7, -0.2, 0.05, 0], [12.0, 0.0, 0.0, 0]],
           "elL": [[0, -118, -472], [10.6, -118, -472], [10.9, -45, -590], [12.0, -45, -590], [12.3, -132, -500]],
           "elR": [[0, 132, -500]],
           "elPozL": [[0, "tut"], [10.8, "sirt"], [12.2, "acik"]], "elPozR": [[0, "acik"]],
           "omuzDus": [[0, 0], [10.7, -0.8], [11.6, -0.4]], "nefes": [[0, 1.0], [10.6, 2.0]], "kolSabit": False}
ANNE_DIS = {"dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0",
            "yer": [[C_DIS, *disYer(-1.3, 4.5)], [10.6, *disYer(-0.6, 4.5)], [12.3, *disYer(-0.6, 4.5)], [13.4, *disYer(-0.4, 4.6)]],
            "yuru": [[C_DIS, 10.6], [12.3, 13.4]],
            "duygu": [[0, "dusunceli"]], "bak": [[0, 0.25, 0, 0], [10.6, 0.05, -0.3, 0], [11.6, 0.25, 0.0, 0]],
            "elL": [[0, -128, -436]], "elR": [[0, 128, -436]], "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "nefes": [[0, 0.8]]}

# dış çekim 4,6 sn -> 3,05 sn: eski zaman anahtarları (8,8..13,4) yeni aralığa (C_DIS..C_IC) eşlenir
def _dis(t):
    return R3(C_DIS + (t - 8.8) * (C_IC - C_DIS) / 4.6) if t > 8.5 else t


for _q in (ECE_DIS, ANNE_DIS):
    for _k, _v in list(_q.items()):
        if isinstance(_v, list) and _v and isinstance(_v[0], list) and _v[0] and isinstance(_v[0][0], (int, float)):
            _q[_k] = [[_dis(r[0])] + r[1:] for r in _v] if _k != "yuru" else [[_dis(a), _dis(b)] for a, b in _v]
ANNE_DIS["bak"] = [[0, 0.25, 0, 0], [_dis(10.6), 0.3, 0.12, 0], [_dis(11.6), 0.25, 0.0, 0]]     # tabelaya değil vitrindeki fiyat etiketlerine

# ================= MARKET İÇİ: YAN DÜNYASI (P4 ile aynı kat planı; tools/b14_p4.py başlığı) =================
W_E, W_A = (2.35, -0.9), (0.75, -0.8)
W_KAPI_IC = (5.25, -1.85)
BOY_E, BOY_A = 1.62, 1.6
ece = H.karakter("ece_crop_etek", mk=MK, sacDagin=0.3, sacGuc=[[0, 1.2]], konus=konus("ece_sivil"), _boy=BOY_E,
                 duygu=[[0, "korkmus"], [15.0, "uzgun"], [ss("E3") - 0.1, "supheli"], [BABAN - 0.2, "saskin"], [BABAN_O - 0.05, "sok"]],
                 gozSok=[[0, 0], [BABAN - 0.2, 0], [BABAN, 0.5], [BABAN_O - 0.05, 0.5], [BABAN_O + 0.15, 1]], agzi=[[BABAN_O + 0.2, 99]],
                 kirpmaz=[[BABAN_O, 99]], dogalAra=[[0, BABAN_O - 0.1]])
ece["yerW"] = [[0, *W_KAPI_IC, BOY_E, 0]]
t1 = H.yan_yuru(ece, C_IC, W_KAPI_IC, (3.6, -1.3), hiz=1.05)
t2 = H.yan_yuru(ece, R3(t1 + 0.55), (3.6, -1.3), W_E, hiz=1.05)
EB = [(0, (0.0, 0.0, 0))]


def bk(q, liste, t, v, hizli=False):
    a = liste[-1][1]
    if hizli:
        H.anahtar(q, "bak", t, *a); H.anahtar(q, "bak", t + 0.15, *v)
    else:
        H.don(q, t, a, v)
    liste.append((t, v))


H.anahtar(ece, "bak", 0, 0.0, 0.0, 0)
bk(ece, EB, t1 - 0.2, (-0.3, -0.12, -0.35))           # durur: önce raflara (sol)
bk(ece, EB, t1 + 0.25, (0.25, -0.1, 0.3))             # sonra arkasına, kapanan kapıya (sağ)
bk(ece, EB, t2 - 0.3, (-0.22, 0.12, -0.3))            # tezgâha: Sabri'nin hırkası, yarım çay
bk(ece, EB, 15.75, (-0.32, 0.0, -0.25))               # anneye
bk(ece, EB, BABAN_O + 1.0, (-0.24, 0.14, -0.3))       # "Baban o"dan sonra: gözü yavaşça tezgâhtaki hırkaya kayar
H.anahtar(ece, "elL", 0, *H.GEVSEK_L); H.anahtar(ece, "elR", 0, *H.GEVSEK_R)
H.jest(ece, "elR", C_IC + 0.1, H.GEVSEK_R, (45, -590), sure=0.35)               # tedirgin: tek el göğsünde (kendini korur)
H.jest(ece, "elR", 15.6, (45, -590), H.GEVSEK_R, sure=0.4)
H.jest(ece, "elL", ws("E3", 2), H.GEVSEK_L, (-140, -465), sure=0.3)            # "Sen niye...": avuç anneye
H.jest(ece, "elL", ws("E3", 8) + 0.3, (-140, -465), H.GEVSEK_L, sure=0.35)
H.anahtar(ece, "yerW", ws("E3", 6), *W_E, BOY_E, 0)                            # "şok oldun?": anneye yarım adım
H.anahtar(ece, "yerW", ws("E3", 7) + 0.1, W_E[0] - 0.14, W_E[1], BOY_E, 0)
W_E = (W_E[0] - 0.14, W_E[1])
H.jest(ece, "elR", BABAN_O + 0.25, H.GEVSEK_R, (35, -565), sure=0.5, hazirlik=0)   # "Baban o": el yavaşça göğsüne
ece["elPozL"] = [[0, "acik"], [ws("E3", 2), "avucIc"], [ws("E3", 8) + 0.4, "acik"]]
ece["elPozR"] = [[0, "acik"], [C_IC + 0.2, "sirt"], [15.8, "acik"], [BABAN_O + 0.4, "tut"]]
ece["tilt"] = [[0, 0], [ss("E3"), 4], [ss("E3") + 0.7, 0], [BABAN, -2], [BABAN_O, 0]]
ece["nefes"] = [[0, 1.4], [15.0, 1.0], [BABAN_O + 0.1, 0.1]]
H.dinle(ece, [(ss("A6"), BABAN - 0.3)], tohum=3)
H.bitir(ece)

anne = H.karakter("anne724", oje="#e8b8a0", konus=konus("anne724"), _boy=BOY_A,
                  duygu=[[0, "dusunceli"], [ss("A5") - 0.2, "dusunceli"], [ss("E3") + 2.0, "uzgun"]], dogalAra=[[0, ss("A6")], [BABAN_O + 0.5, 99]])
anne["yerW"] = [[0, *W_KAPI_IC, BOY_A, 0]]
a1 = H.yan_yuru(anne, R3(C_IC + 0.55), W_KAPI_IC, (3.0, -1.6))
a2 = H.yan_yuru(anne, a1, (3.0, -1.6), (2.0, -1.45))
a3 = H.yan_yuru(anne, a2, (2.0, -1.45), W_A)
AB = [(0, (0.0, -0.1, 0))]
H.anahtar(anne, "bak", 0, 0.0, -0.1, 0)
bk(anne, AB, ws("A5", 0), (-0.3, -0.15, -0.35))        # "Demek artık...": raflar, tavan (sahiplenerek süzer)
bk(anne, AB, ws("A5", 2), (0.0, -0.2, 0.0))
bk(anne, AB, a3 - 0.2, (0.3, 0.0, 0.25))               # Ece'ye döner
bk(anne, AB, ss("A6") + 0.1, (0.1, 0.32, 0.08))         # "Şey kızım...": yere
bk(anne, AB, BABAN, (0.3, 0.04, 0.25))                 # "Baban...": Ece'ye
bk(anne, AB, ws("A6", 4), (0.12, 0.3, 0.1))            # "sen çocukken...": yine yere
bk(anne, AB, BABAN_O - 0.25, (0.3, 0.05, 0.25))        # "Baban o": gözlerine
H.anahtar(anne, "elL", 0, *H.GEVSEK_L); H.anahtar(anne, "elR", 0, *H.GEVSEK_R)
H.jest(anne, "elL", a3 - 0.1, H.GEVSEK_L, H.BEL_L, sure=0.35)                  # "bizim": eller belde (sahip duruşu)
H.jest(anne, "elR", a3 - 0.05, H.GEVSEK_R, H.BEL_R, sure=0.35)
H.jest(anne, "elR", ws("A5", 2) - 0.2, H.GEVSEK_R, (200, -610), sure=0.3)       # "burası": raflara tek el (yürürken)
H.jest(anne, "elR", ws("A5", 3) + 0.4, (200, -610), H.GEVSEK_R, sure=0.3)
anne["dirsekDisL"] = [[0, 0], [a3, 0], [a3 + 0.3, 0.7], [ve("E3") - 0.4, 0.7], [ve("E3"), 0]]
anne["dirsekDisR"] = [[0, 0], [a3, 0], [a3 + 0.3, 0.7], [ve("E3") - 0.4, 0.7], [ve("E3"), 0]]
H.jest(anne, "elL", ve("E3") - 0.3, H.BEL_L, H.GEVSEK_L, sure=0.4)
H.jest(anne, "elR", ve("E3") - 0.25, H.BEL_R, (-20, -420), sure=0.45)           # hırkasının ön ucunu iki parmakla büker
HEM = [[R3(ve("E3") + 0.3 + 0.32 * i), -20 + (8 if i % 2 else -6), -420 + (6 if i % 2 else -4)] for i in range(int((BABAN_O - ve("E3") - 0.4) / 0.32))]
for r in HEM:
    H.anahtar(anne, "elR", *r)
H.jest(anne, "elR", BABAN_O - 0.15, (-20, -420), H.GEVSEK_R, sure=0.4)
anne["elPozR"] = [[0, "acik"], [ws("A5", 2) - 0.1, "isaret"], [ws("A5", 3) + 0.5, "acik"], [a3, "tut"], [ve("E3") - 0.1, "tutam"], [BABAN_O, "acik"]]
anne["elPozL"] = [[0, "acik"], [a3, "tut"], [ve("E3"), "acik"]]
anne["tilt"] = [[0, 0], [ss("A6"), 0], [ss("A6") + 0.5, 4], [BABAN_O - 0.3, 4], [BABAN_O, 0]]
anne["goz"] = [[0, 0], [ss("A6") + 0.9, 0], [ss("A6") + 1.0, 1], [ss("A6") + 1.15, 0]]
anne["nefes"] = [[0, 0.8], [ss("A6"), 1.6]]
H.dinle(anne, [(ss("E3") + 0.6, ve("E3"))], tohum=4)
H.bitir(anne)
for _q in (ece, anne):
    _q.pop("_boy", None)
    _q["gizle"] = [[15.0, 15.8]]          # Ece'nin gözünden çekim: ikisi de kadraj dışında

# kameralar (yanKam): hepsi güney tarafta (Ece sağda, anne solda; 180°). Giriş çekimi batıdan doğuya, kapıya bakar.
YK = []
K_GIRIS = (0.3, 1.5, -2.7, 5.2, 1.2, -1.6, 1150, 0, 960)
K_GENIS = (1.6, 1.62, -4.35, 1.5, 1.0, 0.6, 1000, 0, 960)
K_POV = (2.2, 1.5, -1.0, 0.82, 0.98, 0.25, 2150, 0, 920)                          # Ece'nin gözünden: Sabri'nin hırkası, yarım çay
c_ece_o = H.yan_cek(*W_E, BOY_E, "orta", yon=(-0.35, -1), d=2.8, yuz_x=600, yuz_y=640)
c_ece_y = H.yan_cek(*W_E, BOY_E, "yakin", yon=(-0.35, -1), d=2.6, yuz_x=600)
c_ece_cy = H.yan_cek(*W_E, BOY_E, "cok_yakin", yon=(-0.3, -1), d=2.6, yuz_x=590, yuz_y=760)
c_anne_o = H.yan_cek(*W_A, BOY_A, "orta", yon=(0.35, -1), d=2.8, yuz_x=480, yuz_y=600)
c_anne_y = H.yan_cek(*W_A, BOY_A, "yakin", yon=(0.35, -1), d=2.6, yuz_x=480)


def uz(k, df, **deg):
    k = list(k)
    k[6] = round(k[6] + df, 1)
    for i, ad in enumerate(("x", "y", "z", "hx", "hy", "hz")):
        if ad in deg:
            k[i] = round(k[i] + deg[ad], 3)
    return tuple(k)


IC_CEKIM = [(C_IC, K_GIRIS, uz(K_GIRIS, 90)),                 # kapıdan tedirgin girer, durur; anne arkasından
            (13.4, K_GENIS, uz(K_GENIS, 80)),                  # "Demek artık burası bizim": anne içeri yürür, eller belde
            (15.0, K_POV, uz(K_POV, 120)),                     # tezgâh: hırka + yarım çay (0,8 sn)
            (15.8, c_ece_o, uz(c_ece_o, 100)),                 # E3
            (19.6, c_anne_o, uz(c_anne_o, 120)),               # A6: hırkasının ucuyla oynar
            (23.3, c_ece_y, uz(c_ece_y, 90)),                  # Ece dinler
            (24.6, c_anne_y, uz(c_anne_y, 90)),                # "bizi bırakıp giden adam"
            (25.85, c_ece_y, c_ece_cy)]                        # "Baban o": Ece'ye yavaş itme
SIN = [c[0] for c in IC_CEKIM] + [SON]
for (t0, k0, k1), t1 in zip(IC_CEKIM, SIN[1:]):
    H.yan_kes(YK, t0, k0)
    H.yan_it(YK, t1 - 0.004, k1)

CAM = {
    "salon13": [[0, 560, 1120, 1.14], [2.7, 540, 1110, 1.18], [C_SALON2, 560, 1110, 1.16], [KALK, 600, 1090, 1.12], [C_DIS, 650, 1085, 1.11]],
    "imza13": [[C_IMZA, 540, 1100, 1.12], [C_SALON2, 520, 1120, 1.2]],
    "marketDis13": [[C_DIS, 520, 1140, 1.75], [_dis(10.4), 600, 1120, 1.9], [_dis(12.0), 610, 1110, 2.0], [C_IC, 620, 1080, 2.15]],
}
KURGU = [[0, "salon13"], [C_IMZA, "imza13"], [C_SALON2, "salon13"], [C_DIS, "marketDis13"], [C_IC, "yan"]]
ORTAK = {"kurgu": KURGU, "cam": CAM, "titre": {"salon13": 0.8, "imza13": 0.4, "marketDis13": 1.0},
         "kar": {"salon13": {"ece": ECE_SALON, "anne": ANNE_SALON, "berkay": BERKAY_SALON}, "marketDis13": {"ece": ECE_DIS, "anne": ANNE_DIS}},
         "salonKapi": [[0, 1]], "sandalye": [330, 760], "klasorVar": 0, "belgeMasa": 3.3, "belgeYer": [[0, 420, 1572, 3]], "fotoTers": FOTO,
         "belgeAl": -1, "kagitBit": 3.3, "kagitEl": [[0, 330, Y - 585, -4]], "imza": IMZA,
         "mkapi": [[0, 0], [_dis(11.4), 0], [_dis(11.9), 1], [C_IC, 1]], "saat": "20:47", "gren": [[0, 0.05]],
         "disFlor": [[0, 1], [9.2, 1], [9.25, 0.55], [9.32, 1], [9.4, 0.7], [9.46, 1]]}       # tabela/vitrin bir kez titrer
ORTAK_Y = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": YK, "kar": {"yan": {"ece": ece, "anne": anne}},
           "depo": [[0, 0]], "depoIcKara": [[0, 1]], "saat": [[0, "20:47"]], "flor": [[0, 1]], "sabriEsya": 1,
           "kapi": [[0, 1], [C_IC + 2.6, 1], [C_IC + 3.2, 0]]}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


# ses: ElevenLabs efektleri (otomatik kapı, kaldırım/fayans adımları, neon, kompresör); kütüphane sesleri kısa ve az
SFX = [E(0, "ortam/b7_salon_aksam", 0.12, sure=C_DIS + 0.3), E(0.85, "b8_kalem_dokun", 0.4), E(3.2, "el_kagit", 0.45), E(3.38, "b8_kalem_dus", 0.25),
       E(IMZA[0], "b8_kalem_daire_2", 0.55, sure=IMZA[1] - IMZA[0] + 0.1), E(FOTO, "b9_kibar_tik", 0.25), E(KALK + 0.05, "b12e_sandalye", 0.3),
       E(6.95, "b13_ayakkabi", 0.3),
       E(C_DIS, "ortam/sehir_gece", 0.2, sure=C_IC - C_DIS + 0.4), E(C_DIS + 0.05, "b13_kaldirim", 0.32), E(9.15, "b13_neon", 0.3, sure=1.6),
       E(_dis(11.4), "b13_otokapi", 0.35),
       E(C_IC, "ortam/b8_floresan", 0.16, sure=SON - C_IC, zarf=[[0, 1], [BABAN_O - C_IC, 1], [BABAN_O - C_IC + 1.0, 0.2], [SON - C_IC, 0.2]]),
       E(C_IC + 0.05, "b13_fayans_adim", 0.26), E(C_IC + 2.7, "b13_otokapi_kapan", 0.25), E(R3(SON - 1.0), "b13_kompresor", 0.35)]


def ins(t0, dur):
    if t0 >= C_IC - 1e-6:
        return {"type": "insert", "dur": dur, "kind": "b8_market", "text": [json.dumps({**ORTAK_Y, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}
    return {"type": "insert", "dur": dur, "kind": "b13_wc", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: r for r, v in L.items()}
    sin = H.vurus_sinirlari([(L[r], R3(ss(r) + D[r])) for r in L], [k[0] for k in KURGU], SON)
    bl = [(a, b) for a, b in zip(sin[:-1], sin[1:]) if b - a > 0.001]
    BOLUK = sfx_bol.bol(SFX, bl, K)
    beats, man = [], {}
    for j, (a, b) in enumerate(bl):
        ek = ins(a, R3(b - a))
        ek.pop("type"); ek.pop("dur")
        r = rl.get(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r], "sozBekle": True, "cumleBol": True}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Baban", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Parça 3", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; replikler " + ", ".join(f"{r} {ss(r)}-{ve(r)}" for r in sira) + f"; baban {BABAN}, baban o {BABAN_O}")
