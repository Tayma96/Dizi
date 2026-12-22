/* =====================================================================================
 * CIZIM2D (GENEL): "sahne2d" setleri için ortak dünya çizim yardımcıları (B20'de oda2d/hastaneEsya/bahce2d için ayrıldı).
 *   Pth        : dünya çokgeni (yakın düzlemde kırpılır)
 *   Kutu2      : eksene hizalı kutu (arka yüz ayıklanır, uzaktan yakına)
 *   Dz2        : bir düzleme oturan yerel çizim, birim cm (o sol üst, u sağa, v aşağı)
 *   Yerel      : eşya çerçevesi (merkez x,z; yon derece, + saat yönünün tersi yukarıdan); s sağa, t derine (+t = arka), y yukarı
 *   LKutu      : yerel çerçevede kutu (6 yüz, dünya normaliyle ayıklanır)  ·  LPoli: yerel çokgen  ·  LDz: yerel düzlem çizimi
 *   parcaSirala: birden çok LKutu sonucunu derinliğe göre birleştirir (bileşik mobilya)
 * ===================================================================================== */
import React from "react";
import type { Kamera2D, V3 } from "../engine/izdusum2d";

export const O2 = "#2a2420";
type C = Kamera2D;

export const Pth = (c: C, pts: V3[], fill: string, k: string | number = O2, sw = 2.5, ek?: React.SVGProps<SVGPathElement>) => {
  const d = c.q(pts);
  return d ? <path d={d} fill={fill} stroke={k === 0 ? "none" : typeof k === "string" ? k : O2} strokeWidth={k === 0 ? 0 : sw} strokeLinejoin="round" {...ek} /> : null;
};
export const Kutu2 = (c: C, x1: number, x2: number, y1: number, y2: number, z1: number, z2: number, renk: Partial<Record<"on" | "arka" | "sol" | "sag" | "ust" | "alt", string>> & { tum?: string }, sw = 2.2, key?: string) => {
  const K = c.k;
  const yz: { ad: "on" | "arka" | "sol" | "sag" | "ust" | "alt"; pts: V3[]; n: V3; m: V3 }[] = [
    { ad: "on", pts: [[x1, y1, z1], [x2, y1, z1], [x2, y2, z1], [x1, y2, z1]], n: [0, 0, -1], m: [(x1 + x2) / 2, (y1 + y2) / 2, z1] },
    { ad: "arka", pts: [[x1, y1, z2], [x2, y1, z2], [x2, y2, z2], [x1, y2, z2]], n: [0, 0, 1], m: [(x1 + x2) / 2, (y1 + y2) / 2, z2] },
    { ad: "sol", pts: [[x1, y1, z1], [x1, y1, z2], [x1, y2, z2], [x1, y2, z1]], n: [-1, 0, 0], m: [x1, (y1 + y2) / 2, (z1 + z2) / 2] },
    { ad: "sag", pts: [[x2, y1, z1], [x2, y1, z2], [x2, y2, z2], [x2, y2, z1]], n: [1, 0, 0], m: [x2, (y1 + y2) / 2, (z1 + z2) / 2] },
    { ad: "ust", pts: [[x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2]], n: [0, 1, 0], m: [(x1 + x2) / 2, y2, (z1 + z2) / 2] },
    { ad: "alt", pts: [[x1, y1, z1], [x2, y1, z1], [x2, y1, z2], [x1, y1, z2]], n: [0, -1, 0], m: [(x1 + x2) / 2, y1, (z1 + z2) / 2] },
  ];
  const g = yz.filter((f) => (K.x - f.m[0]) * f.n[0] + (K.y - f.m[1]) * f.n[1] + (K.z - f.m[2]) * f.n[2] > 0)
    .map((f) => ({ ad: f.ad, d: c.q(f.pts), uz: c.d(...f.m) })).sort((a, b) => b.uz - a.uz);
  return <g key={key}>{g.map((y, i) => (y.d ? <path key={i} d={y.d} fill={renk[y.ad] ?? renk.tum ?? "#888"} stroke={O2} strokeWidth={sw} strokeLinejoin="round" /> : null))}</g>;
};
export const Dz2 = (c: C, o: V3, u: V3, v: V3, children: React.ReactNode, key?: string) => {
  const af = c.af(o, u, v);
  return af ? <g key={key} transform={af}><g transform="scale(0.01)">{children}</g></g> : null;
};

/** duvar düzlemi: duvar boyunca s (dünya), yükseklik y -> dünya noktası; içe dönük normal; içeriden bakınca sağa giden birim vektör */
export type OdaKutu = { x1: number; x2: number; z1: number; z2: number };
export type Duvar = "z1" | "z2" | "x1" | "x2";
export const duvarGeo = (o: OdaKutu, d: Duvar, eps = 0) => {
  if (d === "z2") return { P: (s: number, y: number): V3 => [s, y, o.z2 - eps], n: [0, 0, -1] as V3, sag: [-1, 0, 0] as V3, sol: o.x2, sag2: o.x1 };
  if (d === "z1") return { P: (s: number, y: number): V3 => [s, y, o.z1 + eps], n: [0, 0, 1] as V3, sag: [1, 0, 0] as V3, sol: o.x1, sag2: o.x2 };
  // x1 duvarına bakan (−x'e dönük) için sağ = −z; x2'ye bakan için sağ = +z (izdusum2d yaw kuralı)
  if (d === "x1") return { P: (s: number, y: number): V3 => [o.x1 + eps, y, s], n: [1, 0, 0] as V3, sag: [0, 0, -1] as V3, sol: o.z2, sag2: o.z1 };
  return { P: (s: number, y: number): V3 => [o.x2 - eps, y, s], n: [-1, 0, 0] as V3, sag: [0, 0, 1] as V3, sol: o.z1, sag2: o.z2 };
};

/* ---------------------------------------------------------------- yerel eşya çerçevesi */
export type Cerceve = { P: (s: number, y: number, t: number) => V3; u: V3; v: V3; yon: (a: V3) => V3 };
export const Yerel = (x: number, z: number, yon = 0, y0 = 0): Cerceve => {
  const r = (yon * Math.PI) / 180, ux = Math.cos(r), uz = -Math.sin(r), vx = Math.sin(r), vz = Math.cos(r);
  return {
    P: (s, y, t) => [x + ux * s + vx * t, y0 + y, z + uz * s + vz * t],
    u: [ux, 0, uz], v: [vx, 0, vz],
    yon: (a) => [ux * a[0] + vx * a[2], a[1], uz * a[0] + vz * a[2]],
  };
};
export type Renk6 = Partial<Record<"on" | "arka" | "sol" | "sag" | "ust" | "alt", string>> & { tum?: string };
export type Parca = { uz: number; n: React.ReactNode };
/** yerel kutu: s [s1,s2], y [y1,y2], t [t1,t2]; "on" = −t yüzü */
export const LKutu = (c: C, L: Cerceve, s1: number, s2: number, y1: number, y2: number, t1: number, t2: number, renk: Renk6, sw = 2, ek?: (ad: string, pts: V3[]) => React.ReactNode): Parca => {
  const P = L.P, K = c.k;
  const yz: { ad: "on" | "arka" | "sol" | "sag" | "ust" | "alt"; pts: V3[]; n: V3; m: V3 }[] = [
    { ad: "on", pts: [P(s1, y1, t1), P(s2, y1, t1), P(s2, y2, t1), P(s1, y2, t1)], n: L.yon([0, 0, -1]), m: P((s1 + s2) / 2, (y1 + y2) / 2, t1) },
    { ad: "arka", pts: [P(s1, y1, t2), P(s2, y1, t2), P(s2, y2, t2), P(s1, y2, t2)], n: L.yon([0, 0, 1]), m: P((s1 + s2) / 2, (y1 + y2) / 2, t2) },
    { ad: "sol", pts: [P(s1, y1, t1), P(s1, y1, t2), P(s1, y2, t2), P(s1, y2, t1)], n: L.yon([-1, 0, 0]), m: P(s1, (y1 + y2) / 2, (t1 + t2) / 2) },
    { ad: "sag", pts: [P(s2, y1, t1), P(s2, y1, t2), P(s2, y2, t2), P(s2, y2, t1)], n: L.yon([1, 0, 0]), m: P(s2, (y1 + y2) / 2, (t1 + t2) / 2) },
    { ad: "ust", pts: [P(s1, y2, t1), P(s2, y2, t1), P(s2, y2, t2), P(s1, y2, t2)], n: [0, 1, 0], m: P((s1 + s2) / 2, y2, (t1 + t2) / 2) },
    { ad: "alt", pts: [P(s1, y1, t1), P(s2, y1, t1), P(s2, y1, t2), P(s1, y1, t2)], n: [0, -1, 0], m: P((s1 + s2) / 2, y1, (t1 + t2) / 2) },
  ];
  const g = yz.filter((f) => (K.x - f.m[0]) * f.n[0] + (K.y - f.m[1]) * f.n[1] + (K.z - f.m[2]) * f.n[2] > 0)
    .map((f) => ({ ...f, d: c.q(f.pts), uz: c.d(...f.m) })).sort((a, b) => b.uz - a.uz);
  const m = P((s1 + s2) / 2, (y1 + y2) / 2, (t1 + t2) / 2);
  return {
    uz: c.d(...m),
    n: <g>{g.map((y, i) => (y.d ? <g key={i}><path d={y.d} fill={renk[y.ad] ?? renk.tum ?? "#888"} stroke={O2} strokeWidth={sw} strokeLinejoin="round" />{ek ? ek(y.ad, y.pts) : null}</g> : null))}</g>,
  };
};
export const LPoli = (c: C, L: Cerceve, pts: [number, number, number][], fill: string, k: string | number = O2, sw = 2, ek?: React.SVGProps<SVGPathElement>): Parca => {
  const w = pts.map((p) => L.P(p[0], p[1], p[2]));
  const m = w.reduce((a, b) => [a[0] + b[0] / w.length, a[1] + b[1] / w.length, a[2] + b[2] / w.length] as V3, [0, 0, 0] as V3);
  return { uz: c.d(...m), n: Pth(c, w, fill, k, sw, ek) };
};
/** yerel düzlem çizimi (cm): o yerel nokta, u/v yerel yön vektörleri (1 m) */
export const LDz = (c: C, L: Cerceve, o: [number, number, number], u: V3, v: V3, children: React.ReactNode, key?: string): Parca => {
  const ow = L.P(o[0], o[1], o[2]);
  return { uz: c.d(...ow), n: Dz2(c, ow, L.yon(u), L.yon(v), children, key) };
};
export const parcaSirala = (pr: (Parca | null | false | undefined)[]) => {
  const a = pr.filter((x): x is Parca => !!x).sort((x, y) => y.uz - x.uz);
  return <g>{a.map((x, i) => <g key={i}>{x.n}</g>)}</g>;
};
/** dünya noktalarının kamera derinliği (en yakın / en uzak) */
export const derinlik = (c: C, pts: V3[], tur: "min" | "max" | "ort" = "ort") => {
  const d = pts.map((p) => c.d(...p));
  return tur === "min" ? Math.min(...d) : tur === "max" ? Math.max(...d) : d.reduce((a, b) => a + b, 0) / d.length;
};
