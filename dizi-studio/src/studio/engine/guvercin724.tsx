/* =====================================================================================
 * 7/24 B10: DUDAKLI GÜVERCİN v2 (özgün 2D varlık; internetteki "insan dudaklı/elli/ayaklı güvercin" mizah türünün dizinin
 * kendi çizim diliyle yorumu, hiçbir görselden kopya değil). Önden görünüş.
 * Birim: rig birimi (yetişkin insan = 1000), orijin = iki ayağın ortası, zemin (y yukarı negatif). Çizgi 4 (rig SW).
 * v2: tek parça güvercin silüeti (küçük baş, kalın boyun, kabarık göğüs), bilinçli ışık (sol üstten anahtar, sağda gölge,
 *     sol kenarda arka ışık), sedef boyun lekeleri, katmanlı kanat tüyleri + iki siyah bant + uç tüyleri, kaslı kıllı insan kolları,
 *     boğumlu/tırnaklı eller, iri çıplak insan ayakları, parlak kırışıklı dolgun dudaklar (altına gölge düşer).
 * Hareket: nefes, güvercin baş sallaması (bas), yürüyüş (adim faz), göz kırpma/kapak + kapak eğimi (kas), bakış, kızarma, guruldama.
 * ===================================================================================== */
import React from "react";
import type { Viseme } from "../rig/types";

const O = "#2b1d1a";
/** çizgi telafisi: küçük ölçekte çizgiler kılcal kalmasın (dünya biriminde ~2,6) */
const CK = React.createContext(1);
const SW = 4;
const R = {
  govde: "#7a879c", govdeA: "#9aa6b8", govdeK: "#5b677d", govdeKK: "#4a5468", isik: "#c3ccd8",
  bas: "#6f7c92", basA: "#8e9ab0", kanat: "#66738a", kanatA: "#7d8aa0", kanatK: "#4d586d", ucTuy: "#3f4859", bant: "#1f2229",
  ten: "#e3ab86", tenK: "#c58a64", tenKK: "#a8704e", tenA: "#f1c6a4", kil: "#5a3a2a", tirnak: "#f4dccb",
  dudak: "#d27c76", dudakUst: "#bd6660", dudakA: "#eca59b", dudakP: "#fff3ec", dudakK: "#9c4f4a", ic: "#45151a", dil: "#cf6668", dis: "#fbf7ef",
  gaga: "#363840", gagaA: "#5d606a", cere: "#eeebe5", cereK: "#cfc9bf", iris: "#e9772c", irisA: "#f8b24a", irisK: "#b8401e", halka: "#d7d0c8",
  yesil: "#2fa58a", mor: "#8a5cc0",
};

export type GuvercinPoz = "karin" | "yan" | "isaret" | "salla" | "agiz" | "arka" | "tutun" | "boyun" | "tada" | "parasut" | "savrul";
type ElT = { h: [number, number]; a: number; tip: "duz" | "isaret" | "acik" };
const POZ: Record<GuvercinPoz, { sag: ElT; sol: ElT }> = {
  karin: { sag: { h: [96, -330], a: 196, tip: "duz" }, sol: { h: [-96, -330], a: -16, tip: "duz" } },
  yan: { sag: { h: [268, -250], a: 94, tip: "duz" }, sol: { h: [-268, -250], a: 86, tip: "duz" } },
  isaret: { sag: { h: [318, -580], a: -58, tip: "isaret" }, sol: { h: [-96, -330], a: -16, tip: "duz" } },
  salla: { sag: { h: [322, -690], a: -94, tip: "acik" }, sol: { h: [-268, -250], a: 86, tip: "duz" } },
  agiz: { sag: { h: [78, -708], a: 186, tip: "duz" }, sol: { h: [-96, -330], a: -16, tip: "duz" } },
  // B10: eller arkada kenetli (emekli amca), kenara tutunma, boyun tüyü düzeltme, "ta-da", paraşüt, tekmeyle savrulma
  arka: { sag: { h: [60, -372], a: 186, tip: "duz" }, sol: { h: [-60, -372], a: -6, tip: "duz" } },
  tutun: { sag: { h: [196, -770], a: -88, tip: "acik" }, sol: { h: [-196, -770], a: -92, tip: "acik" } },
  boyun: { sag: { h: [46, -706], a: 196, tip: "isaret" }, sol: { h: [-90, -650], a: -12, tip: "duz" } },
  tada: { sag: { h: [312, -735], a: -58, tip: "acik" }, sol: { h: [-312, -735], a: -122, tip: "acik" } },
  parasut: { sag: { h: [402, -560], a: -16, tip: "acik" }, sol: { h: [-402, -560], a: -164, tip: "acik" } },
  savrul: { sag: { h: [330, -700], a: -40, tip: "acik" }, sol: { h: [-380, -420], a: 160, tip: "acik" } },
};
/** arkada kenetli eller: önden görünüşte kollar gövdenin ARKASINDA çizilir */
const ARKADA = new Set<GuvercinPoz>(["arka"]);

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixEl = (a: ElT, b: ElT, k: number): ElT => ({ h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)], a: lerp(a.a, b.a, k), tip: k < 0.5 ? a.tip : b.tip });
type P = [number, number];
const ik = (S: P, H: P, L1: number, L2: number, yan: number): P => {
  const dx = H[0] - S[0], dy = H[1] - S[1];
  const d = Math.max(1, Math.min(L1 + L2 - 1, Math.hypot(dx, dy)));
  const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const f = Math.atan2(dy, dx) + yan * a;
  return [S[0] + L1 * Math.cos(f), S[1] + L1 * Math.sin(f)];
};
/** A→B uzvu: A'da genişlik wa, kasYan noktasında wm, B'de wb */
const uzuv = (A: P, B: P, wa: number, wm: number, wb: number, kasYan = 0.4) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const M: P = [lerp(A[0], B[0], kasYan), lerp(A[1], B[1], kasYan)];
  const p = (q: P, w: number, s: number): string => `${q[0] + nx * w * s} ${q[1] + ny * w * s}`;
  return `M ${p(A, wa, 1)} Q ${p(M, wm * 1.08, 1)} ${p(B, wb, 1)} L ${p(B, wb, -1)} Q ${p(M, wm * 1.08, -1)} ${p(A, wa, -1)} Z`;
};
/** iki katmanlı çizim: önce koyu dış hat, sonra dolgu → parçalar arasında dikiş kalmaz */
const Iki: React.FC<{ d: string[]; fill: string; sw?: number }> = ({ d, fill, sw = SW }) => {
  const ck = React.useContext(CK);
  return (
  <>
    {d.map((x, i) => <path key={`o${i}`} d={x} fill={O} stroke={O} strokeWidth={(sw * 2) * ck} strokeLinejoin="round" />)}
    {d.map((x, i) => <path key={`f${i}`} d={x} fill={fill} />)}
  </>
  );
};
const caps = (x1: number, y1: number, x2: number, y2: number, r: number) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * r, ny = (dx / L) * r;
  return `M ${x1 + nx} ${y1 + ny} L ${x2 + nx} ${y2 + ny} A ${r} ${r} 0 0 0 ${x2 - nx} ${y2 - ny} L ${x1 - nx} ${y1 - ny} A ${r} ${r} 0 0 0 ${x1 + nx} ${y1 + ny} Z`;
};

/** el (sırt görünüşü): bilek orijinde, parmaklar +x; ayna: başparmak −y tarafında */
const El: React.FC<{ tip: ElT["tip"]; ayna: boolean }> = ({ tip, ayna }) => {
  const ck = React.useContext(CK);
  const s = ayna ? -1 : 1;
  const F: [number, number, number, number, number, number][] =
    tip === "acik" ? [[-19, 50, 26, 22, -0.22, 7.4], [-6, 54, 30, 24, -0.06, 7.8], [7, 53, 28, 23, 0.08, 7.6], [19, 48, 22, 18, 0.24, 6.8]]
      : tip === "isaret" ? [[-19, 50, 30, 26, -0.05, 7.4], [-6, 54, 14, 12, 1.9, 7.8], [7, 53, 13, 11, 2.0, 7.6], [19, 48, 11, 10, 2.1, 6.8]]
        : [[-19, 50, 25, 20, 0.35, 7.4], [-6, 54, 28, 22, 0.32, 7.8], [7, 53, 26, 21, 0.34, 7.6], [19, 48, 21, 17, 0.4, 6.8]];
  const parca: string[] = [];
  const tirnak: { x: number; y: number; a: number; r: number }[] = [];
  const bogum: P[] = [];
  F.forEach(([y, x, l1, l2, b, r]) => {
    const a1 = b * 0.35, a2 = b;
    const x1 = x + l1 * Math.cos(a1), y1 = y + l1 * Math.sin(a1);
    const x2 = x1 + l2 * Math.cos(a2), y2 = y1 + l2 * Math.sin(a2);
    parca.push(caps(x - 4, y, x1, y1, r), caps(x1, y1, x2, y2, r * 0.92));
    tirnak.push({ x: x2 - Math.cos(a2) * r * 0.4, y: y2 - Math.sin(a2) * r * 0.4, a: (a2 * 180) / Math.PI, r });
    bogum.push([x1, y1]);
  });
  const avuc = "M -4 -22 C 14 -26 40 -28 52 -24 C 58 -10 58 12 50 26 C 36 30 12 28 -4 22 Z";
  const b1: P = [12, 20], b2: P = [36, 40], b3: P = [56, 42];
  parca.push(avuc, caps(b1[0], b1[1], b2[0], b2[1], 9.5), caps(b2[0], b2[1], b3[0], b3[1], 8.2));
  return (
    <g transform={`scale(1 ${s})`}>
      <Iki d={parca} fill={R.ten} sw={3.4} />
      <path d="M 0 16 C 16 22 36 24 50 20" stroke={R.tenK} strokeWidth={(5) * ck} fill="none" opacity={0.7} strokeLinecap="round" />
      {bogum.map(([x, y], i) => <path key={i} d={`M ${x - 3} ${y - 4} q 3 4 0 8`} stroke={R.tenKK} strokeWidth={(2) * ck} fill="none" opacity={0.7} />)}
      {tirnak.map((n, i) => (
        <ellipse key={`t${i}`} cx={n.x} cy={n.y} rx={n.r * 0.62} ry={n.r * 0.55} fill={R.tirnak} stroke={R.tenK} strokeWidth={(1.4) * ck} transform={`rotate(${n.a} ${n.x} ${n.y})`} />
      ))}
      <ellipse cx={b3[0] - 3} cy={b3[1]} rx={5} ry={4.4} fill={R.tirnak} stroke={R.tenK} strokeWidth={(1.4) * ck} />
      <path d="M 6 -6 Q 22 -8 34 -14 M 8 6 Q 24 6 36 2" stroke={R.tenK} strokeWidth={(2) * ck} fill="none" opacity={0.55} />
      <path d="M 2 -14 l 4 -5 M 10 -16 l 4 -5 M 18 -16 l 4 -5" stroke={R.kil} strokeWidth={(1.6) * ck} opacity={0.5} />
    </g>
  );
};

/** B10: açık kanat (sağ taraf yerel; kök orijinde, kanat +x yönünde uzanır). Uç tüyleri yelpaze, ikincil tüyler arka kenarda, iki siyah bant. */
const AcikKanat: React.FC<{ acilma: number }> = ({ acilma }) => {
  const ck = React.useContext(CK);
  const yel = 0.55 + 0.45 * acilma; // uç tüylerinin açılması
  const ucT = [0, 1, 2, 3, 4, 5].map((i) => {
    const bx = 380 + i * 30, by = -34 + i * 26;
    const a = (-18 + i * 17 * yel) * Math.PI / 180;
    const L = 250 - i * 16;
    const tx = bx + Math.cos(a) * L, ty = by + Math.sin(a) * L;
    const nx = -Math.sin(a) * 26, ny = Math.cos(a) * 26;
    return `M ${bx - nx} ${by - ny} C ${bx + Math.cos(a) * L * 0.5 - nx} ${by + Math.sin(a) * L * 0.5 - ny} ${tx - nx * 0.6} ${ty - ny * 0.6} ${tx} ${ty} C ${tx + nx * 0.5} ${ty + ny * 0.5} ${bx + Math.cos(a) * L * 0.5 + nx} ${by + Math.sin(a) * L * 0.5 + ny} ${bx + nx} ${by + ny} Z`;
  });
  const ikT = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const bx = 40 + i * 52, by = 70 + i * 4;
    const L = 150 - i * 6;
    return `M ${bx - 28} ${by - 20} C ${bx - 30} ${by + L * 0.5} ${bx - 12} ${by + L} ${bx + 2} ${by + L} C ${bx + 18} ${by + L} ${bx + 30} ${by + L * 0.5} ${bx + 28} ${by - 20} Z`;
  });
  const ortu = "M -10 -60 C 120 -120 330 -110 460 -50 C 520 -20 520 30 470 60 C 330 110 150 120 -10 110 Z";
  return (
    <g>
      {ucT.map((d, i) => <path key={`u${i}`} d={d} fill={i % 2 ? R.ucTuy : "#475163"} stroke={O} strokeWidth={(3.2) * ck} strokeLinejoin="round" />)}
      {ikT.map((d, i) => <path key={`i${i}`} d={d} fill={i % 2 ? R.kanatK : "#5a667b"} stroke={O} strokeWidth={(3) * ck} strokeLinejoin="round" />)}
      <path d="M 30 150 C 140 170 260 178 350 176 L 352 204 C 250 206 130 200 26 178 Z" fill={R.bant} />
      <path d="M 40 196 C 150 212 250 218 330 216 L 326 236 C 240 238 140 232 44 218 Z" fill={R.bant} opacity={0.9} />
      <path d={ortu} fill={R.kanat} stroke={O} strokeWidth={(SW) * ck} strokeLinejoin="round" />
      {[[-40, 6], [0, 7], [40, 6], [80, 5]].map(([y, n], r) => Array.from({ length: n }).map((_, c) => {
        const x = 40 + c * 62 + r * 14;
        return <path key={`${r}${c}`} d={`M ${x - 26} ${y} Q ${x} ${y + 26} ${x + 26} ${y}`} stroke={R.kanatK} strokeWidth={(2.4) * ck} fill="none" opacity={0.7} />;
      }))}
      <path d="M 10 -70 C 150 -118 330 -104 450 -56" stroke={R.kanatA} strokeWidth={(7) * ck} fill="none" opacity={0.8} strokeLinecap="round" />
    </g>
  );
};

/** dudaklar (ağız merkezi orijinde). v: viseme; kose: + gülümser, − düşer */
const Dudak: React.FC<{ v: Viseme | null; kose: number; uid: string }> = ({ v, kose, uid }) => {
  const ck = React.useContext(CK);
  const sh: Record<Viseme, { w: number; h: number; dis?: boolean; dil?: boolean; f?: boolean }> = {
    X: { w: 1, h: 0 }, M: { w: 0.95, h: 0 }, A: { w: 0.92, h: 46, dis: true, dil: true }, E: { w: 1.02, h: 24, dis: true },
    I: { w: 1.05, h: 14, dis: true }, O: { w: 0.68, h: 34, dil: true }, U: { w: 0.54, h: 18 }, F: { w: 0.97, h: 10, f: true }, L: { w: 0.95, h: 18, dis: true, dil: true },
  };
  const s = sh[v ?? "X"];
  const W = 104 * s.w, h = s.h;
  const u = h * 0.3, d = h * 0.7;
  const kY = -kose * 9;
  const kal = 1 + (1 - s.w) * 0.9;
  const UT = 32 * kal, LT = 44 * kal;
  const L = -W, Rr = W;
  const ustUst = `M ${L} ${kY} C ${-0.74 * W} ${-UT * 0.86 - u} ${-0.38 * W} ${-UT * 1.2 - u} ${-0.13 * W} ${-UT - u} Q 0 ${-UT * 0.7 - u} ${0.13 * W} ${-UT - u} C ${0.38 * W} ${-UT * 1.2 - u} ${0.74 * W} ${-UT * 0.86 - u} ${Rr} ${kY}`;
  const ustAlt = `C ${0.55 * W} ${5 - u * 1.3} ${-0.55 * W} ${5 - u * 1.3} ${L} ${kY}`;
  const altUst = `M ${L} ${kY} C ${-0.55 * W} ${7 + d * 1.3} ${0.55 * W} ${7 + d * 1.3} ${Rr} ${kY}`;
  const altAlt = `C ${0.8 * W} ${LT * 0.92 + d} ${0.4 * W} ${LT * 1.22 + d} 0 ${LT * 1.22 + d} C ${-0.4 * W} ${LT * 1.22 + d} ${-0.8 * W} ${LT * 0.92 + d} ${L} ${kY}`;
  const acik = h > 0.5;
  const agiz = `M ${L} ${kY} C ${-0.55 * W} ${5 - u * 1.3} ${0.55 * W} ${5 - u * 1.3} ${Rr} ${kY} C ${0.55 * W} ${7 + d * 1.3} ${-0.55 * W} ${7 + d * 1.3} ${L} ${kY} Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${uid}ag`}><path d={agiz} /></clipPath>
        <clipPath id={`${uid}al`}><path d={`${altUst} ${altAlt} Z`} /></clipPath>
        <clipPath id={`${uid}ul`}><path d={`${ustUst} ${ustAlt} Z`} /></clipPath>
        <linearGradient id={`${uid}dg`} x1="0" y1={-UT - u} x2="0" y2={5} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={R.dudak} /><stop offset="1" stopColor={R.dudakUst} />
        </linearGradient>
      </defs>
      {/* dudağın boyna düşen gölgesi (dudaklar dışarı fırlamış) */}
      <ellipse cx={12} cy={LT * 1.2 + d + 12} rx={W * 0.86} ry={16} fill="#1c2030" opacity={0.3} />
      {acik ? (
        <g>
          <path d={agiz} fill={R.ic} />
          <g clipPath={`url(#${uid}ag)`}>
            {s.dis || s.f ? <rect x={-W * 0.56} y={-u - 6} width={W * 1.12} height={s.f ? 14 : 16} rx={5} fill={R.dis} /> : null}
            {s.dis ? <path d={`M ${-W * 0.2} ${-u - 6} v 18 M 0 ${-u - 6} v 18 M ${W * 0.2} ${-u - 6} v 18`} stroke="#dcd5c8" strokeWidth={(2) * ck} /> : null}
            {s.dil ? <ellipse cx={0} cy={d + 12} rx={W * 0.42} ry={18} fill={R.dil} /> : null}
          </g>
        </g>
      ) : null}
      {/* alt dudak */}
      <path d={`${altUst} ${altAlt} Z`} fill={R.dudak} stroke={O} strokeWidth={(SW) * ck} strokeLinejoin="round" />
      <g clipPath={`url(#${uid}al)`}>
        <ellipse cx={W * 0.18} cy={LT * 1.18 + d} rx={W * 0.95} ry={LT * 0.4} fill={R.dudakK} opacity={0.5} />
        <ellipse cx={-0.2 * W} cy={LT * 0.5 + d} rx={0.3 * W} ry={10 * kal} fill={R.dudakA} opacity={0.9} />
        {[-0.55, -0.32, -0.1, 0.12, 0.34, 0.56].map((k, i) => (
          <path key={i} d={`M ${k * W} ${LT * 0.18 + d} q ${2 + i} ${LT * 0.4} ${-1} ${LT * 0.78}`} stroke={R.dudakK} strokeWidth={(2) * ck} fill="none" opacity={0.45} />
        ))}
      </g>
      <ellipse cx={-0.24 * W} cy={LT * 0.44 + d} rx={0.1 * W} ry={4.2} fill={R.dudakP} opacity={0.95} />
      <ellipse cx={-0.08 * W} cy={LT * 0.5 + d} rx={0.035 * W} ry={2.6} fill={R.dudakP} opacity={0.8} />
      {s.f ? <rect x={-W * 0.42} y={-2} width={W * 0.84} height={12} rx={4} fill={R.dis} stroke={O} strokeWidth={(2.5) * ck} /> : null}
      {/* üst dudak */}
      <path d={`${ustUst} ${ustAlt} Z`} fill={`url(#${uid}dg)`} stroke={O} strokeWidth={(SW) * ck} strokeLinejoin="round" />
      <g clipPath={`url(#${uid}ul)`}>
        {[-0.5, -0.25, 0.25, 0.5].map((k, i) => (
          <path key={i} d={`M ${k * W} ${-UT * 0.9 - u} q 2 ${UT * 0.4} 0 ${UT * 0.75}`} stroke={R.dudakK} strokeWidth={(1.8) * ck} fill="none" opacity={0.4} />
        ))}
      </g>
      <path d={`M ${-0.56 * W} ${-UT * 0.52 - u} Q ${-0.3 * W} ${-UT * 0.88 - u} -10 ${-UT * 0.66 - u}`} stroke={R.dudakA} strokeWidth={(5) * ck} strokeLinecap="round" fill="none" opacity={0.85} />
      {!acik ? <path d={`M ${L + 4} ${kY} C ${-0.5 * W} ${8} ${0.5 * W} ${8} ${Rr - 4} ${kY}`} stroke={O} strokeWidth={(3.6) * ck} fill="none" strokeLinecap="round" /> : null}
      <path d={`M ${L - 5} ${kY - 10} q -7 10 0 20 M ${Rr + 5} ${kY - 10} q 7 10 0 20`} stroke={R.dudakK} strokeWidth={(2.6) * ck} fill="none" opacity={0.55} />
    </g>
  );
};

export type GuvercinProps = {
  t: number;
  viseme?: Viseme | null;
  poz?: GuvercinPoz;
  poz2?: GuvercinPoz;
  pozK?: number;
  /** göz kapağı 0..1 (1 kapalı) */
  kapak?: number;
  /** kapak eğimi: + endişeli/mahcup (iç uçlar yukarı), − kızgın */
  kas?: number;
  bak?: [number, number];
  kose?: number;
  kizar?: number;
  bas?: number;
  adim?: number;
  hiz?: number;
  guruldama?: number;
  /** boy (cm, gagadan ayağa). Kullanıcı kararı: normal güvercinin %50 fazlası ≈ 45 cm (Ece ≈ 165 cm). Çizim 151 cm'de tasarlandı. */
  boy?: number;
  uid?: string;
  /** B10: kanat açılması 0..1 (0 katlı) ve kanat açısı (derece, yataydan yukarı; çırpma için sahne kodu salınım verir) */
  kanat?: number;
  kanatAci?: number;
  /** B10: kafa yatırma (derece), gövde dönmesi (derece), bacak sarkması 0..1, ezilme (+ basık, − uzun), arkadan görünüş, baş yönü (−1..1) */
  kafaYat?: number;
  don?: number;
  sark?: number;
  ez?: number;
  arkadan?: boolean;
  yaw?: number;
  /** B10: sağ elin titreşimi (tüy düzeltme) */
  elTit?: number;
  /** B10: profil görünüşü: +1 sağa (gaga kadraj sağına), −1 sola; 0 önden/arkadan */
  profil?: number;
};

export const Guvercin: React.FC<GuvercinProps> = ({
  t, viseme = null, poz = "karin", poz2, pozK = 0, kapak = 0, kas = 0, bak = [0, 0], kose = 0, kizar = 0, bas = 0.25, adim = 0, hiz = 0, guruldama = 0, boy = 45, uid = "gv",
  kanat: kanatAc = 0, kanatAci = 20, kafaYat = 0, don = 0, sark = 0, ez = 0, arkadan = false, yaw = 0, elTit = 0, profil = 0,
}) => {
  if (profil) return <GuvercinProfil {...{ t, viseme, poz, poz2, pozK, kapak, bak, kizar, bas, adim, hiz, boy, uid, kanat: kanatAc, kanatAci, kafaYat, don, sark, ez, elTit, yon: profil > 0 ? 1 : -1 }} />;
  const olcek = boy / 151;
  const ck = Math.max(1, 0.65 / olcek);
  const nefes = Math.sin((t * 2 * Math.PI) / 3.2);
  const gur = guruldama * Math.sin(t * 38) * 2.4;
  const yal = hiz * 14 * Math.sin(adim);
  const zipla = hiz * 10 * Math.abs(Math.sin(adim));
  const ayakSagK = hiz * 34 * Math.max(0, Math.sin(adim));
  const ayakSolK = hiz * 34 * Math.max(0, -Math.sin(adim));
  const nod = Math.sin(t * 2 * Math.PI * (hiz > 0.05 ? 2 : 0.55));
  const basY = bas * 11 * nod + (hiz > 0.05 ? 0 : 2 * nefes);
  const basS = 1 + bas * 0.03 * Math.max(0, nod);
  const gY = -zipla + nefes * 2;
  const gS = 1 + nefes * 0.012;
  const gx = yal + gur;
  const p1 = POZ[poz], p2 = POZ[poz2 ?? poz];
  const e = pozK * pozK * (3 - 2 * pozK);
  const sag = mixEl(p1.sag, p2.sag, e), sol = mixEl(p1.sol, p2.sol, e);
  if (elTit) sag.h = [sag.h[0] + elTit * 9 * Math.sin(t * 2 * Math.PI * 6), sag.h[1] + elTit * 4 * Math.cos(t * 2 * Math.PI * 6)];
  const arkada = (ARKADA.has(poz) && e < 0.5) || (!!poz2 && ARKADA.has(poz2) && e >= 0.5);
  const acik = kanatAc > 0.12;
  const sallaK = (poz === "salla" ? 1 - e : 0) + (poz2 === "salla" ? e : 0);
  const sallaA = sallaK * 18 * Math.sin(t * 2 * Math.PI * 2.2);

  // ---------- bacak + ayak ----------
  const bacak = (s: 1 | -1, kalk: number) => {
    const x = s * 100 + gx * 0.4;
    const ust = -200 + gY, bilek = -58 - kalk;
    const baldir = `M ${x - 34} ${ust} C ${x - 44} ${ust + 50} ${x - 36} ${bilek - 40} ${x - 22} ${bilek} L ${x + 22} ${bilek} C ${x + 36} ${bilek - 40} ${x + 44} ${ust + 50} ${x + 34} ${ust} Z`;
    const fx = (v: number) => x + s * v;
    const fy = -kalk;
    const sirt = `M ${fx(-26)} ${fy - 74} L ${fx(26)} ${fy - 74} C ${fx(46)} ${fy - 52} ${fx(62)} ${fy - 30} ${fx(64)} ${fy - 14} L ${fx(-46)} ${fy - 12} C ${fx(-46)} ${fy - 36} ${fx(-40)} ${fy - 56} ${fx(-26)} ${fy - 74} Z`;
    const T: [number, number, number][] = [[-34, 15, 17], [-11, 11, 13], [8, 10, 12], [26, 9, 11], [43, 8, 10]];
    const parm = T.map(([px, rx, ry]) => `M ${fx(px) - rx} ${fy - 10} C ${fx(px) - rx} ${fy - 10 - ry} ${fx(px) + rx} ${fy - 10 - ry} ${fx(px) + rx} ${fy - 10} C ${fx(px) + rx} ${fy + 2} ${fx(px) - rx} ${fy + 2} ${fx(px) - rx} ${fy - 10} Z`);
    const topuk = `M ${fx(-30)} ${fy - 70} C ${fx(-44)} ${fy - 40} ${fx(-40)} ${fy - 4} ${fx(0)} ${fy - 2} C ${fx(40)} ${fy - 4} ${fx(44)} ${fy - 40} ${fx(30)} ${fy - 70} Z`;
    if (arkadan) {
      return (
        <g key={`b${s}`}>
          <g transform={sark ? `rotate(${-s * 12 * sark} ${x} ${bilek})` : undefined}>
            <Iki d={[topuk]} fill={R.ten} />
            {kalk > 4 || sark > 0.2 ? <ellipse cx={fx(0)} cy={fy - 20} rx={30} ry={14} fill="#c9a08a" opacity={0.9} /> : null}
            {kalk > 4 || sark > 0.2 ? <ellipse cx={fx(4)} cy={fy - 16} rx={18} ry={7} fill="#7a6a5a" opacity={0.35} /> : null}
          </g>
          <Iki d={[baldir]} fill={R.ten} />
          {Array.from({ length: 10 }).map((_, i) => {
            const yy = ust + 22 + (i % 5) * ((bilek - ust - 44) / 4);
            const xx = x - 22 + ((i * 41) % 44);
            return <path key={i} d={`M ${xx} ${yy} l ${(i % 2 ? 1 : -1) * 5} -8`} stroke={R.kil} strokeWidth={(1.8) * ck} opacity={0.55} strokeLinecap="round" />;
          })}
        </g>
      );
    }
    return (
      <g key={`b${s}`}>
        <g transform={sark ? `rotate(${s * 58 * sark} ${x} ${bilek})` : undefined}>
        <Iki d={[sirt, ...parm]} fill={R.ten} />
        <path d={`M ${fx(-30)} ${fy - 24} C ${fx(0)} ${fy - 18} ${fx(30)} ${fy - 18} ${fx(56)} ${fy - 22}`} stroke={R.tenK} strokeWidth={(4) * ck} fill="none" opacity={0.6} />
        <path d={`M ${fx(-4)} ${fy - 66} Q ${fx(-10)} ${fy - 46} ${fx(-22)} ${fy - 30}`} stroke={R.tenK} strokeWidth={(3) * ck} fill="none" opacity={0.55} />
        {T.map(([px, rx], i) => <ellipse key={i} cx={fx(px)} cy={fy - 8} rx={rx * 0.58} ry={rx * 0.42} fill={R.tirnak} stroke={R.tenK} strokeWidth={(1.3) * ck} />)}
        </g>
        <Iki d={[baldir]} fill={R.ten} />
        <path d={`M ${x + 20} ${ust + 12} C ${x + 34} ${ust + 60} ${x + 28} ${bilek - 40} ${x + 16} ${bilek - 4}`} stroke={R.tenK} strokeWidth={(9) * ck} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d={`M ${x - 22} ${ust + 20} C ${x - 30} ${ust + 60} ${x - 26} ${bilek - 50} ${x - 18} ${bilek - 20}`} stroke={R.tenA} strokeWidth={(6) * ck} fill="none" opacity={0.6} strokeLinecap="round" />
        <path d={`M ${x + s * 20} ${bilek - 12} q ${s * 6} 4 ${s * 2} 10`} stroke={R.tenKK} strokeWidth={(2.4) * ck} fill="none" opacity={0.7} />
        {Array.from({ length: 12 }).map((_, i) => {
          const yy = ust + 22 + (i % 6) * ((bilek - ust - 44) / 5);
          const xx = x - 22 + ((i * 41) % 44);
          return <path key={i} d={`M ${xx} ${yy} l ${(i % 2 ? 1 : -1) * 5} -8`} stroke={R.kil} strokeWidth={(1.8) * ck} opacity={0.55} strokeLinecap="round" />;
        })}
      </g>
    );
  };

  // ---------- kol ----------
  const kol = (s: 1 | -1, el: ElT) => {
    const S: P = [s * 220 + gx, -490 + gY];
    const H: P = [el.h[0] + gx, el.h[1] + gY];
    const E = ik(S, H, 152, 146, s > 0 ? -1 : 1);
    const ust = uzuv(S, E, 25, 27, 20, 0.35);
    const alt = uzuv(E, H, 21, 23, 15, 0.3);
    const dirsek = `M ${E[0] - 19} ${E[1]} a 19 19 0 1 0 38 0 a 19 19 0 1 0 -38 0 Z`;
    const dx = H[0] - E[0], dy = H[1] - E[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const yon = ny > 0 ? 1 : -1;
    return (
      <g key={`k${s}`}>
        <Iki d={[ust, alt, dirsek]} fill={R.ten} />
        <path d={`M ${E[0] + nx * 14 * yon} ${E[1] + ny * 14 * yon} L ${H[0] + nx * 10 * yon} ${H[1] + ny * 10 * yon}`} stroke={R.tenK} strokeWidth={(9) * ck} strokeLinecap="round" opacity={0.6} />
        <path d={`M ${lerp(S[0], E[0], 0.3) - nx * 12 * yon} ${lerp(S[1], E[1], 0.3) - ny * 12 * yon} L ${lerp(S[0], E[0], 0.85) - nx * 10 * yon} ${lerp(S[1], E[1], 0.85) - ny * 10 * yon}`} stroke={R.tenA} strokeWidth={(7) * ck} strokeLinecap="round" opacity={0.6} />
        {Array.from({ length: 9 }).map((_, i) => {
          const k = 0.12 + (i / 9) * 0.78, o = ((i * 37) % 26) - 13;
          return <path key={i} d={`M ${lerp(E[0], H[0], k) + nx * o} ${lerp(E[1], H[1], k) + ny * o} l ${(dx / L) * 7 + 2} ${(dy / L) * 7 - 3}`} stroke={R.kil} strokeWidth={(1.7) * ck} opacity={0.55} strokeLinecap="round" />;
        })}
        <g transform={`translate(${H[0]} ${H[1]}) rotate(${el.a + (s > 0 ? sallaA : 0)})`}>
          <El tip={el.tip} ayna={Math.cos((el.a * Math.PI) / 180) >= 0} />
        </g>
        {/* kanadın üst kapağı kolun kökünü örter (kol kanat altından çıkar) */}
        {acik || arkadan ? null : <g transform={`translate(${gx} ${gY}) scale(${s} 1)`}>
          <path d="M 150 -650 C 222 -610 272 -556 288 -470 Q 274 -436 258 -458 Q 244 -430 226 -454 Q 210 -428 194 -452 Q 186 -444 182 -460 C 172 -530 160 -592 150 -650 Z" fill={R.kanat} stroke={O} strokeWidth={(SW) * ck} strokeLinejoin="round" />
          <g clipPath={`url(#${uid}kn)`}>
            {[[-600, 2], [-548, 3], [-500, 3]].map(([y, n], r) => Array.from({ length: n }).map((_, c) => {
              const x = 182 + c * 30 + r * 6;
              return <path key={`${r}${c}`} d={`M ${x - 14} ${y} Q ${x} ${y + 18} ${x + 14} ${y}`} stroke={R.kanatK} strokeWidth={(2.4) * ck} fill="none" opacity={0.7} />;
            }))}
          </g>
          <path d="M 168 -620 C 214 -584 254 -540 270 -490" stroke={R.kanatA} strokeWidth={(6) * ck} fill="none" opacity={0.75} strokeLinecap="round" />
        </g>}
      </g>
    );
  };
  // ---------- B10: açık kanatlar (önden: gövdenin arkasında; arkadan: sırtın üstünde) ----------
  const acikKanatlar = acik ? [1, -1].map((s) => (
    <g key={`ak${s}`} transform={`translate(${gx + s * 150} ${gY - 610}) scale(${s} 1) rotate(${-kanatAci}) scale(${0.35 + 0.65 * Math.min(1, kanatAc)} ${0.6 + 0.4 * Math.min(1, kanatAc)})`}>
      <AcikKanat acilma={Math.min(1, kanatAc)} />
    </g>
  )) : null;
  // ---------- B10: kuyruk (arkadan görünüş) ----------
  const kuyruk = arkadan ? (
    <g transform={`translate(${gx} ${gY})`}>
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
        const a = (90 + i * 7) * Math.PI / 180, L = 230 - Math.abs(i) * 8;
        const bx = i * 14, by = -300, tx = bx + Math.cos(a) * L * -0.9 * 0 + i * 22, ty = by + Math.sin(a) * L;
        return <path key={i} d={`M ${bx - 26} ${by} C ${bx - 30} ${by + L * 0.6} ${tx - 26} ${ty - 30} ${tx} ${ty} C ${tx + 26} ${ty - 30} ${bx + 30} ${by + L * 0.6} ${bx + 26} ${by} Z`} fill={Math.abs(i) % 2 ? R.kanat : R.kanatA} stroke={O} strokeWidth={(3) * ck} strokeLinejoin="round" />;
      })}
      <path d="M -150 -120 Q 0 -96 150 -120 L 156 -84 Q 0 -60 -156 -84 Z" fill={R.bant} opacity={0.92} />
    </g>
  ) : null;

  // ---------- gövde, kanat ----------
  const govde = `M -100 -780 L 100 -780 C 98 -750 104 -728 114 -710 C 164 -662 254 -586 260 -432 C 266 -282 172 -176 0 -174 C -172 -176 -266 -282 -260 -432 C -254 -586 -164 -662 -114 -710 C -104 -728 -98 -750 -100 -780 Z`;
  const kanat = (s: 1 | -1) => {
    const ortu = "M 150 -650 C 236 -600 288 -520 290 -400 C 292 -330 280 -290 262 -262 C 238 -300 214 -360 196 -430 C 178 -500 160 -580 150 -650 Z";
    const uc = [0, 1, 2, 3, 4].map((i) => {
      const x0 = 214 + i * 15, y0 = -330 + i * 6;
      const x1 = 226 + i * 13, y1 = -150 + i * 12;
      return `M ${x0 - 13} ${y0} C ${x0 - 12} ${y0 + 70} ${x1 - 14} ${y1 - 40} ${x1 - 4} ${y1} Q ${x1 + 6} ${y1 + 4} ${x1 + 10} ${y1 - 10} C ${x1 + 10} ${y1 - 60} ${x0 + 14} ${y0 + 60} ${x0 + 13} ${y0} Z`;
    });
    return (
      <g key={`w${s}`} transform={`scale(${s} 1)`}>
        {uc.map((d, i) => <path key={i} d={d} fill={i % 2 ? R.ucTuy : "#475163"} stroke={O} strokeWidth={(3.2) * ck} strokeLinejoin="round" />)}
        <path d={ortu} fill={R.kanat} stroke={O} strokeWidth={(SW) * ck} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}kn)`}>
        {[[-610, 3], [-560, 4], [-505, 4], [-450, 4]].map(([y, n], r) =>
          Array.from({ length: n }).map((_, c) => {
            const x = 176 + c * 30 + r * 4 + (y < -580 ? 8 : 0);
            return <path key={`${r}${c}`} d={`M ${x - 14} ${y} Q ${x} ${y + 18} ${x + 14} ${y}`} stroke={R.kanatK} strokeWidth={(2.4) * ck} fill="none" opacity={0.7} />;
          }),
        )}
        </g>
        <path d="M 190 -408 C 220 -400 260 -396 290 -398 L 288 -366 C 262 -364 226 -366 198 -376 Z" fill={R.bant} />
        <path d="M 204 -342 C 230 -334 258 -330 284 -330 L 274 -300 C 252 -300 230 -304 212 -312 Z" fill={R.bant} />
        <path d="M 168 -620 C 220 -580 262 -520 272 -440" stroke={R.kanatA} strokeWidth={(6) * ck} fill="none" opacity={0.75} strokeLinecap="round" />
      </g>
    );
  };

  return (
    <CK.Provider value={ck}>
    <g transform={`scale(${olcek})`}>
      <defs>
        <radialGradient id={`${uid}gog`} cx="-80" cy="-500" r="360" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={R.govdeA} /><stop offset="0.55" stopColor={R.govde} /><stop offset="1" stopColor={R.govdeKK} />
        </radialGradient>
        <radialGradient id={`${uid}bas`} cx="-36" cy="-860" r="140" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={R.basA} /><stop offset="0.6" stopColor={R.bas} /><stop offset="1" stopColor={R.govdeK} />
        </radialGradient>
        <radialGradient id={`${uid}y1`}>
          <stop offset="0" stopColor={R.yesil} stopOpacity={0.85} /><stop offset="0.6" stopColor={R.yesil} stopOpacity={0.42} /><stop offset="1" stopColor={R.yesil} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${uid}m1`}>
          <stop offset="0" stopColor={R.mor} stopOpacity={0.8} /><stop offset="0.6" stopColor={R.mor} stopOpacity={0.4} /><stop offset="1" stopColor={R.mor} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${uid}gz`}><circle r={22} /></clipPath>
        <clipPath id={`${uid}gv`}><path d={govde} /></clipPath>
        <clipPath id={`${uid}kn`}><path d="M 150 -650 C 236 -600 288 -520 290 -400 C 292 -330 280 -290 262 -262 C 238 -300 214 -360 196 -430 C 178 -500 160 -580 150 -650 Z" /></clipPath>
        <clipPath id={`${uid}bk`}><path d="M -98 -790 C -102 -872 -56 -914 0 -914 C 56 -914 102 -872 98 -790 C 98 -760 106 -736 112 -716 L -112 -716 C -106 -736 -98 -760 -98 -790 Z" /></clipPath>
      </defs>
      {sark < 0.5 ? <ellipse cx={gx * 0.4} cy={4} rx={230 - zipla} ry={24} fill="#000" opacity={0.2} /> : null}
      <g transform={`${ez ? `scale(${1 + 0.6 * ez} ${1 - ez})` : ""} ${don ? `rotate(${don} 0 -450)` : ""}`}>
      {acik && !arkadan ? acikKanatlar : null}
      {arkada && !arkadan ? kol(-1, sol) : null}
      {arkada && !arkadan ? kol(1, sag) : null}
      {bacak(1, ayakSagK)}
      {bacak(-1, ayakSolK)}
      <g transform={`translate(${gx} ${gY}) translate(0 -174) scale(${1 + (gS - 1) * 0.6} ${gS}) translate(0 174)`}>
        {/* tüylü alt kenar (baldırların üstü) */}
        {[-150, -96, -40, 18, 70, 126].map((x, i) => {
          const r = i % 2 ? 17 : 22;
          const y = -182 - Math.pow(Math.abs(x) / 170, 2) * 36;
          return <path key={i} d={`M ${x - r} ${y - 10} Q ${x - r} ${y + r * 0.9} ${x + 2} ${y + r} Q ${x + r} ${y + r * 0.8} ${x + r} ${y - 10} Z`} fill={x > 60 ? R.govdeK : R.govde} stroke={O} strokeWidth={(3) * ck} strokeLinejoin="round" />;
        })}
        <path d={govde} fill={`url(#${uid}gog)`} stroke={O} strokeWidth={(SW) * ck} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}gv)`}>
          <ellipse cx={-96} cy={-660} rx={120} ry={95} fill={`url(#${uid}y1)`} />
          <ellipse cx={96} cy={-660} rx={120} ry={95} fill={`url(#${uid}y1)`} />
          <ellipse cx={0} cy={-650} rx={190} ry={70} fill={`url(#${uid}m1)`} opacity={0.55} />
          <ellipse cx={-30} cy={-700} rx={90} ry={60} fill={`url(#${uid}y1)`} opacity={0.7} />
          {Array.from({ length: 6 }).map((_, r) =>
            Array.from({ length: 7 - (r % 2) }).map((__, c) => {
              const x = -180 + c * 60 + (r % 2) * 30, y = -520 + r * 50;
              if (Math.abs(x) > 230 - r * 6) return null;
              return <path key={`${r}-${c}`} d={`M ${x - 22} ${y} Q ${x} ${y + 18} ${x + 22} ${y}`} stroke={R.govdeKK} strokeWidth={(2.4) * ck} fill="none" opacity={0.35} />;
            }),
          )}
          {/* sağ tarafta gölge hilali */}
          <path d="M 170 -650 C 280 -560 300 -300 150 -170 L 320 -170 L 320 -700 Z" fill={R.govdeKK} opacity={0.35} />
        </g>
        {acik ? null : kanat(1)}
        {acik ? null : kanat(-1)}
        {/* sol kenarda arka ışık */}
        <path d="M -186 -630 C -262 -560 -286 -480 -284 -400" stroke={R.isik} strokeWidth={(6) * ck} fill="none" opacity={0.65} strokeLinecap="round" />
      </g>
      {/* baş */}
      {kuyruk}
      <g transform={`translate(${gx * 1.1} ${gY * 1.05 + basY}) translate(0 -760) scale(${basS}) rotate(${kafaYat}) translate(0 760)`}>
        <path d="M -98 -790 C -102 -872 -56 -914 0 -914 C 56 -914 102 -872 98 -790 C 98 -760 106 -736 112 -716 L -112 -716 C -106 -736 -98 -760 -98 -790 Z" fill={`url(#${uid}bas)`} />
        <g clipPath={`url(#${uid}bk)`}>
          <ellipse cx={-70} cy={-736} rx={60} ry={34} fill={`url(#${uid}y1)`} opacity={0.8} />
          <ellipse cx={70} cy={-736} rx={60} ry={34} fill={`url(#${uid}y1)`} opacity={0.8} />
        </g>
        <path d="M -99 -772 C -98 -780 -98 -785 -98 -790 C -102 -872 -56 -914 0 -914 C 56 -914 102 -872 98 -790 C 98 -785 98 -780 99 -772" stroke={O} strokeWidth={(SW) * ck} fill="none" strokeLinejoin="round" />
        <path d="M -60 -890 Q -20 -906 22 -898" stroke={R.isik} strokeWidth={(7) * ck} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d="M 84 -840 C 94 -800 94 -770 100 -740" stroke={R.govdeKK} strokeWidth={(10) * ck} fill="none" opacity={0.35} strokeLinecap="round" />
        {arkadan ? (
          <g>
            <path d="M -90 -800 Q 0 -760 90 -800" stroke={R.govdeKK} strokeWidth={(8) * ck} fill="none" opacity={0.4} />
            <ellipse cx={0} cy={-740} rx={96} ry={34} fill={`url(#${uid}y1)`} opacity={0.8} />
          </g>
        ) : null}
        <g transform={`translate(${yaw * 42} 0)`} opacity={arkadan ? 0 : 1}>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 62} -834) scale(${1 - Math.max(0, s * -yaw) * 0.35} 1)`}>
            <circle r={24} fill={R.halka} stroke={O} strokeWidth={(3.2) * ck} />
            <circle r={17} fill={R.irisK} />
            <circle r={14.5} fill={R.iris} />
            <circle cx={-3} cy={-3} r={8} fill={R.irisA} opacity={0.6} />
            <circle cx={bak[0] * 5} cy={bak[1] * 4} r={7} fill="#121012" />
            <circle cx={-6 + bak[0] * 5} cy={-7 + bak[1] * 4} r={3.6} fill="#fff" />
            <circle cx={5 + bak[0] * 5} cy={5 + bak[1] * 4} r={1.6} fill="#fff" opacity={0.7} />
            {kapak > 0.02 || Math.abs(kas) > 0.02 ? (
              <g clipPath={`url(#${uid}gz)`}>
                <g transform={`rotate(${-s * kas * 18})`}>
                  <rect x={-30} y={-34} width={60} height={8 + 50 * kapak + Math.abs(kas) * 6} fill={R.bas} />
                  <path d={`M -30 ${-26 + 50 * kapak + Math.abs(kas) * 6} Q 0 ${-22 + 50 * kapak + Math.abs(kas) * 6} 30 ${-26 + 50 * kapak + Math.abs(kas) * 6}`} stroke={O} strokeWidth={(3.4) * ck} fill="none" />
                </g>
              </g>
            ) : null}
          </g>
        ))}
        {kizar > 0.01 ? [-1, 1].map((s) => <ellipse key={`k${s}`} cx={s * 70} cy={-778} rx={26} ry={13} fill="#e8687a" opacity={0.5 * kizar} />) : null}
        {/* gaga + cere */}
        <path d="M -18 -820 Q 0 -828 18 -820 L 13 -786 Q 8 -768 0 -762 Q -8 -768 -13 -786 Z" fill={R.gaga} stroke={O} strokeWidth={(3.4) * ck} strokeLinejoin="round" />
        <path d="M -4 -814 L -2 -772" stroke={R.gagaA} strokeWidth={(5) * ck} strokeLinecap="round" />
        <path d="M 0 -764 q 6 -4 8 -12" stroke="#7b7e88" strokeWidth={(2.4) * ck} fill="none" />
        <path d="M -24 -822 C -30 -846 -18 -858 -6 -854 C -2 -860 2 -860 6 -854 C 18 -858 30 -846 24 -822 C 18 -808 -18 -808 -24 -822 Z" fill={R.cere} stroke={O} strokeWidth={(3.2) * ck} strokeLinejoin="round" />
        {[[-12, -836], [-6, -828], [8, -838], [13, -828], [0, -842], [-15, -826]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.2} fill={R.cereK} />)}
        <g transform="translate(0 -716)">
          <Dudak v={viseme} kose={kose} uid={uid} />
        </g>
        </g>
      </g>
      {acik && arkadan ? acikKanatlar : null}
      {!arkada || arkadan ? kol(-1, sol) : null}
      {!arkada || arkadan ? kol(1, sag) : null}
      </g>
    </g>
    </CK.Provider>
  );
};

/* ===================================================================================== B10: PROFİL (yandan) görünüş
 * Aynı karakter, aynı renkler/öğeler: küçük baş, kalın sedefli boyun, kabarık göğüs, katlı kanat (iki siyah bant), kuyruk,
 * gaganın dibinde öne fırlamış dolgun insan dudakları, kıllı insan kolu ve çıplak insan ayakları. Yerel: gaga +x yönünde. */
const PROFIL_EL: Record<GuvercinPoz, ElT> = {
  karin: { h: [150, -430], a: 160, tip: "duz" }, yan: { h: [40, -262], a: 95, tip: "duz" }, isaret: { h: [215, -650], a: -72, tip: "isaret" },
  salla: { h: [200, -720], a: -92, tip: "acik" }, agiz: { h: [150, -720], a: 200, tip: "duz" }, arka: { h: [-175, -390], a: 175, tip: "duz" },
  tutun: { h: [170, -770], a: -60, tip: "acik" }, boyun: { h: [128, -706], a: 200, tip: "isaret" }, tada: { h: [160, -770], a: -70, tip: "acik" },
  parasut: { h: [262, -560], a: -20, tip: "acik" }, savrul: { h: [250, -690], a: -40, tip: "acik" },
};
const DUDAK_AC: Record<string, number> = { X: 0, M: 0, A: 40, E: 22, I: 13, O: 32, U: 16, F: 9, L: 17 };
const GuvercinProfil: React.FC<{
  t: number; viseme: Viseme | null; poz: GuvercinPoz; poz2?: GuvercinPoz; pozK: number; kapak: number; bak: [number, number]; kizar: number; bas: number;
  adim: number; hiz: number; boy: number; uid: string; kanat: number; kanatAci: number; kafaYat: number; don: number; sark: number; ez: number; elTit: number; yon: number;
}> = ({ t, viseme, poz, poz2, pozK, kapak, bak, kizar, bas, adim, hiz, boy, uid, kanat, kanatAci, kafaYat, don, sark, ez, elTit, yon }) => {
  const olcek = boy / 151;
  const ck = Math.max(1, 0.65 / olcek);
  const nefes = Math.sin((t * 2 * Math.PI) / 3.2);
  const e = pozK * pozK * (3 - 2 * pozK);
  const el = mixEl(PROFIL_EL[poz], PROFIL_EL[poz2 ?? poz], e);
  if (elTit) el.h = [el.h[0] + elTit * 8 * Math.sin(t * 2 * Math.PI * 6), el.h[1]];
  const zipla = hiz * 12 * Math.abs(Math.sin(adim));
  const gY = -zipla + nefes * 2;
  // güvercin yürüyüşü: baş ileri-geri (adımla)
  const basX = hiz > 0.05 ? 26 * Math.sin(adim * 2) * Math.min(1, hiz) : bas * 6 * Math.sin(t * 2 * Math.PI * 0.55);
  const acik = kanat > 0.12;
  const sw = SW * ck;
  const bacak = (s: number, on: boolean) => {
    const ph = adim + (s > 0 ? 0 : Math.PI);
    const ileri = hiz * 46 * Math.sin(ph);
    const kalk = hiz * 30 * Math.max(0, Math.cos(ph));
    const kalca: P = [s * 14, -205 + gY];
    const bilek: P = [s * 14 + ileri, -60 - kalk];
    const diz: P = [lerp(kalca[0], bilek[0], 0.5) + 18, lerp(kalca[1], bilek[1], 0.5)];
    const ust = uzuv(kalca, diz, 34, 36, 26), alt = uzuv(diz, bilek, 26, 28, 20);
    const ax = bilek[0], ay = bilek[1];
    const ayak = `M ${ax - 34} ${ay - 4} C ${ax - 42} ${ay + 40} ${ax - 30} ${ay + 58} ${ax - 6} ${ay + 58} L ${ax + 88} ${ay + 58} C ${ax + 112} ${ay + 56} ${ax + 112} ${ay + 34} ${ax + 92} ${ay + 26} C ${ax + 60} ${ay + 16} ${ax + 30} ${ay + 6} ${ax + 20} ${ay - 6} Z`;
    return (
      <g key={`pb${s}`} opacity={on ? 1 : 0.92}>
        <Iki d={[ust, alt]} fill={on ? R.ten : R.tenK} />
        <g transform={sark ? `rotate(${58 * sark} ${ax} ${ay})` : undefined}>
          <Iki d={[ayak]} fill={on ? R.ten : R.tenK} />
          {[0, 1, 2].map((i) => <ellipse key={i} cx={ax + 74 + i * 10} cy={ay + 50 - i * 3} rx={7} ry={5} fill={R.tirnak} stroke={R.tenK} strokeWidth={1.2 * ck} />)}
          <path d={`M ${ax - 20} ${ay + 40} Q ${ax + 30} ${ay + 50} ${ax + 80} ${ay + 46}`} stroke={R.tenK} strokeWidth={3 * ck} fill="none" opacity={0.6} />
        </g>
        {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${lerp(diz[0], bilek[0], i / 7) - 10 + (i % 2) * 18} ${lerp(diz[1], bilek[1], i / 7)} l 5 -8`} stroke={R.kil} strokeWidth={1.8 * ck} opacity={0.55} />)}
      </g>
    );
  };
  const kol = (on: boolean) => {
    const S: P = [on ? 40 : 10, -540 + gY];
    const H: P = [el.h[0] - (on ? 0 : 40), el.h[1] + gY];
    const E = ik(S, H, 152, 146, el.h[1] < -560 ? -1 : 1);
    const ust = uzuv(S, E, 25, 27, 20, 0.35), alt = uzuv(E, H, 21, 23, 15, 0.3);
    return (
      <g key={`pk${on}`}>
        <Iki d={[ust, alt, `M ${E[0] - 19} ${E[1]} a 19 19 0 1 0 38 0 a 19 19 0 1 0 -38 0 Z`]} fill={on ? R.ten : R.tenK} />
        {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${lerp(E[0], H[0], 0.15 + i * 0.13)} ${lerp(E[1], H[1], 0.15 + i * 0.13) - 6 + (i % 2) * 12} l 6 -4`} stroke={R.kil} strokeWidth={1.7 * ck} opacity={0.55} />)}
        <g transform={`translate(${H[0]} ${H[1]}) rotate(${el.a})`}><El tip={el.tip} ayna={Math.cos((el.a * Math.PI) / 180) >= 0} /></g>
      </g>
    );
  };
  const govde = "M -40 -770 C -180 -720 -262 -580 -252 -430 C -244 -290 -150 -186 0 -182 C 150 -180 254 -280 258 -440 C 262 -590 180 -700 96 -770 Z";
  const kanatKatli = "M 70 -650 C -40 -640 -190 -560 -250 -420 C -300 -330 -360 -280 -420 -250 C -330 -250 -250 -280 -190 -320 C -100 -380 30 -470 90 -560 Z";
  const kuyruk = "M -200 -360 L -470 -250 L -462 -190 L -170 -250 Z";
  const ac = DUDAK_AC[viseme ?? "X"] ?? 0;
  const dk = (on: boolean) => (on ? 1 : 0);
  const fl = (p: number) => p;
  return (
    <CK.Provider value={ck}>
      <g transform={`scale(${olcek * yon} ${olcek})`}>
        {sark < 0.5 ? <ellipse cx={0} cy={4} rx={200} ry={20} fill="#000" opacity={0.2} /> : null}
        <g transform={`${ez ? `scale(${1 + 0.6 * ez} ${1 - ez})` : ""} ${don ? `rotate(${don} 0 -450)` : ""}`}>
          {acik ? <g transform={`translate(10 ${-640 + gY}) scale(-0.85 0.85) rotate(${-kanatAci - 10})`} opacity={0.85}><AcikKanat acilma={Math.min(1, kanat)} /></g> : null}
          {kol(false)}
          {bacak(-1, false)}
          <g transform={`translate(0 ${gY})`}>
            <path d={kuyruk} fill={R.kanatK} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
            <path d="M -440 -244 L -462 -190 L -420 -200 L -400 -250 Z" fill={R.bant} />
            <path d={govde} fill={`url(#${uid}pg)`} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
            <defs>
              <radialGradient id={`${uid}pg`} cx="60" cy="-520" r="380" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={R.govdeA} /><stop offset="0.6" stopColor={R.govde} /><stop offset="1" stopColor={R.govdeKK} /></radialGradient>
              <radialGradient id={`${uid}py`}><stop offset="0" stopColor={R.yesil} stopOpacity={0.85} /><stop offset="0.6" stopColor={R.yesil} stopOpacity={0.4} /><stop offset="1" stopColor={R.yesil} stopOpacity={0} /></radialGradient>
            </defs>
            <ellipse cx={70} cy={-680} rx={110} ry={80} fill={`url(#${uid}py)`} />
            <ellipse cx={90} cy={-630} rx={90} ry={40} fill={R.mor} opacity={0.25} />
            <path d={kanatKatli} fill={R.kanat} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
            <path d="M -120 -430 C -170 -390 -210 -350 -250 -330 L -236 -306 C -190 -330 -150 -366 -104 -408 Z" fill={R.bant} />
            <path d="M -40 -500 C -100 -450 -150 -410 -190 -384 L -176 -362 C -130 -392 -84 -434 -26 -484 Z" fill={R.bant} />
            {[[-560, 3], [-500, 4], [-440, 3]].map(([y, n], r) => Array.from({ length: n }).map((_, c) => { const x = 10 - c * 50 - r * 30; return <path key={`${r}${c}`} d={`M ${x - 20} ${y} Q ${x} ${y + 16} ${x + 20} ${y}`} stroke={R.kanatK} strokeWidth={2.4 * ck} fill="none" opacity={0.7} />; }))}
            <path d="M 60 -640 C -20 -630 -130 -580 -200 -480" stroke={R.kanatA} strokeWidth={6 * ck} fill="none" opacity={0.7} strokeLinecap="round" />
          </g>
          {bacak(1, true)}
          {/* baş */}
          <g transform={`translate(${basX} ${gY}) rotate(${kafaYat} 40 -760)`}>
            <path d="M -50 -800 C -60 -880 -10 -940 50 -940 C 120 -940 150 -880 140 -820 C 136 -780 120 -760 96 -740 L -30 -740 Z" fill={R.bas} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
            <path d="M -30 -900 Q 20 -930 70 -925" stroke={R.isik} strokeWidth={7 * ck} fill="none" opacity={0.55} strokeLinecap="round" />
            {/* göz */}
            <g transform="translate(70 -862)">
              <circle r={24} fill={R.halka} stroke={O} strokeWidth={3.2 * ck} />
              <circle r={16} fill={R.iris} />
              <circle cx={4 + bak[0] * 3} cy={bak[1] * 3} r={7} fill="#121012" />
              <circle cx={-2} cy={-6} r={3.4} fill="#fff" />
              {kapak > 0.02 ? <g clipPath={`url(#${uid}pz)`}><rect x={-30} y={-30} width={60} height={6 + 50 * kapak} fill={R.bas} /><path d={`M -30 ${-24 + 50 * kapak} H 30`} stroke={O} strokeWidth={3 * ck} /></g> : null}
              <defs><clipPath id={`${uid}pz`}><circle r={24} /></clipPath></defs>
            </g>
            {kizar > 0.01 ? <ellipse cx={80} cy={-810} rx={26} ry={13} fill="#e8687a" opacity={0.5 * kizar} /> : null}
            {/* gaga + cere */}
            <path d="M 128 -858 L 214 -842 Q 222 -836 212 -830 L 130 -826 Z" fill={R.gaga} stroke={O} strokeWidth={3.4 * ck} strokeLinejoin="round" />
            <path d="M 120 -872 C 126 -892 150 -892 156 -874 C 160 -860 132 -854 120 -862 Z" fill={R.cere} stroke={O} strokeWidth={3 * ck} />
            {/* dudaklar (gaganın dibinde öne fırlamış) */}
            <ellipse cx={150} cy={-778} rx={66} ry={26} fill="#1c2030" opacity={0.25} transform="translate(-6 30)" />
            {ac > 0.5 ? <path d={`M 118 -796 Q 180 -800 200 ${-790 + ac * 0.3} Q 180 ${-780 + ac} 118 ${-776 + ac * 0.6} Z`} fill={R.ic} /> : null}
            <path d={`M 112 -812 C 140 -836 196 -834 214 -810 C 220 -798 206 -794 ${200} -796 C 170 -800 140 -800 114 -796 Z`} fill={R.dudakUst} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
            <path d={`M 114 ${-790 + ac * 0.5} C 140 ${-788 + ac} 176 ${-786 + ac} 206 ${-788 + ac * 0.8} C 220 ${-776 + ac} 200 ${-752 + ac} 168 ${-752 + ac} C 140 ${-752 + ac} 116 ${-764 + ac * 0.7} 114 ${-790 + ac * 0.5} Z`} fill={R.dudak} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
            <ellipse cx={176} cy={-768 + ac} rx={14} ry={4} fill={R.dudakP} opacity={0.9} />
            <path d="M 140 -824 Q 170 -830 196 -820" stroke={R.dudakA} strokeWidth={5 * ck} fill="none" opacity={0.8} strokeLinecap="round" />
          </g>
          {kol(true)}
          {acik ? <g transform={`translate(30 ${-650 + gY}) scale(-1 1) rotate(${-kanatAci})`}><AcikKanat acilma={Math.min(1, kanat)} /></g> : null}
          {dk(false) && fl(0) ? null : null}
        </g>
      </g>
    </CK.Provider>
  );
};
