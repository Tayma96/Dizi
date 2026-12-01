/* =====================================================================================
 * 7/24 Bölüm 11 · Parça 3: rüyadaki toynaklı yaratık. Özgün tasarım (B8'in uzun-ince yaratığından farklı):
 *  insana fazla benzeyen kül rengi, çökük yüz; KEÇİ GÖZLERİ (sarı iris, yatay dikdörtgen göz bebeği), burun yok (iki yarık),
 *  kırık iki boynuz kökü; ağız açılınca çene menteşeden kopar gibi iner, ağız köşeleri yanaklara doğru yırtılır;
 *  kambur gövde, yırtık hasta önlüğü; keçi gibi geriye kırılan kıllı bacaklar, çatlak çatal toynaklar.
 *  Işık: alttan monitör yeşili (alt ışık), pencereden soğuk mavi kenar ışığı; geri kalanı karanlık.
 *  koordinat: Yuz merkezi (0,0) ~ 420x560; Toynakli toynak tabanı (0,0), boy ~1550.
 * ===================================================================================== */
import React from "react";

const O = "#0c0809";

/** yüz: agiz 0..1 (çene düşer, köşeler yırtılır), goz 0..1 açıklık, bak [-1..1] göz bebeği kayması, isik alt ışık gücü */
export const KeciYuz: React.FC<{ agiz?: number; goz?: number; bak?: number; isik?: number; t?: number; id?: string }> = ({ agiz = 0, goz = 1, bak = 0, isik = 1, t = 0, id = "ky" }) => {
  const ca = 200 * agiz;                    // çene düşüşü
  const yir = 64 * agiz;                    // köşe yırtığı
  const tit = Math.sin(t * 47) * 2.2 * agiz;
  const gz = (cx: number, cy: number, s: number, yon: number) => {
    const h = 54 * s * goz;
    return (
      <g>
        {/* göz çukuru (derin gölge) */}
        <ellipse cx={cx} cy={cy + 6} rx={92 * s} ry={74 * s} fill={`url(#${id}cuk)`} />
        {/* göz akı: sarımsı, kızarık */}
        <path d={`M ${cx - 66 * s} ${cy} Q ${cx} ${cy - h} ${cx + 66 * s} ${cy} Q ${cx} ${cy + h * 0.8} ${cx - 66 * s} ${cy} Z`} fill="#bcae7e" stroke={O} strokeWidth={5} />
        <clipPath id={`${id}g${yon}`}><path d={`M ${cx - 66 * s} ${cy} Q ${cx} ${cy - h} ${cx + 66 * s} ${cy} Q ${cx} ${cy + h * 0.8} ${cx - 66 * s} ${cy} Z`} /></clipPath>
        <g clipPath={`url(#${id}g${yon})`}>
          {[[-60, -8, -30, -2], [-62, 10, -34, 6], [58, -10, 30, -4], [60, 12, 32, 5], [-56, 2, -40, -10]].map(([a, b, c, d], i) => <path key={i} d={`M ${cx + a * s} ${cy + b * s} Q ${cx + (a + c) * 0.5 * s} ${cy + (b + d) * 0.5 * s + 4} ${cx + c * s} ${cy + d * s}`} stroke="#a8281e" strokeWidth={2.6} fill="none" />)}
          {/* iris: kehribar sarısı, koyu halka */}
          <circle cx={cx + bak * 18 * s} cy={cy} r={34 * s} fill={`url(#${id}iris)`} stroke="#3a2a08" strokeWidth={3} />
          {/* YATAY dikdörtgen göz bebeği (keçi) */}
          <rect x={cx + bak * 18 * s - 26 * s} y={cy - 7 * s} width={52 * s} height={14 * s} rx={6 * s} fill="#050203" />
          <ellipse cx={cx + bak * 18 * s + 12 * s} cy={cy - 14 * s} rx={7 * s} ry={4 * s} fill="#ffffff" opacity={0.85} />
          {/* üst kapak gölgesi */}
          <path d={`M ${cx - 70 * s} ${cy - h * 0.5} Q ${cx} ${cy - h * 1.2} ${cx + 70 * s} ${cy - h * 0.5} L ${cx + 70 * s} ${cy - 80 * s} L ${cx - 70 * s} ${cy - 80 * s} Z`} fill="#000" opacity={0.35} />
        </g>
        {/* alt kapak torbası, kızarık kenar */}
        <path d={`M ${cx - 62 * s} ${cy + 6 * s} Q ${cx} ${cy + h * 0.9 + 14 * s} ${cx + 62 * s} ${cy + 6 * s}`} stroke="#7a3a34" strokeWidth={4} fill="none" />
        <path d={`M ${cx - 56 * s} ${cy + 26 * s} Q ${cx} ${cy + h + 30 * s} ${cx + 56 * s} ${cy + 26 * s}`} stroke="#3a3032" strokeWidth={4} fill="none" opacity={0.7} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <radialGradient id={`${id}ten`} cx="0.5" cy="0.42" r="0.62"><stop offset="0" stopColor="#b2aaa4" /><stop offset="0.55" stopColor="#857c7a" /><stop offset="1" stopColor="#2e2628" /></radialGradient>
        <radialGradient id={`${id}cuk`} cx="0.5" cy="0.5" r="0.5"><stop offset="0.4" stopColor="#1a1012" stopOpacity={0.95} /><stop offset="1" stopColor="#1a1012" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}iris`} cx="0.45" cy="0.4" r="0.6"><stop offset="0" stopColor="#e0b440" /><stop offset="0.7" stopColor="#a87410" /><stop offset="1" stopColor="#5a3a08" /></radialGradient>
        <linearGradient id={`${id}ic`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a0608" /><stop offset="0.5" stopColor="#0a0102" /><stop offset="1" stopColor="#3a0a0c" /></linearGradient>
        <linearGradient id={`${id}alt`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#4aff7a" stopOpacity={0.5} /><stop offset="0.45" stopColor="#4aff7a" stopOpacity={0.12} /><stop offset="0.7" stopColor="#4aff7a" stopOpacity={0} /></linearGradient>
      </defs>
      {/* kırık boynuz kökleri (şakaklarda) */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${sd * 120} -230 Q ${sd * 150} -330 ${sd * 196} -350 L ${sd * 210} -326 Q ${sd * 176} -300 ${sd * 168} -220 Z`} fill="#3a2e26" stroke={O} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M ${sd * 186} -352 L ${sd * 198} -340 L ${sd * 192} -334 L ${sd * 208} -326`} stroke="#d8c8a8" strokeWidth={4} fill="none" />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${sd * (134 + i * 12)} ${-250 - i * 26} q ${sd * 16} -4 ${sd * 26} 6`} stroke="#1a1410" strokeWidth={3} fill="none" />)}
        </g>
      ))}
      {/* alt çene (menteşeden aşağı); önce, kafatasının arkasında */}
      <path d={`M -120 40 Q -136 ${110 + ca} -62 ${172 + ca} Q 0 ${194 + ca} 62 ${172 + ca} Q 136 ${110 + ca} 120 40 Z`} fill="#5a5052" stroke={O} strokeWidth={6} />
      <path d={`M -120 40 Q -136 ${110 + ca} -62 ${172 + ca} Q 0 ${194 + ca} 62 ${172 + ca} Q 136 ${110 + ca} 120 40 Z`} fill={`url(#${id}ten)`} opacity={0.55} />
      {/* kafatası: uzun, şakaklar çökük, elmacık kemikleri çıkık, yanaklar oyuk */}
      <path d="M -140 -130 Q -164 -272 -30 -302 Q 0 -306 30 -302 Q 164 -272 140 -130 Q 172 -64 156 0 Q 146 50 124 92 Q 96 112 60 114 L -60 114 Q -96 112 -124 92 Q -146 50 -156 0 Q -172 -64 -140 -130 Z" fill={`url(#${id}ten)`} stroke={O} strokeWidth={7} />
      {/* yanak oyukları + şakak çökükleri */}
      {[-1, 1].map((sd) => <g key={`y${sd}`}>
        <path d={`M ${sd * 150} -10 Q ${sd * 110} 50 ${sd * 120} 110`} stroke="#3a3032" strokeWidth={22} fill="none" opacity={0.5} strokeLinecap="round" />
        <path d={`M ${sd * 140} -200 Q ${sd * 118} -150 ${sd * 140} -100`} stroke="#3a3032" strokeWidth={16} fill="none" opacity={0.4} strokeLinecap="round" />
        <path d={`M ${sd * 148} -20 Q ${sd * 104} -36 ${sd * 64} -6`} stroke="#d8d0c8" strokeWidth={5} fill="none" opacity={0.35} />
      </g>)}
      {/* şakaklarda mor damarlar, alında kırışıklar */}
      <path d="M -132 -190 q -10 30 6 50 q 10 16 -2 40 M 128 -200 q 14 24 -2 54 q -8 20 6 34" stroke="#4a3a5a" strokeWidth={4} fill="none" opacity={0.8} />
      {[-250, -228, -206].map((y, i) => <path key={i} d={`M ${-70 + i * 6} ${y} Q 0 ${y - 10 + i * 2} ${70 - i * 6} ${y}`} stroke="#4a4042" strokeWidth={3.5} fill="none" opacity={0.7} />)}
      {/* yapışık ıslak saç telleri */}
      {[[-120, -250, -168, -120, -160, 40], [-104, -270, -150, -150, -176, 10], [116, -252, 166, -110, 150, 60], [96, -274, 150, -170, 172, -20]].map(([a, b, c, d, e, f], i) => <path key={i} d={`M ${a} ${b} Q ${c} ${d} ${e} ${f}`} stroke="#0e0909" strokeWidth={4} fill="none" strokeLinecap="round" />)}
      {/* gözler (hafif asimetrik: sağ göz biraz aşağıda, büyük) */}
      {gz(-72, -92, 0.82, 0)}
      {gz(76, -82, 0.9, 1)}
      {/* burun yok: iki dikey yarık */}
      <path d="M -16 -20 Q -22 6 -12 22 M 16 -20 Q 22 6 12 22" stroke="#120808" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M -30 -50 Q 0 -60 30 -50" stroke="#5a5052" strokeWidth={4} fill="none" opacity={0.6} />
      <clipPath id={`${id}kc`}><path d="M -140 -130 Q -164 -272 -30 -302 Q 0 -306 30 -302 Q 164 -272 140 -130 Q 172 -64 156 0 Q 146 50 124 92 Q 96 112 60 114 L -60 114 Q -96 112 -124 92 Q -146 50 -156 0 Q -172 -64 -140 -130 Z" /><path d={`M -120 40 Q -136 ${110 + ca} -62 ${172 + ca} Q 0 ${194 + ca} 62 ${172 + ca} Q 136 ${110 + ca} 120 40 Z`} /></clipPath>
      <g clipPath={`url(#${id}kc)`}>
        <rect x={-220} y={-360} width={440} height={680 + ca} fill={`url(#${id}alt)`} opacity={0.5 * isik} />
        <rect x={-220} y={-360} width={440} height={200} fill="#000" opacity={0.28} />
        <ellipse cx={0} cy={-330} rx={260} ry={120} fill="#000" opacity={0.25} />
      </g>
      {/* AĞIZ: dudaksız, fazla geniş; açılınca yanaklara doğru yırtılır */}
      <path d={`M ${-104 - yir} ${60 - yir * 0.9} Q -60 46 0 50 Q 60 46 ${104 + yir} ${60 - yir * 0.9} Q ${70 + yir * 0.2} ${100 + ca * 0.7} 30 ${140 + ca} Q 0 ${152 + ca} -30 ${140 + ca} Q ${-70 - yir * 0.2} ${100 + ca * 0.7} ${-104 - yir} ${60 - yir * 0.9} Z`} fill={`url(#${id}ic)`} stroke={O} strokeWidth={6} />
      {/* yırtık kenar dokusu */}
      {agiz > 0.1 ? [-1, 1].map((sd) => <path key={`yr${sd}`} d={`M ${sd * 104} ${66} l ${sd * 8} ${-10 * agiz} l ${sd * 6} ${6} l ${sd * 10} ${-14 * agiz} l ${sd * 6} ${8}`} stroke="#5a1012" strokeWidth={4} fill="none" />) : null}
      {/* diş eti + üst dişler: insan dişi ama uzun, düzensiz, bazıları eksik/kırık */}
      <path d={`M -104 ${62} Q 0 ${40} 104 ${62} L 100 ${74} Q 0 ${56} -100 ${74} Z`} fill="#6a1a20" />
      {new Array(15).fill(0).map((_, i) => {
        if (i === 4 || i === 11) return null;
        const x = -91 + i * 13, L = (22 + (i * 37) % 13 + 10 * agiz) * (i === 7 ? 1.25 : 1), y0 = 64 - Math.abs(x) * 0.1;
        return <path key={`u${i}`} d={`M ${x - 6} ${y0} L ${x - 5} ${y0 + L} Q ${x} ${y0 + L + 4} ${x + 5} ${y0 + L - 2} L ${x + 6} ${y0} Z`} fill={i % 3 === 0 ? "#c8b88a" : "#e6dcc0"} stroke={O} strokeWidth={2} />;
      })}
      {/* alt dişler: çenenin dibinde kavisli, seyrek, eğri */}
      {new Array(9).fill(0).map((_, i) => {
        if (i === 3) return null;
        const u = (i - 4) / 4, x = u * 44, y0 = 142 + ca - Math.abs(u) * (18 + ca * 0.25), L = 16 + (i * 29) % 9 + 6 * agiz, a2 = u * 14;
        return <path key={`a${i}`} transform={`rotate(${a2} ${x} ${y0})`} d={`M ${x - 5} ${y0} L ${x - 4.5} ${y0 - L} Q ${x} ${y0 - L - 4} ${x + 4.5} ${y0 - L + 2} L ${x + 5} ${y0} Z`} fill={i % 3 === 1 ? "#b8a880" : "#d8ceb2"} stroke={O} strokeWidth={2} />;
      })}
      {/* uzun, koyu dil (açılınca) + salya iplikleri */}
      {agiz > 0.2 ? <path d={`M -30 ${150 + ca * 0.8} Q 0 ${70 + ca * 0.6 + tit * 4} 34 ${150 + ca * 0.8} Q 10 ${170 + ca * 0.85} -30 ${150 + ca * 0.8} Z`} fill="#4a0e14" opacity={0.9} /> : null}
      {agiz > 0.15 ? [-70, -30, 18, 62].map((x, i) => <path key={`s${i}`} d={`M ${x} ${80} Q ${x + tit * (i - 1.5)} ${100 + ca * 0.5} ${x + (i - 1.5) * 6} ${130 + ca * 0.9}`} stroke="#c8d0c8" strokeWidth={1.4} fill="none" opacity={0.45} />) : null}
      {/* alt ışık (monitör yeşili) + kenar karanlık */}
    </g>
  );
};

/** çatlak çatal toynak (taban 0,0) */
const Toynak: React.FC<{ x: number; y: number; s?: number; ayna?: boolean }> = ({ x, y, s = 1, ayna }) => (
  <g transform={`translate(${x} ${y}) scale(${(ayna ? -1 : 1) * s} ${s})`}>
    <path d="M -50 -70 Q -58 -24 -54 0 L -6 0 Q -4 -34 -8 -70 Z" fill="#1a1214" stroke={O} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 2 -70 Q 0 -34 4 0 L 50 0 Q 56 -26 46 -70 Z" fill="#221a1c" stroke={O} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -34 -56 L -28 -14 M 24 -60 L 30 -22 M 38 -44 L 32 -30" stroke="#4a3c3e" strokeWidth={3} />
    <path d="M -52 -70 Q 0 -86 48 -70" stroke="#2a2022" strokeWidth={12} fill="none" />
  </g>
);

/** kıllı keçi bacağı (önden-yarı profil): kalça -> öne diz -> geriye kırılan topuk -> uzun inik -> toynak */
const KeciBacak: React.FC<{ sd: number; y0: number }> = ({ sd, y0 }) => {
  const kil = (pts: number[][]) => pts.map(([x, y], i) => <path key={i} d={`M ${x} ${y} l ${sd * (i % 2 ? 26 : 18)} ${14 + (i % 3) * 6} l ${sd * -8} ${-4}`} stroke="#1a1416" strokeWidth={5} fill="none" />);
  return (
    <g>
      {/* uyluk (kalın, kıllı) */}
      <path d={`M ${sd * 30} ${y0} Q ${sd * 230} ${y0 + 60} ${sd * 210} ${y0 + 300} Q ${sd * 190} ${y0 + 360} ${sd * 120} ${y0 + 350} Q ${sd * 40} ${y0 + 200} ${sd * 30} ${y0} Z`} fill="#2e2628" stroke={O} strokeWidth={6} />
      {kil([[sd * 200, y0 + 80], [sd * 214, y0 + 140], [sd * 212, y0 + 200], [sd * 200, y0 + 260], [sd * 180, y0 + 320]])}
      {/* topuk (geriye kırılır) -> inik */}
      <path d={`M ${sd * 200} ${y0 + 300} Q ${sd * 230} ${y0 + 420} ${sd * 150} ${y0 + 520} L ${sd * 104} ${-80} L ${sd * 70} ${-80} L ${sd * 108} ${y0 + 520} Q ${sd * 120} ${y0 + 420} ${sd * 120} ${y0 + 350} Z`} fill="#3a3234" stroke={O} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${sd * 168} ${y0 + 440} q ${sd * 14} 30 ${sd * -4} 60`} stroke="#1a1416" strokeWidth={4} fill="none" />
      {kil([[sd * 108, -120], [sd * 100, -150]])}
      <Toynak x={sd * 88} y={0} s={1.0} ayna={sd < 0} />
    </g>
  );
};

/** tam boy (karanlıkta; alttan yeşil, yandan soğuk kenar ışığı) */
export const Toynakli: React.FC<{ agiz?: number; kafaAci?: number; t?: number; uzan?: number; id?: string; bak?: number }> = ({ agiz = 0, kafaAci = -38, t = 0, uzan = 0, id = "ty", bak = 0 }) => {
  const nf = Math.sin(t * 2.4) * 8;
  const gY = -860;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}gov`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a6a78" /><stop offset="0.18" stopColor="#2a2426" /><stop offset="0.85" stopColor="#1e1a1c" /><stop offset="1" stopColor="#3a5a44" /></linearGradient>
        <linearGradient id={`${id}onl`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7a9aa8" /><stop offset="0.2" stopColor="#4a5e5c" /><stop offset="0.8" stopColor="#34443f" /><stop offset="1" stopColor="#4a7a5a" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={280} ry={36} fill="#000" opacity={0.6} />
      <KeciBacak sd={-1} y0={gY} />
      <KeciBacak sd={1} y0={gY} />
      {/* kambur gövde */}
      <g transform={`translate(0 ${nf * 0.4})`}>
        <path d={`M -170 ${gY + 40} Q -260 -1150 -230 -1360 Q -130 -1490 0 -1500 Q 130 -1490 230 -1360 Q 260 -1150 170 ${gY + 40} Z`} fill={`url(#${id}gov)`} stroke={O} strokeWidth={6} />
        {/* yırtık hasta önlüğü (karanlıkta grimsi yeşil), lekeler */}
        <path d={`M -200 -1370 Q -80 -1450 0 -1430 Q 80 -1450 200 -1370 L 216 -1060 Q 222 -880 240 -740 L 176 -780 L 140 -700 L 84 -760 L 30 -660 L -24 -740 L -80 -670 L -124 -748 L -176 -700 L -224 -770 Q -206 -890 -176 -1060 Z`} fill={`url(#${id}onl)`} stroke={O} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={80} cy={-900} rx={70} ry={96} fill="#2a140e" opacity={0.6} />
        <ellipse cx={-96} cy={-800} rx={46} ry={34} fill="#2a140e" opacity={0.55} />
        {/* yan yırtıktan kaburgalar */}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M -226 ${-1230 + i * 72} q 54 -12 96 6`} stroke="#0e0a0b" strokeWidth={6} fill="none" />)}
        {[0, 1, 2, 3].map((i) => <path key={`r${i}`} d={`M -226 ${-1226 + i * 72} q 54 -12 96 6`} stroke="#7a8a98" strokeWidth={2} fill="none" opacity={0.5} />)}
        {/* boyunda sarkan sargı + kopuk monitör kabloları */}
        <path d="M -60 -1420 q -40 160 -10 330" stroke="#8a8270" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M 40 -1410 q 60 140 26 300" stroke="#b8a8a0" strokeWidth={5} fill="none" />
        <circle cx={66} cy={-1110} r={12} fill="#b8b8b0" stroke={O} strokeWidth={3} />
      </g>
      {/* kollar: kemikli, dirsek çıkık, çok uzun; çatal parmaklı eller */}
      {[-1, 1].map((sd) => {
        const sx = sd * 220, sy = -1350 + nf * 0.4, ex = sd * 320, ey = -1020, hx = sd * 280, hy = -640;
        return (
          <g key={`k${sd}`}>
            <path d={`M ${sx} ${sy} Q ${ex + sd * 40} ${ey - 140} ${ex} ${ey} Q ${hx + sd * 30} ${hy - 220} ${hx} ${hy}`} stroke={O} strokeWidth={66} fill="none" strokeLinecap="round" />
            <path d={`M ${sx} ${sy} Q ${ex + sd * 40} ${ey - 140} ${ex} ${ey} Q ${hx + sd * 30} ${hy - 220} ${hx} ${hy}`} stroke="#2a2426" strokeWidth={54} fill="none" strokeLinecap="round" />
            <path d={`M ${sx + sd * 22} ${sy} Q ${ex + sd * 62} ${ey - 140} ${ex + sd * 22} ${ey}`} stroke={sd < 0 ? "#6a7a8a" : "#3a6a4a"} strokeWidth={6} fill="none" opacity={0.8} />
            <circle cx={ex} cy={ey} r={30} fill="#2a2426" stroke={O} strokeWidth={5} />
            {/* el: avuç + iki uzun, boğumlu, toynak uçlu parmak */}
            <g transform={`translate(${hx} ${hy}) rotate(${sd * -6})`}>
              <path d="M -40 -20 Q -46 36 -28 70 L 28 70 Q 46 36 40 -20 Z" fill="#2e2628" stroke={O} strokeWidth={5} />
              {[-1, 1].map((f) => (
                <g key={f}>
                  <path d={`M ${f * 16 - 17} 64 Q ${f * 16 - 22} 160 ${f * 16 - 12} 220 L ${f * 16 + 12} 220 Q ${f * 16 + 22} 160 ${f * 16 + 17} 64 Z`} fill="#342c2e" stroke={O} strokeWidth={5} />
                  <path d={`M ${f * 16 - 14} 120 q 14 6 28 0 M ${f * 16 - 14} 170 q 14 6 28 0`} stroke="#0e0a0b" strokeWidth={3} fill="none" />
                  <path d={`M ${f * 16 - 13} 216 Q ${f * 16 - 16} 262 ${f * 16} 276 Q ${f * 16 + 16} 262 ${f * 16 + 13} 216 Z`} fill="#140e10" stroke={O} strokeWidth={4} />
                </g>
              ))}
            </g>
          </g>
        );
      })}
      {/* boyun (öne uzanır) + yana kırık kafa */}
      <g transform={`translate(${20 * uzan} ${-1440 + nf * 0.5 + 160 * uzan})`}>
        {/* boyun göğsün üstünden ÖNE ve AŞAĞI sarkar; kafa omuz hizasının altında, yana kırık */}
        <path d="M -60 -40 Q -80 80 -40 200 L 50 200 Q 60 80 60 -40 Z" fill="#2a2426" stroke={O} strokeWidth={6} />
        {[0, 1, 2].map((i) => <path key={i} d={`M -46 ${30 + i * 50} q 40 10 84 0`} stroke="#0e0a0b" strokeWidth={4} fill="none" />)}
        <g transform={`translate(0 330) rotate(${kafaAci}) scale(${0.62 + 0.6 * uzan})`}><KeciYuz agiz={agiz} t={t} id={`${id}y`} bak={bak} /></g>
      </g>
    </g>
  );
};
