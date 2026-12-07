# 7/24 B16 Parça 1: ses planı (dosyalar `724-17-*`)

Ses yönetmeni, 7 Aralık 2026. Kaynak: `b16-p1-plan.md` (v2, Seçenek A, ~46,6 sn), `b16-senaryo.md`, rehberdeki "Kullanıcı kuralları – tutundurma ve ses", `b15-inceleme.md` §9.
**Durum (7 Aralık 2026, üretim yapıldı):** kullanıcı B16 için ses kredisi üst sınırını kaldırdı (onay sorulmaz, ≥300 kredi yedek, her 5 üretimde bakiye kontrolü). Bütün replikler ve alternatifleri ElevenLabs MCP ile **`eleven_v4`** modelinde üretildi (flow `zo5KsZbPypOOqH0qqCmZ`), Whisper ile seçildi, içe aktarıldı; efekt ve ortamlar ücretsiz üretildi. Render alınmadı. Seçim tablosu: §8. Gerçek harcama: §6.
**Açılış kararı (kullanıcı):** A, ama **"15 saniye önce" yazısı YOK**. Flash-forward'dan kafa darbesine **geri sarma** ile dönülür: `ses/b16/geri_sarma.mp3` (1,4 sn, §4.5). Son kanca K1.

**B15'ten alınan ders.** B15'in ilk seslerinde duygu etiketi yalnız `tags` alanındaydı (`[scared, trembling]` gibi tek bir genel etiket) ve kullanıcı "korku yok sinir yok" dedi. Düzeltmede (commit `a69e3d2`, `724-16-ses/takes2/`) her replik için 1–2 çekim üretildi, cümleye özel daha keskin etiketler kullanıldı (`[angry shout]`, `[stifled gasp]`, `[crying, pleading shout]`, B14'te `[furious, shouting]`), beden de sesin doruğuna kilitlendi (`b16.py`: "La ne derdii!"de gövde atılır, "lütfen"de çöker). Bu planda üç şey farklı yapılır:
1. Etiket cümlenin **içine**, duygunun değiştiği kelimenin önüne konur (ör. `olabilir [voice cracking] miydi?`). Böylece duygu kelime düzeyinde yönlendirilir.
2. Her kilit replikte **2–3 çekim**, birbirinden gerçekten farklı yorumla planlanır. En canlısı seçilir.
3. Her replik için **doruk anı** (sesin tepe noktası) yazılır. Görüntü yönetmeni yüzü ve bedeni bu ana kilitler.

[D] = doğaçlama (plan v2 §7 sorusu 5'te kullanıcı onayı bekliyor). İşaretsiz metinler kullanıcının ya da onaylı taslağındır ve **harfi harfine** gönderilir; yalnız köşeli parantez içinde etiket eklenir.

---

## 1. Oyuncu seçimi

Sesler `mcp__ElevenLabs__creative_list_voices` (Türkçe filtre) ile seçildi; listeleme ücretsizdir. Seçilen yeni seslerin hiçbiri `src/studio/sesler_elevenlabs.json`'da yok, yani dizide **ilk kez** kullanılıyor. Aynı sahnede iki karakter aynı sesi almıyor.

| karakter | voice_id | ElevenLabs adı | neden |
|---|---|---|---|
| **Ece** | `o9DOmAyPjfFu8AfoFAnM` | Nazlı Yeni (mevcut; `ece724`) | Süreklilik. B15'te duygu yelpazesi kanıtlandı |
| **Keseleyen amca** (55–60) | `mF7tIc9VLrznhGooGjaT` | Seyfullah Kartal | Etiketi "old", İstanbul aksanlı, "tok ve etkili", tanımında "geniş duygu yelpazesi, karakter seslendirmesi" var. Tok sesten ince "Hıııh!"a geçişi taşıyabilecek tek yaşlı İstanbul sesi. Utangaç (K_02) ile dedikoducu sitem (K_03) arasında renk değiştirebilmesi gerekiyor |
| **Yatan amca** (60–65) | `0DihkedLJYKoWg7H1u4d` | Ergun Kalbak | "60 yaşında, derin ses, İstanbul Türkçesi". Kalın göğüs sesi "Ohh… mis gibi…" keyif iniltisine uygun. Keseleyenden belirgin biçimde daha bas, iki amca karışmaz |
| **Tas döken amca** | – | – | Konuşmaz (deadpan). Yalnız üç tas efekti (§4) |
| **Yaşlı bey** (72–78) | `oafr6pIDZj0XlLA4eHub` | Arif Yaşaroğlu – Dublaj Sanatçısı | Etiketi "old", İstanbul. Eski dublaj okulunun diksiyonu (net ünsüzler, yumuşak "ğ", inişli cümle sonu) 80'lerin kibar İstanbul Türkçesine bugünkü anlatıcı seslerinden çok daha yakın. Hız 0,92 |
| **Teyze** (55–65) | `EVZ9Mv5NEajeG0B2GSD5` | Perihan – Warm & Calm Mature Narrator | Kütüphanede Türkçe yaşlı kadın sesi çok az. Perihan anaç ve olgun bir İstanbul sesi; azar etiketlerle (`[scandalized, scolding]`) ısıtılır. Yedek: `5NSKPdyhYtKjejoW8FWP` (Birgül, "tanıdık, sıcak"). `yasli724` (Sultan) dizide kullanıldığı için seçilmedi |
| **Fısıldayan genç** (20–25) | `5F9s8SzpXwn8YW1H66F0` | theDeka Kartal | "Soft, yumuşak İstanbul genci". Fısıltıda kaba durmaz, kasıntı ve bilmiş tona uygun. Yedek: `ewguNMqv2YxaWHVlNa45` (Muhittin Efecan) |
| **Esnaf** (45–55) | `hl7naHI8cIii9UUkxCK4` | Sadık Açıkgöz | Orta yaş, İstanbul. Tanımında "merak uyandıran, doğal duraklar, ölçülü vurgu" var: "Efendim? Vay… fay mı?" ritmine birebir uyuyor. Sıcak, güler yüzlü. Yedek: `inzFHz8szkpSu6oDlL8m` (Kutluk Tunç, "İstanbul Türkçesi, net diksiyon") |
| **Gazeteci çocuk** [D] | `qHjcDL87pelA6RkUz0Ij` | The Kid – Çocuk | Türkçe çocuk sesi. Tek kelime, uzaktan |
| **Radyo spikeri** [D, OPSİYONEL] | `6lyzNsM2e0qlPBVWEbqF` | Resul Demir | Profesyonel haber spikeri tınısı. **Yalnız kullanıcı anons metnini onaylarsa** üretilir (bkz. §4.3). Dizideki `spiker` (Cavit) sesi tekrar kullanılmadı |

**Diksiyon ayarı (80'ler karakterleri: yaşlı bey, teyze, esnaf, genç):** hız 0,92 (yaşlı bey 0,90), v3 stabilitesi "Natural" (0,5). İkinci ve üçüncü çekimler "Creative" (0,0) ile alınır, böylece yorumlar birbirinden gerçekten ayrışır.

**Risk (üretimden önce kontrol edilecek):** MCP hesabında ses yuvası 4/3 görünüyor (dolu). Kütüphane seslerinin MCP üzerinden yuva açmadan kullanılıp kullanılamadığı, **ilk üretimde en kısa replikle** (Y_02 "Hoop!", 21 kredi) denenir. Kullanılamazsa kullanıcıya sorulur: eski bir yuva boşaltılır ya da yedek sese geçilir.

---

## 2. Replik tablosu

Zaman = parça zaman çizelgesi (plan v2 §2). "Doruk" = sesin tepe noktası (klip içi sn → parça sn); görüntü yönetmeni yüz ve bedeni buna kilitler. Model `eleven_v3` (B15 ile aynı, 1 kredi/karakter, etiketler dahil). **t1 = birincil çekim**, t2/t3 = alternatifler.

> **Üretimde değişti:** model **`eleven_v4`**. Etiketler v4 rehberine göre sadeleştirildi: tiresiz düz kelimeler (`high-pitched` → `high voice`), sahne yönergesi yok (`eyes down`, `staring at the ceiling`, `shaking her head` çıkarıldı), yalnız sesin nasıl çıkacağı yazıldı. Gönderilen tam metinler `724-17-ses/takes/` adlarıyla `public/episodes/724-17-ses.json` (`tags`, `take`) içinde. Her çağrı 2 varyasyon üretti (`a`/`b`), yani dosyalar `<id>_t<k><a|b>.mp3` (toplam 94 çekim).

| id | karakter | voice_id | t1 (gönderilecek tam metin) | alternatif çekimler | hedef süre | doruk → görüntü |
|---|---|---|---|---|---|---|
| K_01 [D] | keseleyen | mF7t… | `[sharp shocked inhale, high-pitched] Hıııh!` | t2 `[startled, prissy, sharp intake] Hıııh!` | 0,5 | 0,15 (→0,15): nefesin tepesi = kolların kadraja fırladığı kare |
| E_01 [D] | Ece | o9DO… | `[coughing up water] Öhö! Öhh-hhö!` | t2 `[sputtering water, choking] Hhh… öhö!` | 0,4 (kırpılır) | ilk "Öhö" (→2,05): göğüs sarsılır, ağızdan su |
| E_02 [D] | Ece | o9DO… | `[wincing in pain, through gritted teeth] Ahh… sss… kafam…` | t2 `[groaning, dazed, hissing in pain] Ahh… sss… kafam…` · t3 `[quiet, sharp pain, breath held] Ahh… sss… kafam…` | 1,6 | "sss" (~0,7 → 3,3): dişler sıkılır, omuzlar kulaklara çıkar. "kafam"da iki el başı sıkar |
| E_03 [D] | Ece | o9DO… | `[scared, trembling voice] Kan mı bu?` | t2 `[breathless, rising panic] Kan mı bu?` | 0,8 | "Kan" (→4,95): parmaklar gözün önünde durur, alt dudak titrer |
| Y_01 [D] | yatan amca | 0Dih… | `[contented groan, relaxed] Ohh… mis gibi…` | t2 `[deep satisfied sigh] Ohh… mis gibi…` | 1,0 | "Ohh"un sonu (~0,5 → 7,1): Ece'nin gözü kapıya kayar, baş sonra gelir |
| E_04 [D] | Ece | o9DO… | `[dazed whisper, disoriented] Hamam mı bu…?` | t2 `[slow, confused murmur] Hamam mı bu…?` | 0,8–1,0 | "Hamam" (→9,6): kaş kalkar. Bu fısıltı yankılanır ve sesleri tek tek kestiren tetik olur (10,6) |
| K_02 | keseleyen | mF7t… | `[shyly, softly, a little hurt] kadınlar günü dündü` | t2 `[embarrassed whisper, eyes down] kadınlar günü dündü` · t3 `[prim, offended modesty, slow] kadınlar günü dündü` | 1,4 | "dündü" (~1,0 → 15,1): çene göğse gömülür, burun ucu kızarır. Replik keseleyenin gözü yere indiği karede başlar |
| E_05 | Ece | o9DO… | `[muttering, exhausted disbelief] daha korkunç bi hikaye olabilir [voice cracking] miydi?` | t2 `[bitter half-laugh, sarcastic, to herself] daha korkunç bi hikaye olabilir miydi?` · t3 `[deadpan, flat, staring at the ceiling] daha korkunç bi hikaye olabilir miydi?` | 1,8 (gerçekçi 2,0–2,3) | "miydi" çatlaması (→~17,9): dudak köşesi acı acı kıvrılır. "korkunç" öncesi burundan kısa hava |
| E_06 | Ece | o9DO… | `[flustered, rushed, apologetic] pardon [rising, embarrassed] pardonnn` | t2 `[mortified, high-pitched] pardon pardonnn` · t3 `[mortified, eyes squeezed shut, tiny voice] pardon pardonnn` | 1,2 | ikinci "pardonnn"un uzaması (~0,6 → 19,3): kararsız adım, uzanan kol yoklar |
| Y_02 [D] | yatan amca | 0Dih… | `[startled bark] Hoop!` | t2 `[surprised yelp] Hoop!` | 0,3 | başlangıç (→20,0): göbeğini içine çeker. "şlap"tan 0,1 sn sonra gelir |
| E_07 [D] | Ece | o9DO… | `[disgusted, throaty] Ööh!` | t2 `[grossed out, recoiling] Ööh!` | 0,3 | (→20,2): el bilekten silkelenir, üst dudak kıvrılır. "Hoop!" ile 0,1 sn bindirme |
| K_03 | keseleyen | mF7t… | `[indignant, gossipy half-whisper] cıbıldak cıbıldak girmiş bide` | t2 `[tutting, scandalized, to his friends] cıbıldak cıbıldak girmiş bide` · t3 `[huffy, mock-offended, slow] cıbıldak cıbıldak girmiş bide` | 1,8 (gerçekçi 1,9–2,1) | ikinci "cıbıldak" (~0,6 → 22,9): çenesiyle kapıyı işaret eder. İç kapının "küt"ünden ≤0,1 sn sonra başlar |
| E_08 | Ece | o9DO… | `[breathless, panicked, nervous half-laugh] nereye düştük lan öyle` | t2 `[panting, wide-eyed, shaky] nereye düştük lan öyle` · t3 `[out of breath, half laughing half crying] nereye düştük lan öyle` | 1,6 | "lan" (~0,8 → 26,6): ağız güler, gözler korkar; göğüs hızlı inip kalkar. **Parçadaki tek gülme sesi** |
| C_01 [D] | gazeteci çocuk | qHjc… | `[shouting, distant street call] Gazeteee!` | (tek çekim) | ≤0,8 | – (kadraj dışı, pan'ın 7. durağı) |
| E_09 | Ece | o9DO… | `[stunned, disbelieving, drawn out] Şaka yapıyosuunn` | t2 `[whiny, rising in disbelief] Şaka yapıyosuunn` · t3 `[slow, awed, breath catching] Şaka yapıyosuunn` | 1,6 | "suunn" yükselişi (~0,9 → 32,3): şakaktaki el **ilk kez** iner |
| B_01 | yaşlı bey | oafr… | `[politely, gently concerned, old-fashioned] Hanımefendi, affedersiniz… üşümüyor musunuz efendim?` | t2 `[soft, hesitant, very courteous] Hanımefendi, affedersiniz… üşümüyor musunuz efendim?` | 2,5 (**gerçekçi 3,2–3,6**) | "üşümüyor" (→~34,6): bakış kıyafete kayar, hemen yüze döner. Ece kollarını göğsünde kavuşturur |
| T_01 | teyze | EVZ9… | `[scandalized, scolding, motherly] Aman Yarabbi… kızım, hamamdan böyle mi çıkılır?` | t2 `[horrified, tutting] Aman Yarabbi… kızım, hamamdan böyle mi çıkılır?` · t3 `[shaking her head, nagging] Aman Yarabbi… kızım, hamamdan böyle mi çıkılır?` | 2,4 (gerçekçi 2,8–3,0) | "Yarabbi" (→~36,0): file çanta göğse bastırılır. "çıkılır"da Ece'nin ağzı cevap için açılır |
| G_01 | fısıldayan genç | 5F9s… | `[whispering, conspiratorial] Turist herhalde. Ecnebi.` | t2 `[smug whisper, know-it-all] Turist herhalde. Ecnebi.` | 1,3 | "Ecnebi" (→~38,6): Ece göz → baş sırasıyla gence döner. Teyzenin son hecesine 0,1 sn biner |
| E_10 | Ece | o9DO… | `[hopeful, hurried, out of breath] Abi wifi var mı?` | t2 (yalnız telaffuz önerisi onaylanırsa) `[hopeful, hurried] Abi vayfay var mı?` | 1,0 | "wifi" (→~39,5): bir adım öne, avuç açık |
| S_01 | esnaf | hl7n… | `[puzzled, polite, faintly amused] Efendim? Vay… fay mı? O ne demek kızım, Rumca mı?` | t2 `[leaning in, hard of hearing, kindly] Efendim? Vay… fay mı? O ne demek kızım, Rumca mı?` · t3 `[genuinely curious, warm, smiling] Efendim? Vay… fay mı? O ne demek kızım, Rumca mı?` | 2,9 (**gerçekçi 3,3–3,6**) | "Rumca mı?" (→~42,7): gülme anı. Esnafın yarım gülümsemesi tam bu kelimede açılır; Ece donuk |
| R_01 [D, OPSİYONEL] | spiker | 6lyz… | `[calm, formal radio announcer] Sayın dinleyicilerimiz, saat dokuzu on geçiyor. İstanbul'da hava açık, poyraz serin esiyor.` | – | 2,8 (AM filtreli, kısık) | – |

### 2.1 Çekim seçme kuralları (K-a: aynı tepki parçada iki kez olmaz)
- **Gülme:** yalnız E_08. Başka hiçbir çekimde gülme etiketi yok (E_06 ve S_01'in eski "laugh/chuckle" varyantları bu yüzden çıkarıldı). E_08 için t2 seçilirse parçada gülme sesi hiç kalmaz; bu da kabul edilir.
- **İç çekiş:** yalnız Y_01 t2'de. Teyze, Ece ve yaşlı bey etiketlerinden "sigh" çıkarıldı.
- **Keskin nefes alma (gasp/inhale):** yalnız K_01. E_01 t2 ve T_01 t2'deki "gasp" etiketleri bu yüzden çıkarıldı.
- **Fısıltı:** E_04 (sersem), G_01 (komplocu). K_02 t2 (fısıltı) seçilirse K_03 için t2 ya da t3 (fısıltısız) seçilir; keseleyen iki kez fısıldamaz.
- **Uzatılmış hece:** E_06 "pardonnn" ile E_09 "yapıyosuunn" iki farklı duygu taşımalı: biri yükselen mahcubiyet, öbürü inanmazlık. İkisi aynı melodiyle gelirse E_09'da t3 (yavaş, nefesi kesik) seçilir.
- Seçim önce Whisper ile (benzerlik ≥0,9; "cıbıldak", "Ecnebi", "Rumca" ve "wifi" özellikle), sonra kulakla yapılır. **Kulak seçimini kullanıcı yapar** (çekimler `724-17-ses/takes/` altında `<id>_t1/_t2/_t3.mp3` olarak sunulur).

### 2.2 Telaffuz önerileri (metin DEĞİŞMEZ; genel yönetmene öneri)
- **"wifi":** Türkçe model "vifi" okuyabilir. O zaman esnafın "fay mı?" cevabı boşa düşer. Önce t1 aynen üretilir. Whisper ya da kulak "vifi" duyarsa, yalnız ses metni için `vayfay` okunuşu önerilir (`okunus` alanı; altyazı "wifi" kalır). Kullanıcı onayına bağlı.
- **"bide":** sesçe "bi de" ile aynı okunur; değişiklik gerekmez, aynen gönderilir.
- **"yapıyosuunn", "pardonnn":** uzatmalar metinde var. Model uzatmazsa etiketle (`drawn out`) güçlendirilir, metne dokunulmaz.

### 2.3 Zaman uyarısı (genel yönetmene)
Gerçekçi kibar tempoyla B_01 (~3,4), S_01 (~3,4, plan §3'teki duraklar zaten ~3,4 sn ediyor), T_01 (~2,9) ve E_05 (~2,1) hedeflerini aşar. Parça ~1,5–2 sn uzar (~48 sn). Konuşmasız aralıklar değişmez, K-c etkilenmez. Önceki bölümlerde olduğu gibi zaman çizelgesi **üretilen seslerin kelime zamanlarından** türetilir (`b16.py` düzeni); sesi hızlandırıp diksiyonu bozmayın.
**Üretilen gerçek süreler (içe aktarılmış dosyalar):** B_01 3,85 · S_01 4,60 · T_01 4,08 · E_05 3,33 · E_02 2,69 · K_02 2,23. Hedeflerin üstündeki fark toplam ~+4 sn; parça ~50 sn'ye çıkabilir. Kesim önerisi gerekirse genel yönetmene: S_01'de "Vay… fay mı?" sonrası 0,2 sn duraklama kısaltılabilir (kurguda, sesi hızlandırmadan).

---

## 3. Sözsüz insan sesleri (her biri ≤2 sn, her biri parçada bir kez)

| ses | kim | süre | kaynak | not |
|---|---|---|---|---|
| "Hıııh!" (keskin, ince nefes çekiş) | keseleyen | 0,5 | **ElevenLabs** K_01 | Karakterin sesi olmalı; ücretsiz kaynak bunu veremez |
| Su öksürüğü | Ece | 0,4 | **ElevenLabs** E_01 | Ece'nin tınısı şart. Yedek: earshot `cough/person` + perde +3 yarım ton (tını tutmazsa kullanılmaz) |
| Dişler arası acı ("Ahh… sss…") | Ece | (E_02 içinde) | **ElevenLabs** | Ayrı dosya yok |
| Keyif iniltisi "Ohh…" | yatan amca | (Y_01 içinde) | **ElevenLabs** | – |
| İrkilme "Hoop!" | yatan amca | 0,3 | **ElevenLabs** Y_02 | – |
| Tiksinti "Ööh!" | Ece | 0,3 | **ElevenLabs** E_07 | B12'deki "Iyy..." tekrar edilmedi |
| Sinir gülüşü + soluk soluğa | Ece | (E_08 içinde) | **ElevenLabs** | Ayrı nefes dosyası kullanılmaz (tekrar riski) |
| Yutkunma (43,0) | Ece | 0,4 | **Ücretsiz:** `ses_kutuphanesi.py`'ye yeni `yutkunma()` sentezi (dar bant 180–900 Hz ıslak tık + kısa alçak "glk", 0,35 sn) | Kısık, yakın; parçadaki tek yutkunma. Yedek: earshot `make "a person swallowing nervously, close"` |
| Ece'nin acıyla ritimli soluğu (2,6–6) | Ece | – | **Yok** | Bilinçli olarak eklenmez: E_02 ve E_03 zaten nefesli, ayrı nefes dosyası K-a'yı bozar |

---

## 4. Efekt ve ortam listesi

Öncelik sırası: (1) BigSoundBank CC0 (`tools/gercek_sesler.py`), (2) earshot (`/opt/earshot/bin/earshot make|build`, MIT, ağsız), (3) `tools/ses_kutuphanesi.py` sentezi, (4) kütüphanedeki eski dosyalar (yalnız daha önce bu parçada çalmadıysa). **ElevenLabs efekti kullanılmaz** (0 kredi). Her dosya parçada bir kez çalar; benzer sesler ayrı kayıtlardan gelir. Yeni dosyalar `public/ses/efekt/b17_*.mp3` adıyla kaydedilir, `katalog.json`'a ve gerekirse `LISANSLAR.csv`'ye işlenir.

### 4.1 Hamam (iç)
| zaman | ses | süre | kaynak / komut | seviye (vol) | yankı (ıslak %) |
|---|---|---|---|---|---|
| ~0,45–1,85 | **GERİ SARMA** (yeni karar; "15 saniye önce" yazısının yerine) | 1,4 | `ses/b16/geri_sarma.mp3`: görüntü tersten akarken flash-forward'un üstüne biner; dosyanın sonundaki "tak" (1,27 sn) = kesme karesi, ardından 0,12 sn duruş | 0,5 | %12 (dosyada) |
| 1,80 | boğuk zil kuyruğu | 0,3 | B15 dosyası `efekt/b16_zil_boguk` (son 0,3 sn, 40 ms sönüm) | 0,5 | 0 (su altı, kuru) |
| 2,40 | **TOK** (alın, mermer kurna kenarı) | 0,2 | earshot `plate/ceramic` −6 yarım ton + `ses_kutuphanesi` 90 Hz kısa gövde vuruşu (30 ms) katmanı | 0,9 | %20, kuyruk 1,2 sn'de kesilir |
| 2,40–4,40 | **kulak çınlaması** | **2,0** (sınır) | Yeni sentez `cinlama_b17()`: 6,3 kHz + 6,9 kHz sinüs (vuru), 2,0 sn, 0,15 sn'de açılır, 1,6 sn'den kapanır. Eski `cinlama.mp3`, `el_kulak_cinlama`, `b12p3s_cinlama` kullanılmaz | 0,35 | 0 (kafanın içi) |
| 2,40–4,40 | ortam boğulması | – | Hamam ortamına 600 Hz alçak geçiren; 4,40'ta 0,3 sn'de açılır (çınlama bitince dünya geri gelir) | – | – |
| 4,20 | parmaklar arasında ıslaklık (insert) | 0,2 | earshot `cloth/rustle` kırpılmış + yüksek geçiren 2 kHz, çok kısık | 0,15 | %10 |
| 7,80 | ahşap kapı gıcırtısı | 0,8 | earshot `door/creak` (2,25 → ilk 0,8 sn) | 0,6 | %30 |
| 8,00–9,20 | kese "şırt-şırt" (4 vuruş) | 1,2 | Yeni sentez `kese()`: 4 pembe gürültü patlaması, bant 1,5–5 kHz, vuruş arası 0,28 sn, her vuruş farklı perde/şiddet. Katman: `b11e_sunger.mp3`tan 0,1 sn doku | 0,45 | %25 |
| 8,30 | **Tas 1** "şarrr" (tam dökme, keyif) | 0,7 | earshot `build` tarifi: `drink/pour` gürültü bölümü + `splash/plunge` (yere çarpma), 0,7 sn | 0,55 | %30 |
| 10,60 | kese kesilir | – | Kese sesi kesilir (sönüm yok, kuru kesme: "donma" duyulsun) | – | – |
| 11,10 | tas kenarından ince süzülme | 0,4 | earshot `faucet/run` ince bölümü, yüksek geçiren 1,2 kHz | 0,3 | %35 |
| 11,60 | ıslak sırtın mermerde sürtünmesi | 0,3 | earshot `make "wet bare back sliding on a marble slab"`; yedek `b12p3s_surt.mp3` 0,3 sn + perde −2 | 0,35 | %25 |
| 12,00 | pirinç musluk gıcırtısı | 0,4 | `b7_musluk_kapat.mp3` (B7) 0,4 sn + perde +2 yarım ton (metal ciyaklaması); yedek earshot `lock/latch` + `door/creak` kısa | 0,45 | %35 |
| 12,40–13,60 | **SESSİZLİK** | 1,2 | Hamam ortamı **0,015**'e iner: yalnız oda tonu kalır, su katmanı musluk kapanınca kesilir. Dijital sessizlik yok | 0,015 | – |
| 12,90 | fil gözünden damla "tıp" | 0,1 | Yeni sentez `damla_b17()` (1,1→2,6 kHz cıvıltı, 40 ms) | 0,4 | **%50, kuyruk 1,4 sn**: sessizliğin tek sesi; kubbeyi bu duyurur |
| 15,50 | tasın kurnaya dalışı "glup" | 0,3 | earshot `splash/plunge` (0,69 → 0,3) + `water/plop` gövdesi | 0,45 | %25 |
| 18,10 | **Tas 2** "şırıl" (yavaş, ince şerit, omza) | 0,5 | earshot `drink/pour` **yavaş** başlangıç bölümü (Tas 1'deki gürültü bölümünden farklı kayıt) | 0,4 | %25 |
| 19,90 | göbekte "şlap" | 0,2 | earshot `make "a wet open palm landing on a bare belly"`; yedek yeni sentez (60 ms gürültü + 140 Hz gövde). `tokat.mp3` ve `b13_tokat` kullanılmaz (B13'te kullanıldı) | 0,6 | %20 |
| 21,40 | Ece'nin el yordamıyla kapıyı itmesi | 0,15 | earshot `knock/hollow` çok kısık | 0,2 | %20 |
| 22,10 | iç kapı "küt" | 0,3 | earshot `cupboard/shut` −4 yarım ton (daha ağır ahşap) | 0,6 | %25 |
| 22,30 | (kapanan kapının ardında buhar savrulması) | 0,4 | earshot `whoosh/airy` çok kısık | 0,12 | %30 |
| 24,10 | **Tas 3** metal "tın" (boş tas) | 0,2 | earshot `pot/clang` (0,94 → 0,2, ilk vuruş) | 0,5 | %40 (bakır tınısı yankıda biter) |
| boyunca | hamam ortamı döngüsü | – | Yeni `hamam_ortam` (`ses_kutuphanesi.py`): `oda_tonu` (BigSoundBank #2458) + earshot `faucet/run` (uzak, 800 Hz alçak geçiren) + hamam yankısı | **0,04** | – |

**Hamam yankısı (reverb ayarı):** ffmpeg `afir` + sentetik dürtü yanıtı (IR). IR üstel sönen gürültü: RT60 **2,4 sn**, ön gecikme 25 ms, 5 kHz üstüne yüksek frekans sönümü (mermer + buhar), erken yansımalar 11/23/37 ms (kurna, sütun, kubbe). IR bir kez üretilir (`public/ses/b17_hamam_ir.wav`). Diyalog netliği için ıslak oranlar: konuşma %15–20; E_04 fısıltısı %35 (fısıltı kubbede büyür, bu yüzden herkes duyar); Y_01 kapının ardından: `kapi_arkasi` süzgeci + %40 ıslak. Öne çıkan seslerin yankı kuyrukları **1,8 sn'de kesilir** (K-b). Her kuyruk bir sonraki olayın altında biter.

**Sesler tek tek kesilir (10,6–12,4; onaylı karar):**
1. 10,60 **kese** kuru kesilir (eldiven donar).
2. 11,10 **tas dökme** biter. Yerine tas kenarından ince süzülme (0,4) gelir, o da kendiliğinden kesilir.
3. 11,60 yatan amca döner: **mermerde sürtünme** (0,3).
4. 12,00 **musluk** gıcırdar ve kapanır. Ortamın su katmanı 0,15 sn'de 0'a iner.
5. 12,40 **sessizlik**: oda tonu 0,015 + 12,90'da tek damla.

Her adım bir öncekinden ~0,5 sn sonra gelir; her adımda miksten bir katman eksilir. Ortam seviyesi de adım adım düşer: 0,04 → 0,032 → 0,025 → 0,015.

### 4.2 Sokak (dış, 80'ler, gündüz)
| zaman | ses | süre | kaynak / komut | seviye |
|---|---|---|---|---|
| 24,20 | sokak ortamı J-cut (motor otomatik, kesmeden 0,4 sn önce) | – | aşağıdaki döngü | 0 → 0,04 |
| 24,60 | dış kapı "bam" (çarparak açılır) | 0,3 | earshot `door/slam` (0,64 → 0,3) + dış mekân kısa yansıma | 0,8 |
| 24,60 | hamam yankısının kesilmesi | – | Hamam ortamı ve yankı kuyrukları "bam"da **kesilir** (sönüm yok): kapalı, yankılı mekândan açık ve kuru mekâna akustik sıçrama | – |
| 24,90 | ıslak taban "şap" (basamak) | 0,2 | `el_islak_adim.mp3`'ten tek adım | 0,5 |
| 25,20 | martı | 0,6 | BigSoundBank'ta martı (goéland/mouette) kaydı aranır, CC0 sayfadan doğrulanır, `gercek_sesler.py` EFEKT tablosuna eklenir. Bulunamazsa earshot `make "a seagull calling overhead"`. O da olmazsa **çıkarılır** | 0,3 |
| 27,60 | Murat 131 taksi geçişi + korna | 0,4 | earshot `car_horn/honk` +2 yarım ton (80'lerin ince, tenekemsi kornası) | 0,45 |
| 28,90 | egzozu delik Murat 124 "pat-pat" | 0,6 | earshot `build`: `car_engine/start` rölanti bölümü (0,3) + iki adet 250 Hz alçak geçirenli `balloon/burst` (patlama) | 0,5 |
| 29,40 | Amerikan dolmuş geçişi | 0,8 | earshot `pass/car` (5,26 → orta 0,8 sn), 1,5 kHz alçak geçiren (eski V8 homurtusu) | 0,3 |
| 27,40–31,40 | radyo (dükkân önü) | – | §4.3 | 0,08 |
| 30,60 | "Gazeteee!" [D] | ≤0,8 | C_01 (ElevenLabs) + `aecho=0.8:0.4:60:0.2` (sokak yankısı) | 0,35 |
| 33,00 | bastonun kaldırıma dokunuşu | 0,12 | earshot `crutch/tap` | 0,3 |
| 35,50 | file çantanın hışırtısı (teyze göğsüne bastırır) | 0,3 | earshot `cloth/rustle` (0,3) | 0,25 |
| 40,10 | esnafın hasır sandalyesi gıcırdar (doğrulurken) | 0,4 | earshot `floor/creak` +4 yarım ton (hasır/ahşap) | 0,3 |
| 40,10 | tespih şıkırtısı | 0,3 | earshot `tick/glass` ×3 hızlı (taneler), kısık | 0,2 |
| boyunca | **sokak ortamı döngüsü** | – | `sehir_kavsak` (BigSoundBank #0608, 3 kHz alçak geçiren: karbüratörlü, daha "yuvarlak" trafik) + `kafe_kalabalik` (#2561) 1/3 seviyede, yüksek geçiren 200 Hz (açık hava kalabalık mırıltısı). Kısa yansıma `aecho=0.8:0.3:35:0.15` (bina cepheleri) | **0,04** |

### 4.3 Radyo anonsu (kullanıcı onayı YOK, varsayılan = anlaşılmaz)
Anons metni [D] ve onay bekliyor. **Varsayılan plan (0 kredi):**
- Altta **kamu malı müzik** (`tools/muzik_indir.py` → `muzik/pd_*`; hafif bir parça, 27,4–31,4 arası 4 sn) AM bandına sokulur: `highpass=f=300,lowpass=f=3000`, hafif bozulma `acrusher=bits=10:mix=0.25`, 0,3 sn'de bir dalgalanan seviye (anten zayıf).
- Üstte **anlaşılmaz spiker mırıltısı**: Chatterbox (MIT, `tools/seslendir.py`) ile resmî tonda bir cümle okunur, **ters çevrilir**, 120 ms'lik hecelere kesilip karıştırılır, aynı AM süzgeciyle uzaktan duyulur. Kelime seçilemez, yalnız "radyoda biri konuşuyor" hissi kalır.
- Cızırtı: yeni pembe gürültü sentezi (2–6 kHz bant, 0,02). `b11_cizirti.mp3` kullanılmaz.
- Toplam radyo seviyesi 0,08: diyalog yok, pan boyunca tek "söz" katmanı bu.

**Kullanıcı anonsu onaylarsa:** R_01 (Resul Demir, 122 kredi) aynı AM zincirinden geçer, müzik onun altında 0,03'e iner. Saat ve dönem sözle kurulur.

### 4.4 Müzik
- Hamamda müzik **yok**: komedi deadpan ve sessizlik üzerinden işliyor. Duygu dönüşü (10,6–13,6) sessizlikle yapılır (rehber: sessizlik en güçlü araç).
- Sokakta yalnız radyodan gelen müzik (diegetik).
- Kapanış kartında (45,8–46,6) `jenerik_tema` motifinin son 0,8 sn'si (leitmotif, kilit an). Asılı kanca K1 sırasında (43,0–45,8) müzik yok: yalnız radyo cızırtısı kısık, yutkunma duyulsun.

### 4.5 Üretilen dosyalar (7 Aralık 2026; hepsi ücretsiz, 0 kredi)
Üretici: `tools/ses_kutuphanesi.py e_b16p1` (`/opt/tts/venv/bin/python tools/ses_kutuphanesi.py e_b16p1`). Bölüme özel olan yalnız bu tarif; araçlar genel ve parametreli olarak kütüphaneye girdi: `earshot()`, `kirp()`, `ilk_olay()`, `ir_mekan()`, `yankila()`, `bant_hizi()`, `geri_sarma()`, `cinlama()`, `kese()`, `damla()`, `yutkunma()`, `ten_sapir()`, `konusma_mirilti()`, `am_radyo()`, `makam_ezgi()`. Hamam yankısı efektlere **dosyada uygulandı** (öne çıkanların toplam süresi ≤1,8 sn; çınlama tam 2,0). Diyaloğun yankısı miks aşamasında `ses/b16/hamam_ir.wav` ile (`afir`) verilir. Kataloğa (`katalog.json`, kategori `b16`) ve `LISANSLAR.csv`'ye işlendi.

| dosya (`public/ses/b16/`) | süre | kaynak ve lisans | plandan sapma |
|---|---|---|---|
| `geri_sarma` | 1,40 | kese sentezi + earshot `drink/pour`, `door/creak`, `splash/big` + B15 `b16_zil_boguk` → tersten, hızı 1,6×→7× artarak; perdesi 300→2600 Hz yükselen teyp vınlaması; 11 Hz bant titremesi; sonda "tak". Kendi sentezimiz + Earshot (MIT) | yeni (kullanıcı kararı) |
| `zil_kuyruk` | 0,30 | B15 `efekt/b16_zil_boguk` son 0,3 sn | – |
| `tok` | 1,20 | earshot `plate/ceramic` −6 yt + 90 Hz gövde, %20 yankı | – |
| `cinlama` | 2,00 | sentez 6,3 + 6,9 kHz | **seviye 0,35 yerine 0,2 önerilir** (dosya tam ölçekli saf ton, tiz) |
| `islak_parmak` | 0,50 | earshot `cloth/rustle` 2 kHz yüksek geçiren | – |
| `kapi_gicirti` | 1,80 | earshot `door/creak` ilk 0,8 + yankı | – |
| `kese` | 1,60 | `kese()` 4 vuruş + `b11e_sunger` dokusu | mikste 10,6'da kuru kesilir |
| `tas1_sarr` | 1,70 | earshot `drink/pour` (1,6–2,3) + `splash/plunge` | – |
| `tas_suzulme` | 1,20 | earshot `faucet/run` 1,2 kHz yüksek geçiren | – |
| `sirt_surtunme` | 1,10 | `b12p3s_surt` −2 yt (earshot isteği anlamadı → plandaki yedek) | yedek kullanıldı |
| `musluk_gicirti` | 1,40 | `b7_musluk_kapat` +2 yt | – |
| `damla` | 1,50 | `damla()` sentezi, %50 yankı | – |
| `tas_dalis` | 1,10 | earshot `splash/plunge` + `water/plop` | – |
| `tas2_siril` | 1,30 | earshot `drink/pour` başlangıcı (Tas 1'den farklı bölüm) | – |
| `gobek_slap` | 0,90 | earshot `hit/slap` −3 yt + `ten_sapir()` | earshot sözlü isteği yerine katalog sesi |
| `kapi_itme` | 0,70 | earshot `knock/hollow` | – |
| `ic_kapi_kut` | 1,30 | earshot `cupboard/shut` −4 yt | – |
| `buhar_savrulma` | 1,00 | earshot `whoosh/heavy` (orta bölüm) | `whoosh/airy` katalogda yok |
| `tas3_tin` | 1,60 | earshot `pot/clang` ilk vuruş, %40 yankı | – |
| `dis_kapi_bam` | 0,30 | earshot `door/slam` + 35 ms yansıma, kuru | – |
| `islak_taban` | 0,20 | `el_islak_adim` tek adım | – |
| `korna_80ler` | 0,40 | earshot `car_horn/honk` +2 yt, 400–4000 Hz | – |
| `egzoz_patpat` | 0,60 | earshot `car_engine/start` rölanti + 2× `balloon/burst` 250 Hz alçak geçiren | – |
| `dolmus_gecis` | 0,80 | earshot `pass/car` 1,5 kHz alçak geçiren | – |
| `baston` | 0,12 | earshot `crutch/tap` | – |
| `file_canta` | 0,30 | earshot `cloth/rustle` (parmak sesinden farklı bölüm) | – |
| `hasir_sandalye` | 0,40 | earshot `floor/creak` +4 yt | – |
| `tespih` | 0,30 | earshot `tick/glass` ×3 farklı perde | – |
| `yutkunma` | 0,38 | `yutkunma()` sentezi | – |
| `hamam_ortam` (döngü) | 18,5 | oda_tonu (BigSoundBank #2458, CC0) + uzak su (earshot `faucet/run`, 800 Hz) + yankı | vol **0,04** |
| `hamam_ortam_susuz` (döngü) | 18,5 | aynı, su katmanı yok | musluk kapandıktan sonra (12,0→): 0,025 → 0,015 |
| `hamam_ortam_boguk` (döngü) | 18,5 | hamam_ortam 600 Hz alçak geçiren | çınlama sırasında (2,4–4,4) çapraz geçiş |
| `sokak80_ortam` (döngü) | 18,5 | `sehir_kavsak` (#0608, 3 kHz alçak geçiren) + `kafe_kalabalik` (#2561, 1/3) + 35 ms yansıma; CC0 | vol **0,04** |
| `radyo_80ler` | 4,60 | `makam_ezgi()` Hicaz dizisinde telli ezgi + `konusma_mirilti()` anlaşılmaz spiker + `am_radyo()`; tamamı kendi sentezimiz | **PD müzik yerine kendi ezgimiz** (`muzik_indir.py` dosyaları depoda yok; Hicaz ezgisi 80'ler dükkân radyosuna daha uygun). R_01 üretilmedi (anons onayı yok) |
| `hamam_ir.wav` | 2,43 | `ir_mekan(2.4, 0.025, 5000, (0.011, 0.023, 0.037))` | – |

**Çıkarılan:** martı (25,20). BigSoundBank'a bu ortamdan erişilemedi (vekil 403); earshot'ın "seagull" tarifi kedi miyavı + karga sesinden kurma, inandırıcı değil. Plandaki son seçenek uygulandı: çıkarıldı.

---

## 5. Miks notları

- **Seviyeler:** diyalog −16 LUFS (motor). Ortam dosyaları −20 LUFS, JSON'da **0,03–0,05** (rehber: sürekli ortam kulak tırmalamasın). Müzik/radyo diyalog altında otomatik ~−7 dB kısılır. Son master **−14 LUFS, tepe −1,5 dBTP, 48 kHz** (`tools/render.sh`).
- **Diyalog önceliği:** üst üste binen sesler (Y_02/E_07, T_01/G_01) aynı anda duyulur ama önde olan, ötekinden +3 dB yüksek: önce "Hoop!" sonra "Ööh!"; teyzenin son hecesinde G_01 −3 dB ile başlar, 0,1 sn sonra eşitlenir. Efektler replik çalarken 0,6 ile çarpılır (TOK ve "bam" hariç: replikle çakışmazlar).
- **Hamam iç akustiği:** dar, yankılı, sıcak. Diyalog 100 Hz altı kesilir, 2,5 kHz'e +1,5 dB (buharda netlik). Yankı §4.1. Mono'ya yakın, odak merkezde. Kapı arkasındaki Y_01: `kapi_arkasi` süzgeci (180 Hz–2 kHz) + %40 yankı.
- **Sokak dış akustiği:** kuru, geniş, açık. Uzun yankı yok, yalnız 35 ms bina yansıması. Ortam stereo geniş. Uzak sesler (çocuk, radyo, dolmuş) yüksek frekansı kırpılarak geride tutulur; yakın karakterler (yaşlı bey, teyze, esnaf) kuru ve yakın.
- **Geçiş:** hamam yankısından sokağa geçiş "bam" ile **kesmedir** (J-cut yalnız sokak ortamı için, 0,4 sn). Seyirci kulağıyla "dışarı çıktım"ı hisseder.
- **Ölçüm:** render sonrası `ffmpeg -af ebur128` (entegre LUFS + gerçek tepe); Whisper ile tüm parça yazıya dökülür ve senaryoyla karşılaştırılır (`tools/ses_kontrol.py`).
- **K-b ve K-c denetimi (render öncesi):** öne çıkan her sözsüz ses ve efekt ≤2,0 sn, kulak çınlaması tam 2,0 sn. En uzun konuşmasız aralık 3,8 sn (10,3→14,1); bu aralıkta her 0,5 sn bir ses eksilir.

---

## 6. Kuru maliyet tahmini

Hesap: `eleven_v3`, 1 kredi/karakter; etiketler dahil sayıldı (`elevenlabs.py` `COST`). Sayım betikle yapıldı.

| grup | çekimler | kredi |
|---|---|---|
| Ece (E_01–E_10) | 25 çekim | 1.258 |
| Keseleyen (K_01–K_03) | 8 | 423 |
| Yatan amca (Y_01–Y_02) | 4 | 120 |
| Yaşlı bey (B_01) | 2 | 181 |
| Teyze (T_01) | 3 | 224 |
| Genç (G_01) | 2 | 105 |
| Esnaf (S_01) | 3 | 254 |
| Gazeteci çocuk (C_01) [D] | 1 | 41 |
| **Toplam (bütün alternatifler dahil)** | **48 çekim** | **2.606** |
| Yeniden üretim yedeği (~%15; Whisper <0,9 ya da kulak reddi) | – | ~400 |
| **Tavsiye edilen tavan** | | **≈3.000** |
| Opsiyonel R_01 spiker (onaylanırsa) | 1 | +122 |
| Efekt, ortam, müzik | – | **0** (hepsi ücretsiz) |

- [D] repliklerin hepsi reddedilirse (E_01, E_02, E_03, E_04, E_07, K_01, Y_01, Y_02, C_01 = 676 kredi) yalnız kullanıcı/onaylı replikler kalır: **1.930 kredi**.
- Daha ucuz yol (önerilmez, kullanıcı "duygu aşırı önemli" dedi): yalnız t1 + kilit repliklerde t2 → ~1.650.
- **Kalan kredi** (`mcp__ElevenLabs__account_get_usage`, 7 Aralık 2026): plan payg, 2.320 / 10.000 kullanılmış, **kalan 7.680**. Ses yuvası 4/3. Tahmin kalan kredinin ~%39'u. `tools/elevenlabs.py` hesap1/hesap2 bakiyesi ayrıca `durum` ile (ücretsiz) teyit edilir.
- **GERÇEK HARCAMA (7 Aralık 2026): 4.872 kredi** (`account_get_usage`: 2.320 → 7.192 / 10.000; **kalan 2.808**). Tahminin ~1,9 katı, çünkü MCP `creative_generate_speech` her çağrıda **2 varyasyon** üretir (`generations_count` varsayılanı 2, talimat gereği değiştirilmedi) ve v4 de 1 kredi/karakter. 47 çağrı, 94 çekim, yeniden deneme yok. R_01 üretilmedi. Efekt, ortam ve müzik 0 kredi. Not: sayaç gecikmeli güncelleniyor; ara ölçümler eksik gösterdi, son okuma kendi hesabımızla birebir tuttu.
- **Sıra:** (1) Kullanıcıya bu tahmin gösterilir ve onay alınır. (2) Önce `seslendir` kuru çalıştırma. (3) Yuva/erişim testi: Y_02 t1 (21 kredi). (4) Kilit repliklerin t1'leri. (5) Alternatifler. (6) Whisper. (7) Kullanıcı kulak seçimi. (8) Yalnız reddedilenler yeniden. Her adımın harcaması bildirilir.

---

## 7. Dinleyip onaylanması gereken maddeler (kullanıcı)
1. Keseleyen (Seyfullah Kartal) tok sesten ince "Hıııh!"a çıkabiliyor mu? Çıkamıyorsa K_01 için t2 ya da başka bir ses denenir.
2. Yaşlı bey ve esnafın 80'ler kibar İstanbul diksiyonu: model bugünün anlatıcı tonuna kayıyor mu?
3. Teyze (Perihan) azarda yeterince telaşlı mı, yoksa fazla sakin mi? Sakin kalırsa yedek Birgül denenir.
4. E_05 "miydi"deki ses çatlaması ve E_08 sinir gülüşü: Ece'nin gecelik korkusu bu iki anda boşalıyor. Düz kalırlarsa yeniden üretilir.
5. "wifi" telaffuzu (§2.2).
6. Hamam yankısının oranı: diyalog netliği ile kubbe hissi arasındaki denge.
7. (Üretim sonrası) E_01 su öksürüğü: Whisper sözsüz sesi yazıya dökemez; öksürük mü, gülme mi gibi duyuluyor? (Seçilen çekimde dört kısa patlama, 2,3 sn'de kırpıldı.)
8. E_07 "Ööh!" modelde "Öğh! Öğh!" diye iki kez geldi; yalnız ilki kırpılarak alındı (0,95 sn). Tiksinti mi, kusma refleksi mi gibi duyuluyor?
9. K_01: model "Hıııh!"ı iki kısa nefes olarak üretti; daha keskin olan ikincisi tek başına kırpıldı (0,80 sn).
10. E_09: Whisper "yapıyosun" duydu; "suunn" uzatması yeterli mi? Yetmezse t2 ("yapıyorsun!", daha yükselen) yedek.
11. Geri sarma (`ses/b16/geri_sarma.mp3`): teyp/VHS hissi mi veriyor, yoksa bilim kurgu "zaman yolculuğu" gibi mi? Gerekirse vınlama seviyesi düşürülür.
12. Radyodaki Hicaz ezgisi ve anlaşılmaz spiker mırıltısı: dönem hissi veriyor mu?

---

## 8. Seçim tablosu (7 Aralık 2026)

Yöntem: her çekim faster-whisper `small` ile yazıya döküldü (şüphelilerde `large-v3`), benzerlik, süre, ses zarfı ve perde (pyin) aralığıyla karşılaştırıldı. Duygu açısından en canlı olan seçildi, düz okuma seçilmedi; telaffuz hatası olanlar elendi. K-a kuralları uygulandı: gülme yalnız E_08, iç çekiş yalnız Y_01, keskin nefes yalnız K_01, keseleyen fısıldamaz (K_02 t3, K_03 t2b; ikisi de fısıltısız), E_06 (yükselen mahcubiyet) ile E_09 (inanmazlık) farklı melodide. Seçilenler `724-17-ses/gelen/<id>.mp3` (kırpılmış), içe aktarılmış hâli `724-17-ses/<id>.mp3` + `manifest.json` (−16 LUFS, kelime zamanı, dudak senkronu). Seçim listesi: `724-17-ses/takes/secim.json`. Doruk = içe aktarılmış dosyada ses yüksekliğinin (perde farklıysa perdenin de) tepe anı, klip içi sn.

| id | seçilen çekim | süre (sn) | duygusal doruk (sn) | yüz/beden notu |
|---|---|---|---|---|
| K_01 | K_01_t2a (0,68–1,50 kırpıldı) | 0,80 | 0,27 | Tek keskin nefes: kollar 0,27'de kadraja fırlar, omuzlar kulağa çıkar |
| E_01 | E_01_t1b (2,32'de kırpıldı) | 2,32 | 0,17 (ilk patlama, perde); 1,20 (en güçlü öksürük) | 0,17'de göğüs sarsılır, ağızdan su; 1,20'de öne katlanır. Dört patlama = dört göğüs sarsıntısı |
| E_02 | E_02_t3a (t1a "kafım" duyuldu, elendi) | 2,69 | 2,27–2,35 ("kafam") | Nefes tutulmuş sessiz acı; "sss"de dişler sıkılı, "kafam"da iki el başı sıkar ve sesin tepesiyle omuzlar kulaklara çıkar |
| E_03 | E_03_t1b | 1,10 | 0,56 ("mı") | Parmaklar gözün önünde, "Kan"da durur; alt dudak "mı bu"da titrer |
| Y_01 | Y_01_t2a (iç çekişli) | 2,20 | 0,06 (iç çekişin başı) → 1,32 ("mis") | Kapı ardından. "Ohh"ta Ece'nin gözü kapıya kayar, "mis"te baş döner |
| E_04 | E_04_t2b | 1,61 | 0,76 ("Hamam", perde) → 0,92 ("mı") | Kaş "Hamam"da kalkar, sesin tepesinde baş hafif yana eğilir. Fısıltı değil, şaşkın mırıltı (%35 yankı) |
| K_02 | K_02_t3a (fısıltısız, alıngan) | 2,23 | 0,58–0,60 ("Kadınlar") | Vurgu ilk kelimede: "Kadınlar"da çene kalkar (alınma), "dündü"de göğse gömülür |
| E_05 | E_05_t1a (ses çatlaması "miydi"de) | 3,33 | 2,35–2,64 ("miydi") | Burundan hava, kendi kendine mırıltı; "miydi"de ses çatlar, dudak köşesi acı acı kıvrılır |
| E_06 | E_06_t1b | 2,17 | 1,42–1,54 (ikinci "pardon") | İkinci "pardon"da ses yükselir: kararsız adım + uzanan kol tam bu anda |
| Y_02 | Y_02_t2b (tek "Hop!") | 0,61 | 0,24 | Göbek 0,24'te içe çekilir; "şlap"tan 0,1 sn sonra başlar |
| E_07 | E_07_t1b (ilk "Öğh" kırpıldı) | 0,95 | 0,27 | Üst dudak kıvrılır, el bilekten silkelenir 0,27'de |
| K_03 | K_03_t2b ("cık cık"sız temiz çekim) | 2,48 | 1,33–1,48 (ikinci "cıbıldak") | İkinci "cıbıldak"ta çene kapıyı işaret eder |
| E_08 | E_08_t3a (yarı gülme yarı ağlama; parçadaki tek gülme) | 2,43 | 0,62 ("Nereye", ses) → 1,14 (perde) | Soluk soluğa; "Nereye"de göğüs inip kalkar, ağız güler göz korkar. 1,14'te sesin kırıldığı yer |
| C_01 | C_01_t1b | 1,30 | 0,42–0,59 | Kadraj dışı, sokak yankısı mikste |
| E_09 | E_09_t1b | 2,37 | 0,13 ("Şaka", perde) → 1,19 ("yapıyosun", ses) | Şakaktaki el "yapıyosun"un tepesinde (1,19) ilk kez iner |
| B_01 | B_01_t1a | 3,85 | 2,70–2,76 ("üşümüyor") | "Hanımefendi"de kibar baş eğişi; "üşümüyor"da bakış kıyafete kayar ve hemen yüze döner |
| T_01 | T_01_t2b (tek "hamamdan" doğru duyulan çekim) | 4,08 | 2,93 ("hamamdan") → 3,33 ("mi", perde) | "Yarabbi"de çanta göğse; "hamamdan"da dehşetin tepesi, baş geri çekilir; "mi"de Ece'nin ağzı açılır |
| G_01 | G_01_t1b | 2,27 | 0,35 ("Turist") → 1,11 | Fısıltı, ağzı arkadaşının kulağına; "Ecnebi"de Ece göz → baş sırasıyla döner |
| E_10 | E_10_t1b ("wifi" İngilizce okundu, "Wi-Fi" duyuldu) | 1,56 | 0,32 ("Abi") → 1,13 ("var", perde) | "Abi"de bir adım öne, avuç açık; "var mı"da umutla kaşlar kalkar |
| S_01 | S_01_t3a ("Vay! Fay mı?" en canlı, perde aralığı en geniş) | 4,60 | 2,72 ("fay mı" sonrası perde tepesi) → 4,04 ("Rumca") | "Vay… fay mı?"da merakla öne eğilir; "Rumca"da yarım gülümseme açılır, Ece donuk |

**Elenenler ve neden:** E_02_t1a ("kafım"), T_01'in diğer çekimleri ("hamandan"), K_03_t3 ("cibuldak"), K_03_t2a (metinde olmayan "cık cık" ekliyor), G_01_t2 ("iç nebi", "Tuiz"), E_03_t2 ("Kan mobo"), E_07_t2 (İngilizce "ugh"), E_05_t3 ve E_09_t3 (düz, perde aralığı 3–5 yarım ton), K_02_t2 (fısıltı; keseleyen için K_02_t3 tercih edildi).
**Telaffuz:** "wifi" model tarafından İngilizce okundu (Whisper "Wi-Fi"); "vayfay" okunuş önerisine gerek kalmadı. "cıbıldak" K_03_t2b'de doğru. "Ecnebi" ve "Rumca" doğru.
