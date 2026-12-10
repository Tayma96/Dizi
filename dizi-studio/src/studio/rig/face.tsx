import React from "react";
import type { Emotion, Look, Viseme } from "./types";

export const OUT = "#2b1d1a";

export type FaceParams = {
  /** brow inner raise (+ up), outer raise */
  browInner: number;
  browOuter: number;
  /** extra brow vertical lift */
  browLift: number;
  /** eye openness 0..1.3 */
  eyeOpen: number;
  /** happy closed-arc eyes */
  eyeSmile: boolean;
  pupil: number;
  /** resting mouth */
  mouth: "line" | "smile" | "grin" | "frown" | "open" | "o" | "smirk" | "tight" | "wavy" | "flat" | "isir" | "korku" | "korkuKapali";
  blush: number;
  /** B17 P2 (GENEL, gerçek korku): üst kapak kalkar, irisin ÜSTÜNDE göz akı görünür 0..1 */
  sklera?: number;
  /** kaşlar düzleşir (kemer kalkar) 0..1: korkuda kaş düz ve yukarıda, üzgün kemer değil */
  kasDuz?: number;
  /** kaşların iç uçları burna doğru toplanır (px, rig birimi) */
  kasIc?: number;
  /** alında yatay kırışıklar + kaş arasında dikey çizgi 0..1 */
  alin?: number;
  /** boyun gerginliği (platysma kirişleri) + omuz kalkması 0..1 */
  gergin?: number;
};
/** iki yüz parametresini karıştır (duygu geçişi; ağız şekli yarı yolda değişir) */
export const yuzKaristir = (a: FaceParams, b: FaceParams, k: number): FaceParams => {
  if (k >= 1) return b;
  if (k <= 0) return a;
  const L = (x: number | undefined, y: number | undefined) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k;
  return { browInner: L(a.browInner, b.browInner), browOuter: L(a.browOuter, b.browOuter), browLift: L(a.browLift, b.browLift), eyeOpen: L(a.eyeOpen, b.eyeOpen),
    eyeSmile: k < 0.5 ? a.eyeSmile : b.eyeSmile, pupil: L(a.pupil, b.pupil), mouth: k < 0.5 ? a.mouth : b.mouth, blush: L(a.blush, b.blush),
    sklera: L(a.sklera, b.sklera), kasDuz: L(a.kasDuz, b.kasDuz), kasIc: L(a.kasIc, b.kasIc), alin: L(a.alin, b.alin), gergin: L(a.gergin, b.gergin) };
};

export const EMOTION_FACE: Record<Emotion, FaceParams> = {
  aci: { browInner: 18, browOuter: -6, browLift: 6, eyeOpen: 0.3, eyeSmile: false, pupil: 0.9, mouth: "frown", blush: 0.1 },
  /** baygın: gevşek yüz, düz ağız, hafif acı izi; gülümseme yok */
  baygin: { browInner: 5, browOuter: -3, browLift: 3, eyeOpen: 0.5, eyeSmile: false, pupil: 1, mouth: "flat", blush: 0 },
  notr: { browInner: 0, browOuter: 0, browLift: 0, eyeOpen: 1, eyeSmile: false, pupil: 1, mouth: "line", blush: 0.4 },
  mutlu: { browInner: 3, browOuter: 3, browLift: -3, eyeOpen: 0.95, eyeSmile: false, pupil: 1.05, mouth: "smile", blush: 0.6 },
  gulen: { browInner: 5, browOuter: 4, browLift: -6, eyeOpen: 1, eyeSmile: true, pupil: 1, mouth: "grin", blush: 0.8 },
  uzgun: { browInner: 12, browOuter: -6, browLift: -2, eyeOpen: 0.64, eyeSmile: false, pupil: 1, mouth: "frown", blush: 0.5 },
  agliyor: { browInner: 16, browOuter: -8, browLift: -4, eyeOpen: 0.6, eyeSmile: false, pupil: 1, mouth: "wavy", blush: 0.9 },
  ofkeli: { browInner: -14, browOuter: 6, browLift: 6, eyeOpen: 0.58, eyeSmile: false, pupil: 0.85, mouth: "tight", blush: 0.7 },
  korkmus: { browInner: 16, browOuter: 2, browLift: -10, eyeOpen: 1.08, eyeSmile: false, pupil: 0.6, mouth: "frown", blush: 0 },
  saskin: { browInner: 10, browOuter: 10, browLift: -10, eyeOpen: 1.0, eyeSmile: false, pupil: 0.9, mouth: "line", blush: 0.4 },
  agizAcik: { browInner: 4, browOuter: 0, browLift: -2, eyeOpen: 0.9, eyeSmile: false, pupil: 1, mouth: "open", blush: 0.2 },
  dehset: { browInner: 20, browOuter: 16, browLift: -18, eyeOpen: 1.18, eyeSmile: false, pupil: 0.42, mouth: "open", blush: 0 },
  sok: { browInner: 12, browOuter: 12, browLift: -12, eyeOpen: 1.05, eyeSmile: false, pupil: 0.55, mouth: "flat", blush: 0 },
  supheli: { browInner: -6, browOuter: 4, browLift: 2, eyeOpen: 0.5, eyeSmile: false, pupil: 1, mouth: "flat", blush: 0.3 },
  utangac: { browInner: 6, browOuter: 0, browLift: -2, eyeOpen: 0.8, eyeSmile: false, pupil: 1.1, mouth: "smile", blush: 1.3 },
  alayci: { browInner: -2, browOuter: 6, browLift: 0, eyeOpen: 0.72, eyeSmile: false, pupil: 1, mouth: "smirk", blush: 0.3 },
  dusunceli: { browInner: 6, browOuter: -2, browLift: -2, eyeOpen: 0.7, eyeSmile: false, pupil: 1, mouth: "flat", blush: 0.3 },
  yorgun: { browInner: 4, browOuter: -4, browLift: 2, eyeOpen: 0.55, eyeSmile: false, pupil: 1, mouth: "line", blush: 0.2 },
  soguk: { browInner: -4, browOuter: 0, browLift: 2, eyeOpen: 0.6, eyeSmile: false, pupil: 0.9, mouth: "flat", blush: 0.1 },
  kararli: { browInner: -8, browOuter: 2, browLift: 3, eyeOpen: 0.68, eyeSmile: false, pupil: 1, mouth: "tight", blush: 0.4 },
  sahteGulus: { browInner: 2, browOuter: 3, browLift: -3, eyeOpen: 1.04, eyeSmile: false, pupil: 0.72, mouth: "grin", blush: 0 },
  zorGulumse: { browInner: 17, browOuter: 4, browLift: -9, eyeOpen: 1.12, eyeSmile: false, pupil: 0.55, mouth: "grin", blush: 0.1 },
  mahcup: { browInner: 19, browOuter: -7, browLift: -5, eyeOpen: 0.92, eyeSmile: false, pupil: 1.05, mouth: "isir", blush: 1.25 },
  /** B17 P2 (GENEL): GERÇEK korku (üzgün değil): kaşlar YUKARI, düz ve iç uçları toplanmış; göz akı irisin üstünde; dudaklar kapalı ama yana gergin */
  korkuGercek: { browInner: 12, browOuter: 4, browLift: -5, eyeOpen: 1.1, eyeSmile: false, pupil: 0.72, mouth: "korkuKapali", blush: 0, sklera: 0.35, kasDuz: 0.55, kasIc: 3, alin: 0.4, gergin: 0.3 },
  /** B17 P2 (GENEL): GERÇEK dehşet (donmuş, çığlık değil): kaşlar en yukarıda ve ortada birleşik, kapaklar sonuna kadar açık,
   *  göz akı irisin üstünde, göz bebekleri iğne ucu; ağız yarı açık, dudaklar yana çekik ve gergin; boyun kirişleri, omuzlar kalkık */
  dehsetGercek: { browInner: 16, browOuter: 6, browLift: -7, eyeOpen: 1.2, eyeSmile: false, pupil: 0.55, mouth: "korku", blush: 0, sklera: 0.7, kasDuz: 0.7, kasIc: 4.5, alin: 0.7, gergin: 0.7 },
  igrenmis: { browInner: -8, browOuter: -2, browLift: 4, eyeOpen: 0.55, eyeSmile: false, pupil: 1, mouth: "wavy", blush: 0.3 },
};

export const Eye: React.FC<{
  cx: number;
  cy: number;
  look: Look;
  lookX: number;
  lookY: number;
  open: number;
  smile: boolean;
  pupil: number;
  flip?: boolean;
  squeeze?: number;
  uid: string;
  /** anime şok gözü 0..1: göz akı büyür, iris/bebek nokta olur, parlama söner */
  sok?: number;
  /** 7/24 B8: anime âşık parıltısı 0..1: iri iris, büyük bebek, iki büyük parlama + yıldızcık */
  parilti?: number;
  /** 7/24 B9: boş bakış 0..1 (büyülenmiş): iris grileşir, bebek iğne ucu, parlama söner, kapak ağırlaşır */
  bos?: number;
  /** 7/24 B10: hayalet gözü 0..1: 0-0.5 bebek büyüyüp irisi yutar; 0.5-1 siyah göz akına kenarlardan mürekkep gibi sızar; sonda parlama söner */
  kara?: number;
  /** B17 P2: gerçek korku 0..1: üst kapak kalkar (irisin üstünde göz akı), iris biraz küçülür, alt kapak gerilir */
  sklera?: number;
}> = ({ cx, cy, look, lookX: lookX0, lookY: lookY0, open: open00, smile, pupil, flip, squeeze = 1, uid, sok = 0, parilti = 0, bos = 0, kara = 0, sklera = 0 }) => {
  const kA = Math.min(1, Math.max(0, kara * 2)), kB = Math.min(1, Math.max(0, kara * 2 - 1));
  const kSon = kara > 0.86 ? Math.min(1, (kara - 0.86) / 0.12) : 0;
  const open0 = open00 * (1 - 0.18 * bos);
  const lookX = lookX0 * (1 - bos), lookY = lookY0 * (1 - bos) + 0.15 * bos;
  // B11: şok gözü açıklığı ÇARPIMSAL (göz kırpma her durumda çalışır: kullanıcı kuralı ~4 sn'de bir)
  const open = sok > 0 ? open0 * (1 + 0.42 * sok) : open0;
  const w = 22 * squeeze * (look.zarif ? 1.1 : 1);
  const h = look.zarif ? 17 : 15;
  const clipId = `eye-${uid}`;
  const s = flip ? -1 : 1;
  const old = look.age === "old";
  if (smile || open <= 0.05) {
    // closed / laughing eye
    const d = smile
      ? `M ${cx - w} ${cy + 4} Q ${cx} ${cy - 16} ${cx + w} ${cy + 4}`
      : `M ${cx - w} ${cy + 1} Q ${cx} ${cy + 4} ${cx + w} ${cy + 1}`;
    return <path d={d} fill="none" stroke={OUT} strokeWidth={5} strokeLinecap="round" />;
  }
  if (look.gozStili === "kd") return <KdGoz cx={cx} cy={cy} look={look} lookX={lookX} lookY={lookY} open={open} pupil={pupil} flip={flip} squeeze={squeeze} uid={uid} />;
  // B17 P2: sklera: kapak irisin üstünden kalkar (göz kırparken de oranlı kapanır: open çarpanı korunur)
  const skK = Math.max(0, Math.min(1, sklera)) * Math.min(1, open / 0.9);
  const top = cy - h * 1.35 * Math.min(1.35, open) * (1 + 0.62 * skK);
  // gözler kısıldıkça alt kapak da yükselir (yanağın gözü itmesi); duyguyu ağız yerine göz taşır
  const bot = cy + h * 1.1 * Math.min(1.2, 0.35 + open * 0.65) * (1 - 0.06 * skK);
  const squint = open < 0.85 ? Math.min(1, (0.85 - open) / 0.4) : 0;
  const shape = `M ${cx - w * s} ${cy} Q ${cx - w * 0.3 * s} ${top} ${cx + w * s} ${cy - 2} Q ${cx + w * 0.2 * s} ${bot} ${cx - w * s} ${cy} Z`;
  const ix = cx + lookX * (10 + 5 * sok) * squeeze;
  const iy = cy + lookY * (8 + 3 * sok);
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={shape} />
        </clipPath>
      </defs>
      <path d={shape} fill="#fdfaf5" />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={ix} cy={iy + 1.5 * skK} r={(11.5 - 7.6 * sok + 2.5 * parilti) * (1 - 0.12 * skK)} fill={look.iris} />
        {bos > 0.01 ? <circle cx={ix} cy={iy} r={11.5 - 7.6 * sok} fill="#9aa0a6" opacity={0.75 * bos} /> : null}
        <circle cx={ix} cy={iy + 1.5 * skK} r={(6 * pupil * (1 - sok) + 2.1 * sok + 1.6 * parilti) * (1 - 0.72 * bos) + kA * 6.5} fill="#120c0a" />
        {kara > 0.01 ? (
          <g>
            {/* göz akına sızan mürekkep: kenarlardan içeri (radyal), damar gibi kollar */}
            <defs>
              <radialGradient id={`${clipId}k`} gradientUnits="userSpaceOnUse" cx={ix} cy={iy} r={w + 8}>
                <stop offset={Math.max(0, 1 - kB * 1.15)} stopColor="#07060a" stopOpacity={0} />
                <stop offset={Math.min(1, Math.max(0.02, 1 - kB * 1.15) + 0.16)} stopColor="#07060a" stopOpacity={0.96} />
                <stop offset="1" stopColor="#07060a" stopOpacity={1} />
              </radialGradient>
            </defs>
            {kB > 0.01 ? <path d={shape} fill={`url(#${clipId}k)`} /> : null}
            {kB > 0.01 ? [0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2 + 0.4, L = (w + 6) * (1 - 0.55 * kB);
              return <path key={i} d={`M ${ix + Math.cos(a) * (w + 6)} ${iy + Math.sin(a) * (h + 6)} Q ${ix + Math.cos(a + 0.3) * L * 0.8} ${iy + Math.sin(a + 0.3) * L * 0.6} ${ix + Math.cos(a) * L * 0.45} ${iy + Math.sin(a) * L * 0.4}`} stroke="#07060a" strokeWidth={2.4 + 2 * kB} fill="none" opacity={Math.min(1, kB * 2.2)} />;
            }) : null}
            {kSon >= 1 ? <path d={shape} fill="#050407" /> : null}
          </g>
        ) : null}
        <circle cx={ix + 4} cy={iy - 4} r={3.2 + 2 * parilti + 1.2 * kA} fill="#fff" opacity={(1 - sok) * (1 - bos) * (1 - kSon)} />
        <circle cx={ix - 4} cy={iy + 4} r={1.4 + 1.4 * parilti} fill="#fff" opacity={0.8 * (1 - sok) * (1 - bos) * (1 - kA)} />
        {parilti > 0.01 ? (
          <g opacity={parilti}>
            {/* irisin alt yarısında pembe ışıltı + yıldızcık (anime âşık gözü) */}
            <path d={`M ${ix - 12} ${iy + 3} A 13 13 0 0 0 ${ix + 12} ${iy + 3} Z`} fill="#ff9ad0" opacity={0.45} />
            <path d={`M ${ix - 3} ${iy - 13} l 2.2 -6.5 l 2.2 6.5 l 6.5 2.2 l -6.5 2.2 l -2.2 6.5 l -2.2 -6.5 l -6.5 -2.2 Z`} fill="#fff" />
            <path d={`M ${ix + 7} ${iy + 6} l 1.2 -3.2 l 1.2 3.2 l 3.2 1.2 l -3.2 1.2 l -1.2 3.2 l -1.2 -3.2 l -3.2 -1.2 Z`} fill="#fff" />
          </g>
        ) : null}
      </g>
      {squint > 0 ? (
        <path d={`M ${cx - w * 0.8 * s} ${cy + 2} Q ${cx} ${bot + 3} ${cx + w * 0.85 * s} ${cy}`} fill="none" stroke={OUT} strokeWidth={2.6} strokeOpacity={0.35 + squint * 0.4} strokeLinecap="round" />
      ) : null}
      {skK > 0.05 ? <path d={`M ${cx - w * 0.85 * s} ${cy - 4} Q ${cx - w * 0.2 * s} ${top - 9} ${cx + w * 0.9 * s} ${cy - 6}`} fill="none" stroke={OUT} strokeWidth={2} strokeOpacity={0.3 * skK} strokeLinecap="round" /> : null}
      {/* upper lid line */}
      <path
        d={`M ${cx - (w + 2) * s} ${cy + 1} Q ${cx - w * 0.3 * s} ${top - 1} ${cx + (w + 2) * s} ${cy - 2}`}
        fill="none"
        stroke={OUT}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      {look.zarif ? (
        <g stroke={OUT} strokeLinecap="round" fill="none">
          {/* kalın üst kapak + ince kanat + uzun kıvrık kirpikler (dış köşeye doğru uzar) */}
          <path d={`M ${cx - (w + 2) * s} ${cy + 1} Q ${cx - w * 0.3 * s} ${top - 1} ${cx + (w + 2) * s} ${cy - 2}`} strokeWidth={6} />
          <path d={`M ${cx - (w + 1) * s} ${cy} q ${-6 * s} -2 ${-10 * s} -7`} strokeWidth={3.6} />
          <path d={`M ${cx - (w - 2) * s} ${cy - 6} q ${-6 * s} -2 ${-9 * s} -10 M ${cx - (w - 9) * s} ${cy - 10} q ${-4 * s} -3 ${-5 * s} -10`} strokeWidth={2.8} />
        </g>
      ) : look.gender === "f" && look.age !== "child" ? (
        <path
          d={`M ${cx - (w + 1) * s} ${cy} l ${-8 * s} -5 M ${cx - (w - 5) * s} ${cy - 8} l ${-7 * s} -7`}
          stroke={OUT}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      ) : null}
      {look.age !== "child" && !look.yakisikli && !look.gozAltiYok ? (
        // göz altı çizgisi: yetişkinlerde hafif, yaşlılarda belirgin (yüze doğallık verir)
        <path
          d={`M ${cx - w * 0.7} ${cy + h * 1.15} Q ${cx} ${cy + h * 1.6} ${cx + w * 0.7} ${cy + h * 1.0}`}
          fill="none"
          stroke={OUT}
          strokeOpacity={old ? 0.35 : 0.18}
          strokeWidth={old ? 2 : 2.2}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
};

export const Brow: React.FC<{
  cx: number;
  cy: number;
  inner: number;
  outer: number;
  lift: number;
  color: string;
  flip?: boolean;
  thick?: number;
  squeeze?: number;
  /** B17 P2: kemer düzleşir 0..1 */
  duz?: number;
  /** B17 P2: iç uç burna doğru (px) */
  ic?: number;
}> = ({ cx, cy, inner, outer, lift, color, flip, thick = 7, squeeze = 1, duz = 0, ic = 0 }) => {
  // inner end is toward the nose (screen center)
  const s = flip ? -1 : 1;
  const xi = cx + (22 * squeeze + ic) * s;
  const xo = cx - 22 * squeeze * s;
  const yi = cy + 3 + lift - inner;
  const yo = cy + 3 + lift - outer;
  const ym = Math.min(yi, yo) - 7 * (1 - 0.75 * duz) + ((yi + yo) / 2 - Math.min(yi, yo)) * 0.6 * duz;
  return (
    <path
      d={`M ${xo} ${yo} Q ${cx} ${ym} ${xi} ${yi}`}
      fill="none"
      stroke={color}
      strokeWidth={thick}
      strokeLinecap="round"
    />
  );
};

/** Mouth: viseme (talking) or resting shape. */
/** B10,5: rujlu dudak katmanı (ağız çiziminin altında): kapalı/dinlenik = dolgun üst (kupid yayı) + alt dudak; açık = halka; "o" = büzülmüş öpücük */
const Dudak: React.FC<{ viseme: Viseme | null; rest: FaceParams["mouth"]; cx: number; cy: number; ruj: number; parlak: number }> = ({ viseme, rest, cx, cy, ruj, parlak }) => {
  const R = "#c8485a";   // doğal gül ruj
  const acik = viseme && viseme !== "X" && viseme !== "M";
  if (rest === "o" && !acik) return (
    <g opacity={ruj}><ellipse cx={cx} cy={cy + 2} rx={13} ry={11} fill={R} /><ellipse cx={cx} cy={cy + 2} rx={5} ry={4} fill="#6a0e1a" /><ellipse cx={cx - 4} cy={cy + 7} rx={4} ry={2} fill="#ffffff" opacity={0.8 * parlak} /></g>
  );
  if (acik) {
    const w = viseme === "O" || viseme === "U" ? 12 : 19, h = viseme === "A" ? 20 : viseme === "O" ? 15 : 10;
    return <ellipse cx={cx} cy={cy + h * 0.45} rx={w + 5} ry={h * 0.6 + 6} fill="none" stroke={R} strokeWidth={7} opacity={ruj} />;
  }
  // B10,5 (kullanıcı: ağır makyaj kötü): yalnız hafif renk; ağız şekli değişmez (ince alt dudak gölgesi + minik parlaklık)
  return (
    <g opacity={ruj}>
      <path d={`M ${cx - 15} ${cy + 3} Q ${cx} ${cy + 10} ${cx + 15} ${cy + 3} Q ${cx} ${cy + 6} ${cx - 15} ${cy + 3} Z`} fill="#e07a86" opacity={0.75} />
      <ellipse cx={cx - 2} cy={cy + 6} rx={4} ry={1.4} fill="#ffffff" opacity={0.6 * parlak} />
    </g>
  );
};
export const Mouth: React.FC<{ viseme: Viseme | null; rest: FaceParams["mouth"]; cx: number; cy: number; amp?: number; scream?: boolean; ruj?: number; parlak?: number; opucuk?: boolean }> = (p) => (
  <g>
    {p.opucuk ? (
      // öpücük: büzülmüş dolgun dudak (koyu ağız açıklığı YOK), ortada ince kıvrım, parlak nokta
      <g>
        <path d={`M ${p.cx - 13} ${p.cy + 1} Q ${p.cx - 12} ${p.cy - 9} ${p.cx} ${p.cy - 7} Q ${p.cx + 12} ${p.cy - 9} ${p.cx + 13} ${p.cy + 1} Q ${p.cx + 11} ${p.cy + 13} ${p.cx} ${p.cy + 13} Q ${p.cx - 11} ${p.cy + 13} ${p.cx - 13} ${p.cy + 1} Z`} fill={(p.ruj ?? 0) > 0.3 ? "#c8485a" : "#d87878"} stroke={OUT} strokeWidth={3} />
        <path d={`M ${p.cx - 7} ${p.cy + 2} Q ${p.cx} ${p.cy + 5} ${p.cx + 7} ${p.cy + 2}`} stroke={OUT} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <ellipse cx={p.cx - 4} cy={p.cy + 8} rx={3.5} ry={1.8} fill="#ffffff" opacity={0.8} />
      </g>
    ) : <>
      {(p.ruj ?? 0) > 0.01 ? <Dudak viseme={p.viseme} rest={p.rest} cx={p.cx} cy={p.cy} ruj={p.ruj ?? 0} parlak={p.parlak ?? 0} /> : null}
      <MouthIc {...p} />
    </>}
  </g>
);
const MouthIc: React.FC<{ viseme: Viseme | null; rest: FaceParams["mouth"]; cx: number; cy: number; amp?: number; scream?: boolean }> = ({
  viseme,
  rest,
  cx,
  cy,
  amp = 1,
  scream,
}) => {
  const lip = "#c4605f";
  const inside = "#5e2324";
  const tongue = "#d9777a";
  const teeth = "#fffaf2";
  if (scream && viseme && viseme !== "X" && viseme !== "M") {
    // çığlık: dikey oval, gergin dudaklar, üst dişler
    const k = viseme === "A" || viseme === "O" ? 1 : 0.8;
    return (
      <g>
        <path d={`M ${cx} ${cy - 10} C ${cx + 22 * k} ${cy - 10} ${cx + 20 * k} ${cy + 44 * k} ${cx} ${cy + 46 * k} C ${cx - 20 * k} ${cy + 44 * k} ${cx - 22 * k} ${cy - 10} ${cx} ${cy - 10} Z`} fill={inside} stroke={OUT} strokeWidth={4} />
        <path d={`M ${cx - 13 * k} ${cy - 4} Q ${cx} ${cy - 9} ${cx + 13 * k} ${cy - 4} L ${cx + 11 * k} ${cy + 2} Q ${cx} ${cy - 1} ${cx - 11 * k} ${cy + 2} Z`} fill={teeth} />
        <ellipse cx={cx} cy={cy + 34 * k} rx={9 * k} ry={6 * k} fill={tongue} />
      </g>
    );
  }
  if (viseme && viseme !== "X") {
    const shapes: Record<Exclude<Viseme, "X">, { w: number; h: number; round?: boolean; teeth?: boolean; closed?: boolean; f?: boolean }> = {
      A: { w: 17, h: 20 },
      E: { w: 19, h: 12, teeth: true },
      I: { w: 18, h: 7, teeth: true },
      O: { w: 11, h: 15, round: true },
      U: { w: 8, h: 9, round: true },
      M: { w: 15, h: 0, closed: true },
      F: { w: 15, h: 6, f: true },
      L: { w: 14, h: 8, teeth: true },
    };
    const s = shapes[viseme];
    const h = s.h * amp;
    if (s.closed) {
      return (
        <g>
          <path d={`M ${cx - s.w} ${cy} Q ${cx} ${cy + 3} ${cx + s.w} ${cy}`} fill="none" stroke={OUT} strokeWidth={4.5} strokeLinecap="round" />
          <path d={`M ${cx - s.w * 0.6} ${cy + 5} Q ${cx} ${cy + 8} ${cx + s.w * 0.6} ${cy + 5}`} fill="none" stroke={lip} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    }
    if (s.round) {
      return (
        <g>
          <ellipse cx={cx} cy={cy + h * 0.45} rx={s.w} ry={Math.max(4, h * 0.75)} fill={inside} stroke={OUT} strokeWidth={4} />
          <ellipse cx={cx} cy={cy + h * 0.8} rx={s.w * 0.5} ry={Math.max(2, h * 0.25)} fill={tongue} />
        </g>
      );
    }
    // konuşurken ağız köşeleri duygudan gelir: üzgün/korkmuş/acılı yüzde köşeler aşağıda kalır (sırıtma olmaz)
    const dn = rest === "frown" || rest === "wavy" ? 1 : rest === "tight" || rest === "flat" || rest === "korku" || rest === "korkuKapali" ? 0.6 : rest === "line" ? 0.35 : 0;
    const up = rest === "smile" || rest === "grin" ? 1 : 0; // mutlu yüzde konuşurken köşeler hafif yukarı
    const cyK = cy + 7 * dn - 4 * up; // köşeler
    const w = s.w * (1 - 0.18 * dn);
    return (
      <g>
        <path
          d={`M ${cx - w} ${cyK} Q ${cx} ${cy - 5 - 3 * dn} ${cx + w} ${cyK} Q ${cx} ${cy + h * 1.5 + 4} ${cx - w} ${cyK} Z`}
          fill={inside}
          stroke={OUT}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {s.teeth ? <path d={`M ${cx - w * 0.6} ${cy + 1 + 3 * dn} Q ${cx} ${cy - 2 - 2 * dn} ${cx + w * 0.6} ${cy + 1 + 3 * dn} L ${cx + w * 0.5} ${cy + 5 + 3 * dn} Q ${cx} ${cy + 3} ${cx - w * 0.5} ${cy + 5 + 3 * dn} Z`} fill={teeth} /> : null}
        {s.f ? <path d={`M ${cx - s.w * 0.7} ${cy + 1} L ${cx + s.w * 0.7} ${cy + 1} L ${cx + s.w * 0.6} ${cy + 6} L ${cx - s.w * 0.6} ${cy + 6} Z`} fill={teeth} /> : null}
        {h > 10 ? <path d={`M ${cx - s.w * 0.5} ${cy + h * 1.2} Q ${cx} ${cy + h * 0.7} ${cx + s.w * 0.5} ${cy + h * 1.2}`} fill={tongue} /> : null}
      </g>
    );
  }
  const stroke = { fill: "none", stroke: OUT, strokeWidth: 4.5, strokeLinecap: "round" as const };
  switch (rest) {
    case "smile":
      return <path d={`M ${cx - 18} ${cy - 5} Q ${cx} ${cy + 12} ${cx + 18} ${cy - 5}`} {...stroke} />;
    case "grin":
      return (
        <g>
          <path d={`M ${cx - 22} ${cy - 4} Q ${cx} ${cy + 30} ${cx + 22} ${cy - 4} Z`} fill={inside} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M ${cx - 18} ${cy - 2} L ${cx + 18} ${cy - 2} L ${cx + 14} ${cy + 5} L ${cx - 14} ${cy + 5} Z`} fill={teeth} />
          <path d={`M ${cx - 9} ${cy + 17} Q ${cx} ${cy + 10} ${cx + 9} ${cy + 17}`} fill={tongue} />
        </g>
      );
    case "frown":
      return <path d={`M ${cx - 16} ${cy + 6} Q ${cx} ${cy - 6} ${cx + 16} ${cy + 6}`} {...stroke} />;
    case "open":
      return (
        <path d={`M ${cx - 12} ${cy} Q ${cx} ${cy - 6} ${cx + 12} ${cy} Q ${cx + 10} ${cy + 22} ${cx} ${cy + 22} Q ${cx - 10} ${cy + 22} ${cx - 12} ${cy} Z`} fill={inside} stroke={OUT} strokeWidth={4} />
      );
    case "o":
      return <ellipse cx={cx} cy={cy + 5} rx={9} ry={11} fill={inside} stroke={OUT} strokeWidth={4} />;
    case "smirk":
      return <path d={`M ${cx - 14} ${cy + 2} Q ${cx + 4} ${cy + 6} ${cx + 18} ${cy - 6}`} {...stroke} />;
    case "tight":
      return <path d={`M ${cx - 12} ${cy + 2} Q ${cx} ${cy - 1} ${cx + 12} ${cy + 2}`} {...stroke} strokeWidth={5.5} />;
    case "wavy":
      return <path d={`M ${cx - 16} ${cy + 4} Q ${cx - 8} ${cy - 3} ${cx} ${cy + 3} Q ${cx + 8} ${cy + 9} ${cx + 16} ${cy + 2}`} {...stroke} />;
    case "flat":
      return <path d={`M ${cx - 13} ${cy + 1} L ${cx + 13} ${cy + 1}`} {...stroke} />;
    case "korku":
      // B17 P2: gerçek dehşet ağzı: yarı açık, dudaklar YANA çekik ve gergin (risorius); üst kenar düz, alt dudak aşağı-yana çekik (yamuk),
      // üst dişlerin kenarı + alt dişler; köşeler aşağıda (gülme gibi kase biçimi DEĞİL)
      return (
        <g>
          <path d={`M ${cx - 19} ${cy + 4} Q ${cx - 10} ${cy} ${cx} ${cy} Q ${cx + 10} ${cy} ${cx + 19} ${cy + 4} L ${cx + 14} ${cy + 10} Q ${cx} ${cy + 13} ${cx - 14} ${cy + 10} Z`} fill={inside} stroke={OUT} strokeWidth={3.6} strokeLinejoin="round" />
          <path d={`M ${cx - 12} ${cy + 1.5} Q ${cx} ${cy + 0.8} ${cx + 12} ${cy + 1.5} L ${cx + 11} ${cy + 4} Q ${cx} ${cy + 3.4} ${cx - 11} ${cy + 4} Z`} fill={teeth} opacity={0.9} />
          <path d={`M ${cx - 12} ${cy + 19} Q ${cx} ${cy + 21} ${cx + 12} ${cy + 19}`} fill="none" stroke={lip} strokeWidth={2.2} opacity={0.4} strokeLinecap="round" />
          <path d={`M ${cx - 22} ${cy + 2} q -2 5 -1 9 M ${cx + 22} ${cy + 2} q 2 5 1 9`} fill="none" stroke={OUT} strokeWidth={1.6} opacity={0.22} strokeLinecap="round" />
        </g>
      );
    case "korkuKapali":
      // B17 P2: korku, ağız kapalı: dudaklar birbirine bastırılmış, yana gergin; köşeler aşağı-yana çekik (üzgün kemer DEĞİL, düz gergin çizgi)
      return (
        <g>
          <path d={`M ${cx - 11} ${cy + 2.2} Q ${cx} ${cy + 0.6} ${cx + 11} ${cy + 2.2} Q ${cx} ${cy + 4.6} ${cx - 11} ${cy + 2.2} Z`} fill={inside} opacity={0.85} />
          <path d={`M ${cx - 20} ${cy + 4} Q ${cx - 11} ${cy + 1} ${cx} ${cy + 1.2} Q ${cx + 11} ${cy + 1} ${cx + 20} ${cy + 4}`} {...stroke} strokeWidth={3.8} />
          <path d={`M ${cx - 12} ${cy + 8} Q ${cx} ${cy + 10} ${cx + 12} ${cy + 8}`} fill="none" stroke={lip} strokeWidth={2.4} opacity={0.5} strokeLinecap="round" />
          <path d={`M ${cx - 25} ${cy + 3} q -2 4 0 8 M ${cx + 25} ${cy + 3} q 2 4 0 8`} fill="none" stroke={OUT} strokeWidth={1.8} opacity={0.28} strokeLinecap="round" />
        </g>
      );
    case "isir":
      // utangaç sırıtma: köşeler hafif yukarı, üst dişler alt dudağı ısırır (dudak şişkin)
      return (
        <g>
          <path d={`M ${cx - 16} ${cy - 3} Q ${cx} ${cy + 9} ${cx + 16} ${cy - 3}`} {...stroke} strokeWidth={4} />
          <path d={`M ${cx - 7} ${cy + 1} L ${cx + 7} ${cy + 1} L ${cx + 6} ${cy + 6} L ${cx - 6} ${cy + 6} Z`} fill={teeth} stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M ${cx - 9} ${cy + 7} Q ${cx} ${cy + 13} ${cx + 9} ${cy + 7}`} fill="none" stroke={lip} strokeWidth={3.5} strokeLinecap="round" />
        </g>
      );
    default:
      return <path d={`M ${cx - 14} ${cy} Q ${cx} ${cy + 4} ${cx + 14} ${cy}`} {...stroke} />;
  }
};

/** Kırmızı Düğme imza gözü (opt-in, look.gozStili === "kd"): iri badem göz, yuvarlak-kare iris (dikey degrade),
 *  tek büyük kare-yuvarlak parlama + küçük dört köşeli yıldız, kalın üst kapak ve tek kirpik kıvrımı. */
const KdGoz: React.FC<{ cx: number; cy: number; look: Look; lookX: number; lookY: number; open: number; pupil: number; flip?: boolean; squeeze: number; uid: string }> = ({ cx, cy, look, lookX, lookY, open, pupil, flip, squeeze, uid }) => {
  const s = flip ? -1 : 1;
  const w = 27 * squeeze;
  const hTop = 26 * Math.min(1.25, open), hBot = 20 * Math.min(1.1, 0.5 + open * 0.5);
  // simetrik yuvarlak-kare göz akı: üst kenar düzleşik kemer, alt kenar yumuşak
  const shape = `M ${cx - w} ${cy + 2} C ${cx - w} ${cy - hTop} ${cx + w} ${cy - hTop} ${cx + w} ${cy + 2} C ${cx + w} ${cy + hBot} ${cx - w} ${cy + hBot} ${cx - w} ${cy + 2} Z`;
  const ix = cx + lookX * 10 * squeeze, iy = cy + 3 + lookY * 7;
  const gid = `kdg-${uid}`;
  return (
    <g>
      <defs>
        <clipPath id={`kdc-${uid}`}><path d={shape} /></clipPath>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120c0a" stopOpacity={0.5} /><stop offset="0.4" stopColor={look.iris} stopOpacity={0} /><stop offset="1" stopColor="#ffffff" stopOpacity={0.18} /></linearGradient>
      </defs>
      <path d={shape} fill="#fffdf8" />
      <g clipPath={`url(#kdc-${uid})`}>
        <rect x={ix - 15} y={iy - 18} width={30} height={36} rx={13} fill={look.iris} />
        <rect x={ix - 15} y={iy - 18} width={30} height={36} rx={13} fill={`url(#${gid})`} />
        <rect x={ix - 7 * pupil} y={iy - 9 * pupil} width={14 * pupil} height={18 * pupil} rx={6.5 * pupil} fill="#120c0a" />
        <rect x={ix - 12} y={iy - 15} width={11} height={12} rx={4.5} fill="#ffffff" />
        <path d={`M ${ix + 7} ${iy + 3} l 1.6 4 l 4 1.6 l -4 1.6 l -1.6 4 l -1.6 -4 l -4 -1.6 l 4 -1.6 Z`} fill="#ffffff" />
      </g>
      {/* kalın üst kapak + dış köşede tek kirpik kıvrımı */}
      <path d={`M ${cx - w - 2} ${cy + 3} C ${cx - w - 2} ${cy - hTop - 2} ${cx + w + 2} ${cy - hTop - 2} ${cx + w + 2} ${cy + 3}`} fill="none" stroke={OUT} strokeWidth={6.5} strokeLinecap="round" />
      <path d={`M ${cx - (w + 1) * s} ${cy - 2} q ${-9 * s} -2 ${-12 * s} -11`} fill="none" stroke={OUT} strokeWidth={4.5} strokeLinecap="round" />
      <path d={`M ${cx - w * 0.6} ${cy + hBot * 0.78} Q ${cx} ${cy + hBot * 0.98} ${cx + w * 0.6} ${cy + hBot * 0.78}`} fill="none" stroke={OUT} strokeWidth={2} opacity={0.3} strokeLinecap="round" />
    </g>
  );
};
