# B17 "Kaydırma" (724-18): görüntü yönetmeni notu (9 Aralık 2026)

## v2: kullanıcı düzeltmesi (9 Aralık 2026) — bu bölüm geçerli; aşağıdaki v1 notu tarihçedir
Kullanıcı: "Çok yapmacık olmuş, daha doğal olsun be, Samara'nın da telefonda sıkıştığı hiç anlaşılmıyor ki, alakasız olmuş oralar çok fazla, bi de Ece'ye çok fazla dönmüş kamera, o parmağını silme sahnesi de kötü onu kaldır anlaşılmıyor. TV'den düşme sahnesi de kötü. Teldeki halka da çok küçük."
Video: `bolumler/724-18.mp4` (70,0 sn, −14 LUFS). Sesler değişmedi (`public/voice/724-18-ses`). ElevenLabs kredisi harcanmadı.

- **Kurgu, ana anlatı telefon:** Ece'ye yalnız 6 kez kesiliyor: açılış (V_01-V_03), "Yeter be kadın!", "Lan!", "Hihi... Sürtük seni!", TV'yi fark etme (5a-5c) ve final. V_04 ile V_05 telefon planının üstünde ses olarak duyuluyor. Çekim sayısı 38'den 27'ye indi.
- **Doğallık:**
  - Ece'nin baş eğimi en çok 3-4°, öne atılması en çok 5°. Tepki önce gözde (gozSok, gozKis), sonra yüzde.
  - Tek göz kırpma, burundan nefes, kıkırdarken omuzlar ±1,2°.
  - "Lan!": gözler açılır (0-2 kare), baş geri (3-6), el telefondan çekilir (6-10).
- **Kaldırılanlar (kullanıcı isteği ya da okunmadığı için):**
  - parmağı silme;
  - dudak ısırma ara kesmesi, 2a tiksinme ve 2c "âşık" ara kesmeleri, "Ece donmuş" ara kesmesi, 4a "iki elle tutar" kesmesi;
  - üst kenarda asılı Samara, el silkeleme, kopan saç tutamı (`sacGer`), alt kenara takılan bacak (`bacakSik`);
  - çocuğun tepkisi, araba alarmı ve dörtlüler, hız çizgisi;
  - Ece'nin tezgâha kalçasıyla çarpması.
- **Sıkışma, tek fiziksel fikir (telefonun alt yarısı, kesmesiz tek plan, zoom 1,4-1,56):**
  - "Lan!"dan sonra el suya geri girer (sıçrama). Poz değişimi VHS yırtılmasının içinde olur ve Samara emekleyerek videonun alt kenarına atılıp iki eliyle kenarı kavrar.
  - Ece başparmağıyla kızın üstünden kaydırır. Video (ve kızın gövdesi) yukarı gider, eller ekranın alt kenarında kalır. İki video arasındaki dikiş kollarını ezer (koyu bant, iki yanda deri kabarması), kollar gerilip incelir, saç dikişin üstünden alttaki parlak dans videosuna sarkar.
  - Akış her seferinde lastik gibi biraz geri gelir. "Hıkk" ilk ezilmede, dört "Hıaa!" her biri daha sert. Parmak içerikle birlikte gider; kaydırma ve çekiş aynı hareket (neden-sonuç).
  - Bu planda altyazı telefonun altına iner (`altyazi: "alt"`), eller ve dikiş kapanmaz.
  - "Sürtük seni"den sonra başparmak yavaşça kalkar (sahte kaydırma). Samara parmağa bakar, irkilir, bırakır; akış onu yukarı süpürür. Dans videosu bir an oynar, sonra ekran kendiliğinden kararır ve yansımada TV açılır.
- **Halka (telefonda):** halka ekran genişliğinin %72'si (eskiden %30).
- **TV'den çıkış, yeniden (filmdeki gibi yavaş, baş aşağı):**
  - Eller ekrandan çıkıp alt kenara gelir, saç kenardan dökülür. Baş ve saç sarkar, omuzlar sırayla (sol, sağ) çıkar, gövde beline kadar çıkar ve kollar sarkar.
  - Çerçeve çatırdar, ağırlık öne kayar (0,45 sn), sonra serbest düşüş: baş aşağı, bacaklar TV'den çıkar ve yattığı yere doğru savrulur. Yüzüstü "pat" (ses + sarsıntı 0,32).
  - 0,95 sn sessizlik (ortam 0,1'e iner), sonra "Ahh, belimm!" ile eli beline gider.
  - Planlar: alçak açı (eller, baş) → yakın açı (omuzlar, bel) → tezgâhın arkasından geniş yan plan (TV ve döşeme aynı karede; tezgâh önünden döşeme görünmüyordu) → yandan alçak plan (yerde yüzüstü Samara, yanında Ece).
- **Yeni doğaçlamalar (v2):**
  - Samara alt kenara tutunur; dikişte ezilen kollar, saçı alttaki dans videosuna sarkar; akış lastik gibi geri gelir.
  - Sahte kaydırmada parmağa bakar, bırakır, akış onu süpürür; ekran kendiliğinden kararır.
  - Çerçeve çatırdayınca düşer. "Ahh, belimm!"den önce bir an tam sessizlik.
  - Ece TV'den çıkış sırasında yavaşça bir adım geri atar.
- **Motor (genel):** bkz. `docs/uretim-rehberi.md` "Telefon akışı ve ekrandan çıkan kız".
  - `KuyuSurKiz` + `sikis/sikisG/acG/agiz/sark`: dikişte sıkışma, iki kemikli kol, gerilme/incelme, dikiş ezilmesi.
  - `HalkaVideo.oran`.
  - `kuyuKizDugum`: baş aşağı çıkış (`cik` evreleri, `omuz`, sabit gövde boyu, düşüşte `yer`e savrulma).
  - Altyazı `altyazi: "alt"` artık taşan (`tasma`) vuruşta da çalışıyor.
- **Kontak kareleri (`dizi-studio/out/b18k/`):**
  - `v2b.jpg`, `v2c.jpg`: sıkışma; halka boyu ve çıkış.
  - `v2e.jpg` … `v2h.jpg`: düşüş ve yerde.
  - `v2i.jpg`: tüm bölüm.
  - `v2j.jpg`: açılış, ağız görünür.
- **Kalan riskler:**
  - Dikişteki gerilme, kolları en çok ~1,6 kat uzatıyor (kauçuk komedisi). Kullanıcı daha gerçekçi isterse `PEAK` değerleri düşürülür.
  - 5. sahne kasıtlı karanlık.
  - Düşüşte bacaklar kısa bir an TV düzleminin perspektif yaklaşımıyla çiziliyor; çok yakın alçak açıda cam kesmesi TV çerçevesinden birkaç piksel taşabiliyor. Bu yüzden plan uzak/uzun lensle kuruldu.

---

# v1 notu (tarihçe)

Üretici: `dizi-studio/tools/b18.py` (yalnız bu bölüme ait zaman çizelgesi ve çekim listesi). Ses türetici: `tools/b18_ses.py`.
Çıktı: `public/episodes/724-18.json` + `public/voice/724-18/manifest.json`. Video: `bolumler/724-18.mp4` (77,3 sn, −14 LUFS).
2D motor, 3D yok, ElevenLabs kredisi harcanmadı (replik sesleri hazırdı; efektler ücretsiz kütüphaneden türetildi).

## Ses-esnek zaman çizelgesi (koordinatör isteği)
- `REPLIK` sözlüğü: her replik (metin, tahmini süre, kim). Gerçek süre ve kelime zamanları `public/voice/724-18-ses/manifest.json`'dan okunur (`TAKE`); ses yoksa tahmin kullanılır.
- Olaylar (`T[...]`) birbirine ve repliklere görelidir: `at(r, t)` repliği yerleştirir; `ws(r, i)`, `we(r, i)` ve `ve(r)` kelime başı, kelime sonu ve replik sonudur. Ses değişirse bütün kurgu kendiliğinden kayar.
- Ağız (`konus`) ve altyazı aynı manifest kaynağından gelir. Replik vuruşu kesmeden kısaysa `tasma` alır: ses ve altyazı sonraki vuruşlara taşar.
- "Hıaa!" serisi için `biriktir` kullanılır: her "Hıaa!" kendi ses anında altyazıya eklenir.

## Doğaçlamalar (kullanıcı metni ve replikleri aynen korundu)
- **1. sahne:** Ece "Ooo, bu da iyi!" derken telefonu kameraya çevirir. Dudak ısırma (`mahcup`), saçı kulak arkasına alma.
- **Halka videosu akışta:** VHS videosu kesik kesik (7,5 kare/sn) ilerler, yaklaştıkça bozulur. Kız donunca saç durur, çimen sallanmaya devam eder.
- **"Tek göz" aşırı yakını:** saç aralanır, tek kanlı göz görünür (12 kare).
- **El çıkışı:**
  - El ekrandan kesik kesik çıkar (2-3 kare tutar, sonra atlar). Cam su yüzeyine döner, halkalar yayılır.
  - Ece'nin parmağını parmak parmak kavrar.
- **"Lan!" sonrası:** Ece parmağını kazağına siler (kostümde yelek yok, kazak kullanıldı).
- **El kenara takılır:** kaydırmayla el üst kenara çarpar ve sıkışır. Parmak uçları kızarır, el silkelenir, geri çekilir.
- **Sürünme:** Samara dirsekleri üstünde ekrana doğru sürünür. Saç aralanır, sıkılmış dişler görünür.
- **"Hıaa!" serisi:** her vuruşta omuz 3-4° öne atılır, kamera roll ±2°.
  - 2. kaydırma: saç tutamı üst kenardaki dikişe sıkışır, gerilip incelir, "pıt" diye kopar.
  - 3. kaydırma: bacak ekranın alt kenarına takılır, kenar baldırı ezer.
  - Çocuk videosu: çocuk asılı Samara'yı görür, gülüşü donar, kayarak çıkar.
  - Araba videosu: alarm ve dörtlüler yanar. Tek hız çizgisi burada kullanıldı (bölümde bir kez).
- **"Yeter... kaydırma... yeter!":** Samara elini ağzına götürür, bitkin.
- **"Sürtük seni":** Ece tek köşeden sırıtır (`alayci`) ve burundan kıkırdar.
  - Sahte kaydırmada Samara kolunu yüzüne siper eder.
  - Ece geri çekilir, ekran kararır.
  - Camda Ece'nin yüzü ve arkasındaki TV yansır. TV cızırtıyla açılır, sonra halka belirir.
- **Floresanlar:** altı tüp sırayla söner; uzaktakiler önce, Ece'nin tepesindeki en son.
- **TV'den su:** damla hızlanır, yerde gölcük oluşur, gölcükte TV yansır.
  - Ece önce gözünü kaydırır, sonra başını çevirir (göz, sonra baş), izi TV'ye kadar takip eder, yutkunur.
- **Çıkış:** Ece sırtı kameraya, geri geri tezgâha gider, kalçası çarpar.
  - Samara alçak açıda TV'den beline kadar çıkar ve yüzüstü düşer ("pat").
  - "Ahh, belimm!" derken titreyen eli beline gider.
- **Son (6b + 1,5 sn tutuş, merak yazısı yok):** Ece kameraya döner. Gülmesini bastırır, eli ağzında, omuzları sarsılır.

## Motor kazanımları (genel modüller; B15 ilkesi)
- `engine/telefonEl.tsx` (yeni): anatomik POV telefon elleri.
  - `IsaretEl`: kaydıran işaret parmağı. Temasta parmak bükülür, bilek eğilir; tırnak ve oje var.
  - `TutanEl`: telefonu tutan sol el, iki katman (arka parmaklar + önde başparmak).
  - `isaretGeom` hepsinin ortak geometrisidir. Kullanım: b12 `Telefon` içinde `p.elA`.
- `engine/el.tsx`:
  - `isaret` pozu eklendi.
  - `elParmakUcu(poz, i)` eklendi: parmak ucu koordinatı (temas noktası) için.
- `engine/telkiz2d.tsx`:
  - `KavraOn` ve `KavraArka` ölçekli yazıldı (gölge, silindir gölgelemesi, eklem kırışığı, ıslak parıltı).
  - `sacGer` yenilendi: dikişte sıkışık demet, altta yelpaze, ezik iz, ıslak tel parıltısı, `sacGerX`.
  - Yeni `bacakSik` [[T,g,ger]]: bacak ekranın alt kenarına takılır, kenar baldırı ezer, kaydırmada gerilir. `bacakSikX` ve `bacakSikS` ile konumlanır.
- `engine/kuyukiz2d.tsx`:
  - Göz ve çene artık saç kepinin ÜSTÜNDE çiziliyor. Eskiden kepin altında kalıyordu; `goz` hiç görünmüyordu.
  - `Sac.aralikX`: saç yarığı gözün hizasında açılır.
- `engine/Overlays.tsx`: altyazıda `biriktir`.
- `engine/Episode.tsx`: `tasma` vuruşta `ekle` altyazısı çift basılmıyor.
- `engine/Inserts16.tsx`: `telefonArka` artık `ten` alıyor. Kavrayan parmaklar telefonun sırtında, başparmak ucu öbür kenarda görünür; telefon havada asılı durmaz.
- Önceki oturumdan (aynı bölüm): `su2d` (gölcük, damla, TV yansıması), `akis2d` (akış videoları: kuyu VHS, çocuk, araba alarmı, hız), `halka2d`, `market724yan`, `cocuk724` kadrosu.

## El/kol denetimi ("ElTest ölçüsünde", kontak kareleri `dizi-studio/out/b18k/`)
- **(1) Ece'nin kaydıran işaret parmağı ve tutan eli:** `h1-h6.jpg`, `el2.jpg` (8,3 sn), `el3.jpg`, `eltest*.png`.
  - İşaret parmağının avucu, birleşik parmakları, başparmak kökü ve tırnağı doğru.
  - Temasta son boğum bükülüyor, kaydırmada bilek dönüyor.
  - Tutan elde parmaklar sağ kenarı sarıyor, başparmak solda; kol bilekten kopmuyor.
  - Yan planda (`telefonArka`) parmaklar telefonun sırtında: `el3.jpg`.
- **(2) Samara'nın kavrayışı:** `g1.jpg`, `el2.jpg` (28,9 sn).
  - Gri parmaklar Ece'nin parmağını bant bant sarıyor; içten geçen parmak yok.
  - Arka parmaklar parmağın arkasında, önde boğumlar ve kırık tırnaklar görünüyor.
  - "Lan!"da kavrayış açılıyor.
- **(3) TV'den çıkan kollar:** `el1.jpg` (70,4 sn), `b9.jpg`.
  - Omuz, dirsek ve bilek bağlı, eklemler yuvarlak kapaklı.
  - Eller TV'nin alt kenarına basıyor (şınav duruşu).
  - Düşüşten sonra yerdeki kolda dirsek bükük, el bele gidiyor (`el1.jpg`, 73,5 sn).

## Bu turda bulunup düzeltilenler
- **Eller ve kollar:**
  - Yan planda kol yüzün üstünden geçiyordu: telefon göğüs hizasına indirildi.
  - Telefon takvimin önünde asılı gibiydi: kavrayan parmaklar eklendi.
  - Sırt görünüşünde telefon sırtın üstünde çiziliyordu, kulakta telefon gibi okunuyordu: kollar yana alındı.
- **Mimik:**
  - Dudak ısırırken yüzde çizgiler çıkıyordu: `isirik` zombi ısırığıymış, yerine `mahcup` kondu.
  - Sırıtış "Glasgow gülüşü" oluyordu: rig'deki `sirit` B9'un kulaklara uzanan canavar gülüşüymüş, yerine `alayci` kondu.
- **Kadraj:**
  - "Tek göz"de göz görünmüyordu: motor hatası düzeltildi, kamera göze ayarlandı.
  - "Hıaa!" planlarında baş kadrajdan çıkıyordu: neden roll +3 idi.
  - TV'den çıkış uzak ve küçüktü: f 1000'den 1650-2100'e çıkarıldı, iki plana bölündü.
- **Okunurluk:** komşu videoya sarkan bacak asılı gövdenin arkasında okunmuyordu. Kullanıcı metnine ("saçı bacağı sıkışır") uygun olarak alt kenarda `bacakSik` ile yeniden kuruldu; sonuç planları sıkışma noktasına itiyor.

## Kalan riskler
- Toplam süre 77,3 sn (hedef ~72 sn); sesler sabit olduğu için kısaltılmadı.
- Asılı Samara (4c-4f) ekranın büyük kısmını kaplıyor. Çocuk videosundaki tepki yalnız kısmen görünüyor.
- 5. sahne kasıtlı olarak karanlık; telefonda parlaklık düşükse ayrıntı kaybolabilir.

# PARÇA 2 (dosyalar `724-18-p2*`, görüntü yönetmeni, 10 Aralık 2026)
Kullanıcı metni aynen uygulandı: Samara doğrulur, saçları yüzünün önünde, tek gözü açık, yavaşça Ece'ye yürür; Ece korkup 1-2 adım geri atar; Samara iyice yaklaşır; doruk: saç aralanır, tek göz kocaman açılır, ışık titrer, kameraya atılır, siyah. Komedi yok. Kullanıcı ara notu ("Çok gereksiz uzatmayalım, yoğun korku") üzerine 26,7 sn'ye sıkıştırıldı.

## Akış (12 plan, 26,7 sn)
1. **0-1,8** Ece'nin gülmesi söner (P1'in son planından devam). Arkada ıslak bir çıtırtı; önce gözler, sonra el ağızdan iner.
2. **1,8-3,7** Soldan geniş plan: yerde Samara, parmaklar tırmalar. Işık söner (4 kare tam karanlık), döner: Samara çömelmiş.
3. **3,7-7,6** Alçak açı: kesik kesik, eklem eklem doğrulma (8 sıçrama, her birinde çıtırtı). Saç aralığından tek göz.
4. **7,6-9,5** Samara'nın bakışından Ece: solgun, yutkunur, çene titrer.
5. **9,5-11,8** Ece'nin omzu üstü: Samara yere tam basmadan yürür, ıslak izler bırakır.
6. **11,8-14,2** Samara'nın bakışı ilerler. Ece iki adım geri atar, sırtı tezgâha çarpar, omzunun üstünden kaçış arar.
7. **14,2-15,25** Omuz üstü: Samara daha yakında (kesme arasında atladı).
8. **15,25-15,95** TAM KARANLIK + TAM SESSİZLİK.
9. **15,95-17,45** Işık döner: Ece orta planda, gözleri dolu, nefesini tutar.
10. **17,45-18,85** Omuz üstü: Samara dibinde, başını yatırır.
11. **18,85-21,35** AŞIRI YAKIN: saç ortadan yarılır, kapalıya yakın kanlı tek göz.
12. **21,35-22,45** Ters açı: Ece'nin dehşeti (göz bebekleri küçülür, nefes kesilir, çene titrer).
13. **22,45-25,0** Göz: kapak yavaşça sonuna kadar açılır, kırpmaz, kamera yavaşça iter. Işık titrer, sonra kısa tam sessizlik.
14. **25,0-25,17** Kameraya atılış: 4 kare büyüyen, bulanan göz + vuruş.
15. **25,17-26,7** Siyah, karanlıkta tek damla.

## Doğaçlamalar [D]
- [D] P1'in son planından tek çekimde devam: Ece'nin bastırılan gülüşü bir çıtırtıyla söner (göz önce, gülüş sonra, el en son).
- [D] Yerde tırmalayan parmaklar; 4 karelik ışık sönmesi; ışık dönünce Samara çömelmiş (görmediğimiz hareket).
- [D] Doğrulma kesik kesik: tutar, 3 kare içinde sıçrar; her sıçramada eklem ters kırılır (omuz asimetrisi, gövde dönmesi), baş savrulur, gerçek eklem çıtırtısı duyulur; en sonda boyun çıtırtısı.
- [D] Yürüyüş: parmak ucunda, topuklar kalkık, yere tam basmadan. Her adım ıslak ayak izi bırakır, izler zamanla kurur. Her adımın sesi ayrı ıslak çıplak ayak kaydı.
- [D] Gölgesi yanlış yöne düşer (ışığa ters değil, Ece'ye doğru uzanır).
- [D] Kesmeden kesmeye atlama: her omuz üstü planda Samara daha yakın, aradaki yürüyüş hiç görünmez.
- [D] Ece'nin sırtı tezgâha çarpar, eli kenarı arar, göz omzunun üstünden kaçış arar, kaçış yok.
- [D] Tam karanlık + tam sessizlik (0,7 sn); ışık dönünce Ece'nin sert nefes çekişi.
- [D] Doruk ayrı bir aşırı yakın çizim: ıslak, tel tel saç perdesi; ortadan dikey yarık; solgun mavimsi ten şeridi; kanlı damarlı, küçük irisli tek göz; kapak yavaşça açılır, kırpmaz; iris önce yana bakar, sonra kameraya kilitlenir; saç uçlarından damla düşer; arkadaki floresandan kenar ışığı; arka plan sığ alan derinliğinde bulanık raflar.
- [D] Doruktan hemen önce ters açı: Ece'nin göz bebekleri küçülür, nefesi kesilir, başı geri çekilir.
- [D] Atılıştan önce her ses (damla dahil) susar; atılış tek vuruş + kısa savrulma sesi, sonra siyah. Karanlıkta tek damla. Merak yazısı yok (kullanıcı kararı).
- [D] Ses: Samara sessiz. Ece'nin nefes, yutkunma ve titrek nefesleri eldeki kayıtlardan (yeni kredi yok). Uğultu S5'ten doruğa yükselir, karanlıkta kesilir, sessizlikte tamamen susar.

## Motor (genel modül, B15 ilkesi)
- `engine/kuyukiz2d.tsx` `ayak` pozu: `kalk`, `kir`, `sirt`, `parmakUcu`, `gozS`, `sacAc`, `boyun`.
- `engine/halka2d.tsx` `kuyuAyakta`: yürüyüş, yön, ıslak iz, yanlış gölge, POV ayıklama, kamera yüksekliğinde düzlem.
- `engine/kuyuyakin2d.tsx` `KuyuYuzYakin` (yeni) + Inserts18 `p.kuyuYakin`: aşırı yakın yüz, yarık, göz, atılış.
- Inserts18: tezgâh üstünden omuz üstü planda derinlik sırası (`zW`).
- Rig + Inserts16: sırttan görünüşte öndeki kollar ve eşya gövdenin arkasında kalır (göğüsteki telefon sırtta görünmüyor).
- `tools/b18_p2.py` `ots()`: iki başı ayıran omuz üstü kamera çözücüsü (motorun izdüşümü).

## Ses
- Damla: "bik bik" sentetik damla P1 ve P2'de değiştirildi. Yeni damla `ses/b17/gdamla0-3`, hesaptaki ElevenLabs damla efektinin (`efekt/el_damla.mp3`) gerçekçi türevleri (dilim, perde, oda yankısı, normalize). Gerçek CC0 kayıt (BigSoundBank) için alan adı ortam izin listesine eklendi, ama indirme isteği otomatik izin denetiminde reddedildi; gerçek CC0 kayıt için kullanıcı izni ve ses numarası gerekir.
- **ElevenLabs: 0 kredi harcandı.**
- Ortam: çıtırtıdan sonra 0,08 göreli (mutlak ≈0,004), karanlıkta ve doruğa doğru 0.

## Kontrol kareleri
`dizi-studio/out/b18k/p2m.jpg` (tüm parça), `p2n.jpg` (doruk, büyük), `p2o.jpg` (karanlık anları + düzeltilmiş göz), `p2l.jpg` (omuz üstü planlar).

## Kalan riskler
- S8'de (Samara'nın bakışı, orta plan) tezgâhın kırmızı kenarı sol altta büyük bir leke gibi.
- S2'de yerdeki Samara'nın saçı P1'deki gibi dağınık; P1 sürekliliği için korundu.
- Gözyaşı (`tears`) çizimi mavi çizgi; 0,32'ye kısıldı ama hâlâ çizgisel.

# PARÇA 2 v2 (10 Aralık 2026): kullanıcı düzeltmesi, baştan kuruldu (geçerli; yukarıdaki P2 notu tarihçe)
Kullanıcı: "Ece neden 16. Bölümdeki Ece değil? … tepkiler, duygular, hisler … animasyonlar yok, hareketler tuhaf, her şeyiyle aşırı baştan savma." Ek not: "Ağız senkronlarını ve yüz ifadelerini unutma, çok abartı yüz ifadeleri de olmasın."
İçerik aynen korundu: kullanıcı metni ve doruk seçeneği 2. Süre 27,4 sn, 15 plan, her 2-3 sn'de bir korku vuruşu, komedi yok.

## Ece (P1 + P2)
- `ece_sivil` yerine B16'daki `ece_crop_etek` kullanıldı; `lookEk` B16 ile birebir (gozAltiYok, allikK 0.6, temizGovde), saç ve makyaj aynı.
- P1'deki POV kolu çıplak tenli (`OnKol kol="ten"`), oje kaldırıldı (B16'da yoktu). Çıplak kolda belde duran el tuhaf göründüğü için işaret eden el telefonun üstüne alındı.

## Düzeltilen sorunlar
- **Ece hüzünlü görünüyordu.** Yeni ölçülü korku ifadesi eklendi:
  - kaşların iç uçları kalkık ve çatık, kemer düz;
  - gözler biraz fazla açık, irisin üstünde ince göz akı, bebek küçük;
  - dudaklar hafif aralık ve gergin.
  - Doruktaki `dehsetGercek` ağzı da küçük tutuldu: yalnız üst diş kenarı görünür, kocaman ağız yok.
- **Donuk pozlar.** Her planda şunlar var: kesik nefes (`nefesKesik`), baş ve gövde titremesi (`titre`), kalkık omuz (`omuzKalk`). Duygu değişimleri 0,35 sn harmanla geçiyor.
- **Mavi çizgi gözyaşı.** Yerine `yasGercek` geldi: kapakta ıslak parıltı, yaş arttıkça yanakta ince parlak iz.
- **Samara Ece'nin arkasında küçüktü.**
  - Omuz üstü planlar `hareket.yan_ots()` ile kuruldu: Ece kadraj kenarında, Samara kadrajın en az 1/3'ü ve her kesmede daha yakın.
  - Aradaki mesafe 0,5 m'nin altına inince plan Ece'nin POV'una geçiyor.
- **Tezgâhın kırmızı kenarı leke gibi okunuyordu.** S6 ve S8'de kamera yüksekliği artırıldı, kenar kadraj dışına çıktı.
- **Pozdan poza atlama.**
  - Samara'nın kalkışı kesik ama ara pozlu: hazırlık çöküşü, 0,17 sn geçiş, aşma, yerleşme.
  - Yürüyüşü gerçek adımlı: ağırlık aktarımı, sarkık ve ters salınan kollar, dizin itip kaldırdığı gecelik, adımlar arasında duraksama.
  - Ece'nin geri adımları gerçek yürüyüş.

## Doğaçlamalar [D]
- [D] Çatlama sesine tepki gözlerden başlıyor: gülme → gülümseme → nötr → korku. Önce gözler açılıyor, sonra ağız, en son el ağızdan iniyor.
- [D] 3b: kalkışın sonunda saç arasından tek gözün yakın planı.
- [D] 5b: yer hizasında ayak inserti. Çıplak, ıslak ayaklar parmak ucunda adım adım geliyor, arkalarında ıslak izler parlıyor.
- [D] Sırt tezgâha çarpınca gövde sarsılıyor, kesik bir soluk alıyor, sağ el arkadan tezgâhı kavrıyor, omzunun üstünden kaçış arıyor, sonra geri dönüyor.
- [D] Işık dönünce Ece'nin gözleri doluyor, nefesini tutuyor, dudağı titriyor.
- [D] S9'da kamera Ece'nin gözü: Samara dibinde, başını yatırıyor.
- [D] S11 ters açı (Samara'nın gözünden):
  - Ece doğrudan kameraya bakıyor, telefonu göğsüne bastırıyor, sağ eli arkada tezgâhta;
  - korku dehşete dönüyor, gözyaşları yanağa iniyor;
  - dorukta göz kırpmıyor.
- [D] "Ahh, belimm!" (P1): Samara'nın yüzü saçın altında olduğu için inleme sırtına geçiyor; her hecede gövde kabarıyor (manifest ağız işaretlerinden).

## Motor (genel modül)
- **Rig (`face.tsx`):**
  - Yeni ifadeler: `korkuGercek`, `dehsetGercek`.
  - Yüz parametreleri: `sklera`, `kasDuz`, `kasIc`, `alin`, `gergin`.
  - Yeni ağızlar: `korku`, `korkuKapali`.
  - Harmanlama için `yuzKaristir`.
- **Rig (`Character.tsx`, pose alanları):** `duyguOnce/duyguK`, `nefesKesik`, `titre`, `omuzKalk`, `yasGercek`. Ayrıca alın kırışığı ve boyun kirişleri.
- **Inserts16 `karakter()`:** `duyguGecis`, `titre`, `nefesKesik`, `omuzKalk`, `yasGercek`.
- **`Sheets.tsx`:** Duygular sayfasına `duygular` (seçim) ve `buyuk` parametreleri.
- **`telefonEl.tsx`:** `OnKol kol="ten"` (çıplak önkol).
- **`kuyukiz2d.tsx`:**
  - `yurK`: gerçek yürüyüş.
  - Gecelik altında baldırlar.
  - Anatomik ayaklar: bilek kemiği, beş parmak.
  - `Yat` pozunda `agiz`: konuşma gövdeye geçer.
- **`halka2d.tsx`:** `yurK`, `adim` türevinden otomatik geliyor; `yat` pozu `agiz` alıyor.
- **`tools/hareket.py`:** `yan_ots()` (omuz üstü çözücü).

## Kontrol kareleri (`dizi-studio/out/b18k2/`)
- `duygu2.png`, `duygu3c.png`: Duygular sayfası.
- `p1a.jpg`, `p1b.jpg`: P1, yeni Ece.
- `p1agiz.jpg`: P1 ağız senkronu, 0,1 sn ardışık; V_06, P_04, P_05, B_01.
- `p2a–p2g.jpg`: P2 plan denetimleri.
- `p2yog.jpg`, `p2yog2.jpg`: her plandan 7 ardışık kare, 0,1 sn arayla.

## Kalan riskler
- Ece'nin sol kaşı B16'daki gibi kahkülün altında kalıyor; korku en çok sağ kaş ve gözlerden okunuyor.
- Samara'nın yüzü kurgu gereği her zaman saçın altında; ağız senkronu yalnız TV'den çıkış planında (P_04) görünür.

## Ses (P2 v2 + P1 denetimi; kullanıcı: "Sürekli tekrar eden seslerden de kaçın")
- **ElevenLabs:** 0 kredi.
- **Damlalar (P2):**
  - Eskiden 1,25 sn'de bir, metronom gibi çalıyordu. Şimdi aralık tohumlu rastgele, 1,7–4,2 sn.
  - Varyant rastgele seçiliyor ve aynısı arka arkaya gelmiyor.
  - Ses 0,22–0,32 arasında, perde 0,9–1,1 arasında değişiyor.
  - Sessizlik anlarında damla yok.
  - Görüntüdeki damlalar ses zamanlarıyla aynı listeden geliyor.
- **Nefes yatağı (P2):**
  - Eskiden 4 sn'lik kayıt 8 sn'ye yayılıyordu. Şimdi üç ayrı dilim/kayıt var: ilk korku nefesi, geri adımda korku soluğu, çarpmadan sonra farklı dilim + perde.
  - Ayak insertinde nefes tutuluyor (sessizlik).
  - Nefes tutma ve titrek nefes tekrarlarında dilim ve perde farklı.
- **Eklem çıtırtıları, ıslak adımlar, floresan tıkırtıları:** her biri farklı perde ve ses düzeyinde.
- **P1:**
  - Hızlanan damla dizisine ±0,05 sn düzensizlik verildi; varyant rastgele seçiliyor, arka arkaya aynısı gelmiyor; perde ve ses değişiyor.
  - Floresan sönmeleri, TV parazitleri (dilim + perde), kalp atışları, ıslak sürtünme, çıt ve lastik sesleri varyasyonlu.
- **Ortam:** 0,045, kısık. Kayıt 52 sn. P1 70 sn olduğu için kayıt 52 sn'de bir kez başa sarıyor; o an zarfın 0,35'e indiği yerde.
- **Motor:**
  - sfx'e `perde` alanı eklendi (Remotion `toneFrequency`, render'da).
  - `tools/render.sh` yerel headless shell'i kullanıyor; ağ kısıtlı ortamda Remotion tarayıcı indiremiyordu.
- **Ağız senkronu (P1):** `p1agiz.jpg` ile kontrol edildi.
  - V_06 ve P_05: manifest işaretleriyle açılıp kapanıyor.
  - P_04: Samara'nın yüzü saçın altında, ağız görünmüyor.
  - B_01: yüz saçın altında; inleme sırta geçiyor.
  - P2'de Ece konuşmuyor: ağzı nefesle hafif aralık, çarpmada kısa soluk, dorukta yarı açık.

## Önizleme
`bolumler/724-18-p2-onizleme.mp4` (düşük çözünürlük, 0,33). Tam render ve P1'in yeniden render'ı 10 Aralık 2026'da alındı (aşağıda P3 ve birleştirme).
- **Önizleme ölçümünde bulunup düzeltilen sorunlar:**
  - 10 sn'lik uğultu kaydı 15 sn'ye yayılmıştı; kayıt S10'da bitiyor, dorukta 2,5 sn istenmeyen tam sessizlik kalıyordu. Uğultu iki dilime bölündü, ikinci dilim farklı perdede.
  - Floresan tıkırtılarının kuyruğu tam sessizliğe taşıyordu. Tıkırtılar kısaltıldı.
  - Ölçüm sonucu: SONUK ve SESSIZ anlarında −91 dB (tam sessizlik); doruk boyunca −31…−37 dB gerilim yatağı.

## P3: "Kasa" (10 Aralık 2026, görüntü yönetmeni)
Kullanıcı metni aynen: kasada alışveriş anı; Ece kasada, Samara tezgâhın karşısında, ikisi de donuk ses tonuyla (B13'teki "napıyon mal" deadpan'i gibi; kimse dans etmiyor). Replikler K_01–K_06 hazır seslerle (yeni kredi harcanmadı). Üreteç `dizi-studio/tools/b18_p3.py` → `public/episodes/724-18-p3.json`; 21,65 sn, 8 çekim, 12 vuruş.

**Çekimler:**
| # | Zaman (sn) | Plan | Amaç |
|---|---|---|---|
| S1 | 0–2,61 | İki kişi, müşteri tarafının doğusundan (Samara solda, Ece sağda), sabit, çok yavaş itme | P2'nin siyahından sert kesme: işlemin ortasına "BİP" ile girilir |
| S2 | 2,61–8,72 | Samara'nın omzu üstünden Ece, yavaş itme | "Evet 1 koli…", "Yaşın tutuyo mu…" süzme |
| S3 | 8,72–10,32 | Samara tekli, orta-yakın | "150" |
| S4 | 10,32–12,38 | Ece (S2 ekseni, biraz daha yakın) | Tek yavaş kırpma, "yarasınn, şifa olsun" |
| S5 | 12,38–13,55 | Geniş, yandan (180° çizgisi korunur) | Ece sırtı dönük dolaptan paketi alır; önde ıslak Samara |
| S6 | 13,55–16,2 | Ece | Okutur (BİP 2, kasa ekranı ₺314,90), katlı poşet, "poşet veriyim mi?" |
| S7 | 16,2–17,72 | Samara tekli | "olur" + küçük baş onayı |
| S8 | 17,72–21,65 | Omuz üstü (S2 ekseni, geniş) | Poşet silkelenir, paket girer, Samara'nın gri ıslak eli poşeti alır, Ece telefona döner |

**[D] doğaçlamalar (görsel/ses/sözsüz; replik eklenmedi):**
- [D] Açılış işlemin ortasında: koliye barkod okuyucu "BİP" (kırmızı ışın + kolinin önünde tarama çizgisi); "Evet" duyulmayan bir "başka?"ya cevap gibi düşer.
- [D] Ece sakız çiğner (yanak + çok kısık çiğneme sesi). Konuşurken durur; "150"den sonra tek yavaş göz kırpışı boyunca çiğneme de durur, sonra devam eder. Kaş kıpırdamaz.
- [D] "parlament"te Ece'nin gözleri arkadaki sigara dolabına kayar (baş gelmez), geri döner.
- [D] "Yaşın tutuyo mu?"da gözler aşağı iner, yukarı çıkar (süzme); "Yaşın kaç?" düz bakış.
- [D] "şifa"da önce göz, sonra baş dolaba döner. Geniş planda Ece sırtı dönük, dolaptan paketi çeker (cam kapak tıkırtısı + paket kayma sesi).
- [D] Sigara paketi markasız düz paket, "SİGARA ÖLDÜRÜR" (gerçek marka çizilmedi).
- [D] Kasa müşteri ekranı: ₺189,90 → ikinci BİP'te ₺314,90.
- [D] Kağıt havlu kolisi (12'li, "KAĞIT HAVLU" bandı) tezgâhta.
- [D] Samara: saçı ıslak ve yüzünün önünde; yalnız konuşurken saç aralanır, solgun çene ve morumsu dudak görünür. Nefes alır, baş çok yavaş ve küçük eğim değiştirir; "Olur"da tek küçük onay.
- [D] Reyondan tezgâha yarı kurumuş ıslak ayak izleri; saçından düzensiz aralıklarla yere damla (tohumlu, varyant arka arkaya tekrar etmez, repliklerin üstüne binmez).
- [D] Poşet: katlı poşet çekilir, silkelenip açılır (naylon sesi), paket içine düşer, Ece uzatır; kadrajın sol önünden Samara'nın gri, ıslak, uzun parmaklı eli gelip poşeti alır ve çekilir.
- [D] Ece işlem biter bitmez telefonuna döner, iki başparmak kaydırmasıyla biter ("Kaydırma"ya dönüş; ışık telefonla hafif soğur).
- [D] Işık yüksek anahtar (komedi): bütün floresanlar yine yanık, TV normal gece yayınında, saat 03:00. Korku P2'de kaldı; burada gerilim yalnız seyircinin bildiğinde.
- [D] Ortam: market gece ortam sesi 0,045 (kısık), sabit.

**Motor (genel, bölüme özel değil):** `engine/esyaKasa.tsx` (barkod okuyucu, sigara paketi, poşet halleri, kağıt havlu kolisi, barkod tarama çizgisi), `p.ekranKol` (kadraj kenarından uzanan anatomik el), `p.kasaEkran` (yazar kasa müşteri ekranı), KuyuKiz `ayak` pozuna `nefes`/`agiz`/`dis` geçişi, Inserts16 `esyaAciL/R`, `hareket.yan_el_ekran()`. Rehberlere işlendi (`docs/uretim-rehberi.md` "Kasa alışverişi eşyaları", `docs/goruntu-kalite-rehberi.md` §19 "B17 P3").

**Denetimde bulunup düzeltilenler:**
- Ses manifest anahtarı yanlıştı (`k_NN`; olması gereken `k3_NN`): sesler çalmıyor, zaman çizelgesi 1,6 sn kısa kalıyordu.
- Ece'nin `konus`u eksikti: ağzı kapalı "konuşuyordu". Eklendi; K_02, K_04, K_05 0,1 sn arayla yüz kırpıntısıyla kontrol edildi (`out/b18k3/dudak2_kirp.jpg`). Samara'nın çenesi/dudağı K_03 ve K_06'da açılıp kapanıyor.
- Sol/sağ el karışıktı ve dinlenen eller −505 bandındaydı: kollar X gibi çaprazlanıyordu. Eller yer değiştirdi, dinlenme tezgâh hizasına (−470), tutma göğüse (−560…−590) indi.
- Omuz üstü planlarda öndeki karakter dev siyah saç kütlesi / dev el olarak kadrajı kapatıyordu; kameralar yeniden kuruldu, tekli planlarda öndeki Ece `gizle` ile çizilmiyor.
- Geniş planda Samara Ece'yi örtüyordu; kamera 180° çizgisinin aynı yanında yana alındı.
- Uzuv denetimi (`--denetim`): 87 kare, sorun yok.
