export type HairStyle =
  | "longStraight"
  | "longWavy"
  | "ponytail"
  | "bun"
  | "bob"
  | "curly"
  | "braids"
  | "shortMale"
  | "spiky"
  | "slick"
  | "buzz"
  | "balding"
  | "bald"
  | "hijab"
  /** Kırmızı Düğme: dağınık, yataktan kalkmış saç (tepede kalkık tutam) */
  | "daginik"
  /** Kırmızı Düğme: uzun katlı saç + perde kakül, uçları renkli (hair.uc) */
  | "perdeli"
  /** Kırmızı Düğme: seyrek, yağlı, dağınık saç (tepe açılmış, alına yapışık tutamlar, yağ parlaması) */
  | "yagli"
  /** Kırmızı Düğme: kısa sıkı perma (teyze) */
  | "perma"
  /** 7/24 oyuncu (kullanıcı): yukarı-geriye taranmış hacimli kısa saç (quiff), yanlar kısa, uçlar sağa kıvrık */
  | "kabarik"
  /** B18 (GENEL): ortadan ayrık hacimli perde saç (90'lar): iki perde alnı çerçeveler, uçlar elmacık hizasında dışa kıvrılır; ayrımdan alna düşen birkaç tel */
  | "ortaAyrik"
  /** B18 (GENEL): ortaAyrik'ın hacimli hâli: ayrımda yukarı kalkan kabarıklık, perdeler daha uzun (çene hizasına yakın), uçlar dışa kıvrık, şakakta gevşek tutam */
  | "ortaAyrik2"
  /** B18 (GENEL): ayrımdan yukarı kalkıp iki yana kanat gibi dökülen hacimli saç: tepe yüksek ve parlak, alın ortada ters V açıklık, uçlar elmacıkta yüze doğru kıvrılır, kulaklar örtülür */
  | "kabarikAyrik"
  /** B18 (GENEL): dağınık perma: hacimli kıvırcık-dalgalı kütle (tırtıklı bukle silüeti), alına düşen dağınık bukle perçemler (ortada hafif ayrım), kulakları örter */
  | "daginikPerma"
  /** B18 (GENEL): ıslak görünümlü düz, parça parça saç: alına göz hizasına kadar düşen sivri ıslak perçemler (ortada hafif aralık), yanlarda dışa kalkan tutamlar, parlak ıslak çizgiler */
  | "islakPercem"
  /** B18 (GENEL): kısa yanları soluk (fade), tepesi hacimli ve geriye-yukarı taranmış saç; şakaklar açık (M saç çizgisi, yüksek alın), ortada hafif sivri uç, yan favori */
  | "geriTarama";

export type Outfit =
  | "tshirt"
  | "sweater"
  | "shirt"
  | "suit"
  | "dress"
  | "cardigan"
  | "coat"
  | "hoodie"
  | "school"
  | "apron"
  | "labcoat"
  | "police"
  | "tracksuit"
  /** kabin görevlisi üniforması: ceket, bluz, fular, kanat rozeti, kalem etek */
  | "hostes"
  /** doğal lif dokuma tunik (ada halkı), ip kemer, saçaklı etek ucu */
  | "yerli"
  /** Kırmızı Düğme: beyaz atlet (kolsuz, fitilli) */
  | "atlet"
  /** 7/24 B11: siyah askılı badi (kum saati beden) + saten şort (dantel paçalı); kollar ve bacaklar çıplak */
  | "badi"
  /** 7/24 B13: şık askılı elbise: kalp yaka, oturan beden, ince kemer, dizüstü kloş saten etek; kollar ve bacaklar çıplak */
  | "elbiseSik"
  /** 7/24 B13: kombin: crop üst (göbek açık) + alt: outfit.alt = "etek" (pileli mini etek) | "sort" (yüksek bel kot şort, kesik paça) */
  | "crop"
  /** Kırmızı Düğme: kurye montu (dik yaka, reflektör şeritler, göğüste uydurma logo) */
  | "kurye"
  /** Kırmızı Düğme: tek parça beyaz tulum (fermuar, kırmızı fermuar çekeceği) */
  | "tulum"
  /** Kırmızı Düğme: oversize pastel sweatshirt (düşük omuz, fitilli yaka/etek, baskı) */
  | "oversize"
  /** Kırmızı Düğme: düğmeli pijama takımı (biyeli yaka, ay-bulut desenli) */
  | "pijama"
  /** B18 (GENEL): açık kot ceket (sivri yaka, kapaklı göğüs cepleri, gümüş düğmeler, açık dikiş çizgileri, yıkanmış doku) + içte fitilli atlet (outfit.accent) + siyah kemer; look.zincir verilirse kalın gümüş zincir */
  | "kotCeket"
  /** 7/24 B15: kapalı koruyucu tulum (iş güvenliği): dikişler gri bantlı, bol kumaş kırışığı, bilek/bilekte bant; logo/yazı YOK.
   *  Başlık için Look.koruyucu (kapüşon + koyu vizör + tek yan filtre) ile birlikte kullanılır. */
  /** 7/24 B16: hamam peştamalı: çıplak üst gövde, belde (göbeğin altında) çizgili peştamal dize kadar, çıplak baldır; nalın = shoes. bottom = peştamal zemini, accent = çizgi */
  | "pestamal"
  /** B18 (GENEL): zarif kombin: vücuda oturan uzun kollu drapeli üst (çapraz kumaş kıvrımları, out.top) + yüksek bel, bileğe inen pileli, dökümlü maksi etek (out.bottom; hem salınır); ayakkabı out.shoes */
  | "maksiEtek"
  | "koruyucu";

export type Emotion =
  | "notr"
  | "baygin"
  | "mutlu"
  | "gulen"
  | "uzgun"
  | "agliyor"
  | "ofkeli"
  | "korkmus"
  | "saskin"
  | "sok"
  | "supheli"
  | "utangac"
  | "alayci"
  | "dusunceli"
  | "yorgun"
  | "soguk"
  | "kararli"
  | "igrenmis"
  /** baş ağrısı, sersemlik */
  | "aci"
  /** "Aç ağzını": ağız açık, yüz nötr */
  | "agizAcik"
  /** çığlık: dehşet, gözler fal taşı, kaşlar en yukarıda */
  | "dehset"
  /** 7/24 B5: sahte gülüş: ağız kocaman sırıtır, gözler gülmez (açık, donuk) */
  | "sahteGulus"
  /** 7/24 B5: korkudan zoraki gülümseme: kaşlar korkuyla yukarıda, ağız dişleri gösteren sırıtış */
  | "zorGulumse"
  /** 7/24 B5: mahçup: kaşlar yukarı-içe, gözler kaçamak, utangaç sırıtma + dudak ısırma, yanaklar kızarık */
  | "mahcup"
  /** B17 P2 (GENEL): gerçek korku: kaşlar yukarı-düz-toplanmış, göz akı irisin üstünde, dudaklar gergin kapalı */
  | "korkuGercek"
  /** B17 P2 (GENEL): gerçek dehşet (donmuş): kaşlar en yukarıda ve birleşik, kapaklar sonuna kadar açık, iğne ucu bebek, ağız yarı açık yana gergin */
  | "dehsetGercek";

export type Gesture =
  | "rest"
  | "raf"
  | "basTut"
  | "yudum"
  | "okuma"
  | "elBelde"
  | "kollarBagli"
  | "isaret"
  | "elSalla"
  | "eliYuzunde"
  | "eliKalbinde"
  | "omuzSilk"
  | "yumruk"
  | "dusunme"
  | "telefon"
  | "tutuyor"
  | "ellerAcik"
  | "ellerYuzde"
  | "durDur"
  /** ağrıyan başını tutma (sağ el şakakta) */
  | "basTutma"
  | "golge"
  | "bastir"
  | "havaImza"
  | "havaImzaSol"
  | "kolTut"
  | "okşa"
  | "direksiyon"
  /** parmakla yanağa krem sürme (ovma) */
  | "krem"
  /** yanağını gösterme (sağ işaret parmağı yanağında) */
  | "yuzGoster"
  /** kafa kaşıma */
  | "kafaKasi"
  /** elindeki kâğıdı uzatma */
  | "uzat"
  /** 7/24 B5: "gel" diye el sallayarak çağırma (sol kol, önkol kıvrılır) */
  | "cagir"
  /** 7/24 B5: iki el göğüs önünde kenetli (hayran pozu) */
  | "ellerKenetli"
  /** Kırmızı Düğme: sol elle göbek kaşıma */
  | "gobekKasi"
  /** Kırmızı Düğme: iki el önde, slime yoğurma */
  | "slime"
  /** Kırmızı Düğme: telefonu iki eliyle YATAY tutar (film izler gibi), göbeğine dayar; prop "telefon_yatay" ile */
  | "telefonYatay";

export type Viseme = "X" | "A" | "E" | "I" | "O" | "U" | "M" | "F" | "L";

export type MouthCue = { t: number; v: Viseme };

export type Prop = "none" | "telefon" | "poset" | "fincan" | "mektup" | "canta" | "cicek" | "bicak" | "anahtar" | "kitap" | "kalem" | "tepsi" | "ilac" | "pano" | "bardak" | "sise" | "sopa" | "telsiz" | "fener" | "ahize" | "kagit" | "sozlesme" | "kagit_top" | "cikolata" | "havluYigin" | "koli" | "onluk_top" | "ambalaj" | "para" | "kasik" | "tablet" | "hindistan" | "slime" | "telefon_arka" | "telefon_yatay" | "tesbih" | "kolonya";

export type Look = {
  name: string;
  gender: "f" | "m";
  age: "child" | "teen" | "adult" | "old";
  build: "slim" | "normal" | "heavy";
  skin: string;
  skinShade: string;
  hair: { style: HairStyle; color: string; shade: string; /** perdeli: saç uçlarının rengi */ uc?: string };
  iris: string;
  facialHair?: "mustache" | "beard" | "stubble" | "goatee" | "kisaSakal" | "dolgunSakal";
  /** B16 P2 (opt-in): bıyık biçimi; "duz" = düz, uçları hafif kalkık gür bıyık (kemer bıyık yüzü asık gösteriyordu). Yoksa eski kemer. */
  biyikTip?: "duz" | "ince";
  /** B16 P2 (opt-in): göz altı çizgisi çizilmez (genç/güzel yakın plan) */
  gozAltiYok?: boolean;
  /** B16 P2 (opt-in): allık ölçeği (1 = eski; 0.6 = küçük ve yumuşak, kenarı bulanık) */
  allikK?: number;
  /** B16 P2 (opt-in): crop üstte göğüs/köprücük gölge çizgileri çizilmez (yakın planda temiz ten) */
  temizGovde?: boolean;
  /** kısa sakal yoğunluğu 0..1 (kisaSakal; varsayılan 0,75) */
  sakalYogun?: number;
  /** sakal rengi (varsayılan saç rengi) */
  sakalRenk?: string;
  /** yüz şekli: "dolgun" = geniş elmacık ve köşeli dolgun çene */
  yuzSekli?: "dolgun" | "net";
  /** kalın, düz, gür kaşlar */
  kalinKas?: boolean;
  /** dolgun, pembe dudaklar (kapalı ağızda) */
  dolgunDudak?: boolean;
  /** geniş burun kanatları */
  genisBurun?: boolean;
  /** ağır (hafif düşük) göz kapakları */
  agirKapak?: boolean;
  /** B18 (GENEL): keskin çene/elmacık hattı (çene ucu gölgesi, çene kenarı ve elmacık altı kontur), erkek modeller için */
  keskinCene?: boolean;
  /** B18 (GENEL): belirgin dudak yayı (üst dudakta yay çizgisi + alt dudak parlaması) */
  dudakYay?: boolean;
  /** omuzda rakun (B18): karakterin (ekranın sağındaki) omzuna tünemiş rakun; pose.omuzRakun ile çekim çekim açılıp kapanır */
  omuzRakun?: boolean;
  /** göğüste kalın altın/gümüş Küba zinciri rengi (tişört vb. üstünde) */
  zincirKalin?: string;
  /** zarif/manken yüz: uzun kıvrık kirpikler, ince kanatlı eyeliner, kalın üst kapak çizgisi */
  zarif?: boolean;
  /** çil rengi: burun köprüsü ve elmacık üstünde dağınık çiller */
  cil?: string;
  /** kaş rengi (saç renginden bağımsız; ör. açık kızıl kaş) */
  kasRenk?: string;
  /** dolgun dudak renkleri [üst, alt] (dolgunDudak ile) */
  dudakRenk?: [string, string];
  /** başörtüsü stili (hair.style "hijab" ile): "ipek" = desenli ipek eşarp (desen renkleri, kenar şeridi, boyunda bağlı üçgen uç); "spor" = sıkı spor bağlama, alında bant + logo, omuzdan göğse sarkan kırışık kuyruk; cicek = kuyruktaki büyük çiçek toka rengi; bant = bant rengi */
  basortu?: { stil: "spor" | "ipek"; bant?: string; cicek?: string; logo?: string; desen?: string[]; kenar?: string };
  /** tracksuit/spor üst: dik yaka (fermuar yakaya kadar çıkar, fermuar çekeceği) */
  dikYaka?: boolean;
  outfit: {
    type: Outfit;
    top: string;
    topShade: string;
    bottom: string;
    shoes: string;
    /** tie / scarf / vest / inner shirt colour */
    accent?: string;
  };
  glasses?: string;
  /** gözlük biçimi: "aviator" (vintage damla cam, ince metal çerçeve, degrade cam) */
  gozlukStil?: "aviator" | "yuvarlak";
  gozlukCerceve?: string;
  gozlukCam?: string;
  /** ince gerçekçi gölgelendirme (elmacık, burun yanı, göz kapağı kıvrımı, ince göz altı, alın parlaması) */
  gercekci?: boolean;
  /** takımın içindeki gömlek rengi (verilirse kravatsız açık yaka) */
  icGomlek?: string;
  /** boyunda ince zincir rengi */
  zincir?: string;
  /** ceket cebinde mendil rengi */
  cepMendil?: string;
  /** B11 P3: hasta önlüğü (renk): bol, kısa kollu, benekli, boyunda bağcık; altındaki giysiyi örter */
  hastaOnlugu?: string;
  /** B20: önü açık iş yeleği (renk; turuncu market yeleği), reflektör şeritli; isimlik üstüne gelir. yelekEski: yıpranma izleri */
  yelek?: string;
  yelekEski?: boolean;
  /** B11: başın üstüne itilmiş okuma gözlüğü (çerçeve rengi) */
  gozlukBasta?: string;
  /** korkunç yüz: çökük göz çukurları, kanlı gözler, iğne ucu göz bebekleri, dikişli yara, çatlak dudak, sivri dişler */
  korkunc?: boolean;
  earrings?: string;
  /** B10,5: saç tokası rengi (sağ taraf kulak arkasına alınmış + toka) */
  sacToka?: string;
  blush?: boolean;
  mole?: boolean;
  /** alında ben (ekranın sağı, kaşın üstü) */
  alinBen?: boolean;
  /** kaşta yara izi */
  scar?: boolean;
  /** B11: sağlık görevlisi üniforması (göğüste reflektörlü şerit + 112 arması) */
  refleks?: boolean;
  /** sağ bilekte hasta bilekliği */
  bileklik?: boolean;
  /** yüzde kan (0-1): alında yarık, yanaktan süzülen kan */
  kan?: number;
  /** yırtık, kirli giysi */
  yirtik?: boolean;
  /** reçineli yaprak sargıları (alın ve kol) */
  sargi?: boolean;
  /** deniz kabuğu kolye rengi */
  kolye?: string;
  /** göğüste yaka kartı (isim) */
  isimlik?: string;
  /** başörtüsünde yazma deseni ve oya rengi */
  oya?: string;
  /** sağ yanakta iri sivilce */
  sivilce?: boolean;
  /* ---- Kırmızı Düğme (hepsi isteğe bağlı) ---- */
  /* ---- Kırmızı Düğme stil denemesi (opt-in) ---- */
  /** baş ölçeği çarpanı (büyük kafa stili ~1,35) */
  basOlcek?: number;
  /** imza göz tasarımı: "kd" = yuvarlak-kare iris, tek büyük parlama + küçük yıldız, kalın kapak */
  gozStili?: "kd";
  /** imza yanak işareti: "yastik" (yastık izi), "kalp" (üç minik kalp çil) */
  yanakIsaret?: "yastik" | "kalp";
  /** ağız ölçeği (esnek, abartılı ifadeler) */
  agizOlcek?: number;
  /** imza rozet: göğüste minik altıgen (petek) rozet; içinde karakterin simgesi */
  rozet?: { simge: "cips" | "kalp" | "simsek" | "damla" | "ay" | "dambil"; renk: string };
  /** elbise (dress) mini boy: etek uyluk ortasında biter */
  mini?: boolean;
  /** yakışıklı yüz (7/24 Mert): göz altı çizgisi yok, keskin çene hattı, kalın ve koyu kaş */
  yakisikli?: boolean;
  /** boy çarpanı (silüet ayrımı için; 1 = normal) */
  boy?: number;
  /** omuz/gövde genişliği çarpanı (kabarık mont, geniş omuz) */
  omuzEn?: number;
  /** bütün vücut kilosu 0..1: geniş yüz + gıdı, kalın boyun/ense, kalın kol ve bacak, geniş kalça */
  kilo?: number;
  /** 1 haftalık sakal: noktalı kirli sakal yoğunluğu 0..1 (maske gibi düz dolgu değil) */
  sakalNokta?: number;
  /** şiş, morumsu göz altları */
  gozAlti?: boolean;
  /** kollarda/omuzlarda kıl */
  kil?: boolean;
  /** 7/24 B16 (80'ler): şapka (fötr) */
  sapka?: { renk: string; bant?: string };
  /** 7/24 B16: ceket deseni: "kareli" (ekose kareler), "kadife" (dikey fitil) */
  desen?: "kareli" | "kadife";
  /** 7/24 B16: ıslak ten parlaklığı (hamam) */
  islakTen?: boolean;
  /** giyside lekeler */
  leke?: boolean;
  /** üstünde cips kırıntıları */
  kirinti?: boolean;
  /** tek terlik: sağ ayakta yalnız çorap */
  tekTerlik?: boolean;
  /** kask izi: saçta basık halka, alında ter parlaması */
  kaskIzi?: boolean;
  /** kablolu kulaklık (kulaktan göğse sarkan beyaz kablo) */
  kulaklikKablo?: boolean;
  /** takma tırnak rengi */
  tirnak?: string;
  /** alına itilmiş uyku maskesi rengi */
  uykuMaskesi?: string;
  /** tavşan terlik rengi */
  tavsanTerlik?: string;
  /** gözlük zinciri rengi (boncuklu) */
  gozlukZinciri?: string;
  /** hırka/pijama düğmelerinin rengi (pijamada yalnız biri bu renkte) */
  dugmeRenk?: string;
  /** ter bandı rengi */
  terBandi?: string;
  /** göğüste çapraz bel çantası rengi */
  belCantasi?: string;
  /** kalp toka rengi (perdeli saçta yıldızların yerine) */
  kalpToka?: string;
  /** göbek 0..1 (öne/yana taşan yuvarlak karın) */
  gobek?: number;
  /** atlet göbekte yukarı sıyrılmış: altta ince ten şeridi + göbek deliği */
  gobekAcik?: boolean;
  /** terlik (parmaklar görünür) */
  terlik?: string;
  /** pantolon yan şeridi (eşofman) */
  serit?: string;
  /** kask: kabuk rengi, şerit rengi, vizör açık mı */
  kask?: { renk: string; serit?: string; vizorAcik?: boolean };
  /** sırtta teslimat çantası (önden omuz üstünde ve yanlarda görünür) */
  sirtCanta?: { renk: string; kenar: string };
  /** kar maskesi (siyah örgü, göz yarığı + ağız deliği) */
  karMaske?: string;
  /** 7/24 B15: koruyucu başlık (kapüşon başı tamamen sarar, yüz yok): kumaş rengi, bant rengi, vizör rengi, filtre yanı (1 sağ, -1 sol) */
  koruyucu?: { renk: string; golge: string; bant: string; vizor?: string; filtre?: 1 | -1 };
  /** 7/24 B15 (genel "tekinsiz insan" yüz parametre seti; rig/tekinsiz.tsx): her parça doğru adlandırılmış ama yanlış yapılmış.
   *  gozKapak 0..1 (kapağın göz küresini örtme payı; düşük = pörtlek), gozBuyuk (göz akı ölçeği), bebek (göz bebeği/iris oranı; 0,12 = kalem ucu),
   *  gozFark (bir gözün yükseklik farkı, rig birimi), agizGen (ağız çizgisinin yarı genişliği; 86 = kulaktan kulağa), dis "kare" | "yok",
   *  kasY (kaş yüksekliği, 0 = normal yer, + = alnın ortasına), filtrum false (burun-dudak çukuru yok), esitParmak (eşit boy, tırnaksız el),
   *  kirpmaz (hiç göz kırpmaz), kayikDugme (gömlek bir kayık iliklenmiş), kapaliCep (dikişi kapalı cep), saatAyar [akrep, yelkovan] (saat; saniye ibresi yok). */
  tekinsiz?: { gozKapak?: number; gozBuyuk?: number; bebek?: number; gozFark?: number; agizGen?: number; dis?: "kare" | "yok"; kasY?: number; filtrum?: boolean; esitParmak?: boolean; kirpmaz?: boolean; kayikDugme?: boolean; kapaliCep?: boolean; saatAyar?: [number, number] };
  /** kısa kollu (gömlek vb.): üst kol kumaş, ön kol ten (IK kollarda da) */
  kisaKol?: boolean;
  /** eldiven rengi (eller bu renkte) */
  eldiven?: string;
  /** makyaj */
  makyaj?: { ruj?: string; far?: string; eyeliner?: boolean; isilti?: boolean };
  /** halka küpe rengi */
  halka?: string;
  /** bilekte saç lastiği (scrunchie) rengi */
  toka?: string;
  /** sol bilekte kol saati (kayış rengi) */
  saat?: string;
  /** kulakta küçük kulaklık (renk) */
  kulaklik?: string;
  /** ayakkabı bağcığı rengi (bağlı ayakkabı) */
  bagcik?: string;
  /** buruşuk, tozlu giysi (kaçırılmış, yerde yatmış) */
  kirisik?: boolean;
  /** göğüs baskısı / logo: "vinn" (kurye), "blob" (sweatshirt), "cep" (gömlek cebi + kalem) */
  baski?: "vinn" | "blob" | "cep" | "kedi";
  /** sıvalı kollar (gömlek) */
  sivali?: boolean;
};

export type ArmPose = { upper: number; fore: number; ul?: number; fl?: number };

export type Pose = {
  emotion?: Emotion;
  gesture?: Gesture;
  /** Override individual arms (degrees). upper: + outward, fore: + outward bend */
  armL?: ArmPose;
  armR?: ArmPose;
  /** gaze -1..1 */
  lookX?: number;
  lookY?: number;
  /** head turn -1 (to screen left) .. 1 (to screen right) */
  yaw?: number;
  /** head tilt degrees */
  tilt?: number;
  /** kos: bel üstü karşıdan koşu döngüsü (0.3 sn adım); sendele: tek seferlik öne savrulma (sendeleK ile) */
  body?: "stand" | "sit" | "walk" | "kos";
  /** koşu fazı kaydırma (kare) */
  kosFaz?: number;
  /** koşu fazını doğrudan ver (radyan; adım zamanlarına kilitlemek için) */
  kosPh?: number;
  /** 7/24 B4: anime şok gözleri 0..1 (göz akı büyür, bebek nokta olur) */
  gozSok?: number;
  /** 7/24 B16 P2 (GENEL): uzayan boyun. Baş (dx, dy) rig birimi kadar kayar, s ölçeğiyle büyür (kameraya yaklaşan baş),
   *  boyun gövdeden başa S eğrili, incelen/kalınlaşan bir tüp olarak çizilir (kiv: S kıvrımının genliği, rig birimi; işaret yönü). */
  boyun?: { dx: number; dy: number; s?: number; kiv?: number };
  /** yutkunma ilerlemesi 0..1 (dışı: yok) */
  yutkun?: number;
  /** önlüğü çıkarma ilerlemesi 0..1 (at kuyruğuna takılma dahil) */
  onlukCikar?: number;
  /** saç dağınık (önlük takılmasından kalan teller) */
  sacDagin?: boolean;
  /** elindekini yere çarpma: çarpma anına göre zaman (sn; <0 hazırlık) */
  yereAt?: number;
  /** sendeleme ilerlemesi 0..1 */
  sendeleK?: number;
  /** diz çökme 0..1 (önden: sol diz yerde, sağ ayak basılı, diz yukarıda); geçiş için ara değerler */
  diz?: number;
  /** 7/24 B11: şirin göz bandı (pembe, kedi kulaklı, işlemeli uykulu gözler + fiyonk). 1 = gözlerde, 2 = alnına itilmiş, arası kayar */
  gozBandi?: number;
  /** 7/24 B11 P2: sivilce sıkma: sik 0..1, beyaz 0..1, bitti 0/1; başparmaklar görünürlüğü 0..1 */
  sivSik?: number;
  /** B10,5 makyaj 0..1: [fondöten, kaş, far, eyeliner, rimel, allık, aydınlatıcı, ruj, parlatıcı] */
  mk?: number[];
  /** B10,5: öpücük dudağı (>0.5 büzük) */
  opucuk?: number;
  /** B10,5: saç dalgalanması 0..1 (kenarlar zamanla dalgalanır, uçlar bukle) */
  sacDalga?: number;
  /** B11: oksijen maskesi 0..1 */
  oksijen?: number;
  /** B11: maske buğusu 0..1 (verilirse nefes fazı yerine bu kullanılır) */
  maskeBugu?: number;
  sivBeyaz?: number;
  /** 1: patlamış kırmızı iz; 2: (B12) birkaç gün sonra, fondötenli ufak soluk iz */
  sivBitti?: number;
  basParmak?: number;
  /** önlük giyme ilerlemesi 0..1 (0: elde katlı, 0,45: başın üstünde, 0,7: üstüne iner, 1: giyili, bağlı) */
  onluk?: number;
  /** B20 (genel): oturuşta bacak bacak üstüne (1: sağ üstte, −1: sol üstte); önden oturuşun ayakta gibi okunmasını önler */
  bacakUst?: number;
  /** bacakları çizme (yatakta, battaniye altında) */
  hideLegs?: boolean;
  /** bacak açıları (derece, kalçadan): [sol, sağ]; yerde dağınık yatış için */
  legRot?: [number, number];
  /** zemin gölgesini çizme (yerde yatarken) */
  golgesiz?: boolean;
  /** Lip sync: viseme cues (seconds) starting at frame `from` of the current sequence */
  /** t: konuşmanın başından beri geçen süre (sn). Verilirse `from` yerine kullanılır (bölünmüş/zaman eğrili sahnelerde kare sayacı hikâye zamanıyla eşleşmez). */
  speech?: { cues: MouthCue[]; from: number; t?: number };
  /** B21 (GENEL, isteğe bağlı): ses zarfına göre ağız açıklığı çarpanı (1 = eskisi gibi) */
  agizAmp?: number;
  /** Random mouth flaps when no cues are available */
  talk?: [number, number][];
  tears?: number;
  pale?: number;
  sweat?: boolean;
  /** sivilcenin üstünde krem */
  krem?: boolean;
  /** sağ elde lacivert mürekkep lekesi */
  murekkep?: boolean;
  /** alında serin yaprak */
  yaprak?: boolean;
  wet?: boolean;
  prop?: Prop;
  eyesClosed?: number;
  /** Breathing intensity multiplier (1 normal, 3 panting) */
  breath?: number;
  seed?: number;
  /** 7/24 B5: göz kırpmaz (sahte Sabri) */
  kirpmaz?: boolean;
  /** 7/24 B8: göz başına anime parıltısı [sol, sağ] 0..1 */
  parilti?: [number, number];
  /** 7/24 B9: boş, büyülenmiş bakış 0..1 */
  bosGoz?: number;
  /** 7/24 B9: gülümseme kulaklara uzar 0..1 (ince çizgi uzantısı; yalnız 1-2 kare) */
  sirit?: number;
  /** 7/24 B9: çiğneme fazı (sn; tanımlıysa çene iner kalkar, yanaklar sırayla şişer) ve şişkinlik 0..1 */
  cigne?: number;
  yanak?: number;
  /** 7/24 B9: ağızdan sarkan banknot ucu 0..1 */
  agizPara?: number;
  /** B17 P4 (GENEL): sakız balonu boyu 0..1 (dudaklar büzülür, pembe balon büyür) ve patlama evresi 0..1 (dudaklara yapışan parçalar geri çekilir) */
  sakizBalon?: number;
  /** omuzdaki rakun görünür mü (0/1; verilmezse look.omuzRakun) ve bakışı (-1..1) */
  omuzRakun?: number;
  rakunBak?: number;
  /** B18 (GENEL): omuzdaki rakunun pozu (rig/rakun.tsx RakunPoz): el sallama, facepalm (pati alna), baş açısı (° sağa-sola sallama), ağız açıklığı, uzanma 0..1; kucak "cips,kola" (göğse bastırılan ürünler) */
  rakunEl?: number; rakunOrta?: number;
  rakunFace?: number;
  rakunKafa?: number;
  rakunAgiz?: number;
  rakunUzan?: number;
  rakunKucak?: string;
  sakizPatla?: number;
  /** 7/24 B8: göz başına kısma [sol, sağ] 0..1 (1 = şüpheyle kısılmış) */
  gozKis?: [number, number];
  /** 7/24 B5: yüzde mum gibi, maske gibi parlaklık 0..1 */
  mumParlak?: number;
  /** 7/24 B5: yağmurda ıslanmış (omuzlar koyu, başta damlalar, çeneden damlayan su) 0..1 */
  yagmur?: number;
  /** 7/24 B5: nefes çekme (hıığğ) ilerlemesi 0..1 */
  hik?: number;
  /** 7/24 B5: kahkaha sarsıntısı (omuzlar, baş) 0..1 */
  kahkaha?: number;
  /** 7/24 B15 koruyucu vizör: karşıdaki kişinin küçük, eğri yansıması (0..1 görünürlük); yansıyanın renkleri Look'tan değil sabit (saç/üst/alt) */
  vizorYansima?: number;
  vizorKisi?: { sac: string; ten: string; ust: string; alt: string; x?: number };
  /** 7/24 B15 tekinsiz: alt çene menteşe gibi açılır 0..1 (hece hece kıpırdamaz) */
  cene?: number;
  /** 7/24 B15: sırt görünüşü (yalnız yüzü kapalı karakterlerde: koruyucu başlık): vizör/filtre/önden ayrıntılar yerine sırt */
  sirt?: boolean;
  /** Kırmızı Düğme: kask vizöründe kayan yansımanın yatay kayması (px) */
  kaskYansima?: number;
  /** 7/24 B5: omuzlar düşük (mahçup) 0..1 */
  omuzDus?: number;
  /** B17 P2 (GENEL): omuzlar kulaklara doğru kalkar (korku büzülmesi) 0..1; baş daha az kalkar, boyun kısalır */
  omuzKalk?: number;
  /** B17 P2 (GENEL): mikro titreme 0..1 (baş, nefes; korkuda) */
  titre?: number;
  /** B17 P2 (GENEL): kesik kesik nefes 0..1 (içe çekiş üç sarsıntıda, veriş titrek) */
  nefesKesik?: number;
  /** B17 P2 (GENEL): yumuşak duygu geçişi: önceki duygu + karışım 0..1 (yüz parametreleri ara değerlenir) */
  duyguOnce?: Emotion;
  duyguK?: number;
  /** B17 P2 (GENEL): gerçekçi gözyaşı (mavi çizgi değil): alt kapakta ıslak parıltı, yanakta ince parlak iz */
  yasGercek?: boolean;
  /** 7/24 B5 p2 (opt-in): iki eliyle ağzını kapatır 0..1 (eller aşağıdan gelir); kolları çağıran ayarlar */
  agizKapa?: number;
  /** 7/24 B5 p2 (opt-in): ağzı kapalı ellerin titremesi 0..1 */
  elTitre?: number;
  /** 7/24 B5 p2 (opt-in): dudak titremesi 0..1 */
  dudakTitre?: number;
  /** 7/24 B5 p2 (opt-in): ağzı tek elle kapatır ("sag" = kadraj sağındaki el); öteki kol serbest */
  agizKapaEl?: "sag" | "sol";
  /** 7/24 B6 (opt-in): popo üstü yere çökme 0..1 (1: yerde oturur, dizler yukarıda, ayaklar önde); ara değerler çöküş */
  yerOtur?: number;
  /** 7/24 B6 (opt-in): hıçkırarak ağlama şiddeti 0..1 (kendi ritmi: 2-3 hızlı içe çekiş + uzun sarsıntılı veriş;
   *  omuzlar sıçrar, baş sarsılır, gözler sıkılır, ağız açılıp kapanır) */
  hickir?: number;
  /** 7/24 B6 (opt-in): hıçkırık ritminin faz kayması (sn) */
  hickirFaz?: number;
  /** 7/24 B6 (opt-in): ağlama ağzı açıklığı 0..1 (köşeler aşağı, üst dişler, titreyen alt dudak); konuşurken vizem öncelikli */
  aglaAgiz?: number;
  /** 7/24 B6 (opt-in): kolu çizme (sarılmada kol ayrıca çizilir) */
  kolGizle?: "l" | "r" | "ikisi";
  /** CANLILIK: saçın yaylı takip sapması (rig birimi, HairBack sway'e eklenir) */
  sacEk?: number;
  /** 7/24 B8 p2 (opt-in): taklit suratı 0..1 (seyirciyi taklit: gözler şaşı, kaşlar ters, burun kıvrık, dudak çarpık) */
  taklit?: number;
  /** B18 P2 (GENEL, opt-in): "ne diyon sen?" tek kaş 0..1: sağ kaş kalkar, sol kaş iner ve çatılır (burun/ağız değişmez; taklitten farklı) */
  tekKas?: number;
  /** 7/24 B10 (opt-in): hayalete dönüşüm aşamaları 0..1: goz (bebek irisi yutar, siyah göz akına sızar, parlama söner),
   *  sac (beyazlar; renk karakter() içinde look'tan), ten (ceset beyazı, çürüme lekeleri, göz çukurları, boyunda damarlar),
   *  dudak (griye döner, çatlar), kolye (altın pul pul dökülür, paslı zincir), yuz (saç telleri su altındaymış gibi yukarı süzülür) */
  hayalet?: { goz: number; sac: number; ten: number; dudak: number; kolye: number; yuz: number };
  /** 7/24 B10 P2 (opt-in): yüze sıçramış kan 0..1 (sağ yanak-alın, damlalar + akıntı) */
  kanSicra?: number;
  /** 7/24 B10 P2 (opt-in): zombi ısırığı 0..1 (boyunda iki sıra diş izi, boyundan yüze yayılan kararmış damarlar) */
  isirik?: number;
};
