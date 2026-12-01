# 7/24 Bölüm 11 · Parça 3: senarist yardımcısı notları (rüya / gözetim odası)

Dosyalar `724-12-p3` · `dizi-studio/tools/b12_p3.py` · `src/studio/engine/b12.tsx` (GozetimOda, Pov2d, FotoPerde, FotoJump, Uyanis).
Kullanıcı metni AYNEN korunur (`bolumler.md` "Parça 3", 1 Aralık 2026). Kullanıcının ek istekleri:
- Canavar perdenin ucunu tutup yavaş yavaş aralar ve göz ucuyla bakar.
- Sonra bir anda perdeyi açıp üstüne atılır.
- Hemen ardından Ece'nin gerçek dehşet çığlığı gelir.
- Her şey gerçek film gibi olmalı.

Kararlar: yalnız canavar sahnesi fotoğraf gerçekliğinde (k2 perde + toynak, k3 parmak + göz, k4 jumpscare); anne ve oda 2D. Kalan kredi ~480.
Kayıtlı replikler (değişmez): E1 "Anne..." · E2 "Noluyor?" · E3 "Anne! Anne!" · E4 "Kimse yok mu?!" · A1 "Bir şey yok kızım, buradayım, tamam."
[ONAY] işaretli maddeler hikâyeye dokunur; kullanıcı onayı olmadan uygulanmaz.

İnceleme kaynağı: ilk render (`bolumler/724-12-p3.mp4`, 30 sn), içinden alınan kare dizisi, `public/foto/b12p3/*` ve şu anki betik (38 sn sürüm).

---

## 0. Genel değerlendirme

Kullanıcının eleştirisi yerinde. İlk sürümde korku **olaylarla** kuruluyor, ama **tepki, bekleme ve mantık** eksik. Gerçek bir korku sahnesinin üç dayanağı var:

1. **Bakış → tepki → bakış ritmi.** İlk sürümde fotoğraf bölümü (k2 ve k3) boyunca Ece'nin yüzünü hiç görmüyoruz. İzleyici korkuyu karakterin yüzünden okur. Tepki çekimleri olmadan toynaklar "bilgi" olarak kalır, "tehdit" olmaz.
2. **Sessizlik ve sahte rahatlama.** Jumpscare'den önce her şeyin bir an durması, hatta tehdidin "geri çekildiği" bir nefes anı gerekir. Atlama korkusunu bu an çalıştırır.
3. **Rüya mantığı ile gerçek mantığının çatışması.** Rüyada bir şeyler "yanlış" olmalı (izleyici bilinçsizce sezer). Uyanışta da gerçek dünya **farklı seslenmeli**. Ancak o zaman "meğerse rüyaymış" anı tatmin eder.

**Değer akışı:**
- Şefkat (+): anne yanında, el ele.
- Yalnızlık (−): anne uyanmıyor, kimse yok.
- Ölüm tehdidi (−−).
- Güvenlik (+): anne gerçekten orada.
- Kapanışta tedirginlik (?).

---

## 1. İlk render'da gördüğüm hata ve eksikler (öncelik sırasıyla)

| # | Sorun | Neden kötü | Düzeltme |
|---|---|---|---|
| 1 | **Kalp monitörü karşı duvarda, kapının üstünde.** | Monitör hastanın başucunda, duvar kolunda ya da serum direğinde durur. Ece'nin "makinaya bakması" ancak öyle anlamlı. | Monitör başucunda, baş hizasında, yatağa dönük, duvar kolunda. **POV'da ve ayak ucu çekiminde aynı tarafta** olmalı (bkz. §2 coğrafya). |
| 2 | **Fotoğraf bölümünde Ece'nin tepki çekimi yok** (16.75–30.4 arası yalnız perde). | Tepkisiz tehdit soğuk kalıyor, "yapmacık" hissinin ana nedeni. | k2 ve k3 arasına 3 kısa 2D tepki çekimi (§3: 20.0, 24.5, 30.0). |
| 3 | **İlk kare siyah ve 2.8 sn bulanık.** | İlk kare boş/siyah olmamalı (`arastirma.md` §1c). Uzun bulanıklık ilk 3 saniyeyi yiyor. | Görüntü 0.2 sn içinde belirsin; bip sesi 0. kareden itibaren duyulsun. Netleşme 1.5 sn'de bitsin (iki ağır göz kırpmasıyla). |
| 4 | **Geçişler çok hızlı** (savrulma 0.4 sn; uyanışta 0.22 sn'de dimdik oturma). | İnsan bedeni böyle hareket etmez; savrulma da efekt gibi duruyor. | Baş perdeye ~1.2 sn'de, isteksizce döner. Fotoğrafa geçiş **gergin bir göz kırpmasıyla** olur (kırpma = kesme). Uyanışta tam oturma yok, dirseklere kalkma ve geri düşme var (§3). |
| 5 | **Toynak adımları metronom gibi düzenli** (0.6 sn arayla 4 adım). | Mekanik kalıyor. Ağır, iki ayaklı, toynaklı bir beden düzensiz basar. | Düzensiz ritim: ağır, hafif, duraklama, sürtme. Adım sesi ses yönetmeniyle yeniden zamanlansın (§3). |
| 6 | **Rüyanın "yanlışlığı" kurulmamış.** | "Meğerse rüyaymış" anı sürpriz değil, kandırılmışlık gibi geliyor. | 4 küçük rüya ipucu ve uyanışta bunların tersi (§4). |
| 7 | **Ece neden kaçmıyor?** | Mantık boşluğu. İzleyici "kalksana!" der. | Kolunda serum hattı, göğsünde EKG kabloları, battaniye ağır. Kalkmaya çalışınca hat kolunu çeker. Rüyanın ağırlığıyla bacakları tepki vermez (§3, 14.7). |
| 8 | **Hemşire çağırma düğmesi yok.** | Hastanede yalnız kalan hastanın ilk refleksi bu düğme. | "Kimse yok mu?!"dan sonra düğmeye basar: ışık yok, ses yok. **Düğmeye ilk "cevap" toynak sesi olur** (§3, 14.7–15.6). |
| 9 | **Uyanışta sarılma pozu hatalı:** annenin kolu Ece'nin boğazının önünden geçiyor. Anne yatağın önünde ayakta, Ece'yle aynı derinlikte. | Teselli değil, boğma gibi okunuyor. | Anne yatağın kenarına oturur, Ece'nin başını omzuna alır. Bir eli başın arkasında, öbürü sırtında. Yan açıdan orta iki kişilik çekim. |
| 10 | **Mavi gözyaşı akıntıları** (uyanışta). | Anime efekti kuralına aykırı. | Gerçekçi: gözler parlak ve nemli, kenarları kızarık, tek bir yaş. Hıçkırık sesle ve omuzla verilsin. |
| 11 | **Uyanışta Ece'nin yüzü "kızgın" okunuyor.** | Kâbustan uyanan biri dehşet ve kafa karışıklığı yaşar. | Gözler faltaşı, ağız açık nefes, bakış odayı tarar: önce perde, sonra anne. Sonra yüz çöker, ağlama başlar. |
| 12 | **Kostüm tutarsızlığı:** `k1.png` hasta önlüğü, bileklik ve serum gösteriyor; 2D Ece badi giyiyor. | Fotoğraf ve 2D birbirini yalanlıyor. | Gece 03'te gözetimde Ece **hasta önlüğü + bileklik + kolunda serum** ile olmalı (bkz. Soru 1). Uyanış çekimi de aynı kostümde. |
| 13 | **Canavar tutarlılığı:** k4'te canavar **mavi hasta önlüğü** giyiyor (güzel bir fikir); k2'de toynakların üstünde önlük eteği yok. Betik "keçi gözü" diyor ama k3 ve k4'te göz yuvarlak sarı. | Kopuk ayrıntılar. | k2'de toynakların hemen üstünde **önlüğün eteği** görünsün: "hasta önlüğü + toynak" yanlışlığı bir bakışta anlaşılır. Göz için ya ikisi de yuvarlak sarı (k4'e uyar, daha kolay) ya da ikisi de keçi gözü. **Önerim: yuvarlak sarı, k4'e uyum.** |
| 14 | **2D ↔ fotoğraf renk ve gren farkı.** | Kayıt dili sıçrıyor. | Rüya bölümünde 2D'ye de aynı yeşil-teal renk derecelendirmesi ve gren (0.2) uygulansın. Uyanışta gren düşer, renk daha sıcak/nötr olur. Gerçeğe dönüşü renk de anlatır. |

---

## 2. Oda coğrafyası (bütün çekimler buna uysun; 180° kuralı)

```
            [PENCERE]
  [refakatçi koltuğu: ANNE]   ← Ece'nin SAĞI
  [ECE'NİN YATAĞI]  başucu: monitör (Ece'nin sağında, anne tarafında, duvar kolunda)
  ─── raylı PERDE ───          ← Ece'nin SOLU
  [BOŞ YATAK (komşu)]
            [KAPI → koridor]
```
- **POV (Ece sırtüstü):** sağda anne ve monitör, solda perde, perdenin ötesinde kapı. Mevcut POV kamerası bununla uyumlu.
- **Ayak ucu çekimi (uyanış):** perspektif tersine döner. Anne ve monitör **ekranın solunda**, perde **ekranın sağında**. İlk render'da monitör ekranın sağındaydı; düzeltilmeli.
- **Toynaklar kapı tarafından (k2'de sağdan) girer**, perde boyunca Ece'nin baş hizasına (sola) doğru yürür. Perde aralığı k3'te Ece'nin başucuna en yakın uçta olmalı.

---

## 3. Saniye saniye öneri (hedef ~40 sn; kayıtlı replik zamanları korunur)

E1 3.6, E2 8.0, E3 10.0 ve E4 13.1 aynen kalır. 14.6'dan sonrası ~+1.5 ile +2.0 sn kaydırılır.

| Zaman | Görünüm | Ne olur | Neden / nasıl |
|---|---|---|---|
| 0.0–0.2 | POV 2D | **Kirpik saçağı arasından bulanık tavan**, bip 0. kareden duyulur. | Siyah ilk kare yok. |
| 0.2–3.5 | POV | İki ağır, uykulu göz kırpması (0.9, 2.2). Netlik tavan → ayak ucu → sağ (anne) sırasıyla gelir. **Geçerken duvar saati 03:07** görünür. | Uyanmanın gerçek ritmi: kırpma, odak ve baş dönüşü birlikte. |
| 3.6–6.0 | POV | **E1 "Anne..."** Anne koltukta uyuyor, Ece'nin elini tutuyor. **Ece'nin başparmağı annenin elinin üstünü okşar.** | Şefkat ve güven (+) kurulur. Sonradan yıkılacak değer budur. |
| 6.6 | POV | **Monitör bipi durur ve aynı anda klima ile oda tonu da kesilir.** Ece 0.5 sn fark etmez, hâlâ anneye bakar. | Ses yokluğu gecikmeli fark edilir; tepki gerçekçi olur. |
| 7.1–7.6 | POV | **Önce gözler, sonra baş** monitöre döner (başucu, sağ üst). Ekranda düz çizgi, rakamlar "---", **alarm yok.** | Rüya ipucu 1: düz çizgide alarm çalmaması mantıksız. |
| 7.2– | ses | **Ece'nin kendi kalp atışı** duyulmaya başlar (hafif, yavaş yükselen). | Çelişki: kalp atıyor, monitör "ölü" diyor. Hem korku hem rüya ipucu. Mevcut betikte kalp sesi 15.65'te başlıyor; buraya alınsın. |
| 8.0–9.5 | POV | **E2 "Noluyor?"** Sol eli göğsündeki EKG elektroduna gider, kabloyu yoklar. | Gerçek bir hasta önce kabloyu kontrol eder. Mantık boşluğu kapanır. |
| 10.0–12.0 | POV | **E3 "Anne! Anne!"** Sol eli annenin omzunu sarsar. Annenin başı yalpalar ama uyanmaz. **Annenin eli Ece'nin elini daha sıkı kavrar.** | Rüya ipucu 2: uyuyan biri el sıkmaz. Teselli eden el tedirgin edici hâle gelir. |
| 12.0–13.0 | POV | Bakış kapıya (sol uzak): kapının camı karanlık, **kapı altından koridor ışığı sızmıyor.** | Rüya ipucu 3. Uyanışta ışık geri gelir. |
| 13.1–14.6 | POV | **E4 "Kimse yok mu?!"** Yankı (mevcut), ardından cevapsız sessizlik. | — |
| 14.7–15.6 | POV | **Hemşire çağırma düğmesi:** eli yastığın yanındaki kablolu kumandayı arar ve basar. Işık yok, tık yok. Bir kez daha, sertçe basar. Kalkmaya yeltenir, **serum hattı kolunu çeker** (kısa acı nefesi). | Mantık: neden kaçmıyor, neden yardım çağırmıyor? Bu iki soru kapanır. |
| ~15.7 | POV + ses | **Kapı tarafından tek, uzak bir "tak".** Başparmağı düğmenin üstünde donar. | Çağrıya yanlış bir "cevap" gelir. Bu parçanın en ürkütücü sessiz anı. |
| 15.8–17.0 | POV | Baş **isteksizce, ~1.2 sn'de** sola, perdeye döner. Perde yumuşak odakta. 16.9'da gergin bir göz kırpması. | Kesme kırpmada olur: **2D → fotoğraf geçişi göz kapağıyla** yapılır, savrulma yok. |
| 17.0–20.0 | **k2 foto** | 0.6 sn boş perde altı (izleyici bekler). Toynaklar **sağdan girer** ve **düzensiz** basar: 17.6 ağır · 18.35 hafif · 18.75 hızlı · (duraklama). **Toynakların üstünde önlük eteği.** 19.2'de durur. Perdenin arkasından **burnundan sert, hayvansı bir soluma.** | Düzensiz ritim canlılık verir. Soluma insan hırıltısı değil, hayvan sesi olmalı (toynakla uyumlu). |
| 20.0–21.2 | **2D tepki 1** (Ece yakın-orta) | Gözler perdede, kırpmıyor. Sol eliyle battaniyeyi çenesine çeker. Bir yutkunma (`yutkun`). Nefes sığ ve hızlı. **El ağza gitmez.** | Duygu doruğu olduğu için yakın çekim yerinde. Gren ve teal renk fotoğrafa uysun. |
| 21.2–24.5 | k2 | Toynaklar sola, Ece'nin baş hizasına doğru ilerler: 22.1 basar · 22.6 **sürtünme (toynak zeminde kayar)** · 23.0 basar. **Perde kabarması adımlarla aynı yerde** ilerler. Kumaş sürtünürken **raydaki halkalar şıngırdar.** | Kabarma ile toynak konumu senkron olmazsa yapmacık durur; ikisi aynı x noktasında olmalı. |
| 24.5–25.7 | **2D tepki 2** | Ece annenin elini **acı verecek kadar sıkar**, anne kıpırdamaz. Ece'nin gözleri dolar (parlama, yaş yok). Dudakları birbirine bastırılı. **Nefesini tutar** (ses kesilir). | Bir sonraki çekime sessizlik hazırlanır. |
| 25.7–28.2 | **k3 foto** | **Uzun gri parmaklar** perdenin kenarını kavrar (25.9). 0.5 sn hiçbir şey olmaz. Halkalar **tek tek** kayar (26.6 → 28.0, her halka bir "tık"). Aralık açılır, içi zifiri. | Kullanıcı isteği: "ucunu tutup yavaş yavaş aralar". Halka halka ses yavaşlığı hissettirir. |
| 28.3–29.8 | k3 | **Göz** belirir ve Ece'ye bakar (28.3). **Göz yavaşça anneye kayar** (29.0), sonra **Ece'ye geri döner** (29.6). | Kullanıcı isteği: "göz ucuyla bakar". Annenin de tehdit altında olması gerilimi ikiye katlar. |
| 29.8–30.8 | k3 | **Sahte rahatlama:** göz karanlığa geri çekilir, aralık boş kalır. **Neredeyse tam sessizlik.** Ece'nin titrek ve çok kısa bir nefes verişi duyulur (yalnız ses). | Gerçek korku filmlerinin kalıbı: tehdit "gidince" izleyici gevşer, atlama korkusu bu gevşemeye vurur. 1.0 sn yeter. |
| 30.9–31.4 | **k4 foto** | **Perde 0.12 sn'de yırtılırcasına açılır, canavar atılır** (görüntü 0.4 sn'de 1.0 → 1.35 büyür, hareket bulanıklığı, sarsıntı). Vurgu sesi kareyle **aynı anda** gelir, öncesinde değil. Canavarın **hayvansı çığlığı** ve **Ece'nin rüyadaki çığlığı** (yankılı, boğuk) başlar. | Atlama görüntüsü 0.5 sn'den uzun tutulmasın; hareketin doruğunda kesilsin. |
| 31.4 | **kesme → Uyanış 2D** | **Çığlık kesmenin üstünden devam eder**, ama ses rengi değişir: yankılı ve boğuk sesten **kuru, gerçek oda sesine** geçer. | Kullanıcı isteği: "hemen ardından gerçek dehşet çığlığı". Ses köprüsü rüya ile gerçeği tek bir çığlıkta birleştirir. |
| 31.4–33.0 | Uyanış | **Sarsılarak dirseklerine kalkar** (tam oturmaz, 0.35 sn). Serum hattı gerilir. Çığlık hırıltılı, hızlı nefeslere döner. **Gözler önce perdeye**, sonra odaya, sonra anneye. Eli göğsüne gider. **Gerçek monitör hızlı öter**, sarı alarm ışığı yanar. | Gerçekçi uyanış: önce tehdit kontrolü, sonra yer bilinci. Hızlı bip (mevcut, giderek yavaşlayan) güzel: sakinleşmeyi duyurur. |
| 31.6–33.2 | Uyanış | **Anne çığlıkla ve sıkılan eliyle uyanır**, battaniyesi düşer. 0.4 sn kendisi de şaşkın ("neredeyim?"). Sonra **koltuktan kalkıp yatağın kenarına oturur** (yürümez; koltuk yatağın dibinde). | Anne de bir an sersemler: bu insani ayrıntı yapmacıklığı kırar. |
| 33.3–35.9 | Uyanış (yan orta iki kişilik) | **A1 "Bir şey yok kızım, buradayım, tamam."** Anne Ece'nin başını omzuna alır, eli başın arkasında. Ece önce **kaskatı** durur (gözler hâlâ açık, perdeye bakar). "Tamam"da çözülür, ağlamaya başlar (omuz sarsıntısı, hıçkırık). | Teselli anında kademeli çözülme. Gözyaşı gerçekçi olsun (#10). |
| 36.0–37.6 | Uyanış | Anne hafifçe sallar, saçının üstünü öper. **Koridordan normal, lastik tabanlı adımlar yaklaşır** (hemşire alarma geliyor; yalnız ses). Ece bir an irkilir. | İzleyici "toynak mı?" diye gerilir, ama adımlar insan adımı. Yeni olay değil, alarmın doğal sonucu. Kapı altından koridor ışığı sızıyor (ipucu 3'ün tersi). |
| 37.6–38.4 | Uyanış (yakın) | Ece'nin gözleri, annenin omzunun üstünden **perdeye** kayar. | — |
| 38.4–39.3 | perdeEtek (2D) | Perdenin eteği: **boş, kıpırtısız.** Duvar saatinin saniye kolu **tıklıyor**: 03:07. | Rüya ipucu 4'ün tersi: rüyada saniye kolu donmuştu. Saat aynı dakikada, yani rüya bir dakika bile sürmemiş. |
| 39.3–40.0 | Uyanış (çok yakın) | Ece'nin gözleri: korku geçmemiş. Kesme. | Kapanış kancası (§5). |

**Ölü bölge ve ses kontrolü:**
- 6.6 sonrası "boşluk" bilinçli. Ama hiçbir yerde 4 sn'den uzun **tam** sessizlik yok: kalp atışı, nefes, kumaş ve toynak sürekli duyuluyor.
- En sessiz an 29.8–30.8, kasıtlı ve 1 sn.

**Göz kırpma:**
- Ece ~4 sn'de bir; korkuda kırpmaz, kuruyan gözle tek bir sert kırpma (16.9, ayrıca geçiş noktası).
- Anne rüyada uyuyor; uyanışta ~3 sn'de bir.

---

## 4. Rüya ipuçları ve uyanıştaki karşılıkları (kurulum → ödeme)

| Rüyada (yanlış) | Uyanışta (doğru) |
|---|---|
| Düz çizgi ama **alarm yok** | Hızlı bip + sarı alarm ışığı |
| Uyuyan anne eli **daha sıkı kavrıyor** | Anne elin sıkılmasıyla uyanıyor |
| **Kapı altında ışık yok**, koridor ölü sessiz | Koridor ışığı sızıyor, uzak hemşire masası mırıltısı, adımlar |
| Saatin **saniye kolu donmuş** (03:07) | Saniye kolu tıklıyor, saat hâlâ 03:07 |
| Klima ve oda tonu **kesik** (vakum) | Klima uğultusu, şehirden uzak bir siren |

Hiçbiri açıklanmaz. İzleyici uyanışta farkı **hisseder**: "meğerse rüyaymış" anı hile değil, ödeme olur.

---

## 5. Kapanış kancası seçenekleri

- **A (önerilen, yeni olay yok):** boş ve kıpırtısız perde eteği → Ece'nin gözleri. Soru: "Gerçekten rüya mıydı, bir daha gelecek mi?" Belirsizlik Ece'nin yüzünde kalır.
- **B [ONAY]:** uyanışta perde eteği boş, ama raydaki halkalardan biri **çok hafifçe sallanıyor**, sanki az önce dokunulmuş gibi. Klima esintisi olabilir ya da olmayabilir. Hafif bir doğaüstü ima ekler.
- **C [ONAY], önerilmez:** zeminde, perdenin dibinde tek bir toynak çiziği. Rüyayı "gerçek" yapar, yani hikâyeyi değiştirir.

---

## 6. Ses tasarımı özeti (ücretsiz öncelikli)

- **Rüya sesi:** başta fazla temiz bir oda tonu. 6.6'da her şey çekilir. Sonra yalnız yakın ve kuru sesler: nefes, kumaş, kalp, toynak, halka.
- **Toynak:** sert vinil zeminde tok "tak", altında hafif yük gıcırtısı. Bir adımda sürtünme. Düzensiz ritim.
- **Canavar:** burundan hayvansı soluma (`b12p3s_yaratik_nefes` uygunsa kalsın; insan hırıltısı gibiyse yeniden sentezlensin). Sentez yetmezse ElevenLabs SFX "kısa hayvansı burun soluması" (kuru çalıştırma; kalan ~480 kredinin küçük bir kısmı).
- **Jumpscare:** vurgu sesi + hayvan çığlığı + Ece'nin rüya çığlığı tam kareyle senkron. **Öncesinde müzik yükselişi yok** (korkuyu önceden haber verir).
- **Uyanış:** kuru gerçek çığlık, hızlı bip, sarı alarm "dıt-dıt-dıt", klima, koridor. Annenin şaşkın nefesi.
- **Son müzik:** `huzunlu_piyano` aşırı duygusal kaçabilir. Alçak, sıcak tek bir ses katmanı ya da hiç müzik olmaması daha gerçekçi. Karar ses yönetmeninin.

---

## 7. Kullanıcıya sorular (az ve net)

1. **Kostüm:** gece gözetimde Ece hasta önlüğü, bileklik ve serumla mı (önerim; fotoğraflarla tutarlı) yoksa badi + battaniyeyle mi?
2. **Canavarın gözü:** yuvarlak sarı mı (önerim, k4'e uyar) yoksa keçi gözü mü?
3. **Kapanış:** A (boş perde) mı, B (hafifçe sallanan halka) mı?
4. **Süre:** sahne ~40 sn'ye uzasın mı? "Geçişler çok hızlı" eleştirisi için gerekli: tepki çekimleri ve sahte rahatlama anı ekleniyor.

## 8. Doğaçlama listesi (kullanıcıya raporlanacak; yeni replik yok)

- **Rüya başı:** başparmakla okşama, gecikmeli fark edilen ses kesilmesi, alarmsız düz çizgi, kendi kalp atışı, elektrodu yoklama, annenin sıkılaşan eli, kapı altı karanlık, hemşire çağırma düğmesi ve serum hattının çekmesi, düğmeye "tak" cevabı.
- **Canavar bölümü:** göz kırpmasıyla fotoğrafa geçiş, düzensiz toynak, önlük eteği, burun soluması, senkron perde kabarması, şıngırdayan halkalar, 3 tepki çekimi, halka halka aralanma, gözün anneye kayması, sahte rahatlama.
- **Uyanış:** rüyadan gerçeğe ses rengi değişen çığlık, dirseklere kalkış, anne şaşkınlığı ve yatak kenarına oturma, kaskatıdan ağlamaya çözülme, koridor adımları, tıklayan saniye kolu 03:07.
