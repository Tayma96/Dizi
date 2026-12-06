# 7/24 Bölüm 13 (dosyalar 724-14-*): senarist yardımcısı notu (görüntü yönetmeni uygular)

Kaynak: `bolumler.md` "Bölüm 13" P1–P4 (kullanıcı metni AYNEN). İzin: B13 doğaçlama serbest; kullanıcı replikleri AYNEN kalır (P2 avukat adı Haydar).
Üreteçler: `tools/b14_dans.py` (P1, 14,1 sn), `b14_p2.py` (34,6 sn), `b14_p3.py` (30,5 sn), `b14_p4.py` (66,9 sn).
Kontak sayfaları (incelendi): `/tmp/claude-0/-home-user-Dizi/e5ae3736-a96e-5070-be70-d400c8f2090e/scratchpad/ajan/p1.png … p4.png`.
İşaretler: **[D]** sözsüz doğaçlama · **[Y]** yeni kısa replik önerisi (isteğe bağlı, kullanıcıya sorulur) · **[ES]** yeni ElevenLabs efekti · **[HATA]** gerçek filmde olmayacak hata.
Kurallar: rehber §1–§8 aynen. Ece'de ruj/sivilce yok. Anime efekti yok. Ece'ye nefes/inilti efekti EKLENMEZ (kullanıcı P1'de kaldırttı). Önceki bölümlerin şakaları tekrar edilmez.

**Genel değerlendirme:** Bölüm, komik bir yakalanma, ölüm haberi, "baban o" itirafı ve mektup gibi güçlü bir zincire sahip. Replik anları iyi oturmuş. Zayıf yanlar üç tane: (1) repliksiz geçişler hareketle doluyor ama anlam taşımıyor (P2 25,5–32,5; P3 6,6–16,0); (2) P4'ün son 34 sn'si tek bir iki kişilik çekimde geçiyor; (3) market coğrafyası çelişiyor (cüce depodan değil ters yönden geliyor, karakterler arkalarındaki kapıya bakarken kameraya bakıyor, anne kapıdan değil yandan çıkıyor). Ayrıca birkaç karede kadraj dekorun dışına taşıyor ve ekranda siyah boşluk kalıyor.

---

## 0. Market coğrafyası (P3 iç ve P4 için tek doğru; `sets/market724yan.tsx` başlığı)
- Dünya: X doğu (+), Z kuzey (+). **Arka duvar kuzeyde (Z 1,9)**. Tezgâh X −2,2…1,35. **DEPO · PERSONEL kapısı arka duvarın doğu ucunda (X 1,05–1,9)**, menteşesi sağda, depoya doğru (içeri) açılır, kolu solda. "Kasa" görünümü aynı oda: soldan sağa vitrin, monitör, sigara dolabı, kazı kazan + takvim, depo kapısı (sağ köşe).
- **Ön cam kapı (giriş) güney duvarında**, yani yan açıda kameranın arkasında ya da solunda kalır. Tam yeri `docs/diziler/724/dekor-acilar.png` ile doğrulanmalı.
- **`marketIc13` = kapı açısı.** Kamera kuzeyden güneye, girişe bakar. Bu açıda **ekranın solu doğudur**, yani **depo kameranın arkasında, SOL tarafta** kalır. P4'teki bakışlar (Ece ve anne depo gıcırtısında sola, `bak x −0,25/−0,35`) bu yüzden DOĞRU. Yanlış olan cücenin giriş ve çıkış yönü (aşağıda P4-M1).
- Dış çekimle tutarlılık: dışarıda (kamera kuzeye bakar) anne solda (batı), Ece sağda (doğu). İçeride kapı açısında Ece solda (doğu), anne sağda (batı). Bu dünya konumları tutarlı, **korunmalı**.
- **Seçenek B (önerilen, daha güçlü korku):** P4'te 6,4 sn'den sonra iç çekimler **yan açıyla** (`market724yan` / `yanKamAyarla`, kamera güneyden kuzeye) çekilir. Böylece depo kapısı kadrajda, arka duvarın sağında görünür ve tartışma sürerken arka planda yaşar (dramatik ironi). Dünya konumları korunursa yan açıda **Ece SAĞDA (doğu), anne SOLDA (batı)** olur ve depo Ece'nin arkasında kalır. Kapı açısından yan açıya geçiş 180° çizgisini atlar. Bunu meşru kılan köprü, araya giren **depo/kasa inserti (P4 1,9–6,4)**: izleyici depoyu orada görüp yeniden yön bulur. B seçilirse Berkay'ın geçtiği cam kapı için **ayrı bir karşı çekim inserti** kullanılır (karakterler kadrajda yok, yalnız kapı). İki kişilik çekimde 180° yeniden bozulmaz.
- **Seçenek A (asgari):** Kapı açısı kalır ve P4-M1, M2, M3 düzeltilir.

---

## P1 · Dans → yakalanma (14,1 sn)

### 1. Ölü an / tempo
| Zaman | Sorun | Öneri |
|---|---|---|
| 0,0–4,6 | Kamera sabit (ölçek 1,42→1,44), soru yok; kanca yalnız dans | **[D] Kapı altı ışık şeridi:** Kapının dibinde koridorun soğuk floresanından ince bir ışık çizgisi var. **2,4 sn**'de çizgide iki ayak gölgesi belirir ve durur. Ece görmez, izleyici görür (Hitchcock bombası, 2,2 sn önceden). 4,6'da kol iner. Kamera 0→4,6 boyunca yavaşça sağa kayar (x 540→575), kapıyı kadraja daha çok alır. |
| 6,5–8,7 | Ece aynı pozda donuk 2,2 sn (7,2 ve 8,0 kareleri aynı) | **[D] Yakalanma refleksi zinciri:** 6,5 donar → 7,0 gözleri aynadaki anneye kayar, geri gelir (iki kez, hızlı) → 7,5 kaldırdığı sağ el yavaşça iner ve kulağının arkasına saç sıkıştırır (kendini toparlama jesti) → 8,2 dudak içe kıvrılır, yutkunur. Ses yok (nefes efekti yasak). |
| 11,3–13,8 | "Katıl bana" hareketi 2,5 sn; geniş çekimde anne Ece'nin arkasında kalıp görünmüyor (12,0 ve 13,8) | **[HATA] Komik ödeme annenin yüzü, o görünmüyor.** Anne kapı aralığında x ≥ 860'a alınsın ya da kamera x 560→620 kaysın. Annenin hareket boyunca tepkisi [D]: 11,6 tek yavaş göz kırpma → 12,4 kapı kolunu bırakır, eli beline gider → 13,2 burnundan kısa nefes, bir kaşı kalkar → 13,8 odaya bir adım atar (P2 "yaklaşır"ın başlangıcı; hareket üstünde kesme). |

### 2. Oyunculuk / bakış
- 6,4 FARK: Ece anneyi **aynada** görür. Gözler önce kayar, baş 0,12 sn sonra gelir, ama baş tam dönmez; aynadan bakış korunur (kamera = ayna, bu doğru). Gülüş 0,3 sn'de söner, birden kesilmez.
- 6,95 "Napıyon mal.": anne konuşurken **aynadaki Ece'ye** bakar (bak x −0,14 doğru). "mal"da çenesi 2–3° aşağı iner. Kapı kolundaki eli kıpırdamaz (soğukluk).
- 8,76 Ece "Ne kadar ayıp sultanım": "ayıp"ta çene kalkar, yüz alaycı. "dans ediyorum"da omuzlar ritimle bir kez oynar ([D], müzik devam ediyormuş gibi). "katıl bana"da el yüzüne gider (mevcut).
- 7,2 ve 8,0'da iki el göğüs önünde "pati" gibi duruyor. Kurala uygun, çünkü eller birleşmiyor; ancak 7,5'ten sonra saç jestiyle kırılmalı (yukarıda).

### 3. Mantık / süreklilik
- Oda gün batımı ışığıyla aydınlanıyor, P2'deki salon penceresi ise yıldızlı gece. Aynı akşamın birkaç dakikası olduğu için **salon penceresi alacakaranlık** olmalı (lacivert gökyüzü, ufukta turuncu şerit). P3 salonda tam gece kalabilir (zaman geçti).
- P1 sonu ile P2 başı arasında süreklilik yok: P1 "katıl bana" pozunda biter, P2 Ece eller belde başlar. P2'nin ilk 0,4 sn'sinde Ece'nin eli yüzünden iner (bkz. P2).

### 4. Kanca
- **İlk 2 sn:** A) kapı altı gölgesi (yukarıda, önerilen) · B) ilk karede kalça vuruşu (0,55 S) 0,0'a çekilir, dans vuruşla başlar · C) 0,0–0,6 aynanın kenarında kapı kolunun yarım tur dönüp geri gelmesi (biri vazgeçti mi?), sonra dans.
- **Parça sonu:** annenin bir adım içeri girmesi + kesme. Yorum tetikleyici: "Annene böyle yakalandın mı?"

### 5. Ses
- Şarkıyı kullanıcı ekler. **Soru:** FARK'ta (6,4) şarkı telefon hoparlöründen çalıyormuş gibi kısılsın mı (Ece elini telefona uzatamaz, donmuştur)? Kısılırsa annenin repliği temiz duyulur.
- [ES] Koridorda terlik adımları, 2 adım, 1,0 sn, kapının arkasından boğuk (2,3–3,3).
- `b10p2_mandal_tik` ve `b13_kapi_gicirti` kalır (kısa).

---

## P2 · "Topla şu odanı" → Berkay → "Sabri?" (34,6 sn)

### 1. Ölü an / tempo
| Zaman | Sorun | Öneri |
|---|---|---|
| 0,0–0,5 | P1 pozuyla süreklilik yok | [D] Ece'nin "katıl bana" eli yüzünden yavaşça iner, eller bele yerleşir (0,0–0,45). Anne yaklaşırken Ece aynadan onu izler. |
| 18,5–25,5 | Berkay 6,9 sn konuşuyor, anne dinlerken donuk (19,0 ve 24,5 kareleri aynı) | **[D] Annenin dinleme zinciri (komik ve gerçekçi):** "Ben Berkay" → kaşlar hafif çatılır. "meslektaşız" → gözleri Berkay'ı **aşağıdan yukarı tarar** (kıyafet, ayakkabı, gözlük), baş kıpırdamaz. "cenaze işlemleri" → yüz yumuşar (`uzgun`), eli hırkasının yakasına gider. "ben geldim"de Berkay kameraya göz kırpınca **anne onun baktığı yere döner** (kameranın yanına, boşluğa), bir şey göremez, geri döner, bir kez göz kırpar. Göz kırpma şakasının gerçekçi tepkisi budur (`H.dinle` + 2× `H.don`). |
| 25,5–32,5 | 7 sn repliksiz: buyur, oturma, Ece girişi, belge kaydırma, belge yakın, anne yakın | Toplam ~1,0 sn kısaltılır ve her saniye anlam taşır: 25,6–26,4 Berkay eşikte ayakkabısını paspasa iki kez siler [D] (gerçekçi, misafir edebi). Hareket üstünde kesme → 26,5 masa. Ece girer (küpe, mevcut). **27,9 [D] Berkay'ın çift bakışı:** gözü Ece'ye kayar, belgeye döner, 0,2 sn sonra baş Ece'ye geri döner. Ece tek kaşını kaldırıp ona bakar, Berkay gözlüğünü düzeltip boğazını temizler ([ES] 0,6 sn) ve belgeleri kaydırır. Belge yakın çekimi **2,4 → 1,8 sn**; çekim vesikalıkla açılır, kâğıt kenarında annenin başparmağı fotoğrafa doğru kayar. |
| 33,8–34,6 | "Sabri?"den sonra son 0,8 sn | Ece'nin anneye dönüşü mevcut. Ek [D]: anne fotoğrafı kâğıttan yarım santim kaldırır, eli titrer, kâğıt hışırdar. Kesme kararmaya. |

### 2. Oyunculuk / bakış
- 0,5 A1 "Topla şu odanı da": anne aynadaki Ece'ye bakar, "odanı da"da çenesiyle dağınık odayı (yatak tarafını) gösterir [D]. El jesti gerekmez.
- 3,7 E1 "Divalar…": saç savurma ve parmak mevcut. "tatlım"da parmak aynadaki anneye döner, kendine değil.
- 7,1 tokat → 7,5 "Ben güzel diva döverim ama": anne vurduktan sonra elini silkeler [D] (el acıdı) ve bele koyar. Ece 0,3 sn gözleri kapalı kalır (7,2 karesi iyi).
- 10,0 "Tamammm, tamamm": başını ovma mevcut. 11,2'de Ece aynaya son bir bakış atar, saçını düzeltir (kibir yenilmedi) [D].
- 12,3 salon: anne Ece'nin odasından çıkarken **arkasından kapıyı yarıya kadar çeker** [D] (zil 12,22 J-cut, doğru).
- 17,3 "Avukat Bey?": annenin gözü Berkay'ın yüzünden önce elindeki klasöre gider (avukatı klasörden tanır).
- 27,5 **[HATA] Ece'nin girişte üst gövdesi oturan annenin başının üstüne biniyor** (karakterler iç içe). Ece daha derinden (y≈1600, boy ≈1120) annenin arkasından geçmeli ya da annenin başı açıkta kalacak şekilde x 165→220 aralığında durup sonra ilerlemeli.
- 31,9–32,5 anne yakın: önce gözler fotoğrafa sabitlenir (0,2), sonra kaşlar kalkar, en son dudak aralanır, "Sabri?" (zincir sırası).
- B12 kuralı geçerli: P2'de sır (baba) açılmaz. Annenin tepkisi şok olmalı, anlatım olmamalı.

### 3. Mantık / süreklilik
- Salon penceresi alacakaranlık olmalı (P1 notu).
- Antrede anne sağda, Berkay solda; masada anne solda, Berkay sağda. Oda değiştiği için kabul edilebilir, ama "buyur"da Berkay annenin önünden içeri geçerse (anneyle yer değiştirir) geçiş motive olur.
- Çay [D, isteğe bağlı, yeni varlık]: oturur oturmaz annenin Berkay'ın önüne bir çay bardağı koyması Türk evinde gerçekçi bir dokunuş. P3 imzada Ece bardağı kenara iter. Varlık yoksa atlanır.

### 4. Kanca
- İlk 2 sn: Ece'nin eli yüzünden iner, ama anne çoktan arkasında. İkinci yakalanma devam ediyor.
- Parça sonu "Sabri?". Yorum tetikleyici: "Anne Sabri'yi nereden tanıyor?" (iyi; değişmez).

### 5. Ses
- Tokat katmanı fazla: `whoosh` + `tokat` + `b13p3_tokat` → **tek [ES] "ense tokadı, kuru avuç içi, kısa, oda içi" 0,4 sn**. `whoosh` çıkarılır.
- `ayak_sesleri` (kütüphane) 5 kez kullanılmış → **[ES] "ev içinde terlikle parke üstünde adımlar" 2 sn** (anne) ve **[ES] "deri ayakkabı, apartman sahanlığı → parke" 1 sn** (Berkay). Ece için yalnız 2 adım, kısa.
- `kapi_zili` → [ES] "eski apartman dairesi zili, tek ding-dong" 1,2 sn (kütüphanedekinin sentetik tınısı varsa).
- `korku_vurus` (C_YAKIN+0,35) **çıkarılır**. Yerine salon ortamı 0,5 sn'de %25'e çekilir ve kâğıt titremesinden gelen hışırtı ([ES] 0,8 sn) duyulur. Gerilim sessizlikten gelir.
- Salonda ortam yok: `ortam/b7_salon_aksam` 0,12 eklenir (P3'te zaten var, süreklilik).
- [ES] Boğaz temizleme (erkek, kısa, nazik) 0,6 sn (27,9 çift bakış).

---

## P3 · İmza → market → "Baban o" (30,5 sn)

### 1. Ölü an / tempo
| Zaman | Sorun | Öneri |
|---|---|---|
| 0,0–8,7 | Annenin yüzü 8 sn aynı (1,5 / 5,8 / 7,8 kareleri) | **[D] Fotoğrafı ters çevirme (kurulum):** Ece imzayı atarken (3,5–5,0) anne vesikalığa bakar. 5,6'da işaret parmağıyla fotoğrafı **yüzüstü çevirir**, avucunu üstüne bastırır. 7,0'da Berkay kalkarken annenin gözleri hâlâ kapalı avucundadır. Ödemesi aynı parçada gelir: Ece "Sabri Abi'yi görünce şok oldun?" diye sorar. İkinci izlemede anlam kazanır. |
| 6,6–8,7 | Berkay'ın çıkışı 2 sn yürüyüş | 1,2 sn'ye inir: kalkar, ceketinin düğmesini ilikler [D], kadrajdan çıkar. Kesme hareketin üstünde, kapı kapanma sesi dış çekimin ilk karesine taşar (J-cut tersi, L-cut). |
| 8,8–13,4 | Dış çekim 4,6 sn, 3 kare neredeyse aynı (9,5 / 11,0 / 12,5) | **~3,0 sn'ye kısaltılır.** [D] Korku ayrıntısı: dükkân bomboş ama ışıkları açık; tabeladaki "7/24" neonu Ece bakarken bir kez titrer ve normale döner. Ece yutkunur. Anne tabelayı değil vitrindeki fiyat etiketlerini süzer (komik karakter tutarlılığı: B12'deki "marketimiz mi oldu" sevinci). Kamera 1,75→2,0 itişi korunur. |
| 13,4–16,0 | İç giriş 2,6 sn, yalnız yürüme | [D] Otomatik kapı annenin arkasından kapanır. Ece tezgâha bakar: **Sabri'nin hırkası tabure arkasında asılı, yanında yarım çay bardağı** (yeni küçük varlık; olmazsa yalnız boş tabure + kasa üstünde gözlük). Ece'nin gözü 0,6 sn orada kalır. P3 sonu ve P4 mektubu için duygusal kurulum. |
| 28,6–30,5 | "Baban o" sonrası 1,9 sn | Floresan uğultusu çekilir (mevcut). [D] Ece'nin gözü yavaşça tezgâhtaki hırkaya kayar (kurulumun ödemesi), göz kırpmaz, kesme. |

### 2. Oyunculuk / bakış
- 0,33 B3 "Devir işlemleri için imzanızı atın": Berkay kalemi anneye uzatır, anne almaz (donmuş). Ece kalemi "arkadan uzanıp" kapar (mevcut, iyi).
- 3,8 **[HATA] İmza yakın: kalem metin satırlarının üstünde, "Devralan imza" çizgisi sayfanın altında boş.** Kalem yolu alt çizgiye taşınmalı. Oje (pembe) görünmeli. Kol üstten giriyor, Ece arkada durduğu için bu doğru.
- 5,17 B4 "Hayırlı olsun": Berkay bunu anneye söyler, Ece'ye bir göz atar. Anne cevap vermez, fotoğrafın üstündeki avucu kalkmaz.
- 11,0 **[HATA] Ece'nin elleri göğüste birleşmiş (dua pozu).** Yerine bir el karşı kolunu tutar (kendine sarılma), öbürü gevşek kalır.
- 16,0 A5 "Demek artık burası bizim": anne iki eli belde dükkânı süzer (diva/çıkış anı, kurala uygun). "bizim"de raflara tek el jesti.
- 18,3 E3 "Evet de...": Ece'nin "Evet de" sözü küçük bir onay, ardından kuşkulu soru. "şok oldun?"da Ece anneye doğru yarım adım atar [D].
- 22,5–29,2 A6: **[HATA] Ece itiraf boyunca eli belde (25,0 karesi).** Duygu uyumsuz. Elini "Şey kızım..." (22,5) sesinin tonu değişince indirir, kollar gövdeye kapanır. Annenin hırka ucuyla oynaması (metinde var) karede okunmuyor; el hırkanın ön ucunu iki parmakla büker ve büker, en az 1,5 sn yakın kadrajda görünmeli.
- 29,8 **[HATA] Annenin yüzü kadraj kenarında yarım kesik.** Ya tamamen çıkar ya da omuz ve yarım profil üçte bir (OTS) olarak kalır.

### 3. Mantık / süreklilik
- 14,2 **[HATA] Annenin başı Ece'nin başının arkasından taşıyor** (iki baş iç içe). Anne 0,4 sn geç girsin ve x +150 kaysın.
- 14,2 / 16,5 / 20,0: **[HATA] kadrajın altında siyah boşluk** (kamera y 1260–1300 ve ölçek 1,12–1,15 iken zemin bitiyor). Kamera y sınırlansın ya da `MarketIc13` zemini aşağı uzatılsın. Aynı hata P4'te de var.
- İç camlarda çapraz çizgiler yağmur gibi okunuyor, dışarıda ise yağmur yok. Ya dış çekime de çisenti eklenir (ıslak kaldırım yansıması + [ES] çisenti ortamı; korkuya hizmet eder) ya da cam parlaması yağmur gibi okunmayacak kadar azaltılır. **Kullanıcıya sorulur.**
- Saat 20:47 (P3) → 20:51 (P4): tutarlı.

### 4. Kanca
- İlk 2 sn: Berkay'ın repliği hemen başlıyor (0,33), iyi. Annenin donuk yüzü + kalem uzatma gerilim taşıyor.
- Son: "Baban o" + hırkaya bakış. Yorum tetikleyici: "Sabri'nin baba olduğunu tahmin etmiş miydiniz?"

### 5. Ses
- `asansor_kapi` market otomatik kapısı için yanlış ses → **[ES] "market otomatik sürgülü cam kapı açılır, hava tıslaması" 1,4 sn**, kapanış için aynısı ters ya da ayrı 1,2 sn. P4'te de kullanılır.
- [ES] Neon tabela vızıltısı + tek titreme tıkırtısı 2,5 sn (dış çekim).
- `korku_vurus` (BABAN_O) **çıkarılır**. Uğultunun çekilmesi yeterli. Son 1 sn'de yalnız buzdolabı kompresörünün durma "tık"ı [ES] 0,5 sn: dükkânın sesi bile susar.
- `ayak_sesleri` → [ES] "kaldırımda iki kişi, kadın ayakkabıları" 1,6 sn (dış), "market fayansında yavaş adımlar" 1,5 sn (iç).
- `b8_kalem_*` kalır (kısa, yerinde).

---

## P4 · "Hassiktir" → cüce → mektup → anne gider (66,9 sn)

### 1. Ölü an / tempo
| Zaman | Sorun | Öneri |
|---|---|---|
| 1,9–6,4 | Depo inserti 4,5 sn; cüce tezgâh hizasında 2,5 sn yürüyor; **depo kapısı kadrajda yok** (2,8 / 5,0) | **[HATA]** Kasa görünümünde kadraj sağa kaydırılıp depo kapısı (sağ köşe) içeri alınmalı. 1,9–3,3: kapı kendi kendine aralanır, karanlık yarık, 1,4 sn kimse yok (iyi korku). 3,3'te karanlıkta önce **kırmızı külah ucu**, sonra beyaz sakal belirir. Cücenin yürüyüşü 2,5 → 1,4 sn. Araya **0,6 sn tepki inserti [D]:** anne refleksle Ece'nin bileğini yakalar, Ece elini çekmez (iki kadının ortak korkusu, gerçekçi). Cüce tezgâh üstünde değil **zeminde**, tezgâhın önünden yürümeli (şu an tezgâhın arkasında, üstünde durur gibi görünüyor). |
| 15,2–32,0 | Mektup 16,8 sn seslendirme | Yapı (mektup / Ece / mektup / anne / mektup) iyi. Eklenecek ayrıntılar: **"ben ölmüşüm demektir"** Ece'nin başparmağı kâğıt kenarını buruşturur ([ES] hışırtı). **"Kimse bir geceden uzun çalışamadı burada"** (~24–26 sn) → 1,0 sn depo inserti: aralık kapının karanlığında cücenin külahı geri çekilir, kapı tık diye kapanır [D, korku]. **"sen iki geceyi atlattın"** Ece yutkunur, gözünü kâğıttan kaldırıp depoya bakar. **"Dikkatli ol. Kurallara uy!"** tepedeki floresan bir kez titrer ([ES] 0,3 sn). **Anne okumaya çalışır [D, komik]:** omzunun üstünden eğilir, gözlerini kısar, dudakları sessizce kıpırdar, Ece'nin bileğini kendine doğru çeker, Ece geri çeker (iki kez). |
| 31,0–32,2 | Mektubun imzası "— Baban, Sabri" ekranda ama tepkisi yok | Son mektup çekimi "Baban, Sabri" satırında 0,5 sn durur. Ece'nin başparmağı "Baban" kelimesinin üstüne gelir [D]. Bölümün duygusal doruğu budur, kaçırılmamalı. |
| 32,2–66,9 | **34,7 sn tek iki kişilik çekim** (36,0 ve 45,0 kareleri aynı), kamera neredeyse ölü (1,18↔1,20) | **[HATA] Kapsama planı (aşağıda §2a).** Ece mektubu 30 sn boyunca omuz hizasında "sahne eşyası gösterir gibi" tutuyor: 34,5'te katlar, elinde aşağıda tutar. |
| 57,9–59,4 | Berkay sonrası 1,5 sn | [D] Anne yavaşça Ece'ye döner (gözler önce), "bu kim?" bakışı. Ece omuz silker, gözlerini devirir. **[Y] isteğe bağlı:** anne: "Bu kim be?" (≤0,8 sn). Önerim sözsüz kalması. |
| 64,3–66,9 | Anne çıkışı + son | §2a ve §4. |

### 2. Oyunculuk / bakış
- 0,13 E1 "Hassiktir!": P3 sonundaki şoktan çıkış. Önce nefes, sonra küfür, eli göğsünden ağzına gider [D]. **[HATA] 1,0 karesinde annenin yüzü kenarda yarım kesik** (21,0 karesinde de). Ya tamamen dışarı ya da OTS.
- 6,4–8,2 **[HATA] Cüce ayaklarının dibindeyken Ece ve anne kameraya bakıyor (7,5).** `bak y` 0,4 yetmiyor. Baş eğilmeli (`tilt` + `egil` 4–6°), anne dizlerini kırıp eğilir. Anne "Bu ne lan?!"da bir adım geri çekilir, "Oha... Çok tatlıymış!"da eğilir, elleri yanaklarında (mevcut, iyi).
- 11,15 orta parmak: kamera cüceye itiyor ve iki kadının başı kadraj dışında kalıyor (11,3). Bu kabul edilebilir, ama **hemen ardından 0,7 sn anne yakın** gelmeli: ağzı açık, elleri hâlâ yanaklarında donmuş, sonra yavaşça iner. "Edepsiz!" bu çekimde gelir.
- 21,0 Ece okurken gözleri mektupta değil, ileri bakıyor. `bak` mektubun ekran konumuna (sağ alt) çevrilsin.

#### 2a. 32,2–66,9 kapsama ve sahneleme (replikler AYNEN)
| Zaman | Replik | Çekim | Eylem [D] |
|---|---|---|---|
| 32,3 | A4 "Ne diyooo, oluum?!" | Anne tek, orta-yakın | Kâğıda değil boşluğa sorar. Eli alnında. |
| 34,5 | E2 "Anne, eve gitmen lazım." | İki kişilik orta (ölçek değişir) | Ece mektubu katlar, kararlı. |
| 37,0 | A5 "Ne evi kızım?…" | Ece omzu üstünden anne (OTS) | Anne her soruda yarım adım yaklaşır. "hayırdır"da çenesi kalkar. |
| 41,1 | E3 "Sonra anlatırım." | Ece tek, yakın | Ece söylerken **gözü önce depoya kayar** (sol arka). |
| 41,6–42,6 | — | **Depo inserti 1,0 sn** | Depo kapısı aralık, karanlıkta cücenin porselen yüzü yarım görünür, gülümseme hep aynı. Kapı yavaşça kapanır. (Seçenek B'de bu, arka planda iki kişilik çekimin içinde olur.) |
| 42,7 | A6 "Yok öyle bi şey!…" (6,1 sn) | İki kişilik orta → "Yürü"de hafif itme | "Yürü, eve gidiyoruz"da anne Ece'nin bileğini tutup çeker, Ece ayaklarını yere basıp direnir (bir adım kayar). "satıyoruz"da anne bırakır, elini beline koyar. |
| 49,1 | E4 "Eee, sonra para…" (6,6 sn) | Ece tek, orta | "Ece dönüp": anneye döner. "slime"da iki eliyle hamur yoğurur gibi yapar (gerçek insan taklidi, kısa). "yapay zeka animasyonu"nda başparmağıyla telefon kaydırma taklidi. Anne arka planda gözlerini kısar. |
| 55,4–57,9 | B1 "Animasyon işi kazandırmıyo!" | **Cam kapı karşı çekimi** (karakterler yok) → iki kişilik | Berkay kaldırımda yürürken sensöre yaklaşır, kapı onun için kendiliğinden açılır, bağırır, hiç durmadan yürür gider, kapı arkasından kapanır. **[HATA düzeltmesi]** Ece ve anne sesle **arkalarına döner** (sırt ya da yarım profil kameraya), kameraya bakmazlar. |
| 59,4 | E5 "Anne, bana güven. Git." | Ece–anne yakın iki kişilik (bölümün en yakın ölçeği) | Ece annenin elini tutar (tek el). "Git"te eli bırakır. |
| 62,2 | A7 "(Üff...) Tamam." | Anne tek | Önce uzun burun nefesi, sonra "Tamam". Ece'nin saçını kulağının arkasına sıkıştırır [D, annelik]. |
| 64,3–66,9 | — | Geniş, kapı açısı | **[HATA düzeltmesi]** Anne ekranın sağından değil, **arka plandaki cam kapıdan** çıkar. Kapı açılır, eşikte yarım döner, bir an bakar, çıkar. Kapı kapanır. Ece yalnız kalır, mektuba bakar, sonra depoya döner. Son (§4). |

### 3. Mantık / süreklilik
- **P4-M1 [HATA] Cüce ekranın sağından giriyor (x 1080) ve sağa çıkıyor.** Bakışlar ise doğru biçimde sola (depoya) gidiyor. Kapı açısında depo kameranın sol arkasında olduğu için cücenin **soldan girip (x −120 → 600) soldan, yani depoya doğru çıkması** gerekir. Ece'nin cüceyi izleyen dönüşü de sola olur (`H.don(ece, CUCE_GIT+0,2, …, (-0,25, 0,2, 0))`), annenin "Edepsiz!" işareti de sola. Seçenek B'de cüce kadrajın içinde, arka duvardaki depo kapısından çıkar.
- **P4-M2 [HATA] Berkay arka plandaki cam kapıda, ama Ece ve anne kameraya bakıyor (56,5).** Başlar ve gövdeler arkaya dönmeli.
- **P4-M3 [HATA] Anne sağa yürüyüp çıkıyor**, oysa çıkış kapısı arka planda ortada. Anne arka plana yürümeli (boy ve y küçülerek, rehber §3 derinlik).
- **[HATA] Siyah boşluk:** 2,8 ve 5,0 karelerinde sağda/solda dekor kenarı görünüyor (kasa görünümü), 7,5 / 11,3 / 36,0 / 45,0 karelerinde altta siyah şerit var. Kamera dekor sınırına kilitlenmeli (genel kural olarak `hareket.it()` içine sınır denetimi önerilir; rehber §8'e madde: "kadrajda dekor dışı siyah yok").
- Ece mektubu 21–66 sn boyunca aynı yükseklikte tutuyor: el pozları değişmeli (katlar, aşağıda tutar, annenin elini tutarken öbür eline geçirir).
- Kasa görünümündeki takvim "KASIM 19". Bölümün iç zamanıyla çelişiyorsa (önceki bölümlerin tarihi) düzeltilsin ya da sayfa koparılmış/boş gösterilsin. Dizi hafızasıyla doğrulanmalı.

### 4. Kanca
- **İlk 2 sn:** "Hassiktir" anında, iyi. Ek: 1,6 sn'de depo gıcırtısı replik biter bitmez başlasın (şu an 1,9).
- **Bölüm sonu cliffhanger seçenekleri:**
  - **A (önerilen):** Ece yalnız; dükkânın uğultusu. Ece depoya döner. Depo kapısının kolu **içeriden yavaşça aşağı iner** ve bırakılır ([ES] metal kol 0,8 sn). Kapı açılmaz. Ece'nin yüzü, kararma.
  - **B:** Ece mektubu cebine/eline katlarken arkasında, kadrajın kenarında cüce sessizce tezgâhın ucunda durmaktadır, yüzü bu kez Ece'ye dönük. Ece fark etmez. Kararma.
  - **C:** Floresanlar dükkânın dibinden kapıya doğru sırayla, birer birer söner, Ece'nin tepesindeki son lamba titrer. Kararma.
- Yorum tetikleyici: "Sabri'nin kuralları ne olabilir? Tahmin et." (video açıklamasında; ekranda yazı istenirse kullanıcıya sorulur).

### 5. Ses
- `whoosh` (PARMAK) **çıkarılır** (çizgi film hissi). `b12p2_tik` yerine **[ES] "porselen bibloya hafif tırnak tıklaması / seramik tıkırtı" 0,3 sn**. Cücenin her hareketinde çok kısa seramik sürtünmesi (porselen olduğu için gerçekçi ve ürkütücü).
- `b10e_cuce_adim` kalır (B10 sürekliliği), ancak süreler kısalan yürüyüşe göre kırpılır.
- `el_kagit` (C_MEK1−0,3) → **[ES] "mühürlü zarfın mum mührü kırılır, kâğıt açılır" 1,0 sn**.
- `asansor_kapi` ×2 → P3'teki [ES] otomatik kapı sesi.
- `ayak_sesleri` (anne çıkış) → [ES] "market fayansında uzaklaşan kadın adımları" 2 sn.
- [ES] Floresan titreme tıkırtısı 0,3 sn ("Kurallara uy!").
- [ES] Depo kapısının kolu içeriden iner ve bırakılır 0,8 sn (son).
- Sabri'nin mektup sesi: kâğıt hışırtısıyla bindirilmeli, arka plan ortamı %60'a inmeli (iç ses netliği).

### Kredi
Önerilen yeni ElevenLabs efektleri toplam ~14 adet, ~17 sn. Önce `tools/elevenlabs.py efekt` kuru tahmini yapılır (B13 onayı: hesaptaki 1.214 kredinin tamamı kullanılabilir; araç yedeği korur). Bütçe yetmezse öncelik: otomatik kapı, tek tokat, mühür kırılması, porselen tık, depo kolu, terlik adımları.

---

## 6. Görüntü yönetmeninin ilk yapacağı 12 madde (öncelik sırası)
1. **Siyah boşluk / dekor dışı kadraj** (P3 14,2–20; P4 2,8, 5,0, 7,5, 11,3, 36, 45): kamera sınırı ya da zemin uzatma. Rehber §8'e kalıcı madde.
2. **P4 coğrafyası:** cüce SOLDAN (depo tarafından) girip soldan çıkar (P4-M1); kasa insertinde depo kapısı kadrajda ve aralanıyor; cüce zeminde yürür, tezgâh üstünde değil. (Ya da Seçenek B: 6,4 sonrası yan açı, depo arka planda.)
3. **P4 32,2–66,9 tek çekimi kır:** §2a kapsama tablosu (anne tek, OTS, Ece tek, depo inserti, cam kapı karşı çekimi, yakın iki kişilik).
4. **P4 Berkay anında başlar arkaya döner (M2); anne arka plandaki cam kapıdan çıkar (M3).**
5. **P1 "katıl bana"da anne görünür olsun** ve tepki zinciri (göz kırpma → kolu bırakma → kaş → içeri adım).
6. **P3 6,6–16,0 ölü bölge:** annenin vesikalığı yüzüstü çevirmesi; Berkay çıkışı 1,2 sn; dış çekim ~3 sn + neon titremesi; içeride Sabri'nin hırkası/çayı kurulumu ve P3 sonunda ödemesi.
7. **P2 25,5–32,5:** paspas, Berkay'ın çift bakışı + boğaz temizleme, belge yakın 1,8 sn ve başparmağın fotoğrafa kayması; Ece girişinde annenin başıyla iç içe geçme düzeltmesi.
8. **P2 Berkay'ın uzun repliğinde annenin dinleme zinciri:** kıyafeti tarama, "cenaze"de yumuşama, göz kırpmada kameranın yanına bakıp boşluk bulma.
9. **Kadraj kenarında yarım yüzler** (P3 29,8; P4 1,0, 21,0) ve iç içe başlar (P3 14,2) düzeltmesi.
10. **Duygu/jest uyumsuzlukları:** P3 itiraf boyunca Ece'nin eli belde → iner; P3 11,0 göğüste birleşen eller; P4 7,5 cüceye bakmayan yüzler; P4 21,0 mektuba bakmayan gözler; mektubu 30 sn omuzda tutma.
11. **Mektup doruğu:** "Baban, Sabri" satırında 0,5 sn tutma + başparmak; "Kimse bir geceden uzun…"da depo inserti; "Kurallara uy!"da floresan titremesi; annenin omuzdan okuma şakası.
12. **Ses temizliği:** P2 üçlü tokat → tek; `whoosh` ve `korku_vurus` çıkar; `asansor_kapi` → otomatik kapı [ES]; `ayak_sesleri` → [ES] adımlar; mühür, porselen tık, depo kolu [ES]; P2 salon ortamı. Ayrıca P1 kapı altı ayak gölgesi kancası ve P4 son cliffhanger (A).

## 7. Kullanıcıya sorular
1. Market iç çekimleri: Seçenek A (kapı açısı kalır, yalnız yönler düzeltilir) mı, B (P4'te 6,4 sonrası yan açı, depo arka planda) mı?
2. Camdaki çizgiler yağmur mu? Yağmursa dış çekime de çisenti eklensin mi?
3. P1'de anne kapıyı açınca şarkı kısılsın mı?
4. P4 sonu: A (kol içeriden iner), B (cüce Ece'nin arkasında), C (lambalar sırayla söner)?
5. P4 57,9'da anneye "Bu kim be?" [Y] eklensin mi, yoksa sözsüz mü kalsın (önerim sözsüz)?
6. P2'de çay bardağı ve P3'te Sabri'nin hırkası için yeni küçük varlıklar çizilsin mi?
