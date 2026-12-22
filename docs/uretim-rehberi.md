# Üretim Rehberi — Dizi Stüdyosu

Bu belge, ekipteki herkesin (kullanıcı + 4 ajan) ortak başvuru kaynağıdır.
Yöntem ve izleyici-tutma ilkeleri için: `docs/arastirma.md`.

> **Kural:** Kullanıcı açıkça istemeden senaryo/hikâye/replik yazılmaz. Ajanlar fikir ve öneri sunar, ama bölüm metnini kullanıcı onaylamadan üretmez.

---

## 1. Üretim hattı (adım adım)

| # | Adım | Sorumlu | Çıktı |
|---|------|---------|-------|
| 1 | Fikir / tema / bölüm özeti | **Kullanıcı** (senarist yardımcısı öneri sunar) | Onaylı bölüm özeti |
| 2 | Senaryo taslağı | Kullanıcı ister → genel yönetmen yazar | `docs/senaryolar/<dizi>/<bolum>.md` |
| 3 | Senaryo incelemesi (çekişmeli, paralel) | **senarist-yardimcisi** (öneri) + **yapimci** (tempo/bütçe) + **izleyici-simulatoru** (puan) + **dizi-hafizasi** (tutarlılık) | Tek birleşik rapor, seçenekli |
| 4 | Çekim senaryosuna dönüştürme | **genel-yonetmen** | `dizi-studio/public/episodes/<id>.json` |
| 5 | Görsel plan (çekim ölçekleri, mekân, ışık, kostüm, yeni varlık ihtiyacı) | **goruntu-yonetmeni** | JSON'daki `shot`, `set`, `time`, `cast` alanları + gerekirse yeni karakter/mekân kodu |
| 6 | Ses planı (ses/duygu seçimi, müzik, ortam, efekt) | **ses-yonetmeni** | JSON'daki `emotion`, `music`, `ambience`, `sfx` alanları |
| 7 | Seslendirme | ses-yonetmeni | `tools/seslendir.py` → `public/voice/<id>/` |
| 8 | Ön izleme kareleri + kontrol | genel-yonetmen | `npx remotion still` kareleri |
| 9 | Render + ses normalizasyonu | genel-yonetmen | `bolumler/<id>.mp4` (+ Reels parçaları) |
| 10 | Yayın öncesi kontrol listesi | hepsi | `docs/arastirma.md` §10 |

---

## 2. Komutlar

```bash
# Ortam kurulumu (yeni oturumda bir kez; TTS modeli ~3 GB indirir)
bash dizi-studio/tools/kurulum.sh

cd dizi-studio
# Replikleri seslendir — ElevenLabs (önce kuru çalıştırma, onaydan sonra --onayla; kredi asla aşılmaz)
python3 tools/elevenlabs.py durum
python3 tools/elevenlabs.py seslendir public/episodes/<id>.json
python3 tools/elevenlabs.py seslendir public/episodes/<id>.json --butce 3000 --onayla
/opt/tts/venv/bin/python tools/ses_kontrol.py <id>
# Yedek / taslak ses (ücretsiz, yerel Chatterbox)
/opt/tts/venv/bin/python tools/seslendir.py public/episodes/<id>.json

# Ses kütüphanesine yeni ses ekledikten sonra yeniden üret
/opt/tts/venv/bin/python tools/ses_kutuphanesi.py

# Tek kare kontrol
npx remotion still <KompozisyonId> out/kare.png --frame=120 --scale=0.5

# Tam bölüm render + -14 LUFS normalizasyonu + Reels parçaları
bash tools/render.sh <KompozisyonId> <bolum-id>

# 30 sn'lik parça üretimi ve birleştirme (her sahne grubunun başında "partBreak": true)
bash tools/parca.sh <bolum-id> <parca-no>      # tek parça → bolumler/<id>-parcaN.mp4
bash tools/birlestir.sh <bolum-id>             # tüm parçalar → bolumler/<id>.mp4 (3 dk, -14 LUFS)

# Stüdyo (canlı önizleme)
npm run dev
```

---

## 3. Bölüm JSON formatı (`public/episodes/<id>.json`)

```jsonc
{
  "series": "dizi-kisa-adi",
  "seriesTitle": "Dizinin Adı",
  "episode": "kisa-b1",          // dosya adıyla aynı
  "episodeNo": 1,
  "title": "Bölüm başlığı",
  "endCard": { "text": "Devamı yarın · Takip et", "sub": "opsiyonel alt satır" },
  "scenes": [
    {
      "id": "s1",                 // benzersiz; replik id'leri buradan türetilir (s1_01, s1_02…)
      "set": "salon",             // §4 mekân listesi
      "time": "gece",             // gunduz | aksam | gece
      "rain": true,
      "title": "Salon",
      "look": "normal",           // normal | flashback | soguk | sicak
      "transition": "kesme",      // kesme | kararma | whoosh | flas (sahne başında)
      "partBreak": false,         // true: Reels parçası bu sahneden başlar
      "ambience": { "name": "ortam/yagmur", "volume": 0.3 },
      "music": { "name": "muzik/gerilim", "volume": 0.3 },   // yazılmazsa önceki müzik sürer; "yok" durdurur
      "cast": {                   // sahnedeki karakterlerin başlangıç durumu
        "zeynep": { "mark": "orta", "emotion": "uzgun", "lookAt": "kemal" }
      },
      "beats": [ /* vuruşlar, sırayla */ ]
    }
  ]
}
```

### Vuruş (beat) türleri

| type | Alanlar | Açıklama |
|------|---------|----------|
| `line` | `who`, `text`, `emotion?`, `voiceover?`, `gapAfter?` | Replik. Süre = ses süresi + boşluk (vars. 0.3 sn). `voiceover: true` → iç ses (ağız oynamaz, italik altyazı) |
| `action` | `dur` (sn) | Sessiz aksiyon / tepki / bekleme |
| `yazi` | `text`, `sub?`, `dur` | Ekran yazısı ("15 YIL ÖNCE") |
| `mesaj` | `from`, `text`, `dur` | Telefon mesajı ekranı (bildirim sesi otomatik) |

Her vuruşta ortak alanlar:
- `shot`: `{ "type": "genis|orta|yakin|cok_yakin|iki|omuz|ust_aci", "on": "id", "with": "id", "move": "sabit|yaklas|uzaklas|sarsinti|kaydir", "angle": "duz|alt|ust" }`. Yazılmazsa konuşan kişiye orta çekim gelir.
- `cast`: karakter durum değişikliği. Kalıcıdır, sonraki vuruşlara taşınır. Alanlar: `mark`, `emotion`, `gesture`, `prop`, `body`, `lookAt`, `tears`, `pale`, `sweat`, `wet`, `flip`, `enter: sol|sag`, `exit: sol|sag`, `hidden`, `eyesClosed`. Bir karakterin `mark`'ı değişirse yürüyerek oraya gider.
- `sfx`: `[{ "name": "efekt/kapi_zili", "at": 0.2, "volume": 0.8 }]`
- `lightning: true` → şimşek (ışık + gök gürültüsü + sarsıntı)
- `door: "ac" | "kapat"` → `apartman_kapisi` mekânında kapı
- `fade: "giris" | "cikis"` → karadan açılma / karaya kararma

---

## 4. Varlık kataloğu

### Mekânlar (`set`) ve işaretler (`mark`)
| set | işaretler |
|-----|-----------|
| salon | sol, orta, sag, kanepe (oturur) |
| mutfak | sol, orta, sag |
| yatak_odasi | sol, orta, sag, yatak (oturur) |
| cocuk_odasi | sol, orta, sag |
| ofis | masa (oturur), sol, sag |
| hastane_odasi | sol, sag, yatak (oturur) |
| hastane_koridoru | sol, orta, sag |
| sokak | sol, orta, sag |
| kafe | sol, orta, sag, tezgah |
| sinif | ogretmen, sol, orta |
| mezarlik | sol, orta, sag |
| villa | sol, orta, sag, merdiven |
| karakol | masa (oturur), sol, sag |
| park | sol, orta, sag, bank (oturur) |
| apartman_kapisi | kapi (kapının dışında durur) |
| koridor | orta |
| merdiven | orta |

Yeni mekân: `dizi-studio/src/studio/sets/index.tsx` (+ eşyalar `sets/props.tsx`). Kontrol: `Mekanlar` kompozisyonu.

### Oyuncular (`dizi-studio/src/studio/cast.json`)
zeynep, kemal, nermin, emre, elif, hatice, riza, kaan, selin, murat, ayse, deniz, burak, ozan, defne, can, leyla, huseyin, melek, yusuf.
Kontrol: `Kadro` kompozisyonu. Yeni karakter eklemek için `cast.json`'a bir kayıt eklemek yeterli.
- saç: longStraight, longWavy, ponytail, bun, bob, curly, braids, shortMale, spiky, slick, buzz, balding, bald, hijab
- kıyafet: tshirt, sweater, shirt, suit, dress, cardigan, coat, hoodie, school, apron, labcoat, police, tracksuit
- yaş: child, teen, adult, old · yapı: slim, normal, heavy · ekstra: glasses, earrings, facialHair (mustache, beard, stubble, goatee), mole

### Duygular (`emotion`)
notr, mutlu, gulen, uzgun, agliyor, ofkeli, korkmus, saskin, sok, supheli, utangac, alayci, dusunceli, yorgun, soguk, kararli, igrenmis.
Kontrol: `Duygular` kompozisyonu.

### Jestler (`gesture`)
rest, elBelde, kollarBagli, isaret, elSalla, eliYuzunde, eliKalbinde, omuzSilk, yumruk, dusunme, telefon, tutuyor, ellerAcik, ellerYuzde, durDur.
Kontrol: `Jestler` kompozisyonu.

### 7/24 B5 eklemeleri (hepsi isteğe bağlı; eski bölümleri değiştirmez)
- **Kadro:** `sabri_sahte` (Sabri ile aynı görünüş, aynı ses eşlemesi).
- **Duygular:** `sahteGulus` (ağız sırıtır, gözler gülmez), `zorGulumse` (korkudan zoraki sırıtış).
- **Jestler:** `cagir` ("gel" diye el sallama, sol kol), `ellerKenetli` (eller göğüste kenetli).
- **Karakter durumu (`cast`):**
  - `kirpmaz` (göz kırpmaz)
  - `mumParlak` 0..1 (yüzde mum/maske parlaklığı)
  - `yagmur` 0..1 (ıslak baş, damlayan su, koyu omuzlar)
  - `kahkaha` 0..1 (omuz/baş sarsıntısı)
  - `hik: <sn>` (nefes çekme, tek sefer)
  - `onde` (bankonun/ön planın önünde çizilir)
  - `bakSira: [{at, x, y?, yaw?}]` (vuruş içinde hızlı baş çevirmeler)
- **Replik:** `sure` (ses yokken tahmini süre; konuşanın ağzı taslak oynar).
- **Sahne:** `bgBlur` (arka plan bulanıklığı, px).
- **Eklemeler (`insert` / `ekle`, `engine/Inserts11.tsx`):**
  - `omuz_el` (text: kayma, irkilme anı, dönüş anı)
  - `donusum_yuz`, `donusum_govde`, `bocek_dev`, `bocek_yakin` (text[0]: zaman kayması)
  - `ece_yakin` (text: duygu1, duygu2, geçiş sn, bakışX, solgunluk, ek: `hik<sn>` | `ter` | `goz`)
  - Saydam ön plan katmanları: `ece_sirt` (text[0]: baş açısı), `sabri_omuz`, `bocek_golge`
- **7/24 B7 elle kurgulanmış sahne `b7_banyo` (`engine/Inserts16.tsx`; görünüm `view`: kapı | `ayna` | `salon` | `antre`):**
  - Işık: `gece: true` → tavan lambası anahtar ışık (sıcak), soğuk gölgeler (multiply), kapı/pencere sızıntıları, sıcak tepe-soğuk taban renk; `golgeK`, `renkK` ayarı.
  - Kollar: karakterde `onKol: true` → el gövdeye yakınsa dirsek HER ZAMAN aşağıda, gövdenin yanında (kısaltılmış üst kol; V/U kol yok); uzak hedefte `dogalKol` IK.
  - Karakter alanları (ek): `jest` [[t, Gesture]], `ter` [[t0,t1]], `solgun`, `kulak` [[t, 0..1]] (kızaran kulak), `cepDeste` [[t, 0|1]] (hırka cebinde deste), `kafada` [[t, eşya]] (başa düşen eşya).
  - Eşyalar (`tutL/tutR`, `ucan`): `deste`, `para`, `corap`, `gomlek`, `kot`, `pijama`, `pantolon`, `tabak`, `zeytin`, `parmak` (anten), `isaret` (dik işaret parmağı), `iki` (iki parmak).
  - Sahne alanları (ek): `eceKirp` [[t0,t1,x1,y1,x2,y2]] (Ece kapı boşluğuna kırpılır: kapının arkasında), `golge` (koridorda yaklaşan gölge), `pervazEl` (pervazı kavrayan parmaklar), `bocek` {yol, t0, ez, s} (küçük hamamböceği; ezildikten sonra anten seğirir), `ek` [{k, tx, a, b, f}] (vuruşun İÇİNDE tam ekran yakın ek: herhangi bir 11/14/15/17 eki ya da iç içe `b7_banyo`; `f` = CSS filtresi, ör. sepya hayal), `flas`, `aynala` (ayna yansıması yatay ters), `musEl` + `musElAra` (aynada gerçek el musluğu kapatır), `sahanlik` (antre otomatik ışığı), `kapiAlti` (kapalı kapının altından ışık), `kanatOnde` (sayı: o andan sonra kanat önde), `tabak1`/`tabak2`/`zeytinAl` (sofra).
  - Setler: `sets/banyo724.tsx` (kapı görünümü x −400..1580 uzatıldı, gece pencere), `sets/ev724.tsx` (salon, antre).
- **B7 yakın ekleri (`engine/Inserts17.tsx`):** `b7_ez` (alçak zemin: böcek koşar, Ece'nin ayağı havaya, terlik iner; text[0] JSON {ez}), `b7_bant` (destenin bandı çevrilir, kırmızı "7/24 MARKET" damgası).
- **Efekt kırpma:** vuruş `sfx` öğesinde `kirp` (baştan atlanan sn) ve `sure` (en uzun sn).
- **Kontrol aracı:** `node tools/kareler.mjs <bölüm> <parça> <çıktı.png> <sn...> [--yeniden] [--olcek=0.25] [--sutun=8]` (tek paketle çok kare + şerit; kod değişince `--yeniden`). Üreticiler: `tools/b7v3p1.py`, `b7v3p2.py`, `b7v3p3.py` (ortak: `b7v3_ortak.py`).
- **7/24 B8 elle kurgulanmış sahne `b8_market` (`engine/Inserts18.tsx`; üretici `tools/b8p1.py`; kontrol kompozisyonu `B8Kare`):**
  - Tek sahne zaman çizelgesi; görünüm vuruştan bağımsız `kurgu` [[t, görünüm]] ile seçilir (sert kesme vuruş ortasında olabilir). Görünüm başına kamera `cam {görünüm: [[t,cx,cy,z]]}`, titreme `titre {görünüm: px}`, karakterler `kar {görünüm: {ece, sabri}}` (Inserts16 `karakter()` alanları).
  - Görünümler: `dis` (karşı kaldırımdan cephe; Ece vitrin ışığına karşı siluet + kaldırımda gölge), `kapi` (market724 kapı; `disarida` aralığında Ece camın ardında, kanat camı/çerçeve önde), `tezgah` (Sabri'nin tarafından ters açı; gövde tezgâhın arkasında, kollar/eller tezgâhın üstünde; masa lambası, bulmacalı gazete `gazeteTz`, ters duran kâğıt `kagitTz`), `kasa` (market724 kasa + masa lambası, gazete `gazete`, fiş bloğu `blok`; kollar banko üstüne kırpılır), `kagit` (tezgâhın üstünden sipariş fişi; Sabri'nin SOL eli sağ üstten girer).
  - Canlı çizim: `cizim` [{w, p:[[t,x,y],…]}] zamanlı mürekkep (kâğıt koordinatı), `uc` [[t,x,y,h]] kalem ucu (h = kalkıklık; el gölgesi buna göre ayrılır), `bas` [{t0,t1,x,y,r}] mürekkep noktası/lekesi, `elAra`.
  - Işık: `flor` [[t,v]] floresan şiddeti (multiply kararma), `cizir` [[t0,t1]] floresan titremesi, `lamba` [[t,v]] sıcak masa lambası (kasada yüze alttan dolgu + üst arka plan kararır; kâğıtta sol üstten sıcak havuz), `lambaCizir`.
  - Karakter alanları (Inserts16'ya eklendi, opt-in): `yutkun` [[t,v]], `nefes` [[t,v]] (rig `breath`). Yeni eşya: `kalem` (tükenmez, elde).
  - Set: `sets/market724dis.tsx` (`Market724DisBG`, `Market724DisZemin`, `disP` izdüşümü): gece cephe, ışıklı tabela (7/24 harfleri ara ara cızırdar, pervaneler), üst katlar (TV mavisi, çamaşır), vitrin içi, otomatik kapı + sensör LED'i, komşu kepenk/apartman, kaldırım, ıslak asfalt, hafif çisenti. `sets/market724.tsx`: opt-in `yagmur` (camın ardındaki sokakta yağmur yoğunluğu; 0 = yok).
  - Süreklilik: Sabri SOLAK (kalem sol elinde; kâğıtta el sağ üstten gelir, lamba yazan elin karşısında).
  - **B8 P2 eklemeleri (üretici `tools/b8p2.py`):** görünüm `nah` (el yakın planı: hardal kazaklı göğüs önünde iki el); `kasa` görünümünde Ece ÖNDE çizilebilir (`kar.kasa.ece`, yalnız `eceKasaAra` [[t0,t1]] aralıklarında; iki çekim ve 4. duvar), `odak` [[t,v]] (arka plan + Sabri bulanır/kararır, Ece keskin kalır), `kalemMasa` [[t,x,düşüş]] (tezgâha düşen kalem).
  - **NAH işareti** (`engine/nahEl.tsx`, `NahEller`, `nahGeo`): `nahA` [[t,a]] adım (0-1 sağ el açık parmaklar aşağı / 1-2 sol avuç parmakları kapatır / 2-3 yumruk ileri, sol el bileği kavrar; ŞAK a=3), `nahYer {görünüm: [[t,x,y,s]]}`, `nahIleri` / `nahIleriIns` (yumruğun seyirciye büyümesi), `darbe` [[t,v]] (ışınlar + titreme). Kasa görünümünde Ece'nin rig kolları ellerin bileklerine otomatik bağlanır. Yumruk önden: başparmak ucu işaret ile orta parmağın arasından çıkar.
  - **Rig (opt-in):** `taklit` 0..1 (Pose; karakter alanı `taklit`): gözler şaşı, kaşlar ters, burun kıvrık (kırışık + kalkık kanatlar), dudak çarpık (konuşurken de). Karakter alanı `omuzDus` (rig `omuzDus`; eksi değer omuz silkme). Eşya `basparmakArka` (omzun üstünden arkayı gösteren başparmak).
  - **B9 P2 eklemeleri (üretici `tools/b9_p2.py`):** görünüm `tv` (duvar TV'si yakın plan, `engine/tv724.tsx` `TvEkran`: uydurma kanal GECE HATTI, spiker rig'i `kar.tv.spiker` + dudak senkronu, SON DAKİKA bantları, kayan yazı, özgün Sarıyer haritası, termal kamera görüntüsü); akış `tvYayin` {jen, sp, term:[t0,t1]} (yan görünümde duvardaki küçük TV aynı akışı gösterir, ışığı duvara vurur; `sets/market724yan.tsx` `YAN_TV`); `levhaDy` [[t,m]] levha kapı yüzeyinden düşer, yere inince kapıya yaslanır; `kapiAlt` 4-6. alanlar: pati gölgesi merkez/genişlik + ayak gölgesi opaklığı (`kapiAltGolge`); `karart` [[t,v]]. Karakter alanları: `yerOtur` [[t,v]] (yere oturma, IK omuz buna göre iner), `esyaAci` [[t,a]]; yeni eşyalar `su`, `suAcik`, `suYarim`, `kapak`. FPS (`b8_fps`, Inserts19): `aslan` [[t,x,z,faz,hız,bak,görünür,yön]] dişi aslan (`engine/aslan724.tsx` `Aslan`, `aslanGoz`; yürüme döngüsü, kameraya bakış + göz yansıması, `mod="termal"`), reyon uçlarının arkasında kalınca raflar örter; karakter alanı `hale` [[t,r,op]] (yüz çevresi ışık + saç parıltısı). Sürüm 2: `tvYayin.kapat` (TV kapanır: çizgiye çöker, kararır, duvar ışığı söner), `kanatTit` [[t,px]] (kapı kanadı titremesi), eşya `kumanda`; motor: sfx `zarf` [[sn,kazanç]] (müzik yükselişi/kısılması), sahne `ambience.zarf` [[sahne sn,kazanç]] (ortamı kısıp açma).
- **Dev hamamböceği:** `engine/bocek.tsx` (`DevBocek`, `BocekKafa`, `Bacak`, `Anten`). Kontrol kompozisyonu: `Bocek`. Örnekler: `B5OrnekYuz`, `B5OrnekGovde`, `B5OrnekOmuz`, `B5OrnekDev`, `B5OrnekYakin`.

### 7/24 B10 eklemeleri (opt-in; eski bölümleri değiştirmez)
- Rig: `pose.hayalet {goz, sac, ten, dudak, kolye, yuz}` (Eye `kara`: bebek irisi yutar, siyah göz akına sızar; çürüme lekeleri, boyun damarları, çatlak dudak, paslanan kolye, yukarı süzülen saç). Inserts16 `karakter` alanı `hayalet: [[t, göz, saç, ten, dudak, kolye, yüzenSaç, elbise]]` renkleri de karıştırır (`renkKar`).
- Güvercin (`engine/guvercin724.tsx`, görünüş aynı): `kanat`/`kanatAci` (açık kanat, çırpma), `kafaYat`, `don`, `sark` (sarkan bacak), `ez`, `arkadan` (kuyruk, topuk/taban), `yaw`, `elTit`; pozlar `arka`, `tutun`, `boyun`, `tada`, `parasut`, `savrul`.
- `engine/b10p1.tsx` (b8_market katmanları): `guv*` (yan: dünya metresi; kapi: ekran px), `ucan` (eşya yolu + titreşim), `stand`, `serp`, `tuy`/`tuyKapi`, `pul`, `eceBacak`/`eceGizle`, görünüm `ayak` (`ayakHal`, `ayakkabiDus`, `notKalk`). Inserts18: `grade` [t, doyma, parlaklık, kontrast], `ton` [t, r, g, b, op], `kadinRim` (soğuk kenar ışığı), `odak` + `odakKirp` (sığ alan derinliği: Elif keskin, çevre bulanık).
- Örnek üretici: `tools/b10_p1.py` (+ `tools/b10_p1_ses.py`: ücretsiz sentez efektleri `efekt/b10_*`).

### 7/24 B13 eklemeleri (görüntü yönetmeni incelemesi, 2 Aralık 2026; opt-in, eski bölümleri değiştirmez)
- **Market içi = yan dünyası** (`b8_market` görünüm `yan`, `sets/market724yan.tsx`): `kar.yan` içine `ece`/`mert`/`kadin` dışında **serbest karakter** eklenebilir (`anne`, `berkay`...: `id` + `yerW`; `gor`/`bit` görünürlük; derinliğe göre sıralanır, X > 5,4 olan giriş camından görünür). `gizle` [[t0,t1]] (kameranın arkasında kalan kişi). `depoIcKara` [[t,v]] depo içi zifiri karanlık (kanat görünür kalır; eski `depoKara` kanadı da örter). `sabriEsya`: 1 tezgâhın sağ ucunda Sabri'nin katlı hırkası + yarım çay bardağı (`SabriEsya`).
- **Cüce (`cuceler`, `engine/b10p3.tsx`):** `kol` [[t,"poz"]] (yan, yukari, sus, uzan, mektup, parmak; 0,22 sn yumuşak geçiş, ara pozlardan geçmez), `yon` [[t,±1]] (bakış yönü), `karanlik`: 1 (depodan çıkarken aydınlanır), `bit` (kaybolma anı).
- **`b13_wc`:** kamera artık **dekor tuvalinin (1080×1920) dışını göstermez** (`kadrajSinir`; titreme/sarsıntı payı dahil; `serbest[view]` ile kapanır). `mektup13`: 60 px el yazısı, okunan satır koyu kalır, satır soldan sağa yazılır; `imzaParmak` [[t,v]], `mTitrek` [[t0,t1]] (floresan titremesi), `burus` [[t0,t1]]. `salon13` `fotoTers` (vesikalık yüzüstü). `marketDis13` `disFlor` [[t,v]] (tabela/vitrin titrer).
- **Karakter (`Inserts16` `karakter`):** `elEgil`: el hedefleri gövde eğimiyle (`egil`) döner (eğilen kişinin eli yanağında kalır; `hareket.karakter()` varsayılan açar).
- **`tools/hareket.py`:** `yan_cek` (karakteri film ölçeğinde çeken gerçek kamera), `yan_kes`/`yan_it`, `yan_yuru` (dünya yürüyüşü, adım hızı), `yan_proj`/`yan_boy` (izdüşüm), `yan_el_hedef` (iki karakter arası el teması: bilek tutma, el tutma, saç düzeltme), `OLCEK_RIG` (boy/genis_orta/orta/yakin/cok_yakin).

### Kırmızı Düğme eklemeleri (`kd_*`; hepsi isteğe bağlı, eski bölümleri değiştirmez)
- **Kadro:** `kd_gobek`, `kd_kurye` (kasklı), `kd_kurye_kasksiz`, `kd_influencer`, `kd_maskeli`; 4. kişi seçenekleri `kd_dorduncu_teyze`, `kd_dorduncu_uykucu`, `kd_dorduncu_sporcu`; beyaz oda (kendi kıyafetleri, imza detaylar): `kd_gobek_oda`, `kd_kurye_oda`, `kd_influencer_oda`.
- **Saç:** `daginik`, `perdeli` (uç rengi `hair.uc`), `yagli`, `perma`. **Kıyafet:** `atlet`, `kurye`, `tulum`, `oversize`, `pijama`.
- **Vücut ve yüz (opt-in):** `kilo` 0..1 (geniş yüz + gıdı, kalın boyun/kol/bacak), `boy`, `omuzEn` (silüet ayrımı), `sakalNokta`, `gozAlti`, `kil`, `leke`, `kirinti`, `tekTerlik`, `tavsanTerlik`, `uykuMaskesi`, `terBandi`, `belCantasi`, `gozlukZinciri`, `dugmeRenk`, `kaskIzi`, `kulaklikKablo`, `tirnak`, `kalpToka`. Stil denemesi: `basOlcek`, `gozStili: "kd"`, `yanakIsaret`, `agizOlcek`, `rozet`.
- **Diğer Look alanları (`rig/dugme.tsx`):** `gobek` 0..1, `gobekAcik`, `terlik`, `serit` (eşofman şeridi), `kask {renk, serit, vizorAcik}`, `sirtCanta {renk, kenar}`, `karMaske`, `eldiven`, `makyaj {ruj, far, eyeliner, isilti}`, `halka`, `toka`, `saat`, `kulaklik`, `bagcik`, `kirisik`, `baski` ("vinn" | "blob" | "cep"), `sivali`.
- **Jest:** `gobekKasi`, `slime`, `telefonYatay` (iki elle yatay telefon; prop `telefon_yatay` ile, telefon iki elin arasına çizilir). **Eşya:** `slime`, `telefon_arka` (dikey, arkası kameraya), `telefon_yatay`, `tesbih`, `kolonya`. **Poz:** `kaskYansima` (vizörde kayan yansıma, px).
- **Mekânlar:** `kd_beyaz_oda` (`sets/beyazoda.tsx`, perspektif izdüşümlü oda motoru: `BeyazOda`, `Dugme`, `Bolme`, `Nesne`, `Mizrak`, `petekBul`), `kd_ev`, `kd_market_onu`, `kd_cadde_takip`, `kd_cadde_kavsak`, `kd_yayin` (`sets/dugme.tsx`; araçlar `KacirmaVan`, `KuryeMotor`; arayüz `YayinArayuz`). Not: bölüm JSON'u şimdilik `SetName3D` listesini kullanıyor; bu mekânlarla bölüm çekilecekse motor tipine eklenmeli.
- **Kontrol kompozisyonları:** `KDKadro`, `KDMekanlar`, `KDLogo`, `KDStil` (stil denemesi; filtreler `sheets/KdStil.tsx` → `KdStilFiltreleri`) (Kirmizi-Dugme klasörü). Taslak (henüz denetlenmedi): `KDDugmeOrnek`, `KDKanca`.
- **Yazı tipi:** logo için Baloo 2 ExtraBold (`public/fonts/baloo-2-*`, OFL).
- **Yeni çizim dili (eski rig yerine; `src/studio/kd/`):** `cizim.tsx` (`egri`, `serit`, `Hacim`: fırça kontur + ışığa göre gölge/kenar ışığı), `kukla.tsx` (1 m = 780 birim; `uzuv` tek parça kol/bacak, `kemik` iki kemikli eklem, `yerlestir`: 2B çizimi 3B odaya "dik" (yan profil/ayakta, dikey eksen ekranda dik) ya da "zemin" (tepeden, en az %50 dikey sıkışma) olarak yerleştirir, `cap` = afin çapası, yakın planda yüze verilir; `lwOlcek` çizgi kalınlığını ölçeğe göre dengeler; `Agiz`, `agizDurum` (sesli harf dizisinden yaklaşık ağız), `kirp`, `salin`, `sars`). Beyaz oda kuklaları: `OdaGobekli` (yerde sırtüstü, yan profil; `GobekPoz`: kalk, basEg, nefes, kolOn/kolArka, dizOn/dizArka, kasi, bilek, goz, sik, kas, agiz, kirinti, ter), `OdaInfluencer` (yerde sırtüstü, tepeden; saç ombre yelpaze; `InfPoz`: goz, sik, kas, kasIc, agiz, gul, basDon, basKalk, bak, eller), `OdaKurye` (`KuryeYatan` yan profil, `KuryeComel` 3/4 önden çömelmiş; `KuryePoz`), `OdaTeyze` (yan yatmış, yüzü kameraya, çantasına sarılı; `kalk` ile dirseğinde doğrulur; `TeyzePoz`). `BeyazOda`'ya `cizimler` alanı eklendi (derinliğe göre sıralanan dış çizimler).
- **B1 parça 2 açılışı:** kompozisyon `KDP2Acilis` (`kd/P2Acilis.tsx`, 680 kare, sessiz): güvenlik kamerası kaydı (balıkgözü yer değiştirme haritası `kd/balikgozu.ts`, 15 fps takılma, REC/tarih-saat/KAM 04 + köşede etiketsiz artan sayı; `kayit` prop'u ile parametreli) → parazitli geçiş → A3-A9. Çıktı `ornekler/kd-b1-p2-acilis.mp4`, kontrol `ornekler/kd-b1-p2-acilis-kareler.png`.
- **B1 parça 2 devamı:** kompozisyon `KDP2Devam` (`kd/P2Devam.tsx`, 680 kare, sessiz, tekli çekimler). Yeni poz alanları: `InfPoz.ayakta/savun/yanda/adim/adimG/basYukari/yas`, `TeyzeAyakta` (+ `TeyzePoz.bak/canta`), `GobekPoz.bilekArka/elArkaUstte` (oturma: `kalk` 38-50), `KuryePoz.belTut/aci/bakY/kalk/bacakBuk`. Ses zarfları `kd/p2bSes.ts`.

### Kamera dili (6 Aralık 2026; `engine/kamera.tsx`, opt-in) — KURAL DEĞİL, ARAÇ KUTUSU
Kullanıcı: "tek tipe gitmesin, kesin kurallar olmasın; o an daha iyi bir çekim yolu varsa doğaçlama". Elle yazılan anahtarlar her zaman serbest.
- Anahtar: `[t, cx, cy, z, roll?, yumuşatma?]` ya da `{t, kisi, olcek, yer?, bakis?, dx?, dy?, zOran?, roll?, ease?}` (kadrajı motor hesaplar). b12'de `p.kamera2[view]`, el kamerası şiddeti `p.elde[view]` ([t, 0..1]).
- Yumuşatmalar (`KAMERA_EASE`): film (varsayılan), hizlan, yavasla (irkilme/tepki), savur (whip), yay (steadicam oturması), sabit, kes. Yakınlık logaritmik karışır.
- `elKamerasi(t, siddet)`: tekrarsız omuz kamerası (0.2 sakin, 0.6 gergin, 1 panik).
- `kadraj()`: dikey 9:16'ya ayarlı ölçekler EYP, YP, OYP, BP, DP, GP, UGP, CGP; görünen kısım ekranın ~%45'i, tepe boşluğu, üçte bir/bakış boşluğu. Öneridir.
- `HAREKET`: sabit, itme, cekme, kayma, vinc, savurma, takip, yorunge (anahtar üretir).
- `<Katman derinlik>`: çok katmanlı derinlik (duvar ~1.7, ön plan ~0.8). Sahne kodunda arka/ön katmanlar sarılır; `KameraCtx` sağlanmalı.
- Örnek: `public/episodes/724-12-p4-kamera.json` (masa: DP açılış → BP itme → alarmda irkilen yukarı kayma → çıkışta gecikmeli takip).

### Görüntü kalitesi katmanı (6 Aralık 2026; opt-in, eski bölümleri değiştirmez)
Insert parametresine `"kalite": {"hareket": 6, "parlama": 0.6, "derinlik": 3}` (şimdilik `b12_acil`; yeni sahnelerde `KaliteSar` + `Parlama` + `Derinlik` sarmalayıcıları kullanılır, `engine/kalite.tsx`).
- Bükülen kol (mesh mantığı) denendi, kullanıcı REDDETTİ (6 Aralık 2026: eski çizim daha iyi; ön kol küt, kıvrım çizgisi çizik gibi). Tekrar önerme.
- `hareket`: kamera hareket bulanıklığı (`@remotion/motion-blur`, CSS, GPU gerekmez), değer = örnek sayısı. Render süresi × örnek sayısı.
- `parlama`: ışık parlaması (bloom): yalnız ~%68 üstü parlak pikseller eşiklenip bulanık "screen" katmanı olarak eklenir. Işık kaynağı olan sahnelerde (lamba, neon, pencere) görünür; düz loş sahnede etkisi az. Render ×2.
- `derinlik`: odak dışı arka plan katmanı bulanıklığı (px). Hikâye için okunması gereken yazılar (ör. alarm paneli) okunur kalmalı: 3 px üstüne çıkma.
- Canlılık yöntemi: `.claude/skills/rossark-motion-skill` (MIT; tek saat, gecikmeli takip, durmayan nefes/göz, pozdan poza akış). Motorda karşılığı `engine/canli.tsx`.
- Ses efekti: Earshot (MIT, kodla üretim, çıktı serbest): `/opt/earshot/bin/earshot make "<ses>" -o x.wav`, katalog `earshot sounds`; kurulum `tools/kurulum.sh`. ElevenLabs efektinden önce dene.

### Genel 3D + 2D araçlar (B15 görüntü yönetmeni, 7 Aralık 2026; bölümden bağımsız, opt-in)
B15'te (`engine/fps16.tsx`, kind `b16_br`) yazılan parçalar genel modüllere ayrıldı; yeni sahneler bunları kullanır, bölüme özel olan yalnız çekim zaman çizelgesi/JSON'dur (örnek üreteç `tools/b16.py`).
- `engine/fps3d/Karakter3D.tsx` → `<Karakter3D k W H t f fps t0 id w q />`: cast.json'daki HER karakteri (2D rig) 3D sahneye oturtur. `w=[x,z]` ayağın dünya noktası; ölçek izdüşümden (`size = (ayak.y − tepe.y)/0.8226`). `lambalar` içinden ayağa en yakın lamba anahtar ışığı olur (yoksa `brLambalar()`); `hazir` ışık ayarı (`BR_KARAKTER_ISIK`), `isik` ile ezilir; `pratik={guc, renk, ofset}` el/yüz önündeki pratik ışık (telefon ekranı) kenar2 olarak; `pus={renk,k}` uzaklığa göre pus, uzak plan bulanıklığı otomatik; `ekle({ayak,size})` gövdeyle ön katman arasına eşya (kemerdeki fener); `golge` DusenGolge ayarı. `dunyaOlcek()` kadraj/eşya hesabı için. q anahtarları `Inserts16 karakter()` ile aynı (diz, yuru, bak, elL/elR, tutR, konus…); `yer` verilmez.
- `engine/telefon2d.tsx` → `<Telefon2D ekran t ad saat …/>` özgün arayüzlü telefon (gelen/acik/tus/bitti/sonuk; kaydırma, hoparlör, kırmızı tuş, tuş takımı, sayaç). `<YerdekiTelefon P W H x z rot …/>` 3D zeminde yatan telefon (homografi `dortgen()` + temas gölgesi), `yerDortgen()` köşeler.
- `engine/el2d.tsx` → `<TutanEl R bp arka/>` telefonu tutan POV sağ el (iki kez çizilir: `arka` telefondan önce, `arka={false}` sonra), `<AcikAvuc c s sur t tane/>` açık avuç (yapışık tane sayısı), `Bogum/zincir/Parmak` yapı taşları.
- `engine/kum.tsx` → `<KumCozulme R dt yer sure>{nesne}</KumCozulme>` her dikdörtgen nesneyi köşeden kuma çevirir (testere kenarlı cephe + hareket bulanıklıklı düşen taneler + zeminde yığılıp emilen kum); `KumAkisi` yalnız taneler; `kumCozulmeIsik(dt, isik)` ekran ışığının sönmesi.
- `engine/fps3d/Esya3D.tsx` → `<Fener3D w={[x,z,rot]}/>` zeminde yatan kapalı el feneri. `engine/anahtar.ts` → `prm, kf, kf1, kfL, basamak, nz` (insert parametrelerinin anahtar kare çözümü).
- `Karakter3D` q anahtarı `govdeYon` (dünya yaw'ı): kameraya göre baş/göz/gövde görünüşü otomatik (±55° kırpma, `gorunusUyar` konsol uyarısı); ayrıntı `goruntu-kalite-rehberi.md` §14. `kolSabit`: `true` ya da `[[t0,t1]]` aralıkları.
- `engine/el.tsx` → `<ElAnatomik x y aci u poz katman basHedef detay …/>` anatomik el (pozlar: dogal, acik, avucIc, rahat, bitisik, yumruk, tut, telefon; `elYerel/elEkran` yerel↔ekran). Rig `El` ve insert elleri bunu kullanır. Kontrol: `ElTest` kompozisyonu; tek kare için `node tools/still.mjs <Kompozisyon> çıktı.png [--olcek=0.3] [--yeniden]`.
- Ses: `tools/b16_sesler.py` kodla özgün zil melodisi, halıda titreşim, dokunmatik tık, DTMF tuş, kum dökülmesi (ücretsiz, telifsiz; parametreleri değiştirerek başka telefon/zil üretilebilir).
- **Koruyucu tulumlu karakter tipi (B15 aşama 2)**: cast `tulumlu` (sarı tulum, gri bantlı dikişler, siyah çizme/eldiven, kapüşon, koyu vizör, tek yan filtre; logo/yazı yok). Genel: herhangi bir karakter `outfit.type: "koruyucu"` + `koruyucu: {renk, golge, bant, vizor, filtre}` ile giyer (`rig/koruyucu.tsx`). Pose/q: `maskeBugu [[t,0..1]]` vizör buğusu (nefesin veriş fazı), `vizorYansima [[t,0..1]]` + `vizorKisi {sac,ten,ust,alt}` karşıdakinin küçük eğri yansıması, `sirt` arkadan görünüş. Aynı modelden kopyalar `boy` (Karakter3D) ve duruşla (tilt, el) ayrışır.
- `Karakter3D` ekleri: yüzü kapalı karakter (koruyucu başlık) kamera arkasına geçince SIRT otomatik çizilir (açı > ~110°; rig ±55° sınırı bu tipte yok); `ortu=[[x,z],[x,z]]` geçit pervazları: duvarın öte yanındaki karakter yalnız geçidin ekran izdüşümünde görünür (2D katman duvardan taşmaz); `karanlik` 0..1 karartma (ölü bölgede siluet; düşen gölge silinir).
- `BackroomsGercek` ekleri: `alan={bos:[[x0,x1,z0,z1]], ek:[BRDuvar]}` kendi koridorunu kurmak (tohumlu labirent bozulmaz; ek duvar/kolon), `olu=[[x0,z0,x1,z1,taban,yumusak]]` ÖLÜ ARMATÜR BÖLGESİ (baştan sönük; yüzeyler dünya konumuna göre karartılır, pus bölgede koyulaşır; JS'te `brKaranlik/brParlak`), `brLambalar(olu)` anahtar ışığı için. fps16 `br.t` ile yalnız istenen andan sonra geçerli kılar (önceki planlar aynen kalır).
- `Esya3D` `<Kova3D w devril su kay/>` sarı paspas kovası (yazısız): devrilme (alt kenar mafsal), halıda yayılan ıslak leke, çarpmayla kayma.
- fps16 insert `sahne: "anahtar"`: eldivenli avuç açılır, anahtarlık (`Anahtarlik2D`, yazısız etiket) Ece'nin parmaklarından düşer, eldiven kapanır (iki `ElAnatomik` poz karışımı `pozKaris`). Rig eşyası `anahtarlik` (tutR/tutL). Plan `bob` (koşan kamera adım sekmesi), `kisiBlur {ad:[[t,px]]}` (kişiye odak kaydırma).
- **B15 aşama 3 (genel, fps16 alanları):** `plan.tip "boru"` POV kaydırak (`Boru3D` + `boruKam(yol, s)`; `s/roll/fov/pitchEk`), `plan.tip "havuz"` havuz odası (`HavuzOdasi`; `p.havuz` = W/L/H/su/delik/catlak/halkalar/sicrama), `plan.ust` + `p.ust {id,q,yer[[t,x,y,size,rot]],su}` tepeden yatan 2D karakter (`DuzKarakter`: önden görünüş = sırtüstü yatış; su kenarlardan örter), `plan.ustYer` ikinci tepe kamerası için yer, `plan.karart [[t,0..1]]` kadrajı kapatan karanlık (gövde ağzı tıkar). `p.delik {t,...Delik3D}` backrooms duvarında ağız (duvar `alan.ek` ile bölünür), `p.br3` aşama yerleşimi (sonraki `t`'de `br`'nin yerine), `br.yanik [[x,z,titrek]]` ölü bölgede tek yanan armatür. `p.tutma {kim,g,omuz,agiz,titre,titreG}` arkadakinin kolu öndekinin ağzını kapatır (`ElAnatomik esit`; arkadakinin rig kolu `kolYokR` ile gizlenir). `kisiler[].isikW` anahtar ışığın dünya noktası (alttan fener), `kisiler[].esya {n,t0,t1,d,s,a}` gövdeye 2D eşya; `p.fener {dus,yer,kalk,isik}` kemerden düşen, yanan fener (noktasal ışık `BackroomsGercek ek`), `p.eceIsikW`. `plan.karanlikK` ölü bölgede karakter karartma çarpanı (tek lamba altında yüz okunsun). Karakter tipi `tekinsiz` (cast `tekinsiz`, `rig/tekinsiz.tsx`: pörtlek kırpmayan göz, kulaktan kulağa menteşe ağız `cene`, kare dişler, eşit parmaklı el).
- Üreteç kalıbı (`tools/b16.py`): tüm zamanlar tek `Z` zincirinden; repliğin gerçek süresi manifest'ten (`soz_sonu`); üst üste binen sesler (arayan konuşurken Ece'nin araya girmesi) için önceki repliğin manifest süresi bir sonraki vuruşa kadar KISILIR (ses yine tam çalar; `satir_kontrol` negatif boşluk vermez); vuruş sınırları kare ızgarasına oturtulur, 0,02 sn'den kısa vuruş atılır (Remotion 0 kare hatası).

### Eşyalar (`prop`, sağ elde)
telefon, poset, fincan, mektup, canta, cicek, bicak, anahtar, kitap

### Sesler / ses duyguları (`emotion` replikte)
Ses duyguları: notr, ic_ses, sakin, mutlu, heyecanli, uzgun, agliyor, korkmus, ofkeli, bagiriyor, alayci, soguk, fisilti.
Karakter sesleri: `voices/ref_*.wav` (genc_kadin, genc_kadin2, kadin, kadin2, yasli_kadin, cocuk_kiz, cocuk_erkek, genc_erkek, genc_erkek2, erkek, yasli_erkek, kalin_erkek).
Hepsi Chatterbox'ın kendi sentetik sesinden perde/tını dönüşümüyle türetildi; gerçek bir kişinin sesi değil.

### Müzik / ortam / efekt (`public/ses/katalog.json`)
- **muzik/**: huzunlu_piyano, gerilim, gizem, umut, romantik, aksiyon, hafif_komik, jenerik_tema, cliffhanger
- **ortam/**: yagmur, sehir, kafe_kalabalik, oda_tonu, hastane, ruzgar, kus_sesleri, gece_cekirge, saat_tiklama
- **efekt/**: kapi_vurma, kapi_yumruk, kapi_zili, kapi_carpma, kapi_gicirti, ayak_sesleri, kosma, telefon_titresim, telefon_zil, bildirim, cam_kirilma, tokat, nefes_kesilme, whoosh, riser, darbe, gok_gurultusu, kalp_atisi, esya_dusme, araba_gecis, fren, tik, cay_dokme, hickirik

---

## 5. Teknik kurallar
- Kanvas 1080×1920, 30 fps. Altyazı bandı y≈1050-1260. Üst 280 px ve alt 660 px'te önemli bir şey olmamalı (platform arayüzü).
- Son mix −14 LUFS, tepe ≤ −1 dBTP (`tools/render.sh` bunu otomatik yapar). Diyalog sırasında müzik otomatik olarak ~%55 alçalır.
- Instagram Reels ve YouTube Shorts en fazla **3 dakika**. 4-5 dakikalık bölüm buralara `partBreak` ile ~90 sn'lik parçalar halinde konur; TikTok ve YouTube'a tam bölüm konabilir.
- Yazı tipleri Nunito ve Playfair Display (OFL). Sesler kodla sentezlendi (telifsiz). Dışarıdan eklenen her ses `public/ses/LISANSLAR.csv`'ye yazılır.


---

## 6. 3D sistem (varsayılan motor)

Karakterler ve mekânlar 3D'dir. Böylece karakter yandan, arkadan ya da 3/4 açıdan göründüğünde de aynı kalır.

- **Bölüm kompozisyonu:** `Episode3D`. JSON formatı aynıdır, mekân adları da aynıdır. İşaretler (mark) `src/studio3d/sets3d.tsx` → `SETS3D` tablosunda.
- **Ek çekim türleri:** `omuz` (omuz üstü: `on` bakılan, `with` önde omzu görünen) ve `ust_aci`.
- **Ek jestler:** `sarilma`, `kapiAc`.
- **Karakter alanı:** `turn` (gövde açısı, derece).
- **Render:** `--gl=swangle` (CPU). Bir 5 dakikalık bölüm yaklaşık 1-2 saat sürer.
- **Kontrol sayfaları:** `Donus3D`, `Kadro3D`, `Duygular3D`, `Jestler3D`, `JestTest`, `Mekanlar3D`.
- **3D mekân işaretleri:**

| set | işaretler |
|-----|-----------|
| salon | sol, orta, sag, kanepe (oturur), pencere |
| mutfak | sol, orta, sag, masa (oturur), tezgah |
| yatak_odasi | sol, orta, sag, yatak (oturur) |
| cocuk_odasi | sol, orta, sag, yatak (oturur) |
| ofis | masa (oturur), sol, sag, kapi |
| hastane_odasi | yatak (oturur), sol, sag, kapi |
| hastane_koridoru | sol, orta, sag, uzak, bank (oturur) |
| sokak | sol, orta, sag, kaldirim |
| kafe | sol, orta, sag, tezgah, masa_sol/masa_sag (oturur) |
| sinif | ogretmen, sol, orta, sira (oturur) |
| mezarlik | sol, orta, sag, mezar |
| villa | sol, orta, sag, merdiven |
| karakol | masa (oturur), sol, sag, sorgu |
| park | sol, orta, sag, bank_sol/bank_sag (oturur) |
| apartman_kapisi | kapi (dışarıda), ic, ic_sol (içeride, kapıya dönük) |
| koridor | orta, uzak, yakin |
| merdiven | orta, basamak |
| hucre | yatak (oturur), orta, tepsi, ayna, duvar, kose (yataktan kalkıp gerileme), kapi_ic, kapi |

### Işık tasarımı (`isik`, sahne alanı)
Her sahneye bilinçli ışık. Verilmezse eski düz gündüz/akşam/gece ışığı kullanılır (yalnızca taslak için).
```json
"isik": {
  "kontrast": 0.8,                 // 0-1: gölge sertliği; karakter öz-ışımasını da kısar
  "ortam": 0.12, "ortamRenk": "#b4c4d8", "gok": 0.1,
  "anahtar": { "tip": "nokta", "p": [1.3, 2.0, -1.9], "c": "#e6efff", "i": 11, "menzil": 8 },
  "dolgu":   { "p": [-1.0, 1.5, 4.0], "c": "#ffe4cc", "i": 0.35 },
  "arka":    { "p": [1.5, 3.0, -5.0], "c": "#8fb8ff", "i": 1.0 },
  "ekstra":  [{ "tip": "nokta", "p": [3.7, 2.0, -0.5], "c": "#ffe8c8", "i": 5, "menzil": 4 }]
}
```
- **Anahtar ışık kameranın karşısından değil, karakterin kameraya uzak yanından** gelir (upstage key). Önden gelen anahtar yüzü düzleştirir.
- Duvarlarda düşüş için anahtarı `nokta` yap (yönlü ışık her yeri eşit boyar). Motivasyon: pencere, kapı aralığı, lamba.
- Dolgu düşük (0.3-0.4), sıcak/soğuk zıtlığı için anahtarın karşı rengi.
- Örnek: `public/episodes/ornek15.json` (hücre, klinik soğuk gündüz).

### Tasarlanmış kadraj (`shot.cam`)
`"shot": { "type": "genis", "move": "sabit", "cam": { "pos": [2.2, 1.5, 2.5], "target": [-0.45, 0.95, -0.7], "fov": 50 } }`
Dikey kadrajda establishing için: iki karakteri yan yana değil, **derinlik ekseninde** dizecek açı seç. Kamera, set `wide` kamerasıyla aynı tarafta kalmalı (180°).

### Bitiş kartı
`"endCard": false` → bitiş kartı yok (örnek, fragman).

## 7. Kurgu ve sahneleme kuralları (araştırmalardan)

- **6 saniye kuralı:** Ekranda en geç ~6 sn'de bir değişim olmalı: kesme, kamera hareketi, yeni bilgi, ışık ya da müzik değişimi.
- **Çekim süreleri:**
  - Diyalog: 3-6 sn.
  - Gerilim yükselişi: 2 sn'nin altında hızlı kesmeler.
  - Ağır duygusal kırılma: 6-8 sn'lik "nefes" tutuşu (`action` vuruşu + `cok_yakin`).
- **Konuşma sahnesi kalıbı:** geniş (konumlar) → orta (etkileşim) → yakın (karar/şok). Shot-reverse-shot ve `omuz` çekimleri. Kritik ifşalarda kamera yaklaşır (`move: yaklas`).
- **Kuleşov etkisi:** Endişeli bir yüzün ardından nesne/ipucu çekimi kullan. Ör. `cok_yakin` yüz, ardından kapı ya da mektup.
- **Kesme anı:** Hareketin ortasında ya da müziğin vuruşunda kes.
- **Ses önce gelir:** Sonraki sahnenin ortam sesi 0.4 sn önce başlar (otomatik J-cut). Konuşan sesin tepki çekiminde sürmesi için `line` vuruşundan sonra `shot` değiştir (L-cut).
- **Diyalog ekonomisi:** Replik başına en fazla ~15 kelime, konuşma dili. Altyazı satırı en fazla 37 karakter (otomatik bölünür).
- **Renk senaryosu:** Her dizinin `bible.md`'sinde sahne türü → zaman/ışık/look eşlemesi bulunur.

## 8. Güvenli alanlar (1080×1920, üç platform ortak)

- **Kenar boşlukları:** üst 269 px, alt 672 px, sol 120 px, sağ alt 300 px. Önemli içerik bunların dışında kalmamalı.
- **Altyazı:** klasik stil (beyaz yazı + siyah kontur), ekranın alt kısmında, alt kenarı y=1450 (motor otomatik uygular).
- **Göz çizgisi:** üst 1/3'te (3D kamera otomatik uygular).

## 9. Lisans ve platform notları (ayrıntı: `docs/arastirma-2.md`)

- **Remotion:** Bireyler ve en fazla 3 kişilik şirketler için ücretsiz. Ekip büyürse lisans gerekir; alternatif HyperFrames (Apache-2.0).
- **Sesler:** Gerçek kayıtlar BigSoundBank (CC0). Müzik ya kendi sentezimiz ya da kamu malı (Musopen) kayıtlar. Liste: `public/ses/LISANSLAR.csv`.
- **TTS:** Chatterbox (MIT). Perth filigranı açık kalsın. Video açıklamasına "Sesler yapay zekâ ile sentezlenmiştir." yazılsın; Meta/TikTok'ta AI etiketi açılsın.
- **YouTube:** Her bölüm özgün hikâye taşımalı ("inauthentic content" riski); aynı jenerik serbest. Her Short'a tam bölüm "ilgili video" olarak bağlanır.


## Uzuv tutarlılığı ve otomatik denetim (6 Aralık 2026)
Kullanıcı şikâyeti: "el var ama kol yok", eklemlerde boşluk/deformasyon.
- **Omuz tek kaynaktan:** `rig/Character.tsx` → `govdeHareket()` (yürüyüş/koşu zıplaması, omuz silkme/düşme, hıçkırık, kahkaha, yaş/boy ölçeği, kilo/omuz eni, diz, yere oturma, sendeleme) ve `omuzRig()`. Character ve dışarıda çizilen IK kollar (`Inserts16.karakter`) aynı hesabı kullanır; kol gövdeden yapısal olarak kopamaz. Eskiden çocuk/genç karakterlerde IK kollar yetişkin omuz yüksekliğinden çıkıp başın üstünde kopuk kalıyordu.
- **Yumuşak kol (`dogalKol`):** düz üst kol + yuvarlatılmış dirsek + düz ön kol (tek eğri "makarna kol" yok, boy korunur).
- **Önden kol (`onKol`):** kameraya uzanan kol kasıtlı kısalır; bir parça %10'dan fazla UZARSA otomatik gerçek IK dirseğine döner (lastik kol emniyeti).
- **Zorlama sayfası:** `npx remotion still src/index.ts UzuvTest ...` (9 zor poz: yürüme, koşu, omuz düşük, ezilme, yere oturma, diz, çocuk, genç, önden kol).
- **Bölüm denetimi:** `node tools/kareler.mjs <bölüm> <parça> - --denetim [--aralik=0-44/0.5]` → lastik kol (parça boyu tasarımdan %15+ farklı) ve hedefe yetişmeyen el listesi, saniyeleriyle. Teslimden önce çalıştır.
- **Duruş kuralları (kullanıcı: "kollar hep yay gibi", 6 Aralık 2026):** (1) kol tek eğri değil, düz kemik + dirsek; (2) kol asla %100 gerilmez (erişim %96, hafif büküm kalır); (3) dirsek yerçekimiyle aşağıda (el yüze gitse de "tavuk kanadı" yok); (4) sarkan rig kolu hafif bükük (fore −11°), dümdüz cetvel değil; (5) boştaki el "rahat" (parmaklar bitişik, hafif kıvrık), açık el yalnız `elPoz: "acik"` ile. Önce/sonra: `docs/diziler/724/raporlar/kol-durus-once.png` / `kol-durus-sonra.png`.

## Çok setli 3D sahne + zaman bükme: `sahne3d` (B16, 7 Aralık 2026; GENEL)
Bölüme özel kod yok; yeni bölüm yalnız üreteç (örnek `dizi-studio/tools/b17.py`) yazar. Motor: `engine/fps17.tsx` (`ekle.kind: "sahne3d"`).
- **İki zaman:** r = kurgu (vuruş) zamanı, T = hikâye zamanı. `zaman [[r, T]]` verilirse dünya (karakterler, kapılar, araçlar, buhar, yürüyüş ve göz kırpma döngüleri) T'de oynar. Böylece **GERİ SARMA** geçişi tek parametre olur: zaman eğrisi geri akar, `geriSar [[r, 0..1]]` görüntü katmanını açar (`engine/geriSar.tsx`: doygunluk düşer, soğuk-beyaz yıkama, yukarı akan ışık çizgileri, vinyet; yazı yok, ≤1 sn; ses `ses/b16/geri_sarma.mp3`).
- **Plan alanları:** `set` (hamam/sokak/havuz), `kam`/`kamL`, `elde`, `sars`, `bgBlur`, `kisiBlur`, `kisiler` (bu plana girenler), `beyaz` (buhar beyazlaması), `karart`.
  - `gecis {set, u, kam?}`: ikinci set üstte; `kam` ile kendi kamerası olur. Kesmesiz set değişimi: Ece ekranda sabit kalır, dünya değişir.
  - `ust` + `ustYer`: tepeden yatan kişi (DuzKarakter).
  - `insert: "parmak"|"avuc"` + `el {c, sur, kan, tane, titre}`.
- **Kişi:** `{ad, id, boy, w [[T,x,z]], q, taban [[T,y]], yat [[T,°]], kesY, gor, set}`.
  - `taban`: yükseklik (taşın üstü, pencere).
  - `yat`: kalça çevresinde ekran dönüşü (−90: baş solda).
  - `kesY`: dünya yüksekliğinin altını kırpar (pencereden sarkan teyze).
  - `set`: kişi yalnız o sette çizilir.
- **Setler** (`engine/fps3d/`):
  - `Hamam3D`: sıcaklık, göbek taşı, mermer kurnalar + pirinç musluklar (`musluk[]` akış), fil gözü ışık sütunları ve buhar, ıslak mermer yansıması, halvet (kapısı `halvetAci`), çıkış kapısı (`cikisAci`).
  - `Sokak80`: 80'ler İstanbul sokağı (Arnavut kaldırımı, cumbalı binalar, dükkânlar, `tabelaYer` uydurma tabelalar, `pencereler`, `sandalyeler` hasır sandalye, hamam binası + kapısı). `Arac80` taksi (s131), sahin, anadol, m124 (`duman`), dolmuş; logo yok, plaka uydurma.
  - Dokular: `doku4.ts`.
- **Rig:**
  - Kıyafet `pestamal` (çıplak gövde, bele bağlı çizgili peştamal, kıl, ıslak ten; `rig/donem80.tsx`).
  - `look.sapka` (fötr), `look.desen` (kareli/kadife).
  - **Sırt görünümü** (`SirtBas`/`SirtGovde`): Karakter3D'de kamera ~110°'den fazla arkadaysa her karakterde otomatik; `q.sirtYok` kapatır.
- **Eşyalar** (`engine/esya80.tsx`): tas, tasDolu, tasDok, tasSuz, tasBos (`esyaAci` ile döner; su ekranda dikey akar), kese, gazete, baston, tespih, file, simitTabla.
- **Hareket kütüphanesi:** `hareket.kam3(x,y,z, tx,ty,tz, fov)` hedefe bakan kamera; `cer3(w, goz, olcek, yon, …, taban)` kişiyi ölçekte çeker; `govde_yon(a,b)`.

## 2D dünya-metre sahne motoru (B16 P2, 8 Aralık 2026; GENEL)
- **`engine/sahne2d.tsx`** (Insert28): `p.sahne2d` = { set, kam [[t,x,y,z,yaw,pitch,roll,fov]], kisiler[...], gren?, vinyet?, bgBlur?, kisiBlur?, ekran? }. Karakterler 2D rig ile dünya konumundan izdüşümlenir; `gor` 0/1 (doğrusal ara değer, basamak için çift anahtar), `yansima {cam, opak, bulanik}`, `lookEk` (Look alanlarını karakter anahtarından ezer).
- **`engine/izdusum2d.ts`**: `c.p/c.d/c.q/c.cz/c.af(o,u,v,capa?)`; `capa` = görüş merkezinin düzlemdeki noktasında yerel afin (uzak cephe yazılarında kayma olmaz).
- **Setler:** `sets/bakkal80.tsx` (80'ler bakkal: raflar, camlı buzdolabı + iç kamera, terazi, kavanozlar, masa radyosu, gazoz kasaları, depo + ışık sütunu, tek ampul), `sets/dis80.tsx` (80'ler sokak cephesi + tabela), `set2d.ts` (Kutu, P, Bb, Dz yardımcıları).
- **Eşya/karakter:** `cuce2d.tsx` (Lider2D, cüce kalabalığı), `esya2d.tsx` (EkranSise, EkranAnahtarlik insert'leri), `kum.tsx` KumSizinti (mermi deliğinden kum).
- **Look bayrakları (opt-in):** `biyikTip: "ince"|"duz"`, `gozAltiYok`, `allikK`, `temizGovde`; `pose.boyun` (uzun boyun). Altyazı: replik başına `altyaziYok`.
- **Kamera yardımcısı:** `tools/hareket.py` `bak3(kam, hedefler, fov=None, yuzY=700, pay=0.12)`: baş hedeflerini 9:16'ya sığdırır.
- **Hızlı kare:** `KARE_PAKET=out/<paket> node tools/kareler.mjs <id> 0 <out.png> <sn...> [--yeniden] [--olcek=] [--sutun=]` (kod değişince `--yeniden`).

## Telefon akışı ve ekrandan çıkan kız (B17 "Kaydırma", 9 Aralık 2026; GENEL)
- **Telefon:** b12 `Telefon` (`kind: b12_acil`, mod "telefon").
  - `p.akis`: dikey video akışı (akis2d): `videolar[{tur: araba|villa|cati|halka|kuyu|cocuk|dans, ...}]`, `kay` (kaydırma), `kayDuz`, `hiz` (hız çizgisi).
  - Akıştaki videolara özel anahtarlar: kuyu videoda `yak/don/goz/egik/bozul/kol/sur`, çocuk videoda `bak/kac`, araba videoda `alarm`, ayrıca `bacak`.
  - **Dikişte sıkışma (kuyu videosu, `sur` açıkken):**
    - `sikis [[T,0/1]]`: kız videonun alt kenarına tutunur. Tüm videoların üstünde çizilir; kaydırma gövdeyi yukarı iter, eller ekranın alt kenarında kalır.
    - `sikisG [[T,0..1]]`: tutuş (0 = bırakır, video ile gider).
    - `acG`: acı titremesi (çene/dişler).
    - `agiz`: ağız açıklığı (repliğin ağız işaretlerinden; `b18.py agiz_kf`).
    - `sark`, `sacDag`, `cene`, `dis`, `goz`.
    - Kollar iki kemiklidir (Sur `elY`): boyunu aşınca gerilip incelir (≥0,45). Dikiş (`sinir`) kolları koyu bantla ezer, iki yanda deri kabarır.
    - Ölçek `surYak` (0 → s 6,5; 1 → s 11). Okunurluk için ~0,3 kullanılır; kız ekranın alt üçte birinde kalır.
  - Halka videosu: `oran` (varsayılan 0,72: halka çapı / ekran genişliği).
  - `p.elA: true`: anatomik POV eller (`engine/telefonEl.tsx`: `IsaretEl`, `TutanEl`, `isaretGeom`).
  - Diğerleri: `p.parmak [[T,x,y]]`, `p.temas`, `p.oje`, `p.telSaat`.
- **Cam ve kız (`engine/telkiz2d.tsx`):**
  - `p.su`, `p.suHalka`: cam su yüzeyine döner.
  - `p.kiz.el`, `elPoz`, `kavra`, `kizar`, `asil{...}`, `konus`, `sacUc`.
  - `sacGer` (+`sacGerX`): saç tutamı üst kenara sıkışır.
  - `bacakSik` (+`bacakSikX/S`): bacak alt kenara takılır.
  - `p.yansima`: kararan ekranda Ece ve TV yansır.
- **TV'den baş aşağı çıkış (`engine/halka2d.tsx` `kuyuKizDugum`, market yan seti `p.kuyuKiz`):**
  - `cik`: 0..0,25 eller kenara gelir, 0,25..0,6 baş/saç sarkar, 0,6..1 omuzlar sırayla bele kadar.
  - `omuz [[T,-1..1]]`: hangi omuz önde.
  - `dus`: 0..0,3 denge kaybı, 0,3..1 ivmeli düşüş; düşerken `yer` X'ine savrulur.
  - `yer [X,Z,yaw]`: yerde yüzüstü.
  - `kavrar`, `kipir`, `belEl` (el bele).
  - Gövde boyu sabittir (uzamaz). Ekranın içindeki kısım cam kesmesiyle görünür. Cam kesmesi düzlem yaklaşımıdır: çok yakın ve çok alçak açıda değil, uzak/uzun lensle çekilir.
- **Altyazı konumu:** `altyazi: "alt"` (vuruş ya da sahne) taşan (`tasma`) replikte de geçerli.
- **Kız çizimi (`engine/kuyukiz2d.tsx`):** `KuyuKiz` pozları `ayak | sur | asil | yat`. `goz` saç yarığından tek göz gösterir (`Sac.aralikX`). `KuyuBacak` tek bacaktır.
  - `ayak` pozu (B17 P2): `kalk` 0..1 (çömelmiş → dik; gövde öne eğik, eller yerde → sarkık), `kir` (eklem ters kırılır: omuz asimetrisi + baş kayması + gövde dönmesi), `sirt` (arkadan), `parmakUcu` (yere tam basmaz, topuk kalkık), `gozS` (göz ölçeği), `sacAc` (saç aralığı), `boyun` (baş öne uzar), `egik` (baş yatışı), `adim`.
- **Ayakta kuyu kızı (`engine/halka2d.tsx` `kuyuAyakta`, `p.kuyuKiz.ayakta > 0.5`):** `ayakW [[T,X,Z]]`, `yon [[T,yaw°]]` (0 = +X, 90 = +Z; kameradan uzaklaşıyorsa otomatik sırt), `iz [[T,X,Z,yaw]]` ıslak ayak izi (`izOmur` sn'de kurur), `golge [aci°, boy_m, guc]` zemindeki gölgenin yönü (ışığa ters olmak zorunda değil), kalk/kir/egik/goz/gozS/sacAc/boyun/parmakUcu/kolR/kolL anahtarları KuyuKiz'e gider. Kamera 0,16 m'den yakınsa (POV) çizilmez; düzlem kamera yüksekliğinde kurulur.
- **Aşırı yakın kuyu kızı yüzü (`engine/kuyuyakin2d.tsx` `KuyuYuzYakin`, market yan seti `p.kuyuYakin`):** `ara [[t0,t1],…]` (görünen aralıklar; ters açı arasına girebilir), `ac` saç yarığı (lens biçimi, ortadan dikey), `kapak` göz kapağı (0 kapalı → 1 sonuna kadar açık, kırpmaz), `atil` kameraya atılış (büyür + bulanır), `egik` baş yatışı, `yak` yavaş itme, `bak [[t,x,y]]` iris, `isikTam` (bu floresan değeri = tam ışık; titreme kareyi karartır). Tel tel ıslak saç, kenar ışığı, damlayan uçlar, kanlı damarlı göz akı, küçük iris, bulanık arka plan kendiliğinden gelir.
- **Yan dünyası yardımcıları:** `yanKamYon()` (kameranın sağ/ileri vektörü), `zW` ile tezgâh arkası sıralama düzeltmesi (Inserts18).
- **Su (`engine/su2d.tsx`, market yan seti):** `su724{kaynak, yer, damlalar, golcuk, iz, yansit, ekran, sicra}`: TV'den damla, gölcük, TV yansıması.
- **Altyazı:** line vuruşunda `biriktir: true` olunca kelimeler ses anında eklenir.
- **Ses-esnek kurgu kalıbı** (`tools/b18.py`): `REPLIK` sözlüğü + manifest süreleri; olaylar `at/ws/we/ve` ile repliklere göre konur; ağız ve altyazı aynı manifestten gelir. Yeni bölümlerde aynı kalıp kullanılır.

## Kasa alışverişi eşyaları (B17 P3, 10 Aralık 2026; GENEL)
- **El eşyaları (`engine/esyaKasa.tsx` `esyaKasa`, Inserts16 `tutL/tutR`):** `barkodOkuyucu`, `barkodOkuyucuIsik` (kırmızı ışın yelpazesi; okuma anında 0,2 sn), `sigaraPaket` (markasız düz paket, "SİGARA ÖLDÜRÜR"), `posetKatli`, `posetAcik`, `posetDolu` ("TEŞEKKÜRLER" baskılı). `ten` verilince tutan parmaklar eşyanın üstünde çizilir. Eşya açısı el başına `esyaAciL/R [[t,°]]` (genel; önce bunlara bakılır).
- **Dünya eşyaları (market yan seti, `p.kasaEsya`):** `[{tur: kagitHavlu|sigara|posetDeste, X, Z, Y?, t0?, t1?, w?, h?, d?}]`. Kağıt havlu kolisi 12'li; görünen yüzler kamera konumundan seçilir, üstte rulo uçları, zeminde gölge.
- **Barkod çizgisi (`p.barkodIsik [[t0,t1,X,Y,Z,genişlik]]`):** okunan yüzeyde kırmızı tarama çizgisi.
- **Kasa müşteri ekranı (`p.kasaEkran [[t,"metin"]]`):** yazar kasanın yeşil müşteri ekranına yazı (kamera müşteri tarafındaysa görünür). Basamaklı: okutunca toplam değişir.
- **Ekran kolu (`p.ekranKol [{kok, el, g, poz, esya, u, s, ten, golge, tirnak, ayna, islak, kalin, uzun, ince, boy, esyaDx, esyaDy, esyaAci}]`):** kadraj kenarından uzanan ekran-uzayı kol (dirsek kırığı + `ElAnatomik`); omuz üstü planda kadraj dışındaki karakterin bir şeyi alması/vermesi için. `el` hedefi, öbür karakterin elinin ekran noktasından hesaplanır (`tools/b18_p3.py` `el_ekran()`), `g` görünürlük, `esya` elde taşınan eşya.
- **Kuyu kızı ayakta:** `nefes` (tüm gövde hafif kabarır) ve `agiz/dis` (`cene` ile saç aralanınca konuşan ağız) artık `kuyuAyakta`dan KuyuKiz `ayak` pozuna geçer.
- **Bir karakteri belirli planlarda gizlemek:** `gizle [[t0,t1]]` (Inserts18); temiz tekli planda öndeki karakterin kadraja sızan el/eşya parçası kalmaz.

## Hayvan oyuncu, ürün rafı, ön kamera, cam kapı (B18 P1 "Rakun", 10 Aralık 2026; GENEL)
- **Ürünler ve raflar (`engine/urun2d.tsx`):**
  - `Urun`/`UrunW` (kola, su, cips, biskuvi, cikolata, enerji…; boyları `URUN_BOY`).
  - Yan dünyası rafları `p.raflar [{X0, X1, Z, D, H, sev:[m], urun:[[tür…]…], eksik:[[t, raf, sıra, i]]}]`: eksik ürün o andan sonra çizilmez (çalınan ürün).
  - Serbest dünya ürünleri `p.urunW [{tur, X, Y, Z, t0, t1}]`: tezgâha konan ürün.
  - Raflar `rafDugumler()` ile derinliğe göre sıralanır.
- **Rakun oyuncusu (`engine/rakunW.tsx`, `p.rakun [{...}]`):** yan dünyasında bağımsız hayvan.
  - Anahtarlar: `yerW [[t,X,Y,Z]]`, `durus` (ayakta/dort), `ayna`, `el` (sallama), `facepalm`, `kafa` (baş sallama açısı), `uzan`, `kucak` (ganimet), `agiz` (ses zarfından), `gozKapa`, `bak`, `adimAra`, `zipla`, `gor [[t0,t1]]`, `boy` (m), `dOn` (derinlik önceliği), `golge`.
  - Rig: `rig/rakun.tsx`, parametrik `Kol` ve pozlar: el, facepalm, kafa, uzan, kucak, agiz, adim, gozKapa.
- **Omuz rakunu:** karakterde `omuzRakun` ve şu anahtarlar Inserts16 üzerinden rig'e geçer: `rakunEl`, `rakunFace`, `rakunKafa`, `rakunAgiz`, `rakunUzan`, `rakunKucak`. Omuzdan inip çıkarken omuz rigi kapatılır, aynı anda bağımsız `p.rakun` oyuncusu devralır (aynı karede konum eşleşir).
- **Raf önündeki hayvan çizim sırası (Inserts18):** bir raf yüzünün önünde ya da üstünde (yüzden −0,15…+0,45 m, X aralığında) duran hayvan o raftan SONRA çizilir. Yoksa raf onu örter.
- **Karakter yatma ve derinlik (Inserts18 `kar.yan`):** `yat [[t,°]]` (yere yatış açısı), `yatDy` (yerden yükseklik düzeltmesi), `dOn` (derinlik sırasında öne alma; göğsünde hayvan duran yatan karakter için).
- **Giriş cam kapısı (`sets/market724yan.tsx`):**
  - `p.girisTit [[t, şiddet]]`: çarpmada cam titrer.
  - `p.girisIz [[t, güç]]`: camda yüz izi ve nefes pusu kalır, yavaşça söner.
  - Kamera kapının dışındaysa (`kam.x > 5.4`) dış görünüş `GirisDis` (gece kaldırımı, cam üstünde iç yansıma) çizilir.
- **Ön kamera selfie POV (`engine/onKamera2d.tsx`, görünüm `onKam`):** telefon ekranında aynalı karakter.
  - Anahtarlar: `kar` (karakter + duygu/konuş), `tel`, `titre`, `kol` (ten rengi), `ten`, `golge`, `oje`, `kolAci`, `ekranIsik` (yüzdeki ekran ışığı), `ui` (kamera arayüzü).
  - Ekran dışında bulanık market arka planı, tutan el ve kol görünür.
- **Kasa müşteri ekranı yazısı ekran genişliğine sığdırılır:** `fontSize = min(110, 264/karakter sayısı)`. Taşan yazı yan planlara yeşil parça sızdırıyordu.
- **Kameraya çok yakın ya da arkasındaki tavan floresanı ve zemindeki yansıması çizilmez** (`yanD < 0,45`).
- **Altyazı:** karaoke `manifest.words` metnini gösterir, `beat.text`'i değil.
  - Söylenen ile yazılan farklıysa (ör. "bin iki yüz te le" → "1200 TL.") ağız ipuçları söyleyişten, `words` altyazı kelimelerinden kurulur. Örnek: `tools/b19_p1.py`.

## Yatan POV, yeni el pozları, rakun orta parmak (B18 P2, 11 Aralık 2026; GENEL)
- `engine/yatanPov.tsx` → `YatanPovSahne`: yerde yatan birinin gözünden (tavana bakan) sahne. Episode'da `view: "yatPov"` + `p.yatPov = {kar:[{...karakter, bas:[[t,hx,hy,boy,aci]]}], goz, bulan, bak, kalk, el:[{yer:[[t,x,y,u,aci]],poz,ayna,kol,gor}], elBulan, sarsi, isik}`. Karakterler ayak noktası etrafında döndürülür (tepeden eğilen kişi), göz kapağı/bulanıklık/vinyet, önde anatomik el + ön kol. Not: `kalk` yönü doğrulanmadı (kesme + bulanıklık altında).
- `engine/el.tsx` yeni `EL_POZ`: `basparmak` (yumruk + başparmak), `dur` (açık avuç), `orta` (orta parmak).
- Rakun: `RakunPoz.orta` / karakterde `rakunOrta` (0–1); bağımsız rakun aktöründe `orta: [[t,v]]`. 0,6 üstünde sağ patide `ElAnatomik poz="orta"` çizilir. Yağma yığını 6 eşyaya kadar.
- Üreteç örneği: `tools/b19_p2.py`.
- **(rev, 11 Ara 2026) Lense uzanan kol (GENEL):** yatan POV'da ya da kameraya uzanan elde kol bağımsız el çizilmez; karakterin kendi kolu `kolAciL/R [[t, a1, r1, a2, r2]]` (karakter düzleminde açı°, r = izdüşüm oranı: üst kol kısalır) + `kolAciAra [[t0,t1]]` + `elOlcekL/R [[t, ölçek]]` (lense yakın el büyür, bilek önkola bağlı kalır) + `elAciL/R` (parmak yönü). Eğik çizilen karakterde (POV `bas` açısı) yerel açı = ekran açısı − eğim. Ekrandaki bir noktaya el için iki kemik IK örneği: `tools/b19_p2.py` `kol_hedef()` (dirsek aşağıda; açılar [0,360) aralığında tutulur ki ara değerleme kolu yüzün önünden döndürmesin).
- **Rig el pozları anatomik:** `EL_ANATOMIK_POZ` (Inserts13) artık `dur` ve yeni `isaretYukari` (gösteren işaret: avuç izleyiciye, işaret dik ve hafif dışa, öbürleri kıvrık, başparmak üstlerinde) pozlarını da `ElAnatomik` ile çizer. Eski `isaret` (eski çizim) B17 uyumu için duruyor; "parmağımı takip et / şuraya bak" için `isaretYukari` kullanılır.

## Hastane / gerçeklik seti, bahçe, eşleşen kare (B20 final, 15 Aralık 2026; GENEL)
Hepsi `sahne2d` içinde, bölümden bağımsız ve parametreli. Bölüme özel olan yalnız `tools/b21.py` (çekim JSON'u).
- **`sets/cizim2d.tsx`**: ortak dünya-çizim yardımcıları (`Pth`, `Kutu2`, `Dz2`, `duvarGeo`, `Yerel`, `LKutu` (6 yüz, dünya normaline göre ayıklama, yüz başına `ek` çizimi), `LPoli`, `LDz`, `parcaSirala`). Ön yüze yazı: u = `L.yon([-1,0,0])`, köken +s kenarı (ayna yazı olmaz).
- **`sets/oda2d.tsx`**: genel oda/koridor kurucu `odaCiz(OdaAyar)`: zemin (karo/parke/beton/halı), tavan + floresan paneller (`bozuk` titreme), duvar (lambri/duvar kâğıdı/fayans), pencere (dış manzara `bahce|gece|neon|gok|bina` paralaksla, panjur lamelleri + ışık aralığı, perde, ışık izdüşümü zemine/duvara/`{x}|{z}` düzlemine çizgi çizgi), kapı (açılan kanat, numara, üst levha, kart okuyucu, ardında koridor/karanlık/ışık), duvar süsleri, eşyalar.
  Hazır odalar `ODA_HAZIR`: `oda24`, `doktorOda`, `servis`, `vezne`, `ziyaret`, `camasirhane`, `salonRuya`. Set adları `sahne2d` SETLER'de. `p[set]`: `ayar` (OdaAyar üstüne), `panjur`, `gunes`, `flor`, `floresanTit`, `bozukPanel`, `dolapAcik`, `kapiAcik`, `esyaEk`, `esyaYok`, `susEk`, `isikEk`, `karanlik`, `film`, `ton`, `anahtarW`, `ampul`.
  Gerçeklik filmi: `FILM_GERCEK` (doygunluk 0,6) + `TON_GERCEK` (soft-light gri-yeşil). **hue-rotate KULLANMA** (ten yeşile kayar); renk kaydırma `ton` katmanıyla.
- **`sets/hastaneEsya.tsx`** (`esyaCiz`): demirYatak (+örtü, ayak ucunda hasta kartı), komodin, fotoCerceve, dolap (açılır kapak, içi: broşür/yelek), sandalye(ofis), masa, koli, monitor (CCTV), dosyaYigin, masaLamba, dosyaDolabi, saksi, hemsireMasa, ilacArabasi, yurutec, vezneCam (`bardak`, `fatura`), beklemeSira, sehpa, cayBardak (`devrik`: birikinti, kenardan damla), tvDolap, ampul (kablo, salınım, ışık), koltuk (kollar ayrı nesne: oturanın önünde kalır), kanepe, camasirMak, sedye. Duvar süsleri (`duvarSusCiz`): saatDuvar, afisKagit, pano (`kural`), diploma, izDuvar, foto, levhaDuvar, afis (Brosur), elDezenfektan, korkuluk.
- **`sets/hastaneGorsel.tsx`** (cm çizim): `Brosur` (afis/brosur/solmus), `Foto` (anneElbise/aile/bos), `ResimDefteri`, `Yelek`, `KuralKagidi` (B1 kural kâğıdı diliyle), `CctvIcerik`, `SaatYuz`.
- **`sets/bahce2d.tsx`** (set `bahce`): gökyüzü, tepe, biçilmiş çim, çakıl yol, hastane cephesi, demir çit + kapı, ağaçlar, bank (oturak/arkalık ayrı derinlik), cüce sıraları (`sira: [{x0,z0,dx,dz,n,yon}]`, porselen, kıpırdamaz), fenerli cüce, `kule` (hırka altında üst üste üç cüce, `olcek` vars. 0,62), sedye geçişi, `saat: aksam`.
- **`engine/esles2d.tsx`**: `plan.esles` `[{tip:"kare"|"bolunmus", src, r, odak, kaydir, giris, canli}]` eşleşen dizi karesi (tam ekran beyaz patlamayla, ya da üst yarı arşiv + alt yarı canlı sahne); `plan.cctv {saat, kanal, geri}` güvenlik kamerası görünümü + geri sarma. Arşiv kareleri `public/b21/esles/*.jpg` (ffmpeg ile renderdan, 540×960).
- **`engine/esyaHastane.tsx`** (el eşyası, `tutR/tutL`): yuzluk, yuzluk2 (özgün tasarım iki 100 TL), yuzlukKatli, ilacKutu, dosya, resimDefteri, resimDefteriAcik, brosurEl, altinKalp, celikKap.
- **sahne2d**: `p.yaratik [{ad, tur:"bocek", w, boy, taban, q (DevBocek alanları), asili [...]}]` (B5 dev hamamböceği dünyada, kişilerle aynı derinlik sırasında); `pl.setP` (plan başına set ayarı), `pl.film`, `pl.ton`.
- **Rig**: `look.yelek`, `look.yelekEski` (önü açık iş yeleği, reflektör şerit, isimlik); hasta önlüğü otururken kucağa düşer.
- **Rig (B20, genel):** `pose.bacakUst` ±1 (q.bacakUst `[[t,±1]]`): önden bacak bacak üstüne oturuş. `otur` iken otomatik oturma teması gölgesi ve kucağa yayılan kısa etek; uzun `dress` ile `diz` çökünce etek yere yayılır.
- **Yaratık tutma (B20, genel):** `yaratik.tutar {kisi, y (m), taraf ±1, dx?, dz?, sik?}`: böceğin o taraftaki ön bacağı IK ile kişinin başına uzanır, kancalar saça gömülür; bacak kişinin önünde ayrı katman (`BocekPence`, `DevBocek.onGizle`).
- **Kanepe/koltuk `sirt`** (m, varsayılan 0,92): yüksek arkalık (+ sırt minderleri).
- **Kadro** (`cast.json`): ece_hasta20, ece_hasta20_yelek, ece_cocuk20, anne_elbise20, sabri_yasli20, deniz_dr20, meric_dr20, bahcivan20, hemsire20, yasli_hasta20, mert_hasta20, vezne20.

### B20 üretim ekleri (15 Aralık 2026; GENEL)
- **Çekim üreteci deseni** `tools/b21_uret.py`: `Parca(ad, set)` sınıfı (plan/line/ve/ws/es/sahne) + parça fonksiyonları; `python3 tools/b21_uret.py [p1 …]` seçili parçaları `<id>-dene.json`'a, hepsini `<id>.json`'a yazar. Yeni bölüm bu dosyayı kopyalayıp yalnız parça fonksiyonlarını yazar. `plan()` kamera anahtarları arasında yaw'ı kısa yoldan sarar.
- **Yatan figür** `kisiler[].yatYon` (dünya ekseni, baş yönü): tam üstten ve eğik kamerada ölçek+açı izdüşümden. Yatak örtüsünün altında `dEk: 0.55`.
- **Kapı altı ışığı** `kapilar[].altIsik` + `p[oda].kapiAlt {kapi: [[T,0..1]]}` (yer şeridi + aralık + yayılma; kapı açılınca söner). Hazır oda `odaRuya` (çocuk yatak odası). `demirYatak {demir, panoYok}`.
- **Toz zerreleri** `plan.toz {kutu [x0,y0,x1,y1] px, n, yogun [[r,0..1]], savur [[r,0..1]], renk?}`: ışık huzmesinde süzülen zerreler; `savur` geçen birinin ardından girdap.
- **El eşyaları**: `havluYigin` (katlı havlu yığını), `koli` (karton koli) (rig `tutR`).
- **Jest + el hedefi**: `q.jest` verilen kişide `elL/elR` olmamalı (rig özel el hedefini görünce jest kollarını gizler); `kisi()` bunu otomatik siler.
- **Yaratık yüksekliği**: `yaratik[].taban` anahtar listesi olmalı (`[[0, 1.2]]`); düz sayı 0 okunur (böcek yere düşer).
- **Altyazı kelime listesinden okunur**: yabancı dilde replikte (bahçıvanın Almancası) manifestteki `words` Türkçe çeviriyle değiştirilir; ağız işaretleri asıl sesten kalır.
