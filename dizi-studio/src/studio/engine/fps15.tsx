/* =====================================================================================
 * 7/24 Bölüm 14 (dosyalar 724-15-*): "b15_fps" — GERÇEKÇİ vücut kamerası (Unrecord benzeri), kodla.
 *  - Gerçek perspektif (metre; x yan, y yukarı, z ileri). Kamera [t,x,y,z,yaw°,pitch°,roll°]; yaw −90 = −x'e bakış, POZİTİF pitch = aşağı.
 *  - İKİ GEÇİŞLİ IŞIK: A = el feneri (yüzeyler mesafe karesiyle söner; ekran uzayında sıcak çekirdek + halka + yumuşak kenar maskesi),
 *    B = ortam ışıkları (floresan paneller, sahne feneri, dükkân ışığı, kırmızı göz yansıması). Yüzeyler karo karo gölgelenir:
 *    yakın duvar parlar, uzak duvar söner. Geçişler "screen" ile toplanır.
 *  - OTOMATİK POZLAMA: koni içindeki ışınlar sahneye atılır, son ~1 sn'lik parlaklık üstel ortalanır; yakın duvara dönünce önce patlar sonra
 *    oturur, karanlığa dönünce kazanç açılır (gren artar).
 *  - BÖLGE + PORTAL: dükkân / koridor / miting odası / backrooms. Kapı açıklığından komşu bölge kırpılarak çizilir; kapı kanadı komşu bölgenin
 *    parçası olarak derinlikle sıralanır (kanat açıldıkça arkası görünür).
 *  - VÜCUT KAMERASI SONRASI: fıçı bükülmesi (merkez büyür, kenar sıkışır), kenarda renk sapması, yön bulanıklığı (hızlı dönüş), sensör grenı,
 *    karanlıkta siyah seviyesi kalkması, vinyet, adım sallantısı.
 * Hepsi kendi çizimimiz; gamalı haç vb. sembol YOK. Eski "b8_fps" (Inserts19) DEĞİŞMEDİ.
 * ===================================================================================== */
import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { karakter } from "./Inserts16";
import { Sahne3D } from "./fps3d/Kamera3D";
import { Dunya3D } from "./fps3d/Dunya3D";

export type Insert25Kind = "b15_fps";
export const INSERT25_KINDS: Insert25Kind[] = ["b15_fps"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
type V3 = [number, number, number];
type RGB = [number, number, number];
const W = 1080, H = 1920;
const O = "#2b1d1a";

const prm = (text?: string[]): Prm => {
  try {
    return text?.[0] ? JSON.parse(text[0]) : {};
  } catch {
    return {};
  }
};
const ss = (a: number, b: number, t: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / Math.max(1e-6, b - a)));
  return u * u * (3 - 2 * u);
};
const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = ss(a[0], b[0], t);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};
/** doğrusal (yürüyüş konumu için: ayak kaymasın) */
const kfL = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
const bas = <T,>(k: [number, T][] | undefined, t: number, d: T): T => {
  if (!k) return d;
  let v = d;
  for (const [a, x] of k) if (t >= a) v = x;
  return v;
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);

/* ------------------------------------------------------------------ kamera ve izdüşüm */
type Cam = { x: number; y: number; z: number; yaw: number; pitch: number };
type G = { c: Cam; F: number };
const toCam = (c: Cam, p: V3): V3 => {
  const dx = p[0] - c.x, dy = p[1] - c.y, dz = p[2] - c.z;
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  return [x1, dy * cp + z1 * sp, -dy * sp + z1 * cp];
};
/** kamera uzayı yönü -> dünya yönü (toCam'ın tersi, öteleme yok) */
const fromCamDir = (c: Cam, v: V3): V3 => {
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const y = v[1] * cp - v[2] * sp, z1 = v[1] * sp + v[2] * cp, x1 = v[0];
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  return [x1 * cy + z1 * sy, y, -x1 * sy + z1 * cy];
};
const NEAR = 0.06;
const proj = (g: G, q: V3): [number, number] => [W / 2 + (g.F * q[0]) / q[2], H / 2 - (g.F * q[1]) / q[2]];
const pt = (g: G, p: V3) => {
  const q = toCam(g.c, p);
  return q[2] > NEAR ? { s: proj(g, q), d: q[2] } : null;
};
const polyD = (g: G, pts: V3[]): string | null => {
  const q = pts.map((p) => toCam(g.c, p));
  const out: V3[] = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length];
    const ai = a[2] >= NEAR, bi = b[2] >= NEAR;
    if (ai) out.push(a);
    if (ai !== bi) {
      const u = (NEAR - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]);
    }
  }
  if (out.length < 3) return null;
  return "M " + out.map((v) => { const [x, y] = proj(g, v); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" L ") + " Z";
};

/* ------------------------------------------------------------------ ışık */
type Lt = { p: V3; I: number; k: number; tint: RGB; dir?: V3; c0?: number; c1?: number };
type Pass = { lights: Lt[]; amb: number; ambTint: RGB; gain: number; fog?: { renk: RGB; L: number }; ad: "A" | "B" };
/** bir noktadaki ışık (RGB çarpanı); N yüzey normali (dünyada) */
const isikAt = (ps: Pass, P: V3, N: V3 | null): RGB => {
  let r = ps.amb * ps.ambTint[0], gg = ps.amb * ps.ambTint[1], b = ps.amb * ps.ambTint[2];
  for (const L of ps.lights) {
    if (L.I <= 0.0005) continue;
    const v = sub(L.p, P), d2 = dot(v, v);
    const lam = N ? Math.max(0, dot(N, v) / Math.sqrt(d2 + 1e-9)) : 0.7;
    let e = (L.I * (0.22 + 0.78 * lam)) / (d2 + L.k);
    if (L.dir) { const ca = -dot(L.dir, v) / Math.sqrt(d2 + 1e-9); e *= 0.04 + 0.96 * ss(L.c1 ?? 0.8, L.c0 ?? 0.95, ca); }
    r += e * L.tint[0]; gg += e * L.tint[1]; b += e * L.tint[2];
  }
  // film eğrisi: karanlık uzak yüzeyler görünür kalır, fenerin dibindeki yakın yüzey yumuşakça doyar (lineer patlama yok)
  const tm = (x: number) => 1.25 * (1 - Math.exp(-1.1 * x));
  return [tm(r * ps.gain), tm(gg * ps.gain), tm(b * ps.gain)];
};
const renkS = (alb: RGB, l: RGB, ps: Pass, d: number) => {
  let r = alb[0] * l[0], gg = alb[1] * l[1], b = alb[2] * l[2];
  if (ps.fog) {
    const u = 1 - Math.exp(-Math.max(0, d) / ps.fog.L);
    const fl = ps.fog.renk;
    r += (fl[0] - r) * u; gg += (fl[1] - gg) * u; b += (fl[2] - b) * u;
  }
  return `rgb(${Math.min(255, r) | 0},${Math.min(255, gg) | 0},${Math.min(255, b) | 0})`;
};

type It = { d: number; el: React.ReactNode };
type Liste = { zemin: It[]; tavan: It[]; dik: It[]; ust: React.ReactNode[] };
const yeniListe = (): Liste => ({ zemin: [], tavan: [], dik: [], ust: [] });
/** düz bir yüzeyi karolara bölüp her karoyu kendi ışığıyla boyar (mesafe düşümü yumuşak görünür) */
const yuzey = (L: Liste, g: G, ps: Pass, key: string, O3: V3, U: V3, V: V3, nu: number, nv: number, N: V3, alb: (i: number, j: number) => RGB, tur: "zemin" | "tavan" | "dik" = "dik", stroke?: string) => {
  const merkez = add(O3, add(mul(U, 0.5), mul(V, 0.5)));
  if (dot(N, sub([g.c.x, g.c.y, g.c.z], merkez)) <= 0) return;           // arka yüz
  const hedef = L[tur];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = add(O3, add(mul(U, i / nu), mul(V, j / nv)));
    const b = add(a, mul(U, 1 / nu)), c2 = add(b, mul(V, 1 / nv)), d = add(a, mul(V, 1 / nv));
    const m = add(a, add(mul(U, 0.5 / nu), mul(V, 0.5 / nv)));
    const q = toCam(g.c, m);
    if (q[2] < -2.5) continue;
    const dd = polyD(g, [a, b, c2, d]);
    if (!dd) continue;
    const dist = len(sub(m, [g.c.x, g.c.y, g.c.z]));
    const fill = renkS(alb(i, j), isikAt(ps, m, N), ps, dist);
    hedef.push({ d: dist, el: <path key={`${key}${i}_${j}`} d={dd} fill={fill} stroke={stroke ?? fill} strokeWidth={stroke ? 1.2 : 0.6} /> });
  }
};
/** tek parça çokgen (küçük nesne), ortasındaki ışıkla */
const parca = (L: Liste, g: G, ps: Pass, key: string, pts: V3[], N: V3 | null, alb: RGB, tur: "zemin" | "tavan" | "dik" = "dik", ek?: number) => {
  const m = mul(pts.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / pts.length);
  if (N && dot(N, sub([g.c.x, g.c.y, g.c.z], m)) <= 0) return;
  const dd = polyD(g, pts);
  if (!dd) return;
  const dist = len(sub(m, [g.c.x, g.c.y, g.c.z]));
  const fill = renkS(alb, isikAt(ps, m, N), ps, dist);
  L[tur].push({ d: dist + (ek ?? 0), el: <path key={key} d={dd} fill={fill} stroke={fill} strokeWidth={0.6} /> });
};
/** kutu (koli, sandık): eksenlere paralel */
const kutu = (L: Liste, g: G, ps: Pass, key: string, m0: V3, h: V3, alb: RGB, bant = true) => {
  const [x, y, z] = m0, [a, b, c] = h;
  const yuzler: [V3, V3[], number][] = [
    [[1, 0, 0], [[x + a, y - b, z - c], [x + a, y - b, z + c], [x + a, y + b, z + c], [x + a, y + b, z - c]], 0.85],
    [[-1, 0, 0], [[x - a, y - b, z + c], [x - a, y - b, z - c], [x - a, y + b, z - c], [x - a, y + b, z + c]], 0.85],
    [[0, 0, 1], [[x - a, y - b, z + c], [x + a, y - b, z + c], [x + a, y + b, z + c], [x - a, y + b, z + c]], 0.95],
    [[0, 0, -1], [[x + a, y - b, z - c], [x - a, y - b, z - c], [x - a, y + b, z - c], [x + a, y + b, z - c]], 0.95],
    [[0, 1, 0], [[x - a, y + b, z - c], [x + a, y + b, z - c], [x + a, y + b, z + c], [x - a, y + b, z + c]], 1.1],
  ];
  const cam: V3 = [g.c.x, g.c.y, g.c.z];
  const dist = len(sub(m0, cam));
  const parc: React.ReactNode[] = [];
  for (const [i, [N, pts, k]] of yuzler.entries()) {
    const mm = mul(pts.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 0.25);
    if (dot(N, sub(cam, mm)) <= 0) continue;
    const dd = polyD(g, pts);
    if (!dd) continue;
    const fill = renkS([alb[0] * k, alb[1] * k, alb[2] * k], isikAt(ps, mm, N), ps, dist);
    parc.push(<path key={i} d={dd} fill={fill} stroke="rgba(20,12,6,0.55)" strokeWidth={1.2} strokeLinejoin="round" />);
    if (bant && i === 4) {
      const bd = polyD(g, [[x - a, y + b + 0.002, z - 0.03], [x + a, y + b + 0.002, z - 0.03], [x + a, y + b + 0.002, z + 0.03], [x - a, y + b + 0.002, z + 0.03]]);
      if (bd) parc.push(<path key="bt" d={bd} fill={renkS([200, 180, 120], isikAt(ps, mm, N), ps, dist)} />);
    }
  }
  if (parc.length) L.dik.push({ d: dist, el: <g key={key}>{parc}</g> });
};

/* ------------------------------------------------------------------ dünya planı (metre) */
const KX0 = -0.9, KX1 = 0.9, KH = 2.6, KZ1 = 18.0;                 // koridor
// dükkân kapısı: z 0, x −0.45..0.45, h 2.1, menteşe x +0.45, koridora açılır
const MZ0 = 4.6, MZ1 = 5.5;                                          // miting kapısı (x −0.9), menteşe z 5.5, odaya açılır
const RX0 = -8.2, RX1 = -0.9, RZ0 = 0.6, RZ1 = 10.2, RH = 3.8;       // miting odası
const BZ = KZ1;                                                      // backrooms başlangıcı (son kapı z 18, menteşe x +0.45, +z'ye açılır)
const BX0 = -1.3, BX1 = 1.3, BH = 2.7, BZ1 = BZ + 24;                // backrooms ana koridoru
const SX1 = 7.4, SZ0 = BZ, SZ1 = BZ + 8, AZ0 = BZ + 0.9, AZ1 = BZ + 4.9;   // sağdaki yan oda + koridora açıklığı
const LZ0 = BZ + 12.5, LZ1 = BZ + 14.3;                              // soldaki karanlık geçit
/** backrooms floresan panelleri [x, z] (0..9 ana koridor, 10..13 yan oda, 14 sol geçit) */
export const PANELLER: [number, number][] = [
  [0, BZ + 1.2], [0, BZ + 3.6], [0, BZ + 6.0], [0, BZ + 8.4], [0, BZ + 10.8], [0, BZ + 13.2], [0, BZ + 15.6], [0, BZ + 18.0], [0, BZ + 20.4], [0, BZ + 22.8],
  [3.0, BZ + 2.4], [3.0, BZ + 5.4], [5.6, BZ + 2.4], [5.6, BZ + 5.4], [-2.6, BZ + 13.4],
];
const bolge = (c: Cam) => (c.z < 0 ? "dukkan" : c.z > BZ ? "back" : c.x < KX0 ? "oda" : "kor");

/* ------------------------------------------------------------------ ışın atma (pozlama ölçümü): bölge kutuları + açık kapılar */
type Kutu = { a: V3; b: V3 };
const KUTU: Record<string, Kutu> = {
  dukkan: { a: [-4, 0, -6], b: [4, 3.0, 0] }, kor: { a: [KX0, 0, 0], b: [KX1, KH, KZ1] }, oda: { a: [RX0, 0, RZ0], b: [RX1, RH, RZ1] },
  back: { a: [BX0, 0, BZ], b: [SX1, BH, BZ1] },
};
const kutuCikis = (k: Kutu, o: V3, v: V3) => {
  let tm = 99;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(v[i]) < 1e-6) continue;
    const t = ((v[i] > 0 ? k.b[i] : k.a[i]) - o[i]) / v[i];
    if (t > 0 && t < tm) tm = t;
  }
  return tm;
};
const isinMesafe = (o: V3, v: V3, bz: string, kapi: { mit: number; dk: number; son: number }): { d: number; bz: string } => {
  let z = bz, org = o, top = 0;
  for (let n = 0; n < 3; n++) {
    const k = KUTU[z];
    const t = kutuCikis(k, org, v);
    const p = add(org, mul(v, t));
    top += t;
    // komşu bölgeye geçiş: açık kapı deliğinden mi?
    if (z === "kor" && Math.abs(p[0] - KX0) < 1e-3 && p[2] > MZ0 && p[2] < MZ1 && p[1] < 2.1 && kapi.mit > 0.15) { z = "oda"; org = add(p, mul(v, 0.001)); continue; }
    if (z === "oda" && Math.abs(p[0] - RX1) < 1e-3 && p[2] > MZ0 && p[2] < MZ1 && p[1] < 2.1) { z = "kor"; org = add(p, mul(v, 0.001)); continue; }
    if (z === "kor" && Math.abs(p[2] - KZ1) < 1e-3 && Math.abs(p[0]) < 0.45 && p[1] < 2.05 && kapi.son > 0.15) { z = "back"; org = add(p, mul(v, 0.001)); continue; }
    if (z === "dukkan" && Math.abs(p[2]) < 1e-3 && Math.abs(p[0]) < 0.45 && p[1] < 2.1 && kapi.dk > 0.15) { z = "kor"; org = add(p, mul(v, 0.001)); continue; }
    return { d: top, bz: z };
  }
  return { d: top, bz: z };
};

/* ------------------------------------------------------------------ figürler (cm, ayak orijinli, −y yukarı) */
const CUCE_SAPKA = ["#c8302a", "#b02420", "#d43a2a", "#a8283a", "#c03a1e", "#b8342c"];
const CUCE_PALTO = ["#2f5aa8", "#2a6a4a", "#5a3a8a", "#2f4a88", "#3a6a7a", "#6a4a2a"];
/** cüce: govde/bas = kameraya göre açı (0 yüz bize, 180 sırt bize, + = kendi soluna dönük, ekranda sağa bakar). */
export const Cuce: React.FC<{ govde: number; bas: number; renk: number; t: number; ofs: number; adim?: number; kolR?: number; kolL?: number; egik?: number; etiket?: string | null; dip?: number; nefesYok?: boolean }> = ({ govde, bas: basA, renk, t, ofs, adim = 0, kolR = 8, kolL = 8, egik = 0, etiket, dip = 0, nefesYok }) => {
  const gr = (govde * Math.PI) / 180, br = (basA * Math.PI) / 180;
  const gc = Math.cos(gr), gs = Math.sin(gr), bc = Math.cos(br), bs = Math.sin(br);
  const nef = nefesYok ? 0 : 0.35 * Math.sin(t * 2.1 + ofs);
  const palto = CUCE_PALTO[renk % CUCE_PALTO.length], sapka = CUCE_SAPKA[renk % CUCE_SAPKA.length];
  const R = 10.5;
  const gw = 13.5 * (0.78 + 0.22 * Math.abs(gc));                  // gövde yarı genişliği (profilde daralır)
  const ph = adim ? Math.sin(t * 2 * Math.PI * 2.6 + ofs) : 0;     // küçük, hızlı adımlar
  const bob = adim ? -Math.abs(ph) * 1.2 * adim : 0;
  const yb = bob + dip;
  const ayak = (s: number) => {
    const ileri = adim * ph * s * 4;                                // profilde ileri-geri, önden aşağı-yukarı
    const x = s * 6 * Math.abs(gc) + ileri * gs, y = -2 - Math.max(0, ileri * gc) * 0.4;
    return <ellipse key={`a${s}`} cx={x} cy={y} rx={6 * (0.7 + 0.3 * Math.abs(gc))} ry={3.4} fill="#2e1e14" />;
  };
  const omuzY = -30 + nef + yb;
  const kol = (s: number, aci: number) => {
    // s: +1 cücenin sağ kolu. Ekran yönü: yüz bize ise sağ kol ekranın SOLUNDA.
    const ekr = -s * Math.sign(gc || 1) * (gc < 0 ? -1 : 1) * (gc >= 0 ? 1 : 1);
    const sx = (gc >= 0 ? -s : s) * gw * 0.82 + gs * 2;
    const r = (aci * Math.PI) / 180;
    const yanBile = Math.abs(gc);                                    // önden: kol yana açılır; profilde: öne uzanır
    const dx = (gc >= 0 ? -s : s) * Math.sin(r) * 16 * yanBile + Math.sin(r) * 16 * (1 - yanBile) * Math.sign(gs || 1) * (s > 0 ? 1 : 1);
    const ex = sx + dx, ey = omuzY + 2 + Math.cos(r) * 16;
    void ekr;
    return (
      <g key={`k${s}`}>
        <path d={`M ${sx} ${omuzY + 2} L ${ex} ${ey}`} stroke={palto} strokeWidth={6.2} strokeLinecap="round" />
        <path d={`M ${sx} ${omuzY + 2} L ${ex} ${ey}`} stroke="rgba(0,0,0,0.25)" strokeWidth={1} strokeLinecap="round" transform="translate(1.6 0)" />
        <circle cx={ex} cy={ey + 1} r={3.3} fill="#e8c4a2" stroke={O} strokeWidth={0.8} />
      </g>
    );
  };
  // ön ayrıntılar (düğme, sakal) yalnız yüz bize dönükken; yandan kayar
  const yuzG = Math.max(0, bc + 0.2) / 1.2, fx = R * bs * 0.86;
  const kollar = [kol(1, kolR), kol(-1, kolL)];
  const arkadaki = gc >= 0 ? [] : kollar;
  const ondeki = gc >= 0 ? kollar : [];
  const by = -40 + nef + yb;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={17} ry={4.2} fill="#000" opacity={0.5} />
      {ayak(-1)}{ayak(1)}
      {arkadaki}
      <path d={`M ${-gw - 1.5} ${-4 + yb} L ${gw + 1.5} ${-4 + yb} L ${gw * 0.82} ${omuzY} Q 0 ${omuzY - 3} ${-gw * 0.82} ${omuzY} Z`} fill={palto} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <rect x={-gw} y={-18 + yb} width={gw * 2} height={3} fill="#3a2212" />
      {gc > 0.2 ? <rect x={gs * 4 - 2} y={-18.5 + yb} width={4} height={4} fill="#c8a850" opacity={gc} /> : null}
      {gc > 0.1 ? [-25, -21].map((yy) => <circle key={yy} cx={gs * 5} cy={yy + yb} r={0.8} fill="#e8d8a0" opacity={gc} />) : null}
      {ondeki}
      <g transform={`rotate(${egik} 0 ${by + 6})`}>
        {/* baş: ten; arkadan bakınca sakal kenarları görünür */}
        <circle cx={0} cy={by} r={R} fill="#e9c9ab" stroke={O} strokeWidth={1} />
        {bc < 0.3 ? <path d={`M ${-R * 0.95} ${by + 2} Q 0 ${by + 6} ${R * 0.95} ${by + 2} L ${R * 0.7} ${by + 9} Q 0 ${by + 12} ${-R * 0.7} ${by + 9} Z`} fill="#eeeae0" opacity={0.95} /> : null}
        {/* arkadan: şapkanın kukuleta gibi sarkan arkası başı örter (ten rengi daire yüz gibi okunmasın) */}
        {bc < 0 ? <path d={`M ${-R * 1.04} ${by + 4} A ${R * 1.04} ${R * 1.04} 0 0 1 ${R * 1.04} ${by + 4} Q 0 ${by + 7} ${-R * 1.04} ${by + 4} Z`} fill={sapka} opacity={Math.min(1, -bc * 1.6)} stroke={O} strokeWidth={1} /> : null}
        {yuzG > 0.02 ? (
          <g>
            <path d={`M ${fx - 8.5 * yuzG} ${by + 2.5} Q ${fx - 10 * yuzG} ${by + 15} ${fx} ${by + 21} Q ${fx + 10 * yuzG} ${by + 15} ${fx + 8.5 * yuzG} ${by + 2.5} Q ${fx} ${by + 6.5} ${fx - 8.5 * yuzG} ${by + 2.5} Z`} fill="#f3f0e8" stroke="#a8a49a" strokeWidth={0.6} />
            {yuzG > 0.3 ? <g>
              <ellipse cx={fx - 3.4 * yuzG} cy={by - 1.5} rx={1.4 * yuzG + 0.2} ry={1.5} fill="#140808" />
              <ellipse cx={fx + 3.4 * yuzG} cy={by - 1.5} rx={1.4 * yuzG + 0.2} ry={1.5} fill="#140808" />
              <path d={`M ${fx - 5.5 * yuzG} ${by - 4.6} l ${3.2 * yuzG} 1 M ${fx + 5.5 * yuzG} ${by - 4.6} l ${-3.2 * yuzG} 1`} stroke="#ddd6c8" strokeWidth={1.3} strokeLinecap="round" />
              <circle cx={fx * 1.1} cy={by + 1.6} r={2.1} fill="#d89c84" />
            </g> : null}
          </g>
        ) : null}
        <path d={`M ${-R - 1} ${by - 2} Q 0 ${by - 6.5} ${R + 1} ${by - 2} L ${2.5 + bs * 2} ${by - 32} Q ${0.8 + bs * 2} ${by - 34} ${-1 + bs * 2} ${by - 31.5} Z`} fill={sapka} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
        <path d={`M ${-R - 1} ${by - 2} Q 0 ${by - 6.5} ${R + 1} ${by - 2}`} stroke="#6a120e" strokeWidth={1.6} fill="none" />
        {etiket ? (
          <g transform={`translate(${R * 0.35 - bs * 3} ${by - 12}) rotate(${-8 + 10 * bs})`}>
            <rect x={-6.5} y={-3.6} width={13} height={7.2} rx={1} fill="#fbf4dc" stroke="#7a6a40" strokeWidth={0.5} />
            <rect x={-6.5} y={-3.6} width={13} height={2.2} fill="#f2a020" />
            <text x={0} y={2.8} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={3.6} fill="#2a1a0a">{etiket}</text>
          </g>
        ) : null}
      </g>
    </g>
  );
};
/** lider: kalabalığa ve kapıya 3/4 dönük; diş fırçası bıyık, yana yatık perçem (sivri şapka arkaya itilmiş), haki palto + kayış. Sembol YOK. */
const Lider: React.FC<{ t: number; kolR: number; kolL: number; duz: number; agiz: number; egil: number; isaret: number; govde?: number }> = ({ t, kolR, kolL, duz, agiz, egil, isaret, govde = 28 }) => {
  const gr = (govde * Math.PI) / 180, gs = Math.sin(gr);
  const fx = 10.5 * gs * 0.6;
  const omR: [number, number] = [-11, -31], omL: [number, number] = [11, -31];
  const uc = (om: [number, number], s: number, a: number, boy: number): [number, number] => {
    const r = (a * Math.PI) / 180;
    return [om[0] + s * Math.sin(r) * boy, om[1] + Math.cos(r) * boy];
  };
  const boyR = 19 * (1 - 0.45 * isaret);                               // kameraya doğru işaret: kol kısalır (perspektif)
  const eR = uc(omR, -1, kolR, boyR), eL = uc(omL, 1, kolL, 18);
  const tit = agiz > 0.25 ? 0.45 * Math.sin(t * 38) : 0;
  const elCiz = (p: [number, number], om: [number, number], sag: boolean) => {
    const ang = (Math.atan2(p[1] - om[1], p[0] - om[0]) * 180) / Math.PI;
    if (sag && duz > 0.5) return <g transform={`rotate(${ang.toFixed(1)} ${p[0]} ${p[1]})`}><path d={`M ${p[0] - 2} ${p[1] - 2.4} L ${p[0] + 7.5} ${p[1] - 2.0} Q ${p[0] + 9} ${p[1]} ${p[0] + 7.5} ${p[1] + 1.8} L ${p[0] - 2} ${p[1] + 2.4} Z`} fill="#efd2bc" stroke={O} strokeWidth={0.8} /><path d={`M ${p[0] + 1} ${p[1] + 1.8} l 0 -1.2 M ${p[0] + 3.5} ${p[1] + 1.9} l 0 -1.2`} stroke="#c09a82" strokeWidth={0.5} /></g>;
    if (sag && isaret > 0.5) return <g><circle cx={p[0]} cy={p[1]} r={4.2} fill="#efd2bc" stroke={O} strokeWidth={0.8} /><circle cx={p[0] + 0.4} cy={p[1] + 0.6} r={1.6} fill="#e8c2aa" stroke={O} strokeWidth={0.6} /></g>;
    return <circle cx={p[0]} cy={p[1]} r={3.9} fill="#efd2bc" stroke={O} strokeWidth={0.8} />;
  };
  const HAKI = "#7d6c44", HAKIK = "#5e5030";
  return (
    <g transform={`rotate(${egil.toFixed(2)} 0 0)`}>
      <ellipse cx={-5.5} cy={-2} rx={5.5} ry={3.4} fill="#141010" />
      <ellipse cx={5.5} cy={-2} rx={5.5} ry={3.4} fill="#141010" />
      <path d="M -6.5 -4 L -6.5 -11 M 6.5 -4 L 6.5 -11" stroke="#3a3222" strokeWidth={6} />
      <path d="M -15 -9 L 15 -9 L 11.5 -32 Q 0 -35 -11.5 -32 Z" fill={HAKI} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d={`M ${fx} -33 L ${fx} -10`} stroke={HAKIK} strokeWidth={1} />
      {[-27, -21.5, -15].map((y) => <circle key={y} cx={fx + 1.8} cy={y} r={0.95} fill="#c8a850" />)}
      <rect x={-13} y={-19} width={26} height={3.2} fill="#2a1a0e" />
      <rect x={fx - 2} y={-19.4} width={4} height={4} fill="#b89848" stroke="#5a4a1a" strokeWidth={0.5} />
      <path d="M -10 -32 L 9 -17" stroke="#2a1a0e" strokeWidth={1.6} />
      <path d={`M ${omL[0]} ${omL[1]} L ${eL[0]} ${eL[1]}`} stroke={HAKI} strokeWidth={6.6} strokeLinecap="round" />
      {elCiz(eL, omL, false)}
      <g transform={`translate(0 ${tit.toFixed(2)})`}>
        <path d="M -5 -33 L 5 -33 L 4 -36 L -4 -36 Z" fill="#e2c0a6" />
        <circle cx={0} cy={-45} r={11} fill="#efd2bc" stroke={O} strokeWidth={1} />
        <ellipse cx={-10.3} cy={-44.5} rx={1.8} ry={2.8} fill="#e2c0aa" stroke={O} strokeWidth={0.6} />
        {/* kısa siyah saç + alna yatan kalın perçem (sağdan sola) */}
        <path d="M -11 -47 Q -10 -57 0 -57.5 Q 10 -57 11 -47 Q 9 -52 0 -52.5 Q -8 -52 -11 -47 Z" fill="#121212" />
        <path d={`M ${fx + 10.5} -51.5 Q ${fx + 2} -57 ${fx - 9.5} -47 Q ${fx - 9} -42.5 ${fx - 6.2} -43.4 Q ${fx - 1} -49.5 ${fx + 10.2} -48.4 Z`} fill="#0e0e0e" />
        <path d={`M ${fx + 6} -52 Q ${fx} -53.5 ${fx - 6} -47.5`} stroke="#3a3a3a" strokeWidth={0.7} fill="none" />
        {/* sivri şapka arkaya itilmiş */}
        <g transform="rotate(-24 2 -54)">
          <path d="M -9.5 -53 Q 0 -57 9.5 -53 L 3.5 -80 Q 2 -81.5 0.8 -79.5 Z" fill="#b82a22" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M -9.5 -53 Q 0 -57 9.5 -53" stroke="#6a120e" strokeWidth={1.5} fill="none" />
        </g>
        {/* çatık kaşlar, öfkeli gözler */}
        <path d={`M ${fx - 7} -48.6 L ${fx - 1.6} -46.4 M ${fx + 6.6} -48.6 L ${fx + 1.4} -46.4`} stroke="#121212" strokeWidth={1.6} strokeLinecap="round" />
        <circle cx={fx - 3.8} cy={-44.6} r={1.25} fill="#120606" />
        <circle cx={fx + 3.6} cy={-44.6} r={1.25} fill="#120606" />
        <path d={`M ${fx + 0.2} -44 q 2 2.8 0.4 3.4`} stroke="#c09078" strokeWidth={1} fill="none" />
        {/* diş fırçası bıyık: kalın, kare */}
        <rect x={fx - 2.6} y={-40.4} width={5.6} height={2.6} rx={0.4} fill="#101010" />
        <ellipse cx={fx + 0.2} cy={-36.6} rx={2.6 + agiz * 0.9} ry={0.45 + agiz * 2.6} fill="#3a0808" />
        {agiz > 0.3 ? <rect x={fx - 1.6} y={-36.6 - agiz * 2.5} width={3.6} height={1} fill="#f0ece0" /> : null}
      </g>
      <path d={`M ${omR[0]} ${omR[1]} L ${eR[0]} ${eR[1]}`} stroke={HAKI} strokeWidth={6.6} strokeLinecap="round" />
      {elCiz(eR, omR, true)}
    </g>
  );
};
/** backrooms figürü (ARKADAN): insan gibi ama oranlar yanlış. cm; boy ~196. Kıpırtısız. */
const Figur: React.FC = () => {
  const TEN = "#d6b49a";
  return (
    <g>
      {/* bacaklar: gri iş pantolonu, koyu ayakkabı */}
      <path d="M -10 -96 L -9.5 -4 L -2 -4 L -1 -92 Z M 10 -96 L 9.5 -4 L 2 -4 L 1 -92 Z" fill="#4a4a48" stroke="#1a1a18" strokeWidth={0.8} />
      <path d="M -12 -4 L -1 -4 L -1 0 L -12.5 0 Z M 12 -4 L 1 -4 L 1 0 L 12.5 0 Z" fill="#141412" />
      {/* uzun gövde, DAR omuz: açık gömlek + koyu lacivert iş yeleği */}
      <path d="M -13 -98 L 13 -98 L 11.5 -150 Q 0 -153 -11.5 -150 Z" fill="#c8c4b4" stroke="#2a2a26" strokeWidth={0.8} />
      <path d="M -12.6 -99 L 12.6 -99 L 11.2 -148 Q 0 -151 -11.2 -148 Z" fill="#26344a" stroke="#141a24" strokeWidth={0.8} />
      <path d="M 0 -148 L 0 -99" stroke="#1a2232" strokeWidth={0.8} />
      <path d="M -11.6 -112 L 11.6 -112" stroke="#8a9070" strokeWidth={1.4} opacity={0.6} />
      {/* kollar: dizlere kadar (eller ~diz hizasında), cansız sarkık */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 11.5} -147 Q ${s * 14.5} -110 ${s * 13.5} -62`} stroke="#c8c4b4" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M ${s * 13.6} -64 Q ${s * 14.4} -56 ${s * 13.4} -50`} stroke={TEN} strokeWidth={5.2} fill="none" strokeLinecap="round" />
          <path d={`M ${s * 13.4} -50 l ${s * 0.6} 5 M ${s * 12.2} -50.5 l ${s * -0.2} 4.6`} stroke={TEN} strokeWidth={1.8} strokeLinecap="round" />
        </g>
      ))}
      {/* uzun ince boyun */}
      <path d="M -2.8 -150 L -2.6 -172 L 2.6 -172 L 2.8 -150 Z" fill={TEN} stroke="#6a5444" strokeWidth={0.6} />
      {/* küçük baş, boyanmış gibi tek parça saç (parlak, tel tel değil) */}
      <ellipse cx={0} cy={-181} rx={6.8} ry={9.2} fill={TEN} />
      <path d="M -7 -180 Q -7.4 -191.5 0 -191.8 Q 7.4 -191.5 7 -180 Q 6.6 -174 0 -173.2 Q -6.6 -174 -7 -180 Z" fill="#1e1612" />
      <path d="M -3.2 -188.5 Q 0.5 -190.2 3.6 -187.6" stroke="#6a5a50" strokeWidth={1.1} fill="none" opacity={0.7} />
      <ellipse cx={-6.9} cy={-180} rx={1.1} ry={1.9} fill="#c8a48a" />
      <ellipse cx={6.9} cy={-180} rx={1.1} ry={1.9} fill="#c8a48a" />
    </g>
  );
};

/* ------------------------------------------------------------------ ekran katmanı: eller */
const TEN = "#ecc4a2", TENK = "#c99a7c";
/** sağ el + el feneri (kadrajın sağ altından); lens kameranın baktığı yere */
const FenerEl: React.FC<{ on: number; x: number; y: number; r: number }> = ({ on, x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M 30 560 L 58 150 Q 120 118 182 146 L 214 560 Z" fill={TEN} stroke={O} strokeWidth={6} />
    <path d="M 82 520 Q 92 330 84 180" stroke={TENK} strokeWidth={12} fill="none" opacity={0.5} />
    {/* fener gövdesi: tırtıklı siyah alüminyum, ışığa yakın uçta geniş kafa */}
    <rect x={56} y={-120} width={116} height={290} rx={18} fill="#17181b" stroke="#050506" strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={64} y={-80 + i * 34} width={100} height={7} rx={3} fill="#2a2c31" />)}
    <path d="M 46 -120 L 182 -120 L 196 -190 L 32 -190 Z" fill="#202227" stroke="#050506" strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={114} cy={-190} rx={82} ry={20} fill="#0c0c0e" stroke="#050506" strokeWidth={5} />
    <ellipse cx={114} cy={-191} rx={64} ry={14} fill={on > 0.05 ? "#fff8e4" : "#3a3a3c"} />
    {on > 0.05 ? <ellipse cx={114} cy={-191} rx={64} ry={14} fill="#ffffff" opacity={0.6 * on} /> : null}
    <rect x={98} y={40} width={32} height={20} rx={6} fill="#3a3c40" stroke="#050506" strokeWidth={3} />
    {/* kavrayan parmaklar */}
    <path d="M 44 70 Q 26 0 62 -30 Q 108 -48 150 -24 Q 196 4 186 80 Q 172 140 112 150 Q 52 146 44 70 Z" fill={TEN} stroke={O} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${68 + i * 36} -34 q 12 -9 24 0`} stroke={TENK} strokeWidth={4} fill="none" />)}
    <path d="M 150 -24 Q 200 -50 204 -100 Q 200 -132 176 -122 Q 164 -76 142 -54" fill={TEN} stroke={O} strokeWidth={6} />
    <path d="M 172 -112 q 10 -4 16 4" stroke="#e8a0a8" strokeWidth={5} fill="none" />
  </g>
);
/** sol el: "it" = avuç kapıya basık (el sırtı bize, parmaklar yukarı), "tut" = kolu kavrar */
const SolEl: React.FC<{ x: number; y: number; r: number; s: number; poz: string; don: number }> = ({ x, y, r, s, poz, don }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -86 700 L -58 120 Q 4 92 66 120 L 96 700 Z" fill={TEN} stroke={O} strokeWidth={6} />
    <path d="M -30 600 Q -20 360 -32 160" stroke={TENK} strokeWidth={12} fill="none" opacity={0.45} />
    {poz === "it" ? (
      <g>
        <path d="M -62 124 Q -84 40 -76 -30 Q -50 -80 10 -78 Q 72 -72 82 -20 Q 92 40 64 124 Z" fill={TEN} stroke={O} strokeWidth={6} />
        {[{ x: -50, l: 120, a: -8 }, { x: -18, l: 148, a: -2 }, { x: 14, l: 152, a: 3 }, { x: 44, l: 128, a: 9 }].map((p, i) => (
          <g key={i} transform={`translate(${p.x} -64) rotate(${p.a})`}>
            <path d={`M -15 0 L -13 ${-p.l + 14} Q 0 ${-p.l - 6} 13 ${-p.l + 14} L 15 0 Z`} fill={TEN} stroke={O} strokeWidth={5.5} strokeLinejoin="round" />
            <path d={`M -8 ${-p.l * 0.48} q 8 -5 16 0 M -8 ${-p.l * 0.78} q 8 -4 16 0`} stroke={TENK} strokeWidth={3} fill="none" />
            <path d={`M -8 ${-p.l + 14} Q 0 ${-p.l} 8 ${-p.l + 14}`} stroke="#e8a0a8" strokeWidth={4} fill="none" />
          </g>
        ))}
        <g transform="translate(78 10) rotate(38)"><path d="M -16 0 L -14 -84 Q 0 -100 14 -84 L 16 0 Z" fill={TEN} stroke={O} strokeWidth={5.5} /></g>
        <path d="M -50 -30 Q 0 -46 56 -28" stroke={TENK} strokeWidth={4} fill="none" opacity={0.6} />
      </g>
    ) : (
      <g transform={`rotate(${don} 0 -30)`}>
        <path d="M -70 124 Q -96 30 -78 -40 Q -40 -92 24 -86 Q 84 -74 90 -10 Q 92 50 64 124 Z" fill={TEN} stroke={O} strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-62 + i * 38} -78 Q ${-54 + i * 38} -118 ${-30 + i * 38} -104 Q ${-22 + i * 38} -84 ${-30 + i * 38} -66`} fill={TEN} stroke={O} strokeWidth={5} />)}
        <path d="M -40 -40 Q 6 -56 60 -36" stroke={TENK} strokeWidth={4} fill="none" opacity={0.6} />
      </g>
    )}
  </g>
);

/* ------------------------------------------------------------------ fıçı + renk sapması haritaları (bir kez üretilir) */
const MAXD = 72, KB = 0.17;
const haritalar = (() => {
  let cache: { barrel: string; ca: string } | null = null;
  return () => {
    if (cache) return cache;
    if (typeof document === "undefined") return { barrel: "", ca: "" };
    const w = 216, h = 384;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    const cv2 = document.createElement("canvas");
    cv2.width = w; cv2.height = h;
    const ctx2 = cv2.getContext("2d");
    if (!ctx || !ctx2) return { barrel: "", ca: "" };
    const im = ctx.createImageData(w, h), im2 = ctx2.createImageData(w, h);
    const s = 1 / (1 + KB), RD = Math.hypot(540, 960);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const ox = ((xx + 0.5) / w) * W - 540, oy = ((yy + 0.5) / h) * H - 960;
      const r2 = (ox * ox + oy * oy) / (RD * RD);
      const f = s * (1 + KB * r2);
      const dx = ox * f - ox, dy = oy * f - oy;
      const i = (yy * w + xx) * 4;
      im.data[i] = Math.round(255 * (0.5 + dx / (2 * MAXD)));
      im.data[i + 1] = Math.round(255 * (0.5 + dy / (2 * MAXD)));
      im.data[i + 2] = 128; im.data[i + 3] = 255;
      im2.data[i] = Math.round(255 * (0.5 + ox / (2 * RD)));
      im2.data[i + 1] = Math.round(255 * (0.5 + oy / (2 * RD)));
      im2.data[i + 2] = 128; im2.data[i + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
    ctx2.putImageData(im2, 0, 0);
    cache = { barrel: cv.toDataURL("image/png"), ca: cv2.toDataURL("image/png") };
    return cache;
  };
})();

/* ------------------------------------------------------------------ sahne kurucu: bir geçiş (A fener / B ortam) */
type Durum = {
  t: number; f: number; p: Prm; kapi: { dk: number; mit: number; son: number }; kolDon: number;
  fenerP: V3; ordu: Prm | null; rehber: Prm | null; fig: number; dusT: number; tozT: number; panelOn: number[]; sarkan: number;
};

const BETON: RGB = [96, 92, 84];
const SARI: RGB = [204, 186, 112], HALI: RGB = [150, 132, 84], TAVAN: RGB = [212, 206, 176];

/** dükkân tarafı (yalnız kapı duvarı ve zemin; dükkân ışığı B geçişinde) */
const dukkan = (L: Liste, g: G, ps: Pass, d: Durum) => {
  yuzey(L, g, ps, "dz", [-3, 0, -4], [6, 0, 0], [0, 0, 4], 8, 6, [0, 1, 0], (i, j) => ((i + j) % 2 ? [176, 178, 172] : [164, 166, 160]), "zemin");
  // kapı duvarı z 0 (dükkân yüzü, −z'ye bakar), kapı boşluğu x −0.5..0.5
  const duvar = (x0: number, x1: number, y0: number, y1: number, k: string) => yuzey(L, g, ps, k, [x1, y0, 0], [x0 - x1, 0, 0], [0, y1 - y0, 0], Math.max(1, Math.round((x1 - x0) / 0.5)), Math.max(1, Math.round((y1 - y0) / 0.5)), [0, 0, -1], () => [190, 194, 190]);
  duvar(-3, -0.5, 0, 3, "dw1"); duvar(0.5, 3, 0, 3, "dw2"); duvar(-0.5, 0.5, 2.16, 3, "dw3");
  // kasa
  parca(L, g, ps, "dkk1", [[-0.5, 0, -0.005], [-0.45, 0, -0.005], [-0.45, 2.16, -0.005], [-0.5, 2.16, -0.005]], [0, 0, -1], [90, 96, 102]);
  parca(L, g, ps, "dkk2", [[0.45, 0, -0.005], [0.5, 0, -0.005], [0.5, 2.16, -0.005], [0.45, 2.16, -0.005]], [0, 0, -1], [90, 96, 102]);
  parca(L, g, ps, "dkk3", [[-0.5, 2.1, -0.005], [0.5, 2.1, -0.005], [0.5, 2.16, -0.005], [-0.5, 2.16, -0.005]], [0, 0, -1], [90, 96, 102]);
  // "DEPO / PERSONEL" levhası (yan setle süreklilik)
  parca(L, g, ps, "dlv", [[-0.26, 2.24, -0.01], [0.26, 2.24, -0.01], [0.26, 2.52, -0.01], [-0.26, 2.52, -0.01]], [0, 0, -1], [232, 228, 214]);
  const a = pt(g, [0, 2.42, -0.012]), b = pt(g, [0, 2.31, -0.012]);
  if (a && b) {
    const sz = (g.F * 0.085) / a.d, l = isikAt(ps, [0, 2.4, -0.02], [0, 0, -1]);
    const rk = renkS([40, 40, 46], l, ps, a.d);
    L.ust.push(<text key="dlt1" x={a.s[0]} y={a.s[1] + sz * 0.35} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={sz} fill={rk}>DEPO</text>);
    L.ust.push(<text key="dlt2" x={b.s[0]} y={b.s[1] + sz * 0.3} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={sz * 0.6} fill={rk}>PERSONEL</text>);
  }
  // kapı kapalıyken dükkân tarafındaki kanat (koyu gri sac, kol, "GİRİLMEZ" etiketi: yan setle süreklilik)
  if (d.kapi.dk <= 0.01) {
    yuzey(L, g, ps, "dkn", [0.45, 0, -0.003], [-0.9, 0, 0], [0, 2.1, 0], 3, 6, [0, 0, -1], (i, j) => { const r = random(`dkn${i}${j}`); return [92 + r * 6, 96 + r * 6, 100 + r * 6]; });
    parca(L, g, ps, "dket", [[-0.2, 1.41, -0.006], [0.2, 1.41, -0.006], [0.2, 1.57, -0.006], [-0.2, 1.57, -0.006]], [0, 0, -1], [196, 192, 182]);
    parca(L, g, ps, "dkol", [[-0.4, 0.98, -0.03], [-0.27, 0.98, -0.03], [-0.27, 1.02, -0.03], [-0.4, 1.02, -0.03]], [0, 0, -1], [176, 178, 180]);
    const e = pt(g, [0, 1.49, -0.008]);
    if (e) {
      const sz = (g.F * 0.075) / e.d;
      L.ust.push(<text key="dget" x={e.s[0]} y={e.s[1] + sz * 0.35} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={sz} fill={renkS([170, 30, 30], isikAt(ps, [0, 1.49, -0.01], [0, 0, -1]), ps, e.d)}>GİRİLMEZ</text>);
    }
  }
};
/** koridor bölgesi (koliler, boru, sigorta kutusu, yangın tüpü; sol duvarda miting kapısı, uçta eski ahşap kapı) */
const koridor = (L: Liste, g: G, ps: Pass, d: Durum) => {
  const zm = (i: number, j: number): RGB => { const r = random(`kz${i}_${j}`); return [BETON[0] + r * 14 - 7, BETON[1] + r * 12 - 6, BETON[2] + r * 10 - 5]; };
  yuzey(L, g, ps, "kz", [KX0, 0, 0], [KX1 - KX0, 0, 0], [0, 0, KZ1], 6, 48, [0, 1, 0], zm, "zemin");
  yuzey(L, g, ps, "kt", [KX0, KH, KZ1], [KX1 - KX0, 0, 0], [0, 0, -KZ1], 4, 36, [0, -1, 0], () => [112, 112, 106], "tavan");
  // duvarlar: altta koyu yeşil yağlı boya (1.1 m), üstte kirli badana
  const duvar = (x: number, z0: number, z1: number, N: V3, k: string) => {
    const nz = Math.max(1, Math.round((z1 - z0) / 0.32));
    yuzey(L, g, ps, k + "a", [x, 0, z0], [0, 0, z1 - z0], [0, 1.1, 0], nz, 3, N, (i, j) => { const r = random(`${k}a${i}${j}`); return [62 + r * 8, 76 + r * 8, 66 + r * 6]; });
    yuzey(L, g, ps, k + "b", [x, 1.1, z0], [0, 0, z1 - z0], [0, KH - 1.1, 0], nz, 4, N, (i, j) => { const r = random(`${k}b${i}${j}`); const leke = random(`${k}l${(i / 3) | 0}`) > 0.8 ? -18 : 0; return [148 + r * 10 + leke, 146 + r * 10 + leke, 134 + r * 8 + leke]; });
  };
  duvar(KX1, KZ1, 0, [-1, 0, 0], "kr");                                    // sağ duvar (normal −x) — yön: z azalarak (dış yüz doğru)
  duvar(KX0, 0, MZ0, [1, 0, 0], "kl1");
  duvar(KX0, MZ1, KZ1, [1, 0, 0], "kl2");
  yuzey(L, g, ps, "kl3", [KX0, 2.1, MZ0], [0, 0, MZ1 - MZ0], [0, KH - 2.1, 0], 3, 1, [1, 0, 0], () => [148, 146, 134]);
  // baş duvar (z 0, koridor yüzü +z) kapı boşluklu; dükkân kapısı kapalıyken kanadı bu yüzde
  const bd = (x0: number, x1: number, y0: number, y1: number, k: string) => yuzey(L, g, ps, k, [x0, y0, 0.001], [x1 - x0, 0, 0], [0, y1 - y0, 0], 2, 3, [0, 0, 1], () => [140, 138, 128]);
  bd(KX0, -0.45, 0, KH, "kb1"); bd(0.45, KX1, 0, KH, "kb2"); bd(-0.45, 0.45, 2.1, KH, "kb3");
  // uç duvar (z 14.5, yüzü −z) kapı boşluklu
  const ud = (x0: number, x1: number, y0: number, y1: number, k: string) => yuzey(L, g, ps, k, [x1, y0, KZ1 - 0.001], [x0 - x1, 0, 0], [0, y1 - y0, 0], 2, 3, [0, 0, -1], () => [132, 128, 116]);
  ud(KX0, -0.45, 0, KH, "ku1"); ud(0.45, KX1, 0, KH, "ku2"); ud(-0.45, 0.45, 2.05, KH, "ku3");
  // süpürgelik
  parca(L, g, ps, "sp1", [[KX1 - 0.002, 0, 0], [KX1 - 0.002, 0, KZ1], [KX1 - 0.002, 0.1, KZ1], [KX1 - 0.002, 0.1, 0]], [-1, 0, 0], [40, 44, 40]);
  // tavanda boru (sağ üst köşe boyunca) ve ölü floresan armatürleri
  parca(L, g, ps, "boru", [[KX1 - 0.02, KH - 0.16, 0], [KX1 - 0.02, KH - 0.16, KZ1], [KX1 - 0.16, KH - 0.06, KZ1], [KX1 - 0.16, KH - 0.06, 0]], [-0.6, -0.8, 0], [120, 104, 86]);
  for (const zz of [2.4, 7.8, 12.0, 15.6]) {
    parca(L, g, ps, `arm${zz}`, [[-0.16, KH - 0.01, zz], [0.16, KH - 0.01, zz], [0.16, KH - 0.01, zz + 1.25], [-0.16, KH - 0.01, zz + 1.25]], [0, -1, 0], [84, 86, 82], "tavan", -0.01);
    parca(L, g, ps, `tup${zz}`, [[-0.07, KH - 0.06, zz + 0.06], [0.07, KH - 0.06, zz + 0.06], [0.07, KH - 0.06, zz + 1.19], [-0.07, KH - 0.06, zz + 1.19]], [0, -1, 0], [150, 152, 146], "tavan", -0.02);
  }
  // koliler (sağ duvar dibinde), kova, sigorta kutusu, yangın tüpü
  kutu(L, g, ps, "k1", [0.62, 0.22, 1.5], [0.26, 0.22, 0.3], [176, 132, 84]);
  kutu(L, g, ps, "k2", [0.64, 0.6, 1.55], [0.24, 0.16, 0.26], [160, 120, 76]);
  kutu(L, g, ps, "k3", [0.6, 0.2, 2.3], [0.28, 0.2, 0.28], [186, 142, 92]);
  kutu(L, g, ps, "k4", [0.66, 0.15, 8.9], [0.22, 0.15, 0.24], [170, 128, 80]);
  kutu(L, g, ps, "kv", [0.68, 0.17, 6.7], [0.15, 0.17, 0.15], [70, 84, 120], false);
  parca(L, g, ps, "sig", [[KX1 - 0.004, 1.35, 10.6], [KX1 - 0.004, 1.35, 10.1], [KX1 - 0.004, 1.85, 10.1], [KX1 - 0.004, 1.85, 10.6]], [-1, 0, 0], [110, 112, 104]);
  parca(L, g, ps, "ytu", [[KX0 + 0.004, 0.4, 0.75], [KX0 + 0.004, 0.4, 0.95], [KX0 + 0.004, 0.98, 0.95], [KX0 + 0.004, 0.98, 0.75]], [1, 0, 0], [176, 30, 24]);
  // dükkân kapısının koridor yüzü (kanat koridora açılır; menteşe x +0.45)
  {
    const th = d.kapi.dk * 1.62;
    const ex = 0.45 - 0.9 * Math.cos(th), ez = 0.9 * Math.sin(th);
    const pts: V3[] = [[0.45, 0.01, 0.005], [ex, 0.01, ez + 0.005], [ex, 2.08, ez + 0.005], [0.45, 2.08, 0.005]];
    const nN: V3 = [Math.sin(th), 0, Math.cos(th)];
    const yon = dot(nN, sub([g.c.x, g.c.y, g.c.z], [(0.45 + ex) / 2, 1, ez / 2])) > 0 ? nN : mul(nN, -1);
    parca(L, g, ps, "dkn", pts, yon, [84, 90, 96]);
    if (d.kapi.dk < 0.04) {
      // kapı altından dükkân ışığı sızar (koridor tarafından): ince sıcak-beyaz çizgi + zeminde yelpaze
      const a = pt(g, [-0.42, 0.006, 0.01]), b = pt(g, [0.42, 0.006, 0.01]);
      if (a && b) L.ust.push(<path key="kaltc" d={`M ${a.s[0]} ${a.s[1]} L ${b.s[0]} ${b.s[1]}`} stroke="#dfeef0" strokeWidth={Math.max(1.5, (g.F * 0.012) / a.d)} opacity={0.85} />);
      const yel = polyD(g, [[-0.42, 0.003, 0.01], [0.42, 0.003, 0.01], [0.62, 0.003, 0.5], [-0.62, 0.003, 0.5]]);
      if (yel) L.ust.push(<path key="kaly" d={yel} fill="#bfd4dc" opacity={0.12} />);
    }
  }
  // miting kapısının kasası (koridor yüzü)
  parca(L, g, ps, "mk1", [[KX0 + 0.004, 0, MZ0 - 0.06], [KX0 + 0.004, 0, MZ0], [KX0 + 0.004, 2.16, MZ0], [KX0 + 0.004, 2.16, MZ0 - 0.06]], [1, 0, 0], [70, 76, 82]);
  parca(L, g, ps, "mk2", [[KX0 + 0.004, 0, MZ1], [KX0 + 0.004, 0, MZ1 + 0.06], [KX0 + 0.004, 2.16, MZ1 + 0.06], [KX0 + 0.004, 2.16, MZ1]], [1, 0, 0], [70, 76, 82]);
  parca(L, g, ps, "mk3", [[KX0 + 0.004, 2.1, MZ0 - 0.06], [KX0 + 0.004, 2.1, MZ1 + 0.06], [KX0 + 0.004, 2.16, MZ1 + 0.06], [KX0 + 0.004, 2.16, MZ0 - 0.06]], [1, 0, 0], [70, 76, 82]);
  // uçtaki eski ahşap kapının kasası
  for (const [k, pts] of [["uk1", [[-0.51, 0, KZ1 - 0.004], [-0.45, 0, KZ1 - 0.004], [-0.45, 2.1, KZ1 - 0.004], [-0.51, 2.1, KZ1 - 0.004]]], ["uk2", [[0.45, 0, KZ1 - 0.004], [0.51, 0, KZ1 - 0.004], [0.51, 2.1, KZ1 - 0.004], [0.45, 2.1, KZ1 - 0.004]]], ["uk3", [[-0.51, 2.05, KZ1 - 0.004], [0.51, 2.05, KZ1 - 0.004], [0.51, 2.1, KZ1 - 0.004], [-0.51, 2.1, KZ1 - 0.004]]]] as [string, V3[]][]) parca(L, g, ps, k, pts, [0, 0, -1], [90, 66, 44]);
};
/** eski ahşap kapı kanadı (koridor sonu; menteşe x +0.45, +z'ye açılır). Her iki yüz; kol yalnız koridor yüzünde ve backrooms yüzünde. */
const sonKapi = (L: Liste, g: G, ps: Pass, d: Durum) => {
  const th = d.kapi.son * 1.66;
  const ex = 0.45 - 0.9 * Math.cos(th), ez = KZ1 + 0.9 * Math.sin(th);
  const nN: V3 = [Math.sin(th), 0, -Math.cos(th)];                       // koridora bakan yüz (kapalıyken −z)
  const cam: V3 = [g.c.x, g.c.y, g.c.z];
  const m: V3 = [(0.45 + ex) / 2, 1, (KZ1 + ez) / 2];
  const onYuz = dot(nN, sub(cam, m)) > 0;
  const pts: V3[] = [[0.45, 0.01, KZ1], [ex, 0.01, ez], [ex, 2.03, ez], [0.45, 2.03, KZ1]];
  const dist = len(sub(m, cam));
  const dd = polyD(g, pts);
  if (!dd) return;
  const l = isikAt(ps, m, onYuz ? nN : mul(nN, -1));
  const els: React.ReactNode[] = [<path key="sk" d={dd} fill={renkS([112, 82, 54], l, ps, dist)} stroke={renkS([60, 40, 26], l, ps, dist)} strokeWidth={2} />];
  // kabarmış boya, iki tabla
  const P = (u: number, v: number, n = 0.004): V3 => [0.45 + (ex - 0.45) * u + nN[0] * n * (onYuz ? 1 : -1), v, KZ1 + (ez - KZ1) * u + nN[2] * n * (onYuz ? 1 : -1)];
  for (const [k, [u0, u1, v0, v1]] of [["t1", [0.15, 0.85, 1.15, 1.85]], ["t2", [0.15, 0.85, 0.2, 0.95]]] as [string, number[]][]) {
    const td = polyD(g, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]);
    if (td) els.push(<path key={k} d={td} fill="none" stroke={renkS([70, 50, 32], l, ps, dist)} strokeWidth={2.5} />);
  }
  // pirinç kol (kolDon: boşta dönen kol)
  const kc = pt(g, P(0.88, 1.0, 0.05));
  if (kc) {
    const r = (g.F * 0.035) / kc.d;
    const a = (d.kolDon * Math.PI) / 180;
    els.push(<g key="kol"><circle cx={kc.s[0]} cy={kc.s[1]} r={r * 1.5} fill={renkS([150, 120, 60], l, ps, dist)} /><path d={`M ${kc.s[0]} ${kc.s[1]} l ${Math.cos(a) * r * 3.2 * (onYuz ? -1 : 1)} ${Math.sin(a) * r * 3.2}`} stroke={renkS([196, 160, 80], l, ps, dist)} strokeWidth={r * 0.9} strokeLinecap="round" /></g>);
  }
  L.dik.push({ d: dist, el: <g key="sonk">{els}</g> });
};
/** miting kapısı kanadı (odaya açılır, menteşe z 5.5) — oda bölgesinde sıralanır: açıldıkça ardındakiler görünür */
const mitKapi = (L: Liste, g: G, ps: Pass, d: Durum) => {
  const th = d.kapi.mit * 1.72;
  const ex = KX0 - 0.9 * Math.sin(th), ez = MZ1 - 0.9 * Math.cos(th);
  const pts: V3[] = [[KX0, 0.01, MZ1], [ex, 0.01, ez], [ex, 2.08, ez], [KX0, 2.08, MZ1]];
  const nN: V3 = [Math.cos(th), 0, -Math.sin(th)];
  const cam: V3 = [g.c.x, g.c.y, g.c.z];
  const m: V3 = [(KX0 + ex) / 2, 1.04, (MZ1 + ez) / 2];
  const yon = dot(nN, sub(cam, m)) > 0 ? nN : mul(nN, -1);
  const dd = polyD(g, pts);
  if (!dd) return;
  const dist = len(sub(m, cam));
  const l = isikAt(ps, m, yon);
  const els = [<path key="mk" d={dd} fill={renkS([72, 80, 86], l, ps, dist)} stroke={renkS([30, 34, 38], l, ps, dist)} strokeWidth={2} />];
  const P = (u: number, v: number): V3 => [KX0 + (ex - KX0) * u + yon[0] * 0.01, v, MZ1 + (ez - MZ1) * u + yon[2] * 0.01];
  const kd = polyD(g, [P(0.82, 0.98), P(0.96, 0.98), P(0.96, 1.03), P(0.82, 1.03)]);
  if (kd) els.push(<path key="kl" d={kd} fill={renkS([180, 184, 188], l, ps, dist)} />);
  L.dik.push({ d: dist, el: <g key="mitk">{els}</g> });
};
/** miting odası: beton zemin, sıva duvarlar, raflar, stok kolileri, sandık + sahne feneri */
const oda = (L: Liste, g: G, ps: Pass, d: Durum) => {
  yuzey(L, g, ps, "oz", [RX0, 0, RZ0], [RX1 - RX0, 0, 0], [0, 0, RZ1 - RZ0], 22, 24, [0, 1, 0], (i, j) => { const r = random(`oz${i}_${j}`); return [86 + r * 12, 78 + r * 10, 66 + r * 8]; }, "zemin");
  yuzey(L, g, ps, "ot", [RX0, RH, RZ1], [RX1 - RX0, 0, 0], [0, 0, RZ0 - RZ1], 10, 12, [0, -1, 0], () => [74, 68, 60], "tavan");
  // arka duvar (x RX0, yüzü +x): dev gölgeler için çıplak sıva, ince karolar
  yuzey(L, g, ps, "ob", [RX0, 0, RZ1], [0, 0, RZ0 - RZ1], [0, RH, 0], 30, 15, [1, 0, 0], (i, j) => { const r = random(`ob${i}_${j}`); const nem = j < 3 && random(`obn${(i / 4) | 0}`) > 0.6 ? -14 : 0; return [138 + r * 10 + nem, 124 + r * 9 + nem, 104 + r * 8 + nem]; });
  yuzey(L, g, ps, "os1", [RX1, 0, RZ0], [RX0 - RX1, 0, 0], [0, RH, 0], 14, 8, [0, 0, 1], (i, j) => { const r = random(`os1${i}_${j}`); return [124 + r * 10, 112 + r * 9, 96 + r * 8]; });
  yuzey(L, g, ps, "os2", [RX0, 0, RZ1], [RX1 - RX0, 0, 0], [0, RH, 0], 14, 8, [0, 0, -1], (i, j) => { const r = random(`os2${i}_${j}`); return [124 + r * 10, 112 + r * 9, 96 + r * 8]; });
  // kapı duvarı (x RX1, yüzü −x), kapı boşluklu
  const kd = (z0: number, z1: number, y0: number, y1: number, k: string) => yuzey(L, g, ps, k, [RX1, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0], Math.max(1, Math.round((z1 - z0) / 0.6)), 3, [-1, 0, 0], () => [118, 106, 90]);
  kd(RZ0, MZ0, 0, RH, "od1"); kd(MZ1, RZ1, 0, RH, "od2"); kd(MZ0, MZ1, 2.1, RH, "od3");
  // yan duvarlarda metal raflar + koliler
  for (const [zr, s] of [[RZ0 + 0.35, 1], [RZ1 - 0.35, -1]] as [number, number][]) {
    for (let k = 0; k < 4; k++) {
      const y = 0.3 + k * 0.78;
      parca(L, g, ps, `rf${zr}${k}`, [[RX0 + 0.6, y, zr - 0.3 * s], [-1.6, y, zr - 0.3 * s], [-1.6, y + 0.04, zr - 0.3 * s], [RX0 + 0.6, y + 0.04, zr - 0.3 * s]], [0, 0, s], [120, 124, 128]);
      for (let i = 0; i < 9; i++) {
        if (random(`ok${zr}${k}${i}`) < 0.25) continue;
        const x = RX0 + 1.0 + i * 0.66, hw = 0.22 + 0.06 * random(`ow${zr}${k}${i}`), hh = 0.14 + 0.12 * random(`oh${zr}${k}${i}`);
        kutu(L, g, ps, `rk${zr}${k}${i}`, [x, y + 0.04 + hh, zr - 0.05 * s], [hw, hh, 0.22], [[178, 136, 88], [160, 120, 76], [190, 150, 100]][i % 3] as RGB);
      }
    }
    for (const x of [RX0 + 0.6, -1.6]) parca(L, g, ps, `rd${zr}${x}`, [[x, 0, zr - 0.3 * s], [x + 0.05, 0, zr - 0.3 * s], [x + 0.05, 3.4, zr - 0.3 * s], [x, 3.4, zr - 0.3 * s]], [0, 0, s], [100, 104, 108]);
  }
  // stok kolileri: kalabalığın arasında ve sahnenin iki yanında (cüceler kolilerin arasında)
  for (const [i, [x, z, w, h, dd]] of ([[-2.15, 1.25, 0.3, 0.32, 0.28], [-2.55, 9.3, 0.32, 0.4, 0.3], [-3.3, 1.6, 0.34, 0.5, 0.3], [-3.0, 8.9, 0.3, 0.3, 0.3], [-5.6, 3.1, 0.4, 0.55, 0.4], [-5.5, 7.1, 0.42, 0.62, 0.4], [-5.65, 3.1, 0.3, 0.3, 0.3], [-6.6, 2.0, 0.5, 0.7, 0.5], [-6.7, 8.2, 0.5, 0.8, 0.5], [-2.9, 3.0, 0.22, 0.22, 0.22], [-2.2, 6.95, 0.24, 0.26, 0.24]] as number[][]).entries()) {
    kutu(L, g, ps, `sk${i}`, [x, h / 2 + (i === 6 ? 0.55 : 0), z], [w / 2 + 0.02, h / 2, dd / 2 + 0.02], [[182, 140, 92], [164, 124, 80], [194, 154, 104]][i % 3] as RGB);
  }
  // liderin sandığı
  kutu(L, g, ps, "sandik", [-4.6, 0.25, 5.05], [0.34, 0.25, 0.34], [132, 96, 56], false);
  // sahne feneri (yerde, lidere doğru yukarı bakar): stoktan alınmış, üstünde fiyat etiketi
  if (d.ordu && d.ordu.sahne) {
    kutu(L, g, ps, "sfen", [-3.4, 0.07, 5.05], [0.12, 0.06, 0.06], [30, 30, 34], false);
    parca(L, g, ps, "sfet", [[-3.4, 0.132, 5.0], [-3.33, 0.132, 5.0], [-3.33, 0.132, 5.1], [-3.4, 0.132, 5.1]], [0, 1, 0], [240, 160, 40]);
  }
  mitKapi(L, g, ps, d);
};

/** backrooms: sarı-bej duvar kâğıdı, nemli halı, asma tavan + floresan paneller; ayrıntılar "tanıdık ama yanlış" */
const backrooms = (L: Liste, g: G, ps: Pass, d: Durum) => {
  const cam: V3 = [g.c.x, g.c.y, g.c.z];
  const hal = (k: string) => (i: number, j: number): RGB => {
    const r = random(`${k}${i}_${j}`), nem = random(`${k}n${(i / 3) | 0}_${(j / 3) | 0}`) > 0.72 ? 0.78 : 1;
    return [(HALI[0] + r * 10) * nem, (HALI[1] + r * 9) * nem, (HALI[2] + r * 6) * nem * 0.95];
  };
  const kag = (k: string) => (i: number, j: number): RGB => {
    const serit = i % 2 ? 1 : 0.955, r = random(`${k}${i}_${j}`);
    const leke = j === 0 && random(`${k}l${(i / 2) | 0}`) > 0.55 ? 0.82 : 1;              // dipte nem lekesi
    return [(SARI[0] + r * 6) * serit * leke, (SARI[1] + r * 6) * serit * leke, (SARI[2] + r * 4) * serit * leke];
  };
  // zemin: ana koridor + yan oda + sol geçit
  yuzey(L, g, ps, "bz", [BX0, 0, BZ], [BX1 - BX0, 0, 0], [0, 0, BZ1 - BZ], 8, 60, [0, 1, 0], hal("bz"), "zemin");
  yuzey(L, g, ps, "sz", [BX1, 0, SZ0], [SX1 - BX1, 0, 0], [0, 0, SZ1 - SZ0], 16, 20, [0, 1, 0], hal("sz"), "zemin");
  yuzey(L, g, ps, "lz", [-4.2, 0, LZ0], [BX0 + 4.2, 0, 0], [0, 0, LZ1 - LZ0], 7, 5, [0, 1, 0], hal("lz"), "zemin");
  // asma tavan (0,6 m karolar; ızgara çizgili)
  const tv = (O3: V3, U: V3, V: V3, nu: number, nv: number, k: string) => yuzey(L, g, ps, k, O3, U, V, nu, nv, [0, -1, 0], (i, j) => { const r = random(`${k}${i}_${j}`); const s = r > 0.93 ? 0.8 : 1; return [TAVAN[0] * s, TAVAN[1] * s, TAVAN[2] * s * 0.97]; }, "tavan", "rgba(90,84,60,0.55)");
  tv([BX0, BH, BZ1], [BX1 - BX0, 0, 0], [0, 0, BZ - BZ1], 4, 40, "bt");
  tv([BX1, BH, SZ1], [SX1 - BX1, 0, 0], [0, 0, SZ0 - SZ1], 10, 13, "st");
  tv([-4.2, BH, LZ1], [BX0 + 4.2, 0, 0], [0, 0, LZ0 - LZ1], 5, 3, "lt");
  // duvarlar
  const D = (O3: V3, U: V3, N: V3, k: string, h = BH) => yuzey(L, g, ps, k, O3, U, [0, h, 0], Math.max(1, Math.round(len(U) / 0.3)), 6, N, kag(k));
  D([BX0, 0, BZ1], [0, 0, LZ1 - BZ1], [1, 0, 0], "wl1"); D([BX0, 0, LZ0], [0, 0, BZ - LZ0], [1, 0, 0], "wl2");   // sol duvar (geçit boşluklu)
  D([BX1, 0, BZ], [0, 0, AZ0 - BZ], [-1, 0, 0], "wr1"); D([BX1, 0, AZ1], [0, 0, BZ1 - AZ1], [-1, 0, 0], "wr2");     // sağ duvar (yan oda açıklığı)
  D([BX0, 0, BZ1], [BX1 - BX0, 0, 0], [0, 0, -1], "wf");                                                             // en uçta duvar
  // giriş duvarı (z BZ, yüzü +z) kapı boşluklu
  const gd = (x0: number, x1: number, y0: number, y1: number, k: string) => yuzey(L, g, ps, k, [x0, y0, BZ + 0.001], [x1 - x0, 0, 0], [0, y1 - y0, 0], Math.max(1, Math.round((x1 - x0) / 0.3)), Math.max(1, Math.round((y1 - y0) / 0.45)), [0, 0, 1], kag(k));
  gd(BX0, -0.45, 0, BH, "wg1"); gd(0.45, BX1, 0, BH, "wg2"); gd(-0.45, 0.45, 2.05, BH, "wg3");
  // yan oda duvarları
  D([SX1, 0, SZ0], [0, 0, SZ1 - SZ0], [-1, 0, 0], "sw1");
  D([BX1, 0, SZ1], [SX1 - BX1, 0, 0], [0, 0, -1], "sw2");
  D([SX1, 0, SZ0 + 0.001], [BX1 - SX1, 0, 0], [0, 0, 1], "sw3");
  D([BX1, 0, AZ0], [0, 0, SZ0 - AZ0], [1, 0, 0], "sw4"); D([BX1, 0, SZ1], [0, 0, AZ1 - SZ1], [1, 0, 0], "sw5");
  // yan odada iki kolon
  for (const [x, z] of [[4.3, BZ + 3.9], [4.3, BZ + 6.6]]) kutu(L, g, ps, `kol${z}`, [x, BH / 2, z], [0.22, BH / 2, 0.22], SARI, false);
  // sol geçit (karanlığa açılan)
  D([-4.2, 0, LZ0], [0, 0, LZ1 - LZ0], [1, 0, 0], "lw1"); D([BX0, 0, LZ0], [-4.2 - BX0, 0, 0], [0, 0, 1], "lw2"); D([-4.2, 0, LZ1], [BX0 + 4.2, 0, 0], [0, 0, -1], "lw3");
  // süpürgelik (koyu, ıslak)
  for (const [k, pts, N] of [["sb1", [[BX0 + 0.003, 0, BZ], [BX0 + 0.003, 0, LZ0], [BX0 + 0.003, 0.09, LZ0], [BX0 + 0.003, 0.09, BZ]], [1, 0, 0]], ["sb2", [[BX1 - 0.003, 0, AZ1], [BX1 - 0.003, 0, BZ1], [BX1 - 0.003, 0.09, BZ1], [BX1 - 0.003, 0.09, AZ1]], [-1, 0, 0]]] as [string, V3[], V3][]) parca(L, g, ps, k, pts, N, [124, 104, 66]);
  // --- "tanıdık ama yanlış" ayrıntılar
  // göz hizasında priz (1,55 m)
  parca(L, g, ps, "priz", [[BX0 + 0.004, 1.48, BZ + 2.0], [BX0 + 0.004, 1.48, BZ + 2.12], [BX0 + 0.004, 1.62, BZ + 2.12], [BX0 + 0.004, 1.62, BZ + 2.0]], [1, 0, 0], [236, 232, 220]);
  for (const zz of [2.035, 2.085]) parca(L, g, ps, `pd${zz}`, [[BX0 + 0.006, 1.535, BZ + zz - 0.008], [BX0 + 0.006, 1.535, BZ + zz + 0.008], [BX0 + 0.006, 1.565, BZ + zz + 0.008], [BX0 + 0.006, 1.565, BZ + zz - 0.008]], [1, 0, 0], [30, 28, 24]);
  // kolsuz kapı (sol duvar)
  parca(L, g, ps, "kk", [[BX0 + 0.005, 0, BZ + 5.2], [BX0 + 0.005, 0, BZ + 6.05], [BX0 + 0.005, 2.02, BZ + 6.05], [BX0 + 0.005, 2.02, BZ + 5.2]], [1, 0, 0], [176, 156, 104]);
  for (const [k, z0, z1, y0, y1] of [["kka", 5.16, 5.2, 0, 2.06], ["kkb", 6.05, 6.09, 0, 2.06], ["kkc", 5.16, 6.09, 2.02, 2.06]] as [string, number, number, number, number][]) parca(L, g, ps, k, [[BX0 + 0.007, y0, BZ + z0], [BX0 + 0.007, y0, BZ + z1], [BX0 + 0.007, y1, BZ + z1], [BX0 + 0.007, y1, BZ + z0]], [1, 0, 0], [150, 128, 84]);
  // sağ duvarda kapı biçimli dikiş izi (sahte kapı: duvar kâğıdı kapının üstüne yapıştırılmış)
  {
    const P = (z: number, y: number): V3 => [BX1 - 0.004, y, BZ + z];
    const dd = polyD(g, [P(10.0, 0.02), P(10.0, 2.02), P(10.86, 2.02), P(10.86, 0.02)]);
    const m: V3 = [BX1, 1, BZ + 10.4];
    if (dd) L.dik.push({ d: len(sub(m, cam)) - 0.01, el: <path key="dikis" d={dd} fill="none" stroke={renkS([150, 134, 78], isikAt(ps, m, [-1, 0, 0]), ps, len(sub(m, cam)))} strokeWidth={1.6} strokeDasharray="5 3" /> });
  }
  // asılı ÇIKIŞ levhası (Ş ters: Türkçe bilmeyen biri kopyalamış gibi)
  {
    const z = BZ + 9.6, y0 = 2.18, y1 = 2.46;
    for (const ox of [-0.26, 0.26]) parca(L, g, ps, `lt${ox}`, [[ox, y1, z], [ox + 0.012, y1, z], [ox + 0.012, BH, z], [ox, BH, z]], [0, 0, -1], [60, 60, 56]);
    const dd = polyD(g, [[-0.42, y0, z], [0.42, y0, z], [0.42, y1, z], [-0.42, y1, z]]);
    const m: V3 = [0, 2.3, z];
    const dist = len(sub(m, cam));
    if (dd && dot([0, 0, -1], sub(cam, m)) > 0) {
      const c = pt(g, [0, 2.32, z - 0.01]);
      const sz = c ? (g.F * 0.19) / c.d : 0;
      L.dik.push({
        d: dist, el: (
          <g key="cikis">
            <path d={dd} fill="#1d8a44" stroke="#0a3a1a" strokeWidth={2} />
            {c ? <g>
              <text x={c.s[0] - sz * 0.42} y={c.s[1] + sz * 0.36} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={sz} fill="#eafff0">ÇIKI</text>
              <text x={-(c.s[0] + sz * 0.88)} y={c.s[1] + sz * 0.36} transform="scale(-1 1)" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={sz} fill="#eafff0">Ş</text>
            </g> : null}
          </g>
        ),
      });
    }
  }
  // tavandan düşen panel: yerde yatan tavan karosu + yamuk duran tavan boşluğu
  if (d.t >= d.dusT) {
    const u = Math.min(1, (d.t - d.dusT) / 0.42);
    const yk = BH - 0.02 - (BH - 0.03) * u * u;
    const ro = u * 0.5;
    const cx = 3.3, cz = BZ + 3.3;
    const P = (dx: number, dz: number): V3 => [cx + dx * Math.cos(ro) - dz * Math.sin(ro), yk + (u < 1 ? dx * 0.3 * u : 0.02 + dx * 0.04), cz + dx * Math.sin(ro) + dz * Math.cos(ro)];
    parca(L, g, ps, "dpan", [P(-0.3, -0.3), P(0.3, -0.3), P(0.3, 0.3), P(-0.3, 0.3)], [0, 1, 0], [196, 190, 164], u < 1 ? "dik" : "zemin");
    parca(L, g, ps, "delik", [[2.7, BH - 0.005, BZ + 3.0], [3.3, BH - 0.005, BZ + 3.0], [3.3, BH - 0.005, BZ + 3.6], [2.7, BH - 0.005, BZ + 3.6]], [0, -1, 0], [24, 22, 18], "tavan", -0.02);
  }
};
/** backrooms panelleri: yanık yüzey (öz-ışık) + hale; sarkan lamba */
const panelCiz = (g: G, d: Durum, gain: number): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  PANELLER.forEach(([x, z], i) => {
    const on = d.panelOn[i];
    const sark = i === 10 && d.sarkan > 0;
    const ang = sark ? d.sarkan : 0;
    const y = BH - 0.012;
    const pts: V3[] = sark
      ? [[x - 0.3, y, z - 0.6], [x + 0.3, y, z - 0.6], [x + 0.3, y - 1.1 * Math.cos(ang) , z - 0.6 + 1.1 * Math.sin(ang) + 0.05], [x - 0.3, y - 1.1 * Math.cos(ang), z - 0.6 + 1.1 * Math.sin(ang) + 0.05]]
      : [[x - 0.3, y, z - 0.6], [x + 0.3, y, z - 0.6], [x + 0.3, y, z + 0.6], [x - 0.3, y, z + 0.6]];
    const dd = polyD(g, pts);
    if (!dd) return;
    const k = Math.min(1, on * gain * 0.9);
    const renk = `rgb(${(70 + 185 * k) | 0},${(68 + 182 * k) | 0},${(58 + 168 * k) | 0})`;
    out.push(<path key={`pn${i}`} d={dd} fill={renk} stroke="#6a6450" strokeWidth={1.5} />);
    if (on > 0.02) {
      const c = pt(g, sark ? [x, y - 0.55 * Math.cos(ang), z - 0.6 + 0.55 * Math.sin(ang)] : [x, y - 0.02, z]);
      if (c) {
        const r = (g.F * 0.9) / c.d;
        out.push(<ellipse key={`ph${i}`} cx={c.s[0]} cy={c.s[1]} rx={r * 1.1} ry={r * 0.7} fill="url(#b15Hale)" opacity={Math.min(1, 0.55 * on * gain)} style={{ mixBlendMode: "screen" }} />);
      }
    }
  });
  return out;
};

/** dünyada dikilen sprite (cm çizimi): ışık düzeyi süzgeciyle */
const sprite = (g: G, ps: Pass, w: V3, olcek: number, el: React.ReactNode, key: string, yuk = 0.5): It | null => {
  const q = toCam(g.c, w);
  if (q[2] < 0.15) return null;
  const [sx, sy] = proj(g, q);
  const k = (g.F / q[2]) * 0.01 * olcek;
  const l = isikAt(ps, [w[0], w[1] + yuk, w[2]], null);
  const lv = Math.max(0, Math.min(23, Math.round((l[0] + l[1] + l[2]) / 3 / 0.09)));
  return { d: len(sub(w, [g.c.x, g.c.y, g.c.z])), el: <g key={key} transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${k.toFixed(4)})`} filter={`url(#b15${ps.ad}L${lv})`}>{el}</g> };
};
/** noktasal ışıktan yere düşen gölge (dikey sprite → zemin; afin yaklaşık) */
const yerGolge = (g: G, Lp: V3, w: V3, boy: number, gen: number, op: number, key: string, ters = false): React.ReactNode => {
  // sprite tabanından ışığın ters yönünde uzanan koyu yamuk (ters: ışığa doğru — "yanlış" gölge)
  let dx = w[0] - Lp[0], dz = w[2] - Lp[2];
  const n = Math.hypot(dx, dz) || 1;
  dx /= n; dz /= n;
  if (ters) { dx = -dx; dz = -dz; }
  const hy = Math.max(0.3, Lp[1] - boy * 0.6);
  const uz = Math.min(4, (boy * n) / hy);
  const nx = -dz, nz = dx;
  const pts: V3[] = [[w[0] + nx * gen, 0.004, w[2] + nz * gen], [w[0] + dx * uz + nx * gen * 0.7, 0.004, w[2] + dz * uz + nz * gen * 0.7], [w[0] + dx * uz - nx * gen * 0.7, 0.004, w[2] + dz * uz - nz * gen * 0.7], [w[0] - nx * gen, 0.004, w[2] - nz * gen]];
  const dd = polyD(g, pts);
  return dd ? <path key={key} d={dd} fill="#0a0806" opacity={op} filter="url(#b15Yum)" /> : null;
};

/** bir geçişin bütün sahnesi */
const Gecis: React.FC<{ g: G; ps: Pass; d: Durum; bz: string; ekKor?: React.ReactNode[] }> = ({ g, ps, d, bz }) => {
  const parcaKatman: React.ReactNode[] = [];
  const cam: V3 = [g.c.x, g.c.y, g.c.z];
  // sprite listeleri (bölgelerine göre)
  const sprKor: It[] = [], sprOda: It[] = [], sprBack: It[] = [];
  const golKor: React.ReactNode[] = [], golOda: React.ReactNode[] = [], golBack: React.ReactNode[] = [];
  const t = d.t;
  // rehber cüce (koridor)
  if (d.rehber) {
    const r = d.rehber;
    const [rx, rz] = kfL(r.yer as KF, t, [0, 1]);
    const phi = kf1(r.yon as KF, t, 180);                           // dünya yönü (0 = +z'ye bakar)
    const toC = (Math.atan2(g.c.x - rx, g.c.z - rz) * 180) / Math.PI;
    const rel = ((phi - toC + 540) % 360) - 180;                    // 0 = yüzü kameraya
    const basRel = rel + kf1(r.bas as KF, t, 0);
    const el = <Cuce govde={rel} bas={basRel} renk={1} t={t} ofs={0.3} adim={kf1(r.adim as KF, t, 0)} kolR={kf1(r.kolR as KF, t, 8)} kolL={kf1(r.kolL as KF, t, 8)} egik={kf1(r.egik as KF, t, 0)} etiket={null} />;
    const s = sprite(g, ps, [rx, 0, rz], 1, el, "rehber", 0.45);
    if (s) sprKor.push(s);
    if (ps.ad === "A") golKor.push(yerGolge(g, d.fenerP, [rx, 0, rz], 0.68, 0.16, 0.55, "rg"));
  }
  // ordu + lider (oda)
  if (d.ordu) {
    const o = d.ordu;
    const basA = (gec: number) => Math.max(0, Math.min(1, kf1(o.bas as KF, t - gec, 0)));
    const dip = kf1(o.dip as KF, t, 0);
    for (const [i, c] of ((o.cuceler ?? []) as (number | string)[][]).entries()) {
      const [x, z, s, renk, gec, et] = c as [number, number, number, number, number, string | null];
      const a = basA(gec);
      // gövde −x'e (lidere) dönük; baş gövde dönmeden arkaya (Ece'ye) döner
      const toC = (Math.atan2(g.c.x - x, g.c.z - z) * 180) / Math.PI;
      const rel = ((-90 - toC + 540) % 360) - 180;
      const brel = rel + 180 * a * (rel > 0 ? -1 : 1);
      const el = <Cuce govde={rel} bas={brel} renk={renk} t={t} ofs={i * 1.7} etiket={et} dip={dip * (0.6 + 0.4 * random(`dp${i}`)) * 3} kolR={6 + 4 * random(`kr${i}`)} kolL={6 + 4 * random(`kl${i}`)} />;
      const sp = sprite(g, ps, [x, 0, z], s, el, `c${i}`, 0.4);
      if (sp) sprOda.push(sp);
    }
    const Ld = o.lider as Prm;
    if (Ld) {
      const el = <Lider t={t} kolR={kf1(Ld.kolR as KF, t, 10)} kolL={kf1(Ld.kolL as KF, t, 12)} duz={kf1(Ld.duz as KF, t, 0)} agiz={kf1(Ld.agiz as KF, t, 0)} egil={kf1(Ld.egil as KF, t, 0)} isaret={kf1(Ld.isaret as KF, t, 0)} />;
      const sp = sprite(g, ps, [-4.6, 0.5, 5.05], 1.05, el, "lider", 0.4);
      if (sp) { sp.d -= 0.05; sprOda.push(sp); }
      // DEV GÖLGE: sahne feneri (yerde, x −3.4) lideri arka duvara (x RX0) iz düşürür. Duvar ve liderin düzlemi paralel: tek ölçek.
      if (ps.ad === "B" && o.sahne && kf1(o.sahne as KF, t, 0) > 0.02) {
        const Lp: V3 = [-3.4, 0.16, 5.05];
        const Q0: V3 = [-4.6, 0.5, 5.05];
        const sK = (RX0 - Lp[0]) / (Q0[0] - Lp[0]);
        const map = (u: number, v: number): V3 => {                // lider çizimi (cm; u sağ = −z yönü değil: sprite ekran düzleminde) → duvar
          const Q: V3 = [Q0[0], Q0[1] + v, Q0[2] + u];
          return add(Lp, mul(sub(Q, Lp), sK));
        };
        const p0 = pt(g, map(0, 0)), pu = pt(g, map(0.01, 0)), pv = pt(g, map(0, 0.01));
        if (p0 && pu && pv) {
          // sprite'ın ekranda +x yönü: kameradan bakınca dünya −z (kamera −x'e bakıyorsa) → u ekseni işaretini kameraya göre al
          const sp1 = pt(g, [Q0[0], Q0[1], Q0[2] + 0.01]), sp0 = pt(g, Q0);
          const sgn = sp1 && sp0 ? Math.sign(sp1.s[0] - sp0.s[0]) || 1 : 1;
          const a = (pu.s[0] - p0.s[0]) * sgn, b = (pu.s[1] - p0.s[1]) * sgn, c = -(pv.s[0] - p0.s[0]), dd = -(pv.s[1] - p0.s[1]);
          const golK = Math.min(1, kf1(o.sahne as KF, t, 0));
          const duvarD = polyD(g, [[RX0 + 0.01, 0, RZ0], [RX0 + 0.01, 0, RZ1], [RX0 + 0.01, RH, RZ1], [RX0 + 0.01, RH, RZ0]]);
          golOda.push(
            <g key="devgolge" opacity={0.82 * golK}>
              {duvarD ? <defs><clipPath id="b15Duvar"><path d={duvarD} /></clipPath></defs> : null}
              <g clipPath={duvarD ? "url(#b15Duvar)" : undefined} filter="url(#b15Yum)">
                <g transform={`matrix(${a} ${b} ${c} ${dd} ${p0.s[0]} ${p0.s[1]})`} style={{ filter: "brightness(0)" }}>{el}</g>
              </g>
            </g>,
          );
        }
      }
    }
  }
  // backrooms figürü (sırtı dönük, kıpırtısız) + YANLIŞ yöne düşen gölgesi
  if (d.fig > 0.01) {
    const fy = (d.p.figurYer as number[] | undefined) ?? [0.15, BZ + 7.0];   // figurYer [x, z] (dünya); ışığı arkasındaki panel
    const w: V3 = [fy[0], 0, fy[1]];
    const sp = sprite(g, ps, w, 1, <Figur />, "figur", 1.2);
    if (sp) sprBack.push({ ...sp, el: <g key="figw" opacity={d.fig}>{sp.el}</g> });
    if (ps.ad === "B") golBack.push(<g key="figg" opacity={d.fig}>{yerGolge(g, [0, 2.5, fy[1] + 1.4], w, 1.95, 0.2, 0.42, "fg", true)}</g>);
  }

  const L = yeniListe();
  const portal = (pts: V3[], id: string, ic: React.ReactNode) => {
    const pd = polyD(g, pts);
    return pd ? <g key={id}><defs><clipPath id={id}><path d={pd} /></clipPath></defs><g clipPath={`url(#${id})`}>{ic}</g></g> : null;
  };
  const bolgeCiz = (ad: string): React.ReactNode[] => {
    const LL = yeniListe();
    if (ad === "kor") { koridor(LL, g, ps, d); LL.dik.push(...sprKor); LL.ust.push(...golKor); }
    if (ad === "oda") { oda(LL, g, ps, d); LL.dik.push(...sprOda); LL.ust.push(...golOda); }
    if (ad === "back") { backrooms(LL, g, ps, d); sonKapi(LL, g, ps, d); LL.dik.push(...sprBack); LL.ust.push(...golBack); }
    if (ad === "dukkan") dukkan(LL, g, ps, d);
    // gölgeler zeminin hemen üstünde: zemin listesinden sonra, dikeylerden önce
    const z = LL.zemin.sort((a, b) => b.d - a.d).map((e) => e.el), tv = LL.tavan.sort((a, b) => b.d - a.d).map((e) => e.el);
    const dk = LL.dik.sort((a, b) => b.d - a.d).map((e) => e.el);
    return ad === "oda" ? [...z, ...tv, ...LL.ust.filter((e) => (e as React.ReactElement).key !== "devgolge"), ...LL.ust.filter((e) => (e as React.ReactElement).key === "devgolge"), ...dk]
      : [...z, ...tv, ...LL.ust, ...dk];
  };
  void L;
  if (bz === "dukkan") {
    parcaKatman.push(...bolgeCiz("dukkan"));
    if (d.kapi.dk > 0.01) parcaKatman.push(portal([[-0.45, 0, 0], [0.45, 0, 0], [0.45, 2.1, 0], [-0.45, 2.1, 0]], `pD${ps.ad}`, bolgeCiz("kor")));
  } else if (bz === "kor") {
    // koridor: önce statik (rehber sprite'ları portallardan sonra)
    const LL = yeniListe();
    koridor(LL, g, ps, d);
    if (d.kapi.mit <= 0.005) mitKapi(LL, g, ps, d);   // kapalı miting kapısı: kanat koridordan görünür
    parcaKatman.push(...LL.zemin.sort((a, b) => b.d - a.d).map((e) => e.el), ...LL.tavan.sort((a, b) => b.d - a.d).map((e) => e.el), ...LL.ust, ...LL.dik.sort((a, b) => b.d - a.d).map((e) => e.el));
    if (d.kapi.mit > 0.005 && g.c.x > KX0) parcaKatman.push(portal([[KX0, 0, MZ0], [KX0, 0, MZ1], [KX0, 2.1, MZ1], [KX0, 2.1, MZ0]], `pM${ps.ad}`, bolgeCiz("oda")));
    if (d.kapi.son > 0.005 || g.c.z > KZ1 - 3) {
      // uç kapı: kapalıyken kanat koridordan görünür; açıkken ardında backrooms
      const ic = d.kapi.son > 0.005 ? bolgeCiz("back") : (() => { const LB = yeniListe(); sonKapi(LB, g, ps, d); return LB.dik.map((e) => e.el); })();
      parcaKatman.push(portal([[-0.45, 0, KZ1], [0.45, 0, KZ1], [0.45, 2.05, KZ1], [-0.45, 2.05, KZ1]], `pS${ps.ad}`, ic));
    }
    parcaKatman.push(...golKor, ...sprKor.sort((a, b) => b.d - a.d).map((e) => e.el));
  } else if (bz === "oda") {
    parcaKatman.push(...bolgeCiz("oda"));
    // odanın içinden kapıya bakınca: arkada karanlık koridor
    parcaKatman.push(portal([[KX0, 0, MZ0], [KX0, 0, MZ1], [KX0, 2.1, MZ1], [KX0, 2.1, MZ0]], `pK${ps.ad}`, bolgeCiz("kor")));
  } else {
    parcaKatman.push(...bolgeCiz("back"));
  }
  // toz zerreleri (fener geçişinde: koni maskesiyle yalnız ışıkta görünür)
  if (ps.ad === "A") {
    const zr: React.ReactNode[] = [];
    for (let i = 0; i < 70; i++) {
      const r1 = random(`tz${i}`), r2 = random(`ty${i}`), r3 = random(`tx${i}`);
      const dd = 0.35 + 2.6 * r1;
      const yy = ((r2 * 2.4 - t * (0.02 + 0.03 * random(`tv${i}`)) + 50) % 2.4) - 1.2;
      const xx = (r3 - 0.5) * 2.0 * dd * 0.55 + 0.05 * Math.sin(t * 0.7 + i);
      const w = add(cam, fromCamDir(g.c, [xx, yy * dd * 0.5, dd]));
      const q = toCam(g.c, w);
      if (q[2] < 0.2) continue;
      const [sx, sy] = proj(g, q);
      zr.push(<circle key={`z${i}`} cx={sx} cy={sy} r={Math.max(0.7, (g.F * 0.0035) / q[2])} fill="#fff4dc" opacity={Math.min(0.7, 0.9 / (q[2] * q[2] + 0.3)) * (0.4 + 0.6 * random(`to${i}`))} />);
    }
    parcaKatman.push(<g key="toz">{zr}</g>);
  }
  // HUH: tavandan dökülen toz (oda; iki geçişte de, ışıkta)
  if (d.tozT > 0 && t > d.tozT && t < d.tozT + 8) {
    const zr: React.ReactNode[] = [];
    const u = t - d.tozT;
    for (let i = 0; i < 160; i++) {
      const x = RX0 + 0.5 + (RX1 - RX0 - 0.8) * random(`hx${i}`), z = RZ0 + 0.4 + (RZ1 - RZ0 - 0.8) * random(`hz${i}`);
      const gec = 0.6 * random(`hg${i}`), v = 0.35 + 0.5 * random(`hv${i}`);
      if (u < gec) continue;
      const y = RH - 0.05 - (u - gec) * v - 0.6 * (u - gec) * (u - gec) * 0.1;
      if (y < 0.05) continue;
      const w: V3 = [x + 0.06 * Math.sin(t * 1.3 + i), y, z];
      const q = toCam(g.c, w);
      if (q[2] < 0.2) continue;
      const [sx, sy] = proj(g, q);
      const l = isikAt(ps, w, null);
      const br = Math.min(1, (l[0] + l[1] + l[2]) / 3);
      zr.push(<circle key={`h${i}`} cx={sx} cy={sy} r={Math.max(0.8, (g.F * (0.005 + 0.006 * random(`hr${i}`))) / q[2])} fill="#f4e6c8" opacity={Math.min(0.85, 0.15 + br) * Math.min(1, (7 - u) / 2)} />);
    }
    parcaKatman.push(<g key="htoz">{zr}</g>);
  }
  return <>{parcaKatman}</>;
};

/* ------------------------------------------------------------------ ters açı: Ece kapı aralığında (2D rig, dünya içinde) */
const EceTers: React.FC<{ g: G; p: Prm; t: number; f: number; fps: number; e?: Prm }> = ({ g, p, t, f, fps, e: eP }) => {
  const e = (eP ?? p.ece) as Prm;
  const [wx, wz] = (e.w as number[]) ?? [-0.95, 5.05];
  const a = pt(g, [wx, 0, wz]);
  if (!a) return null;
  const boy = 1.62;
  const size = (g.F * boy * 0.93) / a.d / 0.765;
  const q: Prm = { ...(e.q as Prm), yer: [[0, a.s[0], a.s[1], size]] };
  // sağ el (fener): dünya noktası -> ekran
  // el hedefi: dünya noktası -> ekran; rig elGoreli ise ayak noktasına göre rig birimine çevrilir
  const elHedef = (w3: V3): number[] | null => { const h = pt(g, w3); if (!h) return null; return q.elGoreli ? [(h.s[0] - a.s[0]) / (size / 1000), (h.s[1] - a.s[1]) / (size / 1000)] : [h.s[0], h.s[1]]; };
  if (e.elR3) { const h = elHedef(e.elR3 as V3); if (h) q.elR = [[0, ...h]]; }
  if (e.elL3) { const h = elHedef(e.elL3 as V3); if (h) q.elL = [[0, ...h]]; }
  // görünürlük penceresi (yalnız ters açıda): gor [[t, 0|1]]
  if (e.gor && kf1(e.gor as KF, t, 1) < 0.5) return null;
  const kc = karakter("ece_crop_etek", q, t, f, fps, -Math.round(((p.t0 as number) ?? 0) * fps));   // ağız işaretleri sahne zamanında: vuruşun yerel karesine çevrilir
  if (!kc) return null;
  const kirmizi = kf1((e.kirmizi ?? p.eceKirmizi) as KF, t, 0);
  const yuz = pt(g, [wx, 1.48, wz]);
  const r = yuz ? (g.F * 0.5) / yuz.d : 300;
  return (
    <>
      <AbsoluteFill style={{ filter: `brightness(${kf1((e.isik ?? p.eceIsik) as KF, t, 0.42).toFixed(3)}) saturate(0.8) contrast(1.08)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H }}>{kc.govde}{kc.on}</div>
      </AbsoluteFill>
      {yuz ? (
        <AbsoluteFill style={{ mixBlendMode: "screen" }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <defs>
              <radialGradient id="eceKir" cx={yuz.s[0]} cy={yuz.s[1] + r * 0.5} r={r * 1.4} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff2a18" stopOpacity={0.32 * kirmizi} /><stop offset="1" stopColor="#ff2a18" stopOpacity={0} /></radialGradient>
              <radialGradient id="eceAlt" cx={yuz.s[0]} cy={yuz.s[1] + r * 1.6} r={r * 1.5} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffdca0" stopOpacity={0.22} /><stop offset="1" stopColor="#ffdca0" stopOpacity={0} /></radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#eceAlt)" />
            <rect width={W} height={H} fill="url(#eceKir)" />
          </svg>
        </AbsoluteFill>
      ) : null}
    </>
  );
};

/* ------------------------------------------------------------------ ana bileşen */
const B15Fps: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = useMemo(() => prm(text), [text]);
  const t = f / fps + (p.t0 ?? 0);
  const harita = haritalar();

  // --- kamera
  const kamAt = (tt: number) => (p.kamP ? [...kf(p.kamP as KF, tt, [0, 1.55, -0.8]), ...kf(p.kamR as KF, tt, [0, 0, 0])] : kf(p.kam as KF, tt, [0, 1.55, -0.8, 0, 0, 0]));
  const [x, y, z, yawD, pitD, rolD] = kamAt(t);
  const [yA, yHz] = kf(p.yuru as KF, t, [0, 1.9]);
  const faz = 2 * Math.PI * yHz * t;
  const adU = ((faz / Math.PI) % 1 + 1) % 1;
  const darbe = yA * Math.exp(-adU * 8);
  const bobY = yA * (0.03 * Math.abs(Math.sin(faz)) - 0.015) - 0.012 * darbe, bobX = yA * 0.025 * Math.sin(faz / 2), bobR = yA * 1.1 * Math.sin(faz / 2);
  const tit = kf1(p.tit as KF, t, 0.15);
  const sars = kf1(p.sars as KF, t, 0) + 0.25 * darbe;
  // el kamerası: düşük frekanslı nefes salınımı + korkuda titreme
  const nY = 0.006 * Math.sin(t * 1.6) + tit * 0.004 * Math.sin(t * 13.1), nX = 0.005 * Math.sin(t * 0.9 + 1) + tit * 0.003 * Math.cos(t * 11.3);
  const shX = sars * 26 * (random(`sx${f}`) - 0.5), shY = sars * 26 * (random(`sy${f}`) - 0.5);
  const Fk = kf1(p.fov as KF, t, 1);
  const cam: Cam = { x: x + bobX, y: y + bobY, z, yaw: ((yawD + nX * 57) * Math.PI) / 180, pitch: ((pitD + nY * 57) * Math.PI) / 180 };
  const g: G = { c: cam, F: 900 * Fk };
  const roll = rolD + bobR;
  const bz = bolge(cam);

  // --- durum
  const kapi = { dk: kf1(p.kapiDukkan as KF, t, 0), mit: kf1(p.kapiMiting as KF, t, 0), son: kf1(p.kapiSon as KF, t, 0) };
  const fOn = kf1(p.fener as KF, t, 0) * (p.fenerTit ? (random(`ft${Math.floor(f / 2)}`) > 1 - kf1(p.fenerTit as KF, t, 0) ? 0.35 : 1) : 1);
  const [fYaw, fPit] = kf(p.fenerYon as KF, t, [2, 6]);
  const fYon = fromCamDir(cam, [Math.tan((fYaw * Math.PI) / 180), -Math.tan((fPit * Math.PI) / 180), 1]);
  const fenerP = add([cam.x, cam.y, cam.z], fromCamDir(cam, [0.16, -0.26, 0.15]));
  // backrooms panelleri: kapanma sırası + titreyenler
  const kapat = (p.kapat ?? []) as number[][];
  const titre = (p.titre ?? []) as number[][];
  const dusT = (p.dus as number | undefined) ?? 1e9;
  const panelOn = PANELLER.map((_, i) => {
    let on = 1;
    for (const [idx, tk] of kapat) if (idx === i && t >= tk) on = 0;
    for (const [idx, a, b, olas] of titre) if (idx === i && t >= a && t < b) on *= random(`pt${i}_${Math.floor(f / 2)}`) > (olas ?? 0.4) ? 1 : 0.08;
    if (i === 10 && t >= dusT) on *= t < dusT + 0.6 ? (random(`dk${Math.floor(f)}`) > 0.5 ? 1 : 0.1) : 0.85;
    return on;
  });
  const sarkan = t >= dusT ? 1.0 * Math.exp(-(t - dusT) * 0.35) * Math.cos((t - dusT) * 3.1) + 0.12 : 0;
  const d: Durum = { t, f, p, kapi, kolDon: kf1(p.kolDon as KF, t, 0), fenerP, ordu: (p.ordu as Prm) ?? null, rehber: (p.rehber as Prm) ?? null, fig: kf1(p.figur as KF, t, 0), dusT, tozT: (p.toz as number | undefined) ?? 0, panelOn, sarkan };

  // --- ışıklar (B geçişi)
  const lightsB: Lt[] = [];
  if (bz === "back" || kapi.son > 0.01) {
    PANELLER.forEach(([px, pz], i) => {
      const on = panelOn[i];
      if (on < 0.01) return;
      const sark = i === 10 && t >= dusT;
      const pp: V3 = sark ? [px, BH - 0.4 - 0.5 * Math.cos(sarkan), pz - 0.6 + 0.55 * Math.sin(sarkan)] : [px, BH - 0.15, pz];
      lightsB.push({ p: pp, I: 1.5 * on, k: 0.6, tint: [1.0, 0.97, 0.8] });
    });
  }
  const sahne = d.ordu && d.ordu.sahne ? kf1(d.ordu.sahne as KF, t, 0) : 0;
  if (sahne > 0.01) lightsB.push({ p: [-3.45, 0.2, 5.05], I: 1.9 * sahne, k: 0.25, tint: [1.0, 0.82, 0.6] });
  if (kapi.dk > 0.01 || bz === "dukkan") lightsB.push({ p: [0, 2.7, -2.2], I: 7 * (bz === "dukkan" ? 1 : Math.min(1, kapi.dk * 2)), k: 1.0, tint: [0.86, 0.95, 1.0] });
  const kirG = d.ordu ? kf1(d.ordu.goz as KF, t, 0) : 0;
  if (kirG > 0.01) lightsB.push({ p: [-2.3, 0.45, 5.0], I: 0.22 * kirG, k: 1.2, tint: [1.0, 0.15, 0.08] });
  const nB = (bz === "back" ? panelOn.filter((v, i) => i < 10).reduce((s, v) => s + v, 0) / 10 : 0);
  const ambB = bz === "back" ? 0.16 * nB : 0.0;

  // --- otomatik pozlama: koni içi ışınların parlaklığı, son ~1 sn üstel ortalama
  const parlak = (tt: number) => {
    const [kx, ky, kz, kyaw, kpit] = kamAt(tt);
    const c: Cam = { x: kx, y: ky, z: kz, yaw: (kyaw * Math.PI) / 180, pitch: (kpit * Math.PI) / 180 };
    const kp = { dk: kf1(p.kapiDukkan as KF, tt, 0), mit: kf1(p.kapiMiting as KF, tt, 0), son: kf1(p.kapiSon as KF, tt, 0) };
    const on = kf1(p.fener as KF, tt, 0);
    const [fy, fp] = kf(p.fenerYon as KF, tt, [2, 6]);
    const b0 = bolge(c);
    let top = 0, n = 0;
    for (const [ox, oy, w] of [[0, 0, 2], [0.22, 0, 1], [-0.22, 0, 1], [0, 0.2, 1], [0, -0.2, 1], [0.4, 0.3, 0.5], [-0.4, 0.3, 0.5], [0.4, -0.3, 0.5], [-0.4, -0.3, 0.5]]) {
      const v0 = fromCamDir(c, [Math.tan((fy * Math.PI) / 180) + ox, -Math.tan((fp * Math.PI) / 180) + oy, 1]);
      const v = mul(v0, 1 / len(v0));
      const h = isinMesafe([c.x, c.y, c.z], v, b0, kp);
      let b = Math.min(1.1, on * 1.8 / (h.d * h.d + 0.25)) * (Math.abs(ox) > 0.3 ? 0.4 : 1);   // tek yakın yüzey pozlamayı yönetmesin
      if (h.bz === "back") b += 0.55 * (b0 === "back" ? Math.max(0.02, nB) : 1);
      if (h.bz === "dukkan") b += 0.9;
      top += b * w; n += w;
    }
    return Math.max(0.004, top / n);
  };
  let lg = 0, lw = 0;
  for (let k = 0; k < 14; k++) {
    const w = Math.exp(-(k * 0.07) / 0.32);
    lg += Math.log(parlak(t - k * 0.07)) * w; lw += w;
  }
  const adapt = Math.exp(lg / lw);
  // kısmi uyum: göz/sensör karanlığa tam alışmaz (karanlık koridor karanlık kalır)
  const gain = kf1(p.poz as KF, t, 1) * Math.max(0.6, Math.min(3.0, Math.pow(0.42 / adapt, 0.55)));
  const anlik = parlak(t);
  const patlama = Math.max(0, Math.min(1.2, (anlik / adapt - 1.4) * 0.35));

  const fd = p.fenerDunya && kf1(p.fenerDunyaVar as KF, t, 0) > 0.5 ? kf(p.fenerDunya as KF, t, [0, 1.2, 0, 0, 0]) : null;
  const fdL: Lt | null = fd ? (() => {
    const yr = (fd[3] * Math.PI) / 180, pr = (fd[4] * Math.PI) / 180;
    return { p: [fd[0], fd[1], fd[2]] as V3, I: 3.6 * fOn * kf1(p.fenerGuc as KF, t, 1), k: 0.5, tint: [1.0, 0.92, 0.78] as RGB, dir: [Math.sin(yr) * Math.cos(pr), -Math.sin(pr), Math.cos(yr) * Math.cos(pr)] as V3, c0: 0.93, c1: 0.72 };
  })() : null;
  const passA: Pass = { lights: fOn > 0.01 ? [fdL ?? { p: fenerP, I: 4.0 * fOn * kf1(p.fenerGuc as KF, t, 1), k: 0.6, tint: [1.0, 0.92, 0.78] }] : [], amb: 0, ambTint: [1, 1, 1], gain: gain * 1.6, ad: "A" };
  const passB: Pass = { lights: lightsB, amb: ambB, ambTint: [1.0, 0.95, 0.72], gain, fog: bz === "back" ? { renk: [Math.min(255, 70 * gain * nB), Math.min(255, 64 * gain * nB), Math.min(255, 36 * gain * nB)], L: 22 } : undefined, ad: "B" };
  const bVar = lightsB.length > 0 || ambB > 0;

  // fener konisinin ekran merkezi ve yarıçapı (hot core + halka + yumuşak kenar)
  const fq = toCam(cam, add([cam.x, cam.y, cam.z], fYon));
  const fcx = W / 2 + (g.F * fq[0]) / Math.max(0.2, fq[2]), fcy = H / 2 - (g.F * fq[1]) / Math.max(0.2, fq[2]);
  const R = g.F * Math.tan((32 * Math.PI) / 180);
  const maske = `radial-gradient(circle ${R.toFixed(0)}px at ${fcx.toFixed(0)}px ${fcy.toFixed(0)}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.96) 14%, rgba(0,0,0,0.6) 24%, rgba(0,0,0,0.7) 33%, rgba(0,0,0,0.45) 44%, rgba(0,0,0,0.2) 64%, rgba(0,0,0,0.07) 84%, rgba(0,0,0,0) 100%)`;

  // hareket bulanıklığı (yön): yaw/pitch hızı
  const [, , , yaw2, pit2] = kamAt(t + 1 / fps);
  const yHiz = Math.abs(yaw2 - yawD) * fps, pHiz = Math.abs(pit2 - pitD) * fps;
  const mbx = Math.min(24, yHiz / 22), mby = Math.min(18, pHiz / 22) + sars * 2;

  // ışık düzeyi süzgeçleri
  const levels = (ad: string, tint: RGB) => new Array(24).fill(0).map((_, i) => {
    const b = i * 0.09;
    return <filter key={`${ad}${i}`} id={`b15${ad}L${i}`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${(b * tint[0]).toFixed(3)} 0 0 0 0  0 ${(b * tint[1]).toFixed(3)} 0 0 0  0 0 ${(b * tint[2]).toFixed(3)} 0 0  0 0 0 1 0`} /></filter>;
  });

  // ters açı mı (Ece görünüyor)?
  const ece = (
    <>
      {p.ece ? <EceTers g={g} p={p} t={t} f={f} fps={fps} /> : null}
      {p.ece2 ? <EceTers g={g} p={p} t={t} f={f} fps={fps} e={p.ece2 as Prm} /> : null}
    </>
  );   // ece2: B14 final, backrooms'ta karşıdan Ece
  // kırmızı gözler + yeşil göz parlaması (öz-ışık katmanı)
  const gozler: React.ReactNode[] = [];
  if (d.ordu) {
    const o = d.ordu;
    const gz = kf1(o.goz as KF, t, 0);
    const basA = (gec: number) => Math.max(0, Math.min(1, kf1(o.bas as KF, t - gec, 0)));
    if (gz > 0.01) {
      for (const [i, c] of ((o.cuceler ?? []) as (number | string)[][]).entries()) {
        const [cx, cz, s, , gec] = c as number[];
        const a = basA(gec);
        if (a < 0.6) continue;
        const toC = (Math.atan2(cam.x - cx, cam.z - cz) * 180) / Math.PI;
        const rel = ((-90 - toC + 540) % 360) - 180;
        const brel = rel + 180 * a * (rel > 0 ? -1 : 1);
        const vis = Math.cos((brel * Math.PI) / 180);
        if (vis < 0.2) continue;
        const nef = 0.35 * Math.sin(t * 2.1 + i * 1.7);
        const dip = kf1(o.dip as KF, t, 0) * (0.6 + 0.4 * random(`dp${i}`)) * 3;
        const fx = 10.5 * Math.sin((brel * Math.PI) / 180) * 0.86;
        const base = pt(g, [cx, 0, cz]);
        if (!base) continue;
        const k = (g.F / base.d) * 0.01 * s;
        const op = gz * Math.min(1, (a - 0.6) / 0.25) * vis;
        for (const ex of [-3.4, 3.4]) {
          const yuzG = Math.max(0, vis + 0.2) / 1.2;
          const px = base.s[0] + (fx + ex * yuzG) * k, py = base.s[1] + (-41.5 + nef + dip) * k;
          gozler.push(<g key={`g${i}${ex}`}><circle cx={px} cy={py} r={k * 5.5} fill="#ff1a10" opacity={0.3 * op} filter="url(#b15GozBl)" /><circle cx={px} cy={py} r={k * 1.5} fill="#ff4030" opacity={op} /><circle cx={px} cy={py} r={k * 0.6} fill="#ffe0d0" opacity={op} /></g>);
        }
      }
      const Ld = o.lider as Prm;
      const lg2 = Ld ? kf1(Ld.goz as KF, t, 0) : 0;
      const lb = pt(g, [-4.6, 0.5, 5.05]);
      if (lg2 > 0.01 && lb) {
        const k = (g.F / lb.d) * 0.01 * 1.05;
        const fx = 10.5 * Math.sin((28 * Math.PI) / 180) * 0.6;
        for (const ex of [-3.8, 3.6]) {
          const px = lb.s[0] + (fx + ex) * k, py = lb.s[1] - 44.6 * k;
          gozler.push(<g key={`lg${ex}`}><circle cx={px} cy={py} r={k * 6} fill="#ff1a10" opacity={0.3 * lg2} filter="url(#b15GozBl)" /><circle cx={px} cy={py} r={k * 1.6} fill="#ff4030" opacity={lg2} /><circle cx={px} cy={py} r={k * 0.6} fill="#ffe0d0" opacity={lg2} /></g>);
        }
      }
    }
  }
  if (d.rehber && fOn > 0.05) {
    // kedi gözü gibi yeşilimsi yansıma: yalnız yüz bize dönük ve fener konisindeyken
    const r = d.rehber;
    const [rx, rz] = kfL(r.yer as KF, t, [0, 1]);
    const phi = kf1(r.yon as KF, t, 180);
    const toC = (Math.atan2(cam.x - rx, cam.z - rz) * 180) / Math.PI;
    const rel = ((phi - toC + 540) % 360) - 180 + kf1(r.bas as KF, t, 0);
    const vis = Math.cos((rel * Math.PI) / 180);
    const base = pt(g, [rx, 0, rz]);
    if (base && vis > 0.5) {
      const k = (g.F / base.d) * 0.01;
      const fx = 10.5 * Math.sin((rel * Math.PI) / 180) * 0.86;
      const by = -40 + kf1(r.dipY as KF, t, 0);
      const konide = Math.max(0, 1 - Math.hypot(base.s[0] - fcx, base.s[1] + by * k - fcy) / (R * 0.55));
      const op = fOn * (vis - 0.5) * 2 * konide * kf1(r.gozIsik as KF, t, 1);
      if (op > 0.02) for (const ex of [-3.4, 3.4]) {
        const px = base.s[0] + (fx + ex * vis) * k, py = base.s[1] + (by - 1.5) * k;
        gozler.push(<g key={`rg${ex}`}><circle cx={px} cy={py} r={k * 3.6} fill="#b8ff9a" opacity={0.35 * op} filter="url(#b15GozBl)" /><circle cx={px} cy={py} r={k * 1.3} fill="#e8ffd0" opacity={op} /></g>);
      }
    }
  }

  // eller (ekran): fener + sol el; ışık düzeyi: fener çekirdeğinin yakındaki yüzeylerden sekmesi
  const elIsik = Math.min(1.25, 0.18 + 0.55 * Math.min(1.5, anlik * gain) + (bz === "back" ? 0.5 * nB : 0));
  const [feV] = kf(p.fenerEl as KF, t, [0]);
  const [fex, fey, fer] = kf(p.fenerElPoz as KF, t, [690, 1380, -20]);
  const [slV, slx, sly, slr, sls] = kf(p.elSol as KF, t, [0, 260, 1300, 10, 1]);
  const slPoz = bas(p.elSolPoz as [number, string][] | undefined, t, "it");
  const slDon = kf1(p.elSolDon as KF, t, 0);
  const elSal = (ph: number) => [8 * Math.sin(t * 1.4 + ph) + yA * 14 * Math.sin(faz / 2 + ph) + tit * 4 * Math.sin(t * 29 + ph), 6 * Math.sin(t * 1.9 + ph) + yA * 18 * Math.abs(Math.sin(faz)) + tit * 3 * Math.cos(t * 31 + ph)];
  const [e1x, e1y] = elSal(0), [e2x, e2y] = elSal(2);

  const grade = bz === "back" ? "saturate(0.82) contrast(1.06) sepia(0.12)" : "saturate(0.9) contrast(1.12)";
  const gren = Math.min(0.32, 0.07 + 0.026 * gain);
  const karart = kf1(p.karart as KF, t, 0);
  const sahneKatman = (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${shX}px, ${shY}px) rotate(${roll}deg) scale(1.04)`, transformOrigin: "540px 960px" }}>
        {p.uc3 ? (
          <Sahne3D w={W} h={H} pozlama={kf1(p.poz3 as KF, t, 1)}
            k={{ x: cam.x, y: cam.y, z: -cam.z, yaw: -(cam.yaw * 180) / Math.PI, pitch: -(cam.pitch * 180) / Math.PI, roll: 0, fov: (2 * Math.atan(960 / g.F) * 180) / Math.PI }}>
            <Dunya3D t={t} f={f} p={p} cam={{ x: cam.x, y: cam.y, z: cam.z }} kapi={kapi} kolDon={d.kolDon} camD={(v) => fromCamDir(cam, v)}

              fener={fdL ? { on: fOn * kf1(p.fenerGuc as KF, t, 1), pos: fdL.p, dir: fdL.dir as V3, dunya: true } : { on: fOn * kf1(p.fenerGuc as KF, t, 1), pos: fenerP, dir: fYon, dunya: false }} />
          </Sahne3D>
        ) : null}
        {bVar && !p.uc3 ? (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
            <defs>{levels("B", passB.ad === "B" ? [1, 0.95, 0.8] : [1, 1, 1])}</defs>
            <rect width={W} height={H} fill="#000" />
            <Gecis g={g} ps={passB} d={d} bz={bz} />
            {bz === "back" || kapi.son > 0.01 ? <g>{panelCiz(g, d, gain)}</g> : null}
          </svg>
        ) : null}
        {fOn > 0.01 && !p.uc3 ? (
          <AbsoluteFill style={fdL ? { mixBlendMode: "screen" } : { mixBlendMode: "screen", WebkitMaskImage: maske, maskImage: maske }}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
              <defs>{levels("A", [1, 0.92, 0.78])}</defs>
              <rect width={W} height={H} fill="#000" />
              <Gecis g={g} ps={passA} d={d} bz={bz} />
            </svg>
          </AbsoluteFill>
        ) : null}
        {ece}
        {p.uc3 ? null : <AbsoluteFill style={{ mixBlendMode: "screen" }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{(() => {
            // koridordayken odadaki gözler yalnız kapı aralığından görünür (kapı kapanınca kaybolur)
            if (bz !== "kor") return gozler;
            const ka = polyD(g, [[KX0, 0, MZ0], [KX0, 0, MZ1], [KX0, 2.1, MZ1], [KX0, 2.1, MZ0]]);
            const oda = gozler.filter((e) => !String((e as React.ReactElement).key).startsWith("rg"));
            const reh = gozler.filter((e) => String((e as React.ReactElement).key).startsWith("rg"));
            return <>{reh}{ka && kapi.mit > 0.02 ? <g><defs><clipPath id="b15GozKapi"><path d={ka} /></clipPath></defs><g clipPath="url(#b15GozKapi)">{oda}</g></g> : null}</>;
          })()}</svg>
        </AbsoluteFill>}
        {/* fener kameraya doğru (ters açı): mercek parlaması */}
        {p.flare ? (() => {
          const [fx3, fy3, fz3, fo] = kf(p.flare as KF, t, [0, 0, 0, 0]);
          const c = pt(g, [fx3, fy3, fz3]);
          if (!c || fo < 0.01) return null;
          const r = (g.F * 0.06) / c.d;
          return (
            <AbsoluteFill style={{ mixBlendMode: "screen" }}>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
                <circle cx={c.s[0]} cy={c.s[1]} r={r * 9} fill="url(#b15Hale)" opacity={0.9 * fo} />
                <circle cx={c.s[0]} cy={c.s[1]} r={r * 1.4} fill="#fffaf0" opacity={fo} />
                <ellipse cx={c.s[0]} cy={c.s[1]} rx={r * 26} ry={r * 0.5} fill="#ffe8c8" opacity={0.25 * fo} />
                {[0.45, 0.8, 1.3].map((u, i) => { const gx = c.s[0] + (540 - c.s[0]) * u * 2, gy = c.s[1] + (960 - c.s[1]) * u * 2; return <circle key={i} cx={gx} cy={gy} r={r * (2.5 + i * 1.6)} fill={["#ffb070", "#80c0ff", "#ffd8a0"][i]} opacity={0.1 * fo} />; })}
              </svg>
            </AbsoluteFill>
          );
        })() : null}
      </AbsoluteFill>
      {/* eller (kamerayla birlikte sallanmaz: vücuda bağlı; ama yürüyüşle iner-kalkar) */}
      {(feV > 0.01 || slV > 0.01) && !p.uc3 ? (
        <AbsoluteFill style={{ filter: `brightness(${elIsik.toFixed(3)}) saturate(0.85)` }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            {slV > 0.01 ? <g transform={`translate(0 ${((1 - slV) * 900).toFixed(0)})`}><SolEl x={slx + e2x} y={sly + e2y} r={slr} s={sls} poz={slPoz} don={slDon} /></g> : null}
            {feV > 0.01 ? <g transform={`translate(0 ${((1 - feV) * 900).toFixed(0)})`}><FenerEl on={fOn} x={fex + e1x} y={fey + e1y} r={fer} /></g> : null}
          </svg>
        </AbsoluteFill>
      ) : null}
      {/* pozlama patlaması: yakın parlak yüzeye dönünce önce beyazlar taşar */}
      {patlama > 0.01 ? <AbsoluteFill style={{ backgroundColor: bz === "back" || kapi.son > 0.3 ? "#fff4c8" : "#fff2dc", mixBlendMode: "screen", opacity: Math.min(0.6, patlama * 0.35) }} /> : null}
    </AbsoluteFill>
  );
  const id = `b15${f}`;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="b15Hale"><stop offset="0" stopColor="#fffbe8" stopOpacity={0.75} /><stop offset="0.3" stopColor="#fff0c0" stopOpacity={0.22} /><stop offset="1" stopColor="#fff0c0" stopOpacity={0} /></radialGradient>
          <filter id="b15GozBl"><feGaussianBlur stdDeviation="5" /></filter>
          <filter id="b15Yum" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
          {harita.barrel ? (
            <filter id={`${id}k`} x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              {mbx > 0.3 || mby > 0.3 ? <feGaussianBlur in="SourceGraphic" stdDeviation={`${mbx.toFixed(2)} ${mby.toFixed(2)}`} result="mb" /> : <feOffset in="SourceGraphic" dx={0} dy={0} result="mb" />}
              <feImage href={harita.barrel} x={0} y={0} width={W} height={H} preserveAspectRatio="none" result="bm" />
              <feDisplacementMap in="mb" in2="bm" scale={2 * MAXD} xChannelSelector="R" yChannelSelector="G" result="bar" />
              <feImage href={harita.ca} x={0} y={0} width={W} height={H} preserveAspectRatio="none" result="cm" />
              <feDisplacementMap in="bar" in2="cm" scale={-9} xChannelSelector="R" yChannelSelector="G" result="kir" />
              <feDisplacementMap in="bar" in2="cm" scale={9} xChannelSelector="R" yChannelSelector="G" result="mav" />
              <feColorMatrix in="kir" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="k1" />
              <feColorMatrix in="bar" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="k2" />
              <feColorMatrix in="mav" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="k3" />
              <feComposite in="k1" in2="k2" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} result="k12" />
              <feComposite in="k12" in2="k3" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} />
            </filter>
          ) : null}
          <filter id={`${id}n`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 997} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.6 0 0 0 -0.3" />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={{ filter: `${harita.barrel ? `url(#${id}k) ` : ""}${grade}` }}>{sahneKatman}</AbsoluteFill>
      {/* karanlıkta sensör: siyah seviyesi kalkar (soğuk gri), gren */}
      <AbsoluteFill style={{ backgroundColor: "#141820", mixBlendMode: "screen", opacity: Math.min(0.55, 0.05 * gain) }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: gren }}>
        <svg width={540} height={960} viewBox="0 0 540 960" style={{ transform: "scale(2)", transformOrigin: "0 0" }}><rect width={540} height={960} filter={`url(#${id}n)`} /></svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 58% at 50% 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.72) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: "#fff", mixBlendMode: "overlay", opacity: kf1(p.flas as KF, t, 0) }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: karart }} />
    </AbsoluteFill>
  );
};

export const Insert25: React.FC<{ kind: Insert25Kind; dur: number; text?: string[] }> = ({ text }) => <B15Fps text={text} />;
