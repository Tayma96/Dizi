#!/usr/bin/env python3
"""7/24 B10 P2 ses ön-miksi (ses yönetmeni). Zaman çizelgesi: docs/diziler/724/b10-p2-ses-plani.md
Çıktı (public/ses/):
  efekt/b10p2_kok.mp3     : ortam + efekt + müzik (diyalogsuz) — motorda tek katman olarak kullanılabilir
  muzik/b10p2_muzik.mp3   : yalnız müzik/drone katmanı (sessizlikler dahil)
  efekt/b10p2_tam_ref.mp3 : her şey + diyalog (referans; -14 LUFS, tepe <= -1,5 dBTP, 48 kHz)
Kullanım: /opt/tts/venv/bin/python tools/b10p2_miks.py [--tablo]
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
import scipy.signal as sg
import soundfile as sf

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
SURE = 57.9   # B10 P2 v3: yeni replikler için 8,9 sn sonrası +3,0; 43,8 sn sonrası +4,4 (OLAYLAR aşağıda kaydırılır)
TAKILMA = [0.45, 0.85, 1.20, 1.50, 1.75, 2.00]
V = "voice/724-10-p2-ses/"
E = "ses/efekt/"
M = "ses/muzik/"
O = "ses/ortam/"

# (zaman, dosya, dB, seçenekler, not)  seçenekler: bus, pan(sayı | "salla" | (p0,p1)), fi, fo, off, dur, lp, ramp(dB0,dB1), gate
OLAYLAR = [
    # --- ORTAM (market gecesi + floresan) ---
    (0.00, O + "b8_market_gece.mp3", -10, dict(bus="ortam", dur=2.42, fo=0.005, gate=True), "Market gece ortamı; takılmalarda 70 ms boşluk"),
    (2.42, O + "b8_market_gece.mp3", -38, dict(bus="ortam", off=2.42, dur=0.38, fi=0.005, fo=0.005), "Işık sönük: neredeyse sessiz"),
    (2.80, O + "b8_market_gece.mp3", -10, dict(bus="ortam", off=2.80, dur=12.25, fi=0.005, fo=0.005), "Ortam döner; 15,05'te ÖLÜ KESİLİR"),
    (18.00, O + "b8_market_gece.mp3", -13, dict(bus="ortam", off=18.0, dur=31.6, fi=2.5, fo=0.005), "Dünya yavaşça geri gelir (öncekinden -3 dB alçak)"),
    (49.60, O + "b8_market_gece.mp3", -13, dict(bus="ortam", off=49.6, dur=3.9, ramp=(-13, -19), fo=0.3), "Tırmalama dönerken ortam çekilir"),
    (0.00, E + "b10_vizilti.mp3", -18, dict(bus="ortam", dur=2.42, fo=0.005, gate=True), "Floresan vızıltısı"),
    (2.85, E + "b10_vizilti.mp3", -18, dict(bus="ortam", off=2.85, dur=12.2, fi=0.03, fo=0.005), "Floresan (röle açılınca)"),
    (15.05, E + "b10_vizilti.mp3", -30, dict(bus="ortam", off=15.05, dur=2.95, fi=0.005, fo=0.01), "SESSİZLİKTE tek kalan: uzak vızıltı"),
    (18.00, E + "b10_vizilti.mp3", -18, dict(bus="ortam", off=18.0, dur=4.3, fi=0.3, fo=0.005), "Floresan"),
    (22.30, E + "b10_vizilti.mp3", -17, dict(bus="ortam", off=22.3, dur=20.3, pan="salla", fi=0.005, fo=0.005), "Sallanan lambayla vızıltı da L-R sallanır"),
    (42.60, E + "b10_vizilti.mp3", -18, dict(bus="ortam", off=42.6, dur=10.9, ramp=(-18, -22), fi=0.005), "Floresan durulur"),
    # --- 1) Açılış: baş dönüşü, stop-motion yaklaşma, karartma, jump scare ---
    (0.00, E + "b10p2_boyun_cit.mp3", -3, dict(pan=0.3), "Elif'in başı kamçı gibi döner: boyun çıtırtısı"),
    (0.02, E + "b8y3_donus.mp3", -12, dict(pan=0.3, dur=0.6, fo=0.1), "Baş dönüşü hava/saç savrulması"),
] + [
    (t, E + f"b10p2_takilma_{i % 3 + 1}.mp3", -12 + i, dict(pan=round(0.25 - 0.05 * i, 2)), f"Stop-motion takılma {i + 1} (+floresan pırpırı)")
    for i, t in enumerate(TAKILMA)
] + [
    (0.00, M + "b10p2_drone_metal.mp3", -22, dict(bus="muzik", dur=2.42, fo=0.005, gate=True), "İnce metal drone, takılmalarla kesik kesik"),
    (2.40, E + "b10p2_role_kapa.mp3", -6, {}, "Röle 'tık': ışık SÖNER, her şey susar"),
    (2.80, E + "b10p2_role_ac.mp3", -6, {}, "Röle 'tık-tık', ışık pırpırla yanar"),
    (2.80, M + "b10p2_sting_ani.mp3", 0, dict(bus="muzik"), "JUMP SCARE: Elif tavan köşesinde"),
    # --- 2) Isırık ifşası ---
    (3.00, M + "b10p2_drone_alt.mp3", -16, dict(bus="muzik", dur=9.6, fi=2.0, ramp=(-16, -10), fo=0.005), "Alçak drone kabarır; 12,6'da ölü kesilir"),
    (5.00, M + "b10p2_drone_metal.mp3", -22, dict(bus="muzik", off=2.0, dur=7.6, fi=2.5, ramp=(-22, -15), fo=0.005), "Metal drone katmanı"),
    (3.55, E + "b8y_kol_gicirti.mp3", -12, dict(pan=-0.1, dur=0.45, fo=0.1), "Ece'nin eli kapı kolunu bastırır (yarıda kalır)"),
    (3.90, E + "b10_hayalet_ciglik_tiz.mp3", -3, dict(pan=-0.35), "Elif'in TİZ çığlığı"),
    (5.90, E + "b10p2_cene_dus.mp3", -6, dict(pan=0.15), "Mert'in çenesi ip kopmuş gibi düşer"),
    (6.30, E + "b10p2_damar.mp3", -12, dict(pan=0.15), "Diş izi, kararmış damarlar yayılır"),
    (8.00, E + "b10p2_goz_kayma.mp3", -14, dict(pan=0.15), "Göz bebekleri ayrı ayrı kayar"),
    (9.00, E + "b10p2_goz_kilit.mp3", -6, dict(pan=0.15), "İki göz aynı anda Ece'ye KİLİTLENİR"),
    (9.20, E + "b10_zombi_hirilti_bogaz.mp3", -5, dict(pan=0.15), "Boğazdan hırıltı (çene oynamaz)"),
    (10.00, E + "b10p2_parmak_citlama.mp3", -8, dict(pan=0.2), "Parmaklar eklem eklem çıtlar"),
    (11.00, M + "b10p2_riser_ters.mp3", -6, dict(bus="muzik"), "Ters şişme, kapı açılışında ölü kesilir"),
    (11.60, E + "b10_esinti.mp3", -14, dict(pan=-0.3), "Elif tasma çözer gibi iter"),
    # --- 3) Kapı, ısırma, gölge, kopma, SESSİZLİK ---
    (12.00, E + "b10_firlama.mp3", -6, dict(pan=0.15), "Mert atılır"),
    (12.00, E + "b10_zombi_hirilti.mp3", -6, dict(pan=0.15, off=1.4, dur=0.8, fo=0.15), "Atılış hırıltısı"),
    (12.05, E + "b8y_kol_mandal.mp3", -6, dict(pan=0.3), "Ece kolu indirir, mandal"),
    (12.10, E + "depo_kapi_kisa.mp3", -4, dict(pan=0.35, dur=0.6, fo=0.15), "Depo kapısı açılır"),
    (12.60, E + "b9_kapi_arkasi.mp3", -10, dict(pan=0.35, off=0.4, dur=0.5, fo=0.1), "Depo karanlığından nefes"),
    (12.62, E + "b10p2_goz_kumesi.mp3", -8, dict(pan=0.35), "Göz kümesi yanar"),
    (12.75, E + "b10p2_agiz_yarik.mp3", -6, dict(pan=0.35), "Dikey yarık ağız açılır"),
    (13.00, E + "b10_isirma_agir.mp3", 0, dict(pan=0.25), "ISIRMA (net, en yüksek an)"),
    (13.00, M + "b10p2_sting_isirma.mp3", -4, dict(bus="muzik", dur=2.05, fo=0.005), "Isırma darbesi"),
    (13.00, M + "b10p2_drone_alt.mp3", -14, dict(bus="muzik", off=10.0, dur=2.05, fi=0.05, fo=0.005), "Drone altta, 15,05'te ölü kesilir"),
    (13.80, E + "kd_nefes_kesilme.mp3", -12, dict(pan=0.25, dur=0.4, fo=0.1, lp=900), "Mert'in son İNSAN nefesi, ağzın içinden boğuk"),
    (14.00, E + "b10p2_gerilme.mp3", -8, dict(pan=0.25), "GÖLGE: çekiş, doku gerilir"),
    (14.60, E + "b10_kopma_bogk.mp3", -2, dict(pan=0.25), "KOPMA: boğuk-kısa"),
    (15.00, E + "b10_kan_sicrama.mp3", -3, dict(pan=-0.1, dur=0.3, fo=0.05), "Kan Ece'nin yüzüne: SON SES, sonra kesme"),
    (15.05, E + "b10p2_cinlama.mp3", -25, dict(dur=6.5, fo=1.5), "Kulak çınlaması (tinnitus), yavaş söner"),
    (16.30, E + "b10p2_damla.mp3", -10, dict(pan=-0.1), "Tek damla"),
    (17.55, E + "b10p2_ceset_gum.mp3", -2, dict(pan=-0.05), "Ceset 'güm', Ece'nin ayak dibine (görülmez)"),
    # --- 4) Ceset eli, çatlak saat ---
    (18.20, E + "b10p2_saat_catlak.mp3", -14, dict(pan=0.05), "Kol saati hâlâ tıkırdar; son saniye takılır"),
    # --- 5) Canavar çıkar ---
    (20.00, E + "b10p2_metre_acilma.mp3", -4, dict(pan=0.35), "Canavar katlanır metre gibi açılır"),
    (20.10, E + "b9_kapi_arkasi.mp3", -14, dict(pan=0.35, off=1.0, dur=2.0, fi=0.3, fo=0.4), "Canavar nefesi"),
    (20.00, M + "b10p2_drone_alt.mp3", -14, dict(bus="muzik", off=4.0, dur=11.6, fi=1.5, fo=0.7), "Alçak drone geri gelir"),
    (22.30, M + "b10p2_drone_metal.mp3", -20, dict(bus="muzik", off=6.0, dur=9.3, fi=1.0, fo=0.7), "Metal drone"),
    (22.20, E + "b5_floresan_kivilcim.mp3", -5, dict(pan=0.2), "Başı floresana çarpar"),
    (22.30, E + "b10p2_lamba_gicirti.mp3", -16, dict(pan="salla", dur=20.3, fo=1.0), "Lamba sallanır (gölgeler süpürür), 42,6'da durulur"),
    (23.00, E + "b10p2_agir_adim.mp3", -4, dict(pan=0.15), "Cesede basar (alçak açı)"),
    (23.02, E + "b10p2_eklem_cit_2.mp3", -10, dict(pan=0.15), "Basışta kemik çıtı"),
    (23.05, E + "b10_kan_sicrama.mp3", -18, dict(pan=0.15, lp=700, dur=0.3, fo=0.1), "Basışta çok boğuk ıslaklık (görüntüde kan yok)"),
    (23.90, E + "b10p2_agir_adim.mp3", -6, dict(pan=0.0), "Adım"),
    (24.70, E + "b10p2_agir_adim.mp3", -5, dict(pan=-0.15), "Adım (Elif'e)"),
    (25.00, E + "b10p2_kol_uzanma.mp3", -5, dict(pan=-0.2), "Fazladan eklemli kol eklem eklem uzanır"),
    (26.30, E + "el_omuz_kavrama.mp3", -6, dict(pan=-0.25), "Boğazından yakalar"),
    (26.35, E + "b10_hayalet_bogulma.mp3", -5, dict(pan=-0.25), "Çığlık hırıltıya döner"),
    (26.40, E + "b10_sac.mp3", -12, dict(pan=-0.25), "Beyaz saçlar çırpınır"),
    # --- 6) Altın kalp ---
    (27.00, E + "el_cep_hisirti.mp3", -14, dict(pan=-0.25, dur=0.6, fo=0.1), "Cebinden kalbi çıkarır"),
    (27.30, E + "b10p2_kalp_tum.mp3", -8, dict(pan=-0.25), "Altın kalp 'tum' 1 (ışık çeneye)"),
    (27.50, V + "B_01.mp3", 0, dict(bus="diyalog", pan=-0.1), "L1 Elif: \"Tamam, al! Tamaam..!\""),
    (28.45, E + "b10p2_kalp_tum.mp3", -11, dict(pan=-0.25), "Kalp 'tum' 2"),
    (29.60, E + "b10p2_kalp_tum.mp3", -11, dict(pan=-0.25), "Kalp 'tum' 3"),
    (30.30, E + "b10p2_goz_kumesi.mp3", -6, dict(pan=0.0), "Tüm gözler aynı anda kalbe döner"),
    (30.30, E + "b10p2_goz_kilit.mp3", -8, dict(pan=0.0), "Dikkat dağılır (sub tum)"),
    (30.60, E + "el_krem_tup.mp3", -12, dict(pan=-0.2, dur=0.5, fo=0.1), "Canavar kalbi avuçlar, ıslak"),
    (30.75, E + "b10p2_kalp_tum.mp3", -14, dict(pan=-0.2, lp=400), "Son atış canavarın avucunda boğuk"),
    # --- 7) Kaçış ---
    (30.90, E + "b10_hayalet_kacis.mp3", -3, dict(pan=-0.2), "Elif tavandan geçer"),
    (31.00, E + "b10p2_tavan_dalga.mp3", -8, dict(pan=-0.2), "Tavan su gibi dalgalanır"),
    (32.80, E + "b10p2_tirmalama_uzak.mp3", -6, dict(pan=(-0.2, 0.4)), "Tavanın üstünde tırmalama uzaklaşır"),
    (33.00, E + "b10p2_toz.mp3", -16, dict(pan=-0.2), "Toz döner"),
    # --- 8) Ödeme, canavar döner, öğürme ---
    (36.00, E + "b10p2_eklem_cit_3.mp3", -12, dict(pan=0.1), "Canavar nazikçe eğilir (eklem)"),
    (36.10, E + "b10p2_eklem_cit_1.mp3", -13, dict(pan=0.1), "Eğilme eklemi 2"),
    (36.60, E + "b10_para_canta.mp3", -4, dict(pan=-0.05), "Çanta Ece'nin önüne bırakılır"),
    (37.30, V + "B_03.mp3", 0, dict(bus="diyalog", pan=0.1), "Y1 canavar: \"Anlaşmamızın karşılığı olarak ödemen.\" (MÜZİKSİZ, kuru)"),
    (40.20, E + "b10p2_agir_adim.mp3", -9, dict(pan=0.25), "Depoya döner"),
    (40.90, E + "b10p2_agir_adim.mp3", -12, dict(pan=0.35), "Adım"),
    (41.20, E + "kapi_gicirti.mp3", -14, dict(pan=0.35, lp=3000), "Kapı yavaşça kapanır"),
    (42.20, E + "b10p2_mandal_tik.mp3", -6, dict(pan=0.35), "Yumuşak mandal 'tık'"),
    (42.60, M + "b10p2_sub_kabaran.mp3", -9, dict(bus="muzik", off=1.0, dur=1.3, fo=0.05), "Ece döner, cesedi görür: sub kabarır, öğürmede kesilir"),
    (43.90, V + "B_05.mp3", 0, dict(bus="diyalog", pan=-0.1), "E1 Ece öğürür (3 öğürme)"),
    (44.45, E + "b10p2_diz.mp3", -8, dict(pan=-0.1), "Diz çöker"),
    (45.75, E + "b10_kusma_dolgun.mp3", -6, dict(pan=-0.2), "Kusma (kadraj dışı)"),
    # --- 9) Kanca ---
    (47.00, E + "b8y3_nefes_korku.mp3", -8, dict(pan=-0.1, dur=1.5, fo=0.2), "Ece'nin hıçkırığı"),
    (47.20, M + "b10p2_motif_bozuk.mp3", -16, dict(bus="muzik", dur=2.4, fo=0.03), "Bozuk leitmotif; tırmalama dönünce ölü kesilir"),
    (48.70, E + "b8y3_nefes_korku.mp3", -8, dict(pan=-0.1, off=2.2, dur=1.6, fo=0.3), "Hıçkırık 2"),
    (49.60, E + "b10p2_tirmalama_gelen.mp3", -4, dict(pan=(-0.4, 0.0)), "Tırmalama geri gelir, tam Ece'nin üstünde DURUR (52,25)"),
    (50.50, E + "el_nefes_tutma.mp3", -8, dict(pan=-0.1), "Ece nefesini tutar"),
    # --- ENSEDE GEZEN SESLER (Elif'in hayaleti; binaural: az 0 ön, 90 sağ, 180 tam arka, 270 sol) ---
    (2.48, E + "b10p2_ense_nefes_al.mp3", 0, dict(bin=[150, 175], dur=0.32, fo=0.02), "KARANLIKTA ensede nefes; sting keser"),
    (3.05, E + "b10p2_ense_fisilti_1.mp3", 2, dict(bin=[250, 180, 120], dur=0.85, fo=0.05), "Ece'nin eli kolda: kulağın arkasında soldan sağa fısıltı; çığlık keser"),
    (6.20, E + "b10p2_ense_fisilti_2.mp3", 0, dict(bin=[250, 180, 110, 160], dur=2.7, fo=0.03), "Isırık ifşası: ensede dolaşan fısıltı; gözler kilitlenince SUSAR"),
    (7.60, E + "b10p2_ense_dudak.mp3", -4, dict(bin=[170, 190]), "Kulak dibinde dudak/dil şıpırtısı"),
    (11.05, E + "b10p2_ense_nefes_ver.mp3", -2, dict(bin=[120, 200]), "Elif ensede yavaşça soluk verir, sonra Mert'i iter"),
    (52.40, E + "b10p2_ense_nefes_al.mp3", -6, dict(bin=[200, 165]), "KANCA: saç teli düşerken tam ensede nefes"),
    (53.05, E + "b10p2_ense_dudak.mp3", -12, dict(bin=[170], dur=0.1), "Dudak tıkı"),
    (53.12, E + "b10p2_ense_hece.mp3", -9, dict(bin=[165], dur=0.3, fo=0.04), "Tek fısıltı hecesi; 53,5'te KESME"),
]



def _KAY(t):
    return round(t + 4.4, 3) if t >= 43.8 else (round(t + 3.0, 3) if t >= 8.9 else t)


OLAYLAR = [(_KAY(o[0]),) + tuple(o[1:]) for o in OLAYLAR]

def yukle(rel):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(PUB, rel), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, stdin=subprocess.DEVNULL, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).astype(np.float64)


_cache = {}


def kaynak(rel, need):
    if rel not in _cache:
        _cache[rel] = yukle(rel)
    x = _cache[rel]
    if len(x) < need:  # döngü: 1 sn çapraz geçişle döşe
        xf = SR
        out = x.copy()
        while len(out) < need:
            w = np.linspace(0, 1, xf)[:, None]
            out = np.concatenate([out[:-xf], out[-xf:] * (1 - w) + x[:xf] * w, x[xf:]])
        x = out
    return x


def binaural(mono, azs):
    """Basit HRTF benzeri konum: ITD (en çok 0,5 ms), uzak kulakta baş gölgesi (2,5 kHz alçak geçiren, -6 dB),
    arkadan gelme hissi için iki kulakta 4,5 kHz üstü kısma. azs: zamana yayılan açı noktaları (derece)."""
    n = len(mono)
    az = np.radians(np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(azs)), azs))
    s_, c_ = np.sin(az), np.cos(az)
    lpf = lambda x, f: sg.sosfilt(sg.butter(2, f / (SR / 2), output="sos"), x)
    far = lpf(mono, 2500)
    idx = np.arange(n, dtype=float)
    out = []
    for side in (-1, 1):  # sol, sağ
        w = np.clip(-side * s_, 0, 1)  # bu kulak uzak taraftaysa 0-1
        y = (mono * (1 - 0.8 * w) + far * 0.8 * w) * 10 ** (-6 * w / 20)
        y = np.interp(idx - 0.0005 * w * SR, idx, y)
        b = np.clip(-c_, 0, 1) * 0.6
        y = y * (1 - b) + lpf(y, 4500) * b
        out.append(y)
    return np.stack(out, 1)


def pan_egrisi(p, n, t0):
    if p == "salla":
        tt = t0 + np.arange(n) / SR
        return 0.6 * np.cos(2 * np.pi * (tt - 22.3) / 1.6) * np.exp(-(tt - 22.3) / 8)
    if isinstance(p, tuple):
        return np.linspace(p[0], p[1], n)
    return np.full(n, float(p))


def render():
    n = int(SURE * SR)
    bus = {k: np.zeros((n, 2)) for k in ("ortam", "efekt", "muzik", "diyalog")}
    gate = np.ones(n)
    for t in TAKILMA:
        gate[int((t - 0.07) * SR): int(t * SR)] = 0
    gate = np.convolve(gate, np.ones(96) / 96, "same")
    for t, rel, db, o, _ in OLAYLAR:
        off = o.get("off", 0.0)
        src = kaynak(rel, int((off + o.get("dur", 999)) * SR) if "dur" in o else 0)
        x = src[int(off * SR):].copy()
        if "dur" in o:
            x = x[: int(o["dur"] * SR)]
        if "lp" in o:
            x = sg.sosfilt(sg.butter(4, o["lp"] / (SR / 2), output="sos"), x, axis=0)
        m = len(x)
        g = np.full(m, db) if "ramp" not in o else np.linspace(o["ramp"][0], o["ramp"][1], m)
        amp = 10 ** (g / 20)
        fi, fo = int(o.get("fi", 0) * SR), int(o.get("fo", 0) * SR)
        if fi:
            amp[:fi] *= np.linspace(0, 1, fi)
        if fo:
            amp[-fo:] *= np.linspace(1, 0, fo)
        i0 = int(t * SR)
        m = min(m, n - i0)
        x, amp = x[:m], amp[:m]
        if o.get("gate"):
            amp = amp * gate[i0: i0 + m]
        p = pan_egrisi(o.get("pan", 0.0), m, t)
        a = (p + 1) * np.pi / 4
        mono = x.mean(1)
        st = np.stack([mono * np.cos(a), mono * np.sin(a)], 1) * np.sqrt(2) if "pan" in o else x
        if "bin" in o:
            st = binaural(mono, o["bin"])
        bus[o.get("bus", "efekt")][i0: i0 + m] += st * amp[:, None]
    # müzik diyalog altında ~-7 dB kısılır (motorun otomatik ducking'i ile aynı); 0,15 sn atak, 0,4 sn bırakma
    act = (np.abs(bus["diyalog"]).max(1) > 10 ** (-40 / 20)).astype(float)
    act = np.convolve(act, np.ones(int(0.25 * SR)), "same") > 0
    duck = sg.lfilter([1 - np.exp(-1 / (0.15 * SR))], [1, -np.exp(-1 / (0.15 * SR))], act.astype(float))
    bus["muzik"] *= (10 ** (-7 * np.clip(duck, 0, 1) / 20))[:, None]
    return bus


def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True, stdin=subprocess.DEVNULL).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
    tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", out)[-1])
    return i, tp


def yaz(x, rel, gain):
    wav = os.path.join(PUB, rel[:-4] + ".wav")
    y = x * gain
    sf.write(wav, y.astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "alimiter=limit=0.66:level=false:attack=1:release=60",
                    "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", "320k", os.path.join(PUB, rel)], check=True, stdin=subprocess.DEVNULL)
    os.remove(wav)
    return lufs(os.path.join(PUB, rel))


def tablo():
    for t, rel, db, o, notu in sorted(OLAYLAR, key=lambda e: e[0]):
        lin = 10 ** (db / 20)
        ek = []
        for k in ("off", "dur", "fi", "fo", "lp"):
            if k in o:
                ek.append(f"{k} {o[k]}")
        if "ramp" in o:
            ek.append(f"rampa {o['ramp'][0]}→{o['ramp'][1]} dB")
        if "gate" in o:
            ek.append("takılma kapısı")
        p = o.get("pan", 0)
        ps = ("binaural " + "→".join(f"{z}°" for z in o["bin"])) if "bin" in o else "sarkaç" if p == "salla" else (f"{p[0]:+.2f}→{p[1]:+.2f}" if isinstance(p, tuple) else f"{p:+.2f}")
        print(f"| {t:5.2f} | {o.get('bus', 'efekt')} | `{rel.split('/')[-1]}` | {db:+d} dB ({lin:.2f}) | {ps} | {', '.join(ek)} | {notu} |")


if __name__ == "__main__":
    if "--tablo" in sys.argv:
        tablo()
        sys.exit()
    bus = render()
    kok = bus["ortam"] + bus["efekt"] + bus["muzik"]
    tam = kok + bus["diyalog"]
    tmp = os.path.join(PUB, "ses", "efekt", "_b10p2_olc.wav")
    sf.write(tmp, tam.astype(np.float32), SR)
    i, _ = lufs(tmp)
    os.remove(tmp)
    g = 10 ** ((-14.0 - i) / 20)
    print("ham I", i, "kazanç dB", round(20 * np.log10(g), 2))
    for _ in range(3):  # sınırlayıcı sonrası -14 LUFS'a yakınsat
        i2, _tp = yaz(tam, "ses/efekt/b10p2_tam_ref.mp3", g)
        if abs(i2 + 14) < 0.2:
            break
        g *= 10 ** ((-14.0 - i2) / 20)
    print("son kazanç dB", round(20 * np.log10(g), 2))
    res = {
        "efekt/b10p2_tam_ref": yaz(tam, "ses/efekt/b10p2_tam_ref.mp3", g),
        "efekt/b10p2_kok": yaz(kok, "ses/efekt/b10p2_kok.mp3", g),
        "muzik/b10p2_muzik": yaz(bus["muzik"], "ses/muzik/b10p2_muzik.mp3", g),
    }
    for k, v in res.items():
        print(k, "I %.1f LUFS, tepe %.1f dBFS" % v)
    cat_path = os.path.join(PUB, "ses", "katalog.json")
    cat = json.load(open(cat_path, encoding="utf-8"))
    d = {"efekt/b10p2_tam_ref": "B10 P2: BÜTÜN ses (diyalog dahil) referans ön-miks, -14 LUFS, 48 kHz, 53,5 sn.",
         "efekt/b10p2_kok": "B10 P2: ortam + efekt + müzik (diyalogsuz), tam_ref ile aynı kazanç; motorda tek katman olarak kullanılabilir.",
         "muzik/b10p2_muzik": "B10 P2: yalnız müzik/drone (sessizlikler dahil), tam_ref ile aynı kazanç."}
    for k, desc in d.items():
        c = k.split("/")[0]
        cat[k] = {"file": f"ses/{k}.mp3", "category": c, "duration": SURE, "loop": False, "desc": desc}
    json.dump(dict(sorted(cat.items())), open(cat_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
