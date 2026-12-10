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
