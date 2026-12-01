# 7/24 Bölüm 11 · Parça 1: senarist yardımcısı notları (görüntü yönetmenine)

Dosyalar: `724-12-p1` · betik `dizi-studio/tools/b12_p1.py` · bileşen `dizi-studio/src/studio/engine/b12.tsx`
Kullanıcı metni AYNEN korunur (`bolumler.md` "Bölüm 11, Parça 1"). Replikler seslendirildi, değişmez:
A1 "Eceee!" (2.4–3.6) · A2 "Ece kızım! Eceee! Ne oldu?!" (7.4–11.1) · A3 "Alo, 112! Kızım bayıldı... Yardım edin!" (14.2–19.2) · P1 "Nabız var, oksijen veriyorum." (23.6–25.6).
Kredi: 1000 tavanı, 204 harcandı, en fazla ~796 kaldı. Aşağıdaki seslerin çoğu ücretsiz sentez ya da mevcut kütüphaneden.

Kurallar (her öneride gözetildi): hikâyeyi değiştiren yeni olay ya da replik yok. Önceki bölümlerin replik ve sahne fikirleri tekrar edilmez. Anime efekti yok. Herkes ~4 sn'de bir göz kırpar (baygın Ece hariç). 4 sn'den uzun ölü sessizlik olmaz. Kollar V biçiminde, dirsekler içe. Yakın çekimde el ağzın önüne gelmez. Gözler canlı.
"[ONAY]" ile işaretli öneriler hikâyeye dokunabilir; kullanıcı onaylamadan uygulanmaz.

---

## 0. Genel değerlendirme

İskelet doğru kurulmuş. 0.4 sn'deki çığlık, B10,5'in son anını öbür odadan duyuruyor. İzleyici çığlığın nedenini (aynadaki Mert) biliyor, anne bilmiyor. Bu, parçanın en güçlü dramatik ironisi.
Üç zayıf nokta var:
1. 6.4 sn'de "Ece yaşıyor mu?" sorusu açılıyor ama görüntü bu soruyu bilinçli olarak taşımıyor.
2. 14.7–19.6 arası oda çekimi aynı ölçekte, 5 sn boyunca durağan kalıyor.
3. Son 4 sn (26–30) yeni bir soru açmadan kararıyor, yani cliffhanger zayıf.

En büyük fırsat odadaki paralar. Anne, Ece'nin "bok gibi parayla" eve geldiğini sanıyor (B10,5 P1). Şimdi ise odası nakit dolu ve anne bunu fark etmiyor. Bu, Hitchcock'un bombası (`arastirma.md` §3a).

**Değer değişimi (McKee, §3a):**
- Salon: huzur (+) → panik (−).
- Oda: umut (−) → daha kötü (−−, cevap yok) → eylem (anne aktif, 112'yi arıyor).
- Ambulans: (−) → "Nabız var" (+) → kapanışta yeniden (−) (önerilen cliffhanger).

## 1. Motor özeti (uygulanabilirlik için)

- `b12_acil` tek bileşen. Görünümler `kurgu` ile değişir: salon (0–4.2), oda (4.2–11.8), telefon (11.8–14.7), oda (14.7–19.6), ambDis (19.6–22.4), ambIc (22.4–30).
- Kamera ayarı `cam[görünüm] = [[t,cx,cy,z]]`. Ek kamera parametreleri: `titre` (el kamerası), `roll` (yalnız ambIc), `sars` (sarsıntı), `soguk` (odada mavi multiply), `karart`.
- Karakter anahtarları (`Inserts16.tsx` karakter()):
  - Hareket ve beden: `yer`, `bak [lx,ly,yaw]`, `duygu`, `goz` (kapalılık), `gozSok`, `tilt`, `egil`, `ezil`, `yuru`, `otur`, `diz` (0..2), `nefes`, `omuzDus`, `yutkun`.
  - Yüz: `solgun`, `tears`, `parilti`, `gozKis`, `kirpmaz`.
  - Kollar ve eller: `elL/elR` (IK, `elGoreli` ile karaktere göre), `elPozL/R` (acik, tut, isaret, **iki**, …), `tutL/R`.
  - Konuşma ve diğer: `konus`, `agzi` (sessiz ağız), `oksijen`, `mk` (makyaj).
  - `yay:1` hazırlık ve aşma eğrisi verir.
- Oda: `OdaGorunum` (`b11ev.tsx`). İçinde aynalı masa, ayna ampulleri, balyalar, sarı market kazaklı sandalye, yatak, yorgan, yorganda ve yerde banknotlar, peri ışıkları, pencere (alacakaranlık), komodinde "18:0x" saati, sağda salona açılan kapı, ışık kaması ve `golge` var.
- Salon: `Ev724SalonBG/FG`. Duvar saati şu an **~4'ü** gösteriyor. Sofrada set kaynaklı iki çay bardağı var, b12 ayrıca tabak ve çorba ekliyor.
- Mevcut ses dosyaları:

| Dosya | Süre |
|---|---|
| `b11_ciglik` | 1.88 sn (0.4'te başlıyor, 2.28'de bitiyor) |
| `b12_ekg` | 12.0 sn |
| `b12e_siren` | 5.0 sn |
| `b12e_oksijen` | 4.0 sn |

- Kullanılabilir kütüphane sesleri: `el_terlik_surume`, `el_damla`, `fincan_tikirti`, `el_tabak_tak`, `el_kagit`, `el_para_sayma`, `el_kumas_dus`, `hickirik`, `nefes_kesilme`, `el_nefes_tutma`, `telefon_titresim`, `el_araba_ici`, `ortam/hastane`, `esya_dusme`.

---

## 2. Öncelikli 3 öneri (en büyük etki)

### Ö1. "Yaşıyor mu?" açık döngüsünü bilinçli kur, "Nabız var" ile kapat, ardından nefesi göster (6.4 → 25.6)
- **Sorun:** Ece odada da ambulansta da sadece "gözü kapalı". İzleyicinin "öldü mü?" sorusu kendiliğinden açılıyor ama görüntü bunu taşımıyor. Ambulansta ise `nefes 1.6` en baştan var, bu yüzden "Nabız var" bir şey ödemiyor.
- **Öneri:**
  - Odada (4.2–19.6) Ece'nin göğsü neredeyse kıpırtısız olsun: `nefes` ~0.15. Çene gevşek, dudaklar hafif aralık.
  - 7.3'te anne başını kaldırınca baş ağır ağır geri düşsün, sonra dizine otursun: `yat` −90 → −72 → −78 ile küçük bir sarkma.
  - Ambulansta 22.4–25.0 arası nefes yine çok sığ kalsın.
  - Maske takıldıktan sonra (25.1) ilk görünür nefes gelsin: maske içinde buğu belirsin (0.3 sn'de açılıp 0.8 sn'de sönsün), ~3.5 sn arayla tekrar etsin. Göğüs `nefes` 0.15 → 1.0'a çıksın.
- **Beklenen etki:** 6.4'te açılan soru 23.6'da sözle, 25.1'de görüntüyle kapanır. Kapanış izleyiciye rahatlama verir ve bu rahatlama, son 4 sn'de yeniden bozulacak gerilim için zemin olur (`arastirma.md` §1b: her 15–30 sn yeni bilgi).
- **Nasıl:** `ECE_O.nefes [[0,0.15]]`; `ECE_A.nefes [[0,0.15],[25.1,0.15],[25.6,1.0]]`. Maske buğusu için `oksijen` çizimine ikinci bir değer eklenmeli (ör. `oksijenBugu` 0..1, nefes fazına bağlı). Bu küçük bir rig eki.

### Ö2. Bomba: anne nakit dolu odada, ama paraları görmüyor (14.7–19.6 kamerasını tersine çevir)
- **Sorun:** 14.7–19.6 aynı oda ölçeğinde (1.6 → 1.75) 5 sn'lik yavaş itme yapıyor. Önceki oda çekimi de 1.45–1.65 ölçeğindeydi, yani ölçek tekrarı var. Odadaki paralar kadrajda neredeyse hiç anlam taşımıyor.
- **Öneri:**
  - "Alo, 112!" (14.2–15.2), panik doruğu: annenin yüzü orta-yakın (z ~1.9). Bu duygu doruğu olduğu için yakın çekim kuralına uygun.
  - "Kızım bayıldı..." (15.5–17.5): kamera yavaşça geri çekilsin (dolly-out).
  - "Yardım edin!" (~18.2–19.2): geniş plan (z ~1.05–1.1). Anne kadrajda küçük, diz çökmüş, kucağında Ece. Çevresinde yerdeki banknotlar, yorgandaki paralar, masadaki 2–3 balya görünsün.
  - Anne paralara bir kez bile bakmasın. Bakışı Ece'de ve boşlukta kalsın.
- **Neden:** "Yardım edin!" büyük ve boş bir odaya söylenince çaresizlik okunur. Aynı kare, izleyiciye annenin bilmediğini gösterir: kızının odası nakitle dolu. Bu, sonraki parçalar için "anne paraları görünce ne olacak?" kurulumu. Ödemesini kullanıcı belirler. B10,5 P1'deki "bok gibi para" çatışması da dolaylı olarak beslenir (alıntı yok, yalnız görüntü).
- **Nasıl:** `ODA` kamera anahtarları: `[14.7, 640,1440,1.9]`, `[15.6, 640,1450,1.85]`, `[18.0, 600,1400,1.15]`, `[19.6, 590,1390,1.08]`. Yumuşak `sstep` zaten var. Geri çekilme hızı "Yardım" kelimesiyle birlikte dursun. Yerdeki banknot katmanı (y ~1760) ve masadaki balyalar kadraja girmeli; render'dan önce kare kontrolü yapılsın.

### Ö3. Cliffhanger: rahatlamadan sonra yeni soru (26.2–30)
- **Sorun:** 26.2'den sonra kamera Ece'nin yüzüne iterek kararıyor ama yeni bir soru açılmıyor. Parça kapanışının "çözümsüz bir soru" ile bitmesi gerekiyor (`arastirma.md` §1b, §2b).
- **Öneri (A, hikâyeyi değiştirmez):** Maskenin altında Ece'nin göz kapakları seğirsin. Kapaklar kapalıyken küçük titremeler (`goz` 1 → 0.93 → 1, 3–4 kez, düzensiz), kaşlar çok hafif çatılsın. Aynı anda EKG bip sesi hızlansın (~60 → ~110 vuruş/dk, 27.5–29.8). Monitörün yeşil yansıması yüzünde hızlanan atımla yanıp sönsün. Bir sokak lambası ışık bandı tam bu anda yüzünden geçsin. Siyaha kesiş bir bipin ortasında olsun; bip, siyahın içinde yarım kalsın.
- **Neden:** İzleyici Ece'nin ne gördüğünü biliyor (Mert). Bilinci kapalıyken yaşadığı korkuyu ima etmek dramatik ironiyle çalışır, yeni olay eklemez, "ne görüyor / uyanınca ne anlatacak?" sorusunu açık bırakır. Değer (+)'dan (−)'ye döner. "Çözümden bir vuruş önce kes" (§2b).
- **Nasıl:**
  - Monitör son karede kadraj dışında kalıyor. Bu yüzden atım, yüzdeki yeşil ışıkla (`ellipse #4aff7a` opaklığı atım fazına bağlı) ve sesle taşınır.
  - EKG sesi için kütüphane dosyası yerine 22.4–30 arasında sentez bip dizisi kullanılsın: ~1 kHz, 70 ms. Aralıklar 0.95 sn'den 0.55 sn'ye iner. Ücretsiz (`ses_kutuphanesi.py` ya da numpy).
  - Görseldeki EKG fazı aynı zaman listesinden üretilmeli (bkz. §4 ses senkron notu).
  - Kamera son anahtarı `[SON, 315,1390,2.4]` kalabilir; 2.4 ölçeği bu kez duygu doruğu olduğu için yerinde.

---

## 3. Saniye saniye öneriler

### SALON (0 – 4.2): huzur → çığlık → panik

| Zaman | Ne | Neden | Nasıl |
|---|---|---|---|
| 0–0.4 | **İlk kare:** anne ön planda, çay bardağını iki parmakla tutuyor, buhara üflüyor (dudak büzük, `goz` 0.7 keyif). Arka planda solda, **üzerinde pembe "ECE" yazan oda kapısı** yumuşak odakla kadrajda. | İlk karede "neden izlemeliyim" sorusunu B10,5'i izleyen kişi kapıyı görünce cevaplar: o kapının arkasında ne olduğunu biliyor. Dramatik ironi 0.4 sn'de kurulur. Ayrıca yakın çekim yalnız duygu doruğuna saklanır (CLAUDE.md çekim dili). | Mevcut `[0, 730,1150,1.9]` kapıyı göstermiyor. Öneri: `[0, 520,1180,1.3]` ile anne sağ üçte birde, kapı sol kenarda olsun. 0.45'teki irkilmede hızlı bir itme `[0.6, 680,1120,1.7]`. Buhar: bardak üstünde 2–3 ince, yavaş kıvrılan yarı saydam yol. |
| 0.40 | Çığlık. **Salonun ortam sesi 0.3 sn tamamen kesilsin** (yalnız çığlık kalsın), sonra geri gelsin. | Örüntü kırma (§1b), dikkati keser. | `ortam/b7_salon_aksam` zarfı: 0.40'ta 0, 0.70'te 1. |
| 0.40 | **Çığlık duvarın arkasından duyulsun.** B10,5'te yüz yüze duyduğumuz aynı ses burada boğuk gelsin. | Aynı anı öbür taraftan yaşatmak, iki parçayı birbirine diker. Mekân doğruluğu sağlar. | `b11_ciglik` için alçak geçiren filtre (~1.8 kHz), −4 dB, kısa oda yankısı (ffmpeg `lowpass` + `aecho`, ücretsiz). |
| 0.42–0.55 | **İrkilme mikro dizisi:** önce omuzlar sıçrar (`ezil` −0.04, 0.1 sn), sonra bardaktaki çay dalgalanıp **birkaç damla parmaklarına taşar**. Anne bunu fark etmez. | Gerçek irkilme önce bedende, sonra bakışta, en son eylemde görülür. Sıcak çayı fark etmemesi annelik refleksini sözsüz anlatır. | `ezil [[0.42,0],[0.47,-0.04],[0.55,0]]`. Bardaktan 3 damla düşer (mevcut `cayDevir` damla çizimi bardak elde iken de tetiklensin). |
| 0.55–0.80 | **Önce gözler, sonra baş:** bakış kapıya kayar (0.55), baş 0.15 sn sonra döner (0.70). | Göz önden gider, baş takip eder; animasyon canlı görünür. | `bak [[0.55,-0.7,-0.1,0],[0.70,-0.7,-0.1,-0.55]]`. Şu an bakış ve yaw aynı anda değişiyor. |
| 0.86–1.6 | Bardak masaya sertçe bırakılır ve devrilir. **İnce belli bardak düz yuvarlanmaz, yay çizer** ve tabağın kenarında durur. **Çay kaşığı fırlar**, tabağa çarpıp tınlar. **Altlık (tabak) bir süre kendi etrafında fırıl fırıl döner.** Fırıldama sesi giderek hızlanır ve kesilir (~1.5 sn). | Sahne eşyasının tepkisi (kalite çıtası). Altlığın uzayan sesi, anne kadrajdan çıktıktan sonra bile salonda "panik izi" bırakır. | Bardak yolu: mevcut `rotate(-90u)` yerine yay (x+30u, y−8sin) ve bitişte 0.2 sn sallanma. Kaşık: küçük gümüş çubuk, 0.88–1.2 arası dönerek düşer. Ses: `fincan_tikirti` + sentez altlık fırıldaması (azalan sönümlü tını, darbe aralıkları kısalır). |
| 1.1–1.5 | Sandalye geri kayar, arka ayakları yerde gıcırdar. | Mevcut, yerinde. | `b12e_sandalye`. |
| ~1.3 | **Çığlık aniden kesilsin, ardından boğuk bir "küt" gelsin** (Ece'nin yere düşüşü, duvar arkasından). | 1.88 sn'lik çığlığın sonuna kadar çalması "düştü" bilgisini vermiyor. Ani kesinti + düşüş sesi hem annenin fırlamasını (1.5) motive eder hem de izleyiciye "bayıldı" bilgisini sesle önceden verir. Ardından gelen sessizlik korkutur. | `b11_ciglik` 0.9 sn'de kesilsin (0.4 + 0.9 = 1.3), son 30 ms'de hızlı sönsün. Düşüş: sentez (60–90 Hz kısa sinüs vuruşu + boğuk gürültü, alçak geçiren filtre). **B10'daki ceset sesi (`b10p2_ceset_gum`) kullanılmasın** (tekrar). |
| 1.6–3.6 | Koşu. **Sağ ayağındaki terlik ilk adımda fırlar**, laminatta kayıp masa altına girer. Anne tek terlikle koşmaya devam eder. | Ev kıyafetiyle panik, sözsüz ve tanıdık bir aile gerçekçiliği. Annenin dikkati tamamen Ece'de. | Terlik ayrı bir SVG eşyası: 1.7–2.1 arası kayar ve döner. Ses: `el_terlik_surume` + hafif "tak". Rig ayakları terlik çizmiyorsa yalnız kayan terlik yeterli. |
| 1.6–3.6 | Kamera koşuyu takip eder ama **0.15 sn gecikmeyle başlasın ve hafifçe öne kaçsın** (operatör tepkisi). | Motive edilmiş, insani el kamerası hissi verir. | `SAL` kamera anahtarlarından biri 1.75'te başlasın; 2.2'de hedefi 30 px aşıp geri dönsün. |
| 2.4–3.6 | "Eceee!" (A1). Repliğin sonunda kısa bir nefes çekişi, koşu nefesi. | Ölü boşluk kalmaz. | Gerekirse `b8y3_nefes_kosu` (sesin kadın/yaş uyumu ses yönetmenince kontrol edilsin). |
| 3.3–3.75 | Kapıya varınca **sol eliyle kasaya tutunup momentumla içeri savrulur.** | Fiziksel inandırıcılık. | `elL` 3.4'te kapı kasası noktasına, `egil` +6 → 0. |
| 3.75–4.2 | **Boş salon 0.45 sn:** devrik bardak, örtüden **yere damlayan çay** (tık… tık), hâlâ sallanan altlık, geri itilmiş sandalye. Kadraj dışından annenin "Ece!" nefesi. | Ölü bölge yerine iz bırakan bir an. "Huzur bozuldu" değer değişimini kapatır. | Damla: örtü kenarından (x~640, y~1800) yere 2 damla, `el_damla` ya da `b10p2_damla` yerine sentez "plip". Altlık sesi sönüyor. |

**Süreklilik (salon):**
- Akşam çayı saatinde masada hâlâ "çorba" ve boş yemek tabağı var. Sofra kaldırılmış olmalı. Masada yalnız çay bardakları kalsın, istenirse bir kâse çekirdek ya da meyve.
- Setin sabit iki çay bardağından **biri Ece'ye koyulmuş, dolu, el sürülmemiş** bardak olsun. Bu bir kurulum: ileride soğumuş çay olarak ödenebilir (karar kullanıcının).
- Annenin elindeki bardakla setteki bardak aynı yerde (x~850) çift görünmesin.
- **Duvar saati ~19:45'i göstersin** (şu an ~4).

### ODA (4.2 – 11.8): eşikte donma → arayış → Ece yerde → diz çökme

| Zaman | Ne | Neden | Nasıl |
|---|---|---|---|
| 4.2–4.35 | Kapı duvara çarpar ve **0.2 sn geri seker** (kapı kolu duvardan döner). Ayna ampulleri ve masadaki balyaların üstündeki gevşek banknot hafifçe titrer. | Sahne eşyasının tepkisi. | `odaKapi [[4.2,0.12],[4.32,1.0],[4.45,0.88],[4.6,0.95]]`. `sars` mevcut. |
| 4.2–4.9 | **Eşikte siluet:** salonun sıcak ışığı annenin arkasından vurur. Anne yarı siluet olur, **uzun gölgesi yere düşüp yerdeki banknotların üstünden Ece'nin eline kadar uzanır.** Oda soğuk mavi kalır (`soguk` 0.8). | Sıcak/soğuk karşıtlığı: güvenli ev ile soğuk oda. Anahtar ve arka ışık tasarımı. Gölgenin Ece'ye "dokunması" sözsüz bir bağ kurar. | Mevcut `golge` yalnız kapıda bir elips. Kapı ışık kamasının içine annenin konumundan sola doğru uzayan bulanık bir dörtgen eklensin (opaklık 0.45, `b11obl` bulanıklığı). Küçük kod eki. |
| 4.35–4.9 | Donma oyunculuğu: **keskin nefes alıp tutar** (göğüs yükselir ve 0.5 sn durur), eli göğsüne gider (ağız değil). Gözler önce **sandalyeye ve aynaya** (Ece'nin olması gereken yer), sonra aşağı yere iner. | İki adımlı arama: "nerede?" → "eyvah". El göğüste olunca yakın çekimde ağız kuralına takılmaz. | `bak [[4.4,0.4,-0.5,0.3],[4.85,-0.2,0.6,-0.15]]`. `nefes` 4.35'te durdurulsun (kısa `kirpmaz` aralığı da olabilir), 4.9'da titrek nefes verilsin. Ses: `el_nefes_tutma`. |
| 5.1–6.4 | **Bakış açısı çekimi: kamera önce AYNAYA bakar, sonra yere iner.** Ayna boş: yalnız odanın ve kapıdan sızan ışığın yansıması görünür. | İzleyici aynada Mert'i arar (B10,5'te orada gördü). Ayna boş, ama bu 0.6 sn merakı artırır; yeni olay yoktur. | Kamera `[5.1, 880,700,1.4]` → `[5.7, 880,720,1.4]` → `[6.3, 720,1480,1.05]`. Aynaya tek bir sıcak dikdörtgen (kapı ışığı) ve hafif koyu siluet yansıması eklensin. **Aynada doğaüstü hiçbir iz olmasın** (bkz. Soru 3). |
| 5.1–6.4 | **Düşüşün izleri:** sarı market kazaklı sandalye yan yatmış. **Market kazağı yere, Ece'nin yanına düşmüş.** Masadaki pudra kutusu açık, yere birkaç pudra lekesi dağılmış. Ayna sağlam. | Kazak gece işinin simgesi; kazakla nakdin yan yana durması ve aynı karede bayılmış kız, nedenin görsel özetidir. Söze gerek kalmaz. | `OdaGorunum` sandalyesi ve kazağı için bir `sandalyeDevrik` parametresi (ya da b12'de üstüne çizilen devrik sandalye). Pudra: 2–3 açık bej leke. |
| 5.6–6.3 | Anne koşar. Son adımda **dizleri banknotların üstüne çarpar: kâğıt hışırtısı.** | İronik ses: annenin diz çöktüğü yer para. Seyirci duyar, anne fark etmez. | `b12e_diz` + `el_kagit` (−8 dB). 2–3 banknot dizin dibinden yana kayar (`dusenPara` benzeri kısa kayma). |
| 6.7–7.5 | Başı dizine alırken **Ece'nin başı ağır ağır geri düşer, sonra yerleşir. Sol kolu karnından kayar, yere düşer ve parmak uçları bir banknotu kımıldatır.** | Docstring'deki "cansız düşen el" doğaçlaması daha fiziksel olur. Bayılmış bedenin ağırlığı inandırıcılığı taşır. | `yat [[6.9,-90],[7.2,-70],[7.5,-78]]` (`yay` aşmasıyla). `elL [[7.2,-150,-430],[7.55,-260,-260],[7.7,-250,-275]]` (aşma yok, küçük sekme). Banknot 0.3 sn kıpırdar. |
| 6.7–11.1 | Açık saç Ece'nin yüzüne dağılmış. **Anne saçı titreyen parmaklarla yüzünden çeker** (7.0–7.3), ardından yanağa vurur (mevcut 7.2–8.8). | Önce yüzünü görmek ister: sevgi ve kontrol. Mevcut vuruş hareketine bir hazırlık kazandırır. | `elR` 7.0'da alın hizasına, 7.3'te kulak arkasına bir süpürme, sonra mevcut vuruş. Saç: `sacDalga` 0.15 → 0.3 kısa kıpırtı. |
| 7.4–11.1 | A2. **Gözyaşı aşaması:** önce parlama (`parilti`, 7.4), "Eceee!"de gözler dolar, "Ne oldu?!"da **ilk yaş süzülür** (~10.2). Göz kırpma paniğe uygun olarak sıklaşsın: ~2–2.5 sn. | Tek seferde "ağlıyor" duygusuna atlamak yerine yükselen bir duygu. Göz canlılığı kuralı. | `duygu`: 6.3 dehset → 9.6 agliyor. `tears` 10.2'den sonra. |
| 10.5–11.8 | Telefon **hırka cebinden** çıkar. Eller titrer, **telefon bir an kayar, yakalanır** (10.95–11.1). | Panik eli hızlanırken aksar. 0.15 sn'lik bir aksaklık yeterli; uzatılmasın. | `elR` 10.95'te 25 px düşüş, 11.1'de toparlanma. Ses: `el_cep_hisirti`. |

### TELEFON (11.8 – 14.7): yakın ekran

| Zaman | Ne | Neden | Nasıl |
|---|---|---|---|
| 11.8– | Tuş takımının arkasında **bulanık duvar kâğıdı fotoğrafı: küçük Ece ve annesi** (sıcak renkli iki siluet, %25 opaklık). Durum çubuğunda saat **"19:47"**, sinyal ve pil var. | Anne her tuşa basarken başparmağı kızının çocukluk fotoğrafının üstünden geçer: sözsüz, yerel ve dokunaklı. Saat, zaman çizelgesini sabitler. | Ekran zemini `#0e1016` üstüne bulanık bir grup (`feGaussianBlur` 20) ve üst çubuk metni. Odadaki raf fotoğrafı ve antredeki aile fotoğrafıyla görsel süreklilik kurar. |
| 12.3–13.2 | 1-1-2 tuşlanır. **Başparmak ikinci "1"de bir an "4"e kayar ama basmaz**, düzeltir (0.12 sn). | Panik eli. Süre değişmez. | Başparmak yolu 12.6'da 30 px aşağı sapsın, 12.72'de geri gelsin. |
| ~12.9 | **Bir gözyaşı ekrana düşer** ("5" tuşu yakınına), altındaki rakamı hafifçe büyütür. 13.75'te yeşil tuşa basarken başparmak damlayı sürükler ve kısa bir ıslak iz bırakır. | Gözyaşı tek yerde kullanılsın, en taze ve en sinematik yer burası (Ece'nin yanağı yerine). Duygu ile eylem aynı karede birleşir. | Damla: yarı saydam elips + parlak nokta, altındaki tuşa 1.15 ölçekli kopya. Ses: çok hafif "tıp". |
| 13.75–14.2 | Yeşil tuşa basılır. **Kısa bir çalma sesi (0.3 sn) ve hat bağlanma "tık"ı.** Anne "Alo"ya hat açılmadan başlar. | Gerçekçilik. Panikte erken konuşma doğal bir davranış. | Mevcut `b8y_saat_bip` yerine sentez tek ton çalma sesi + tık (ücretsiz). Altyazıda sorun yok. |
| 11.8–14.7 | Ekran ışığı sahnenin tek ışığı. Çerçeve kenarında annenin yanağı ve bir tutam saçı ekran ışığıyla soğuk mavi-beyaz görünsün. | Üç katmanlı ışık: anahtar ekran, arka plan karanlık. | Sol üst köşeye bulanık yüz kenarı (ten rengi, %40). |

### ODA (14.7 – 19.6): çağrı → geniş plan (bkz. Ö2)

| Zaman | Ne | Neden | Nasıl |
|---|---|---|---|
| 14.7–19.2 | Telefon kulakta. **Serbest eli Ece'nin saçını tekrar tekrar okşar**, ritmi cümlenin vurgularına göre hızlanır ya da yavaşlar. "Yardım edin!"de eli Ece'nin omzunu sıkar. | Kendini yatıştırma ve şefkat. Durağan kalmaz. | `elL` 1.2 sn periyotlu küçük yay, 18.2'de omuza. |
| 17.0–17.5 | "Kızım bayıldı..."daki duraklamada **dudak titremesi + bir hıçkırık sarsıntısı** (omuz 0.1 sn). | Cümledeki boşluğu oyunculukla doldurur. | `omuzDus` darbesi. Ses: `hickirik` (−10 dB, yalnız nefes kısmı). |
| 18.6– | Siren önden girer (J-kesme, mevcut). Odadaki **peri ışıkları ve saat yerinde dursun; ışıkla oynanmasın.** | Doğaüstü ima vermemek için (bkz. Soru 3). | — |
| 19.2–19.6 | Son 0.4 sn: anne telefonu kulağından indirmeden başını Ece'nin alnına yaslar. | Kesmeden önce duygu noktası (Murch: duygu > ritim). | `egil` +10, `tilt` −10. |

### AMBULANS DIŞ (19.6 – 22.4)

| Zaman | Ne | Neden | Nasıl |
|---|---|---|---|
| 19.6–20.4 | Açılış **asfalt hizasından**: bir su birikintisinde kırmızı/mavi çakar yansıması titreşir. Ambulans soldan girer, **teker birikintiyi sıçratır.** | Alçak açı aciliyet verir. Islak asfalt mevcut sette zaten var. | `cam ambDis [[19.6,540,1500,1.25],[20.4,540,1250,1.0]]` (alçak bakıştan yükselme). Birikinti elipsi (x~600, y~1600) + 0.4 sn'lik su sıçrama yayı. |
| 19.6–21.0 | **Siren Doppler etkisi:** yaklaşırken ince, yanından geçerken kalınlaşan siren; kamera ambulansı takip etmeye başlayınca (20.4) sabitlenir. | Gerçek ses fiziği. Ücretsiz ve etkili. | ffmpeg `asetrate`+`aresample` ile 19.6–20.4 arası +3% → 0, ya da `rubberband`. |
| 20.4–22.0 | **Bir apartman penceresinde ışık yanar, perde aralanır, bir siluet bakar.** | "El âlem ne der" teması (§7a): mahalle görüyor. Yeni olay değil, arka plan ayrıntısı. | Bina pencerelerinden biri 20.8'de yanar, 21.0'da siluet (koyu baş-omuz). |
| 22.0–22.4 | **Geçiş:** kamera ambulansın arka yan camına doğru iter (z 1.06 → 1.8); camdaki karanlık bütün kadrajı kaplayınca içeriye kesilir. İç sahne arka camdan geçen sokak ışıklarıyla açılır. | Eşleşen geçiş (cam → cam). Siyaha kesip açmak yerine kesintisizlik verir. | `ambDis` son anahtar `[22.4, 260,1060,1.9]` (camın yeri `translate(ax,1330) scale(1.22)` içindeki x −390..−260'a göre hesaplansın). `ambIc` ilk anahtarı arka cama yakın başlasın: `[22.4, 890,620,1.5]` → `[23.0, 600,1200,1.0]`. |

### AMBULANS İÇ (22.4 – 30)

| Zaman | Ne | Neden | Nasıl |
|---|---|---|---|
| 22.4–30 | **Ses yatağı:** dizel motor uğultusu ve yol titreşimi (`el_araba_ici`). Siren içeriden boğuk gelsin (yalnız ses düşürmek yetmez, alçak geçiren filtre ~800 Hz). **Oksijen akış tıslaması maske takıldıktan sonra sürekli olsun** (alçak düzeyde döngü). | Kapalı kabin hissi. Şu an oksijen yalnız iki darbe halinde (22.4, 26.4). | `b12e_oksijen` 25.05'ten sonra döngü −16 dB. 22.4'teki ilk oksijen sesi kaldırılsın (maske henüz yok). |
| 22.4–30 | **Sokak lambası ışık bantları:** arka camdan giren sıcak bant ~1.2 sn arayla iç mekânı sağdan sola süpürür; Ece'nin yüzünden, battaniyeden ve annenin omzundan geçer. Çakar kırmızı/mavisi tavanda zayıfça yanıp söner. | Hareket eden ve motive edilmiş ışık, durağan iç mekânı canlı tutar. Son karede göz kapağı seğirmesini açığa çıkaran ışık da bu bant (Ö3). | Tam ekran `soft-light` çapraz doğrusal gradyan; x konumu `(tg*1000) % 2400`. |
| 22.9–23.6 | Sağlıkçı **iki parmakla** (işaret + orta) şah damarını yoklar, **gözü önce monitörde, sonra Ece'de.** | Gerçek nabız kontrolü iki parmakla yapılır. Rigde `iki` pozu var. | `SAG.elPozL` 22.9'da `"iki"` (şu an `isaret`). `bak` 23.2'de monitöre doğru (sol üst), 23.5'te Ece'ye. |
| 23.6–24.6 | "Nabız var": sağlıkçı **sakin bir baş onayı yapar ve anneye kısa bir göz teması kurar.** **Anne o ana kadar tuttuğu nefesi bırakır, omuzları düşer** (`omuzDus`). | Rahatlama anı (+). Tatmin anına benzer bir küçük ödül: annenin çabası karşılık buldu. | `ANNE_A.omuzDus [[23.9,0],[24.3,0.8],[25.5,0.4]]`, `nefes` 24.0'da derin bir veriş. Ses: hafif titrek nefes. |
| 24.3–25.1 | **Maske eldedir, sonra yüze takılır.** Şu an `oksijen` 25.05'te birden beliriyor. Maske 24.3'ten itibaren sağlıkçının sağ elinde görünsün, ele bağlı biçimde yüze taşınsın; lastik bant saçın üstünden geçsin. | Kopuk görünen eşya geçişini önler. | `tutR [[24.3,"maske"]]` (yeni küçük eşya: şeffaf maske + hortum), 25.05'te `tutR null` ve `oksijen 1`. **Rezervuar torbası** (maskenin altında asılı) varsa nefesle hafifçe şişip insin (Ö1). |
| 24.0–25.6 | Annenin Ece'nin elini sıkması (mevcut) + **başparmağıyla elinin üstünü okşaması.** | İnce oyunculuk. | `elL` küçük yanal salınım. |
| 26.3–27.4 | **Sağlıkçı kadrajdan yürüyerek çıkmasın** (hareket eden ambulansta yürümek gerçek dışı). Bunun yerine **serum torbasına dönüp damla haznesine parmağıyla vursun**, akışı kontrol etsin. | Amaçlı eylem; kompozisyon da korunur. | `SAG.yer` sabit, `elR [[26.4,..serum haznesi ~(560,420) karaktere göre..],[26.6 vuruş],[26.8 vuruş]]`. Hazne içinde damla ritmi 1 damla/sn. |
| 26.6–28.2 | Anne Ece'nin elini **alnına bastırır** (dua eder gibi, gözler kapalı), dudakları sessizce kıpırdar. | Kültürel ve sözsüz bir an. **El ağza gitmez** (yakın çekim kuralı). Not: B10'da Ece'nin dua anı vardı; sessiz dudak hareketi tekrar sayılırsa yalnız "alına bastırma" kalsın. | `elR`/`elL` hedefi alın hizası (mevcut `[-10,-700]` yerine yaklaşık `[-10,-820]`; render'da ağzın önünden geçmediği kontrol edilsin). `agzi` sessiz. |
| ~27.6 | **Bir yol çukuru:** her şey bir kez sıçrar. Serum torbası daha geniş salınır, dolaptaki malzemeler tıkırdar, annenin eli Ece'nin elini daha sıkı tutar. | Fiziksel gerçekçilik. Son 3 sn'ye bir ritim darbesi ekler, ölü bölge kalmaz. | `sars [[27.6,0],[27.62,0.2],[27.9,0]]`, `sal` genliği 1 sn boyunca ×2. Ses: `esya_dusme` yerine hafif metal tıkırtı + boğuk tümsek vuruşu (sentez). |
| 27.5–30 | **Cliffhanger A (Ö3):** göz kapağı seğirmesi, hızlanan bip, yüzde yanıp sönen yeşil monitör ışığı, ışık bandı. Siyaha kesiş bir bipin ortasında. | — | Bkz. Ö3. `karart` bip ile hizalansın (29.6 yerine bir bipin başladığı kare). |

**Monitör gerçekçiliği (ambulans):**
- NABIZ sayısı şu an saniyede 3 kez değişiyor (`tg*3`). Gerçek monitörler saniyede bir civarında günceller. Sayı da 1 sn'de bir değişsin.
- Bayılmada düşük nabız akla yatkın: 54–60 aralığı uygun (genel bilgi; tıbbi iddia değil).
- **SpO2 maskeden önce 89–90** (sarı yazı), maskeden sonra 4 sn içinde **96**'ya çıksın. "Oksijen veriyorum" repliği böylece görüntüde de karşılık bulur.
- Cliffhanger'da nabız sayısı kadraj dışında kalıyor; yükselişi ses ve yeşil ışık taşır.

---

## 4. Ses senkron ve teknik notlar

- **EKG senkronu:** görseldeki tepe ve kırmızı nokta tam saniyelerde (`tg % 1 ≈ 0`) oluşuyor. `b12_ekg` ise 22.4'te başlıyor, yani bipler büyük olasılıkla 0.4 sn kayık. Ö3'teki sentez bip listesi hem sesi hem görsel fazı (`ekg` fonksiyonuna tepe zamanları dizisi) beslesin.
- **Çığlık** 0.9 sn'de kesilip düşüş sesine bağlansın (bkz. salon 1.3). Bu, 2.4'teki A1 ile çakışmayı da kaldırır (şu an çığlık 2.28'e kadar sürüyor, A1'e çok yakın).
- **Müzik:** 4.2'de başlayan drone iyi. 23.6 "Nabız var"da drone 1.5 sn içinde inip yerini tek, sıcak bir alçak notaya bıraksın (rahatlama). 27.5'te müzik tamamen çekilsin, yalnız bip, motor ve oksijen kalsın: sessizleşen müzik gerilimi artırır. `dram_huzun` 19.6–30 boyunca melodramatik kaçabilir; ses yönetmeni yalnız 19.6–23.6 arasında kullanmayı değerlendirsin.
- **Anne nefesleri:** 0.5'te keskin nefes çekişi gerekiyorsa önce kütüphaneden (`nefes_kesilme`, `kd_nefes_kesilme`) yaş ve cinsiyet uyumu denensin. Uymazsa ElevenLabs SFX ile kısa bir "orta yaşlı kadın keskin nefes çekişi" üretilsin (kuru çalıştırma; kalan ~796 kredinin küçük bir kısmı).
- Yeni sentez seslerin hepsi ücretsiz: düşüş "küt"ü, altlık fırıldaması, damla, çalma sesi + tık, Doppler, tümsek vuruşu, bip dizisi.

## 5. Süreklilik ve tutarlılık kontrol listesi

1. **Ece'nin görünümü** B10,5 P3 sonuyla uyumlu: `ece_badi_guzel`, açık saç, makyaj B (`mk` fondöten 1, ruj 1, parlatıcı 1). Sivilce görünmemeli. Ambulansta battaniye şort ve badiyi örtüyor; hem gerçekçi hem platform açısından güvenli.
2. **Saat:**
   - B10,5 P1 18:00'de başladı; yemek, sivilce ve makyaj sonrası şimdi ~19:30–20:00.
   - Odadaki komodin saati "18:0x" gösteriyor: **"19:4x"** olmalı.
   - Salon duvar saati ~4'ü gösteriyor: ~19:45'e alınmalı.
   - Telefon durum çubuğu "19:47" ile tutarlı olmalı.
3. **Oda penceresi** alacakaranlık gradyanı gösteriyor. Kasım sonunda İstanbul'da güneş yaklaşık 16:40'ta batıyor, bu saatte gökyüzü tam gece olmalı. `OdaGorunum`'a bir `gece` bayrağı eklenip lacivert gök kullanılsın (küçük kod eki).
4. **Masadaki eşyalar:** sivilce kremi kutusu (B10,5 P1–P2) aynalı masada açık dursun. Makyaj malzemeleri dağınık olsun. Balyalar masada kalsın.
5. **Salon sofrası:** yemek kalıntısı kaldırılsın. Setteki sabit bardak ile annenin elindeki bardak çift görünmesin.
6. **Terlik:** salonda fırlarsa odada anne tek terlikli olur (ayaklar görünüyorsa). Ambulansta ayaklar kadraj dışında, sorun yok.
7. **Yakın çekim kuralları:** ambulansta annenin `elR [-10,-700]` hedefi yüz hizasında; yakınlaşan kamerada ağzın önünden geçmediği karelerle kontrol edilsin.

## 6. Açık döngüler (bu parça)

| Döngü | Açılış | Kapanış |
|---|---|---|
| Ne oldu, neden çığlık? (izleyici biliyor, anne bilmiyor) | 0.4 | Açık kalır. Ece uyanınca ne anlatacak? |
| Ece yaşıyor mu? | 6.4 | 23.6 sözle, 25.1 görüntüyle |
| Mert hâlâ aynada mı? | 5.1 (ayna bakış açısı) | Ayna boş; soru izleyicide sürer |
| Anne paraları görecek mi? | 18–19.6 geniş plan | Açık. Sonraki parçalar için kurulum |
| Ece ne görüyor, uyanacak mı? | 27.5 (cliffhanger) | Açık |

## 7. Alternatif kancalar (0–3 sn)

- **A (önerilen):** anne çayına üflerken arka planda "ECE" yazılı kapı. 0.4'te boğuk çığlık, ortam sesi kesilir, gözler kapıya.
- **B:** bardağın içindeki çaya yakın çekim, buhar yükseliyor. Çığlık 0.3'te; çay yüzeyi irkilen elle dalgalanır. 0.5'te hızla geri çekilip annenin yüzü. (Eşya odaklı, ilk kare güzel, ama "kim, nerede" bilgisi 0.5 sn gecikir.)
- **C:** annenin omzunun üstünden Ece'nin kapısına bakış (sığ odak, kapı keskin). Çığlık kapının arkasından gelir. 0.5'te ters açı: annenin yüzü. (Dramatik ironi en güçlü bu seçenekte; huzur hissi en zayıf.)

## 8. Alternatif cliffhanger'lar (27.5–30)

- **A (önerilen, hikâyeyi değiştirmez):** göz kapağı seğirmesi + hızlanan bip + yüzde yeşil atım ışığı. Bip ortasında siyaha kesiş.
- **B (küçük olay, [ONAY]):** Ece'nin parmakları annesinin elini aniden ve sıkıca kavrar. Anne nefesini tutar, gözleri Ece'nin yüzüne kilitlenir. Kesme. Soru: "Uyanıyor mu, ne söyleyecek?" Sonraki parçada uyanma yoksa uygulanmasın.
- **C (olay, [ONAY]):** ambulans zemininde, battaniyenin kıvrımından kayan tek bir banknot. Sağlıkçı alır, bakar, ardından anneye bakar; anne banknotu görür. Kesme. "Para" çatışmasını hemen açar. **Hikâyeye yeni bir olay ekler**, yalnız kullanıcı isterse.
- Kullanılmaması önerilenler:
  - Düz çizgi ya da nabzın durması: "Nabız var" ile çelişir, ucuz bir aldatmacadır.
  - Arka camda Mert'in yansıması: yeni bir doğaüstü olay olur ve B10,5'in ayna fikrini tekrarlar.

## 9. Kullanıcıya sorular (karar gerektiren)

1. **Paralar:** anne bu parçada paraları hiç fark etmesin mi (önerim; bomba sonraki parçaya kalır), yoksa gözü bir an banknota kaysın mı?
2. **Cliffhanger:** A, B mi C mi?
3. **Doğaüstü iz:** odada (ayna, peri ışıkları, ampuller) hiç doğaüstü iz olmasın mı (önerim), yoksa tek bir ince ima mı istenir (ör. kapı açıldığında ayna ampullerinden birinin titremesi)?
4. **Çığlığın kısaltılması:** çığlık 0.9 sn'de kesilip boğuk düşüş sesiyle bitsin mi?
5. **Terlik ve market kazağı:** annenin fırlayan terliği ve Ece'nin yanına düşmüş sarı market kazağı kalsın mı?
6. **Ece'ye koyulmuş dolu çay bardağı** kurulumu ileride ödenecek mi (soğumuş çay)? İstenmezse bardak kaldırılabilir.

## 10. Doğaçlama listesi (kullanıcıya raporlanacak; hepsi sözsüz ya da ses ve ışık, yeni replik yok)

- Kanca ve salon: kanca karesinde "ECE" kapısı, ortam sesinin kesilmesi, boğuk çığlık ve düşüş sesi, parmaklara taşan çay, yay çizen bardak, fırlayan çay kaşığı, fırıldayan altlık, damlayan çay, fırlayan terlik, kapı kasasına tutunma.
- Odaya giriş: geri seken kapı, siluet ve uzun gölge, nefes tutma, aynaya bakıp yere inen bakış açısı çekimi, devrik sandalye ve yerde market kazağı, pudra lekeleri.
- Oda içi: banknot hışırtısı, başın ağır düşmesi ve kayan kol, saçı yüzünden çekme, kademeli gözyaşı, kayan telefon.
- Telefon: duvar kâğıdı fotoğrafı ve "19:47", başparmak sapması, ekrana düşen gözyaşı, çalma sesi ve tık.
- 112 çağrısı: okşayan el, hıçkırık sarsıntısı, alına yaslanma, geri çekilen geniş plan.
- Ambulans dışı: birikinti ve sıçrama, Doppler, pencerede komşu silueti, camdan içeri geçiş.
- Ambulans içi: ışık bantları, iki parmakla nabız, göz teması ve omuz düşmesi, eldeki maske, rezervuar torbası ve buğu, serum haznesine vurma, alına bastırılan el, yol çukuru, SpO2 yükselişi, cliffhanger A.
