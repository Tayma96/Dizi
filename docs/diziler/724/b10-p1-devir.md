# B10 P1 devir notu (29 Kasım 2026, görüntü yönetmeni)

## Dosyalar
- `dizi-studio/tools/b10_p1.py`: üretici → `public/episodes/724-10-p1.json` + `public/voice/724-10-p1/manifest.json` (i_XX). Zamanlar `L` sözlüğünde (E1..E6, G6/G11/G3); ZIL, DUS, TEKME, CIK_ZIL, SON türetilir. `--kare t1 t2 ..` → out/b10/kare.json. Güvercin altyazısı manifest METNİYLE (anlaşılmaz) karaoke'ye dağıtılır. Replik vuruşu sesten 0,35 sn sonra biter (altyazı asılı kalmaz).
- `dizi-studio/tools/b10_p1_ses.py`: ücretsiz sentez efektleri `public/ses/efekt/b10_*` (zil, vızıltı, sub, tın, şangır, pıt, şap, kanat, kayma, tekme...), `efekt/b10_tatlim_pes` (oktav pes), `voice/724-10-p1/guv_3_uzak.mp3` (söner). `/opt/tts/venv/bin/python` ile çalıştır (scipy orada).
- `src/studio/engine/b10p1.tsx`: b8_market katmanları: GuvercinYan/GuvercinKapi (guv* alanları), Ucanlar (poltergeist yolları), SakizStand, Serpantin, Tuyler, Pullar, EceBacak (tekme), AyakYakin (görünüm "ayak").
- `src/studio/engine/Inserts18.tsx`: b10 katmanları, `grade`/`ton`/`kadinRim`/`odak`+`odakKirp` (sığ alan derinliği), `eceGizle`, görünüm `ayak`.
- `src/studio/rig/*`: `pose.hayalet` (Eye `kara`, HayaletYuz, SacYuz, boyun damarı, çatlak dudak, paslı kolye); Inserts16 `karakter`'de `hayalet` anahtarları renkleri karıştırır.
- `src/studio/engine/guvercin724.tsx`: görünüş aynı; eklenenler kanat/kanatAci (açık kanat), kafaYat, don, sark, ez, arkadan (kuyruk, topuk), yaw, elTit; pozlar arka/tutun/boyun/tada/parasut/savrul.
- `src/studio/sets/market724yan.tsx`: kamera artık PARAMETRİK: `yanKamAyarla({x,y,z,hx,hy,hz,f,vx,vy,roll})` (pitch hedef yüksekliğinden, roll = dutch), yakın düzlem kırpması (plW, line). Oda büyütüldü: doğu duvarı X 5.4 (GİRİŞ sürgülü cam kapı + LED saat: `GirisKapi`, BG prop `girisAcik`), güney vitrin duvarı Z −4.6, batı duvarı. `Market724YanReyon` (müşteri alanında reyonlar; ön plan katmanı olarak çizilmeli).

## Durum
- v1 (tek yan açı) tamamlandı, kare denetimi yapıldı: out/b10-p1-kontrol.png. Kullanıcı REDDETTİ: tek kamera, sıkışık alan, güvercin kameraya dönük.
- v2 (çok kurulum) YARIM: yalnız market724yan kamera/oda altyapısı yazıldı (tsc denetimi sürüyordu). HENÜZ YAPILMADI:
  1) Inserts18'de görünüm başına kamera: `p.yanKam [[t, x,y,z,hx,hy,hz,f,roll]]` → yan çiziminden önce `yanKamAyarla`; YAN_KAPI yerine `yanKapiNokta()`.
  2) Karakterleri dünya koordinatıyla yerleştirme: `q.yerW [[t, X, Z, boy, havalanma_m]]` → her karede `yanIsaret` ile [x,y,size] (eller zaten elGoreli).
  3) Reyon ön plan katmanı (karakterlerden sonra, blur) + paralaks.
  4) Güvercin PROFİL görünüşü (Ece'ye dönük konuşma; görünüş aynı renk/öğeler).
  5) Ece 3/4 ve sırt (OTS): `rig/head25d.tsx` Bas25D + Govde25D (Inserts11 ~730'daki kullanım örnek); Inserts18'de SirtEce/OnPlan var.
  6) Yerleşim (öneri): Mert X −0.6 Z 1.28, Elif X −0.75→−0.15 Z 1.5, Ece depo kapısı X 1.47 Z 1.74, giriş doğu duvarı Z −1.9; güvercin girişten tezgâhın sağ ucuna yürür, Ece'ye profil konuşur, tekmeyle doğuya (kapıya) uçar.
  7) Önerilen 12 kurulum: reyon arası geniş kuruluş (kamera −2.6,1.7,−3.2 → hedef 1.5,1.1,1.2, f≈650, ön plan reyonlar flu); kasa arkası ters açı (Mert omzu → Ece); Ece omzu üstü Elif'e (Bas25D aci 180); Elif belden yukarı solo (dönüşüm, odak); ayak insert (mevcut "ayak"); tavan yüksek açı poltergeist (y 2.9, pitch ~−35°, CCTV); dutch roll 8° Ece dua; giriş kapısı POV (Ece'den doğuya); yer seviyesi alçak açı (y 0.15) güvercin girişi ve tekme; tezgâh üstü güvercin profil iki kişilik; Mert göz bebekleri yakın; saat insert.

## Bilinen kusurlar (v1)
- Ayak insertinde bacaklar ince; güvercin arkadan uçuşta okunaksız; kuruluş ve ters açı yok.

## Komutlar
- Kare kolajı: `node tools/kareler.mjs 724-10-p1 0 out/b10/x.png <sn...> --olcek=0.2 --sutun=10 [--yeniden]` (10'dan fazla kare tek çağrıda bozuluyor).
- Render (onaydan sonra): `npx remotion render src/index.ts GKK-B1 out/724-10-p1-ham.mp4 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --props='{"episodeId":"724-10-p1","part":0}'` → `ffmpeg -i ... -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k ../bolumler/724-10-p1.mp4`

## v2 durumu (30 Kasım)
- Üretici v2 bloğu `tools/b10_p1.py` içinde ("v2 (çok kurulum)"): 27 kurulum (`cek(...)` = yanKam), karakterler `yerW`, güvercin `guvYon` (kameraya göre otomatik profil/önden/arkadan), eşyalar kafaların üstünde.
- Motor: Inserts18 yan+yanKam dalı (derinlik sıralaması + tezgâh örtme testi, kameranın arkasındaki karakter/eşya çizilmez), güvercin PROFİL görünüşü (`GuvercinProfil`), dünya koordinatlı tüy/pul/serpantin/tekme bacağı, SirtEce omuz üstü (`sirtEceW`), tezgâh yazısı arkadan görünmez, GİRİŞ/saat düz.
- Kolaj: dizi-studio/out/b10-p1-kontrol3.png (14 kare). Tam render alınmadı (onay bekliyor).
- Render: bolumler/724-10-p1.mp4 (63,8 sn, −14,4 LUFS). Son kolaj: dizi-studio/out/b10-p1-son.png.
