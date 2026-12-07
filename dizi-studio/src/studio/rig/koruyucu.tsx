import React from "react";
import { OUT } from "./face";
import type { Look, Pose } from "./types";

/* =====================================================================================
 * KORUYUCU TULUM + BAŞLIK (7/24 B15, genel karakter tipi; bölümden bağımsız).
 * Look.koruyucu {renk, golge, bant, vizor?, filtre?} + outfit.type "koruyucu" ile açılır. Logo, yazı, numara YOK.
 *  - Başlık: kapüşon başı ve boynu tamamen sarar, omuzlara biner; yüz yerine koyu, hafif yansıtıcı vizör (lastik conta);
 *    yanda TEK yuvarlak filtre (filtre: 1 sağ / -1 sol). Vizörde tavan ışıklarının dikdörtgen yansımaları.
 *  - Canlılık (Pose): maskeBugu 0..1 (vizörün alt iç kenarında nefes buğusu), vizorYansima 0..1 + vizorKisi
 *    (karşıdaki kişinin küçük, eğri yansıması), sirt (arkadan görünüş: yüz olmadığı için sırt çizilebilir).
 *  - Gövde: önde fermuar kapağı gri bantla kapalı, omuz dikişleri bantlı, bol kumaş kırışıkları; sırtta dikey dikiş + omuz bandı.
 *  - Bacak: dizde kırışık, bilekte bant, siyah lastik çizme konçu. Bilek bandı BilekEk'te (dugme.tsx).
 * Koordinatlar Character.tsx ile aynı: 400×1000 gövde, baş 112..288 × 90..312. dx: baş dönüşü.
 * ===================================================================================== */

const SW = 4;

export const KoruyucuBas: React.FC<{ look: Look; dx: number; uid: string; pose: Pose }> = ({ look, dx, uid, pose }) => {
  const k = look.koruyucu;
  if (!k) return null;
  const sx = dx * 0.4;
  const f = k.filtre ?? 1;
  const sirt = !!pose.sirt;
  // kapüşon: başı geniş sarar, omuzlara dökülür (alt kenar omuz hattında yelpaze)
  const kap = `M ${200 + sx} 48 C ${306 + sx} 48 ${330 + sx} 124 ${328 + sx} 204 C ${327 + sx} 262 ${318 + sx} 300 ${300 + sx * 0.5} 330
    Q 318 352 312 366 Q 200 384 88 366 Q 82 352 ${100 + sx * 0.5} 330 C ${82 + sx} 300 ${73 + sx} 262 ${72 + sx} 204 C ${70 + sx} 124 ${94 + sx} 48 ${200 + sx} 48 Z`;
  const viz = `M ${128 + dx} 152 C ${130 + dx} 124 ${166 + dx} 116 ${200 + dx} 116 C ${234 + dx} 116 ${270 + dx} 124 ${272 + dx} 152
    L ${275 + dx} 250 C ${275 + dx} 286 ${244 + dx} 302 ${200 + dx} 302 C ${156 + dx} 302 ${125 + dx} 286 ${125 + dx} 250 Z`;
  const fx = 200 + f * 76 + dx * 1.15, fy = 286;
  const filtreArkada = sirt || f * dx < -14;   // filtre karşı yana dönmüşse kapüşonun arkasında kalır, kenardan taşar
  const Filtre = () => (
    <g>
      <ellipse cx={fx - f * 10} cy={fy - 4} rx={22} ry={26} fill="#24272b" stroke={OUT} strokeWidth={3} />
      <circle cx={fx} cy={fy} r={31} fill="#2c3035" stroke={OUT} strokeWidth={SW} />
      <circle cx={fx} cy={fy} r={24} fill="#383c42" stroke="#1a1c1f" strokeWidth={2.5} />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={fx + 13 * Math.cos(i * 1.047)} cy={fy + 13 * Math.sin(i * 1.047)} r={3} fill="#15171a" />)}
      <circle cx={fx} cy={fy} r={4} fill="#15171a" />
      <path d={`M ${fx - 22} ${fy - 14} A 26 26 0 0 1 ${fx + 6} ${fy - 25}`} stroke="#ffffff" strokeWidth={3} opacity={0.22} fill="none" strokeLinecap="round" />
    </g>
  );
  const bug = Math.max(0, Math.min(1, pose.maskeBugu ?? 0));
  const yan = Math.max(0, Math.min(1, pose.vizorYansima ?? 0));
  const ki = pose.vizorKisi;
  return (
    <g>
      <defs>
        <clipPath id={`kv-${uid}`}><path d={viz} /></clipPath>
        <linearGradient id={`kvg-${uid}`} x1="0" y1="116" x2="0" y2="302" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={k.vizor ?? "#15191d"} />
          <stop offset="0.55" stopColor="#1d2227" />
          <stop offset="1" stopColor="#2a3036" />
        </linearGradient>
        <radialGradient id={`kb-${uid}`} cx={200 + dx} cy={300} r={120} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e8ecee" stopOpacity={0.62} />
          <stop offset="0.55" stopColor="#d8dde0" stopOpacity={0.3} />
          <stop offset="1" stopColor="#d8dde0" stopOpacity={0} />
        </radialGradient>
      </defs>
      {filtreArkada ? <g transform={`translate(${f * (sirt ? 8 : 18)} 0)`}><Filtre /></g> : null}
      <path d={kap} fill={k.renk} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      {/* kapüşonun hacmi: yanlarda gölge, tepede parlama, kumaş kırışıkları */}
      <path d={`M ${290 + sx} 80 C ${338 + sx} 150 ${330 + sx} 290 ${296 + sx * 0.5} 334 Q 318 352 312 366 L 340 366 L 340 60 Z`} fill={k.golge} opacity={0.55} />
      <path d={`M ${104 + sx} 120 C ${84 + sx} 180 ${86 + sx} 270 ${110 + sx * 0.5} 330`} stroke={k.golge} strokeWidth={10} opacity={0.35} fill="none" strokeLinecap="round" />
      <ellipse cx={156 + sx} cy={84} rx={40} ry={16} fill="#ffffff" opacity={0.2} transform={`rotate(-24 ${156 + sx} 84)`} />
      <path d={`M ${116 + sx * 0.6} 330 Q 150 346 170 358 M ${284 + sx * 0.6} 330 Q 250 346 230 358`} stroke={k.golge} strokeWidth={4} opacity={0.6} fill="none" strokeLinecap="round" />
      {sirt ? (
        <g>
          {/* sırt: tepeden omza dikey dikiş bandı, ensede büzgü */}
          <path d={`M ${200 + sx} 50 Q ${204 + sx} 200 200 372`} stroke={k.bant} strokeWidth={14} fill="none" opacity={0.95} />
          <path d={`M ${200 + sx} 50 Q ${204 + sx} 200 200 372`} stroke={OUT} strokeWidth={1.5} fill="none" opacity={0.35} strokeDasharray="2 10" />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${146 + i * 22 + sx * 0.5} 300 q 3 14 0 26`} stroke={k.golge} strokeWidth={3} opacity={0.6} fill="none" />)}
        </g>
      ) : (
        <g>
          {/* vizör: koyu cam, tavan floresanlarının dikdörtgen yansımaları, alt iç kenarda nefes buğusu */}
          <path d={viz} fill={`url(#kvg-${uid})`} />
          <g clipPath={`url(#kv-${uid})`}>
            <path d={`M ${150 + dx * 1.3} 124 L ${196 + dx * 1.3} 120 L ${186 + dx * 1.3} 150 L ${142 + dx * 1.3} 156 Z`} fill="#fff4d2" opacity={0.36} />
            <path d={`M ${214 + dx * 1.3} 119 L ${252 + dx * 1.3} 122 L ${246 + dx * 1.3} 146 L ${208 + dx * 1.3} 144 Z`} fill="#fff4d2" opacity={0.26} />
            <path d={`M ${124 + dx} 200 C ${170 + dx} 186 ${230 + dx} 186 ${278 + dx} 200`} stroke="#ffffff" strokeWidth={3} opacity={0.12} fill="none" />
            {yan > 0.01 && ki ? (
              // karşıdaki kişinin yansıması: küçük, balık gözü gibi eğri (yanlara doğru genişler), soluk
              <g opacity={0.6 * yan} transform={`translate(${200 + dx * 1.2 + (ki.x ?? 0)} 236) scale(1 0.86)`}>
                <path d="M -15 -8 Q -24 10 -21 34 L 21 34 Q 24 10 15 -8 Z" fill={ki.ust} />
                <path d="M -21 34 L -25 50 L 25 50 L 21 34 Z" fill={ki.alt} />
                <ellipse cx={0} cy={-22} rx={11} ry={13} fill={ki.ten} />
                <path d="M -13 -20 Q -15 -40 0 -38 Q 15 -40 13 -20 Q 16 0 18 12 L 10 6 Q 12 -14 9 -26 Q 0 -30 -9 -26 Q -12 -14 -10 6 L -18 12 Q -16 0 -13 -20 Z" fill={ki.sac} />
              </g>
            ) : null}
            {bug > 0.01 ? <path d={`M ${120 + dx} 236 Q ${200 + dx} ${300 - 120 * bug} ${280 + dx} 236 L ${280 + dx} 310 L ${120 + dx} 310 Z`} fill={`url(#kb-${uid})`} opacity={0.35 + 0.65 * bug} /> : null}
          </g>
          {/* lastik conta + kapüşon kenarındaki bant */}
          <path d={viz} fill="none" stroke="#1c1e21" strokeWidth={11} />
          <path d={viz} fill="none" stroke={OUT} strokeWidth={3} />
          <path d={`M ${116 + dx} 160 C ${112 + dx} 210 ${114 + dx} 262 ${134 + dx} 298`} stroke={k.bant} strokeWidth={8} fill="none" opacity={0.9} />
          <path d={`M ${284 + dx} 160 C ${288 + dx} 210 ${286 + dx} 262 ${266 + dx} 298`} stroke={k.bant} strokeWidth={8} fill="none" opacity={0.9} />
          {!filtreArkada ? <Filtre /> : null}
        </g>
      )}
    </g>
  );
};

/** gövde üstü ayrıntılar (Torso yolundan sonra): bantlı dikişler + bol kumaş kırışıkları */
export const KoruyucuGovde: React.FC<{ look: Look; sirt?: boolean }> = ({ look, sirt }) => {
  if (look.outfit.type !== "koruyucu" || !look.koruyucu) return null;
  const k = look.koruyucu;
  return (
    <g>
      {sirt ? (
        <g>
          <path d="M 200 352 V 612" stroke={k.bant} strokeWidth={14} />
          <path d="M 132 404 Q 200 396 268 404" stroke={k.bant} strokeWidth={12} fill="none" />
        </g>
      ) : (
        <g>
          {/* fermuar kapağı: gri bantla kapatılmış (dikiş yerleri bantlı); kapak kenarının gölgesi */}
          <path d="M 204 352 V 614" stroke={k.golge} strokeWidth={6} opacity={0.6} />
          <path d="M 198 350 V 612" stroke={k.bant} strokeWidth={15} />
          <path d="M 198 350 V 612" stroke="#ffffff" strokeWidth={2} opacity={0.25} strokeDasharray="14 9" />
        </g>
      )}
      {/* omuz dikişleri (bantlı) */}
      <path d="M 166 352 L 120 372 M 234 352 L 280 372" stroke={k.bant} strokeWidth={11} strokeLinecap="round" />
      {/* bol kumaş: koltuk altı ve bel kırışıkları, kumaşın yumuşak hacmi */}
      <path d="M 128 430 q 22 18 18 52 M 272 430 q -22 18 -18 52" stroke={k.golge} strokeWidth={5} opacity={0.55} fill="none" strokeLinecap="round" />
      <path d="M 140 560 q 26 -10 44 6 M 260 560 q -26 -10 -44 6 M 150 590 q 20 -6 34 4 M 250 590 q -20 -6 -34 4" stroke={k.golge} strokeWidth={4} opacity={0.5} fill="none" strokeLinecap="round" />
      <path d="M 150 380 Q 140 470 150 540" stroke="#ffffff" strokeWidth={7} opacity={0.14} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** bacak (side ±1, Character bacak grubunun yerel koordinatı): dizde kırışık, siyah çizme konçu, bilekte bant */
export const KoruyucuBacak: React.FC<{ look: Look; side: number }> = ({ look, side }) => {
  if (look.outfit.type !== "koruyucu" || !look.koruyucu) return null;
  const k = look.koruyucu;
  const x0 = side < 0 ? 146 : 204, x1 = side < 0 ? 196 : 256;
  const m = (x0 + x1) / 2;
  return (
    <g>
      <path d={`M ${x0 + 6} 760 q ${(x1 - x0) / 2 - 6} 12 ${x1 - x0 - 12} 0 M ${x0 + 8} 784 q ${(x1 - x0) / 2 - 8} 10 ${x1 - x0 - 16} 0`} stroke={k.golge} strokeWidth={4} opacity={0.55} fill="none" strokeLinecap="round" />
      <path d={`M ${x0 - 2} 896 L ${x1 + 2} 896 L ${x1 + 2} 950 L ${x0 - 2} 950 Z`} fill={look.outfit.shoes} stroke={OUT} strokeWidth={3} />
      <path d={`M ${x0 - 3} 880 L ${x1 + 3} 880 L ${x1 + 3} 900 L ${x0 - 3} 900 Z`} fill={k.bant} stroke={OUT} strokeWidth={2.5} />
      <path d={`M ${m - 14} 912 v 30`} stroke="#ffffff" strokeWidth={3} opacity={0.12} />
    </g>
  );
};
