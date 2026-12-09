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
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Esya, karakter, type KarCiz } from "./Inserts16";
import { Ev724SalonBG, Ev724SalonFG } from "../sets/ev724";
import { sstep } from "./bocek";
import { El, Kol } from "./Inserts13";
import { OdaGorunum } from "./b11ev";
import { Toynakli, KeciYuz } from "./b12c";
import { AkisEkran, AkisCatlak } from "./akis2d";
import { KuyuKiz } from "./kuyukiz2d";
import { IsaretEl, TutanEl, isaretGeom } from "./telefonEl";
import { SuFiltre, SuCam, TelKiz, KavraArka, KavraOn, EkranYansima } from "./telkiz2d";
import { Derinlik, KaliteSar, Parlama, type KaliteAyar } from "./kalite";
import { Aydinlat, DusenGolge, FilmKatmani, IsikHavuzu, PratikIsik, IsikHuzmesi, Pus, KURULUM, type KarakterIsik, type DusenGolgeAyar, type FilmAyar, type HavuzKaynak, type TitremeTuru } from "./isik";
import { kameraDeger, elKamerasi, darbeler, kadraj, KameraCtx, Katman, type KamAnahtar, type KamNesne, type KamDurum } from "./kamera";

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
  // GENEL (opt-in): p.akis -> ekranda kısa video akışı (akis2d), market arka planı, p.parmak yolu, p.cikis (kız ekrandan çıkar), p.catlak, p.elTitre, p.kolRenk
  const A = p.akis as Prm | undefined;
  const sh = A ? (p.elTitre ?? 0.3) : 1;
  const cikis = kf1(p.cikis, tg, 0), catlak = kf1(p.catlak, tg, 0);
  const suG = A ? kf1(p.su, tg, 0) : 0;
  const KQ = (A ? p.kiz : undefined) as Prm | undefined;   // B17: ekrandan çıkan kız (telkiz2d)
  const kavra = KQ ? kf1(KQ.kavra, tg, 0) : 0;
  const KOL = (p.kolRenk ?? HIRKA) as string;
  const ELA = !!(A && p.elA), ELA_U = (p.elU ?? 560) as number;   // B17: anatomik eller (avuç genişliği px)
  const yazi = tg >= t3 ? "112" : tg >= t2 ? "11" : tg >= t1 ? "1" : "";
  const basNe = (tt: number) => tg >= tt && tg < tt + 0.16;
  const ar = tg >= tAra + 0.12;
  // titreme: el ve telefon (panik), parmak ayrı fazda
  const tx = sh * (3.2 * Math.sin(f * 1.9) + 2 * Math.sin(f * 3.3 + 1)) + 9 * cikis * Math.sin(f * 5.1), ty = sh * (2.6 * Math.sin(f * 2.3 + 2) + 1.6 * Math.sin(f * 4.1)) + 9 * cikis * Math.sin(f * 4.3);
  const bas = [t1, t2, t3, tAra].some((tt) => tg >= tt && tg < tt + 0.08) ? 4 : 0;   // dokunma geri bildirimi (telefon hafif geri itilir)
  // parmak ucu yolu: 1 -> (4'e kayar, düzeltir) -> 1 -> 2 -> yeşil
  const [a1, a2] = tusXY("1"), [b1, b2] = tusXY("2"), [c1, c2] = tusXY("4");
  const yesil: V2 = [540, 1470];
  const yol: KF = (p.parmak as KF) ?? [[0, 980, 2050], [t1 - 0.3, a1, a2 - 30], [t1 - 0.06, a1, a2], [t1 + 0.1, a1 + 6, a2 - 26], [t2 - 0.3, c1 + 10, c2 - 40], [t2 - 0.2, c1 + 6, c2 - 10], [t2 - 0.08, a1, a2 - 30], [t2, a1, a2], [t2 + 0.12, a1 + 10, a2 - 30],
    [t3 - 0.08, b1, b2 - 30], [t3, b1, b2], [t3 + 0.12, b1 + 10, b2 - 40], [tAra - 0.12, yesil[0] - 30, yesil[1] - 80], [tAra, yesil[0] - 30, yesil[1] - 20], [tAra + 0.14, yesil[0] - 50, yesil[1] - 10], [tAra + 0.55, 1060, 2150]];
  const [px0, py0] = kf(yol, tg, [980, 2050]);
  const ftx = sh * 3 * Math.sin(f * 2.7 + 0.5), fty = sh * 2.5 * Math.sin(f * 2.1 + 1.5);
  const px = px0 + ftx, py = py0 + fty;
  const temas = A ? ((p.temas ?? []) as number[][]).some(([a, b]) => tg >= a && tg < b) : [t1, t2, t3, tAra].some((tt) => tg >= tt - 0.02 && tg < tt + 0.1);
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
        {A ? <SuFiltre id="b12su" g={suG} t={tg} /> : null}
        <clipPath id="b12ekran"><rect x={PH.x + 18} y={PH.y + 18} width={PH.w - 36} height={PH.h - 36} rx={PH.r - 16} /></clipPath>
      </defs>
      {A ? (
        <g>{/* market gece: floresan, raflar, soğuk dolap ışığı (odak dışı) */}
          <rect x={-600} y={-400} width={2280} height={2720} fill="#1c2226" />
          <g filter="url(#b12tbl)">
            {[0, 1, 2].map((i) => <rect key={i} x={-200 + i * 520} y={40 + i * 30} width={380} height={30} fill="#e8fff8" opacity={kf1(p.flor, tg, 1) * (0.7 + 0.3 * (random(`fl${Math.floor(f / 2)}${i}`) > 0.1 ? 1 : 0))} />)}
            {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => <rect key={`${r}${c}`} x={-80 + c * 150} y={420 + r * 330} width={120} height={150} fill={["#c83a3a", "#e8b83a", "#3a8ac8", "#5aa84a", "#e86a2a", "#8a5ac8"][(r * 3 + c) % 6]} opacity={0.42} />))}
            {[0, 1, 2, 3].map((r) => <rect key={r} x={-200} y={580 + r * 330} width={1500} height={22} fill="#8a9a9a" opacity={0.5} />)}
            <rect x={860} y={300} width={260} height={1500} fill="#bff0ff" opacity={0.22} />
          </g>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#0a1418" opacity={0.35 + 0.5 * kf1(p.karart, tg, 0)} />
        </g>
      ) : <g>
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
      </g>}
      <g transform={`translate(${tx} ${ty + bas}) rotate(-4 540 940)`}>
        {/* B17 (genel, opt-in p.elA): anatomik eller (engine/telefonEl) */}
        {ELA ? <TutanEl ph={PH} u={ELA_U * 0.8} kol={KOL} katman="arka" oje={p.oje as string | undefined} id="tl" /> : <>
        {/* sol el (arkada): avuç ve bilek, hırka kolu */}
        <path d={`M 120 1660 Q 60 1900 20 2200 L 420 2200 Q 420 1960 470 1760 Z`} fill={KOL} stroke={O} strokeWidth={7} />
        <path d={`M 100 1720 Q 270 1770 450 1730`} stroke={HIRKAG} strokeWidth={26} fill="none" />
        <path d={`M 205 1160 Q 150 1330 160 1520 Q 168 1650 250 1712 Q 360 1770 470 1730 Q 560 1690 600 1600 L 600 1440 Z`} fill={TEN} stroke={O} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M 176 1450 Q 200 1600 300 1680`} stroke={TENG} strokeWidth={6} fill="none" opacity={0.8} />
        <path d={`M 250 1712 Q 360 1752 470 1730`} stroke={TENG} strokeWidth={10} fill="none" opacity={0.5} />
        </>}
        {/* telefon gövdesi */}
        <rect x={PH.x - 6} y={PH.y - 6} width={PH.w + 12} height={PH.h + 12} rx={PH.r + 6} fill="#5a5e66" />
        <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} rx={PH.r} fill="#0b0c10" stroke="#2a2c32" strokeWidth={4} />
        <rect x={PH.x + PH.w - 2} y={PH.y + 240} width={8} height={130} rx={4} fill="#3a3e46" />
        {/* ekran */}
        <g clipPath="url(#b12ekran)">
          <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} fill={ar ? "#0d1f15" : "#0c0e14"} />
          {A ? <g transform={`translate(${PH.x} ${PH.y})`} filter={suG > 0.01 ? "url(#b12su)" : undefined}><AkisEkran w={PH.w} h={PH.h} t={tg} f={f} a={A} /></g> : null}
          {A && (suG > 0.01 || p.suHalka) ? <g transform={`translate(${PH.x} ${PH.y})`}><SuCam g={suG} t={tg} halkalar={(p.suHalka ?? []) as number[][]} w={PH.w} h={PH.h} /></g> : null}
          {A && p.yansima ? <g transform={`translate(${PH.x} ${PH.y})`}><EkranYansima g={kf1(p.yansima, tg, 0)} tg={tg} f={f} w={PH.w} h={PH.h} tv={basamak<number>(p.yansimaTv, tg, 5)} tvT={tg} tvG={kf1(p.yansimaTvG, tg, 0)} /></g> : null}
          {A ? null : <>{/* duvar kâğıdı: küçük Ece ve annesi (sıcak, bulanık, soluk) */}
          <g filter="url(#b12tbl2)" opacity={ar ? 0.12 : 0.22}>
            <rect x={PH.x} y={PH.y + 500} width={PH.w} height={760} fill="#c88a5a" />
            <circle cx={470} cy={980} r={110} fill="#f0c8a8" /><path d="M 360 960 Q 470 820 590 960 Q 560 900 470 890 Q 380 900 360 960 Z" fill="#4a3022" />
            <path d="M 330 1260 Q 470 1060 610 1260 Z" fill="#8a4a5a" />
            <circle cx={660} cy={1080} r={70} fill="#f2ccb0" /><path d="M 590 1060 Q 660 960 730 1060 Q 660 1010 590 1060 Z" fill="#3a2418" />
            <path d="M 600 1260 Q 660 1140 720 1260 Z" fill="#ff8fb3" />
          </g></>}
          {/* durum çubuğu: saat, sinyal, pil */}
          <text x={PH.x + 70} y={PH.y + 72} fontFamily="Arial" fontWeight={700} fontSize={34} fill="#ffffff">{basamak<string>(p.telSaat, tg, "19:47")}</text>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={PH.x + 420 + i * 14} y={PH.y + 70 - 8 - i * 6} width={9} height={8 + i * 6} rx={2} fill="#ffffff" opacity={i < 3 ? 1 : 0.4} />)}
          <rect x={PH.x + 490} y={PH.y + 46} width={50} height={24} rx={6} fill="none" stroke="#ffffff" strokeWidth={3} />
          <rect x={PH.x + 494} y={PH.y + 50} width={24} height={16} rx={3} fill="#ffffff" />
          <rect x={PH.x + 541} y={PH.y + 53} width={4} height={10} rx={2} fill="#ffffff" />
          {A ? null : ar ? (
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
        {KQ ? <g transform={`translate(${PH.x} ${PH.y})`}><TelKiz q={KQ} tg={tg} w={PH.w} h={PH.h} /></g> : null}
        {catlak > 0 ? <g clipPath="url(#b12ekran)"><AkisCatlak cx={PH.x + PH.w * 0.5} cy={PH.y + PH.h * 0.5} c={catlak} r={520} /></g> : null}
        {ELA ? <TutanEl ph={PH} u={ELA_U * 0.8} kol={KOL} katman="on" oje={p.oje as string | undefined} id="tl" /> : <>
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
        </>}
        {/* ekran ışığı sol ele/başparmağa */}
        <ellipse cx={540} cy={940} rx={520} ry={760} fill="url(#b12ekIs)" style={{ mixBlendMode: "screen" }} opacity={0.6} />
      </g>
      {/* sağ el: işaret parmağı ekrana uzanır (üstten: tırnak ve boğumlar), kıvrık orta parmak boğumu, elin sırtı ve hırka kolu kadraj dışına */}
      {ELA ? (() => {
        // parmak yönü: bilek sağ-alttan gelir; yukarı sürüklerken bilek hafif bükülür, işaret parmağı ekrana bastıkça kıvrılır
        const vy = (kf(yol, tg + 0.04, [px0, py0])[1] - kf(yol, tg - 0.04, [px0, py0])[1]) / 0.08;
        const aciP = -122 + (p.elAci !== undefined ? kf1(p.elAci, tg, 0) : 0) + Math.max(-9, Math.min(9, vy * 0.006));
        const kivP = temas ? 0.12 + Math.max(0, Math.min(0.14, -vy * 0.00012)) : 0.04;
        const g = isaretGeom([px, py], aciP, ELA_U * 0.74, kivP, 0.94, true);
        const kavU = (KQ?.kavraU as number | undefined) ?? 230;
        const UU = g.u, W0 = g.W, C = g.C;
        const P2 = (pt: V2, a: number, b: number): string => `${(pt[0] - UU[1] * a + UU[0] * b).toFixed(1)} ${(pt[1] + UU[0] * a + UU[1] * b).toFixed(1)}`;
        return (
          <g>
            <KavraArka C={C} u={UU} W={W0} k={kavra} U={kavU} t={tg} />
            <IsaretEl C={[px, py]} aci={aciP} u={ELA_U * 0.74} kiv={kivP} boy={0.94} ayna kol={KOL} oje={p.oje as string | undefined} temas={temas} isikRenk={ekranIs} />
            {kf1(p.islak, tg, 0) > 0.01 ? <g opacity={kf1(p.islak, tg, 0)}>
              <path d={`M ${P2(C, -W0 * 0.22, W0 * 0.3)} Q ${P2(C, -W0 * 0.3, W0 * 1.6)} ${P2(C, -W0 * 0.26, W0 * 2.8)}`} stroke="#ffffff" strokeWidth={W0 * 0.08} opacity={0.6} fill="none" strokeLinecap="round" />
              {[0.8, 1.7, 2.5].map((v, i) => <circle key={i} cx={C[0] + UU[0] * W0 * v - UU[1] * (i - 1) * W0 * 0.2} cy={C[1] + UU[1] * W0 * v + UU[0] * (i - 1) * W0 * 0.2} r={W0 * (0.06 + 0.02 * i)} fill="#e4f2f6" opacity={0.55} />)}
            </g> : null}
            <KavraOn C={C} u={UU} W={W0} k={kavra} U={kavU} t={tg} />
          </g>
        );
      })() : (() => {
        const W0 = 100 * (temas ? 1.05 : 1), W1 = 122, LF = 560;
        const C: V2 = [px + ux * W0 / 2, py + uy * W0 / 2];
        const B: V2 = [px + ux * LF, py + uy * LF];
        const P2 = (pt: V2, a: number, b: number): string => `${(pt[0] + nx * a + ux * b).toFixed(1)} ${(pt[1] + ny * a + uy * b).toFixed(1)}`;
        const parmak = `M ${P2(C, W0 / 2, 0)} L ${P2(B, W1 / 2, 0)} L ${P2(B, -W1 / 2, 0)} L ${P2(C, -W0 / 2, 0)} A ${W0 / 2} ${W0 / 2} 0 0 1 ${P2(C, W0 / 2, 0)} Z`;
        const el = `M ${P2(B, W1 / 2 + 6, -60)} Q ${P2(B, 260, 40)} ${P2(B, 300, 420)} L ${P2(B, -330, 520)} Q ${P2(B, -300, 120)} ${P2(B, -W1 / 2, -40)} Z`;
        const kol = `M ${P2(B, 330, 330)} L ${P2(B, -360, 430)} L ${P2(B, -420, 1300)} L ${P2(B, 420, 1300)} Z`;
        const UU: [number, number] = [ux, uy];
        const kavU = (KQ?.kavraU as number | undefined) ?? 230;
        return (
          <g>
            <KavraArka C={C} u={UU} W={W0} k={kavra} U={kavU} t={tg} />
            <path d={kol} fill={KOL} stroke={O} strokeWidth={7} strokeLinejoin="round" />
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
            {p.oje ? <path d={`M ${P2(C, 26, 10)} Q ${P2(C, 30, 70)} ${P2(C, 22, 112)} Q ${P2(C, 0, 120)} ${P2(C, -22, 112)} Q ${P2(C, -30, 70)} ${P2(C, -26, 10)} Q ${P2(C, 0, -8)} ${P2(C, 26, 10)} Z`} fill={p.oje as string} stroke="#5a1a28" strokeWidth={3} /> : null}
            {p.oje ? <path d={`M ${P2(C, -10, 28)} L ${P2(C, -12, 90)}`} stroke="#ffffff" strokeWidth={6} opacity={0.6} strokeLinecap="round" /> : null}
            {kf1(p.islak, tg, 0) > 0.01 ? <g opacity={kf1(p.islak, tg, 0)}>
              <path d={`M ${P2(C, -18, 40)} Q ${P2(C, -26, 200)} ${P2(C, -22, 330)}`} stroke="#ffffff" strokeWidth={7} opacity={0.55} fill="none" strokeLinecap="round" />
              {[0.25, 0.5, 0.8].map((v, i) => <circle key={i} cx={px + ux * LF * v * 0.6 + nx * (i - 1) * 22} cy={py + uy * LF * v * 0.6 + ny * (i - 1) * 22} r={6 + i * 2} fill="#dff0f6" opacity={0.5} />)}
            </g> : null}
            <KavraOn C={C} u={UU} W={W0} k={kavra} U={kavU} t={tg} />
          </g>
        );
      })()}
      {/* ekrandan çıkan kız (opt-in p.cikis 0..1): kırpmasız, kameraya doğru büyür; baş ve el telefon çerçevesini aşar */}
      {cikis > 0.001 ? (
        <g transform={`translate(${tx} ${ty}) rotate(-4 540 940)`}>
          <g transform={`translate(${PH.x + PH.w / 2} ${PH.y + PH.h * 0.86 + 260 * cikis}) scale(${8.4 * (1 + 1.15 * cikis * cikis)})`}>
            <KuyuKiz poz="sur" t={tg} cik={0.76} goz={kf1(p.cikisGoz, tg, 0)} kipir={1} ad="tlk" />
          </g>
        </g>
      ) : null}
      {/* düşen gözyaşı (ekrana inerken) */}
      {damU > -0.14 && damU < 0 ? <ellipse cx={dx + tx} cy={dy - 900 * (-damU / 0.14)} rx={10} ry={22} fill="#dff2ff" opacity={0.7} /> : null}
    </SVG>
  );
};

/* ------------------------------------------------------------------ AMBULANS DIŞ: gece sokağı, ıslak asfalt, birikinti, geçen ambulans */
const Ambulans: React.FC<{ tg: number; f: number; isik: number; ayna?: boolean }> = ({ tg, f, isik, ayna }) => {
  // ayna: araç ters yönde (ön solda); yazılar ters dönmez
  const yaz = (x: number) => (ayna ? { x: -x, transform: "scale(-1 1)" } : { x });
  // çakar deseni: kırmızı/mavi çift çakma
  const fz = (tg * 2.6) % 1, kir = (fz < 0.08 || (fz > 0.14 && fz < 0.22)) ? 1 : 0.15, mav = ((fz > 0.5 && fz < 0.58) || (fz > 0.64 && fz < 0.72)) ? 1 : 0.15;
  const tek = tg * 1400;
  const ent = 2 * Math.sin(tg * 9) ;
  return (
    <g transform={ayna ? "scale(-1 1)" : undefined}>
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
        <text {...yaz(-110)} y={-110} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={70} fill="#d8282a" stroke="#7a0a0a" strokeWidth={1.5}>AMBULANS</text>
        <text {...yaz(-110)} y={56} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={46} fill="#1a4ac8">112 ACİL</text>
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
          const w = 165;   // el genişliği (üstten, yakın)
          const tt = 5 * Math.sin(tg * 38 + sd * 2) * tut;   // titreme
          const hx = bx + sd * (230 + 20 * tut) + tt, hy = top + 490 * S + 4 * Math.sin(tg * 31 + sd) * tut;
          const ust = hy - 0.16 * w;   // boğum hattı (kumaşın üstü)
          return (
            <g key={sd} opacity={cl(tut * 3)}>
              {/* çekilen kumaş: kenar ellere doğru toplanır, kırışıklar ışınsal */}
              <path d={`M ${hx - w * 1.1} ${hy + 6} Q ${hx - w * 0.5} ${hy - 30 * tut} ${hx} ${hy - 34 * tut} Q ${hx + w * 0.5} ${hy - 30 * tut} ${hx + w * 1.1} ${hy + 6} L ${hx + w * 1.1} ${hy + 60} L ${hx - w * 1.1} ${hy + 60} Z`} fill="#e8ecf0" stroke="#9aa4b0" strokeWidth={4} />
              {[-0.9, -0.55, 0.55, 0.9].map((k, i) => <path key={i} d={`M ${hx + k * w * 0.55} ${hy + 40} Q ${hx + k * w * 0.9} ${hy + 160} ${hx + k * w * 1.4} ${hy + 300}`} stroke="#34405a" strokeWidth={6} fill="none" opacity={0.55} />)}
              {/* el sırtı (bilekten, battaniyenin altından gelir) */}
              <path d={`M ${hx - w * 0.42} ${ust} Q ${hx - w * 0.5} ${hy + w * 0.45} ${hx - w * 0.3} ${hy + w * 0.95} L ${hx + w * 0.3} ${hy + w * 0.95} Q ${hx + w * 0.5} ${hy + w * 0.45} ${hx + w * 0.42} ${ust} Z`} fill="#eec4a2" stroke={O} strokeWidth={5} strokeLinejoin="round" />
              {/* kirişler (gerilmiş tendonlar) */}
              {[-0.24, -0.08, 0.08, 0.24].map((k, i) => <path key={i} d={`M ${hx + k * w} ${ust + 16} L ${hx + k * w * 0.7} ${hy + w * 0.8}`} stroke="#d4a080" strokeWidth={4} opacity={0.5 * tut} />)}
              {/* kıvrık parmaklar: boğumdan kumaşın üstüne kıvrılır (tırnaklar görünmez) */}
              {[-0.3, -0.1, 0.1, 0.3].map((k, i) => {
                const fx = hx + k * w, uz = (i === 0 || i === 3 ? 0.2 : 0.25) * w, hw = w * 0.1, r = w * 0.05, uy = ust - uz;
                return (
                  <g key={i}>
                    {/* bükülmüş parmak: üstten orta boğum görünür (köşeli yuvarlak), uç kumaşın altına kıvrılır */}
                    <path d={`M ${fx - hw} ${ust + 10} L ${fx - hw} ${uy + r} Q ${fx - hw} ${uy} ${fx - hw + r} ${uy} L ${fx + hw - r} ${uy} Q ${fx + hw} ${uy} ${fx + hw} ${uy + r} L ${fx + hw} ${ust + 10} Z`} fill="#f2ccac" stroke={O} strokeWidth={4} strokeLinejoin="round" />
                    <path d={`M ${fx - hw * 0.7} ${uy + uz * 0.3} Q ${fx} ${uy + uz * 0.22} ${fx + hw * 0.7} ${uy + uz * 0.3}`} stroke="#c89878" strokeWidth={3} fill="none" />
                    <rect x={fx - hw * 0.6} y={uy + 3} width={hw * 1.2} height={uz * 0.16} rx={3} fill="#ffe4d0" opacity={0.6 * tut} />
                  </g>
                );
              })}
              {/* başparmak içe (yanda, kumaşı sıkıştırır) */}
              <path d={`M ${hx - sd * w * 0.42} ${ust + w * 0.25} Q ${hx - sd * w * 0.6} ${ust + w * 0.05} ${hx - sd * w * 0.48} ${ust - w * 0.12} Q ${hx - sd * w * 0.38} ${ust - w * 0.16} ${hx - sd * w * 0.34} ${ust - w * 0.02} Z`} fill="#eec4a2" stroke={O} strokeWidth={4.5} strokeLinejoin="round" />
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

/* ================================================================== B11 P2 görünümleri */
/** Ece'nin bakış açısı (ambulans tavanı): göz kapağı çerçevesi, bulanıklık, ters ışıkta eğilen figür (sağlıkçı / Mert), maske kenarı */
const AmbPov: React.FC<{ p: Prm; tg: number; f: number; sag: KarCiz | null; mert: KarCiz | null }> = ({ p, tg, f, sag, mert }) => {
  const ap = kf1(p.kapak, tg, 1);
  const bgB = kf1(p.bgBlur, tg, 6), yzB = kf1(p.yuzBlur, tg, 4);
  const isik = kf1(p.yuzIsik, tg, 0.2);
  const mk = kf1(p.mertK, tg, 0);
  const egil = kf(p.egilPov, tg, [0, 0, 1]);   // [dx, dy, ölçek]: figür eğildikçe büyür
  const bug = kf1(p.povBugu, tg, 0.2);
  const kalp = (p.kalp ?? []) as number[];
  const kd = bipFaz(kalp, tg).d;
  const nab = kd < 0.12 ? Math.sin((kd / 0.12) * Math.PI) : 0;
  const fz = (tg * 2.6) % 1, kir = (fz < 0.08 || (fz > 0.14 && fz < 0.22)) ? 1 : 0, mav = ((fz > 0.5 && fz < 0.58) || (fz > 0.64 && fz < 0.72)) ? 1 : 0;
  const bantlar = (p.povBant ?? []) as number[][];
  const yT = 960 - 1150 * ap, yB = 960 + 1150 * ap;
  const el = (k: string) => kf(p[k], tg, [0, 0, 0]);
  const [hAlx, hAly, hAlk] = el("elAlin"), [hMx, hMy, hMk] = el("elMaske");
  const figur = (k: KarCiz | null, op: number) => (k && op > 0.01 ? (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: op, transformOrigin: "540px 820px", transform: `translate(${egil[0]}px, ${egil[1]}px) scale(${egil[2]}) rotate(-10deg)`, filter: `blur(${yzB.toFixed(2)}px) brightness(${(0.07 + 0.93 * isik).toFixed(3)}) saturate(${(0.35 + 0.65 * isik).toFixed(3)}) drop-shadow(0 -6px 10px rgba(235,245,255,${(0.85 * (1 - isik)).toFixed(2)}))` }}>{kar(k)}</div>
  ) : null);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "540px 900px", transform: `scale(${1 + 0.014 * nab})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: `blur(${bgB.toFixed(2)}px)` }}>
        <SVG>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#aab6c0" />
          {/* tavan: LED panel (figürün arkasında, ters ışık), tutunma barı, dolap kenarları, serum */}
          <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12pled)" />
          <rect x={300} y={180} width={520} height={260} rx={30} fill="#ffffff" />
          <path d="M -200 560 H 1300" stroke="#7a868e" strokeWidth={26} strokeLinecap="round" />
          <rect x={-600} y={-400} width={430} height={2720} fill="#7f8a92" />
          <rect x={920} y={-400} width={800} height={2720} fill="#8a959c" />
          <g transform={`rotate(${6 * Math.sin(tg * 1.4)} 120 -100)`}><path d="M 60 120 L 180 120 L 170 360 Q 120 390 70 360 Z" fill="#e8f4fa" fillOpacity={0.8} /></g>
        </SVG>
      </div>
      <SVG><defs><radialGradient id="b12pled" cx="0.52" cy="0.12" r="0.7"><stop offset="0" stopColor="#ffffff" stopOpacity={1} /><stop offset="0.45" stopColor="#dfe8ee" stopOpacity={0.8} /><stop offset="1" stopColor="#7a8690" stopOpacity={0} /></radialGradient>
        <filter id="b12pbl"><feGaussianBlur stdDeviation="34" /></filter><filter id="b12pbl2"><feGaussianBlur stdDeviation="14" /></filter><filter id="b12pbl3"><feGaussianBlur stdDeviation="26" /></filter></defs>
        <ellipse cx={560} cy={300} rx={520} ry={360} fill="#ffffff" opacity={0.55} filter="url(#b12pbl)" />
      </SVG>
      {figur(sag, 1 - mk)}
      {figur(mert, mk)}
      {/* yakındaki eller (odak dışı): alnına uzanan el; maskeyi düzelten parmaklar */}
      <SVG>
        {hAlk > 0.01 ? <g opacity={0.9 * hAlk} filter="url(#b12pbl3)"><Kol S={[1500, 1300]} E={[1150, 520]} H={[hAlx, hAly]} w={130} renk="#1f3050" manset="#16233c" el="#f0c8a4" poz="acik" ayna /></g> : null}
        {hMk > 0.01 ? <g opacity={0.9 * hMk} filter="url(#b12pbl3)"><Kol S={[1500, 2500]} E={[1150, 2150]} H={[hMx, hMy]} w={120} renk="#1f3050" manset="#16233c" el="#f0c8a4" poz="tutam" ayna /><Kol S={[-420, 2500]} E={[-80, 2150]} H={[1080 - hMx, hMy + 20]} w={120} renk="#1f3050" manset="#16233c" el="#f0c8a4" poz="tutam" /></g> : null}
      </SVG>
      {/* ışık bantları (geçen sokak lambaları) + çakar */}
      <SVG blend="screen">
        {bantlar.map(([b0, b1], i) => { const u = (tg - b0) / (b1 - b0); return u >= 0 && u < 1 ? <path key={i} d={`M ${1700 - u * 2800} -400 l 420 0 l -700 2720 l -420 0 Z`} fill="#ffd890" opacity={0.5 * Math.sin(u * Math.PI)} filter="url(#b12pbl)" /> : null; })}
        {kir || mav ? <rect x={-600} y={-400} width={2280} height={2720} fill={kir ? "#ff3030" : "#3060ff"} opacity={0.1} /> : null}
      </SVG>
      {/* maskenin içten görünen kenarı (alt), nefesle buğulanır */}
      <SVG>
        <g filter="url(#b12pbl2)">
          <path d="M -300 2320 Q -200 1560 540 1520 Q 1280 1560 1380 2320 Z" fill="#bfe6d6" opacity={0.32} />
          <path d="M -200 2000 Q -60 1600 540 1570 Q 1140 1600 1280 2000" stroke="#e8fff6" strokeWidth={26} fill="none" opacity={0.5} />
          <path d="M -300 2320 Q -200 1560 540 1520 Q 1280 1560 1380 2320 Z" fill="#ffffff" opacity={0.5 * bug} />
        </g>
      </SVG>
      {/* göz kapakları: üst ve alt (yumuşak koyu kenar) */}
      <SVG>
        <g filter="url(#b12pbl)">
          <path d={`M -700 -500 L 1780 -500 L 1780 ${960 + 400 * (1 - ap)} Q 540 ${2 * yT - 960} -700 ${960 + 400 * (1 - ap)} Z`} fill="#0a0608" />
          <path d={`M -700 2420 L 1780 2420 L 1780 ${960 - 400 * (1 - ap)} Q 540 ${2 * yB - 960} -700 ${960 - 400 * (1 - ap)} Z`} fill="#0a0608" />
        </g>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#000" opacity={cl(1 - ap * 4)} />
      </SVG>
    </div>
  );
};

/** hastane genel duvar/zemin dokusu */
const HastaneArka: React.FC<{ kay?: number; perde?: boolean }> = ({ kay = 0, perde }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#dde7e2" />
    <rect x={-600} y={-400} width={2280} height={480} fill="#eef3f1" />
    {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 560 - kay) % 2800 + 2800) % 2800 - 700; return <g key={i}><rect x={x} y={40} width={300} height={44} rx={8} fill="#ffffff" /><ellipse cx={x + 150} cy={110} rx={260} ry={90} fill="#ffffff" opacity={0.35} /></g>; })}
    <rect x={-600} y={1120} width={2280} height={22} fill="#b89a74" />
    <rect x={-600} y={1142} width={2280} height={8} fill="#8a6e50" />
    <rect x={-600} y={1450} width={2280} height={40} fill="#9aa6a8" />
    <rect x={-600} y={1490} width={2280} height={900} fill="#c4ced0" />
    {[0, 1, 2, 3].map((i) => { const x = ((i * 700 - kay * 1.2) % 2800 + 2800) % 2800 - 700; return <ellipse key={i} cx={x + 150} cy={1640} rx={150} ry={30} fill="#ffffff" opacity={0.35} />; })}
    {perde ? null : [0, 1].map((i) => { const x = ((i * 1300 + 300 - kay) % 2600 + 2600) % 2600 - 700; return <g key={`k${i}`}><rect x={x} y={420} width={300} height={1030} fill="#b8c8cc" stroke="#8a9a9e" strokeWidth={8} /><rect x={x + 210} y={900} width={60} height={14} rx={5} fill="#7a8a8e" /><rect x={x + 60} y={500} width={180} height={150} fill="#e8f2f4" stroke="#8a9a9e" strokeWidth={5} /></g>; })}
  </g>
);
/** raylı perde paneli (plili), x0..x1 arası */
export const PerdePanel: React.FC<{ x0: number; x1: number; y0?: number; y1?: number; renk?: string }> = ({ x0, x1, y0 = 120, y1 = 1700, renk = "#5f9e9c" }) => {
  const n = Math.max(2, Math.round((x1 - x0) / 70));
  return (
    <g>
      <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 8} ${y1} Q ${(x0 + x1) / 2} ${y1 + 20} ${x0 - 8} ${y1} Z`} fill={renk} stroke="#3a6a68" strokeWidth={5} />
      {new Array(n).fill(0).map((_, i) => { const x = x0 + ((i + 0.5) / n) * (x1 - x0); return <path key={i} d={`M ${x} ${y0 + 10} Q ${x + 14} ${(y0 + y1) / 2} ${x - 6} ${y1 - 10}`} stroke="#4a8482" strokeWidth={14} fill="none" opacity={0.7} />; })}
      {new Array(n).fill(0).map((_, i) => { const x = x0 + ((i + 0.2) / n) * (x1 - x0); return <path key={`h${i}`} d={`M ${x} ${y0 + 10} Q ${x + 10} ${(y0 + y1) / 2} ${x - 4} ${y1 - 10}`} stroke="#86c0bc" strokeWidth={6} fill="none" opacity={0.6} />; })}
      {new Array(n + 1).fill(0).map((_, i) => <circle key={`r${i}`} cx={x0 + (i / n) * (x1 - x0)} cy={y0 - 6} r={9} fill="#c8ccd0" stroke="#6a7276" strokeWidth={3} />)}
    </g>
  );
};

/** hastane girişi: gece, ACİL tabelası, otomatik cam kapı, ıslak zemin; ambulans gelir, durur, arka kapı açılır */
const HastaneDis: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const [ax] = kf(p.ambX2, tg, [400]);
  const kapi = kf1(p.camKapi, tg, 0), arka = kf1(p.arkaKapi, tg, 0);
  const fren = kf1(p.fren, tg, 0);
  const tit = 0.92 + 0.08 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
  return (
    <SVG>
      <defs>
        <linearGradient id="b12hgok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05070f" /><stop offset="1" stopColor="#141a2c" /></linearGradient>
        <radialGradient id="b12kir"><stop offset="0" stopColor="#ff3030" stopOpacity={0.6} /><stop offset="1" stopColor="#ff3030" stopOpacity={0} /></radialGradient>
        <radialGradient id="b12mav"><stop offset="0" stopColor="#3a70ff" stopOpacity={0.6} /><stop offset="1" stopColor="#3a70ff" stopOpacity={0} /></radialGradient>
        <linearGradient id="b12far" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff2c8" stopOpacity={0.35} /><stop offset="1" stopColor="#fff2c8" stopOpacity={0} /></linearGradient>
        <filter id="b12hbl"><feGaussianBlur stdDeviation="14" /></filter><filter id="b12hbl2"><feGaussianBlur stdDeviation="30" /></filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12hgok)" />
      {/* bina cephesi: soğuk ışıklı pencere sıraları */}
      <rect x={-600} y={80} width={2280} height={800} fill="#2a3242" />
      {new Array(4).fill(0).map((_, r) => new Array(11).fill(0).map((__, c) => <rect key={`${r}-${c}`} x={-560 + c * 210} y={130 + r * 170} width={150} height={100} fill={random(`h${r}${c}`) > 0.35 ? "#cfe0ea" : "#1c2432"} opacity={0.75} />))}
      {/* saçak + gömme lambalar */}
      <rect x={-600} y={860} width={2280} height={70} fill="#d8dcde" stroke="#6a7276" strokeWidth={6} />
      {[-200, 200, 600, 1000].map((x) => <g key={x}><ellipse cx={x} cy={930} rx={40} ry={8} fill="#fffbe8" /><path d={`M ${x - 40} 934 L ${x - 160} 1460 L ${x + 160} 1460 L ${x + 40} 934 Z`} fill="#fffbe8" opacity={0.08} /></g>)}
      {/* ACİL tabelası (kırmızı ışıklı) */}
      <g transform="translate(830 790)">
        <rect x={-210} y={-70} width={420} height={140} rx={14} fill="#1a0a0c" stroke="#3a3a40" strokeWidth={8} />
        <text x={0} y={42} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={112} fill="#ff2a2a" opacity={tit} letterSpacing={6}>ACİL</text>
        <ellipse cx={0} cy={0} rx={330} ry={170} fill="#ff2020" opacity={0.18 * tit} filter="url(#b12hbl2)" />
      </g>
      {/* cam otomatik kapı (içerisi aydınlık); kanatlar iki yana kayar */}
      <rect x={620} y={930} width={440} height={530} fill="#eef6f4" />
      <ellipse cx={840} cy={1200} rx={260} ry={260} fill="#ffffff" opacity={0.5} filter="url(#b12hbl2)" />
      {[-1, 1].map((sd) => <rect key={sd} x={840 + (sd < 0 ? -220 - 200 * kapi : 200 * kapi)} y={930} width={220} height={530} fill="#bcd6e0" fillOpacity={0.55} stroke="#5a6a72" strokeWidth={8} />)}
      <rect x={612} y={922} width={456} height={546} fill="none" stroke="#5a6266" strokeWidth={16} />
      {/* rampa + ıslak zemin */}
      <rect x={-600} y={1460} width={2280} height={900} fill="#1a1e26" />
      <path d="M 560 1460 L 1120 1460 L 1300 1700 L 380 1700 Z" fill="#3a4048" opacity={0.6} />
      <g filter="url(#b12hbl)" opacity={0.7}>
        <rect x={720} y={1480} width={230} height={500} fill="#ff2a2a" opacity={0.35 * tit} />
        <rect x={650} y={1480} width={380} height={340} fill="#eef6f4" opacity={0.25} />
      </g>
      {/* ambulans: gelir, durur (fren lambası), arka kapı açılır */}
      <g transform={`translate(${ax} ${1384 + 2 * 112 * 0.86}) scale(0.86 -0.86)`} opacity={0.18} filter="url(#b12hbl)"><Ambulans tg={tg} f={f} isik={0} ayna /></g>
      <g transform={`translate(${ax} 1384) scale(0.86)`}>
        {/* arka kapının içinden sızan sıcak ışık (önce), kapı kanadı açılınca */}
        <Ambulans tg={tg} f={f} isik={1} ayna />
        <g transform="scale(-1 1)">
          <rect x={-450} y={-50} width={30} height={46} rx={6} fill="#ff2020" opacity={0.3 + 0.7 * fren} />
          <ellipse cx={-470} cy={-26} rx={90} ry={60} fill="#ff2020" opacity={0.35 * fren} filter="url(#b12hbl)" />
          {arka > 0.01 ? <path d={`M -430 -262 L ${-430 - 190 * arka} ${-280 + 10 * arka} L ${-430 - 190 * arka} ${110 - 10 * arka} L -430 92 Z`} fill="#e8eaec" stroke={O} strokeWidth={6} /> : null}
          {arka > 0.01 ? <rect x={-424 - 180 * arka} y={-230} width={150 * arka} height={90} rx={6} fill="#c8d8e0" stroke={O} strokeWidth={4} /> : null}
          {arka > 0.3 ? <path d="M -428 -240 L -428 80" stroke="#fffbe8" strokeWidth={10} opacity={0.6 * arka} /> : null}
          {arka > 0.3 ? <path d="M -430 -240 L -760 -160 L -760 300 L -430 90 Z" fill="#fff2d0" opacity={0.18 * arka} filter="url(#b12hbl)" /> : null}
        </g>
      </g>
    </SVG>
  );
};

/** koridor, alçak takip: tekerlekler, sağlıkçının botları, annenin terlikli ayakları */
const KoridorAyak: React.FC<{ p: Prm; tg: number; C: Record<string, KarCiz | null> }> = ({ p, tg, C }) => {
  const kay = kf1(p.kay2, tg, 0);
  const tek = kay * 1.8;
  return (
    <>
      <SVG><HastaneArka kay={kay} /><rect x={-600} y={2300} width={2280} height={800} fill="#c4ced0" /></SVG>
      {C.sag ? kar(C.sag) : null}
      <SVG>
        {/* sedyenin alt şasisi + teker çatalları (dönen tekerler) */}
        <rect x={-300} y={1330} width={1700} height={44} rx={10} fill="#8a949a" stroke="#4a5458" strokeWidth={6} />
        <path d="M -200 1374 L -120 1760 M 1300 1374 L 1220 1760 M 200 1374 L 420 1760 M 900 1374 L 680 1760" stroke="#7a848a" strokeWidth={24} strokeLinecap="round" />
        {[-120, 420, 680, 1220].map((x) => <g key={x} transform={`translate(${x} 1820)`}><rect x={-14} y={-60} width={28} height={40} fill="#5a646a" /><circle r={52} fill="#1c1e22" stroke="#4a4e54" strokeWidth={6} /><g transform={`rotate(${tek})`}><path d="M -40 0 H 40 M 0 -40 V 40" stroke="#5a5e64" strokeWidth={8} /></g><circle r={12} fill="#8a8e94" /></g>)}
        <ellipse cx={540} cy={1890} rx={900} ry={30} fill="#000" opacity={0.18} />
      </SVG>
      {C.anne ? kar(C.anne) : null}
    </>
  );
};

/** perde dışı: hemşire anneyi omuzlarından tutar, perde önünde kapanır */
const PerdeDis: React.FC<{ p: Prm; tg: number; C: Record<string, KarCiz | null> }> = ({ p, tg, C }) => {
  const pk = kf1(p.perdeKenar, tg, -500);
  return (
    <>
      <SVG><defs><filter id="b12obl"><feGaussianBlur stdDeviation="14" /></filter></defs><HastaneArka /></SVG>
      {C.anne ? kar(C.anne) : null}
      {C.hem ? kar(C.hem) : null}
      <SVG>
        <rect x={-600} y={96} width={2280} height={16} fill="#9aa2a6" />
        <PerdePanel x0={-620} x1={pk} y0={112} y1={2300} />
        <rect x={pk - 30} y={112} width={60} height={2200} fill="#000" opacity={0.12} filter="url(#b12obl)" />
      </SVG>
    </>
  );
};

/** göz makrosu: doktorun başparmağı göz kapağını kaldırır; ışık kalemi; göz bebeği küçülür */
const GozMakro: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const ac = kf1(p.kapakAc, tg, 0);           // 0 kapalı, 1 açık
  const isik = kf1(p.kalemIsik, tg, 0);
  const pr = 54 - 30 * cl(kf1(p.bebek, tg, 0));
  const [tx, ty, tk] = kf(p.basparmak, tg, [700, -300, 0]);
  const cx = 540, cy = 1000, rx = 390, ry = 165;
  const ust = cy - ry * (0.15 + 0.95 * ac);   // üst kapağın kenarı
  return (
    <SVG>
      <defs>
        <radialGradient id="b12gten" gradientUnits="userSpaceOnUse" cx={540} cy={900} r={1300}><stop offset="0" stopColor="#f6d2b4" /><stop offset="1" stopColor="#b8845e" /></radialGradient>
        <radialGradient id="b12iris" cx="0.5" cy="0.5" r="0.5"><stop offset="0.3" stopColor="#7a5232" /><stop offset="0.85" stopColor="#4a2e1a" /><stop offset="1" stopColor="#2a1a10" /></radialGradient>
        <radialGradient id="b12kalem" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fffbe8" stopOpacity={0.9} /><stop offset="1" stopColor="#fffbe8" stopOpacity={0} /></radialGradient>
        <clipPath id="b12gozk"><path d={`M ${cx - rx} ${cy} Q ${cx} ${2 * ust - cy} ${cx + rx} ${cy} Q ${cx} ${cy + ry * 1.05} ${cx - rx} ${cy} Z`} /></clipPath>
        <filter id="b12gbl"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12gten)" />
      {/* kaş (makyajlı, düzgün) */}
      <path d={`M ${cx - 360} ${cy - 330} Q ${cx - 40} ${cy - 470} ${cx + 360} ${cy - 360} Q ${cx - 40} ${cy - 420} ${cx - 360} ${cy - 300} Z`} fill="#3a2418" />
      {/* göz akı, iris, göz bebeği (kapak açıldıkça görünür) */}
      <g clipPath="url(#b12gozk)">
        <rect x={cx - rx} y={cy - 200} width={rx * 2} height={400} fill="#f4ecea" />
        <path d={`M ${cx - rx + 20} ${cy + 10} q 60 -10 120 6 M ${cx + rx - 30} ${cy - 6} q -50 14 -110 0`} stroke="#d86a6a" strokeWidth={3} opacity={0.6} fill="none" />
        <circle cx={cx + 6} cy={cy - 8} r={150} fill="url(#b12iris)" />
        {new Array(24).fill(0).map((_, i) => { const a = (i / 24) * Math.PI * 2; return <path key={i} d={`M ${cx + 6 + Math.cos(a) * (pr + 6)} ${cy - 8 + Math.sin(a) * (pr + 6)} L ${cx + 6 + Math.cos(a) * 140} ${cy - 8 + Math.sin(a) * 140}`} stroke="#9a6a42" strokeWidth={3} opacity={0.5} />; })}
        <circle cx={cx + 6} cy={cy - 8} r={pr} fill="#060404" />
        <circle cx={cx + 46} cy={cy - 40} r={16 + 12 * isik} fill="#ffffff" opacity={0.45 + 0.55 * isik} />
        <circle cx={cx - 30} cy={cy + 20} r={6} fill="#ffffff" opacity={0.6} />
        <path d={`M ${cx - rx} ${ust - 4} Q ${cx} ${2 * ust - cy - 30} ${cx + rx} ${ust - 4}`} stroke="#000" strokeWidth={40} opacity={0.18} fill="none" />
      </g>
      {/* alt kapak + kirpikler; üst kapak (deri) yukarı çekilir; eyeliner + rimel */}
      <path d={`M ${cx - rx} ${cy} Q ${cx} ${cy + ry * 1.05} ${cx + rx} ${cy}`} stroke="#b07a5a" strokeWidth={8} fill="none" />
      {new Array(9).fill(0).map((_, i) => { const u = (i + 1) / 10, x = cx - rx + u * rx * 2, y = cy + ry * 1.05 * 4 * u * (1 - u) * 0.5; return <path key={`a${i}`} d={`M ${x} ${y} l ${(u - 0.5) * 12} 18`} stroke="#1a1010" strokeWidth={3} />; })}
      <path d={`M ${cx - rx - 200} ${ust - 420} L ${cx + rx + 200} ${ust - 440} L ${cx + rx + 30} ${cy + 6} L ${cx + rx} ${cy} Q ${cx} ${2 * ust - cy} ${cx - rx} ${cy} L ${cx - rx - 30} ${cy + 6} Z`} fill="url(#b12gten)" />
      <path d={`M ${cx - rx + 10} ${cy - 4} Q ${cx} ${2 * ust - cy - 20} ${cx + rx - 10} ${cy - 4}`} stroke="#6a3a4a" strokeWidth={34} fill="none" opacity={0.18} />
      <path d={`M ${cx - rx} ${cy} Q ${cx} ${2 * ust - cy} ${cx + rx} ${cy}`} stroke="#140c0c" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M ${cx + rx - 10} ${cy - 4} l 70 -40`} stroke="#140c0c" strokeWidth={12} strokeLinecap="round" />
      {new Array(30).fill(0).map((_, i) => { const u = (i + 0.5) / 30, x = cx - rx + u * rx * 2, y = cy + (ust - cy) * 4 * u * (1 - u), L = (40 + 34 * Math.sin(u * Math.PI)) * (0.85 + 0.3 * random(`kp${i}`)), a = (u - 0.5) * 1.4; return <path key={`k${i}`} d={`M ${x} ${y} q ${Math.sin(a) * L * 0.4} ${-L * 0.6} ${Math.sin(a) * L + (u - 0.5) * 20} ${-L}`} stroke="#0a0606" strokeWidth={4.5 - 2 * Math.abs(u - 0.5)} fill="none" strokeLinecap="round" />; })}
      <path d={`M ${cx - rx + 40} ${ust - 90 - 40 * ac} Q ${cx} ${ust - 150 - 50 * ac} ${cx + rx - 40} ${ust - 90 - 40 * ac}`} stroke="#c8906e" strokeWidth={6} fill="none" opacity={0.8} />
      {/* doktorun başparmağı (üstten, kapağı yukarı çeker) */}
      {tk > 0.01 ? <g opacity={tk} transform={`translate(${tx} ${ty}) rotate(-12)`}>
        <path d="M -110 -900 L -120 -120 Q -118 30 0 40 Q 118 30 120 -120 L 110 -900 Z" fill="#e6bc9a" stroke={O} strokeWidth={8} />
        <path d="M -70 -110 Q -66 -10 0 -4 Q 66 -10 70 -110 Q 60 -170 0 -172 Q -60 -170 -70 -110 Z" fill="#f2d2c0" stroke="#c89a7a" strokeWidth={4} />
        <path d="M -100 -300 Q 0 -280 100 -300 M -96 -330 Q 0 -310 96 -330" stroke="#c89a7a" strokeWidth={5} fill="none" />
      </g> : null}
      {/* ışık kalemi (sağdan) + ışık */}
      {isik > 0.01 || kf1(p.kalemVar, tg, 0) > 0.5 ? <g transform="translate(860 1420) rotate(-34)">
        <rect x={-30} y={-30} width={700} height={60} rx={24} fill="#c8ccd2" stroke={O} strokeWidth={6} />
        <rect x={120} y={-34} width={30} height={68} fill="#8a9098" />
        <rect x={-50} y={-36} width={40} height={72} rx={10} fill="#5a6068" stroke={O} strokeWidth={5} />
        <circle cx={-52} cy={0} r={22} fill="#fffbe8" opacity={0.4 + 0.6 * isik} />
      </g> : null}
      <ellipse cx={cx + 60} cy={cy - 20} rx={520} ry={360} fill="url(#b12kalem)" opacity={0.7 * isik} style={{ mixBlendMode: "screen" }} />
      <rect x={-600} y={-400} width={2280} height={2720} fill="#000" opacity={0.25 * (1 - isik)} />
    </SVG>
  );
};

/** muayene bölmesi: perdeler, yatak, Ece (yatırılmış), doktor; steteskop, tansiyon manşonu, parmakta oksimetre */
const Muayene: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null>; K: Prm }> = ({ p, tg, C, K }) => {
  const bip = (p.bipler2 ?? []) as number[];
  const st = p.stet as number[] | undefined;    // steteskop göğüs parçası dünya konumu [x, y]
  const stK = kf1(p.stetK, tg, 0);
  const man = kf1(p.manson, tg, 0);              // manşon şişme 0..1
  const [mx, my, ma] = (p.mansonYer ?? [0, 0, 0]) as number[];
  const [ox, oy] = (p.oksimetre ?? [0, 0]) as number[];
  const [dbx, dby] = (p.dokBoyun ?? [0, 0]) as number[];
  const ece0 = K.ece as Prm;
  return (
    <>
      <SVG>
        <defs><filter id="b12obl"><feGaussianBlur stdDeviation="14" /></filter></defs>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#d8e4e0" />
        <rect x={-600} y={96} width={2280} height={16} fill="#9aa2a6" />
        <PerdePanel x0={-620} x1={1700} y0={112} y1={1500} />
        {/* duvar monitörü + oksijen çıkışı (perde arkasındaki duvar parçası) */}
        <g transform="translate(860 300)"><Monitor tg={tg} bip={bip} spo={kf1(p.spo2, tg, 97)} /></g>
        <rect x={-600} y={1450} width={2280} height={900} fill="#c4ced0" />
        {/* yatak başlığı */}
        <rect x={-120} y={1050} width={60} height={500} fill="#9aa4a8" />
      </SVG>
      {C.dok ? C.dok.govde : null}
      <SVG>
        <path d="M -140 1250 Q 500 1220 1440 1240 L 1460 1560 Q 500 1580 -160 1560 Z" fill="#f6f8fa" stroke="#8a9298" strokeWidth={6} />
        <path d="M 20 1240 Q 170 1220 300 1240 L 300 1420 Q 160 1440 10 1420 Z" fill="#ffffff" stroke="#c8d0d6" strokeWidth={4} />
      </SVG>
      {ece0 ? <Yatir k={C.ece ?? null} q={ece0} tg={tg} ara={<Battaniye q={ece0} tg={tg} />} /> : null}
      <SVG>
        {/* tansiyon manşonu (Ece'nin kolunda), oksimetre (parmakta, kırmızı ışık) */}
        {ma ? <g transform={`translate(${mx} ${my}) rotate(${ma})`}><rect x={-44} y={-30 - 6 * man} width={88} height={60 + 12 * man} rx={14} fill="#2a4a7a" stroke={O} strokeWidth={4} /><path d="M 0 30 Q 40 120 200 160" stroke="#3a3e44" strokeWidth={6} fill="none" /></g> : null}
        {ox ? <g transform={`translate(${ox} ${oy})`}><rect x={-20} y={-16} width={40} height={30} rx={8} fill="#e8eaec" stroke={O} strokeWidth={3} /><circle cx={0} cy={0} r={18} fill="#ff2020" opacity={0.35} filter="url(#b12obl)" /><path d="M 18 0 Q 120 30 200 -40" stroke="#5a5e64" strokeWidth={4} fill="none" /></g> : null}
        {/* steteskop: göğüs parçası Ece'nin göğsünde (battaniye üstünden), hortum doktorun boynuna */}
        {st && stK > 0.01 ? <g opacity={stK}><path d={`M ${st[0]} ${st[1]} Q ${(st[0] + dbx) / 2 + 60} ${(st[1] + dby) / 2 + 80} ${dbx} ${dby}`} stroke="#2a2a2e" strokeWidth={8} fill="none" /><circle cx={st[0]} cy={st[1]} r={20} fill="#c8ccd0" stroke={O} strokeWidth={4} /></g> : null}
      </SVG>
      {C.dok ? C.dok.on : null}
      <SVG blend="soft-light"><ellipse cx={540} cy={500} rx={900} ry={700} fill="#ffffff" opacity={0.4} /></SVG>
      <SVG><defs><radialGradient id="b12mvin" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#0a1012" stopOpacity={0} /><stop offset="1" stopColor="#0a1012" stopOpacity={0.5} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12mvin)" /></SVG>
    </>
  );
};

/** perde önü: doktor (solda) ve anne (sağda); arkada koridor; perde aralığından Ece'nin yatağı */
const PerdeOnu: React.FC<{ p: Prm; tg: number; C: Record<string, KarCiz | null> }> = ({ p, tg, C }) => {
  const pk = kf1(p.perdeAc, tg, 0);   // doktor perdeyi aralar
  return (
    <>
      <SVG>
        <HastaneArka perde />
        <rect x={-600} y={96} width={2280} height={16} fill="#9aa2a6" />
        {/* sol: bölmenin perdesi; aralıktan yatak ve monitör ışığı */}
        <rect x={-140} y={112} width={260} height={1400} fill="#c8d8d4" />
        <path d="M -120 1240 L 120 1230 L 120 1400 L -120 1410 Z" fill="#f4f6f8" />
        <rect x={-60} y={520} width={140} height={90} rx={8} fill="#0a1a10" stroke="#4a5058" strokeWidth={5} />
        <path d="M -50 570 l 30 0 l 8 -20 l 8 34 l 8 -14 l 60 0" stroke="#4aff7a" strokeWidth={4} fill="none" />
        <PerdePanel x0={-620} x1={-140 + 120 * pk} y0={112} y1={1700} />
        <PerdePanel x0={120 + 80 * pk} x1={420 + 40 * pk} y0={112} y1={1700} />
        {/* koridorda bekleme bankı, el dezenfektanı */}
        <rect x={700} y={1250} width={560} height={40} rx={10} fill="#5a7a8a" />
        <path d="M 740 1290 L 740 1460 M 1220 1290 L 1220 1460" stroke="#4a5a62" strokeWidth={14} />
        <rect x={1180} y={760} width={70} height={130} rx={12} fill="#e8ecee" stroke="#7a868a" strokeWidth={5} />
        <rect x={1195} y={800} width={40} height={40} fill="#8ac0e0" />
      </SVG>
      {C.dok ? kar(C.dok) : null}
      {C.anne ? kar(C.anne) : null}
      <SVG blend="soft-light"><ellipse cx={540} cy={300} rx={900} ry={600} fill="#ffffff" opacity={0.35} /></SVG>
      <SVG><defs><radialGradient id="b12povin" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#0a1012" stopOpacity={0} /><stop offset="1" stopColor="#0a1012" stopOpacity={0.5} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12povin)" /></SVG>
    </>
  );
};

/** kapanış: solda perde aralığından uyuyan Ece; sağda koridorun ucunda çıkan sağlıkçı durur, döner, ensesini ovuşturur */
const Kapanis: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null>; K: Prm }> = ({ p, tg, f, C, K }) => {
  const bip = (p.bipler2 ?? []) as number[];
  const { d } = bipFaz(bip, tg);
  const ece0 = K.ece as Prm;
  return (
    <>
      <SVG>
        {/* sağ: perspektif koridor; ucunda cam kapı (gece), tavanda floresan sırası */}
        <defs><filter id="b12obl"><feGaussianBlur stdDeviation="14" /></filter></defs>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#cfdcd8" />
        <path d="M 600 -400 L 1680 -400 L 1680 2320 L 600 2320 L 780 1200 L 780 760 Z" fill="#dfe8e4" />
        <path d="M 780 760 L 1000 760 L 1000 1200 L 780 1200 Z" fill="#b8ccd4" stroke="#8a9a9e" strokeWidth={8} />
        <path d="M 790 1000 L 990 1000 L 990 1196 L 790 1196 Z" fill="#9ab0ba" />
        <path d="M 890 760 L 890 1200" stroke="#8a9a9e" strokeWidth={6} />
        <path d="M 780 1200 L 1000 1200 L 1680 2320 L 600 2320 Z" fill="#c4ced0" />
        <path d="M 780 760 L 1000 760 L 1680 -400 L 600 -400 Z" fill="#eef3f1" />
        {[0, 1, 2, 3].map((i) => { const k = i / 4, y = -300 + 980 * Math.sqrt(k), w = 220 * (1 - 0.75 * k); return <rect key={i} x={890 - w / 2} y={y} width={w} height={22 * (1 - 0.6 * k)} fill="#ffffff" />; })}
        <path d="M 780 1060 L 600 1500" stroke="#b89a74" strokeWidth={12} />
        <path d="M 1000 1060 L 1680 1700" stroke="#b89a74" strokeWidth={12} />
        <ellipse cx={890} cy={1500} rx={160} ry={260} fill="#ffffff" opacity={0.25} filter="url(#b12obl)" />
      </SVG>
      {C.sag ? kar(C.sag) : null}
      <SVG>
        {/* sol: bölme; perdenin aralığından içerisi (loş, monitör yeşili) */}
        <rect x={-600} y={-400} width={1200} height={2720} fill="#18242a" />
        <rect x={-600} y={96} width={1200} height={16} fill="#9aa2a6" />
        <rect x={-200} y={420} width={200} height={130} rx={10} fill="#04140c" stroke="#3a4048" strokeWidth={6} />
        <path d={`M -190 490 l 40 0 l 10 -26 l 10 44 l 10 -18 l 100 0`} stroke="#4aff7a" strokeWidth={4} fill="none" opacity={0.5 + 0.5 * (d < 0.15 ? 1 : 0)} />
        <ellipse cx={-100} cy={500} rx={500} ry={400} fill="#4aff7a" opacity={0.06 + 0.04 * (d < 0.15 ? 1 : 0)} filter="url(#b12obl)" />
        <path d="M -500 1250 Q 0 1220 560 1240 L 560 1560 Q 0 1580 -500 1560 Z" fill="#c8d0d8" />
      </SVG>
      {ece0 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: "brightness(0.62) saturate(0.85)" }}><Yatir k={C.ece ?? null} q={ece0} tg={tg} ara={<Battaniye q={ece0} tg={tg} />} /></div> : null}
      <SVG>
        <PerdePanel x0={-620} x1={-240} y0={112} y1={2300} renk="#4f8e8c" />
        <PerdePanel x0={440} x1={620} y0={112} y1={2300} renk="#4f8e8c" />
      </SVG>
      <SVG><defs><radialGradient id="b12kvin" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stopColor="#060a0c" stopOpacity={0} /><stop offset="1" stopColor="#060a0c" stopOpacity={0.65} /></radialGradient></defs><rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12kvin)" /></SVG>
    </>
  );
};


/** B11 P3 tasarım sayfası: rüya yaratığı (mod 0 tam boy, 1 jumpscare yakın, 2 perde arkası) */
const Tasarim: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const mod = basamak<number>(p.tasMod, tg, 0);
  const toy = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -46 -64 Q -52 -20 -50 0 L -6 0 Q -4 -30 -8 -64 Z M 2 -64 Q 0 -30 4 0 L 46 0 Q 50 -24 42 -64 Z" fill="#1c1416" stroke="#140c0e" strokeWidth={5} /></g>;
  if (mod === 1) {
    return (
      <SVG>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#06080a" />
        <ellipse cx={540} cy={900} rx={900} ry={900} fill="#1a3a26" opacity={0.35} />
        <g transform="translate(540 820) rotate(-10) scale(2.1)"><KeciYuz agiz={kf1(p.tasAgiz, tg, 1)} t={tg} id="tsy" /></g>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#7aff9a" opacity={0.05} />
      </SVG>
    );
  }
  if (mod === 2) {
    const kab = 0.5 + 0.5 * Math.sin(tg * 2);
    return (
      <SVG>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#0e1416" />
        <rect x={-600} y={1500} width={2280} height={900} fill="#1a2224" />
        <PerdePanel x0={-200} x1={1280} y0={0} y1={1560} renk="#3f6e6c" />
        <path d={`M 380 ${700 - 40 * kab} Q 540 ${560 - 60 * kab} 700 ${700 - 40 * kab} Q 760 1000 720 1200 L 360 1200 Q 320 1000 380 ${700 - 40 * kab} Z`} fill="#6a9e9c" opacity={0.55} />
        <path d={`M 400 ${720 - 40 * kab} Q 540 ${600 - 60 * kab} 680 ${720 - 40 * kab}`} stroke="#9ad0cc" strokeWidth={10} fill="none" opacity={0.6} />
        {toy(440, 1600, 1.3)}{toy(640, 1590, 1.3)}
        <rect x={-600} y={1560} width={2280} height={60} fill="#7aff9a" opacity={0.05} />
      </SVG>
    );
  }
  return (
    <SVG>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#0c1012" />
      <rect x={-600} y={1600} width={2280} height={800} fill="#1a2022" />
      <ellipse cx={200} cy={900} rx={700} ry={900} fill="#2a5a3a" opacity={0.25} />
      <g transform="translate(540 1800) scale(1.05)"><Toynakli agiz={kf1(p.tasAgiz, tg, 0)} kafaAci={-38} t={tg} id="tst" /></g>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#7aff9a" opacity={0.04} />
    </SVG>
  );
};


/* ================================================================== B11 P3: gözetim odası (rüya) — görüntü yönetmeni sürümü
 * Oda planı (tutarlı): Ece pencere tarafındaki yatakta, başı kuzey duvarda. POV (ayak ucuna bakış): SAĞDA pencere (panjur, sokak ışığı) ve
 * refakatçi koltuğunda uyuyan anne (Ece'nin sağ elini tutar), SAĞ ÜSTTE yatak başındaki monitör (kol üstünde, kablolar Ece'ye iner),
 * SOLDA yan yatağı ayıran çekili perde, ileride (sol-orta) koridora açılan kapı (alt aralıktan ışık), duvarda saat 03:07.
 * Üçüncü şahıs (yatağın ayak ucundan): pencere + anne SOLDA, perde SAĞDA (POV'un ters açısı).
 * Gerçekçi bölüm: k2 (perde + toynak; temiz plaka + toynak katmanları), k3 (perde aralığı: el + tek göz; panel kaydırma), k4 (atılma). */
const BuyukSVG: React.FC<{ children: React.ReactNode; blend?: React.CSSProperties["mixBlendMode"] }> = ({ children, blend }) => (
  <svg viewBox="-1900 -900 5000 3800" width={5000} height={3800} style={{ position: "absolute", left: -1900, top: -900, overflow: "visible", pointerEvents: "none", mixBlendMode: blend }}>{children}</svg>
);
/** POV paneli için yatay pleli perde (x0..x1, üst y0, etek y1); ışık (0..1) yeşil monitör yansıması */
const PerdeP: React.FC<{ x0: number; x1: number; y0: number; y1: number; renk: string; isik?: number }> = ({ x0, x1, y0, y1, renk, isik = 0 }) => {
  const n = Math.max(3, Math.round((x1 - x0) / 95));
  return (
    <g>
      <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 10} ${y1} ${new Array(n).fill(0).map((_, i) => { const x = x1 - ((i + 0.5) / n) * (x1 - x0); return `Q ${x} ${y1 + 26} ${x - (x1 - x0) / n / 2} ${y1}`; }).join(" ")} L ${x0 - 10} ${y1} Z`} fill={renk} />
      {new Array(n).fill(0).map((_, i) => { const x = x0 + ((i + 0.5) / n) * (x1 - x0); return <path key={i} d={`M ${x} ${y0 + 20} Q ${x + 16} ${(y0 + y1) / 2} ${x - 8} ${y1 - 6}`} stroke="#000" strokeWidth={30} fill="none" opacity={0.22} />; })}
      {new Array(n).fill(0).map((_, i) => { const x = x0 + ((i + 0.15) / n) * (x1 - x0); return <path key={`h${i}`} d={`M ${x} ${y0 + 20} Q ${x + 12} ${(y0 + y1) / 2} ${x - 4} ${y1 - 6}`} stroke="#c8e8e0" strokeWidth={10} fill="none" opacity={0.12 + 0.2 * isik * (i / n)} />; })}
      <rect x={x0} y={y0} width={x1 - x0} height={110} fill="#d0e0dc" opacity={0.18} />
      {new Array(Math.round((x1 - x0) / 26)).fill(0).map((_, i) => <path key={`f${i}`} d={`M ${x0 + i * 26} ${y0} v 110`} stroke="#000" strokeWidth={3} opacity={0.2} />)}
      {new Array(n + 1).fill(0).map((_, i) => <circle key={`r${i}`} cx={x0 + (i / n) * (x1 - x0)} cy={y0 - 8} r={11} fill="#8a9296" />)}
    </g>
  );
};
/** monitör ekranı (yerel 0..w x 0..h): EKG (bip listesiyle), nabız, SpO2; ritim durunca düz çizgi, kırmızı alarm (sessiz) */
export const Monitor3: React.FC<{ tg: number; bip: number[]; dur: number[]; w?: number; h?: number; alarmYok?: boolean; sari?: boolean }> = ({ tg, bip, dur, w = 420, h = 280, alarmYok, sari }) => {
  const [d0, d1] = dur;
  const durdu = tg >= d0 && tg < d1;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = 16 + i * ((w - 140) / 60), tt = tg - (60 - i) * 0.035;
    let y = 0;
    if (!(tt >= d0 && tt < d1)) { const { d } = bipFaz(bip, tt); y = d < 0.03 ? -46 * Math.sin((d / 0.03) * Math.PI) : d < 0.07 ? 18 * Math.sin(((d - 0.03) / 0.04) * Math.PI) : d > 0.2 && d < 0.34 ? -8 * Math.sin(((d - 0.2) / 0.14) * Math.PI) : 0; }
    pts.push(`${x.toFixed(1)},${(h * 0.42 + y).toFixed(1)}`);
  }
  const nb = bipFaz(bip, Math.floor(tg));
  const nabiz = durdu ? "--" : `${Math.round(60 / Math.max(0.35, nb.ara))}`;
  const alarm = !alarmYok && durdu && Math.floor(tg * 2.2) % 2 === 0;
  const sy = sari && Math.floor(tg * 3) % 2 === 0;
  return (
    <g>
      <rect x={-14} y={-14} width={w + 28} height={h + 28} rx={20} fill="#15191c" stroke="#3a4248" strokeWidth={6} />
      <rect x={w / 2 - 40} y={-40} width={80} height={22} rx={8} fill={sy ? "#ffd23a" : "#4a4020"} />
      {sy ? <ellipse cx={w / 2} cy={-30} rx={160} ry={70} fill="#ffd23a" opacity={0.25} /> : null}
      <rect x={0} y={0} width={w} height={h} rx={8} fill={alarm ? "#1a0606" : "#03100a"} />
      <polyline points={pts.join(" ")} fill="none" stroke="#4aff7a" strokeWidth={4} strokeLinejoin="round" />
      <text x={w - 18} y={h * 0.46} textAnchor="end" fontFamily="Arial" fontWeight={900} fontSize={70} fill="#4aff7a">{durdu ? "---" : nabiz}</text>
      <text x={w - 18} y={h * 0.46 + 24} textAnchor="end" fontFamily="Arial" fontSize={18} fill="#4aff7a">NABIZ</text>
      <text x={18} y={h - 24} fontFamily="Arial" fontWeight={900} fontSize={34} fill="#5ac8ff">{durdu ? "SpO2 ---" : "SpO2 98%"}</text>
      {alarm ? <path d={`M ${w - 52} 18 l 20 34 l -40 0 Z`} fill="#ff3a3a" /> : null}
    </g>
  );
};

/** konik uzuv: üç noktalı (A->B kontrol->C) eğri boyunca genişliği wA'dan wC'ye inen kapalı yol */
const uzuvYol = (A: V2, B: V2, Cc: V2, wA: number, wC: number): string => {
  const n = 18, sol: string[] = [], sag: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * A[0] + 2 * u * t * B[0] + t * t * Cc[0], y = u * u * A[1] + 2 * u * t * B[1] + t * t * Cc[1];
    const dx = 2 * u * (B[0] - A[0]) + 2 * t * (Cc[0] - B[0]), dy = 2 * u * (B[1] - A[1]) + 2 * t * (Cc[1] - B[1]);
    const l = Math.hypot(dx, dy) || 1, w = (wA + (wC - wA) * t) / 2;
    sol.push(`${(x - (dy / l) * w).toFixed(1)} ${(y + (dx / l) * w).toFixed(1)}`);
    sag.push(`${(x + (dy / l) * w).toFixed(1)} ${(y - (dx / l) * w).toFixed(1)}`);
  }
  return `M ${sol.join(" L ")} L ${sag.reverse().join(" L ")} Z`;
};
/** POV (2D): Ece yatakta sırtüstü; ayak ucuna, anneye, monitöre, kapıya, perdeye bakar */
const PovOda: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null> }> = ({ p, tg, f, C }) => {
  const bip = (p.bipler3 ?? []) as number[];
  const dur = (p.ritimDur ?? [999, 999]) as number[];
  const durdu = tg >= dur[0] && tg < dur[1];
  const { d } = bipFaz(bip, tg);
  const yesil = durdu ? 0 : d < 0.2 ? 1 - d / 0.2 : 0;
  const alarm = false;
  const [kmx, kmy, kmk] = kf(p.kumanda, tg, [0, 0, 0]);   // hemşire çağırma kumandası (yastığın yanında)
  const kbas = kf1(p.kumBas, tg, 0);
  const iv = kf1(p.serumGer, tg, 0);                       // serum hattı gerilmesi 0..1
  const nf = Math.sin(tg * 1.6);   // Ece'nin nefesi (göğüs/battaniye)
  const [lx, ly, lk] = kf(p.solEl, tg, [700, 2700, 0]);   // Ece'nin sol eli (annesini sarsar)
  const sar = kf1(p.sarsVar, tg, 0) * Math.sin(tg * 21);
  const [rx, ry] = kf(p.sagEl, tg, [1430, 1730]);         // Ece'nin sağ eli (annenin elinde)
  const dk = kf1(p.dalgin, tg, 0);                         // anne başı sarsıntıyla sallanır
  return (
    <>
      <BuyukSVG>
        <defs>
          <linearGradient id="b3duv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2329" /><stop offset="1" stopColor="#222c31" /></linearGradient>
          <radialGradient id="b3mon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#4aff7a" stopOpacity={0.5} /><stop offset="1" stopColor="#4aff7a" stopOpacity={0} /></radialGradient>
          <radialGradient id="b3alm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff3030" stopOpacity={0.5} /><stop offset="1" stopColor="#ff3030" stopOpacity={0} /></radialGradient>
          <filter id="b3bl"><feGaussianBlur stdDeviation="30" /></filter>
          <filter id="b3bl2"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>
        {/* tavan + duvarlar + zemin */}
        <rect x={-1900} y={-900} width={5000} height={3800} fill="url(#b3duv)" />
        <rect x={-1900} y={-900} width={5000} height={1060} fill="#12191d" />
        {[-1400, -700, 0, 700, 1400, 2100].map((x) => <path key={x} d={`M ${x} -900 L ${x + 120} 160`} stroke="#0c1114" strokeWidth={6} />)}
        <rect x={150} y={-420} width={760} height={130} rx={10} fill="#1e262b" stroke="#2c363c" strokeWidth={6} />
        <rect x={-1900} y={150} width={5000} height={18} fill="#2a343a" />
        <rect x={-1900} y={1170} width={5000} height={1800} fill="#141a1d" />
        <rect x={-1900} y={1150} width={5000} height={22} fill="#2c363a" />
        {/* kapı (sol-orta, koridora): cam panelden soluk koridor ışığı, altında ince sıcak ışık */}
        <rect x={-380} y={300} width={360} height={860} fill="#1c2428" stroke="#36424a" strokeWidth={14} />
        <rect x={-300} y={380} width={200} height={260} fill="#2a3a46" stroke="#36424a" strokeWidth={8} />
        <rect x={-300} y={380} width={200} height={260} fill="#9ab8d0" opacity={0.18} />
        <circle cx={-60} cy={760} r={14} fill="#7a8286" />
        <rect x={-372} y={1150} width={344} height={8} fill="#000" opacity={0.7} />
        {/* duvar saati 03:07 */}
        <g transform="translate(430 470)">
          <circle r={68} fill="#d8dcde" stroke="#4a5458" strokeWidth={8} />
          {new Array(12).fill(0).map((_, i) => <rect key={i} x={-2} y={-60} width={4} height={10} fill="#3a4448" transform={`rotate(${i * 30})`} />)}
          <path d={`M 0 0 L ${30 * Math.sin((3.12 / 12) * 2 * Math.PI)} ${-30 * Math.cos((3.12 / 12) * 2 * Math.PI)} M 0 0 L ${50 * Math.sin((7 / 60) * 2 * Math.PI)} ${-50 * Math.cos((7 / 60) * 2 * Math.PI)}`} stroke="#1a1e20" strokeWidth={6} strokeLinecap="round" />
          <path d="M 0 0 L 38 -38" stroke="#c83030" strokeWidth={2.5} />
        </g>
        {/* pencere (sağ): panjur aralarından soğuk sokak ışığı */}
        <rect x={1900} y={240} width={820} height={900} fill="#0a121c" stroke="#3a454c" strokeWidth={16} />
        {new Array(19).fill(0).map((_, i) => <g key={i}><rect x={1912} y={252 + i * 46} width={796} height={30} fill="#26303a" /><rect x={1912} y={282 + i * 46} width={796} height={8} fill="#9ab8e8" opacity={0.3 + 0.08 * Math.sin(i * 1.3)} /></g>)}
        <path d="M 1900 300 L 1300 1500 L 1500 1700 L 1900 900 Z" fill="#8ab0e8" opacity={0.05} />
        {/* monitör (yatak başında, sağ üstte duvar kolu) + kablolar */}
        <path d="M 1500 -120 L 1380 150" stroke="#3a4248" strokeWidth={26} strokeLinecap="round" />
        <g transform="translate(990 110) rotate(4) scale(1.3)"><Monitor3 tg={tg} bip={bip} dur={dur} alarmYok /></g>
        <ellipse cx={1260} cy={320} rx={720} ry={540} fill={alarm ? "url(#b3alm)" : "url(#b3mon)"} opacity={alarm ? 0.14 : 0.18 + 0.25 * yesil} />
        <path d="M 1160 520 Q 1000 1300 640 2500 M 1230 520 Q 1080 1400 760 2560" stroke="#2a2e32" strokeWidth={8} fill="none" />
        {/* sol: yan yatağı ayıran perde (yakın), altında karanlık aralık */}
        <PerdeP x0={-1900} x1={-460} y0={-40} y1={1430} renk="#2c4c48" isik={0.6} />
        <rect x={-1900} y={1430} width={1460} height={120} fill="#05080a" opacity={0.85} />
        {/* refakatçi koltuğu (sağ) */}
        <path d="M 1440 980 Q 1440 720 1720 700 Q 2000 720 2000 980 L 2060 2400 L 1380 2400 Z" fill="#363b42" stroke="#202428" strokeWidth={10} />
        <path d="M 1530 760 Q 1720 730 1910 760 L 1930 1000 Q 1720 980 1510 1000 Z" fill="#40464e" />
        <path d="M 1500 1060 L 1940 1060 M 1490 1400 L 1960 1400" stroke="#2a2e34" strokeWidth={8} />
        <path d="M 1990 1500 Q 2120 1480 2160 1560 L 2180 2400 L 2000 2400 Z" fill="#2e3238" stroke="#1c2024" strokeWidth={8} />
      </BuyukSVG>
      {C.anne ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${dk * 4 * sar}px, 0)` }}>{C.anne.govde}</div> : null}
      <BuyukSVG>
        {/* yatak: battaniye (ayak ucuna doğru yükselir), ayak uçları, ayak tarafı korkuluğu + hasta dosyası */}
        <rect x={160} y={1170} width={760} height={60} rx={20} fill="#6a7278" stroke="#3a4248" strokeWidth={8} />
        {[200, 880].map((x) => <rect key={x} x={x - 12} y={1180} width={24} height={150} fill="#4a5258" />)}
        <g transform="translate(700 1150) rotate(3)"><rect x={0} y={0} width={130} height={170} rx={8} fill="#7a5a3a" stroke="#2a1e14" strokeWidth={5} /><rect x={12} y={14} width={106} height={144} fill="#d8d8d0" opacity={0.6} /></g>
        <path d={`M -1000 2900 L -300 1500 Q 100 1250 540 1240 Q 980 1250 1380 1500 L 2100 2900 Z`} fill="#aab4be" />
        <path d={`M -500 2900 Q 200 1700 540 1270 M 1600 2900 Q 900 1700 600 1280`} stroke="#8a96a2" strokeWidth={14} fill="none" opacity={0.6} />
        {[[420, 1290], [660, 1282]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={78} ry={46} fill="#b8c2cc" />)}
        <path d={`M -900 ${2700 + 14 * nf} Q 540 ${2560 + 20 * nf} 2000 ${2700 + 14 * nf} L 2000 2900 L -900 2900 Z`} fill="#c8d0d8" />
        <path d={`M -900 ${2700 + 14 * nf} Q 540 ${2560 + 20 * nf} 2000 ${2700 + 14 * nf}`} stroke="#e8ecf0" strokeWidth={30} fill="none" />
        {/* yatağın sağ kenarı (koltuk tarafı) */}
        <path d="M 1380 1500 L 2100 2900 L 2300 2900 L 1500 1480 Z" fill="#7a8490" />
        {/* Ece'nin sağ kolu (çıplak) şiltenin üstünde, öne uzanır; eli (avuç aşağı) annenin elinde */}
        <path d={uzuvYol([1830, 3000], [1650, 2320], [rx + 6, ry + 24], 180, 52)} fill="#e6bc9c" stroke={O} strokeWidth={6} />
        <path d={uzuvYol([1760, 2950], [1600, 2330], [rx - 4, ry + 50], 40, 14)} fill="#f6d8c0" opacity={0.45} />
        <path d={`M ${rx + 80} ${ry + 330} q 30 40 10 80`} stroke="#c8987a" strokeWidth={5} fill="none" opacity={0.6} />
        <path d={`M ${rx + 20} ${ry + 50} l 40 22`} stroke="#f2f2ee" strokeWidth={26} strokeLinecap="round" />
        <g transform={`translate(${rx} ${ry})`}><El H={[0, 0]} ang={-1.0} w={40} ten="#ecc4a4" poz="acik" oje="#ff8fb3" /></g>
      </BuyukSVG>
      {C.anne ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${dk * 4 * sar}px, 0)` }}>{C.anne.on}</div> : null}
      <BuyukSVG>
        {/* hasta önlüğünün yakası (göğüs, en alt): EKG kabloları yakadan çıkar */}
        <path d={`M -900 ${2760 + 10 * nf} Q 540 ${2690 + 16 * nf} 2000 ${2760 + 10 * nf} L 2000 3000 L -900 3000 Z`} fill="#a9c0d4" />
        {new Array(24).fill(0).map((_, i) => <circle key={i} cx={-500 + (i % 12) * 230} cy={2800 + Math.floor(i / 12) * 90 + 10 * nf} r={7} fill="#4a6a8a" opacity={0.5} />)}
        <path d={`M 640 ${2770 + 10 * nf} Q 760 2400 1160 560 M 720 ${2780 + 10 * nf} Q 880 2420 1230 560`} stroke="#2a2e32" strokeWidth={9} fill="none" />
        {/* hemşire çağırma kumandası (kablolu, yastığın yanında) */}
        {kmk > 0.01 ? (
          <g transform={`translate(${kmx} ${kmy}) rotate(-20)`}>
            <path d="M 0 60 Q -60 300 -300 500" stroke="#d8d4c8" strokeWidth={10} fill="none" />
            <rect x={-60} y={-110} width={120} height={200} rx={30} fill="#e8e2d2" stroke={O} strokeWidth={6} />
            <circle cx={0} cy={-40} r={34} fill="#7a1a1a" stroke={O} strokeWidth={5} transform={`scale(${1 - 0.08 * kbas})`} />
            <path d="M -24 -48 L 24 -48 M 0 -72 L 0 -24" stroke="#c8a0a0" strokeWidth={8} opacity={0.6} />
            <rect x={-30} y={30} width={60} height={26} rx={8} fill="#c8c2b2" />
          </g>
        ) : null}
        {/* Ece'nin sol eli: battaniyenin altından çıkar, annenin koluna uzanır, sarsar (parmakta oksimetre, kırmızı ışık) */}
        {lk > 0.01 ? (
          <g opacity={cl(lk * 3)}>
            <path d={uzuvYol([420, 3050], [880, 2350], [lx + sar * 20 - 16, ly + sar * 6 + 34], 190, 58)} fill="#e6bc9c" stroke={O} strokeWidth={6} />
            <path d={uzuvYol([470, 3000], [880, 2380], [lx + sar * 20 - 24, ly + sar * 6 + 50], 40, 10)} fill="#f6d8c0" opacity={0.45} />
            <g transform={`translate(${lx + sar * 20} ${ly + sar * 6})`}><El H={[0, 0]} ang={-0.75} w={46} ten="#ecc4a4" poz={lk > 0.8 ? "tut" : "acik"} oje="#ff8fb3" /></g>
            <g transform={`translate(${lx + sar * 20 + 18} ${ly + sar * 6 - 44}) rotate(-40) scale(0.6)`}><rect x={-24} y={-22} width={48} height={44} rx={10} fill="#e8eaec" stroke={O} strokeWidth={4} /><circle cx={0} cy={0} r={30} fill="#ff2020" opacity={0.45} filter="url(#b3bl2)" /></g>
            <path d={`M ${lx + sar * 20 + 10} ${ly + sar * 6 - 40} Q ${lx - 200} ${ly + 400} ${lx - 600} ${ly + 1300}`} stroke="#5a5e64" strokeWidth={7} fill="none" />
            {/* serum kanülü (önkolda bant) + hat: yukarı-sola, serum direğine; gerilince düzleşir */}
            <g transform={`translate(${lx + sar * 20 - 120} ${ly + sar * 6 + 200}) rotate(-30)`}><rect x={-40} y={-26} width={80} height={52} rx={6} fill="#f4f2ec" opacity={0.92} stroke="#b8b4a8" strokeWidth={3} /><rect x={-8} y={-20} width={16} height={40} fill="#e8e0f0" stroke="#8a7ab0" strokeWidth={3} /></g>
            <path d={`M ${lx + sar * 20 - 120} ${ly + sar * 6 + 180} Q ${lx - 500 + 300 * iv} ${ly - 300 * (1 - iv)} -1900 -900`} stroke="#e8f2f6" strokeWidth={8} fill="none" opacity={0.85} />
          </g>
        ) : null}
      </BuyukSVG>
      {/* gece rengi: soğuk mavi, monitör yeşili sağdan */}
      <BuyukSVG blend="multiply"><rect x={-1900} y={-900} width={5000} height={3800} fill="#5a6a90" opacity={0.6} /></BuyukSVG>
      <BuyukSVG blend="screen"><ellipse cx={1250} cy={400} rx={900} ry={800} fill={alarm ? "#ff2020" : "#3aff6a"} opacity={alarm ? 0.05 : 0.04 + 0.05 * yesil} filter="url(#b3bl)" /></BuyukSVG>
    </>
  );
};
/** göz kapağı + bulanıklık + nefes katmanı (ekran uzayı) */
const GozKapak: React.FC<{ ap: number }> = ({ ap }) => {
  const yT = 960 - 1150 * ap, yB = 960 + 1150 * ap;
  return (
    <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400 }}>
      <defs><filter id="b3kb"><feGaussianBlur stdDeviation="40" /></filter></defs>
      <g filter="url(#b3kb)">
        <path d={`M -700 -500 L 1780 -500 L 1780 ${960 + 400 * (1 - ap)} Q 540 ${2 * yT - 960} -700 ${960 + 400 * (1 - ap)} Z`} fill="#040303" />
        <path d={`M -700 2420 L 1780 2420 L 1780 ${960 - 400 * (1 - ap)} Q 540 ${2 * yB - 960} -700 ${960 - 400 * (1 - ap)} Z`} fill="#040303" />
      </g>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#000" opacity={cl(1 - ap * 3.5)} />
    </svg>
  );
};

/** gerçekçi k2: perde; toynaklar sağdan girer (temiz plaka + toynak katmanları, etek altından), perde içeriden kabarır */
const FotoK2: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg }) => {
  const S = 1.5;   // 720 -> 1080
  const kab = kf1(p.kabar, tg, 0);
  const [kx, ky] = kf(p.kabarYer, tg, [540, 760]);
  const b = kab * (0.8 + 0.2 * Math.sin(tg * 2.6));
  const isik = kf1(p.fotoIsik, tg, 1);
  // toynaklar: [t, sol dx, sol kalk, sağ dx, sağ kalk] (dx: orijinal yerinden piksel, 1080 ölçeği; kalk 0..1)
  const [sdx, sk, rdx, rk] = kf(p.toynak, tg, [700, 0, 700, 0]);
  const toy = (i: number, dx: number, k: number) => {
    const [x0, y0, x1, y1] = i === 0 ? [296, 826, 402, 985] : [462, 836, 590, 1015];
    return <image key={i} href={staticFile(`foto/b12p3/k2_toynak${i}.png`)} x={x0 * S + dx} y={y0 * S - 22 * k} width={(x1 - x0) * S} height={(y1 - y0) * S} transform={`rotate(${-6 * k} ${(x0 + x1) / 2 * S + dx} ${y1 * S})`} />;
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: `brightness(${isik.toFixed(3)}) contrast(1.06) saturate(0.9)` }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}>
        <defs>
          <filter id="b3bulge" x={0} y={0} width={1080} height={1920} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feFlood floodColor="rgb(128,128,128)" result="n" />
            <feImage href={staticFile("foto/b12p3/bump2.png")} x={kx - 300} y={ky - 250} width={600} height={820} preserveAspectRatio="none" result="m" />
            <feMerge result="map"><feMergeNode in="n" /><feMergeNode in="m" /></feMerge>
            <feDisplacementMap in="SourceGraphic" in2="map" scale={-130 * b} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <clipPath id="b3perdeUst"><path d="M 0 0 H 1080 V 1250 Q 900 1272 760 1258 Q 600 1276 450 1262 Q 300 1270 0 1258 Z" /></clipPath>
          <radialGradient id="b3k2v" cx="0.5" cy="0.5" r="0.72"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} /></radialGradient>
        </defs>
        <image href={staticFile("foto/b12p3/k2_temiz.png")} x={0} y={0} width={1080} height={1920} preserveAspectRatio="none" />
        {/* toynaklar etek altından görünür; perdenin kendisi (etek dahil) üstte kalır, kabarınca yer değiştirir */}
        {toy(0, sdx, sk)}{toy(1, rdx, rk)}
        <g clipPath="url(#b3perdeUst)">
          <g filter={b > 0.01 ? "url(#b3bulge)" : undefined}><image href={staticFile("foto/b12p3/k2_temiz.png")} x={0} y={0} width={1080} height={1920} preserveAspectRatio="none" /></g>
          {b > 0.01 ? <image href={staticFile("foto/b12p3/golge2.png")} x={kx - 300} y={ky - 250} width={600} height={820} opacity={cl(b * 0.62)} preserveAspectRatio="none" style={{ mixBlendMode: "soft-light" }} /> : null}
        </g>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#b3k2v)" />
      </svg>
    </div>
  );
};
/** gerçekçi k3: perde aralığı; önce kapalı (sol panel sağa kaydırılmış, el yok), parmaklar kenarı kavrar, aralık yavaşça açılır, tek göz */
const FotoK3: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const S = 1.5;
  const kay = kf1(p.panelKay, tg, 130);   // sol panelin sağa kayması (1080 px): 130 = kapalı
  const el = kf1(p.elGor, tg, 0);           // parmakların görünmesi 0..1 (aralıktan kıvrılarak)
  const cek = kf1(p.cek, tg, 0);           // perdeyi bir anda çekiş 0..1 (sola, hareket bulanıklığıyla)
  const isik = kf1(p.fotoIsik3, tg, 1);
  const parla = 0.6 + 0.4 * Math.sin(f * 0.7) * Math.sin(f * 0.23);
  const kx = kay - cek * 1100;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: `brightness(${isik.toFixed(3)}) contrast(1.06)` }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}>
        <defs>
          <clipPath id="b3elk"><rect x={500 * S - el * 360 + kay - 130} y={0} width={1080} height={1920} /></clipPath>
          <filter id="b3hb"><feGaussianBlur stdDeviation={`${(cek > 0 && cek < 1 ? 60 : 0).toFixed(0)} 0`} /></filter>
          <radialGradient id="b3k3v" cx="0.48" cy="0.42" r="0.72"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.75} /></radialGradient>
          <radialGradient id="b3goz" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a0" stopOpacity={0.6} /><stop offset="1" stopColor="#ffe8a0" stopOpacity={0} /></radialGradient>
        </defs>
        <image href={staticFile("foto/b12p3/k3.png")} x={0} y={0} width={1080} height={1920} preserveAspectRatio="none" />
        {/* gözün ıslak parıltısı nefes alır gibi kıpırdar */}
        <ellipse cx={330 * S} cy={360 * S} rx={60} ry={40} fill="url(#b3goz)" opacity={0.35 * parla * (1 - kf1(p.gozCek, tg, 0))} style={{ mixBlendMode: "screen" }} />
        <ellipse cx={330 * S} cy={370 * S} rx={95} ry={150} fill="#020303" opacity={kf1(p.gozCek, tg, 0)} filter="url(#b3gozbl)" />
        <defs><filter id="b3gozbl"><feGaussianBlur stdDeviation="14" /></filter></defs>
        <g filter="url(#b3hb)">
          {cek > 0.001 ? <rect x={0} y={0} width={Math.max(0, kx + 289 * S)} height={1090 * S} fill="#030504" /> : null}
          {/* sol panel (elsiz, temiz), sağa kaydırılmış: aralığı örter */}
          <image href={staticFile("foto/b12p3/k3_sol.png")} x={kx} y={0} width={289 * S} height={1090 * S} preserveAspectRatio="none" />
          {/* parmaklar: aralıktan kıvrılarak kenarı kavrar (panelle birlikte gelir) */}
          {el > 0.01 ? <g clipPath="url(#b3elk)" opacity={cl(el * 1.6)}><image href={staticFile("foto/b12p3/k3_el.png")} x={165 * S + kx} y={460 * S} width={180 * S} height={252 * S} preserveAspectRatio="none" /></g> : null}
        </g>
        <image href={staticFile("foto/b12p3/k3_yatak.png")} x={0} y={1040 * S} width={1080} height={240 * S} preserveAspectRatio="none" />
        <rect x={0} y={0} width={1080} height={1920} fill="url(#b3k3v)" />
      </svg>
    </div>
  );
};
/** gerçekçi k4: canavar üstüne atılır */
const FotoK4: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const u = tg - ((p.jumpT ?? 0) as number);
  const gel = cl(u / 0.16);
  const s = 1.0 + 0.32 * (1 - Math.pow(1 - gel, 3)) + 0.05 * cl((u - 0.16) / 0.6);
  const blur = (1 - gel) * 16 + 1.5;
  const fl = u < 0.05 ? 1 - u / 0.05 : 0;
  const sh = (1 - cl(u / 0.8)) * 36;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "540px 820px", transform: `translate(${sh * Math.sin(f * 2.7)}px, ${sh * Math.sin(f * 3.3 + 1)}px) scale(${s})`, filter: `blur(${blur.toFixed(1)}px) contrast(1.12) brightness(${(0.9 + 0.5 * fl).toFixed(2)})` }}>
        <Img src={staticFile("foto/b12p3/k4.png")} style={{ width: 1080, height: 1920 }} />
      </div>
      <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: 0.55 * fl }} />
    </>
  );
};

/** uyanış (2D, üçüncü şahıs, yatağın ayak ucundan): pencere + koltuk + anne SOLDA, perde SAĞDA, monitör yatak başında solda */
const UyanisOda: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null>; perdeYakin?: boolean }> = ({ p, tg, f, C, perdeYakin }) => {
  const bip = (p.bipler3 ?? []) as number[];
  const { d } = bipFaz(bip, tg);
  const yesil = d < 0.2 ? 1 - d / 0.2 : 0;
  const anneArka = tg >= (p.anneArka ?? 99);
  const [kx, ky, kk] = kf(p.annoBattaniye, tg, [0, 0, 0]);
  return (
    <>
      <SVG>
        <defs>
          <radialGradient id="b3umon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#4aff7a" stopOpacity={0.6} /><stop offset="1" stopColor="#4aff7a" stopOpacity={0} /></radialGradient>
          <filter id="b3ubl"><feGaussianBlur stdDeviation="24" /></filter>
        </defs>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#1b2328" />
        <rect x={-600} y={-400} width={2280} height={500} fill="#12191d" />
        <rect x={-600} y={1480} width={2280} height={900} fill="#151b1e" />
        <rect x={-600} y={1470} width={2280} height={16} fill="#2c363a" />
        {/* pencere (sol): panjur ışığı */}
        <rect x={-560} y={240} width={560} height={900} fill="#0a121c" stroke="#3a454c" strokeWidth={14} />
        {new Array(19).fill(0).map((_, i) => <g key={i}><rect x={-550} y={250 + i * 46} width={540} height={30} fill="#26303a" /><rect x={-550} y={280 + i * 46} width={540} height={8} fill="#9ab8e8" opacity={0.3} /></g>)}
        {/* yatak başı duvar paneli: oksijen çıkışları, çağrı düğmesi; monitör kolu (solda) */}
        <rect x={160} y={560} width={760} height={120} rx={10} fill="#2a3338" stroke="#3a454c" strokeWidth={5} />
        {[220, 290, 760, 830].map((x) => <circle key={x} cx={x} cy={620} r={18} fill={x < 300 ? "#3a8a5a" : "#c8ccd0"} stroke={O} strokeWidth={3} />)}
        <path d="M 120 420 L 230 300" stroke="#3a4248" strokeWidth={22} strokeLinecap="round" />
        <g transform="translate(-40 150) scale(0.7)"><Monitor3 tg={tg} bip={bip} dur={(p.ritimDur ?? [999, 999]) as number[]} alarmYok sari={kf1(p.sariAlarm, tg, 0) > 0.5} /></g>
        {/* serum direği (Ece'nin sol yanı = ekranın sağı, perdenin önünde) */}
        <path d="M 930 260 L 930 1700" stroke="#8a9298" strokeWidth={12} />
        <path d="M 880 1700 L 980 1700 M 930 1700 L 870 1760 M 930 1700 L 990 1760" stroke="#6a7278" strokeWidth={10} />
        <path d="M 890 280 L 970 280 L 964 460 Q 930 480 896 460 Z" fill="#e8f4fa" fillOpacity={0.6} stroke="#8ab0c8" strokeWidth={4} />
        <ellipse cx={110} cy={260} rx={420} ry={360} fill="url(#b3umon)" opacity={0.15 + 0.25 * yesil} />
        {/* sağ: yan yatağı ayıran perde (çekili) */}
        <PerdePanel x0={860} x1={1700} y0={60} y1={1650} renk="#2f5552" />
        <rect x={840} y={1650} width={860} height={120} fill="#05080a" opacity={0.9} />
        {/* refakatçi koltuğu (sol, önde) */}
        <path d="M -230 1180 Q -230 1020 -120 1010 L 220 1010 Q 320 1020 320 1180 L 330 1960 L -240 1960 Z" fill="#383d44" stroke="#22262a" strokeWidth={8} />
        <path d="M -200 1060 Q 50 1040 300 1060" stroke="#4a5058" strokeWidth={8} fill="none" />
        {/* yatak başlığı + yastık */}
        <rect x={250} y={880} width={600} height={46} rx={18} fill="#6a7278" stroke="#3a4248" strokeWidth={6} />
        {/* monitör kabloları: yastığın arkasından Ece'nin göğsüne (karakterlerin arkasında kalır) */}
        <path d="M 60 360 Q 200 900 470 1060 M 80 360 Q 240 960 500 1090" stroke="#2a2e32" strokeWidth={5} fill="none" opacity={0.8} />
        <path d="M 300 960 Q 550 920 800 960 Q 820 1060 800 1140 Q 550 1170 300 1140 Q 280 1060 300 960 Z" fill="#dfe5ea" stroke="#9aa4ae" strokeWidth={5} />
      </SVG>
      {!anneArka && C.anne ? kar(C.anne) : null}
      {anneArka && C.anne ? C.anne.govde : null}
      {anneArka && C.anne ? C.anne.on : null}
      {C.ece ? C.ece.govde : null}
      <SVG>
        {/* battaniye (belden aşağı) + yatağın ayak ucu (ön) */}
        <path d="M 230 1250 Q 550 1215 870 1250 Q 905 1420 880 1560 Q 550 1600 220 1560 Q 195 1420 230 1250 Z" fill="#aab4be" stroke="#7a8490" strokeWidth={6} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${330 + i * 200} 1345 q 24 90 -10 200`} stroke="#8a96a2" strokeWidth={6} fill="none" />)}
        <rect x={200} y={1560} width={700} height={70} rx={14} fill="#6a7278" stroke="#3a4248" strokeWidth={6} />
        <rect x={230} y={1630} width={22} height={200} fill="#4a5258" /><rect x={848} y={1630} width={22} height={200} fill="#4a5258" />
        <rect x={252} y={1630} width={596} height={700} fill="#06090a" />

        {/* annenin kayan battaniyesi (uyanınca düşer) */}
        {kk > 0.01 ? <path d={`M ${kx - 160} ${ky} Q ${kx} ${ky - 40} ${kx + 160} ${ky} L ${kx + 140} ${ky + 120} Q ${kx} ${ky + 150} ${kx - 140} ${ky + 120} Z`} fill="#7a6a9a" stroke="#4a3e6a" strokeWidth={5} opacity={kk} /> : null}
      </SVG>
      {C.ece ? C.ece.on : null}
      {p.serumUc ? (() => { const [ux, uy] = kf(p.serumUc, tg, [700, 1200]); return <SVG><path d={`M 930 470 Q ${(930 + ux) / 2 + 40} ${(470 + uy) / 2 + 120} ${ux} ${uy}`} stroke="#e8f2f6" strokeWidth={4} fill="none" opacity={0.8} /><rect x={ux - 14} y={uy - 10} width={28} height={20} rx={4} fill="#f4f2ec" opacity={0.9} /></SVG>; })() : null}
      {/* annenin eli Ece'nin uzak omzunda (kolu Ece'nin sırtından dolanır), parmaklar hafifçe okşar */}
      {kf1(p.anneEl, tg, 0) > 0.01 ? <SVG><g opacity={cl(kf1(p.anneEl, tg, 0) * 2)}><El H={[521 + 3 * Math.sin(tg * 3), 968 + 3 * Math.sin(tg * 2.4)]} ang={1.9} w={21} ten="#eec4a2" poz="acik" oje="#e8b8a0" /></g></SVG> : null}
      {perdeYakin ? null : null}
      <SVG blend="multiply"><rect x={-600} y={-400} width={2280} height={2720} fill="#5a6a90" opacity={0.48} /></SVG>
      <SVG blend="screen"><ellipse cx={120} cy={300} rx={700} ry={700} fill="#3aff6a" opacity={0.04 + 0.04 * yesil} filter="url(#b3ubl)" /></SVG>
    </>
  );
};
/** kapanış B: gerçek odadaki perde (raydan eteğe); raydaki bir halka kendi kendine hafifçe sallanır, etek boş */
const PerdeSon: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const t0 = (p.halkaT ?? 0) as number;
  const u = Math.max(0, tg - t0);
  const a = tg >= t0 ? 9 * Math.sin(u * 9) * Math.exp(-u * 1.6) : 0;
  return (
    <>
      <SVG>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#182024" />
        <rect x={-600} y={170} width={2280} height={18} fill="#9aa4a8" />
        <PerdePanel x0={-620} x1={1700} y0={250} y1={1540} renk="#2f5552" />
        <rect x={-600} y={1540} width={2280} height={900} fill="#11171a" />
        <rect x={-600} y={1540} width={2280} height={40} fill="#05080a" opacity={0.8} />
        {/* sallanan halka (raydan asılı, perdeyle bağlantısı gevşek) */}
        <g transform={`rotate(${a} 610 182)`}>
          <circle cx={610} cy={214} r={24} fill="none" stroke="#c8ccd0" strokeWidth={8} />
          <path d="M 610 236 L 610 262" stroke="#8a9296" strokeWidth={6} />
        </g>
        <ellipse cx={540} cy={1000} rx={900} ry={700} fill="#ffe8b0" opacity={0.04} />
      </SVG>
      <SVG blend="multiply"><rect x={-600} y={-400} width={2280} height={2720} fill="#6a7690" opacity={0.42} /></SVG>
    </>
  );
};
/** uyanıştan sonra: gerçek odadaki perdenin eteği (boş, kıpırtısız) */
const PerdeEtek: React.FC<{ p: Prm; tg: number }> = ({ tg }) => (
  <>
    <SVG>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#141b1e" />
      <PerdePanel x0={-620} x1={1700} y0={-400} y1={1450} renk="#2f5552" />
      <rect x={-600} y={1450} width={2280} height={900} fill="#11171a" />
      <path d="M -600 1470 L 1680 1470" stroke="#05080a" strokeWidth={50} opacity={0.8} />
      {new Array(6).fill(0).map((_, i) => <ellipse key={i} cx={-300 + i * 400} cy={1700} rx={160} ry={30} fill="#3a4a50" opacity={0.25} />)}
      <ellipse cx={540} cy={900} rx={900} ry={700} fill="#3aff6a" opacity={0.03 + 0.02 * Math.sin(tg * 6)} />
    </SVG>
    <SVG blend="multiply"><rect x={-600} y={-400} width={2280} height={2720} fill="#5a6a90" opacity={0.5} /></SVG>
  </>
);


/* ================================================================== B11 P4: gece koridoru (FPS, perspektif izdüşüm), hemşire masası, seçim kartı */
type V3 = [number, number, number];
const KOR = { W: 1.3, ZEM: 1.6, TAV: -1.1, SON: 34 };   // yarı genişlik, göz->zemin, göz->tavan (m), koridor sonu
const LAMBALAR: [number, boolean][] = [[1.5, true], [5.5, false], [9.5, true], [13.5, true], [17.5, false], [21.5, false], [25.5, true], [29.5, false]];
type KapiT = { z: number; sag: boolean; tip: "oda" | "wc" | "hasta" | "cikis"; no?: string };
const KAPILAR: KapiT[] = [
  { z: 2.4, sag: true, tip: "oda", no: "308" }, { z: 4.6, sag: false, tip: "oda", no: "307" }, { z: 7.2, sag: true, tip: "oda", no: "306" },
  { z: 15.6, sag: true, tip: "oda", no: "304" }, { z: 18.4, sag: true, tip: "wc" }, { z: 18.4, sag: false, tip: "hasta", no: "312" }, { z: 27.5, sag: true, tip: "oda", no: "302" }, { z: 30.2, sag: false, tip: "oda", no: "313" },
];
const karis = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(",")})`;


/** FPS: dikey bir direği/tırabzanı kavrayan el (bilek ekranın altından gelir). x,y: kavrama merkezi; s: ölçek; sol: sol el */
const FpsKavra: React.FC<{ x: number; y: number; s?: number; sol?: boolean; ten?: string; kol?: string; yatay?: boolean }> = ({ x, y, s = 1, sol, ten = "#f0c8a8", kol = "#9cc4dc", yatay }) => {
  const g = "#d8a888", ON = "#2b1d1a";
  return (
    <g transform={`translate(${x} ${y}) scale(${(sol ? -1 : 1) * s} ${s}) rotate(${yatay ? -90 : 0})`}>
      {/* önlük kolu + bilek (ekranın altına doğru) */}
      <path d="M 40 70 Q 120 260 200 520 L 330 470 Q 240 230 120 30 Z" fill={kol} stroke={ON} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 30 40 Q 70 130 110 210 L 160 190 Q 120 110 90 20 Z" fill={ten} stroke={ON} strokeWidth={5} />
      {/* el sırtı (direğin sağında) */}
      <path d="M 14 -70 Q 70 -82 104 -40 Q 120 10 100 60 Q 60 92 18 76 Z" fill={ten} stroke={ON} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 40 -40 Q 70 -20 80 20 M 30 -10 Q 52 10 58 44" stroke={g} strokeWidth={4} fill="none" opacity={0.7} />
      {/* direğin önünden dolanan parmaklar (dört boğum, üst üste), uçları direğin solunda */}
      {[-58, -26, 6, 36].map((yy, i) => (
        <g key={i}>
          <path d={`M 22 ${yy} Q -6 ${yy - 4} -34 ${yy + 2} Q -46 ${yy + 14} -34 ${yy + 27} Q -6 ${yy + 30} 22 ${yy + 27} Z`} fill={ten} stroke={ON} strokeWidth={4.5} strokeLinejoin="round" />
          <path d={`M -2 ${yy + 4} Q -6 ${yy + 14} -2 ${yy + 24}`} stroke={g} strokeWidth={3} fill="none" />
          <path d={`M -36 ${yy + 8} Q -40 ${yy + 14} -36 ${yy + 21}`} stroke="#f6d8c8" strokeWidth={4} fill="none" />
        </g>
      ))}
      {/* başparmak: direğin önünden çapraz */}
      <path d="M 40 -78 Q 6 -100 -24 -92 Q -36 -84 -26 -72 Q 4 -70 30 -54 Z" fill={ten} stroke={ON} strokeWidth={4.5} strokeLinejoin="round" />
    </g>
  );
};

/** koridor kamerası (KoridorFPS ve hemşirenin izdüşümü ortak) */
export const korKam = (p: Prm, tg0: number) => {
  const don = (p.dondur ?? 999) as number;
  const tg = Math.min(tg0, don);
  const cz = kf1(p.kz, tg, 0), yaw = (kf1(p.yaw, tg, 0) * Math.PI) / 180, cx = kf1(p.kx, tg, 0.15);
  const faz = (cz / 0.62) * Math.PI * 2;
  const bas = kf1(p.basDon, tg, 0);
  const bobY = 0.026 * Math.sin(faz) + 0.02 * bas * Math.sin(tg * 2.1);
  const bobX = 0.016 * Math.sin(faz / 2) + 0.05 * bas * Math.sin(tg * 1.3);
  const F = 860, ca = Math.cos(yaw), sa = Math.sin(yaw);
  const kam = (X: number, Y: number, Z: number): V3 => { const dx = X - cx - bobX, dz = Z - cz; return [dx * ca - dz * sa, Y - bobY, dx * sa + dz * ca]; };
  const yansit = (v: V3): [number, number] => [540 + (v[0] * F) / v[2], 900 + (v[1] * F) / v[2]];
  return { tg, cz, cx, yaw, faz, bas, F, kam, yansit };
};
/** hemşirenin koridordaki yeri (masanın arkasında, ayakta): [x, y, size] ekran; görünmüyorsa null */
export const hemsireYer = (p: Prm, tg0: number): number[] | null => {
  const { kam, yansit } = korKam(p, tg0);
  const v = kam(-KOR.W - 0.42, KOR.ZEM, 13.4);
  if (v[2] < 0.6) return null;
  const [x, y] = yansit(v);
  return [x, y, (1.66 * 860) / v[2] / 0.98];
};
export const KoridorFPS: React.FC<{ p: Prm; tg0: number; f: number; hem?: KarCiz | null }> = ({ p, tg0, f, hem }) => {
  const { tg, cz, faz, bas, F, kam, yansit } = korKam(p, tg0);
  const NEAR = 0.12;
  const poly = (pts: V3[]): string | null => {
    const c = pts.map((q) => kam(q[0], q[1], q[2]));
    const out: V3[] = [];
    for (let i = 0; i < c.length; i++) {
      const A = c[i], B = c[(i + 1) % c.length];
      const ai = A[2] >= NEAR, bi = B[2] >= NEAR;
      if (ai) out.push(A);
      if (ai !== bi) { const u = (NEAR - A[2]) / (B[2] - A[2]); out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, NEAR]); }
    }
    if (out.length < 3) return null;
    return "M " + out.map((v) => yansit(v).map((n) => n.toFixed(1)).join(" ")).join(" L ") + " Z";
  };
  const nok = (X: number, Y: number, Z: number) => { const v = kam(X, Y, Z); return v[2] > NEAR ? { p: yansit(v), s: F / v[2] } : null; };
  const isik = (z: number) => { let s2 = 0.05; for (const [lz, on] of LAMBALAR) if (on) s2 += 0.95 * Math.exp(-((z - lz) ** 2) / 7); return Math.min(1, s2); };
  const sis = (z: number) => 1 - Math.exp(-Math.max(0, z - cz) / 11);
  const renk = (base: number[], z: number, sicak = 0) => { const l = isik(z); const lit = base.map((v, i) => v * (0.14 + 0.78 * l) * (i === 2 ? 1.06 : 0.97) + (i === 0 ? 30 : i === 1 ? 12 : -8) * sicak); return karis(lit, [5, 8, 11], sis(z)); };
  const { W, ZEM, TAV } = KOR;
  const segs: React.ReactNode[] = [];
  const z0 = Math.floor(cz) - 3;
  const dilim: number[] = [];
  for (let z = z0; z < KOR.SON + 1; ) { dilim.push(z); z += z < cz + 9 ? 0.25 : 0.5; }
  for (let k = dilim.length - 1; k >= 0; k--) {
    const a = dilim[k], b = k + 1 < dilim.length ? dilim[k + 1] : KOR.SON + 1, z = a, zm = (a + b) / 2;
    const sicak = zm > 11.5 && zm < 15.5 ? Math.exp(-((zm - 13.5) ** 2) / 2) : 0;
    const items: [V3[], string][] = [
      [[[-W, ZEM, a], [W, ZEM, a], [W, ZEM, b], [-W, ZEM, b]], renk([118, 124, 122], zm, sicak)],
      [[[-W, TAV, a], [W, TAV, a], [W, TAV, b], [-W, TAV, b]], renk([96, 102, 106], zm)],
      ...(zm > 12.0 && zm < 15.0 ? [] : [[[[-W, TAV, a], [-W, ZEM, a], [-W, ZEM, b], [-W, TAV, b]], renk([158, 176, 166], zm, sicak)] as [V3[], string]]),
      [[[W, TAV, a], [W, ZEM, a], [W, ZEM, b], [W, TAV, b]], renk([150, 170, 160], zm)],
      ...(zm > 12.0 && zm < 15.0 ? [] : [[[[-W, ZEM - 0.12, a], [-W, ZEM, a], [-W, ZEM, b], [-W, ZEM - 0.12, b]], renk([90, 96, 98], zm)] as [V3[], string]]),
      [[[W, ZEM - 0.12, a], [W, ZEM, a], [W, ZEM, b], [W, ZEM - 0.12, b]], renk([90, 96, 98], zm)],
    ];
    segs.push(<g key={z}>{items.map(([pts, c], i) => { const d = poly(pts); return d ? <path key={i} d={d} fill={c} stroke={c} strokeWidth={1.2} /> : null; })}</g>);
  }
  // uzak duvar (koridor sonu) + yeşil ÇIKIŞ levhası
  const son = poly([[-W, TAV, KOR.SON + 1], [W, TAV, KOR.SON + 1], [W, ZEM, KOR.SON + 1], [-W, ZEM, KOR.SON + 1]]);
  const cik = nok(0, TAV + 0.35, KOR.SON + 0.9);
  // tavan lambaları (yanan/sönük) + zemin yansımaları
  const lambalar = LAMBALAR.map(([lz, on], i) => {
    const d = poly([[-0.35, TAV + 0.01, lz - 0.6], [0.35, TAV + 0.01, lz - 0.6], [0.35, TAV + 0.01, lz + 0.6], [-0.35, TAV + 0.01, lz + 0.6]]);
    const yer = nok(0, ZEM, lz);
    const tit = on && i === 3 ? 0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.23) : 1;
    return (
      <g key={i}>
        {d && on ? <path d={d} fill="#eaf6ee" opacity={0.5 * tit} filter="url(#p4bl)" transform="translate(0 0)" /> : null}{d ? <path d={d} fill={on ? "#e8f2ec" : "#3a4246"} opacity={on ? 0.9 * tit : 1} /> : null}
        {on && yer ? <ellipse cx={yer.p[0]} cy={yer.p[1]} rx={0.5 * yer.s} ry={0.9 * yer.s * 0.18 + 2} fill="#e8f6ee" opacity={0.18 * tit} filter="url(#p4bl)" /> : null}
      </g>
    );
  });
  // tırabzanlar
  const tirab = (sag: boolean) => {
    const X = sag ? W - 0.04 : -W + 0.04;
    const kap = KAPILAR.filter((k) => k.sag === sag).map((k) => [k.z - 0.15, k.z + (k.tip === "wc" ? 0.95 : 1.15) + 0.55]);
    const parcalar: string[][] = [[]];
    for (let z = Math.max(cz + 0.2, z0); z <= KOR.SON; z += 0.25) {
      const icinde = kap.some(([a2, b2]) => z > a2 && z < b2) || (!sag && z > 11.9 && z < 15.1);
      if (icinde) { if (parcalar[parcalar.length - 1].length) parcalar.push([]); continue; }
      const n = nok(X, ZEM - 0.88, z); if (n) parcalar[parcalar.length - 1].push(`${n.p[0].toFixed(1)},${n.p[1].toFixed(1)}`);
    }
    return <g>{parcalar.filter((q) => q.length > 1).map((q, i) => <polyline key={i} points={q.join(" ")} fill="none" stroke="#8a969a" strokeWidth={10} strokeLinecap="round" opacity={0.85} />)}</g>;
  };
  // kapılar
  const kirmizi = kf1(p.cagriLamba, tg, 0) > 0.5 && Math.floor(tg0 * 2.4) % 2 === 0;
  const kapilar = KAPILAR.slice().sort((A, B) => B.z - A.z).map((k, i) => {
    const X = k.sag ? W - 0.005 : -W + 0.005, w = k.tip === "wc" ? 0.95 : 1.15, H = 2.1;
    const kp = poly([[X, ZEM - H, k.z], [X, ZEM, k.z], [X, ZEM, k.z + w], [X, ZEM - H, k.z + w]]);
    const ks = poly([[X, ZEM - H - 0.06, k.z - 0.06], [X, ZEM, k.z - 0.06], [X, ZEM, k.z + w + 0.06], [X, ZEM - H - 0.06, k.z + w + 0.06]]);
    const cam = poly([[X, ZEM - 1.75, k.z + w * 0.3], [X, ZEM - 1.25, k.z + w * 0.3], [X, ZEM - 1.25, k.z + w * 0.55], [X, ZEM - 1.75, k.z + w * 0.55]]);
    const isim = k.tip !== "wc" ? poly([[X, ZEM - 1.62, k.z + w + 0.12], [X, ZEM - 1.46, k.z + w + 0.12], [X, ZEM - 1.46, k.z + w + 0.42], [X, ZEM - 1.62, k.z + w + 0.42]]) : null;
    const kol = nok(X - (k.sag ? 0.05 : -0.05), ZEM - 1.0, k.z + (k.sag ? 0.12 : w - 0.12));
    const alt = k.tip === "wc" ? poly([[X, ZEM - 0.02, k.z], [X, ZEM, k.z], [X, ZEM, k.z + w], [X, ZEM - 0.02, k.z + w]]) : null;
    const alti = k.tip === "wc" ? poly([[X, ZEM, k.z + 0.05], [X - (k.sag ? 0.6 : -0.6), ZEM, k.z - 0.1], [X - (k.sag ? 0.6 : -0.6), ZEM, k.z + w + 0.1], [X, ZEM, k.z + w - 0.05]]) : null;
    const tabela = k.tip === "wc" ? nok(X - (k.sag ? 0.02 : -0.02), ZEM - 2.32, k.z + w / 2) : null;
    const lamba = k.tip === "hasta" ? nok(X - (k.sag ? 0.03 : -0.03), ZEM - 2.3, k.z + w / 2) : null;
    const zm = k.z + w / 2;
    return (
      <g key={i}>
        {ks ? <path d={ks} fill={renk([110, 118, 120], zm)} /> : null}
        {kp ? <path d={kp} fill={renk(k.tip === "wc" ? [150, 140, 120] : [128, 146, 156], zm)} /> : null}
        {cam ? <path d={cam} fill={k.tip === "hasta" ? "#05080a" : renk([40, 52, 60], zm)} /> : null}
        {isim ? <path d={isim} fill={renk([220, 224, 220], zm)} /> : null}
        {kol ? <g><circle cx={kol.p[0]} cy={kol.p[1]} r={Math.max(2, 0.05 * kol.s)} fill={renk([200, 204, 206], zm)} /><rect x={kol.p[0] - 0.09 * kol.s * (k.sag ? 1 : 0)} y={kol.p[1] - 0.015 * kol.s} width={0.09 * kol.s} height={0.03 * kol.s} fill={renk([200, 204, 206], zm)} transform={`rotate(${kf1(p.wcKol, tg0, 0) * 22 * (k.tip === "wc" ? 1 : 0)} ${kol.p[0]} ${kol.p[1]})`} /></g> : null}
        {alti ? <path d={alti} fill="#ffd890" opacity={0.18} filter="url(#p4bl)" /> : null}
        {alt ? <path d={alt} fill="#ffe2a0" opacity={0.95} /> : null}
        {tabela ? <g transform={`translate(${tabela.p[0]} ${tabela.p[1]}) scale(${tabela.s / 900})`}><rect x={-160} y={-70} width={320} height={140} rx={14} fill="#1c3a8a" /><text x={0} y={26} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={84} fill="#fff">WC</text></g> : null}
        {lamba ? <g><circle cx={lamba.p[0]} cy={lamba.p[1]} r={Math.max(3, 0.09 * lamba.s)} fill={kirmizi ? "#ff2a2a" : "#4a1414"} />{kirmizi ? <circle cx={lamba.p[0]} cy={lamba.p[1]} r={0.6 * lamba.s} fill="#ff2020" opacity={0.25} filter="url(#p4bl)" /> : null}</g> : null}
        {kirmizi && lamba ? <path d={kp ?? ""} fill="#ff2020" opacity={0.08} /> : null}
      </g>
    );
  });
  // hemşire bölmesi: sol duvarda 1.3 m derin niş (z 12..15), sıcak masa lambası
  const acik = poly([[-W, TAV, 12], [-W, ZEM, 12], [-W, ZEM, 15], [-W, TAV, 15]]);
  const BX = -W - 1.3;
  const nisRenk = (base: number[], z: number) => renk(base, z, 1.2);
  const tasan = (() => { const a1 = nok(-0.6, ZEM, 13.5), a2 = nok(W - 0.01, ZEM - 1.0, 13.8); return <g>{a1 ? <ellipse cx={a1.p[0]} cy={a1.p[1]} rx={1.3 * a1.s} ry={0.5 * a1.s} fill="#ffb060" opacity={0.13} filter="url(#p4bl)" /> : null}{a2 ? <ellipse cx={a2.p[0]} cy={a2.p[1]} rx={0.5 * a2.s} ry={1.1 * a2.s} fill="#ffb060" opacity={0.07} filter="url(#p4bl)" /> : null}</g>; })();
  const nis = (
    <g>
      {[[[BX, TAV + 0.25, 12], [BX, ZEM, 12], [BX, ZEM, 15], [BX, TAV + 0.25, 15]] as V3[]].map((q, i) => { const d = poly(q); return d ? <path key={`a${i}`} d={d} fill={nisRenk([150, 140, 120], 13.5)} /> : null; })}
      {(() => { const d = poly([[BX, TAV + 0.25, 12], [-W, TAV + 0.25, 12], [-W, TAV + 0.25, 15], [BX, TAV + 0.25, 15]]); return d ? <path d={d} fill={nisRenk([110, 104, 96], 13.5)} /> : null; })()}
      {(() => { const d = poly([[BX, ZEM, 12], [-W, ZEM, 12], [-W, ZEM, 15], [BX, ZEM, 15]]); return d ? <path d={d} fill={nisRenk([120, 112, 100], 13.5)} /> : null; })()}
      {(() => { const d = poly([[-W, TAV, 12], [-W, TAV + 0.25, 12], [-W, TAV + 0.25, 15], [-W, TAV, 15]]); return d ? <path d={d} fill={renk([150, 164, 156], 13.5)} /> : null; })()}
      {[12, 15].map((zz) => { const d = poly([[BX, TAV + 0.25, zz], [-W, TAV + 0.25, zz], [-W, ZEM, zz], [BX, ZEM, zz]]); return d ? <path key={zz} d={d} fill={nisRenk([136, 128, 112], 13.5)} /> : null; })}
      {/* arka duvarda raf + renkli dosyalar, saat, çağrı paneli */}
      {(() => { const d = poly([[BX + 0.01, ZEM - 1.9, 12.3], [BX + 0.01, ZEM - 1.6, 12.3], [BX + 0.01, ZEM - 1.6, 13.6], [BX + 0.01, ZEM - 1.9, 13.6]]); return d ? <path d={d} fill="#5a4030" /> : null; })()}
      {[0, 1, 2, 3, 4, 5].map((i) => { const d = poly([[BX + 0.02, ZEM - 1.88, 12.35 + i * 0.2], [BX + 0.02, ZEM - 1.62, 12.35 + i * 0.2], [BX + 0.02, ZEM - 1.62, 12.5 + i * 0.2], [BX + 0.02, ZEM - 1.88, 12.5 + i * 0.2]]); return d ? <path key={i} d={d} fill={["#a83a30", "#3a5aa8", "#c8a83a", "#4a8a5a"][i % 4]} opacity={0.8} /> : null; })}
      {(() => { const d = poly([[BX + 0.01, ZEM - 1.95, 13.9], [BX + 0.01, ZEM - 1.45, 13.9], [BX + 0.01, ZEM - 1.45, 14.7], [BX + 0.01, ZEM - 1.95, 14.7]]); return d ? <path d={d} fill="#14181a" stroke="#4a5458" strokeWidth={2} /> : null; })()}
      {(() => { const lp = nok(BX + 0.4, ZEM - 1.3, 13.0); return lp ? <ellipse cx={lp.p[0]} cy={lp.p[1]} rx={1.1 * lp.s} ry={0.8 * lp.s} fill="#ffb060" opacity={0.16} filter="url(#p4bl)" /> : null; })()}
    </g>
  );
  // hemşire masası (sol nişte): tezgâh kutusu + sıcak lamba
  const masa = (() => {
    const z1 = 12.0, z2 = 15.0, X0 = -W - 0.26, X1 = -W - 0.002, Ust = ZEM - 1.1;
    const on = poly([[X1, Ust, z1], [X1, ZEM, z1], [X1, ZEM, z2], [X1, Ust, z2]]);
    const ust = poly([[X0, Ust, z1], [X1, Ust, z1], [X1, Ust, z2], [X0, Ust, z2]]);
    const yan = poly([[X0, Ust, z1], [X1, Ust, z1], [X1, ZEM, z1], [X0, ZEM, z1]]);
    const lp = nok(-W + 0.25, Ust - 0.45, 13.4);
    return (
      <g>
        {lp ? <ellipse cx={lp.p[0]} cy={lp.p[1]} rx={0.8 * lp.s} ry={0.6 * lp.s} fill="#ffb060" opacity={0.12} filter="url(#p4bl)" /> : null}
        {yan ? <path d={yan} fill={renk([96, 84, 74], 12.2, 0.6)} stroke="#1a1410" strokeWidth={3} /> : null}
        {on ? <path d={on} fill={renk([112, 98, 86], 13.5, 0.6)} stroke="#1a1410" strokeWidth={3} /> : null}
        {[0.25, 0.5, 0.75].map((u, i) => { const d2 = poly([[X1 + 0.002, Ust + 0.08, z1 + (z2 - z1) * u], [X1 + 0.002, ZEM - 0.08, z1 + (z2 - z1) * u], [X1 + 0.002, ZEM - 0.08, z1 + (z2 - z1) * u + 0.02], [X1 + 0.002, Ust + 0.08, z1 + (z2 - z1) * u + 0.02]]); return d2 ? <path key={i} d={d2} fill="#1a1410" opacity={0.35} /> : null; })}
        {ust ? <path d={ust} fill={renk([176, 170, 158], 13.5, 0.7)} stroke="#1a1410" strokeWidth={3} /> : null}
        {(() => { const kg = poly([[X1 - 0.3, Ust - 0.001, 13.0], [X1 - 0.08, Ust - 0.001, 13.0], [X1 - 0.08, Ust - 0.001, 13.4], [X1 - 0.3, Ust - 0.001, 13.4]]); return kg ? <path d={kg} fill="#e8e6dc" opacity={0.8} /> : null; })()}
        
        {lp ? <circle cx={lp.p[0]} cy={lp.p[1]} r={Math.max(2, 0.06 * lp.s)} fill="#ffd8a0" /> : null}
      </g>
    );
  })();
  // ıslak zemin levhası (sağda) + temizlik arabası (solda)
  const levha = nok(0.75, ZEM - 0.32, 8.2);
  const araba = nok(-0.85, ZEM - 0.45, 6.6);
  // Ece'nin gövdesi (FPS): serum askısı (sağ), eli askıda; baş dönmesinde sol el tırabzana; sonda sol el kapı koluna uzanır
  const ritim = Math.sin(faz) * 7, rx2 = Math.sin(faz / 2) * 8;
  const rail = kf1(p.tirabzanEl, tg, 0);
  const railN = nok(-W + 0.04, ZEM - 0.88, cz + 0.62);
  const railP = railN ? [railN.p[0] - 0 , railN.p[1] + 300 * 0, Math.max(0.6, railN.s / 900)] as number[] : null;
  const uzan = kf(p.kolaUzan, tg, [0, 160, 2100]);
  const wcEl = kf1(p.wcEl, tg, 0);
  const wcP = nok(W - 0.07, ZEM - 1.0, 18.52);
  const asKay = kf1(p.askiKay, tg, 0);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: bas > 0.05 ? `blur(${(bas * 3.5 * (0.6 + 0.4 * Math.sin(tg * 2.3))).toFixed(2)}px)` : undefined }}>
      <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible" }}>
        <defs><filter id="p4bl"><feGaussianBlur stdDeviation="18" /></filter><filter id="p4bl2"><feGaussianBlur stdDeviation="6" /></filter>{acik ? <clipPath id="p4nis"><path d={acik} /></clipPath> : null}</defs>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#06090a" />
        {son ? <path d={son} fill="#0a0e10" /> : null}
        {cik ? <g transform={`translate(${cik.p[0]} ${cik.p[1]}) scale(${cik.s / 900})`}><rect x={-200} y={-60} width={400} height={120} rx={10} fill="#1a8a3a" /><text x={0} y={22} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={66} fill="#e8ffe8">ÇIKIŞ</text><ellipse cx={0} cy={0} rx={420} ry={240} fill="#3aff6a" opacity={0.12} /></g> : null}
        {segs}
        {acik ? <g clipPath="url(#p4nis)">{nis}</g> : null}
        {tasan}
        {lambalar}
        {kapilar}
      </svg>
      {hem && acik && kf1(p.hemsireVar, tg, 1) > 0.5 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `path('${acik}')` }}>{kar(hem)}</div> : null}
      <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible" }}>
        <defs><filter id="p4bl3"><feGaussianBlur stdDeviation="18" /></filter>{acik ? <clipPath id="p4nis2"><path d={acik} /></clipPath> : null}</defs>
        {acik ? <g clipPath="url(#p4nis2)">{masa}</g> : null}
        {tirab(false)}{tirab(true)}
        {levha ? <g transform={`translate(${levha.p[0]} ${levha.p[1]}) scale(${levha.s / 900})`}><path d="M -110 280 L -60 -260 L 60 -260 L 110 280 Z" fill="#f2c820" stroke="#3a3010" strokeWidth={10} /><path d="M -50 -120 L 50 -120 L 0 -40 Z" fill="#1a1a1a" /><rect x={-70} y={20} width={140} height={16} fill="#1a1a1a" /><rect x={-70} y={60} width={140} height={16} fill="#1a1a1a" /></g> : null}
        {araba ? <g transform={`translate(${araba.p[0]} ${araba.p[1]}) scale(${araba.s / 900})`}><rect x={-260} y={-260} width={520} height={520} rx={16} fill="#5a6470" /><rect x={-200} y={-200} width={170} height={200} rx={10} fill="#2a6ac8" /><rect x={40} y={-320} width={30} height={480} fill="#c8ccd0" /><circle cx={-200} cy={280} r={30} fill="#1a1a1a" /><circle cx={200} cy={280} r={30} fill="#1a1a1a" /></g> : null}
        {/* zeminde parlak cila yansıması (lamba bantları) */}
        {LAMBALAR.filter(([, on]) => on).map(([lz], i) => { const a2 = nok(0, ZEM, lz - 1.2), b2 = nok(0, ZEM, lz + 1.2); return a2 && b2 ? <path key={i} d={`M ${a2.p[0] - 0.25 * a2.s} ${a2.p[1]} L ${a2.p[0] + 0.25 * a2.s} ${a2.p[1]} L ${b2.p[0] + 0.25 * b2.s} ${b2.p[1]} L ${b2.p[0] - 0.25 * b2.s} ${b2.p[1]} Z`} fill="#dff2ea" opacity={0.1} filter="url(#p4bl2)" /> : null; })}
      </svg>
      {/* ön plan: Ece'nin bedeni (B12 P1: govdeYok = 2D koridor çekimi) */}
      {p.govdeYok ? null : <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(${rx2 + 60 * asKay} ${ritim * 0.6}) rotate(${-3 + rx2 * 0.1} 860 1920)`} opacity={1 - asKay}>
          <rect x={846} y={-40} width={18} height={1980} fill="#9aa2a8" />
          <rect x={852} y={-40} width={4} height={1980} fill="#e8eef0" opacity={0.6} />
          <path d="M 790 40 L 930 40 L 920 300 Q 860 330 800 300 Z" fill="#e8f4fa" fillOpacity={0.55} stroke="#8ab0c8" strokeWidth={5} />
          <rect x={815} y={150} width={90} height={110} fill="#c8e4f4" opacity={0.5} />
          <path d="M 860 330 Q 800 900 700 1720" stroke="#e8f2f6" strokeWidth={5} fill="none" opacity={0.55} />
          <FpsKavra x={855} y={1480} s={1.25} />
          <rect x={936} y={1660} width={74} height={22} rx={8} fill="#f6f6f2" stroke="#2b1d1a" strokeWidth={3} transform="rotate(-62 973 1671)" />
        </g>
        {rail > 0.01 && railP ? <g opacity={cl(rail * 2)} transform={`translate(${-200 * (1 - rail)} ${120 * (1 - rail)})`}><FpsKavra x={railP[0]} y={railP[1]} s={Math.min(1.4, railP[2])} sol yatay /></g> : null}
        {uzan[0] > 0.01 ? (() => { const H: V2 = [uzan[1], uzan[2]]; const S: V2 = [-120, 2160]; const M: V2 = [(S[0] + H[0]) / 2 - 60, (S[1] + H[1]) / 2 + 90]; const ang = Math.atan2(H[1] - M[1], H[0] - M[0]); return <g opacity={cl(uzan[0] * 3)}><path d={uzuvYol(S, M, [H[0] - Math.cos(ang) * 40, H[1] - Math.sin(ang) * 40], 300, 104)} fill="#f0c8a8" stroke="#2b1d1a" strokeWidth={6} /><path d={uzuvYol(S, [S[0] + (M[0] - S[0]) * 0.35, S[1] + (M[1] - S[1]) * 0.35], [S[0] + (M[0] - S[0]) * 0.55, S[1] + (M[1] - S[1]) * 0.55], 330, 250)} fill="#9cc4dc" stroke="#2b1d1a" strokeWidth={6} /><path d={`M ${M[0] + 20} ${M[1] - 10} q 30 10 50 34`} stroke="#d8a888" strokeWidth={5} fill="none" opacity={0.7} /><El H={H} ang={ang} w={128} ten="#f0c8a8" poz="acik" oje="#e6b4a2" /></g>; })() : null}
        {wcEl > 0.01 && wcP ? (() => { const H: V2 = [wcP.p[0] + 20, wcP.p[1] + 20]; const S: V2 = [1220, 2180]; const M: V2 = [(S[0] + H[0]) / 2 + 70, (S[1] + H[1]) / 2 + 80]; const ang = Math.atan2(H[1] - M[1], H[0] - M[0]); const sk = kf1(p.wcKol, tg0, 0) * 22; return <g opacity={cl(wcEl * 3)} transform={`translate(${140 * (1 - wcEl)} ${220 * (1 - wcEl)}) rotate(${sk * 0.4} ${H[0]} ${H[1]})`}><path d={uzuvYol(S, M, [H[0] - Math.cos(ang) * 40, H[1] - Math.sin(ang) * 40], 300, 104)} fill="#f0c8a8" stroke="#2b1d1a" strokeWidth={6} /><path d={uzuvYol(S, [S[0] + (M[0] - S[0]) * 0.35, S[1] + (M[1] - S[1]) * 0.35], [S[0] + (M[0] - S[0]) * 0.55, S[1] + (M[1] - S[1]) * 0.55], 330, 250)} fill="#9cc4dc" stroke="#2b1d1a" strokeWidth={6} /><El H={H} ang={ang} w={122} ten="#f0c8a8" poz="tut" oje="#e6b4a2" ayna /></g>; })() : null}
      </svg>}
    </div>
  );
};

/** hemşire masası (Ece'nin gözünden, sola dönük): tezgâh, sıcak masa lambası, çay, bulmaca, çağrı paneli; hemşire oturur, konuşur, alarma koşar */
const HemsireMasa: React.FC<{ p: Prm; tg: number; f: number; C: Record<string, KarCiz | null> }> = ({ p, tg, C }) => {
  const al = kf1(p.panelAlarm, tg, 0) > 0.5 && Math.floor(tg * 3) % 2 === 0;
  const dof = (p.kalite as KaliteAyar | undefined)?.derinlik ?? 0;
  return (
    <>
      <Katman derinlik={1.7}>
      <Derinlik px={dof}>
      <SVG>
        <defs><radialGradient id="p4lamba" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#ffcf8a" stopOpacity={0.75} /><stop offset="1" stopColor="#ffcf8a" stopOpacity={0} /></radialGradient><filter id="p4mbl"><feGaussianBlur stdDeviation="20" /></filter></defs>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#4a3e32" />
        <rect x={-600} y={-400} width={2280} height={2720} fill="#ffb060" opacity={0.08} />
        {/* arka duvar: dolaplar, dosyalar, saat, çağrı paneli */}
        <rect x={-200} y={180} width={560} height={420} rx={10} fill="#3a4448" stroke="#2a3236" strokeWidth={6} />
        {new Array(8).fill(0).map((_, i) => <rect key={i} x={-180 + i * 66} y={220} width={50} height={160} rx={4} fill={["#c84a3a", "#3a6ac8", "#e8c84a", "#5aa86a"][i % 4]} opacity={0.75} />)}
        <rect x={-190} y={400} width={540} height={14} fill="#2a3236" />
        <circle cx={760} cy={300} r={80} fill="#e8ecee" stroke="#4a5458" strokeWidth={8} />
        <path d="M 760 300 L 760 250 M 760 300 L 800 312" stroke="#1a1a1a" strokeWidth={7} strokeLinecap="round" />
        <g transform="translate(520 420)">
          <rect x={0} y={0} width={460} height={260} rx={12} fill="#14181a" stroke="#4a5458" strokeWidth={6} />
          <text x={20} y={40} fontFamily="Arial" fontWeight={900} fontSize={30} fill="#8ac8a8">HASTA ÇAĞRI</text>
          {new Array(12).fill(0).map((_, i) => { const x = 20 + (i % 4) * 110, y = 70 + Math.floor(i / 4) * 60; const yan = al && i === 6; return <g key={i}><rect x={x} y={y} width={96} height={46} rx={6} fill={yan ? "#ffd23a" : "#24302c"} /><text x={x + 48} y={y + 32} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={24} fill={yan ? "#1a1a1a" : "#6a8a7a"}>{300 + i + 1}</text></g>; })}
          {al ? <rect x={-40} y={-40} width={540} height={340} fill="#ffd23a" opacity={0.08} filter="url(#p4mbl)" /> : null}
        </g>
        {/* masa lambası (sıcak) */}
        <path d="M 60 1180 L 120 900 L 200 900" stroke="#3a3a3a" strokeWidth={14} fill="none" />
        <path d="M 150 860 L 260 860 L 300 960 L 110 960 Z" fill="#2a2a2a" />
        <ellipse cx={205} cy={1180} rx={300} ry={220} fill="url(#p4lamba)" opacity={0.55} />
      </SVG>
      </Derinlik>
      </Katman>
      <Katman derinlik={1}>{C.hem ? kar(C.hem) : null}</Katman>
      <Katman derinlik={0.8}>
      <SVG>
        {/* tezgâh (ön): üst tabla + ön yüz */}
        <rect x={-600} y={1300} width={2280} height={60} fill="#c8a880" stroke="#6a5038" strokeWidth={5} />
        <rect x={-600} y={1360} width={2280} height={1000} fill="#8a6a4e" />
        {new Array(9).fill(0).map((_, i) => <rect key={i} x={-560 + i * 260} y={1400} width={8} height={900} fill="#6a5038" opacity={0.6} />)}
        {/* tezgâhta: çay bardağı (buharı inceldi), açık bulmaca, kalem */}
        <Esya n="cay" x={160} y={1300} s={1.7} />
        <g transform="translate(420 1286) rotate(-6)"><rect x={-110} y={-40} width={220} height={70} fill="#ecebe4" stroke="#8a8a80" strokeWidth={3} />{new Array(5).fill(0).map((_, i) => <rect key={i} x={-90 + i * 36} y={-28} width={26} height={22} fill="none" stroke="#5a5a50" strokeWidth={2} />)}<rect x={-20} y={-30} width={120} height={6} fill="#3a5aa8" transform="rotate(20)" /></g>
        <ellipse cx={205} cy={1300} rx={330} ry={60} fill="#ffcf8a" opacity={0.25} filter="url(#p4mbl)" />
        {/* Ece'nin eli tezgâhın kenarında */}
        <FpsKavra x={880} y={1312} s={1.15} yatay />
      </SVG>
      </Katman>
      <SVG blend="multiply"><rect x={-600} y={-400} width={2280} height={2720} fill="#5a6a80" opacity={0.32} /></SVG>
    </>
  );
};

/** seçim kartı: donmuş, solmuş karenin üstünde */
const SecimKarti: React.FC<{ a: number }> = ({ a }) => (
  <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", opacity: a }}>
    <AbsoluteFill style={{ backgroundColor: "#000", opacity: 0.55 }} />
    <div style={{ position: "relative", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 84, color: "#f4ead8", textAlign: "center", lineHeight: 1.1, letterSpacing: 2, padding: "0 60px", transform: `translateY(${(1 - a) * 24}px)` }}>GİRSİN Mİ,<br />GİRMESİN Mİ?</div>
    <div style={{ position: "relative", display: "flex", gap: 60, marginTop: 70, fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 56 }}>
      <div style={{ padding: "22px 40px", border: "5px solid #ff5a5a", borderRadius: 20, color: "#ffdada", background: "rgba(120,10,10,0.35)" }}>A · Girsin</div>
      <div style={{ padding: "22px 40px", border: "5px solid #8ab4ff", borderRadius: 20, color: "#dde8ff", background: "rgba(10,30,100,0.35)" }}>B · Girmesin</div>
    </div>
    <div style={{ position: "relative", marginTop: 70, fontFamily: "Arial, sans-serif", fontWeight: 800, fontSize: 44, color: "#ffffff" }}>Yorumlara A ya da B yaz</div>
    <div style={{ position: "relative", marginTop: 22, fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 36, color: "#ffd166" }}>Seçimin 12. Bölümü belirleyecek</div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ ana bileşen */
const B12Acil: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t0 = p.t0 ?? 0;
  const tg = f / fps + t0;
  const t0f = -Math.round(t0 * fps);
  const view = basamak<string>(p.kurgu, tg, "salon");
  const K = (p.kar?.[view] ?? {}) as Prm;
  // KAMERA DİLİ (opt-in: p.kamera2[view]). Anahtar: [t,cx,cy,z,roll?,ease?] ya da {t, kisi, olcek, yer?, bakis?, dx?, dy?, zOran?, roll?, ease?}
  const plan = p.kamera2?.[view] as (KamAnahtar | Prm)[] | undefined;
  let kam: KamDurum | null = null, kamRef: KamDurum | null = null;
  if (plan && plan.length) {
    const coz = (a: KamAnahtar | Prm): KamAnahtar | KamNesne => {
      if (Array.isArray(a) || !a.kisi) return a as KamAnahtar | KamNesne;
      const [x, ayak, boy] = kf(K[a.kisi]?.yer, a.t, [540, 1660, 1100]);
      const c = kadraj({ x, ust: ayak - boy * 0.93, alt: ayak }, a.olcek ?? "BP", { yer: a.yer, bakis: a.bakis, alan: a.alan, tepe: a.tepe });
      const { kisi: _k, olcek: _o, yer: _y, bakis: _b, alan: _a, tepe: _t, dx, dy, zOran, ...kalan } = a;
      return { ...kalan, t: a.t, cx: c[0] + (dx ?? 0), cy: c[1] + (dy ?? 0), z: c[2] * (zOran ?? 1) } as KamNesne;
    };
    const ks = plan.map(coz);
    kam = kameraDeger(ks, tg);
    kamRef = kameraDeger(ks, -1e9);
  }
  const [cx, cy, z] = kam ? [kam.cx, kam.cy, kam.z] : kf(p.cam?.[view], tg, [540, 960, 1]);
  const rol = kam ? kam.roll : kf1(p.roll?.[view], tg, 0);
  const tA = p.titre?.[view] ?? 1.5;
  const sars = kf1(p.sars, tg, 0);
  const el = kam ? (() => { const e = elKamerasi(tg, kf1(p.elde?.[view], tg, 0.25), view.length), d = darbeler(tg, p.darbe?.[view]); return { x: e.x + d.x, y: e.y + d.y, r: e.r + d.r }; })() : null;
  const sx = el ? el.x + 30 * sars * Math.sin(f * 1.3) : (tA + 30 * sars) * Math.sin(tg * 1.7 + (sars ? f * 1.3 : 0));
  const sy = el ? el.y + 30 * sars * Math.sin(f * 1.7) : (tA + 30 * sars) * Math.sin(tg * 1.3 + 1 + (sars ? f * 1.7 : 0));
  const gizli = (q?: Prm) => ((q?.gizle ?? []) as number[][]).some(([a, b]) => tg >= a && tg < b);
  const VARS: Record<string, string> = { ece: "ece_badi_guzel", anne: "anne724", sag: "saglikci112" };
  if (view === "koridor" && K.hem) { const hy = hemsireYer(p, tg); K.hem = hy ? { ...K.hem, yer: [[0, ...hy]] } : { ...K.hem, gizle: [[-99, 999]] }; }
  const C: Record<string, KarCiz | null> = {};
  for (const [k, q] of Object.entries(K)) if (q && typeof q === "object" && !Array.isArray(q) && (q.id || VARS[k]) && !gizli(q as Prm)) C[k] = karakter((q as Prm).id ?? VARS[k], q as Prm, tg, f, fps, t0f);
  // IŞIK (opt-in): p.isik[view] = {kar: {kisi: kurulum}, golge: {kisi: ayar}, havuz, pratik, huzme, pus, film}
  const IV = (p.isik?.[view] ?? null) as Prm | null;
  if (IV?.kar || IV?.golge) for (const [k, kc] of Object.entries(C)) {
    if (!kc) continue;
    const isk = isikKurulum(IV.kar?.[k], tg), gol = IV.golge?.[k] as DusenGolgeAyar | undefined;
    if (!isk && !gol) continue;
    const [x, y, size] = kf(K[k]?.yer, tg, [540, 1850, 1200]);
    const m: [number, number] = [x, y - 0.47 * size];
    C[k] = {
      govde: <>{gol ? <DusenGolge ayar={gol} ayak={[x, y]}>{kc.govde}</DusenGolge> : null}<Aydinlat isik={isk} merkez={m} boy={size} t={tg}>{kc.govde}</Aydinlat></>,
      on: kc.on ? <Aydinlat isik={isk} merkez={m} boy={size} t={tg}>{kc.on}</Aydinlat> : null,
    };
  }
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
  else if (view === "ambPov") sahne = <AmbPov p={p} tg={tg} f={f} sag={C.sag ?? null} mert={C.mert ?? null} />;
  else if (view === "hastaneDis") sahne = <HastaneDis p={p} tg={tg} f={f} />;
  else if (view === "koridorAyak") sahne = <KoridorAyak p={p} tg={tg} C={C} />;
  else if (view === "perdeDis") sahne = <PerdeDis p={p} tg={tg} C={C} />;
  else if (view === "gozMakro") sahne = <GozMakro p={p} tg={tg} />;
  else if (view === "muayene") sahne = <Muayene p={p} tg={tg} f={f} C={C} K={K} />;
  else if (view === "perdeOnu") sahne = <PerdeOnu p={p} tg={tg} C={C} />;
  else if (view === "tasarim") sahne = <Tasarim p={p} tg={tg} />;
  else if (view === "povOda") sahne = <PovOda p={p} tg={tg} f={f} C={C} />;
  else if (view === "k2") sahne = <FotoK2 p={p} tg={tg} f={f} />;
  else if (view === "k3") sahne = <FotoK3 p={p} tg={tg} f={f} />;
  else if (view === "k4") sahne = <FotoK4 p={p} tg={tg} f={f} />;
  else if (view === "uyanis") sahne = <UyanisOda p={p} tg={tg} f={f} C={C} />;
  else if (view === "perdeEtek") sahne = <PerdeEtek p={p} tg={tg} />;
  else if (view === "perdeSon") sahne = <PerdeSon p={p} tg={tg} />;
  else if (view === "tepki") sahne = <UyanisOda p={p} tg={tg} f={f} C={C} />;
  else if (view === "koridor") sahne = <KoridorFPS p={p} tg0={tg} f={f} hem={C.hem ?? null} />;
  else if (view === "masa") sahne = <HemsireMasa p={p} tg={tg} f={f} C={C} />;
  else if (view === "kapanis") sahne = <Kapanis p={p} tg={tg} f={f} C={C} K={K} />;
  const soguk = kf1(p.soguk, tg, 0);
  const beyaz = kf1(p.beyaz, tg, 0);
  const ka = p.kalite as KaliteAyar | undefined;
  const film = (IV?.film ?? p.isik?.film) as FilmAyar | undefined;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <FilmKatmani ayar={film} f={f}>
      <Parlama guc={ka?.parlama ?? 0}>
      <AbsoluteFill style={{ filter: [kf1(p.bulanik, tg, 0) > 0.2 ? `blur(${kf1(p.bulanik, tg, 0).toFixed(1)}px)` : "", kf1(p.solgun4, tg, 0) > 0.01 ? `saturate(${(1 - 0.85 * kf1(p.solgun4, tg, 0)).toFixed(3)}) brightness(${(1 - 0.25 * kf1(p.solgun4, tg, 0)).toFixed(3)})` : ""].join(" ").trim() || undefined, transformOrigin: "540px 960px", transform: kf1(p.supur, tg, 0) > 0.001 ? `scaleX(${(1 + kf1(p.supur, tg, 0)).toFixed(3)})` : undefined }}>
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: camT(cx, cy + (p.nefesSal ? kf1(p.nefesSal, tg, 0) * Math.sin(tg * kf1(p.nefesHiz, tg, 1.6)) : 0), z, sx, sy, rol + (el ? el.r : 0) + (p.nefesSal ? 0.15 * kf1(p.nefesSal, tg, 0) * Math.sin(tg * kf1(p.nefesHiz, tg, 1.6) + 0.8) : 0)) }}>{kam && kamRef ? <KameraCtx.Provider value={{ cam: kam, ref: kamRef }}>{sahne}</KameraCtx.Provider> : sahne}{IV ? <OrtamIsik v={IV} tg={tg} f={f} /> : null}</AbsoluteFill>
      </AbsoluteFill>
      </Parlama>
      {p.kapak3 ? <GozKapak ap={kf1(p.kapak3, tg, 1)} /> : null}
      {soguk > 0.01 && view === "oda" ? <AbsoluteFill style={{ backgroundColor: "#5a78b8", opacity: 0.32 * soguk, mixBlendMode: "multiply" }} /> : null}
      {film?.vinyet === undefined ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} /> : null}
      </FilmKatmani>
      {kf1(p.gren, tg, 0) > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "overlay", opacity: kf1(p.gren, tg, 0) }}>
          <filter id="b3gren"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width={1080} height={1920} filter="url(#b3gren)" />
        </svg>
      ) : null}
      {beyaz > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#f4faff", opacity: beyaz }} /> : null}
      {kf1(p.karart, tg, 0) > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: kf1(p.karart, tg, 0) }} /> : null}
      {p.kart !== undefined && tg >= p.kart ? <SecimKarti a={cl((tg - p.kart) / 0.7)} /> : null}
    </AbsoluteFill>
  );
};

/** ışık kurulumu: hazır ad ("pratik_sicak") ya da {kurulum: ad, ...üzerine yazılanlar}; guc alanları anahtar kare olabilir */
const isikKurulum = (v: unknown, tg: number): KarakterIsik | undefined => {
  if (!v) return undefined;
  const o = (typeof v === "string" ? { kurulum: v } : v) as Prm;
  const taban = (o.kurulum ? KURULUM[o.kurulum as string] : {}) ?? {};
  const out: Prm = { ...taban, ...o };
  for (const a of ["anahtar", "kenar", "kenar2", "sekme"]) {
    const ka = { ...((taban as Prm)[a] ?? {}), ...(o[a] ?? {}) };
    if (!Object.keys(ka).length) continue;
    if (Array.isArray(ka.guc)) ka.guc = kf1(ka.guc, tg, 0);
    out[a] = ka;
  }
  for (const a of ["dolgu", "hacim"]) if (Array.isArray(out[a])) out[a] = kf1(out[a], tg, 0);
  return out as KarakterIsik;
};
const gucCoz = (g: unknown, tg: number, d = 1) => (Array.isArray(g) ? kf1(g as KF, tg, d) : ((g as number | undefined) ?? d));
/** sahne ışığı katmanları (kamera içinde, sahnenin üstünde): ışık havuzu, pratik lambalar, hüzmeler, pus */
const OrtamIsik: React.FC<{ v: Prm; tg: number; f: number }> = ({ v, tg, f }) => (
  <>
    {v.havuz ? <IsikHavuzu karanlik={gucCoz(v.havuz.karanlik, tg, 0.6)} renk={v.havuz.renk} t={tg} kaynaklar={((v.havuz.kaynaklar ?? []) as Prm[]).map((k) => ({ ...k, guc: gucCoz(k.guc, tg) }) as HavuzKaynak)} /> : null}
    {((v.pratik ?? []) as Prm[]).map((k, i) => <PratikIsik key={`p${i}`} x={k.x} y={k.y} r={k.r} renk={k.renk} guc={gucCoz(k.guc, tg)} titre={k.titre as TitremeTuru | undefined} sekil={k.sekil} uzun={k.uzun} t={tg} tohum={i} />)}
    {((v.huzme ?? []) as Prm[]).map((k, i) => <IsikHuzmesi key={`h${i}`} x={k.x} y={k.y} aci={k.aci} boy={k.boy} acilim={k.acilim} renk={k.renk} guc={gucCoz(k.guc, tg, 0.5)} toz={k.toz} titre={k.titre as TitremeTuru | undefined} t={tg} f={f} tohum={i} />)}
    {v.pus ? <Pus renk={v.pus.renk} yogun={gucCoz(v.pus.yogun, tg, 0.18)} yon={v.pus.yon} t={tg} f={f} /> : null}
  </>
);

export type Insert21Kind = "b12_acil";
export const INSERT21_KINDS: Insert21Kind[] = ["b12_acil"];
export const Insert21: React.FC<{ kind: Insert21Kind; dur: number; text?: string[] }> = ({ text }) => <KaliteSar ayar={prm(text).kalite as KaliteAyar | undefined}><B12Acil text={text} /></KaliteSar>;
