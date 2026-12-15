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
    t0 = 0.0
    KURGU.append([t0, "s1"])
    anW = (0.32, 3.25)
    an = H.karakter("anne_elbise20", duygu=[[0, "dehsetGercek"]], diz=[[0, 1]], govdeYon=[[0, 4]], bak=[[0, 0, 40, 0]],
                    tilt=[[0, -7]], tears=[[0, 0.8]], solgun=[[0, 0.6]], nefesKesik=[[0, 1]],
                    elL=[[0, -96, -360]], elR=[[0, 96, -360]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    KIS.append(kisi("AN1", "anne_elbise20", anW, an, boy=1.62, set="salonRuya"))
    elW = (-1.45, 3.62)
    el = H.karakter("kacan724", duygu=[[0, "soguk"]], otur=[[0, 99]], govdeYon=[[0, 52]], bak=[[0, 30, 0, 0]],
                    elR=[[0, 70, -470]], elPozR=[[0, "tut"]], tutR=[[0, "altinKalp"]], elL=[[0, -110, -430]])
    KIS.append(kisi("EL1", "kacan724", elW, el, boy=1.66, set="salonRuya", taban=[[0, 0.0]]))
    YAR.append({"ad": "BO1", "tur": "bocek", "w": [[0, 0.42, 3.95]], "boy": 2.35, "set": "salonRuya", "dEk": 0.05,
                "q": {"acil": 1, "kanat": 0.3, "mand": 0.45, "egil": 0.45, "anten": 720, "antenSal": 1.1, "kalinti": 1, "salya": 1,
                      "saldir": 0.35, "isik": 0.75, "nefes": 1.6},
                "asili": [{"x": -150, "y": -610, "en": 70, "boy": 120, "renk": "#e8701a", "aci": 8}]})
    kam = [1.0, 1.56, 0.32]
    k1 = B(kam, [bas(anW, 1.0), bas(elW, 1.2), (0.42, 2.0, 3.95)], fov=64, yuzY=900)
    PLAN["s1"] = {"set": "salonRuya", "kam": [[t0, *k1]], "elde": 0.5, "kisiler": ["AN1", "EL1", "BO1"], "vinyet": 0.62, "gren": 0.06}

    # ---------------------------------------------------------------- 2) P2 #2: uyanış, Oda 24 (gerçeklik: soğuk gri-yeşil, panjur ışık çizgileri)
    t0 = 2.0
    KURGU.append([t0, "s2"])
    eW = (-0.75, 3.05)
    e2 = H.karakter("ece_hasta20", duygu=[[t0, "korkmus"]], otur=[[0, 99]], bacakYok=[[0, 99]], govdeYon=[[t0, -12]],
                    bak=[[t0, -40, 30, 0]], nefesKesik=[[t0, 1]], solgun=[[t0, 0.35]],
                    elR=[[t0, 52, -628]], elPozR=[[t0, "rahat"]], elL=[[t0, -150, -420]], elPozL=[[t0, "acik"]])
    KIS.append(kisi("E2", "ece_hasta20", eW, e2, boy=1.62, set="oda24", taban=[[0, 0.5]], kesY=0.62))
    SET["oda24"] = {"panjur": [[0, 0.62]], "gunes": [[0, 1]], "flor": [[0, 0]]}
    k2 = B([0.55, 1.22, 1.75], [bas(eW, 0.5 + 0.86)], fov=30, yuzY=640)
    PLAN["s2"] = {"set": "oda24", "kam": [[t0, *k2]], "elde": 0.2, "kisiler": ["E2"], "vinyet": 0.4}

    # ---------------------------------------------------------------- 3) P3 #1: Deniz'in odası, dosyayı Meriç'e uzatır (omuz üstü)
    t0 = 4.0
    KURGU.append([t0, "s3"])
    dW = (-0.25, 3.15)
    mW = (0.35, 1.55)
    d3 = H.karakter("deniz_dr20", duygu=[[t0, "yorgun"]], govdeYon=[[t0, H.govde_yon(dW, mW)]], bak=[[t0, 10, 0, 0]],
                    elR=[[t0, 150, -560]], elPozR=[[t0, "tut"]], tutR=[[t0, "dosya"]], elL=[[t0, -128, -436]])
    m3 = H.karakter("meric_dr20", duygu=[[t0, "notr"]], govdeYon=[[t0, H.govde_yon(mW, dW)]], sirt=[[t0, 1]])
    KIS.append(kisi("D3", "deniz_dr20", dW, d3, boy=1.66, set="doktorOda"))
    KIS.append(kisi("M3", "meric_dr20", mW, m3, boy=1.8, set="doktorOda"))
    SET["doktorOda"] = {}
    k3 = B([0.85, 1.62, 0.55], [bas(dW, 1.55), (0.42, 1.6, 1.55)], fov=40, yuzY=720)
    PLAN["s3"] = {"set": "doktorOda", "kam": [[t0, *k3]], "elde": 0.15, "kisiler": ["D3", "M3"], "kisiBlur": {"M3": [[t0, 7]]}}

    # ---------------------------------------------------------------- 4) P4 #2: bölünmüş ekran: üstte B2 kasa, altta gece hemşire bankosu
    t0 = 6.0
    KURGU.append([t0, "s4"])
    hW = (0.85, 5.95)         # Ece bankonun arkasında oturur (masaya oturtulmuş)
    e4 = H.karakter("ece_hasta20_yelek", duygu=[[t0, "notr"]], otur=[[0, 99]], govdeYon=[[t0, 0]], bak=[[t0, 20, 40, 0]],
                    elR=[[t0, 110, -470]], elPozR=[[t0, "tut"]], tutR=[[t0, "barkodOkuyucuIsik"]],
                    elL=[[t0, 40, -470]], elPozL=[[t0, "tut"]], tutL=[[t0, "ilacKutu"]])
    KIS.append(kisi("E4", "ece_hasta20_yelek", hW, e4, boy=1.62, set="servis", kesY=0.0))
    h4 = H.karakter("hemsire20", duygu=[[t0, "uzgun"]], govdeYon=[[t0, -25]], bak=[[t0, -30, 40, 0]],
                    elL=[[t0, -40, -560]], elR=[[t0, 60, -560]], elPozL=[[t0, "acik"]], elPozR=[[t0, "acik"]])
    KIS.append(kisi("H4", "hemsire20", (0.55, 6.35), h4, boy=1.6, set="servis"))
    SET["servis"] = {"flor": [[0, 0.55]], "floresanTit": "bozuk", "bozukPanel": 3}
    k4 = B([0.2, 1.35, 3.6], [bas(hW, 1.25)], fov=36, yuzY=700)
    PLAN["s4"] = {"set": "servis", "kam": [[t0, *k4]], "elde": 0.15, "kisiler": ["E4", "H4"],
                  "esles": [{"tip": "bolunmus", "src": "b21/esles/b2_kasa_77.jpg", "r": [t0, t0 + 2], "odak": [50, 18], "giris": False}]}

    # ---------------------------------------------------------------- 5) P5 #2: bankın ucunda hırka kulesi (net), Ece aynı yöne bakar (flu)
    t0 = 8.0
    KURGU.append([t0, "s5"])
    SET["bahce"] = {"bank": [{"x": 0, "z": 4, "yon": 0}], "kule": {"x": 0.62, "z": 3.98, "yon": 0},
                    "sira": [{"x0": -2.0, "z0": 1.2, "dx": 0.42, "dz": 0, "n": 10, "yon": 180}, {"x0": -1.8, "z0": 0.6, "dx": 0.42, "dz": 0, "n": 9, "yon": 180}],
                    "cuceler": [{"x": 0.1, "z": 1.9, "yon": 180, "renk": 2, "fener": True}]}
    e5 = H.karakter("ece_hasta20", duygu=[[t0, "notr"]], otur=[[0, 99]], govdeYon=[[t0, 0]], bak=[[t0, 0, 30, 0]],
                    elL=[[t0, -60, -400]], elR=[[t0, 60, -400]])
    KIS.append(kisi("E5", "ece_hasta20", (-0.35, 3.98), e5, boy=1.62, set="bahce", taban=[[0, 0.0]]))
    k5 = B([1.25, 0.82, 3.2], [(0.62, 0.85, 3.98), (-0.35, 1.25, 3.98)], fov=38, yuzY=860)
    PLAN["s5"] = {"set": "bahce", "kam": [[t0, *k5]], "elde": 0.12, "kisiler": ["E5"], "kisiBlur": {"E5": [[t0, 6]]}, "vinyet": 0.32}

    # ---------------------------------------------------------------- 6) P6 #3: "Babam çok para verdi." Oda 24, akşamüstü altın ışık
    t0 = 10.0
    KURGU.append([t0, "s6"])
    e6W = (-0.62, 2.25)
    e6 = H.karakter("ece_hasta20", duygu=[[t0, "mutlu"]], otur=[[0, 99]], govdeYon=[[t0, -35]], bak=[[t0, -30, 10, 0]],
                    elR=[[t0, 52, -520]], elPozR=[[t0, "tut"]], tutR=[[t0, "yuzluk2"]], elL=[[t0, -40, -560]], elPozL=[[t0, "tut"]])
    KIS.append(kisi("E6", "ece_hasta20", e6W, e6, boy=1.62, set="oda24", taban=[[0, 0.0]]))
    m6W = (0.35, 1.7)
    m6 = H.karakter("meric_dr20", duygu=[[t0, "uzgun"]], otur=[[0, 99]], govdeYon=[[t0, H.govde_yon(m6W, e6W)]], sirt=[[t0, 1]])
    KIS.append(kisi("M6", "meric_dr20", m6W, m6, boy=1.8, set="oda24", taban=[[0, 0.0]]))
    k6 = B([0.75, 1.0, 0.7], [bas(e6W, 1.22), (0.35, 1.05, 1.7)], fov=40, yuzY=700)
    PLAN["s6"] = {"set": "oda24", "kam": [[t0, *k6]], "elde": 0.12, "kisiler": ["E6", "M6"], "kisiBlur": {"M6": [[t0, 8]]},
                  "film": "saturate(0.7) sepia(0.28) hue-rotate(4deg) contrast(1.05)", "vinyet": 0.45}
    # oda24'ü iki plan paylaşır: akşamüstü için güneş rengi/yönü zamanla değişmez; ayrı ayar plan zamanına göre verilir
    SET["oda24"]["panjur"] = [[0, 0.62], [9.99, 0.62], [10.0, 0.35]]
    SET["oda24"]["ayar"] = None
    SET["oda24"].pop("ayar")
    SET["oda24"]["esyaYok"] = []

    SAHNE = {"kurgu": KURGU, "plan": PLAN, "set": "oda24", **SET, "kisiler": KIS, "yaratik": YAR}
    ins = {"kind": "sahne2d", "text": [json.dumps({**SAHNE, "t0": 0}, ensure_ascii=False, separators=(",", ":"))]}
    sah = {"id": "stil", "set": "market_kapi", "time": "gece", "title": "Stil kareleri", "transition": "kesme", "cast": {},
           "music": {"name": "yok"}, "beats": [{"type": "insert", "dur": 12, **ins}]}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": f"{EP}-stil", "episodeNo": 20, "title": "Bölüm 20 · stil", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}-stil.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print("yazıldı", f"{EP}-stil", {k: v["kam"][0][1:] for k, v in PLAN.items()})


if __name__ == "__main__":
    kip = sys.argv[1] if len(sys.argv) > 1 else "stil"
    if kip == "stil":
        stil()
