"""Uzun efekt/müzik katmanlarını vuruş sınırlarında böler (Episode.tsx sfx'i vuruş sonu + 6 sn'de keser).
Her parça: kirp (dosyada atlanan sn) + sure + zarf (parçanın başına kaydırılır)."""
import subprocess

_DUR = {}


def sure_dosya(isim, kok):
    if isim not in _DUR:
        p = f"{kok}/public/ses/{isim}.mp3"
        _DUR[isim] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip() or 0)
    return _DUR[isim]


def bol(sfx_listesi, araliklar, kok):
    """araliklar: [(a, b), ...] vuruşlar; döner: her vuruş için göreli sfx listesi"""
    out = [[] for _ in araliklar]
    for s in sfx_listesi:
        t0 = s["at"]
        kirp0 = s.get("kirp", 0) or 0
        L = s.get("sure") or max(0.0, sure_dosya(s["name"], kok) - kirp0)
        t1 = t0 + L
        for j, (a, b) in enumerate(araliklar):
            if not (a <= t0 < b) and not (t0 < a < t1):
                continue
            c0 = max(t0, a)
            son = (j == len(araliklar) - 1) or t1 <= b + 5.5
            c1 = t1 if son else min(t1, b)
            k = c0 - t0
            p = {**s, "at": round(c0 - a, 3), "kirp": round(kirp0 + k, 3), "sure": round(c1 - c0, 3)}
            if s.get("zarf"):
                p["zarf"] = [[round(z[0] - k, 3), z[1]] for z in s["zarf"]]
            if p["kirp"] == 0:
                p.pop("kirp")
            out[j].append(p)
            if son:
                break
    return out
