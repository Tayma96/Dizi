/* =====================================================================================
 * 7/24 Bölüm 8 (yeni) · Parça 3: "b8_fps": koşan bir kadının gözünden (birinci şahıs) karanlık ara sokak.
 * Gerçek perspektif izdüşümü (dünya: x yan, y yukarı, z sokak boyunca; metre). Kamera: konum + yaw/pitch/roll.
 * Sokak lambaları (sodyum turuncu) ışık havuzları, sis, ilerde harabe üstünde devrilmek üzere "7/24" market tabelası,
 * arkada özgün yaratık (çok uzun, aşırı ince, fazla eklemli; kemik beyazı uzun kafa, dikey yarık ağız).
 * Ekran katmanları: yerdeki eller (düşüş), oturarak geri itilen bacaklar + kırmızı mini etek.
 * Zaman çizelgesi JSON'dan (text[0]): kamera anahtar kareleri, yaratık konumu, el/bacak görünürlüğü. Hepsi kendi çizimimiz.
 * ===================================================================================== */
import { Aslan, aslanGoz } from "./aslan724";
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { karakter } from "./Inserts16";

export type Insert19Kind = "b8_fps";
export const INSERT19_KINDS: Insert19Kind[] = ["b8_fps"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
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
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
const O = "#2b1d1a";
const W = 1080, H = 1920;
let F = 980;   // odak uzaklığı: her karede fov ile ayarlanır (dolly zoom)

type V3 = [number, number, number];
type Cam = { x: number; y: number; z: number; yaw: number; pitch: number; roll: number };
/** dünya → kamera uzayı (x sağ, y yukarı, z ileri) */
const toCam = (c: Cam, p: V3): V3 => {
  const dx = p[0] - c.x, dy = p[1] - c.y, dz = p[2] - c.z;
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const y2 = dy * cp + z1 * sp, z2 = -dy * sp + z1 * cp;
  return [x1, y2, z2];
};
const NEAR = 0.08;
const proj = (q: V3): [number, number] => [W / 2 + (F * q[0]) / q[2], H / 2 - (F * q[1]) / q[2]];
/** çokgen: yakın düzlemde kırp, ekrana izdüşür */
const poly = (c: Cam, pts: V3[]): { d: string; z: number } | null => {
  const q = pts.map((p) => toCam(c, p));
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
  const s = out.map(proj);
  const zm = q.reduce((m, v) => m + v[2], 0) / q.length;
  return { d: "M " + s.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ") + " Z", z: zm };
};
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mix = (a: string, b: string, u: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(",")})`;
};
const SIS = "#0c1220";
const sis = (renk: string, z: number) => mix(renk, SIS, Math.min(0.85, 1 - Math.exp(-Math.max(0, z) / 42)));

/* ------------------------------------------------------------------ sokak geometrisi (deterministik) */
const SOL = -2.7, SAG = 2.7;
type Bina = { x: number; z0: number; z1: number; h: number; renk: string; pencere: number };
const BINALAR: Bina[] = [];
for (const side of [SOL, SAG]) {
  let z = -90;
  let i = 0;
  while (z < 90) {
    const L = 5 + 7 * random(`bL${side}${i}`);
    const renk = ["#3a2e2a", "#2e2a2c", "#3c3430", "#2a2c30", "#433630"][Math.floor(random(`bR${side}${i}`) * 5)];
    BINALAR.push({ x: side, z0: z, z1: z + L, h: 7 + 6 * random(`bH${side}${i}`), renk, pencere: Math.floor(random(`bP${side}${i}`) * 1000) });
    z += L;
    i++;
  }
}
const LAMBALAR: { x: number; z: number }[] = [];
for (let i = 0; i < 16; i++) LAMBALAR.push({ x: i % 2 ? SAG - 0.25 : SOL + 0.25, z: -84 + i * 12 + (i % 3) * 1.5 });
const MARKET_Z = 46;

const Sahne: React.FC<{ c: Cam; t: number; f: number; yaratik: number[]; yaratikGor: number; marketFlas: number; egik: number; seg: number; agiz: number }> = ({ c, t, f, yaratik, yaratikGor, marketFlas, egik, seg, agiz }) => {
  const parcalar: { z: number; el: React.ReactNode }[] = [];
  const ekle = (pts: V3[], renk: string, key: string, extra?: React.SVGProps<SVGPathElement>) => {
    const p = poly(c, pts);
    if (p) parcalar.push({ z: p.z, el: <path key={key} d={p.d} fill={sis(renk, p.z)} {...extra} /> });
  };
  // zemin: 2 m şeritler (asfalt, ortada su oluğu)
  for (let z = -90; z < 90; z += 2) {
    const k = Math.floor(z / 2);
    const r = random(`z${k}`);
    ekle([[SOL, 0, z], [SAG, 0, z], [SAG, 0, z + 2], [SOL, 0, z + 2]], r > 0.5 ? "#26252a" : "#232227", `g${k}`);
    ekle([[-0.25, 0.002, z], [0.25, 0.002, z], [0.25, 0.002, z + 2], [-0.25, 0.002, z + 2]], "#1a1a1f", `o${k}`);
    if (r > 0.72) ekle([[-1.4 + r, 0.003, z + 0.4], [-0.2 + r, 0.003, z + 0.5], [-0.4 + r, 0.003, z + 1.5], [-1.6 + r, 0.003, z + 1.3]], "#3a4050", `su${k}`);
  }
  // binalar (iç yüzler) + pencereler + kapılar
  for (const [i, b] of BINALAR.entries()) {
    ekle([[b.x, 0, b.z0], [b.x, 0, b.z1], [b.x, b.h, b.z1], [b.x, b.h, b.z0]], b.renk, `w${i}`);
    ekle([[b.x, 0, b.z0], [b.x, 0, b.z1], [b.x, 0.6, b.z1], [b.x, 0.6, b.z0]], "#1c1a1c", `wd${i}`);
    for (let kat = 0; kat < Math.floor((b.h - 2.5) / 2.6); kat++) {
      for (let p = 0; p < Math.floor((b.z1 - b.z0) / 2.4); p++) {
        const zz = b.z0 + 0.9 + p * 2.4, yy = 3 + kat * 2.6;
        const yanik = random(`pw${b.pencere}${kat}${p}`) > 0.86;
        ekle([[b.x, yy, zz], [b.x, yy, zz + 1.1], [b.x, yy + 1.4, zz + 1.1], [b.x, yy + 1.4, zz]], yanik ? "#6a5a3a" : "#121418", `p${i}_${kat}_${p}`);
      }
    }
    if ((b.pencere % 3) === 0) ekle([[b.x, 0, b.z0 + 1.5], [b.x, 0, b.z0 + 2.6], [b.x, 2.2, b.z0 + 2.6], [b.x, 2.2, b.z0 + 1.5]], "#161414", `k${i}`);
  }
  // asfalt dokusu: kameranın çevresinde çakıl ve çatlaklar (yere bakınca ve koşarken derinlik verir)
  const z0 = Math.floor(c.z) - 6;
  for (let i = 0; i < 260; i++) {
    const zz = z0 + (i % 26) * 0.6 + random(`tz${Math.floor(i / 26)}${i % 26}${z0 % 7}`) * 0.6, xx = SOL + 0.1 + random(`tx${i}${z0 % 5}`) * (SAG - SOL - 0.2);
    const q = toCam(c, [xx, 0.004, zz]);
    if (q[2] > 0.15 && q[2] < 14) {
      const [sx, sy] = proj(q);
      const r = (F * (0.012 + 0.02 * random(`tr${i}`))) / q[2];
      parcalar.push({ z: q[2] + 0.001, el: <ellipse key={`t${i}`} cx={sx} cy={sy} rx={r} ry={r * 0.6} fill={random(`tc${i}`) > 0.5 ? "#4a4850" : "#121116"} opacity={0.8} /> });
    }
  }
  // sıralama: uzaktan yakına
  parcalar.sort((a, b) => b.z - a.z);

  // ışık havuzları + lambalar (eklemeli)
  const isik: React.ReactNode[] = [];
  for (const [i, L] of LAMBALAR.entries()) {
    const zc = toCam(c, [L.x * 0.55, 0, L.z]);
    if (zc[2] > NEAR) {
      const [sx, sy] = proj(zc);
      const r = (F * 2.2) / zc[2];
      const yer = toCam(c, [L.x * 0.55, 0, L.z + 2.2]);
      const ry = yer[2] > NEAR ? Math.max(3, Math.abs(proj(yer)[1] - sy)) : r * 0.4;
      isik.push(<ellipse key={`h${i}`} cx={sx} cy={sy} rx={r} ry={Math.min(r, ry)} fill="url(#fpsHavuz)" opacity={0.55 * Math.exp(-zc[2] / 45)} />);
    }
    const lc = toCam(c, [L.x, 4.3, L.z]);
    if (lc[2] > NEAR) {
      const [sx, sy] = proj(lc);
      const r = (F * 0.55) / lc[2];
      const titre = i === 5 ? (random(`lt${Math.floor(f / 3)}`) > 0.7 ? 0.3 : 1) : 1;
      isik.push(<circle key={`l${i}`} cx={sx} cy={sy} r={r * 3.2} fill="url(#fpsHale)" opacity={0.9 * titre * Math.exp(-lc[2] / 55)} />);
      isik.push(<circle key={`lb${i}`} cx={sx} cy={sy} r={Math.max(1.5, r * 0.32)} fill="#ffe2a8" opacity={titre} />);
    }
  }

  // market harabesi (billboard, metre ölçeği)
  const mc = toCam(c, [0, 0, MARKET_Z]);
  let market: React.ReactNode = null;
  if (mc[2] > 1) {
    const [mx, my] = proj(mc);
    const s = F / mc[2];
    const neon = marketFlas * (random(`nf${Math.floor(f / 2)}`) > 0.82 ? 0.25 : 1);
    market = (
      <g transform={`translate(${mx} ${my}) scale(${s})`} opacity={1 - Math.min(0.55, mc[2] / 140)}>
        {/* moloz yığını */}
        <path d="M -4.6 0 L -3.8 -1.2 L -2.6 -1.6 L -1.2 -2.3 L 0.4 -1.9 L 1.8 -2.5 L 3.2 -1.7 L 4.4 -0.9 L 4.8 0 Z" fill="#2a2628" />
        <path d="M -3.2 -1.3 L -2.2 -1.9 L -1.6 -1.4 Z M 1.2 -2.1 L 2.4 -2.6 L 2.6 -2.0 Z M -0.6 -1.9 L 0.3 -2.4 L 0.8 -1.8 Z" fill="#3a3436" />
        {/* yıkık duvar kalıntısı + eğik bina gövdesi */}
        <g transform="rotate(-7 0 -1.6)">
          <path d="M -2.8 -1.6 L -2.8 -5.4 L -1.6 -5.9 L -0.9 -5.2 L 0.4 -6.1 L 1.5 -5.3 L 2.6 -5.6 L 2.7 -1.6 Z" fill="#332d2e" stroke="#151214" strokeWidth={0.06} />
          <path d="M -2.2 -2.0 L -0.6 -2.0 L -0.6 -3.7 L -2.2 -3.7 Z M 0.4 -2.0 L 2.0 -2.0 L 2.0 -3.7 L 0.4 -3.7 Z" fill="#0c0c10" />
          <path d="M -0.4 -1.6 L 0.25 -1.6 L 0.25 -3.3 L -0.4 -3.3 Z" fill="#a8c8e8" opacity={0.12 + 0.18 * neon} />
          {/* devrilmek üzere tabela: tek ayağı kırık, eğik */}
          <g transform="rotate(-14 -2.4 -5.4)">
            <path d="M -2.5 -5.3 L -2.5 -6.0" stroke="#4a4a50" strokeWidth={0.08} />
            <rect x={-2.7} y={-7.1} width={5.0} height={1.15} rx={0.08} fill="#1a1416" stroke="#3a3034" strokeWidth={0.06} />
            <text x={-0.2} y={-6.2} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={0.95} fill="#ff2a2a" opacity={0.25 + 0.75 * neon}>7/24</text>
            <text x={-0.2} y={-6.2} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={0.95} fill="none" stroke="#ff8a8a" strokeWidth={0.03} opacity={0.6 * neon}>7/24</text>
          </g>
        </g>
        <ellipse cx={-0.2} cy={-6.6} rx={3.4} ry={1.6} fill="url(#fpsNeon)" opacity={0.55 * neon} />
      </g>
    );
  }

  // yaratık (billboard; yaratik = [x, z, adımFazı])
  let ya: React.ReactNode = null;
  const yc = toCam(c, [yaratik[0], 0, yaratik[1]]);
  if (yaratikGor > 0.01 && yc[2] > 0.5) {
    const [x, y] = proj(yc);
    const s = F / yc[2];
    ya = <g transform={`translate(${x} ${y}) scale(${s})`} opacity={yaratikGor}><Yaratik ph={yaratik[2]} t={t} egik={egik} seg={seg} agiz={agiz} /></g>;
  }

  return (
    <g>
      {/* gökyüzü şeridi: bulutlu lacivert, ay ışığı */}
      <rect x={-400} y={-600} width={W + 800} height={H + 1200} fill="#0a0f1c" />
      {parcalar.map((p) => p.el)}
      <g style={{ mixBlendMode: "screen" }}>{isik}</g>
      {market}
      {ya}
    </g>
  );
};

/* ------------------------------------------------------------------ yaratık (metre; ayak tabanı = 0, yukarı = -y). Özgün tasarım:
 * 3,5 m, sıska; dizleri GERİYE kırılan bacaklar, boğumlu eklemler; kaburga ve omurga derinin altından belli;
 * fazladan eklemli, yere sarkan kollar, asfaltta sürünen iğne pençeler; omur omur uzun boyun;
 * çatlak kemik beyazı uzun kafa: iki derin göz çukuru + altında küçük siyah göz kümesi; alından çeneye DİKEY YARIK ağız
 * (agiz 0..1 açılır: içi koyu kırmızı, kenarlarında iğne dişler, sarkan salya). */
/** B10 P2: dışa açık. govdeEgil: kalçadan öne eğilme (°, + öne/sağa), uzan: sağ kolun omuzdan dönüşü (°), uzanBoy: kol uzama çarpanı, gozIsik: göz kümesi parlaması 0..1, kafaDon: başın eğimi (°) */
export const Yaratik: React.FC<{ ph: number; t: number; egik?: number; seg?: number; agiz?: number; govdeEgil?: number; uzan?: number; uzanBoy?: number; gozIsik?: number; uzanSol?: number; comel?: number }> = ({ ph, t, egik = 0, seg = 0, agiz = 0, govdeEgil = 0, uzan = 0, uzanBoy = 1, gozIsik = 0, uzanSol = 0, comel = 0 }) => {
  const a = Math.sin(ph), b = Math.cos(ph);
  const sarsil = Math.sin(t * 23) * (Math.sin(t * 1.7) > 0.85 ? 0.08 : 0) + seg * 0.06 * Math.sin(t * 41);
  const DERI = "#24232a", DERI2 = "#3a3842", KENAR = "#c89060", KEMIK = "#d9d2c0";
  const eklem = (x: number, y: number, r: number) => <circle cx={x} cy={y} r={r} fill={DERI2} stroke="#0a090c" strokeWidth={0.015} />;
  const bacak = (s: number) => {
    const k = s * a;
    const kalca: [number, number] = [s * 0.11, -1.8];
    const diz: [number, number] = [s * 0.13 - 0.2 + 0.18 * k, -1.08 + 0.06 * Math.abs(k)];     // diz GERİYE kırık
    const bilek: [number, number] = [s * 0.12 + 0.12 + 0.3 * k, -0.32 - 0.1 * Math.max(0, s * b)];
    const ayak: [number, number] = [bilek[0] + 0.06, -0.02];
    return (
      <g>
        <path d={`M ${kalca[0]} ${kalca[1]} L ${diz[0]} ${diz[1]} L ${bilek[0]} ${bilek[1]} L ${ayak[0]} ${ayak[1]}`} stroke={DERI} strokeWidth={0.07} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {eklem(diz[0], diz[1], 0.05)}
        {eklem(bilek[0], bilek[1], 0.04)}
        {[-1, 0, 1].map((i) => <path key={i} d={`M ${ayak[0]} ${ayak[1]} l ${0.12 + 0.03 * i} ${0.015 * i}`} stroke={DERI} strokeWidth={0.02} strokeLinecap="round" />)}
      </g>
    );
  };
  const kol = (s: number) => {
    const k = -s * a;
    const omuz: [number, number] = [s * 0.21, -2.82];
    const e1: [number, number] = [s * 0.4 + 0.08 * k, -2.25];
    const e2: [number, number] = [s * 0.33 + 0.16 * k, -1.55];       // fazladan eklem
    const bilek: [number, number] = [s * 0.42 + 0.24 * k, -0.85];
    const parmak = [0, 1, 2, 3, 4].map((i) => {
      const ux = s * (-0.05 + i * 0.035), uy = 0.78 - Math.abs(i - 2) * 0.05;
      return `M ${bilek[0]} ${bilek[1]} q ${ux * 0.5} ${uy * 0.5} ${ux} ${uy}`;
    }).join(" ");
    const ua = s > 0 ? uzan : uzanSol;
    return (
      <g transform={ua ? `rotate(${ua} ${omuz[0]} ${omuz[1]}) translate(${omuz[0]} ${omuz[1]}) scale(1 ${s > 0 ? uzanBoy : 1}) translate(${-omuz[0]} ${-omuz[1]})` : undefined}>
        <path d={`M ${omuz[0]} ${omuz[1]} L ${e1[0]} ${e1[1]} L ${e2[0]} ${e2[1]} L ${bilek[0]} ${bilek[1]}`} stroke={DERI} strokeWidth={0.055} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {eklem(e1[0], e1[1], 0.04)}
        {eklem(e2[0], e2[1], 0.035)}
        <path d={parmak} stroke="#121116" strokeWidth={0.022} fill="none" strokeLinecap="round" />
        <path d={parmak} stroke={KEMIK} strokeWidth={0.006} fill="none" strokeLinecap="round" opacity={0.5} />
      </g>
    );
  };
  const ac = Math.max(0, Math.min(2.6, agiz));   // B10 P2: ısırmada 1'in üstü = sonuna kadar açık
  return (
    <g>
      <ellipse cx={0} cy={0} rx={0.7} ry={0.09} fill="#000" opacity={0.5} />
      <g transform={comel ? `scale(${1 + 0.12 * comel} ${1 - 0.42 * comel})` : undefined}>
        {bacak(-1)}
        {bacak(1)}
      </g>
      <g transform={comel ? `translate(0 ${0.76 * comel})` : undefined}>
      <g transform={govdeEgil || comel ? `rotate(${govdeEgil} 0 -1.8) translate(0 -1.8) scale(1 ${1 - 0.12 * comel}) translate(0 1.8)` : undefined}>
      {/* leğen kemiği + sıska gövde, öne kambur */}
      <path d="M -0.17 -1.72 Q 0 -1.62 0.17 -1.72 L 0.13 -1.9 Q 0 -1.84 -0.13 -1.9 Z" fill={DERI2} />
      <path d="M -0.14 -1.86 Q -0.26 -2.35 -0.24 -2.9 Q -0.02 -3.06 0.24 -2.9 Q 0.25 -2.35 0.13 -1.86 Q 0 -1.8 -0.14 -1.86 Z" fill={DERI} stroke="#0a090c" strokeWidth={0.025} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M -0.21 ${-2.3 - i * 0.1} Q 0 ${-2.22 - i * 0.1} 0.2 ${-2.3 - i * 0.1}`} stroke="#6a6470" strokeWidth={0.016} fill="none" />)}
      <path d="M 0 -2.92 L 0 -1.9" stroke="#4a4852" strokeWidth={0.012} strokeDasharray="0.03 0.03" />
      <path d="M -0.12 -2.08 q 0.12 0.05 0.24 0" stroke="#4a4852" strokeWidth={0.012} fill="none" />
      {kol(-1)}
      {kol(1)}
      {/* omur omur boyun */}
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={0.02 + i * 0.03} cy={-2.95 - i * 0.07} r={0.04} fill={DERI2} stroke="#0a090c" strokeWidth={0.01} />)}
      {/* kafa */}
      <g transform={`translate(${0.16 + sarsil + egik * 0.004} -3.5) rotate(${10 + 30 * sarsil + egik}) scale(1.4)`}>
        <path d="M -0.18 0.3 Q -0.26 -0.05 -0.17 -0.38 Q 0 -0.52 0.17 -0.38 Q 0.26 -0.05 0.18 0.3 Q 0 0.44 -0.18 0.3 Z" fill={KEMIK} stroke="#2a2420" strokeWidth={0.02} />
        {/* çatlaklar */}
        <path d="M -0.14 -0.3 l 0.04 0.08 l -0.02 0.07 M 0.15 -0.18 l -0.05 0.06 l 0.02 0.08 M -0.16 0.12 l 0.05 0.03 M 0.12 0.2 l -0.03 0.07" stroke="#6a5a4a" strokeWidth={0.008} fill="none" />
        {/* iki derin göz çukuru + küçük göz kümesi */}
        <ellipse cx={-0.08} cy={-0.16} rx={0.055} ry={0.075} fill="#050405" />
        <ellipse cx={0.08} cy={-0.16} rx={0.055} ry={0.075} fill="#050405" />
        <circle cx={-0.075} cy={-0.15} r={0.007} fill="#ffefe0" />
        <circle cx={0.085} cy={-0.15} r={0.007} fill="#ffefe0" />
        {[[-0.12, -0.04, 0.016], [-0.09, 0.0, 0.012], [0.1, -0.03, 0.014], [0.13, 0.01, 0.011], [-0.13, 0.05, 0.01], [0.12, 0.07, 0.01]].map(([x, y, r], i) => (
          <g key={i}><circle cx={x} cy={y} r={r} fill="#080607" /><circle cx={x + r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#e8dccc" /></g>
        ))}
        {gozIsik > 0.01 ? [[-0.12, -0.04, 0.016], [-0.09, 0.0, 0.012], [0.1, -0.03, 0.014], [0.13, 0.01, 0.011], [-0.13, 0.05, 0.01], [0.12, 0.07, 0.01], [-0.08, -0.16, 0.03], [0.08, -0.16, 0.03]].map(([x, y, r], i) => (
          <g key={`gi${i}`} opacity={gozIsik}><circle cx={x} cy={y} r={r * 2.6} fill="#ffcf60" opacity={0.35} /><circle cx={x} cy={y} r={r * 0.9} fill="#fff0b0" /></g>
        )) : null}
        {/* dikey yarık ağız: alından çeneye; açılınca baklava şeklinde, içi koyu kırmızı, iğne dişler */}
        <path d={`M 0 -0.34 Q ${0.01 + 0.1 * ac} 0 0 0.4 Q ${-0.01 - 0.1 * ac} 0 0 -0.34 Z`} fill="#24060a" stroke="#120304" strokeWidth={0.01} />
        {ac > 0.05 ? <path d={`M 0 -0.2 Q ${0.05 * ac} 0.03 0 0.28 Q ${-0.05 * ac} 0.03 0 -0.2 Z`} fill="#6a0c16" opacity={0.8} /> : null}
        {new Array(12).fill(0).map((_, i) => {
          const y = -0.28 + i * 0.055, gen = Math.sin(((y + 0.34) / 0.74) * Math.PI) * (0.01 + 0.1 * ac);
          return <path key={i} d={`M ${i % 2 ? gen : -gen} ${y} l ${i % 2 ? -0.035 : 0.035} 0.012`} stroke="#f0e8d6" strokeWidth={0.009} strokeLinecap="round" />;
        })}
        {ac > 0.3 ? <path d={`M 0.01 0.38 q 0.01 ${0.12 * ac} -0.005 ${0.22 * ac}`} stroke="#c8d0d8" strokeWidth={0.006} fill="none" opacity={0.7} /> : null}
      </g>
      {/* lamba ışığından kenar parlaması */}
      <path d="M 0.24 -2.9 Q 0.25 -2.35 0.13 -1.86" stroke={KENAR} strokeWidth={0.012} opacity={0.6} fill="none" />
      <path d="M 0.36 -3.75 Q 0.44 -3.55 0.38 -3.25" stroke={KENAR} strokeWidth={0.012} opacity={0.5} fill="none" />
      </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ eller (ekran katmanı; düşünce yere basılı) */
const El: React.FC<{ s: 1 | -1 }> = ({ s }) => {
  // s: -1 sol el (kadraj solu), 1 sağ el; avuç yere basık, parmaklar ileri (yukarı), hafif açık
  const ten = "#f0c8a8", tenK = "#d9a888", oje = "#c4162a";
  const parmaklar = [
    { x: -38, l: 118, a: -14 }, { x: -12, l: 146, a: -4 }, { x: 14, l: 150, a: 3 }, { x: 40, l: 128, a: 10 }, { x: 62, l: 96, a: 20 },
  ];
  return (
    <g transform={`scale(${s} 1)`}>
      <ellipse cx={8} cy={-40} rx={120} ry={95} fill="#000" opacity={0.35} />
      {/* kol: siyah deri ceket kolu */}
      {/* çıplak ön kol (kırmızı mini elbise; kol yok) */}
      <path d="M -96 440 L -66 116 Q 0 84 70 116 L 104 440 Z" fill={ten} stroke={O} strokeWidth={6} />
      <path d="M -40 300 Q -30 200 -40 140" stroke={tenK} strokeWidth={10} fill="none" opacity={0.6} />
      {/* bilek + avuç sırtı */}
      <path d="M -62 118 Q -80 40 -70 -20 Q -40 -70 20 -66 Q 78 -58 86 -10 Q 92 50 66 118 Z" fill={ten} stroke={O} strokeWidth={6} />
      <path d="M -40 -10 Q 0 -30 50 -14" stroke={tenK} strokeWidth={4} fill="none" opacity={0.7} />
      {/* parmaklar: işaret→küçük; başparmak içe */}
      {parmaklar.slice(0, 4).map((p, i) => (
        <g key={i} transform={`translate(${p.x} -52) rotate(${p.a})`}>
          <path d={`M -15 0 L -13 ${-p.l + 14} Q 0 ${-p.l - 6} 13 ${-p.l + 14} L 15 0 Z`} fill={ten} stroke={O} strokeWidth={5.5} strokeLinejoin="round" />
          <path d={`M -9 ${-p.l * 0.45} q 9 -5 18 0 M -9 ${-p.l * 0.75} q 9 -4 18 0`} stroke={tenK} strokeWidth={3} fill="none" />
          <path d={`M -9 ${-p.l + 16} Q 0 ${-p.l - 2} 9 ${-p.l + 16} L 8 ${-p.l + 30} Q 0 ${-p.l + 26} -8 ${-p.l + 30} Z`} fill={oje} stroke={O} strokeWidth={3} />
          <path d={`M -4 ${-p.l + 12} l 2 8`} stroke="#ff8a96" strokeWidth={2.5} />
        </g>
      ))}
      <g transform="translate(-70 0) rotate(-32)">
        <path d={`M -17 0 L -15 -74 Q 0 -90 15 -74 L 17 0 Z`} fill={ten} stroke={O} strokeWidth={5.5} />
        <path d="M -9 -72 Q 0 -86 9 -72 L 8 -60 Q 0 -64 -8 -60 Z" fill={oje} stroke={O} strokeWidth={3} />
      </g>
      {/* sıyrık */}
      <path d="M 30 40 l 24 -8 M 34 52 l 20 -6" stroke="#c0505a" strokeWidth={3} opacity={0.7} />
    </g>
  );
};

/* ------------------------------------------------------------------ bacaklar (oturarak geri itme; ekran katmanı) */
const Bacak: React.FC<{ s: 1 | -1; buk: number }> = ({ s, buk }) => {
  // Oturan kadının gözünden kendi bacağı (kamera ~20° aşağı): kalça altta geniş, uyluk dolgun, diz kapağı belirgin, baldır incelir;
  // bacaklar korkuyla hafif açık (ayaklar dizlerden dışarıda). Uçta iri beyaz spor ayakkabı (taban kenarı ve burnu görünür).
  const b = Math.min(0.6, buk);
  const ten = "#efc6a4", tenK = "#c99878", isik = "#ffe0c6";
  const X = (v: number) => s * v;
  const hy = 2150, ky = 1600 - 250 * b, ay = 1235 + 170 * b;
  const kx = 205 + 10 * b, ax = 250 - 35 * b;
  const d = `M ${X(560)} ${hy} C ${X(520)} 1950 ${X(kx + 140)} ${ky + 180} ${X(kx + 105)} ${ky + 20}
    C ${X(kx + 98)} ${ky - 25} ${X(kx + 88)} ${ky - 50} ${X(kx + 70)} ${ky - 80}
    C ${X(ax + 64)} ${(ky + ay) / 2} ${X(ax + 50)} ${ay + 60} ${X(ax + 46)} ${ay + 12}
    L ${X(ax - 44)} ${ay + 12}
    C ${X(ax - 48)} ${ay + 80} ${X(kx - 64)} ${(ky + ay) / 2 + 60} ${X(kx - 80)} ${ky - 50}
    C ${X(kx - 98)} ${ky - 10} ${X(kx - 106)} ${ky + 30} ${X(kx - 104)} ${ky + 80}
    C ${X(kx - 112)} ${ky + 260} ${X(40)} 1980 ${X(-20)} ${hy} Z`;
  return (
    <g>
      <path d={d} fill={ten} stroke={O} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${X(40)} ${hy - 60} C ${X(kx - 92)} ${ky + 240} ${X(kx - 92)} ${ky + 110} ${X(kx - 94)} ${ky + 50}`} stroke={tenK} strokeWidth={30} fill="none" opacity={0.3} strokeLinecap="round" />
      {/* diz kapağı: yarım ay gölge + parlama */}
      <path d={`M ${X(kx - 52)} ${ky - 6} Q ${X(kx)} ${ky + 40} ${X(kx + 52)} ${ky - 6}`} stroke={tenK} strokeWidth={6} fill="none" />
      <ellipse cx={X(kx + 6)} cy={ky - 22} rx={38} ry={20} fill={isik} opacity={0.45} />
      <path d={`M ${X(400)} ${hy - 80} C ${X(kx + 150)} ${ky + 250} ${X(kx + 104)} ${ky + 90} ${X(kx + 76)} ${ky - 30}`} stroke={isik} strokeWidth={22} fill="none" opacity={0.28} strokeLinecap="round" />
      {/* beyaz spor ayakkabı (kendi ayağı, arkadan-üstten): dil ve bağcık bileğe yakın, burun ileride; korkuyla dışa açık */}
      <path d={`M ${X(ax - 50)} ${ay + 40} Q ${X(ax)} ${ay + 58} ${X(ax + 52)} ${ay + 40} L ${X(ax + 48)} ${ay - 6} Q ${X(ax)} ${ay + 8} ${X(ax - 46)} ${ay - 6} Z`} fill="#f2f2f0" stroke={O} strokeWidth={5} />
      {[0, 1, 2].map((i) => <path key={`c${i}`} d={`M ${X(ax - 30 + i * 30)} ${ay - 2} L ${X(ax - 30 + i * 30)} ${ay + 44}`} stroke="#c8c8ce" strokeWidth={4} />)}
      <g transform={`translate(${X(ax)} ${ay + 8}) rotate(${s * 22})`}>
        <path d="M -62 26 Q -70 -60 -54 -150 Q -32 -206 0 -210 Q 32 -206 54 -150 Q 70 -60 62 26 Q 0 46 -62 26 Z" fill="#f6f6f4" stroke={O} strokeWidth={6} />
        <path d="M -62 20 Q -72 -60 -56 -150 M 62 20 Q 72 -60 56 -150" stroke="#5a5a62" strokeWidth={10} fill="none" />
        <path d="M -48 -160 Q 0 -214 48 -160 Q 0 -180 -48 -160 Z" fill="#e2e2e8" stroke={O} strokeWidth={4} />
        <path d="M -34 14 Q 0 -4 34 14 L 30 -44 Q 0 -60 -30 -44 Z" fill="#ececf0" stroke={O} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M -30 ${-62 - i * 20} L 30 ${-62 - i * 20}`} stroke="#8a8a92" strokeWidth={6} strokeLinecap="round" />)}
        <path d="M -60 -20 Q -66 -90 -40 -130" stroke="#c4162a" strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
const Etek: React.FC<{ sal: number }> = ({ sal }) => (
  // kırmızı mini etek (kendi gözünden): uylukların üst kısmını örten geniş bant; kenarı hafif dalgalı, kıvrımlı
  <g>
    <path d={`M -80 1920 L -80 ${1690 + sal} Q 160 ${1640 - sal} 330 ${1668 + sal} Q 540 ${1700 - sal} 750 ${1668 + sal} Q 920 ${1640 - sal} 1160 ${1690 + sal} L 1160 1920 Z`} fill="#c4162a" stroke={O} strokeWidth={8} />
    <path d={`M -80 ${1700 + sal} Q 160 ${1652 - sal} 330 ${1680 + sal} Q 540 ${1712 - sal} 750 ${1680 + sal} Q 920 ${1652 - sal} 1160 ${1700 + sal}`} stroke="#ff5a66" strokeWidth={6} fill="none" opacity={0.5} />
    <path d="M 150 1680 q 40 90 10 240 M 330 1690 q 30 100 0 230 M 540 1715 q 0 100 -10 205 M 750 1690 q -30 100 0 230 M 930 1680 q -40 90 -10 240" stroke="#7a0a18" strokeWidth={8} fill="none" opacity={0.6} />
  </g>
);

/* ------------------------------------------------------------------ saç: baş hızla dönerken kadrajı süpüren tutamlar (v: -1..1 geçiş) */
const Sac: React.FC<{ v: number }> = ({ v }) => {
  if (Math.abs(v) > 1.3) return null;
  const op = Math.max(0, 1 - Math.abs(v) * 0.85);
  return (
    <g style={{ filter: "blur(3px)" }} opacity={0.75 * op}>
      {new Array(9).fill(0).map((_, i) => {
        const x = 540 + v * 760 + (i - 4) * 34 + 22 * Math.sin(i * 2.1);
        const egri = 120 * Math.sin(i * 1.3 + v * 3);
        return <path key={i} d={`M ${x - 40} -100 C ${x + egri} 400 ${x - egri} 1000 ${x + 30} ${1500 + 300 * Math.sin(i)}`} stroke={i % 3 ? "#2a1a14" : "#4a3222"} strokeWidth={8 + (i % 4) * 7} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ B8 (yeni) P4: DEPO (Ece'nin gözünden)
 * Tezgâhın arkasındaki dar koridor (x -0.9..0.9, z 0..6); sol duvarda depo kapısı (z 3.0..3.9, açık).
 * Depo odası (x -5.5..-0.9, z 1..6): metal raflar, koliler, eski radyo, sallanan çıplak ampul.
 * Yaratık depo ortasında, SIRTI kapıya dönük, dizlerine abanmış twerk atıyor (twerk 0..1 şiddet). */
const SahneDepo: React.FC<{ c: Cam; t: number; f: number; twerk: number; radyo: number; y: Prm; kacis?: boolean; ara?: React.ReactNode; koli?: number; siluet?: KF; aslan?: number[]; karanlik?: boolean; kapi?: number; ordu?: Prm }> = ({ c, t, f, twerk, radyo, y, kacis, ara, koli, siluet, aslan, karanlik, kapi, ordu }) => {
  const el: React.ReactNode[] = [];
  const q = (pts: V3[], renk: string, key: string, op = 1) => {
    const p = poly(c, pts);
    if (p) el.push(<path key={key} d={p.d} fill={renk} opacity={op} />);
  };
  // depo odası (önce: kapı boşluğundan görünür)
  const bx0 = -5.5, bx1 = -0.9, bz0 = 1.0, bz1 = 6.0, bh = 3.2;
  q([[bx0, 0, bz0], [bx1, 0, bz0], [bx1, 0, bz1], [bx0, 0, bz1]], "#4a3e32", "df");
  q([[bx0, 0, bz0], [bx0, 0, bz1], [bx0, bh, bz1], [bx0, bh, bz0]], "#5a4c3c", "dw1");
  q([[bx0, 0, bz0], [bx1, 0, bz0], [bx1, bh, bz0], [bx0, bh, bz0]], "#54473a", "dw2");
  q([[bx0, 0, bz1], [bx1, 0, bz1], [bx1, bh, bz1], [bx0, bh, bz1]], "#54473a", "dw3");
  q([[bx0, bh, bz0], [bx1, bh, bz0], [bx1, bh, bz1], [bx0, bh, bz1]], "#2e2620", "dc");
  // arka duvarda metal raflar + koliler
  for (let k = 0; k < 4; k++) {
    const y = 0.35 + k * 0.62;
    q([[bx0 + 0.02, y, 1.4], [bx0 + 0.02, y, 5.6], [bx0 + 0.5, y, 5.6], [bx0 + 0.5, y, 1.4]], "#7a7e84", `rf${k}`);
    for (let i = 0; i < 7; i++) {
      const z0 = 1.5 + i * 0.58, w = 0.42 + 0.1 * random(`kw${k}${i}`), h = 0.3 + 0.2 * random(`kh${k}${i}`);
      if (random(`kv${k}${i}`) > 0.2) q([[bx0 + 0.05, y, z0], [bx0 + 0.05, y, z0 + w], [bx0 + 0.05, y + h, z0 + w], [bx0 + 0.05, y + h, z0]], ["#b8895a", "#a87a4c", "#c89a6a"][i % 3], `kl${k}${i}`);
    }
  }
  // eski radyo (raf 2'de), ritimle titreyen ışığı
  q([[bx0 + 0.06, 1.6, 2.2], [bx0 + 0.06, 1.6, 2.75], [bx0 + 0.06, 1.95, 2.75], [bx0 + 0.06, 1.95, 2.2]], "#3a2a22", "rd");
  q([[bx0 + 0.07, 1.66, 2.25], [bx0 + 0.07, 1.66, 2.45], [bx0 + 0.07, 1.89, 2.45], [bx0 + 0.07, 1.89, 2.25]], "#1a1412", "rdh");
  q([[bx0 + 0.07, 1.8, 2.52], [bx0 + 0.07, 1.8, 2.7], [bx0 + 0.07, 1.88, 2.7], [bx0 + 0.07, 1.88, 2.52]], radyo > 0.5 && (f % 8) < 4 ? "#ffd060" : "#6a5030", "rdi");
  // koridor (sonra: depoyu kapı boşluğu dışında örter)
  const kx0 = -0.9, kx1 = 0.9, kh = 2.6;
  q([[kx0, 0, -1], [kx1, 0, -1], [kx1, 0, 7], [kx0, 0, 7]], "#5e5e5a", "kf");
  for (let z = -1; z < 7; z += 0.6) q([[kx0, 0.002, z], [kx1, 0.002, z], [kx1, 0.002, z + 0.02], [kx0, 0.002, z + 0.02]], "#4a4a46", `kfz${z}`);
  q([[kx0, kh, -1], [kx1, kh, -1], [kx1, kh, 7], [kx0, kh, 7]], "#6e726e", "kc");
  q([[-0.2, kh - 0.01, 0.5], [0.2, kh - 0.01, 0.5], [0.2, kh - 0.01, 2.5], [-0.2, kh - 0.01, 2.5]], "#c8d0c8", "kl");
  q([[kx1, 0, -1], [kx1, 0, 7], [kx1, kh, 7], [kx1, kh, -1]], "#6a6e6a", "kw");
  q([[kx0, 0, 7], [kx1, 0, 7], [kx1, kh, 7], [kx0, kh, 7]], "#5a5e5a", "kend");
  q([[kx0, 0, -1], [kx0, 0, 3.0], [kx0, kh, 3.0], [kx0, kh, -1]], "#727672", "kl1");
  q([[kx0, 0, 3.9], [kx0, 0, 7], [kx0, kh, 7], [kx0, kh, 3.9]], "#727672", "kl2");
  q([[kx0, 2.1, 3.0], [kx0, 2.1, 3.9], [kx0, kh, 3.9], [kx0, kh, 3.0]], "#727672", "kl3");
  // kapı kasası + içeri açılmış kanat (menteşe z 3.9 tarafında)
  q([[kx0 + 0.005, 0, 2.94], [kx0 + 0.005, 0, 3.0], [kx0 + 0.005, 2.16, 3.0], [kx0 + 0.005, 2.16, 2.94]], "#5a6066", "kk1");
  q([[kx0 + 0.005, 0, 3.9], [kx0 + 0.005, 0, 3.96], [kx0 + 0.005, 2.16, 3.96], [kx0 + 0.005, 2.16, 3.9]], "#5a6066", "kk2");
  q([[kx0 + 0.005, 2.1, 2.94], [kx0 + 0.005, 2.1, 3.96], [kx0 + 0.005, 2.16, 3.96], [kx0 + 0.005, 2.16, 2.94]], "#5a6066", "kk3");
  {
    // B14: kapı açısı (0 kapalı, duvar düzleminde .. 1 içeri ~70° açık); verilmezse eski sabit açık kanat
    const th = (kapi === undefined ? 1 : kapi) * 1.23;
    const ex = kx0 - 0.9 * Math.sin(th), ez = 3.9 - 0.9 * Math.cos(th);
    q([[kx0, 0, 3.9], [ex, 0, ez], [ex, 2.1, ez], [kx0, 2.1, 3.9]], "#4a5056", "kanat");
    if (kapi !== undefined && kapi < 0.98) {
      const hx = kx0 + (ex - kx0) * 0.86 + 0.03, hz = 3.9 + (ez - 3.9) * 0.86;
      q([[hx, 0.98, hz], [hx, 0.98, hz + 0.14], [hx, 1.02, hz + 0.14], [hx, 1.02, hz]], "#c8ccd0", "kanat");
      q([[kx0 + (ex - kx0) * 0.3 + 0.01, 1.45, 3.9 + (ez - 3.9) * 0.3], [kx0 + (ex - kx0) * 0.7 + 0.01, 1.45, 3.9 + (ez - 3.9) * 0.7], [kx0 + (ex - kx0) * 0.7 + 0.01, 1.62, 3.9 + (ez - 3.9) * 0.7], [kx0 + (ex - kx0) * 0.3 + 0.01, 1.62, 3.9 + (ez - 3.9) * 0.3]], "#e8e4d8", "kanat");
    }
  }
  // sallanan ampul + ışık konisi (depo)
  const sal = 0.18 * Math.sin(t * 2.2);
  const amp = toCam(c, [-3.2 + sal, 2.55, 3.45]);
  const isik: React.ReactNode[] = [];
  if (amp[2] > NEAR && !karanlik) {
    const [ax, ay] = proj(amp);
    const r = F / amp[2];
    const ust = toCam(c, [-3.2, bh, 3.45]);
    if (ust[2] > NEAR) { const [ux, uy] = proj(ust); isik.push(<path key="tel" d={`M ${ux} ${uy} L ${ax} ${ay}`} stroke="#1a1410" strokeWidth={Math.max(1, r * 0.01)} />); }
    isik.push(<circle key="ah" cx={ax} cy={ay} r={r * 1.4} fill="url(#fpsHale)" opacity={0.85} />);
    isik.push(<circle key="ab" cx={ax} cy={ay} r={Math.max(2, r * 0.06)} fill="#fff4c8" />);
    const zemin = toCam(c, [-3.2 + sal * 1.5, 0, 3.45]);
    if (zemin[2] > NEAR) { const [zx, zy] = proj(zemin); isik.push(<ellipse key="az" cx={zx} cy={zy} rx={(F * 1.6) / zemin[2]} ry={(F * 0.5) / zemin[2]} fill="url(#fpsHavuz)" opacity={0.9} />); }
  }
  // yaratık: depo ortasında, sırtı kapıya (+x yönüne) dönük
  let ya: React.ReactNode = null;
  const [yx, yz, yph] = kf(y.yer, t, [-3.3, 3.15, 0]);
  const yc = toCam(c, [yx, 0, yz]);
  if (yc[2] > 0.3) {
    const [x, yy] = proj(yc);
    const s = F / yc[2];
    const on = kf1(y.on, t, 0) > 0.5;
    const boy = kf1(y.boy, t, 1);   // koşarken kapıdan geçmek için eğilip çömelir (dikey basılır)
    ya = <g transform={`translate(${x} ${yy}) scale(${s} ${s * (on ? boy : 1)})`}>{on
      ? <Yaratik ph={yph} t={t} agiz={kf1(y.agiz, t, 0)} egik={0} seg={kf1(y.seg, t, 0)} />
      : <YaratikTwerk t={t} v={twerk} g={kf1(y.bak, t, 0)} d={kf1(y.dogrul, t, 0)} o={kf1(y.oksur, t, 0)} />}</g>;
  }
  // B9: koridorun ucu (z -1) kapı boşluklu duvar; ardında aydınlık market; kanat koridora açık (ARKA yüzü görünür)
  const mk: React.ReactNode[] = [];
  if (kacis) {
    const m = (pts: V3[], renk: string, key: string, op = 1) => {
      const pp = poly(c, pts);
      if (pp) mk.push(<path key={key} d={pp.d} fill={renk} opacity={op} />);
    };
    const mz0 = -1, mz1 = -9.5, mx = 4.2, mh = 3.0;
    const yazi = (x: number, yy: number, z: number, boy: number, metin: string, renk: string, key: string, kalin = 900) => {
      const g = toCam(c, [x, yy, z]);
      if (g[2] < NEAR + 0.2) return;
      const [gx, gy] = proj(g);
      const sz = (F * boy) / g[2];
      if (sz < 2.5) return;
      mk.push(<text key={key} x={gx} y={gy + sz * 0.36} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={kalin} fontSize={sz} fill={renk}>{metin}</text>);
    };
    // tavan (karo ızgarası), arka duvar, yan duvarlar, zemin (karolar)
    m([[-mx, mh, mz0], [mx, mh, mz0], [mx, mh, mz1], [-mx, mh, mz1]], "#c4c9c0", "mc");
    for (let z = mz0; z > mz1; z -= 0.6) m([[-mx, mh - 0.002, z], [mx, mh - 0.002, z], [mx, mh - 0.002, z - 0.015], [-mx, mh - 0.002, z - 0.015]], "#a8ada4", `mcz${z}`);
    for (let x = -mx; x <= mx; x += 0.6) m([[x, mh - 0.002, mz0], [x + 0.015, mh - 0.002, mz0], [x + 0.015, mh - 0.002, mz1], [x, mh - 0.002, mz1]], "#a8ada4", `mcx${x}`);
    m([[-mx, 0, mz1], [mx, 0, mz1], [mx, mh, mz1], [-mx, mh, mz1]], "#9aa8a0", "mb");
    m([[-mx, 0, mz0], [-mx, 0, mz1], [-mx, mh, mz1], [-mx, mh, mz0]], "#b4bcb2", "mwl");
    m([[mx, 0, mz0], [mx, 0, mz1], [mx, mh, mz1], [mx, mh, mz0]], "#b4bcb2", "mwr");
    m([[-mx, 0, mz0], [mx, 0, mz0], [mx, 0, mz1], [-mx, 0, mz1]], "#cdd1c4", "mf");
    for (let z = mz0; z > mz1; z -= 0.6) m([[-mx, 0.001, z], [mx, 0.001, z], [mx, 0.001, z - 0.02], [-mx, 0.001, z - 0.02]], "#aeb2a5", `mfz${z}`);
    for (let x = -mx; x <= mx; x += 0.6) m([[x, 0.001, mz0], [x + 0.02, 0.001, mz0], [x + 0.02, 0.001, mz1], [x, 0.001, mz1]], "#aeb2a5", `mfx${x}`);
    // arka duvar: camlı içecek dolapları (soğuk iç ışık, raflarda şişeler), üstte "SOĞUK İÇECEK" bandı
    m([[-3.6, 2.2, mz1 + 0.02], [3.6, 2.2, mz1 + 0.02], [3.6, 2.55, mz1 + 0.02], [-3.6, 2.55, mz1 + 0.02]], "#1f5fae", "dbn");
    yazi(0, 2.375, mz1 + 0.03, 0.2, "SOĞUK İÇECEK", "#eaf4ff", "dbt");
    for (let i = 0; i < 6; i++) {
      const x0 = -3.6 + i * 1.2, zz = mz1 + 0.03;
      m([[x0, 0.05, zz], [x0 + 1.2, 0.05, zz], [x0 + 1.2, 2.18, zz], [x0, 2.18, zz]], "#5a6066", `dk${i}`);
      m([[x0 + 0.06, 0.12, zz + 0.001], [x0 + 1.14, 0.12, zz + 0.001], [x0 + 1.14, 2.1, zz + 0.001], [x0 + 0.06, 2.1, zz + 0.001]], "#d6eef8", `dc${i}`);
      for (let r = 0; r < 4; r++) {
        const yy = 0.2 + r * 0.48;
        m([[x0 + 0.06, yy, zz + 0.002], [x0 + 1.14, yy, zz + 0.002], [x0 + 1.14, yy + 0.02, zz + 0.002], [x0 + 0.06, yy + 0.02, zz + 0.002]], "#8a98a0", `dr${i}${r}`);
        for (let j = 0; j < 9; j++) {
          const bx = x0 + 0.1 + j * 0.115, bh = 0.24 + 0.08 * random(`db${i}${r}${j}`);
          const rk = ["#c8281e", "#2a8a3a", "#f2a020", "#3a5ac8", "#7a2a8a", "#e8e0d0"][(i + r * 2 + j) % 6];
          m([[bx, yy + 0.02, zz + 0.003], [bx + 0.08, yy + 0.02, zz + 0.003], [bx + 0.08, yy + bh * 0.72, zz + 0.003], [bx + 0.055, yy + bh, zz + 0.003], [bx + 0.025, yy + bh, zz + 0.003], [bx, yy + bh * 0.72, zz + 0.003]], rk, `ds${i}${r}${j}`);
        }
      }
      m([[x0 + 1.05, 0.9, zz + 0.004], [x0 + 1.09, 0.9, zz + 0.004], [x0 + 1.09, 1.45, zz + 0.004], [x0 + 1.05, 1.45, zz + 0.004]], "#c8ccd0", `dh${i}`);
      m([[x0 + 0.12, 0.3, zz + 0.005], [x0 + 0.28, 0.3, zz + 0.005], [x0 + 0.6, 2.0, zz + 0.005], [x0 + 0.44, 2.0, zz + 0.005]], "#ffffff", `dy${i}`, 0.22);
    }
    // köşede güvenlik aynası + tavanda kamera kubbesi
    { const g = toCam(c, [-3.5, 2.5, mz1 + 0.3]); if (g[2] > NEAR) { const [gx, gy] = proj(g); const r = (F * 0.3) / g[2]; mk.push(<g key="ayna"><circle cx={gx} cy={gy} r={r} fill="#9ab0bc" stroke="#2a2e32" strokeWidth={r * 0.12} /><ellipse cx={gx - r * 0.3} cy={gy - r * 0.3} rx={r * 0.35} ry={r * 0.2} fill="#fff" opacity={0.5} /></g>); } }
    { const g = toCam(c, [0.6, mh - 0.05, -5.2]); if (g[2] > NEAR) { const [gx, gy] = proj(g); const r = (F * 0.09) / g[2]; mk.push(<g key="kam"><path d={`M ${gx - r} ${gy} A ${r} ${r} 0 0 0 ${gx + r} ${gy} Z`} fill="#1a1c20" /><circle cx={gx + r * 0.2} cy={gy + r * 0.4} r={r * 0.15} fill="#ff3020" /></g>); } }
    // floresan şeritler + zemindeki yansımaları
    for (const fx of [-1.6, 1.6]) for (let z = -2; z > -9; z -= 2.2) {
      m([[fx - 0.14, mh - 0.01, z], [fx + 0.14, mh - 0.01, z], [fx + 0.14, mh - 0.01, z - 1.4], [fx - 0.14, mh - 0.01, z - 1.4]], "#8a908a", `flk${fx}${z}`);
      m([[fx - 0.1, mh - 0.012, z - 0.04], [fx + 0.1, mh - 0.012, z - 0.04], [fx + 0.1, mh - 0.012, z - 1.36], [fx - 0.1, mh - 0.012, z - 1.36]], "#f6fbf0", `fl${fx}${z}`);
      m([[fx * 0.55 - 0.1, 0.002, z + 0.3], [fx * 0.55 + 0.1, 0.002, z + 0.3], [fx * 0.55 + 0.16, 0.002, z - 1.6], [fx * 0.55 - 0.16, 0.002, z - 1.6]], "#ffffff", `fy${fx}${z}`, 0.18);
    }
    // B9 P2: dişi aslan, reyonların ucundaki ara koridordan (içecek dolaplarının önünden) geçer; reyonlar sonra çizilir → raf arkasında kalan kısım örtülür
    if (aslan && aslan[5] > 0.01) {
      const [ax, az, afaz, ahiz, abak] = aslan;
      const g = toCam(c, [ax, 0, az]), g2 = toCam(c, [ax + 0.1, 0, az]);
      if (g[2] > NEAR + 0.5) {
        const [gx, gy] = proj(g), sol = proj(g2)[0] < gx;   // dünya +x ekranda sola düşüyorsa aynala (aslan +x'e yürür)
        const sk = (F * 0.01) / g[2];
        const yon = (aslan[6] ?? 1) * (sol ? -1 : 1);
        const goz = aslanGoz(afaz, ahiz);
        mk.push(
          <g key="aslan" opacity={aslan[5]}>
            <ellipse cx={gx} cy={gy + sk * 2} rx={sk * 95} ry={sk * 9} fill="#20262a" opacity={0.35} />
            <g transform={`translate(${gx} ${gy}) scale(${sk * yon} ${sk})`} style={{ filter: `drop-shadow(0 0 ${(sk * 2.2).toFixed(1)}px rgba(225,240,255,0.85)) brightness(0.86) saturate(0.85)` }}>
              <Aslan faz={afaz} hiz={ahiz} bak={abak} uid="fpsAs" kuyrukT={t} />
            </g>
            {abak > 0.3 ? goz.map(([ex, ey], i) => (
              <circle key={i} cx={gx + ex * sk * yon} cy={gy + ey * sk} r={sk * 4.5} fill="#c8ff9a" opacity={(abak - 0.3) * 0.9 * (0.85 + 0.15 * Math.sin(t * 11 + i))} style={{ mixBlendMode: "screen" }} />
            )) : null}
          </g>,
        );
      }
    }
    // reyonlar: ürün biçimleri (şişe, kutu, teneke, paket), etiket bantları, raf önü fiyat şeritleri
    const RENK = ["#d8402e", "#2f6fd0", "#e8a628", "#2f9e5a", "#e86a9a", "#f2f0e6", "#7a4ad0", "#e85a1a", "#1a8a8a", "#8a5a2a"];
    const REYON: [string, string][] = [["ATIŞTIRMALIK", "#d8402e"], ["TEMİZLİK", "#2f6fd0"]];
    for (const sd of [-1, 1]) {
      const xi = sd * 1.35, xo = sd * 2.0, za = -2.2, zb = -8.2, rh = 1.85, ic = -sd * 0.02;
      m([[xi, 0, za], [xi, 0, zb], [xi, rh, zb], [xi, rh, za]], "#7e848a", `ry${sd}`);
      m([[xi + ic * 0.5, 0, za], [xi + ic * 0.5, 0, zb], [xi + ic * 0.5, 0.11, zb], [xi + ic * 0.5, 0.11, za]], "#4a5056", `rtb${sd}`);
      for (let k = 0; k < 4; k++) {
        const yy = 0.12 + k * 0.45;
        for (let i = 0; i < 18; i++) {
          const n = random(`mp${sd}${k}${i}`), tur = Math.floor(n * 4);
          const z0 = za - 0.08 - i * 0.33, w = 0.26 + 0.05 * random(`mw${sd}${k}${i}`);
          const rk = RENK[(i * 3 + k * 7 + (sd > 0 ? 4 : 0)) % RENK.length];
          const X = xi + ic, b0 = yy + 0.03;
          const P = (zz: number, hh: number): V3 => [X, b0 + hh, zz];
          let sek: V3[];
          if (tur === 0) { // şişe
            const h = 0.34;
            sek = [P(z0, 0), P(z0 - w * 0.7, 0), P(z0 - w * 0.7, h * 0.62), P(z0 - w * 0.45, h * 0.8), P(z0 - w * 0.45, h), P(z0 - w * 0.25, h), P(z0 - w * 0.25, h * 0.8), P(z0, h * 0.62)];
          } else if (tur === 1) { // teneke (kısa, ikili sıra)
            const h = 0.16;
            sek = [P(z0, 0), P(z0 - w, 0), P(z0 - w, h), P(z0, h)];
            m([P(z0 - w * 0.05, h + 0.005), P(z0 - w * 0.95, h + 0.005), P(z0 - w * 0.95, h * 2), P(z0 - w * 0.05, h * 2)], rk, `mt2${sd}${k}${i}`);
          } else if (tur === 2) { // kutu
            const h = 0.3 + 0.06 * random(`mh${sd}${k}${i}`);
            sek = [P(z0, 0), P(z0 - w, 0), P(z0 - w, h), P(z0, h)];
          } else { // paket (cips): şişkin, tırtıklı üst
            const h = 0.3;
            sek = [P(z0 - 0.01, 0), P(z0 - w + 0.01, 0), P(z0 - w, h * 0.5), P(z0 - w + 0.01, h * 0.92), P(z0 - w * 0.75, h), P(z0 - w * 0.5, h * 0.93), P(z0 - w * 0.25, h), P(z0 - 0.01, h * 0.92), P(z0, h * 0.5)];
          }
          m(sek, rk, `mp${sd}${k}${i}`);
          // etiket bandı + parlama
          const eh = tur === 0 ? [0.1, 0.2] : tur === 1 ? [0.05, 0.11] : [0.1, 0.19];
          const ew = tur === 0 ? 0.7 : 1;
          m([P(z0 - w * 0.08, eh[0]), P(z0 - w * ew + w * 0.08, eh[0]), P(z0 - w * ew + w * 0.08, eh[1]), P(z0 - w * 0.08, eh[1])], tur === 3 ? "#ffe060" : "#f4f0e4", `me${sd}${k}${i}`, 0.9);
          m([P(z0 - w * 0.12, 0.02), P(z0 - w * 0.2, 0.02), P(z0 - w * 0.2, 0.26), P(z0 - w * 0.12, 0.26)], "#ffffff", `mg${sd}${k}${i}`, tur === 0 ? 0.35 : 0);
        }
        // raf tablası + fiyat şeridi + etiketler
        m([[xi, yy, za], [xi, yy, zb], [xi + ic * 3, yy + 0.03, zb], [xi + ic * 3, yy + 0.03, za]], "#c8ccd0", `rr${sd}${k}`);
        m([[xi + ic * 3, yy - 0.03, za], [xi + ic * 3, yy - 0.03, zb], [xi + ic * 3, yy + 0.03, zb], [xi + ic * 3, yy + 0.03, za]], "#e8eaec", `rf${sd}${k}`);
        for (let i = 0; i < 9; i++) {
          const zz = za - 0.2 - i * 0.66;
          m([[xi + ic * 3.2, yy - 0.025, zz], [xi + ic * 3.2, yy - 0.025, zz - 0.12], [xi + ic * 3.2, yy + 0.025, zz - 0.12], [xi + ic * 3.2, yy + 0.025, zz]], i % 4 === 1 ? "#e8281e" : "#ffd820", `pt${sd}${k}${i}`);
        }
      }
      m([[xi, rh, za], [xo, rh, za], [xo, rh, zb], [xi, rh, zb]], "#6e747a", `rt${sd}`);
      // reyon başı: indirim standı (karton piramit + kırmızı afiş)
      m([[xi, 0, za], [xo, 0, za], [xo, rh, za], [xi, rh, za]], "#9aa0a6", `re${sd}`);
      for (let r = 0; r < 3; r++) for (let j = 0; j < 3 - r; j++) {
        const x0 = xi + sd * (0.06 + j * 0.2 + r * 0.1), y0 = r * 0.2;
        m([[x0, y0, za + 0.3], [x0 + sd * 0.19, y0, za + 0.3], [x0 + sd * 0.19, y0 + 0.19, za + 0.3], [x0, y0 + 0.19, za + 0.3]], RENK[(r * 3 + j + (sd > 0 ? 2 : 0)) % RENK.length], `pk${sd}${r}${j}`);
        m([[x0 + sd * 0.04, y0 + 0.07, za + 0.301], [x0 + sd * 0.15, y0 + 0.07, za + 0.301], [x0 + sd * 0.15, y0 + 0.12, za + 0.301], [x0 + sd * 0.04, y0 + 0.12, za + 0.301]], "#f4f0e4", `pke${sd}${r}${j}`);
      }
      m([[xi + sd * 0.05, 1.15, za + 0.01], [xo - sd * 0.05, 1.15, za + 0.01], [xo - sd * 0.05, 1.6, za + 0.01], [xi + sd * 0.05, 1.6, za + 0.01]], "#e8281e", `rs${sd}`);
      yazi((xi + xo) / 2, 1.45, za + 0.012, 0.11, "İNDİRİM", "#fff4d0", `rst${sd}`);
      yazi((xi + xo) / 2, 1.27, za + 0.012, 0.13, "%20", "#ffe060", `rsp${sd}`);
      // tavandan sarkan reyon tabelası (iki tel)
      const [ad, rk] = REYON[sd < 0 ? 0 : 1];
      const tz = -4.6, tx = sd * 1.67;
      for (const ox of [-0.3, 0.3]) m([[tx + ox, 2.62, tz], [tx + ox + 0.01, 2.62, tz], [tx + ox + 0.01, mh, tz], [tx + ox, mh, tz]], "#5a5e62", `tt${sd}${ox}`);
      m([[tx - 0.42, 2.38, tz], [tx + 0.42, 2.38, tz], [tx + 0.42, 2.62, tz], [tx - 0.42, 2.62, tz]], rk, `tb${sd}`);
      yazi(tx, 2.5, tz + 0.005, 0.1, ad, "#ffffff", `tbt${sd}`);
    }
  }
  // B9: kutu (koli): merkez, yarı boyutlar, yaw (y ekseni) + devrilme (z ekseni) açıları; arka yüzler ayıklanır
  const kutu = (m0: V3, h: V3, ryD: number, rzD: number, renkI: number, key: string) => {
    const A = (rzD * Math.PI) / 180, B = (ryD * Math.PI) / 180;
    const R = (v: V3): V3 => {
      const x1 = v[0] * Math.cos(A) - v[1] * Math.sin(A), y1 = v[0] * Math.sin(A) + v[1] * Math.cos(A);
      return [x1 * Math.cos(B) + v[2] * Math.sin(B), y1, -x1 * Math.sin(B) + v[2] * Math.cos(B)];
    };
    const W3 = (v: V3): V3 => { const r = R(v); return [m0[0] + r[0], m0[1] + r[1], m0[2] + r[2]]; };
    const [hx, hy, hz] = h;
    const ton = [["#b8895a", "#9a6e42", "#d4a874"], ["#a87a4c", "#8e663e", "#c89a6a"], ["#c89a6a", "#a87c50", "#dcb080"]][renkI % 3];
    const yuz: [V3, V3[], string][] = [
      [[1, 0, 0], [[hx, -hy, -hz], [hx, -hy, hz], [hx, hy, hz], [hx, hy, -hz]], ton[1]],
      [[-1, 0, 0], [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]], ton[0]],
      [[0, 1, 0], [[-hx, hy, -hz], [hx, hy, -hz], [hx, hy, hz], [-hx, hy, hz]], ton[2]],
      [[0, -1, 0], [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]], "#6a4a2a"],
      [[0, 0, 1], [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]], ton[1]],
      [[0, 0, -1], [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz]], ton[0]],
    ];
    for (const [i, [n, pts, renk]] of yuz.entries()) {
      const nw = R(n), mm = W3([n[0] * hx, n[1] * hy, n[2] * hz]);
      if (nw[0] * (c.x - mm[0]) + nw[1] * (c.y - mm[1]) + nw[2] * (c.z - mm[2]) <= 0) continue;
      const pp = poly(c, pts.map(W3));
      if (pp) el.push(<path key={`${key}${i}`} d={pp.d} fill={renk} stroke="#3a2614" strokeWidth={1.5} strokeLinejoin="round" />);
      if (i === 2) { const bt = poly(c, ([[-hx, hy + 0.002, -0.025], [hx, hy + 0.002, -0.025], [hx, hy + 0.002, 0.025], [-hx, hy + 0.002, 0.025]] as V3[]).map(W3)); if (bt) el.push(<path key={`${key}b`} d={bt.d} fill="#e8d8a0" opacity={0.9} />); }
      if (i === 1) { const et = poly(c, ([[-hx - 0.001, -hy * 0.1, -hz * 0.7], [-hx - 0.001, -hy * 0.1, hz * 0.7], [-hx - 0.001, hy * 0.1, hz * 0.7], [-hx - 0.001, hy * 0.1, -hz * 0.7]] as V3[]).map(W3)); if (et) el.push(<path key={`${key}t`} d={et.d} fill="#e8d8a0" />); }
    }
  };
  if (kacis) {
    // uç duvar (kapı boşluğu x -0.45..0.45, h 2.1) + kasa + koridora açık kanat (menteşe x 0.45)
    q([[kx0, 0, -1], [-0.45, 0, -1], [-0.45, kh, -1], [kx0, kh, -1]], "#6c706c", "ku1");
    q([[0.45, 0, -1], [kx1, 0, -1], [kx1, kh, -1], [0.45, kh, -1]], "#6c706c", "ku2");
    q([[-0.45, 2.1, -1], [0.45, 2.1, -1], [0.45, kh, -1], [-0.45, kh, -1]], "#6c706c", "ku3");
    q([[-0.5, 0, -0.99], [-0.45, 0, -0.99], [-0.45, 2.15, -0.99], [-0.5, 2.15, -0.99]], "#4a5056", "kk4");
    q([[0.45, 0, -0.99], [0.5, 0, -0.99], [0.5, 2.15, -0.99], [0.45, 2.15, -0.99]], "#4a5056", "kk5");
    q([[-0.5, 2.1, -0.99], [0.5, 2.1, -0.99], [0.5, 2.15, -0.99], [-0.5, 2.15, -0.99]], "#4a5056", "kk6");
    const ka = 1.45; // ~83° açık
    const ex = 0.45 - 0.85 * Math.cos(ka), ez = -1 + 0.85 * Math.sin(ka);
    q([[0.45, 0.02, -1], [ex, 0.02, ez], [ex, 2.08, ez], [0.45, 2.08, -1]], "#59606a", "kn");
    const bar = (a: number, b: number): V3[] => [[0.45 + (ex - 0.45) * a, 1.0, -1 + (ez + 1) * a], [0.45 + (ex - 0.45) * b, 1.0, -1 + (ez + 1) * b], [0.45 + (ex - 0.45) * b, 1.07, -1 + (ez + 1) * b], [0.45 + (ex - 0.45) * a, 1.07, -1 + (ez + 1) * a]];
    q(bar(0.12, 0.9), "#b8bec4", "knb");
    q([[0.45 + (ex - 0.45) * 0.3, 1.45, -1 + (ez + 1) * 0.3], [0.45 + (ex - 0.45) * 0.7, 1.45, -1 + (ez + 1) * 0.7], [0.45 + (ex - 0.45) * 0.7, 1.7, -1 + (ez + 1) * 0.7], [0.45 + (ex - 0.45) * 0.3, 1.7, -1 + (ez + 1) * 0.3]], "#e8d24a", "kne");
  }
  if (kacis) {
    // --- koridor: titreyen tavan floresanı (eskimiş starter), duvar dibinde koliler, yangın tüpü
    const fl = random(`kfl${Math.floor(f / 2)}`) > 0.8 ? 0.35 : 1;
    q([[-0.2, kh - 0.012, 0.5], [0.2, kh - 0.012, 0.5], [0.2, kh - 0.012, 2.5], [-0.2, kh - 0.012, 2.5]], fl > 0.5 ? "#f4fbf2" : "#8a908a", "klf");
    {
      const KUT: number[][] = [[0.55, 0.0, 0.45, 0.4], [0.62, 0.4, 0.38, 0.3], [0.5, 0.0, 1.15, 0.55], [0.58, 0.55, 1.2, 0.35], [0.6, 0.0, 1.85, 0.3]];
      KUT.map((b, i) => ({ b, i, d: Math.hypot((b[0] + kx1) / 2 - c.x, b[1] + b[3] / 2 - c.y, b[2] + 0.21 - c.z) })).sort((a, b) => b.d - a.d).forEach(({ b, i }) => {
        const [xx, yy, zz, hh] = b;
        kutu([(xx + kx1 - 0.01) / 2, yy + hh / 2, zz + 0.21], [(kx1 - 0.01 - xx) / 2, hh / 2, 0.21], 0, 0, i, `ks${i}`);
      });
    }
    q([[kx0 + 0.01, 0.35, -0.35], [kx0 + 0.01, 0.35, -0.55], [kx0 + 0.01, 0.95, -0.55], [kx0 + 0.01, 0.95, -0.35]], "#c8281e", "ytu");
    // --- B9: arka uç duvarında kafesli ampul (geriye bakınca kontra ışık): çıplak ampul + tel kafes + hale; duvarda ve zeminde sıcak leke
    {
      const titr = random(`ka${Math.floor(f / 3)}`) > 0.9 ? 0.6 : 1;
      const am = toCam(c, [0, 2.25, 6.96]);
      if (am[2] > NEAR) {
        const [ax, ay] = proj(am);
        const r = F / am[2];
        const lk = poly(c, [[-0.9, 0.003, 4.6], [0.9, 0.003, 4.6], [0.9, 0.003, 6.99], [-0.9, 0.003, 6.99]]);
        if (lk) el.push(<path key="amz" d={lk.d} fill="#ffd9a0" opacity={0.1 * titr} style={{ mixBlendMode: "screen" }} />);
        el.push(<circle key="amh" cx={ax} cy={ay} r={r * 1.3} fill="url(#fpsHale)" opacity={0.75 * titr} style={{ mixBlendMode: "screen" }} />);
        el.push(<circle key="amb" cx={ax} cy={ay} r={Math.max(2, r * 0.05)} fill="#fff6d8" opacity={titr} />);
        for (let i = -2; i <= 2; i++) el.push(<path key={`amk${i}`} d={`M ${ax + r * 0.025 * i} ${ay - r * 0.07} Q ${ax + r * 0.045 * i} ${ay} ${ax + r * 0.025 * i} ${ay + r * 0.07}`} stroke="#2a2420" strokeWidth={Math.max(1, r * 0.006)} fill="none" />);
      }
    }
    // --- arka uçtaki kafesli ampul (z 6.8) gölgeleri İLERİ, kapıya doğru düşürür: Ece'nin ve peşindeki yaratığın gölgesi
    const L: [number, number] = [0, 6.8];
    const golge = (px: number, pz: number, uz: number, gen: (u: number) => number, key: string, op: number) => {
      // zeminde, ışıktan uzaklaşan yönde uzayan şerit; gen(u): u ∈ 0..1 boyunca genişlik
      let dx = px - L[0], dz = pz - L[1];
      const n = Math.hypot(dx, dz) || 1;
      dx /= n; dz /= n;
      const nx = -dz, nz = dx;
      const N = 10, sol: V3[] = [], sag: V3[] = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, ww = gen(u);
        let x0 = px + dx * uz * u, z0 = pz + dz * uz * u;
        z0 = Math.max(-0.99, z0);
        x0 = Math.max(kx0 + 0.02, Math.min(kx1 - 0.02, x0));
        sol.push([Math.max(kx0 + 0.02, Math.min(z0 > 0.4 ? 0.48 : kx1 - 0.02, x0 + nx * ww)), 0.004, z0 + nz * ww]);
        sag.push([Math.min(z0 > 0.4 ? 0.48 : kx1 - 0.02, x0 - nx * ww), 0.004, z0 - nz * ww]);
      }
      const pp = poly(c, [...sol, ...sag.reverse()]);
      if (pp) el.push(<path key={key} d={pp.d} fill="#05040a" opacity={op} />);
    };
    // Ece (kamera ayak noktası): koşarken kolları sallanır
    const yak = Math.max(0, 1 - Math.hypot(c.x - L[0], c.z - L[1]) / 9);
    const kp = Math.sin(t * 2 * Math.PI * 1.65);
    golge(c.x, c.z + 0.1, 2.4, (u) => (u < 0.62 ? 0.17 : u < 0.7 ? 0.17 + 0.12 * Math.abs(kp) : u < 0.86 ? 0.16 : 0.11 * (1 - (u - 0.86) / 0.14) + 0.05), "gE", 0.3 + 0.35 * yak);
    // yaratık koridora çıktıysa: daha uzun, kemikli; kollar öne uzanmış, parmak uçları Ece'nin gölgesine değecek kadar
    const kor = y.koridor ? kf(y.koridor as KF, t, [-1.3, 3.4, 0, 0]) : null;
    if (kor && kor[3] > 0.01) {
      const ph = kor[2];
      golge(kor[0], kor[1], 4.3, (u) => {
        const govde = u < 0.55 ? 0.12 + 0.05 * Math.sin(u * 9) : 0.07;
        const kol = u > 0.5 ? 0.26 * Math.abs(Math.sin(ph * 0.8)) * (u < 0.92 ? 1 : (1 - u) / 0.08) : 0;
        const parmak = u > 0.9 ? 0.05 * Math.abs(Math.sin(u * 140)) : 0;
        return Math.max(0.02, govde + kol + parmak);
      }, "gY", 0.7 * kor[3]);
    }
    // --- B9: koli yığınının tepesindeki koli (Ece omzuyla çarpınca devrilir, koridora düşer, bir kez seker)
    {
      const KK: number[][] = [[0, 0.75, 1.05, 1.37, 0, 0], [0.08, 0.72, 1.06, 1.3, 14, 4], [0.2, 0.62, 0.99, 1.24, 22, 28], [0.31, 0.5, 0.66, 1.17, 28, 60],
        [0.4, 0.41, 0.16, 1.11, 32, 90], [0.47, 0.39, 0.21, 1.1, 33, 84], [0.55, 0.38, 0.15, 1.1, 33, 90]];
      const [bx, by, bz, ry, rz] = koli !== undefined ? kf(KK, t - koli, [0.75, 1.05, 1.37, 0, 0]) : [0.75, 1.05, 1.37, 0, 0];
      kutu([bx, by, bz], [0.15, 0.15, 0.19], ry, rz, 1, "kd");
    }
    // --- B9: geriye bakış: yaratığın KONTRA IŞIKTA silueti (gövdenin yalnız kenarı kadrajın solunda; ayrıntı yok, kenarı sıcak hale)
    const sil = siluet ? kf1(siluet, t, 0) : 0;
    if (sil > 0.01 && kor) {
      const g = toCam(c, [kor[0], 0, kor[1]]);
      if (g[2] > 0.3) {
        const [gx, gy] = proj(g);
        const sc = F / g[2];
        el.push(
          <g key="sil" opacity={sil} style={{ filter: "brightness(0) drop-shadow(5px -2px 4px rgba(255,214,160,0.75)) drop-shadow(0 0 10px rgba(255,200,150,0.35))" }}>
            <g transform={`translate(${gx} ${gy}) scale(${sc} ${sc * 0.76})`}><Yaratik ph={kor[2]} t={t} agiz={0} egik={0} seg={0.4} /></g>
          </g>,
        );
      }
    }
    // --- kapıdan koridora taşan aydınlık market ışığı + içinde süzülen toz zerreleri
    const tas = poly(c, [[-0.45, 0.003, -1], [0.45, 0.003, -1], [0.78, 0.003, 0.9], [-0.78, 0.003, 0.9]]);
    if (tas) el.push(<path key="tas" d={tas.d} fill="#eef8ea" opacity={0.2} style={{ mixBlendMode: "screen" }} />);
    for (let i = 0; i < 26; i++) {
      const zz = -1 + 1.6 * random(`zm${i}`), xx = (random(`xm${i}`) - 0.5) * 0.9 * (1 + (zz + 1) * 0.3);
      const yy = ((random(`ym${i}`) * 2.0 + t * 0.06 * (0.5 + random(`vm${i}`))) % 2.0) + 0.05;
      const g = toCam(c, [xx + 0.04 * Math.sin(t * 0.9 + i), yy, zz]);
      if (g[2] < NEAR) continue;
      const [gx, gy] = proj(g);
      el.push(<circle key={`mt${i}`} cx={gx} cy={gy} r={Math.max(0.6, (F * 0.006) / g[2])} fill="#ffffff" opacity={0.55 * (0.4 + 0.6 * random(`om${i}`))} />);
    }
    // --- kapının üstünde yeşil "ÇIKIŞ" levhası (ışıklı)
    const lv = poly(c, [[-0.24, 2.2, -0.985], [0.24, 2.2, -0.985], [0.24, 2.4, -0.985], [-0.24, 2.4, -0.985]]);
    if (lv) {
      el.push(<path key="lv" d={lv.d} fill="#1f9a4a" stroke="#0a3a1a" strokeWidth={2} />);
      const m = toCam(c, [0, 2.3, -0.985]);
      if (m[2] > NEAR) {
        const [mx, my] = proj(m);
        const sz = (F * 0.12) / m[2];
        el.push(<text key="lvt" x={mx} y={my + sz * 0.36} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={sz} fill="#e8fff0">ÇIKIŞ</text>);
        el.push(<circle key="lvh" cx={mx} cy={my} r={sz * 3} fill="url(#fpsYesil)" style={{ mixBlendMode: "screen" }} />);
      }
    }
  }
  const ki = el.findIndex((e) => (e as React.ReactElement).key === "kf");
  const depo = el.slice(0, ki), kor = el.slice(ki).filter((e) => (e as React.ReactElement).key !== "kanat"), kanat = el.filter((e) => (e as React.ReactElement).key === "kanat");
  // depo öğelerini kapı boşluğuna kırp: depo yalnız kapıdan görünür (koridor çokgenleri zaten üstte; ışık ve yaratık da kırpılır)
  const bosluk = poly(c, [[kx0, 0, 3.0], [kx0, 0, 3.9], [kx0, 2.1, 3.9], [kx0, 2.1, 3.0]]);
  return (
    <g>
      <rect x={-400} y={-600} width={W + 800} height={H + 1200} fill="#1a1612" />
      {mk}
      {kacis ? <g style={{ mixBlendMode: "screen" }}>{(() => { const g = toCam(c, [0, 1.4, -4]); if (g[2] < 4.6) return null; const [gx, gy] = proj(g); return <circle cx={gx} cy={gy} r={F * 3 / g[2]} fill="url(#fpsMarket)" />; })()}</g> : null}
      {ara}
      {kor}
      {bosluk ? (
        <>
          <defs><clipPath id="depoBosluk"><path d={bosluk.d} /></clipPath></defs>
          <g clipPath="url(#depoBosluk)">
            {depo}
            <g style={{ mixBlendMode: "screen" }}>{isik}</g>
            {ordu ? orduCiz(c, t, ordu, false) : ya}
            {kanat}
          </g>
        </>
      ) : null}
    </g>
  );
};

/* yaratık ARKADAN: dizler bükük, gövde öne eğik, eller dizlerde; kalça (kemikli leğen) ritimle sallanır */
const YaratikTwerk: React.FC<{ t: number; v: number; g?: number; d?: number; o?: number }> = ({ t, v, g = 0, d = 0, o = 0 }) => {
  // ARKADAN görünüş (sırt bize): iri kürek kemikleri, dikenli omurga, kafatasının arkası.
  // v: twerk şiddeti · g: başını yana çevirip bakar (profil) · d: doğrulur (çömelmeden dik duruşa) · o: elini ağzına götürüp öksürür
  const DERI = "#24232a", DERI2 = "#3a3842", KEMIK = "#d9d2c0";
  const L = (a: number, b: number, u: number) => a + (b - a) * u;
  const w = Math.PI * 2 * 2.6;
  const yay = Math.abs(Math.sin(t * w / 2)) * v;
  const oks = o > 0.5 ? Math.max(0, Math.sin(t * 22)) * 0.04 : 0;                 // öksürük sarsıntısı
  // bel dizlerden hızlıca aşağı yukarı yaylanır (twerk), aşağı indikçe dizler açılır
  const bel = 0.17 * v * Math.sin(t * w);
  const kY = L(-0.95, -1.78, d) + bel - 0.05 * yay;
  const govB = L(0.78, 1.12, d);                                                  // gövde boyu (öne eğikken kısa görünür)
  const yan = (s: number) => -0.13 * v * Math.max(0, Math.sin(t * w + (s > 0 ? 0 : Math.PI)));
  const sal = 0.04 * v * Math.sin(t * w);
  const dizX = L(0.62, 0.2, d) + 0.5 * Math.max(0, bel), dizY = L(-0.62, -0.9, d) + 0.45 * bel, ayX = L(0.5, 0.16, d);
  const omY = kY - govB + 0.1 - oks;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={L(0.85, 0.6, d)} ry={0.1} fill="#000" opacity={0.5} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 0.14} ${kY + 0.05} L ${s * dizX} ${dizY} L ${s * ayX} -0.04 l ${s * 0.14} 0`} stroke={DERI} strokeWidth={0.08} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={s * dizX} cy={dizY} r={0.055} fill={DERI2} />
        </g>
      ))}
      <g transform={`translate(${sal} ${-0.05 * yay})`}>
        {/* sırt */}
        <path d={`M -0.24 ${kY - 0.02} Q -0.34 ${kY - govB * 0.5} -0.3 ${omY} Q 0 ${omY - 0.12} 0.3 ${omY} Q 0.34 ${kY - govB * 0.5} 0.24 ${kY - 0.02} Z`} fill={DERI} stroke="#0a090c" strokeWidth={0.025} />
        {/* kürek kemikleri */}
        {[-1, 1].map((s) => <path key={s} d={`M ${s * 0.06} ${omY + 0.08} Q ${s * 0.26} ${omY + 0.02} ${s * 0.24} ${omY + 0.3} Q ${s * 0.14} ${omY + 0.36} ${s * 0.06} ${omY + 0.24} Z`} fill={DERI2} stroke="#0a090c" strokeWidth={0.015} />)}
        {/* dikenli omurga */}
        {new Array(8).fill(0).map((_, i) => {
          const y = kY - 0.08 - (i * (govB - 0.12)) / 8;
          return <path key={i} d={`M -0.03 ${y} L 0 ${y - 0.07} L 0.03 ${y} Z`} fill={KEMIK} stroke="#2a2420" strokeWidth={0.008} />;
        })}
        {/* kollar: twerkte eller dizlerde; doğrulunca sarkar; öksürürken sağ eli ağzına (dirsek yana kalkar) */}
        {[-1, 1].map((s) => {
          const okol = s > 0 ? o : 0;
          const dirX = L(L(s * 0.56, s * 0.36, d), 0.42, okol), dirY = L(L(kY - 0.3, omY + 0.55, d), omY + 0.12, okol);
          const elX = L(L(s * 0.6, s * 0.3, d), 0.12, okol), elY = L(L(-0.68, kY + 0.35, d), omY - 0.18, okol);
          return <path key={s} d={`M ${s * 0.28} ${omY + 0.04} L ${dirX} ${dirY} L ${elX} ${elY}`} stroke={DERI} strokeWidth={0.055} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
        })}
        {/* kafa: arkadan kafatası; g ile yana döner (profil: göz çukuru + yarık ağız kenarı görünür) */}
        <g transform={`translate(${2 * sal + 0.06 * g} ${omY - L(0.08, 0.2, d) + 0.05 * yay - oks}) rotate(${-120 * sal + 8 * g})`}>
          <ellipse cx={0} cy={0} rx={L(0.17, 0.14, g)} ry={0.21} fill={KEMIK} stroke="#2a2420" strokeWidth={0.02} />
          <path d="M 0 -0.19 L 0 0.17" stroke="#6a5a4a" strokeWidth={0.012} fill="none" opacity={1 - g} />
          {g > 0.25 ? (
            <g opacity={Math.min(1, (g - 0.25) * 2.5)}>
              <ellipse cx={0.09} cy={-0.06} rx={0.04} ry={0.055} fill="#050405" />
              <circle cx={0.1} cy={-0.06} r={0.008} fill="#ffefe0" />
              <path d="M 0.13 0.0 Q 0.15 0.08 0.12 0.18" stroke="#24060a" strokeWidth={0.025} fill="none" />
            </g>
          ) : null}
        </g>
      </g>
      {/* kemikli kalça (twerk) */}
      {[-1, 1].map((s) => <ellipse key={s} cx={s * L(0.15, 0.1, d) + sal} cy={kY + 0.06 + yan(s)} rx={L(0.17, 0.11, d)} ry={L(0.15, 0.09, d)} fill={DERI2} stroke="#0a090c" strokeWidth={0.02} />)}
      {v > 0.3 ? [-1, 1].map((s) => <path key={s} d={`M ${s * 0.38} ${kY - 0.02} q ${s * 0.09} 0.05 ${s * 0.05} 0.15 M ${s * 0.43} ${kY - 0.1} q ${s * 0.11} 0.06 ${s * 0.06} 0.2`} stroke="#e8e0c8" strokeWidth={0.016} fill="none" opacity={0.75 * yay} />) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ ana bileşen */
/* B9: FPS içinde rig karakterleri (dünyada [x, ayakY, z]; ayakY < 0: diz çökmüş/oturuyor, bacaklar zeminin altında kalır)
   kapı boşluğundan bakarken boşluğa, her zaman zemin çizgisinin üstüne kırpılır; önlerinde dökülmüş ürün yığını */
const KacisKar: React.FC<{ p: Prm; c: Cam; t: number; f: number; fps: number }> = ({ p, c, t, f, fps }) => {
  const kars = (p.kar ?? []) as Prm[];
  const pr = (w: V3) => { const q = toCam(c, w); return q[2] > 0.3 ? { xy: proj(q), d: q[2] } : null; };
  const parca: React.ReactNode[] = [];
  let zMin = 99;
  for (const k of kars) {
    const [wx, wy, wz] = (k.wk ? kf(k.wk as KF, t, k.w as number[]) : k.w) as V3;   // B9: wk = zamanlı konum [[t,x,y,z]]
    const a = pr([wx, wy, wz]);
    if (!a) continue;
    zMin = Math.min(zMin, wz);
    const size = (F * (k.boy ?? 1.7) * 0.93) / a.d / 0.765;
    const q: Prm = { ...k.q, yer: [[0, a.xy[0], a.xy[1], size]] };
    // bakış açısı: kamera yana geçtikçe karakter de o kadar döner (kâğıt gibi sabit durmasın); yüz yönü = +z (kapıya)
    const aci = Math.atan2(c.x - wx, c.z - wz) * (180 / Math.PI);
    const don = Math.max(-0.55, Math.min(0.55, aci / 70));
    const bk = kf((k.q?.bak as KF) ?? [[0, 0, 0, 0]], t, [0, 0, 0]);
    q.bak = [[0, bk[0] + don * 0.6, bk[1], bk[2] + don]];
    for (const [ad, ad3] of [["elL", "elL3"], ["elR", "elR3"]]) {
      const v = k.q?.[ad3];
      if (v) { const w3 = (Array.isArray(v[0]) ? kf(v as KF, t, [0, 0, 0]) : v) as V3; const h = pr(w3); if (h) { q[ad] = [[0, h.xy[0], h.xy[1]]]; } }
    }
    const kc = karakter(k.id, q, t, f, fps, 0);
    if (kc) parca.push(<React.Fragment key={k.id}>{kc.govde}{kc.on}</React.Fragment>);
  }
  if (!parca.length) return null;
  const zl = pr([-8, 0, zMin + 0.15]), zr = pr([8, 0, zMin + 0.15]);
  const zemin = zl && zr ? `polygon(${zl.xy[0]}px ${zl.xy[1]}px, ${zr.xy[0]}px ${zr.xy[1]}px, ${zr.xy[0]}px -3000px, ${zl.xy[0]}px -3000px)` : undefined;
  // yere düşmüş ürünler + devrilmiş alışveriş sepeti (kızın düşüşünden kalan)
  const yig: React.ReactNode[] = [];
  const RENK = ["#d8402e", "#2f6fd0", "#e8a628", "#2f9e5a", "#e86a9a", "#7a4ad0"];
  for (let i = 0; i < 11; i++) {
    if (i >= 7 && i <= 9) continue;   // B9: kızın bacakları bu boşluktan uzanır
    const x0 = (i === 10 ? 1.02 : -1.0 + i * 0.17) + 0.06 * random(`yx${i}`), z0 = zMin + 0.28 + 0.25 * random(`yz${i}`), w = 0.16 + 0.1 * random(`yw${i}`), h = 0.1 + 0.16 * random(`yh${i}`);
    const pp = poly(c, [[x0, 0, z0], [x0 + w, 0, z0], [x0 + w, h, z0], [x0, h, z0]]);
    if (pp) yig.push(<path key={i} d={pp.d} fill={RENK[i % RENK.length]} stroke="#2b1d1a" strokeWidth={2} />);
    const et = poly(c, [[x0 + w * 0.15, h * 0.35, z0 + 0.001], [x0 + w * 0.85, h * 0.35, z0 + 0.001], [x0 + w * 0.85, h * 0.65, z0 + 0.001], [x0 + w * 0.15, h * 0.65, z0 + 0.001]]);
    if (et) yig.push(<path key={`e${i}`} d={et.d} fill="#f4f0e4" opacity={0.85} />);
  }
  const sx = -1.2, sz = zMin + 0.62;
  const sep = poly(c, [[sx, 0, sz], [sx + 0.42, 0, sz + 0.05], [sx + 0.46, 0.24, sz + 0.05], [sx - 0.02, 0.26, sz]]);
  if (sep) {
    yig.push(<path key="sep" d={sep.d} fill="#c8281e" stroke="#4a0e0a" strokeWidth={2} />);
    for (let i = 1; i < 6; i++) { const u = i / 6; const l = poly(c, [[sx + 0.42 * u - 0.01, 0.04, sz + 0.05 * u + 0.002], [sx + 0.42 * u + 0.01, 0.04, sz + 0.05 * u + 0.002], [sx + 0.44 * u + 0.01, 0.22, sz + 0.05 * u + 0.002], [sx + 0.44 * u - 0.01, 0.22, sz + 0.05 * u + 0.002]]); if (l) yig.push(<path key={`sl${i}`} d={l.d} fill="#7a1410" />); }
  }
  // B9: yerde uzanan bacaklar (dünya noktaları: kalça, diz, bilek, parmak ucu): biri çıplak ayak (kirli taban, sıyrık), biri beyaz spor ayakkabı
  const bac: React.ReactNode[] = [];
  const P = (v: V3) => { const g = toCam(c, v); return g[2] > 0.2 ? { p: proj(g), d: g[2] } : null; };
  const deri = "#f0c8a8", deriG = "#d8ac8a";
  for (const k of kars) {
    for (const [j, b] of ((k.bacak3 ?? []) as Prm[]).entries()) {
      const n = (b.n as V3[]).map(P);
      if (n.some((v) => !v)) continue;
      const [h, d, a, u] = n.map((v) => v!.p);
      const px = (m: number, i: number) => (F * m) / n[i]!.d;
      const yol = `M ${h[0]} ${h[1]} L ${d[0]} ${d[1]} L ${a[0]} ${a[1]}`;
      bac.push(<path key={`bo${j}`} d={yol} stroke="#2b1d1a" strokeWidth={px(0.12, 1) + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" />);
      bac.push(<path key={`bi${j}`} d={yol} stroke={deri} strokeWidth={px(0.12, 1)} fill="none" strokeLinecap="round" strokeLinejoin="round" />);
      bac.push(<path key={`bg${j}`} d={`M ${d[0]} ${d[1] + px(0.03, 1)} L ${a[0]} ${a[1] + px(0.025, 2)}`} stroke={deriG} strokeWidth={px(0.04, 2)} strokeLinecap="round" opacity={0.6} />);
      const ang = (Math.atan2(u[1] - a[1], u[0] - a[0]) * 180) / Math.PI, L = Math.hypot(u[0] - a[0], u[1] - a[1]), wv = px(0.1, 3);
      if (b.ayak === "ciplak") {
        bac.push(
          <g key={`ay${j}`} transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}>
            <path d={`M ${-wv * 0.3} ${-wv * 0.42} Q ${L * 0.5} ${-wv * 0.62} ${L} ${-wv * 0.4} Q ${L + wv * 0.32} 0 ${L} ${wv * 0.42} Q ${L * 0.5} ${wv * 0.58} ${-wv * 0.3} ${wv * 0.42} Z`} fill={deri} stroke="#2b1d1a" strokeWidth={3} />
            <path d={`M ${L * 0.15} ${wv * 0.36} Q ${L * 0.55} ${wv * 0.5} ${L * 0.92} ${wv * 0.3}`} stroke="#8a7a6a" strokeWidth={wv * 0.2} fill="none" opacity={0.55} strokeLinecap="round" />
            {[-0.3, -0.12, 0.05, 0.2, 0.33].map((o, i) => <ellipse key={i} cx={L + wv * (0.1 - Math.abs(o) * 0.35)} cy={o * wv} rx={wv * (i === 0 ? 0.13 : 0.09)} ry={wv * (i === 0 ? 0.11 : 0.08)} fill={deri} stroke="#2b1d1a" strokeWidth={2} />)}
            <path d={`M ${L * 0.35} ${-wv * 0.5} l ${L * 0.18} ${wv * 0.12}`} stroke="#c8283a" strokeWidth={2} opacity={0.8} />
          </g>,
        );
      } else {
        bac.push(
          <g key={`ay${j}`} transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}>
            <path d={`M ${-wv * 0.35} ${-wv * 0.55} Q ${L * 0.5} ${-wv * 0.7} ${L} ${-wv * 0.45} Q ${L + wv * 0.45} 0 ${L} ${wv * 0.5} Q ${L * 0.5} ${wv * 0.66} ${-wv * 0.35} ${wv * 0.55} Z`} fill="#f4f4f2" stroke="#2b1d1a" strokeWidth={3} />
            <path d={`M ${-wv * 0.3} ${wv * 0.5} Q ${L * 0.5} ${wv * 0.7} ${L + wv * 0.1} ${wv * 0.45}`} stroke="#c8c8c4" strokeWidth={wv * 0.16} fill="none" />
            {[0.2, 0.35, 0.5].map((o) => <path key={o} d={`M ${L * o} ${-wv * 0.3} l ${L * 0.06} ${wv * 0.5}`} stroke="#b8b8b4" strokeWidth={2.5} />)}
            <path d={`M ${L * 0.55} ${-wv * 0.2} q ${wv * 0.25} ${-wv * 0.4} ${wv * 0.5} ${-wv * 0.1}`} stroke="#d8d8d4" strokeWidth={2} fill="none" />
          </g>,
        );
      }
    }
  }
  // B9: kızın yumruğu Mert'in tişörtünü buruşturur (kumaş kırışıkları yumruktan dışa)
  const kir: React.ReactNode[] = [];
  for (const k of kars) {
    if (!k.tutam3) continue;
    const g = P(k.tutam3 as V3);
    if (!g) continue;
    const r = (F * 0.05) / g.d, sik = 1 + 0.15 * Math.sin(t * 5.3);
    [-150, -110, -60, 20, 70, 115, 160].forEach((a, i) => {
      const rr = (a * Math.PI) / 180, r0 = r * 0.9, r1 = r * (1.9 + 0.5 * (i % 2)) * sik;
      const d = `M ${g.p[0] + Math.cos(rr) * r0} ${g.p[1] + Math.sin(rr) * r0} Q ${g.p[0] + Math.cos(rr + 0.2) * (r0 + r1) / 2} ${g.p[1] + Math.sin(rr + 0.2) * (r0 + r1) / 2} ${g.p[0] + Math.cos(rr) * r1} ${g.p[1] + Math.sin(rr) * r1}`;
      kir.push(<path key={`h${i}`} d={d} stroke="#4a5a7a" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} transform="translate(-2 -2)" />);
      kir.push(<path key={i} d={d} stroke="#06090f" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.9} />);
    });
  }
  return (
    <g>
      <foreignObject x={0} y={0} width={W} height={H}>
        <div style={{ position: "relative", width: W, height: H, clipPath: zemin }}>{parca}</div>
      </foreignObject>
      {/* B9 P2: hale (ışık onun üstünde): baş çevresinde yumuşak sıcak-beyaz ışık, saçta parıltı */}
      {kars.map((k, i) => {
        if (!k.hale) return null;
        const [hr, hop] = kf(k.hale as KF, t, [0.5, 0]);
        if (hop < 0.01) return null;
        const [wx, wy, wz] = k.w as V3;
        const g = pr([wx + 0.02, wy + (k.boy ?? 1.7) * 0.86, wz]);
        if (!g) return null;
        const r = (F * hr) / g.d;
        return (
          <g key={`hl${i}`} style={{ mixBlendMode: "screen" }}>
            <defs><radialGradient id={`hl${i}`}><stop offset="0" stopColor="#fff2dc" stopOpacity={0.5 * hop} /><stop offset="0.45" stopColor="#ffd8b0" stopOpacity={0.2 * hop} /><stop offset="1" stopColor="#ffd8b0" stopOpacity={0} /></radialGradient></defs>
            <circle cx={g.xy[0]} cy={g.xy[1]} r={r} fill={`url(#hl${i})`} />
            {[0, 1, 2, 3, 4].map((j) => {
              const u = (t * 0.7 + j * 0.37) % 1, a = j * 1.3 + 0.4;
              const px = g.xy[0] + Math.cos(a) * r * 0.32, py = g.xy[1] - r * 0.1 + Math.sin(a) * r * 0.3;
              return <circle key={j} cx={px} cy={py} r={r * 0.018 * (1 + Math.sin(u * Math.PI))} fill="#ffffff" opacity={hop * Math.sin(u * Math.PI) * 0.9} />;
            })}
          </g>
        );
      })}
      {kir}
      {yig}
      {bac}
    </g>
  );
};

/* ------------------------------------------------------------------ B14 P1: DEPODA CÜCE ORDUSU (Ece'nin gözünden, fener ışığında)
 * Cüceler sırtı kapıya (+x) dönük, depo duvarına (-x) bakar; önde sandığın üstünde lider (diktatör parodisi) kalabalığa ve kapıya
 * yarı dönük nutuk atar. Kafalar gövde dönmeden 180° döner (a: 0 sırt .. 1 yüz kameraya); gözler kırmızı yanar (ayrı katman: karanlığın
 * ÜSTÜNDE parlar). Çizim birimi cm (cüce ~68 cm), ayak orijinli. Hepsi kendi çizimimiz; gamalı haç vb. sembol YOK. */
const CUCE_SAPKA = ["#c8302a", "#b02420", "#d43a2a", "#a8283a", "#c03a1e"];
const CUCE_PALTO = ["#2f5aa8", "#2a6a4a", "#5a3a8a", "#2f4a88", "#3a6a7a"];
const kolUc = (omuz: [number, number], yan: number, aci: number, boy = 17): [number, number] => {
  const r = (aci * Math.PI) / 180;
  return [omuz[0] + yan * Math.sin(r) * boy, omuz[1] + Math.cos(r) * boy];
};
const cuceBas = (o: Prm, t: number, gec: number) => Math.max(0, Math.min(1, kf1(o.bas as KF, t - gec, 0)));
const FpsCuce: React.FC<{ a: number; renk: number; t: number; ofs: number }> = ({ a, renk, t, ofs }) => {
  const th = Math.PI * (1 - a);
  const R = 9;
  const fx = R * Math.sin(th) * 0.85;
  const vis = Math.max(0, Math.cos(th) + 0.15) / 1.15;
  const nef = 0.4 * Math.sin(t * 2.1 + ofs);
  const palto = CUCE_PALTO[renk % CUCE_PALTO.length], sapka = CUCE_SAPKA[renk % CUCE_SAPKA.length];
  return (
    <g>
      <ellipse cx={0} cy={0} rx={17} ry={4} fill="#000" opacity={0.5} />
      <ellipse cx={-6} cy={-2} rx={6} ry={3.5} fill="#3a2418" />
      <ellipse cx={6} cy={-2} rx={6} ry={3.5} fill="#3a2418" />
      <path d={`M -15 -4 L 15 -4 L 11 ${-30 + nef} L -11 ${-30 + nef} Z`} fill={palto} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <rect x={-12.5} y={-18} width={25} height={3} fill="#4a2a14" />
      {[-1, 1].map((sx) => (
        <g key={sx}>
          <path d={`M ${sx * 11} ${-29 + nef} Q ${sx * 15} -22 ${sx * 15} -15`} stroke={palto} strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={sx * 15} cy={-13.5} r={3.4} fill="#e8c8a8" stroke={O} strokeWidth={0.8} />
          <path d={`M ${sx * 8} -33 q ${sx * 4} 3 ${sx * 2} 7`} stroke="#f2f0ea" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <circle cx={0} cy={-37 + nef} r={R} fill="#e6e2d8" stroke={O} strokeWidth={1} />
      {vis > 0.02 ? (
        <g>
          <ellipse cx={fx} cy={-37.5 + nef} rx={R * 0.82 * vis + 0.5} ry={R * 0.8} fill="#efcfb4" />
          <path d={`M ${fx - 7.5 * vis} ${-35 + nef} Q ${fx - 9 * vis} -24 ${fx} -19 Q ${fx + 9 * vis} -24 ${fx + 7.5 * vis} ${-35 + nef} Q ${fx} ${-31 + nef} ${fx - 7.5 * vis} ${-35 + nef} Z`} fill="#f4f2ec" stroke="#b8b4aa" strokeWidth={0.6} />
          {vis > 0.3 ? <g>
            <ellipse cx={fx - 3.1 * vis} cy={-39 + nef} rx={1.5 * vis} ry={1.3} fill="#120606" />
            <ellipse cx={fx + 3.1 * vis} cy={-39 + nef} rx={1.5 * vis} ry={1.3} fill="#120606" />
            <circle cx={fx * 1.08} cy={-36.2 + nef} r={1.9} fill="#e0a890" />
          </g> : null}
        </g>
      ) : null}
      <path d={`M -11 ${-40 + nef} Q 0 ${-44 + nef} 11 ${-40 + nef} L 2 ${-68 + nef} Q 0.5 ${-69.5 + nef} -1 ${-67.5 + nef} Z`} fill={sapka} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d={`M -11 ${-40 + nef} Q 0 ${-44 + nef} 11 ${-40 + nef}`} stroke="#7a1410" strokeWidth={1.4} fill="none" />
    </g>
  );
};
/** lider: kalabalığa ve kapıya yarı dönük (yüz kameraya), diş fırçası bıyık, yana taranmış siyah perçem, haki palto; sakal YOK */
const FpsLider: React.FC<{ t: number; kolR: number; kolL: number; duz: number; agiz: number; egil: number }> = ({ t, kolR, kolL, duz, agiz, egil }) => {
  const fx = 2.2;
  const omR: [number, number] = [-10.5, -29], omL: [number, number] = [10.5, -29];
  const eR = kolUc(omR, -1, kolR), eL = kolUc(omL, 1, kolL);
  const titre = agiz > 0.2 ? 0.5 * Math.sin(t * 40) : 0;
  const el = (p: [number, number], om: [number, number], k: string) => {
    const ang = Math.atan2(p[1] - om[1], p[0] - om[0]) * 180 / Math.PI;
    return duz > 0.5 && k === "R"
      ? <ellipse cx={p[0]} cy={p[1]} rx={5.2} ry={2.4} fill="#efd6c4" stroke={O} strokeWidth={0.8} transform={`rotate(${ang.toFixed(1)} ${p[0]} ${p[1]})`} />
      : <circle cx={p[0]} cy={p[1]} r={3.6} fill="#efd6c4" stroke={O} strokeWidth={0.8} />;
  };
  return (
    <g transform={`rotate(${egil.toFixed(2)} 0 0)`}>
      <ellipse cx={0} cy={0} rx={15} ry={3.5} fill="#000" opacity={0.45} />
      <ellipse cx={-5.5} cy={-2} rx={5.5} ry={3.5} fill="#1a1410" />
      <ellipse cx={5.5} cy={-2} rx={5.5} ry={3.5} fill="#1a1410" />
      <path d="M -14 -4 L 14 -4 L 10.5 -30 L -10.5 -30 Z" fill="#7a6a42" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M 0 -30 L 0 -5" stroke="#5a4c2c" strokeWidth={1} />
      {[-25, -19, -11].map((y) => <circle key={y} cx={1.6} cy={y} r={0.9} fill="#c8a850" />)}
      <rect x={-12} y={-17.5} width={24} height={3} fill="#2a1a0e" />
      <rect x={-1.8} y={-18} width={3.6} height={4} fill="#c8a850" stroke="#5a4a1a" strokeWidth={0.5} />
      <path d="M -7 -30 L 0 -26 L 7 -30" stroke="#5a4c2c" strokeWidth={1.4} fill="none" />
      <path d={`M ${omL[0]} ${omL[1]} L ${eL[0]} ${eL[1]}`} stroke="#7a6a42" strokeWidth={6} strokeLinecap="round" />
      {el(eL, omL, "L")}
      <g transform={`translate(0 ${titre.toFixed(2)})`}>
        <circle cx={0} cy={-38} r={9} fill="#efd6c4" stroke={O} strokeWidth={1} />
        <ellipse cx={-8.4} cy={-37.5} rx={1.6} ry={2.4} fill="#e2c0aa" stroke={O} strokeWidth={0.6} />
        {/* yana taranmış siyah perçem (sağdan sola, alna düşer) */}
        <path d={`M ${fx + 8.5} -43 Q ${fx + 1} -47 ${fx - 8} -40 Q ${fx - 7.5} -36.5 ${fx - 5.5} -37.2 Q ${fx - 1} -41.5 ${fx + 8.4} -40.5 Z`} fill="#121212" />
        {/* çatık kaşlar */}
        <path d={`M ${fx - 5.4} -41 L ${fx - 1.4} -39.6 M ${fx + 5} -41 L ${fx + 1.2} -39.6`} stroke="#121212" strokeWidth={1.1} strokeLinecap="round" />
        <circle cx={fx - 3.2} cy={-38.4} r={1.05} fill="#120606" />
        <circle cx={fx + 3.0} cy={-38.4} r={1.05} fill="#120606" />
        <path d={`M ${fx + 0.2} -37.8 q 1.6 2.2 0.4 2.8`} stroke="#c09078" strokeWidth={0.9} fill="none" />
        {/* diş fırçası bıyık */}
        <rect x={fx - 2.3} y={-34.9} width={4.8} height={1.9} rx={0.4} fill="#121212" />
        <ellipse cx={fx + 0.2} cy={-32.2} rx={2.3 + agiz * 0.6} ry={0.35 + agiz * 2.1} fill="#3a0a0a" />
        <path d={`M -9 -43.5 Q 0 -47.5 9 -43.5 L 4 -66 Q 2.5 -67.5 1.4 -65.6 Z`} fill="#b82a22" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      </g>
      <path d={`M ${omR[0]} ${omR[1]} L ${eR[0]} ${eR[1]}`} stroke="#7a6a42" strokeWidth={6} strokeLinecap="round" />
      {el(eR, omR, "R")}
    </g>
  );
};
/** orduyu dünyaya yerleştirir; gozMod: yalnız kırmızı göz parıltıları (karanlığın üstündeki katman) */
const orduCiz = (c: Cam, t: number, o: Prm, gozMod: boolean): React.ReactNode[] => {
  const out: { d: number; n: React.ReactNode }[] = [];
  const gozG = kf1(o.goz as KF, t, 0);
  const cs = (o.cuceler ?? []) as number[][];
  cs.forEach(([x, z, s, renk, gec], i) => {
    const g = toCam(c, [x, 0, z]);
    if (g[2] < 0.25) return;
    const [sx, sy] = proj(g);
    const k = (F / g[2]) * 0.01 * s;
    const a = cuceBas(o, t, gec);
    const d = g[2];
    if (gozMod) {
      if (gozG < 0.01 || a < 0.55) return;
      const th = Math.PI * (1 - a), vis = Math.max(0, Math.cos(th) + 0.15) / 1.15, fx = 9 * Math.sin(th) * 0.85;
      const nef = 0.4 * Math.sin(t * 2.1 + i);
      const op = gozG * Math.min(1, (a - 0.55) / 0.25);
      [-3.1, 3.1].forEach((ex, j) => {
        const px = sx + (fx + ex * vis) * k, py = sy + (-39 + nef) * k;
        out.push({ d, n: <g key={`g${i}${j}`}><circle cx={px} cy={py} r={k * 4.5} fill="#ff1a10" opacity={0.35 * op} filter="url(#ordGozBl)" /><circle cx={px} cy={py} r={k * 1.25} fill="#ff4a30" opacity={op} /><circle cx={px} cy={py} r={k * 0.5} fill="#ffe0d0" opacity={op} /></g> });
      });
      return;
    }
    out.push({ d, n: <g key={`c${i}`} transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${k.toFixed(4)})`}><FpsCuce a={a} renk={renk} t={t} ofs={i * 1.7} /></g> });
  });
  const L = o.lider as Prm | undefined;
  if (L) {
    const [lx, lz, kh] = [L.x as number, L.z as number, (L.kutu as number) ?? 0.45];
    const g = toCam(c, [lx, kh, lz]);
    if (g[2] > 0.25) {
      const [sx, sy] = proj(g);
      const k = (F / g[2]) * 0.01;
      const d = g[2] + 0.01;
      if (gozMod) {
        const lg = kf1(L.goz as KF, t, 0);
        if (lg > 0.01) [-3.2, 3.0].forEach((ex, j) => {
          const px = sx + (2.2 + ex) * k, py = sy - 38.4 * k;
          out.push({ d, n: <g key={`lg${j}`}><circle cx={px} cy={py} r={k * 4.5} fill="#ff1a10" opacity={0.35 * lg} filter="url(#ordGozBl)" /><circle cx={px} cy={py} r={k * 1.25} fill="#ff4a30" opacity={lg} /><circle cx={px} cy={py} r={k * 0.5} fill="#ffe0d0" opacity={lg} /></g> });
        });
      } else {
        // ahşap sandık (3 yüz) + lider
        const b = 0.32, kx = lx, kz = lz;
        const yuz: V3[][] = [[[kx + b, 0, kz - b], [kx + b, 0, kz + b], [kx + b, kh, kz + b], [kx + b, kh, kz - b]],
          [[kx - b, kh, kz - b], [kx + b, kh, kz - b], [kx + b, kh, kz + b], [kx - b, kh, kz + b]],
          [[kx - b, 0, kz - b], [kx + b, 0, kz - b], [kx + b, kh, kz - b], [kx - b, kh, kz - b]],
          [[kx - b, 0, kz + b], [kx + b, 0, kz + b], [kx + b, kh, kz + b], [kx - b, kh, kz + b]]];
        const renk = ["#8a6438", "#a87c4a", "#76522c", "#76522c"];
        const kut = yuz.map((pts, j) => { const p = poly(c, pts); return p ? <path key={`ks${j}`} d={p.d} fill={renk[j]} stroke="#3a2614" strokeWidth={1.5} /> : null; });
        const cit = [0.15, 0.3].map((yy, j) => { const p = poly(c, [[kx + b + 0.002, yy, kz - b], [kx + b + 0.002, yy, kz + b], [kx + b + 0.002, yy + 0.02, kz + b], [kx + b + 0.002, yy + 0.02, kz - b]]); return p ? <path key={`kc${j}`} d={p.d} fill="#5a3c1e" /> : null; });
        out.push({ d: d + 0.3, n: <g key="kutu">{kut}{cit}</g> });
        out.push({ d, n: <g key="lider" transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${k.toFixed(4)})`}><FpsLider t={t} kolR={kf1(L.kolR as KF, t, 10)} kolL={kf1(L.kolL as KF, t, 10)} duz={kf1(L.duz as KF, t, 0)} agiz={kf1(L.agiz as KF, t, 0)} egil={kf1(L.egil as KF, t, 0)} /></g> });
      }
    }
  }
  return out.sort((p, q) => q.d - p.d).map((e) => e.n);
};
const kuralBosluk = (c: Cam) => poly(c, [[-0.9, 0, 3.0], [-0.9, 0, 3.9], [-0.9, 2.1, 3.9], [-0.9, 2.1, 3.0]]);
/** Ece'nin sağ eli + el feneri (kadrajın sağ altından) */
const FenerEl: React.FC<{ t: number; tit: number }> = ({ t, tit }) => {
  const sx = 6 * Math.sin(t * 1.3) + tit * 6 * Math.sin(t * 47), sy = 5 * Math.sin(t * 1.7 + 1) + tit * 5 * Math.cos(t * 53);
  return (
    <g transform={`translate(${790 + sx} ${1600 + sy}) rotate(-28)`}>
      <path d="M 40 520 L 70 120 Q 130 90 190 118 L 210 520 Z" fill="#f0c8a8" stroke={O} strokeWidth={6} />
      <rect x={60} y={-150} width={110} height={300} rx={20} fill="#1e2024" stroke="#050506" strokeWidth={6} />
      <rect x={48} y={-200} width={134} height={70} rx={16} fill="#2a2c32" stroke="#050506" strokeWidth={6} />
      <ellipse cx={115} cy={-200} rx={62} ry={16} fill="#fff6dc" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={66} y={-110 + i * 40} width={98} height={8} rx={4} fill="#34363c" />)}
      <path d="M 50 60 Q 30 -10 66 -40 Q 110 -60 150 -36 Q 190 -10 182 70 Q 170 130 110 140 Q 56 136 50 60 Z" fill="#f0c8a8" stroke={O} strokeWidth={6} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${70 + i * 34} -44 q 10 -8 22 0`} stroke="#c89878" strokeWidth={4} fill="none" />)}
      <path d="M 150 -36 Q 196 -60 200 -110 Q 196 -140 172 -128 Q 160 -80 140 -60" fill="#f0c8a8" stroke={O} strokeWidth={6} />
      <ellipse cx={186} cy={-120} rx={10} ry={8} fill="#ff7fa6" stroke={O} strokeWidth={2} />
    </g>
  );
};

const B8Fps: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t = f / fps + (p.t0 ?? 0);
  // kamera anahtar kareleri: [t, x, y, z, yawDerece, pitchDerece, rollDerece]
  const [x, y, z, yawD, pitD, rolD] = kf(p.kam, t, [0, 1.62, 0, 0, 0, 0]);
  // koşu/sürünme sallantısı: [t, koşuGenliği 0..1, adımHz]
  const [kos, hz] = kf(p.sallan, t, [0, 2.8]);
  F = 980 * kf1(p.fov, t, 1);
  const faz = 2 * Math.PI * hz * t;
  // koşu: her ayak basışında sert iniş (|sin| tabanı keskin), yanal salınım, omuz yalpası; basış anında kısa sarsıntı
  const adimU = (faz / Math.PI) % 1;                         // 0 = ayak yere değdi
  const darbe = kos * Math.exp(-adimU * 9);
  const bobY = kos * (0.085 * Math.abs(Math.sin(faz)) - 0.045) - 0.025 * darbe, bobX = kos * 0.07 * Math.sin(faz / 2 + 0.3), bobR = kos * 3.4 * Math.sin(faz / 2);
  const sars = kf1(p.sars, t, 0) + 0.35 * darbe;
  const tit = kf1(p.titreme, t, 0);
  const shX = sars * 30 * (random(`sx${f}`) - 0.5) + tit * 5 * Math.sin(t * 37), shY = sars * 30 * (random(`sy${f}`) - 0.5) + tit * 4 * Math.cos(t * 43);
  const cam: Cam = { x: x + bobX, y: y + bobY, z, yaw: (yawD * Math.PI) / 180, pitch: (pitD * Math.PI) / 180 + kos * 0.012 * Math.sin(faz), roll: 0 };
  const roll = rolD + bobR;
  // dönüş hızına göre hareket bulanıklığı
  const yawHiz = Math.abs(kf(p.kam, t + 0.02, [0, 0, 0, 0])[3] - yawD) / 0.02;
  const blur = Math.min(14, yawHiz / 40) + kos * 0.6;
  const ya = kf(p.yaratik, t, [0, -60, 0]);
  const yaG = kf1(p.yaratikGor, t, 0);
  const el = kf1(p.el, t, 0);
  const bacak = kf1(p.bacak, t, 0);
  const [b1, b2] = kf(p.buk, t, [0.2, 0.6]);
  const nefes = 1 + 0.02 * Math.sin(t * 9);
  const elTit = el > 0 ? 4 * Math.sin(t * 31) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070c", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shX}px, ${shY}px) rotate(${roll}deg) scale(1.06)`, transformOrigin: "540px 960px", filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <radialGradient id="fpsHavuz"><stop offset="0" stopColor="#ffb25a" stopOpacity={0.55} /><stop offset="0.6" stopColor="#c86a2a" stopOpacity={0.18} /><stop offset="1" stopColor="#c86a2a" stopOpacity={0} /></radialGradient>
            <radialGradient id="fpsHale"><stop offset="0" stopColor="#ffd08a" stopOpacity={0.9} /><stop offset="0.25" stopColor="#ff9a40" stopOpacity={0.35} /><stop offset="1" stopColor="#ff9a40" stopOpacity={0} /></radialGradient>
            <radialGradient id="fpsMarket"><stop offset="0" stopColor="#f4fff0" stopOpacity={0.14} /><stop offset="1" stopColor="#f4fff0" stopOpacity={0} /></radialGradient>
            <radialGradient id="fpsYesil"><stop offset="0" stopColor="#40ff80" stopOpacity={0.35} /><stop offset="1" stopColor="#40ff80" stopOpacity={0} /></radialGradient>
            <radialGradient id="fpsNeon"><stop offset="0" stopColor="#ff2030" stopOpacity={0.7} /><stop offset="1" stopColor="#ff2030" stopOpacity={0} /></radialGradient>
          </defs>
          {p.mekan === "depo" ? <SahneDepo c={cam} t={t} f={f} karanlik={!!p.karanlik} kapi={p.kapiAci ? kf1(p.kapiAci, t, 0) : undefined} ordu={p.ordu} twerk={kf1(p.twerk, t, 0)} radyo={kf1(p.radyo, t, 0)} y={p.depoYaratik ?? {}} kacis={!!p.kacis} koli={p.koli} siluet={p.siluet} aslan={p.aslan ? kf(p.aslan, t, [0, -8.9, 0, 0, 0, 0, 1]) : undefined} ara={p.kacis ? <KacisKar p={p.kacis as Prm} c={cam} t={t} f={f} fps={fps} /> : null} /> : (
          <Sahne c={cam} t={t} f={f} yaratik={ya} yaratikGor={yaG} marketFlas={1} egik={kf1(p.yKafa, t, 0)} seg={kf1(p.ySeg, t, 0)} agiz={kf1(p.yAgiz, t, 0)} />)}
        </svg>
      </AbsoluteFill>
      {p.karanlik ? (() => {
        // B14: karanlık depo, tek ışık fener (konisi kamerayla gelir; titrer)
        const kar = kf1(p.karanlik, t, 0);
        const [fon, fx0, fy0] = kf(p.fener, t, [0, 540, 980]);
        const tit = kf1(p.fenerTit, t, 0);
        const flk = kf1(p.fenerSon, t, 1) * (tit > 0.5 && random(`fk${Math.floor(f / 2)}`) > 0.85 ? 0.55 : 1);
        const ax = fx0 + 14 * Math.sin(t * 1.3) + tit * 10 * Math.sin(t * 47), ay = fy0 + 10 * Math.sin(t * 1.7 + 1) + tit * 8 * Math.cos(t * 53);
        const on = fon * flk;
        const bg = on > 0.02
          ? `radial-gradient(ellipse 470px 520px at ${ax.toFixed(0)}px ${ay.toFixed(0)}px, rgba(0,0,0,${(kar * (1 - on) * 0.97).toFixed(3)}) 0%, rgba(0,0,0,${(kar * (1 - on * 0.72)).toFixed(3)}) 42%, rgba(1,1,4,${(kar * 0.975).toFixed(3)}) 78%)`
          : `rgba(1,1,4,${(kar * 0.985).toFixed(3)})`;
        const camT = { transform: `translate(${shX}px, ${shY}px) rotate(${roll}deg) scale(1.06)`, transformOrigin: "540px 960px", filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined };
        const bos = kuralBosluk(cam);
        return (
          <>
            <AbsoluteFill style={{ background: bg }} />
            {on > 0.02 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 360px 400px at ${ax.toFixed(0)}px ${ay.toFixed(0)}px, rgba(255,226,170,${(0.12 * on).toFixed(3)}) 0%, rgba(255,226,170,0) 70%)`, mixBlendMode: "screen" }} /> : null}
            {p.ordu && bos ? (
              <AbsoluteFill style={camT}>
                <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
                  <defs><clipPath id="ordGozClip"><path d={bos.d} /></clipPath><filter id="ordGozBl"><feGaussianBlur stdDeviation="6" /></filter></defs>
                  <g clipPath="url(#ordGozClip)">{orduCiz(cam, t, p.ordu, true)}</g>
                </svg>
              </AbsoluteFill>
            ) : null}
            {kf1(p.fenerEl, t, 0) > 0.01 ? (
              <AbsoluteFill style={{ transform: `translateY(${((1 - kf1(p.fenerEl, t, 0)) * 700).toFixed(0)}px)` }}>
                <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><FenerEl t={t} tit={tit} /><rect width={W} height={H} fill="#000" opacity={0.45 * kar} style={{ mixBlendMode: "multiply" }} /></svg>
              </AbsoluteFill>
            ) : null}
          </>
        );
      })() : null}
      {/* sis/derinlik: ufukta soğuk sis bandı */}

      {/* eller (düşüş) */}
      {el > 0.01 ? (
        <AbsoluteFill style={{ transform: `translateY(${(1 - el) * 900}px)` }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <g transform={`translate(${290 + elTit} ${1360 * nefes}) rotate(14) scale(1.75)`}><El s={-1} /></g>
            <g transform={`translate(${800 - elTit} ${1390 * nefes}) rotate(-12) scale(1.75)`}><El s={1} /></g>
            <rect width={W} height={H} fill="#2a3050" opacity={0.25} style={{ mixBlendMode: "multiply" }} />
          </svg>
        </AbsoluteFill>
      ) : null}
      {/* bacaklar + etek (oturarak geri itme) */}
      {bacak > 0.01 ? (
        <AbsoluteFill style={{ transform: `translateY(${(1 - bacak) * 1000}px)` }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <g transform="translate(540 0)">
              <Bacak s={-1} buk={b1} />
              <Bacak s={1} buk={b2} />
            </g>
            <Etek sal={8 * Math.sin(t * 6)} />
            <rect width={W} height={H} fill="#2a3050" opacity={0.22} style={{ mixBlendMode: "multiply" }} />
          </svg>
        </AbsoluteFill>
      ) : null}
      {kf1(p.kosEl, t, 0) > 0.01 ? (() => {
        // B9: Ece koşarken yumrukları kadrajın altından sırayla girip çıkar (hardal kazak kolu)
        const v = kf1(p.kosEl, t, 0), a = Math.sin(faz / 2);
        const yum = (sx: number, u: number, k: string) => {
          const up = Math.max(0, u);
          const x = 540 + sx * (330 - 70 * up), yy = 2060 - v * (120 + 420 * up);
          return (
            <g key={k} transform={`translate(${x} ${yy}) rotate(${sx * (18 - 22 * up)}) scale(${sx * 1.7} 1.7)`}>
              <path d="M -46 260 L -38 40 Q 0 22 40 40 L 50 260 Z" fill="#c8902a" stroke={O} strokeWidth={5} />
              <path d="M -40 70 Q 0 58 42 70" stroke="#a8741a" strokeWidth={6} fill="none" />
              <path d="M -36 48 L -38 20 Q 0 6 38 20 L 38 48 Z" fill="#f4ead0" stroke={O} strokeWidth={4} />
              <path d="M -40 18 Q -50 -40 -20 -58 Q 20 -70 42 -46 Q 54 -20 40 18 Z" fill="#f0c8a8" stroke={O} strokeWidth={5} />
              {[-24, -6, 12, 30].map((kx) => <path key={kx} d={`M ${kx - 8} -52 Q ${kx} -62 ${kx + 8} -52`} stroke="#d9a888" strokeWidth={3} fill="none" />)}
              <path d="M -38 -8 Q -16 -26 8 -18" stroke={O} strokeWidth={4} fill="none" />
            </g>
          );
        };
        return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${(1.2 + kos).toFixed(1)}px)` }}>{yum(-1, a, "l")}{yum(1, -a, "r")}<rect width={W} height={H} fill="#2a3050" opacity={0.18} style={{ mixBlendMode: "multiply" }} /></svg></AbsoluteFill>;
      })() : null}
      <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Sac v={kf1(p.sac, t, 9)} /></svg></AbsoluteFill>
      {/* kalp atışı: kenarlar nabızla kararır (korku) */}
      {kf1(p.kalp, t, 0) > 0.01 ? (() => { const k = kf1(p.kalp, t, 0), u = (t * 1.17) % 1, n = Math.exp(-u * 7) + 0.6 * Math.exp(-Math.max(0, u - 0.18) * 7) * (u > 0.18 ? 1 : 0);
        return <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 50% at 50% 46%, rgba(0,0,0,0) 30%, rgba(30,0,4,${(0.65 * k * n).toFixed(3)}) 100%)` }} />; })() : null}
      {/* renk: soğuk gece, kenar kararması, nefes buğusu titremesi, grenli */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) 45%, rgba(2,3,8,0.88) 100%)" }} />
      <AbsoluteFill style={{ background: `rgba(160,0,10,${(kf1(p.kirmizi, t, 0) * 0.25).toFixed(3)})`, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: kf1(p.karart, t, 0) }} />
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: kf1(p.flas, t, 0), mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ opacity: 0.08, backgroundImage: `radial-gradient(circle at ${(random(`gr${f}`) * 100).toFixed(1)}% ${(random(`gq${f}`) * 100).toFixed(1)}%, #fff 0.5px, transparent 1.2px)`, backgroundSize: "5px 5px" }} />
    </AbsoluteFill>
  );
};

export const Insert19: React.FC<{ kind: Insert19Kind; dur: number; text?: string[] }> = ({ text }) => <B8Fps text={text} />;
