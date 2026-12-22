# Kırmızı Düğme · yeni çizim motoru (22 Aralık 2026)
Eski motordan (Remotion, `src/studio`, kd2) bağımsız. Yalnız Node + `@napi-rs/canvas` (MIT) + ffmpeg. Yazı tipi Barlow Condensed (OFL).

**Görünüm:** konturu olmayan, ışıkla boyanan 2D. Her parça düz bir şekil; hacim, şeklin içine düşen gölge/ışık bandından gelir (`motor.mjs` `part`).

| Dosya | İş |
|---|---|
| `motor.mjs` | şekil, ışık, anahtar pozlar (`K`, `pozlar`), yay fiziği (`yay`), uzuv (`uzuv`+`serit`: tek parça, eklem kopmaz) |
| `el.mjs` / `yuz.mjs` | el pozları (`EL`) / baş: yaw, pitch, göz, kaş, ağız, gözyaşı |
| `karakter.mjs` | gobek, kurye, kiz, teyze; `ciz(ad, f(t)→poz, t)` göz→baş→gövde gecikmesi, nefes, göz kırpma, saç/göbek sallanması otomatik |
| `mekan.mjs` | düğme duvarı, çevirmeli tabela, bölme, kamera (`sahne`), son renk katmanı (`son`) |
| `esya.mjs` | çay, megafon, kolonya, telefon, anne |
| `bolum.mjs` | çekim listesi (`cek(ad, süre, f)`) |
| `ses.py` | müzik + efekt sentezi, replikler, −14 LUFS |

```
npm i
node kontak.mjs a.jpg A1:.9 B5:3.8          # kare kontrolü (çekim:saniye)
ADIM=6 node render.mjs onizleme.mp4 .3 4    # hızlı hareket kontrolü
node render.mjs son.mp4 1 4                 # tam render (~7 dk)
/opt/tts/venv/bin/python ses.py ses.wav
```
Dikkat: `ses.py` içindeki `S` süreleri `bolum.mjs` ile aynı olmalı. napi-canvas'ta `destination-out/in` dönüşümle birlikte bozuk; birim dönüşümle kullan.
