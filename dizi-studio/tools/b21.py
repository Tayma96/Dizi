"""7/24 Bölüm 20 FİNAL (bölüm id 724-21): GÖRÜNTÜ ÜRETECİ (görüntü yönetmeni, 15 Aralık 2026).
Motor: src/studio/engine/sahne2d.tsx (2D dünya izdüşümü, WebGL yok). Bu bölümde eklenen GENEL modüller:
  sets/oda2d.tsx (parametreli oda/koridor + ODA_HAZIR: oda24, doktorOda, servis, vezne, ziyaret, camasirhane, salonRuya),
  sets/hastaneEsya.tsx (eşya kataloğu), sets/hastaneGorsel.tsx (broşür 3 hâl, fotoğraf, resim defteri, yelek, kurallar kâğıdı, CCTV, saat),
  sets/bahce2d.tsx (hastane bahçesi, cüce sıraları, hırka kulesi), engine/esles2d.tsx (eşleşen kare, bölünmüş ekran, CCTV),
  engine/esyaHastane.tsx (el eşyaları), sahne2d p.yaratik (B5 dev hamamböceği dünyada), rig look.yelek.
Bölüme özel olan yalnız bu dosyadaki zaman çizelgesi/kamera/oyunculuk anahtarlarıdır.

Kullanım:
  python3 tools/b21.py stil     -> public/episodes/724-21-stil.json (6 stil karesi, her biri 2 sn'lik plan; kare saniyeleri 1,3,5,7,9,11)
Ses: dokunulmaz (ses yönetmeni paralel çalışıyor; replik süreleri public/voice/724-21/ geldiğinde tam bölüm zamanı buraya bağlanır).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

K = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
EP = "724-21"
R3, A = H.R3, H.anahtar
B = H.bak3


def kisi(ad, id_, w, q, boy=1.62, **kw):
    d = {"ad": ad, "id": id_, "boy": boy, "w": w if isinstance(w[0], list) else [[0, *w]], "q": H.bitir(q)}
    d.update(kw)
    return d


def bas(w, y):
    return (w[0], y, w[1])


# ====================================================================== STİL KARELERİ (6 anahtar an)
def stil():
    PLAN, KURGU, KIS, YAR = {}, [], [], []
    SET = {}

    # ---------------------------------------------------------------- 1) P1 #4: FPS salona giriş (rüya; dizinin paleti, bozuk ışık)
    # Kapı aralığından (x≈0) içeri: önde sehpada devrik bardak (damlar), ortada diz çökmüş anne, hemen arkasında böcek (pençesi saçında),
    # sağda koltukta Elif. Ampul kadrajın üst üçte birinde (çıplak, salınır); perdeden turuncu neon sızar.
    t0 = 0.0
    KURGU.append([t0, "s1"])
    # Kullanıcı (15 Aralık): Elif üçlü kanepenin ORTASINDA, kanepe Ece'ye (kapıya) dönük, patron edası. Üçgen kompozisyon:
    # tepede ortada Elif (kanepe), önde ortada diz çökmüş anne, yanında böcek (ön bacağı annenin başında).
    anW = (-0.36, 3.2)
    an = H.karakter("anne_elbise20", duygu=[[0, "dehsetGercek"]], diz=[[0, 2]], govdeYon=[[0, 4]], bak=[[0, 0.0, -0.4, 0.0]], kirpmaz=[[0, 99]],
                    tilt=[[0, 9]], solgun=[[0, 0.6]], nefesKesik=[[0, 1]], goz=[[0, 0]],
                    elL=[[0, -60, -260]], elR=[[0, 60, -260]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    KIS.append(kisi("AN1", "anne_elbise20", anW, an, boy=1.62, set="salonRuya"))
    elW = (0.12, 4.6)
    el = H.karakter("kacan724", duygu=[[0, "alayci"]], otur=[[0, 99]], bacakUst=[[0, 1]], govdeYon=[[0, 28]], bak=[[0, -0.25, 0.05, 0.0]], kirpmaz=[[0, 99]],
                    tilt=[[0, 4]], elR=[[0, 70, -430]], elPozR=[[0, "tut"]], tutR=[[0, "altinKalp"]], elL=[[0, -330, -612]], elPozL=[[0, "rahat"]])
    KIS.append(kisi("EL1", "kacan724", elW, el, boy=1.66, set="salonRuya", taban=[[0, -0.23]]))
    YAR.append({"ad": "BO1", "tur": "bocek", "w": [[0, -0.74, 3.62]], "boy": 1.85, "tutar": {"kisi": "AN1", "y": 1.19, "taraf": -1, "dx": 0.02}, "set": "salonRuya", "dEk": 0.05,
                "q": {"acil": 1, "kanat": 0.3, "mand": 0.45, "egil": 0.55, "anten": 720, "antenSal": 1.1, "kalinti": 1, "salya": 1,
                      "saldir": 0.85, "isik": 0.75, "nefes": 1.6},
                "asili": [{"x": -150, "y": -610, "en": 70, "boy": 120, "renk": "#e8701a", "aci": 8}]})
    kam = [0.05, 1.62, 0.25]
    k1 = B(kam, [bas(elW, 1.3), (1.17, 0.3, 4.72), (-0.93, 0.3, 4.72), (0.1, 2.25, 2.7), (-0.2, 0.0, 2.2)], fov=62, yuzY=900)
    SET["salonRuya"] = {"ayar": {"pencereler": [{"ad": "p", "duvar": "z2", "a": 0.25, "b": 1.95, "alt": 0.9, "ust": 2.2, "dis": "neon", "gunes": [-0.15, -0.35, -0.92], "gunesRenk": "#ff8a3a", "gunesGuc": 0.75, "perde": {"renk": "#7a3a2a", "acik": 0.18}, "cizgiYuzey": ["zemin"]}]}, "esyaYok": ["koltuk", "kanepe"], "esyaEk": [
        {"ad": "kanepe3", "tur": "kanepe", "x": 0.12, "z": 4.72, "yon": 0, "renk": "#6a3a3a", "en": 2.1, "sirt": 1.12},
        {"ad": "koltukYan", "tur": "koltuk", "x": -1.85, "z": 3.3, "yon": 60, "renk": "#4a5a3a"}]}
    PLAN["s1"] = {"set": "salonRuya", "kam": [[t0, *k1]], "elde": 0.5, "kisiler": ["AN1", "EL1", "BO1"], "vinyet": 0.62, "gren": 0.06}

    # ---------------------------------------------------------------- 2) P2 #2: uyanış, Oda 24 (gerçeklik: soğuk, doygunluğu düşük; panjur çizgileri)
    t0 = 2.0
    KURGU.append([t0, "s2"])
    eW = (-0.75, 3.0)
    e2 = H.karakter("ece_hasta20", duygu=[[t0, "korkmus"]], otur=[[0, 99]], bacakYok=[[0, 99]], govdeYon=[[t0, -20]], kirpmaz=[[0, 99]],
                    bak=[[t0, -0.5, -0.1, 0.0]], nefesKesik=[[t0, 1]], solgun=[[t0, 0.35]],
                    elR=[[t0, 48, -560]], elPozR=[[t0, "rahat"]], elL=[[t0, -120, -400]], elPozL=[[t0, "acik"]])
    KIS.append(kisi("E2", "ece_hasta20", eW, e2, boy=1.62, set="oda24", taban=[[0, -0.18]]))
    SET["oda24"] = {"panjur": [[0, 0.62], [9.99, 0.62], [10.0, 0.4]], "gunes": [[0, 1]], "flor": [[0, 0]]}
    k2 = B([0.35, 1.2, 1.85], [bas(eW, 1.25)], fov=32, yuzY=700)
    PLAN["s2"] = {"set": "oda24", "kam": [[t0, *k2]], "elde": 0.2, "kisiler": ["E2"], "vinyet": 0.4}

    # ---------------------------------------------------------------- 3) P3 #1: Deniz'in odası; dosyayı Meriç'e uzatır (Meriç'in omzu üstünden)
    t0 = 4.0
    KURGU.append([t0, "s3"])
    dW = (-0.3, 3.2)
    mW = (0.5, 1.5)
    d3 = H.karakter("deniz_dr20", duygu=[[t0, "yorgun"]], kirpmaz=[[0, 99]], govdeYon=[[t0, H.govde_yon(dW, mW)]], bak=[[t0, 0.1, 0.0, 0.0]],
                    elR=[[t0, 130, -540]], elPozR=[[t0, "tut"]], tutR=[[t0, "dosya"]], elL=[[t0, -118, -440]])
    m3 = H.karakter("meric_dr20", duygu=[[t0, "notr"]], govdeYon=[[t0, H.govde_yon(mW, dW)]])
    KIS.append(kisi("D3", "deniz_dr20", dW, d3, boy=1.66, set="doktorOda"))
    KIS.append(kisi("M3", "meric_dr20", mW, m3, boy=1.8, set="doktorOda"))
    SET["doktorOda"] = {}
    k3 = B([0.62, 1.62, 0.42], [bas(dW, 1.55), bas(dW, 1.1)], fov=36, yuzY=760)
    PLAN["s3"] = {"set": "doktorOda", "kam": [[t0, *k3]], "elde": 0.15, "kisiler": ["D3", "M3"], "kisiBlur": {"M3": [[t0, 7]]}}

    # ---------------------------------------------------------------- 4) P4 #2: bölünmüş ekran: üstte B2 kasa, altta gece hemşire bankosu
    # Alt yarı "müşteri gözü": bankonun önünden, tezgâhın üstünden (B2 kasa kadrajının aynası). Masa lambası sıcak, koridor soğuk.
    t0 = 6.0
    KURGU.append([t0, "s4"])
    hW = (1.85, 6.15)
    e4 = H.karakter("ece_hasta20_yelek", duygu=[[t0, "notr"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[t0, 0]], bak=[[t0, 0.1, 0.5, 0.0]],
                    elR=[[t0, 70, -520]], elPozR=[[t0, "tut"]], tutR=[[t0, "barkodOkuyucuIsik"]],
                    elL=[[t0, -10, -500]], elPozL=[[t0, "tut"]], tutL=[[t0, "ilacKutu"]])
    KIS.append(kisi("E4", "ece_hasta20_yelek", hW, e4, boy=1.62, set="servis", taban=[[0, -0.3]]))
    h4 = H.karakter("hemsire20", duygu=[[t0, "uzgun"]], kirpmaz=[[0, 99]], govdeYon=[[t0, -30]], bak=[[t0, -0.3, 0.4, 0.0]],
                    elL=[[t0, -128, -436]], elR=[[t0, 150, -560]], elPozR=[[t0, "acik"]])
    KIS.append(kisi("H4", "hemsire20", (1.25, 6.45), h4, boy=1.6, set="servis"))
    SET["servis"] = {"flor": [[0, 0.55]], "floresanTit": "bozuk", "bozukPanel": 3}
    k4 = B([1.85, 1.5, 4.55], [bas(hW, 1.13)], fov=34, yuzY=1150)
    PLAN["s4"] = {"set": "servis", "kam": [[t0, *k4]], "elde": 0.15, "kisiler": ["E4", "H4"],
                  "esles": [{"tip": "bolunmus", "src": "b21/esles/b2_kasa_77.jpg", "r": [t0, t0 + 2], "odak": [50, 16], "giris": False}]}

    # ---------------------------------------------------------------- 5) P5 #2: bankın ucunda hırka kulesi (net), Ece aynı yöne bakar (flu)
    t0 = 8.0
    KURGU.append([t0, "s5"])
    SET["bahce"] = {"bank": [{"x": 0, "z": 4, "yon": 0}], "kule": {"x": 0.62, "z": 3.98, "yon": 0},
                    "sira": [{"x0": -2.2, "z0": 2.5, "dx": 0.4, "dz": 0, "n": 12, "yon": 180}, {"x0": -2.0, "z0": 1.9, "dx": 0.4, "dz": 0, "n": 11, "yon": 180}],
                    "cuceler": [{"x": 0.12, "z": 3.15, "yon": 180, "renk": 2, "fener": True}]}
    e5 = H.karakter("ece_hasta20", duygu=[[t0, "notr"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[t0, 0]], bak=[[t0, 0.0, 0.3, 0.0]],
                    elL=[[t0, -60, -420]], elR=[[t0, 60, -420]])
    KIS.append(kisi("E5", "ece_hasta20", (-0.3, 4.0), e5, boy=1.62, set="bahce", taban=[[0, -0.2]]))
    k5 = B([-0.4, 0.82, -1.7], [(0.62, 1.05, 3.98), (-0.3, 1.0, 4.0)], fov=24, yuzY=640)
    PLAN["s5"] = {"set": "bahce", "kam": [[t0, *k5]], "elde": 0.12, "kisiler": ["E5"], "kisiBlur": {"E5": [[t0, 0]]}, "bgBlur": [[t0, 1.5]], "vinyet": 0.32}

    # ---------------------------------------------------------------- 6) P6 #3: "Babam çok para verdi." Oda 24, akşamüstü alçak altın ışık
    t0 = 10.0
    KURGU.append([t0, "s6"])
    e6W = (-0.3, 2.25)
    m6W = (0.85, 1.75)
    e6 = H.karakter("ece_hasta20", duygu=[[t0, "mutlu"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[t0, H.govde_yon(e6W, m6W)]], bak=[[t0, 0.0, 0.2, 0.0]],
                    elR=[[t0, 60, -500]], elPozR=[[t0, "tut"]], tutR=[[t0, "yuzluk2"]], elL=[[t0, -30, -540]], elPozL=[[t0, "tut"]])
    KIS.append(kisi("E6", "ece_hasta20", e6W, e6, boy=1.62, set="oda24", taban=[[0, -0.18]]))
    m6 = H.karakter("meric_dr20", duygu=[[t0, "uzgun"]], otur=[[0, 99]], govdeYon=[[t0, H.govde_yon(m6W, e6W)]])
    KIS.append(kisi("M6", "meric_dr20", m6W, m6, boy=1.8, set="oda24", taban=[[0, -0.36]]))
    k6 = B([1.2, 1.02, 1.2], [bas(e6W, 1.25)], fov=34, yuzY=700)
    ALTIN = {"ad": "p", "duvar": "z2", "a": -0.65, "b": 0.65, "alt": 1.0, "ust": 2.2, "dis": "bahce", "panjur": 0.4, "aralik": 0.7,
             "gunes": [0.55, -0.3, -0.78], "gunesRenk": "#ffc880", "gunesGuc": 1.0, "cizgiYuzey": ["zemin", "x1"]}
    PLAN["s6"] = {"set": "oda24", "kam": [[t0, *k6]], "elde": 0.12, "kisiler": ["E6", "M6"], "kisiBlur": {"M6": [[t0, 8]]}, "vinyet": 0.45,
                  "setP": {"ayar": {"pencereler": [ALTIN]}, "film": "saturate(0.74) contrast(1.04)",
                           "ton": [{"renk": "#ffb060", "k": 0.32, "mod": "soft-light"}, {"renk": "#c89060", "k": 0.08, "mod": "color"}]},
                  "setFilmYok": True}

    # ---------------------------------------------------------------- 7) P1 #5: anne yakın; pençe başının tepesinde (Ece'nin göz hizasından hafif aşağı bakış)
    t0 = 12.0
    KURGU.append([t0, "s7"])
    k7 = B([-0.25, 1.4, 1.55], [bas(anW, 1.25), bas(anW, 0.55), (-0.74, 1.75, 3.62)], fov=44, yuzY=760)
    PLAN["s7"] = {"set": "salonRuya", "kam": [[t0, *k7]], "elde": 0.3, "kisiler": ["AN1", "EL1", "BO1"], "vinyet": 0.6, "gren": 0.06,
                  "kisiBlur": {"EL1": [[t0, 5]]}}

    # ---------------------------------------------------------------- 8) P1 #6/#9: Elif orta plan, kanepenin ortasında, Ece'ye dönük (güç: hafif alt açı)
    t0 = 14.0
    KURGU.append([t0, "s8"])
    k8 = B([0.2, 1.05, 2.3], [bas(elW, 1.45), bas(elW, 0.45), (-0.45, 0.9, 4.72), (0.69, 0.9, 4.72)], fov=56, yuzY=640)
    PLAN["s8"] = {"set": "salonRuya", "kam": [[t0, *k8]], "elde": 0.2, "kisiler": ["AN1", "EL1", "BO1"], "vinyet": 0.55, "gren": 0.06,
                  "kisiBlur": {"AN1": [[t0, 6]]}}

    SAHNE = {"kurgu": KURGU, "plan": PLAN, "set": "oda24", **SET, "kisiler": KIS, "yaratik": YAR}
    ins = {"kind": "sahne2d", "text": [json.dumps({**SAHNE, "t0": 0}, ensure_ascii=False, separators=(",", ":"))]}
    sah = {"id": "stil", "set": "market_kapi", "time": "gece", "title": "Stil kareleri", "transition": "kesme", "cast": {},
           "music": {"name": "yok"}, "beats": [{"type": "insert", "dur": 16, **ins}]}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": f"{EP}-stil", "episodeNo": 20, "title": "Bölüm 20 · stil", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}-stil.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print("yazıldı", f"{EP}-stil", {k: v["kam"][0][1:] for k, v in PLAN.items()})


if __name__ == "__main__":
    kip = sys.argv[1] if len(sys.argv) > 1 else "stil"
    if kip == "stil":
        stil()
