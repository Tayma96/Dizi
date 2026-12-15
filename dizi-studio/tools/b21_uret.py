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
    "E01": YANKI, "A02": YANKI, "L01": YANKI, "E03": YANKI, "L02": YANKI, "E04": YANKI, "L03": YANKI,
    "E02": f"atrim=0:2.7,afade=t=out:st=2.3:d=0.4,{YANKI}",                                 # dört çekiş, 2,7 sn
    "E05": "atrim=0:1.18,aecho=0.8:0.75:70|140|230:0.45|0.32|0.2",   # yankılı; çığlığın ortasında P2'ye sert kesme (kalanı P2'de kuru)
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
D = {k_: v_["duration"] for k_, v_ in VOICE.items()}


def bas(w, y):
    return (w[0], y, w[1])


def kisi(ad, id_, w, q, boy=1.62, **kw):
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
    T = {"S0": 0.0, "S1": 1.6, "S2": 2.6, "S3": 4.05, "S4": 5.85}
    # ---------------- RÜYA ODASI (çocukluk odası): siyah + kapı altı neon -> üstten uyanış -> doğrulma -> kapıya koşu
    P.SET["odaRuya"] = {"kapiAlt": {"kapi": [[0, 0.55], [0.33, 1.0], [0.66, 0.6], [0.95, 1.0], [1.0, 0.08], [1.25, 0.9], [1.6, 0.7], [2.6, 0.85]]},
                        "kapiAcik": {"kapi": [[0, 0], [5.15, 0], [5.45, 0.85], [9, 0.85]]}}
    yW = (-0.58, 2.02)            # yatakta leğen (yatak x −0.62, şilte üstü 0.58)
    e0 = H.karakter("ece_ruya20", duygu=[[0, "notr"], [2.0, "dehset"]], goz=[[0, 1], [1.98, 1], [2.04, 0]], bacakYok=[[0, 99]], kirpmaz=[[0, 99]],
                    bak=[[0, 0, 0, 0], [2.05, 0.3, -0.5, 0], [2.3, -0.4, -0.6, 0]], sacDagin=True, nefesKesik=[[2.0, 1]],
                    elL=[[0, -150, -380]], elR=[[0, 150, -380]], elPozL=[[0, "rahat"]], elPozR=[[0, "rahat"]])
    P.KIS.append(kisi("E0", "ece_ruya20", yW, e0, boy=1.62, set="odaRuya", taban=[[0, 0.6]], yatYon=0, golgeYok=True, dEk=0.55))
    # siyah: yerden kapıya (yalnız aralık ışığı nabız gibi)
    P.plan(T["S0"], "s0", "odaRuya", H.kam3(0.66, 0.14, 0.95, 0.66, 0.1, 0.0, 40), kisiler=[], vinyet=0.75, gren=0.07, elde=0.15)
    # üstten (tam üst): uyuyor; çığlıkla gözler açılır, 4 kare sarsıntı
    k1 = H.kam3(-0.45, 2.5, 1.75, -0.45, 0.0, 1.76, 74)
    P.plan(T["S1"], "s1", "odaRuya", k1, kisiler=["E0"], sars=[[2.2, 0], [2.24, 1.6], [2.36, 0]], vinyet=0.6, gren=0.07)
    # doğrulma: 3/4 göz hizası (kamera 3 kare geç kalan tilt)
    e1 = H.karakter("ece_ruya20", duygu=[[0, "dehset"]], otur=[[0, 99]], bacakYok=[[0, 99]], kirpmaz=[[0, 99]], sacDagin=True, nefesKesik=[[0, 1]],
                    bak=[[0, -0.3, -0.2, 0], [3.0, 0.6, 0.0, 0.5], [3.5, 0.7, 0.05, 0.6]], govdeYon=[[0, -70], [3.2, -40]],
                    elL=[[0, -120, -330], [2.9, -140, -420]], elR=[[0, 120, -330], [2.9, 160, -460]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]])
    P.KIS.append(kisi("E1", "ece_ruya20", (-0.5, 1.95), e1, boy=1.62, set="odaRuya", taban=[[0, -0.16]], yat=[[0, 72], [2.66, 72], [2.92, -4], [3.05, 0]]))
    k2a = B([1.1, 1.15, 0.55], [(-0.62, 1.0, 1.95)], fov=46, yuzY=900)
    k2b = B([1.1, 1.15, 0.55], [(-0.5, 1.35, 1.95)], fov=44, yuzY=760)
    P.plan(T["S2"], "s2", "odaRuya", [[T["S2"], *k2a], [2.95, *k2a], [3.2, *k2b]], kisiler=["E1"], elde=0.45, vinyet=0.55, gren=0.07)
    E01 = P.line("E01", 2.68, "ece_ruya20", 0.85, q=e1)
    # kapıya koşu: arkadan alçak öncü takip; ayağa kalkarken tökezler (dizi yere), kalkar, koşar; kapı açılır, karanlığa dalar
    e2 = H.karakter("ece_ruya20", duygu=[[0, "dehset"]], kirpmaz=[[0, 99]], sacDagin=True, nefesKesik=[[0, 1]], govdeYon=[[0, -8], [4.7, 2]],
                    bak=[[0, 0.2, 0.1, 0.2]], diz=[[0, 0], [4.18, 0], [4.3, 1], [4.55, 1], [4.75, 0]],
                    elR=[[0, 130, -420], [4.2, 160, -260], [4.32, 170, -80], [4.6, 170, -90], [4.8, 140, -420]], elPozR=[[0, "acik"]],
                    kos=[[4.72, 6.4]])
    P.KIS.append(kisi("E2", "ece_ruya20", [[0, -0.02, 1.25], [4.72, -0.02, 1.25], [5.4, 0.62, 0.25], [6.2, 0.68, -0.85]], e2, boy=1.62, set="odaRuya"))
    k3a = H.kam3(-0.65, 1.05, 2.9, 0.35, 0.85, 0.3, 66)
    k3b = H.kam3(0.05, 1.0, 2.0, 0.68, 0.95, -0.3, 62)
    P.plan(T["S3"], "s3", "odaRuya", [[T["S3"], *k3a], [4.7, *k3a], [5.75, *k3b]], kisiler=["E2"], elde=0.6, vinyet=0.6, gren=0.07)

    # ---------------- SALON (rüya): kullanıcı düzeltmesi: Elif üçlü kanepenin ORTASINDA, kanepe kapıya dönük, patron edası
    P.SET["salonRuya"] = {"ayar": {"pencereler": [{"ad": "p", "duvar": "z2", "a": 0.25, "b": 1.95, "alt": 0.9, "ust": 2.2, "dis": "neon", "gunes": [-0.15, -0.35, -0.92], "gunesRenk": "#ff8a3a", "gunesGuc": 0.75, "perde": {"renk": "#7a3a2a", "acik": 0.18}, "cizgiYuzey": ["zemin"]}]},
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
    SAL = {"vinyet": 0.6, "gren": 0.06}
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
    t = fr(T["S4"] + 3.95)
    A02 = P.line("A02", t + 0.12, "anne_elbise20", 0.95, q=an)
    for dt, v in ((1.6, -0.12), (1.85, 0.1), (2.1, -0.08), (2.35, 0.0)):
        A(an, "bak", A02 + dt, 0.05, -0.15, v)
    goz_kirp(an, A02 + 3.4)
    k5a = B([-0.25, 1.4, 1.55], [bas(anW, 1.25), bas(anW, 0.55), (-0.74, 1.75, 3.62)], fov=44, yuzY=760)
    k5b = B([-0.25, 1.38, 1.75], [bas(anW, 1.25), bas(anW, 0.65), (-0.74, 1.75, 3.62)], fov=42, yuzY=760)
    P.plan(t, "s5", "salonRuya", [[t, *k5a], [t + 5.6, *k5b]], kisiler=["AN1", "EL1", "BO1"], elde=0.3, kisiBlur={"EL1": [[t, 5]]}, **SAL)
    # S6 Elif orta-yakın, hafif alt: "Kes sesini kocakarı" (sıkılmış; kalbi avucuna kapatır, gözü Ece'de)
    t = fr(P.ve("A02") + 0.12)
    L01 = P.line("L01", t + 0.1, "kacan724", 0.95, q=el)
    A(el, "elR", L01 - 0.3, 70, -430); A(el, "elR", L01 + 0.15, 55, -470); A(el, "elPozR", L01 + 0.1, "yumruk")
    A(el, "duygu", L01 - 0.2, "soguk"); A(el, "duygu", L01 + 1.1, "igrenmis"); A(el, "duygu", L01 + 1.9, "soguk")
    k6 = B([0.3, 1.05, 2.4], [(0.2, 1.3, 4.6)], fov=36, yuzY=760)
    P.plan(t, "s6", "salonRuya", k6, kisiler=["AN1", "EL1", "BO1"], elde=0.2, kisiBlur={"AN1": [[t, 6]], "BO1": [[t, 6]]}, **SAL)
    # S7 böcek yakın, alçak: kükreme; antenler önce titrer sonra Ece'ye kilitlenir; kamera 2° roll
    t = fr(P.ve("L01") + 0.1)
    T["KUK"] = t + 0.25
    bq["mand"] += [[t, 0.45], [T["KUK"], 0.4], [T["KUK"] + 0.25, 1.0], [T["KUK"] + 1.6, 1.0], [T["KUK"] + 2.0, 0.45]]
    bq["antenSal"] += [[t, 1.1], [t + 0.2, 2.6], [T["KUK"] + 0.6, 2.6], [T["KUK"] + 0.9, 0.3]]
    bq["saldir"] += [[t, 0.85], [T["KUK"] + 0.2, 1.0], [T["KUK"] + 1.8, 0.88]]
    A(an, "omuzKalk", T["KUK"], 0); A(an, "omuzKalk", T["KUK"] + 0.15, 1); A(an, "omuzKalk", T["KUK"] + 1.9, 0.3)
    A(an, "goz", T["KUK"], 0); A(an, "goz", T["KUK"] + 0.12, 0.85); A(an, "goz", T["KUK"] + 1.7, 0.85); A(an, "goz", T["KUK"] + 1.9, 0)
    k7a = B([-0.1, 1.0, 1.6], [(-0.74, 1.7, 3.62), bas(anW, 1.05)], fov=52, yuzY=860)
    k7b = B([-0.12, 0.98, 1.72], [(-0.74, 1.7, 3.62), bas(anW, 1.05)], fov=48, yuzY=860)
    P.plan(t, "s7", "salonRuya", [[t, *k7a], [T["KUK"] + 1.8, *k7b[:5], 2.0, k7b[6]]], kisiler=["AN1", "EL1", "BO1"], elde=0.5,
           sars=[[T["KUK"] + 0.2, 0], [T["KUK"] + 0.3, 0.8], [T["KUK"] + 1.4, 0.3], [T["KUK"] + 1.9, 0]], kisiBlur={"EL1": [[t, 5]]}, **SAL)
    # S8 Ece yakın: "An.. Anneme dokunmayın!" (adım öne -> anten kıpırdar -> adım geri; sonra haykırış)
    t = fr(T["KUK"] + 2.1)
    E03 = P.line("E03", t + 0.15, "ece_ruya20", 0.9, q=ec)
    A(ec, "dudakTitre", t, 0.8); A(ec, "duygu", t, "korkuGercek"); A(ec, "duygu", P.ws("E03", 1) - 0.1, "dehset")
    A(ec, "elL", t, -120, -430); A(ec, "elL", P.ws("E03", 1), -170, -560); A(ec, "elR", P.ws("E03", 1), 170, -560)
    bq["antenSal"] += [[E03 + 0.55, 0.3], [E03 + 0.7, 1.8], [E03 + 1.0, 0.4]]
    ecw = [[0, *ecW], [E03 + 0.2, *ecW], [E03 + 0.55, ecW[0] - 0.02, ecW[1] + 0.14], [E03 + 0.9, ecW[0] - 0.02, ecW[1] + 0.14], [E03 + 1.25, *ecW]]
    k8 = B([-0.32, 1.45, 1.75], [bas(ecW, 1.5)], fov=36, yuzY=720)
    P.plan(t, "s8", "salonRuya", [[t, *k8], [P.ve("E03"), *B([-0.32, 1.45, 1.68], [bas(ecW, 1.5)], fov=34, yuzY=720)]], kisiler=["EC1"], elde=0.6, **SAL)
    # S9 Elif: "Her şeyin bu kadar kolay..." (kediyle oynar gibi: öne eğilir, başını yana yatırır, "kıyamamm"da burun kırışır)
    t = fr(P.ve("E03") + 0.12)
    L02 = P.line("L02", t + 0.12, "kacan724", 0.95, q=el)
    A(el, "duygu", t, "alayci"); A(el, "egil", t, 0); A(el, "egil", L02 + 1.2, 10); A(el, "tilt", L02 + 1.0, 4); A(el, "tilt", L02 + 1.6, 12)
    A(el, "bak", L02, -0.3, 0.05, -0.05); A(el, "bak", L02 + 1.4, -0.35, 0.12, -0.12)
    A(el, "gozKis", P.ws("L02", 8) - 0.1, 0); A(el, "gozKis", P.ws("L02", 8) + 0.1, 0.6)
    A(el, "duygu", P.ws("L02", 8), "sahteGulus"); A(el, "duygu", P.ve("L02") + 0.3, "alayci")
    k9a = B([0.3, 1.08, 2.4], [(0.12, 1.3, 4.6)], fov=36, yuzY=760)
    k9b = B([0.3, 1.08, 2.4], [(-0.02, 1.2, 4.55)], fov=28, yuzY=800)
    P.plan(t, "s9", "salonRuya", [[t, *k9a], [L02 + 1.0, *k9a], [L02 + 2.4, *k9b]], kisiler=["AN1", "EL1", "BO1"], elde=0.2, kisiBlur={"AN1": [[t, 6]], "BO1": [[t, 6]]}, **SAL)
    # S10 Ece: "Ne istersen yaparım, bırak annemi." (8 yaşında çocuk pazarlığı: avuçlar açık, omuzlar içe)
    t = fr(P.ve("L02") + 0.15)
    E04 = P.line("E04", t + 0.15, "ece_ruya20", 0.9, q=ec)
    A(ec, "duygu", t, "korkmus"); A(ec, "tears", t, 0); A(ec, "tears", E04 + 1.5, 0.6); A(ec, "omuzDus", t, 0); A(ec, "omuzDus", E04 + 0.4, 0.7)
    A(ec, "elL", E04 + 0.1, -170, -560); A(ec, "elL", E04 + 0.6, -150, -500); A(ec, "elR", E04 + 0.6, 150, -500)
    A(ec, "elPozL", E04, "acik"); A(ec, "egil", E04, 0); A(ec, "egil", E04 + 0.7, 5); A(ec, "yutkun", P.ws("E04", 3) - 0.35, 1)
    A(ec, "dudakTitre", P.ws("E04", 3), 1.0)
    k10 = B([-0.3, 1.42, 1.85], [bas(ecW, 1.5)], fov=40, yuzY=640)
    P.plan(t, "s10", "salonRuya", [[t, *k10], [P.ve("E04"), *B([-0.3, 1.42, 1.72], [bas(ecW, 1.5)], fov=37, yuzY=640)]], kisiler=["EC1"], elde=0.5, **SAL)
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
    k13 = B([-0.3, 1.47, 1.45], [bas(ecW, 1.5)], fov=30, yuzY=760)
    P.plan(t, "s13", "salonRuya", k13, kisiler=["EC2"], elde=0.1, karart=[[t, 0], [t + 0.3, 0.3]], **SAL)
    # S14 koşu: önden; yer değiştirmez (yürüyüş döngüsü), tek dolly zoom: salon uzaklaşır; ışıklar tek tek söner. Çığlık P2'ye taşar
    t = fr(t + 1.9)
    T["KOS"] = t
    eW4 = (-0.05, 1.0)
    ec3 = H.karakter("ece_ruya20", duygu=[[0, "dehset"]], kirpmaz=[[0, 99]], sacDagin=True, govdeYon=[[0, 180]], kos=[[0, 99]], tears=[[0, 0.7]],
                     bak=[[0, 0, 0.1, 0]], elL=[[0, -150, -700]], elR=[[0, 150, -700]], elPozL=[[0, "acik"]], elPozR=[[0, "acik"]], kolSabit=True)
    P.KIS.append(kisi("EC3", "ece_ruya20", eW4, ec3, boy=1.62, set="salonRuya"))
    E05 = P.line("E05", t + 0.1, "ece_ruya20", 0.85, q=ec3)
    k14a = B([0.05, 1.4, 2.6], [bas(eW4, 1.5)], fov=30, yuzY=760)
    k14b = B([0.05, 1.4, 1.85], [bas(eW4, 1.5)], fov=54, yuzY=760)
    P.son = fr(E05 + VF + D["E05"])
    P.plan(t, "s14", "salonRuya", [[t, *k14a], [P.son, *k14b]], kisiler=["EC3"], elde=0.4,
           karart=[[t, 0.3], [t + 0.3, 0.3], [t + 0.33, 0.5], [t + 0.65, 0.5], [t + 0.68, 0.68], [t + 1.0, 0.68], [t + 1.03, 0.62]], **SAL)
    P.KIS += [kisi("AN1", "anne_elbise20", anW, an, boy=1.62, set="salonRuya"),
              kisi("EL1", "kacan724", elW, el, boy=1.66, set="salonRuya", taban=[[0, -0.23]]),
              kisi("EC1", "ece_ruya20", ecw, ec, boy=1.62, set="salonRuya")]

    # ---------------- SES (ses planı §3–§6)
    P.es(0.0, "b20/ninni", 0.5, sure=1.02, zarf=[[0, 0], [0.15, 1], [0.95, 1], [1.02, 0]])
    P.line("A01", 0.9, "anne_elbise20", 0.85)
    P.es(0.0, "efekt/b13_neon", 0.04, sure=T["S2"], zarf=[[0, 0], [0.4, 1], [T["S2"] - 0.2, 1], [T["S2"], 0]])
    P.es(2.0, "efekt/kalp_atisi", 0.35, sure=T["S4"] - 2.0 + 0.6, zarf=[[0, 0], [0.3, 1], [T["S4"] - 2.0, 1], [T["S4"] - 1.4, 0]])
    P.es(2.62, "b20/yorgan_tokez", 0.6, sure=2.2)
    P.es(4.7, "b20/ciplak_kosu", 0.5, sure=1.6)
    P.es(5.1, "efekt/kapi_acilma", 0.35, sure=0.8)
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


PARCALAR = {"p1": p1}


if __name__ == "__main__":
    secim = [a for a in sys.argv[1:] if a in PARCALAR] or list(PARCALAR)
    sahneler, MAN, top = [], {}, 0.0
    for ad in secim:
        P, T = PARCALAR[ad]()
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
