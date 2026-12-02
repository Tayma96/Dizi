"""7/24 Bölüm 13 (dosyalar 724-14-*), Parça 3 (kullanıcı metni AYNEN: bolumler.md "Bölüm 13, Parça 3"; doğaçlama serbest; Ece'de ruj yok).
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


BAS = {"B3": 0.35, "B4": 5.15, "A5": 16.0, "E3": 18.3, "A6": 22.5}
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
C_IMZA, C_SALON2, C_DIS, C_IC = 3.5, 5.0, 8.8, 13.4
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
              "elL": [[0, -80, -470], [3.05, -80, -470], [3.3, -128, -404]], "elR": [[0, 80, -470], [3.05, 80, -470], [3.3, 128, -404]],
              "elPozL": [[0, "tut"], [3.2, "acik"]], "elPozR": [[0, "tut"], [3.2, "acik"]], "nefes": [[0, 0.2]], "kirpmaz": [[0, 4.5]]}
BERKAY_SALON = {"dogal": 1, "id": "oyuncu724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "konus": konus("oyuncu724"),
                "yer": [[0, 760, Y, 1180], [KALK, 760, Y, 1180], [KALK + 0.35, 760, 1640, 1200], [6.9, 770, 1640, 1200], [8.7, 1010, 1640, 1200]],
                "otur": [[0, KALK + 0.2]], "yuru": [[6.9, 8.7]],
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
           "yer": [[C_DIS, *disYer(-2.2, 4.3)], [10.4, *disYer(0.3, 4.3)], [12.0, *disYer(0.3, 4.3)], [13.2, *disYer(0.45, 5.0)]],
           "yuru": [[C_DIS, 10.4], [12.0, 13.2]],
           "duygu": [[0, "supheli"], [10.5, "korkmus"]],
           "bak": [[0, 0.2, 0, 0], [10.4, 0.0, -0.1, 0], [10.7, 0.0, -0.35, 0], [11.4, 0.05, 0.0, 0], [11.7, -0.2, 0.05, 0], [12.0, 0.0, 0.0, 0]],
           "elL": [[0, -118, -472], [10.6, -118, -472], [10.9, -40, -560], [12.0, -40, -560], [12.3, -132, -500]],
           "elR": [[0, 132, -500], [10.6, 132, -500], [10.9, 30, -570], [12.0, 30, -570], [12.3, 118, -472]],
           "elPozL": [[0, "tut"], [10.8, "acik"]], "elPozR": [[0, "acik"]],
           "omuzDus": [[0, 0], [10.7, -0.8], [11.6, -0.4]], "nefes": [[0, 1.0], [10.6, 2.0]], "kolSabit": False}
ANNE_DIS = {"dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0",
            "yer": [[C_DIS, *disYer(-3.0, 4.5)], [10.6, *disYer(-0.6, 4.5)], [12.6, *disYer(-0.6, 4.5)], [13.3, *disYer(-0.1, 4.7)]],
            "yuru": [[C_DIS, 10.6], [12.6, 13.3]],
            "duygu": [[0, "dusunceli"]], "bak": [[0, 0.25, 0, 0], [10.6, 0.05, -0.3, 0], [11.6, 0.25, 0.0, 0]],
            "elL": [[0, -128, -436]], "elR": [[0, 128, -436]], "elPozL": [[0, "acik"]], "elPozR": [[0, "acik"]], "nefes": [[0, 0.8]]}

# ================= MARKET İÇ (kapı açısı) =================
ECE_IC = {"dirsekDisR": [[0, 0], [15.9, 0], [16.2, 1], [ss("E3") - 0.3, 1], [ss("E3"), 0], [ss("E3") + 1.2, 0], [ss("E3") + 1.5, 1], [BABAN_O, 1], [BABAN_O + 0.2, 0]], "dogal": 1, "dogalAra": [[0, BABAN_O - 0.1]], "id": "ece_crop_etek", "mk": MK, "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "sacDagin": 0.3, "konus": konus("ece_sivil"),
          "yer": [[C_IC, 550, 1262, 640], [14.4, 520, 1540, 880], [15.0, 500, 1540, 880], [15.9, 380, 1880, 1180]],
          "yuru": [[C_IC, 14.4], [15.0, 15.9]],
          "duygu": [[0, "korkmus"], [15.9, "supheli"], [ss("E3") - 0.1, "supheli"], [BABAN - 0.2, "saskin"], [BABAN_O - 0.05, "sok"]],
          "bak": [[0, 0.0, 0.0, 0], [14.4, -0.3, -0.1, 0], [14.7, 0.3, -0.12, 0], [15.0, 0.0, 0.0, 0], [16.0, -0.2, -0.15, 0], [17.0, 0.15, -0.1, 0],
                  [ss("E3") - 0.2, 0.32, 0.0, 0], [BABAN, 0.3, 0.02, 0], [BABAN_O, 0.28, 0.0, 0]],
          "gozSok": [[0, 0], [BABAN - 0.2, 0], [BABAN, 0.5], [BABAN_O - 0.05, 0.5], [BABAN_O + 0.15, 1]],
          "agzi": [[BABAN_O + 0.2, SON]],
          "tilt": [[0, 0], [ss("E3"), 4], [ss("E3") + 0.7, 0], [BABAN, -2], [BABAN_O, 0]],
          "elL": [[0, -118, -472], [15.9, -132, -500], [ss("E3") - 0.2, -118, -472], [ss("E3") + 0.65, -160, -560], [ss("E3") + 1.1, -118, -472], [BABAN_O + 0.3, -118, -472], [BABAN_O + 0.9, -30, -600]],
          "elR": [[0, 118, -472], [ss("E3") - 0.2, 118, -472], [ss("E3") + 0.65, 160, -560], [ss("E3") + 1.1, 118, -472]],
          "elPozL": [[0, "tut"], [ss("E3") + 0.4, "acik"], [ss("E3") + 1.1, "tut"], [BABAN_O + 0.4, "acik"]],
          "elPozR": [[0, "tut"], [ss("E3") + 0.4, "acik"], [ss("E3") + 1.1, "tut"]],
          "omuzDus": [[0, 0], [ss("E3") + 0.6, -0.8], [ss("E3") + 1.1, 0], [BABAN_O, 0], [BABAN_O + 0.15, -1.0]],
          "bacakRot": [[0, 0, 0], [15.9, -2.5, 3.5], [BABAN_O, -2.5, 3.5], [BABAN_O + 0.2, 0, 0]],
          "nefes": [[0, 1.4], [16.0, 1.0], [BABAN_O + 0.1, 0.1]], "kirpmaz": [[BABAN_O, 99]]}
ANNE_IC = {"dirsekDisL": [[0, 0], [15.8, 0], [16.1, 1], [ve("E3"), 1], [ve("E3") + 0.15, 0]], "dirsekDisR": [[0, 0], [15.8, 0], [16.1, 1], [ss("A6") + 2.1, 1], [ss("A6") + 2.3, 0], [ss("A6") + 5.0, 0], [ss("A6") + 5.2, 1]], "dogal": 1, "id": "anne724", "yay": 1, "dogalKol": True, "onKol": True, "elGoreli": True, "oje": "#e8b8a0", "konus": konus("anne724"),
           "yer": [[0, 550, 1262, 640], [14.0, 550, 1262, 640], [15.8, 790, 1860, 1160]], "yuru": [[14.0, 15.8]],
           "duygu": [[0, "dusunceli"], [ss("A5") - 0.2, "dusunceli"], [ss("E3") + 2.6, "uzgun"]],
           "bak": [[0, 0.0, 0.0, 0], [15.8, -0.25, -0.2, 0], [16.6, 0.25, -0.22, 0], [17.4, -0.05, -0.05, 0], [ss("E3") + 0.5, -0.28, 0.02, 0],
                   [ss("A6"), -0.1, 0.3, 0], [BABAN, -0.26, 0.05, 0], [ss("A6") + 3.2, -0.15, 0.28, 0], [BABAN_O - 0.2, -0.28, 0.06, 0]],
           "elL": [[0, -118, -472], [ve("E3"), -118, -472], [ve("E3") + 0.35, -88, -728], [ve("E3") + 0.75, -96, -716], [ss("A6") + 0.6, -125, -480], [BABAN_O - 0.3, -125, -480], [BABAN_O + 0.1, -40, -600]],
           "elR": [[0, 118, -472], [ss("A6") + 2.2, 118, -472], [ss("A6") + 2.6, 150, -520], [ss("A6") + 4.6, 150, -520], [ss("A6") + 5.0, 118, -472]],
           "elPozL": [[0, "tut"], [ve("E3") + 0.2, "acik"], [ss("A6") + 0.5, "tut"], [BABAN_O - 0.1, "acik"]], "elPozR": [[0, "tut"], [ss("A6") + 2.4, "acik"], [ss("A6") + 5.0, "tut"]],
           "goz": [[0, 0], [ss("A6") + 0.9, 0], [ss("A6") + 1.0, 1], [ss("A6") + 1.15, 0]],
           "nefes": [[0, 0.8], [ss("A6"), 1.6]]}

CAM = {
    "salon13": [[0, 560, 1120, 1.14], [2.7, 540, 1110, 1.18], [C_SALON2, 560, 1110, 1.16], [KALK, 600, 1090, 1.12], [8.7, 680, 1080, 1.1]],
    "imza13": [[C_IMZA, 540, 1100, 1.12], [C_SALON2, 520, 1120, 1.2]],
    "marketDis13": [[C_DIS, 520, 1140, 1.75], [10.4, 600, 1120, 1.9], [12.0, 610, 1110, 2.0], [C_IC, 620, 1080, 2.15]],
    "marketIc13": [[C_IC, 560, 1260, 1.3], [15.9, 560, 1300, 1.12], [ss("E3"), 570, 1280, 1.15], [BABAN, 520, 1200, 1.3], [BABAN_O, 460, 1080, 1.62], [SON, 452, 1060, 1.72]],
}
KURGU = [[0, "salon13"], [C_IMZA, "imza13"], [C_SALON2, "salon13"], [C_DIS, "marketDis13"], [C_IC, "marketIc13"]]
ORTAK = {"kurgu": KURGU, "cam": CAM, "titre": {"salon13": 0.8, "imza13": 0.4, "marketDis13": 1.0, "marketIc13": 0.8},
         "kar": {"salon13": {"ece": ECE_SALON, "anne": ANNE_SALON, "berkay": BERKAY_SALON}, "marketDis13": {"ece": ECE_DIS, "anne": ANNE_DIS},
                 "marketIc13": {"ece": ECE_IC, "anne": ANNE_IC}},
         "salonKapi": [[0, 1]], "sandalye": [330, 760], "klasorVar": 0, "belgeMasa": 3.3, "belgeYer": [[0, 420, 1572, 3]],
         "belgeAl": -1, "kagitBit": 3.3, "kagitEl": [[0, 330, Y - 585, -4]], "imza": IMZA,
         "mkapi": [[0, 0], [11.4, 0], [11.9, 1], [13.6, 1], [14.6, 0.0]], "saat": "20:47", "gren": [[0, 0.05]]}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/b7_salon_aksam", 0.12, sure=C_DIS), E(0.85, "b8_kalem_dokun", 0.4), E(3.2, "el_kagit", 0.45), E(3.38, "b8_kalem_dus", 0.25),
       E(IMZA[0], "b8_kalem_daire_2", 0.55, sure=IMZA[1] - IMZA[0] + 0.1), E(KALK + 0.05, "b12e_sandalye", 0.3), E(6.9, "ayak_sesleri", 0.25, sure=1.8),
       E(C_DIS, "ortam/sehir_gece", 0.22, sure=C_IC - C_DIS + 0.4), E(C_DIS, "ayak_sesleri", 0.3, sure=1.6), E(11.4, "asansor_kapi", 0.35),
       E(12.0, "ayak_sesleri", 0.22, sure=1.2),
       E(C_IC, "ortam/b8_floresan", 0.18, sure=SON - C_IC, zarf=[[0, 1], [BABAN_O - C_IC, 1], [BABAN_O - C_IC + 1.0, 0.25], [SON - C_IC, 0.25]]),
       E(C_IC, "ayak_sesleri", 0.25, sure=2.5), E(BABAN_O + 0.12, "korku_vurus", 0.25)]


def ins(t0, dur):
    return {"type": "insert", "dur": dur, "kind": "b13_wc", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: r for r, v in L.items()}
    sin = sorted(set([0.0, SON] + list(L.values()) + [k[0] for k in KURGU]))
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
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Baban", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Parça 3", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; replikler " + ", ".join(f"{r} {ss(r)}-{ve(r)}" for r in sira) + f"; baban {BABAN}, baban o {BABAN_O}")
