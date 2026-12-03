/* =====================================================================================
 * 7/24 B13 P5 "Kapatıyorum": yan dünyasına (market724yan) kepenk ve gece müşterileri eşyaları.
 *  Kat planı: GİRİŞ doğu duvarında (X 5.4, Z -2.7..-1.1). Kepenk camın İÇ tarafında (X 5.33), raylı, üstte motor kutusu.
 *  Kepenk düğmesi kapının güneyinde (Z -2.95, Y 1.3). Kapının kuzeyinde: iki kat gazoz kasası (X 5.0..5.38, Z -0.82..-0.4),
 *  üstünde duvarda çerçeveli sözleşme (Z -0.66..-0.26, Y 1.18..1.72), çivide AÇIK/KAPALI tabelası (Z -0.86).
 *  Parametreler (p.p5 = 1 iken):
 *   kepenk [[t, altY_m, sarsinti]]  (altY 2.3 = açık), dugme [[t, 0|1]] (aşağı düğmesi basılı),
 *   tabela [[t, a]] (0 KAPALI, 1 AÇIK; arası dönüş), tabelaSal [[t, derece]], cerceve [[t, titreme]],
 *   esya [{t0, t1?, tur: sakiz|altin|deste|kulce|cips, X, Z, r?}] tezgâh üstü, kasa [[t, tutar]] (kasa ekranı),
 *   poset [[t, X, Z, görünür]] (cüce sürükler), kasaSatir [[t, "yazı"]], parmak [[t, 0..1]] (yakın planda porselen parmak)
 *  Yakın planlar (görünüm): "p5soz" (okunur sözleşme), "p5kasa" (kasa ekranı, büyüyen tutar).
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { yanD, yanP } from "../sets/market724yan";

type Prm = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type V3 = [number, number, number];
const kf = (k: number[][] | undefined, t: number, d: number[]): number[] => {
  if (!k || !k.length) return d;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const a = k[i - 1], b = k[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      const e = u * u * (3 - 2 * u);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * e);
    }
  }
  return k[k.length - 1].slice(1);
};
/** doğrusal (motorlu kepenk sabit hızla iner/çıkar) */
const kfL = (k: number[][] | undefined, t: number, d: number): number => {
  if (!k || !k.length) return d;
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * ((t - a[0]) / Math.max(1e-6, b[0] - a[0])); }
  return k[k.length - 1][1];
};
const bas = <T,>(k: [number, T][] | undefined, t: number, d: T): T => { let v = d; for (const r of k ?? []) if (r[0] <= t) v = r[1]; return v; };
const P = (v: V3) => yanP(v[0], v[1], v[2]);
const poly = (pts: V3[]) => `M ${pts.map((v) => { const [x, y] = P(v); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" L ")} Z`;
const gor = (pts: V3[]) => pts.every((v) => yanD(v[0], v[2], v[1]) > 0.25);
const pxm = (X: number, Y: number, Z: number) => Math.abs(yanP(X, Y + 0.5, Z)[1] - yanP(X, Y - 0.5, Z)[1]);
/** X sabit düzlemde (doğu duvarı) yazı matrisi: yatay eksen -Z (batıdan bakınca sağa), dikey -Y */
const xM = (X: number, Y: number, Z: number, ol: number) => {
  const o = yanP(X, Y, Z), ex = yanP(X, Y, Z - 0.01), ey = yanP(X, Y - 0.01, Z);
  return `matrix(${((ex[0] - o[0]) * 100 * ol).toFixed(4)} ${((ex[1] - o[1]) * 100 * ol).toFixed(4)} ${((ey[0] - o[0]) * 100 * ol).toFixed(4)} ${((ey[1] - o[1]) * 100 * ol).toFixed(4)} ${o[0].toFixed(1)} ${o[1].toFixed(1)})`;
};
const XK = 5.33, ZA = -2.84, ZB = -0.96, YT = 2.32;
const O = "#141418";

export const tlYaz = (v: number) => {
  const n = Math.max(0, Math.round(v));
  return `₺ ${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")},00`;
};

/** doğu duvarı: düğme, kasalar, çerçeve, tabela, kepenk (camın iç tarafı) + kapı önü sokak ışığı yaması */
export const P5Duvar: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const [alt0, sars] = kf(p.kepenk, tg, [2.3, 0]);
  const alt = Math.max(0, Math.min(2.3, alt0));
  const sx = sars * 7 * (random(`kpx${f}`) - 0.5), sy = sars * 5 * (random(`kpy${f}`) - 0.5);
  const acik = alt / 2.3;
  const bas1 = kf(p.dugme, tg, [0])[0];
  const yok = !!p.kepenkYok;   // v3: kepenk DIŞ cephede (Market724DisBG); içeride kepenk/düğme çizilmez
  // tabela
  const ta = kf(p.tabela, tg, [0])[0];
  const sal = kf(p.tabelaSal, tg, [0])[0];
  const wf = Math.max(0.06, Math.abs(Math.cos(Math.PI * ta)));
  const icYaz = ta > 0.5 ? "KAPALI" : "AÇIK";   // dışa bakan yüzün tersi (içeriden arka yüz)
  const cer = kf(p.cerceve, tg, [0])[0];
  const cdx = cer * 4 * Math.sin(tg * 70), cdy = cer * 2 * Math.cos(tg * 55);
  // tabela: giriş camının sağ kanadında (kanatla kayar); "AÇIK/KAPALI" iki yüzlü: dışa bakan yüz sokak içindir, içeriden ARKA yüz görünür
  const zc = -1.24 + 0.768 * Math.max(0, Math.min(1, kf(p.kapi, tg, [0])[0]));
  const ivi: V3 = [5.36, 1.55, zc];
  const [nx, ny] = P(ivi);
  const sZ = 0.13 * wf, sY0 = 1.2, sY1 = 1.39;
  const tabPts: V3[] = [[5.36, sY1, zc + sZ], [5.36, sY1, zc - sZ], [5.36, sY0, zc - sZ], [5.36, sY0, zc + sZ]];
  const kasa = (y0: number): React.ReactNode => (
    <g>
      <path d={poly([[5.0, y0, -0.96], [5.0, y0, -0.54], [5.0, y0 + 0.29, -0.54], [5.0, y0 + 0.29, -0.96]])} fill="#b42a24" stroke="#5a1210" strokeWidth={2.5} />
      <path d={poly([[5.0, y0, -0.96], [5.38, y0, -0.96], [5.38, y0 + 0.29, -0.96], [5.0, y0 + 0.29, -0.96]])} fill="#8e1e1a" stroke="#5a1210" strokeWidth={2.5} />
      {[0, 1, 2].map((i) => <path key={i} d={poly([[4.998, y0 + 0.07, -0.92 + i * 0.13], [4.998, y0 + 0.07, -0.83 + i * 0.13], [4.998, y0 + 0.2, -0.83 + i * 0.13], [4.998, y0 + 0.2, -0.92 + i * 0.13]])} fill="#5a1210" opacity={0.75} />)}
      <path d={poly([[5.0, y0 + 0.29, -0.96], [5.38, y0 + 0.29, -0.96], [5.38, y0 + 0.29, -0.54], [5.0, y0 + 0.29, -0.54]])} fill="#d0403a" stroke="#5a1210" strokeWidth={2} />
    </g>
  );
  const ceritler: React.ReactNode[] = [];
  for (let y = alt + 0.07, i = 0; y < YT; y += 0.075, i++) {
    const y1 = Math.min(YT, y + 0.075);
    ceritler.push(<path key={i} d={poly([[XK, y, ZA], [XK, y, ZB], [XK, y1, ZB], [XK, y1, ZA]])} fill={i % 2 ? "#a3a9b0" : "#b4bac0"} stroke="#5e646c" strokeWidth={1.6} />);
  }
  const k1 = [[5.38, 0.002, -2.62], [5.38, 0.002, -1.18], [5.38 - 1.4 * acik, 0.002, -1.0], [5.38 - 1.4 * acik, 0.002, -2.8]] as V3[];
  return (
    <g>
      {/* kapı önüne düşen sodyum sokak ışığı: kepenk indikçe kısalır */}
      {acik > 0.02 && gor(k1) ? <path d={poly(k1)} fill="#ff9a40" opacity={0.16 * acik} /> : null}
      {/* kepenk düğmesi (kapının güneyi) */}
      {!yok && gor([[5.395, 1.2, -3.02]]) ? (() => {
        const pl: V3[] = [[5.395, 1.44, -3.0], [5.395, 1.44, -2.9], [5.395, 1.2, -2.9], [5.395, 1.2, -3.0]];
        const [ux, uy] = P([5.392, 1.37, -2.95]), [dx, dy] = P([5.392, 1.27, -2.95]);
        const r = pxm(5.39, 1.3, -2.95) * 0.022;
        return (
          <g>
            <path d={poly(pl)} fill="#e4e4de" stroke="#4a4a4a" strokeWidth={2} />
            <circle cx={ux} cy={uy} r={r} fill="#2f9a4a" stroke={O} strokeWidth={1.5} />
            <circle cx={dx} cy={dy} r={r * (bas1 > 0.5 ? 0.85 : 1)} fill={bas1 > 0.5 ? "#ff4a3a" : "#b8261c"} stroke={O} strokeWidth={1.5} />
            {bas1 > 0.5 ? <circle cx={dx} cy={dy} r={r * 2.2} fill="#ff5040" opacity={0.25} /> : null}
          </g>
        );
      })() : null}
      {/* gazoz kasaları + çerçeveli sözleşme + tabela (kapının kuzeyi) */}
      {gor([[5.0, 0, -0.96], [5.0, 0.6, -0.54]]) ? <g>{kasa(0)}{kasa(0.3)}</g> : null}
      {gor([[5.395, 1.18, -0.66]]) ? (
        <g transform={`translate(${cdx.toFixed(1)} ${cdy.toFixed(1)})`}>
          <path d={poly([[5.395, 1.72, -0.25], [5.395, 1.72, -0.67], [5.395, 1.17, -0.67], [5.395, 1.17, -0.25]])} fill="#000" opacity={0.25} transform="translate(4 6)" />
          <path d={poly([[5.395, 1.72, -0.25], [5.395, 1.72, -0.67], [5.395, 1.17, -0.67], [5.395, 1.17, -0.25]])} fill="#6a4428" stroke="#2a1608" strokeWidth={2.5} />
          <path d={poly([[5.392, 1.68, -0.29], [5.392, 1.68, -0.63], [5.392, 1.21, -0.63], [5.392, 1.21, -0.29]])} fill="#f1ead4" />
          <text transform={xM(5.39, 1.63, -0.46, 0.0016)} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36} fill="#3a2a1a">SÖZLEŞME</text>
          {[1.56, 1.5, 1.44, 1.38, 1.32].map((y, i) => <path key={i} d={poly([[5.39, y, -0.33], [5.39, y, -0.59 + (i % 2) * 0.05], [5.39, y - 0.012, -0.59 + (i % 2) * 0.05], [5.39, y - 0.012, -0.33]])} fill={i === 3 ? "#5a2a1a" : "#9a9080"} />)}
          {(() => { const [cx, cy] = P([5.39, 1.26, -0.36]); return <circle cx={cx} cy={cy} r={pxm(5.39, 1.26, -0.36) * 0.022} fill="#a82218" />; })()}
          <path d={poly([[5.389, 1.68, -0.5], [5.389, 1.68, -0.56], [5.389, 1.21, -0.36], [5.389, 1.21, -0.3]])} fill="#ffffff" opacity={0.18} />
        </g>
      ) : null}
      {gor(tabPts) ? (
        <g transform={`rotate(${sal.toFixed(2)} ${nx.toFixed(1)} ${ny.toFixed(1)})`}>
          <path d={`M ${nx} ${ny} L ${P(tabPts[0])[0]} ${P(tabPts[0])[1]} M ${nx} ${ny} L ${P(tabPts[1])[0]} ${P(tabPts[1])[1]}`} stroke="#3a3028" strokeWidth={2} />
          <path d={poly(tabPts)} fill="#f6f4ee" stroke="#2a2a2a" strokeWidth={2.5} />
          {wf > 0.35 ? <text transform={xM(5.358, 1.265, zc, 0.0011 * 1)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={52 * wf} fill={icYaz === "AÇIK" ? "#1e9a3c" : "#c81e1e"}>{icYaz}</text> : null}
        </g>
      ) : null}
      <circle cx={nx} cy={ny} r={3} fill="#8a8a8a" />
      {/* kepenk: raylar, motor kutusu, çıtalar, alt demir + kol */}
      {yok ? null : <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)})`}>
        {[ZA - 0.05, ZB].map((z, i) => <path key={i} d={poly([[XK, 0, z], [XK, 0, z + 0.05], [XK, YT, z + 0.05], [XK, YT, z]])} fill="#6e747c" stroke="#3a3e44" strokeWidth={1.5} />)}
        {ceritler}
        {alt < YT - 0.02 ? <path d={poly([[XK - 0.01, alt, ZA], [XK - 0.01, alt, ZB], [XK - 0.01, alt + 0.075, ZB], [XK - 0.01, alt + 0.075, ZA]])} fill="#50565e" stroke="#26292e" strokeWidth={2} /> : null}
        {(() => {
          const a = P([XK - 0.06, alt + 0.035, -1.99]), b = P([XK - 0.06, alt + 0.035, -1.81]), a0 = P([XK - 0.01, alt + 0.035, -1.99]), b0 = P([XK - 0.01, alt + 0.035, -1.81]);
          return <path d={`M ${a0[0]} ${a0[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b0[0]} ${b0[1]}`} stroke="#2a2d32" strokeWidth={Math.max(3, pxm(XK, alt, -1.9) * 0.02)} fill="none" strokeLinejoin="round" />;
        })()}
        <path d={poly([[XK - 0.04, YT, ZA - 0.08], [XK - 0.04, YT, ZB + 0.08], [XK - 0.04, YT + 0.2, ZB + 0.08], [XK - 0.04, YT + 0.2, ZA - 0.08]])} fill="#8a9098" stroke="#3a3e44" strokeWidth={2} />
        <path d={poly([[XK - 0.04, YT, ZA - 0.08], [XK - 0.04, YT, ZB + 0.08], [XK + 0.05, YT, ZB + 0.08], [XK + 0.05, YT, ZA - 0.08]])} fill="#4a4e54" />
      </g>}
    </g>
  );
};

/** tezgâh üstü: gece müşterilerinin bıraktıkları + müşteri ekranı */
export const P5Tezgah: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const L = (p.esya ?? []) as { t0: number; t1?: number; tur: string; X: number; Z: number; r?: number }[];
  const out: React.ReactNode[] = [];
  L.forEach((e, i) => {
    if (tg < e.t0 || tg >= (e.t1 ?? 1e9) || yanD(e.X, e.Z, 0.95) < 0.3) return;
    const [x, y] = yanP(e.X, 0.95, e.Z);
    const s = pxm(e.X, 0.95, e.Z);       // px / m
    const r = e.r ?? 0;
    const g = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})`;
    if (e.tur === "altin") out.push(
      <g key={i} transform={g}><ellipse cx={0} cy={0} rx={s * 0.014} ry={s * 0.006} fill="#e8b830" stroke="#7a5a10" strokeWidth={1} /><ellipse cx={-s * 0.004} cy={-s * 0.002} rx={s * 0.005} ry={s * 0.002} fill="#fff6c0" opacity={0.6 + 0.4 * Math.sin(tg * 6)} /></g>);
    else if (e.tur === "sakiz") out.push(
      <g key={i} transform={g}><rect x={-s * 0.035} y={-s * 0.018} width={s * 0.07} height={s * 0.018} fill="#f080b0" stroke="#7a2a50" strokeWidth={1} /><rect x={-s * 0.035} y={-s * 0.024} width={s * 0.07} height={s * 0.006} fill="#ffd0e4" /></g>);
    else if (e.tur === "deste") out.push(
      <g key={i} transform={g}>{[0, 1].map((k) => <rect key={k} x={-s * 0.08} y={-s * (0.02 + k * 0.016)} width={s * 0.16} height={s * 0.02} fill={k ? "#b58ac8" : "#9a70b0"} stroke="#4a2a5a" strokeWidth={1} />)}<rect x={-s * 0.018} y={-s * 0.038} width={s * 0.036} height={s * 0.038} fill="#efe6c8" /></g>);
    else if (e.tur === "kulce") out.push(
      <g key={i} transform={g}><path d={`M ${-s * 0.035} 0 L ${s * 0.035} 0 L ${s * 0.026} ${-s * 0.02} L ${-s * 0.026} ${-s * 0.02} Z`} fill="#f0c040" stroke="#7a5a10" strokeWidth={1} /><path d={`M ${-s * 0.026} ${-s * 0.02} L ${s * 0.026} ${-s * 0.02} L ${s * 0.02} ${-s * 0.028} L ${-s * 0.02} ${-s * 0.028} Z`} fill="#fff0a0" /></g>);
    else if (e.tur === "cips") out.push(
      <g key={i} transform={g}>{new Array(16).fill(0).map((_, k) => { const c = ["#d8402e", "#e8a628", "#2f6fd0", "#2f9e5a"][k % 4]; const bx = ((k * 37) % 9 - 4) * s * 0.045, by = -Math.floor(k / 5) * s * 0.07 - ((k * 13) % 3) * s * 0.01; return <g key={k} transform={`translate(${bx} ${by}) rotate(${((k * 23) % 30) - 15})`}><path d={`M ${-s * 0.06} 0 L ${s * 0.06} 0 L ${s * 0.055} ${-s * 0.13} L ${-s * 0.055} ${-s * 0.13} Z`} fill={c} stroke={O} strokeWidth={1.2} /><ellipse cx={0} cy={-s * 0.07} rx={s * 0.025} ry={s * 0.02} fill="#ffe080" /></g>; })}</g>);
  });
  // müşteri ekranı (tezgâhın sağ ucunda, batıya bakar)
  if (p.kasa && yanD(1.2, 0.3, 1.1) > 0.3) {
    const tut = kfL(p.kasa, tg, 0);
    const pl: V3[] = [[1.18, 1.22, 0.42], [1.18, 1.22, 0.18], [1.18, 1.08, 0.18], [1.18, 1.08, 0.42]];
    const [ax, ay] = P([1.18, 0.95, 0.3]), [bx, by] = P([1.18, 1.08, 0.3]);
    out.push(
      <g key="ekran">
        <path d={`M ${ax} ${ay} L ${bx} ${by}`} stroke="#2a2a2e" strokeWidth={Math.max(2, pxm(1.18, 1, 0.3) * 0.02)} />
        <path d={poly(pl)} fill="#0c1410" stroke="#2a2a2e" strokeWidth={3} />
        <text transform={xM(1.175, 1.13, 0.3, 0.0011)} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={34} fill="#6affc8">{tlYaz(tut)}</text>
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** yerdeki dünya nesneleri (derinlik sırasına girer): cücenin sürüklediği cips poşeti */
export const p5Dugumler = (p: Prm, tg: number): { n: React.ReactNode; X: number; Z: number }[] => {
  if (!p.poset || !p.poset.length || tg < p.poset[0][0]) return [];
  const [X, Z, v] = kf(p.poset, tg, [0, 0, 0]);
  if (v < 0.5 || yanD(X, Z, 0.3) < 0.4) return [];
  const [x, y] = yanP(X, 0, Z);
  const s = pxm(X, 0.3, Z);
  const sal = Math.sin(tg * 9) * 3;
  return [{
    X, Z, n: (
      <svg key="poset" viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none" }}>
        <g transform={`translate(${x} ${y}) rotate(${sal})`}>
          <ellipse cx={0} cy={0} rx={s * 0.3} ry={s * 0.06} fill="#000" opacity={0.3} />
          {new Array(14).fill(0).map((_, k) => <rect key={k} x={-s * 0.24 + ((k * 37) % 5) * s * 0.1} y={-s * (0.12 + Math.floor(k / 5) * 0.14)} width={s * 0.1} height={s * 0.13} rx={3} fill={["#d8402e", "#e8a628", "#2f6fd0", "#2f9e5a"][k % 4]} stroke={O} strokeWidth={1} transform={`rotate(${((k * 29) % 40) - 20} ${-s * 0.2 + ((k * 37) % 5) * s * 0.1} ${-s * 0.1})`} />)}
          <path d={`M ${-s * 0.3} 0 Q ${-s * 0.34} ${-s * 0.4} ${-s * 0.06} ${-s * 0.5} L 0 ${-s * 0.58} L ${s * 0.06} ${-s * 0.5} Q ${s * 0.34} ${-s * 0.4} ${s * 0.3} 0 Z`} fill="#e8f0f4" opacity={0.32} stroke="#c8d4dc" strokeWidth={2} />
          <path d={`M ${-s * 0.04} ${-s * 0.56} q ${s * 0.04} ${-s * 0.08} ${s * 0.08} 0`} stroke="#c8d4dc" strokeWidth={3} fill="none" />
        </g>
      </svg>
    ),
  }];
};

/** yakın planlar: okunur sözleşme, kasa ekranı */
export const P5Yakin: React.FC<{ view: string; p: Prm; tg: number; f: number }> = ({ view, p, tg, f }) => {
  if (view === "kural") {
    // B14 P1: kasanın içine bantlanmış, Sabri'nin el yazısıyla tek kurallık kâğıt (floresan altında; bant parlar)
    const yak = kf(p.kuralIt, tg, [0])[0];
    return (
      <g>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#3a2c22" />
        {new Array(9).fill(0).map((_, i) => <rect key={i} x={-600} y={-400 + i * 320} width={2280} height={6} fill="#2a2018" opacity={0.6} />)}
        <g transform={`rotate(${(-3 + yak).toFixed(2)} 540 960)`}>
          <rect x={150} y={420} width={780} height={1020} fill="#000" opacity={0.35} transform="translate(18 22)" />
          <rect x={150} y={420} width={780} height={1020} fill="#f2ecd8" />
          {new Array(16).fill(0).map((_, i) => <path key={i} d={`M 190 ${560 + i * 54} H 890`} stroke="#9ab4cc" strokeWidth={2} opacity={0.6} />)}
          <path d="M 250 420 V 1440" stroke="#d87a7a" strokeWidth={3} opacity={0.6} />
          <text x={540} y={560} textAnchor="middle" fontFamily="'Comic Sans MS', 'Segoe Print', cursive" fontWeight={700} fontSize={84} fill="#1e2a5a">KURALLAR</text>
          <path d="M 330 590 Q 540 575 760 595" stroke="#1e2a5a" strokeWidth={6} fill="none" />
          <path d="M 340 610 Q 540 600 750 615" stroke="#1e2a5a" strokeWidth={4} fill="none" />
          {((p.kuralSatir as string[] | undefined) ?? ["1. Depo kontrolü", "yapılacak."]).map((sat, i) => (
            <text key={i} x={i === 0 ? 290 : 350} y={790 + i * 90} fontFamily="'Comic Sans MS', 'Segoe Print', cursive" fontWeight={700} fontSize={66} fill="#1a2250">{sat}</text>
          ))}
          <path d="M 330 1160 q 40 -60 80 0 t 80 -10 t 70 10" stroke="#1a2250" strokeWidth={5} fill="none" />
          <text x={620} y={1180} fontFamily="'Comic Sans MS', 'Segoe Print', cursive" fontSize={44} fill="#1a2250">— S.</text>
          {/* köşelerde şeffaf bant */}
          {[[150, 420, -35], [930, 420, 35], [150, 1440, 35], [930, 1440, -35]].map(([x, y, r], i) => <rect key={i} x={x - 70} y={y - 24} width={140} height={48} fill="#fff8e0" opacity={0.42} transform={`rotate(${r} ${x} ${y})`} />)}
          <path d="M 640 420 L 820 420 L 420 1440 L 240 1440 Z" fill="#ffffff" opacity={0.07} />
          {p.kuralEl ? (
            // B14 (724-15): kâğıt Ece'nin elinde — iki başparmak alt kenarda, bandın yırtık kalıntıları köşelerde
            <g>
              {[[205, 1400, 18], [880, 1395, -14]].map(([x, y, r], i) => (
                <g key={`bp${i}`} transform={`rotate(${r} ${x} ${y})`}>
                  <path d={`M ${x - 46} ${y + 140} L ${x - 40} ${y - 10} Q ${x} ${y - 52} ${x + 40} ${y - 10} L ${x + 46} ${y + 140} Z`} fill="#f0c8a8" stroke="#2b1d1a" strokeWidth={6} />
                  <path d={`M ${x - 22} ${y - 26} Q ${x} ${y - 40} ${x + 22} ${y - 26} L ${x + 18} ${y + 6} Q ${x} ${y} ${x - 18} ${y + 6} Z`} fill="#f6d8c4" stroke="#c89a80" strokeWidth={3} />
                </g>
              ))}
            </g>
          ) : null}
        </g>
      </g>
    );
  }
  if (view === "p5tabela") {
    // dışarıdan, sokaktan: cam kapıda asılı tabela; cüce içeriden çevirir (dışa bakan yüz KAPALI -> AÇIK)
    const ta = kf(p.tabela, tg, [0])[0];
    const sal = kf(p.tabelaSal, tg, [0])[0];
    const wf = Math.max(0.05, Math.abs(Math.cos(Math.PI * ta)));
    const acik = ta > 0.5;
    const cy = kf(p.cuceDis, tg, [0])[0];
    const cerD = kf(p.cerDis, tg, [0])[0];          // 0..1: cüce çerçeveli sözleşmeyi cama dayar
    const kepU = kf(p.kepUst, tg, [0])[0];          // üstten inen kepenk çıtalarının alt kenarı (px; 0 = yok)
    return (
      <g>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#dfe8ec" />
        <rect x={-600} y={1350} width={2280} height={1100} fill="#b8c4ca" />
        {[180, 520, 860].map((x) => <rect key={x} x={x - 120} y={300} width={240} height={900} fill="#c8d4dc" stroke="#9aa6ae" strokeWidth={6} />)}
        {/* cüce camın ardında: külah + yüz */}
        <g transform={`translate(${700 + 40 * cy} ${1380 - 330 * cy})`}>
          <path d="M -70 0 L 0 -230 L 70 0 Z" fill="#c8302a" stroke="#4a1210" strokeWidth={6} />
          <circle cx={0} cy={50} r={66} fill="#f0cdb0" stroke="#5a3a28" strokeWidth={5} />
          <path d="M -66 70 Q 0 220 66 70 Q 0 120 -66 70 Z" fill="#f4f2ec" stroke="#8a8a8a" strokeWidth={4} />
          <circle cx={-24} cy={40} r={8} fill="#1a1a1a" /><circle cx={24} cy={40} r={8} fill="#1a1a1a" />
          <path d="M -22 78 Q 0 96 22 78" stroke="#5a2a20" strokeWidth={5} fill="none" />
        </g>
        {cerD > 0.01 ? (
          <g transform={`translate(${560 + 30 * (1 - cerD)} ${1400 + 520 * (1 - cerD)}) rotate(${(-4 + 3 * Math.sin(tg * 9) * cerD).toFixed(2)})`}>
            <rect x={-250} y={-330} width={500} height={660} fill="#6a4428" stroke="#2a1608" strokeWidth={10} />
            <rect x={-215} y={-295} width={430} height={590} fill="#f1ead4" />
            <text x={0} y={-230} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={44} fill="#3a2a1a">SÖZLEŞME</text>
            {[-170, -135, -100].map((y, i) => <rect key={i} x={-180} y={y} width={i % 2 ? 280 : 360} height={8} fill="#b8ae98" />)}
            <text x={-180} y={-30} fontFamily="Georgia, serif" fontWeight={900} fontSize={46} fill="#6a1a10">MADDE 7</text>
            {[30, 70, 110, 150].map((y, i) => <rect key={i} x={-180} y={y} width={i % 2 ? 300 : 350} height={10} fill="#3a2a1a" opacity={0.7} />)}
            <circle cx={120} cy={230} r={34} fill="none" stroke="#a82218" strokeWidth={5} />
            {/* porselen eller çerçevenin kenarında */}
            <ellipse cx={-262} cy={120} rx={34} ry={44} fill="#f0cdb0" stroke="#5a3a28" strokeWidth={5} />
            <ellipse cx={262} cy={120} rx={34} ry={44} fill="#f0cdb0" stroke="#5a3a28" strokeWidth={5} />
          </g>
        ) : null}
        {/* cam: soğuk sokak yansıması */}
        <rect x={-600} y={-400} width={2280} height={2720} fill="#0e1830" opacity={0.42} />
        <path d="M 760 -400 L 1100 -400 L 380 2320 L 40 2320 Z" fill="#ffffff" opacity={0.07} />
        <circle cx={900} cy={160} r={120} fill="#ffb860" opacity={0.18} />
        {/* alüminyum kasa */}
        <rect x={-600} y={-400} width={130} height={2720} fill="#8a9298" /><rect x={1050} y={-400} width={630} height={2720} fill="#7a8288" />
        <rect x={-600} y={1640} width={2280} height={60} fill="#8a9298" />
        {/* tabela */}
        <g transform={`rotate(${sal.toFixed(2)} 540 520)`}>
          <path d="M 540 520 L 400 760 M 540 520 L 680 760" stroke="#3a3028" strokeWidth={6} />
          <circle cx={540} cy={520} r={12} fill="#c8ccd0" stroke="#4a4e54" strokeWidth={3} />
          <g transform={`translate(540 0) scale(${wf.toFixed(3)} 1) translate(-540 0)`}>
            <rect x={300} y={760} width={480} height={300} rx={18} fill="#f6f4ee" stroke="#2a2a2a" strokeWidth={8} />
            {wf > 0.3 ? <text x={540} y={960} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={acik ? 150 : 120} fill={acik ? "#1e9a3c" : "#c81e1e"}>{acik ? "AÇIK" : "KAPALI"}</text> : null}
          </g>
        </g>
        {/* kepenk camın DIŞINDA: her şeyin önünde */}
        {kepU > 1 ? (
          <g>
            {new Array(Math.ceil((kepU + 400) / 46)).fill(0).map((_, i) => <rect key={i} x={-600} y={kepU - 46 * (i + 1)} width={2280} height={46} fill={i % 2 ? "#8e949a" : "#a0a6ac"} stroke="#50565c" strokeWidth={3} />)}
            <rect x={-600} y={kepU - 30} width={2280} height={34} fill="#4a5056" />
          </g>
        ) : null}
      </g>
    );
  }
  if (view === "p5kasa") {
    const tut = kfL(p.kasa, tg, 0);
    const sat = bas<string>(p.kasaSatir, tg, "TOPLAM");
    const fl = 0.92 + 0.08 * Math.sin(f * 1.3) * Math.sin(f * 0.37);
    return (
      <g>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#1a1c20" />
        <rect x={-600} y={1250} width={2280} height={1200} fill="#4a3a2c" />
        <rect x={60} y={560} width={960} height={620} rx={40} fill="#26282c" stroke="#0a0a0c" strokeWidth={8} />
        <rect x={120} y={640} width={840} height={440} rx={14} fill="#06100c" />
        <g opacity={fl}>
          <text x={170} y={760} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={62} fill="#5af0b8">{sat}</text>
          <text x={920} y={980} textAnchor="end" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={tut >= 1e6 ? 104 : 116} fill="#7affd0">{tlYaz(tut)}</text>
        </g>
        <path d="M 120 640 L 470 640 L 260 1080 L 120 1080 Z" fill="#ffffff" opacity={0.05} />
        <rect x={505} y={1180} width={70} height={120} fill="#1a1a1e" />
      </g>
    );
  }
  // p5soz: duvardaki çerçeve, camında floresan yansıması; porselen parmak tıklar
  const cer = kf(p.cerceve, tg, [0])[0];
  const pa = kf(p.parmak, tg, [0])[0];
  const dx = cer * 6 * Math.sin(tg * 70), dy = cer * 3 * Math.cos(tg * 55);
  return (
    <g>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#c9c6b8" />
      <rect x={-600} y={-400} width={2280} height={2720} fill="#5a6070" opacity={0.25} />
      <g transform={`translate(${dx} ${dy})`}>
        <rect x={70} y={300} width={940} height={1300} fill="#000" opacity={0.3} transform="translate(14 20)" />
        <rect x={70} y={300} width={940} height={1300} fill="#6a4428" stroke="#2a1608" strokeWidth={8} />
        <rect x={130} y={360} width={820} height={1180} fill="#f1ead4" />
        <text x={540} y={470} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={70} fill="#3a2a1a">SÖZLEŞME</text>
        {[540, 580, 620, 680, 720].map((y, i) => <rect key={i} x={190} y={y} width={i % 2 ? 560 : 700} height={10} fill="#b8ae98" />)}
        <text x={190} y={830} fontFamily="Georgia, serif" fontWeight={900} fontSize={66} fill="#6a1a10">MADDE 7:</text>
        {["İşletme bir dakika", "dahi kapanırsa", "dükkân DEPO'ya", "geçer."].map((s, i) => (
          <text key={i} x={190} y={925 + i * 84} fontFamily="Georgia, serif" fontWeight={700} fontSize={62} fill="#1e1610">{s}</text>
        ))}
        <path d="M 200 1440 q 30 -40 60 0 t 60 0 t 50 -10" stroke="#2a3a7a" strokeWidth={4} fill="none" />
        <text x={200} y={1490} fontFamily="Georgia, serif" fontSize={30} fill="#5a5040">Kiracı</text>
        <text x={700} y={1490} fontFamily="Georgia, serif" fontSize={30} fill="#5a5040">DEPO</text>
        {/* DEPO mührü: kırmızı sivri külah */}
        <circle cx={760} cy={1400} r={52} fill="none" stroke="#a82218" strokeWidth={6} opacity={0.85} />
        <path d="M 760 1360 L 788 1428 L 732 1428 Z" fill="#a82218" opacity={0.85} />
        {/* cam: floresan yansıması */}
        <path d="M 600 360 L 760 360 L 330 1540 L 170 1540 Z" fill="#ffffff" opacity={0.12} />
      </g>
      {/* porselen parmak (cüce) */}
      {pa > 0.01 ? (
        <g transform={`translate(${1180 - 330 * pa} ${1010 + 30 * pa}) rotate(-12)`}>
          <rect x={0} y={-34} width={420} height={68} rx={34} fill="#f0cdb0" stroke="#5a3a28" strokeWidth={5} />
          <path d="M 30 -18 L 200 -18" stroke="#ffffff" strokeWidth={10} opacity={0.5} strokeLinecap="round" />
          <rect x={300} y={-60} width={200} height={120} rx={20} fill="#2a6a3a" stroke="#123a1e" strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};
