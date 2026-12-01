# İzlenme ve tutundurma stratejisi (plan ve süreç)

Tarih: 1 Aralık 2026.

**Sorun (kullanıcı verisi):** izleyicinin %50'si ilk 5 sn'de gidiyor, ortalarda %15–20 kalıyor, sonda %4. Hedef: %80–90.

**Gerçekçi not:**
- 15–30 sn'lik Reels'te %45'in üstü iyi, 30–60 sn'de %40'ın üstü iyi sayılıyor ([Viralo](https://viralo.studio/blog/video-retention-rate-benchmarks-2026), [Retensis](https://retensis.com/blog/good-instagram-reels-retention-rate)).
- %80–90 ancak kısa (≤20 sn) parçalarda ve döngüyle (tekrar izleme %100'ü aşar) mümkün.
- Bu yüzden strateji iki yönlü: **parçaları kısaltmak** ve **her saniyeyi doldurmak**.

## 1. Teşhis: bizde izleyici nerede kaçıyor

| Kaçış noktası | Bizdeki sebep | Çözüm |
|---|---|---|
| 0–3 sn | Kararmadan açılma, mekân kuran yavaş çekim, sessiz ilk saniye, karanlık kare | İlk karede yüz + hareket + ses + okunur yazı. Çatışmayla başla, bağlamla değil ([Golden 3 seconds](https://hailuoshe.com/blog/golden-three-seconds-hook)). |
| Orta | 4 sn'yi aşan ölü anlar, uzun yürüyüşler, aynı ölçeğin tekrarı | 2–3 sn'de bir değişim (yeni bilgi, duygu, çekim). Saniye saniye grafik ([MrBeast rehberi](https://www.tubefilter.com/2024/09/17/mrbeast-internal-production-guide-leaked-key-points/)). |
| Son | 40–60 sn'lik parçalar, kapanış kartları, sonu belli olan anlar | 20–35 sn'lik parçalar. Çözümden bir vuruş önce kes. Son kare ilk kareye bağlanır (döngü). |

## 2. Üretim kuralları (her parça)

1. **0.0 sn:** en güçlü an önden (flash-forward / cold open). Yazı en geç 0,3 sn'de ekranda, telefonda okunur büyüklükte.
2. **İlk 3 sn'de soru:** izleyici "ne oldu / ne olacak?" diye sormalı (bilgi boşluğu, [Loewenstein](https://www.cmu.edu/dietrich/sds/docs/golman/the-demand-for__and-avoidance-of__information.pdf)).
3. **Değişim:** 2–3 sn'de bir. 4 sn'den uzun sessizlik ya da hareketsizlik yok (korku hazırlığındaki bilinçli 1–1,5 sn sessizlik hariç).
4. **Korku:** sessizlik + yanlış yönlendirme + darbe ([Frontiers](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2025.1569394/full)). Korku zirvesinden hemen sonra gülme ([PubMed](https://pubmed.ncbi.nlm.nih.gov/38840335/)).
5. **Arkadaşına at anı:** tek başına anlaşılan 3–5 sn'lik alıntılık an. Instagram'da gönderim en güçlü erişim sinyali ([Mosseri](https://www.socialmediatoday.com/news/instagram-shares-algorithm-2025/738034/)).
6. **Son 3 sn:** asılı son + ekranda tek soru (yorum tetikleyici). Kapanış kartı ≤1,5 sn.
7. **Parlaklık:** karanlık sahnede bile yüz ve odak noktası okunur. Telefonda karanlık kare = kaydırma.
8. **Süre:** parça 20–35 sn. Uzun sahne iki parçaya bölünür, bölünme noktası bir asılı son olur.
9. **Seri:** "Bölüm X · Parça Y" tutarlı başlık ve kapak. Seri tüketim bağı güçlendirir ([TxState](https://digital.library.txstate.edu/items/63a6fc40-0b53-424d-8a8c-3f17b92ce553)).

## 3. Parça başına süreç (kusursuz hat)

1. **Senaryo (kullanıcı)** → senarist yardımcısı rolü (ana oturum):
   - 2 kanca alternatifi;
   - saniye saniye vuruş tablosu;
   - "arkadaşına at" anı;
   - asılı son.
2. **Ön denetim, render öncesi:**
   - vuruş tablosunda 4 sn'yi aşan boşluk var mı?
   - ilk kare tek başına anlaşılıyor mu?
   - yazılar okunur mu?
3. **Ses:** kuru çalıştırma → kredi bildirimi → üretim → Whisper kontrolü.
4. **Görüntü:** kontak sayfası (0, 1, 3, 5 sn ve her vuruş) → düzeltme → render (−14 LUFS).
5. **Yayın:**
   - iki kanca sürümü Meta **deneme Reels** ile takip etmeyenlere ([Meta](https://about.fb.com/news/2024/12/trial-reels-try-content-non-followers/));
   - 24 saat sonra 3 sn izlenme ve ortalama izlenme süresi karşılaştırılır, kazanan ana hesaba;
   - TikTok'ta "Parça 2" serisi.
6. **Ölçüm (24/72 saat):**
   - 3 sn izlenme;
   - ortalama izlenme %;
   - grafikte düşüş saniyeleri;
   - gönderim/erişim;
   - beğeni/erişim;
   - yorum.
   Düşüş saniyeleri bir sonraki parçanın vuruş tablosuna not edilir (`docs/diziler/724/raporlar/olcum.md`).

## 4. B11 için hızlı kazanım (öneri, onay bekliyor)
B11'in 3 parçası yeniden kurgulanabilir. Bu, B1–B10 için de aynı sırayla denenebilir:
- en güçlü anı önden alma (çığlık, irin, toynak);
- ölü saniyeleri kırpma;
- 20–30 sn'lik parçalara bölme.

## 5. B12 final planı
- Senaryo önerileri: `docs/diziler/724/b12-senaryo-onerileri.md` (S1 önerilen).
- 5 parça × 25–45 sn. Her parça bağımsız kancalı.
- Bölüm sonunda birleşik "tam final" sürümü; uzun izleme için YouTube'a.
- Bağlayıcı kullanıcı akışı ve [K]/[Ö] ayrımı korunur. Kredi tavanı kullanıcı kararı.
