"""Kırmızı Düğme kd2 ses miksi: kurgu JSON'undaki ses yerleşimini videoya basar, −14 LUFS.
Kullanım: python3 tools/kd_miks.py <video.mp4> public/episodes/kd-b1-kurgu.json <cikis.mp4>
Alanlar: d (public/ altında dosya), t (sn), v (dB), kes (sn), dongu (sn, döngüle), eko, telefon, ic (iç ses), uzak (ilk N sn boğuk), tekrar ([ofsetler])."""
import json, subprocess, sys, os
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
video, kurgu, cikis = sys.argv[1:4]
K = json.load(open(kurgu, encoding="utf-8"))
SON = float(K["sure"])
girdiler, filtre, etik = [], [], []
n = 0
for c in K["ses"]:
    zamanlar = [c["t"] + o for o in c.get("tekrar", [0])]
    for t in zamanlar:
        girdiler += (["-stream_loop", "-1"] if c.get("dongu") else []) + ["-i", "public/" + c["d"]]
        i = len(girdiler) // (4 if c.get("dongu") else 2)  # yer tutucu, aşağıda gerçek indeks kullanılır
        n += 1
        zinc = []
        if c.get("dongu"): zinc.append(f"atrim=0:{c['dongu']}")
        if c.get("kes"): zinc.append(f"atrim=0:{c['kes']},afade=t=out:st={max(0, c['kes'] - 0.12)}:d=0.12")
        zinc.append("aformat=channel_layouts=stereo,aresample=48000")
        if c.get("telefon"): zinc.append("highpass=f=500,lowpass=f=3400,acrusher=bits=12:mix=0.15")
        if c.get("eko"): zinc.append("aecho=0.8:0.7:160|330:0.35|0.18")
        if c.get("ic"): zinc.append("aecho=0.8:0.5:45:0.25")
        zinc.append(f"volume={c.get('v', 0)}dB")
        if c.get("uzak"): zinc.append(f"lowpass=f=1100:enable='lt(t,{c['uzak']})'")
        if c.get("dongu"): zinc.append("afade=t=in:d=0.4")
        ms = int(t * 1000)
        zinc.append(f"adelay={ms}|{ms}")
        filtre.append(f"[{n}:a]" + ",".join(zinc) + f"[s{n}]")
        etik.append(f"[s{n}]")
# girdi listesini sıfırdan doğru kur (dongu için -stream_loop girdiden önce)
args = ["-i", video]
for c in K["ses"]:
    for _ in c.get("tekrar", [0]):
        if c.get("dongu"): args += ["-stream_loop", "-1"]
        args += ["-i", "public/" + c["d"]]
f = ";".join(filtre) + ";" + "".join(etik) + f"amix=inputs={len(etik)}:normalize=0,atrim=0:{SON},alimiter=limit=0.89:level=false[k]"
gecici = cikis + ".ara.mp4"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *args, "-filter_complex", f, "-map", "0:v", "-map", "[k]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(SON), gecici], check=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", gecici, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", cikis], check=True)
os.remove(gecici)
o = subprocess.run(["ffmpeg", "-i", cikis, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
print([l.strip() for l in o.splitlines() if l.strip().startswith("I:")][-1])
