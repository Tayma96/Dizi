"""7/24 Bölüm 17 "Kaydırma" PARÇA 4 (dosyalar 724-18-p4*): KAPANIŞ. Kullanıcı metni (aynen): "Samara marketten çıkar ece:"Bi huzur kaç para be" der biter".
Ayrı parça (kullanıcı kurguda P3'ün sonuna ekler). P3 ile aynı market/kat planı/ışık/kostüm; P3'ün dünya ve kamera yardımcıları b18_p3'ten alınır.
  S1: Ece'nin arkasından (omuz üstü), girişe doğru: Ece önde telefonda kaydırıyor; Samara poşetle sırtı dönük kapıya yürür, sürgülü kapı açılır, çıkar.
  S2: Ece tekli (müşteri tarafından; Samara'nın durduğu yer artık boş): kapı kapanma sesi, başparmak durur, gözler kapıya, baş;
      (kullanıcı: "En son sözü bitince şişirip patlatsın") söz biter, sakız balonu şişer, patlar, yanak düzelir;
      iç çekiş (omuz düşer), "Bi huzur kaç para be." (kendine; gözler boşluğa), "be"de küçük baş sallama, telefona döner, bir kaydırma. Son.
Kullanım: python3 tools/b18_p4.py [--zaman | --kadraj]  -> public/episodes/724-18-p4.json + public/voice/724-18-p4/manifest.json
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b18_p3 as P3  # noqa: E402  (P3 dünyası: kat planı, kamera çözücüleri, ağız yardımcıları)
import hareket as H  # noqa: E402
import sfx_bol  # noqa: E402

K = P3.K
R3, A, VF, fr = H.R3, H.anahtar, P3.VF, P3.fr
EP = "724-18-p4"
E, S, BOY_E = P3.E, P3.S, P3.BOY_E

# ================================================================== REPLİK (ElevenLabs kelime zamanları; ilk 0,92 sn iç çekiş)
SD = f"{K}/public/voice/724-18-p4-ses"
TK = dict(json.load(open(f"{SD}/manifest.json"))["K_01"])
KEL = [("Bi", 0.96, 1.04), ("huzur", 1.08, 1.36), ("kaç", 1.44, 1.68), ("para", 1.76, 1.92), ("be", 2.0, 2.5)]
TK["words"] = [{"w": w, "start": a, "end": b} for w, a, b in KEL]
TK["mouth"] = P3.agiz_kue(TK["words"])
TK["text"] = "Bi huzur kaç para be."
DUR = TK["duration"]

# ================================================================== KAT PLANI / YOL
KAPI = (5.4, -1.9)                      # sürgülü giriş kapısı (doğu duvarı X 5.4, Z -2.7..-1.1)
P0 = (2.5, -1.05)                       # S1 başında Samara (kasadan ayrılmış, kapıya yürüyor)
P1 = (5.3, -1.85)                       # eşik
P2 = (5.62, -1.9)                       # kapıdan geçmiş (kesmeden hemen önce)
YAW = round(math.degrees(math.atan2(P1[1] - P0[1], P1[0] - P0[0])), 1)

T = {}
ADIM, ARA = 0.56, 0.06
N1 = 5
T["YUR0"] = 0.12
T["ESIK"] = R3(T["YUR0"] + N1 * (ADIM + ARA))
T["KAPI_AC"] = R3(T["ESIK"] - 1.25)     # sensör: kapı yaklaşırken açılır
T["C2"] = R3(T["ESIK"] + 2 * (ADIM + ARA) - 0.25)   # eşikten iki adım; ikinci adımın sonunda kes
T["KAPAN"] = R3(T["C2"] + 0.45)         # kapı kapanma sesi (kadraj dışı)
T["DUR"] = R3(T["C2"] + 0.62)           # başparmak durur
T["BAK"] = R3(T["DUR"] + 0.18)          # gözler kapıya, sonra baş
L0 = fr(T["BAK"] + 0.8)                 # replik (iç çekişle başlar)
T["BE"] = R3(L0 + VF + 2.0)
T["VE"] = R3(L0 + VF + DUR)
T["DON"] = R3(T["VE"] + 0.25)           # gözler telefona döner
T["BALON"] = R3(T["VE"] + 0.4)          # söz biter bitmez sakızı balon yapar (gözler telefonda, umursamaz)
T["PAT"] = R3(T["BALON"] + 1.2)         # balon patlar; dudaklara yapışan sakızı geri çeker, yanak düzelir
T["KAYDIR"] = R3(T["PAT"] + 0.75)
SON = R3(T["KAYDIR"] + 0.75)

# ================================================================== KAMERALAR
# S1: Ece'nin sol omzu üstünden girişe (Ece sağ kenarda, sırtı/saçı; Samara derinlikte, sırtı dönük)
K1 = P3.ots(E, (4.2, -1.55), xe=1330, xs=470, d=0.32, yk=1.6, f=1250, hs=1.15)
# S2: Ece tekli, müşteri tarafından (P3 S2 ekseni; Samara'nın yeri boş)
K2 = P3.it_(P3.K2, 210)
YK, SHOTS = [], []


def kes(t0, t1, a, b, ad):
    SHOTS.append((R3(t0), ad))
    YK.append([R3(t0), *a])
    YK.append([R3(t1 - 0.005), *b])


kes(0, T["C2"], K1, P3.it_(K1, 35), "S1 Ece önde kaydırıyor, Samara kapıdan çıkar")
kes(T["C2"], SON, K2, P3.it_(K2, 60), "S2 Ece: kapıya bakar, iç çeker, Bi huzur kaç para be")

# ================================================================== SAMARA (kuyuAyakta, yürüyüş; elinde dolu poşet)
rd = random.Random(1804)
W = [[0, *P0]]
AD = [[0, 0.0]]
IZ = []
t, adim = T["YUR0"], 0.0
yol = [P0, P1, P2]


def nokta(u):
    """yol üzerinde u (0..1: P0->P1, 1..2: P1->P2)"""
    if u <= 1:
        a, b, v = P0, P1, u
    else:
        a, b, v = P1, P2, u - 1
    return (R3(a[0] + (b[0] - a[0]) * v), R3(a[1] + (b[1] - a[1]) * v))


u = 0.0
adimlar = [(1.0 / N1)] * N1 + [0.5, 0.5]
for i, du in enumerate(adimlar):
    W.append([R3(t), *nokta(u)])
    AD.append([R3(t), adim])
    u += du
    W.append([R3(t + ADIM), *nokta(u)])
    adim += 0.5
    AD.append([R3(t + ADIM), adim])
    px, pz = nokta(u)
    dx, dz = P1[0] - P0[0], P1[1] - P0[1]
    Ln = math.hypot(dx, dz)
    s_ = 0.055 if i % 2 else -0.055
    IZ.append([R3(t + ADIM * 0.85), R3(px - dz / Ln * s_), R3(pz + dx / Ln * s_), YAW])
    t += ADIM + ARA
q = {"ayakta": [[0, 1], [R3(T["C2"] - 0.001), 1], [T["C2"], 0]], "ayakW": W, "adim": AD, "yon": [[0, YAW]], "kalk": [[0, 1]],
     "nefes": [[0, 0.6]], "goz": [[0, 0]], "gozS": [[0, 1]], "sacAc": [[0, 0]], "boyun": [[0, 0.1]], "parmakUcu": [[0, 0.15]], "kir": [[0, 0]],
     "egik": [[0, 8], [1.4, 10], [2.6, 7.5], [3.8, 9]], "golge": [80, 0.55, 0.3], "izOmur": 40, "iz": IZ, "esyaR": [[0, "posetDolu"]]}
# P3'te reyondan tezgâha gelen eski izler de yerde (yarı kurumuş)
q["iz"] = [[R3(-28 + i * 1.6), x, z, y] for i, (_, x, z, y) in enumerate(P3.KUYU["iz"])] + IZ

# ================================================================== ECE (B16 kostüm; P3 sonundaki hali: telefonda, başparmakla kaydırıyor)
e = H.karakter("ece_crop_etek", mk=H.MK_ECE, lookEk={"gozAltiYok": True, "allikK": 0.6, "temizGovde": True}, duyguGecis=0.35, dogal=0.3, kolSabit=True)
e["yerW"] = [[0, E[0], E[1], BOY_E, 0]]
TEL_Y = -580
e["tutR"] = [[0, "telefonArka"]]
e["elR"] = [[0, -20, TEL_Y]]
e["elL"] = [[0, -4, TEL_Y - 14]]
e["elPozR"] = [[0, "rahat"]]
e["elPozL"] = [[0, "isaret"]]
e["sirt"] = [[0, 1], [R3(T["C2"] - 0.01), 1], [T["C2"], 0]]
A(e, "duygu", 0, "yorgun")
A(e, "gozKis", 0, 0.22, 0.22)
A(e, "nefes", 0, 1.0)
A(e, "tilt", 0, 1); A(e, "egil", 0, 1.5)
TEL_BAK = (0.03, 0.62, 0.0)
A(e, "bak", 0, *TEL_BAK)
# sakız: S1 boyunca ve S2'de durana kadar çiğner; iç çekişte ve replikte durur
e["cigneAra"] = [[0.0, T["DUR"]], [R3(T["PAT"] + 0.3), R3(T["PAT"] + 0.75)]]
e["yanak"] = [[0, 0.06], [T["BALON"], 0.06], [R3(T["BALON"] + 0.3), 0.02], [R3(T["PAT"] + 0.45), 0.02], [R3(T["PAT"] + 0.75), 0]]
# balon: önce küçük deneme (dil itişi), sonra yavaş büyür (sonda hızlanır); patlama: balon 0, parçalar dudakta, geri çekilir
e["sakizBalon"] = [[0, 0], [T["BALON"], 0], [R3(T["BALON"] + 0.15), 0.12], [R3(T["BALON"] + 0.3), 0.1], [R3(T["BALON"] + 0.75), 0.5], [R3(T["PAT"] - 0.12), 0.88], [R3(T["PAT"] - 0.001), 1.0], [T["PAT"], 0]]
e["sakizPatla"] = [[0, 0], [R3(T["PAT"] - 0.001), 0], [T["PAT"], 0.02], [R3(T["PAT"] + 0.06), 0.3], [R3(T["PAT"] + 0.3), 0.5], [R3(T["PAT"] + 0.55), 1.0], [R3(T["PAT"] + 0.56), 0]]


def kaydir(t):
    A(e, "elL", t - 0.02, -4, TEL_Y - 14); A(e, "elL", t + 0.12, 2, TEL_Y - 44); A(e, "elL", t + 0.3, -4, TEL_Y - 14)


for tk in (0.5, 1.45, 2.4, T["C2"] - 0.5):   # S1: düzensiz kaydırmalar (dünyadan habersiz)
    kaydir(tk)
# S2: kapı kapanır -> başparmak havada durur; önce gözler kapıya, sonra baş (küçük)
BAK_KAPI = H.yan_bakis(K2, E, (KAPI[0], 1.25, KAPI[1]))
A(e, "elL", T["DUR"], -4, TEL_Y - 14); A(e, "elL", T["DUR"] + 0.1, -2, TEL_Y - 24)
H.don(e, T["BAK"], TEL_BAK, BAK_KAPI, sure=0.35)
A(e, "goz", T["BAK"] + 0.55, 0); A(e, "goz", T["BAK"] + 0.66, 1); A(e, "goz", T["BAK"] + 0.82, 1); A(e, "goz", T["BAK"] + 0.95, 0)
# iç çekiş (replik sesinin ilk 0,92 sn'si): göğüs kabarır, omuzlar düşer; gözler kapıdan boşluğa (önü, biraz yukarı)
A(e, "nefes", L0, 1.0); A(e, "nefes", L0 + 0.35, 2.6); A(e, "nefes", L0 + 0.95, 0.6); A(e, "nefes", T["VE"] + 0.4, 1.0)
A(e, "egil", L0 + 0.4, 1.5); A(e, "egil", L0 + 0.95, 3.0); A(e, "egil", T["VE"] + 0.3, 1.5)
BOSLUK = (BAK_KAPI[0] * 0.35, -0.12, BAK_KAPI[2] * 0.4)
H.don(e, L0 + 0.55, BAK_KAPI, BOSLUK, sure=0.4)
A(e, "duygu", L0 + 0.5, "notr")
A(e, "gozKis", L0 + 0.5, 0.3, 0.3)
# "be": küçük baş sallama (hayıflanma), sonra telefona
by = BOSLUK[2]
A(e, "bak", T["BE"] - 0.02, *BOSLUK)
A(e, "bak", T["BE"] + 0.12, BOSLUK[0], BOSLUK[1], R3(by - 0.12)); A(e, "bak", T["BE"] + 0.28, BOSLUK[0], BOSLUK[1], R3(by + 0.1))
A(e, "bak", T["BE"] + 0.44, *BOSLUK)
H.don(e, T["DON"], BOSLUK, TEL_BAK, sure=0.3)
A(e, "duygu", T["DON"], "yorgun"); A(e, "gozKis", T["DON"], 0.22, 0.22)
# patlamada irkilme: gözler sıkıca kapanır, baş geri; sonra hiçbir şey olmamış gibi kaydırmaya devam
A(e, "goz", T["PAT"] - 0.01, 0); A(e, "goz", T["PAT"] + 0.05, 1); A(e, "goz", T["PAT"] + 0.3, 1); A(e, "goz", T["PAT"] + 0.42, 0)
A(e, "egil", T["PAT"] - 0.01, 1.5); A(e, "egil", T["PAT"] + 0.06, -1.5); A(e, "egil", T["PAT"] + 0.4, 1.5)
kaydir(T["KAYDIR"])
e["isikRenk"] = [[0, "#eef2ff"]]
e["isik"] = {"anahtar": {"aci": -78, "renk": "#ffffff", "golge": "#4a4e64", "yumusak": 0.9, "genis": 1.15, "guc": [[0, 0.42]]},
             "dolgu": [[0, 0.62]], "kenar": {"aci": -110, "renk": "#e8f0ff", "guc": [[0, 0.22]]}, "hacim": 0.3, "ortam": "#eceef2"}
e["konus"] = [{"t": R3(L0 + VF), "cues": TK["mouth"]}]
H.bitir(e)

# ================================================================== DÜNYA, IŞIK, ORTAM (P3 ile aynı; koli Samara'yla gitti)
KAPI_K = [[0, 0], [T["KAPI_AC"], 0], [R3(T["KAPI_AC"] + 0.55), 1], [T["C2"], 1], [R3(T["KAPAN"] + 0.1), 1], [R3(T["KAPAN"] + 0.7), 0]]
ORTAK = {"kurgu": [[0, "yan"]], "cam": {"yan": [[0, 540, 960, 1.0]]}, "yanKam": [list(k) for k in sorted(YK, key=lambda r: r[0])], "kar": {"yan": {"ece": e}},
         "flor": [[0, 1.0]], "florTek": [[0, 1, 1, 1, 1, 1, 1]], "saat": [[0, "03:00"]], "tvMod": [[0, 0]], "tvYak": [[0, 0.9]],
         "kuyuKiz": q, "kasaEsya": [], "barkodIsik": [], "kasaEkran": [[0, "₺ 314,90"]], "kapi": KAPI_K, "titre": {"yan": 0.35}}

# ================================================================== SES (yeni kredi yok; tekrar yok)
Es = lambda t, ad, v=0.5, **k: {"name": ad if "/" in ad else f"b17/{ad}", "at": R3(t), "volume": v, **k}
SFX = []
# ıslak çıplak ayak adımları: uzaklaştıkça kısılır, farklı dilim/perde
for i in range(N1 + 2):
    ta = T["YUR0"] + i * (ADIM + ARA) + ADIM * 0.8
    if ta >= T["C2"]:
        break
    SFX.append(Es(ta, "efekt/el_islak_adim", R3(0.16 - 0.012 * i), kirp=R3(0.4 + 1.2 * (i % 4)), sure=0.45, zarf=[[0, 1], [0.35, 1], [0.45, 0]],
                  perde=R3(rd.uniform(0.9, 1.08))))
SFX.append(Es(T["KAPI_AC"], "efekt/b13_otokapi", 0.3))
SFX.append(Es(T["KAPAN"], "efekt/b13_otokapi_kapan", 0.2, perde=0.97))
# poşet hışırtısı (yürürken, çok kısık, iki farklı dilim)
SFX.append(Es(0.3, "efekt/b10e_poset", 0.08, kirp=0.3, sure=0.5, perde=0.95))
SFX.append(Es(2.0, "efekt/b10e_poset", 0.06, kirp=0.1, sure=0.45, perde=1.05))
# telefon kaydırma tıkları (S1'de kısık, S2'de yakın)
SFX.append(Es(T["BALON"] + 0.2, "efekt/el_cigneme", 0.05, kirp=0.6, sure=0.4, perde=1.15, zarf=[[0, 0], [0.1, 1], [0.3, 1], [0.4, 0]]))
SFX.append(Es(T["PAT"], "efekt/el_kart_pop", 0.42, perde=1.25))
SFX.append(Es(T["PAT"] + 0.3, "efekt/el_cigneme", 0.06, kirp=1.2, sure=0.45, zarf=[[0, 0], [0.1, 1], [0.35, 1], [0.45, 0]]))
for i, tk in enumerate((0.5, 2.2, T["KAYDIR"])):
    SFX.append(Es(tk, "tik1" if i % 2 == 0 else "tik2", 0.14 if tk < T["C2"] else 0.28))
SFX = sorted(SFX, key=lambda s: s["at"])
AMB = [[0, 1.0], [SON, 1.0]]


def ins(t0):
    return {"kind": "b8_market", "text": [json.dumps({**ORTAK, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


if __name__ == "__main__":
    if "--zaman" in sys.argv:
        for k, v in sorted({**T, "L0": L0}.items(), key=lambda kv: kv[1]):
            print(f"{k:10s} {v}")
        print("SON", SON)
        sys.exit()
    if "--kadraj" in sys.argv:
        for t0, ad in SHOTS:
            k = P3.kam_at(t0 + 0.05) if False else YK[[s[0] for s in SHOTS].index(t0) * 2][1:]
            pe = H.yan_proj(k, E[0], 1.5, E[1])
            pk = H.yan_proj(k, KAPI[0], 1.1, KAPI[1])
            p0 = H.yan_proj(k, P0[0], 1.4, P0[1])
            print(f"{t0:6.2f} {ad:50s} Ece baş ({pe[0]:5.0f},{pe[1]:5.0f}) d {pe[2]:.2f} | kapı ({pk[0]:5.0f},{pk[1]:5.0f}) | Samara başta ({p0[0]:5.0f},{p0[1]:5.0f})")
        sys.exit()
    sinir = H.vurus_sinirlari([(L0, R3(L0 + DUR))], [s[0] for s in SHOTS] + [R3(T["VE"] + 0.3)], SON)   # altyazı sözden sonra kalkar
    ar = list(zip(sinir[:-1], sinir[1:]))
    BOL = sfx_bol.bol(SFX, ar, K)
    beats, man = [], {}
    for j, (a, b) in enumerate(ar):
        ek = ins(a)
        if abs(a - L0) < 1e-6:
            bb = {"type": "line", "who": "ece_crop_etek", "text": TK["text"], "emotion": "yorgun", "gapAfter": round((b - a) - DUR, 4), "ekle": ek}
            man[f"k4_{j + 1:02d}"] = {"file": TK["file"], "duration": DUR, "words": TK["words"], "mouth": TK["mouth"], "text": TK["text"]}
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek}
        if BOL[j]:
            bb["sfx"] = BOL[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    os.makedirs(f"{K}/public/voice/{EP}", exist_ok=True)
    json.dump(man, open(f"{K}/public/voice/{EP}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "k4", "set": "market_kapi", "time": "gece", "title": "Kaydırma 4", "transition": "kesme", "cast": {},
           "ambience": {"name": "ortam/b8_market_gece", "volume": 0.045, "zarf": AMB}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 17, "title": "Bölüm 17 · Kaydırma (4)", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(EP, "süre", SON, "vuruş", len(beats), "çekim", len(SHOTS), "efekt", len(SFX))
