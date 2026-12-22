# Görüntü kalite rehberi (2D motor) — her parçada ZORUNLU

> Kaynak: görüntü yönetmeni alt ajanının B8–B12 ve Kırmızı Düğme çalışmaları (kod: `tools/b9_p36.py`, `b10_p1.py`, `b11_p1.py`, `b12_p*.py`; notlar: `docs/diziler/724/b12-p1-v2-senarist.md` §4b, `b12-p2-senarist.md` §4) + kullanıcının tüm düzeltmeleri.
> Amaç: bu kaliteyi alt ajan çalıştırmadan, her oturumda aynı seviyede üretmek. Teknikler `tools/hareket.py` içinde hazır fonksiyon olarak durur; yeni parça üreteci bu kütüphaneyi kullanır.

## 1. Ölü an yok
- Hiçbir bekleme **1,2 sn**'yi, hiçbir çekim **3 sn**'yi hareketsiz geçmez. Sessizlikte bile küçük bir şey olur: yutkunma, göz kırpma, saç ucu, gölge, eşyanın sallanması.
- Her orta ve yakın çekimde sürekli ince bir yaşam katmanı vardır: 3–5 sn'de bir göz kırpma, nefesle omuz, saç salınımı. Ayakta duran herkese `"dogal": 1` verilir (`hareket.karakter()` bunu otomatik yapar).
- **Dinleyen boş kalmaz:** biri konuşurken dinleyen her ~1,5 sn'de bir tepki verir (göz kırpma, yutkunma, baş eğme, kaş). Dinleyenin yüzü çoğu zaman en önemli karedir (`hareket.dinle()`).
- Görsel değişim 2–4 sn'de bir gelir: çekim değişimi, ifade, jest ya da kamera hareketi.

## 2. Hareket ve oyunculuk
- **Pozdan poza atlama yok.** Her jest en az 8 karelik (0,27 sn) yumuşak geçişle yapılır. Hazırlık (ters yöne küçük çekilme), aşma (hedefi biraz geçme) ve yerleşme olur (`hareket.jest()`).
- **Önce gözler, sonra baş:** bir şeye dönerken bakış önce gider, baş 0,12 sn sonra yetişir (`hareket.don()`).
- **Tepki zinciri:** irkilmede önce göz ve kaş (0–2 kare), sonra omuz ve baş (3–6 kare), en son eller (6–10 kare). Hepsi aynı karede olmaz.
- **Duruş insan gibi:**
  - Simetrik "takoz" duruş yok. Ağırlık tek ayakta olur, kalça o yana kayar, gövde ters yöne eğilir (`dogal`).
  - Eller iki yanda kalıp gibi sarkmaz: bir el belde (`dirsekDis` ölçülü, ~0,6–1), öbürü gevşek ve hafif önde (`acik`, rig (±128, −436)).
  - **"Kanat açan bodybuilder" yok:** ele belde dirsek gövdeden biraz açılır, abartılmaz. İki el birden belde yalnız diva/çıkışma anında olur.
- **Eller göğüste birleşmez** (dua görüntüsü). Masada eller masanın üstünde, ayrı durur. Endişede tek el göğse ya da kola gider.
- Konuşurken ayaklar ağırlık aktarır, el replik vurgusunda küçük bir jest yapar (her cümlede değil).

## 3. Yürüyüş, giriş-çıkış
- Adım küçük (bacak ±9,5°), tempo hızlı (`frame/4`), gövde adımda hafif iner-kalkar, kollar bacaklarla zıt sallanır. Bunlar motorda varsayılan.
- **Ayak kayması yok:** ekran hızı ≈ adım hızı. Boyu 1200 olan bir karakter ≈ **330 px/sn** yürür; mesafe/süre buna uyar (`hareket.yuru()` süreyi kendisi hesaplar).
- **Yaylanma yok** (kullanıcı): gövde adımda en fazla 3 birim iner-kalkar; karakter konumu yay/aşma eğrisiyle DEĞİL düz eğriyle ilerler (motorda `yer` yaysız).
- Kalkış ve varış yumuşaktır: ilk ve son 0,2 sn'de yavaşlama, durunca ağırlık bir ayağa yerleşir.
- Ayaklar yere batmaz, yerden süzülmez; her karakterin altında temas gölgesi vardır.
- Derinlikte yürüyüşte (kameraya yaklaşma) boy ve y birlikte değişir; perspektif bozulmaz.

## 4. Kamera ve kurgu
- **Her çekimin başlangıç ve bitiş kadrajı vardır,** kamera aradan yavaşça kayar ya da iter. Sabit, ölü kamera yok (`hareket.kes()` + `hareket.it()`).
- **Ölçek ritmi:** geniş (mekânı kurar) → orta (diyalog) → yakın (duygu) → çok yakın (şok/itiraf). Aynı ölçek art arda iki kez gelmez. Yakınlaşma yalnız duygu doruğunda, yavaş ve motive.
- **Kurulum çekimi:** yeni mekâna her girişte önce genel çekim gelir, kim nerede gösterilir.
- **Geçişler:**
  - Ses görüntüden önce başlar (J-cut: zil, kapı, ortam 0,1–0,3 sn önce).
  - Hareket üstünde kesilir: kalkarken, dönerken, kapı açılırken.
  - Kesmeden önce ve sonra hareket yönü aynı olur.
- 180° kuralı: aynı sahnede karakterlerin sağ/sol konumu değişmez.
- Altyazı bandı (y 1050–1260 ekran) yüzü kapatmaz; yüz kadrajın üst-orta bölgesindedir.

## 4b. Coğrafya ve kamera sınırı (B13 görüntü yönetmeni)
- **Kadrajda dekor dışı siyah yok.** Kamera dekorun kenarını aşmaz (`b13_wc`'de motor `kadrajSinir` ile otomatik; titreme payı dahil). Yeni görünüm yazılırken aynı kural uygulanır.
- **Bir mekân, bir kat planı.** Her mekânın kapıları, tezgâhı, depo/çıkışı tek bir planda sabittir; her çekimde karakterlerin bakış ve yürüyüş yönü bu plana uyar (depo arkadaysa başlar arkaya döner, giriş sağdaysa sesle sağa bakılır, çıkan kişi gerçek kapıdan çıkar). Aynı mekânı iki ayrı çizimle (ör. eski "kapı" ve "kasa" açıları) karıştırma.
- **Market içi = yan dünyası** (`market724yan`, Inserts18 `yan`): karakterler metre cinsinden dünya konumunda (`yerW`), kamera çekim başına gerçek konum/hedef/odak (`yanKam`). Kadraj `hareket.yan_cek()` ile kurulur; boy, derinlik, üst üste binme ve 180° kendiliğinden doğru olur. Kat planı: `tools/b14_p4.py` başlığı.
- **Kameranın içinden geçtiği kişi yok:** kameranın önünde/arkasında kalan karakter `gizle` ile kaldırılır (insert çekimi, POV).
- **Film ölçekleri (büyük başlı çizgi):** rig ölçeği boy 800, dizden yukarı 1200, orta 1700, yakın 2500, çok yakın 3400 (`hareket.OLCEK_RIG`). Tekte öbür kişi ya tamamen içeride (kirli tek) ya tamamen dışarıda; yüzü kenarda yarım kalmaz.
- **Yürüyen kişi duranın içinden geçmez:** yol ara noktayla (arkasından/önünden) dolanır.

- **Replik çekim kesmesinde bölünmez** (kullanıcı: "mektubun tamamını okumuyor"): replik vuruşu sesin sonuna kadar sürer, görüntü kesmeleri insert içinde kurguyla yapılır. Üreteçler `hareket.vurus_sinirlari()` + `hareket.satir_kontrol()` kullanır.

## 5. Uzuvlar, eşyalar, temas
- Kol omuza, el bileğe kopuksuz bağlanır. Kollar çaprazlanmaz (kol koruması açık).
- Kadraj kenarında uzuv yarım girmez: ya tam girer ya eklem hizasından kesilir.
- **El-nesne teması:** tutulan şeyin üstüne parmaklar kapanır. El nesnenin içinden geçmez, havada durmaz. Kâğıdı kenarından tutar, başparmak üstte.
- **Eşyalar yere ve masaya basar.** Sandalye bacakları zemine değer (salon: zemin y≈1610, sandalye `translate(x 80)`). Hiçbir eşya havada asılı kalmaz.
- Oturan karakterin kalçası, sandalyesi ve dizleri aynı perspektiftedir. Masada oturanların dizleri masanın üstünden görünmez (salon: oturan `y≈1985`).
- Büyük başlı çizgi oranları yüzünden yukarı kalkan kol yüzün üstünden geçmez; dışa açılır.
- **Omuz hizasında açık avuç = el sallama.** Soru/açıklama jesti göğüs-bel hizasında, avuç yukarı (`avucIc`) yapılır; yanağa giden el `sirt` (el sırtı) pozundadır. Eğilen kişide el hedefleri gövdeyle döner (`elEgil`).
- **İki karakter arası temas** (bilek tutma, el tutma, saç düzeltme) `hareket.yan_el_hedef()` ile hesaplanır: el gerçekten öbür kişinin bileğine/eline oturur.

## 6. Karakter görünümü ve süreklilik
- **Ece (B13 sonrası):**
  - Sivilce YOK, ruj YOK. Yalnız fondöten verilir: `"mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]]`.
  - Saç açık ve dalgalı.
  - Evde `ece_badi_b13`, dışarıda `ece_crop_etek` (beyaz crop + siyah pileli mini etek). Seyirci onu güzel ve şık görmek istiyor.
- Gülmeyen sahnede "line" ağızlı duygular (`notr`, `yorgun`, `saskin`) hafif gülümseme verir. Yerine `soguk`, `supheli`, `uzgun`, `sok` kullanılır.
- **Hikâye bilgisi sürekliliği** (kullanıcı): karakter bilmediği şeyi yazamaz/söyleyemez. Sabri, Ece'nin babası olduğunu BİLMİYORDU: mektup, not, eşya üzerinde "baban/kızım (babalık anlamında)" imzası yok; mektup yalnız "Sabri" diye imzalanır.
- **Yazı yönü gerçek olsun** (kullanıcı, B13 P5: "AÇIK yazısı dışarıyı göstermeli"): dükkân tabelası gibi yazılar okunması gereken tarafa bakar; içeriden arka yüz (ters kelime) görünür, okunması gereken yüz için karşı açıdan kısa insert çekilir.
- Kostüm, eşya ve yara sahneler arasında tutarlıdır. Vesikalık ve fotoğraflarda `kirpmaz` verilir (göz kapalı çıkmasın).

## 7. Işık, renk, ses
- Her sahnenin duygu rengi vardır: gece soğuk, akşam sıcak, iç mekânda motive kaynak (lamba, pencere, koridor floresanı).
- Kontrast için iki kaynak kullanılır: örneğin oda gün batımı, koridor soğuk beyaz.
- **Ses:**
  - Her mekânın ortamı vardır (`ortam/…`).
  - Şok anında ortam çekilir (zarf ile kısılır).
  - Ayak sesleri yürüyüşle eşzamanlıdır.
  - Vuruşta hit-stop, sarsıntı ve flaş kullanılır (`vur`).
  - Ses −14 LUFS.

## 7b. Ses seçimi (kullanıcı, 2 Aralık 2026)
- (B13) Aynı darbeye üst üste katman koyma (whoosh + iki tokat yerine tek gerçek tokat). Korku vuruşu yerine sessizlik: ortam çekilir, küçük gerçek ses (kâğıt hışırtısı, kompresörün durması) duyulur.
- **Efektlerde ElevenLabs öncelikli.** Kütüphanedeki ElevenLabs dışı sesler (sentez/CC0) az kullanılır; bazıları kötü duyuluyor. Kullanılırsa kısa, küçük ve yerinde olur (uzun döngüler, tiz sentez efektleri yok).
- Yeni efekt gerekiyorsa `tools/elevenlabs.py efekt` ile kuru tahmin + üretim (bölüm kredi onayı içinde).

## 1b. Doğaçlama (senarist yardımcısı)
- Ölü sahne yok. Boşluklar yapmacıklıktan uzak, gerçek insan davranışından doğan komik doğaçlamalarla ya da korku unsurlarıyla (ses, gölge, eşya tepkisi) doldurulur. Anime efekti yok.

## 8. Teslim öncesi kontrol listesi (render'dan ÖNCE)
Her çekimin **başı, ortası ve sonu** küçük kontakta (`tools/kareler.mjs`) kontrol edilir:
1. Eksik veya kopuk uzuv, havada el, yüze giren el, iç içe giren karakter var mı?
2. Takoz duruş, göğüste birleşen eller, kanat açan dirsek var mı?
3. Havada eşya var mı, sandalye ve ayak zemine basıyor mu?
4. Yürüyüşte ayak kayıyor mu (hız ≈ 330 px/sn × boy/1200)?
5. 1,2 sn'den uzun hareketsizlik var mı? Dinleyen tepki veriyor mu?
6. Aynı ölçek art arda geliyor mu, kamera ölü mü?
7. Görünüm doğru mu (sivilce, ruj, kostüm sürekliliği)?
8. Altyazı yüzü kapatıyor mu, yazı telefonda okunur mu (≥44 px, ≥1,5 sn)? Ekrandaki belge/mektup ≥56 px, okunan satır soluk değil.
9. Kadrajda dekor dışı siyah boşluk var mı? Kadraj kenarında yarım yüz var mı?
10. Bakış ve yürüyüş yönü mekânın kat planına uyuyor mu (sesin geldiği yere bakılıyor mu, çıkan kişi kapıdan mı çıkıyor)?

Video ancak bu kontrolden sonra render edilir. Her düzeltmede video gönderilmez; kontak sayfası yeterlidir (kullanıcı kararı).

### Kullanıcı düzeltmesi (B13 P5, 3 Aralık 2026)
- **Parça bağlantısı:** yeni parça bir öncekinin SON çekiminden (aynı kadraj, aynı konum, aynı duygu) açılır; video düzeyinde "köprü" eklemek bağlantı sayılmaz.
- **Gerçek dünya mantığı:** kepenk dışarıdan, dış cephedeki anahtarla kapanır; karakter içeriden kepenk kapatmaz. Motive edilmemiş dönüş (gitmiş karakterin gece yarısı geri gelmesi) yok.
- **Müşteri/olay dizileri** oldu bittiye getirilmez: her ziyaretçiye en az ~5 sn ve karşıdakinin bir tepkisi (ör. uyurgezerin gözünün önünde el sallamak).
- Motor: `Market724DisBG` artık `kepenk`, `kepSars`, `anahtar`, `neon`, `tabelaDis` alır; `b13p5` `kepenkYok`, `p5tabela` `cerDis`/`kepUst`. Dış yürüyüşlerde mesafeyi kısa tut (`yuru` adım hızı ~0,5 m/sn).
- **Sürekli ortam sesleri KISIK (kullanıcı, 3 Aralık 2026):** floresan uğultusu, yağmur, şehir, klima gibi baştan sona çalan sesler kulak tırmalıyordu
  (−14 LUFS normalizasyonu sessiz anlarda onları da yükseltiyor). Sürekli ortam: ses 0,03–0,05 (yağmur en çok 0,07); vurgu gerekiyorsa yalnız kısa
  bir zarfla (≤2 sn) yükselt. Replik aralarında ortam fark edilmemeli.

## 9. FPS gerçekçi fener / vücut kamerası (B14, `src/studio/engine/fps15.tsx`, kind `b15_fps`)
- **Geniş açı + mercek kusuru:** fıçı bükülmesi (feDisplacementMap), kenarda renk sapması, sensör greni (karanlıkta artar), siyah kaldırma, vinyet. Hızlı dönüşte yön bulanıklığı (yaw/pitch hızından). Bunlar yalnız POV'da; ters/alçak açıda da kalır ama hafif.
- **Fener ışığı:** ekran koni maskesi = sıcak çekirdek + halka + yumuşak kenar (gerçek LED reflektörü). Işık 1/d² ile düşer ama **film eğrisiyle** sıkıştırılır (`tm(x)=1.25·(1−e^(−1.1x))`): yakın yüzey yumuşakça doyar, 4 m'deki yüzey hâlâ seçilir. Lineer ışık + tam pozlama uyumu kötüydü (karanlık koridor gri/düz görünüyordu, yakın zemin bembeyaz).
- **Pozlama uyumu KISMİ:** `gain = (0.42/ortalama)^0.55`, 0,6–3 arası; geçmiş ~1 sn'nin ışın örnekleri. Her ışın örneği ≤1,1 ile kırpılır: yanındaki tek yakın yüzey (açık kapı kanadı) bütün odayı karartmasın. Yakın parlak yüzeye dönünce kısa "patlama" (≤0,6 opaklık).
- **Fener hedefi = anlatım:** fener (kamera pitch + fenerYon) izleyicinin görmesi gerekene bakar: rehber cüce 1,5–2 m önündeyse pitch ~25–30°. Koni dışındaki her şey karanlıkta kalır; önemli figürü koni dışında bırakma.
- **Kapılar:** kapalı kapının kanadı HER bölgeden çizilir (dükkân tarafı, koridor tarafı); kanatsız kapı aralığı kara delik gibi görünüyordu. Kapanan kapı kanadı kameranın süpürme alanındayken kapanmaz (yanından geçen kanat dev bir sütun gibi görünür).
- **Duvar arkasındaki öz-ışıklı şeyler** (kırmızı gözler) yalnız kapı aralığından görünür: kapı aralığına kırpılır, kapı kapanınca kaybolur.
- **Ters açıda 2B rig:** `ece` (`w`, `q`, `elR3/elL3` dünya noktası, `gor` penceresi). Rig `elGoreli` ise el hedefi ayak noktasına göre rig birimine çevrilir. `bak` yaw değeri ±0,1 mertebesidir (3 yazınca yüz kayboldu). Rig foreignObject içine KONMAZ (yüz parçaları kayıyordu); düz div.
- **Geri dönüş (POV) kesmesinde** ters açı karakteri görünmez olmalı (`gor`); yoksa kamera karakterin kafasının içinden çeker.
- **Cüce arkadan:** ten rengi daire yüz gibi okunuyordu; arkadan şapkanın kukuletası başı örter.
- **Uzun nutuk:** satır süresi manifestteki `duration`'dan gelir; uzatılmış (yankılı) dosya kullanılınca `duration` da güncellenir, yoksa bütün kurgu kayar.

## 10. Backrooms psikolojik korku (B14)
- Korku **yanlışlıktan** gelir, efektten değil: göz hizasında priz, kolsuz kapı, kapı biçiminde derz, ters "Ş" ile ÇIKIŞ levhası, yanlış yöne düşen gölge, düşen tavan karosunun deliği. Hepsi gerçekçi ve sessiz; kamera onları gezerken bulur.
- **Işık dili:** sarı duvar, nemli halı, floresan paneller (biri baştan ölü, biri ara sıra titrer). Kapı açılınca karanlık koridordan sarı ışığa pozlama patlaması; içeri girince fener kapatılır (artık gerek yok: rahatsız edici aydınlık).
- **Figür:** sırtı dönük, kıpırtısız, oranları hafif yanlış (dizine inen kollar, dar omuz, uzun boyun, küçük baş, tek parça saç, iş yeleği). Yaklaşmaz, saldırmaz; yalnız orada durur. Çığlıktan sonra bile kıpırdamaz; kamera kaçınca yok olur.
- **Ses:** sürekli vızıltı 0,03–0,05; fazladan bir ayak sesi (kendi adımından sonra); kapı mandalı kendiliğinden "tık". Patırtı tarafına hızlı çevirme (yön bulanıklığı) → sarkan, sallanan lamba + toz.
- **Final:** lambalar uzaktan yakına sırayla söner (hızlanan aralık), en son tepedeki titrer ve söner; karanlıkta fener avuca iki kez vurulur, yanmaz (açılıştaki fener şakasının karanlık geri dönüşü). Ekran kararınca 3 sn yalnız ses.

## 11. Gerçek 3D FPS (B14 v3, kullanıcı düzeltmesi 3 Aralık 2026)
Kullanıcı: "her yer kare kare görünüyor, ışık çok kısık, backrooms iğrenç/geniş değil". Çözüm ve kurallar:
- FPS/mekân sahneleri **gerçek 3D** (three.js, `@remotion/three`, `src/studio/engine/fps3d/`): `Sahne3D` (gölgeli ThreeCanvas, ACES), `Dunya3D` (depo, koridor, miting, kapılar, porselen cüceler), `Backrooms3D` (geniş Level 0, tohumlu duvarlar, panel ışıkları). Render `--gl=swangle`. Karo tabanlı düz SVG gölgelendirme KULLANILMAZ (kare kare görünür).
- Dokular kodla, tohumlu (`doku.ts`): duvar kâğıdı, nemli halı, tavan karosu, beton, briket. Her karede aynı olmalı (rastgele tohumlu).
- Fener = SpotLight (açı 0.85, yumuşak kenar 0.55) + "cookie" dokusu: küçük sıcak merkez + hafif halka + GENİŞ dış hale. Kullanıcı: "ışık çok dar, haleler etrafı aydınlatmıyor". Hale etrafı gerçekten aydınlatmalı.
- Sekme ışığı: fenerin çarptığı yüzeyin renginde bir PointLight, yüzeyden kameraya doğru geri çekilmiş (yüzeye 35 cm'de durursa yüzeyi patlatır).
- Yakın yüzey koruması: raycast **useLayoutEffect içinde** (Remotion render modunda `useFrame` ÇAĞRILMIYOR; render gövdesinde de sahne henüz boş). Kısma `max(0.14, (d/2.6)^1.5)`.
- **Kullanıcı: "Kapkaranlık bir videoyu kimse izlemez."** Karanlık sahne bile okunur olmalı: pozlama ~1.9, depo hemisfer dolgusu 0.42, backrooms 0.34+. Korku karanlıkla değil, görünenle kurulur.
- Kontrol karesi alırken kod değiştiyse `kareler.mjs ... --yeniden` (yoksa eski paket çekilir, değişiklik görünmez).
- Kamera bir yüzeye 0.5 m'den yakın durmaz: fener ucu yüzeyin arkasına geçer, ekran kararır (kapı çarpması sonrası düzeltildi: Ece geri sıçrar).
- Kodla yapılan 3D eller (silindir/küre) boru gibi duruyor: kullanılmaz; eller kadraj dışında kalır.
- **Kullanıcı tercihi:** iyi tutmuş 2D sahne 3D'ye çevrilmez ("nutuk sahnesi sinematikti, dokunmasaydın"). B14'te miting kapısının açılışından kapı çarpana dek 2D (`uc3=0` aralığı), gerisi 3D.
- Ters açıda karakter eli göğüs için y≈−610 (y≈−735 ağız/burun hizası: "burun karıştırıyor" gibi durur).
- **Stereo pan (kullanıcı, 3 Aralık 2026):** izleyiciye göre: ekranın solundaki ses SOL hoparlörden gelir (ayna değil). Sabit güç pan: a=(p+1)π/4, L=cos a, R=sin a; p=−1 sol. Örnek: `tools/b15_ek_ses.py`. "Ense" sesleri: yakın, kuru, sert pan + 0,6 ms kulaklar arası gecikme.
- Motorda `karakter()` el penceresi varsayılanı [−99, 99] sn: 99 sn'den sonraki sahnelerde `elLara/elRara` = [[−99, 999]] verilmeli (yoksa eller düşer).
- **Diz çökme (kullanıcı, 3 Aralık 2026: "diz çöktüde dizinin üstü yok, dizi yok"):** `diz`=2 (tam çömelme) bacakları etek altında bırakıp görünmez yapar; dizler görünsün diye `diz`=1 (bir diz yerde, öbürü yukarıda) kullan. Çıplak bacaklı kıyafetlerde diz çökme bacağı artık ten rengi (rig düzeltildi; eskiden siyah görünüyordu).
- Kamera izinde bir anda kesme gerekiyorsa ve önceki iz sonraki zamana uzanıyorsa `Iz.kes_ara()` kullan (önceki parçayla birebir aynı kalır; `kes` son eklenen değeri kopyalar, izi bozar).

## 12. 3D sahne + 2D karakter, telefon, kum (B15 görüntü yönetmeni, 7 Aralık 2026)
Araçlar: `fps3d/Karakter3D`, `telefon2d`, `el2d`, `kum` (kullanım: `docs/uretim-rehberi.md` "Genel 3D + 2D araçlar").
- **Kadraj 3D'de hesapla, gözle tahmin etme:** göz yüksekliği (ayakta ~1,50 m, tek diz yerde ~1,14 m) ve istenen yüz boyutundan kamera noktası çıkarılır (`tools/b16.py` `cer()`): yakın plan rig size ≈2600–3750 px (diz çökmüş), göz y ≈660 px (üst üçte bir, altyazı bandından uzak). Aynı ölçek ardışık 3'ü geçmez.
- **Diz çökme dünyada:** `diz=1` rig'i ~185 birim (~0,36 m) indirir; 3D ayak noktası aynı kalır, kamera göz hizası buna göre (1,14 m) seçilir. Kalkış ~0,75 sn, önce el halıya dayanır.
- **Telefon:** ekran HER ZAMAN oyuncuya döner; arayanın adı izleyiciye yalnız insert/omuz üstü ya da halıda yatan telefonun yukarıdan planında (ilk kare, ad ≥54 px tasarım) okunur. Yerdeki telefonun ışığı zemine küçük bir nokta ışık (`guc` ~0,12; 0,9 halıyı beyaza patlatır). Ekran ışığı yüze `pratik` kenar ışığı olarak, yalnız ekran açıkken.
- **Tutan el:** iki katman (arka parmaklar + avuç telefondan önce, parmak uçları + başparmak sonra). Telefon yok olsa da arka parmaklar avuçtan sol kenara tam uzanır: kavrayış boşlukta kopuk görünmez.
- **Kuma dönüşme:** köşeden yayılan cephe ~2 sn; ekran 0,5 sn'de sessizce söner (ışık 0,6 sn'de); taneler önce yerinde ufalanır (0,08 sn) sonra hareket çizgisiyle düşer; zeminde yığılır, ~2,3 sn sonra halı emer (koyulaşır, alçalır). Avuçta birkaç tane kalır (süreklilik: sonraki planda avuç).
- **Ürkme jesti:** iki el birden yukarı = "teslim" gibi okunur; tek el göğse (rig y≈−590), öbürü yanda kalsın.
- **Uzak ses tepkisi:** her uzak replikte mimik değişir (anlamsız sözde kaş çatma + sessiz "ne?", "Hey!"te donma + nefes tutma, "Ya!"da omuz düşmesi + nefes verme + göz kırpma). Dinleyen yüz en önemli karedir; ses başlamadan 0,3 sn önce irkilme olmaz, ses başladıktan sonra ~0,15–0,25 sn gecikmeyle olur.
- **Arka planda geçen siluet:** sessiz, flu (4 px + uzaklık), ≤1 sn; karakter görmez, kamera vurgulamaz (zum/ses yok). Seyirci "gördüm mü?" demeli.
- **Pratik ışık önce:** yerdeki fener açılışta sönük kalır (B14'ün sürekliliği); kalkarken kemere sıkıştırılır, sonraki planlarda kalçada görünür.

## 13. El anatomisi (kullanıcı düzeltmesi, 7 Aralık 2026: "El niye böyle durmuyor? Niye çok saçma el ve parmaklar.")
Araç: `engine/el.tsx` `<ElAnatomik>` (insert ve rig AYNI anatomi; rig `El` acik/rahat/sirt/avucIc/tut pozlarında bunu çizer). Kontrol: `ElTest` kompozisyonu (`node tools/still.mjs ElTest çıktı.png --yeniden`).
- Geniş, kare-yamuk avuç; dört parmak avuçtan KESİNTİSİZ çıkar (tek siluet: önce bütün parçaların dış çizgisi, sonra dolgular; parmak kökünde çizgi yok), aralarda U biçimli perde.
- Boylar orta > yüzük ≈ işaret > serçe (0,94 / 0,88 / 0,85 / 0,68 avuç genişliği); uçlar yuvarlak, hafif incelen; her parmakta 2 boğum kırışığı; avuç çizgileri (kalp, akıl, hayat) ince ve soluk; tırnak yalnız uçta, parmak yönünde, küçük.
- Başparmak avucun yan-alt köşesinden, kalın tenar kökünden çıkar; avucun önünden geçerse kendi çizgisiyle üstte çizilir (kaybolmaz).
- Doğal duruş: parmaklar hafif ayrık ve hafif kıvrık, hiçbiri dümdüz değil (`dogal`); yanda sarkan el `rahat` (bitişiğe yakın, kıvrım serçeye doğru artar). Açık yelpaze el (`acik`) yalnız bilinçli jestte. `hareket.karakter()` varsayılanı artık `rahat`.
- Telefon tutuşu (`TutanEl`, `telefon` pozu): telefon avuca yaslanır, dört parmak arkadan sol kenarı sarar, uçları kenarda sırayla kısalır; başparmak ekranın üstünde hedefe (bp) uzanır; ekran oyuncuya dönük. Telefon kaybolunca (kum) kavrayan el bütün kalır.
- Orta planda bile avuç + birleşik parmak silueti okunmalı (pençe/tarak değil). Kol, el bileğinin biraz gerisinde biter; el kendi bilek parçasıyla kolu sürdürür (yuvarlak kol ucu bileği şişirmez).
- Yaratık/korku eli bu doğru insan elinin zıddı olarak tasarlanır (eşit boy, tırnaksız vb.); insan eli kusursuz kalır.

## 14. Sahneleme film gibi (kullanıcı düzeltmesi, 7 Aralık 2026: "Karakter ileri giderken kameraya dönük geri geri yürümesin; kamerayı ona göre güzel ayarlasın.")
Kontrol: `docs/diziler/724/raporlar/b15-sahneleme-kontak.png` (B15 35,6–54,4 sn).
- **Gövde yönü = hareket yönü.** Yürüyen karakterin göğsü gittiği yere bakar; kameraya dönük kalıp geri geri kaymaz. Kamera buna göre kurulur: **öncü** (kamera önde geri çekilir, karakter kameraya doğru yürür: tedirgin ilerleyiş), **takip** (arkadan, sırt: bilinmeyene giriş), **yan takip** (profil/3/4, yol boyunca). B15 YAN çekimi öncü takiptir: kamera her 0,25 sn'de karakterin yolundaki noktaya göre yeniden çözülür (`cer(yol_pos, …, yon=YURU−180+28)`), 28° kaçıklık 3/4 verir.
- **Açı çeşitliliği:** art arda iki çekim aynı ölçek + aynı açıda olmaz. 3/4 sol / 3/4 sağ / omuz üstü / geniş arası dönüşümlü. Tam önden simetrik vesikalık plan yalnız bilinçli deadpan ya da korku kompozisyonunda (B15: "Kimse yok muu?" bekleyişi, arkada siluetli ON plan); raporda gerekçesi yazılır.
- **180°:** aynı sahnede kamera hep çizginin aynı tarafında; sesin geldiği koridor ekranın hep aynı yanında kalır.
- **Dönüş sırası göz → baş → gövde → ayak.** 3D sahnede `Karakter3D` q anahtarı `govdeYon` (dünya yaw'ı, derece) verilince görünüş OTOMATİK: kamera ile gövde arasındaki açıdan baş (0,95·sin) ve göz (0,45·sin) 0,2 sn ÖNDEN döner, gövde genişliği cos'a göre daralır (3/4 hissi). Rig yalnız önden ve 3/4 çizebildiği için açı ±55°'ye kırpılır; profil/sırt istenirse konsolda `GÖRÜNÜŞ` uyarısı çıkar: çekimi yeniden açılandır (ya da ileride iskelet karakter, kd2 Bas25D yolu).
- **Duruş:** kontrapposto (ağırlık bir ayakta, kalça-omuz zıt eğim; `karakter()` doğal duruş). Korku duruşu: omuz hafif kalkık, kollar gövdeye yakın, bir el diğer kolu/kendi bedenini tutar (B15 `KOL_TUT`, sol el sağ ön kolda); el göğse yalnız avuç içi gövdeye dönük (`elPoz: "sirt"`), avuç kameraya dönükse "dur/el sallama" okunur.
- **Yürürken kol sallanmaz mı?** Korkuda kollar tutulur: `kolSabit` artık `true` ya da aralık listesi `[[t0,t1],…]`; aralıkta yürüyüş kol salınımı kapanır, el tutuşu sürer.
- **Kamera hareketi motive:** öncüde kamera karakterin hızıyla geri çekilir; pan, karakterin baktığı/döndüğü yöne gecikmeli (yaklaşık 0,2–0,4 sn) gider, önüne geçmez.

## 15. Kalabalık karşılaşma ve kaçış (B15 aşama 2, görüntü yönetmeni, 7 Aralık 2026)
Kontrol: `docs/diziler/724/raporlar/b15-a2-kontak.png`. Araçlar: `rig/koruyucu.tsx`, Karakter3D `sirt/ortu/karanlik`, BackroomsGercek `alan/olu`, `Kova3D`.
- **Sessiz ifşa:** korku vuruşu sesle değil SESİN KESİLMESİYLE: kesmede ortam uğultusu düşer, yalnız tek doğal ses kalır (maske valfi). İfşa önceki planın kadraj dışı sesiyle hazırlanır (nefes kadrajın hemen dışından).
- **Yüzü olmayan karakterin canlılığı:** tek bir fizyolojik işaret yeter (vizörde nefes buğusu + nefes sesi aynı fazda). Kopyalar boy, duruş (baş eğikliği, eller) ve nefes döngüsünün fazıyla ayrışır (makine değil insan).
- **Gizlenmiş ikinci kişi / arkadaki üçüncü kişi:** izleyici tehlikeyi karakterden ~1,5–2 sn önce görsün (dramatik ironi); arkada beliren kişi geçitten çıkar (`ortu`: duvarın önüne taşmaz), odak öne-arkaya kayar (`kisiBlur`, `eceBlur`).
- **180° iki çizgide:** karşılaşma çizgisi değişince (dönüş) yeni çizgi aynı yöne düşecek şekilde kameralar aynı tarafta kalır; dönüşün kendisi tek planda, kameranın önünden geçerek döner.
- **Kaçış:** koşu yönü ekranda sabit (kameralar dönüşün dış yanında); yan takipte kamerayla oyuncu arasından geçen kolonlar doğal silme; bir planda kamera karanlığın içinden aydınlığa bakar (oyuncu siluet, sonra boş kadraj = negatif alan). Ölü bölge baştan karanlıktır (sönme animasyonu yok).
- **Koşan kamera:** `elde` yüksek + `bob` (adım sekmesi); POV arkaya bakışta da aynı sekme.
- **`diz` yalnız önden** (B15 A2 kontak düzeltmesi): rig diz çökmeyi önden çizer; yan/3-4 planda kısmi `diz` (0,2–0,6) oyuncak eklemi gibi yuvarlak diz kapağı gösterir. Kayma/sendeleme = `egil` (gövde öne) + iki kol dengeye açık (±215, −600), dizsiz.
- **`cer()` kamerası duvarın arkasına düşebilir**: dar mekânda (geçit, koridor) `cer` uzaklığı 1,5–2,5 m'dir; yön açısını seçince kamera noktasını yerleşime göre kontrol et (boş duvar ya da önplanı kapatan karakter = kamera yanlış odada). Çözüm: geniş fov ile yaklaş (aynı ölçek, daha kısa mesafe) ya da açıyı mekânın açık tarafına çevir.
- **Karanlıkta öncü plan uzak dursun**: yüz + duvardaki el birlikte görünsün diye kamera ≥1,7 m, göz hizasına yakın (1,35 m); 0,8 m'de yalnız gövde kalır.

## Kullanıcı kuralları – tutundurma ve ses (7 Aralık 2026, kalıcı)
- İzleyicinin %50'si ilk 3 sn'de kaçıyor: 0–3 sn'de net ses + hareket + yüz; yavaş açılış/establishing ilk 3 sn'ye konmaz (soğuk açılış ya da doğrudan olay).
- Aynı ses ve aynı tepki (nefes, inleme, gülme, efekt, yüz/beden tepkisi) bir parçada tekrar kullanılmaz; varyasyon verilir.
- Öne çıkan hiçbir sözsüz ses/efekt 2 sn'yi geçmez (kulak çınlaması dahil). Ortam döngüleri 0,03–0,05 kısık kalır.
- ~~Diyalogsuz an en fazla 4 sn~~ **İPTAL (kullanıcı, 8 Aralık 2026):** "parça çok ruhsuz olmuş, her şey oldu bittiye geliyor". Sahneler nefes alır: tepki, bakış, sessizlik tutulur; ölçü saniye değil, anlamlı oyunculuktur (boş bekleme değil).
- Ses duygusu ve tepki en önemli iş: kilit repliklerde 2–3 farklı duygu çekimi, en canlısı seçilir; yüz/beden sesin doruğuna kilitlenir; dinleyen de tepki verir.
- **Sürekli tekrar eden ses yok (kullanıcı, 10 Aralık 2026, kalıcı):**
  - Aynı efekt dosyası arka arkaya ya da belirgin bir ritimle çalmaz. Damla, nefes, çıtırtı, adım ve titreşim için şu kurallar geçerli.
  - **Damlalar:** aralıklar düzensizdir (örneğin 1,7–4,2 sn, tohumlu rastgele). Varyant rastgele seçilir ve aynısı arka arkaya gelmez (`gdamla0-3`). Ses ±%15 değişir. Damlalar sık olmaz; sessizlik de korkudur. Bir damla hızlanması kullanılacaksa (su akmaya başlar) zamanlarına ±0,05 sn düzensizlik verilir.
  - **Nefesler:** aynı dosya döngü gibi duyulmaz. Farklı kayıtlar ve farklı dilimler (`kirp`) kullanılır, aralarına duruşlar konur. Kısa bir nefes dosyası uzun bir aralığa yayılmaz; dosya biter ve sessizlik kalır.
  - **Tekrarlayan her efekt** (adım, çıtırtı, parazit, floresan tıkırtısı, kalp) her seferinde farklı varyantla, farklı dilimle ya da farklı perdeyle çalınır.
  - Motor desteği: sfx'te `perde` (0,85–1,15) kullanılır; Remotion `toneFrequency`, yalnız render'da duyulur.
  - Ortam döngüsü kısık kalır (0,03–0,05). Döngü dikişi duyulmaz: kayıt sahneden uzunsa döngü yoktur, kısaysa ses yumuşak bir zarfla girer ve çıkar.

## 16. Hamam + 80'ler sokağı (B16 P1 görüntü yönetmeni, 7 Aralık 2026)
- **Soğuk açılışta geri sarma:** sonuç anı (amcaların dönüşü, kapanma) yarıda kesilir, ≤1 sn geri sarma, hikâye baştan. "x saniye önce" yazısı kullanılmaz; zamanı görüntü anlatır.
- **Kesmesiz set geçişi:** kahraman ekranda aynı yerde, aynı ölçekte kalır; buhar beyazlaması altında dünya değişir (`gecis` + `beyaz`). Yeni setin kamerası eski kareyle aynı yönde kurulur (baş yine kadrajın üstünde).
- **Sessizlik sahnesi:** sesler tek tek kesilir, her kesilme ayrı bir kısa planla gösterilir (göz açılır, baş döner, musluk kapanır). Ardından geniş, kahramanın sırtı ön planda. Komedi durağı: göz kalkar ve iner, sonra replik gelir.
- **Koşan şaka (tas ×3):** her seferinde farklı biçim (keyifle tam dökme, deadpan omza süzme, boş tas + tek kaş kalkışı). Kaş kalkışı parçada bir kez kullanılır.
- **Çıplaklık yok:** peştamal bele bağlı; kapanma jesti (bir kol göğüste, öbür el peştamalın üstünde) `kolSerbest` ile.
- **Yatan karakter:** `yat` ekran dönüşüdür. Onu gören kameralar aynı yönden bakmalı (baş hep aynı tarafta kalsın, 180° kuralı).
- **Paranoyak pan (POV):** göz hizasında; ilk durak uzun (0,5 sn), duraklar kısalır (0,2), savrulmalar hızlanır; her durakta tek bir dönem ayrıntısı.
- **Figüranlar ana kadroya ve birbirine benzemez (kullanıcı düzeltmesi, 8 Aralık 2026: "Bu amcaların hepsi niye Sabri abiye benziyor?"):** aynı sahnedeki her figür siluetinden (boy, kilo, omuz, göbek) ve yüzünden (saç tipi, kaş, sakal/bıyık, burun, yüz şekli) ayrı tanınmalı. Ten tonları belirgin farklı olmalı. Ana kadroda bir kişiye özgü kombinasyon (ör. Sabri: yaşlı + şişman + dazlak + bıyık) figürde kullanılmaz. Bıyık gibi ayırt edici bir özellik sahnede tek kişide kalır. Yeni figürler Kadro sayfasında ana kadroyla yan yana denetlenir: `npx remotion still src/index.ts Kadro x.png --props='{"ids":[...]}'`.

## B16 P1 inceleme düzeltmeleri (8 Aralık 2026, kullanıcı: "animasyon, duruş, eklem, vücut bütünlüğü doğru mu?")
- **Islaklık = ince ten parlaması**, damla şekli YOK (anime ter damlası sayılır). `q.islak` artık yalnız önden iki dar ışık çizgisi çizer; arkadan (sirt) hiçbir şey çizmez (eskiden başın arkasında gri daire + damlalar görünüyordu).
- **Arkadan görünüş (SirtBas):** sakal/bıyık/çene arkadan sızmaz (alt yüz ense teniyle örtülür); şapka arkadan da çizilir.
- **Yerde oturuş (YerBacak):** etek/peştamal/crop/badi altında bacak ten rengi; peştamal oturunca uylukları örter. Oturan sette kıyafet bacağa pantolon rengi basmaz.
- **3D sette `otur` (sandalye) pozu güvenilmez:** ayakta görünüp kollar diz hedefinde çaprazlanıyor. 3D sokakta oturan karakter yerine ayakta (dogal=1) kullan ya da kontak karesiyle doğrula.
- **Yan/profil dönüşte el hedefi gövde ortasına çekilirse kol yatay kırılır** (teyze): konuşan karakteri durunca 3/4 çevir, eller önde ya da yanda.
- **Yatan karakter:** eller göbeğin üstünde (gövdeden kopuk görünmesin); el hedefi gövde genişliğinin dışına konmaz.
- **Kadraj denetimi:** ilk karede ön planda bulanık kafa/saç lekesi yok; repliği söyleyen karakter kadrajda; boş buhar/duvar karesi yok (ölü kare); karakterin sırtı kadrajı kapatmaz (kamera en az ~1,5 m geride).
- **İfade sesle uyumlu:** sinir gülüşünde yüz korku (mutlu değil); inanmazlıkta şok; acı alaycılık replik sonunda.
- **Render:** swangle tek GPU sürecinde çalışır, `--concurrency` hızlandırmaz. Kareleri 4 ayrı `remotion render --frames=a-b --concurrency=1` sürecine böl, sonra birleştir (4 çekirdek = ~4 kat hız). Arka plan görevleri 2 saatte kesilir; uzun işleri böl.

### B16 P1 ikinci inceleme (8 Aralık 2026, "tepkiler, duruşlar, animasyonlar")
- **Yerde oturan bacak (`YerBacak`, motor):** diz ayrı çizgili top DEĞİL; diz kapağı baldırla tek parça yuvarlak üst, kaval bileğe incelir, uyluk dış kavisle baldırın arkasından taşar. Eski hâli "tahta kukla" gibiydi.
- **Replik sırasında beden oynar:** 2 sn'den uzun replikte yalnız ağız oynamaz. En az bir el jesti (yüzü sıvazlama, ele bel, avuçla gösterme), bir baş/gövde hareketi (geri atma, omuz çevirme) ve bakış değişimi olur. Alınan karakter omzunu çevirir, burnu havada yana bakar, sonunda göz ucuyla süzer.
- **Tepki planı 3/4:** dinleyen konuşana gövdesini yarım (%60) döner. Kamera açısını değiştirmek tek başına yetmez; 2D figür kameraya döner, `govdeYon` de değişmelidir.
- **El pozu sıfırlanır:** "tut" (kavrama) pozu iş bitince "rahat"a döner. Yoksa sarkan el sahne boyunca yumruk/pençe kalır.
- **Arkadan çekimde el başta kalmaz:** ön kol saçın arkasında kaldığı için el havada yumruk gibi görünür. El iner ya da plan değişir.
- **Dokunma eylemi = kameraya dönük el:** 2D kolun derinliği yoktur. Dokunulan şey kameradan bakınca karakterin hangi yanındaysa o el uzanır, gerekirse eller yer değiştirir. Dokunuş karede açıkça görünmeli; gövde dokunulan şeyin önünü kapatmamalı.
- **Kamera yolu engelden geçmez:** hareketli kamera anahtarları arasında sütun/duvar içine girerse tek karelik beyaz/boş kare çıkar. Yolun ortası da kontrol edilir.
- **Sessizlik tablosu:** donmuş anı Ece'nin sırtından (saç duvarı) değil, karşı taraftan, ön planda bir amca ve arkada kapıda Ece olacak şekilde çek.
- **Denetim:** kontak sayfası her 5 karede bir alınır (`yogun.sh`). Donuk aralık (>1,5 sn aynı poz), poz sıçraması ve havada kalan uzuv böyle bulunur.

## B16 P1 tempo düzeltmesi (kullanıcı, 8 Aralık 2026)
- **"Max 4 sn diyalogsuz" kuralı kaldırıldı.** Hızlı kurgu sahneyi ruhsuzlaştırıyor. Her vuruş arasında tepki payı bırakılır: yeni mekân ilk kez görülürken ~2 sn, utanç verici sessizlik ~2 sn, replikten sonra dinleyenin yüzü 1–1,5 sn. Sessizlik boş değildir: göz kaçırma, omuz, damla sesi gibi küçük ayrıntılarla doldurulur.
- **Duygulu replikte nefes/huff payı:** ses yeniden üretilirken repliğin içinde duygu boşluğu (ör. "Kadınlar günü… (hıh) dündü") bırakılabilir; oyunculuk kelime zamanlarına bağlanır: vurgu kelimesinde baş, nefeste omuz kalkıp iner + baş hışımla döner + el göğse bastırır, son kelimede göz ucuyla süzme.
- **Fiziksel komedi gerçekçi kurulur:** kör yürüyüşte kişi bir şeye "yapışmaz"; küçük adımlar → çarpma ve geri sekme → durup el yavaşça tutunacak yer arar (iki kez durur) → yüzeye konar → bir kez "pat" → donar → parmak arasından yavaşça bakar → iğrenme → el geri çekilir. Ekran sarsıntısı yok.
- **Kamera duvarın dışında kalmaz:** kapalı odada (halvet) önden plan için kamera odanın içinde, karşı köşeye konur; kişiye en az ~1,3 m mesafe.
- **Buhar/sis detayları boğmaz:** hamam buharı 0,45 civarı; mekân ayrıntıları okunmalı.
- **Çıplak kollu kıyafette IK kol ten rengi (kullanıcı, 8 Aralık 2026: "göbek taşındaki amcanın kolları beyaz"):** 3D motorun IK kolu (`Inserts16.tsx` `karakter()`) kolsuz tipleri tek listeden tanır: badi, atlet, elbiseSik, crop, **pestamal**. Yeni kolsuz/çıplak üst kıyafet eklenirse bu listeye de eklenir; yoksa kol `outfit.top` rengiyle boyanır. Kontrol: ten ile `top` rengi farklı bir test rengiyle (ör. yeşil) tek kare.
- **Render hızı: ışık filtresi bölgesi karaktere sınırlı (8 Aralık 2026).** `isik.tsx` `Aydinlat` filtresi her karakter için 2280×2720'lik alanın tamamını işliyordu; kalabalık geniş 3D planda kare 25–45 sn sürüyor, 2 saatlik arka plan sınırına takılıyordu. Filtre artık `userSpaceOnUse` ile karakter merkezinin çevresinde (±0,8·boy + pay) çalışır; çıktı birebir aynı, ağır kare 45 sn → 4 sn. Yeni tam ekran filtre yazılmaz; filtre bölgesi içeriğe göre daraltılır. Uzun render'lar en fazla ~330 karelik parçalara bölünür (her parça ayrı arka plan komutu).
- **Çıplak yakalanma tepkisi (kullanıcı, 8 Aralık 2026):** "çıplakken bir erkeğin onu gördüğü kadın gibi". Gülümseme/utangaç sırıtma YOK: ani irkilme (sok) → kollar 0,2 sn'de kapanır (bir kol göğüs, bir el kasık) → gövde yana kaçar (~35°), omuzlar yukarı-içe, öne büzülme, baş öteye-aşağı, sonra göz ucuyla bakış; konuşurken de kapalı ve yarı dönük kalır.
- **Eylem okunmalı:** bir eşya hareketi (tas dökme) kameradan bakınca ne yapıldığı anlaşılmıyorsa yoktur. Su dökme = tas başın yanında/üstünde + görünür su akışı + gözler kapalı + sonrasında tepki. Boş tası yüzün önüne getirmek "hiçbir şey yapmıyor" okunur.
- **Sokakta vesikalık plan yok:** konuşan karakter 3/4 ve hafif alçak açıdan; el başta uzun süre kalmaz (dokunur, bırakır). İki kişilik planda iki kişi de kadrajda tam görünür (biri ötekinin sırtıyla örtülmez); gerekirse kamera geri çekilip görüş açısı açılır.
- **Kapı ardından mekân açılışı:** kamera duvarın arkasından/içinden değil, mekânın içinden kapıya doğru (Ece kapıda, önde işine devam eden insanlar).
- **Dudak senkronu hikâye zamanından (kullanıcı, 8 Aralık 2026: "kimsenin ağzı hareket etmiyor").** Bölünmüş vuruşlu 3D sahnelerde (fps17, `t0` + `zaman` eğrisi) `Character` ağız zamanını kendi kare sayacından alıyordu; vuruş başında sayaç sıfırlandığı için ağız kapalı kalıyor ya da tek pozda donuyordu. `karakter()` artık `speech.t = tg − başlangıç` verir, `Character` bunu kullanır. **Teslim öncesi zorunlu kontrol:** her konuşan karakter için replik ortasından ardışık 3–4 kare; ağız şekli değişmiyorsa teslim edilmez.

## 17. 2D dünya-metre sahne (B16 P2 "Cin Bakkal", görüntü yönetmeni, 8 Aralık 2026)
- **Kadraj önce hesaplanır:** 9:16'da yatay görüş dar; iki kişilik planı yan yana değil **derinlikte** kur (biri önde, biri arkada). Kamera `hareket.bak3(kam, [baş hedefleri], fov, yuzY, pay)` ile kurulur; üreteçteki `--kadraj` denetimi her planda kişinin kadraj içinde olup olmadığını yazar.
- **Orta-yakın planda baş üstü payı:** hedef noktası göz yüksekliği (Ece ~1,5 m), `yuzY` 640–700. Göğüs hizası hedeflenirse saç kesilir.
- **Omuz üstü:** bakılan kişiye nişan al, öndekinin saçı/omzu `kisiBlur` ile bulanık ön plan; arka plan `bgBlur` ile yumuşak (alan derinliği). İki başa birden nişan almak OTS'yi bozar.
- **Raf ürünleri gerçek ölçüde** (çay paketi ~9 cm genişlik): yakın planda kutular kafadan büyük görünmesin.
- **Tek ampul aydınlatma:** ortam karanlığı yüksek (0,53), ana nokta ışık kısa yarıçaplı (3 m), vitrin dolgusu kısık, vinyet 0,6; ana ışık rengi nötre yakın sıcak (#ffe8cc). Ten kaymaz.
- **Cam yansıması:** normal yansıma çok soluk ve yüzsüz (opaklık ~0,1, bulanık 4); tanınabilir figür yalnız korku anında (4 kare). `gor` anahtarları motor tarafında **doğrusal** ara değerlenir: 0/1 geçişini basamağa çevir (üreteçte `basamak()`), yoksa figür yarı yolda görünür.
- **Yakışıklı genç erkek:** `biyikTip: "ince"` (uçları hafif yukarı, ağız çizgisinin üstünde), `gozAltiYok`, kabarık saç; şüphe bakışı ≤0,5 sn, sonra gülümseme. Mutlu yüzde konuşurken ağız köşeleri yukarı (motor).
- **Kadın karakter yakın plan:** `lookEk: {gozAltiYok, allikK: 0.6, temizGovde}`: göz altı çizgisi yok, küçük yumuşak allık, boyun/göğüs çizgileri temiz.
- **Boştaki el:** tezgâha yaslanan karakterin serbest eli belde (`BEL_R` + `dirsekDisR` 0,7) ya da tezgâhta; havada asılı el yok.

## Verimlilik (kullanıcı, 8 Aralık 2026)
B1–B10'da bir bölümün tamamı ~140 girdiyle (araç çağrısı) çıkıyordu; B16 P2'de görüntü işi tek başına 300+ girdiye çıktı ve kullanıcı çok kızdı. Kural:
- Parça başına yeni altyapı/çerçeve kurulmaz; mevcut set, insert ve rig kullanılır, yalnız şart olan küçük efekt eklenir.
- Hedef: bir parçanın görüntüsü ≤ ~60 girdi. Komutlar birleştirilir; kontrol tek kontak sayfasıyla yapılır; tur tur deneme yapılmaz.
- Önce tek sahnelik örnek (1–2 tur), sonra durmadan tam üretim.

## 18. 2D'ye dönüş ve kalıcı kalite ilkesi (kullanıcı, 9 Aralık 2026)
- **3D sahne YOK.** B14–B16'da eklenen 3D FPS/3D set kaliteyi düşürdü. Ölçü B1–B10. Derinlik ve kamera açıları 2D çizimle (paralaks katmanları, ölçek, alçak/üst açı, omuz üstü, 3/4, profil) kurulur.
- Her parçada kendiliğinden denetlenir: efektler, geçişler, vücut bütünlüğü/uyumu, akış, animasyon, tepkiler, duygular, hissiyat; ayrıca ışık/renk sürekliliği, perspektif/ölçek, kostüm/eşya sürekliliği, el anatomisi, ağız senkronu, okunurluk, ölü an, 180°.

## 19. B17 "Kaydırma" dersleri (görüntü yönetmeni, 9 Aralık 2026)
- **Rig adları yanıltıcı olabilir:**
  - `isirik` zombi ısırığıdır, dudak ısırma değil; dudak ısırma için `duygu: "mahcup"` kullanılır.
  - `sirit` B9'un kulaklara uzanan canavar gülüşüdür; sırıtma `duygu: "alayci"` ile yapılır.
  - Yeni bir anahtar kullanmadan önce rig'deki tanımına bak.
- **Işık renk tonu beyaza yakın olur** (#dfe6f4 gibi); doygun ton cildi yeşile ya da leylaka çevirir. Güç 0,4-0,6.
- **Yakın planda rig birimi (Inserts16, elGoreli):** göz ≈ −740, çene ≈ −650, göğüs ≈ −560, bel ≈ −450, kulak ≈ (110, −690). Telefon göğüs hizasında (−555) tutulur; daha yukarıda tutan kol yüzün üstünden geçer.
- **Yakın planda kamera roll ±2° üstüne çıkmaz.** Roll +3, yakın planda başı kadrajdan atıyordu. Gövde `tilt`'i de küçük tutulur.
- **Sırt görünüşü (`sirt`):** gövdenin önündeki eller ve eşya görünmez. Motor bunu B17 P2'den beri kendisi yapar: sırttan kollar (rig `kollar()` ve Inserts16 `on` katmanı) gövdeden ÖNCE çizilir, sırt örter; yanlardan taşan el görünür. Ayrıca kol yanlara almak gerekmez.
- **Elde tutulan eşya havada durmaz:** tutan parmaklar eşyanın üstünde görünür (`telefonArka` + `ten`).
- **POV telefon elleri** `engine/telefonEl.tsx`'ten gelir (`IsaretEl`, `TutanEl`); yeni el çizilmez. Kavrama (`KavraOn/Arka`) parmak genişliğiyle ölçeklenir.
- **Küçük ayrıntı ekranda okunmuyorsa** (sıkışan saç, bacak), kamera o noktaya itilir ve ayrıntıya kontrast verilir (ıslak parıltı, ezik iz). Kalabalık kadrajda okunmayan şaka çıkarılır ya da yeri değiştirilir.
- **Tekrarlı ünlem replikleri** ("Hıaa! Hıaa!") altyazıda tek tek belirir (`biriktir`).
- **Motor (tsx) değişikliğinden sonra** kareler `--yeniden` ile alınır; paket bayat kalırsa değişiklik görünmez.
- **KALICI (kullanıcı, B17 v2: "çok yapmacık … sıkıştığı hiç anlaşılmıyor … alakasız … Ece'ye çok fazla dönmüş kamera")**:
  - **Doğallık:** tepkiler küçük ve gerçek olur. Önce göz (göz açılması, kısılma, bakış kayması), sonra kaş/dudak köşesi, en son baş.
    - Yakın planda baş eğimi ≤4°, öne atılma ≤5°.
    - Poz-poz sıçrama, büyük jest, gösteriş doğaçlaması (saç atma, dudak ısırma, parmak silme…) eklenmez; eklenecekse hikâyeye hizmet eder ve ilk bakışta okunur.
  - **Ana anlatı neredeyse, kamera orada kalır.** Telefon içeriği anlatıyorsa (POV + eller) ses o planın üstünde duyulur. Konuşan karaktere yalnız repliğin anlamı yüzde ise kesilir (öfke, şok, sırıtış, fark etme, final). Art arda kesmeler birleştirilir. 30 sn'de karaktere en çok 2-3 kesme.
  - **Fiziksel şaka TEK net fikirdir:** neden ve sonuç aynı karede görünür (parmak kaydırır → içerik gider → karakter ezilir/gerilir). Büyük, yakın, temiz kadraj; az ama okunur vuruş. Şaka sırasında kesme yok, okunmayan yan şakalar (çocuk tepkisi, alarm, hız çizgisi, kopan tutam) çıkarılır.
  - **Altyazı şakanın yerini kapatmaz:** gerekirse vuruşa `altyazi: "alt"` verilir.
  - **Telefon/ekran içeriği büyük ölçekte çizilir:** ana nesne (halka, yüz, yazı) ekran genişliğinin %60-75'i olur; %30 telefonda okunmuyor.
  - **Yüksekten düşüş:** düşen ve düştüğü yer aynı geniş karede görünür. Ön planda bir engel (tezgâh) döşemeyi kapatıyorsa kamera engelin arkasına alınır. Düşüşten sonra bir an sessizlik bırakılır, sonra tepki gelir.
  - **Ekrandan çıkış (film gibi):** eller önce, sonra baş/saç, omuzlar sırayla. Yavaş ve kesik (kısa duraksama + kayma). Düşüşten önce ağırlık öne kayar (denge kaybı), sonra ivmeli düşüş.
- **KALICI (B17 P2, kullanıcı: "Çok gereksiz uzatmayalım, yoğun korku unsurları yarat")**:
  - **Korku parçası kısa ve yoğun:** 25-30 sn, her 2-3 sn'de bir korku vuruşu (ışık sönmesi, eklem çıtırtısı, kesmeden kesmeye atlayan yaklaşma, sırtın rafa çarpması, nefesin kesilmesi, TAM sessizlik + tam karanlık anı). Ölü an yok.
  - **Korku yanlışlıktan ve sessizlikten gelir:** ses damla + nefese iner; doruktan önce her şey (damla dahil) susar; atılış tek vuruş + siyah.
  - **Doruk okunmalı:** yaratığın yüzü aşırı yakında AYRI bir çizimle (`engine/kuyuyakin2d.tsx`) verilir; düzlem (billboard) karakteri kameraya 0,5 m'den yakın çekilmez (doğrusallaştırma bozulur, kadrajı düz siyah saç kütlesi doldurur). Göz kadrajın okunur merkezinde, genişliği ≥%25.
  - **Doruktan hemen önce ters açı:** dinleyenin dehşeti (göz bebeği küçülür: `korkmus`→`dehset`, nefes kesilir, çene titrer) kısa (≈1 sn) gösterilir, sonra yaratığa dönülür.
  - **Saç kütlesi düz siyah leke olmaz:** tel demetleri, ıslak parlaklık bantları, arkadaki ışıktan kenar ışığı, uçlardan damla.
  - **Omuz üstü planda iki baş üst üste binmez:** kamera, iki başın ekranda ≥250 px ayrıldığı yere konur (`tools/b18_p2.py` `ots()`: motorun izdüşümüyle, eğim dahil, baş yüksekliğinde çözer). Arkadaki karakter her kesmede daha yakın (atlama hissi).
  - **POV planında karakter kendi düzleminin içinde kalır:** `kuyuAyakta` kameraya 0,16 m'den yakınsa çizilmez; düzlem kamera yüksekliğinde kurulur (yakın planda baş doğru yerde).
  - **Tezgâh üstünden omuz üstü:** yakındaki karakter tezgâhın arkasında sayılınca, ondan uzaktaki tezgâh arkası karakter de arka listeye girer (yoksa uzaktaki öne çizilir). Motor bunu `zW` ile kendisi yapar.
  - **"Işık söner" görünür olmalı:** floresan değeri tek başına sahneyi karartmaz; kısa `karart` (0,9-0,97) kullanılır.
- **KALICI (B17 P2 v2, kullanıcı, 10 Aralık 2026: "Ece neden 16. Bölümdeki Ece değil? … tepkiler, duygular, hisler … animasyonlar yok, hareketler tuhaf, her şeyiyle aşırı baştan savma")**:
  - **Kostüm sürekliliği:** karakter önceki bölümle birebir aynı kalır (cast id, `lookEk`, saç, makyaj).
    - B16'nın Ece'si `ece_crop_etek` olarak geçer; `lookEk`: gozAltiYok, allikK 0.6, temizGovde.
    - POV elleri de kostüme uyar. Crop üstle kol çıplaktır: `OnKol kol="ten"`. Önceki bölümde oje yoksa oje yok.
    - Yeni parçadan önce önceki bölümün üretecindeki karakter tanımı kopyalanır, tahmin edilmez.
  - **Donuk poz yok:** her karakter her karede canlıdır.
    - Nefes alır; korkuda bu `nefesKesik` ile olur: 3 kesik soluk, titrek veriş.
    - Göz kırpar; korkuda seyrek, dorukta hiç (`kirpmaz`).
    - Mikro titrer: `titre` başta ve gövdede.
    - Duygu değişimi `duyguGecis` (sn) ile harmanlanır, basamak gibi atlamaz.
    - Sıra her zaman önce göz, sonra kaş/ağız, sonra baş.
  - **Korku ifadesi gerçek dehşettir, üzüntü değil.** `korkuGercek` (gerilim) ve `dehsetGercek` (doruk) kullanılır:
    - kaşlar yukarıda, iç uçlar kalkık ve birbirine çekik, kemer düzleşir;
    - göz kapakları sonuna kadar açık, irisin üstünde göz akı (`sklera`), bebek küçük;
    - ağız yarı açık ve gergin, yanlara gerili (`korku` / `korkuKapali`);
    - alın kırışığı (`alin`), boyun kirişleri (`gergin`), omuzlar kalkık (`omuzKalk`).
    - Eski `korkmus` ve `dehset` küçük ölçekte üzgün okunuyor; yakın planda kullanılmaz.
  - **Gözyaşı mavi çizgi olmaz:** `yasGercek` kullanılır. Alt kapakta ıslak beyaz çizgi ve iç köşede parıltı olur; yaş arttıkça yanakta ince, parlak iz çıkar.
  - **Geri adım gerçek yürüyüştür:** `yuru` aralığıyla ağırlık aktarılır, ayak kaymaz.
    - Sırt engele çarpınca gövde sarsılır (egil darbesi) ve kesik nefes alınır.
    - Eller arkaya, engele tutunur (`tut`); omzun üstünden kısa bir bakış atılır.
  - **Yaratık yürüyüşü ara pozludur:**
    - `KuyuKiz yurK` (ya da `adim` türevinden kendiliğinden) şunları üretir: ağırlık aktarımı, ters dönen omuz, sarkık ve ters salınan kollar.
    - Öne çıkan ayak aşağı ve büyük, arka topuk kalkık; diz geceliği iter.
    - Konum yalnız adım içinde ilerler; adımlar arasında 0,12 sn duraksama olur.
    - Kalkış kesiktir ama arada ara poz vardır: hazırlık çöküşü, 0,17 sn geçiş, aşma, 0,28 sn yerleşme.
  - **Yaratık omuz üstünde büyük ve tehditkârdır** (kadrajın en az 1/3'ü) ve her kesmede daha yakındır. 2D büyük kafada ön plandaki baş yaklaşık 2 kat geniştir. Bu yüzden `hareket.yan_ots()` kullanılır:
    - ön plandaki karakter kadraj kenarına itilir (xe ≈ 1250);
    - kamera ona ≈0,35 m uzakta, yanal konumda durur.
    - İki karakter arasında 0,5 m'den az mesafe kaldıysa omuz üstü yerine POV kullanılır.
  - **Düzlem karakter kameraya derinlikte 0,35 m'den yakınsa motor onu çizmez** (Inserts18 `dM`). Ters açı POV'da kamera karşıdakinin ≈0,6 m gerisine, onun içine (onun çizilmediği yere) konur.
  - **Ayak inserti:** yer hizasında, yalnız ayaklar; ayaklar anatomik çizilir (bilek kemiği, beş parmak, başparmak içte). Arkada ıslak izler parlar. Kutu gibi ayak çizilmez.
  - **Denetim yalnız kontak sayfasıyla yapılmaz.** Her plandan 0,1 sn arayla 6–8 ardışık kare alınır ve donma, sıçrama, kadraj taşması bu karelerde aranır.
- **KALICI (B17 P3, görüntü yönetmeni, 10 Aralık 2026):**
  - **Ses manifestinin anahtarı `<sahneId>_<NN>` olur** (NN = vuruş sırası + 1; ör. `k3_02`). Yanlış anahtarda ses çalmaz, vuruşlar ses süresi kadar uzamaz ve bütün zaman çizelgesi kayar; kontak kareleri yanlış ana düşer.
  - **Konuşan karaktere `konus` verilir:** yan dünyasında ağız `konus [{t, cues}]` ile oynar (`tools/b18_p3.py` `konus()`); unutulursa karakter kapalı ağızla "konuşur". Teslimden önce her replikte 0,1 sn arayla yüz kırpıntısı alınır.
  - **`elL` ekranın SOL omzudur** (önden bakan karakterin sağ eli). L elini sağa, R elini sola göndermek kolları X yapar (koruma eli merkezde kıstırır).
  - **Önden kısaltılmış kolda (`onKol`) el hedefi −500…−510 bandına konmaz:** bu bantta dirsek hesabı üst kolu uzatır, motor doğal IK'ya düşer, dirsekler göbeğe girer (kollar çapraz görünür). Tezgâha dayanan el −470 civarına (tezgâh 0,95 m), bir şey tutan el göğüs hizasına (−560…−590) konur.
  - **Kasada eller tezgâh hizasında, eşya göğüs önünde:** okutma, poşet tutma, uzatma göğüs/bel hizasında yapılır; çene hizasında tutulan eşya "ağzını kapatıyor" gibi okunur.
  - **İki kişi aynı X ekseninde (tezgâhın iki yanında karşı karşıya) dururken geniş plan önden çekilmez:** öndeki arkadakini örter. Kamera 180° çizgisinin aynı yanında kalarak yana alınır; başlar ≥300 px ayrılır.
  - **Tekli plan (ör. "150") orta-yakın olur ve öndeki karakter kadraj dışında kalır** (`xe` ≥ 1800 ya da `gizle`); ön planda kopuk el/okuyucu parçası bırakılmaz.
  - **Deadpan komedi:** yüksek anahtar ışık, sabit kamera ya da çok yavaş itme, küçük göz hareketleri (süzme, dolaba kayan bakış, tek yavaş kırpma); abartılı yüz ve anime efekti yok. Gerilim seyircinin bildiğindedir (karşıdaki yaratık); karakter rutin işini yapar.

## 20. B18 P1 "Rakun" dersleri (görüntü yönetmeni, 10 Aralık 2026)
- **Doğallık (kullanıcı: "Doğal olsun, doğallığı seviyorlar"):** komedi durumdan çıkar, yüzden değil.
  - Hayvan gerçek hayvan gibi davranır: dört ayak yürür, uzanıp alır, kucaklar. Yakalanınca donar ve yavaşça bakar.
  - İnsan jesti (el sallama, facepalm) kısa ve sadedir. Baş sallama ±8°'yi geçmez.
  - Eğim ve öne eğilme küçük tutulur. `gulen`/`sok` yerine `mutlu`/`saskin` kullanılır.
  - Kafa çarpması gerçek zamanlamada olur: küçük ezilme (0,04), küçük sarsıntı (0,45), camda iz.
- **Küçük ama önemli hareket (omuzdaki hayvanın el sallaması, facepalm) geniş planda okunmaz:** o ana yavaş itme (push-in) yapılır. Ayrıca kesme gerekmez.
- **Derindeki arka plan eylemi** (3 m geride raftan çalan hayvan) orta planda 60 px kalır, okunmaz. Ön plandaki karakterde 0,4 sn tutulur, sonra AYNI kamera konumundan kaydırma + belgesel zumu (f ×2,5–3) yapılır. Kamera konumu kaydırılmaz: dolly yolu ön plandaki karakterin içinden geçer.
- **Kaza nedenini görsel kur:** karakter önüne bakmıyorsa (omzundakine dönmüşse) cama çarpması doğal okunur.
- **Arka plandaki hırsızlık seyirciye görünmeli:** hırsız, ön plandaki karakterden ekranda ≥150 px ayrı durur (örnekte tezgâh ucu x 526, Eray x 349). Raf önündeyse çizim sırası kuralı geçerlidir (uretim-rehberi).
- **Tezgâha erken varış ölü an üretir:** yürüyüş süresi replik ve ses zamanına göre ayarlanır, gerekirse kapının içinde kısa bir "raflara bakış" duraksaması eklenir.
- **Kadraj çözücü f sınırına dayanıyorsa kamera yanlış yerdedir:** f'yi zorlamak yerine kamera konumu değiştirilir. İki hedef verilir (baş ve ikinci nokta).
- **Kameranın tepesinde beyaz çapraz şerit çıkıyorsa** kameraya çok yakın tavan elemanı izdüşümde patlıyor demektir. Kamera alçaltılır ya da elemandan uzaklaştırılır (B18 S3 koridor kamerası y 1,55→1,45, x −0,55→−0,35).
- **Fısıltılı replik** (−26 dB) kaynakta karakteri korunarak +5…+7 dB kaldırılır; bağırışlar vuruş `vol` 0,8 ile kısılır.
- **Whisper kontrolü (faster-whisper):** ses soundfile ile okunur, numpy ile 16 kHz'e çevrilir ve dizi olarak verilir. Dosya yolu verilince `av.open` hata veriyor.

### B18 P1 kullanıcı düzeltmeleri (11 Aralık 2026)
- **Tezgâh örtmesi iki yönlü:** kamera tezgâhın arkasındayken (Ece tarafı) karşıdaki müşteri tezgâhın ARKASINDA çizilir (`tezArkasi` iki yön); ondan uzaktaki raf/hayvan da arka listesine girer (yoksa raf karakterin önüne çıkar).
- **Kaçış "göz göre göre" olmaz:** cama yürüyerek gidilmez. Tehditten geri geri uzaklaşma (seyirci camı görür, karakter görmez) -> kesmede dönmüştür, başı başka yerde (azarlıyor) -> KOŞU (`kos` aralığı) -> çarpma. Yavaş geri yürüyüş tek uzun aralık yerine adım hızında kısa ürkek diziler + duraksama (ayak kaymaz).
- **Hırsızlık okunur:** tek kapış yetmez. Kollama bakışları (rafa -> kameraya/Ece'ye -> rafa), hızlanan kapışlar, kucakta büyüyen yığın (rakun 6 ürün), raftan eksilen ürün; yakalanma ancak bundan sonra.
- **Aynı sözü tekrarlayan kayıt bölümleri kesilir;** son replik hiçbir sesle çakışmaz.

### B18 P2 dersleri (11 Aralık 2026)
- `sirt` ara değerlenir: dönüşler `[t-0.01,0],[t,1]` basamak çiftiyle yazılır, yoksa karakter sahne boyunca yarı sırtı dönük görünür.
- Uzak planda (zoom finali) el işareti en az 30 px el boyutunda çizilmeli; küçük kalan jest okunmaz.
- POV'da göz takibi: parmak ekranın bir yanına gidince bakış (BAKX) gecikmeli izler; iki karakter yine 180° kuralına uyar (Deniz solda, Ece sağda, tüm yan kameralar aynı tarafta).
- **Render hızı (11 Ara 2026, ölçüldü):** karenin hesabı ~20 ms sürer, süre boyamadadır. Yakın planda karakter ışığı (`Aydinlat`, ~25 filtre adımı) tam ekranı kapladığı için kare 5–17 sn sürer; geniş planda ~0,3–1 sn. Filtre bölgeleri ekranla sınırlandı (~%20 kazanç). Zoom (f > 2000) ve uzun yakın planlar render süresini katlar; plan bütçesi buna göre yapılır.

### B18 P2 kullanıcı düzeltmeleri (11 Aralık 2026, referans videolarla)
- **El bilekten ayrılmaz:** lense uzanan el bile karakterin kendi omzundan gelen kolun ucundadır (kısalmış üst kol + büyük el: `kolAci` + `elOlcek`). Ayrı katmanda "uçan el" çizilmez.
- **İşaret parmağı orta parmakla karışmaz:** gösteren el `isaretYukari` (başparmak kıvrık parmakların üstünde, işaret kenarda ve hafif dışa). Dik tek parmak yumruğun ortasından çıkıyorsa yanlış okunur.
- **Parmak takibi:** parmak iki yüzün ARASINDA, yatanın göz hizasında sağa sola gider; yüzün önüne geçmez. Bakış (BAKX) ~%45 ve 0,1 sn geç izler.
- **"Başka işle meşgul" karakter gerçekten meşguldür:** başı ve gözü işine (çanta, kadraj dışı), elleri kadrajdan çıkar ve kıpırdar; konuşulana bakmadan cevap verir ("dur canım dur"). Kolu boşta sarkıtılmaz.
- **Duygu repliğe uyar, gülümseme yalnız senaryoda:** `mahcup` ifadesi sırıtma içerir; sersemlik için `aci`/`yorgun`. Panik = `korkmus` + `gozSok`; kısık sert uyarı = `kararli` + `gozKis`; inanamayan kafa tutma = `saskin` -> `ofkeli` + çene geri; böbürlenme = `soguk` + çene yukarı + yarı kapalı göz + el göğüste.
- **Öfkeli sitem boy planda oynanır** (referans: ayakta adam): iki el baş hizasında açık avuç (W) -> "bak"ta öne eğilip aşağı vuruş -> iki el göğse iki kez -> kollar yana avuç yukarı + omuz kalkık + baş sallama. İkili geniş planda bu jestler okunmaz.
- `diz` anahtarı sıfıra tam dönmezse dizde yuvarlak eklem izi kalır; ayakta öfke jestinde `diz` yerine `egil` kullanılır, anahtar sırası (bitir sıralar) kontrol edilir.
- **B18 P2 son not (kullanıcı, 11 Ara 2026): "El yine kopuk şekilde duruyor."** Lense uzanan kol (`kolAci`+`elOlcek`) bileği hâlâ kopuk gösterdi. Çözülene kadar POV'da ele yakın plan yerine karakterin kendi kolu normal ölçekte, el göğüs/yüz hizasında kullanılır; büyütülmüş el yalnız bilek birleşimi kare kare doğrulanınca.
  Düzeltme (aynı gün): motorda `KolYumusak` elOlcek>1 iken ön kolu bileğe doğru genişletir (el kökü kadar); kopukluk giderildi, P2'nin ilk 12 sn'si kısmi render ile değiştirildi.
- **El koldan bağımsız görünüyordu (kullanıcı, 11 Ara 2026, 3. uyarı):** asıl neden bilek çizgisi değil, ORAN ve DOĞRULTU idi: el 2 kat büyütülmüş, ön kol yatay gelip ele 90° giriyordu. Kural: el ölçeği ≤1,2 (lense yakın olsa bile); ön kol elin doğrultusunda biter (bilekte en çok ~30° kırılma); dirsek aşağıda. Kontrol tam kadrajda yapılır, yakın kırpmada değil.

### B18 P2 dersi: durağan bakış / "dur" eli (kullanıcı, 11 Aralık 2026: "Müdür lafı ve Ece'nin bakışları çok durağan ve saçma")
- Repliğe eşlik eden el hareketi poz değil eylemdir: hazırlık (el kısa geri/aşağı) → itiş (aşma) → yerleşme → replik bitince iniş. Elin hedefi **karşıdaki kişiye doğru, göğüs hizası**; konuşanın kendi yüzünü asla kapatmaz.
- Konuşan baş da oynar: repliğe doğru eğilme + tilt; dinlerken alınma/geri çekilme, omuz silkme (baş yukarı-aşağı).
- Bakış sırası: karşıdakine → kısa kaçış/üçüncü kişiye ("ben hallediyorum", "duydun mu bunu") → geri. Göz önce, baş sonra. Bir bakış 1,5 sn'den uzun donmaz.
- **Tepki yüzü (kullanıcı: "Ben fizyoterapistim dediğinde Ece boş bakıyor"):** absürt bir lafa tepki boş yüzle verilmez. Sıra: dinler → kilit kelimede bir an donar (göz büyür) → baş geri + çene içe, **tek kaş** (`tekKas` 0..1, Character; kalkan kaşın altındaki göz açık, öbürü `gozKis` ile kısık), ağız aralık → satır boyunca yavaş "yok artık" baş sallaması → üçüncü kişiye/kameraya deadpan bakış. Not: B18 P2'de başörtülü = Deniz, esmer = Ece; kontrol karesinde kimin kim olduğu önce teyit edilir.
- **Yumruk/işaret eli (sırt görünüşü):** avuca katlanan parmak parçaları sırttan görünmez (motor artık çizmiyor); tam yumrukta kök boğum ~85° bükülür, yalnız boğum sırası kalır. "Parmağımı takip et" = `isaretYukari` (sırt, öbür parmaklar tam kapalı).

- **B19 (motor, genel):** yan dünyasında raflar artık yakın düzlemde ayıklanır (köşesi kameranın 0,15 m önünden yakınsa çizilmez); önceden rafın yanındaki/önündeki kamera ekranı gri dev çokgenle kaplıyordu. Cüce/kısa karakter tezgâhın arkasında kalır: kapı + cüce için kamera tezgâhın sağ ucundan ya da yüksek açıdan kurulur. Depodaki karakter kapı kapalıyken çizilmez. Lider cüce `w` satırına 13. değer `cek` (tabanca çekiş/kılıfa sokma) eklendi.
- **B19 (motor, genel) kapıdan taşan ışık:** `b8_market` yan görünümünde `huzme [[t,0..1]]` (depo kapısından hacimsel ışık hüzmeleri + havada süzülen toz zerreleri), `kapiGolge [[t, X, Z, boy, en, opaklık]]` (kapıdaki figürün alçak ışık kaynağından gerçek izdüşümle yere uzanan gölgesi; kısa figür bile dev gölge verir), `huzmeK [X,Y,Z]` (kaynak). Kapı kapanınca söner. Kötü adam girişi dili: sessizlik + kapı altındaki ışığın kararması → tekme → hareket üstünde eşleşen kesme (ikinci açı) → arka ışıkta siluet + uzanan gölge → donmuş tepkiler → botlardan yüze yükselen, aynı anda açılan çekim (karanlıktan floresan ışığına) → el/kılıf yakın planı.

### B19 sabah (genel modüller, 14 Aralık 2026)
- **Cüce kulesi:** genel cüceler `w` 8. değeri `hav` (m) ile birbirinin omzuna çıkar (0,4 m adım); üsttekinin Z'si 0,01 küçük verilir ki en son çizilsin. Ağırlık konunca alttakinin `egil`i 8–12'ye kısa sıçrar (çökme).
- **Palto kulesi:** `Lider2D palto/paltoUzun` (cm, ayaklardan aşağı) — yerden yükseklik × 100 − 2 verilir ki etek altında iki minik bot görünsün. Kostüm değişimi ekranda gösterilmez: arada tepki planıyla eliptik kesme + ekran dışı kumaş sesi.
- **Uçan eşya:** `p.ucan [{tur, yol:[[t,X,Y,Z,rot]], bit}]`; yakalanan eşya `bit` anında elin `esya`sına devredilir (aynı kare). Elden yüze geçişte `esya`, `maske` rampası başlarken temizlenir (yoksa iki maske görünür).
- **Eşleşen kesme (dönüşüm):** iki yüz yakını aynı kamera konumundan, yüz aynı ekran noktasında; büyük kafalı karakterde `f` yüz genişliği eşitlenecek kadar düşürülür (lider 2500 ↔ Mert 1350), ardından 0,2 sn bekleme + yumuşak geri çekilme (ara anahtarlar 0,6 / 0,92).

### Kol/dirsek düzeltmesi (kullanıcı, 14 Aralık 2026: "kolları o kadar düzeltmemize rağmen motorda niye hâlâ çarpık, dirsekten tuhaf")
Kök neden (motor, `Inserts16.tsx` hedefli kol): (1) `ikDogal` "alçak dirsek" kuralı, neredeyse gergin SARKAN kolda dirseği gövdenin içine (göbeğe) kırıyordu; (2) el yüze/omuz hizasına çıkınca önden-kol çözümü ön kolu uzun bulup genel IK'ya düşüyor, dirsek göğsün önünden karşı tarafa geçiyordu.
Düzeltme (genel, tüm bölümler): sarkan kolda (el omzun ≥0,9 üst kol altında) dirsek omuz–el çizgisinde, hafif dışta (düz, gevşek kol); el omuz hizası/altındaysa IK dirseği DAİMA gövdeden dışa; yüze giden elde ön kol tam boy, dirsek elin altında hafif dışta (üst kol kameraya kısalır); hiçbir çözüm dirseği hem omuzdan hem elden içeride bırakamaz.
Denetim: `node tools/kareler.mjs <id> 1 x.json <sn...> --denetim` artık `dirsek_ters(capraz)` da raporlar (S/E/H koordinatlarıyla). Teslim öncesi bölüm 3 sn arayla taranır; "sorun yok" olmadan render alınmaz.

### Render hızı (B19, 14 Aralık 2026)
Uzun tek render'da tarayıcı işlemi zamanla yavaşlar (B19: ~0,6 → 4,7 sn/kare; aynı kareler yeni işlemle ~0,6–1 sn). 2.000 kareden uzun bölümler `tools/render_parca.sh <Komp> <bolum> [500]` ile render edilir: 500 karelik sessiz dilimler (her biri yeni işlem) + tek seferde ses + birleştirme + −14 LUFS. Render sırasında kontak sayfası/Whisper çalıştırılmaz (işlemciyi paylaşır).

## B19 v2 dersleri (kullanıcı: "kamera açıları çok kötü")
- **180° kuralı hesapla denetlenir:** iki kişilik sahnede eksen (A→B) çizilir, her kameranın konumu için `çapraz(B−A, kam−A)` işareti aynı olmalı. B19 v1'de Ece tekleri eksenin öbür tarafındaydı (atlama).
- **Omuz üstünde öndeki kişi kendi sırtıyla çizilir:** `q.sirt` anahtarlarıyla (çekim aralığında 1). Hazır ense katmanı (`sirtEceW`) o bölümün kostümünü/saçını taşımıyorsa KULLANILMAZ (B19'da hardal üst + at kuyruğu çıktı).
- **Ön plana yanlışlıkla giren kol/ürün:** tekler karşı kişinin bakış çizgisine yakın ama onu kadraj dışında bırakan konumdan; kontak sayfasında kadraj kenarı ayrıca kontrol edilir.
- **Kayboluş/dönüşüm gibi olaylar tetikleyicisiyle aynı anda:** (Deniz zil çalınca dağılır; araya başka çekim konmaz.)
- **Motivasyon görünür olmalı:** karakterlerin bir karar verdiği an (lider "kimse yok"u duyar) ekranda gösterilir; yoksa izleyici "neden?" der.
- **Seçilen ses spektrumla denetlenir:** 5 kHz üstü enerji çok düşükse (< −45 dB) ses telefon kaydı gibi duyulur; değiştir.

## B19 v4 dersleri (kullanıcı, 15 Aralık 2026)
- **Kapı arkası = görünmez ("wall hack" yok):** depo içindeki karakter kapı boşluğu maskesiyle VE kanat çokgeni çıkarılarak çizilir (`b10p3.tsx` `DepoMaske`, `yanKanatEkran`), kanat aralıkken de. Aralıktan bakış çekimi menteşenin karşı tarafından, aralığı gören açıyla kurulur; karakter aralığın kenarında durur.
- **Tepki = tek çekim:** kritik tepkide (kapı çarpar, dönüşüm) karakter tek planda verilir; geniş plan karakteri kameraya/kasaya sırtı dönük bırakıyorsa kullanılmaz.
- **Darbe repliğin sonuna yapışık:** "cümlesi bittiği an" = son hecenin bitişi + ≤0,1 sn; bekletmek komiği öldürür.
- **Zaman atlaması mantığı:** saat atlıyorsa karakter o aralıkta ne yaptı? (Meriç 4 saat beklemez: gider, döner.) Yabancıya samimi hitap için önce bağ kurulur.
- **Sırıtış yok:** her replikte varsayılan gülümseme konmaz; duygu replikten çıkar (`mahcup` = sırıtış, kaçın).
- **Maske/kılık:** dönüşüm kılığı hedef karaktere benzer (yüz, saç, göz rengi, kıyafet); rastgele maske + ceketle anlık dönüşüm yapılmaz.
- **Motor hatası (düzeltildi):** `Inserts16` el hedefleri (`elLara/elRara` varsayılanı) 99. saniyeden sonra uygulanmıyordu; 99 sn'yi aşan parçalarda kollar düşüyordu. Varsayılan artık sınırsız.

### Ses dersleri (B19 724-20c, kullanıcı: "ses efektleri yok, ağızlar boş hareket ediyor, cızırtı var, korku müziği yok")
- `efekt/ates.mp3` = ATEŞ ÇITIRTISI (6 sn), silah sesi DEĞİL. Silah: `efekt/silah_tabanca` (oda yankılı tabanca), `efekt/silah_boguk` (kapı ardı, boğuk); Earshot `shot/pistol`, `shot/heavy` ile üretildi.
- `efekt/b10_sub` çok güçlü (ortalama −7,8 dB): en fazla 0,3. Fazlası kırpar, loudnorm geri kalan her şeyi bastırır, efekt ve replik duyulmaz olur.
- Render sonrası bant kontrolü zorunlu: `ffmpeg -af "bandpass=f=1000:w=800,volumedetect"` orta bant −35 dB'den kısıksa replik/efekt kaybolmuştur.
- Filtrelenmiş (boğuk) replik kaynağıyla aynı seviyeye çekilir (volume + alimiter); yoksa ağız hareket eder, ses duyulmaz.
- Korku parçası müziksiz bırakılmaz: baştan sona alçak korku yatağı (`muzik/b10p2_muzik` zarf ile yükselir), doruklarda `b9_dehset`.
- `el_floresan_kivilcim` cızırtı yapar; kaosta kullanılmaz.

## B20 final dersleri (görüntü yönetmeni, 15 Aralık 2026)
- **`bak` değerleri −1..1** (`[[t, lx, ly, yaw]]`). 30, −50 gibi değerler göz bebeğini dışarı iter: iris kaybolur, göz bembeyaz kalır.
- **Oturma yüksekliği:** rig `otur` gövdeyi alçaltmaz, yalnız bacağı kısaltır (ayak 908). Oturak yüksekliği h için `taban ≈ h − 0,66` (kalça eklemi oturağın ~10 cm üstünde, ayak yerde). Önden oturan kişi ayakta gibi okunabilir: dizleri önde bir şey (tezgâh, cüce sırası, koltuk kolu) kapatsın ya da 3/4'ten çek.
- **Derinlik sırası:** oturulan eşya (bank, koltuk) oturağı/arkalığı/kolları AYRI nesne olarak ve en uzak köşeden derinlik alır; yoksa bankın ucuna oturan kişi arkalığın arkasına düşer.
- **Gerçeklik rengi hue-rotate ile değil `ton` katmanıyla** (soft-light/color): hue-rotate teni yeşile, ışığı turuncuya kaydırdı.
- **Bölünmüş ekranda** alt yarıdaki göz altyazı bandının (1050–1260) ALTINDA dursun (~1350–1400); üstteki arşiv karesiyle göz hizası eşleşsin (eşleşen kare = aynı kadraj, aynı göz yüksekliği).
- **Eşya ön yüzüne yazı:** ekran sağı = −s; u = `L.yon([-1,0,0])`, köken +s kenarı (yoksa yazı aynalanır).
- **Plan başına set ayarı (`pl.setP`):** aynı odada saat/ışık değişimi (altın akşamüstü, 23:00 karanlık) yeni set kopyası açmadan yapılır.
- **Rehin sahnesi (kullanıcı düzeltmesi, 15 Aralık 2026):** "Elif yan niye duruyor? Patronlarıymış edasıyla Ece'ye dönük, 3'lü koltuğun ortasında, koltuk Ece'ye dönük." Lider/patron karakter kadrajın ORTASINDA, kanepe kameraya (karşısındakine) dönük, ortadaki minderde oturur; rehine önde diz çökmüş, tehdit (yaratık) rehinenin arkasında. Üçgen kompozisyon.
- **Önden oturuş ayakta gibi okunur** (çizgi stilde ayakta bacak kısa). Okunması için: `bacakUst` (bacak bacak üstüne), yüksek arkalıklı kanepe (`sirt` ~1,12: arkalık omuza kadar çıkar), kol arkalığın ÜST çizgisine yatar (el omuz hizasında, `elL ≈ −330, −612`), oturma teması gölgesi (rig, otomatik), kısa etek kucağa yayılır (rig, otomatik). Orta planda bacaklar yerine göğüs-yukarı + arkalık tercih edilir.
- **Uzun elbiseyle diz çökme:** etek eskiden yere kadar düz inerdi (kısa boylu ayakta biri gibi); artık diz zemininde yayılır, öndeki diz kumaşı kabartır (rig, otomatik).
- **"Başını tutuyor" = temas görünür olmalı:** yaratığın pençesi rehinenin başının TEPESİNE basar, kancalar saça gömülür, pençe rehinenin ÖNÜNDE çizilir (`yaratik.tutar`). Yaklaşık değen bacak "yanında duruyor" diye okunur.
- **Dehşet yüzü:** rehine yakın planında `korkmus`/`korkuGercek` kaşları çatık (öfkeli) okunuyor; `dehsetGercek` (iri göz, aralık ağız) kullan. Gözyaşı izi yok (anime gibi).

### B20 üretim dersleri (15 Aralık 2026)
- **Yakın planda tek hedef**: `bak3` hedeflerin ORTALAMASINI ortalar; iki kişilik hedefle yakın plan yüzü keser. Yakında yalnız baş hedefi (yuzY 700–760).
- **Oturan figürün baş yüksekliği** sandalyede de yerde de (taban −0,5) ≈1,3 m okunur; kadraj hedefini buna göre ver, önce bir kare dene.
- **Önden oturan figür ayakta gibi okunur**: 3/4 gövde (govdeYon ±40) + alçak kamera; ön plan (cüce sırası, masa, tezgâh) dizleri kapatsın.
- **Omuz üstü**: kamera ön plandaki kişinin tam arkasında olmasın; 35–40 cm yana ve 25 cm yukarı al, omuz yalnız kadraj kenarında kalsın (Meriç'in başı kadrajı kapatıyordu).
- **Kamera mobilyanın içinde olmasın**: yatak/masa kutularının içinden çekim beyaz ekran verir; kamerayı yerleştirmeden önce eşya ölçülerine bak.
- **Yerde yatan için yakın**: eğik kamera yorgan/yastık katmanının altında kalabilir; tam üstten (pitch −90) dar açı kullan.
- **Hareket üstünde kesme**: oturma/çökme gibi poz atlamaları geniş planda bulanık başlar, yakına hareketin ortasında kesilir.
- **Süre tavanı**: konuşma bölümün ~%80'i; kısaltma görsel çekim çıkarmakla değil satır arası boşluklarla olur (çekim çıkarınca süre değişmez, V.O. sürer).

- **Kamera yanındaki kişi kareyi karartır (B20 P2):** plan `kisiler` listesinde kadraj dışında ama kameranın yanında/arkasında duran biri (derinlik ~0) dev ölçekte çizilir; üstüne `kisiBlur` binince tüm kare siyaha döner. Motor artık derinliği 0,3 m'den küçük kişiyi eliyor (`sahne2d.tsx`); yine de görünmeyen kişiyi plan `kisiler` listesine koyma.

## B21 (22 Aralık 2026): yeni motorda eski oyuncular
- **Karakter çizimi değişmez.** Yeni motorda karakter = `b21/kopru` (eski rig'in SVG'si) + `b21/oyuncu.mjs`. Yeni kalite ışıktan, çevreden, kameradan ve hareketten gelir.
- **`lit(ciz,{ortam,L,kenar})`** (`b21/isik.mjs`): karakter kendi katmanında, şekline göre anahtar + kenar ışığı alır. Kenar ışığı `color-dodge`'dur: siyah konturu beyazlatmaz (ilk denemede çıkartma gibi durdu).
- Gece sahnesi tek renk maviye boğulmaz: soğuk ay + küçük sıcak lamba. Sıcak ışığın yarıçapı kısa tutulur, yoksa mavi oda pembeye kaçar.
- **Baş tek başına havada durmaz** (kullanıcı düzeltti): yakın planda omuz/gövde/kol kadraja girer (`ustGovde`).
- Tam çözünürlükte bak: 270 px kontak sayfası köşeli kumaşı, sosis parmağı, gri yüzü gizler.
