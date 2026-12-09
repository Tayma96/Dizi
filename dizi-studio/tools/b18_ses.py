"""B17 "Kaydırma" efekt türevleri (ÜCRETSİZ: mevcut kütüphane kayıtlarından ffmpeg ile kesme/perde/ters çevirme + sentez).
Kaynaklar public/ses/efekt ve public/ses/muzik (lisanslar public/ses/LISANSLAR.csv). Çıktı: public/ses/b17/*.mp3
Kullanım: python3 tools/b18_ses.py"""
import os
import subprocess

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E, M, O = f"{K}/public/ses/efekt", f"{K}/public/ses/muzik", f"{K}/public/ses/b17"
os.makedirs(O, exist_ok=True)


def ff(ad, girdi, filtre, sure=None):
    cmd = ["ffmpeg", "-y", "-v", "error", *girdi, "-af" if not filtre.startswith("[") else "-filter_complex", filtre]
    if sure:
        cmd += ["-t", str(sure)]
    cmd += ["-ac", "2", "-ar", "44100", "-b:a", "160k", f"{O}/{ad}.mp3"]
    subprocess.run(cmd, check=True)


fade = lambda d, f=0.04: f"afade=t=in:d=0.005,afade=t=out:st={max(0, d - f):.3f}:d={f}"
# kaydırma tıkları (3 farklı perde) ve whoosh'lar (her kaydırma farklı)
for i, r in enumerate([1.0, 1.12, 0.9]):
    ff(f"tik{i}", ["-i", f"{E}/b16_kaydir_tik.mp3"], f"asetrate=44100*{r},aresample=44100,volume=1.2")
for i, (r, d) in enumerate([(1.25, 0.32), (1.1, 0.36), (1.4, 0.28), (0.95, 0.4), (1.55, 0.26), (0.85, 0.45)]):
    ff(f"vuh{i}", ["-ss", "0.35", "-i", f"{E}/el_whoosh_kay.mp3"], f"asetrate=44100*{r},aresample=44100,highpass=f=300,{fade(d, 0.12)}", d)
# akıştaki videoların 0,6 sn'lik mini müzikleri (kaydırınca kesilir)
for ad, src, ss in [("j_araba", "aksiyon", 4.0), ("j_villa", "b8y_rom_1", 2.0), ("j_cati", "b8y_rom_2", 1.0), ("j_dans", "b8y4_twerk", 3.0), ("j_cocuk", "b8y_ask_a", 1.5), ("j_araba2", "aksiyon", 12.0)]:
    ff(ad, ["-ss", str(ss), "-i", f"{M}/{src}.mp3"], f"{fade(0.7, 0.15)},volume=0.9", 0.7)
# halka videosu: kuru sert cızırtı (parazit + 50 Hz uğultu), 1,2 sn
ff("halka_cizirti", ["-stream_loop", "3", "-i", f"{E}/parazit.mp3", "-f", "lavfi", "-i", "sine=f=50:d=1.2"],
   "[0:a]atrim=0:1.2,highpass=f=900,volume=0.8[a];[1:a]volume=0.5[b];[a][b]amix=inputs=2:duration=first,afade=t=out:st=1.05:d=0.15")
# ekran cızıltısı (çok kısık, yüksek perdeli; sessizlik sahnesi)
ff("ekran_vizilti", ["-f", "lavfi", "-i", "sine=f=7400:d=3.0", "-f", "lavfi", "-i", "anoisesrc=d=3.0:c=pink:a=0.05"],
   "[0:a]volume=0.06,tremolo=f=7:d=0.4[a];[1:a]highpass=f=6000,volume=0.3[b];[a][b]amix=inputs=2,afade=t=in:d=0.4,afade=t=out:st=2.5:d=0.5")
# ters nefes (tersten çalınmış derin nefes), ıslak çıkış, tek kalp vuruşu, çıt (sıkışma), krak (çerçeve)
ff("ters_nefes", ["-i", f"{E}/b12p3s_yaratik_nefes.mp3"], f"areverse,asetrate=44100*0.85,aresample=44100,{fade(1.6, 0.2)}", 1.6)
ff("islak_cikis", ["-ss", "0.6", "-i", f"{E}/b13_islak2.mp3"], f"{fade(1.2, 0.3)}", 1.2)
ff("islak_kavra", ["-ss", "2.2", "-i", f"{E}/b13_islak3.mp3"], f"{fade(0.8, 0.2)}", 0.8)
ff("kalp_tek", ["-i", f"{E}/kalp_atisi.mp3"], f"lowpass=f=160,volume=1.6,{fade(0.7, 0.2)}", 0.7)
ff("cit", ["-i", f"{E}/b12p2_tik.mp3"], f"asetrate=44100*0.7,aresample=44100,volume=1.4,{fade(0.25)}", 0.25)
ff("krak", ["-ss", "0.2", "-i", f"{E}/b5_kitin_catirti.mp3"], f"{fade(0.5, 0.1)},volume=1.3", 0.5)
ff("gicir_cerceve", ["-i", f"{E}/b12p3s_gicirti.mp3"], f"asetrate=44100*1.15,aresample=44100,{fade(0.6, 0.15)}", 0.6)
# araba alarmı "viu viu" (kısa)
ff("alarm_kisa", ["-i", f"{E}/b8y_alarm.mp3"], f"{fade(0.9, 0.15)}", 0.9)
# TV açılışı (tık + cızırtı), damlalar (iki farklı perde), PAT + şapırtı
ff("tv_ac", ["-i", f"{E}/b13_floresan_tik.mp3", "-stream_loop", "2", "-i", f"{E}/parazit.mp3"], "[1:a]atrim=0:0.9,highpass=f=700,volume=0.6,adelay=60|60[b];[0:a][b]amix=inputs=2:duration=longest,afade=t=out:st=0.85:d=0.15")
for i, r in enumerate([1.0, 0.86, 1.12, 0.94]):
    ff(f"damla{i}", ["-i", f"{E}/b12s_damla.mp3"], f"asetrate=44100*{r},aresample=44100,volume=1.2")
ff("sapirti", ["-i", f"{E}/b10e_sap.mp3"], f"{fade(1.1, 0.3)}", 1.1)
ff("floresan_son", ["-i", f"{E}/b13_floresan_tik.mp3"], "asetrate=44100*0.8,aresample=44100,volume=1.1")
print("tamam:", sorted(os.listdir(O)))
