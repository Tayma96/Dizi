# Kamera dili rehberi: korku, komedi, korku-komedi (6 Aralık 2026)

Kod: `dizi-studio/src/studio/engine/kamera.tsx`. **Kural değil, araç kutusu.** Kullanıcı: "tek tipe gitmesin, kesin kurallar olmasın; o an daha iyi bir çekim yolu varsa doğaçlama." Aşağıdakiler profesyonel filmlerde işe yarayan kalıplar; sahne başka bir şey istiyorsa o yapılır.

## Temel ilke: her hareketin bir nedeni olsun
Kamera ya bir karakterin duygusunu taşır (yaklaşma = içine girme, uzaklaşma = yalnızlık), ya izleyiciye bilgi verir/saklar (ifşa, negatif alan), ya da tempoyu belirler (sabit = gerilim/deadpan, savurma = enerji). Nedensiz hareket "video" gibi durur; motive edilmiş hareket "film" gibi.

## KORKU
Kaynak özeti: korku, görünmeyene dayanır; boş alan, fazla uzun tutulan plan, yavaş ve "insan dışı" kamera izleyiciyi tedirgin eder. Sıçratma sükûnetle başlar, ertelenir, ani ifşa ve ses vuruşuyla patlar ([No Film School: kamera ve gerilim](https://nofilmschool.com/cinematography-camera-horror), [Den of Geek: negatif alan](https://www.denofgeek.com/?p=68353), [Horror Homeroom: Flanagan ve negatif alan](https://www.horrorhomeroom.com/mike-flanagans-devotion-to-negative-space/), [It Follows atmosfer](https://nofilmschool.com/2017/02/it-follows-halloween-and-building-atmosphere-horror), [Jump scare anatomisi](https://www.backstage.com/magazine/article/jump-scare-examples-advice-78226/), [Carleton: sessizlik](https://carleton.ca/news/story/frightful-films-conjure-terror-quiet/), [StudioBinder: dolly zoom](https://www.studiobinder.com/blog/dolly-zoom/)).

| Araç | Kodda | Ne zaman |
|---|---|---|
| Negatif alan | `kadraj(..., {yer: 0.22 / 0.78, tepe: 0.25})` | Karakter kenarda, boş koridor/kapı/karanlık büyük. İzleyici boşluğu tarar. Boşluk bazen doldurulur, çoğu zaman doldurulmaz (beklenti gerilimi). |
| Fazla uzun tutuş | `HAREKET.sabit` + `elde: ELDE.nefes` | Normalden 1-2 sn uzun tut: "bir şeyler yanlış" hissi. |
| Sürünme (creep in) | `HAREKET.surunme` (ease `surun`) | %4-10 fark edilmeyen yavaş itme. Diyalog altında bile. |
| Geri sürünme | `HAREKET.geriSurunme` | Karakteri büyük, karanlık mekânda yalnız bırak. |
| İnsan dışı gözlemci | `HAREKET.gozlemci` (ease `sabit`, el titreşimi 0) | Açılış, mekân taraması: "kim bakıyor?" |
| Bakıp dönme (pan ifşa) | `HAREKET.panIfsa` | Kamera başka yere bakar, geri döner: ikinci bakışta bir şey vardır (ya da yoktur: sahte gerilim). |
| Hollanda açısı | `HAREKET.hollanda` (yavaş akan roll) | Akıl/denge bozulurken; sabit eğik kare yerine yavaşça yatan ufuk. |
| Dolly zoom | `HAREKET.dollyZoom` (`dz`) | Fark etme/dehşet anı: konu sabit, dünya üstüne kapanır. Sezonda nadir (1-2 kez). |
| Odak kaydırma | `HAREKET.odakKaydir` (`odak`, `acik`) | Netlik ön plandan arkadaki figüre geçer: "orada". |
| POV / takipçi | `takip` + yakın `Katman` (ön plan engeli) + `ELDE.tedirgin` | Tehdidin gözünden, eşya arkasından, yarı kapalı kadraj. |
| Sıçratma | `korkuSicratma({sukunet, ifsa, once, sonra})` | Sükûnet (kamera durur, ses kısılır) → erteleme (beklenenden geç) → ani ifşa + `darbe` + ses vuruşu. `sessizVurus: true`: sessiz beliriş (daha rahatsız edici). |
| Panik | `ELDE.kosu` / `ELDE.panik` + `darbe` | Kaçış, saldırı. Adım vuruşu otomatik. |

## KOMEDİ
Kaynak özeti: Edgar Wright çizgisi = savurma, çarpma zum, kadraja komik giriş/çıkış, eşleşen geçişler, milimetrik zamanlama; belgesel komedisi (The Office) = ani zum ile "kamera da gördü" hissi, kameraya bakış; Wes Anderson/Tati = simetrik, sabit, geniş plan ve deadpan ([PremiumBeat: Edgar Wright'ın 8 tekniği](https://www.premiumbeat.com/blog/8-comedy-techniques-edgar-wright-does-right), [No Film School: Wright fiziksel komedi](https://nofilmschool.com/2014/05/edgar-wright-physical-comedy-using-cinematography), [Whip pan](https://en.wikipedia.org/wiki/Whip_pan), [Whip zoom](https://en.wikipedia.org/wiki/Whip_zoom), [The Office görüntü yönetimi](https://nofilmschool.com/the-office-cinematography), [StudioBinder: Wes Anderson simetrisi](https://www.studiobinder.com/blog/wes-anderson-symmetry/)).

| Araç | Kodda | Ne zaman |
|---|---|---|
| Geniş sabit plan | `kadraj(..., "GP" / "UGP")` + `ELDE.tripod` | Fiziksel gag: kurulum ve sonuç aynı karede görülsün. Kamera kıpırdamaz; komik olan oyuncu. |
| Deadpan tutuş | `komediVurus({tip: "tut"})` | Vuruştan sonra tepkiye kes ve 1-1,5 sn TUT. Erken kesme şakayı öldürür. |
| Çarpma zum | `HAREKET.carpmaZum` / `komediVurus({tip: "carp"})` | Fark etme, panik, punchline. Hafif aşıp oturur. |
| Belgesel ani zum | `HAREKET.belgeselZum` (ease `belgesel`) | Garip an, utanma; kamera "gördü". Kameraya bakışla birleşince güçlü. |
| Savurma | `HAREKET.savurma` (+ hareket bulanıklığı) | Konuşandan tepki verene; savurmanın ortasında kesme gizlenebilir. |
| Çekilerek ifşa | `HAREKET.cekilIfsa` / `komediVurus({tip: "cekil"})` | Yakında normal görünen durum, geri çekilince saçma çıkar. |
| Kadraja giriş/çıkış | sabit kadraj + karakter hareketi | Kamera beklerken bir şey/biri kadraja girer. |
| Sahte destan | `HAREKET.sahteDestan` | Önemsiz şeye dramatik sürünme: gerilim dilini alaya alır. |
| Simetri | `yer: 0.5`, roll 0 | Deadpan, ciddiyet taklidi. |

## KORKU-KOMEDİ (7/24'ün türü)
Shaun of the Dead çizgisi: korkuyu **ciddi** çek, sonra komediyle boşalt. Gerilim kamerası (sürünme, negatif alan, sessizlik) kurar; komedi kamerası (sabit geniş, çarpma zum, deadpan tutuş) boşaltır ([Shaun of the Dead görüntü analizi](https://colorculture.org/shaun-of-the-dead-cinematography-analysis/), [Collider](https://collider.com/shaun-of-the-dead-defines-horror-comedy/), [Evil Dead shaky cam](https://nofilmschool.com/sam-raimi-shaky-cam-evil-dead-origin)).
- Kalıp: sürünme + sessizlik → sıçratma beklentisi → vuruş komik çıkar (yaratık twerk yapıyor) → kamera **sabitlenir ve tutar** (deadpan) ya da çarpma zum ile tepkiye.
- Gerçek tehlike anlarında (ölüm, yaralanma) komedi kamerası kullanılmaz; kamera yaklaşır ve ciddileşir.
- Aynı numara üst üste kullanılmaz: bir bölümde en fazla bir dolly zoom, çarpma zum da seyrek (dozu kaçarsa ucuzlar).

## Dikey (9:16) notları
- Ölçekler dikeye göre ayarlı: karakterin görünen kısmı ekranın ~%45'i; alt kısım ön plan ve altyazıya kalır.
- Yatay kayma dikeyde kısa sürer; derinlik için `Katman` (duvar 1.5-2, ön plan 0.6-0.8) şart, yoksa kayma "düz resim kaydırma" gibi durur.
- Dikey kadrajın gücü yükseklik: vinç/tilt ifşaları (yukarıdaki şey, kapının üstü, merdiven) yatayda olduğundan etkilidir.
- Odak kaydırma için karakterler de `<Katman derinlik={1}>` içinde olmalı.

## Biçim (sahne kodu: `p.kamera2[view]`, `p.elde[view]`, `p.darbe[view]`)
```json
"kamera2": {"masa": [
  {"t": 17.1, "kisi": "hem", "olcek": "DP"},
  {"t": 19.9, "kisi": "hem", "olcek": "BP", "yer": 0.47},
  {"t": 22.62, "odak": 1, "acik": 5},
  {"t": 23.0, "odak": 1.7, "dz": 1.25, "ease": "yavasla"},
  [24.8, 1010, 990, 1.03, 0, "film"]
]},
"elde": {"masa": [[17.1, 0.2], [22.7, 0.55]]},
"darbe": {"masa": [[22.62, 0.3, 0.4]]}
```
