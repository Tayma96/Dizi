# 7/24 B20 FİNAL — ses planı (dosyalar `724-21-*`)

15 Aralık 2026 · ses yönetmeni. Temel: `b20-senaryo.md` Senaryo v4 + ana oturum kararları, `b20-senarist-notu.md` (söyleyiş, etiket, tempo, sessizlik). Kullanıcı metni ve replikler aynen; **altyazı sütunu senaryodaki metnin birebiridir**, v4 istemi yalnız söyleyiş/telaffuz içindir (etiketler altyazıya girmez).
Model: **`eleven_v4`** (her replik tek üretim, `generations_count 1`). Yol: ElevenLabs MCP (skill §5). Kredi: B20 tavansız, onay sorulmaz; hesap asla aşılmaz (önce bakiye: 37.507 kredi kaldı, payg aşımı 0).
Çıktı: replikler `dizi-studio/public/voice/724-21/<ID>.mp3` (−16 LUFS, baştaki sessizlik kırpılmış) + `manifest.json` (kelime zamanı + Türkçe dudak senkronu) · efekt/müzik `dizi-studio/public/ses/b20/`.

## 1. Oyuncu–ses eşleşmesi (aynı karakter aynı kimlik)
| Karakter | Ses | voice_id | Not |
|---|---|---|---|
| Ece | Nazlı Yeni | `o9DOmAyPjfFu8AfoFAnM` | B1–B19 aynı ses. Rüyada çocuk korkusu; gerçekte alçak, kısa, `[whispers]`/`[shy]`, çocuksu sevinç |
| Anne | anne724 | `JgYekNWmelei0oWTtYie` | B1–B13 annesi. Rüyada bitkin, teslim |
| Elif | Aura (Versatile & Expressive) | `wYM8FTSOj72VzJ7kgprn` | B9–B10 Elif'in sesi. Üç repliği üç ayrı soğukluk: soğuk → alaycı → umursamaz |
| Deniz (doktor, anlatıcı) | Miren | `Nrelr6S9zIOMdQDRRk7Z` | B18'deki Deniz'le aynı kişi. Bu kez yorgun, sıcak, yakın mikrofon; cümle sonları düşer |
| Meriç (son doktor) | Ferhat | `n098FBfZ6R6xoT1fshLi` | B19 sesi; tonu B19'un tersi: yumuşak, dinleyen |
| Baba (Sabri, yaşlı, sarhoş) | Nihat | `MuOq11XzQTthwLhmGZ2V` | B1–B16 Sabri; ağır, mahcup, peltek. Komik değil |
| Bahçıvan (yaşlı Türk) | Ergun Kalbak | `0DihkedLJYKoWg7H1u4d` | Yeni ses (60 yaş, tok). Lider cücenin sesi (Emin) KULLANILMAZ |
| Berkay, hemşire, çocuk Ece, Mert | — | — | sessiz |

Aynı sahnede iki karakter aynı sesi almıyor (Deniz–Meriç, Elif–Anne–Ece ayrışık).

## 2. Replikler
Hedef süre = senaryodaki plan süresi (senarist ayarlarıyla). `fx`: miks önerisi (görüntü yönetmeni/kurgu uygular).

### P1 · Rüya (dizinin tonu: geniş salon yankısı, ses biraz "büyük")
| ID | Kim | Altyazı | Duygu / alt metin | v4 istemi | Hedef | fx |
|---|---|---|---|---|---|---|
| A01 | Anne | — (çığlık) | acı, duvar ardı; ninniyi ortasından keser | `[screaming in pain] Aaaaaahhh!` | 1,5 | duvar ardı (alçak geçiren 1,8 kHz) |
| E01 | Ece | Anneee! | uyku sersemi + panik refleksi; ilk "A" nefesle başlar, sonu çatlar | `[gasps] [panicked] [screaming] Anneee!` | 1,2 | salon yankısı |
| E02 | Ece | — (nefes) | FPS: dört kısa irkilme çekişi | `[gasps] [breathless] Hhh... [gasps] hhh... [gasps] hhh... [gasps] hhh.` | 2,5 | yakın |
| A02 | Anne | Kızımı bırakın onun suçu yok bana ne isterseniz yapın | teslimiyet; tek derdi kızı; üç parça, "yapın" neredeyse fısıltı | `[weak] [exhausted] [pleading] Kızımı bırakın... [short pause] onun suçu yok... [short pause] [whispers] bana ne isterseniz yapın.` | 4,0 | hafif salon |
| L01 | Elif | Kes sesini kocakarı | sıkılmış, eğlenmiyor bile; kısa ve kesik | `[cold] [dismissive] Kes sesini, kocakarı.` | 1,6 | — |
| E03 | Ece | An.. Anneme dokunmayın! | dil tutulur; "An.."dan sonra takılma, ikinci yarı incelen çaresiz haykırış | `[terrified] [trembling voice] An... [short pause] [desperate] [shouting] Anneme dokunmayın!` | 2,5 | — |
| L02 | Elif | Her şeyin bu kadar kolay biteceğini mi düşündün sen kıyamamm | kediyle oynar gibi, gıcık; "kıyamamm" bebek konuşması gibi uzar | `[mocking] [teasing] Her şeyin bu kadar kolay biteceğini mi düşündün sen... [mockingly, in baby talk] kıyamaaamm.` | 3,5 | — |
| E04 | Ece | Ne istersen yaparım, bırak annemi. | 8 yaşında çocuk pazarlığı; "bırak"tan önce yutkunma, "annemi"de ses kırılır | `[pleading] [desperate] Ne istersen yaparım... [gulps] [voice breaking] bırak annemi.` | 3,0 | — |
| L03 | Elif | Bırakalım mı? Peki. | karar çoktan verilmiş; "Peki." düz, tek | `[amused] Bırakalım mı? [pause] [flatly] Peki.` | 2,0 | — (müzik "Peki."de kesilir) |
| E05 | Ece | Hayıııırrr! | nefes bitene kadar feryat; P2'ye kesintisiz taşar | `[anguished] [screaming] Hayıııırrr!` | 2,5–3 | P1: geniş yankı + uzaklaşma; **P2: aynı kayıt kuru, küçük oda** |

### P2 · Uyanış (gerçeklik: kuru, yakın, yankısız)
| ID | Kim | Altyazı | Duygu | v4 istemi | Hedef |
|---|---|---|---|---|---|
| E06 | Ece | — (nefes) | nerede olduğunu çözmeye çalışan hızlı nefes | `[panting] [breathless] Hhh... hhh... hhh...` | 2,0 |
| E07 | Ece | Annem... annem salonda... | Deniz'e güven; cümle havaya; ikinci "annem" daha küçük | `[whispers] [trembling voice] Annem... [softly] annem salonda...` | 2,5 |
| D01 | Deniz | Biliyorum, Ece. Biliyorum. | çok duymuş, yatıştırıcı; ikincisi daha alçak | `[softly] [soothing] Biliyorum, Ece. [pause] [whispers] Biliyorum.` | 2,2 |
| M01 | Meriç | Annesine haber verelim mi? | iyi niyet, bilgisizlik | `[concerned] [softly] Annesine haber verelim mi?` | 1,6 |
| D02 | Deniz | Annesi on üç yıl önce öldü. | vurgusuz, bilgi gibi; acıyı izleyici kurar | `[quietly] [matter of fact] Annesi on üç yıl önce öldü.` | 2,0 |

### P3 · Ece kim? (Deniz yakın mikrofon; V.O. ile kameradaki ses aynı yakınlıkta)
| ID | Kim | Altyazı | Duygu | v4 istemi | Hedef |
|---|---|---|---|---|---|
| D03 | Deniz | Ece Yıldız. Yirmi bir yaşında. Dört ay önce geldi. | devir teslim, yorgun-sıcak; aralarda nefes | `[tired] [warmly] Ece Yıldız. [short pause] Yirmi bir yaşında. [short pause] Dört ay önce geldi.` | 3,5 |
| D04 | Deniz (V.O.) | Yatış formunu kendisi imzaladı. Bana ilk söylediği şuydu: | "kendisi" vurgulu (kalemi kaptığı kare) | `[tired] [quietly] Yatış formunu KENDİSİ imzaladı. [short pause] Bana ilk söylediği şuydu...` | 3,6 |
| E08 | Ece (4 ay önce) | Sanırım deliriyorum. | şaşkın DEĞİL; sakin ve kesin (ürperten sakinlik) | `[quietly] [calm] [matter of fact] Sanırım deliriyorum.` | 1,6 |
| M02 | Meriç | Ailesi? | profesyonel merak, nazik | `[gently] Ailesi?` | 0,8 |
| D05 | Deniz | Annesi o sekiz yaşındayken öldü. | alçak | `[quietly] [sad] Annesi o sekiz yaşındayken öldü.` | 2,2 |
| D06 | Deniz (V.O.) | Tedavi parasını ödeyemediler. Hastane taburcu etti. Birkaç ay sonra... | yarıda kalan cümle = annenin ölümü | `[quietly] [sad] Tedavi parasını ödeyemediler. [short pause] Hastane taburcu etti. [pause] [softly] Birkaç ay sonra...` | 6,5 |
| D07 | Deniz | Babası Sabri. Bir markette gece kasiyeriydi. Kovuldu. | yargılamamaya çalışıyor; "kovuldu"da bakış kaçar | `[tired] Babası Sabri. [short pause] Bir markette gece kasiyeriydi. [pause] Kovuldu.` | 3,8 |
| D08 | Deniz (V.O.) | Evden hiç gitmedi... ama hiç orada da olmadı. | alçalma (yargı); kırılma YOK | `[quietly] Evden hiç gitmedi... [pause] ama hiç orada da olmadı.` | 3,5 |
| D09 | Deniz (V.O.) | Pek gelmez. | düz, kısa | `[quietly] [flatly] Pek gelmez.` | 1,0 |
| D10 | Deniz (V.O.) | Yeleğini o giyiyor. | düz, "o"da hafif vurgu | `[softly] Yeleğini O giyiyor.` | 1,4 |

### P4 · Geceler
| ID | Kim | Altyazı | Duygu | v4 istemi | Hedef |
|---|---|---|---|---|---|
| D11 | Deniz | Geceleri uyumuyor. | ping pong başlar | `[tired] [warmly] Geceleri uyumuyor.` | 1,2 |
| M03 | Meriç | Ne yapıyor? | merak | `[curious] Ne yapıyor?` | 0,8 |
| D12 | Deniz | Çalışıyor. | yarım gülümseme, Ece'yi seviyor | `[softly] [with a faint smile] Çalışıyor.` | 0,9 |
| D13 | Deniz (V.O.) | Sakinleşsin diye hemşire masaya oturtuyor. O orayı kasa sanıyor. | şefkat; "kasa" bip'le aynı anda | `[softly] Sakinleşsin diye hemşire masaya oturtuyor. [short pause] O orayı kasa sanıyor.` | 4,5 |
| D14 | Deniz (V.O.) | Kartı okutanı göremiyor. Ona göre kapı kendi açılıyor. | sakin açıklama | `[softly] Kartı okutanı göremiyor. [short pause] Ona göre kapı kendi açılıyor.` | 4,0 |
| D15 | Deniz (V.O.) | Kurallarını panodan ezberledi. | kısa, panoyu ezmez | `[softly] Kurallarını panodan ezberledi.` | 1,8 |
| D16 | Deniz (V.O.) | Gördüğü her şeyi oraya taşıyor. | "her şeyi" son eşleşme karesine | `[quietly] Gördüğü her şeyi oraya taşıyor.` | 2,0 |
| D17 | Deniz | Sabah 07:30'da panjurlar kalkınca... hepsi biter. | "biter" neredeyse rahatlama | `[softly] Sabah yedi otuzda panjurlar kalkınca... [pause] [relieved] hepsi biter.` (telaffuz: 07:30 = "yedi otuz") | 3,2 |
| D18 | Deniz | Çok ürkek bir kız. | tanım; J-kesme | `[gently] Çok ürkek bir kız.` | 1,3 |
| D19 | Deniz (V.O.) | Geçen gün bir hasta yakını çikolatasını uzattı. Ondan bile korktu. | kullanıcı metni; şefkatli hüzün | `[quietly] Geçen gün bir hasta yakını çikolatasını uzattı. [short pause] Ondan bile korktu.` | 4,2 |
| D20 | Deniz (V.O.) | Küçücük bir hamamböceği gördü, yere yığıldı. | "küçücük" ince vurgu | `[quietly] [sad] Küçücük bir hamamböceği gördü... yere yığıldı.` | 3,0 |
| D21 | Deniz (V.O.) | Saatlerce ağladı. | Ece yere oturduktan sonra | `[quietly] [sad] Saatlerce ağladı.` | 1,4 |
| E09 | Ece (canlandırma) | — (ağlama) | bölümdeki tek ağlama; kelime yok, sessiz hıçkırık, omuz sarsılması | `[crying softly] [sobbing quietly] Hıh... hıı... [sniffles] hıh... hııı...` | 4,0 |

### P5 · Bahçe, Mert, baba
| ID | Kim | Altyazı | Duygu | v4 istemi | Hedef |
|---|---|---|---|---|---|
| D22 | Deniz | Hava almaya çıkınca hep onların yanına oturur. | bölümün tek hafif nefesi | `[warmly] [with a slight smile] Hava almaya çıkınca hep onların yanına oturur.` | 3,0 |
| G01 | Bahçıvan | So. Ordnung muss sein. | alışkanlık, kendi kendine, komik DEĞİL | `[mumbling] [to himself] So. [short pause] Ordnung muss sein.` | 1,8 (uzaktan: alçak geçiren + bahçe yankısı, 0,5) |
| M04 | Meriç | Kimin hırkası? | masum, hafif (düşüş buradan yükselir) | `[curious] [lightly] Kimin hırkası?` | 1,0 |
| D23 | Deniz | Mert'in. Bir hastamızdı. Çamaşırhanede çalışırdı. | hazırlanıyor; "hastamızdı" geçmiş zaman, vurgusuz | `[quietly] Mert'in. [short pause] Bir hastamızdı. [short pause] Çamaşırhanede çalışırdı.` | 3,5 |
| D24 | Deniz | Dün... Ece buldu. | **Deniz'in tek kırılması**: "Dün..." kontrollü, 0,8 sn, "Ece buldu." daha alçak ve hızlı | `[quietly] Dün... [long pause] [voice breaking] [quietly] Ece buldu.` | 3,0 |
| D25 | Deniz | Akşam babası geldi. Sarhoştu. | toparlanmış, düz | `[flatly] [tired] Akşam babası geldi. [short pause] Sarhoştu.` | 2,5 |
| S01 | Baba | Al kızım... kendine bir şey al. | utanç; ağır, peltek; ikinci yarı neredeyse duyulmaz | `[drunk] [slurred] [ashamed] Al kızım... [pause] [mumbling] kendine bir şey al.` | 3,0 |
| E10 | Ece | Yüz... iki yüz. Yüz... iki yüz. | zengin olmuş çocuk; ikinci sayımda daha neşeli | `[whispers] [happy] Yüz... iki yüz. [short pause] [excited] Yüz... iki yüz.` | 3,5 |
| D26 | Deniz | Ece bilmiyor... çok para sanıyor. | dosyayı bırakırken | `[softly] [sad] Ece bilmiyor... [short pause] çok para sanıyor.` | 2,5 |
| D27 | Deniz | Artık senin. | kendini de bırakıyor; P6 #1'e taşar | `[quietly] Artık senin.` | 1,0 |

### P6 · Final
| ID | Kim | Altyazı | Duygu | v4 istemi | Hedef |
|---|---|---|---|---|---|
| M05 | Meriç | Merhaba Ece. Ben Meriç. | kendini küçülten, yumuşak | `[gently] [softly] Merhaba Ece. [short pause] Ben Meriç.` | 2,0 |
| E11 | Ece | Hoş geldiniz. | utangaç fısıltı, gülümser (0,4 sn duraksama kurguda) | `[whispers] [shy] Hoş geldiniz.` | 1,2 |
| E12 | Ece | Babam çok para verdi. | sırrını paylaşan çocuk gururu; "çok"ta ses tırmanır | `[happy] [proudly] Babam ÇOK para verdi.` | 1,8 |
| M06 | Meriç | Çok güzel. | boğuk, zorla gülümseme; "güzel"in sonu havada | `[choked up] [forcing a smile] Çok güzel...` | 1,3 |
| E13 | Ece | Anne.. | uykuda sayıklama | `[sleepy] [mumbling] [whispers] Anne...` | 1,0 |
| E14 | Ece | Anne.. anneeeeeğ! | fısıltıdan dehşet çığlığına; siyahta ortadan kesilir | `[whispers] Anne... [terrified] [screaming] anneeeeeğ!` | 2,0+ |

## 3. Müzik (tek motif)
| Dosya | Kaynak | İçerik | Kullanım |
|---|---|---|---|
| `b20/ninni.mp3` | ElevenLabs Music v2.5 (kullanıcı kredisi, ticari kullanım kullanıcının planına bağlı) | **annenin özgün sözsüz ninnisi**: tek kadın sesi, ağzı kapalı mırıltı, yavaş 3/4, yakın, sade; söz yok | P1 #1 (1 sn, çığlıkla ortasından kesilir, 0,5) · P3 #4 (V.O. altında çok kısık 0,12, koridor yankısı) · P6 #6 (1 sn, uzak: alçak geçiren + yankı, 0,15) |
| `b20/ruya_gerilim.mp3` | ElevenLabs Music v2.5, enstrümantal | rüya gerilimi: alçak drone, kalp atışı darbesi, uzakta akortsuz müzik kutusu, yükselen yaylı kümeleri | **Yalnız P1** (2,0 → 31,0 sn; "Peki."de ani kesilir, sonra yalnız böceğin nefesi). Diyalog altında otomatik ducking |
Başka müzik yok: P2–P6 müziksiz (oda tonu + sessizlik). P6 #5'ten sonra kesinlikle müzik yok.

## 4. Efektler (önce kütüphane, eksikler ElevenLabs SFX v3)
| An | Ses | Dosya | Seviye |
|---|---|---|---|
| P1 #1 | kapı altı neon vızıltısı | `efekt/b13_neon` | 0,04 |
| P1 #2–3 | kalp atışı | `efekt/kalp_atisi` | 0,35 |
| P1 #2 | yorgan dolanır, tökezler, el yere | `b20/yorgan_tokez` (yeni) | 0,6 |
| P1 #3 | çıplak ayak koşu (ahşap koridor) | `b20/ciplak_kosu` (yeni) | 0,5 |
| P1 #3 | duvardaki fotoğraf yana kayar | `b20/cerceve_kayma` (yeni) | 0,4 |
| P1 #4 | devrik bardaktan çay damlası | `efekt/b10p2_damla` (×3) | 0,35 |
| P1 #4 | böceğin anten hışırtısı | `efekt/el_anten_hisirti` | 0,3 |
| P1 #7 | B5 kükremesi | `efekt/b5_bocek_kukreme` | 0,7 |
| P1 #12 | böceğin nefes çekişi | `efekt/b12p3s_yaratik_nefes` | 0,5 |
| P1 #13 | **Tın** (B10 Mert'in kafasının koptuğu an: boğuk kopma + çınlama) + altında çok kısık metal kap yuvarlanması (P5 ipucu) | `b20/tin` (B10 `b10_kopma_bogk` + `b10p2_cinlama` aynen, ön-miks) · `b20/tin_ipucu` | 0,9 · ipucu içinde −28 dB |
| P2 #3 | kart okuyucu "bip" + manyetik kilit + kapı | `b20/kart_bip_kilit` (yeni) + `efekt/kapi_acilma` | 0,5 |
| P2 #4 | panjur motorla kalkar (B6 kepenk sesi) | `efekt/el_kepenk_acilma` | 0,5 |
| P2 #5 | kapı yavaşça kapanır | `efekt/kapi_kapanma` | 0,35 |
| P2 #6 | B1 kapı "ding-dong"u, uzak | `b20/dingdong_uzak` (B1 `kapi_dingdong` + alçak geçiren + yankı) | 0,3 |
| P3 #1 | dosya, kâğıt | `efekt/el_kagit` | 0,3 |
| P3 #2 | ambulans ışığı / siren uzak (B11) | `efekt/b12s_siren_dis` (alçak geçiren) | 0,15 |
| P3 #2 | imza | `efekt/el_kalem_uzun_cizgi` | 0,4 |
| P3 #7 | yakadaki küçük böcek | `efekt/el_kucuk_bocek` | 0,25 |
| P3 #8 | dolap kapağı, kumaş | `efekt/el_dolap_karistir` | 0,3 |
| P4 #1 | CCTV kaydı geri sarma | `b20/cctv_geri_sar` (yeni) | 0,35 |
| P4 #2 | barkod okuyucu | `efekt/barkod_bip` | 0,45 |
| P4 #3 | servis kapısı kart + açılma | `b20/kart_bip_kilit` + `efekt/b13_otokapi` | 0,45 |
| P4 #4 | kilitli ilaç odası, arabanın tıkırtısı (boğuk) | `b20/ilac_arabasi` (yeni) | 0,3 |
| P4 #5 | fener tık + ışık | `b20/fener_tik` (yeni) | 0,4 |
| P4 #5 | yürüteç "tak tak" (B11 toynak karşılığı) | `b20/yurutec` (yeni) | 0,4 |
| P4 #5 | ortak salonun karlı TV'si | `efekt/b11_cizirti` | 0,08 |
| P4 #6 | defter, sayfa | `efekt/el_kagit` | 0,3 |
| P4 #6 | panjur + toza dönme (B6) | `efekt/el_kepenk_acilma` + `efekt/el_toza_donusme` | 0,4 / 0,3 |
| P4 #8 | çikolata ambalajı | `efekt/el_ambalaj` | 0,3 |
| P4 #9 | küçük hamamböceği; ilaçlama ekibi tulum hışırtısı + pompa | `efekt/el_kucuk_bocek` · `b20/ilaclama` (yeni) | 0,25 · 0,35 |
| P5 #1 | seramik cüce yere konur | `efekt/b13_porselen_tik` | 0,35 |
| P5 #4 | çamaşırhane uğultusu | `b20/camasirhane` (yeni, ortam) | 0,05 |
| P5 #6 | **Tın = ilaç kabının yere düşmesi**: aynı Tın + kap yarım daire yuvarlanıp durur, sonra 1 sn TAM sessizlik (ortam da kesilir) | `b20/tin_kap` (ön-miks: `b20/tin` + `b20/kap_yuvarlanma`) | 0,9 |
| P5 #7 | sedye tekerleği uzak, uzak alarm | `efekt/b12p2_teker` · `efekt/b12p3s_alarm` (alçak geçiren) | 0,15 · 0,08 |
| P5 #9 | sendeleyen adımlar, banknot avuca | `efekt/b13_surunen_adim` · `efekt/el_para_sayma` | 0,3 · 0,3 |
| P5 #10 | banknot düzeltme/sayma | `efekt/el_para_sayma` | 0,3 |
| P6 #1 | koli hışırtısı, adımlar uzaklaşır, toza dönme | `b20/koli` (yeni) · `efekt/b12p2_adim_uzak` · `efekt/el_toza_donusme` | 0,3 · 0,25 · 0,2 |
| P6 #2 | alçak sandalye | `efekt/b12e_sandalye` | 0,3 |
| P6 #4 | kalem dizin üstüne yatırılır | `efekt/el_kalem_tik` | 0,15 |
| P6 #5 | panjur iner (B6 kepenk), ışık anahtarı | `efekt/el_kepenk` · `b20/isik_anahtari` (yeni) | 0,45 · 0,35 |
| P6 #6 | Ece'nin uyku nefesi | `efekt/b12p3s_uyku_nefes` | 0,2 |
| P6 #7 | çığlık + annenin P1 çığlığı son 0,3 sn'de aynı perdeden karışır | E14 + A01 (alçak geçiren, 0,4) | — |

## 5. Ortamlar (0,03–0,05; her sahnede bir katman, boş dijital sessizlik yok; otomatik J-cut 0,4 sn)
| Bölüm | Ortam | Seviye |
|---|---|---|
| P1 rüya salon | `ortam/oda_tonu` + `efekt/b13_neon` vızıltı | 0,04 |
| P2 Oda 24 | `ortam/hastane` (uzak koridor) | 0,035 |
| P2 koridor | `efekt/el_hastane_koridor` | 0,04 |
| P3–P5 Deniz'in odası | `ortam/oda_tonu` + çok kısık `ortam/kus_sesleri` (pencere) | 0,03 / 0,02 |
| canlandırmalar (hastane) | `efekt/el_hastane_koridor` / `ortam/hastane` | 0,04 |
| P4 gece 03:00 | `ortam/hastane` + `ortam/saat_tiklama` | 0,03 |
| P5 bahçe | `ortam/kus_sesleri` + `ortam/ruzgar` | 0,04 / 0,02 |
| P5 çamaşırhane | `b20/camasirhane` | 0,05 |
| P6 Oda 24 akşam → gece | `ortam/oda_tonu` | 0,03 |

## 6. Sessizlik anları (en güçlü araç)
1. P1 #11 "Peki." → müzik kesilir; #12 yalnız böceğin nefesi; #13 Tın + çınlama süresince ses yok.
2. P2 #5: "Annesi on üç yıl önce öldü." öncesi 0,6 sn sessizlik, sonrası 0,5 sn (Meriç donar).
3. P3 #4: "Birkaç ay sonra..." yarıda; kesme sessizlikte (yalnız ninni kuyruğu).
4. P5 #5: "Dün..."den sonra 0,8 sn; P5 #6: Tın + yuvarlanma → **1 sn TAM sessizlik** (ortam dahil).
5. P6 #5'ten sonra müzik yok; P6 #7 çığlıktan 0,5 sn önce oda tonu tamamen çekilir (sessizlik emmesi); P6 #8 siyahta 1,5 sn tam sessizlik.

## 7. Miks hedefleri
Diyalog −16 LUFS (dosyalar bu seviyede gelir). Fısıltılar (E07, E11, E13, D01'in ikinci yarısı) kurguda 0,7–0,8; çığlıklar (E01, E05, E14, A01) 0,85. Müzik diyalog altında ~−7 dB (otomatik). Ortam 0,03–0,05. Son master −14 LUFS, tepe −1,5 dBTP, 48 kHz (`tools/render.sh`). Render sonrası orta bant kontrolü (`bandpass=f=1000:w=800,volumedetect` −35 dB üstü) ve Whisper dökümü.
Rüya/gerçek ayrımı: P1 repliklerine kısa salon yankısı (`aecho=0.8:0.5:35|60:0.25|0.15`), P2'den sonrası kuru. P1 #14 "Hayıııırrr!" yankısı uzayarak koşuyla uzaklaşır; P2 #1'de aynı kayıt kuru ve yakın.

## 8. Üretim sonuçları
(aşağıda, üretimden sonra doldurulur)
