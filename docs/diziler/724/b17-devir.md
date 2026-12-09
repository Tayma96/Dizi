# B17 "Kaydırma" (dosyalar `724-18-*`): devir notu (9 Aralık 2026)

Senaryo ve kullanıcı kararları: `docs/diziler/724/b17-senaryo.md` (son A, Halka göndermesi birebir: CLAUDE.md B17 maddesi).

## Durum
- Senaryo onaylandı (son A). Ses üretilmedi; B17 için kredi onayı ALINMADI (≈8–10 kısa replik, ≈150–250 kredi; kuru tahmin + onay).
- Yazılan kod: `dizi-studio/src/studio/engine/kuyukiz2d.tsx` (`KuyuKiz`; pozlar: "ayak" önden yürüyüş, "sur" ekrandan çıkış [cik, sark, goz], "yat" yüzüstü üstten). Henüz hiçbir sahneye bağlanmadı, render edilmedi.

## Kullanıcı kararı: MEVCUT varlıklar kullanılacak (yeni market/TV/telefon YAZILMAZ)
- **Market:** B1–B14 marketi. Geniş/omuz çekimleri `Inserts18.tsx` "b8_market" insert'inin `yan` görünümü (`sets/market724yan.tsx`; kamera `yanKam` [[t,x,y,z,hx,hy,hz,f,roll]], karakterler `kar.yan.<ad>.yerW` [[t,X,Z,boy,hav]]). Üreteç şablonu: `tools/b10_p1.py` "v2" bölümü (ORTAK `b9_p36`den gelir).
- **Duvar TV'si:** zaten var: `YAN_TV` (arka duvarda yüksekte, X 0.04..0.68, Y 2.215..2.575, Z 1.8), yan görünümde `TvMini` (mod 0..4), yakın plan `view:"tv"` → `tv724.tsx` `TvEkran`. Durum `p.tvYayin` ile seçiliyor (Inserts18 satır ~428).
  - Yapılacak (genel): `p.tvMod` [[T,mod]] seçeneği; yeni modlar hem `TvMini` hem `TvEkran`e: karlı ekran, HALKA (siyah üstüne beyaz halka, filmdeki gibi), kuyu görüntüsü (sisli açıklık, taş kuyu, kız yaklaşır), kız camda.
  - Kızın TV'den çıkışı + düşüşü: yan görünüme `p.kuyuKiz` (YAN_TV alt kenarına bağlı `KuyuKiz poz="sur"` cik/sark/goz; sonra düşüş yolu; yerde `poz="yat"` zemin düzleminde) + düşen kumanda.
- **Telefon yakını:** en iyi el çizimi `engine/b12.tsx` `Telefon` (b12_acil, view "telefon": sol el tutar, sağ işaret parmağı). Genelleştirilecek: ekran içeriği parametre (akış: lüks araba ×2 + fiyat, havuzlu villa, koridordaki kız [yaklaşır, cam çatlar, el+baş çıkar], dans eden çocuk; kaydırma ofseti [[T,idx]]), arka plan market (bulanık raflar/floresan) parametresi. Eski alternatifler: `Inserts9` telefon_mesaj, `Inserts8` on_kamera, `telefon2d.tsx`.
- Karakter: yalnız Ece (`ece_sivil`/market yeleği; B14 sonrası market kıyafeti kontrol edilmeli) + kız.

## Çekim sırası önerisi (senaryodaki 6 adım)
1. Yan geniş: Ece tezgâh arkasında, telefon; TV arkasında yukarıda (kapalı).
2. Telefon yakın: araba/villa replikleri, sonra koridor kızı → korku (uğultu kesilir), çıkış, kaydırma, "BENİ KAYDIRMA!", "ilgilenmiyorum", sırıtma, telefon ters bırakılır.
3. TV yakın: karlı ekran → halka; Ece yutkunur (yakın, TV ışığı arkadan); kız eli TV'den çıkar (alçak açı, Ece önde).
4. Düşüş: KÜT, ardından kumanda kafasına.
5. Son A: kız yüzüstü "...Bir şey deme." / Ece "Demiyorum." (omuzları gülmekten titrer).

## Durum (9 Aralık 2026, oturum sonu)
- HAZIR: TV kısmı (`tools/b18.py test` → `public/episodes/724-18-test.json`, 24 sn): karlı yayın → halka → kuyu → kız camda → duvar TV'sinden çıkar → düşer (KÜT) → kumanda kafasına → yüzüstü; Ece'nin yutkunması, göz→baş dönüşü, gülme titremesi. Kontak: `out/b18k/k2.jpg` (git dışı).
- Yeni genel modüller: `engine/kuyukiz2d.tsx` (KuyuKiz: ayak/sur/yat), `engine/halka2d.tsx` (HalkaYayin mod 5–8 + kuyuKizDugum, `p.kuyuKiz`), `engine/akis2d.tsx` (AkisEkran: kısa video akışı araba/villa/koridor/dans + uzun basış menüsü + bildirim; AkisCatlak). b8_market: `p.tvMod`, `p.tvYak`, `p.tvKar`.
- SIRADA: (1) b12.tsx `Telefon`'u genelleştir: `p.akis` verilirse ekranda `<AkisEkran>`, parmak yolu `p.parmak`, arka plan market (bulanık raf+floresan); koridor videosunda kız ekrandan çıkar (KuyuKiz sur, ekran kırpmasız) + `AkisCatlak`. (2) b18.py'de telefon beat'leri (kind b12_acil) + açılış yan geniş plan (Ece telefon `tutR`) + sırıtma (alayci) + telefonu ters çevirme; TV beat'iyle birleştir → `724-18`. (3) Alçak açıda Ece yüzü: yaw ≈ −0.3, kamera X 0.75 → hedef X 0.45. (4) Ses efektleri (parazit, damla, KÜT, kumanda) + ElevenLabs replikleri (kullanıcı onayı GEREKLİ, ~150–250 kredi; kızın sesi seçilmedi). (5) Ağız kontrolü, render, `bolumler/724-18.mp4`.

## Güncelleme (9 Aralık 2026, 2)
- HAZIR: açılış (Ece telefonla, 2,4 sn) + telefon yakın planı (b12_acil "telefon", 21,4 sn: araba ₺14,75M → araba ₺38,9M → villa → koridor kızı yaklaşır → cam çatlar → kız ekrandan çıkar → panik kaydırma → dans → geri kaydırma, kız yarı dışarıda ("BENİ KAYDIRMA!") → uzun basış menüsü → İlgilenmiyorum → bildirim) + sırıtma yakın planı (2,6 sn, telefonu bırakır) + TV kısmı. Toplam ≈ 50 sn. Kontak: `out/b18k/k3.jpg`, `k4.jpg`, `k5.jpg`.
- b12.tsx `Telefon` genelleşti (opt-in): `p.akis`, `p.parmak`, `p.temas`, `p.cikis`, `p.cikisGoz`, `p.catlak`, `p.elTitre`, `p.kolRenk`, `p.flor`, `p.karart` (market arka planı).
- SIRADA: replik zamanları (Ece: "Bu alınır be." ~0,6 / "Bu da alınır... yetmiş yılda." ~2,9 / "Bu da alınır. Bir sonraki hayatta." ~5,5 (telefon yerel); kız: "BENİ KAYDIRMA!" telefon 17,0; kız "...Bir şey deme." TV L1; Ece "Demiyorum." TV L2) → ElevenLabs kuru tahmin + KULLANICI ONAYI; kızın sesi seçilecek. Sonra efektler (kaydırma tık, cam çatlama, parazit, damla, KÜT, kumanda), alçak açı yüz düzeltmesi, render.
- (9 Aralık, 3) Kullanıcı "akış, uyum, animasyon, detay, efekt, tepkiler daha iyi" dedi: telefon bölümü artık telefon yakını ↔ Ece tepki yakınları kesişimli (`TEPKI` sözlüğü, gerçek zaman akar; `telefon_bolumu()`): hayranlık gülüşü → kuşkuyla eğilme (ağır itiş) → çatlamada geri sıçrama → dansta rahatlama → "BENİ KAYDIRMA!" sonrası tam önden deadpan (iki yavaş göz kırpma). akis2d: kaydırmada flick yumuşaması, ilerleme çubuğu, koridor videosunda yaklaştıkça artan yırtılma/renk kayması/kare düşmesi. Çatlama ve bağırışta telefon sarsıntısı (`p.sars`), bağırışta itiş. Kontak `out/b18k/k6.jpg`. Bölüm telefon kısmı TEL saati: S1 2.9, S2 5.4, S3 7.6, CAM 12.1, CAT 12.3, CIK 13.0, PANIK 14.7, GERI 16.6, BAGIR 17.0, BAS 19.8, SEC 20.9, SON 22.6 (bölüm saati = 2.0 + TEL saati).

## v4 (9 Aralık 2026, 4): kullanıcı yeni metin verdi
- `b17-senaryo.md` artık v4 + senarist yardımcısı raporu (sahne sahne çekim, diyalog tablosu, ses/ışık/animasyon, doğaçlama listesi, açık sorular). Kullanıcı onayı bekleniyor.
- v3'ten değişen: akış = iyiymiş ×3 → halka videosu ("Bu neymiş be") → kuyuda yürüyen kız → yakışıklı çocuk → akış kendi kayar ("Yeter be kadın!") → parmak tutma ("Lan!") → kaydırma işkencesi ("Hıaa!", sıkışma) → "Yeter kaydırma yeter!" → "Sürtük seni!" → TV halka + damla + gölcük → beline kadar çıkış → PAT → "Ahh belimm!". Koridor kızı, cam çatlağı, dans videosu, "BENİ KAYDIRMA!", "ilgilenmiyorum", "Bir şey deme/Demiyorum" ÇIKTI. Mevcut TV kısmı (çıkış/düşüş/yüzüstü) ve telefon modülü yeniden kullanılır.
- ElevenLabs: 23 kredi (sıfırlanma 18 Aralık).
