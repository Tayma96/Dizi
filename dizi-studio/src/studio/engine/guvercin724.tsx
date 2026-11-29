/* =====================================================================================
 * 7/24 B10: DUDAKLI GÜVERCİN (özgün 2D varlık; internetteki "insan dudaklı/elli/ayaklı güvercin" mizah türünün dizinin
 * kendi çizim diliyle yorumu, hiçbir görselden kopya değil). Önden görünüş.
 * Birim: rig birimi (yetişkin insan = 1000), orijin = iki ayağın ortası, zemin (y yukarı negatif). Çizgi 4 (rig SW).
 *  - Tombul arduvaz gövde, küçük baş, sedefli (yeşil→mor) boyun, katlı kanatlarda iki siyah bant.
 *  - Turuncu göz, beyaz burun çıkıntısı (cere), kısa koyu gaga; gaganın hemen altında KOCAMAN insan dudakları (viseme ile konuşur).
 *  - Kanat altından çıkan insan kolları/elleri, tüylü "şort"un altından kıllı insan baldırları ve çıplak insan ayakları.
 * Hareket: nefes, güvercin baş sallaması (bas), yürüyüş (adim faz), göz kırpma/kapak, bakış, kızarma.
 * ===================================================================================== */
import React from "react";
import type { Viseme } from "../rig/types";

const O = "#2b1d1a";
const SW = 4;
const R = {
  govde: "#6f7d93", govdeA: "#8593a8", govdeK: "#56637a", kanat: "#5d6a80", kanatK: "#46526a", bant: "#23262e",
  bas: "#66748b", ten: "#e0a884", tenK: "#c78c66", tenA: "#efc2a0", tirnak: "#f3d6c4",
  dudak: "#cf7d75", dudakA: "#e6a097", dudakK: "#a85a54", ic: "#4a171a", dil: "#d06a6c", dis: "#fbf7ef",
  gaga: "#3b3a40", gagaA: "#5a5960", cere: "#efece6", cereK: "#d2cdc4", iris: "#e8742c", irisA: "#f6a83e", halka: "#b9b2aa",
};

export type GuvercinPoz = "karin" | "yan" | "isaret" | "salla" | "agiz";
type El = { h: [number, number]; a: number; tip: "duz" | "isaret" | "acik" };
const POZ: Record<GuvercinPoz, { sag: El; sol: El }> = {
  // karın tutma: eller karnın altında, parmaklar içe (memedeki "midem bozuk" duruşu)
  karin: { sag: { h: [92, -318], a: 200, tip: "duz" }, sol: { h: [-92, -318], a: -20, tip: "duz" } },
  yan: { sag: { h: [262, -236], a: 96, tip: "duz" }, sol: { h: [-262, -236], a: 84, tip: "duz" } },
  isaret: { sag: { h: [300, -560], a: -60, tip: "isaret" }, sol: { h: [-92, -318], a: -20, tip: "duz" } },
  salla: { sag: { h: [310, -660], a: -95, tip: "acik" }, sol: { h: [-262, -236], a: 84, tip: "duz" } },
  // utanma: sağ el dudakları kapatır
  agiz: { sag: { h: [66, -680], a: 188, tip: "duz" }, sol: { h: [-92, -318], a: -20, tip: "duz" } },
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixEl = (a: El, b: El, k: number): El => ({ h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)], a: lerp(a.a, b.a, k), tip: k < 0.5 ? a.tip : b.tip });

/** 2 kemikli IK: omuz S, el H; dirsek dışa (yan = ±1) */
const ik = (S: [number, number], H: [number, number], L1: number, L2: number, yan: number): [number, number] => {
  const dx = H[0] - S[0], dy = H[1] - S[1];
  const d = Math.max(1, Math.min(L1 + L2 - 1, Math.hypot(dx, dy)));
  const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const f = Math.atan2(dy, dx) + yan * a;
  return [S[0] + L1 * Math.cos(f), S[1] + L1 * Math.sin(f)];
};

/** el (üstten görünüş): bilek orijinde, parmaklar +x yönünde; ayna: başparmak tarafı */
const El: React.FC<{ tip: El["tip"]; ayna: boolean }> = ({ tip, ayna }) => {
  const s = ayna ? -1 : 1;
  const parmak = (y: number, uz: number, bk: number, k: string) => (
    <g key={k}>
      <path d={`M 40 ${y} Q ${40 + uz * 0.6} ${y + bk * 0.4} ${40 + uz} ${y + bk}`} stroke={O} strokeWidth={21} strokeLinecap="round" fill="none" />
      <path d={`M 40 ${y} Q ${40 + uz * 0.6} ${y + bk * 0.4} ${40 + uz} ${y + bk}`} stroke={R.ten} strokeWidth={13} strokeLinecap="round" fill="none" />
      <ellipse cx={40 + uz - 3} cy={y + bk} rx={4.5} ry={3.6} fill={R.tirnak} opacity={0.9} />
    </g>
  );
  const kapali = tip === "isaret";
  const acik = tip === "acik";
  const P: [number, number, number][] = acik
    ? [[-21, 62, -16], [-7, 70, -4], [7, 66, 6], [20, 54, 15]]
    : kapali
      ? [[-21, 80, -4], [-7, 14, 8], [7, 13, 9], [20, 11, 9]]
      : [[-21, 56, 4], [-7, 62, 6], [7, 58, 7], [20, 48, 8]];
  return (
    <g transform={`scale(1 ${s})`}>
      {/* bilek + avuç */}
      <path d="M -6 -22 L 44 -28 Q 54 0 44 28 L -6 22 Z" fill={R.ten} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      {P.map(([y, uz, bk], i) => parmak(y, uz, bk, `p${i}`))}
      <path d="M -6 -22 L 44 -28 Q 54 0 44 28 L -6 22 Z" fill={R.ten} />
      {/* eklem çizgileri */}
      <path d="M 30 -14 q 4 2 0 5 M 30 0 q 4 2 0 5 M 30 13 q 4 2 0 5" stroke={R.tenK} strokeWidth={2.4} fill="none" />
      {/* başparmak */}
      <path d="M 14 22 Q 30 44 52 40" stroke={O} strokeWidth={23} strokeLinecap="round" fill="none" />
      <path d="M 14 22 Q 30 44 52 40" stroke={R.ten} strokeWidth={15} strokeLinecap="round" fill="none" />
      <ellipse cx={50} cy={40} rx={4.6} ry={3.6} fill={R.tirnak} />
    </g>
  );
};

/** dudaklar (ağız merkezi orijinde). v: viseme; kose: + gülümser, − düşer */
const Dudak: React.FC<{ v: Viseme | null; kose: number; uid: string }> = ({ v, kose, uid }) => {
  const sh: Record<Viseme, { w: number; h: number; dis?: boolean; dil?: boolean; f?: boolean }> = {
    X: { w: 1, h: 0 }, M: { w: 0.96, h: 0 }, A: { w: 0.94, h: 40, dis: true, dil: true }, E: { w: 1.02, h: 22, dis: true },
    I: { w: 1.04, h: 13, dis: true }, O: { w: 0.7, h: 30, dil: true }, U: { w: 0.56, h: 16 }, F: { w: 0.98, h: 9, f: true }, L: { w: 0.96, h: 16, dis: true, dil: true },
  };
  const s = sh[v ?? "X"];
  const W = 100 * s.w, h = s.h * 1.1;
  const u = h * 0.32, d = h * 0.68;
  const kY = -kose * 8;                                   // ağız köşeleri
  const kal = 1 + (1 - s.w) * 0.9;                        // büzülünce dudak kalınlaşır
  const UT = 29 * kal, LT = 40 * kal;
  const L = -W, Rr = W;
  // üst dudak üst kenarı (cupid yayı) ve alt kenarı (ağız açıklığının tepesi)
  const ustUst = `M ${L} ${kY} C ${-0.72 * W} ${-UT * 0.9 - u} ${-0.36 * W} ${-UT * 1.18 - u} ${-0.13 * W} ${-UT - u} Q 0 ${-UT * 0.72 - u} ${0.13 * W} ${-UT - u} C ${0.36 * W} ${-UT * 1.18 - u} ${0.72 * W} ${-UT * 0.9 - u} ${Rr} ${kY}`;
  const ustAlt = `C ${0.55 * W} ${4 - u * 1.3} ${-0.55 * W} ${4 - u * 1.3} ${L} ${kY}`;
  const altUst = `M ${L} ${kY} C ${-0.55 * W} ${6 + d * 1.3} ${0.55 * W} ${6 + d * 1.3} ${Rr} ${kY}`;
  const altAlt = `C ${0.78 * W} ${LT * 0.95 + d} ${0.38 * W} ${LT * 1.2 + d} 0 ${LT * 1.2 + d} C ${-0.38 * W} ${LT * 1.2 + d} ${-0.78 * W} ${LT * 0.95 + d} ${L} ${kY}`;
  const acik = h > 0.5;
  const agiz = `M ${L} ${kY} C ${-0.55 * W} ${4 - u * 1.3} ${0.55 * W} ${4 - u * 1.3} ${Rr} ${kY} C ${0.55 * W} ${6 + d * 1.3} ${-0.55 * W} ${6 + d * 1.3} ${L} ${kY} Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${uid}ag`}><path d={agiz} /></clipPath>
      </defs>
      {acik ? (
        <g>
          <path d={agiz} fill={R.ic} />
          <g clipPath={`url(#${uid}ag)`}>
            {s.dis || s.f ? <rect x={-W * 0.55} y={-u - 6} width={W * 1.1} height={s.f ? 14 : 15} rx={5} fill={R.dis} /> : null}
            {s.dis ? <path d={`M ${-W * 0.2} ${-u - 6} v 18 M 0 ${-u - 6} v 18 M ${W * 0.2} ${-u - 6} v 18`} stroke="#ddd6ca" strokeWidth={2} /> : null}
            {s.dil ? <ellipse cx={0} cy={d + 10} rx={W * 0.42} ry={16} fill={R.dil} /> : null}
          </g>
        </g>
      ) : null}
      {/* alt dudak (dolgun) */}
      <path d={`${altUst} ${altAlt} Z`} fill={R.dudak} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M ${-0.42 * W} ${LT * 0.62 + d} Q 0 ${LT * 0.86 + d} ${0.42 * W} ${LT * 0.62 + d}`} stroke={R.dudakK} strokeWidth={3} fill="none" opacity={0.55} />
      <ellipse cx={-0.18 * W} cy={LT * 0.5 + d} rx={0.2 * W} ry={7 * kal} fill={R.dudakA} opacity={0.85} />
      <ellipse cx={-0.2 * W} cy={LT * 0.47 + d} rx={0.07 * W} ry={3} fill="#fff4ee" opacity={0.8} />
      {/* F: üst dişler alt dudağa basar */}
      {s.f ? <rect x={-W * 0.42} y={-2} width={W * 0.84} height={11} rx={4} fill={R.dis} stroke={O} strokeWidth={2.5} /> : null}
      {/* üst dudak */}
      <path d={`${ustUst} ${ustAlt} Z`} fill={R.dudak} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M ${-0.5 * W} ${-UT * 0.5 - u} Q ${-0.25 * W} ${-UT * 0.78 - u} -8 ${-UT * 0.6 - u}`} stroke={R.dudakA} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.8} />
      {/* dudak çizgisi (kapalıyken) */}
      {!acik ? <path d={`M ${L + 4} ${kY} C ${-0.5 * W} ${7} ${0.5 * W} ${7} ${Rr - 4} ${kY}`} stroke={O} strokeWidth={3.4} fill="none" strokeLinecap="round" /> : null}
      {/* ağız köşesi gamzeleri */}
      <path d={`M ${L - 4} ${kY - 8} q -6 8 0 16 M ${Rr + 4} ${kY - 8} q 6 8 0 16`} stroke={R.dudakK} strokeWidth={2.6} fill="none" opacity={0.6} />
    </g>
  );
};

export type GuvercinProps = {
  /** saniye (nefes/baş sallama için) */
  t: number;
  viseme?: Viseme | null;
  poz?: GuvercinPoz;
  /** ikinci poz ve geçiş 0..1 */
  poz2?: GuvercinPoz;
  pozK?: number;
  /** göz kapağı 0..1 (1 kapalı); kırpma dışarıdan */
  kapak?: number;
  /** göz bebeği kayması −1..1 (x), −1..1 (y) */
  bak?: [number, number];
  /** ağız köşeleri: + gülümser, − düşer (mahcup) */
  kose?: number;
  /** yanak kızarması 0..1 */
  kizar?: number;
  /** güvercin baş sallaması genliği 0..1 (yürürken 1) */
  bas?: number;
  /** yürüyüş fazı (radyan) ve hız 0..1 */
  adim?: number;
  hiz?: number;
  /** karın guruldaması (karın tutarken gövde titrer) 0..1 */
  guruldama?: number;
  uid?: string;
};

export const Guvercin: React.FC<GuvercinProps> = ({
  t, viseme = null, poz = "karin", poz2, pozK = 0, kapak = 0, bak = [0, 0], kose = 0, kizar = 0, bas = 0.25, adim = 0, hiz = 0, guruldama = 0, uid = "gv",
}) => {
  const nefes = Math.sin(t * 2 * Math.PI / 3.2);
  const gur = guruldama * Math.sin(t * 38) * 2.2;
  // yürüyüş: adım fazı; gövde yana yalpalar, ayak kalkar
  const yal = hiz * 14 * Math.sin(adim);
  const zipla = hiz * 10 * Math.abs(Math.sin(adim));
  const ayakSagK = hiz * 34 * Math.max(0, Math.sin(adim));
  const ayakSolK = hiz * 34 * Math.max(0, -Math.sin(adim));
  // güvercin baş sallaması: hızlı ileri-geri (önden: aşağı-yukarı + hafif büyüme)
  const nod = Math.sin(t * 2 * Math.PI * (hiz > 0.05 ? 2 : 0.55));
  const basY = bas * 12 * nod + (hiz > 0.05 ? 0 : 2 * nefes);
  const basS = 1 + bas * 0.035 * Math.max(0, nod);
  const gY = -zipla + nefes * 2;                 // gövde dikey
  const gS = 1 + nefes * 0.012;                  // gövde nefes ölçeği (göğüs)
  const gx = yal + gur;
  const p1 = POZ[poz], p2 = POZ[poz2 ?? poz];
  const e = pozK * pozK * (3 - 2 * pozK);
  const sag = mixEl(p1.sag, p2.sag, e), sol = mixEl(p1.sol, p2.sol, e);
  // salla pozunda el sallanır
  const sallaK = (poz === "salla" ? 1 - e : 0) + (poz2 === "salla" ? e : 0);
  const sallaA = sallaK * 18 * Math.sin(t * 2 * Math.PI * 2.2);

  // ---- bacak + ayak (çıplak insan ayağı, önden) ----
  const bacak = (s: 1 | -1, kalk: number) => {
    const x = s * 104 + gx * 0.4;
    const ust = -196 + gY, bilek = -46 - kalk;
    return (
      <g key={`b${s}`}>
        {/* ayak sırtı + parmaklar */}
        <g transform={`translate(${x} ${-kalk}) scale(1.38)`}>
          <path d={`M -24 -66 L 24 -66 Q ${s * 40 + 6} -40 ${s * 44 + 4} -14 Q ${s * 30} 2 0 2 Q ${-s * 34} 2 ${-s * 40} -12 Q ${-s * 36} -40 -24 -66 Z`} fill={R.ten} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${-s * 8} -50 Q ${s * 4} -30 ${s * 2} -18`} stroke={R.tenK} strokeWidth={3} fill="none" opacity={0.55} />
          {/* parmaklar: başparmak içte (−s) */}
          {[
            [-s * 27, 13, 11], [-s * 7, 9.5, 8.5], [s * 10, 8.5, 7.5], [s * 25, 8, 7], [s * 38, 7, 6],
          ].map(([px, rx, ry], i) => (
            <g key={i}>
              <ellipse cx={px} cy={-4} rx={rx} ry={ry + 2} fill={R.ten} stroke={O} strokeWidth={2.6} />
              <ellipse cx={px} cy={-6} rx={rx * 0.55} ry={ry * 0.45} fill={R.tirnak} />
            </g>
          ))}
        </g>
        {/* baldır (ayağın üstüne biner) */}
        <path d={`M ${x - 30} ${ust} Q ${x - 36} ${(ust + bilek) / 2} ${x - 22} ${bilek} L ${x + 22} ${bilek} Q ${x + 36} ${(ust + bilek) / 2} ${x + 30} ${ust} Z`} fill={R.ten} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M ${x + s * 18} ${ust + 20} Q ${x + s * 26} ${(ust + bilek) / 2} ${x + s * 15} ${bilek + 8}`} stroke={R.tenK} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
        {/* bacak kılları */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const yy = ust + 26 + i * ((bilek - ust - 40) / 6);
          const xx = x + ((i * 37) % 30) - 15;
          return <path key={i} d={`M ${xx} ${yy} l ${s * 5} -7`} stroke="#5a3a2a" strokeWidth={2} opacity={0.55} strokeLinecap="round" />;
        })}
      </g>
    );
  };

  // ---- kol (insan kolu kanat altından) ----
  const kol = (s: 1 | -1, el: El) => {
    const S: [number, number] = [s * 168 + gx, -470 + gY];
    const H: [number, number] = [el.h[0] + gx, el.h[1] + gY];
    const E = ik(S, H, 150, 150, s > 0 ? -1 : 1);
    const d = `M ${S[0]} ${S[1]} L ${E[0]} ${E[1]} L ${H[0]} ${H[1]}`;
    return (
      <g key={`k${s}`}>
        <path d={d} stroke={O} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={R.ten} strokeWidth={42} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${E[0]} ${E[1]} L ${lerp(E[0], H[0], 0.6)} ${lerp(E[1], H[1], 0.6)}`} stroke={R.tenA} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
        {[0.25, 0.45, 0.65].map((k, i) => (
          <path key={i} d={`M ${lerp(E[0], H[0], k)} ${lerp(E[1], H[1], k) - 8} l 6 -6`} stroke="#5a3a2a" strokeWidth={2} opacity={0.5} strokeLinecap="round" />
        ))}
        <g transform={`translate(${H[0]} ${H[1]}) rotate(${el.a + (s > 0 ? sallaA : 0)})`}>
          <El tip={el.tip} ayna={Math.cos((el.a * Math.PI) / 180) >= 0} />
        </g>
        {/* omuz tüyü (kanadın altından kolun çıktığı yer) */}
        <path d={`M ${S[0] - s * 34} ${S[1] - 34} Q ${S[0] + s * 26} ${S[1] - 44} ${S[0] + s * 34} ${S[1] - 4} Q ${S[0] + s * 30} ${S[1] + 20} ${S[0] + s * 16} ${S[1] + 30} Q ${S[0] + s * 8} ${S[1] + 14} ${S[0] - s * 2} ${S[1] + 32} Q ${S[0] - s * 12} ${S[1] + 14} ${S[0] - s * 22} ${S[1] + 28} Q ${S[0] - s * 40} ${S[1] + 4} ${S[0] - s * 34} ${S[1] - 34} Z`} fill={R.govde} stroke={O} strokeWidth={3.4} strokeLinejoin="round" />
      </g>
    );
  };

  // ---- gövde ----
  const govde = `M 0 -168 C 150 -166 262 -258 262 -425 C 262 -560 196 -640 128 -690 L -128 -690 C -196 -640 -262 -560 -262 -425 C -262 -258 -150 -166 0 -168 Z`;
  const kanat = (s: 1 | -1) => (
    <g key={`w${s}`} transform={`scale(${s} 1)`}>
      <path d="M 170 -612 Q 268 -520 274 -380 Q 276 -260 236 -170 Q 226 -150 212 -176 Q 196 -300 160 -420 Q 140 -520 170 -612 Z" fill={R.kanat} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      {/* iki siyah kanat bandı */}
      <path d="M 200 -370 Q 236 -360 270 -346 L 272 -318 Q 236 -332 206 -340 Z" fill={R.bant} />
      <path d="M 210 -300 Q 240 -292 268 -278 L 264 -250 Q 238 -264 216 -270 Z" fill={R.bant} />
      {/* uç tüyleri */}
      <path d="M 218 -230 Q 244 -200 236 -170 M 232 -236 Q 254 -206 248 -180" stroke={R.kanatK} strokeWidth={3.2} fill="none" />
      <path d="M 180 -560 Q 220 -500 232 -420" stroke="#8796ab" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}sed`} x1="0" y1="-740" x2="0" y2="-520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6f5a9e" stopOpacity="0.0" />
          <stop offset="0.22" stopColor="#7a5aa6" stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#3f9480" stopOpacity="0.95" />
          <stop offset="0.85" stopColor="#4a8a96" stopOpacity="0.5" />
          <stop offset="1" stopColor="#6f7d93" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}gog`} cx="0" cy="-430" r="260" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={R.govdeA} />
          <stop offset="0.75" stopColor={R.govde} />
          <stop offset="1" stopColor={R.govdeK} />
        </radialGradient>
        <clipPath id={`${uid}gz`}><circle r={25} /></clipPath>
        <clipPath id={`${uid}gv`}>
          <path d={govde} />
        </clipPath>
      </defs>
      {/* zemin gölgesi */}
      <ellipse cx={gx * 0.4} cy={2} rx={210 - zipla} ry={22} fill="#000" opacity={0.18} />
      {bacak(1, ayakSagK)}
      {bacak(-1, ayakSolK)}
      {/* gövde grubu */}
      <g transform={`translate(${gx} ${gY}) translate(0 -168) scale(${1 + (gS - 1) * 0.6} ${gS}) translate(0 168)`}>
        <path d={govde} fill={`url(#${uid}gog)`} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}gv)`}>
          {/* sedefli boyun */}
          <ellipse cx={0} cy={-640} rx={230} ry={150} fill={`url(#${uid}sed)`} />
          {/* göğüs tüy pulları */}
          {Array.from({ length: 5 }).map((_, r) =>
            Array.from({ length: 6 - (r % 2) }).map((__, c) => {
              const x = -150 + c * 60 + (r % 2) * 30, y = -470 + r * 52;
              return <path key={`${r}-${c}`} d={`M ${x - 20} ${y} Q ${x} ${y + 16} ${x + 20} ${y}`} stroke={R.govdeK} strokeWidth={2.6} fill="none" opacity={0.45} />;
            }),
          )}
          {/* tüylü "şort" alt kenarı */}
          <path d="M -190 -230 Q -100 -196 0 -200 Q 100 -196 190 -230" stroke={R.govdeK} strokeWidth={3} fill="none" opacity={0.6} />
        </g>
        {/* tüylü alt kenar fırfırı (baldırların üstü) */}
        {[-150, -100, -50, 0, 50, 100, 150].map((x, i) => (
          <path key={i} d={`M ${x - 26} ${-178 - Math.abs(x) * 0.25} Q ${x} ${-150 - Math.abs(x) * 0.25} ${x + 26} ${-178 - Math.abs(x) * 0.25}`} fill={R.govde} stroke={O} strokeWidth={3.2} />
        ))}
        {kanat(1)}
        {kanat(-1)}
      </g>
      {/* baş */}
      <g transform={`translate(${gx * 1.1} ${gY * 1.05 + basY}) translate(0 -740) scale(${basS}) translate(0 740)`}>
        {/* boyun geçişi */}
        <path d="M -150 -650 Q -124 -716 -104 -760 L 104 -760 Q 124 -716 150 -650 Q 0 -630 -150 -650 Z" fill={R.govde} />
        <path d="M -150 -650 Q -124 -716 -104 -760 L 104 -760 Q 124 -716 150 -650 Q 0 -630 -150 -650 Z" fill={`url(#${uid}sed)`} />
        <path d="M -136 -676 Q -122 -720 -104 -760 M 104 -760 Q 122 -720 136 -676" stroke={O} strokeWidth={SW} fill="none" />
        {/* kafa */}
        <path d="M -112 -780 C -118 -880 -60 -930 0 -930 C 60 -930 118 -880 112 -780 C 108 -730 70 -706 0 -706 C -70 -706 -108 -730 -112 -780 Z" fill={R.bas} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M -74 -900 Q 0 -936 74 -900" stroke="#8291a6" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
        {/* gözler (yanlarda) */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 72} -812)`}>
            <circle r={25} fill={R.halka} stroke={O} strokeWidth={3.4} />
            <circle r={19} fill={R.iris} />
            <circle r={13} fill={R.irisA} opacity={0.55} />
            <circle cx={bak[0] * 6} cy={bak[1] * 5} r={8} fill="#141012" />
            <circle cx={-6 + bak[0] * 6} cy={-7 + bak[1] * 5} r={3.6} fill="#fff" opacity={0.95} />
            {/* göz kapağı (üstten iner) */}
            {kapak > 0.02 ? (
              <g clipPath={`url(#${uid}gz)`}>
                <rect x={-27} y={-27} width={54} height={54 * kapak} fill={R.bas} />
                <path d={`M -26 ${-27 + 54 * kapak} Q 0 ${-23 + 54 * kapak} 26 ${-27 + 54 * kapak}`} stroke={O} strokeWidth={3.4} fill="none" />
              </g>
            ) : null}
          </g>
        ))}
        {/* kızarma */}
        {kizar > 0.01 ? [-1, 1].map((s) => <ellipse key={`k${s}`} cx={s * 78} cy={-756} rx={28} ry={14} fill="#e46a7a" opacity={0.45 * kizar} />) : null}
        {/* gaga + beyaz cere */}
        <path d="M -20 -812 Q 0 -822 20 -812 L 15 -770 Q 8 -748 0 -744 Q -8 -748 -15 -770 Z" fill={R.gaga} stroke={O} strokeWidth={3.4} strokeLinejoin="round" />
        <path d="M -4 -806 L -3 -756" stroke={R.gagaA} strokeWidth={4} strokeLinecap="round" />
        <path d="M -26 -816 Q -30 -842 -13 -850 Q 0 -856 13 -850 Q 30 -842 26 -816 Q 20 -802 0 -804 Q -20 -802 -26 -816 Z" fill={R.cere} stroke={O} strokeWidth={3.2} />
        <path d="M -12 -832 q 5 -5 10 0 M 3 -834 q 5 -4 9 1" stroke={R.cereK} strokeWidth={3} fill="none" />
        {/* DUDAKLAR (gaganın hemen altında) */}
        <g transform="translate(0 -690)">
          <Dudak v={viseme} kose={kose} uid={uid} />
        </g>
      </g>
      {/* kollar (gövdenin ve başın önünde: el ağzı kapatabilir) */}
      {kol(-1, sol)}
      {kol(1, sag)}
    </g>
  );
};
