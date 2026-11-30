# B10 P2 · Ses planı (ses yönetmeni, 29 Kasım 2026)
Kaynak: `bolumler.md` "Bölüm 10, Parça 2" (kullanıcı metni, AYNEN) + `b10-p2-yonetmen.md` (çekim kararları). Ton: TAM KORKU, mizah yok. Bölüm JSON'una ve motora dokunulmadı; aşağıdaki saniyeler görüntü yönetmeninin kurgusu için **ses kilidi** önerisidir (toplam 53,5 sn).

## Nasıl kullanılır
- **A (önerilen): ses kilidi.** Görüntü bu zaman çizelgesine oturtulur. Motorda tek katman olarak `ses/efekt/b10p2_kok.mp3` (ortam + efekt + müzik, diyalogsuz, 53,5 sn) çalar; replikler (`B_01`, `B_03`, `B_05`) dudak senkronu için ayrı, aşağıdaki saniyelerde. Referans tam miks: `ses/efekt/b10p2_tam_ref.mp3`.
  - Motor kökü müzik gibi ducking'e sokarsa: kökte müzik zaten −7 dB kısılmış durumda; ek kısılma L1/Y1 altında sorun değil (Y1 daha kuru olur, istenen bu).
- **B: tek tek olaylar.** Kurgu kayarsa her olay ayrı `sfx`/`music` girdisi olarak JSON'a yazılabilir (dosya, saniye, seviye aşağıda). Ya da `tools/b10p2_miks.py` içindeki `OLAYLAR` listesinde saniyeler düzeltilip `/opt/tts/venv/bin/python tools/b10p2_miks.py` yeniden çalıştırılır (kök, müzik ve referans aynı anda yeniden üretilir, −14 LUFS'a otomatik yakınsar).
- Seviye sütunu: **dosyanın kendi seviyesine göre dB (doğrusal 0-1)**. Diyalog 0 dB = −16 LUFS. Ön-mikste bunun üstüne ana kazanç +5,8 dB ve sınırlayıcı (−1,5 dBTP) uygulanır. Pan: −1 sol, +1 sağ. Coğrafya (180° çizgisi): Ece sol-orta, Mert sağ-orta, depo kapısı sağ, Elif'in tavan köşesi sol.

## Ölçümler (ffmpeg ebur128 + Whisper)
| Dosya | Süre | LUFS | Tepe | Değerlendirme |
|---|---|---|---|---|
| `b10p2_tam_ref.mp3` | 53,5 | **−14,2** | **−1,7 dBTP** | LRA 7 LU. Whisper: "Tamam, al! Tamam!", "Anlaşmamızın karşılığı olarak ödemen." (ikisi de tam). İlk 2 sn'de Whisper "Çocuklar" uyduruyor (boyun çıtırtısı/takılmalar, konuşma yok), altyazıyı etkilemez. |
| `b10p2_kok.mp3` | 53,5 | −15,1 | −1,7 | Diyalogsuz katman. |
| `b10p2_muzik.mp3` | 53,5 | −17,9 | −1,9 | Yalnız müzik/drone, sessizlikler dahil. |
| B_01 (L1 Elif) | 2,64 | −15,9 | −3,7 | Whisper "Tamam! Al! Tamam!" (uzatılmış "Tamaam" düz yazılır, normal). Kusursuz. |
| B_03 (Y1 canavar) | 2,48 | −16,1 | −1,4 | Whisper birebir. Derin (%34 enerji 200 Hz altı), kibar spiker tınısı uygun. |
| B_05 (E1 öğürme) | 3,08 | −16,0 | −1,1 | 3 öğürme: 0,1-0,4 / 0,8-1,4 / 1,7-2,7 sn. B_06 neredeyse aynı (yedek). |
| `b10_hayalet_ciglik` | 3,0 | −13,0 | −5,8 | Son 1,1 sn boş; merkez 2,6 kHz "tiz" için az → **`b10_hayalet_ciglik_tiz`** (+5 yt katman, 1,5 kHz üstü, depo yankısı). |
| `b10_isirma` | 1,5 | −16,0 | −3,2 | Net, ıslak çıtırtı, iyi. Gövde eklendi → **`b10_isirma_agir`** (çene kapanışı 60→35 Hz). |
| `b10_kopma` | 2,0 | −18,6 | −1,5 | **KUSURLU:** parlak (merkez 5,1 kHz, enerjinin %23'ü 4 kHz üstü) ve 1,5 sn uzun: boğuk-kısa değil, gölge çekiminde fazla açık. → **`b10_kopma_bogk`** (0,55-1,35 sn, 900 Hz alçak geçiren, 55 Hz gövde, 0,8 sn). |
| `b10_kan_sicrama` | 1,0 | −19,1 | −1,4 | İyi; 0,3 sn'de kesilerek kullanılır (sessizlik ona yapışsın). |
| `b10_zombi_hirilti` | 2,5 | −15,9 | −3,3 | İyi. "Çene oynamadan, boğazdan" için → **`b10_zombi_hirilti_bogaz`** (−3 yt, 2,5 kHz alçak geçiren). Ham dosya atılışta kullanılır. |
| `b10_kusma` | 2,0 | −22,0 | −1,6 | **KUSURLU:** ince, hışırtılı (enerjinin %86'sı 4 kHz üstü, yalnız 0,8 sn dolu). → **`b10_kusma_dolgun`** (−2 yt, tiz kısık, 300 Hz altı gövde, fayans yankısı). |
| `b10_hayalet_kacis` | 2,0 | −16,0 | −4,7 | İyi (1,2 sn dolu, alçak whoosh). |
| `b10_para_canta` | 1,0 | −20,0 | −1,5 | İyi. |
Ham dosyaların hiçbiri silinmedi.

## Yeni üretilen sesler (ücretsiz, kendi sentezimiz: `tools/ses_kutuphanesi.py` → `e_b10p2`, `m_b10p2`; katalogda)
- **Efekt (`ses/efekt/`):** `b10p2_boyun_cit`, `b10p2_role_kapa`, `b10p2_role_ac`, `b10p2_takilma_1..3`, `b10p2_eklem_cit_1..3`, `b10p2_parmak_citlama`, `b10p2_cinlama` (7 + 6,23 kHz, 8 sn sönen), `b10p2_damla`, `b10p2_ceset_gum` (500 Hz alçak geçiren), `b10p2_metre_acilma`, `b10p2_kol_uzanma`, `b10p2_lamba_gicirti` (20 sn sönen sarkaç), `b10p2_kalp_tum` (derin + 196 Hz metal halka), `b10p2_tirmalama_uzak`, `b10p2_tirmalama_gelen` (2,65 sn'de tam tepede kesilir), `b10p2_mandal_tik`, `b10p2_saat_catlak`, `b10p2_cene_dus`, `b10p2_damar`, `b10p2_goz_kayma`, `b10p2_goz_kilit`, `b10p2_goz_kumesi`, `b10p2_agiz_yarik`, `b10p2_gerilme`, `b10p2_agir_adim`, `b10p2_diz`, `b10p2_toz`, `b10p2_tavan_dalga`, `b10_hayalet_bogulma` (çığlık hırıltıya döner).
- **Müzik (`ses/muzik/`):** `b10p2_drone_alt` (Re1/Mi♭1 vuruşlu küme, döngü), `b10p2_drone_metal` (yaylı metal, döngü), `b10p2_sting_ani`, `b10p2_sting_isirma`, `b10p2_riser_ters`, `b10p2_sub_kabaran`, `b10p2_motif_bozuk` (jenerik_tema motifinin ilk 5 notası, alt oktav, akordu kayan çan).
- **Kütüphaneden:** `b8y3_donus`, `b8y_kol_gicirti`, `b8y_kol_mandal`, `depo_kapi_kisa`, `b9_kapi_arkasi`, `kd_nefes_kesilme`, `b5_floresan_kivilcim`, `el_omuz_kavrama`, `b10_sac`, `el_cep_hisirti`, `el_krem_tup`, `kapi_gicirti` (CC0), `b8y3_nefes_korku` (Ece hıçkırığı), `el_nefes_tutma`, `b10_esinti`, `b10_firlama`, `b10_vizilti`, ortam `b8_market_gece`.
- **Replik seçeneği:** `voice/724-10-p2-ses/B_01_bogaz.mp3` = B_01'in boğazı sıkılmış hâli (bant geçiren, 8 Hz titreme, kısa yankı; −16 LUFS; kelime zamanları aynı, sonda +0,08 sn yankı). Seçilirse manifest'te B_01 kaydının `file` alanı bu dosyaya çevrilir. Kullanıcı dinleyip seçmeli.

## Müzik / sessizlik haritası (dramatik araç)
| Saniye | Müzik | Gerekçe |
|---|---|---|
| 0,00-2,42 | İnce metal drone (−22), takılmalarla kesik kesik | Stop-motion: ses de kare atlar |
| 2,42-2,80 | **TAM SESSİZLİK** (ortam −38, vızıltı yok) | Işık söner; jump scare'den önce nefes |
| 2,80 | `sting_ani` (0 dB) | Elif tavan köşesinde |
| 3,0-12,6 | Alçak drone kabarır (−16→−10) + metal katman 5,0'dan | İfşa boyunca baskı |
| 11,0-12,6 | Ters şişme, kapı açılınca **ölü kesilir** | Cliffhanger öncesi riser kuralı |
| 12,6-13,0 | Müzik yok (yalnız depo nefesi) | Karanlık 0,4 sn |
| 13,0 | `sting_isirma` + drone | Açığa çıkma anında darbe |
| **15,05-20,0** | **TAM SESSİZLİK**: yalnız uzak vızıltı (−30) + kulak çınlaması + tek damla + "güm" | Vahşeti sessizlik anlatır |
| 20,0-31,6 | Alçak drone + metal (canavar, kalp) | Tehdit |
| 31,6-42,6 | Müzik yok | Kaçış, tırmalama; Y1 müziksiz ve kuru |
| 42,6-43,9 | `sub_kabaran`, öğürmede kesilir | Ece cesedi görür |
| 47,2-49,6 | `motif_bozuk` (−16), tırmalama dönünce **ölü kesilir** | Leitmotif kilit anda, bozulmuş |
| 49,6-53,5 | Müzik yok; son 1,1 sn yalnız oda tonu + ensede nefes/fısıltı | Kanca: sting yok; korkuyu ensedeki nefes taşır |

## Saniye saniye zaman çizelgesi
Replik hizaları: **L1** B_01 27,50-30,14 (Tamam 27,54 · al 28,18 · Tamaam 28,98-30,10) · **Y1** B_03 37,30-39,78 (Anlaşmamızın 37,30 · karşılığı 38,10 · olarak 38,66 · ödemen 38,92-39,50) · **E1** B_05 43,90-46,98 (öğürmeler 44,0 / 44,7 / 45,6).

| sn | katman | dosya | seviye | pan | zarf / not | olay |
|---|---|---|---|---|---|---|
| **1) Açılış: baş dönüşü, stop-motion yaklaşma, karartma, jump scare** | | | | | | |
|  0.00 | ortam | `b8_market_gece.mp3` | -10 dB (0.32) | +0.00 | dur 2.42, fo 0.005, takılma kapısı | Market gece ortamı; takılmalarda 70 ms boşluk |
|  0.00 | ortam | `b10_vizilti.mp3` | -18 dB (0.13) | +0.00 | dur 2.42, fo 0.005, takılma kapısı | Floresan vızıltısı |
|  0.00 | efekt | `b10p2_boyun_cit.mp3` | -3 dB (0.71) | +0.30 |  | Elif'in başı kamçı gibi döner: boyun çıtırtısı |
|  0.00 | muzik | `b10p2_drone_metal.mp3` | -22 dB (0.08) | +0.00 | dur 2.42, fo 0.005, takılma kapısı | İnce metal drone, takılmalarla kesik kesik |
|  0.02 | efekt | `b8y3_donus.mp3` | -12 dB (0.25) | +0.30 | dur 0.6, fo 0.1 | Baş dönüşü hava/saç savrulması |
|  0.45 | efekt | `b10p2_takilma_1.mp3` | -12 dB (0.25) | +0.25 |  | Stop-motion takılma 1 (+floresan pırpırı) |
|  0.85 | efekt | `b10p2_takilma_2.mp3` | -11 dB (0.28) | +0.20 |  | Stop-motion takılma 2 (+floresan pırpırı) |
|  1.20 | efekt | `b10p2_takilma_3.mp3` | -10 dB (0.32) | +0.15 |  | Stop-motion takılma 3 (+floresan pırpırı) |
|  1.50 | efekt | `b10p2_takilma_1.mp3` | -9 dB (0.35) | +0.10 |  | Stop-motion takılma 4 (+floresan pırpırı) |
|  1.75 | efekt | `b10p2_takilma_2.mp3` | -8 dB (0.40) | +0.05 |  | Stop-motion takılma 5 (+floresan pırpırı) |
|  2.00 | efekt | `b10p2_takilma_3.mp3` | -7 dB (0.45) | +0.00 |  | Stop-motion takılma 6 (+floresan pırpırı) |
|  2.40 | efekt | `b10p2_role_kapa.mp3` | -6 dB (0.50) | +0.00 |  | Röle 'tık': ışık SÖNER, her şey susar |
|  2.42 | ortam | `b8_market_gece.mp3` | -38 dB (0.01) | +0.00 | off 2.42, dur 0.38, fi 0.005, fo 0.005 | Işık sönük: neredeyse sessiz |
|  2.48 | efekt | `b10p2_ense_nefes_al.mp3` | +0 dB (1.00) | binaural 150°→175° | dur 0.32, fo 0.02 | KARANLIKTA ensede nefes; sting keser |
|  2.80 | ortam | `b8_market_gece.mp3` | -10 dB (0.32) | +0.00 | off 2.8, dur 12.25, fi 0.005, fo 0.005 | Ortam döner; 15,05'te ÖLÜ KESİLİR |
|  2.80 | efekt | `b10p2_role_ac.mp3` | -6 dB (0.50) | +0.00 |  | Röle 'tık-tık', ışık pırpırla yanar |
|  2.80 | muzik | `b10p2_sting_ani.mp3` | +0 dB (1.00) | +0.00 |  | JUMP SCARE: Elif tavan köşesinde |
|  2.85 | ortam | `b10_vizilti.mp3` | -18 dB (0.13) | +0.00 | off 2.85, dur 12.2, fi 0.03, fo 0.005 | Floresan (röle açılınca) |
|  3.00 | muzik | `b10p2_drone_alt.mp3` | -16 dB (0.16) | +0.00 | dur 9.6, fi 2.0, fo 0.005, rampa -16→-10 dB | Alçak drone kabarır; 12,6'da ölü kesilir |
|  3.05 | efekt | `b10p2_ense_fisilti_1.mp3` | +2 dB (1.26) | binaural 250°→180°→120° | dur 0.85, fo 0.05 | Ece'nin eli kolda: kulağın arkasında soldan sağa fısıltı; çığlık keser |
| **2) Isırık ifşası** | | | | | | |
|  3.55 | efekt | `b8y_kol_gicirti.mp3` | -12 dB (0.25) | -0.10 | dur 0.45, fo 0.1 | Ece'nin eli kapı kolunu bastırır (yarıda kalır) |
|  3.90 | efekt | `b10_hayalet_ciglik_tiz.mp3` | -3 dB (0.71) | -0.35 |  | Elif'in TİZ çığlığı |
|  5.00 | muzik | `b10p2_drone_metal.mp3` | -22 dB (0.08) | +0.00 | off 2.0, dur 7.6, fi 2.5, fo 0.005, rampa -22→-15 dB | Metal drone katmanı |
|  5.90 | efekt | `b10p2_cene_dus.mp3` | -6 dB (0.50) | +0.15 |  | Mert'in çenesi ip kopmuş gibi düşer |
|  6.20 | efekt | `b10p2_ense_fisilti_2.mp3` | +0 dB (1.00) | binaural 250°→180°→110°→160° | dur 2.7, fo 0.03 | Isırık ifşası: ensede dolaşan fısıltı; gözler kilitlenince SUSAR |
|  6.30 | efekt | `b10p2_damar.mp3` | -12 dB (0.25) | +0.15 |  | Diş izi, kararmış damarlar yayılır |
|  7.60 | efekt | `b10p2_ense_dudak.mp3` | -4 dB (0.63) | binaural 170°→190° |  | Kulak dibinde dudak/dil şıpırtısı |
|  8.00 | efekt | `b10p2_goz_kayma.mp3` | -14 dB (0.20) | +0.15 |  | Göz bebekleri ayrı ayrı kayar |
|  9.00 | efekt | `b10p2_goz_kilit.mp3` | -6 dB (0.50) | +0.15 |  | İki göz aynı anda Ece'ye KİLİTLENİR |
|  9.20 | efekt | `b10_zombi_hirilti_bogaz.mp3` | -5 dB (0.56) | +0.15 |  | Boğazdan hırıltı (çene oynamaz) |
| 10.00 | efekt | `b10p2_parmak_citlama.mp3` | -8 dB (0.40) | +0.20 |  | Parmaklar eklem eklem çıtlar |
| 11.00 | muzik | `b10p2_riser_ters.mp3` | -6 dB (0.50) | +0.00 |  | Ters şişme, kapı açılışında ölü kesilir |
| 11.05 | efekt | `b10p2_ense_nefes_ver.mp3` | -2 dB (0.79) | binaural 120°→200° |  | Elif ensede yavaşça soluk verir, sonra Mert'i iter |
| 11.60 | efekt | `b10_esinti.mp3` | -14 dB (0.20) | -0.30 |  | Elif tasma çözer gibi iter |
| **3) Kapı, ısırma, gölge, kopma → SESSİZLİK** | | | | | | |
| 12.00 | efekt | `b10_firlama.mp3` | -6 dB (0.50) | +0.15 |  | Mert atılır |
| 12.00 | efekt | `b10_zombi_hirilti.mp3` | -6 dB (0.50) | +0.15 | off 1.4, dur 0.8, fo 0.15 | Atılış hırıltısı |
| 12.05 | efekt | `b8y_kol_mandal.mp3` | -6 dB (0.50) | +0.30 |  | Ece kolu indirir, mandal |
| 12.10 | efekt | `depo_kapi_kisa.mp3` | -4 dB (0.63) | +0.35 | dur 0.6, fo 0.15 | Depo kapısı açılır |
| 12.60 | efekt | `b9_kapi_arkasi.mp3` | -10 dB (0.32) | +0.35 | off 0.4, dur 0.5, fo 0.1 | Depo karanlığından nefes |
| 12.62 | efekt | `b10p2_goz_kumesi.mp3` | -8 dB (0.40) | +0.35 |  | Göz kümesi yanar |
| 12.75 | efekt | `b10p2_agiz_yarik.mp3` | -6 dB (0.50) | +0.35 |  | Dikey yarık ağız açılır |
| 13.00 | efekt | `b10_isirma_agir.mp3` | +0 dB (1.00) | +0.25 |  | ISIRMA (net, en yüksek an) |
| 13.00 | muzik | `b10p2_sting_isirma.mp3` | -4 dB (0.63) | +0.00 | dur 2.05, fo 0.005 | Isırma darbesi |
| 13.00 | muzik | `b10p2_drone_alt.mp3` | -14 dB (0.20) | +0.00 | off 10.0, dur 2.05, fi 0.05, fo 0.005 | Drone altta, 15,05'te ölü kesilir |
| 13.80 | efekt | `kd_nefes_kesilme.mp3` | -12 dB (0.25) | +0.25 | dur 0.4, fo 0.1, lp 900 | Mert'in son İNSAN nefesi, ağzın içinden boğuk |
| 14.00 | efekt | `b10p2_gerilme.mp3` | -8 dB (0.40) | +0.25 |  | GÖLGE: çekiş, doku gerilir |
| 14.60 | efekt | `b10_kopma_bogk.mp3` | -2 dB (0.79) | +0.25 |  | KOPMA: boğuk-kısa |
| 15.00 | efekt | `b10_kan_sicrama.mp3` | -3 dB (0.71) | -0.10 | dur 0.3, fo 0.05 | Kan Ece'nin yüzüne: SON SES, sonra kesme |
| 15.05 | ortam | `b10_vizilti.mp3` | -30 dB (0.03) | +0.00 | off 15.05, dur 2.95, fi 0.005, fo 0.01 | SESSİZLİKTE tek kalan: uzak vızıltı |
| 15.05 | efekt | `b10p2_cinlama.mp3` | -25 dB (0.06) | +0.00 | dur 6.5, fo 1.5 | Kulak çınlaması (tinnitus), yavaş söner |
| 16.30 | efekt | `b10p2_damla.mp3` | -10 dB (0.32) | -0.10 |  | Tek damla |
| 17.55 | efekt | `b10p2_ceset_gum.mp3` | -2 dB (0.79) | -0.05 |  | Ceset 'güm', Ece'nin ayak dibine (görülmez) |
| **4) Ceset eli, çatlak saat** | | | | | | |
| 18.00 | ortam | `b8_market_gece.mp3` | -13 dB (0.22) | +0.00 | off 18.0, dur 31.6, fi 2.5, fo 0.005 | Dünya yavaşça geri gelir (öncekinden -3 dB alçak) |
| 18.00 | ortam | `b10_vizilti.mp3` | -18 dB (0.13) | +0.00 | off 18.0, dur 4.3, fi 0.3, fo 0.005 | Floresan |
| 18.20 | efekt | `b10p2_saat_catlak.mp3` | -14 dB (0.20) | +0.05 |  | Kol saati hâlâ tıkırdar; son saniye takılır |
| **5) Canavar çıkar, Elif'i yakalar** | | | | | | |
| 20.00 | efekt | `b10p2_metre_acilma.mp3` | -4 dB (0.63) | +0.35 |  | Canavar katlanır metre gibi açılır |
| 20.00 | muzik | `b10p2_drone_alt.mp3` | -14 dB (0.20) | +0.00 | off 4.0, dur 11.6, fi 1.5, fo 0.7 | Alçak drone geri gelir |
| 20.10 | efekt | `b9_kapi_arkasi.mp3` | -14 dB (0.20) | +0.35 | off 1.0, dur 2.0, fi 0.3, fo 0.4 | Canavar nefesi |
| 22.20 | efekt | `b5_floresan_kivilcim.mp3` | -5 dB (0.56) | +0.20 |  | Başı floresana çarpar |
| 22.30 | ortam | `b10_vizilti.mp3` | -17 dB (0.14) | sarkaç | off 22.3, dur 20.3, fi 0.005, fo 0.005 | Sallanan lambayla vızıltı da L-R sallanır |
| 22.30 | muzik | `b10p2_drone_metal.mp3` | -20 dB (0.10) | +0.00 | off 6.0, dur 9.3, fi 1.0, fo 0.7 | Metal drone |
| 22.30 | efekt | `b10p2_lamba_gicirti.mp3` | -16 dB (0.16) | sarkaç | dur 20.3, fo 1.0 | Lamba sallanır (gölgeler süpürür), 42,6'da durulur |
| 23.00 | efekt | `b10p2_agir_adim.mp3` | -4 dB (0.63) | +0.15 |  | Cesede basar (alçak açı) |
| 23.02 | efekt | `b10p2_eklem_cit_2.mp3` | -10 dB (0.32) | +0.15 |  | Basışta kemik çıtı |
| 23.05 | efekt | `b10_kan_sicrama.mp3` | -18 dB (0.13) | +0.15 | dur 0.3, fo 0.1, lp 700 | Basışta çok boğuk ıslaklık (görüntüde kan yok) |
| 23.90 | efekt | `b10p2_agir_adim.mp3` | -6 dB (0.50) | +0.00 |  | Adım |
| 24.70 | efekt | `b10p2_agir_adim.mp3` | -5 dB (0.56) | -0.15 |  | Adım (Elif'e) |
| 25.00 | efekt | `b10p2_kol_uzanma.mp3` | -5 dB (0.56) | -0.20 |  | Fazladan eklemli kol eklem eklem uzanır |
| 26.30 | efekt | `el_omuz_kavrama.mp3` | -6 dB (0.50) | -0.25 |  | Boğazından yakalar |
| 26.35 | efekt | `b10_hayalet_bogulma.mp3` | -5 dB (0.56) | -0.25 |  | Çığlık hırıltıya döner |
| 26.40 | efekt | `b10_sac.mp3` | -12 dB (0.25) | -0.25 |  | Beyaz saçlar çırpınır |
| **6) Altın kalp** | | | | | | |
| 27.00 | efekt | `el_cep_hisirti.mp3` | -14 dB (0.20) | -0.25 | dur 0.6, fo 0.1 | Cebinden kalbi çıkarır |
| 27.30 | efekt | `b10p2_kalp_tum.mp3` | -8 dB (0.40) | -0.25 |  | Altın kalp 'tum' 1 (ışık çeneye) |
| 27.50 | diyalog | `B_01.mp3` | +0 dB (1.00) | -0.10 |  | L1 Elif: "Tamam, al! Tamaam..!" |
| 28.45 | efekt | `b10p2_kalp_tum.mp3` | -11 dB (0.28) | -0.25 |  | Kalp 'tum' 2 |
| 29.60 | efekt | `b10p2_kalp_tum.mp3` | -11 dB (0.28) | -0.25 |  | Kalp 'tum' 3 |
| 30.30 | efekt | `b10p2_goz_kumesi.mp3` | -6 dB (0.50) | +0.00 |  | Tüm gözler aynı anda kalbe döner |
| 30.30 | efekt | `b10p2_goz_kilit.mp3` | -8 dB (0.40) | +0.00 |  | Dikkat dağılır (sub tum) |
| 30.60 | efekt | `el_krem_tup.mp3` | -12 dB (0.25) | -0.20 | dur 0.5, fo 0.1 | Canavar kalbi avuçlar, ıslak |
| 30.75 | efekt | `b10p2_kalp_tum.mp3` | -14 dB (0.20) | -0.20 | lp 400 | Son atış canavarın avucunda boğuk |
| **7) Kaçış** | | | | | | |
| 30.90 | efekt | `b10_hayalet_kacis.mp3` | -3 dB (0.71) | -0.20 |  | Elif tavandan geçer |
| 31.00 | efekt | `b10p2_tavan_dalga.mp3` | -8 dB (0.40) | -0.20 |  | Tavan su gibi dalgalanır |
| 32.80 | efekt | `b10p2_tirmalama_uzak.mp3` | -6 dB (0.50) | -0.20→+0.40 |  | Tavanın üstünde tırmalama uzaklaşır |
| 33.00 | efekt | `b10p2_toz.mp3` | -16 dB (0.16) | -0.20 |  | Toz döner |
| **8) Ödeme, canavar döner, öğürme** | | | | | | |
| 36.00 | efekt | `b10p2_eklem_cit_3.mp3` | -12 dB (0.25) | +0.10 |  | Canavar nazikçe eğilir (eklem) |
| 36.10 | efekt | `b10p2_eklem_cit_1.mp3` | -13 dB (0.22) | +0.10 |  | Eğilme eklemi 2 |
| 36.60 | efekt | `b10_para_canta.mp3` | -4 dB (0.63) | -0.05 |  | Çanta Ece'nin önüne bırakılır |
| 37.30 | diyalog | `B_03.mp3` | +0 dB (1.00) | +0.10 |  | Y1 canavar: "Anlaşmamızın karşılığı olarak ödemen." (MÜZİKSİZ, kuru) |
| 40.20 | efekt | `b10p2_agir_adim.mp3` | -9 dB (0.35) | +0.25 |  | Depoya döner |
| 40.90 | efekt | `b10p2_agir_adim.mp3` | -12 dB (0.25) | +0.35 |  | Adım |
| 41.20 | efekt | `kapi_gicirti.mp3` | -14 dB (0.20) | +0.35 | lp 3000 | Kapı yavaşça kapanır |
| 42.20 | efekt | `b10p2_mandal_tik.mp3` | -6 dB (0.50) | +0.35 |  | Yumuşak mandal 'tık' |
| 42.60 | ortam | `b10_vizilti.mp3` | -18 dB (0.13) | +0.00 | off 42.6, dur 10.9, fi 0.005, rampa -18→-22 dB | Floresan durulur |
| 42.60 | muzik | `b10p2_sub_kabaran.mp3` | -9 dB (0.35) | +0.00 | off 1.0, dur 1.3, fo 0.05 | Ece döner, cesedi görür: sub kabarır, öğürmede kesilir |
| 43.90 | diyalog | `B_05.mp3` | +0 dB (1.00) | -0.10 |  | E1 Ece öğürür (3 öğürme) |
| 44.45 | efekt | `b10p2_diz.mp3` | -8 dB (0.40) | -0.10 |  | Diz çöker |
| 45.75 | efekt | `b10_kusma_dolgun.mp3` | -6 dB (0.50) | -0.20 |  | Kusma (kadraj dışı) |
| **9) Kanca A** | | | | | | |
| 47.00 | efekt | `b8y3_nefes_korku.mp3` | -8 dB (0.40) | -0.10 | dur 1.5, fo 0.2 | Ece'nin hıçkırığı |
| 47.20 | muzik | `b10p2_motif_bozuk.mp3` | -16 dB (0.16) | +0.00 | dur 2.4, fo 0.03 | Bozuk leitmotif; tırmalama dönünce ölü kesilir |
| 48.70 | efekt | `b8y3_nefes_korku.mp3` | -8 dB (0.40) | -0.10 | off 2.2, dur 1.6, fo 0.3 | Hıçkırık 2 |
| 49.60 | ortam | `b8_market_gece.mp3` | -13 dB (0.22) | +0.00 | off 49.6, dur 3.9, fo 0.3, rampa -13→-19 dB | Tırmalama dönerken ortam çekilir |
| 49.60 | efekt | `b10p2_tirmalama_gelen.mp3` | -4 dB (0.63) | -0.40→+0.00 |  | Tırmalama geri gelir, tam Ece'nin üstünde DURUR (52,25) |
| 50.50 | efekt | `el_nefes_tutma.mp3` | -8 dB (0.40) | -0.10 |  | Ece nefesini tutar |
| 52.40 | efekt | `b10p2_ense_nefes_al.mp3` | -6 dB (0.50) | binaural 200°→165° |  | KANCA: saç teli düşerken tam ensede nefes |
| 53.05 | efekt | `b10p2_ense_dudak.mp3` | -12 dB (0.25) | binaural 170° | dur 0.1 | Dudak tıkı |
| 53.12 | efekt | `b10p2_ense_hece.mp3` | -9 dB (0.35) | binaural 165° | dur 0.3, fo 0.04 | Tek fısıltı hecesi; 53,5'te KESME |
| 53.50 | — | — | — | — | | KESME (fısıltı hecesinin hemen ardından) |

## Ensede gezen sesler (Elif'in hayaleti, binaural) · 30 Kasım 2026 eki
Kullanıcı isteği (genel yönetmen aktardı): "o ensede gezen sesler". Hepsi **ücretsiz**: `tools/ses_kutuphanesi.py` → `e_b10p2_ense`. Fısıltılar Elif'in kendi repliği B_01'den (bizim ElevenLabs üretimimiz) LPC ile fısıltıya çevrilip ters ve kırpık hecelere bölündü. Whisper hiçbir sözcük çıkaramadı, yani anlaşılmaz. **ElevenLabs kredisi harcanmadı.**
- Kaynaklar (mono): `b10p2_ense_fisilti_1` (1,6 sn), `b10p2_ense_fisilti_2` (3,0 sn), `b10p2_ense_hece` (0,3 sn), `b10p2_ense_nefes_al` (0,9 sn), `b10p2_ense_nefes_ver` (1,3 sn, titrek), `b10p2_ense_dudak` (3 ıslak tık).
- Konum `tools/b10p2_miks.py` içindeki `binaural()` ile verilir. Açı: 0° ön, 90° sağ, 180° tam arka, 270° sol.
  - ITD: uzak kulağa 0,5 ms'ye kadar gecikme.
  - Uzak kulakta baş gölgesi: 2,5 kHz alçak geçiren, −6 dB.
  - Arkadan gelme hissi: iki kulakta 4,5 kHz üstü kısma.
  - Kulaklıkta kafanın arkasında dolaşır. Hoparlörde/mono'da faz sorunu ölçülmedi: mono toplam L ve R ile aynı seviyede kalıyor. Orada yakın, kuru fısıltı olarak duyulur.
- **Binaural yalnız ön-mikste (`b10p2_kok`, `b10p2_tam_ref`) var.** Motor bu konumu veremez; olaylar tek tek JSON'a yazılacaksa kök kullanılmalı.

| sn | dosya | seviye | konum | an |
|---|---|---|---|---|
| 2,48-2,80 | `b10p2_ense_nefes_al` | 0 dB | 150°→175° (sağ arka → tam arka) | Işık sönükken ensede nefes; jump scare sting'i keser |
| 3,05-3,90 | `b10p2_ense_fisilti_1` | +2 dB | 250°→180°→120° (sol arkadan sağ arkaya) | Ece'nin eli kolda; Elif'in tiz çığlığı fısıltıyı keser |
| 6,20-8,90 | `b10p2_ense_fisilti_2` | 0 dB | 250°→180°→110°→160° (dolaşır) | Isırık ifşası; gözler kilitlenince (9,00) birden susar |
| 7,60 | `b10p2_ense_dudak` | −4 dB | 170°→190° | Kulak dibinde dudak/dil şıpırtısı |
| 11,05-12,35 | `b10p2_ense_nefes_ver` | −2 dB | 120°→200° | Elif yavaşça soluk verir, ardından Mert'i iter |
| 52,40-53,30 | `b10p2_ense_nefes_al` | −6 dB | 200°→165° | Kanca: saç teli düşerken tam ensede nefes |
| 53,05 | `b10p2_ense_dudak` | −12 dB | 170° | Dudak tıkı |
| 53,12-53,42 | `b10p2_ense_hece` | −9 dB | 165° | Tek fısıltı hecesi; 53,50'de kesme |

Ön-miks sonrası ölçüm: `b10p2_tam_ref` −14,2 LUFS, tepe −1,9 dBTP.

## Reverb / uzam notları
- Market içi: kısa, sert fayans yankısı (efektlerde gömülü, 0,3-0,8 sn). Depo içi (ağız, göz kümesi, canavar nefesi): daha karanlık ve uzun (1,0-1,6 sn, tiz sönümlü). Elif'in tiz çığlığı: 1,6 sn depo yankısı.
- Tavan arkası sesleri (tırmalama, tavan dalgası): mesafeye göre alçak geçiren 3,5 kHz → 0,7 kHz ve seviye düşüşü.
- Ceset "güm": 500 Hz alçak geçiren, karanlık 1,2 sn yankı (şok altında, kulak çınlarken duyulan ses).
- Y1 ve kanca son saniye: yankı ekleme yok, kuru ve yakın.
- Ensede sesler: tamamen kuru, çok yakın (yakın mikrofon); konum yalnız binaural işlemle verilir.

## Görüntüyle mutlaka çakışması gereken anlar (görüntü yönetmenine)
2,40 ışık söner · 2,80 Elif tavan köşesinde · 3,90 çığlık · 5,90 çene düşer · 9,00 gözler kilitlenir · 12,00 Mert atılır / kapı açılır · 13,00 ısırma · 14,60 gölgede kopma · 15,00 kan yüze · 17,55 "güm" (görülmez, Ece irkilir) · 20,00 canavar açılmaya başlar · 22,20 baş floresana çarpar (lamba sallanması 22,3-42,6, sarkaç 1,6 sn) · 23,00 cesede basış · 26,30 boğazdan yakalama · 27,30 / 28,45 / 29,60 kalp atışları (altın ışık) · 30,30 gözler kalbe döner · 30,90 kaçış · 36,60 çanta yere · 42,20 mandal · 43,90 öğürme · 49,60-52,25 tırmalama · 53,50 kesme.

## Kullanıcıya bildirilecek ses doğaçlamaları
1. Stop-motion yaklaşmada ses de takılır: her takılmada ortam ve drone 70 ms kesilir, ardından tok darbe ve floresan pırpırı gelir.
2. Işık söndüğünde (2,42-2,80) floresan vızıltısı da susar, neredeyse mutlak sessizlik olur; ışık röle "tık-tık"ıyla geri gelir.
3. Ece'nin eli kolu ilk bastırdığında başlayan gıcırtı (3,55) Elif'in çığlığıyla yarıda kalır.
4. Isırmanın son karesinde Mert'in son insan nefesi duyulur, canavarın ağzının içinden boğuk (13,80).
5. Kan sıçraması son sestir: 15,05'te ortam ve müzik ölü kesilir, yalnız kulak çınlaması, uzak vızıltı, tek damla kalır.
6. Mert'in çatlak saati üç kez tıklar, son saniyede takılıp yerinde titrer (tık-tık-tık).
7. Sallanan lambayla floresan vızıltısı da sağ-sol sallanır (sesle motive ışık hareketi).
8. Cesede basışta çok boğuk bir ıslaklık duyulur (−18 dB; görüntüde kan yok).
9. Altın kalbin son atışı canavarın avucunda boğulur (30,75).
10. Bozuk leitmotif: jenerik temanın ilk 5 notası, akordu kaymış çanla Ece'nin yalnızlığında çalar, tırmalama dönünce kesilir.
11. Kanca: tırmalama tam üstte durur, Ece nefesini tutar; saç teli düşerken tam ensesinde bir nefes, dudak tıkı ve tek fısıltı hecesi; hecenin hemen ardından kesme. Sting yok.
13. Ensede gezen sesler (yukarıdaki tablo): karanlıkta nefes, kol anında ve ısırık ifşasında dolaşan anlaşılmaz fısıltılar, kancada ensede nefes ve tek hece.
12. Opsiyon `B_01_bogaz`: Elif'in repliği boğazı sıkılmış gibi işlendi; metin ve zamanlama aynı.

## Dinleyip onaylanması gerekenler (ben dinleyemiyorum, yalnız ölçtüm)
- Sentetik efektlerin doğallığı, en çok boyun çıtırtısı, tırmalama, kalp "tum", metre açılması ve ağır adım. Yapay gelen olursa aşağıdaki ElevenLabs seçenekleri var.
- Kulak çınlaması (7 kHz, −25 dB): telefonda rahatsız etmeyecek ama duyulacak seviyede mi?
- Jump scare (2,80) ve ısırma (13,00) şiddeti. Isırma şu an en yüksek an; kısa vadeli ölçüm yaklaşık −9 dBFS RMS.
- B_01 mi, B_01_bogaz mı?
- Ensede seslerin kulaklıkta arkadan dolaşma hissi ve fısıltıların yeterince anlaşılmaz ama "insan" gelmesi (kulaklıkla dinlenmeli).

## ElevenLabs seçenekleri (KURU çalıştırma, kredi harcanmadı; yalnız sentez beğenilmezse)
| İsim | Tarif | Süre | Tahmini kredi |
|---|---|---|---|
| `b10p2_el_boyun` | close-up human neck bones cracking and popping as a head snaps around unnaturally fast, dry, horror | 1 sn | ≈17 |
| `b10p2_el_tirmalama` | long fingernails scratching and crawling on the other side of a ceiling above, muffled through plaster, moving away slowly, horror | 4 sn | ≈53 |
| `b10p2_el_kalp` | a living golden mechanical heart beating slowly, deep heavy thump with metallic bell-like ringing resonance, eerie | 2 sn | ≈29 |
Toplam ≈99 kredi (hesap1). Komut: `python3 tools/elevenlabs.py efekt "<tarif>" <isim> --sure N --onayla` (tek tek, kullanıcı onayıyla).

## Lisans
Bütün yeni sesler kendi sentezimiz ya da kendi ElevenLabs üretimlerimizin türevi. `kapi_gicirti` BigSoundBank CC0. Atıf gerektiren kaynak yok.
