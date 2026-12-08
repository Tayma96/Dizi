"""7/24 Bölüm 16 (dosyalar 724-17-*) PARÇA 1 — bölüm üreteci. Görüntü yönetmeni, 7 Aralık 2026.
Motor: src/studio/engine/fps17.tsx ("sahne3d": Hamam3D / Sokak80 / HavuzOdasi + 2D rig karakterler + GERİ SARMA + kesmesiz set geçişi).
Metin/replikler: docs/diziler/724/b16-senaryo.md + b16-p1-plan.md (aynen). Sesler: public/voice/724-17-ses (ses yönetmeni; süreler buradan).

İKİ ZAMAN: r = kurgu zamanı (vuruş), T = hikâye zamanı. Açılışta (r 0–1,25) T = KAP − 0,15 + r (keseleyenin kapanması başlar),
r 1,25–1,85 GERİ SARMA (T hızla geri akar), r ≥ 1,85'te T = r (hikâye baştan, ses zinciri r'de).
Dünya (metre): göbek taşı merkezde (r 1,55, h 0,45); halvet x −2,5..0,5, z 4,2..7,1 (kapısı x −1,0); çıkış kapısı x 1,6 (z 4,2 duvarı).
yaw 0 = −z'ye bakış, + = sola. govdeYon aynı kural.
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

EP = "724-17"
R3 = H.R3
A = H.anahtar
VF = 0.08
MAN = json.load(open(f"{K}/public/voice/724-17-ses/manifest.json"))
DUR = {k: v["duration"] for k, v in MAN.items()}
SOZ = {k: min(v["duration"], v["words"][-1]["end"] + 0.05) for k, v in MAN.items()}
SOZ["B_01"] = DUR["B_01"] - 0.2      # kelime zamanları tahmini; uzun duraklı replikler dosya süresiyle zincirlenir
SOZ["S_01"] = DUR["S_01"] - 0.1
SOZ["E_01"] = MAN["E_01"]["words"][-1]["end"] + 0.05

# ---------------------------------------------------------------- ZAMAN ZİNCİRİ (r; r ≥ 1,85'te r = T)
Z = {}
Z["K_01"] = 0.05
Z["OPEN2"] = 0.55
Z["GERI"] = 1.25
Z["HV"] = 1.85            # beyaz açılır: B15'in son karesi (havuz)
Z["BUHAR"] = 2.25         # buhar yükselir, altında set değişir
Z["UYAN"] = 2.8
Z["GOZ"] = 2.88
Z["E_01"] = 2.98          # su öksürüğü
# B16 P1 v2 (kullanıcı, 8 Ara): "her şey oldu bittiye geliyor" -> 4 sn kuralı kaldırıldı; vuruşlar arasında nefes/tepki payı
Z["TOKP"] = R3(Z["E_01"] + SOZ["E_01"] + 0.45)   # yan alçak plan: doğrulma (önce bir an yatar, gözler odaksız)
Z["TOK"] = R3(Z["TOKP"] + 0.35)
Z["E_02"] = R3(Z["TOK"] + 0.55)
Z["KAN"] = R3(Z["E_02"] + DUR["E_02"] + 0.25)
Z["E_03"] = R3(Z["KAN"] + 0.7)                    # parmaklara bakar, sonra konuşur
Z["KALK"] = R3(Z["E_03"] + DUR["E_03"] + 0.7)
Z["Y_01"] = R3(Z["KALK"] + 0.6)
Z["YUR1"] = R3(Z["KALK"] + 1.3)                   # yavaş kalkar, dengesini bulur
Z["KAPI"] = R3(Z["KALK"] + 1.6)                   # yandan takip: kapıya yürür
Z["IT"] = R3(Z["YUR1"] + 3.1)                     # kapıyı iter
Z["SALON"] = R3(Z["IT"] + 0.25)
Z["TAS1"] = R3(Z["SALON"] + 0.6)
Z["E_04"] = R3(Z["SALON"] + 2.3)                  # hamam ilk kez görülür: seyirci de bakınsın
Z["ESIK"] = R3(Z["E_04"] + 0.35)
Z["DON1"] = R3(Z["E_04"] + DUR["E_04"] + 0.5)     # kese donar (ses)
KAP = R3(Z["DON1"] + 0.12)                        # keseleyen döner, kapanmaya başlar (açılışta görülen an)
Z["CUT1"] = Z["DON1"]                             # tas amca gözünü açar
Z["CUT2"] = R3(Z["CUT1"] + 0.9)                   # yatan başını çevirir
Z["CUT3"] = R3(Z["CUT2"] + 0.85)                  # musluk kapanır
Z["SESSIZ"] = R3(Z["CUT3"] + 0.8)
Z["BAKIS"] = R3(Z["SESSIZ"] + 2.2)                # utanç verici sessizlik tutulur
Z["K_02"] = R3(Z["BAKIS"] + 0.8)
Z["REAK"] = R3(Z["K_02"] + DUR["K_02"] + 0.1)
Z["E_05"] = R3(Z["REAK"] + 1.6)                   # Ece'nin boş bakışı tutulur
Z["TAS2"] = R3(Z["E_05"] + DUR["E_05"] + 0.4)
Z["E_06"] = R3(Z["TAS2"] + 1.0)
Z["BUMP"] = R3(Z["E_06"] + 4.0)                   # gözü kapalı, ufak adımlarla ilerler; dizi taşın kenarına çarpar
Z["SLAP"] = R3(Z["BUMP"] + 1.2)                   # tutunacak yer arar: eli yavaşça iner -> ıslak göbek
Z["Y_02"] = R3(Z["SLAP"] + 0.4)
Z["PEEK"] = R3(Z["Y_02"] + DUR["Y_02"] + 0.25)    # parmak arasından bakar
Z["E_07"] = R3(Z["PEEK"] + 0.6)
Z["KAC"] = R3(Z["E_07"] + 0.9)
Z["KUT"] = R3(Z["KAC"] + 1.75)
Z["K_03"] = R3(Z["KUT"] + 0.5)
Z["TAS3"] = R3(Z["K_03"] + DUR["K_03"] + 0.4)
Z["SOKAK"] = R3(Z["TAS3"] + 2.0)
Z["BAM"] = R3(Z["SOKAK"] + 0.15)
Z["E_08"] = R3(Z["SOKAK"] + 2.0)
Z["PAN"] = R3(Z["E_08"] + DUR["E_08"] + 0.4)
Z["C_01"] = R3(Z["PAN"] + 3.6)
Z["E_09"] = R3(Z["PAN"] + 5.0)
Z["B_01"] = R3(Z["E_09"] + DUR["E_09"] + 0.6)
Z["T_01"] = R3(Z["B_01"] + SOZ["B_01"] + 0.6)
Z["G_01"] = R3(Z["T_01"] + DUR["T_01"] + 0.3)
Z["E_10"] = R3(Z["G_01"] + DUR["G_01"] + 0.7)
Z["S_01"] = R3(Z["E_10"] + DUR["E_10"] + 0.5)
Z["ARA"] = R3(Z["S_01"] + SOZ["S_01"] + 0.7)     # K1: telefonu arar
Z["AVUC"] = R3(Z["ARA"] + 1.4)
Z["YUTKUN"] = R3(Z["AVUC"] + 1.5)
SON = R3(Z["YUTKUN"] + 2.2)

LINES = [(a, a) for a in ["K_01", "E_01", "E_02", "E_03", "Y_01", "E_04", "K_02", "E_05", "E_06", "Y_02", "E_07", "K_03", "E_08", "C_01",
                          "E_09", "B_01", "T_01", "G_01", "E_10", "S_01"]]
kam = H.kam3
cer = H.cer3


def K2(t, *v):
    return [R3(t), *v]


KURGU, PLAN = [], {}


def plan(ad, t, **kw):
    KURGU.append([R3(t), ad])
    kw.setdefault("set", "hamam")
    PLAN[ad] = kw


# ---------------------------------------------------------------- YERLER
EL0 = (-0.85, 6.35)        # Ece halvette (kalça); yüzü −z'ye (kapıya), sırtı kurnaya
EKAP = (-1.0, 4.65)        # halvet kapısının önü
EES = (-0.95, 3.85)        # salon eşiği
ETOK = (0.1, 1.5)        # göbeğe dokunduğu yer
ECIK = (1.6, 4.05)         # çıkış kapısı önü
KW = (0.85, -0.35)         # keseleyen (taşta diz çökmüş)
YW = (0.05, 0.9)           # yatan (kalça; baş −x'e)
SW = (-3.5, -0.85)         # tas amca (yerde, kurna 0 sağında)
YON_K = H.govde_yon(KW, EES)
YON_S = 190.0

# ---------------------------------------------------------------- ECE (3D)
e = H.karakter("ece_crop_etek", mk=H.MK_ECE, islak=[[0, 1.0], [Z["SOKAK"], 1.0], [SON, 0.8]])
EW = [[0, *EL0], [Z["YUR1"], *EL0]]
A(e, "govdeYon", 0, 0)
# yatıyor -> TOK'ta doğrulur (yerde oturuş) -> kurnaya tutunup kalkar
A(e, "egil", 0, -38); A(e, "egil", Z["TOKP"] + 0.05, -38); A(e, "egil", Z["TOK"] - 0.04, -6); A(e, "egil", Z["TOK"] + 0.05, -12)   # sırtüstüden doğrulur, başı kurnaya
A(e, "yerOtur", 0, 1); A(e, "yerOtur", Z["KALK"] + 0.1, 1); A(e, "yerOtur", Z["KALK"] + 0.75, 0)
A(e, "duygu", 0, "baygin"); A(e, "duygu", Z["GOZ"], "dehset"); A(e, "duygu", Z["TOK"], "aci"); A(e, "duygu", Z["KAN"] + 0.2, "korkmus")
A(e, "duygu", Z["KALK"] + 0.4, "supheli"); A(e, "duygu", Z["SALON"] + 0.4, "dusunceli"); A(e, "duygu", Z["REAK"], "yorgun")
A(e, "duygu", Z["E_05"] + 0.1, "yorgun"); A(e, "duygu", Z["E_05"] + DUR["E_05"] * 0.75, "alayci"); A(e, "duygu", Z["E_06"] - 0.1, "mahcup")
A(e, "duygu", Z["KAC"], "korkmus")
A(e, "goz", 0, 1); A(e, "goz", Z["GOZ"], 1); A(e, "goz", Z["GOZ"] + 0.1, 0)
A(e, "goz", Z["TOK"], 0); A(e, "goz", Z["TOK"] + 0.04, 1); A(e, "goz", Z["TOK"] + 0.5, 1); A(e, "goz", Z["TOK"] + 0.7, 0.35)
A(e, "goz", Z["REAK"] + 0.35, 0.35); A(e, "goz", Z["REAK"] + 0.5, 1); A(e, "goz", Z["REAK"] + 0.75, 0.3)   # tek, yavaş kırpma
A(e, "goz", Z["E_05"], 0)
# eller: TOK -> iki el başın arka-yanında; KAN -> parmaklar göze; kalkış -> sol el ensede
GEV_L, GEV_R = [-128, -436], [128, -436]
A(e, "elL", 0, -250, -470); A(e, "elR", 0, 260, -455)
A(e, "elL", Z["TOK"] + 0.05, -230, -520); A(e, "elR", Z["TOK"] + 0.05, 240, -520)
H.jest(e, "elL", Z["TOK"] + 0.1, [-230, -520], [-105, -800], sure=0.22, hazirlik=0.0)
H.jest(e, "elR", Z["TOK"] + 0.14, [240, -520], [100, -815], sure=0.22, hazirlik=0.0)
A(e, "elPozL", Z["TOK"], "tut"); A(e, "elPozR", Z["TOK"], "tut")
A(e, "elR", Z["KAN"] - 0.1, 100, -815); A(e, "elR", Z["KAN"] + 0.2, 70, -640)
A(e, "elL", Z["KALK"], -105, -800); A(e, "elL", Z["KALK"] + 0.25, -70, -770)          # sol el ense/başın yanı
A(e, "elR", Z["KALK"], 70, -640); A(e, "elR", Z["KALK"] + 0.3, 250, -560); A(e, "elR", Z["KALK"] + 0.8, *GEV_R)   # kurnaya dayanıp kalkar
A(e, "elPozR", Z["KALK"] + 0.8, "rahat")
A(e, "tilt", 0, -9); A(e, "tilt", Z["GOZ"], -9); A(e, "tilt", Z["GOZ"] + 0.15, 4); A(e, "tilt", Z["E_01"] + 0.2, -3); A(e, "tilt", Z["E_01"] + 0.6, 3)
A(e, "egil", Z["TOK"] + 0.12, -4); A(e, "egil", Z["TOK"] + 0.45, 14); A(e, "egil", Z["E_02"] + 1.4, 8); A(e, "egil", Z["E_02"] + 2.2, 13)  # öne kapanır, sallanır
for dt, v in ((0.5, -3), (1.2, 4), (1.9, -2), (2.5, 3)):
    A(e, "tilt", Z["E_02"] + dt, v)
for dt, (x, y) in ((0.7, (112, -800)), (1.4, (96, -822)), (2.1, (108, -806))):
    A(e, "elR", Z["E_02"] + dt, x, y)
for dt, (x, y) in ((0.9, (-116, -790)), (1.7, (-100, -812))):
    A(e, "elL", Z["E_02"] + dt, x, y)
A(e, "egil", Z["KALK"] + 0.2, 6); A(e, "egil", Z["KALK"] + 0.8, 0)
# sendeleme (azalarak): kalkış, eşik
for t0, g in ((Z["KALK"] + 0.75, 1.0), (Z["SALON"] + 0.1, 0.6)):
    A(e, "sendeleK", t0, 0); A(e, "sendeleK", t0 + 0.35 * g + 0.2, 0.5 * g); A(e, "sendeleK", t0 + 0.9, 0)
# kapıya yürüyüş, kapıyı itme (sağ el ileri), eşiğe adım
EW += [[R3(Z["YUR1"] + 0.3), EL0[0] - 0.02, EL0[1] - 0.2], [R3(Z["IT"] - 0.05), *EKAP], [R3(Z["E_04"] - 1.0), *EKAP], [R3(Z["ESIK"]), *EES]]
A(e, "yuru", Z["YUR1"], Z["IT"] - 0.05) if False else None
e["yuru"] = [[R3(Z["YUR1"]), R3(Z["IT"] - 0.05)], [R3(Z["E_04"] - 1.0), R3(Z["ESIK"])]]
H.jest(e, "elR", Z["IT"] - 0.3, GEV_R, [150, -640], sure=0.25)
A(e, "elPozR", Z["IT"] - 0.3, "acik"); A(e, "elPozR", Z["IT"] + 0.6, "rahat"); A(e, "elR", Z["IT"] + 0.6, *GEV_R)
A(e, "elL", Z["YUR1"] + 0.1, -70, -770); A(e, "elL", Z["YUR1"] + 0.5, *GEV_L); A(e, "elL", Z["IT"] + 0.6, *GEV_L)
H.jest(e, "elL", Z["E_04"] - 0.2, GEV_L, [-70, -770], sure=0.3)
A(e, "elPozL", Z["YUR1"] + 0.5, "rahat"); A(e, "elPozL", Z["E_04"] - 0.2, "acik"); A(e, "elPozL", Z["SESSIZ"] + 0.2, "rahat")   # TOK'taki "tut" yumruğu sonradan sarkan elde kalmasın
# eşikte: el ensede kalır; "Hamam mı bu" gözler odaksız
A(e, "bak", 0, 0, 0.2, 0); A(e, "bak", Z["KALK"] + 0.5, 0, 0.1, 0)
H.don(e, Z["Y_01"] + 0.3, (0, 0.1, 0), (-0.25, 0.05, -0.1))           # kapının ardından ses: önce göz sonra baş
A(e, "bak", Z["YUR1"], 0, 0.05, 0)
A(e, "bak", Z["SALON"] + 0.3, -0.15, 0.0, 0.0); A(e, "bak", Z["E_04"], 0.15, -0.05, 0.05)
A(e, "bak", Z["E_04"] + 0.5, -0.1, 0.35, -0.05); A(e, "bak", Z["E_04"] + 0.95, -0.1, 0.35, -0.05); A(e, "bak", Z["E_04"] + 1.3, 0.3, 0.05, 0.15)
# sessizlik: omuzlar kalkar (sırtı görünür) -> keseleyene bakar
A(e, "omuzDus", Z["SESSIZ"], 0); A(e, "omuzDus", Z["SESSIZ"] + 0.9, -0.8); A(e, "omuzDus", Z["REAK"], 0)
A(e, "bak", Z["SESSIZ"], 0.2, 0.0, 0.08); A(e, "bak", Z["SESSIZ"] + 0.9, -0.2, 0.0, -0.08); A(e, "bak", Z["SESSIZ"] + 1.5, -0.2, 0.0, -0.08); A(e, "bak", Z["SESSIZ"] + 2.0, 0.25, 0.05, 0.1); A(e, "bak", Z["K_02"], 0.25, 0.05, 0.1)
A(e, "bak", Z["E_05"], 0.0, 0.85, 0.0)      # fil gözüne
# REAK: "kadınlar günü" cevabına gövdesi keseleyene yarım döner (3/4), eli bacağına "pat" diye düşer, baş yana
YK_E = H.govde_yon(EES, KW)
A(e, "govdeYon", Z["REAK"] - 0.2, 0); A(e, "govdeYon", Z["REAK"] + 0.25, YK_E * 0.6); A(e, "govdeYon", Z["E_06"] - 0.45, YK_E * 0.6); A(e, "govdeYon", Z["E_06"] - 0.1, 0)
H.jest(e, "elL", Z["REAK"] + 0.05, GEV_L, [-150, -560], sure=0.2); A(e, "elL", Z["REAK"] + 0.45, -132, -440)
A(e, "tilt", Z["REAK"], 0); A(e, "tilt", Z["REAK"] + 0.35, -5); A(e, "tilt", Z["E_05"] + 0.3, 0)
# "daha korkunç bi hikaye...": başını geri atar, eliyle yüzünü aşağı sıvazlar, el bele; sonda avucuyla salonu gösterir, göz ucuyla keseleyene
H.jest(e, "elR", Z["E_05"] + 0.25, GEV_R, [70, -840], sure=0.35); A(e, "elPozR", Z["E_05"] + 0.25, "acik")
A(e, "elR", Z["E_05"] + 1.1, 70, -840); A(e, "elR", Z["E_05"] + 1.6, 90, -690); A(e, "elR", Z["E_05"] + 2.0, *H.BEL_R); A(e, "elPozR", Z["E_05"] + 2.0, "rahat")
A(e, "dirsekDisR", 0, 0); A(e, "dirsekDisR", Z["E_05"] + 1.7, 0); A(e, "dirsekDisR", Z["E_05"] + 2.0, 0.75); A(e, "dirsekDisR", Z["E_06"] - 0.35, 0.75); A(e, "dirsekDisR", Z["E_06"] - 0.15, 0)
A(e, "egil", Z["E_05"], 0); A(e, "egil", Z["E_05"] + 0.3, -5); A(e, "egil", Z["E_05"] + 1.4, -5); A(e, "egil", Z["E_05"] + 1.8, 2); A(e, "egil", Z["E_06"] - 0.2, 0)
A(e, "bak", Z["E_05"] + 1.5, 0.0, 0.05, 0.0); A(e, "bak", Z["E_05"] + DUR["E_05"] * 0.75, 0.25, 0.05, 0.12)
H.jest(e, "elL", Z["E_05"] + DUR["E_05"] * 0.7, GEV_L, [-190, -600], sure=0.3); A(e, "elPozL", Z["E_05"] + DUR["E_05"] * 0.7, "acik")
A(e, "elL", Z["E_05"] + DUR["E_05"] + 0.3, *GEV_L); A(e, "elPozL", Z["E_05"] + DUR["E_05"] + 0.3, "rahat")
A(e, "elL", Z["E_04"] + 1.2, -70, -770); A(e, "elL", Z["SESSIZ"] + 0.2, *GEV_L)
# "pardon": SOL el gözlerde, SAĞ kol ileri yoklar (göbek kamerası sağdan: dokunan el kameraya dönük taraf olmalı); kör adımlar
A(e, "elR", Z["E_06"] - 0.3, *GEV_R); A(e, "elL", Z["E_06"] - 0.3, *GEV_L)
H.jest(e, "elL", Z["E_06"] - 0.25, GEV_L, [-35, -790], sure=0.2)
A(e, "elPozL", Z["E_06"] - 0.25, "acik")
H.jest(e, "elR", Z["E_06"] - 0.1, GEV_R, [170, -600], sure=0.3)
A(e, "elPozR", Z["E_06"] - 0.1, "acik")
NADIM = int((Z["BUMP"] - Z["E_06"] - 0.3) / 0.62)
for i in range(NADIM):                                  # kör yoklama: el her adımda biraz farklı yerde, kararsız
    t = Z["E_06"] + 0.3 + 0.62 * i
    A(e, "elR", t, 168 + 16 * (i % 2), -605 + 22 * ((i + 1) % 2))
A(e, "bak", Z["E_06"], 0.0, 0.05, 0.0); A(e, "bak", Z["E_06"] + 1.6, 0.12, 0.02, 0.05); A(e, "bak", Z["E_06"] + 2.8, -0.08, 0.04, -0.03)   # gözü kapalı, kulağıyla yön arar
EW += [[R3(Z["E_06"] - 0.4), *EES], [R3(Z["BUMP"]), *ETOK]]
e["yuru"].append([R3(Z["E_06"] - 0.4), R3(Z["BUMP"])])
# çarpma: dizi taşın kenarına -> küçük geri sekme, duraklar
A(e, "egil", Z["BUMP"] - 0.05, 0); A(e, "egil", Z["BUMP"] + 0.08, -5); A(e, "egil", Z["BUMP"] + 0.45, 1); A(e, "egil", Z["BUMP"] + 0.7, 0)
A(e, "sendeleK", Z["BUMP"], 0); A(e, "sendeleK", Z["BUMP"] + 0.12, 0.35); A(e, "sendeleK", Z["BUMP"] + 0.6, 0)
A(e, "duygu", Z["BUMP"] + 0.05, "saskin"); A(e, "duygu", Z["SLAP"] - 0.5, "mahcup")
# el yavaşça iner, tutunacak yer arar (iki kez durur), ıslak yüzeye konar, sonra bir kez "pat"
A(e, "elR", Z["BUMP"] + 0.3, 180, -585); A(e, "elR", Z["BUMP"] + 0.65, 196, -548); A(e, "elR", Z["BUMP"] + 0.85, 198, -545)
A(e, "elR", Z["SLAP"] - 0.25, 224, -482); A(e, "elR", Z["SLAP"] - 0.12, 222, -500); A(e, "elR", Z["SLAP"], 225, -480)
A(e, "egil", Z["SLAP"] - 0.45, 3); A(e, "egil", Z["SLAP"] - 0.2, 6); A(e, "egil", Z["SLAP"] + 0.3, 6)
A(e, "tilt", Z["SLAP"] - 0.2, 0); A(e, "tilt", Z["SLAP"] + 0.15, 6); A(e, "tilt", Z["PEEK"], 6); A(e, "tilt", Z["PEEK"] + 0.4, 0)   # "bu ne?" başı yana
# "Hoop!" -> el donar; sol el gözden yavaşça kayar (parmak arası), aşağı bakar -> geri çekilir, eli silkeler
A(e, "elR", Z["PEEK"] + 0.05, 225, -480)
H.jest(e, "elR", Z["PEEK"] + 0.55, [225, -480], [210, -660], sure=0.2, hazirlik=0.0)
for i in range(3):
    A(e, "elR", Z["E_07"] + 0.15 + 0.13 * i, 215 + 25 * (i % 2), -650 + 30 * (i % 2))
A(e, "elL", Z["PEEK"], -35, -790); A(e, "elL", Z["PEEK"] + 0.3, -42, -748); A(e, "elL", Z["PEEK"] + 0.6, -50, -740); A(e, "elL", Z["E_07"] + 0.25, -120, -560)
A(e, "elPozL", Z["E_07"] + 0.25, "rahat")
A(e, "bak", Z["PEEK"] + 0.1, 0.05, -0.35, 0.02); A(e, "bak", Z["PEEK"] + 0.4, 0.1, -0.6, 0.05)
A(e, "duygu", Z["PEEK"] + 0.35, "igrenmis")
A(e, "egil", Z["PEEK"] + 0.55, 6); A(e, "egil", Z["PEEK"] + 0.75, -4); A(e, "egil", Z["E_07"] + 0.6, 0)
# kaçış (koşu) -> çıkış kapısı
A(e, "elL", Z["KAC"], *GEV_L); A(e, "elR", Z["KAC"], *GEV_R); A(e, "elPozL", Z["KAC"], "rahat"); A(e, "elPozR", Z["KAC"], "rahat")
EW += [[R3(Z["KAC"]), *ETOK], [R3(Z["KUT"] - 0.45), *ECIK], [R3(Z["KUT"] - 0.1), ECIK[0], ECIK[1] + 0.7]]
e["kos"] = [[R3(Z["KAC"]), R3(Z["KUT"] - 0.1)]]
A(e, "govdeYon", Z["E_06"], 0); A(e, "govdeYon", Z["SLAP"] - 0.2, 8)
A(e, "govdeYon", Z["KAC"] - 0.1, 8); A(e, "govdeYon", Z["KAC"] + 0.25, H.govde_yon(ETOK, ECIK))
A(e, "govdeYon", Z["KUT"] - 0.45, H.govde_yon(ETOK, ECIK)); A(e, "govdeYon", Z["KUT"] - 0.3, 180)
EGOR = [[0, 1], [R3(Z["KUT"] - 0.08), 1], [R3(Z["KUT"] - 0.05), 0]]

# ---------------------------------------------------------------- ECE (sokak: aynı karakter, ayrı kişi; set sokak)
SE0 = (0.0, 5.3)
SE1 = (0.15, 4.25)
SE2 = (0.2, 3.85)
SE3 = (2.85, 3.95)        # bakkalın önü
o = H.karakter("ece_crop_etek", mk=H.MK_ECE, islak=[[0, 0.95], [SON, 0.8]])
OW = [[0, *SE0], [R3(Z["BAM"]), *SE0], [R3(Z["BAM"] + 0.45), *SE1], [R3(Z["BAM"] + 1.15), *SE2]]
o["kos"] = [[R3(Z["BAM"]), R3(Z["BAM"] + 0.45)]]
o["yuru"] = [[R3(Z["BAM"] + 0.45), R3(Z["BAM"] + 1.15)]]
A(o, "govdeYon", 0, 0)
for t0 in (Z["BAM"] + 0.5,):
    A(o, "sendeleK", t0, 0); A(o, "sendeleK", t0 + 0.35, 0.45); A(o, "sendeleK", t0 + 0.85, 0)
# E_08 sinir gülüşü: ağız konuşur/güler ama gözler KORKAR (mutlu yüz değil); E_09 inanmazlık = şok
A(o, "duygu", 0, "korkmus"); A(o, "duygu", Z["E_08"] - 0.1, "saskin"); A(o, "duygu", Z["E_08"] + DUR["E_08"] * 0.6, "korkmus"); A(o, "duygu", Z["E_09"] - 0.1, "dehset")
A(o, "gozKis", 0, 0, 0); A(o, "gozKis", Z["BAM"] + 0.3, 0.6, 0.6); A(o, "gozKis", Z["E_08"] - 0.15, 0, 0); A(o, "gozKis", Z["E_09"], 0, 0)
A(o, "elL", 0, *GEV_L); A(o, "elR", 0, -45, -790); A(o, "elPozR", 0, "rahat")                  # parmak uçları şakakta
A(o, "elR", Z["BAM"] + 0.2, 100, -790); A(o, "elR", Z["BAM"] + 1.2, 98, -800); A(o, "elR", Z["E_08"] - 0.3, 98, -800)
H.jest(o, "elR", Z["E_08"] - 0.25, [98, -800], list(GEV_R), sure=0.35)   # başı bırakır, sokağa bakar
# "Şaka yapıyosuunn": inanmazlık: iki avuç yukarı açılır, baş iki yana, yarım adım geri yaslanır (donuk penguen duruşu yerine)
H.jest(o, "elR", Z["E_09"] + 0.15, list(GEV_R), [205, -610], sure=0.3); A(o, "elPozR", Z["E_09"] + 0.15, "acik")
H.jest(o, "elL", Z["E_09"] + 0.25, list(GEV_L), [-205, -610], sure=0.3); A(o, "elPozL", Z["E_09"] + 0.25, "acik")
for k_, v_ in enumerate((-5, 5, -4)):
    A(o, "tilt", Z["E_09"] + 0.4 + 0.25 * k_, v_)
A(o, "tilt", Z["E_09"] + 1.3, 0); A(o, "egil", Z["E_09"], 0); A(o, "egil", Z["E_09"] + 0.4, -5); A(o, "egil", Z["B_01"] - 0.2, 0)
A(o, "elR", Z["B_01"] - 0.45, 205, -610); A(o, "elR", Z["B_01"] - 0.1, *GEV_R); A(o, "elL", Z["B_01"] - 0.45, -205, -610); A(o, "elL", Z["B_01"] - 0.1, *GEV_L)
A(o, "elPozR", Z["B_01"] - 0.1, "rahat"); A(o, "elPozL", Z["B_01"] - 0.1, "rahat")
A(o, "nefes", 0, 1.8); A(o, "nefes", Z["E_09"], 1.0)
A(o, "bak", 0, 0, 0.1, 0); A(o, "bak", Z["E_08"], 0.1, 0.05, 0.03)
# "nereye düştük lan öyle": paranoyak tarama: göz sola, sağa, tabelalara; baş gözü izler; ağırlık bir ayaktan ötekine
A(o, "bak", Z["E_08"] + 0.7, -0.45, 0.1, -0.2); A(o, "bak", Z["E_08"] + 1.3, -0.45, 0.1, -0.2); A(o, "bak", Z["E_08"] + 1.7, 0.45, 0.2, 0.22); A(o, "bak", Z["E_08"] + 2.3, 0.4, 0.25, 0.2)
A(o, "govdeYon", Z["E_08"] + 0.6, -12); A(o, "govdeYon", Z["E_08"] + 1.6, 14); A(o, "govdeYon", Z["PAN"], 0)
# yaşlı bey (sağdan gelir): Ece ona döner (göz -> baş -> gövde), utanır, kollarını kavuşturur
BEYW = (1.05, 3.4)
H.don(o, Z["B_01"] - 0.2, (0.1, 0.05, 0.03), (-0.5, 0.05, -0.25), sure=0.35)
A(o, "govdeYon", Z["B_01"] + 0.1, 0); A(o, "govdeYon", Z["B_01"] + 0.6, -70)
A(o, "bak", Z["B_01"] + 0.6, 0.0, 0.1, 0)
A(o, "duygu", Z["B_01"] + 1.6, "utangac")
A(o, "bak", Z["B_01"] + 1.7, 0.05, -0.6, 0.0); A(o, "bak", Z["B_01"] + 2.3, 0.0, 0.1, 0)           # kendine bakar
H.jest(o, "elL", Z["B_01"] + 2.15, GEV_L, [70, -560], sure=0.3)
H.jest(o, "elR", Z["B_01"] + 2.2, GEV_R, [-60, -540], sure=0.3)
o["kolSerbest"] = True
# teyze (soldan): döner, öfke; genç fısıldar: göz -> baş
H.don(o, Z["T_01"] + 0.3, (0, 0.1, 0), (0.55, 0.05, 0.3), sure=0.35)
A(o, "govdeYon", Z["T_01"] + 0.55, -70); A(o, "govdeYon", Z["T_01"] + 1.1, 60)
A(o, "bak", Z["T_01"] + 1.1, 0.0, 0.05, 0)
A(o, "duygu", Z["T_01"] + 2.4, "ofkeli")
A(o, "elL", Z["T_01"] + 2.4, 70, -560); A(o, "elR", Z["T_01"] + 2.4, -60, -540)
A(o, "duygu", Z["G_01"] + 0.6, "soguk")
H.don(o, Z["G_01"] + 0.35, (0, 0.05, 0), (0.35, 0.05, 0.25), sure=0.3)
A(o, "gozKis", Z["G_01"] + 0.5, 0, 0); A(o, "gozKis", Z["G_01"] + 0.8, 0.5, 0.5); A(o, "gozKis", Z["E_10"], 0, 0)
# esnafa döner, bir adım, avuç açık
A(o, "elL", Z["E_10"] - 0.3, 70, -560); A(o, "elR", Z["E_10"] - 0.3, -60, -540)
A(o, "elL", Z["E_10"], *GEV_L); A(o, "elR", Z["E_10"] + 0.1, 170, -560); A(o, "elPozR", Z["E_10"] + 0.1, "acik")
A(o, "duygu", Z["E_10"] - 0.15, "kararli")
A(o, "govdeYon", Z["E_10"] - 0.35, 60); A(o, "govdeYon", Z["E_10"] + 0.1, H.govde_yon(SE2, SE3))
A(o, "bak", Z["E_10"] - 0.3, 0, 0.05, 0)
OW += [[R3(Z["E_10"] - 0.25), *SE2], [R3(Z["E_10"] + 1.3), SE2[0] + 1.0, SE2[1] + 0.02]]
o["yuru"].append([R3(Z["E_10"] - 0.25), R3(Z["E_10"] + 1.3)])
ESN = (3.75, 4.5)
A(o, "govdeYon", Z["E_10"] + 1.1, H.govde_yon((SE2[0] + 1.0, SE2[1]), ESN))
A(o, "duygu", Z["S_01"] + 0.2, "notr"); A(o, "elR", Z["S_01"] + 0.4, *GEV_R); A(o, "elPozR", Z["S_01"] + 0.4, "rahat")
# K1: refleksle telefonu arar (bel, kalça), boş; avucuna bakar; yutkunur
A(o, "elR", Z["ARA"], *GEV_R); A(o, "elR", Z["ARA"] + 0.25, 175, -400); A(o, "elR", Z["ARA"] + 0.5, 185, -360)
A(o, "elL", Z["ARA"] + 0.1, *GEV_L); A(o, "elL", Z["ARA"] + 0.35, -175, -400)
A(o, "elR", Z["ARA"] + 0.75, 60, -560); A(o, "elPozR", Z["ARA"] + 0.75, "acik")
A(o, "bak", Z["ARA"] + 0.1, 0.1, -0.6, 0); A(o, "bak", Z["ARA"] + 0.7, 0.05, -0.45, 0)
A(o, "duygu", Z["ARA"] + 0.3, "saskin"); A(o, "duygu", Z["YUTKUN"] - 0.1, "uzgun")
A(o, "yutkun", Z["YUTKUN"] + 0.25, 0); A(o, "yutkun", Z["YUTKUN"] + 0.45, 1); A(o, "yutkun", Z["YUTKUN"] + 0.8, 0)
OGOR = [[0, 0], [R3(Z["SOKAK"] - 0.01), 0], [R3(Z["SOKAK"]), 1]]

# ---------------------------------------------------------------- AMCALAR
kq = H.karakter("amca_kese", dogal=0, diz=[[0, 1]], kolSerbest=True)
A(kq, "govdeYon", 0, YON_K + 25); A(kq, "govdeYon", KAP, YON_K + 25)
A(kq, "tutR", 0, "kese")
A(kq, "duygu", 0, "mutlu"); A(kq, "goz", 0, 0.45)
# keseleme: sol kol öne uzanık, sağ el (kese) kolun üstünde gider gelir
A(kq, "elL", 0, -170, -560)
tt = 0.0
while tt < Z["DON1"]:
    A(kq, "elR", tt, -60, -575); A(kq, "elR", tt + 0.3, -175, -585)
    tt += 0.6
A(kq, "elR", Z["DON1"], -120, -580)
A(kq, "bak", 0, -0.2, -0.5, 0); A(kq, "bak", Z["DON1"], -0.2, -0.5, 0)
# KAP: başı Ece'ye döner -> "Hıııh" -> kapanma (göğüs + peştamal üstü)
A(kq, "goz", KAP, 0.45); A(kq, "goz", KAP + 0.08, 0)
H.don(kq, KAP, (-0.2, -0.5, 0), (0.05, 0.1, 0.05), sure=0.18)
# (kullanıcı, 8 Ara) çıplakken bir erkeğe yakalanan kadın refleksi: gülümseme YOK; ani irkilme -> kollar hızla
# kapanır (bir kol göğüs, bir el kasık), gövde yana kaçar, omuzlar yukarı-içe büzülür, baş öteye döner, göz ucuyla bakar
A(kq, "duygu", KAP + 0.03, "sok"); A(kq, "duygu", KAP + 0.9, "mahcup")
A(kq, "elL", KAP + 0.06, -170, -560); A(kq, "elL", KAP + 0.24, 62, -578)
A(kq, "elR", KAP + 0.08, -120, -580); A(kq, "elR", KAP + 0.28, -12, -402)
A(kq, "govdeYon", KAP + 0.08, YON_K + 25); A(kq, "govdeYon", KAP + 0.4, YON_K - 38)
A(kq, "omuzDus", KAP + 0.05, 0); A(kq, "omuzDus", KAP + 0.3, -0.95); A(kq, "omuzDus", KAP + 1.6, -0.7)
A(kq, "egil", KAP + 0.1, 0); A(kq, "egil", KAP + 0.38, 11)
A(kq, "tilt", KAP + 0.2, 0); A(kq, "tilt", KAP + 0.45, -9)
A(kq, "bak", KAP + 0.5, -0.45, -0.25, -0.2)              # baş öteye, aşağı
A(kq, "bak", KAP + 1.3, -0.45, -0.25, -0.2); A(kq, "bak", KAP + 1.55, 0.28, -0.1, -0.12)   # göz ucuyla Ece'ye
# bakış: bir kez kaldırır, indirir; replik
A(kq, "bak", Z["BAKIS"], 0.0, -0.3, 0.05); A(kq, "bak", Z["BAKIS"] + 0.12, 0.1, 0.25, 0.05); A(kq, "bak", Z["BAKIS"] + 0.38, 0.1, 0.25, 0.05)
A(kq, "bak", Z["BAKIS"] + 0.5, 0.0, -0.35, 0.03)
A(kq, "duygu", Z["K_02"] - 0.05, "ofkeli"); A(kq, "duygu", Z["K_02"] + 2.35, "alayci"); A(kq, "duygu", Z["REAK"] + 0.9, "mahcup")
# "kadınlar günü (hıh) dündü": alınmış. Kelime zamanları: kadınlar .05-.68, günü .72-1.30, nefes 1.30-2.45, dündü 2.45-3.00
K2T = Z["K_02"]
A(kq, "govdeYon", K2T - 0.3, YON_K - 38); A(kq, "govdeYon", K2T + 0.1, YON_K - 12); A(kq, "govdeYon", K2T + 1.35, YON_K - 12); A(kq, "govdeYon", K2T + 1.65, YON_K - 36); A(kq, "govdeYon", Z["REAK"] + 1.2, YON_K - 18)
A(kq, "bak", K2T - 0.05, 0.05, 0.05, 0.03); A(kq, "bak", K2T + 0.2, 0.05, 0.3, 0.03)          # "Kadınlar": çene havaya
A(kq, "tilt", K2T + 0.7, 0); A(kq, "tilt", K2T + 0.85, 5); A(kq, "tilt", K2T + 1.15, 0)     # "günü": başla vurgu
A(kq, "omuzDus", K2T + 1.3, -0.95); A(kq, "omuzDus", K2T + 1.55, -0.15); A(kq, "omuzDus", K2T + 2.3, -0.55)   # burundan sert nefes: omuz kalkar, iner
A(kq, "bak", K2T + 1.4, 0.05, 0.3, 0.03); A(kq, "bak", K2T + 1.6, -0.45, 0.25, -0.15)        # başını hışımla çevirir
A(kq, "elL", K2T + 1.45, 62, -578); A(kq, "elL", K2T + 1.7, 50, -598)                        # göğsündeki eli bastırır
A(kq, "tilt", K2T + 1.6, 0); A(kq, "tilt", K2T + 1.9, -6)
A(kq, "bak", K2T + 2.2, -0.45, 0.25, -0.15); A(kq, "bak", K2T + 2.4, 0.3, 0.1, 0.1)           # baş uzakta, göz ucuyla Ece'ye
A(kq, "tilt", K2T + 2.5, -6); A(kq, "tilt", K2T + 2.62, -2); A(kq, "tilt", K2T + 2.9, -5)   # "dündü"
A(kq, "bak", Z["REAK"] + 0.8, 0.3, 0.1, 0.1); A(kq, "bak", Z["REAK"] + 1.1, -0.3, 0.2, -0.1)
A(kq, "bak", Z["E_06"] + 0.2, 0.0, -0.35, 0.03); A(kq, "bak", Z["E_06"] + 0.45, 0.2, 0.9, 0.1)   # tavana kaçırır
A(kq, "duygu", Z["K_03"] - 0.15, "ofkeli")
A(kq, "bak", Z["K_03"] - 0.2, 0.4, 0.05, 0.25)                                                   # arkadaşlarına
for i, dt in enumerate((0.35, 1.25)):
    A(kq, "tilt", Z["K_03"] + dt, 0); A(kq, "tilt", Z["K_03"] + dt + 0.12, 8); A(kq, "tilt", Z["K_03"] + dt + 0.35, 0)   # çenesiyle kapıyı

yq = H.karakter("amca_yatan", dogal=0, nefes=[[0, 1.4]])
A(yq, "duygu", 0, "mutlu"); A(yq, "goz", 0, 1)
A(yq, "elL", 0, -60, -540); A(yq, "elR", 0, 70, -515)        # eller GÖBEĞİN ÜSTÜNDE kavuşuk (yatan insan; gövdeden kopuk görünmesin)
A(yq, "goz", Z["CUT2"], 1); A(yq, "goz", Z["CUT2"] + 0.1, 0)
A(yq, "duygu", Z["CUT2"] + 0.05, "saskin")
H.don(yq, Z["CUT2"] + 0.05, (0, 0, 0), (0.5, 0.2, 0.35), sure=0.3)
for i in range(3):
    A(yq, "goz", Z["CUT2"] + 0.4 + 0.18 * i, 0); A(yq, "goz", Z["CUT2"] + 0.45 + 0.18 * i, 1); A(yq, "goz", Z["CUT2"] + 0.5 + 0.18 * i, 0)
A(yq, "yatY", 0, 0)
A(yq, "duygu", Z["SLAP"] + 0.02, "sok"); A(yq, "nefes", Z["SLAP"], 1.4); A(yq, "nefes", Z["SLAP"] + 0.1, 0.2); A(yq, "nefes", Z["E_07"] + 0.8, 1.0)
A(yq, "bak", Z["SLAP"] + 0.05, 0.5, 0.2, 0.35); A(yq, "bak", Z["SLAP"] + 0.2, 0.3, -0.4, 0.2)
for dt in (0.45, 1.3):
    A(yq, "tilt", Z["K_03"] + dt, 0); A(yq, "tilt", Z["K_03"] + dt + 0.15, -7); A(yq, "tilt", Z["K_03"] + dt + 0.32, 0)   # başını iki kez sallar
YYAT = [[0, -90], [R3(Z["SESSIZ"] + 0.2), -90], [R3(Z["SESSIZ"] + 0.9), -72], [R3(Z["SLAP"]), -72], [R3(Z["SLAP"] + 0.15), -84]]   # dirseklere doğrulur

sq = H.karakter("amca_tas", dogal=0, yerOtur=[[0, 1]])
A(sq, "govdeYon", 0, YON_S)
A(sq, "duygu", 0, "mutlu"); A(sq, "goz", 0, 1)
A(sq, "tutR", 0, "tasDolu"); A(sq, "esyaAci", 0, 0)
A(sq, "elR", 0, 210, -560); A(sq, "elL", 0, -150, -470)
# Tas 1: başının üstünden tam dökme (gözü kapalı keyif)
t1 = Z["TAS1"]
A(sq, "elR", t1 - 0.35, 210, -560); A(sq, "elR", t1, 88, -905)
A(sq, "tutR", t1 + 0.02, "tasDok"); A(sq, "esyaAci", t1, 0); A(sq, "esyaAci", t1 + 0.25, 100); A(sq, "esyaAci", t1 + 0.75, 108)
A(sq, "tutR", t1 + 0.8, "tas"); A(sq, "esyaAci", t1 + 0.9, 0); A(sq, "elR", t1 + 1.0, 230, -600)
A(sq, "tilt", t1, 0); A(sq, "tilt", t1 + 0.4, 9); A(sq, "tilt", t1 + 1.0, 0)
# sesler kesilir: dolu tas havada kalır, gözünü açar, ince süzülme; musluğu kapatır
A(sq, "elR", Z["CUT1"] - 0.4, 230, -600); A(sq, "tutR", Z["CUT1"] - 0.35, "tasDolu"); A(sq, "elR", Z["CUT1"] - 0.1, 160, -720)
A(sq, "goz", Z["CUT1"], 1); A(sq, "goz", Z["CUT1"] + 0.12, 0)
A(sq, "duygu", Z["CUT1"] + 0.05, "soguk")
H.don(sq, Z["CUT1"] + 0.05, (0, 0, 0), (0.25, 0.08, 0.2), sure=0.3)
A(sq, "tutR", Z["CUT1"] + 0.1, "tasSuz"); A(sq, "esyaAci", Z["CUT1"] + 0.1, 0); A(sq, "esyaAci", Z["CUT1"] + 0.3, 28)
A(sq, "elL", Z["CUT3"] - 0.3, -150, -470); A(sq, "elL", Z["CUT3"], -260, -640); A(sq, "elL", Z["CUT3"] + 0.4, -150, -470)   # musluğu kapatır
A(sq, "tutR", Z["CUT3"] + 0.2, "tasDolu"); A(sq, "esyaAci", Z["CUT3"] + 0.2, 0)
A(sq, "kirpmaz", 0, 0)
sq["kirpmaz"] = [[R3(Z["SESSIZ"]), R3(Z["TAS3"])]]
# tası kurnaya daldırır (K_02 arkası)
A(sq, "elR", Z["K_02"] + 0.4, 160, -720); A(sq, "elR", Z["K_02"] + 0.9, 260, -520); A(sq, "elR", Z["REAK"] + 0.3, 160, -720)
# Tas 2: gözünü dikmiş, yavaşça omzuna
t2 = Z["TAS2"]
A(sq, "elR", t2 - 0.3, 160, -720); A(sq, "elR", t2, 130, -780)
A(sq, "tutR", t2, "tasSuz"); A(sq, "esyaAci", t2, 0); A(sq, "esyaAci", t2 + 0.5, 70)
A(sq, "tutR", t2 + 0.62, "tasDolu"); A(sq, "esyaAci", t2 + 0.62, 0); A(sq, "elR", t2 + 0.9, 200, -620)
# Tas 3 (kullanıcı, 8 Ara: "boş tası yüzünün önüne getiriyor, su yok, tepki yok"): dolu tas başın ÜSTÜNE kalkar, su akar,
# gözler kapalı; sonra gözünü açar, kapıya bakıp başını iki yana sallar (ayıplama), deadpan
t3 = Z["TAS3"]
A(sq, "tutR", t3 - 0.6, "tasDolu"); A(sq, "esyaAci", t3 - 0.6, 0); A(sq, "elR", t3 - 0.35, 200, -620); A(sq, "elR", t3, 88, -905)
A(sq, "tutR", t3 + 0.02, "tasDok"); A(sq, "esyaAci", t3, 0); A(sq, "esyaAci", t3 + 0.25, 100); A(sq, "esyaAci", t3 + 0.75, 108)
A(sq, "tutR", t3 + 0.8, "tas"); A(sq, "esyaAci", t3 + 0.9, 0); A(sq, "elR", t3 + 1.0, 230, -600)
A(sq, "goz", t3 + 0.12, 0); A(sq, "goz", t3 + 0.22, 1); A(sq, "goz", t3 + 0.95, 1); A(sq, "goz", t3 + 1.05, 0)
A(sq, "tilt", t3, 0); A(sq, "tilt", t3 + 0.4, 9); A(sq, "tilt", t3 + 0.9, 0)
A(sq, "duygu", t3 + 1.0, "supheli")
A(sq, "bak", t3 + 1.05, 0.35, 0.05, 0.25)
for k_, v_ in enumerate((-6, 6, -5, 0)):
    A(sq, "tilt", t3 + 1.2 + 0.18 * k_, v_)
A(sq, "bak", Z["TAS2"] - 0.3, 0.25, 0.08, 0.2)

# ---------------------------------------------------------------- SOKAK KALABALIĞI
def yaya(id_, boy, yol, yon, **kw):
    q_ = H.karakter(id_, **{k: v for k, v in kw.items() if k not in ("gor",)})
    A(q_, "govdeYon", 0, yon)
    yur = []
    for (a, *_), (b, *_) in zip(yol[:-1], yol[1:]):
        if a != b:
            yur.append([R3(a), R3(b)])
    q_["yuru"] = q_.get("yuru", []) + [x for x in yur if True]
    return q_


SP = Z["PAN"]
# bey: sağdan yürür, durur
bq = H.karakter("bey80", dogal=1, tutR=[[0, "baston"]], elR=[[0, 175, -430]])
BW = [[0, 6.5, 4.1], [R3(Z["E_09"] - 0.6), 6.5, 4.1], [R3(Z["B_01"] - 0.15), BEYW[0], BEYW[1]]]
bq["yuru"] = [[R3(Z["E_09"] - 0.6), R3(Z["B_01"] - 0.15)]]
A(bq, "govdeYon", 0, 90); A(bq, "duygu", 0, "uzgun")
A(bq, "elL", Z["B_01"] - 0.1, -128, -436); A(bq, "elL", Z["B_01"] + 0.25, -60, -905); A(bq, "elL", Z["B_01"] + 1.1, -60, -905); A(bq, "elL", Z["B_01"] + 1.5, -128, -436)   # şapka kenarı
A(bq, "bak", Z["B_01"] + 1.5, 0.0, -0.4, 0); A(bq, "bak", Z["B_01"] + 1.75, 0.0, 0.05, 0)      # kıyafete kayar, yüze döner
A(bq, "bak", Z["T_01"] + 0.5, 0.5, 0.0, 0.2)
# teyze: soldan, file çanta
tq = H.karakter("teyze80", dogal=1, tutL=[[0, "file"]], elL=[[0, -122, -430]])
TW = [[0, -6.0, 4.05], [R3(Z["B_01"] + 0.5), -6.0, 4.05], [R3(Z["T_01"] + 0.25), -0.85, 3.95]]
tq["yuru"] = [[R3(Z["B_01"] + 0.5), R3(Z["T_01"] + 0.25)]]
A(tq, "govdeYon", 0, -90); A(tq, "govdeYon", Z["T_01"] + 0.25, -90); A(tq, "govdeYon", Z["T_01"] + 0.6, -25)   # durunca Ece'ye 3/4 döner (profilde kol yatay kırılıyordu)
A(tq, "duygu", 0, "igrenmis")
A(tq, "elR", 0, 128, -436); A(tq, "elR", Z["T_01"] + 0.2, 128, -436); A(tq, "elL", Z["T_01"] + 0.3, -122, -430)         # çanta yanda sarkık kalır (göğse çekme yan dönüşte kolu yatay kırıyordu)
A(tq, "egil", Z["T_01"] + 0.2, 0); A(tq, "egil", Z["T_01"] + 0.7, -5)
T1, TD = Z["T_01"], DUR["T_01"]
A(tq, "elR", T1 + 0.8, 35, -590); A(tq, "elPozR", T1 + 0.8, "acik")          # eli yakasında
for k_, v_ in enumerate((-6, 6, -5, 4)):
    A(tq, "tilt", T1 + 0.9 + 0.22 * k_, v_)                                                                         # cık cık: baş iki yana
A(tq, "tilt", T1 + 1.9, 0)
A(tq, "elR", T1 + TD * 0.5, 35, -590); A(tq, "elR", T1 + TD * 0.62, 170, -590)                                     # "kızım": avuç Ece'ye
A(tq, "elR", T1 + TD + 0.4, 170, -590); A(tq, "elR", T1 + TD + 0.8, 128, -436); A(tq, "elPozR", T1 + TD + 0.8, "rahat")
A(tq, "bak", Z["T_01"] + 0.6, 0.0, -0.3, 0); A(tq, "bak", Z["T_01"] + 1.4, 0.0, 0.05, 0)
# gençler
gq = H.karakter("genc80", dogal=1)
A(gq, "govdeYon", 0, -100); A(gq, "duygu", 0, "supheli")
A(gq, "bak", 0, 0.3, 0, 0.15); A(gq, "egil", Z["G_01"] - 0.2, 0); A(gq, "egil", Z["G_01"] + 0.2, -8); A(gq, "egil", Z["G_01"] + 2.3, -3)
A(gq, "bak", Z["G_01"] - 0.1, -0.6, 0.0, -0.1); A(gq, "bak", Z["G_01"] + 1.2, 0.4, -0.05, 0.25)   # arkadaşına, göz ucuyla Ece'ye
g2 = H.karakter("genc80b", dogal=1)
A(g2, "govdeYon", 0, -80); A(g2, "duygu", 0, "notr"); A(g2, "bak", 0, 0.4, 0.0, 0.2)
A(g2, "duygu", Z["G_01"] + 1.0, "alayci")
# esnaf: hasır sandalyede, tespih; doğrulur, kulağını uzatır, avuca eğilir
# 3D sette otur pozu oturmuyor (ayakta + kollar diz hedefinde çarpılıyordu): esnaf dükkân önünde AYAKTA, tespih sağ elde sarkar, sol el gevşek
eq = H.karakter("esnaf80", dogal=1, tutR=[[0, "tespih"]], elR=[[0, 128, -436]], elL=[[0, -128, -436]])
A(eq, "govdeYon", 0, H.govde_yon(ESN, (0.5, 2.5)))
A(eq, "duygu", 0, "notr"); A(eq, "goz", 0, 0.4)
for i in range(int((SON - Z["SOKAK"]) / 0.9)):
    tt = Z["SOKAK"] + 0.9 * i
    if Z["S_01"] - 0.6 < tt < Z["ARA"]:
        continue                                                            # konuşurken tespih durur, el jest yapar
    A(eq, "elR", tt, 128, -436); A(eq, "elR", tt + 0.45, 136, -456)
A(eq, "govdeYon", Z["E_10"] + 0.2, H.govde_yon(ESN, (0.5, 2.5))); A(eq, "govdeYon", Z["E_10"] + 0.7, H.govde_yon(ESN, (SE2[0] + 1.0, SE2[1])))
A(eq, "goz", Z["E_10"] + 0.3, 0.4); A(eq, "goz", Z["E_10"] + 0.45, 0)
A(eq, "duygu", Z["S_01"], "dusunceli")
A(eq, "egil", Z["S_01"], 0); A(eq, "egil", Z["S_01"] + 0.4, 9); A(eq, "tilt", Z["S_01"], 0); A(eq, "tilt", Z["S_01"] + 0.4, -8)
# "Efendim? Vay... fay mı? O ne demek kızım, Rumca mı?": avucunu kulağına siper eder, gözlerini kısar; "o ne demek"te tespihli eli
# avuç yukarı Ece'ye açılır; "Rumca mı"da omuzlar kalkar, iki avuç açık, baş yana (B16 P1 inceleme: 4 sn donuk vesikalık yerine)
S1, SD = Z["S_01"], DUR["S_01"]
H.jest(eq, "elL", S1 + 0.05, [-128, -436], [-130, -705], sure=0.3); A(eq, "elPozL", S1 + 0.05, "acik")
A(eq, "gozKis", S1, 0, 0); A(eq, "gozKis", S1 + 0.3, 0.5, 0.5); A(eq, "gozKis", S1 + SD * 0.4, 0.5, 0.5); A(eq, "gozKis", S1 + SD * 0.45, 0, 0)
A(eq, "duygu", S1 + SD * 0.25, "saskin"); A(eq, "duygu", S1 + SD * 0.5, "dusunceli")
A(eq, "elL", S1 + SD * 0.42, -130, -705); A(eq, "elL", S1 + SD * 0.55, -128, -436)
A(eq, "elR", S1 + SD * 0.4, 128, -436); A(eq, "elR", S1 + SD * 0.55, 200, -600); A(eq, "elPozR", S1 + SD * 0.55, "acik")
A(eq, "elL", S1 + SD * 0.72, -128, -436); A(eq, "elL", S1 + SD * 0.82, -195, -590)
A(eq, "omuzDus", S1 + SD * 0.7, 0); A(eq, "omuzDus", S1 + SD * 0.82, -0.7); A(eq, "omuzDus", S1 + SD + 0.3, 0)
A(eq, "tilt", S1 + SD * 0.75, -8); A(eq, "tilt", S1 + SD * 0.9, 6); A(eq, "tilt", S1 + SD + 0.3, 0)
A(eq, "elR", S1 + SD + 0.25, 200, -600); A(eq, "elR", S1 + SD + 0.6, 128, -436); A(eq, "elL", S1 + SD + 0.3, -195, -590); A(eq, "elL", S1 + SD + 0.65, -128, -436)
A(eq, "elPozR", S1 + SD + 0.6, "rahat"); A(eq, "elPozL", S1 + SD + 0.65, "rahat")
A(eq, "egil", Z["AVUC"], 9); A(eq, "egil", Z["AVUC"] + 0.5, 15); A(eq, "bak", Z["AVUC"], 0, -0.5, 0)
# pan figürleri
kq80 = H.karakter("kareli80", dogal=0, otur=[[0, 999]], tutL=[[0, "gazete"]], tutR=[[0, "gazete"]], elL=[[0, -90, -600]], elR=[[0, 90, -600]])
A(kq80, "govdeYon", 0, 200); A(kq80, "duygu", 0, "dusunceli"); A(kq80, "bak", 0, 0, -0.4, 0)
A(kq80, "elR", SP + 0.9, 90, -600); A(kq80, "elR", SP + 1.15, -20, -640); A(kq80, "elR", SP + 1.45, 90, -600)   # sayfa çevirir
A(kq80, "bak", SP + 1.6, 0.4, -0.1, 0.2); A(kq80, "bak", SP + 2.4, 0, -0.4, 0)                                  # gazetenin üstünden süzer
pq = H.karakter("perma80", dogal=0)
A(pq, "govdeYon", 0, -90); A(pq, "duygu", 0, "notr")
# pan figürleri donmuş heykel değil (B16 P1 inceleme): yürür, sayfa çevirir, gazete sallar, pencereden takip eder
pq["dogal"] = 1; pq["yuru"] = [[R3(SP - 0.4), R3(SP + 3.6)]]
A(pq, "bak", 0, 0, 0, 0); A(pq, "bak", SP + 1.2, 0.5, 0.0, 0.25)
cq = H.karakter("simitci80", dogal=0, tutR=[[0, "simitTabla"]], elR=[[0, 60, -920]], elL=[[0, -128, -436]])
A(cq, "govdeYon", 0, 90); A(cq, "duygu", 0, "notr")
cq["dogal"] = 1; cq["yuru"] = [[R3(SP - 0.6), R3(SP + 3.6)]]
zq = H.karakter("gazeteci80", dogal=0, tutL=[[0, "gazete"]], elL=[[0, -150, -560]])
A(zq, "govdeYon", 0, 20); A(zq, "duygu", 0, "mutlu")
zq["dogal"] = 1
for i in range(4):
    A(zq, "elL", SP + 0.3 + 0.7 * i, -150, -560); A(zq, "elL", SP + 0.6 + 0.7 * i, -175, -760)   # gazeteyi havada sallar
w8 = H.karakter("teyze80b", dogal=1, elL=[[0, -170, -560]], elR=[[0, 170, -560]])
A(w8, "govdeYon", 0, 160); A(w8, "duygu", 0, "supheli"); A(w8, "bak", 0, -0.2, -0.3, -0.1)
A(w8, "bak", SP + 2.0, -0.2, -0.3, -0.1); A(w8, "bak", SP + 2.5, 0.25, -0.35, 0.12); A(w8, "egil", SP + 2.0, 0); A(w8, "egil", SP + 2.6, 8)   # pencereden eğilip takip eder

def el_kaydir(q_, dy):
    """rig groundShift telafisi: el hedefleri ayak kökenine göre; gövde oturuşta/diz çökmede aşağı iner -> eller de inmeli"""
    for k_ in ("elL", "elR"):
        q_[k_] = [[r_[0], r_[1], round(r_[2] + dy(r_[0]), 1)] for r_ in q_.get(k_, [])]


def _yo(t):
    a_, b_ = Z["KALK"] + 0.1, Z["KALK"] + 0.75
    return 345 if t <= a_ else 0 if t >= b_ else 345 * (b_ - t) / (b_ - a_)


# konuşma ağızları (hikâye zamanı = r)
SAHIP = {"E": [e, o], "K": [kq], "Y": [yq], "B": [bq], "T": [tq], "G": [gq], "S": [eq], "C": [zq]}
for ad, r in LINES:
    for q_ in SAHIP.get(r[0], []):
        q_.setdefault("konus", []).append({"t": R3(Z[ad] + (KAP - 0.1 - 0.05 if False else 0)), "cues": MAN[r]["mouth"]})
# K_01 açılışta (r 0.05 -> T = KAP - 0.1): keseleyenin ağzı hikâye zamanında
kq["konus"] = [{"t": R3(KAP - 0.1), "cues": MAN["K_01"]["mouth"]}] + [c for c in kq["konus"] if c["t"] > 1]
H.dinle(e, [(Z["K_02"], Z["REAK"] - 0.2)], tohum=17, bas=False)
H.dinle(o, [(Z["B_01"] + 2.6, Z["T_01"]), (Z["S_01"] + 0.6, Z["ARA"])], tohum=18, bas=False)
H.dinle(bq, [(Z["T_01"], SON)], tohum=19)
H.dinle(eq, [(Z["E_10"], Z["S_01"])], tohum=20)
for q_ in (e, o, kq, yq, sq, bq, tq, gq, g2, eq, kq80, pq, cq, zq, w8):
    H.bitir(q_)
el_kaydir(e, _yo)
el_kaydir(sq, lambda t: 345)
el_kaydir(kq, lambda t: 185)

# ---------------------------------------------------------------- ÜST (tepeden) ECE: havuz -> hamam geçişinde ekranda SABİT kalır
eu = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=1.0, dogal=0, elL=[[0, -300, -330]], elR=[[0, 320, -310]], islak=[[0, 1]])
A(eu, "duygu", 0, "baygin"); A(eu, "duygu", Z["GOZ"], "dehset")
A(eu, "goz", 0, 1); A(eu, "goz", Z["GOZ"], 1); A(eu, "goz", Z["GOZ"] + 0.1, 0)
A(eu, "tilt", 0, -9); A(eu, "tilt", Z["GOZ"], -9); A(eu, "tilt", Z["GOZ"] + 0.12, 3); A(eu, "tilt", Z["E_01"] + 0.25, -4); A(eu, "tilt", Z["E_01"] + 0.6, 2)
A(eu, "nefes", 0, 1.0); A(eu, "nefes", Z["GOZ"], 2.2)
A(eu, "elR", Z["GOZ"] + 0.05, 320, -310); A(eu, "elR", Z["GOZ"] + 0.3, 220, -470)
eu["konus"] = [{"t": R3(Z["E_01"]), "cues": MAN["E_01"]["mouth"]}]
H.bitir(eu)
UST_YER = [[0, 88.5, 3140.5, 3556.5, 31]]          # B15'in son karesi (b16.py _yer(CAM_YAKIN) son satırı)
CAM_HAVUZ = [0.05, 1.22, -15.55, 0.0, -89.5, 0.0, 50.0]
CAM_UST = [-0.6, 1.22, 5.95, 0.0, -89.5, 0.0, 50.0]   # halvet: aynı ölçek, aynı yön (baş kapıya, ayaklar kurnaya)

# ---------------------------------------------------------------- KİŞİLER
KISILER = [
    {"ad": "E", "id": "ece_crop_etek", "boy": 1.62, "w": EW, "q": e, "gor": EGOR, "set": "hamam"},
    {"ad": "EU", "id": "ece_crop_etek", "boy": 1.62, "w": [[0, 0, 0]], "q": eu, "set": "yok"},
    {"ad": "K", "id": "amca_kese", "boy": 1.7, "w": [[0, *KW]], "q": kq, "taban": [[0, 0.45]], "set": "hamam"},
    {"ad": "Y", "id": "amca_yatan", "boy": 1.66, "w": [[0, *YW]], "q": yq, "taban": [[0, 0.62]], "yat": YYAT, "set": "hamam"},
    {"ad": "S", "id": "amca_tas", "boy": 1.82, "w": [[0, *SW]], "q": sq, "set": "hamam"},
    {"ad": "O", "id": "ece_crop_etek", "boy": 1.62, "w": OW, "q": o, "gor": OGOR, "set": "sokak"},
    {"ad": "B", "id": "bey80", "boy": 1.7, "w": BW, "q": bq, "set": "sokak"},
    {"ad": "T", "id": "teyze80", "boy": 1.56, "w": TW, "q": tq, "set": "sokak"},
    {"ad": "G", "id": "genc80", "boy": 1.76, "w": [[0, -2.55, 3.45]], "q": gq, "set": "sokak"},
    {"ad": "G2", "id": "genc80b", "boy": 1.72, "w": [[0, -3.15, 3.55]], "q": g2, "set": "sokak"},
    {"ad": "N", "id": "esnaf80", "boy": 1.7, "w": [[0, *ESN]], "q": eq, "set": "sokak"},
    {"ad": "KR", "id": "kareli80", "boy": 1.72, "w": [[0, -7.4, -4.35]], "q": kq80, "set": "sokak"},
    {"ad": "P", "id": "perma80", "boy": 1.6, "w": [[0, -1.6, -4.05], [SP - 0.4, -1.6, -4.05], [SP + 3.6, 1.0, -4.05]], "q": pq, "set": "sokak"},
    {"ad": "SM", "id": "simitci80", "boy": 1.68, "w": [[0, -1.0, -3.75], [SP - 0.6, -1.0, -3.75], [SP + 3.6, -3.8, -3.75]], "q": cq, "set": "sokak"},
    {"ad": "Ç", "id": "gazeteci80", "boy": 1.3, "w": [[0, 6.8, -3.6]], "q": zq, "set": "sokak"},
    {"ad": "W", "id": "teyze80b", "boy": 1.56, "w": [[0, 6.0, 5.25]], "q": w8, "taban": [[0, 2.35]], "kesY": 3.22, "set": "sokak"},
]
pq["yuru"] = [[0, R3(SP + 4.5)]]; A(pq, "govdeYon", 0, -90)
cq["yuru"] = [[0, R3(SP + 4.5)]]

# ---------------------------------------------------------------- SETLER
HAMAMP = {
    "buhar": [[0, 0.45]],
    "halvetAci": [[0, 0], [R3(Z["IT"]), 0], [R3(Z["IT"] + 0.55), 72]],
    "cikisAci": [[0, 0], [R3(Z["KUT"] - 0.6), 0], [R3(Z["KUT"] - 0.35), 78], [R3(Z["KUT"] - 0.12), 78], [R3(Z["KUT"]), 0]],
    "musluk": [[[0, 1], [R3(Z["CUT3"] + 0.1), 1], [R3(Z["CUT3"] + 0.4), 0]], [[0, 0]], [[0, 0]], [[0, 0]], [[0, 0]], [[0, 0]]],
    "sutun": [[0, 1]],
}
S0 = Z["SOKAK"] - 2.0
ARACLAR = [
    {"tip": "s131", "renk": "#e8c21a", "taksi": True, "x": [[0, -40], [SP + 0.2, -9], [SP + 1.4, 6], [SP + 6, 60]], "z": 1.5, "yon": 1},
    {"tip": "m124", "renk": "#d8d0bc", "duman": True, "x": [[0, 40], [SP + 1.6, 6.5], [SP + 2.6, 1.0], [SP + 8, -40]], "z": -1.5, "yon": -1},
    {"tip": "dolmus", "renk": "#c43a2e", "tavan": "#f2efe6", "x": [[0, 50], [SP + 2.4, 12], [SP + 3.4, 5.0], [SP + 9, -30]], "z": -1.6, "yon": -1},
    {"tip": "sahin", "renk": "#2a5a8a", "x": [[0, -60], [S0, -30], [Z["E_08"] + 0.4, -4], [Z["E_08"] + 3, 30]], "z": -1.5, "yon": 1},
    {"tip": "anadol", "renk": "#b86a2a", "x": [[0, 12.5]], "z": 2.75, "yon": 1},
    {"tip": "s131", "renk": "#7a2a2a", "x": [[0, -13.0]], "z": -2.75, "yon": -1},
]
SOKAKP = {
    "araclar": ARACLAR,
    "hamamKapi": [[0, 0], [R3(Z["BAM"] - 0.02), 0], [R3(Z["BAM"] + 0.12), 95], [R3(Z["BAM"] + 0.5), 80], [R3(Z["BAM"] + 1.2), 40]],
    "hamamBuhar": [[0, 0.5], [R3(Z["BAM"]), 0.5], [R3(Z["BAM"] + 0.3), 1.0], [R3(Z["BAM"] + 2.5), 0.6]],
    "tabelaYer": [[3.8, 1, "BAKKAL"], [-7.5, -1, "KAHVEHANE"], [10.5, -1, "ELEKTRİKÇİ"], [-8.0, 1, "TERZİ"]],
    "pencereler": [[6.0, 3.15, 1]],
    "sandalyeler": [[ESN[0], ESN[1] + 0.04, H.govde_yon(ESN, (0.5, 2.5))], [-7.4, -4.38, 200]],
}
B15 = 127.975 - 2.05          # B15 zamanı -> bu bölümün T'si (havuzun son hâli r≈2'de)
HAVUZP = {"W": 3.6, "L": 16.0, "H": 2.5, "su": 0.1, "delik": {"z": -13.35, "gen": 0.6, "yuk": 0.62, "taban": 1.0, "guc": 1.0},
          "catlak": {"p": [0.0, 0.24, -16.0], "t": R3(117.075 - B15)},
          "halkalar": [[R3(117.125 - B15), 0.0, -15.8, 0.8], [R3(117.675 - B15), 0.0, -15.2, 0.35], [R3(118.475 - B15), 0.4, -14.6, 0.2], [1.95, -0.25, -15.0, 0.18]],
          "sicrama": [[R3(117.075 - B15), 0.0, -15.9, 0.55]]}

# ---------------------------------------------------------------- KAMERA / KURGU
ZAMAN = [[0, R3(KAP - 0.15)], [Z["GERI"], R3(KAP + 1.1)], [R3(Z["GERI"] + 0.12), R3(KAP + 0.6)], [R3(Z["GERI"] + 0.3), R3(KAP - 4.5)],
         [R3(Z["GERI"] + 0.48), 4.0], [Z["HV"], Z["HV"]], [400, 400]]
GERISAR = [[0, 0], [R3(Z["GERI"] - 0.04), 0], [R3(Z["GERI"] + 0.06), 1], [R3(Z["HV"] - 0.12), 1], [R3(Z["HV"] + 0.05), 0]]

# AÇILIŞ: keseleyenin omzunun üstünden (sırtı flu), Ece eşikte net
fK = (-math.sin(math.radians(YON_K)), -math.cos(math.radians(YON_K)))     # keseleyenin baktığı yön
# kamera keseleyenin başının yanından geçer (0.32 iken kafası ön planda bulanık leke olup ilk 3 sn'yi kapatıyordu)
oc = (KW[0] - 1.35 * fK[0] + 0.78 * fK[1], KW[1] - 1.35 * fK[1] - 0.78 * fK[0])
plan("OPEN1", 0, kam=[K2(0, *kam(oc[0], 1.62, oc[1], EES[0], 1.3, EES[1], 30)), K2(0.55, *kam(oc[0] + 0.03, 1.62, oc[1] + 0.05, EES[0], 1.32, EES[1], 29))],
     kisiBlur={"K": [[0, 7]]}, elde=0.25)
CK = cer(KW, 1.08, "orta", YON_K + 180 - 32, fov=36, yuzY=640, taban=0.45)
plan("OPEN2", Z["OPEN2"], kam=[K2(Z["OPEN2"], *CK), K2(Z["GERI"], CK[0] + 0.08 * math.sin(math.radians(YON_K)), CK[1], CK[2] + 0.08 * math.cos(math.radians(YON_K)), *CK[3:])],
     bgBlur=[[0, 1.2]], elde=0.3)
WIDE_G = kam(1.9, 1.75, -2.6, -0.9, 1.15, 4.3, 46)
plan("GERI", Z["GERI"], kam=[K2(Z["GERI"], *CK), K2(Z["GERI"] + 0.45, *WIDE_G)], elde=0.0,
     beyaz=[[0, 0], [R3(Z["HV"] - 0.2), 0], [R3(Z["HV"] - 0.02), 1]])
# HAVUZ (B15 son karesi) -> buhar -> HALVET (tepeden; Ece ekranda kıpırdamaz)
plan("HV", Z["HV"], set="havuz", kam=[K2(Z["HV"], *CAM_HAVUZ)], elde=0.0, bloom=0.22, ust="EU", ustYer=UST_YER, ustSu=[[0, 1]], ustSac="#2e1c12",
     gecis={"set": "hamam", "kam": [K2(0, *CAM_UST)], "u": [[0, 1], [R3(Z["BUHAR"] + 0.22), 1], [R3(Z["BUHAR"] + 0.3), 0]]},
     beyaz=[[0, 1], [R3(Z["HV"] + 0.18), 0], [R3(Z["BUHAR"]), 0], [R3(Z["BUHAR"] + 0.25), 0.92], [R3(Z["BUHAR"] + 0.35), 0.92], [R3(Z["UYAN"]), 0.0]])
plan("UYAN", Z["UYAN"], kam=[K2(Z["UYAN"], *CAM_UST), K2(Z["TOKP"], CAM_UST[0], 1.15, CAM_UST[2], 0.0, -89.5, 0.0, 50.0)], elde=0.0, ust="EU", ustYer=UST_YER,
     ustSu=[[0, 0.5]], ustSac="#2e1c12", kisiler=[])
# TOK: yan alçak yakın; baş kurnanın kenarına
CT = kam(EL0[0] + 1.55, 0.7, EL0[1] - 0.1, EL0[0] - 0.05, 0.72, EL0[1] + 0.2, 42)
plan("TOK", Z["TOKP"], kam=[K2(Z["TOKP"], *CT)], elde=0.15, sars=[[0, 0], [R3(Z["TOK"]), 0], [R3(Z["TOK"] + 0.02), 2.4], [R3(Z["TOK"] + 0.25), 0.3], [R3(Z["TOK"] + 0.45), 0]],
     kisiler=["E"], bloom=0.35)
# ACI: yakın, el kamerası; kapı tarafından, ışık sütunu arkada
CA = cer(EL0, 0.74, "yakin", 180 - 28, fov=40, yuzY=700)
plan("ACI", R3(Z["E_02"] - 0.05), kam=[K2(Z["E_02"] - 0.05, *CA), K2(Z["KAN"], CA[0] + 0.05, CA[1] - 0.03, CA[2] + 0.05, *CA[3:])], elde=0.9, kisiler=["E"])
# KAN: parmak uçları insert (POV; arka plan bulanık halvet)
plan("KAN", Z["KAN"], kam=[K2(Z["KAN"], *kam(EL0[0], 0.8, EL0[1] - 0.05, EL0[0] - 0.1, 0.2, EL0[1] - 1.2, 50))], insert="parmak", bgBlur=[[0, 9]],
     el={"c": [[Z["KAN"], 560, 1250, 1.25], [Z["KAN"] + 0.35, 540, 980, 1.3]], "sur": [[Z["KAN"] + 0.4, 0.0], [Z["KAN"] + 0.8, 0.6], [Z["KAN"] + 1.1, 0.2], [Z["KAN"] + 1.4, 0.7]],
         "kan": [[Z["KAN"], 0.0], [Z["KAN"] + 0.3, 0.75]], "titre": 4})
# KALK: kapı tarafından orta; Ece kurnaya dayanıp kalkar (Y_01 kapının ardından)
CKK = cer(EL0, 1.1, "genis_orta", 180 + 22, fov=42, yuzY=620)
plan("KALK", Z["KALK"], kam=[K2(Z["KALK"], *CKK), K2(Z["KAPI"], CKK[0], CKK[1] + 0.3, CKK[2], CKK[3], CKK[4] + 2, 0, CKK[6])], elde=0.5, kisiler=["E"])
# KAPI: halvetin içinden, kapı yanından önden plan: sersem Ece kameraya doğru gelir, kapıyı iter (kamera duvarın içinde kalmaz)
plan("KAPI", Z["KAPI"], kam=[K2(Z["KAPI"], *kam(0.38, 1.5, 4.36, EL0[0] - 0.05, 1.15, EL0[1] - 0.1, 42)), K2(Z["IT"] - 0.6, *kam(0.38, 1.5, 4.38, EKAP[0] + 0.05, 1.2, EKAP[1] + 0.25, 46)), K2(Z["IT"], *kam(0.38, 1.5, 4.4, EKAP[0] - 0.1, 1.25, 4.45, 48))],
     elde=0.4, kisiler=["E"])
# SALON: genişin içinde Ece'nin sırtı (kadraj kenarında); kimse görmedi
CS = kam(0.45, 1.65, -2.4, EKAP[0] + 0.1, 1.2, 4.3, 46)
plan("SALON", Z["SALON"], kam=[K2(Z["SALON"], *CS), K2(Z["E_04"], CS[0] - 0.05, CS[1], CS[2] + 0.35, *CS[3:])], elde=0.25)
# E_04: yakın orta, eşikte, yüzünde sıcak ışık
CE = cer(EES, 1.5, "orta", 180 + 42, fov=38, yuzY=650)
plan("E04", R3(Z["E_04"] - 0.05), kam=[K2(Z["E_04"] - 0.05, *CE), K2(Z["DON1"], CE[0], CE[1], CE[2] - 0.08, *CE[3:])], elde=0.3, bgBlur=[[0, 1.0]])
# sesler tek tek kesilir
CSY = cer(SW, 0.95, "yakin", YON_S + 180 - 25, fov=38, yuzY=640)
plan("CUT1", Z["CUT1"], kam=[K2(Z["CUT1"], *CSY)], elde=0.15, kisiler=["S"])
CY = kam(YW[0] - 0.5, 1.75, YW[1] + 2.0, YW[0] - 0.5, 0.75, YW[1], 36)
plan("CUT2", Z["CUT2"], kam=[K2(Z["CUT2"], *CY)], elde=0.12, kisiler=["Y", "K"], kisiBlur={"K": [[0, 6]]})
KUR0 = (-4.2 + 0.16, -1.0)
# CUT3: boş buhar karesi yerine musluğu kapatan tas amca (seslerin kesilme zincirinin son halkası)
plan("CUT3", Z["CUT3"], kam=[K2(Z["CUT3"], *cer(SW, 0.95, "orta", YON_S + 180 + 30, fov=40, yuzY=600))], elde=0.1, kisiler=["S"])
# SESSİZLİK: geniş, Ece'nin ıslak sırtı ön planda; üç amca bakıyor
CW = kam(0.2, 1.55, -1.3, EES[0], 1.15, EES[1], 40)
plan("SESSIZ", Z["SESSIZ"], kam=[K2(Z["SESSIZ"], *CW), K2(Z["BAKIS"], CW[0] + 0.02, CW[1], CW[2] - 0.12, *CW[3:])], elde=0.0)
# keseleyen: orta (kapanmış), arkada flu tas amca
CK2 = cer(KW, 1.08, "orta", YON_K + 180 + 8, fov=36, yuzY=640, taban=0.45)
plan("BAKIS", Z["BAKIS"], kam=[K2(Z["BAKIS"], *CK2), K2(Z["REAK"], CK2[0] + 0.03, CK2[1], CK2[2] + 0.06, *CK2[3:])], elde=0.12, bgBlur=[[0, 1.4]], kisiBlur={"S": [[0, 4]], "Y": [[0, 2]]})
# Ece tepki: yakın; sonra fil gözüne bakar (alçak açı)
CR = cer(EES, 1.5, "yakin", 180 + 35, fov=36, yuzY=640)
plan("REAK", Z["REAK"], kam=[K2(Z["REAK"], *CR)], elde=0.15, bgBlur=[[0, 1.5]])
CU = cer(EES, 1.5, "orta", 180 - 45, fov=40, yuzY=760, kamY=1.05)
plan("E05", R3(Z["E_05"] - 0.05), kam=[K2(Z["E_05"] - 0.05, *CU), K2(Z["TAS2"], CU[0] + 0.1, CU[1], CU[2] - 0.05, *CU[3:])], elde=0.3)
# Tas 2: orta, deadpan
CS2 = cer(SW, 0.95, "genis_orta", YON_S + 180 - 15, fov=38, yuzY=600)
plan("TAS2", Z["TAS2"], kam=[K2(Z["TAS2"], *CS2)], elde=0.0, kisiler=["S", "K", "Y"])
# pardon: öncü kamera (Ece'nin önünden geri çekilir); keseleyen tavana bakar (arka planda)
def ece_w(t):
    for (t0, x0, z0), (t1, x1, z1) in zip(EW[:-1], EW[1:]):
        if t0 <= t <= t1:
            u = (t - t0) / max(1e-6, t1 - t0)
            return (x0 + (x1 - x0) * u, z0 + (z1 - z0) * u)
    return tuple(EW[-1][1:])
PK = []
for i in range(5):
    t = Z["E_06"] - 0.05 + i * (Z["BUMP"] - 0.3 - Z["E_06"] + 0.05) / 4
    w = ece_w(t)
    PK.append(K2(t, *cer(w, 1.6, "genis_orta", 180 + 12, fov=40, yuzY=600)))
plan("E06", R3(Z["E_06"] - 0.05), kam=PK, elde=0.35)
# göbek: orta iki kişi (Ece + yatan), yandan
CG = kam(ETOK[0] + 2.3, 1.35, ETOK[1] - 0.15, ETOK[0] - 0.3, 0.95, ETOK[1] - 0.35, 42)
plan("SLAP", R3(Z["BUMP"] - 0.3), kam=[K2(Z["BUMP"] - 0.3, *CG), K2(Z["KAC"], CG[0] - 0.12, CG[1], CG[2] - 0.15, *CG[3:])], elde=0.25)
# kaçış: geniş, çıkış kapısı; kapı kapanır, buhar savrulur -> pan keseleyene
CKC = kam(-1.6, 1.7, -0.9, 1.0, 1.15, 4.0, 50)
CK3 = cer(KW, 1.08, "orta", YON_K + 180 - 12, fov=38, yuzY=640, taban=0.45)
plan("KAC", Z["KAC"], kam=[K2(Z["KAC"], *CKC), K2(Z["KUT"], CKC[0], CKC[1], CKC[2], H.govde_yon((CKC[0], CKC[2]), ECIK), CKC[4], 0, 50),
                          K2(Z["KUT"] + 0.15, CKC[0], CKC[1], CKC[2], H.govde_yon((CKC[0], CKC[2]), ECIK), CKC[4], 0, 50)], kamL=False, elde=0.3)
plan("K03", Z["K_03"], kam=[K2(Z["K_03"], *CK3), K2(Z["TAS3"], CK3[0] + 0.05, CK3[1], CK3[2] + 0.06, *CK3[3:])], elde=0.2, kisiBlur={"Y": [[0, 2]]})
CS3 = cer(SW, 0.95, "orta", YON_S + 180 - 20, fov=38, yuzY=600)
plan("TAS3", Z["TAS3"], kam=[K2(Z["TAS3"], *CS3), K2(Z["SOKAK"], CS3[0] + 0.03, CS3[1], CS3[2] + 0.03, *CS3[3:])], elde=0.0, kisiler=["S"])
# SOKAK
CD = kam(0.9, 1.25, 0.6, 0.05, 1.75, 5.0, 48)
plan("CIK", Z["SOKAK"], set="sokak", kam=[K2(Z["SOKAK"], *CD), K2(Z["E_08"], CD[0] - 0.1, CD[1], CD[2] + 0.4, *CD[3:])], elde=0.35)
CO = cer(SE2, 1.7, "orta", 180 + 42, fov=40, yuzY=640, kamY=1.3)
plan("E08", R3(Z["E_08"] - 0.05), set="sokak", kam=[K2(Z["E_08"] - 0.05, *CO), K2(Z["PAN"], CO[0] - 0.04, CO[1], CO[2] + 0.08, *CO[3:])], elde=0.5)
# paranoyak pan (POV, göz hizası): yavaş başlar, hızlanır, kısalan duraklar
DUR_Y = [62, 46, 22, 2, -18, -34, -46, -62]
pk, t = [], Z["PAN"]
hold = [0.75, 0.6, 0.5, 0.4, 0.34, 0.28, 0.25, 0.45]
whip = [0.0, 0.3, 0.26, 0.22, 0.18, 0.15, 0.13, 0.12]
POV = (SE2[0], 1.52, SE2[1] - 0.05)
for i, y in enumerate(DUR_Y):
    t += whip[i]
    pk.append(K2(t, POV[0], POV[1], POV[2], y, -2.0, 0, 46))
    t += hold[i]
    pk.append(K2(t, POV[0], POV[1], POV[2], y - 1.5, -2.0, 0, 46))
plan("PAN", Z["PAN"], set="sokak", kam=pk, kamL=True, elde=0.6, kisiler=["KR", "P", "SM", "Ç", "N", "W"])
CE9 = cer(SE2, 1.5, "yakin", 180 - 36, fov=36, yuzY=650)
plan("E09", R3(Z["E_09"] - 0.05), set="sokak", kam=[K2(Z["E_09"] - 0.05, *CE9), K2(Z["B_01"] - 0.3, CE9[0], CE9[1], CE9[2] - 0.06, *CE9[3:])], elde=0.3, bgBlur=[[0, 1.5]])
# bey: orta, 3/4 (Ece'nin omzunun üstünden)
CB = kam(-0.6, 1.45, 1.34, 0.48, 1.25, 3.72, 48)
plan("BEY", R3(Z["B_01"] - 0.1), set="sokak", kam=[K2(Z["B_01"] - 0.1, *CB), K2(Z["B_01"] + 1.6, CB[0] + 0.05, CB[1], CB[2] + 0.2, *CB[3:])], elde=0.3)
CEU = cer(SE2, 1.5, "orta", -70 + 180 + 28, fov=38, yuzY=640)
plan("ECEU", R3(Z["B_01"] + 1.7), set="sokak", kam=[K2(Z["B_01"] + 1.7, *CEU), K2(Z["T_01"], CEU[0] + 0.05, CEU[1], CEU[2], *CEU[3:])], elde=0.3, kisiBlur={"B": [[0, 3]]})
# teyze: iki kişilik orta (yoldan), Ece'nin öfkesi yakın
CT1 = kam(-0.55, 1.45, 1.75, -0.55, 1.3, 4.0, 44)
plan("TEYZE", R3(Z["T_01"] - 0.05), set="sokak", kam=[K2(Z["T_01"] - 0.05, *kam(-1.4, 1.5, 1.6, -0.9, 1.35, 4.0, 44)), K2(Z["T_01"] + 2.2, *CT1)], elde=0.35)
CO2 = cer(SE2, 1.5, "yakin", 60 + 180 - 25, fov=36, yuzY=650)
plan("OFKE", R3(Z["T_01"] + 2.35), set="sokak", kam=[K2(Z["T_01"] + 2.35, *CO2)], elde=0.3, bgBlur=[[0, 1.2]])
# genç: arkada fısıldar (Ece'nin omzunun üstünden, gençler net)
CG1 = kam(-1.25, 1.6, 2.3, -2.85, 1.5, 3.5, 34)
plan("GENC", R3(Z["G_01"] + 0.05), set="sokak", kam=[K2(Z["G_01"] + 0.05, *CG1)], elde=0.3, kisiBlur={"O": [[0, 5]], "T": [[0, 4]]})
CGE = cer(SE2, 1.5, "yakin", 60 + 180 - 5, fov=36, yuzY=650)
plan("SOGUK", R3(Z["G_01"] + 1.35), set="sokak", kam=[K2(Z["G_01"] + 1.35, *CGE)], elde=0.25, bgBlur=[[0, 1.2]])
# esnaf: Ece adım atar (3/4), esnaf orta
CN = kam(0.9, 1.5, 1.45, 2.6, 1.2, 4.3, 44)
# WIFI: Ece kadrajda (eskisi boş duvara bakıyordu): esnafa yürüyen Ece yandan izlenir (yan takip, 3/4)
plan("WIFI", R3(Z["E_10"] - 0.4), set="sokak", kam=[K2(Z["E_10"] - 0.4, *kam(-1.4, 1.5, 2.4, 0.6, 1.2, 3.95, 42)), K2(Z["S_01"], *kam(-0.6, 1.5, 2.5, 1.6, 1.2, 4.05, 42))], elde=0.35)
CN2 = cer(ESN, 1.2, "orta", H.govde_yon(ESN, (SE2[0] + 1.0, SE2[1])) + 180 - 50, fov=36, yuzY=660)
plan("ESNAF", R3(Z["S_01"] - 0.05), set="sokak", kam=[K2(Z["S_01"] - 0.05, *CN2), K2(Z["ARA"], CN2[0] + 0.04, CN2[1], CN2[2] + 0.04, *CN2[3:])], elde=0.25, kisiBlur={"O": [[0, 2]]})
# K1: Ece yakın-orta (arar), avuç insert, yutkunur; esnaf eğilir
EK1 = (SE2[0] + 1.0, SE2[1] + 0.02)
CK1 = cer(EK1, 1.5, "orta", H.govde_yon(EK1, ESN) + 180 + 20, fov=38, yuzY=620)
plan("ARA", Z["ARA"], set="sokak", kam=[K2(Z["ARA"], *CK1)], elde=0.3)
plan("AVUC", Z["AVUC"], set="sokak", kam=[K2(Z["AVUC"], *kam(EK1[0], 1.5, EK1[1], EK1[0] + 0.3, 0.2, EK1[1] - 0.8, 50))], insert="avuc", bgBlur=[[0, 10]],
     el={"c": [[Z["AVUC"], 540, 1150, 1.3], [Z["AVUC"] + 0.9, 540, 1120, 1.33]], "sur": [[Z["AVUC"], 0.0], [Z["AVUC"] + 0.5, 0.35]], "tane": 9, "titre": 3})
CY1 = cer(EK1, 1.5, "yakin", H.govde_yon(EK1, ESN) + 180 + 35, fov=36, yuzY=650)
plan("YUTKUN", Z["YUTKUN"], set="sokak", kam=[K2(Z["YUTKUN"], *CY1), K2(SON, CY1[0] + 0.06, CY1[1], CY1[2] + 0.05, *CY1[3:])], elde=0.2, bgBlur=[[0, 1.0]],
     karart=[[0, 0], [R3(SON - 0.7), 0], [SON, 1]])
KURGU.sort()

FPS = {"zaman": ZAMAN, "geriSar": GERISAR, "kurgu": KURGU, "plan": PLAN, "set": "hamam", "hamam": HAMAMP, "sokak": SOKAKP, "havuz": HAVUZP, "kisiler": KISILER}


# ---------------------------------------------------------------- SES (efektler; replikler ayrı vuruş). Dosyalar ses yönetmeninden (public/ses/b16).
def E(t, isim, vol=0.5, **kw):
    return {"name": f"b16/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [
    E(0, "hamam_ortam", 0.04, sure=Z["GERI"]),
    E(0.12, "kese", 0.3, sure=0.25),
    E(Z["GERI"], "geri_sarma", 0.5, sure=0.62),
    E(Z["HV"] + 0.05, "zil_kuyruk", 0.32, sure=0.5),
    E(Z["BUHAR"], "buhar_savrulma", 0.3, sure=0.6),
    E(Z["UYAN"], "hamam_ortam_boguk", 0.04, sure=R3(Z["KAN"] + 0.4 - Z["UYAN"])),
    E(Z["TOK"], "tok", 0.6),
    E(Z["TOK"] + 0.05, "cinlama", 0.16, sure=2.0, zarf=[[0, 1], [1.6, 0.8], [2.0, 0]]),
    E(Z["KAN"] + 0.4, "hamam_ortam", 0.04, sure=R3(Z["DON1"] - Z["KAN"] - 0.4)),
    E(Z["KAN"] + 0.5, "islak_parmak", 0.3, sure=0.6),
    E(Z["KALK"] + 0.75, "islak_taban", 0.28, sure=0.35),
    E(Z["IT"], "kapi_gicirti", 0.42, sure=0.8),
    E(Z["SALON"], "kese", 0.28, sure=R3(Z["DON1"] - Z["SALON"])),
    E(Z["TAS1"] + 0.1, "tas1_sarr", 0.42, sure=0.7),
    E(Z["CUT1"] + 0.12, "tas_suzulme", 0.3, sure=0.4),
    E(Z["CUT2"] + 0.08, "sirt_surtunme", 0.3, sure=0.3),
    E(Z["CUT3"] + 0.12, "musluk_gicirti", 0.35, sure=0.4),
    E(Z["CUT3"] + 0.4, "hamam_ortam_susuz", 0.03, sure=R3(Z["SOKAK"] - Z["CUT3"] - 0.4)),
    E(Z["SESSIZ"] + 0.55, "damla", 0.35, sure=0.2),
    E(Z["SESSIZ"] + 1.85, "damla", 0.28, sure=0.2),
    E(Z["REAK"] + 0.1, "tas_dalis", 0.3, sure=0.3),
    E(Z["TAS2"] + 0.05, "tas2_siril", 0.32, sure=0.5),
    E(Z["BUMP"], "islak_taban", 0.26, sure=0.25),
    E(Z["SLAP"] - 0.25, "islak_parmak", 0.22, sure=0.4),
    E(Z["SLAP"], "gobek_slap", 0.36, sure=0.2),
    E(Z["KUT"] - 0.55, "kapi_itme", 0.3, sure=0.3),
    E(Z["KUT"], "ic_kapi_kut", 0.5, sure=0.3),
    E(Z["TAS3"] + 0.1, "tas1_sarr", 0.42, sure=0.7),
    E(Z["SOKAK"], "sokak80_ortam", 0.04, sure=R3(SON - Z["SOKAK"])),
    E(Z["BAM"], "dis_kapi_bam", 0.55, sure=0.3),
    E(Z["BAM"] + 0.55, "islak_taban", 0.3, sure=0.2),
    E(Z["PAN"], "radyo_80ler", 0.08, sure=R3(SON - Z["PAN"]), zarf=[[0, 1], [4.0, 1], [4.6, 0.5]]),
    E(Z["PAN"] + 0.35, "korna_80ler", 0.3, sure=0.4),
    E(Z["PAN"] + 1.9, "egzoz_patpat", 0.35, sure=0.6),
    E(Z["PAN"] + 2.6, "dolmus_gecis", 0.32, sure=1.2),
    E(Z["B_01"] + 0.1, "baston", 0.25, sure=0.2),
    E(Z["T_01"] + 0.9, "file_canta", 0.25, sure=0.3),
    E(Z["E_10"] + 0.3, "hasir_sandalye", 0.3, sure=0.4),
    E(Z["S_01"], "tespih", 0.2, sure=0.6),
    E(Z["YUTKUN"] + 0.25, "yutkunma", 0.35, sure=0.4),
]


def ek(t0):
    return {"kind": "sahne3d", "text": [json.dumps({**FPS, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


WHO = {"E": ("ece_crop_etek", "ECE"), "K": ("amca_kese", "KESELEYEN"), "Y": ("amca_yatan", "YATAN AMCA"), "B": ("bey80", "YAŞLI BEY"),
       "T": ("teyze80", "TEYZE"), "G": ("genc80", "GENÇ"), "S": ("esnaf80", "ESNAF"), "C": ("gazeteci80", "GAZETECİ")}

if __name__ == "__main__":
    import sfx_bol
    for x in SFX:
        assert os.path.exists(f"{K}/public/ses/{x['name']}.mp3"), x["name"]
    BAS = {ad: R3(Z[ad] - VF) for ad, r in LINES}
    BAS["K_01"] = 0.0
    SIRA = sorted(BAS, key=BAS.get)
    CAP = {a: (BAS[b] - BAS[a] - 0.02) for a, b in zip(SIRA[:-1], SIRA[1:])}
    DURS = {ad: round(min(DUR[ad], CAP.get(ad, 99)), 3) for ad, r in LINES}
    kes = [t for t, _ in KURGU] + [R3(BAS[a] + DURS[a] + 0.25) for a in BAS]
    sin = H.vurus_sinirlari([(BAS[a], BAS[a] + DURS[a]) for a in BAS], kes, SON)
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
            m["duration"] = DURS[ad]
            who, label = WHO[ad[0]]
            bb = {"type": "line", "who": who, "text": m["text"], "emotion": "notr", "gapAfter": round((b - a) - m["duration"], 4), "ekle": ek(a), "label": label,
                  "sozBekle": True, "cumleBol": True}
            man[f"i_{j + 1:02d}"] = m
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek(a)}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gunduz", "title": "Hamam", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    epj = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 16, "title": "Bölüm 16", "endCard": False, "scenes": [sah]}
    json.dump(epj, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"toplam {SON} sn; vuruş {len(beats)}; boyut {os.path.getsize(f'{K}/public/episodes/{EP}.json') // 1024} KB; KAP {KAP}")
    print({k: v for k, v in Z.items()})
    for nm, q_ in (("E", e), ("O", o)):
        ww = EW if nm == "E" else OW
        for (t0, x0, z0), (t1, x1, z1) in zip(ww[:-1], ww[1:]):
            if t1 - t0 < 1e-6 or (x0 == x1 and z0 == z1):
                continue
            v = math.hypot(x1 - x0, z1 - z0) / (t1 - t0)
            orta = (t0 + t1) / 2
            tur = "koşu" if any(a0 <= orta <= a1 for a0, a1 in q_.get("kos", [])) else "yürüyüş" if any(a0 <= orta <= a1 for a0, a1 in q_.get("yuru", [])) else "KAYMA"
            uy = (tur == "yürüyüş" and not 0.35 < v < 0.75) or (tur == "koşu" and not 1.2 < v < 4.6) or tur == "KAYMA"
            print(f"{nm} {tur} {t0:.2f}-{t1:.2f}: {v:.2f} m/sn" + ("  UYARI" if uy else ""))
