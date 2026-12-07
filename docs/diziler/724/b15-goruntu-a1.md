# B15 (724-16) görüntü yönetmeni raporu: Aşama 1 (kanca + yalnızlık), 7 Aralık 2026

Üreteç: `dizi-studio/tools/b16.py` (zamanların tamamı tek `Z` zincirinde; replik süreleri `public/voice/724-16-ses/manifest.json`'dan).
Çıktı: `public/episodes/724-16.json` (31 vuruş, kind `b16_br`), `public/voice/724-16/manifest.json` (vuruş eşlemesi).
Kompozisyon: `src/studio/engine/fps16.tsx` (yalnız kurgu) + genel modüller (aşağıda). Efektler: `tools/b16_sesler.py` (kodla, telifsiz).
Kontak: `docs/diziler/724/raporlar/b15-a1-kontak.png`.
`724-16-ses.json` ve `public/ses/b15/*` dosyalarına dokunulmadı. ElevenLabs kredisi harcanmadı.

Süre: **0–55,8 sn** (plan 52,5 idi; gerçek ses süreleri ve senarist §2.2'deki uzak ses + E_14 nedeniyle +3,3 sn).

## Plan listesi
Mekân: Seviye 0 backrooms (BackroomsGercek, 3D). Işık: tepe floresan (sarımsı, en yakın armatür Ece'nin anahtar ışığı), halıdan sıcak sekme, sarı pus; telefon açıkken yüze soğuk mavi kenar ışığı. Ses tabanı: floresan uğultusu 0,035.

| # | sn | ölçek | kamera | ışık / ayrıntı | oyunculuk |
|---|---|---|---|---|---|
| P1 | 0,0–1,7 | insert (yukarıdan) | halıya bakan sabit, el kamerası nefesi | telefon ekranı "Sabri Abi arıyor…" ilk karede okunur; ekran ışığı halıya küçük mavi havuz; yanında sönük B14 feneri | zil + titreşim; telefon titreşimle halıda kayar |
| P2 | 1,7–2,55 | alçak yakın | halı hizası, fov 62, odak telefondan uzanan ele kayar | arka plan flu | Ece'nin eli girer |
| P3 | 2,55–3,32 | insert el "al" | POV | ekran oyuncuya; ilk kaydırma ıslak ekranda kayar [D], ikincisi açar | titreyen el |
| P4 | 3,32–5,22 | yakın (diz çökmüş) | göz hizası 1,14 m, yavaş itme | ekran ışığı çeneye | "A... Alo" tekleyerek, telefon göğüs hizasında yatay (hoparlör) |
| P5 | 5,22–9,83 | yakın | ters yan, hafif itme | | arayan 1'i dinler; "halıları"nda gözü halıya kayar [D]; kaşlar giderek çatılır |
| P6 | 9,83–10,84 | yakın+ | itme | | "Ne halısı?" (arayanın son 0,5 sn'sine biner) |
| P7 | 10,84–13,54 | çok geniş | yüksek, uzak, sabit (elde 0) | koridorun derinliği; arayanın sesi koridorda yankılanır [D] | küçük, yalnız Ece |
| P8 | 13,54–17,98 | yakın | yan, itme | | "La ne derdii!..." öfke → "lütfen"de üzgün kırılma [D] |
| P9 | 17,98–23,58 | yakın | karşı yan, yavaş itme | | arayan 3'ü dinlerken sabır biter; burundan öfkeli soluk [D] |
| P10a | 23,58–23,92 | insert "kirmizi" | POV | | kırmızı tuşa basış |
| P10b | 23,92–25,28 | yakın | sert açı (−62°) | | "Ğaaaa!" telefona |
| P11 | 25,28–27,03 | omuz üstü insert "tus" | önde flu omuz + saç | tuş takımı; "1", "11" okunur | 112'yi tuşlar |
| P12 | 27,03–29,7 | insert "kum" | POV | ekran sessizce söner [D]; telefon köşeden kuma döner, taneler parmak arasından akar, halıya yığılır ve halı emer [D] | el boşlukta kalır |
| P13a | 29,7–30,75 | yakın | göz hizası | | "Ağ..." boğazda kalan çığlık |
| P13b | 30,75–31,5 | çok geniş | P7 kamerası (tekrar = yalnızlık) | | kıpırtısız |
| AVUC | 31,5–33,0 | insert "avuc" | POV | avuçta yapışık birkaç tane [D] | başparmak parmak uçlarına sürtülür |
| KALK | 33,0–34,55 | orta, alçak | kalkışı izleyen | sönük fener kemere sıkıştırılır [D] | el halıya dayanır, kalkar |
| POVR | 34,55–35,25 | POV | sağa bakış (önce göz sonra baş) | boş koridor | |
| ECEL | 35,25–35,9 | yakın (ayakta) | | | gözler sola |
| POVL | 35,9–36,45 | POV | sola bakış | boş koridor | |
| KIMSE | 36,45–40,09 | yakın | | | nefes alır, bağırmaktan vazgeçer [D]; yarım sesle "Kimse yok muu?"; 1 sn kıpırtısız bekleyiş |
| DON | 40,09–42,44 | yakın, ters açı | sese dönmüş | | uzak ses (uzak_koridor.wav) "cevap" gibi: irkilme (tek el göğse, elin sırtı kameraya), "doğurcak"ta kaşlar kalkar + sessiz "ne?" [D] |
| AYAK | 42,44–44,54 | ayak insert | halı hizası, takip | ıslak halı adım sesleri | temkinli yürüyüş başlar; "Yok."ta istemsiz kıpırtı [D] |
| YAN | 44,54–46,94 | orta, yan takip | | | sese doğru yürür |
| ONY | 46,94–49,24 | önden yakın | | | "Hey!"te donar, nefesini tutar; "Ya!"da omuzlar düşer, nefes verir, göz kırpar [D] |
| ON | 49,24–53,22 | önden orta | Ece'nin arkasında derin koridor | ~50,2–51,2 sn: Ece'nin solundaki açık koridorda, ~12 m derinde flu, pusa gömülü sarı tulumlu siluet geçer, SESSİZ [D] | E_14 "Biri bağırıyor... Oh be. Normal insanlar."; "Oh be"de ilk gülümseme kırıntısı + omuz düşmesi; sonda gözler yere |
| KOSE | 53,22–55,8 | geniş → orta | geçidin içinden; köşeyi dönen Ece'yi yavaş pan ile karşılar (yaw −108 → −131), son 0,8 sn sabit | uğultu kısa bir an düşer [D]; sağda boş koridor (ifşa için negatif alan) | Ece köşeyi döner, kameraya doğru gelir, hafif rahatlamış (korkuSicratma kurulumu; ifşa aşama 2) |

## Doğaçlamalar [D] (hepsi sözsüz; yeni replik/olay yok)
1. Özgün zil melodisi (pentatonik marimba, halıdaki küçük hoparlör tınısı) + halıda titreşim; telefon titreşimle kayar.
2. İlk kaydırma ıslak ekranda kayar, ikinci deneme açar.
3. "halıları" sözünde göz halıya kayar.
4. Arayan 2 sırasında çok geniş planda sesin koridorda yankılanması (aynı kaydın koridor yankılı kopyası, `public/ses/b16/arayan2_koridor.wav`).
5. "lütfen"de öfkenin üzgün kırılması; P9'da burundan öfkeli soluk.
6. Ekran kuma dönüşürken sessizce söner; kum halıya yığılır ve halı emer; avuçta birkaç tane kalır, başparmakla sürtülür.
7. Bağırmadan önce nefes alıp vazgeçme ("Kimse yok muu?" yarım sesle).
8. Uzak ses tepkileri: irkilme tek elle göğüs; "doğurcak"ta sessiz "ne?"; "Yok."ta istemsiz kıpırtı; "Hey!"te donma; "Ya!"da omuz düşmesi + nefes verme + göz kırpma.
9. "Oh be"de ilk gülümseme kırıntısı.
10. Arka planda sessiz, flu, ~1 sn sarı tulumlu siluet (Ece görmez, kamera vurgulamaz).
11. Sönük B14 feneri halıda; kalkarken kemere sıkıştırılır, sonraki planlarda kalçada.
12. Köşe planı geçidin içinden; o anda uğultu kısa bir an düşer.
13. Arayan ve uzak ses altyazıları Whisper ile sesten doğrulandı (kayıt ne diyorsa o).

## Eksikler / görsel riskler
- Aşama 1 süresi 55,8 sn (planlanan 52,5); aşama 2 zinciri buna göre kayar.
- "Ğaaaa!" (E_04) için koridor yankısı ses tarafında (ses yönetmeni / ana oturum) eklenmeli; görüntü hazır.
- Siluet basit yer tutucu (aşama 2'de gerçek tulumlu model/rig gelecek); 4+ px flu olduğu için yer tutucu olduğu okunmuyor.
- 2D el çizimi sade (kapsül parmak); yakın insertlerde yeterli ama hiperrealist değil.
- P8 (4,4 sn) ve P9 (5,6 sn) uzun; içlerinde itme + ifade değişimleri var (2–4 sn kuralı mimikle karşılanıyor). Kurgu gerekirse P9 ortasına P7 yankısıyla bir ara kesme eklenebilir.
- Altyazı bandı (y 1050–1260) yakın planlarda yüzün altında; KIMSE/ONY'de çene bandın üstünde kalıyor.
- Yürüyüş hızları 0,42 / 0,38 / dur / 0,44 / 0,64 m/sn (doğal aralık 0,35–0,73).

## Aşama 2 devir notu
- KOSE sonu (55,8 sn): Ece geçitten (GECIT ≈ (−2,1, −7,05)) kameraya doğru geliyor, son ayak noktası (GECIT.x − 0,55, −7,4) = (−2,65, −7,4). Kamera (−3,75, 1,45, −8,55), yaw −132, pitch −4,4, fov 46; son 0,8 sn sabit, kadrajın sağı boş koridor (ifşa buraya kurulabilir). İfşa (korkuSicratma) aşama 2'nin ilk karesinde yapılmalı: aynı kamera, sesle birlikte.
- Sarı tulumlu figür ON planında dünya (4,07, 1,34) → (3,16, 1,64) noktaları arasında (Ece'nin solunda, ~12 m derinde) geçti; aşama 2'deki gerçek tulumlu aynı kostümle gelmeli (sarı tulum, koyu vizör).
- Ece'nin durumu: ayakta, fener kemerde (sağ kalça, sönük), telefon yok, avuçta kum izi, ifade notr → hafif rahatlamış.
- Yeni üreteç için kalıp: `tools/b16.py` (Z zinciri, `plan()`, `cer()` kadraj, `YOL` yürüyüş, CAP üst üste binme). Genel bileşenler: `fps3d/Karakter3D` (her cast id 3D sahnede), `telefon2d`, `el2d`, `kum`, `fps3d/Esya3D`, `anahtar` (kullanım: `docs/uretim-rehberi.md`, kurallar: `docs/goruntu-kalite-rehberi.md` §12). Havuz odası için BackroomsGercek'e benzer ayrı, yeniden kullanılabilir 3D set önerilir; Karakter3D'ye `lambalar` + `hazir` ışık ayarı verilerek bağlanır.

## Devir notu: el + sahneleme düzeltmesi (7 Aralık 2026, görüntü yönetmeni; 0–55 yeniden kurulumu YAPILMADI)
**Durum:** el anatomisi (commit 8898dc6) ve sahneleme (commit 97675d8) motora girdi; `724-16.json` bu ikisiyle yeniden üretildi. Ancak tam 0–55 kontak sayfası (`raporlar/b15-a1-kontak.png`) ESKİ (el düzeltmesinden önce); yeni görevde yeniden alınmalı.
**Kontaklar:** `raporlar/b15-el-kontak.png` (insert 2,9/23,7/26,0/27,8/29,4/32,2 + orta plan 4,2/35,5/48,0 + ElTest), `raporlar/b15-sahneleme-kontak.png` (35,6/39,95/40,5/45,0/46,8/54,4).
**Motor modülleri ve kullanım:**
- `engine/el.tsx` `<ElAnatomik poz katman basHedef detay …/>`; pozlar dogal/acik/avucIc/rahat/bitisik/yumruk/tut/telefon. Rig `El` (Inserts13 `EL_ANATOMIK_POZ`) ve `el2d.tsx` (`TutanEl`, `AcikAvuc`) bunu çizer. Test: `ElTest` + `node tools/still.mjs ElTest out.png --yeniden`.
- `Karakter3D` q `govdeYon` (dünya yaw'ı) → otomatik görünüş (göz/baş 0,2 sn önden, gövde daralır, ±55° kırpma, `GÖRÜNÜŞ` uyarısı). `kolSabit: true | [[t0,t1]]` (Inserts16).
- `hareket.karakter()` varsayılan el pozu `rahat`.
- Kurallar: `goruntu-kalite-rehberi.md` §13 (el), §14 (sahneleme); `uretim-rehberi.md` "Genel 3D + 2D araçlar".
**b16.py'deki sahneleme değişiklikleri:** YON_* sabitleri; P5 −14/−12, P8 −24, P9 −40/−38, P10b −46/−44, KALK −18/−16, ECEL −28, DON 200, ONY YURU1−180+38/+36; YAN öncü takip (0,25 sn'de bir `cer` yeniden çözülür, +28°); govdeYon anahtarları (DON kesmesinde sese dönüş, YUR'da yürüyüş yönü 0,6 sn, YA+0,6..1,2 YURU2, KOSE dönüşü 0,7 sn); korku duruşu KOL_TUT (58,−455), sol el sağ kolu tutar ECEL−0,1→KIMSE0−0,05 ve YUR+0,3→YA+0,35; kolSabit [[YUR, YA+0,95]].
**0–55'te yeni görevde bakılacak planlar:**
- 0–33 sn kanca: el düzeltmesi sonrası tüm insertlerin (2,9 / 23,7 / 26,0 / 27,8 / 29,4 / 32,2) ve 4,2 orta planın tam kontakta yeniden görülmesi.
- 40,5 DON: göğse giden sağ el hâlâ "dur/selam" gibi okunuyor (avuç kameraya dönük görünüyor); el daha alçak, avuç içi gövdeye (`sirt`), parmaklar bitişik olmalı.
- 35,6–55,5 arası hep önden/3/4 sağ okunuyor: rig ±55° sınırında; çeşitlilik için en az bir sırt/omuz üstü takip planı gerekebilir (rig sınırı: profil/sırt yok → çekimi açı yerine kadraj/negatif alanla çeşitlendir ya da kd2 iskelet karakter yolu).
- 52,0 ON: tam önden bilinçli (arkada siluet); raporda gerekçeli, korunabilir.
- 47,4–49,2 yürüyüş hız denetimi 0,00 UYARI: kasıtlı "Hey" duruşu, sorun değil.
**Sonra:** tam kontak (önerilen 32 kare, `--olcek=0.18 --sutun=8`), gerekirse `--denetim --aralik=0-56/2`, rapor plan tablosunun yeni açılarla güncellenmesi.
