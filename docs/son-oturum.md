# Son oturum notu (15 Aralık 2026) — /clear sonrası ÖNCE BUNU OKU

## 15 Aralık 2026: B19 bitti, B20 FİNAL başlıyor
- **B19 teslim:** `bolumler/724-20.mp4` (111 sn), `724-20b.mp4` (61 sn), `724-20c.mp4` (kaos, 25,8 sn), `724-20d.mp4` (istila, 22,7 sn). Kullanıcı kurguda uç uca ekliyor. `724-20.mp4` içindeki "yükselen montaj" kodda var, render EDİLMEDİ (kullanıcı istemedi).
- **Ses dersi:** `efekt/ates.mp3` = ateş çıtırtısı; silah için `efekt/silah_tabanca` / `silah_boguk`. `b10_sub` en fazla 0,3. Ayrıntı `docs/goruntu-kalite-rehberi.md` sonu.
- **Yeni genel modüller (b10p3.tsx):** DepoCanavar `yik/damar`, `DevEl`, `CanavarGozler`, uçan `moloz/tavan/cam`.
- **ElevenLabs:** bu oturum B19'da 40,5 + 34 kredi (MCP, flow `P8pXXW8ckRyF9bqh6bCY`, lider sesi `j9K9HnBcmgA6xNWqjlX0`).
- **SIRADAKİ İŞ: B20 FİNAL.** Kullanıcı metni `docs/diziler/724/b20-senaryo.md` (aynen). Kullanıcı senarist + metin editörü ALT AJANI istedi; /clear sonrası kullanıcı "başlat" deyince çalıştırılır (tahmini maliyet ~100–150 bin token; dosya listeli dar görev ver: b20-senaryo.md, bolumler.md, karakterler.md, ipuclari.md, bible.md).


## 0. 6 Aralık 2026: altyapı yükseltmesi (B15 öncesi)
- **ElevenLabs:** ortamın ağ sırrındaki hesap bitti (tools/elevenlabs.py o hesabı kullanır). Kullanıcı MCP bağlayıcısını eski hesaba (10.000 kredi, payg, ses yuvası dolu 4/3) bağladı → üretim skill'in **MCP yolu (bölüm 5)** ile; kuru tahmin + onay + kredi kontrolü şart.
- **Kamera** (`docs/kamera-dili.md`), **ışık** (`docs/isik-dili.md`), **uzuv/kol** (`docs/uretim-rehberi.md` sonu) kütüphaneleri hazır; görüntü yönetmeni tanımı bunlara bağlandı. Kullanıcı: "alt ajan için yeterince referans verdik, kendi doğaçlamalarıyla iyi sonuç çıkarır."
- Earshot (MIT) kurulu: kodla ücretsiz ses efekti. Masterpiece aracı bulunamadı (kullanıcıdan link bekleniyor).
- Her işlemde render yok; kontak sayfasıyla kontrol.
- **Sıradaki:** kullanıcı 7/24 Bölüm 15 senaryosunu verecek ("senaryo için biraz düşüneyim").

# (Eski) 24 Kasım 2026 akşamı notu

## 1. Token / limit stratejisi (kullanıcıyla konuşuldu)
- Sorun: Claude limiti bir bölüme zor yetiyor (özellikle görüntü yönetmeni işi). Kullanıcı 1 hafta bekleyemiyor.
- **OmniRoute** denendi: kuruldu (npm, bu konteynerde; yeni oturumda yok), ama bu bulut oturumunda Claude'un kendisi ona yönlendirilemez. Anahtarsız ücretsiz sağlayıcılar işe yaramadı (Pollinations artık anahtar istiyor, UncloseAI kapandı, DuckDuckGo/Cloudflare engelli, AI Horde çalışıyor ama zayıf). Gemini'yi OmniRoute'a bağlamak 400 verdi. **Sonuç: OmniRoute kullanılmıyor.**
- **Gemini** bağlandı: kullanıcının ücretsiz anahtarı ortamın ağ sırrında (generativelanguage.googleapis.com, Bearer). Araç: `dizi-studio/tools/gemini.py` (görev + `--dosya` bağlam dosyaları → çıktı; `--cikis`, `--kod`). Ücretsiz katmanda çalışan model `gemini-2.5-flash`; pro modellerin ücretsiz kotası 0; 3.8-flash çoğu zaman meşgul.
- **Gemini'nin karnesi (B8 P1 denemesi):** senarist raporu orta (sürekliliği doğru buldu, asıl esprileri kaçırdı), görüntü raporu zayıf (sahne sırası, 180°, cast biçimi yanlış; 3D'den söz etti), ses raporu iyi. Türkçe şive/replik işinde güvenilmez.
- **Kararlaşan çalışma düzeni:**
  - Uzun yazma işleri (rapor taslağı, uzun kod, tekrar eden işler) Gemini'ye. Bağlam dosyalarını Claude okumaz, `--dosya` ile Gemini'ye verir. Claude yönetir, kısa denetler, düzeltir.
  - Yaratıcı/kritik kararlar (kanca, çekim tasarımı, son kontrol) Claude'da; kullanıcı yüksek efor modunu koruyor.
  - Kare kontrolünde tek tek tam boy resim yerine küçük **kontak sayfası** (birkaç kare tek resimde). Yapılacak: `gemini.py`'ye resim/ses girişi + kontak sayfası aracı (henüz yapılmadı).
  - **Her parça bitince /clear**; her şey dosyalarda. Uzun konuşma = en büyük tüketim.
  - Alt ajan (Agent) yine çalıştırılmaz.

## 2. Kullanıcının senaryo görüşü (kalıcı)
- "En önemli şey senaryo. Senaryo izleyiciye merak hissettirir, sevdirirse izleyici viral yapıyor."
- İlk 3-4 saniye kancası her parçada güçlü bağlanmalı.

## 3. 7/24 — Bölüm 8 (YENİ) Parça 1: kaldığımız yer
- Diğer oturumun dalı (`claude/affectionate-allen-dxvfpb`) bu dala birleştirildi; birleşik 7. bölüm `bolumler/724-07.mp4`.
- Metin + kararlar: `docs/diziler/724/bolumler.md` sonu. Devir: `docs/diziler/724/b8y-p1-devir.md`. Gemini raporları: `docs/diziler/724/raporlar/b8y-p1-*.md`. Dosya öneki `724-08y`.
- Kararlar: Bölüm 8 = 3-4 parça; P1 "Benim önlüğüm nerde abi" ile biter; rüzgâr/cırcır YOK, âşık bakışı anime tarzı; doğaçlama izni yok (yeni replik eklenmez).
- **Kanca kararı verildi: A** (kullanıcı, 24 Kasım). Eski not: Önerim A: Ece kasaya avuçlarını "bam" vurur + "ölüme gönderdin beni abi"; Sabri konuşurken arkada depo kapısının kolu yavaşça iner (izleyici görür, Ece görmez); kapı Sabri'nin "geçer" kelimesinde açılır → "aaaa yine miii". B: ileriden 1,5 sn anime anı. C: hızlı yaklaşma.
- Sonra: Mert cast girdisi (`cast.json`, adam724 biçimi; genç, mavi göz, kumral-kahve saç), ElevenLabs ses önizlemeleri (ücretsiz, kullanıcı seçer; parça kredi tavanı 1.000, tahmin ~409), üretici `tools/b8y_p1.py` (`tools/b8p2.py` örnek), render, kontak sayfasıyla denetim.
- Sahnenin asıl esprisi (Gemini kaçırdı): işi bağıra çağıra bırakan Ece, Mert'i görünce önlüğünü istiyor.

## 4. Kırmızı Düğme: beklemede
- Durum `docs/diziler/dugme/bolumler.md` sonunda (kanca v6 ve Parça 2 onaylı; 3D denemesi 18/300 karede durduruldu). Kullanıcı istemedikçe devam edilmez.

## 5. 24 Kasım gece, /clear sonrası
- Kanca A seçildi. `cast.json`'a `mert724` eklendi (geçici: slick saç). Rig'e opt-in `yakisikli` bayrağı eklendi (göz altı çizgisi yok, keskin çene, koyu/kalın kaş). Kadro sayfası artık `ids`/`ekstra` props alıyor.
- Mert görünüm seçenekleri: `docs/diziler/724/raporlar/b8y-mert-secenekler.png` (1 slick, 2 slick+kirli sakal, 3 shortMale+kirli sakal, 4 spiky). Hepsi boy 1.07, omuz 1.15. Kullanıcı seçimi bekleniyor.
- Still render: `--browser-executable=/opt/pw-browsers/chromium` (remotion.media erişilemiyor).
- Mert görünümü: ilk dağınık (ek ayar yok). Doğaçlama akışı onaylı (bolumler.md sonu; "bu insan mı" âşık tonda).
- Mert ses adayları (10, ücretsiz önizleme): https://claude.ai/artifact/3U3mQJvHUdYzgJpbzRdwoa · liste: `docs/diziler/724/raporlar/b8y-mert-ses-adaylari.json` (n, vid, sahip). Seçimden sonra: `python3 tools/elevenlabs.py ata mert724 <vid> --sahip <sahip> --ad "<ad>"`.
- ElevenLabs: proxy hesabında 13.901 kredi kaldı (24 Kasım). api.us.elevenlabs.io önizlemeleri api.elevenlabs.io'ya çevrilerek iniyor.
- **Model: eleven_v4** (kullanıcı hatırlattı, 24 Kasım; aracın varsayılanı zaten v4, turbo değil).
- Mert sesi: Yunus - Charismatic Turkish Male (Q5n6GDIjpN0pLOlycRFT), atandı.
- B8 P1 sesleri üretildi (eleven_v4, 12 dosya, **352 kredi**; tahmin 882'ydi). Ses JSON: `public/episodes/724-08y-p1-ses.json`; dosyalar `public/voice/724-08y-p1/`. Whisper: hepsi temiz (E4a "Abii" uzatması "Ağabey" duyuldu, dinlenecek). Dinleme sayfası: https://claude.ai/artifact/JJWfhK93tGH4byirdedM5x . Bekleyen: kullanıcı dinleyip M1a/M1b seçecek, yeniden çekim isterse kodla.
- Whisper için ortama `us.aws.cdn.hf.co` eklendi; komut: `HF_HUB_DISABLE_XET=1 /opt/tts/venv/bin/python tools/ses_kontrol.py <id>`.
- Sonraki: üretici `tools/b8y_p1.py` (`tools/b8p2.py` örnek), render, kontak sayfası.
- **Kullanıcı (24 Kasım):** sesler onaylı; Mert repliği **M1a** (1. ton). Üretici yöntemi Claude'a bırakıldı: "en iyi şekilde yapın; diğer bölümlerdeki görsel stilimizi ve kalitemizi bozmayın."
- **B8y P1 üretimi (24 Kasım gece):** üretici `tools/b8y_p1.py` (+ `tools/b8y_p1_ses.py` efekt/müzik türevleri; önce ses, sonra üretici). Motor eklemeleri: Inserts18 → Mert (kasa, `kar.kasa.mert`), depo kapısı (menteşe sağda, `depo`/`depoKol`), Mert'in duvardaki gölgesi (`mertGolge`, depo ışığından sola), anime arka/ön (`anime`, `animeYarim`, `animeMerkez`), sarsıntı (`sars`). Rig: göz başına `parilti` ve `gozKis`.
- Kontrol: `node tools/kareler.mjs 724-08y-p1 1 <png> <sn...> --olcek=0.25 --sutun=6 --yeniden`. Render: chromium_headless_shell-1243 yolu (parca.sh'deki yol çalışmıyor), sonra -14 LUFS.
- B8y P1 render: `bolumler/724-08y-p1.mp4` (49,8 sn, −14 LUFS). Kullanıcı onayı bekleniyor.
- **P1 geri bildirimi geldi (bolumler.md "B8 (yeni) P1: kullanıcı geri bildirimi"): görsel yeniden; P2 metni geldi (bolumler.md).** Kullanıcı "görüntü yönetmenini devreye sokalım" dedi.
- **Kullanıcı (24 Kasım):** "görüntü yönetmenini çalıştır" → goruntu-yonetmeni ajanı bu iş için AÇIKÇA istendi (23 Kasım ajan yasağına istisna). Ana oturum: sesler ("kusursuz", ElevenLabs v4).
- Ses (ana oturum): P1 âşık müziği `muzik/b8y_ask` (ElevenLabs Music 15 sn, 212 kredi; tek parça, SFX "DON"da d0+0.3). P1 cızırtı (plak/sok) kaldırıldı. P1 toplam: 352 + 212 = 564 kredi.
- P2 replikleri üretildi (v4, 14 dosya, 337 kredi): `public/episodes/724-08y-p2-ses.json`, `public/voice/724-08y-p2/`. "Mert kurallar, hemen kuralları ezberle" = ECE söyler (kullanıcı). Dinleme sayfası: https://claude.ai/artifact/H1eyKcahVf5AuSfiDgeWaF . Kullanıcı a/b seçecek. Kalan: 13.024 kredi.
- Görüntü yönetmeni ajanı P1 görselini baştan kuruyor (örnek sahne: açılış → Mert'in çıkışı, `bolumler/724-08y-p1-ornek.mp4`).
- P2 ses seçimi yapıldı (secim.json).
- P1 yeniden kuruldu (kullanıcı kuralı; ana oturum, ajansız): `bolumler/724-08y-p1.mp4`. P2 üretici `tools/b8y_p2.py` + `tools/b8y_p2_ses.py`; render `bolumler/724-08y-p2.mp4`. Kullanıcı: görüntü yönetmeni ajanı çok token harcadı → bundan sonra ajan YOK.
- P2 render: `bolumler/724-08y-p2.mp4` (43,1 sn, −14 LUFS). Kullanıcı onayı bekleniyor.
- **Kullanıcı (24 Kasım):** müzik pembe arka planın olduğu HER yerde (kesitler `tools/b8y_muzik.py`, ses 0,35 = "çok az yükselt"); P1+P2 TEK video: `bolumler/724-08.mp4` (ham parçalar out/724-08y-p{1,2}-ham.mp4 → concat → −14 LUFS).
- Birleşik B8: `bolumler/724-08.mp4` (92,8 sn, −14 LUFS). Kullanıcı onayı bekleniyor.
- **B8y P3 (10 sn bölümler):** 3p1b → `bolumler/724-08y-p3a.mp4` (motor: Inserts19 `b8_fps`, üretici `tools/b8y_p3.py`). Ses şimdilik kütüphaneden (ücretsiz); ElevenLabs efektleri onay bekliyor.
- 3p1b v2: koreografi baştan (sert adım darbesi, takılıp düşme + kararma, ses → donma → yavaş sonra hızlı dönüş + saç, yaratık durup baş eğer, dolly zoom, kalp nabzı, 4 itiş, panik dönüş, ellerle itip sendeleyerek kalkış). ElevenLabs SFX 11 adet `efekt/b8y3_*` (415 kredi; kalan 12.609).
- 3p1b v3: yaratık yeniden (geri kırık dizler, kaburga/omurga, fazladan eklemli kollar + sürünen pençeler, göz kümesi, açılan dikey yarık ağız + çığlık `b8y3_ciglik`). Doğaçlama izni CLAUDE.md'ye eklendi. Kalan kredi 12.584.
- P4 (Parça 4): üretici `tools/b8y_p4.py`, yeni görünüm `reyon` (Inserts18), kadın `kacan724` (ses: Aura, mini elbise `mini`). Ses ONAY BEKLİYOR (kuru çalıştırma tahmini 303 kredi + 2 efekt ~75). P3a eller: ceket kolu → çıplak kol (kırmızı mini elbise sürekliliği).
- **Kullanıcı (24 Kasım):** P4'te "Mert koşup kapıyı kapatır" sahnesi İPTAL; yerine yeni fikir gelecek. Üretilen sesler: M1a/M1b, E1a/E1b (K1 ve b8y4 efektleri üretilmedi).
- P4 düzeltme (kullanıcı): "Merak etme ben yanındayım" = ECE (dingin). Seçim: M1=N1a (Ece), E1=E1a, K1=K1b (secim.json). b8y4_raf_dusus üretildi. Kalan kredi ~12.480. KAPAT/DARBE vuruşları hâlâ üreticide: kullanıcının yeni fikriyle değişecek. P3a çıplak kollarla yeniden render edildi.
- P4 yeni son (kullanıcı fikri): Ece yavaşça depoya yürür → FPS (Inserts19 mekan "depo") → başını sola çevirir: yaratık sırtı dönük twerk (YaratikTwerk) + radyodan trap ritmi (doğaçlama). Render `bolumler/724-08y-p4.mp4` (21,2 sn).
- P4 ek: yaratık arkadan (kürek kemikleri, dikenli omurga) → 4 sn sonra yana bakar, radyo kapanır → doğrulur → elini ağzına götürüp öksürür (`b8y4_oksuruk`) → önüne döner, eğilip kapıdan Ece'nin üstüne koşar, Ece çığlığı (E1b) → kararma. P4 = 26,6 sn. Kalan kredi 12.173.
- P4 v3 (kullanıcı eleştirisiyle baştan): Ece+Mert tezgâhın arkasında (`eceArkada`), kapı PAT (`b8y4_kapi_pat` + toz + sarsıntı + geri sekme), kadın pompalayan kollarla fırlar (`b8y4_kadin_kos`), Ece Mert'in koluna girer, koridorda tökezler → aksiyonda kesme → TEPE görünümü (yeni, kuşbakışı; çapraz yüzükoyun + gölge + saçılan ürünler), Ece tezgâh arkasından kapıya (kapı solunda) yürür → FPS (yürüyüş kısaltıldı). 26 sn. Kalan kredi 12.133.
- **Kullanıcı (24 Kasım):** twerk'te bel dizlerden hızlı aşağı yukarı yaylanır; "detaylarda doğaçlama serbest, kırmızılı kadın için seksi de olabilirsin" → kadına ruj/far/eyeliner/ışıltı, altın küpe-kolye, bileklik (zevkli sınırda).
- **B8 tamamı:** `bolumler/724-08-tam.mp4` (P1+P2+P3a+P4+bitiş kartı, 132,9 sn, sıkıştırılmamış, 138 MB → GitHub 100 MB sınırı yüzünden git DIŞI, .gitignore). Repodaki `bolumler/724-08.mp4` hâlâ eski P1+P2 birleşimi. Yeniden üretmek: out/724-08y-{p1,p2,p3a,p4,son}-ham.mp4 → concat → −14 LUFS. Bitiş kartı: `public/episodes/724-08y-son.json`.

- Bölüm 8 tam hâli iki dosya: `bolumler/724-08-tam-a.mp4` (P1+P2, 92,8 sn) ve `bolumler/724-08-tam-b.mp4` (P3a+P4+bitiş kartı, 40,2 sn). Tek parça `724-08-tam.mp4` (138 MB) GitHub sınırını aştığı için gitignore'da.
- Sıradaki öneri (kullanıcıya sunuldu, onay bekliyor): aynı çizim tarzıyla animasyon kalitesini artırma. Yaylı hareket, takip eden parçalar (saç/etek fiziği), anime çarpma kareleri ve duygu işaretleri, nefes/göz kırpma, kenar ışığı/parallaks, hareket kütüphanesi. İlk adım: B8 P1 BAM anından 5-6 sn test sahnesi.

## 25 Kasım 2026: Bölüm 9 başladı
- B9 P1 (8 sn): `dizi-studio/tools/b9_p1.py` → `bolumler/724-09-p1.mp4`. FPS kaçış (Inserts19 `kacis`: market + kapının arkası + FPS içinde rig karakterleri `KacisKar`), YAN: kapıyı çarpar, yaslanır, nefes nefese.
- Ses: Mert "Geçti... tamam." M1a_01 (eleven_v4, 19 kredi; kalan ~12.114). B9 ses onayı kalıcı (CLAUDE.md).
- CANLILIK katmanı: `engine/canli.tsx` (yayEase/kfYay, yaySim saç takibi, AnimeFxDunya/AnimeFxEkran, fxKamera); karakterde `yay`, `ezil`; b8_market'te `fx` listesi.
- Kullanıcı: B8 denemesi istemiyor (limit). B9'dan sonra 3-4 gün paylaşım yok, B9 özenli olmalı.
- B9 P1 v2 (9,3 sn): kalite çıtası kuralıyla yeniden. Ayrıntılar: arka ampulün ileri düşürdüğü Ece + yaratık gölgesi (yaratığın parmak gölgesi Ece'ninkine uzanır), koşarken hardal kollu yumruklar, titreyen floresan, koliler, yeşil ÇIKIŞ levhası, kapıdan taşan market ışığı + toz zerreleri, Mert "tamam"da başını kaldırıp Ece'ye bakar, kızın eli Mert'in gömleğinde, Mert saçını okşar; kapı çarpınca DEPO levhası tek vidada sallanır, kasadan sıva tozu döner; kapı altındaki ışıkta gölge (ayaklar) durur, Ece nefesini tutar, gözleri yana kayar. Yeni efektler: b9_levha, b9_kapi_arkasi, b9_floresan.
- B9 P1 v3: market ayrıntılandı (içecek dolapları, reyon tabelaları, ürün biçimleri/etiket/fiyat şeritleri, indirim standları, zemin yansımaları, kamera kubbesi, güvenlik aynası, devrik sepet); FPS karakterleri artık market ile koridor ARASINDA çiziliyor (kapı kırpması yok → kaybolma/incelme bitti), bakış açısına göre dönüyorlar. Ter damlası çıkarıldı (kullanıcı: anime efektleri yok, yalnız hız çizgileri nadiren).
- B9 P1 v4 (16 sn, görüntü yönetmeni + senarist yardımcısı; kullanıcı istedi): geriye bakış (ampul önünde yaratık uzvu), koli çarpması, Mert'in titreyen eli, kızın çıplak ayağı, 'Gitti mi?' (K1a), Ece'nin sus işareti, tırnak kazıma, ayakkabı kapı altından (YanAyakkabi), iki kibar vuruş, 'Sayın bezmenler...' (Y1c, spiker sesi). Kalan: tırnak sesi boğuk, koli yakında bulanık, altyazı ayakkabıya değiyor, aşağı bakış zayıf.
- B9 P2 (38,4 sn, görüntü yönetmeni): zaman geçişi (Ece yerde, saat 00:19), FPS kıskançlık (su şişesi), TV 'GECE HATTI' (aslan haberi, termal), 'Bu ses...?', kapıya bağırış, pati gölgeleri, küfür, utanma, çıldırma (levha düşer), FPS: arkada dişi aslan geçer, kameraya bakar. Yeni: engine/aslan724.tsx, engine/tv724.tsx, tools/b9_p2.py. Kalan: kızın kolu çubuk gibi, işaret parmağı küçük, aslanın ön bacakları kaba.
- B9 P2 revize (49,6 sn): tempo yavaşlatıldı, tepkilerde tutma, müzik (b9_kiskanc/dehset/aslan), TV kumandayla kapanıyor (yaratık sesi kapıdan), E4d; Episode.tsx'e sfx/ortam ses zarfı eklendi (opt-in).
- B9 P2 düzeltme (ben): FPS'te L/R ve bakış ters (yaw −180'de dünya −x = ekran sağı) → _ayna(); Ece'nin kolları tezgâh kırpması yüzünden kayboluyordu → kırpma yalnız tezgâhın ekran genişliğinde (yanTezgahSagX). DERS: FPS kameraya ters bakışta sol/sağ ayna; her karakter düzeninde ekranda kontrol et.
- B9 P3-P5 kaba: docs/diziler/724/b9-senaryo-p3-p5.md (Gemini taslak + Claude düzeltme; yeni kural 5 el yazısıyla), sesler public/voice/724-09-p3 (A1_*, A2_01 'Kural iki!'), üretici tools/b9_p3.py (Gemini yazdı, düzeltildi; 122 sn). Render kullanıcı tarafından durduruldu. TikTok analizi: B8'de izleyicinin ~yarısı 1. saniyede çıkıyor (ilk kare sakin Ece yüzü) → her bölümde ilk kare hareketin ortasında + ses + tek satır merak yazısı.
- B9 P3-6 KABA: tools/b9_p3b.py (Gemini yazdı, düzeltildi: take eşlemesi, son replik birleşti, '...Mert?' (B_14) kullanılmadı) → bolumler/724-09-p3-6-kaba.mp4 (74,5 sn; hedef ~2:50, uzatılacak). Para/kart görselleri yok; düzeltmeler izleyerek yapılacak.
- B9 bitti (görüntü yönetmeni durduruldu, son hâli render edildi): bolumler/724-09-p3-6.mp4 (116 MB, gitignore), 724-09-tam.mp4 (3:26, 195 MB, gitignore). Üretici tools/b9_p36.py, motor engine/b9p36.tsx; sesler C_01..C_21 (+B_04).

## 1 Aralık 2026: Kırmızı Düğme yeni motor (kd2) ve Bölüm 1
- kd2 motoru (`dizi-studio/src/studio/kd2/`): görünmez 3D iskelet + 2D çizgi film çizimi, 7/24 başı (Bas25D, opt-in `erkek`/`ek`), 4 karakter + maskeli + kasklı kurye, beyaz oda ve flashback mekânları; 2D sinema dili (sabit kamera, kesme).
- Kullanıcı kararları: anime görünüm yok; 3D film hissi yok (sabit kamera, düz arka plan); her düzeltmede video gönderilmez; Mixamo yok ("mevcut sistemle").
- **B1 hazır:** `bolumler/kd-01.mp4` (3:51) + 4 parça. Ayrıntı `docs/diziler/dugme/bolumler.md` sonu. Kullanıcı geri bildirimi bekleniyor.
- **Kırmızı Düğme B1 durumu (1 Aralık akşam):** kd2 sürümü kullanıcı tarafından REDDEDİLDİ (ağız, takla, motor geri, yayın gerçekçi değil, boş tasarım). Yeniden yapılanma yarım: yalnız oda, ~2:07, kod hazır ama render/denetim yapılmadı. Ayrıntı ve sıradaki adımlar: `docs/diziler/dugme/bolumler.md` sonu. **Ders:** hareket her zaman video şeridiyle denetlenir; tek kare yetmez. Kullanıcı 7/24'e geçti.

## 2 Aralık 2026: 7/24 Bölüm 12 (final; dosyalar 724-13-*) başladı
- B11 oyu: ağırlıkla B · GİRMESİN. Doğaçlama serbest; kullanıcı replikleri komiklik için değiştirilebilir. Kredi: parça ≤1.000; hesap 300'e düşene kadar onay sorulmaz (CLAUDE.md).
- P1 (WC sahnesi) metin: `docs/diziler/724/bolumler.md` "Bölüm 12, Parça 1"; çekim metni `docs/diziler/724/b12-p1-senarist.md`.
- Sesler: `public/voice/724-13-p1-ses/` (Ece; 265 kr) + efektler `efekt/b13_*` (90 kr). Kalan ~3.441.
- Motor: `engine/b13.tsx` (Insert22 "b13_wc": acil=B11 son FPS karesi + damga, koridorOn=2D koridor (KoridorFPS govdeYok), wc, kabin, alt). b12.tsx'te KoridorFPS export + govdeYok.
- Üretici: `tools/b13_p1.py` → `public/episodes/724-13-p1.json`. Render: out/724-13-p1-ham.mp4 → −14 LUFS → bolumler/724-13-p1.mp4.
- **B12 bitti (2 Aralık 2026, kullanıcı: "3 parça hâlinde tam bitmiş hâli"):** bolumler/724-13-p1.mp4 (57,7 sn, WC), 724-13-p2.mp4 (78,1 sn, oda/sabah/avukat), 724-13-p3.mp4 (42,1 sn, Elif kavgası). Toplam 2:58. Üreticiler tools/b13_p1.py, b13_p2.py, b13_p3.py; motor engine/b13.tsx; Inserts16'da kol koruması, yamuk, tokatIz, burunTers; Character'da sivBitti=2 (soluk iz). Parça 4 yapılmadı (kullanıcı: gerek yok). Kalan kredi ~2.070.
- **Kullanıcının kendisi oyuncu oldu (2 Aralık 2026): adı BERKAY;** cast `oyuncu724` (+ `oyuncu724_gozluksuz`). Özel rig parçaları (opt-in): saç `kabarik`, sakal `kisaSakal` (+sakalRenk/sakalYogun), yuzSekli `net`, kalinKas, dolgunDudak, alinBen (küçük, ten rengine yakın), gercekci gölgelendirme, gözlük `gozlukStil: aviator` (gozlukCam/gozlukCerceve), takım için icGomlek/zincir/cepMendil. Kombin (kullanıcı seçimi): deve tüyü hırka + siyah tişört, bej chino, kahverengi ayakkabı, kahve degrade camlı vintage aviator, kol saati. Görsel: docs/diziler/724/raporlar/oyuncu-son.png. Bekleyen: karakter adı/rolü, ses, hangi sahne.
- Berkay'ın sesi: kullanıcının kendi sesi (IVC, iki kayıt, otomatik studyo işlemi). Yeni bölümde (B13) girecek; rolü kullanıcı yazacak.

## B13 dans: MediaPipe aktarımı (2 Aralık 2026)
- `dizi-studio/tools/poz_cikar.py` (MediaPipe 1.2.3, venv `/opt/mp`, model `/opt/mp/model/pose_full.task`; libegl1/libgles2/libgl1 gerekir) → `public/dans/snap_ref1.json`, `snap_ref2.json`.
- `tools/poz_aktar.py`: iskelet → rig (kalça kayması, gövde eğimi, baş eğimi/dönüşü, bacak açısı, kol açıları + izdüşüm oranı). Ekran düzleminde kopya: ekranın solundaki kol = elL.
- Motor: `q.kolAciL/kolAciR` = [t, üstkol açısı, oran, önkol açısı, oran] (IK yok, dirsek gerçek yerinde). `b14_dans.py` DANS_MP=1 (varsayılan) ile kullanır.
- Rig düzeltmeleri: büyük baş yüzünden yukarı kalkan kol dışa açılır (bas_payi); dirsek göbeği keserse el yerinde kalır, dirsek dışa kırılır; açı hızı kare başına ≤36°.
- Çıktı: `bolumler/724-14-dans-mp.mp4` (tam MP, DANS_MP=tam; kullanıcı beğenmedi). **Karma (varsayılan, DANS_MP=karma): alt beden (kalça kayması, zıplama, bacak) MP, üst beden (kollar, alkış, baş, gövde) elle yapılan sürüm; gövde yeni kalçaya karşı eğilir** → `bolumler/724-14-dans-karma.mp4`. Kalan rig sınırları: gövde dönüşü, diz bükme, bilek/parmak, saçın yüze düşmesi.
- Havadaki el (kullanıcı): 4 belirgin içten dışa vuruş, atımlarda KOLVUR = 2.742, 3.16, 3.578, 3.997; içte (76,-868) bekler, 0,06 sn'de dışa (262,-772) fırlar, 0,13 sn tutar, yumuşak döner; kol 4. vuruştan sonra 4.05'te iner.
- Son sahne (kapı/anne/panik) + 'katıl bana' hareketi (kullanıcının 2. referansı; MediaPipe yukarıdan çekim ve şapka yüzünden güvenilmez, elle): sağ el yüzde poz 'yan' (yeni el pozu, Inserts13 El), sol el karında 6 vuruş yelpaze, iki vuruşta bir yana adım, kamera boy çekim. Replik sesleri kullanıcı onayı bekliyor (724-14-ses.json, kuru ≈284 kr). Taslak: bolumler/724-14-taslak.mp4
- B13 Parça 1 (dans + kapı/anne + "katıl bana") BİTTİ (2 Aralık 2026). Sesler: 724-14-ses (114 kr; anne A_02, Ece A_04), replik vuruşları + dudak senkronu bağlandı; Ece'nin nefes/inilti efekti kaldırıldı. Kullanıcı: "Ürettikten sonra videoyu yapma, yeni parçaya geçelim" -> son render ALINMADI (gerekirse: render 724-14-dans part 1 + −14 LUFS). Toplam 14,1 sn. Şarkıyı kullanıcı yayında ekler. ElevenLabs kalan ≈1652.
- B13 P2 (2 Aralık 2026): kullanıcı metni aynen (avukat adı kullanıcı onayıyla Haydar), "doğaçlama serbest her konuda", ses kalıcı onay. tools/b14_p2.py; yeni görünümler b13.tsx: salon13 (masa/sandalye/kayan belge/eldeki kağıt), antre13 (zil, kapı, sahanlıkta Berkay), belge13 (vasiyetname + devir sözleşmesi + Sabri vesikalığı); karakter "gor" (görünme anı). Ses 724-14-p2-ses: 296 kr (A_04/A_06/A_07 yeniden). Zamanlama düzeltmesi: replik vuruşu gapAfter = (b-a) - süre (VF çıkarılmaz; P1'de de düzeltildi). Çıktı bolumler/724-14-p2.mp4 (34,6 sn, −14 LUFS). Kalan kredi ≈1420.
- B13 P3 (2 Aralık 2026): tools/b14_p3.py; görünümler imza13, marketDis13, marketIc13. Ses 142 kr (kalan ≈1356). Ece'de ruj yok (kullanıcı). Ece kombini: ece_crop_etek (beyaz crop, siyah pileli mini etek; kalp yaka). Motor: q.dogal (doğal duruş: ağırlık aktarımı), q.dirsekDisL/R (ele bel, ölçülü), yürüyüş adımı küçük + kol salınımı, q.elYawL/R, q.elAciL/R, q.elOlcekL/R, q.kolAciL/R. Videolar: bolumler/724-14-p1.mp4, p2, p3.
- B13 FİNAL (3 Aralık 2026): kullanıcı "bölümün tam halini 3 parça olarak ver". bolumler/724-14-final-1.mp4 (P1+P2, 48,9 sn; "Sabri?" ile biter), final-2 (P3 + P4[0:15], 43,3 sn; "Edepsiz! Yerden bitme!" ile biter), final-3 (P4[15:], 59,7 sn; mektup → depo kancası). Birleştirme: scratchpad birlestir.sh (concat + iki geçişli −14 LUFS). Mektup imzası yalnız "Sabri" (Sabri babalığını bilmiyordu). "Ne diyooo oluum" repliği kaldırıldı. Kalan kredi ≈479. Alt ajan notları: docs/diziler/724/b13-senarist-notu.md, b13-goruntu-notu.md.

## 9 Aralık 2026 (limit %99'da devredildi)
- B16 P2 teslim edildi (`bolumler/724-17-parca2.mp4`); P1 sokak eki "HOŞ GELDİN 1980" 4,5 sn teslim (`tools/b17_sokak.py`, dis80 genel modülleri: pankart, vitrin, vitrinAmpul, cam, kar).
- **B17 "Kaydırma" (724-18) yarım:** devam için önce `docs/diziler/724/b17-devir.md` + `b17-senaryo.md` oku. Mevcut market/TV/telefon kullanılacak (kullanıcı kararı).
