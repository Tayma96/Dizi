// Kırmızı Düğme · Motokurye (beyaz oda hâli), 2D çizim + görünmez 3D iskelet.
// Tarz yönü: kalın net siyah kontur, düz renk, tek tonlu sert gölge (Batı çizgi dizisi).
// Her parça her karede kameranın açısından yeniden "çizilir": dönüş, kısalma (foreshortening), derinlik sırası.
import React from "react";
import {
  V3, M3, P2, Pr, Kamera, add, sub, scl, dot, norm, cross, lerp, clamp, mAp, mMulN, mT, rotX, rotY, rotZ,
  cerceve, sutun, proj, kameraya, zarf, yumusat, kapsul, yol, egri, yaricap,
} from "./uc";
import { Bas25D, type BasEk } from "../rig/head25d";
import { OUT } from "../rig/face";
import type { Emotion, Look, Viseme } from "../rig/types";

export type Kol = { on: number; yan: number; dirsek: number; burgu: number; bilek: number; kivrim: number; ic: number };
export type Bacak = { on: number; yan: number; diz: number; bilek: number };
export type El = { w: number; parmak: V3; avuc: V3 }; // karakter uzayında; w>0 ise el yönü buna çekilir
export type Poz = {
  kok: V3; yaw: number; kalcaY: number; kalcaBur: number; kalcaYan: number;
  /** bütün bedenin eğilmesi: yatX = -π/2 sırtüstü yatış, 0 dik; yatY = uzun eksen çevresinde yuvarlanma (yan yatış) */
  yatX: number; yatY: number;
  belEg: number; belBur: number; belYan: number; gogusEg: number; gogusBur: number;
  basYaw: number; basEg: number; basYan: number;
  kolL: Kol; kolR: Kol; bacL: Bacak; bacR: Bacak; elL: El; elR: El;
  gozX: number; gozY: number; kirp: number; kas: number; agiz: number;
};

const kol0: Kol = { on: 0.06, yan: 0.1, dirsek: 0.28, burgu: 0.25, bilek: 0.1, kivrim: 0.45, ic: 0 };
const bac0: Bacak = { on: 0, yan: 0.03, diz: 0.03, bilek: -0.03 };
const el0: El = { w: 0, parmak: [0, -1, 0], avuc: [0, 0, 1] };
export const POZ0: Poz = {
  kok: [0, 0, 0], yaw: 0, kalcaY: 0.94, yatX: 0, yatY: 0, kalcaBur: 0, kalcaYan: 0,
  belEg: 0.02, belBur: 0, belYan: 0, gogusEg: 0.02, gogusBur: 0,
  basYaw: 0, basEg: 0.04, basYan: 0,
  kolL: { ...kol0 }, kolR: { ...kol0 }, bacL: { ...bac0 }, bacR: { ...bac0 }, elL: { ...el0 }, elR: { ...el0 },
  gozX: 0, gozY: 0, kirp: 0, kas: 0, agiz: 0,
};
const kar = (a: any, b: any, t: number): any => {
  if (typeof a === "number") return lerp(a, b, t);
  if (Array.isArray(a)) return a.map((x, i) => lerp(x, b[i], t));
  const o: any = {};
  for (const key in a) o[key] = kar(a[key], b[key], t);
  return o;
};
export const pozKar = (a: Poz, b: Poz, t: number): Poz => kar(a, b, t);
type PozGirdi = Partial<Omit<Poz, "kolL" | "kolR" | "bacL" | "bacR" | "elL" | "elR">> & { kolL?: Partial<Kol>; kolR?: Partial<Kol>; bacL?: Partial<Bacak>; bacR?: Partial<Bacak>; elL?: Partial<El>; elR?: Partial<El> };
export const poz = (d: PozGirdi, temel: Poz = POZ0): Poz => ({
  ...temel, ...d,
  kolL: { ...temel.kolL, ...(d.kolL || {}) }, kolR: { ...temel.kolR, ...(d.kolR || {}) },
  bacL: { ...temel.bacL, ...(d.bacL || {}) }, bacR: { ...temel.bacR, ...(d.bacR || {}) },
  elL: { ...temel.elL, ...(d.elL || {}) }, elR: { ...temel.elR, ...(d.elR || {}) },
});

// ---------- İskelet (ileri kinematik) ----------
export type Fr = { p: V3; R: M3 };
export const Lp = (f: Fr, v: V3): V3 => add(f.p, mAp(f.R, v));
export type Iskelet = ReturnType<typeof iskelet>;
export type IskeletGeo = { omuzX: number; omuzY: number; kalcaX: number };
export const GEO0: IskeletGeo = { omuzX: 0.162, omuzY: 0.098, kalcaX: 0.093 };
export function iskelet(P: Poz, G: IskeletGeo = GEO0) {
  const R0 = rotY(P.yaw);
  const pel: Fr = { p: add(P.kok, [0, P.kalcaY, 0]), R: mMulN(R0, rotX(P.yatX), rotY(P.yatY), rotY(P.kalcaBur), rotZ(P.kalcaYan)) };
  const bel: Fr = { p: Lp(pel, [0, 0.15, 0]), R: mMulN(pel.R, rotY(P.belBur), rotX(P.belEg), rotZ(P.belYan)) };
  const gog: Fr = { p: Lp(bel, [0, 0.18, 0]), R: mMulN(bel.R, rotY(P.gogusBur), rotX(P.gogusEg)) };
  const boyun: Fr = { p: Lp(gog, [0, 0.15, -0.012]), R: mMulN(gog.R, rotY(P.basYaw * 0.3), rotX(P.basEg * 0.35)) };
  const basKok = Lp(boyun, [0, 0.075, 0.004]);
  const basR = mMulN(gog.R, rotY(P.basYaw), rotX(P.basEg), rotZ(P.basYan));
  const bas: Fr = { p: add(basKok, mAp(basR, [0, 0.135, 0.012])), R: basR };
  const kol = (s: number, k: Kol, el: El) => {
    const omuz = Lp(gog, [s * G.omuzX, G.omuzY, -0.016]);
    const Ru = mMulN(gog.R, rotY(-s * k.ic), rotZ(s * k.yan), rotX(-k.on));
    const dirsek = add(omuz, mAp(Ru, [0, -0.29, 0]));
    const Rf = mMulN(Ru, rotX(-k.dirsek));
    const bilek = add(dirsek, mAp(Rf, [0, -0.255, 0]));
    let Rh = mMulN(Rf, rotY(-s * Math.PI / 2 + s * k.burgu), rotX(-k.bilek));
    if (el.w > 0) {
      const Ro = mMulN(R0, cerceve(scl(el.parmak, -1), el.avuc));
      const y = norm(add(scl(sutun(Rh, 1), 1 - el.w), scl(sutun(Ro, 1), el.w)));
      const z = norm(add(scl(sutun(Rh, 2), 1 - el.w), scl(sutun(Ro, 2), el.w)));
      Rh = cerceve(y, z);
    }
    return { omuz, dirsek, bilek, Ru, Rf, el: { p: bilek, R: Rh } as Fr, kivrim: k.kivrim, s };
  };
  const bacak = (s: number, b: Bacak) => {
    const kalca = Lp(pel, [s * G.kalcaX, -0.05, 0]);
    const Rt = mMulN(pel.R, rotZ(s * b.yan), rotX(-b.on));
    const diz = add(kalca, mAp(Rt, [0, -0.42, 0]));
    const Rs = mMulN(Rt, rotX(b.diz));
    const ayak = add(diz, mAp(Rs, [0, -0.395, 0]));
    return { kalca, diz, ayak, ayakR: { p: ayak, R: mMulN(Rs, rotX(b.bilek)) } as Fr, s };
  };
  return { R0, pel, bel, gog, boyun, basKok, bas, kolL: kol(1, P.kolL, P.elL), kolR: kol(-1, P.kolR, P.elR), bacL: bacak(1, P.bacL), bacR: bacak(-1, P.bacR) };
}

// ---------- Renk ve çizgi ----------
export const MUR = OUT;
export const RENK = {
  ten: "#e6b48c", tenG: "#cc9870", tenK: "#a8744f",
  sac: "#2b221e", sacG: "#17110e", sacIz: "#4a3c34",
  mont: "#18a39a", montG: "#11807a", omuz: "#2a333a", omuzG: "#1b2227",
  pant: "#353b44", pantG: "#23272e", ayk: "#22252a", aykG: "#131518", taban: "#ebe7df", tabanG: "#b8b2a7",
  serit: "#dbe4e7", seritG: "#9fb0b5", iris: "#3e2a1c", beyaz: "#f5f2ec", agiz: "#5a2422",
};

export type Palet = { ten: string; tenG: string; tenK: string; tirnak?: string };
export type Ctx = { k: Kamera; isik: V3; uid: string; n: { i: number }; kalin: number; r: Palet };
export const cizgi = (c: Ctx, s: number, kat = 1) => clamp(0.0047 * s * c.kalin, 1.4, 10) * kat;
export const id = (c: Ctx, ad: string) => `${c.uid}-${ad}-${c.n.i++}`;

/** Düz renk + sert gölge hilali + kontur. Gölge: şeklin ışığa kaydırılmış kopyası dışında kalan kısım. */
export function Sekil({ c, pts, renk, golge, p3, kontur = 1, golgeKat = 1, cocuk }: {
  c: Ctx; pts: P2[]; renk: string; golge: string; p3: V3; kontur?: number; golgeKat?: number; cocuk?: React.ReactNode;
}) {
  if (pts.length < 3) return null;
  const d = yol(pts);
  const a = proj(c.k, p3), b = proj(c.k, add(p3, scl(c.isik, 0.1)));
  let dx = b.x - a.x, dy = b.y - a.y;
  const l = Math.hypot(dx, dy);
  const v = kameraya(c.k, p3);
  const ld = dot(c.isik, v);
  const r = yaricap(pts);
  const kk = clamp(0.2 + 0.5 * Math.sqrt(Math.max(0, 1 - ld * ld)) + 0.55 * Math.max(0, -ld), 0.12, 1.25) * golgeKat;
  if (l > 1e-3) { dx = (dx / l) * r * kk; dy = (dy / l) * r * kk; } else { dx = 0; dy = 0; }
  const cid = id(c, "k");
  return (
    <g>
      <clipPath id={cid}><path d={d} /></clipPath>
      <path d={d} fill={golge} />
      <g clipPath={`url(#${cid})`}>
        <path d={d} fill={renk} transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`} />
        {cocuk}
      </g>
      {kontur > 0 && <path d={d} fill="none" stroke={MUR} strokeWidth={cizgi(c, a.s, kontur)} strokeLinejoin="round" />}
    </g>
  );
}

export const halka = (f: Fr, mer: V3, rx: number, rz: number, n = 18, arkaK = 1) => {
  const pts: V3[] = [], nr: V3[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const z = Math.cos(t) * rz * (Math.cos(t) < 0 ? arkaK : 1);
    const x = Math.sin(t) * rx;
    pts.push(Lp(f, add(mer, [x, 0, z])));
    nr.push(norm(mAp(f.R, [x / (rx * rx), 0, z / (rz * rz)])));
  }
  return { pts, nr };
};
/** Halkanın kameraya bakan en uzun kesintisiz yayı. */
export const gorunurYay = (c: Ctx, pts: V3[], nr: V3[], esik = 0): Pr[] => {
  const n = pts.length;
  const g = pts.map((p, i) => dot(nr[i], kameraya(c.k, p)) > esik);
  if (g.every(Boolean)) return [...pts, pts[0]].map((p) => proj(c.k, p));
  let en: number[] = [], cur: number[] = [];
  const bas = g.indexOf(false);
  if (bas < 0) return [];
  for (let j = 1; j <= n; j++) {
    const i = (bas + j) % n;
    if (g[i]) cur.push(i); else { if (cur.length > en.length) en = cur; cur = []; }
  }
  if (cur.length > en.length) en = cur;
  return en.map((i) => proj(c.k, pts[i]));
};
export const uzvaHalka = (a: V3, b: V3, t: number, r: number, n = 16) => {
  const u = norm(sub(b, a));
  const v = norm(cross(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const w = cross(u, v);
  const c = add(a, scl(sub(b, a), t));
  const pts: V3[] = [], nr: V3[] = [];
  for (let i = 0; i < n; i++) {
    const th = (i / n) * Math.PI * 2;
    const d = add(scl(v, Math.cos(th)), scl(w, Math.sin(th)));
    pts.push(add(c, scl(d, r))); nr.push(d);
  }
  return { pts, nr };
};
export const kap = (c: Ctx, a: V3, ra: number, b: V3, rb: number, n = 14) => {
  const A = proj(c.k, a), B = proj(c.k, b);
  return kapsul(A, ra * A.s, B, rb * B.s, n);
};

// ---------- Birleşik kontur: parçalar tek gövde gibi (eklem yerinde dikiş/boru izi yok) ----------
export type Parca = { pts: P2[]; renk: string; golge: string; p3: V3; kat?: number; cocuk?: React.ReactNode };
export function Birlesik({ c, parcalar, s, ic, maske }: { c: Ctx; parcalar: Parca[]; s: number; ic?: React.ReactNode; maske?: React.ReactNode }) {
  const w = cizgi(c, s);
  const mid = maske ? id(c, "m") : "";
  return (
    <g>
      {maske ? <mask id={mid} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={6000} height={6000}><rect x={-2000} y={-2000} width={6000} height={6000} fill="#fff" />{maske}</mask> : null}
      <g mask={maske ? `url(#${mid})` : undefined}>
        {parcalar.map((p, i) => <path key={`o${i}`} d={yol(p.pts)} fill={MUR} stroke={MUR} strokeWidth={w * 2} strokeLinejoin="round" />)}
      </g>
      {parcalar.map((p, i) => <Sekil key={`f${i}`} c={c} pts={p.pts} renk={p.renk} golge={p.golge} p3={p.p3} kontur={0} golgeKat={p.kat ?? 1} cocuk={p.cocuk} />)}
      {ic}
    </g>
  );
}

// ---------- Çizilmiş uzuv: kas/kumaş profili (boru değil) ----------
export type Profil = [number, number][];
const profilR = (p: Profil, t: number) => {
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
  return p[p.length - 1][1];
};
export const PROFIL = {
  ustKol: [[0, 1], [0.3, 1.05], [0.72, 0.92], [1, 0.87]] as Profil,
  onKol: [[0, 0.96], [0.22, 1.07], [0.75, 0.86], [1, 0.8]] as Profil,
  uyluk: [[0, 1], [0.35, 0.98], [0.8, 0.8], [1, 0.76]] as Profil,
};
/** a→b uzvu, yarıçap profili ile; kenar çizgileri (vurgu için) de döner */
export const uzuv = (c: Ctx, a: V3, b: V3, r0: number, prof: Profil, n = 14) => {
  const A = proj(c.k, a), B = proj(c.k, b);
  const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy);
  const rAt = (t: number) => profilR(prof, t) * r0 * lerp(A.s, B.s, t);
  const ux = L > 1e-3 ? dx / L : 1, uy = L > 1e-3 ? dy / L : 0, nx = -uy, ny = ux;
  const sol: P2[] = [], sag: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, cx = A.x + dx * t, cy = A.y + dy * t, r = rAt(t);
    sol.push({ x: cx + nx * r, y: cy + ny * r }); sag.push({ x: cx - nx * r, y: cy - ny * r });
  }
  const kap1: P2[] = [], kap0: P2[] = [];
  const rB = rAt(1), rA = rAt(0), a0 = Math.atan2(ny, nx);
  for (let i = 1; i < 10; i++) { const t = a0 - (Math.PI * i) / 10; kap1.push({ x: B.x + Math.cos(t) * rB, y: B.y + Math.sin(t) * rB }); }
  for (let i = 1; i < 10; i++) { const t = a0 + Math.PI - (Math.PI * i) / 10; kap0.push({ x: A.x + Math.cos(t) * rA, y: A.y + Math.sin(t) * rA }); }
  return { pts: [...sol, ...kap1, ...[...sag].reverse(), ...kap0], sol, sag, n: { x: nx, y: ny } };
};
/** Işığın tersindeki kenar çizgisini kalınlaştır (elle çizilmiş mürekkep hissi) */
export const vurguKenar = (c: Ctx, u: ReturnType<typeof uzuv>, p3: V3, s: number) => {
  const a = proj(c.k, p3), b = proj(c.k, add(p3, scl(c.isik, 0.1)));
  const lx = b.x - a.x, ly = b.y - a.y;
  const kenar = u.n.x * lx + u.n.y * ly < 0 ? u.sol : u.sag;
  return <path d={egri(kenar)} fill="none" stroke={MUR} strokeWidth={cizgi(c, s, 1.05)} strokeLinecap="round" />;
};
/** Kapalı şeklin gölge tarafındaki dış hattını kalınlaştır */
export function Vurgu({ c, pts, p3, s, kat = 1 }: { c: Ctx; pts: P2[]; p3: V3; s: number; kat?: number }) {
  const a = proj(c.k, p3), b = proj(c.k, add(p3, scl(c.isik, 0.1)));
  let lx = b.x - a.x, ly = b.y - a.y;
  const l = Math.hypot(lx, ly) || 1; lx /= l; ly /= l;
  let mx = 0, my = 0; for (const q of pts) { mx += q.x; my += q.y; } mx /= pts.length; my /= pts.length;
  const parcalar: P2[][] = []; let cur: P2[] = [];
  for (let i = 0; i <= pts.length; i++) {
    const q = pts[i % pts.length];
    const nx = q.x - mx, ny = q.y - my, nl = Math.hypot(nx, ny) || 1;
    if ((nx * lx + ny * ly) / nl < -0.25) cur.push(q); else { if (cur.length > 2) parcalar.push(cur); cur = []; }
  }
  if (cur.length > 2) parcalar.push(cur);
  return <g>{parcalar.map((p, i) => <path key={i} d={egri(p)} fill="none" stroke={MUR} strokeWidth={cizgi(c, s, kat)} strokeLinecap="round" />)}</g>;
}

// ---------- Baş: 7/24'ün her açıdan dönen başı (duygu, dudak, göz, saç) ----------
export const BAS_OLCEK = 1.28; // çizgi dizisi oranı: baş gerçekten biraz büyük
export type BasDurum = { emotion?: Emotion; viseme?: Viseme | null; kapali?: number; lookX?: number; lookY?: number };
export function BasMontaj({ c, J, look, d, erkek = 1, ek, olcek = BAS_OLCEK }: { c: Ctx; J: Iskelet; look: Look; d: BasDurum; erkek?: number; ek?: BasEk; olcek?: number }) {
  const H = J.bas;
  const c0 = proj(c.k, H.p);
  const camH = mAp(mT(H.R), kameraya(c.k, H.p));
  const aci = (Math.atan2(-camH[0], camH[2]) * 180) / Math.PI;
  const up = proj(c.k, add(H.p, mAp(H.R, [0, 0.1, 0])));
  const roll = (Math.atan2(up.x - c0.x, -(up.y - c0.y)) * 180) / Math.PI;
  const sc = c0.s * 0.001 * olcek;
  // kamera yukarıdan bakınca baş hafif basık görünür
  const bas = clamp(1 - Math.abs(camH[1]) * 0.18, 0.85, 1);
  return (
    <g transform={`translate(${c0.x.toFixed(1)} ${c0.y.toFixed(1)}) rotate(${roll.toFixed(2)}) scale(${sc.toFixed(4)} ${(sc * bas).toFixed(4)}) translate(-200 -192)`}>
      <Bas25D look={look} erkek={erkek} ek={ek} aci={aci} emotion={d.emotion ?? "notr"} viseme={d.viseme ?? null} kapali={d.kapali ?? 0} lookX={d.lookX ?? 0} lookY={d.lookY ?? 0} isik={1} uid={`${c.uid}-bas`} />
    </g>
  );
}

// ---------- El ----------
export function El2({ c, k }: { c: Ctx; k: Iskelet["kolL"] }) {
  const H = k.el;
  const W = (v: V3) => Lp(H, v);
  const ts = k.s;
  const avuc3: V3[] = [];
  for (const [x, y] of [[-0.026, 0], [0.026, 0], [-0.036, -0.045], [0.038, -0.045], [-0.034, -0.084], [0.036, -0.084], [0, -0.088]] as [number, number][])
    for (const z of [-0.012, 0.014]) avuc3.push([x * ts, y, z]);
  const avucMer = W([0, -0.045, 0]);
  const sEl = proj(c.k, avucMer).s;
  const parcalar: (Parca & { d: number })[] = [];
  parcalar.push({ d: proj(c.k, avucMer).z, pts: yumusat(zarf(avuc3.map((v) => proj(c.k, W(v)))), 1), renk: c.r.ten, golge: c.r.tenG, p3: avucMer });
  const kv = k.kivrim;
  const parmaklar: [number, number, number, number][] = [[0.025, 0.044, 0.037, 0.0], [0.0085, 0.049, 0.042, 0.08], [-0.0085, 0.046, 0.039, 0.18], [-0.024, 0.037, 0.031, 0.32]];
  const ince: React.ReactNode[] = [];
  parmaklar.forEach(([x, l1, l2, ek], i) => {
    const kk = kv * (1 + ek) + ek * 0.25;
    const a: V3 = [x * ts, -0.08, 0.003];
    const b: V3 = add(a, [x * ts * 0.12, -Math.cos(kk) * l1, Math.sin(kk) * l1]);
    const e: V3 = add(b, [0, -Math.cos(kk * 2.1) * l2, Math.sin(kk * 2.1) * l2]);
    const Aw = W(a), Bw = W(b), Ew = W(e);
    const pA = proj(c.k, Aw), pB = proj(c.k, Bw), pE = proj(c.k, Ew);
    const p1 = kapsul(pA, 0.0118 * pA.s, pB, 0.0108 * pB.s, 8), p2 = kapsul(pB, 0.0108 * pB.s, pE, 0.0094 * pE.s, 8);
    parcalar.push({ d: pB.z - 0.004, pts: p1, renk: c.r.ten, golge: c.r.tenG, p3: Bw });
    parcalar.push({ d: pE.z - 0.004, pts: p2, renk: c.r.ten, golge: c.r.tenG, p3: Ew,
      cocuk: c.r.tirnak ? <circle cx={pE.x} cy={pE.y} r={0.0075 * pE.s} fill={c.r.tirnak} /> : null });
    if (i > 0) ince.push(<path key={`i${i}`} d={egri([pA, pB, pE])} fill="none" stroke={c.r.tenK} strokeWidth={cizgi(c, sEl, 0.32)} strokeLinecap="round" transform={`translate(${((ts * (pA.x - proj(c.k, W([0, -0.08, 0])).x)) > 0 ? 1 : -1) * 0.0105 * sEl * 0} 0)`} />);
  });
  const t0: V3 = [ts * 0.033, -0.022, 0.012];
  const t1 = add(t0, scl(norm([ts * 0.45, -0.65, 0.5 + kv * 0.3]), 0.04));
  const t2 = add(t1, scl(norm([ts * 0.12, -0.72, 0.6 + kv * 0.5]), 0.032));
  const T0 = proj(c.k, W(t0)), T1 = proj(c.k, W(t1)), T2 = proj(c.k, W(t2));
  parcalar.push({ d: T1.z - 0.006, pts: kapsul(T0, 0.016 * T0.s, T1, 0.012 * T1.s, 8), renk: c.r.ten, golge: c.r.tenG, p3: W(t1) });
  parcalar.push({ d: T2.z - 0.006, pts: kapsul(T1, 0.012 * T1.s, T2, 0.0098 * T2.s, 8), renk: c.r.ten, golge: c.r.tenG, p3: W(t2) });
  parcalar.sort((a, b) => b.d - a.d);
  return <Birlesik c={c} parcalar={parcalar} s={sEl * 0.8} ic={<g opacity={0.7}>{ince}</g>} />;
}

// ---------- Ayak: spor ayakkabı, babet, terlik, delik çorap ----------
export type AyakTip = { tip: "spor" | "babet" | "terlik" | "corap"; renk: string; g: string; taban?: string; tabanG?: string };
export function Ayakkabi({ c, f, t }: { c: Ctx; f: Fr; t: AyakTip }) {
  const W = (v: V3) => Lp(f, v);
  const P = (pts: V3[], n = 1) => yumusat(zarf(pts.map((v) => proj(c.k, W(v)))), n);
  const plan: [number, number][] = [[-0.065, 0.032], [-0.02, 0.043], [0.06, 0.05], [0.13, 0.043], [0.175, 0.03], [0.19, 0.0]];
  if (t.tip === "spor" || t.tip === "babet") {
    const babet = t.tip === "babet";
    const taban3: V3[] = [], ust3: V3[] = [];
    const k = babet ? 0.88 : 1;
    for (const [z, w] of plan) for (const sx of [-1, 1]) {
      taban3.push([sx * w * 1.04 * k, -0.082, z * 1.02 * k - 0.002], [sx * w * 1.04 * k, babet ? -0.072 : -0.06, z * 1.02 * k - 0.002]);
      ust3.push([sx * w * k, babet ? -0.074 : -0.062, z * k]);
    }
    const ustN: V3[] = babet
      ? [[0.036, -0.03, -0.04], [-0.036, -0.03, -0.04], [0, -0.028, -0.06], [0.034, -0.04, 0.07], [-0.034, -0.04, 0.07], [0, -0.05, 0.15]]
      : [[0.042, 0.035, -0.04], [-0.042, 0.035, -0.04], [0, 0.04, -0.065], [0, 0.04, 0.01], [0.04, 0.0, 0.06], [-0.04, 0.0, 0.06], [0.03, -0.03, 0.14], [-0.03, -0.03, 0.14], [0, -0.035, 0.165]];
    ust3.push(...ustN);
    const agiz = babet ? P([[0.03, -0.03, -0.035], [-0.03, -0.03, -0.035], [0, -0.03, -0.055], [0, -0.034, 0.06], [0.026, -0.036, 0.04], [-0.026, -0.036, 0.04]]) : P([[0.036, 0.04, -0.035], [-0.036, 0.04, -0.035], [0, 0.042, -0.06], [0, 0.042, -0.005]]);
    return (
      <g>
        <Sekil c={c} pts={P(taban3)} renk={t.taban ?? t.renk} golge={t.tabanG ?? t.g} p3={W([0, -0.07, 0.06])} kontur={0.8} />
        <Sekil c={c} pts={P(ust3)} renk={t.renk} golge={t.g} p3={W([0, -0.02, 0.05])} kontur={0.9} />
        <path d={yol(agiz)} fill={babet ? c.r.tenG : "#0b0c0e"} opacity={babet ? 0.9 : 0.6} />
      </g>
    );
  }
  // çıplak ayak / çorap: ayak biçimi
  const ayak3: V3[] = [];
  for (const [z, w] of plan) for (const sx of [-1, 1]) ayak3.push([sx * w * 0.92, -0.078, z * 0.93], [sx * w * 0.8, -0.05, z * 0.9]);
  ayak3.push([0.035, 0.03, -0.035], [-0.035, 0.03, -0.035], [0, 0.03, 0.0], [0.03, -0.02, 0.08], [-0.03, -0.02, 0.08]);
  const ayak = P(ayak3);
  if (t.tip === "corap") {
    const delik = proj(c.k, W([0.02 * (f.R[0] > 0 ? 1 : 1), -0.055, 0.17]));
    return (
      <g>
        <Sekil c={c} pts={ayak} renk={t.renk} golge={t.g} p3={W([0, -0.04, 0.05])} kontur={0.85} />
        <ellipse cx={delik.x} cy={delik.y} rx={0.011 * delik.s} ry={0.008 * delik.s} fill={c.r.ten} stroke={MUR} strokeWidth={cizgi(c, delik.s, 0.4)} />
      </g>
    );
  }
  // terlik: taban + üst bant, ayak çıplak
  const taban3: V3[] = [];
  for (const [z, w] of plan) for (const sx of [-1, 1]) taban3.push([sx * w * 1.05, -0.084, z * 1.04], [sx * w * 1.05, -0.074, z * 1.04]);
  const bant = P([[0.052, -0.07, 0.03], [-0.052, -0.07, 0.03], [0.05, -0.07, 0.11], [-0.05, -0.07, 0.11], [0.04, -0.02, 0.06], [-0.04, -0.02, 0.06], [0, -0.012, 0.08]]);
  const parmak = [0.03, 0.012, -0.006, -0.022].map((x, i) => proj(c.k, W([x, -0.065, 0.175 - i * 0.008])));
  return (
    <g>
      <Sekil c={c} pts={P(taban3)} renk={t.renk} golge={t.g} p3={W([0, -0.08, 0.06])} kontur={0.8} />
      <Sekil c={c} pts={ayak} renk={c.r.ten} golge={c.r.tenG} p3={W([0, -0.04, 0.05])} kontur={0.85} />
      {parmak.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={0.006 * p.s} fill="none" stroke={c.r.tenK} strokeWidth={cizgi(c, p.s, 0.35)} />)}
      <Sekil c={c} pts={bant} renk={t.renk} golge={t.g} p3={W([0, -0.04, 0.07])} kontur={0.85} />
    </g>
  );
}

/** Zemin gölgesi (ayak altları + gövde altı). */
export function ZeminGolge({ P, k }: { P: Poz; k: Kamera }) {
  const J = iskelet(P);
  const el = (c: V3, rx: number, rz: number, op: number, key: string) => {
    const pts = Array.from({ length: 24 }, (_, i) => {
      const t = (i / 24) * Math.PI * 2;
      return proj(k, [c[0] + Math.cos(t) * rx, 0.001, c[2] + Math.sin(t) * rz]);
    });
    return <path key={key} d={yol(pts)} fill="#1d1a17" opacity={op} />;
  };
  const yer = (p: V3) => clamp(1 - p[1] / 0.35, 0, 1);
  const aL = Lp(J.bacL.ayakR, [0, 0, 0.06]), aR = Lp(J.bacR.ayakR, [0, 0, 0.06]);
  return (
    <g>
      {el([J.pel.p[0] - 0.04, 0, J.pel.p[2] - 0.02], 0.34, 0.2, 0.1, "g")}
      {el(aL, 0.08, 0.14, 0.28 * yer(J.bacL.ayak), "l")}
      {el(aR, 0.08, 0.14, 0.28 * yer(J.bacR.ayak), "r")}
    </g>
  );
}
