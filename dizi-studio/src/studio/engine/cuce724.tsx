/* =====================================================================================
 * 7/24 B10 P3: BAHÇE CÜCESİ (özgün 2D varlık; sırlı porselen bahçe süsü). Önden görünüş.
 * Birim: rig birimi (yetişkin insan = 1000), boy ~280 (≈45 cm). Orijin = iki ayağın ortası, zemin (y yukarı negatif).
 * Tekinsizlik: boyalı, kapalı "^^" gözler ve donuk gülümseme hiç değişmez; porselen sır parlaması; hareketler fazla düzenli.
 * Pozlar: yurume (adım fazı), kafa (−1..1 yana dönüş), kol "yan" | "yukari" (cesedi taşır) | "sus" (parmak dudakta) | "uzan" (yerden alır).
 * ===================================================================================== */
import React from "react";

const O = "#2b1d1a";
const SW = 4;
export const CUCE_RENK: { kulah: string; kulahK: string; tunik: string; tunikK: string; pantolon: string }[] = [
  { kulah: "#d8342a", kulahK: "#a82218", tunik: "#2f6fd0", tunikK: "#2050a0", pantolon: "#5a3a2a" },
  { kulah: "#2f6fd0", kulahK: "#2050a0", tunik: "#d8342a", tunikK: "#a82218", pantolon: "#3a4a2a" },
  { kulah: "#2f9e5a", kulahK: "#207a42", tunik: "#e8a628", tunikK: "#b88018", pantolon: "#4a3a5a" },
  { kulah: "#d8342a", kulahK: "#a82218", tunik: "#2f9e5a", tunikK: "#207a42", pantolon: "#5a3a2a" },
  { kulah: "#e8a628", kulahK: "#b88018", tunik: "#7a4ad0", tunikK: "#5a30a8", pantolon: "#3a3a4a" },
  { kulah: "#7a4ad0", kulahK: "#5a30a8", tunik: "#d8342a", tunikK: "#a82218", pantolon: "#3a4a2a" },
];
const TEN = "#f0c8a8", SAKAL = "#f4f2ec", SAKALK = "#d8d4cc", CIZME = "#3a2a22";

export type CuceKol = "yan" | "yukari" | "sus" | "uzan" | "mektup" | "parmak";
export const Cuce: React.FC<{ v: number; t: number; adim?: number; hiz?: number; kafa?: number; kol?: CuceKol; kol2?: CuceKol; kolK?: number; egil?: number }> = ({
  v, t, adim = 0, hiz = 0, kafa = 0, kol = "yan", kol2, kolK = 0, egil = 0,
}) => {
  const R = CUCE_RENK[v % CUCE_RENK.length];
  const bob = hiz * 6 * Math.abs(Math.sin(adim));
  const sallan = hiz * 4 * Math.sin(adim);
  const kx = kafa * 14;                         // yüz özellikleri yana kayar (baş dönüşü)
  const k1 = kol2 ?? kol, e = kolK * kolK * (3 - 2 * kolK);
  // kol hedefleri (omuzdan el ucuna; omuz (±46, −150))
  const H: Record<CuceKol, [number, number][]> = {
    yan: [[-62, -86], [62, -86]],
    yukari: [[-40, -262], [40, -262]],
    sus: [[-62, -86], [4, -150]],
    uzan: [[-56, -40], [56, -40]],
    mektup: [[-62, -86], [84, -132]],     // B13: sağ kol öne-yana uzanır, elde zarf
    parmak: [[-62, -86], [58, -236]],     // B13: sağ kol kalkar, orta parmak (donuk gülümseme değişmez)
  };
  const h = [0, 1].map((i) => [H[kol][i][0] + (H[k1][i][0] - H[kol][i][0]) * e, H[kol][i][1] + (H[k1][i][1] - H[kol][i][1]) * e]);
  const bacak = (s: number) => {
    const kalk = hiz * 14 * Math.max(0, s * Math.sin(adim));
    return (
      <g key={s}>
        <path d={`M ${s * 20 - 14} -62 L ${s * 20 - 12} ${-20 - kalk} L ${s * 20 + 12} ${-20 - kalk} L ${s * 20 + 14} -62 Z`} fill={R.pantolon} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M ${s * 20 - 15} ${-26 - kalk} L ${s * 20 - 16} ${-8 - kalk} Q ${s * 20 - 14} ${0 - kalk} ${s * 20 + s * 6} ${0 - kalk} L ${s * 20 + s * 24} ${0 - kalk} Q ${s * 20 + s * 32} ${-2 - kalk} ${s * 20 + s * 28} ${-12 - kalk} Q ${s * 20 + s * 22} ${-18 - kalk} ${s * 20 + s * 15} ${-20 - kalk} L ${s * 20 + s * 15} ${-26 - kalk} Z`} fill={CIZME} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M ${s * 20 - 8} ${-18 - kalk} q ${s * 10} -4 ${s * 22} 0`} stroke="#ffffff" strokeWidth={3} opacity={0.35} fill="none" />
      </g>
    );
  };
  const kolCiz = (i: number) => {
    const s = i === 0 ? -1 : 1;
    const S: [number, number] = [s * 46, -150];
    const [hx, hy] = h[i];
    const E: [number, number] = [(S[0] + hx) / 2 + s * 14, (S[1] + hy) / 2 + 6];
    const d = `M ${S[0]} ${S[1]} Q ${E[0]} ${E[1]} ${hx} ${hy}`;
    const sus = i === 1 && (kol === "sus" || k1 === "sus") && e > 0.5;
    return (
      <g key={`k${i}`}>
        <path d={d} stroke={O} strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d={d} stroke={R.tunik} strokeWidth={22} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={13} fill={TEN} stroke={O} strokeWidth={SW} />
        {sus ? <path d={`M ${hx} ${hy - 8} L ${hx} ${hy - 40}`} stroke={O} strokeWidth={12} strokeLinecap="round" /> : null}
        {sus ? <path d={`M ${hx} ${hy - 8} L ${hx} ${hy - 40}`} stroke={TEN} strokeWidth={6} strokeLinecap="round" /> : null}
        {i === 1 && (kol === "mektup" || k1 === "mektup") && (k1 === "mektup" ? e > 0.4 : e < 0.6) ? (
          <g transform={`translate(${hx + 4} ${hy - 6}) rotate(-12)`}>
            <rect x={-6} y={-30} width={62} height={42} rx={3} fill="#f6f0e2" stroke={O} strokeWidth={3} />
            <path d="M -6 -30 L 25 -6 L 56 -30" stroke={O} strokeWidth={2.5} fill="none" />
            <circle cx={25} cy={-6} r={6} fill="#a82218" stroke={O} strokeWidth={2} />
          </g>
        ) : null}
        {i === 1 && (kol === "parmak" || k1 === "parmak") && (k1 === "parmak" ? e > 0.5 : e < 0.5) ? (
          <g>
            <path d={`M ${hx} ${hy - 6} L ${hx} ${hy - 44}`} stroke={O} strokeWidth={13} strokeLinecap="round" />
            <path d={`M ${hx} ${hy - 6} L ${hx} ${hy - 44}`} stroke={TEN} strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${hx - 12} ${hy - 4} q 4 -8 8 0 M ${hx + 4} ${hy - 4} q 4 -8 8 0`} stroke={O} strokeWidth={2.5} fill="none" />
          </g>
        ) : null}
      </g>
    );
  };
  return (
    <g transform={`translate(${sallan} ${-bob}) rotate(${egil} 0 -40)`}>
      <ellipse cx={0} cy={bob + 2} rx={52} ry={9} fill="#000" opacity={0.22} />
      {bacak(-1)}
      {bacak(1)}
      {/* gövde: tombul tunik + kemer */}
      <path d="M -50 -60 Q -58 -120 -40 -158 L 40 -158 Q 58 -120 50 -60 Q 0 -48 -50 -60 Z" fill={R.tunik} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M 26 -150 Q 46 -112 40 -66" stroke={R.tunikK} strokeWidth={12} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M -49 -84 Q 0 -74 49 -84 L 50 -70 Q 0 -60 -50 -70 Z" fill="#2a1e18" stroke={O} strokeWidth={3} />
      <rect x={-10} y={-84} width={20} height={16} rx={3} fill="#e8c040" stroke={O} strokeWidth={3} />
      {kol === "sus" || k1 === "sus" ? kolCiz(0) : null}
      {/* baş */}
      <g transform={`translate(0 0)`}>
        <ellipse cx={0} cy={-182} rx={36} ry={32} fill={TEN} stroke={O} strokeWidth={SW} />
        {/* sakal: yüzün altını kaplar, gövdeye taşar */}
        <path d={`M ${-36 + kx * 0.3} -190 Q ${-46 + kx * 0.3} -128 ${kx * 0.5} -104 Q ${46 + kx * 0.3} -128 ${36 + kx * 0.3} -190 Q ${kx * 0.4} -170 ${-36 + kx * 0.3} -190 Z`} fill={SAKAL} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        {[-18, -6, 6, 18].map((x, i) => <path key={i} d={`M ${x + kx * 0.4} -168 q 4 24 ${x * 0.1} 44`} stroke={SAKALK} strokeWidth={3} fill="none" />)}
        {/* bıyık + burun */}
        <path d={`M ${-22 + kx} -182 Q ${-10 + kx} -174 ${kx} -182 Q ${10 + kx} -174 ${22 + kx} -182 Q ${10 + kx} -168 ${kx} -176 Q ${-10 + kx} -168 ${-22 + kx} -182 Z`} fill={SAKAL} stroke={O} strokeWidth={3} />
        <ellipse cx={kx} cy={-184} rx={11} ry={9} fill="#e88a7a" stroke={O} strokeWidth={3} />
        <ellipse cx={kx - 3} cy={-187} rx={3.5} ry={2.5} fill="#fff" opacity={0.8} />
        {/* boyalı kapalı gözler (^^) + al yanaklar: hiç değişmez */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 15 + kx - 8} -194 Q ${s * 15 + kx} -203 ${s * 15 + kx + 8} -194`} stroke={O} strokeWidth={4} fill="none" strokeLinecap="round" />
            <ellipse cx={s * 22 + kx} cy={-186} rx={7} ry={4.5} fill="#ff8a8a" opacity={0.55} />
          </g>
        ))}
        {/* külah: sivri, ucu hafif kıvrık */}
        <path d={`M -38 -206 Q -30 -260 ${8 + kx * 0.2} -310 Q ${26 + kx * 0.2} -322 ${30 + kx * 0.2} -306 Q 30 -250 38 -206 Q 0 -198 -38 -206 Z`} fill={R.kulah} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M -38 -206 Q 0 -198 38 -206 L 40 -215 Q 0 -207 -40 -215 Z`} fill={R.kulahK} stroke={O} strokeWidth={3} />
        <path d="M -22 -224 Q -16 -266 2 -292" stroke="#ffffff" strokeWidth={5} opacity={0.4} fill="none" strokeLinecap="round" />
      </g>
      {kolCiz(1)}
      {kol === "sus" || k1 === "sus" ? null : kolCiz(0)}
      {/* porselen sır parlaması (gövde) */}
      <path d="M -36 -140 Q -42 -110 -36 -80" stroke="#ffffff" strokeWidth={6} opacity={0.35} fill="none" strokeLinecap="round" />
      {/* zaman içinde ince sır kılcal çatlağı */}
      <path d="M 30 -150 l -6 12 l 4 8 l -5 10" stroke={O} strokeWidth={1.6} opacity={0.5} fill="none" />
      {t < -1 ? null : null}
    </g>
  );
};
