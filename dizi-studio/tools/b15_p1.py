"""7/24 Bölüm 14 (dosyalar 724-15-*), Parça 1 — kullanıcı metni (bolumler.md "Bölüm 14, Parça 1"; doğaçlama serbest).
A (yan dünyası, P5'in son iç çekiminden devam, 03:00): Ece kasada parayı toplarken gözü kasaya bantlı kâğıda kayar -> KURALLAR yakın planı:
  tek kural "1. Depo kontrolü yapılacak." -> Ece depoya bakar, yutkunur, tezgâhın altından el fenerini alır.
B (FPS, B8 depo koridoru): fener yanar; koridorda yavaş adımlar; kapalı depo kapısı; iter, gıcırdar; içerisi zifiri karanlık, tek ışık fener;
  sola döner: SIRTI dönük cüce ordusu; önde sandığın üstünde lider (diktatör parodisi) yarı dönük, Almanca nutuk (A_01, 9,5 sn);
  "TASCHENLAMPE!"de tam selam -> sessizlik -> bütün kafalar AYNI ANDA gövde dönmeden arkaya, Ece'ye döner; gözler kırmızı yanar;
  lider kolunu indirip Ece'yi gösterir; fener titrer, söner: karanlıkta yalnız kırmızı gözler; yanınca ön sıra yarım metre yaklaşmış; söner. Kesme.
Doğaçlamalar: saat 03:00, kâğıttaki "— S." imzası, yutkunma, fenerin sönüp yanması ve ön sıranın yaklaşması, liderin Ece'yi göstermesi.
"""
import json
import os
import random
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
import b14_p5 as P5  # noqa: E402  (kat planı, kameralar, tezgâhtaki paralar)

EP = "724-15-p1"
VF = 2 / 30
R3 = H.R3
MS = json.load(open(f"{K}/public/voice/724-15-p1-ses/manifest.json"))
TAKE = dict(MS["A_01"])
DR = float(TAKE["duration"])

# ------------------------------------------------------------------ zaman çizelgesi
T_KURAL, T_A2, T_F = 2.4, 5.2, 7.4
T_KAPI = 10.0                 # kapıyı iter
T_R = 11.3                    # nutuk başlar
T_RS = R3(T_R + DR)           # nutuk biter
T_DON = R3(T_RS + 0.45)       # kafalar döner
T_SON1 = R3(T_DON + 2.0)      # fener söner
T_YAN = R3(T_SON1 + 0.6)      # yanar: ön sıra yaklaşmış
T_SON2 = R3(T_YAN + 0.85)     # yine söner
SON = R3(T_SON2 + 0.55)
W = {w["w"]: (T_R + w["start"], T_R + w["end"]) for w in TAKE["words"]}

# ================= A: kasada (yan dünyası) =================
W_EK = P5.W_EK
c_ek_y, c_ek_g = P5.c_ek_y, P5.c_ek_g
CEKIM = [(0.0, c_ek_y, P5.uz(c_ek_y, 80)), (T_KURAL, "kural", None), (T_A2, c_ek_g, P5.uz(c_ek_g, 90))]
YK, KURGU = [], []
for (t0, k0, k1), t1 in zip(CEKIM, [c[0] for c in CEKIM[1:]] + [T_F]):
    tur = k0 if isinstance(k0, str) else "yan"
    KURGU.append([t0, tur])
    if tur == "yan":
        H.yan_kes(YK, t0, k0)
        if k1:
            H.yan_it(YK, t1 - 0.004, k1)

ece = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.3, sacGuc=[[0, 1.2]], konus=[], dogalAra=[[0, 99]],
                 duygu=[[0, "alayci"], [1.35, "saskin"], [T_A2 + 0.1, "korkmus"]],
                 gozSok=[[0, 0], [1.4, 0.5], [T_A2, 0.3], [T_A2 + 0.5, 0.8], [T_A2 + 1.2, 0.4]])
ece["yerW"] = [[0, *W_EK, P5.BOY_E, 0]]
H.anahtar(ece, "elL", 0, -70, -520); H.anahtar(ece, "elR", 0, 70, -520)
H.jest(ece, "elL", 1.15, (-70, -520), H.GEVSEK_L, sure=0.35)
H.jest(ece, "elR", 1.2, (70, -520), H.GEVSEK_R, sure=0.35)
ece["elPozL"] = [[0, "avucIc"], [1.3, "acik"]]
v = H.yan_bak_kam(ece, 0, c_ek_y, W_EK, (0.55, 0.95, 0.3), son=(0, 0, 0))
v = H.yan_bak_kam(ece, 1.3, c_ek_y, W_EK, (0.35, 0.92, 0.75), son=v)              # kasanın içindeki kâğıda
v = H.yan_bak_kam(ece, T_A2 + 0.15, c_ek_g, W_EK, (1.47, 1.3, 1.9), hizli=True, son=v)   # depoya
v = H.yan_bak_kam(ece, T_A2 + 1.1, c_ek_g, W_EK, (0.4, 0.5, 0.6), son=v)           # tezgâhın altına
v = H.yan_bak_kam(ece, T_A2 + 1.75, c_ek_g, W_EK, (1.47, 1.3, 1.9), son=v)
ece["egil"] = [[0, 4], [1.2, 4], [1.5, 7], [T_A2, 0], [T_A2 + 1.1, 0], [T_A2 + 1.4, 16], [T_A2 + 1.6, 16], [T_A2 + 1.9, 0]]
H.jest(ece, "elR", T_A2 + 1.2, H.GEVSEK_R, (130, -380), sure=0.3)                 # tezgâhın altına uzanır
H.jest(ece, "elR", T_A2 + 1.6, (130, -380), (150, -580), sure=0.35)               # feneri kaldırır
ece["elPozR"] = [[0, "avucIc"], [1.3, "acik"], [T_A2 + 1.4, "tut"]]
ece["tutR"] = [[0, None], [T_A2 + 1.5, "fener"]]
H.bitir(ece)
ece.pop("_boy", None)
ESYA = [dict(e, t0=0) for e in P5.ESYA if "t1" not in e or e["t1"] > P5.SON]
ORTAK = {"kurgu": KURGU, "cam": {"yan": [[0, 540, 960, 1.0]], "kural": [[T_KURAL, 540, 960, 1.0], [T_A2, 540, 990, 1.08]]},
         "titre": {"kural": 0.4}, "yanKam": YK, "kar": {"yan": {"ece": ece}}, "cuceler": [], "sabriEsya": 1, "p5": 1, "kepenkYok": 1,
         "dugme": [[0, 0]], "tabela": [[0, 1]], "esya": ESYA, "kasa": [[0, 3104250]], "kasaSatir": [[0, "ALTIN KÜLÇE"]], "poset": [],
         "depo": [[0, 0]], "depoIcKara": [[0, 1]], "saat": [[0, "03:00"]], "flor": [[0, 1]], "kapi": [[0, 0]], "kuralIt": [[T_KURAL, 0], [T_A2, 1.2]]}

# ================= B: FPS depo =================
random.seed(14)
CUCELER = []
for r, x in enumerate((-1.75, -2.25, -2.75)):
    for j in range(7):
        z = 1.55 + j * 0.62 + (0.2 if r % 2 else 0) + random.uniform(-0.08, 0.08)
        if 1.3 < z < 5.7:
            CUCELER.append([round(x + random.uniform(-0.1, 0.1), 3), round(z, 3), round(random.uniform(0.92, 1.06), 3), random.randint(0, 4),
                            round(random.uniform(0, 0.07), 3)])
YAK = 0.5                      # fener sönükken ön sıra yaklaşır
cuc_on = [c for c in CUCELER]
viseme = {"A": 1.0, "E": 0.75, "U": 0.55, "O": 0.8, "L": 0.45, "M": 0.05, "X": 0.0}
AGIZ = [[0, 0]] + [[R3(T_R + m["t"]), viseme.get(m["v"], 0.5)] for m in TAKE["mouth"]] + [[R3(T_RS + 0.05), 0]]
wk = lambda w, i=0: W[w][i]
KOLR = [[0, 12], [wk("Kameraden!") - 0.15, 12], [wk("Kameraden!") + 0.1, 165], [wk("Kameraden!", 1), 150],       # yumruk havada
        [wk("Hundert"), 165], [wk("Hundert") + 0.15, 118], [wk("Jahre"), 160], [wk("Jahre") + 0.15, 118], [wk("bewachen"), 160],
        [wk("bewachen") + 0.15, 118], [wk("Lager!"), 165], [wk("Lager!") + 0.2, 115],                                  # yumrukla vurgu
        [wk("Und"), 80], [wk("Mensch..."), 75], [wk("Mensch...", 1) - 0.3, 80],                                       # öne, işaret
        [wk("TASCHENLAMPE!") - 0.05, 85], [wk("TASCHENLAMPE!") + 0.22, 138], [T_DON + 0.35, 138], [T_DON + 0.7, 92]]  # selam -> Ece'yi gösterir
KOLL = [[0, 12], [T_R - 0.3, 12], [T_R + 0.1, 32], [T_DON + 0.4, 32]]                                                  # el belde
DUZ = [[0, 0], [wk("TASCHENLAMPE!") + 0.05, 0], [wk("TASCHENLAMPE!") + 0.1, 1], [T_DON + 0.5, 1], [T_DON + 0.55, 0]]
EGIL = [[0, 0], [wk("Und"), 0], [wk("Und") + 0.4, 7], [wk("Mensch...", 1), 7], [wk("TASCHENLAMPE!"), -3], [T_DON + 0.4, -3], [T_DON + 0.8, 5]]
BAS = [[0, 0], [T_DON, 0], [T_DON + 0.42, 1]]
ORDU = {"cuceler": CUCELER, "bas": BAS, "goz": [[0, 0], [T_DON + 0.25, 0], [T_DON + 0.5, 1]],
        "lider": {"x": -3.55, "z": 3.45, "kutu": 0.5, "kolR": KOLR, "kolL": KOLL, "duz": DUZ, "agiz": AGIZ, "egil": EGIL,
                  "goz": [[0, 0], [T_DON + 0.3, 0], [T_DON + 0.55, 1]]}}
# fener karanlıkta sönükken ön sıra yaklaşır: ikinci bir ordu durumu yerine konumlar zamanla değişemediği için "yaklaş" kopyası
ORDU2 = json.loads(json.dumps(ORDU))
for c in ORDU2["cuceler"]:
    c[0] = round(c[0] + YAK, 3)
    c[4] = 0
ORDU2["bas"] = [[0, 1]]
ORDU2["goz"] = [[0, 1]]
ORDU2["lider"]["goz"] = [[0, 1]]
ORDU2["lider"]["kolR"] = [[0, 92]]
ORDU2["lider"]["duz"] = [[0, 0]]
ORDU2["lider"]["agiz"] = [[0, 0]]

KAM = [[T_F, -0.1, 1.55, 2.0, -2, 3, 0], [T_F + 0.5, -0.1, 1.55, 2.0, -2, 3, 0], [9.3, -0.33, 1.52, 3.2, -6, 3, -1],
       [9.9, -0.4, 1.52, 3.3, -80, 0, 0], [T_KAPI + 0.7, -0.45, 1.5, 3.4, -86, 10, 0], [T_KAPI + 1.4, -0.62, 1.5, 3.45, -90, 24, 0],
       [T_R + 0.8, -0.62, 1.5, 3.45, -93, 22, 0], [T_R + 2.2, -0.62, 1.5, 3.45, -90, 15, 0], [T_R + 5.0, -0.63, 1.5, 3.45, -88, 14, 1],
       [T_RS, -0.63, 1.5, 3.45, -90, 15, 0], [T_DON + 0.4, -0.58, 1.5, 3.47, -90, 18, -1], [SON, -0.55, 1.49, 3.48, -90, 19, -2]]
FPS_KEYS = {
    "t0": 0, "mekan": "depo", "karanlik": [[T_F, 0.62], [T_KAPI + 0.3, 0.62], [T_KAPI + 1.0, 0.97]],
    "kam": KAM, "sallan": [[T_F, 0, 1.4], [7.9, 0, 1.4], [8.0, 0.3, 1.4], [9.2, 0.3, 1.4], [9.35, 0, 1.4]],
    "fener": [[T_F, 0, 560, 1000], [T_F + 0.35, 0, 560, 1000], [T_F + 0.36, 1, 560, 1000], [T_KAPI + 1.4, 1, 540, 1120], [T_R + 0.9, 1, 520, 1080],
              [T_R + 2.0, 1, 545, 860], [T_RS, 1, 545, 900], [T_DON + 0.3, 1, 545, 1000], [T_SON1 - 0.004, 1, 545, 1000], [T_SON1, 0, 545, 1000],
              [T_YAN - 0.004, 0, 545, 1000], [T_YAN, 1, 545, 1040], [T_SON2 - 0.004, 1, 545, 1040], [T_SON2, 0, 545, 1040]],
    "fenerEl": [[T_F, 0], [T_F + 0.3, 1]], "fenerTit": [[0, 0], [T_DON, 0], [T_DON + 0.2, 1]],
    "fenerSon": [[0, 1], [T_SON1 - 0.35, 1], [T_SON1 - 0.3, 0.3], [T_SON1 - 0.22, 1], [T_SON1 - 0.12, 0.4], [T_SON1 - 0.06, 1]],
    "kapiAci": [[0, 0], [T_KAPI, 0], [T_KAPI + 0.15, 0.08], [T_KAPI + 1.1, 1]],
    "titreme": [[0, 0.3], [T_DON, 0.3], [T_DON + 0.2, 0.9]], "fov": [[0, 1], [T_R + 1.0, 1], [T_R + 6.0, 1.3], [T_RS, 1.38], [T_DON + 0.3, 1.38], [T_DON + 0.6, 1.2], [SON, 1.15]],
    "kalp": [[0, 0.2], [T_DON, 0.2], [T_DON + 0.4, 0.9]], "kirmizi": [[0, 0]], "karart": [[0, 0], [SON - 0.1, 0], [SON, 1]]}


OBEK = [(["Kameraden!"], "Yoldaşlar!"), (["Hundert", "Jahre", "bewachen", "wir", "dieses", "Lager!"], "Yüz yıldır bu depoyu koruyoruz!"),
        (["Und", "heute", "Nacht", "kommt", "ein", "Mensch..."], "Ve bu gece bir insan geliyor..."), (["mit", "einer", "TASCHENLAMPE!"], "elinde FENERLE!")]


def tr_kelimeler():
    """Almanca nutkun öbek zamanlarına Türkçe çeviri kelimelerini eşit dağıtır (altyazı Türkçe çıksın)."""
    ws = {w["w"]: w for w in TAKE["words"]}
    out = []
    for de, tr in OBEK:
        a, b = ws[de[0]]["start"], ws[de[-1]]["end"]
        k = tr.split()
        for i, w in enumerate(k):
            out.append({"w": w, "start": round(a + (b - a) * i / len(k), 3), "end": round(a + (b - a) * (i + 1) / len(k), 3)})
    return out


def fps_beat(t0, dur, ordu):
    p = dict(FPS_KEYS, t0=R3(t0), ordu=ordu)
    return {"kind": "b8_fps", "text": [json.dumps(p, ensure_ascii=False, separators=(",", ":"))]}


def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [E(0, "ortam/b8_floresan", 0.035, sure=T_F), E(T_F, "b10_ugultu", 0.04, sure=SON - T_F),
       E(T_A2 + 0.55, "el_yutkunma", 0.5), E(T_A2 + 1.45, "b8_kagit_tezgah", 0.2, sure=0.3),
       E(T_F + 0.34, "b9_kibar_tik", 0.55), E(8.0, "b8y4_adim_yavas", 0.5, sure=1.3), E(8.1, "b8y4_ece_nefes", 0.4),
       E(T_KAPI, "b13_kapi_gicirti", 0.55),
       *[E(T_DON + 0.03 * i, "b13_porselen_tik", 0.3 + 0.03 * (i % 3)) for i in range(7)], E(T_DON + 0.02, "b10p2_lamba_gicirti", 0.35, sure=0.6),
       E(T_DON + 0.3, "b12p3s_titrek_nefes", 0.5), E(T_DON + 0.2, "b12p3s_kalp", 0.35, sure=SON - T_DON - 0.2),
       E(T_SON1 - 0.35, "b9_kibar_tik", 0.3), E(T_SON1, "b9_kibar_tik", 0.45), E(T_YAN, "b9_kibar_tik", 0.45), E(T_YAN + 0.05, "b13_porselen_tik", 0.45),
       E(T_SON2, "b9_kibar_tik", 0.45)]

if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    sinirlar = [0.0, T_KURAL, T_A2, T_F, T_R, T_RS, T_SON1, T_YAN, SON]
    bl = list(zip(sinirlar[:-1], sinirlar[1:]))
    BOLUK = sfx_bol.bol(SFX, bl, K)
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    beats, man = [], {}
    for j, (a, b) in enumerate(bl):
        if a < T_F:
            ek = {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(a)}, ensure_ascii=False, separators=(",", ":"))]}
        else:
            ek = fps_beat(a, b - a, ORDU2 if a >= T_YAN else ORDU)
        if a == T_R:
            bb = {"type": "line", "who": "lider_cuce724", "text": "Yoldaşlar! Yüz yıldır bu depoyu koruyoruz! Ve bu gece bir insan geliyor... elinde FENERLE!",
                  "emotion": "notr", "gapAfter": round((b - a) - DR, 4), "ekle": ek, "label": "LİDER CÜCE (Almanca)"}
            man[f"i_{j + 1:02d}"] = dict(TAKE, words=tr_kelimeler(), text=bb["text"])
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Depo kontrolü", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 14, "title": "Bölüm 14 · Parça 1", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, indent=1)
    print(f"toplam {SON} sn; nutuk {T_R}-{T_RS}; dönüş {T_DON}; cüce {len(CUCELER)}")
