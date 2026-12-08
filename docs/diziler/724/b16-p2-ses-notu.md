# 7/24 B16 P2 "Cin Bakkal": ses notu (ses yönetmeni, 8 Aralık 2026)

Ses JSON'u: `dizi-studio/public/episodes/724-17-p2-ses.json` · sesler: `public/voice/724-17-p2-ses/` (manifest + dudak senkronu) · bütün çekimler: `takes/` · efektler: `public/ses/b16p2/`
Model: eleven_v4 (MCP bağlayıcısı). Seslendirme yönergeleri `b16-p2-senaryo.md`'den alındı.

## Yöntem (kullanıcı kuralı, 8 Aralık 2026; bundan sonra geçerli)
1. Her replik üretilmeden önce kısa bir analizi yazılır: sahnedeki an, karakterin iç durumu, alt metin, tempo ve süre hedefi, vurgulanacak hece, nefes ya da yutkunma. Ardından bunları karşılayan v3/v4 etiketleri ve metin yazımı (noktalama, uzatma) belirlenir.
2. Her replik **tek üretim** olarak çekilir (`generations_count 1`).
3. Yeniden çekim yalnız Whisper ya da dinleme açık bir hata gösterirse yapılır: yanlış kelime, ters duygu ya da süreye sığmama. Replik başına en fazla 1 kez yapılır ve gerekçesi bu nota yazılır.
4. Uzun etiket cümlesi kullanılmaz (bkz. S3_01, S4_01). v4 bazen etiketi "oynayıp" fazladan ses üretiyor. Etiket kısa tutulur: 1-2 sıfat ya da `[gasps]`, `[sighs]`, `[gulps]`.
- Bu kural bu parçanın üretimi bittikten sonra geldi. P2'de 4 replik birden fazla üretildi (aşağıda gerekçeleriyle).

## Replikler (seçilen çekim, içe aktarılmış süre, Whisper)
Whisper small skoru `ses_kontrol.py` ile alındı. Şüpheli olanlar large-v3 ile yeniden dinlendi.

| id | kim | metin (altyazı) | duygu / etiket (analiz) | süre sn (pencere) | Whisper | not |
|---|---|---|---|---|---|---|
| S1_01 | Ece | cin mi bakkal? | yarı fısıltı, inanmaz; "cin"den sonra duraksama | 2,09 (2,0) | 0,91 · large: "Cin mi bakkal?" | 2 çekim üretildi; t1a'da "cin" iki kez söylenmişti, t1b seçildi |
| S1_02 | Ece | Eeh be abi şaşırtmadın. | alaycı; burundan nefes + kuru gülümseme | 3,45 (3,0) | 0,97 | iç aralar 0,12 sn'ye sıkıştırıldı; baştaki nefes vuruş 3'ün sonuna taşabilir |
| S2_01 | Ece | ohh maşallah | nefesli, alçak, kendi kendine hayranlık | 3,13 (3,0) | 0,80 · large: "Oh, maşallah." | small kekeleme duydu, large doğru duydu; **dinlenmeli** |
| S2_02 | Ece | selaamm, sabri abi burda mı? | cilveli, şarkı gibi; "selaamm" uzun | 3,08 (3,0) | 0,93 | |
| S2_03 | genç Sabri | buyur abla ne istersin? | sıcak esnaf; "buyur"da tek nefeslik takılma | 2,80 (2,0) | 1,00 | +0,8 sn; takılmayı da içeriyor |
| S2_04 | Ece | abla deme lazım olur | cilveli, yavaş, imalı | 2,72 (2,3) | 1,00 | |
| S2_05 | Ece | ıhım | kapalı ağız, kısa boğaz cilvesi (`agiz: kapali`) | 1,31 (0,7) | vokal efekt · large: "kıh kıh kıh" | 2 çekim üretildi (vokal efekt, sonucu belirsiz); t1b'de iki hece arasındaki 0,4 sn kesildi. Kıkırdama gibi duyulabilir, **dinlenmeli** |
| S2_06 | genç Sabri | öhöm sabri benim abla. | gerçek kısa öksürük, sonra dümdüz ve vurgusuz | 3,08 (3,0) | 0,88 | öksürük doğal, metne girmiyor |
| S2_07 | Ece | (öğürme) | kuru öğürme, ağız kapalı (`agiz: kapali`, `altyazi_yok`) | 1,88 (2,0) | "Öğh! Öğh!" (beklenen) | 2 çekim üretildi (vokal efekt); t1a 5,9 sn çok uzundu. t1b'nin ilk 1,85 sn'si alındı |
| S2_08 | Ece | Su alıyım ben su | telaşlı, konuyu kapatma | 1,80 (1,5) | 0,67 · large: "Su alayım ben, su." | small hızlı konuşmayı yanlış duydu, large doğru |
| S2_09 | genç Sabri | başşımla beraber ablam başşımla beraber | sokak satıcısı; ş'ler uzun, sonda yavaşlıyor | 5,15 (3,5) | 0,97 | **+1,6 sn.** Öneri: vuruş 14'ü 4,6 sn'ye uzatmak ya da S2_10'u kuyruğun üstüne bindirmek (L-cut) |
| S2_10 | Ece | İğrençsin abiii | dişlerin arasından, "abiii" kırılıyor | 2,27 (1,5) | 0,85 · large: "İğrençsin abi." | konuşma 2,08 sn'de bitiyor |
| S3_01 | Ece | Hığaaannneeööğğ | `[gasps]` + refleks; "anne"de ağlamaklı yükselip (320→640 Hz) gırtlakta düşüyor | 2,25 (1,0) | çığlık (Whisper için metin değil) | **4 üretim**, aşağıya bkz. Pencereye sığmıyor: vuruş 19'u ~2 sn'ye uzatmak ya da S3_02'yi kuyruğa bindirmek gerekiyor |
| S3_02 | genç Sabri | Açayım mı ablam? [D] | sıcak, yardımsever, hiçbir şey olmamış gibi | 1,49 (1,5) | 1,00 | |
| S4_01 | genç Sabri | Kapı çalınır bi kere. [D] | iç çekiş + bıkkın esnaf | 2,51 (2,0) | 0,97 | model etiket süresinde repliği bir kez fazladan söylemişti; 2,05 sn'den kesildi (yeniden çekim yok) |
| S4_02 | Ece | saygılar efendim. | yutkunma; titrek ve kekeleyen "s-s-saygılar"; "efendim" neredeyse fısıltı | 3,50 (3,0) | 0,75 · large: "Saygılar efendim." | titreme kekemeliği bilinçli, **dinlenmeli** |
| S4_03 | lider cüce | Der Schlüssel! Ins Lager! JETZT! Komm! [D] | bağırarak, hırslı, her kelime çekiçle; `altyazi_tr`: "Anahtar! Depoya! HEMEN! Gel!" | 4,44 (3-4) | 0,97 (de) | ideoloji, nutuk ya da selam yok |

- **Dudak senkronu:** bütün repliklerde ağız ipuçları dolu (9-34 ipucu). `ice-aktar` geliştirildi: harfler yalnız sesli aralara dağıtılıyor, cümle içindeki ≥0,12 sn'lik sessizlikte ağız kapanıyor. Vokal efektlerde (`agiz: kapali`: S2_05, S2_07) dudaklar kapalı "M" kalıyor, sessizlikte dinlenmede. S2_06'daki öksürük harf olarak "Öhöm" ağzıyla oynanıyor.
- **Süre:** toplamda pencerelerden ~7 sn fazla. Senaryo ~88 sn yerine ~95 sn olur ya da S2_09/S2_10 ve S3_01/S3_02 bindirmeleriyle ~91 sn'ye iner. Kararı görüntü yönetmeni verir.

## Birden fazla üretilen replikler (kural öncesi)
- S1_01: 2 çekim. Kısa ve kilit kanca repliği olduğu için seçenekli üretildi. t1a'da "cin" tekrarı vardı.
- S2_05 ve S2_07: 2'şer çekim. Vokal efektlerde TTS sonucu öngörülemediği için.
- S3_01: 2+2 = 4. İlk iki çekimde uzun etiket (`[sharp terrified gasp, reflex scream, choking]`) etiket süresince fazladan bir çığlık üretti (3+ sn, Whisper "HANNU! HANNU!" duydu). Bu açık hataydı, bu yüzden sade `[gasps]` ile 1 kez yeniden çekildi (2 varyasyonlu tek çağrı). t2b'nin perde eğrisi yönergeye uyduğu için seçildi.

## Genç Sabri sesi
`sabri_genc` → **Metin - Calm Narrator** (`BNkroKARSuyiEkGFk3RC`; genç, derin ve sıcak, İstanbul aksanlı). Bu ses çalışma alanında zaten vardı, yeni ses yuvası kullanmadı (yuvalar 4/3 olarak kaldı). Ortalama F0 124 Hz. Yaşlı Sabri (Nihat) 117 Hz ama tını ve yaş farklı. Başka hiçbir karakterde kullanılmıyor. Diğer adaylar Ferhat (138 Hz, düz) ve Esat (109 Hz, Karadeniz aksanı) elendi.
Ses tasarımı yapılmadı. `cast.json`'a **yer tutucu** `sabri_genc` kaydı eklendi; görünüm alanlarını görüntü yönetmeni belirleyecek.

## Efektler / ortam (`public/ses/b16p2/`, `tools/ses_kutuphanesi.py e_b16p2`, kredi 0)
Kaynak: kendi sentezimiz, Earshot (MIT), BigSoundBank #2458 oda tonu (CC0) ve önceki kendi dosyalarımız (`b16/sokak80_ortam`, `b10p2_boyun_cit`). Lisans satırı `LISANSLAR.csv`'ye eklendi.

| dosya | vuruş | önerilen seviye |
|---|---|---|
| anadol_gecis (2,2 sn, soldan sağa pan) + `b16/egzoz_patpat` | 1 | 0,35 / 0,25 |
| `b16/sokak80_ortam` (dış ortam) | S1 | 0,04 |
| tabela_ampul_tik_vizz | 2 | 0,2 |
| kapi_cingirak | 5 | 0,35 |
| bakkal_ic_ortam (döngü) | S2-S3 | 0,04 |
| radyo_saz_dongu (döngü; Uşşak benzeri, AM) | 6-17 | 0,03 |
| ampul_vizilti_dongu | iç, sürekli | 0,03 |
| buzdolabi_motor_dongu | iç, sürekli | 0,03 (vuruş 18'deki karanlıkta 0,06) |
| buzdolabi_tik (yaşlı yansıma) | 11 | 0,2 |
| ece_adim_tahta | 13 | 0,3 |
| boyun_citirti_kisik | 14 ("başşımla" #2) | 0,06 |
| buzdolabi_kapak ("vık" + soğuk hava) | 15 | 0,3 |
| sise_alma, sise_kum_girdap, yutkunma | 16 | 0,3 / 0,12 / 0,3 |
| radyo_cizirti_kisilma | 17-18 | 0,05 |
| isik_titreme_dizi (6,6 sn hazır) ya da ampul_sonme + ampul_yanma_tik | 17-19 | 0,25 |
| boyun_uzama_gerilme (karanlık aralarda yalnız biri) | 18 | 0,06 |
| sise_acma_piss, sise_tezgah_tok | 21 | 0,3 |
| depo_takirti (kapı kapalıyken 3 kHz alçak geçiren) | 23 | 0,3 |
| depo_kapi_pat + takvim_yaprak | 24 | 0,6 / 0,2 |
| depo_ortam (döngü), depo_damla | 25-34 | 0,03 / 0,2 |
| cuce_adim_dongu (lider) + cuce_egilme_gicirti | 26-28 | 0,15→0,35 / 0,1 |
| tabanca_cek_klik | 29 | 0,3 (öncesinde 1 sn tam sessizlik; ortamlar da 0'a) |
| tabanca_bam + ampul_sallanma | 30 | tepe −3 dB / 0,2 |
| kum_akisi_dongu, tahta_dusus_tok | 31-34 | 0,1 / 0,4 |
| anahtar_singirti | 33 | 0,3 |
| cuce_sira_tik | 34 | 0,3 |
| parca_sonu_drone (çözülmeyen; karartmada kuru kesim) | C sonu | 0,15 |

Müzik yok (senaryo gereği). Duygu dönüşlerinde sessizlik kullanılıyor: vuruş 18 ve 25 ile vuruş 29'daki 1 sn. Diyalog −16 LUFS, master −14 LUFS / −1,5 dBTP (`render.sh`).

## Kredi (MCP hesabı, payg)
- Başlangıç: kalan 2.402 (7.598/10.000).
- **Harcanan: 1.426** (replikler 1.378 + S3_01 yeniden çekimi 48; efekt 0).
- **Kalan: 976** (9.024/10.000). Aşım: 0 $. Proxy hesabı (23 kredi) kullanılmadı.

## Doğaçlamalar (ses tarafı)
- S2_05 ("ıhım") ayrı vokal; S2_07 öğürmesi Ece'nin sesiyle üretildi (efekt değil).
- S4_02'de titremeden gelen kekeleme ("s-s-saygılar").
- Almanca son hâli: **"Der Schlüssel! Ins Lager! JETZT! Komm!"** ("Ins Lager" = "Depoya"). Taslaktaki "Das Lager" yerine yön bildiren hâl kullanıldı.
- Radyo ezgisi P1'den farklı bir diziyle (Uşşak benzeri) yazıldı. Tabela ampulünün titremesi, buzdolabı "tık"ı ve vuruş 18'de radyonun cızırtıyla kısılması da efektlere eklendi.
- Parça sonuna çözülmeyen alçak bir drone eklendi (final hissi vermesin diye kuru kesilir).

## Dinleyip onaylanması gerekenler (kullanıcı)
S2_05 "ıhım" (kıkırdama gibi mi?), S2_01 "maşallah" (kekeleme var mı?), S3_01 refleks çığlık, S4_02 titrek kekeleme, genç Sabri tınısı (Metin), S2_09'un sokak satıcısı tonu ve sentez efektlerin gerçekçiliği (özellikle tabanca_bam, kapi_cingirak, boyun_uzama_gerilme).
