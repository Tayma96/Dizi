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
