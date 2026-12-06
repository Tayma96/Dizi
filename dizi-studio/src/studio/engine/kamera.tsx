/**
 * KAMERA DİLİ (6 Aralık 2026) — KURAL DEĞİL, ARAÇ KUTUSU.
 * Kullanıcı: "tek tipe gitmesin, kesin kurallar olmasın; o an daha iyi bir çekim yolu varsa doğaçlama".
 * Elle yazılmış anahtarlar her zaman çalışır; buradaki her şey anahtar üretmeye ya da daha "film gibi" değerlendirmeye yardım eder.
 * Korku / komedi / korku-komedi kullanım rehberi: docs/kamera-dili.md
 *
 * Kamera (tüm Insert dosyalarıyla aynı): ekranın ortasında görünen dünya noktası (cx, cy) ve yakınlık z.
 * Anahtar biçimleri (karışık kullanılabilir):
 *   dizi:   [t, cx, cy, z, roll?, yumuşatma?]
 *   nesne:  {t, cx?, cy?, z?, roll?, dz?, odak?, acik?, ease?}  (verilmeyen değer bir önceki anahtardan sürer)
 *   kadraj: {t, kisi, olcek, yer?, bakis?, alan?, tepe?, dx?, dy?, zOran?, ...}  (sahne kodu kisi→konum çözer)
 *   dz: dolly zoom (1 = yok; >1 arka plan büyür/konu sabit — "dünya üstüne kapanıyor"; <1 arka plan uzaklaşır)
 *   odak: netlik düzlemi (Katman derinliği cinsinden; 1 = karakterler) · acik: diyafram (bulanıklık gücü, px; 0 = her şey net)
 */
import React, { createContext, useContext } from "react";

export type KamAnahtar = (number | string)[];
export type KamNesne = { t: number; cx?: number; cy?: number; z?: number; roll?: number; dz?: number; odak?: number; acik?: number; ease?: string };
export type KamDurum = { cx: number; cy: number; z: number; roll: number; dz: number; odak: number; acik: number };
export const KAM_VARSAYILAN: KamDurum = { cx: 540, cy: 960, z: 1, roll: 0, dz: 1, odak: 1, acik: 0 };

/* ------------------------------------------------------------ yumuşatmalar */
const smoother = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
export const KAMERA_EASE: Record<string, (u: number) => number> = {
  /** dolly/vinç operatörü: yavaş kalkış, yavaş varış (varsayılan) */
  film: smoother,
  /** ağır başlar, hızlanarak varır (kamera bir şeye "çekilir") */
  hizlan: (u) => u * u * u,
  /** hızlı başlar, yumuşak durur (tepki, irkilme, fark etme) */
  yavasla: (u) => 1 - (1 - u) ** 3,
  /** savurma (whip pan): neredeyse anlık, sonda kısa fren */
  savur: (u) => 1 - (1 - u) ** 6,
  /** çarpma zum (crash zoom): çok hızlı, hedefi ~%4 aşar, geri oturur (komedi vuruşu) */
  carp: (u) => (u < 0.45 ? 1.04 * (1 - (1 - u / 0.45) ** 4) : 1.04 - 0.04 * smoother((u - 0.45) / 0.55)),
  /** belgesel/mockumentary ani zum: hızlı gir, biraz aş, operatör geri düzeltir (net arar gibi) */
  belgesel: (u) => (u < 0.3 ? 1.1 * (1 - (1 - u / 0.3) ** 3) : u < 0.6 ? 1.1 - 0.16 * smoother((u - 0.3) / 0.3) : 0.94 + 0.06 * smoother((u - 0.6) / 0.4)),
  /** steadicam: varışta hafif aşıp yaylanarak oturur */
  yay: (u) => { if (u >= 1) return 1; const w = 1 - Math.exp(-6 * u) * Math.cos(5.2 * u); return w / (1 - Math.exp(-6) * Math.cos(5.2)); },
  /** sürünme (korku creep): fark edilmeyecek kadar yavaş kalkış, sonra neredeyse sabit hız, yumuşak varış */
  surun: (u) => { const a = 0.18; return u < a ? (u * u) / (2 * a * (1 - a)) : u > 1 - a ? 1 - ((1 - u) ** 2) / (2 * a * (1 - a)) : (u - a / 2) / (1 - a); },
  /** insan dışı/mekanik kamera: sabit hız (gözetleme, "uzaylı" gözlemci) */
  sabit: (u) => u,
  /** kesme: anahtar anına gelince atlar */
  kes: (u) => (u < 1 ? 0 : 1),
};

const sayi = (a: KamAnahtar, i: number) => (typeof a[i] === "number" ? (a[i] as number) : undefined);
/** Anahtarları tam duruma çevirir (eksik değerler bir öncekinden sürer). */
export const anahtarCoz = (k: (KamAnahtar | KamNesne)[], bas: KamDurum = KAM_VARSAYILAN): { t: number; d: KamDurum; ease: string }[] => {
  let onceki = bas;
  return k.map((a) => {
    let d: KamDurum, t: number, ease = "film";
    if (Array.isArray(a)) {
      t = sayi(a, 0) ?? 0;
      d = { ...onceki, cx: sayi(a, 1) ?? onceki.cx, cy: sayi(a, 2) ?? onceki.cy, z: sayi(a, 3) ?? onceki.z, roll: sayi(a, 4) ?? 0 };
      if (typeof a[a.length - 1] === "string") ease = a[a.length - 1] as string;
    } else {
      t = a.t;
      d = { cx: a.cx ?? onceki.cx, cy: a.cy ?? onceki.cy, z: a.z ?? onceki.z, roll: a.roll ?? 0, dz: a.dz ?? onceki.dz, odak: a.odak ?? onceki.odak, acik: a.acik ?? onceki.acik };
      if (a.ease) ease = a.ease;
    }
    onceki = d;
    return { t, d, ease };
  });
};

/** Anahtarlar arası kamera; her aralığın yumuşatması VARIŞ anahtarından okunur. Yakınlık ve dz logaritmik karışır. */
export const kameraDeger = (k: (KamAnahtar | KamNesne)[] | undefined, t: number, bas: KamDurum = KAM_VARSAYILAN): KamDurum => {
  if (!k || !k.length) return bas;
  const c = anahtarCoz(k, bas);
  if (t <= c[0].t) return c[0].d;
  for (let i = 0; i < c.length - 1; i++) {
    const A = c[i], B = c[i + 1];
    if (t < B.t) {
      const u = B.t > A.t ? (t - A.t) / (B.t - A.t) : 1;
      const e = (KAMERA_EASE[B.ease] ?? smoother)(Math.max(0, Math.min(1, u)));
      const lin = (a: number, b: number) => a + (b - a) * e;
      const log = (a: number, b: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e);
      return { cx: lin(A.d.cx, B.d.cx), cy: lin(A.d.cy, B.d.cy), z: log(A.d.z, B.d.z), roll: lin(A.d.roll, B.d.roll), dz: log(A.d.dz, B.d.dz), odak: lin(A.d.odak, B.d.odak), acik: lin(A.d.acik, B.d.acik) };
    }
  }
  return c[c.length - 1].d;
};

/* ------------------------------------------------------------ el kamerası ve darbe */
/** El kamerası şiddet önerileri (yalnız başlangıç noktası) */
export const ELDE = { tripod: 0, nefes: 0.12, sakin: 0.2, tedirgin: 0.38, gergin: 0.55, kosu: 0.8, panik: 1 };
/**
 * Omuz kamerası: birbirine oranı rasyonel olmayan yavaş dalgaların toplamı (döngü hissi vermez).
 * siddet 0..1 (ELDE). Sonuç ekran pikseli + derece.
 */
export const elKamerasi = (t: number, siddet: number, tohum = 0): { x: number; y: number; r: number } => {
  if (siddet <= 0) return { x: 0, y: 0, r: 0 };
  const s = tohum * 1.618;
  const dalga = (f: number[], a: number[], o: number) => f.reduce((acc, fi, i) => acc + a[i] * Math.sin(2 * Math.PI * fi * t + o + s * (i + 1) * 2.399), 0);
  const x = dalga([0.21, 0.53, 1.37, 2.9], [7, 3.2, 1.3, 0.5], 0.3);
  const y = dalga([0.17, 0.47, 1.21, 3.3], [5, 2.6, 1.1, 0.45], 1.7) + 3 * Math.sin(2 * Math.PI * 0.27 * t + s);
  const r = dalga([0.13, 0.41, 1.1], [0.35, 0.16, 0.06], 2.9);
  // koşu/panikte adım vuruşu (dikey sıçrama, ~2.2 Hz)
  const adim = siddet > 0.7 ? (siddet - 0.7) * 30 * Math.abs(Math.sin(Math.PI * 2.2 * t + s)) : 0;
  const k = siddet * siddet * 1.6 + siddet * 0.4;
  return { x: x * k, y: y * k - adim, r: r * k };
};
/**
 * Darbe sarsıntısı: çarpma, kapı patlaması, sıçratma anı. t0'da başlar, sure içinde söner.
 * guc: 1 ≈ 26 px. Hızlı titreşim + üstel sönüm (gerçek kamera kafasının sekmesi).
 */
export const darbe = (t: number, t0: number, guc = 1, sure = 0.6): { x: number; y: number; r: number } => {
  const u = t - t0;
  if (u < 0 || u > sure) return { x: 0, y: 0, r: 0 };
  const s = Math.exp(-5 * (u / sure)) * guc;
  return { x: 26 * s * Math.sin(u * 61), y: 20 * s * Math.sin(u * 47 + 1.3), r: 1.4 * s * Math.sin(u * 37 + 0.7) };
};
/** Birden çok darbeyi toplar: [[t0, guc, sure?], ...] */
export const darbeler = (t: number, liste?: number[][]) => (liste ?? []).reduce((a, [t0, g, s]) => { const d = darbe(t, t0, g, s); return { x: a.x + d.x, y: a.y + d.y, r: a.r + d.r }; }, { x: 0, y: 0, r: 0 });

/* ------------------------------------------------------------ kadraj */
/** Çekim ölçekleri: karakterin tepeden itibaren görünen oranı (1 = boydan; >1 mekânla birlikte). */
export const OLCEK: Record<string, number> = {
  EYP: 0.075, // aşırı yakın: gözler (dehşet, fark etme; komedide "anlama" anı)
  YP: 0.19, // yakın: baş + boyun (duygu doruğu)
  OYP: 0.31, // omuz/göğüs (konuşma)
  BP: 0.52, // bel plan
  DP: 0.74, // diz plan
  GP: 1.0, // boy plan (fiziksel komedi: gövdenin tamamı)
  UGP: 1.7, // genel: mekânla birlikte
  CGP: 2.8, // çok genel (establishing; korkuda yalnızlık)
};
export type KadrajKisi = { x: number; ust: number; alt: number };
/**
 * Kişiye göre kamera önerisi (DİKEY 9:16 için ayarlı). Görünen kısım ekranın `alan` kadarını kaplar (dikeyde ~%45).
 * tepe: başın üstünden kadraj kenarına boşluk (ekran oranı; korkuda büyük tepe boşluğu = üstte tehdit alanı).
 * yer: yatay yer (0 sol … 1 sağ); bakis verilirse önünde boşluk kalır. Korku "negatif alan": yer 0.22/0.78 ile boş taraf büyür.
 */
export const kadraj = (k: KadrajKisi, olcek: string | number, o: { yer?: number; bakis?: -1 | 0 | 1; alan?: number; tepe?: number; ekranH?: number; ekranW?: number } = {}): [number, number, number] => {
  const H = k.alt - k.ust;
  const f = typeof olcek === "number" ? olcek : OLCEK[olcek] ?? 0.52;
  const eH = o.ekranH ?? 1920, eW = o.ekranW ?? 1080;
  const alan = o.alan ?? (f < 0.25 ? 0.4 : f <= 1 ? 0.45 : 0.45 / f);
  const tepe = o.tepe ?? (f < 0.25 ? 0.1 : f <= 1 ? 0.13 : 0.2);
  const z = (eH * alan) / (H * Math.min(f, 1));
  const ustKenar = k.ust - (tepe * eH) / z;
  const cy = ustKenar + eH / (2 * z);
  const yer = o.yer ?? (o.bakis === 1 ? 1 / 3 : o.bakis === -1 ? 2 / 3 : 0.5);
  const cx = k.x - (yer - 0.5) * (eW / z);
  return [cx, cy, z];
};

/* ------------------------------------------------------------ hazır hareketler (anahtar üretir; sonra elle oynanır) */
type K3 = [number, number, number];
const N = (t: number, c: K3, ease?: string, ek: Partial<KamNesne> = {}): KamNesne => ({ t, cx: c[0], cy: c[1], z: c[2], ...(ease ? { ease } : {}), ...ek });
export const HAREKET = {
  /* ---- temel ---- */
  sabit: (t0: number, t1: number, c: K3) => [N(t0, c), N(t1, c)],
  itme: (t0: number, t1: number, c: K3, oran = 1.25, ease = "film") => [N(t0, c), N(t1, [c[0], c[1], c[2] * oran], ease)],
  cekme: (t0: number, t1: number, c: K3, oran = 0.78, ease = "film") => [N(t0, c), N(t1, [c[0], c[1], c[2] * oran], ease)],
  kayma: (t0: number, t1: number, c: K3, dx: number, ease = "film") => [N(t0, c), N(t1, [c[0] + dx, c[1], c[2]], ease)],
  vinc: (t0: number, t1: number, c: K3, dy: number, zOran = 0.92, ease = "film") => [N(t0, c), N(t1, [c[0], c[1] + dy, c[2] * zOran], ease)],
  savurma: (t0: number, sure: number, a: K3, b: K3) => [N(t0, a), N(t0 + sure, b, "savur")],
  takip: (noktalar: [number, number, number][], z: number, gecikme = 0.25) => noktalar.map(([t, x, y]) => N(t + gecikme, [x, y, z], "film")),
  yorunge: (t0: number, t1: number, c: K3, dx: number, roll = 1.2) => [N(t0, c, undefined, { roll: -roll }), N(t1, [c[0] + dx, c[1], c[2] * 1.04], "film", { roll })],

  /* ---- korku ---- */
  /** sürünme (creep in): fark edilmeyecek kadar yavaş, uzun itme (%4-10). İzleyici farkında olmadan gerilir. */
  surunme: (t0: number, t1: number, c: K3, oran = 1.07) => [N(t0, c), N(t1, [c[0], c[1], c[2] * oran], "surun")],
  /** geri sürünme (creep out): karakterden yavaşça uzaklaş; büyük mekânın içinde yalnız kalır. */
  geriSurunme: (t0: number, t1: number, c: K3, oran = 0.86) => [N(t0, c), N(t1, [c[0], c[1], c[2] * oran], "surun")],
  /** insan dışı gözlemci: mekanik, sabit hızlı yatay tarama (el titreşimi YOK); "kim bakıyor?" hissi. */
  gozlemci: (t0: number, t1: number, c: K3, dx: number) => [N(t0, c), N(t1, [c[0] + dx, c[1], c[2]], "sabit")],
  /**
   * bakıp dönme (pan ifşa): kamera bir yere bakar, başka yere döner, geri gelir — ikinci bakışta orada bir şey vardır.
   * Ya da hiçbir şey yoktur (sahte gerilim) ve asıl şey sonraki dönüşte gelir.
   */
  panIfsa: (t0: number, a: K3, b: K3, bekle = 1.2, donus = 0.9) => [N(t0, a), N(t0 + donus, b, "film"), N(t0 + donus + bekle, b), N(t0 + 2 * donus + bekle, a, "yavasla")],
  /** Hollanda açısı: tedirginlik büyüdükçe ufuk YAVAŞÇA yatar (sabit eğik kare yerine akan eğim). */
  hollanda: (t0: number, t1: number, c: K3, derece = 8) => [N(t0, c, undefined, { roll: 0 }), N(t1, c, "surun", { roll: derece })],
  /** dolly zoom (Vertigo): konu aynı boyda kalır, arka plan büyür (dz>1, "dünya üstüne kapanır") ya da kaçar (dz<1). Fark etme/dehşet anı. */
  dollyZoom: (t0: number, t1: number, c: K3, dz = 1.35, ease = "film") => [N(t0, c, undefined, { dz: 1 }), N(t1, c, ease, { dz })],
  /** odak kaydırma (rack focus): netlik ön plandan arka plana (ya da tersi) — arkadaki figürü "gösterir". */
  odakKaydir: (t0: number, t1: number, c: K3, odak0: number, odak1: number, acik = 6) => [N(t0, c, undefined, { odak: odak0, acik }), N(t1, c, "film", { odak: odak1, acik })],

  /* ---- komedi ---- */
  /** çarpma zum (crash zoom): punchline/fark etme anında yüze ani zum; hafif aşar, oturur. */
  carpmaZum: (t0: number, sure: number, a: K3, b: K3) => [N(t0, a), N(t0 + sure, b, "carp")],
  /** belgesel ani zum: "kamera ekibi de gördü" — hızlı gir, aş, geri düzelt (mockumentary). */
  belgeselZum: (t0: number, sure: number, a: K3, b: K3) => [N(t0, a), N(t0 + sure, b, "belgesel")],
  /** çekilerek ifşa (pull-back reveal): yakından geniş plana geri çekil; durumun saçmalığı ortaya çıkar. */
  cekilIfsa: (t0: number, t1: number, yakin: K3, genis: K3, ease = "yavasla") => [N(t0, yakin), N(t1, genis, ease)],
  /** sahte destan: önemsiz bir şeye dramatik yavaş itme (gerilim dilini komediye çevirir). */
  sahteDestan: (t0: number, t1: number, c: K3, oran = 1.35) => [N(t0, c), N(t1, [c[0], c[1], c[2] * oran], "surun")],
};

/* ------------------------------------------------------------ zamanlama kalıpları */
/**
 * KORKU SIÇRATMASI kalıbı (araştırma: sükûnet → sahte uyarı/erteleme → ani ifşa + ses vuruşu).
 * Döner: kamera anahtarları, el kamerası şiddeti eğrisi ve darbe listesi. Ses vuruşu (sting) sahne sesinde aynı ana konur.
 * sessizVurus: true ise vuruş sessiz ve kamera kıpırdamaz (ses olmadan, negatif alanda beliren figür: daha rahatsız edici).
 */
export const korkuSicratma = (o: { sukunet: number; ifsa: number; once: K3; sonra: K3; sessizVurus?: boolean; sahteUyari?: number }) => {
  const { sukunet, ifsa, once, sonra } = o;
  const anahtar: KamNesne[] = [N(sukunet, once), N(ifsa - 0.02, [once[0], once[1], once[2] * 1.02], "surun")];
  if (!o.sessizVurus) anahtar.push(N(ifsa + 0.12, sonra, "yavasla"));
  const elde: number[][] = [[sukunet - 0.3, ELDE.sakin], [sukunet, ELDE.nefes], [ifsa - 0.05, 0.02], [ifsa + 0.05, o.sessizVurus ? 0.02 : ELDE.gergin], [ifsa + 1.5, ELDE.tedirgin]];
  const darbeListe: number[][] = o.sessizVurus ? [] : [[ifsa, 0.9, 0.5]];
  if (o.sahteUyari !== undefined) darbeListe.push([o.sahteUyari, 0.15, 0.25]);
  return { anahtar, elde, darbe: darbeListe };
};
/**
 * KOMEDİ VURUŞU kalıbı: kurulum geniş ve sabit (gag tek karede okunur) → vuruş → tepkide TUT.
 * tip: "tut" (deadpan: kamera kıpırdamaz, tepki 1-1.5 sn tutulur) · "carp" (crash zoom) · "belgesel" (mockumentary zum) · "cekil" (çekilerek ifşa)
 */
export const komediVurus = (o: { kurulum: number; vurus: number; genis: K3; tepki: K3; tip?: "tut" | "carp" | "belgesel" | "cekil"; tutma?: number }) => {
  const tip = o.tip ?? "tut";
  const tut = o.tutma ?? 1.3;
  if (tip === "tut") return { anahtar: [N(o.kurulum, o.genis), N(o.vurus, o.genis), N(o.vurus, o.tepki, "kes"), N(o.vurus + tut, o.tepki)], elde: [[o.kurulum, 0]] };
  if (tip === "cekil") return { anahtar: [N(o.kurulum, o.tepki), N(o.vurus, o.tepki), N(o.vurus + 0.9, o.genis, "yavasla"), N(o.vurus + 0.9 + tut, o.genis)], elde: [[o.kurulum, ELDE.nefes]] };
  const sure = tip === "carp" ? 0.22 : 0.5;
  return { anahtar: [N(o.kurulum, o.genis), N(o.vurus, o.genis), N(o.vurus + sure, o.tepki, tip), N(o.vurus + sure + tut, o.tepki)], elde: [[o.kurulum, tip === "belgesel" ? ELDE.sakin : ELDE.nefes]] };
};

/* ------------------------------------------------------------ çok katmanlı derinlik + odak */
export const KameraCtx = createContext<{ cam: KamDurum; ref: KamDurum } | null>(null);
export const useKamera = () => useContext(KameraCtx);

/**
 * derinlik: 1 = konunun düzlemi (karakterler) · >1 uzak (duvar 1.5-2, pencere dışı 3, gökyüzü 8) · <1 yakın (ön plan 0.6-0.8).
 * - kayma/itme: uzak katman kamera hareketinin 1/derinlik kadarını görür (parallax)
 * - dz (dolly zoom): uzak katman dz^(1-1/derinlik) kadar büyür, konu sabit kalır
 * - odak/acik: netlik düzleminden uzaklaştıkça bulanıklaşır (rack focus = odak anahtarlamak)
 * Kamera dönüşümünün İÇİNDE kullanılır; KameraCtx yoksa etkisizdir.
 */
export const Katman: React.FC<{ derinlik: number; children: React.ReactNode }> = ({ derinlik, children }) => {
  const k = useKamera();
  if (!k) return <>{children}</>;
  const p = 1 / derinlik;
  const { cam, ref } = k;
  const cxL = ref.cx + (cam.cx - ref.cx) * p;
  const cyL = ref.cy + (cam.cy - ref.cy) * p;
  const zL = Math.exp(Math.log(ref.z) + (Math.log(cam.z) - Math.log(ref.z)) * p);
  const s = (zL / cam.z) * Math.pow(cam.dz, 1 - p);
  const bul = cam.acik > 0 ? cam.acik * Math.abs(p - 1 / cam.odak) * 2.2 : 0;
  if (Math.abs(s - 1) < 1e-4 && Math.abs(cxL - cam.cx) < 0.01 && Math.abs(cyL - cam.cy) < 0.01 && bul < 0.2) return <>{children}</>;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", transformOrigin: "0 0", transform: `translate(${cam.cx}px, ${cam.cy}px) scale(${s}) translate(${-cxL}px, ${-cyL}px)`, filter: bul >= 0.2 ? `blur(${bul.toFixed(1)}px)` : undefined }}>
      {children}
    </div>
  );
};
