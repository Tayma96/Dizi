"""7/24 Bölüm 15 (dosyalar 724-16-*) — bölüm üreteci. AŞAMA 1 (0 – 55,8 sn): kanca (onaylı 13 plan) + yalnızlık / uzaktan ses.
AŞAMA 2 (55,8 – SON2): tulumlular (ifşa, "İnsan mıyız?", 2. ve 3. adam, "Annanı sikim!", anahtarlık) + kaçış (kolonlar, ölü bölgeler, kova, köşe).
Görüntü yönetmeni, 7 Aralık 2026. Motor: src/studio/engine/fps16.tsx ("b16_br": BackroomsGercek 3D + 2D Ece + 2D el insertleri).
Metin/replikler: docs/diziler/724/b15-senaryo.md (aynen). Sesler: public/voice/724-16-ses (manifest; süreler buradan okunur).

ZAMANLAMA TEK YERDEN: replik başları, kayıtların süresinden zincirle hesaplanır (Z sözlüğü). Bir süre değişirse (yeni çekim) her şey kayar.
Dünya planı (metre; BackroomsGercek.brYerlesim ile aynı): Ece'nin ilk yeri W0 (0.25, -4.1), yüzü +z'ye (ilk kameraya) dönük.
  Sol duvar x -2.4 (z 3..-6.6), geçit z -6.6..-7.6, sonra devam; Ece'nin arkasında (−z) uzun derin görüş; z -11'de yarım duvar (x -2.4..-0.7).
  Hapşırık −z yönünden gelir: Ece arkasını döner (ters açı kamera −z'de, +z'ye bakar), sesin yönüne yürür; köşe: yarım duvarın ucu.
yaw: 0 = −z'ye bakış, + = sola (−x); bakış yönü (−sin yaw, 0, −cos yaw).
"""
import json
import math
import os
import sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402

EP = "724-16"
R3 = H.R3
VF = 0.08                     # motor: ses vuruş başından 0,08 sn sonra başlar
MAN = json.load(open(f"{K}/public/voice/724-16-ses/manifest.json"))
# zaman zinciri ESKİ seslerle donduruldu (duygu düzeltmesinde yeni sesler aynı yerlere oturtuldu; görüntü yeniden çekilmesin diye)
_ME = f"{K}/public/voice/724-16-ses/manifest_eski.json"
MAN_Z = json.load(open(_ME)) if os.path.exists(_ME) else MAN
OFS = {"E_01": -1.35}          # yeni "A... Alo" önünde titrek nefesler: telefona uzanırken başlar


def soz_sonu(r):
    return MAN_Z[r]["words"][-1]["end"]


def kelime(r, i, uc=0):
    w = MAN_Z[r]["words"][i]
    return w["start" if uc == 0 else "end"]


# ---------------------------------------------------------------- dış kayıtlar (telefon hoparlörü, uzak ses)
# kelime zamanları Whisper'dan (ses dosyası içinde), metin senaryodaki hâliyle (b15-senaryo.md)
DIS = {
    "AR1": {"file": "ses/b15/arayan1_tel.wav", "dur": 5.112, "text": "Mesaj gelmedi bana, halıları aldınız, ne zaman getireceğiniz hakkında, fiyatı ne hakkında.",
            "zaman": [(0.0, 0.66), (0.66, 1.04), (1.04, 1.3), (1.36, 1.76), (1.76, 2.22), (2.22, 2.36), (2.36, 2.6), (2.6, 3.2), (3.2, 3.84), (4.04, 4.36), (4.36, 4.5), (4.5, 4.94)]},
    "AR2": {"file": "ses/b16/arayan2_koridor.wav", "dur": 3.209, "text": "Ama ben konuşmamı kesersen anlatamam ki derdimi.",
            "zaman": [(0.0, 0.34), (0.34, 0.64), (0.64, 1.82), (1.82, 2.22), (2.22, 2.76), (2.76, 2.96), (2.96, 3.18)]},
    "AR3": {"file": "ses/b15/arayan3_tel.wav", "dur": 5.426, "text": "Çünkü benim sözümü kestiğin için anlamadın. Benim sözüm bitmeden konuştuğun…",
            "zaman": [(0.0, 0.48), (0.48, 0.74), (0.74, 1.52), (1.52, 2.04), (2.04, 2.2), (2.2, 2.74), (2.86, 3.04), (3.04, 3.42), (3.42, 4.04), (4.04, 5.36)]},
    # uzaktan ses (kullanıcının kaydı; uzak_koridor.wav 11,46 sn tam çalar). Altyazı: kaydın dedikleri (Whisper uzak_temiz + senaryo yazımı)
    "UZ1": {"file": "ses/b15/uzak_koridor.wav", "dur": 11.46, "text": "Doğunca bir daha doğurcak… Doğunca bir daha doğma yok değil mi? Yok.",
            "zaman": [(0.0, 0.94), (0.94, 1.1), (1.1, 1.22), (1.22, 1.84), (2.66, 3.3), (3.3, 3.44), (3.44, 3.54), (3.54, 3.8), (3.8, 3.94), (3.94, 4.1), (4.1, 4.26), (5.2, 5.84)]},
    # aynı kaydın sonundaki mikrofon dibi bağırışları (ses UZ1 dosyasından gelir; bu vuruş yalnız altyazı, sessiz dosya)
    "UZ2": {"file": "ses/b16/sessiz.wav", "dur": 2.5, "text": "Hey! Ya!", "zaman": [(0.0, 0.45), (1.3, 1.85)]},
    # kendi kendine konuşma: kullanıcıdan gelecek (yer tutucu; sessiz)
    "KEND": {"file": "ses/b16/sessiz.wav", "dur": 2.5, "text": "…", "zaman": [(0.0, 2.4)]},
}
for d in DIS.values():
    assert len(d["text"].split()) == len(d["zaman"]), d["text"]

# ---------------------------------------------------------------- ZAMAN ZİNCİRİ (ses başlangıçları)
Z = {}
Z["ALO"] = 3.40                                          # "A... Alo"
Z["AR1"] = R3(Z["ALO"] + soz_sonu("E_01") + 0.15)        # arayan 1 (Alo bitince)
Z["NEH"] = R3(Z["AR1"] + DIS["AR1"]["dur"] - 0.5)        # "Ne halısı?" son 0,5 sn üst üste
Z["AR2"] = R3(Z["NEH"] + soz_sonu("E_02") + 0.12)
Z["LA"] = R3(Z["AR2"] + DIS["AR2"]["dur"] - 0.5)         # "La ne derdii!..." son 0,5 sn üst üste
Z["AR3"] = R3(Z["LA"] + soz_sonu("E_03") + 0.15)
Z["KIR"] = R3(Z["AR3"] + DIS["AR3"]["dur"] + 0.1)        # kırmızı tuş
Z["GA"] = R3(Z["KIR"] + 0.42)                            # "Ğaaaa!"
Z["TUS"] = R3(Z["GA"] + soz_sonu("E_04") + 0.25)         # 112: omuz üstü
Z["BIR1"] = R3(Z["TUS"] + 0.55)
Z["BIR2"] = R3(Z["TUS"] + 1.2)
Z["KUM"] = R3(Z["BIR2"] + 0.25)                          # ikinci "1"den hemen sonra köşeden ufalanma
Z["KUMI"] = R3(Z["KUM"] + 0.3)                           # kum insertine kesme
Z["AG"] = R3(Z["KUMI"] + 2.75)                           # "Ağ..." (boğazda kalan)
Z["GEN13"] = R3(Z["AG"] + soz_sonu("E_05") - 0.15)       # çok geniş
Z["AVUC"] = R3(Z["GEN13"] + 0.75)
Z["KALK"] = R3(Z["AVUC"] + 1.5)
Z["POVR"] = R3(Z["KALK"] + 1.55)
Z["ECEL"] = R3(Z["POVR"] + 0.7)
Z["POVL"] = R3(Z["ECEL"] + 0.65)
Z["KIMSE0"] = R3(Z["POVL"] + 0.55)                       # nefes alır, vazgeçer
Z["KIMSE"] = R3(Z["KIMSE0"] + 0.55)                      # "Kimse yok muu?" (yarım sesle)
Z["BEK"] = R3(Z["KIMSE"] + soz_sonu("E_06") + 0.05)      # 1 sn kıpırtısız bekleyiş
Z["UZ"] = R3(Z["BEK"] + 1.0)                             # uzaktan ses: sorusuna cevap gibi (uzak_koridor.wav)
Z["UZ1"] = Z["UZ"]
Z["DON"] = R3(Z["UZ"] + 0.55)                            # ters açı: sese dönmüş
Z["DOGUR"] = R3(Z["UZ"] + 1.22)                          # "doğurcak": kaşlar kalkar
Z["YUR"] = R3(Z["UZ"] + 2.7)                             # temkinli yürümeye başlar (sesin yönüne)
Z["AYAK"] = R3(Z["YUR"] + 0.2)
Z["YAN"] = R3(Z["AYAK"] + 2.1)
Z["YOK"] = R3(Z["UZ"] + 5.2)                             # "Yok.": istemsiz kıpırtı
Z["HEY"] = R3(Z["UZ"] + 7.75)                            # mikrofon dibi "Hey!": irkilip durur
Z["UZ2"] = Z["HEY"]
Z["YA"] = R3(Z["UZ"] + 9.05)                             # "Ya!": omuzlar gevşer
Z["ONY"] = R3(Z["HEY"] - 0.35)                           # önden yakın
Z["KEND"] = R3(Z["YA"] + 0.75)                           # kendi kendine: "Biri bağırıyor... Oh be. Normal insanlar." (E_14)
Z["ON"] = R3(Z["KEND"] - 0.1)
Z["SIL"] = R3(Z["KEND"] + 0.9)                           # arka planda 1 sn sarı tulumlu (sessiz)
Z["KOSE"] = R3(max(Z["ON"] + 2.9, Z["KEND"] + soz_sonu("E_14") - 0.2))
SON = R3(Z["KOSE"] + 2.6)

# replik vuruşları: (ad, kim, ses kimliği, başlangıç=ses başı)
LINES = [("ALO", "E_01"), ("AR1", "AR1"), ("NEH", "E_02"), ("AR2", "AR2"), ("LA", "E_03"), ("AR3", "AR3"), ("GA", "E_04"), ("AG", "E_05"),
         ("KIMSE", "E_06"), ("UZ1", "UZ1"), ("UZ2", "UZ2"), ("KEND", "E_14")]


# ---------------------------------------------------------------- kamera yardımcıları
def kam(x, y, z, tx, ty, tz, fov, roll=0.0):
    dx, dy, dz = tx - x, ty - y, tz - z
    yaw = math.degrees(math.atan2(-dx, -dz))
    pitch = math.degrees(math.atan2(dy, math.hypot(dx, dz)))
    return [round(x, 3), round(y, 3), round(z, 3), round(yaw, 2), round(pitch, 2), roll, fov]


def K2(t, *v):
    return [R3(t), *v]


W0 = (0.25, -4.1)          # Ece'nin ilk yeri (ayak)
TEL = (0.36, -3.52, 18)    # halıdaki telefon (merkez x, z, dönüş)
FEN = (-0.12, -3.62, 64)   # sönük fener (B14'ten), telefonun yanında

PLAN, KURGU = {}, []


def plan(ad, t, **kw):
    PLAN[ad] = kw
    KURGU.append([R3(t), ad])


# ---------- çerçeveleme yardımcısı: ölçekten (hareket.OLCEK_RIG) kamera mesafesi; yüz kadrajın üst-orta bölgesinde (yuzY px)
GOZ_DIZ, GOZ_AYAK = 1.14, 1.50          # göz yüksekliği: diz çökmüş (rig diz=1, ~0,36 m iner) / ayakta


def cer(w, goz, olcek, yon, fov=38, yuzY=660, yan=0.0, kamY=None):
    """w: Ece ayak (x,z); yon: kameranın Ece'ye göre açısı (0 = +z önü, 90 = +x yanı, 180 = −z arkası); yan: hedefi yatay kaydırma (m)"""
    size = H.OLCEK_RIG.get(olcek, olcek) if isinstance(olcek, str) else olcek
    ppm = size * 0.8226 / 1.62
    d = 1920 / (ppm * 2 * math.tan(math.radians(fov / 2)))
    r = math.radians(yon)
    cx, cz = w[0] + d * math.sin(r), w[1] + d * math.cos(r)
    dl = (960 - yuzY) / ppm
    ky = goz - 0.04 if kamY is None else kamY
    tx = w[0] + yan * math.cos(r)
    tz = w[1] - yan * math.sin(r)
    return kam(cx, ky, cz, tx, goz - dl, tz, fov)


def yol_pos(t):
    for (t0, x0, z0), (t1, x1, z1) in zip(YOL[:-1], YOL[1:]):
        if t0 <= t <= t1:
            u = (t - t0) / (t1 - t0)
            return (x0 + (x1 - x0) * u, z0 + (z1 - z0) * u)
    return (YOL[0][1], YOL[0][2]) if t < YOL[0][0] else (YOL[-1][1], YOL[-1][2])


# yürüyüş yolu (sesin yönüne, −z): ana salondan sol duvardaki kapısız geçide, geçitten içeri (köşe). ~0,5 m/sn (temkinli; rig adımı ≈0,54)
GECIT = (-2.1, -7.05)
_DUR = (-0.6, -5.85)       # "Hey!"de durduğu yer
YOL = [(Z["YUR"], W0[0], W0[1]), (Z["YUR"] + 0.6, W0[0] - 0.03, W0[1] - 0.25), (Z["HEY"] + 0.1, *_DUR), (Z["YA"] + 0.6, *_DUR),
       (Z["KOSE"] + 0.3, -1.2, -7.65), (SON, GECIT[0] - 0.55, -7.4)]

def _yon(a, b):
    """a'dan b'ye yürüyen gövdenin yönü (Kamera3D yaw kuralı: 0 = −z'ye bakar, + = sola)"""
    return math.degrees(math.atan2(-(b[0] - a[0]), -(b[1] - a[1])))


YON_DIZ = _yon(W0, TEL[:2])          # diz çökmüş, halıdaki telefona bakar (+z)
YON_SES = -8.0                       # uzak sese dönmüş (−z, koridorun derinliği)
YON_YURU1 = _yon(W0, _DUR)           # sese doğru yürüyüş
YON_YURU2 = _yon(_DUR, (-1.2, -7.65))
YON_KOSE = _yon((-1.2, -7.65), (GECIT[0] - 0.55, -7.4))

# ---------- KANCA
# P1 halı seviyesi insert: telefon ekranı yukarı, "Sabri Abi arıyor"; üstte çömelmiş Ece'nin dizleri flu
plan("P1", 0.0, tip="3d", kam=[K2(0, *kam(0.37, 0.25, -3.33, 0.36, 0.0, -3.56, 50)), K2(1.7, *kam(0.37, 0.235, -3.35, 0.36, 0.0, -3.56, 49))], elde=0.12, eceBlur=[[0, 7]])
# P2 iki katman: önde flu telefon, arkada diz çökmüş Ece; netlik telefondan Ece'ye
plan("P2", 1.7, tip="3d", kam=[K2(1.7, *kam(0.42, 0.12, -2.9, 0.27, 0.44, -4.1, 62)), K2(2.55, *kam(0.42, 0.125, -2.93, 0.27, 0.46, -4.1, 61))],
     telBlur=[[1.7, 0], [1.9, 0], [2.2, 9]], eceBlur=[[1.7, 6], [1.9, 6], [2.2, 0]], bgBlur=[[1.7, 3.5], [2.2, 1.2]], elde=0.2)
# P3 insert el: titreyen el, ilk kaydırma kayar, ikincide açılır, hoparlör
plan("P3", 2.55, tip="el", sahne="al", kam=[K2(2.5, *kam(0.36, 0.55, -3.2, 0.36, 0.0, -3.9, 60))], bgBlur=[[2.5, 14]])
# P4 yakın orta 3/4: telefon göğüste yatay, ekran ışığı çenede; "A... Alo"
plan("P4", Z["ALO"] - VF, tip="3d", kam=[K2(Z["ALO"] - VF, *cer(W0, GOZ_DIZ, 2700, -35)), K2(Z["AR1"], *cer(W0, GOZ_DIZ, 2800, -33))], elde=0.3)
# P5 tepki: arayan 1 boyunca yavaş içeri sürünme (korku -> şaşkınlık -> anlamama)
plan("P5", Z["AR1"] - VF, tip="3d", kam=[K2(Z["AR1"] - VF, *cer(W0, GOZ_DIZ, 2600, -14)), K2(Z["NEH"], *cer(W0, GOZ_DIZ, 3100, -12))], elde=0.22, kamL=True)
# P6 yakın, bir ölçek sıkı: "Ne halısı?"
plan("P6", Z["NEH"] - VF, tip="3d", kam=[K2(Z["NEH"] - VF, *cer(W0, GOZ_DIZ, 3500, 4)), K2(Z["AR2"], *cer(W0, GOZ_DIZ, 3600, 4))], elde=0.3)
# P7 çok geniş sabit: sonsuz koridorda minicik Ece; hoparlör sesi koridorda yankılanır
P7KAM = kam(1.1, 1.75, 2.9, 0.25, 0.75, -4.1, 46)
plan("P7", Z["AR2"] - VF, tip="3d", kam=[K2(Z["AR2"] - VF, *P7KAM)], elde=0.0)
# P8 yakın: öfke + yalvarış
plan("P8", Z["LA"] - VF, tip="3d", kam=[K2(Z["LA"] - VF, *cer(W0, GOZ_DIZ, 3200, -24)), K2(Z["AR3"], *cer(W0, GOZ_DIZ, 3400, -24))], elde=0.35)
# P9 yakın: telefonu yüzünden uzaklaştırıp ekrana inanamayarak bakar
plan("P9", Z["AR3"] - VF, tip="3d", kam=[K2(Z["AR3"] - VF, *cer(W0, GOZ_DIZ, 2700, -40)), K2(Z["KIR"], *cer(W0, GOZ_DIZ, 3100, -38))], elde=0.25, kamL=True)
# P10a insert kırmızı tuş
plan("P10a", Z["KIR"], tip="el", sahne="kirmizi", kam=[K2(Z["KIR"], *kam(0.36, 0.55, -3.2, 0.36, 0.0, -3.9, 60))], bgBlur=[[0, 14]])
# P10b profil yakın: telefona "Ğaaaa!", çığlık koridorda yankılanıp söner
plan("P10b", Z["GA"] - VF, tip="3d", kam=[K2(Z["GA"] - VF, *cer(W0, GOZ_DIZ, 3300, -46)), K2(Z["TUS"], *cer(W0, GOZ_DIZ, 3150, -44))], elde=0.45)
# P11 omuz üstü: tuş takımı "1", "1"
plan("P11", Z["TUS"], tip="el", sahne="tus", kam=[K2(Z["TUS"], *kam(0.25, 1.0, -4.3, 0.3, 0.0, -2.8, 60))], bgBlur=[[0, 12]])
# P12 insert el: kum (alçak açı, altta halı)
plan("P12", Z["KUMI"], tip="el", sahne="kum", kam=[K2(Z["KUMI"], *kam(0.3, 0.42, -3.2, 0.3, 0.05, -3.95, 62))], bgBlur=[[0, 7]])
# P13 yakın -> çok geniş
plan("P13a", Z["AG"] - VF, tip="3d", kam=[K2(Z["AG"] - VF, *cer(W0, GOZ_DIZ, 3500, 0)), K2(Z["GEN13"], *cer(W0, GOZ_DIZ, 3750, 0))], elde=0.15)
plan("P13b", Z["GEN13"], tip="3d", kam=[K2(Z["GEN13"], *P7KAM)], elde=0.0)
# ---------- YALNIZLIK
plan("AVUC", Z["AVUC"], tip="el", sahne="avuc", kam=[K2(Z["AVUC"], *kam(0.3, 0.5, -3.3, 0.3, 0.0, -3.9, 60))], bgBlur=[[0, 12]])
plan("KALK", Z["KALK"], tip="3d", kam=[K2(Z["KALK"], *cer(W0, 1.2, 1150, -18, fov=44, yuzY=560)), K2(Z["POVR"], *cer(W0, 1.3, 1150, -16, fov=44, yuzY=520))], elde=0.3, kamL=True)
plan("POVR", Z["POVR"], tip="3d", ece=False, kam=[K2(Z["POVR"], 0.25, 1.52, -4.1, 40, -2, 0, 62), K2(Z["ECEL"], 0.25, 1.52, -4.1, 58, -2, 0, 62)], elde=0.4, kamL=True)
plan("ECEL", Z["ECEL"], tip="3d", kam=[K2(Z["ECEL"], *cer(W0, GOZ_AYAK, 2500, -28)), K2(Z["POVL"], *cer(W0, GOZ_AYAK, 2560, -28))], elde=0.35)
plan("POVL", Z["POVL"], tip="3d", ece=False, kam=[K2(Z["POVL"], 0.25, 1.52, -4.1, -10, -2, 0, 62), K2(Z["KIMSE0"], 0.25, 1.52, -4.1, -28, -2, 0, 62)], elde=0.4, kamL=True)
plan("KIMSE", Z["KIMSE0"], tip="3d", kam=[K2(Z["KIMSE0"], *cer(W0, GOZ_AYAK, 2150, 6)), K2(Z["DON"], *cer(W0, GOZ_AYAK, 2450, 6))], elde=0.2, kamL=True)
# ters açı: hapşırığın geldiği −z yönünden; Ece arkasını dönmüş, kameraya (sese) bakar
plan("DON", Z["DON"], tip="3d", kam=[K2(Z["DON"], *cer(W0, GOZ_AYAK, 1600, 200)), K2(Z["AYAK"], *cer(W0, GOZ_AYAK, 2000, 200))], elde=0.3, kamL=True)
# yürüyüş: ayak insert -> yan takip -> önden (arka planda tulumlu) -> köşe (geçit)
_a0, _a1 = yol_pos(Z["AYAK"]), yol_pos(Z["YAN"])
plan("AYAK", Z["AYAK"], tip="3d", kam=[K2(Z["AYAK"], *kam(_a0[0] - 0.9, 0.2, _a0[1] - 1.5, _a0[0], 0.16, _a0[1], 52)), K2(Z["YAN"], *kam(_a0[0] - 0.95, 0.2, _a0[1] - 1.55, _a1[0], 0.16, _a1[1], 52))], elde=0.3, kamL=True)
_y0, _y1 = yol_pos(Z["YAN"]), yol_pos(Z["ONY"])
_onc = []
_tt = Z["YAN"]
while _tt < Z["ONY"] + 0.01:
    _p = yol_pos(min(_tt, Z["HEY"]))
    _onc.append(K2(_tt, *cer(_p, GOZ_AYAK, 1700, YON_YURU1 - 180 + 28, fov=42)))
    _tt += 0.25
plan("YAN", Z["YAN"], tip="3d", kam=_onc, elde=0.3, kamL=True)
# önden yakın: "Hey!"de durur, "Ya!"da gevşer
plan("ONY", Z["ONY"], tip="3d", kam=[K2(Z["ONY"], *cer(_DUR, GOZ_AYAK, 2350, YON_YURU1 - 180 + 38)), K2(Z["ON"], *cer(_DUR, GOZ_AYAK, 2600, YON_YURU1 - 180 + 36))], elde=0.3, kamL=True)
plan("ON", Z["ON"], tip="3d", siluet=True, kam=[K2(Z["ON"], *kam(-1.75, 1.42, -9.4, -0.15, 1.05, -4.4, 40)), K2(Z["KOSE"], *kam(-1.75, 1.42, -9.45, -0.3, 1.1, -4.6, 40))], elde=0.3, kamL=True)
# köşe: kamera geçidin içinde, duvarın arkasında sabit (korku sıçratması: sükûnet + erteleme; vuruş aşama 2'de)
# KOSE: geçidin içinden; köşeyi dönen Ece'yi yavaş pan ile karşılar (soldan girer), son 0,8 sn kamera durur (aşama 2 ifşası için boşluk)
_KC = (-3.75, 1.45, -8.55)
def _kose_kam(t, yaw):
    return K2(t, _KC[0], _KC[1], _KC[2], yaw, -4.4, 0.0, 46)
plan("KOSE", Z["KOSE"], tip="3d", kam=[_kose_kam(Z["KOSE"], -108), _kose_kam(Z["KOSE"] + 0.5, -111), _kose_kam(SON - 0.8, -131), _kose_kam(SON, -132)], elde=0.15, kamL=True)

# ==================================================================================================================
# AŞAMA 2 (SON → SON2): TULUMLULAR + KAÇIŞ. Görüntü yönetmeni (aşama 2), 7 Aralık 2026.
# Geometri: geçidin batısındaki K-G koridoru (x −4,95..−2,4). Ece geçitten (−2,4; z −7,6..−6,6) batıya çıkar; T1 tam karşısında, duvarın önünde.
# Sahne çizgisi Ece–T1 (D–B); KAMERALAR HEP ÇİZGİNİN GÜNEYİNDE (180°). Dönüşten sonra çizgi Ece–T3 (yine D–B), kameralar yine güneyde.
# Kaçış: güneye (ana salonun derin şeridi x≈0,5), sonra batıya uzun şerit (z≈−14,8): kolon dizisi, ölü bölge 1, aydınlık (kova), ölü bölge 2,
# avuç duvarda, köşe → SAPAK (aşama 3). Koşu yönü ekranda hep soldan sağa (kameralar dönüşün dış yanında).
# ==================================================================================================================
Z["IF"] = SON                                            # POV ifşa: T1 karşısında (kesme = sessizlik)
Z["DK"] = R3(Z["IF"] + 1.3)                              # Ece donar (T1'in omzu önde, flu)
Z["IK"] = R3(Z["DK"] + 1.3)                              # geniş simetrik profil (deadpan)
Z["VZ"] = R3(Z["IK"] + 1.75)                             # vizör insert: yansıma + buğu
Z["IN0"] = R3(Z["VZ"] + 2.1)                             # Ece yakın: gözleri vizörde yüz arar
Z["INS"] = R3(Z["IN0"] + 0.55)                           # "İnsan mıyız?"
Z["EG"] = R3(Z["INS"] + soz_sonu("E_09") + 0.2)          # T1 başını eğer (deadpan tutuş)
Z["T2"] = R3(Z["EG"] + 1.55)                             # POV: ayak sesine dönüş, 2. adam güneyden gelir
Z["T2D"] = R3(Z["T2"] + 1.45)                            # T2 durur (omuz omuza)
Z["GR"] = R3(Z["T2"] + 2.2)                              # geri geri (iki tulumlunun arasından)
Z["CR"] = R3(Z["GR"] + 3.3)                              # sırtı T3'e çarpar
Z["DN"] = R3(Z["CR"] + 0.6)                              # dönüş (tek plan)
Z["ANN"] = R3(Z["DN"] + 0.2)                             # "Annanı sikim!" dönüşün ortasında
Z["UC"] = R3(Z["ANN"] + soz_sonu("E_10") + 0.15)         # geniş üst açı: üçünün arasında; anahtarlık
Z["AL"] = R3(Z["UC"] + 1.35)                             # "Alın sizin olsun soktumun marketi.. alın. alın."
Z["AL1"] = R3(Z["AL"] + kelime("E_11", 5))               # 1. "alın." -> T1
Z["AL2"] = R3(Z["AL"] + kelime("E_11", 6))               # 2. "alın." -> T2
Z["AV"] = R3(Z["AL"] + soz_sonu("E_11") + 0.15)          # insert: eldivenli avuç alır, kapanır
Z["SK"] = R3(Z["AV"] + 2.0)                              # Ece: gerçekten aldı
Z["KL"] = R3(Z["SK"] + 0.75)                             # kalkış: ıslak halıda kayma
Z["KS"] = R3(Z["KL"] + 1.6)                              # koşu: yan takip, kolon silmeleri
Z["K1"] = R3(Z["KS"] + 2.2)                              # ölü bölge 1 (kamera karanlıkta, ışığa bakar)
Z["AR"] = R3(Z["K1"] + 2.15)                             # ışık: omzunun üstünden bakış
Z["ARP"] = R3(Z["AR"] + 1.0)                             # POV arkası: kimse yok
Z["KV"] = R3(Z["ARP"] + 0.85)                            # kova
Z["K2"] = R3(Z["KV"] + 1.8)                              # ölü bölge 2: duvara çarpar, avuç duvarda
Z["K2E"] = R3(Z["K2"] + 1.6)                             # köşe: el kenarı bulur, sapağa döner
SON2 = R3(Z["K2E"] + 1.9)

E1 = (-2.80, -7.38)        # Ece'nin durduğu yer (geçidin hemen batısı)
T1P = (-4.20, -7.32)       # 1. tulumlu: Ece'nin 1,4 m karşısında, doğuya bakar
T2S = (-4.15, -7.95)       # 2. tulumlu: T1'in sağında (güney), omuz omuza
E2 = (-1.27, -7.22)        # Ece geri geri ana salona çıkar
T3S = (-0.85, -7.22)       # 3. tulumlu: Ece'nin hemen arkasında (çarpma)
T1B = (-2.05, -6.98)       # T1 ölçülü adımlarla geçitten çıkar (kovalamaz: kapatır)
T2B = (-2.62, -7.42)       # T2 geçidin ağzında durur
GEC = [(-2.4, -7.6), (-2.4, -6.6)]   # geçit pervazları (Karakter3D ortu)
YON_T1 = _yon(E1, T1P)

# kaçış rotası ve şerit (yerleşim ekleri; aşama 1 görüntüsü değişmesin diye yalnız aşama 2'de geçerli)
KOLON_X = [1.8, -0.6, -3.0, -5.4, -7.8]
BR = {"t": R3(SON - 0.01),
      "alan": {"ek": [[x - 0.25, -16.2, x + 0.25, -15.7] for x in KOLON_X] +
               [[-16.4, -16.67, -14.19, -16.67], [-16.4, -16.67, -16.4, -19.6], [-18.2, -13.2, -18.2, -19.8]]},
      # ölü armatür bölgeleri [x0,z0,x1,z1, taban, yumuşak]: 1 = kısa karanlık geçit, 2 = neredeyse zifiri (köşe + sapak)
      "olu": [[-9.0, -17.0, -5.4, -12.4, 0.09, 0.9], [-21.0, -21.0, -15.3, -12.4, 0.035, 1.0]]}
SAPAK = (-17.3, -17.4)     # aşama 3: sapağın içi (köşe (−16,4, −16,67); sapak x −18,2..−16,4 güneye)
KOVA = (-12.95, -14.78, 18)

# Ece yolu (A1'in YOL'una eklenir; ışınlanmalar kesmede)
YOL += [(R3(Z["IF"] + 0.25), *E1), (R3(Z["GR"] + 0.3), *E1), (Z["CR"], *E2), (R3(Z["KL"] + 0.3), E2[0] - 0.05, E2[1] - 0.12),
        (R3(Z["KL"] + 0.75), -1.0, -8.2), (R3(Z["KS"] - 0.01), -0.2, -11.4),
        (Z["KS"], 1.1, -14.85), (R3(Z["K1"] - 0.01), -5.2, -14.75),
        (Z["K1"], -4.4, -14.8), (R3(Z["K1"] + 1.5), -9.1, -14.45), (R3(Z["AR"] - 0.01), -9.4, -14.45),
        (Z["AR"], -10.0, -14.9), (R3(Z["ARP"] - 0.01), -12.4, -14.85), (Z["ARP"], -12.4, -14.85),
        (Z["KV"], -11.85, -14.8), (R3(Z["KV"] + 0.45), -12.75, -14.8), (R3(Z["KV"] + 0.9), -13.4, -14.95), (R3(Z["K2"] - 0.01), -14.7, -15.3),
        (Z["K2"], -14.6, -15.4), (R3(Z["K2"] + 0.55), -15.25, -16.25), (R3(Z["K2"] + 0.8), -15.32, -16.36), (R3(Z["K2E"] - 0.01), -15.75, -16.4),
        (Z["K2E"], -15.6, -16.4), (R3(Z["K2E"] + 0.95), -16.2, -16.42), (R3(Z["K2E"] + 1.35), -16.85, -16.95), (SON2, -17.1, -17.5)]


def ekran(kv, p):
    """kam() çıktısından (x,y,z,yaw,pitch,roll,fov) dünya noktasının ekran px'i (1080×1920) ve derinliği: plan denetimi için"""
    x, y, z, yaw, pitch, _r, fov = kv
    dx, dy, dz = p[0] - x, p[1] - y, p[2] - z
    a, b = math.radians(yaw), math.radians(pitch)
    # kamera uzayı: önce yaw (Y), sonra pitch (X) ters
    cx = math.cos(a) * dx - math.sin(a) * dz
    cz1 = math.sin(a) * dx + math.cos(a) * dz
    cy = math.cos(b) * dy - math.sin(b) * cz1
    cz = math.sin(b) * dy + math.cos(b) * cz1
    d = -cz
    if d <= 0.01:
        return None
    f = 1 / math.tan(math.radians(fov / 2))
    return (round(540 + cx / d * f * 960, 0), round(960 - cy / d * f * 960, 0), round(d, 2))


def fp(t0, t1, adim=0.06):
    """el kamerası düzgün yol: [t0..t1] aralığında kare kare anahtar listesi üretmek için zaman listesi"""
    n = max(1, int(round((t1 - t0) / adim)))
    return [R3(t0 + (t1 - t0) * i / n) for i in range(n + 1)]


# ---------- 1. POV İFŞA: kesmede ses kesilir; T1 tam karşıda, kıpırtısız (tam önden: bilinçli POV/deadpan). Ece'nin adımı yarıda kalır.
plan("IF", Z["IF"], tip="3d", ece=False, kam=[K2(Z["IF"], *kam(-2.62, 1.52, -7.39, T1P[0], 1.42, T1P[1], 52)),
                                             K2(Z["IF"] + 0.22, *kam(-2.74, 1.49, -7.385, T1P[0], 1.40, T1P[1], 52)),
                                             K2(Z["IF"] + 0.34, *kam(-2.76, 1.47, -7.385, T1P[0], 1.38, T1P[1], 52)),
                                             K2(Z["DK"], *kam(-2.77, 1.485, -7.385, T1P[0], 1.40, T1P[1], 51))], elde=0.22, kamL=True)
# ---------- 2. DONMA: Ece yakın, T1'in sırtı önde (flu, çerçevenin sağında); nefesini tutar, ağırlık arka ayağa
plan("DK", Z["DK"], tip="3d", kam=[K2(Z["DK"], *cer(E1, GOZ_AYAK, 2350, -98, fov=46, yan=-0.08)), K2(Z["IK"], *cer(E1, GOZ_AYAK, 2500, -98, fov=46, yan=-0.08))],
     elde=0.18, kamL=True, kisiBlur={"T1": [[0, 9]]}, ortu=GEC)
# ---------- 3. GENİŞ SİMETRİK PROFİL (deadpan): güneyden, koridorun ekseninde; ikisi karşı karşıya, aradaki boşluk ortada
IKK = kam(-3.5, 1.32, -11.2, -3.5, 1.05, -7.35, 44)
plan("IK", Z["IK"], tip="3d", kam=[K2(Z["IK"], *IKK)], elde=0.0, ortu=GEC)
# ---------- 4. VİZÖR İNSERT: T1'in vizörü çok yakın; koyu camda Ece'nin küçük, eğri yansıması; nefeste buğu
plan("VZ", Z["VZ"], tip="3d", kam=[K2(Z["VZ"], *kam(-3.62, 1.60, -7.42, T1P[0], 1.62, T1P[1], 30)), K2(Z["IN0"], *kam(-3.66, 1.60, -7.415, T1P[0], 1.62, T1P[1], 29))],
     elde=0.1, kamL=True, ortu=GEC)
# ---------- 5. "İnsan mıyız?": Ece yakın (ters açı, T1 tarafından, güneyden 3/4)
plan("IN", Z["IN0"], tip="3d", kam=[K2(Z["IN0"], *cer(E1, GOZ_AYAK, 2700, -118, fov=40)), K2(Z["EG"], *cer(E1, GOZ_AYAK, 2950, -118, fov=40))],
     elde=0.15, kamL=True, ortu=GEC)
# ---------- 6. BAŞ EĞME: T1 orta-yakın, tam önden (bilinçli deadpan); kamera kıpırdamaz
plan("EG", Z["EG"], tip="3d", kam=[K2(Z["EG"], *kam(-3.05, 1.5, -7.36, T1P[0], 1.50, T1P[1], 36))], elde=0.0, ortu=GEC)
# ---------- 7. POV: ayak sesine sağa döner (önce göz, sonra baş = kamera gecikmeli pan); T2 güney koridordan gelip T1'in yanında durur
_t2a = kam(*E1[:1], 1.5, E1[1], T1P[0], 1.42, T1P[1], 60)
plan("T2", Z["T2"], tip="3d", ece=False, kam=[K2(Z["T2"], *kam(E1[0], 1.5, E1[1], T1P[0], 1.42, T1P[1] + 0.05, 60)),
                                             K2(Z["T2"] + 0.25, *kam(E1[0], 1.5, E1[1], T1P[0], 1.42, T1P[1] - 0.1, 60)),
                                             K2(Z["T2"] + 0.65, *kam(E1[0], 1.5, E1[1], -4.0, 1.35, -8.9, 60)),
                                             K2(Z["T2D"], *kam(E1[0], 1.5, E1[1], -4.1, 1.38, -8.25, 60)),
                                             K2(Z["GR"], *kam(E1[0], 1.5, E1[1], -4.15, 1.4, -7.66, 60))], elde=0.3, kamL=True)
# ---------- 8. GERİ GERİ: iki tulumlunun arasından (sırtları önde, flu), Ece geçitten ana salona geri çekilir; arkasında T3 belirir
#            (izleyici ~1,8 sn önce görür). Odak: Ece -> T3 (0,6 sn). Tulumlular ölçülü adımlarla izler; kamera onlarla ilerler.
plan("GR", Z["GR"], tip="3d", kam=[K2(Z["GR"], *kam(-5.0, 1.72, -7.64, -1.6, 1.25, -7.3, 50)),
                                   K2(R3(Z["GR"] + 1.2), *kam(-4.85, 1.72, -7.6, -1.4, 1.25, -7.28, 50)),
                                   K2(Z["CR"], *kam(-4.1, 1.72, -7.45, -1.1, 1.3, -7.25, 48))], elde=0.22, kamL=True, ortu=GEC,
     kisiBlur={"T1": [[0, 10]], "T2": [[0, 10]], "T3": [[Z["GR"], 5], [R3(Z["GR"] + 2.0), 5], [R3(Z["GR"] + 2.6), 0]]},
     eceBlur=[[Z["GR"], 0], [R3(Z["GR"] + 2.0), 0], [R3(Z["GR"] + 2.6), 4]])
# ---------- 9. ÇARPMA: Ece önden yakın-orta, T3'ün vizörü omzunun üstünde (daha uzun); sırtı göğse çarpar: kısa darbe
plan("CR", R3(Z["CR"] - 0.2), tip="3d", kam=[K2(Z["CR"] - 0.2, *cer(E2, GOZ_AYAK, 2150, -142, fov=62, yuzY=700)), K2(Z["CR"], *cer(E2, GOZ_AYAK, 2200, -142, fov=62, yuzY=700)),
                                            K2(Z["CR"] + 0.06, *cer(E2, GOZ_AYAK - 0.03, 2240, -141, fov=62, yuzY=700)), K2(Z["DN"], *cer(E2, GOZ_AYAK, 2260, -142, fov=62, yuzY=700))],
     elde=0.25, kamL=True, ortu=GEC)
# ---------- 10. DÖNÜŞ + "Annanı sikim!": tek plan, güneyden iki kişilik yakın; dönüş kameradan geçer (eksen tek planda döner)
_dm = ((E2[0] + T3S[0]) / 2, (E2[1] + T3S[1]) / 2)
plan("DN", Z["DN"], tip="3d", kam=[K2(Z["DN"], *kam(_dm[0] + 0.05, 1.52, _dm[1] - 1.75, _dm[0], 1.5, _dm[1], 40)),
                                   K2(Z["UC"], *kam(_dm[0] + 0.05, 1.52, _dm[1] - 1.6, _dm[0], 1.52, _dm[1], 40))], elde=0.3, kamL=True, ortu=GEC)
# ---------- 11. ÜÇÜNÜN ARASINDA: geniş, yüksek açı (çaresizlik); önde T3, arkada geçitten çıkan T1 + geçitteki T2
plan("UC", Z["UC"], tip="3d", kam=[K2(Z["UC"], *kam(0.55, 2.35, -10.3, -1.55, 0.75, -7.15, 50)), K2(Z["AL"], *kam(0.5, 2.33, -10.15, -1.55, 0.75, -7.15, 50))],
     elde=0.12, kamL=True, ortu=GEC)
# ---------- 12. "ALIN...": orta; cümlenin başı T3'e; her "alın." başka adama: kamera savurur (0,16 sn), kısa hareket bulanıklığı
_alk = (-0.9, 1.42, -9.6)
plan("AL", R3(Z["AL"] - VF), tip="3d", kam=[K2(Z["AL"] - VF, *kam(*_alk, -1.05, 1.35, -7.22, 44)), K2(R3(Z["AL1"] - 0.2), *kam(*_alk, -1.08, 1.35, -7.22, 44)),
                                            K2(R3(Z["AL1"] - 0.04), *kam(*_alk, -1.75, 1.35, -7.15, 44)), K2(R3(Z["AL2"] - 0.06), *kam(*_alk, -1.8, 1.35, -7.15, 44)),
                                            K2(R3(Z["AL2"] + 0.1), *kam(*_alk, -2.15, 1.35, -7.25, 44)), K2(Z["AV"], *kam(*_alk, -2.12, 1.35, -7.25, 44))],
     elde=0.2, kamL=True, ortu=GEC, bgBlur=[[Z["AL1"] - 0.2, 0], [Z["AL1"] - 0.12, 5], [Z["AL1"], 0], [Z["AL2"] - 0.04, 0], [Z["AL2"] + 0.03, 3.5], [Z["AL2"] + 0.12, 0]])
# ---------- 13. İNSERT: eldivenli avuç yavaşça açılır, anahtarlık düşer, eldiven kapanır (etiket yumruktan sarkar)
plan("AV", Z["AV"], tip="el", sahne="anahtar", kam=[K2(Z["AV"], *kam(-1.6, 1.25, -7.35, -2.4, 0.9, -7.0, 50))], bgBlur=[[0, 14]])
# ---------- 14. ŞAŞKINLIK: Ece yakın (gerçekten aldı)
plan("SK", Z["SK"], tip="3d", kam=[K2(Z["SK"], *cer(E2, GOZ_AYAK, 2600, -135, fov=60)), K2(Z["KL"], *cer(E2, GOZ_AYAK, 2700, -135, fov=60))], elde=0.15, kamL=True, ortu=GEC)
# ---------- 15. KALKIŞ: alçak açı, güneydoğudan; ilk adımda ayağı kayar, gövde öne düşer, kollar dengeye açılır, fırlar (ekranda soldan sağa çıkar)
plan("KL", Z["KL"], tip="3d", kam=[K2(Z["KL"], *kam(0.9, 0.42, -9.9, -1.15, 0.55, -7.55, 52)), K2(R3(Z["KL"] + 0.8), *kam(0.9, 0.42, -9.9, -1.0, 0.55, -8.1, 52)),
                                   K2(Z["KS"], *kam(0.9, 0.42, -9.9, -0.2, 0.6, -10.2, 52))], elde=0.4, kamL=True, ortu=GEC)
# ---------- 16. KOŞU: şeritte yan takip (kamera kolon dizisinin arkasında: kolonlar önden geçip doğal silme yapar); koşu yönüne boşluk
_ks = [K2(tt, *kam(yol_pos(tt)[0] + 0.55, 1.18, -16.42, yol_pos(tt)[0] - 0.45, 1.02, yol_pos(tt)[1], 50)) for tt in fp(Z["KS"], Z["K1"] - 0.01, 0.1)]
plan("KS", Z["KS"], tip="3d", kam=_ks, elde=0.5, kamL=True, bob=0.025)
# ---------- 17. ÖLÜ BÖLGE 1: kamera karanlığın içinde, ışığa bakar; Ece aydınlıktan karanlığa koşar (arka ışıkla siluet), kameranın yanından
#            çıkar; kadraj 0,7 sn boş kalır (negatif alan: arkasından gelen var mı?)
plan("K1", Z["K1"], tip="3d", kam=[K2(Z["K1"], *kam(-8.55, 1.12, -14.95, -3.6, 1.05, -14.7, 46))], elde=0.12)
# ---------- 18. IŞIK: öncü takip (önden 3/4), koşarken omzunun üstünden bakar
_ar = [K2(tt, *kam(yol_pos(tt)[0] - 1.95, 1.42, yol_pos(tt)[1] - 0.8, yol_pos(tt)[0], 1.3, yol_pos(tt)[1], 46)) for tt in fp(Z["AR"], Z["ARP"] - 0.01, 0.1)]
plan("AR", Z["AR"], tip="3d", kam=_ar, elde=0.55, kamL=True, bob=0.02)
# ---------- 19. POV ARKASI: koşarken geriye bakış; boş şerit, ölü bölge 1 ortada, kimse kovalamıyor (uzaktan tek maske nefesi)
_apx = lambda tt: -12.4 - 2.3 * (tt - Z["ARP"]) / (Z["KV"] - Z["ARP"])
plan("ARP", Z["ARP"], tip="3d", ece=False, kam=[K2(tt, *kam(_apx(tt), 1.47, -14.85, _apx(tt) + 6, 1.32, -14.6, 64)) for tt in fp(Z["ARP"], Z["KV"] - 0.01, 0.1)],
     elde=0.8, kamL=True, bob=0.035)
# ---------- 20. KOVA: güneyden orta-geniş; arkasına bakarken kovaya çarpar, kova devrilir, su halıya yayılır; sendeler, devam eder
plan("KV", Z["KV"], tip="3d", kam=[K2(Z["KV"], *kam(-12.0, 1.0, -16.5, -12.45, 0.85, -14.8, 58)), K2(R3(Z["KV"] + 0.7), *kam(-12.35, 1.0, -16.5, -13.0, 0.85, -14.8, 58)),
                                   K2(Z["K2"], *kam(-13.2, 1.0, -16.5, -14.4, 0.9, -14.9, 58))], elde=0.35, kamL=True)
# ---------- 21. ÖLÜ BÖLGE 2: neredeyse zifiri; önden, arkada uzak ışık (siluet). Ece sola sapar, omzu duvara çarpar, avucu duvara
plan("K2", Z["K2"], tip="3d", kam=[K2(Z["K2"], *kam(-16.6, 1.38, -15.55, -14.9, 1.1, -15.7, 50)), K2(Z["K2E"], *kam(-16.7, 1.36, -15.6, -15.4, 1.0, -16.2, 50))],
     elde=0.3, kamL=True)
# ---------- 22. KÖŞE: kamera köşenin ötesinde, duvar boyunca doğuya bakar; avuç duvar kâğıdında kayarak gelir, kenarı bulur; Ece sapağa döner,
#            kadrajdan çıkar; son kare: boş köşe, karanlık (aşama 3 buradan başlar)
plan("K2E", Z["K2E"], tip="3d", kam=[K2(Z["K2E"], *kam(-17.9, 1.38, -16.3, -15.3, 1.22, -16.5, 46)), K2(SON2, *kam(-17.92, 1.36, -16.32, -15.3, 1.18, -16.55, 46))],
     elde=0.18, kamL=True)

# ---------- plan denetimi: kişilerin ekran konumu (ayak + baş) — kontak sayfasından önce kaba kontrol
DENETIM_A2 = True
LINES += [("INS", "E_09"), ("ANN", "E_10"), ("AL", "E_11")]

# ---------------------------------------------------------------- ECE (oyunculuk)
q = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=0.6, dogal=1, dogalAra=[[Z["KALK"] + 1.2, 999]], elLara=[[-99, 999]], elRara=[[-99, 999]])
q["elL"], q["elR"] = [], []
A = H.anahtar
# çömelme (B14 sonu: "Yeteeer!" sonrası, eller kulaklarda) -> kalkış
A(q, "diz", 0, 1); A(q, "diz", Z["KALK"] + 0.35, 1); A(q, "diz", Z["KALK"] + 1.1, 0)
KUL_L, KUL_R = (-112, -525), (112, -525)        # çömelmişken kulak hizası (rig birimi, ayağa göre)
GOGUS = (45, -425)                               # çömelmişken göğüs (telefon yatay, ağza yakın)
A(q, "elL", 0, *KUL_L); A(q, "elR", 0, *KUL_R)
# P2: elleri kulaklarından iner (önce göz telefona, sonra baş)
H.jest(q, "elL", 1.78, KUL_L, (-118, -285), sure=0.35)
H.jest(q, "elR", 1.82, KUL_R, (105, -300), sure=0.3)
H.don(q, 1.9, (0, 0.35, 0), (0.1, 0.9, 0.05), sure=0.3)
H.jest(q, "elR", 2.3, (105, -300), (45, -170), sure=0.22)          # telefona uzanır (kesme hareket üstünde)
A(q, "elR", Z["ALO"] - 0.3, *GOGUS)
A(q, "tutR", 0, None); A(q, "tutR", Z["ALO"] - 0.3, "telefonArka16")
A(q, "duygu", 0, "korkmus")
A(q, "bak", 0, 0, 0.35, 0)
# P4 "A... Alo": bakış telefona (aşağı), titrek
A(q, "bak", Z["ALO"] - 0.2, 0.15, 0.7, 0.06)
A(q, "telYuz", 0, 0); A(q, "telYuz", Z["ALO"] - 0.3, 0); A(q, "telYuz", Z["ALO"], 0.8)
# P5 tepki: korku -> şaşkınlık -> anlamama; "halıları"da gözü ıslak halıya kayar [D]
hali = Z["AR1"] + DIS["AR1"]["zaman"][3][0]
A(q, "duygu", Z["AR1"] + 0.9, "saskin")
H.don(q, hali + 0.05, (0.15, 0.7, 0.06), (0.05, 1.0, 0.02), sure=0.35)
H.don(q, hali + 1.0, (0.05, 1.0, 0.02), (0.1, 0.45, 0.04), sure=0.35)
A(q, "duygu", Z["AR1"] + 3.2, "supheli")
A(q, "goz", hali + 1.6, 0); A(q, "goz", hali + 1.66, 1); A(q, "goz", hali + 1.78, 0)
# P6 "Ne halısı?": kaşlar çatık
A(q, "duygu", Z["NEH"] - 0.1, "ofkeli")
A(q, "bak", Z["NEH"], 0.12, 0.6, 0.05)
# P8 "La ne derdii!": öfke -> "lütfen"de yalvarış (uzgun) [D]
lutfen = Z["LA"] + kelime("E_03", -1)
A(q, "duygu", Z["LA"], "ofkeli"); A(q, "duygu", lutfen - 0.1, "uzgun")
H.jest(q, "elL", Z["LA"] + 0.5, (-118, -285), (-95, -390), sure=0.25)   # boştaki el vurguda kalkar
H.jest(q, "elL", Z["LA"] + 2.3, (-95, -390), (-118, -285), sure=0.35)
# P9 arayan 3: telefonu yüzünden uzaklaştırır, ekrana inanamayarak bakar; ağzı yarım açık, bir kez burnundan hıhlar [D]
UZAK = (75, -350)
H.jest(q, "elR", Z["AR3"] + 0.5, GOGUS, UZAK, sure=0.35)
A(q, "duygu", Z["AR3"] + 0.6, "saskin")
H.don(q, Z["AR3"] + 0.65, (0.12, 0.6, 0.05), (0.1, 0.85, 0.03), sure=0.3)
A(q, "agzi", Z["AR3"] + 1.0, Z["AR3"] + 1.25)
hih = Z["AR3"] + 3.2
A(q, "tilt", hih - 0.05, 0); A(q, "tilt", hih + 0.08, -4); A(q, "tilt", hih + 0.4, 0)
A(q, "duygu", hih + 0.5, "supheli")
# P10: kapatır, telefona bağırır
A(q, "duygu", Z["GA"] - 0.1, "ofkeli")
H.jest(q, "elR", Z["GA"] - 0.25, UZAK, (60, -445), sure=0.2)
A(q, "bak", Z["GA"] - 0.2, 0.25, 0.8, 0.08)
# ---- DUYGU DÜZELTMESİ (kullanıcı, 7 Aralık 2026: "korku yok sinir yok"): telefon kısmı ÖFKE; beden de oynar
A(q, "nefes", Z["ALO"] - 0.4, 1.7); A(q, "nefes", Z["ALO"] + 1.5, 1.2)                       # Alo: titrek, sığ nefes
# "Ne halısı?": inanamayan sinir; öne eğilir, boştaki el açık avuçla "ne?" der, baş hafif geri çekilip öne gelir
A(q, "egil", Z["NEH"] - 0.2, 0); A(q, "egil", Z["NEH"] + 0.15, 1.6); A(q, "egil", Z["AR2"] + 0.4, 0.6)
H.jest(q, "elL", Z["NEH"] - 0.05, (-118, -285), (-175, -430), sure=0.2); A(q, "elPozL", Z["NEH"], "acik")
H.jest(q, "elL", Z["AR2"] + 0.3, (-175, -430), (-118, -285), sure=0.35); A(q, "elPozL", Z["AR2"] + 0.5, "rahat")
A(q, "tilt", Z["NEH"] - 0.05, 0); A(q, "tilt", Z["NEH"] + 0.12, 7); A(q, "tilt", Z["NEH"] + 0.9, 2)
A(q, "duygu", Z["AR2"] + 0.8, "ofkeli")                                                     # dinlerken sinir birikir
A(q, "nefes", Z["AR2"] + 0.5, 1.6)
# "La ne derdii!": patlar; gövde telefona atılır, yumruk sallanır, baş "derdii"de iki yana sallanır; "lütfen"de çöker, ağlamaklı
A(q, "egil", Z["LA"] - 0.1, 0.6); A(q, "egil", Z["LA"] + 0.12, 2.8); A(q, "egil", lutfen - 0.2, 2.2); A(q, "egil", lutfen + 0.3, -0.4)
A(q, "nefes", Z["LA"] - 0.15, 2.4); A(q, "nefes", lutfen, 1.3)
for i, dt in enumerate([0.45, 0.62, 0.79, 0.96, 1.13]):
    A(q, "elL", Z["LA"] + dt, -95 - 18 * (i % 2), -405 + 22 * (i % 2))
A(q, "elPozL", Z["LA"] + 0.4, "yumruk"); A(q, "elPozL", lutfen - 0.1, "rahat")
for i, dt in enumerate([0.3, 0.45, 0.6, 0.75]):
    A(q, "bak", Z["LA"] + dt, 0.12, 0.62, 0.05 + (0.14 if i % 2 else -0.1))
A(q, "duygu", lutfen - 0.1, "agliyor"); A(q, "tilt", lutfen - 0.1, 0); A(q, "tilt", lutfen + 0.3, -6)
# "Ğaaaa!": bütün gövdeyle telefona bağırır; boyun öne, yumruk, sonra soluk soluğa
A(q, "egil", Z["GA"] - 0.15, 0.3); A(q, "egil", Z["GA"] + 0.1, 3.2); A(q, "egil", Z["GA"] + 1.2, 2.4); A(q, "egil", Z["TUS"], 0.8)
A(q, "tilt", Z["GA"] + 0.05, -6); A(q, "tilt", Z["GA"] + 1.0, -2)
A(q, "elPozL", Z["GA"], "yumruk"); H.jest(q, "elL", Z["GA"] - 0.05, (-118, -285), (-105, -410), sure=0.15)
A(q, "nefes", Z["GA"] - 0.2, 2.6); A(q, "nefes", Z["GA"] + 1.3, 2.2); A(q, "nefes", Z["TUS"] + 0.4, 1.6)
# P12/P13: telefon kum olur; el boş kalır, avuç açık; "ağ" boğazda kalır
A(q, "tutR", Z["KUM"] + 0.9, None)
A(q, "telYuz", Z["KUM"], 0.8); A(q, "telYuz", Z["KUM"] + 0.6, 0)
A(q, "telYuz", Z["AR3"] + 0.5, 0.8); A(q, "telYuz", Z["AR3"] + 0.9, 0.45); A(q, "telYuz", Z["GA"] - 0.25, 0.45); A(q, "telYuz", Z["GA"], 0.8)
A(q, "duygu", Z["KUM"], "sok"); A(q, "duygu", Z["AG"] - 0.2, "dehset")
A(q, "elPozR", Z["KUM"] + 0.9, "acik")
A(q, "elPozR", Z["KALK"] - 0.1, None)                    # avuç kapanır: fener tutuşu / gevşek el
A(q, "bak", Z["AG"] - 0.3, 0.12, 0.85, 0.04)
A(q, "yutkun", Z["AG"] + soz_sonu("E_05") + 0.05, 0); A(q, "yutkun", Z["AG"] + soz_sonu("E_05") + 0.25, 1); A(q, "yutkun", Z["AG"] + soz_sonu("E_05") + 0.5, 0)
# KALK: kalkarken feneri alır (sönük), kemerine sıkıştırır; mekanik
tk = Z["KALK"]
H.jest(q, "elR", tk - 0.1, (60, -445), (45, -110), sure=0.3)          # feneri almak için aşağı
A(q, "tutR", tk + 0.4, "fenerKapali")
H.jest(q, "elR", tk + 0.55, (45, -110), (65, -380), sure=0.35)
H.jest(q, "elR", tk + 1.05, (65, -380), (100, -455), sure=0.25)        # kemere (ayağa kalkmış: bel hizası)
A(q, "tutR", tk + 1.35, None)
H.jest(q, "elR", tk + 1.4, (100, -455), H.GEVSEK_R, sure=0.3)
H.jest(q, "elL", tk + 0.3, (-118, -285), H.GEVSEK_L, sure=0.4)
A(q, "duygu", tk + 0.2, "korkmus")
A(q, "bak", tk, 0.1, 0.8, 0.03); A(q, "bak", tk + 0.9, 0, 0.3, 0)
# sağına (ekranda sol) bakar: önce göz, sonra baş
H.don(q, tk + 1.3, (0, 0.3, 0), (-0.7, 0.1, -0.09), sure=0.3)
# ECEL: soluna döner
H.don(q, Z["ECEL"] + 0.05, (-0.7, 0.1, -0.09), (0.75, 0.1, 0.09), sure=0.3)
A(q, "yutkun", Z["ECEL"] + 0.4, 0); A(q, "yutkun", Z["ECEL"] + 0.55, 1); A(q, "yutkun", Z["ECEL"] + 0.75, 0)
# KIMSE: bağırmak için nefes alır (göğüs şişer, ağız açılır), vazgeçer (omuzlar iner), yarım sesle sorar [D]
H.don(q, Z["KIMSE0"], (0.75, 0.1, 0.09), (0, 0.15, 0), sure=0.25)
A(q, "nefes", Z["KIMSE0"], 1.0); A(q, "nefes", Z["KIMSE0"] + 0.3, 1.9); A(q, "nefes", Z["KIMSE0"] + 0.6, 0.7); A(q, "nefes", Z["KIMSE"] + 0.4, 1.0)
A(q, "agzi", Z["KIMSE0"] + 0.15, Z["KIMSE0"] + 0.4)
A(q, "duygu", Z["KIMSE0"] + 0.45, "uzgun"); A(q, "duygu", Z["KIMSE"] + 0.1, "korkmus")
# BEK: 1 sn kıpırtısız (yalnız nefes), kulak kesilir, baş hafif yana
A(q, "tilt", Z["BEK"], 0); A(q, "tilt", Z["BEK"] + 0.4, 5)
# UZ: uzaktan ses -> irkilme zinciri: göz/kaş (0–2 kare), omuz/baş (3–6), el (6–10); başı omzunun üstünden arkaya (sesin yönü)
tu = Z["UZ"] + 0.08
A(q, "duygu", tu, "sok")
A(q, "bak", tu, -0.8, 0.1, 0); A(q, "bak", tu + 0.18, -0.85, 0.05, -0.1)
A(q, "tilt", tu + 0.1, 0)
H.jest(q, "elR", tu + 0.22, H.GEVSEK_R, (38, -560), sure=0.2)          # endişede tek el göğse
A(q, "elPozR", tu + 0.3, "sirt")                                       # avuç göğüste: elin sırtı kameraya (el sallama gibi okunmaz)
# DON (ters açı): sese dönmüş, kameraya (sesin yönüne) bakar; "doğurcak"ta kaşlar kalkar, sessizce "ne?" der gibi dudak [D]
A(q, "bak", Z["DON"], 0.0, 0.05, 0); A(q, "duygu", Z["DON"] + 0.2, "korkmus")
A(q, "duygu", Z["DOGUR"] + 0.1, "saskin")
A(q, "agzi", Z["DOGUR"] + 0.55, Z["DOGUR"] + 0.75)
A(q, "bak", Z["DOGUR"] + 0.9, 0.25, -0.05, 0.02); A(q, "bak", Z["DOGUR"] + 1.6, -0.15, 0.0, -0.01)
H.jest(q, "elR", Z["YUR"] - 0.2, (38, -560), H.GEVSEK_R, sure=0.4)
A(q, "elPozR", Z["YUR"] + 0.1, None)
# "Yok.": yüzünde istemsiz kıpırtı (absürde gülmek üzere); sonra umutla hızlanır [D]
A(q, "duygu", Z["YOK"] + 0.15, "notr"); A(q, "tilt", Z["YOK"] + 0.1, 0); A(q, "tilt", Z["YOK"] + 0.3, -3); A(q, "tilt", Z["YOK"] + 0.8, 0)
# "Hey!": irkilip durur; "Ya!": omuzları gevşer (insan sesi, sıradan sinirlenme) [D]
A(q, "duygu", Z["HEY"] + 0.05, "sok")
A(q, "bak", Z["HEY"] + 0.05, 0.0, 0.1, 0)
A(q, "nefes", Z["HEY"], 1.0); A(q, "nefes", Z["HEY"] + 0.15, 1.6)
A(q, "duygu", Z["YA"] + 0.25, "notr")
A(q, "nefes", Z["YA"] + 0.2, 1.6); A(q, "nefes", Z["YA"] + 0.7, 0.6); A(q, "nefes", Z["YA"] + 1.2, 1.0)
A(q, "goz", Z["YA"] + 0.3, 0); A(q, "goz", Z["YA"] + 0.36, 1); A(q, "goz", Z["YA"] + 0.5, 0)
# kendi kendine konuşma (yer tutucu, kaba dudak); ilk gülümseme kırıntısı; önüne, yere bakar (arka planda tulumlu geçer)
ohbe = Z["KEND"] + kelime("E_14", 2)
A(q, "nefes", ohbe - 0.1, 1.5); A(q, "nefes", ohbe + 0.4, 0.7); A(q, "nefes", ohbe + 0.9, 1.0)   # "Oh be": omuzlar iner
A(q, "duygu", ohbe, "mutlu"); A(q, "duygu", ohbe + 1.2, "notr")                                  # ilk gülümseme kırıntısı
A(q, "bak", Z["KEND"] + 0.3, 0.05, 0.75, 0.02); A(q, "bak", Z["KOSE"] - 0.4, -0.4, 0.3, -0.04)
# yürüyüş: temkinli ama umutlu; "Hey!"de durur, "Ya!"dan sonra devam
q["yuru"] = [[Z["YUR"], Z["HEY"] + 0.1], [Z["YA"] + 0.6, SON]]
# GÖVDE YÖNÜ (Karakter3D otomatik görünüş): gövde = hareket/ilgi yönü. Sese dönüş kesmede (KIMSE -> DON) olur; baş 0,2 sn önden gider
# (KIMSE'nin son anında baş omzun üstünden arkaya döner). Yürüyüşe geçerken ağırlık aktarımıyla 0,6 sn'de yola döner; köşede 0,7 sn'de.
q["govdeYon"] = [[0, round(YON_DIZ + 360, 1)], [Z["DON"] - 0.02, round(YON_DIZ + 360, 1)], [Z["DON"], YON_SES + 360],
                 [Z["YUR"], YON_SES + 360], [Z["YUR"] + 0.6, round(YON_YURU1 + 360, 1)], [Z["YA"] + 0.6, round(YON_YURU1 + 360, 1)],
                 [Z["YA"] + 1.2, round(YON_YURU2 + 360, 1)], [Z["KOSE"] + 0.2, round(YON_YURU2 + 360, 1)], [Z["KOSE"] + 0.9, round(YON_KOSE + 360, 1)]]
# KORKU DURUŞU: kollar gövdeye yakın, eller kendine dokunur. Ayağa kalkınca sol el sağ kolu (dirseğin üstü) tutar; bağırmadan önce bırakır;
# yürürken sol el yine sağ ön kolu kavrar (kol sallanmaz), "Ya!"dan sonra (rahatlama) bırakır.
KOL_TUT = (58, -455)
H.jest(q, "elL", Z["ECEL"] - 0.1, H.GEVSEK_L, KOL_TUT, sure=0.45)
H.jest(q, "elL", Z["KIMSE0"] - 0.05, KOL_TUT, H.GEVSEK_L, sure=0.35)
H.jest(q, "elL", Z["YUR"] + 0.3, H.GEVSEK_L, KOL_TUT, sure=0.5)
H.jest(q, "elL", Z["YA"] + 0.35, KOL_TUT, H.GEVSEK_L, sure=0.6)
q["kolSabit"] = [[Z["YUR"], Z["YA"] + 0.95]]   # kolunu tutarken kol sallanmaz; rahatlayınca doğal salınım
A(q, "bak", Z["YUR"], 0, 0.2, 0)
# ================================================================ AŞAMA 2: ECE (oyunculuk)
# yürüyüş/koşu aralıkları: A1'in son yürüyüşü ifşada yarıda kesilir
q["yuru"][-1][1] = R3(Z["IF"] + 0.25)
q["yuru"] += [[R3(Z["GR"] + 0.3), Z["CR"]], [R3(Z["K2"] + 0.8), R3(Z["K2E"] + 0.95)]]
q["kos"] = [[R3(Z["KL"] + 0.32), Z["KS"]], [Z["KS"], R3(Z["K1"] + 1.5)], [Z["AR"], R3(Z["KV"] + 0.4)], [R3(Z["KV"] + 0.8), R3(Z["K2"] + 0.55)], [R3(Z["K2E"] + 0.95), SON2]]   # kenarı bulunca sapağa yeniden koşar
# gövde yönü (A1'in +360 çerçevesinde sürer): T1'e dönük -> geri geri yürürken de ona dönük -> dönüş kameradan (güneyden) geçer -> T3
_g = lambda v: round(v + 360, 1)
q["govdeYon"] += [[R3(Z["IF"] + 0.35), _g(YON_T1)], [Z["DN"], _g(YON_T1)], [R3(Z["DN"] + 0.22), 360.0], [R3(Z["DN"] + 0.42), _g(_yon(E2, T3S))],
                  [R3(Z["AL1"] - 0.2), _g(_yon(E2, T3S))], [R3(Z["AL1"] + 0.05), _g(_yon(E2, T1B))], [R3(Z["AL2"] - 0.06), _g(_yon(E2, T1B))], [R3(Z["AL2"] + 0.1), _g(_yon(E2, T2B))],
                  [R3(Z["KL"] + 0.05), _g(_yon(E2, T2B))], [R3(Z["KL"] + 0.3), _g(_yon(E2, (-0.45, -10.3)) - 360)],   # güneye kaçış (güneyden geçerek)
                  [R3(Z["KS"] - 0.01), _g(_yon(E2, (-0.45, -10.3)) - 360)], [Z["KS"], _g(90)],                         # şerit: batı
                  [R3(Z["K2"] + 0.1), _g(90)], [R3(Z["K2"] + 0.35), _g(_yon((-14.6, -15.4), (-15.25, -16.25)))], [R3(Z["K2"] + 0.8), _g(90)],
                  [R3(Z["K2E"] + 0.95), _g(90)], [R3(Z["K2E"] + 1.3), 360.0]]                                          # köşeden güneye (sapak)
ti = Z["IF"]
# İFŞA: adım yarıda kalır; gözler yerden kalkmış; nefes tutulur, ağırlık arka ayağa (gövde hafif geride)
A(q, "bak", ti - 0.05, 0, 0.05, 0)
A(q, "duygu", ti + 0.08, "sok")
A(q, "nefes", ti + 0.05, 1.0); A(q, "nefes", ti + 0.2, 1.75); A(q, "nefes", Z["IK"] + 0.6, 1.7); A(q, "nefes", Z["IK"] + 1.1, 1.0)
A(q, "egil", ti, 0); A(q, "egil", ti + 0.25, -1.6); A(q, "egil", Z["IN0"], -1.2)
A(q, "duygu", Z["DK"] + 0.5, "korkmus")
A(q, "yutkun", Z["DK"] + 0.75, 0); A(q, "yutkun", Z["DK"] + 0.9, 1); A(q, "yutkun", Z["DK"] + 1.1, 0)
A(q, "goz", Z["IK"] + 1.05, 0); A(q, "goz", Z["IK"] + 1.11, 1); A(q, "goz", Z["IK"] + 1.24, 0)
# "İnsan mıyız?": önce gözler vizörde yüz arar (sağ-sol), yutkunur, sorar; sonu yükselir (kaşlar kalkar)
A(q, "bak", Z["IN0"], 0.14, 0.04, 0); A(q, "bak", Z["IN0"] + 0.18, -0.12, 0.02, 0); A(q, "bak", Z["IN0"] + 0.36, 0.05, 0.04, 0)
A(q, "yutkun", Z["IN0"] + 0.2, 0); A(q, "yutkun", Z["IN0"] + 0.32, 1); A(q, "yutkun", Z["IN0"] + 0.48, 0)
A(q, "duygu", Z["INS"] + 0.75, "saskin"); A(q, "tilt", Z["INS"] + 0.6, 0); A(q, "tilt", Z["INS"] + 1.2, 3)
A(q, "duygu", Z["EG"] + 0.9, "korkmus")
# T2: gözleri birinden ötekine (önce göz, sonra baş); geri geri: eller önde savunma, avuçlar dışa; hızlı, sığ nefes
A(q, "tilt", Z["GR"], 0)
H.don(q, Z["GR"] + 0.05, (-0.25, 0.05, 0.12), (0.3, 0.05, -0.1), sure=0.3)
H.don(q, Z["GR"] + 1.0, (0.3, 0.05, -0.1), (0.0, 0.05, 0.0), sure=0.3)
SAV_L, SAV_R = (-112, -590), (112, -590)
H.jest(q, "elL", Z["GR"] + 0.3, H.GEVSEK_L, SAV_L, sure=0.32)
H.jest(q, "elR", Z["GR"] + 0.36, H.GEVSEK_R, SAV_R, sure=0.3)
A(q, "elPozL", Z["GR"] + 0.4, "acik"); A(q, "elPozR", Z["GR"] + 0.45, "acik")
for i in range(9):
    A(q, "nefes", Z["GR"] + 0.35 * i, 1.35 if i % 2 == 0 else 0.85)
# ÇARPMA: sırtı T3'ün göğsüne; ensesine maskenin veriş nefesi (saç ucu kıpırdar), irkilme
tc = Z["CR"]
A(q, "duygu", tc + 0.04, "sok"); A(q, "tilt", tc + 0.03, 5); A(q, "tilt", tc + 0.35, 0)
A(q, "egil", tc, -1.2); A(q, "egil", tc + 0.06, 2.2); A(q, "egil", tc + 0.4, 0.4)
H.jest(q, "elL", tc + 0.04, SAV_L, (-150, -540), sure=0.12)
H.jest(q, "elR", tc + 0.05, SAV_R, (150, -540), sure=0.12)
A(q, "elPozL", tc + 0.1, None); A(q, "elPozR", tc + 0.1, None)
A(q, "nefes", tc + 0.05, 1.8); A(q, "bak", tc + 0.05, 0, 0.08, 0)
# DÖNÜŞ + "Annanı sikim!": refleks, bağırarak değil patlayarak; biter bitmez yüzü vizöre 30 cm
A(q, "duygu", Z["ANN"] - 0.05, "ofkeli"); A(q, "duygu", Z["UC"] - 0.1, "korkmus")
H.jest(q, "elL", Z["DN"] + 0.1, (-150, -540), H.GEVSEK_L, sure=0.3)
H.jest(q, "elR", Z["DN"] + 0.12, (150, -540), H.GEVSEK_R, sure=0.3)
# ÜÇÜNÜN ARASINDA: gözler dolaşır; eli cebine (etek cebi), market anahtarlığı (pazarlık refleksi)
tu2 = Z["UC"]
A(q, "bak", tu2 + 0.05, 0.4, 0.05, 0.3); A(q, "bak", tu2 + 0.45, -0.35, 0.05, -0.3); A(q, "bak", tu2 + 0.9, 0.0, 0.1, 0.0)
H.jest(q, "elR", tu2 + 0.2, H.GEVSEK_R, (112, -470), sure=0.22)
A(q, "tutR", tu2 + 0.5, "anahtarlik")
H.jest(q, "elR", tu2 + 0.62, (112, -470), (88, -590), sure=0.3)
# "ALIN...": cümlenin başı T3'e (kol uzanır), ilk "alın." T1'e (dönerek), ikinci "alın." T2'ye; yalvarış + öfke, sonda ağlamaklı
H.jest(q, "elR", Z["AL"] + 0.05, (88, -590), (-30, -660), sure=0.25)
A(q, "duygu", Z["AL"], "ofkeli"); A(q, "duygu", Z["AL"] + 1.5, "uzgun")
H.jest(q, "elR", Z["AL1"] - 0.12, (-30, -660), (140, -650), sure=0.16)
H.jest(q, "elR", Z["AL2"] - 0.06, (140, -650), (175, -620), sure=0.14)
A(q, "duygu", Z["AL2"] + 0.2, "agliyor"); A(q, "tears", Z["AL2"], 0); A(q, "tears", Z["AV"] + 1.0, 0.25)
# insert: anahtarı bırakır (avuç 3D planlarda: eli boş döner)
A(q, "tutR", Z["AV"] + 0.9, None)
H.jest(q, "elR", Z["SK"] - 0.3, (175, -620), (96, -540), sure=0.3)
# ŞAŞKINLIK: gerçekten aldı (kaşlar kalkar, ağız aralık), gözü T1'in yumruğunda
A(q, "duygu", Z["SK"] - 0.05, "saskin"); A(q, "agzi", Z["SK"] + 0.1, Z["SK"] + 0.6)
A(q, "bak", Z["SK"], -0.2, 0.45, -0.1)
A(q, "tears", Z["SK"] + 0.7, 0)
# KALKIŞ: döner, ilk adımda ayağı ıslak halıda kayar: diz kırılır, sağ eli halıya, fırlar
tk2 = Z["KL"]
A(q, "duygu", tk2, "sok"); A(q, "duygu", tk2 + 0.5, "korkmus")
# (diz kırılması yok: rig dizi önden çizer, 3/4'te oyuncak eklemi gibi görünür) gövde öne düşer, kollar dengeye açılır
A(q, "egil", tk2 + 0.3, 0.4); A(q, "egil", tk2 + 0.45, 5.0); A(q, "egil", tk2 + 0.9, 1.5)
H.jest(q, "elL", tk2 + 0.36, H.GEVSEK_L, (-215, -600), sure=0.1); H.jest(q, "elL", tk2 + 0.62, (-215, -600), H.GEVSEK_L, sure=0.18)
H.jest(q, "elR", tk2 + 0.38, (96, -540), (215, -600), sure=0.1)
H.jest(q, "elR", tk2 + 0.62, (215, -600), H.GEVSEK_R, sure=0.18)
A(q, "bak", tk2 + 0.05, 0, 0.3, 0)
# KOŞU: ağızdan nefes (ağız açık), saç savrulur; bir kez omzunun üstünden bakar (AR), arkasına bakarken kovaya çarpar
for a0 in fp(Z["KS"], Z["K2"] + 0.5, 0.55):
    A(q, "agzi", a0, a0 + 0.38)
A(q, "duygu", Z["KS"], "korkmus")
H.don(q, Z["AR"] + 0.3, (0, 0.1, 0), (0.85, 0.05, 0.95), sure=0.3)           # omzunun üstünden geri
A(q, "duygu", Z["AR"] + 0.6, "saskin")                                         # arkası boş: şaşkın
H.don(q, Z["KV"] + 0.38, (0.85, 0.05, 0.95), (0, 0.15, 0), sure=0.12)          # çarpma: başı öne
A(q, "duygu", Z["KV"] + 0.45, "sok"); A(q, "duygu", Z["KV"] + 1.0, "korkmus")
tv = Z["KV"] + 0.45
# sendeleme: diz kırılmaz (yan görünüşte rig dizi önden çizer), yalnız gövde öne düşer
A(q, "egil", tv, 0.8); A(q, "egil", tv + 0.12, 5.0); A(q, "egil", tv + 0.5, 1.0)
H.jest(q, "elL", tv + 0.02, H.GEVSEK_L, (-215, -600), sure=0.12); H.jest(q, "elL", tv + 0.4, (-215, -600), H.GEVSEK_L, sure=0.2)
H.jest(q, "elR", tv + 0.04, H.GEVSEK_R, (215, -600), sure=0.12); H.jest(q, "elR", tv + 0.42, (215, -600), H.GEVSEK_R, sure=0.2)
# ÖLÜ BÖLGE 2: karanlıkta omzu duvara çarpar, avucu duvar kâğıdında (ekranda sol), elleriyle görür; köşede kenarı bulur, döner
tw = Z["K2"] + 0.55
A(q, "duygu", tw, "sok"); A(q, "tilt", tw, 0); A(q, "tilt", tw + 0.05, -6); A(q, "tilt", tw + 0.4, -2)
A(q, "duygu", tw + 0.4, "korkmus")
H.jest(q, "elL", tw + 0.05, H.GEVSEK_L, (-235, -575), sure=0.18)
A(q, "elPozL", tw + 0.2, "acik")
H.jest(q, "elR", tw + 0.1, H.GEVSEK_R, (60, -560), sure=0.3)                # öbür el göğse yakın (korku duruşu)
A(q, "elPozR", tw + 0.35, "sirt")
A(q, "bak", tw + 0.3, -0.5, 0.1, -0.2)
q["kolSabit"] = q["kolSabit"] + [[R3(tw), SON2]]
H.jest(q, "elL", Z["K2E"] + 0.75, (-235, -575), (-262, -600), sure=0.2)       # parmaklar kenarı bulur
A(q, "bak", Z["K2E"] + 0.7, -0.85, 0.1, -0.6)
A(q, "nefes", Z["K2E"] + 0.6, 1.6); A(q, "nefes", Z["K2E"] + 1.0, 0.9)

# ================================================================ AŞAMA 2: TULUMLULAR (genel karakter tipi "tulumlu"; 3 kopya, boy/duruş farklı)
VIZOR_ECE = {"sac": "#3a2418", "ten": "#f0c8a8", "ust": "#fbf7f2", "alt": "#1e1c24"}
MASKE = 3.55          # nefes döngüsü (sn): alış (valf tık + emiş) ~1,0 sn, veriş (filtre hışırtısı) ~1,3 sn


def maske_dongu(q_, t0, t1):
    """maske nefesi: dosya başları (ses) ve vizör buğusu anahtarları (veriş fazında açılır, alışta silinir)"""
    basl, tt = [], t0
    q_["maskeBugu"] = [[0, 0.0]]
    while tt < t1:
        basl.append(R3(tt))
        q_["maskeBugu"] += [[R3(tt + 0.05), 0.12], [R3(tt + 0.9), 0.0], [R3(tt + 1.15), 0.15], [R3(tt + 1.7), 1.0], [R3(tt + 2.4), 0.55], [R3(tt + 3.3), 0.12]]
        tt += MASKE
    return basl


def tulumlu(ad, boy, yol, yon, gor=None, **kw):
    qq = H.karakter("tulumlu", dogal=1, **kw)
    qq["govdeYon"] = yon
    k = {"ad": ad, "id": "tulumlu", "boy": boy, "w": [[R3(t), x, z] for t, x, z in yol], "q": qq}
    if gor:
        k["gor"] = gor
    return k


# T1: ifşadan beri karşıda; başını eğer; geri çekilen Ece'yi ölçülü adımlarla izler (kovalamaz, kapatır); anahtarlığı alır
T1 = tulumlu("T1", 1.80, [(SON - 3.0, *T1P), (R3(Z["GR"] + 0.6), *T1P), (R3(Z["CR"] + 0.4), -3.25, -7.12), (R3(Z["UC"] - 0.2), *T1B)],
             [[0, 270.0], [R3(Z["UC"] + 0.3), 270.0], [R3(Z["UC"] + 0.6), round(_yon(T1B, E2) + 360, 1)]])
q1 = T1["q"]
q1["yuru"] = [[R3(Z["GR"] + 0.6), R3(Z["UC"] - 0.2)]]
A(q1, "tilt", Z["EG"] + 0.12, 0); A(q1, "tilt", Z["EG"] + 0.85, 12); A(q1, "tilt", Z["T2"] + 0.6, 12); A(q1, "tilt", Z["T2"] + 1.2, 0)
q1["vizorKisi"] = VIZOR_ECE
q1["vizorYansima"] = [[0, 0], [R3(Z["VZ"] - 0.01), 0], [Z["VZ"], 1], [R3(Z["IN0"] + 3.5), 1], [R3(Z["IN0"] + 3.6), 0]]
NEFES_T1 = maske_dongu(q1, SON - 2.35, SON2)
# avucunu açar (insertten önce elini kaldırır), kapanınca anahtarlık yumrukta
H.jest(q1, "elR", Z["AL2"] + 0.2, H.GEVSEK_R, (96, -560), sure=0.5)
A(q1, "elPozR", Z["AL2"] + 0.5, "avucIc"); A(q1, "elPozR", Z["AV"] + 1.3, "yumruk")
A(q1, "tutR", Z["AV"] + 1.3, "anahtarlik")
H.jest(q1, "elR", Z["KL"] + 0.9, (96, -560), H.GEVSEK_R, sure=0.9)
# kaçarken başlar onu izler (yavaş, sistemli)
A(q1, "bak", Z["KL"] + 0.2, 0, 0, 0); A(q1, "bak", Z["KL"] + 0.9, 0.35, 0.05, 0.6)

# T2: güney koridordan (ayak sesleri önce), T1'in yanında durur; geçidin ağzına kadar izler; biraz daha kısa, ağırlığı bir ayakta
T2 = tulumlu("T2", 1.74, [(R3(Z["T2D"] - 5.0), -3.6, -11.5), (R3(Z["T2D"] - 1.6), -4.05, -8.85), (Z["T2D"], *T2S), (R3(Z["GR"] + 0.9), *T2S),
                          (R3(Z["CR"] + 0.9), -3.55, -7.8), (R3(Z["UC"] - 0.4), *T2B)],
             [[0, 172.0], [R3(Z["T2D"] + 0.05), 172.0], [R3(Z["T2D"] + 0.5), 270.0], [R3(Z["UC"] + 0.2), 270.0]],
             gor=[[0, 0], [R3(Z["T2D"] - 5.05), 0], [R3(Z["T2D"] - 5.0), 1]])
q2 = T2["q"]
q2["yuru"] = [[R3(Z["T2D"] - 5.0), Z["T2D"]], [R3(Z["GR"] + 0.9), R3(Z["UC"] - 0.4)]]
A(q2, "tilt", 0, -2.5)
NEFES_T2 = maske_dongu(q2, R3(Z["T2D"] - 3.3 + MASKE / 2), SON2)
A(q2, "bak", Z["KL"] + 0.35, 0, 0, 0); A(q2, "bak", Z["KL"] + 1.1, 0.3, 0.05, 0.5)

# T3: ana salonun kuzeyinden duvar boyunca iner, Ece'nin tam arkasında durur (ona çarpacak); en uzun; elleri önde birleşik
T3 = tulumlu("T3", 1.86, [(R3(Z["CR"] - 7.4), -0.9, -3.2), (R3(Z["CR"] - 0.75), -0.86, -6.85), (R3(Z["CR"] - 0.45), *T3S)],
             [[0, 360.0], [R3(Z["CR"] - 0.7), 360.0], [R3(Z["CR"] - 0.35), 450.0], [R3(Z["KL"] + 0.3), 450.0], [R3(Z["KL"] + 1.0), 400.0]],
             gor=[[0, 0], [R3(Z["CR"] - 7.45), 0], [R3(Z["CR"] - 7.4), 1]])
q3 = T3["q"]
q3["yuru"] = [[R3(Z["CR"] - 7.4), R3(Z["CR"] - 0.45)]]
NEFES_T3 = maske_dongu(q3, R3(Z["CR"] - 1.05), SON2)      # veriş fazı çarpmaya denk: ensesine boşalır
A(q3, "elL", Z["CR"] - 0.2, *H.GEVSEK_L); A(q3, "elL", Z["CR"] + 0.3, -60, -470); A(q3, "elR", Z["CR"] - 0.2, *H.GEVSEK_R); A(q3, "elR", Z["CR"] + 0.3, 60, -470)
for qq in (q1, q2, q3):
    H.bitir(qq)
KISILER = [T1, T2, T3]
# kova (genel 3D eşya) ve anahtar insert'i
KOVAP = {"w": list(KOVA[:2]) + [180], "devril": [[0, 0], [R3(Z["KV"] + 0.45), 0], [R3(Z["KV"] + 0.6), 0.55], [R3(Z["KV"] + 0.74), 1.0], [R3(Z["KV"] + 0.84), 0.95], [R3(Z["KV"] + 0.95), 1.0]],
         "su": [[0, 0], [R3(Z["KV"] + 0.62), 0], [R3(Z["KV"] + 1.0), 0.5], [R3(Z["KV"] + 1.8), 0.9], [SON2, 1.0]],
         "kay": [[0, 0, 0], [R3(Z["KV"] + 0.45), 0, 0], [R3(Z["KV"] + 0.72), -0.2, 0.04]]}
ta = Z["AV"]
ANAHTAR = {"acil": [[0, 0], [R3(ta + 0.15), 0], [R3(ta + 0.6), 1]],
           "el": [[0, 600, -260], [R3(ta + 0.05), 600, -260], [R3(ta + 0.4), 592, 330], [R3(ta + 0.88), 590, 335], [R3(ta + 1.3), 615, -200]],
           "birak": [[0, 0], [R3(ta + 0.76), 0], [R3(ta + 0.9), 1]],
           "dus": [[0, 0], [R3(ta + 0.8), 0], [R3(ta + 1.0), 1]],
           "kapan": [[0, 0], [R3(ta + 1.15), 0], [R3(ta + 1.5), 1]],
           "avuc": [556, 1290]}

# ================================================================ AŞAMA 3 (SON2 → SON3): TUTAN (tekinsiz insan), DELİK, BORU, HAVUZ ODASI
# Ana oturum, 7 Aralık 2026 (görüntü yönetmeni aşama 3 modüllerini yazdı: tekinsiz.tsx, Delik3D, Boru3D, HavuzOdasi; burada yalnız kurgu).
# Geometri: sapak (x −18,2..−16,4) güneye 22,5'e kadar uzatıldı; sonunda kare delik (x −17,6..−17,0, halı hizası). Tutan batı duvarının dibinde.
# KAMERALAR HEP GÜNEYDE (Ece güneye koşar: yüzü kameraya, hareket yönü = gövde yönü).
Z["CK"] = SON2                                           # yana çekiş (karanlıktan kol)
Z["SS"] = R3(Z["CK"] + 2.0)                              # "Şşşşşh..." (kulağın dibinde)
Z["BAK"] = R3(Z["SS"] + 3.15)                            # yavaşça döner: önce göz, sonra baş
Z["IFS"] = R3(Z["BAK"] + 1.9)                            # ifşa: tek dolly zoom, ayna yutkunma
Z["CIR"] = R3(Z["IFS"] + 2.5)                            # çırpınma ("Mmmh! Mmmh!")
Z["FEN"] = R3(Z["CIR"] + 1.2)                            # fener kemerden düşer, halıya vurup yanar
Z["KUR"] = R3(Z["CIR"] + 2.15)                           # kurtulur, güneye fırlar
Z["DUR"] = R3(Z["KUR"] + 1.05)                           # "Durrr gitmee!" (yanan feneri göğsüne bastırmış)
Z["DLK"] = R3(Z["DUR"] + soz_sonu("Y_02") + 0.15)        # POV: delik (tek çarpma zumu)
Z["GIR"] = R3(Z["DLK"] + 0.75)                           # tünelin içinden: koşar, oturur, kayar
Z["AA"] = R3(Z["GIR"] + 1.2)                             # "Aaaaaaaa!"
Z["BORU"] = R3(Z["AA"] + 0.2)                            # POV boru (zifiri; kâğıttan fayansa)
Z["HV"] = R3(Z["BORU"] + 3.3)                            # havuz odası: boş, sessiz
Z["FIR"] = R3(Z["HV"] + 0.95)                            # tepeden: delikten fırlar, suda döne döne kayar
Z["BONK"] = R3(Z["FIR"] + 1.2)                           # başı fayansa: bonk, fayans çatlar
Z["HAP"] = R3(Z["BONK"] + 2.1)                           # uzaktan hapşırık + "Çok yaşa." (kullanıcı: bayıldıktan sonra)
Z["ZIL"] = R3(Z["HAP"] + 5.5)                            # suyun altından gibi: kancadaki zil (boğuk)
SON3 = R3(Z["ZIL"] + 3.3)
LINES += [("SS", "Y_01"), ("MM", "E_12"), ("DUR", "Y_02"), ("AA", "E_13"), ("HAP", "HAP")]
Z["MM"] = R3(Z["CIR"] + 0.1)
DIS["HAP"] = {"file": "ses/b15/uzak_hapsu_havuz.wav", "dur": 5.7, "text": "Hapşuuu! Çok yaşa.", "zaman": [(0.0, 1.76), (2.31, 2.8), (2.8, 3.7)]}

TY = (-17.95, -17.85)      # Tutan (batı duvarının dibi, karanlık girinti)
EY = (-17.62, -18.12)      # Ece çekildiği yer (Tutan'ın önünde-sağında; sırtı ona)
DLKW = (-17.3, -22.5)      # delik (sapağın güney ucu)
FENY = (-17.48, -18.42)    # halıya düşen fener
BR3 = {"t": R3(SON2 - 0.01),
       "alan": {"bos": [[-18.15, -16.45, -22.45, -19.5]],
                "ek": BR["alan"]["ek"] + [[-18.2, -19.8, -18.2, -22.5], [-16.4, -19.6, -16.4, -22.5], [-18.2, -22.5, -17.6, -22.5], [-17.0, -22.5, -16.4, -22.5]]},
       # sapak: karanlık ama zifiri değil; tek yanan armatür güneyde (yüzlere 3/4 önden düşer)
       "olu": [BR["olu"][0], [-21.0, -23.5, -15.3, -12.4, 0.07, 1.0]], "yanik": [[-16.8, -19.2, 0]]}
DELIK = {"t": R3(SON2 - 0.01), "w": list(DLKW), "yon": [0, 1], "gen": 0.6, "yuk": 0.62, "taban": 0, "derin": 2.6, "egim": 0.55, "kaplama": "kagit", "guc": 1.0, "su": 1}

# ---------- ECE (aşama 3)
q["kos"][-1][1] = R3(Z["CK"] + 0.5)
q["kos"] += [[R3(Z["KUR"] + 0.3), R3(Z["KUR"] + 1.2)], [Z["GIR"], R3(Z["GIR"] + 0.5)]]
YOL += [(R3(Z["CK"] + 0.5), -17.15, -17.95), (R3(Z["CK"] + 0.78), *EY), (R3(Z["KUR"] + 0.15), *EY),
        (R3(Z["KUR"] + 0.45), -17.35, -18.75), (R3(Z["KUR"] + 1.2), -16.95, -20.9),
        (R3(Z["GIR"] - 0.01), -17.1, -20.6), (R3(Z["GIR"] + 0.5), -17.28, -21.75), (R3(Z["GIR"] + 1.15), -17.3, -22.3)]
A(q, "duygu", Z["CK"] + 0.55, "sok"); A(q, "nefes", Z["CK"] + 0.55, 1.8)
A(q, "duygu", Z["SS"] + 0.3, "korkmus")
# eller Tutan'ın bileğinde (ağzındaki eli çekmeye çalışmaz: donmuş)
H.jest(q, "elL", Z["CK"] + 0.62, H.GEVSEK_L, (-70, -640), sure=0.22); H.jest(q, "elR", Z["CK"] + 0.66, H.GEVSEK_R, (80, -650), sure=0.22)
A(q, "elPozL", Z["CK"] + 0.7, "tut"); A(q, "elPozR", Z["CK"] + 0.7, "tut")
# fısıltı: gözler yana kayar (kulağın dibindeki sese), yutkunur; yardım ediyor sanır: omuzlar düşer, gözler bir an kapanır
A(q, "bak", Z["SS"] - 0.1, 0, 0, 0); A(q, "bak", Z["SS"] + 0.25, 0.55, 0.02, 0)
A(q, "yutkun", Z["SS"] + 1.0, 0); A(q, "yutkun", Z["SS"] + 1.15, 1); A(q, "yutkun", Z["SS"] + 1.35, 0)
A(q, "nefes", Z["SS"] + 2.2, 1.8); A(q, "nefes", Z["SS"] + 2.5, 0.7); A(q, "nefes", Z["BAK"], 1.0)
A(q, "duygu", Z["SS"] + 2.35, "yorgun"); A(q, "goz", Z["SS"] + 2.35, 0); A(q, "goz", Z["SS"] + 2.5, 0.85); A(q, "goz", Z["SS"] + 2.95, 0.85); A(q, "goz", Z["SS"] + 3.1, 0)
A(q, "egil", Z["SS"] + 2.3, 0); A(q, "egil", Z["SS"] + 2.6, 1.2); A(q, "egil", Z["IFS"], 1.2); A(q, "egil", Z["IFS"] + 0.3, -0.8)
# yavaş dönüş: önce göz (yüze), sonra baş; rahatlama yüzünde donar
H.don(q, Z["BAK"] + 0.1, (0.0, 0.02, 0.0), (0.85, 0.12, 0.75), sure=1.1)
A(q, "duygu", Z["BAK"] + 1.0, "saskin"); A(q, "duygu", Z["IFS"] + 0.15, "sok")
A(q, "yutkun", Z["IFS"] + 0.6, 0); A(q, "yutkun", Z["IFS"] + 0.75, 1); A(q, "yutkun", Z["IFS"] + 0.95, 0)
A(q, "nefes", Z["IFS"] + 1.2, 1.0); A(q, "nefes", Z["IFS"] + 1.5, 2.2)
# çırpınma: tekmeler, kıvranma (ayak noktası titrer), eller bileği iter
A(q, "duygu", Z["CIR"], "korkmus")
for i, tt in enumerate([0.0, 0.22, 0.45, 0.63, 0.88, 1.1, 1.36, 1.6, 1.85]):
    s_ = 1 if i % 2 else -1
    A(q, "elL", Z["CIR"] + tt, -70 + 35 * s_, -640 + 30 * s_); A(q, "elR", Z["CIR"] + tt + 0.08, 80 - 35 * s_, -650 - 25 * s_)
    A(q, "tilt", Z["CIR"] + tt, 7 * s_)
    YOL.append((R3(Z["CIR"] + tt + 0.1), EY[0] + 0.05 * s_, EY[1] - 0.03 * (i % 3)))
A(q, "tilt", Z["KUR"] + 0.1, 0)
YOL.sort(key=lambda r: r[0])
H.jest(q, "elL", Z["KUR"] + 0.15, (-70, -640), H.GEVSEK_L, sure=0.25); H.jest(q, "elR", Z["KUR"] + 0.15, (80, -650), H.GEVSEK_R, sure=0.25)
A(q, "elPozL", Z["KUR"] + 0.2, "rahat"); A(q, "elPozR", Z["KUR"] + 0.2, "rahat")
# deliğe: oturur gibi, ayaklar önde (çocuk kaydırağı)
A(q, "yerOtur", Z["GIR"] + 0.45, 0); A(q, "yerOtur", Z["GIR"] + 0.72, 1)
A(q, "duygu", Z["GIR"], "korkmus")

# ---------- TUTAN (genel karakter tipi "tekinsiz"): kıpırtısız; Ece'yi taklit eder (yutkunma yarım sn geç); gülümsemesi hiç bozulmaz
qy = H.karakter("tekinsiz", dogal=0.4)
qy["govdeYon"] = [[0, 360.0], [R3(Z["KUR"] + 0.3), 360.0], [R3(Z["KUR"] + 0.9), 372.0]]
qy["kolYokR"] = [[R3(Z["CK"] + 0.4), R3(Z["KUR"] + 0.12)]]
A(qy, "bak", 0, 0.45, 0.05, 0.25)                         # gözler Ece'de kilitli (bebekler minicik, kıpırtısız)
A(qy, "bak", Z["IFS"] - 0.2, 0.45, 0.05, 0.25); A(qy, "bak", Z["IFS"] + 0.2, 0.08, 0.02, 0.0)   # ifşada kameraya (Ece'nin yüzüne) döner
A(qy, "yutkun", Z["IFS"] + 1.1, 0); A(qy, "yutkun", Z["IFS"] + 1.3, 1); A(qy, "yutkun", Z["IFS"] + 1.55, 0)
A(qy, "nefes", Z["IFS"] + 1.7, 1.0); A(qy, "nefes", Z["IFS"] + 2.0, 2.2)                        # nefesi de hızlanır (ayna)
A(qy, "cene", 0, 0.0)
_d0, _d1 = Z["DUR"] + 0.1, Z["DUR"] + soz_sonu("Y_02")
A(qy, "cene", _d0 - 0.05, 0.0); A(qy, "cene", _d0 + 0.12, 0.85); A(qy, "cene", Z["DUR"] + 0.75, 0.8); A(qy, "cene", Z["DUR"] + 0.85, 0.45)
A(qy, "cene", Z["DUR"] + 1.25, 1.0); A(qy, "cene", _d1 + 0.1, 0.95); A(qy, "cene", _d1 + 0.45, 0.0)
# yanan feneri iki eliyle göğsüne bastırır
H.jest(qy, "elL", Z["DUR"] - 0.4, H.GEVSEK_L, (-30, -600), sure=0.3); H.jest(qy, "elR", Z["DUR"] - 0.4, H.GEVSEK_R, (30, -600), sure=0.3)
A(qy, "elPozL", Z["DUR"] - 0.2, "tut"); A(qy, "elPozR", Z["DUR"] - 0.2, "tut")
A(qy, "tilt", Z["DUR"], 0); A(qy, "tilt", Z["DUR"] + 0.8, -6)
H.bitir(qy)
TUTAN = {"ad": "Y", "id": "tekinsiz", "boy": 1.84, "w": [[0, *TY], [R3(Z["KUR"] + 0.4), *TY], [R3(Z["KUR"] + 0.9), TY[0] + 0.12, TY[1] - 0.3]], "q": qy,
         "gor": [[0, 0], [R3(Z["CK"] + 0.37), 0], [R3(Z["CK"] + 0.38), 1]],     # karanlık girintide görünmez: yalnız kol uzanınca
         "isikW": [[0, -16.8, 2.5, -19.2], [R3(Z["FEN"] + 0.1), -16.8, 2.5, -19.2], [R3(Z["FEN"] + 0.14), FENY[0], 0.05, FENY[1]],
                   [R3(Z["DUR"] - 0.26), FENY[0], 0.05, FENY[1]], [R3(Z["DUR"] - 0.25), TY[0] + 0.15, 1.2, TY[1] - 0.45]],
         "esya": {"n": "fenerYuz", "t0": R3(Z["DUR"] - 0.25), "d": [0.0, -0.585], "s": 0.42, "a": 0}}
KISILER.append(TUTAN)
TUTMA = {"kim": "Y", "g": [[0, 0], [R3(Z["CK"] + 0.42), 0], [R3(Z["CK"] + 0.62), 1], [R3(Z["KUR"] + 0.02), 1], [R3(Z["KUR"] + 0.2), 0]],
         "omuz": [0.19, 1.47, 0.02], "agiz": 1.45, "titre": 9, "titreG": [[0, 0], [R3(Z["CIR"] - 0.01), 0], [Z["CIR"], 1], [R3(Z["KUR"]), 1], [R3(Z["KUR"] + 0.05), 0]]}
FENP_A3 = ({"dus": Z["FEN"], "yer": [FENY[0], FENY[1], 70], "kalk": R3(Z["DUR"] - 0.25),
             "isik": [[R3(Z["FEN"] + 0.12), FENY[0], 0.06, FENY[1], 0.0], [R3(Z["FEN"] + 0.15), FENY[0], 0.06, FENY[1], 0.3],
                      [R3(Z["DUR"] - 0.26), FENY[0], 0.06, FENY[1], 0.3], [R3(Z["DUR"] - 0.25), TY[0] + 0.12, 1.25, TY[1] - 0.25, 0.26],
                      [Z["DLK"], TY[0] + 0.12, 1.25, TY[1] - 0.25, 0.26]]})
ECE_ISIK = [[R3(Z["FEN"] + 0.14), FENY[0], 0.05, FENY[1]], [R3(Z["DUR"]), FENY[0], 0.05, FENY[1]]]

# ---------- PLANLAR (aşama 3)
# 1. ÇEKİŞ: güneyden, sapağın ekseni; Ece karanlıktan kameraya koşar, karanlık girintiden bir kol onu tek hamlede yana çeker
plan("CK", Z["CK"], tip="3d", kam=[K2(Z["CK"], *kam(-17.25, 1.42, -20.7, -17.35, 1.15, -17.4, 44)), K2(Z["CK"] + 0.6, *kam(-17.25, 1.42, -20.7, -17.4, 1.15, -17.4, 44)),
                                   K2(Z["CK"] + 0.75, *kam(-17.27, 1.41, -20.68, -17.62, 1.18, -17.8, 43)), K2(Z["SS"] - 0.45, *kam(-17.3, 1.42, -20.5, -17.7, 1.2, -17.9, 42))],
     elde=0.35, kamL=True, karanlikK=[[0, 0.8]])
# 2. FISILTI: yakın, 3/4; yüz kadrajın alt yarısında; üst kenarda Tutan'ın kulaktan kulağa kapalı ağız çizgisi (yalnız yanak) kesik
plan("SS", R3(Z["SS"] - 0.45), tip="3d", kam=[K2(Z["SS"] - 0.45, *cer(EY, 1.50, 4200, 165, fov=34, yuzY=560)), K2(Z["BAK"], *cer(EY, 1.50, 4700, 165, fov=34, yuzY=540))],
     elde=0.22, kamL=True, karanlikK=[[0, 0.55]])
# 3. DÖNÜŞ: kamera yavaşça Tutan'ın tarafına kayar (negatif alan: baktığı yer boş karanlık)
plan("BAK", Z["BAK"], tip="3d", kam=[K2(Z["BAK"], *cer(EY, 1.50, 4700, 165, fov=34, yuzY=540)), K2(Z["IFS"], *cer(EY, 1.50, 4300, 182, fov=34, yuzY=560, yan=-0.1))],
     elde=0.2, kamL=True, karanlikK=[[0, 0.55]])
# 4. İFŞA: Tutan'ın yüzü, tek dolly zoom (kamera geri, odak uzunluğu artar: yüz sabit, dünya üstlerine kapanır); Ece önde flu
_yz = (TY[0], 1.66, TY[1])
def _dz(d, fov):
    ux, uz = -0.08, -1.0
    n = math.hypot(ux, uz)
    return kam(_yz[0] + ux / n * d, 1.62, _yz[2] + uz / n * d, *_yz, fov)
plan("IFS", Z["IFS"], tip="3d", kam=[K2(Z["IFS"], *_dz(1.6, 40)), K2(Z["IFS"] + 0.5, *_dz(1.62, 39.6)), K2(Z["IFS"] + 2.3, *_dz(2.45, 26.9)), K2(Z["CIR"], *_dz(2.46, 26.8))],
     elde=0.12, kamL=True, eceBlur=[[0, 7]], karanlikK=[[0, 0.5]])
# 5. ÇIRPINMA: orta geniş, güneyden; el kamerası sarsılır
plan("CIR", Z["CIR"], tip="3d", kam=[K2(Z["CIR"], *kam(-17.3, 1.35, -20.3, -17.75, 1.12, -18.0, 46)), K2(Z["KUR"], *kam(-17.32, 1.33, -20.2, -17.75, 1.1, -18.0, 46))],
     elde=0.65, kamL=True, karanlikK=[[0, 0.55]])
# 6. KURTULUŞ: Ece kameraya fırlar, yanından geçer; Tutan arkada, yerdeki fenerin ışığı onu alttan aydınlatır; kovalamaz, bir adım atar
plan("KUR", Z["KUR"], tip="3d", kam=[K2(Z["KUR"], *kam(-17.85, 1.45, -21.3, -17.8, 1.2, -18.0, 42)), K2(Z["DUR"] - 0.25, *kam(-17.86, 1.44, -21.25, -17.85, 1.25, -18.0, 41))],
     elde=0.4, kamL=True, karanlikK=[[0, 0.55]], tutma=False)
# 7. "DURRR GİTMEE!": Tutan yakın, yanan fener göğsünde, ışık alttan (kare dişler, menteşe ağız, kırpılmayan gözler)
plan("DUR", R3(Z["DUR"] - 0.25), tip="3d", ece=False, kam=[K2(Z["DUR"] - 0.25, *kam(-17.6, 1.5, -19.25, TY[0], 1.45, TY[1], 46)), K2(Z["DLK"], *kam(-17.62, 1.5, -19.15, TY[0], 1.47, TY[1], 44))],
     elde=0.15, kamL=True, karanlikK=[[0, 0.45]], tutma=False)
# 8. POV DELİK: tek çarpma zumu; ağzından camgöbeği ışık ve halıya sızan ince su
plan("DLK", Z["DLK"], tip="3d", ece=False, kam=[K2(Z["DLK"], *kam(-17.05, 1.5, -20.6, DLKW[0], 0.32, DLKW[1], 58)), K2(Z["DLK"] + 0.28, *kam(-17.08, 1.47, -20.78, DLKW[0], 0.3, DLKW[1], 30)),
                                                K2(Z["GIR"], *kam(-17.1, 1.46, -20.85, DLKW[0], 0.3, DLKW[1], 29))], elde=0.5, kamL=True, bob=0.03, tutma=False, karanlikK=[[0, 0.6]])
# 9. TÜNELİN İÇİNDEN: Ece kameraya koşar, oturur, ayaklar önde kayar; gövdesi ağzı kapatınca karanlık
plan("GIR", Z["GIR"], tip="3d", kam=[K2(Z["GIR"], *kam(-17.3, 0.32, -22.85, -17.3, 0.62, -19.0, 64)), K2(Z["AA"] + 0.2, *kam(-17.3, 0.3, -22.9, -17.3, 0.6, -19.0, 64))],
     elde=0.2, kamL=True, ortu=[(-17.6, -22.5), (-17.0, -22.5)], tutma=False, karanlikK=[[0, 0.6]], kisiler=False,
     karart=[[0, 0], [R3(Z["GIR"] + 0.95), 0], [R3(Z["GIR"] + 1.18), 1]])
# 10. BORU (POV): zifiri; kâğıt fayansa döner; sonunda camgöbeği ağız büyür
BORU = {"yol": [[0, 0, 0], [0, -0.55, -2.4], [0.7, -1.5, -4.8], [0.25, -2.6, -7.2], [-0.8, -3.4, -9.6], [-0.35, -4.4, -12.0], [0.3, -5.0, -14.0], [0.3, -5.15, -15.0]],
        "r": 0.42, "gecis": [0.42, 0.68]}
plan("BORU", Z["BORU"], tip="boru", s=[[Z["BORU"], 0.0], [R3(Z["BORU"] + 0.9), 0.14], [R3(Z["BORU"] + 2.3), 0.62], [R3(Z["HV"] - 0.05), 0.985]],
     roll=[[Z["BORU"], 0], [R3(Z["BORU"] + 0.9), 18], [R3(Z["BORU"] + 1.6), -22], [R3(Z["BORU"] + 2.4), 26], [R3(Z["HV"]), -8]], fov=80, pitchEk=-5, elde=0.9, bloom=0.3)
# 11–14. HAVUZ ODASI: geniş simetrik boş kare (bilinçli deadpan), sonra tepeden kıpırtısız plan
HL = 16.0
HZ = -13.35          # sol duvardaki delik (taban 1 m)
CAM_UST = [0.0, 2.3, -14.75, 0.0, -89.5, 0.0, 62.0]
CAM_YAKIN = [0.05, 1.3, -15.55, 0.0, -89.5, 0.0, 50.0]
def _ust_px(cam, x, z, yuk=0.16):
    d = cam[1] - yuk
    ppm = 960 / (d * math.tan(math.radians(cam[6] / 2)))
    return 540 + (x - cam[0]) * ppm, 960 + (z - cam[2]) * ppm, ppm
EYOL = [(Z["FIR"], -1.5, -13.5, -90), (Z["FIR"] + 0.35, -0.95, -14.0, -48), (Z["FIR"] + 0.8, -0.42, -14.75, 6), (Z["BONK"], -0.2, -15.24, 28),
        (Z["BONK"] + 0.12, -0.21, -15.12, 33), (Z["BONK"] + 0.5, -0.2, -15.15, 31), (SON3, -0.2, -15.15, 31)]
def _yer(cam):
    out = []
    for t, x, z, rot in EYOL:
        cx, cy, ppm = _ust_px(cam, x, z)
        size = 1.62 * ppm / 0.8226
        out.append([R3(t), round(cx, 1), round(cy + 0.41 * size, 1), round(size, 1), rot])
    return out
qu = H.karakter("ece_crop_etek", mk=H.MK_ECE, sacDagin=1.0, dogal=0, elL=[[0, -250, -470]], elR=[[0, 260, -455]], elPozL=[[0, "rahat"]], elPozR=[[0, "rahat"]])
A(qu, "duygu", 0, "sok"); A(qu, "duygu", Z["BONK"] + 0.1, "baygin")
A(qu, "goz", Z["BONK"], 0); A(qu, "goz", Z["BONK"] + 0.12, 1.0)
A(qu, "elL", Z["BONK"] + 0.1, -250, -470); A(qu, "elL", Z["BONK"] + 0.4, -300, -330); A(qu, "elR", Z["BONK"] + 0.1, 260, -455); A(qu, "elR", Z["BONK"] + 0.45, 320, -310)
A(qu, "tilt", Z["BONK"] + 0.1, 0); A(qu, "tilt", Z["BONK"] + 0.6, -9)
A(qu, "nefes", 0, 1.0)
H.bitir(qu)
UST = {"id": "ece_crop_etek", "q": qu, "yer": _yer(CAM_UST), "su": [[0, 1]], "sac": "#3a2418"}
HALKA = [[R3(Z["FIR"] + 0.07 * i), round(-1.5 + (0.02 + 1.5) * min(1, i / 17) ** 0.8, 2), round(-13.5 + (-15.17 + 13.5) * min(1, i / 17) ** 0.8, 2), round(0.9 - 0.035 * i, 2)] for i in range(18)]
HALKA += [[R3(Z["BONK"] + 0.05), 0.0, -15.8, 0.8], [R3(Z["BONK"] + 0.6), 0.0, -15.2, 0.35], [R3(Z["BONK"] + 1.4), 0.4, -14.6, 0.2]]
HAVUZ = {"W": 3.6, "L": HL, "H": 2.5, "su": 0.1, "delik": {"z": HZ, "gen": 0.6, "yuk": 0.62, "taban": 1.0, "guc": 1.0},
         "catlak": {"p": [0.0, 0.24, -HL], "t": Z["BONK"]}, "halkalar": HALKA,
         "sicrama": [[Z["FIR"], -1.62, HZ, 1.0], [R3(Z["FIR"] + 0.32), -0.9, -14.0, 0.45], [Z["BONK"], 0.0, -15.9, 0.55]]}
plan("HV", Z["HV"], tip="havuz", kam=[K2(Z["HV"], *kam(0.0, 1.25, 0.3, 0.0, 1.05, -10.0, 50))], elde=0.0, bloom=0.22)
plan("FIR", Z["FIR"], tip="havuz", kam=[K2(Z["FIR"], *CAM_UST)], elde=0.0, ust=True, bloom=0.22)
plan("ZIL", R3(Z["ZIL"] - 0.3), tip="havuz", kam=[K2(Z["ZIL"] - 0.3, *CAM_YAKIN), K2(SON3, 0.05, 1.22, -15.55, 0.0, -89.5, 0.0, 50.0)], elde=0.0, ust=True, ustYer=_yer(CAM_YAKIN), bloom=0.22,
     karart=[[0, 0], [R3(SON3 - 0.35), 0], [SON3, 1]])

# konuşma: manifest ağız işaretleri (sahne zamanı)
q["konus"] = [{"t": R3(Z[ad] + OFS.get(r, 0.0)), "cues": MAN[r]["mouth"]} for ad, r in LINES if r.startswith("E_")]
H.dinle(q, [(Z["AR1"] + 2.8, Z["NEH"] - 0.2), (Z["AR2"], Z["LA"] - 0.2), (Z["AR3"] + 3.8, Z["KIR"] - 0.1)], tohum=16, bas=False)
H.bitir(q)
ECEW = [[R3(t), x, z] for t, x, z in YOL]
ECEW.insert(0, [0, W0[0], W0[1]])

# ---------------------------------------------------------------- TELEFON / EL / FENER
TELP = {
    "ad": "Sabri Abi", "saat": "03:00",           # telefon2d: arayan adı + kilit ekranı saati
    "w": list(TEL),
    # titreşimle kayma (zil desenine uyumlu darbeler: 0,45 açık / 0,35 kapalı)
    "kay": [[0, 0, 0, 0]] + [[R3(0.8 * i + u), round(0.004 * i + 0.004 * u / 0.45, 4), round(-0.002 * i, 4), round(0.6 * i + 0.6 * u / 0.45, 2)] for i in range(4) for u in (0.0, 0.45)],
    "el": 2.45,                                   # halıdan alındı (P2'nin sonunda)
    "ekran": [[0, "gelen"], [3.12, "acik"], [Z["KIR"] + 0.2, "bitti"], [Z["TUS"] - 0.1, "tus"]],
    "acildi": 3.12, "hop": 3.3,
    "kir": [[Z["KIR"], 0], [Z["KIR"] + 0.12, 0], [Z["KIR"] + 0.2, 1], [Z["KIR"] + 0.32, 0]],
    "tus": [[0, ""], [Z["BIR1"] + 0.05, "1"], [Z["BIR2"] + 0.05, "11"]],
    "basili": [[0, ""], [Z["BIR1"], "1"], [Z["BIR1"] + 0.14, ""], [Z["BIR2"], "1"], [Z["BIR2"] + 0.14, ""]],
    "kum": Z["KUM"],
    "isik": [[0, 1]],
}
EL = {
    "titre": 7,
    "kay": [[2.55, 0], [2.62, 0], [2.74, 0.32], [2.82, 0.05], [2.9, 0], [3.0, 0.6], [3.08, 1.0]],     # ilk kaydırma ıslak ekranda kayar [D]
    # başparmak hedefi (telefon içi oran): kaydırma -> hoparlör -> (P10a) kırmızı -> (P11) "1"
    "bp": [[2.55, 0.25, 0.87], [2.62, 0.26, 0.84], [2.74, 0.48, 0.85], [2.82, 0.3, 0.86], [2.9, 0.26, 0.84], [3.08, 0.78, 0.83],
           [3.18, 0.72, 0.62], [3.26, 0.72, 0.59], [3.34, 0.74, 0.64],
           [Z["KIR"], 0.62, 0.9], [Z["KIR"] + 0.15, 0.52, 0.84], [Z["KIR"] + 0.2, 0.52, 0.835], [Z["KIR"] + 0.34, 0.58, 0.88],
           [Z["TUS"], 0.55, 0.6], [Z["BIR1"] - 0.08, 0.3, 0.31], [Z["BIR1"], 0.26, 0.31], [Z["BIR1"] + 0.15, 0.32, 0.36],
           [Z["BIR2"] - 0.08, 0.3, 0.31], [Z["BIR2"], 0.26, 0.31], [Z["BIR2"] + 0.15, 0.34, 0.37], [Z["KUM"] + 0.4, 0.5, 0.55]],
    "yer": {
        "al": [[2.55, 520, 980, 1.22, 0], [3.4, 535, 960, 1.25, 0]],
        "kirmizi": [[0, 540, 900, 1.45, 0]],
        "tus": [[0, 610, 980, 1.05, 0], [Z["KUMI"], 620, 990, 1.06, 0]],
        "kum": [[0, 560, 760, 0.95, 0]],
    },
    "sur": [[Z["AVUC"], 0], [Z["AVUC"] + 0.45, 0], [Z["AVUC"] + 0.65, 1], [Z["AVUC"] + 0.85, 0.3], [Z["AVUC"] + 1.05, 1], [Z["AVUC"] + 1.25, 0.4]],
    "avucIz": [[Z["AVUC"], 540, 820, 1.3], [Z["KALK"], 540, 800, 1.36]],
}
FENP = {"w": list(FEN), "al": R3(Z["KALK"] + 0.4), "kemer": R3(Z["KALK"] + 1.35)}
# siluet: ON kamerasından ~12 m derinde, Ece'nin SOLUNDAKİ açık koridorda (kadraj oranı -0,19 -> -0,11; Ece'nin arkasına girmeden kaybolur)
SIL = [[0, 4.3, 1.28, 0], [Z["SIL"] - 0.05, 4.3, 1.28, 0], [Z["SIL"], 4.07, 1.34, 1], [Z["SIL"] + 1.0, 3.16, 1.64, 1], [Z["SIL"] + 1.05, 3.12, 1.65, 0]]

FPS = {"kurgu": KURGU, "plan": PLAN, "ece": q, "eceW": ECEW, "tel": TELP, "el": EL, "fener": FENP, "siluet": SIL, "telYuz": q.pop("telYuz"),
       "kisiler": KISILER, "br": BR, "kova": KOVAP, "anahtar": ANAHTAR,
       "br3": BR3, "delik": DELIK, "tutma": TUTMA, "eceIsikW": ECE_ISIK, "boru": BORU, "havuz": HAVUZ, "ust": UST}


# ---------------------------------------------------------------- SES (efektler; replikler ayrı vuruş)
def E(t, isim, vol=0.5, **kw):
    return {"name": isim if "/" in isim else f"efekt/{isim}", "at": R3(t), "volume": vol, **kw}


SFX = [
    E(0, "ortam/b8_floresan", 0.035, sure=SON),                         # sürekli floresan uğultusu (kısık)
    E(0, "b16_zil", 0.42, sure=3.12, zarf=[[0, 1], [3.0, 1], [3.12, 0]]),
    E(0, "b16_titresim", 0.3, sure=3.12, zarf=[[0, 1], [2.45, 1], [2.6, 0.5], [3.12, 0.4]]),
    E(2.4, "b13_islak", 0.22, sure=0.4),                                 # dizinin ıslak halıda hışırtısı (uzanış)
    E(2.62, "b16_kaydir_tik", 0.35), E(3.0, "b16_kaydir_tik", 0.4), E(3.27, "b16_hop_tik", 0.45),
    E(1.75, "b12p3s_titrek_nefes", 0.32),
    E(Z["KIR"] + 0.18, "b16_hop_tik", 0.5),
    E(Z["BIR1"], "b16_tus1", 0.4), E(Z["BIR2"], "b16_tus1", 0.4),
    E(Z["KUM"] + 0.05, "b16_kum", 0.32, sure=2.95, zarf=[[0, 0.6], [0.6, 1], [2.6, 1], [2.95, 0]]),   # ekran sessiz söner: elektronik ses YOK [D]
    E(Z["AVUC"] + 0.2, "b8y4_ece_nefes", 0.22, sure=1.6),
    E(Z["KALK"] + 0.3, "b13_islak", 0.25, sure=0.6), E(Z["KALK"] + 1.3, "b13_kemer", 0.3, sure=0.5),
    E(Z["ECEL"] + 0.4, "el_yutkunma", 0.3, sure=0.6),
    E(Z["KIMSE0"], "el_nefes_tutma", 0.3, sure=0.9),
    E(Z["UZ"] + 0.12, "b8y3_nefes_korku", 0.28, sure=1.4),
    E(Z["YUR"], "el_islak_adim", 0.32, sure=SON - Z["YUR"], zarf=[[0, 1], [Z["KOSE"] + 1.3 - Z["YUR"], 1], [Z["KOSE"] + 1.7 - Z["YUR"], 0.6]]),
]
# köşede (sıçratma öncesi sükûnet) floresan 2 sn kısılır, bir adım sessiz
# [D] Kısım 1 kapanışı: son sabit karede kadraj dışından tek bir maske nefesi (tulumlu yakında; aşama 2 ifşasına köprü)
SFX.append(E(SON - 2.35, "b16_maske_nefes", 0.42))
SFX[0]["zarf"] = [[0, 1], [Z["KOSE"] + 0.8, 1], [Z["KOSE"] + 1.4, 0.55], [SON, 0.55]]
# ================================================================ AŞAMA 2: SES (efektler; replikler ayrı vuruş). Ortam 0,03–0,05.
# floresan: ifşada (kesme) neredeyse susar -> sessizlik; kaçışta geri gelir; ölü bölgelerde lamba yok -> uğultu düşer
SFX[0]["sure"] = SON2
SFX[0]["zarf"] = [[0, 1], [Z["KOSE"] + 0.8, 1], [Z["KOSE"] + 1.4, 0.55], [SON - 0.02, 0.55], [SON, 0.18], [Z["KL"], 0.18], [Z["KL"] + 0.6, 1.0],
                  [Z["K1"] + 0.2, 1.0], [Z["K1"] + 0.6, 0.3], [Z["AR"] - 0.05, 0.3], [Z["AR"], 1.0], [Z["K2"] - 0.05, 1.0], [Z["K2"] + 0.3, 0.12], [SON2, 0.12]]
# maske nefesleri: üç döngü birbirinden kaymış (insan, makine değil); yakın olan daha yüksek
for tt in NEFES_T1:
    if SON - 0.5 < tt < Z["KL"]:
        SFX.append(E(tt, "b16_maske_nefes", 0.36 if tt < Z["GR"] else 0.26))
for tt in NEFES_T2:
    if Z["T2D"] - 1.0 < tt < Z["KL"]:
        SFX.append(E(tt, "b16_maske_nefes", 0.22))
for tt in NEFES_T3:
    if Z["CR"] - 1.2 < tt < Z["KL"]:
        SFX.append(E(tt, "b16_maske_nefes", 0.3))
SFX += [
    E(Z["IF"] + 0.2, "el_nefes_tutma", 0.32, sure=0.8),                         # Ece nefesini tutar (adım yarıda)
    E(Z["IK"] + 0.95, "el_yutkunma", 0.26, sure=0.6),
    E(Z["IN0"] + 0.25, "el_yutkunma", 0.3, sure=0.6),
    E(Z["EG"] + 0.12, "b12s_lastik", 0.28, sure=0.85, zarf=[[0, 0], [0.12, 1], [0.7, 1], [0.85, 0]]),   # kauçuk boyun gıcırtısı
    # 2. adam: ıslak çizme adımları ÖNCE duyulur (kadraj dışı, yaklaşır), sonra kumaş hışırtısı
    E(Z["T2D"] - 4.6, "el_islak_adim", 0.3, sure=4.6, zarf=[[0, 0.15], [3.0, 0.6], [4.4, 1], [4.6, 0]]),
    E(Z["T2D"] - 0.2, "el_kumas_burus", 0.18, sure=0.6),
    E(Z["GR"] + 0.3, "el_islak_adim", 0.22, sure=Z["CR"] - Z["GR"] - 0.3),       # Ece geri geri
    E(Z["GR"] + 0.2, "b8y3_nefes_korku", 0.26, sure=Z["CR"] - Z["GR"]),
    E(Z["GR"] + 0.9, "b10p2_agir_adim", 0.16), E(Z["GR"] + 1.7, "b10p2_agir_adim", 0.15), E(Z["GR"] + 2.5, "b10p2_agir_adim", 0.15),   # tulumlular ölçülü adım
    E(Z["CR"] - 2.2, "b10p2_agir_adim", 0.1), E(Z["CR"] - 1.4, "b10p2_agir_adim", 0.12),                                              # T3 (arkada, kısık)
    E(Z["CR"], "el_kumas_dus", 0.4, sure=0.5),                                     # sırt göğse: kauçuk/kumaş
    E(Z["CR"] + 0.02, "b12s_lastik", 0.22, sure=0.35, zarf=[[0, 1], [0.25, 1], [0.35, 0]]),
    E(Z["CR"] + 0.12, "b10p2_ense_nefes_ver", 0.5),                                # ensede yakın veriş nefesi
    E(Z["DN"] + 0.05, "el_kumas_firlat", 0.2, sure=0.4),                           # dönüşte kumaş
    E(Z["UC"] + 0.25, "el_cep_hisirti", 0.3, sure=0.5),
    E(Z["UC"] + 0.5, "el_anahtar_kap", 0.42),                                     # anahtarlık cepten
    E(Z["AL"] + 0.08, "el_anahtar_kap", 0.3, sure=0.4), E(Z["AL1"] - 0.08, "el_anahtar_kap", 0.34, sure=0.35), E(Z["AL2"] - 0.05, "el_anahtar_kap", 0.3, sure=0.35),
    E(Z["AV"] + 0.45, "b12p2_eldiven", 0.35),                                     # eldiven açılır (lastik)
    E(Z["AV"] + 0.85, "el_anahtar_kap", 0.45, sure=0.6),                          # anahtar avuca düşer
    E(Z["AV"] + 1.15, "b12p2_eldiven", 0.3),                                      # eldiven kapanır
    E(Z["KL"] + 0.3, "b10_kayma", 0.45), E(Z["KL"] + 0.32, "b13_islak", 0.3, sure=0.5), E(Z["KL"] + 0.55, "b8y3_kalk_kos", 0.4),
    E(Z["KL"] + 0.75, "b8y3_nefes_kosu", 0.34, sure=Z["K2"] + 0.6 - Z["KL"] - 0.75, zarf=[[0, 1], [Z["K2"] + 0.4 - Z["KL"] - 0.75, 1], [Z["K2"] + 0.6 - Z["KL"] - 0.75, 0.3]]),
    E(Z["KS"], "b13_kosar_adim", 0.34, sure=1.5), E(Z["KS"] + 1.5, "b13_kosar_adim", 0.34, sure=0.7),
    E(Z["K1"] + 0.1, "adim_kosu_1", 0.3), E(Z["K1"] + 0.5, "adim_kosu_2", 0.26), E(Z["K1"] + 0.8, "b13_islak", 0.2, sure=0.4), E(Z["K1"] + 1.1, "adim_kosu_3", 0.24),
    E(Z["AR"], "adim_kosu_4", 0.3), E(Z["AR"] + 0.35, "adim_kosu_1", 0.28),
    E(Z["ARP"] + 0.25, "b16_maske_nefes", 0.07),                                   # uzaktan, yönü belirsiz tek nefes: aranıyorlar, kovalamıyorlar
    E(Z["KV"] + 0.45, "el_depo_devrilme", 0.42, sure=0.9), E(Z["KV"] + 0.55, "cay_dokme", 0.4, sure=1.0, zarf=[[0, 1], [0.7, 0.8], [1.0, 0]]),
    E(Z["KV"] + 0.5, "b13_islak", 0.32, sure=0.5), E(Z["KV"] + 0.95, "adim_kosu_2", 0.26),
    E(Z["K2"] + 0.1, "b13_islak", 0.24, sure=0.4),                                 # karanlıkta su şapırtısı (halı daha ıslak)
    E(Z["K2"] + 0.55, "el_kumas_dus", 0.42, sure=0.45),                            # omzu duvara
    E(Z["K2"] + 0.62, "b8y4_ece_nefes", 0.3, sure=1.6),
    E(Z["K2"] + 0.8, "b9_kagit_kay", 0.3, sure=Z["K2E"] - Z["K2"] - 0.8),            # avuç duvar kâğıdında
    E(Z["K2E"], "b9_kagit_kay", 0.3, sure=0.9), E(Z["K2E"] + 0.9, "b12p3s_surt", 0.3),
]

FENP.update(FENP_A3)
# ================================================================ AŞAMA 3: SES. Ortam 0,03–0,05. Havuzda sarı uğultu tamamen kesilir.
SFX[0]["sure"] = R3(Z["HV"] - 0.02)
SFX[0]["zarf"] += [[R3(Z["CK"] + 0.5), 0.12], [R3(Z["SS"]), 0.05], [R3(Z["DLK"]), 0.12], [R3(Z["HV"] - 0.3), 0.12], [R3(Z["HV"] - 0.02), 0]]
SFX += [
    E(Z["CK"], "adim_kosu_3", 0.3), E(Z["CK"] + 0.3, "adim_kosu_1", 0.28),
    E(Z["CK"] + 0.45, "el_whoosh_kay", 0.3), E(Z["CK"] + 0.55, "el_kumas_dus", 0.45, sure=0.45), E(Z["CK"] + 0.6, "el_nefes_tutma", 0.4, sure=0.8),
    E(Z["CK"] + 0.72, "b13_islak", 0.22, sure=0.4),                                   # topuklar ıslak halıda sürünür
    E(Z["SS"] + 0.2, "b8y4_ece_nefes", 0.16, sure=1.6),                              # burundan hızlı nefes, ele çarpar
    E(Z["SS"] + 1.0, "el_yutkunma", 0.3, sure=0.6),
    E(Z["SS"] + 2.3, "b12s_nefes_ver", 0.3),                                          # rahatlama: uzun burun nefesi
    E(Z["BAK"] + 0.2, "el_kumas_burus", 0.1, sure=0.5),
    E(Z["IFS"] + 0.6, "el_yutkunma", 0.34, sure=0.6), E(Z["IFS"] + 1.1, "b16_yutkun_pes", 0.42),      # ayna: yarım sn sonra, pes ve ıslak
    E(Z["IFS"] + 1.45, "b8y3_nefes_korku", 0.24, sure=1.0), E(Z["IFS"] + 1.95, "b12p3s_yaratik_nefes", 0.12, sure=0.6),
    E(Z["CIR"] + 0.05, "b12p3s_kumas", 0.32, sure=2.0), E(Z["CIR"] + 0.3, "b10_tekme", 0.3), E(Z["CIR"] + 0.75, "b13_topuk_dusus", 0.32),
    E(Z["CIR"] + 1.0, "el_kumas_firlat", 0.28, sure=0.4), E(Z["CIR"] + 1.55, "b10e_tekme", 0.26),
    E(Z["FEN"], "esya_dusme", 0.36, sure=0.6), E(Z["FEN"] + 0.12, "b10p2_mandal_tik", 0.42),                       # fener halıya vurur, yanar
    E(Z["KUR"], "el_whoosh_kay", 0.32), E(Z["KUR"] + 0.15, "b10_kayma", 0.26), E(Z["KUR"] + 0.45, "adim_kosu_2", 0.32), E(Z["KUR"] + 0.75, "adim_kosu_4", 0.3),
    E(Z["KUR"] + 0.3, "b8y3_nefes_kosu", 0.3, sure=Z["AA"] - Z["KUR"] - 0.3),
    E(Z["DLK"] - 0.3, "b16_su_sizinti", 0.14, sure=Z["AA"] - Z["DLK"] + 0.6, zarf=[[0, 0.4], [0.6, 1], [Z["AA"] - Z["DLK"] + 0.3, 1], [Z["AA"] - Z["DLK"] + 0.6, 0]]),
    E(Z["DLK"] + 0.05, "adim_kosu_1", 0.3), E(Z["DLK"] + 0.4, "adim_kosu_3", 0.3),
    E(Z["GIR"] + 0.15, "adim_kosu_2", 0.32), E(Z["GIR"] + 0.5, "b13_islak", 0.35, sure=0.5), E(Z["GIR"] + 0.72, "b10_kayma", 0.36),
    E(Z["GIR"] + 0.95, "b16_boru_kayma", 0.42, sure=Z["HV"] - Z["GIR"] - 0.95, zarf=[[0, 0.5], [0.5, 1], [Z["HV"] - Z["GIR"] - 1.25, 1], [Z["HV"] - Z["GIR"] - 0.95, 0]]),
    E(Z["HV"], "b16_havuz_ortam", 0.045, sure=R3(SON3 - Z["HV"]), zarf=[[0, 0], [0.3, 1], [SON3 - Z["HV"] - 0.4, 1], [SON3 - Z["HV"], 0]]),
    E(Z["FIR"] - 0.05, "b16_sicrama", 0.5), E(Z["FIR"] + 0.1, "b16_su_kayma", 0.38, sure=1.1),
    E(Z["BONK"], "b16_bonk_fayans", 0.55), E(Z["BONK"] + 0.25, "b16_dalga", 0.22),
    E(Z["ZIL"], "b16_zil_boguk", 0.34),
]


def ek(t0):
    return {"kind": "b16_br", "text": [json.dumps({**FPS, "t0": R3(t0)}, ensure_ascii=False, separators=(",", ":"))]}


def replik(ad, r, cap=99.0):
    """bölüm manifest girdisi: dosya, süre (konuşmanın bittiği yer; dosya uzun olsa da tam çalar), kelimeler, ağız"""
    if r in DIS:
        d = DIS[r]
        w = [{"w": x, "start": a, "end": b} for x, (a, b) in zip(d["text"].split(), d["zaman"])]
        return {"file": d["file"], "text": d["text"], "duration": round(min(d["zaman"][-1][1], cap), 3), "words": w}
    m = MAN[r]
    return {**m, "duration": round(soz_sonu(r), 3)}


WHO = {"E": ("ece_crop_etek", "ECE"), "A": ("sabri", "TELEFON"), "U": ("adam724", "UZAKTAN"), "K": ("ece_crop_etek", "ECE"), "Y": ("tekinsiz", "?"), "H": ("adam724", "UZAKTAN")}

if __name__ == "__main__":
    import sfx_bol
    for e in SFX:
        assert os.path.exists(f"{K}/public/ses/{e['name']}.mp3"), e["name"]
    BAS = {ad: R3(Z[ad] - VF + OFS.get(r, 0.0)) for ad, r in LINES}
    SIRA = sorted(BAS, key=BAS.get)
    CAP = {a: (BAS[b] - BAS[a] - 0.02) for a, b in zip(SIRA[:-1], SIRA[1:])}   # üst üste binme: arayan kaydı, Ece girince vuruşu bırakır (ses sürer)
    DURS = {ad: replik(ad, r, CAP.get(ad, 99))["duration"] for ad, r in LINES}
    kes = [t for t, _ in KURGU] + [R3(BAS[a] + DURS[a] + 0.25) for a in BAS]
    sin = H.vurus_sinirlari([(BAS[a], BAS[a] + DURS[a]) for a in BAS], kes, SON3)
    sin = sorted(set(H.fr(x) for x in sin))      # kare ızgarasına oturt (0 kareli vuruş olmasın)
    BAS = {a: H.fr(v) for a, v in BAS.items()}
    bl = [(a, b) for a, b in zip(sin[:-1], sin[1:]) if b - a > 0.02]
    BOLUK = sfx_bol.bol(SFX, bl, K)
    VD = f"{K}/public/voice/{EP}"
    os.makedirs(VD, exist_ok=True)
    rl = {v: a for a, v in BAS.items()}
    rid = dict(LINES)
    beats, man = [], {}
    for j, (a, b) in enumerate(bl):
        ad = rl.get(a)
        if ad:
            r = rid[ad]
            m = replik(ad, r, CAP.get(ad, 99))
            who, label = WHO[r[0]]
            bb = {"type": "line", "who": who, "text": m["text"], "emotion": "notr", "gapAfter": round((b - a) - m["duration"], 4), "ekle": ek(a), "label": label,
                  "sozBekle": True, "cumleBol": True}
            if r == "UZ":
                bb["cumleTek"] = True
            man[f"i_{j + 1:02d}"] = m
        else:
            bb = {"type": "insert", "dur": R3(b - a), **ek(a)}
        if BOLUK[j]:
            bb["sfx"] = BOLUK[j]
        beats.append(bb)
    H.satir_kontrol(beats)
    json.dump(man, open(f"{VD}/manifest.json", "w"), ensure_ascii=False, indent=1)
    sah = {"id": "i", "set": "market_kapi", "time": "gece", "title": "Backrooms", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
    ep = {"series": "724", "seriesTitle": "7/24", "episode": EP, "episodeNo": 15, "title": "Bölüm 15", "endCard": False, "scenes": [sah]}
    json.dump(ep, open(f"{K}/public/episodes/{EP}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"toplam {SON3} sn (aşama 1 sonu {SON}, aşama 2 sonu {SON2}); vuruş {len(beats)}; boyut {os.path.getsize(f'{K}/public/episodes/{EP}.json') // 1024} KB")
    print({k: v for k, v in Z.items()})
    for (t0, x0, z0), (t1, x1, z1) in zip(YOL[:-1], YOL[1:]):   # rig adım döngüsü ≈ 0,54 m/sn (330 px/sn, boy 1200); ±%35 ayak kaymaz
        v = math.hypot(x1 - x0, z1 - z0) / (t1 - t0)
        orta = (t0 + t1) / 2
        if not any(a0 <= orta <= a1 for a0, a1 in q["yuru"]):
            if any(a0 <= orta <= a1 for a0, a1 in q.get("kos", [])):
                print(f"koşu {t0:.1f}-{t1:.1f}: {v:.2f} m/sn" + ("  UYARI" if not 1.6 < v < 4.6 else ""))
            continue
        print(f"yürüyüş {t0:.1f}-{t1:.1f}: {v:.2f} m/sn" + ("  UYARI: ayak kayar" if not 0.35 < v < 0.73 else ""))
