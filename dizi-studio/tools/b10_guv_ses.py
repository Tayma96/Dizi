"""7/24 B10 P1: güvercin sesleri (kullanıcının kendi ürettiği videolardan ayrıldı) → public/voice/724-10-p1/
- guv_11: "bana"nın ilk hecesinde (7,35 sn) kesilir (Ece'nin tekmesi; kullanıcı: "tam 7-8. saniyede kes").
- Hepsi −16 LUFS'a getirilir (ElevenLabs replikleriyle aynı seviye), Whisper kelime zamanları + ağız şekilleri manifest.json'a yazılır.
- Altyazılar bilerek anlaşılmaz (meme; kullanıcı: "alt yazıyı da anlamsız şeyler yaz").
Kullanım: python3 tools/b10_guv_ses.py
"""
import json
import os
import subprocess
import sys

import numpy as np

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(K, "tools"))
D = f"{K}/public/voice/724-10-p1"

KLIP = {
    # id: (kaynak, kesme sn veya None, altyazı)
    "guv_6": ("guv_6.wav", None, "Bu gonu burdağın gımak isdiyo musun?"),
    "guv_11": ("guv_11.wav", 7.35, "Deyorum gi... bugün borodan çıkmak isdiyosan ba—"),
    "guv_3": ("guv_3.wav", None, "Hırrbö gugu gurrl!"),
}


def oku(f, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


VIS = {}
for _g, _v in (("aâ", "A"), ("e", "E"), ("iıîy", "I"), ("oö", "O"), ("uüû", "U"), ("mbp", "M"), ("fv", "F"), ("lnrtdszşcçjkgğh", "L")):
    for _c in _g:
        VIS[_c] = _v


def agiz(words, a, sr=16000, fps=30):
    """tools/seslendir.py visemes_for_words'ün librosa'sız eşi: harfleri kelime süresine yayar, kısık seslilerde ağzı az açar."""
    hop = sr // fps
    rms = np.array([np.sqrt((a[i:i + hop * 2] ** 2).mean() + 1e-12) for i in range(0, len(a), hop)])
    thr = max(1e-4, np.percentile(rms, 25) * 1.2)
    cues = []
    for w in words:
        lt = [c for c in w["w"].replace("I", "ı").replace("İ", "i").lower() if c in VIS]
        if not lt:
            continue
        step = max(0.05, w["end"] - w["start"]) / len(lt)
        for i, c in enumerate(lt):
            t = w["start"] + i * step
            v = VIS[c]
            j = min(len(rms) - 1, int((t + step / 2) * fps))
            if rms[j] <= thr and v in "AEO":
                v = "L"
            cues.append({"t": round(t, 3), "v": v})
        cues.append({"t": round(w["end"], 3), "v": "X"})
    cues.sort(key=lambda c: c["t"])
    cues = [c for i, c in enumerate(cues) if not (c["v"] == "X" and i + 1 < len(cues) and cues[i + 1]["t"] - c["t"] < 0.08)]
    out = []
    for c in cues:
        if not out or out[-1]["v"] != c["v"]:
            out.append(c)
    return out


def main():
    from faster_whisper import WhisperModel

    m = WhisperModel("small", device="cpu", compute_type="int8")
    man = {}
    for kid, (src, kes, alt) in KLIP.items():
        ham = f"{D}/{src}"
        out = f"{D}/{kid}.mp3"
        af = []
        if kes:
            af.append(f"atrim=0:{kes},afade=t=out:st={kes - 0.03}:d=0.03")
        af.append("loudnorm=I=-16:TP=-1.5:LRA=11")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ham, "-af", ",".join(af), "-ar", "44100", "-ac", "1", "-b:a", "192k", out], check=True)
        a = oku(out)
        seg, _ = m.transcribe(a, language="tr", word_timestamps=True)
        words = [{"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for s in seg for w in s.words]
        if kes:  # kesilen son kelime: kesmede biter
            words = [w for w in words if w["start"] < kes - 0.05]
            if words:
                words[-1]["end"] = min(words[-1]["end"], round(kes, 3))
            if not words or words[-1]["end"] < kes - 0.15:  # kesilen "ba—" hecesi (Whisper duymaz): 7,14'te başlar
                words.append({"w": "ba", "start": 7.14, "end": round(kes, 3)})
        cues = agiz(words, a)
        dur = len(a) / 16000
        man[kid] = {"file": f"voice/724-10-p1/{kid}.mp3", "voice": "kullanici-video", "emotion": "notr", "text": alt, "heard": " ".join(w["w"] for w in words),
                    "duration": round(dur, 3), "words": words, "mouth": cues, "kaynak": "kullanici", "kredi": 0}
        print(kid, round(dur, 2), "|", man[kid]["heard"], "|", len(cues), "ağız")
    json.dump(man, open(f"{D}/manifest.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
