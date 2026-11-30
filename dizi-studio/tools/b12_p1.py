"""7/24 Bölüm 11 (yeni; dosyalar 724-12-*), Parça 1 (kullanıcının metni AYNEN: bolumler.md "Bölüm 11, Parça 1"; doğaçlama serbest).
Kanca: annenin çay keyfi + Ece'nin çığlığı -> bardağı çarpar, fırlar, "Eceee!" -> oda: Ece yerde baygın -> başını dizine alır,
"Ece kızım! Eceee! Ne oldu?!" -> 112 (ekran yakın) "Alo, 112! Kızım bayıldı... Yardım edin!" -> ambulans dış (çakar, siren) -> ambulans içi
(oksijen maskesi, monitör, serum; sağlıkçı "Nabız var, oksijen veriyorum.").
Doğaçlamalar (bildirilir): devrilen bardak + yayılan çay, geri kayan sandalye, duvara çarpan kapı, eşikte donma, cansız düşen el,
"Kızım bayıldı...", buğulanan maske, sallanan serum, camdan akan sokak ışıkları, annenin ambulansta el tutması, sağlıkçının repliği.
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
EP = "724-12-p1"
VD = f"{K}/public/voice/{EP}"
MS = json.load(open(f"{K}/public/voice/724-12-p1-ses/manifest.json"))
SEC = {"A1": "A_02", "A2": "A_03", "A3": "A_06", "P1": "A_07"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {"A1": "anne724", "A2": "anne724", "A3": "anne724", "P1": "saglikci112"}
LABEL = {"A1": "ANNE", "A2": "ANNE", "A3": "ANNE", "P1": "SAĞLIKÇI"}
VF = 2 / 30


def R3(x):
    return round(x, 3)


def fr(t):
    return round(round(t * 30) / 30, 4)


BAS = {"A1": 2.4, "A2": 7.4, "A3": 14.2, "P1": 23.6}
L = {r: fr(v - VF) for r, v in BAS.items()}
SON = 30.0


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


KUR = [[0, "salon"], [4.2, "oda"], [11.8, "telefon"], [14.7, "oda"], [19.6, "ambDis"], [22.4, "ambIc"]]
SAL = []
kesme(SAL, 0, (730, 1150, 1.9), (730, 1140, 1.95), 0.45)        # kanca: annenin çay keyfi (yakın)
kesme(SAL, 0.45, (720, 1130, 2.05), (640, 1120, 1.5), 1.6)       # çığlık: irkilir, bardağı çarpar, fırlar
kesme(SAL, 1.6, (560, 1100, 1.1), (460, 1080, 1.15), 4.2)        # koşar (kamera onunla sola döner), kapı
ODA = []
kesme(ODA, 4.2, (900, 1150, 1.15), (880, 1160, 1.12), 5.1)       # kapı patlar, anne eşikte donar
kesme(ODA, 5.1, (760, 1300, 1.0), (700, 1360, 1.05), 6.4)        # görüş: Ece yerde (aynalı masanın önü)
kesme(ODA, 6.4, (660, 1520, 1.45), (660, 1540, 1.65), 11.8)        # diz çöker, başını dizine alır, "Ece kızım!"
kesme(ODA, 14.7, (640, 1480, 1.6), (640, 1500, 1.75), 19.6)      # telefonla: "Alo, 112!"
CAM = {"salon": SAL, "oda": ODA, "telefon": [[11.8, 540, 980, 1.0], [14.7, 540, 960, 1.06]],
       "ambDis": [[19.6, 540, 1180, 1.0], [22.4, 560, 1170, 1.06]], "ambIc": [[22.4, 600, 1200, 1.0], [23.3, 560, 1240, 1.12], [26.2, 470, 1300, 1.45], [SON, 315, 1390, 2.4]]}

# ---------------- SALON: anne
ANNE_S = {"id": "anne724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True,
          "yer": [[0, 730, 2100, 1250], [1.15, 730, 2100, 1250], [1.5, 720, 1980, 1250], [3.6, 170, 1610, 1050]],
          "otur": [[0, 1.2]], "yuru": [[1.55, 3.6]], "gizle": [[3.75, 99]],
          "tutR": [[0, "cay"], [0.88, None]], "elPozR": [[0, "tut"], [0.9, "acik"]],
          "elR": [[0, 70, -575], [0.4, 70, -575], [0.55, 90, -520], [0.85, 100, -478], [1.1, 110, -480], [1.5, 150, -420]],
          "elL": [[0, -110, -482], [1.1, -110, -482], [1.5, -150, -420]], "elLara": [[0, 1.55]], "elRara": [[0, 1.55]],
          "goz": [[0, 0.7], [0.4, 0.7], [0.45, 0]], "duygu": [[0, "mutlu"], [0.45, "dehset"]],
          "gozSok": [[0, 0], [0.44, 0], [0.5, 1.0], [1.4, 0.8]], "bak": [[0, 0.0, 0.2, 0.0], [0.45, -0.6, -0.1, -0.55], [1.6, -0.7, 0.0, -0.6]],
          "konus": konus(["A1"]), "tilt": [[0, 4], [0.45, -6], [1.2, 0]]}

# ---------------- ODA: anne girer, donar, koşar, diz çöker; Ece yerde (yatırılmış)
ECE_O = {"id": "ece_badi_guzel", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]],
         "yer": [[0, 1500, 1790, 1050], [6.7, 1500, 1790, 1050], [7.3, 1400, 1760, 1050]], "yat": [[0, -90], [6.9, -90], [7.5, -78]],
         "goz": [[0, 1]], "solgun": [[0, 0.6]], "sacDalga": [[0, 0.15]], "duygu": [[0, "notr"]],
         "elR": [[0, 150, -430]],
         "elL": [[0, -150, -430]], "elPozR": [[0, "acik"]], "elPozL": [[0, "acik"]], "tilt": [[0, 8], [7.5, -6]]}
ANNE_O = {"id": "anne724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True,
          "yer": [[0, 1180, 1690, 1120], [4.35, 1180, 1690, 1120], [4.9, 980, 1740, 1170], [5.6, 980, 1740, 1170], [6.3, 650, 1700, 1150]],
          "yuru": [[4.35, 4.9], [5.6, 6.3]], "diz": [[0, 0], [6.3, 0], [6.75, 2]],
          "duygu": [[0, "korkmus"], [4.9, "dehset"], [6.3, "agliyor"]], "gozSok": [[0, 0.6], [4.9, 1.0], [6.3, 0.3]],
          "bak": [[0, -0.4, 0.2, -0.3], [4.9, -0.5, 0.5, -0.4], [6.7, 0.2, 0.6, 0.15], [14.7, -0.2, 0.3, -0.15]],
          "elL": [[0, -150, -430], [6.6, -150, -430], [7.1, -60, -40], [SON, -60, -40]],
          "elR": [[0, 150, -430], [6.6, 150, -430], [7.2, 60, -90], [7.6, 30, -70], [8.0, 60, -90], [8.4, 30, -70], [8.8, 60, -90],
                  [10.5, 60, -90], [10.9, 200, -300], [11.5, 120, -420], [14.7, 90, -470], [SON, 90, -470]],
          "tutR": [[0, None], [10.9, "telefon"]], "elPozR": [[0, "acik"], [6.6, "tut"], [10.9, "tut"]], "elPozL": [[0, "acik"], [6.6, "tut"]],
          "konus": konus(["A2", "A3"]), "tilt": [[0, 0], [4.9, -4], [6.7, 6], [14.7, -8]],
          "nefes": [[0, 3.0]]}

# ---------------- AMBULANS İÇİ
ECE_A = {"id": "ece_badi_guzel", "yay": 1, "mk": [[0, 1, 0, 0, 0, 0, 0, 0, 1, 1]], "yer": [[0, 1160, 1390, 1000]], "yat": [[0, -90]],
         "goz": [[0, 1]], "solgun": [[0, 0.55]], "oksijen": [[0, 0], [25.0, 0], [25.05, 1]], "duygu": [[0, "notr"]], "nefes": [[0, 1.6]], "tilt": [[0, 6]]}
# sağlıkçı: Ece'nin başucunda; boyun nabzı (iki parmak) -> "Nabız var" -> maskeyi takar -> monitöre bakar
SAG = {"id": "saglikci112", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True,
       "yer": [[0, 290, 1700, 1150], [26.3, 290, 1700, 1150], [27.4, -160, 1690, 1150]], "yuru": [[26.3, 27.4]],
       "elL": [[0, -150, -430], [22.9, -150, -430], [23.4, 95, -345], [24.4, 95, -345], [24.8, -150, -430]],
       "elR": [[0, 150, -430], [24.3, 150, -430], [24.7, 140, -380], [25.0, 70, -345], [25.6, 70, -345], [26.1, 150, -430]],
       "elPozL": [[0, "acik"], [22.9, "isaret"], [24.5, "acik"]], "elPozR": [[0, "acik"], [24.3, "tut"], [25.7, "acik"]],
       "bak": [[0, 0.3, 0.6, 0.2], [23.0, 0.2, 0.9, 0.1], [26.4, -0.5, -0.2, -0.4]], "duygu": [[0, "kararli"]],
       "konus": konus(["P1"])}
# anne: önde (kameraya yakın) yan sırada oturur, Ece'nin elini tutar, ağlar
ANNE_A = {"id": "anne724", "yay": 1, "elGoreli": True, "dogalKol": True, "onKol": True, "yer": [[0, 1000, 2540, 1300]], "otur": [[0, 99]],
          "elL": [[0, -170, -780], [24.0, -170, -780], [24.4, -160, -765], [24.8, -170, -780], [25.2, -160, -765], [25.6, -170, -780]],
          "elR": [[0, 40, -620], [26.6, 40, -620], [27.0, -10, -700], [27.8, -10, -700], [28.2, 40, -620]],
          "elPozL": [[0, "tut"]], "elPozR": [[0, "acik"]],
          "duygu": [[0, "agliyor"]], "bak": [[0, -0.7, 0.4, -0.6]], "tilt": [[0, -8]], "nefes": [[0, 2.2]]}

ORTAK = {"kurgu": KUR, "cam": CAM, "titre": {"salon": 1.5, "oda": 2, "telefon": 0, "ambDis": 2, "ambIc": 2.5},
         "roll": {"ambIc": [[22.4, -1.2], [24.0, 1.0], [25.6, -1.4], [27.2, 1.1], [SON, -0.8]]},
         "sars": [[0, 0], [0.44, 0], [0.48, 0.25], [0.7, 0], [4.22, 0.3], [4.45, 0]],
         "cayDevir": 0.88, "anneSandalye": [[0, 0], [1.1, 0], [1.4, 70]], "salonKapi": [[0, 0], [3.0, 0], [3.3, 1]],
         "odaKapi": [[0, 0.12], [4.2, 0.12], [4.32, 1.0]], "yorganAc": [[0, 1]], "golge": [[0, 0, 0]], "soguk": [[0, 0.8]],
         "tuslar": [12.3, 12.75, 13.2, 13.75],
         "ambX": [[19.6, -500], [20.4, 540]],
         "karart": [[0, 0], [SON - 0.4, 0], [SON, 1]],
         "kar": {"salon": {"anne": ANNE_S}, "oda": {"ece": ECE_O, "anne": ANNE_O}, "ambIc": {"ece": ECE_A, "sag": SAG, "anne": ANNE_A, "eceEl": [800, 1590, 80, 54]}}}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/b7_salon_aksam", 0.16, sure=4.2, zarf=[[0, 1], [4.2, 1]]),
       E(0.05, "el_catal_tik", 0.25), E(0.4, "b11_ciglik", 0.75), E(0.86, "b12e_bardak", 0.75), E(1.1, "b12e_sandalye", 0.6),
       E(1.6, "adim_kosu_1", 0.5), E(2.6, "adim_kosu_2", 0.45), E(4.22, "b12e_kapi", 0.8),
       E(4.2, "muzik/b10p2_drone_alt", 0.3, sure=15.4, zarf=[[0, 0], [0.6, 1], [15.4, 0.6]]),
       E(5.6, "adim_kosu_3", 0.4), E(6.45, "b12e_diz", 0.6),
       E(12.3, "b12_tus", 0.6), E(13.75, "b8y_saat_bip", 0.35),
       E(18.6, "b12e_siren", 0.75), E(23.4, "b12e_siren", 0.22),
       E(22.4, "b12_ekg", 0.35, sure=R3(SON - 22.4)), E(22.4, "b12e_oksijen", 0.45), E(26.4, "b12e_oksijen", 0.45),
       E(19.6, "muzik/dram_huzun", 0.16, sure=R3(SON - 19.6), zarf=[[0, 0], [1.5, 1], [R3(SON - 20.2), 1], [R3(SON - 19.6), 0]])]


def bolumler():
    sin = sorted(set([0.0, SON] + list(L.values()) + [R3(ve(r) + 0.35) for r in L if all(R3(ve(r) + 0.35) < L[q] - 0.05 for q in L if L[q] > L[r])]))
    rl = {v: r for r, v in L.items()}
    return [(a, b, rl.get(a)) for a, b in zip(sin[:-1], sin[1:])]


def ins(t0):
    return {"kind": "b12_acil", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    os.makedirs(VD, exist_ok=True)
    ar = [(a, b) for a, b, _r in bolumler()]
    BOLUK = sfx_bol.bol(SFX, ar, K)
    beats, man = [], {}
    for j, (a, b, r) in enumerate(bolumler()):
        ek = ins(a)
        if r:
            bb = {"type": "line", "who": WHO[r], "text": TAKE[r]["text"], "emotion": "notr", "gapAfter": round((b - a) - D[r], 4), "ekle": ek, "label": LABEL[r]}
            man[f"i_{j + 1:02d}"] = TAKE[r]
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Ece'nin evi · ambulans", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 11, "title": "Bölüm 11 · Parça 1", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; vuruş {len(beats)}")
