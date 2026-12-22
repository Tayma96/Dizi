# 7/24 B21 "Ziyaret Saati": çekim ve ışık planı (görüntü yönetmeni, 22 Aralık 2026)
Senaryo: `b21-senaryo.md` v2 (replikler aynen). Görsel ayrıntıların tamamı [D]; hikâyeyi ya da repliği değiştiren öneriler §Kararlar'da ayrıca sorulur.
**Karakterler ve market önceki bölümlerdekiyle birebir aynı görünür** (kullanıcı kararı). Yeni olan yalnız ışık, gölge, derinlik, kamera ve hareket.

## 0. Bölümün görsel dili
**Kısaltmalar.** UGP çok geniş · GP geniş · BP boy · DP diz · BeP bel · GöP göğüs · YP yüz · ÇYP çok yakın · DET ayrıntı · OÜ omuz üstü. Art arda iki çekim aynı ölçekte değildir.

**Üç ışık hâli**
| Hâl | Nerede | Kural |
|---|---|---|
| **IŞIKLI** (gerçek) | Oda 24, koridor, S4 montajı, S11, S12 | Ana ışık + dolgu + kenar, düşen gölge, alan derinliği, hafif el kamerası, gren |
| **DÜZ** (Ece'nin zihni) | S7 market, S12 son plan | Dizinin 1–20 hâli: gölge yok, ışık yok, gren yok, netlik her yerde. Kamera tripod. Karakter hareketi 2'şer kare (15 fps), kamera 30 fps |
| **KARIŞIK** | S7.12'den S10'a | Dünya DÜZ kalır; yalnız gerçek olan ışık alır ve gölge düşürür |

Konturlar iki hâlde de vardır (rig aynı). Farkı ışık ve gölge taşır; bu yüzden 7.1 ile 4.2 **aynı kadrajdır**.

**İki kural, iki ipucu (izleyici geri dönüp yakalasın)**
- **LED:** kart okuyucunun ışığı gerçek girişte yeşil + bip, sahte girişte kırmızı kalır. S1, S5, S12 kırmızı; S11 yeşil. Kapı kadrajdaysa LED de kadrajdadır, flu bile olsa.
- **GÖLGE:** gerçek olanın gölgesi vardır. Sahte Meriç'in ve sahte annenin yoktur. Kamera bunu göstermez, saklamaz.

**180° (Oda 24).** Eksen: Ece'nin yatağı ↔ kapı. Kamera hep dolap tarafında. **Ece kadraj solunda, sağa bakar; kapı ve ziyaretçiler sağda, sola bakar.** S1–S2 ters kurulduysa bütün oda planları birlikte aynalanır. Markette anne/kasa solda, giriş sağda, depo ortada arkada.

**Oda 24 ışığı.** Ana ışık pencereden soğuk ay (`#a9c0e6`), panjur çizgileri duvarda. Kapı aralığından nötr koridor dolgusu. Kırmızı LED tek sıcak nokta. Şaka planında dolgu bir kademe açılır, korkuda kapanır.

**Rig'in sınırları (plan bunlara göre kuruldu)**
- Bahçe cücesinin yüzü **hiç değişmez** (`^^` göz, donuk gülüş). Duygu yalnız `kafa`, `egil`, `kol`, tempo ile verilir. Komik olan da budur: S5'te heykel olmak için yalnızca dururlar.
- Canavarın (`Yaratik`) mimiği yoktur: `agiz`, `gozIsik`, `egik`, `govdeEgil`, `comel`, `uzan`. Kolu omuzdan döner, dirsek hedefi yoktur; mendil, telefon, banknot planları göğüsten yukarı ya da el ayrıntısıdır. Oda 24'te (tavan 2,8 m) ölçek ~0,78.
- Ece yatakta `hideLegs` + yorgan. Dehşet için `dehsetGercek`/`korkuGercek` (`korkmus` öfkeli okunur). Gözyaşı `yasGercek`; `tears` ve `sweat` kullanılmaz.
- Her dönüş: önce `lookX`, 0,1 sn sonra `yaw`, 0,2 sn sonra gövde. Jest: 0,1 sn hazırlık, 0,3 sn hareket, %7 aşma, yerleşme.
- Altyazı bandı y 1330–1530: hiçbir yüz, LED ya da okunacak yazı bu banda girmez. Yüz merkezi y 620–820.

**Süre uyarısı.** Senaryodaki sahne süreleri toplamı 370 sn (6:10), hedef 4:30–5:00. Aşağıdaki plan S3–S12'yi **265 sn**'ye indirir; S1–S2 39 sn olursa toplam **5:04**. Kısalan yer repliklerin arası; replik kesilmedi.

## S1–S2 için öneriler
1. **LED önce tek başına görünsün:** ilk 1 sn yalnız siyah ve kırmızı nokta. Kural izleyicinin gözüne yerleşir.
2. **Kapı kolunun gölgesi** Ece'nin yüzünden geçsin: kolu iki kez göstermeden "iniyor" anlaşılır.
3. **Koridor ışıkları** sönerken aralık kısalsın (0,7 → 0,5 → 0,35 → 0,2 sn), sonuncudan sonra **1 sn tam sessizlik**, ancak ondan sonra "Hoş bulduk."
4. **Parmaklar yavaşlasın:** ilk üçü eşit, dördüncü bir vuruş geç. Baş kapıdan girerken ağız kapalı, `gozIsik` 0; ilk göz parıltısı yatağın üstüne eğilince.
5. **"Dedim ben size!" tek plan olsun:** karanlık kapı boşluğu sabit durur; önce üç külah ucu, sonra üç cüce, en son yürüyerek güvercin (kanat çırpmadan) girer.

## S3 · Ziyaret (24 sn, IŞIKLI, komedi: dolgu açık)
**Amaç:** korkutucu şeylerin birer hasta ziyaretçisi gibi davranması. Sabit geniş plan ana kadrajdır; komik olan sessizliktir.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 3.1 | 3.0 | GP, göz hizası, simetrik | Tripod: misafirlik düzeni bir bakışta okunsun | Üç tabure "tak, tak, tak". Cüceler **aynı anda** oturur (`egil` 0→14→0). Canavarın başı tavanda yana kırık (`egik`). Ece yorgan çenesinde | Ay + açık dolgu; canavarın gölgesi bütün duvar | Hareketin üstünde kes | — |
| 3.2 | 1.6 | DET, üstten | Sabit | Cüce kolu uzanır (`mektup` pozu), kolonya şişesi. Ece'nin avcı **kendiliğinden** açılır, sonra Ece avcuna şaşırır | Şişede tek parlama | Kes | (şıpırtı) |
| 3.3 | 4.6 | GP, 3.1'in aynısı | Hiç kıpırdamaz: ziyaret sessizliği | 2,6 sn kimse konuşmaz. Sırayla: cüce 1 tavana, cüce 2 yere, cüce 3 saate bakar (`kafa`). Güvercin demirde muz soyar. Ece'nin gözleri tek tek dolaşır | Aynı | Kes | "Odan da ferahmış." |
| 3.4 | 3.0 | YP, alttan, canavar | %4 sürünme: kötü bir şey söyleyecek sanılır | Baş yavaşça iner, `agiz` .15 | Dolgu kapanır, `gozIsik` .3 | Kes | "Bizim bi arkadaş vardı. O da böyle iyiydi." |
| 3.5 | 1.0 | BeP Ece | Sabit | Göz ona, sonra kaş (`tekKas` .5) | Normal | Kes | "Ee?" |
| 3.6 | 1.4 | ÇYP canavar | Sabit, tutuş | Hiç kıpırdamaz, ağız tek kez açılıp kapanır | Göz parıltısı söner | Sert kes | "Öldü." |
| 3.7 | 2.4 | GöP Ece | 0,2 sn sonra çarpma zum (bölümde tek) | Baş geri, `ofkeli`, `ellerAcik` | Dolgu geri gelir | Kes | "Moral vermeye mi geldiniz lan siz?" |
| 3.8 | 2.6 | OÜ: önde üç külah flu, Ece net | Hafif sağa kayma: külahlar arasından Ece | Omuz düşer (`omuzDus` .4), `yorgun`. Üç külah aynı anda öne eğilir | Panjur çizgisi Ece'nin gözünde | Kes | "Siz yoksunuz ki. Doktor söyledi." |
| 3.9 | 1.2 | DET, yer | Sabit; muz kadraja düşer | Muz seker, yerleşir. Kadraj kenarında güvercinin çıplak ayağı bir adım geri | Zeminde yumuşak gölge | Ses "plap" | — |
| 3.10 | 3.2 | DP canavar + yatak ucu | Yavaş geri çekilme: koca şey küçülür | El kalbe (`uzanSol`), omuzlar çöker (`comel` .15) | Kenar ışığı yumuşar | Kes | "İnsanın yüzüne söylenir mi bu?" |

**Ekilen ipucu:** 3.3'te cüce 3'ün baktığı duvar saati 03:07'dir (S12'deki kayıt anı).

## S4 · Niye geldiler (32 sn, IŞIKLI; montaj sıcak market ışığı)
**Amaç:** dört hızlı şaka, sonra ışığın çekilip asıl korkunun ilk kez adının geçmesi. **Montaj ışıklı çizilir:** DÜZ market ilk kez S7'de görülmelidir, yoksa 5. ters köşe yanar.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 4.1 | 3.4 | BP, yandan | Tripod: fizik şakası tek karede | Canavar yatağa çöker; yatak ucu kalkar, Ece ona doğru **kayar**, yastığını tutar. Dev parmakta küçücük mendil | Ay + dolgu | Müzik girer | "Sen gidince dükkâna biz baktık kızım." |
| 4.2 | 3.0 | GP, kasa cephesi (**7.1 ile aynı kadraj**) | Tripod | Canavar tezgâhta kambur. Müşteriyi koltuk altından kaldırır, okuyucudan geçirir, öbür yana indirir. Müşteri yalnız gözünü kırpar | Sıcak floresan, gerçek gölgeler | **BİP** üstünde kes | — |
| 4.3 | 2.0 | DET terazi | Sabit | Güvercin terazide dik durur (poz `yan`); ekran 0,450. Karnını içeri çeker: 0,445 | Ekran yeşili gövdede | Kes | — |
| 4.4 | 2.0 | BP raf | Sabit | Ürünlerin arasında cüce, etiket 39,90. Bir el uzanır, cüceyi alır. Yüzü değişmez | Raf ışığı | Kes | — |
| 4.5 | 2.8 | YP canavar + ahize | Sürünme: ciddi dram gibi | Ahize avcunda kürdan kadar. Baş iner, `gozIsik` titrer | Masa lambası alttan | Kes | "KDV mi? O da mı bizden?" |
| 4.6 | 3.4 | UGP, tezgâhtan kapıya | Sabit; gölge içeri uzar: gerçek korku dili | Camda çantalı siluet. 0,8 sn donma, sonra hepsi **tek hareketle** tezgâhın altına. Bir külah ucu dışarıda kalır, bir el onu çeker | Işık yalnız kapıdan, uzun gölge | Siyaha değil, gölgenin karası odanın karasına bağlanır | "Maliye!" |
| 4.7 | 1.6 | GöP Ece | Sabit | `supheli`, omuz silker (`omuzSilk`) | Oda | Kes | "Yeseydin." |
| 4.8 | 2.6 | YP canavar | Sabit | Hayır anlamında yavaş baş; ağız utanır gibi kapanır | Oda | Kes | "Onu yemek olmaz. Faizi var." |
| 4.9 | 2.0 | BeP Ece | Hafif itme: bölümün ilk gülüşü | Direnir (`zorGulumse`), burnundan kaçar, `gulen` + `kahkaha` .3. Eliyle ağzını kapatır | Dolgu en açık hâli | Gülüşün ortasında kes | (gülüş) |
| 4.10 | 2.6 | ÇYP canavar | Durur. Müzik kesilir | `gozIsik` .5 → 0. Cücelerin külahları kadraj altında kıpırtısız | Dolgu 0,6 sn'de çekilir | Sessizliğe kes | "Sonra depodaki uyandı." |
| 4.11 | 1.8 | GP depo karanlığı | Çok yavaş itme | Karanlıkta gözler **tek tek değil, hepsi birden** açılır (`CanavarGozler`, B19) | Yalnız göz parıltısı | Gözler kapanır = siyah | — |
| 4.12 | 4.8 | DP iki kişi | Tripod | Canavar ellerini dizinde birleştirir, yatağa sığmaya çalışır. Ece ona yandan bakar. Cüceler ve güvercin aynı anda Ece'ye döner | Ay ışığı | Ayak sesiyle kes | "Kızım... bize de bi yatak yazdırsan?" / "Otel mi burası abi?" / "Psikolojimiz bozuldu." |

**Ekilen ipucu:** 4.2'deki müşteri okutulunca **bip der** (gerçek). Kural burada şaka olarak öğretilir, S7'de silah olur.

## S5 · Doktor (42 sn, IŞIKLI, komediden dehşete)
**Amaç:** ilk yarı saklanma komedisi, ikinci yarı bölümün en korkutucu sessizliği. Dönüm 5.12.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 5.1 | 2.6 | GP, 3.1 kadrajı | Tripod: dönüşüm tek karede | Ayak sesi. Cüceler **yalnızca durur**. Canavar katlanır (`comel` 1), yorgan üstüne iner: koltuk. Güvercin başına abajur geçirir, lamba yanar | Abajurdan sıcak küçük halka | Kes | (ayak sesi) |
| 5.2 | 2.2 | DET kapı: kol + LED | Sabit, alçak | Kol iner. **LED kırmızı kalır.** Kapı sessizce açılır | Kırmızı nokta + koridor çizgisi | Kes | — (ses yok; müzik yok) |
| 5.3 | 2.6 | BP Meriç eşikte | Sabit | `mutlu`, `pano` elinde. İçeri iki sakin adım | Arkadan koridor ışığı; **gölgesi yere düşmez** | Kes | "Uyumadın mı Ece?" |
| 5.4 | 1.2 | GöP Ece | Sabit | `sahteGulus`, gözler koltuğa kaçar, geri gelir | Oda | Kes | — |
| 5.5 | 3.4 | DP Meriç + koltuk | Tripod | Oturur; koltuk 2 cm çöker, sonra **nefesini tutar**. Kolçaktaki battaniye altından bir parmak kalkıp yavaşça geri iner | Abajur ışığı titrer | Kes | "Koltuk sıcakmış." |
| 5.6 | 1.6 | YP Ece | Sabit | Yutkunur (`yutkun`), gülüşü bozmaz | Oda | Kes | "Demin kalktılar." |
| 5.7 | 2.8 | OÜ: önde üç cüce flu, Meriç net | Odak Meriç'ten cücelere kayar | Baş cücelere döner; gözler dönüşü 0,3 sn **geç** izler (doğal sıranın tersi: tekinsiz) | Panjur çizgileri | Kes | "Bahçedekiler niye burada?" |
| 5.8 | 1.6 | DET cüce yüzü | Sabit | Donuk gülüş. Çok hafif porselen titremesi, ince tıkırtı | Sırda LED'in kırmızı yansıması | Kes | Ece (dışarıdan): "Üşümüşler." |
| 5.9 | 2.8 | GöP Meriç | Sabit | Panoyu kapatır; `mutlu` hiç değişmez | Normal | Kes | "İyi haberim var. Taburcu oldun." |
| 5.10 | 1.6 | YP Ece | Küçük itme | Göz büyür, gerçek `gulen` | Işık yarım kademe ısınır | Kes | "Harbi mi?!" |
| 5.11 | 2.2 | BeP Meriç | Sabit | Baş hafif yana (`tilt` 6) | Sıcaklık kalır | Kes | "Annen seni almaya geldi." |
| 5.12 | 3.0 | YP Ece | **Dolly zoom** (bölümde tek): dünya üstüne kapanır | Gülümseme yüzünde kalır, **gözleri çekilir**: önce LED'e, sonra yere (gölge yok), sonra Meriç'e | Isı söner, dolgu kapanır; ortam sesi biter | Bakış yönünde kes | — |
| 5.13 | 1.0 | DET LED | Sabit | Kırmızı. Değişmez | Tek nokta | Kes | — |
| 5.14 | 2.8 | GöP Ece | Sabit | Gülümseme durur, dudak titrer (`dudakTitre` .4), yorganı sıkar | Ay, sert | Kes | "Meriç Bey... siz gelirken kapı bip demedi." |
| 5.15 | 6.6 | YP → ÇYP Meriç, tek plan | Kesintisiz sürünme (6 sn, sabit hız) | 3 sn yalnız gülümser: `kirpmaz`, nefes 0. Sonra replik (ağız `cene` ile menteşe gibi açılır). Son 1 sn `sirit` 0→1: gülümseme yüzün kenarını geçer | Kenar ışığı söner, yüz alttan soluk; gözde LED | Kopuşa kes | "Annen bekliyor Ece." (ses ikileşir) |
| 5.16 | 4.0 | GP, 5.1 kadrajı | 0,4 sn sabit, sonra sarsıntı + sağa savrulma | **Koltuk ayağa kalkar.** Meriç yere değil duvara düşer ve orada kalır. Yorgan havada, cüceler çözülür, Ece koltuk altında | Abajur düşer, ışık yuvarlanır | Savrulmanın içinde kes | "Kaç kızım!" |

**Kurulum:** izleyici yaratıkların doktordan saklandığını sanır. **Ekilenler (plan başına bir tane):** LED kırmızı 5.2 · gölge yok 5.3 · koltuk nefesini tutar 5.5 · göz geç döner 5.7 · cüce titrer 5.8.
**Kural:** 5.12'den 5.15'in sonuna kadar şaka ve müzik yok.

## S6 · Kaçış (14 sn, IŞIKLI, en karanlık)
Yön: kaçış hep soldan sağa. Koridor `servis` seti; ilaç odası z 9.4, sağ duvar.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 6.1 | 2.6 | BP, alçak, önden | Geri giden öncü kamera, adım vuruşlu elde | Canavar kameraya koşar, Ece koltuk altında yatay. Önde güvercin **yürüyerek ama en hızlı** | Arkadan floresan, uzun gölgeler öne | Kes | (soluk) |
| 6.2 | 1.4 | DET, yer hizası | Yan takip | Altı küçük çizme, tıkır tıkır. Biri kayar, öbür ikisi hızını kesmeden kollarından taşır | Karo yansıması | Kes | — |
| 6.3 | 2.2 | UGP, Ece'nin gözünden (baş aşağı) | Titrek; ufuk ters | Beyaz önlük **tavanda**, dört uzuv, baş 180° dönük gülümser. Her lamba sönüşünde bir panel yakın | Paneller arkadan öne söner | Son panel sönerken kes | — |
| 6.4 | 1.2 | YP Ece, baş aşağı | Sabit | `dehsetGercek`, saç yukarıdan sarkar (`sacEk`) | Yanıp sönen beyaz | Kes | (nefes) |
| 6.5 | 2.0 | BP, yandan | Yan takip, kapıda durur | İLAÇ kapısının altından turuncu çizgi yere yayılır; canavar kayarak durur | Soğuk koridora tek sıcak ışık | Kes | — |
| 6.6 | 2.4 | GP, kapının içinden dışarı | Sabit | Dalarlar. Kapı kapanırken aralıkta gülümseyen yüz, iki kare. Kapanır | Turuncu ters ışık | Kapının karasıyla siyah | (kapı) |
| 6.7 | 2.2 | YP Ece, sırtı kapıda | Sabit | Nefes nefese, gözleri kapalı. Açar, yana bakar: **kimse yok** | Son karede ışık ve gölge **bir anda** gider: DÜZ | Aynı kadrajda hâl değişir | — |

**Kostüm:** Ece 6.7'nin son karesinde `ece_hasta20`den `ece_sivil`e (hardal kazak) geçer; duruş ve yüz milim oynamaz.

## S7 · Market (38 sn, DÜZ → KARIŞIK)
**Amaç:** izleyicinin 20 bölümlük evinin güvenli değil, sahte olduğunu görmesi. Çok az hareket, çok az ses.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 7.1 | 3.2 | GP, **4.2 ile aynı kadraj** | Tripod; 15 fps karakter | Ece sağdan girer, durur. Market kusursuz ve boş. Saat 03:07, iki nokta yanıp sönmez | DÜZ | Kes | — |
| 7.2 | 2.8 | YP Ece + elleri | Sabit | Eller yüz altına kalkar (`ellerAcik`), çevirir; konturuna bakar gibi | DÜZ | Kes | "Burası hep böyle miydi?" |
| 7.3 | 2.4 | BeP anne kasada | Sabit | `anne724`, `mutlu`. Ellerini tezgâhta birleştirir | DÜZ, sıcak renk; tezgâhta gölgesi yok | Kes | "Hoş geldin kızım." |
| 7.4 | 1.2 | ÇYP Ece gözleri | Sabit | Göz bebeği titrer, dolmaz | DÜZ | Kes | — |
| 7.5 | 4.4 | DP anne | Fark edilmez itme (%3): tek hareketli şey kamera | Çay bardağını iter; buhar düz bir çizgi. İki cümle arasında hiç kırpmaz | DÜZ | Kes | "Çay koydum. Otur." / "Burada sabah olmuyor. Kimse de ölmüyor." |
| 7.6 | 2.8 | GP iki kişi, tezgâh arada | Sabit | Ece üç adım atar, elini tutar. Eller tezgâhın üstünde, kadrajın tam ortası | DÜZ; yalnız Ece'nin ayağında eski usul oval gölge | Kes | "Elin buz gibi." |
| 7.7 | 1.4 | YP anne | Sabit | `mutlu`, baş 6° yana. **5.11'in aynısı** | DÜZ | Kes | "Isıtırsın." |
| 7.8 | 3.2 | DET eller + okuyucu | Sabit, uzun | Ece'nin sağ eli bakmadan okuyucuyu bulur (kasiyer alışkanlığı), annenin bileğine tutar. Tık. Kırmızı çizgi yalnız kumaşta. 0,8 sn. Bir daha. Tık | Tek renk: kırmızı çizgi | Sessizlikte kes | — |
| 7.9 | 2.0 | GöP Ece | Sabit | Gözler okuyucuda, sonra annede. `dusunceli` → boş | DÜZ | Kes | "...Bip demedi." |
| 7.10 | 1.8 | YP anne | Sabit | Yalnız ağız oynar, yüzün geri kalanı resim | DÜZ | Kes | "Ne dedin yavrum?" |
| 7.11 | 3.4 | ÇYP Ece | Tamamen durur; 1,2 sn sessizlik, sonra replik | Çenesi titrer, **ağlamaz** (ilk ağlayış S11'in) | Cümle biterken Ece'nin yüzüne **ilk gölge** düşer | Kes | "Benim annem öldü." |
| 7.12 | 4.0 | BeP anne | Yavaş alttan yükselme: büyüyor | Konturlar yüzden tel tel soyulur, iplik gibi yere düşer. Altından ışıklı hâli çıkar. Hırka düğme hizasından iki yana çene gibi açılır, düğmeler diştir. Gülümseme aynı | KARIŞIK: yalnız o ışıklı, soğuk alt ışık; ilk kez gölgesi olur ve gölge insan değildir | Raf devrilmesiyle kes | — |
| 7.13 | 2.8 | GP, tam üstten | Vinç: labirent okunsun | Ece raflar arasında; arkada raflar **sırayla** devrilir | Lambalar arkadan söner | Kes | (soluk) |
| 7.14 | 2.6 | BP, önden geri çekilme | Öncü, elde | Ece kameraya koşar (`kos`). Arkada hırkanın iki kanadı koridoru doldurur. Ece çıkmaza çarpar | Yalnız dolapların mavisi | Çarpmada kes | — |

**Ekilenler:** gölgesiz anne 7.3 · donmuş saat 7.1 · 5.11/7.7 aynı baş eğimi (aynı şey) · 4.2'de bip vardı, burada yok.
**Soyulma tekniği:** aynı pozun SVG'si iki kez çizilir (yalnız dolgu, yalnız kontur). Kontur katmanı 14 dikey şeride maskelenir, her şerit 0,05 sn arayla kıvrılıp düşer; altta dolgu katmanı ışık alır.

## S8 · Terlik (27 sn, KARIŞIK, dehşetten kahkahaya)
**Amaç:** bölümün en büyük rahatlaması. Şlak'tan önce şakanın hiçbir işareti verilmez. **Anne ışık getirir:** çevresinde 2 m'lik gerçek ışık halkası; bip ile bütün market ışıklanır.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 8.1 | 2.0 | ÇYP Ece, ağzın içinden | Sabit; çerçeve kapanır | Düğme dişler kadraj kenarlarından kapanır. Ece `dehsetGercek`, gözünü yumar | Yalnız gözünde ışık | **1 kare siyah** | — |
| 8.2 | 1.0 | GöP şey, yandan | Sabit | **ŞLAK.** Terlik yanağa yapışır, baş 40° döner. Hız çizgisi yok | Sağdan sıcak ışık girer | Ses her şeyi keser | — |
| 8.3 | 1.6 | DET yer | Sabit | Terlik düşer, iki kez seker, tabanı üstüne durur. Tam sessizlik | Terliğin gerçek gölgesi var | Bakışla yukarı kes | — |
| 8.4 | 3.6 | GP giriş kapısı, alttan | Yavaş itme: kahraman girişi | Anne eşikte, tek ayağı çıplak, eli hâlâ atış pozunda. `ofkeli`, `elBelde`ye iner | Arkasında sabah; zemine uzun gölgesi iner | Kes | "Çek o pis ağzını kızımın üstünden, hıyar herif!" |
| 8.5 | 2.2 | GöP Ece | Sabit | Ona dönerken elindeki okuyucu da döner. **BİP.** Okuyucuya bakar, anneye bakar | Bip anında bütün markete ışık ve gölge gelir | Kes | — |
| 8.6 | 2.2 | YP Ece | Çok hafif itme | `dudakTitre`, küçücük `mutlu`. Ağlamaz | Yumuşak ana ışık | Kes | "...Hoş geldin anne." |
| 8.7 | 3.6 | BeP anne | Sabit | Yüzü yumuşar, sonra gözleri şeye kayar, sertleşir. Eğilir, öteki terliği **bakmadan** çıkarır | Sıcak | Kolu geri giderken kes | "Hoş bulduk kızım. Kim bu dallama?" |
| 8.8 | 2.8 | UGP | Tripod: kaos tek karede | Cüceler üç koldan bacağa (`uzan`), güvercin tavandan dalar (`kanat` 1), şey iki yana yalpalar | Tam ışıklı | Kes | (toplu nara) |
| 8.9 | 3.4 | GöP Canavar | Sabit, 0,5 sn tutuş | Hayali kolunu sıvar, boğazını temizler. Sonra kol kadraj dışına. **GÜM** | Kenar ışığı | Yumrukta kes | "Affedersiniz." |
| 8.10 | 2.2 | DP depo ağzı | Çarpma sarsıntısı | Şey depoya yuvarlanır; hepsi kapıya abanır | Depo zifiri | Kapı çarpar | — |
| 8.11 | 2.4 | GP kapı | Her vuruşta sarsıntı | Kapı içeriden zorlanır: sırt dayamış canavar, üstünde güvercin, altta üç cüce, yanda anne tek eliyle | Kapı altından karanlık sızar | Kes | (gümleme) |

## S9 · 200 lira (19 sn, IŞIKLI market)
**Amaç:** gürültüden sessizliğe. B20'de satın alınamayan şey burada satın alınır; gülünç başlar, ciddi biter.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 9.1 | 2.8 | BeP canavar, kapıda | Sarsıntı her vuruşta | Kelimelerin arasında kapı onu ileri atar | Kapı kenarı karanlık | Kes | "Bu kapıyı ancak dükkânın sahibi kapatır." |
| 9.2 | 1.4 | YP Ece | Sabit | `kararli`, düz bakış | Yumuşak | Kes | "Kaça?" |
| 9.3 | 2.2 | GP cüceler | Tripod | Kapı zorlanırken üç külah ucu birleşir, fısıltı. Aynı anda ayrılıp başlarını sallarlar. Tutar söylenmez | Aynı | Kes | (fısıltı) |
| 9.4 | 2.6 | DET Ece'nin avcu | Sabit | Cepten buruşuk iki yüzlük (`yuzluk2`) | Tek sıcak ışık avuçta; vuruşlar uzaklaşır | Kes | "Param bu kadar." |
| 9.5 | 2.2 | OÜ: Ece'nin omzundan canavarın elleri | Çok yavaş itme | İki dev iğne parmak banknotu yırtmadan düzeltir; kırışıklık tek tek açılır | Vuruş sesi kesilir | Kes | — |
| 9.6 | 3.0 | ÇYP canavar | Durur | Göz paradan Ece'ye. `gozIsik` ilk kez **sıcak ve sabit** | Sıcak kenar | 0,6 sn tut, kes | "Bu... çok para." |
| 9.7 | 1.4 | DET fiş | Sabit, okunur (≥56 px) | Fiş çıkar: CAN MARKET 7/24 · DEVİR 1 AD. · 200,00 | Nötr | **Yazıcı sesiyle** kes | — |
| 9.8 | 3.4 | GP depo kapısı | Yavaş geri çekilme | Ece avcunu kapıya koyar: vuruşlar durur. Kepenk iner, tabela döner: KAPALI | Raf ışıkları sırayla söner, sabah kalır | Kepengin karasıyla | — |

## S10 · Veda (16 sn, IŞIKLI, sabah)
**Amaç:** hiç şaka yok, en az kesme. Anne kaybolurken gösterilmez.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 10.1 | 3.2 | BeP iki kişi | Tripod | Yan yana, omuz omuza. Yaratıklar kadrajda yok | Kepenk aralığından altın çizgiler, iki gerçek gölge | Kes | "Sen gerçek misin?" |
| 10.2 | 3.6 | YP anne | Sabit | Kaş kalkar, hafif `gulen`; Ece'nin saçını düzeltir (`okşa`) | Altın kenar ışığı | Kes | "Okuttun ya kızım. Bip dedi." |
| 10.3 | 2.2 | ÇYP Ece | Sabit | Yutkunur. Gülümsemeyi dener, olmaz | Altın + soğuk dolgu | Kes | "Gitme." |
| 10.4 | 4.0 | GöP anne | Çok yavaş itme | Yerdeki terliğe bakar, çıplak ayağına, Ece'ye. Azarlar gibi yumuşak | Arkası patlamadan ışır | Bakışla aşağı kes | "Sabah oldu. Terliğimin tekini bul da üşütme ayağını." |
| 10.5 | 3.0 | DET yer, sonra BP Ece | Aşağıda 1,8 sn sabit, sonra tek yavaş kalkış | Ece'nin ayağı büyük terliğe girer. Yanındaki **ikinci gölge yavaşça çekilir**. Kamera kalkar: Ece yalnız, `notr` | Gölge gidince ışık aynı kalır | Işık beyazı S11'in penceresine eşleşir | — |

## S11 · Sabah (23 sn, IŞIKLI, sıcak ve gerçek)
**Amaç:** bip'in rahatlamaya dönüşmesi. En doğal ışık; kamera neredeyse hiç oynamaz.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 11.1 | 2.2 | DET LED + kol (5.2 kadrajı) | Sabit | **BİP.** LED yeşil. Kol iner | Gündüz; yeşil nokta | Kes | — |
| 11.2 | 2.6 | BP Meriç (5.3 kadrajı) | Sabit | `yorgun` ama sıcak; içeri girerken **gözünü kırpar** | Bu kez gölgesi yerde | Kes | "Günaydın Ece." |
| 11.3 | 4.0 | GöP Ece | Sabit | Pencereye bakar, ona döner. Sesinde süs yok | Altın pencere ışığı | Kes | "Meriç Bey... benim annem öldü." |
| 11.4 | 1.4 | DET kalem | Sabit | Kalem kâğıtta durur, mürekkep noktası büyür | Doğal | Kes | — |
| 11.5 | 3.6 | YP Ece | Sabit, tut | İlk ağlayış: önce çene (`dudakTitre`), sonra tek nefes, sonra `yasGercek` + `hickir` .35. Eli yüzüne gitmez | Işık hiç dramatize olmaz | Sesin üstünde kes | (ağlama) |
| 11.6 | 2.4 | OÜ Meriç, sonra aşağı | Bakışını izler, aşağı iner | Gözü aşağı kayar. Yatağın yanında tek ayakta büyük bir ev terliği | Terlik güneşin içinde | Kes | — |
| 11.7 | 1.2 | DET LED | Sabit | **BİP.** Yeşil | Gündüz | Kes | — |
| 11.8 | 2.8 | BP Sabri eşikte | Sabit | `sabri_yasli20`, yalnız kirli sakalı kapalı; iki eliyle poğaça poşeti. Girmek için izin ister gibi durur (`omuzDus` .5) | Koridordan sıcak | Kes | "Geldim kızım." |
| 11.9 | 2.8 | GP oda | Tripod | Ece yatakta, Sabri iki adım atar. **3.1'deki üç tabure hâlâ orada** (Kararlar 6). Birine oturur | Tam sabah | 0,8 sn tut, siyah | "Hoş geldin baba." |

## S12 · Kayıt (30 sn, IŞIKLI → son plan DÜZ)
**Amaç:** son korku ve son ters köşe. S5'i izleyicinin gözünde yeniden yazar.
| Çekim | sn | Ölçek / açı | Kamera (neden) | Eylem | Işık | Geçiş | Replik |
|---|---|---|---|---|---|---|---|
| 12.1 | 2.4 | UGP nöbet odası | Çok yavaş itme | Meriç tek başına, çevresi büyük karanlık. Arkasında kapı ve **kırmızı LED** | Yalnız ekranın soğuğu | Kes | — |
| 12.2 | 3.4 | OÜ ekran | Sabit | Kayıt: Ece boş odaya anlatıyor, gülüyor, boş yatak ucuna bakıyor (4.9'un aynı hareketi, canavarsız) | Kayıt gri-yeşil, saat okunur | Kes | — |
| 12.3 | 2.0 | GöP Meriç | Sabit | `uzgun`, not alır | Yüz ekrandan | Kes | — |
| 12.4 | 2.6 | DET ekran | Sabit | 03:07. Kapı açılır, içeri **Meriç** girer ve oturur; kayıtta koltuk yoktur, **havada oturur** | Kayıt | Kes | — |
| 12.5 | 3.0 | YP Meriç | Sürünme | Kalem durur, baş ekrana yaklaşır, `saskin` → `korkuGercek` | Ekran yüzünde titrer | Kes | "Ben... evdeydim." |
| 12.6 | 2.6 | ÇYP ekran, ekrandaki yüz | İtme, pikseller görünür | Kayıttaki baş **donmuş bedenin üstünde** kalkar, kameraya bakar, `sirit` | Kayıt, 2 kare bozulma | Kes | — |
| 12.7 | 3.2 | GP: Meriç önde solda, arkada kapı | Sabit; sağ yarı boş karanlık | Arkada kapı kendiliğinden açılır. LED kırmızı kalır. Meriç dönmez; yalnız gözleri yana kayar | Ekran söner, LED kalır | Kes | — |
| 12.8 | 2.4 | YP Meriç | Sabit | Ağzından kaçar; sonra kendi lafına donar | Yalnız kenar ışığı | Kes | "...Hoş geldiniz?" / "Hoş bulduk doktor bey." |
| 12.9 | 3.0 | DET omuz üstü | Sabit | Uzun parmaklar omzunun üstünden turuncu önlük uzatır; yaka kartı MERİÇ (okunur) | Turuncu kumaş tek renk | Sert siyah | "Eleman arıyoruz da." |
| 12.10 | 0.6 | siyah | — | — | — | **Ding-dong** | — |
| 12.11 | 4.8 | GP kasa (**4.2 / 7.1 kadrajı**) | Tripod, 15 fps | Meriç önlüklü. Canavar meyve suyu koyar (karışık). Okutur: bip. 1,6 sn sonra başını kaldırıp kameraya bakar. Müzik yarıda kesilir | DÜZ | Sert siyah, SON | (bip) |

**Not [D]:** kamera canavarları görmez (12.2'de yatak ucu boş), o yüzden 5.5'teki koltuk da kayıtta yoktur.
**İkinci okuma:** 12.11'de Meriç'in kasada gölgesi yoktur, ama okuttuğu bip der. İzleyici tartışsın diye bilerek çelişir.

## Kararlar (ana oturum / kullanıcı)
1. **S4 montajı ışıklı mı?** Öneri: evet. DÜZ market S7'ye saklanır.
2. **S9 kepengi nerede?** Kullanıcı kuralı "kepenk içeriden kapatılmaz" (B13). Öneri: kepenk **depo kapısının** üstüne iner, giriş açık kalır; böylece sabah ışığı da oradan girer.
3. **Terlik sayısı:** anne iki terliğini de atar, Ece birini giyer. 11.6'da görünen o tektir.
4. **Süre:** 5:04. 5:00'in altı gerekirse önce 6.2, 4.4 ve 8.10 çıkar; hiçbirinde replik yok.
5. **Sahte anne ile gerçek anne aynı görünür** (`anne724`). Fark yalnız gölge, göz kırpma ve terlik. Seçenek: sahte anne fotoğraftaki genç hâli olur (`anne_elbise20`, B20); hatıranın taklidi olduğu daha açık okunur, ama hırka yerine elbise açılır.
6. **Sabah kalan iz:** üç tabure odada kalsın mı? Öneri: evet, kimse söz etmez. Terlikle aynı işi sessizce yapar; fazla gelirse yalnız terlik kalır.

## Yeni çizilmesi gerekenler (mevcut tasarımı değiştirmeyen ekler)
Muz (kapalı/soyulu) · meyve suyu kutusu (markasız) · plastik tabure · kolonya (var: `kd-yeni/esya.mjs` `sise`) · abajur · yorganlı koltuk örtüsü · fiyat etiketi · ev terliği (tek) · açılan hırka + düğme dişler · tavanda yürüyen önlüklü figür · depo kepengi · yaka kartlı turuncu önlük (elde) · fiş · nöbet odası (temel: `doktorOda` seti, `CctvIcerik` ekranı).
