# 7/24 Bölüm 13 (dosyalar 724-14-*): görüntü yönetmeni notu (2 Aralık 2026)

Kaynak: kullanıcı isteği ("kamera açıları, konumlar, animasyonlar, yürüyüşler, bakış yönleri... gerçek filmde olmayacak hatalar"),
senarist notu `b13-senarist-notu.md`, ana oturum kararları (market iç: seçenek B; P4 kapanışı: A; "Bu kim be?" yok; yağmur yok).
Kullanıcı replikleri aynen korundu; **yeni replik yok**. Aşağıdaki sözsüz ayrıntılar doğaçlamadır.

## Kat planı (market; P3 iç + P4)
`sets/market724yan.tsx` dünyası (metre; X doğu, Z kuzey): tezgâh X −2,2…1,35, Z 0…0,65 · DEPO kapısı arka duvarda X 1,05…1,9 (Z 1,9) ·
GİRİŞ (sürgülü cam) doğu duvarında X 5,4, Z −2,7…−1,1. Ece (2,35; −0,9) SAĞDA (dış çekimdeki tarafı), anne (0,75; −0,8) SOLDA;
depo ikisinin arasında arkada. Bütün kameralar güney tarafta (180°). Depo = arkada orta; giriş = sağda (batıdan çekilen giriş çekimlerinde
derinlikte). Eski "kapı"/"kasa" açıları (iki ayrı çizim, çelişen yönler) market içinde artık kullanılmıyor.

## P1 · Dans → yakalanma (`tools/b14_dans.py`; dans hareketlerine dokunulmadı)
- Donuk 2,2 sn kırıldı: gözler aynadaki anneye iki kez kayar, kalkık sağ el yavaşça iner ve saçı kulağın arkasına sıkıştırır, yutkunma (çene içe).
- "Katıl bana"da anne görünür: kapı aralığında sağa alındı, kamera sağa kayar; tepki zinciri: yavaş göz kırpma → kolu bırakır, el bele
  (ölçülü dirsek) → kaş (şüpheli) → odaya bir adım (P2'ye hareket üstünde geçiş).
- Açılışta kamera 0→4,6 sn yavaşça sağa kayar (kapı kadraja girer).

## P2 · Oda → antre → masa (`tools/b14_p2.py`)
- P1 sürekliliği: Ece'nin "katıl bana" elleri ilk 0,45 sn'de iner. Diva repliğine kadar tek el belde (iki el + kanat dirsek yok), dirsek 0,7–0,75.
- Anne "odanı da"da el sallamaz, çenesiyle gösterir.
- Antre, annenin dinleme zinciri: "Ben Berkay"da kaş çatılır; "meslektaşız"da gözleri Berkay'ı aşağıdan yukarı tarar; "cenaze"de yüz
  yumuşar, eli yakasına gider; göz kırpmada Berkay'ın baktığı yere (kameranın yanına) döner, bir şey bulamaz, geri döner, göz kırpar.
  "Ben geldim" yakınlaşması iki kişilik oldu (annenin yüzü kenarda yarım kalmıyor, tepkisi görünüyor).
- Masa: Ece annenin arkasından derinden geçer (başlar iç içe girmez), Berkay'ın soluna durur. Berkay'ın çift bakışı + boğaz temizleme (EL).
  Belge yakın 2,4 → 1,8 sn. "Sabri?" artık anne tek yakın (Ece kadraj dışında).
- Ses: üçlü tokat → tek EL tokat; `ayak_sesleri` → EL terlik/ayakkabı; zil → EL apartman zili; `korku_vurus` yok (salon ortamı çekilir,
  titreyen kâğıt hışırtısı); salon ortamı eklendi.

## P3 · İmza → market → "Baban o" (`tools/b14_p3.py`, 30,5 → 28,1 sn)
- Anne vesikalığı yüzüstü çevirir, avucu üstünde kalır (P2 şokunun sessiz devamı; Ece sorunca anlam kazanır).
- Berkay çıkışı 1,2 sn (kadrajdan çıkarken dış çekime kesilir). Dış çekim 3 sn; tabela/vitrin bir kez titrer (EL neon), anne fiyat
  etiketlerini süzer. Ece'nin dış çekimdeki "dua" eli → tek el göğüste.
- **İç çekimler yan dünyasında:** batıdan giriş çekimi (Ece tedirgin girer, durur, raflara ve arkasına bakar; anne onu geçip dükkânın içine
  yürür: "Demek artık burası bizim", raflara tek el, sonra iki el belde) → geniş (depo arkada) → Ece'nin gözünden tezgâh: **Sabri'nin katlı
  hırkası + yarım çay** (yeni küçük varlık) → Ece orta (avuç anneye, yarım adım) → anne orta (hırkasının ucunu büker) → Ece yakın → anne
  yakın → Ece'ye itme, "Baban o"da donar, eli göğsüne; son saniyede gözü tezgâhtaki hırkaya kayar. Siyah boşluk ve iç içe başlar giderildi.
- Ses: EL otomatik kapı (açılış/kapanış), kaldırım ve fayans adımları, neon, son saniyede kompresörün durması; `korku_vurus` yok.

## P4 · "Hassiktir" → cüce → mektup → anne gider (`tools/b14_p4.py`, 66,9 → 74,5 sn; tamamı yan dünyası + mektup yakın planı)
- Coğrafya düzeldi: depo kadrajın içinde, ikisinin arasında arkada; gıcırtıda ikisi de arkaya (depoya) döner; kapı karanlığa aralanır,
  1,4 sn kimse yok; cüce karanlıktan çıkar (depoda karanlık, eşikte aydınlanır), aralarından gelip **önlerinde aynı düzlemde** durur.
- Cüce boyu alçak çekim (ikisinin bacakları kenarlarda), orta üçlü, anne yakın ("tatlıymış": iki el yanakta, el sırtı; eğilince eller
  yüzde kalır), Ece cüceye eğilip zarfı alır, alçak açıda orta parmak (önde cüce, arkada anne), anne yakın (eller yanakta donar, iner;
  "Edepsiz!"), geniş: **cüce depoya geri girer** (kullanıcı metni; eskiden yana çıkıyordu), kapı aralık kalır.
- Mektup: yazı 60 px, satır satır soldan sağa yazılır, okunan satır koyu kalır (soluk satır yok), kamera etkin satırı izler. Araya: Ece yakın
  ("ölmüşüm": kâğıt titrer), **depo aralığında külah geri çekilir, kapı tık diye kapanır** ("Kimse bir geceden uzun..."), yakın ikili: anne
  omzundan okumaya çalışır, Ece'nin bileğini kendine çeker, Ece geri çeker (iki kez); "iki geceyi"de anne Ece'ye bakar; Ece yakın
  ("Dikkatli ol": gözü depoya); son mektup: "Kurallara uy!"da floresan titrer, başparmak "Baban, Sabri" imzasına kayar.
- Tartışma 34 sn tek çekim yerine karşılıklı tekler + ikililer (ölçek her kesmede değişir): anne eli alnında; Ece mektubu katlar, aşağıda
  tutar; "Sonra anlatırım"da gözü önce depoya; "Yürü"de anne bileğinden çeker, Ece direnir; "slime"da avuç; Berkay **giriş camının ardında**
  karşı çekimde (kapı onun için açılır, bağırır, durmadan gider), ikisi sesle sağa (girişe) döner; "Anne, bana güven": Ece annenin elini
  tutar; "Tamam": anne Ece'nin saçını kulağının arkasına sıkıştırır; anne Ece'nin arkasından dolanıp **giriş kapısından** çıkar (eşikte
  yarım döner), kapı kapanır.
- Kapanış (A): Ece yalnız, depoya döner; **depo kolu içeriden yavaşça iner ve bırakılır**, kapı açılmaz; Ece'nin yüzü.
- Ses: `whoosh` yok; porselen tık (EL), mühür kırılması (EL), otomatik kapı (EL), fayans adımları (EL), floresan tık (EL), depo kolu (EL);
  mektupta ortam %60'a iner.

## Motor / kütüphane kazanımları (kalıcı)
- `engine/b13.tsx` `kadrajSinir`: kamera dekor tuvalinin dışını göstermez (titreme/sarsıntı payıyla). Siyah boşluk sorunu tüm `b13_wc` görünümlerinde kökten çözüldü.
- `engine/Inserts18.tsx` (yan dünyası): serbest ek karakterler (`anne`, `berkay`... `id` ile), `depoIcKara`, `sabriEsya`.
- `sets/market724yan.tsx`: `icKara` (depo içi karanlık, kanat görünür), `SabriEsya` (hırka + çay).
- `engine/b10p3.tsx` cüce: `kol` poz listesi (ara pozlardan geçmeyen geçiş; `mektup`, `parmak` dahil), `yon`, `karanlik`, `bit`.
- `engine/Inserts16.tsx` `elEgil`: el hedefleri gövde eğimiyle döner (yanak/göğüs teması eğilince bozulmaz). `hareket.karakter()` açar.
- `engine/b13.tsx` `Mektup13` (okunur el yazısı, satır yazılma, imza başparmağı, floresan titremesi, buruşma), `fotoTers`, `disFlor`.
- `tools/hareket.py`: `yan_proj`, `yan_boy`, `yan_cek` (film ölçeğinde gerçek kamera), `yan_kes`, `yan_it`, `yan_yuru`, `yan_el_hedef`
  (iki karakter arası temas), `OLCEK_RIG` (film ölçekleri).
- `docs/goruntu-kalite-rehberi.md`: §4b coğrafya + kamera sınırı + film ölçekleri, el sallama gibi görünen jest kuralı, temas kuralı,
  ses katmanı kuralı, §8'e üç yeni madde. `docs/uretim-rehberi.md` §4 "7/24 B13 eklemeleri".

## Kredi
Yeni ElevenLabs efektleri (16 adet, ~19 sn): `b13_otokapi`, `b13_otokapi_kapan`, `b13_muhur`, `b13_porselen_tik`, `b13_depo_kol`,
`b13_floresan_tik`, `b13_fayans_adim`, `b13_tokat`, `b13_terlik`, `b13_ayakkabi`, `b13_zil`, `b13_bogaz`, `b13_kagit_titrek`, `b13_neon`,
`b13_kompresor`, `b13_kaldirim`. Harcama 119 kredi (775 → 656).

## Yapılmayanlar / riskler
- P1 kapı altı ayak gölgesi kancası yapılmadı (B9'da depo kapısının altında aynı fikir kullanıldı; tekrar olur). P2 paspas ve çay bardağı
  konma anı, P4'te depo açılırken bilek yakalama ve "slime" yoğurma taklidi yapılmadı (temas/el sayısı riski).
- Takvim yan dünyasında "KASIM 19" (B8–B10'dan kalma); bölümün iç tarihiyle çelişiyorsa dizi hafızasıyla bakılmalı.
- P4 74,5 sn (kapanış kancası ve kapsama planı ekledi). Büyük başlı çizgide "yakın" ölçekte bile göğüs kadrajda kalır.
