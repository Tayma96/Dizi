/* =====================================================================================
 * 7/24 Bölüm 11 · parça 1: "b11_ev": Ece'nin evi, kasım akşamı 18:00 (dışarısı alacakaranlık).
 *  Elle kurgulanmış tek sahne zaman çizelgesi; görünüm KURGU listesinden seçilir (sert kesmeler).
 *   saat  : komodinin yakını: dijital çalar saat (18:00), bardak, deste, telefon, boş sivilce kremi; Ece'nin eli üstten vurur
 *   tepe  : yatağın tam üstünden: Ece sırtüstü (göz bandı), yorgan göğsüne kadar, bir bacak dışarıda, yatak para dolu, yerde boş çanta
 *   oda   : yatağın ayak ucundan oda: arkada yatak başı + pencere, sağda aynalı masa (balyalar), sağ duvarda salona kapı
 *   salon : Ev724Salon (B7): sofra; anne + Ece
 *   kutu  : sofranın üstünden yakın: annenin eli kutuyu iter, Ece'nin elleri alır
 *   flash : B10 P2'den 1,5 sn (gölgede koparma + yüze sıçrayan kan), sert renk + sarsıntı
 *   ayna  : aynanın gözünden: Ece masaya oturur (çerçevede ampuller)
 *  prm: t0, kurgu [[t, görünüm]], cam {görünüm: [[t,cx,cy,z]]}, titre {görünüm: px},
 *       kar {görünüm: {ece?: {...}, anne?: {...}}} (Inserts16 karakter alanları: yer [[t,x,y,size]] ...),
 *       zil [[t0,t1]] (alarm çalıyor), el [[t, x, y, kalk]] (saat görünümünde Ece'nin eli), vurus [t1, t2, t3] (bardak, deste, saat),
 *       odaKapi [[t,k]] (salon kapısı aralığı 0..1), golge [[t, x, görünür]] (oda: kapı ışığında annenin gölgesi),
 *       dusenPara [{t, x, y, dx, dy}] (oda: Ece kalkarken üstünden düşen banknotlar), kutu [[t, x, y]] (kutu görünümü), kutuEl [[t, ..]]
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { karakter, type KarCiz } from "./Inserts16";
import { Ev724SalonBG, Ev724SalonFG } from "../sets/ev724";
import { sstep } from "./bocek";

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
const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = sstep(a[0], b[0], t);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): T => {
  let v = def;
  for (const [a, x] of k ?? []) if (t >= a) v = x;
  return v;
};
const aralik = (r: number[][] | undefined, t: number) => (r ?? []).some(([a, b]) => t >= a && t < b);
const O = "#2b1d1a";
const camT = (cx: number, cy: number, z: number, sx = 0, sy = 0, r = 0) => `translate(${540 + sx}px, ${960 + sy}px) rotate(${r}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`;
const SVG: React.FC<{ children: React.ReactNode; blend?: React.CSSProperties["mixBlendMode"]; filtre?: string }> = ({ children, blend, filtre }) => (
  <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none", mixBlendMode: blend, filter: filtre }}>{children}</svg>
);
const kar = (k: KarCiz | null) => (k ? <>{k.govde}{k.on}</> : null);
const R = (s: string) => random(s);

/* ------------------------------------------------------------------ para */
const PARA = "#4a9a64", PARAK = "#2a6a40", PARAA = "#8fcf9f";
export const Banknot: React.FC<{ x: number; y: number; a: number; s?: number; kivrik?: number }> = ({ x, y, a, s = 1, kivrik = 0 }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s})`}>
    <path d={`M -62 -28 L 62 -28 Q ${64 + kivrik * 10} 0 62 28 L -62 28 Q ${-60 + kivrik * 6} 0 -62 -28 Z`} fill={PARA} stroke={PARAK} strokeWidth={3} />
    <rect x={-54} y={-21} width={108} height={42} rx={4} fill="none" stroke={PARAA} strokeWidth={2.5} />
    <ellipse cx={-22} cy={0} rx={14} ry={16} fill={PARAA} opacity={0.75} />
    <text x={30} y={9} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={22} fill="#d8f0dc">200</text>
    <path d="M -62 -28 L 62 -28" stroke="#ffffff" strokeWidth={2} opacity={0.35} />
  </g>
);
/** bantlı deste (üstten) */
export const DesteUst: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-66} y={-26} width={132} height={60} rx={4} fill="#000" opacity={0.25} />
    {[8, 4, 0].map((d, i) => <rect key={i} x={-64 + d * 0.3} y={-30 + d * 0.4} width={128} height={56} rx={3} fill={i === 2 ? PARA : PARAK} stroke={PARAK} strokeWidth={2.5} />)}
    <rect x={-62} y={-28} width={124} height={52} rx={3} fill="none" stroke={PARAA} strokeWidth={2} />
    <rect x={-14} y={-31} width={28} height={58} fill="#f2ead2" stroke="#8a7a50" strokeWidth={2.5} />
  </g>
);
/** balya: streçlenmiş deste blokları (önden-üstten), etiketli */
const Balya: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={160} ry={22} fill="#000" opacity={0.3} />
    <path d="M -150 0 L -150 -120 L -110 -160 L 150 -160 L 150 -40 L 110 0 Z" fill={PARAK} stroke={O} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -150 -120 L -110 -160 L 150 -160 L 110 -120 Z" fill={PARA} stroke={O} strokeWidth={3} />
    <rect x={-150} y={-120} width={260} height={120} fill={PARA} stroke={O} strokeWidth={4} />
    {[-90, -30, 30, 90].map((dx) => [-90, -50].map((dy) => <rect key={`${dx}${dy}`} x={dx - 22} y={dy - 14} width={44} height={30} fill="none" stroke={PARAA} strokeWidth={2} opacity={0.7} />))}
    <path d="M -150 -60 H 110 M -20 -120 V 0" stroke="#f2ead2" strokeWidth={10} />
    <path d="M -120 -110 L 90 -20" stroke="#ffffff" strokeWidth={12} opacity={0.22} />
    <rect x={-60} y={-50} width={80} height={24} fill="#f2ead2" stroke="#8a7a50" strokeWidth={2} />
    <text x={-20} y={-32} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={16} fill="#3a3a2a">100.000</text>
  </g>
);

/* ------------------------------------------------------------------ SAAT görünümü (komodin yakın) */
const SaatGorunum: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const caliyor = aralik(p.zil, tg);
  const [v1, v2, v3] = (p.vurus ?? [99, 99, 99]) as number[];
  const zipla = (t0: number, a = 1) => (tg >= t0 && tg < t0 + 0.5 ? a * Math.sin(((tg - t0) / 0.5) * Math.PI) * Math.exp(-(tg - t0) * 4) : 0);
  const jx = caliyor ? 7 * Math.sin(f * 2.7) : 0, jr = caliyor ? 2.2 * Math.sin(f * 3.3) : 0, jy = caliyor ? -Math.abs(6 * Math.sin(f * 1.9)) : 0;
  const hop = zipla(v3, 40);
  const bardakEg = 14 * zipla(v1, 1) + (tg > v1 ? 3 * Math.exp(-(tg - v1) * 2) * Math.sin((tg - v1) * 22) : 0);
  const kolon = Math.floor(tg * 2) % 2 === 0;
  // el: [x, y, kalk 0..1]
  const [hx, hy, kalk] = kf(p.el, tg, [-200, 1700, 0]);
  const elVar = hx > -150;
  return (
    <SVG>
      <defs>
        <linearGradient id="b11duvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e1a30" /><stop offset="1" stopColor="#2e2844" /></linearGradient>
        <linearGradient id="b11gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2450" /><stop offset="0.65" stopColor="#5a4a7a" /><stop offset="1" stopColor="#e88a5a" /></linearGradient>
        <linearGradient id="b11ahsap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a3a" /><stop offset="1" stopColor="#5a3820" /></linearGradient>
        <radialGradient id="b11kirmizi" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff3030" stopOpacity={0.55} /><stop offset="1" stopColor="#ff3030" stopOpacity={0} /></radialGradient>
        <filter id="b11bl"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="b11vin" cx="0.5" cy="0.5" r="0.7"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient>
      </defs>
      <filter id="b11dof"><feGaussianBlur stdDeviation="5" /></filter>
      <g filter="url(#b11dof)">
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11duvar)" />
      {/* duvar kâğıdı: minik yıldızlar */}
      {new Array(60).fill(0).map((_, i) => <path key={i} d={`M ${(i * 97) % 1300 - 100} ${(i * 173) % 1100 + 20} l 4 10 l 10 2 l -8 6 l 2 10 l -8 -6 l -8 6 l 2 -10 l -8 -6 l 10 -2 Z`} fill="#c8b8e8" opacity={0.12} />)}
      {/* sağda pencere: alacakaranlık + şehir ışıkları + tül perde */}
      <rect x={760} y={120} width={380} height={900} fill="url(#b11gok)" />
      {new Array(22).fill(0).map((_, i) => <rect key={i} x={780 + (i * 53) % 340} y={740 + (i * 37) % 240} width={10} height={8} fill="#ffd890" opacity={0.7} />)}
      <path d="M 760 760 L 820 700 L 860 740 L 920 660 L 990 720 L 1060 680 L 1140 740 L 1140 1020 L 760 1020 Z" fill="#141a30" opacity={0.85} />
      <rect x={760} y={120} width={380} height={900} fill="none" stroke="#e8e0f0" strokeWidth={18} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${770 + i * 36} 110 Q ${790 + i * 36} 560 ${776 + i * 36} 1030`} stroke="#f4c8dc" strokeWidth={26} opacity={0.3} fill="none" />)}
      {/* pencereden süzülen soğuk ışık (duvarda) */}
      <path d="M 760 300 L 300 700 L 300 1180 L 760 1000 Z" fill="#8aa0e0" opacity={0.06} />
      {/* masa lambası (sönük, solda kesik) */}
      <path d="M -40 520 L 140 520 L 190 760 L -90 760 Z" fill="#f4dcc8" stroke={O} strokeWidth={5} opacity={0.95} />
      <rect x={40} y={760} width={22} height={420} fill="#c8a880" stroke={O} strokeWidth={4} />
      <ellipse cx={51} cy={1180} rx={110} ry={26} fill="#c8a880" stroke={O} strokeWidth={4} />
      </g>
      {/* komodin üstü */}
      <path d="M -200 1120 L 1280 1120 L 1400 1980 L -320 1980 Z" fill="url(#b11ahsap)" />
      {new Array(9).fill(0).map((_, i) => <path key={i} d={`M -260 ${1160 + i * 90} Q 540 ${1150 + i * 92} 1340 ${1160 + i * 90}`} stroke="#4a2e1a" strokeWidth={3} opacity={0.35} fill="none" />)}
      <path d="M -200 1120 L 1280 1120" stroke="#b08060" strokeWidth={8} />
      {/* saatin kırmızı ışığı yüzeyde (alarm çaldıkça nabız gibi) */}
      <ellipse cx={560} cy={1190} rx={360} ry={90} fill="url(#b11kirmizi)" opacity={caliyor ? 0.7 + 0.3 * Math.sin(f * 0.9) : 0.6} />
      <ellipse cx={560} cy={1160} rx={520} ry={150} fill="url(#b11kirmizi)" opacity={caliyor ? 0.25 + 0.2 * Math.sin(f * 0.9) : 0.15} />
      {/* bardak (ilk vuruş: sallanır, su çalkalanır) */}
      <g transform={`rotate(${bardakEg} 230 1180)`}>
        <ellipse cx={230} cy={1180} rx={70} ry={16} fill="#000" opacity={0.3} />
        <path d="M 168 900 L 292 900 L 280 1176 Q 230 1188 180 1176 Z" fill="#cfe6f4" fillOpacity={0.35} stroke="#e8f4fa" strokeWidth={5} />
        <path d={`M 174 ${1010 + 8 * Math.sin(tg * 18) * Math.exp(-Math.max(0, tg - v1) * 2) * (tg > v1 ? 1 : 0)} Q 230 ${1000 - 14 * Math.sin(tg * 18) * Math.exp(-Math.max(0, tg - v1) * 2) * (tg > v1 ? 1 : 0)} 286 1010 L 280 1172 Q 230 1182 182 1172 Z`} fill="#8ac0e0" opacity={0.55} />
        <path d="M 186 920 L 182 1150" stroke="#ffffff" strokeWidth={8} opacity={0.4} />
      </g>
      {/* bardaktan sıçrayan damlalar */}
      {tg > v1 && tg < v1 + 0.6 ? [0, 1, 2, 3].map((i) => { const u = (tg - v1) / 0.6; return <circle key={i} cx={230 + (i - 1.5) * 30 * u * 2} cy={990 - 120 * u + 300 * u * u} r={7} fill="#a8d0f0" opacity={1 - u} />; }) : null}
      {/* deste + gevşek banknotlar (ikinci vuruş: üstteki banknotlar kalkar) */}
      <DesteUst x={880} y={1300} a={-8} s={1.5} />
      {[0, 1, 2].map((i) => {
        const u = tg > v2 ? Math.min(1, (tg - v2) / 1.0) : 0;
        const x = 860 + i * 30 + u * (i - 1) * 140, y = 1260 - 10 * i - Math.sin(u * Math.PI) * 220 + u * 60;
        return <Banknot key={i} x={x} y={y} a={-6 + i * 14 + u * (i - 1) * 160} s={1.3} kivrik={u} />;
      })}
      {/* telefon (ters), toka, boş sivilce kremi tüpü */}
      <g transform="translate(330 1560) rotate(-14)"><rect x={-90} y={-170} width={180} height={340} rx={26} fill="#2a2a34" stroke={O} strokeWidth={5} /><circle cx={-48} cy={-128} r={18} fill="#1a1a20" stroke="#4a4a5a" strokeWidth={4} /></g>
      <g transform="translate(780 1620)"><ellipse cx={0} cy={0} rx={70} ry={36} fill="none" stroke="#ff8fb3" strokeWidth={26} /><ellipse cx={0} cy={0} rx={70} ry={36} fill="none" stroke="#ffb3cc" strokeWidth={10} strokeDasharray="8 10" /></g>
      <g transform="translate(110 1430) rotate(28)">
        <path d="M -30 -110 L 30 -110 L 36 60 Q 0 50 -36 60 Z" fill="#f4f0e8" stroke={O} strokeWidth={4} />
        <path d="M -36 60 L 36 60 L 30 90 L -30 90 Z" fill="#e8e0d0" stroke={O} strokeWidth={4} />
        <path d="M -30 -110 Q -10 -60 20 -40 Q 30 -80 30 -110" fill="#d8d0c4" stroke={O} strokeWidth={2} />
        <rect x={-22} y={-20} width={44} height={50} fill="#7ac0a8" />
        <text x={0} y={12} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={13} fill="#fff">AKNE</text>
        <rect x={-14} y={90} width={28} height={30} rx={4} fill="#3a9a7a" stroke={O} strokeWidth={3} />
      </g>
      {/* DİJİTAL ÇALAR SAAT: krem gövde, kırmızı 18:00; çalarken titrer, son vuruşta zıplar */}
      <g transform={`translate(${560 + jx} ${1150 + jy - hop}) rotate(${jr})`}>
        <ellipse cx={0} cy={0} rx={250} ry={30} fill="#000" opacity={0.35} />
        <path d="M -230 -10 L -230 -300 Q -230 -340 -190 -340 L 190 -340 Q 230 -340 230 -300 L 230 -10 Z" fill="#f2e8dc" stroke={O} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 196 -330 Q 222 -320 222 -290 L 222 -20" stroke="#d8c8b8" strokeWidth={12} fill="none" />
        <rect x={-196} y={-300} width={392} height={220} rx={22} fill="#1a0c0e" stroke="#3a2a2a" strokeWidth={5} />
        <text x={0} y={-152} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={112} fill="#ff2a2a" letterSpacing={-4}>{kolon ? "18:00" : "18 00"}</text>
        <text x={0} y={-152} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={112} fill="#ff6a5a" opacity={0.35} filter="url(#b11bl)">18:00</text>
        {/* alarm çanı simgesi (çalarken yanıp söner) */}
        <g transform="translate(-160 -272)" opacity={caliyor ? (Math.floor(f / 6) % 2 ? 1 : 0.2) : 0.15}>
          <path d="M -12 10 Q -12 -12 0 -14 Q 12 -12 12 10 L 16 14 L -16 14 Z" fill="#ff2a2a" />
          <circle cx={0} cy={18} r={4} fill="#ff2a2a" />
        </g>
        <text x={150} y={-266} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={22} fill="#ff2a2a" opacity={0.85}>PM</text>
        {/* üstte erteleme düğmesi (vurulunca çöker) */}
        <rect x={-120} y={-372 + (tg >= v3 && tg < v3 + 0.25 ? 18 : 0)} width={240} height={36} rx={12} fill="#ff8fb3" stroke={O} strokeWidth={5} />
        <text x={0} y={-347 + (tg >= v3 && tg < v3 + 0.25 ? 18 : 0)} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={20} fill="#fff">SNOOZE</text>
        <rect x={-180} y={-8} width={40} height={18} rx={6} fill="#c8b8a8" stroke={O} strokeWidth={3} />
        <rect x={140} y={-8} width={40} height={18} rx={6} fill="#c8b8a8" stroke={O} strokeWidth={3} />
      </g>
      {/* ECE'NİN ELİ: üstten (yatak tarafı, sol üst) uzanan çıplak kol; avuç aşağı, parmaklar açık */}
      {elVar ? (() => {
        const sx = -330, sy = 1060;                   // omuz kadraj dışında (solda, yatak tarafı)
        const ex = (sx + hx) / 2 - 20, ey = Math.min(sy, hy) - 90 - 70 * kalk;
        const ten = "#f0c8a8", tenK = "#dcac88";
        return (
          <g>
            <path d={`M ${sx} ${sy} Q ${ex} ${ey} ${hx} ${hy - 30}`} stroke={O} strokeWidth={104} fill="none" strokeLinecap="round" />
            <path d={`M ${sx} ${sy} Q ${ex} ${ey} ${hx} ${hy - 30}`} stroke={ten} strokeWidth={92} fill="none" strokeLinecap="round" />
            <path d={`M ${sx + 30} ${sy + 30} Q ${ex + 10} ${ey + 34} ${hx - 10} ${hy - 4}`} stroke={tenK} strokeWidth={16} fill="none" opacity={0.6} strokeLinecap="round" />
            <g transform={`translate(${hx} ${hy}) rotate(${-20 + 30 * kalk}) scale(${1 - 0.12 * kalk} 1)`}>
              <path d="M -70 -50 Q -86 30 -40 70 L 50 70 Q 86 30 70 -50 Q 0 -78 -70 -50 Z" fill={ten} stroke={O} strokeWidth={5} />
              {[-48, -16, 16, 46].map((fx, i) => <path key={i} d={`M ${fx - 14} 60 Q ${fx - 16} ${128 - Math.abs(fx) * 0.3 - 20 * kalk} ${fx} ${138 - Math.abs(fx) * 0.3 - 22 * kalk} Q ${fx + 16} ${128 - Math.abs(fx) * 0.3 - 20 * kalk} ${fx + 14} 60 Z`} fill={ten} stroke={O} strokeWidth={4.5} />)}
              <path d="M 66 -10 Q 112 10 104 56 Q 92 66 70 40 Z" fill={ten} stroke={O} strokeWidth={4.5} />
              {[-48, -16, 16, 46].map((fx, i) => <path key={`n${i}`} d={`M ${fx - 7} ${112 - Math.abs(fx) * 0.3 - 18 * kalk} q 7 -6 14 0`} stroke="#ff8fb3" strokeWidth={9} strokeLinecap="round" fill="none" />)}
            </g>
          </g>
        );
      })() : null}
      {/* ışık: pencereden soğuk kenar (sağdan), bardakta kırmızı yansıma, köşeler karanlık */}
      <path d={`M 1080 120 L 600 1120 L 1080 1120 Z`} fill="#8aa8ff" opacity={0.07} />
      <path d="M 280 920 L 286 1160" stroke="#ff4a3a" strokeWidth={6} opacity={0.35} />
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11vin)" />
      {/* vurulunca saat ekranı bir an söner (SNOOZE) */}
      {tg >= v3 && tg < v3 + 0.12 ? <rect x={360} y={850} width={400} height={230} fill="#000" opacity={0.6} /> : null}
    </SVG>
  );
};

/* ------------------------------------------------------------------ TEPE görünümü (yatağın üstünden) */
const NOTLAR = (() => {
  const L: { x: number; y: number; a: number; s: number; tip: number }[] = [];
  for (let i = 0; i < 150; i++) {
    const x = 200 + R(`nx${i}`) * 680, y = 260 + R(`ny${i}`) * 1620;
    L.push({ x, y, a: R(`na${i}`) * 360, s: 0.85 + R(`ns${i}`) * 0.35, tip: R(`nt${i}`) < 0.12 ? 1 : 0 });
  }
  return L;
})();
const TepeGorunum: React.FC<{ p: Prm; tg: number; ece: KarCiz | null }> = ({ p, tg, ece }) => {
  const uyan = kf1(p.uyan, tg, 0);
  const yanak = p.yanakPara !== undefined ? tg < p.yanakPara : true;
  const yUc = p.yanakPara !== undefined && tg >= p.yanakPara ? Math.min(1, (tg - p.yanakPara) / 0.7) : 0;
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b11parke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6040" /><stop offset="1" stopColor="#6a4428" /></linearGradient>
          <radialGradient id="b11tepeIs" cx="0.75" cy="0.1" r="1"><stop offset="0" stopColor="#9ab0f0" stopOpacity={0.22} /><stop offset="1" stopColor="#0a0a20" stopOpacity={0.4} /></radialGradient>
        </defs>
        {/* parke */}
        <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11parke)" />
        {new Array(30).fill(0).map((_, i) => <path key={i} d={`M ${-600 + i * 80} -400 V 2320`} stroke="#4a2e1a" strokeWidth={3} opacity={0.5} />)}
        {new Array(40).fill(0).map((_, i) => <path key={`h${i}`} d={`M ${-600 + (i % 30) * 80} ${(i * 211) % 2700 - 400} h 80`} stroke="#4a2e1a" strokeWidth={3} opacity={0.4} />)}
        {/* tüylü pembe halı (sağ alt) */}
        <ellipse cx={1150} cy={1500} rx={300} ry={240} fill="#f6d0dc" />
        {new Array(70).fill(0).map((_, i) => { const a = (i / 70) * Math.PI * 2; return <path key={i} d={`M ${1150 + Math.cos(a) * 290} ${1500 + Math.sin(a) * 230} l ${Math.cos(a) * 18} ${Math.sin(a) * 18}`} stroke="#f6d0dc" strokeWidth={8} strokeLinecap="round" />; })}
        {/* BOŞ PARA ÇANTASI yerde (açık, içi kara) */}
        <g transform="translate(1080 1520) rotate(-24)">
          <rect x={-190} y={-110} width={380} height={230} rx={40} fill="#221d19" stroke="#060504" strokeWidth={7} />
          <path d="M -150 -60 Q 0 -90 150 -60 L 150 40 Q 0 70 -150 40 Z" fill="#050403" />
          <path d="M -150 -60 Q 0 -90 150 -60" stroke="#8a8070" strokeWidth={5} strokeDasharray="7 5" fill="none" />
          <path d="M -150 40 Q 0 70 150 40" stroke="#8a8070" strokeWidth={5} strokeDasharray="7 5" fill="none" />
          <path d="M -90 -110 Q -60 -190 0 -186 Q 60 -190 90 -110" stroke="#0a0806" strokeWidth={18} fill="none" />
          <rect x={-56} y={84} width={112} height={26} fill="#e8e0c0" stroke="#5a5040" strokeWidth={2} />
        </g>
        {/* komodin (sol üst, üstten) */}
        <rect x={-180} y={140} width={330} height={300} rx={10} fill="#9a6a44" stroke={O} strokeWidth={5} />
        <rect x={-20} y={190} width={130} height={80} rx={14} fill="#f2e8dc" stroke={O} strokeWidth={4} />
        <circle cx={-110} cy={330} r={40} fill="#cfe6f4" fillOpacity={0.5} stroke="#e8f4fa" strokeWidth={5} />
        {/* yatak: başlık, şilte, çarşaf */}
        <rect x={150} y={100} width={780} height={1860} rx={20} fill="#5a3a26" stroke={O} strokeWidth={6} />
        <rect x={150} y={100} width={780} height={110} rx={16} fill="#7a5034" stroke={O} strokeWidth={5} />
        <rect x={176} y={216} width={728} height={1720} rx={26} fill="#efe8f2" stroke="#c8bcd0" strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${200 + i * 160} 1000 q 40 300 -10 700`} stroke="#d8cce0" strokeWidth={5} fill="none" opacity={0.7} />)}
        {/* yastıklar: başın altındaki + yana itilmiş */}
        <path d="M 290 250 Q 540 220 760 250 Q 800 330 760 420 Q 540 450 290 420 Q 250 330 290 250 Z" fill="#fbf6fb" stroke="#c8bcd0" strokeWidth={5} />
        <path d="M 330 300 Q 540 280 720 300" stroke="#e0d4e8" strokeWidth={6} fill="none" />
        <g transform="translate(830 330) rotate(24)"><path d="M -110 -70 Q 0 -90 110 -70 Q 130 0 110 70 Q 0 90 -110 70 Q -130 0 -110 -70 Z" fill="#ffd6e4" stroke="#d8a0b8" strokeWidth={5} />{[-60, 0, 60].map((x) => <circle key={x} cx={x} cy={0} r={10} fill="#ffffff" opacity={0.6} />)}</g>
        {/* yana tekmelenmiş yorgan yığını (bacağın ALTINDA) */}
        <path d="M 640 1080 Q 820 1040 930 1160 Q 1010 1380 940 1700 Q 870 1880 700 1900 Q 760 1620 700 1400 Q 660 1240 640 1080 Z" fill="#b8a8e8" stroke="#6a5aa8" strokeWidth={5} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${700 + i * 50} ${1150 + i * 40} Q ${820 + i * 30} ${1400 + i * 60} ${760 + i * 40} ${1800}`} stroke="#8a7ac8" strokeWidth={6} fill="none" opacity={0.7} />)}
        {/* yorganın altındaki notlar (yatakta) */}
        {NOTLAR.slice(0, 60).filter((n) => !(n.x > 360 && n.x < 720 && n.y > 250 && n.y < 860)).map((n, i) => (n.tip ? <DesteUst key={i} x={n.x} y={n.y} a={n.a} s={0.8} /> : <Banknot key={i} x={n.x} y={n.y} a={n.a} s={n.s} />))}
      </SVG>
      {ece ? ece.govde : null}
      <SVG>
        {/* ANA YORGAN: göğüsten aşağı, sağ kenarı dışarıdaki bacağın yanından iner (dağınık, buruşuk) */}
        <path d="M 196 860 Q 360 820 540 846 Q 640 856 668 880 Q 640 1020 620 1110 Q 640 1300 700 1500 Q 740 1700 720 1930 L 196 1930 Q 160 1500 196 860 Z" fill="#c8b8f4" stroke="#6a5aa8" strokeWidth={6} strokeLinejoin="round" />
        <path d="M 196 860 Q 360 820 540 846 Q 640 856 668 880 L 660 930 Q 520 900 360 900 Q 260 904 200 930 Z" fill="#f4eef8" stroke="#6a5aa8" strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${240 + i * 80} 960 Q ${280 + i * 90} ${1300 + i * 40} ${250 + i * 85} 1900`} stroke="#9a8ad8" strokeWidth={6} fill="none" opacity={0.6} />)}
        {[0, 1, 2, 3].map((i) => <path key={`y${i}`} d={`M 220 ${1100 + i * 220} q 120 -40 260 10 q 100 30 180 -10`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.25} />)}
        {/* yıldız deseni */}
        {new Array(18).fill(0).map((_, i) => <circle key={`s${i}`} cx={240 + (i * 131) % 420} cy={1000 + (i * 197) % 880} r={7} fill="#ffffff" opacity={0.45} />)}
      </SVG>
      {ece ? ece.on : null}
      <SVG>
        {/* yorganın ve Ece'nin ÜSTÜNDEKİ notlar (gece üstüne boca etmiş) */}
        {NOTLAR.slice(60, 112).map((n, i) => {
          // yüz, boyun ve göğüs görünsün: gövdenin üstüne yalnız birkaç not; çoğu yatağın kenarlarında
          if (n.x > 360 && n.x < 720 && n.y > 250 && n.y < 860) return null;
          if (n.x > 330 && n.x < 750 && n.y >= 860 && i % 3 !== 0) return null;
          const kay = uyan * (i % 3 === 0 ? 1 : 0);      // uyanınca bazıları kayar
          return n.tip ? <DesteUst key={i} x={n.x} y={n.y + 30 * kay} a={n.a} s={0.8} /> : <Banknot key={i} x={n.x + (i % 2 ? 20 : -20) * kay} y={n.y + 40 * kay} a={n.a + 30 * kay} s={n.s} />;
        })}
        {/* yanağına yapışmış banknot: uyanınca kayıp düşer */}
        {/* dudağında banknot: her nefeste kalkıp iner; uyanınca uçar */}
        {yanak || yUc < 1 ? <Banknot x={548 + 160 * yUc} y={652 - (yanak ? 10 * Math.max(0, Math.sin(tg * 2.2)) : 0) - 220 * yUc + 300 * yUc * yUc} a={-8 + (yanak ? 14 * Math.max(0, Math.sin(tg * 2.2)) : 0) + 200 * yUc} s={0.7} kivrik={0.4 + (yanak ? 0.4 * Math.sin(tg * 2.2) : 0)} /> : null}
        {/* panjurdan sızan sokak lambası şeritleri (çapraz) */}
        <g style={{ mixBlendMode: "screen" }}>
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${-200 + i * 150} ${-200 + i * 40} L ${40 + i * 150} ${-260 + i * 40} L ${1240 + i * 150} ${1900 + i * 40} L ${1000 + i * 150} ${1960 + i * 40} Z`} fill="#ffa850" opacity={0.1} />)}
        </g>
        <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11tepeIs)" />
      </SVG>
    </>
  );
};

/* ------------------------------------------------------------------ ODA görünümü (yatağın ayak ucundan) */
const OdaGorunum: React.FC<{ p: Prm; tg: number; ece: KarCiz | null; f: number }> = ({ p, tg, ece, f }) => {
  const kapi = kf1(p.odaKapi, tg, 0.12);
  const [gx, gv] = kf(p.golge, tg, [0, 0]);
  const yorganAc = kf1(p.yorganAc, tg, 0);   // 0 örtülü, 1 kenara atılmış
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b11oduvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3050" /><stop offset="1" stopColor="#4a3e5e" /></linearGradient>
          <linearGradient id="b11ogok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2450" /><stop offset="0.7" stopColor="#6a4e7a" /><stop offset="1" stopColor="#f09a6a" /></linearGradient>
          <linearGradient id="b11kapiIs" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#ffd8a0" stopOpacity={0.85} /><stop offset="1" stopColor="#ffd8a0" stopOpacity={0} /></linearGradient>
          <filter id="b11obl"><feGaussianBlur stdDeviation="16" /></filter>
        </defs>
        <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11oduvar)" />
        {/* duvarda peri ışıkları (sıcak minik ampuller, hafif titreşim) */}
        <path d="M -100 300 Q 200 380 500 300 Q 800 380 1100 300" stroke="#2a2230" strokeWidth={3} fill="none" />
        {new Array(16).fill(0).map((_, i) => { const x = -80 + i * 76, y = 300 + 40 * Math.sin((i / 15) * Math.PI * 2) * 0.9 + (i % 2) * 14; return <g key={i}><circle cx={x} cy={y + 14} r={30} fill="#ffd890" opacity={0.18 + 0.06 * Math.sin(f * 0.15 + i)} filter="url(#b11obl)" /><circle cx={x} cy={y + 14} r={9} fill="#ffe6a8" /></g>; })}
        {/* pencere (sol): alacakaranlık + şehir; pembe perdeler */}
        <rect x={-80} y={460} width={380} height={560} fill="url(#b11ogok)" stroke="#e8e0f0" strokeWidth={16} />
        {new Array(16).fill(0).map((_, i) => <rect key={i} x={-60 + (i * 61) % 340} y={830 + (i * 41) % 160} width={10} height={9} fill="#ffd890" opacity={0.75} />)}
        <path d="M -80 860 L 0 800 L 60 840 L 140 760 L 220 820 L 300 790 L 300 1020 L -80 1020 Z" fill="#141a30" />
        <path d="M -110 440 Q -60 740 -110 1060 L -20 1060 Q 10 740 -40 440 Z" fill="#f4b8cc" stroke="#c87898" strokeWidth={4} />
        <path d="M 330 440 Q 280 740 330 1060 L 240 1060 Q 210 740 260 440 Z" fill="#f4b8cc" stroke="#c87898" strokeWidth={4} />
        {/* poster (özgün): pembe kedi, "UYKU > HER ŞEY" */}
        <g transform="translate(470 560) rotate(-3)">
          <rect x={-120} y={-150} width={240} height={300} fill="#fff4f8" stroke={O} strokeWidth={5} />
          <circle cx={0} cy={-30} r={70} fill="#ffb3cc" stroke={O} strokeWidth={4} />
          <path d="M -60 -80 L -50 -130 L -20 -95 Z M 60 -80 L 50 -130 L 20 -95 Z" fill="#ffb3cc" stroke={O} strokeWidth={4} />
          <path d="M -30 -30 q 10 8 20 0 M 10 -30 q 10 8 20 0" stroke={O} strokeWidth={4} fill="none" />
          <text x={0} y={100} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={30} fill="#c84878">UYKU &gt; HER ŞEY</text>
        </g>
        {/* aynalı masa (sağ): büyük ayna, ampuller, üstünde 2-3 balya, makyaj eşyaları */}
        <rect x={640} y={880} width={460} height={60} fill="#e8dcd0" stroke={O} strokeWidth={5} />
        <rect x={660} y={940} width={30} height={420} fill="#d8ccc0" stroke={O} strokeWidth={4} />
        <rect x={1060} y={940} width={30} height={420} fill="#d8ccc0" stroke={O} strokeWidth={4} />
        <rect x={700} y={420} width={360} height={440} rx={30} fill="#9aa8c8" stroke="#f2e6d8" strokeWidth={22} />
        <path d="M 740 470 L 860 840 M 820 460 L 940 820" stroke="#ffffff" strokeWidth={18} opacity={0.18} />
        {[[690, 440], [690, 560], [690, 680], [690, 800], [1070, 440], [1070, 560], [1070, 680], [1070, 800], [800, 410], [960, 410]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill="#fff2d0" stroke="#c8b890" strokeWidth={3} />)}
        <Balya x={800} y={880} s={0.75} />
        <Balya x={960} y={880} s={0.7} />
        <Balya x={880} y={790} s={0.62} />
        {/* sağ duvarda salona kapı (aralık; sıcak ışık sızar) */}
        <path d="M 1090 520 L 1200 470 L 1200 1500 L 1090 1420 Z" fill="#2a2234" />
        <path d={`M 1090 520 L ${1090 + 110 * kapi} ${520 - 50 * kapi} L ${1090 + 110 * kapi} ${1500 - 80 * (1 - kapi)} L 1090 1420 Z`} fill="#ffd8a0" opacity={0.9} />
        <path d={`M 1090 1420 L ${1090 + 110 * kapi} 1500 L ${700 - 300 * kapi} 1920 L 900 1920 Z`} fill="url(#b11kapiIs)" opacity={0.45 + 0.4 * kapi} />
        {/* kapı ışığında annenin geçen gölgesi */}
        {gv > 0.01 ? <ellipse cx={1095 + 110 * kapi * gx} cy={900} rx={40} ry={260} fill="#2a1a10" opacity={0.6 * gv} filter="url(#b11obl)" /> : null}
        <path d={`M 1090 520 L ${1090 - 180 * (1 - kapi) - 30} 560 L ${1090 - 180 * (1 - kapi) - 30} 1460 L 1090 1420 Z`} fill="#e8dcd0" stroke={O} strokeWidth={5} />
        {/* duvar rafı: kitaplar, saksı, anneyle fotoğraf */}
        <rect x={60} y={880} width={300} height={16} fill="#c8a880" stroke={O} strokeWidth={3} />
        {[[80, 34, 90, "#c84878"], [116, 26, 76, "#4a7ac0"], [144, 30, 84, "#e8b040"], [176, 22, 70, "#7a5ab0"]].map(([x, w, h, c], i) => <rect key={i} x={x as number} y={880 - (h as number)} width={w as number} height={h as number} fill={c as string} stroke={O} strokeWidth={2.5} />)}
        <g transform="translate(250 880)"><path d="M -22 0 L -18 -36 L 18 -36 L 22 0 Z" fill="#d87a4a" stroke={O} strokeWidth={3} />{[-1, 0, 1].map((k) => <path key={k} d={`M 0 -36 q ${k * 26} -30 ${k * 10} -60`} stroke="#4a9a4a" strokeWidth={8} fill="none" strokeLinecap="round" />)}</g>
        <g transform="translate(320 880) rotate(4)"><rect x={-26} y={-66} width={52} height={66} fill="#f4f0e8" stroke={O} strokeWidth={3} /><rect x={-20} y={-60} width={40} height={44} fill="#e8c8a8" /><circle cx={-8} cy={-44} r={8} fill="#5a3a26" /><circle cx={9} cy={-42} r={8} fill="#3a2418" /></g>
        {/* başucu komodini + saat (18:00 kırmızı) */}
        <rect x={-140} y={1150} width={190} height={330} fill="#9a6a44" stroke={O} strokeWidth={5} />
        <rect x={-110} y={1080} width={120} height={70} rx={10} fill="#f2e8dc" stroke={O} strokeWidth={4} />
        <rect x={-100} y={1090} width={100} height={46} rx={6} fill="#1a0c0e" />
        <text x={-50} y={1124} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={30} fill="#ff2a2a">18:0{Math.floor(tg / 60) % 10}</text>
        <ellipse cx={-50} cy={1150} rx={110} ry={26} fill="#ff3030" opacity={0.18} filter="url(#b11obl)" />
        {/* masa sandalyesi: arkalığında Ece'nin market kazağı (sarı) */}
        <path d="M 800 1000 L 820 1400 M 960 1000 L 940 1400" stroke="#d8ccc0" strokeWidth={22} strokeLinecap="round" />
        <rect x={790} y={990} width={180} height={60} rx={14} fill="#e8dcd0" stroke={O} strokeWidth={4} />
        <path d="M 800 1010 Q 880 980 960 1010 L 990 1180 Q 940 1200 930 1150 L 900 1060 L 860 1060 L 830 1150 Q 820 1200 770 1180 Z" fill="#c8902a" stroke={O} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 810 1030 Q 880 1010 950 1030" stroke="#a8741a" strokeWidth={5} fill="none" />
        {/* yatak başlığı + yatak (arkada; Ece içinde oturur) */}
        <rect x={60} y={1010} width={760} height={260} rx={30} fill="#7a5034" stroke={O} strokeWidth={6} />
        <path d="M 100 1040 Q 440 990 780 1040" stroke="#9a6a44" strokeWidth={10} fill="none" />
        <path d="M 120 1140 Q 440 1110 760 1140 L 760 1250 L 120 1250 Z" fill="#fbf6fb" stroke="#c8bcd0" strokeWidth={5} />
        <g transform="translate(700 1170) rotate(14)"><path d="M -90 -50 Q 0 -66 90 -50 Q 106 0 90 50 Q 0 66 -90 50 Q -106 0 -90 -50 Z" fill="#ffd6e4" stroke="#d8a0b8" strokeWidth={5} /></g>
        {/* yatağa fırlatılmış göz bandı */}
        {p.bantYatak !== undefined && tg >= p.bantYatak ? (
          <g transform={`translate(560 ${1236 - 60 * Math.max(0, 1 - (tg - p.bantYatak) / 0.25)}) rotate(-18) scale(0.55)`}>
            <path d="M -70 0 Q -72 -34 -36 -36 Q -18 -38 0 -28 Q 18 -38 36 -36 Q 72 -34 70 0 Q 72 34 36 34 Q 18 36 0 24 Q -18 36 -36 34 Q -72 34 -70 0 Z" fill="#ffb3cc" stroke={O} strokeWidth={5} />
            <path d="M -54 -28 L -42 -60 L -28 -32 Z M 54 -28 L 42 -60 L 28 -32 Z" fill="#ffb3cc" stroke={O} strokeWidth={4} />
            <path d="M -46 2 q 14 10 28 0 M 18 2 q 14 10 28 0" stroke="#6a2a50" strokeWidth={5} fill="none" />
          </g>
        ) : null}
        {/* pembe peluş kedi */}
        <g transform="translate(180 1190) rotate(-10)">
          <ellipse cx={0} cy={20} rx={52} ry={44} fill="#ffc0d4" stroke={O} strokeWidth={4} />
          <circle cx={0} cy={-34} r={40} fill="#ffc0d4" stroke={O} strokeWidth={4} />
          <path d="M -34 -56 L -30 -88 L -10 -68 Z M 34 -56 L 30 -88 L 10 -68 Z" fill="#ffc0d4" stroke={O} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -18 -36 q 6 5 12 0 M 6 -36 q 6 5 12 0" stroke={O} strokeWidth={3.5} fill="none" />
          <ellipse cx={0} cy={-24} rx={5} ry={3.5} fill="#ff6f9a" />
        </g>
      </SVG>
      {ece && !aralik(p.eceOnde, tg) ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: "polygon(-600px -400px, 1680px -400px, 1680px 1645px, -600px 1645px)" }}>{kar(ece)}</div> : null}
      <SVG>
        {/* yatağın ön kısmı + yorgan (Ece'nin belinden aşağısını örter; kalkarken kenara atılır) */}
        <path d={`M 20 1260 Q 440 ${1230 - 20 * yorganAc} 860 1260 L 900 1640 L -20 1640 Z`} fill="#efe8f2" stroke="#c8bcd0" strokeWidth={5} />
        <path d={`M ${20 + 520 * yorganAc} ${1250 + 30 * yorganAc} Q ${440 + 260 * yorganAc} ${1220 + 40 * yorganAc} ${860 + 60 * yorganAc} 1270 L ${900 + 40 * yorganAc} 1660 L ${-20 + 560 * yorganAc} 1680 Z`} fill="#c8b8f4" stroke="#6a5aa8" strokeWidth={6} strokeLinejoin="round" />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${120 + 520 * yorganAc + i * 180} 1300 Q ${160 + 520 * yorganAc + i * 170} 1480 ${120 + 520 * yorganAc + i * 190} 1650`} stroke="#9a8ad8" strokeWidth={6} fill="none" opacity={0.6} />)}
        {kf1(p.tumsek, tg, 0) > 0.01 ? <ellipse cx={440} cy={1262 - 26 * kf1(p.tumsek, tg, 0)} rx={160} ry={60 * kf1(p.tumsek, tg, 0)} fill="#c8b8f4" stroke="#6a5aa8" strokeWidth={5} /> : null}
        <rect x={-40} y={1640} width={980} height={70} rx={10} fill="#5a3a26" stroke={O} strokeWidth={6} />
        {/* yorganda ve yerde banknotlar */}
        {NOTLAR.slice(0, 26).map((n, i) => <Banknot key={i} x={60 + (n.x - 200) * 1.2} y={1300 + (n.y - 260) * 0.2} a={n.a} s={0.8} />)}
        {NOTLAR.slice(26, 44).map((n, i) => <Banknot key={`y${i}`} x={(n.x - 200) * 1.6 - 80} y={1760 + (n.y - 260) * 0.1} a={n.a} s={1.1} />)}
      </SVG>
      {ece && aralik(p.eceOnde, tg) ? kar(ece) : null}
      <SVG>
        {/* kedi terlikler (yatağın önünde) */}
        {[[150, 1830, -8], [250, 1850, 10]].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
            <ellipse cx={0} cy={0} rx={56} ry={26} fill="#ffb3cc" stroke={O} strokeWidth={4} />
            <path d="M -40 -14 L -34 -40 L -18 -20 Z M 40 -14 L 34 -40 L 18 -20 Z" fill="#ffb3cc" stroke={O} strokeWidth={3} />
            <path d="M -12 -6 q 4 4 8 0 M 4 -6 q 4 4 8 0" stroke={O} strokeWidth={2.5} fill="none" />
          </g>
        ))}
      </SVG>
      {/* IŞIK: sağdan ayna ampulleri (sıcak anahtar), soldan pencere (soğuk dolgu), kapı huzmesi; köşeler karanlık */}
      <SVG blend="soft-light">
        <defs>
          <radialGradient id="b11sicak" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffcf80" stopOpacity={0.9} /><stop offset="1" stopColor="#ffcf80" stopOpacity={0} /></radialGradient>
          <radialGradient id="b11soguk" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#6a8aff" stopOpacity={0.8} /><stop offset="1" stopColor="#6a8aff" stopOpacity={0} /></radialGradient>
        </defs>
        <circle cx={880} cy={700} r={760} fill="url(#b11sicak)" />
        <circle cx={60} cy={760} r={640} fill="url(#b11soguk)" />
      </SVG>
      <SVG><defs><radialGradient id="b11ovin" cx="0.5" cy="0.45" r="0.75"><stop offset="0.5" stopColor="#0a0818" stopOpacity={0} /><stop offset="1" stopColor="#0a0818" stopOpacity={0.6} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11ovin)" /></SVG>
      {/* Ece kalkarken üstünden düşen banknotlar */}
      <SVG>
        {(p.dusenPara ?? []).map((d: number[], i: number) => {
          const [t0, x0, y0, dx, dy] = d;
          if (tg < t0) return null;
          const u = Math.min(1, (tg - t0) / 1.2);
          return <Banknot key={i} x={x0 + dx * u + 30 * Math.sin(u * 9 + i)} y={y0 + dy * u * u} a={(i * 47 + u * 300) % 360} s={1} kivrik={Math.sin(u * 12)} />;
        })}
      </SVG>
    </>
  );
};

/* ------------------------------------------------------------------ KUTU görünümü (sofranın üstünden) */
const KutuGorunum: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const [bx, by, ba] = kf(p.kutu, tg, [540, 1000, 0]);
  const [ax, ay, av] = kf(p.anneEl, tg, [900, 1200, 0]);
  const [ex, ey, ev] = kf(p.eceEl, tg, [540, 2200, 0]);
  const elCiz = (x: number, y: number, ten: string, kol: string, yon: number, k: string) => (
    <g key={k} transform={`translate(${x} ${y}) rotate(${yon})`}>
      <path d="M -60 40 L -70 520 L 70 520 L 60 40 Z" fill={kol} stroke={O} strokeWidth={5} />
      <path d="M -54 -40 Q -66 20 -50 60 L 50 60 Q 66 20 54 -40 Q 0 -60 -54 -40 Z" fill={ten} stroke={O} strokeWidth={5} />
      {[-36, -12, 12, 36].map((fx, i) => <path key={i} d={`M ${fx - 11} -36 Q ${fx - 12} -96 ${fx} -100 Q ${fx + 12} -96 ${fx + 11} -36 Z`} fill={ten} stroke={O} strokeWidth={4} />)}
    </g>
  );
  return (
    <SVG>
      {/* sofra örtüsü (ekoseli), tabaklar, ekmek, çay */}
      <rect x={-600} y={-400} width={2280} height={2720} fill="#f2e6d0" />
      {new Array(30).fill(0).map((_, i) => <path key={i} d={`M ${-600 + i * 80} -400 V 2320`} stroke="#d87070" strokeWidth={14} opacity={0.25} />)}
      {new Array(36).fill(0).map((_, i) => <path key={`h${i}`} d={`M -600 ${-400 + i * 80} H 1680`} stroke="#d87070" strokeWidth={14} opacity={0.25} />)}
      <circle cx={200} cy={420} r={220} fill="#ffffff" stroke="#c8c0b0" strokeWidth={6} /><circle cx={200} cy={420} r={160} fill="#e8a040" /><circle cx={200} cy={420} r={160} fill="none" stroke="#c87820" strokeWidth={8} />
      <circle cx={900} cy={380} r={200} fill="#ffffff" stroke="#c8c0b0" strokeWidth={6} />
      {[[860, 330], [940, 360], [900, 430], [830, 420]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={46} ry={30} fill={i % 2 ? "#e85a4a" : "#7ac05a"} stroke={O} strokeWidth={3} />)}
      <g transform="translate(980 1650)"><ellipse cx={0} cy={0} rx={70} ry={70} fill="#c84a2a" opacity={0.85} /><ellipse cx={0} cy={0} rx={52} ry={52} fill="#8a2a10" /><path d="M 60 -10 q 40 0 40 30 q 0 30 -40 30" stroke="#f2f2f2" strokeWidth={14} fill="none" /></g>
      <g transform="translate(120 1600) rotate(-20)"><path d="M -150 -50 Q 0 -90 150 -50 Q 170 0 150 50 Q 0 90 -150 50 Q -170 0 -150 -50 Z" fill="#d8a050" stroke="#8a5a20" strokeWidth={5} />{[-90, -30, 30, 90].map((x) => <path key={x} d={`M ${x} -50 q 10 50 0 100`} stroke="#8a5a20" strokeWidth={4} fill="none" />)}</g>
      {/* KUTU: kraft karton, pembe kurdele, el yazısı etiket */}
      <g transform={`translate(${bx} ${by}) rotate(${ba})`}>
        <rect x={-210} y={-150} width={420} height={300} rx={14} fill="#000" opacity={0.25} transform="translate(14 18)" />
        <rect x={-210} y={-150} width={420} height={300} rx={14} fill="#c8a070" stroke={O} strokeWidth={6} />
        <rect x={-210} y={-150} width={420} height={300} rx={14} fill="none" stroke="#e8c898" strokeWidth={6} opacity={0.6} transform="scale(0.94)" />
        <path d="M -210 0 H 210 M 0 -150 V 150" stroke="#ff7fa6" strokeWidth={26} />
        <path d="M 0 0 q -70 -60 -80 -10 q 10 40 80 10 Z M 0 0 q 70 -60 80 -10 q -10 40 -80 10 Z" fill="#ff8fb3" stroke={O} strokeWidth={4} />
        <circle cx={0} cy={0} r={16} fill="#ff5f8f" stroke={O} strokeWidth={4} />
        <g transform="translate(120 90) rotate(-8)"><rect x={-70} y={-26} width={140} height={52} rx={6} fill="#fffaf0" stroke={O} strokeWidth={3} /><text x={0} y={9} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontWeight={700} fontSize={26} fill="#c84878">Ece'ye ♥</text></g>
      </g>
      {av > 0.01 ? elCiz(ax, ay, "#e8b890", "#8a4a6a", -90, "a") : null}
      {ev > 0.01 ? <>{elCiz(ex - 235, ey, "#f0c8a8", "#f0c8a8", 18, "e1")}{elCiz(ex + 235, ey, "#f0c8a8", "#f0c8a8", -18, "e2")}</> : null}
    </SVG>
  );
};

/* ------------------------------------------------------------------ AYNA görünümü (aynanın gözünden) */
const AynaGorunum: React.FC<{ p: Prm; tg: number; ece: KarCiz | null; f: number }> = ({ p, tg, ece, f }) => (
  <>
    <SVG>
      <defs><radialGradient id="b11aynaIs" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor="#fff2d8" stopOpacity={0.35} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#3a3050" />
      {/* arkada oda: yatak (para dolu), peri ışıkları, kapı aralığı */}
      <rect x={-100} y={1040} width={720} height={240} rx={26} fill="#7a5034" stroke={O} strokeWidth={5} opacity={0.85} />
      <path d="M -80 1170 Q 300 1130 600 1170 L 600 1300 L -80 1300 Z" fill="#c8b8f4" opacity={0.85} />
      {NOTLAR.slice(0, 20).map((n, i) => <Banknot key={i} x={-60 + (n.x - 200) * 0.9} y={1180 + (n.y - 260) * 0.06} a={n.a} s={0.55} />)}
      {new Array(12).fill(0).map((_, i) => <circle key={i} cx={-60 + i * 100} cy={330 + 30 * Math.sin(i)} r={8} fill="#ffe6a8" opacity={0.6 + 0.2 * Math.sin(f * 0.15 + i)} />)}
      <rect x={880} y={500} width={120} height={900} fill="#ffd8a0" opacity={0.25} />
    </SVG>
    {ece ? kar(ece) : null}
    <SVG>
      {/* masa kenarı (önde) + kutu */}
      <rect x={-100} y={1560} width={1280} height={500} fill="#e8dcd0" stroke={O} strokeWidth={6} />
      <path d="M -100 1580 H 1180" stroke="#ffffff" strokeWidth={8} opacity={0.5} />
      {(() => {
        const ka = kf1(p.kutuAcik, tg, 0);
        return (
          <g transform="translate(300 1600)">
            <rect x={-110} y={-70} width={220} height={140} rx={8} fill="#b88a5a" stroke={O} strokeWidth={4} />
            {ka > 0.3 ? <g>
              <rect x={-96} y={-60} width={192} height={60} fill="#7a5a3a" />
              {[[-60, "#a8e0c8"], [-10, "#ffd0e0"], [40, "#f4f0e8"]].map(([x, c], i) => <rect key={i} x={(x as number) - 16} y={-110} width={32} height={80} rx={8} fill={c as string} stroke={O} strokeWidth={3} />)}
            </g> : null}
            <g transform={`translate(0 -70) rotate(${-110 * ka} -110 0)`}>
              <rect x={-110} y={0} width={220} height={ka > 0.5 ? 24 : 140} rx={8} fill="#c8a070" stroke={O} strokeWidth={4} />
              {ka < 0.5 ? <path d="M -110 70 H 110 M 0 0 V 140" stroke="#ff7fa6" strokeWidth={14} /> : null}
            </g>
          </g>
        );
      })()}
      <Balya x={860} y={1640} s={0.8} />
      {/* masa: parfüm, fırça kupası, tarak */}
      <g transform="translate(560 1620)"><rect x={-26} y={-70} width={52} height={70} rx={8} fill="#f4b8cc" fillOpacity={0.7} stroke={O} strokeWidth={3} /><rect x={-10} y={-92} width={20} height={22} fill="#d8c090" stroke={O} strokeWidth={3} /></g>
      <g transform="translate(130 1610)"><rect x={-34} y={-60} width={68} height={70} rx={6} fill="#a8d8c8" stroke={O} strokeWidth={3} />{[-18, 0, 16].map((x, i) => <g key={i}><path d={`M ${x} -60 L ${x + (i - 1) * 6} -150`} stroke="#5a3a26" strokeWidth={6} /><ellipse cx={x + (i - 1) * 6} cy={-158} rx={10} ry={16} fill="#f0d0b0" stroke={O} strokeWidth={2} /></g>)}</g>
      <g transform="translate(700 1660) rotate(-8)"><rect x={-80} y={-10} width={160} height={20} rx={6} fill="#ff8fb3" stroke={O} strokeWidth={3} />{new Array(14).fill(0).map((_, i) => <path key={i} d={`M ${-74 + i * 11} 10 v 18`} stroke="#ff8fb3" strokeWidth={4} />)}</g>
      {/* ayna çerçevesi (kameranın önünde): ampullü çerçeve kenarları */}
      <path d="M -600 -400 H 1680 V 2320 H -600 Z M 40 120 H 1040 V 1800 H 40 Z" fill="#f2e6d8" fillRule="evenodd" stroke={O} strokeWidth={6} />
      {[200, 450, 700, 950, 1200, 1450, 1700].map((y) => [10, 1070].map((x) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={44} fill="#fff6d8" opacity={0.35} /><circle cx={x} cy={y} r={22} fill="#fff8e0" stroke="#c8b890" strokeWidth={3} /></g>))}
      {[240, 540, 840].map((x) => <g key={x}><circle cx={x} cy={80} r={22} fill="#fff8e0" stroke="#c8b890" strokeWidth={3} /></g>)}
      {/* aynanın kenarında yapışkan notlar */}
      {[[90, 260, -8, "#fff27a", "SİVİLCE GİT!"], [80, 520, 6, "#a8e8ff", "su iç ♥"], [960, 300, 7, "#ffb3cc", "kira!!"]].map(([x, y, a, c, t], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><rect x={-70} y={-60} width={140} height={120} fill={c as string} stroke="#00000030" strokeWidth={2} /><text x={0} y={8} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontWeight={700} fontSize={20} fill="#3a2a30">{t}</text></g>
      ))}
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11aynaIs)" />
    </SVG>
    {/* ampullerin sıcak ışığı yüzde (soft-light) */}
    <SVG blend="soft-light"><ellipse cx={540} cy={900} rx={560} ry={700} fill="#ffd8a0" opacity={0.55} /></SVG>
  </>
);


/* ------------------------------------------------------------------ B11 P2: kameraya (aynaya) fışkıran irin, akan damlalar, ıslak mendille silme (EKRAN koordinatı) */
const LEKE: [number, number, number, number][] = [[540, 860, 150, 0.95], [400, 760, 90, 0.8], [700, 980, 110, 0.85], [610, 640, 70, 0.7], [330, 1010, 60, 0.6], [800, 760, 55, 0.6], [470, 1120, 80, 0.75], [760, 1180, 45, 0.5]];
const Irin: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const tp = p.fiskir as number | undefined;
  if (tp === undefined || tg < tp) return null;
  const [mx, my] = (p.irinMerkez ?? [560, 900]) as number[];
  const u = tg - tp;
  const sil = (p.silme ?? [99, 99]) as number[];
  // silme: 1. geçiş soldan sağa (üstte), 2. geçiş sağdan sola (altta)
  const g1 = Math.max(0, Math.min(1, (tg - sil[0]) / ((sil[1] - sil[0]) * 0.5)));
  const g2 = Math.max(0, Math.min(1, (tg - sil[0] - (sil[1] - sil[0]) * 0.5) / ((sil[1] - sil[0]) * 0.5)));
  const x1 = -260 + g1 * 1600, x2 = 1340 - g2 * 1600;
  const elVar = tg >= sil[0] && tg < sil[1] + 0.25;
  const elX = g2 > 0 ? x2 : x1, elY = g2 > 0 ? 1080 : 820;
  const temiz = (x: number) => Math.min(1, (g1 > 0 && x1 > x ? 0.55 : 0) + (g2 > 0 && x2 < x ? 0.45 : 0));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {/* fışkırma: merkezden kameraya büyüyen damlalar (ilk 0,14 sn) */}
      {u < 0.16 ? LEKE.map(([x, y, r], i) => { const k = u / 0.16; return <circle key={`j${i}`} cx={mx + (x - mx) * k} cy={my + (y - my) * k} r={4 + r * 0.5 * k * k} fill="#f6eaa8" opacity={0.9} />; }) : null}
      {u >= 0.14 ? LEKE.map(([x, y, r, op], i) => {
        const a = op * (1 - temiz(x));
        if (a < 0.02) return null;
        const akis = (60 + r * 1.6) * (1 - Math.exp(-(u - 0.14) * (0.5 + (i % 3) * 0.15)));
        const yay = Math.min(1, (u - 0.14) / 0.08);
        return (
          <g key={`l${i}`} opacity={a}>
            {/* yapışan leke: düzensiz kenar */}
            <path d={`M ${x - r} ${y} Q ${x - r * 1.05} ${y - r * 0.9} ${x - r * 0.2} ${y - r * 0.95} Q ${x + r * 0.6} ${y - r * 1.1} ${x + r} ${y - r * 0.2} Q ${x + r * 1.1} ${y + r * 0.6} ${x + r * 0.3} ${y + r * 0.8} Q ${x - r * 0.4} ${y + r * 1.0} ${x - r} ${y} Z`} fill="#efdc8a" stroke="#c8a840" strokeWidth={3} transform={`translate(${x} ${y}) scale(${yay}) translate(${-x} ${-y})`} />
            <path d={`M ${x - r * 0.6} ${y - r * 0.2} Q ${x - r * 0.1} ${y - r * 0.7} ${x + r * 0.5} ${y - r * 0.3} Q ${x + r * 0.2} ${y + r * 0.2} ${x - r * 0.6} ${y - r * 0.2} Z`} fill="#fbf6dc" opacity={0.9} transform={`translate(${x} ${y}) scale(${yay}) translate(${-x} ${-y})`} />
            <ellipse cx={x - r * 0.35} cy={y - r * 0.45} rx={r * 0.18} ry={r * 0.1} fill="#ffffff" opacity={0.9} />
            {/* akan damla: aşağı uzar, ucunda damla şişer */}
            <path d={`M ${x - r * 0.18} ${y + r * 0.6} L ${x - r * 0.08} ${y + r * 0.6 + akis} L ${x + r * 0.08} ${y + r * 0.6 + akis} L ${x + r * 0.18} ${y + r * 0.6} Z`} fill="#efdc8a" stroke="#c8a840" strokeWidth={2} />
            <ellipse cx={x} cy={y + r * 0.6 + akis + r * 0.12} rx={r * 0.16} ry={r * 0.2} fill="#efdc8a" stroke="#c8a840" strokeWidth={2} />
            <circle cx={x - r * 0.05} cy={y + r * 0.6 + akis + r * 0.06} r={r * 0.05} fill="#ffffff" opacity={0.8} />
          </g>
        );
      }) : null}
      {/* minik sıçrantılar */}
      {u >= 0.14 ? new Array(22).fill(0).map((_, i) => { const a = (i * 2.39) % (Math.PI * 2), d = 120 + (i * 53) % 260, x = mx + Math.cos(a) * d, y = my + Math.sin(a) * d * 0.9; return <circle key={`s${i}`} cx={x} cy={y} r={4 + (i % 4) * 3} fill="#efdc8a" stroke="#c8a840" strokeWidth={1.5} opacity={0.85 * (1 - temiz(x))} />; }) : null}
      {/* 1. geçişin bıraktığı sıvazlanmış iz (2. geçişte silinir) */}
      {g1 > 0 ? [0, 1, 2, 3].map((i) => <path key={`iz${i}`} d={`M -100 ${700 + i * 70} Q ${x1 * 0.5} ${690 + i * 70 + 30 * Math.sin(i)} ${x1} ${712 + i * 70}`} stroke="#e8dca0" strokeWidth={34} opacity={0.12 * (g2 > 0 ? 1 - g2 : 1)} fill="none" strokeLinecap="round" />) : null}
      {/* ıslak mendil + parmak uçları (aynanın öbür tarafından, cama bastırılmış) */}
      {elVar ? (
        <g transform={`translate(${elX} ${elY}) rotate(${g2 > 0 ? 8 : -8})`}>
          <path d="M -80 120 L -110 1100 L 110 1100 L 80 120 Z" fill="#f0c8a8" stroke={O} strokeWidth={6} />
          {[-90, -30, 30, 90].map((x, i) => <ellipse key={i} cx={x} cy={-150 + Math.abs(x) * 0.4} rx={34} ry={56} fill="#f0c8a8" stroke={O} strokeWidth={5} />)}
          <rect x={-190} y={-170} width={380} height={310} rx={28} fill="#f8fbfc" fillOpacity={0.88} stroke="#b8c8d0" strokeWidth={5} />
          {new Array(6).fill(0).map((_, i) => <path key={i} d={`M ${-170 + i * 68} -150 L ${-150 + i * 68} 120`} stroke="#d8e4ea" strokeWidth={4} />)}
          {[-90, -30, 30, 90].map((x, i) => <ellipse key={`p${i}`} cx={x} cy={-150 + Math.abs(x) * 0.4} rx={30} ry={48} fill="#f0c8a8" opacity={0.35} />)}
          <path d="M -150 -120 Q 0 -150 150 -110" stroke="#efdc8a" strokeWidth={14} opacity={0.5} fill="none" />
        </g>
      ) : null}
    </svg>
  );
};

/* ------------------------------------------------------------------ ana bileşen */
const B11Ev: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t0 = p.t0 ?? 0;
  const tg = f / fps + t0;
  const t0f = -Math.round(t0 * fps);
  const view = basamak<string>(p.kurgu, tg, "saat");
  const [cx, cy, z] = kf(p.cam?.[view], tg, [540, 960, 1]);
  const rol = kf1(p.roll?.[view], tg, 0);
  const tA = p.titre?.[view] ?? 2;
  const sars = kf1(p.sars, tg, 0);
  const sx = (tA + 30 * sars) * Math.sin(tg * 1.7 + (sars ? f * 1.3 : 0)), sy = (tA + 30 * sars) * Math.sin(tg * 1.3 + 1 + (sars ? f * 1.7 : 0));
  const K = (p.kar?.[view] ?? {}) as Prm;
  const ece = K.ece ? karakter(K.ece.id ?? "ece_badi", K.ece, tg, f, fps, t0f) : null;
  const anne = K.anne ? karakter(K.anne.id ?? "anne724", K.anne, tg, f, fps, t0f) : null;
  const masaSars = p.masaVur !== undefined && tg >= p.masaVur && tg < p.masaVur + 0.45 ? Math.sin((tg - p.masaVur) * 40) * Math.exp(-(tg - p.masaVur) * 7) : 0;
  let sahne: React.ReactNode = null;
  if (view === "saat") sahne = <SaatGorunum p={p} tg={tg} f={f} />;
  else if (view === "tepe") sahne = <TepeGorunum p={p} tg={tg} ece={ece} />;
  else if (view === "oda") sahne = <OdaGorunum p={p} tg={tg} ece={ece} f={f} />;
  else if (view === "kutu") sahne = <KutuGorunum p={p} tg={tg} />;
  else if (view === "ayna") sahne = <AynaGorunum p={p} tg={tg} ece={ece} f={f} />;
  else if (view === "salon") {
    sahne = (
      <>
        <SVG><Ev724SalonBG frame={f} odaKapi={kf1(p.salonKapi, tg, 0)} />
          {/* sandalye arkalıkları (oturanların arkasında); Ece'ninki oturmadan önce çekilir */}
          {[[730, 0], [450, kf1(p.sandalye, tg, 0)]].map(([x, dx], i) => (
            <g key={i} transform={`translate(${x + dx} -120)`}>
              <path d="M -120 1560 L -110 1140 Q 0 1110 110 1140 L 120 1560" fill="none" stroke="#7a5034" strokeWidth={26} strokeLinejoin="round" />
              <path d="M -110 1140 Q 0 1110 110 1140" stroke="#9a6a44" strokeWidth={10} fill="none" />
              {[1220, 1300].map((y) => <path key={y} d={`M -112 ${y} Q 0 ${y - 22} 112 ${y}`} stroke="#7a5034" strokeWidth={16} fill="none" />)}
            </g>
          ))}
        </SVG>
        {anne ? anne.govde : null}
        {ece ? ece.govde : null}
        {/* kollar masanın ARKASINDA: eller masanın uzak kenarında, dirsekler masa arkasında saklı (önden perspektif) */}
        {anne ? anne.on : null}
        {ece ? ece.on : null}
        <SVG>
          <g transform={`translate(0 ${-Math.abs(masaSars) * 14})`}>
            <Ev724SalonFG frame={f} tabak2 zeytin={0} tabak1 />
            {/* çorba kâseleri (buğulu) + çay bardakları; masaya vurulunca zıplar */}
            {[[450, 1590], [730, 1590]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y - Math.abs(masaSars) * (8 + i * 6)})`}>
                <ellipse cx={0} cy={16} rx={82} ry={18} fill="#000" opacity={0.2} />
                <path d="M -76 -6 Q -70 40 0 44 Q 70 40 76 -6 Z" fill="#f4f0e8" stroke={O} strokeWidth={4} />
                <ellipse cx={0} cy={-6} rx={76} ry={16} fill="#e88a3a" stroke={O} strokeWidth={4} />
                <ellipse cx={-20} cy={-9} rx={22} ry={5} fill="#ffb060" opacity={0.7} />
                <path d="M -66 4 Q 0 14 66 4" stroke="#4a7ac0" strokeWidth={4} fill="none" opacity={0.6} />
                {[0, 1, 2].map((k) => { const u = ((tg * 0.45 + k * 0.33) % 1); return <path key={k} d={`M ${-30 + k * 30} ${-20 - 120 * u} q ${12 * Math.sin(tg * 3 + k)} -30 0 -60`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.35 * Math.sin(u * Math.PI)} />; })}
                <g transform="translate(110 -10)"><path d="M -16 -50 L 16 -50 L 12 10 L -12 10 Z" fill="#c84a2a" fillOpacity={0.75} stroke="#f2e8e0" strokeWidth={3} /><ellipse cx={0} cy={14} rx={24} ry={6} fill="#f2f2f2" stroke={O} strokeWidth={2} /></g>
              </g>
            ))}
          </g>
        </SVG>
        {/* IŞIK: sarkıt lambanın sıcak konisi masaya; pencere soğuk; köşeler karanlık */}
        <SVG blend="soft-light">
          <defs><radialGradient id="b11lamba" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd080" stopOpacity={0.95} /><stop offset="1" stopColor="#ffd080" stopOpacity={0} /></radialGradient></defs>
          <path d="M 470 400 L 610 400 L 1180 1700 L -100 1700 Z" fill="#ffd890" opacity={0.45} />
          <ellipse cx={540} cy={1300} rx={700} ry={520} fill="url(#b11lamba)" />
        </SVG>
        <SVG><defs><radialGradient id="b11svin" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#1a0e06" stopOpacity={0} /><stop offset="1" stopColor="#1a0e06" stopOpacity={0.55} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b11svin)" /></SVG>
      </>
    );
  }
  if (view === "flash") {
    const fa = p.flashT ?? 0;
    const from = Math.round((fa - t0) * fps);
    const u = tg - fa;
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Sequence from={from} layout="none">
          <AbsoluteFill style={{ transform: `translate(${14 * Math.sin(f * 2.1)}px, ${10 * Math.cos(f * 1.7)}px) scale(1.08)`, filter: "saturate(0.35) contrast(1.35) brightness(0.95) sepia(0.25) hue-rotate(-20deg)" }}>
            <OffthreadVideo src={staticFile("klip/b11_flash.mp4")} muted />
          </AbsoluteFill>
        </Sequence>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,0,0,0) 40%, rgba(80,0,0,0.75) 100%)" }} />
        <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: Math.max(0, 1 - u / 0.12) + Math.max(0, (u - 1.38) / 0.12) }} />
      </AbsoluteFill>
    );
  }
  const isik = p.ton ? kf(p.ton, tg, [0, 0, 0, 0]) : null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: camT(cx, cy, z, sx, sy, rol) }}>{sahne}</AbsoluteFill>
      {view === "ayna" ? <Irin p={p} tg={tg} /> : null}
      {isik && isik[3] > 0.01 ? <AbsoluteFill style={{ backgroundColor: `rgb(${isik[0]},${isik[1]},${isik[2]})`, opacity: isik[3], mixBlendMode: "soft-light" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

export type Insert20Kind = "b11_ev";
export const INSERT20_KINDS: Insert20Kind[] = ["b11_ev"];
export const Insert20: React.FC<{ kind: Insert20Kind; dur: number; text?: string[] }> = ({ text }) => <B11Ev text={text} />;
