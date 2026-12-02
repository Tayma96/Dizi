/* =====================================================================================
 * 7/24 Bölüm 12 (final; dosyalar 724-13-*) · Parça 1: "b13_wc": GİRMESİN -> hastane WC.
 *  görünümler (kurgu):
 *   acil      : B11 P4'ün son FPS karesi (b12_acil yeniden kullanılır): donmuş kare çözülür, el koldan "sıcak sobaya değmiş gibi" çekilir
 *   koridorOn : 2D koridor (KoridorFPS, gövdesiz kamera): Ece kapıların arasında, kameraya döner; serum askısı elinde
 *   wc        : WC ön cephe: iki kabin (sol boş, kapısı aralık; sağ Ece), yanda lavabolar; askı önce girer, teker takılır; kilit DOLU
 *   kabin     : kabin içi, belden yukarı Ece (klozette); arkada fayans, rezervuar paneli, yanlarda bölme, kâğıt, tutunma barı, acil ipi
 *   alt       : kabinin içinden yere yakın: kapının alt boşluğu; Ece'nin terlikleri önde; boşlukta adamın kunduraları
 *  üstte: "SİZ SEÇTİNİZ · B · GİRMESİN" damgası (B11 seçim kartının mavi B rengi)
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { karakter, type KarCiz } from "./Inserts16";
import { sstep } from "./bocek";
import { Insert21, KoridorFPS, korKam } from "./b12";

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
const camT = (cx: number, cy: number, z: number, sx = 0, sy = 0, r = 0) => `translate(${540 + sx}px, ${960 + sy}px) rotate(${r}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`;
const kar = (k: KarCiz | null) => (k ? <>{k.govde}{k.on}</> : null);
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
  const dr = { x: bag.x, y: bag.y + 250 * S };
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
      {/* torba: yarı saydam, etiket, sıvı seviyesi */}
      <path d={`M ${bag.x - 52 * S} ${bag.y + 12 * S} L ${bag.x + 52 * S} ${bag.y + 12 * S} L ${bag.x + 46 * S} ${bag.y + 200 * S} Q ${bag.x} ${bag.y + 226 * S} ${bag.x - 46 * S} ${bag.y + 200 * S} Z`} fill="#e8f4fa" fillOpacity={0.55} stroke="#8ab0c8" strokeWidth={3.5 * S} />
      <path d={`M ${bag.x - 48 * S} ${bag.y + 92 * S} L ${bag.x + 48 * S} ${bag.y + 92 * S} L ${bag.x + 46 * S} ${bag.y + 200 * S} Q ${bag.x} ${bag.y + 226 * S} ${bag.x - 46 * S} ${bag.y + 200 * S} Z`} fill="#cfe6f2" opacity={0.6} />
      <rect x={bag.x - 30 * S} y={bag.y + 40 * S} width={60 * S} height={42 * S} fill="#ffffff" opacity={0.85} />
      <rect x={bag.x - 24 * S} y={bag.y + 50 * S} width={40 * S} height={5 * S} fill="#4a6a8a" opacity={0.7} />
      <rect x={bag.x - 24 * S} y={bag.y + 62 * S} width={30 * S} height={4 * S} fill="#4a6a8a" opacity={0.5} />
      {/* damlalık */}
      <rect x={dr.x - 11 * S} y={dr.y - 26 * S} width={22 * S} height={70 * S} rx={6 * S} fill="#eef8fc" fillOpacity={0.6} stroke="#8ab0c8" strokeWidth={2.5 * S} />
      <path d={`M ${dr.x} ${bag.y + 214 * S} L ${dr.x} ${dr.y - 26 * S}`} stroke="#d8eaf2" strokeWidth={4 * S} />
    </g>
  );
};
/** karakterin serum askısı: q.direk = [[t, dx, kalk, egim]] (rig birimi, ayak noktasına göre); q.direkEl = "L" | "R" */
const direkHazirla = (q: Prm, tg: number): { q: Prm; d: DirekCiz | null } => {
  if (!q.direk) return { q, d: null };
  const [x, y, size] = kf(q.yer, tg, [540, 1850, 1200]);
  const S = size / 1000;
  const [dx, kalk, egim, sal] = kf(q.direk, tg, [-260, 0, 0, 0]);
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

/* ------------------------------------------------------------------ WC: dış oda, iki kabin cephesi */
const FAY = "#dfe6e4", FAYG = "#b8c4c2";
const LAM = "#7fa8b0", LAMG = "#5f8890", LAMK = "#4a6c74";
const Fayans: React.FC<{ x0: number; y0: number; x1: number; y1: number; d?: number; renk?: string; derz?: string }> = ({ x0, y0, x1, y1, d = 74, renk = FAY, derz = FAYG }) => {
  const l: React.ReactNode[] = [];
  for (let x = x0; x <= x1; x += d) l.push(<path key={`v${x}`} d={`M ${x} ${y0} V ${y1}`} stroke={derz} strokeWidth={2.4} />);
  for (let y = y0; y <= y1; y += d) l.push(<path key={`h${y}`} d={`M ${x0} ${y} H ${x1}`} stroke={derz} strokeWidth={2.4} />);
  return <g><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={renk} />{l}</g>;
};
/** kabin kapısı (dışarıdan): x0..x1, üst y0, alt y1; acik 0..1 (dışa, kameraya doğru açılır; menteşe solda); kilit: 0 BOŞ (yeşil) / 1 DOLU (kırmızı) */
const KabinKapisi: React.FC<{ x0: number; x1: number; y0: number; y1: number; acik: number; kilit: number; menteseSag?: boolean }> = ({ x0, x1, y0, y1, acik, kilit, menteseSag }) => {
  const w = x1 - x0, a = (acik * 95 * Math.PI) / 180;
  const gw = w * Math.cos(a), buyu = 1 + 0.22 * Math.sin(a);   // açılan kenar kameraya yaklaşır: büyür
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
          {/* kilit göstergesi + kol */}
          <circle cx={kx} cy={ky} r={17} fill="#c8ccd0" stroke="#5a6064" strokeWidth={3} />
          <path d={`M ${kx - 11} ${ky - 7} A 13 13 0 0 1 ${kx + 11} ${ky - 7} Z`} fill={kilit > 0.5 ? "#d8302a" : "#2aa84a"} />
          <rect x={kx - 4 - (menteseSag ? -16 : 16)} y={ky + 22} width={26} height={10} rx={4} fill="#c8ccd0" stroke="#5a6064" strokeWidth={2} />
        </g>
      ) : null}
    </g>
  );
};
const WcDis: React.FC<{ p: Prm; tg: number; f: number; ece: KarCiz | null; d: DirekCiz | null; ic: boolean }> = ({ p, tg, ece, d, ic }) => {
  const acSag = kf1(p.wcKapi, tg, 0.04);           // Ece'nin kabini (sağ)
  const kilit = tg >= (p.wcDolu ?? 999) ? 1 : 0;
  const tit = 0.94 + 0.06 * Math.sin(tg * 50) * Math.sin(tg * 7.3);   // floresan (titremez; çok hafif vızıltı)
  // yerleşim: sol duvarda lavabolar (perspektif), arkada iki kabin; kabin bölmesi tavana kadar değil
  const Y0 = 520, Y1 = 1540, ALT = 1660;           // kapı üst, kapı alt, zemin çizgisi
  const K1 = [250, 610], K2 = [640, 1000];         // sol kabin, sağ kabin kapıları
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13tav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8d4d2" /><stop offset="1" stopColor="#9aa8a6" /></linearGradient>
          <linearGradient id="b13zem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e9896" /><stop offset="1" stopColor="#5e6866" /></linearGradient>
          <radialGradient id="b13isik" cx="0.55" cy="0.12" r="0.75"><stop offset="0" stopColor="#f4fff8" stopOpacity={0.35 * tit} /><stop offset="1" stopColor="#f4fff8" stopOpacity={0} /></radialGradient>
          <filter id="b13bl"><feGaussianBlur stdDeviation="14" /></filter>
          <clipPath id="b13ic"><rect x={K2[0]} y={Y0} width={K2[1] - K2[0]} height={ALT - Y0} /></clipPath>
        </defs>
        {/* arka duvar fayans + tavan + floresan */}
        <Fayans x0={0} y0={0} x1={1080} y1={ALT} />
        <rect x={0} y={0} width={1080} height={190} fill="url(#b13tav)" />
        <rect x={410} y={150} width={420} height={26} rx={8} fill="#f2fff6" opacity={tit} />
        <rect x={410} y={150} width={420} height={26} rx={8} fill="#f2fff6" opacity={0.5 * tit} filter="url(#b13bl)" />
        {/* zemin: fayans + süzgeç */}
        <rect x={0} y={ALT} width={1080} height={260} fill="url(#b13zem)" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M 0 ${ALT + 30 + i * i * 22 + i * 30} H 1080`} stroke="#4e5856" strokeWidth={2.5} opacity={0.6} />)}
        {Array.from({ length: 15 }, (_, i) => <path key={`z${i}`} d={`M ${540 + (i - 7) * 90} ${ALT} L ${540 + (i - 7) * 260} 1920`} stroke="#4e5856" strokeWidth={2.5} opacity={0.6} />)}
        <ellipse cx={560} cy={1800} rx={54} ry={18} fill="#3a4240" stroke="#22282a" strokeWidth={3} />
        {[-30, -15, 0, 15, 30].map((x) => <path key={x} d={`M ${560 + x} 1788 V 1812`} stroke="#22282a" strokeWidth={3} />)}
        {/* kabin bölmeleri (tavana kadar değil): üst kenar, yan ayaklar */}
        <rect x={232} y={Y0 - 26} width={786} height={26} fill={LAMK} />
        {[232, 622, 1000].map((x) => <g key={x}><rect x={x} y={Y0 - 26} width={18} height={Y1 - Y0 + 26} fill={LAMK} /><rect x={x + 2} y={Y1} width={14} height={ALT - Y1} fill="#b8c0c4" stroke="#6a7276" strokeWidth={2} /></g>)}
        {/* sol kabin: kapı aralık, içi karanlık (klozet seçilir) */}
        <rect x={K1[0]} y={Y0} width={K1[1] - K1[0]} height={Y1 - Y0} fill="#2a3234" />
        <rect x={K1[0]} y={Y1} width={K1[1] - K1[0]} height={ALT - Y1} fill="#3a4442" />
        <path d={`M 360 1420 Q 340 1300 420 1290 L 500 1290 Q 560 1300 540 1420 Q 520 1520 450 1520 Q 380 1520 360 1420 Z`} fill="#c8cccc" opacity={0.35} />
        <KabinKapisi x0={K1[0]} x1={K1[1]} y0={Y0} y1={Y1} acik={0.32} kilit={0} />
        {/* sağ kabin (Ece): açıkken içi; kapalıyken kapı */}
        {acSag > 0.05 ? (
          <g>
            <rect x={K2[0]} y={Y0} width={K2[1] - K2[0]} height={ALT - Y0} fill="#c8d2d0" />
            <Fayans x0={K2[0]} y0={Y0} x1={K2[1]} y1={1500} d={62} renk="#d4dcda" derz="#a8b4b2" />
            <rect x={K2[0]} y={1500} width={K2[1] - K2[0]} height={ALT - 1500} fill="#7a8482" />
            {/* klozet + rezervuar paneli */}
            <rect x={770} y={1010} width={100} height={64} rx={6} fill="#b8c0c4" stroke="#6a7276" strokeWidth={3} />
            <path d={`M 740 1420 Q 730 1330 800 1320 L 840 1320 Q 910 1330 900 1420 Q 890 1500 820 1500 Q 750 1500 740 1420 Z`} fill="#f2f4f4" stroke="#8a9294" strokeWidth={3} />
          </g>
        ) : null}
        {/* sol duvar: lavabolar (perspektif şerit) */}
        <path d="M 0 380 L 200 470 L 200 1560 L 0 1700 Z" fill="#c4ceca" />
        <path d="M 0 1150 L 200 1150 L 200 1180 L 0 1200 Z" fill="#e6eaea" stroke="#8a9492" strokeWidth={3} />
        {[0, 1].map((i) => <g key={i}><ellipse cx={60 + i * 100} cy={1162 - i * 6} rx={46 - i * 8} ry={12} fill="#f6f8f8" stroke="#8a9492" strokeWidth={3} /><path d={`M ${70 + i * 100} ${1140 - i * 6} q 0 -30 -26 -30`} stroke="#b8c0c4" strokeWidth={7} fill="none" /></g>)}
        <path d="M 20 620 L 180 660 L 180 1080 L 20 1100 Z" fill="#5a6a70" opacity={0.75} />
        <path d="M 40 650 L 90 662 L 60 1080 L 30 1090 Z" fill="#ffffff" opacity={0.08} />
        <rect x={150} y={1220} width={40} height={90} rx={6} fill="#e8ecec" stroke="#8a9492" strokeWidth={3} />
        {/* duvarda temizlik çizelgesi (sağ kenar) */}
        <rect x={1022} y={760} width={50} height={130} fill="#f6f4ea" stroke="#8a8a7a" strokeWidth={2} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 1028 ${780 + i * 18} h 36`} stroke="#6a6a5a" strokeWidth={2} opacity={0.6} />)}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#b13isik)" />
      </SVG>
      {/* Ece kabine girerken: kabin açıklığında (içeride) */}
      {ic ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(${Y0}px ${1080 - K2[1]}px 0px ${K2[0]}px)` }}><SVG>{d ? <Direk {...d} /> : null}</SVG>{kar(ece)}</div> : null}
      {/* sağ kapı (açıkken kameraya doğru) + kilit */}
      <SVG><KabinKapisi x0={K2[0]} x1={K2[1]} y0={Y0} y1={Y1} acik={acSag} kilit={kilit} menteseSag /></SVG>
      {!ic ? <><SVG>{d ? <Direk {...d} /> : null}</SVG>{kar(ece)}</> : null}
    </>
  );
};

/* ------------------------------------------------------------------ kabin içi: Ece klozette, belden yukarı */
const KabinIc: React.FC<{ p: Prm; tg: number; f: number; ece: KarCiz | null; d: DirekCiz | null; ayak: React.ReactNode }> = ({ p, tg, ece, d, ayak }) => {
  const tit = 0.95 + 0.05 * Math.sin(tg * 50) * Math.sin(tg * 7.3);
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13kab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="0.55" stopColor="#000" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0.32} /></linearGradient>
          <linearGradient id="b13bolL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={LAMG} /><stop offset="1" stopColor={LAM} /></linearGradient>
          <linearGradient id="b13bolR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={LAMG} /><stop offset="1" stopColor={LAM} /></linearGradient>
          <filter id="b13bl2"><feGaussianBlur stdDeviation="16" /></filter>
        </defs>
        {/* arka duvar */}
        <Fayans x0={-200} y0={-200} x1={1300} y1={2100} d={96} renk="#d6dedc" derz="#adb9b7" />
        {/* bölmelerin üstünden dış odanın floresanı süzülür: üstte aydınlık bant */}
        <rect x={-200} y={-200} width={1500} height={560} fill="#f4fff8" opacity={0.16 * tit} />
        {/* rezervuar paneli (başın üstünde): krom plaka, iki düğme */}
        <rect x={430} y={470} width={220} height={140} rx={14} fill="#c4ccd0" stroke="#6a7276" strokeWidth={4} />
        <rect x={452} y={492} width={84} height={96} rx={10} fill="#dde3e6" stroke="#7a8286" strokeWidth={3} />
        <rect x={546} y={492} width={84} height={96} rx={10} fill="#dde3e6" stroke="#7a8286" strokeWidth={3} />
        {/* uyarı etiketi */}
        <rect x={660} y={490} width={150} height={78} rx={6} fill="#f8f6ee" stroke="#9a9888" strokeWidth={2} />
        <text x={735} y={522} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={16} fill="#4a4a3a">LÜTFEN KÂĞIT</text>
        <text x={735} y={548} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={16} fill="#4a4a3a">HAVLU ATMAYINIZ</text>
        {/* sol bölme: kâğıt tutucu */}
        <path d="M -200 -200 L 255 260 L 255 2100 L -200 2100 Z" fill="url(#b13bolL)" />
        <path d="M 255 260 L 255 2100" stroke={LAMK} strokeWidth={6} />
        <rect x={150} y={1160} width={84} height={90} rx={12} fill="#c4ccd0" stroke="#6a7276" strokeWidth={3} />
        <ellipse cx={192} cy={1240} rx={44} ry={36} fill="#f6f6f2" stroke="#9a9a92" strokeWidth={3} />
        <path d="M 170 1270 Q 174 1350 160 1420 L 206 1420 Q 214 1350 210 1270" fill="#f6f6f2" stroke="#9a9a92" strokeWidth={2} />
        {/* sağ bölme: tutunma barı + kırmızı acil ipi */}
        <path d="M 1280 -200 L 825 260 L 825 2100 L 1280 2100 Z" fill="url(#b13bolR)" />
        <path d="M 825 260 L 825 2100" stroke={LAMK} strokeWidth={6} />
        <path d="M 850 1050 L 935 960" stroke="#c4ccd0" strokeWidth={20} strokeLinecap="round" />
        <path d="M 850 1050 L 935 960" stroke="#eef2f4" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <path d="M 880 620 Q 882 1000 876 1440" stroke="#d02a2a" strokeWidth={5} fill="none" />
        <path d="M 860 1440 L 892 1440 L 876 1490 Z" fill="#d02a2a" stroke="#7a1414" strokeWidth={2} />
        <rect x={-200} y={-200} width={1500} height={2300} fill="url(#b13kab)" />
      </SVG>
      <SVG>{d ? <Direk {...d} ust /> : null}</SVG>
      {kar(ece)}
      {ayak}
    </>
  );
};
/** kabinde dizler yukarı (ayaklar yerden kalkınca): önlük kumaşı + bacaklar, alttan girer; dizUst 0..1 */
const Dizler: React.FC<{ u: number; ten: string; onluk: string }> = ({ u, ten, onluk }) => {
  if (u <= 0.01) return null;
  const dy = (1 - u) * 700 + 110;
  return (
    <SVG>
      <g transform={`translate(0 ${dy})`}>
        {[[440, -1], [640, 1]].map(([x, sg]) => (
          <g key={x} transform={`translate(${x} 1400) scale(0.8) translate(${-x} -1400)`}>
            <path d={`M ${x - 92} 2000 L ${x - 70} 1390 Q ${x} 1290 ${x + 70} 1390 L ${x + 92} 2000 Z`} fill={ten} stroke={O} strokeWidth={6} />
            <path d={`M ${x - 40} 1340 Q ${x + 6} 1318 ${x + 30} 1342`} stroke="#d8a888" strokeWidth={4} fill="none" />
            <path d={`M ${x - 140 * (sg < 0 ? 1 : 0.6)} 1680 Q ${x} 1600 ${x + 140 * (sg > 0 ? 1 : 0.6)} 1680 L ${x + 150} 2000 L ${x - 150} 2000 Z`} fill={onluk} stroke={O} strokeWidth={6} />
          </g>
        ))}
      </g>
    </SVG>
  );
};

/* ------------------------------------------------------------------ alt: kabinin içinden yere yakın, kapının alt boşluğu */
const AltBosluk: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const [ax, ay, as2] = kf(p.adam, tg, [-400, 1040, 1]);       // kunduraların merkezi (ekran), ölçek
  const pan = kf1(p.pantolon, tg, 0);                          // 0: yukarıda (paça), 1: bileklerde yığılı
  const terlik = kf1(p.terlik, tg, 0);                         // 0: yerde, 1: havada (kadraj dışı)
  const sur = kf1(p.surun, tg, 0);                             // sürünen ayağın geri kalışı
  const kaka = kf1(p.kaka, tg, 0);
  const dam = p.damla as number | undefined;
  const gY0 = 890, gY1 = 1120;                                 // boşluk üst (kapı alt kenarı) / dış zemin kenarı
  const kundura = (x: number, y: number, s: number, ayna: boolean, geri: number) => (
    <g transform={`translate(${x} ${y - geri * 10}) scale(${(ayna ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={36} rx={120} ry={16} fill="#000" opacity={0.45} />
      {/* bilek (çorapsız, solgun) */}
      {pan < 0.5 ? <path d="M -34 -180 L -30 -40 L 30 -40 L 36 -180 Z" fill="#d8d4cc" stroke={O} strokeWidth={4} /> : null}
      {/* kundura: burun kameraya dönük (aşağı-ön), tozlu */}
      <path d="M -62 -44 Q -70 10 -40 34 Q 0 48 44 34 Q 74 8 62 -44 Q 30 -62 0 -60 Q -30 -62 -62 -44 Z" fill="#14100e" stroke="#000" strokeWidth={4} />
      <path d="M -40 -30 Q 0 -44 40 -30" stroke="#3a322c" strokeWidth={6} fill="none" />
      <path d="M -50 12 Q 0 28 50 12" stroke="#5a5048" strokeWidth={3} fill="none" opacity={0.5} />
      <ellipse cx={-18} cy={-8} rx={14} ry={6} fill="#6a6058" opacity={0.35} />
      {/* paça (yukarıda) / yığılmış pantolon (bileklerde) */}
      {pan < 0.5 ? <path d="M -60 -200 L -48 -48 L 50 -48 L 62 -200 Z" fill="#2c2a2c" stroke={O} strokeWidth={4} transform={`translate(0 ${-pan * 300})`} /> : (
        <g>
          <path d="M -110 -40 Q -130 -110 -60 -130 Q 0 -150 60 -128 Q 130 -110 110 -40 Q 60 -20 0 -24 Q -60 -20 -110 -40 Z" fill="#2c2a2c" stroke={O} strokeWidth={4} />
          <path d="M -80 -70 Q -20 -96 50 -76 M -70 -104 Q 0 -120 70 -100" stroke="#4a484a" strokeWidth={4} fill="none" />
          {/* kemer tokası parlar */}
          <rect x={30} y={-100} width={34} height={22} rx={4} fill="#b8a060" stroke="#5a4820" strokeWidth={3} />
        </g>
      )}
    </g>
  );
  const sallan = Math.sin(tg * 3.1) * 2;
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b13dz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe8e4" /><stop offset="1" stopColor="#a8b4b0" /></linearGradient>
          <linearGradient id="b13iz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a6462" /><stop offset="1" stopColor="#3a4240" /></linearGradient>
          <filter id="b13bl3"><feGaussianBlur stdDeviation="10" /></filter>
          <clipPath id="b13gap"><rect x={-200} y={gY0} width={1480} height={gY1 - gY0 + 4} /></clipPath>
        </defs>
        {/* kapı (karanlık iç yüz), üstte */}
        <rect x={-200} y={-200} width={1480} height={gY0 + 200} fill={LAMG} />
        <rect x={-200} y={gY0 - 60} width={1480} height={60} fill="#000" opacity={0.25} />
        <path d={`M -200 ${gY0} H 1280`} stroke={LAMK} strokeWidth={8} />
        {/* boşluk: aydınlık dış zemin */}
        <g clipPath="url(#b13gap)">
          <rect x={-200} y={gY0} width={1480} height={gY1 - gY0} fill="url(#b13dz)" />
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${-200 + i * 130} ${gY0} L ${-260 + i * 150} ${gY1}`} stroke="#9aa6a2" strokeWidth={3} />)}
          <path d={`M -200 ${gY0 + 90} H 1280`} stroke="#9aa6a2" strokeWidth={3} />
          {/* kaka (yerde, dışarıda; yalnız birkaç leke) */}
          {kaka > 0.02 ? <g opacity={kaka}><ellipse cx={ax + 10} cy={gY1 - 40} rx={120 * as2} ry={26} fill="#5a3a1a" opacity={0.85} /><ellipse cx={ax - 40} cy={gY1 - 46} rx={30} ry={9} fill="#7a5228" opacity={0.7} /><ellipse cx={ax + 80} cy={gY1 - 24} rx={22} ry={7} fill="#4a2e12" /></g> : null}
          {/* kunduralar */}
          {ax > -300 ? <>{kundura(ax - 70 * as2, ay + sallan * 0 , as2, false, 0)}{kundura(ax + 70 * as2, ay - sur * 26, as2, true, sur)}</> : null}
        </g>
        {/* boşluktan içeri düşen ışık şeridi (iç zeminde) */}
        <path d={`M -200 ${gY1} L 1280 ${gY1} L 1280 ${gY1 + 60} L -200 ${gY1 + 110} Z`} fill="#eaf4f0" opacity={0.22} filter="url(#b13bl3)" />
        {/* iç zemin (kabin), perspektif fayans */}
        <rect x={-200} y={gY1} width={1480} height={1920 - gY1 + 200} fill="url(#b13iz)" />
        {Array.from({ length: 9 }, (_, i) => <path key={`f${i}`} d={`M ${540 + (i - 4) * 160} ${gY1} L ${540 + (i - 4) * 520} 2000`} stroke="#2a3230" strokeWidth={3} opacity={0.7} />)}
        {[0, 1, 2].map((i) => <path key={`g${i}`} d={`M -200 ${gY1 + 120 + i * i * 120 + i * 100} H 1280`} stroke="#2a3230" strokeWidth={3} opacity={0.7} />)}
        {/* kapı kenarından giren ışığın iç zemindeki yansıması */}
        <ellipse cx={540} cy={gY1 + 40} rx={600} ry={40} fill="#eaf4f0" opacity={0.12} filter="url(#b13bl3)" />
        {/* sıçrayan damlalar: boşluktan içeri, terliklerin önüne */}
        {dam !== undefined && tg >= dam ? [[0, 370, 1600, 0.0], [1, 700, 1625, 0.08], [2, 560, 1565, 0.15]].map(([i, x1, y1, gec]) => {
          const u = cl((tg - dam - gec) / 0.32);
          if (u <= 0) return null;
          const x0 = ax + (i - 1) * 40, y0 = gY1 - 30;
          const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - 140 * Math.sin(Math.PI * u);
          return u < 1
            ? <ellipse key={i} cx={x} cy={y} rx={13} ry={10} fill="#6a4420" stroke="#3a2410" strokeWidth={2} />
            : <g key={i}><ellipse cx={x1} cy={y1} rx={26} ry={9} fill="#6a4420" stroke="#3a2410" strokeWidth={2} />{[-1, 1].map((s2) => <circle key={s2} cx={x1 + s2 * 34} cy={y1 - 4} r={5} fill="#6a4420" />)}</g>;
        }) : null}
      </SVG>
      {/* Ece'nin terlikleri (önde, kadrajın altında): ayaklar kalkınca yukarı çıkıp kaybolur */}
      <SVG>
        <g transform={`translate(0 ${-terlik * 1300}) rotate(${terlik * -6} 540 1800)`} opacity={1 - cl((terlik - 0.7) / 0.3)}>
          {[[300, -1], [780, 1]].map(([x, sg]) => (
            <g key={x} transform={`translate(${x} 1720) scale(${sg * 1.0} 1)`}>
              {/* bilek + önlük eteği */}
              <path d="M -60 -420 L -50 -60 L 50 -60 L 64 -420 Z" fill="#f0c8a8" stroke={O} strokeWidth={6} />
              <path d="M -120 -520 L -90 -300 Q 0 -280 100 -300 L 130 -520 Z" fill="#9cc4dc" stroke={O} strokeWidth={6} />
              {/* hastane terliği (açık mavi, tabanlı) */}
              <path d="M -110 -40 Q -130 120 -60 200 Q 0 230 60 200 Q 130 120 110 -40 Q 60 -90 0 -86 Q -60 -90 -110 -40 Z" fill="#a8d0e8" stroke={O} strokeWidth={6} />
              <path d="M -100 -20 Q 0 -70 100 -20 L 96 40 Q 0 0 -96 40 Z" fill="#7ab0d0" stroke={O} strokeWidth={4} />
              <path d="M -90 190 Q 0 230 90 190" stroke="#e8f2f8" strokeWidth={8} fill="none" />
            </g>
          ))}
        </g>
      </SVG>
      {f < 0 ? null : null}
    </>
  );
};

/* ------------------------------------------------------------------ ana bileşen */
const B13Wc: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t0 = p.t0 ?? 0;
  const tg = f / fps + t0;
  const t0f = -Math.round(t0 * fps);
  const view = basamak<string>(p.kurgu, tg, "acil");
  if (view === "acil") {
    // B11 P4'ün koridoru (b12_acil): kendi kamerası ve katmanlarıyla; üstüne damga
    const a = p.acil ?? {};
    return (
      <AbsoluteFill>
        <Insert21 kind="b12_acil" dur={1} text={[JSON.stringify({ ...a, t0: (a.t0 ?? 39.2) + t0 })]} />
        {p.damga !== undefined ? <Damga t={tg - p.damga} a={1 - cl((tg - (p.damgaBit ?? 99)) / 0.25)} f={f} /> : null}
      </AbsoluteFill>
    );
  }
  const [cx, cy, z] = kf(p.cam?.[view], tg, [540, 960, 1]);
  const rol = kf1(p.roll?.[view], tg, 0);
  const tA = p.titre?.[view] ?? 1.5;
  const sars = kf1(p.sars, tg, 0);
  const sx = (tA + 30 * sars) * Math.sin(tg * 1.7 + (sars ? f * 1.3 : 0)), sy = (tA + 30 * sars) * Math.sin(tg * 1.3 + 1 + (sars ? f * 1.7 : 0));
  const K = (p.kar?.[view] ?? {}) as Prm;
  // koridor: dünyadaki yer (yerW: [t, X, Z]) -> ekran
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
  else if (view === "wc") sahne = <WcDis p={p} tg={tg} f={f} ece={ece} d={d} ic={tg >= (p.wcIc ?? 999)} />;
  else if (view === "kabin") sahne = <KabinIc p={p} tg={tg} f={f} ece={ece} d={d} ayak={<Dizler u={kf1(p.dizUst, tg, 0)} ten="#f0c8a8" onluk="#9cc4dc" />} />;
  else if (view === "alt") sahne = <AltBosluk p={p} tg={tg} f={f} />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: camT(cx, cy, z, sx, sy, rol) }}>{sahne}</AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)" }} />
      {kf1(p.gren, tg, 0) > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "overlay", opacity: kf1(p.gren, tg, 0) }}>
          <filter id="b13gren"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width={1080} height={1920} filter="url(#b13gren)" />
        </svg>
      ) : null}
      {p.damga !== undefined ? <Damga t={tg - p.damga} a={1 - cl((tg - (p.damgaBit ?? 99)) / 0.25)} f={f} /> : null}
      {kf1(p.karart, tg, 0) > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: kf1(p.karart, tg, 0) }} /> : null}
    </AbsoluteFill>
  );
};

export type Insert22Kind = "b13_wc";
export const INSERT22_KINDS: Insert22Kind[] = ["b13_wc"];
export const Insert22: React.FC<{ kind: Insert22Kind; dur: number; text?: string[] }> = ({ text }) => <B13Wc text={text} />;
