"""7/24 Bölüm 13 (dosyalar 724-14-*), Parça 4 (kullanıcı metni AYNEN: bolumler.md "Bölüm 13, Parça 4"; doğaçlama serbest).
Akış: MARKET İÇ (kapı açısı) Ece şokta: "Hassiktir!" -> DEPO (kasa açısı, kimse yok): depo kapısı gıcırdayarak açılır, karanlıktan
bahçe cücesi (B10'daki porselen cüce) elinde mühürlü zarfla çıkar -> İÇ: cüce kadraja girer, aralarında durur, zarfı Ece'ye uzatır;
anne: "Bu ne lan?!" ... "Oha... Çok tatlıymış!" (eğilir, elleri yanaklarında) -> Ece zarfı alır -> cüce anneye döner, orta parmak
(yüzü hep aynı tatlı gülümseme) -> sekerek çıkar -> anne: "Edepsiz! Yerden bitme!" -> MEKTUP (Sabri'nin sesi; satırlar okundukça
belirir) / Ece okurken / anne omzundan bakar -> "Ne diyooo, oluum?!" -> tartışma -> Ece dönüp: "Eee, sonra para nasıl kazancaz?..."
-> cam kapının ardında Berkay belirir, otomatik kapı açılır: "Animasyon işi kazandırmıyo!" ve gider -> "Anne, bana güven. Git." ->
"(Üff) Tamam." anne çıkar; Ece mektupla yalnız kalır, depoya bakar.
Kütüphane: tools/hareket.py (yürüyüş hızı, jest, dönüş, dinleyen tepkisi, kamera). Kurallar: docs/goruntu-kalite-rehberi.md
"""
import json
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

EP = "724-14-p4"
VF = 2 / 30
MS = json.load(open(f"{K}/public/voice/724-14-p4-ses/manifest.json"))
SEC = {"E1": "A_01", "A1": "A_02", "A2": "A_03", "A3": "A_04", "S1": "A_05", "A4": "A_06", "E2": "A_07", "A5": "A_08", "E3": "A_09",
       "A6": "A_10", "E4": "A_11", "B1": "A_12", "E5": "A_13", "A7": "A_14"}
TAKE = {r: dict(MS[k]) for r, k in SEC.items()}
# altyazı: "slaym" okunuşu ile üretildi, yazımı "slime"
TAKE["E4"]["text"] = TAKE["E4"]["text"].replace("slaym", "slime")
TAKE["E4"]["words"] = [dict(w, w=w["w"].replace("slaym", "slime")) for w in TAKE["E4"]["words"]]
TAKE["A7"]["text"] = "(Üff...) Tamam."
D = {r: float(TAKE[r]["duration"]) for r in TAKE}
WHO = {r: {"A": "anne724", "E": "ece_sivil", "B": "oyuncu724", "S": "sabri"}[r[0]] for r in TAKE}
LABEL = {r: {"A": "ANNE", "E": "ECE", "B": "BERKAY", "S": "SABRİ (mektup)"}[r[0]] for r in TAKE}
R3, fr = H.R3, H.fr

BAS = {"E1": 0.15, "A1": 6.9, "A2": 8.2, "A3": 12.6, "S1": 15.2, "A4": 32.3, "E2": 34.5, "A5": 37.0, "E3": 41.15, "A6": 42.7,
       "E4": 49.1, "B1": 55.9, "E5": 59.4, "A7": 62.2}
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


C_DEPO, C_IC2, C_MEK1, C_ECE_OKU, C_MEK2, C_ANNE_OKU, C_MEK3, C_IC3 = 1.9, 6.4, 15.0, 19.6, 23.6, 27.9, 30.0, 32.2
DEPO0, DEPO1 = 2.0, 3.6
CUCE_IC0, CUCE_DUR = 6.4, 7.75
ZARF_AL = 10.5
PARMAK = 11.15
CUCE_GIT = 12.25
KAPI_B0 = 55.4
ANNE_GIT = ve("A7") + 0.2
SON = R3(ANNE_GIT + 2.6)
ECE_P, ANNE_P = (380, 1880, 1180), (790, 1860, 1160)

# ================= ECE =================
ece = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.3, sacGuc=[[0, 1.2]], konus=konus("ece_sivil"), yer=[[0, *ECE_P]],
                 dogalAra=[[1.2, 6.2], [12.6, 99]], duygu=[[0, "sok"], [1.2, "korkmus"], [6.6, "saskin"], [ZARF_AL, "supheli"], [PARMAK + 0.1, "saskin"],
                                                         [C_MEK1, "dusunceli"], [ss("E2") - 0.1, "kararli"], [ss("E4") - 0.1, "alayci"], [ss("E5") - 0.2, "kararli"], [ve("A7"), "dusunceli"]],
                 gozSok=[[0, 1], [1.2, 0.6], [6.4, 0.6], [7.0, 0.3], [9.0, 0]], elPozR=[[0, "acik"]])
H.anahtar(ece, "bak", 0, 0.28, 0.0, 0)
H.don(ece, 1.95, (0.28, 0.0, 0), (-0.25, -0.05, 0))                  # depo gıcırtısı: önce gözler, sonra baş (depo kameranın sol arkasında)
H.don(ece, CUCE_IC0 + 0.3, (-0.25, -0.05, 0), (0.08, 0.4, 0))       # cüceye aşağı bakar
H.anahtar(ece, "bak", ZARF_AL + 0.4, 0.05, 0.38, 0)
H.don(ece, CUCE_GIT + 0.2, (0.05, 0.38, 0), (0.25, 0.2, 0))         # cüce sağa çıkar
H.anahtar(ece, "bak", C_MEK1 + 0.1, 0.05, 0.35, 0)                   # mektuba bakar (elinde)
H.anahtar(ece, "bak", ss("A4"), 0.05, 0.35, 0)
H.don(ece, ss("A4") + 0.3, (0.05, 0.35, 0), (0.3, 0.02, 0))          # anneye
H.don(ece, ss("E4") - 0.3, (0.3, 0.02, 0), (0.34, -0.02, 0))         # "Ece dönüp"
H.don(ece, ss("B1") - 0.05, (0.34, -0.02, 0), (0.02, -0.08, 0))      # arkadaki kapıya (kameraya doğru, arkasında) -> sesle döner
H.don(ece, ve("B1") + 0.3, (0.02, -0.08, 0), (0.3, 0.0, 0))
H.don(ece, ANNE_GIT + 0.2, (0.3, 0.0, 0), (0.45, 0.0, 0))            # annenin arkasından
H.don(ece, ANNE_GIT + 1.4, (0.45, 0.0, 0), (-0.2, 0.12, 0))          # depoya
# eller: zarfı alır, mektubu tutar
H.anahtar(ece, "elR", 0, *H.GEVSEK_R); H.anahtar(ece, "elL", 0, *H.GEVSEK_L)
H.jest(ece, "elR", ZARF_AL - 0.35, H.GEVSEK_R, (70, -380), sure=0.3)
H.jest(ece, "elR", ZARF_AL + 0.2, (70, -380), (90, -560), sure=0.35)
H.anahtar(ece, "elR", C_IC3, 90, -560); H.jest(ece, "elR", ss("E4") + 0.2, (90, -560), (125, -500), sure=0.3)
H.anahtar(ece, "elL", ss("E4") + 0.3, *H.GEVSEK_L); H.jest(ece, "elL", ss("E4") + 0.5, H.GEVSEK_L, (-150, -600), sure=0.3)   # "slime?" el açılır
H.jest(ece, "elL", ss("E4") + 3.0, (-150, -600), H.BEL_L, sure=0.3)
ece["dirsekDisL"] = [[0, 0], [ss("E4") + 3.3, 0], [ss("E4") + 3.6, 0.7], [ss("E5"), 0.7], [ss("E5") + 0.2, 0]]
ece["tutR"] = [[0, None], [ZARF_AL, "zarf"], [C_MEK1, "mektupAcik"]]
ece["elPozR"] = [[0, "acik"], [ZARF_AL - 0.05, "tut"]]
ece["tilt"] = [[0, 0], [ss("E4"), 0], [ss("E4") + 2.6, 6], [ss("E4") + 4.5, -3], [ve("E4"), 0]]
H.dinle(ece, [(ss("A5"), ve("A5")), (ss("A6"), ve("A6"))], tohum=5, bas=False)
H.bitir(ece)

# ================= ANNE =================
anne = H.karakter("anne724", oje="#e8b8a0", konus=konus("anne724"), yer=[[0, *ANNE_P]],
                  dogalAra=[[0, 8.0], [11.0, 99]],
                  duygu=[[0, "uzgun"], [1.9, "korkmus"], [ss("A1") - 0.1, "sok"], [ss("A2") + 0.4, "mutlu"], [PARMAK + 0.05, "sok"], [ss("A3") - 0.1, "ofkeli"],
                         [C_MEK1, "dusunceli"], [ss("A4") - 0.1, "sok"], [ss("A5") - 0.1, "korkmus"], [ss("A6") - 0.1, "ofkeli"], [ss("E4") + 1.0, "supheli"],
                         [ss("B1"), "saskin"], [ss("E5"), "uzgun"]])
H.anahtar(anne, "bak", 0, -0.28, 0.02, 0)
H.don(anne, 2.05, (-0.28, 0.02, 0), (-0.35, -0.05, 0))
H.don(anne, CUCE_IC0 + 0.4, (-0.35, -0.05, 0), (-0.1, 0.42, 0))
H.anahtar(anne, "bak", PARMAK + 0.3, -0.05, 0.42, 0)
H.don(anne, CUCE_GIT + 0.3, (-0.05, 0.42, 0), (0.3, 0.25, 0))
H.anahtar(anne, "bak", C_MEK1, -0.25, 0.3, 0)                         # Ece'nin elindeki mektuba
H.anahtar(anne, "bak", ss("A4"), -0.25, 0.3, 0)
H.don(anne, ss("A4") + 0.1, (-0.25, 0.3, 0), (-0.3, 0.0, 0))
H.don(anne, ss("B1") - 0.05, (-0.3, 0.0, 0), (-0.05, -0.08, 0))
H.don(anne, ve("B1") + 0.3, (-0.05, -0.08, 0), (-0.3, 0.0, 0))
# "Oha çok tatlıymış": eğilir, eller yanaklarda; orta parmakta doğrulur; "Edepsiz": işaret
anne["egil"] = [[0, 0], [ss("A2") + 0.3, 0], [ss("A2") + 0.7, -7], [PARMAK, -7], [PARMAK + 0.25, 1], [PARMAK + 0.6, 0]]
H.anahtar(anne, "elL", 0, *H.GEVSEK_L); H.anahtar(anne, "elR", 0, *H.GEVSEK_R)
H.jest(anne, "elL", ss("A2") + 0.4, H.GEVSEK_L, (-70, -700), sure=0.35)
H.jest(anne, "elR", ss("A2") + 0.45, H.GEVSEK_R, (70, -700), sure=0.35)
H.jest(anne, "elL", PARMAK + 0.2, (-70, -700), H.GEVSEK_L, sure=0.3)
H.jest(anne, "elR", PARMAK + 0.25, (70, -700), (70, -620), sure=0.25)
H.jest(anne, "elR", ss("A3") + 0.1, (70, -620), (230, -640), sure=0.3)       # cücenin gittiği yöne işaret
H.jest(anne, "elR", ve("A3") + 0.1, (230, -640), H.GEVSEK_R, sure=0.3)
H.jest(anne, "elL", ss("A6") + 2.2, H.GEVSEK_L, (-230, -560), sure=0.3)      # "Yürü eve gidiyoruz": Ece'ye/ kapıya el
H.jest(anne, "elL", ss("A6") + 4.0, (-230, -560), H.BEL_L, sure=0.35)
anne["dirsekDisL"] = [[0, 0], [ss("A6") + 4.3, 0], [ss("A6") + 4.6, 0.7], [ss("E5"), 0.7], [ss("E5") + 0.2, 0]]
anne["elPozL"] = [[0, "acik"], [ss("A6") + 4.2, "tut"], [ss("E5") + 0.2, "acik"]]
anne["elPozR"] = [[0, "acik"], [ss("A3") + 0.2, "isaret"], [ve("A3") + 0.2, "acik"]]
H.dinle(anne, [(ss("E2"), ve("E2")), (ss("E3"), ve("E3")), (ss("E4"), ve("E4") - 1.0)], tohum=8, bas=False)
H.yuru(anne, ANNE_GIT, ANNE_P, (1180, 1880, 1180))
H.bitir(anne)

# ================= CÜCE =================
cuce_ic = {"v": 0, "gor": CUCE_IC0, "bit": 13.6, "yon": 1,
           "yer": [[CUCE_IC0, 1080, 1905, 1180], [CUCE_DUR, 600, 1900, 1180], [CUCE_GIT, 600, 1900, 1180], [13.5, 1120, 1905, 1180]],
           "yuru": [[CUCE_IC0, CUCE_DUR], [CUCE_GIT, 13.5]],
           "kol": [[0, "mektup"], [CUCE_DUR + 0.2, "mektup"], [ZARF_AL + 0.1, "yan"], [PARMAK, "parmak"], [CUCE_GIT, "yan"]],
           "kafa": [[0, 0], [CUCE_DUR, 0], [CUCE_DUR + 0.2, -0.6], [ZARF_AL + 0.2, -0.6], [PARMAK - 0.15, 0.8], [CUCE_GIT, 0.8], [CUCE_GIT + 0.15, 0]],
           "egil": [[0, 0], [PARMAK - 0.1, 0], [PARMAK + 0.05, -4], [PARMAK + 0.4, 0]]}
cuce_depo = {"v": 0, "gor": 3.3, "yon": 1, "yer": [[3.3, 1000, 1345, 860], [3.9, 990, 1350, 880], [6.4, 830, 1420, 1000]], "yuru": [[3.9, 6.4]],
             "kol": [[0, "mektup"]], "kafa": [[0, 0], [3.5, -0.5], [4.3, 0]]}

# ================= BERKAY (cam kapının ardında) =================
berkay = H.karakter("oyuncu724", konus=konus("oyuncu724"), gor=KAPI_B0 - 0.6, bit=59.4, yer=[[0, 430, 1252, 620]],
                    duygu=[[0, "kararli"], [ss("B1"), "alayci"]], bak=[[0, 0.3, 0, 0], [KAPI_B0, 0.0, -0.02, 0], [ve("B1") + 0.1, 0.3, 0, 0]])
H.yuru(berkay, KAPI_B0 - 0.6, (430, 1252, 620), (560, 1258, 630))
H.jest(berkay, "elR", ss("B1") + 0.1, H.GEVSEK_R, (150, -760), sure=0.25)        # ağzının yanında el (bağırır)
H.jest(berkay, "elR", ve("B1"), (150, -760), H.GEVSEK_R, sure=0.3)
H.yuru(berkay, ve("B1") + 0.15, (560, 1258, 630), (740, 1256, 625))
H.bitir(berkay)

# ================= KAMERA / KURGU =================
CAM, KURGU = {}, []
tek_ece, tek_anne = H.yuz_kadraj(ECE_P, "yakin"), H.yuz_kadraj(ANNE_P, "yakin")
H.kes(CAM, KURGU, 0, "marketIc13", 420, 1150, 1.6); H.it(CAM, C_DEPO - 0.01, "marketIc13", 430, 1140, 1.68)          # P3'ün son çekiminden: Ece yakın
H.kes(CAM, KURGU, C_DEPO, "marketKasa13", 905, 1150, 1.6); H.it(CAM, 4.0, "marketKasa13", 915, 1190, 1.75); H.it(CAM, C_IC2 - 0.01, "marketKasa13", 870, 1230, 1.6)
H.kes(CAM, KURGU, C_IC2, "marketIc13", 590, 1380, 1.12); H.it(CAM, PARMAK - 0.2, "marketIc13", 600, 1420, 1.2)
H.it(CAM, PARMAK + 0.05, "marketIc13", 620, 1600, 1.6); H.it(CAM, CUCE_GIT, "marketIc13", 620, 1600, 1.62)        # orta parmak: cüceye hızlı itme
H.it(CAM, CUCE_GIT + 0.4, "marketIc13", 600, 1380, 1.14); H.it(CAM, C_MEK1 - 0.01, "marketIc13", 650, 1300, 1.3)
H.kes(CAM, KURGU, C_MEK1, "mektup13", 540, 900, 1.0); H.it(CAM, C_ECE_OKU - 0.01, "mektup13", 540, 940, 1.08)
H.kes(CAM, KURGU, C_ECE_OKU, "marketIc13", *tek_ece); H.it(CAM, C_MEK2 - 0.01, "marketIc13", tek_ece[0] + 60, tek_ece[1] - 20, tek_ece[2] * 0.92)
H.kes(CAM, KURGU, C_MEK2, "mektup13", 540, 1060, 1.05); H.it(CAM, C_ANNE_OKU - 0.01, "mektup13", 540, 1120, 1.12)
H.kes(CAM, KURGU, C_ANNE_OKU, "marketIc13", *tek_anne); H.it(CAM, C_MEK3 - 0.01, "marketIc13", tek_anne[0], tek_anne[1] - 10, tek_anne[2] * 1.05)
H.kes(CAM, KURGU, C_MEK3, "mektup13", 540, 1300, 1.15); H.it(CAM, C_IC3 - 0.01, "mektup13", 540, 1330, 1.3)
H.kes(CAM, KURGU, C_IC3, "marketIc13", 600, 1330, 1.18); H.it(CAM, ss("E2") - 0.1, "marketIc13", 600, 1330, 1.2)
H.it(CAM, ss("E4") - 0.2, "marketIc13", 590, 1340, 1.18); H.it(CAM, ss("B1") - 0.3, "marketIc13", 560, 1300, 1.08)
H.it(CAM, ve("B1") + 0.3, "marketIc13", 560, 1290, 1.1); H.it(CAM, ANNE_GIT, "marketIc13", 560, 1330, 1.18)
H.it(CAM, SON, "marketIc13", tek_ece[0] + 40, tek_ece[1] + 30, tek_ece[2] * 0.9)

SATIR = ["bu mektup sana ulaştıysa", "ben ölmüşüm demektir.", "Bu gece mağazada halletmem", "gereken işler olduğu için kalıyorum.",
         "Kimse bir geceden uzun", "çalışamadı burada,", "sen iki geceyi atlattın.", "Burası artık sana emanet.", "Dikkatli ol. Kurallara uy!"]
SW = [2, 6, 9, 13, 18, 22, 24, 28, 32]           # her satırın ilk kelimesinin (A_05) sırası
satirlar = [[ws("S1", i), y] for i, y in zip(SW, SATIR)]

ORTAK = {"kurgu": KURGU, "cam": CAM, "titre": {"marketIc13": 0.8, "marketKasa13": 0.6, "mektup13": 0.3},
         "kar": {"marketIc13": {"ece": ece, "anne": anne, "berkay": berkay, "cuce": cuce_ic}, "marketKasa13": {"cuce": cuce_depo}},
         "depo": [[0, 0], [DEPO0, 0], [DEPO0 + 0.5, 0.15], [DEPO1, 1.0], [12.0, 1.0]], "mkapi": [[0, 0], [KAPI_B0, 0], [KAPI_B0 + 0.4, 1], [ve("B1") + 0.6, 1], [ve("B1") + 1.2, 0]],
         "satirlar": satirlar, "saat": "20:51", "gren": [[0, 0.05]]}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/b8_floresan", 0.16, sure=SON), E(DEPO0 - 0.1, "b13_kapi_gicirti", 0.55), E(3.9, "b10e_cuce_adim", 0.45, sure=2.4),
       E(CUCE_IC0, "b10e_cuce_adim", 0.5, sure=CUCE_DUR - CUCE_IC0), E(ZARF_AL, "el_kagit", 0.45), E(PARMAK, "whoosh", 0.2), E(PARMAK + 0.02, "b12p2_tik", 0.5),
       E(CUCE_GIT, "b10e_cuce_adim", 0.5, sure=1.2), E(C_MEK1 - 0.3, "el_kagit", 0.5), E(KAPI_B0, "asansor_kapi", 0.35), E(ve("B1") + 0.6, "asansor_kapi", 0.3),
       E(ANNE_GIT, "ayak_sesleri", 0.3, sure=2.0)]


def ins(t0, dur):
    return {"type": "insert", "dur": dur, "kind": "b13_wc", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    for ad, q in (("ece", ece), ("anne", anne), ("berkay", berkay)):
        for u in H.hiz_kontrol(q, ad):
            print("UYARI", u)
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
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Mektup", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Parça 4", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; replikler " + ", ".join(f"{r} {ss(r)}-{ve(r)}" for r in sira))
