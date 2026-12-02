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

## 5. Uzuvlar, eşyalar, temas
- Kol omuza, el bileğe kopuksuz bağlanır. Kollar çaprazlanmaz (kol koruması açık).
- Kadraj kenarında uzuv yarım girmez: ya tam girer ya eklem hizasından kesilir.
- **El-nesne teması:** tutulan şeyin üstüne parmaklar kapanır. El nesnenin içinden geçmez, havada durmaz. Kâğıdı kenarından tutar, başparmak üstte.
- **Eşyalar yere ve masaya basar.** Sandalye bacakları zemine değer (salon: zemin y≈1610, sandalye `translate(x 80)`). Hiçbir eşya havada asılı kalmaz.
- Oturan karakterin kalçası, sandalyesi ve dizleri aynı perspektiftedir. Masada oturanların dizleri masanın üstünden görünmez (salon: oturan `y≈1985`).
- Büyük başlı çizgi oranları yüzünden yukarı kalkan kol yüzün üstünden geçmez; dışa açılır.

## 6. Karakter görünümü ve süreklilik
- **Ece (B13 sonrası):**
  - Sivilce YOK, ruj YOK. Yalnız fondöten verilir: `"mk": [[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]]`.
  - Saç açık ve dalgalı.
  - Evde `ece_badi_b13`, dışarıda `ece_crop_etek` (beyaz crop + siyah pileli mini etek). Seyirci onu güzel ve şık görmek istiyor.
- Gülmeyen sahnede "line" ağızlı duygular (`notr`, `yorgun`, `saskin`) hafif gülümseme verir. Yerine `soguk`, `supheli`, `uzgun`, `sok` kullanılır.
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
8. Altyazı yüzü kapatıyor mu, yazı telefonda okunur mu (≥44 px, ≥1,5 sn)?

Video ancak bu kontrolden sonra render edilir. Her düzeltmede video gönderilmez; kontak sayfası yeterlidir (kullanıcı kararı).
