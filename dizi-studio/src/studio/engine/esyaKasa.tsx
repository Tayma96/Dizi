/* =====================================================================================
 * KASA / MARKET ALIŞVERİŞİ EŞYALARI (GENEL; B17 P3 "kasa" için yazıldı, bölümden bağımsız).
 * 1) EL EŞYALARI (Inserts16 Esya -> esyaKasa; q.tutL/tutR ile ele verilir). Orijin = kavrama noktası, rig birimi (1 m ≈ 507 birim),
 *    a = dönüş (°). Eşya elin ÜSTÜNE çizilir: kavrayan parmaklar (ten verilince) eşyanın üstünde ayrıca çizilir, eşya havada durmaz.
 *     barkodOkuyucu | barkodOkuyucuIsik : tabanca tipi el okuyucusu (sap avuçta, burun +x; Isik: kırmızı tarama çizgisi + yelpaze)
 *     sigaraPaket  : markasız düz paket (Türkiye düz ambalajı: koyu zeytin, büyük uyarı fotoğrafı alanı, "SİGARA ÖLDÜRÜR")
 *     posetKatli   : katlanmış ince naylon poşet (avuçta)
 *     posetAcik | posetDolu : saplarından tutulan yarı şeffaf beyaz market poşeti (aşağı sarkar); dolu: içte küçük paket belli
 * 2) DÜNYA KATMANI (Inserts18 "yan": <KasaEsyaW p tg />), dünya metresiyle her kamerada doğru yerde:
 *     p.kasaEsya [{tur, X, Z, Y?, t0?, t1?, w?, h?, d?}] tezgâh üstünde duran eşya (Y varsayılan 0.95 = tezgâh üstü; X,Z taban merkezi):
 *       kagitHavlu (12'li koli: 3×2 rulo × 2 kat, naylon ambalaj, bant) · sigara (yatık düz paket) · posetDeste (katlı poşetler)
 *     p.barkodIsik [[t0, t1, X, Y, Z, gen_m]] dünyadaki ürünün üstünde kırmızı tarama çizgisi (okuyucu ürüne tutulunca)
 * 3) EKRAN KOLU (<EkranKollar p tg />): kadraj kenarından giren kol + anatomik el (POV / omuz üstü planda öndeki kişinin uzanan eli).
 *     p.ekranKol [{kok [[t,x,y]], el [[t,x,y]], g [[t,0..1]] (görünürlük), poz [[t,"tut"|"rahat"|...]], esya [[t, ad|null]],
 *                  u (el boyu px), s (eşya ölçeği = karakter ölçeği/1000), ten, golge, tirnak, cizgi, ayna, islak 0..1, kalin (kol kalınlığı px)}]
 *     Eşya, ondan önce elde tutan karakterin eliyle aynı ekran noktasına ve ölçeğe verilirse el değiştirme sıçramasız olur.
 * ===================================================================================== */
import React from "react";
import { ElAnatomik } from "./el";
import { Urun, URUN_BOY } from "./urun2d";
import { basamak, kf, kf1, type Prm } from "./anahtar";
import { yanD, yanKamKonum, yanP } from "../sets/market724yan";

const O = "#18161a";
type V3 = [number, number, number];

/* ------------------------------------------------------------------ 1) el eşyaları */
const parmakBant = (ten: string, ys: number[], x0: number, w: number, h: number, ayna: boolean) => (
  <g transform={ayna ? "scale(-1 1)" : undefined}>
    {ys.map((yy, i) => <rect key={i} x={x0} y={yy} width={w - Math.abs(i - 1.2) * 2} height={h} rx={h / 2} fill={ten} stroke={O} strokeWidth={2.2} />)}
    {ys.slice(0, -1).map((yy, i) => <path key={`k${i}`} d={`M ${x0 + w * 0.45} ${yy + 2} l 0 ${h - 4}`} stroke={O} strokeWidth={1} opacity={0.3} />)}
  </g>
);

export const esyaKasa = (n: string, x: number, y: number, s: number, a: number, ten?: string, ayna = false): React.ReactNode | null => {
  // B18 P1 (genel): market ürünleri elde (urun2d; kavrama noktası ürünün ortası, 1 cm = 5,07 rig birimi)
  if (URUN_BOY[n]) { const hh = URUN_BOY[n][1] * 5.07 * s; return <Urun tur={n} v={2} x={x} y={y + hh * 0.5} s={5.07 * s} a={a} />; }
  const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`;
  const mir = ayna ? "scale(-1 1)" : "";
  if (n === "barkodOkuyucu" || n === "barkodOkuyucuIsik") {
    const isik = n === "barkodOkuyucuIsik";
    // sap avuçta (orijin), kafa sapın üstünde öne (+x) uzanır, burun hafif aşağı; kablo sapın altından kıvrılarak iner
    return (
      <g transform={`${tr} ${mir} scale(0.82)`}>
        <path d="M -6 30 Q -14 70 -40 92 Q -70 112 -64 160" stroke="#1a1c20" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -6 30 Q -14 70 -40 92 Q -70 112 -64 160" stroke="#4a4e56" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
        {/* sap */}
        <path d="M -16 -16 L 12 -16 L 16 30 Q 2 38 -12 32 Z" fill="#2a2d33" stroke={O} strokeWidth={3} strokeLinejoin="round" />
        {/* kafa: arkadan öne genişler, burun (pencere) öne-aşağı */}
        <path d="M -30 -42 Q -34 -18 -14 -14 L 58 -10 Q 74 -10 76 -26 L 74 -52 Q 70 -62 56 -60 L -18 -56 Q -30 -54 -30 -42 Z" fill="#33363d" stroke={O} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -24 -48 L 54 -54" stroke="#6a707a" strokeWidth={3} opacity={0.6} strokeLinecap="round" />
        {/* tetik */}
        <path d="M 12 -12 Q 22 -2 14 8" stroke="#c8a020" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* tarama penceresi */}
        <path d="M 70 -50 L 77 -48 L 78 -14 L 70 -13 Z" fill={isik ? "#ff3a2a" : "#4a1012"} stroke={O} strokeWidth={2} />
        {isik ? (
          <g style={{ mixBlendMode: "screen" }}>
            <path d="M 78 -46 L 190 -78 L 190 26 L 78 -14 Z" fill="#ff2a1a" opacity={0.16} />
            <path d="M 186 -80 L 186 28" stroke="#ff3a2a" strokeWidth={4} opacity={0.95} strokeLinecap="round" />
            <path d="M 186 -80 L 186 28" stroke="#ffb0a0" strokeWidth={1.5} opacity={0.9} />
            <circle cx={74} cy={-31} r={14} fill="#ff4a3a" opacity={0.5} />
          </g>
        ) : null}
        <circle cx={-18} cy={-36} r={3.5} fill={isik ? "#5aff7a" : "#2a5a32"} />
        {/* kavrayan parmaklar sapın önünde (sırtları), başparmak kafanın yanında */}
        {ten ? <g>
          {[-8, 3, 14].map((yy, i) => <rect key={i} x={-22} y={yy} width={34 - i * 2} height={11} rx={5.5} fill={ten} stroke={O} strokeWidth={2.2} />)}
          <path d="M -26 -20 Q -10 -30 8 -24 Q 12 -18 4 -14 Q -12 -14 -24 -10 Z" fill={ten} stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
        </g> : null}
      </g>
    );
  }
  if (n === "sigaraPaket") {
    // kısa paket ~5,5 × 8,5 cm (28 × 43 birim); başparmak ile parmaklar arasında, orijin = kavrama (paketin alt yarısı)
    return (
      <g transform={`${tr} ${mir}`}>
        <rect x={-15} y={-38} width={30} height={46} rx={2} fill="#4a4a2e" stroke={O} strokeWidth={2.4} />
        <rect x={-15} y={-38} width={30} height={9} fill="#3e3e26" stroke={O} strokeWidth={1.6} />
        {/* uyarı fotoğrafı (bulanık, koyu kırmızımsı) + beyaz bant yazı */}
        <rect x={-12} y={-27} width={24} height={16} fill="#6a3a34" />
        <rect x={-12} y={-27} width={24} height={16} fill="#2a1a18" opacity={0.35} />
        <rect x={-12} y={-10} width={24} height={7} fill="#f2f0ea" />
        <text x={0} y={-4.6} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={4.6} fill="#1a1a1a">SİGARA ÖLDÜRÜR</text>
        <rect x={-14} y={-37} width={4} height={44} fill="#ffffff" opacity={0.12} />
        {ten ? <g>
          <path d="M -17 -6 Q -22 -2 -19 6 Q -12 10 -6 4 Q -8 -4 -17 -6 Z" fill={ten} stroke={O} strokeWidth={2} strokeLinejoin="round" />
          {[-2, 6].map((yy, i) => <rect key={i} x={8} y={yy} width={14} height={8} rx={4} fill={ten} stroke={O} strokeWidth={2} />)}
        </g> : null}
      </g>
    );
  }
  if (n === "posetKatli") {
    return (
      <g transform={`${tr} ${mir}`}>
        <path d="M -26 -14 L 24 -18 L 28 6 L -22 12 Z" fill="#f4f6f4" stroke="#8a9294" strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M -24 -4 L 26 -8 M -23 4 L 27 0" stroke="#b8c0c2" strokeWidth={1.6} />
        <path d="M -10 -12 Q -2 -6 8 -14" stroke="#2f8a4a" strokeWidth={2} fill="none" opacity={0.6} />
        {ten ? parmakBant(ten, [-12, -2, 8], -6, 26, 9, false) : null}
      </g>
    );
  }
  if (n === "posetAcik" || n === "posetDolu") {
    // saplarından tutulur (orijin = sapların birleştiği kavrama); gövde aşağı sarkar ~30 × 42 cm (150 × 210 birim); yarı şeffaf, kırışık
    const dolu = n === "posetDolu";
    return (
      <g transform={tr}>
        <path d="M -8 4 Q -40 2 -58 40 M 8 4 Q 40 2 58 40" stroke="#eef2f0" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.95} />
        <path d="M -8 4 Q -40 2 -58 40 M 8 4 Q 40 2 58 40" stroke="#a8b2b4" strokeWidth={2} fill="none" opacity={0.7} />
        <path d="M -72 40 Q -82 120 -70 214 Q 0 232 70 214 Q 82 120 72 40 Q 0 52 -72 40 Z" fill="#f2f5f4" fillOpacity={0.62} stroke="#9aa4a8" strokeWidth={2.6} strokeLinejoin="round" />
        {dolu ? (
          <g opacity={0.8}>
            <rect x={-12} y={160} width={30} height={46} rx={2} fill="#4a4a2e" transform="rotate(-8 3 183)" />
            <rect x={-9} y={170} width={24} height={14} fill="#6a3a34" transform="rotate(-8 3 183)" />
          </g>
        ) : null}
        <path d="M -72 40 Q -82 120 -70 214 Q 0 232 70 214 Q 82 120 72 40" fill="#ffffff" fillOpacity={dolu ? 0.28 : 0.12} />
        {[[-40, 70, -30, 190], [10, 64, 22, 200], [44, 90, 52, 170]].map(([x1, y1, x2, y2], i) => <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + 8} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#c4ccd0" strokeWidth={2} fill="none" opacity={0.8} />)}
        <path d="M -60 60 Q -66 130 -58 200" stroke="#ffffff" strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d="M -28 110 Q 0 104 30 112" stroke="#2f8a4a" strokeWidth={4} fill="none" opacity={0.55} />
        <text x={0} y={138} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={18} fill="#2f8a4a" opacity={0.6}>TEŞEKKÜRLER</text>
        {ten ? parmakBant(ten, [-10, 0, 10], -14, 28, 10, ayna) : null}
      </g>
    );
  }
  return null;
};

/* ------------------------------------------------------------------ 2) dünya katmanı */
const P = (v: V3) => yanP(v[0], v[1], v[2]);
const poly = (pts: V3[]) => `M ${pts.map((v) => { const [x, y] = P(v); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" L ")} Z`;
const gor = (pts: V3[]) => pts.every((v) => yanD(v[0], v[2], v[1]) > 0.2);
/** düzlemde yerel çizim (o: köşe, ex/ey: düzlemin iki ekseni, metre; yerel 1 birim = 1 cm) */
const yuzM = (o: V3, ex: V3, ey: V3) => {
  const a = P(o), b = P([o[0] + ex[0] * 0.01, o[1] + ex[1] * 0.01, o[2] + ex[2] * 0.01]), c = P([o[0] + ey[0] * 0.01, o[1] + ey[1] * 0.01, o[2] + ey[2] * 0.01]);
  return `matrix(${(b[0] - a[0]).toFixed(4)} ${(b[1] - a[1]).toFixed(4)} ${(c[0] - a[0]).toFixed(4)} ${(c[1] - a[1]).toFixed(4)} ${a[0].toFixed(1)} ${a[1].toFixed(1)})`;
};

/** 12'li kağıt havlu kolisi: taban merkezi (X, Y, Z), ölçü w (X) × h (Y) × d (Z); rulolar dik (üstte rulo uçları + delikler) */
const KagitHavlu: React.FC<{ X: number; Y: number; Z: number; w: number; h: number; d: number; id: string }> = ({ X, Y, Z, w, h, d, id }) => {
  const x0 = X - w / 2, x1 = X + w / 2, z0 = Z - d / 2, z1 = Z + d / 2, y1 = Y + h;
  const kam = yanKamKonum();
  const yuz: React.ReactNode[] = [];
  const nx = 3, nz = 2, rx = w / nx / 2, rz = d / nz / 2;
  // dikey yüz: rulo gövdeleri (2 kat) + ambalaj bandı; ex yatay eksen, uzunluk L (m)
  const dikey = (key: string, o: V3, ex: V3, L: number, n: number) => {
    const cm = L * 100, H = h * 100;
    return (
      <g key={key} transform={yuzM(o, ex, [0, -1, 0])}>
        <rect x={0} y={-H} width={cm} height={H} fill="#f4f2ec" />
        {new Array(n).fill(0).map((_, i) => (
          <g key={i}>
            <rect x={(i * cm) / n + 0.6} y={-H} width={cm / n - 1.2} height={H} fill="url(#khRulo)" />
            <path d={`M ${(i * cm) / n} ${-H} L ${(i * cm) / n} 0`} stroke="#c8c4b8" strokeWidth={0.6} />
          </g>
        ))}
        <path d={`M 0 ${-H / 2} L ${cm} ${-H / 2}`} stroke="#b8b4a8" strokeWidth={0.8} />
        {/* naylon ambalaj: mavi baskı bandı (markasız) + parıltı */}
        <rect x={0} y={-H * 0.62} width={cm} height={H * 0.24} fill="#2f6fd0" opacity={0.85} />
        <rect x={0} y={-H * 0.62} width={cm} height={H * 0.05} fill="#ffffff" opacity={0.35} />
        {cm > 30 ? <text x={cm / 2} y={-H * 0.455} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={H * 0.12} fill="#ffffff">KAĞIT HAVLU 12'li</text> : null}
        <rect x={0} y={-H} width={cm} height={H} fill="#dfefff" opacity={0.12} />
        <path d={`M ${cm * 0.12} ${-H * 0.95} Q ${cm * 0.2} ${-H * 0.5} ${cm * 0.1} ${-H * 0.08}`} stroke="#ffffff" strokeWidth={1.6} fill="none" opacity={0.55} />
        <rect x={0} y={-H} width={cm} height={H} fill="none" stroke="#5a5a56" strokeWidth={0.9} />
      </g>
    );
  };
  if (kam.z < z0) yuz.push(dikey("on", [x0, Y, z0], [1, 0, 0], w, nx));
  if (kam.z > z1) yuz.push(dikey("arka", [x1, Y, z1], [-1, 0, 0], w, nx));
  if (kam.x > x1) yuz.push(dikey("dogu", [x1, Y, z0], [0, 0, 1], d, nz));
  if (kam.x < x0) yuz.push(dikey("bati", [x0, Y, z1], [0, 0, -1], d, nz));
  if (kam.y > y1) {
    yuz.push(
      <g key="ust" transform={yuzM([x0, y1, z0], [1, 0, 0], [0, 0, 1])}>
        <rect x={0} y={0} width={w * 100} height={d * 100} fill="#e8e6de" />
        {new Array(nx * nz).fill(0).map((_, i) => {
          const cx = (rx * (2 * (i % nx) + 1)) * 100, cz = (rz * (2 * Math.floor(i / nx) + 1)) * 100;
          return (
            <g key={i}>
              <ellipse cx={cx} cy={cz} rx={rx * 96} ry={rz * 96} fill="#fbfaf6" stroke="#c8c4b8" strokeWidth={0.6} />
              <ellipse cx={cx} cy={cz} rx={rx * 60} ry={rz * 60} fill="none" stroke="#e2ded4" strokeWidth={0.5} />
              <ellipse cx={cx} cy={cz} rx={rx * 26} ry={rz * 26} fill="#b89870" stroke="#8a6a48" strokeWidth={0.5} />
            </g>
          );
        })}
        <rect x={0} y={0} width={w * 100} height={d * 100} fill="#dfefff" opacity={0.18} />
        {/* taşıma sapı (ambalajın üstünde naylon şerit) */}
        <path d={`M ${w * 30} ${d * 50} Q ${w * 50} ${d * 34} ${w * 70} ${d * 50}`} stroke="#ffffff" strokeWidth={2.4} fill="none" opacity={0.8} />
        <path d={`M ${w * 8} ${d * 12} L ${w * 40} ${d * 88}`} stroke="#ffffff" strokeWidth={1.4} opacity={0.4} />
        <rect x={0} y={0} width={w * 100} height={d * 100} fill="none" stroke="#5a5a56" strokeWidth={0.9} />
      </g>,
    );
  }
  // tezgâhta yumuşak temas gölgesi
  const golge = poly([[x0 - 0.02, Y + 0.001, z0 - 0.02], [x1 + 0.03, Y + 0.001, z0 - 0.02], [x1 + 0.03, Y + 0.001, z1 + 0.02], [x0 - 0.02, Y + 0.001, z1 + 0.02]]);
  return (
    <g>
      <defs>
        <linearGradient id={`khRulo`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d8d4ca" /><stop offset="0.35" stopColor="#fdfcf8" /><stop offset="0.75" stopColor="#f0ede4" /><stop offset="1" stopColor="#c8c4b8" />
        </linearGradient>
      </defs>
      <path d={golge} fill="#000" opacity={0.16} key={`g${id}`} />
      {yuz}
    </g>
  );
};

/** yatık sigara paketi (tezgâhta): 5,5 × 2,2 × 8,5 cm, uzun kenar X boyunca */
const SigaraYatik: React.FC<{ X: number; Y: number; Z: number }> = ({ X, Y, Z }) => {
  const w = 0.085, d = 0.055, h = 0.022;
  const x0 = X - w / 2, x1 = X + w / 2, z0 = Z - d / 2, z1 = Z + d / 2;
  return (
    <g>
      <path d={poly([[x0, Y + h, z0], [x1, Y + h, z0], [x1, Y + h, z1], [x0, Y + h, z1]])} fill="#4a4a2e" stroke={O} strokeWidth={1.2} />
      <path d={poly([[x0 + 0.02, Y + h + 0.0005, z0 + 0.008], [x1 - 0.012, Y + h + 0.0005, z0 + 0.008], [x1 - 0.012, Y + h + 0.0005, z1 - 0.008], [x0 + 0.02, Y + h + 0.0005, z1 - 0.008]])} fill="#6a3a34" />
      <path d={poly([[x0, Y, z0], [x1, Y, z0], [x1, Y + h, z0], [x0, Y + h, z0]])} fill="#3a3a24" stroke={O} strokeWidth={1.2} />
    </g>
  );
};

export const KasaEsyaW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const L = (p.kasaEsya ?? []) as { tur: string; X: number; Z: number; Y?: number; t0?: number; t1?: number; w?: number; h?: number; d?: number }[];
  const isik = (p.barkodIsik ?? []) as number[][];
  if (!L.length && !isik.length) return null;
  const out: React.ReactNode[] = [];
  L.forEach((e, i) => {
    if (tg < (e.t0 ?? -1e9) || tg >= (e.t1 ?? 1e9)) return;
    const Y = e.Y ?? 0.95;
    if (yanD(e.X, e.Z, Y) < 0.25) return;
    if (e.tur === "kagitHavlu") out.push(<KagitHavlu key={i} id={`kh${i}`} X={e.X} Y={Y} Z={e.Z} w={e.w ?? 0.4} h={e.h ?? 0.3} d={e.d ?? 0.27} />);
    else if (e.tur === "sigara") out.push(<SigaraYatik key={i} X={e.X} Y={Y} Z={e.Z} />);
    else if (e.tur === "posetDeste") out.push(<path key={i} d={poly([[e.X - 0.13, Y + 0.02, e.Z - 0.1], [e.X + 0.13, Y + 0.02, e.Z - 0.1], [e.X + 0.13, Y + 0.02, e.Z + 0.1], [e.X - 0.13, Y + 0.02, e.Z + 0.1]])} fill="#f4f6f4" stroke="#9aa4a8" strokeWidth={1.5} />);
  });
  for (const [t0, t1, X, Y, Z, g] of isik) {
    if (tg < t0 || tg >= t1) continue;
    const a: V3 = [X - (g ?? 0.2) / 2, Y, Z], b: V3 = [X + (g ?? 0.2) / 2, Y, Z];
    if (!gor([a, b])) continue;
    const [ax, ay] = P(a), [bx, by] = P(b);
    const tit = 0.75 + 0.25 * Math.sin(tg * 90);
    out.push(
      <g key={`bi${t0}`} style={{ mixBlendMode: "screen" }} opacity={tit}>
        <path d={`M ${ax} ${ay} L ${bx} ${by}`} stroke="#ff2a1a" strokeWidth={9} opacity={0.35} strokeLinecap="round" />
        <path d={`M ${ax} ${ay} L ${bx} ${by}`} stroke="#ff4a3a" strokeWidth={3.5} strokeLinecap="round" />
        <path d={`M ${ax} ${ay} L ${bx} ${by}`} stroke="#ffd0c8" strokeWidth={1.2} strokeLinecap="round" />
      </g>,
    );
  }
  return <g>{out}</g>;
};

/* ------------------------------------------------------------------ 3) ekran kolu */
export const EkranKollar: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const L = (p.ekranKol ?? []) as Prm[];
  const out: React.ReactNode[] = [];
  L.forEach((k, i) => {
    const g = kf1(k.g, tg, 1);
    if (g < 0.01) return;
    const [kx, ky] = kf(k.kok, tg, [0, 1920]);
    const [hx, hy] = kf(k.el, tg, [540, 1200]);
    const u = (k.u as number) ?? 90, ten = (k.ten as string) ?? "#f0c8a8", golge = (k.golge as string) ?? "#d9a888";
    const kal = (k.kalin as number) ?? u * 0.5;
    // dirsek: omuz-el doğrusunun ortasından aşağı (yerçekimi) bükülür; kol tam gerilmez
    const dx = hx - kx, dy = hy - ky, D = Math.hypot(dx, dy) || 1;
    const bk = Math.max(0, 0.22 * D * (1 - D / ((k.boy as number) ?? D * 1.25)));
    const nx = -dy / D, ny = dx / D, sg = ny > 0 ? 1 : -1;
    const ex = kx + dx * 0.5 + nx * bk * sg, ey = ky + dy * 0.5 + ny * bk * sg;
    const aci = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI;
    const poz = basamak<string>(k.poz, tg, "rahat");
    const esya = basamak<string | null>(k.esya, tg, null);
    const isl = (k.islak as number) ?? 0;
    const cizgi = (k.cizgi as number) ?? Math.max(2, u * 0.045);
    const kol = `M ${kx} ${ky} L ${ex} ${ey} L ${hx} ${hy}`;
    out.push(
      <g key={i} opacity={g}>
        <path d={kol} stroke={O} strokeWidth={kal + cizgi * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={kol} stroke={ten} strokeWidth={kal} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${ex * 0.6 + kx * 0.4} ${ey * 0.6 + ky * 0.4 + kal * 0.25} L ${hx * 0.7 + ex * 0.3} ${hy * 0.7 + ey * 0.3 + kal * 0.22}`} stroke={golge} strokeWidth={kal * 0.3} fill="none" strokeLinecap="round" opacity={0.6} />
        {isl > 0 ? <path d={`M ${ex * 0.7 + kx * 0.3} ${ey * 0.7 + ky * 0.3 - kal * 0.22} L ${hx * 0.75 + ex * 0.25} ${hy * 0.75 + ey * 0.25 - kal * 0.2}`} stroke="#eef6fa" strokeWidth={kal * 0.1} fill="none" strokeLinecap="round" opacity={0.6 * isl} /> : null}
        <ElAnatomik x={hx} y={hy} aci={aci} u={u} ten={ten} golge={golge} tirnak={(k.tirnak as string) ?? undefined} cizgi={cizgi} cizgiRenk={O} poz={poz} ayna={!!k.ayna} uzun={(k.uzun as number) ?? 1} ince={(k.ince as number) ?? 1} bilekGen={0.62} />
        {esya ? esyaKasa(esya, hx + ((k.esyaDx as number) ?? 0), hy + ((k.esyaDy as number) ?? 0), (k.s as number) ?? 1, (k.esyaAci as number) ?? 0, undefined) : null}
      </g>,
    );
  });
  return out.length ? <g>{out}</g> : null;
};
