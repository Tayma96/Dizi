/* =====================================================================================
 * EKRAN EŞYALARI (GENEL; "sahne2d" plan.ekran ile): kameranın dibindeki eşya yakın planları (insert). Dünyadan bağımsız, ekran
 * koordinatında çizilir; arkadaki sahne plan.bgBlur/kisiBlur ile bulanıklaştırılır (alan derinliği). B16 P2'de yazıldı.
 *   { tip: "sise", c [[r, x, y, olcek, aci]], girdap [[r, 0..1]] (dipteki kum yükselip çöker), kapak?, el? (true: tutan parmaklar), isik? }
 *   { tip: "anahtarlik", c [[r, x, y, olcek]], sal [[r, genlik°]], etiket?: "7/24", el? ("cuce": minik el + haki kol) }
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { kf, kf1, type Prm } from "./anahtar";

const O = "#1e1612";

/** şişe yakın planı: bulanık su, dipte kum, girdap; ışığa kaldırılmış (arkadan ampul: kenarlar parlar) */
export const EkranSise: React.FC<{ e: Prm; r: number; T: number }> = ({ e, r, T }) => {
  const [x, y, s, a] = kf(e.c, r, [540, 980, 1, 0]);
  const gd = kf1(e.girdap, r, 0.5);
  const tane: React.ReactNode[] = [];
  for (let i = 0; i < 110; i++) {
    const rr = random(`es${i}`), hz = 0.6 + random(`eh${i}`) * 1.2;
    const ang = T * hz * 2.2 + rr * 6.28;
    // girdap: taneler sarmal yükselir (gd yüksek), sonra dibe çöker (gd düşük)
    const yuk = gd * (0.25 + 0.7 * random(`ey${i}`));
    const ry = 300 - yuk * 520 + Math.sin(ang * 0.5 + i) * 10;
    const rx = Math.cos(ang) * (60 + 50 * random(`ex${i}`)) * (0.5 + 0.5 * gd);
    const z = Math.sin(ang);
    tane.push(<circle key={i} cx={rx} cy={ry} r={2 + random(`er${i}`) * 3.5} fill={i % 3 ? "#b09060" : "#7a6038"} opacity={0.55 + 0.35 * z} />);
  }
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <linearGradient id="esSu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6dcc4" stopOpacity={0.55} /><stop offset="0.55" stopColor="#bcb58a" stopOpacity={0.72} /><stop offset="1" stopColor="#8f7c4e" stopOpacity={0.9} /></linearGradient>
        <linearGradient id="esCam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff8e0" stopOpacity={0.75} /><stop offset="0.18" stopColor="#ffffff" stopOpacity={0.05} /><stop offset="0.8" stopColor="#ffffff" stopOpacity={0.05} /><stop offset="1" stopColor="#fff2d0" stopOpacity={0.6} /></linearGradient>
        <clipPath id="esIc"><path d="M -150 330 L -150 -120 Q -150 -230 -70 -290 L -60 -470 L 60 -470 L 70 -290 Q 150 -230 150 -120 L 150 330 Q 0 370 -150 330 Z" /></clipPath>
        <filter id="esBl"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
        {/* cam gövde */}
        <path d="M -160 340 L -160 -120 Q -160 -240 -76 -298 L -66 -480 L 66 -480 L 76 -298 Q 160 -240 160 -120 L 160 340 Q 0 384 -160 340 Z" fill="#dfe8dc" opacity={0.35} stroke={O} strokeWidth={6} strokeLinejoin="round" />
        <g clipPath="url(#esIc)">
          {/* su (bulanık) + kum */}
          <rect x={-170} y={-260} width={340} height={640} fill="url(#esSu)" />
          <g filter="url(#esBl)">{tane}</g>
          <path d={`M -150 ${300 - gd * 40} Q 0 ${270 - gd * 60} 150 ${300 - gd * 40} L 150 380 L -150 380 Z`} fill="#8a7046" opacity={0.9} />
          {/* su yüzeyi */}
          <path d="M -150 -258 Q 0 -246 150 -258" stroke="#f4f0dc" strokeWidth={5} fill="none" opacity={0.7} />
        </g>
        {/* etiket: "Kaynak Suyu" (uydurma) */}
        <rect x={-160} y={-30} width={320} height={170} fill="#eadfb8" stroke={O} strokeWidth={5} />
        <rect x={-160} y={-30} width={320} height={42} fill="#2f6fa8" />
        <path d="M -120 108 Q -60 70 0 108 T 120 108" stroke="#2f6fa8" strokeWidth={8} fill="none" />
        <text x={0} y={62} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={50} fill="#1e3a5e">Kaynak Suyu</text>
        <path d="M -160 -30 h 320" stroke="#c8a850" strokeWidth={4} />
        {/* cam parlaması (ışığa kaldırılmış) */}
        <path d="M -160 340 L -160 -120 Q -160 -240 -76 -298 L -66 -480 L 66 -480 L 76 -298 Q 160 -240 160 -120 L 160 340 Q 0 384 -160 340 Z" fill="url(#esCam)" />
        <path d="M -112 300 Q -124 40 -104 -190" stroke="#ffffff" strokeWidth={16} opacity={0.35} fill="none" strokeLinecap="round" />
        {/* kapak */}
        <rect x={-74} y={-526} width={148} height={52} rx={6} fill="#c8c4b8" stroke={O} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${-62 + i * 20} -520 v 40`} stroke="#8a867a" strokeWidth={4} />)}
        {/* tutan parmaklar (sağ el: alttan kavrar; dört parmak önde, başparmak arkada) */}
        {e.el ? (
          <g>
            <path d="M 150 220 Q 230 236 260 330 L 290 600 L 60 640 L 40 360 Z" fill="#e8b892" stroke={O} strokeWidth={6} strokeLinejoin="round" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M ${170 - i * 6} ${190 + i * 44} Q ${40 - i * 4} ${182 + i * 46} ${-56 + i * 10} ${206 + i * 44} Q ${-80 + i * 10} ${232 + i * 44} ${-52 + i * 10} ${248 + i * 44} Q ${60} ${236 + i * 44} ${180} ${240 + i * 44}`} fill="#eec29c" stroke={O} strokeWidth={5} strokeLinejoin="round" />
            ))}
            {[0, 1, 2, 3].map((i) => <path key={`t${i}`} d={`M ${-44 + i * 10} ${214 + i * 44} q -10 10 2 24`} stroke="#d89a8a" strokeWidth={4} fill="none" />)}
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/** anahtarlık yakın planı: minik el (cüce eli, haki kol) uzatır; halkada 3 eski anahtar + plastik "7/24" etiket sallanır */
export const EkranAnahtarlik: React.FC<{ e: Prm; r: number; T: number }> = ({ e, r, T }) => {
  const [x, y, s] = kf(e.c, r, [540, 760, 1]);
  const sal = kf1(e.sal, r, 6);
  const a = sal * Math.sin(T * 5.2) * Math.exp(-0) ;
  const etiket = (e.etiket as string) ?? "7/24";
  const anahtar = (dx: number, rot: number, renk: string, i: number) => (
    <g key={i} transform={`rotate(${rot} 0 40)`}>
      <circle cx={dx} cy={70} r={22} fill="none" stroke={renk} strokeWidth={12} />
      <path d={`M ${dx - 7} 90 L ${dx - 7} 250 L ${dx + 7} 250 L ${dx + 7} 90 Z`} fill={renk} stroke={O} strokeWidth={4} />
      <path d={`M ${dx + 7} 190 h 22 v 14 h -10 v 14 h 12 v 14 h -24`} fill={renk} stroke={O} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={dx} cy={70} r={22} fill="none" stroke={O} strokeWidth={3} opacity={0.6} />
    </g>
  );
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {e.el === "cuce" ? (
          <g>
            {/* haki palto kolu kadraj dışından (sağ üst) */}
            <path d="M 700 -420 L 210 -70 L 130 -170 L 620 -520 Z" fill="#7d6c44" stroke={O} strokeWidth={7} strokeLinejoin="round" />
            <path d="M 236 -92 L 156 -190" stroke="#5e5030" strokeWidth={16} />
            {/* minik el: yumruk, işaret parmağı halkaya geçirilmiş */}
            <path d="M 150 -150 Q 90 -170 50 -120 Q 20 -70 60 -36 Q 110 -6 170 -40 Q 210 -80 190 -120 Z" fill="#efd2bc" stroke={O} strokeWidth={6} />
            {[0, 1, 2].map((i) => <path key={i} d={`M ${70 + i * 30} -46 q 10 -14 22 -4`} stroke="#c09a82" strokeWidth={4} fill="none" />)}
            <path d="M 52 -110 Q 10 -110 -4 -64 Q 2 -40 22 -50 Q 34 -84 60 -86" fill="#efd2bc" stroke={O} strokeWidth={6} strokeLinejoin="round" />
          </g>
        ) : null}
        <g transform={`rotate(${a.toFixed(2)} 0 -40)`}>
          {/* halka */}
          <circle cx={0} cy={0} r={40} fill="none" stroke="#9a9a92" strokeWidth={9} />
          <circle cx={0} cy={0} r={40} fill="none" stroke={O} strokeWidth={2} opacity={0.5} />
          {anahtar(-14, 14 + a * 0.6, "#c8a850", 0)}
          {anahtar(6, -6 - a * 0.4, "#a8a8a0", 1)}
          {anahtar(18, -22 + a * 0.8, "#b89048", 2)}
          {/* plastik etiket: eskimiş, köşesi kırık */}
          <g transform={`rotate(${8 + a * 1.4} 0 40)`}>
            <path d="M -40 40 L -6 40 L -6 58 L -110 280 L -200 250 Z" fill="none" />
            <path d="M -30 34 L -10 52" stroke="#9a9a92" strokeWidth={8} />
            <path d="M -20 60 L 120 60 L 118 220 L 30 226 L -22 210 Z" fill="#e8402c" stroke={O} strokeWidth={6} strokeLinejoin="round" />
            <path d="M -8 74 L 104 74 L 102 206 L 32 210 L -8 200 Z" fill="#f2e6cc" opacity={0.9} />
            <text x={48} y={160} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={58} fill="#c8302a">{etiket}</text>
            <circle cx={4} cy={72} r={9} fill="#7a7a72" stroke={O} strokeWidth={3} />
            <path d="M 20 196 l 30 -8 M 70 100 l 22 6" stroke="#b8a888" strokeWidth={3} opacity={0.8} />
          </g>
        </g>
      </g>
    </svg>
  );
};
