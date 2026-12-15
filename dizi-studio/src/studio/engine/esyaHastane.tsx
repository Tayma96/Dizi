/* =====================================================================================
 * HASTANE / GÜNDELİK EL EŞYALARI (GENEL; Inserts16 Esya -> esyaHastane; q.tutL/tutR ile ele verilir). B20'de yazıldı.
 * Orijin = kavrama noktası, rig birimi (1 cm ≈ 5,07 birim), a = dönüş (°), ayna = sol el.
 *   yuzluk      : tek 100 TL (sade, özgün çizim: turkuaz-mavi, büyük "100", portre yeri yalnız oval filigran), kısa kenarından tutulur
 *   yuzluk2     : iki 100 TL, hafif yelpaze; sağ alt köşeden tutulur, sol üst köşe karşı ele denk gelir (iki elle gösterme)
 *   yuzlukKatli : ikiye katlanmış iki yüzlük (avuçta / yastık altından çıkarken)
 *   ilacKutu    : karton ilaç kutusu (barkodlu)  ·  dosya: hasta dosyası (açık yeşil karton, etiket)  ·  resimDefteri: spiralli defter (kapalı)
 *   brosurEl    : katlı broşür (Altın Kalp)  ·  altinKalp: altın kalp kolye ucu (zincir avuç dışına sarkar)  ·  celikKap: paslanmaz yemek kabı
 * ===================================================================================== */
import React from "react";
import { Brosur, ResimDefteri } from "../sets/hastaneGorsel";

const O = "#1e1a18";
const CM = 5.07;

const Yuzluk: React.FC<{ x?: number; y?: number; a?: number; id: string }> = ({ x = 0, y = 0, a = 0, id }) => {
  const w = 16 * CM, h = 7.4 * CM;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7ec8c8" /><stop offset="0.55" stopColor="#5aa6c0" /><stop offset="1" stopColor="#7a98c8" /></linearGradient></defs>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={2} fill={`url(#${id}g)`} stroke={O} strokeWidth={2.4} />
      <rect x={-w / 2 + 4} y={-h / 2 + 4} width={w - 8} height={h - 8} rx={1.5} fill="none" stroke="#2a5a7a" strokeWidth={1.2} opacity={0.7} />
      <ellipse cx={w * 0.2} cy={0} rx={h * 0.28} ry={h * 0.34} fill="#cfe8ea" opacity={0.55} stroke="#3a6a8a" strokeWidth={1} />
      <text x={-w / 2 + 8} y={-h / 2 + 15} fontFamily="Arial, sans-serif" fontWeight={900} fontSize={13} fill="#1e3e5e">100</text>
      <text x={w / 2 - 8} y={h / 2 - 6} textAnchor="end" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={11} fill="#1e3e5e">100</text>
      <text x={-w * 0.12} y={4} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={6} fill="#1e3e5e" letterSpacing={0.6}>TÜRK LİRASI</text>
      {[-10, -4, 2].map((dy, i) => <path key={i} d={`M ${-w / 2 + 10} ${dy + 8} q 12 -4 24 0 t 24 0`} stroke="#3a7a9a" strokeWidth={0.8} fill="none" opacity={0.5} />)}
    </g>
  );
};

export const esyaHastane = (n: string, x: number, y: number, s: number, a: number, ten?: string, ayna = false): React.ReactNode | null => {
  const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`;
  const mir = ayna ? "scale(-1 1)" : "";
  const parmak = ten ? <g>{[0, 1, 2].map((i) => <rect key={i} x={-7} y={-9 + i * 7} width={15} height={7} rx={3.5} fill={ten} stroke={O} strokeWidth={1.8} />)}</g> : null;
  switch (n) {
    case "yuzluk":
      return <g transform={`${tr} ${mir}`}><Yuzluk x={-38} y={-6} a={-4} id={`yz${x | 0}`} />{parmak}</g>;
    case "yuzluk2":
      return <g transform={`${tr} ${mir}`}><Yuzluk x={-40} y={-24} a={-10} id={`yzA${x | 0}`} /><Yuzluk x={-34} y={-12} a={2} id={`yzB${x | 0}`} />{parmak}</g>;
    case "yuzlukKatli":
      return <g transform={`${tr} ${mir}`}><g transform="scale(0.5 1)"><Yuzluk x={-6} y={-4} a={-3} id={`yzK${x | 0}`} /></g><path d="M -26 -24 L -26 16" stroke="#2a5a7a" strokeWidth={1.5} /></g>;
    case "ilacKutu":
      return (
        <g transform={`${tr} ${mir}`}>
          <rect x={-10} y={-48} width={58} height={36} rx={2} fill="#f4f2ee" stroke={O} strokeWidth={2.4} />
          <rect x={-10} y={-48} width={58} height={9} fill="#3a7ac8" />
          <rect x={22} y={-34} width={22} height={14} fill="#ffffff" stroke="#3a3a3a" strokeWidth={0.6} />
          {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={23.5 + i * 1.9} y={-33} width={i % 3 ? 0.9 : 1.4} height={10} fill="#1a1a1a" />)}
          <rect x={-6} y={-34} width={22} height={2.4} fill="#8a8a8a" /><rect x={-6} y={-29} width={16} height={2.4} fill="#8a8a8a" />
          {parmak}
        </g>
      );
    case "dosya":
      return (
        <g transform={`${tr} ${mir}`}>
          <path d="M -12 -64 L 96 -60 L 92 76 L -14 72 Z" fill="#b8d0a0" stroke={O} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M -8 -62 L 92 -58" stroke="#f4f2ea" strokeWidth={6} />
          <rect x={30} y={-46} width={44} height={16} fill="#f8f6ee" stroke={O} strokeWidth={1.2} transform="rotate(2 52 -38)" />
          <text x={52} y={-34.5} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={7.5} fill="#1a1a1a" transform="rotate(2 52 -38)">ECE YILDIZ</text>
          <text x={52} y={-24} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={5.5} fill="#3a3a3a">7. SERVİS · 24</text>
          {parmak}
        </g>
      );
    case "resimDefteri":
      return <g transform={`${tr} ${mir}`}><g transform="translate(-10 -70) scale(0.55)"><rect x={-4} y={0} width={108} height={124} rx={3} fill="#3a5a8a" stroke={O} strokeWidth={4} /><g transform="translate(0 4)"><ResimDefteri w={100} h={120} sayfa="bos" /></g></g>{parmak}</g>;
    case "resimDefteriAcik":
      return <g transform={`${tr} ${mir}`}><g transform="translate(-60 -80)"><ResimDefteri w={110} h={132} sayfa="cizim" /></g>{parmak}</g>;
    case "brosurEl":
      return <g transform={`${tr} ${mir}`}><g transform="translate(-6 -76) rotate(-4)"><Brosur w={50} h={70} hal="brosur" id={`be${x | 0}`} /></g>{parmak}</g>;
    case "altinKalp":
      return (
        <g transform={`${tr} ${mir}`}>
          <path d="M 4 6 Q 10 30 -2 44 Q -10 54 -2 62" stroke="#d8b040" strokeWidth={1.6} fill="none" strokeDasharray="2 1.5" />
          <g transform="translate(-4 -14) scale(1.15)">
            <path d="M 12 0 C 12 -7 2 -8 1 -1 C 0 -8 -10 -7 -10 0 C -10 7 1 13 1 16 C 1 13 12 7 12 0 Z" fill="#e8b830" stroke="#7a5410" strokeWidth={1.6} />
            <path d="M -6 -2 Q -3 -6 0 -2" stroke="#fff6c8" strokeWidth={1.4} fill="none" />
          </g>
        </g>
      );
    case "celikKap":
      return (
        <g transform={`${tr} ${mir}`}>
          <ellipse cx={20} cy={-6} rx={46} ry={14} fill="#c8ccd0" stroke={O} strokeWidth={2.4} />
          <ellipse cx={20} cy={-9} rx={38} ry={9} fill="#9aa0a6" />
          <path d="M -24 -4 Q 20 12 64 -4" stroke="#ffffff" strokeWidth={3} opacity={0.6} fill="none" />
          {parmak}
        </g>
      );
    default:
      return null;
  }
};
