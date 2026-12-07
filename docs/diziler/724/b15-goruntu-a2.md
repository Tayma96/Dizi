# B15 (724-16) görüntü yönetmeni raporu: Aşama 2 (tulumlular + kaçış), 7 Aralık 2026

Üreteç: `dizi-studio/tools/b16.py` (A1 bloğuna dokunulmadı; A2 bloğu "AŞAMA 2" başlığı altında, zamanlar `Z` zincirinde).
Çıktı: `public/episodes/724-16.json` (57 vuruş, 1833 KB), süre **0–94,95 sn** (A2: 55,817–94,95; hedef ≈92 idi, +3 sn: gerçek replik süreleri + kova/köşe vuruşları).
Kontak: `docs/diziler/724/raporlar/b15-a2-kontak.png` (24 kare, A2 aralığı).
Sesler: yalnız hazır E_09 / E_10 / E_11 + mevcut efekt kütüphanesi. ElevenLabs kredisi harcanmadı, video render alınmadı.
Altyazı: kullanıcı yazımı aynen ("İnsan mıyız?", "Annanı sikim!", "Alın sizin olsun soktumun marketi.. alın. alın.").

## Coğrafya (dünya koordinatı, m)
- Geçit (A1 sonu): x = −2,4, z −7,6..−6,6. Batısında K-G koridoru (x −4,95..−2,4).
- E1 (−2,80, −7,38) Ece durur; T1P (−4,20, −7,32) 1. tulumlu; T2S (−4,15, −7,95); E2 (−1,27, −7,22) geri geri çıktığı yer; T3S (−0,85, −7,22).
- Sahne çizgisi Ece–tulumlular (D–B); **kameralar hep çizginin güneyinde** (180°). Koşu ekranda soldan sağa.
- Kaçış şeridi z ≈ −14,8 (batıya): kolonlar x 1,8 / −0,6 / −3,0 / −5,4 / −7,8 (z −16,2..−15,7); ölü bölge 1 x −9,0..−5,4 (taban 0,09); aydınlık + kova (−12,95, −14,78); ölü bölge 2 x < −15,3 (taban 0,035); köşe (−16,4, −16,67); sapak x −18,2..−16,4 güneye.

## Plan listesi
Işık: tepe floresan (sarımsı), halıdan sıcak sekme, sarı pus; ölü bölgelerde armatürler baştan sönük (yalnız uzaktaki ışık: siluet). Ses tabanı floresan 0,035; ifşada 0,18'e düşer (sessizlik), kaçışta geri gelir, ölü bölgelerde 0,3/0,12.

| # | sn | ölçek / kamera | ışık / ayrıntı | oyunculuk |
|---|---|---|---|---|
| IF | 55,82–57,12 | POV, göz hizası | kesmede ses düşer [D] | T1 tam karşıda kıpırtısız (bilinçli deadpan); Ece'nin adımı yarıda kalır |
| DK | 57,12–58,42 | yakın, T1'in omzu önde flu | | Ece donar, nefesini tutar, yutkunur; ağırlık arka ayağa |
| IK | 58,42–60,17 | geniş simetrik profil, güneyden, sabit | aradaki boşluk ortada (deadpan) | ikisi karşı karşıya |
| VZ | 60,17–62,27 | vizör insert, çok yakın | koyu camda Ece'nin küçük eğri yansıması, iki floresan yansıması, nefeste alttan buğu [D] | maske nefes döngüsü |
| IN | 62,27–64,45 | Ece yakın, güneyden 3/4 | | gözleri vizörde yüz arar (sağa/sola) → "İnsan mıyız?" → şaşkın, baş eğilir |
| EG | 64,45–66,00 | T1 orta-yakın, tam önden, kamera kıpırdamaz | | T1 yavaşça başını eğer (cevap yok) [D] |
| T2 | 66,00–68,20 | POV, gecikmeli pan (önce göz sonra baş) | | ayak sesine döner; T2 güney koridordan gelir, T1'in yanında durur [D] |
| GR | 68,20–71,50 | iki tulumlunun sırtları arasından, flu önplan; odak Ece → T3 | | Ece geri geri (gövde tulumlulara dönük, eller önde savunma, avuçlar dışa); arkasında T3 belirir (izleyici 1,8 sn önce görür) [D] |
| CR | 71,30–72,10 | yakın-orta, güneybatıdan 3/4 (fov 62) | | sırtı T3'ün göğsüne çarpar; ensesine maskenin veriş nefesi [D]; irkilme |
| DN | 72,10–73,76 | iki kişilik yakın, güneyden; dönüş tek planda | | dönüşün ortasında refleks "Annanı sikim!" (patlama, bağırış değil) |
| UC | 73,76–75,11 | geniş, yüksek açı (çaresizlik) | | üçünün arasında; eli etek cebine, market anahtarlığı [D] |
| AL | 75,11–79,10 | orta; her "alın." başka adama kısa savurma + hareket bulanıklığı | | cümle başı T3'e, 1. "alın." T1'e, 2. "alın." T2'ye; sonda ağlamaklı |
| AV | 79,10–81,10 | insert (el) | | eldivenli avuç yavaşça açılır, anahtarlık düşer, eldiven kapanır; kırmızı etiket yumruktan sarkar [D] |
| SK | 81,10–81,85 | Ece yakın, güneybatıdan 3/4 | gözyaşı 0,25 | gerçekten aldı: kaşlar kalkar, ağız aralık |
| KL | 81,85–83,45 | alçak açı, güneydoğudan | ıslak halı | ilk adımda ayağı kayar [D], gövde öne düşer, kollar dengeye açılır, fırlar; tulumlular yalnız başlarıyla izler (kovalamaz) |
| KS | 83,45–85,65 | yan takip, kolonların arkasından (kolonlar doğal silme) | | koşu, ağızdan nefes, saç savrulur |
| K1 | 85,65–87,80 | kamera ölü bölge 1'in içinde, ışığa bakar | arka ışıkla siluet | Ece aydınlıktan karanlığa koşar, kameranın yanından çıkar; kadraj 0,7 sn boş kalır (negatif alan) |
| AR | 87,80–88,80 | öncü takip (önden 3/4) | aydınlık şerit | koşarken omzunun üstünden geri bakar |
| ARP | 88,80–89,65 | POV arkası | ölü bölge 1 ortada | kimse kovalamıyor; uzaktan tek maske nefesi (0,07) [D] |
| KV | 89,65–91,45 | güneyden orta-geniş | kova devrilir, su halıya yayılır [D] | arkasına bakarken kovaya çarpar, sendeler (kollar dengede), devam eder |
| K2 | 91,45–93,05 | önden, ölü bölge 2 (neredeyse zifiri), arkada uzak ışık | | sola sapar, omzu duvara çarpar, avucu duvar kâğıdında [D] |
| K2E | 93,05–94,95 | öncü, köşenin batısından doğuya bakar | | avuç duvarda kayarak gelir, kenarı bulur [D]; sapağa döner, yeniden koşar; son kare boş karanlık şerit |

## Doğaçlamalar [D] (kullanıcı metni dışında eklenenler)
1. İfşa sessiz kesmeyle: ses düşer, T1 kıpırtısız; Ece'nin adımı yarıda kalır.
2. Vizörde Ece'nin eğri yansıması ve nefeste buğu (yüz görünmez, "insan mı" sorusunu besler).
3. T1 cevap vermez, yalnızca başını yavaşça eğer.
4. 2. adam ayak sesleriyle güney koridordan gelir; 3. adam ana salonun kuzeyinden aynı geçide iner (izleyici Ece'den önce görür).
5. Çarpmada T3'ün maske nefesi Ece'nin ensesine boşalır.
6. "Annanı sikim!" dönüşün ortasında, refleks patlama.
7. Market anahtarlığı (halka + 3 anahtar + yazısız kırmızı etiket) etek cebinden çıkar, "alın"lar sırayla üç adama; eldivenli avuç alır, kapanır, etiket yumruktan sarkar.
8. Tulumlular kovalamaz: yalnız başlarıyla izler (tehdit = sükûnet).
9. Islak halıda ilk adımda kayma; kolon silmeleri; ölü armatür bölgeleri (biri kısa, biri zifiri).
10. Arkaya bakış POV'si boş; uzaktan tek maske nefesi.
11. Devrilen kova ve halıya yayılan su.
12. Zifiri karanlıkta avuçla duvarı yoklayıp köşeyi bulma.

## Motor (genel, parametreli; bölüme özel kod yok)
- `rig/koruyucu.tsx` + `cast.json` `tulumlu`: koruyucu tulum tipi (kapüşon, vizör yansıması/`vizorKisi`, buğu, filtre, bant dikişleri, çizme, `sirt` görünüşü). Logo/yazı yok.
- `fps3d/BackroomsGercek.tsx`: `alan` (ek duvar/boşluk) + `olu` (ölü armatür bölgesi, shader yaması, yumuşak geçiş).
- `fps3d/Karakter3D.tsx`: `ortu` (geçit maskesi), `karanlik` (ölü bölgede karakter kararır), koruyucu tipte otomatik `sirt`.
- `fps3d/Esya3D.tsx` `Kova3D` (devrilme, su lekesi). `Inserts16.tsx` `anahtarlik` eşyası; `fps16.tsx` çoklu kişi (`kisiler`), `bob`, `kisiBlur`, anahtar insert.
- Rehberler: `docs/uretim-rehberi.md` (Genel 3D + 2D araçlar), `docs/goruntu-kalite-rehberi.md` §15.

## Kontak sonrası düzeltmeler (bu turda)
- CR ve SK kameraları geçit duvarının arkasına düşüyordu (SK boş duvar, CR'de T1'in sırtı kadrajı kapatıyordu): kamera ana salonun içine, güneybatıdan 3/4'e alındı; T1/T2 daha ölçülü izliyor.
- K2E'de kamera 0,76 m'deydi (yüz kadraj dışında): köşenin batısına alındı, öncü plan; Ece sapağa koşarak kadrajdan çıkar.
- Kaymada ve kova sendelemesinde `diz` kaldırıldı (rig dizi önden çizdiği için 3/4'te oyuncak eklemi gibi görünüyordu); yerine gövde öne düşer + kollar dengeye açılır. Kural rehbere: yan/3-4 planda `diz` kullanma.
- Çarpma irkilmesinde kollar göğüste çapraz kesişiyordu: hedef ±150 / −540.

## Görsel riskler
- Kontak 0,15 ölçekli; altyazı ile yüz çakışması görülmedi (IN, DN, AL kontrol edildi).
- K1'de Ece neredeyse siyah siluet (bilinçli; arka ışık), telefonda karanlık okunabilir mi ana oturum tam karede bakmalı.
- 94,6'da Karakter3D "GÖRÜNÜŞ -131°" uyarısı: Ece o anda kadraj dışında (sapağa girmiş), görüntüye yansımıyor.
- K2 (92,1): omzu duvara çarptığı an Ece kadrajın sol kenarında yarım kalıyor; istenirse K2 hedefi 0,3 m güneye kaydırılır.
- Süre ≈95 sn (hedef 92): kısaltma gerekirse ilk aday ARP (0,85 sn) veya K1 boş kadraj tutuşu.

## Aşama 3 devir notu
- Son kare (94,95): kamera `kam(-17.92, 1.36, -16.32 → -15.3, 1.18, -16.55, fov 46)`, şerit boyunca doğuya bakar; kadraj boş, karanlık.
- Ece son nokta (−17,1, −17,5), sapağın içinde güneye koşuyor (govdeYon 360 = −z), duygu korkmuş, ağız açık nefes; elleri gevşek.
- Köşe (−16,4, −16,67); SAPAK (−17,3, −17,4); sapak x −18,2..−16,4, güneye uzanır; ölü bölge 2 tabanı 0,035 (sapak içi de karanlık).
- Tulumlular ana salonda kaldı, kovalamıyor: T1 (−2,05, −6,98) yumruğunda anahtarlık; T2 geçit ağzında (−2,62, −7,42); T3 (−0,85, −7,22). Maske nefes döngüleri SON2'ye kadar sürüyor; A3'te istenirse uzaktan duyulabilir.
- Kova devrik, su lekesi (−12,95, −14,78) çevresinde kalıcı.
