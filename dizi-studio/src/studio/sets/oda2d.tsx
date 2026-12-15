/* =====================================================================================
 * ODA2D (GENEL, parametreli): "sahne2d" için kutu oda / koridor kurucu. B20 (7/24 final) için yazıldı; bölüme özel değil.
 * Bir oda = duvarlar (alt lambri + üst boya + süpürgelik), zemin (karo/parke), tavan (karo + floresan paneller), pencereler
 * (dış manzara paralaksla, panjur, perde, ışık çizgileri), kapılar (camlı, numaralı, kart okuyuculu, açılır kanat, arkası koridor),
 * duvar süsleri (pano, saat, fotoğraf, levha, afiş) ve eşya kataloğu (sets/hastaneEsya.tsx). Kamera odanın içindeyken dışbükey kutunun
 * iç yüzleri ekranı örtüşmeden böler, bu yüzden duvarlar sırasız çizilir.
 *
 * Dünya (metre): oda X [x1,x2], Z [z1,z2], Y [0,H]. Duvar adları: "z1" (ön), "z2" (arka), "x1", "x2".
 *   Açıklık konumu duvar boyunca dünya koordinatıdır: z-duvarlarında [a,b] = X aralığı, x-duvarlarında [a,b] = Z aralığı.
 *
 * Kullanım: SETLER içinde odaSet("oda24") gibi hazır ad; p[ad] ile her alan ezilir:
 *   p.oda24 = { panjur: [[T,0..1]] (tüm pencereler; 1 kapalı), gunes: [[T,0..1]] (pencere ışığı), flor: [[T,0..1]] (floresan),
 *               floresanTit: "bozuk"|null, dolapAcik: [[T,0..1]], kapiAcik: {kapıAdı: [[T,0..1]]}, esyaEk: [...], esyaYok: [ad...],
 *               saat: "07:24", isikEk: Isik2D[], karanlik: [[T,v]], film: CSS }
 * Hazırlar (ODA_HAZIR): oda24 (7. servis, Oda 24), doktorOda (Deniz'in odası), servis (7. servis koridoru + hemşire masası),
 *   vezne (eski hastane veznesi, 13 yıl önce), ziyaret (ziyaret kapısı ve salonu), camasirhane, salonRuya (P1 rüyadaki ev salonu).
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import type { Kamera2D, V3 } from "../engine/izdusum2d";
import { Pth, Kutu2, Dz2, duvarGeo, O2, type Duvar } from "./cizim2d";
import { kf1, kfL, type Prm } from "../engine/anahtar";
import type { Isik2D, Nesne2D, SetFn, KarakterIsikHazir } from "./set2d";
import { esyaCiz, duvarSusCiz, type Esya2D, type DuvarSus } from "./hastaneEsya";

export type { Duvar };
type C = Kamera2D;
export type Pencere = {
  ad?: string; duvar: Duvar; a: number; b: number; alt: number; ust: number;
  /** dış manzara */ dis?: "bahce" | "gece" | "neon" | "gok" | "bina";
  /** panjur (dışarıda, yukarıdan iner): 0 açık, 1 kapalı; aralik: kapalıyken lamel arası ışık (0..1) */
  panjur?: number; aralik?: number;
  perde?: { renk: string; acik: number };
  /** güneş/ışık yönü (dışarıdan içeri birim yön) ve rengi; cizgi: lamel ışık çizgileri hangi yüzeylere düşer
   *  ({x} ya da {z}: o değerdeki düşey düzlem; yakın plandaki kişinin üstüne çizgi düşürmek için) */
  gunes?: V3; gunesRenk?: string; gunesGuc?: number; cizgiYuzey?: ("zemin" | Duvar | { x?: number; z?: number; guc?: number })[];
};
export type Kapi = {
  ad?: string; duvar: Duvar; a: number; b: number; ust?: number; renk?: string; cam?: boolean; camKafes?: boolean;
  /** 0 kapalı .. 1 açık (90°) */ acik?: number; mentese?: "a" | "b"; ice?: boolean;
  numara?: string; kart?: boolean; kartIsik?: number; arka?: "koridor" | "karanlik" | "isik"; cift?: boolean; levhaUst?: string;
  /** B20 (genel): kapı altı aralığından sızan ışık çizgisi (renk); gücü s.kapiAlt[ad] [[T,0..1]] ile (nabız, sönme); kapı açılınca söner */
  altIsik?: string;
};
export type OdaAyar = {
  x1: number; x2: number; z1: number; z2: number; H: number;
  duvar: { ust: string; alt?: string; lambri?: number; supur?: string; desen?: "duz" | "duvarKagidi" | "fayans"; desenRenk?: string };
  zemin: { renk: string; karo?: number; derz?: string; tur?: "karo" | "parke" | "beton" | "hali"; hali?: { x1: number; x2: number; z1: number; z2: number; renk: string; kenar: string } };
  tavan: { renk: string; karo?: number; floresan?: [number, number][]; ampul?: V3 | null };
  pencereler?: Pencere[]; kapilar?: Kapi[]; sus?: DuvarSus[]; esya?: Esya2D[];
  isik: { karanlik: number; renk: string; floresanGuc?: number; floresanR?: number; ek?: Isik2D[] };
  kar: KarakterIsikHazir; anahtar: V3; golge?: number; film?: string; ton?: { renk: string; k: number; mod?: string }[]; pus?: { renk: string; k: number } | false;
};

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export { Pth, Kutu2, Dz2, duvarGeo, O2 };

/* ---------------------------------------------------------------- DIŞ MANZARA (pencereden; paralaks için gerçek dünya düzlemleri) */
const disCiz = (c: C, tur: string, o: OdaAyar, d: Duvar, T: number, id: string): React.ReactNode => {
  const g = duvarGeo(o, d);
  const n = g.n; // içe normal; dışarısı -n
  const ileri = (m: number, s: number, y: number): V3 => { const p = g.P(s, y); return [p[0] - n[0] * m, y, p[2] - n[2] * m]; };
  const s0 = Math.min(g.sol, g.sag2) - 30, s1 = Math.max(g.sol, g.sag2) + 30;
  const el: React.ReactNode[] = [];
  const gokRenk = tur === "gece" ? ["#0c1424", "#1c2a40"] : tur === "neon" ? ["#140c10", "#2a1418"] : ["#b8c8d0", "#e6ecea"];
  el.push(<defs key="d"><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={gokRenk[0]} /><stop offset="1" stopColor={gokRenk[1]} /></linearGradient></defs>);
  el.push(<g key="gok">{Pth(c, [ileri(60, s0, -5), ileri(60, s1, -5), ileri(60, s1, 40), ileri(60, s0, 40)], `url(#${id}g)`, 0)}</g>);
  if (tur === "bahce" || tur === "gok") {
    // karşı kanat (hastanenin öbür binası), çimen, ağaçlar, yol
    el.push(<g key="bina">{Pth(c, [ileri(26, s0, -4), ileri(26, s1, -4), ileri(26, s1, 9), ileri(26, s0, 9)], "#c9c6bc", 0)}</g>);
    for (let i = 0; i < 18; i++) {
      const s = s0 + 4 + i * 3.4;
      for (const y of [1.2, 4.2, 7.2]) el.push(<g key={`bp${i}${y}`}>{Pth(c, [ileri(25.95, s, y - o.H * 0), ileri(25.95, s + 1.4, y), ileri(25.95, s + 1.4, y + 1.5), ileri(25.95, s, y + 1.5)], (i + y) % 3 < 1 ? "#8a9aa0" : "#7d8c94", "#6a7276", 1.2)}</g>);
    }
    el.push(<g key="cim">{Pth(c, [ileri(0.3, s0, -3.6), ileri(0.3, s1, -3.6), ileri(26, s1, -3.6), ileri(26, s0, -3.6)], "#7f9a6a", 0)}</g>);
    el.push(<g key="yol">{Pth(c, [ileri(9, s0, -3.58), ileri(9, s1, -3.58), ileri(11, s1, -3.58), ileri(11, s0, -3.58)], "#b9b2a4", 0)}</g>);
    for (let i = 0; i < 9; i++) {
      const s = s0 + 8 + i * 7 + random(`ag${id}${i}`) * 3, m = 14 + random(`am${id}${i}`) * 8;
      const tp = c.p(...ileri(m, s, -3.6)), ub = c.p(...ileri(m, s, 3.4 + random(`ah${i}`) * 2));
      if (tp[2] < 0.1) continue;
      const r = (ub[1] - tp[1]) * -0.36;
      const sal = Math.sin(T * 0.9 + i) * r * 0.03;
      el.push(<g key={`ag${i}`}><path d={`M ${tp[0]} ${tp[1]} L ${tp[0]} ${ub[1] + r * 0.8}`} stroke="#5a4a3a" strokeWidth={Math.max(1.5, r * 0.12)} />
        <ellipse cx={ub[0] + sal} cy={ub[1]} rx={r} ry={r * 1.12} fill={i % 2 ? "#6a8a58" : "#5e7e52"} /><ellipse cx={ub[0] - r * 0.3 + sal} cy={ub[1] - r * 0.3} rx={r * 0.55} ry={r * 0.5} fill="#86a670" opacity={0.6} /></g>);
    }
  } else if (tur === "gece" || tur === "bina") {
    el.push(<g key="bina">{Pth(c, [ileri(22, s0, -4), ileri(22, s1, -4), ileri(22, s1, 10), ileri(22, s0, 10)], tur === "gece" ? "#141a26" : "#bab6aa", 0)}</g>);
    for (let i = 0; i < 20; i++) for (const y of [0.5, 3.5, 6.5]) {
      if (random(`gw${id}${i}${y}`) < 0.6) continue;
      const s = s0 + 4 + i * 3.1;
      el.push(<g key={`gw${i}${y}`}>{Pth(c, [ileri(21.9, s, y), ileri(21.9, s + 1.1, y), ileri(21.9, s + 1.1, y + 1.3), ileri(21.9, s, y + 1.3)], tur === "gece" ? "#d8b46a" : "#8a9298", 0)}</g>);
    }
  } else if (tur === "neon") {
    // rüya: karanlık sokak, karşıda turuncu neon tabelalı dükkân (market neonunun rengi)
    el.push(<g key="bina">{Pth(c, [ileri(9, s0, -4), ileri(9, s1, -4), ileri(9, s1, 8), ileri(9, s0, 8)], "#1a1214", 0)}</g>);
    const tab = [ileri(8.95, -1.6, 1.4), ileri(8.95, 1.6, 1.4), ileri(8.95, 1.6, 2.2), ileri(8.95, -1.6, 2.2)];
    const ft = 0.85 + 0.15 * Math.sin(T * 37) * Math.sin(T * 11);
    el.push(<g key="tab">{Pth(c, tab, "#3a1a0a", 0)}<g opacity={ft}>{Pth(c, tab.map((p, i) => [p[0], p[1] + (i < 2 ? 0.12 : -0.12), p[2]] as V3), "#ff8a2a", "#ffd2a0", 3)}</g></g>);
  }
  return <g>{el}</g>;
};

/* ---------------------------------------------------------------- ODA */
const PANEL = 0.6;
export const odaCiz = (c: C, o: OdaAyar, T: number, f: number, s: Prm, id: string) => {
  const arka: React.ReactNode[] = [];
  const nes: Nesne2D[] = [];
  const kay: Isik2D[] = [];
  const parlama: React.ReactNode[] = [];
  const on: React.ReactNode[] = [];
  const { x1, x2, z1, z2, H } = o;
  arka.push(<rect key="bg" x={-200} y={-200} width={1480} height={2320} fill="#0e0c0c" />);
  // ---------------- zemin
  const zr = o.zemin;
  arka.push(<g key="zem">{Pth(c, [[x1, 0, z1], [x2, 0, z1], [x2, 0, z2], [x1, 0, z2]], zr.renk, O2, 2)}</g>);
  const karo = zr.karo ?? 0.6;
  if (zr.tur === "parke") {
    for (let x = x1 + 0.18; x < x2; x += 0.18) { const d = c.cz([x, 0.001, z1], [x, 0.001, z2]); if (d) arka.push(<path key={`pk${x.toFixed(2)}`} d={d} stroke={zr.derz ?? "#00000022"} strokeWidth={1.4} />); }
    for (let i = 0; i < 70; i++) { const x = x1 + 0.18 * Math.floor(random(`pkx${i}`) * ((x2 - x1) / 0.18)), z = z1 + random(`pkz${i}`) * (z2 - z1); const d = c.cz([x, 0.001, z], [x + 0.18, 0.001, z]); if (d) arka.push(<path key={`pkk${i}`} d={d} stroke={zr.derz ?? "#00000022"} strokeWidth={1.2} />); }
  } else if (zr.tur !== "beton") {
    for (let x = Math.ceil(x1 / karo) * karo; x < x2; x += karo) { const d = c.cz([x, 0.001, z1], [x, 0.001, z2]); if (d) arka.push(<path key={`zx${x.toFixed(2)}`} d={d} stroke={zr.derz ?? "#0000001c"} strokeWidth={1.5} />); }
    for (let z = Math.ceil(z1 / karo) * karo; z < z2; z += karo) { const d = c.cz([x1, 0.001, z], [x2, 0.001, z]); if (d) arka.push(<path key={`zz${z.toFixed(2)}`} d={d} stroke={zr.derz ?? "#0000001c"} strokeWidth={1.5} />); }
  }
  if (zr.hali) { const h = zr.hali; arka.push(<g key="hali">{Pth(c, [[h.x1, 0.004, h.z1], [h.x2, 0.004, h.z1], [h.x2, 0.004, h.z2], [h.x1, 0.004, h.z2]], h.renk, h.kenar, 3)}{Pth(c, [[h.x1 + 0.12, 0.005, h.z1 + 0.12], [h.x2 - 0.12, 0.005, h.z1 + 0.12], [h.x2 - 0.12, 0.005, h.z2 - 0.12], [h.x1 + 0.12, 0.005, h.z2 - 0.12]], "none", h.kenar, 2)}</g>); }
  // ---------------- tavan
  const tv = o.tavan;
  arka.push(<g key="tav">{Pth(c, [[x1, H, z1], [x2, H, z1], [x2, H, z2], [x1, H, z2]], tv.renk, O2, 2)}</g>);
  if (tv.karo) {
    for (let x = Math.ceil(x1 / tv.karo) * tv.karo; x < x2; x += tv.karo) { const d = c.cz([x, H - 0.001, z1], [x, H - 0.001, z2]); if (d) arka.push(<path key={`tx${x.toFixed(2)}`} d={d} stroke="#00000018" strokeWidth={1.2} />); }
    for (let z = Math.ceil(z1 / tv.karo) * tv.karo; z < z2; z += tv.karo) { const d = c.cz([x1, H - 0.001, z], [x2, H - 0.001, z]); if (d) arka.push(<path key={`tz${z.toFixed(2)}`} d={d} stroke="#00000018" strokeWidth={1.2} />); }
  }
  const flor = cl(kfL(s.flor, T, [1])[0]);
  const titTur = s.floresanTit as string | undefined;
  (tv.floresan ?? []).forEach(([fx, fz], i) => {
    if (c.d(fx, H, fz) < 0.25) return;
    let tit = flor;
    if (titTur === "bozuk" && i === ((s.bozukPanel as number) ?? 1)) tit *= random(`fl${Math.floor(T * 9)}`) < 0.18 ? 0.25 : 1;
    else tit *= 0.985 + 0.015 * Math.sin(T * 120 + i);
    arka.push(<g key={`fl${i}`}>{Pth(c, [[fx - PANEL / 2, H - 0.002, fz - PANEL], [fx + PANEL / 2, H - 0.002, fz - PANEL], [fx + PANEL / 2, H - 0.002, fz + PANEL], [fx - PANEL / 2, H - 0.002, fz + PANEL]], tit > 0.5 ? "#f4f8f2" : "#9aa29c", "#8a908a", 2)}</g>);
    if (tit > 0.05) {
      kay.push({ tur: "nokta", p: [fx, H - 0.3, fz], r: o.isik.floresanR ?? 3.2, guc: (o.isik.floresanGuc ?? 0.9) * tit });
      kay.push({ tur: "nokta", p: [fx, 0.05, fz], r: (o.isik.floresanR ?? 3.2) * 0.75, guc: 0.45 * tit, elips: 0.55 });
      const sp = c.p(fx, H - 0.01, fz);
      if (sp[2] > 0.2) parlama.push(<ellipse key={`fh${i}`} cx={sp[0]} cy={sp[1]} rx={0.55 * c.olcek(sp[2])} ry={0.22 * c.olcek(sp[2])} fill="#f2fff4" opacity={0.18 * tit} />);
    }
  });
  // ---------------- duvarlar
  const dw = o.duvar;
  const lam = dw.lambri ?? 0;
  const duvarlar: [Duvar, V3[]][] = [
    ["z2", [[x1, 0, z2], [x2, 0, z2], [x2, H, z2], [x1, H, z2]]],
    ["z1", [[x1, 0, z1], [x2, 0, z1], [x2, H, z1], [x1, H, z1]]],
    ["x1", [[x1, 0, z1], [x1, 0, z2], [x1, H, z2], [x1, H, z1]]],
    ["x2", [[x2, 0, z1], [x2, 0, z2], [x2, H, z2], [x2, H, z1]]],
  ];
  for (const [ad, pts] of duvarlar) {
    const w: React.ReactNode[] = [];
    w.push(<g key="u">{Pth(c, pts, dw.ust, O2, 2)}</g>);
    if (lam > 0) w.push(<g key="l">{Pth(c, pts.map((p) => [p[0], Math.min(p[1], lam), p[2]] as V3), dw.alt ?? dw.ust, O2, 1.6)}</g>);
    if (lam > 0) { const a = pts[0], b = pts[1]; const d = c.cz([a[0], lam + 0.04, a[2]], [b[0], lam + 0.04, b[2]]); if (d) w.push(<path key="lc" d={d} stroke="#00000030" strokeWidth={3} />); }
    if (dw.supur) { const a = pts[0], b = pts[1]; w.push(<g key="s">{Pth(c, [a, b, [b[0], 0.1, b[2]], [a[0], 0.1, a[2]]], dw.supur, O2, 1.4)}</g>); }
    if (dw.desen === "duvarKagidi") {
      const g = duvarGeo(o, ad, 0.002);
      const [s0, s1] = [Math.min(g.sol, g.sag2), Math.max(g.sol, g.sag2)];
      for (let sv = s0 + 0.22; sv < s1; sv += 0.22) { const d = c.cz(g.P(sv, lam), g.P(sv, H)); if (d) w.push(<path key={`dk${sv.toFixed(2)}`} d={d} stroke={dw.desenRenk ?? "#00000014"} strokeWidth={3} strokeDasharray="6 10" />); }
    } else if (dw.desen === "fayans") {
      const g = duvarGeo(o, ad, 0.002);
      const [s0, s1] = [Math.min(g.sol, g.sag2), Math.max(g.sol, g.sag2)];
      for (let sv = s0 + 0.2; sv < s1; sv += 0.2) { const d = c.cz(g.P(sv, 0), g.P(sv, lam)); if (d) w.push(<path key={`fy${sv.toFixed(2)}`} d={d} stroke="#00000016" strokeWidth={1.2} />); }
      for (let y = 0.2; y < lam; y += 0.2) { const d = c.cz(g.P(s0, y), g.P(s1, y)); if (d) w.push(<path key={`fyy${y.toFixed(2)}`} d={d} stroke="#00000016" strokeWidth={1.2} />); }
    }
    arka.push(<g key={`w${ad}`}>{w}</g>);
  }
  // ---------------- pencereler
  const panjurG = s.panjur;
  const gunesG = s.gunes;
  (o.pencereler ?? []).forEach((pn, i) => {
    const g = duvarGeo(o, pn.duvar, 0.003);
    const P4: V3[] = [g.P(pn.a, pn.alt), g.P(pn.b, pn.alt), g.P(pn.b, pn.ust), g.P(pn.a, pn.ust)];
    const d = c.q(P4);
    if (!d) return;
    const cid = `${id}p${i}`;
    const kap = cl(panjurG !== undefined ? kfL(panjurG, T, [0])[0] : pn.panjur ?? 0);
    const ar = pn.aralik ?? 0.25;
    const gun = cl(gunesG !== undefined ? kfL(gunesG, T, [1])[0] : 1);
    // derinlik: pencere girintisi (duvar kalınlığı 0.22)
    const derin = (s2: number, y: number): V3 => { const p = g.P(s2, y); return [p[0] - g.n[0] * 0.22, y, p[2] - g.n[2] * 0.22]; };
    arka.push(
      <g key={`pn${i}`}>
        <defs><clipPath id={cid}><path d={d} /></clipPath></defs>
        <g clipPath={`url(#${cid})`}>
          {disCiz(c, pn.dis ?? "gok", o, pn.duvar, T, cid)}
          {/* panjur lamelleri (dış yüzde, yukarıdan iner) */}
          {kap > 0.005 ? (() => {
            const yA = pn.ust - (pn.ust - pn.alt) * kap;
            const L: React.ReactNode[] = [];
            L.push(<g key="pz">{Pth(c, [derin(pn.a - 0.05, yA), derin(pn.b + 0.05, yA), derin(pn.b + 0.05, pn.ust + 0.05), derin(pn.a - 0.05, pn.ust + 0.05)], "#b8bcb4", 0)}</g>);
            for (let y = pn.ust; y > yA; y -= 0.045) {
              const gap = c.q([derin(pn.a - 0.05, y - 0.045), derin(pn.b + 0.05, y - 0.045), derin(pn.b + 0.05, y - 0.045 + 0.006 + 0.008 * ar), derin(pn.a - 0.05, y - 0.045 + 0.006 + 0.008 * ar)]);
              if (gap) L.push(<path key={`lg${y.toFixed(3)}`} d={gap} fill={pn.dis === "gece" ? "#2a3448" : "#fffbe8"} opacity={gun * 0.95} />);
              const cz = c.cz(derin(pn.a - 0.05, y), derin(pn.b + 0.05, y));
              if (cz) L.push(<path key={`lc${y.toFixed(3)}`} d={cz} stroke="#7a7e78" strokeWidth={1} opacity={0.6} />);
            }
            return <g>{L}</g>;
          })() : null}
        </g>
        {/* girinti kenarları + denizlik + kasa */}
        {Pth(c, [g.P(pn.a, pn.alt), g.P(pn.b, pn.alt), derin(pn.b, pn.alt), derin(pn.a, pn.alt)], "#dcdcd4", O2, 1.8)}
        {Pth(c, [g.P(pn.a, pn.alt), derin(pn.a, pn.alt), derin(pn.a, pn.ust), g.P(pn.a, pn.ust)], "#cfd0c8", O2, 1.6)}
        {Pth(c, [g.P(pn.b, pn.alt), derin(pn.b, pn.alt), derin(pn.b, pn.ust), g.P(pn.b, pn.ust)], "#cfd0c8", O2, 1.6)}
        {(() => { const m = (pn.a + pn.b) / 2; const dd = c.cz(derin(m, pn.alt), derin(m, pn.ust)); return dd ? <path d={dd} stroke="#e8e8e2" strokeWidth={Math.max(2, 0.05 * c.olcek(c.d(...derin(m, (pn.alt + pn.ust) / 2))))} /> : null; })()}
        {Pth(c, [g.P(pn.a - 0.05, pn.alt - 0.04), g.P(pn.b + 0.05, pn.alt - 0.04), derin(pn.b + 0.05, pn.alt + 0.02).map((v, k) => (k === 1 ? pn.alt : v)) as V3, derin(pn.a - 0.05, pn.alt + 0.02).map((v, k) => (k === 1 ? pn.alt : v)) as V3], "#eeeee8", O2, 1.6)}
        {pn.perde ? (() => {
          const pa = pn.perde;
          const yarim = (pn.b - pn.a) / 2 * (1 - cl(pa.acik));
          const kat = (sa: number, sb: number, k: string) => {
            const pts: V3[] = [g.P(sa, pn.alt - 0.25), g.P(sb, pn.alt - 0.25), g.P(sb, pn.ust + 0.2), g.P(sa, pn.ust + 0.2)].map((p) => [p[0] + g.n[0] * 0.06, p[1], p[2] + g.n[2] * 0.06] as V3);
            const dd = c.q(pts);
            if (!dd) return null;
            const kv: React.ReactNode[] = [];
            for (let u = 0.12; u < 1; u += 0.16) { const ss = sa + (sb - sa) * u; const cz = c.cz([...g.P(ss, pn.alt - 0.2)].map((v, j) => v + g.n[j] * 0.06) as V3, [...g.P(ss, pn.ust + 0.15)].map((v, j) => v + g.n[j] * 0.06) as V3); if (cz) kv.push(<path key={u} d={cz} stroke="#00000030" strokeWidth={4} />); }
            return <g key={k}><path d={dd} fill={pa.renk} stroke={O2} strokeWidth={2} opacity={0.96} />{kv}</g>;
          };
          return <g>{kat(pn.a - 0.15, pn.a + yarim + 0.08, "pl")}{kat(pn.b - yarim - 0.08, pn.b + 0.15, "pr")}</g>;
        })() : null}
      </g>,
    );
    // ışık: pencere ağzı + zemine düşen yama (panjur kapalıyken lamel çizgileri)
    const gr = pn.gunesGuc ?? 0.8;
    const D: V3 = pn.gunes ?? [-g.n[0] * -1 * 0.6, -0.55, -g.n[2] * -1 * 0.6];
    const yuzeyler = pn.cizgiYuzey ?? ["zemin"];
    const proje = (p: V3, yz: "zemin" | Duvar | { x?: number; z?: number }): V3 | null => {
      let t = -1;
      if (typeof yz === "object") {
        if (yz.z !== undefined) t = Math.abs(D[2]) > 0.01 ? (yz.z - p[2]) / D[2] : -1;
        else if (yz.x !== undefined) t = Math.abs(D[0]) > 0.01 ? (yz.x - p[0]) / D[0] : -1;
      } else if (yz === "zemin") t = D[1] < -0.01 ? -p[1] / D[1] : -1;
      else if (yz === "x1") t = D[0] < -0.01 ? (o.x1 + 0.004 - p[0]) / D[0] : -1;
      else if (yz === "x2") t = D[0] > 0.01 ? (o.x2 - 0.004 - p[0]) / D[0] : -1;
      else if (yz === "z1") t = D[2] < -0.01 ? (o.z1 + 0.004 - p[2]) / D[2] : -1;
      else if (yz === "z2") t = D[2] > 0.01 ? (o.z2 - 0.004 - p[2]) / D[2] : -1;
      if (t <= 0) return null;
      const q: V3 = [p[0] + D[0] * t, p[1] + D[1] * t, p[2] + D[2] * t];
      if (q[0] < o.x1 - 0.01 || q[0] > o.x2 + 0.01 || q[2] < o.z1 - 0.01 || q[2] > o.z2 + 0.01 || q[1] < -0.01 || q[1] > H) return null;
      return q;
    };
    const acikK = 1 - kap;
    const serit = (ya: number, yb: number, guc: number, key: string) => {
      for (const yz of yuzeyler) {
        const pts = [g.P(pn.a, ya), g.P(pn.b, ya), g.P(pn.b, yb), g.P(pn.a, yb)].map((p) => proje(p, yz));
        if (pts.every((v) => v)) kay.push({ tur: "poli", pts: pts as V3[], guc: guc * (typeof yz === "object" ? (yz.guc ?? 0.6) : 1), renk: pn.gunesRenk, bulanik: kap > 0.5 ? 6 : 14 });
        void key;
      }
    };
    if (gun > 0.01) {
      if (acikK > 0.02) serit(pn.alt, pn.alt + (pn.ust - pn.alt) * acikK, gr * gun, `a${i}`);
      if (kap > 0.02 && ar > 0.01) {
        const yA = pn.ust - (pn.ust - pn.alt) * kap;
        for (let y = pn.ust; y > yA + 0.04; y -= 0.09) serit(y - 0.028, y - 0.016, gr * gun * ar * 1.1, `l${i}${y}`);
      }
      // pencere ağzının kendisi (aydınlık açıklık)
      kay.push({ tur: "poli", pts: P4, guc: gun * (0.3 + 0.7 * acikK + 0.25 * ar * kap), renk: pn.gunesRenk, bulanik: 6 });
    }
  });
  // ---------------- kapılar
  const kapiAcikS = (s.kapiAcik ?? {}) as Record<string, number[][]>;
  (o.kapilar ?? []).forEach((kp, i) => {
    const g = duvarGeo(o, kp.duvar, 0.004);
    const ust = kp.ust ?? 2.1;
    const ac = cl(kp.ad && kapiAcikS[kp.ad] ? kfL(kapiAcikS[kp.ad], T, [0])[0] : kp.acik ?? 0);
    const kasa: V3[] = [g.P(kp.a - 0.06, 0), g.P(kp.b + 0.06, 0), g.P(kp.b + 0.06, ust + 0.06), g.P(kp.a - 0.06, ust + 0.06)];
    const bos: V3[] = [g.P(kp.a, 0), g.P(kp.b, 0), g.P(kp.b, ust), g.P(kp.a, ust)];
    const el: React.ReactNode[] = [];
    el.push(<g key="ks">{Pth(c, kasa, "#d8d6cc", O2, 2)}</g>);
    // açıklık: arkası
    if (ac > 0.01) {
      const db = c.q(bos);
      if (db) {
        const cid = `${id}k${i}`;
        const geri = (s2: number, y: number, m: number): V3 => { const p = g.P(s2, y); return [p[0] - g.n[0] * m, y, p[2] - g.n[2] * m]; };
        const arkaTur = kp.arka ?? "koridor";
        el.push(
          <g key="ar">
            <defs><clipPath id={cid}><path d={db} /></clipPath></defs>
            <g clipPath={`url(#${cid})`}>
              <path d={db} fill={arkaTur === "karanlik" ? "#0a0a0c" : arkaTur === "isik" ? "#f2f4ee" : "#9aa49e"} />
              {arkaTur === "koridor" ? <g>
                {Pth(c, [geri(kp.a - 2, 0, 0.1), geri(kp.b + 2, 0, 0.1), geri(kp.b + 2, 0, 2.6), geri(kp.a - 2, 0, 2.6)], "#a8b0a8", 0)}
                {Pth(c, [geri(kp.a - 2, 0, 2.6), geri(kp.b + 2, 0, 2.6), geri(kp.b + 2, 2.7, 2.6), geri(kp.a - 2, 2.7, 2.6)], "#cdd3c8", O2, 1.5)}
                {Pth(c, [geri(kp.a - 2, 0, 2.6), geri(kp.b + 2, 0, 2.6), geri(kp.b + 2, 1.1, 2.6), geri(kp.a - 2, 1.1, 2.6)], "#9fb4a6", 0)}
              </g> : null}
            </g>
          </g>,
        );
      }
    }
    // kanat (menteşe a ya da b; içe açılır): açı 90*ac
    const mA = kp.mentese === "b" ? kp.b : kp.a, uA = kp.mentese === "b" ? kp.a : kp.b;
    const an = (ac * Math.PI) / 2 * ((kp.ice ?? true) ? 1 : -1);
    const mp = g.P(mA, 0), up = g.P(uA, 0);
    const ux = up[0] - mp[0], uz = up[2] - mp[2], L = Math.hypot(ux, uz);
    const kx = (ux / L) * Math.cos(an) + g.n[0] * Math.sin(an) * L / L, kz = (uz / L) * Math.cos(an) + g.n[2] * Math.sin(an);
    const ucN: V3 = [mp[0] + kx * L, 0, mp[2] + kz * L];
    const kanat: V3[] = [[mp[0], 0.01, mp[2]], [ucN[0], 0.01, ucN[2]], [ucN[0], ust - 0.01, ucN[2]], [mp[0], ust - 0.01, mp[2]]];
    const kR = kp.renk ?? "#c8ccc4";
    const kanatCiz = (
      <g key="kn">
        {Pth(c, kanat, kR, O2, 2)}
        {kp.cam ? (() => {
          const at = (u: number, y: number): V3 => [mp[0] + kx * L * u, y, mp[2] + kz * L * u];
          const cam = [at(0.25, 1.25), at(0.75, 1.25), at(0.75, 1.85), at(0.25, 1.85)];
          return <g>{Pth(c, cam, ac > 0.3 ? "#b8c4c0" : "#3a4a48", O2, 2)}{kp.camKafes ? [0.33, 0.5, 0.67].map((u) => { const d1 = c.cz(at(0.25 + 0.5 * u, 1.25), at(0.25 + 0.5 * u, 1.85)); return d1 ? <path key={u} d={d1} stroke="#7a8480" strokeWidth={1.2} /> : null; }) : null}</g>;
        })() : null}
        {(() => { const at = (u: number, y: number): V3 => [mp[0] + kx * L * u + g.n[0] * 0.03, y, mp[2] + kz * L * u + g.n[2] * 0.03]; const d1 = c.cz(at(0.9, 1.02), at(0.78, 1.02)); return d1 ? <path d={d1} stroke="#8a8a84" strokeWidth={Math.max(2, 0.035 * c.olcek(c.d(...at(0.85, 1))))} strokeLinecap="round" /> : null; })()}
      </g>
    );
    el.push(kanatCiz);
    if (kp.cift) {
      // çift kanat: öbür yarı (kapalı ya da aynı açıklıkta)
    }
    // numara levhası, kart okuyucu
    if (kp.numara) {
      const m = (kp.a + kp.b) / 2;
      el.push(Dz2(c, g.P(m - 0.17, ust + 0.3), g.sag, [0, -1, 0], <g><rect x={0} y={0} width={34} height={14} rx={1.5} fill="#f4f2ea" stroke={O2} strokeWidth={0.6} /><rect x={0} y={0} width={34} height={3.4} fill="#4a7a6a" /><text x={17} y={11.6} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={6.6} fill="#1e2a28">{kp.numara}</text></g>, "nm"));
    }
    if (kp.levhaUst) {
      const m = (kp.a + kp.b) / 2;
      el.push(Dz2(c, g.P(m - 0.4, ust + 0.48), g.sag, [0, -1, 0], <g><rect x={0} y={0} width={80} height={14} rx={1} fill="#2e5a4e" stroke={O2} strokeWidth={0.6} /><text x={40} y={10} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={7.2} fill="#f2f4ee">{kp.levhaUst}</text></g>, "lu"));
    }
    if (kp.kart) {
      const kk = g.P(kp.b + 0.18, 1.15);
      const ki = kf1(s.kartIsik?.[kp.ad ?? ""], T, kp.kartIsik ?? 0);
      el.push(Dz2(c, kk, g.sag, [0, -1, 0], <g><rect x={0} y={0} width={8} height={12} rx={1.2} fill="#2a2e30" stroke={O2} strokeWidth={0.5} /><rect x={1.6} y={2} width={4.8} height={4} rx={0.6} fill="#1a1e20" /><circle cx={4} cy={9} r={1.1} fill={ki > 0.5 ? "#3ae07a" : "#e0483a"} /></g>, "ko"));
      const sp = c.p(...kk);
      if (sp[2] > 0.15) parlama.push(<circle key={`kl${i}`} cx={sp[0] + 0.04 * c.olcek(sp[2])} cy={sp[1] + 0.09 * c.olcek(sp[2])} r={0.03 * c.olcek(sp[2])} fill={ki > 0.5 ? "#5aff8a" : "#ff6a4a"} opacity={0.7} />);
    }
    // kapı altı ışığı: eşikte ince parlak çizgi + zemine yayılan yumuşak ışık (ışık haritasında kaynak)
    if (kp.altIsik && ac < 0.05) {
      const ag = kf1(s.kapiAlt?.[kp.ad ?? ""], T, 1);
      if (ag > 0.01) {
        const ic = (s2: number, m: number): V3 => { const p = g.P(s2, 0.003); return [p[0] + g.n[0] * m, 0.003, p[2] + g.n[2] * m]; };
        const cz = Pth(c, [ic(kp.a + 0.02, 0), ic(kp.b - 0.02, 0), ic(kp.b - 0.02, 0.025), ic(kp.a + 0.02, 0.025)], kp.altIsik, 0, 0, { fillOpacity: Math.min(1, 0.9 * ag) });
        const dk = (s2: number, y: number): V3 => { const p = g.P(s2, y); return [p[0] + g.n[0] * 0.004, y, p[2] + g.n[2] * 0.004]; };
        const dikey = Pth(c, [dk(kp.a + 0.02, 0), dk(kp.b - 0.02, 0), dk(kp.b - 0.02, 0.018), dk(kp.a + 0.02, 0.018)], "#fff2c0", 0, 0, { fillOpacity: Math.min(1, ag) });
        el.push(<g key="alt">{Pth(c, [ic(kp.a - 0.1, 0), ic(kp.b + 0.1, 0), ic(kp.b + 0.4, 0.6), ic(kp.a - 0.4, 0.6)], kp.altIsik, 0, 0, { fillOpacity: 0.28 * ag })}{cz}{dikey}</g>);
        kay.push({ tur: "poli", pts: [ic(kp.a - 0.1, 0), ic(kp.b + 0.1, 0), ic(kp.b + 0.4, 0.7), ic(kp.a - 0.4, 0.7)], guc: 0.55 * ag, renk: kp.altIsik, bulanik: 14 });
      }
    }
    arka.push(<g key={`kp${i}`}>{el}</g>);
    if (ac > 0.05 && kp.arka === "isik") kay.push({ tur: "poli", pts: bos, guc: 0.9 * ac, bulanik: 6 });
  });
  // ---------------- duvar süsleri + eşyalar
  for (const ds of [...(o.sus ?? []), ...((s.susEk as DuvarSus[] | undefined) ?? [])]) {
    const n = duvarSusCiz(c, o, ds, T, f, s);
    if (n) arka.push(<g key={`ds${arka.length}`}>{n}</g>);
  }
  const yok = new Set<string>((s.esyaYok as string[] | undefined) ?? []);
  for (const e of [...(o.esya ?? []), ...((s.esyaEk as Esya2D[] | undefined) ?? [])]) {
    if (e.ad && yok.has(e.ad)) continue;
    const r = esyaCiz(c, e, T, f, s, kay, parlama, id);
    for (const x of r) nes.push(x);
  }
  // ---------------- ışık
  const kayEk = (s.isikEk as Isik2D[] | undefined) ?? o.isik.ek ?? [];
  for (const k of kayEk) kay.push(k);
  if (o.tavan.ampul) {
    const amp = cl(kfL(s.ampul, T, [1])[0]);
    const a = o.tavan.ampul;
    kay.push({ tur: "nokta", p: a, r: 3.2, guc: 1.1 * amp, renk: "#fff0d8" });
    kay.push({ tur: "nokta", p: [a[0], 0.05, a[2]], r: 2.4, guc: 0.55 * amp, elips: 0.5, renk: "#ffe8c8" });
  }
  const karanlik = kf1(s.karanlik, T, o.isik.karanlik) * (0.55 + 0.45 * (o.tavan.floresan?.length ? 1 - flor * 0.35 : 1));
  return { arka, nes, kay, parlama, on, karanlik };
};

/* ---------------------------------------------------------------- HAZIR ODALAR */
const GERCEK_KAR: KarakterIsikHazir = { anahtar: { renk: "#eef2ee", guc: 0.5, yumusak: 1.6, genis: 0.95, golge: "#6e7a78" }, dolgu: 0.62, kenar: { aci: -100, renk: "#e4f0ec", guc: 0.24 }, sekme: { aci: 90, renk: "#b8c4b8", guc: 0.18 }, hacim: 0.25, ortam: "#d4dcd6" };
/** gerçeklik filmi: doygunluk düşük; soğuk gri-yeşil renk katmanla verilir (hue-rotate ten rengini yeşertir: KULLANILMAZ) */
export const FILM_GERCEK = "saturate(0.6) contrast(1.03)";
export const FILM_GERCEK_SICAK = "saturate(0.7) sepia(0.12) contrast(1.04)";
export const TON_GERCEK = [{ renk: "#7f9a8e", k: 0.34, mod: "soft-light" }, { renk: "#8aa498", k: 0.1, mod: "color" }];
export const TON_ALTIN = [{ renk: "#ffb060", k: 0.3, mod: "soft-light" }];

export const ODA_HAZIR: Record<string, OdaAyar> = {
  /** 7. servis Oda 24: dar, demir yatak, tek pencere (panjur), dolap, komodin, alçak sandalye. Kapı z1 (koridor), pencere z2. */
  oda24: {
    x1: -1.5, x2: 1.5, z1: 0, z2: 3.6, H: 2.8,
    duvar: { ust: "#e2e4da", alt: "#a9bfb2", lambri: 1.1, supur: "#7f978a" },
    zemin: { renk: "#b4b8ac", karo: 0.4, derz: "#00000018" },
    tavan: { renk: "#e8e8e0", karo: 0.6, floresan: [[0, 1.6]] },
    pencereler: [{ ad: "p", duvar: "z2", a: -0.65, b: 0.65, alt: 1.0, ust: 2.2, dis: "bahce", panjur: 0, aralik: 0.6, gunes: [-0.32, -0.42, -0.85], gunesRenk: "#fff6e0", gunesGuc: 0.9, cizgiYuzey: ["zemin", "x1", { z: 3.0, guc: 0.45 }] }],
    kapilar: [{ ad: "kapi", duvar: "z1", a: 0.55, b: 1.45, cam: true, camKafes: true, numara: "24", mentese: "b", arka: "koridor" }],
    sus: [{ tur: "saatDuvar", duvar: "x2", s: 2.6, y: 2.25, saat: "07:30" }, { tur: "afisKagit", duvar: "x1", s: 2.5, y: 1.7, w: 0.3, h: 0.42, renk: "#f2eee2", ad: "resim" }],
    esya: [
      { ad: "yatak", tur: "demirYatak", x: -0.75, z: 2.45, yon: 0, en: 0.92, boy: 2.0, ortu: "#c9d4dc", yastik: "#eef0ec" },
      { ad: "komodin", tur: "komodin", x: -0.85, z: 3.35, en: 0.45, der: 0.4, boy2: 0.62, renk: "#c8c2b2" },
      { ad: "foto", tur: "fotoCerceve", x: -0.9, z: 3.32, y: 0.62, yon: 15, foto: "anneElbise" },
      { ad: "dolap", tur: "dolap", x: 1.2, z: 2.6, en: 0.55, der: 0.55, boy2: 1.9, renk: "#cfc8b6", acik: 0 },
      { ad: "sandalye", tur: "sandalye", x: 0.35, z: 1.6, yon: 140, oturak: 0.4, renk: "#6a7a8a" },
    ],
    isik: { karanlik: 0.34, renk: "#1a2422", floresanGuc: 0.75 },
    kar: GERCEK_KAR, anahtar: [0, 2.6, 1.6], film: FILM_GERCEK,
  },
  /** Deniz'in odası (tayin günü): masa + koliler, CCTV monitörü, pencereden bahçe (sağ duvar x1), dosya dolabı, kapı z1. */
  doktorOda: {
    x1: -2.0, x2: 2.0, z1: 0, z2: 4.2, H: 2.9,
    duvar: { ust: "#e6e6dc", alt: "#c4ccc0", lambri: 1.0, supur: "#8a948a" },
    zemin: { renk: "#a8aca0", karo: 0.5 },
    tavan: { renk: "#ecece4", karo: 0.6, floresan: [[0, 2.2]] },
    pencereler: [{ ad: "p", duvar: "x1", a: 1.2, b: 3.4, alt: 0.95, ust: 2.25, dis: "bahce", panjur: 0, gunes: [0.72, -0.45, -0.1], gunesRenk: "#fbfbf0", gunesGuc: 0.85, cizgiYuzey: ["zemin"], perde: { renk: "#d8dccc", acik: 0.78 } }],
    kapilar: [{ ad: "kapi", duvar: "z1", a: 1.0, b: 1.9, cam: true, numara: "DR.", mentese: "b", arka: "koridor" }],
    sus: [{ tur: "pano", duvar: "z2", s: 1.25, y: 1.55, w: 0.9, h: 0.6, ad: "panoOda" }, { tur: "diploma", duvar: "z2", s: -0.4, y: 1.75 }, { tur: "izDuvar", duvar: "z2", s: 0.4, y: 1.55, w: 0.5, h: 0.4 }],
    esya: [
      { ad: "masa", tur: "masa", x: -0.2, z: 2.6, en: 1.5, der: 0.75, boy2: 0.76, renk: "#b89a74" },
      { ad: "koli1", tur: "koli", x: -0.72, z: 2.5, y: 0.76, en: 0.46, der: 0.36, boy2: 0.3, kapakAcik: 1 },
      { ad: "koli2", tur: "koli", x: 1.25, z: 3.3, en: 0.6, der: 0.45, boy2: 0.42, kapakAcik: 1 },
      { ad: "koli3", tur: "koli", x: 1.2, z: 3.3, y: 0.42, en: 0.5, der: 0.4, boy2: 0.34 },
      { ad: "monitor", tur: "monitor", x: 0.42, z: 2.75, y: 0.76, yon: 200, en: 0.48, boy2: 0.34, ekran: "cctv" },
      { ad: "dosyaYigin", tur: "dosyaYigin", x: -0.25, z: 2.45, y: 0.76 },
      { ad: "masaLamba", tur: "masaLamba", x: -0.85, z: 2.4, y: 0.76, yanik: 0 },
      { ad: "sandalyeD", tur: "sandalye", x: -0.2, z: 3.25, yon: 0, oturak: 0.46, renk: "#3a3a40", ofis: true },
      { ad: "dolapD", tur: "dosyaDolabi", x: 1.6, z: 1.8, en: 0.5, der: 0.6, boy2: 1.35 },
      { ad: "saksi", tur: "saksi", x: -1.75, z: 3.85 },
    ],
    isik: { karanlik: 0.26, renk: "#1c2422", floresanGuc: 0.55 },
    kar: { ...GERCEK_KAR, kenar: { aci: -60, renk: "#fbfbf0", guc: 0.32 } }, anahtar: [-2.6, 1.8, 2.3], film: FILM_GERCEK,
  },
  /** 7. servis koridoru: uzun, odalar iki yanda, hemşire masası (x2 girintisi), servis kapısı (z1, kart okuyucu), pano, ilaç odası. */
  servis: {
    x1: -1.4, x2: 2.8, z1: 0, z2: 18, H: 2.75,
    duvar: { ust: "#e0e2d8", alt: "#9fb8aa", lambri: 1.15, supur: "#6f8a7c" },
    zemin: { renk: "#b0b4a8", karo: 0.3, derz: "#00000014" },
    tavan: { renk: "#e6e6de", karo: 0.6, floresan: [[0, 1.5], [0, 4.5], [0, 7.5], [0, 10.5], [0, 13.5], [0, 16.5], [1.9, 5.6]] },
    kapilar: [
      { ad: "servisKapi", duvar: "z1", a: -0.3, b: 1.1, cam: true, camKafes: true, renk: "#b8c4bc", kart: true, levhaUst: "7. SERVİS", arka: "koridor" },
      { ad: "oda21", duvar: "x1", a: 2.2, b: 3.1, cam: true, numara: "21" },
      { ad: "oda22", duvar: "x1", a: 5.6, b: 6.5, cam: true, numara: "22" },
      { ad: "oda23", duvar: "x1", a: 9.0, b: 9.9, cam: true, numara: "23" },
      { ad: "oda24", duvar: "x1", a: 12.4, b: 13.3, cam: true, numara: "ODA 24", mentese: "b", arka: "koridor" },
      { ad: "ilac", duvar: "x2", a: 9.4, b: 10.3, renk: "#a8b0b4", numara: "İLAÇ", kart: true },
      { ad: "oda25", duvar: "x2", a: 13.4, b: 14.3, cam: true, numara: "25" },
      { ad: "ortak", duvar: "z2", a: -0.05, b: 1.45, cam: true, numara: "ORTAK SALON", arka: "isik" },
    ],
    sus: [{ tur: "pano", duvar: "x2", s: 2.4, y: 1.5, w: 1.0, h: 0.75, ad: "kural", kural: true }, { tur: "saatDuvar", duvar: "x2", s: 6.8, y: 2.25, saat: "03:00" }, { tur: "elDezenfektan", duvar: "x1", s: 4.4, y: 1.2 }, { tur: "korkuluk", duvar: "x1", s: 0, y: 0.9 }, { tur: "korkuluk", duvar: "x2", s: 0, y: 0.9 }],
    esya: [
      { ad: "hemsireMasa", tur: "hemsireMasa", x: 1.85, z: 5.6, en: 1.6, der: 0.7, boy2: 1.05 },
      { ad: "ilacArabasi", tur: "ilacArabasi", x: 2.45, z: 11.0 },
      { ad: "yurutec", tur: "yurutec", x: -1.1, z: 8.2 },
    ],
    isik: { karanlik: 0.3, renk: "#1a2422", floresanGuc: 0.85, floresanR: 3.0 },
    kar: GERCEK_KAR, anahtar: [1.0, 2.6, 5.0], film: FILM_GERCEK,
  },
  /** 13 yıl önce, başka bir hastane: vezne camı (x2 duvarında tezgâh + cam + konuşma deliği), bekleme sırası, afiş. Daha eski, sarımsı. */
  vezne: {
    x1: -2.2, x2: 2.2, z1: 0, z2: 5, H: 3.0,
    duvar: { ust: "#e4dcc8", alt: "#b8a888", lambri: 1.2, supur: "#7a6a52", desen: "fayans" },
    zemin: { renk: "#b8ae98", karo: 0.33, derz: "#0000001e" },
    tavan: { renk: "#e6e0d2", karo: 0.6, floresan: [[0, 1.8], [0, 3.8]] },
    kapilar: [{ ad: "cikis", duvar: "z1", a: -1.9, b: -0.9, cam: true, renk: "#8a9a8a", arka: "isik", levhaUst: "ÇIKIŞ" }],
    sus: [{ tur: "afis", duvar: "x1", s: 2.0, y: 1.95, w: 0.62, h: 0.86, hal: "afis", ad: "afis" }, { tur: "levhaDuvar", duvar: "z2", s: 0.9, y: 2.45, yazi: "VEZNE" }],
    esya: [{ ad: "vezne", tur: "vezneCam", x: 0.9, z: 4.45, en: 2.0, der: 0.55, boy2: 1.05 }, { ad: "bekleme", tur: "beklemeSira", x: -1.85, z: 2.6, yon: 90 }],
    isik: { karanlik: 0.3, renk: "#221e14", floresanGuc: 0.8 },
    kar: { ...GERCEK_KAR, anahtar: { ...GERCEK_KAR.anahtar, renk: "#f6f0e0" }, ortam: "#ddd8c6" }, anahtar: [0, 2.8, 3.0], film: "saturate(0.45) sepia(0.3) contrast(1.0) brightness(1.02)",
  },
  /** ziyaret kapısı + ziyaret salonu: camlı çift kapı (z2), oturma grupları, çocuk köşesi. */
  ziyaret: {
    x1: -2.4, x2: 2.4, z1: 0, z2: 6, H: 2.9,
    duvar: { ust: "#e4e6dc", alt: "#b6c6b8", lambri: 1.1, supur: "#7d907f" },
    zemin: { renk: "#b4b6aa", karo: 0.5 },
    tavan: { renk: "#ebebe3", karo: 0.6, floresan: [[-1, 2], [1, 2], [-1, 4.5], [1, 4.5]] },
    pencereler: [{ ad: "p", duvar: "x1", a: 1.4, b: 4.6, alt: 0.9, ust: 2.3, dis: "bahce", gunes: [0.7, -0.5, 0.1], gunesGuc: 0.7 }],
    kapilar: [{ ad: "ziyaretKapi", duvar: "z2", a: -0.75, b: 0.0, cam: true, camKafes: true, renk: "#b8c4bc", levhaUst: "ZİYARET", arka: "isik" }, { ad: "ziyaretKapi2", duvar: "z2", a: 0.0, b: 0.75, cam: true, camKafes: true, renk: "#b8c4bc", mentese: "b", arka: "isik" }],
    sus: [{ tur: "levhaDuvar", duvar: "z2", s: 1.7, y: 2.2, yazi: "ZİYARET SAATİ 14:00 – 16:00" }],
    esya: [{ ad: "kanepe", tur: "beklemeSira", x: 1.9, z: 3.2, yon: 270 }, { ad: "sehpaZ", tur: "sehpa", x: 1.2, z: 3.2, en: 0.5, der: 0.9, boy2: 0.42, renk: "#b8a888" }],
    isik: { karanlik: 0.24, renk: "#1a2422", floresanGuc: 0.75 },
    kar: GERCEK_KAR, anahtar: [0, 2.7, 3.0], film: FILM_GERCEK,
  },
  /** çamaşırhane: endüstriyel makineler (x2), katlama masası, havlu rafları; buhar, sıcak lamba. */
  camasirhane: {
    x1: -1.8, x2: 1.8, z1: 0, z2: 5, H: 2.7,
    duvar: { ust: "#d8dad2", alt: "#c4ccd0", lambri: 1.6, supur: "#7a8288", desen: "fayans" },
    zemin: { renk: "#9a9e98", tur: "beton" },
    tavan: { renk: "#d6d6ce", floresan: [[0, 1.8], [0, 3.8]] },
    kapilar: [{ ad: "depo", duvar: "z1", a: -1.5, b: -0.6, renk: "#9aa4a8", acik: 0.55, arka: "isik", numara: "ÇAMAŞIRHANE" }],
    esya: [{ ad: "mak1", tur: "camasirMak", x: 1.45, z: 1.6 }, { ad: "mak2", tur: "camasirMak", x: 1.45, z: 2.6 }, { ad: "mak3", tur: "camasirMak", x: 1.45, z: 3.6 },
      { ad: "katla", tur: "masa", x: -0.9, z: 3.0, en: 0.8, der: 1.6, boy2: 0.9, renk: "#d8d8d0", havlu: true }],
    isik: { karanlik: 0.22, renk: "#20241e", floresanGuc: 0.8 },
    kar: { ...GERCEK_KAR, anahtar: { ...GERCEK_KAR.anahtar, renk: "#f8f0e0" } }, anahtar: [0, 2.6, 2.8], film: FILM_GERCEK_SICAK,
  },
  /** P1 rüya: ev salonu (dizinin paleti, bozuk ışık): tek çıplak ampul, perdeden sızan turuncu neon, koltuk, kanepe, sehpa, saat 07:24.
   *  Kapı z1 (koridor; Ece buradan girer), pencere z2 (perde aralık, dışarıda neon). */
  /** B20 (genel): rüyadaki çocukluk odası (aynı yoksul ev): ahşap karyola, solmuş pembe yorgan, kapı altından turuncu neon çizgisi, karanlık. */
  odaRuya: {
    x1: -1.4, x2: 1.4, z1: 0, z2: 3.0, H: 2.6,
    duvar: { ust: "#7a6a62", alt: "#5a4a44", lambri: 0.95, supur: "#3a2a20", desen: "duvarKagidi", desenRenk: "#00000026" },
    zemin: { renk: "#5e4230", tur: "parke", derz: "#00000030", hali: { x1: -0.2, x2: 0.9, z1: 1.0, z2: 2.4, renk: "#5a3a4a", kenar: "#a07a5a" } },
    tavan: { renk: "#4a4440", ampul: null },
    pencereler: [{ ad: "p", duvar: "z2", a: 0.2, b: 1.1, alt: 1.0, ust: 2.0, dis: "neon", gunes: [-0.1, -0.4, -0.9], gunesRenk: "#ff8a3a", gunesGuc: 0.35, perde: { renk: "#6a3a3a", acik: 0.06 }, cizgiYuzey: ["zemin"] }],
    kapilar: [{ ad: "kapi", duvar: "z1", a: 0.25, b: 1.1, renk: "#8a6a4a", acik: 0, arka: "karanlik", altIsik: "#ff8a3a" }],
    sus: [{ tur: "foto", duvar: "x2", s: 0.9, y: 1.55, yamuk: 4, foto: "aile" }],
    esya: [
      { ad: "yatak", tur: "demirYatak", x: -0.62, z: 1.95, yon: 0, en: 0.9, boy: 1.9, ortu: "#b4848e", yastik: "#e8dcd4", demir: "#7a5a3e", panoYok: true, ortuT: 0.45 },
      { ad: "komodin", tur: "komodin", x: -0.72, z: 2.78, en: 0.4, der: 0.36, boy2: 0.55, renk: "#6a4a32" },
      { ad: "dolap", tur: "dolap", x: 1.05, z: 2.35, en: 0.6, der: 0.5, boy2: 1.8, renk: "#7a5a40", acik: 0 },
    ],
    isik: { karanlik: 0.8, renk: "#0e0806" },
    kar: { anahtar: { renk: "#ffb070", guc: 0.45, yumusak: 1.4, genis: 0.9, golge: "#2a1408" }, dolgu: 0.22, kenar: { aci: 100, renk: "#ff8a3a", guc: 0.5 }, sekme: { aci: 90, renk: "#6a3a2a", guc: 0.15 }, hacim: 0.3, ortam: "#a08070" },
    anahtar: [0.7, 0.2, 0.2], film: "saturate(1.05) contrast(1.1)",
  },
  salonRuya: {
    x1: -2.4, x2: 2.4, z1: 0, z2: 5.2, H: 2.75,
    duvar: { ust: "#8a7a6a", alt: "#6a5a4c", lambri: 0.95, supur: "#3a2a20", desen: "duvarKagidi", desenRenk: "#00000022" },
    zemin: { renk: "#6a4a32", tur: "parke", derz: "#00000030", hali: { x1: -1.5, x2: 1.6, z1: 1.6, z2: 4.2, renk: "#7a2a2a", kenar: "#c8a060" } },
    tavan: { renk: "#5a5048", ampul: [0.1, 2.2, 2.7] },
    pencereler: [{ ad: "p", duvar: "z2", a: -0.4, b: 1.3, alt: 0.9, ust: 2.2, dis: "neon", gunes: [-0.15, -0.35, -0.92], gunesRenk: "#ff8a3a", gunesGuc: 0.75, perde: { renk: "#7a3a2a", acik: 0.18 }, cizgiYuzey: ["zemin"] }],
    kapilar: [{ ad: "kapi", duvar: "z1", a: -0.5, b: 0.4, renk: "#8a6a4a", acik: 0.9, arka: "karanlik" }],
    sus: [{ tur: "saatDuvar", duvar: "x2", s: 3.6, y: 2.05, saat: "07:24", ev: true }, { tur: "foto", duvar: "x1", s: 2.2, y: 1.6, yamuk: 6, foto: "aile" }, { tur: "foto", duvar: "z2", s: -1.3, y: 1.7, foto: "anneElbise", yamuk: -3 }],
    esya: [
      { ad: "koltuk", tur: "koltuk", x: -1.08, z: 3.6, yon: 40, renk: "#4a5a3a" },
      { ad: "kanepe", tur: "kanepe", x: 0.9, z: 4.7, yon: 0, renk: "#6a3a3a", en: 2.0 },
      { ad: "sehpa", tur: "sehpa", x: -0.5, z: 1.7, en: 0.9, der: 0.5, boy2: 0.42, renk: "#5a3a22", dantel: true },
      { ad: "bardak", tur: "cayBardak", x: -0.36, z: 1.6, y: 0.42, devrik: 1, kenar: [-0.3, 0.42, 1.45] },
      { ad: "tvDolap", tur: "tvDolap", x: 2.1, z: 2.2, yon: 270 },
      { ad: "ampul", tur: "ampul", x: 0.1, z: 2.7, y: 2.2 },
    ],
    isik: { karanlik: 0.62, renk: "#140c08" },
    kar: { anahtar: { renk: "#ffe4c4", guc: 0.6, yumusak: 1.2, genis: 0.8, golge: "#4a2a1a" }, dolgu: 0.3, kenar: { aci: -80, renk: "#ff9a4a", guc: 0.45 }, sekme: { aci: 90, renk: "#8a4a2a", guc: 0.2 }, hacim: 0.35, ortam: "#c8a888" },
    anahtar: [0.1, 2.2, 2.7], film: "saturate(1.08) contrast(1.08)",
  },
};

/** hazır oda seti (p[ad] ile ezilir: alanlar ODA_HAZIR'ın üstüne düz birleşir; esyaEk/esyaYok/susEk ayrı) */
export const odaSet = (ad: string): SetFn => (c, T, f, p) => {
  const s: Prm = p[ad] ?? {};
  const o: OdaAyar = { ...ODA_HAZIR[ad], ...(s.ayar ?? {}) };
  const r = odaCiz(c, o, T, f, s, ad);
  const anahtar: V3 = s.anahtarW ?? o.anahtar;
  const yawR = (c.k.yaw * Math.PI) / 180;
  const ileri: [number, number] = [-Math.sin(yawR), -Math.cos(yawR)];
  return {
    arka: <g>{r.arka}</g>,
    nesneler: r.nes,
    on: r.on.length ? <g>{r.on}</g> : undefined,
    isik: { karanlik: r.karanlik, renk: o.isik.renk, kaynaklar: r.kay },
    parlama: <g>{r.parlama}</g>,
    karakter: {
      hazir: s.kar ?? o.kar,
      anahtar: () => anahtar,
      golge: (w) => {
        const dx = w[0] - anahtar[0], dz = w[1] - anahtar[2], dl = Math.hypot(dx, dz) || 1;
        const lat = (dx / dl) * Math.cos(yawR) + (dz / dl) * -Math.sin(yawR);
        const der = (dx / dl) * ileri[0] + (dz / dl) * ileri[1];
        return { tip: "zemin", yon: (Math.atan2(-der, lat) * 180) / Math.PI, uzun: cl((dl / Math.max(1, anahtar[1])) * 0.6, 0.12, 0.55), koyu: o.golge ?? 0.3, bulanik: 10 };
      },
      pus: o.pus ?? false,
    },
    film: s.film ?? o.film,
    ton: s.ton ?? o.ton ?? (o.film === FILM_GERCEK ? TON_GERCEK : undefined),
  };
};
