import React from "react";
import { OUT } from "./face";
import type { Look } from "./types";

/* =====================================================================================
 * 7/24 B16 (80'ler Türkiyesi + hamam) rig eklemeleri. GENEL: her karakter Look alanlarıyla açar.
 *  - outfit.type "pestamal": çıplak üst gövde (sarkık göğüs hattı, ten gölgesi), belde göbeğin ALTINDA bağlı çizgili peştamal
 *    (rulo bel, yan bindirme, saçak), dize kadar; bacaklar çıplak (Character: skirt listesi), nalın = outfit.shoes.
 *    Renk: bottom = peştamal zemini, accent = çizgi. look.kil: göğüs/göbek kılı; look.islakTen: ıslak ten parlaması.
 *  - look.sapka {renk, bant}: fötr şapka (tepe çukuru, bant, kenar). look.desen "kareli" | "kadife": ceket deseni.
 * Koordinatlar Character ile aynı: 400×1000 gövde; gövde 128..272 × 340..628; bacak 600..950.
 * ===================================================================================== */

const SW = 4;
const GOVDE = "M 128 340 Q 200 320 272 340 Q 290 360 282 470 L 268 628 Q 200 644 132 628 L 118 470 Q 110 360 128 340 Z";

export const Pestamal: React.FC<{ look: Look }> = ({ look }) => {
  const o = look.outfit, sh = look.skinShade, kil = look.hair.color;
  const zemin = o.bottom ?? "#c8433a", cizgi = o.accent ?? "#f2ece0";
  const kumas = "M 112 600 Q 200 616 288 600 L 298 792 Q 200 810 102 792 Z";
  return (
    <g>
      {/* çıplak göğüs: yaşlı erkek göğsü (sarkık alt hat), köprücük, meme ucu (gölge tonu, abartısız) */}
      <path d="M 150 352 Q 176 362 194 356 M 206 356 Q 224 362 250 352" stroke={sh} strokeWidth={3.5} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M 136 420 Q 158 462 196 446 M 204 446 Q 242 462 264 420" stroke={sh} strokeWidth={5} fill="none" opacity={0.75} strokeLinecap="round" />
      <path d="M 140 448 Q 168 468 196 452 L 196 446 Q 158 462 136 420 Z M 260 448 Q 232 468 204 452 L 204 446 Q 242 462 264 420 Z" fill={sh} opacity={0.35} />
      <circle cx={170} cy={438} r={5} fill={sh} opacity={0.85} />
      <circle cx={230} cy={438} r={5} fill={sh} opacity={0.85} />
      {look.kil ? (
        <g stroke={kil} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.62}>
          {[[186, 382], [198, 372], [210, 384], [192, 398], [206, 402], [180, 414], [214, 418], [198, 426], [160, 404], [238, 404], [150, 392], [248, 390]].map(([x, y], i) => (
            <path key={i} d={`M ${x} ${y} q ${i % 2 ? 4 : -4} -6 ${i % 2 ? 8 : -2} -2`} />
          ))}
          <path d="M 134 346 l -3 -8 M 144 342 l -1 -9 M 256 342 l 1 -9 M 266 346 l 3 -8" />
        </g>
      ) : null}
      {/* peştamal: bel rulosu göbeğin altında (göbek sonra çizilir, üstünü örter) */}
      <path d={kumas} fill={zemin} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <clipPath id="pestKlip"><path d={kumas} /></clipPath>
      <g clipPath="url(#pestKlip)">
        {[124, 150, 176, 224, 250, 276].map((x, i) => <path key={i} d={`M ${x} 596 L ${x + (x - 200) * 0.06} 812`} stroke={cizgi} strokeWidth={i % 3 === 1 ? 10 : 5} opacity={0.85} />)}
        {[640, 700, 760].map((y) => <path key={y} d={`M 96 ${y} Q 200 ${y + 14} 304 ${y}`} stroke={cizgi} strokeWidth={3} opacity={0.5} fill="none" />)}
        {/* ıslak kumaş: koyulaşma + kıvrım gölgeleri */}
        <path d="M 96 590 H 310 V 640 Q 200 660 96 640 Z" fill="#000" opacity={0.18} />
        <path d="M 160 630 Q 150 700 168 792 M 232 640 Q 244 710 236 794" stroke="#000" strokeWidth={7} opacity={0.14} fill="none" />
      </g>
      {/* bel rulosu + yan bindirme (sıkıştırılmış uç) */}
      <path d="M 110 598 Q 200 616 290 598 L 291 616 Q 200 634 109 616 Z" fill={zemin} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 116 606 Q 200 622 284 606" stroke={cizgi} strokeWidth={3} fill="none" opacity={0.7} />
      <path d="M 246 612 Q 258 700 266 798" stroke={OUT} strokeWidth={3} fill="none" opacity={0.55} />
      <path d="M 238 606 q 12 10 22 4 q -4 14 -16 14 Z" fill={zemin} stroke={OUT} strokeWidth={2.5} />
      {/* saçak */}
      <g stroke={cizgi} strokeWidth={3} strokeLinecap="round" opacity={0.9}>
        {new Array(17).fill(0).map((_, i) => { const x = 108 + i * 11.5; const y = 792 + 9 * Math.sin(((x - 102) / 196) * Math.PI); return <path key={i} d={`M ${x} ${y} l ${i % 2 ? 1 : -1} 12`} />; })}
      </g>
    </g>
  );
};

/** göbek kılı (göbek deliğinden yukarı çizgi) + ıslak ten parlaması; Gobek içinden çağrılır */
export const GobekKil: React.FC<{ look: Look; g: number }> = ({ look, g }) => (
  <g>
    {look.kil ? (
      <g stroke={look.hair.color} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.55}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M ${200 + (i % 2 ? 3 : -3)} ${634 - i * 18} l ${i % 2 ? 3 : -3} -7`} />)}
        <path d="M 176 520 q -3 -6 2 -9 M 224 522 q 3 -6 -2 -9 M 160 560 q -3 -6 2 -9 M 240 566 q 3 -6 -2 -9" />
      </g>
    ) : null}
    <path d="M 196 646 q 4 6 8 0" stroke={OUT} strokeWidth={3} fill="none" strokeLinecap="round" />
    {look.islakTen ? (
      <g fill="#ffffff">
        <ellipse cx={156 - 6 * g} cy={520} rx={10} ry={30} opacity={0.32} transform={`rotate(16 ${156 - 6 * g} 520)`} />
        <ellipse cx={238} cy={398} rx={14} ry={6} opacity={0.28} />
        <ellipse cx={150} cy={360} rx={12} ry={5} opacity={0.3} />
        <circle cx={214} cy={560} r={3} opacity={0.6} />
        <circle cx={176} cy={600} r={2.5} opacity={0.55} />
      </g>
    ) : null}
  </g>
);

export const CeketDesen: React.FC<{ look: Look }> = ({ look }) => {
  const o = look.outfit;
  return (
    <g clipPath="url(#ceketDesenK)">
      <clipPath id="ceketDesenK"><path d={GOVDE} /></clipPath>
      {look.desen === "kareli" ? (
        <g>
          {new Array(9).fill(0).map((_, i) => <path key={`v${i}`} d={`M ${116 + i * 22} 330 V 650`} stroke={o.accent ?? "#d8c8a0"} strokeWidth={i % 2 ? 2.5 : 5} opacity={0.42} />)}
          {new Array(15).fill(0).map((_, i) => <path key={`h${i}`} d={`M 100 ${344 + i * 22} H 300`} stroke={o.accent ?? "#d8c8a0"} strokeWidth={i % 2 ? 2.5 : 5} opacity={0.36} />)}
        </g>
      ) : (
        new Array(26).fill(0).map((_, i) => <path key={i} d={`M ${114 + i * 7} 330 V 650`} stroke={o.topShade} strokeWidth={2.5} opacity={0.45} />)
      )}
    </g>
  );
};

export const Sapka: React.FC<{ look: Look; dx: number }> = ({ look, dx }) => {
  const s = look.sapka;
  if (!s) return null;
  return (
    <g transform={`translate(${dx * 0.8} 0)`}>
      <path d="M 134 112 Q 132 58 168 50 Q 200 62 232 50 Q 268 58 266 112 Z" fill={s.renk} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M 170 54 Q 200 72 230 54" stroke="#000" strokeWidth={3} opacity={0.3} fill="none" />
      <path d="M 135 94 Q 200 104 265 94 L 266 112 Q 200 122 134 112 Z" fill={s.bant ?? "#2a2420"} />
      <path d="M 82 120 Q 200 96 318 120 Q 300 136 200 134 Q 100 136 82 120 Z" fill={s.renk} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M 150 64 Q 144 84 146 100" stroke="#ffffff" strokeWidth={4} opacity={0.18} fill="none" />
    </g>
  );
};
