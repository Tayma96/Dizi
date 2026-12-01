/* =====================================================================================
 * 7/24 B10 · P1 (Elif hayalet, poltergeist, dudaklı güvercin): Inserts18 "b8_market" için ek katmanlar ve görünümler.
 *  Parametrik: sonraki parçalar aynı alanlarla yeniden kullanabilir (tools/b10_p1.py örnek üretici).
 *   guv*      : güvercin (yan görünümde dünya metresiyle; kapi görünümünde ekran px'iyle)
 *   ucan      : havaya kalkan/asılı kalan/düşen eşyalar (yol anahtarları dünya metresinde)
 *   serp      : açılarak kadrajı geçen tuvalet kâğıdı (ekran)
 *   tuy, pul  : süzülen tüyler / kolyeden dökülen altın pullar (dünya tuvali px)
 *   ayak      : Elif'in ayakları yakın plan (tezgâh arkası zemin; Mert'in spor ayakkabıları yanda); ayakkabı düşer, ayaklar yerden kesilir
 *   eceBacak  : tekme anında Ece'nin bacağı (kalçadan dönen kot + beyaz spor ayakkabı)
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { yanD, yanF, yanP } from "../sets/market724yan";
import { Guvercin, type GuvercinPoz } from "./guvercin724";
import { NotDesen } from "./b9p36";
import type { Viseme } from "../rig/types";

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
const kfL = (k: KF | undefined, t: number, d: number[]): number[] => {
  if (!k || !k.length) return d;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) { const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); }
  }
  return k[k.length - 1].slice(1);
};
const k1 = (k: KF | undefined, t: number, d: number) => kfS(k, t, [d])[0];
const aralik = (r: number[][] | undefined, t: number) => (r ?? []).some(([a, b]) => t >= a && t < b);
const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): [T, number, T] => {
  let v = def, at = -99, onceki = def;
  for (const [a, x] of k ?? []) if (t >= a) { onceki = v; v = x; at = a; }
  return [v, at, onceki];
};

/* ------------------------------------------------------------------ güvercin durumu (sahne zamanı) */
const GUV_H = 914 * 45 / 151; // 45 cm güvercinin rig birimi yüksekliği
const guvDurum = (p: Prm, tg: number) => {
  const [poz, at, once] = basamak<string>(p.guvPoz, tg, "karin");
  const pozK = Math.min(1, (tg - at) / 0.28);
  const [ka, kaci] = kfS(p.guvKanat, tg, [0, 20]);
  let aci = kaci;
  for (const [a, b, hz, amp] of (p.guvCirp ?? []) as number[][]) if (tg >= a && tg < b) aci += amp * Math.sin((tg - a) * hz * 2 * Math.PI);
  let vis: Viseme | null = null;
  for (const c of (p.guvKonus ?? []) as Prm[]) {
    const cues = c.cues as { t: number; v: Viseme }[];
    if (tg >= c.t && tg < c.t + (cues.length ? cues[cues.length - 1].t + 0.2 : 0)) { vis = "X"; for (const q of cues) if (c.t + q.t <= tg) vis = q.v; }
  }
  const hiz = k1(p.guvHiz, tg, 0);
  const [bx, by] = kfS(p.guvBak, tg, [0, 0]);
  return {
    poz: once as GuvercinPoz, poz2: poz as GuvercinPoz, pozK,
    kanat: ka, kanatAci: aci, kafaYat: k1(p.guvKafa, tg, 0), don: k1(p.guvDon, tg, 0), sark: k1(p.guvSark, tg, 0), ez: k1(p.guvEz, tg, 0),
    arkadan: aralik(p.guvArka, tg), yaw: k1(p.guvYaw, tg, 0), hiz, adim: tg * 2 * Math.PI * 2.2, viseme: vis, bak: [bx, by] as [number, number],
    kose: k1(p.guvKose, tg, 0), kapak: k1(p.guvKapak, tg, 0), kas: k1(p.guvKas, tg, 0), elTit: k1(p.guvElTit, tg, 0), kizar: k1(p.guvKizar, tg, 0),
    ...(() => { const y = guvYonu(p, tg); return y ? { profil: y.profil, arkadan: y.arka, yaw: y.yaw } : { profil: 0 }; })(),
  };
};
/** B10 v2: güvercinin dünyadaki yönü (guvYon [[t, derece]]; 0 = +X doğu, 90 = +Z kuzey) → o anki kamerada profil/önden/arkadan */
let _kamYaw = 0;
export const guvKamYaw = (y: number) => { _kamYaw = y; };
const guvYonu = (p: Prm, tg: number): { profil: number; arka: boolean; yaw: number } | null => {
  if (!p.guvYon) return null;
  const yon = k1(p.guvYon, tg, 0);
  // göreli açı r = kuşun yönü − kameranın bakış yönü: 0 → sırtı bize, ±180 → yüzü bize, ±90 → profil
  const r = (((yon - _kamYaw + 540) % 360) - 180) * Math.PI / 180;
  const s = Math.sin(r), c = Math.cos(r);
  if (Math.abs(s) >= 0.55) return { profil: s > 0 ? -1 : 1, arka: false, yaw: 0 };
  return { profil: 0, arka: c > 0, yaw: c > 0 ? 0 : -s * 0.9 };
};
/** yan görünüm: güvercin dünya konumunda (X, Y, Z metre); katman "arka" = tezgâhın ARKASINDA çizilir */
export const GuvercinYan: React.FC<{ p: Prm; tg: number; katman: "arka" | "on" }> = ({ p, tg, katman }) => {
  if (!p.guvYer || !aralik(p.guvVar, tg)) return null;
  const arka = aralik(p.guvTezArka, tg);
  if ((katman === "arka") !== arka) return null;
  const [X, Y, Z] = kfS(p.guvYer, tg, [0, 0, 0]);
  if (yanD(X, Z, Y + 0.2) < 0.3) return null;
  const [x, y] = yanP(X, Y, Z);
  const s = (yanF() * 0.45) / yanD(X, Z, Y + 0.2) / GUV_H;
  const d = guvDurum(p, tg);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`}>
      {Y > 0.02 && d.sark < 0.5 ? null : null}
      <Guvercin t={tg} uid="gvy" boy={45} {...d} />
    </g>
  );
};
/** yerde/tezgâhta güvercinin altına düşen gölge (uçarken yerde küçülür) */
export const GuvercinGolge: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.guvYer || !aralik(p.guvVar, tg)) return null;
  const [X, Y, Z] = kfS(p.guvYer, tg, [0, 0, 0]);
  const zem = k1(p.guvZemin, tg, 0);
  if (Y - zem < 0.03) return null;
  if (yanD(X, Z, zem) < 0.3) return null;
  const [x, y] = yanP(X, zem, Z);
  const r = (yanF() * 0.2) / yanD(X, Z, zem) * Math.max(0.4, 1 - (Y - zem) * 0.8);
  return <ellipse cx={x} cy={y} rx={r} ry={r * 0.22} fill="#000" opacity={0.22} />;
};
/** kapi görünümü: güvercin ekran px'inde: guvKapi [[t, x, y, boyPx]] */
export const GuvercinKapi: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.guvKapi || !aralik(p.guvKapiVar, tg)) return null;
  const [x, y, h] = kfS(p.guvKapi, tg, [540, 1250, 170]);
  const d = { ...guvDurum(p, tg), profil: 0, arkadan: aralik(p.guvKapiArka, tg), yaw: 0 };
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(h / GUV_H).toFixed(4)})`}>
      {d.sark < 0.3 ? <ellipse cx={0} cy={6} rx={240} ry={30} fill="#000" opacity={0.15} /> : null}
      <Guvercin t={tg} uid="gvk" boy={45} {...d} />
    </g>
  );
};

/* ------------------------------------------------------------------ uçan eşyalar */
const ESYA: Record<string, { w: number; h: number }> = { sigara: { w: 0.09, h: 0.055 }, kart: { w: 0.1, h: 0.14 }, cips: { w: 0.24, h: 0.32 }, sakiz: { w: 0.08, h: 0.05 }, cikolata: { w: 0.16, h: 0.06 }, kutu: { w: 0.07, h: 0.12 }, cipsTane: { w: 0.04, h: 0.03 } };
const EsyaCiz: React.FC<{ tip: string; renk: string; w: number; h: number }> = ({ tip, renk, w, h }) => {
  if (tip === "cips") {
    return (
      <g>
        <path d={`M ${-w / 2} ${-h / 2} Q 0 ${-h / 2 - h * 0.08} ${w / 2} ${-h / 2} L ${w / 2 * 0.92} ${h / 2} Q 0 ${h / 2 + h * 0.08} ${-w / 2 * 0.92} ${h / 2} Z`} fill={renk} stroke={O} strokeWidth={Math.max(1.5, w * 0.03)} />
        <ellipse cx={0} cy={0} rx={w * 0.3} ry={h * 0.18} fill="#f2c830" stroke={O} strokeWidth={Math.max(1, w * 0.015)} />
        <path d={`M ${-w / 2} ${-h * 0.38} H ${w / 2}`} stroke="#fff" strokeWidth={Math.max(1, h * 0.03)} opacity={0.6} />
      </g>
    );
  }
  if (tip === "cipsTane") return <ellipse cx={0} cy={0} rx={w / 2} ry={h / 2} fill="#f2c860" stroke={O} strokeWidth={Math.max(1, w * 0.06)} />;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(w, h) * 0.12} fill={renk} stroke={O} strokeWidth={Math.max(1.4, Math.min(w, h) * 0.06)} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.28} fill="#ffffff" opacity={0.35} />
    </g>
  );
};
/** ucan: [{tip, renk, k: [[t,X,Y,Z,rot]], sal?: [t0,t1,genlik_m]}] (yol anahtarları doğrusal; donma için aynı konum tekrar edilir) */
export const Ucanlar: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const L = (p.ucan ?? []) as Prm[];
  return (
    <g>
      {L.map((o, i) => {
        const k = o.k as KF;
        if (!k?.length || tg < k[0][0] - 99) return null;
        let [X, Y, Z, r] = kfL(k, tg, [0, 0, 0, 0]);
        const sal = o.sal as number[] | undefined;
        if (sal && tg >= sal[0] && tg < sal[1]) {
          const a = sal[2] * Math.min(1, (tg - sal[0]) / 0.3);
          X += a * Math.sin(tg * 31 + i); Y += a * 0.7 * Math.sin(tg * 27 + i * 2);
          r += 9 * Math.sin(tg * 23 + i);
        }
        if (yanD(X, Z, Y) < 0.6) return null;
        const [x, y] = yanP(X, Y, Z);
        const pm = yanF() / yanD(X, Z, Y);
        const b = ESYA[o.tip] ?? ESYA.kutu;
        return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})`}><EsyaCiz tip={o.tip} renk={o.renk ?? "#d8402e"} w={b.w * pm} h={b.h * pm} /></g>;
      })}
    </g>
  );
};
/** tezgâhtaki dönen sakız/çikolata standı (dünya X,Z; dönüş derecesi kf) */
export const SakizStand: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.stand) return null;
  const [X, Z] = p.stand.yer as number[];
  const don = k1(p.stand.don, tg, 0);
  if (yanD(X, Z, 1.0) < 0.4) return null;
  const [x, y] = yanP(X, 0.95, Z);
  const pm = yanF() / yanD(X, Z, 1.0);
  const W = 0.26 * pm, H = 0.34 * pm;
  const c = Math.cos((don * Math.PI) / 180);
  const renk = ["#e8a628", "#2f9e5a", "#e86a9a", "#2f6fd0"];
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={W * 0.55} ry={W * 0.12} fill="#000" opacity={0.25} />
      <rect x={-W * 0.04} y={-H} width={W * 0.08} height={H} fill="#9aa0a6" stroke={O} strokeWidth={2} />
      {[0, 1, 2].map((r) => (
        <g key={r} transform={`translate(0 ${-H * (0.25 + r * 0.3)}) scale(${Math.max(0.08, Math.abs(c))} 1)`}>
          <rect x={-W / 2} y={-H * 0.12} width={W} height={H * 0.2} fill="#e8e8e0" stroke={O} strokeWidth={2.4} />
          {[0, 1, 2, 3].map((j) => <rect key={j} x={-W / 2 + W * 0.04 + j * W * 0.235} y={-H * 0.1} width={W * 0.2} height={H * 0.16} fill={renk[(j + r + (c < 0 ? 2 : 0)) % 4]} />)}
        </g>
      ))}
    </g>
  );
};
/** kadrajı geçen tuvalet kâğıdı (ekran): serp [[t0, t1, y0, yön(±1)]] */
export const Serpantin: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.serp ?? []) as number[][]).map(([t0, t1, y0, yon], i) => {
      if (tg < t0 || tg > t1 + 0.6) return null;
      const u = Math.min(1, (tg - t0) / (t1 - t0));
      const bas = -300 + 1700 * u;
      const pts: string[] = [];
      for (let x = -300; x <= bas; x += 30) {
        const yy = y0 + 160 * Math.sin(x * 0.006 + tg * 3 + i) + 60 * Math.sin(x * 0.017 - tg * 5);
        pts.push(`${yon > 0 ? x : 1080 - x} ${yy.toFixed(1)}`);
      }
      if (pts.length < 2) return null;
      const d = `M ${pts.join(" L ")}`;
      const son = pts[pts.length - 1].split(" ").map(Number);
      const op = tg > t1 ? 1 - (tg - t1) / 0.6 : 1;
      return (
        <g key={i} opacity={op}>
          <path d={d} stroke={O} strokeWidth={46} fill="none" strokeLinejoin="round" />
          <path d={d} stroke="#f6f4ee" strokeWidth={38} fill="none" strokeLinejoin="round" />
          <path d={d} stroke="#cfcac0" strokeWidth={38} strokeDasharray="3 46" fill="none" />
          <g transform={`translate(${son[0]} ${son[1]}) rotate(${tg * 900})`}>
            <circle r={46} fill="#f6f4ee" stroke={O} strokeWidth={5} />
            <circle r={16} fill="#c8b89a" stroke={O} strokeWidth={4} />
          </g>
        </g>
      );
    })}
  </g>
);
/** süzülen tüyler (dünya tuvali px): tuy [[t0, x, y, düşüş_px, ölçek]] */
export const Tuyler: React.FC<{ p: Prm; tg: number; anahtar?: string }> = ({ p, tg, anahtar = "tuy" }) => (
  <g>
    {((p[anahtar] ?? []) as number[][]).map(([t0, x, y, dus, sc = 1], i) => {
      if (tg < t0) return null;
      const u = Math.min(1, (tg - t0) / 3.2);
      const yy = y + dus * u;
      const xx = x + 40 * sc * Math.sin((tg - t0) * 2.6 + i) * (1 - u * 0.5);
      const r = 35 * Math.sin((tg - t0) * 2.6 + i + 0.8);
      return (
        <g key={i} transform={`translate(${xx} ${yy}) rotate(${r}) scale(${sc})`}>
          <path d="M 0 -40 C 18 -30 20 10 4 40 L -4 40 C -20 10 -18 -30 0 -40 Z" fill="#9aa6b8" stroke={O} strokeWidth={2.5} />
          <path d="M 0 -36 L 0 46" stroke="#e8ecf2" strokeWidth={2} />
          {[-20, -6, 8, 22].map((yv) => <path key={yv} d={`M 0 ${yv} l -12 8 M 0 ${yv} l 12 8`} stroke="#6a7488" strokeWidth={1.4} />)}
        </g>
      );
    })}
  </g>
);
/** kolyeden dökülen altın pullar: pul [[t0, x, y]] (düşerken parlar) */
export const Pullar: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.pul ?? []) as number[][]).map(([t0, x, y], i) => {
      if (tg < t0 || tg > t0 + 1.6) return null;
      const u = (tg - t0) / 1.6;
      const yy = y + 900 * u * u + 40 * u;
      const xx = x + 12 * Math.sin((tg - t0) * 9 + i);
      const par = 0.5 + 0.5 * Math.sin((tg - t0) * 22 + i);
      return <g key={i} transform={`translate(${xx} ${yy}) rotate(${(tg - t0) * 400 + i * 40}) scale(${0.6 + 0.6 * Math.abs(Math.cos((tg - t0) * 11 + i))} 1)`}>
        <path d="M -4 -3 L 3 -4 L 5 2 L -2 4 Z" fill={par > 0.7 ? "#fff6c0" : "#e2b43c"} stroke="#7a5a10" strokeWidth={0.8} />
      </g>;
    })}
  </g>
);
/** Ece'nin tekme bacağı (dünya tuvali): eceBacak [[t, kalçaX, kalçaY, ölçek_px/m, açı°]] ; açı 0 = aşağı, + = ileri (sola) */
export const EceBacak: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.eceBacak || !aralik(p.eceBacakVar, tg)) return null;
  const [hx, hy, pm, a] = kfS(p.eceBacak, tg, [0, 0, 300, 0]);
  const L = 0.86 * pm, W = 0.15 * pm;
  return (
    <g transform={`translate(${hx} ${hy}) rotate(${a})`}>
      <path d={`M ${-W * 0.62} 0 L ${W * 0.62} 0 L ${W * 0.45} ${L * 0.92} L ${-W * 0.48} ${L * 0.92} Z`} fill="#34466a" stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${-W * 0.1} ${L * 0.1} L ${-W * 0.05} ${L * 0.85}`} stroke="#2a3858" strokeWidth={4} />
      <path d={`M ${-W * 0.52} ${L * 0.86} L ${W * 0.5} ${L * 0.86} L ${W * 0.55} ${L * 1.02} Q ${-W * 0.2} ${L * 1.06} ${-W * 1.5} ${L * 1.02} Q ${-W * 1.6} ${L * 0.94} ${-W * 0.52} ${L * 0.86} Z`} fill="#f0f0f0" stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${-W * 1.5} ${L * 1.0} Q ${-W * 0.4} ${L * 1.04} ${W * 0.55} ${L * 1.0}`} stroke="#c8c8c4" strokeWidth={5} fill="none" />
    </g>
  );
};

/* ------------------------------------------------------------------ AYAK: Elif'in ayakları yakın plan (tezgâh arkası) */
/** ayakHal [[t, havalanma 0..1, gri 0..1]]; ayakkabiDus t; notKalk t; ayakCam = kamera eğimi görünümün cy'si ile verilir */
export const AyakYakin: React.FC<{ p: Prm; tg: number; flor: number }> = ({ p, tg, flor }) => {
  const [hav, gri] = kfS(p.ayakHal, tg, [0, 0]);
  const tDus = p.ayakkabiDus ?? 999, tNot = p.notKalk ?? 999;
  const ten = gri > 0.5 ? "#dde3e7" : "#f0c8a8";
  const tenK = gri > 0.5 ? "#a8b4be" : "#d8ac8a";
  const yZ = 1480;                 // zemin hattı (dünya tuvali)
  const kalk = 120 * hav;          // ~10 cm
  const sal = Math.sin(tg * 1.3) * 6 * hav;
  const ayak = (x0: number, sag: boolean) => {
    const ay = yZ - 40 - kalk + sal * (sag ? 1 : -1);
    const uc = 40 * hav; // parmak uçları aşağı
    return (
      <g>
        <path d={`M ${x0 - 58} 200 C ${x0 - 66} 560 ${x0 - 40} 900 ${x0 - 40} ${ay - 90} L ${x0 + 40} ${ay - 90} C ${x0 + 44} 900 ${x0 + 70} 560 ${x0 + 60} 200 Z`} fill={ten} stroke={O} strokeWidth={6} />
        <path d={`M ${x0 + 34} 260 C ${x0 + 44} 600 ${x0 + 28} 900 ${x0 + 24} ${ay - 110}`} stroke={tenK} strokeWidth={14} fill="none" opacity={0.6} />
        <path d={`M ${x0 - 40} 300 C ${x0 - 48} 600 ${x0 - 30} 900 ${x0 - 26} ${ay - 140}`} stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.35} />
        {gri > 0.4 ? <path d={`M ${x0 - 18} ${ay - 420} q 10 60 -4 120 q -12 50 6 110 M ${x0 + 8} ${ay - 260} l 14 30`} stroke="#6a7cab" strokeWidth={4} fill="none" opacity={0.7 * gri} /> : null}
        <path d={`M ${x0 - 44} ${ay - 100} Q ${x0 - 52} ${ay + 10 + uc * 0.3} ${x0 - 10} ${ay + 34 + uc} Q ${x0 + 40} ${ay + 50 + uc} ${x0 + 70} ${ay + 34 + uc * 1.4} Q ${x0 + 70} ${ay - 10} ${x0 + 44} ${ay - 100} Z`} fill={ten} stroke={O} strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((j) => <ellipse key={j} cx={x0 - 14 + j * 20} cy={ay + 40 + uc * (1 + j * 0.1) - Math.abs(j - 1) * 3} rx={11 - j} ry={9} fill={ten} stroke={O} strokeWidth={3} />)}
        <path d={`M ${x0 - 30} ${ay - 30} Q ${x0} ${ay - 10} ${x0 + 30} ${ay - 22}`} stroke={tenK} strokeWidth={5} fill="none" opacity={0.6} />
      </g>
    );
  };
  // düşen ayakkabı (sağ ayaktaydı)
  const uA = Math.min(1, Math.max(0, (tg - tDus) / 0.42));
  const ayk = tg < tDus ? { x: 800 - 70, y: yZ - 50 - kalk, r: 0 } : { x: 800 - 70 + 60 * uA, y: (yZ - 50 - kalk) + (kalk + 30) * uA * uA - (uA > 0.98 ? 0 : 0), r: 28 * uA };
  return (
    <g>
      <defs>
        <linearGradient id="ayZ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a7280" /><stop offset="1" stopColor="#aab2bc" /></linearGradient>
        <linearGradient id="ayA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c1f26" /><stop offset="1" stopColor="#2c3038" /></linearGradient>
        <filter id="ayB"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      {/* arka plan: tezgâhın kasiyer yüzü (raflı alt dolap), karanlık */}
      <rect x={-600} y={-400} width={2280} height={yZ + 400} fill="url(#ayA)" />
      <rect x={-600} y={-400} width={2280} height={yZ + 400} fill="#6a7ab0" opacity={0.25} />
      <g filter="url(#ayB)" opacity={0.85}>
        {[200, 620, 1040].map((y) => <rect key={y} x={-600} y={y} width={2280} height={16} fill="#3a3e46" />)}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={-500 + i * 290} y={260 + (i % 2) * 420} width={170} height={260} fill={["#5a3a3a", "#3a4a5a", "#4a4a3a", "#3a3a4a"][i % 4]} />)}
      </g>
      <rect x={-600} y={yZ} width={2280} height={2400} fill="url(#ayZ)" />
      {[0, 1, 2].map((i) => <path key={i} d={`M -600 ${yZ + 120 + i * 180} H 1680`} stroke="#5a606a" strokeWidth={4} opacity={0.6} />)}
      {/* Mert'in spor ayakkabıları (solda; gölgeli) */}
      <g transform="translate(120 0)">
        <ellipse cx={130} cy={yZ + 18} rx={190} ry={22} fill="#000" opacity={0.45} />
        {[40, 240].map((x) => (
          <g key={x}>
            <rect x={x - 50} y={-400} width={100} height={yZ - 60 + 400} fill="#3a4a66" stroke={O} strokeWidth={6} />
            <path d={`M ${x - 62} ${yZ - 90} L ${x + 50} ${yZ - 90} L ${x + 70} ${yZ - 20} Q ${x + 74} ${yZ + 10} ${x + 40} ${yZ + 10} L ${x - 120} ${yZ + 10} Q ${x - 140} ${yZ - 20} ${x - 62} ${yZ - 90} Z`} fill="#e8e8e8" stroke={O} strokeWidth={6} />
            <path d={`M ${x - 130} ${yZ - 4} H ${x + 66}`} stroke="#b8b8b4" strokeWidth={8} />
          </g>
        ))}
      </g>
      {/* Elif'in yere düşmüş notları; soğuk esintiyle kalkar */}
      {[[690, 0], [880, 1], [1000, 2]].map(([x, i]) => {
        const u = tg > tNot ? Math.min(1, (tg - tNot) / 1.4) : 0;
        const yy = yZ + 40 - 120 * Math.sin(u * Math.PI) * (1 + i * 0.3) + 10 * i;
        const xx = x + 160 * u * (i % 2 ? 1 : -0.6);
        return <g key={i} transform={`translate(${xx} ${yy}) rotate(${(i - 1) * 14 + 200 * u * (i % 2 ? 1 : -1)}) scale(${1.1} ${0.32 + 0.5 * u})`}><NotDesen ton={i % 2} /></g>;
      })}
      {/* kırmızı etek ucu (üstte, solmuş) */}
      {/* soğuk ışık havuzu (ayakların altında gölge yok) */}
      <ellipse cx={700} cy={yZ + 30} rx={420} ry={70} fill="#9ab8ff" opacity={0.25} filter="url(#ayB)" />
      <path d="M 470 -400 L 930 -400 L 950 240 Q 700 280 450 240 Z" fill={gri > 0.5 ? "#6e5a62" : "#c4162a"} stroke={O} strokeWidth={6} />
      <path d="M 455 236 Q 700 276 945 236" stroke="#3a2a30" strokeWidth={10} fill="none" opacity={0.5} />
      {ayak(600, false)}
      {ayak(800, true)}
      {/* ayakkabı */}
      <g transform={`translate(${ayk.x} ${ayk.y}) rotate(${ayk.r})`} opacity={tg > tDus + 0.42 ? 1 : 1}>
        {tg < tDus + 0.42 ? (
          <path d="M -60 -50 L 90 -50 L 130 10 Q 132 40 100 40 L -90 40 Q -110 10 -60 -50 Z" fill="#f4f4f2" stroke={O} strokeWidth={6} />
        ) : (
          <path d="M -90 -10 L 120 -10 L 128 30 L -96 30 Z" fill="#f4f4f2" stroke={O} strokeWidth={6} transform="rotate(-28)" />
        )}
        <path d="M -80 22 H 116" stroke="#c8c8c4" strokeWidth={8} />
      </g>
      {/* ışık: soğuk mavi üstten, havalanınca ayakların altında GÖLGE YOK (Mert'inki var) */}
      <rect x={-600} y={-400} width={2280} height={2720} fill="#7a90d0" opacity={0.12} style={{ mixBlendMode: "multiply" }} />
      {flor < -1 ? null : null}
    </g>
  );
};
/* ------------------------------------------------------------------ B10 v2: dünya koordinatlı katmanlar (her kamerada doğru yerde) */
const pxm = (X: number, Y: number, Z: number) => yanF() / yanD(X, Z, Y);
/** tuyW [[t0, X, Y, Z, düşüş_m, ölçek]] */
export const TuylerW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.tuyW ?? []) as number[][]).map(([t0, X, Y, Z, dus, sc = 1], i) => {
      if (tg < t0) return null;
      const u = Math.min(1, (tg - t0) / 3.2);
      const Yy = Math.max(0.01, Y - dus * u), Xx = X + 0.08 * Math.sin((tg - t0) * 2.6 + i) * (1 - u * 0.5);
      const [x, y] = yanP(Xx, Yy, Z);
      const k = pxm(Xx, Yy, Z) * 0.1 / 80 * sc;
      const r = 35 * Math.sin((tg - t0) * 2.6 + i + 0.8);
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
          <path d="M 0 -40 C 18 -30 20 10 4 40 L -4 40 C -20 10 -18 -30 0 -40 Z" fill="#9aa6b8" stroke={O} strokeWidth={2.5 / Math.max(0.3, k)} />
          <path d="M 0 -36 L 0 46" stroke="#e8ecf2" strokeWidth={2} />
        </g>
      );
    })}
  </g>
);
/** pulW [[t0, X, Y, Z]] (kolyeden dökülen altın pullar) */
export const PullarW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.pulW ?? []) as number[][]).map(([t0, X, Y, Z], i) => {
      if (tg < t0 || tg > t0 + 1.6) return null;
      const u = (tg - t0) / 1.6;
      const Yy = Y - 1.4 * u * u;
      const [x, y] = yanP(X + 0.02 * Math.sin((tg - t0) * 9 + i), Yy, Z);
      const k = pxm(X, Yy, Z) * 0.012 / 8;
      const par = 0.5 + 0.5 * Math.sin((tg - t0) * 22 + i);
      return <g key={i} transform={`translate(${x} ${y}) rotate(${(tg - t0) * 400 + i * 40}) scale(${k * (0.6 + 0.6 * Math.abs(Math.cos((tg - t0) * 11 + i)))} ${k})`}>
        <path d="M -4 -3 L 3 -4 L 5 2 L -2 4 Z" fill={par > 0.7 ? "#fff6c0" : "#e2b43c"} stroke="#7a5a10" strokeWidth={0.8} />
      </g>;
    })}
  </g>
);
/** serpW [[t0, t1, Y, Z, X0, X1]]: odadan geçen tuvalet kâğıdı (dünya) */
export const SerpantinW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => (
  <g>
    {((p.serpW ?? []) as number[][]).map(([t0, t1, Y0, Z0, X0, X1], i) => {
      if (tg < t0 || tg > t1 + 0.8) return null;
      const u = Math.min(1, (tg - t0) / (t1 - t0));
      const n = 40, pts: [number, number, number][] = [];
      for (let j = 0; j <= n * u; j++) {
        const k = j / n, X = X0 + (X1 - X0) * k;
        pts.push([X, Y0 + 0.35 * Math.sin(k * 9 + tg * 3 + i) + 0.12 * Math.sin(k * 23 - tg * 5), Z0 + 0.3 * Math.sin(k * 5 + i)]);
      }
      if (pts.length < 2) return null;
      const sc = pts.map((q) => yanP(...q));
      const d = `M ${sc.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")}`;
      const son = pts[pts.length - 1], w = pxm(son[0], son[1], son[2]) * 0.1;
      const op = tg > t1 ? 1 - (tg - t1) / 0.8 : 1;
      return (
        <g key={i} opacity={op}>
          <path d={d} stroke={O} strokeWidth={w * 1.2} fill="none" strokeLinejoin="round" />
          <path d={d} stroke="#f6f4ee" strokeWidth={w} fill="none" strokeLinejoin="round" />
          <g transform={`translate(${sc[sc.length - 1][0]} ${sc[sc.length - 1][1]}) rotate(${tg * 900})`}>
            <circle r={w * 0.65} fill="#f6f4ee" stroke={O} strokeWidth={3} />
            <circle r={w * 0.22} fill="#c8b89a" stroke={O} strokeWidth={2} />
          </g>
        </g>
      );
    })}
  </g>
);
/** eceBacakW [[t, X, kalçaY, Z, açı°]] (+ duran bacak): tekme. eceBacakVar aralığında */
export const EceBacakW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.eceBacakW || !aralik(p.eceBacakVar, tg)) return null;
  const [X, Y, Z, a] = kfS(p.eceBacakW, tg, [0, 0.86, 0, 0]);
  const [hx, hy] = yanP(X, Y, Z);
  const pm = pxm(X, Y * 0.5, Z);
  const [sx, sy] = yanP(X + 0.12, Y, Z + 0.05);
  return (
    <g>
      <EceBacak p={{ eceBacak: [[0, sx, sy, pm, -4]], eceBacakVar: [[-99, 999]] }} tg={0} />
      <EceBacak p={{ eceBacak: [[0, hx, hy, pm, a]], eceBacakVar: [[-99, 999]] }} tg={0} />
    </g>
  );
};
export const _rnd = random;
