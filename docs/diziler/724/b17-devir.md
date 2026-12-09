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
