"""7/24 Bölüm 20 FİNAL (bölüm id 724-21): ÇEKİM ÜRETECİ (15 Aralık 2026).
Kaynaklar: docs/diziler/724/b20-senaryo.md (v4, kullanıcı metni aynen), b20-senarist-notu.md (oyunculuk [D]), b20-goruntu-plani.md (çekimler),
b20-ses-plani.md (replik/efekt/müzik). Motor: engine/sahne2d (2D dünya). Bölüme özel olan yalnız bu dosyadaki zaman çizelgesi/kamera/oyunculuk.
Sesler: public/voice/724-21/kaynak.json (ses yönetmeninin manifesti; ElevenLabs v4). P1 yankısı/kırpmaları ffmpeg ile fx/ altına.
Kullanım: python3 tools/b21_uret.py [p1 p2 ...]  -> public/episodes/724-21.json + public/voice/724-21/manifest.json
          (parça adı verilirse yalnız o parçalar yazılır: hızlı kontrol için 724-21-dene.json)
"""
import json
import math
import os
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hareket as H  # noqa: E402
import sfx_bol  # noqa: E402

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = "724-21"
SD = f"{K}/public/voice/{EP}"
FX = f"{SD}/fx"
SV = f"{K}/public/ses/b20/v"
os.makedirs(FX, exist_ok=True)
os.makedirs(SV, exist_ok=True)
KARE = 30
VF = 2 / KARE
R3 = H.R3
B = H.bak3

if not os.path.exists(f"{SD}/kaynak.json"):
    shutil.copy(f"{SD}/manifest.json", f"{SD}/kaynak.json")
KAY = json.load(open(f"{SD}/kaynak.json"))


def fr(t):
    return round(round(t * KARE) / KARE, 4)


def sure_oku(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode().strip())


def ffx(src, dst, af):
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(__file__):
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-af", af, "-ar", "44100", "-b:a", "160k", dst], check=True)


# ------------------------------------------------------------------ ses işleme (ses planı §2, §7)
YANKI = "aecho=0.8:0.5:35|60:0.25|0.15"
ISLE = {
    "A01": "lowpass=f=1800,volume=0.95",                                                     # duvar ardı
    "E01": f"atrim=0:4.16,{YANKI}", "A02": YANKI, "L01": YANKI, "E03": YANKI, "L02": YANKI, "E04": YANKI, "L03": YANKI,
    "E02": f"atrim=0:2.1,afade=t=out:st=1.75:d=0.35,{YANKI}",                               # üç çekiş, 2,1 sn (süre: ≤3:30)
    "E05": "atrim=0.85:2.6,asetpts=PTS-STARTPTS,apad=pad_dur=0.3,aecho=0.8:0.75:70|140|230:0.45|0.32|0.2,afade=t=out:st=1.7:d=0.35",   # tam feryat + uzayan yankı (kullanıcı 16 Ara: "naif olmuş")
    "E05H": "atrim=0:2.72",                                          # P2 uyanış: nefes + "Hayır!" + soluma
    "G01": "lowpass=f=2600,aecho=0.8:0.35:80:0.18",                   # bahçıvan uzaktan, kendi kendine
    "E14": "atrim=0:2.45,afade=t=out:st=2.42:d=0.03",                # final: çığlık siyahta kesilir
    "D23": "atrim=1.6,asetpts=PTS-STARTPTS",                          # kullanıcı 16 Ara: "Mert'in." kesildi (Mert'i Meriç sorar)
}
VOICE = {}
for k_, v_ in KAY.items():
    src = f"{K}/public/{v_['file']}"
    if k_ in ISLE:
        dst = f"{FX}/{k_}.mp3"
        ffx(src, dst, ISLE[k_])
        VOICE[k_] = {**v_, "file": f"voice/{EP}/fx/{k_}.mp3", "duration": round(sure_oku(dst), 3)}
    else:
        VOICE[k_] = v_
# efekt olarak kullanılan ses kopyaları (P2'ye taşan kuru çığlık; finalde annenin çığlığı)
ffx(f"{K}/public/{KAY['E05']['file']}", f"{SV}/E05_kuru.mp3", "volume=1")
ffx(f"{K}/public/{KAY['A01']['file']}", f"{SV}/A01_alcak.mp3", "lowpass=f=1400")
ffx(f"{K}/public/{KAY['A01']['file']}", f"{SV}/A01_kuru.mp3", "volume=1")
ffx(f"{K}/public/{KAY['A01']['file']}", f"{SV}/A01_duvar.mp3", ISLE["A01"])       # P1: duvar ardı çığlık (Ece'nin uyanışıyla üst üste biner)
ffx(f"{K}/public/{KAY['E09']['file']}", f"{SV}/E09.mp3", "volume=1")
ffx(f"{K}/public/ses/b20/ninni.mp3", f"{SV}/ninni_uzak.mp3", "lowpass=f=900,aecho=0.8:0.6:120|240:0.4|0.25")   # P6: çok uzaktan, rüyanın kapısı        # P4: sessiz hıçkırık, Deniz'in V.O.'sunun altında
VOICE["G01"]["subtitle"] = "Şöyle. Düzen şarttır."            # Almanca mırıltı, altyazıda Türkçesi (altyazı kelime listesinden okunur)
VOICE["G01"]["words"] = [{"w": "Şöyle.", "start": 0.0, "end": 0.2}, {"w": "Düzen", "start": 0.2, "end": 2.38}, {"w": "şarttır.", "start": 2.38, "end": 3.5}]
# D23 kırpıldı: kelime/ağız zamanları "Bir"den itibaren yeni süreye eşlenir (eski 0.498..5.172 -> 0.09..yeni son)
def _esle(v, a0, a1, b0, b1):
    return round(b0 + (v - a0) * (b1 - b0) / (a1 - a0), 3)
_d23 = KAY["D23"]; _a0, _a1, _b1 = 0.498, _d23["duration"], VOICE["D23"]["duration"]
VOICE["D23"] = {**VOICE["D23"], "subtitle": "Bir hastamızdı. Çamaşırhanede çalışırdı.",
                "words": [{"w": w["w"], "start": _esle(w["start"], _a0, _a1, 0.09, _b1), "end": _esle(w["end"], _a0, _a1, 0.09, _b1)} for w in _d23["words"][1:]],
                "mouth": [{"t": 0.0, "v": "X"}] + [{"t": _esle(m["t"], _a0, _a1, 0.09, _b1), "v": m["v"]} for m in _d23["mouth"] if m["t"] >= _a0]}
VOICE["E15"]["mouth"] = [{"t": 0.0, "v": "A"}, {"t": 1.7, "v": "E"}, {"t": 1.85, "v": "X"}]
# çığlıklarda otomatik ağız şekli ortada kapanıyor (X): uzun ünlüde ağız açık kalır
VOICE["E01"]["mouth"] = [{"t": 0.0, "v": "A"}, {"t": 0.4, "v": "X"}, {"t": 0.72, "v": "E"}, {"t": 1.03, "v": "X"}, {"t": 1.23, "v": "A"}, {"t": 1.4, "v": "E"},
                          {"t": 1.55, "v": "A"}, {"t": 2.3, "v": "E"}, {"t": 2.45, "v": "X"}, {"t": 2.72, "v": "A"}, {"t": 2.88, "v": "E"}, {"t": 3.0, "v": "A"}, {"t": 3.95, "v": "E"}, {"t": 4.12, "v": "X"}]
VOICE["E05"]["mouth"] = [{"t": 0.0, "v": "X"}, {"t": 0.09, "v": "A"}, {"t": 0.3, "v": "E"}, {"t": 0.4, "v": "A"}, {"t": 1.6, "v": "X"}]
VOICE["E05H"]["mouth"] = [{"t": 0.0, "v": "A"}, {"t": 0.37, "v": "X"}, {"t": 0.61, "v": "E"}, {"t": 0.86, "v": "X"}, {"t": 1.02, "v": "A"}, {"t": 1.18, "v": "E"}, {"t": 1.25, "v": "A"},
                          {"t": 1.75, "v": "X"}, {"t": 1.85, "v": "E"}, {"t": 2.0, "v": "X"}, {"t": 2.15, "v": "E"}, {"t": 2.32, "v": "X"}, {"t": 2.45, "v": "E"}, {"t": 2.58, "v": "X"}]
VOICE["E14"]["mouth"] = [{"t": 0.0, "v": "A"}, {"t": 0.165, "v": "L"}, {"t": 0.496, "v": "E"}, {"t": 0.661, "v": "A"}, {"t": 0.78, "v": "E"}, {"t": 0.95, "v": "A"}, {"t": 2.44, "v": "X"}]
D = {k_: v_["duration"] for k_, v_ in VOICE.items()}


def bas(w, y):
    return (w[0], y, w[1])


def kisi(ad, id_, w, q, boy=1.62, **kw):
    if q.get("jest"):                      # jest kolları çizilsin: özel el hedefleri (elL/elR) varsa rig jesti gizler
        for k_ in ("elL", "elR"):
            q.pop(k_, None)
    d = {"ad": ad, "id": id_, "boy": boy, "w": w if isinstance(w[0], list) else [[0, *w]], "q": H.bitir(q)}
    d.update(kw)
    return d


def A(q, ad, t, *v):
    H.anahtar(q, ad, t, *v)


def goz_kirp(q, t):
    A(q, "goz", t - 0.01, 0); A(q, "goz", t + 0.05, 1); A(q, "goz", t + 0.14, 0)


class Parca:
    """Bir parça = bir sahne (sahne2d tek veri). Zamanlar parça içi (sn)."""

    def __init__(self, ad, set_):
        self.ad, self.set = ad, set_
        self.PLAN, self.KURGU, self.KIS, self.YAR, self.SET = {}, [], [], [], {}
        self.SFX, self.LINES, self.SHOTS = [], [], []
        self.amb, self.son = None, 0.0

    def plan(self, t, ad, set_, kam, **kw):
        t = fr(t)
        self.KURGU.append([t, ad])
        self.SHOTS.append(t)
        k = [list(r) for r in kam] if isinstance(kam[0], list) else [[t, *kam]]
        for a_, b_ in zip(k[:-1], k[1:]):          # yaw sarması: kısa yoldan dön (168 -> -179 değil 181)
            while b_[4] - a_[4] > 180:
                b_[4] -= 360
            while b_[4] - a_[4] < -180:
                b_[4] += 360
        self.PLAN[ad] = {"set": set_, "kam": k, **kw}
        return t

    def line(self, key, t, who, vol=1.0, q=None, sub=True):
        t = fr(t)
        self.LINES.append({"key": key, "t": t, "who": who, "vol": vol, "sub": sub})
        if q is not None:
            q.setdefault("konus", []).append({"t": R3(t + VF), "cues": VOICE[key]["mouth"]})
        return t

    def ve(self, key):
        for ln in self.LINES:
            if ln["key"] == key:
                return R3(ln["t"] + VF + D[key])
        raise KeyError(key)

    def ws(self, key, i):
        for ln in self.LINES:
            if ln["key"] == key:
                w = VOICE[key]["words"]
                return R3(ln["t"] + VF + w[min(i, len(w) - 1)]["start"])
        raise KeyError(key)

    def es(self, t, ad, v=0.5, **k):
        self.SFX.append({"name": ad, "at": R3(t), "volume": v, **k})

    def sahne(self):
        son = fr(self.son)
        satir = [(ln["t"], self.ve(ln["key"])) for ln in self.LINES]
        sinir = H.vurus_sinirlari(satir, [s for s in self.SHOTS if 0 < s < son], son)
        sinir = [fr(s) for s in sinir]
        ar = list(zip(sinir[:-1], sinir[1:]))
        SFX = sorted(self.SFX, key=lambda s: s["at"])
        BOL = sfx_bol.bol(SFX, ar, K)
        veri = {"kurgu": sorted(self.KURGU), "plan": self.PLAN, "set": self.set, **self.SET, "kisiler": self.KIS, "yaratik": self.YAR}
        rl = {ln["t"]: ln for ln in self.LINES}
        beats, man = [], {}
        for j, (a, b) in enumerate(ar):
            ek = {"kind": "sahne2d", "text": [json.dumps({**veri, "t0": R3(a)}, ensure_ascii=False, separators=(",", ":"))]}
            ln = rl.get(a)
            if ln:
                v = VOICE[ln["key"]]
                txt = v.get("subtitle") or ""
                bb = {"type": "line", "who": ln["who"], "text": txt or "…", "emotion": "notr", "gapAfter": round((b - a) - D[ln["key"]], 4), "ekle": ek, "vol": ln["vol"]}
                if not txt or not ln["sub"]:
                    bb["altyaziYok"] = True
                man[f"{self.ad}_{j + 1:02d}"] = {"file": v["file"], "duration": D[ln["key"]], "words": v["words"], "mouth": v["mouth"], "text": txt}
            else:
                bb = {"type": "insert", "dur": R3(b - a), **ek}
            if BOL[j]:
                bb["sfx"] = BOL[j]
            beats.append(bb)
        H.satir_kontrol(beats)
        sah = {"id": self.ad, "set": "market_kapi", "time": "gece", "title": self.ad, "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": beats}
        if self.amb:
            sah["ambience"] = self.amb
        return sah, man


# ====================================================================== P1 · RÜYA
def p1():
    P = Parca("p1", "salonRuya")
    # ---------------- zaman çizelgesi (sn; senarist §1 P1, ayar 6)
    T = {"S0": 0.0, "S1": 1.6, "S2": 2.95, "S3": 4.3, "S4": 6.15}
    # ---------------- RÜYA ODASI (çocukluk odası): siyah + kapı altı neon -> üstten uyanış -> doğrulma -> kapıya koşu
    P.SET["odaRuya"] = {"kapiAlt": {"kapi": [[0, 0.55], [0.33, 1.0], [0.66, 0.6], [0.95, 1.0], [1.0, 0.08], [1.25, 0.9], [1.6, 0.7], [2.6, 0.85]]},
                        "kapiAcik": {"kapi": [[0, 0], [5.55, 0], [5.85, 0.85], [9, 0.85]]}}
    yW = (-0.58, 2.02)            # yatakta leğen (yatak x −0.62, şilte üstü 0.58)
    e0 = H.karakter("ece_ruya20", duygu=[[0, "notr"], [2.0, "dehset"]], goz=[[0, 1], [1.98, 1], [2.04, 0]], bacakYok=[[0, 99]], kirpmaz=[[0, 99]],
                    bak=[[0, 0, 0, 0], [2.05, 0.3, -0.5, 0], [2.3, -0.4, -0.6, 0]], sacDagin=True, nefesKesik=[[2.0, 1]],
                    elL=[[0, -150, -380]], elR=[[0, 150, -380]], elPozL=[[0, "rahat"]], elPozR=[[0, "rahat"]])
    P.KIS.append(kisi("E0", "ece_ruya20", yW, e0, boy=1.62, set="odaRuya", taban=[[0, 0.6]], yatYon=0, golgeYok=True, dEk=0.55))
    # siyah: yerden kapıya (yalnız aralık ışığı nabız gibi)
    P.plan(T["S0"], "s0", "odaRuya", H.kam3(0.66, 0.14, 0.95, 0.66, 0.1, 0.0, 40), kisiler=[], vinyet=0.6, gren=0.07, elde=0.15)
    # üstten (tam üst): uyuyor; çığlıkla gözler açılır, 4 kare sarsıntı
    k1 = H.kam3(-0.45, 2.5, 1.75, -0.45, 0.0, 1.76, 74)
    P.plan(T["S1"], "s1", "odaRuya", k1, kisiler=["E0"], sars=[[2.0, 0], [2.04, 1.8], [2.2, 0.4], [2.5, 0]], vinyet=0.45, gren=0.07)
    # doğrulma: 3/4 göz hizası (kamera 3 kare geç kalan tilt)
    e1 = H.karakter("ece_ruya20", duygu=[[0, "dehset"]], otur=[[0, 99]], bacakYok=[[0, 99]], kirpmaz=[[0, 99]], sacDagin=True, nefesKesik=[[0, 1]],
                    bak=[[0, -0.3, -0.2, 0], [3.25, 0.6, 0.0, 0.5], [3.7, 0.7, 0.05, 0.6]], govdeYon=[[0, -70], [3.4, -40]],
                    elL=[[0, -120, -330], [3.1, -170, -470]], elR=[[0, 120, -330], [3.1, 190, -500]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    P.KIS.append(kisi("E1", "ece_ruya20", (-0.5, 1.95), e1, boy=1.62, set="odaRuya", taban=[[0, -0.16]], yat=[[0, 72], [2.98, 72], [3.16, -7], [3.28, 0]]))
    k2a = B([1.1, 1.15, 0.55], [(-0.62, 1.0, 1.95)], fov=46, yuzY=900)
    k2b = B([1.1, 1.15, 0.55], [(-0.5, 1.35, 1.95)], fov=44, yuzY=760)
    P.plan(T["S2"], "s2", "odaRuya", [[T["S2"], *k2a], [3.1, *k2a], [3.35, *k2b]], kisiler=["E1"], elde=0.6, sars=[[3.2, 0], [3.24, 1.2], [3.6, 0.5], [4.2, 0]], vinyet=0.4, gren=0.07)
    E01 = P.line("E01", 1.95, "ece_ruya20", 0.95, q=e1)
    e0.setdefault("konus", []).append({"t": R3(E01 + VF), "cues": VOICE["E01"]["mouth"]})   # nefes üstten planda
    # kapıya koşu: arkadan alçak öncü takip; ayağa kalkarken tökezler (dizi yere), kalkar, koşar; kapı açılır, karanlığa dalar
    e2 = H.karakter("ece_ruya20", duygu=[[0, "dehset"]], kirpmaz=[[0, 99]], sacDagin=True, nefesKesik=[[0, 1]], govdeYon=[[0, -8], [4.7, 2]],
                    bak=[[0, 0.2, 0.1, 0.2]], diz=[[0, 0], [4.38, 0], [4.48, 1], [4.62, 1], [4.8, 0]],
                    elR=[[0, 130, -420], [4.4, 160, -260], [4.5, 170, -80], [4.65, 170, -90], [4.85, 140, -420]], elPozR=[[0, "acik"]],
                    kos=[[4.8, 6.9]])
    e2.setdefault("konus", []).append({"t": R3(E01 + VF), "cues": VOICE["E01"]["mouth"]})       # ikinci "Anne!" koşarken
    P.KIS.append(kisi("E2", "ece_ruya20", [[0, -0.02, 1.25], [4.8, -0.02, 1.25], [5.75, 0.62, 0.25], [6.6, 0.68, -0.85]], e2, boy=1.62, set="odaRuya"))
    k3a = H.kam3(-0.65, 1.05, 2.9, 0.35, 0.85, 0.3, 66)
    k3b = H.kam3(0.05, 1.0, 2.0, 0.68, 0.95, -0.3, 62)
    P.plan(T["S3"], "s3", "odaRuya", [[T["S3"], *k3a], [4.85, *k3a], [6.1, *k3b]], kisiler=["E2"], elde=0.7, vinyet=0.42, gren=0.07)

    # ---------------- SALON (rüya): kullanıcı düzeltmesi: Elif üçlü kanepenin ORTASINDA, kanepe kapıya dönük, patron edası
    P.SET["salonRuya"] = {"ayar": {"pencereler": [{"ad": "p", "duvar": "z2", "a": 0.25, "b": 1.95, "alt": 0.9, "ust": 2.2, "dis": "neon", "gunes": [-0.15, -0.35, -0.92], "gunesRenk": "#ff8a3a", "gunesGuc": 1.0, "perde": {"renk": "#7a3a2a", "acik": 0.18}, "cizgiYuzey": ["zemin"]}]},
                          "esyaYok": ["koltuk", "kanepe"], "esyaEk": [
                              {"ad": "kanepe3", "tur": "kanepe", "x": 0.12, "z": 4.72, "yon": 0, "renk": "#6a3a3a", "en": 2.1, "sirt": 1.12},
                              {"ad": "koltukYan", "tur": "koltuk", "x": -1.85, "z": 3.3, "yon": 60, "renk": "#4a5a3a"}]}
    anW, elW, boW, ecW = (-0.36, 3.2), (0.12, 4.6), (-0.74, 3.62), (-0.05, 0.62)
    gEc = H.govde_yon(ecW, (-0.2, 3.6))
    # anne: diz çökmüş, gözü Ece'de; kükremede irkilir; ısırmadan önce gözlerini kapatır
    an = H.karakter("anne_elbise20", duygu=[[0, "dehsetGercek"]], diz=[[0, 2]], govdeYon=[[0, 6]], kirpmaz=[[0, 99]], tilt=[[0, 9]], solgun=[[0, 0.6]],
                    nefesKesik=[[0, 1]], goz=[[0, 0]], bak=[[0, 0.05, -0.15, 0.0]], dudakTitre=[[0, 0.6]],
                    elL=[[0, -60, -260]], elR=[[0, 60, -260]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    # Elif: kanepe ortası, bacak bacak üstüne, sol kol arkalıkta, sağ elde altın kalp
    el = H.karakter("kacan724", duygu=[[0, "soguk"]], otur=[[0, 99]], bacakUst=[[0, 1]], govdeYon=[[0, 28]], bak=[[0, -0.3, 0.05, -0.05]], kirpmaz=[[0, 99]],
                    tilt=[[0, 4]], elR=[[0, 70, -430]], elPozR=[[0, "tut"]], tutR=[[0, "altinKalp"]], elL=[[0, -40, -400]], elPozL=[[0, "rahat"]])
    # Ece (rüya, kapı eşiğinde): ters açılar için
    ec = H.karakter("ece_ruya20", duygu=[[0, "korkuGercek"]], kirpmaz=[[0, 99]], sacDagin=True, nefesKesik=[[0, 1]], govdeYon=[[0, gEc]],
                    bak=[[0, 0.15, 0.05, 0.1]], elL=[[0, -120, -430]], elR=[[0, 120, -430]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    bq = {"acil": 1, "kanat": 0.3, "mand": [[0, 0.45]], "egil": 0.55, "anten": [[0, 720]], "antenSal": [[0, 1.1]], "kalinti": 1, "salya": 1, "saldir": [[0, 0.85]], "isik": 0.75, "nefes": 1.6}
    P.YAR.append({"ad": "BO1", "tur": "bocek", "w": [[0, *boW]], "boy": 1.85, "tutar": {"kisi": "AN1", "y": 1.19, "taraf": -1, "dx": 0.02}, "set": "salonRuya", "dEk": 0.05,
                  "q": bq, "asili": [{"x": -150, "y": -610, "en": 70, "boy": 120, "renk": "#e8701a", "aci": 8}]})
    SAL = {"vinyet": 0.38, "gren": 0.05}
    # S4 FPS: kapı eşiğinden içeri; göz neye bakacağını bilemez: bardak -> diz -> pençe -> anten -> Elif; her yeni şeyde küçük geri çekilme
    t = T["S4"]
    E02 = P.line("E02", t + 0.08, "ece_ruya20", 0.8)
    fk = [[t, *B([0.0, 1.32, 0.12], [(-0.36, 0.42, 1.6)], fov=56, yuzY=1000)],
          [t + 0.8, *B([0.0, 1.32, 0.22], [(-0.36, 0.5, 3.1)], fov=56, yuzY=1000)],
          [t + 1.45, *B([0.0, 1.32, 0.16], [(-0.52, 1.5, 3.35)], fov=54, yuzY=900)],
          [t + 2.05, *B([0.0, 1.33, 0.24], [(-0.7, 2.05, 3.55)], fov=54, yuzY=900)],
          [t + 2.65, *B([0.02, 1.33, 0.2], [(0.12, 1.2, 4.6)], fov=54, yuzY=880)],
          [t + 3.35, *B([0.05, 1.45, 0.3], [bas(elW, 1.3), (1.17, 0.3, 4.72), (-0.93, 0.3, 4.72), (0.1, 2.25, 2.7), (-0.2, 0.0, 2.2)], fov=62, yuzY=900)]]
    P.plan(t, "s4", "salonRuya", fk, kisiler=["AN1", "EL1", "BO1"], elde=0.55, **SAL)
    # S5 anne yakın: "Kızımı bırakın..." (teslimiyet; cümle ortasında "gelme" diye baş sallar [D])
    t = fr(T["S4"] + 3.2)
    A02 = P.line("A02", t + 0.12, "anne_elbise20", 0.95, q=an)
    for dt, v in ((1.6, -0.12), (1.85, 0.1), (2.1, -0.08), (2.35, 0.0)):
        A(an, "bak", A02 + dt, 0.05, -0.15, v)
    goz_kirp(an, A02 + 3.4)
    k5a = B([-0.25, 1.4, 1.35], [bas(anW, 1.25), bas(anW, 0.55), (-0.74, 1.75, 3.62)], fov=52, yuzY=760)
    k5b = B([-0.25, 1.38, 1.55], [bas(anW, 1.25), bas(anW, 0.65), (-0.74, 1.75, 3.62)], fov=48, yuzY=760)
    P.plan(t, "s5", "salonRuya", [[t, *k5a], [t + 5.6, *k5b]], kisiler=["AN1", "EL1", "BO1"], elde=0.3, kisiBlur={"EL1": [[t, 5]]}, **SAL)
    # S6 Elif orta-yakın, hafif alt: "Kes sesini kocakarı" (sıkılmış; kalbi avucuna kapatır, gözü Ece'de)
    t = fr(P.ve("A02") + 0.12)
    L01 = P.line("L01", t + 0.1, "kacan724", 0.95, q=el)
    A(el, "elR", L01 - 0.3, 70, -430); A(el, "elR", L01 + 0.15, 55, -470); A(el, "elPozR", L01 + 0.1, "yumruk")
    A(el, "duygu", L01 - 0.2, "soguk"); A(el, "duygu", L01 + 1.1, "igrenmis"); A(el, "duygu", L01 + 1.9, "soguk")
    k6 = B([0.3, 1.1, 2.2], [(0.2, 1.2, 4.6)], fov=46, yuzY=760)
    P.plan(t, "s6", "salonRuya", k6, kisiler=["AN1", "EL1", "BO1"], elde=0.2, kisiBlur={"AN1": [[t, 6]], "BO1": [[t, 6]]}, **SAL)
    # S7 böcek yakın, alçak: kükreme; antenler önce titrer sonra Ece'ye kilitlenir; kamera 2° roll
    t = fr(P.ve("L01") + 0.1)
    T["KUK"] = t + 0.25
    bq["mand"] += [[t, 0.45], [T["KUK"], 0.4], [T["KUK"] + 0.25, 1.0], [T["KUK"] + 1.4, 1.0], [T["KUK"] + 1.7, 0.45]]
    bq["antenSal"] += [[t, 1.1], [t + 0.2, 2.6], [T["KUK"] + 0.6, 2.6], [T["KUK"] + 0.9, 0.3]]
    bq["saldir"] += [[t, 0.85], [T["KUK"] + 0.2, 1.0], [T["KUK"] + 1.8, 0.88]]
    A(an, "omuzKalk", T["KUK"], 0); A(an, "omuzKalk", T["KUK"] + 0.15, 1); A(an, "omuzKalk", T["KUK"] + 1.9, 0.3)
    A(an, "goz", T["KUK"], 0); A(an, "goz", T["KUK"] + 0.12, 0.85); A(an, "goz", T["KUK"] + 1.7, 0.85); A(an, "goz", T["KUK"] + 1.9, 0)
    k7a = B([-0.1, 1.0, 1.6], [(-0.74, 1.7, 3.62), bas(anW, 1.05)], fov=52, yuzY=860)
    k7b = B([-0.12, 0.98, 1.72], [(-0.74, 1.7, 3.62), bas(anW, 1.05)], fov=48, yuzY=860)
    P.plan(t, "s7", "salonRuya", [[t, *k7a], [T["KUK"] + 1.8, *k7b[:5], 2.0, k7b[6]]], kisiler=["AN1", "EL1", "BO1"], elde=0.5,
           sars=[[T["KUK"] + 0.2, 0], [T["KUK"] + 0.3, 0.8], [T["KUK"] + 1.4, 0.3], [T["KUK"] + 1.9, 0]], kisiBlur={"EL1": [[t, 5]]}, **SAL)
    # S8 Ece yakın: "An.. Anneme dokunmayın!" (adım öne -> anten kıpırdar -> adım geri; sonra haykırış)
    t = fr(T["KUK"] + 1.75)
    E03 = P.line("E03", t + 0.15, "ece_ruya20", 0.9, q=ec)
    A(ec, "dudakTitre", t, 0.8); A(ec, "duygu", t, "korkuGercek"); A(ec, "duygu", P.ws("E03", 1) - 0.1, "dehset")
    A(ec, "elL", t, -120, -430); A(ec, "elL", P.ws("E03", 1), -170, -560); A(ec, "elR", P.ws("E03", 1), 170, -560)
    bq["antenSal"] += [[E03 + 0.55, 0.3], [E03 + 0.7, 1.8], [E03 + 1.0, 0.4]]
    ecw = [[0, *ecW], [E03 + 0.2, *ecW], [E03 + 0.55, ecW[0] - 0.02, ecW[1] + 0.14], [E03 + 0.9, ecW[0] - 0.02, ecW[1] + 0.14], [E03 + 1.25, *ecW]]
    k8 = B([-0.32, 1.45, 1.95], [bas(ecW, 1.4)], fov=46, yuzY=720)
    P.plan(t, "s8", "salonRuya", [[t, *k8], [P.ve("E03"), *B([-0.32, 1.45, 1.85], [bas(ecW, 1.4)], fov=43, yuzY=720)]], kisiler=["EC1"], elde=0.6, **SAL)
    # S9 Elif: "Her şeyin bu kadar kolay..." (kediyle oynar gibi: öne eğilir, başını yana yatırır, "kıyamamm"da burun kırışır)
    t = fr(P.ve("E03") + 0.12)
    L02 = P.line("L02", t + 0.12, "kacan724", 0.95, q=el)
    A(el, "duygu", t, "alayci"); A(el, "egil", t, 0); A(el, "egil", L02 + 1.2, 10); A(el, "tilt", L02 + 1.0, 4); A(el, "tilt", L02 + 1.6, 12)
    A(el, "bak", L02, -0.3, 0.05, -0.05); A(el, "bak", L02 + 1.4, -0.35, 0.12, -0.12)
    A(el, "gozKis", P.ws("L02", 8) - 0.1, 0); A(el, "gozKis", P.ws("L02", 8) + 0.1, 0.6)
    A(el, "duygu", P.ws("L02", 8), "sahteGulus"); A(el, "duygu", P.ve("L02") + 0.3, "alayci")
    k9a = B([0.3, 1.1, 2.2], [(0.12, 1.2, 4.6)], fov=46, yuzY=760)
    k9b = B([0.3, 1.1, 2.2], [(-0.02, 1.2, 4.55)], fov=36, yuzY=800)
    P.plan(t, "s9", "salonRuya", [[t, *k9a], [L02 + 1.0, *k9a], [L02 + 2.4, *k9b]], kisiler=["AN1", "EL1", "BO1"], elde=0.2, kisiBlur={"AN1": [[t, 6]], "BO1": [[t, 6]]}, **SAL)
    # S10 Ece: "Ne istersen yaparım, bırak annemi." (8 yaşında çocuk pazarlığı: avuçlar açık, omuzlar içe)
    t = fr(P.ve("L02") + 0.15)
    E04 = P.line("E04", t + 0.15, "ece_ruya20", 0.9, q=ec)
    A(ec, "duygu", t, "korkmus"); A(ec, "tears", t, 0); A(ec, "tears", E04 + 1.5, 0.6); A(ec, "omuzDus", t, 0); A(ec, "omuzDus", E04 + 0.4, 0.7)
    A(ec, "elL", E04 + 0.1, -170, -560); A(ec, "elL", E04 + 0.6, -150, -500); A(ec, "elR", E04 + 0.6, 150, -500)
    A(ec, "elPozL", E04, "acik"); A(ec, "egil", E04, 0); A(ec, "egil", E04 + 0.7, 5); A(ec, "yutkun", P.ws("E04", 3) - 0.35, 1)
    A(ec, "dudakTitre", P.ws("E04", 3), 1.0)
    k10 = B([-0.3, 1.42, 2.05], [bas(ecW, 1.35)], fov=48, yuzY=640)
    P.plan(t, "s10", "salonRuya", [[t, *k10], [P.ve("E04"), *B([-0.3, 1.42, 1.92], [bas(ecW, 1.35)], fov=45, yuzY=640)]], kisiler=["EC1"], elde=0.5, **SAL)
    # S11 Elif: "Bırakalım mı? ... Peki." (kaş kalkar; 0,5 sn; omuz silker, başıyla böceğe tek küçük işaret)
    t = fr(P.ve("E04") + 0.12)
    L03 = P.line("L03", t + 0.1, "kacan724", 0.95, q=el)
    A(el, "duygu", t, "alayci"); A(el, "egil", t, 10); A(el, "egil", t + 0.6, 2); A(el, "tilt", t + 0.4, 4)
    A(el, "tekKas", L03, 0); A(el, "tekKas", L03 + 0.2, 1); A(el, "tekKas", P.ws("L03", 2) - 0.2, 0)
    pk = P.ws("L03", 2)
    A(el, "duygu", pk - 0.1, "soguk"); A(el, "omuzKalk", pk - 0.05, 0); A(el, "omuzKalk", pk + 0.12, 0.8); A(el, "omuzKalk", pk + 0.45, 0)
    A(el, "bak", pk + 0.1, -0.3, 0.05, -0.05); A(el, "bak", pk + 0.35, -0.6, 0.0, -0.32); A(el, "bak", pk + 0.75, -0.55, -0.05, -0.3)
    k11 = B([-0.1, 1.15, 1.6], [(0.2, 1.3, 4.6), (-0.74, 1.7, 3.62)], fov=54, yuzY=760)
    P.plan(t, "s11", "salonRuya", k11, kisiler=["AN1", "EL1", "BO1"], elde=0.2, kisiBlur={"AN1": [[t, 5]]}, **SAL)
    T["PEKI"] = P.ve("L03")
    # S12 hamle: çok alçak böcek yakın; yalnız nefes çekişi; 6 karelik içe itiş -> sert kesme (ısırma görünmez)
    t = fr(T["PEKI"] + 0.12)
    T["HAM"] = fr(t + 0.75)
    bq["mand"] += [[t, 0.45], [T["HAM"] - 0.1, 0.5], [T["HAM"] + 0.2, 1.0]]
    bq["saldir"] += [[t, 0.88], [T["HAM"] - 0.05, 0.85], [T["HAM"] + 0.2, 1.0]]
    bq["antenSal"] += [[t, 0.3]]
    k12a = B([-0.3, 0.5, 2.2], [(-0.74, 1.45, 3.62)], fov=50, yuzY=820)
    k12b = B([-0.55, 0.95, 3.0], [(-0.74, 1.6, 3.62)], fov=30, yuzY=900)
    P.plan(t, "s12", "salonRuya", [[t, *k12a], [T["HAM"], *k12a], [T["HAM"] + 0.2, *k12b]], kamL=True, kisiler=["AN1", "BO1"], elde=0.6, **SAL)
    # S13 donma: Ece yakın, sabit; Tın; gözbebekleri titrer -> çene düşer -> yüz çöker; ışık %30 düşer
    t = fr(T["HAM"] + 0.2)
    T["TIN"] = t
    ec2 = H.karakter("ece_ruya20", duygu=[[0, "dehsetGercek"], [t + 0.9, "sok"]], kirpmaz=[[0, 99]], sacDagin=True, govdeYon=[[0, gEc]], solgun=[[0, 0.5]],
                     bak=[[0, 0.15, 0.05, 0.1]] + [[t + 0.1 + 0.07 * i, 0.15 + (0.04 if i % 2 else -0.04), 0.05, 0.1] for i in range(9)],
                     cene=[[0, 0], [t + 0.75, 0], [t + 1.1, 1]], omuzDus=[[0, 0.3], [t + 1.1, 0.9]], elL=[[0, -150, -500]], elR=[[0, 150, -500]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    P.KIS.append(kisi("EC2", "ece_ruya20", ecW, ec2, boy=1.62, set="salonRuya"))
    k13 = B([-0.3, 1.45, 2.0], [bas(ecW, 1.4)], fov=44, yuzY=760)
    P.plan(t, "s13", "salonRuya", k13, kisiler=["EC2"], elde=0.1, karart=[[t, 0], [t + 0.3, 0.18]], **SAL)
    # S14 koşu: önden; yer değiştirmez (yürüyüş döngüsü), tek dolly zoom: salon uzaklaşır; ışıklar tek tek söner. Çığlık P2'ye taşar
    t = fr(t + 1.45)
    T["KOS"] = t
    eW4 = (-0.05, 1.0)
    ec3 = H.karakter("ece_ruya20", duygu=[[0, "dehset"]], kirpmaz=[[0, 99]], sacDagin=True, govdeYon=[[0, 180]], kos=[[0, 99]], tears=[[0, 0.7]],
                     bak=[[0, 0, 0.1, 0]], elL=[[0, -150, -700]], elR=[[0, 150, -700]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]], kolSabit=True)
    P.KIS.append(kisi("EC3", "ece_ruya20", eW4, ec3, boy=1.62, set="salonRuya"))
    E05 = P.line("E05", t + 0.1, "ece_ruya20", 0.95, q=ec3)
    k14a = B([0.05, 1.4, 2.6], [bas(eW4, 1.4)], fov=38, yuzY=760)
    k14b = B([0.05, 1.4, 1.85], [bas(eW4, 1.5)], fov=54, yuzY=760)
    P.son = fr(E05 + VF + D["E05"])
    P.plan(t, "s14", "salonRuya", [[t, *k14a], [P.son, *k14b]], kisiler=["EC3"], elde=0.4,
           karart=[[t, 0.18], [t + 0.3, 0.18], [t + 0.33, 0.3], [t + 0.65, 0.3], [t + 0.68, 0.45], [t + 1.0, 0.45], [t + 1.03, 0.4]], **SAL)
    P.KIS += [kisi("AN1", "anne_elbise20", anW, an, boy=1.62, set="salonRuya"),
              kisi("EL1", "kacan724", elW, el, boy=1.66, set="salonRuya", taban=[[0, -0.23]]),
              kisi("EC1", "ece_ruya20", ecw, ec, boy=1.62, set="salonRuya")]

    # ---------------- SES (ses planı §3–§6)
    P.es(0.0, "b20/ninni", 0.5, sure=1.02, zarf=[[0, 0], [0.15, 1], [0.95, 1], [1.02, 0]])
    P.es(0.6, "b20/v/A01_duvar", 0.85)
    P.es(0.0, "efekt/b13_neon", 0.04, sure=T["S2"], zarf=[[0, 0], [0.4, 1], [T["S2"] - 0.2, 1], [T["S2"], 0]])
    P.es(2.0, "efekt/kalp_atisi", 0.35, sure=T["S4"] - 2.0 + 0.6, zarf=[[0, 0], [0.3, 1], [T["S4"] - 2.0, 1], [T["S4"] - 1.4, 0]])
    P.es(2.95, "b20/yorgan_tokez", 0.6, sure=2.2)
    P.es(4.8, "b20/ciplak_kosu", 0.5, sure=1.6)
    P.es(5.5, "efekt/kapi_acilma", 0.35, sure=0.8)
    for i in range(3):
        P.es(T["S4"] + 0.15 + 0.7 * i, "efekt/b10p2_damla", 0.35)
    P.es(T["S4"] + 1.9, "efekt/el_anten_hisirti", 0.3)
    P.es(T["S4"] - 0.1, "efekt/b13_neon", 0.035, sure=T["PEKI"] - T["S4"] + 0.1)
    # rüya gerilimi: 2,0 -> "Peki."de ani kesilir (yalnız böceğin nefesi kalır)
    P.es(2.0, "b20/ruya_gerilim", 0.32, sure=T["PEKI"] - 2.0, zarf=[[0, 0], [1.2, 1], [T["PEKI"] - 2.06, 1], [T["PEKI"] - 2.0, 0]])
    P.es(T["KUK"], "efekt/b5_bocek_kukreme", 0.7)
    P.es(T["PEKI"] + 0.15, "efekt/b12p3s_yaratik_nefes", 0.5)
    P.es(T["HAM"] + 0.05, "efekt/el_whoosh_kay", 0.25, sure=0.25)
    P.es(T["TIN"] + 0.02, "b20/tin", 0.9)
    P.es(T["TIN"] + 0.02, "b20/tin_ipucu", 0.5)
    P.amb = {"name": "ortam/oda_tonu", "volume": 0.04, "zarf": [[0, 1], [T["TIN"] - 0.01, 1], [T["TIN"], 0], [T["KOS"], 0], [T["KOS"] + 0.4, 0.6], [P.son, 0.6]]}
    return P, T


# gerçeklik ışığı (P2–P6): FILM_GERCEK'in yumuşatılmışı (stil karesinde ten fazla griydi)
GER = {"film": "saturate(0.72) contrast(1.03)", "ton": [{"renk": "#7f9a8e", "k": 0.22, "mod": "soft-light"}, {"renk": "#8aa498", "k": 0.05, "mod": "color"}]}


# ====================================================================== P2 · UYANIŞ
def p2():
    P = Parca("p2", "oda24")
    eW = (-0.75, 2.85)
    dO = (-0.32, 2.5)                   # Deniz yatağın kenarına oturur
    # kullanıcı (16 Ara): uykudan birden gözünü açıp "Hayır!" diye korkuyla doğrulur; Deniz koşarak gelir, teselli eder
    T = {"S0": 0.0, "S1": 1.15, "S2": 2.55, "S3": 3.3}
    S = {"vinyet": 0.42, "gren": 0.04, **GER}
    P.SET["oda24"] = {"panjur": [[0, 0.62]], "gunes": [[0, 1]], "flor": [[0, 0]], "kapiAcik": {"kapi": [[0, 0], [3.6, 0], [3.95, 0.9]]}}
    # S0 tam üstten (P1 rüya planının aynası, P6 finalinin öncülü): yatıyor; gözler birden açılır, nefes kesilir
    yatW = (-0.71, 2.52)
    u0 = H.karakter("ece_hasta20", duygu=[[0, "uzgun"], [0.3, "dehset"]], goz=[[0, 1], [0.3, 1], [0.34, 0]], bacakYok=[[0, 99]], kirpmaz=[[0, 99]],
                    bak=[[0, 0, 0, 0], [0.36, 0.15, -0.3, 0]], elL=[[0, -150, -380]], elR=[[0, 150, -380]], nefesKesik=[[0.3, 1]])
    E05H = P.line("E05H", 0.28, "ece_hasta20", 0.95, q=u0)
    P.plan(0.0, "s0", "oda24", [[0, *H.kam3(-0.71, 2.45, 2.3, -0.71, 0.0, 2.31, 70)], [T["S1"], *H.kam3(-0.71, 2.38, 2.3, -0.71, 0.0, 2.31, 66)]],
           kisiler=["U0"], elde=0.05, sars=[[0.3, 0], [0.34, 1.4], [0.6, 0.2], [0.9, 0]], **S)
    # S1 yan, orta plan: "Hayır!" ile doğrulur (hareket üstünde kesme), soluyarak odayı tanımaya çalışır
    e = H.karakter("ece_hasta20", duygu=[[0, "dehset"], [2.6, "korkuGercek"]], otur=[[0, 99]], bacakYok=[[0, 99]], kirpmaz=[[0, 99]], sacDagin=True,
                   nefesKesik=[[0, 1]], solgun=[[0, 0.3]], govdeYon=[[0, -60]], bak=[[0, 0.5, 0.0, 0.3]],
                   elL=[[0, -130, -330], [1.3, -170, -470]], elR=[[0, 130, -330], [1.3, 180, -480], [2.2, 130, -420]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    e.setdefault("konus", []).append({"t": R3(E05H + VF), "cues": VOICE["E05H"]["mouth"]})
    A(e, "elL", 2.2, -130, -420)
    # gözler odayı tarar: duvar, demir yatak, kapı (önce göz, sonra baş)
    H.don(e, 2.25, (0.5, 0.0, 0.3), (-0.5, 0.1, 0.25))
    H.don(e, 2.85, (-0.5, 0.1, 0.25), (0.2, -0.35, 0.1))
    # el refleksle yanağa, sivilceye (B1 alışkanlığı)
    H.jest(e, "elR", 3.1, (130, -420), (48, -560), sure=0.35)
    A(e, "elPozR", 3.2, "rahat")
    # kapı açılınca irkilir, kapıya döner
    H.don(e, 3.65, (0.2, -0.35, 0.1), (0.5, 0.0, 0.4))
    A(e, "omuzKalk", 3.65, 0); A(e, "omuzKalk", 3.75, 0.8); A(e, "omuzKalk", 4.35, 0.2)
    kA = B([0.75, 1.2, 1.75], [bas(eW, 1.0)], fov=50, yuzY=760)
    kB = B([0.75, 1.2, 1.75], [bas(eW, 1.25)], fov=48, yuzY=700)
    P.plan(T["S1"], "s1", "oda24", [[T["S1"], *kA], [1.27, *kA], [1.45, *kB]], kisiler=["E"], elde=0.45,
           sars=[[1.3, 0], [1.34, 1.0], [1.7, 0.3], [2.2, 0]], **S)
    P.plan(T["S2"], "s2", "oda24", B([0.35, 1.2, 1.7], [bas(eW, 1.25)], fov=38, yuzY=700), kisiler=["E"], elde=0.3, **S)
    # S3 omuz üstü (Ece'nin sağ omzu): kart bip, kapı açılır, Deniz koşarak girer ("Bir şey yok, Ece!"); Meriç kapıda kalır
    T["BIP"] = 3.37
    T["KAPI"] = 3.6
    d = H.karakter("deniz_dr20", duygu=[[0, "korkmus"], [5.05, "uzgun"]], kirpmaz=[[0, 99]], govdeYon=[[0, H.govde_yon((1.0, 0.1), dO)]], bak=[[0, 0.0, 0.0, 0.0]],
                   kos=[[3.7, 4.95]], elL=[[0, -118, -440]], elR=[[0, 118, -440]])
    dw = [[0, 1.0, -0.9], [3.7, 1.0, -0.9], [4, 1.0, 0.1], [4.97, *dO]]
    D00 = P.line("D00", 3.8, "deniz_dr20", 0.9, q=d)
    m = H.karakter("meric_dr20", duygu=[[0, "saskin"]], govdeYon=[[0, H.govde_yon((1.05, 0.35), eW)]], yuru=[[4.25, 5.05]], bak=[[0, 0, 0, 0]],
                   elR=[[0, 150, -440]], elL=[[0, -128, -436]])
    mw = [[0, 1.05, -0.9], [4.25, 1.05, -0.6], [5.05, 1.05, 0.35]]
    kS = H.kam3(-1.2, 1.6, 3.45, 0.9, 1.05, 0.3, 50)
    P.plan(T["S3"], "s3", "oda24", [[T["S3"], *kS], [4.15, *kS], [4.85, *H.kam3(-1.2, 1.6, 3.45, 0.3, 1.0, 1.7, 50)]], kisiler=["E", "D", "M"], elde=0.35,
           kisiBlur={"E": [[T["S3"], 7]], "D": [[T["S3"], 0]], "M": [[T["S3"], 2]]}, **S)
    # S4 ikili 3/4: Deniz oturur, Ece'nin elini yanağından indirir ("Buradayım... buradayım."); "Annem... annem salonda..." / "Biliyorum, Ece. Biliyorum."
    t = 5.05
    d["otur"] = [[4.97, 99]]
    A(d, "govdeYon", 4.97, H.govde_yon(dO, eW))
    A(d, "bak", 4.97, 0.1, 0.05, 0.0)
    H.jest(d, "elL", 5.25, (-118, -440), (-215, -545), sure=0.45)
    A(d, "elPozL", 5.35, "tut"); H.jest(d, "elL", 6.15, (-215, -545), (-180, -430), sure=0.5); A(d, "elPozL", 6.75, "rahat")
    H.jest(e, "elR", 5.45, (48, -560), (70, -470), sure=0.7, hazirlik=0)
    A(e, "elR", 6.75, 60, -430)
    A(e, "duygu", 5.25, "uzgun"); A(e, "omuzDus", 5.25, 0); A(e, "omuzDus", 6.05, 0.6)
    H.don(e, 5.15, (0.5, 0.0, 0.4), (0.32, 0.02, 0.28))
    E07 = P.line("E07", fr(P.ve("D00") + 0.3), "ece_hasta20", 0.78, q=e)
    H.don(e, E07 + 0.9, (0.32, 0.02, 0.28), (0.15, 0.25, 0.1))     # cümle Deniz'e değil, havaya
    D01 = P.line("D01", fr(P.ve("E07") + 0.45), "deniz_dr20", 0.9, q=d)
    A(d, "tilt", D01, 0); A(d, "tilt", D01 + 0.6, 6)
    H.dinle(e, [(D01, P.ve("D01"))], tohum=21, bas=False)
    # omuz üstü (Deniz'in omzu flu) -> Ece; karşı çekim: Ece'nin omzu üstünden Deniz
    k4 = B([0.5, 1.45, 3.15], [bas(eW, 1.25)], fov=46, yuzY=700)
    P.plan(t, "s4", "oda24", [[t, *k4], [D01, *B([0.45, 1.45, 3.15], [bas(eW, 1.25)], fov=43, yuzY=700)]], kisiler=["E", "D"], elde=0.2,
           kisiBlur={"D": [[t, 6]]}, **S)
    k4b = B([-1.25, 1.45, 1.9], [bas(dO, 1.4)], fov=40, yuzY=700)
    P.plan(D01 - 0.05, "s4b", "oda24", [[D01 - 0.05, *k4b], [P.ve("D01") + 0.3, *B([-1.25, 1.45, 1.95], [bas(dO, 1.4)], fov=37, yuzY=700)]], kisiler=["E", "D"], elde=0.2,
           kisiBlur={"E": [[D01, 7]]}, **S)
    # S5 geniş sabit: 07:30 panjur kalkar; güneş odaya dolar; Ece'nin omuzları iner, gözleri kısılır
    t = fr(P.ve("D01") + 0.35)
    T["PAN"] = t
    t = fr(t)
    T["KOR"] = t
    dk, mk = (-1.0, 12.95), (-0.35, 12.05)
    d2 = H.karakter("deniz_dr20", duygu=[[0, "yorgun"]], kirpmaz=[[0, 99]], govdeYon=[[0, 95], [t + 0.9, H.govde_yon(dk, mk)]], bak=[[0, 0, 0, 0], [t + 0.9, -0.3, 0.0, -0.25]],
                    elL=[[0, -118, -440]], elR=[[0, 200, -520], [t + 0.8, 118, -440]])
    m2 = H.karakter("meric_dr20", duygu=[[0, "uzgun"]], govdeYon=[[0, H.govde_yon(mk, dk)]], bak=[[0, 0, 0, 0]], elR=[[0, 120, -330]], elL=[[0, -128, -436]])
    M01 = P.line("M01", t + 0.5, "meric_dr20", 0.9, q=m2)
    D02 = P.line("D02", fr(P.ve("M01") + 0.5), "deniz_dr20", 0.9, q=d2)
    A(d2, "bak", D02 - 0.3, -0.35, 0.0, -0.3)                               # cama bakar, Meriç'e değil
    A(m2, "duygu", P.ve("D02") - 0.4, "sok"); 
    m2["kirpmaz"] = [[P.ve("D02"), 99]]
    A(m2, "elR", P.ve("D02"), 120, -330); A(m2, "elR", P.ve("D02") + 0.5, 115, -360)
    P.SET["servis"] = {"kapiAcik": {"oda24": [[0, 0.45], [t + 0.15, 0.45], [t + 0.8, 0]]}, "flor": [[0, 1]]}
    k6 = B([1.9, 1.55, 13.4], [bas(dk, 1.55), bas(mk, 1.68)], fov=42, yuzY=720)
    P.plan(t, "s6", "servis", [[t, *k6], [P.ve("D02") + 0.6, *B([1.75, 1.55, 13.3], [bas(dk, 1.55), bas(mk, 1.68)], fov=40, yuzY=720)]], kisiler=["D2", "M2"], elde=0.15, **S)
    P.es(t + 0.2, "efekt/kapi_kapanma", 0.35)
    # S7 levha yakın -> 7/24 logosu (ding-dong uzak)
    t = fr(P.ve("D02") + 0.4)
    T["LEV"] = t
    P.plan(t, "s7", "servis", k6, kisiler=["D2", "M2"], esles=[{"tip": "kare", "src": "b21/esles/logo724.jpg", "r": [t, t + 1.15], "canli": 1.0, "itme": 0.02}], **S)
    P.es(t, "b20/dingdong_uzak", 0.3)
    P.son = t + 1.15
    P.KIS += [kisi("U0", "ece_hasta20", yatW, u0, boy=1.62, set="oda24", taban=[[0, 0.6]], yatYon=0, golgeYok=True, dEk=0.55),
              kisi("E", "ece_hasta20", eW, e, boy=1.62, set="oda24", taban=[[0, -0.18]], yat=[[0, 55], [1.18, 55], [1.36, -6], [1.48, 0]]),
              kisi("D", "deniz_dr20", dw, d, boy=1.66, set="oda24", taban=[[0, 0], [4.96, 0], [4.97, -0.18]]),
              kisi("M", "meric_dr20", mw, m, boy=1.8, set="oda24"),
              kisi("D2", "deniz_dr20", dk, d2, boy=1.66, set="servis"),
              kisi("M2", "meric_dr20", mk, m2, boy=1.8, set="servis")]
    P.es(T["BIP"], "b20/kart_bip_kilit", 0.5)
    P.es(T["KAPI"], "efekt/kapi_acilma", 0.35)
    P.es(1.2, "b20/yorgan_tokez", 0.45, sure=1.2)
    P.amb = {"name": "ortam/hastane", "volume": 0.035, "zarf": [[0, 1], [P.son, 1]]}
    return P, T


# ---------------------------------------------------------------------- Deniz'in odası ortak düzeni (P3–P5)
DW, MW = (-0.2, 3.2), (0.45, 1.7)          # Deniz masa arkası (ayakta / sandalyede), Meriç misafir sandalyesinde
DOKTOR = {"esyaEk": [{"ad": "sandalyeM", "tur": "sandalye", "x": 0.45, "z": 1.62, "yon": 180, "oturak": 0.46, "renk": "#4a5a6a"}],
          "kapiAcik": {"kapi": [[0, 0]]}}
SICAK = {"film": "saturate(0.7) sepia(0.12) contrast(1.04)", "ton": [{"renk": "#a89a7e", "k": 0.18, "mod": "soft-light"}], "vinyet": 0.5, "bgBlur": [[0, 2.5]], "gren": 0.04}


def ots_deniz(fov=34, dz=0.0, hY=1.55):
    """Meriç'in SOL omzu üstünden Deniz (kadraj ailesi: P3–P5 dönüşleri)"""
    return B([1.45, 1.55, 0.75 + dz], [bas(DW, hY)], fov=fov, yuzY=700)


# ====================================================================== P3 · ECE KİM?
def p3():
    P = Parca("p3", "doktorOda")
    P.SET["doktorOda"] = dict(DOKTOR)
    S = {"vinyet": 0.42, "gren": 0.04, **GER}
    T = {}
    dq = H.karakter("deniz_dr20", duygu=[[0, "yorgun"]], kirpmaz=[[0, 99]], govdeYon=[[0, H.govde_yon(DW, MW)]], bak=[[0, 0.1, 0.05, 0.0]],
                    elR=[[0, 130, -540]], elPozR=[[0, "tut"]], tutR=[[0, "dosya"]], elL=[[0, -118, -440]])
    # Meriç dizinde pano, elinde kalem: not alır (kalem ucu titrer), sonra başını kaldırıp sorar
    mq = H.karakter("meric_dr20", duygu=[[0, "dusunceli"]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(MW, DW)]], bak=[[0, 0, 0.45, 0]],
                    elL=[[0, -70, -470]], elPozL=[[0, "tut"]], tutL=[[0, "pano"]], elR=[[0, 40, -500]], elPozR=[[0, "tut"]], tutR=[[0, "kalem"]])
    def yaz(q, t0, t1):
        n = int((t1 - t0) / 0.11)
        for i in range(n):
            A(q, "elR", t0 + 0.11 * i, 40 + (12 if i % 2 else -8), -500 + (5 if i % 3 == 0 else -3))
        A(q, "elR", t1, 40, -500)
    m3b = B([-1.1, 1.5, 3.0], [bas(MW, 1.2)], fov=34, yuzY=720)
    # S1 Meriç (Deniz'in omzu üstünden): yazar, durur, başını kaldırır: "Kimdir bu Ece Yıldız?"
    yaz(mq, 0.1, 1.05)
    P.es(0.12, "efekt/el_kalem_uzun_cizgi", 0.35)
    A(mq, "bak", 0.95, 0, 0.45, 0); A(mq, "bak", 1.15, 0, 0.05, 0)
    M07 = P.line("M07", 1.2, "meric_dr20", 0.9, q=mq)
    P.plan(0.0, "s1", "doktorOda", [[0, *m3b], [P.ve("M07") + 0.2, *B([-1.05, 1.5, 3.1], [bas(MW, 1.2)], fov=32, yuzY=720)]], kisiler=["D3", "M3"], elde=0.15, kisiBlur={"D3": [[0, 7]]}, **S)
    # S2 Deniz (Meriç'in omzu üstünden), dosyayı açık tutar: "Ece dört ay önce geldi."
    t = fr(P.ve("M07") + 0.2)
    D30 = P.line("D30", t + 0.2, "deniz_dr20", 0.9, q=dq)
    A(dq, "bak", D30 + 0.2, 0.05, 0.4, 0.0); A(dq, "bak", D30 + 1.0, 0.1, 0.05, 0.0)       # dosyaya göz atar, sonra Meriç'e
    yaz(mq, D30 + 0.4, D30 + 1.6)
    P.plan(t, "s2", "doktorOda", [[t, *ots_deniz()], [t + 2.0, *ots_deniz(33, 0.08)]], kisiler=["D3", "M3"], elde=0.15, kisiBlur={"M3": [[0, 7]]}, **S)
    # S3 CANLANDIRMA, 4 ay önce, gece servis: baba masada formu imzalar (eli titrer), Ece bir adım arkasında, kendi dirseğini tutar
    t = fr(P.ws("D30", 5) - 0.2)
    T["C1"] = t
    bW, sW2, eW = (1.85, 6.15), (1.7, 5.08), (2.3, 4.75)
    bq = H.karakter("berkay", duygu=[[0, "notr"]], otur=[[0, 99]], govdeYon=[[0, 0]], bak=[[0, 0, 0.45, 0]], kirpmaz=[[0, 99]],
                    elR=[[0, 90, -470]], elL=[[0, -90, -470]])
    sq = H.karakter("sabri_yasli20", duygu=[[0, "yorgun"]], govdeYon=[[0, 180]], egil=[[0, 14]], bak=[[0, 0, 0.5, 0]],
                    elR=[[0, 70, -560]], elPozR=[[0, "tut"]], tutR=[[0, "kalem"]], elL=[[0, -60, -560]])
    imz = P.ws("D30", 11) - 0.1                                                       # "imzaladı"
    for i in range(int((imz + 0.5 - t) / 0.13)):
        A(sq, "elR", t + 0.13 * i, 70 + (14 if i % 2 else -10), -560 + (5 if i % 2 else 0))
    A(sq, "elR", imz + 0.55, 70, -560)
    A(sq, "tutR", imz + 0.6, None); A(sq, "elPozR", imz + 0.6, "rahat"); H.jest(sq, "elR", imz + 0.65, (70, -560), (118, -440), sure=0.4)
    A(sq, "egil", imz + 0.6, 14); A(sq, "egil", imz + 1.0, 4)                          # doğrulur, kızına bakmaz
    eq = H.karakter("ece_sivil", duygu=[[0, "uzgun"]], govdeYon=[[0, H.govde_yon(eW, sW2)]], bak=[[0, 0.1, 0.4, 0.1]],
                    elR=[[0, 40, -470]], elL=[[0, -20, -500]])
    A(eq, "bak", imz + 0.2, 0.3, 0.1, 0.2)                                             # imza anında babasına bir bakar
    S2 = {**S, "film": "saturate(0.6) contrast(1.05) brightness(0.92)"}
    P.SET["servis"] = {"flor": [[0, 0.75]]}
    k2 = B([0.35, 1.5, 1.8], [bas(sW2, 1.45), bas(eW, 1.5), bas(bW, 1.3)], fov=48, yuzY=780)
    P.plan(t, "s3", "servis", [[t, *k2], [imz + 0.6, *B([0.5, 1.5, 2.2], [bas(sW2, 1.45), bas(eW, 1.5), bas(bW, 1.3)], fov=44, yuzY=780)]], kisiler=["B", "SB", "ES"], elde=0.2, **S2)
    P.es(t + 0.1, "efekt/el_kalem_uzun_cizgi", 0.35)
    # S4 Ece yakın: babası dönüp koridora yürür, ardından bakmaz; Ece'nin gözü onu izler, sonra yere | "Zor zamanlar geçirdi güzelim."
    t = fr(P.ve("D30") + 0.05)
    git = t + 0.15
    sW = [[0, *sW2], [git, *sW2], [git + 2.4, 1.35, 2.3]]
    A(sq, "govdeYon", git - 0.3, 180); A(sq, "govdeYon", git, 0); sq["yuru"] = [[git, git + 2.4]]; A(sq, "egil", git, 4)
    A(eq, "bak", git + 0.2, 0.25, 0.05, -0.2); A(eq, "bak", git + 1.4, 0.15, 0.1, -0.35)
    A(eq, "dudakTitre", git + 1.6, 0.6); A(eq, "bak", git + 2.3, 0.0, 0.45, 0.0)      # dudağı titrer, gözü yere
    A(eq, "omuzKalk", git + 2.0, 0); A(eq, "omuzKalk", git + 2.3, 0.3)
    D41 = P.line("D41", git + 1.3, "deniz_dr20", 0.85)
    P.plan(t, "s4", "servis", [[t, *B([1.95, 1.5, 6.1], [bas(eW, 1.5)], fov=38, yuzY=760)], [P.ve("D41") + 0.4, *B([2.0, 1.5, 6.0], [bas(eW, 1.5)], fov=35, yuzY=760)]],
           kisiler=["SB", "ES"], elde=0.12, kisiBlur={"SB": [[t, 6]]}, **S2)
    P.es(git + 0.1, "efekt/b13_surunen_adim", 0.2)
    # S5 Meriç kalemi durdurur, başını kaldırır: "Annesi neden ölmüş?"
    t = fr(P.ve("D41") + 0.45)
    T["D3"] = t
    yaz(mq, t, t + 0.5)
    A(mq, "bak", t, 0, 0.45, 0); A(mq, "bak", t + 0.55, 0, 0.05, 0); A(mq, "duygu", t, "uzgun")
    M08 = P.line("M08", t + 0.65, "meric_dr20", 0.9, q=mq)
    P.plan(t, "s5", "doktorOda", [[t, *m3b], [P.ve("M08") + 0.15, *B([-1.05, 1.5, 3.1], [bas(MW, 1.2)], fov=32, yuzY=720)]], kisiler=["D3", "M3"], elde=0.15, kisiBlur={"D3": [[t, 7]]}, **S)
    # S6 Deniz kollar kavuşuk: "Annesi o sekiz yaşındayken öldü."
    t2 = fr(P.ve("M08") + 0.15)
    P.plan(t2, "s6", "doktorOda", [[t2, *ots_deniz(34)], [t2 + 3.2, *ots_deniz(32, 0.12)]], kisiler=["D3k", "M3"], elde=0.15, kisiBlur={"M3": [[t2, 7]]}, **S)
    dk = H.karakter("deniz_dr20", duygu=[[0, "uzgun"]], kirpmaz=[[0, 99]], govdeYon=[[0, H.govde_yon(DW, MW)]], bak=[[0, 0.1, 0.05, 0.0]],
                    jest=[[0, "kollarBagli"]])
    D05 = P.line("D05", t2 + 0.35, "deniz_dr20", 0.9, q=dk)
    A(dk, "bak", D05 + 1.4, 0.1, 0.3, 0.0)
    # S7 CANLANDIRMA, 13 yıl önce: vezne (sepya), çocuk göz hizası; fatura geri itilir; çıkışta "Altın Kalp" afişi
    t = fr(P.ve("D05") + 0.1)
    T["VEZ"] = t
    D06 = P.line("D06", t + 0.15, "deniz_dr20", 0.9)
    anV, ecV = (0.62, 3.75), (0.95, 3.85)
    aq = H.karakter("anne_elbise20", duygu=[[0, "uzgun"]], kirpmaz=[[0, 99]], solgun=[[0, 0.5]], govdeYon=[[0, 180]], bak=[[0, 0.3, 0.1, 0.1]],
                    elR=[[0, 120, -440]], elL=[[0, -100, -560]], elPozL=[[0, "tut"]], tutL=[[0, "ilacKutu"]])
    cq = H.karakter("ece_cocuk20", duygu=[[0, "notr"]], govdeYon=[[0, 180]], bak=[[0, -0.3, -0.3, -0.2]], elL=[[0, -110, -480]])
    vq = H.karakter("vezne20", duygu=[[0, "notr"]], otur=[[0, 99]], govdeYon=[[0, 0]], bak=[[0, 0, 0.3, 0]], kirpmaz=[[0, 99]], elR=[[0, 100, -470]], elL=[[0, -100, -470]])
    ode = P.ws("D06", 2)
    H.jest(aq, "elL", t + 0.4, (-100, -560), (-60, -600), sure=0.4)
    H.jest(vq, "elR", ode - 0.3, (100, -470), (140, -560), sure=0.4)
    A(aq, "bak", ode + 0.2, -0.35, 0.3, -0.2); A(aq, "duygu", ode + 0.3, "zorGulumse")
    A(cq, "bak", ode + 0.4, -0.1, -0.5, -0.1)
    S4 = {"vinyet": 0.5, "gren": 0.05, "bgBlur": [[0, 2]]}
    P.plan(t, "s7", "vezne", [[t, *B([-0.6, 1.2, 4.3], [bas(anV, 1.5), bas(ecV, 1.1)], fov=44, yuzY=820)], [t + 2.6, *B([-0.5, 1.2, 4.25], [bas(anV, 1.5), bas(ecV, 1.1)], fov=40, yuzY=820)]],
           kisiler=["AN", "EC", "V"], elde=0.15, **S4)
    t4 = fr(P.ws("D06", 6) - 0.2)
    P.plan(t4, "s7c", "vezne", [[t4, *H.kam3(-1.0, 1.7, 2.6, -2.2, 1.95, 2.0, 30)], [P.ve("D06") + 0.6, *H.kam3(-1.25, 1.8, 2.45, -2.2, 1.95, 2.0, 26)]], kisiler=["AN", "EC"], elde=0.1, **S4)
    t5 = fr(P.ve("D06") + 0.3)
    P.plan(t5, "s7d", "vezne", H.kam3(-1.25, 1.8, 2.45, -2.2, 1.95, 2.0, 26), kisiler=[], esles=[{"tip": "kare", "src": "b21/esles/b10_elif.jpg", "r": [t5, t5 + 0.85]}], **S4)
    # S8 Deniz sandalyesine çöker: "Babası Sabri. Bir markette gece kasiyeriydi. Kovuldu."
    t = fr(t5 + 0.85)
    T["SAB"] = t
    do = H.karakter("deniz_dr20", duygu=[[0, "yorgun"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(DW, MW)]], bak=[[0, 0.1, 0.0, 0.0]],
                    elR=[[0, 100, -440]], elL=[[0, -100, -440]])
    D07 = P.line("D07", t + 0.1, "deniz_dr20", 0.9, q=do)
    A(do, "bak", P.ws("D07", 6) - 0.25, 0.1, 0.0, 0.0); A(do, "bak", P.ws("D07", 6) + 0.1, -0.35, 0.25, -0.2)
    goz_kirp(do, D07 + 2.4)
    P.plan(t, "s8", "doktorOda", [[t, *ots_deniz(36, 0, 1.3)], [P.ve("D07"), *ots_deniz(32, 0.25, 1.3)]], kisiler=["D3o", "M3"], elde=0.12, kisiBlur={"M3": [[t, 7]]}, **S)
    # S9 CANLANDIRMA, ev, gece: "Kendisini alkole verdi. Hiç huzur bırakmadı evde."
    #   alçak insert: koltuk kenarından sarkan el, elde şişe; yerde devrik bir başkası, dökülmüş -> omuz üstü: baba içer,
    #   şişeyi sehpaya çarpar; kapı aralığındaki küçük Ece irkilir, karanlığa geri çekilir; boş kapı aralığı
    t = fr(P.ve("D07") + 0.15)
    T["EV"] = t
    D31 = P.line("D31", t + 0.25, "deniz_dr20", 0.9)
    kW = (-1.0, 3.5)
    tvY = H.govde_yon(kW, (2.1, 2.2))
    bab = H.karakter("sabri_yasli20", duygu=[[0, "yorgun"]], otur=[[0, 99]], govdeYon=[[0, tvY]], bak=[[0, 0, 0.15, 0]], egil=[[0, 8]], kirpmaz=[[0, 99]],
                     elR=[[0, 150, -330]], elPozR=[[0, "tut"]], tutR=[[0, "sise"]], elL=[[0, -100, -430]])
    for i in range(14):
        A(bab, "tilt", t + 0.4 * i, (-4 if i % 2 else 4))                               # sarhoş salınım
    ic = P.ws("D31", 1) - 0.1                                                          # "alkole": şişeyi kafaya diker
    H.jest(bab, "elR", ic, (150, -330), (60, -690), sure=0.45)
    A(bab, "egil", ic, 8); A(bab, "egil", ic + 0.4, -10); A(bab, "egil", ic + 1.0, 6)
    H.jest(bab, "elR", ic + 1.0, (60, -690), (190, -470), sure=0.3)
    vur = P.ws("D31", 3) - 0.05                                                        # "Hiç": sehpaya çarpar
    H.jest(bab, "elR", vur - 0.2, (190, -470), (230, -400), sure=0.15)
    P.es(vur, "efekt/el_tabak_tak", 0.55); P.es(vur + 0.02, "efekt/b9_su_sise", 0.25)
    cW = [[0, -2.0, 1.6], [P.ws("D31", 5), -2.0, 1.6], [P.ws("D31", 5) + 0.7, -2.75, 1.6]]
    kz = H.karakter("ece_cocuk20", duygu=[[0, "korkmus"]], govdeYon=[[0, H.govde_yon((-2.0, 1.6), kW)]], bak=[[0, 0, 0.05, 0]], kirpmaz=[[0, 99]],
                    elL=[[0, -40, -300]], elR=[[0, 40, -300]])
    A(kz, "omuzKalk", vur, 0); A(kz, "omuzKalk", vur + 0.12, 0.5); A(kz, "omuzKalk", vur + 0.7, 0.2)
    A(kz, "duygu", vur + 0.05, "korkuGercek")
    kz["yuru"] = [[P.ws("D31", 5), P.ws("D31", 5) + 0.7]]                               # geri geri, karanlığa
    EVS = {"film": "saturate(0.6) contrast(1.1) brightness(0.92)", "ton": [{"renk": "#4a6a8a", "k": 0.16, "mod": "soft-light"}], "vinyet": 0.55, "gren": 0.05}
    P.SET["salonRuya"] = {"ampul": [[0, 0]], "esyaYok": ["ampul"],
                          "ayar": {"isik": {"karanlik": 0.34, "renk": "#0a0c14"},
                                   "pencereler": [{"ad": "p", "duvar": "z2", "a": -0.4, "b": 1.3, "alt": 0.9, "ust": 2.2, "dis": "gece", "gunes": [-0.15, -0.35, -0.92], "gunesRenk": "#8aa0c8", "gunesGuc": 0.3, "perde": {"renk": "#4a2a2a", "acik": 0.3}, "cizgiYuzey": ["zemin"]}],
                                   "kapilar": [{"ad": "kapi", "duvar": "z1", "a": -0.5, "b": 0.4, "renk": "#8a6a4a", "acik": 0.0}, {"ad": "kapiK", "duvar": "x1", "a": 1.15, "b": 2.05, "renk": "#8a6a4a", "acik": 0.8, "arka": "karanlik"}],
                                   "kar": {"anahtar": {"renk": "#9ab8e0", "guc": 0.75, "yumusak": 1.3, "genis": 0.8, "golge": "#0a1020"}, "dolgu": 0.34, "kenar": {"aci": 70, "renk": "#7a9ad0", "guc": 0.45}, "sekme": {"aci": 90, "renk": "#2a3448", "guc": 0.15}, "hacim": 0.3, "ortam": "#7a88a8"},
                                   "anahtar": [2.1, 0.9, 2.2]},
                          "esyaEk": [{"ad": "sise1", "tur": "sise", "x": -0.72, "z": 3.15, "yon": 115, "devrik": 1, "gol": True},
                                     {"ad": "sise2", "tur": "sise", "x": -0.62, "z": 1.62, "y": 0.42, "dolu": 0.15}]}
    t2 = t
    ots = B([1.3, 1.35, 4.0], [bas(kW, 1.1), bas((-2.0, 1.6), 1.0)], fov=46, yuzY=800)
    P.plan(t2, "s9b", "salonRuya", [[t2, *ots], [P.ve("D31") + 0.7, *B([1.15, 1.33, 3.9], [bas(kW, 1.1), bas((-2.0, 1.6), 1.0)], fov=40, yuzY=800)]],
           kisiler=["SE", "KZ"], elde=0.15, **EVS)
    P.es(t, "efekt/b11_cizirti", 0.05, sure=P.ve("D31") + 1.2 - t, zarf=[[0, 0], [0.3, 1], [P.ve("D31") + 0.9 - t, 1], [P.ve("D31") + 1.2 - t, 0]])
    P.son = P.ve("D31") + 1.2
    P.KIS += [kisi("D3", "deniz_dr20", DW, dq, boy=1.66), kisi("D3k", "deniz_dr20", DW, dk, boy=1.66), kisi("D3o", "deniz_dr20", (-0.2, 3.25), do, boy=1.66, taban=[[0, -0.2]]),
              kisi("M3", "meric_dr20", MW, mq, boy=1.8, taban=[[0, -0.2]]),
              kisi("B", "berkay", bW, bq, boy=1.76, set="servis", taban=[[0, -0.05]]), kisi("SB", "sabri_yasli20", sW, sq, boy=1.74, set="servis"),
              kisi("ES", "ece_sivil", eW, eq, boy=1.62, set="servis"),
              kisi("AN", "anne_elbise20", anV, aq, boy=1.62, set="vezne"), kisi("EC", "ece_cocuk20", ecV, cq, boy=1.24, set="vezne"),
              kisi("V", "vezne20", (0.95, 4.85), vq, boy=1.66, set="vezne", taban=[[0, -0.2]]),
              kisi("SE", "sabri_yasli20", kW, bab, boy=1.74, set="salonRuya", taban=[[0, -0.2]]),
              kisi("KZ", "ece_cocuk20", cW, kz, boy=1.24, set="salonRuya")]
    P.amb = {"name": "ortam/oda_tonu", "volume": 0.03, "zarf": [[0, 1], [P.son, 1]]}
    P.es(T["C1"], "ortam/hastane", 0.035, sure=T["D3"] - T["C1"], zarf=[[0, 0], [0.4, 1], [T["D3"] - T["C1"] - 0.3, 1], [T["D3"] - T["C1"], 0]])
    P.es(T["VEZ"], "ortam/hastane", 0.03, sure=T["SAB"] - T["VEZ"], zarf=[[0, 0], [0.4, 1], [T["SAB"] - T["VEZ"] - 0.3, 1], [T["SAB"] - T["VEZ"], 0]])
    P.es(T["EV"], "ortam/saat_tiklama", 0.035, sure=P.son - T["EV"], zarf=[[0, 0], [0.3, 1], [P.son - T["EV"] - 0.3, 1], [P.son - T["EV"], 0]])
    return P, T


# ====================================================================== P4 · GECELER
def p4():
    P = Parca("p4", "doktorOda")
    P.SET["doktorOda"] = dict(DOKTOR)
    S = {"vinyet": 0.42, "gren": 0.04, **GER}
    GECE = {"vinyet": 0.55, "gren": 0.05, **GER, "film": "saturate(0.6) contrast(1.06) brightness(0.9)"}
    GK = {**GECE, "film": "saturate(0.5) contrast(1.1) brightness(0.8)"}
    T = {}
    do = H.karakter("deniz_dr20", duygu=[[0, "yorgun"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(DW, MW)]], bak=[[0, 0.1, 0.0, 0.0]],
                    elR=[[0, 100, -440]], elL=[[0, -100, -440]])
    # S1 Deniz: "Ece de uzun süredir hayal dünyası ve gerçek dünyayı ayırt edemez oldu." -> gece dizisi; her biri tek pratik ışık, arada dizideki karşılığı
    T["GECE"] = 0.0
    D32 = P.line("D32", 0.2, "deniz_dr20", 0.9, q=do)
    A(do, "bak", D32 + 0.5, -0.3, 0.2, -0.25)
    P.plan(0.0, "s1", "doktorOda", [[0, *ots_deniz(34, 0.05, 1.3)], [1.6, *ots_deniz(32, 0.15, 1.3)]], kisiler=["D4", "M4"], elde=0.12, kisiBlur={"M4": [[0, 7]]}, **S)
    t = fr(P.ws("D32", 4) - 0.15)                                                      # "hayal"
    fq = H.karakter("hemsire20", duygu=[[0, "notr"]], govdeYon=[[0, 0]], bak=[[0, 0, 0.1, 0]], elR=[[0, 150, -560]], elPozR=[[0, "tut"]], tutR=[[0, "fener"]], yuru=[[t - 0.5, t + 1.4]])
    fW = [[0, 1.0, 9.8], [t - 0.5, 1.0, 9.8], [t + 1.4, 1.0, 7.6]]
    P.plan(t, "s1a", "servis", H.kam3(1.3, 1.45, 5.2, 1.0, 1.35, 9.0, 40), kisiler=["F4"], elde=0.2, **GK)
    P.es(t, "b20/fener_tik", 0.4)
    ta = fr(P.ws("D32", 6) - 0.05)                                                    # "ve gerçek": dizideki karşılığı
    P.plan(ta, "s1a2", "servis", H.kam3(1.3, 1.45, 5.2, 1.0, 1.35, 9.0, 40), kisiler=["F4"], esles=[{"tip": "kare", "src": "b21/esles/b14_fener.jpg", "r": [ta, ta + 0.5]}], **GK)
    tb = fr(ta + 0.5)
    yq = H.karakter("yasli_hasta20", duygu=[[0, "yorgun"]], govdeYon=[[0, H.govde_yon((-1.0, 16.6), (1.6, 16.6))]], egil=[[0, 12]], bak=[[0, 0, 0.3, 0]],
                    elR=[[0, 40, -380]], yuru=[[tb - 0.6, tb + 1.8]])
    yW = [[0, -1.2, 16.6], [tb - 0.6, -1.2, 16.6], [tb + 1.8, 1.5, 16.6]]
    P.plan(tb, "s1b", "servis", H.kam3(0.7, 0.55, 12.6, 0.7, 1.15, 18.0, 36), kisiler=["Y4"], elde=0.12, **GK)
    P.es(tb, "efekt/b11_cizirti", 0.08, sure=1.6)
    tc = fr(P.ve("D32") - 0.1)
    P.plan(tc, "s1b2", "servis", H.kam3(0.7, 0.55, 12.6, 0.7, 1.15, 18.0, 36), kisiler=["Y4"], esles=[{"tip": "kare", "src": "b21/esles/b17_samara.jpg", "r": [tc, tc + 0.5]}], **GK)
    P.SET["servis"] = {"flor": [[0, 0.12], [tc + 0.49, 0.12], [tc + 0.5, 0.55]]}
    # S2 hemşire masası, müşteri gözü: "Sakinleşsin diye hemşire masaya oturtuyor. O orayı kasa sanıyor." (üst yarıda dizideki kasa)
    t = fr(tc + 0.5)
    T["KASA"] = t
    eW = (1.85, 6.15)
    eq = H.karakter("ece_hasta20_yelek", duygu=[[0, "notr"]], otur=[[0, 99]], govdeYon=[[0, 0]], bak=[[0, 0, 0.42, 0]],
                    elR=[[0, 70, -520]], elPozR=[[0, "tut"]], tutR=[[0, "barkodOkuyucuIsik"]],
                    elL=[[0, -170, -470]], elPozL=[[0, "tut"]], tutL=[[0, "ilacKutu"]])
    D13 = P.line("D13", t + 0.1, "deniz_dr20", 0.9)
    gecis = [t + 0.3 + 1.45 * i for i in range(4)]
    for g in gecis:                                                                    # kutu okuyucudan geçer: bip
        H.jest(eq, "elL", g, (-170, -470), (-30, -540), sure=0.35)
        H.jest(eq, "elL", g + 0.75, (-30, -540), (-170, -470), sure=0.35)
        P.es(g + 0.5, "efekt/barkod_bip", 0.4)
    A(eq, "duygu", t, "notr"); A(eq, "duygu", t + 1.2, "mutlu")
    hq = H.karakter("hemsire20", duygu=[[0, "mutlu"]], govdeYon=[[0, -30]], bak=[[0, -0.3, 0.35, -0.25]], jest=[[0, "kollarBagli"]])
    A(hq, "tilt", t + 1.0, 0); A(hq, "tilt", t + 1.6, 6)
    kas = P.ws("D13", 5)
    kS = B([1.85, 1.38, 4.3], [bas(eW, 1.4)], fov=38, yuzY=900)
    P.plan(t, "s2", "servis", [[t, *kS], [P.ve("D13"), *B([1.85, 1.38, 4.45], [bas(eW, 1.4)], fov=35, yuzY=900)]], kisiler=["E4", "H4"], elde=0.15,
           esles=[{"tip": "bolunmus", "src": "b21/esles/b2_kasa_77.jpg", "r": [kas, P.ve("D13") + 0.2], "odak": [50, 45], "giris": True}], **GECE)
    # S3 [D] hemşirenin omzu üstünden: hemşire kutuyu masaya bırakır, Ece okutur (bip), başını kaldırıp ona müşterisine gülümser gibi gülümser
    #    | "Hepimiz onun müşterisiyiz."
    t = fr(P.ve("D13") + 0.2)
    T["MUS"] = t
    D34 = P.line("D34", t + 0.35, "deniz_dr20", 0.85)
    ok = t + 0.25
    A(hq, "jest", t, None); A(hq, "elR", t, 150, -520); A(hq, "elPozR", t, "tut"); A(hq, "tutR", t, "ilacKutu")
    H.jest(hq, "elR", t + 0.05, (150, -520), (120, -600), sure=0.3); A(hq, "tutR", t + 0.4, None); A(hq, "elPozR", t + 0.4, "rahat")
    H.jest(eq, "elL", ok + 0.2, (-170, -470), (-30, -540), sure=0.3); P.es(ok + 0.55, "efekt/barkod_bip", 0.45)
    H.jest(eq, "elL", ok + 0.85, (-30, -540), (-170, -470), sure=0.3)
    A(eq, "bak", ok + 0.7, 0, 0.42, 0); A(eq, "bak", ok + 0.95, 0.25, 0.0, -0.3); A(eq, "duygu", ok + 1.0, "gulen")
    goz_kirp(eq, ok + 1.6)
    P.plan(t, "s3", "servis", [[t, *B([2.5, 1.42, 3.85], [bas(eW, 1.35), bas((2.6, 6.35), 1.5)], fov=36, yuzY=760)], [P.ve("D34") + 0.4, *B([2.45, 1.42, 4.0], [bas(eW, 1.35), bas((2.6, 6.35), 1.5)], fov=33, yuzY=760)]],
           kisiler=["E4", "H4"], elde=0.12, **GECE)
    # S4 Deniz, yumuşar: "Ah canım ya, ürkek de bir kız. Her şeyden korkuyor."
    t = fr(P.ve("D34") + 0.4)
    T["URK"] = t
    D35 = P.line("D35", t + 0.1, "deniz_dr20", 0.9, q=do)
    A(do, "duygu", t, "zorGulumse"); A(do, "bak", t, 0.1, 0.0, 0.0); A(do, "duygu", P.ws("D35", 7), "uzgun"); A(do, "tilt", t + 0.3, 0); A(do, "tilt", t + 0.8, -5)
    P.plan(t, "s4", "doktorOda", [[t, *ots_deniz(33, 0.1, 1.3)], [P.ve("D35"), *ots_deniz(31, 0.2, 1.3)]], kisiler=["D4", "M4"], elde=0.12, kisiBlur={"M4": [[0, 7]]}, **S)
    # S5 ziyaret salonu: küçük kız çikolatayla yaklaşır, uzatır; Ece geriler, elleri göğsünde, nefesi daralır | D36 biter biter: ÇIĞLIK
    t = fr(P.ve("D35") + 0.1)
    T["CIK"] = t
    D36 = P.line("D36", t + 0.1, "deniz_dr20", 0.9)
    uz = P.ws("D36", 6)                                                                # "uzattı"
    kW = [[0, 0.35, 3.25], [t + 0.3, 0.35, 3.25], [uz, -0.55, 3.3]]
    kq = H.karakter("kiz724", duygu=[[0, "mutlu"]], govdeYon=[[0, H.govde_yon((0.35, 3.25), (-1.3, 3.4))]], bak=[[0, 0, -0.1, 0]], yuru=[[t + 0.3, uz]],
                    elR=[[0, 118, -440]], elPozR=[[0, "tut"]], tutR=[[0, "cikolata"]])
    H.jest(kq, "elR", uz - 0.1, (118, -440), (210, -560), sure=0.4)
    hqz = H.karakter("ece_hasta20", duygu=[[0, "notr"]], govdeYon=[[0, H.govde_yon((-1.3, 3.4), (-0.15, 3.3))]], bak=[[0, 0, 0.2, 0]])
    gr = uz + 0.3
    hW = [[0, -1.3, 3.4], [gr, -1.3, 3.4], [gr + 1.4, -1.85, 3.5]]
    hqz["yuru"] = [[gr, gr + 1.4]]
    A(hqz, "duygu", gr - 0.2, "korkmus"); A(hqz, "kirpmaz", gr - 0.1, 99); A(hqz, "omuzKalk", gr, 0); A(hqz, "omuzKalk", gr + 0.3, 1)
    H.jest(hqz, "elR", gr, (118, -440), (60, -600), sure=0.3); H.jest(hqz, "elL", gr, (-118, -440), (-60, -600), sure=0.3)
    A(hqz, "duygu", P.ws("D36", 10), "korkuGercek"); A(hqz, "nefesKesik", P.ws("D36", 10), 1)
    A(kq, "duygu", gr + 0.8, "saskin")
    P.plan(t, "s5", "ziyaret", [[t, *B([1.5, 1.5, 0.9], [bas((-1.3, 3.4), 1.5), bas((0.2, 3.3), 1.1)], fov=46, yuzY=820)], [gr + 1.4, *B([1.35, 1.5, 1.1], [bas((-1.6, 3.45), 1.5), bas((-0.4, 3.3), 1.1)], fov=40, yuzY=820)]],
           kisiler=["K4", "EZ4", "AD4"], elde=0.2, **SICAK)
    P.es(uz - 0.3, "efekt/el_ambalaj", 0.3)
    # Ece yakın (kızın arkasından, çikolata önde flu): korku büyür ... çığlık
    t1 = fr(P.ws("D36", 11) - 0.1)
    P.plan(t1, "s5b", "ziyaret", [[t1, *B([-0.2, 1.3, 2.7], [bas((-1.85, 3.5), 1.5)], fov=30, yuzY=700)], [P.ve("D36") + 0.1, *B([-0.3, 1.32, 2.85], [bas((-1.85, 3.5), 1.5)], fov=26, yuzY=700)]],
           kisiler=["K4", "EZ4"], elde=0.1, kisiBlur={"K4": [[t1, 6]]}, **SICAK)
    E15 = P.line("E15", fr(P.ve("D36") + 0.12), "ece_hasta20", 1.0, q=hqz)
    A(hqz, "duygu", E15, "dehset"); A(hqz, "egil", E15, 0); A(hqz, "egil", E15 + 0.15, -8)
    # adam (babası) kızı nazikçe geri çeker; kız ağlamaklı
    aW = [[0, 0.75, 3.9], [E15, 0.75, 3.9], [E15 + 0.7, 0.05, 3.55]]
    aq = H.karakter("adam724", duygu=[[0, "notr"]], govdeYon=[[0, H.govde_yon((0.75, 3.9), (-0.55, 3.3))]], bak=[[0, 0, 0.2, 0]], yuru=[[E15, E15 + 0.7]])
    A(aq, "duygu", E15 + 0.3, "mahcup")
    H.jest(aq, "elR", E15 + 0.7, (118, -440), (200, -560), sure=0.35)
    A(kq, "duygu", E15 + 0.1, "korkmus"); A(kq, "omuzKalk", E15 + 0.05, 1)
    t2 = fr(E15 + 0.55)
    P.plan(t2, "s5c", "ziyaret", [[t2, *B([1.35, 1.5, 1.1], [bas((-1.85, 3.5), 1.5), bas((-0.4, 3.3), 1.1)], fov=42, yuzY=820)], [P.ve("E15") + 0.4, *B([1.4, 1.5, 1.0], [bas((-1.85, 3.5), 1.5), bas((-0.4, 3.3), 1.1)], fov=44, yuzY=820)]],
           kisiler=["K4", "EZ4", "AD4"], elde=0.25, **SICAK)
    t3 = fr(P.ve("E15") + 0.4)
    P.plan(t3, "s5d", "ziyaret", B([1.4, 1.5, 1.0], [bas((-1.85, 3.5), 1.5), bas((-0.4, 3.3), 1.1)], fov=44, yuzY=820), kisiler=["K4", "EZ4", "AD4"],
           esles=[{"tip": "kare", "src": "b21/esles/b2_kiz.jpg", "r": [t3, t3 + 0.6]}], **SICAK)
    # S6 koridor: süpürgelikte parmak boyu hamamböceği (önde net), Ece arkada; dizleri çözülür | "Ufak bir hamamböceği gördü, hüngür hüngür ağladı korkudan."
    t = fr(t3 + 0.6)
    T["BOC"] = t
    D37 = P.line("D37", t + 0.1, "deniz_dr20", 0.9)
    yi = P.ws("D37", 4) - 0.25
    xW = (-1.12, 9.3)
    xq = H.karakter("ece_hasta20", duygu=[[0, "notr"]], govdeYon=[[0, 180]], bak=[[0, 0, 0.1, 0]], yuru=[[t - 0.5, t + 0.5]])
    xw = [[0, -1.0, 10.6], [t - 0.5, -1.0, 10.6], [t + 0.5, *xW]]
    A(xq, "bak", t + 0.5, 0, 0.5, 0); A(xq, "duygu", t + 0.65, "korkuGercek"); A(xq, "kirpmaz", t + 0.6, 99)
    A(xq, "govdeYon", t + 0.75, 180); A(xq, "govdeYon", t + 1.1, H.govde_yon(xW, (0.5, 9.3)))
    A(xq, "otur", yi - 0.05, 99)
    P.plan(t, "s6", "servis", [[t, *H.kam3(-1.2, 0.2, 7.2, -1.15, 0.3, 9.3, 48)], [yi + 0.9, *H.kam3(-1.2, 0.2, 7.25, -1.15, 0.25, 9.3, 46)]], kisiler=["X4", "BK4"],
           elde=0.12, kisiBlur={"X4": [[t, 5]]}, **GECE)
    P.YAR.append({"ad": "BK4", "tur": "bocek", "w": [[0, -1.32, 8.0], [t + 0.6, -1.32, 8.0], [t + 2.4, -1.33, 8.25]], "boy": 0.1, "taban": [[0, 0.0]], "set": "servis",
                  "q": {"acil": 1, "kanat": 0.1, "mand": 0.3, "egil": 0.2, "anten": 700, "antenSal": 1.6, "kalinti": 0, "salya": 0, "saldir": 0.1, "isik": 1, "nefes": 1}})
    P.es(t + 0.4, "efekt/el_kucuk_bocek", 0.25)
    t1 = fr(yi + 0.1)                                                                 # hareket üstünde kesme: çöküşün ortası
    T["AGL"] = t1
    cq = H.karakter("ece_hasta20", duygu=[[0, "agliyor"]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(xW, (0.5, 9.3))]], bak=[[0, 0, 0.4, 0]], egil=[[0, 10]], jest=[[0, "ellerYuzde"]])
    for i in range(16):
        A(cq, "omuzKalk", t1 + 0.22 * i, 0.6 if i % 2 else 0.0)
    P.es(t1, "b20/v/E09", 0.75, sure=4.0, zarf=[[0, 1], [3.5, 1], [4.0, 0]])
    son = P.ve("D37") + 1.0
    P.plan(t1, "s6b", "servis", [[t1, *B([0.35, 1.05, 8.9], [(-1.19, 1.15, 9.05)], fov=40, yuzY=760)], [t1 + 0.5, *B([0.35, 1.0, 8.9], [(-1.19, 1.0, 9.05)], fov=40, yuzY=760)], [son, *B([0.25, 1.0, 8.95], [(-1.19, 1.0, 9.05)], fov=36, yuzY=760)]],
           kisiler=["X4c"], elde=0.12, **GECE)
    P.son = son
    P.KIS += [kisi("D4", "deniz_dr20", (-0.2, 3.25), do, boy=1.66, taban=[[0, -0.2]]),
              kisi("M4", "meric_dr20", MW, H.karakter("meric_dr20", duygu=[[0, "dusunceli"]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(MW, DW)]], bak=[[0, 0, 0.05, 0]],
                                                      elL=[[0, -70, -470]], elPozL=[[0, "tut"]], tutL=[[0, "pano"]], elR=[[0, 40, -500]], elPozR=[[0, "tut"]], tutR=[[0, "kalem"]]), boy=1.8, taban=[[0, -0.2]]),
              kisi("E4", "ece_hasta20_yelek", eW, eq, boy=1.62, set="servis", taban=[[0, -0.05]]),
              kisi("H4", "hemsire20", (2.6, 6.35), hq, boy=1.66, set="servis"),
              kisi("F4", "hemsire20", fW, fq, boy=1.66, set="servis"),
              kisi("Y4", "yasli_hasta20", yW, yq, boy=1.58, set="servis"),
              kisi("K4", "kiz724", kW, kq, boy=1.18, set="ziyaret"), kisi("EZ4", "ece_hasta20", hW, hqz, boy=1.62, set="ziyaret"),
              kisi("AD4", "adam724", aW, aq, boy=1.8, set="ziyaret"),
              kisi("X4", "ece_hasta20", xw, xq, boy=1.62, set="servis", taban=[[0, 0], [yi - 0.05, 0], [yi + 0.8, -0.48]]),
              kisi("X4c", "ece_hasta20", xW, cq, boy=1.62, set="servis", taban=[[0, -0.3], [t1, -0.3], [t1 + 0.45, -0.5], [t1 + 0.6, -0.48]])]
    P.amb = {"name": "ortam/oda_tonu", "volume": 0.03, "zarf": [[0, 1], [P.son, 1]]}
    a, b = T["KASA"], T["URK"]
    P.es(a, "ortam/hastane", 0.03, sure=b - a, zarf=[[0, 0], [0.4, 1], [b - a - 0.3, 1], [b - a, 0]])
    P.es(a, "ortam/saat_tiklama", 0.03, sure=b - a, zarf=[[0, 0], [0.4, 1], [b - a - 0.3, 1], [b - a, 0]])
    P.es(T["CIK"], "ortam/hastane", 0.03, sure=P.son - T["CIK"], zarf=[[0, 0], [0.4, 1], [P.son - T["CIK"] - 0.3, 1], [P.son - T["CIK"], 0]])
    return P, T


# ====================================================================== P5 · BAHÇE, MERT, BABA
def p5():
    P = Parca("p5", "bahce")
    P.SET["doktorOda"] = dict(DOKTOR)
    S = {"vinyet": 0.42, "gren": 0.04, **GER}
    T = {}
    BAH = {"bank": [{"x": 0, "z": 4, "yon": 0}], "kule": {"x": 0.72, "z": 4.05, "yon": 0, "y": 0.46},
           "sira": [{"x0": -0.9, "z0": 2.7, "dx": 0.3, "dz": 0, "n": 7, "yon": 180}, {"x0": -0.75, "z0": 2.25, "dx": 0.3, "dz": 0, "n": 6, "yon": 180},
                    {"x0": -0.6, "z0": 1.8, "dx": 0.3, "dz": 0, "n": 5, "yon": 180}],
           "cuceler": [{"x": 0.05, "z": 3.15, "yon": 180, "renk": 2, "fener": True, "olcek": 1.1}], "saat": "ogleden", "gunes": [-0.5, -0.7, 0.5]}
    P.SET["bahce"] = BAH
    # S1 bahçe: Ece bankta, karşısında sıra sıra cüceler; bahçıvan fenerli cüceyi en öne koyar
    #   | "Tek arkadaşı da şu dışarıdaki süs olan bahçe cüceleri. Hava almaya çıkınca onlarla konuşur."
    #   [D] "onlarla konuşur"da Ece öne eğilip en öndeki cüceye sessizce bir şey anlatır (ses yok, dudakları kıpırdar), güler
    eW = (-0.2, 4.0)
    eq = H.karakter("ece_hasta20", duygu=[[0, "mutlu"]], otur=[[0, 99]], govdeYon=[[0, -40]], bak=[[0, 0.25, 0.35, 0.3]], elR=[[0, 70, -420]], elL=[[0, -70, -420]])
    goz_kirp(eq, 1.6); goz_kirp(eq, 3.9)
    gW = (-1.25, 3.0)
    gq = H.karakter("bahcivan20", duygu=[[0, "kararli"]], govdeYon=[[0, H.govde_yon(gW, (0.05, 3.15))]], egil=[[0, 16], [1.2, 16], [1.8, 3]], bak=[[0, 0, 0.6, 0], [1.4, 0, 0.6, 0], [1.9, 0, 0.1, 0]],
                    elR=[[0, 150, -300], [1.2, 150, -300], [1.8, 118, -440]], elL=[[0, -150, -300], [1.2, -150, -300], [1.8, -118, -440]])
    D38 = P.line("D38", 0.15, "deniz_dr20", 0.9)
    P.es(1.15, "efekt/b13_porselen_tik", 0.35)
    kn = P.ws("D38", 12) - 0.1                                                         # "onlarla konuşur"
    A(eq, "egil", kn - 0.3, 0); A(eq, "egil", kn, 10); A(eq, "bak", kn - 0.3, 0.2, 0.3, 0.3)
    eq["konus"] = eq.get("konus", []) + [{"t": R3(kn + 0.1), "cues": [{"t": 0.0, "v": "E"}, {"t": 0.14, "v": "L"}, {"t": 0.3, "v": "A"}, {"t": 0.45, "v": "M"}, {"t": 0.58, "v": "I"}, {"t": 0.74, "v": "X"}, {"t": 0.9, "v": "O"}, {"t": 1.05, "v": "L"}, {"t": 1.2, "v": "A"}, {"t": 1.38, "v": "X"}]}]
    A(eq, "duygu", kn + 1.5, "gulen"); A(eq, "tilt", kn + 1.5, 0); A(eq, "tilt", kn + 1.8, 7)
    G01 = P.line("G01", fr(P.ve("D38") + 0.1), "bahcivan20", 0.55, q=gq)
    A(gq, "elR", G01 + 0.3, 118, -440); H.jest(gq, "elR", G01 + 0.4, (118, -440), (150, -520), sure=0.4)
    A(gq, "duygu", P.ve("G01") - 0.3, "mutlu")
    k1 = B([1.9, 0.8, 0.1], [bas(eW, 1.15), bas(gW, 1.5)], fov=52, yuzY=760)
    P.plan(0.0, "s1", "bahce", [[0, *k1], [kn - 0.4, *B([1.8, 0.8, 0.3], [bas(eW, 1.15), bas(gW, 1.5)], fov=44, yuzY=760)]], kisiler=["E5", "G5"], elde=0.2, **S)
    # "konuşur": cücelerin arasından Ece'ye (alçak, cüce omzu önde flu)
    t = fr(kn - 0.35)
    P.plan(t, "s1k", "bahce", [[t, *B([1.55, 0.8, 2.05], [bas(eW, 1.34)], fov=38, yuzY=760)], [P.ve("D38") + 0.1, *B([1.5, 0.8, 2.15], [bas(eW, 1.34)], fov=35, yuzY=760)]],
           kisiler=["E5"], elde=0.1, **S)
    t = fr(P.ve("D38") + 0.1)
    P.plan(t, "s1g", "bahce", B([1.8, 0.8, 0.3], [bas(eW, 1.15), bas(gW, 1.5)], fov=44, yuzY=760), kisiler=["E5", "G5"], elde=0.2, **S)
    t = fr(P.ve("G01") - 0.1)
    P.plan(t, "s1b", "bahce", B([1.8, 0.8, 0.3], [bas(eW, 1.15), bas(gW, 1.5)], fov=44, yuzY=760), kisiler=["E5", "G5"],
           esles=[{"tip": "kare", "src": "b21/esles/b14_miting.jpg", "r": [t, t + 0.6]}], **S)
    # S1c Meriç not alır (Deniz'in omzu üstünden), kalem durur
    t = fr(t + 0.6)
    T["NOT"] = t
    mn = H.karakter("meric_dr20", duygu=[[0, "dusunceli"]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(MW, DW)]], bak=[[0, 0, 0.45, 0]],
                    elL=[[0, -70, -470]], elPozL=[[0, "tut"]], tutL=[[0, "pano"]], elR=[[0, 40, -500]], elPozR=[[0, "tut"]], tutR=[[0, "kalem"]])
    for i in range(10):
        A(mn, "elR", t + 0.1 + 0.11 * i, 40 + (12 if i % 2 else -8), -500 + (5 if i % 3 == 0 else -3))
    A(mn, "elR", t + 1.2, 40, -500)
    P.es(t + 0.1, "efekt/el_kalem_uzun_cizgi", 0.35)
    P.plan(t, "s1c", "doktorOda", B([-1.05, 1.5, 3.1], [bas(MW, 1.2)], fov=32, yuzY=720), kisiler=["D5", "M5n"], elde=0.15, kisiBlur={"D5": [[0, 7]]}, **S)
    # S2 bankın ucu: hırka kulesi | "O hırkalı cüceler ise... Mert."
    t = fr(t + 1.25)
    T["HIR"] = t
    D39 = P.line("D39", t + 0.1, "deniz_dr20", 0.9)
    P.plan(t, "s2", "bahce", [[t, *B([1.75, 1.1, 2.55], [(0.72, 1.1, 4.05)], fov=46, yuzY=900)], [P.ve("D39") + 0.2, *B([1.65, 1.1, 2.7], [(0.72, 1.1, 4.05)], fov=42, yuzY=900)]],
           kisiler=["E5"], elde=0.12, **S)
    t1 = fr(P.ws("D39", 4) - 0.1)
    P.plan(t1, "s2b", "bahce", B([1.65, 1.1, 2.7], [(0.72, 1.1, 4.05)], fov=42, yuzY=900), kisiler=["E5"],
           esles=[{"tip": "kare", "src": "b21/esles/b19_mert.jpg", "r": [t1, t1 + 0.6]}], **S)
    # S2c Meriç kalemi bırakır, başını kaldırır: "Mert?"
    t = fr(max(t1 + 0.6, P.ve("D39") + 0.05))
    A(mn, "bak", t, 0, 0.45, 0); A(mn, "bak", t + 0.25, 0, 0.05, 0); A(mn, "duygu", t + 0.2, "saskin")
    M09 = P.line("M09", t + 0.35, "meric_dr20", 0.9, q=mn)
    P.plan(t, "s2c", "doktorOda", [[t, *B([-1.05, 1.5, 3.1], [bas(MW, 1.2)], fov=32, yuzY=720)], [P.ve("M09") + 0.2, *B([-1.0, 1.5, 3.2], [bas(MW, 1.2)], fov=30, yuzY=720)]],
           kisiler=["D5", "M5n"], elde=0.15, kisiBlur={"D5": [[0, 7]]}, **S)
    # S3 Deniz: "Bir hastamızdı. Çamaşırhanede çalışırdı." -> çamaşırhane: Mert katlı havlularla çıkar, Ece kapı aralığından bakıp gülümser
    t = fr(P.ve("M09") + 0.2)
    T["MERT"] = t
    do = H.karakter("deniz_dr20", duygu=[[0, "uzgun"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(DW, MW)]], bak=[[0, 0.1, 0.0, 0.0]],
                    elR=[[0, 100, -440]], elL=[[0, -100, -440]])
    D23 = P.line("D23", t + 0.05, "deniz_dr20", 0.9, q=do)
    A(do, "bak", D23 + 0.6, -0.3, 0.2, -0.25)                                             # pencereye, bahçeye
    P.plan(t, "s3", "doktorOda", ots_deniz(33, 0.1, 1.3), kisiler=["D5", "M5"], elde=0.12, kisiBlur={"M5": [[0, 7]]}, **S)
    tc = fr(P.ws("D23", 2) - 0.1)
    mW = [[0, -1.05, 4.75], [tc - 0.2, -1.05, 4.75], [tc + 2.0, -0.7, 2.7]]
    mq = H.karakter("mert_hasta20", duygu=[[0, "mutlu"]], govdeYon=[[0, H.govde_yon((-1.05, 4.75), (-0.7, 2.7))]], bak=[[0, 0, 0.15, 0]], yuru=[[tc - 0.2, tc + 2.0]],
                    elR=[[0, 60, -540]], elL=[[0, -60, -540]], elPozR=[[0, "tut"]], elPozL=[[0, "tut"]], tutR=[[0, "havluYigin"]])
    A(mq, "bak", tc + 1.6, 0.4, 0.05, 0.35)                                               # kapıdaki Ece'ye bakar, gülümser
    cW = (0.85, 1.7)
    cq = H.karakter("ece_hasta20", duygu=[[0, "notr"]], govdeYon=[[0, H.govde_yon(cW, (-0.8, 3.2))]], bak=[[0, 0, 0.1, 0]])
    A(cq, "duygu", tc + 2.1, "mutlu"); A(cq, "tilt", tc + 2.1, 0); A(cq, "tilt", tc + 2.6, -6)
    CS = {**SICAK, "film": "saturate(0.75) sepia(0.08) contrast(1.03)"}
    P.plan(tc, "s3b", "camasirhane", [[tc, *B([0.2, 1.5, 0.35], [bas((-1.0, 4.4), 1.5)], fov=44, yuzY=760)], [tc + 1.9, *B([0.15, 1.5, 0.45], [bas((-0.75, 3.0), 1.5)], fov=42, yuzY=760)]],
           kisiler=["MH5", "EC5"], elde=0.15, **CS)
    te = fr(tc + 1.9)
    P.plan(te, "s3c", "camasirhane", [[te, *B([0.2, 1.48, 3.0], [bas(cW, 1.5)], fov=30, yuzY=720)], [P.ve("D23") + 0.35, *B([0.22, 1.48, 2.9], [bas(cW, 1.5)], fov=27, yuzY=720)]],
           kisiler=["MH5", "EC5"], elde=0.12, kisiBlur={"MH5": [[te, 5]]}, **CS)
    P.es(tc, "b20/camasirhane", 0.05, sure=P.ve("D23") + 0.35 - tc, zarf=[[0, 0], [0.3, 1], [P.ve("D23") + 0.1 - tc, 1], [P.ve("D23") + 0.35 - tc, 0]])
    # S4 Deniz'in tek kırılması: "İntihar. Geçen gün..." (durur) "Ece buldu."
    t = fr(P.ve("D23") + 0.35)
    T["DUN"] = t
    dq = H.karakter("deniz_dr20", duygu=[[0, "uzgun"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(DW, MW)]], bak=[[0, 0.1, 0.1, 0.0]],
                    elR=[[0, 100, -440]], elL=[[0, -100, -440]])
    D40 = P.line("D40", t + 0.1, "deniz_dr20", 0.9, q=dq)
    A(dq, "bak", P.ws("D40", 1) - 0.1, 0.05, 0.45, 0.0); A(dq, "yutkun", P.ws("D40", 2) + 0.5, 1); A(dq, "dudakTitre", P.ws("D40", 2) + 0.6, 0.5)   # gözü masaya; yutkunur
    A(dq, "bak", P.ws("D40", 3) - 0.1, 0.1, 0.15, 0.0)
    P.plan(t, "s4", "doktorOda", [[t, *B([0.95, 1.3, 1.6], [bas((-0.2, 3.25), 1.32)], fov=26, yuzY=700)], [P.ve("D40") + 0.6, *B([0.9, 1.3, 1.75], [bas((-0.2, 3.25), 1.32)], fov=22, yuzY=700)]],
           kisiler=["D5d", "M5"], elde=0.1, kisiBlur={"M5": [[0, 7]]}, **S)
    # S5 koridor 12:41: Ece elinde çelik ilaç kabı, bir kapının aralığına bakar (yalnız yüzü); kap düşer: Tın; 1 sn TAM sessizlik
    t = fr(P.ve("D40") + 0.45)
    T["TIN"] = t
    xW = (-0.85, 9.45)
    xq = H.karakter("ece_hasta20", duygu=[[0, "notr"]], govdeYon=[[0, -80]], bak=[[0, -0.2, 0.1, -0.2]], kirpmaz=[[0, 99]],
                    elR=[[0, 90, -520]], elPozR=[[0, "tut"]], tutR=[[0, "celikKap"]])
    dus = t + 1.1
    A(xq, "duygu", t + 0.5, "notr"); A(xq, "duygu", t + 0.9, "sok"); A(xq, "solgun", t + 0.9, 0); A(xq, "solgun", t + 1.4, 0.7)
    A(xq, "tutR", dus, None); A(xq, "elPozR", dus, "acik"); A(xq, "elR", dus, 90, -520); A(xq, "elR", dus + 0.5, 110, -470)
    A(xq, "nefesKesik", t + 0.9, 1)
    P.SET["servis"] = {"flor": [[0, 1]], "kapiAcik": {"oda23": [[0, 0.12]]}}
    P.plan(t, "s5", "servis", [[t, *B([0.6, 1.5, 8.7], [bas(xW, 1.52)], fov=30, yuzY=720)], [dus + 1.4, *B([0.5, 1.5, 8.8], [bas(xW, 1.52)], fov=24, yuzY=720)]],
           kisiler=["X5"], elde=0.08, **S)
    P.es(dus, "b20/tin_kap", 0.9)
    sess = (dus + 1.5, dus + 2.2)                                                         # tam sessizlik (ortam dahil)
    # S6 pencere çerçevesi: önde cüceler net, arkada örtülü sedye bahçe kapısından flu geçer; uzak alarm
    t = fr(sess[1] - 0.3)
    T["SED"] = t
    P.SET["bahce"] = {**BAH, "sedye": {"x": [[0, -10.0], [t, -10.0], [t + 1.8, -4.6]], "z": 6.1}}
    P.plan(t, "s6", "bahce", H.kam3(3.4, 0.8, -0.4, -6.5, 0.85, 6.1, 26), kisiler=[], elde=0.1, bgBlur=[[0, 3.5]], **{k: v for k, v in S.items() if k != "bgBlur"})
    P.es(t + 0.2, "efekt/b12p2_teker", 0.15); P.es(t, "efekt/b12p3s_alarm", 0.06, sure=2.6, zarf=[[0, 0], [0.5, 1], [2.1, 1], [2.6, 0]])
    # BLOK 6. S7 Deniz: "Akşam babası geldi. Sarhoştu."
    t = fr(t + 1.8)
    T["BABA"] = t
    D25 = P.line("D25", t + 0.15, "deniz_dr20", 0.9, q=do)
    A(do, "bak", t, 0.1, 0.05, 0.0); A(do, "duygu", t, "yorgun")
    P.plan(t, "s7", "doktorOda", ots_deniz(33, 0.12, 1.3), kisiler=["D5", "M5"], elde=0.12, kisiBlur={"M5": [[0, 7]]}, **S)
    # S8 ziyaret kapısı: baba sendeleyerek gelir, gözünü kaçırır, iki yüzlüğü avucuna sıkıştırır, gider
    t = fr(P.ve("D25") + 0.1)
    sW = [[0, 0.0, 5.6], [t + 0.1, 0.0, 5.6], [t + 1.1, -0.05, 4.75]]
    sq = H.karakter("sabri_yasli20", duygu=[[0, "mahcup"]], govdeYon=[[0, 0]], bak=[[0, 0.25, 0.35, 0.2]], yuru=[[t + 0.1, t + 1.1]], egil=[[0, 6]],
                    elR=[[0, 118, -440]], elPozR=[[0, "tut"]], tutR=[[0, "yuzluk2"]], elL=[[0, -118, -440]])
    for i in range(8):
        A(sq, "tilt", t + 0.35 * i, (-5 if i % 2 else 5))                                    # sendeler
    S01 = P.line("S01", t + 0.7, "sabri_yasli20", 0.9, q=sq)
    ver = P.ws("S01", 2)
    H.jest(sq, "elR", ver - 0.3, (118, -440), (90, -560), sure=0.35)
    A(sq, "tutR", ver + 0.3, None); A(sq, "elPozR", ver + 0.3, "rahat")
    H.jest(sq, "elR", ver + 0.35, (90, -560), (118, -440), sure=0.35)
    gid = P.ve("S01") + 0.1
    sW += [[gid, -0.05, 4.75], [gid + 1.4, 0.2, 5.8]]
    A(sq, "govdeYon", gid, 0); A(sq, "govdeYon", gid + 0.3, 180); sq["yuru"].append([gid + 0.2, gid + 1.4])
    zW = (-0.05, 4.1)
    zq = H.karakter("ece_hasta20", duygu=[[0, "mutlu"]], govdeYon=[[0, 180]], bak=[[0, 0, 0.1, 0]], elR=[[0, 118, -440]], elL=[[0, -118, -440]])
    H.jest(zq, "elR", ver - 0.35, (118, -440), (80, -540), sure=0.3)                       # avucunu açar
    A(zq, "elPozR", ver - 0.1, "acik"); A(zq, "tutR", ver + 0.3, "yuzluk2"); A(zq, "elPozR", ver + 0.3, "tut")
    A(zq, "bak", ver + 0.4, 0, 0.45, 0); A(zq, "duygu", ver + 0.5, "gulen")                 # paraya bakar, sevinir
    P.plan(t, "s8", "ziyaret", [[t, *B([1.7, 1.5, 4.0], [bas((-0.05, 4.8), 1.6), bas(zW, 1.5)], fov=44, yuzY=760)], [gid + 1.0, *B([1.55, 1.5, 4.1], [bas((-0.05, 4.8), 1.6), bas(zW, 1.5)], fov=40, yuzY=760)]],
           kisiler=["S5", "Z5"], elde=0.2, **SICAK)
    P.es(t + 0.1, "efekt/b13_surunen_adim", 0.3); P.es(ver + 0.1, "efekt/el_para_sayma", 0.3)
    # S9 hemşire masasında tek başına: iki banknotu yan yana düzeltip sayar (B7 el hareketi) -> B7 para
    t = fr(gid + 0.7)
    T["SAY"] = t
    nW = (1.85, 6.15)
    nq = H.karakter("ece_hasta20", duygu=[[0, "mutlu"]], otur=[[0, 99]], govdeYon=[[0, 0]], bak=[[0, 0, 0.5, 0]],
                    elR=[[0, 60, -500]], elL=[[0, -60, -500]], elPozR=[[0, "tut"]], elPozL=[[0, "tut"]], tutR=[[0, "yuzluk2"]], tutL=[[0, "yuzluk2"]])
    E10 = P.line("E10", t + 0.15, "ece_hasta20", 0.75, q=nq)
    for i, w in enumerate(VOICE["E10"]["words"]):
        ts = E10 + VF + w["start"]
        H.jest(nq, "elR" if i % 2 else "elL", ts - 0.05, (60, -500) if i % 2 else (-60, -500), (40, -520) if i % 2 else (-40, -520), sure=0.25)
        H.jest(nq, "elR" if i % 2 else "elL", ts + 0.3, (40, -520) if i % 2 else (-40, -520), (60, -500) if i % 2 else (-60, -500), sure=0.25)
    P.SET["servis"] = {**P.SET["servis"], "flor": [[0, 1], [t - 0.01, 1], [t, 0.6]]}
    P.plan(t, "s9", "servis", [[t, *B([1.85, 1.38, 4.6], [bas(nW, 1.3)], fov=32, yuzY=760)], [P.ve("E10"), *B([1.85, 1.38, 4.75], [bas(nW, 1.3)], fov=29, yuzY=760)]],
           kisiler=["N5"], elde=0.12, **{**S, "film": "saturate(0.65) contrast(1.05) brightness(0.92)"})
    P.es(t + 0.2, "efekt/el_para_sayma", 0.3)
    t1 = fr(P.ve("E10") + 0.1)
    P.plan(t1, "s9b", "servis", B([1.85, 1.38, 4.75], [bas(nW, 1.3)], fov=29, yuzY=760), kisiler=["N5"], esles=[{"tip": "kare", "src": "b21/esles/b7_para.jpg", "r": [t1, t1 + 0.6]}], **S)
    # S10 Deniz: "Ece bilmiyor... çok para sanıyor." / dosyayı Meriç'e doğru iter: "Artık senin." (P6'ya taşar)
    t = fr(t1 + 0.6)
    T["SON"] = t
    fq = H.karakter("deniz_dr20", duygu=[[0, "uzgun"]], kirpmaz=[[0, 99]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(DW, MW)]], bak=[[0, 0.1, 0.05, 0.0]],
                    elR=[[0, 100, -440]], elL=[[0, -100, -440]], elPozR=[[0, "tut"]], tutR=[[0, "dosya"]])
    D26 = P.line("D26", t + 0.05, "deniz_dr20", 0.9, q=fq)
    A(fq, "bak", P.ws("D26", 2) - 0.1, 0.1, 0.35, 0.0); A(fq, "bak", P.ve("D26"), 0.1, 0.05, 0.0)
    D27 = P.line("D27", fr(P.ve("D26") + 0.25), "deniz_dr20", 0.9, q=fq)
    H.jest(fq, "elR", D27 - 0.3, (100, -440), (170, -500), sure=0.45)                       # dosyayı uzatır
    A(fq, "tutR", P.ve("D27") + 0.2, None); A(fq, "elPozR", P.ve("D27") + 0.2, "rahat")
    A(fq, "duygu", P.ve("D27"), "zorGulumse")
    P.plan(t, "s10", "doktorOda", [[t, *ots_deniz(34, 0.1, 1.3)], [P.ve("D27") + 0.5, *ots_deniz(31, 0.25, 1.3)]], kisiler=["D5f", "M5"], elde=0.12, kisiBlur={"M5": [[0, 7]]}, **S)
    P.son = P.ve("D27") + 0.5
    P.KIS += [kisi("E5", "ece_hasta20", eW, eq, boy=1.62, set="bahce", taban=[[0, -0.02]]), kisi("G5", "bahcivan20", gW, gq, boy=1.7, set="bahce"),
              kisi("D5", "deniz_dr20", (-0.2, 3.25), do, boy=1.66, taban=[[0, -0.2]]), kisi("D5d", "deniz_dr20", (-0.2, 3.25), dq, boy=1.66, taban=[[0, -0.2]]),
              kisi("D5f", "deniz_dr20", (-0.2, 3.25), fq, boy=1.66, taban=[[0, -0.2]]),
              kisi("M5n", "meric_dr20", MW, mn, boy=1.8, taban=[[0, -0.2]]),
              kisi("M5", "meric_dr20", MW, H.karakter("meric_dr20", duygu=[[0, "uzgun"]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(MW, DW)]], bak=[[0, 0, 0.05, 0]]), boy=1.8, taban=[[0, -0.2]]),
              kisi("MH5", "mert_hasta20", mW, mq, boy=1.76, set="camasirhane"), kisi("EC5", "ece_hasta20", cW, cq, boy=1.62, set="camasirhane"),
              kisi("X5", "ece_hasta20", xW, xq, boy=1.62, set="servis"),
              kisi("S5", "sabri_yasli20", sW, sq, boy=1.74, set="ziyaret"), kisi("Z5", "ece_hasta20", zW, zq, boy=1.62, set="ziyaret"),
              kisi("N5", "ece_hasta20", nW, nq, boy=1.62, set="servis", taban=[[0, -0.05]])]
    a0, a1 = T["TIN"], sess[0]
    P.amb = {"name": "ortam/oda_tonu", "volume": 0.03, "zarf": [[0, 1], [a1 - 0.05, 1], [a1, 0], [sess[1], 0], [sess[1] + 0.3, 1], [P.son, 1]]}
    P.es(0, "ortam/kus_sesleri", 0.04, sure=T["MERT"], zarf=[[0, 1], [T["MERT"] - 0.3, 1], [T["MERT"], 0]])
    P.es(a0, "ortam/hastane", 0.03, sure=a1 - a0, zarf=[[0, 0], [0.3, 1], [a1 - a0 - 0.05, 1], [a1 - a0, 0]])
    P.es(T["BABA"] + 1.0, "ortam/hastane", 0.03, sure=T["SON"] - T["BABA"] - 1.0, zarf=[[0, 0], [0.4, 1], [T["SON"] - T["BABA"] - 1.3, 1], [T["SON"] - T["BABA"] - 1.0, 0]])
    return P, T


# ====================================================================== P6 · FİNAL
def p6():
    P = Parca("p6", "oda24")
    T = {}
    ALTIN = {"film": "saturate(0.92) sepia(0.22) contrast(1.05) brightness(1.02)", "ton": [{"renk": "#ffb35c", "k": 0.2, "mod": "soft-light"}], "vinyet": 0.48, "gren": 0.04}
    GECE6 = {"film": "saturate(0.45) contrast(1.08) brightness(0.62)", "ton": [{"renk": "#3a5a8a", "k": 0.32, "mod": "soft-light"}], "vinyet": 0.62, "gren": 0.06}
    eW, mW6 = (-0.4, 2.35), (0.2, 1.7)
    ODA = {"panjur": [[0, 0.0]], "gunes": [[0, 1]], "flor": [[0, 0]], "esyaYok": ["sandalye"],
           "esyaEk": [{"ad": "sandalyeL", "tur": "sandalye", "x": 0.2, "z": 1.62, "yon": H.govde_yon(mW6, eW) - 180, "oturak": 0.36, "renk": "#6a7a8a"}],
           "kapiAcik": {"kapi": [[0, 0.85]]}}
    P.SET["oda24"] = ODA
    # S1 Ece'nin yatağından kapıya: Deniz kapıda, koli kolunda; küçük parmak vedası; gider; huzmede toz zerreleri savrulur (B19)
    dW = [[0, 1.0, 0.3], [1.4, 1.0, 0.3], [2.4, 1.15, -0.6]]
    dq = H.karakter("deniz_dr20", duygu=[[0, "zorGulumse"]], kirpmaz=[[0, 99]], govdeYon=[[0, H.govde_yon((1.0, 0.3), eW)]], bak=[[0, 0, 0.05, 0]],
                    elR=[[0, 60, -540]], elPozR=[[0, "tut"]], tutR=[[0, "koli"]], elL=[[0, -118, -440]], yuru=[[1.5, 2.6]])
    H.jest(dq, "elL", 0.2, (-118, -440), (-150, -640), sure=0.35)                       # küçük el, yalnız serçe parmak boyu
    A(dq, "elPozL", 0.3, "acik"); A(dq, "elL", 0.75, -150, -640); A(dq, "elL", 0.95, -140, -630); A(dq, "elL", 1.15, -150, -640)
    H.jest(dq, "elL", 1.25, (-150, -640), (-118, -440), sure=0.3); A(dq, "elPozL", 1.4, "rahat")
    A(dq, "govdeYon", 1.35, H.govde_yon((1.0, 0.3), eW)); A(dq, "govdeYon", 1.7, 175)
    kD = H.kam3(-0.55, 1.25, 2.55, 0.95, 1.4, 0.2, 40)
    P.plan(0.0, "s1", "oda24", [[0, *kD], [2.3, *H.kam3(-0.5, 1.25, 2.45, 0.95, 1.4, 0.2, 38)]], kisiler=["D6"], elde=0.15,
           toz={"kutu": [560, 380, 1000, 1500], "n": 70, "yogun": [[0, 0.5], [1.6, 0.6], [2.2, 1.0], [3.0, 0.8]], "savur": [[0, 0], [1.6, 0], [2.1, 1], [3.0, 0.4]]}, **ALTIN)
    P.es(1.5, "b20/koli", 0.3); P.es(1.7, "efekt/b12p2_adim_uzak", 0.25); P.es(2.1, "efekt/el_toza_donusme", 0.18)
    # S2 akşamüstü alçak altın ışık; Meriç alçak sandalyeye oturur (göz hizası Ece'nin altında). "Merhaba Ece. Ben Meriç."
    t = 2.3
    T["MER"] = t
    mq = H.karakter("meric_dr20", duygu=[[0, "notr"]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(mW6, eW)]], bak=[[0, 0, -0.1, 0]],
                    elR=[[0, 100, -420]], elL=[[0, -100, -420]], elPozR=[[0, "tut"]], tutR=[[0, "kalem"]])
    M05 = P.line("M05", t + 0.35, "meric_dr20", 0.85, q=mq)
    A(mq, "duygu", M05, "mutlu")
    eq = H.karakter("ece_hasta20", duygu=[[0, "notr"]], otur=[[0, 99]], govdeYon=[[0, H.govde_yon(eW, mW6)]], bak=[[0, 0, 0.3, 0]], kirpmaz=[[0, 99]],
                    elR=[[0, 80, -430]], elL=[[0, -80, -430]])
    P.plan(t, "s2", "oda24", [[t, *B([-0.05, 1.2, 3.0], [bas(mW6, 1.32)], fov=36, yuzY=720)], [P.ve("M05") + 0.2, *B([-0.03, 1.2, 2.92], [bas(mW6, 1.32)], fov=33, yuzY=720)]],
           kisiler=["M6", "E6"], elde=0.12, **ALTIN)
    P.es(t, "efekt/b12e_sandalye", 0.25)
    # Ece: yüzünde belli belirsiz tanıma (rüyadaki müşteri); duraklama; fısıltı, gülümser: "Hoş geldiniz."
    t = fr(P.ve("M05") + 0.2)
    T["ECE"] = t
    A(eq, "bak", t + 0.3, 0.05, 0.1, 0.05); A(eq, "gozKis", t + 0.5, 0.25); A(eq, "gozKis", t + 1.0, 0)   # tanır gibi
    E11 = P.line("E11", t + 0.75, "ece_hasta20", 0.75, q=eq)
    A(eq, "duygu", E11 - 0.1, "mutlu")
    kE = B([1.15, 1.15, 2.0], [bas(eW, 1.52)], fov=32, yuzY=720)
    P.plan(t, "s3", "oda24", [[t, *kE], [t + 5.5, *B([1.05, 1.15, 2.03], [bas(eW, 1.52)], fov=28, yuzY=720)]], kisiler=["M6", "E6"], elde=0.12, kisiBlur={"M6": [[t, 6]]}, **ALTIN)
    # yastığın altından iki yüzlüğü çıkarır, köşelerini düzeltir, çocuk gibi gururla gösterir: "Babam çok para verdi."
    al = P.ve("E11") + 0.2
    H.jest(eq, "elL", al, (-80, -430), (-210, -380), sure=0.35)                         # yastığa uzanır
    A(eq, "bak", al, -0.35, 0.3, -0.3)
    A(eq, "elPozL", al + 0.45, "tut"); A(eq, "tutL", al + 0.5, "yuzluk2")
    H.jest(eq, "elL", al + 0.6, (-210, -380), (-60, -540), sure=0.4)
    H.jest(eq, "elR", al + 0.7, (80, -430), (60, -540), sure=0.35); A(eq, "elPozR", al + 0.9, "tut"); A(eq, "tutR", al + 1.05, "yuzluk2")
    A(eq, "bak", al + 0.6, 0, 0.45, 0)
    for i in range(2):
        A(eq, "elL", al + 1.15 + 0.22 * i, -60, -545 + 6 * (i % 2)); A(eq, "elR", al + 1.15 + 0.22 * i, 60, -545 + 6 * ((i + 1) % 2))
    E12 = P.line("E12", fr(al + 1.3), "ece_hasta20", 0.85, q=eq)
    H.jest(eq, "elL", E12 + 0.1, (-60, -540), (-60, -620), sure=0.3); H.jest(eq, "elR", E12 + 0.1, (60, -540), (60, -620), sure=0.3)   # kaldırıp gösterir
    A(eq, "bak", E12 + 0.2, 0.15, 0.1, 0.1); A(eq, "duygu", E12, "gulen")
    P.es(al + 0.55, "efekt/el_para_sayma", 0.25)
    # S4 Meriç: banknotlara, sonra Ece'ye; ağzını açar, vazgeçer; gülümsemeye çalışır, tam beceremez. Tek çekim, yavaş içe itiş. "Çok güzel."
    t = fr(P.ve("E12") + 0.25)
    T["COK"] = t
    A(mq, "bak", t, 0.15, 0.25, 0.1); A(mq, "bak", t + 0.8, 0.05, -0.1, 0.05); A(mq, "duygu", t, "uzgun")
    A(mq, "cene", t + 1.1, 0.0); A(mq, "cene", t + 1.25, 0.35); A(mq, "cene", t + 1.6, 0.35); A(mq, "cene", t + 1.75, 0.0)   # açar, vazgeçer
    A(mq, "yutkun", t + 1.85, 1)
    M06 = P.line("M06", t + 1.75, "meric_dr20", 0.8, q=mq)
    A(mq, "duygu", M06 - 0.1, "zorGulumse"); A(mq, "dudakTitre", M06, 0.4)
    A(mq, "elR", P.ve("M06") + 0.1, 100, -420); A(mq, "elR", P.ve("M06") + 0.5, 80, -360)            # kalemi dizine yatırır
    A(mq, "tutR", P.ve("M06") + 0.55, None); A(mq, "elPozR", P.ve("M06") + 0.55, "rahat")
    P.plan(t, "s4", "oda24", [[t, *B([-0.05, 1.2, 3.0], [bas(mW6, 1.32)], fov=34, yuzY=720)], [P.ve("M06") + 0.7, *B([0.0, 1.15, 2.72], [bas(mW6, 1.32)], fov=26, yuzY=720)]],
           kisiler=["M6", "E6"], elde=0.1, kamL=True, **ALTIN)
    P.es(P.ve("M06") + 0.5, "efekt/el_kalem_tik", 0.15)
    # S5 23:00: panjur iner (B6 kepenk), güneş çizgileri çekilir; Meriç kapıdaki düğmeyle ışığı kapatır, çıkar
    t = fr(P.ve("M06") + 0.7)
    T["PNJ"] = t
    ODA2 = {**ODA, "panjur": [[0, 0], [t + 0.2, 0], [t + 1.6, 1]], "gunes": [[0, 1], [t + 0.2, 1], [t + 1.7, 0]],
            "flor": [[0, 0], [t + 0.01, 0], [t + 0.02, 0.9], [t + 2.15, 0.9], [t + 2.2, 0]], "kapiAcik": {"kapi": [[0, 0.85], [t + 2.4, 0.85], [t + 3.0, 0.1]]}}
    P.SET["oda24"] = ODA2
    yatW = (-0.71, 2.52)
    sq = H.karakter("ece_hasta20", duygu=[[0, "notr"]], goz=[[0, 0]], bacakYok=[[0, 99]], bak=[[0, 0, 0, 0]], elR=[[0, 90, -470]], elPozR=[[0, "tut"]], tutR=[[0, "yuzluk2"]],
                    elL=[[0, -150, -380]])
    nq = H.karakter("meric_dr20", duygu=[[0, "uzgun"]], govdeYon=[[0, H.govde_yon((1.3, 0.35), yatW)]], bak=[[0, 0, 0, 0]], elR=[[0, 200, -620]], elL=[[0, -118, -440]],
                    yuru=[[t + 2.4, t + 3.1]])
    A(nq, "elR", t + 2.1, 200, -620); A(nq, "elR", t + 2.25, 190, -600); A(nq, "elR", t + 2.5, 118, -440)
    A(nq, "govdeYon", t + 2.3, H.govde_yon((1.3, 0.35), yatW)); A(nq, "govdeYon", t + 2.55, 175)
    nW = [[0, 1.3, 0.35], [t + 2.4, 1.3, 0.35], [t + 3.1, 1.05, -0.5]]
    P.plan(t, "s5", "oda24", H.kam3(-1.2, 1.85, 3.3, 0.7, 1.0, 0.4, 56), kisiler=["S6", "N6"], elde=0.08, karart=[[0, 0], [t + 2.18, 0], [t + 2.24, 0.42]], **{**ALTIN, "film": "saturate(0.8) sepia(0.12) contrast(1.06) brightness(0.92)"})
    P.es(t + 0.2, "efekt/el_kepenk", 0.45); P.es(t + 2.15, "b20/isik_anahtari", 0.35); P.es(t + 2.9, "efekt/kapi_kapanma", 0.25)
    # S6 gece, tam üstten (P1'deki yatak planının aynası): uyuyor, iki yüzlük avucunda; kaşları çatılır, dudakları kıpırdar: "Anne.."
    t = fr(t + 2.9)
    T["UYK"] = t
    uq = H.karakter("ece_hasta20", duygu=[[0, "notr"]], goz=[[0, 1]], bacakYok=[[0, 99]], kirpmaz=[[0, 99]], bak=[[0, 0, 0, 0]],
                    elR=[[0, 90, -470]], elPozR=[[0, "tut"]], tutR=[[0, "yuzluk2"]], elL=[[0, -150, -380]], nefes=[[0, 1.2]])
    A(uq, "duygu", t + 0.9, "uzgun"); A(uq, "duygu", t + 1.6, "korkmus")
    E13 = P.line("E13", t + 0.6, "ece_hasta20", 0.7, q=uq)
    P.SET["oda24"] = {**ODA2}
    k6 = H.kam3(-0.71, 2.5, 2.27, -0.71, 0.0, 2.28, 74)
    P.plan(t, "s6", "oda24", [[t, *k6], [P.ve("E13") + 0.4, *H.kam3(-0.71, 2.35, 2.32, -0.71, 0.0, 2.33, 70)]], kisiler=["U6"], elde=0.05, **GECE6)
    P.es(t, "efekt/b12p3s_uyku_nefes", 0.2, sure=P.ve("E13") + 0.4 - t)
    P.es(t + 0.1, "b20/v/ninni_uzak", 0.15, sure=1.2, zarf=[[0, 0], [0.3, 1], [0.9, 1], [1.2, 0]])
    # S7 yakın, yüz: gözler kapalı, boyun damarları gerilir: "Anne.. anneeeeeğ!" -> çığlığın ortasında SİYAH
    t = fr(P.ve("E13") + 0.4)
    T["CIG"] = t
    A(uq, "nefesKesik", t, 1); A(uq, "duygu", t + 0.2, "dehset")
    E14 = P.line("E14", t + 0.35, "ece_hasta20", 0.85, q=uq)
    A(uq, "duygu", P.ws("E14", 1) - 0.1, "aci")
    siyah = fr(P.ve("E14") - 0.02)
    P.plan(t, "s7", "oda24", [[t, *H.kam3(-0.71, 1.35, 3.03, -0.71, 0.0, 3.04, 38)], [siyah, *H.kam3(-0.71, 1.3, 3.03, -0.71, 0.0, 3.04, 31)]], kisiler=["U6"], elde=0.1, kamL=True,
           sars=[[P.ws("E14", 1), 0], [P.ws("E14", 1) + 0.1, 0.6], [siyah - 0.5, 0.45], [siyah, 0.5]], **GECE6)
    P.es(siyah - 0.3, "b20/v/A01_alcak", 0.4, sure=0.3)                                   # annenin P1 çığlığı aynı perdeden karışır
    P.plan(siyah, "s8", "oda24", H.kam3(-0.71, 1.3, 3.03, -0.71, 0.0, 3.04, 29), kisiler=[], karart=[[0, 1]], **GECE6)
    P.son = siyah + 1.2
    P.KIS += [kisi("D6", "deniz_dr20", dW, dq, boy=1.66),
              kisi("M6", "meric_dr20", mW6, mq, boy=1.8, taban=[[0, -0.3]]),
              kisi("E6", "ece_hasta20", eW, eq, boy=1.62, taban=[[0, 0.08]]),
              kisi("S6", "ece_hasta20", yatW, sq, boy=1.62, taban=[[0, 0.6]], yatYon=0, golgeYok=True, dEk=0.55),
              kisi("N6", "meric_dr20", nW, nq, boy=1.8),
              kisi("U6", "ece_hasta20", yatW, uq, boy=1.62, taban=[[0, 0.6]], yatYon=0, golgeYok=True, dEk=0.55)]
    a1 = T["CIG"] + 0.35 - 0.5                                                             # çığlıktan 0,5 sn önce oda tonu çekilir
    P.amb = {"name": "ortam/oda_tonu", "volume": 0.03, "zarf": [[0, 1], [a1, 1], [a1 + 0.1, 0], [P.son, 0]]}
    P.es(0, "ortam/kus_sesleri", 0.02, sure=T["PNJ"] + 1.0, zarf=[[0, 1], [T["PNJ"], 1], [T["PNJ"] + 1.0, 0]])
    return P, T


PARCALAR = {"p1": p1, "p2": p2, "p3": p3, "p4": p4, "p5": p5, "p6": p6}


if __name__ == "__main__":
    secim = [a for a in sys.argv[1:] if a in PARCALAR] or list(PARCALAR)
    sahneler, MAN, top = [], {}, 0.0
    for ad in secim:
        P, T = PARCALAR[ad]()
        print(ad, "T", {k: round(v, 2) for k, v in T.items()})
        sah, man = P.sahne()
        sahneler.append(sah)
        MAN.update(man)
        print(ad, "süre", P.son, "vuruş", len(sah["beats"]), "çekim", len(P.SHOTS), "efekt", len(P.SFX), "| başlangıç", round(top, 2))
        top += P.son
    hepsi = len(secim) == len(PARCALAR)
    epid = EP if hepsi else f"{EP}-dene"
    os.makedirs(f"{K}/public/voice/{epid}", exist_ok=True)
    json.dump(MAN, open(f"{K}/public/voice/{epid}/manifest.json", "w"), ensure_ascii=False, indent=1)
    ep = {"series": "724", "seriesTitle": "7/24", "episode": epid, "episodeNo": 20, "title": "Bölüm 20 · Final", "endCard": False, "scenes": sahneler}
    json.dump(ep, open(f"{K}/public/episodes/{epid}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print("yazıldı", epid, "toplam", round(top, 2), "sn")
