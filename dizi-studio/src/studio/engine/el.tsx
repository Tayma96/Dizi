/* =====================================================================================
 * ANATOMİK EL (bölümden bağımsız; insertler VE karakter rig'i aynı anatomiyi kullanır). Kullanıcı düzeltmesi, 7 Aralık 2026:
 * "El niye böyle durmuyor? Niye çok saçma el ve parmaklar." (referans: kullanıcının kendi eli, avuç içi, parmaklar hafif ayrık).
 *
 * YEREL ÇERÇEVE: birim u = avuç genişliği (boğum hattı). Orijin = bilek ortası, +y parmaklara doğru, −x başparmak tarafı.
 *   avuç boyu 1,08 u; parmak boyları orta 0,94 > yüzük 0,88 ≈ işaret 0,85 > serçe 0,68; boğum oranı 0,46 / 0,30 / 0,24.
 *   Parmaklar avuçtan KESİNTİSİZ çıkar: tüm parçalar tek siluet olarak çizilir (önce hepsinin dış çizgisi, sonra hepsinin dolgusu;
 *   parçalar arasında çizgi kalmaz), parmak araları perdeli (U biçimli ayrım, boğum hattının biraz üstünde).
 *   Başparmak avucun yan-alt köşesinden (tenar kası) çıkar; tenar şişkinliği avuç kenarında görünür.
 *   Kıvrım (kiv 0..1): boğumlar kameraya doğru bükülür, izdüşümde parmak kısalır (MCP 55°, PIP 75°, DIP 45° × kiv);
 *   90°'yi geçen parça avuca geri döner (yumruk) ve kendi dış çizgisiyle avucun ÜSTÜNE çizilir.
 *
 *  <ElAnatomik x y aci u ten poz ayna boy detay cizgi katman basHedef />
 *    x,y: bilek (ekran px); aci: +y'nin ekrandaki yönü (derece; 90 = aşağı); u: avuç genişliği (px); ayna: x aynası (sağ/sol el);
 *    boy: +y yönünde izdüşüm (0..1; el kameraya dönünce kısalır); detay: 0 (orta plan: siluet + boğum izi) | 1 (insert: gölge, çizgiler, tırnak);
 *    poz: EL_POZ adı ya da ElPoz nesnesi; katman: "hepsi" | "arka" (başparmak hariç) | "bas" (yalnız başparmağın ön parçaları);
 *    basHedef: başparmak ucunun YEREL hedefi (u) (ekran -> yerel için elYerel()).
 *    uzun / ince (B17, genel): parmak boyu / kalınlığı çarpanı (uzun parmaklı yaratık ya da korku eli; insan oranı 1).
 *  EL_POZ: dogal (referans fotoğraf: hafif ayrık, hafif kıvrık), acik, rahat (yanda sarkan), bitisik (düz el), avucIc, yumruk, tut (sap tutan),
 *          telefon (telefonu arkadan saran: parmaklar sol kenarı sarar, sırayla kısalır), isaret (dokunan işaret parmağı; ucu: elParmakUcu).
 * ===================================================================================== */
import React from "react";

export type V2 = [number, number];
export type ParmakAyar = { yay: number; kiv: number };
export type ElPoz = {
  parmak: [ParmakAyar, ParmakAyar, ParmakAyar, ParmakAyar];   // işaret, orta, yüzük, serçe
  bas: { aci: number; kiv: number; acik?: number };          // aci: +y'den başparmak tarafına (derece); acik: avuçtan uzaklaşma 0..1
  yuz: "avuc" | "sirt";                                       // izleyiciye dönük yüz
};

export const EL_TEN = "#f0c8a8", EL_GOLGE = "#d9a888", EL_TIRNAK = "#f7d6cc", EL_CIZGI = "#2b1d1a";

const P = (yay: number, kiv: number): ParmakAyar => ({ yay, kiv });
export const EL_POZ: Record<string, ElPoz> = {
  // kullanıcının referans eli: avuç izleyiciye, parmaklar hafif ayrık ve hafif kıvrık, başparmak açık
  dogal: { parmak: [P(-9, 0.12), P(-2, 0.1), P(6, 0.14), P(15, 0.2)], bas: { aci: 52, kiv: 0.15, acik: 0.8 }, yuz: "avuc" },
  acik: { parmak: [P(-12, 0.06), P(-3, 0.05), P(7, 0.08), P(18, 0.12)], bas: { aci: 60, kiv: 0.05, acik: 1 }, yuz: "sirt" },
  avucIc: { parmak: [P(-4, 0.08), P(-1, 0.06), P(3, 0.08), P(7, 0.12)], bas: { aci: 30, kiv: 0.1, acik: 0.4 }, yuz: "avuc" },
  // yanda sarkan gevşek el: parmaklar bitişiğe yakın, kıvrım serçeye doğru artar, başparmak işaretin yanında
  rahat: { parmak: [P(-3, 0.3), P(0, 0.36), P(3, 0.42), P(6, 0.5)], bas: { aci: 18, kiv: 0.25, acik: 0.25 }, yuz: "sirt" },
  bitisik: { parmak: [P(-2, 0.04), P(0, 0.03), P(2, 0.04), P(4, 0.06)], bas: { aci: 14, kiv: 0.1, acik: 0.15 }, yuz: "sirt" },
  yumruk: { parmak: [P(-2, 0.95), P(0, 1), P(2, 1), P(4, 0.95)], bas: { aci: 40, kiv: 0.8, acik: 0.2 }, yuz: "sirt" },
  tut: { parmak: [P(-2, 0.8), P(0, 0.84), P(2, 0.86), P(4, 0.84)], bas: { aci: 38, kiv: 0.45, acik: 0.3 }, yuz: "sirt" },
  // telefonu arkadan saran sağ el (ekran izleyiciye): parmaklar sol kenarda kıvrılır; uçları sırayla kısalır
  telefon: { parmak: [P(-6, 0.4), P(-1, 0.44), P(4, 0.48), P(10, 0.5)], bas: { aci: 46, kiv: 0.2, acik: 0.6 }, yuz: "avuc" },
  // (B17) ekrana dokunan işaret parmağı, sırt görünüşü: işaret düz (hafif kıvrık), diğerleri avuca kıvrık, başparmak orta parmağın üstünde
  isaret: { parmak: [P(-3, 0.06), P(2, 0.86), P(4, 0.9), P(6, 0.88)], bas: { aci: 26, kiv: 0.45, acik: 0.25 }, yuz: "sirt" },
  // (B18 P2) "parmağımı takip et": yumruk, başparmak dimdik dışarıda (sırt görünüşü)
  basparmak: { parmak: [P(-2, 0.92), P(0, 0.98), P(2, 0.98), P(4, 0.94)], bas: { aci: 78, kiv: 0.0, acik: 1 }, yuz: "sirt" },
  // (B18 P2) "dur" işareti: avuç karşıya, parmaklar bitişik ve dik, başparmak yanda
  dur: { parmak: [P(-3, 0.02), P(0, 0.01), P(3, 0.02), P(6, 0.04)], bas: { aci: 34, kiv: 0.05, acik: 0.5 }, yuz: "avuc" },
  // (B18 P2 rev, GENEL) "parmağımı takip et" / gösteren işaret: avuç izleyiciye, işaret dimdik ve hafif dışa, öbürleri avuca kıvrık,
  // başparmak kıvrık parmakların ÜSTÜNDE (orta parmak hareketiyle karışmasın diye başparmak + kenardaki parmak okunur)
  isaretYukari: { parmak: [P(-4, 0.0), P(0, 1), P(2, 1), P(4, 1)], bas: { aci: 18, kiv: 0.85, acik: 0.15 }, yuz: "sirt" },   // rev2: sırt görünüşü, öbür parmaklar tam yumruk (kullanıcı: "parmakları kapat, yalnız işaret")
  // (B18 P2) orta parmak: orta dik, diğerleri avuca kıvrık, başparmak kıvrık parmakların üstünde
  orta: { parmak: [P(-2, 0.9), P(0, 0.03), P(2, 0.92), P(4, 0.9)], bas: { aci: 24, kiv: 0.5, acik: 0.2 }, yuz: "sirt" },
};

/* anatomi (u) */
const KOK0: V2[] = [[-0.36, 1.02], [-0.12, 1.08], [0.12, 1.05], [0.34, 0.96]];   // parmak kökleri (avuç yüzü)
const BOY0 = [0.85, 0.94, 0.88, 0.68];
const GEN0 = [0.225, 0.235, 0.22, 0.19];
const ORAN = [0.46, 0.3, 0.24];
const FLEKS = [55, 75, 45];
const D2R = Math.PI / 180;
/** TEKİNSİZ EL (yaratık; insan elinin bilinçli zıddı): beş parmak AYNI boyda, aynı kalınlıkta, tırnaksız; kökler tek hizada;
 *  boğum kırışıkları birbirinin kopyası, avuç çizgisi yok. <ElAnatomik esit /> ya da <ElTip.Provider value={{ esit: true }}> (rig kolları). */
export const ElTip = React.createContext<{ esit?: boolean }>({});
const KOK_E: V2[] = [[-0.36, 1.05], [-0.12, 1.05], [0.12, 1.05], [0.36, 1.05]];
const BOY_E = [0.86, 0.86, 0.86, 0.86];
const GEN_E = [0.215, 0.215, 0.215, 0.215];

type Parca = { noktalar: V2[]; gen: number[]; ust?: boolean; tirnak?: boolean; tirnakAci?: number };

/** parmak zinciri: kök, yön (derece, +y'den +x'e), kıvrım -> izdüşen noktalar + parça genişlikleri */
const parmakZincir = (kok: V2, yay: number, kiv: number, L: number, g: number, boy: number, yuz: "avuc" | "sirt"): Parca[] => {
  const out: Parca[] = [];
  let p = kok, top = 0;
  const yon = (yay * (1 - 0.35 * kiv)) * D2R;
  const dx = Math.sin(yon), dy = Math.cos(yon);
  for (let i = 0; i < 3; i++) {
    // tam yumrukta (kiv > 0,85) kök boğum ~85°e kadar bükülür: sırt görünüşünde yalnız boğum sırası kalır (B18 P2, "parmakları kapat")
    top += (i === 0 ? FLEKS[0] + 30 * Math.max(0, (kiv - 0.85) / 0.15) : FLEKS[i]) * kiv;
    const l = L * ORAN[i] * Math.cos(top * D2R);
    // kıvrılan parça kameraya geldikçe hafif yana kayar (dümdüz değil)
    const q: V2 = [p[0] + dx * l + 0.012 * kiv * (i + 1) * Math.sign(yay || 1), p[1] + dy * l * boy];
    const geri = top > 90;
    const w0 = g * (1 - 0.07 * i), w1 = g * (1 - 0.07 * (i + 1)) * (i === 2 ? 0.92 : 1);
    out.push({ noktalar: [p, q], gen: [w0, w1], ust: geri, tirnak: i === 2 && ((yuz === "sirt" && !geri) || (yuz === "avuc" && geri)), tirnakAci: Math.atan2(q[1] - p[1], q[0] - p[0]) });
    p = q;
  }
  return out;
};

/** (B17, genel) parmak ucunun YEREL konumu ve son boğumun yönü (u). i: 0 işaret .. 3 serçe. Ekrana: elEkran(). Kavrama/dokunma hizası için. */
export const elParmakUcu = (poz: string | ElPoz, i: number, boy = 1, parmakKiv = 0, uzun = 1): { uc: V2; yon: V2; gen: number } => {
  const pz: ElPoz = typeof poz === "string" ? EL_POZ[poz] ?? EL_POZ.dogal : poz;
  const pa = pz.parmak[i];
  const z = parmakZincir([KOK0[i][0], KOK0[i][1] * boy], pa.yay, Math.min(1, pa.kiv + parmakKiv), BOY0[i] * uzun, GEN0[i], boy, pz.yuz);
  const [a, b] = z[2].noktalar;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { uc: b, yon: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], gen: GEN0[i] };
};

/** iki kemikli IK (yerel) */
const ik2 = (a: V2, t: V2, l1: number, l2: number, yon: number): V2 => {
  const dx = t[0] - a[0], dy = t[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.999);
  const ang = Math.atan2(dy, dx);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const b = Math.acos(Math.max(-1, Math.min(1, c))) * yon;
  return [a[0] + Math.cos(ang + b) * l1, a[1] + Math.sin(ang + b) * l1];
};

/** ekran noktası -> elin yerel çerçevesi (u) */
export const elYerel = (x: number, y: number, aci: number, u: number, nokta: V2, ayna = false, boy = 1): V2 => {
  const r = (aci - 90) * D2R;
  const dx = nokta[0] - x, dy = nokta[1] - y;
  const lx = (dx * Math.cos(r) + dy * Math.sin(r)) / u, ly = (-dx * Math.sin(r) + dy * Math.cos(r)) / u;
  return [ayna ? -lx : lx, ly / boy];
};
/** yerel (u) -> ekran */
export const elEkran = (x: number, y: number, aci: number, u: number, p: V2, ayna = false, boy = 1): V2 => {
  const r = (aci - 90) * D2R;
  const lx = (ayna ? -p[0] : p[0]) * u, ly = p[1] * boy * u;
  return [x + lx * Math.cos(r) - ly * Math.sin(r), y + lx * Math.sin(r) + ly * Math.cos(r)];
};

const kapsul = (a: V2, b: V2, w0: number, w1: number) => {
  // incelen kapsül: iki uç yarım daire + yan kenarlar
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const r0 = w0 / 2, r1 = w1 / 2;
  const A1: V2 = [a[0] + nx * r0, a[1] + ny * r0], A2: V2 = [a[0] - nx * r0, a[1] - ny * r0];
  const B1: V2 = [b[0] + nx * r1, b[1] + ny * r1], B2: V2 = [b[0] - nx * r1, b[1] - ny * r1];
  const f = (v: number) => v.toFixed(4);
  return `M ${f(A1[0])} ${f(A1[1])} L ${f(B1[0])} ${f(B1[1])} A ${f(r1)} ${f(r1)} 0 0 0 ${f(B2[0])} ${f(B2[1])} L ${f(A2[0])} ${f(A2[1])} A ${f(r0)} ${f(r0)} 0 0 0 ${f(A1[0])} ${f(A1[1])} Z`;
};

let SAY = 0;

export const ElAnatomik: React.FC<{
  x: number; y: number; aci: number; u: number; ten?: string; golge?: string; tirnak?: string; cizgi?: number; cizgiRenk?: string;
  poz?: string | ElPoz; ayna?: boolean; boy?: number; detay?: 0 | 1; katman?: "hepsi" | "arka" | "bas"; basHedef?: V2;
  bilek?: number; bilekGen?: number; parmakKiv?: number; esit?: boolean; uzun?: number; ince?: number;
}> = ({ x, y, aci, u, ten = EL_TEN, golge = EL_GOLGE, tirnak = EL_TIRNAK, cizgi, cizgiRenk = EL_CIZGI, poz = "dogal", ayna = false, boy = 1, detay = 1, katman = "hepsi", basHedef, bilek = 0.5, bilekGen = 0.62, parmakKiv = 0, esit: esitP, uzun = 1, ince = 1 }) => {
  const esit = esitP ?? React.useContext(ElTip).esit ?? false;
  const KOK = esit ? KOK_E : KOK0, BOY = esit ? BOY_E : BOY0, GEN = esit ? GEN_E : GEN0;
  const idRef = React.useRef(`elA${SAY++}`);
  const id = idRef.current;
  const pz: ElPoz = typeof poz === "string" ? EL_POZ[poz] ?? EL_POZ.dogal : poz;
  const o = (cizgi ?? Math.max(2, u * 0.045)) / u;   // dış çizgi (yerel birim)

  /* ---- avuç (avuç yüzü; sırt görünüşünde aynı siluet) */
  const bh = bilekGen / 2;
  const avuc = `M ${-bh} ${-bilek} C ${-bh} ${-bilek * 0.4} ${-0.36} ${-0.05} ${-0.37} ${0.08 * boy}
    C ${-0.46} ${0.2 * boy} ${-0.6} ${0.34 * boy} ${-0.58} ${0.56 * boy}
    C ${-0.57} ${0.7 * boy} ${-0.5} ${0.84 * boy} ${-0.47} ${1.0 * boy}
    L ${-0.24} ${1.08 * boy} L 0 ${1.12 * boy} L ${0.24} ${1.08 * boy} L ${0.45} ${0.97 * boy}
    C ${0.51} ${0.78 * boy} ${0.53} ${0.5 * boy} ${0.48} ${0.28 * boy}
    C ${0.44} ${0.14 * boy} ${0.38} ${0.04 * boy} ${0.37} ${0.0}
    C ${bh} ${-bilek * 0.4} ${bh} ${-bilek * 0.4} ${bh} ${-bilek} Z`;
  const avucKenar = `M ${-bh} ${-bilek} C ${-bh} ${-bilek * 0.4} ${-0.36} ${-0.05} ${-0.37} ${0.08 * boy}
    C ${-0.46} ${0.2 * boy} ${-0.6} ${0.34 * boy} ${-0.58} ${0.56 * boy}
    C ${-0.57} ${0.7 * boy} ${-0.5} ${0.84 * boy} ${-0.47} ${1.0 * boy}
    L ${-0.24} ${1.08 * boy} L 0 ${1.12 * boy} L ${0.24} ${1.08 * boy} L ${0.45} ${0.97 * boy}
    C ${0.51} ${0.78 * boy} ${0.53} ${0.5 * boy} ${0.48} ${0.28 * boy}
    C ${0.44} ${0.14 * boy} ${0.38} ${0.04 * boy} ${0.37} ${0.0}
    C ${bh} ${-bilek * 0.4} ${bh} ${-bilek * 0.4} ${bh} ${-bilek}`;   // alt kenar (kol içinde) çizilmez

  /* ---- parmaklar */
  const parmaklar = pz.parmak.map((pa, i) => {
    const k: V2 = [KOK[i][0], KOK[i][1] * boy];
    return parmakZincir(k, pa.yay, Math.min(1, pa.kiv + parmakKiv), BOY[i] * uzun, GEN[i] * ince, boy, pz.yuz);
  });
  /* ---- perdeler: komşu parmaklar arasında U biçimli deri (boğum hattının üstünde) */
  const perde: string[] = [];
  for (let i = 0; i < 3; i++) {
    const a = parmaklar[i][0], b = parmaklar[i + 1][0];
    const ha = 0.3, hb = 0.3;
    const A: V2 = [a.noktalar[0][0] + (a.noktalar[1][0] - a.noktalar[0][0]) * ha + a.gen[0] * 0.45, a.noktalar[0][1] + (a.noktalar[1][1] - a.noktalar[0][1]) * ha];
    const B: V2 = [b.noktalar[0][0] + (b.noktalar[1][0] - b.noktalar[0][0]) * hb - b.gen[0] * 0.45, b.noktalar[0][1] + (b.noktalar[1][1] - b.noktalar[0][1]) * hb];
    const C: V2 = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 0.05 * boy];
    perde.push(`M ${a.noktalar[0][0]} ${a.noktalar[0][1] - 0.04} L ${A[0]} ${A[1]} Q ${C[0]} ${C[1]} ${B[0]} ${B[1]} L ${b.noktalar[0][0]} ${b.noktalar[0][1] - 0.04} Z`);
  }

  /* ---- başparmak: tenar kökünden, metakarp (kalın) + iki boğum */
  const T0: V2 = [-0.26, 0.2 * boy];
  const bA = (pz.bas.aci + 10) * D2R, acik = pz.bas.acik ?? 0.6;
  const T1: V2 = [T0[0] - Math.sin(bA) * (0.34 + 0.1 * acik), T0[1] + Math.cos(bA) * (0.34 + 0.1 * acik) * boy];
  let T2: V2, T3: V2;
  const L1 = esit ? 0.44 : 0.33, L2 = esit ? 0.4 : 0.28;   // tekinsiz: başparmak da öbürleri kadar uzun
  if (basHedef) {
    T2 = ik2(T1, basHedef, L1, L2, 1);
    const d = Math.hypot(basHedef[0] - T2[0], basHedef[1] - T2[1]) || 1;
    T3 = [T2[0] + ((basHedef[0] - T2[0]) / d) * L2, T2[1] + ((basHedef[1] - T2[1]) / d) * L2];
  } else {
    const a1 = bA - 8 * D2R, k1 = pz.bas.kiv * 40, k2 = pz.bas.kiv * 50;
    const c1 = Math.cos(k1 * D2R), c2 = Math.cos((k1 + k2) * D2R);
    T2 = [T1[0] - Math.sin(a1) * L1 * c1, T1[1] + Math.cos(a1) * L1 * c1 * boy];
    const a2 = a1 - 14 * D2R - pz.bas.kiv * 25 * D2R;
    T3 = [T2[0] - Math.sin(a2) * L2 * c2, T2[1] + Math.cos(a2) * L2 * c2 * boy];
  }
  const basMeta = kapsul(T0, T1, 0.36, 0.27);
  const basParca: Parca[] = [{ noktalar: [T1, T2], gen: [0.265, 0.25] }, { noktalar: [T2, T3], gen: [0.25, 0.225], tirnak: !esit && (pz.yuz === "sirt" || !!basHedef), tirnakAci: Math.atan2(T3[1] - T2[1], T3[0] - T2[0]) }];

  const parmakYol = parmaklar.flat().filter((p) => !p.ust).map((p) => kapsul(p.noktalar[0], p.noktalar[1], p.gen[0], p.gen[1]));
  const ustYol = parmaklar.flat().filter((p) => p.ust).map((p) => kapsul(p.noktalar[0], p.noktalar[1], p.gen[0], p.gen[1]));
  const basYol = basParca.map((p) => kapsul(p.noktalar[0], p.noktalar[1], p.gen[0], p.gen[1]));

  // tek siluet: katman "hepsi"de başparmak da avuçla birleşik (kökünde çizgi kalmaz); "arka"/"bas" ayrımında başparmağın ön parçaları ayrı
  // başparmağın ön boğumları her zaman avucun ÜSTÜNE kendi çizgisiyle çizilir (avucun önünden geçince kaybolmasın); kökü (T1) dolguyla kaynar
  const govdeYol = [...perde, ...parmakYol, basMeta];
  const tr = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(aci - 90).toFixed(2)}) scale(${ayna ? -u : u} ${u})`;
  const arka = katman !== "bas", on = katman !== "arka";

  // birleşik siluet: önce bütün parçaların dış çizgisi (kalın), sonra bütün dolgular -> parçalar arası çizgi kalmaz
  const siluet = (yollar: string[], kenarli: string[], avucVar: boolean) => (
    <g>
      {avucVar ? <path d={avucKenar} fill="none" stroke={cizgiRenk} strokeWidth={o * 2} strokeLinejoin="round" /> : null}
      {avucVar ? <path d={avuc} fill={cizgiRenk} /> : null}
      {[...yollar, ...kenarli].map((d, i) => <path key={i} d={d} fill={cizgiRenk} stroke={cizgiRenk} strokeWidth={o * 2} strokeLinejoin="round" />)}
      {avucVar ? <path d={avuc} fill={ten} /> : null}
      {[...yollar, ...kenarli].map((d, i) => <path key={`f${i}`} d={d} fill={ten} stroke={ten} strokeWidth={0.004} />)}
    </g>
  );

  /* ---- ayrıntı (insert): yumuşak kenar gölgesi, tenar, boğum kırışıkları, avuç çizgileri, tırnaklar */
  const kiris = (p: Parca, yer: number, k = 1) => {
    const [a, b] = p.noktalar, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const nx = -Math.sin(ang), ny = Math.cos(ang), w = (p.gen[0] * 0.36) * k;
    const c: V2 = [a[0] + (b[0] - a[0]) * yer, a[1] + (b[1] - a[1]) * yer];
    return `M ${c[0] - nx * w} ${c[1] - ny * w} Q ${c[0] + Math.cos(ang) * 0.012} ${c[1] + Math.sin(ang) * 0.012} ${c[0] + nx * w} ${c[1] + ny * w}`;
  };
  const tirnakCiz = (p: Parca, i: number) => {
    const [a, b] = p.noktalar, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.03) return null;
    const ang = p.tirnakAci ?? 0, w = p.gen[1] * 0.56, l = Math.min(L * 0.55, p.gen[1] * 0.72);
    const c: V2 = [b[0] - Math.cos(ang) * (l * 0.5 + p.gen[1] * 0.08), b[1] - Math.sin(ang) * (l * 0.5 + p.gen[1] * 0.08)];
    return (
      <g key={`t${i}`} transform={`translate(${c[0]} ${c[1]}) rotate(${(ang * 180) / Math.PI})`}>
        <rect x={-l / 2} y={-w / 2} width={l} height={w} rx={w * 0.45} fill={tirnak} stroke={golge} strokeWidth={o * 0.6} />
        <rect x={l * 0.05} y={-w * 0.3} width={l * 0.35} height={w * 0.6} rx={w * 0.3} fill="#fff" opacity={0.35} />
      </g>
    );
  };
  const avucYuz = pz.yuz === "avuc";
  const tumParca = parmaklar.flat();
  const ayrinti = detay ? (
    <g>
      <defs>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={0.045} /></filter>
        <filter id={`${id}c`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={0.012} /></filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-3} y={-3} width={6} height={6}>
          {arka ? <path d={avuc} fill="#fff" /> : null}
          {(arka ? govdeYol : []).concat(on ? basYol : []).map((d, i) => <path key={i} d={d} fill="#fff" />)}
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        {/* kenara doğru yumuşak koyulaşma (hacim) */}
        <g filter={`url(#${id}b)`} opacity={0.55}>
          {arka ? <path d={avucKenar} fill="none" stroke={golge} strokeWidth={0.12} /> : null}
          {(arka ? [...perde.slice(0, 0), ...parmakYol, basMeta] : []).concat(on ? basYol : []).map((d, i) => <path key={i} d={d} fill="none" stroke={golge} strokeWidth={0.07} />)}
        </g>
        {arka && avucYuz ? (
          <g>
            {/* avuç çukuru ve tenar/hipotenar şişkinlikleri */}
            <ellipse cx={0.02} cy={0.6 * boy} rx={0.22} ry={0.2 * boy} fill={golge} opacity={0.28} filter={`url(#${id}b)`} />
            <ellipse cx={-0.36} cy={0.34 * boy} rx={0.17} ry={0.24 * boy} fill="#fff4ea" opacity={0.3} filter={`url(#${id}b)`} />
            <ellipse cx={0.34} cy={0.42 * boy} rx={0.12} ry={0.26 * boy} fill="#fff4ea" opacity={0.22} filter={`url(#${id}b)`} />
            {/* avuç çizgileri: kalp, akıl, hayat (ince, soluk); tekinsiz elde YOK */}
            <g fill="none" stroke={golge} strokeWidth={0.014} strokeLinecap="round" opacity={esit ? 0 : 0.85} filter={`url(#${id}c)`}>
              <path d={`M 0.47 ${0.8 * boy} C 0.3 ${0.86 * boy} 0.08 ${0.9 * boy} -0.2 ${0.95 * boy}`} />
              <path d={`M -0.5 ${0.76 * boy} C -0.25 ${0.7 * boy} 0.02 ${0.66 * boy} 0.32 ${0.56 * boy}`} />
              <path d={`M -0.48 ${0.74 * boy} C -0.3 ${0.6 * boy} -0.2 ${0.4 * boy} -0.16 ${0.08 * boy}`} />
              <path d={`M 0.02 ${0.12 * boy} C 0.03 ${0.35 * boy} 0.02 ${0.5 * boy} -0.02 ${0.66 * boy}`} opacity={0.5} />
            </g>
            {/* parmak kökü kırışıkları (perdenin hemen üstü) */}
            <g fill="none" stroke={golge} strokeWidth={0.013} strokeLinecap="round" opacity={0.8}>
              {tumParca.filter((_, i) => i % 3 === 0).map((p, i) => <path key={i} d={kiris(p, 0.36)} />)}
            </g>
          </g>
        ) : null}
        {arka && !avucYuz ? (
          <g>
            {/* elin sırtı: boğum tümsekleri ve tendon izi */}
            {parmaklar.map((pp, i) => <ellipse key={i} cx={pp[0].noktalar[0][0]} cy={pp[0].noktalar[0][1] - 0.03} rx={0.05} ry={0.035} fill="#fff4ea" opacity={0.18} filter={`url(#${id}c)`} />)}
            <g fill="none" stroke={golge} strokeWidth={0.012} opacity={0.4} filter={`url(#${id}c)`}>
              {KOK.map((k, i) => <path key={i} d={`M ${k[0] * 0.55} ${0.2 * boy} Q ${k[0] * 0.8} ${0.6 * boy} ${k[0]} ${(k[1] - 0.12) * boy}`} />)}
            </g>
          </g>
        ) : null}
        {/* her parmakta 2 boğum kırışığı */}
        <g fill="none" stroke={golge} strokeWidth={0.012} strokeLinecap="round" opacity={avucYuz ? 0.85 : 0.55}>
          {arka ? parmaklar.map((pp, i) => (
            <g key={i}>
              <path d={kiris(pp[1], 0.0)} />
              <path d={kiris(pp[2], 0.0)} />
            </g>
          )) : null}
          {on ? <path d={kiris(basParca[1], 0.0)} /> : null}
        </g>
        {/* parmak ucu dolgunluğu (ışık) */}
        {arka ? tumParca.filter((_, i) => i % 3 === 2).map((p, i) => <circle key={i} cx={p.noktalar[1][0]} cy={p.noktalar[1][1]} r={p.gen[1] * 0.32} fill="#fff6ee" opacity={0.25} filter={`url(#${id}c)`} />) : null}
      </g>
    </g>
  ) : (
    // orta plan: yalnız boğum izleri (parmaklar okunur, pençe değil)
    <g fill="none" stroke={golge} strokeWidth={0.03} strokeLinecap="round" opacity={0.7}>
      {arka ? parmaklar.map((pp, i) => <path key={i} d={kiris(pp[1], 0.0, 0.8)} />) : null}
    </g>
  );

  return (
    <g transform={tr}>
      {arka ? siluet(govdeYol, [], true) : null}
      {/* avuca geri katlanan parçalar (yumruk): kendi dış çizgisiyle üstte */}
      {/* sırt görünüşünde avuca katlanan parçalar elin ARKASINDA kalır (görünmez); yalnız avuç görünüşünde çizilir (B18 P2) */}
      {arka && ustYol.length && pz.yuz === "avuc" ? siluet(ustYol, [], false) : null}
      {on ? (
        <g>
          {basYol.map((d, i) => <path key={i} d={d} fill={cizgiRenk} stroke={cizgiRenk} strokeWidth={o * 2} strokeLinejoin="round" />)}
          {katman === "hepsi" ? <path d={kapsul(T0, T1, 0.36 - o * 2, 0.27 - o * 2)} fill={ten} /> : null}
          {basYol.map((d, i) => <path key={`f${i}`} d={d} fill={ten} stroke={ten} strokeWidth={0.004} />)}
          {katman === "hepsi" ? <circle cx={T1[0]} cy={T1[1]} r={0.265 / 2 - o * 0.6} fill={ten} /> : null}
        </g>
      ) : null}
      {ayrinti}
      {detay && arka && !esit ? tumParca.map((p, i) => (p.tirnak ? tirnakCiz(p, i) : null)) : null}
      {!detay && arka && !avucYuz && !esit ? tumParca.map((p, i) => (p.tirnak ? <circle key={`n${i}`} cx={p.noktalar[1][0] - Math.cos(p.tirnakAci ?? 0) * p.gen[1] * 0.25} cy={p.noktalar[1][1] - Math.sin(p.tirnakAci ?? 0) * p.gen[1] * 0.25} r={p.gen[1] * 0.22} fill={tirnak} opacity={0.9} /> : null)) : null}
      {on ? basParca.map((p, i) => (p.tirnak && detay ? tirnakCiz(p, 100 + i) : null)) : null}
    </g>
  );
};
