import React from "react";

/* =====================================================================================
 * 7/24 B16 el eşyaları (GENEL; Inserts16 Esya bunları da çizer, q.tutL/tutR ile ele verilir). Orijin = kavrama noktası, rig birimi
 * (1 m ≈ 507 birim). a: eşyanın dönüşü (derece); dökme/su akışı ekranda HEP aşağı düşer (dönüşten bağımsız).
 *  tas | tasDolu | tasDok (tam dökme, kalın su) | tasSuz (ince şerit) | tasBos (ters, boş): pirinç hamam tası (kenarından tutulur)
 *  kese (el keseleme eldiveni, avucu örter) · gazete (açık, okunmaz uydurma) · baston · tespih · file (file çanta, sebzeli) · simitTabla
 * ===================================================================================== */
const O = "#1b1410";

const Tas: React.FC<{ su: number; akis: number }> = ({ su, akis }) => (
  <g>
    <path d="M 0 0 Q 4 46 56 52 Q 108 46 112 0 Z" fill="#b8842e" stroke={O} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 12 16 Q 56 30 100 16" stroke="#7a5418" strokeWidth={3} fill="none" opacity={0.7} />
    <path d="M 14 22 Q 20 40 44 46" stroke="#f6dc8a" strokeWidth={6} fill="none" opacity={0.75} strokeLinecap="round" />
    <ellipse cx={56} cy={0} rx={56} ry={11} fill="#d6a446" stroke={O} strokeWidth={4} />
    {su > 0 ? <ellipse cx={56} cy={2} rx={46 * su} ry={7 * su} fill="#bfe2ea" opacity={0.85} /> : <ellipse cx={56} cy={2} rx={44} ry={6} fill="#8a5e1e" />}
    {/* göbek kabartması (dipte) */}
    <circle cx={56} cy={38} r={6} fill="#e8c060" stroke={O} strokeWidth={2} />
    {akis > 0 ? null : null}
  </g>
);

export const esya80 = (n: string, x: number, y: number, s: number, a: number): React.ReactNode | null => {
  const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`;
  if (n.startsWith("tas")) {
    const su = n === "tasDolu" ? 1 : n === "tasDok" ? 0.6 : n === "tasSuz" ? 0.4 : 0;
    const akis = n === "tasDok" ? 1 : n === "tasSuz" ? 0.35 : 0;
    // tas kenarı orijinin solunda: el sol kenarı tutar (x 0), ağız sağda; dökülen su ağzın en alçak noktasından ekranda dikey düşer
    const r = (a * Math.PI) / 180;
    const sx = x + Math.cos(r) * 112 * s, sy = y + Math.sin(r) * 112 * s;   // ağız ucu (dünya px)
    const L = 260 * s, w = (6 + 20 * akis) * s;
    return (
      <g>
        <g transform={tr}><Tas su={su} akis={akis} /></g>
        {akis > 0 ? (
          <g>
            <path d={`M ${sx - w / 2} ${sy} Q ${sx - w * 0.3} ${sy + L * 0.5} ${sx - w * 0.15} ${sy + L} L ${sx + w * 0.15} ${sy + L} Q ${sx + w * 0.3} ${sy + L * 0.5} ${sx + w / 2} ${sy} Z`} fill="#dff4fa" opacity={0.72} />
            <path d={`M ${sx - w * 0.15} ${sy + 4 * s} V ${sy + L * 0.9}`} stroke="#ffffff" strokeWidth={Math.max(1, 3 * s)} opacity={0.8} />
            {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={sx + (i - 2) * 9 * s} cy={sy + L + ((i * 37) % 23) * s} r={(3 + (i % 2) * 2) * s} fill="#eaf8fc" opacity={0.7} />)}
          </g>
        ) : null}
      </g>
    );
  }
  if (n === "kese")
    return (
      <g transform={tr}>
        <path d="M -34 40 L -38 -40 Q -36 -78 0 -80 Q 36 -78 38 -40 L 34 40 Z" fill="#5a3a2a" stroke={O} strokeWidth={4} strokeLinejoin="round" />
        {new Array(24).fill(0).map((_, i) => <circle key={i} cx={-28 + (i % 6) * 11} cy={-64 + Math.floor(i / 6) * 24 + (i % 2) * 6} r={2.4} fill="#8a6650" />)}
        <path d="M -36 30 L 36 30" stroke="#c8a070" strokeWidth={6} />
      </g>
    );
  if (n === "gazete")
    return (
      <g transform={tr}>
        <path d="M -150 -100 L 0 -110 L 0 110 L -150 100 Z" fill="#e8e2d0" stroke={O} strokeWidth={3} />
        <path d="M 0 -110 L 150 -100 L 150 100 L 0 110 Z" fill="#f2ecdc" stroke={O} strokeWidth={3} />
        <rect x={-136} y={-88} width={120} height={22} fill="#3a3632" opacity={0.85} />
        <rect x={14} y={-86} width={70} height={52} fill="#9a948a" opacity={0.7} />
        {new Array(8).fill(0).map((_, i) => <path key={i} d={`M -136 ${-52 + i * 16} H -16 M 14 ${-22 + i * 14} H 136`} stroke="#6a665e" strokeWidth={3} opacity={0.6} />)}
      </g>
    );
  if (n === "baston")
    return (
      <g transform={tr}>
        <path d="M 0 -6 Q 0 -40 -30 -40 Q -52 -38 -50 -18" stroke="#3a2416" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M 0 -6 L 6 420" stroke="#3a2416" strokeWidth={13} strokeLinecap="round" />
        <path d="M 4 400 L 6 422" stroke="#b8b0a0" strokeWidth={14} />
      </g>
    );
  if (n === "tespih")
    return (
      <g transform={tr}>
        {new Array(17).fill(0).map((_, i) => { const u = i / 16; const ax = Math.sin(u * Math.PI * 2) * 22, ay = 10 + u * 0 + Math.sin(u * Math.PI) * 110; return <circle key={i} cx={ax} cy={ay} r={6} fill="#7a1e1e" stroke={O} strokeWidth={1.5} />; })}
        <path d="M 0 118 L 0 150" stroke="#7a1e1e" strokeWidth={4} />
        <circle cx={0} cy={156} r={7} fill="#c89a3a" stroke={O} strokeWidth={1.5} />
      </g>
    );
  if (n === "file")
    return (
      <g transform={tr}>
        <path d="M -10 0 Q -40 30 -50 90 M 10 0 Q 40 30 50 90" stroke="#d8c8a0" strokeWidth={4} fill="none" />
        <circle cx={-18} cy={120} r={26} fill="#d84a2a" stroke={O} strokeWidth={3} />
        <circle cx={18} cy={128} r={24} fill="#e8d06a" stroke={O} strokeWidth={3} />
        <path d="M -20 96 Q 30 70 40 140" stroke="#4a8a3a" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M -60 90 Q -70 170 0 176 Q 70 170 60 90 Z" fill="none" stroke="#d8c8a0" strokeWidth={4} />
        {[-40, -20, 0, 20, 40].map((xx) => <path key={xx} d={`M ${xx} 92 L ${xx * 0.6} 172`} stroke="#d8c8a0" strokeWidth={2.5} />)}
        {[110, 135, 158].map((yy) => <path key={yy} d={`M -62 ${yy} Q 0 ${yy + 10} 62 ${yy}`} stroke="#d8c8a0" strokeWidth={2.5} fill="none" />)}
      </g>
    );
  if (n === "simitTabla")
    return (
      <g transform={tr}>
        <ellipse cx={0} cy={0} rx={150} ry={34} fill="#8a6a44" stroke={O} strokeWidth={4} />
        {[[-90, -14], [-40, -22], [10, -20], [60, -16], [100, -8], [-64, -36], [-10, -40], [40, -38], [84, -30], [16, -56], [-36, -54]].map(([xx, yy], i) => (
          <g key={i}><ellipse cx={xx} cy={yy} rx={30} ry={13} fill="#b8702e" stroke={O} strokeWidth={3} /><ellipse cx={xx} cy={yy} rx={12} ry={4} fill="#5a3a1c" />
            {[0, 1, 2, 3].map((k) => <circle key={k} cx={xx - 18 + k * 12} cy={yy - 6 + (k % 2) * 4} r={1.8} fill="#f4e6b8" />)}</g>
        ))}
      </g>
    );
  // B16 P2: cam su şişesi (80'ler, kapaklı; "Kaynak Suyu" uydurma etiket). suSise = kapalı, bulanık; suSiseAcik = kapak açık.
  // Orijin = kavrama (şişe gövdesinin ortası), boyun YUKARI (−y). Boy ~150 birim (≈0,3 m).
  if (n === "suSise" || n === "suSiseAcik")
    return (
      <g transform={tr}>
        <path d="M -30 70 L -30 -20 Q -30 -40 -14 -52 L -12 -82 L 12 -82 L 14 -52 Q 30 -40 30 -20 L 30 70 Q 0 78 -30 70 Z" fill="#cfe0d4" stroke={O} strokeWidth={4} strokeLinejoin="round" opacity={0.95} />
        <path d="M -26 66 L -26 -14 Q -26 -30 -12 -42 L 12 -42 Q 26 -30 26 -14 L 26 66 Q 0 72 -26 66 Z" fill="#b8a874" opacity={0.55} />
        <ellipse cx={0} cy={62} rx={24} ry={6} fill="#8a7046" opacity={0.85} />
        <rect x={-30} y={-6} width={60} height={34} fill="#e8dcb4" stroke={O} strokeWidth={3} />
        <rect x={-30} y={-6} width={60} height={8} fill="#2f6fa8" />
        <path d="M -20 12 h 40 M -16 20 h 32" stroke="#4a5a7a" strokeWidth={3} />
        <path d="M -18 -30 Q -22 10 -20 56" stroke="#ffffff" strokeWidth={6} opacity={0.45} fill="none" strokeLinecap="round" />
        {n === "suSise" ? <rect x={-14} y={-92} width={28} height={13} rx={2} fill="#c8c4b8" stroke={O} strokeWidth={3} /> : <ellipse cx={0} cy={-82} rx={12} ry={4} fill="#9ab0a4" stroke={O} strokeWidth={2.5} />}
      </g>
    );
  // B16 P2: kâğıt çay paketi (uydurma marka yok; kırmızı-sarı kutu)
  if (n === "cayPaket")
    return (
      <g transform={tr}>
        <rect x={-34} y={-60} width={68} height={96} rx={3} fill="#c8302a" stroke={O} strokeWidth={4} />
        <rect x={-34} y={-20} width={68} height={30} fill="#e8b830" />
        <path d="M -20 -5 h 40" stroke="#5a2a10" strokeWidth={6} />
        <path d="M -34 -60 L -26 -70 L 42 -70 L 34 -60" fill="#9a2420" stroke={O} strokeWidth={3} strokeLinejoin="round" />
      </g>
    );
  return null;
};
