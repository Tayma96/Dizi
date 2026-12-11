# 7/24 Bölüm 18 (dosyalar `724-19-*`)

## Kadro (B18 yeni)
- **Eray** (`gozluk724`, omzunda rakunla `gozluk724_rakun`): ünlü yayıncı; kullanıcının jesti. Rakun omuzda: `look.omuzRakun` / çekimde `pose.omuzRakun` (0/1), `pose.rakunBak`.
- **Rakun** (`src/studio/rig/rakun.tsx`): "otur" / "omuz" duruşu; Eray'la birlikte hırsız.
- Meriç (`kot724b`), başörtülü manken kız (`hijab724`, spor kombin `hijab724_spor`): adları/rolleri sonraki parçalarda.

## Parça 1: kullanıcı metni (AYNEN)
Ece ön kamerada kendine bakıyor, "oha, oha çok güzelim lan, baya iyiyim" deyip telefona yaklaşıp kendini öpmeye çalışırken bir anda market kapısı açılır o zil çalar ece hızlıca toparlanırken ıhım diye öksürür (twerk atan canavar gibi), içeriye eray gelir(omzunda rakun olan),
Ece:"hoş geldinizz" der
Teşekkürler hoş buldum der eray, rakunda el sallar selam mayetinde,
Ece:" ay ne tatlı o evcil mi?" Der
Eray:"yok otostop çekti kıramadım aldım"
Ece:"nasıl yani?"
Eray:" ablacım dalga mı geçiyon evcil tabi" derken rakun elini başına getirip sağa sola sallar kafasını 🤦🏻‍♂️

Rakun erayın omzundan iner. Eray bir kaç eşya alıp kasaya koyar ece kasada ürünlerin barkodunu okuturken rakun arkada ürünleri çalar, ece tüm barkodları okutup 1200 tl derken dikkati rakuna gider lan şaka gözlüğü gel buraya ne aldın sen diye bağırır, eray rakunu omzuna alır rakunun elinde çaldıkları vardır, (eray ve rakun aslında hırsızmış, çalıp ödemeden kaçıyor)

**Kullanıcı eki (10 Aralık 2026, AYNEN):** "Senaryoda eray rakunu alırken ece  parasını ödeyin desin, o esnada cevap olarak versinler kaçarken, tam marketin kapısındayken marketin kapısı  açılmasın ve kafasını cama vurup düşsün eray baygınlık geçirsin,"
(Cevaplar = kayıttan rakun sesleri R1–R6 + Eray'ın "sus" / "olm sussana"; kayıttaki sırayla.)

## Rakun ve Eray'ın kayıttan sesleri (`public/ses/b18/`)
Kaynak: kullanıcının verdiği ekran kaydı (Eray Özkenar'ın kendi Shorts videosu "ÖDEMEYECEĞİZ!"). Kullanıcı kararı: sarı altyazılı kişinin (uzun saçlı adam) sesi rakunun sesi olur; Eray'dan yalnız "sus" ve "olm sussana" alınır (telefon konuşmasını ele veren cümleler alınmaz).
Ayırma: SpeechBrain SepFormer (`speechbrain/sepformer-whamr16k`, Apache-2.0) ile iki konuşmacı ayrıldı (MossFormer2_SS_16K denendi: Eray sızıyordu, kullanılmadı). Rakun temizliği (kullanıcı: "çok cızırtı var"): ClearerVoice (Apache-2.0) MossFormer2_SE_48K konuşma iyileştirme (sessizlik tabanı −54 → −73 dB) + MossFormer2_SR_48K süper çözünürlük; 7,6 kHz altı iyileştirilmiş izden, üstü SR'den (bant birleştirme), 90 Hz yüksek geçiren. 48 kHz. Whisper ile doğrulandı.

**Ses değiştirme (10 Aralık 2026):** kullanıcı "hâlâ burnu tıkalı gibi" dedi ve aynı söyleyiş/tonlamayla başka bir sesi istedi. Temizlenmiş iz ElevenLabs Voice Changer'dan (`eleven_multilingual_sts_v2`, yeni hesap, MCP) geçirildi; hedef ses "Efe - Energetic and Friendly" (`nhdKQlPtAiGaPMemdVVb`, kütüphane sesi). Maliyet 76 kredi, tek üretim. Zamanlama korunduğu için R1–R6 aynı aralıklarla yeniden kesildi. Eski temiz iz git geçmişinde (1d1ac5c).
- `rakun_tam.wav` (0–9,1 sn, sarı altyazının tamamı) · `rakun_R1_odemeyecegiz` · `R2_odeyemeyikk` · `R3_paramuz_bitti` · `R4_odeyemeyuk` · `R5_icra_gonderin_yarin` · `R6_odeyemeyuk`
- `eray_E1_sus.wav` · `eray_E2_olm_sussana.wav`
Not: kayıt üçüncü kişinin videosundan; platform telif eşleşmesi riski kullanıcıya söylendi (B17 Halka notu gibi).

## Parça 2 (kullanıcı metni, 11 Aralık 2026, aynen)
> 2. Parça: Erayın gözünden fps kamera göz ağır ağır açılır gözünü açtığında sağda ece solda o kapalı manken kız varya adı deniz olsun o vardır. Ece baş parmağını gösterip şöyle parmağımı takip et, gözlerinle parmağımı takip et diyerek sağa sola hareket ettirir, denizde dur canım dur diyerek çantasından malzeme çıkarıyordur(malzeme cıkardığını gösterme), ece dur canım dur lafını duyunca müdür deyip eliyle dur işareti yapar (Hayırdır sen kimsin dercesine) kıza,
> Deniz dönüp sen necisin der? Ece:"bişey değilim" der, ben fizyoterapistim der deniz, (ece ne alaka mal dercesine yan bi bakış atar) (bu memenin gerçek videosunu atıyorum izle ona göre yaparsın)
> Eray:"iyiyim iyiyim bişiyim yok" deyip kalkar,
> Ece:"param?"
> Eray:"ablacım arabadan cüzdanı alıcaktım ne celallendin be" deyip simirlice dışarı çıkar.
> Deniz eceye bakar, ece:"benim paramı göndersin bağk, daha üstümü başımı almadım yağ" der.  Deniz sakin ol tatlım gelir şimdi der.
> Ece kıza bakıp kıskanır, kızda taş gibiymiş der kendi kendine, deniz:"bir şey mi dedin?"
> Ece:"kirpiklerine bayıldım" der geçiştirir gibi tebessüm ederek.
> Eray içeri gelir al ablacım paranı der parayı verip çıkar, rakum orta parmak çeker çıkarken kamera zoom yapar.

Referans meme (kullanıcının kaydı, yalnız izlendi, kullanılmaz): yerde yatanın gözünden alt açı, gökyüzü; adam parmağını lensin dibinde sallar ("parmağımı takip et"); ikinci kişi eğilir, ilki "Müdür" deyip el kaldırır; "Sen necisin hocam?" / "Bir şey değilim." / "Ben doktorum, beyin cerrahıyım." Deniz = `hijab724`.
- P3 notu (kullanıcı, 11 Aralık 2026): B18'de korku unsuru yok; 3. Parçaya eklenecek (P2'ye eklenmedi).
- Bölüm tonu (kullanıcı, 11 Aralık 2026): "1 yüksek, 2 düşük, 3 daha da yüksek bir ton olmalı. 2. biraz sıkıcı olmuş, 3.'yü uçurmamız lazım." P3 = bölümün doruğu (korku + en yüksek tempo).

## Parça 3: "Kayıtta yok" (çekim senaryosu, ana oturum yazdı; kullanıcı fikri onayladı, "doğaçlama serbest", 11 Aralık 2026)
Fikir (kullanıcı onaylı): Deniz güvenlik kaydında yok. Her şey [D] (doğaçlama), aşağıdaki sıra ve replikler dahil.
Ton eğrisi: yüksek-komik açılış (4 sn) → merak → buz gibi sessizlik → dehşet doruğu → kesik final. ~43 sn, 9:16, 2D.
İlke: korkuyu efekt değil his taşır; Deniz P3'te tek kelime konuşmaz, göz kırpmaz, kıpırdamaz (yalnız çok yavaş baş eğme). Jump scare tek, en sonda.
Işık senaryosu: P2'nin sıcak market ışığı → monitörün soğuk mavi-yeşili Ece'nin yüzünde → S6'dan sonra buzdolabı motoru susar, bir floresan söner (arka raflar karanlık) → finalde siyah.

| # | Süre | Çekim | Olay / oyunculuk | Ses |
|---|---|---|---|---|
| S1 | 0–4 | Orta, kasa, hafif alçak açı | Ece paraları yelpaze yapıp sayar, parayı öper, kalçasıyla kasayı kapatır (enerjik, mutlu). Arka planda Deniz rafların önünde, sırtı dönük, kıpırtısız. | Ece: **"Paracıklarrr... gelin annenize gelin."** (sevinçli, şarkı söyler gibi) · kasa çekmecesi |
| S2 | 4–8 | Ece'nin bakış açısı → yakın | Gözü cips rafındaki boşluğa takılır; kaşları çatılır. Kasanın altındaki monitöre eğilir. | Ece: **"Dur bi dakka... o rakun ne aşırdı lan?"** (şüpheli, kendi kendine) |
| S3 | 8–13 | Insert: güvenlik monitörü (CCTV: gri-yeşil, tarama çizgileri, sol üstte KAMERA 2, sağ üstte saat 03:1x, geri sarma) | Ece geri sarar. Kayıtta rakun Eray'ın kapüşonuna cips doldurur, hızlı ileri sarılmış gibi. | Geri sarma vızıltısı · Ece burnundan güler: **"Bak bak bak... kapüşona dolduruyo şerefsiz."** |
| S4 | 13–18 | Monitör / Ece'nin yüzü (alttan monitör ışığı) | Kayıtta Eray kafasını cama vurup düşer. Ece sırıtır. Kayıtta Ece koşup Eray'ın başına çömelir: **başında başka kimse yok**. Ece'nin gülümsemesi yavaş yavaş söner. | Müzik kesilir; yalnız oda sesi |
| S5 | 18–22 | Monitör yakın | Kayıtta Ece elini boşluğa kaldırıp "dur" işareti yapar, konuşur, karşısında hiç kimse yok. Ece hızla tekrar geri sarar: aynı. | Geri sarma · Ece'nin nefesi |
| S6 | 22–26 | Yakın: Ece gözlerini monitörden kaldırır (önce göz, sonra baş) → ters açı orta | Deniz kasanın tam karşısında, elleri önde kavuşuk, hafif gülümser. Göz kırpmaz. Çok yavaş, birkaç derece baş eğer. Buzdolabının motoru susar. | Floresan vızıltısı; motorun susması |
| S7 | 26–31 | Ece'nin bakışı monitöre iner → monitör (CANLI, kırmızı nokta) | Canlı görüntü: kasada yalnız Ece; karşısı boş. Ekrandaki Ece'nin omzunda bir el durur: Deniz'in bakımlı, ojeli eli (canavar eli değil; bağlam korkutur). Kesme: gerçek Ece, omzu boş. | Ece'nin titrek nefesi · düşük drone başlar |
| S8 | 31–36 | Monitör yakın ↔ Ece yakın (gözünde yaş, kıpırdayamaz) | Ekrandaki el parmaklarını yavaşça boynuna doğru kaydırır; arkasında başörtüsünün kenarı belirir. Ece dudaklarını kıpırdatmadan fısıldar. | Ece (fısıltı; adını bilmiyor): **"Fizyoterapist abla...?"** |
| S9 | 36–40 | Monitör, giderek yakın | Ekrandaki figür başını yavaşça kaldırır ve doğrudan güvenlik kamerasına (seyirciye) bakar: Deniz, yine çok güzel, sakin gülümsüyor; gece görüşünde gözleri hafifçe parlar (gerçek kızılötesi göz yansıması). İşaret parmağını dudağına götürür: "şşşt". Görüntü bozulur. | Drone yükselir, görüntü cızırtısı |
| S10 | 40–43 | Ece yakın → kesme | Ece başını omzuna doğru yavaşça çevirmeye başlar... Kapı zili tek kez çalar → siyah. | Zil (tek, kuru) → sessizlik |

Notlar:
- Çekim ölçeği tekrarı yok: orta → bakış açısı → insert → yakın → insert → ters orta → insert → yakın. 180° kuralı: Ece solda, Deniz sağda (S6).
- Monitör = yeni GENEL modül (güvenlik kamerası görüntüsü: renk, tarama çizgisi, saat/kamera yazısı, geri sarma/ileri sarma, canlı noktası, bozulma). B15 kalıcı ilkesi gereği tek seferlik kod değil.
- Kullanıcı (11 Aralık 2026): diyaloglar samimi, doğal, komik; sokak ağzı, yazım kuralına bağlı değil. Ece Deniz'in adını bilmiyor. **Deniz çok güzel kalır** (gerçek influencer izleyecek): korku davranıştan (kıpırtısızlık, göz kırpmama, kayıtta olmama, şşşt) gelir, yüzü bozulmaz/çirkinleşmez.
- Replik sayısı az (Ece, 4 kısa; Deniz yok). Ses kredisi kuru tahmin ~120–150 (v4), kullanıcı onayıyla.

### P3 revizyonu (kullanıcı, 11 Aralık 2026: "Deniz Elif vibe'ı vermesin, aynı konu gibi olmasın" → "Evet geç üretime, doğaçlama serbest")
Doğaüstü YOK (hayalet, omuzda el, ensede nefes, boyun dönmesi yok). Yeni final "Dolabın içinde" (hepsi [D]):
1. Açılış aynı (P01 "Paracıklarrr...", P02 "Dur bi dakka...", geri sarma, P03 "Bak bak bak...").
2. Ece daha da geri sarar: gecenin başı, P1'de telefona kendini öpüşünü görür, utanır (sözsüz).
3. Seyirci önce görür: içecek dolabında şişelerin arasında bir yüz. Ece yakınlaştırır: Deniz. Saat 01:12 / 02:05 / 02:40: hep orada, kıpırtısız, Ece'yi izliyor.
4. Eray'ın bayıldığı anda kayıtta dolap kapağı açılır, soğuk buhar, Deniz sakin adımlarla Eray'a yürür.
5. Ece başını kaldırır: Deniz karşısında, güzel, gülümsüyor; başörtüsü kenarında ince kırağı, nefesi buhar. Motor susar. Ece: P04 "Fizyoterapist abla...?"
6. Final: canlı yayında dolapta şişelerin arasında aynı yüz kameraya "şşşt". Ece önündeki Deniz'e bakar: o da "şşşt". Zil tek, siyah.
Yukarıdaki "Kayıtta yok" tablosu (S4–S10) bu revizyonla geçersiz.
