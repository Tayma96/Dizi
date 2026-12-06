/**
 * KAMERA DİLİ (6 Aralık 2026) — kural değil, araç kutusu.
 * Hiçbiri zorunlu değil: elle yazılmış [t, x, y, z] anahtarları aynen çalışır; buradaki her şey o anahtarları
 * üretmeye ya da daha "film gibi" değerlendirmeye yardım eder. Sahnenin o anki ihtiyacı neyse o seçilir/doğaçlanır.
 *
 * Kamera biçimi (tüm Insert dosyalarıyla aynı): ekranın ortasında görünen dünya noktası (cx, cy) ve yakınlık z.
 *   anahtar: [t, cx, cy, z, (roll), (yumuşatma)]   yumuşatma: KAMERA_EASE adlarından biri (varsayılan "film")
 *
 * Parçalar:
 *  - kameraDeger(): anahtarlar arasında film yumuşatmasıyla geçiş (hızlanma/yavaşlama, isteğe bağlı yaylı oturma)
 *  - elKamerasi(): omuz/el kamerası titreşimi (yumuşak, tekrarsız; şiddet sahnenin gerilimine göre)
 *  - kadraj(): çekim ölçeğinden (YP, OYP, BP, DP, GP, UGP...) ve kişinin konumundan kamera önerisi
 *  - hareketler: itme, cekme, kayma, vinc, savurma, yorunge… (anahtar üretir; sonra elle oynanabilir)
 *  - <Katman derinlik>: çok katmanlı derinlik (parallax). Kamera kayınca yakın katman hızlı, uzak katman yavaş akar.
 */
import React, { createContext, useContext } from "react";

export type KamAnahtar = (number | string)[]; // [t, cx, cy, z, roll?, ease?]
export type KamDurum = { cx: number; cy: number; z: number; roll: number };

/* ------------------------------------------------------------ yumuşatmalar */
const smoother = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
export const KAMERA_EASE: Record<string, (u: number) => number> = {
  /** dolly/vinç operatörü: yavaş kalkış, yavaş varış (varsayılan) */
  film: smoother,
  /** ağır başlar, hızlı biter (kamera bir şeye "yakalanır") */
  hizlan: (u) => u * u * u,
  /** hızlı başlar, yumuşak durur (tepki, irkilme) */
  yavasla: (u) => 1 - (1 - u) ** 3,
  /** savurma (whip): neredeyse anlık, sonda kısa fren */
  savur: (u) => 1 - (1 - u) ** 6,
  /** steadicam: varışta çok hafif aşıp geri oturur (yaylı) */
  yay: (u) => { const w = 1 - Math.exp(-6 * u) * Math.cos(5.2 * u); const end = 1 - Math.exp(-6) * Math.cos(5.2); return u >= 1 ? 1 : w / end; },
  /** mekanik/kayıt cihazı: sabit hız */
  sabit: (u) => u,
  /** kesme: anahtara gelince atlar (aynı kare içinde iki anahtar gerekmez) */
  kes: (u) => (u < 1 ? 0 : 1),
};

const sayi = (a: KamAnahtar, i: number, d: number) => (typeof a[i] === "number" ? (a[i] as number) : d);
const easeAdi = (a: KamAnahtar) => (typeof a[a.length - 1] === "string" ? (a[a.length - 1] as string) : "film");

/** Anahtarlar arası kamera; her aralığın yumuşatması VARIŞ anahtarının son öğesinden okunur. */
export const kameraDeger = (k: KamAnahtar[] | undefined, t: number, def: KamDurum = { cx: 540, cy: 960, z: 1, roll: 0 }): KamDurum => {
  if (!k || !k.length) return def;
  const d = (a: KamAnahtar): KamDurum => ({ cx: sayi(a, 1, def.cx), cy: sayi(a, 2, def.cy), z: sayi(a, 3, def.z), roll: sayi(a, 4, 0) });
  if (t <= sayi(k[0], 0, 0)) return d(k[0]);
  for (let i = 0; i < k.length - 1; i++) {
    const t0 = sayi(k[i], 0, 0), t1 = sayi(k[i + 1], 0, 0);
    if (t < t1) {
      const u = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
      const e = (KAMERA_EASE[easeAdi(k[i + 1])] ?? smoother)(Math.max(0, Math.min(1, u)));
      const A = d(k[i]), B = d(k[i + 1]);
      // yakınlık logaritmik karışır: itme/çekme hız algısı eşit olur (z 1→2 ile 2→4 aynı "hızda")
      const z = Math.exp(Math.log(A.z) + (Math.log(B.z) - Math.log(A.z)) * e);
      return { cx: A.cx + (B.cx - A.cx) * e, cy: A.cy + (B.cy - A.cy) * e, z, roll: A.roll + (B.roll - A.roll) * e };
    }
  }
  return d(k[k.length - 1]);
};

/* ------------------------------------------------------------ el kamerası */
/**
 * Omuz kamerası titreşimi: birbirine oranı rasyonel olmayan yavaş dalgaların toplamı (döngü hissi vermez).
 * siddet: 0 sabit · 0.3 sakin el · 0.6 gergin · 1 koşu/panik. Sonuç ekran pikseli + derece.
 * nefes: operatörün nefesi (yavaş dikey salınım).
 */
export const elKamerasi = (t: number, siddet: number, tohum = 0): { x: number; y: number; r: number } => {
  if (siddet <= 0) return { x: 0, y: 0, r: 0 };
  const s = tohum * 1.618;
  const dalga = (f: number[], a: number[], o: number) => f.reduce((acc, fi, i) => acc + a[i] * Math.sin(2 * Math.PI * fi * t + o + s * (i + 1) * 2.399), 0);
  const x = dalga([0.21, 0.53, 1.37, 2.9], [7, 3.2, 1.3, 0.5], 0.3);
  const y = dalga([0.17, 0.47, 1.21, 3.3], [5, 2.6, 1.1, 0.45], 1.7) + 3 * Math.sin(2 * Math.PI * 0.27 * t + s);
  const r = dalga([0.13, 0.41, 1.1], [0.35, 0.16, 0.06], 2.9);
  const k = siddet * siddet * 1.6 + siddet * 0.4;
  return { x: x * k, y: y * k, r: r * k };
};

/* ------------------------------------------------------------ kadraj */
/** Çekim ölçekleri: karakterin tepeden itibaren kadraja giren oranı (1 = boydan). */
export const OLCEK: Record<string, number> = {
  EYP: 0.075, // aşırı yakın: gözler
  YP: 0.19, // yakın: baş + boyun (duygu doruğu)
  OYP: 0.31, // omuz/göğüs (konuşma)
  BP: 0.52, // bel plan
  DP: 0.74, // diz plan (amerikan)
  GP: 1.0, // boy plan
  UGP: 1.7, // genel: mekânla birlikte
  CGP: 2.8, // çok genel (establishing)
};
export type KadrajKisi = { x: number; ust: number; alt: number };
/**
 * Kişiye göre kamera önerisi (DİKEY 9:16 için ayarlı). Ölçek, karakterin tepeden itibaren görünen kısmını belirler;
 * o kısım ekranın `alan` kadarını kaplar (dikeyde ~%45: altta ön plan/altyazı, çevrede mekân kalır).
 * tepe: başın üstünden kadraj kenarına boşluk (ekran yüksekliği oranı).
 * yer: kişinin ekrandaki yatay yeri (0 sol, 0.5 orta, 1 sağ); bakis verilirse önünde boşluk kalır (üçte bir).
 * Sonuç yalnız öneri; dx/dy/zOran ile ya da elle sayıyla değiştirilir.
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

/* ------------------------------------------------------------ hazır hareketler (anahtar üretir) */
type K3 = [number, number, number];
const A = (t: number, c: K3, ease?: string, roll = 0): KamAnahtar => (ease ? [t, c[0], c[1], c[2], roll, ease] : [t, c[0], c[1], c[2], roll]);
export const HAREKET = {
  /** sabit plan: kamera durur (yine de elKamerasi ile nefes alabilir) */
  sabit: (t0: number, t1: number, c: K3) => [A(t0, c), A(t1, c)],
  /** itme (push-in): yavaşça yaklaş; duygu yoğunlaştıkça */
  itme: (t0: number, t1: number, c: K3, oran = 1.25, ease = "film") => [A(t0, c), A(t1, [c[0], c[1], c[2] * oran], ease)],
  /** çekme (pull-out): uzaklaş; yalnızlık, açığa çıkan bilgi */
  cekme: (t0: number, t1: number, c: K3, oran = 0.78, ease = "film") => [A(t0, c), A(t1, [c[0], c[1], c[2] * oran], ease)],
  /** yana kayma (truck): kamera yana yürür; Katman'larla derinlik verir */
  kayma: (t0: number, t1: number, c: K3, dx: number, ease = "film") => [A(t0, c), A(t1, [c[0] + dx, c[1], c[2]], ease)],
  /** vinç: yükselip/alçalırken hafif uzaklaşma (dy<0 yukarı) */
  vinc: (t0: number, t1: number, c: K3, dy: number, zOran = 0.92, ease = "film") => [A(t0, c), A(t1, [c[0], c[1] + dy, c[2] * zOran], ease)],
  /** savurma (whip pan): çok hızlı yatay geçiş; hareket bulanıklığıyla birlikte kullanılır */
  savurma: (t0: number, sure: number, a: K3, b: K3) => [A(t0, a), A(t0 + sure, b, "savur")],
  /** takip: bir konum listesini gecikmeli izler (operatör konuyu biraz geriden yakalar) */
  takip: (noktalar: [number, number, number][], z: number, gecikme = 0.25) => noktalar.map(([t, x, y]) => A(t + gecikme, [x, y, z], "film")),
  /** yörünge hissi: yana kayarken hafif roll; Katman'lı sahnede dönüyormuş gibi görünür */
  yorunge: (t0: number, t1: number, c: K3, dx: number, roll = 1.2) => [A(t0, c, undefined, -roll), A(t1, [c[0] + dx, c[1], c[2] * 1.04], "film", roll)],
};

/* ------------------------------------------------------------ çok katmanlı derinlik */
/** Katmanların okuduğu kamera durumu; ref: sahnenin "nötr" kamerası (ilk anahtar). */
export const KameraCtx = createContext<{ cam: KamDurum; ref: KamDurum } | null>(null);
export const useKamera = () => useContext(KameraCtx);

/**
 * derinlik: 1 = konunun düzlemi (karakterler) · >1 uzak (duvar 1.5, pencere dışı 3, gökyüzü 8) · <1 yakın (ön plan eşyası 0.7).
 * Uzak katman kamera kaymasının ve itmesinin ancak 1/derinlik kadarını görür. Kamera dönüşümünün İÇİNDE kullanılır.
 */
export const Katman: React.FC<{ derinlik: number; children: React.ReactNode }> = ({ derinlik, children }) => {
  const k = useKamera();
  if (!k || derinlik === 1) return <>{children}</>;
  const p = 1 / derinlik;
  const { cam, ref } = k;
  const cxL = ref.cx + (cam.cx - ref.cx) * p;
  const cyL = ref.cy + (cam.cy - ref.cy) * p;
  const zL = Math.exp(Math.log(ref.z) + (Math.log(cam.z) - Math.log(ref.z)) * p);
  const s = zL / cam.z;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", transformOrigin: "0 0", transform: `translate(${cam.cx}px, ${cam.cy}px) scale(${s}) translate(${-cxL}px, ${-cyL}px)` }}>
      {children}
    </div>
  );
};
