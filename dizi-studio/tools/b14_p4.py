"""7/24 Bölüm 13 (dosyalar 724-14-*), Parça 4 (kullanıcı metni AYNEN: bolumler.md "Bölüm 13, Parça 4"; doğaçlama serbest).
v2 (görüntü yönetmeni, B13 inceleme): MARKET İÇİ artık YAN DÜNYASINDA (sets/market724yan.tsx, Inserts18 "b8_market" görünüm "yan"):
karakterler dünya konumunda (yerW), kamera çekim başına gerçek konum/hedef/odak (yanKam). Kat planı (metre, X doğu, Z kuzey):
  tezgâh X -2.2..1.35, Z 0..0.65 | DEPO kapısı arka duvarda X 1.05..1.9, Z 1.9 | GİRİŞ (sürgülü cam) doğu duvarı X 5.4, Z -2.7..-1.1
  Ece (0.75, -0.8) solda, anne (2.35, -0.9) sağda, ikisi de tezgâhın önünde (müşteri tarafı); depo kapısı İKİSİNİN ARASINDA arkada.
  Bütün kameralar güney tarafta (Z < -0.9): Ece hep solda, anne hep sağda (180°). Depo = arkada orta-yukarı; giriş = sağda.
Akış: Ece yakın "Hassiktir!" -> GENİŞ: depo gıcırdar, ikisi arkaya döner, kapı karanlığa açılır -> ALÇAK (cüce boyu): karanlıktan
cüce çıkar, aralarından geçip önlerinde durur -> ORTA ÜÇLÜ: zarfı Ece'ye uzatır; anne "Bu ne lan?!" -> anne YAKIN "Oha... Çok
tatlıymış!" (eğilir, iki el yanaklarda) -> Ece zarfı alır -> ALÇAK: cüce anneye döner, orta parmak (yüzü hep tatlı) -> GENİŞ: cüce
sekerek DEPOYA GERİ girer (kullanıcı metni), kapı kapanır; anne "Edepsiz! Yerden bitme!" -> MEKTUP (Sabri sesi; satırlar okundukça
yazılır) / Ece yakın ("ölmüşüm") / mektup / DEPO kapısı (floresan cızırdar) / anne Ece'nin omzundan ("iki geceyi": gözü Ece'ye) /
mektup / Ece yakın ("Kurallara uy!") -> tartışma (karşılıklı tekler) -> Berkay giriş camının ardında, kapı açılır, bağırır, gider ->
"Anne, bana güven. Git." -> "(Üff...) Tamam." anne girişe yürüyüp çıkar; Ece yalnız, depoya bakar.
Kütüphane: tools/hareket.py (yan_cek, yan_kes/yan_it, yan_yuru, jest, don, dinle). Kurallar: docs/goruntu-kalite-rehberi.md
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


SESSIZ = {"A4"}     # kullanıcı: "Ne diyooo oluum" repliği kaldırıldı; an annenin sözsüz şok tepkisiyle geçer (zamanlama korunur)


def konus(who):
    return [{"t": ss(r), "cues": TAKE[r]["mouth"]} for r in L if WHO[r] == who and r not in SESSIZ]


# ------------------------------------------------------------------ zaman çizelgesi
GICIR = 1.7                       # depo gıcırtısı replik biter bitmez (ses görüntüden önce: J-cut)
DEPO_AC0, DEPO_AC1 = 1.95, 3.3    # kapı karanlığa ağır ağır aralanır; 1,4 sn kimse yok
CUCE_CIK = 3.3                    # karanlıkta önce kırmızı külah ucu, sonra sakal (motor: depoda karanlık, kapıdan çıkınca aydınlanır)
CUCE_DUR = 7.7
ZARF_AL = 10.45
PARMAK = 11.2
CUCE_GIT = 12.25
CUCE_ICERI = 14.7                 # cüce depoya girer; kapı aralık kalır
DEPO_TIK = 24.75                  # "Kimse bir geceden uzun...": aralıktaki külah geri çekilir, kapı tık diye kapanır
KAPI_B0 = 55.75                   # Berkay giriş camında
ANNE_GIT = R3(ve("A7") + 0.25)

W_A, W_A2 = (0.75, -0.8), (1.5, -0.88)           # anne SOLDA (batı); mektubu okumak için Ece'nin sol omzuna gelir
W_E, W_E2 = (2.35, -0.9), (2.1, -0.98)           # Ece SAĞDA (doğu; dış çekimle aynı taraf); zarfı almak için yarım adım
W_C0, W_C1, W_C2 = (1.47, 2.35), (1.6, 0.95), (1.58, -1.3)   # cüce: depo içi -> tezgâhın ucu -> ikisinin arasında, önde
BOY_E, BOY_A, BOY_B = 1.62, 1.6, 1.78
SAG, SOL = 1, -1

# ================= ECE (sağda) =================
ece = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.3, sacGuc=[[0, 1.2]], konus=konus("ece_sivil"), _boy=BOY_E,
                 dogalAra=[[0, 1.9], [4.0, ZARF_AL - 0.6], [ZARF_AL + 1.0, 99]],
                 duygu=[[0, "sok"], [GICIR + 0.1, "korkmus"], [6.6, "saskin"], [ZARF_AL, "supheli"], [PARMAK + 0.1, "saskin"],
                        [14.6, "dusunceli"], [ws("S1", 7) - 0.1, "uzgun"], [ws("S1", 24), "korkmus"], [ws("S1", 28), "dusunceli"], [ws("S1", 32), "kararli"],
                        [ss("A4"), "supheli"], [ss("E2") - 0.1, "kararli"], [ss("A6") + 2.5, "uzgun"], [ss("E4") - 0.1, "alayci"],
                        [ss("B1"), "saskin"], [ve("B1") + 0.3, "supheli"], [ss("E5") - 0.2, "kararli"], [ve("A7"), "uzgun"], [ANNE_GIT + 2.4, "korkmus"]],
                 gozSok=[[0, 1], [1.2, 0.6], [6.4, 0.6], [7.0, 0.3], [9.0, 0], [ws("S1", 7), 0], [ws("S1", 7) + 0.2, 0.5], [ws("S1", 9), 0]])
SON_GEC = None    # aşağıda (anne çıkışından sonra) doldurulur
ece["yerW"] = [[0, *W_E, BOY_E, 0]]
H.yan_yuru(ece, ZARF_AL - 0.75, W_E, W_E2)
H.anahtar(ece, "yerW", ss("A6") + 3.15, *W_E2, BOY_E, 0)       # "Yürü": anne bileğinden çeker, Ece bir adım kayar ve direnir
H.anahtar(ece, "yerW", ss("A6") + 3.45, W_E2[0] - 0.12, W_E2[1], BOY_E, 0)
H.anahtar(ece, "yerW", ss("A6") + 4.4, W_E2[0] - 0.12, W_E2[1], BOY_E, 0)
H.anahtar(ece, "yerW", ss("A6") + 4.9, *W_E2, BOY_E, 0)
EB = [(0, (-0.3, 0.02, -0.2))]


def ebak(q, liste, t, v, hizli=False):
    a = liste[-1][1]
    if hizli:
        H.anahtar(q, "bak", t, *a); H.anahtar(q, "bak", t + 0.15, *v)
    else:
        H.don(q, t, a, v)
    liste.append((t, v))


# bakış: + = ekranda sağ, lookY + = aşağı. Anne Ece'nin solunda; depo ikisinin arasında arkada (Ece için sol-yukarı, baş döner);
# giriş sağda; cüce önlerinde ortada (Ece için sol-aşağı); Ece'nin mektubu sol elinde (aşağı-sol)
H.anahtar(ece, "bak", 0, *EB[0][1])
ebak(ece, EB, GICIR + 0.05, (-0.26, -0.18, -0.42))        # gıcırtı: önce gözler, sonra baş
ebak(ece, EB, 4.4, (-0.2, 0.1, -0.3))                      # cüce yaklaşır: bakış iner
ebak(ece, EB, CUCE_DUR - 0.5, (-0.24, 0.44, -0.22))        # önünde duran cüceye (baş da eğilir: tilt/egil)
ebak(ece, EB, 8.6, (-0.32, 0.0, -0.25))                    # anneye ("tatlıymış"?! inanamaz)
ebak(ece, EB, 9.6, (-0.24, 0.42, -0.2))                    # cüceye geri, zarfa uzanır
ebak(ece, EB, PARMAK + 0.1, (-0.28, 0.3, -0.2))
ebak(ece, EB, CUCE_GIT + 0.7, (-0.24, -0.12, -0.38))       # cüce depoya dönerken arkasından
ebak(ece, EB, 14.3, (-0.12, 0.36, -0.08))                  # zarfa / mektuba (sol elinde)
ebak(ece, EB, ws("S1", 24) + 0.25, (-0.24, -0.15, -0.38))  # "sen iki geceyi atlattın": gözünü kâğıttan depoya kaldırır
ebak(ece, EB, ws("S1", 28), (-0.12, 0.36, -0.08))
ebak(ece, EB, ws("S1", 33) + 0.1, (-0.24, -0.15, -0.38))   # "Kurallara uy!": yine depoya
ebak(ece, EB, ss("A4") + 0.2, (-0.32, 0.0, -0.25))         # anneye
ebak(ece, EB, ss("E3") - 0.2, (-0.22, -0.14, -0.38))       # "Sonra anlatırım": gözü önce depoya kayar
ebak(ece, EB, ss("E3") + 0.7, (-0.32, 0.0, -0.25))
ebak(ece, EB, ss("A6") + 4.6, (0.14, 0.12, 0.1))           # "marketi de yarın satıyoruz": gözünü kaçırır (sağa-aşağı)
ebak(ece, EB, ss("E4") - 0.35, (-0.34, -0.02, -0.28))      # "Ece dönüp": anneye döner
ebak(ece, EB, ss("B1") - 0.12, (0.45, 0.0, 0.42), hizli=True)   # girişten gelen ses: sağa
ebak(ece, EB, ve("B1") + 0.6, (-0.32, 0.0, -0.25))
ebak(ece, EB, ANNE_GIT + 0.3, (0.42, 0.0, 0.4))            # annenin arkasından (girişe)
ebak(ece, EB, ANNE_GIT + 2.6, (-0.24, -0.18, -0.42))       # yalnız: depoya döner
# eller: zarfı SOL eliyle alır (cüce solunda), mektup sol elinde; 34,5'te katlar, sağ eline geçirir, aşağıda tutar
H.anahtar(ece, "elR", 0, *H.GEVSEK_R); H.anahtar(ece, "elL", 0, *H.GEVSEK_L)
H.anahtar(ece, "elR", 0, 35, -565)                                            # P3 sonundan: eli göğsünde
H.jest(ece, "elR", 1.6, (35, -565), H.GEVSEK_R, sure=0.4)
H.jest(ece, "elL", ZARF_AL - 0.45, H.GEVSEK_L, (-178, -360), sure=0.32)       # cüceye eğilip uzanır
H.jest(ece, "elL", ZARF_AL + 0.15, (-178, -360), (-95, -560), sure=0.4)       # zarfı göğüs önüne alır
H.jest(ece, "elR", 14.25, H.GEVSEK_R, (30, -585), sure=0.35)                  # mührü kırar, açar (iki el), sağ el iner
H.jest(ece, "elR", 15.3, (30, -585), H.GEVSEK_R, sure=0.35)
EL_MEKTUP = (-85, -515)
H.anahtar(ece, "elL", 15.2, *EL_MEKTUP)
# anne omuzdan okumaya çalışır: Ece'nin bileğini kendine çeker, Ece geri çeker (iki kez)
CEK = [(25.55, 25.9), (26.05, 26.3)]
for a, b in CEK:
    H.jest(ece, "elL", a, EL_MEKTUP, (-160, -505), sure=0.22, hazirlik=0.0)
    H.jest(ece, "elL", b, (-160, -505), EL_MEKTUP, sure=0.2, hazirlik=0.0)
H.anahtar(ece, "elL", ss("E2") + 0.1, *EL_MEKTUP)
H.jest(ece, "elL", ss("E2") + 0.2, EL_MEKTUP, (-20, -560), sure=0.3)          # katlar (iki el)
H.jest(ece, "elR", ss("E2") + 0.2, H.GEVSEK_R, (40, -560), sure=0.3)
H.jest(ece, "elL", ss("E2") + 0.95, (-20, -560), H.GEVSEK_L, sure=0.32)
H.jest(ece, "elR", ss("E2") + 1.0, (40, -560), (125, -450), sure=0.32)        # katlı mektup sağ elinde, aşağıda
H.jest(ece, "elL", ss("E4") + 0.55, H.GEVSEK_L, (-150, -520), sure=0.3)        # "slime?": avuç anneye açılır
H.jest(ece, "elL", ss("E4") + 3.1, (-150, -520), H.GEVSEK_L, sure=0.32)
H.jest(ece, "elR", ss("E4") + 3.3, (125, -450), H.BEL_R, sure=0.32)            # "yapay zeka animasyonu": mektuplu el bele
ece["dirsekDisR"] = [[0, 0], [ss("E4") + 3.5, 0], [ss("E4") + 3.8, 0.6], [ss("B1") - 0.2, 0.6], [ss("B1") + 0.2, 0]]
H.jest(ece, "elR", ss("B1") - 0.2, H.BEL_R, (125, -450), sure=0.3)
ece["tutL"] = [[0, None], [ZARF_AL, "zarf"], [14.55, "mektupAcik"], [ss("E2") + 0.7, None]]
ece["tutR"] = [[0, None], [ss("E2") + 0.7, "zarf"]]
ece["elPozL"] = [[0, "acik"], [ZARF_AL - 0.08, "tut"], [ss("E2") + 0.75, "acik"], [ss("E4") + 0.55, "avucIc"], [ss("E4") + 3.2, "acik"]]
ece["elPozR"] = [[0, "tut"], [1.7, "acik"], [ss("E2") + 0.65, "tut"]]
ece["egil"] = [[0, 0], [CUCE_DUR - 0.4, 0], [CUCE_DUR, 3], [ZARF_AL - 0.5, 3], [ZARF_AL - 0.15, 7], [ZARF_AL + 0.3, 7], [ZARF_AL + 0.7, 0],
               [ss("A6") + 3.2, 0], [ss("A6") + 3.45, -6], [ss("A6") + 4.4, -6], [ss("A6") + 4.8, 0]]       # cüceye eğilir; bileği çekilince geriye direnir
ece["tilt"] = [[0, 0], [CUCE_DUR - 0.5, 0], [CUCE_DUR, -5], [ZARF_AL + 0.6, -5], [ZARF_AL + 1.0, 0],
               [ss("E4"), 0], [ss("E4") + 2.6, -6], [ss("E4") + 4.5, 3], [ve("E4"), 0]]
H.dinle(ece, [(ss("A4"), ve("A4")), (ss("A5"), ve("A5")), (ss("A7"), ve("A7"))], tohum=5)

# ================= ANNE (solda) =================
anne = H.karakter("anne724", oje="#e8b8a0", konus=konus("anne724"), _boy=BOY_A,
                  dogalAra=[[0, 8.3], [12.9, 25.3], [26.6, ss("A6") + 2.9], [ss("A6") + 4.9, ss("E5")], [ve("E5") + 0.3, 99]],
                  duygu=[[0, "uzgun"], [GICIR + 0.15, "korkmus"], [ss("A1") - 0.1, "sok"], [ss("A2") + 0.35, "mutlu"], [PARMAK + 0.08, "sok"], [ss("A3") - 0.1, "ofkeli"],
                         [15.0, "dusunceli"], [25.5, "supheli"], [ws("S1", 25), "sok"], [ws("S1", 28), "korkmus"], [ss("A4") - 0.1, "sok"], [ss("A5") - 0.1, "korkmus"],
                         [ss("A6") - 0.1, "ofkeli"], [ss("E4") + 1.0, "supheli"], [ss("B1"), "saskin"], [ve("B1") + 0.5, "supheli"], [ss("E5"), "uzgun"]])
anne["yerW"] = [[0, *W_A, BOY_A, 0]]
H.anahtar(anne, "yerW", ss("A1"), *W_A, BOY_A, 0)          # "Bu ne lan?!": yarım adım geri, sonra "tatlıymış"ta geri gelir
H.anahtar(anne, "yerW", ss("A1") + 0.3, W_A[0] - 0.12, W_A[1] + 0.04, BOY_A, 0)
H.anahtar(anne, "yerW", ss("A2") + 0.2, W_A[0] - 0.12, W_A[1] + 0.04, BOY_A, 0)
H.anahtar(anne, "yerW", ss("A2") + 0.75, *W_A, BOY_A, 0)
H.yan_yuru(anne, 15.25, W_A, W_A2)                         # mektubu okumak için Ece'nin omzuna (mektup çekiminde, ekran dışı)
AB = [(0, (0.3, 0.02, 0.2))]
H.anahtar(anne, "bak", 0, *AB[0][1])
ebak(anne, AB, GICIR + 0.15, (0.24, -0.18, 0.42))
ebak(anne, AB, 4.6, (0.18, 0.1, 0.3))
ebak(anne, AB, CUCE_DUR - 0.4, (0.24, 0.44, 0.2))
ebak(anne, AB, CUCE_GIT + 0.75, (0.22, -0.12, 0.36))       # depoya dönen cücenin arkasından
ebak(anne, AB, 16.9, (0.3, 0.32, 0.15))                    # Ece'nin elindeki mektuba
ebak(anne, AB, ws("S1", 25), (0.32, 0.02, 0.25))           # "iki geceyi": gözü mektuptan Ece'ye
ebak(anne, AB, ws("S1", 29), (0.3, 0.32, 0.15))
ebak(anne, AB, ss("A4") - 0.15, (0.12, -0.08, 0.1), hizli=True)   # "Ne diyooo": boşluğa sorar
ebak(anne, AB, ve("A4") - 0.3, (0.32, 0.0, 0.25))
ebak(anne, AB, ss("A6") + 2.9, (0.42, 0.0, 0.38))          # "Yürü, eve gidiyoruz": girişe
ebak(anne, AB, ss("A6") + 4.6, (0.32, 0.0, 0.25))
ebak(anne, AB, ss("B1") - 0.05, (0.45, 0.0, 0.42), hizli=True)
ebak(anne, AB, ve("B1") + 0.7, (0.32, 0.0, 0.25))
ebak(anne, AB, ANNE_GIT - 0.1, (0.42, 0.0, 0.4))           # girişe döner, yürür
anne["egil"] = [[0, 0], [ss("A1"), 0], [ss("A1") + 0.3, 3], [ss("A2") + 0.25, 3], [ss("A2") + 0.7, 7], [PARMAK, 7], [PARMAK + 0.25, -1], [PARMAK + 0.6, 0],
                [17.4, 0], [17.9, 5], [ss("A4") - 0.2, 5], [ss("A4") + 0.1, 0]]
anne["tilt"] = [[0, 0], [ss("A2") + 0.4, 0], [ss("A2") + 0.9, 7], [PARMAK, 7], [PARMAK + 0.3, 0], [25.4, 0], [25.7, 5], [ws("S1", 25), 5], [ws("S1", 25) + 0.3, 0]]
H.anahtar(anne, "elL", 0, *H.GEVSEK_L); H.anahtar(anne, "elR", 0, *H.GEVSEK_R)
# "Oha... Çok tatlıymış!": iki el yanaklara (el sırtı, parmaklar yukarı); orta parmakta donar, sonra yavaşça iner
YANAK_L, YANAK_R = (-74, -722), (74, -722)
H.jest(anne, "elL", ss("A2") + 0.4, H.GEVSEK_L, YANAK_L, sure=0.4)
H.jest(anne, "elR", ss("A2") + 0.46, H.GEVSEK_R, YANAK_R, sure=0.4)
H.anahtar(anne, "elL", 12.35, *YANAK_L); H.anahtar(anne, "elR", 12.35, *YANAK_R)
H.jest(anne, "elL", 12.4, YANAK_L, H.GEVSEK_L, sure=0.5, hazirlik=0)
H.jest(anne, "elR", 12.45, YANAK_R, (95, -430), sure=0.45, hazirlik=0)
H.jest(anne, "elR", ss("A3") + 0.75, (95, -430), (232, -640), sure=0.3)       # "Yerden bitme!": depoya işaret
H.jest(anne, "elR", ve("A3") + 0.1, (232, -640), H.GEVSEK_R, sure=0.3)
# mektup: omzundan okumaya çalışır, Ece'nin (sol) bileğini kendine çeker; Ece geri çeker (iki kez)
BILEK = H.yan_el_hedef(W_A2, W_E2, EL_MEKTUP, BOY_A, BOY_E)
BILEK2 = H.yan_el_hedef(W_A2, W_E2, (-160, -505), BOY_A, BOY_E)
H.jest(anne, "elR", 25.25, H.GEVSEK_R, BILEK, sure=0.28)
for a, b in CEK:
    H.jest(anne, "elR", a, BILEK, BILEK2, sure=0.22, hazirlik=0.0)
    H.jest(anne, "elR", b, BILEK2, BILEK, sure=0.2, hazirlik=0.0)
H.jest(anne, "elR", ws("S1", 25) + 0.1, BILEK, H.GEVSEK_R, sure=0.35)          # "iki geceyi": eli düşer
anne["elPozR"] = [[0, "acik"], [ss("A2") + 0.46, "sirt"], [12.5, "acik"], [ss("A3") + 0.8, "isaret"], [ve("A3") + 0.2, "acik"],
                  [25.4, "tut"], [ws("S1", 25) + 0.2, "acik"]]
anne["elPozL"] = [[0, "acik"], [ss("A2") + 0.4, "sirt"], [12.5, "acik"], [ss("A5") + 0.3, "avucIc"], [ve("A5"), "acik"]]
# A4 "Ne diyooo": eli alnına; A5 avuç yukarı; A6 "Yürü": Ece'nin bileğini tutup çeker, "satıyoruz"da bırakır, el bele
H.jest(anne, "elL", ss("A4") + 0.1, H.GEVSEK_L, (-30, -790), sure=0.32)
H.jest(anne, "elL", ve("A4") + 0.1, (-30, -790), H.GEVSEK_L, sure=0.35)
H.jest(anne, "elL", ss("A5") + 0.3, H.GEVSEK_L, (-130, -470), sure=0.3)
H.jest(anne, "elL", ve("A5") - 0.4, (-130, -470), H.GEVSEK_L, sure=0.3)
TUT0 = H.yan_el_hedef(W_A2, W_E2, H.GEVSEK_L, BOY_A, BOY_E)
TUT1 = (TUT0[0] - 70, TUT0[1] + 5)
H.jest(anne, "elR", ss("A6") + 2.75, H.GEVSEK_R, TUT0, sure=0.3)
H.anahtar(anne, "elR", ss("A6") + 3.15, *TUT0)
H.anahtar(anne, "elR", ss("A6") + 3.45, *TUT1)
H.anahtar(anne, "elR", ss("A6") + 4.4, *TUT1)
H.jest(anne, "elR", ss("A6") + 4.45, TUT1, H.BEL_R, sure=0.4, hazirlik=0)
anne["dirsekDisR"] = [[0, 0], [ss("A6") + 4.7, 0], [ss("A6") + 5.0, 0.6], [ss("E5") + 0.1, 0.6], [ss("E5") + 0.4, 0]]
anne["elPozR"] += [[ss("A6") + 3.0, "tut"], [ss("A6") + 4.5, "acik"]]
anne["egil"] += [[ss("A6") + 3.1, 0], [ss("A6") + 3.45, -4], [ss("A6") + 4.4, -4], [ss("A6") + 4.8, 0]]
# Ece'nin sol eli bileğinden çekilir (anne sürükler)
H.anahtar(ece, "elL", ss("A6") + 3.15, *H.GEVSEK_L)
H.anahtar(ece, "elL", ss("A6") + 3.45, H.GEVSEK_L[0] - 60, H.GEVSEK_L[1] - 10)
H.anahtar(ece, "elL", ss("A6") + 4.4, H.GEVSEK_L[0] - 60, H.GEVSEK_L[1] - 10)
H.anahtar(ece, "elL", ss("A6") + 4.75, *H.GEVSEK_L)
# E5 "Anne, bana güven": Ece annenin elini tutar (tek el), "Git"te bırakır. A7: anne Ece'nin saçını kulağının arkasına sıkıştırır
EL_ANNE = (150, -470)
H.jest(anne, "elR", ss("E5") + 0.2, H.BEL_R, EL_ANNE, sure=0.35)
H.jest(ece, "elL", ss("E5") + 0.25, H.GEVSEK_L, H.yan_el_hedef(W_E2, W_A2, EL_ANNE, BOY_E, BOY_A), sure=0.35)
H.jest(ece, "elL", ws("E5", 3) + 0.05, H.yan_el_hedef(W_E2, W_A2, EL_ANNE, BOY_E, BOY_A), H.GEVSEK_L, sure=0.35)
H.jest(anne, "elR", ws("E5", 3) + 0.1, EL_ANNE, H.GEVSEK_R, sure=0.35)
SAC = H.yan_el_hedef(W_A2, W_E2, (-108, -770), BOY_A, BOY_E)
H.jest(anne, "elR", ve("A7") - 0.5, H.GEVSEK_R, SAC, sure=0.4)
H.jest(anne, "elR", ve("A7") + 0.35, SAC, H.GEVSEK_R, sure=0.35)
anne["elPozR"] += [[ss("E5") + 0.2, "yan"], [ws("E5", 3) + 0.2, "acik"], [ve("A7") - 0.5, "yan"], [ve("A7") + 0.5, "acik"]]
anne["elPozR"].sort(key=lambda k: k[0])
ece["elPozL"] += [[ss("E5") + 0.25, "tut"], [ws("E5", 3) + 0.1, "acik"]]
ece["elPozL"].sort(key=lambda k: k[0])
H.dinle(anne, [(ss("E2"), ve("E2")), (ss("E3"), ve("E3")), (ss("E4"), ve("E4") - 1.0)], tohum=8)
t_ara = H.yan_yuru(anne, ANNE_GIT, W_A2, (2.25, -0.42), hiz=1.2)              # Ece'nin arkasından dolanır (içinden geçmez)
t_kapi = H.yan_yuru(anne, t_ara, (2.25, -0.42), (5.0, -1.75), hiz=1.2)
H.anahtar(anne, "bak", t_kapi + 0.1, 0.42, 0.0, 0.4)
ebak(anne, [(0, (0.42, 0.0, 0.4))], t_kapi + 0.15, (-0.3, 0.0, -0.35))         # eşikte yarım döner, bir an bakar
H.anahtar(anne, "bak", t_kapi + 0.7, -0.3, 0.0, -0.35)
H.anahtar(anne, "bak", t_kapi + 0.95, 0.42, 0.0, 0.4)
t_cik = H.yan_yuru(anne, t_kapi + 0.85, (5.0, -1.75), (6.5, -1.95), hiz=1.2)
SON = R3(t_cik + 4.7)
anne["bit"] = t_cik + 0.1
KOL_IN = R3(SON - 2.6)            # son: depo kolu içeriden yavaşça iner, bırakılır (kapı açılmaz)
ece["gozSok"] += [[R3(KOL_IN + 1.4), 0], [R3(KOL_IN + 1.6), 0.8]]
ece["duygu"] += [[R3(KOL_IN + 1.5), "sok"]]
anne["gizle"] = [[23.7, 25.2]]; ece["gizle"] = [[23.7, 25.2], [KOL_IN, R3(SON - 1.0)]]
H.bitir(anne)
H.bitir(ece)

# ================= BERKAY (dışarıda, giriş camının ardında) =================
berkay = H.karakter("oyuncu724", konus=konus("oyuncu724"), _boy=BOY_B, gor=KAPI_B0 - 1.6, bit=ve("B1") + 2.0,
                    duygu=[[0, "kararli"], [ss("B1"), "alayci"]], bak=[[0, 0.3, 0, 0.25], [KAPI_B0 - 0.2, 0.3, 0, 0.25], [KAPI_B0 + 0.1, -0.35, -0.02, -0.3], [ve("B1") + 0.2, 0.3, 0, 0.3]])
berkay["yerW"] = [[0, 6.1, -3.4, BOY_B, 0]]
H.yan_yuru(berkay, KAPI_B0 - 1.6, (6.1, -3.4), (6.0, -2.0))
H.jest(berkay, "elL", ss("B1") + 0.05, H.GEVSEK_L, (-110, -745), sure=0.25)     # ağzının yanında el (bağırır), hiç durmadan
H.jest(berkay, "elL", ve("B1") - 0.1, (-110, -745), H.GEVSEK_L, sure=0.3)
H.yan_yuru(berkay, ve("B1") + 0.15, (6.0, -2.0), (6.1, -0.4))
H.bitir(berkay)

# ================= CÜCE (porselen bahçe cücesi; yüzü hep aynı tatlı gülümseme) =================
CW = [[0, *W_C0, 0, 0, 0, 0], [CUCE_CIK, W_C0[0], 2.2, 0, 0, 0, 0]]
CW += [[R3(CUCE_CIK + 0.5), W_C0[0], 2.0, 0, 0, 1, 0], [5.2, *W_C1, 0, 0, 1, 0], [R3(CUCE_DUR - 0.2), *W_C2, 0, 0, 1, 0], [CUCE_DUR, *W_C2, 0, 0, 0, 0]]
CW += [[R3(CUCE_DUR + 0.25), *W_C2, 0.6, 0, 0, 0], [ZARF_AL + 0.2, *W_C2, 0.6, 0, 0, 0], [PARMAK - 0.2, *W_C2, -0.8, 0, 0, 0], [CUCE_GIT, *W_C2, -0.8, 0, 0, 0],
       [R3(CUCE_GIT + 0.2), *W_C2, 0, 0, 1, 0], [13.6, *W_C1, 0, 0, 1, 0], [CUCE_ICERI - 0.2, W_C0[0], 2.15, 0, 1, 0], [CUCE_ICERI, W_C0[0], 2.3, 0, 0, 0],
       [DEPO_TIK - 0.5, W_C0[0], 2.15, 0, 0, 0], [DEPO_TIK - 0.1, W_C0[0], 2.5, 0, 0, 0]]
CUCE = {"v": 0, "w": CW, "kol": [[0, "mektup"], [ZARF_AL + 0.1, "yan"], [PARMAK, "parmak"], [CUCE_GIT, "yan"]],
        "yon": [[0, 1], [CUCE_DUR, 1], [R3(CUCE_DUR + 0.15), 1], [PARMAK - 0.3, 1], [R3(PARMAK - 0.12), -1], [CUCE_GIT, -1], [R3(CUCE_GIT + 0.15), 1]],
        "karanlik": 1, "bit": DEPO_TIK + 0.05}

# ================= KAMERA (yanKam) =================
YK = []
K_GENIS = (1.6, 1.62, -4.35, 1.5, 1.0, 0.6, 1000, 0, 960)
c_ece_y = H.yan_cek(*W_E, BOY_E, "yakin", yon=(-0.35, -1), d=2.6, yuz_x=620)
c_ece_y2 = H.yan_cek(*W_E2, BOY_E, "yakin", yon=(-0.35, -1), d=2.6, yuz_x=690)
c_ece_o2 = H.yan_cek(*W_E2, BOY_E, "orta", yon=(-0.35, -1), d=2.8, yuz_x=610, yuz_y=640)
c_anne_y = H.yan_cek(*W_A, BOY_A, "yakin", yon=(0.35, -1), d=2.6, yuz_x=490)
c_anne_y2 = H.yan_cek(*W_A2, BOY_A, "yakin", yon=(0.35, -1), d=2.6, yuz_x=340)
c_anne_o2 = H.yan_cek(*W_A2, BOY_A, "orta", yon=(0.35, -1), d=2.8, yuz_x=470, yuz_y=640)
K_TEPKI = (1.55, 1.42, -3.9, 1.55, 1.3, -0.85, 1650, 0, 760)                       # iki yüz yakın (cüce aralarından gelirken)
K_UCLU = (1.55, 1.25, -3.6, 1.55, 0.95, 0.3, 1040, 0, 980)                         # orta üçlü (cüce önde ortada)
K_ALCAK = (1.62, 0.42, -3.2, 1.5, 0.75, 1.9, 960, 0, 840)                         # cüce boyu: depo kapısı ortada, ikisinin bacakları kenarlarda
K_PARMAK = (2.15, 0.5, -2.75, 1.25, 1.05, -1.0, 1250, 0, 1020)                      # alçak: önde cüce, arkada anne
K_ZARF = H.yan_cek(*W_E2, BOY_E, "orta", yon=(-0.6, -1), d=2.6, yuz_x=650, yuz_y=600)
K_DEPO = (1.52, 1.05, -1.4, 1.47, 1.0, 1.9, 1150, 0, 960)                           # depo kapısı (boş müşteri alanından)
K_OMUZ = (1.75, 1.42, -3.1, 1.85, 1.38, -0.93, 2000, 0, 720)                        # anne Ece'nin omzundan mektuba (yakın ikili)
K_IKILI = (1.8, 1.38, -3.6, 1.8, 1.05, -0.93, 1350, 0, 900)                          # ikili (tartışma)
K_YAKIN2 = (1.8, 1.45, -3.3, 1.8, 1.32, -0.93, 1850, 0, 760)                         # E5: en yakın ikili
K_BERKAY = (2.9, 1.5, -1.25, 5.6, 1.35, -2.05, 1050, 0, 960)                         # giriş: içeriden cam kapıya (karakterler kadrajda yok)
K_CIKIS = (-0.4, 1.55, -3.4, 3.6, 1.15, -1.3, 1000, 0, 960)                          # batıdan girişe: anne derinlikte kapıdan çıkar
K_SON0 = H.yan_cek(*W_E2, BOY_E, 1300, yon=(-0.2, -1), d=3.0, yuz_x=600, yuz_y=640)
K_SON1 = H.yan_cek(*W_E2, BOY_E, 2100, yon=(-0.2, -1), d=3.0, yuz_x=600, yuz_y=720)
K_KOL = (1.66, 1.08, 0.15, 1.2, 0.98, 1.9, 1450, 0, 960)                             # depo kolu (yakın)


def uz(k, df, **deg):
    """kurulumu odakla (df: f farkı) ya da konumla yumuşakça değiştir (çekim içi itme)."""
    k = list(k)
    k[6] = round(k[6] + df, 1)
    for i, ad in enumerate(("x", "y", "z", "hx", "hy", "hz")):
        if ad in deg:
            k[i] = round(k[i] + deg[ad], 3)
    return tuple(k)


KUR = []          # [t, tür] tür: "yan" | "mektup"
CEKIM = [         # (başlangıç, kurulum, bitiş kurulumu | None)
    (0.0, c_ece_y, uz(c_ece_y, 140)),                                   # Ece yakın: "Hassiktir!" (yavaş itme)
    (1.9, K_GENIS, uz(K_GENIS, 120, y=-0.05)),                          # geniş: gıcırtı, ikisi arkaya döner, kapı aralanır (1,4 sn kimse yok)
    (3.75, K_ALCAK, uz(K_ALCAK, 160, y=0.04)),                          # alçak: karanlıktan külah, sakal; cüce aralarından gelir
    (5.5, c_ece_y, uz(c_ece_y, 90)),                                    # Ece yakın: gözler aşağı, aralarından geçen cüceyi izler
    (6.4, K_UCLU, uz(K_UCLU, 90)),                                      # orta üçlü: zarfı uzatır, "Bu ne lan?!"
    (8.15, c_anne_y, uz(c_anne_y, 120, hy=-0.06)),                      # anne yakın: "Oha... Çok tatlıymış!" (eğilir, eller yanakta)
    (9.9, K_ZARF, None),                                                # Ece cüceye eğilip zarfı alır
    (11.0, K_PARMAK, uz(K_PARMAK, 220)),                                # alçak: cüce anneye döner, orta parmak (hızlı itme)
    (12.05, c_anne_y, uz(c_anne_y, 60)),                                # anne yakın: donmuş eller yanakta, iner; "Edepsiz!"
    (13.35, K_GENIS, uz(K_GENIS, 60)),                                  # geniş: cüce sekerek depoya döner; "Yerden bitme!"
    (15.0, "mektup", None),
    (18.2, c_ece_y2, uz(c_ece_y2, 200)),                                # "ölmüşüm demektir": Ece yakın
    (20.0, "mektup", None),
    (23.7, K_DEPO, uz(K_DEPO, 260)),                                    # depo aralığı: külah geri çekilir, kapı tık diye kapanır
    (25.2, K_OMUZ, uz(K_OMUZ, 120)),                                    # anne omuzdan okumaya çalışır; "iki geceyi": gözü Ece'ye
    (28.2, "mektup", None),
    (29.9, c_ece_y2, uz(c_ece_y2, 160, hy=0.02)),                       # "Dikkatli ol": gözler depoya
    (31.05, "mektup", None),                                            # "Kurallara uy!" + "Baban, Sabri" (başparmak)
    (32.2, c_anne_o2, uz(c_anne_o2, 120)),                              # A4 anne tek (eli alnında)
    (34.4, K_IKILI, uz(K_IKILI, 80)),                                   # E2 ikili: mektubu katlar
    (36.9, c_anne_y2, uz(c_anne_y2, 100)),                              # A5 anne yakın (Ece omzu kenarda)
    (41.0, c_ece_y2, uz(c_ece_y2, 100)),                                # E3 Ece yakın: gözü depoya kayar
    (42.6, c_anne_o2, uz(c_anne_o2, 120)),                              # A6 anne orta
    (45.5, K_IKILI, uz(K_IKILI, 140)),                                  # A6 ikili: bileğinden çeker, Ece direnir
    (49.0, c_ece_o2, uz(c_ece_y2, -150)),                               # E4 Ece orta -> yakına iter
    (52.4, c_anne_y2, uz(c_anne_y2, 80)),                               # anne gözlerini kısar
    (53.75, c_ece_y2, uz(c_ece_y2, 120)),                               # E4 sonu Ece yakın
    (55.6, K_BERKAY, uz(K_BERKAY, 80)),                                 # Berkay giriş camında (kapı onun için açılır)
    (58.45, K_IKILI, uz(K_IKILI, 60)),                                  # ikisi girişe bakar, anne Ece'ye döner; Ece omuz silker
    (59.3, K_YAKIN2, uz(K_YAKIN2, 120)),                                # E5 en yakın ikili: el tutar
    (62.1, c_anne_o2, uz(c_anne_o2, 100)),                              # A7 anne: "Tamam", saçını düzeltir
    (R3(ANNE_GIT + 0.45), K_CIKIS, uz(K_CIKIS, 80)),                               # anne derinlikte girişe yürür, eşikte döner, çıkar
    (R3(t_cik + 0.5), K_SON0, K_SON1),                                  # Ece yalnız, depoya döner
    (KOL_IN, K_KOL, uz(K_KOL, 120)),                                    # depo kolu içeriden iner, bırakılır
    (R3(SON - 1.0), K_SON1, uz(K_SON1, 70)),                            # Ece'nin yüzü
]
SINIRLAR = [c[0] for c in CEKIM] + [SON]
for (t0, k0, k1), t1 in zip(CEKIM, SINIRLAR[1:]):
    tur = "mektup" if k0 == "mektup" else "yan"
    KUR.append([t0, tur])
    if tur == "yan":
        H.yan_kes(YK, t0, k0)
        if k1:
            H.yan_it(YK, t1 - 0.004, k1)

# mektup yakın planı (b13_wc mektup13): satır satır yazılır; okunan satırlar koyu kalır (soluk satır yok), etkin satır kalın
SATIR = [("bu mektup sana", 2), ("ulaştıysa ben", 5), ("ölmüşüm demektir.", 7), ("Bu gece mağazada", 9), ("halletmem gereken", 12),
         ("işler olduğu için", 14), ("kalıyorum.", 17), ("Kimse bir geceden", 18), ("uzun çalışamadı", 21), ("burada, sen iki", 23),
         ("geceyi atlattın.", 26), ("Burası artık", 28), ("sana emanet.", 30), ("Dikkatli ol.", 32), ("Kurallara uy!", 34)]
satirlar = [[R3(ws("S1", i) - 0.05), y] for y, i in SATIR]
M_CAM = [[15.0, 540, 700, 1.22], [18.15, 540, 760, 1.3], [20.0, 540, 930, 1.24], [23.65, 540, 1000, 1.32], [28.2, 540, 1230, 1.26], [29.85, 540, 1270, 1.32],
         [31.05, 540, 1420, 1.3], [32.15, 560, 1500, 1.42]]
mcam = []
for i, (t, x, y, z) in enumerate(M_CAM):
    if i % 2 == 0 and mcam:
        mcam.append([R3(t - 0.004)] + mcam[-1][1:])
    mcam.append([t, x, y, z])
ORTAK_M = {"kurgu": [[0, "mektup13"]], "cam": {"mektup13": mcam}, "titre": {"mektup13": 0.3}, "satirlar": satirlar, "gren": [[0, 0.05]],
           "imzaParmak": [[0, 0], [31.4, 0], [31.95, 1]], "mTitrek": [[ws("S1", 34) - 0.05, ws("S1", 34) + 0.3]], "burus": [[ws("S1", 7), ws("S1", 7) + 0.4]]}

CIZIR = [[ws("S1", 18) - 0.1, ws("S1", 18) + 0.45], [ws("S1", 34) - 0.05, ws("S1", 34) + 0.3]]
ORTAK_Y = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": YK,
           "kar": {"yan": {"ece": ece, "anne": anne, "berkay": berkay}}, "cuceler": [CUCE], "sabriEsya": 1,
           "depo": [[0, 0], [DEPO_AC0, 0], [DEPO_AC0 + 0.5, 0.05], [DEPO_AC1, 0.42], [13.4, 0.42], [CUCE_ICERI + 0.4, 0.14], [DEPO_TIK - 0.25, 0.14], [DEPO_TIK, 0]],
           "depoIcKara": [[0, 1]], "depoKol": [[0, 0], [KOL_IN + 0.2, 0], [KOL_IN + 1.0, 1], [KOL_IN + 1.45, 1], [KOL_IN + 1.6, 0]],
           "saat": [[0, "20:51"]], "flor": [[0, 1]], "cizir": CIZIR,
           "kapi": [[0, 0], [KAPI_B0 + 0.1, 0], [KAPI_B0 + 0.55, 1], [ve("B1") + 0.9, 1], [ve("B1") + 1.5, 0],
                    [t_kapi - 0.6, 0], [t_kapi - 0.1, 1], [t_cik + 0.3, 1], [t_cik + 0.9, 0]]}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


# ses (ElevenLabs öncelikli; kütüphanenin sentez sesleri yalnız kısa ve yerinde): floresan ortamı alçak; şokta ve mektupta çekilir
SFX = [E(0, "ortam/b8_floresan", 0.13, sure=SON, zarf=[[0, 1], [GICIR, 1], [GICIR + 0.2, 0.3], [8.0, 0.3], [9.0, 1], [15.1, 0.6], [32.1, 0.6], [32.4, 1],
                                                     [KOL_IN - 1.0, 1], [KOL_IN - 0.4, 0.15]]),
       E(GICIR, "b13_kapi_gicirti", 0.55), E(CUCE_CIK + 0.5, "b10e_cuce_adim", 0.36, sure=CUCE_DUR - CUCE_CIK - 0.7),
       E(CUCE_DUR + 0.1, "b13_porselen_tik", 0.4), E(ZARF_AL, "b13_porselen_tik", 0.3), E(PARMAK + 0.02, "b13_porselen_tik", 0.45),
       E(CUCE_GIT + 0.2, "b10e_cuce_adim", 0.42, sure=CUCE_ICERI - CUCE_GIT - 0.3), E(14.2, "b13_muhur", 0.55),
       E(ws("S1", 7), "b13_kagit_titrek", 0.35), E(DEPO_TIK - 0.05, "b9_kibar_tik", 0.45),
       E(ws("S1", 34) - 0.05, "b13_floresan_tik", 0.4), E(25.55, "b8_kagit_tezgah", 0.25, sure=0.8),
       E(ss("E2") + 0.2, "b9_kagit_kay", 0.3, sure=0.8),
       E(KAPI_B0 + 0.1, "b13_otokapi", 0.32), E(ve("B1") + 0.9, "b13_otokapi_kapan", 0.28),
       E(ANNE_GIT + 0.1, "b13_fayans_adim", 0.3, sure=t_kapi - ANNE_GIT), E(t_kapi - 0.6, "b13_otokapi", 0.24), E(t_cik + 0.3, "b13_otokapi_kapan", 0.2),
       E(KOL_IN + 0.15, "b13_depo_kol", 0.55)]


def ins(t0, dur):
    tur = [k for t, k in KUR if t <= t0 + 1e-6][-1]
    if tur == "mektup":
        return {"type": "insert", "dur": dur, "kind": "b13_wc", "text": [json.dumps({**ORTAK_M, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}
    return {"type": "insert", "dur": dur, "kind": "b8_market", "text": [json.dumps({**ORTAK_Y, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    for ad, q in (("ece", ece), ("anne", anne), ("berkay", berkay)):
        q.pop("_boy", None)
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: r for r, v in L.items() if r not in SESSIZ}
    sin = H.vurus_sinirlari([(L[r], R3(ss(r) + D[r])) for r in L if r not in SESSIZ], [k[0] for k in KUR], SON)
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
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Mektup", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 13, "title": "Bölüm 13 · Parça 4", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; çekim {len(CEKIM)}; replikler " + ", ".join(f"{r} {ss(r)}-{ve(r)}" for r in sira))
