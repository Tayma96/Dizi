"""Kırmızı Düğme B1: gömülü Türkçe altyazı (ASS). Replik zamanları ses dosyalarının kelime zamanlarından.
Kullanım: python3 tools/kd_altyazi.py <cikis.ass> --kanca 5.9 --acilis 24.267"""
import json, sys, os, argparse
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
ap = argparse.ArgumentParser(); ap.add_argument("cikis"); ap.add_argument("--kanca", type=float, default=5.9); ap.add_argument("--acilis", type=float, default=24.267); ap.add_argument("--kurgu", default="public/episodes/kd-b1-kurgu2.json")
a = ap.parse_args()

def man(klasor):
    return json.load(open(f"public/voice/{klasor}/manifest.json", encoding="utf-8"))
satirlar = []  # (bas, son, metin, stil)
def ekle(klasor, ad, t0, metin=None, stil="Alt"):
    m = man(klasor)[ad]
    w = m.get("words") or []
    bas = t0 + (w[0]["start"] if w else 0.1)
    son = t0 + (w[-1]["end"] if w else m["duration"]) + 0.35
    satirlar.append((bas, son, metin or m["text"], stil))

# açılış (kd_b1p2_ses.sh zamanları)
A = a.kanca
ekle("kd-b1-p2", "acilis_01", A + 11.7)
ekle("kd-b1-p2", "acilis_02", A + 14.7)
ekle("kd-b1-p2", "acilis_03", A + 18.5)
# devam (kurgu)
D = a.kanca + a.acilis
K = json.load(open(a.kurgu, encoding="utf-8"))
for c in K["ses"]:
    ad = c.get("ad")
    if not ad or ad == "bas": continue
    klasor = c["d"].split("/")[1]
    stil = "Ic" if c.get("ic") and ad.startswith("kiz") else "Alt"
    ekle(klasor, ad, D + c["t"], stil=stil)
# merak satırı (kancanın ilk saniyeleri)
satirlar.append((0.05, 2.6, "Bu düğmeye basmamalıydı...", "Ust"))

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"
bas = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Alt,Inter ExtraBold,62,&H00FFFFFF,&H00FFFFFF,&H00141014,&H64000000,1,0,0,0,100,100,0,0,1,6,2,2,90,90,430,1
Style: Ic,Inter ExtraBold,58,&H00F0D8FF,&H00FFFFFF,&H00141014,&H64000000,1,1,0,0,100,100,0,0,1,6,2,2,90,90,430,1
Style: Ust,Inter ExtraBold,70,&H00FFFFFF,&H00FFFFFF,&H00101010,&H64000000,1,0,0,0,100,100,0,0,1,7,2,8,80,80,260,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
satirlar.sort()
alt = [i for i, x in enumerate(satirlar) if x[3] != "Ust"]
for j in range(len(alt) - 1):
    i, n = alt[j], alt[j + 1]
    b, e, m, st = satirlar[i]
    satirlar[i] = (b, min(e, satirlar[n][0] - 0.05), m, st)
with open(a.cikis, "w", encoding="utf-8") as f:
    f.write(bas)
    for b, s, m, st in satirlar:
        m = m.replace("...", "…")
        f.write(f"Dialogue: 0,{ts(b)},{ts(s)},{st},,0,0,0,,{m}\n")
print(len(satirlar), "satır")
