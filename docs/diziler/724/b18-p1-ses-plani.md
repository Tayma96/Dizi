# B18 Parça 1: replik, duygu ve tepki planı (ses)

Kullanıcı (10 Aralık 2026): "gereksiz kredi harcamamak için repliklere duygulara tepkilere hepsini iyice planla öyle yap."
İlke: her replik **tek üretim** (generations_count 1), model `eleven_v3` (Türkçe + ses etiketleri), yeni hesap MCP üzerinden.
Kelimeler kullanıcı metninden AYNEN; köşeli parantezler yalnız ses yönergesi (okunmaz). Dosyalar: `dizi-studio/public/voice/724-19-p1/<id>.mp3`.

## Sesler
| Karakter | Ses | voice_id | Neden |
|---|---|---|---|
| Ece | Nazlı (B1'den beri Ece) | `o9DOmAyPjfFu8AfoFAnM` | süreklilik |
| Eray | Erdo - Natural & Excited | `KYsh8S7c7ErpEjskLHAc` | doğal, rahat, "kuru espri" tonu; Eray'ın umursamaz rahatlığı |
| Rakun | kayıt (R1–R6), Voice Changer: Efe | `nhdKQlPtAiGaPMemdVVb` | kullanıcının kaydı, aynı söyleyiş |

Eray'ın kayıttan "sus" ve "olm sussana" sözleri Voice Changer ile Erdo sesine çevrilir (aynı söyleyiş; yapay Eray replikleriyle aynı ses olsun diye). Dosya adları aynı kalır: `public/ses/b18/eray_E1_sus.wav`, `eray_E2_olm_sussana.wav`.

## Replikler (sırayla)
| id | Kim | Metin (aynen) | v3 girdisi | Duygu / niyet | Tahmini süre |
|---|---|---|---|---|---|
| E01 | Ece | oha, oha çok güzelim lan, baya iyiyim | `[amazed, quietly to herself] Oha... oha, çok güzelim lan... [smug] baya iyiyim.` | Ön kamerada kendine âşık; ilk "oha" gerçek şaşkınlık, ikinci "oha" keyif, "baya iyiyim" kendinden memnun, alçak ses (marketde kimse yok sanıyor) | 3,2 sn |
| E02 | Ece | ıhım | `[clears throat awkwardly] Ihım.` | Yakalanma telaşı, sahte boğaz temizleme; kısa | 0,6 sn |
| E03 | Ece | hoş geldinizz | `[overly sweet, customer-service voice] Hoş geldinizz!` | Az önceki utancı örten abartılı kasiyer tatlılığı; son "z" uzar | 1,2 sn |
| R01 | Eray | Teşekkürler hoş buldum | `[casual, relaxed] Teşekkürler, hoş buldum.` | Rahat, umursamaz, hafif cool | 1,5 sn |
| E04 | Ece | ay ne tatlı o evcil mi? | `[delighted, high-pitched] Ay ne tatlı! O evcil mi?` | Rakunu görünce eriyor; "ay" yükselir | 1,8 sn |
| R02 | Eray | yok otostop çekti kıramadım aldım | `[deadpan, completely serious] Yok, otostop çekti, kıramadım aldım.` | Tam ciddi yüz, şaka olduğunu belli etmez | 2,4 sn |
| E05 | Ece | nasıl yani? | `[confused] Nasıl yani?` | Gerçekten anlamadı; düz, kısa | 0,9 sn |
| R03 | Eray | ablacım dalga mı geçiyon evcil tabi | `[mock-offended, fast] Ablacım dalga mı geçiyon, evcil tabi!` | "Sen nasıl anlamazsın" alınganlığı; hızlı | 2,4 sn |
| E06 | Ece | 1200 tl | `[bored, routine] Bin iki yüz te le.` | Kasiyer rutini, monoton (bir sonraki bağırışla kontrast) | 1,3 sn |
| E07 | Ece | lan şaka gözlüğü gel buraya ne aldın sen | `[shouting, angry] Lan şaka gözlüğü! Gel buraya, ne aldın sen?!` | Fark edişin patlaması; "Lan" en yüksek | 2,6 sn |
| E08 | Ece | parasını ödeyin | `[shouting after them] Parasını ödeyin!` | Kaçanların arkasından, tezgâhın üstüne eğilerek | 1,3 sn |
| (kayıt) | Rakun/Eray | ÖDEMEYECEĞİZ! · sus · ödeyemeyikk · paramuz bitti · ödeyemeyuk · icra gönderin yarın · ödeyemeyuk · olm sussana | kayıt | Kaçış boyunca; kayıttaki sıra ve zamanlama (9,1 sn) | 9,1 sn |

"1200 tl" metne `Bin iki yüz te le` diye yazılır: rakamı ve kısaltmayı modelin yanlış okumasını önlemek için (söylenen söz aynı).

## Tepkiler (sözsüz, görüntü planında)
- E01 sırasında: Ece telefonu yaklaştırır, dudak büzer; zil = donma (0,3 sn), sonra telefonu indirip toparlanma, E02.
- R02 sonrası: Ece'nin boş bakışı (yarım saniye sessizlik) → E05.
- R03 sırasında: rakun facepalm + kafa sallama (kullanıcı metni).
- E06 → E07 arası: Ece'nin bakışı rakuna kayar (önce göz, sonra baş).
- Kaçış: kayıt sesleri; kapı açılmaz, cam çarpması (efekt, ücretsiz kütüphane), düşüş, baygınlık.

## Maliyet
Yaklaşık 255 karakter metin + etiketler → tahmini ~300 kredi; Voice Changer (2 kısa kayıt) ~20 kredi. Üretimden önce `estimate_only` ile kesin rakam alınır. Tekrar çekim yok; bir replik bozuk çıkarsa yalnız o replik, kullanıcıya bildirilerek.

## Üretim sonucu (10 Aralık 2026)
Kullanıcı: "planlı üret … duygular hisler tepkiler hepsini düzgün üret" + "Doğal olsun, doğallığı seviyorlar" → etiketler sadeleştirildi (abartı yok). `eleven_v3`, her replik tek üretim, ElevenLabs flow "B18 P1 replikler".
| id | Gönderilen metin | Süre | Kredi |
|---|---|---|---|
| E01 | `[softly] Oha... oha, çok güzelim lan... [chuckles] baya iyiyim.` | 3,97 | 32 |
| E02 | `[clears throat] Ihım.` | 1,96 | 11 |
| E03 | `[warmly] Hoş geldinizz.` | 1,41 | 12 |
| R01 | `[casual] Teşekkürler, hoş buldum.` | 1,49 | 16 |
| E04 | `[happy] Ay ne tatlı... o evcil mi?` | 2,43 | 17 |
| R02 | `[casual] Yok, otostop çekti, kıramadım aldım.` | 2,12 | 22 |
| E05 | `[confused] Nasıl yani?` | 1,07 | 11 |
| R03 | `[sarcastic] Ablacım dalga mı geçiyon, evcil tabi.` | 2,12 | 24 |
| E06 | `[tired] Bin iki yüz te le.` | 1,96 | 13 |
| E07 | `[angry] [shouting] Lan şaka gözlüğü, gel buraya! Ne aldın sen?` | 2,51 | 31 |
| E08 | `[shouting] Parasını ödeyin!` | 1,49 | 14 |
Voice Changer (Erdo): eray_E1_sus 3 + eray_E2_olm_sussana 9 = 12 kredi. Rakun Voice Changer (Efe) 76 kredi. **B18 toplam: 291 kredi** (yeni hesap, 40.000'den).
Whisper (medium) denetimi: 11 replik doğru okundu.

## v4 ile yeniden üretim (10 Aralık 2026)
Kullanıcı: "Hep v4 kullanacaksın, v3 yok, en iyi kalite hangisiyse o" + "Hepsini v4 ile üret". 11 replik aynı metin/etiketlerle `eleven_v4` ile yeniden üretildi (E07 ve E08'de etiket `[angry] [shouting]`, E07 metni `LAN şaka gözlüğü! Gel buraya! Ne aldın sen?!`). Ölçüm: v3'te bağırışlar konuşmadan yalnız ~3 dB yüksek ve perde ~300 Hz idi; v4'te E07 408 Hz / −13,7 dB, E08 372 Hz / −12,3 dB, sakin replikler −19…−26 dB (gerçek dinamik). Whisper (medium) 11/11 doğru. Maliyet: E07 32 + kalan 10 için 176 = 208 kredi. v3 sürümleri kullanılmaz (scratchpad'de arşiv). **B18 toplam: 499 kredi.**
Süreler (v4): E01 4,00 · E02 1,60 · E03 1,20 · R01 1,92 · E04 2,56 · R02 2,88 · E05 1,36 · R03 2,96 · E06 1,92 · E07 3,04 · E08 1,44.

## Revizyon (11 Aralık 2026, kullanıcı geri bildirimi)
- R5 "İcra" "ijğa" gibi duyuluyordu: Efe sesiyle v4 TTS yeniden üretildi (`[desperate] [shouting] İcra gönderin, yarın!`, 22 kredi; Whisper: "İcra gönderin! Yarın!").
- Kaçış kaydı kısaltıldı: `public/ses/b18/rakun_kacis.wav` (6,15 sn) = R1 + R2 + R3 + yeni R5. R4/R6 ("ödeyemeyuk" tekrarları) çıkarıldı; böylece Eray'ın "olm sussana"sı artık hiçbir şeyle çakışmıyor (kayıt içi 6,20–7,30, BONK 7,42).
- Yeni hesap toplam harcama: **521 kredi**.

## Son durum (11 Aralık 2026)
- Kullanıcı kısaltılmış kaydı beğenmedi: **eski tam kayıt (R1–R6) birebir geri kondu**; `rakun_kacis.wav` kullanılmıyor.
- Eray'ın "olm sussana"sı temiz yeniden üretildi (v4, `[annoyed] [harshly] Olm, sussana!`, 16 kredi) ve R6'dan sonraya (kayıt içi 9,15–10,83) alındı.
- Son 10 sn kısmi render + ekleme ile teslim edildi. P1 toplam: **537 kredi**. P2: 312 kredi. Yeni hesap genel toplam: **849**.
