// Kırmızı Düğme · kd2 mekânları: 2D çizgi film arka planları (sabit kamera; düz renk, mürekkep kontur, tasarlanmış ışık).
// Birim metre; kd2 dünyası (y yukarı). Her mekân: arka (karakterlerden önce) ve on (karakterlerden sonra) katmanları.
import React from "react";
import { V3, Kamera, proj } from "./uc";

export const MUR = "#241c20";
const kamUzay = (k: Kamera, p: V3): V3 => {
  const d: V3 = [p[0] - k.poz[0], p[1] - k.poz[1], p[2] - k.poz[2]];
  return [d[0] * k.sag[0] + d[1] * k.sag[1] + d[2] * k.sag[2], d[0] * k.yuk[0] + d[1] * k.yuk[1] + d[2] * k.yuk[2], d[0] * k.ileri[0] + d[1] * k.ileri[1] + d[2] * k.ileri[2]];
};
/** yakın düzleme göre kırpılmış çokgen yolu */
export const duz = (k: Kamera, pts: V3[], kapali = true): string => {
  const NEAR = 0.12;
  const c = pts.map((p) => kamUzay(k, p));
  const out: V3[] = [];
  const n = kapali ? c.length : c.length - 1;
  for (let i = 0; i < n; i++) {
    const a = c[i], b = c[(i + 1) % c.length];
    if (a[2] >= NEAR) out.push(a);
    if ((a[2] >= NEAR) !== (b[2] >= NEAR)) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
  }
  if (!kapali && c[c.length - 1][2] >= NEAR) out.push(c[c.length - 1]);
  if (out.length < (kapali ? 3 : 2)) return "";
  return "M" + out.map((q) => `${(k.cx + (q[0] * k.f) / q[2]).toFixed(1)} ${(k.cy - (q[1] * k.f) / q[2]).toFixed(1)}`).join("L") + (kapali ? "Z" : "");
};
const derin = (k: Kamera, p: V3) => kamUzay(k, p)[2];

/** Düzlem çiz (dolgu + kontur) */
export function Duz({ k, pts, renk, kontur = 2.5, op = 1 }: { k: Kamera; pts: V3[]; renk: string; kontur?: number; op?: number }) {
  const d = duz(k, pts);
  return d ? <path d={d} fill={renk} stroke={kontur ? MUR : "none"} strokeWidth={kontur} strokeLinejoin="round" opacity={op} /> : null;
}
/** Kutu: görünen yüzleri (üst, ön, yanlar) tek tonlu ışıkla; renkler [üst, ön, yan] */
export function Kutu({ k, a, b, renk, kontur = 2.5 }: { k: Kamera; a: V3; b: V3; renk: [string, string, string]; kontur?: number }) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b;
  const yuz: { p: V3[]; n: V3; r: string }[] = [
    { p: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], n: [0, 1, 0], r: renk[0] },
    { p: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], r: renk[1] },
    { p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], r: renk[1] },
    { p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], r: renk[2] },
    { p: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], n: [1, 0, 0], r: renk[2] },
    { p: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], n: [0, -1, 0], r: renk[2] },
  ];
  const m: V3 = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
  const gor = yuz.filter((f) => {
    const c = f.p[0];
    const v: V3 = [k.poz[0] - c[0], k.poz[1] - c[1], k.poz[2] - c[2]];
    return v[0] * f.n[0] + v[1] * f.n[1] + v[2] * f.n[2] > 0;
  });
  void m;
  return <g>{gor.map((f, i) => <Duz key={i} k={k} pts={f.p} renk={f.r} kontur={kontur} />)}</g>;
}
export const kutuDerin = (k: Kamera, a: V3, b: V3) => derin(k, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);

// ---------------------------------------------------------------- SALON (göbekli, gece, TV mavisi)
// Kanepe arka duvara dayalı (z=2.0), TV kameranın solunda; perdenin ardında mor şehir.
export function SalonArka({ k, f, tv = 1 }: { k: Kamera; f: number; tv?: number }) {
  const titre = 0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
  return (
    <g>
      <rect width={1080} height={1920} fill="#1d2233" />
      <Duz k={k} pts={[[-4, 0, 2.6], [4, 0, 2.6], [4, 2.7, 2.6], [-4, 2.7, 2.6]]} renk="#2c3450" kontur={0} />
      <Duz k={k} pts={[[-4, 0, -3], [4, 0, -3], [4, 0, 2.6], [-4, 0, 2.6]]} renk="#262a38" kontur={0} />
      {/* pencere + perde, ardında mor şehir */}
      <Duz k={k} pts={[[-2.6, 1.0, 2.58], [-1.2, 1.0, 2.58], [-1.2, 2.3, 2.58], [-2.6, 2.3, 2.58]]} renk="#4b3a78" />
      {[-2.4, -2.1, -1.75, -1.45].map((x, i) => <Duz key={i} k={k} pts={[[x, 1.0, 2.57], [x + 0.18, 1.0, 2.57], [x + 0.18, 1.2 + (i % 2) * 0.25 + i * 0.07, 2.57], [x, 1.2 + (i % 2) * 0.25 + i * 0.07, 2.57]]} renk="#2e2350" kontur={0} />)}
      <Duz k={k} pts={[[-2.75, 0.9, 2.5], [-2.45, 0.9, 2.5], [-2.45, 2.4, 2.5], [-2.75, 2.4, 2.5]]} renk="#5a3550" />
      <Duz k={k} pts={[[-1.35, 0.9, 2.5], [-1.05, 0.9, 2.5], [-1.05, 2.4, 2.5], [-1.35, 2.4, 2.5]]} renk="#5a3550" />
      {/* kanepe: arkalık, oturak, kolçaklar */}
      <Kutu k={k} a={[-1.0, 0, 1.85]} b={[1.4, 0.95, 2.25]} renk={["#556a8a", "#4a5d7a", "#3d4d66"]} />
      <Kutu k={k} a={[-1.0, 0, 1.2]} b={[1.4, 0.45, 1.9]} renk={["#647a9c", "#4f6282", "#42536e"]} />
      <Kutu k={k} a={[1.4, 0, 1.2]} b={[1.7, 0.65, 2.25]} renk={["#5b7092", "#4a5d7a", "#3d4d66"]} />
      <Kutu k={k} a={[-1.3, 0, 1.2]} b={[-1.0, 0.65, 2.25]} renk={["#5b7092", "#4a5d7a", "#3d4d66"]} />
      {/* sehpa: cips paketleri, kola kutusu */}
      <Kutu k={k} a={[-0.4, 0, 0.3]} b={[0.8, 0.38, 0.85]} renk={["#6b4a3a", "#56392c", "#4a3125"]} />
      <Kutu k={k} a={[0.05, 0.38, 0.45]} b={[0.3, 0.42, 0.65]} renk={["#e8b53a", "#c9962a", "#b08022"]} kontur={1.5} />
      <Kutu k={k} a={[0.45, 0.38, 0.5]} b={[0.53, 0.5, 0.58]} renk={["#d63a3a", "#b02a2a", "#901f1f"]} kontur={1.5} />
      {/* TV ışığı: soldan titreyen mavi (anahtar ışık) */}
      <rect width={1080} height={1920} fill="#5aa8ff" opacity={0.1 * tv * titre} style={{ mixBlendMode: "screen" }} />
    </g>
  );
}

// ---------------------------------------------------------------- MARKET ÖNÜ (gece, sodyum turuncusu)
export function MarketArka({ k, f }: { k: Kamera; f: number }) {
  const vz = 0.9 + 0.1 * Math.sin(f * 1.7);
  return (
    <g>
      <rect width={1080} height={1920} fill="#141726" />
      {/* bina cephesi */}
      <Duz k={k} pts={[[-6, 0, 4], [6, 0, 4], [6, 6, 4], [-6, 6, 4]]} renk="#3a3340" kontur={0} />
      {/* kaldırım ve yol */}
      <Duz k={k} pts={[[-6, 0, 0.6], [6, 0, 0.6], [6, 0, 4], [-6, 0, 4]]} renk="#4a4550" kontur={0} />
      <Duz k={k} pts={[[-6, -0.12, -6], [6, -0.12, -6], [6, -0.12, 0.6], [-6, -0.12, 0.6]]} renk="#26252e" kontur={0} />
      <Duz k={k} pts={[[-6, -0.12, 0.6], [6, -0.12, 0.6], [6, 0, 0.6], [-6, 0, 0.6]]} renk="#5c5762" />
      {/* vitrin: sıcak beyaz ışık */}
      <Duz k={k} pts={[[-2.2, 0.3, 3.98], [1.4, 0.3, 3.98], [1.4, 2.3, 3.98], [-2.2, 2.3, 3.98]]} renk="#f4e6b8" />
      {[[-2.0, 0.5, -1.2], [-1.0, 0.5, -0.2], [0.2, 0.5, 1.2]].map(([a, b2, c], i) => <Duz key={i} k={k} pts={[[a, b2, 3.97], [c, b2, 3.97], [c, 1.6, 3.97], [a, 1.6, 3.97]]} renk={["#d9a86a", "#9ac0d8", "#e7a0a0"][i]} kontur={1.5} />)}
      <Duz k={k} pts={[[-2.2, 1.75, 3.96], [1.4, 1.75, 3.96], [1.4, 1.82, 3.96], [-2.2, 1.82, 3.96]]} renk="#6a5a40" kontur={0} />
      {/* kapı */}
      <Duz k={k} pts={[[1.6, 0, 3.98], [2.6, 0, 3.98], [2.6, 2.3, 3.98], [1.6, 2.3, 3.98]]} renk="#e9dcae" />
      {/* tabela */}
      <Duz k={k} pts={[[-2.4, 2.45, 3.95], [2.8, 2.45, 3.95], [2.8, 3.1, 3.95], [-2.4, 3.1, 3.95]]} renk="#1f6b3a" />
      {(() => { const p = proj(k, [0.2, 2.78, 3.94]); return <text x={p.x} y={p.y + 0.12 * p.s} fontFamily="Arial Black, Arial" fontWeight={900} fontSize={0.36 * p.s} fill="#f6f0d8" textAnchor="middle">ÇINAR MARKET</text>; })()}
      {/* kasada uyuyan kedi (vitrinin içinde) */}
      {(() => { const p = proj(k, [-0.4, 1.0, 3.9]); const n = 1 + 0.04 * Math.sin(f * 0.15); return <g><ellipse cx={p.x} cy={p.y} rx={0.2 * p.s} ry={0.09 * p.s * n} fill="#e0954a" stroke={MUR} strokeWidth={2} /><circle cx={p.x - 0.17 * p.s} cy={p.y - 0.04 * p.s} r={0.07 * p.s} fill="#e0954a" stroke={MUR} strokeWidth={2} /></g>; })()}
      {/* sodyum lambası (direk + başlık) */}
      <Kutu k={k} a={[-3.6, 0, 1.0]} b={[-3.52, 4.2, 1.08]} renk={["#2a2a30", "#33333a", "#26262c"]} kontur={1.5} />
      {(() => { const p = proj(k, [-3.2, 4.15, 1.04]); return <g><ellipse cx={p.x} cy={p.y} rx={0.32 * p.s} ry={0.09 * p.s} fill="#ffb24a" opacity={vz} /><circle cx={p.x} cy={p.y + 0.6 * p.s} r={2.6 * p.s} fill="#ff9a2a" opacity={0.08 * vz} /></g>; })()}
      {/* sodyum ışığı: genel turuncu yıkama */}
      <rect width={1080} height={1920} fill="#ff8a2a" opacity={0.1} style={{ mixBlendMode: "screen" }} />
    </g>
  );
}

/** Gri minibüs: x0'dan başlayan gövde (yan görünüş kameraya), kayar kapı açıklığı 0..1 */
export function Minibus({ k, x, z = 0.0, kapi = 0, far = 0, yan = -1 }: { k: Kamera; x: number; z?: number; kapi?: number; far?: number; yan?: 1 | -1 }) {
  const L = 4.6, H = 2.0, W = 1.8, y0 = 0.3;
  const a: V3 = [x, y0, z], b: V3 = [x + L, y0 + H, z + W];
  const kx0 = x + 1.6, kx1 = x + 2.6; // kapı açıklığı
  const kayma = kapi * 1.05;
  const zy = yan < 0 ? z : z + W; // kameraya bakan yan yüz
  const e = yan < 0 ? -1 : 1;
  const tekerlek = (tx: number) => { const p = proj(k, [tx, 0.34, zy + e * 0.01]); return <g key={tx}><circle cx={p.x} cy={p.y} r={0.34 * p.s} fill="#16161a" stroke={MUR} strokeWidth={2.5} /><circle cx={p.x} cy={p.y} r={0.15 * p.s} fill="#6a6a72" /></g>; };
  return (
    <g>
      <Kutu k={k} a={a} b={b} renk={["#8a8f96", "#9aa0a8", "#7a8088"]} />
      {/* ön cam ve far */}
      <Duz k={k} pts={[[x + 0.1, y0 + 1.1, zy + e * 0.01], [x + 1.2, y0 + 1.1, zy + e * 0.01], [x + 1.2, y0 + 1.85, zy + e * 0.01], [x + 0.35, y0 + 1.85, zy + e * 0.01]]} renk="#1d2430" />
      {/* kapı içi zifiri karanlık */}
      {kapi > 0 && <Duz k={k} pts={[[kx0, y0 + 0.05, zy + e * 0.012], [kx1, y0 + 0.05, zy + e * 0.012], [kx1, y0 + 1.85, zy + e * 0.012], [kx0, y0 + 1.85, zy + e * 0.012]]} renk="#07070a" />}
      {/* kayan kapı paneli */}
      <Duz k={k} pts={[[kx0 + kayma, y0 + 0.05, zy + e * 0.03], [kx1 + kayma, y0 + 0.05, zy + e * 0.03], [kx1 + kayma, y0 + 1.85, zy + e * 0.03], [kx0 + kayma, y0 + 1.85, zy + e * 0.03]]} renk="#a3a9b0" />
      <Duz k={k} pts={[[kx0 + kayma + 0.1, y0 + 1.15, zy + e * 0.035], [kx1 + kayma - 0.1, y0 + 1.15, zy + e * 0.035], [kx1 + kayma - 0.1, y0 + 1.75, zy + e * 0.035], [kx0 + kayma + 0.1, y0 + 1.75, zy + e * 0.035]]} renk="#20262f" />
      {(() => { const a2 = proj(k, [x + 0.75, 0.34, zy]), b2 = proj(k, [x + 3.8, 0.34, zy]); return Math.hypot(a2.x - b2.x, a2.y - b2.y) > 0.5 * a2.s ? [x + 0.75, x + 3.8].map(tekerlek) : null; })()}
      {far > 0 && (() => { const p = proj(k, [x + 0.05, y0 + 0.55, z + 0.3]); return <g><circle cx={p.x} cy={p.y} r={0.12 * p.s} fill="#fffbe8" /><circle cx={p.x} cy={p.y} r={1.2 * p.s * far} fill="#fffbe0" opacity={0.25 * far} /></g>; })()}
    </g>
  );
}

// ---------------------------------------------------------------- GECE CADDESİ (kurye, akan lambalar)
/** yol yatay: kamera yanda; ofs ile arka plan kayar (paralaks) */
export function CaddeArka({ k, ofs }: { k: Kamera; ofs: number }) {
  const bina = (i: number, uz: number, kat: number) => {
    const w = 2 + ((i * 37) % 5) * 0.6, h = 4 + ((i * 53) % 7) * 1.3;
    const x = ((i * 5.3 - ofs * kat) % 60 + 60) % 60 - 30;
    return <Duz key={`b${uz}${i}`} k={k} pts={[[x, 0, uz], [x + w, 0, uz], [x + w, h, uz], [x, h, uz]]} renk={uz > 20 ? "#2a2440" : "#332c4a"} kontur={uz > 20 ? 0 : 1.5} />;
  };
  const pencere = (i: number) => {
    const x = ((i * 1.7 - ofs * 0.55) % 40 + 40) % 40 - 20;
    const y = 1.5 + ((i * 29) % 6) * 0.9;
    return ((i * 7) % 3 === 0) ? <Duz key={`p${i}`} k={k} pts={[[x, y, 12], [x + 0.4, y, 12], [x + 0.4, y + 0.5, 12], [x, y + 0.5, 12]]} renk="#f4c66a" kontur={0} /> : null;
  };
  const lamba = (i: number) => {
    const x = ((i * 9 - ofs) % 54 + 54) % 54 - 27;
    const p = proj(k, [x, 5.2, 3.2]);
    return (
      <g key={`l${i}`}>
        <Kutu k={k} a={[x - 0.05, 0, 3.15]} b={[x + 0.05, 5.2, 3.25]} renk={["#22222a", "#2c2c34", "#202026"]} kontur={1.2} />
        <ellipse cx={p.x} cy={p.y} rx={0.4 * p.s} ry={0.1 * p.s} fill="#ffb24a" />
        <circle cx={p.x} cy={p.y + 1.2 * p.s} r={2.4 * p.s} fill="#ff9a2a" opacity={0.09} />
      </g>
    );
  };
  return (
    <g>
      <rect width={1080} height={1920} fill="#191530" />
      <rect width={1080} height={1920} fill="url(#gokyuzu)" />
      {Array.from({ length: 14 }, (_, i) => bina(i, 30, 0.25))}
      {Array.from({ length: 12 }, (_, i) => bina(i + 20, 14, 0.5))}
      {Array.from({ length: 40 }, (_, i) => pencere(i))}
      <Duz k={k} pts={[[-60, 0, 2.6], [60, 0, 2.6], [60, 0, 14], [-60, 0, 14]]} renk="#2f2b38" kontur={0} />
      <Duz k={k} pts={[[-60, -0.05, -8], [60, -0.05, -8], [60, -0.05, 2.6], [-60, -0.05, 2.6]]} renk="#1f1d26" kontur={0} />
      {Array.from({ length: 16 }, (_, i) => { const x = ((i * 4 - ofs) % 64 + 64) % 64 - 32; return <Duz key={`s${i}`} k={k} pts={[[x, -0.04, 0.6], [x + 2, -0.04, 0.6], [x + 2, -0.04, 0.75], [x, -0.04, 0.75]]} renk="#d8d0b0" kontur={0} />; })}
      {Array.from({ length: 7 }, (_, i) => lamba(i))}
    </g>
  );
}

// ---------------------------------------------------------------- YAYIN ODASI (şeker pembe; ring ışık, LED, peri ışıkları)
export function YayinArka({ k, f, led = 1, peri = 1, kapiKaranlik = 1 }: { k: Kamera; f: number; led?: number; peri?: number; kapiKaranlik?: number }) {
  return (
    <g>
      <rect width={1080} height={1920} fill="#2a1a2a" />
      <Duz k={k} pts={[[-3, 0, 2.4], [3, 0, 2.4], [3, 2.7, 2.4], [-3, 2.7, 2.4]]} renk="#f3b7cf" kontur={0} />
      <Duz k={k} pts={[[-3, 0, -3], [3, 0, -3], [3, 0, 2.4], [-3, 0, 2.4]]} renk="#d99ab6" kontur={0} />
      {/* aralık kapı (sol arka): içi zifiri */}
      <Duz k={k} pts={[[-2.3, 0, 2.38], [-1.4, 0, 2.38], [-1.4, 2.05, 2.38], [-2.3, 2.05, 2.38]]} renk="#e7a6c2" />
      <Duz k={k} pts={[[-2.2, 0.02, 2.37], [-1.75, 0.02, 2.37], [-1.75, 2.0, 2.37], [-2.2, 2.0, 2.37]]} renk="#050307" op={kapiKaranlik} kontur={0} />
      {/* mor LED şerit (tavan kenarı) */}
      <Duz k={k} pts={[[-3, 2.55, 2.37], [3, 2.55, 2.37], [3, 2.62, 2.37], [-3, 2.62, 2.37]]} renk={led > 0.5 ? "#c46bff" : "#5a3a6a"} kontur={0} />
      {led > 0 && <rect width={1080} height={1920} fill="#d070ff" opacity={0.07 * led} style={{ mixBlendMode: "screen" }} />}
      {/* peri ışıkları: duvar boyunca sarkan dizi */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = -2.6 + i * 0.32, y = 2.2 - Math.sin((i / 17) * Math.PI) * 0.35;
        const p = proj(k, [x, y, 2.36]);
        const yan = peri > i / 18;
        return <circle key={i} cx={p.x} cy={p.y} r={0.035 * p.s} fill={yan ? ["#fff3a8", "#ffc8e8", "#bfe8ff"][i % 3] : "#5a4050"} opacity={yan ? 0.85 + 0.15 * Math.sin(f * 0.3 + i) : 0.6} />;
      })}
      {/* poster */}
      <Duz k={k} pts={[[0.7, 1.3, 2.36], [1.5, 1.3, 2.36], [1.5, 2.1, 2.36], [0.7, 2.1, 2.36]]} renk="#fff0f6" />
      {(() => { const p = proj(k, [1.1, 1.7, 2.35]); return <text x={p.x} y={p.y} fontFamily="Arial Black, Arial" fontSize={0.12 * p.s} fill="#e05090" textAnchor="middle">SLIME</text>; })()}
    </g>
  );
}
/** masa (karakterin önünde) + tepside slime + ring ışık */
export function YayinOn({ k, f, slime, ringDevrik = 0 }: { k: Kamera; f: number; slime: number; ringDevrik?: number }) {
  const sp = proj(k, [0, 0.79, 0.75]);
  const sx = 0.17 + 0.03 * Math.sin(slime * 2), sy = 0.045 - 0.012 * Math.sin(slime * 2);
  const rp = proj(k, [0.0, 1.45, 1.15]);
  return (
    <g>
      <Kutu k={k} a={[-0.8, 0.72, 0.45]} b={[0.8, 0.77, 1.05]} renk={["#fbe7ef", "#e8c8d6", "#d8b6c6"]} />
      <Kutu k={k} a={[-0.75, 0, 0.5]} b={[-0.7, 0.72, 0.55]} renk={["#d8b6c6", "#d8b6c6", "#c8a6b6"]} kontur={1.5} />
      <Kutu k={k} a={[0.7, 0, 0.5]} b={[0.75, 0.72, 0.55]} renk={["#d8b6c6", "#d8b6c6", "#c8a6b6"]} kontur={1.5} />
      <Kutu k={k} a={[-0.3, 0.77, 0.55]} b={[0.3, 0.79, 0.95]} renk={["#ffffff", "#e6e6ea", "#d6d6da"]} kontur={1.5} />
      <ellipse cx={sp.x} cy={sp.y} rx={sx * sp.s} ry={sy * sp.s} fill="#8ee6c8" stroke={MUR} strokeWidth={2} />
      <ellipse cx={sp.x - 0.05 * sp.s} cy={sp.y - 0.012 * sp.s} rx={0.04 * sp.s} ry={0.01 * sp.s} fill="#fff" opacity={0.7} />
      {/* ring ışık (masanın arkasında, kameraya dönük); devrilince yana yatar */}
      <g transform={`rotate(${ringDevrik * 70} ${rp.x} ${rp.y + 0.5 * rp.s})`}>
        <line x1={rp.x} y1={rp.y} x2={rp.x} y2={rp.y + 0.7 * rp.s} stroke="#2a2a30" strokeWidth={0.02 * rp.s} />
        <circle cx={rp.x} cy={rp.y} r={0.2 * rp.s} fill="none" stroke="#ffffff" strokeWidth={0.05 * rp.s} opacity={1 - ringDevrik * 0.6} />
        <circle cx={rp.x} cy={rp.y} r={0.2 * rp.s} fill="none" stroke={MUR} strokeWidth={2} />
      </g>
      {void f}
    </g>
  );
}
