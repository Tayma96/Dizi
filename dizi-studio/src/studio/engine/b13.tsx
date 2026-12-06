/* =====================================================================================
 * 7/24 Bölüm 12 (final; dosyalar 724-13-*) · Parça 1: "b13_wc": GİRMESİN -> hastane WC.
 *  görünümler (kurgu):
 *   acil      : B11 P4'ün son FPS karesi (b12_acil yeniden kullanılır): donmuş kare çözülür, el koldan "sıcak sobaya değmiş gibi" çekilir
 *   koridorOn : 2D koridor (KoridorFPS, gövdesiz kamera): Ece kapıların arasında, kameraya döner; serum askısı elinde
 *   wc        : WC ön cephe: iki kabin (sol boş, kapısı aralık; sağ Ece), yanda lavabolar; askı önce girer, teker takılır; kilit DOLU
 *   kabin     : kabin içi, belden yukarı Ece (klozette); arkada fayans, rezervuar paneli, yanlarda bölme, kâğıt, tutunma barı, acil ipi
 *   alt       : kabinin içinden yere yakın: kapının alt boşluğu; Ece'nin terlikleri önde; boşlukta adamın kunduraları
 *  Parça 2: zemin, ayna, oda* (gözetim odası gece->sabah), tel (telefon insert); wc görünümünde p.birikinti
 *  üstte: "SİZ SEÇTİNİZ · B · GİRMESİN" damgası (B11 seçim kartının mavi B rengi)
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { karakter, type KarCiz } from "./Inserts16";
import { sstep } from "./bocek";
import { kfYay } from "./canli";
import { Insert21, KoridorFPS, korKam, Monitor3, PerdePanel } from "./b12";
import { Ev724BG, Ev724FG, Ev724SalonBG, Ev724SalonFG } from "../sets/ev724";
import { Market724BG, Market724FG } from "../sets/market724";
import { Market724DisBG, Market724DisZemin } from "../sets/market724dis";
import { Cuce, type CuceKol } from "./cuce724";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
const prm = (text?: string[]): Prm => { try { return text?.[0] ? JSON.parse(text[0]) : {}; } catch { return {}; } };
const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) { const a = k[i], b = k[i + 1]; if (t < b[0]) { const u = sstep(a[0], b[0], t); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); } }
  return k[k.length - 1].slice(1);
};
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): T => { let v = def; for (const [a, x] of k ?? []) if (t >= a) v = x; return v; };
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** sıçma patlamaları (p.patla: [sn...]): 0..1, her patlamada keskin yükselip ~0,25 sn'de söner */
const patlaG = (p: Prm, tg: number): number => { let v = 0; for (const t of (p.patla ?? []) as number[]) { if (tg >= t && tg < t + 1.2) v = Math.max(v, Math.exp(-(tg - t) / 0.22)); } return v; };
const camT = (cx: number, cy: number, z: number, sx = 0, sy = 0, r = 0) => `translate(${540 + sx}px, ${960 + sy}px) rotate(${r}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`;
const kar = (k: KarCiz | null) => (k ? <>{k.govde}{k.on}</> : null);
/** kamera (cx, cy, z) dekor tuvalinin (1080×1920) içinde kalsın: görünen alan tuvali aşmaz; pay = titreme/sarsıntı genliği (ekran px) */
export const kadrajSinir = (cx: number, cy: number, z: number, pay = 4, acik = true) => {
  if (!acik) return { cx, cy, z };
  const zMin = Math.max((1080 + 2 * pay) / 1080, (1920 + 2 * pay) / 1920);
  const zz = Math.max(z, zMin);
  const w = (540 + pay) / zz, h = (960 + pay) / zz;
  return { cx: Math.min(1080 - w, Math.max(w, cx)), cy: Math.min(1920 - h, Math.max(h, cy)), z: zz };
};
const O = "#2b1d1a";
const SVG: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>
);

/* ------------------------------------------------------------------ serum askısı (tekerlekli), torba, damlalık, hortum */
type DirekCiz = { bx: number; by: number; ang: number; S: number; el: [number, number] | null; sal: number; ust?: boolean };
const Direk: React.FC<DirekCiz> = ({ bx, by, ang, S, el, sal, ust }) => {
  const H = 1180 * S;
  const tx = bx + Math.sin((ang * Math.PI) / 180) * H, ty = by - Math.cos((ang * Math.PI) / 180) * H;
  const bag = { x: tx + 18 * S, y: ty + 22 * S };
  const dr0 = { x: bag.x, y: bag.y + 250 * S };
  const ra = (sal * 2.5 * Math.PI) / 180;
  const dr = { x: tx + (dr0.x - tx) * Math.cos(ra) - (dr0.y - ty) * Math.sin(ra), y: ty + (dr0.x - tx) * Math.sin(ra) + (dr0.y - ty) * Math.cos(ra) };
  const hortum = el ? `M ${dr.x} ${dr.y + 50 * S} C ${dr.x + 10 * S + sal * 14 * S} ${dr.y + 260 * S}, ${el[0] + 120 * S - sal * 10 * S} ${el[1] - 160 * S}, ${el[0] + 6 * S} ${el[1] - 4 * S}` : `M ${dr.x} ${dr.y + 50 * S} q ${20 * S} ${200 * S} ${-10 * S} ${380 * S}`;
  return (
    <g>
      {/* hortum (askının önünde, ele iner) */}
      <path d={hortum} stroke="#eef6fa" strokeWidth={4.2 * S + 1} fill="none" opacity={0.85} />
      <path d={hortum} stroke="#9ab8c8" strokeWidth={1.4 * S + 0.6} fill="none" opacity={0.7} />
      {/* direk */}
      {ust ? null : (
        <g transform={`translate(${bx} ${by}) rotate(${ang})`}>
          <ellipse cx={0} cy={6 * S} rx={130 * S} ry={22 * S} fill="#000" opacity={0.22} />
          {[-1, 1].map((sg) => <path key={sg} d={`M 0 ${-30 * S} L ${sg * 115 * S} ${-4 * S}`} stroke="#7a8288" strokeWidth={14 * S} strokeLinecap="round" />)}
          <path d={`M 0 ${-30 * S} L ${-40 * S} ${-8 * S} M 0 ${-30 * S} L ${48 * S} ${-10 * S}`} stroke="#5a6268" strokeWidth={12 * S} strokeLinecap="round" />
          {[-115, 115, -40, 48].map((xx, i) => <circle key={i} cx={xx * S} cy={(i < 2 ? 2 : -2) * S} r={11 * S} fill="#2a2e32" stroke={O} strokeWidth={2.5 * S} />)}
        </g>
      )}
      <path d={`M ${bx} ${by - 30 * S} L ${tx} ${ty}`} stroke="#9aa2a8" strokeWidth={15 * S} strokeLinecap="round" />
      <path d={`M ${bx + 3 * S} ${by - 30 * S} L ${tx + 3 * S} ${ty}`} stroke="#e8eef0" strokeWidth={4 * S} opacity={0.6} />
      {/* kanca kolları */}
      <path d={`M ${tx - 50 * S} ${ty + 4 * S} Q ${tx} ${ty - 16 * S} ${tx + 50 * S} ${ty + 4 * S}`} stroke="#8a9298" strokeWidth={8 * S} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${sal * 2.5} ${tx} ${ty})`}>
      {/* torba: yarı saydam, etiket, sıvı seviyesi */}
      <path d={`M ${bag.x - 52 * S} ${bag.y + 12 * S} L ${bag.x + 52 * S} ${bag.y + 12 * S} L ${bag.x + 46 * S} ${bag.y + 200 * S} Q ${bag.x} ${bag.y + 226 * S} ${bag.x - 46 * S} ${bag.y + 200 * S} Z`} fill="#e8f4fa" fillOpacity={0.55} stroke="#8ab0c8" strokeWidth={3.5 * S} />
      <path d={`M ${bag.x - 48 * S} ${bag.y + 92 * S} L ${bag.x + 48 * S} ${bag.y + 92 * S} L ${bag.x + 46 * S} ${bag.y + 200 * S} Q ${bag.x} ${bag.y + 226 * S} ${bag.x - 46 * S} ${bag.y + 200 * S} Z`} fill="#cfe6f2" opacity={0.6} />
      <rect x={bag.x - 30 * S} y={bag.y + 40 * S} width={60 * S} height={42 * S} fill="#ffffff" opacity={0.85} />
      <rect x={bag.x - 24 * S} y={bag.y + 50 * S} width={40 * S} height={5 * S} fill="#4a6a8a" opacity={0.7} />
      <rect x={bag.x - 24 * S} y={bag.y + 62 * S} width={30 * S} height={4 * S} fill="#4a6a8a" opacity={0.5} />
      {/* damlalık */}
      <rect x={dr0.x - 11 * S} y={dr0.y - 26 * S} width={22 * S} height={70 * S} rx={6 * S} fill="#eef8fc" fillOpacity={0.6} stroke="#8ab0c8" strokeWidth={2.5 * S} />
      <path d={`M ${dr0.x} ${bag.y + 214 * S} L ${dr0.x} ${dr0.y - 26 * S}`} stroke="#d8eaf2" strokeWidth={4 * S} />
      </g>
    </g>
  );
};
/** karakterin serum askısı: q.direk = [[t, dx, kalk, egim]] (rig birimi, ayak noktasına göre); q.direkEl = "L" | "R" */
const direkHazirla = (q: Prm, tg: number): { q: Prm; d: DirekCiz | null } => {
  if (!q.direk) return { q, d: null };
  const [x, y, size] = kf(q.yer, tg, [540, 1850, 1200]);
  const S = size / 1000;
  const [dx, kalk, egim, sal0] = kf(q.direk, tg, [-260, 0, 0, 0]);
  const sal = sal0 * Math.sin(tg * 7.5) + 0.25 * sal0 * Math.sin(tg * 19);   // sallanma / titreme
  const bx = x + dx * S, by = y - kalk * S;
  const tutY = (q.direkTut ?? 540) as number;
  const hx = bx + Math.sin((egim * Math.PI) / 180) * tutY * S, hy = by - Math.cos((egim * Math.PI) / 180) * tutY * S;
  const yan = (q.direkEl ?? "L") as string;
  const rel = [[0, (hx - x) / S + (yan === "L" ? 8 : -8), (hy - y) / S]];
  const q2 = { ...q, elGoreli: true, [yan === "L" ? "elL" : "elR"]: rel, [yan === "L" ? "elPozL" : "elPozR"]: [[0, "tut"]] };
  if (q.direkBirak !== undefined && tg >= q.direkBirak) { delete q2[yan === "L" ? "elL" : "elR"]; }
  const elX = hx, elY = hy + 40 * S;
  return { q: q2, d: { bx, by, ang: egim, S, el: q.direkBirak !== undefined && tg >= q.direkBirak ? (q.elL && q.elGoreli ? (() => { const r = kf(q.elL, tg, [0, 0]); return [x + r[0] * S, y + r[1] * S] as [number, number]; })() : null) : [elX, elY], sal } };
};

/* ------------------------------------------------------------------ damga: SİZ SEÇTİNİZ · B · GİRMESİN */
const Damga: React.FC<{ t: number; a: number; f: number }> = ({ t, a, f }) => {
  if (t < 0 || a <= 0.01) return null;
  const s = t < 0.12 ? 1.9 - 0.9 * (t / 0.12) : 1 + 0.05 * Math.exp(-(t - 0.12) * 10) * Math.cos((t - 0.12) * 46);
  const sx = t < 0.35 ? (random(`dg${f}`) - 0.5) * 10 * (1 - t / 0.35) : 0;
  return (
    <SVG style={{ opacity: a }}>
      <defs>
        <filter id="b13murekkep"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} /><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.3 1.75" /><feComposite in="SourceGraphic" operator="in" /></filter>
      </defs>
      <g transform={`translate(${540 + sx} 520) rotate(-6) scale(${s})`}>
        <rect x={-400} y={-170} width={800} height={340} rx={30} fill="rgba(10,30,100,0.42)" />
        <g filter="url(#b13murekkep)">
          <rect x={-400} y={-170} width={800} height={340} rx={30} fill="none" stroke="#8ab4ff" strokeWidth={18} />
          <rect x={-370} y={-140} width={740} height={280} rx={18} fill="none" stroke="#8ab4ff" strokeWidth={6} />
          <text x={0} y={-74} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={54} letterSpacing={10} fill="#dde8ff">SİZ SEÇTİNİZ</text>
          <text x={0} y={84} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={112} fill="#8ab4ff">B · GİRMESİN</text>
        </g>
      </g>
    </SVG>
  );
};

/* ------------------------------------------------------------------ ortam katmanı: ışıkta süzülen toz zerreleri */
const Toz: React.FC<{ tg: number; x0: number; y0: number; w: number; h: number; n?: number; a?: number; seed?: string }> = ({ tg, x0, y0, w, h, n = 16, a = 0.5, seed = "t" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const rx = random(`${seed}x${i}`), ry = random(`${seed}y${i}`), rs = random(`${seed}s${i}`);
      const x = x0 + ((rx * w + tg * (6 + rs * 10) + 18 * Math.sin(tg * (0.4 + rs * 0.5) + i)) % w + w) % w;
      const y = y0 + ((ry * h - tg * (4 + rs * 6)) % h + h) % h;
      return <circle key={i} cx={x} cy={y} r={1.6 + rs * 2.2} fill="#ffffff" opacity={a * (0.35 + 0.65 * Math.abs(Math.sin(tg * 0.7 + i)))} />;
    })}
  </g>
);

/* ------------------------------------------------------------------ WC: dış oda (solda lavabolar + tabela, sağda iki kabin) */
const FAY = "#dfe6e4", FAYG = "#b8c4c2";
const LAM = "#7fa8b0", LAMG = "#5f8890", LAMK = "#4a6c74";
const Fayans: React.FC<{ x0: number; y0: number; x1: number; y1: number; d?: number; renk?: string; derz?: string }> = ({ x0, y0, x1, y1, d = 74, renk = FAY, derz = FAYG }) => {
  const l: React.ReactNode[] = [];
  for (let x = x0; x <= x1; x += d) l.push(<path key={`v${x}`} d={`M ${x} ${y0} V ${y1}`} stroke={derz} strokeWidth={2.4} />);
  for (let y = y0; y <= y1; y += d) l.push(<path key={`h${y}`} d={`M ${x0} ${y} H ${x1}`} stroke={derz} strokeWidth={2.4} />);
  return <g><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={renk} />{l}</g>;
};
/** kabin kapısı (dışarıdan): x0..x1, üst y0, alt y1; acik 0..1 (dışa açılır); kilit: 0 BOŞ (yeşil) / 1 DOLU (kırmızı) */
const KabinKapisi: React.FC<{ x0: number; x1: number; y0: number; y1: number; acik: number; kilit: number; menteseSag?: boolean }> = ({ x0, x1, y0, y1, acik, kilit, menteseSag }) => {
  const w = x1 - x0, a = (acik * 95 * Math.PI) / 180;
  const gw = w * Math.cos(a), buyu = 1 + 0.22 * Math.sin(a);
  const hx = menteseSag ? x1 : x0, sg = menteseSag ? -1 : 1;
  const ex = hx + sg * gw, ey0 = y0 - (buyu - 1) * 260, ey1 = y1 + (buyu - 1) * 120;
  const poly = `M ${hx} ${y0} L ${ex} ${ey0} L ${ex} ${ey1} L ${hx} ${y1} Z`;
  const kx = hx + sg * gw * 0.86, ky = y0 + (y1 - y0) * 0.47;
  return (
    <g>
      <path d={poly} fill={acik > 0.5 ? LAMG : LAM} stroke={LAMK} strokeWidth={4} />
      <path d={`M ${hx + sg * gw * 0.04} ${y0 + 14} L ${ex - sg * gw * 0.04} ${ey0 + 14}`} stroke="#ffffff" strokeWidth={3} opacity={0.25} />
      {acik < 0.6 ? (
        <g>
          <circle cx={kx} cy={ky} r={17} fill="#c8ccd0" stroke="#5a6064" strokeWidth={3} />
          <path d={`M ${kx - 11} ${ky - 7} A 13 13 0 0 1 ${kx + 11} ${ky - 7} Z`} fill={kilit > 0.5 ? "#d8302a" : "#2aa84a"} />
          <rect x={kx - 4 - (menteseSag ? -16 : 16)} y={ky + 22} width={26} height={10} rx={4} fill="#c8ccd0" stroke="#5a6064" strokeWidth={2} />
        </g>
      ) : null}
    </g>
  );
};
/** musluk: gövde + ağız; damla (her ~1,1 sn) ve lavabo halkası */
const Musluk: React.FC<{ x: number; y: number; tg: number; damla?: boolean }> = ({ x, y, tg, damla }) => {
  const P = 1.1, u = ((tg % P) + P) % P / P;
  const dy = u < 0.55 ? 0 : ((u - 0.55) / 0.3) ** 2 * 70;
  return (
    <g>
      <rect x={x - 12} y={y - 70} width={24} height={60} rx={6} fill="#c8d0d4" stroke="#6a7276" strokeWidth={3} />
      <path d={`M ${x} ${y - 62} q 0 -26 30 -26 q 22 0 22 30`} stroke="#c8d0d4" strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={`M ${x} ${y - 62} q 0 -26 30 -26 q 22 0 22 30`} stroke="#eef4f6" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      <rect x={x - 22} y={y - 82} width={44} height={12} rx={5} fill="#b0b8bc" stroke="#6a7276" strokeWidth={2.5} />
      {damla ? (
        <g>
          {u < 0.85 ? <ellipse cx={x + 52} cy={y - 28 + dy + 4 * Math.min(1, u / 0.55)} rx={4.2} ry={4.2 + 2 * Math.min(1, u / 0.55)} fill="#e8f6ff" stroke="#7aa8c4" strokeWidth={1.6} /> : null}
          {u >= 0.85 ? <ellipse cx={x + 52} cy={y + 46} rx={8 + (u - 0.85) * 160} ry={2 + (u - 0.85) * 30} fill="none" stroke="#9ec4d8" strokeWidth={2} opacity={1 - (u - 0.85) / 0.15} /> : null}
        </g>
      ) : null}
    </g>
  );
};
const WcDis: React.FC<{ p: Prm; tg: number; f: number; ece: KarCiz | null; d: DirekCiz | null; ic: boolean }> = ({ p, tg, ece, d, ic }) => {
  const acSag = kf1(p.wcKapi, tg, 0.04);
  const kilit = tg >= (p.wcDolu ?? 999) ? 1 : 0;
  const tit = 0.97 + 0.03 * Math.sin(tg * 50) * Math.sin(tg * 7.3);   // floresan: sabit, yalnız çok hafif vızıltı
  const Y0 = 520, Y1 = 1540, ALT = 1660;
  const K1 = [250, 610], K2 = [640, 1000];
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13tav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8d4d2" /><stop offset="1" stopColor="#9aa8a6" /></linearGradient>
          <linearGradient id="b13zem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e9896" /><stop offset="1" stopColor="#5e6866" /></linearGradient>
          <radialGradient id="b13isik" cx="0.55" cy="0.12" r="0.75"><stop offset="0" stopColor="#f4fff8" stopOpacity={0.3 * tit} /><stop offset="1" stopColor="#f4fff8" stopOpacity={0} /></radialGradient>
          <radialGradient id="b13isik2" cx="0.5" cy="0.1" r="0.7"><stop offset="0" stopColor="#f4fff8" stopOpacity={0.28 * tit} /><stop offset="1" stopColor="#f4fff8" stopOpacity={0} /></radialGradient>
          <filter id="b13bl"><feGaussianBlur stdDeviation="14" /></filter>
        </defs>
        {/* arka duvar (lavabolardan kabinlere kesintisiz) + tavan + iki floresan */}
        <Fayans x0={-740} y0={0} x1={1080} y1={ALT} />
        <rect x={-740} y={0} width={1820} height={190} fill="url(#b13tav)" />
        {[[-560, -160], [410, 830]].map(([a, b]) => <g key={a}><rect x={a} y={150} width={b - a} height={26} rx={8} fill="#f2fff6" opacity={tit} /><rect x={a} y={150} width={b - a} height={26} rx={8} fill="#f2fff6" opacity={0.5 * tit} filter="url(#b13bl)" /></g>)}
        {/* zemin */}
        <rect x={-740} y={ALT} width={1820} height={260} fill="url(#b13zem)" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M -740 ${ALT + 30 + i * i * 22 + i * 30} H 1080`} stroke="#4e5856" strokeWidth={2.5} opacity={0.6} />)}
        {Array.from({ length: 22 }, (_, i) => <path key={`z${i}`} d={`M ${540 + (i - 14) * 90} ${ALT} L ${540 + (i - 14) * 260} 1920`} stroke="#4e5856" strokeWidth={2.5} opacity={0.6} />)}
        <ellipse cx={560} cy={1800} rx={54} ry={18} fill="#3a4240" stroke="#22282a" strokeWidth={3} />
        {[-30, -15, 0, 15, 30].map((x) => <path key={x} d={`M ${560 + x} 1788 V 1812`} stroke="#22282a" strokeWidth={3} />)}
        {p.birikinti ? <Birikinti x={820} y={1735} s={0.62} sy={0.75} /> : null}
        {/* LAVABOLAR: tezgâh, iki lavabo, sabunluklar, kâğıt havlu, çöp kovası */}
        <rect x={-640} y={1140} width={800} height={40} rx={6} fill="#e8ecec" stroke="#8a9492" strokeWidth={3} />
        <rect x={-640} y={1180} width={800} height={70} fill="#c8d0ce" stroke="#8a9492" strokeWidth={3} />
        <path d="M -640 1250 H 160" stroke="#000" strokeWidth={10} opacity={0.12} />
        {[-420, -120].map((x) => <g key={x}><ellipse cx={x} cy={1150} rx={110} ry={18} fill="#f6f8f8" stroke="#8a9492" strokeWidth={3} /><ellipse cx={x} cy={1152} rx={86} ry={11} fill="#d8e0e2" /><circle cx={x} cy={1153} r={6} fill="#7a8486" /></g>)}
        <Musluk x={-450} y={1132} tg={tg} />
        <Musluk x={-150} y={1132} tg={tg} damla />
        {[-420, -120].map((x) => <g key={`s${x}`}><rect x={x - 26} y={930} width={52} height={86} rx={10} fill="#f2f2ee" stroke="#8a9492" strokeWidth={3} /><rect x={x - 12} y={1016} width={24} height={14} rx={3} fill="#9aa4a6" /></g>)}
        {/* TABELA: telefonda okunur */}
        <g>
          <rect x={-582} y={245} width={724} height={250} rx={16} fill="#000" opacity={0.15} transform="translate(8 10)" />
          <rect x={-582} y={245} width={724} height={250} rx={16} fill="#fbfbf6" stroke="#2a6a9a" strokeWidth={8} />
          <rect x={-582} y={245} width={724} height={54} rx={14} fill="#2a6a9a" />
          <text x={-220} y={285} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={30} letterSpacing={6} fill="#ffffff">UYARI</text>
          <text x={-220} y={370} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={60} fill="#1a3a5a">LÜTFEN ELLERİNİZİ</text>
          <text x={-220} y={452} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={66} fill="#1a3a5a">YIKAYINIZ</text>
        </g>
        <rect x={110} y={830} width={92} height={150} rx={10} fill="#eef0f0" stroke="#8a9492" strokeWidth={3} />
        <path d="M 130 980 L 130 1004 L 182 1004 L 182 980" fill="#fafaf6" stroke="#9a9a92" strokeWidth={2} />
        <path d="M 120 1480 L 210 1480 L 200 1660 L 130 1660 Z" fill="#8a9496" stroke="#5a6264" strokeWidth={3} />
        <rect x={114} y={1468} width={102} height={18} rx={5} fill="#6a7476" />
        {/* kabin bölmeleri (tavana kadar değil) */}
        <rect x={232} y={Y0 - 26} width={786} height={26} fill={LAMK} />
        {[232, 622, 1000].map((x) => <g key={x}><rect x={x} y={Y0 - 26} width={18} height={Y1 - Y0 + 26} fill={LAMK} /><rect x={x + 2} y={Y1} width={14} height={ALT - Y1} fill="#b8c0c4" stroke="#6a7276" strokeWidth={2} /></g>)}
        {/* sol kabin: aralık ve boş */}
        <rect x={K1[0]} y={Y0} width={K1[1] - K1[0]} height={Y1 - Y0} fill="#2a3234" />
        <rect x={K1[0]} y={Y1} width={K1[1] - K1[0]} height={ALT - Y1} fill="#3a4442" />
        <path d={`M 360 1420 Q 340 1300 420 1290 L 500 1290 Q 560 1300 540 1420 Q 520 1520 450 1520 Q 380 1520 360 1420 Z`} fill="#c8cccc" opacity={0.35} />
        <KabinKapisi x0={K1[0]} x1={K1[1]} y0={Y0} y1={Y1} acik={0.32} kilit={0} />
        {acSag > 0.05 ? (
          <g>
            <rect x={K2[0]} y={Y0} width={K2[1] - K2[0]} height={ALT - Y0} fill="#c8d2d0" />
            <Fayans x0={K2[0]} y0={Y0} x1={K2[1]} y1={1500} d={62} renk="#d4dcda" derz="#a8b4b2" />
            <rect x={K2[0]} y={1500} width={K2[1] - K2[0]} height={ALT - 1500} fill="#7a8482" />
            <rect x={770} y={1010} width={100} height={64} rx={6} fill="#b8c0c4" stroke="#6a7276" strokeWidth={3} />
            <path d={`M 740 1420 Q 730 1330 800 1320 L 840 1320 Q 910 1330 900 1420 Q 890 1500 820 1500 Q 750 1500 740 1420 Z`} fill="#f2f4f4" stroke="#8a9294" strokeWidth={3} />
            {/* eşik: tekerin takıldığı kabin eşiği */}
            <rect x={K2[0]} y={ALT - 10} width={K2[1] - K2[0]} height={14} fill="#9aa2a4" stroke="#5a6264" strokeWidth={2} />
          </g>
        ) : null}
        <rect x={1022} y={760} width={50} height={130} fill="#f6f4ea" stroke="#8a8a7a" strokeWidth={2} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 1028 ${780 + i * 18} h 36`} stroke="#6a6a5a" strokeWidth={2} opacity={0.6} />)}
        <rect x={-740} y={0} width={1820} height={1920} fill="url(#b13isik)" />
        <rect x={-740} y={0} width={900} height={1300} fill="url(#b13isik2)" />
        <Toz tg={tg} x0={-640} y0={220} w={1600} h={1200} n={26} a={0.4} seed="wc" />
      </SVG>
      {ic ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(${Y0}px ${1080 - K2[1]}px 0px ${K2[0]}px)` }}><SVG>{d ? <Direk {...d} /> : null}</SVG>{kar(ece)}</div> : null}
      <SVG><KabinKapisi x0={K2[0]} x1={K2[1]} y0={Y0} y1={Y1} acik={acSag} kilit={kilit} menteseSag /></SVG>
      {!ic ? <><SVG>{d ? <Direk {...d} /> : null}</SVG>{kar(ece)}</> : null}
    </>
  );
};

/* ------------------------------------------------------------------ kabin içi: Ece klozette (MS: dizlere kadar; MCU: göğüs-baş) */
/** oturan Ece'nin bacakları (önden; rig birimi): u=0 ayaklar yerde, u=1 dizler göğüste (ayaklar klozet kenarında) */
const Bacaklar: React.FC<{ u: number; x: number; y: number; S: number; ten: string; golge: string; onluk: string; terlik: string }> = ({ u, x, y, S, ten, golge, onluk, terlik }) => {
  const e = u * u * (3 - 2 * u);
  const kY = 700 - 235 * e, fY = 915 - 275 * e;
  const left = x - 200 * S, top = y - 980 * S;
  const gTop = 585 - (585 - (kY - 48)) * e, gHem = kY - 6 + 126 * e;
  return (
    <SVG>
      <g transform={`translate(${left} ${top}) scale(${S})`}>
        {/* klozet önü (ayaklar yerdeyken bacakların arasında) */}
        <path d={`M 128 ${700 + 40 * e} Q 200 ${760 + 30 * e} 272 ${700 + 40 * e} L 258 ${880 - 150 * e} Q 200 ${900 - 150 * e} 142 ${880 - 150 * e} Z`} fill="#eef2f2" stroke="#8a9294" strokeWidth={4} opacity={1 - 0.6 * e} />
        {[[156, -1], [244, 1]].map(([kx, sd]) => {
          const ax = kx + sd * (4 - 10 * e), fx = 150 + (sd > 0 ? 100 : 0) + sd * 6 * e;
          return (
            <g key={kx}>
              {/* uyluk (kısalmış) */}
              <path d={`M ${kx - 44} ${600} L ${kx - 40} ${kY} L ${kx + 40} ${kY} L ${kx + 44} ${600} Z`} fill={ten} stroke={O} strokeWidth={5} strokeLinejoin="round" />
              {/* baldır: dizden bileğe incelir */}
              <path d={`M ${kx - 36} ${kY + 14} Q ${kx - 40} ${kY + (fY - kY) * 0.4} ${ax - 22} ${fY - 34} L ${ax + 22} ${fY - 34} Q ${kx + 40} ${kY + (fY - kY) * 0.4} ${kx + 36} ${kY + 14} Z`} fill={ten} stroke={O} strokeWidth={5} strokeLinejoin="round" />
              <path d={`M ${kx + sd * 26} ${kY + 30} Q ${kx + sd * 30} ${kY + (fY - kY) * 0.45} ${ax + sd * 14} ${fY - 44}`} stroke={golge} strokeWidth={8} fill="none" opacity={0.55} />
              {/* diz kapağı */}
              <ellipse cx={kx} cy={kY + 6} rx={40} ry={32} fill={ten} stroke={O} strokeWidth={5} />
              <path d={`M ${kx - 18} ${kY + 2} Q ${kx} ${kY - 10} ${kx + 18} ${kY + 2}`} stroke={golge} strokeWidth={4} fill="none" />
              {/* hastane terliği (önden) */}
              <path d={`M ${fx - 40} ${fY - 30} Q ${fx - 46} ${fY + 6} ${fx - 30} ${fY + 14} L ${fx + 30} ${fY + 14} Q ${fx + 46} ${fY + 6} ${fx + 40} ${fY - 30} Q ${fx} ${fY - 46} ${fx - 40} ${fY - 30} Z`} fill={terlik} stroke={O} strokeWidth={5} />
              <path d={`M ${fx - 38} ${fY - 18} Q ${fx} ${fY - 34} ${fx + 38} ${fY - 18}`} stroke="#ffffff" strokeWidth={4} opacity={0.5} fill="none" />
            </g>
          );
        })}
        {/* önlük eteği: kucakta (u=0) / dizlerin üstüne kaymış (u=1) */}
        <path d={`M 98 ${gTop} Q 200 ${gTop - 20} 302 ${gTop} L 300 ${gHem - 8} Q 272 ${gHem + 10} 244 ${gHem} Q 200 ${gHem + 16 - 30 * e} 156 ${gHem} Q 128 ${gHem + 10} 100 ${gHem - 8} Z`} fill={onluk} stroke={O} strokeWidth={5} strokeLinejoin="round" />
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={118 + (i % 5) * 42 + (Math.floor(i / 5) % 2) * 20} cy={gTop + 22 + Math.floor(i / 5) * 46} r={3.4} fill="#4a6a8a" opacity={0.5} />)}
        <path d={`M 200 ${gTop + 8} L 200 ${gHem - 4} M 150 ${gTop + 14} Q 160 ${(gTop + gHem) / 2} 152 ${gHem - 6}`} stroke="#000" strokeWidth={4} opacity={0.12} fill="none" />
      </g>
    </SVG>
  );
};
/** önlüğün yakası burna çekilir (rig birimi): v 0..1 */
const Yaka: React.FC<{ v: number; x: number; y: number; S: number; onluk: string }> = ({ v, x, y, S, onluk }) => {
  if (v <= 0.01) return null;
  const left = x - 200 * S, top = y - 980 * S;
  const yt = 345 - 100 * v;
  return (
    <SVG>
      <g transform={`translate(${left} ${top}) scale(${S})`}>
        <path d={`M 134 352 Q 140 ${yt + 30} 172 ${yt + 4} Q 200 ${yt - 8} 228 ${yt + 4} Q 260 ${yt + 30} 266 352 Z`} fill={onluk} stroke={O} strokeWidth={4.5} strokeLinejoin="round" />
        <path d={`M 160 ${yt + 22} Q 200 ${yt + 40} 240 ${yt + 22} M 150 ${yt + 56} Q 200 ${yt + 72} 250 ${yt + 56}`} stroke="#000" strokeWidth={3.5} opacity={0.13} fill="none" />
        {[0, 1, 2].map((i) => <circle key={i} cx={168 + i * 32} cy={yt + 46 + (i % 2) * 18} r={3} fill="#4a6a8a" opacity={0.5} />)}
      </g>
    </SVG>
  );
};
const KabinIc: React.FC<{ tg: number; ece: KarCiz | null; d: DirekCiz | null; bacak: React.ReactNode; yaka: React.ReactNode }> = ({ tg, ece, d, bacak, yaka }) => {
  const tit = 0.97 + 0.03 * Math.sin(tg * 50) * Math.sin(tg * 7.3);
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13kab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="0.55" stopColor="#000" stopOpacity={0.1} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
          <linearGradient id="b13bolL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={LAMG} /><stop offset="1" stopColor={LAM} /></linearGradient>
          <linearGradient id="b13bolR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={LAMG} /><stop offset="1" stopColor={LAM} /></linearGradient>
        </defs>
        <Fayans x0={-200} y0={-200} x1={1300} y1={2300} d={96} renk="#d6dedc" derz="#adb9b7" />
        <rect x={-200} y={-200} width={1500} height={560} fill="#f4fff8" opacity={0.16 * tit} />
        {/* rezervuar paneli + uyarı etiketi */}
        <rect x={430} y={470} width={220} height={140} rx={14} fill="#c4ccd0" stroke="#6a7276" strokeWidth={4} />
        <rect x={452} y={492} width={84} height={96} rx={10} fill="#dde3e6" stroke="#7a8286" strokeWidth={3} />
        <rect x={546} y={492} width={84} height={96} rx={10} fill="#dde3e6" stroke="#7a8286" strokeWidth={3} />
        <rect x={660} y={490} width={150} height={78} rx={6} fill="#f8f6ee" stroke="#9a9888" strokeWidth={2} />
        <text x={735} y={522} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={16} fill="#4a4a3a">LÜTFEN KÂĞIT</text>
        <text x={735} y={548} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={16} fill="#4a4a3a">HAVLU ATMAYINIZ</text>
        {/* klozet: kapak arkada, oturak kenarı kalçanın iki yanında */}
        <path d="M 378 1240 Q 540 1180 702 1240 L 690 1470 L 390 1470 Z" fill="#eef2f2" stroke="#8a9294" strokeWidth={4} />
        <path d="M 330 1500 Q 316 1560 380 1580 L 700 1580 Q 764 1560 750 1500 Q 540 1460 330 1500 Z" fill="#f4f6f6" stroke="#8a9294" strokeWidth={4} />
        <path d="M 340 1508 Q 540 1476 740 1508" stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.8} />
        {/* sol bölme: kâğıt tutucu */}
        <path d="M -200 -200 L 255 260 L 255 2300 L -200 2300 Z" fill="url(#b13bolL)" />
        <path d="M 255 260 L 255 2300" stroke={LAMK} strokeWidth={6} />
        <rect x={150} y={1290} width={84} height={90} rx={12} fill="#c4ccd0" stroke="#6a7276" strokeWidth={3} />
        <ellipse cx={192} cy={1370} rx={44} ry={36} fill="#f6f6f2" stroke="#9a9a92" strokeWidth={3} />
        <path d={`M 170 1400 Q ${174 + 2 * Math.sin(tg * 1.3)} 1480 160 1550 L 206 1550 Q 214 1480 210 1400`} fill="#f6f6f2" stroke="#9a9a92" strokeWidth={2} />
        {/* sağ bölme: tutunma barı (oturma yüksekliğinde) + kırmızı acil ipi */}
        <path d="M 1280 -200 L 825 260 L 825 2300 L 1280 2300 Z" fill="url(#b13bolR)" />
        <path d="M 825 260 L 825 2300" stroke={LAMK} strokeWidth={6} />
        <path d="M 836 1262 L 980 1206" stroke="#8a9296" strokeWidth={8} strokeLinecap="round" opacity={0.6} transform="translate(4 18)" />
        <path d="M 836 1262 L 980 1206" stroke="#c4ccd0" strokeWidth={22} strokeLinecap="round" />
        <path d="M 836 1262 L 980 1206" stroke="#eef2f4" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        {[[842, 1262], [972, 1210]].map(([a, b]) => <rect key={a} x={a - 9} y={b - 6} width={18} height={30} rx={4} fill="#9aa2a6" />)}
        <rect x={884} y={600} width={34} height={26} rx={5} fill="#e8e8e2" stroke="#8a8a82" strokeWidth={2} />
        <path d={`M 901 626 Q ${902 + 3 * Math.sin(tg * 0.9)} 820 ${900 + 4 * Math.sin(tg * 0.9 + 0.5)} 1020`} stroke="#d02a2a" strokeWidth={5} fill="none" />
        <rect x={888 + 4 * Math.sin(tg * 0.9 + 0.5)} y={1016} width={24} height={48} rx={8} fill="#d02a2a" stroke="#7a1414" strokeWidth={3} />
        <rect x={-200} y={-200} width={1500} height={2500} fill="url(#b13kab)" />
        <Toz tg={tg} x0={260} y0={300} w={560} h={900} n={14} a={0.35} seed="kb" />
      </SVG>
      <SVG>{d ? <Direk {...d} ust /> : null}</SVG>
      {ece ? ece.govde : null}
      {bacak}
      {yaka}
      {ece ? ece.on : null}
    </>
  );
};

/* ------------------------------------------------------------------ TABAN POV: kabinin içinden, fayansta; kapının alt boşluğu ince bir şerit */
const GY0 = 700, GY1 = 890;                                  // kapının alt kenarı / eşik (boşluk ≈ kadrajın %10'u)
const tabanY = (s: number) => GY0 - 6 + 196 * s;             // uzaklık -> taban çizgisi (kamera yerde: uzak = ufka yakın)
type Ayak = { x: number; s: number; k: number; yon: number };
const Kundura: React.FC<{ a: Ayak; sag: boolean; pan: number; comel: number; bag: number; burun: number; surt: number; tg: number }> = ({ a, sag, pan, comel, bag, burun, surt, tg }) => {
  const { x, s, k, yon } = a;
  const y = tabanY(s) - k * 56 * s;
  const prof = Math.abs(yon) >= 0.5;
  const sx = prof ? Math.sign(yon) * (0.55 + 0.45 * Math.min(1, (Math.abs(yon) - 0.5) * 2)) : 1 - Math.abs(yon) * 0.7;
  const rot = (sag ? burun : 0) + (prof ? Math.sign(yon) * k * -14 : 0);
  const ten = "#d9d2c6", tenG = "#b4aa9c", pant = "#2c2a2e", pantA = "#4a4850";
  // pantolon: bel (üst kenar) yukarıdan iner, paça yığılır
  const pe = pan * pan;
  const etek = -150 + 130 * pan;                 // paça alt kenarı
  const bel = -900 + 790 * pe;                   // pantolonun üst kenarı (bel): 1'de yığın
  const gen = 1 + 0.55 * pan;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx * s * 1.15} ${s * 1.15 * (1 + 0.06 * comel)})`}>
      {/* temas gölgesi */}
      <ellipse cx={0} cy={4 + k * 46} rx={128 - 40 * k} ry={14} fill="#000" opacity={0.4 - 0.25 * k} />
      {/* çıplak, soluk bilek/baldır (çorapsız) */}
      <path d={`M -66 -600 L -60 -86 Q 0 -74 60 -86 L 68 -600 Z`} fill={ten} stroke={O} strokeWidth={4} transform={`translate(${comel * 10} 0)`} />
      <path d="M -20 -180 l -4 -12 M 6 -210 l -3 -14 M 20 -160 l -4 -12 M -10 -250 l -4 -12" stroke="#5a4a3a" strokeWidth={2} opacity={0.6} />
      <path d="M 44 -560 L 46 -100" stroke={tenG} strokeWidth={10} opacity={0.6} /><path d="M -60 -96 Q 0 -110 60 -96" stroke={tenG} strokeWidth={6} fill="none" opacity={0.7} />
      {prof ? (
        /* profil: burun +x yönünde */
        <g>
          <path d="M -120 0 L 112 0 Q 140 -8 132 -36 Q 112 -66 40 -76 L -8 -112 L -104 -112 Q -128 -64 -120 0 Z" fill="#17120f" stroke="#000" strokeWidth={4} />
          <path d="M -124 -6 L 128 -6" stroke="#3a322c" strokeWidth={9} />
          <path d="M -6 -104 Q 20 -86 40 -74" stroke="#4a3e36" strokeWidth={5} fill="none" />
          <ellipse cx={70} cy={-44} rx={26} ry={8} fill="#6a6058" opacity={0.35} />
          {sag ? <path d={`M 10 -90 C ${30 + 8 * surt * Math.sin(tg * 30)} -40, ${-30} -10, ${-90 - bag} 2`} stroke="#2a2420" strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
        </g>
      ) : (
        /* önden: burun kameraya dönük; aşınmış, tozlu */
        <g>
          <path d="M -124 0 Q -138 -46 -98 -78 Q -52 -102 0 -102 Q 52 -102 98 -78 Q 138 -46 124 0 Q 0 16 -124 0 Z" fill="#17120f" stroke="#000" strokeWidth={4} />
          <path d="M -128 -6 Q 0 14 128 -6" stroke="#4a403a" strokeWidth={10} fill="none" />
          <path d="M -86 -40 Q 0 -64 86 -40" stroke="#3a322c" strokeWidth={5} fill="none" />
          <ellipse cx={-6} cy={-66} rx={58} ry={13} fill="#6a625a" opacity={0.45} />
          <ellipse cx={-30} cy={-24} rx={26} ry={8} fill="#7a7068" opacity={0.3} />
          <path d="M -70 -20 Q -30 -30 0 -26" stroke="#8a8078" strokeWidth={4} fill="none" opacity={0.35} />
          <path d="M -28 -100 L -24 -74 L 24 -74 L 28 -100 Z" fill="#3a302a" stroke="#000" strokeWidth={3} />
          {[-96, -86].map((yy) => <path key={yy} d={`M -24 ${yy} L 24 ${yy + 6} M 24 ${yy} L -24 ${yy + 6}`} stroke="#7a6e64" strokeWidth={3} />)}
          {/* çözük bağcık (sağ kundura): iki uç sarkar, biri fayansta uzanır */}
          {sag ? (
            <g>
              <path d={`M 14 -84 C 40 -70, 62 -36, 70 -2 L ${132 + bag} ${8 + 2 * Math.sin(tg * 0.8)}`} stroke="#2a2420" strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d="M -10 -86 C -30 -64, -44 -30, -36 2" stroke="#2a2420" strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d={`M ${128 + bag} 6 l 10 2`} stroke="#8a7a6a" strokeWidth={5} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      )}
      {/* pantolon */}
      {pan < 0.97 ? (
        <g><path d={`M ${-84 * gen} ${bel} L ${-80 * gen} ${etek} Q 0 ${etek + 16} ${80 * gen} ${etek} L ${84 * gen} ${bel} Z`} fill={pant} stroke={O} strokeWidth={4} /><path d={`M ${-70 * gen} ${etek - 6} Q 0 ${etek + 6} ${70 * gen} ${etek - 6}`} stroke={pantA} strokeWidth={5} fill="none" /></g>
      ) : null}
      {pan > 0.5 ? (
        <g opacity={Math.min(1, (pan - 0.5) * 3)}>
          <path d={`M ${-118} -40 Q -136 -104 -74 -128 Q -20 -150 18 -136 Q 70 -150 112 -120 Q 140 -80 118 -36 Q 60 -16 0 -22 Q -64 -14 -118 -40 Z`} fill={pant} stroke={O} strokeWidth={4} />
          <path d="M -96 -66 Q -40 -96 30 -80 Q 70 -76 100 -92 M -84 -104 Q -10 -124 70 -108" stroke={pantA} strokeWidth={5} fill="none" />
          <path d="M -60 -40 Q 0 -54 60 -40" stroke="#000" strokeWidth={6} opacity={0.3} fill="none" />
        </g>
      ) : null}
    </g>
  );
};
const AltBosluk: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const ay = (k: KF | undefined): Ayak => { const [x, s, kk, yon] = kf(k, tg, [-700, 0.6, 0, 1]); return { x, s, k: kk, yon }; };
  const pg = patlaG(p, tg);
  const A0 = ay(p.ayakL), B0 = ay(p.ayakR);
  const A = { ...A0, x: A0.x + 7 * pg * Math.sin(tg * 97), k: A0.k + 0.16 * pg }, B = { ...B0, x: B0.x + 7 * pg * Math.sin(tg * 89 + 1), k: B0.k + 0.16 * pg };
  const kaka = kf1(p.kaka, tg, 0);
  const pan = kf1(p.pantolon, tg, 0), comel = kf1(p.comel, tg, 0), terlik = kf1(p.terlik, tg, 0);
  const isik = kf1(p.isikKapi, tg, 0), bag = kf1(p.bagcik, tg, 0), burun = kf1(p.burun, tg, 0), surt = kf1(p.surt, tg, 0);
  const tit = 0.97 + 0.03 * Math.sin(tg * 50) * Math.sin(tg * 7.3);
  const dis = (1 - 0.3 * comel - 0.12 * pg) * tit;                                  // dış zeminin aydınlığı (çömelince gölge alçalır, ışık kısılır)
  const gorunur = (a: Ayak) => a.x > -400 && a.x < 1480;
  const yakin = (a: Ayak) => (gorunur(a) ? cl((a.s - 0.5) / 0.5) : 0);
  const dam = p.damla as number | undefined;
  const kemerU = cl((pan - 0.75) / 0.25);
  const mx = (A.x + B.x) / 2, sy = tabanY((A.s + B.s) / 2);
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13dz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8d4d0" /><stop offset="1" stopColor="#eef6f2" /></linearGradient>
          <linearGradient id="b13iz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#56605e" /><stop offset="0.5" stopColor="#3a4240" /><stop offset="1" stopColor="#262c2b" /></linearGradient>
          <linearGradient id="b13sz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2fbf6" stopOpacity={0.55} /><stop offset="1" stopColor="#f2fbf6" stopOpacity={0} /></linearGradient>
          <linearGradient id="b13kp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3e5a62" /><stop offset="1" stopColor={LAMG} /></linearGradient>
          <filter id="b13bl3"><feGaussianBlur stdDeviation="10" /></filter>
          <filter id="b13bl4"><feGaussianBlur stdDeviation="13" /></filter>
          <clipPath id="b13gap"><rect x={-200} y={GY0} width={1480} height={GY1 - GY0} /></clipPath>
        </defs>
        {/* kapının iç yüzü (karanlık), alt kenarında ışık yalaması */}
        <rect x={-200} y={-200} width={1480} height={GY0 + 200} fill="url(#b13kp)" />
        <path d="M 60 -200 V 690 M 1020 -200 V 690" stroke="#2e464c" strokeWidth={5} opacity={0.6} />
        {/* kapının iç yüzü: sürgü (kilitli) ve eski çizikler */}
        <rect x={790} y={150} width={150} height={56} rx={8} fill="#a8b0b4" stroke="#4a5458" strokeWidth={4} />
        <rect x={812} y={166} width={150} height={24} rx={10} fill="#c8d0d4" stroke="#4a5458" strokeWidth={3} />
        <rect x={960} y={146} width={60} height={64} rx={6} fill="#98a0a4" stroke="#4a5458" strokeWidth={4} />
        <path d="M 848 178 V 140" stroke="#c8d0d4" strokeWidth={14} strokeLinecap="round" />
        <path d="M 200 420 l 120 -14 M 240 470 l 70 -6 M 610 330 l 40 30 M 640 336 l -22 34 M 120 600 l 260 -20" stroke="#8ab0b8" strokeWidth={3} opacity={0.35} />
        <rect x={-200} y={GY0 - 120} width={1480} height={94} fill="#2e464c" opacity={0.35} />
        <rect x={-200} y={GY0 - 26} width={1480} height={26} fill="#8aa4aa" />
        <path d={`M -200 ${GY0 - 2} H 1280`} stroke="#dfeee8" strokeWidth={3} opacity={0.5 * dis} />
        {/* boşluk: aydınlık dış zemin (ufka kaçan fayans), kunduralar */}
        <g clipPath="url(#b13gap)">
          <rect x={-200} y={GY0} width={1480} height={GY1 - GY0} fill="url(#b13dz)" />
          {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M ${540 + (i - 8) * 40} ${GY0} L ${540 + (i - 8) * 170} ${GY1}`} stroke="#a2b0ac" strokeWidth={2.5} />)}
          {[0.15, 0.4, 0.75].map((u) => <path key={u} d={`M -200 ${GY0 + (GY1 - GY0) * u} H 1280`} stroke="#a2b0ac" strokeWidth={2.5} />)}
          {/* dış kapı açılınca koridor ışığı (soldan üçgen) */}
          {isik > 0.01 ? <path d={`M -200 ${GY0} L ${-200 + 1500 * isik} ${GY0} L ${200 + 900 * isik} ${GY1} L -200 ${GY1} Z`} fill="#fff6e4" opacity={0.55 * isik} /> : null}
          <rect x={-200} y={GY0} width={1480} height={GY1 - GY0} fill="#000" opacity={0.3 * comel} />
          {kaka > 0.01 ? (
            <g>
              <ellipse cx={530} cy={858} rx={60 + 250 * kaka} ry={8 + 20 * kaka} fill="#46280f" opacity={0.94} />
              <ellipse cx={500} cy={852} rx={30 + 150 * kaka} ry={4 + 9 * kaka} fill="#6e4520" opacity={0.85} />
              <ellipse cx={470} cy={848} rx={14 + 60 * kaka} ry={2 + 4 * kaka} fill="#f2e6c8" opacity={0.3} />
            </g>
          ) : null}
          {[A, B].map((a, i) => (gorunur(a) ? <Kundura key={i} a={a} sag={i === 1} pan={pan} comel={comel} bag={bag} burun={burun} surt={surt} tg={tg} /> : null))}
          {/* her patlamada sıçrayan sulu parçalar: kunduraların arasından yanlara ve öne yaylanır, fayansa yapışır (kalıcı) */}
          {((p.patla ?? []) as number[]).map((t, j) => tg < t ? null : Array.from({ length: 8 }, (_, i) => {
            const r1 = random(`kk${j}-${i}`), r2 = random(`ky${j}-${i}`);
            const x1 = 540 + (r1 - 0.5) * 2 * (160 + 220 * r2), y1 = 836 + 46 * r2;
            const u = cl((tg - t - 0.02 * i) / 0.26);
            if (u <= 0) return null;
            const x = 540 + (x1 - 540) * u, y = 846 + (y1 - 846) * u - (80 + 70 * r2) * Math.sin(Math.PI * u);
            return u < 1
              ? <ellipse key={`p${j}-${i}`} cx={x} cy={y} rx={6 + 5 * r2} ry={5 + 3 * r2} fill="#5a3616" stroke="#2a1608" strokeWidth={1.5} />
              : <ellipse key={`p${j}-${i}`} cx={x1} cy={y1} rx={9 + 10 * r2} ry={3 + 2.5 * r2} fill="#4e2e12" opacity={0.92} />;
          }))}
          {/* kemer tokası: bileklerdeki yığının önünde; metal parlar, fayansa değer */}
          {kemerU > 0 ? (
            <g transform={`translate(${mx + 30} ${sy - 36 + 28 * kemerU}) rotate(${-14 + 10 * kemerU}) scale(1.15)`}>
              <path d="M -150 -10 Q -60 6 0 2 Q 60 -2 150 -14" stroke="#1a1410" strokeWidth={16} fill="none" />
              <rect x={-26} y={-16} width={52} height={34} rx={6} fill="#c8b070" stroke="#5a4820" strokeWidth={4} />
              <rect x={-14} y={-7} width={28} height={16} rx={3} fill="#1a1410" />
              <path d="M -20 -10 L 6 -10" stroke="#fffbe8" strokeWidth={4} opacity={0.5 + 0.5 * Math.max(0, Math.sin(tg * 2.2))} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
        {/* iç zemin (kabin): koyu fayans; boşluktan sızan ışık */}
        <rect x={-200} y={GY1} width={1480} height={1920 - GY1 + 200} fill="url(#b13iz)" />
        {Array.from({ length: 11 }, (_, i) => <path key={`f${i}`} d={`M ${540 + (i - 5) * 170} ${GY1} L ${540 + (i - 5) * 620} 2000`} stroke="#1e2423" strokeWidth={3} opacity={0.7} />)}
        {[0, 1, 2, 3].map((i) => <path key={`g${i}`} d={`M -200 ${GY1 + 60 + i * i * 110 + i * 80} H 1280`} stroke="#1e2423" strokeWidth={3} opacity={0.7} />)}
        <path d={`M -200 ${GY1} L 1280 ${GY1} L 1280 ${GY1 + 700} L -200 ${GY1 + 700} Z`} fill="url(#b13sz)" opacity={0.75 * dis + 0.5 * isik} />
        <path d={`M -200 ${GY1} H 1280`} stroke="#eaf4ef" strokeWidth={4} opacity={0.6 * dis} />
        {/* bacakların gölgesi: ışığı kesen iki şerit, terliklerin uçlarına kadar uzanır */}
        {[A, B].map((a, i) => {
          const v = yakin(a);
          if (v <= 0.02) return null;
          const w0 = 70 * a.s, sxx = (a.x - 540) * 1.9 + 540;
          return <path key={`gl${i}`} d={`M ${a.x - w0} ${GY1} L ${a.x + w0} ${GY1} L ${sxx + 150 + 60 * comel} ${1480 + 140 * comel} L ${sxx - 150 - 60 * comel} ${1480 + 140 * comel} Z`} fill="#000" opacity={(0.32 + 0.15 * comel) * v} filter="url(#b13bl3)" />;
        })}
        <Toz tg={tg} x0={-100} y0={GY1 - 120} w={1280} h={520} n={18} a={0.45 * dis} seed="al" />
        {/* sıçrayan iki küçük damla: biri terliğin hemen yanına */}
        {dam !== undefined && tg >= dam ? [[0, 395, 1505, 0.0], [1, 640, 1330, 0.1]].map(([i, x1, y1, gec]) => {
          const u = cl((tg - dam - gec) / 0.34);
          if (u <= 0) return null;
          const x0 = 520 + i * 40, y0 = GY1 - 6;
          const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - 150 * Math.sin(Math.PI * u);
          return u < 1
            ? <ellipse key={i} cx={x} cy={y} rx={9} ry={7} fill="#5e3c1c" stroke="#3a2410" strokeWidth={2} />
            : <g key={i}><ellipse cx={x1} cy={y1} rx={17} ry={6} fill="#5e3c1c" stroke="#3a2410" strokeWidth={2} /><circle cx={x1 + 24} cy={y1 - 3} r={3.5} fill="#5e3c1c" /><circle cx={x1 - 20} cy={y1 + 1} r={2.5} fill="#5e3c1c" /></g>;
        }) : null}
      </SVG>
      {/* ön plan: Ece'nin terlikleri ve çıplak bilekleri (arkadan), üstte önlüğün eteği; flu (yakın) */}
      <SVG>
        <g transform={`translate(0 ${-terlik * 1900})`} filter="url(#b13bl4)">
          {[[70, 1], [1010, -1]].map(([x, sg]) => (
            <g key={x}>
              {/* baldır: ışık arkadan (boşluktan) geldiği için karanlık siluet, iç kenarında ışık yalaması */}
              <path d={`M ${x - 80} -120 Q ${x - 88} 900 ${x - 56} 1600 L ${x + 56} 1600 Q ${x + 88} 900 ${x + 80} -120 Z`} fill="#4e3e36" />
              <path d={`M ${x + sg * 78} -100 Q ${x + sg * 86} 900 ${x + sg * 54} 1590`} stroke="#f2dcc4" strokeWidth={7} fill="none" opacity={0.55} />
              {/* terlik (arkadan): taban + bant; burun kapıya doğru kısalır */}
              <path d={`M ${x - 104} 1720 Q ${x - 112} 1590 ${x - 74} 1480 Q ${x} 1446 ${x + 74} 1480 Q ${x + 112} 1590 ${x + 104} 1720 Q ${x} 1760 ${x - 104} 1720 Z`} fill="#3e5262" />
              <path d={`M ${x - 74} 1480 Q ${x} 1446 ${x + 74} 1480`} stroke="#cfe6f4" strokeWidth={6} fill="none" opacity={0.6} />
              <path d={`M ${x - 92} 1580 Q ${x} 1546 ${x + 92} 1580 L ${x + 88} 1626 Q ${x} 1600 ${x - 88} 1626 Z`} fill="#2e4252" />
              <path d={`M ${x - 64} 1600 Q ${x} 1680 ${x + 64} 1600 L ${x + 58} 1690 Q ${x} 1716 ${x - 58} 1690 Z`} fill="#4e3e36" />
            </g>
          ))}
          <path d="M -120 -220 L 1200 -220 L 1200 60 Q 1060 104 930 70 Q 800 112 660 76 Q 540 108 420 76 Q 280 112 150 70 Q 20 104 -120 60 Z" fill="#3a4a58" />
        </g>
      </SVG>
    </>
  );
};


/* ------------------------------------------------------------------ INSERT 312: koridorun karşı duvarı, aralık kapı, yanıp sönen kırmızı çağrı lambası */
const Kapi312: React.FC<{ tg: number }> = ({ tg }) => {
  const yan = Math.floor(tg * 2.4) % 2 === 0;
  const parl = yan ? 1 : 0.12;
  const mon = 0.5 + 0.2 * Math.sin(tg * 3.1) + 0.1 * Math.sin(tg * 11);
  return (
    <SVG>
      <defs>
        <radialGradient id="b13kirm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff3a2a" stopOpacity={0.55 * parl} /><stop offset="1" stopColor="#ff3a2a" stopOpacity={0} /></radialGradient>
        <linearGradient id="b13kd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e2a2c" /><stop offset="1" stopColor="#2e3c3c" /></linearGradient>
        <linearGradient id="b13kz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3232" /><stop offset="1" stopColor="#101414" /></linearGradient>
        <filter id="b13bl5"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect x={-200} y={-200} width={1480} height={1700} fill="url(#b13kd)" />
      <rect x={-200} y={1500} width={1480} height={620} fill="url(#b13kz)" />
      <rect x={-200} y={1440} width={1480} height={60} fill="#1a2222" />
      {/* tırabzan */}
      <rect x={-200} y={1060} width={300} height={22} rx={10} fill="#5a6668" /><rect x={880} y={1060} width={400} height={22} rx={10} fill="#5a6668" />
      {/* kapı kasası + aralık kapı */}
      <rect x={150} y={360} width={680} height={1090} fill="#8a9696" />
      <rect x={180} y={390} width={620} height={1060} fill="#0a0d0e" />
      {/* içeride: monitörün yeşil ışığı ve yatak kenarı, seçilmez */}
      <rect x={180} y={390} width={170} height={1060} fill="#0e2a1e" opacity={0.35 * mon} />
      <path d="M 196 1010 L 350 1000 L 350 1060 L 196 1070 Z" fill="#c8d0d0" opacity={0.12} />
      <path d="M 350 392 L 800 392 L 800 1450 L 350 1450 Z" fill="#4a5e62" />
      <path d="M 350 392 L 380 392 L 380 1450 L 350 1450 Z" fill="#2a3638" />
      <rect x={410} y={500} width={150} height={240} rx={6} fill="#1a2224" stroke="#2a3436" strokeWidth={6} />
      <rect x={640} y={900} width={110} height={26} rx={10} fill="#a8b2b4" stroke="#4a5456" strokeWidth={3} />
      {/* numara levhası */}
      <rect x={862} y={640} width={170} height={96} rx={8} fill="#e8ece8" stroke="#4a5456" strokeWidth={4} />
      <text x={947} y={708} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={62} fill="#1a2a3a">312</text>
      {/* çağrı lambası: kırmızı kubbe, duvarda/zeminde kırmızı yansıma */}
      <ellipse cx={490} cy={300} rx={420} ry={300} fill="url(#b13kirm)" />
      <ellipse cx={490} cy={1620} rx={420} ry={90} fill="#ff3a2a" opacity={0.12 * parl} filter="url(#b13bl5)" />
      <rect x={440} y={270} width={100} height={50} rx={10} fill="#6a7476" stroke="#3a4446" strokeWidth={3} />
      <path d="M 450 272 Q 490 222 530 272 Z" fill={yan ? "#ff4a3a" : "#6a2420"} stroke="#3a1410" strokeWidth={3} />
      {yan ? <ellipse cx={490} cy={258} rx={60} ry={40} fill="#ff6a5a" opacity={0.6} filter="url(#b13bl5)" /> : null}
    </SVG>
  );
};

/* =====================================================================================
 * Parça 2 görünümleri: zemin (birikinti ECU), ayna (lavabo), oda/odaE/odaA/oda2/odaD/odaY (gözetim odası, gece->sabah), tel (telefon insert)
 * ===================================================================================== */
const hx2 = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixC = (a: string, b: string, u: number) => { const A = hx2(a), B = hx2(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * cl(u))).join(",")})`; };
/** P1'in birikintisi (aynı renkler) + sıçramış parçalar */
const Birikinti: React.FC<{ x: number; y: number; s: number; sy?: number }> = ({ x, y, s, sy = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * sy})`}>
    <ellipse cx={0} cy={0} rx={250} ry={66} fill="#46280f" opacity={0.93} />
    <ellipse cx={-36} cy={-10} rx={150} ry={36} fill="#6e4520" opacity={0.85} />
    <ellipse cx={-70} cy={-20} rx={60} ry={11} fill="#f2e6c8" opacity={0.28} />
    {[[300, 30, 26], [-305, -20, 18], [190, -82, 14], [-170, 92, 20], [390, -44, 11], [70, 112, 13], [-410, 44, 9], [250, 120, 8]].map(([a, b, r], i) => (
      <g key={i}><ellipse cx={a} cy={b} rx={r * 1.7} ry={r * 0.62} fill="#4e2e12" opacity={0.92} /><ellipse cx={a - r * 0.4} cy={b - r * 0.2} rx={r * 0.5} ry={r * 0.16} fill="#f2e6c8" opacity={0.25} /></g>
    ))}
  </g>
);
const TekerTaban: React.FC<{ x: number; y: number; S: number }> = ({ x, y, S }) => (
  <g transform={`translate(${x} ${y}) scale(${S})`}>
    {[[-1, 0.2], [1, 0.2], [-0.35, -0.5], [0.4, -0.55]].map(([a, b], i) => <path key={i} d={`M 0 0 L ${a * 150} ${b * 130}`} stroke="#7a8288" strokeWidth={18} strokeLinecap="round" />)}
    {[[-1, 0.2], [1, 0.2], [-0.35, -0.5], [0.4, -0.55]].map(([a, b], i) => <circle key={`w${i}`} cx={a * 150} cy={b * 130 + 12} r={17} fill="#2a2e32" stroke={O} strokeWidth={3} />)}
    <circle cx={0} cy={0} r={22} fill="#9aa2a8" stroke={O} strokeWidth={3} />
  </g>
);
/* ---------- zemin: tepeden ECU; terlik birikintinin kenarında havada titrer, parmak ucuyla basar; askının tekerleri üstten iner */
const Zemin: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const [fx, fy, hv] = kf(p.ayakZ, tg, [560, 1500, 0]);
  const tr = 5 * hv * Math.sin(tg * 41) + 2 * hv * Math.sin(tg * 23);
  const [wx, wy, wa] = kf(p.tekerZ, tg, [700, -400, 0]);
  const dt = tg - (p.damlaZ ?? 99);
  const X = fx + tr, Y = fy - hv * 34;
  return (
    <SVG>
      <defs><filter id="b13zb"><feGaussianBlur stdDeviation="16" /></filter><radialGradient id="b13zi" cx="0.45" cy="0.3" r="0.8"><stop offset="0" stopColor="#f4fff8" stopOpacity={0.32} /><stop offset="1" stopColor="#f4fff8" stopOpacity={0} /></radialGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#a2acaa" />
      <Fayans x0={-200} y0={-200} x1={1280} y1={2120} d={300} renk="#a2acaa" derz="#77827f" />
      <Birikinti x={400} y={1180} s={1.75} sy={1.6} />
      {dt > 0 && dt < 0.9 ? <ellipse cx={330} cy={1150} rx={20 + 160 * dt} ry={(20 + 160 * dt) * 0.55} fill="none" stroke="#f2e6c8" strokeWidth={4} opacity={0.5 * (1 - dt / 0.9)} /> : null}
      {dt > -0.35 && dt < 0 ? <ellipse cx={330} cy={1150 + dt * 1600} rx={7} ry={11} fill="#cfe2e8" opacity={0.8} /> : null}
      {/* diğer ayak: kuru fayansta, sağda */}
      <ellipse cx={850} cy={1640} rx={95} ry={40} fill="#000" opacity={0.22} filter="url(#b13zb)" />
      <path d="M 790 -100 L 830 1480 L 880 1480 L 930 -100 Z" fill="#f0c8a8" stroke={O} strokeWidth={4} />
      <ellipse cx={850} cy={1560} rx={88} ry={130} fill="#a8cfe6" stroke={O} strokeWidth={5} />
      <ellipse cx={850} cy={1520} rx={60} ry={70} fill="#f0c8a8" stroke={O} strokeWidth={3} />
      {/* havadaki ayak */}
      <ellipse cx={fx + 20} cy={fy + 40} rx={95 - 20 * hv} ry={40 - 8 * hv} fill="#000" opacity={0.3 - 0.12 * hv} filter="url(#b13zb)" />
      <path d={`M ${X - 70} -100 L ${X - 40} ${Y - 60} L ${X + 40} ${Y - 60} L ${X + 70} -100 Z`} fill="#f0c8a8" stroke={O} strokeWidth={4} />
      <rect x={X - 120} y={-120} width={240} height={180} fill="#b9cfe2" stroke={O} strokeWidth={4} />
      <ellipse cx={X} cy={Y + 20} rx={88} ry={130} fill="#a8cfe6" stroke={O} strokeWidth={5} />
      <ellipse cx={X} cy={Y - 20} rx={60} ry={70} fill="#f0c8a8" stroke={O} strokeWidth={3} />
      {[-38, -14, 10, 32].map((d, i) => <ellipse key={i} cx={X + d} cy={Y + 118 - Math.abs(d) * 0.4} rx={11} ry={9} fill="#f0c8a8" stroke={O} strokeWidth={2.5} />)}
      {/* askının tabanı: üstten iner, havada salınır */}
      {wy > -300 ? <g transform={`rotate(${wa} ${wx} ${wy})`}><path d={`M ${wx} ${wy} L ${wx} -300`} stroke="#9aa2a8" strokeWidth={26} /><TekerTaban x={wx} y={wy} S={1.6} /></g> : null}
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#b13zi)" />
    </SVG>
  );
};
/* ---------- ayna: kamera aynanın yerinde; Ece köpükle ovar, aynadan arkadaki kabine ters bakar */
const Ayna: React.FC<{ p: Prm; tg: number; f: number; ece: KarCiz | null }> = ({ p, tg, f, ece }) => {
  const ov = kf1(p.kopuk, tg, 0);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: "blur(9px) brightness(0.82)", transformOrigin: "540px 960px", transform: "scale(1.55) translate(-150px, -60px)" }}>
        <WcDis p={p} tg={tg} f={f} ece={null} d={null} ic={false} />
      </div>
      {kar(ece)}
      <SVG>
        {/* tezgâh + lavabo (ön planda), musluk ve su */}
        <rect x={-40} y={1590} width={1160} height={60} rx={8} fill="#e8ecec" stroke="#8a9492" strokeWidth={4} />
        <rect x={-40} y={1650} width={1160} height={300} fill="#c8d0ce" stroke="#8a9492" strokeWidth={4} />
        <ellipse cx={540} cy={1612} rx={330} ry={34} fill="#d8e0e2" stroke="#8a9492" strokeWidth={4} />
        <path d={`M 540 1660 L 540 1820`} stroke="#9aa4a6" strokeWidth={40} />
        <rect x={470} y={1800} width={140} height={60} rx={14} fill="#b8c2c4" stroke="#5a6264" strokeWidth={4} />
        <path d={`M ${540 + 3 * Math.sin(tg * 30)} 1610 V 1480`} stroke="#dff2f8" strokeWidth={14} opacity={0.55} />
        {ov > 0.01 ? [[-70, 0], [-40, 26], [0, -10], [40, 20], [80, -4], [-10, 34], [60, 40], [-90, 30]].map(([a, b], i) => (
          <circle key={i} cx={540 + a + 6 * Math.sin(tg * 9 + i)} cy={1480 + b + 4 * Math.sin(tg * 11 + i * 2)} r={(14 + (i % 3) * 7) * ov} fill="#ffffff" opacity={0.85} stroke="#c8d8e0" strokeWidth={2} />
        )) : null}
        {/* ayna yüzeyi: kenar çerçevesi + çapraz parlama */}
        <path d="M 0 0 H 26 V 1590 H 0 Z M 1054 0 H 1080 V 1590 H 1054 Z" fill="#9aa4a8" />
        <path d="M 700 0 L 860 0 L 420 1590 L 300 1590 Z" fill="#ffffff" opacity={0.05} />
      </SVG>
    </>
  );
};
/* ---------- küçük telefon (yorganda / komodinde) */
const TelKucuk: React.FC<{ x: number; y: number; s: number; rot: number; mod: string; hop: number; tg: number; yat?: boolean }> = ({ x, y, s, rot, mod, hop, tg, yat }) => {
  const acik = mod !== "ters";
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * (yat ? 0.6 : 1)}) rotate(${rot})`}>
      {yat ? <ellipse cx={10} cy={18} rx={92} ry={150} fill="#000" opacity={0.3} transform={`rotate(${-rot})`} /> : null}
      {acik ? <ellipse cx={0} cy={0} rx={190} ry={230} fill="#cfe8ff" opacity={0.18} /> : null}
      <rect x={-62} y={-122} width={124} height={244} rx={20} fill={acik ? "#14181c" : "#2a2e34"} stroke={O} strokeWidth={4} />
      {acik ? <>
        <rect x={-54} y={-112} width={108} height={224} rx={14} fill={mod === "gelen" ? "#1d3a2c" : "#22303e"} />
        <circle cx={0} cy={-50} r={22} fill="#8a9aa8" />
        {mod === "konusma" ? <circle cx={-26} cy={60} r={17} fill={hop > 0.5 ? "#ffffff" : "#4a5866"} /> : null}
        {mod === "konusma" ? <circle cx={26} cy={60} r={17} fill="#e04848" /> : null}
        {mod === "gelen" ? <circle cx={-28} cy={78} r={17} fill={0.5 + 0.5 * Math.sin(tg * 9) > 0.5 ? "#3ac46a" : "#2a8a4a"} /> : null}
      </> : <circle cx={-30} cy={-90} r={12} fill="#14181c" />}
    </g>
  );
};
/* ---------- B12 P3: tekme: Ece'nin bacağı (önlük eteği + baldır + terlik) kalçadan savrulur, yerdeki Elif'e çarpar */
const TekmeBacak: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const u = cl(kf1(p.tekme, tg, 0));
  if (u <= 0.01) return null;
  const [hx, hy, ax0, ay0, ax1, ay1] = p.tekmeK as number[];
  const ax = ax0 + (ax1 - ax0) * u, ay = ay0 + (ay1 - ay0) * u;
  const ang = (Math.atan2(ay - hy, ax - hx) * 180) / Math.PI;
  return (
    <SVG>
      {/* diz (önlük eteğinin altından) -> baldır -> terlik; diz eteğin içinde kalır */}
      <path d={`M ${hx - 24} ${hy} Q ${(hx + ax) / 2 - 22} ${(hy + ay) / 2} ${ax - 18} ${ay} L ${ax + 18} ${ay} Q ${(hx + ax) / 2 + 22} ${(hy + ay) / 2} ${hx + 24} ${hy} Z`} fill="#f0c8a8" stroke={O} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${hx - 70} ${hy - 50} Q ${hx} ${hy - 70} ${hx + 70} ${hy - 50} L ${hx + 64} ${hy + 18} Q ${hx} ${hy + 30} ${hx - 64} ${hy + 18} Z`} fill="#9cc4dc" stroke={O} strokeWidth={6} />
      <g transform={`translate(${ax} ${ay}) rotate(${ang - 90})`}><path d="M -40 -10 Q -46 60 -10 90 Q 30 96 44 60 Q 50 10 40 -10 Z" fill="#a8cfe6" stroke={O} strokeWidth={6} /></g>
    </SVG>
  );
};
/* ---------- B12 P3: YER (kuşbakışı): Elif sırtüstü yerde (önden çizim = tepeden görünüş), saçı fayansa yayılmış; Ece'nin dizleri ve yumrukları alttan */
const YerUst: React.FC<{ p: Prm; tg: number; elif: KarCiz | null; K: Prm }> = ({ p, tg, elif, K }) => {
  const q = (K.elif ?? {}) as Prm;
  const [x, y, sz] = kf(q.yer, tg, [540, 1900, 1700]);
  const fx = x, fy = y - 0.765 * sz;
  const vur = (p.yumruk ?? []) as number[];
  const yumruklar: React.ReactNode[] = [];
  vur.forEach((t, i) => {
    const d = tg - t;
    if (d < -0.3 || d > 0.4) return;
    const sol = i % 2 === 0;
    const bx = sol ? 260 : 820, by = 2150;
    const hx = fx + (sol ? -40 : 40), hy = fy - 15;
    // geri çekme -> ani darbe -> temas (kısa kalış) -> geri
    const u = d < -0.16 ? -0.25 * sstep(-0.3, -0.16, d) : d < 0 ? -0.25 + 1.25 * Math.pow(sstep(-0.16, 0, d), 0.55) : d < 0.07 ? 1 : 1 - sstep(0.07, 0.4, d);
    const ex = bx + (hx - bx) * Math.max(0, u), ey = by + (hy - by) * u;
    const ang = (Math.atan2(ey - by, ex - bx) * 180) / Math.PI;
    yumruklar.push(
      <g key={i}>
        <path d={`M ${bx - 70} ${by + 80} L ${bx + 70} ${by + 80} L ${ex + 40} ${ey + 30} L ${ex - 40} ${ey + 30} Z`} fill="#f0c8a8" stroke={O} strokeWidth={7} strokeLinejoin="round" />
        {(() => { const mx2 = bx + (ex - bx) * 0.45, my2 = by + (ey - by) * 0.45; return <path d={`M ${bx - 110} ${by + 260} L ${bx + 110} ${by + 260} L ${mx2 + 58} ${my2} L ${mx2 - 58} ${my2} Z`} fill="#9cc4dc" stroke={O} strokeWidth={7} strokeLinejoin="round" />; })()}
        <ellipse cx={bx + (sol ? -140 : 140)} cy={by + 120} rx={230} ry={170} fill="#8ab4cc" stroke={O} strokeWidth={7} />
        <g transform={`translate(${ex} ${ey}) rotate(${ang + 90})`}>
          <path d="M -62 40 Q -70 -40 -30 -62 Q 0 -72 30 -62 Q 70 -40 62 40 Q 0 64 -62 40 Z" fill="#f0c8a8" stroke={O} strokeWidth={7} />
          {[-34, -11, 12, 35].map((k) => <path key={k} d={`M ${k} -58 Q ${k + 4} -40 ${k} -22`} stroke="#c8957a" strokeWidth={4} fill="none" />)}
          <path d="M -50 0 Q -20 14 10 6" stroke="#c8957a" strokeWidth={4} fill="none" />
        </g>
        {d >= 0 && d < 0.1 ? [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2 + 0.4; return <path key={k} d={`M ${hx + Math.cos(a) * 110} ${hy + Math.sin(a) * 110} L ${hx + Math.cos(a) * 190} ${hy + Math.sin(a) * 190}`} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.6 * (1 - d / 0.1)} />; }) : null}
      </g>,
    );
  });
  return (
    <>
      <SVG>
        <g transform="rotate(-7 540 960)">
          <rect x={-600} y={-600} width={2300} height={3200} fill="#b9c2be" />
          {Array.from({ length: 26 }, (_, i) => <path key={`a${i}`} d={`M ${-600 + i * 92} -600 V 2600`} stroke="#a4aeaa" strokeWidth={3} />)}
          {Array.from({ length: 36 }, (_, i) => <path key={`b${i}`} d={`M -600 ${-600 + i * 92} H 1700`} stroke="#a4aeaa" strokeWidth={3} />)}
          {/* yatağın gölgesi ve tekerleği (üst kenar), devrilmiş topuklu ayakkabı [D] */}
          <rect x={-200} y={-300} width={1500} height={420} fill="#000" opacity={0.18} />
          <circle cx={880} cy={60} r={46} fill="#3a4044" stroke="#1a1e20" strokeWidth={8} />
          <g transform="translate(140 1260) rotate(38)"><path d="M -60 0 L 60 -8 Q 90 -6 92 14 L 90 24 L -40 24 Q -60 26 -60 10 Z" fill="#c8102e" stroke={O} strokeWidth={5} /><path d="M 70 24 L 74 74" stroke={O} strokeWidth={9} /></g>
        </g>
        {/* yerde yelpaze gibi yayılmış beyaz saç (başın arkasında) */}
        <g opacity={0.95}>{Array.from({ length: 34 }, (_, i) => { const a = -Math.PI * (0.06 + 0.88 * i / 33); const r1 = 0.2 * sz, r2 = (0.36 + 0.06 * Math.sin(i * 2.3)) * sz; return <path key={i} d={`M ${fx + Math.cos(a) * r1} ${fy + 0.02 * sz + Math.sin(a) * r1 * 0.9} Q ${fx + Math.cos(a + 0.15) * (r1 + r2) / 2} ${fy + Math.sin(a + 0.15) * (r1 + r2) / 2} ${fx + Math.cos(a) * r2} ${fy + 0.05 * sz + Math.sin(a) * r2 * 0.85}`} stroke={i % 2 ? "#dfe4e8" : "#f6f8fa"} strokeWidth={0.016 * sz} strokeLinecap="round" fill="none" />; })}</g>
        {/* Elif'in gölgesi */}
        <ellipse cx={x} cy={y - 0.45 * sz} rx={0.32 * sz} ry={0.52 * sz} fill="#000" opacity={0.15} />
      </SVG>
      {kar(elif)}
      <SVG>
        {/* Ece'nin dizleri (üstünde, iki yanda) */}
        {/* Ece'nin uylukları (kadrajın alt köşelerinden) ve dizleri: Elif'in iki yanında, önlük eteği */}
        {[[120, -1], [960, 1]].map(([kx, sg]) => <g key={kx}>
          <path d={`M ${kx + sg * 260} 2050 Q ${kx + sg * 120} 1900 ${kx - 70} 1700 Q ${kx} 1620 ${kx + 80} 1690 Q ${kx + sg * 230} 1880 ${kx + sg * 420} 2050 Z`} fill="#9cc4dc" stroke={O} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M ${kx - 40} 1700 Q ${kx} 1660 ${kx + 50} 1700`} stroke="#c4def0" strokeWidth={8} fill="none" />
          <path d={`M ${kx + sg * 120} 1960 Q ${kx + sg * 40} 1830 ${kx} 1760`} stroke="#7aa4bc" strokeWidth={6} fill="none" />
        </g>)}
        {yumruklar}
      </SVG>
    </>
  );
};
/* ---------- B13: DANS (kamera = ayna): Ece'nin odası, gün batımı ışığı; kadrajın kenarlarında ayna çerçevesi ve cam parlaması */
const DansOdasi: React.FC<{ p: Prm; tg: number; ece: KarCiz | null; anne: KarCiz | null }> = ({ p, tg, ece, anne }) => {
  const nab = (p.vurus ?? []) as number[];
  // B13 son: arka duvardaki kapı (menteşe sağda, odaya doğru açılır); koridorun soğuk beyaz ışığı odanın gün batımına karşı
  const ka = cl(kf1(p.kapi, tg, 0));
  const KX0 = 668, KX1 = 940, KY0 = 290, KY1 = 1650;
  const kw = (KX1 - KX0) * Math.cos((ka * Math.PI) / 2 * 0.92);
  const kb = 46 * Math.sin((ka * Math.PI) / 2);
  const tok = kf1(p.kapiKol, tg, 0);
  let atim = 0;
  for (const t of nab) if (tg >= t && tg < t + 0.4) atim = Math.max(atim, Math.exp(-(tg - t) / 0.12));
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13dduv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9d6c6" /><stop offset="1" stopColor="#d9bfae" /></linearGradient>
          <linearGradient id="b13dgun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.55} /><stop offset="1" stopColor="#ffb070" stopOpacity={0} /></linearGradient>
          <filter id="b13dbl"><feGaussianBlur stdDeviation="14" /></filter>
        </defs>
        <rect x={-300} y={-300} width={1680} height={2600} fill="url(#b13dduv)" />
        {/* pencere (solda) + tül perde, içeri vuran gün batımı */}
        <rect x={-120} y={260} width={330} height={760} fill="#ffcf94" stroke="#f2efe8" strokeWidth={18} />
        <path d="M 45 260 V 1020 M -120 640 H 210" stroke="#f2efe8" strokeWidth={10} />
        <path d="M -140 240 Q -60 640 -100 1060 L 40 1060 Q 70 640 0 240 Z" fill="#fff6ee" opacity={0.6} />
        <path d="M 210 260 L 1180 1500 L 1180 1900 L 400 1900 Z" fill="url(#b13dgun)" />
        {/* duvarda yıldız ışıklı zincir (fairy lights) + poster + raf */}
        <path d="M 260 200 Q 520 290 800 210 Q 980 170 1180 240" stroke="#6a5a4a" strokeWidth={2.5} fill="none" />
        {Array.from({ length: 12 }, (_, i) => { const u = i / 11; const x = 260 + 920 * u; const y = 200 + Math.sin(u * Math.PI * 2) * 34 + 40 * u; const parla = 0.6 + 0.4 * Math.sin(tg * 3 + i); return <g key={i}><circle cx={x} cy={y + 8} r={7} fill="#fff1b8" opacity={parla} /><circle cx={x} cy={y + 8} r={20} fill="#ffe08a" opacity={0.18 * parla} filter="url(#b13dbl)" /></g>; })}
        <g transform="translate(-520 -20) scale(1)">
          <rect x={760} y={360} width={250} height={330} fill="#f4ecde" stroke="#2b1d1a" strokeWidth={6} />
          <rect x={782} y={382} width={206} height={240} fill="#c86a7a" />
          <circle cx={885} cy={490} r={70} fill="#f4c27a" />
          <text x={885} y={660} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={30} fill="#2b1d1a">GOOD VIBES</text>
        </g>
        {/* kapı kasası + koridor (açıklıkta) */}
        <rect x={KX0 - 22} y={KY0 - 22} width={KX1 - KX0 + 44} height={KY1 - KY0 + 22} fill="#f3ece2" stroke="#2b1d1a" strokeWidth={5} />
        <rect x={KX0} y={KY0} width={KX1 - KX0} height={KY1 - KY0} fill="#efe6da" stroke="#2b1d1a" strokeWidth={4} />
        <rect x={300} y={720} width={300} height={18} fill="#a8785a" />
        <rect x={322} y={660} width={40} height={60} fill="#7ab088" /><rect x={378} y={640} width={34} height={80} fill="#e8d6a8" /><circle cx={470} cy={690} r={30} fill="#5a8a5a" />
        {/* yatak ucu (sağ alt) + zemin */}
        <rect x={-300} y={1640} width={1680} height={700} fill="#b8927a" />
        <path d="M 760 1360 L 1380 1360 L 1380 1700 L 760 1700 Z" fill="#f2e8f0" stroke="#2b1d1a" strokeWidth={6} />
        <path d="M 760 1440 Q 1060 1480 1380 1440" stroke="#d8c8d8" strokeWidth={8} fill="none" />
        <rect x={-300} y={1640} width={1680} height={30} fill="#000" opacity={0.08} />
        {/* komodinde telefon: müzik çalıyor (ekranda dalga) */}
        <rect x={60} y={1380} width={220} height={260} fill="#c9a888" stroke="#2b1d1a" strokeWidth={6} />
        <g transform="translate(170 1368) rotate(-8)"><rect x={-34} y={-14} width={68} height={22} rx={6} fill="#151517" /><rect x={-28} y={-10} width={56} height={14} rx={4} fill={`rgb(${120 + 100 * atim},${80 + 60 * atim},${200})`} /></g>
      </SVG>
      {ka > 0.001 ? (
        <SVG>
          <defs>
            <linearGradient id="b13kor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9d4e2" /><stop offset="1" stopColor="#8f9cae" /></linearGradient>
            <linearGradient id="b13kis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8f0ff" stopOpacity={0.5} /><stop offset="1" stopColor="#e8f0ff" stopOpacity={0} /></linearGradient>
          </defs>
          {/* koridor: soğuk floresan, uzakta karşı duvar ve süpürgelik */}
          <rect x={KX0} y={KY0} width={KX1 - KX0 - kw + 2} height={KY1 - KY0} fill="url(#b13kor)" />
          <rect x={KX0} y={KY1 - 120} width={KX1 - KX0 - kw + 2} height={120} fill="#7d8796" />
          <rect x={KX0} y={KY1 - 128} width={KX1 - KX0 - kw + 2} height={10} fill="#e6e9ee" />
          {/* yere düşen koridor ışığı: açıklık büyüdükçe genişler */}
          <path d={`M ${KX0} ${KY1} L ${KX1 - kw} ${KY1} L ${KX1 - kw + 260 * ka} 1920 L ${KX0 - 180 * ka} 1920 Z`} fill="url(#b13kis)" opacity={0.75 * ka} />
        </SVG>
      ) : null}
      {anne && ka > 0.05 && tg < (p.anneOda ?? 999) ? <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${KX0}px ${KY0}px, ${KX1 + 20}px ${KY0}px, ${KX1 + 20}px 1920px, ${KX0 - 200}px 1920px)` }}>{kar(anne)}</div> : null}
      {ka > 0.001 ? (
        <SVG>
          {/* kapı kanadı: odaya doğru döner, yakın kenarı perspektifle uzar; kolu yakın kenarda */}
          <path d={`M ${KX1} ${KY0} L ${KX1 - kw} ${KY0 - kb} L ${KX1 - kw} ${KY1 + kb} L ${KX1} ${KY1} Z`} fill={mixC("#efe6da", "#d8cbbb", ka)} stroke="#2b1d1a" strokeWidth={4} />
          <path d={`M ${KX1 - kw} ${KY0 - kb} L ${KX1 - kw - 10 * ka} ${KY0 - kb + 4} L ${KX1 - kw - 10 * ka} ${KY1 + kb - 4} L ${KX1 - kw} ${KY1 + kb}`} fill="#cbbca8" stroke="#2b1d1a" strokeWidth={3} />
          <g transform={`translate(${KX1 - kw + 22 * (1 - ka) + 4} 1000) rotate(${-28 * tok})`}><rect x={-6} y={-6} width={44} height={12} rx={6} fill="#b8a070" stroke="#2b1d1a" strokeWidth={3} /></g>
        </SVG>
      ) : (
        <SVG><g transform={`translate(${KX0 + 22} 1000) rotate(${-28 * tok})`}><rect x={-6} y={-6} width={44} height={12} rx={6} fill="#b8a070" stroke="#2b1d1a" strokeWidth={3} /></g></SVG>
      )}
      {/* zemin gölgesi */}
      <SVG><ellipse cx={540} cy={1838} rx={190} ry={26} fill="#000" opacity={0.18} /></SVG>
      {anne && tg >= (p.anneOda ?? 999) ? kar(anne) : null}
      {kar(ece)}
      {/* ayna: kenarlarda ince altın çerçeve + camda çapraz parlama (kamera aynanın yerinde) */}
      <SVG>
        <path d="M 0 0 H 1080 V 1920 H 0 Z M 34 34 V 1886 H 1046 V 34 Z" fill="#c8a870" fillRule="evenodd" />
        <path d="M 34 34 V 1886 H 1046 V 34 Z" fill="none" stroke="#7a5a30" strokeWidth={4} />
        <path d="M 640 0 L 760 0 L 220 1920 L 100 1920 Z" fill="#ffffff" opacity={0.07} />
        <path d="M 820 0 L 850 0 L 310 1920 L 280 1920 Z" fill="#ffffff" opacity={0.05} />
      </SVG>
    </>
  );
};

/* ---------- B13 P2: SALON (akşam): solda Ece'nin oda kapısı, sağda antreye geçit; masa (FG) ve iki sandalye; kayan belgeler */
const Salon13: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null> }> = ({ p, tg, f, C }) => {
  const [bx, by, ba] = kf(p.belgeYer, tg, [740, 1566, -6]);          // masadaki belge destesi (klasörden anneye kayar)
  const bGor = (tg >= (p.belgeVar ?? 999) && tg < (p.belgeAl ?? 999)) || tg >= (p.belgeMasa ?? 999);
  const sand = (p.sandalye ?? []) as number[];
  return (
    <>
      <SVG>
        <Ev724SalonBG frame={f} odaKapi={kf1(p.salonKapi, tg, 0)} saat={[19, 40]} />
        {sand.map((x, i) => (
          <g key={i} transform={`translate(${x} 80)`}>
            <path d="M -120 1560 L -110 1140 Q 0 1110 110 1140 L 120 1560" fill="none" stroke="#7a5034" strokeWidth={26} strokeLinejoin="round" />
            <path d="M -110 1140 Q 0 1110 110 1140" stroke="#9a6a44" strokeWidth={10} fill="none" />
            {[1220, 1300].map((y) => <path key={y} d={`M -112 ${y} Q 0 ${y - 22} 112 ${y}`} stroke="#7a5034" strokeWidth={16} fill="none" />)}
          </g>
        ))}
      </SVG>
      {["ece", "anne", "berkay"].map((k) => C[k] ? <React.Fragment key={k}>{C[k]!.govde}{C[k]!.on}</React.Fragment> : null)}
      {tg >= (p.belgeAl ?? 999) && tg < (p.kagitBit ?? 999) && p.kagitEl ? (() => { const [kx, ky, kr] = kf(p.kagitEl, tg, [330, 1320, -4]); return (
        <SVG><g transform={`translate(${kx} ${ky}) rotate(${kr + (p.titrek ? kf1(p.titrek, tg, 0) * 0.8 * Math.sin(tg * 39) : 0)})`}>
          <rect x={-104} y={-136} width={200} height={262} fill="#f6f3ea" stroke="#8a8478" strokeWidth={4} transform="rotate(5)" />
          <rect x={-100} y={-130} width={200} height={262} fill="#ffffff" stroke="#8a8478" strokeWidth={4} />
          {new Array(7).fill(0).map((_, i) => <rect key={i} x={-74} y={-96 + i * 30} width={140 - (i % 3) * 26} height={8} fill="#d8d4cc" opacity={0.55} />)}
          <rect x={-56} y={-90} width={46} height={56} fill="#c8d4dc" opacity={0.45} />
        </g></SVG>); })() : null}
      <SVG>
        <Ev724SalonFG frame={f} tabak2={false} zeytin={0} tabak1={false} caylar={false} sade />
        {/* annenin çay bardağı (misafire konmuş) + Berkay'ın deri klasörü */}
        <g transform="translate(250 1560)"><path d="M -14 -40 Q -6 -20 -12 0 L 12 0 Q 6 -20 14 -40 Z" fill="#b8401a" opacity={0.85} stroke="#7a2a10" strokeWidth={3} /><ellipse cx={0} cy={6} rx={22} ry={6} fill="#e8e4da" stroke="#9a9488" strokeWidth={2} /></g>
        {tg >= (p.klasorVar ?? 999) ? <g transform="translate(860 1572) rotate(-4)"><rect x={-90} y={-22} width={180} height={34} rx={6} fill="#5a3420" stroke={O} strokeWidth={4} /><rect x={-80} y={-30} width={160} height={10} fill="#f4efe4" stroke="#9a9488" strokeWidth={2} /><circle cx={70} cy={-5} r={6} fill="#c8a860" stroke={O} strokeWidth={2} /></g> : null}
        {bGor ? <g transform={`translate(${bx} ${by}) rotate(${ba})`}>
          <rect x={-74} y={-20} width={148} height={30} fill="#fbf8f0" stroke="#8a8478" strokeWidth={3} transform="rotate(4)" />
          <rect x={-74} y={-24} width={148} height={30} fill="#ffffff" stroke="#8a8478" strokeWidth={3} />
          {/* vesikalık (B13 P3: p.fotoTers anında anne yüzüstü çevirir: arkası beyaz) */}
          <rect x={30} y={-34} width={30} height={22} fill={tg >= (p.fotoTers ?? 999) ? "#efe9dc" : "#b8d0e0"} stroke={O} strokeWidth={2.5} />
          {tg < (p.fotoTers ?? 999) ? <path d="M 44 -36 v 8" stroke="#9aa0a8" strokeWidth={3} /> : null}
        </g> : null}
      </SVG>
    </>
  );
};

/* ---------- B13 P2: ANTRE (akşam): zil, anne kapıyı açar; sahanlıkta Berkay (kanat karakterlerin önünde) */
const Antre13: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null> }> = ({ p, tg, f, C }) => {
  const op = kf1(p.kapi, tg, 0);
  return (
    <>
      <SVG><Ev724BG frame={f} doorOpen={op} zincir={false} kanatOnde /></SVG>
      {C.berkay ? <div style={{ position: "absolute", inset: 0, clipPath: tg < (p.berkayIceri ?? 999) ? "polygon(380px 440px, 720px 440px, 760px 1920px, 340px 1920px)" : undefined }}>{kar(C.berkay)}</div> : null}
      <SVG><Ev724FG frame={f} doorOpen={op} zincir={false} kanatOnde gece /></SVG>
      {kar(C.anne)}
    </>
  );
};

/* ---------- B13 P2: BELGE yakın planı (kuşbakışı masa): vasiyetname + devir sözleşmesi, ataşta Sabri'nin vesikalığı; annenin elleri */
const Belge13: React.FC<{ p: Prm; tg: number; sabri: KarCiz | null }> = ({ p, tg, sabri }) => {
  const tit = kf1(p.titrek, tg, 0);
  const dx = tit * 2.2 * Math.sin(tg * 41), dy = tit * 1.6 * Math.sin(tg * 37 + 1);
  const ten = "#e8b898";
  return (
    <>
      <SVG>
        <rect width={1080} height={1920} fill="#f2ece0" />
        {new Array(16).fill(0).map((_, i) => <rect key={i} x={i * 74} y={0} width={37} height={1920} fill="#c8483a" opacity={0.08} />)}
        <g transform={`translate(${dx} ${dy}) rotate(-3 540 960)`}>
          {/* alttaki: devir sözleşmesi (kayık) */}
          <g transform="rotate(7 560 1000)">
            <rect x={170} y={430} width={760} height={1060} fill="#fbf9f2" stroke="#a8a290" strokeWidth={4} />
            <text x={550} y={540} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={50} fill="#2a2420">DEVİR SÖZLEŞMESİ</text>
            {new Array(9).fill(0).map((_, i) => <rect key={i} x={230} y={600 + i * 46} width={600 - (i % 3) * 70} height={12} fill="#b8b2a4" />)}
          </g>
          {/* üstteki: vasiyetname */}
          <rect x={150} y={520} width={780} height={1100} fill="#ffffff" stroke="#9a9484" strokeWidth={4} />
          <text x={540} y={640} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={66} fill="#1e1a16">VASİYETNAME</text>
          <path d="M 300 668 H 780" stroke="#1e1a16" strokeWidth={3} />
          <text x={210} y={760} fontFamily="Georgia, serif" fontSize={40} fill="#2a2420">Vasiyet eden: <tspan fontWeight={700}>SABRİ</tspan> ...</text>
          <text x={210} y={830} fontFamily="Georgia, serif" fontSize={36} fill="#3a342c">7/24 Market işletmesi ve tüm</text>
          <text x={210} y={880} fontFamily="Georgia, serif" fontSize={36} fill="#3a342c">hakları ECE adına devredilir.</text>
          {new Array(8).fill(0).map((_, i) => <rect key={i} x={210} y={940 + i * 50} width={640 - (i % 4) * 90} height={12} fill="#c4beb0" />)}
          {/* noter mührü + imza */}
          <circle cx={760} cy={1460} r={78} fill="none" stroke="#3a5aa8" strokeWidth={6} opacity={0.75} />
          <circle cx={760} cy={1460} r={58} fill="none" stroke="#3a5aa8" strokeWidth={3} opacity={0.7} />
          <text x={760} y={1472} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={30} fill="#3a5aa8" opacity={0.75}>NOTER</text>
          <path d="M 240 1470 q 30 -50 60 0 t 60 -10 q 20 -30 50 10" stroke="#1e2a6a" strokeWidth={4} fill="none" />
          {/* ataş + vesikalık (Sabri): açık mavi fon, gerçek karakterin büstü */}
          <g transform="rotate(5 700 820)">
            <rect x={590} y={700} width={230} height={290} fill="#fff" stroke="#8a8478" strokeWidth={3} />
            <rect x={604} y={714} width={202} height={262} fill="#b9d3e6" />
          </g>
        </g>
      </SVG>
      {sabri ? <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px) rotate(2deg)`, transformOrigin: "700px 845px", clipPath: "polygon(604px 714px, 806px 714px, 806px 976px, 604px 976px)" }}>{kar(sabri)}</div> : null}
      <SVG>
        <g transform={`translate(${dx} ${dy}) rotate(-3 540 960)`}>
          <path d="M 700 690 q -18 -40 4 -60 q 22 -16 34 8 l 0 120" stroke="#9aa0a8" strokeWidth={7} fill="none" strokeLinecap="round" />
          {/* annenin elleri: kâğıdın iki yan kenarını tutar; hırka manşeti + el sırtı + kâğıdın üstüne basan başparmak (parmaklar altta) */}
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd < 0 ? 84 : 996} 1230) scale(${-sd} 1) rotate(-8)`}>
              <path d="M -230 330 L -120 70 L -10 120 L -90 380 Z" fill="#7a3a4a" stroke={O} strokeWidth={5} strokeLinejoin="round" />
              <path d="M -128 74 L -4 126" stroke="#5a2634" strokeWidth={14} strokeLinecap="round" />
              <path d="M -120 70 Q -128 10 -96 -20 Q -60 -48 -14 -40 Q 18 -32 24 0 Q 26 40 6 80 Q -10 112 -10 120 Z" fill={ten} stroke={O} strokeWidth={5} strokeLinejoin="round" />
              {[0, 1, 2].map((i) => <path key={i} d={`M ${-92 + i * 26} ${-30 + i * 2} q 6 -10 14 -2`} stroke={O} strokeWidth={3.5} fill="none" opacity={0.55} />)}
              <path d="M 4 -30 Q 40 -62 78 -54 Q 98 -48 92 -34 Q 84 -22 54 -24 Q 30 -18 18 -4 Z" fill={ten} stroke={O} strokeWidth={5} strokeLinejoin="round" />
              <ellipse cx={80} cy={-42} rx={11} ry={8} fill="#e8b8a0" stroke={O} strokeWidth={2.5} />
              <path d="M -60 20 Q -40 40 -20 30" stroke="#c88e70" strokeWidth={4} fill="none" opacity={0.7} />
            </g>
          ))}
        </g>
      </SVG>
    </>
  );
};

/* ---------- B13 P3: İMZA yakın planı: masada devir sözleşmesi; Ece'nin eli (oje, bilezik) kalemle imza atar (çizgi uçtan uca belirir) */
const Imza13: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const [i0, i1] = (p.imza ?? [99, 100]) as number[];
  const u = cl((tg - i0) / (i1 - i0));
  const yol = "M 300 1330 q 20 -90 46 -10 q 14 50 34 -30 q 16 -60 30 10 q 10 40 34 -6 q 22 -40 44 -2 q 16 24 40 -12 q 30 -30 70 -6 q 40 20 110 -24";
  const L = 900;
  // kalem ucu yol boyunca (yaklaşık: yatay ilerleme + dalga)
  const px = 300 + 430 * u, py = 1330 - 40 * Math.sin(u * 22) * (1 - u * 0.3) - 10 * u;
  const gel = cl((tg - (i0 - 0.45)) / 0.4);
  const hx = px + 210 * (1 - gel), hy = py - 380 * (1 - gel);
  return (
    <SVG>
      <rect width={1080} height={1920} fill="#f2ece0" />
      {new Array(16).fill(0).map((_, i) => <rect key={i} x={i * 74} y={0} width={37} height={1920} fill="#c8483a" opacity={0.08} />)}
      <g transform="rotate(-2 540 960)">
        <rect x={130} y={380} width={820} height={1160} fill="#ffffff" stroke="#9a9484" strokeWidth={4} />
        <text x={540} y={500} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={60} fill="#1e1a16">DEVİR SÖZLEŞMESİ</text>
        <path d="M 290 528 H 790" stroke="#1e1a16" strokeWidth={3} />
        <text x={200} y={620} fontFamily="Georgia, serif" fontSize={38} fill="#2a2420">Devreden: <tspan fontWeight={700}>SABRİ</tspan> (vasiyet ile)</text>
        <text x={200} y={680} fontFamily="Georgia, serif" fontSize={38} fill="#2a2420">Devralan: <tspan fontWeight={700}>ECE</tspan></text>
        <text x={200} y={740} fontFamily="Georgia, serif" fontSize={34} fill="#3a342c">Konu: 7/24 Market işletmesi</text>
        {new Array(7).fill(0).map((_, i) => <rect key={i} x={200} y={800 + i * 48} width={640 - (i % 3) * 90} height={12} fill="#c4beb0" />)}
        <text x={230} y={1250} fontFamily="Georgia, serif" fontSize={34} fill="#3a342c">Devralan imza:</text>
        <path d="M 290 1350 H 800" stroke="#6a645a" strokeWidth={3} strokeDasharray="10 8" />
        <path d={yol} stroke="#1e2a6a" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - u)} />
      </g>
      {/* Ece'nin eli + kalem (sağ üstten gelir) */}
      {gel > 0 ? (
        <g transform={`translate(${hx} ${hy})`}>
          {/* ön kol (sağ üstten), bilekte ince altın bilezik */}
          <path d="M 70 -96 L 330 -420 L 430 -340 L 150 -30 Z" fill="#f0c8a8" stroke={O} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 116 -118 Q 150 -96 176 -66" stroke="#d8b060" strokeWidth={9} fill="none" strokeLinecap="round" />
          {/* kalem: işaret parmağı ile başparmak arasında */}
          <path d="M -4 4 L 118 -150" stroke="#2a3a8a" strokeWidth={13} strokeLinecap="round" />
          <path d="M -6 6 L 6 -10" stroke="#c8c8c8" strokeWidth={7} strokeLinecap="round" />
          {/* el sırtı */}
          <path d="M 40 -112 Q 98 -128 132 -86 Q 156 -50 132 -16 Q 104 18 58 12 Q 28 6 26 -30 Q 22 -86 40 -112 Z" fill="#f0c8a8" stroke={O} strokeWidth={5} strokeLinejoin="round" />
          {[[58, -100], [82, -104], [104, -96]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 6 -6 12 0`} stroke="#c8987a" strokeWidth={3} fill="none" />)}
          {/* kıvrık parmaklar (orta, yüzük, serçe) altta */}
          {[[118, -6], [98, 8], [74, 14]].map(([x, y], i) => <path key={`p${i}`} d={`M ${x} ${y - 14} q 14 10 4 26 q -10 8 -20 -2`} fill="#f0c8a8" stroke={O} strokeWidth={4} />)}
          {/* işaret parmağı kalem boyunca + oje */}
          <path d="M 34 -40 Q 16 -30 6 -12 Q 0 0 12 4 Q 22 6 30 -8 Q 40 -24 48 -32 Z" fill="#f0c8a8" stroke={O} strokeWidth={4.5} strokeLinejoin="round" />
          <ellipse cx={10} cy={-4} rx={7} ry={5} fill="#ff7fa6" stroke={O} strokeWidth={2} transform="rotate(-50 10 -4)" />
          {/* başparmak */}
          <path d="M 30 -84 Q 4 -70 -2 -44 Q 0 -32 12 -36 Q 24 -50 40 -60 Z" fill="#f0c8a8" stroke={O} strokeWidth={4.5} strokeLinejoin="round" />
          <ellipse cx={2} cy={-42} rx={6} ry={5} fill="#ff7fa6" stroke={O} strokeWidth={2} />
        </g>
      ) : null}
    </SVG>
  );
};

/* ---------- B13 P3: 7/24 MARKET DIŞ (gece): vitrin ışığı, otomatik kapı; Ece ve annesi kaldırımda */
const MarketDis13: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null> }> = ({ p, tg, f, C }) => {
  const op = kf1(p.mkapi, tg, 0);
  const kep = p.kepenkDis ? kf1(p.kepenkDis, tg, 0) : undefined;
  const fl = kf1(p.disFlor, tg, 1) * (kep === undefined ? 1 : 1 - 0.9 * kep);
  return (
    <>
      <SVG>
        <Market724DisBG frame={f} doorOpen={op} flor={kf1(p.disFlor, tg, 1)} sensor={op > 0.05} kepenk={kep} kepSars={p.kepSarsDis ? kf1(p.kepSarsDis, tg, 0) : 0}
          anahtar={p.anahtar ? kf1(p.anahtar, tg, 0) : undefined} neon={p.neon ? kf1(p.neon, tg, 1) : 1} tabelaDis={p.tabelaDis ? kf1(p.tabelaDis, tg, 0) : undefined} />
        <Market724DisZemin flor={fl} op={op} />
      </SVG>
      {["anne", "soluk", "ece"].map((k) => (C[k] ? <React.Fragment key={k}>{kar(C[k])}</React.Fragment> : null))}
    </>
  );
};

/* ---------- B13 P3: 7/24 MARKET İÇ ("kapi" açısı: kasanın yanından kapıya); kapıdan giren Ece ve annesi */
const MarketIc13: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null>; K?: Prm }> = ({ p, tg, f, C, K }) => {
  const op = kf1(p.mkapi, tg, 0);
  return (
    <>
      <SVG><Market724BG view="kapi" frame={f} doorOpen={op} saat={(p.saat as string) ?? "20:47"} iz={0} turb={kf1(p.turb, tg, 0)} /></SVG>
      {C.berkay ? <div style={{ opacity: 0.92 }}>{kar(C.berkay)}</div> : null}
      {["anne", "ece"].map((k) => (C[k] ? <React.Fragment key={k}>{kar(C[k])}</React.Fragment> : null))}
      {K && K.cuce ? <CuceCiz c={K.cuce as Prm} tg={tg} /> : null}
      <SVG><Market724FG view="kapi" frame={f} doorOpen={op} saat="" iz={0} turb={0} /></SVG>
    </>
  );
};

/* ---------- B13 P4: MARKET KASA açısı (kapı tarafından kasaya; sağ arkada DEPO kapısı) + bahçe cücesi */
const CuceCiz: React.FC<{ c: Prm; tg: number }> = ({ c, tg }) => {
  const [x, y, sz] = kf(c.yer, tg, [1000, 1345, 900]);
  if (tg < (c.gor ?? -99) || tg >= (c.bit ?? 999)) return null;
  const S = sz / 1000;
  const kollar = (c.kol ?? [[0, "yan"]]) as [number, string][];
  let i = 0;
  for (let j = 0; j < kollar.length; j++) if (kollar[j][0] <= tg) i = j;
  const k0 = (i > 0 ? kollar[i - 1][1] : kollar[0][1]) as CuceKol, k1 = kollar[i][1] as CuceKol;
  const kolK = i > 0 ? cl((tg - kollar[i][0]) / 0.22) : 1;
  const yur = ((c.yuru ?? []) as number[][]).some(([a, b]) => tg >= a && tg < b);
  return (
    <SVG><g transform={`translate(${x} ${y}) scale(${S * (c.yon ?? 1)} ${S})`}>
      <Cuce v={c.v ?? 0} t={tg} adim={tg * 11} hiz={yur ? 1 : 0} kafa={kf1(c.kafa, tg, 0)} kol={k0} kol2={k1} kolK={kolK} egil={kf1(c.egil, tg, 0)} />
    </g></SVG>
  );
};
const MarketKasa13: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null>; K: Prm }> = ({ p, tg, f, C, K }) => (
  <>
    <SVG><Market724BG view="kasa" frame={f} doorOpen={0} saat={(p.saat as string) ?? "20:51"} iz={0} turb={kf1(p.turb, tg, 0)} depoAcik={kf1(p.depo, tg, 0)} /></SVG>
    {K.cuce ? <CuceCiz c={K.cuce as Prm} tg={tg} /> : null}
    {["anne", "ece"].map((k) => (C[k] ? <React.Fragment key={k}>{kar(C[k])}</React.Fragment> : null))}
    <SVG><Market724FG view="kasa" frame={f} doorOpen={0} saat="" iz={0} turb={0} /></SVG>
  </>
);

/* ---------- B13 P4: MEKTUP yakın planı: Sabri'nin el yazısı; satırlar ses ilerledikçe soldan sağa "yazılır".
 *  Okunurluk (kullanıcı): telefonda okunur büyüklük (60 px, satır 76 px), okunan satırlar koyu ve tam opak kalır (soluk satır yok),
 *  etkin satır bir ton koyu ve kalın. p.imzaParmak: sağ başparmak imzaya kayar (imza yalnız "Sabri": Sabri babalığını bilmiyordu); p.mTitrek: floresan titremesi
 *  (sayfa bir an kararır); p.burus: başparmak kâğıdın kenarını buruşturur (kenar kıvrımı + titreme). */
const Mektup13: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const sat = (p.satirlar ?? []) as [number, string][];
  const tit = 1.2 * Math.sin(tg * 23) + 0.8 * Math.sin(tg * 31);
  const titrek = ((p.mTitrek ?? []) as number[][]).some(([a, b]) => tg >= a && tg < b) ? (Math.floor(tg * 30) % 3 === 0 ? 0.45 : 0.2) : 0;
  const burus = ((p.burus ?? []) as number[][]).reduce((m, [a, b]) => Math.max(m, tg >= a && tg < b + 0.6 ? Math.min(1, (tg - a) / 0.25) : 0), 0);
  const ip = cl(kf1(p.imzaParmak, tg, 0));
  const FONT = "Georgia, 'Times New Roman', serif";
  const Y0 = 470, DY = 76;
  return (
    <SVG>
      <rect width={1080} height={1920} fill="#1c1e24" />
      <ellipse cx={540} cy={900} rx={760} ry={980} fill="#e8f0ff" opacity={0.07} />
      <g transform={`translate(0 ${tit}) rotate(-1.5 540 960)`}>
        <rect x={110} y={260} width={860} height={1460} fill="#fbf6e6" stroke="#8a8270" strokeWidth={4} />
        {/* katlanma izleri (zarftan çıktı) */}
        <path d="M 110 745 H 970 M 110 1230 H 970" stroke="#d8cfb8" strokeWidth={3} />
        {new Array(17).fill(0).map((_, i) => <path key={i} d={`M 150 ${Y0 + 14 + i * DY} H 930`} stroke="#c8d4e8" strokeWidth={2} />)}
        <path d="M 200 260 V 1720" stroke="#e8a0a0" strokeWidth={2} />
        <text x={230} y={390} fontFamily={FONT} fontStyle="italic" fontWeight={700} fontSize={64} fill="#16205e">Ece kızım,</text>
        {sat.map(([t, yazi], i) => {
          const g = cl((tg - t) / 0.55);                 // satır soldan sağa yazılır
          if (g <= 0) return null;
          const aktif = i === sat.length - 1 ? tg >= t : tg >= t && tg < sat[i + 1][0];
          return (
            <g key={i}>
              <clipPath id={`m13s${i}`}><rect x={220} y={Y0 + i * DY - 64} width={20 + 720 * g} height={84} /></clipPath>
              <text x={230} y={Y0 + i * DY} fontFamily={FONT} fontStyle="italic" fontWeight={aktif ? 700 : 600} fontSize={60} fill={aktif ? "#0c1240" : "#1a2468"} clipPath={`url(#m13s${i})`}>{yazi}</text>
            </g>
          );
        })}
        <text x={430} y={Y0 + sat.length * DY + 70} fontFamily={FONT} fontStyle="italic" fontWeight={700} fontSize={62} fill="#16205e">— Sabri</text>
        {burus > 0 ? <path d={`M 970 ${1120 + tit} q ${-26 * burus} 18 ${-8 * burus} 44 q ${-20 * burus} 16 0 40`} stroke="#b8ae96" strokeWidth={4} fill="none" /> : null}
      </g>
      {/* Ece'nin parmakları (pembe oje) kâğıdın iki kenarında; sağ başparmak imzaya kayar */}
      {[-1, 1].map((sd) => {
        const bx = sd < 0 ? 96 : 984 - ip * 70, by = 1180 + tit + (sd > 0 ? ip * 470 + burus * 3 * Math.sin(tg * 60) : 0);
        return (
          <g key={sd} transform={`translate(${bx} ${by}) scale(${sd < 0 ? 1 : -1} 1)`}>
            <path d="M -120 60 Q -40 40 20 30 Q 44 26 46 44 Q 44 60 20 66 L -120 110 Z" fill="#f0c8a8" stroke={O} strokeWidth={4} />
            <path d="M -120 0 Q -30 -6 26 -10 Q 50 -10 50 8 Q 48 24 24 26 L -120 40 Z" fill="#f0c8a8" stroke={O} strokeWidth={4} />
            <ellipse cx={40} cy={0} rx={9} ry={7} fill="#ff7fa6" stroke={O} strokeWidth={2} />
            <ellipse cx={36} cy={46} rx={9} ry={7} fill="#ff7fa6" stroke={O} strokeWidth={2} />
          </g>
        );
      })}
      {titrek > 0 ? <rect width={1080} height={1920} fill="#05070c" opacity={titrek} /> : null}
    </SVG>
  );
};
/* ---------- gözetim odası: pencere (gece mavi -> sabah altın), monitör, serum, perde, refakatçi koltuğu, komodin */
const ODA_YATAK = { x0: 380, x1: 900 };
const Oda: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null>; D: DirekCiz | null; K: Prm }> = ({ p, tg, C, D, K }) => {
  const s = cl(kf1(p.sabah, tg, 0));
  const kapi = cl(kf1(p.kapiIsik, tg, 0));
  const yorganY = kf1(p.yorgan, tg, 1250);
  const yatak = tg >= (p.eceYatak ?? 999) && tg < (p.eceKalk ?? 999);
  const telK = basamak<string>(p.telKomodin, tg, "yok");
  const tm = basamak<string>(p.telMod, tg, "kilit");
  const [tyOn, tx, ty, trot] = kf(p.telYorgan, tg, [0, 600, 1330, -12]);
  const hop = tg >= (p.hop ?? 999) ? 1 : 0;
  const [gx, gy, ga] = kf(p.telIsik, tg, [0, 0, 0]);
  const bip = (p.bipler ?? []) as number[];
  const dok = K.dok as Prm | undefined;
  let pano: React.ReactNode = null;
  if (dok && C.dok) {
    const [x, y, sz] = kf(dok.yer, tg, [960, 1980, 1200]); const S = sz / 1000;
    const [ex, ey] = kf(dok.elL, tg, [-120, -520]);
    pano = <g transform={`translate(${x + ex * S} ${y + ey * S}) rotate(-8)`}><rect x={-20} y={-70} width={150} height={190} rx={8} fill="#8a5a3a" stroke={O} strokeWidth={4} /><rect x={-8} y={-50} width={126} height={160} fill="#fbfbf4" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 6 ${-26 + i * 26} h ${80 - (i % 2) * 24}`} stroke="#6a7a8a" strokeWidth={4} />)}<rect x={30} y={-80} width={50} height={20} rx={4} fill="#b8bec4" stroke={O} strokeWidth={3} /></g>;
  }
  const duvar = "#aab6b4", zem = "#8c9290";
  const ax = p.koltukX ?? (K.anne ? kf((K.anne as Prm).yer, tg, [40])[0] : 40);
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13cam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={mixC("#16243c", "#fff2c8", s)} /><stop offset="1" stopColor={mixC("#0a1220", "#ffd890", s)} /></linearGradient>
          <filter id="b13ob"><feGaussianBlur stdDeviation="30" /></filter>
          <filter id="b13ob2"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        <rect x={-700} y={-400} width={2500} height={1900} fill={duvar} />
        <rect x={-700} y={1480} width={2500} height={900} fill={zem} />
        <rect x={-700} y={1470} width={2500} height={18} fill="#6e7876" />
        {/* pencere + panjur: aralıklardan ışık */}
        <rect x={20} y={250} width={500} height={760} fill="url(#b13cam)" stroke="#6a7476" strokeWidth={16} />
        {s < 0.6 ? <circle cx={400} cy={360} r={34} fill="#dfe8ff" opacity={0.7 * (1 - s / 0.6)} /> : null}
        {new Array(15).fill(0).map((_, i) => <rect key={i} x={30} y={262 + i * 50} width={480} height={30} fill={mixC("#2c3848", "#d8c49a", s)} opacity={0.92} />)}
        <path d="M 270 250 V 1010" stroke="#6a7476" strokeWidth={10} />
        {/* yatak başı paneli, monitör, serum askısı */}
        <rect x={360} y={600} width={560} height={110} rx={10} fill="#8a9898" stroke="#5a6668" strokeWidth={5} />
        {[420, 480, 800, 860].map((x) => <circle key={x} cx={x} cy={655} r={16} fill={x < 500 ? "#3a8a5a" : "#c8ccd0"} stroke={O} strokeWidth={3} />)}
        <g transform="translate(930 230) scale(0.55)"><Monitor3 tg={tg} bip={bip} dur={[999, 999]} alarmYok /></g>
        {yatak ? <>
        <path d="M 1100 600 L 1100 1720" stroke="#8a9298" strokeWidth={12} />
        <path d="M 1040 1720 L 1160 1720 M 1100 1720 L 1030 1780 M 1100 1720 L 1170 1780" stroke="#6a7278" strokeWidth={10} />
        <path d="M 1050 600 Q 1100 580 1150 600" stroke="#8a9298" strokeWidth={8} fill="none" />
        <g transform={`rotate(${kf1(p.torbaSal, tg, 0) * Math.sin(tg * 9)} 1100 610)`}>
          <path d="M 1060 620 L 1140 620 L 1134 800 Q 1100 820 1066 800 Z" fill="#e8f4fa" fillOpacity={0.65} stroke="#8ab0c8" strokeWidth={4} />
          <rect x={1076} y={660} width={48} height={34} fill="#fff" opacity={0.85} />
          <rect x={1090} y={820} width={20} height={56} rx={6} fill="#eef8fc" fillOpacity={0.7} stroke="#8ab0c8" strokeWidth={2.5} />
        </g>
        </> : null}
        <PerdePanel x0={1180} x1={1900} y0={80} y1={1650} renk="#4f8a86" />
        {/* refakatçi koltuğu (sırt: annenin omuz hizası; açık vinil, kıyafetten ayrışır) */}
        <path d={`M ${ax - 300} 1330 Q ${ax - 300} 1160 ${ax - 200} 1150 L ${ax + 200} 1150 Q ${ax + 290} 1160 ${ax + 290} 1330 L ${ax + 300} 1960 L ${ax - 310} 1960 Z`} fill="#6f8e90" stroke="#2e3e40" strokeWidth={8} />
        <path d={`M ${ax - 270} 1200 Q ${ax} 1185 ${ax + 260} 1200`} stroke="#86a4a6" strokeWidth={8} fill="none" />
        {/* komodin */}
        <rect x={262} y={1300} width={150} height={290} rx={6} fill="#c8bca8" stroke="#6a5e4c" strokeWidth={5} />
        <rect x={254} y={1290} width={166} height={24} rx={6} fill="#d8ccb8" stroke="#6a5e4c" strokeWidth={4} />
        <path d="M 277 1420 H 397" stroke="#6a5e4c" strokeWidth={4} /><circle cx={337} cy={1395} r={7} fill="#6a5e4c" />
        <rect x={282} y={1240} width={44} height={52} rx={6} fill="#e8f0f2" opacity={0.8} stroke="#8a9a9c" strokeWidth={3} />
        {telK !== "yok" ? <TelKucuk x={362} y={1282} s={0.5} rot={78} yat mod={telK} hop={0} tg={tg} /> : null}
      </SVG>
      {tg >= (p.anneOnde ?? 999) ? null : kar(C.anne ?? null)}
      <SVG>
        {/* koltuğun oturağı ve kolçakları annenin önünde: oturur görünür */}
        <path d={`M ${ax - 300} 1600 Q ${ax} 1570 ${ax + 290} 1600 L ${ax + 300} 1960 L ${ax - 310} 1960 Z`} fill="#62807f" stroke="#2e3e40" strokeWidth={8} />
        {[ax - 330, ax + 240].map((x) => <rect key={x} x={x} y={1555} width={90} height={420} rx={30} fill="#5a7676" stroke="#2e3e40" strokeWidth={8} />)}
        {/* dizler + baldırlar (oturur) */}
        {tg < (p.anneKalk ?? 999) ? [-1, 1].map((sg) => <g key={sg}>
          <rect x={ax + sg * 62 - 46} y={1640} width={92} height={260} rx={30} fill="#3b3036" stroke={O} strokeWidth={5} />
          <ellipse cx={ax + sg * 62} cy={1632} rx={74} ry={58} fill="#43363e" stroke={O} strokeWidth={5} />
          <ellipse cx={ax + sg * 66} cy={1905} rx={64} ry={26} fill="#2a2022" stroke={O} strokeWidth={4} />
        </g>) : null}
      </SVG>
      <SVG>
        <rect x={ODA_YATAK.x0} y={880} width={ODA_YATAK.x1 - ODA_YATAK.x0} height={46} rx={18} fill="#6a7278" stroke="#3a4248" strokeWidth={6} />
        <path d={`M 420 960 Q 640 925 860 960 Q 880 1060 860 1140 Q 640 1170 420 1140 Q 400 1060 420 960 Z`} fill="#e6eaee" stroke="#9aa4ae" strokeWidth={5} />
      </SVG>
      {yatak && C.ece ? C.ece.govde : null}
      <SVG>
        <path d={`M 350 ${yorganY} Q 640 ${yorganY - 40} 930 ${yorganY} Q 965 1420 940 1560 Q 640 1600 340 1560 Q 315 1420 350 ${yorganY} Z`} fill="#b4bec8" stroke="#7a8490" strokeWidth={6} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${450 + i * 180} ${yorganY + 90} q 24 90 -10 200`} stroke="#94a0ac" strokeWidth={6} fill="none" />)}
        <rect x={320} y={1560} width={640} height={70} rx={14} fill="#6a7278" stroke="#3a4248" strokeWidth={6} />
        <rect x={350} y={1630} width={22} height={200} fill="#4a5258" /><rect x={908} y={1630} width={22} height={200} fill="#4a5258" />
        {tyOn > 0.5 ? <TelKucuk x={tx} y={ty} s={0.62} rot={trot} yat mod={tm} hop={hop} tg={tg} /> : null}
      </SVG>
      {yatak && C.ece ? C.ece.on : null}
      {/* B12 P3: anne kalkıp yatağın ÖNÜNDEN kapıya yürür */}
      {tg >= (p.anneOnde ?? 999) ? kar(C.anne ?? null) : null}
      {/* B12 P3: tokatlarda Elif, Ece'nin ARKASINDA çizilir (Ece'nin eli yüzüne değer) */}
      {C.elif && tg >= (p.eceOnde?.[0] ?? 999) && tg < (p.eceOnde?.[1] ?? 999) ? kar(C.elif) : null}
      {!yatak ? <><SVG>{D ? <Direk {...D} /> : null}</SVG>{kar(C.ece ?? null)}</> : null}
      {yatak ? <SVG><path d={`M 1100 876 Q 1000 ${1120} ${kf1(p.hortumX, tg, 820)} ${kf1(p.hortumY, tg, 1210)}`} stroke="#eef6fa" strokeWidth={5} fill="none" opacity={0.8} /></SVG> : null}
      {C.dok ? <>{C.dok.govde}<SVG>{pano}</SVG>{C.dok.on}</> : null}
      {C.elif && !(tg >= (p.eceOnde?.[0] ?? 999) && tg < (p.eceOnde?.[1] ?? 999)) ? (() => {
        const q = K.elif as Prm;
        const yat = kf1(q.yat, tg, 0);
        if (Math.abs(yat) < 0.5) return kar(C.elif);
        const [x, y] = kf(q.yer, tg, [1000, 1980, 1100]);
        return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${x}px ${y}px`, transform: `rotate(${yat}deg)` }}>{kar(C.elif)}</div>;
      })() : null}
      {p.tekmeK ? <TekmeBacak p={p} tg={tg} /> : null}
      {kf1(p.soguk3, tg, 0) > 0.01 ? <SVG style={{ mixBlendMode: "multiply" }}><rect x={-700} y={-400} width={2500} height={2720} fill="#5a6a9a" opacity={0.38 * kf1(p.soguk3, tg, 0) * (0.9 + 0.1 * Math.sin(tg * 23) * Math.sin(tg * 7))} /></SVG> : null}
      {/* ışık: gece soğuk mavi (multiply) -> sabah sıcak; güneş şeridi + toz; kapı ışığı; telefon ışığı; monitör yeşili */}
      <SVG style={{ mixBlendMode: "multiply" }}><rect x={-700} y={-400} width={2500} height={2720} fill={mixC("#4a5a88", "#e8cfa8", s)} opacity={0.72 - 0.34 * s} /></SVG>
      <SVG style={{ mixBlendMode: "multiply" }}><rect x={-700} y={-400} width={2500} height={2720} fill="#2a3450" opacity={0.42 * (1 - s) * (1 - 0.5 * kapi)} /></SVG>
      <SVG style={{ mixBlendMode: "screen" }}>
        {s > 0.02 ? <path d="M 30 260 L 510 260 L 1180 1560 L 560 1660 Z" fill="#ffd890" opacity={0.24 * s * (p.huzme ?? 1)} filter="url(#b13ob)" /> : null}
        {s > 0.02 ? [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 30 ${290 + i * 150} L 510 ${290 + i * 150} L ${1180 - i * 30} ${1560 - i * 10} L ${1100 - i * 30} ${1570 - i * 10} Z`} fill="#fff0c0" opacity={0.09 * s * (p.huzme ?? 1)} filter="url(#b13ob2)" />) : null}
        {kapi > 0.01 ? <path d="M 1500 -200 L 1900 -200 L 1900 2200 L 300 2200 L 1000 1480 Z" fill="#ffe8b8" opacity={0.3 * kapi} filter="url(#b13ob)" /> : null}
        {ga > 0.01 ? <ellipse cx={gx} cy={gy} rx={170} ry={300} fill="#bcd8ff" opacity={0.2 * ga} filter="url(#b13ob)" /> : null}
        {tyOn > 0.5 && tm !== "ters" ? <ellipse cx={tx} cy={ty - 40} rx={240} ry={200} fill="#bcd8ff" opacity={0.25 * (1 - 0.7 * s)} filter="url(#b13ob)" /> : null}
        <ellipse cx={1050} cy={320} rx={260} ry={200} fill="#3aff6a" opacity={0.08 * (1 - s)} filter="url(#b13ob)" />
      </SVG>
      {s > 0.3 ? <SVG><g opacity={cl((s - 0.3) / 0.5)}><Toz tg={tg} x0={200} y0={400} w={800} h={1000} n={30} a={0.6} seed="sabah" /></g></SVG> : null}
    </>
  );
};
/* ---------- telefon insert: el + büyük ekran (kilit bildirimi / son aramalar / gelen arama / konuşma + hoparlör) */
const Tel: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const mod = basamak<string>(p.telMod, tg, "kilit");
  const tit = tg >= (p.titresim?.[0] ?? 99) && tg < (p.titresim?.[1] ?? 0) ? 1 : 0;
  const sh = tit * 6 * Math.sin(tg * 95);
  const [bx, by, bb] = kf(p.basP, tg, [880, 1500, 0]);
  const hop = tg >= (p.hop ?? 999) ? 1 : 0;
  const kay = cl(kf1(p.kaydir, tg, 0));
  const X0 = 190, Y0 = 230, W = 700, H = 1420;
  const T: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "start" | "middle" | "end"; children: React.ReactNode }> = ({ x, y, s, c = "#ffffff", w = 700, a = "start", children }) => (
    <text x={x} y={y} fontFamily="Arial, sans-serif" fontSize={s} fontWeight={w} fill={c} textAnchor={a}>{children}</text>
  );
  const sure = Math.max(0, Math.floor(tg - (p.konusma0 ?? tg)));
  return (
    <SVG>
      <defs><linearGradient id="b13tz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8b8a0" /><stop offset="1" stopColor="#8a7e70" /></linearGradient><filter id="b13tb"><feGaussianBlur stdDeviation="40" /></filter></defs>
      <rect x={-100} y={-100} width={1280} height={2120} fill="url(#b13tz)" />
      <path d="M -100 1300 Q 400 1200 1180 1420 L 1180 2020 L -100 2020 Z" fill="#b4bec8" opacity={0.9} />
      <rect x={-100} y={-100} width={1280} height={900} fill="#ffe0a0" opacity={0.2} />
      <g transform={`translate(${sh} ${sh * 0.4}) rotate(-3 540 960)`}>
        <rect x={X0 - 18} y={Y0 - 18} width={W + 36} height={H + 36} rx={92} fill="#14181c" stroke={O} strokeWidth={6} />
        <rect x={X0} y={Y0} width={W} height={H} rx={78} fill={mod === "gelen" ? "#16352a" : mod === "konusma" ? "#18222e" : "#1c2838"} />
        <rect x={X0 + W / 2 - 80} y={Y0 + 18} width={160} height={36} rx={18} fill="#05070a" />
        {mod === "kilit" ? <>
          <T x={540} y={Y0 + 300} s={190} w={300} a="middle">07:42</T>
          <T x={540} y={Y0 + 380} s={54} w={400} a="middle" c="#c8d4e0">Perşembe, 3 Aralık</T>
          <rect x={X0 + 40} y={Y0 + 560} width={W - 80} height={250} rx={40} fill="#f4f6f8" opacity={0.95} />
          <circle cx={X0 + 120} cy={Y0 + 645} r={44} fill="#3ac46a" /><path d={`M ${X0 + 100} ${Y0 + 630} q 10 30 40 40 l 10 -10 l 14 14 q -20 20 -40 0 q -26 -26 -30 -40 z`} fill="#fff" />
          <T x={X0 + 190} y={Y0 + 645} s={66} w={800} c="#141a20">Sabri Abi</T>
          <T x={X0 + 190} y={Y0 + 730} s={48} w={700} c="#c0392b">3 cevapsız arama</T>
        </> : null}
        {mod === "liste" ? <>
          <T x={X0 + 50} y={Y0 + 190} s={74} w={800}>Son aramalar</T>
          {[["03:00", "#e8484a", 1], ["02:41", "#e8a0a0", 0], ["02:14", "#e8a0a0", 0]].map(([sa, c, ilk], i) => (
            <g key={i} transform={`translate(0 ${i * 200})`}>
              <rect x={X0 + 30} y={Y0 + 260} width={W - 60} height={170} rx={28} fill={ilk ? "#3a1c22" : "#232e3c"} />
              <T x={X0 + 70} y={Y0 + 340} s={64} w={800} c={String(c)}>Sabri Abi</T>
              <T x={X0 + 70} y={Y0 + 405} s={46} w={500} c="#a8b4c0">cevapsız</T>
              <T x={X0 + W - 60} y={Y0 + 370} s={68} w={800} c={String(c)} a="end">{sa}</T>
            </g>
          ))}
        </> : null}
        {mod === "gelen" || mod === "konusma" ? <>
          <circle cx={540} cy={Y0 + 380} r={130} fill="#5a6a78" />
          <circle cx={540} cy={Y0 + 345} r={50} fill="#c8d0d8" /><path d={`M 455 ${Y0 + 470} Q 540 ${Y0 + 380} 625 ${Y0 + 470}`} fill="#c8d0d8" />
          <T x={540} y={Y0 + 620} s={76} w={800} a="middle">Bilinmeyen</T>
          <T x={540} y={Y0 + 705} s={76} w={800} a="middle">Numara</T>
          <T x={540} y={Y0 + 790} s={50} w={400} a="middle" c="#b8c8d4">{mod === "gelen" ? "arıyor..." : `00:0${Math.min(9, sure)}`}</T>
        </> : null}
        {mod === "gelen" ? <>
          <rect x={X0 + 60} y={Y0 + 1130} width={W - 120} height={150} rx={75} fill="#ffffff" opacity={0.18} />
          <circle cx={X0 + 135 + kay * (W - 270)} cy={Y0 + 1205} r={62} fill="#3ac46a" />
          <T x={540} y={Y0 + 1100} s={46} w={500} a="middle" c="#d8e8e0">kaydırarak cevapla</T>
        </> : null}
        {mod === "konusma" ? <>
          {[0, 1, 2].map((i) => <circle key={i} cx={X0 + 160 + i * 190} cy={Y0 + 1000} r={70} fill={i === 0 && hop ? "#ffffff" : "#3a4858"} />)}
          {/* hoparlör simgesi */}
          <path d={`M ${X0 + 125} ${Y0 + 980} h 22 l 30 -26 v 92 l -30 -26 h -22 z`} fill={hop ? "#18222e" : "#ffffff"} />
          {[0, 1].map((i) => <path key={i} d={`M ${X0 + 192 + i * 16} ${Y0 + 975 - i * 10} q ${14 + i * 8} ${25 + i * 10} 0 ${50 + i * 20}`} stroke={hop ? "#18222e" : "#ffffff"} strokeWidth={6} fill="none" />)}
          <T x={X0 + 160} y={Y0 + 1110} s={40} w={600} a="middle" c="#d8e0e8">hoparlör</T>
          <circle cx={540} cy={Y0 + 1250} r={78} fill="#e04848" />
          <path d={`M 495 ${Y0 + 1250} h 90`} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
        </> : null}
        <rect x={X0} y={Y0} width={W} height={H} rx={78} fill="#ffffff" opacity={0.04} />
      </g>
      {/* tutan el: sol avuç alttan, parmaklar sağ kenarda; başparmak dokunur */}
      <path d="M 120 2000 Q 110 1600 200 1450 L 300 1650 Q 330 1900 360 2000 Z" fill="#f0c8a8" stroke={O} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M 905 ${1050 + i * 150} q 60 10 50 60 q -10 40 -55 40`} fill="#f0c8a8" stroke={O} strokeWidth={5} />)}
      <path d={`M ${bx + 150} 2060 L ${bx + 42} ${by + 10} Q ${bx} ${by - 50} ${bx - 42} ${by + 10} L ${bx - 70} 2060 Z`} fill="#f0c8a8" stroke={O} strokeWidth={5} />
      <path d={`M ${bx - 24} ${by - 6} Q ${bx} ${by - 30} ${bx + 24} ${by - 6}`} stroke="#d8a888" strokeWidth={4} fill="none" />
      {bb > 0.3 ? <circle cx={bx} cy={by - 10} r={46 * bb} fill="#ffffff" opacity={0.25} /> : null}
      <rect x={-100} y={-100} width={1280} height={2120} fill="#000" opacity={0} />
      <ellipse cx={540} cy={900} rx={700} ry={800} fill="#bcd8ff" opacity={0.05} filter="url(#b13tb)" />
    </SVG>
  );
};

/* ------------------------------------------------------------------ ana bileşen */
const B13Wc: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t0 = p.t0 ?? 0;
  const tg0 = f / fps + t0;
  // B12 P3 vuruş hissi: darbede 2 kare donma (hit-stop), ardından sönen sarsıntı + %5 yakınlaşma + tek kare parlama
  let tg = tg0, vg = 0, flas = 0;
  for (const t of (p.vur ?? []) as number[]) {
    if (tg0 >= t && tg0 < t + 0.067) tg = t;
    if (tg0 >= t && tg0 < t + 0.6) vg = Math.max(vg, Math.exp(-(tg0 - t - 0.067) / 0.13) * (tg0 < t + 0.067 ? 1 : 1));
    if (tg0 >= t && tg0 < t + 0.034) flas = 1;
  }
  const t0f = -Math.round(t0 * fps);
  const view = basamak<string>(p.kurgu, tg, "acil");
  if (view === "acil") {
    const a = p.acil ?? {};
    return (
      <AbsoluteFill>
        <Insert21 kind="b12_acil" dur={1} text={[JSON.stringify({ ...a, t0: (a.t0 ?? 39.2) + t0 })]} />
        {p.damga !== undefined ? <Damga t={tg - p.damga} a={1 - cl((tg - (p.damgaBit ?? 99)) / 0.25)} f={f} /> : null}
      </AbsoluteFill>
    );
  }
  const [cx0, cy0, z0] = kf(p.cam?.[view], tg, [540, 960, 1]);
  const tA = p.titre?.[view] ?? 1.5;
  const pg = view === "alt" || view === "kabin" || view === "kabinY" ? patlaG(p, tg) : 0;
  // B13 (görüntü yönetmeni): KADRAJ SINIRI: dekor 1080×1920 tuvaldir; kamera tuvalin dışını (siyah boşluk) asla göstermez.
  // Titreme/sarsıntı payı kadar içeride tutulur; gerekirse ölçek en az payı kapatacak kadar büyür. p.serbest[view] ile kapanır.
  const { cx, cy, z } = kadrajSinir(cx0, cy0, z0, tA + 9 * pg + 26 * vg + 2, !(p.serbest?.[view]));
  const sx = tA * Math.sin(tg * 1.7) + 9 * pg * Math.sin(f * 2.3) + 26 * vg * Math.sin(f * 2.9), sy = tA * Math.sin(tg * 1.3 + 1) + 7 * pg * Math.sin(f * 1.9 + 1) + 20 * vg * Math.sin(f * 2.3 + 1);
  const K = (p.kar?.[view] ?? {}) as Prm;
  let eceQ = K.ece as Prm | undefined;
  if (eceQ && view === "koridorOn" && eceQ.yerW) {
    const { kam, yansit, F } = korKam(p.kor ?? {}, tg);
    const [X, Z] = kf(eceQ.yerW, tg, [0, 18]);
    const v = kam(X, 1.6, Z);
    const [ex, ey] = yansit(v);
    eceQ = { ...eceQ, yer: [[0, ex, ey, ((1.66 * F) / v[2] / 0.98) * (eceQ.boy ?? 1)]] };
  }
  const { q: eq, d } = eceQ ? direkHazirla(eceQ, tg) : { q: undefined, d: null };
  const ece = eq ? karakter(eq.id ?? "ece_hasta724", eq, tg, f, fps, t0f) : null;
  let sahne: React.ReactNode = null;
  if (view === "koridorOn") sahne = <><KoridorFPS p={p.kor ?? {}} tg0={tg} f={f} /><SVG>{d ? <Direk {...d} /> : null}</SVG>{kar(ece)}</>;
  else if (view === "k312") sahne = <Kapi312 tg={tg} />;
  else if (view === "wc") sahne = <WcDis p={p} tg={tg} f={f} ece={ece} d={d} ic={tg >= (p.wcIc ?? 999)} />;
  else if ((view === "kabin" || view === "kabinY") && eq) {
    const [ex, ey, es] = kfYay(eq.yer, tg, [540, 2000, 1350], eq.yay ?? 1);
    const S = es / 1000;
    sahne = (
      <KabinIc tg={tg} ece={ece} d={d}
        bacak={<Bacaklar u={kf1(eq.dizUst, tg, 0)} x={ex} y={ey} S={S} ten="#f0c8a8" golge="#dcac88" onluk="#b9cfe2" terlik={eq.terlik ?? "#a8cfe6"} />}
        yaka={<Yaka v={kf1(eq.yaka, tg, 0)} x={ex} y={ey} S={S} onluk="#b9cfe2" />} />
    );
  } else if (view === "alt") sahne = <AltBosluk p={p} tg={tg} />;
  else if (view === "zemin") sahne = <Zemin p={p} tg={tg} />;
  else if (view === "ayna") sahne = <Ayna p={p} tg={tg} f={f} ece={ece} />;
  else if (view === "tel") sahne = <Tel p={p} tg={tg} />;
  else if (view === "imza13") sahne = <Imza13 p={p} tg={tg} />;
  else if (view === "mektup13") sahne = <Mektup13 p={p} tg={tg} />;
  else if (view === "marketKasa13") {
    const C: Record<string, KarCiz | null> = { ece };
    if (K.anne) C.anne = karakter((K.anne as Prm).id, K.anne as Prm, tg, f, fps, t0f);
    sahne = <MarketKasa13 p={p} tg={tg} f={f} C={C} K={K} />;
  } else if (view === "marketDis13" || view === "marketIc13") {
    const C: Record<string, KarCiz | null> = { ece };
    if (K.anne) C.anne = karakter((K.anne as Prm).id, K.anne as Prm, tg, f, fps, t0f);
    if (K.berkay && tg >= ((K.berkay as Prm).gor ?? -99) && tg < ((K.berkay as Prm).bit ?? 999)) C.berkay = karakter((K.berkay as Prm).id, K.berkay as Prm, tg, f, fps, t0f);
    sahne = view === "marketDis13" ? <MarketDis13 p={p} tg={tg} f={f} C={C} /> : <MarketIc13 p={p} tg={tg} f={f} C={C} K={K} />;
  } else if (view === "salon13" || view === "antre13") {
    const C: Record<string, KarCiz | null> = { ece: tg >= (p.eceSalon ?? -99) ? ece : null };
    for (const k of ["anne", "berkay"]) if (K[k] && tg >= ((K[k] as Prm).gor ?? -99)) C[k] = karakter((K[k] as Prm).id, K[k] as Prm, tg, f, fps, t0f);
    sahne = view === "salon13" ? <Salon13 p={p} tg={tg} f={f} C={C} /> : <Antre13 p={p} tg={tg} f={f} C={C} />;
  } else if (view === "belge13") sahne = <Belge13 p={p} tg={tg} sabri={K.sabri ? karakter((K.sabri as Prm).id, K.sabri as Prm, tg, f, fps, t0f) : null} />;
  else if (view === "dans") sahne = <DansOdasi p={p} tg={tg} ece={ece} anne={K.anne ? karakter((K.anne as Prm).id, K.anne as Prm, tg, f, fps, t0f) : null} />;
  else if (view.startsWith("oda") || view === "kavga") {
    const C: Record<string, KarCiz | null> = { ece };
    for (const k of ["anne", "dok", "elif"]) if (K[k]) C[k] = karakter((K[k] as Prm).id, K[k] as Prm, tg, f, fps, t0f);
    sahne = <Oda p={p} tg={tg} f={f} C={C} D={d} K={K} />;
  } else if (view === "yer" || view === "yerY") sahne = <YerUst p={p} tg={tg} elif={K.elif ? karakter((K.elif as Prm).id, K.elif as Prm, tg, f, fps, t0f) : null} K={K} />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: camT(cx, cy, z * (1 + 0.05 * vg), sx, sy, 0) }}>{sahne}</AbsoluteFill>
      {flas ? <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: 0.28 }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)" }} />
      {kf1(p.gren, tg, 0) > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "overlay", opacity: kf1(p.gren, tg, 0) }}>
          <filter id="b13gren"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width={1080} height={1920} filter="url(#b13gren)" />
        </svg>
      ) : null}
      {p.damga !== undefined ? <Damga t={tg - p.damga} a={1 - cl((tg - (p.damgaBit ?? 99)) / 0.25)} f={f} /> : null}
    </AbsoluteFill>
  );
};

export type Insert22Kind = "b13_wc";
export const INSERT22_KINDS: Insert22Kind[] = ["b13_wc"];
export const Insert22: React.FC<{ kind: Insert22Kind; dur: number; text?: string[] }> = ({ text }) => <B13Wc text={text} />;
