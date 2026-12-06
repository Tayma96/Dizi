# Işık dili rehberi: gerçekçi ışık katmanları (6 Aralık 2026)

Kod: `dizi-studio/src/studio/engine/isik.tsx`. B12 sahnelerinde `p.isik[view]` ile açılır (opt-in).
**Kural değil, araç kutusu.** Her ışığın sahnede bir kaynağı (motivasyonu) olsun; ama sahne isterse doğaçlanır.

## Temel karar: sahnenin duygusu ışığı seçer
Kullanıcı notu (6 Aralık 2026): "Her zaman böyle (karanlık, soluk) olmasın; komedi sahnelerinde daha açık olmalı."

| Sahne | Anahtar | Karanlık havuzu | Renk senaryosu | Karakter kurulumu |
|---|---|---|---|---|
| Komedi, gündüz, sıcak an | **Yüksek anahtar**: gölge az, dolgu yüksek (≈1:1) | 0-0.1 | `komedi` | `komedi` |
| Normal diyalog (gece iç) | Orta: motive pratik ışık, yumuşak gölge | 0.15-0.25 | `ev_gece` / `hastane_gece` | `pratik_sicak` / `floresan` |
| Gerilim, korku | **Düşük anahtar**: sert, tek yönlü, gölge koyu | 0.4-0.8 | `korku` / `ay` | `korku_yan` / `korku_alt` / `ay` |
| Rüya, anı | Yumuşak, süt gibi siyahlar, halasyon | 0 | `ruya` | `komedi` (yumuşak) |

Korku-komedide (7/24): korku anı karanlık kurulur, komik boşalma anında ışık **değişmez**; komedi kameradan ve oyunculuktan gelir. Ama sahne baştan komediyse aydınlık çekilir. Karanlık her sahnenin varsayılanı değildir.

Kaynaklar: [ASC: Terror Through Lighting](https://theasc.com/articles/terror-through-lighting), [No Film School: korku ışığı](https://nofilmschool.com/how-to-light-horror), [No Film School: alttan ışık](https://nofilmschool.com/2018/10/horror-lighting-101-how-use-uplighting-fresh-new-ways-scare-your-audience), [Backstage: yüksek/düşük anahtar](https://www.backstage.com/magazine/article/high-key-lighting-vs-low-key-lighting-in-film-75630/), [No Film School: komedide yüksek anahtar](https://nofilmschool.com/high-key-lighting-comedy), [PremiumBeat: komedi ve yüksek anahtar](https://www.premiumbeat.com/blog/cinematography-tips-high-key-lighting), [Sony: Oliver Stapleton ("çok karanlık olursa komedi daha az komik")](https://pro.sony/en_AU/insight/cinematography-tips/scene-deconstruction-oliver-stapleton).

## Katmanlar (Klaus yöntemi)
Klaus (2019) elle çizilmiş karakterleri ayrı ışık katmanlarıyla aydınlattı: ana ışık ve gölge, ortam, kenar, sekme, ortam kapanması (AO), yüzey altı saçılma, göz parıltısı; KLaS aracı ışığı karakterin çizgisinden izletti ([befores & afters](https://beforesandafters.com/2019/11/14/heres-what-made-the-2d-animation-in-klaus-look-3d/), [AWN](https://www.awn.com/animationworld/how-klaus-uniquely-combines-cg-lighting-techniques-traditional-2d-animation), [Cartoon Brew](https://www.cartoonbrew.com/feature-film/how-klaus-draws-on-centuries-old-artistic-principles-to-push-2d-animation-forward-182325.html), [80.lv](https://80.lv/articles/klaus-look-development-simulating-3d-effects-in-2d/)). Bizde hepsi karakterin silüetinden (alfa) üretilir, karakter yürüyünce ışık da izler; kaynak konumu verilirse yön her karede yeniden hesaplanır.

| Katman | Kodda | Not |
|---|---|---|
| Ortam | `ortam: "#c8c8d2"` | Karakteri önce hafif karart; ana ışık aydınlık tarafı geri getirsin (parlaklıkta pay kalır, ten yanmaz). |
| Ana ışık + biçim gölgesi | `anahtar: {kaynak: [x, y], renk, golge, yumusak, genis}` | Aydınlık taraf **yüzeyle orantılı** aydınlanır (taban × (1+ışık)); siyahlar siyah kalır. Gölge rengi soğuk (sıcak/soğuk karşıtlığı). |
| Dolgu | `dolgu: 0..1` | Gölgeyi açar. Komedi 0.7-0.9, korku 0-0.15. |
| Kenar (rim) | `kenar`, `kenar2` | Silüeti arka plandan ayırır. İnce ve hafif tut (0.2-0.4), yoksa çıkartma gibi kontur olur. `kenar2`: ikinci renkli kaynak (alarm, TV). |
| Sekme | `sekme: {renk, guc}` | Zeminden/tezgâhtan yansıyan renk, aşağıdan. |
| Hacim (AO) | `hacim: 0..1` | Kenarlara doğru yumuşak kararma; çizim yuvarlak durur. AO ortam ışığını keser, ana ışığı değil ([not](https://derekflood.powweb.com/renderdocsDir/pipeline/compFGBG.html)). |
| Düşen gölge | `golge: {tip: "zemin" \| "duvar"}` | Zemin: yere yatan, ışığın tersine. Duvar: arkadaki duvara vuran büyük gölge (korkuda güçlü, "projected shadow"). |
| Işık havuzu | `havuz: {karanlik, kaynaklar: [{x, y, r, renk, guc, titre}]}` | Uzaklıkla sönüm; karanlık köşeler. |
| Pratik lamba | `pratik: [{x, y, r, renk, titre, sekil: "nokta" \| "tup"}]` | Kadrajdaki kaynak: beyaza yakın çekirdek + renkli hale. |
| Hüzme | `huzme: [{x, y, aci, boy, acilim, toz}]` | Pencere/kapı/fener ışığı, pus dokusu + toz zerreleri. Ancak arkadan ışık ve pusla görünür; seyrek ([ASC: Smoke and Fog](https://theasc.com/blog/shot-craft/smoke-and-fog)). |
| Pus | `pus: {renk, yogun, yon}` | Derinlik; uzak katmanları açar. |
| Titreme | `titre: floresan \| bozuk \| mum \| ates \| tv \| flas3 \| neon` | Deterministik. `bozuk` = takılan floresan (korku), `flas3` = alarm. |

## Renk sıcaklığı (motivasyon)
Tungsten/masa lambası ~2700-3200K (turuncu), gün ışığı ~5600K, floresan 3000-6000K arası ve yeşilimsi, ay ışığı mavi (aslında stilizasyon). Karışık sıcaklık bilinçli kullanılır: sıcak pratik + soğuk ortam derinlik verir ([Videomaker](https://www.videomaker.com/article/c03/18939-get-more-dynamic-lighting-with-mixed-color-temperatures)). **Yüzde ışık patlamaz (kullanıcı, 6 Aralık 2026):** karakterin kendi tasarımı "tam aydınlık" kabul edilir: ortam önce karartır, ana ışık en fazla orijinalin ~%6 üstüne kadar geri getirir (kodda kMax). Son çare olarak %93 üstüne yumuşak omuz. Kanal kanal kırpma tenin rengini sarı-yeşile kaydırır; bu yüzden ışık gücü sınırlanır. **Ten tonu kaymamalı:** ana ışık rengi nötre yakın seçilir (#ffe6c8 gibi); karakter tutarlılığı ışıktan önce gelir.

## Film katmanı (ekran uzayı, `film`)
| Ayar | Ne yapar |
|---|---|
| `renk` | `RENK` hazırları ya da `{lift, gamma, gain, kontrast, doygun}`. Gölgelere renk (lift) + parlaklara karşıt ton (gain) = split toning. Film eğrisi: S eğrisi, yumuşak omuz/ayak. |
| `halasyon` | Çok parlak noktaların çevresinde kırmızımsı hale (film emülsiyonu, [Dehancer](https://blog.dehancer.com/halation/)). 0.1-0.3. |
| `vinyet` | Doğal lens kararması. Komedi 0.1, korku 0.35-0.5. Verilmezse eski sabit vinyet kalır. |
| `grain` | Film dokusu. Sahnede `gren` zaten varsa 0 bırak. |
Kaynak: [Video Village: film görünümü](https://videovillage.com/learn/filmbox-looks/full-guide/grading), [Mixing Light: halasyon](https://mixinglight.com/color-tutorial/emulating-film-halation-in-davinci-resolve).

## Örnek (hemşire masası, gece, gerilim yükselirken)
```json
"isik": {"masa": {
  "film": {"renk": "hastane_gece", "halasyon": 0.3, "vinyet": 0.38},
  "kar": {"hem": {"kurulum": "pratik_sicak", "anahtar": {"kaynak": [205, 950]},
                  "kenar": {"kaynak": [820, 250], "renk": "#d8f0e8", "guc": 0.28},
                  "kenar2": {"kaynak": [840, 640], "renk": "#ffd23a", "guc": [[22.6, 0], [22.62, 0.9]], "titre": "flas3"}}},
  "golge": {"hem": {"tip": "duvar", "dx": 150, "dy": -60, "olcek": 1.12, "koyu": 0.32}},
  "havuz": {"karanlik": 0.24, "kaynaklar": [{"x": 205, "y": 1020, "r": 900, "renk": "#ffe0b0"}]},
  "pratik": [{"x": 205, "y": 955, "r": 26, "renk": "#ffcf8a"}]
}}
```
Aynı sahnenin komedi hali: `"kar": {"hem": "komedi"}`, `"havuz": {"karanlik": 0}`, `"film": {"renk": "komedi", "vinyet": 0.12}`, gölge `zemin`.

## Maliyet
Karakter ışığı tek SVG filtresi (karakter başına); hüzme ve pus gürültü filtresi kullanır; halasyon kareyi ikinci kez çizer. Önce birkaç kareyle (kontak sayfası) kontrol, video render yalnız teslimde.
