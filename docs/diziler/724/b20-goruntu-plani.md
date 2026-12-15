# 7/24 B20 FİNAL — Görüntü planı (görüntü yönetmeni, 15 Aralık 2026)

Kaynak: `b20-senaryo.md` v4 + "Ana oturum kararları" + `b20-senarist-notu.md`. Kullanıcı metni ve replikler aynen; bu belge yalnız görüntüyü tasarlar. Ses planına dokunulmadı (`b20-ses-plani.md`; replik süreleri `public/voice/724-21/` gelince kurgu zamanları oraya oturur).
Motor: **2D** `sahne2d` (dünya-metre kamera). 3D yok. Anime efekti yok; hız çizgisi yalnız P1 #14'te düşünülebilir, varsayılan KAPALI.
Stil kareleri: `raporlar/b20-stil-kontak.png` (6 kare: P1 salon, P2 uyanış, P3 Deniz'in odası, P4 bölünmüş ekran, P5 hırka kulesi, P6 "Babam çok para verdi"). Üreteç: `dizi-studio/tools/b21.py stil`.

## 0. Görsel dil (bölüm geneli)

| Dünya | Palet / film | Işık | Doku |
|---|---|---|---|
| **Rüya (P1) ve dizi kareleri** | dizinin canlı 2D paleti; ama bozuk ışık: sıcak ampul + turuncu neon | anahtar: tavandan çıplak ampul (sallanır, sıcak 2700K); dolgu: perde aralığından turuncu neon sızıntısı (= babanın yelek rengi); kenar: neon, figürlerin sağ omzunda | gren 0.06, vinyet 0.45 |
| **Gerçeklik (P2–P6)** | `FILM_GERCEK` doygunluk 0.6 + `TON_GERCEK` gri-yeşil (soft-light); hue-rotate YOK (ten korunur) | anahtar: düz tavan floresanı (yüksek, yumuşak, gölgesiz = kurumsal); dolgu: pencere (gündüz soğuk beyaz, panjur çizgili); kenar: koridor floresanı kapı aralığından | gren 0.04, düşük kontrast |
| **Canlandırmalar (Deniz anlatır)** | gerçeklik paleti, bir tık sıcak (`FILM_GERCEK_SICAK`); 13 yıl önceki vezne sepya | geçmiş = yumuşak, kenarları kararan vinyet 0.5 | hafif bulanık arka (bgBlur 3) |
| **P6 akşamüstü** | `TON_ALTIN` + sıcak film: bölümde gerçekliğin TEK sıcak anı | anahtar: alçak altın güneş panjur aralığından (yatay çizgiler Ece'nin yüzünden geçer); dolgu: oda floresanı KAPALI; kenar: güneş, saç kenarı | toz zerreleri huzmede |
| **P6 gece** | soğuk mavi-gri, en karanlık | anahtar: kapı altından koridor ışığı (ince çizgi) + panjur aralığından sokak lambası; dolgu yok | P1 #2 ile aynı üst plan |

**Renk köprüleri (ikinci izleyiş ipuçları, senarist):** P1 neon turuncusu = Sabri'nin yeleği; annenin elbisesi (tozlu mavi) = P2 başucu fotoğrafı; Elif'in koltuktaki pozu = broşür modeli; salon saati 07:24 durmuş = gerçeklik saati 07:30.

**180° eksenleri (her sahnede kamera hep aynı tarafta):**
- P1 salon: Ece (kapı, z 0.8) ↔ anne (z 3.0). Kamera x>0 tarafı: Ece kadrajda SOLA bakar, anne/Elif/böcek SAĞA bakar.
- P2/P6 Oda 24: yatak (x −0.75) ↔ kapı (z 1.0). Kamera pencereye göre x>0 tarafı: Ece kadrajda sağa (kapıya) bakar, Deniz/Meriç sola.
- P3–P5 Deniz'in odası: Deniz (masa arkası) ↔ Meriç (misafir). Kamera x>0 tarafı: omuz üstü hep Meriç'in SOL omzundan; Deniz kadrajda sola bakar.
- Servis/hemşire masası: Ece (masa arkası, kasiyer) ↔ koridor/servis kapısı. B2 kasa kadrajının aynası: kamera tezgâhın önü, müşteri gözü.
- Bahçe: Ece/kule (bank, z 4) ↔ cüce sıraları (z 1.9–2.5). Kamera cücelerin arkası, x<0'dan hafif 3/4.

**Ölçek ritmi:** aynı ölçek art arda en çok 3. Gerçeklikte yakın plan cimri kullanılır: P2 #2, P3 kırılma, P5 "Ece buldu", P6 #4 ve #7. Mert anında yakın YOK (yüz orta-yakın, kapı ışığı geniş).

## 1. P1 · Rüya (0:00–0:36)
Set `salonRuya` (fakir ev salonu, çocuk göz hizası, 1.1 m). Kostüm: Ece `ece724` (dizi görünümü, pijama + yalın ayak), anne `anne_elbise20`, Elif `kacan724` (kırmızı elbise, altın kalp `altinKalp`; **kullanıcı düzeltmesi: yüksek arkalıklı üçlü kanepenin ORTASINDA, kanepe Ece'ye (kapıya) dönük, bacak bacak üstüne, sol kol arkalığa yaslı, patron edası**; kanepe `kanepe3` x 0,12 z 4,72 sirt 1,12; anne önde sağda diz çökmüş (−0,36; 3,2), böcek annenin arkasında (−0,74; 3,62), pençesi annenin başının tepesinde `tutar`), böcek `yaratik tur:bocek` (B5 DevBocek; kabukta `asili`: turuncu yelek yırtığı + deri parçaları).

| # | Ölçek / açı | Kamera hareketi (neden) | Işık | Oyunculuk / poz | Geçiş |
|---|---|---|---|---|---|
| 1 | siyah | — | — | ninni 1 sn → çığlık (ses) | kesme |
| 2 | geniş, tam üst (90°) | sabit → Ece sıçrayınca 4 kare sarsıntı (şok) | kapı altından turuncu neon çizgisi (senarist B seçeneği) tek ışık | yorgan bacağa dolanır, tökezler (`yat`→`dogrul`, `diz` 1 anlık) | çarpma kesme |
| 3 | orta, arkadan takip, alçak (0.9 m) | öncü takip, kamera Ece'nin sırtında koşar (kaçış) | koridor karanlık; uçta salon ampulü hedef ışık | aile fotoğrafı duvarda yana kayar (`foto` aci anahtarı) | kapı eşiğinden FPS'ye |
| 4 | **FPS** geniş, çocuk göz hizası 1.1 m, fov 58 | yavaş ileri itme + elde 0.5 (nefes); devrik bardaktan sehpaya → anneye → böceğe → Elif'e pan ifşa | ampul anahtar (üstten, sert gölge), neon dolgu sağdan, böceğin kabuğunda ampul yansıması | anne diz çökmüş (`diz` 2, etek yere yayılır), `dehsetGercek`, `kirpmaz` (gözyaşı izi YOK); pençe başının tepesinde (`tutar`); Elif kanepe ortasında bacak bacak üstüne, kolu arkalıkta, kalbi çevirir | — |
| 5 | yakın, alt açı (anne gözünden yukarı değil: Ece'den aşağı bakış ters açısı) | çok yavaş yaklaş (gerilim) | ampul tepeden: göz çukurları gölgede, gözyaşı parlar | bitkin, göz Ece'de; dudak titrer | kesme |
| 6 | orta-yakın, hafif alt (güç) | sabit | neon kenar ışığı yüzün yarısını turuncu çizer | kalbi avucuna kapatır | kesme |
| 7 | yakın, alçak açı | antenler Ece'ye döner, kamera 2° roll | kabuk yansıması | kükreme: çene açılır (`acik`) | kesme |
| 8 | yakın, göz hizası | elde artar | yüzde ampul + yanakta neon | dudak titrer, bir adım atar, geri çekilir (hazırlık+aşma) | kesme |
| 9 | orta → öne eğilince yakın | Elif öne eğildikçe kamera geri çekilmez (yüz kadraja girer) | neon | gıcık gülümseme, kaş kalkar | kesme |
| 10 | orta | sabit | ampul | avuçlar açık (`elPoz acik`) | kesme |
| 11 | orta | — | — | omuz silker, başıyla böceğe işaret | müzik kesilir |
| 12 | yakın, çok alçak | hızlı içe itme 6 kare (hamle) → KESME (ısırma görünmez) | — | çeneler açılır | sert kesme |
| 13 | yakın, sabit | yok (donma) | ampul söner gibi %30 düşer | gözler titrer, yüz çöker | — |
| 14 | orta → geniş, önden geri geri takip | dolly zoom (bölümün tek dolly zoom'u): salon uzaklaşır, arka plan kararır | ışık tek tek söner | koşar ama yer değiştirmez (yürüyüş döngüsü + kamera geri) | çığlık P2'ye taşar (J-kesme) |

## 2. P2 · Uyanış (0:36–0:54)
Set `oda24` (demir yatak, komodin + tozlu mavi elbiseli anne fotoğrafı, dolap, panjurlu pencere z2, kapı no.24, saat 07:30). Ece `ece_hasta20` (B1 yüzü, sivilce, açık mavi hasta önlüğü, bileklik).

| # | Ölçek / açı | Kamera | Işık | Oyunculuk | Geçiş |
|---|---|---|---|---|---|
| 1 | orta, göz hizası, 3/4 | Ece doğrulurken 3 kare geç kalan tilt (gerçek kamera hissi) | panjur kapalı: aralıktan yatay ışık çizgileri duvara ve yatağa (`cizgiYuzey`); floresan kapalı | `dogrul` + çığlık, saç dağınık | — |
| 2 | **yakın** (stil karesi 2) | elde 0.2 | aynı çizgiler yüzden geçer; ten gri-yeşil | nefes nefese; el yanaktaki sivilceye gider (`elR` 48,−560) | — |
| 3 | omuz üstü (Ece'nin sağ omzu) | kapı "bip": odak kapıya kayar (odak kaydırma) | kapı açılınca koridor floresanı oda zeminine üçgen ışık | Deniz koşarak girer, yatağa oturur (`taban` yatak), Ece'nin elini yanağından nazikçe indirir; Meriç kapıda | — |
| 4 | geniş, sabit | yok | 07:30 panjur kalkar (`panjur` 0→1, 2 sn): güneş odaya dolar, film doygunluğu 0.6→0.7 | Ece'nin omuzları iner | — |
| 5 | orta, koridor | kamera koridorda sabit; Deniz kapıyı kapatırken kanatla birlikte kadraj daralır | koridor floresanı düz | Deniz kapı camından Ece'ye bakar | — |
| 6 | yakın insert, levha | yavaş içe itme | düz | "7. SERVİS · ODA 24" → harfler 7/24 logosuna erir (kesişme, 12 kare) | ding-dong (ses) |

## 3. P3 · Ece kim? (0:54–1:36)
Set `doktorOda` (masa, koliler, CCTV monitör, dosyalar, sıcak masa lambası, dosya dolabı, saksı, pano, diploma, duvarda çerçeve izleri: Deniz gidiyor). Deniz `deniz_dr20`, Meriç `meric_dr20`.
Deniz'e dönüş planları **aynı kadraj ailesi**: omuz üstü (Meriç'in sol omzu, flu 7) → Deniz orta-yakın (stil karesi 3). Masa lambası sıcak anahtar (Deniz'in sol yanağı), pencere perdeli soğuk dolgu, arka duvarda boş çerçeve izleri.

| # | Görüntü | Ölçek / kamera | Işık | Eşleşen kare (kaynak) |
|---|---|---|---|---|
| 1 | Deniz dosyayı uzatır ("ECE YILDIZ · 7. SERVİS · 24") | omuz üstü, sabit | lamba sıcak / pencere soğuk | — |
| 2 | Canlandırma 4 ay önce: acil girişi, ambulans ışığı camlarda, Ece hardal kazak (`ece_sivil`), Berkay masada | geniş → orta; kırmızı-mavi döner ışık (`isikEk` dönen nokta) | gece soğuk + ambulans | **B13 imza karesi**: `724-14-p3.json` "imza13" planı (≈0:03.5) · **B10 "Sanırım deliriyorum"**: `724-10-p4.json` ≈0:01.1 (mp4 yok: JSON'dan tek kare render) |
| 3 | Deniz'e dönüş | Deniz orta-yakın | — | — |
| 4 | Canlandırma 13 yıl önce: vezne camı, yarım çay bardağı, fatura geri çekilmez; anne + küçük Ece (`ece_cocuk20`); çıkışta "Altın Kalp" afişi | çocuk göz hizası (1.0 m), vezne camının arkasından; afişe pan | `vezne` seti sepya, vinyet 0.5 | P1 devrik bardak (kendi bölümümüz) |
| 5 | dolapta solmuş broşür | insert yakın, içe itme | dolap içi gölge | **B10 Elif'in hayalete dönüşmesi**: üç kare eşleşir (afiş → solmuş broşür → Elif), `724-11-p*` (B10), kesin saniye kurgu aşamasında |
| 6 | Deniz'e dönüş ("Babası Sabri...") | orta-yakın, çok yavaş yaklaş | — | — |
| 7 | Canlandırma ziyaret kapısı: Sabri (`sabri_yasli20`), yakasından hamamböceği | `ziyaret` seti; Ece'nin göz hizası; böceğe odak kaydırma | koridor düz | **B5 Sabri'nin dönüşmesi**: `724-05.json` (Dizi-blender `724-05-*.mp4`) |
| 8 | Oda 24 dolap: turuncu yelek "SABRİ · KASİYER", cepte 80'ler fotoğrafı | insert, dolap kapağı açılırken | dolap içi + pencere | **B1 Sabri kasada** (`/home/user/Dizi-blender/bolumler/724-01.mp4`) · **B16 genç Sabri, Cin Bakkal** (`bolumler/724-17-parca1.mp4`) |

## 4. P4 · Geceler (1:36–2:24)
Set `servis` (koridor, hemşire masası x 1.85 z 5.6, servis kapısı kart okuyuculu "7. SERVİS", kapılar 21–25, İLAÇ, ORTAK SALON, kural panosu, saat 03:00, tutamaklar, bozuk floresan paneli). Ece `ece_hasta20_yelek` (yelek + SABRİ isimliği), hemşire `hemsire20`.

| # | Görüntü | Ölçek / kamera | Işık | Eşleşen kare (kaynak) |
|---|---|---|---|---|
| 1 | Deniz CCTV'yi çevirir, geri sarar | omuz üstü → monitör insert (`plan.cctv geri`) | monitör mavi ışığı yüzde | **B18 kaydı geri sarma** (`724-19*`) |
| 2 | yelekli Ece ilaç kutusunu barkoddan geçirir | **bölünmüş ekran** (stil karesi 4): üst B2 kasa, alt hemşire masası, göz hizaları eşleşir; kamera tezgâhın önü (müşteri gözü) | masa lambası sıcak (tek sıcak nokta), koridor soğuk, bozuk floresan titrer | **B1/B2 kasa**: `724-02.mp4` @77.5 sn → `public/b21/esles/b2_kasa_77.jpg` (B1'de kasa tarama planı yok; en yakın kare B2) |
| 3 | servis kapısı kendiliğinden açılır, Ece ağzını kapatır | geniş, kapı ekseni; kartı okutan cam ardında karanlık | kapı açılınca koridor ışığı içeri | **B1 kendiliğinden açılan kapı, "Hoş…"**: `724-01` ≈0:02.8 |
| 4 | kural panosu okunur (4 madde), kilitli ilaç odası | insert, okunur boy (≥3 sn) | düz | **B1 kural kâğıdı**: `724-02.mp4` @76 sn → `b2_kurallar_76.jpg` (B1 `724-01` ≈0:11 "Kuralları okudun mu?") |
| 5 | gece dizisi 4×2 sn: fener, yürüteç, TV önünden geçen yaşlı hasta, duvara dönük hasta | her biri farklı ölçek (yakın / alçak geniş / orta / geniş) | her birinde tek pratik ışık (fener, perde altı, TV karı, çıkış levhası yeşili) | B14 fener (`724-15*`), B11 toynaklar (`724-12-p*`), B17 Samara (`724-18*`), B14 sırtı dönük figür (`724-15*`) |
| 6 | resim defteri: üç yuvarlak + paralel çizgiler + kare içinde "7/24" | insert, kâğıt dokusu | lamba | **B8 Sabri'nin çizimi** (`724-08y-*`; mp4 yok: JSON'dan kare) → panjur + güneş → B6 toza dönme 1 sn |
| 7–9 | ziyaret salonu çikolata; koridorda hamamböceği, Ece yere kayar; sarı tulumlular | 8: geniş (kız ve babası); 9: süpürgelik hizasında alçak, böcek önde net, Ece arkada flu → Ece yakın | 9: koridor floresanı, böcek gölgesi uzun | **B2 sarışın kız, çikolata** `724-02` (≈p1 0:13); **B5 böcek seli**; **B15 sarı tulumlular** `724-16.mp4` |

## 5. P5 · Bahçe, Mert, baba (2:24–3:06)
Set `bahce` (çim şeritleri, çakıl yol, hastane cephesi, çit + kapı, ağaçlar, bank, cüce sıraları, fenerli cüce, hırka kulesi). `doktorOda` penceresi x1 bahçeye bakar (pencere çerçevesi önplan).

| # | Görüntü | Ölçek / kamera | Işık | Eşleşen kare |
|---|---|---|---|---|
| 1 | pencereden bahçe: Ece bankta, karşısında cüce sıraları, bahçıvan fenerliyi öne koyar | geniş, pencere çerçevesi önplanda (gözlemci); bahçıvanın Almancası uzaktan | öğleden sonra yumuşak güneş, uzun gölgeler | **B14 cüce mitingi** `724-15*` |
| 2 | bankın ucunda hırka kulesi (stil karesi 5) | iki kişilik, cüce sıralarının arkasından, alçak (0.8 m), deadpan sabit | düz, gölgeler yumuşak | **B19 Mert'e dönüşme "Taa taaa"** `724-20b.mp4` |
| 3 | Deniz "Mert'in..." | orta-yakın | — | — |
| 4 | çamaşırhane: Mert havlularla çıkar, Ece kapı aralığından gülümser | orta, kapı aralığı çerçeve içinde çerçeve | çamaşırhane buharı + sıcak tavan | **B8 Mert'in depodan çıkışı** `724-08-*` |
| 5 | Deniz "Dün..." (durur) "Ece buldu." | **yakın**, sabit, kesmeden tut | lamba söner gibi değil: aynı ışık (gerçeklik acımasız düz) | — |
| 6 | koridor 12:41: Ece çelik kapla kapı aralığına bakar, yalnız yüz; kap düşer; kapı camlarında hasta yüzleri | orta-yakın, yüz; kapı aralığının düz beyaz ışığı yüzde. **İp/askı/beden YOK**, aralığın içi gösterilmez | aralıktan düz beyaz ışık (tek kaynak) | **B10 "Tın"**, **B19 açılan gözler** |
| 7 | pencere çerçevesi: önde cüceler net, arkada örtülü sedye flu geçer | geniş, odak önde | — | **B10 cücelerin cesedi taşıması** |
| 8–11 | ziyaret kapısı: sarhoş baba iki yüzlük sıkıştırır; hemşire masasında Ece banknotları sayar; Deniz dosyayı bırakır | 9: orta, babanın gözü kaçar (kamera onu takip etmez, Ece'de kalır); 10: banknot insert + yüz | 10: masa lambası | **B7 Ece'nin para sayması** `724-07*` (aynı el hareketi) |

## 6. P6 · Final (3:06–3:28)

| # | Görüntü | Ölçek / kamera | Işık |
|---|---|---|---|
| 1 | Deniz kapıda, küçük parmak vedası, gider; huzmede toz | orta, kapı çerçevesi | koridor huzmesi + toz zerreleri (**B19 Deniz'in toza dönmesi**) |
| 2 | Meriç alçak sandalyeye oturur, göz hizası Ece'nin altında | 3/4 iki kişilik, Meriç önplan flu | **altın akşamüstü** (`setP` ALTIN): panjur 0.4, çizgiler Ece'nin yüzünden |
| 3 | "Babam çok para verdi." (stil karesi 6) | yakın, Meriç'in omzu flu (8) önplanda | altın kenar ışığı saçta, banknotlar okunur |
| 4 | Meriç bakar, vazgeçer, gülümseyemez | tek çekim, yavaş içe itme | aynı |
| 5 | 23:00 panjur iner, Meriç ışığı kapatır | geniş, sabit | panjur kapanırken çizgiler incelir, oda kararır |
| 6 | gece, üstten, Ece uyuyor, banknotlar avucunda | **P1 #2'nin birebir aynası** (aynı yükseklik, aynı kadraj) | kapı altı koridor çizgisi (P1'de neon turuncu; burada soğuk beyaz) |
| 7 | yakın: gözler kapalı, boyun damarları gerilir | sabit, çok hafif içe itme | yüzün yarısı karanlık |
| 8 | çığlığın ortasında SİYAH | — | — |

## 7. Yeni varlıklar ve modüller (yazıldı, genel)
- `sets/cizim2d.tsx`, `sets/oda2d.tsx` (7 hazır oda), `sets/hastaneEsya.tsx` (30 eşya türü + 11 duvar süsü), `sets/hastaneGorsel.tsx` (broşür 3 hâl, fotoğraf, resim defteri, yelek, kural kâğıdı, CCTV içerik, saat), `sets/bahce2d.tsx`.
- `engine/esles2d.tsx` (eşleşen kare, bölünmüş ekran, CCTV + geri sarma), `engine/esyaHastane.tsx` (11 el eşyası).
- `engine/sahne2d.tsx`: yaratık katmanı (B5 böceği dünyada), `pl.setP`, `pl.film`, `pl.ton`.
- Rig: `look.yelek/yelekEski`; hasta önlüğü otururken kucağa düşer. Kadro: 12 yeni kayıt (`*20`).
- Arşiv kareleri: `public/b21/esles/b2_kasa_77.jpg`, `b2_kurallar_76.jpg`.

## 8. Yeniden kullanılanlar
`DevBocek` (B5), `Cuce` (fps15, B14), `kacan724` (Elif), `ece724`, `ece_sivil` (B1 hardal kazak), `anne724`, `hijab724`, `kot724b`, `barkodOkuyucuIsik` (esyaKasa), floresan/ışık haritası (`isik`), `kamera.tsx` (dolly zoom, odak kaydırma), B6 kepenk / B10 Tın / B1 ding-dong (ses yönetmeninde).

## 9. Açık riskler
- Önden oturan figür ayakta gibi okunabiliyor: oturma planlarında dizleri önplan (tezgâh, cüce sırası, koltuk kolu) kapatmalı ya da 3/4 çekilmeli (P5 #2 böyle çözüldü).
- Bölünmüş ekranda altyazı bandı alt yarının alnına denk gelir: göz ~1400'de tutuldu; uzun replik bu planlara konmamalı.
- B8y/B9/B10 (`724-08y`, `724-09`, `724-10/11`) için mp4 yok: eşleşen kareler JSON'dan tek kare render edilecek (kurgu aşaması).
- "B1 kasa" karesi aslında B2'den (B1'de kasa tarama planı yok).
- Mert sahnesi: aralık kapının içi hiçbir planda görünmez; sedye örtülü ve flu.
