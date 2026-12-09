"""7/24 B16 P1 eki: hamamdan çıkınca Ece'nin baktığı sokak (3 sn, 1980 belli). dis80 setinden tek çekim; b17_p2 yapısını kullanır.
Çıktı: public/episodes/724-17-sokak.json  (render: GKK-B1 {"episodeId":"724-17-sokak"})"""
import json, os, runpy, io, contextlib
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path(f"{K}/tools/b17_p2.py")
kam, K2, R3, E, dongu = g["kam"], g["K2"], g["R3"], g["E"], g["dongu"]
SURE = 4.5
DIS = {**g["DIS"],
       "araba": [{"x": [[0, -11], [2.6, 10]], "z": 1.6, "renk": "#c8642a", "egzoz": [[0, 0.8], [2.4, 0.3]]},
                 {"x": [[0, 14], [4.5, -9]], "z": 3.0, "renk": "#e8e0cc", "yon": -1}],
       "pankart": [{"x0": -1.4, "x1": 3.8, "y0": 3.0, "y1": 4.2, "z": 4.7, "metin": "HOŞ GELDİN 1980", "ampul": True}],
       "vitrin": [{"x": 1.9, "y": 2.15, "metin": "İyi Yıllar", "boy": 0.5, "stil": "kar"},
                  {"x": 1.9, "y": 1.45, "metin": "1980", "boy": 0.42, "stil": "kar"},
                  {"x": -4.0, "y": 1.9, "metin": "YILBAŞI\nİNDİRİMİ", "boy": 0.32, "stil": "kagit", "genis": 2.2},
                  {"x": -4.0, "y": 0.95, "metin": "Yeni Yılınız Kutlu Olsun", "boy": 0.16, "stil": "kagit", "genis": 2.6},
                  {"x": 2.9, "y": 3.98, "metin": "Yılbaşı Hediyeleri · Çam Süsü · Kartpostal", "boy": 0.13, "renk": "#2a4a2a"}],
       "vitrinAmpul": [{"x0": 0.3, "x1": 3.5, "y0": 0.1, "y1": 2.35}],
       "cam": [{"x": 0.85, "h": 1.5}],
       "kar": 70,
       "park": [{"x": 3.8, "z": 3.4, "renk": "#7a8a5a", "yon": -1}, {"x": -4.6, "z": 3.4, "renk": "#e8e0cc", "yon": -1}]}
PLAN = {"SK": {"set": "dis80", "kam": [K2(0, *kam(-2.4, 1.75, -4.4, 1.0, 1.7, 7.0, 76)), K2(SURE, *kam(-1.4, 1.7, -3.6, 1.6, 1.6, 7.0, 66))], "kamL": True, "elde": 0.25, "kisiler": []}}
SAHNE = {"kurgu": [[0, "SK"]], "plan": PLAN, "set": "dis80", "dis80": DIS, "bakkal80": g["DEP"], "kisiler": []}
SFX = dongu("sokak80_ortam", 0, SURE, 0.05, d="b16") + dongu("radyo_saz_dongu", 0, SURE, 0.025) + [E(0.2, "anadol_gecis", 0.4), E(1.0, "egzoz_patpat", 0.25, d="b16")]
bb = {"type": "insert", "dur": SURE, "kind": "sahne2d", "text": [json.dumps({**SAHNE, "t0": 0}, ensure_ascii=False, separators=(",", ":"))], "sfx": SFX}
sah = {"id": "s", "set": "market_kapi", "time": "aksam", "title": "Sokak 1980", "transition": "kesme", "cast": {}, "music": {"name": "yok"}, "beats": [bb]}
json.dump({"series": "724", "seriesTitle": "7/24", "episode": "724-17-sokak", "episodeNo": 16, "title": "B16 P1 eki: sokak", "endCard": False, "scenes": [sah]},
          open(f"{K}/public/episodes/724-17-sokak.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("ok")
