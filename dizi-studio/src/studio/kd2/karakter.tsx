// Kırmızı Düğme · kd2 karakterleri: aynı görünmez 3D iskelet, karaktere göre beden + giysi + aksesuar.
// Kurye, Influencer, Göbekli Adam, Kolonya Teyze. Baş: 7/24 Bas25D (erkek / ek ayarlarıyla).
import React from "react";
import { V3, Kamera, add, sub, scl, dot, norm, clamp, mAp, mT, proj, kameraya, zarf, yumusat, yol, egri, lerp, duzKamera } from "./uc";
import {
  Poz, iskelet, IskeletGeo, Ctx, Palet, Parca, Sekil, Birlesik, halka, gorunurYay, uzvaHalka, kap, cizgi, id, MUR, Lp,
  El2, Ayakkabi, AyakTip, BasMontaj, BasDurum, BAS_OLCEK, uzuv, vurguKenar, Vurgu, PROFIL,
} from "./kurye";
import type { BasEk } from "../rig/head25d";
import type { Look } from "../rig/types";
import { castById } from "../cast";

type Halka = { f: "pel" | "bel" | "gog"; y: number; rx: number; rz: number; zo?: number; arka?: number };
export type Tasarim = {
  id: string; look: Look; erkek: number; ek?: BasEk; olcek: number; basOlcek?: number;
  geo: IskeletGeo; govde: Halka[]; omuzR: number;
  ust: "mont" | "sweat" | "atlet" | "hirka"; ustRenk: string; ustG: string; ust2: string; ust2G: string;
  kol: { u: [number, number]; o: [number, number]; ciplak?: boolean };
  alt: "pantolon" | "jean" | "esofman" | "etek"; altRenk: string; altG: string; altSerit?: string;
  bac: { u: [number, number]; b: [number, number, number] };
  ayakL: AyakTip; ayakR: AyakTip;
  p: Palet;
  canta?: { renk: string; g: string; koyu: string; kol: 1 | -1 };
  uzunSac?: { renk: string; g: string; uc?: string };
  sirtCanta?: { renk: string; g: string; yazi?: string };
};

const look = (idd: string) => castById(idd) as unknown as Look;

export const TASARIM: Record<string, Tasarim> = {
  maskeli: {
    id: "maskeli", look: look("kd_maskeli"), erkek: 1, olcek: 1.04, ek: { maske: "#c9966e", sac: "yagli" },
    geo: { omuzX: 0.17, omuzY: 0.096, kalcaX: 0.095 },
    govde: [
      { f: "pel", y: -0.07, rx: 0.18, rz: 0.13 }, { f: "bel", y: 0, rx: 0.178, rz: 0.13 }, { f: "gog", y: 0, rx: 0.19, rz: 0.135 },
      { f: "gog", y: 0.08, rx: 0.19, rz: 0.13 }, { f: "gog", y: 0.135, rx: 0.13, rz: 0.095 }, { f: "gog", y: 0.158, rx: 0.085, rz: 0.072 },
    ],
    omuzR: 0.068, ust: "sweat", ustRenk: "#1c1d22", ustG: "#101114", ust2: "#26272d", ust2G: "#16171b",
    kol: { u: [0.066, 0.058], o: [0.057, 0.05] },
    alt: "pantolon", altRenk: "#22242a", altG: "#141518",
    bac: { u: [0.084, 0.06], b: [0.058, 0.06, 0.05] },
    ayakL: { tip: "spor", renk: "#151517", g: "#0a0a0b", taban: "#2a2a2e", tabanG: "#1a1a1c" },
    ayakR: { tip: "spor", renk: "#151517", g: "#0a0a0b", taban: "#2a2a2e", tabanG: "#1a1a1c" },
    p: { ten: "#3a3b42", tenG: "#26272c", tenK: "#18181c" },
  },
  kurye: {
    id: "kurye", look: look("kd_kurye_oda"), erkek: 1, olcek: 1,
    geo: { omuzX: 0.162, omuzY: 0.098, kalcaX: 0.093 },
    govde: [
      { f: "pel", y: -0.045, rx: 0.17, rz: 0.12 }, { f: "bel", y: 0, rx: 0.162, rz: 0.118 }, { f: "gog", y: 0, rx: 0.174, rz: 0.126 },
      { f: "gog", y: 0.08, rx: 0.178, rz: 0.12 }, { f: "gog", y: 0.135, rx: 0.118, rz: 0.09 }, { f: "gog", y: 0.158, rx: 0.082, rz: 0.07 },
    ],
    omuzR: 0.062, ust: "mont", ustRenk: "#18a39a", ustG: "#11807a", ust2: "#2a333a", ust2G: "#1b2227",
    kol: { u: [0.06, 0.052], o: [0.051, 0.046] },
    alt: "pantolon", altRenk: "#353b44", altG: "#23272e",
    bac: { u: [0.082, 0.057], b: [0.056, 0.058, 0.046] },
    ayakL: { tip: "spor", renk: "#22252a", g: "#131518", taban: "#ebe7df", tabanG: "#b8b2a7" },
    ayakR: { tip: "spor", renk: "#22252a", g: "#131518", taban: "#ebe7df", tabanG: "#b8b2a7" },
    p: { ten: "#e6b48c", tenG: "#cc9870", tenK: "#a8744f" },
  },
  kuryeKask: null as unknown as Tasarim,
  influencer: {
    id: "influencer", look: look("kd_influencer_oda"), erkek: 0, olcek: 0.94,
    ek: { sac: "perdeli", ruj: "#d8708a", far: "#c9a0d8", kupe: { tip: "halka", renk: "#f2c94c" }, toka: "#ff4a8a" },
    geo: { omuzX: 0.148, omuzY: 0.092, kalcaX: 0.09 },
    govde: [
      { f: "pel", y: -0.085, rx: 0.19, rz: 0.13 }, { f: "pel", y: 0.0, rx: 0.19, rz: 0.13 }, { f: "bel", y: 0, rx: 0.186, rz: 0.128 },
      { f: "gog", y: 0, rx: 0.186, rz: 0.134 }, { f: "gog", y: 0.075, rx: 0.184, rz: 0.124 }, { f: "gog", y: 0.128, rx: 0.12, rz: 0.088 },
      { f: "gog", y: 0.152, rx: 0.076, rz: 0.064 },
    ],
    omuzR: 0.066, ust: "sweat", ustRenk: "#cbb8f4", ustG: "#a690d8", ust2: "#b39fe6", ust2G: "#8f78c8",
    kol: { u: [0.07, 0.064], o: [0.062, 0.056] },
    alt: "jean", altRenk: "#9cbbe0", altG: "#7898c0",
    bac: { u: [0.086, 0.068], b: [0.068, 0.072, 0.082] },
    ayakL: { tip: "spor", renk: "#f8f8f6", g: "#d6d6d2", taban: "#ffffff", tabanG: "#d8d4cc" },
    ayakR: { tip: "spor", renk: "#f8f8f6", g: "#d6d6d2", taban: "#ffffff", tabanG: "#d8d4cc" },
    p: { ten: "#f7d2b8", tenG: "#ebb596", tenK: "#c98a6c", tirnak: "#ff6ab0" },
    uzunSac: { renk: "#3a2218", g: "#5e3a2a", uc: "#f49ac1" },
  },
  gobekli: {
    id: "gobekli", look: look("kd_gobek_oda"), erkek: 1, olcek: 0.97, basOlcek: 1.34,
    ek: { sac: "yagli", sakalNokta: 0.9, gidi: 1, kilo: 1, gozAlti: true },
    geo: { omuzX: 0.178, omuzY: 0.092, kalcaX: 0.102 },
    govde: [
      { f: "pel", y: -0.06, rx: 0.2, rz: 0.15, arka: 0.95 }, { f: "pel", y: 0.03, rx: 0.212, rz: 0.24, zo: 0.03, arka: 0.62 },
      { f: "bel", y: 0.03, rx: 0.218, rz: 0.26, zo: 0.04, arka: 0.6 }, { f: "gog", y: -0.04, rx: 0.214, rz: 0.2, zo: 0.03, arka: 0.75 },
      { f: "gog", y: 0.04, rx: 0.205, rz: 0.15 }, { f: "gog", y: 0.11, rx: 0.17, rz: 0.11 }, { f: "gog", y: 0.152, rx: 0.1, rz: 0.08 },
    ],
    omuzR: 0.076, ust: "atlet", ustRenk: "#f0ead6", ustG: "#cfc6ac", ust2: "#e2cf9a", ust2G: "#c8b07a",
    kol: { u: [0.072, 0.06], o: [0.058, 0.046], ciplak: true },
    alt: "esofman", altRenk: "#3e4452", altG: "#2a2f3a", altSerit: "#c4c8ce",
    bac: { u: [0.104, 0.074], b: [0.072, 0.076, 0.056] },
    ayakL: { tip: "terlik", renk: "#3a8ad8", g: "#2a6aaa" },
    ayakR: { tip: "corap", renk: "#d8d6d0", g: "#b4b0a8" },
    p: { ten: "#ecd6c4", tenG: "#d4b6a0", tenK: "#b0907a" },
  },
  teyze: {
    id: "teyze", look: look("kd_dorduncu_teyze"), erkek: 0, olcek: 0.9,
    ek: { sac: "perma", gozluk: "#8a2a4a", zincir: "#c9a24a", kupe: { tip: "inci", renk: "#f4f0e6" }, ruj: "#b85a6a" },
    geo: { omuzX: 0.152, omuzY: 0.09, kalcaX: 0.098 },
    govde: [
      { f: "pel", y: -0.05, rx: 0.19, rz: 0.14 }, { f: "bel", y: 0, rx: 0.178, rz: 0.138 }, { f: "gog", y: -0.02, rx: 0.186, rz: 0.15, zo: 0.01 },
      { f: "gog", y: 0.05, rx: 0.188, rz: 0.15, zo: 0.012 }, { f: "gog", y: 0.125, rx: 0.12, rz: 0.09 }, { f: "gog", y: 0.15, rx: 0.08, rz: 0.068 },
    ],
    omuzR: 0.064, ust: "hirka", ustRenk: "#7a3a6a", ustG: "#5e2a52", ust2: "#f6dfe6", ust2G: "#dcbcc8",
    kol: { u: [0.064, 0.056], o: [0.054, 0.046] },
    alt: "etek", altRenk: "#4a4652", altG: "#36323e",
    bac: { u: [0.078, 0.058], b: [0.054, 0.057, 0.043] },
    ayakL: { tip: "babet", renk: "#2a2224", g: "#171214" }, ayakR: { tip: "babet", renk: "#2a2224", g: "#171214" },
    p: { ten: "#f1cdb0", tenG: "#dcb090", tenK: "#b88a6c" },
    canta: { renk: "#8a4a32", g: "#6a3424", koyu: "#3a1a10", kol: 1 },
  },
};

TASARIM.kuryeKask = { ...TASARIM.kurye, id: "kuryeKask", ek: { kask: { renk: "#17191d", serit: "#f2c230" } }, sirtCanta: { renk: "#1fb3a8", g: "#13807a", yazi: "VINN!" } };

/** Ölçek: sahneyi kök çevresinde küçültmek = kamerayı uzaklaştırmak (izdüşüm aynı). */
export const olcekKamera = (k: Kamera, kok: V3, s: number): Kamera => (s === 1 ? k : { ...k, poz: add(kok, scl(sub(k.poz, kok), 1 / s)) });

export function Karakter({ T, P, k: k0, isik, bas = {}, uid = "kr", kalin = 1 }: { T: Tasarim; P: Poz; k: Kamera; isik: V3; bas?: BasDurum; uid?: string; kalin?: number }) {
  const J = iskelet(P, T.geo);
  // 2D çizim: karakter kendi göğüs noktasının ölçeğinde düz (paralel) çizilir; perspektif bozulması yok
  const k = duzKamera(olcekKamera(k0, P.kok, T.olcek), J.gog.p);
  const c: Ctx = { k, isik: norm(isik), uid, n: { i: 0 }, kalin, r: T.p };
  const z = (p: V3) => proj(k, p).z;
  const orta = (a: V3, b: V3) => add(scl(a, 0.5), scl(b, 0.5));
  const fr = (f: Halka["f"]) => (f === "pel" ? J.pel : f === "bel" ? J.bel : J.gog);
  const parcalar: { d: number; el: React.ReactNode }[] = [];
  const sG = proj(k, J.gog.p).s;
  const cam = (p: V3) => kameraya(k, p);

  // ---------- Bacaklar ----------
  const etek = T.alt === "etek";
  const bacRenk = etek ? T.p.tenG : T.altRenk, bacG = etek ? T.p.tenK : T.altG;
  const kb = [...halka(J.pel, [0, -0.04, 0], T.geo.kalcaX + 0.065, 0.108).pts, ...halka(J.pel, [0, -0.13, 0.004], T.geo.kalcaX + 0.05, 0.1).pts];
  const kalcaP: Parca = { pts: yumusat(zarf(kb.map((p) => proj(k, p))), 1), renk: T.altRenk, golge: T.altG, p3: J.pel.p };
  const bacaklar = [J.bacL, J.bacR].map((b) => {
    const ust = add(b.kalca, scl(norm(sub(b.kalca, b.diz)), 0.03));
    const baldir = add(b.diz, scl(sub(b.ayak, b.diz), 0.33));
    const ayakUst = add(b.ayak, [0, 0.035, 0]);
    const [b0, b1, b2] = T.bac.b;
    const uyl = uzuv(c, ust, b.diz, T.bac.u[0], PROFIL.uyluk.map(([t, r]) => [t, t >= 1 ? T.bac.u[1] / T.bac.u[0] : r]) as typeof PROFIL.uyluk);
    const inc = uzuv(c, b.diz, ayakUst, b1, b2 < b1 ? [[0, b0 / b1], [0.3, 1], [0.8, (b2 / b1) * 1.04], [1, b2 / b1]] : [[0, b0 / b1], [1, b2 / b1]]);
    const sB0 = proj(k, b.diz).s;
    const pr: Parca[] = [
      { pts: uyl.pts, renk: etek ? T.altRenk : bacRenk, golge: etek ? T.altG : bacG, p3: orta(b.kalca, b.diz) },
      { pts: inc.pts, renk: bacRenk, golge: bacG, p3: orta(b.diz, b.ayak) },
    ];
    void baldir;
    const vurgu = <>{!etek && vurguKenar(c, uyl, orta(b.kalca, b.diz), sB0)}{vurguKenar(c, inc, orta(b.diz, b.ayak), sB0)}</>;
    // eşofman yan şeridi / jean dış dikişi
    let ic: React.ReactNode = null;
    if (T.alt === "esofman" || T.alt === "jean") {
      const yan = mAp(J.pel.R, [b.s, 0, 0]);
      const hat = [b.kalca, b.diz, b.ayak].map((p, i) => add(p, scl(yan, [T.bac.u[0], T.bac.b[0], T.bac.b[2]][i] * 0.97)));
      if (dot(yan, cam(b.diz)) > 0.05) ic = <path d={egri(hat.map((p) => proj(k, p)))} fill="none" stroke={T.alt === "esofman" ? T.altSerit : T.altG} strokeWidth={T.alt === "esofman" ? 0.014 * sG : cizgi(c, sG, 0.5)} strokeLinecap="round" />;
    }
    return { b, d: z(orta(b.kalca, b.ayak)), pr, ic: <>{ic}{vurgu}</> };
  }).sort((a, b) => b.d - a.d);
  const sBac = proj(k, J.pel.p).s;
  // çizilmiş gölge: üst giysinin eteği pantolona gölge düşürür (anime boyaması)
  let etekGolge: React.ReactNode = null;
  if (!etek) {
    const h0 = T.govde[0];
    const hr = halka(fr(h0.f), [0, h0.y, h0.zo ?? 0.004], h0.rx, h0.rz, 26, h0.arka ?? 1);
    const yay = gorunurYay(c, hr.pts, hr.nr, 0.0);
    if (yay.length > 2) {
      const dy = 0.045 * sBac;
      const bant = [...yay, ...[...yay].reverse().map((p) => ({ x: p.x, y: p.y + dy * (0.6 + 0.4 * Math.sin((p.x / sBac) * 9)) }))];
      const gid = id(c, "eg");
      const bacakYol = [kalcaP, ...bacaklar[0].pr, ...bacaklar[1].pr].map((p) => yol(p.pts)).join(" ");
      etekGolge = (
        <g>
          <clipPath id={gid}><path d={bacakYol} /></clipPath>
          <path d={yol(bant)} fill={T.altG} opacity={0.9} clipPath={`url(#${gid})`} />
        </g>
      );
    }
  }
  parcalar.push({ d: z(J.pel.p) + 0.3, el: (
    <g key="bacak">
      <Birlesik c={c} parcalar={bacaklar[0].pr} s={sBac} ic={bacaklar[0].ic} />
      <Birlesik c={c} parcalar={etek ? bacaklar[1].pr : [kalcaP, ...bacaklar[1].pr]} s={sBac} ic={bacaklar[1].ic} />
      {etekGolge}
    </g>
  ) });
  for (const b of [J.bacL, J.bacR]) parcalar.push({ d: z(Lp(b.ayakR, [0, -0.05, 0.06])) + 0.12, el: <Ayakkabi key={`a${b.s}`} c={c} f={b.ayakR} t={b.s === 1 ? T.ayakL : T.ayakR} /> });
  // Etek: belden dizin altına, bacaklarla birlikte açılır
  if (etek) {
    const pts: V3[] = [...halka(J.pel, [0, -0.02, 0.006], 0.18, 0.138).pts, ...halka(J.pel, [0, -0.2, 0.0], 0.205, 0.16).pts];
    for (const b of [J.bacL, J.bacR]) {
      const a = add(b.diz, scl(sub(b.ayak, b.diz), 0.12));
      for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; pts.push(add(a, mAp(J.pel.R, [Math.sin(t) * 0.1, 0, Math.cos(t) * 0.09]))); }
    }
    const sek = yumusat(zarf(pts.map((p) => proj(k, p))), 2);
    parcalar.push({ d: z(J.pel.p) + 0.25, el: <Sekil key="etek" c={c} pts={sek} renk={T.altRenk} golge={T.altG} p3={Lp(J.pel, [0, -0.2, 0])} /> });
  }

  // ---------- Gövde ----------
  const omuzTop = (o: V3, r: number) => {
    const out: V3[] = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 10; j++) {
      const th = (j / 10) * Math.PI * 2, ph = -0.3 + i * 0.45;
      out.push(add(o, [Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r, Math.sin(th) * Math.cos(ph) * r]));
    }
    return out;
  };
  const halkalar = T.govde.map((h) => halka(fr(h.f), [0, h.y, h.zo ?? 0.004], h.rx, h.rz, 22, h.arka ?? 1));
  const govde = yumusat(zarf([...halkalar.flatMap((h) => h.pts), ...omuzTop(J.kolL.omuz, T.omuzR), ...omuzTop(J.kolR.omuz, T.omuzR)].map((p) => proj(k, p))), 2);
  const onYuzey = (f: Halka["f"], x: number, y: number) => {
    // gövdenin ön yüzeyi (en yakın halkadan rx/rz)
    const h = T.govde.filter((q) => q.f === f).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0] ?? T.govde[2];
    const zz = (h.zo ?? 0) + h.rz * Math.sqrt(Math.max(0, 1 - (x / h.rx) ** 2)) + 0.003;
    return Lp(fr(f), [x, y, zz]);
  };
  const onGor = dot(mAp(J.gog.R, [0, 0, 1]), cam(J.gog.p));
  const govdeId = id(c, "govde");
  const detay: React.ReactNode[] = [];
  let yakaOn: React.ReactNode = null, yakaArka: React.ReactNode = null;

  if (T.ust === "mont") {
    const boyunduruk = yumusat(zarf([...halka(J.gog, [0, 0.092, -0.004], 0.26, 0.17).pts, ...halka(J.gog, [0, 0.22, -0.02], 0.2, 0.12).pts,
      ...omuzTop(add(J.kolL.omuz, [0, 0.035, 0]), 0.07), ...omuzTop(add(J.kolR.omuz, [0, 0.035, 0]), 0.07)].map((p) => proj(k, p))), 1);
    const serit = halka(J.gog, [0, 0.02, 0.006], 0.176, 0.128, 28);
    const seritYay = gorunurYay(c, serit.pts, serit.nr, 0.02);
    const etekB = halka(J.pel, [0, -0.022, 0.004], 0.171, 0.122, 28);
    const etekYay = gorunurYay(c, etekB.pts, etekB.nr, 0.05);
    const ferm3: V3[] = [Lp(J.gog, [0, 0.15, 0.06]), Lp(J.gog, [0, 0.08, 0.118]), Lp(J.gog, [0, 0, 0.128]), Lp(J.bel, [0, 0, 0.12]), Lp(J.pel, [0, -0.045, 0.122])];
    detay.push(
      <Sekil key="by" c={c} pts={boyunduruk} renk={T.ust2} golge={T.ust2G} p3={Lp(J.gog, [0, 0.12, 0])} kontur={0.5} />,
      seritYay.length > 1 ? <g key="sr"><path d={egri(seritYay)} fill="none" stroke="#dbe4e7" strokeWidth={0.02 * sG} />
        <path d={egri(seritYay.map((p) => ({ x: p.x, y: p.y - 0.01 * sG })))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.45)} />
        <path d={egri(seritYay.map((p) => ({ x: p.x, y: p.y + 0.01 * sG })))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.45)} /></g> : null,
      etekYay.length > 1 ? <g key="et"><path d={egri(etekYay)} fill="none" stroke={T.ustG} strokeWidth={0.03 * sG} />
        <path d={egri(etekYay.map((p) => ({ x: p.x, y: p.y - 0.015 * sG })))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.4)} /></g> : null,
      onGor > 0.15 ? <path key="fe" d={egri(ferm3.map((p) => proj(k, p)))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.6)} /> : null,
    );
    const yakaH = [halka(J.boyun, [0, -0.018, 0.006], 0.07, 0.064), halka(J.boyun, [0, 0.026, 0.01], 0.064, 0.06)];
    const yaka = yumusat(zarf(yakaH.flatMap((h) => h.pts).map((p) => proj(k, p))), 1);
    const onPts: V3[] = [];
    yakaH.forEach((h) => h.pts.forEach((p, i) => { if (dot(h.nr[i], cam(p)) > -0.05) onPts.push(p); }));
    const yakaIc = halka(J.boyun, [0, 0.026, 0.01], 0.058, 0.054, 20);
    const yakaIcYay = gorunurYay(c, yakaIc.pts, yakaIc.nr.map((n) => scl(n, -1)), 0.0);
    yakaArka = <Sekil c={c} pts={yaka} renk={T.ust2} golge={T.ust2G} p3={J.boyun.p} kontur={1} />;
    yakaOn = (
      <>
        {onPts.length > 3 && <Sekil c={c} pts={yumusat(zarf(onPts.map((p) => proj(k, p))), 1)} renk={T.ust2} golge={T.ust2G} p3={J.boyun.p} kontur={1} />}
        {yakaIcYay.length > 1 && <path d={egri(yakaIcYay)} fill="none" stroke={T.ust2G} strokeWidth={cizgi(c, sG, 1.1)} />}
      </>
    );
  }
  if (T.ust === "sweat") {
    // ribanalı etek ve bisiklet yaka, göğüste "gülen slime" baskısı
    const etekB = halka(J.pel, [0, -0.06, 0.004], 0.19, 0.13, 30);
    const etekYay = gorunurYay(c, etekB.pts, etekB.nr, 0.05);
    if (etekYay.length > 1) detay.push(<g key="rib"><path d={egri(etekYay)} fill="none" stroke={T.ust2} strokeWidth={0.05 * sG} />
      <path d={egri(etekYay.map((p) => ({ x: p.x, y: p.y - 0.025 * sG })))} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.4)} /></g>);
    if (onGor > 0.2) {
      const blob: [number, number][] = [[-0.05, 0.06], [-0.02, 0.085], [0.025, 0.08], [0.055, 0.055], [0.06, 0.015], [0.045, -0.015], [0.03, -0.03], [0.01, -0.012], [-0.012, -0.035], [-0.04, -0.02], [-0.06, 0.02]];
      const bp = blob.map(([x, y]) => proj(k, onYuzey("gog", x, y)));
      const g1 = proj(k, onYuzey("gog", -0.018, 0.04)), g2 = proj(k, onYuzey("gog", 0.022, 0.04));
      const ag = [[-0.022, 0.012], [0, 0.0], [0.024, 0.012]].map(([x, y]) => proj(k, onYuzey("gog", x, y)));
      detay.push(
        <g key="baski" opacity={clamp((onGor - 0.2) * 4, 0, 1)}>
          <path d={yol(yumusat(bp, 2))} fill="#7fe07a" stroke="#3a9a46" strokeWidth={cizgi(c, sG, 0.6)} />
          <circle cx={g1.x} cy={g1.y} r={0.007 * sG} fill="#1d3a20" /><circle cx={g2.x} cy={g2.y} r={0.007 * sG} fill="#1d3a20" />
          <path d={egri(ag)} fill="none" stroke="#1d3a20" strokeWidth={cizgi(c, sG, 0.6)} strokeLinecap="round" />
        </g>,
      );
    }
    const yH = halka(J.boyun, [0, -0.015, 0.008], 0.07, 0.064, 22);
    const yY = gorunurYay(c, yH.pts, yH.nr, -0.2);
    if (yY.length > 1) yakaOn = <path d={egri(yY)} fill="none" stroke={T.ust2} strokeWidth={0.016 * sG} strokeLinecap="round" />;
  }
  if (T.ust === "atlet") {
    // açık omuzlar, derin yaka, kol oyukları; atletin altından taşan göbek; lekeler ve kırıntılar
    const omuzTen = (o: V3) => yumusat(zarf(omuzTop(add(o, [0, 0.012, 0]), T.omuzR + 0.012).map((p) => proj(k, p))), 1);
    const yakaTen = yumusat(zarf([...halka(J.gog, [0, 0.16, -0.02], 0.1, 0.08).pts, onYuzey("gog", -0.07, 0.11), onYuzey("gog", 0.07, 0.11), onYuzey("gog", 0, 0.075), Lp(J.gog, [0, 0.1, -0.09])].map((p) => proj(k, p))), 1);
    const gobek = yumusat(zarf([...halka(J.pel, [0, -0.075, 0.02], 0.15, 0.15, 22, 0.5).pts, ...halka(J.pel, [0, -0.005, 0.03], 0.175, 0.232, 22, 0.5).pts].map((p) => proj(k, p))), 2);
    const etekB = halka(J.pel, [0, -0.005, 0.03], 0.2, 0.234, 30, 0.62);
    const etekYay = gorunurYay(c, etekB.pts, etekB.nr, 0.05);
    const gobekD = proj(k, onYuzey("pel", 0, -0.035));
    const ten = (pts: ReturnType<typeof omuzTen>, key: string, p3: V3) => <Sekil key={key} c={c} pts={pts} renk={T.p.ten} golge={T.p.tenG} p3={p3} kontur={0.55} />;
    detay.push(
      onGor > -0.35 ? <g key="gbg" opacity={clamp((onGor + 0.35) * 3, 0, 1)}>{ten(gobek, "gb", Lp(J.pel, [0, -0.03, 0.1]))}</g> : null,
      etekYay.length > 1 && onGor > -0.35 ? <path key="ae" d={egri(etekYay)} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.8)} /> : null,
      onGor > 0.25 ? <path key="gd" d={`M ${gobekD.x - 0.008 * sG} ${gobekD.y} q ${0.008 * sG} ${0.01 * sG} ${0.016 * sG} 0`} fill="none" stroke={T.p.tenK} strokeWidth={cizgi(c, sG, 0.6)} strokeLinecap="round" /> : null,
      ten(omuzTen(J.kolL.omuz), "ol", J.kolL.omuz), ten(omuzTen(J.kolR.omuz), "or", J.kolR.omuz),
      ten(yakaTen, "yk", Lp(J.gog, [0, 0.12, 0.05])),
    );
    if (onGor > 0.2) {
      const lk = ([[0.06, 0.02, 0.022], [-0.04, -0.05, 0.016], [0.09, -0.07, 0.012]] as [number, number, number][]);
      lk.forEach(([x, y, r], i) => { const p = proj(k, onYuzey("gog", x, y)); detay.push(<ellipse key={`lk${i}`} cx={p.x} cy={p.y} rx={r * p.s} ry={r * 0.75 * p.s} fill={T.ust2} opacity={0.75} />); });
      ([[0.02, 0.05], [-0.07, 0.0], [0.11, -0.02], [-0.02, -0.08], [0.05, -0.1]] as [number, number][]).forEach(([x, y], i) => { const p = proj(k, onYuzey("gog", x, y)); detay.push(<rect key={`kr${i}`} x={p.x} y={p.y} width={0.006 * p.s} height={0.004 * p.s} fill="#d9a54a" transform={`rotate(${i * 37} ${p.x} ${p.y})`} />); });
    }
  }
  if (T.ust === "hirka") {
    // açık hırka: önde pembe bluz şeridi, hırka kenarında kırmızı düğmeler, ribanalı etek
    const bluz: V3[] = [];
    for (const y of [0.15, 0.1, 0.05, 0.0, -0.06]) bluz.push(onYuzey("gog", -0.045 - (0.15 - y) * 0.15, y), onYuzey("gog", 0.045 + (0.15 - y) * 0.15, y));
    bluz.push(onYuzey("bel", -0.06, 0), onYuzey("bel", 0.06, 0), onYuzey("pel", -0.065, -0.045), onYuzey("pel", 0.065, -0.045));
    if (onGor > -0.1) {
      detay.push(<Sekil key="bz" c={c} pts={yumusat(zarf(bluz.map((p) => proj(k, p))), 1)} renk={T.ust2} golge={T.ust2G} p3={Lp(J.gog, [0, 0, 0.14])} kontur={0.6} />);
      ([0.1, 0.04, -0.02] as number[]).forEach((y, i) => { const p = proj(k, onYuzey("gog", 0.072 - y * 0.15 + 0.012, y)); detay.push(<circle key={`dg${i}`} cx={p.x} cy={p.y} r={0.009 * p.s} fill="#e2202e" stroke={MUR} strokeWidth={cizgi(c, p.s, 0.35)} />); });
      const bp = proj(k, onYuzey("bel", 0.07, 0.0)); detay.push(<circle key="dg3" cx={bp.x} cy={bp.y} r={0.009 * bp.s} fill="#e2202e" stroke={MUR} strokeWidth={cizgi(c, bp.s, 0.35)} />);
    }
    const etekB = halka(J.pel, [0, -0.04, 0.004], 0.19, 0.14, 30);
    const etekYay = gorunurYay(c, etekB.pts, etekB.nr, 0.05);
    if (etekYay.length > 1) detay.push(<path key="rb" d={egri(etekYay)} fill="none" stroke={T.ustG} strokeWidth={0.024 * sG} />);
    const yH = halka(J.boyun, [0, -0.012, 0.01], 0.062, 0.058, 22);
    const yY = gorunurYay(c, yH.pts, yH.nr, -0.2);
    if (yY.length > 1) yakaOn = <path d={egri(yY)} fill="none" stroke={T.ust2} strokeWidth={0.014 * sG} strokeLinecap="round" />;
  }
  // kumaş kıvrımları (atlet hariç)
  if (T.ust !== "atlet") [1, -1].forEach((s) => {
    const a = Lp(J.gog, [s * 0.14, 0.07, 0.085]), b = Lp(J.gog, [s * 0.1, -0.01, 0.118]);
    if (dot(mAp(J.gog.R, norm([s * 0.5, 0, 1])), cam(a)) > 0.15)
      detay.push(<path key={`kv${s}`} d={egri([proj(k, a), proj(k, orta(a, b)), proj(k, b)])} fill="none" stroke={T.ustG} strokeWidth={cizgi(c, sG, 0.7)} strokeLinecap="round" />);
  });
  parcalar.push({ d: z(J.gog.p), el: (
    <g key="govde">
      <clipPath id={govdeId}><path d={yol(govde)} /></clipPath>
      {yakaArka}
      <Sekil c={c} pts={govde} renk={T.ustRenk} golge={T.ustG} p3={J.gog.p} kontur={0} golgeKat={0.9} />
      <g clipPath={`url(#${govdeId})`}>{detay}</g>
      <path d={yol(govde)} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 1)} strokeLinejoin="round" />
      <Vurgu c={c} pts={govde} p3={J.gog.p} s={sG} />
    </g>
  ) });

  // ---------- Sırt çantası (teslimat kutusu) ----------
  if (T.sirtCanta) {
    const W = (v: V3) => Lp(J.gog, v);
    const pts: V3[] = [];
    for (const x of [-0.21, 0.21]) for (const y of [-0.25, 0.2]) for (const zz of [-0.13, -0.47]) pts.push([x, y, zz]);
    const kp = yumusat(zarf(pts.map((v) => proj(k, W(v)))), 1);
    const arkaGor = dot(mAp(J.gog.R, [0, 0, -1]), cam(J.gog.p)) > 0.2;
    const ym = proj(k, W([0, -0.02, -0.475]));
    const dC = z(W([0, 0, -0.3]));
    parcalar.push({ d: arkaGor ? z(J.gog.p) - 0.02 : dC + 0.05, el: (
      <g key="sc">
        <Sekil c={c} pts={kp} renk={T.sirtCanta.renk} golge={T.sirtCanta.g} p3={W([0, 0, -0.3])} />
        {arkaGor && T.sirtCanta.yazi && <text x={ym.x} y={ym.y} fontFamily="Arial Black, Arial" fontWeight={900} fontSize={0.1 * ym.s} fill="#ffe14a" stroke={MUR} strokeWidth={0.008 * ym.s} textAnchor="middle">{T.sirtCanta.yazi}</text>}
      </g>
    ) });
  }

  // ---------- Kollar ----------
  for (const kl of [J.kolL, J.kolR]) {
    const sU = proj(k, kl.omuz).s;
    const kolBas = add(kl.omuz, scl(norm(sub(kl.dirsek, kl.omuz)), 0.02));
    const dirsekB = P[kl.s === 1 ? "kolL" : "kolR"].dirsek;
    const mansetA = add(kl.dirsek, scl(sub(kl.bilek, kl.dirsek), 0.84));
    const ciplak = !!T.kol.ciplak;
    const kumas = ciplak ? T.p.ten : T.ustRenk, kumasG = ciplak ? T.p.tenG : T.ustG;
    const kirislar: React.ReactNode[] = [];
    if (!ciplak && dirsekB > 0.3) for (const [t, r] of [[0.07, T.kol.o[0]], [0.16, T.kol.o[0] * 0.97]] as [number, number][]) {
      const h = uzvaHalka(kl.dirsek, kl.bilek, t, r, 18);
      const yay = gorunurYay(c, h.pts, h.nr, 0.3);
      if (yay.length > 3) kirislar.push(<path key={`kr${t}`} d={egri(yay.slice(1, -1))} fill="none" stroke={T.ustG} strokeWidth={cizgi(c, sU, 0.7)} strokeLinecap="round" opacity={clamp((dirsekB - 0.3) * 2.5, 0, 1)} />);
    }
    if (ciplak) for (let i = 0; i < 6; i++) { // kol kılları
      const t = 0.2 + i * 0.12, h = uzvaHalka(kl.dirsek, kl.bilek, t, T.kol.o[0] * 0.95, 12);
      const yay = gorunurYay(c, h.pts, h.nr, 0.5);
      if (yay.length > 2) { const p = yay[Math.floor(yay.length / 2) + (i % 2)] ?? yay[0]; kirislar.push(<path key={`kl${i}`} d={`M ${p.x} ${p.y} l ${0.006 * sU} ${0.008 * sU}`} stroke={T.look.hair.color} strokeWidth={cizgi(c, sU, 0.35)} opacity={0.5} />); }
    }
    let onKolCocuk: React.ReactNode = null;
    if (T.ust === "mont") {
      const band = uzvaHalka(kl.dirsek, kl.bilek, 0.32, 0.06);
      const bandYay = gorunurYay(c, band.pts, band.nr, 0.05);
      onKolCocuk = bandYay.length > 1 ? <path d={egri(bandYay)} fill="none" stroke="#dbe4e7" strokeWidth={0.018 * sU} /> : null;
    }
    const mansetRenk = T.ust === "mont" ? T.ust2 : T.ust === "sweat" ? T.ust2 : T.ust === "hirka" ? T.ustG : T.p.ten;
    const uK = uzuv(c, kolBas, kl.dirsek, T.kol.u[0], PROFIL.ustKol.map(([t, r]) => [t, t >= 1 ? T.kol.u[1] / T.kol.u[0] : r]) as typeof PROFIL.ustKol);
    const oK = uzuv(c, kl.dirsek, mansetA, T.kol.o[0], PROFIL.onKol.map(([t, r]) => [t, t >= 1 ? T.kol.o[1] / T.kol.o[0] : r]) as typeof PROFIL.onKol);
    kirislar.push(<g key="vk">{vurguKenar(c, uK, orta(kl.omuz, kl.dirsek), sU)}{vurguKenar(c, oK, orta(kl.dirsek, kl.bilek), sU)}</g>);
    const kolP: Parca[] = [
      { pts: uK.pts, renk: kumas, golge: kumasG, p3: orta(kl.omuz, kl.dirsek) },
      { pts: oK.pts, renk: kumas, golge: kumasG, p3: orta(kl.dirsek, kl.bilek), cocuk: onKolCocuk },
      { pts: kap(c, mansetA, T.kol.o[1] * 1.02, kl.bilek, T.kol.o[1] * 0.93), renk: ciplak ? T.p.ten : mansetRenk, golge: ciplak ? T.p.tenG : T.ust === "mont" ? T.ust2G : T.ustG, p3: kl.bilek },
    ];
    // Kol gövdenin önüne/arkasına uzanmışsa (gövde genişliği içinde) kamera hangi taraftaysa ona göre gizlenir;
    // yandaysa omzun göğse göre derinliği belirler (uzak omuz → arkada)
    const ileriG = mAp(J.gog.R, [0, 0, 1]), yanG = mAp(J.gog.R, [1, 0, 0]);
    const camZ = dot(cam(J.gog.p), ileriG);
    const govdeIci = (p: V3) => { const d = sub(p, J.gog.p); return Math.abs(dot(d, yanG)) < T.govde[2].rx * 0.92 ? dot(d, ileriG) : 0; };
    const onArka = [orta(kl.dirsek, kl.bilek), Lp(kl.el, [0, -0.05, 0])].map(govdeIci).find((v) => Math.abs(v) > 0.06) ?? 0;
    const arka = onArka !== 0 ? onArka * camZ < 0 : z(kl.omuz) - z(J.gog.p) > 0.03 && z(kl.bilek) > z(J.gog.p) - 0.1;
    const dKol = arka ? z(J.pel.p) + 0.32 : Math.min(z(J.gog.p) - 0.05, z(orta(kl.omuz, kl.bilek)));
    const bolge = kap(c, kl.omuz, 0.11, add(kl.omuz, scl(sub(kl.dirsek, kl.omuz), 0.42)), 0.1);
    const bid = id(c, "ob");
    const omuzMaske = arka ? undefined : (<><clipPath id={bid}><path d={yol(bolge)} /></clipPath><path d={yol(govde)} fill="#000" clipPath={`url(#${bid})`} /></>);
    const dU = z(orta(kl.omuz, kl.dirsek)), dF = z(orta(kl.dirsek, kl.bilek));
    const sirali = dF < dU - 0.05 ? kolP : [kolP[1], kolP[2], kolP[0]];
    parcalar.push({ d: dKol, el: <Birlesik key={`kol${kl.s}`} c={c} parcalar={sirali} s={sU} ic={<>{kirislar}</>} maske={omuzMaske} /> });
    const elMer = Lp(kl.el, [0, -0.06, 0]);
    const elYon = P[kl.s === 1 ? "elL" : "elR"].w > 0.5;
    parcalar.push({ d: elYon || z(elMer) < z(kl.bilek) - 0.02 ? dKol - 0.0005 : dKol + 0.0005, el: <El2 key={`el${kl.s}`} c={c} k={kl} /> });
    // El çantası: ön kolun dirseğe yakın kısmından sarkar
    if (T.canta && T.canta.kol === kl.s) {
      // yatarken çanta göğse sarılı (yer çekimiyle sarkmaz)
      const yatik = P.yatX < -0.6;
      const as = yatik ? Lp(J.gog, [0, 0.12, 0.2]) : add(kl.dirsek, scl(sub(kl.bilek, kl.dirsek), 0.3));
      const R0 = yatik ? J.gog.R : J.R0;
      const W = (v: V3) => add(as, mAp(R0, v));
      const kutu: V3[] = [];
      for (const x of [-0.15, 0.15]) for (const y of [-0.1, -0.34]) for (const zz of [-0.055, 0.055]) kutu.push([x * (y < -0.2 ? 1.06 : 0.94), y, zz]);
      const kp = yumusat(zarf(kutu.map((v) => proj(k, W(v)))), 1);
      const sapA = proj(k, W([-0.09, -0.1, 0])), sapB = proj(k, W([0.09, -0.1, 0])), sapT = proj(k, as);
      const kapak = [[-0.15, -0.16], [0, -0.2], [0.15, -0.16]].map(([x, y]) => proj(k, W([x, y, 0.057])));
      const kilit = proj(k, W([0, -0.2, 0.06]));
      const sC = proj(k, as).s;
      const onBak = dot(mAp(R0, [0, 0, 1]), cam(as)) > 0;
      parcalar.push({ d: z(W([0, -0.22, 0])) - 0.02, el: (
        <g key="canta">
          <path d={`M ${sapA.x} ${sapA.y} Q ${sapT.x} ${sapT.y - 0.06 * sC} ${sapB.x} ${sapB.y}`} fill="none" stroke={T.canta.koyu} strokeWidth={0.014 * sC} strokeLinecap="round" />
          <Sekil c={c} pts={kp} renk={T.canta.renk} golge={T.canta.g} p3={W([0, -0.22, 0])} />
          {onBak && <path d={egri(kapak)} fill="none" stroke={T.canta.koyu} strokeWidth={cizgi(c, sC, 0.7)} />}
          {onBak && <rect x={kilit.x - 0.012 * sC} y={kilit.y - 0.008 * sC} width={0.024 * sC} height={0.016 * sC} fill="#c9a24a" stroke={MUR} strokeWidth={cizgi(c, sC, 0.35)} />}
        </g>
      ) });
    }
  }

  // ---------- Uzun saç (sırtta) ve önden omuza dökülen tutamlar ----------
  const dBas = Math.min(z(J.bas.p), z(J.gog.p) - 0.01);
  if (T.uzunSac) {
    const H = J.bas, bo = T.basOlcek ?? BAS_OLCEK;
    const camH = mAp(mT(H.R), cam(H.p));
    const pts: V3[] = [], ucPts: V3[] = [];
    for (const [y, rx, rz] of [[0.02, 0.085, 0.075], [-0.14, 0.094, 0.06], [-0.32, 0.12, 0.06], [-0.52, 0.12, 0.05], [-0.66, 0.1, 0.04], [-0.72, 0.07, 0.03]] as [number, number, number][])
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        const v: V3 = [Math.sin(t) * rx * bo / 1.28, y * bo / 1.28, (-0.035 + Math.cos(t) * rz) * bo / 1.28];
        const w = Lp(H, v);
        pts.push(w); if (y < -0.6) ucPts.push(w);
      }
    const sac = yumusat(zarf(pts.map((p) => proj(k, p))), 2);
    const sid = id(c, "us");
    const uc = T.uzunSac.uc ? yumusat(zarf(ucPts.map((p) => proj(k, p))), 1) : [];
    const sacEl = (
      <g key="us">
        <clipPath id={sid}><path d={yol(sac)} /></clipPath>
        <Sekil c={c} pts={sac} renk={T.uzunSac.renk} golge={T.uzunSac.g} p3={Lp(H, [0, -0.15, -0.04])} golgeKat={0.6} />
        {uc.length > 2 && <g clipPath={`url(#${sid})`}><path d={yol(uc)} fill={T.uzunSac.uc} /></g>}
        <path d={yol(sac)} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 1)} />
      </g>
    );
    // yüz kameraya dönükse saç sırtın arkasında, değilse sırtın üstünde
    parcalar.push({ d: camH[2] > -0.15 ? z(J.gog.p) + 0.2 : dBas + 0.001, el: sacEl });
    if (camH[2] > 0.1) for (const s of [1, -1]) {
      const a = Lp(H, [s * 0.072, 0.0, 0.0]), b = Lp(H, [s * 0.098, -0.17, 0.035]), e = Lp(J.gog, [s * 0.1, 0.06, 0.12]);
      const A = proj(k, a), B = proj(k, b), E = proj(k, e);
      const w = 0.03 * A.s * clamp((camH[2] - 0.1) * 3, 0, 1); // yandan bakınca incelir (saydamlık yok)
      const tut = yumusat([{ x: A.x - w, y: A.y }, { x: B.x - w * 0.9, y: B.y }, { x: E.x - w * 0.4, y: E.y }, { x: E.x + w * 0.4, y: E.y + w * 0.2 }, { x: B.x + w * 0.9, y: B.y }, { x: A.x + w, y: A.y }], 2);
      const tid = id(c, "tt");
      parcalar.push({ d: dBas + 0.0005, el: w < 1 ? null : (
        <g key={`tt${s}`}>
          <clipPath id={tid}><path d={yol(tut)} /></clipPath>
          <path d={yol(tut)} fill={T.uzunSac.renk} />
          <path d={egri([A, B, E])} fill="none" stroke={T.uzunSac.g} strokeWidth={cizgi(c, sG, 0.6)} clipPath={`url(#${tid})`} />
          <path d={yol(tut)} fill="none" stroke={MUR} strokeWidth={cizgi(c, sG, 0.9)} strokeLinejoin="round" />
        </g>
      ) });
    }
  }

  // ---------- Baş ----------
  parcalar.push({ d: dBas, el: (
    <g key="bas">
      <BasMontaj c={c} J={J} look={T.look} d={bas} erkek={T.erkek} ek={T.ek} olcek={T.basOlcek ?? BAS_OLCEK} />
      {yakaOn}
    </g>
  ) });

  parcalar.sort((a, b) => b.d - a.d);
  return <g>{parcalar.map((p) => p.el)}</g>;
}

export const lerpN = lerp;
