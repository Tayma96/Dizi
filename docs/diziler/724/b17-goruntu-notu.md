# B17 "Kaydırma" (724-18): görüntü yönetmeni notu (9 Aralık 2026)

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
