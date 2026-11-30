/* =====================================================================================
 * 7/24 Bölüm 11 · parça 1: "b12_acil": Ece'nin çığlığı -> anne paniği -> Ece baygın -> 112 -> ambulans.
 *  görünümler (kurgu):
 *   salon   : akşam çayı (sofra kaldırılmış, mandalina), boğuk çığlık, bardak masaya çarpıp devrilir, altlık fırıldar, çay örtüden damlar,
 *             sandalye geri kayar, koşu, ECE kapısı
 *   oda     : b11ev OdaGorunum (gece, 19:4x); kapı ışık kaması + annenin uzun gölgesi, devrik sandalye + market kazağı, pudra lekeleri;
 *             Ece yerde (Yatir), anne diz çöker, başını dizine alır (anne gövdesi arkada, kolları Ece'nin önünde)
 *   telefon : ekran yakın: titreyen sol el telefonu tutar, sağ işaret parmağı 1-1-2'yi tuşlar, ekran ışığı ele vurur, ekrana gözyaşı düşer
 *   ambDis  : gece sokağı, ıslak asfalt, birikinti, geçen ambulans (çakar yansımaları, sıçrama), pencerede komşu, arka cama itme
 *   ambIc   : ambulans içi (sedye, battaniye, monitör, oksijen tüpü, serum), sağlıkçı nabız + maske, anne el tutar
 *   ambYuz  : üst açı: Ece'nin yüzü, maske buğusu, monitör yeşil ışığı, ışık bandı, göz kapağı seğirmesi (cliffhanger)
 *  bipler: EKG bip zamanları (sahne sn) -> monitör çizgisi + yeşil yüz ışığı aynı listeden
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Esya, karakter, type KarCiz } from "./Inserts16";
import { Ev724SalonBG, Ev724SalonFG } from "../sets/ev724";
import { sstep } from "./bocek";
import { OdaGorunum } from "./b11ev";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
type V2 = [number, number];
const prm = (text?: string[]): Prm => { try { return text?.[0] ? JSON.parse(text[0]) : {}; } catch { return {}; } };
const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) { const a = k[i], b = k[i + 1]; if (t < b[0]) { const u = sstep(a[0], b[0], t); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); } }
  return k[k.length - 1].slice(1);
};
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): T => { let v = def; for (const [a, x] of k ?? []) if (t >= a) v = x; return v; };
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const O = "#2b1d1a";
const TEN = "#eec4a2", TENG = "#d8a884", HIRKA = "#8a4a5a", HIRKAG = "#6a3444";
const camT = (cx: number, cy: number, z: number, sx = 0, sy = 0, r = 0) => `translate(${540 + sx}px, ${960 + sy}px) rotate(${r}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`;
const SVG: React.FC<{ children: React.ReactNode; blend?: React.CSSProperties["mixBlendMode"] }> = ({ children, blend }) => (
  <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none", mixBlendMode: blend }}>{children}</svg>
);
const kar = (k: KarCiz | null) => (k ? <>{k.govde}{k.on}</> : null);
/** EKG: son bipten bu yana geçen süre (sn) ve aralık */
const bipFaz = (bipler: number[] | undefined, t: number): { d: number; ara: number; n: number } => {
  const b = bipler ?? [];
  let i = -1;
  for (let k = 0; k < b.length; k++) if (b[k] <= t) i = k;
  if (i < 0) return { d: 99, ara: 1, n: 0 };
  return { d: t - b[i], ara: i > 0 ? b[i] - b[i - 1] : 1, n: i };
};

/** yatırılmış karakter: ayak noktası (x,y) etrafında döndürülür; ara: gövde ile kollar arasına (battaniye vb., dönmemiş koordinatta) */
const Yatir: React.FC<{ k: KarCiz | null; q: Prm; tg: number; ara?: React.ReactNode }> = ({ k, q, tg, ara }) => {
  if (!k) return null;
  const [x, y] = kf(q.yer, tg, [540, 1700, 1000]);
  const [d] = kf(q.yat, tg, [0]);
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${x}px ${y}px`, transform: `rotate(${d}deg)` }}>{k.govde}{ara ? <SVG>{ara}</SVG> : null}{k.on}</div>;
};

/* ------------------------------------------------------------------ SALON: akşam çayı, çığlık, devrilen bardak, koşu */
const Salon: React.FC<{ p: Prm; tg: number; f: number; anne: KarCiz | null }> = ({ p, tg, f, anne }) => {
  const tb = (p.cayBirak ?? 99) as number;            // bardağın masaya çarptığı an
  const u = tg - tb;
  const [sdx, sdy, sr] = kf(p.sandalye, tg, [0, 0, 0]);
  // bardak: çarpar, seker, sola devrilir, yay çizerek yuvarlanır, durur
  const [gx, gy] = p.cayYer ?? [820, 1574];
  const dev = u < 0 ? 0 : u < 0.1 ? -8 * (u / 0.1) : u < 0.34 ? -8 - 84 * sstep(0.1, 0.34, u) : -92 + 3 * Math.sin((u - 0.34) * 22) * Math.exp(-(u - 0.34) * 6);
  const kay = u < 0.1 ? 0 : -46 * sstep(0.1, 0.7, u);
  const zip = u > 0 && u < 0.12 ? -10 * Math.sin((u / 0.12) * Math.PI) : 0;
  const yay = cl((u - 0.12) / 1.5);
  // altlık fırıldar: hızlanan, sönen salınım (madeni para gibi)
  const tu = cl(u / 1.6);
  const amp = u > 0 ? (1 - tu) ** 1.4 : 0;
  const th = u > 0 ? 8 * u + 20 * u * u : 0;
  // kaşık: altlıktan fırlar, döner, düşer
  const ku = cl(u / 0.32);
  const [kx, ky] = [gx + (-130) * ku, 1590 - 70 * Math.sin(ku * Math.PI)];
  // damlalar: masa ön kenarından örtüye süzülür, yere damlar
  const damla = (t0: number) => { const d = (tg - t0) % 0.55; return tg < t0 ? null : <g key={t0}>
    <circle cx={gx - 60} cy={1700 + d * 900} r={5} fill="#b8401c" opacity={d < 0.35 ? 0.9 : 0} /></g>; };
  const elDamla = p.cayEl as number[] | undefined;   // irkilmede parmaklara taşan çay
  return (
    <>
      <SVG><Ev724SalonBG frame={f} odaKapi={kf1(p.salonKapi, tg, 0)} saat={p.saat} />
        {[[730, sdx, sdy, sr], [450, 0, 0, 0]].map(([x, dx, dy, r], i) => (
          <g key={i} transform={`translate(${x + dx} ${-120 + dy}) rotate(${r} 0 1560)`}>
            <path d="M -120 1560 L -110 1140 Q 0 1110 110 1140 L 120 1560" fill="none" stroke="#7a5034" strokeWidth={26} strokeLinejoin="round" />
            <path d="M -110 1140 Q 0 1110 110 1140" stroke="#9a6a44" strokeWidth={10} fill="none" />
            {[1220, 1300].map((y) => <path key={y} d={`M -112 ${y} Q 0 ${y - 22} 112 ${y}`} stroke="#7a5034" strokeWidth={16} fill="none" />)}
          </g>
        ))}
      </SVG>
      {anne ? anne.govde : null}
      {anne ? anne.on : null}
      <SVG>
        <Ev724SalonFG frame={f} tabak2={false} zeytin={0} tabak1={false} caylar={false} sade />
        {/* sofra kaldırılmış: mandalina kâsesi, soyulmuş kabuklar, şekerlik, annenin altlığı */}
        <g transform="translate(420 1572)">
          <ellipse cx={0} cy={22} rx={96} ry={16} fill="#000" opacity={0.12} />
          <path d="M -86 -4 Q -80 34 0 38 Q 80 34 86 -4 Z" fill="#e8eef0" stroke="#7a8a92" strokeWidth={4} />
          {[[-44, -14], [0, -24], [42, -12], [-20, -34], [22, -36]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={24} fill="#f28a1e" stroke="#a8520a" strokeWidth={3} /><circle cx={x - 7} cy={y - 8} r={6} fill="#ffc070" opacity={0.7} /></g>)}
          <path d="M 18 -60 q 14 -10 26 -2 q -12 8 -26 2 Z" fill="#4a8a3a" stroke="#2a5a1a" strokeWidth={2} />
          <ellipse cx={0} cy={-4} rx={86} ry={14} fill="none" stroke="#7a8a92" strokeWidth={4} />
        </g>
        <g transform="translate(610 1606)">
          {[[0, 0, 20], [34, 6, -30], [14, 14, 70]].map(([x, y, a], i) => <path key={i} d="M -18 0 Q -10 -12 4 -8 Q 18 -4 16 6 Q 2 12 -18 0 Z" fill="#f2922a" stroke="#a8520a" strokeWidth={2.5} transform={`translate(${x} ${y}) rotate(${a})`} />)}
        </g>
        <g transform="translate(250 1560)">
          <path d="M -34 0 Q -30 30 0 32 Q 30 30 34 0 Z" fill="#f4f0e8" stroke={O} strokeWidth={3.5} />
          <ellipse cx={0} cy={0} rx={34} ry={9} fill="#fbf8f2" stroke={O} strokeWidth={3.5} />
          <path d="M -22 -6 Q 0 -22 22 -6" stroke={O} strokeWidth={3} fill="#f4f0e8" />
          <circle cx={0} cy={-15} r={5} fill="#d8c8b0" stroke={O} strokeWidth={2} />
        </g>
        {/* altlık (çay tabağı): bardak çarpınca fırıldar */}
        <g transform={`translate(${gx + 4 * amp * Math.sin(th * 0.5)} 1592) rotate(${amp * 7 * Math.cos(th)})`}>
          <ellipse cx={0} cy={6} rx={40} ry={7} fill="#000" opacity={0.14} />
          <ellipse cx={0} cy={0} rx={38} ry={9 + 7 * amp * (0.5 + 0.5 * Math.sin(th))} fill="#f6f2ea" stroke="#8a8078" strokeWidth={3} />
          <ellipse cx={0} cy={-1} rx={22} ry={5 + 3 * amp * (0.5 + 0.5 * Math.sin(th))} fill="none" stroke="#c8b8a8" strokeWidth={2} />
          <path d="M -30 -2 Q -10 -7 12 -6" stroke="#c8a050" strokeWidth={2} fill="none" opacity={0.8} />
        </g>
        {/* kaşık: altlıkta durur, çarpınca fırlar */}
        {u < 0 ? <path d={`M ${gx + 10} 1588 L ${gx + 44} 1578`} stroke="#b8bcc0" strokeWidth={5} strokeLinecap="round" />
          : <g transform={`translate(${kx} ${ky}) rotate(${ku * 540 - 20})`}><path d="M -20 0 L 16 0" stroke="#b8bcc0" strokeWidth={5} strokeLinecap="round" /><ellipse cx={20} cy={0} rx={7} ry={4.5} fill="#c8ccd0" stroke="#7a7e82" strokeWidth={1.5} /></g>}
        {/* irkilmede bardaktan parmaklara taşan birkaç damla */}
        {elDamla && tg > elDamla[0] && tg < elDamla[0] + 0.5 ? [0, 1, 2].map((i) => { const d = tg - elDamla[0] - i * 0.06; return d < 0 ? null : <circle key={i} cx={elDamla[1] + (i - 1) * 9} cy={elDamla[2] + 900 * d * d + 40 * d} r={4} fill="#a8341a" opacity={0.85} />; }) : null}
        {/* çay: örtüye yayılan leke + ön kenardan süzülen iz + damlalar */}
        {u > 0.12 ? (
          <g>
            <path d={`M ${gx - 30} 1576 Q ${gx - 30 - 90 * yay} ${1572 - 6 * yay} ${gx - 40 - 150 * yay} ${1590 + 10 * yay} Q ${gx - 80 - 60 * yay} ${1612 + 24 * yay} ${gx - 20} ${1600 + 30 * yay} Q ${gx + 10} 1590 ${gx - 30} 1576 Z`} fill="#9a3a14" opacity={0.42} />
            <path d={`M ${gx - 34} 1580 Q ${gx - 30 - 60 * yay} ${1578} ${gx - 40 - 100 * yay} ${1592 + 6 * yay} Q ${gx - 60 - 30 * yay} ${1604 + 14 * yay} ${gx - 26} ${1596 + 16 * yay} Z`} fill="#c05a26" opacity={0.5} />
            {u > 0.9 ? <path d={`M ${gx - 60} 1640 L ${gx - 60} ${1640 + 140 * cl((u - 0.9) / 0.8)}`} stroke="#a8401c" strokeWidth={10} opacity={0.35} strokeLinecap="round" /> : null}
            {u > 1.5 ? [0, 1, 2, 3, 4].map((i) => damla(tb + 1.5 + i * 0.55)) : null}
          </g>
        ) : null}
        {/* sıçrayan çay damlaları (çarpma anı) */}
        {u > 0 && u < 0.3 ? [0, 1, 2, 3, 4, 5].map((i) => { const a = -2.6 + i * 0.36, s = u / 0.3; return <circle key={i} cx={gx - 10 + Math.cos(a) * 90 * s} cy={1560 + Math.sin(a) * 60 * s + 140 * s * s} r={5 - 3 * s} fill="#b8401c" opacity={1 - s} />; }) : null}
        {/* masadaki bardak (elden bırakıldıktan sonra) */}
        {u >= 0 ? <g transform={`translate(${kay} ${zip}) rotate(${dev} ${gx - 14} ${gy + 4})`}><Esya n="cay" x={gx} y={gy} s={1.25} /></g> : null}
      </SVG>
      {/* IŞIK: sarkıt lambanın sıcak konisi; köşeler karanlık */}
      <SVG blend="soft-light">
        <defs><radialGradient id="b12lamba" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd080" stopOpacity={0.95} /><stop offset="1" stopColor="#ffd080" stopOpacity={0} /></radialGradient></defs>
        <path d="M 470 400 L 610 400 L 1180 1700 L -100 1700 Z" fill="#ffd890" opacity={0.42} />
        <ellipse cx={540} cy={1300} rx={700} ry={520} fill="url(#b12lamba)" />
      </SVG>
      <SVG><defs><radialGradient id="b12svin" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#1a0e06" stopOpacity={0} /><stop offset="1" stopColor="#1a0e06" stopOpacity={0.55} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12svin)" /></SVG>
    </>
  );
};

/* ------------------------------------------------------------------ ODA zemini: kapı ışığı, gölge, düşüşün izleri */
const OdaZemin: React.FC<{ p: Prm; tg: number; anneYer: number[] | null }> = ({ p, tg, anneYer }) => {
  const kapi = kf1(p.odaKapi, tg, 0.12);
  const k = cl((kapi - 0.12) / 0.88);
  // annenin gölgesi: kapı ışığında (anne kapıya yakınken) ayaklarından sola-aşağı uzar
  let golge: React.ReactNode = null;
  if (anneYer && k > 0.05) {
    const [ax, ay] = anneYer;
    const yakin = cl(1 - Math.abs(ax - 1150) / 420) * k;
    if (yakin > 0.02) golge = <path d={`M ${ax - 40} ${ay} L ${ax + 40} ${ay} L ${ax - 330} ${ay + 430} L ${ax - 560} ${ay + 360} Z`} fill="#140a10" opacity={0.5 * yakin} filter="url(#b12obl)" />;
  }
  return (
    <SVG>
      <defs>
        <filter id="b12obl"><feGaussianBlur stdDeviation="14" /></filter>
        <linearGradient id="b12kama" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd8a0" stopOpacity={0.75} /><stop offset="1" stopColor="#ffd8a0" stopOpacity={0} /></linearGradient>
      </defs>
      {/* kapıdan yere düşen sıcak ışık kaması */}
      <path d={`M 1090 1420 L 1200 1500 L 1150 2100 L 300 2100 Z`} fill="url(#b12kama)" opacity={0.5 * k} filter="url(#b12obl)" style={{ mixBlendMode: "screen" }} />
      {golge}
      {/* pudra lekeleri (açık pudra kutusu yerde) */}
      {[[1010, 1745, 30, 10], [1050, 1765, 18, 6], [975, 1772, 14, 5]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#f2d8c0" opacity={0.75} />)}
      <g transform="translate(1048 1740) rotate(-14)">
        <ellipse cx={0} cy={0} rx={34} ry={12} fill="#d8b878" stroke={O} strokeWidth={3} />
        <ellipse cx={0} cy={-2} rx={26} ry={8} fill="#f0d0b0" />
        <path d="M -34 -2 Q -30 -40 0 -46 Q 30 -40 34 -4" fill="#c8d8e8" stroke={O} strokeWidth={3} />
        <path d="M -24 -10 Q -20 -32 0 -36" stroke="#ffffff" strokeWidth={3} opacity={0.6} fill="none" />
      </g>
      {/* market kazağı yerde (sandalyeden düşmüş) */}
      <path d="M 1110 1760 Q 1150 1730 1210 1746 Q 1270 1736 1300 1770 Q 1280 1800 1230 1796 Q 1180 1812 1130 1800 Q 1100 1790 1110 1760 Z" fill="#c8902a" stroke={O} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 1140 1770 Q 1200 1758 1270 1772" stroke="#a8741a" strokeWidth={5} fill="none" />
      <path d="M 1290 1770 Q 1330 1790 1350 1830 Q 1320 1840 1300 1812" fill="#c8902a" stroke={O} strokeWidth={4} />
    </SVG>
  );
};

/* ------------------------------------------------------------------ TELEFON: titreyen el, 1-1-2, ekran ışığı, gözyaşı */
const PH = { x: 250, y: 300, w: 600, h: 1270, r: 84 };
const tusXY = (n: string): V2 => {
  const s = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"], i = s.indexOf(n);
  return [370 + (i % 3) * 180, 870 + Math.floor(i / 3) * 160];
};
const Telefon: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const [t1, t2, t3, tAra] = (p.tuslar ?? [99, 99, 99, 99]) as number[];
  const tDamla = (p.damla ?? 99) as number;
  const yazi = tg >= t3 ? "112" : tg >= t2 ? "11" : tg >= t1 ? "1" : "";
  const basNe = (tt: number) => tg >= tt && tg < tt + 0.16;
  const ar = tg >= tAra + 0.12;
  // titreme: el ve telefon (panik), parmak ayrı fazda
  const tx = 3.2 * Math.sin(f * 1.9) + 2 * Math.sin(f * 3.3 + 1), ty = 2.6 * Math.sin(f * 2.3 + 2) + 1.6 * Math.sin(f * 4.1);
  const bas = [t1, t2, t3, tAra].some((tt) => tg >= tt && tg < tt + 0.08) ? 4 : 0;   // dokunma geri bildirimi (telefon hafif geri itilir)
  // parmak ucu yolu: 1 -> (4'e kayar, düzeltir) -> 1 -> 2 -> yeşil
  const [a1, a2] = tusXY("1"), [b1, b2] = tusXY("2"), [c1, c2] = tusXY("4");
  const yesil: V2 = [540, 1470];
  const yol: KF = [[0, 980, 2050], [t1 - 0.3, a1, a2 - 30], [t1 - 0.06, a1, a2], [t1 + 0.1, a1 + 6, a2 - 26], [t2 - 0.3, c1 + 10, c2 - 40], [t2 - 0.2, c1 + 6, c2 - 10], [t2 - 0.08, a1, a2 - 30], [t2, a1, a2], [t2 + 0.12, a1 + 10, a2 - 30],
    [t3 - 0.08, b1, b2 - 30], [t3, b1, b2], [t3 + 0.12, b1 + 10, b2 - 40], [tAra - 0.12, yesil[0] - 30, yesil[1] - 80], [tAra, yesil[0] - 30, yesil[1] - 20], [tAra + 0.14, yesil[0] - 50, yesil[1] - 10], [tAra + 0.55, 1060, 2150]];
  const [px0, py0] = kf(yol, tg, [980, 2050]);
  const ftx = 3 * Math.sin(f * 2.7 + 0.5), fty = 2.5 * Math.sin(f * 2.1 + 1.5);
  const px = px0 + ftx, py = py0 + fty;
  const temas = [t1, t2, t3, tAra].some((tt) => tg >= tt - 0.02 && tg < tt + 0.1);
  const tuslar = [["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["*", ""], ["0", "+"], ["#", ""]];
  const damU = tg - tDamla;
  const dx = 470, dy = 1060;   // damlanın ekrana düştüğü yer ("5" tuşunun solu)
  const ekranIs = ar ? "#bfe8cc" : "#cfe0ff";
  // sağ el: parmak ucundan geriye (sağ-aşağı) uzanan işaret parmağı + yumruk + hırka kolu
  const ang = Math.atan2(2300 - py, 1180 - px);
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  return (
    <SVG>
      <defs>
        <filter id="b12tbl"><feGaussianBlur stdDeviation="26" /></filter>
        <filter id="b12tbl2"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="b12ekIs" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={ekranIs} stopOpacity={0.5} /><stop offset="1" stopColor={ekranIs} stopOpacity={0} /></radialGradient>
        <linearGradient id="b12parmak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={TENG} /><stop offset="0.45" stopColor={TEN} /><stop offset="1" stopColor="#f6d6bc" /></linearGradient>
        <clipPath id="b12ekran"><rect x={PH.x + 18} y={PH.y + 18} width={PH.w - 36} height={PH.h - 36} rx={PH.r - 16} /></clipPath>
      </defs>
      {/* arka plan: karanlık oda, odak dışı (peri ışıkları, yerdeki banknotlar, kapı ışığı) */}
      <rect x={-600} y={-400} width={2280} height={2720} fill="#1a1626" />
      <g filter="url(#b12tbl)">
        {new Array(9).fill(0).map((_, i) => <circle key={i} cx={-60 + i * 150} cy={160 + 40 * Math.sin(i)} r={44} fill="#ffd890" opacity={0.35} />)}
        <rect x={980} y={300} width={200} height={1300} fill="#ffcf90" opacity={0.25} />
        {new Array(10).fill(0).map((_, i) => <rect key={`n${i}`} x={-100 + i * 130} y={1750 + (i % 3) * 60} width={140} height={70} fill="#3a9058" opacity={0.35} transform={`rotate(${i * 23} ${-30 + i * 130} 1780)`} />)}
        <ellipse cx={180} cy={1250} rx={260} ry={200} fill="#5a4a7a" opacity={0.4} />
      </g>
      {/* sol üst köşede annenin yanağı + saç tutamı, ekran ışığıyla (odak dışı) */}
      <g filter="url(#b12tbl2)" opacity={0.55}>
        <ellipse cx={-40} cy={60} rx={260} ry={300} fill={TEN} />
        <path d="M -200 -200 Q 40 -120 80 220 L -200 300 Z" fill="#4a3022" />
        <ellipse cx={120} cy={140} rx={80} ry={140} fill="#cfe0ff" opacity={0.4} />
      </g>
      <g transform={`translate(${tx} ${ty + bas}) rotate(-4 540 940)`}>
        {/* sol el (arkada): avuç ve bilek, hırka kolu */}
        <path d={`M 120 1660 Q 60 1900 20 2200 L 420 2200 Q 420 1960 470 1760 Z`} fill={HIRKA} stroke={O} strokeWidth={7} />
        <path d={`M 100 1720 Q 270 1770 450 1730`} stroke={HIRKAG} strokeWidth={26} fill="none" />
        <path d={`M 205 1160 Q 150 1330 160 1520 Q 168 1650 250 1712 Q 360 1770 470 1730 Q 560 1690 600 1600 L 600 1440 Z`} fill={TEN} stroke={O} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M 176 1450 Q 200 1600 300 1680`} stroke={TENG} strokeWidth={6} fill="none" opacity={0.8} />
        <path d={`M 250 1712 Q 360 1752 470 1730`} stroke={TENG} strokeWidth={10} fill="none" opacity={0.5} />
        {/* telefon gövdesi */}
        <rect x={PH.x - 6} y={PH.y - 6} width={PH.w + 12} height={PH.h + 12} rx={PH.r + 6} fill="#5a5e66" />
        <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} rx={PH.r} fill="#0b0c10" stroke="#2a2c32" strokeWidth={4} />
        <rect x={PH.x + PH.w - 2} y={PH.y + 240} width={8} height={130} rx={4} fill="#3a3e46" />
        {/* ekran */}
        <g clipPath="url(#b12ekran)">
          <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} fill={ar ? "#0d1f15" : "#0c0e14"} />
          {/* duvar kâğıdı: küçük Ece ve annesi (sıcak, bulanık, soluk) */}
          <g filter="url(#b12tbl2)" opacity={ar ? 0.12 : 0.22}>
            <rect x={PH.x} y={PH.y + 500} width={PH.w} height={760} fill="#c88a5a" />
            <circle cx={470} cy={980} r={110} fill="#f0c8a8" /><path d="M 360 960 Q 470 820 590 960 Q 560 900 470 890 Q 380 900 360 960 Z" fill="#4a3022" />
            <path d="M 330 1260 Q 470 1060 610 1260 Z" fill="#8a4a5a" />
            <circle cx={660} cy={1080} r={70} fill="#f2ccb0" /><path d="M 590 1060 Q 660 960 730 1060 Q 660 1010 590 1060 Z" fill="#3a2418" />
            <path d="M 600 1260 Q 660 1140 720 1260 Z" fill="#ff8fb3" />
          </g>
          {/* durum çubuğu: saat, sinyal, pil */}
          <text x={PH.x + 70} y={PH.y + 72} fontFamily="Arial" fontWeight={700} fontSize={34} fill="#ffffff">19:47</text>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={PH.x + 420 + i * 14} y={PH.y + 70 - 8 - i * 6} width={9} height={8 + i * 6} rx={2} fill="#ffffff" opacity={i < 3 ? 1 : 0.4} />)}
          <rect x={PH.x + 490} y={PH.y + 46} width={50} height={24} rx={6} fill="none" stroke="#ffffff" strokeWidth={3} />
          <rect x={PH.x + 494} y={PH.y + 50} width={24} height={16} rx={3} fill="#ffffff" />
          <rect x={PH.x + 541} y={PH.y + 53} width={4} height={10} rx={2} fill="#ffffff" />
          {ar ? (
            <g>
              <text x={540} y={560} textAnchor="middle" fontFamily="Arial" fontWeight={300} fontSize={130} fill="#ffffff" letterSpacing={14}>112</text>
              <text x={540} y={650} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={50} fill="#ff6a5a">ACİL ÇAĞRI</text>
              <text x={540} y={722} textAnchor="middle" fontFamily="Arial" fontSize={42} fill="#c8e0cc">{"aranıyor" + ".".repeat(Math.floor((tg - tAra) * 3) % 4)}</text>
              {[0, 1, 2].map((i) => { const kk = ((tg - tAra) * 0.9 + i / 3) % 1; return <circle key={i} cx={540} cy={1010} r={110 + 200 * kk} fill="none" stroke="#5ad07a" strokeWidth={6} opacity={0.55 * (1 - kk)} />; })}
              <circle cx={540} cy={1010} r={110} fill="#2a8a4a" />
              <text x={540} y={1042} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={84} fill="#ffffff">112</text>
              <circle cx={540} cy={1460} r={78} fill="#e03a30" />
              <path d="M 498 1466 Q 540 1432 582 1466" stroke="#fff" strokeWidth={15} fill="none" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <text x={540} y={640} textAnchor="middle" fontFamily="Arial" fontWeight={300} fontSize={120} fill="#ffffff" letterSpacing={16}>{yazi}</text>
              {yazi ? <rect x={540 + yazi.length * 40 + 8} y={548} width={5} height={100} fill="#4a8aff" opacity={Math.floor(tg * 2.5) % 2 ? 1 : 0} /> : null}
              {tuslar.map(([n, h]) => {
                const [x, y] = tusXY(n);
                const b = (n === "1" && (basNe(t1) || basNe(t2))) || (n === "2" && basNe(t3));
                const r0 = n === "1" ? (basNe(t1) ? tg - t1 : basNe(t2) ? tg - t2 : -1) : n === "2" && basNe(t3) ? tg - t3 : -1;
                return (
                  <g key={n}>
                    <circle cx={x} cy={y} r={70} fill={b ? "#9a9ea8" : "#2c2e36"} />
                    {r0 >= 0 ? <circle cx={x} cy={y} r={70 + 120 * r0} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.5 * (1 - r0 / 0.16)} /> : null}
                    <text x={x} y={y + 14} textAnchor="middle" fontFamily="Arial" fontWeight={400} fontSize={60} fill="#ffffff">{n}</text>
                    {h ? <text x={x} y={y + 46} textAnchor="middle" fontFamily="Arial" fontSize={19} fill="#a8acb4" letterSpacing={3}>{h}</text> : null}
                  </g>
                );
              })}
              <circle cx={yesil[0]} cy={yesil[1]} r={74} fill={basNe(tAra) ? "#5ad07a" : "#2ab04a"} />
              <path d="M 506 1458 Q 540 1438 574 1458" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" transform="rotate(-24 540 1470)" />
            </g>
          )}
          {/* ekranda gözyaşı: düşer, merceklenir; yeşil tuşa basarken parmak ıslak iz bırakır */}
          {damU > 0 ? (
            <g>
              <circle cx={dx} cy={dy} r={30 + 5 * cl(damU / 0.15)} fill="#dff0ff" opacity={0.16} />
              <circle cx={dx} cy={dy} r={26 + 4 * cl(damU / 0.15)} fill="none" stroke="#000" strokeWidth={3} opacity={0.35} />
              <path d={`M ${dx - 18} ${dy + 14} Q ${dx} ${dy + 30} ${dx + 18} ${dy + 14}`} stroke="#000" strokeWidth={4} opacity={0.35} fill="none" />
              <circle cx={dx - 9} cy={dy - 10} r={6} fill="#ffffff" opacity={0.85} />
              <circle cx={dx + 8} cy={dy + 6} r={3} fill="#ffffff" opacity={0.5} />
              {damU < 0.2 ? <circle cx={dx} cy={dy} r={26 + 90 * (damU / 0.2)} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.4 * (1 - damU / 0.2)} /> : null}
              {tg > tAra - 0.05 ? <path d={`M ${dx} ${dy} Q ${dx + 30} ${dy + 200} ${yesil[0] - 40} ${yesil[1] - 30}`} stroke="#ffffff" strokeWidth={14} opacity={0.08} fill="none" strokeLinecap="round" /> : null}
            </g>
          ) : null}
          <path d={`M ${PH.x + 40} ${PH.y + 80} L ${PH.x + 220} ${PH.y + 80} L ${PH.x + 40} ${PH.y + 560} Z`} fill="#ffffff" opacity={0.05} />
        </g>
        {/* ön kamera deliği */}
        <circle cx={540} cy={PH.y + 46} r={13} fill="#000" stroke="#1a1c22" strokeWidth={3} />
        {/* sol başparmak: sol kenar boyunca, ucu çerçeveye biner */}
        <path d={`M 196 1500 Q 170 1320 214 1150 Q 232 1110 262 1128 Q 284 1150 274 1220 Q 262 1360 284 1480 Z`} fill={TEN} stroke={O} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M 224 1160 Q 238 1134 258 1142 Q 268 1160 262 1196 Q 240 1200 224 1160 Z`} fill="#f6dcc8" stroke={TENG} strokeWidth={2} />
        <path d="M 214 1300 Q 236 1306 262 1296" stroke={TENG} strokeWidth={4} fill="none" />
        {/* sol parmaklar: arkadan dolanıp sağ kenarı sarar; uçları çerçeveye biner (orta parmak en uzun) */}
        {[[880, 92, -14, 0.92], [1000, 104, -9, 1], [1122, 98, -5, 0.96], [1236, 84, 0, 0.86]].map(([y, h, a, k], i) => {
          const x0 = PH.x + PH.w;
          return (
            <g key={i} transform={`rotate(${a} ${x0} ${y})`}>
              <path d={`M ${x0 + 70 * k} ${y - h / 2} Q ${x0 - 8} ${y - h / 2 - 4} ${x0 - 34 * k} ${y - h * 0.18} Q ${x0 - 44 * k} ${y + h * 0.1} ${x0 - 26 * k} ${y + h * 0.36} Q ${x0 - 6} ${y + h / 2 + 2} ${x0 + 70 * k} ${y + h / 2} Z`} fill={TEN} stroke={O} strokeWidth={6} strokeLinejoin="round" />
              <path d={`M ${x0 + 6} ${y - h * 0.4} Q ${x0 + 16} ${y} ${x0 + 6} ${y + h * 0.4}`} stroke={TENG} strokeWidth={4} fill="none" />
              <path d={`M ${x0 - 30 * k} ${y - h * 0.1} Q ${x0 - 34 * k} ${y + h * 0.08} ${x0 - 22 * k} ${y + h * 0.26}`} stroke="#dfeaff" strokeWidth={5} opacity={0.5} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        {/* ekran ışığı sol ele/başparmağa */}
        <ellipse cx={540} cy={940} rx={520} ry={760} fill="url(#b12ekIs)" style={{ mixBlendMode: "screen" }} opacity={0.6} />
      </g>
      {/* sağ el: işaret parmağı ekrana uzanır (üstten: tırnak ve boğumlar), kıvrık orta parmak boğumu, elin sırtı ve hırka kolu kadraj dışına */}
      {(() => {
        const W0 = 100 * (temas ? 1.05 : 1), W1 = 122, LF = 560;
        const C: V2 = [px + ux * W0 / 2, py + uy * W0 / 2];
        const B: V2 = [px + ux * LF, py + uy * LF];
        const P2 = (pt: V2, a: number, b: number): string => `${(pt[0] + nx * a + ux * b).toFixed(1)} ${(pt[1] + ny * a + uy * b).toFixed(1)}`;
        const parmak = `M ${P2(C, W0 / 2, 0)} L ${P2(B, W1 / 2, 0)} L ${P2(B, -W1 / 2, 0)} L ${P2(C, -W0 / 2, 0)} A ${W0 / 2} ${W0 / 2} 0 0 1 ${P2(C, W0 / 2, 0)} Z`;
        const el = `M ${P2(B, W1 / 2 + 6, -60)} Q ${P2(B, 260, 40)} ${P2(B, 300, 420)} L ${P2(B, -330, 520)} Q ${P2(B, -300, 120)} ${P2(B, -W1 / 2, -40)} Z`;
        const kol = `M ${P2(B, 330, 330)} L ${P2(B, -360, 430)} L ${P2(B, -420, 1300)} L ${P2(B, 420, 1300)} Z`;
        return (
          <g>
            <path d={kol} fill={HIRKA} stroke={O} strokeWidth={7} strokeLinejoin="round" />
            <path d={`M ${P2(B, 330, 360)} L ${P2(B, -360, 460)}`} stroke={HIRKAG} strokeWidth={34} />
            <path d={el} fill={TEN} stroke={O} strokeWidth={7} strokeLinejoin="round" />
            {/* kıvrık orta parmağın boğumu (işaret parmağının yanında) */}
            <path d={`M ${P2(B, -W1 / 2 + 4, -70)} Q ${P2(B, -W1 / 2 - 70, -110)} ${P2(B, -W1 / 2 - 120, -20)} Q ${P2(B, -W1 / 2 - 100, 60)} ${P2(B, -W1 / 2, 50)} Z`} fill={TEN} stroke={O} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${P2(B, -W1 / 2 - 40, -70)} Q ${P2(B, -W1 / 2 - 60, -40)} ${P2(B, -W1 / 2 - 44, -10)}`} stroke={TENG} strokeWidth={4} fill="none" />
            {/* elin sırtında tendon gölgeleri */}
            {[-40, 30, 100].map((a, i) => <path key={i} d={`M ${P2(B, a, 60)} Q ${P2(B, a + 20, 200)} ${P2(B, a + 40, 360)}`} stroke={TENG} strokeWidth={5} opacity={0.5} fill="none" />)}
            {/* işaret parmağı */}
            <path d={parmak} fill="url(#b12parmak)" stroke={O} strokeWidth={6.5} strokeLinejoin="round" />
            {/* boğum çizgileri (orta ve dip eklem) */}
            {[[0.36, 18], [0.66, 26]].map(([s0, g], i) => <g key={i}>
              <path d={`M ${P2([px, py], g, LF * s0 - 10)} Q ${P2([px, py], 0, LF * s0 + 8)} ${P2([px, py], -g, LF * s0 - 10)}`} stroke={TENG} strokeWidth={4.5} fill="none" />
              <path d={`M ${P2([px, py], g * 0.8, LF * s0 + 8)} Q ${P2([px, py], 0, LF * s0 + 22)} ${P2([px, py], -g * 0.8, LF * s0 + 8)}`} stroke={TENG} strokeWidth={3} fill="none" opacity={0.7} />
            </g>)}
            {/* tırnak (doğal): uçta, serbest kenarı açık renk */}
            <path d={`M ${P2(C, 30, 4)} Q ${P2(C, 34, 70)} ${P2(C, 26, 118)} Q ${P2(C, 0, 128)} ${P2(C, -26, 118)} Q ${P2(C, -34, 70)} ${P2(C, -30, 4)} Q ${P2(C, 0, -18)} ${P2(C, 30, 4)} Z`} fill="#f2d2c0" stroke={TENG} strokeWidth={3} />
            <path d={`M ${P2(C, 24, 2)} Q ${P2(C, 0, -12)} ${P2(C, -24, 2)}`} stroke="#fff6ee" strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d={`M ${P2(C, -12, 24)} L ${P2(C, -14, 96)}`} stroke="#ffffff" strokeWidth={5} opacity={0.55} strokeLinecap="round" />
            {/* ekran ışığı parmağın ekrana bakan kenarına */}
            <path d={`M ${P2(C, -W0 / 2 + 6, 10)} L ${P2(B, -W1 / 2 + 6, -40)}`} stroke={ekranIs} strokeWidth={10} opacity={0.4} strokeLinecap="round" />
            {temas ? <ellipse cx={px - ux * 4} cy={py - uy * 4} rx={46} ry={30} fill={ekranIs} opacity={0.18} /> : null}
          </g>
        );
      })()}
      {/* düşen gözyaşı (ekrana inerken) */}
      {damU > -0.14 && damU < 0 ? <ellipse cx={dx + tx} cy={dy - 900 * (-damU / 0.14)} rx={10} ry={22} fill="#dff2ff" opacity={0.7} /> : null}
    </SVG>
  );
};

/* ------------------------------------------------------------------ AMBULANS DIŞ: gece sokağı, ıslak asfalt, birikinti, geçen ambulans */
const Ambulans: React.FC<{ tg: number; f: number; isik: number }> = ({ tg, f, isik }) => {
  // çakar deseni: kırmızı/mavi çift çakma
  const fz = (tg * 2.6) % 1, kir = (fz < 0.08 || (fz > 0.14 && fz < 0.22)) ? 1 : 0.15, mav = ((fz > 0.5 && fz < 0.58) || (fz > 0.64 && fz < 0.72)) ? 1 : 0.15;
  const tek = tg * 1400;
  const ent = 2 * Math.sin(tg * 9) ;
  return (
    <g>
      <ellipse cx={20} cy={112} rx={470} ry={26} fill="#000" opacity={0.55} />
      <g transform={`translate(0 ${ent})`}>
        {/* gövde: kutu kasa (arka) + kabin (ön, sağda) */}
        <path d="M -430 92 L -430 -246 Q -430 -272 -402 -272 L 170 -272 Q 196 -272 204 -250 L 236 -150 L 392 -122 Q 440 -112 446 -66 L 446 92 Z" fill="#f2f3f0" stroke={O} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 214 -236 L 240 -156 L 384 -132 L 384 -150 Q 360 -200 300 -236 Z" fill="#1c2430" stroke={O} strokeWidth={5} />
        <path d="M 234 -224 L 256 -170 L 300 -162" stroke="#6a8aa8" strokeWidth={5} opacity={0.5} fill="none" />
        {/* arka yan cam (buzlu, içerisi aydınlık; içeride kıpırdayan siluet) */}
        <rect x={-402} y={-246} width={150} height={74} rx={8} fill="#d8e8f0" stroke={O} strokeWidth={5} />
        <rect x={-402} y={-246} width={150} height={74} rx={8} fill="#fffef0" opacity={0.35 + 0.1 * Math.sin(tg * 3)} />
        <ellipse cx={-326 + 10 * Math.sin(tg * 1.6)} cy={-196} rx={22} ry={30} fill="#5a6a7a" opacity={0.35} />
        {/* yan kapı çizgisi, kulp, havalandırma */}
        <path d="M -150 -260 L -150 80 M 40 -260 L 40 80" stroke="#b8bcc0" strokeWidth={4} />
        <rect x={-128} y={-104} width={36} height={10} rx={4} fill="#9aa0a6" />
        {/* reflektif damalı şerit (kırmızı / sarı) */}
        <g>
          <rect x={-430} y={-64} width={876} height={46} fill="#d8282a" />
          {new Array(22).fill(0).map((_, i) => <rect key={i} x={-430 + i * 40} y={i % 2 ? -64 : -41} width={20} height={23} fill="#f2d020" />)}
          <rect x={-430} y={-64} width={876} height={46} fill="none" stroke={O} strokeWidth={4} />
        </g>
        <text x={-110} y={-110} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={70} fill="#d8282a" stroke="#7a0a0a" strokeWidth={1.5}>AMBULANS</text>
        <text x={-110} y={56} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={46} fill="#1a4ac8">112 ACİL</text>
        <path d="M 60 30 L 100 30 L 112 6 L 126 52 L 140 18 L 150 30 L 200 30" stroke="#d8282a" strokeWidth={6} fill="none" strokeLinejoin="round" />
        {/* tekerler (çamurluk + dönen jant) */}
        {[-262, 290].map((x) => (
          <g key={x} transform={`translate(${x} 92)`}>
            <path d="M -92 0 Q -92 -86 0 -86 Q 92 -86 92 0" fill="#1a1c20" />
            <circle r={66} fill="#141414" stroke={O} strokeWidth={5} />
            <circle r={36} fill="#8a8e94" stroke="#4a4e54" strokeWidth={3} />
            <g transform={`rotate(${tek})`}>{[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={-3} y={-34} width={6} height={22} fill="#4a4e54" transform={`rotate(${a})`} />)}</g>
            <circle r={10} fill="#3a3e44" />
          </g>
        ))}
        {/* farlar, stop */}
        <rect x={420} y={-46} width={26} height={30} rx={6} fill="#fff6d0" />
        <rect x={-436} y={-40} width={14} height={34} rx={4} fill="#c81818" />
        {/* tepe lambaları (kasa önü + kabin) */}
        <rect x={-30} y={-298} width={200} height={28} rx={10} fill="#2a2a30" />
        <rect x={-26} y={-296} width={92} height={24} rx={8} fill={kir > 0.5 ? "#ff3a3a" : "#5a1010"} />
        <rect x={74} y={-296} width={92} height={24} rx={8} fill={mav > 0.5 ? "#4a8aff" : "#10205a"} />
        <rect x={-430} y={-290} width={60} height={20} rx={6} fill={mav > 0.5 ? "#4a8aff" : "#10205a"} />
      </g>
      {/* çakar ışıkları (yumuşak radyal) */}
      <circle cx={20} cy={-284} r={420} fill="url(#b12kir)" opacity={kir * isik} />
      <circle cx={120} cy={-284} r={420} fill="url(#b12mav)" opacity={mav * isik} />
      <circle cx={20} cy={-284} r={36} fill="#ffffff" opacity={0.7 * kir} />
      <circle cx={120} cy={-284} r={36} fill="#ffffff" opacity={0.7 * mav} />
      {/* far hüzmesi (nemli havada) */}
      <path d="M 446 -30 L 1300 -200 L 1300 170 Z" fill="url(#b12far)" />
    </g>
  );
};
const AmbDis: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const [ax] = kf(p.ambX, tg, [540]);
  const kay = kf1(p.kay, tg, 0);    // arka plan kayması (kamera ambulansı izlerken)
  const fz = (tg * 2.6) % 1, kir = (fz < 0.08 || (fz > 0.14 && fz < 0.22)) ? 1 : 0, mav = ((fz > 0.5 && fz < 0.58) || (fz > 0.64 && fz < 0.72)) ? 1 : 0;
  const renk = kir ? "#ff2a2a" : mav ? "#3a6aff" : null;
  const pen = (p.pencere ?? [99, 99]) as number[];
  const BIN = [[-700, 760, "#141a2c"], [-300, 900, "#181e30"], [80, 700, "#121828"], [420, 980, "#161c2e"], [780, 820, "#141a2a"], [1140, 940, "#171d30"], [1500, 760, "#131929"], [1860, 880, "#161c2c"]] as [number, number, string][];
  const birX = 600 - kay;   // birikintinin yeri (yolda sabit)
  const sic = tg - (p.sicra ?? 99);
  return (
    <SVG>
      <defs>
        <radialGradient id="b12kir"><stop offset="0" stopColor="#ff3030" stopOpacity={0.6} /><stop offset="1" stopColor="#ff3030" stopOpacity={0} /></radialGradient>
        <radialGradient id="b12mav"><stop offset="0" stopColor="#3a70ff" stopOpacity={0.6} /><stop offset="1" stopColor="#3a70ff" stopOpacity={0} /></radialGradient>
        <linearGradient id="b12far" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff2c8" stopOpacity={0.35} /><stop offset="1" stopColor="#fff2c8" stopOpacity={0} /></linearGradient>
        <linearGradient id="b12gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04060f" /><stop offset="1" stopColor="#151c30" /></linearGradient>
        <linearGradient id="b12asf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141a24" /><stop offset="1" stopColor="#07090e" /></linearGradient>
        <filter id="b12abl"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="b12abl2"><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12gok)" />
      {/* binalar (parallaks 0.5), pencereler; biri yanar ve komşu bakar */}
      {BIN.map(([x0, h, c], i) => {
        const x = x0 - kay * 0.5, w = 330;
        return (
          <g key={i}>
            <rect x={x} y={1180 - h} width={w} height={h} fill={c} />
            <rect x={x} y={1180 - h} width={w} height={14} fill="#0a0e18" />
            {new Array(15).fill(0).map((_, j) => {
              const wx = x + 30 + (j % 3) * 100, wy = 1180 - h + 70 + Math.floor(j / 3) * 150;
              if (wy > 1100) return null;
              const komsu = i === 4 && j === 7;
              const yan = komsu ? tg >= pen[0] : random(`w${i}${j}`) > 0.5;
              return (
                <g key={j}>
                  <rect x={wx} y={wy} width={56} height={76} fill={yan ? "#f2c870" : "#1c2436"} opacity={0.9} />
                  {komsu && yan ? <g>
                    <path d={`M ${wx} ${wy} h ${28 - 22 * cl((tg - pen[1]) / 0.3)} v 76 h ${-28 + 22 * cl((tg - pen[1]) / 0.3)} Z`} fill="#c89a50" />
                    <path d={`M ${wx + 56} ${wy} h ${-28 + 22 * cl((tg - pen[1]) / 0.3)} v 76 h ${28 - 22 * cl((tg - pen[1]) / 0.3)} Z`} fill="#c89a50" />
                    {tg > pen[1] + 0.15 ? <g opacity={cl((tg - pen[1] - 0.15) / 0.2)}><circle cx={wx + 28} cy={wy + 34} r={11} fill="#2a1a10" /><path d={`M ${wx + 10} ${wy + 76} Q ${wx + 28} ${wy + 44} ${wx + 46} ${wy + 76} Z`} fill="#2a1a10" /></g> : null}
                  </g> : null}
                </g>
              );
            })}
            {renk ? <rect x={x} y={1180 - h} width={w} height={h} fill={renk} opacity={0.16 * cl(1 - Math.abs(x + w / 2 - ax) / 800)} /> : null}
          </g>
        );
      })}
      {/* kaldırım + ıslak asfalt */}
      <rect x={-600} y={1180} width={2280} height={70} fill="#2a2e38" />
      <rect x={-600} y={1240} width={2280} height={12} fill="#3a404c" />
      <rect x={-600} y={1252} width={2280} height={1100} fill="url(#b12asf)" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = ((i * 480 - kay) % 3360 + 3360) % 3360 - 900; return <rect key={i} x={x} y={1700} width={220} height={16} fill="#d8d4c4" opacity={0.45} />; })}
      {/* ıslak asfaltta pencere ve lamba yansımaları (dikey uzamış) */}
      <g filter="url(#b12abl)" opacity={0.55}>
        {[0, 1, 2, 3].map((i) => { const x = ((i * 700 - kay * 0.8) % 2800 + 2800) % 2800 - 700; return <ellipse key={i} cx={x + 7} cy={1500} rx={18} ry={220} fill="#ffd890" opacity={0.5} />; })}
      </g>
      {/* sokak lambaları (önde, hızla geçen) */}
      {[0, 1, 2, 3].map((i) => { const x = ((i * 700 - kay * 0.8) % 2800 + 2800) % 2800 - 700; return <g key={`l${i}`}><rect x={x} y={700} width={16} height={490} fill="#22262e" /><path d={`M ${x + 8} 700 q 0 -40 50 -40`} stroke="#22262e" strokeWidth={12} fill="none" /><ellipse cx={x + 64} cy={664} rx={26} ry={10} fill="#ffd890" /><circle cx={x + 64} cy={700} r={140} fill="#ffd890" opacity={0.08} /></g>; })}
      {/* birikinti: çakar yansıması titreşir; teker geçince sıçrar */}
      <g>
        <ellipse cx={birX} cy={1560} rx={190} ry={34} fill="#0c1220" />
        <ellipse cx={birX} cy={1560} rx={190} ry={34} fill={renk ?? "#1a2438"} opacity={renk ? 0.45 : 0.6} />
        <ellipse cx={birX - 40} cy={1552} rx={70} ry={8} fill="#8a9ab8" opacity={0.3} />
        {sic > 0 && sic < 0.6 ? new Array(14).fill(0).map((_, i) => { const a = -Math.PI + (i / 13) * Math.PI, v = 380 + 160 * random(`s${i}`); return <circle key={i} cx={birX + Math.cos(a) * v * sic * 1.2 + 60 * sic} cy={1540 + Math.sin(a) * v * sic * 0.9 + 1400 * sic * sic} r={7 - 6 * sic} fill="#c8d8f0" opacity={0.8 * (1 - sic / 0.6)} />; }) : null}
      </g>
      {/* asfaltta ambulansın yansıması (ters, bulanık) */}
      <g transform={`translate(${ax} ${1330 + 2 * 112 * 1.22}) scale(1.22 -1.22)`} opacity={0.22} filter="url(#b12abl)"><Ambulans tg={tg} f={f} isik={0} /></g>
      {/* çakarın asfalta düşen dikey yansımaları */}
      {renk ? <g filter="url(#b12abl2)"><ellipse cx={ax + (kir ? 24 : 146)} cy={1700} rx={60} ry={330} fill={renk} opacity={0.45} /><ellipse cx={ax} cy={1600} rx={600} ry={90} fill={renk} opacity={0.18} /></g> : null}
      {/* AMBULANS */}
      <g transform={`translate(${ax} 1330) scale(1.22)`}><Ambulans tg={tg} f={f} isik={1} /></g>
    </SVG>
  );
};

/* ------------------------------------------------------------------ AMBULANS İÇ */
const Monitor: React.FC<{ tg: number; bip: number[]; spo: number }> = ({ tg, bip, spo }) => {
  // EKG: ekranın sağ ucu "şimdi"; geçmiş 2.4 sn sola akar; tepe = bip anı
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const x = i * 3.9, t = tg - (80 - i) * 0.03;
    const { d } = bipFaz(bip, t);
    const y = d < 0.03 ? -46 * Math.sin((d / 0.03) * Math.PI) : d < 0.07 ? 20 * Math.sin(((d - 0.03) / 0.04) * Math.PI) : d > 0.2 && d < 0.34 ? -9 * Math.sin(((d - 0.2) / 0.14) * Math.PI) : 0;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const { d, ara } = bipFaz(bip, tg);
  const nabiz = Math.round(60 / Math.max(0.35, ara));
  const tSn = Math.floor(tg);   // sayılar saniyede bir güncellenir
  const nb = bipFaz(bip, tSn);
  const nabizG = nb.d < 90 ? Math.round(60 / Math.max(0.35, nb.ara)) : nabiz;
  return (
    <g>
      <rect x={0} y={0} width={480} height={300} rx={18} fill="#1a1e24" stroke="#4a5058" strokeWidth={8} />
      <rect x={16} y={16} width={448} height={268} rx={8} fill="#03120a" />
      <polyline points={pts.join(" ")} transform="translate(26 116)" fill="none" stroke="#4aff7a" strokeWidth={4} strokeLinejoin="round" />
      <text x={448} y={120} textAnchor="end" fontFamily="Arial" fontWeight={900} fontSize={62} fill="#4aff7a">{nabizG}</text>
      <text x={448} y={146} textAnchor="end" fontFamily="Arial" fontSize={20} fill="#4aff7a">NABIZ</text>
      <text x={34} y={250} fontFamily="Arial" fontWeight={900} fontSize={44} fill={spo < 92 ? "#ffd04a" : "#5ac8ff"}>SpO2 {Math.round(spo)}%</text>
      <circle cx={440} cy={40} r={10} fill="#ff3a3a" opacity={d < 0.12 ? 1 : 0.2} />
    </g>
  );
};
const AmbIc: React.FC<{ p: Prm; tg: number; f: number; ece: KarCiz | null; anne: KarCiz | null; sag: KarCiz | null; K: Prm }> = ({ p, tg, f, ece, anne, sag, K }) => {
  const fz = (tg * 2.6) % 1, kir = (fz < 0.08 || (fz > 0.14 && fz < 0.22)) ? 1 : 0, mav = ((fz > 0.5 && fz < 0.58) || (fz > 0.64 && fz < 0.72)) ? 1 : 0;
  const cuk = p.cukur ?? 99;
  const salAmp = 1 + 1.5 * Math.exp(-Math.max(0, tg - cuk) * 2.5) * (tg > cuk ? 1 : 0);
  const sal = (6 * Math.sin(tg * 1.3) + 3 * Math.sin(tg * 2.9)) * salAmp;
  const bip = (p.bipler ?? []) as number[];
  const spo = kf1(p.spo, tg, 90);
  const maskeAl = (p.maskeAl ?? 99) as number;
  const serumD = (tg * 1.0) % 1;
  const ece0 = K.ece as Prm;
  const bant = (tg * 1.05 + 0.3) % 1.2;   // geçen sokak lambası ışık bandı (sağdan sola)
  return (
    <>
      <SVG>
        <defs>
          <linearGradient id="b12icd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8c4cc" /><stop offset="1" stopColor="#8a96a0" /></linearGradient>
          <radialGradient id="b12led" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#f2f8ff" stopOpacity={0.6} /><stop offset="1" stopColor="#f2f8ff" stopOpacity={0} /></radialGradient>
          <filter id="b12ibl"><feGaussianBlur stdDeviation="18" /></filter>
        </defs>
        <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12icd)" />
        {/* tavan + LED panel */}
        <rect x={-600} y={-400} width={2280} height={540} fill="#c8d2da" />
        <rect x={-600} y={130} width={2280} height={14} fill="#9aa6b0" />
        <rect x={120} y={50} width={840} height={46} rx={10} fill="#ffffff" />
        <ellipse cx={540} cy={140} rx={760} ry={520} fill="url(#b12led)" />
        {/* tavan tutunma barı */}
        <path d="M -200 190 H 1300" stroke="#8a949c" strokeWidth={16} strokeLinecap="round" />
        {[100, 500, 900].map((x) => <rect key={x} x={x} y={146} width={12} height={46} fill="#8a949c" />)}
        {/* üst dolaplar, etiketler */}
        {[0, 1, 2].map((i) => <g key={i}><rect x={-380 + i * 270} y={230} width={250} height={200} rx={10} fill="#e4e9ec" stroke="#7a848c" strokeWidth={5} /><rect x={-360 + i * 270} y={320} width={210} height={10} fill="#b8c0c4" /><text x={-255 + i * 270} y={290} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={28} fill="#3a4a5a">{["SARGI", "SERUM", "ENJEKTÖR"][i]}</text></g>)}
        {/* oksijen tüpü (yeşil) + akış ölçer; maske askıda (sağlıkçı alana kadar) */}
        <g transform="translate(230 640)">
          <rect x={-60} y={0} width={120} height={560} rx={50} fill="#2a8a4a" stroke={O} strokeWidth={6} />
          <rect x={-60} y={60} width={120} height={20} fill="#d8e0e4" />
          <rect x={-22} y={-60} width={44} height={70} rx={8} fill="#b8bec4" stroke={O} strokeWidth={4} />
          <circle cx={0} cy={-80} r={34} fill="#e8ecee" stroke={O} strokeWidth={5} />
          <path d="M 0 -80 L 16 -96" stroke="#c82a2a" strokeWidth={5} strokeLinecap="round" />
          <text x={0} y={340} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={40} fill="#ffffff" transform="rotate(-90 0 330)">O2</text>
          <path d="M 0 -80 Q 90 -60 150 240" stroke="#9cc8b8" strokeWidth={9} fill="none" opacity={tg < maskeAl ? 0.9 : 0} />
        </g>
        {/* duvar kancası: maske asılı (sağlıkçı alana kadar) */}
        <rect x={392} y={884} width={22} height={34} rx={5} fill="#8a949c" stroke={O} strokeWidth={3} />
        {tg < maskeAl ? <Esya n="maske" x={403} y={930} s={1.1} a={4} /> : null}
        {/* monitör (duvarda) */}
        <g transform="translate(470 385)"><Monitor tg={tg} bip={bip} spo={spo} /></g>
        <ellipse cx={710} cy={640} rx={460} ry={360} fill="#4aff7a" opacity={0.05 + 0.05 * (bipFaz(bip, tg).d < 0.15 ? 1 : 0)} />
        {/* arka kapı camları: karanlık sokak, geçen lambalar, çakar yansıması */}
        <rect x={1080} y={430} width={300} height={360} rx={20} fill="#0a1020" stroke="#7a848c" strokeWidth={8} />
        {[0, 1].map((i) => { const x = 1080 + (((tg * 520 + i * 210) % 420)) - 60; return <ellipse key={i} cx={x} cy={540 + i * 90} rx={50} ry={12} fill="#ffd890" opacity={0.7} />; })}
        {kir || mav ? <rect x={1080} y={430} width={300} height={360} rx={20} fill={kir ? "#ff2a2a" : "#2a5aff"} opacity={0.22} /> : null}
        {/* serum askısı + torba + damla haznesi (damlar) + hortum; virajlarda sallanır */}
        <path d="M 420 150 L 420 210" stroke="#8a9298" strokeWidth={8} />
        <g transform={`translate(-380 0) rotate(${sal} 800 210)`}>
          <path d="M 754 220 L 846 220 L 838 410 Q 800 432 762 410 Z" fill="#e8f4fa" fillOpacity={0.8} stroke="#8ab0c8" strokeWidth={4} />
          <rect x={770} y={300} width={60} height={70} fill="#c8e4f4" opacity={0.7} />
          <text x={800} y={276} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={20} fill="#4a6a8a">%0,9</text>
          <rect x={790} y={430} width={20} height={56} rx={6} fill="#e8f4fa" fillOpacity={0.7} stroke="#8ab0c8" strokeWidth={3} />
          <circle cx={800} cy={438 + 40 * serumD} r={4} fill="#9ad0f0" opacity={serumD < 0.9 ? 1 : 0} />
          <path d="M 800 486 Q 760 800 1050 1170" stroke="#d8eaf2" strokeWidth={6} fill="none" opacity={0.9} />
        </g>
        {/* sedye rayı */}
        <rect x={-600} y={1150} width={2280} height={30} fill="#7a848c" />
      </SVG>
      {/* sedyenin arkasındakiler: sağlıkçı (başucunda) ve anne (yan oturakta) */}
      {sag ? sag.govde : null}
      {anne ? anne.govde : null}
      <SVG>
        {/* sedye şiltesi (üstten açıyla), yastık */}
        <path d="M -120 1250 Q 500 1220 1420 1240 L 1440 1560 Q 500 1580 -140 1560 Z" fill="#f4f6f8" stroke="#8a9298" strokeWidth={6} />
        <path d="M 40 1250 Q 180 1236 300 1250 L 300 1420 Q 160 1440 30 1420 Z" fill="#ffffff" stroke="#c8d0d6" strokeWidth={4} />
      </SVG>
      {/* Ece sedyede: gövde + battaniye + kollar */}
      {ece0 ? <Yatir k={ece} q={ece0} tg={tg} ara={<Battaniye q={ece0} tg={tg} />} /> : null}
      {/* öndeki kollar: sağlıkçı (nabız, maske), anne (el tutma) */}
      {sag ? sag.on : null}
      {anne ? anne.on : null}
      <SVG>
        {/* sedyenin ön yan paneli + kemer + raylar (bacakları örter) */}
        <rect x={-160} y={1550} width={1620} height={420} fill="#9aa4aa" stroke="#6a7278" strokeWidth={6} />
        <rect x={-160} y={1550} width={1620} height={24} fill="#7a848a" />
        <path d="M -160 1640 H 1460" stroke="#c8d0d4" strokeWidth={14} />
        {[120, 560, 1000].map((x) => <rect key={x} x={x} y={1600} width={110} height={180} rx={10} fill="#8a949a" stroke="#6a7278" strokeWidth={4} />)}
        <rect x={420} y={1540} width={140} height={40} rx={8} fill="#1a1c22" />
        <rect x={470} y={1548} width={40} height={24} rx={4} fill="#c8ccd0" />
      </SVG>
      {/* IŞIK: soğuk tavan, kenar karanlık; çakar tavana; geçen lamba bandı */}
      <SVG blend="soft-light">
        <rect x={-600} y={-400} width={2280} height={2720} fill={kir ? "#ff4040" : mav ? "#4070ff" : "#000"} opacity={kir || mav ? 0.18 : 0} />
        <path d={`M ${1500 - bant * 2400} -400 l 260 0 l -700 2720 l -260 0 Z`} fill="#ffd890" opacity={0.55} filter="url(#b12ibl)" />
      </SVG>
      <SVG><defs><radialGradient id="b12ivin" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stopColor="#060a14" stopOpacity={0} /><stop offset="1" stopColor="#060a14" stopOpacity={0.7} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12ivin)" /></SVG>
    </>
  );
};
/** battaniye: dönmemiş (ayakta) koordinatta, göğüsten ayağa; yatırılınca bedenle döner */
const Battaniye: React.FC<{ q: Prm; tg: number }> = ({ q, tg }) => {
  const [x, y, size] = kf(q.yer, tg, [540, 1700, 1000]);
  const S = size / 1000, top = y - 980 * S;
  const ust = top + 455 * S;
  const X = (r: number) => x + (r - 200) * S, Y = (r: number) => top + r * S;
  return (
    <g>
      <path d={`M ${X(36)} ${ust} Q ${X(200)} ${ust - 14 * S} ${X(364)} ${ust} Q ${X(378)} ${Y(700)} ${X(352)} ${Y(990)} Q ${X(200)} ${Y(1010)} ${X(48)} ${Y(990)} Q ${X(22)} ${Y(700)} ${X(36)} ${ust} Z`} fill="#4a5a7a" stroke="#2a344a" strokeWidth={5} strokeLinejoin="round" />
      {/* kıvrımlar (bedenin üstünden sarkar) */}
      {[[110, 520, 980], [200, 560, 990], [290, 520, 980]].map(([r, a, b], i) => <path key={i} d={`M ${X(r)} ${Y(a)} Q ${X(r + (i - 1) * 20)} ${Y((a + b) / 2)} ${X(r - (i - 1) * 10)} ${Y(b)}`} stroke="#3a4866" strokeWidth={6} fill="none" opacity={0.8} />)}
      <path d={`M ${X(90)} ${Y(640)} Q ${X(200)} ${Y(660)} ${X(310)} ${Y(640)}`} stroke="#5a6a8c" strokeWidth={5} fill="none" opacity={0.7} />
      {/* katlanmış üst kenar (açık renk çarşaf) */}
      <path d={`M ${X(30)} ${ust - 6 * S} Q ${X(200)} ${ust - 22 * S} ${X(370)} ${ust - 6 * S} L ${X(372)} ${ust + 40 * S} Q ${X(200)} ${ust + 26 * S} ${X(28)} ${ust + 40 * S} Z`} fill="#e8ecf0" stroke="#9aa4b0" strokeWidth={4} />
      <path d={`M ${X(30)} ${ust + 52 * S} Q ${X(200)} ${ust + 38 * S} ${X(372)} ${ust + 52 * S}`} stroke="#6a7a9a" strokeWidth={4} strokeDasharray="10 7" fill="none" />
    </g>
  );
};

/* ------------------------------------------------------------------ AMBULANS ÜST AÇI: Ece'nin yüzü (cliffhanger) */
const AmbYuz: React.FC<{ p: Prm; tg: number; ece: KarCiz | null; K: Prm; view?: string }> = ({ p, tg, ece, K, view }) => {
  const bip = (p.bipler ?? []) as number[];
  const { d } = bipFaz(bip, tg);
  const yesil = d < 0.18 ? 1 - d / 0.18 : 0;
  const fz = (tg * 2.6) % 1, kir = (fz < 0.08 || (fz > 0.14 && fz < 0.22)) ? 1 : 0, mav = ((fz > 0.5 && fz < 0.58) || (fz > 0.64 && fz < 0.72)) ? 1 : 0;
  const bt = p.bantYuz as number[] | undefined;    // [t0, t1]: ışık bandı yüzden geçer
  const bu = bt ? cl((tg - bt[0]) / (bt[1] - bt[0])) : -1;
  const q = K.ece as Prm;
  const [ex, ey, es] = kf(q?.yer, tg, [540, 2700, 2600]);
  const S = es / 1000, top = ey - 980 * S;
  const bx = ex, by = top + 210 * S;   // yüz merkezi
  const kor = view === "koridorTavan";   // hastane koridoru: sedyede, tavandan geçen floresan bantları
  const bantlar = (p.bantlar ?? []) as number[][];
  const tut = kf1(p.tutun, tg, 0);   // eller battaniyenin kenarını kavrar
  const kan = p.kanat as number[] | undefined;   // çift kanatlı kapı: kanat kadrajı silerek geçer
  const ku = kan ? cl((tg - kan[0]) / (kan[1] - kan[0])) : -1;
  return (
    <>
      <SVG>
        <defs>
          <filter id="b12ybl"><feGaussianBlur stdDeviation="20" /></filter>
          <radialGradient id="b12ysh" cx="0.5" cy="0.5" r="0.5"><stop offset="0.6" stopColor="#000" stopOpacity={0.35} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        </defs>
        {/* çarşaf + yastık (üstten) */}
        <rect x={-600} y={-400} width={2280} height={2720} fill="#dfe5ea" />
        {new Array(7).fill(0).map((_, i) => <path key={i} d={`M ${-200 + i * 240} -400 Q ${-150 + i * 240} 900 ${-260 + i * 240} 2300`} stroke="#c8d0d8" strokeWidth={10} fill="none" opacity={0.6} />)}
        <path d={`M ${bx - 560} ${by - 520} Q ${bx} ${by - 600} ${bx + 560} ${by - 520} Q ${bx + 620} ${by + 60} ${bx + 560} ${by + 600} Q ${bx} ${by + 660} ${bx - 560} ${by + 600} Q ${bx - 620} ${by + 60} ${bx - 560} ${by - 520} Z`} fill="#f6f8fa" stroke="#b8c2cc" strokeWidth={6} />
        <ellipse cx={bx} cy={by + 40} rx={380} ry={420} fill="url(#b12ysh)" />
        {/* yastığa dağılmış saç */}
        <g fill="#3a2418" stroke={O} strokeWidth={5} strokeLinejoin="round">
          <path d={`M ${bx - 330} ${by + 380} Q ${bx - 470} ${by + 60} ${bx - 360} ${by - 260} Q ${bx - 200} ${by - 470} ${bx} ${by - 440} Q ${bx + 220} ${by - 470} ${bx + 370} ${by - 250} Q ${bx + 480} ${by + 60} ${bx + 340} ${by + 400} Q ${bx + 300} ${by + 250} ${bx + 260} ${by + 120} L ${bx - 260} ${by + 120} Q ${bx - 300} ${by + 250} ${bx - 330} ${by + 380} Z`} />
        </g>
        {[[-380, 40, -1], [-330, 260, -1], [360, 0, 1], [320, 260, 1]].map(([dx2, dy2, s], i) => <path key={i} d={`M ${bx + dx2} ${by + dy2} q ${s * 60} 60 ${s * 20} 140`} stroke="#5a3a28" strokeWidth={8} fill="none" />)}
      </SVG>
      {ece ? kar(ece) : null}
      <SVG>
        {/* battaniye göğüste (üstten) */}
        <path d={`M ${bx - 700} ${top + 520 * S} Q ${bx} ${top + 480 * S} ${bx + 700} ${top + 520 * S} L ${bx + 700} 2400 L ${bx - 700} 2400 Z`} fill="#4a5a7a" stroke="#2a344a" strokeWidth={6} />
        <path d={`M ${bx - 700} ${top + 500 * S} Q ${bx} ${top + 462 * S} ${bx + 700} ${top + 500 * S} L ${bx + 700} ${top + 560 * S} Q ${bx} ${top + 520 * S} ${bx - 700} ${top + 560 * S} Z`} fill="#e8ecf0" stroke="#9aa4b0" strokeWidth={5} />
        {/* eller battaniyenin kenarını kavrar (dehşet) */}
        {tut > 0.02 ? [-1, 1].map((sd) => {
          const hx = bx + sd * (150 + 30 * tut), hy = top + 508 * S + 6 * Math.sin(tg * 40 + sd) * tut;
          return (
            <g key={sd} opacity={cl(tut * 3)}>
              <path d={`M ${hx - 70} ${hy - 30} Q ${hx} ${hy - 60 - 20 * tut} ${hx + 70} ${hy - 30} Q ${hx + 30} ${hy - 10} ${hx} ${hy - 14} Q ${hx - 30} ${hy - 10} ${hx - 70} ${hy - 30} Z`} fill="#d8dce6" opacity={0.7} />
              {[-48, -16, 16, 48].map((dx3, i) => <g key={i}><ellipse cx={hx + dx3} cy={hy + 10} rx={20} ry={30} fill="#f0c8a8" stroke={O} strokeWidth={4} /><ellipse cx={hx + dx3} cy={hy + 26} rx={10} ry={8} fill="#ff8fb3" stroke={O} strokeWidth={2} /></g>)}
              <path d={`M ${hx - 70} ${hy + 20} Q ${hx} ${hy + 60} ${hx + 70} ${hy + 20}`} stroke="#c8a88a" strokeWidth={4} fill="none" />
            </g>
          );
        }) : null}
        {/* koridor: hemşirenin elinde yüksekte tutulan serum torbası (sağ üst), hortum Ece'ye iner */}
        {kor ? (
          <g transform={`translate(${880 + 8 * Math.sin(tg * 5)} ${180 + 6 * Math.sin(tg * 7)})`}>
            <path d="M 0 140 Q 40 600 -160 1000" stroke="#d8eaf2" strokeWidth={9} fill="none" />
            <path d="M -70 -120 L 70 -120 L 60 110 Q 0 140 -60 110 Z" fill="#e8f4fa" fillOpacity={0.85} stroke="#8ab0c8" strokeWidth={5} />
            <rect x={-40} y={-40} width={80} height={90} fill="#c8e4f4" opacity={0.7} />
            <path d="M 60 -150 Q 130 -170 200 -120 L 230 -60 L 170 -40 L 120 -120 Z" fill="#f2cdb0" stroke={O} strokeWidth={5} />
            <path d="M 200 -120 L 320 -60 L 300 0 L 170 -40 Z" fill="#7a2a3c" stroke={O} strokeWidth={5} />
          </g>
        ) : null}
      </SVG>
      {/* IŞIK: monitörün yeşil atımı yüzün sol yanına; çakar; geçen lamba bandı; kenar karanlık */}
      <SVG blend="screen">
        {bantlar.map(([b0, b1], i) => { const u = (tg - b0) / (b1 - b0); return u >= 0 && u < 1 ? <rect key={i} x={-600} y={-500 + u * 2900} width={2280} height={260} fill="#f4fbff" opacity={0.42 * Math.sin(u * Math.PI)} filter="url(#b12ybl)" /> : null; })}
        {kor ? null : <ellipse cx={bx - 520} cy={by} rx={420} ry={620} fill="#3aff6a" opacity={0.13 * yesil} filter="url(#b12ybl)" />}
        <ellipse cx={bx + 600} cy={by - 500} rx={700} ry={600} fill={kir ? "#ff3030" : "#3060ff"} opacity={(kir || mav) && !kor ? 0.12 : 0} filter="url(#b12ybl)" />
        {bu >= 0 && bu < 1 ? <path d={`M ${1500 - bu * 2600} -400 l 300 0 l -500 2720 l -300 0 Z`} fill="#ffd890" opacity={0.32 * Math.sin(bu * Math.PI)} filter="url(#b12ybl)" /> : null}
      </SVG>
      <SVG blend="multiply"><rect x={-600} y={-400} width={2280} height={2720} fill={kor ? "#a8b8c0" : "#7088b0"} opacity={kor ? 0.25 : 0.35} /></SVG>
      {ku >= 0 && ku < 1 ? (
        <SVG>
          {/* çift kanatlı kapının kanadı kadrajı soldan sağa siler (yuvarlak camlı, itme plakalı) */}
          <g transform={`translate(${-1900 + ku * 3400} 0)`}>
            <rect x={0} y={-400} width={1500} height={2720} fill="#9aa8ae" stroke="#5a6468" strokeWidth={10} />
            <rect x={0} y={-400} width={40} height={2720} fill="#6a767a" />
            <circle cx={750} cy={600} r={180} fill="#cfe2ea" stroke="#5a6468" strokeWidth={14} />
            <rect x={600} y={1200} width={300} height={90} rx={10} fill="#c8ccd0" stroke="#5a6468" strokeWidth={6} />
          </g>
        </SVG>
      ) : null}
      <SVG><defs><radialGradient id="b12yvin" cx="0.5" cy="0.45" r="0.7"><stop offset="0.45" stopColor="#04060c" stopOpacity={0} /><stop offset="1" stopColor="#04060c" stopOpacity={0.8} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12yvin)" /></SVG>
    </>
  );
};

/* ------------------------------------------------------------------ ana bileşen */
const B12Acil: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t0 = p.t0 ?? 0;
  const tg = f / fps + t0;
  const t0f = -Math.round(t0 * fps);
  const view = basamak<string>(p.kurgu, tg, "salon");
  const [cx, cy, z] = kf(p.cam?.[view], tg, [540, 960, 1]);
  const rol = kf1(p.roll?.[view], tg, 0);
  const tA = p.titre?.[view] ?? 1.5;
  const sars = kf1(p.sars, tg, 0);
  const sx = (tA + 30 * sars) * Math.sin(tg * 1.7 + (sars ? f * 1.3 : 0)), sy = (tA + 30 * sars) * Math.sin(tg * 1.3 + 1 + (sars ? f * 1.7 : 0));
  const K = (p.kar?.[view] ?? {}) as Prm;
  const gizli = (q?: Prm) => ((q?.gizle ?? []) as number[][]).some(([a, b]) => tg >= a && tg < b);
  const VARS: Record<string, string> = { ece: "ece_badi_guzel", anne: "anne724", sag: "saglikci112" };
  const C: Record<string, KarCiz | null> = {};
  for (const [k, q] of Object.entries(K)) if (q && typeof q === "object" && !Array.isArray(q) && (q.id || VARS[k]) && !gizli(q as Prm)) C[k] = karakter((q as Prm).id ?? VARS[k], q as Prm, tg, f, fps, t0f);
  const ece = C.ece ?? null, anne = C.anne ?? null, sag = C.sag ?? null;
  let sahne: React.ReactNode = null;
  if (view === "salon") sahne = <Salon p={p} tg={tg} f={f} anne={anne} />;
  else if (view === "oda") {
    // oda: zemin izleri -> anne gövdesi -> Ece (yerde) -> annenin kolları (Ece'nin önünde)
    const anneYer = K.anne ? kf(K.anne.yer, tg, [0, 0, 0]) : null;
    // eşikte siluet: salonun sıcak ışığı arkadan; anne kararır, kenarında sıcak ışık halkası
    const sil = kf1(p.siluet, tg, 0);
    const sar = (n: React.ReactNode) => (sil > 0.01 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: `brightness(${(1 - 0.5 * sil).toFixed(3)}) drop-shadow(-5px 0 5px rgba(255,205,140,${(0.95 * sil).toFixed(2)})) drop-shadow(3px -2px 4px rgba(255,215,160,${(0.7 * sil).toFixed(2)}))` }}>{n}</div> : n);
    const birlesik: KarCiz = { govde: <><OdaZemin p={p} tg={tg} anneYer={anneYer} />{sar(anne ? anne.govde : null)}{K.ece ? <Yatir k={ece} q={K.ece} tg={tg} /> : null}{sar(anne ? anne.on : null)}</>, on: null };
    const k = cl((kf1(p.odaKapi, tg, 0.12) - 0.12) / 0.88);
    sahne = (
      <>
        <OdaGorunum p={{ ...p, eceOnde: [[-99, 999]] }} tg={tg} ece={birlesik} f={f} />
        {/* aynada kapıdan sızan ışığın yansıması (boş ayna; doğaüstü iz yok) */}
        <SVG><path d="M 1000 470 L 1048 440 L 1048 850 L 1000 830 Z" fill="#ffd8a0" opacity={0.35 * k} /><path d="M 712 820 L 1048 850" stroke="#ffd8a0" strokeWidth={6} opacity={0.2 * k} /></SVG>
      </>
    );
  } else if (view === "telefon") sahne = <Telefon p={p} tg={tg} f={f} />;
  else if (view === "ambDis") sahne = <AmbDis p={p} tg={tg} f={f} />;
  else if (view === "ambIc") sahne = <AmbIc p={p} tg={tg} f={f} ece={ece} anne={anne} sag={sag} K={K} />;
  else if (view === "ambYuz" || view === "koridorTavan") sahne = <AmbYuz p={p} tg={tg} ece={ece} K={K} view={view} />;
  const soguk = kf1(p.soguk, tg, 0);
  const beyaz = kf1(p.beyaz, tg, 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: camT(cx, cy, z, sx, sy, rol) }}>{sahne}</AbsoluteFill>
      {soguk > 0.01 && view === "oda" ? <AbsoluteFill style={{ backgroundColor: "#5a78b8", opacity: 0.32 * soguk, mixBlendMode: "multiply" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      {beyaz > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#f4faff", opacity: beyaz }} /> : null}
      {kf1(p.karart, tg, 0) > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: kf1(p.karart, tg, 0) }} /> : null}
    </AbsoluteFill>
  );
};

export type Insert21Kind = "b12_acil";
export const INSERT21_KINDS: Insert21Kind[] = ["b12_acil"];
export const Insert21: React.FC<{ kind: Insert21Kind; dur: number; text?: string[] }> = ({ text }) => <B12Acil text={text} />;
