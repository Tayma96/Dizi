// Kırmızı Düğme · 2D çizim, 3D hareket: matematik ve geometri yardımcıları.
// Görünmez 3D iskelet → kamera izdüşümü → 2D şekiller (dış zarf, kapsül, halka).
export type V3 = [number, number, number];
export type M3 = number[]; // satır öncelikli 3x3
export type P2 = { x: number; y: number };
export type Pr = P2 & { z: number; s: number }; // s: metre başına piksel (bu derinlikte)

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mMul = (a: M3, b: M3): M3 => {
  const r: number[] = new Array(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
};
export const mAp = (m: M3, v: V3): V3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
export const mT = (m: M3): M3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
export const rotX = (a: number): M3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [1, 0, 0, 0, c, -s, 0, s, c];
};
export const rotY = (a: number): M3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
export const rotZ = (a: number): M3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};
export const mMulN = (...ms: M3[]) => ms.reduce((a, b) => mMul(a, b));
/** Sütunları x,y,z eksenleri olan dönüş matrisi (z ve y'den, dikleştirilmiş). */
export const cerceve = (yEks: V3, zEks: V3): M3 => {
  const z = norm(zEks);
  const x = norm(cross(yEks, z));
  const y = cross(z, x);
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
};
export const sutun = (m: M3, i: number): V3 => [m[i], m[3 + i], m[6 + i]];

export type Kamera = { poz: V3; sag: V3; yuk: V3; ileri: V3; f: number; cx: number; cy: number; ref?: { p: V3; x: number; y: number; s: number } };
export const kamera = (poz: V3, hedef: V3, fovDeg: number, W: number, H: number, roll = 0): Kamera => {
  const ileri = norm(sub(hedef, poz));
  let sag = norm(cross(ileri, [0, 1, 0]));
  let yuk = cross(sag, ileri);
  if (roll) {
    const c = Math.cos(roll), s = Math.sin(roll);
    const s2 = add(scl(sag, c), scl(yuk, s));
    yuk = add(scl(yuk, c), scl(sag, -s));
    sag = s2;
  }
  const f = H / 2 / Math.tan((fovDeg * Math.PI) / 360);
  return { poz, sag, yuk, ileri, f, cx: W / 2, cy: H / 2 };
};
export const proj = (k: Kamera, p: V3): Pr => {
  const d = sub(p, k.poz);
  const z = Math.max(0.05, dot(d, k.ileri));
  if (k.ref) {
    // düz (2D) çizim: karakter perspektifle bozulmaz; yalnız konumu perspektiften gelir
    const q = sub(p, k.ref.p);
    return { x: k.ref.x + dot(q, k.sag) * k.ref.s, y: k.ref.y - dot(q, k.yuk) * k.ref.s, z, s: k.ref.s };
  }
  const s = k.f / z;
  return { x: k.cx + dot(d, k.sag) * s, y: k.cy - dot(d, k.yuk) * s, z, s };
};
/** Karakteri düz çizmek için: verilen noktanın ölçeğinde paralel izdüşüm */
export const duzKamera = (k: Kamera, p: V3): Kamera => {
  const r = proj({ ...k, ref: undefined }, p);
  return { ...k, ref: { p, x: r.x, y: r.y, s: r.s } };
};
export const kameraya = (k: Kamera, p: V3): V3 => (k.ref ? scl(k.ileri, -1) : norm(sub(k.poz, p)));

/** Dışbükey zarf (Andrew). */
export const zarf = (pts: P2[]): P2[] => {
  const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const cr = (o: P2, a: P2, b: P2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lo: P2[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: P2[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
/** Chaikin yumuşatma (kapalı). */
export const yumusat = (pts: P2[], n = 2): P2[] => {
  let p = pts;
  for (let k = 0; k < n; k++) {
    const q: P2[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      q.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
      q.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    p = q;
  }
  return p;
};
/** İki daire arasında konik kapsül (kol, bacak, parmak). */
export const kapsul = (A: P2, ra: number, B: P2, rb: number, n = 14): P2[] => {
  const dx = B.x - A.x, dy = B.y - A.y;
  const d = Math.hypot(dx, dy);
  const daire = (C: P2, r: number) =>
    Array.from({ length: n * 2 }, (_, i) => ({ x: C.x + r * Math.cos((i / (n * 2)) * Math.PI * 2), y: C.y + r * Math.sin((i / (n * 2)) * Math.PI * 2) }));
  if (d <= Math.abs(ra - rb) + 0.01) return ra >= rb ? daire(A, ra) : daire(B, rb);
  const phi = Math.atan2(dy, dx);
  const al = Math.acos(clamp((ra - rb) / d, -1, 1));
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = phi + al - (2 * al * i) / n;
    out.push({ x: B.x + rb * Math.cos(t), y: B.y + rb * Math.sin(t) });
  }
  for (let i = 0; i <= n; i++) {
    const t = phi - al - ((2 * Math.PI - 2 * al) * i) / n;
    out.push({ x: A.x + ra * Math.cos(t), y: A.y + ra * Math.sin(t) });
  }
  return out;
};
export const yol = (p: P2[], kapali = true) =>
  p.length ? "M" + p.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("L") + (kapali ? "Z" : "") : "";
/** Pürüzsüz açık eğri (Catmull-Rom → Bezier). */
export const egri = (p: P2[]) => {
  if (p.length < 3) return yol(p, false);
  let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    const c1 = { x: b.x + (c.x - a.x) / 6, y: b.y + (c.y - a.y) / 6 };
    const c2 = { x: c.x - (e.x - b.x) / 6, y: c.y - (e.y - b.y) / 6 };
    d += `C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
  }
  return d;
};
export const merkez = (p: P2[]): P2 => {
  let x = 0, y = 0;
  for (const q of p) { x += q.x; y += q.y; }
  return { x: x / p.length, y: y / p.length };
};
export const yaricap = (p: P2[]) => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const q of p) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  return Math.min(x1 - x0, y1 - y0) / 2;
};

// Zamanlama
export const yumus = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const yumus5 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));
export const geriTasma = (t: number, k = 1.6) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const u = t - 1;
  return 1 + (k + 1) * u * u * u + k * u * u;
};
export const ara = (f: number, a: number, b: number) => clamp((f - a) / (b - a), 0, 1);
