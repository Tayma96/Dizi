"""7/24 Bölüm 16 PARÇA 2 "Cin Bakkal" (dosyalar 724-17-p2) — bölüm üreteci. Görüntü yönetmeni, 8 Aralık 2026.
Motor: src/studio/engine/sahne2d.tsx ("sahne2d": 2D dünya izdüşümü; setler sets/dis80.tsx + sets/bakkal80.tsx; 2D rig karakterler
Karakter3D ile aynı kamerada; cüce ordusu engine/cuce2d.tsx). 3D/WebGL YOK.
Senaryo: docs/diziler/724/b16-p2-senaryo.md (aynen; kullanıcı kararları: "Hığaaannneeööğğ", kum, son C + Almanca çağrı).
Sesler: public/voice/724-17-p2-ses (ses yönetmeni; süreler buradan), efektler public/ses/b16p2 (ses notu seviyeleri).
Dünya (metre): dış: cephe z −5, kaldırım z −5..−2.15 (h 0.15); iç: X + = içeri bakan kameranın SOLU, tezgâh X 1.0..2.65 Z 2.0..2.6,
buzdolabı X 0.05..0.95 Z 3.5, depo kapısı X −1.6..−0.7 (Z 4.2), depo koridoru X −2.1..−0.2 Z 4.2..9.4.
180°: Sabri SOLDA (tezgâh), Ece SAĞDA (buzdolabı tarafı); kameralar hep ön/doğu yarıda.
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

EP = "724-17-p2"
R3 = H.R3
A = H.anahtar
VF = 0.06
MAN = json.load(open(f"{K}/public/voice/724-17-p2-ses/manifest.json"))
DUR = {k: v["duration"] for k, v in MAN.items()}
W = {k: {w["w"]: (w["start"], w["end"]) for w in v["words"]} for k, v in MAN.items()}
kam = H.kam3
cer = H.cer3

# ---------------------------------------------------------------- ZAMAN ZİNCİRİ (tek zaman: r = T)
Z = {}
Z["CAR"] = 0.25            # Anadol ön planı siler
Z["TAB"] = 2.45            # tabela insert'i
Z["DUR"] = 3.55            # Ece durur (kadraj dışı, tabela insert'i sürerken)
Z["S1_01"] = 4.05
Z["S1_02"] = R3(Z["S1_01"] + DUR["S1_01"] + 0.35)
Z["KAPI"] = R3(Z["S1_02"] + DUR["S1_02"] + 0.15)    # omuz üstü: kapıya adım + itme
Z["IC"] = R3(Z["KAPI"] + 1.05)                      # hareket üstünde kesme: içerisi
Z["DON"] = R3(Z["IC"] + 2.2)                        # Sabri döner
Z["POV"] = R3(Z["DON"] + 0.15)
Z["S2_01"] = R3(Z["DON"] + 0.75)
Z["EYO"] = R3(Z["S2_01"] + 1.45)                    # Ece yakın-orta (replik sürerken)
Z["YAS"] = R3(Z["S2_01"] + DUR["S2_01"] - 0.2)      # tezgâha yürür, dirseğiyle yaslanır
Z["S2_02"] = R3(Z["YAS"] + 1.15)
Z["TAKIL"] = R3(Z["S2_02"] + DUR["S2_02"] + 0.15)   # karşı çekim: "Sabri abi" lafına yarım saniyelik bakış
Z["S2_03"] = R3(Z["TAKIL"] + 0.55)
Z["S2_04"] = R3(Z["S2_03"] + DUR["S2_03"] + 0.2)
Z["S2_05"] = R3(Z["S2_04"] + DUR["S2_04"] + 0.08)
Z["S2_06"] = R3(Z["S2_05"] + DUR["S2_05"] + 0.2)
Z["YASLI"] = R3(Z["S2_06"] + W["S2_06"]["benim"][0] + 0.05)   # yaşlı yansıma (4 kare)
Z["DONAR"] = R3(Z["S2_06"] + DUR["S2_06"] + 0.1)              # gülümseme donar
Z["S2_07"] = R3(Z["DONAR"] + 0.45)                            # öğürme
Z["S2_08"] = R3(Z["S2_07"] + DUR["S2_07"] + 0.1)
Z["BUZ"] = R3(Z["S2_08"] + DUR["S2_08"] + 0.25 + DUR["S2_09"] + 0.15)   # Sabri'nin "başşımla"sı bitince yürür                              # buzdolabına yürür
Z["S2_09"] = R3(Z["S2_08"] + DUR["S2_08"] + 0.1)            # hemen, hevesle
Z["FAZLA"] = R3(Z["S2_09"] + 1.37)   # ikinci "başşımla"
Z["S2_10"] = R3(Z["BUZ"] + 1.95)
Z["AC"] = R3(Z["S2_10"] - 0.25)                               # kapağı açar (içeriden çekim)
Z["SISE"] = R3(Z["S2_10"] + DUR["S2_10"] + 0.1)               # şişe insert'i
Z["AMP"] = R3(Z["SISE"] + 2.9)                                # ampul titrer, gözler yukarı
Z["KAR"] = R3(Z["AMP"] + 1.0)                                 # karanlık dizisi
SON_KAR = [(0.0, 0.5), (1.15, 0.6), (2.35, 0.55), (3.45, 0.75)]   # (karanlığın başı, süresi) KAR'a göre
Z["S3_01"] = R3(Z["KAR"] + 3.45 + 0.75 + 0.05)                # son yanış: baş yüzünün dibinde
Z["S3_02"] = R3(Z["S3_01"] + DUR["S3_01"] + 0.1)
Z["NORMAL"] = R3(Z["S3_02"] + DUR["S3_02"] + 0.2)             # ışık sabit; Sabri tezgâhta, şişe onun elinde
Z["ECEORTA"] = R3(Z["NORMAL"] + 3.0)
Z["TAK"] = R3(Z["ECEORTA"] + 1.3)                             # depodan takırtı
Z["PAT"] = R3(Z["TAK"] + 2.3)                                 # kapı çarpar
Z["DEPO"] = R3(Z["PAT"] + 3.6)                                # kapı gıcırtıyla yavaş açılır                               # depo içi: ışık sütunu, cüceler
Z["GOLGE"] = R3(Z["DEPO"] + 3.1)                              # dev gölge
Z["LIDER"] = R3(Z["GOLGE"] + 2.3)                             # alçak açı: minicik lider
Z["BEKLE"] = R3(Z["LIDER"] + 3.0)                             # bitmeyen yürüyüş
Z["ESIK"] = R3(Z["BEKLE"] + 2.6)                              # lider eşikte durur
Z["S4_01"] = R3(Z["ESIK"] + 0.35)
Z["TABANCA"] = R3(Z["S4_01"] + DUR["S4_01"] + 0.15)
Z["BAM"] = R3(Z["TABANCA"] + 1.35)
Z["KUM"] = R3(Z["BAM"] + 1.0)
Z["DUS"] = R3(Z["KUM"] + 2.7)
Z["S4_02"] = R3(Z["DUS"] + 1.35)
Z["ANAHTAR"] = R3(Z["S4_02"] + DUR["S4_02"] + 0.1)
Z["S4_03"] = R3(Z["ANAHTAR"] + 1.9)
Z["DONUS"] = R3(Z["S4_03"] + W["S4_03"]["Komm!"][0] + 0.25)   # "Komm!": döner, yürür
Z["SONECE"] = R3(Z["S4_03"] + DUR["S4_03"] + 0.05)
SON = R3(Z["SONECE"] + 3.0)

LINES = ["S1_01", "S1_02", "S2_01", "S2_02", "S2_03", "S2_04", "S2_05", "S2_06", "S2_07", "S2_08", "S2_09", "S2_10", "S3_01", "S3_02", "S4_01", "S4_02", "S4_03"]
WHO = {"S1_01": "E", "S1_02": "E", "S2_01": "E", "S2_02": "E", "S2_03": "S", "S2_04": "E", "S2_05": "E", "S2_06": "S", "S2_07": "E", "S2_08": "E",
       "S2_09": "S", "S2_10": "E", "S3_01": "E", "S3_02": "S", "S4_01": "S", "S4_02": "E", "S4_03": "L"}


def K2(t, *v):
    return [R3(t), *v]


KURGU, PLAN = [], {}


def plan(ad, t, **kw):
    KURGU.append([R3(t), ad])
    kw.setdefault("set", "bakkal80")
    if kw["set"] == "bakkal80": kw.setdefault("vinyet", 0.62)   # tek ampul: köşeler karanlık
    PLAN[ad] = kw


# ---------------------------------------------------------------- YERLER
# dış (dis80): kaldırım yüksekliği 0,15
ED0, ED1 = (-3.1, -4.05), (0.0, -3.85)      # yürüyüş: soldan sağa (Ece'nin gövdesi +x'e)
EKD = (0.42, -4.45)                             # kapının önü
# iç
EI0 = (-0.75, 0.15)                             # eşik
EI1 = (0.2, 1.25)                               # içeri iki adım
EYS = (0.92, 1.66)                              # tezgâha dirsekli yaslanma
SB0 = (1.85, 3.5)                               # Sabri rafın önünde (sırtı dönük)
SB1 = (1.6, 3.05)                               # Sabri tezgâhın arkası
EBZ = (0.5, 2.88)                               # buzdolabının önü
ETZ = (0.72, 2.5)                               # tezgâhın batı ucu (şişe)
EDP = (0.25, 2.35)                              # son: depoya bir adım
YON_E_S = H.govde_yon(EYS, SB1)
YON_S_E = H.govde_yon(SB1, EYS)


# ================================================================ ECE (dış)
ed = H.karakter("ece_crop_etek", mk=H.MK_ECE, islak=[[0, 0.35]], lookEk={"gozAltiYok": True, "allikK": 0.6, "temizGovde": True})
EDW = [[0, *ED0]]
A(ed, "govdeYon", 0, -90)
t_var = R3(0.0 + math.hypot(ED1[0] - ED0[0], ED1[1] - ED0[1]) / 0.78)
EDW += [[t_var, *ED1]]
ed["yuru"] = [[0.0, t_var]]
A(ed, "duygu", 0, "yorgun")
# avuçtaki kumu pantolona siler (sağ el kalçaya iki sürtme)
H.jest(ed, "elR", 1.0, H.GEVSEK_R, [150, -420], sure=0.2)
for i, dt in enumerate((0.0, 0.25, 0.5)):
    A(ed, "elR", 1.35 + dt, 150, -440); A(ed, "elR", 1.47 + dt, 145, -395)
A(ed, "elR", 2.2, *H.GEVSEK_R)
A(ed, "elPozR", 1.0, "acik"); A(ed, "elPozR", 2.2, "rahat")
A(ed, "bak", 0, 0, 0.1, 0); A(ed, "bak", 1.2, 0.0, 0.35, 0.0); A(ed, "bak", 1.9, 0.0, 0.05, 0.0)
# durur, tabelaya bakar (yukarı-sola); "cin mi bakkal?" başı yana eğik
A(ed, "govdeYon", t_var - 0.3, -90); A(ed, "govdeYon", t_var + 0.35, -40)
H.don(ed, t_var - 0.2, (0, 0.05, 0), (-0.25, -0.55, -0.12))
A(ed, "duygu", Z["S1_01"] - 0.3, "saskin"); A(ed, "duygu", Z["S1_01"] + 0.9, "supheli")
A(ed, "tilt", Z["S1_01"] - 0.2, 0); A(ed, "tilt", Z["S1_01"] + 0.3, -9); A(ed, "tilt", Z["S1_02"] - 0.2, -6)
A(ed, "goz", Z["S1_01"] + 1.4, 0); A(ed, "goz", Z["S1_01"] + 1.45, 1); A(ed, "goz", Z["S1_01"] + 1.55, 0)
# "Eeh be abi şaşırtmadın": burnundan nefes, omuzlar düşer, gözleri göğe devirir (göz önce sonra baş)
A(ed, "omuzDus", Z["S1_02"], 0); A(ed, "omuzDus", Z["S1_02"] + 0.5, 0.8); A(ed, "omuzDus", Z["S1_02"] + 1.4, 0)
A(ed, "duygu", Z["S1_02"], "alayci"); A(ed, "duygu", Z["S1_02"] + 2.3, "yorgun")
H.don(ed, Z["S1_02"] + 0.5, (-0.25, -0.55, -0.12), (0.05, -0.85, -0.05), sure=0.35)
A(ed, "bak", Z["S1_02"] + 1.6, 0.05, -0.85, -0.05); A(ed, "bak", Z["S1_02"] + 2.2, 0.1, 0.1, 0.05)
A(ed, "tilt", Z["S1_02"] + 0.6, 4); A(ed, "tilt", Z["S1_02"] + 2.0, 0)
# kapıya iki adım (gövde kapıya döner), sağ el kapıyı iter
A(ed, "govdeYon", Z["KAPI"] - 0.1, -40); A(ed, "govdeYon", Z["KAPI"] + 0.3, 0)
EDW += [[R3(Z["KAPI"]), *ED1], [R3(Z["KAPI"] + 0.85), *EKD]]
ed["yuru"].append([R3(Z["KAPI"]), R3(Z["KAPI"] + 0.85)])
H.jest(ed, "elR", Z["KAPI"] + 0.55, H.GEVSEK_R, [140, -640], sure=0.25)
A(ed, "elPozR", Z["KAPI"] + 0.55, "acik")
ed["konus"] = [{"t": R3(Z["S1_01"]), "cues": MAN["S1_01"]["mouth"]}, {"t": R3(Z["S1_02"]), "cues": MAN["S1_02"]["mouth"]}]
H.bitir(ed)

# ================================================================ ECE (iç)
e = H.karakter("ece_crop_etek", mk=H.MK_ECE, islak=[[0, 0.3]], lookEk={"gozAltiYok": True, "allikK": 0.6, "temizGovde": True})
EW = [[0, *EI0], [Z["IC"], *EI0]]
A(e, "govdeYon", 0, 180)
t1 = R3(Z["IC"] + 0.1 + math.hypot(EI1[0] - EI0[0], EI1[1] - EI0[1]) / 0.6)
EW += [[R3(Z["IC"] + 0.1), *EI0], [t1, *EI1]]
e["yuru"] = [[R3(Z["IC"] + 0.1), t1]]
A(e, "duygu", 0, "yorgun"); A(e, "duygu", Z["DON"] + 0.4, "saskin"); A(e, "duygu", Z["S2_01"], "mutlu"); A(e, "duygu", Z["S2_01"] + 1.2, "utangac")
A(e, "bak", 0, 0, 0.05, 0); A(e, "bak", Z["IC"] + 0.8, -0.2, 0.0, -0.1); A(e, "bak", Z["IC"] + 1.6, 0.25, 0.0, 0.12)
# süzme: gözler yukarıdan aşağı (POV'un karşılığı)
A(e, "bak", Z["S2_01"] + 1.5, 0.2, -0.25, 0.1); A(e, "bak", Z["S2_01"] + 2.3, 0.2, 0.45, 0.05); A(e, "bak", Z["S2_01"] + 2.9, 0.2, -0.05, 0.1)
A(e, "tilt", Z["S2_01"] + 1.6, 0); A(e, "tilt", Z["S2_01"] + 2.0, -5)
# tezgâha yaslanır (sağ dirsek tezgâhta), sol el saçını kulak arkasına
t2 = R3(Z["YAS"] + math.hypot(EYS[0] - EI1[0], EYS[1] - EI1[1]) / 0.65)
EW += [[R3(Z["YAS"]), *EI1], [t2, *EYS]]
e["yuru"].append([R3(Z["YAS"]), t2])
A(e, "govdeYon", Z["YAS"], 180); A(e, "govdeYon", t2, YON_E_S - 15)
A(e, "egil", t2 - 0.1, 0); A(e, "egil", t2 + 0.25, 7)
H.jest(e, "elR", t2 - 0.15, H.GEVSEK_R, list(H.BEL_R), sure=0.3); A(e, "dirsekDisR", t2 - 0.15, 0); A(e, "dirsekDisR", t2 + 0.2, 0.7)
A(e, "elPozR", t2 - 0.15, "rahat")
H.jest(e, "elL", Z["S2_02"] + 0.35, H.GEVSEK_L, [-95, -760], sure=0.3)
A(e, "elPozL", Z["S2_02"] + 0.35, "acik")
A(e, "elL", Z["S2_02"] + 1.0, -88, -770); A(e, "elL", Z["S2_02"] + 1.45, *H.GEVSEK_L); A(e, "elPozL", Z["S2_02"] + 1.45, "rahat")
A(e, "tilt", Z["S2_02"], -3); A(e, "tilt", Z["S2_02"] + 0.6, -8); A(e, "tilt", Z["S2_02"] + 2.6, -4)
A(e, "bak", Z["S2_02"], 0.25, -0.05, 0.1)
# "abla deme lazım olur" + ıhım: tek kaş, cilve; dinlerken
A(e, "duygu", Z["S2_04"], "utangac"); A(e, "duygu", Z["S2_05"], "alayci"); A(e, "duygu", Z["S2_06"] + 0.3, "mutlu")
A(e, "bak", Z["S2_04"] + 0.8, 0.3, 0.05, 0.12); A(e, "bak", Z["S2_05"], 0.1, 0.15, 0.05); A(e, "bak", Z["S2_05"] + 0.7, 0.28, -0.05, 0.12)
# donar -> şok -> öğürür (el ağza, gövde öne kırılır), Sabri kırgın
A(e, "duygu", Z["DONAR"], "mutlu"); A(e, "duygu", Z["DONAR"] + 0.2, "sok"); A(e, "duygu", Z["S2_07"], "igrenmis")
A(e, "goz", Z["DONAR"] + 0.15, 0); A(e, "goz", Z["DONAR"] + 0.25, -0.2)
A(e, "egil", Z["S2_07"] - 0.05, 7); A(e, "egil", Z["S2_07"] + 0.25, 12); A(e, "egil", Z["S2_07"] + 0.6, 9); A(e, "egil", Z["S2_07"] + 0.9, 13); A(e, "egil", Z["S2_07"] + 1.5, 6)
H.jest(e, "elL", Z["S2_07"] - 0.1, H.GEVSEK_L, [-25, -650], sure=0.18)
A(e, "elPozL", Z["S2_07"] - 0.1, "acik")
A(e, "elR", Z["S2_07"] - 0.1, *H.BEL_R); A(e, "elR", Z["S2_07"] + 0.3, 120, -480); A(e, "dirsekDisR", Z["S2_07"] - 0.1, 0.7); A(e, "dirsekDisR", Z["S2_07"] + 0.3, 0.2)
# (yanak şişmesi kaldırıldı: ışık altında gri disk gibi okunuyordu; öğürme el + eğilme ile)
# "Su alıyım": hızla döner, eliyle buzdolabını gösterir, yürür
A(e, "elL", Z["S2_08"], -25, -650); H.jest(e, "elL", Z["S2_08"] + 0.05, [-25, -650], [-230, -600], sure=0.2)
A(e, "elL", Z["S2_08"] + 0.9, *H.GEVSEK_L); A(e, "elPozL", Z["S2_08"] + 0.9, "rahat")
A(e, "egil", Z["S2_08"], 4); A(e, "egil", Z["S2_08"] + 0.3, 0)
A(e, "duygu", Z["S2_08"], "mahcup")
A(e, "elR", Z["BUZ"] - 0.2, 120, -480); A(e, "elR", Z["BUZ"] + 0.1, *H.GEVSEK_R)
YBZ = H.govde_yon(EYS, EBZ)
A(e, "govdeYon", Z["S2_08"] - 0.05, YON_E_S - 15); A(e, "govdeYon", Z["BUZ"] - 0.35, YON_E_S - 15); A(e, "govdeYon", Z["BUZ"] + 0.05, YBZ)
A(e, "duygu", Z["S2_09"] + 0.9, "igrenmis")
t3 = R3(Z["BUZ"] + math.hypot(EBZ[0] - EYS[0], EBZ[1] - EYS[1]) / 0.75)
EW += [[R3(Z["BUZ"]), *EYS], [t3, *EBZ]]
e["yuru"].append([R3(Z["BUZ"]), t3])
A(e, "govdeYon", t3 - 0.2, YBZ); A(e, "govdeYon", t3 + 0.2, 180)
A(e, "bak", Z["S2_08"], -0.25, 0.05, -0.1); A(e, "bak", t3, 0.0, 0.1, 0.0)
# buzdolabını açar (sağ el kulpa), buhar, "İğrençsin abiii"
H.jest(e, "elR", Z["AC"] - 0.3, H.GEVSEK_R, [60, -560], sure=0.22)
A(e, "elPozR", Z["AC"] - 0.3, "tut")
A(e, "elR", Z["AC"] + 0.25, 200, -560)
A(e, "duygu", Z["S2_10"] - 0.1, "igrenmis"); A(e, "goz", Z["S2_10"] + 0.2, 0.3); A(e, "goz", Z["S2_10"] + 1.6, 0)
# şişeyi alır, döner (yüzü odaya), ışığa kaldırır
A(e, "elR", Z["SISE"] - 0.4, 200, -560); A(e, "elR", Z["SISE"] - 0.1, 60, -640)
A(e, "tutR", Z["SISE"] - 0.15, "suSise")
A(e, "govdeYon", Z["SISE"] - 0.35, 180); A(e, "govdeYon", Z["SISE"] + 0.25, 0)
A(e, "elR", Z["SISE"] + 0.4, 70, -800)
A(e, "duygu", Z["SISE"] + 0.3, "supheli")
A(e, "bak", Z["SISE"] + 0.3, 0.05, -0.2, 0.0)
A(e, "elR", Z["AMP"] - 0.3, 70, -800); A(e, "elR", Z["AMP"] + 0.1, 70, -600)
A(e, "yutkun", Z["SISE"] + 2.6, 0); A(e, "yutkun", Z["SISE"] + 2.75, 1); A(e, "yutkun", Z["SISE"] + 3.0, 0)
# ampul titrer: gözler yukarı (baş sabit)
A(e, "bak", Z["AMP"], 0.05, -0.2, 0.0); A(e, "bak", Z["AMP"] + 0.12, 0.0, -0.9, 0.0); A(e, "bak", Z["AMP"] + 0.9, 0.0, -0.9, 0.0)
A(e, "duygu", Z["AMP"], "supheli"); A(e, "duygu", Z["KAR"] + 0.3, "korkmus")
# karanlık dizisi: nefesini tutar, gözler sola (Sabri tarafı) -> baş yavaşça döner
A(e, "bak", Z["KAR"] + 0.4, 0.0, -0.3, 0.0); A(e, "bak", Z["KAR"] + 1.2, -0.35, 0.0, 0.0); A(e, "bak", Z["KAR"] + 2.2, -0.45, 0.0, -0.12); A(e, "bak", Z["KAR"] + 3.0, -0.5, 0.0, -0.25)
A(e, "nefes", Z["KAR"], 1.0); A(e, "nefes", Z["KAR"] + 0.6, 0.15)
e["kirpmaz"] = [[R3(Z["KAR"]), R3(Z["S3_01"])]]
# jumpscare: yarım sıçrar, şişeyi göğsüne bastırır
A(e, "duygu", Z["S3_01"] - 0.05, "dehset"); A(e, "goz", Z["S3_01"], -0.3)
A(e, "elR", Z["S3_01"] - 0.05, 70, -600); H.jest(e, "elR", Z["S3_01"], [70, -600], [40, -610], sure=0.12, hazirlik=0)
H.jest(e, "elL", Z["S3_01"], H.GEVSEK_L, [-20, -600], sure=0.14, hazirlik=0); A(e, "elPozL", Z["S3_01"], "acik")
A(e, "omuzDus", Z["S3_01"] - 0.06, 0); A(e, "omuzDus", Z["S3_01"] + 0.04, -1.35); A(e, "omuzDus", Z["S3_02"] + 0.6, -0.4)
A(e, "egil", Z["S3_01"] - 0.06, 0); A(e, "egil", Z["S3_01"] + 0.05, -11); A(e, "tilt", Z["S3_01"] - 0.06, 0); A(e, "tilt", Z["S3_01"] + 0.06, 9); A(e, "tilt", Z["S3_02"] + 0.4, 2); A(e, "egil", Z["S3_02"], -3)
A(e, "bak", Z["S3_01"] + 0.05, -0.5, 0.0, -0.3)
A(e, "duygu", Z["S3_02"] + 0.3, "sok")
# NORMAL: elleri boş (şişe Sabri'de); boş ellerine bakar, sonra kafa darbesine dokunur (P1)
A(e, "tutR", Z["NORMAL"], None)
A(e, "elR", Z["NORMAL"], 40, -610); A(e, "elL", Z["NORMAL"], -20, -600)
A(e, "elR", Z["NORMAL"] + 0.5, 60, -540); A(e, "elL", Z["NORMAL"] + 0.5, -50, -540); A(e, "elPozR", Z["NORMAL"] + 0.5, "acik")
A(e, "bak", Z["NORMAL"] + 0.2, 0.0, 0.9, 0.0); A(e, "bak", Z["NORMAL"] + 1.2, 0.0, 0.9, 0.0); A(e, "bak", Z["NORMAL"] + 1.5, -0.3, 0.0, -0.1)
A(e, "govdeYon", Z["NORMAL"], 0); A(e, "govdeYon", Z["NORMAL"] + 0.3, H.govde_yon(EBZ, SB1))
A(e, "elL", Z["NORMAL"] + 1.4, -50, -540); H.jest(e, "elL", Z["NORMAL"] + 1.5, [-50, -540], [-70, -810], sure=0.3); A(e, "elPozL", Z["NORMAL"] + 1.5, "acik")
A(e, "elL", Z["NORMAL"] + 2.5, -70, -810); A(e, "elL", Z["NORMAL"] + 2.85, *H.GEVSEK_L); A(e, "elPozL", Z["NORMAL"] + 2.85, "rahat")
A(e, "elR", Z["NORMAL"] + 1.0, *H.GEVSEK_R); A(e, "elPozR", Z["NORMAL"] + 1.0, "rahat")
A(e, "duygu", Z["NORMAL"] + 1.4, "dusunceli")
# tezgâhın ucuna bir adım; açık şişeyi alır; bir şey diyecek (ağız açılır, nefes)
t4 = R3(Z["NORMAL"] + 0.6 + math.hypot(ETZ[0] - EBZ[0], ETZ[1] - EBZ[1]) / 0.55)
EW += [[R3(Z["NORMAL"] + 0.6), *EBZ], [t4, *ETZ]]
e["yuru"].append([R3(Z["NORMAL"] + 0.6), t4])
YTZ = H.govde_yon(ETZ, SB1)
A(e, "govdeYon", t4, YTZ)
H.jest(e, "elR", Z["ECEORTA"] - 0.2, H.GEVSEK_R, [150, -560], sure=0.25)
A(e, "tutR", Z["ECEORTA"] + 0.1, "suSiseAcik"); A(e, "elR", Z["ECEORTA"] + 0.5, 90, -600)
e["agzi"] = [[R3(Z["ECEORTA"] + 0.7), R3(Z["TAK"] + 0.1)]]
A(e, "nefes", Z["ECEORTA"] + 0.5, 1.6); A(e, "nefes", Z["TAK"], 1.0)
A(e, "duygu", Z["ECEORTA"] + 0.6, "kararli")
# takırtı: göz ucuyla depoya (baş oynamaz), korkmuş
A(e, "duygu", Z["TAK"] + 0.1, "korkmus")
A(e, "bak", Z["TAK"] + 0.15, 0.1, 0.0, 0.0); A(e, "bak", Z["TAK"] + 0.25, -0.6, 0.05, 0.0)
A(e, "bak", Z["PAT"] - 0.1, -0.6, 0.05, 0.0); A(e, "bak", Z["PAT"] + 0.05, -0.55, 0.0, -0.3)
A(e, "omuzDus", Z["PAT"], 0); A(e, "omuzDus", Z["PAT"] + 0.25, -0.45); A(e, "omuzDus", Z["PAT"] + 2.2, -0.7)
A(e, "duygu", Z["PAT"] + 0.15, "supheli"); A(e, "duygu", Z["PAT"] + 1.6, "korkmus"); A(e, "duygu", Z["DEPO"] + 0.5, "korkmus")
YDP = H.govde_yon(ETZ, (-1.15, 4.2))
A(e, "govdeYon", Z["PAT"] + 0.2, YTZ); A(e, "govdeYon", Z["PAT"] + 0.9, YDP)
# bekleme: ağırlık öbür ayağa, şişeyi sessizce tezgâha bırakır
A(e, "egil", Z["BEKLE"] + 0.4, 0); A(e, "egil", Z["BEKLE"] + 0.9, -2); A(e, "egil", Z["BEKLE"] + 1.6, 1)
A(e, "elR", Z["BEKLE"] + 0.9, 90, -600); A(e, "elR", Z["BEKLE"] + 1.4, 170, -545); A(e, "tutR", Z["BEKLE"] + 1.45, None); A(e, "elR", Z["BEKLE"] + 1.8, *H.GEVSEK_R)
A(e, "bak", Z["BEKLE"] + 0.2, -0.3, 0.1, -0.1); A(e, "bak", Z["BEKLE"] + 1.1, 0.25, 0.3, 0.1); A(e, "bak", Z["BEKLE"] + 1.7, -0.4, 0.2, -0.2)
# ateş: omuzlar kulaklara
A(e, "omuzDus", Z["BAM"] - 0.02, 0); A(e, "omuzDus", Z["BAM"] + 0.06, -1.0); A(e, "omuzDus", Z["BAM"] + 1.4, -0.5)
A(e, "goz", Z["BAM"], 0); A(e, "goz", Z["BAM"] + 0.04, 1); A(e, "goz", Z["BAM"] + 0.35, 0)
A(e, "duygu", Z["BAM"], "dehset"); A(e, "duygu", Z["KUM"] + 0.4, "sok"); A(e, "duygu", Z["DUS"] + 0.6, "korkmus")
A(e, "bak", Z["KUM"] + 0.2, 0.35, 0.0, 0.15)
# "saygılar efendim": eller yarım kalkık (teslim ama kibar), baş eğik, aşağıdaki lidere
YLD = H.govde_yon(ETZ, (-1.15, 4.3))
A(e, "govdeYon", Z["S4_02"] - 0.6, YLD)
H.jest(e, "elL", Z["S4_02"] - 0.35, H.GEVSEK_L, [-170, -640], sure=0.3); H.jest(e, "elR", Z["S4_02"] - 0.3, H.GEVSEK_R, [170, -640], sure=0.3)
A(e, "elPozL", Z["S4_02"] - 0.35, "acik"); A(e, "elPozR", Z["S4_02"] - 0.3, "acik")
A(e, "tilt", Z["S4_02"], 0); A(e, "tilt", Z["S4_02"] + 0.5, 5)
A(e, "egil", Z["S4_02"] + 0.4, 6)
A(e, "bak", Z["S4_02"] - 0.3, -0.2, 0.5, -0.1)
A(e, "yutkun", Z["S4_02"] + 0.05, 0); A(e, "yutkun", Z["S4_02"] + 0.2, 1); A(e, "yutkun", Z["S4_02"] + 0.45, 0)
A(e, "elL", Z["ANAHTAR"] + 0.5, -170, -640); A(e, "elR", Z["ANAHTAR"] + 0.5, 170, -640)
A(e, "elL", Z["ANAHTAR"] + 1.2, *H.GEVSEK_L); A(e, "elR", Z["ANAHTAR"] + 1.2, *H.GEVSEK_R)
A(e, "elPozL", Z["ANAHTAR"] + 1.2, "rahat"); A(e, "elPozR", Z["ANAHTAR"] + 1.2, "rahat")
A(e, "egil", Z["ANAHTAR"] + 1.0, 0)
# son: anahtara -> tezgâh arkasına -> depoya (göz->baş); yutkunur, bir adım
A(e, "bak", Z["ANAHTAR"], -0.1, 0.45, -0.05)
A(e, "bak", Z["DONUS"] + 0.1, -0.1, 0.45, -0.05)
H.don(e, Z["DONUS"] + 0.2, (-0.1, 0.45, -0.05), (0.45, 0.25, 0.2), sure=0.35)
H.don(e, Z["DONUS"] + 1.1, (0.45, 0.25, 0.2), (-0.4, 0.05, -0.2), sure=0.4)
A(e, "yutkun", Z["SONECE"] + 0.3, 0); A(e, "yutkun", Z["SONECE"] + 0.45, 1); A(e, "yutkun", Z["SONECE"] + 0.75, 0)
t5 = R3(Z["SONECE"] + 0.9)
EW += [[t5, *ETZ], [R3(t5 + 0.75), *EDP]]
e["yuru"].append([t5, R3(t5 + 0.75)])
A(e, "govdeYon", t5, YLD); A(e, "govdeYon", t5 + 0.4, H.govde_yon(ETZ, (-1.15, 4.6)))
A(e, "duygu", Z["SONECE"], "korkmus"); A(e, "duygu", t5 + 0.8, "kararli")
e["konus"] = [{"t": R3(Z[k]), "cues": MAN[k]["mouth"]} for k in LINES if WHO[k] == "E" and k[:2] != "S1"]
H.dinle(e, [(Z["S2_03"], Z["S2_03"] + DUR["S2_03"]), (Z["S2_06"], Z["YASLI"])], tohum=4)
H.bitir(e)

# ================================================================ SABRİ (genç)
s = H.karakter("sabri_genc")
SW_ = [[0, *SB0]]
A(s, "govdeYon", 0, 180)
A(s, "duygu", 0, "notr")
# üst rafa çay paketi diziyor (sırtı dönük): iki paket
for i, t0 in enumerate((0.0, Z["IC"] + 0.2, Z["IC"] + 1.2)):
    A(s, "elR", t0, 110, -560); A(s, "tutR", t0, "cayPaket")
    A(s, "elR", t0 + 0.45, 70, -1020); A(s, "elR", t0 + 0.7, 60, -1040); A(s, "tutR", t0 + 0.72, None)
    A(s, "elR", t0 + 0.95, 110, -560)
A(s, "elL", 0, -60, -980); A(s, "elPozL", 0, "acik"); A(s, "elL", Z["DON"] - 0.1, -60, -980); A(s, "elL", Z["DON"] + 0.4, *H.GEVSEK_L); A(s, "elPozL", Z["DON"] + 0.4, "rahat")
A(s, "elR", Z["DON"] + 0.3, *H.GEVSEK_R)
# döner: göz -> baş -> gövde
A(s, "bak", 0, 0, -0.3, 0); A(s, "bak", Z["DON"], 0, -0.3, 0)
A(s, "bak", Z["DON"] + 0.08, 0.5, 0.0, 0.0); A(s, "bak", Z["DON"] + 0.3, 0.45, 0.0, 0.35)
A(s, "govdeYon", Z["DON"] + 0.25, 180); A(s, "govdeYon", Z["DON"] + 0.75, H.govde_yon(SB0, EI1))
A(s, "bak", Z["DON"] + 0.8, 0.0, 0.05, 0.0)
A(s, "duygu", Z["DON"] + 0.4, "notr"); A(s, "duygu", Z["DON"] + 0.9, "mutlu")
# tezgâhın arkasına geçer
t_s1 = R3(Z["YAS"] - 0.2)
SW_ += [[t_s1, *SB0], [R3(t_s1 + 0.9), *SB1]]
s["yuru"] = [[t_s1, R3(t_s1 + 0.9)]]
A(s, "govdeYon", t_s1 + 0.9, YON_S_E)
# "Sabri abi" lafında takılma: yarım saniye kırpmadan bakış (supheli), sonra esnaf gülümsemesi
sab = Z["S2_02"] + W["S2_02"]["sabri"][0]
A(s, "duygu", sab, "mutlu"); A(s, "duygu", sab + 0.1, "supheli"); A(s, "duygu", sab + 0.6, "mutlu")
A(s, "duygu", Z["S2_03"] + 0.15, "mutlu")
A(s, "tilt", Z["S2_03"] + 0.2, 0); A(s, "tilt", Z["S2_03"] + 0.6, 3); A(s, "tilt", Z["S2_03"] + 2.2, 0)
H.jest(s, "elR", Z["S2_03"] + 0.3, H.GEVSEK_R, [170, -560], sure=0.3); A(s, "elPozR", Z["S2_03"] + 0.3, "acik")
A(s, "elR", Z["S2_03"] + 1.6, 170, -560); A(s, "elR", Z["S2_03"] + 2.0, *H.GEVSEK_R); A(s, "elPozR", Z["S2_03"] + 2.0, "rahat")
# dinler: gözünü tezgâha indirir, ensesini kaşır (mahcup)
A(s, "bak", Z["S2_04"] + 0.6, 0.0, 0.05, 0.0); A(s, "bak", Z["S2_04"] + 1.0, -0.1, 0.8, -0.05)
A(s, "duygu", Z["S2_04"] + 0.8, "mahcup")
H.jest(s, "elL", Z["S2_04"] + 1.1, H.GEVSEK_L, [-60, -860], sure=0.35); A(s, "elPozL", Z["S2_04"] + 1.1, "acik")
for dt in (0.0, 0.2, 0.4, 0.6):
    A(s, "elL", Z["S2_04"] + 1.6 + dt, -55 - 8 * (dt * 5 % 2), -870 + 10 * (dt * 5 % 2))
A(s, "elL", Z["S2_05"] + 0.6, *H.GEVSEK_L); A(s, "elPozL", Z["S2_05"] + 0.6, "rahat")
A(s, "bak", Z["S2_05"] + 0.3, 0.0, 0.05, 0.0)
# "öhöm, sabri benim abla": yumruk ağızda öksürük, dümdüz
H.jest(s, "elR", Z["S2_06"] - 0.25, H.GEVSEK_R, [30, -700], sure=0.2); A(s, "elPozR", Z["S2_06"] - 0.25, "tut")
A(s, "elR", Z["S2_06"] + 0.45, 30, -700); A(s, "elR", Z["S2_06"] + 0.8, *H.GEVSEK_R); A(s, "elPozR", Z["S2_06"] + 0.8, "rahat")
A(s, "duygu", Z["S2_06"], "notr")
# öğürmeye kırgın tepki
A(s, "duygu", Z["S2_07"] + 0.3, "uzgun"); A(s, "tilt", Z["S2_07"] + 0.3, 0); A(s, "tilt", Z["S2_07"] + 0.7, -4)
A(s, "bak", Z["S2_08"] + 0.3, -0.3, 0.0, -0.15)
# "başşımla beraber": sağ el kalbe, baş yana-aşağı; İKİNCİ'de fazla eğilir (+12°, 6 kare tutar), sonra geç düzelir
A(s, "duygu", Z["S2_09"], "mutlu")
H.jest(s, "elR", Z["S2_09"] - 0.1, H.GEVSEK_R, [-45, -575], sure=0.3); A(s, "elPozR", Z["S2_09"] - 0.1, "acik")
A(s, "tilt", Z["S2_09"], 0); A(s, "tilt", Z["S2_09"] + 0.45, 10); A(s, "egil", Z["S2_09"] + 0.45, 6); A(s, "tilt", Z["S2_09"] + 1.6, 4); A(s, "egil", Z["S2_09"] + 1.6, 2)
A(s, "tilt", Z["FAZLA"] - 0.1, 5); A(s, "tilt", Z["FAZLA"] + 0.35, 24); A(s, "tilt", Z["FAZLA"] + 0.55, 24); A(s, "tilt", Z["FAZLA"] + 1.3, 24)
A(s, "egil", Z["FAZLA"] + 0.35, 7); A(s, "egil", Z["FAZLA"] + 1.3, 7)
A(s, "tilt", Z["S2_10"] + 0.9, 3); A(s, "egil", Z["S2_10"] + 0.9, 0); A(s, "tilt", Z["S2_10"] + 1.4, 0)
A(s, "elR", Z["S2_10"] + 0.2, -45, -575); A(s, "elR", Z["S2_10"] + 0.6, *H.GEVSEK_R); A(s, "elPozR", Z["S2_10"] + 0.6, "rahat")
# KARANLIK: boyun uzar (S kıvrımı), baş Ece'ye yaklaşır; yüz hep aynı esnaf gülümsemesi, kırpmaz
A(s, "duygu", Z["KAR"], "sahteGulus")   # gözler gülmez: insan olmadığı belli
A(s, "duygu", Z["NORMAL"], "mutlu")
for _i, (_a, _d) in enumerate(SON_KAR):
    A(s, "tilt", Z["KAR"] + _a + 0.05, [-8, -16, -24, -31][_i])
A(s, "tilt", Z["NORMAL"] - 0.02, -31); A(s, "tilt", Z["NORMAL"], 0)
EH = (EBZ[0], 1.56, EBZ[1])     # Ece'nin başı
BW = [[0, 0, 0, 0, 0], [R3(Z["KAR"]), 0, 0, 0, 0]]
yak = [(1.02, 1.8, 2.98, 0.5), (0.9, 1.72, 2.93, 0.75), (0.79, 1.66, 2.87, 0.9), (0.82, 1.68, 2.8, 1.0)]   # her yanışta kadrajda, biraz daha yakın
for (a0, d0), (x, y, z_, kv) in zip(SON_KAR, yak):
    tt = Z["KAR"] + a0 + d0 * 0.5
    BW.append([R3(tt), x, y, z_, kv])
    BW.append([R3(Z["KAR"] + a0 + d0 + 0.02), x, y, z_, kv])
BW += [[R3(Z["S3_02"] + DUR["S3_02"] + 0.05), 0.82, 1.68, 2.8, 1.0], [R3(Z["NORMAL"] - 0.02), 0.82, 1.68, 2.8, 1.0], [R3(Z["NORMAL"]), 0, 0, 0, 0]]
A(s, "bak", Z["KAR"], 0.0, 0.05, 0.0); A(s, "bak", Z["KAR"] + 1.0, -0.3, 0.05, -0.2)
s["kirpmaz"] = [[R3(sab), R3(sab + 0.6)], [R3(Z["FAZLA"]), R3(Z["FAZLA"] + 1.3)], [R3(Z["KAR"]), R3(Z["NORMAL"])]]
A(s, "egil", Z["KAR"], 0)
# NORMAL: tezgâhta; şişe onun elinde -> açacakla açar -> tezgâha koyar -> "buyur"
A(s, "bak", Z["NORMAL"], 0.0, 0.3, 0.0); A(s, "tutR", Z["NORMAL"], "suSise")
A(s, "elR", Z["NORMAL"], 80, -600); A(s, "elR", Z["NORMAL"] + 0.35, -150, -540); A(s, "elR", Z["NORMAL"] + 0.65, -160, -520)
A(s, "tutR", Z["NORMAL"] + 0.6, "suSiseAcik")
A(s, "elR", Z["NORMAL"] + 0.9, -60, -560); A(s, "elR", Z["NORMAL"] + 1.15, -40, -545); A(s, "tutR", Z["NORMAL"] + 1.2, None)
H.jest(s, "elR", Z["NORMAL"] + 1.35, [-40, -545], [-170, -580], sure=0.3); A(s, "elPozR", Z["NORMAL"] + 1.35, "acik")
A(s, "elR", Z["NORMAL"] + 2.3, -170, -580); A(s, "elR", Z["NORMAL"] + 2.7, *H.GEVSEK_R); A(s, "elPozR", Z["NORMAL"] + 2.7, "rahat")
A(s, "bak", Z["NORMAL"] + 1.3, 0.1, 0.05, 0.05)
# takırtı: göz ucuyla depoya, yorgun (biliyormuş gibi)
A(s, "duygu", Z["TAK"] + 0.1, "yorgun")
A(s, "bak", Z["TAK"] + 0.15, 0.1, 0.05, 0.05); A(s, "bak", Z["TAK"] + 0.25, 0.6, 0.05, 0.05)
A(s, "bak", Z["PAT"] + 0.05, 0.5, 0.0, 0.3)
# bekleme: saatine bakar (sol bilek)
H.jest(s, "elL", Z["BEKLE"] + 0.3, H.GEVSEK_L, [-20, -620], sure=0.3)
A(s, "bak", Z["BEKLE"] + 0.45, 0.1, 0.7, 0.05); A(s, "bak", Z["BEKLE"] + 1.3, 0.1, 0.7, 0.05); A(s, "bak", Z["BEKLE"] + 1.6, 0.5, 0.1, 0.3)
A(s, "elL", Z["BEKLE"] + 1.5, -20, -620); A(s, "elL", Z["BEKLE"] + 1.9, *H.GEVSEK_L)
# "Kapı çalınır bi kere": ellerini önlüğe siler, bıkkın
A(s, "duygu", Z["ESIK"], "yorgun"); A(s, "duygu", Z["S4_01"] + 0.8, "alayci")
for i in range(3):
    A(s, "elR", Z["ESIK"] + i * 0.3, 60, -470); A(s, "elR", Z["ESIK"] + 0.15 + i * 0.3, 75, -420)
    A(s, "elL", Z["ESIK"] + i * 0.3, -60, -470); A(s, "elL", Z["ESIK"] + 0.15 + i * 0.3, -75, -420)
A(s, "elR", Z["S4_01"] + 0.8, *H.GEVSEK_R); A(s, "elL", Z["S4_01"] + 0.8, *H.GEVSEK_L)
A(s, "bak", Z["ESIK"], 0.5, 0.45, 0.3)
# BAM -> göğsüne bakar (delik), parmağını deliğe tutar, Ece'ye mahcup yarım gülümseme, tahta gibi geriye düşer
A(s, "goz", Z["BAM"], 0); A(s, "goz", Z["BAM"] + 0.04, 1); A(s, "goz", Z["BAM"] + 0.3, 0)
A(s, "duygu", Z["BAM"] + 0.05, "sok")
A(s, "egil", Z["BAM"], 0); A(s, "egil", Z["BAM"] + 0.06, -10); A(s, "egil", Z["BAM"] + 0.45, -4); A(s, "egil", Z["DUS"] - 0.06, 0)
A(s, "bak", Z["BAM"] + 0.4, 0.0, 0.9, 0.0); A(s, "tilt", Z["BAM"] + 0.4, 0)
H.jest(s, "elR", Z["KUM"] - 0.1, H.GEVSEK_R, [-60, -505], sure=0.3); A(s, "elPozR", Z["KUM"] - 0.1, "isaret")   # parmak göğüsteki deliğe
A(s, "bak", Z["KUM"] + 1.0, 0.0, 0.9, 0.0); H.don(s, Z["KUM"] + 1.2, (0.0, 0.9, 0.0), (-0.35, 0.05, -0.2), sure=0.35)
A(s, "duygu", Z["KUM"] + 1.3, "mahcup")
A(s, "egil", Z["DUS"] - 0.05, 0); A(s, "egil", Z["DUS"] + 0.25, -10); A(s, "egil", Z["DUS"] + 0.45, -16)
TABAN_S = [[0, 0], [R3(Z["DUS"]), 0], [R3(Z["DUS"] + 0.25), -0.35], [R3(Z["DUS"] + 0.45), -1.3]]
s["konus"] = [{"t": R3(Z[k]), "cues": MAN[k]["mouth"]} for k in LINES if WHO[k] == "S"]
H.dinle(s, [(Z["S2_02"] + 1.4, Z["S2_03"] - 0.1), (Z["S2_10"] + 1.5, Z["KAR"])], tohum=7)
H.bitir(s)

# yansımalar (buzdolabı camı): genç (soluk) + 4 kare yaşlı; finalde yaşlı Sabri el sallar
CAM = [[0.12, 1.7, 3.497], [0.88, 1.7, 3.497], [0.88, 0.25, 3.497], [0.12, 0.25, 3.497]]
sr = H.karakter("sabri_genc", govdeYon=[[0, 0]], duygu=[[0, "notr"]])
so = H.karakter("sabri", govdeYon=[[0, 0]], duygu=[[0, "notr"], [Z["SONECE"], "mutlu"]])
H.jest(so, "elR", Z["SONECE"] + 1.3, H.GEVSEK_R, [170, -900], sure=0.35); A(so, "elPozR", Z["SONECE"] + 0.5, "acik")
for i in range(4):
    A(so, "elR", Z["SONECE"] + 1.75 + i * 0.3, 220, -920); A(so, "elR", Z["SONECE"] + 1.9 + i * 0.3, 130, -900)
H.bitir(sr); H.bitir(so)
f4 = 4 / 30
def basamak(k):
    """gor anahtarları motor tarafında doğrusal ara değerlenir (kf1 > 0.5): her değişimi 1 ms'lik basamağa çevir"""
    o = [list(k[0])]
    for t, v in k[1:]:
        o += [[R3(t - 0.001), o[-1][1]], [t, v]]
    return o


SRGOR = [[0, 0], [R3(Z["S2_06"] - 0.6), 1], [R3(Z["YASLI"]), 0], [R3(Z["YASLI"] + f4), 1], [R3(Z["DONAR"] + 1.0), 0]]
SOGOR = [[0, 0], [R3(Z["YASLI"]), 1], [R3(Z["YASLI"] + f4), 0], [R3(Z["SONECE"] + 1.1), 1]]
SRGOR, SOGOR = basamak(SRGOR), basamak(SOGOR)

# ================================================================ LİDER + CÜCELER (set parametreleri)
LX = -1.15
LW = [[0, LX, 8.7], [R3(Z["GOLGE"] - 1.0), LX, 8.7], [R3(Z["ESIK"]), LX, 4.42], [R3(Z["DONUS"]), LX, 4.42], [R3(Z["DONUS"] + 3.0), LX, 6.3]]
lid = {
    "w": LW, "gor": basamak([[0, 0], [R3(Z["GOLGE"] - 1.0), 1]]),   # D25'te yalnız cüce sırası; lider gölgeyle gelir
    "adim": [[0, 0], [R3(Z["GOLGE"] - 1.0), 0], [R3(Z["GOLGE"] - 0.7), 1], [R3(Z["ESIK"] - 0.3), 1], [R3(Z["ESIK"]), 0], [R3(Z["DONUS"] + 0.2), 0], [R3(Z["DONUS"] + 0.5), 1]],
    "kol": [[0, "arka"], [R3(Z["TABANCA"] + 0.2), "tabanca"], [R3(Z["ANAHTAR"] - 0.4), "bel"], [R3(Z["ANAHTAR"] + 0.15), "anahtar"]],
    "cek": [[0, 0], [R3(Z["TABANCA"] + 0.2), 0], [R3(Z["TABANCA"] + 0.75), 1], [R3(Z["ANAHTAR"] - 0.4), 0], [R3(Z["ANAHTAR"] - 0.05), 1], [R3(Z["ANAHTAR"] + 0.15), 0], [R3(Z["ANAHTAR"] + 0.6), 1]],
    "kolR": [[0, 10], [R3(Z["TABANCA"] + 0.75), 30], [R3(Z["BAM"] - 0.3), 72], [R3(Z["BAM"] + 0.05), 80], [R3(Z["BAM"] + 0.4), 72]],
    "kolL": [[0, 10], [R3(Z["ANAHTAR"] + 0.15), 10], [R3(Z["ANAHTAR"] + 0.6), 78]],
    "sal": [[0, 0], [R3(Z["ANAHTAR"] + 0.6), 18], [R3(Z["ANAHTAR"] + 2.0), 6]],
    "ates": [[0, 0], [R3(Z["BAM"] - 0.01), 0], [R3(Z["BAM"]), 1], [R3(Z["BAM"] + 0.07), 0]],
    "cene": [[0, 8], [R3(Z["ESIK"]), 8], [R3(Z["S4_01"] + 1.0), 4]],
    "egil": [[0, -3], [R3(Z["S4_02"] + 1.8), -3], [R3(Z["S4_02"] + 2.2), 4], [R3(Z["S4_02"] + 2.6), -3]],
    "govde": [[0, 0], [R3(Z["DONUS"]), 0], [R3(Z["DONUS"] + 0.35), 180]],
    "konus": [{"t": R3(Z["S4_03"]), "cues": MAN["S4_03"]["mouth"]}],
}
DEP = {
    "ampul": [[0, 1]], "depoAci": [[0, 0], [R3(Z["PAT"]), 0], [R3(Z["PAT"] + 0.12), 0.07], [R3(Z["PAT"] + 1.1), 0.09], [R3(Z["PAT"] + 2.1), 0.45], [R3(Z["PAT"] + 3.4), 1]],
    "takvim": [[0, 0]],
    "toz": [[0, 0.2], [R3(Z["PAT"] + 1.1), 0.2], [R3(Z["PAT"] + 3.4), 0.8], [R3(Z["LIDER"]), 0.55], [R3(Z["BAM"]), 0.55], [R3(Z["BAM"] + 0.1), 1.0], [R3(Z["BAM"] + 2.0), 0.6]],
    "tozHiz": [[0, 1], [R3(Z["BAM"]), 1], [R3(Z["BAM"] + 0.1), 6], [R3(Z["BAM"] + 1.5), 1.5]],
    "buzKapi": [[0, 0], [R3(Z["AC"]), 0], [R3(Z["AC"] + 0.45), 0.9], [R3(Z["NORMAL"] - 0.02), 0.9], [R3(Z["NORMAL"]), 0]],
    "buhar": [[0, 0], [R3(Z["AC"] + 0.2), 0], [R3(Z["AC"] + 0.6), 1], [R3(Z["AC"] + 2.5), 0.3], [R3(Z["NORMAL"]), 0]],
    "tezgahSise": [[0, 0], [R3(Z["NORMAL"] + 1.2), 1], [R3(Z["ECEORTA"] + 0.1), 0], [R3(Z["BEKLE"] + 1.45), 1]],
    "radyo": [[0, 1], [R3(Z["KAR"] - 0.3), 1], [R3(Z["KAR"]), 0]],
    "namlu": [[0, 0], [R3(Z["BAM"] - 0.01), 0], [R3(Z["BAM"]), 1], [R3(Z["BAM"] + 0.05), 0]],
    "sallan": [[0, 0], [R3(Z["BAM"]), 0], [R3(Z["BAM"] + 0.1), 14], [R3(Z["BAM"] + 3.5), 3], [R3(Z["BAM"] + 7), 0.5]],
    "cuceler": {"eg": 3, "geri": [[0, 0], [R3(Z["S4_03"] + 2.2), 0], [R3(Z["S4_03"] + 2.32), 1]]},
    "lider": lid,
}
# ampul: titreşim (AMP) + 4 karanlık (KAR) + kum sonrası sabit
amp = [[0, 1], [R3(Z["AMP"]), 1]]
for dt, v in ((0.05, 0.25), (0.1, 1), (0.25, 0.5), (0.3, 1), (0.5, 0.15), (0.55, 1)):
    amp.append([R3(Z["AMP"] + dt), v])
amp.append([R3(Z["KAR"] - 0.02), 1])
_onc = 1
for _i, (a0, d0) in enumerate(SON_KAR):   # yanışlar loş ve titrek (korku), son yanış daha parlak
    _yan = 0.8 if _i == len(SON_KAR) - 1 else 0.36
    amp += [[R3(Z["KAR"] + a0), _onc], [R3(Z["KAR"] + a0 + 0.02), 0], [R3(Z["KAR"] + a0 + d0), 0], [R3(Z["KAR"] + a0 + d0 + 0.02), _yan]]
    if _i < len(SON_KAR) - 1:
        _s = Z["KAR"] + a0 + d0
        amp += [[R3(_s + 0.18), _yan], [R3(_s + 0.2), 0.12], [R3(_s + 0.26), _yan]]
    _onc = _yan
amp += [[R3(Z["NORMAL"] - 0.02), 0.8], [R3(Z["NORMAL"]), 1]]
# karanlıktaki aralarda bir kez yarım yanma (sinir) yok; jumpscare: tam yanma
amp += [[R3(Z["TABANCA"] + 0.3), 1], [R3(Z["TABANCA"] + 0.5), 0.82], [R3(Z["BAM"] - 0.02), 0.82], [R3(Z["BAM"] + 0.02), 1]]
DEP["ampul"] = amp
DIS = {
    "ampul": [[0, 0], [R3(Z["TAB"] + 0.25), 0], [R3(Z["TAB"] + 0.3), 0.9], [R3(Z["TAB"] + 0.36), 0.1], [R3(Z["TAB"] + 0.5), 0.1], [R3(Z["TAB"] + 0.55), 1], [R3(Z["TAB"] + 0.7), 0.6], [R3(Z["TAB"] + 0.74), 1]],
    "kapi": [[0, 0], [R3(Z["KAPI"] + 0.65), 0], [R3(Z["KAPI"] + 1.1), 0.5]],
    "zil": [[0, 0], [R3(Z["KAPI"] + 0.65), 0], [R3(Z["KAPI"] + 0.75), 1], [R3(Z["KAPI"] + 1.6), 0.3]],
    "araba": [{"x": [[0, -12], [Z["CAR"], -9.5], [R3(Z["CAR"] + 1.6), 9.5]], "z": -0.85, "renk": "#c8642a", "egzoz": [[0, 0], [1.25, 0], [1.3, 1], [2.2, 0]]}],
    "park": [{"x": -4.6, "z": 3.4, "renk": "#e8e0cc", "yon": -1}],
}

# ================================================================ KİŞİLER
KISILER = [
    {"ad": "ED", "id": "ece_crop_etek", "boy": 1.62, "w": EDW, "q": ed, "set": "dis80", "taban": [[0, 0.15]]},
    {"ad": "E", "id": "ece_crop_etek", "boy": 1.62, "w": EW, "q": e, "set": "bakkal80"},
    {"ad": "S", "id": "sabri_genc", "boy": 1.86, "w": SW_, "q": s, "set": "bakkal80", "boyunW": BW, "taban": TABAN_S, "kesY": 0.97,
     "isik": {"dolgu": 0.68}, "parlak": [[0, 1.3]],   # yüz buğday tonunda okunsun: gölge yüzde değil köşelerde
     "kum": {"nokta": [14, -545], "r": 13, "delik": [[0, 0], [R3(Z["BAM"]), 0], [R3(Z["BAM"] + 0.03), 1]],
             "akis": [[0, 0], [R3(Z["BAM"] + 0.15), 0], [R3(Z["BAM"] + 0.5), 0.6], [R3(Z["KUM"] + 0.8), 1.0], [R3(Z["DUS"]), 0.8]], "boy": 300}},
    {"ad": "SR", "id": "sabri_genc", "boy": 1.86, "w": [[0, 0.62, 4.25]], "q": sr, "set": "bakkal80", "gor": SRGOR, "golgeYok": True,
     "yansima": {"cam": CAM, "opak": [[0, 0.1]], "bulanik": 4.0}},   # normal yansıma: çok soluk, yüzsüz,
    {"ad": "SO", "id": "sabri", "boy": 1.8, "w": [[0, 0.78, 4.3]], "q": so, "set": "bakkal80", "gor": SOGOR, "golgeYok": True,
     "yansima": {"cam": CAM, "opak": [[0, 0.38], [R3(Z["SONECE"] + 1.1), 0.0], [R3(Z["SONECE"] + 1.5), 0.42]], "bulanik": 1.0}},
]

# ================================================================ ÇEKİMLER
# S1 dış ------------------------------------------------------------------------------------------------
B = H.bak3
EB = 1.62 * 0.93           # Ece göz yüksekliği
SBY = 1.86 * 0.93          # Sabri göz yüksekliği


def ebas(p, y=EB):
    return (p[0], y, p[1])


def sbas(p, y=SBY):
    return (p[0], y, p[1])


def cerb(w, boypx, yon, fov=36, yuzY=640, kamY=None, goz=EB, taban=0.0):
    """kişiyi ayaktan göze 'boypx' piksel olacak ölçekte çeker (hareket.cer3 sarmalayıcısı)"""
    return cer(w, goz, boypx / 0.762 * (1.62 / (goz / 0.93)), yon, fov=fov, yuzY=yuzY, kamY=kamY, taban=taban)


# 1: geniş, alçak, yan takip (kamera Ece'yle sağa kayar); ön planda Anadol siler
plan("D1", 0, set="dis80", kam=[K2(0, *kam(-2.6, 0.62, 1.6, -2.3, 1.45, -4.4, 46)), K2(Z["TAB"], *kam(-0.9, 0.62, 1.6, -0.6, 1.5, -4.4, 46))], kamL=True, elde=0.25)
# 2: tabela insert'i: sokaktan, "7/24"ten "CİN BAKKAL"a yavaş pan (çapa düzeltmeli cephe)
plan("D2", Z["TAB"], set="dis80", kam=[K2(Z["TAB"], *kam(-1.25, 1.65, -0.9, -1.3, 2.72, -5, 30)), K2(Z["S1_01"] - 0.15, *kam(0.05, 1.65, -0.9, 0.3, 2.72, -5, 30))], kamL=True, kisiler=[], elde=0.15)
# 3: orta, 3/4 önden-alttan (cephe tarafından); arkada karşı sokak
plan("D3", R3(Z["S1_01"] - 0.15), set="dis80", kam=[K2(Z["S1_01"] - 0.15, *cerb(ED1, 2300, 122, fov=50, yuzY=600, kamY=1.15, taban=0.15)),
                                                    K2(Z["S1_02"] - 0.2, *cerb(ED1, 2380, 120, fov=50, yuzY=600, kamY=1.15, taban=0.15))], elde=0.25)
# 4: göğüs çekimi (yakın), hafif alttan
plan("D4", R3(Z["S1_02"] - 0.15), set="dis80", kam=[K2(Z["S1_02"] - 0.15, *cerb(ED1, 3300, 112, fov=36, yuzY=620, kamY=1.35, taban=0.15)),
                                                    K2(Z["KAPI"], *cerb(ED1, 3450, 110, fov=36, yuzY=620, kamY=1.35, taban=0.15))], elde=0.25, bgBlur=[[0, 1.5]])
# 5: arkadan (omuz üstü), kapıyı iter -> hareket üstünde kesme
plan("D5", Z["KAPI"], set="dis80", kam=[K2(Z["KAPI"], *kam(-0.75, 1.8, -1.75, 0.45, 1.3, -5, 42)), K2(Z["IC"], *kam(-0.55, 1.78, -2.25, 0.48, 1.3, -5, 42))], elde=0.3)

# S2 iç -------------------------------------------------------------------------------------------------
# 6: iç establishing (ön duvar köşesinden, yüksek): Sabri sırtı dönük rafta (solda), Ece kadraja sağdan girer
C6 = B((0.3, 1.95, 0.1), [sbas(SB0), (-0.6, 1.2, 3.0)], pay=0.15, yuzY=760)
plan("I6", Z["IC"], kam=[K2(Z["IC"], *C6), K2(Z["POV"], C6[0], C6[1] - 0.05, C6[2] + 0.08, *C6[3:])], elde=0.25)
# 7a: Ece POV: omuzlardan yüze yavaş dikey pan
POVP = (EI1[0] + 0.03, 1.5, EI1[1] + 0.1)
plan("I7", Z["POV"], kam=[K2(Z["POV"], *kam(*POVP, SB0[0] - 0.15, 0.95, SB0[1], 30)), K2(Z["EYO"] - 0.1, *kam(*POVP, SB0[0] - 0.2, 1.72, SB0[1] - 0.1, 26))], kisiler=["S"], elde=0.35)
# 7b: Ece yakın-orta, 3/4 (Sabri tarafından, sol yanından)
CE7 = cerb(EI1, 2400, 180 + 180 + 35, fov=34, yuzY=640)
plan("I7b", Z["EYO"], kam=[K2(Z["EYO"], *CE7), K2(Z["YAS"], CE7[0], CE7[1], CE7[2] + 0.05, *CE7[3:])], elde=0.25, bgBlur=[[0, 1.5]], kisiBlur={"S": [[0, 2]]})
# 8: iki kişilik, derinlikte (ön/güney-doğu: Sabri solda arkada, Ece sağda önde)
C8 = B((1.4, 1.55, 0.75), [ebas(EYS, 1.38), sbas(SB1)], pay=0.2, yuzY=700, fov_max=72)
plan("I8", R3(Z["YAS"] + 0.3), kam=[K2(Z["YAS"] + 0.3, *C8), K2(Z["TAKIL"], C8[0] + 0.03, C8[1], C8[2] + 0.12, *C8[3:])], elde=0.25)
# 9: karşı çekim, Ece'nin sağ omzu üstünden Sabri (takılma + "buyur abla")
u = ((SB1[0] - EYS[0]) / 1.55, (SB1[1] - EYS[1]) / 1.55)
nn = (u[1], -u[0])
OSC = (EYS[0] - 0.62 * u[0] + 0.17 * nn[0], 1.56, EYS[1] - 0.62 * u[1] + 0.17 * nn[1])
OS = B(OSC, [sbas(SB1, 1.66)], fov=34, yuzY=660)
plan("I9", Z["TAKIL"], kam=[K2(Z["TAKIL"], *OS), K2(Z["S2_04"], OS[0] + 0.03, OS[1], OS[2] + 0.06, *OS[3:])], elde=0.25, kisiBlur={"E": [[0, 2.5]]}, bgBlur=[[0, 2.0]])
# 10: Ece yakın-orta, 3/4 (Sabri'nin tarafından)
CE10 = B((1.95, 1.52, 2.6), [(EYS[0] + 0.05, 1.5, EYS[1] - 0.05)], fov=42, yuzY=680)
plan("I10", R3(Z["S2_04"] - 0.1), kam=[K2(Z["S2_04"] - 0.1, *CE10), K2(Z["S2_06"] - 0.3, CE10[0] - 0.03, CE10[1], CE10[2] - 0.05, *CE10[3:])], elde=0.25, kisiBlur={"S": [[0, 3]]}, bgBlur=[[0, 1.2]])
# 11: Sabri orta; buzdolabı camı sağ üçte birde (yaşlı yansıma 4 kare); Ece kadrajın sağ kenarında bulanık
C11 = B((1.15, 1.6, 0.6), [sbas(SB1, 1.6), (0.55, 1.15, 3.5)], pay=0.2, yuzY=760)
plan("I11", R3(Z["S2_06"] - 0.3), kam=[K2(Z["S2_06"] - 0.3, *C11), K2(Z["DONAR"], C11[0] + 0.02, C11[1], C11[2] + 0.1, *C11[3:])], elde=0.2, kisiBlur={"E": [[0, 2]]})
# 12: Ece yakın (bölümün ilk yakını): donar -> öğürür (negatif taraftan, Sabri kadraj dışında)
CE12 = B((2.0, 1.48, 2.45), [(EYS[0] + 0.1, 1.42, EYS[1] - 0.2)], fov=36, yuzY=700)
plan("I12", Z["DONAR"], kam=[K2(Z["DONAR"], *CE12), K2(Z["S2_08"], CE12[0] - 0.03, CE12[1], CE12[2] + 0.02, *CE12[3:])], elde=0.3, bgBlur=[[0, 2]])
# 13: orta, hareketle pan sağa (buzdolabına)
C13a = kam(1.6, 1.5, 0.3, 0.92, 1.2, 1.9, 40)
C13b = kam(1.6, 1.5, 0.3, 0.45, 1.2, 2.9, 40)
plan("I13", Z["S2_08"] - 0.05, kam=[K2(Z["S2_08"] - 0.05, *C13a), K2(Z["BUZ"] + 0.1, *C13a), K2(R3(t3 + 0.1), *C13b)], elde=0.3)
# 14: Sabri yakın-orta (başşımla)
CS14 = kam(1.2, 1.62, 1.3, SB1[0] - 0.05, 1.52, SB1[1], 34)
plan("I14", R3(Z["S2_09"] - 0.15), kam=[K2(Z["S2_09"] - 0.15, *CS14), K2(Z["AC"], CS14[0] - 0.04, CS14[1], CS14[2] + 0.12, *CS14[3:])], elde=0.2, kisiBlur={"E": [[0, 4]]})
# 15: buzdolabının içinden Ece
plan("I15", Z["AC"], kam=[K2(Z["AC"], *kam(0.48, 1.05, 4.0, 0.5, 1.45, 2.88, 46)), K2(Z["SISE"], *kam(0.48, 1.05, 3.95, 0.5, 1.47, 2.88, 44))], elde=0.15)
# S3 ----------------------------------------------------------------------------------------------------
# 16: şişe yakın (insert): Ece'nin gözü şişenin arkasında, bulanık
C16 = kam(EBZ[0] - 0.05, 1.48, EBZ[1] - 0.75, EBZ[0], 1.55, EBZ[1], 38)
plan("S16", Z["SISE"], kam=[K2(Z["SISE"], *C16)], elde=0.25, kisiBlur={"E": [[0, 7]], "S": [[0, 8]]}, bgBlur=[[0, 8]],
     ekran=[{"tip": "sise", "c": [[Z["SISE"], 540, 1250, 0.95, 4], [R3(Z["SISE"] + 0.6), 520, 960, 1.05, -2], [R3(Z["AMP"]), 528, 940, 1.08, 1]],
             "girdap": [[Z["SISE"], 0.9], [R3(Z["SISE"] + 2.6), 0.2]], "el": True}])
# 17: yakın-orta, alttan: ampul titrer, gözler yukarı
CE17 = cerb(EBZ, 2700, 0 + 180 + 180 - 20, fov=40, yuzY=760, kamY=1.12)
plan("S17", Z["AMP"], kam=[K2(Z["AMP"], *CE17)], elde=0.2)
# 18: karanlık dizisi: sabit, kıpırtısız; Ece sağda, Sabri'nin başı soldan karanlıkta yaklaşır
C18 = B((0.72, 1.52, 1.25), [ebas(EBZ), (1.02, 1.8, 2.98), (0.82, 1.68, 2.8)], fov=40, yuzY=700, pay=0.14)   # tüm yanış konumları kadrajda
plan("S18", Z["KAR"], kam=[K2(Z["KAR"], *C18), K2(R3(Z["S3_01"] - 0.05), C18[0], C18[1], C18[2] + 0.1, *C18[3:])], elde=0.0)   # karanlıkta ağır itme
# 19-20: sıkı iki kişilik (baş yüzünün dibinde) + "Açayım mı ablam?"
C19 = (C18[0], C18[1], C18[2] + 0.1, *C18[3:])   # sıkı plan başı ölçek sınırında kaybediyordu: S18 ekseninde biraz daha yakın
plan("S19", R3(Z["S3_01"] - 0.05), kam=[K2(Z["S3_01"] - 0.05, *C19), K2(Z["NORMAL"], C19[0], C19[1], C19[2] + 0.04, *C19[3:])], elde=0.2, sars=[[Z["S3_01"] - 0.05, 0], [Z["S3_01"], 0.6], [Z["S3_01"] + 0.4, 0]])
# 21: geniş, yandan-önden: Sabri tezgâhta şişeyi açar
C21 = B((2.2, 1.5, 0.55), [ebas(EBZ), sbas(SB1), (0.85, 1.0, 2.2)], pay=0.18, yuzY=760, fov_max=72)
plan("S21", Z["NORMAL"], kam=[K2(Z["NORMAL"], *C21), K2(Z["ECEORTA"], C21[0] - 0.03, C21[1], C21[2] + 0.12, *C21[3:])], elde=0.25)
# 22: Ece orta: bir şey diyecek
CE22 = cerb(ETZ, 1900, YTZ + 180 - 30, fov=36, yuzY=640)
plan("S22", Z["ECEORTA"], kam=[K2(Z["ECEORTA"], *CE22), K2(Z["TAK"], CE22[0] - 0.03, CE22[1], CE22[2] - 0.04, *CE22[3:])], elde=0.25, bgBlur=[[0, 1.2]])
# S4 ----------------------------------------------------------------------------------------------------
# 23: ikili geniş: depo kapısı arka planda sağda
C23 = B((1.7, 1.6, 0.15), [ebas(ETZ), sbas(SB1), (-1.15, 1.2, 4.2)], pay=0.16, yuzY=820, fov_max=74)
plan("D23", Z["TAK"], kam=[K2(Z["TAK"], *C23), K2(Z["PAT"], C23[0] - 0.05, C23[1], C23[2] + 0.12, *C23[3:])], elde=0.2)
# 24: depo kapısı orta, sabit -> PAT
plan("D24", R3(Z["PAT"] - 0.9), kam=[K2(Z["PAT"] - 0.9, *kam(-0.95, 1.3, 1.6, -1.15, 1.1, 4.2, 44)), K2(R3(Z["DEPO"] - 0.05), *kam(-0.95, 1.3, 1.6, -1.15, 1.1, 4.2, 33))], elde=0.0)   # gerilim: yavaş zum
# 25: Ece'nin omzu üstünden, yavaş itme: ışık sütunu, sıra sıra cüceler
C25a = kam(-0.55, 1.6, 2.0, -1.15, 0.9, 6.5, 32)
C25b = kam(-0.6, 1.55, 2.3, -1.15, 0.85, 6.5, 30)
plan("D25", Z["DEPO"], kam=[K2(Z["DEPO"], *C25a), K2(Z["GOLGE"], *C25b)], kamL=True, elde=0.15, kisiBlur={"E": [[0, 2.5]]})
# 26a: önce gölge: uzak duvar, geniş
plan("D26", Z["GOLGE"], kam=[K2(Z["GOLGE"], *kam(-1.15, 1.0, 3.6, -1.15, 2.0, 9.4, 34)), K2(Z["LIDER"], *kam(-1.15, 0.95, 3.9, -1.15, 1.25, 9.4, 34))], elde=0.15)
# 26b: alçak açı, cüce göz hizası: minicik lider ışık sütununda kameraya
plan("D26b", Z["LIDER"], kam=[K2(Z["LIDER"], *kam(-1.15, 0.38, 4.35, -1.15, 0.55, 7.5, 40)), K2(Z["BEKLE"], *kam(-1.15, 0.38, 4.3, -1.15, 0.5, 7.0, 40))], elde=0.2)
# 27: ikili orta, kapı arka planda (lider hâlâ uzakta)
C27 = B((1.45, 1.58, 0.45), [ebas(ETZ), sbas(SB1), (-1.15, 1.0, 4.2)], pay=0.16, yuzY=780, fov_max=74)
plan("D27", Z["BEKLE"], kam=[K2(Z["BEKLE"], *C27)], elde=0.2)
# 28: Sabri orta (göz hizası)
CS28 = kam(0.85, 1.62, 1.35, SB1[0], 1.58, SB1[1], 34)
plan("D28", R3(Z["ESIK"] - 0.15), kam=[K2(Z["ESIK"] - 0.15, *CS28)], elde=0.2, kisiBlur={"E": [[0, 2.5]]})
# 29: lider yakın-orta, alçak açı, arkasında dev gölge
plan("D29", Z["TABANCA"], kam=[K2(Z["TABANCA"], *kam(-0.98, 0.34, 3.3, -1.15, 0.32, 4.42, 40)), K2(Z["BAM"], *kam(-1.0, 0.34, 3.36, -1.15, 0.32, 4.42, 39))], elde=0.15)
# 30: BAM: geniş, üçü bir arada
C30 = B((1.8, 1.35, 0.15), [ebas(ETZ), sbas(SB1), (-1.15, 0.6, 4.42)], pay=0.16, yuzY=820, fov_max=74)
plan("D30", Z["BAM"], kam=[K2(Z["BAM"], *C30)], elde=0.2, flas=[[Z["BAM"] - 0.01, 0], [Z["BAM"], 0.85], [Z["BAM"] + 0.08, 0]], sars=[[Z["BAM"], 0], [Z["BAM"] + 0.03, 1.2], [Z["BAM"] + 0.6, 0]])
# 31: Sabri orta: kum -> mahcup -> düşüş (geniş)
CS31 = kam(0.95, 1.55, 1.6, SB1[0], 1.4, SB1[1], 32)
plan("D31", Z["KUM"], kam=[K2(Z["KUM"], *CS31), K2(Z["DUS"] - 0.1, CS31[0] + 0.03, CS31[1], CS31[2] + 0.1, *CS31[3:])], elde=0.2)
C31b = B((2.1, 1.45, 0.3), [ebas(ETZ), sbas(SB1, 1.0)], pay=0.2, yuzY=820, fov_max=72)
plan("D31b", R3(Z["DUS"] - 0.05), kam=[K2(Z["DUS"] - 0.05, *C31b)], elde=0.2)
# 32: Ece orta, 3/4, alçak lidere yukarıdan bakış
CE32 = cerb(ETZ, 1900, YLD + 180 - 32, fov=36, yuzY=620)
plan("D32", Z["S4_02"] - 0.1, kam=[K2(Z["S4_02"] - 0.1, *CE32), K2(Z["ANAHTAR"], CE32[0] - 0.04, CE32[1], CE32[2] - 0.05, *CE32[3:])], elde=0.25, bgBlur=[[0, 1.2]])
# 33: anahtar insert, arkada Ece bulanık
plan("D33", Z["ANAHTAR"], kam=[K2(Z["ANAHTAR"], *kam(-0.9, 0.7, 3.8, ETZ[0], 1.45, ETZ[1], 40))], elde=0.2, bgBlur=[[0, 7]], kisiBlur={"E": [[0, 6]], "S": [[0, 6]]},
     ekran=[{"tip": "anahtarlik", "c": [[Z["ANAHTAR"], 520, 740, 1.05], [R3(Z["S4_03"]), 530, 760, 1.08]], "sal": [[Z["ANAHTAR"], 9], [R3(Z["S4_03"]), 4]], "el": "cuce"}])
# 34a: lider bağırır (alçak, yakın-orta)
plan("D34", Z["S4_03"], kam=[K2(Z["S4_03"], *kam(-0.82, 0.4, 3.4, -1.15, 0.3, 4.42, 40))], elde=0.15)
# 34b: Ece'nin omzu üstünden depo koridoru: cüceler bir adım geri, lider döner yürür
plan("D34b", R3(Z["S4_03"] + 2.05), kam=[K2(Z["S4_03"] + 2.05, *kam(-0.5, 1.55, 2.1, -1.15, 0.45, 5.4, 36))], elde=0.15, kisiBlur={"E": [[0, 2.5]]})
# SON (C): Ece yakın-orta; buzdolabı camı solunda: yaşlı Sabri el sallar -> kısa karartma
CEN = B((0.42, 1.46, 0.85), [ebas(EDP), ebas(ETZ), (0.75, 1.3, 3.5)], pay=0.18, yuzY=720)
plan("SON", Z["SONECE"], kam=[K2(Z["SONECE"], *CEN), K2(SON, CEN[0], CEN[1], CEN[2] + 0.18, *CEN[3:])], elde=0.2,
     karart=[[0, 0], [R3(SON - 0.35), 0], [R3(SON - 0.05), 1]])
KURGU.sort()

SAHNE = {"kurgu": KURGU, "plan": PLAN, "set": "bakkal80", "bakkal80": DEP, "dis80": DIS, "kisiler": KISILER}


# ---------------------------------------------------------------- SES (ses notu seviyeleri; sürekli ortamlar 0,03–0,05)
def E(t, isim, vol=0.5, d="b16p2", **kw):
    return {"name": f"{d}/{isim}", "at": R3(t), "volume": vol, **kw}


def dongu(isim, t0, t1, vol, d="b16p2", L=None):
    import sfx_bol
    L = L or sfx_bol.sure_dosya(f"{d}/{isim}", K)
    out, t = [], t0
    while t < t1 - 0.05:
        out.append(E(t, isim, vol, d, sure=R3(min(L, t1 - t))))
        t += L
    return out


SFX = []
SFX += dongu("sokak80_ortam", 0, Z["IC"], 0.04, d="b16")
SFX += [E(Z["CAR"] - 0.2, "anadol_gecis", 0.35), E(Z["CAR"] + 1.05, "egzoz_patpat", 0.25, d="b16"),
        E(Z["TAB"] + 0.25, "tabela_ampul_tik_vizz", 0.2), E(Z["KAPI"] + 0.65, "kapi_cingirak", 0.35)]
SFX += dongu("bakkal_ic_ortam", Z["IC"], Z["DEPO"], 0.04)
SFX += dongu("radyo_saz_dongu", Z["IC"], Z["KAR"] - 0.2, 0.03)
SFX += dongu("ampul_vizilti_dongu", Z["IC"], Z["KAR"], 0.03) + dongu("ampul_vizilti_dongu", Z["NORMAL"], Z["TABANCA"], 0.03)
SFX += dongu("buzdolabi_motor_dongu", Z["IC"], Z["KAR"], 0.03) + dongu("buzdolabi_motor_dongu", Z["KAR"], Z["S3_01"], 0.06) + dongu("buzdolabi_motor_dongu", Z["S3_01"], Z["TABANCA"], 0.03)
SFX += [E(Z["YASLI"] - 0.02, "buzdolabi_tik", 0.2), E(Z["BUZ"], "ece_adim_tahta", 0.3, sure=1.2),
        E(Z["FAZLA"] + 0.3, "boyun_citirti_kisik", 0.06), E(Z["AC"] + 0.05, "buzdolabi_kapak", 0.3),
        E(Z["SISE"] - 0.2, "sise_alma", 0.3), E(Z["SISE"] + 0.4, "sise_kum_girdap", 0.12), E(Z["SISE"] + 2.55, "yutkunma", 0.3),
        E(Z["KAR"] - 0.3, "radyo_cizirti_kisilma", 0.05), E(Z["AMP"], "ampul_sonme", 0.25), E(Z["AMP"] + 0.55, "ampul_yanma_tik", 0.22)]
for a0, d0 in SON_KAR:
    SFX += [E(Z["KAR"] + a0, "ampul_sonme", 0.22), E(Z["KAR"] + a0 + d0, "ampul_yanma_tik", 0.25)]
for _a, _d in SON_KAR:
    SFX += [E(Z["KAR"] + _a + 0.1, "boyun_uzama_gerilme", 0.28), E(Z["KAR"] + _a + _d - 0.12, "boyun_citirti_kisik", 0.35)]
SFX += [E(Z["KAR"] - 0.2, "parca_sonu_drone", 0.22, sure=R3(Z["S3_01"] - Z["KAR"] + 0.4)),
        E(Z["NORMAL"] + 0.62, "sise_acma_piss", 0.3), E(Z["NORMAL"] + 1.15, "sise_tezgah_tok", 0.3),
        E(Z["TAK"], "depo_takirti", 0.3), E(Z["PAT"], "cuce_sira_tik", 0.25), E(Z["PAT"] + 1.05, "b13_kapi_gicirti", 0.4, d="efekt"),
        E(Z["PAT"] - 0.3, "parca_sonu_drone", 0.14, sure=R3(Z["DEPO"] - Z["PAT"] + 0.6))]
SFX += dongu("depo_ortam", Z["DEPO"], Z["TABANCA"], 0.03) + dongu("depo_ortam", Z["BAM"] + 0.5, SON, 0.03)
SFX += [E(Z["DEPO"] + 2.1, "depo_damla", 0.2), E(Z["GOLGE"] - 0.9, "cuce_adim_dongu", 0.15, sure=R3(Z["ESIK"] - Z["GOLGE"] + 0.9), zarf=[[0, 0.5], [3, 1], [R3(Z["ESIK"] - Z["GOLGE"] + 0.9), 2.3]]),
        E(Z["LIDER"] + 0.4, "cuce_egilme_gicirti", 0.1), E(Z["LIDER"] + 1.6, "cuce_egilme_gicirti", 0.1),
        E(Z["TABANCA"] + 0.3, "tabanca_cek_klik", 0.3), E(Z["BAM"], "tabanca_bam", 0.7), E(Z["BAM"] + 0.05, "ampul_sallanma", 0.2),
        E(Z["BAM"] + 0.4, "kum_akisi_dongu", 0.1, sure=R3(Z["DUS"] - Z["BAM"])), E(Z["DUS"] + 0.42, "tahta_dusus_tok", 0.4)]
SFX += dongu("kum_akisi_dongu", Z["DUS"] + 0.5, SON, 0.07)
SFX += [E(Z["ANAHTAR"] + 0.6, "anahtar_singirti", 0.3), E(Z["S4_03"] + 2.3, "cuce_sira_tik", 0.3),
        E(Z["DONUS"] + 0.5, "cuce_adim_dongu", 0.15, sure=2.0), E(Z["SONECE"] - 0.4, "parca_sonu_drone", 0.15, sure=R3(SON - Z["SONECE"] + 0.4))]
SFX += dongu("ampul_vizilti_dongu", Z["BAM"] + 0.5, SON, 0.03)


def ek(t0):
    return {"kind": "sahne2d", "text": [json.dumps({**SAHNE, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


WHO_ID = {"E": ("ece_crop_etek", "ECE"), "S": ("sabri_genc", "SABRİ"), "L": ("lider_cuce724", "LİDER CÜCE")}
TR = {"Der": None, "Schlüssel!": "Anahtar!", "Ins": None, "Lager!": "Depoya!", "JETZT!": "HEMEN!", "Komm!": "Gel!"}

if __name__ == "__main__":
    import sfx_bol
    for x in SFX:
        assert os.path.exists(f"{K}/public/ses/{x['name']}.mp3"), x["name"]
    BAS = {ad: R3(Z[ad] - VF) for ad in LINES}
    SIRA = sorted(BAS, key=BAS.get)
    for a, b in zip(SIRA[:-1], SIRA[1:]):
        assert BAS[a] + DUR[a] <= BAS[b] + 0.01, f"ses bindirmesi: {a} -> {b}"
    kes = [t for t, _ in KURGU] + [R3(BAS[a] + DUR[a] + 0.25) for a in BAS]
    sin = H.vurus_sinirlari([(BAS[a], BAS[a] + DUR[a]) for a in BAS], kes, SON)
    sin = sorted(set(H.fr(x) for x in sin))
    BAS = {a: H.fr(v) for a, v in BAS.items()}
    bl = [(a, b) for a, b in zip(sin[:-1], sin[1:]) if b - a > 0.02]
    BOLUK = sfx_bol.bol(SFX, bl, K)
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: a for a, v in BAS.items()}
    beats, man = [], {}
    for j, (a, b) in enumerate(bl):
        ad = rl.get(a)
        if ad:
            m = {k: v for k, v in MAN[ad].items() if k in ("file", "text", "words", "mouth")}
            m["duration"] = DUR[ad]
            if ad == "S4_03":   # Almanca: altyazı Türkçe (kelime zamanları korunur)
                ws, bas_ = [], None
                for w in MAN[ad]["words"]:
                    if TR[w["w"]] is None:
                        bas_ = w["start"]
                        continue
                    ws.append({"w": TR[w["w"]], "start": bas_ if bas_ is not None else w["start"], "end": w["end"]})
                    bas_ = None
                m["words"] = ws
                m["text"] = " ".join(w["w"] for w in ws)
            who, label = WHO_ID[WHO[ad]]
            bb = {"type": "line", "who": who, "text": m["text"], "emotion": "notr", "gapAfter": round((b - a) - m["duration"], 4), "ekle": ek(a), "label": label,
                  "sozBekle": True, "cumleBol": True, "cumleTek": True}
            if ad == "S2_07":
                bb["altyaziYok"] = True
            man[f"i_{j + 1:02d}"] = m
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek(a)}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "aksam", "title": "Cin Bakkal", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    epj = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 16, "title": "Bölüm 16 · Parça 2", "endCard": False, "scenes": [sah]}
    json.dump(epj, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"toplam {SON} sn; vuruş {len(beats)}; boyut {os.path.getsize(f'{K}/public/episodes/{EP}.json') // 1024} KB")
    print({k: v for k, v in Z.items()})
    for nm, q_, ww in (("ED", ed, EDW), ("E", e, EW), ("S", s, SW_)):
        for (t0, x0, z0), (t1, x1, z1) in zip(ww[:-1], ww[1:]):
            if t1 - t0 < 1e-6 or (x0 == x1 and z0 == z1):
                continue
            v = math.hypot(x1 - x0, z1 - z0) / (t1 - t0)
            orta = (t0 + t1) / 2
            tur = "yürüyüş" if any(a0 <= orta <= a1 for a0, a1 in q_.get("yuru", [])) else "KAYMA"
            print(f"{nm} {tur} {t0:.2f}-{t1:.2f}: {v:.2f} m/sn" + ("  UYARI" if tur == "KAYMA" or not 0.35 < v < 0.95 else ""))


# ---------------------------------------------------------------- KADRAJ DENETİMİ (python3 b17_p2.py --kadraj): her çekimde kim nerede
def _ara(ks, t):
    ks = sorted(ks, key=lambda r: r[0])
    if t <= ks[0][0]:
        return ks[0][1:]
    for a, b in zip(ks[:-1], ks[1:]):
        if a[0] <= t <= b[0]:
            u = (t - a[0]) / max(1e-9, b[0] - a[0])
            return [x + (y - x) * u if isinstance(x, (int, float)) else x for x, y in zip(a[1:], b[1:])]
    return ks[-1][1:]


def proj(k, X, Y, Zz):
    x, y, z, yaw, pit, _r, fov = k
    cy, sy, cp, sp = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)), math.cos(math.radians(pit)), math.sin(math.radians(pit))
    d = (X - x, Y - y, Zz - z)
    fw = (-sy * cp, sp, -cy * cp)
    rt = (cy, 0, -sy)
    up = (sy * sp, cp, cy * sp)
    dz = sum(a * b for a, b in zip(d, fw))
    if dz < 0.05:
        return None
    F = 960 / math.tan(math.radians(fov / 2))
    return (540 + F * sum(a * b for a, b in zip(d, rt)) / dz, 960 - F * sum(a * b for a, b in zip(d, up)) / dz)


def kadraj():
    son = [t for t, _ in KURGU][1:] + [SON]
    for (t0, ad), t1 in zip(KURGU, son):
        P = PLAN[ad]
        for t in (t0 + 0.05, (t0 + t1) / 2):
            k = _ara(P["kam"], t)
            satir = []
            for ks in KISILER:
                if ks.get("set") != P["set"] or ("kisiler" in P and ks["ad"] not in P["kisiler"]) or ks.get("yansima"):
                    continue
                x_, z_ = _ara(ks["w"], t)
                tb = _ara(ks.get("taban", [[0, 0]]), t)[0]
                a = proj(k, x_, tb, z_)
                b = proj(k, x_, tb + ks["boy"] * 0.93, z_)
                if not a or not b:
                    satir.append(f"{ks['ad']}:arkada")
                    continue
                gor = -100 < b[0] < 1180 and -100 < b[1] < 1950
                satir.append(f"{ks['ad']}:baş({b[0]:.0f},{b[1]:.0f}) ayak({a[0]:.0f},{a[1]:.0f}) boy{a[1] - b[1]:.0f}" + ("" if gor else " DIŞARIDA"))
            print(f"{ad:5s} {t:6.2f} fov{k[6]:5.1f} " + " | ".join(satir))


if "--kadraj" in sys.argv:
    kadraj()
