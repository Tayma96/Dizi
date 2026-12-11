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
