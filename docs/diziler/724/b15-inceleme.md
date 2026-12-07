# B15 (`724-16-*`): ana oturum incelemesi (senarist raporu üstüne, 7 Aralık 2026)

Kaynak: `b15-senarist-raporu.md` (tamamı okundu), `b15-senaryo.md`, `b14-senaryo.md`, `cast.json` (`ece_crop_etek`).
Kullanıcı "ikiniz detaylıca güzelleştirin, raporlar bitince görüntü yönetmenini devreye sok" dedi. Kullanıcı soru sormadan ilerlememizi istediği için §8 sorularına aşağıdaki **varsayılanlar** uygulanır. Kullanıcı sonra değiştirebilir.

## 1. Katıldıklarım (aynen uygulanır)
- Akış ve zamanlama (0–133 sn), 14 mikro kanca, ölü an avı (§3).
- Dramatik ironi iki kez (48 sn arka plan tulumlu; 3. adamın 1,5 sn önceden görünmesi).
- Anahtarlık ritmi: her "alın" bir adama, eldiven kapanır.
- İzleyici eli Ece'den önce görür (eşit parmaklar), sapaktan geçen tulumlu.
- Yaratığın ayna davranışı, tek dolly zoom (ifşa), tek çarpma zum (delik), deadpan tutuşlar.
- Havuz odası: renk ve ses çarpması (sarı/uğultu → beyaz-camgöbeği/sessizlik), yüzü yukarı bayılma, kumun suda çözülmesi.
- Son kare A: boğuk zil (döngü).
- Tasarımlar §4a (tulumlu) ve §4b (yaratık). Telif kontrolü uygun.

## 2. Düzelttiklerim
### 2.1 Yelek yok: süreklilik hatası → **B14 el feneri** ile çözüm [D]
B14'ün sonunda Ece'nin kostümü `ece_crop_etek`: beyaz crop üst, siyah pileli mini etek, altın kemer. Yelek, hırka ya da ceket yok. Raporun "yelekten sıyrılma" fikri bu yüzden kullanılamaz.

Bunun yerine B14'ten kalan el feneri kullanılır. Böylece §8-5'teki "fener nerede?" sorusu da kapanır.
- **Kanca (P1/P2):** fener ıslak halıda, telefonun yanında, sönük durur. Yalnız görülür, vurgulanmaz.
- **29,5–34 sn:** Ece kalkarken feneri alır ve sönük hâlde kemerine sıkıştırır. Kısa, mekanik bir hareket.
- **102,5–105,5 sn, çırpınma:** fener duvara çarpıp kendiliğinden yanar. Işık yaratığın pörtlek gözüne vurur.
  - **Korku ayrıntısı:** göz bebeği küçülmez, göz kırpmaz. Işığa tepki vermeyen göz, "kör birine köpek çizdirmek" ilkesine uyar.
- **105,5–107 sn:** yaratığın serbest eli bir pervane gibi yanan fenere uzanır, ağızdaki tutuş gevşer. Ece sıyrılıp kaçar. Fener kemerinden kayıp yaratığın elinde kalır.
- **107–110 sn, "Durrr gitmee!":** yaratık yanan feneri iki eliyle göğsüne bastırır. Işık yüzünü alttan aydınlatır: kare dişler, menteşe ağız, kırpılmayan gözler. Bölümün en okunur korku karesi budur; motive edilmiş, tek kaynaklı bir alt ışıktır.
- **Tünel:** Ece feneri kaybettiği için boru zifiri karanlık. POV'daki karanlığın bir nedeni olur.

### 2.2 Yoğunluk uyarısı
İki dakikada yaklaşık 40 doğaçlama ayrıntısı var. Kural: hiçbir ayrıntı ana olayın okunmasını geciktirmez.
- "İkinci bakışta aynı koridor" ve "48 sn tulumlu" gibi fark edene ödül olan ayrıntılar sessizdir; ses ya da vurgu almaz.
- Bir sahnede okunması gereken tek şey kadrajın merkezinde ve ışıkta olur.

### 2.3 Süre
Bölüm şu an yaklaşık 2:13. Kullanıcının hedefi 10 dakikalık uzun video; bu kısım onun ilk bölümü. Kullanıcı devamını yazdıkça eklenir. Kurgu tek parça ve 5 Reels kesimi olarak iki biçimde alınır (§8-8).

### 2.4 Ses
- **Hesaplar:** proxy hesabında 23 kredi kaldı. MCP hesabında 10.000 kredi var, ses yuvaları dolu (4/3). Replikler MCP hesabındaki mevcut seslerle üretilir.
- **Onay:** kuru tahmin yapılır, kullanıcı onay verir, sonra üretilir. B15 için kalıcı onay yok.
- **Görüntü yönetmeni:** kredi harcamaz. Replik yerlerini zaman tablosuna göre ayırır; sesler gelince dudak senkronu bağlanır.

## 3. §8 varsayılanları
| # | soru | varsayılan |
|---|---|---|
| 1 | "İnsan mıyız?" | aynen; panik dil sürçmesi olarak oynanır |
| 2 | kendi kendine konuşma | **A:** "Doğum mu yapıyorlar ne yapıyorlar... Neyse. Biri var." [D] |
| 3 | anahtarlar | tulumlu alır, eldiven kapanır |
| 4 | yelek | yok → **B14 el feneri** (2.1) |
| 5 | fener | kancada halıda sönük, sonra kemerde, yaratıkta kalır |
| 6 | tulumlular | kovalamaz, arar |
| 7 | son kare | A: boğuk zil |
| 8 | yayın | tek parça + 5 Reels kesimi |

## 4. Görüntü yönetmenine üretim sırası
Kapsam büyük olduğu için iş üç aşamada yapılır. Her aşama kontak sayfasıyla denetlenir ve commit edilir. Video yalnız teslimde render alınır.

1. **Aşama 1 (0–52,5):** kanca (13 plan) ve yalnızlık. Altyapı: B16 bölüm bileşeni, 3D backrooms + 2D Ece, telefon, kum.
2. **Aşama 2 (52,5–89):** tulumlular (yeni 2D model) ve kaçış (karanlık bölgeler, kova).
3. **Aşama 3 (89–133):** yaratık (yeni 2D model), delik, tünel POV, havuz odası (yeni 3D set), son kare.

## 5. Ses kuru tahmini (onay bekliyor)
- **Sesler (MCP hesabı, kütüphane sesi, yuva gerekmez):**
  - Ece: Nazlı `o9DOmAyPjfFu8AfoFAnM` (B1'den beri aynı ses).
  - Yaratık: [D] "Muhittin Efecan Türk" `ewguNMqv2YxaWHVlNa45`. Genç yetişkin, sıcak, doğal, hafif melankolik bir erkek sesi. Korku sesin gerçekçiliğinden gelir; işleme yapılmaz.
- **14 replik:** yaklaşık 260 karakter metin ve 210 karakter duygu etiketi; tek deneme ≈ 470 kredi.
  - Kilit replikler iki kez denenir: "La ne derdii…", "Alın sizin olsun…", "Durrr gitmee!".
  - **Tavan: 1.000 kredi.**
- **Hesap:** MCP 10.000 / 10.000 boş. Proxy hesabı 23 kredi; kullanılmaz.

## 6. Kullanıcı düzeltmesi (7 Aralık 2026)
- Uzak ses kaydı (kayıt 4) büyük bir yayıncının kaydı olduğu için iptal; dosyalar silindi.
- Kendi kendine konuşma A reddedildi ("güzel değil").
- 37–50 sn için yeni, özgün uzak ses ve Ece repliği seçimi kullanıcıda.

## 7. Ses üretimi (kullanıcı onayı: "Ses onayı veriyorum hepsi tamam", 7 Aralık 2026)
- **37–50 sn yeni uzak ses [D]** (telifli kaydın yerine):
  - Uzaktan bir adam hapşırır ("Hapşuuu!"), başka biri düz bir sesle "Çok yaşa." der.
  - Ece refleksle fısıldar: "Sen de gör..." Sonra eliyle ağzını kapatır, bekler, "Biri var." der ve hafifçe rahatlar.
  - Bağlantı: yaratığa sorduğu "İnsan mıyız?" sorusunu kurar ve tulumluların insan olabileceği ihtimalini açık tutar.
- **Üretim:** MCP hesabı, eleven_v4, akış "7/24 B15 replikler". Toplam harcama **960 kredi** (tavan 1.000).
  - Kilit replikler 2 denemeli, kısa replikler 1 deneme.
  - Ses kimlikleri:

    | rol | ses | voice_id |
    |---|---|---|
    | Ece | Nazlı | `o9DOmAyPjfFu8AfoFAnM` |
    | yaratık | Muhittin Efecan | `ewguNMqv2YxaWHVlNa45` |
    | hapşıran | Yunus C | `aB3kjBYXGX3jTKxg1bsE` |
    | "Çok yaşa" | Nazmi Cem | `xqO6WRAnejFhRL0H6VSW` |
- **Dosyalar:** tüm denemeler `public/voice/724-16-ses/takes/` klasöründe. Seçilenler `gelen/` klasöründen `ice-aktar` ile içeri alınır.

## 8. Kullanıcı düzeltmesi 2 (7 Aralık 2026)
- Uzak ses kaydı KALIR (önceki 'iptal' yanlış anlamaydı; dosyalar geri yüklendi). Kullanıcı bu konunun tekrar tekrar hatırlatılmasını istemiyor.
- Hapşırık + "Çok yaşa" beğenildi: **bayılmadan sonraki sahnede** (havuz odası, 124–129 sn arası deadpan tutuş) kullanılır; havuz akustiğiyle (fayans, ıslak, uzun yankı) yeniden işlenir.
- 37–50: uzak kayıt + Ece'nin kendi kendine konuşması (yeni replik, kayıtla alay etmeyen).

## 9. Kullanıcı düzeltmesi 3 (7 Aralık 2026): DUYGU YOK
Kullanıcı: "Korku yok sinir yok, nerde korkması lazım nerde sinirlenmesi lazım hiç birinde anlayamamışsın." Telefon kısmı ÖFKE, tek düze korku değil. Yapılacak (ses yeniden üretimi ~1.100 kredi, onay bekliyor; yüz/beden kredisiz):
| replik | duygu | ses | yüz/beden |
|---|---|---|---|
| A... Alo | korku | titrek, fısıltıya yakın | gözler kocaman, el titrer |
| Ne halısı? | şaşkın, sabır tükeniyor | "ne?" tonu, yükselir | kaşlar çatılır |
| La ne derdii! | ÖFKE | bağırış | kaşlar çatık, telefona eğilir |
| …polisi ara lütfen | çaresizlik | ses kırılır, yalvarır | omuzlar düşer |
| Ğaaaa! | ÖFKE PATLAMASI | telefona tüm gücüyle | ağız açık, boyun gergin |
| Ağ... | şok | boğazda kalan çığlık | donar |
| Kimse yok muu? | korku | yarım ses | gözler kaçar |
| Biri bağırıyor... Oh be. | rahatlama | nefes verir | omuz düşer, yarım gülümseme |
| İnsan mıyız? | panik | dil sürçer | donmuş yüz |
| Annanı sikim! | korku içinde refleks öfke | bağırış | geri sıçrar |
| Alın sizin olsun… | panik, yalvarma | hızlı, titrek | eller ileri |
Video dosyaları (`bolumler/724-16*.mp4`) commit edilmedi (kullanıcı durdurdu).
