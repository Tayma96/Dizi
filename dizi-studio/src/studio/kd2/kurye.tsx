// Kırmızı Düğme · Motokurye (beyaz oda hâli), 2D çizim + görünmez 3D iskelet.
// Tarz yönü: kalın net siyah kontur, düz renk, tek tonlu sert gölge (Batı çizgi dizisi).
// Her parça her karede kameranın açısından yeniden "çizilir": dönüş, kısalma (foreshortening), derinlik sırası.
import React from "react";
import {
  V3, M3, P2, Pr, Kamera, add, sub, scl, dot, norm, cross, lerp, clamp, mAp, mMulN, mT, rotX, rotY, rotZ,
  cerceve, sutun, proj, kameraya, zarf, yumusat, kapsul, yol, egri, yaricap,
} from "./uc";
import { Bas25D } from "../rig/head25d";
import { OUT } from "../rig/face";
import type { Emotion, Look, Viseme } from "../rig/types";

export type Kol = { on: number; yan: number; dirsek: number; burgu: number; bilek: number; kivrim: number; ic: number };
export type Bacak = { on: number; yan: number; diz: number; bilek: number };
export type El = { w: number; parmak: V3; avuc: V3 }; // karakter uzayında; w>0 ise el yönü buna çekilir
export type Poz = {
  kok: V3; yaw: number; kalcaY: number; kalcaBur: number; kalcaYan: number;
  belEg: number; belBur: number; belYan: number; gogusEg: number; gogusBur: number;
  basYaw: number; basEg: number; basYan: number;
  kolL: Kol; kolR: Kol; bacL: Bacak; bacR: Bacak; elL: El; elR: El;
  gozX: number; gozY: number; kirp: number; kas: number; agiz: number;
};

const kol0: Kol = { on: 0.06, yan: 0.1, dirsek: 0.28, burgu: 0.25, bilek: 0.1, kivrim: 0.45, ic: 0 };
const bac0: Bacak = { on: 0, yan: 0.03, diz: 0.03, bilek: -0.03 };
const el0: El = { w: 0, parmak: [0, -1, 0], avuc: [0, 0, 1] };
export const POZ0: Poz = {
  kok: [0, 0, 0], yaw: 0, kalcaY: 0.94, kalcaBur: 0, kalcaYan: 0,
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
type Fr = { p: V3; R: M3 };
const Lp = (f: Fr, v: V3): V3 => add(f.p, mAp(f.R, v));
export type Iskelet = ReturnType<typeof iskelet>;
export function iskelet(P: Poz) {
  const R0 = rotY(P.yaw);
  const pel: Fr = { p: add(P.kok, [0, P.kalcaY, 0]), R: mMulN(R0, rotY(P.kalcaBur), rotZ(P.kalcaYan)) };
  const bel: Fr = { p: Lp(pel, [0, 0.15, 0]), R: mMulN(pel.R, rotY(P.belBur), rotX(P.belEg), rotZ(P.belYan)) };
  const gog: Fr = { p: Lp(bel, [0, 0.18, 0]), R: mMulN(bel.R, rotY(P.gogusBur), rotX(P.gogusEg)) };
  const boyun: Fr = { p: Lp(gog, [0, 0.15, -0.012]), R: mMulN(gog.R, rotY(P.basYaw * 0.3), rotX(P.basEg * 0.35)) };
  const basKok = Lp(boyun, [0, 0.075, 0.004]);
  const basR = mMulN(gog.R, rotY(P.basYaw), rotX(P.basEg), rotZ(P.basYan));
  const bas: Fr = { p: add(basKok, mAp(basR, [0, 0.135, 0.012])), R: basR };
  const kol = (s: number, k: Kol, el: El) => {
    const omuz = Lp(gog, [s * 0.162, 0.098, -0.016]);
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
    const kalca = Lp(pel, [s * 0.093, -0.05, 0]);
    const Rt = mMulN(pel.R, rotZ(s * b.yan), rotX(-b.on));
    const diz = add(kalca, mAp(Rt, [0, -0.42, 0]));
    const Rs = mMulN(Rt, rotX(b.diz));
    const ayak = add(diz, mAp(Rs, [0, -0.395, 0]));
    return { kalca, diz, ayak, ayakR: { p: ayak, R: mMulN(Rs, rotX(b.bilek)) } as Fr, s };
  };
  return { R0, pel, bel, gog, boyun, basKok, bas, kolL: kol(1, P.kolL, P.elL), kolR: kol(-1, P.kolR, P.elR), bacL: bacak(1, P.bacL), bacR: bacak(-1, P.bacR) };
}

// ---------- Renk ve çizgi ----------
const MUR = OUT;
export const RENK = {
  ten: "#e6b48c", tenG: "#cc9870", tenK: "#a8744f",
  sac: "#2b221e", sacG: "#17110e", sacIz: "#4a3c34",
  mont: "#18a39a", montG: "#11807a", omuz: "#2a333a", omuzG: "#1b2227",
  pant: "#353b44", pantG: "#23272e", ayk: "#22252a", aykG: "#131518", taban: "#ebe7df", tabanG: "#b8b2a7",
  serit: "#dbe4e7", seritG: "#9fb0b5", iris: "#3e2a1c", beyaz: "#f5f2ec", agiz: "#5a2422",
};

type Ctx = { k: Kamera; isik: V3; uid: string; n: { i: number }; kalin: number };
const cizgi = (c: Ctx, s: number, kat = 1) => clamp(0.0047 * s * c.kalin, 1.4, 10) * kat;
const id = (c: Ctx, ad: string) => `${c.uid}-${ad}-${c.n.i++}`;

/** Düz renk + sert gölge hilali + kontur. Gölge: şeklin ışığa kaydırılmış kopyası dışında kalan kısım. */
function Sekil({ c, pts, renk, golge, p3, kontur = 1, golgeKat = 1, cocuk }: {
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

const halka = (f: Fr, mer: V3, rx: number, rz: number, n = 18, arkaK = 1) => {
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
const gorunurYay = (c: Ctx, pts: V3[], nr: V3[], esik = 0): Pr[] => {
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
const uzvaHalka = (a: V3, b: V3, t: number, r: number, n = 16) => {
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
const kap = (c: Ctx, a: V3, ra: number, b: V3, rb: number, n = 14) => {
  const A = proj(c.k, a), B = proj(c.k, b);
  return kapsul(A, ra * A.s, B, rb * B.s, n);
};

// ---------- Birleşik kontur: parçalar tek gövde gibi (eklem yerinde dikiş/boru izi yok) ----------
type Parca = { pts: P2[]; renk: string; golge: string; p3: V3; kat?: number; cocuk?: React.ReactNode };
function Birlesik({ c, parcalar, s, ic, maske }: { c: Ctx; parcalar: Parca[]; s: number; ic?: React.ReactNode; maske?: React.ReactNode }) {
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

// ---------- Baş: 7/24'ün her açıdan dönen başı (duygu, dudak, göz, saç) ----------
export const BAS_OLCEK = 1.28; // çizgi dizisi oranı: baş gerçekten biraz büyük
export type BasDurum = { emotion?: Emotion; viseme?: Viseme | null; kapali?: number; lookX?: number; lookY?: number };
function BasMontaj({ c, J, look, d }: { c: Ctx; J: Iskelet; look: Look; d: BasDurum }) {
  const H = J.bas;
  const c0 = proj(c.k, H.p);
  const camH = mAp(mT(H.R), kameraya(c.k, H.p));
  const aci = (Math.atan2(-camH[0], camH[2]) * 180) / Math.PI;
  const up = proj(c.k, add(H.p, mAp(H.R, [0, 0.1, 0])));
  const roll = (Math.atan2(up.x - c0.x, -(up.y - c0.y)) * 180) / Math.PI;
  const sc = c0.s * 0.001 * BAS_OLCEK;
  // kamera yukarıdan bakınca baş hafif basık görünür
  const bas = clamp(1 - Math.abs(camH[1]) * 0.18, 0.85, 1);
  return (
    <g transform={`translate(${c0.x.toFixed(1)} ${c0.y.toFixed(1)}) rotate(${roll.toFixed(2)}) scale(${sc.toFixed(4)} ${(sc * bas).toFixed(4)}) translate(-200 -192)`}>
      <Bas25D look={look} erkek={1} aci={aci} emotion={d.emotion ?? "notr"} viseme={d.viseme ?? null} kapali={d.kapali ?? 0} lookX={d.lookX ?? 0} lookY={d.lookY ?? 0} isik={1} uid={`${c.uid}-bas`} />
    </g>
  );
}

// ---------- El ----------
function El2({ c, k }: { c: Ctx; k: Iskelet["kolL"] }) {
  const H = k.el;
  const W = (v: V3) => Lp(H, v);
  const ts = k.s;
  const avuc3: V3[] = [];
  for (const [x, y] of [[-0.026, 0], [0.026, 0], [-0.036, -0.045], [0.038, -0.045], [-0.034, -0.084], [0.036, -0.084], [0, -0.088]] as [number, number][])
    for (const z of [-0.012, 0.014]) avuc3.push([x * ts, y, z]);
  const avucMer = W([0, -0.045, 0]);
  const sEl = proj(c.k, avucMer).s;
  const parcalar: (Parca & { d: number })[] = [];
  parcalar.push({ d: proj(c.k, avucMer).z, pts: yumusat(zarf(avuc3.map((v) => proj(c.k, W(v)))), 1), renk: RENK.ten, golge: RENK.tenG, p3: avucMer });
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
    parcalar.push({ d: pB.z - 0.004, pts: p1, renk: RENK.ten, golge: RENK.tenG, p3: Bw });
    parcalar.push({ d: pE.z - 0.004, pts: p2, renk: RENK.ten, golge: RENK.tenG, p3: Ew });
    if (i > 0) ince.push(<path key={`i${i}`} d={egri([pA, pB, pE])} fill="none" stroke={RENK.tenK} strokeWidth={cizgi(c, sEl, 0.32)} strokeLinecap="round" transform={`translate(${((ts * (pA.x - proj(c.k, W([0, -0.08, 0])).x)) > 0 ? 1 : -1) * 0.0105 * sEl * 0} 0)`} />);
  });
  const t0: V3 = [ts * 0.033, -0.022, 0.012];
  const t1 = add(t0, scl(norm([ts * 0.45, -0.65, 0.5 + kv * 0.3]), 0.04));
  const t2 = add(t1, scl(norm([ts * 0.12, -0.72, 0.6 + kv * 0.5]), 0.032));
  const T0 = proj(c.k, W(t0)), T1 = proj(c.k, W(t1)), T2 = proj(c.k, W(t2));
  parcalar.push({ d: T1.z - 0.006, pts: kapsul(T0, 0.016 * T0.s, T1, 0.012 * T1.s, 8), renk: RENK.ten, golge: RENK.tenG, p3: W(t1) });
  parcalar.push({ d: T2.z - 0.006, pts: kapsul(T1, 0.012 * T1.s, T2, 0.0098 * T2.s, 8), renk: RENK.ten, golge: RENK.tenG, p3: W(t2) });
  parcalar.sort((a, b) => b.d - a.d);
  return <Birlesik c={c} parcalar={parcalar} s={sEl * 0.8} ic={<g opacity={0.7}>{ince}</g>} />;
}

// ---------- Ayakkabı ----------
function Ayakkabi({ c, f }: { c: Ctx; f: Fr }) {
  const W = (v: V3) => Lp(f, v);
  const taban3: V3[] = [], ust3: V3[] = [];
  const plan: [number, number][] = [[-0.065, 0.032], [-0.02, 0.043], [0.06, 0.05], [0.13, 0.043], [0.175, 0.03], [0.19, 0.0]];
  for (const [z, w] of plan) for (const sx of [-1, 1]) {
    taban3.push([sx * w * 1.04, -0.082, z * 1.02 - 0.002], [sx * w * 1.04, -0.06, z * 1.02 - 0.002]);
    ust3.push([sx * w, -0.062, z]);
  }
  for (const [x, y, z] of [[0.042, 0.035, -0.04], [-0.042, 0.035, -0.04], [0, 0.04, -0.065], [0, 0.04, 0.01], [0.04, 0.0, 0.06], [-0.04, 0.0, 0.06], [0.03, -0.03, 0.14], [-0.03, -0.03, 0.14], [0, -0.035, 0.165]] as V3[])
    ust3.push([x, y, z]);
  const taban = yumusat(zarf(taban3.map((v) => proj(c.k, W(v)))), 1);
  const ust = yumusat(zarf(ust3.map((v) => proj(c.k, W(v)))), 1);
  const bilekAgzi = yumusat(zarf(([[0.036, 0.04, -0.035], [-0.036, 0.04, -0.035], [0, 0.042, -0.06], [0, 0.042, -0.005]] as V3[]).map((v) => proj(c.k, W(v)))), 1);
  return (
    <g>
      <Sekil c={c} pts={taban} renk={RENK.taban} golge={RENK.tabanG} p3={W([0, -0.07, 0.06])} kontur={0.8} />
      <Sekil c={c} pts={ust} renk={RENK.ayk} golge={RENK.aykG} p3={W([0, -0.02, 0.05])} kontur={0.9} />
      <path d={yol(bilekAgzi)} fill="#0b0c0e" opacity={0.6} />
    </g>
  );
}

// ---------- Ana çizim ----------
export function Kurye({ P, k, isik, look, bas = {}, uid = "ky", kalin = 1 }: { P: Poz; k: Kamera; isik: V3; look: Look; bas?: BasDurum; uid?: string; kalin?: number }) {
  const J = iskelet(P);
  const c: Ctx = { k, isik: norm(isik), uid, n: { i: 0 }, kalin };
  const z = (p: V3) => proj(k, p).z;
  const orta = (a: V3, b: V3) => add(scl(a, 0.5), scl(b, 0.5));
  const parcalar: { d: number; el: React.ReactNode }[] = [];

  // Bacaklar: her bacak tek konturla (uyluk + baldır); kalça bloğu yakın bacakla birleşir
  const kb = [...halka(J.pel, [0, -0.04, 0], 0.158, 0.108).pts, ...halka(J.pel, [0, -0.13, 0.004], 0.142, 0.1).pts];
  const kalcaP: Parca = { pts: yumusat(zarf(kb.map((p) => proj(k, p))), 1), renk: RENK.pant, golge: RENK.pantG, p3: J.pel.p };
  const bacaklar = [J.bacL, J.bacR].map((b) => {
    const ust = add(b.kalca, scl(norm(sub(b.kalca, b.diz)), 0.03));
    const baldir = add(b.diz, scl(sub(b.ayak, b.diz), 0.33));
    const ayakUst = add(b.ayak, [0, 0.035, 0]);
    const pts1 = kap(c, ust, 0.082, b.diz, 0.057);
    const pts2 = kap(c, b.diz, 0.056, baldir, 0.058);
    const pts3 = kap(c, baldir, 0.058, ayakUst, 0.046);
    const d = z(orta(b.kalca, b.ayak));
    return { b, d, parcalar: [
      { pts: pts1, renk: RENK.pant, golge: RENK.pantG, p3: orta(b.kalca, b.diz) },
      { pts: pts2, renk: RENK.pant, golge: RENK.pantG, p3: b.diz },
      { pts: pts3, renk: RENK.pant, golge: RENK.pantG, p3: orta(b.diz, b.ayak) },
    ] as Parca[] };
  }).sort((a, b) => b.d - a.d);
  const sBac = proj(k, J.pel.p).s;
  // diz kırışığı (bükülünce)
  const dizKir = (b: typeof J.bacL, diz: number) => {
    if (diz < 0.35) return null;
    const h = uzvaHalka(b.diz, b.ayak, 0.04, 0.057, 16);
    const yay = gorunurYay(c, h.pts, h.nr, 0.35);
    return yay.length > 2 ? <path d={egri(yay.slice(1, -1))} fill="none" stroke={RENK.pantG} strokeWidth={cizgi(c, sBac, 0.7)} strokeLinecap="round" opacity={clamp((diz - 0.35) * 3, 0, 1)} /> : null;
  };
  const dizler = { [1]: P.bacL.diz, [-1]: P.bacR.diz } as Record<number, number>;
  parcalar.push({ d: z(J.pel.p) + 0.3, el: (
    <g key="bacak">
      <Birlesik c={c} parcalar={bacaklar[0].parcalar} s={sBac} ic={dizKir(bacaklar[0].b, dizler[bacaklar[0].b.s])} />
      <Birlesik c={c} parcalar={[kalcaP, ...bacaklar[1].parcalar]} s={sBac} ic={dizKir(bacaklar[1].b, dizler[bacaklar[1].b.s])} />
    </g>
  ) });
  for (const b of [J.bacL, J.bacR]) parcalar.push({ d: z(Lp(b.ayakR, [0, -0.05, 0.06])) + 0.12, el: <Ayakkabi key={`a${b.s}`} c={c} f={b.ayakR} /> });

  // Gövde: mont (omuz yuvarlakları dahil), boyunduruk, reflektör, fermuar, etek bandı, yaka
  const omuzTop = (o: V3, r: number) => {
    const out: V3[] = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 10; j++) {
      const th = (j / 10) * Math.PI * 2, ph = (-0.3 + i * 0.45);
      out.push(add(o, [Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r, Math.sin(th) * Math.cos(ph) * r]));
    }
    return out;
  };
  const gHalkalar = [
    halka(J.pel, [0, -0.045, 0.004], 0.17, 0.12),
    halka(J.bel, [0, 0, 0.006], 0.162, 0.118),
    halka(J.gog, [0, 0, 0.006], 0.174, 0.126),
    halka(J.gog, [0, 0.08, -0.002], 0.178, 0.12),
    halka(J.gog, [0, 0.135, -0.016], 0.118, 0.09),
    halka(J.gog, [0, 0.158, -0.02], 0.082, 0.07),
  ];
  const omuzlar = [...omuzTop(J.kolL.omuz, 0.062), ...omuzTop(J.kolR.omuz, 0.062)];
  const govde = yumusat(zarf([...gHalkalar.flatMap((h) => h.pts), ...omuzlar].map((p) => proj(k, p))), 2);
  const boyunduruk = yumusat(zarf([...halka(J.gog, [0, 0.092, -0.004], 0.26, 0.17).pts, ...halka(J.gog, [0, 0.22, -0.02], 0.2, 0.12).pts,
    ...omuzTop(add(J.kolL.omuz, [0, 0.035, 0]), 0.07), ...omuzTop(add(J.kolR.omuz, [0, 0.035, 0]), 0.07)].map((p) => proj(k, p))), 1);
  const serit = halka(J.gog, [0, 0.02, 0.006], 0.176, 0.128, 28);
  const seritYay = gorunurYay(c, serit.pts, serit.nr, 0.02);
  const etek = halka(J.pel, [0, -0.022, 0.004], 0.171, 0.122, 28);
  const etekYay = gorunurYay(c, etek.pts, etek.nr, 0.05);
  const ferm3: V3[] = [Lp(J.gog, [0, 0.15, 0.06]), Lp(J.gog, [0, 0.08, 0.118]), Lp(J.gog, [0, 0, 0.128]), Lp(J.bel, [0, 0, 0.12]), Lp(J.pel, [0, -0.045, 0.122])];
  const fermGor = dot(mAp(J.gog.R, [0, 0, 1]), kameraya(k, J.gog.p)) > 0.15;
  const yakaH = [halka(J.boyun, [0, -0.018, 0.006], 0.07, 0.064), halka(J.boyun, [0, 0.026, 0.01], 0.064, 0.06)];
  const yaka = yumusat(zarf(yakaH.flatMap((h) => h.pts).map((p) => proj(k, p))), 1);
  // yakanın kameraya bakan yarısı (boynun önüne geçer): başın ardından yeniden çizilir
  const yakaOn = (() => {
    const pts: V3[] = [];
    yakaH.forEach((h) => h.pts.forEach((p, i) => { if (dot(h.nr[i], kameraya(k, p)) > -0.05) pts.push(p); }));
    return pts.length > 3 ? yumusat(zarf(pts.map((p) => proj(k, p))), 1) : [];
  })();
  const yakaIc = halka(J.boyun, [0, 0.026, 0.01], 0.058, 0.054, 20);
  const yakaIcYay = gorunurYay(c, yakaIc.pts, yakaIc.nr.map((n) => scl(n, -1)), 0.0);
  const govdeId = id(c, "govde");
  const sG = proj(k, J.gog.p).s;
  parcalar.push({ d: z(J.gog.p), el: (
    <g key="govde">
      <clipPath id={govdeId}><path d={yol(govde)} /></clipPath>
      <Sekil c={c} pts={yaka} renk={RENK.omuz} golge={RENK.omuzG} p3={J.boyun.p} kontur={1} />
      <Sekil c={c} pts={govde} renk={RENK.mont} golge={RENK.montG} p3={J.gog.p} kontur={0} golgeKat={0.9} />
      <g clipPath={`url(#${govdeId})`}>
        <Sekil c={c} pts={boyunduruk} renk={RENK.omuz} golge={RENK.omuzG} p3={Lp(J.gog, [0, 0.12, 0])} kontur={0.5} />
        {seritYay.length > 1 && <path d={egri(seritYay)} fill="none" stroke={RENK.serit} strokeWidth={0.02 * sG} />}
        {seritYay.length > 1 && <path d={egri(seritYay.map((p) => ({ x: p.x, y: p.y - 0.01 * sG })))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.45)} />}
        {seritYay.length > 1 && <path d={egri(seritYay.map((p) => ({ x: p.x, y: p.y + 0.01 * sG })))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.45)} />}
        {etekYay.length > 1 && <path d={egri(etekYay)} fill="none" stroke={RENK.montG} strokeWidth={0.03 * sG} />}
        {etekYay.length > 1 && <path d={egri(etekYay.map((p) => ({ x: p.x, y: p.y - 0.015 * sG })))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.4)} />}
        {fermGor && <path d={egri(ferm3.map((p) => proj(k, p)))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.6)} />}
        {/* kumaş kıvrımları: koltuk altından göğse, belde toplanma */}
        {[1, -1].map((s) => {
          const a = Lp(J.gog, [s * 0.14, 0.07, 0.085]), b = Lp(J.gog, [s * 0.1, -0.01, 0.118]), e = Lp(J.bel, [s * 0.12, 0.02, 0.1]);
          return dot(mAp(J.gog.R, norm([s * 0.5, 0, 1])), kameraya(k, a)) > 0.15 ? (
            <g key={`kr${s}`}>
              <path d={egri([proj(k, a), proj(k, orta(a, b)), proj(k, b)])} fill="none" stroke={RENK.montG} strokeWidth={cizgi(c, sG, 0.75)} strokeLinecap="round" />
              <path d={egri([proj(k, e), proj(k, add(e, mAp(J.bel.R, [-s * 0.04, -0.03, 0.01])))])} fill="none" stroke={RENK.montG} strokeWidth={cizgi(c, sG, 0.6)} strokeLinecap="round" />
            </g>
          ) : null;
        })}
      </g>
      <path d={yol(govde)} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 1)} strokeLinejoin="round" />
    </g>
  ) });

  // Kollar: tek kontur (üst kol + ön kol + manşet), dirsekte kumaş kırışığı
  for (const kl of [J.kolL, J.kolR]) {
    const sU = proj(k, kl.omuz).s;
    const kolBas = add(kl.omuz, scl(norm(sub(kl.dirsek, kl.omuz)), 0.02));
    const dirsekB = P[kl.s === 1 ? "kolL" : "kolR"].dirsek;
    const band = uzvaHalka(kl.dirsek, kl.bilek, 0.32, 0.06);
    const bandYay = gorunurYay(c, band.pts, band.nr, 0.05);
    const mansetA = add(kl.dirsek, scl(sub(kl.bilek, kl.dirsek), 0.84));
    const kirislar: React.ReactNode[] = [];
    if (dirsekB > 0.3) for (const [t, r] of [[0.07, 0.06], [0.16, 0.058]] as [number, number][]) {
      const h = uzvaHalka(kl.dirsek, kl.bilek, t, r, 18);
      const yay = gorunurYay(c, h.pts, h.nr, 0.3);
      if (yay.length > 3) kirislar.push(<path key={`kr${t}`} d={egri(yay.slice(1, -1))} fill="none" stroke={RENK.montG} strokeWidth={cizgi(c, sU, 0.7)} strokeLinecap="round" opacity={clamp((dirsekB - 0.3) * 2.5, 0, 1)} />);
    }
    const kolP: Parca[] = [
      { pts: kap(c, kolBas, 0.06, kl.dirsek, 0.052), renk: RENK.mont, golge: RENK.montG, p3: orta(kl.omuz, kl.dirsek) },
      { pts: kap(c, kl.dirsek, 0.051, mansetA, 0.046), renk: RENK.mont, golge: RENK.montG, p3: orta(kl.dirsek, kl.bilek),
        cocuk: bandYay.length > 1 ? <path d={egri(bandYay)} fill="none" stroke={RENK.serit} strokeWidth={0.018 * sU} /> : null },
      { pts: kap(c, mansetA, 0.047, kl.bilek, 0.043), renk: RENK.omuz, golge: RENK.omuzG, p3: kl.bilek },
    ];
    // Kol gövdenin önünde mi arkasında mı: omzun göğüse göre derinliği (uzak omuz → arkada), el göğsün önüne uzanmışsa önde
    const arka = z(kl.omuz) - z(J.gog.p) > 0.03 && z(kl.bilek) > z(J.gog.p) - 0.1;
    const dKol = arka ? z(J.pel.p) + 0.32 : Math.min(z(J.gog.p) - 0.05, z(orta(kl.omuz, kl.bilek)));
    // Önde çizilen kolun omuz bölgesindeki iç konturu gövdeyle kaynaşsın (ekleme gibi durmasın)
    const bolge = kap(c, kl.omuz, 0.11, add(kl.omuz, scl(sub(kl.dirsek, kl.omuz), 0.42)), 0.1);
    const bid = id(c, "ob");
    const omuzMaske = arka ? undefined : (
      <>
        <clipPath id={bid}><path d={yol(bolge)} /></clipPath>
        <path d={yol(govde)} fill="#000" clipPath={`url(#${bid})`} />
      </>
    );
    // ön kol kameraya uzanıyorsa üst kolun önünde: sıralı
    const dU = z(orta(kl.omuz, kl.dirsek)), dF = z(orta(kl.dirsek, kl.bilek));
    const sirali = dF < dU - 0.05 ? kolP : [kolP[1], kolP[2], kolP[0]];
    parcalar.push({ d: dKol, el: <Birlesik key={`kol${kl.s}`} c={c} parcalar={sirali} s={sU} ic={<>{kirislar}</>} maske={omuzMaske} /> });
    const elMer = Lp(kl.el, [0, -0.06, 0]);
    // el, manşetin arkasından çıkar (kolla aynı katman); kameraya doğru uzanmışsa kolun önünde
    const elYon = P[kl.s === 1 ? "elL" : "elR"].w > 0.5;
    parcalar.push({ d: elYon || z(elMer) < z(kl.bilek) - 0.02 ? dKol - 0.0005 : dKol + 0.0005, el: <El2 key={`el${kl.s}`} c={c} k={kl} /> });
  }

  // Baş (gövdeden sonra) + yakanın ön yarısı
  const dBas = Math.min(z(J.bas.p), z(J.gog.p) - 0.01);
  parcalar.push({ d: dBas, el: (
    <g key="bas">
      <BasMontaj c={c} J={J} look={look} d={bas} />
      {yakaOn.length > 2 && <Sekil c={c} pts={yakaOn} renk={RENK.omuz} golge={RENK.omuzG} p3={J.boyun.p} kontur={1} />}
      {yakaIcYay.length > 1 && <path d={egri(yakaIcYay)} fill="none" stroke={RENK.omuzG} strokeWidth={cizgi(c, sG, 1.1)} />}
    </g>
  ) });

  parcalar.sort((a, b) => b.d - a.d);
  return <g>{parcalar.map((p) => p.el)}</g>;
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
