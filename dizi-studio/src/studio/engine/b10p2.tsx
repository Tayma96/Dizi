/* =====================================================================================
 * 7/24 B10 · P2 (korku): Inserts18 b8_market "yan" (yanKam) dünyası için katmanlar. Hepsi dünya metresiyle, her kamerada doğru yerde.
 *  yaratikW : depodaki yaratık (Inserts19 Yaratik, aynı tasarım) [[t, X, Z, ölçek, adımFaz, gövdeEğil°, uzan°, uzanBoy, ağız, gözIşık, Y]]
 *  golgeW   : duvarda ısırma/koparma GÖLGESİ (vahşet yalnız siluette) [[t, X, Y, Z, ayrılma, opaklık]]
 *  kalpW    : altın kalp (organ biçimi, yavaş atar, çeneyi alttan aydınlatır) [[t, X, Y, Z, parlaklık]]
 *  canta    : para çantası (bantta 50.000) [[t, X, Z, düşüş 0..1]]
 *  ceset    : yerde yatan beden (omuzdan yukarısı karanlıkta, kan YOK) {t0, X, Z, aci}
 *  tavanDalga, sacTeli, lambaSal; görünüm "mertEl": yerdeki el + çatlak saat (en güçlü kare)
 * ===================================================================================== */
import React from "react";
import { yanD, yanF, yanKapiBosluk, yanP } from "../sets/market724yan";
import { Yaratik } from "./Inserts19";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
const O = "#2b1d1a";
const ss = (a: number, b: number, t: number) => { const u = Math.min(1, Math.max(0, (t - a) / Math.max(1e-6, b - a))); return u * u * (3 - 2 * u); };
const kfS = (k: KF | undefined, t: number, d: number[]): number[] => {
  if (!k || !k.length) return d;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) { const u = ss(a[0], b[0], t); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); }
  }
  return k[k.length - 1].slice(1);
};
const aralik = (r: number[][] | undefined, t: number) => (r ?? []).some(([a, b]) => t >= a && t < b);
const pxm = (X: number, Y: number, Z: number) => yanF() / yanD(X, Z, Y);

/** yaratık düğümü (derinlik sıralaması için Inserts18 listesine eklenir) */
export const yaratikDugum = (p: Prm, tg: number): { n: React.ReactNode; X: number; Z: number } | null => {
  if (!p.yaratikW || !aralik(p.yaratikVar, tg)) return null;
  const [X, Z, ol, ph, eg, uz, uzB, ag, gi, Y = 0] = kfS(p.yaratikW, tg, [0, 0, 0.68, 0, 0, 0, 1, 0, 0, 0]);
  if (yanD(X, Z, 1.4) < 0.4) return null;
  const [x, y] = yanP(X, Y, Z);
  // eğik kamerada da baş doğru yerde: ayak ve baş noktası ayrı izdüşer
  const yH = yanP(X, Y + 3.5 * ol, Z)[1];
  const s0 = pxm(X, 1.0, Z) * ol;
  const s = yanD(X, Z, Y) > 0.2 && y - yH > 5 ? Math.max(0.6 * s0, Math.min(1.8 * s0, (y - yH) / 3.5)) : s0;
  const yon = (p.yaratikYon as number | undefined) ?? 1;
  const co = kfS(p.yaratikCo, tg, [0])[0];   // B10 P2 v3: kapıdan geçerken çömelir, başını eğer
  return {
    X, Z,
    n: (
      <svg key="yrt" viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none",
        clipPath: Z > 1.92 ? `polygon(${yanKapiBosluk().map(([a, b]) => `${(a + 600).toFixed(1)}px ${(b + 400).toFixed(1)}px`).join(", ")})` : undefined }}>
        <g transform={`translate(${x} ${y}) scale(${s * yon} ${s})`}><Yaratik ph={ph} t={tg} agiz={ag} govdeEgil={eg} uzan={uz} uzanBoy={uzB} gozIsik={gi} seg={0.3} comel={co} /></g>
      </svg>
    ),
  };
};

/** duvarda gölge: aydınlık düz duvarda keskin siluet. Mert'in insan gövdesi (baş, omuzlar, kollar) + yaratığın eklemli boyunlu kafası
 *  açık çenelerle başı kavrar, eklemli kolu omzu tutar; çekişte baş gölgesi yukarı ayrılır. [[t, X, Y, Z, ayrılma, opaklık]] */
export const GolgeDuvar: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.golgeW || !aralik(p.golgeVar, tg)) return null;
  const [X, Y, Z, ay, op] = kfS(p.golgeW, tg, [0, 1.5, 1.9, 0, 0]);
  if (op < 0.01 || yanD(X, Z, Y) < 0.4) return null;
  // B10 P2 v3 (kullanıcı: "vahşeti, korkuyu hissettir"): golgeFaz [t, çırpınma, sprey, çökme, çiğneme]
  const [cirp, sprey, cok, cig] = kfS(p.golgeFaz, tg, [0, 0, 0, 0]);
  const [x, y] = yanP(X, Y, Z);
  const k = pxm(X, Y, Z) * 1.1;
  const c = ay, sars = (c > 0.05 && c < 0.95 ? 0.012 : 0) * Math.sin(tg * 60) + cirp * 0.008 * Math.sin(tg * 47);
  const S = "#06050c";
  const savur = (s: number) => cirp * (28 * Math.sin(tg * 23 + s) + 14 * Math.sin(tg * 41 + 2 * s)) + cok * 6 * s;
  const tekme = (s: number) => cirp * 22 * Math.sin(tg * 19 + s * 1.7);
  // sıçrama damlaları: boyundan iki yöne kavisli fışkırma (gölge) — sprey 0..1 ilerleme
  const damla = new Array(34).fill(0).map((_, i) => {
    const yon = i % 2 ? 1 : -1, h = (i * 0.618) % 1, u = Math.min(1, sprey * (0.7 + h * 0.6));
    const vx = yon * (0.18 + 0.5 * h), vy = -(0.35 + 0.45 * ((i * 0.37) % 1));
    return { cx: vx * u, cy: 0.02 + vy * u + 0.9 * u * u * (0.6 + h), r: 0.006 + 0.012 * ((i * 0.71) % 1) };
  });
  // duvara yapışan koyu kırmızı lekeler (kalıcı) + aşağı akan izler (çökmeyle uzar)
  const leke = new Array(16).fill(0).map((_, i) => ({ cx: (i % 2 ? 1 : -1) * (0.12 + 0.42 * ((i * 0.618) % 1)), cy: -0.32 + 0.45 * ((i * 0.37) % 1), r: 0.008 + 0.022 * ((i * 0.53) % 1) }));
  return (
    <g transform={`translate(${x + sars * k} ${y}) scale(${k})`} opacity={op}>
      {/* duvardaki kan: kopmadan sonra kalır, aşağı akar */}
      {sprey > 0.05 ? (
        <g fill="#4a060c" opacity={Math.min(0.9, sprey * 1.2)}>
          {leke.map((l, i) => <circle key={i} cx={l.cx} cy={l.cy} r={l.r * Math.min(1, sprey * 1.4)} />)}
          {leke.slice(0, 9).map((l, i) => <rect key={`a${i}`} x={l.cx - l.r * 0.35} y={l.cy} width={l.r * 0.7} height={cok * (0.12 + 0.25 * ((i * 0.41) % 1))} rx={l.r * 0.35} />)}
        </g>
      ) : null}
      <g fill={S} stroke="none">
        {/* Mert: çırpınan gövde → kopunca çöker */}
        <g transform={`translate(0 ${cok * 0.32}) rotate(${cok * 22 + cirp * 4 * Math.sin(tg * 17)} 0 0.95)`}>
          {/* bacaklar (tekmeler) */}
          {[-1, 1].map((s) => <path key={`b${s}`} d="M -0.05 0.92 L -0.06 1.55 L 0.03 1.55 L 0.04 0.92 Z" transform={`translate(${s * 0.09} 0) rotate(${tekme(s)} 0 0.92)`} />)}
          <path d="M -0.2 0.95 L -0.19 0.35 Q -0.2 0.16 -0.12 0.12 Q -0.06 0.1 -0.045 0.06 L 0.045 0.06 Q 0.06 0.1 0.12 0.12 Q 0.2 0.16 0.19 0.35 L 0.2 0.95 Z" />
          {/* kollar: çırpınır, kopunca sarkar */}
          <path d="M -0.19 0.18 Q -0.27 0.22 -0.28 0.45 L -0.3 0.78 Q -0.3 0.86 -0.26 0.86 L -0.24 0.78 L -0.22 0.46 Z" transform={`rotate(${savur(-1)} -0.19 0.2)`} />
          <path d="M 0.19 0.18 Q 0.27 0.22 0.28 0.45 L 0.3 0.78 Q 0.3 0.86 0.26 0.86 L 0.24 0.78 L 0.22 0.46 Z" transform={`rotate(${-savur(1)} 0.19 0.2)`} />
          {/* boyun kütüğü (kopunca) */}
          {c > 0.9 ? <rect x={-0.04} y={0.02} width={0.08} height={0.06} /> : null}
        </g>
        {/* sıçrayan damlalar (gölge) */}
        {sprey > 0.02 && sprey < 0.999 ? damla.map((d, i) => <circle key={`d${i}`} cx={d.cx} cy={d.cy} r={d.r} />) : null}
        <g transform={`translate(${-0.08 * c} ${-0.45 * c - 0.06 * cok}) rotate(${-14 * c + 8 * cig * Math.sin(tg * 14)})`}>
          {/* Mert'in başı: çeneler arasında (kopunca yukarı) */}
          <rect x={-0.035} y={-0.02} width={0.07} height={0.09 * (1 - c)} />
          <ellipse cx={0} cy={-0.1} rx={0.08} ry={0.1} />
          {/* yaratığın kafası: üst çene sabit, alt çene çiğnerken açılıp kapanır */}
          <path d="M -0.02 -0.2 Q 0.08 -0.36 0.3 -0.34 Q 0.42 -0.3 0.4 -0.22 Q 0.3 -0.2 0.12 -0.19 Q 0.1 -0.14 0.11 -0.08 L -0.02 -0.05 Z" />
          <g transform={`rotate(${cig * 16 * Math.max(0, Math.sin(tg * 14))} 0.11 -0.04)`}>
            <path d="M 0.11 -0.02 Q 0.2 0.03 0.14 0.08 L -0.04 0.04 L -0.02 -0.02 Z" />
          </g>
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${0.0 + i * 0.022} -0.19 l 0.008 0.04 l 0.008 -0.04`} />)}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <ellipse key={`n${i}`} cx={0.36 + i * 0.07} cy={-0.36 - i * 0.09} rx={0.045} ry={0.035} transform={`rotate(-40 ${0.36 + i * 0.07} ${-0.36 - i * 0.09})`} />)}
        </g>
        {/* yaratığın eklemli kolu omzu kavrar; çekişlerde gerilir */}
        <path d={`M 0.7 -0.9 L ${0.55 + 0.04 * c} -0.45 L ${0.62 + 0.03 * cirp * Math.sin(tg * 23)} -0.12 L 0.3 0.1`} stroke={S} strokeWidth={0.04} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => <path key={`p${i}`} d={`M 0.3 0.1 Q ${0.22 - i * 0.03} ${0.06 + i * 0.03} ${0.14 - i * 0.02} ${0.16 + i * 0.03}`} stroke={S} strokeWidth={0.014} fill="none" strokeLinecap="round" />)}
      </g>
    </g>
  );
};
/** duvardaki gölgenin arkasında aydınlık ışık havuzu (depodan çıplak ampul) */
export const GolgeIsik: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.golgeW || !aralik(p.golgeVar, tg)) return null;
  const [X, Y, Z] = kfS(p.golgeW, tg, [0, 1.5, 1.9, 0, 0]);
  const [x, y] = yanP(X, Y, Z);
  const r = pxm(X, Y, Z) * 1.2;
  const [cirp] = kfS(p.golgeFaz, tg, [0, 0, 0, 0]);
  const cak = cirp > 0.05 ? (Math.sin(tg * 37) > 0.2 ? 1 : 0.35) : 1;
  return (
    <g opacity={cak}>
      <defs><radialGradient id="gIs" gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}><stop offset="0" stopColor="#f4ecdc" stopOpacity={0.95} /><stop offset="0.7" stopColor="#d8d0c0" stopOpacity={0.6} /><stop offset="1" stopColor="#d8d0c0" stopOpacity={0} /></radialGradient></defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#gIs)" />
    </g>
  );
};

/** ISIRMA görünümü: zifiri depo kapısı; yaratığın yalnız başı (çerçeve dışına giden eklemli boynuyla), kenar ışığı. Mert rig'i Inserts18 çizer. */
export const IsirmaArka: React.FC<{ tg: number }> = ({ tg }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#3a4050" />
    <rect x={180} y={-400} width={720} height={2720} fill="#020205" />
    <rect x={150} y={-400} width={40} height={2720} fill="#5a6070" />
    <rect x={890} y={-400} width={40} height={2720} fill="#5a6070" />
    <rect x={-600} y={-400} width={2280} height={2720} fill="#7088c0" opacity={0.08 + 0.03 * Math.sin(tg * 9)} />
  </g>
);
/** B10 P2 v3: ısırmada canavarın GÖVDESİ (Mert'in arkasında; kafa artık havada asılı değil, bir bedene bağlı) */
export const IsirmaGovde: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const [x, y, s, ag, gi] = kfS(p.isirmaY, tg, [540, 3000, 500, 0, 1]);
  return (
    <g style={{ filter: "drop-shadow(0 0 5px rgba(170,200,255,0.7))" }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}><Yaratik ph={0} t={tg} agiz={ag} gozIsik={gi} seg={0.4} /></g>
    </g>
  );
};
/** B10 P2 v3: Mert'in omuzlarını arkadan kavrayan uzun kemik pençeler (ön katman); g: 0..1 görünürlük/kavrama */
export const IsirmaPence: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const [g, sx, sy, ar] = kfS(p.isirmaPence, tg, [0, 560, 1090, 150]);
  if (g < 0.01) return null;
  const el = (yon: number) => {
    const ox = sx + yon * ar, oy = sy;
    const parmak = [0, 1, 2, 3].map((i) => {
      const bx = ox + yon * (-28 + i * 20), by = oy - 70;
      const ux = bx - yon * (18 - i * 4) * g, uy = oy + (60 + i * 8) * g;
      return `M ${bx} ${by} Q ${bx + yon * 14} ${oy - 10} ${ux} ${uy}`;
    }).join(" ");
    return (
      <g key={yon} opacity={Math.min(1, g * 1.5)}>
        {/* bilek: omzun arkasından gelir */}
        <path d={`M ${ox + yon * 40} ${oy - 210} Q ${ox + yon * 30} ${oy - 120} ${ox} ${oy - 70}`} stroke="#24232a" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={parmak} stroke="#121116" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d={parmak} stroke="#d9d2c0" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />
      </g>
    );
  };
  return <g style={{ filter: "drop-shadow(0 0 4px rgba(170,200,255,0.8))" }}>{el(-1)}{el(1)}</g>;
};
export const IsirmaBas: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const [x, y, s, ag, gi] = kfS(p.isirmaY, tg, [540, 3000, 500, 0, 1]);
  const hx = x + 0.16 * s, hy = y - 3.5 * s;
  return (
    <g style={{ filter: "drop-shadow(0 0 6px rgba(170,200,255,0.9)) drop-shadow(0 0 22px rgba(120,150,230,0.5))" }}>
      {/* boyun: başın tepesinden yukarı, çerçeve dışına */}
      {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={hx + 0.05 * s * i} cy={hy - 0.55 * s - i * 0.16 * s} rx={0.07 * s} ry={0.06 * s} fill="#3a3842" stroke="#0a090c" strokeWidth={3} />)}
      <defs><clipPath id="isrB"><ellipse cx={hx} cy={hy} rx={0.42 * s} ry={0.68 * s} /></clipPath></defs>
      <g clipPath="url(#isrB)">
        <g transform={`translate(${x} ${y}) scale(${s})`}><Yaratik ph={0} t={tg} agiz={ag} gozIsik={gi} seg={0.4} /></g>
      </g>
    </g>
  );
};

/** altın kalp: anatomik kalp biçiminde, atışlarda büyür; parlaklık çeneyi alttan aydınlatır */
export const KalpW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.kalpW || !aralik(p.kalpVar, tg)) return null;
  const [X, Y, Z, gl] = kfS(p.kalpW, tg, [0, 1, 0, 0]);
  if (yanD(X, Z, Y) < 0.3) return null;
  const [x, y] = yanP(X, Y, Z);
  const k = pxm(X, Y, Z) * 0.0011;        // kalp ~11 cm (yerel 100 birim)
  let atis = 0;
  for (const ta of (p.kalpAtis ?? []) as number[]) if (tg >= ta && tg < ta + 0.5) atis = Math.max(atis, Math.sin(((tg - ta) / 0.5) * Math.PI));
  const sc = 1 + 0.14 * atis;
  return (
    <g>
      <g style={{ mixBlendMode: "screen" }} opacity={gl * (0.55 + 0.45 * atis)}>
        <defs><radialGradient id="klpG"><stop offset="0" stopColor="#ffd060" stopOpacity={0.85} /><stop offset="0.5" stopColor="#ffb030" stopOpacity={0.3} /><stop offset="1" stopColor="#ffb030" stopOpacity={0} /></radialGradient></defs>
        <circle cx={x} cy={y - 30 * k} r={260 * k} fill="url(#klpG)" />
      </g>
      <g transform={`translate(${x} ${y}) scale(${k * sc})`}>
        <path d="M -10 -46 C -40 -52 -52 -20 -46 6 C -40 34 -14 52 4 58 C 30 44 50 16 46 -12 C 42 -40 18 -50 6 -44 Z" fill="#d8a838" stroke="#5a3a08" strokeWidth={3} />
        <path d="M -12 -46 C -14 -60 -6 -70 4 -68 L 6 -48 Z M 8 -46 C 12 -62 24 -66 30 -58 L 20 -42 Z" fill="#c89428" stroke="#5a3a08" strokeWidth={2.5} />
        <path d="M -30 -10 C -20 10 -2 22 18 30" stroke="#8a6214" strokeWidth={3} fill="none" />
        <path d="M 10 -30 C 20 -16 28 0 30 18" stroke="#8a6214" strokeWidth={2.5} fill="none" />
        <ellipse cx={-22} cy={-22} rx={9} ry={14} fill="#fff4c0" opacity={0.75} transform="rotate(-20 -22 -22)" />
      </g>
    </g>
  );
};

/** para çantası: Ece'nin önüne bırakılır; aralık, bantta 50.000 okunur */
/** B10 P4: elde taşınan çantanın konumu (derinlik sıralaması için); yerdeyse null */
export const cantaTasinan = (p: Prm, tg: number): { X: number; Z: number } | null => {
  if (!p.canta || tg < p.canta[0][0]) return null;
  const [X, Z, , Yel = -1] = kfS(p.canta, tg, [0, 0, 1, -1]);
  return Yel >= 0.05 ? { X, Z } : null;
};
export const CantaW: React.FC<{ p: Prm; tg: number; katman?: "zemin" | "liste" }> = ({ p, tg, katman = "zemin" }) => {
  if (!p.canta || tg < p.canta[0][0]) return null;
  if (p.cantaElde && (p.cantaElde as number[][]).some(([a, b]) => tg >= a && tg < b)) return null;   // elde (rig eşyası) taşınırken
  if ((katman === "zemin") === !!cantaTasinan(p, tg)) return null;
  const [X, Z, d, Yel = -1] = kfS(p.canta, tg, [0, 0, 1, -1]);
  const Y = Yel >= 0 ? Yel : 0.55 * (1 - d) * (1 - d);     // B10 P4: 4. değer verilirse elde taşınan yükseklik
  if (yanD(X, Z, Y) < 0.3) return null;
  const [x, y] = yanP(X, Y, Z);
  const k = pxm(X, Y, Z) * 0.001 * 0.8;   // B10 P4: %80 (elde taşınan rig eşyasıyla aynı boy)   // yerel 1000 = 1 m
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx={0} cy={0} rx={300} ry={50} fill="#000" opacity={0.4} />
      <path d="M -260 0 L -240 -230 Q 0 -270 240 -230 L 260 0 Z" fill="#2a2420" stroke="#0a0806" strokeWidth={8} />
      <path d="M -200 -232 Q -196 -345 0 -345 Q 196 -345 200 -232" stroke="#0a0806" strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M -200 -232 Q -196 -345 0 -345 Q 196 -345 200 -232" stroke="#2e2822" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M -150 -236 Q 0 -280 150 -236 L 120 -200 Q 0 -230 -120 -200 Z" fill="#0a0806" />
      {/* aralıktan görünen deste */}
      {[-90, -30, 30, 90].map((dx, i) => <rect key={i} x={dx - 26} y={-262} width={52} height={40} fill="#3a9058" stroke="#1a4a2a" strokeWidth={4} />)}
      <rect x={-110} y={-246} width={220} height={26} fill="#e8e0c0" stroke="#5a5040" strokeWidth={3} />
      <text x={0} y={-226} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={24} fill="#1a1a1a">50.000</text>
      <path d="M -240 -120 Q 0 -150 240 -120" stroke="#4a3e36" strokeWidth={6} fill="none" />
    </g>
  );
};

/** yerde yatan beden (kan yok; omuzdan yukarısı karanlık gradyanda / tezgâh kenarında) */
/** B10 P3: taşınan cesedin merkezi (derinlik sıralaması için); taşınmıyorsa null */
export const cesetTasinan = (p: Prm, tg: number): { X: number; Z: number } | null => {
  if (!p.cesetYol || tg < p.cesetYol[0][0]) return null;
  const [X, Z, Y, aci, gor] = kfS(p.cesetYol, tg, [0, 0, 0, 0, 1]);
  if (Y < 0.02 || gor < 0.02) return null;
  const a = (aci * Math.PI) / 180;
  return { X: X + 0.7 * Math.cos(a), Z: Z + 0.7 * Math.sin(a) };
};
export const CesetW: React.FC<{ p: Prm; tg: number; katman?: "zemin" | "liste" }> = ({ p, tg, katman = "zemin" }) => {
  const tas = cesetTasinan(p, tg);
  if ((katman === "zemin") === !!tas) return null;
  const c = p.ceset as Prm | undefined;
  if (!c || tg < c.t0) return null;
  let { X, Z, aci = 0 } = c;
  let Y0 = 0, gor = 1;
  // B10 P3: cüceler taşır: cesetYol [[t, X, Z, yükseklik, açı, görünürlük]]
  if (p.cesetYol && tg >= p.cesetYol[0][0]) { [X, Z, Y0, aci, gor] = kfS(p.cesetYol, tg, [X, Z, 0, aci, 1]); }
  if (gor < 0.02) return null;
  const a = (aci * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  // B10 P3: HACİMLİ ceset: yuvarlak uçlu silindirler (gövde, bacaklar, kollar), derinliğe göre sıralı; u beden ekseni, v yan, y yukarı
  const Wd = (u: number, v: number, y: number): [number, number, number] => [X + u * ca - v * sa, y + Y0, Z + u * sa + v * ca];
  const tasiniyor = Y0 > 0.02;
  const pxmW = (q: [number, number, number]) => pxm(q[0], q[1], q[2]);   // mesafeye göre (tepeden bakışta dikey ölçü kısalıp bacakları çubuk yapıyordu)
  type Sil = { a: [number, number, number]; b: [number, number, number]; r: number; f: string; k: string };
  const S: Sil[] = [
    { a: Wd(0.7, -0.1, 0.08), b: Wd(1.4, -0.11, 0.07), r: 0.075, f: "#3a5682", k: "#22324e" },       // bacaklar (kot)
    { a: Wd(0.7, 0.1, 0.08), b: Wd(1.36, 0.12, 0.07), r: 0.075, f: "#38527c", k: "#22324e" },
    { a: Wd(1.42, -0.11, 0.06), b: Wd(1.52, -0.11, 0.08), r: 0.06, f: "#e8e8e8", k: "#a8a8a8" },     // ayakkabılar
    { a: Wd(1.38, 0.12, 0.06), b: Wd(1.48, 0.12, 0.08), r: 0.06, f: "#e8e8e8", k: "#a8a8a8" },
    { a: Wd(0.08, 0, 0.11), b: Wd(0.62, 0, 0.1), r: 0.17, f: "#34466a", k: "#1e2840" },              // gövde (lacivert gömlek)
    { a: Wd(-0.03, 0, 0.12), b: Wd(0.03, 0, 0.12), r: 0.055, f: "#4a0a10", k: "#22040a" },            // boyun kütüğü
  ];
  if (tasiniyor) {   // kollar aşağı sarkar, eller ucunda
    S.push({ a: Wd(0.1, -0.22, 0.12), b: Wd(0.14, -0.27, -0.38), r: 0.05, f: "#2c3a5a", k: "#1a2238" });
    S.push({ a: Wd(0.1, 0.22, 0.12), b: Wd(0.16, 0.27, -0.36), r: 0.05, f: "#2c3a5a", k: "#1a2238" });
    S.push({ a: Wd(0.14, -0.27, -0.4), b: Wd(0.15, -0.27, -0.5), r: 0.045, f: "#d8b898", k: "#a88868" });
    S.push({ a: Wd(0.16, 0.27, -0.38), b: Wd(0.17, 0.27, -0.48), r: 0.045, f: "#d8b898", k: "#a88868" });
  } else {           // yerde: bir kol yana açılmış
    S.push({ a: Wd(0.1, 0.2, 0.06), b: Wd(0.45, 0.5, 0.05), r: 0.05, f: "#2c3a5a", k: "#1a2238" });
    S.push({ a: Wd(0.45, 0.5, 0.05), b: Wd(0.55, 0.62, 0.04), r: 0.045, f: "#d8b898", k: "#a88868" });
    S.push({ a: Wd(0.12, -0.2, 0.06), b: Wd(0.5, -0.26, 0.05), r: 0.05, f: "#2c3a5a", k: "#1a2238" });
  }
  const sirali = S.map((q) => { const m: [number, number, number] = [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, (q.a[2] + q.b[2]) / 2]; return { ...q, z: yanD(m[0], m[2], m[1]), m }; })
    .sort((p1, p2) => p2.z - p1.z);
  const golge = tasiniyor ? null : `M ${[Wd(-0.05, -0.28, 0.004), Wd(1.6, -0.28, 0.004), Wd(1.6, 0.36, 0.004), Wd(-0.05, 0.36, 0.004)].map((q) => { const r = yanP(q[0], q[1] - Y0, q[2]); return `${r[0].toFixed(1)} ${r[1].toFixed(1)}`; }).join(" L ")} Z`;
  return (
    <g opacity={gor}>
      {golge ? <path d={golge} fill="#000" opacity={0.28} /> : null}
      {sirali.map((q, i) => {
        const [ax, ay] = yanP(...q.a), [bx, by] = yanP(...q.b);
        const w = Math.max(2, 2 * q.r * pxmW(q.m));
        const d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`;
        return (
          <g key={i}>
            <path d={d} stroke="#0a0c10" strokeWidth={w + 5} strokeLinecap="round" fill="none" />
            <path d={d} stroke={q.f} strokeWidth={w} strokeLinecap="round" fill="none" />
            <path d={d} stroke={q.k} strokeWidth={w * 0.35} strokeLinecap="round" fill="none" opacity={0.55} transform={`translate(0 ${(w * 0.25).toFixed(1)})`} />
          </g>
        );
      })}
    </g>
  );
};

/** B10 P4: deste para (dünya nesnesi) [[t, X, Y, Z, görünür]] */
export const DesteW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.deste || tg < p.deste[0][0]) return null;
  const [X, Y, Z, g] = kfS(p.deste, tg, [0, 0, 0, 0]);
  if (g < 0.05 || yanD(X, Z, Y) < 0.3) return null;
  const [x, y] = yanP(X, Y, Z);
  const k = pxm(X, Y, Z) * 0.001;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={g}>
      <rect x={-80} y={-40} width={160} height={70} rx={6} fill="#3a9058" stroke="#0e2a16" strokeWidth={8} />
      <rect x={-80} y={-14} width={160} height={18} fill="#e8e0c0" stroke="#0e2a16" strokeWidth={4} />
      <path d="M -70 -30 L 70 -30" stroke="#6ac088" strokeWidth={6} />
    </g>
  );
};

/** tavan dalgası: Elif'in geçtiği yerde tavan su yüzeyi gibi halkalanır [[t0, X, Z]] */
export const TavanDalga: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.tavanDalga ?? []) as number[][]).map(([t0, X, Z], i) => {
      if (tg < t0 || tg > t0 + 2.4) return null;
      return [0, 1, 2].map((j) => {
        const u = (tg - t0 - j * 0.3) / 2.0;
        if (u < 0 || u > 1) return null;
        const r = 0.1 + 0.9 * u, n = 24;
        const pts = new Array(n).fill(0).map((_, q) => yanP(X + Math.cos((q / n) * Math.PI * 2) * r, 2.995, Z + Math.sin((q / n) * Math.PI * 2) * r));
        return <path key={`${i}${j}`} d={`M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")} Z`} stroke="#c8d4e8" strokeWidth={3} fill="none" opacity={0.55 * (1 - u)} />;
      });
    })}
  </g>
);
/** tek beyaz saç teli (Ece'nin omzuna süzülür) [[t0, X, Y, Z, düşüş_m]] */
export const SacTeli: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.sacTeli ?? []) as number[][]).map(([t0, X, Y, Z, dus], i) => {
      if (tg < t0) return null;
      const u = Math.min(1, (tg - t0) / 1.4);
      const Yy = Y - dus * (1 - (1 - u) * (1 - u));
      const [x, y] = yanP(X + 0.03 * Math.sin((tg - t0) * 4) * (1 - u), Yy, Z);
      const k = pxm(X, Yy, Z);
      const L = 0.22 * k;
      return <path key={i} d={`M ${x} ${y} q ${L * 0.3} ${L * 0.25 * Math.sin(tg * 3)} ${L * 0.5} ${L * 0.5} t ${L * 0.4} ${L * 0.3}`} stroke="#f2f4f6" strokeWidth={Math.max(3, k * 0.005)} fill="none" opacity={0.95} />;
    })}
  </g>
);
/** sallanan lamba: ışık havuzu sarkaç gibi sağa sola süpürür (ekran üstü katman) */
export const LambaSal: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.lambaSal) return null;
  const [amp, per] = kfS(p.lambaSal, tg, [0, 2.2]);
  if (amp < 0.01) return null;
  const x = 540 + amp * 520 * Math.sin((tg * 2 * Math.PI) / per);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <radialGradient id="lmbS" gradientUnits="userSpaceOnUse" cx={x} cy={500} r={1100}><stop offset="0" stopColor="#ffffff" stopOpacity={0} /><stop offset="0.45" stopColor="#000" stopOpacity={0.15 * amp} /><stop offset="1" stopColor="#000" stopOpacity={0.75 * amp} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#lmbS)" />
    </svg>
  );
};

/* ------------------------------------------------------------------ görünüm "mertEl": yerde Mert'in eli, bileğinde çatlak camlı saat hâlâ tıkırdar */
export const MertElYakin: React.FC<{ tg: number; t0: number }> = ({ tg, t0 }) => {
  const s = tg - t0;
  // saniye ibresi: atar, sonda takılır (aynı yerde titrer)
  const tik = Math.min(Math.floor(s), 2);
  const tak = s > 2.2 ? Math.sin(s * 40) * 1.5 : 0;
  const ibre = (-60 + tik * 6 + tak) * Math.PI / 180;
  const ten = "#cfae90", tenK = "#a8886a";
  const SX = 600, SY = 1060;
  return (
    <g>
      <defs>
        <radialGradient id="meI" gradientUnits="userSpaceOnUse" cx={560} cy={980} r={900}><stop offset="0" stopColor="#c4cede" /><stop offset="0.6" stopColor="#6a7484" /><stop offset="1" stopColor="#1c2028" /></radialGradient>
        <filter id="meB"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#meI)" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M -600 ${600 + i * 420} L 1680 ${520 + i * 440}`} stroke="#2a303a" strokeWidth={5} opacity={0.6} />)}
      {/* tezgâh tekme sacının kenarı (üst, karanlık) */}
      <rect x={-600} y={-400} width={2280} height={560} fill="#0a0b10" opacity={0.9} filter="url(#meB)" />
      {/* kol (kadraj üst-solundan uzanır, tişört kolu) */}
      <path d="M -300 160 L 330 900 L 440 820 L -180 60 Z" fill="#1f2a3c" stroke={O} strokeWidth={8} />
      <path d="M 300 880 L 560 1120 L 650 1020 L 410 800 Z" fill={ten} stroke={O} strokeWidth={8} />
      {/* el: avuç yukarı, parmaklar yarı kıvrık (kıpırtısız) */}
      <path d="M 560 1120 Q 600 1230 700 1250 Q 800 1250 830 1160 Q 840 1080 760 1030 L 650 1020 Z" fill={ten} stroke={O} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${720 + i * 26} ${1060 + i * 30} q ${70 - i * 6} ${-10 + i * 8} ${90 - i * 10} ${40 + i * 8}`} stroke={O} strokeWidth={34} fill="none" strokeLinecap="round" />)}
      {[0, 1, 2, 3].map((i) => <path key={`b${i}`} d={`M ${720 + i * 26} ${1060 + i * 30} q ${70 - i * 6} ${-10 + i * 8} ${90 - i * 10} ${40 + i * 8}`} stroke={ten} strokeWidth={24} fill="none" strokeLinecap="round" />)}
      <path d="M 600 1150 Q 680 1190 760 1170" stroke={tenK} strokeWidth={6} fill="none" opacity={0.6} />
      {/* saat */}
      <g transform={`translate(${SX - 120} ${SY - 150}) rotate(42)`}>
        <rect x={-30} y={-140} width={60} height={280} rx={10} fill="#2a2a2e" stroke="#0a0a0c" strokeWidth={6} />
        <circle r={78} fill="#c8ccd2" stroke="#0a0a0c" strokeWidth={8} />
        <circle r={64} fill="#eef0f2" />
        {new Array(12).fill(0).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M ${Math.cos(a) * 54} ${Math.sin(a) * 54} L ${Math.cos(a) * 62} ${Math.sin(a) * 62}`} stroke="#2a2a2e" strokeWidth={i % 3 ? 3 : 6} />; })}
        <path d={`M 0 0 L ${Math.cos(-1.2) * 32} ${Math.sin(-1.2) * 32}`} stroke="#1a1a1c" strokeWidth={7} strokeLinecap="round" />
        <path d={`M 0 0 L ${Math.cos(-0.4) * 46} ${Math.sin(-0.4) * 46}`} stroke="#1a1a1c" strokeWidth={5} strokeLinecap="round" />
        <path d={`M 0 0 L ${Math.cos(ibre) * 56} ${Math.sin(ibre) * 56}`} stroke="#c81e2a" strokeWidth={2.5} strokeLinecap="round" />
        <circle r={5} fill="#1a1a1c" />
        {/* çatlak cam */}
        <path d="M -20 -60 L -6 -14 L 30 -4 L 58 20 M -6 -14 L -40 20 L -50 46 M 30 -4 L 22 40 M -6 -14 L 10 -58" stroke="#ffffff" strokeWidth={2.4} fill="none" opacity={0.85} />
        <path d="M -60 -30 Q -20 -70 30 -60" stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.35} />
      </g>
      {/* soğuk tepe ışığı */}
      <rect x={-600} y={-400} width={2280} height={2720} fill="#5a70b8" opacity={0.08} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};
