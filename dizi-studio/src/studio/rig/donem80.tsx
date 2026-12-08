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

/* ---------------------------------------------------------------- SIRT (arkadan görünüş, GENEL)
 * pose.sirt (koruyucu olmayan her karakter): yüz ve gövde önü örtülür; başın arkası (saç tipine göre), ense, sırt (kürek kemikleri,
 * omurga; peştamalda çıplak sırt + bel rulosu, göbek yanlardan taşar), giyimlide düz sırt + orta dikiş. Karakter3D kamera gövdenin
 * arkasına geçince (açı > ~110°) otomatik açar. */
export const SirtBas: React.FC<{ look: Look; skin: string }> = ({ look, skin }) => {
  const st = look.hair.style, hc = look.hair.color, hs = look.hair.shade;
  const uzun = ["longWavy", "longStraight", "braids", "perma", "kabarik", "curly", "ponytail", "bun", "hijab"].includes(st);
  return (
    <g>
      <rect x={168} y={290} width={64} height={60} fill={skin} stroke={OUT} strokeWidth={SW} />
      <ellipse cx={110} cy={212} rx={14} ry={22} fill={skin} stroke={OUT} strokeWidth={SW} />
      <ellipse cx={290} cy={212} rx={14} ry={22} fill={skin} stroke={OUT} strokeWidth={SW} />
      <ellipse cx={200} cy={200} rx={88} ry={108} fill={skin} stroke={OUT} strokeWidth={SW} />
      {/* arkadan çene/sakal/bıyık görünmez: alt yüz bölgesi ense teniyle örtülür (sakal hilali sızmasın) */}
      <path d="M 108 220 Q 112 330 200 336 Q 288 330 292 220 Z" fill={skin} />
      {/* ense: başın alt çizgisi çene gibi okunmasın; kafatası boyna geniş bir enseyle iner (B16 P1 inceleme) */}
      <path d="M 128 250 Q 150 300 160 352 L 240 352 Q 250 300 272 250 Z" fill={skin} />
      <path d="M 132 262 Q 152 304 160 352 M 268 262 Q 248 304 240 352" stroke={OUT} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <path d="M 186 300 Q 200 306 214 300" stroke="#00000022" strokeWidth={4} fill="none" />
      {st === "bald" ? <ellipse cx={176} cy={150} rx={30} ry={18} fill="#ffffff" opacity={0.22} /> : null}
      {st === "balding" && !look.sapka ? (
        <g>
          {/* kel: arkadan kulaktan kulağa YATAY saç bandı (gülümseme hilali değil; o arkadan bakınca sakallı yüz gibi okunuyordu) */}
          <path d="M 112 176 Q 200 196 288 176 L 290 232 Q 200 256 110 232 Z" fill={hc} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <g stroke={hs} strokeWidth={3} opacity={0.5}>
            {[130, 152, 174, 196, 218, 240, 262].map((x) => <path key={x} d={`M ${x} ${188 + Math.abs(x - 200) * -0.05} l 2 30`} />)}
          </g>
          <ellipse cx={186} cy={140} rx={34} ry={20} fill="#ffffff" opacity={0.2} />
        </g>
      ) : null}
      {/* şapkalı kel/seyrek: şapka tepeyi örter, arkada brimin altından enseye kadar saç görünür (bant tek başına göz bağı gibi duruyordu) */}
      {(st !== "bald" && st !== "balding" && !uzun) || (st === "balding" && look.sapka) ? (
        <g>
          {/* şapkalıda saç enseye kadar inmez: kulak altı hizasında biter, altında ense teni (tüm baş beyaz bere gibi okunuyordu) */}
          <path d={look.sapka ? "M 112 196 Q 104 92 200 90 Q 296 92 288 196 Q 290 228 268 240 Q 200 252 132 240 Q 110 228 112 196 Z"
            : "M 112 196 Q 104 92 200 90 Q 296 92 288 196 Q 286 262 236 286 Q 200 276 164 286 Q 114 262 112 196 Z"} fill={hc} stroke={OUT} strokeWidth={SW} />
          <path d="M 150 120 Q 200 104 250 120" stroke={hs} strokeWidth={5} fill="none" opacity={0.6} />
          {/* arkadan saç dokusu: ense kesimine inen tel çizgileri (açık/beyaz saç ten gibi okunmasın) */}
          <g stroke={hs} strokeWidth={4} fill="none" opacity={0.9} strokeLinecap="round">
            {[128, 150, 172, 194, 216, 238, 260].map((x, n) => <path key={x} d={`M ${x + (x - 200) * 0.1} ${150 + (n % 2) * 14} Q ${x} ${look.sapka ? 205 : 215} ${x + (200 - x) * 0.12} ${(look.sapka ? 238 : 268) - Math.abs(x - 200) * 0.2}`} />)}
          </g>
          <path d="M 120 236 Q 200 300 280 236" stroke={OUT} strokeWidth={3} fill="none" opacity={0.25} />
        </g>
      ) : null}
      {uzun ? (
        <g>
          {st === "bun" ? <circle cx={200} cy={118} r={44} fill={hc} stroke={OUT} strokeWidth={SW} /> : null}
          <path d={st === "bun" || st === "ponytail" ? "M 110 200 Q 104 92 200 88 Q 296 92 290 200 Q 284 280 230 300 Q 200 292 170 300 Q 116 280 110 200 Z"
            : "M 108 200 Q 100 86 200 84 Q 300 86 292 200 Q 304 330 322 450 Q 262 478 200 470 Q 138 478 78 450 Q 96 330 108 200 Z"} fill={hc} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {st === "ponytail" ? <path d="M 186 230 Q 170 330 196 420 Q 214 330 214 230 Z" fill={hc} stroke={OUT} strokeWidth={3} /> : null}
          <g stroke={hs} strokeWidth={4} fill="none" opacity={0.55}>
            <path d="M 150 120 Q 132 260 120 430 M 200 100 Q 196 280 200 460 M 250 120 Q 268 260 282 430" />
          </g>
        </g>
      ) : null}
      {look.sapka ? <Sapka look={look} dx={0} /> : null}
    </g>
  );
};

export const SirtGovde: React.FC<{ look: Look; skin: string }> = ({ look, skin }) => {
  const o = look.outfit, sh = look.skinShade;
  const ciplak = o.type === "pestamal" || o.type === "atlet" || o.type === "badi" || o.type === "crop";
  const g = look.gobek ?? 0, w = 16 * g, d = 20 * g;
  return (
    <g>
      <path d={GOVDE} fill={ciplak ? skin : o.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      {g > 0 ? <path d={`M 122 466 C ${104 - w} 512 ${100 - w} 592 142 ${630 + d * 0.3} Q 200 ${650 + d * 0.4} 258 ${630 + d * 0.3} C ${300 + w} 592 ${296 + w} 512 278 466 Z`} fill={ciplak ? skin : o.top} stroke={OUT} strokeWidth={SW} /> : null}
      {g > 0 ? <path d={`M 126 476 Q 200 500 274 476`} fill="none" /> : null}
      {ciplak ? (
        <g stroke={sh} fill="none" strokeLinecap="round">
          <path d="M 200 350 Q 196 470 200 600" strokeWidth={4} opacity={0.6} />
          <path d="M 146 380 Q 160 440 186 432 M 254 380 Q 240 440 214 432" strokeWidth={4} opacity={0.55} />
          {g > 0 ? <path d={`M ${116 - w * 0.6} 560 Q 136 580 150 566 M ${284 + w * 0.6} 560 Q 264 580 250 566`} strokeWidth={4} opacity={0.6} /> : null}
          {look.kil ? <path d="M 140 360 l -2 -7 M 150 356 l -1 -7 M 250 356 l 1 -7 M 260 360 l 2 -7" stroke={look.hair.color} strokeWidth={2.2} opacity={0.6} /> : null}
          {look.islakTen ? <path d="M 160 400 Q 170 470 166 540" stroke="#ffffff" strokeWidth={6} opacity={0.22} /> : null}
        </g>
      ) : (
        <path d="M 200 344 V 626" stroke={o.topShade} strokeWidth={4} opacity={0.6} />
      )}
      {o.type === "crop" ? <path d="M 132 340 Q 200 322 268 340 Q 290 372 280 462 Q 200 478 120 462 Q 110 372 132 340 Z" fill={o.top} stroke={OUT} strokeWidth={SW} /> : null}
      {o.type === "crop" && (o as { alt?: string }).alt !== "sort" ? <path d="M 148 522 Q 200 532 252 522 Q 288 590 300 690 Q 200 712 100 690 Q 112 590 148 522 Z" fill={o.bottom ?? "#1e1c24"} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" /> : null}
      {o.type === "pestamal" ? (
        <g>
          <path d="M 112 600 Q 200 616 288 600 L 298 792 Q 200 810 102 792 Z" fill={o.bottom ?? "#c8433a"} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {[124, 150, 176, 224, 250, 276].map((x, i) => <path key={i} d={`M ${x} 604 L ${x + (x - 200) * 0.06} 800`} stroke={o.accent ?? "#f2ece0"} strokeWidth={i % 3 === 1 ? 10 : 5} opacity={0.85} />)}
          <path d="M 110 598 Q 200 616 290 598 L 291 616 Q 200 634 109 616 Z" fill={o.bottom ?? "#c8433a"} stroke={OUT} strokeWidth={3} />
          <path d="M 96 590 H 310 V 640 Q 200 660 96 640 Z" fill="#000" opacity={0.15} />
        </g>
      ) : null}
    </g>
  );
};
