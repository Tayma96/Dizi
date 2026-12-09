# Dizi Stüdyosu

Remotion (React) ile kodla dikey (9:16) animasyon dizileri üretme projesi. Birden fazla dizi yapılabilir; şu an odak tek dizi.

> **Yeni oturumda önce `docs/son-oturum.md` dosyasını oku** (son konuşmanın özeti: token düzeni, Gemini, 7/24 B8'de kaldığımız yer).

## Değişmez kurallar
- **Kullanıcı açıkça istemeden senaryo/hikâye/replik yazma.** Fikir ve öneri sunulabilir.
  - **7/24 Bölüm 7 için izin (23 Kasım 2026):** kullanıcı "Doğaçlamalar serbest" dedi. Kullanıcının replikleri aynen korunur; aradaki boşluklar, sözsüz şakalar ve kısa yeni replikler doğaçlanabilir, her biri kullanıcıya açıkça belirtilir. Ayrıntı: `docs/diziler/724/b7-gece-brief.md`.
  - **7/24 Bölüm 8 (yeni) Parça 1 için izin (24 Kasım 2026):** "senarist yardımcısı doğaçlama yapabilir ama eski bölümlerden replikleri kullanmasın ya da aynı kelimeleri." Kullanıcının replikleri aynen korunur; yeni replik/şaka eklenebilir ama önceki bölümlerin replikleri ve ayırt edici kelimeleri (ör. "gerçek") tekrar edilmez; her doğaçlama kullanıcıya belirtilir.
  - **7/24 Bölüm 8 (yeni) Parça 3 için izin (24 Kasım 2026):** "Doğaçlama da yapabilirsin sorun yok, canavarı daha korkunç da yapabilirsin sana bıraktım." Kullanıcının metni aynen korunur; ayrıntı, sözsüz eylem ve yaratık tasarımı doğaçlanabilir (yaratık özgün kalır, başka eserden kopyalanmaz); her doğaçlama kullanıcıya belirtilir.
  - **7/24 Bölüm 9 için izin (25 Kasım 2026):** "Görüntü yönetmenini ve yardımcı senaristi devreye sok, detaylara girsinler, doğaçlama serbest." Kullanıcının metni ve replikleri aynen korunur; ayrıntı, sözsüz eylem, kısa yeni replik doğaçlanabilir; önceki bölümlerin replik/sahne fikirleri tekrar edilmez; anime efekti yok (yalnız hız çizgileri, nadiren); her doğaçlama kullanıcıya belirtilir. Kullanıcı bu iş için alt ajanları (görüntü yönetmeni, senarist yardımcısı) açıkça istedi.
  - **Kırmızı Düğme Bölüm 1 için izin (1 Aralık 2026):** kullanıcı "görüntü yönetmeni ve yönetmen edasıyla çalış, senarist yardımcısı gibi de düşün; gerçek insan hareketleri, tepkileri; doğaçlamalar serbest" ve "mevcut sistemle ilk bölümü hazırla" dedi. Kullanıcının replikleri ve onaylı kanca aynen korunur; eksik sahnelerin replikleri, anlatımı ve sözsüz eylemleri yazılabilir (dizinin diyalog dersine uygun: gerçekçi psikoloji, şaka için replik yok); her yazılan/doğaçlanan şey kullanıcıya belirtilir. Ses için kredi yine kuru çalıştırma + onayla harcanır.
  - **7/24 Bölüm 13 (dosyalar `724-14-*`) için izin (2 Aralık 2026):** kullanıcı "Doğaçlamada serbest her konuda" dedi. Kullanıcının metni ve replikleri aynen korunur (P2'de avukat adı kullanıcı onayıyla Haydar); ayrıntı, sözsüz eylem, kısa yeni replik doğaçlanabilir; her doğaçlama kullanıcıya belirtilir.
  - **7/24 Bölüm 14 (dosyalar `724-15-*`) için izin (3 Aralık 2026):** kullanıcı doğaçlamaya "Serbest" dedi; bölüm "aşırı korkunç ve komik, 2 dk, yüksek tempo". Kullanıcının metni aynen korunur; ayrıntı, sözsüz eylem, kısa yeni replik doğaçlanabilir; her doğaçlama kullanıcıya belirtilir. P1 kararları (kullanıcı seçti): lider cüce Hitler parodisi (bıyık, yana saç), **tam selam** (platform riski kullanıcıya söylendi, kullanıcı üstlendi; gamalı haç YOK), **gerçek Almanca** kısa sert konuşma (depo/fener üstüne, ideoloji/gerçek nutuk alıntısı YOK; altyazıda Türkçesi), ses ElevenLabs (kuru tahmin, 100 kredi yedek korunur). **B14 v2 (3 Aralık 2026):** kullanıcı tüm bölüm senaryosunu yazdı (kasa → rehber cüce → miting → "Abi... teşkilat mısınız siz?" → kapı çarpar → backrooms → sırtı dönük figür kaybolur); "senarist yardımcısı ol (alt ajan değil), doğaçlama serbest, ardından görüntü yönetmenini devreye sok, onda da doğaçlama serbest, sezon finali edası". Görüntü yönetmeni alt ajanı bu bölüm için kullanıcı isteğiyle çalıştırılır. Çekim senaryosu: `docs/diziler/724/b14-senaryo.md`.
  - **7/24 Bölüm 10 için izin (29 Kasım 2026):** kullanıcı "doğaçlama serbest" dedi. Kullanıcının metni ve replikleri aynen korunur; ayrıntı, sözsüz eylem, kısa yeni replik doğaçlanabilir; her doğaçlama kullanıcıya açıkça belirtilir. Başlangıç durumu (B9 kullanıcı kurgusunun sonu): 02:59, Ece depo kapısında, Mert büyülenmiş, Elif arkasında eli göğsünde; Elif'in para yeme/kart ısırma/tırmanma sahneleri yayında KESİLDİ (izleyici Elif'in gerçek yüzünü görmedi, yalnız gölge + yaratığın "onu geri verin" yalvarışı).
  - **7/24 Bölüm 11 için izin (30 Kasım 2026):** kullanıcı "Doğaçlama serbest" dedi; Ece'nin şort+badisi "aşırı seksi", göz bandı "aşırı şirin"; uyanırken saç topuz (çirkin hali), açık saç güzelleşme için saklı (`ece_badi_guzel`). Kullanıcının metni ve replikleri aynen korunur; her doğaçlama kullanıcıya belirtilir.
  - **7/24 Bölüm 12 (final; dosyalar `724-13-*`) için izin (2 Aralık 2026):** kullanıcı "doğaçlama serbest" dedi; senaryoyu kullanıcı yazıyor (önceki 3 öneri yerine). Kullanıcı ayrıca "benim replikleri daha komik yapabileceğini düşünüyorsan onlara da dokunabilirsin" dedi: kullanıcı replikleri komiklik için değiştirilebilir, her değişiklik eski/yeni hâliyle kullanıcıya gösterilir; ayrıntı, sözsüz eylem, kısa yeni replik doğaçlanabilir; her doğaçlama kullanıcıya belirtilir.
  - **7/24 Bölüm 15 (dosyalar `724-16-*`) için izin (7 Aralık 2026):** kullanıcı doğaçlama önerilerine "He" dedi ve backrooms için "gerçekçi çevre, ışık, atmosfer, her şeyini didik didik; o atmosferi birebir yap" istedi. Kullanıcının metni ve replikleri aynen korunur; görsel/ses ayrıntısı ve sözsüz eylem doğaçlanır, her biri bildirilir. Arayan sesleri kullanıcının verdiği kayıtlar (`public/ses/b15/`, lisans notu `docs/diziler/724/b15-senaryo.md`).
    **B15 devamı (7 Aralık 2026):** kullanıcı "Senarist yardımcısını devreye sok, sende incele … doğaçlama her alanda serbest; raporlar bitince görüntü yönetmenini devreye sok, onun için de doğaçlama serbest" dedi: senarist-yardimcisi alt ajanı (rapor) -> ana oturum inceleme -> goruntu-yonetmeni alt ajanı (üretim) çalıştırılır. Yeni seviye: havuz odaları; tutan yaratık B14'teki figürden FARKLI. Ses kredisi yine kuru tahmin + kullanıcı onayıyla (B15 için kalıcı onay yok).
    **B15 kalıcı ilke (kullanıcı, 7 Aralık 2026):** "görüntü yönetmeninin yaptığı işler boşa gitmesin, motoru geliştirsin": alt ajan/ana oturum bölüme özel tek seferlik kod yazmaz; yeni yetenek (3D+2D karakter birleştirme, telefon, parçacık, yeni karakter tipleri, 3D setler) genel ve parametreli modül olarak motora girer, `docs/uretim-rehberi.md` + `docs/goruntu-kalite-rehberi.md`'ye işlenir; bölüme özel olan yalnız çekim JSON'u/zaman çizelgesidir.
  - **7/24 Bölüm 16 (dosyalar `724-17-*`) (7 Aralık 2026):** 80'ler Türkiyesi; P1 metni ve onaylı kararlar `docs/diziler/724/b16-senaryo.md`. Kullanıcı önerileri onayladı; senarist-yardimcisi + ses-yonetmeni alt ajanları kullanıcı isteğiyle çalıştırılır. Kullanıcı metni aynen; her yeni doğaçlama bildirilir. **Ses kredisi: kullanıcı "üst limit koyma bu bölümde hiç" dedi (7 Aralık 2026): B16 için tavan yok, onay sorulmaz; hesap yedeği korunur, harcama bildirilir.** Görüntü: kullanıcı "Görüntü yönetmenini devreye sok doğaçlama serbest parça 1'i halletsin" dedi (7 Aralık 2026): goruntu-yonetmeni alt ajanı P1 üretimini yapar, görsel doğaçlama serbest, B15 kalıcı ilkesi (genel modül) geçerli. P1 kararları: açılış A ama "15 saniye önce" yazısı YOK, flashback gibi geri sarılır; son K1.
  - **7/24 Bölüm 16 Parça 2 (dosyalar `724-17-p2*`) (8 Aralık 2026):** kullanıcı metni + korku eklemeleri `docs/diziler/724/b16-senaryo.md` (aynen korunur). "Senarist yardımcısı ve ses yönetmenini devreye sok … görüntü yönetmeni de dikkat etsin; herkes için doğaçlama serbest": senarist-yardimcisi → ses-yonetmeni → goruntu-yonetmeni alt ajanları dar, dosya listeli görevlerle çalıştırılır. **3D YOK:** 2D motor (B1–B13 kalitesi), kare başı ≤0,5 sn hedefi; eski market dış çekimi "Cin Bakkal" + 80'ler. Teslim öncesi her konuşan karakterde ağız hareketi ardışık karelerle kontrol edilir. Ses: B16 tavansız; **kullanıcı (8 Aralık 2026): "Tüm kredi harcanabilir sorun yok"**: hesap yedeği de kullanılabilir, yalnız kredi asla aşılmaz (payg aşımı/overage yok), harcama bildirilir.
  - **7/24 Bölüm 17 (dosyalar `724-18-*`, "Kaydırma") (9 Aralık 2026):** kitle 25 yaş altı; kurallar/geçmiş bölümler/eski replikler YOK; önce gerçek korku, sonra ters köşe komedi. Kullanıcı metni ve kararları `docs/diziler/724/b17-senaryo.md` (son A). **Kullanıcı istisnası: Halka filmi göndermesi "telif falan yok hepsi birebir olmalı"**: Samara görünümü ve halka görüntüsü birebir çizilir (kullanıcı kararı, risk kullanıcıda); filmin gerçek görüntü/müzik/ses kaydı kullanılmaz (Content ID videoyu yakalar). Korku anları aşırı korkutucu, absürt anlar aşırı ters köşe. **v4 (9 Aralık 2026):** kullanıcı yeni metni verdi ve "senarist yardımcım olarak bu sahneleri iyice tasarla: detaylar, diyaloglar, tepkiler, duygular, animasyonlar, hissiyat, efektler" dedi (ana oturum bu rolde, alt ajan değil). Kullanıcı metni aynen; ayrıntı/sözsüz eylem/kısa replik doğaçlanabilir, her biri [D] ile bildirilir; rapor `b17-senaryo.md`.
  - **Kayıp CEO (dosyalar `emir-*`) için izin (20 Kasım 2026):** kullanıcı "Doğaçlama iznin var, ekleyebileceğin güzel bir detay varsa ekle" dedi. Kullanıcının metni aynen korunur; aradaki güzel ayrıntılar, geçişler ve kısa yeni replikler eklenebilir, her biri kullanıcıya açıkça belirtilir.
  - **Deli Değilim (eski adı İmza; dosyalar `imza-*`) için izin (18 Kasım 2026):** kullanıcı "konuya uygun doğaçlama yapabilirsin, sadece fire verme" dedi. Kullanıcının verdiği metin ve replikler aynen korunur; aradaki boşluklar, geçişler ve yeni replikler dizinin kurallarına (`docs/diziler/berkay/belirsizlik-kurallari.md`) uygun doğaçlanabilir. Doğaçlanan her şey kullanıcıya açıkça belirtilir.
- **Kalite çıtası (kullanıcı, 25 Kasım 2026; 7/24 ve sonrası):** görüntü yönetmeni seviyesi: oldu bittiye getirilmez; sahneyi zenginleştiren ince görsel/ses ayrıntıları (ışık, gölge, sahne eşyasının tepkisi, oyunculuk nüansı, kamera) kendiliğinden düşünülüp tasarlanır. Örnek kalite: böcek sahnesi, dönüşüm, sel, yumruklanan kapıdan sızan güneş ışığı (BUNLAR TEKRARLANMAZ, yalnız seviye örneği). Diyalog ve sahne fikirleri önceki bölümlerden tekrar edilmez. Görsel/ses ayrıntısı doğaçlaması serbest (kalite = gerçekçi ayrıntı/ışık/oyunculuk, gereksiz efekt DEĞİL). **Anime efektleri (ter damlası, kalp, ünlem vb.) kullanılmaz; yalnız hız çizgileri, nadiren.** hikâyeyi değiştiren yeni olay/replik yazılmaz; her ayrıntı kullanıcıya raporlanır.
- **Tek kesin kural: her şey ücretsiz** (kullanıcının kendi ElevenLabs kredisi hariç; o da bütçe kurallarıyla).
- Başka dizilerin karakter/hikâye/görsellerini kopyalama; içerik özgün olmalı.
- Her şey ücretsiz ve ticari kullanıma uygun olmalı (MIT/OFL/CC0 ya da kendi sentezimiz). Tek istisna: kullanıcının kendi ElevenLabs kredisi.
- **Kırmızı Düğme (dosyalar `kd-*`) için ElevenLabs sınırı (kullanıcı, 23 Kasım 2026): bölüm başına en fazla 4.000 kredi** (replik + efekt + müzik + yeniden çekimler dahil). Takip: `docs/diziler/dugme/bolumler.md` bütçe tablosu.
- **7/24 Bölüm 8 (yeni) ses onayı (kullanıcı, 24 Kasım 2026):** B8 parçalarının replik ve efektleri için kredi harcamaya kalıcı onay verildi ("Evet, üret"; bundan sonraki parçalarda tekrar sorulmaz). Yine de kuru çalıştırma ile maliyet hesaplanır, parça başına ~1.000 kredi tavanı ve hesap yedeği korunur, harcama kullanıcıya bildirilir.
- **7/24 Bölüm 9 ses onayı (kullanıcı, 25 Kasım 2026):** B9 parçaları için de kalıcı onay ("Evet, B9 için kalıcı"); kuru çalıştırma, parça başına ~1.000 kredi tavanı ve bildirim aynen geçerli.
- **7/24 Bölüm 11 (yeni, 30 Kasım 2026) ses onayı:** kullanıcı "1000 k üst limit olsun her parça için, kaliteden taviz yok". Parça başına en fazla 1.000 kredi; kuru çalıştırma ve harcama bildirimi geçerli.
- **7/24 Bölüm 11 Parça 3 (1 Aralık 2026):** kullanıcı "aşırı gerçekçi, gerçek film sansınlar" dedi; rüya sahnesi MELEZ yapılır: ElevenLabs ile fotoğraf gerçekliğinde birkaç kare (AI görsel) + kodla canlandırma (gerçekçi göğüs kamerası efektleri); uyanış 2D. Bu parça için kredi tavanı **1500** (kullanıcı onayı). AI video yok (5 sn ≥5.000 kredi). Kuru tahmin + bildirim geçerli.
- **7/24 Bölüm 12 (final, 2 Aralık 2026) ses tavanı:** parça başına en fazla 1.000 kredi; kuru çalıştırma ve harcama bildirimi geçerli. **Kalıcı onay (kullanıcı, 2 Aralık 2026): "Üret sorma bana, kredi 300'e düşene kadar onay alma."** Hesapta 300 kredi kalana dek onay sorulmadan üretilir (kuru tahmin + bildirim sürer); 300'e inince durulup sorulur.
- **7/24 Bölüm 13 (dosyalar `724-14-*`) ses onayı (kullanıcı, 2 Aralık 2026): "B13 için kalıcı onay".** Bölümün kalan parçalarında sormadan üretilir; kuru tahmin + harcama bildirimi sürer, hesap yedeği korunur. P2 kararı: avukatın adı Haydar (B12 sürekliliği; kullanıcı metnindeki "Hakkı Bey" -> "Haydar Bey", kullanıcı onayıyla).
- **ElevenLabs kredisi asla aşılmaz.** Önce kuru çalıştırma + maliyet, kullanıcı onayı, sonra `--onayla`. Önce hesap1 (~6 bin), sonra hesap2 (~60 bin). Ayrıntı: `.claude/skills/elevenlabs-seslendirme/SKILL.md`

**Kullanıcı kararı (1 Aralık 2026): her düzeltmede render videosu gönderilmez** (token); kontrol küçük kare/kontak sayfasıyla yapılır, video yalnız kullanıcı isteyince veya bir aşama bitince.
**Kullanıcı istisnası (30 Kasım 2026): 7/24 Bölüm 11 Parça 1 için kullanıcı açıkça "profesyonel görüntü yönetmeni alt ajanı başlat, senarist yardımcısı desteklesin, doğaçlama serbest" dedi; bu iş için alt ajan kullanılır. Parça 3 için de kullanıcı "bu sahneyi görüntü yönetmenine ver" dedi (1 Aralık 2026). Parça 4 (+1 dk, 724-12-p4) için kullanıcı "Senarist yardımcısı yardım et doğaçlama serbest" dedi; bölüm sonunda seyirciye seçim sorulur ("girsin mi girmesin mi?"). Parça 2 için kullanıcı "Senarist yardımcısı yardım et" dedi ve sahneler için görüntü yönetmeni alt ajanını seçti; doğaçlama replikler ("Yine bayıldı! Hızlı gidelim!", "Kızım!") onaylandı; doktor: yorgun kadın doktor; kapanış A.**

**Kullanıcı istisnası (2 Aralık 2026): 7/24 Bölüm 12 için kullanıcı "Sen çok amatör yapıyorsun, görüntü yönetmeni ve senaristin ortak çalışması lazım" dedi: B12 parçalarında senarist-yardimcisi + goruntu-yonetmeni alt ajanları birlikte (önce senarist notu, sonra görüntü yönetmeni uygular) çalıştırılır. Ajanlara dar ve dosya listeli görev verilir.**

**Kullanıcı istisnası (2 Aralık 2026, B13): "işlerini bitirince görüntü yönetmeni ve senarist yardımcısını devreye sok, tüm bölümü iyice inceleyip daha iyi hale getirsin, her alanda geliştirsin; önceki alt ajanların notlarına erişsinler; yaptıkları işlemleri kaydet, motoru geliştirmiş olalım."** B13 (724-14-*) bitince goruntu-yonetmeni + senarist-yardimcisi alt ajanları çalıştırılır; yaptıkları her kalıcı iyileştirme `docs/goruntu-kalite-rehberi.md`, `tools/hareket.py` ve motora işlenir. **B13 kredi onayı: hesaptaki 1.214 kredinin tamamı kullanılabilir** (araç yedeği korur).

**Not (1 Aralık 2026):** "Senarist yardımcısı yardım et" gibi bir rol çağrısı alt ajan başlatma isteği DEĞİLDİR; ana oturum o rolde kendisi cevap verir. Alt ajan yalnız kullanıcı açıkça "alt ajan başlat/çalıştır" ya da "...e ver" dediğinde çalıştırılır.

**Kullanıcı kararı (6 Aralık 2026): her işlemden sonra render alınmaz.** Araç/altyapı denemelerinde kontrol birkaç kareyle (kontak sayfası) yapılır; video render yalnız kullanıcı isteyince ya da parça teslimində.

**Kullanıcı kararı (23 Kasım 2026): alt ajan (Agent aracı) ÇALIŞTIRILMAZ.** Her ajan sıfırdan okuyup limiti hızla tüketiyor. Genel yönetmen, görüntü yönetmeni, ses yönetmeni ve senarist yardımcısı görevlerinin hepsini ana oturum kendisi yapar; aşağıdaki ajan tanımları yalnız görev tarifi olarak okunur.

## Görüntü kalitesi (her parçada zorunlu, alt ajan çalıştırılmasa da)
- **`docs/goruntu-kalite-rehberi.md` okunur, §8 kontrol listesi render'dan önce uygulanır.** Alt ajanın B8–B12 kalitesinin kaynağı buradadır (kurallar + kullanıcı düzeltmeleri).
- Yeni üreteçler **`dizi-studio/tools/hareket.py`** kullanır: `karakter()` (doğal duruş açık), `yuru()` (adım hızına göre süre), `jest()` (hazırlık+aşma), `don()` (önce göz sonra baş), `dinle()` (dinleyen tepkisi), `kes()/it()` (hareketli kamera), `hiz_kontrol()` (ayak kayması uyarısı).
- Kullanıcı bir hatayı düzelttiğinde kural rehbere eklenir (kalıcı olsun diye).
- **Sürekli ortam sesleri (floresan, yağmur, şehir vb.) kısık tutulur: 0,03–0,05** (kullanıcı, 3 Aralık 2026: "kulak tırmalıyordu").

- **Sahneleme film gibi (kullanıcı, 7 Aralık 2026):** gövdenin baktığı yön = hareket yönü (ileri giden karakter kameraya dönük geri geri yürümez); kamera hareketi takip/öncü/yan takip olarak buna göre kurulur; tam önden simetrik vesikalık plan yalnız bilinçli deadpan'de; 3/4, profil, sırt, omuz üstü çeşitliliği; dönüş göz→baş→gövde→ayak. **Eller gerçek anatomi** (avuç + birleşik parmaklar, doğru uzunluklar, başparmak kökü), kullanıcı kendi el fotoğrafıyla düzeltti.

## Ekip (ajanlar: `.claude/agents/`)
**Her parça (30 sn) için iş akışı (kullanıcı kararı):**
1. `senarist-yardimcisi`: senaryoya uygun doğaçlama, geçiş ve kanca fikirleri verir.
2. `genel-yonetmen`: fikirleri seçer, çekim senaryosu JSON'unu yazar.
3. `ses-yonetmeni`: sesleri, seslerdeki duyguyu ve oyuncuların duygu durumunu inceler, kontrol eder (Whisper, duygu etiketleri, miks).
4. `goruntu-yonetmeni`: dekoru, kostümleri, karakter tiplerini, kadrajı ve ışığı kontrol eder.
5. `genel-yonetmen`: hepsini son kez kontrol eder; render ve teslim.

- `genel-yonetmen`: bölümün bütünü, çekim senaryosu JSON'u, koordinasyon, render, yayın kontrolü
- `goruntu-yonetmeni`: çekimler, kamera, ışık, mekân, karakter görünümü, mimik/jest, yeni görsel varlıklar
- `ses-yonetmeni`: seslendirme (ElevenLabs öncelikli, yedek Chatterbox), müzik, ortam, efekt, miks/mastering
- `senarist-yardimcisi`: senaryoyu inceler, iyileştirme önerir (kendi başına metin yazmaz)
- `yapimci`: tempo/kanca/bütçe denetimi, keser (metin yazmaz)
- `izleyici-simulatoru`: izleyici profilleriyle saniye saniye tutundurma puanı (simülasyon)
- `dizi-hafizasi`: dizi incili, karakter incili, ipucu defteri, bölüm özetleri; süreklilik denetimi (`docs/diziler/`)

## Belgeler
- `docs/uretim-rehberi.md`: üretim hattı, komutlar, bölüm JSON formatı, tüm varlık kataloğu
- `docs/arastirma.md`: izleyiciyi tutma, senaryo, görüntü ve ses yönetimi araştırması (kaynaklı)
- `docs/strateji-izlenme.md`: izleyiciyi tutma araştırması + üretim kuralları B1–B12 + 7 kapılı süreç (K1–K7) + proje planı. **Her parça bu süreçle üretilir** (şablon: `docs/diziler/_sablon/parca-plani.md`, ölçüm: `docs/diziler/724/raporlar/olcum.md`).
- `docs/arastirma-2.md`: ses/müzik kaynakları ve lisanslar, platform kuralları, para kazanma, dağıtım
- `docs/diziler/_sablon/`: yeni dizi için incil şablonları

## Kod haritası (`dizi-studio/`)
- **Varsayılan motor 2D:** `src/studio/` (rig, sets, engine/Episode). Kompozisyon: `GKK-B1` + `--props={"episodeId":"<id>"}`
- 3D motor (deneme, yedek): `src/studio3d/` (Character3D, head, face2d, sets3d, Episode3D). Render: `--gl=swangle`
- `tools/gercek_sesler.py`: gerçek CC0 kayıtlar (BigSoundBank) · `tools/muzik_indir.py`: kamu malı müzik
- `src/studio/rig/`: karakter motoru (duygular, Türkçe dudak senkronu, jestler, saç, kıyafet, yaş, yapı)
- `src/studio/cast.json`: oyuncu kadrosu (20 karakter)
- `src/studio/sets/`: 17 mekân + eşyalar
- `src/studio/engine/`: bölüm motoru (JSON → kamera, altyazı, ses, geçişler)
- `src/studio/sheets/`: kontrol sayfaları (Kadro, Duygular, Jestler, Agizlar, Mekanlar)
- `tools/gemini.py`: ücretsiz Gemini işçisi (Claude görev verir, Gemini yazar, Claude kontrol eder). Anahtar ortamın ağ sırrında (Bearer). Ücretsiz katmanda çalışan: `gemini-2.5-flash`; pro modellerin ücretsiz kotası 0, 3.8-flash sık sık meşgul.
- `tools/elevenlabs.py`: ElevenLabs seslendirme (bütçe korumalı, çok hesaplı; durum/oyuncu-sec/ata/seslendir/efekt/replikler/ice-aktar) · `tools/ses_kontrol.py`: Whisper kontrolü
- `tools/seslendir.py`: yedek ücretsiz TTS (Chatterbox) + Whisper kontrolü + dudak senkronu
- `tools/ses_kutuphanesi.py`: müzik/ortam/efekt sentezi
- `src/studio/engine/kalite.tsx`: görüntü kalitesi katmanı (hareket bulanıklığı, ışık parlaması, alan derinliği; opt-in, `docs/uretim-rehberi.md`) · Earshot (MIT, `/opt/earshot/bin/earshot`): kodla ücretsiz ses efekti · `.claude/skills/rossark-motion-skill`: canlılık yöntemi (MIT)
- `tools/kurulum.sh`: yeni oturumda ortam kurulumu · `tools/render.sh`: render + −14 LUFS + Reels parçaları
- `public/episodes/`: bölüm JSON'ları · `public/voice/`: üretilmiş replik sesleri · `public/ses/`: ses kütüphanesi
- `bolumler/`: bitmiş videolar
- Eski prototip: `src/dizi/` (ilk Bölüm 1; yazı tipleri ve efektler hâlâ buradan kullanılıyor)

## Kullanıcı geri bildirimi — dersler (önemli)
**Kullanıcı kararı (18 Kasım 2026): 2D ile devam.** Aynı sahne 2D ve 3D (film stili) yapılıp karşılaştırıldı (`bolumler/ornek15-2d.mp4`, `bolumler/ornek15.mp4`); kullanıcı 2D'yi ve 2D karakterleri daha güzel buldu. Aşağıdaki çekim, ışık ve kurgu dersleri 2D için de geçerlidir. Sorun çıkarsa çözüm aracı terk etmek değil, profesyonelce kullanmaktır.
- Karakterler itici olmamalı: çene ve yüz hattı net, sakal maske gibi değil, eklemler hareket ederken kopmamalı, jestler pozdan poza atlamamalı (yumuşak geçiş).

İlk fragmanın (`bolumler/imza-fragman.mp4`) neden başarısız olduğu ve doğrusu:
- **Hikâye önce:** Her sahnenin amacı tek cümleyle yazılır. Kurgu doğrusal ve sesli (ElevenLabs) olur. Bağlamsız, sessiz kareler peş peşe dizilmez.
- **Çekim dili:** Önce genel/orta çekimle mekân ve kimin kim olduğu kurulur (establishing). Yakın çekim yalnızca duygu doruğunda kullanılır. Aynı ölçek art arda tekrarlanmaz. 180° kuralı uygulanır. Kıpırtısız dev yüz çekimi yok.
- **Işık:** Her sahneye bilinçli ışık tasarımı yapılır: anahtar + dolgu + arka ışık, kontrast, renk senaryosu. Soluk, düz ışık yok.
- **Hareket:** Sahnede karakter eylemi ve motive edilmiş kamera hareketi olur. Efektler (flaş, ayna, sarsıntı) yalnızca hikâye gerektirdiğinde kullanılır.
- **Okunurluk:** Yazı ve belge telefonda okunur büyüklükte olur ve ekranda yeterince uzun kalır.
- **Denetim:** Her sahne render'dan önce birkaç kareyle kontrol edilir: anlaşılıyor mu, kim nerede, ne oluyor?
- **Onay:** Büyük bir değişiklikten önce kullanıcıya tek bir sahnelik tam kaliteli örnek gösterilir.
