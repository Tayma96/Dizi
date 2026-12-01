"""B1 sıkı kurgu: eski devam zaman çizelgesinden kesitler (EDL) → yeni ses kurgusu JSON + kesit listesi (src/studio/kd2/kesim.json)."""
import json, os
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
KESIT = [(0, 5.0), (7.0, 13.4), (13.4, 17.0), (17.0, 21.4), (21.4, 26.0), (26.0, 32.0), (32.0, 35.8), (35.8, 42.2), (42.2, 45.0), (45.0, 47.5), (48.0, 55.1), (157.0, 170.6), (170.6, 201.0)]
K = json.load(open("public/episodes/kd-b1-kurgu.json", encoding="utf-8"))
yeni, t = [], 0.0
harita = []
for a, b in KESIT:
    harita.append((a, b, t)); t += b - a
SURE = round(t, 3)
def esle(x):
    for a, b, o in harita:
        if a - 1e-6 <= x < b: return o + x - a
    return None
for c in K["ses"]:
    if c.get("dongu"): continue
    for off in c.get("tekrar", [0]):
        n = esle(c["t"] + off)
        if n is None: continue
        d = dict(c); d.pop("tekrar", None); d["t"] = round(n, 3)
        yeni.append(d)
yeni.insert(0, {"d": "ses/efekt/kd_oda_tonu.mp3", "t": 0, "v": -27, "dongu": SURE})
json.dump({"aciklama": "B1 sıkı kurgu (yalnız oda): kd_b1_kesim.py ile kd-b1-kurgu.json'dan türetildi", "sure": SURE, "ses": yeni}, open("public/episodes/kd-b1-kurgu2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump({"kesit": [[a, b] for a, b in KESIT], "sure": SURE}, open("src/studio/kd2/kesim.json", "w"))
print("süre", SURE, "ses", len(yeni))
