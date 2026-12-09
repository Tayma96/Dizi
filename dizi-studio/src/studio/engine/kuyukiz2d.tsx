/* =====================================================================================
 * KUYU KIZI (2D, GENEL; B17 "Kaydırma" için yazıldı, bölümden bağımsız). Uzun ıslak siyah saç yüzü tamamen örter,
 * beyaz uzun gecelik (ıslak gri lekeler, kirli etek), mavimsi solgun ten, uzun parmak, koyu tırnak.
 * Yerel çizim, santimetre (SVG: y aşağı). Pozlar:
 *   "ayak"  önden ayakta (orijin: ayak ortası). adim 0..1 (etek/diz salınımı), egik (baş eğimi °), kolR/kolL (öne uzanma 0..1)
 *   "sur"   önden emekleme / ekrandan çıkış (orijin: ellerin bastığı çizgi = ekran alt kenarı). cik 0..1 (aşağıdan yukarı görünür olur:
 *           önce parmaklar, sonra baş+saç, sonra omuz/sırt), sark 0..1 (saç ve kollar kenardan aşağı sarkar), goz 0..1 (saç arasından tek göz)
 *   "yat"   yüzüstü yatış, ÜSTTEN (zemin düzlemi; orijin baş tepesi, +x vücut boyunca ayağa, +y sağ yan). nefes 0..1, kipir 0..1 (parmak)
 * t: saniye (saç salınımı, nefes). Hepsi aynı saç/ten/gecelik paletini kullanır.
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";

const TEN = "#c9d3d4", TEN_G = "#9aa8ac", TEN_K = "#7d8b90", TIRNAK = "#3a3236";
const GEC = "#e6e4dc", GEC_G = "#b9b8b0", GEC_K = "#8e8c84", KIR = "#6e6a5c";
const SAC = "#07080a", SAC_P = "#2a2e34";
const O = "#151416";

export type KuyuPoz = "ayak" | "sur" | "yat";
export type KuyuKizProps = { poz: KuyuPoz; t: number; adim?: number; egik?: number; kolR?: number; kolL?: number; cik?: number; sark?: number; goz?: number; nefes?: number; kipir?: number; ad?: string };

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** ıslak saç tutamları: kök (x0,y0) etrafında, aşağı doğru uzun dalgalı şeritler */
const Sac: React.FC<{ x: number; y: number; gen: number; boy: number; t: number; n?: number; tohum: string; uzat?: number; on?: boolean }> = ({ x, y, gen, boy, t, n = 34, tohum, uzat = 0, on = false }) => {
  const s: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const r = random(`${tohum}${i}`), r2 = random(`${tohum}b${i}`);
    const x0 = x + (u - 0.5) * gen * 0.55;
    const x1 = x + (u - 0.5) * gen * (1.0 + 0.25 * r);
    const L = boy * (0.78 + 0.3 * r2) + uzat * (0.7 + 0.5 * r);
    const sal = Math.sin(t * 1.1 + i * 0.7) * 1.2 + Math.sin(t * 0.37 + i) * 0.8;
    const mx = (x0 + x1) / 2 + (r - 0.5) * 6 + sal * 0.6;
    const k = 2.2 + 3.4 * r2;
    s.push(<path key={i} d={`M${x0 - k / 2},${y} Q${mx - k},${y + L * 0.5} ${x1 + sal - k * 0.3},${y + L} L${x1 + sal + k * 0.3},${y + L - 1} Q${mx + k},${y + L * 0.5} ${x0 + k / 2},${y} Z`}
      fill={i % 5 === 2 ? SAC_P : SAC} opacity={on ? 0.97 : 1} />);
  }
  return <g>{s}</g>;
};

const El: React.FC<{ x: number; y: number; aci: number; s?: number; yay?: number; tohum: string; kipir?: number }> = ({ x, y, aci, s = 1, yay = 1, tohum, kipir = 0 }) => {
  // avuç + 4 uzun parmak + başparmak; aci: parmakların gösterdiği yön (derece, 0 = aşağı)
  const p: React.ReactNode[] = [];
  const parm = [[-4.2, 9.5], [-1.4, 11], [1.4, 10.6], [4.0, 8.6]];
  parm.forEach(([px, L], i) => {
    const k = kipir * Math.sin(i * 2.1 + random(`${tohum}k`) * 6) * 2;
    const ax = px * yay;
    p.push(<g key={i}>
      <path d={`M${ax - 1.15},0 Q${ax * 1.15 - 1.2},${L * 0.55} ${ax * 1.25 + k},${L} Q${ax * 1.25 + k + 1.1},${L + 1.2} ${ax * 1.25 + k + 1.3},${L - 0.4} Q${ax * 1.15 + 1.1},${L * 0.55} ${ax + 1.15},0 Z`} fill={TEN} stroke={O} strokeWidth={0.55} strokeLinejoin="round" />
      <ellipse cx={ax * 1.25 + k + 0.3} cy={L - 0.6} rx={0.75} ry={1.0} fill={TIRNAK} />
      <path d={`M${ax * 1.08},${L * 0.45} l1,0`} stroke={TEN_K} strokeWidth={0.4} />
    </g>);
  });
  return (
    <g transform={`translate(${x},${y}) rotate(${aci}) scale(${s})`}>
      <path d={`M-5.5,-6 Q-6.4,0 -5.2,1 L5.2,1 Q6.2,-1 5.4,-6 Z`} fill={TEN} stroke={O} strokeWidth={0.6} />
      {p}
      <path d={`M-5.4,-3.5 Q-9.5,0 -8.6,4.6 Q-7.6,5.6 -6.8,4.4 Q-6.4,0.8 -4.6,-0.4`} fill={TEN} stroke={O} strokeWidth={0.55} strokeLinejoin="round" />
      <path d={`M-3,-4.5 Q0,-3.2 3.2,-4.4`} fill="none" stroke={TEN_G} strokeWidth={0.5} />
    </g>
  );
};

/** kol: omuz -> dirsek -> bilek, kalın ince (solgun, damarlı) */
const Kol: React.FC<{ a: [number, number]; b: [number, number]; c: [number, number]; k?: number }> = ({ a, b, c, k = 3.6 }) => {
  const seg = (p: [number, number], q: [number, number], w0: number, w1: number) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    return `M${p[0] + nx * w0},${p[1] + ny * w0} L${q[0] + nx * w1},${q[1] + ny * w1} L${q[0] - nx * w1},${q[1] - ny * w1} L${p[0] - nx * w0},${p[1] - ny * w0} Z`;
  };
  return (
    <g>
      <path d={seg(a, b, k, k * 0.8)} fill={TEN} stroke={O} strokeWidth={0.6} strokeLinejoin="round" />
      <path d={seg(b, c, k * 0.8, k * 0.55)} fill={TEN} stroke={O} strokeWidth={0.6} strokeLinejoin="round" />
      <circle cx={b[0]} cy={b[1]} r={k * 0.82} fill={TEN} />
      <path d={`M${(b[0] + c[0]) / 2 - 0.8},${(b[1] + c[1]) / 2} q1,3 0.4,6`} fill="none" stroke={TEN_K} strokeWidth={0.45} opacity={0.7} />
    </g>
  );
};

const Goz: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  a <= 0.01 ? null : (
    <g opacity={a}>
      <path d={`M${x - 3.4},${y} Q${x},${y - 2.6} ${x + 3.4},${y} Q${x},${y + 2.4} ${x - 3.4},${y} Z`} fill="#e8e4da" stroke="#5a2a2a" strokeWidth={0.4} />
      <path d={`M${x - 2.6},${y + 0.3} l1.3,-0.4 M${x + 2.2},${y - 0.2} l-1,0.5`} stroke="#b03030" strokeWidth={0.25} />
      <circle cx={x + 0.2} cy={y} r={1.5} fill="#1a1414" />
      <circle cx={x + 0.2} cy={y} r={1.55} fill="none" stroke="#4a3a30" strokeWidth={0.3} />
      <circle cx={x + 0.6} cy={y - 0.5} r={0.3} fill="#fff" opacity={0.8} />
    </g>
  )
);

// ------------------------------------------------------------------------------- AYAKTA (önden)
const Ayak: React.FC<KuyuKizProps> = ({ t, adim = 0, egik = 8, kolR = 0, kolL = 0, ad = "kk" }) => {
  const sw = Math.sin(adim * Math.PI * 2);
  const bas: [number, number] = [egik * 0.25, -141];
  const omR: [number, number] = [-15, -126], omL: [number, number] = [15, -126];
  const elR: [number, number] = [-19 + kolR * 6, -72 - kolR * 52], elL: [number, number] = [19 - kolL * 6, -72 - kolL * 52];
  const dR: [number, number] = [(omR[0] + elR[0]) / 2 - 3, (omR[1] + elR[1]) / 2], dL: [number, number] = [(omL[0] + elL[0]) / 2 + 3, (omL[1] + elL[1]) / 2];
  return (
    <g>
      {/* ayaklar */}
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 6 + sw * k * 1.5},${0})`}>
          <path d={`M-3.2,-12 L-3.6,-3 Q-5,0.5 -1,0.6 L4.6,0.6 Q5.8,-0.6 3.8,-2.4 L3,-12 Z`} fill={TEN} stroke={O} strokeWidth={0.6} />
          <path d="M-1,0.4 l0,-1.2 M1.4,0.5 l0,-1.2 M3.4,0.2 l0,-1" stroke={TEN_K} strokeWidth={0.4} />
        </g>
      ))}
      {/* gecelik */}
      <path d={`M-14,-127 Q-21,-90 ${-24 - sw * 2},-12 Q-12,-8 ${0 + sw * 2},-11 Q12,-8 ${24 - sw * 2},-12 Q21,-90 14,-127 Q0,-131 -14,-127 Z`} fill={GEC} stroke={O} strokeWidth={0.8} strokeLinejoin="round" />
      <path d={`M-22,-40 Q-10,-30 -6,-12 M8,-60 Q14,-40 20,-14 M-4,-100 Q-2,-70 -8,-48`} fill="none" stroke={GEC_G} strokeWidth={1.4} opacity={0.7} />
      <path d={`M${-24 - sw * 2},-12 Q-12,-6 ${0 + sw * 2},-11 Q12,-6 ${24 - sw * 2},-12 L${23 - sw * 2},-20 Q0,-15 ${-23 - sw * 2},-20 Z`} fill={KIR} opacity={0.55} />
      <ellipse cx={8} cy={-82} rx={7} ry={14} fill={GEC_K} opacity={0.35} />
      {/* kollar */}
      <Kol a={omR} b={dR} c={elR} />
      <Kol a={omL} b={dL} c={elL} />
      <El x={elR[0]} y={elR[1]} aci={kolR * 160 + 4} s={1} tohum={`${ad}r`} />
      <El x={elL[0]} y={elL[1]} aci={-kolL * 160 - 4} s={1} yay={-1} tohum={`${ad}l`} />
      {/* boyun + baş (saçın altında) */}
      <path d="M-4,-132 L-4.5,-126 L4.5,-126 L4,-132 Z" fill={TEN_G} />
      <ellipse cx={bas[0]} cy={bas[1]} rx={9.5} ry={12.5} fill={TEN_G} transform={`rotate(${egik},${bas[0]},${bas[1] + 10})`} />
      {/* saç: tepe + yüzü ve omuzları örten perde */}
      <g transform={`rotate(${egik},${bas[0]},${bas[1] + 10})`}>
        <ellipse cx={bas[0]} cy={bas[1] - 3} rx={11} ry={11} fill={SAC} />
        <Sac x={bas[0]} y={bas[1] - 10} gen={30} boy={62} t={t} n={40} tohum={`${ad}s`} on />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------- EMEKLEME / EKRANDAN ÇIKIŞ (önden)
const Sur: React.FC<KuyuKizProps> = ({ t, cik = 1, sark = 0, goz = 0, ad = "ks" }) => {
  const c = cl(cik);
  const H = 64;                                   // görünür yükseklik (kenardan yukarı)
  const esik = -H * c;                            // y > esik görünür
  const nef = Math.sin(t * 2.2) * 0.6;
  const omR: [number, number] = [-17, -31 + nef], omL: [number, number] = [17, -31 + nef];
  const elR: [number, number] = [-25, -1], elL: [number, number] = [25, -1];
  const dR: [number, number] = [-33, -19 - sark * 6], dL: [number, number] = [33, -19 - sark * 6];
  const bas: [number, number] = [0, -21 + sark * 4];
  const id = `kkc${ad}`;
  return (
    <g>
      <defs><clipPath id={id}><rect x={-80} y={esik} width={160} height={200} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {/* sırt kamburu + gecelik (başın arkasında) */}
        {c > 0.75 ? <g opacity={cl((c - 0.75) * 4)}><path d={`M-19,-30 Q-13,-42 0,-43 Q13,-42 19,-30 Q0,-27 -19,-30 Z`} fill={GEC_G} stroke={O} strokeWidth={0.8} /><path d="M-9,-38 Q-4,-34 -7,-30 M8,-40 Q11,-35 7,-31" fill="none" stroke={GEC_K} strokeWidth={1.2} opacity={0.7} /></g> : null}
        {/* kollar (örümcek gibi dışa kırık dirsek) */}
        <Kol a={omR} b={dR} c={elR} k={3.4} />
        <Kol a={omL} b={dL} c={elL} k={3.4} />
        {/* baş + saç (aşağı dökülür; sarkınca kenardan aşağı uzar) */}
        <ellipse cx={bas[0]} cy={bas[1]} rx={10} ry={11.5} fill={TEN_G} />
        <ellipse cx={bas[0]} cy={bas[1] - 4} rx={11.5} ry={10} fill={SAC} />
        <Goz x={bas[0] + 2.5} y={bas[1] + 2} a={goz} />
        <Sac x={bas[0]} y={bas[1] - 9} gen={30} boy={26} t={t} n={44} tohum={`${ad}s`} uzat={sark * 70} on />
        {/* göz için saç aralığı: iki tutam yana çekilir */}
        {goz > 0.01 ? <path d={`M${bas[0] - 0.8},${bas[1] - 3} q-1,6 0,12 M${bas[0] + 6},${bas[1] - 3} q1,6 0,12`} stroke={SAC} strokeWidth={2.2} fill="none" /> : null}
        {/* eller kenarı kavrar */}
        <El x={elR[0]} y={elR[1] - 4} aci={8 + sark * 10} tohum={`${ad}r`} />
        <El x={elL[0]} y={elL[1] - 4} aci={-8 - sark * 10} yay={-1} tohum={`${ad}l`} />
      </g>
      {/* kenarın altına sarkan saç (kırpılmaz) */}
      {sark > 0.01 && c > 0.3 ? <g opacity={cl((c - 0.3) * 3)}><Sac x={bas[0]} y={-1} gen={26} boy={8} t={t} n={26} tohum={`${ad}k`} uzat={sark * 60} on /></g> : null}
    </g>
  );
};

// ------------------------------------------------------------------------------- YÜZÜSTÜ YATIŞ (üstten, zemin düzlemi)
const Yat: React.FC<KuyuKizProps> = ({ t, nefes = 1, kipir = 0, ad = "ky" }) => {
  const nf = 1 + 0.015 * nefes * Math.sin(t * 1.6);
  return (
    <g>
      {/* yerdeki ıslaklık */}
      <ellipse cx={70} cy={2} rx={92} ry={34} fill="#2a3a44" opacity={0.18} />
      {/* bacaklar (gecelik altından) + tabanlar yukarı */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M128,${k * 7 - 4} L150,${k * 9 - 3.5} L150,${k * 9 + 3.5} L128,${k * 7 + 4} Z`} fill={TEN} stroke={O} strokeWidth={0.6} />
          <path d={`M148,${k * 9 - 4} Q160,${k * 9 - 4.5} 161,${k * 9} Q160,${k * 9 + 4.5} 148,${k * 9 + 4} Z`} fill={TEN_G} stroke={O} strokeWidth={0.6} />
          <path d={`M152,${k * 9 - 2} q4,2 0,4`} fill="none" stroke={KIR} strokeWidth={1.2} opacity={0.6} />
        </g>
      ))}
      {/* gecelik (sırt) */}
      <g transform={`scale(1,${nf})`}>
        <path d="M22,-19 Q40,-24 70,-21 Q110,-24 134,-15 L136,15 Q110,24 70,21 Q40,24 22,19 Q16,0 22,-19 Z" fill={GEC} stroke={O} strokeWidth={0.9} strokeLinejoin="round" />
        <path d="M40,-10 Q70,-4 104,-12 M46,10 Q80,4 120,12 M60,-18 Q66,0 58,16" fill="none" stroke={GEC_G} strokeWidth={1.6} opacity={0.65} />
        <path d="M118,-16 L136,-15 L136,15 L118,16 Z" fill={KIR} opacity={0.4} />
      </g>
      {/* sağ kol başın üstüne kırık, sol kol yanda */}
      <Kol a={[28, 17]} b={[18, 36]} c={[-6, 30]} k={3.4} />
      <El x={-7} y={31} aci={95} tohum={`${ad}r`} kipir={kipir} />
      <Kol a={[30, -17]} b={[56, -28]} c={[82, -24]} k={3.4} />
      <El x={83} y={-24} aci={-80} yay={-1} tohum={`${ad}l`} kipir={kipir} />
      {/* baş (ense yukarı) + yere dökülmüş ıslak saç kütlesi (mürekkep birikintisi gibi, başın önüne ve yanlarına yayılır) */}
      {(() => {
        const n = 28, pts: string[] = [];
        for (let i = 0; i <= n; i++) {
          const a = Math.PI * 0.42 + (i / n) * Math.PI * 1.16;
          const r = 30 + 9 * Math.sin(i * 1.7 + 0.5) + 6 * random(`${ad}hr${i}`) + 4 * Math.sin(t * 0.5 + i) * 0.2;
          pts.push(`${(12 + Math.cos(a) * r * 1.05).toFixed(1)},${(Math.sin(a) * r * 0.95).toFixed(1)}`);
        }
        return <path d={`M 26,-14 L ${pts.join(" L ")} L 26,14 Z`} fill={SAC} stroke="#000" strokeWidth={0.6} strokeLinejoin="round" />;
      })()}
      {Array.from({ length: 22 }).map((_, i) => {
        const a = Math.PI * 0.5 + (i / 21) * Math.PI + (random(`${ad}a${i}`) - 0.5) * 0.2;
        const L = 32 + random(`${ad}L${i}`) * 14;
        const ex = 12 + Math.cos(a) * L * 1.05, ey = Math.sin(a) * L * 0.95;
        const mx = 12 + Math.cos(a + 0.25) * L * 0.75, my = Math.sin(a + 0.25) * L * 0.7;
        return <path key={i} d={`M ${12 + Math.cos(a) * 20},${Math.sin(a) * 18} Q ${mx},${my} ${ex},${ey}`} stroke={i % 4 === 1 ? SAC_P : SAC} strokeWidth={1.2 + random(`${ad}w${i}`) * 1.4} fill="none" strokeLinecap="round" />;
      })}
      {Array.from({ length: 9 }).map((_, i) => <path key={`p${i}`} d={`M ${-10 + i * 3},${-16 + i * 4} q ${-4 - i},${2 + i * 0.5} ${-8 - i * 1.5},${6}`} stroke={SAC_P} strokeWidth={0.8} fill="none" opacity={0.6} />)}
      <ellipse cx={14} cy={0} rx={12} ry={10} fill={SAC} />
      <path d="M8,-3 Q14,-6 20,-2" stroke={SAC_P} strokeWidth={0.9} fill="none" />
    </g>
  );
};

export const KuyuKiz: React.FC<KuyuKizProps> = (p) => (p.poz === "ayak" ? <Ayak {...p} /> : p.poz === "sur" ? <Sur {...p} /> : <Yat {...p} />);
