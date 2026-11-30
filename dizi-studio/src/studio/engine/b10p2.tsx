/* =====================================================================================
 * 7/24 B10 · P2 (korku): Inserts18 b8_market "yan" (yanKam) dünyası için katmanlar. Hepsi dünya metresiyle, her kamerada doğru yerde.
 *  yaratikW : depodaki yaratık (Inserts19 Yaratik, aynı tasarım) [[t, X, Z, ölçek, adımFaz, gövdeEğil°, uzan°, uzanBoy, ağız, gözIşık, Y]]
 *  golgeW   : duvarda ısırma/koparma GÖLGESİ (vahşet yalnız siluette) [[t, X, Y, Z, ayrılma, opaklık]]
 *  kalpW    : altın kalp (organ biçimi, yavaş atar, çeneyi alttan aydınlatır) [[t, X, Y, Z, parlaklık]]
 *  canta    : para çantası (bantta 50.000) [[t, X, Z, düşüş 0..1]]
 *  ceset    : yerde yatan beden (omuzdan yukarısı karanlıkta, kan YOK) {t0, X, Z, aci}
 *  tavanDalga, sacTeli, lambaSal; görünüm "mertEl": yerdeki el + çatlak saat (en güçlü kare)
 * ===================================================================================== */
import React from "react";
import { yanD, yanF, yanKapiBosluk, yanP } from "../sets/market724yan";
import { Yaratik } from "./Inserts19";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
const O = "#2b1d1a";
const ss = (a: number, b: number, t: number) => { const u = Math.min(1, Math.max(0, (t - a) / Math.max(1e-6, b - a))); return u * u * (3 - 2 * u); };
const kfS = (k: KF | undefined, t: number, d: number[]): number[] => {
  if (!k || !k.length) return d;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) { const u = ss(a[0], b[0], t); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); }
  }
  return k[k.length - 1].slice(1);
};
const aralik = (r: number[][] | undefined, t: number) => (r ?? []).some(([a, b]) => t >= a && t < b);
const pxm = (X: number, Y: number, Z: number) => yanF() / yanD(X, Z, Y);

/** yaratık düğümü (derinlik sıralaması için Inserts18 listesine eklenir) */
export const yaratikDugum = (p: Prm, tg: number): { n: React.ReactNode; X: number; Z: number } | null => {
  if (!p.yaratikW || !aralik(p.yaratikVar, tg)) return null;
  const [X, Z, ol, ph, eg, uz, uzB, ag, gi, Y = 0] = kfS(p.yaratikW, tg, [0, 0, 0.68, 0, 0, 0, 1, 0, 0, 0]);
  if (yanD(X, Z, 1.4) < 0.4) return null;
  const [x, y] = yanP(X, Y, Z);
  // eğik kamerada da baş doğru yerde: ayak ve baş noktası ayrı izdüşer
  const yH = yanP(X, Y + 3.5 * ol, Z)[1];
  const s0 = pxm(X, 1.0, Z) * ol;
  const s = yanD(X, Z, Y) > 0.2 && y - yH > 5 ? Math.max(0.6 * s0, Math.min(1.8 * s0, (y - yH) / 3.5)) : s0;
  const yon = (p.yaratikYon as number | undefined) ?? 1;
  return {
    X, Z,
    n: (
      <svg key="yrt" viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none",
        clipPath: Z > 1.92 ? `polygon(${yanKapiBosluk().map(([a, b]) => `${(a + 600).toFixed(1)}px ${(b + 400).toFixed(1)}px`).join(", ")})` : undefined }}>
        <g transform={`translate(${x} ${y}) scale(${s * yon} ${s})`}><Yaratik ph={ph} t={tg} agiz={ag} govdeEgil={eg} uzan={uz} uzanBoy={uzB} gozIsik={gi} seg={0.3} /></g>
      </svg>
    ),
  };
};

/** duvarda gölge: yaratığın başı Mert'in başını kavrar, sonra çekip ayırır (siluet, bulanık) */
export const GolgeDuvar: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.golgeW || !aralik(p.golgeVar, tg)) return null;
  const [X, Y, Z, ay, op] = kfS(p.golgeW, tg, [0, 1.5, 1.9, 0, 0]);
  if (op < 0.01 || yanD(X, Z, Y) < 0.4) return null;
  const [x, y] = yanP(X, Y, Z);
  const k = pxm(X, Y, Z) * 0.95;
  const cek = ay;                           // 0: kavrar, 1: baş ayrılmış ve yukarıda
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={op}>
      <defs><filter id="gdB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.008" /></filter></defs>
      <g filter="url(#gdB)" fill="#04030a" stroke="none">
        {/* Mert: gövde ve omuzlar (yerinde; çekişte hafif öne çöker) */}
        <path d={`M -0.3 0.9 L -0.28 0.28 Q -0.26 0.12 -0.1 0.08 L -0.05 ${-0.02 + cek * 0.04} L 0.05 ${-0.02 + cek * 0.04} L 0.1 0.08 Q 0.26 0.12 0.28 0.28 L 0.3 0.9 Z`} />
        {/* kollar sarkık */}
        <path d="M -0.28 0.3 L -0.36 0.8 L -0.3 0.82 L -0.22 0.36 Z M 0.28 0.3 L 0.36 0.8 L 0.3 0.82 L 0.22 0.36 Z" />
        {/* yaratığın uzun parmakları omuzları kavrar */}
        {[-1, 1].map((sd) => [0, 1, 2].map((i) => <path key={`${sd}${i}`} d={`M ${sd * (0.16 + i * 0.03)} ${-0.5 - cek * 0.3} Q ${sd * (0.3 + i * 0.02)} ${-0.1 - cek * 0.1} ${sd * (0.2 + i * 0.03)} ${0.16 + i * 0.02}`} stroke="#04030a" strokeWidth={0.016} fill="none" />))}
        <g transform={`translate(0 ${-cek * 0.42})`}>
          {/* Mert'in başı (çenelerin arasında) */}
          <ellipse cx={0} cy={-0.12} rx={0.085} ry={0.105} />
          {/* yaratığın kafası: iki yana açılmış çeneler başı sarar; uzun boyun yukarı */}
          <path d="M -0.02 -0.2 Q -0.2 -0.24 -0.17 -0.04 Q -0.15 0.06 -0.08 0.04 Q -0.12 -0.08 -0.02 -0.12 Z" />
          <path d="M 0.02 -0.2 Q 0.2 -0.24 0.17 -0.04 Q 0.15 0.06 0.08 0.04 Q 0.12 -0.08 0.02 -0.12 Z" />
          <path d="M -0.12 -0.18 Q -0.14 -0.42 0 -0.48 Q 0.14 -0.42 0.12 -0.18 Z" />
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={0.02 + i * 0.025} cy={-0.52 - i * 0.075} r={0.032} />)}
          {/* iğne dişler (siluette çentik) */}
          {[0, 1, 2, 3].map((i) => <path key={`d${i}`} d={`M ${-0.15 + i * 0.012} ${-0.04 - i * 0.04} l 0.04 0.01 M ${0.15 - i * 0.012} ${-0.04 - i * 0.04} l -0.04 0.01`} stroke="#04030a" strokeWidth={0.008} />)}
        </g>
      </g>
    </g>
  );
};

/** altın kalp: anatomik kalp biçiminde, atışlarda büyür; parlaklık çeneyi alttan aydınlatır */
export const KalpW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.kalpW || !aralik(p.kalpVar, tg)) return null;
  const [X, Y, Z, gl] = kfS(p.kalpW, tg, [0, 1, 0, 0]);
  if (yanD(X, Z, Y) < 0.3) return null;
  const [x, y] = yanP(X, Y, Z);
  const k = pxm(X, Y, Z) * 0.0011;        // kalp ~11 cm (yerel 100 birim)
  let atis = 0;
  for (const ta of (p.kalpAtis ?? []) as number[]) if (tg >= ta && tg < ta + 0.5) atis = Math.max(atis, Math.sin(((tg - ta) / 0.5) * Math.PI));
  const sc = 1 + 0.14 * atis;
  return (
    <g>
      <g style={{ mixBlendMode: "screen" }} opacity={gl * (0.55 + 0.45 * atis)}>
        <defs><radialGradient id="klpG"><stop offset="0" stopColor="#ffd060" stopOpacity={0.85} /><stop offset="0.5" stopColor="#ffb030" stopOpacity={0.3} /><stop offset="1" stopColor="#ffb030" stopOpacity={0} /></radialGradient></defs>
        <circle cx={x} cy={y - 30 * k} r={260 * k} fill="url(#klpG)" />
      </g>
      <g transform={`translate(${x} ${y}) scale(${k * sc})`}>
        <path d="M -10 -46 C -40 -52 -52 -20 -46 6 C -40 34 -14 52 4 58 C 30 44 50 16 46 -12 C 42 -40 18 -50 6 -44 Z" fill="#d8a838" stroke="#5a3a08" strokeWidth={3} />
        <path d="M -12 -46 C -14 -60 -6 -70 4 -68 L 6 -48 Z M 8 -46 C 12 -62 24 -66 30 -58 L 20 -42 Z" fill="#c89428" stroke="#5a3a08" strokeWidth={2.5} />
        <path d="M -30 -10 C -20 10 -2 22 18 30" stroke="#8a6214" strokeWidth={3} fill="none" />
        <path d="M 10 -30 C 20 -16 28 0 30 18" stroke="#8a6214" strokeWidth={2.5} fill="none" />
        <ellipse cx={-22} cy={-22} rx={9} ry={14} fill="#fff4c0" opacity={0.75} transform="rotate(-20 -22 -22)" />
      </g>
    </g>
  );
};

/** para çantası: Ece'nin önüne bırakılır; aralık, bantta 50.000 okunur */
export const CantaW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.canta || tg < p.canta[0][0]) return null;
  const [X, Z, d] = kfS(p.canta, tg, [0, 0, 1]);
  const Y = 0.55 * (1 - d) * (1 - d);
  if (yanD(X, Z, Y) < 0.3) return null;
  const [x, y] = yanP(X, Y, Z);
  const k = pxm(X, Y, Z) * 0.001;   // yerel 1000 = 1 m
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx={0} cy={0} rx={300} ry={50} fill="#000" opacity={0.4} />
      <path d="M -260 0 L -240 -230 Q 0 -270 240 -230 L 260 0 Z" fill="#2a2420" stroke="#0a0806" strokeWidth={8} />
      <path d="M -200 -232 Q -180 -330 -60 -330 M 200 -232 Q 180 -330 60 -330" stroke="#1a1612" strokeWidth={22} fill="none" />
      <path d="M -150 -236 Q 0 -280 150 -236 L 120 -200 Q 0 -230 -120 -200 Z" fill="#0a0806" />
      {/* aralıktan görünen deste */}
      {[-90, -30, 30, 90].map((dx, i) => <rect key={i} x={dx - 26} y={-262} width={52} height={40} fill="#3a9058" stroke="#1a4a2a" strokeWidth={4} />)}
      <rect x={-110} y={-246} width={220} height={26} fill="#e8e0c0" stroke="#5a5040" strokeWidth={3} />
      <text x={0} y={-226} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={24} fill="#1a1a1a">50.000</text>
      <path d="M -240 -120 Q 0 -150 240 -120" stroke="#4a3e36" strokeWidth={6} fill="none" />
    </g>
  );
};

/** yerde yatan beden (kan yok; omuzdan yukarısı karanlık gradyanda / tezgâh kenarında) */
export const CesetW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const c = p.ceset as Prm | undefined;
  if (!c || tg < c.t0) return null;
  const { X, Z, aci = 0 } = c;
  const a = (aci * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  // yerel: u beden ekseni (omuz → ayak), v yan
  const W = (u: number, v: number, y = 0.02): [number, number] => yanP(X + u * ca - v * sa, y, Z + u * sa + v * ca);
  const pl = (pts: [number, number][]) => `M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")} Z`;
  const gov = pl([W(0, -0.22, 0.12), W(0.62, -0.18, 0.12), W(0.62, 0.18, 0.12), W(0, 0.22, 0.12)]);
  const bac1 = pl([W(0.6, -0.17, 0.08), W(1.45, -0.2, 0.06), W(1.45, -0.05, 0.06), W(0.6, -0.01, 0.08)]);
  const bac2 = pl([W(0.6, 0.01, 0.08), W(1.4, 0.1, 0.06), W(1.4, 0.25, 0.06), W(0.6, 0.17, 0.08)]);
  const kol = pl([W(0.05, 0.22, 0.06), W(0.25, 0.62, 0.05), W(0.32, 0.6, 0.05), W(0.12, 0.2, 0.06)]);
  const el = W(0.3, 0.68, 0.04);
  return (
    <g>
      <path d={bac1} fill="#3a4a66" stroke="#0a0c10" strokeWidth={3} />
      <path d={bac2} fill="#34445e" stroke="#0a0c10" strokeWidth={3} />
      {[W(1.45, -0.12, 0.05), W(1.4, 0.17, 0.05)].map((q, i) => <ellipse key={i} cx={q[0]} cy={q[1]} rx={14} ry={8} fill="#e8e8e8" stroke="#0a0c10" strokeWidth={2} />)}
      <path d={gov} fill="#1f2a3c" stroke="#0a0c10" strokeWidth={3} />
      <path d={kol} fill="#d8b898" stroke="#0a0c10" strokeWidth={3} />
      <circle cx={el[0]} cy={el[1]} r={8} fill="#d8b898" stroke="#0a0c10" strokeWidth={2} />
      <path d={gov} fill="#000" opacity={0.45} />
      {(() => { const a0 = W(0, 0, 0.12), a1 = W(0.5, 0, 0.12); return <defs><linearGradient id="csL" gradientUnits="userSpaceOnUse" x1={a0[0]} y1={a0[1]} x2={a1[0]} y2={a1[1]}><stop offset="0" stopColor="#020204" stopOpacity={1} /><stop offset="1" stopColor="#020204" stopOpacity={0} /></linearGradient></defs>; })()}
      <path d={gov} fill="url(#csL)" />

    </g>
  );
};

/** tavan dalgası: Elif'in geçtiği yerde tavan su yüzeyi gibi halkalanır [[t0, X, Z]] */
export const TavanDalga: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.tavanDalga ?? []) as number[][]).map(([t0, X, Z], i) => {
      if (tg < t0 || tg > t0 + 2.4) return null;
      return [0, 1, 2].map((j) => {
        const u = (tg - t0 - j * 0.3) / 2.0;
        if (u < 0 || u > 1) return null;
        const r = 0.1 + 0.9 * u, n = 24;
        const pts = new Array(n).fill(0).map((_, q) => yanP(X + Math.cos((q / n) * Math.PI * 2) * r, 2.995, Z + Math.sin((q / n) * Math.PI * 2) * r));
        return <path key={`${i}${j}`} d={`M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")} Z`} stroke="#c8d4e8" strokeWidth={3} fill="none" opacity={0.55 * (1 - u)} />;
      });
    })}
  </g>
);
/** tek beyaz saç teli (Ece'nin omzuna süzülür) [[t0, X, Y, Z, düşüş_m]] */
export const SacTeli: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.sacTeli ?? []) as number[][]).map(([t0, X, Y, Z, dus], i) => {
      if (tg < t0) return null;
      const u = Math.min(1, (tg - t0) / 1.4);
      const Yy = Y - dus * (1 - (1 - u) * (1 - u));
      const [x, y] = yanP(X + 0.03 * Math.sin((tg - t0) * 4) * (1 - u), Yy, Z);
      const k = pxm(X, Yy, Z);
      const L = 0.22 * k;
      return <path key={i} d={`M ${x} ${y} q ${L * 0.3} ${L * 0.25 * Math.sin(tg * 3)} ${L * 0.5} ${L * 0.5} t ${L * 0.4} ${L * 0.3}`} stroke="#f2f4f6" strokeWidth={Math.max(3, k * 0.005)} fill="none" opacity={0.95} />;
    })}
  </g>
);
/** sallanan lamba: ışık havuzu sarkaç gibi sağa sola süpürür (ekran üstü katman) */
export const LambaSal: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.lambaSal) return null;
  const [amp, per] = kfS(p.lambaSal, tg, [0, 2.2]);
  if (amp < 0.01) return null;
  const x = 540 + amp * 520 * Math.sin((tg * 2 * Math.PI) / per);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <radialGradient id="lmbS" gradientUnits="userSpaceOnUse" cx={x} cy={500} r={1100}><stop offset="0" stopColor="#ffffff" stopOpacity={0} /><stop offset="0.45" stopColor="#000" stopOpacity={0.15 * amp} /><stop offset="1" stopColor="#000" stopOpacity={0.75 * amp} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#lmbS)" />
    </svg>
  );
};

/* ------------------------------------------------------------------ görünüm "mertEl": yerde Mert'in eli, bileğinde çatlak camlı saat hâlâ tıkırdar */
export const MertElYakin: React.FC<{ tg: number; t0: number }> = ({ tg, t0 }) => {
  const s = tg - t0;
  // saniye ibresi: atar, sonda takılır (aynı yerde titrer)
  const tik = Math.min(Math.floor(s), 2);
  const tak = s > 2.2 ? Math.sin(s * 40) * 1.5 : 0;
  const ibre = (-60 + tik * 6 + tak) * Math.PI / 180;
  const ten = "#cfae90", tenK = "#a8886a";
  const SX = 600, SY = 1060;
  return (
    <g>
      <defs>
        <radialGradient id="meI" gradientUnits="userSpaceOnUse" cx={560} cy={980} r={900}><stop offset="0" stopColor="#c4cede" /><stop offset="0.6" stopColor="#6a7484" /><stop offset="1" stopColor="#1c2028" /></radialGradient>
        <filter id="meB"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#meI)" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M -600 ${600 + i * 420} L 1680 ${520 + i * 440}`} stroke="#2a303a" strokeWidth={5} opacity={0.6} />)}
      {/* tezgâh tekme sacının kenarı (üst, karanlık) */}
      <rect x={-600} y={-400} width={2280} height={560} fill="#0a0b10" opacity={0.9} filter="url(#meB)" />
      {/* kol (kadraj üst-solundan uzanır, tişört kolu) */}
      <path d="M -300 160 L 330 900 L 440 820 L -180 60 Z" fill="#1f2a3c" stroke={O} strokeWidth={8} />
      <path d="M 300 880 L 560 1120 L 650 1020 L 410 800 Z" fill={ten} stroke={O} strokeWidth={8} />
      {/* el: avuç yukarı, parmaklar yarı kıvrık (kıpırtısız) */}
      <path d="M 560 1120 Q 600 1230 700 1250 Q 800 1250 830 1160 Q 840 1080 760 1030 L 650 1020 Z" fill={ten} stroke={O} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${720 + i * 26} ${1060 + i * 30} q ${70 - i * 6} ${-10 + i * 8} ${90 - i * 10} ${40 + i * 8}`} stroke={O} strokeWidth={34} fill="none" strokeLinecap="round" />)}
      {[0, 1, 2, 3].map((i) => <path key={`b${i}`} d={`M ${720 + i * 26} ${1060 + i * 30} q ${70 - i * 6} ${-10 + i * 8} ${90 - i * 10} ${40 + i * 8}`} stroke={ten} strokeWidth={24} fill="none" strokeLinecap="round" />)}
      <path d="M 600 1150 Q 680 1190 760 1170" stroke={tenK} strokeWidth={6} fill="none" opacity={0.6} />
      {/* saat */}
      <g transform={`translate(${SX - 120} ${SY - 150}) rotate(42)`}>
        <rect x={-30} y={-140} width={60} height={280} rx={10} fill="#2a2a2e" stroke="#0a0a0c" strokeWidth={6} />
        <circle r={78} fill="#c8ccd2" stroke="#0a0a0c" strokeWidth={8} />
        <circle r={64} fill="#eef0f2" />
        {new Array(12).fill(0).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M ${Math.cos(a) * 54} ${Math.sin(a) * 54} L ${Math.cos(a) * 62} ${Math.sin(a) * 62}`} stroke="#2a2a2e" strokeWidth={i % 3 ? 3 : 6} />; })}
        <path d={`M 0 0 L ${Math.cos(-1.2) * 32} ${Math.sin(-1.2) * 32}`} stroke="#1a1a1c" strokeWidth={7} strokeLinecap="round" />
        <path d={`M 0 0 L ${Math.cos(-0.4) * 46} ${Math.sin(-0.4) * 46}`} stroke="#1a1a1c" strokeWidth={5} strokeLinecap="round" />
        <path d={`M 0 0 L ${Math.cos(ibre) * 56} ${Math.sin(ibre) * 56}`} stroke="#c81e2a" strokeWidth={2.5} strokeLinecap="round" />
        <circle r={5} fill="#1a1a1c" />
        {/* çatlak cam */}
        <path d="M -20 -60 L -6 -14 L 30 -4 L 58 20 M -6 -14 L -40 20 L -50 46 M 30 -4 L 22 40 M -6 -14 L 10 -58" stroke="#ffffff" strokeWidth={2.4} fill="none" opacity={0.85} />
        <path d="M -60 -30 Q -20 -70 30 -60" stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.35} />
      </g>
      {/* soğuk tepe ışığı */}
      <rect x={-600} y={-400} width={2280} height={2720} fill="#5a70b8" opacity={0.08} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};
