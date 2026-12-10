import React from "react";

/**
 * B18 (GENEL): gerçekçi oranlı 2D rakun. Yerel koordinat: ayakların ortası (0,0), yukarı negatif; oturan boy ~150 birim.
 * Görünüm: gri-kahve kürk, açık karın, siyah göz maskesi + beyaz kaş lekeleri ve beyaz burun çevresi, siyah burun ucu,
 * beyaz kenarlı yuvarlak kulaklar, koyu insan eline benzeyen pati, halkalı gür kuyruk (siyah uç).
 * Canlılık (frame ile): ~3,7 sn'de bir göz kırpma, kulak seğirmesi, kuyruk salınımı, nefes, burun koklama.
 * Duruşlar: "otur" (dik oturur, ön patiler göğüste), "omuz" (omuza tünemiş: arka bacaklar omuzu kavrar, kuyruk sırttan sarkar).
 */
export type RakunDurus = "otur" | "omuz";

const OUT = "#1f1a17";
const KURK = "#8d867e";
const KURK_K = "#6c655e";
const KARIN = "#c2bbb1";
const MASKE = "#1e1b19";
const BEYAZ = "#f1eee8";
const PATI = "#3b3633";
const HALKA_K = "#2c2826";

export const Rakun: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  durus?: RakunDurus;
  /** başın bakış yönü -1 (sol) .. 1 (sağ) */
  bak?: number;
  /** aynalama (sola bakan) */
  ayna?: boolean;
  uid?: string;
}> = ({ x, y, s = 1, frame, durus = "otur", bak = 0, ayna = false, uid = "rk" }) => {
  const t = frame / 30;
  const kirp = (() => {
    const p = (t + 0.7) % 3.7;
    return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0;
  })();
  const nefes = Math.sin(t * 2.4) * 1.2;
  const kulak = Math.max(0, Math.sin(t * 0.9 + 1.3) - 0.92) * 60; // ara sıra kısa seğirme (derece)
  const kuyruk = Math.sin(t * 1.3) * 7;
  const kokla = Math.max(0, Math.sin(t * 5.2)) * (Math.sin(t * 0.7) > 0.6 ? 1.6 : 0);
  const omuz = durus === "omuz";
  const bx = bak * 6;
  const clipK = `rkq-${uid}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${ayna ? -s : s} ${s})`}>
      <defs>
        <clipPath id={clipK}>
          <path d={omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`} />
        </clipPath>
      </defs>
      {/* kuyruk: gövdenin arkasında; omuzda sırttan aşağı sarkar */}
      <g transform={`rotate(${kuyruk} 18 -24)`}>
        <path d={omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`} fill={KURK} />
        <g clipPath={`url(#${clipK})`}>
          {(omuz ? [0, 20, 40, 60, 80, 100] : [-30, -50, -70, -90, -110]).map((k, i) =>
            omuz ? <path key={i} d={`M 0 ${k} Q 40 ${k + 14} 90 ${k + 4} L 90 ${k + 10} Q 40 ${k + 22} 0 ${k + 9} Z`} fill={HALKA_K} />
              : <path key={i} d={`M 10 ${k + 30} Q 50 ${k + 10} 100 ${k - 20} L 100 ${k - 11} Q 50 ${k + 18} 10 ${k + 39} Z`} fill={HALKA_K} />,
          )}
          {omuz ? <path d="M 10 108 L 60 108 L 60 130 L 10 130 Z" fill={HALKA_K} /> : <path d="M 56 -112 L 96 -112 L 96 -130 L 56 -130 Z" fill={HALKA_K} />}
        </g>
        <path d={omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`} fill="none" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      </g>
      {/* gövde: armut biçimi, nefesle hafif genişler; omuzda başa doğru hafif yaslanır */}
      <g transform={`translate(0 ${-nefes * 0.5})${omuz ? " rotate(-7 0 0)" : ""}`}>
        {/* arka bacaklar / kalça */}
        <ellipse cx={-22} cy={-16} rx={18} ry={16} fill={KURK_K} stroke={OUT} strokeWidth={3} />
        <ellipse cx={22} cy={-16} rx={18} ry={16} fill={KURK_K} stroke={OUT} strokeWidth={3} />
        <path d={`M ${-34 - nefes * 0.4} -4 C ${-44 - nefes} -44 -34 -84 -18 -98 L 18 -98 C 34 -84 ${44 + nefes} -44 ${34 + nefes * 0.4} -4 Q 0 6 ${-34 - nefes * 0.4} -4 Z`} fill={KURK} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -18 -12 C -24 -40 -18 -72 0 -82 C 18 -72 24 -40 18 -12 Q 0 -4 -18 -12 Z" fill={KARIN} opacity={0.85} />
        {/* kürk dokusu: kısa tüy çentikleri */}
        <g stroke={KURK_K} strokeWidth={2} strokeLinecap="round" opacity={0.7}>
          <path d="M -34 -40 l -4 3 M -36 -58 l -4 2 M 34 -40 l 4 3 M 36 -58 l 4 2 M -28 -76 l -3 3 M 28 -76 l 3 3" />
        </g>
        {/* arka ayaklar: koyu, parmaklı; omuzda parmaklar omuzun ön kenarından aşağı sarkar (tutunma) */}
        {omuz ? (
          <g fill={PATI} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round">
            <path d="M -36 -6 q -6 12 0 20 q 4 2 6 -2 q 3 4 7 1 q 3 -2 2 -6 q 4 -2 2 -8 Z" />
            <path d="M 34 -6 q 6 12 0 20 q -4 2 -6 -2 q -3 4 -7 1 q -3 -2 -2 -6 q -4 -2 -2 -8 Z" />
          </g>
        ) : (
          <g>
            <path d="M -38 -2 q -4 8 2 10 l 24 0 q 4 -6 -2 -10 Z M 38 -2 q 4 8 -2 10 l -24 0 q -4 -6 2 -10 Z" fill={PATI} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
          </g>
        )}
        {omuz ? (
          <g>
            {/* ön kollar: aşağı uzanıp omuzun üstüne basar (öne eğilmiş tutunma), patiler kumaşa gömülü */}
            <path d="M -22 -80 C -30 -60 -30 -32 -26 -10 L -14 -10 C -16 -32 -12 -58 -8 -78 Z" fill={KURK} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M 20 -80 C 26 -60 24 -32 20 -10 L 8 -10 C 10 -32 8 -58 6 -78 Z" fill={KURK} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
            <g fill={PATI} stroke={OUT} strokeWidth={2} strokeLinejoin="round">
              <path d="M -30 -14 Q -32 -2 -26 2 Q -23 5 -20 2 Q -17 5 -14 1 Q -11 -4 -14 -14 Z" />
              <path d="M 24 -14 Q 26 -2 20 2 Q 17 5 14 2 Q 11 5 8 1 Q 5 -4 8 -14 Z" />
            </g>
          </g>
        ) : (
          <g>
            {/* ön kollar: kısa, göğse kıvrık; eller göğüs önünde yan yana */}
            <path d="M -24 -82 C -28 -70 -22 -60 -12 -58 L -6 -64 C -12 -68 -16 -74 -14 -84 Z" fill={KURK} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M 24 -82 C 28 -70 22 -60 12 -58 L 6 -64 C 12 -68 16 -74 14 -84 Z" fill={KURK} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
            <g fill={PATI} stroke={OUT} strokeWidth={2} strokeLinejoin="round">
              <path d="M -16 -62 Q -18 -54 -12 -51 Q -10 -48 -7 -51 Q -4 -49 -2 -53 Q 0 -58 -4 -63 Q -10 -66 -16 -62 Z" />
              <path d="M 16 -62 Q 18 -54 12 -51 Q 10 -48 7 -51 Q 4 -49 2 -53 Q 0 -58 4 -63 Q 10 -66 16 -62 Z" />
            </g>
          </g>
        )}
      </g>
      {/* baş */}
      <g transform={`translate(${bx} ${-nefes * 0.7}) rotate(${bak * 6} 0 -118)`}>
        {/* kulaklar: yuvarlak üçgen, koyu iç, beyaz kenar */}
        {[-1, 1].map((k) => (
          <g key={k} transform={`rotate(${k > 0 ? kulak : -kulak * 0.4} ${k * 24} -146)`}>
            <path d={`M ${k * 14} -150 Q ${k * 22} -176 ${k * 34} -170 Q ${k * 42} -156 ${k * 36} -140 Z`} fill={BEYAZ} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
            <path d={`M ${k * 19} -150 Q ${k * 25} -166 ${k * 32} -163 Q ${k * 36} -154 ${k * 33} -145 Z`} fill={MASKE} />
          </g>
        ))}
        {/* kafa: geniş, yanaklarda sivri tüy tutamları */}
        <path d="M -42 -116 Q -46 -144 -24 -156 Q 0 -164 24 -156 Q 46 -144 42 -116 L 48 -104 L 36 -104 L 40 -96 Q 22 -88 0 -86 Q -22 -88 -40 -96 L -36 -104 L -48 -104 Z" fill={KURK} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        {/* yanak altı açık tüy */}
        <path d="M -38 -104 Q -24 -92 0 -90 Q 24 -92 38 -104 Q 22 -98 0 -98 Q -22 -98 -38 -104 Z" fill={BEYAZ} opacity={0.8} />
        {/* beyaz kaş lekeleri (maskenin üstü) */}
        <path d="M -30 -136 Q -16 -148 -4 -138 Q -16 -136 -30 -130 Z M 30 -136 Q 16 -148 4 -138 Q 16 -136 30 -130 Z" fill={BEYAZ} />
        {/* alın ortası koyu şerit (burna iner) */}
        <path d="M -5 -156 Q 0 -158 5 -156 L 4 -122 L -4 -122 Z" fill={KURK_K} />
        {/* göz maskesi: iki göz etrafında siyah, yanaklara doğru incelir */}
        <path d="M -40 -120 Q -36 -136 -20 -134 Q -8 -132 -4 -122 Q -6 -112 -16 -110 Q -30 -108 -40 -120 Z M 40 -120 Q 36 -136 20 -134 Q 8 -132 4 -122 Q 6 -112 16 -110 Q 30 -108 40 -120 Z" fill={MASKE} />
        {/* gözler: parlak kara göz + ışık; kırpınca kapak (kürk rengi) */}
        {[-1, 1].map((k) => (
          <g key={`g${k}`}>
            <ellipse cx={k * 18 + bx * 0.3} cy={-122} rx={5.5} ry={5.5 * (1 - kirp)} fill="#0b0908" />
            {kirp < 0.5 ? <circle cx={k * 18 + bx * 0.3 + 1.8} cy={-124} r={1.8} fill="#ffffff" /> : null}
            {kirp > 0.3 ? <path d={`M ${k * 18 - 6} -122 Q ${k * 18} -119 ${k * 18 + 6} -122`} stroke="#4a4440" strokeWidth={2} fill="none" /> : null}
          </g>
        ))}
        {/* burun çevresi beyaz, sivri burun; ucu siyah, koklarken titrer */}
        <path d="M -14 -116 Q -10 -102 0 -98 Q 10 -102 14 -116 Q 6 -122 0 -122 Q -6 -122 -14 -116 Z" fill={BEYAZ} stroke={OUT} strokeWidth={2} />
        <g transform={`translate(0 ${-kokla})`}>
          <ellipse cx={0} cy={-108} rx={6} ry={4.5} fill={MASKE} />
          <circle cx={-2} cy={-110} r={1.4} fill="#ffffff" opacity={0.6} />
        </g>
        <path d="M 0 -104 L 0 -100 M -4 -98 Q 0 -96 4 -98" stroke={OUT} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        {/* bıyık telleri */}
        <g stroke="#ece8e2" strokeWidth={1} opacity={0.7}>
          <path d="M -8 -104 L -30 -108 M -8 -102 L -28 -100 M 8 -104 L 30 -108 M 8 -102 L 28 -100" />
        </g>
      </g>
    </g>
  );
};
