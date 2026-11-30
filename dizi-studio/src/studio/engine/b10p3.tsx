/* =====================================================================================
 * 7/24 B10 P3: bahçe cücelerinin dünya katmanı (yan dünyası, market724yan) — cesedi depoya taşırlar.
 *  cuceler: [{ v: renk, w: [[t, X, Z, kafa, kol(0 yan,1 yukarı,2 sus,3 uzan), hız, eğil]] }]
 *  Depo içindeyken (Z > 1.92) kapı boşluğuna kırpılır (yaratıkla aynı).
 *  suruklemeIz: [[t0, t1]] cesedin bıraktığı koyu iz (yerden depo kapısına); yerSaat: [[t, X, Z, görünür]]
 * ===================================================================================== */
import React from "react";
import { Cuce, type CuceKol } from "./cuce724";
import { yanD, yanKapiBosluk, yanP } from "../sets/market724yan";

type Prm = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const kfS = (k: number[][] | undefined, t: number, d: number[]): number[] => {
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
const KOL: CuceKol[] = ["yan", "yukari", "sus", "uzan"];
/** px / m (derinlikte) */
const pxm = (X: number, Y: number, Z: number) => Math.abs(yanP(X, Y + 0.5, Z)[1] - yanP(X, Y - 0.5, Z)[1]);

export const cuceDugumler = (p: Prm, tg: number): { n: React.ReactNode; X: number; Z: number }[] => {
  const L = (p.cuceler ?? []) as { v: number; w: number[][] }[];
  const out: { n: React.ReactNode; X: number; Z: number }[] = [];
  L.forEach((c, i) => {
    if (!c.w?.length || tg < c.w[0][0]) return;
    const [X, Z, kafa, kolF, hiz, egil] = kfS(c.w, tg, [0, 0, 0, 0, 0, 0]);
    if (yanD(X, Z, 0.25) < 0.7) return;
    const [x, y] = yanP(X, 0, Z);
    const s = (pxm(X, 0.25, Z) * 1.9) / 1000;           // rig birimi → px; cüce ≈ 0,58 m
    const k0 = Math.max(0, Math.min(3, Math.floor(kolF))), k1 = Math.min(3, k0 + 1);
    const adim = tg * Math.PI * 2 * 2.4 + i * 0.9;
    out.push({
      X, Z,
      n: (
        <svg key={`cuce${i}`} viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none",
          clipPath: Z > 1.92 ? `polygon(${yanKapiBosluk().map(([a, b]) => `${(a + 600).toFixed(1)}px ${(b + 400).toFixed(1)}px`).join(", ")})` : undefined }}>
          <g transform={`translate(${x} ${y}) scale(${s})`}>
            <Cuce v={c.v} t={tg} adim={adim} hiz={hiz} kafa={kafa} kol={KOL[k0]} kol2={KOL[k1]} kolK={kolF - k0} egil={egil} />
          </g>
        </svg>
      ),
    });
  });
  return out;
};

/** cesedin yerde bıraktığı koyu sürüklenme izi (iz yolu boyunca t0→t1 uzar) */
export const SuruklemeIzi: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.izYol || tg < p.izYol[0][0]) return null;
  const yol = p.izYol as number[][];        // [[t, X, Z]]
  const pts = yol.filter((q) => q[0] <= tg).map((q) => yanP(q[1], 0.003, q[2]));
  const son = kfS(yol, tg, [0, 0]);
  pts.push(yanP(son[0], 0.003, son[1]));
  if (pts.length < 2) return null;
  const d = `M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")}`;
  const w = Math.max(3, Math.min(26, pxm(yol[0][1], 0, yol[0][2]) * 0.05));
  return (
    <g opacity={0.85}>
      <path d={d} stroke="#3a060a" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${w * 2.2} ${w * 1.6}`} />
      <path d={d} stroke="#6a0c14" strokeWidth={w * 0.4} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6} strokeDasharray={`${w * 2.2} ${w * 1.6}`} />
    </g>
  );
};

/** yerdeki çatlak kol saati (cüce alana kadar) */
export const YerSaat: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.yerSaat) return null;
  const [X, Z, g] = kfS(p.yerSaat, tg, [0, 0, 0]);
  if (g < 0.05 || yanD(X, Z, 0) < 0.3) return null;
  const [x, y] = yanP(X, 0.01, Z);
  const r = pxm(X, 0, Z) * 0.025;
  return (
    <g opacity={g}>
      <ellipse cx={x} cy={y} rx={r * 1.4} ry={r * 0.7} fill="#1a1a1a" />
      <ellipse cx={x} cy={y - r * 0.15} rx={r} ry={r * 0.5} fill="#e8e4d8" stroke="#1a1a1a" strokeWidth={2} />
      <path d={`M ${x - r * 0.6} ${y - r * 0.3} L ${x + r * 0.5} ${y + r * 0.1}`} stroke="#555" strokeWidth={1.5} />
    </g>
  );
};
