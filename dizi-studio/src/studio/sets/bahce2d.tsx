/* =====================================================================================
 * BAHÇE2D (GENEL, parametreli): hastane / site bahçesi "sahne2d" seti. B20 (7/24 final) için yazıldı; bölüme özel değil.
 * Dünya: zemin y=0. Bina cephesi z = binaZ (varsayılan 16; kamera +z'ye bakınca karşıda), demir çit + kapı x = citX (yan sınır),
 *   çakıl yol, çim (biçme şeritleri), ağaçlar, bank(lar), sıra sıra porselen bahçe cüceleri (fps15 Cuce; KIPIRDAMAZ: nefes yok),
 *   "hırka kulesi" (üst üste üç cüce, üstüne örtülmüş lacivert hırka; yalnız en üsttekinin külahı ve yüzü, en alttakinin çizmeleri görünür).
 * p.bahce = {
 *   bank: [{ x, z, yon, boy? }], cuceler: [{ x, z, yon, renk, fener?, olcek? }] (ya da diziler: sira: [{x0, z0, dx, dz, n, yon}]),
 *   kule: { x, z, yon, y? (oturduğu yükseklik: bank üstü 0.46) }, gunes: [x,y,z] (güneşin yönü, birim değil), saat: "ogleden"|"aksam",
 *   sedye: { x [[T,x]], z } (bahçe kapısından geçen örtülü sedye, iki görevli YOK: kadraj dışı itilir), film?, karanlik? }
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import type { Kamera2D, V3 } from "../engine/izdusum2d";
import { kf1, kfL, type Prm } from "../engine/anahtar";
import type { Isik2D, Nesne2D, SetFn } from "./set2d";
import { Pth, Yerel, LKutu, parcaSirala, O2, type Parca } from "./cizim2d";
import { Cuce } from "../engine/fps15";
import { cuceAci, cuceYer } from "../engine/cuce2d";
import { esyaCiz } from "./hastaneEsya";

export type BahceKamera = Kamera2D;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** hırka kulesi (cm, ayak orijinli, −y yukarı): üç cüce üst üste, lacivert hırka örtülü */
export const HirkaKule: React.FC<{ renk?: string; t: number; aci?: number }> = ({ renk = "#24304a", t, aci = 0 }) => {
  const sal = Math.sin(t * 0.8) * 0.6;
  const yuzX = Math.sin((aci * Math.PI) / 180) * -4;
  return (
    <g>
      {/* en alttaki cücenin çizmeleri (hırkanın altından) */}
      <path d="M -13 0 Q -14 -7 -6 -7 L -2 -7 L -2 0 Z M 13 0 Q 14 -7 6 -7 L 2 -7 L 2 0 Z" fill="#3a2418" stroke={O2} strokeWidth={1.4} strokeLinejoin="round" />
      {/* hırka: omuzları en üstteki cücenin omzunda, gövde iki cüce boyunca aşağı iner; boş kollar sarkar */}
      <g transform={`rotate(${sal} 0 -118)`}>
        <path d="M -24 -116 Q -6 -126 0 -122 Q 6 -126 24 -116 Q 32 -80 28 -6 L -28 -6 Q -32 -80 -24 -116 Z" fill={renk} stroke={O2} strokeWidth={1.6} strokeLinejoin="round" />
        {/* örgü dokusu */}
        {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${-22 + i * 5.5} -110 Q ${-23 + i * 5.5} -60 ${-24 + i * 6} -8`} stroke="#00000030" strokeWidth={0.8} fill="none" />)}
        {/* önü (düğmeli pat) */}
        <path d="M 0 -122 L 0 -6" stroke="#121a2c" strokeWidth={2.2} />
        {[-104, -84, -64, -44, -24].map((y) => <circle key={y} cx={2.4} cy={y} r={1.5} fill="#c8c0a8" stroke={O2} strokeWidth={0.5} />)}
        {/* boş kollar */}
        <path d="M -24 -114 Q -34 -86 -32 -50 L -25 -50 Q -26 -84 -19 -104 Z" fill={renk} stroke={O2} strokeWidth={1.4} />
        <path d="M 24 -114 Q 34 -86 32 -50 L 25 -50 Q 26 -84 19 -104 Z" fill={renk} stroke={O2} strokeWidth={1.4} />
        <path d="M -32 -52 h 8 M 32 -52 h -8" stroke="#121a2c" strokeWidth={3} />
        {/* yaka */}
        <path d="M -14 -121 Q 0 -110 14 -121" fill="none" stroke="#121a2c" strokeWidth={3} />
      </g>
      {/* en üstteki cücenin yüzü + sakalı + külahı (yakadan çıkar) */}
      <g transform={`translate(${yuzX} 0)`}>
        <path d="M -10 -122 Q -12 -110 0 -106 Q 12 -110 10 -122 Z" fill="#f4f2ec" stroke={O2} strokeWidth={1.2} />
        <ellipse cx={0} cy={-128} rx={8.5} ry={7.5} fill="#f2c8a8" stroke={O2} strokeWidth={1.2} />
        <circle cx={-3} cy={-129} r={1} fill={O2} /><circle cx={3} cy={-129} r={1} fill={O2} />
        <ellipse cx={0} cy={-125.5} rx={2.2} ry={1.8} fill="#e8a088" />
        <path d="M -10 -132 Q -4 -160 6 -168 Q 4 -150 11 -132 Z" fill="#c8302a" stroke={O2} strokeWidth={1.3} strokeLinejoin="round" />
        <path d="M -10 -132 Q 0 -136 11 -132" stroke="#8a1a14" strokeWidth={1.4} fill="none" />
      </g>
    </g>
  );
};

/** fenerli cüce için küçük fener (cm, cücenin sağ elinde) */
const Fener: React.FC<{ t: number }> = ({ t }) => (
  <g transform="translate(15 -30)">
    <path d="M 0 -8 Q 0 -14 4 -14 Q 8 -14 8 -8" stroke="#2a2a2a" strokeWidth={1} fill="none" />
    <rect x={-1} y={-8} width={10} height={13} rx={1.5} fill="#f6d88a" stroke={O2} strokeWidth={1} opacity={0.92 + 0.06 * Math.sin(t * 9)} />
    <path d="M -1 -8 h 10 M -1 5 h 10 M 4 -8 v 13" stroke="#3a3a3a" strokeWidth={0.8} />
  </g>
);

export const bahce2d: SetFn = (c, T, f, p) => {
  void f;
  const s: Prm = p.bahce ?? {};
  const binaZ: number = s.binaZ ?? 16;
  const citX: number = s.citX ?? -7;
  const arka: React.ReactNode[] = [];
  const nes: Nesne2D[] = [];
  const kay: Isik2D[] = [];
  const parlama: React.ReactNode[] = [];
  const aksam = s.saat === "aksam";
  // gök
  arka.push(<defs key="d"><linearGradient id="bhG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={aksam ? "#c8a888" : "#a8c0cc"} /><stop offset="1" stopColor={aksam ? "#f0d8b0" : "#e8eee8"} /></linearGradient></defs>);
  arka.push(<rect key="gok" x={-200} y={-400} width={1480} height={2720} fill="url(#bhG)" />);
  // uzak tepe/ağaç kümesi (bina arkası)
  arka.push(<g key="tepe">{Pth(c, Array.from({ length: 24 }).map((_, i): V3 => [-40 + i * 3.6, 9 + 2.4 * Math.sin(i * 1.3) + random(`tp${i}`) * 1.6, binaZ + 30]).concat([[46, -1, binaZ + 30], [-40, -1, binaZ + 30]]), aksam ? "#8a8a6a" : "#8aa088", 0)}</g>);
  // zemin: çim + biçme şeritleri
  arka.push(<g key="cim">{Pth(c, [[-60, 0, -10], [60, 0, -10], [60, 0, binaZ + 30], [-60, 0, binaZ + 30]], "#86a06a", 0)}</g>);
  for (let i = -12; i < 12; i++) arka.push(<g key={`bs${i}`}>{Pth(c, [[i * 1.6, 0.001, -10], [i * 1.6 + 0.8, 0.001, -10], [i * 1.6 + 0.8, 0.001, binaZ], [i * 1.6, 0.001, binaZ]], "#93ac74", 0, 0, { opacity: 0.5 })}</g>);
  // çakıl yol (bankın önünden binaya)
  const yolX: number = s.yolX ?? 2.2;
  arka.push(<g key="yol">{Pth(c, [[yolX - 0.8, 0.002, -10], [yolX + 0.8, 0.002, -10], [yolX + 0.8, 0.002, binaZ], [yolX - 0.8, 0.002, binaZ]], "#cbc3b0", 0)}</g>);
  for (let i = 0; i < 60; i++) { const x = yolX - 0.75 + random(`ck${i}`) * 1.5, z = -2 + random(`cz${i}`) * (binaZ + 2); const q = c.p(x, 0, z); if (q[2] > 0.3) arka.push(<circle key={`ck${i}`} cx={q[0]} cy={q[1]} r={Math.max(0.6, 0.02 * c.olcek(q[2]))} fill="#a8a090" />); }
  // hastane cephesi (soluk krem, pencere ızgarası, giriş saçağı)
  const bx1 = -14, bx2 = 18, bh = 12;
  arka.push(<g key="bina">
    {Pth(c, [[bx1, 0, binaZ], [bx2, 0, binaZ], [bx2, bh, binaZ], [bx1, bh, binaZ]], aksam ? "#d8c8a8" : "#d6d4c8", O2, 2)}
    {Pth(c, [[bx1, 0, binaZ - 0.01], [bx2, 0, binaZ - 0.01], [bx2, 0.9, binaZ - 0.01], [bx1, 0.9, binaZ - 0.01]], "#a8a498", 0)}
    {Array.from({ length: 13 }).flatMap((_, i) => [1.6, 4.6, 7.6].map((y) => { const x = bx1 + 1.2 + i * 2.4; return <g key={`w${i}${y}`}>{Pth(c, [[x, y, binaZ - 0.02], [x + 1.3, y, binaZ - 0.02], [x + 1.3, y + 1.6, binaZ - 0.02], [x, y + 1.6, binaZ - 0.02]], (i + y) % 4 < 1 ? "#a8b4b8" : "#8a989e", O2, 1.4)}</g>; }))}
    {Pth(c, [[yolX - 1.6, 2.6, binaZ - 0.02], [yolX + 1.6, 2.6, binaZ - 0.02], [yolX + 1.6, 3.0, binaZ - 1.4], [yolX - 1.6, 3.0, binaZ - 1.4]], "#e8e6de", O2, 1.6)}
    {Pth(c, [[yolX - 1.1, 0, binaZ - 0.03], [yolX + 1.1, 0, binaZ - 0.03], [yolX + 1.1, 2.5, binaZ - 0.03], [yolX - 1.1, 2.5, binaZ - 0.03]], "#7a8a8a", O2, 1.6)}
  </g>);
  // demir çit (citX boyunca) + bahçe kapısı (z 4..6.5)
  const kapiZ: [number, number] = s.kapiZ ?? [5, 7.2];
  const cit: React.ReactNode[] = [];
  for (let z = -6; z < binaZ; z += 0.18) {
    if (z > kapiZ[0] && z < kapiZ[1]) continue;
    const d = c.cz([citX, 0, z], [citX, 1.6, z]);
    if (d) cit.push(<path key={`c${z.toFixed(2)}`} d={d} stroke="#2a2e2e" strokeWidth={Math.max(1.2, 0.022 * c.olcek(c.d(citX, 1, z)))} />);
  }
  for (const y of [0.25, 1.45]) { const d = c.cz([citX, y, -6], [citX, y, binaZ]); if (d) cit.push(<path key={`cy${y}`} d={d} stroke="#2a2e2e" strokeWidth={3} />); }
  for (const z of kapiZ) cit.push(<g key={`kd${z}`}>{LKutu(c, Yerel(citX, z), -0.08, 0.08, 0, 2.0, -0.08, 0.08, { tum: "#3a3e3e" }, 1.2).n}</g>);
  arka.push(<g key="cit">{cit}</g>);
  // ağaçlar (dünyada; yaprak kümeleri ekranda)
  const agaclar: [number, number, number][] = s.agaclar ?? [[-5, 10, 5.5], [6.5, 11, 6], [-3, 14, 6.5], [9, 6, 5.0], [-6, 2, 5.2]];
  agaclar.forEach(([x, z, h], i) => {
    const a = c.p(x, 0, z), b = c.p(x, h * 0.62, z);
    if (a[2] < 0.3) return;
    const k = c.olcek(a[2]);
    const sal = Math.sin(T * 0.7 + i) * 0.04 * k;
    nes.push({ d: a[2] + 0.5, n: <g>
      <path d={`M ${a[0] - 0.13 * k} ${a[1]} L ${b[0] - 0.08 * k} ${b[1]} L ${b[0] + 0.08 * k} ${b[1]} L ${a[0] + 0.13 * k} ${a[1]} Z`} fill="#5a4a38" stroke={O2} strokeWidth={1.5} />
      {[[0, -0.4, 1.6], [-0.9, 0.1, 1.2], [0.9, 0.0, 1.25], [0.2, -1.2, 1.1]].map(([dx, dy, r], j) => <ellipse key={j} cx={b[0] + dx * k + sal} cy={b[1] + dy * k} rx={r * k} ry={r * 0.92 * k} fill={j % 2 ? "#5e8452" : "#6a9058"} stroke={O2} strokeWidth={1.5} />)}
      {[[0.3, -0.9, 0.6], [-0.6, -0.2, 0.5]].map(([dx, dy, r], j) => <ellipse key={`l${j}`} cx={b[0] + dx * k + sal} cy={b[1] + dy * k} rx={r * k} ry={r * 0.8 * k} fill="#8ab070" opacity={0.6} />)}
      <ellipse cx={a[0] + 0.6 * k} cy={a[1]} rx={1.6 * k} ry={0.25 * k} fill="#3a4a2a" opacity={0.25} />
    </g> });
  });
  // banklar
  const banklar: Prm[] = s.bank ?? [{ x: 0, z: 4, yon: 0 }];
  banklar.forEach((bk, i) => {
    const L = Yerel(bk.x, bk.z, bk.yon ?? 0);
    const bl = (bk.boy as number) ?? 1.7;
    // (B20 düzeltme, genel) oturak ve arkalık AYRI nesne; derinlikleri en uzak köşeden: banka oturan kişi/nesne (uçta bile)
    // arkalığın ve oturağın önünde çizilir; oturağın önündeki kişi yine öne düşer.
    const oturak: Parca[] = [], arkalik: Parca[] = [];
    for (const sx of [-bl / 2 + 0.12, bl / 2 - 0.12]) {
      oturak.push(LKutu(c, L, sx - 0.03, sx + 0.03, 0, 0.44, -0.24, -0.18, { tum: "#2a2e2e" }, 1.2));
      arkalik.push(LKutu(c, L, sx - 0.03, sx + 0.03, 0, 0.86, 0.18, 0.24, { tum: "#2a2e2e" }, 1.2));
      oturak.push(LKutu(c, L, sx - 0.03, sx + 0.03, 0.4, 0.46, -0.24, 0.24, { tum: "#2a2e2e" }, 1.2));
    }
    for (let j = 0; j < 4; j++) oturak.push(LKutu(c, L, -bl / 2, bl / 2, 0.44, 0.475, -0.24 + j * 0.115, -0.24 + j * 0.115 + 0.095, { tum: "#9a6a3e", ust: "#a8784a" }, 1.2));
    for (let j = 0; j < 3; j++) arkalik.push(LKutu(c, L, -bl / 2, bl / 2, 0.55 + j * 0.11, 0.64 + j * 0.11, 0.2, 0.23, { tum: "#9a6a3e" }, 1.2));
    const uzak = (zz: number[], yy: number) => Math.max(...[-bl / 2, bl / 2].flatMap((xx) => zz.map((z2) => c.d(...L.P(xx, yy, z2)))));
    nes.push({ d: uzak([0.2, 0.24], 0.7) + 0.02, n: parcaSirala(arkalik), ad: `bankArka${i}` });
    nes.push({ d: uzak([-0.24, 0.24], 0.45), n: parcaSirala(oturak), ad: `bank${i}` });
    // gölge
    arka.push(<g key={`bg${i}`}>{Pth(c, [L.P(-bl / 2 + 0.3, 0.003, -0.3), L.P(bl / 2 + 0.3, 0.003, -0.3), L.P(bl / 2 + 0.4, 0.003, 0.4), L.P(-bl / 2 + 0.4, 0.003, 0.4)], "#2a3a22", 0, 0, { opacity: 0.22 })}</g>);
  });
  // cüceler: tek tek + sıralar
  const cuceler: Prm[] = [...((s.cuceler as Prm[] | undefined) ?? [])];
  for (const sr of ((s.sira as Prm[] | undefined) ?? [])) for (let i = 0; i < sr.n; i++) cuceler.push({ x: sr.x0 + sr.dx * i + (random(`sx${sr.x0}${i}`) - 0.5) * 0.06, z: sr.z0 + sr.dz * i, yon: sr.yon + (random(`sy${sr.x0}${i}`) - 0.5) * 8, renk: (i * 7 + Math.round(sr.x0 * 3)) % 6, olcek: sr.olcek ?? 1 });
  cuceler.forEach((cu, i) => {
    const y = cuceYer(c, cu.x, cu.y ?? 0, cu.z, cu.olcek ?? 1);
    if (!y) return;
    const ac = cuceAci(c, cu.x, cu.z, cu.yon ?? 0);
    const g = (
      <g>
        <g transform={y.tf}>
          <ellipse cx={4} cy={0} rx={16} ry={3.5} fill="#2a3a22" opacity={0.3} />
          <Cuce govde={ac} bas={ac} renk={cu.renk ?? i} t={T} ofs={i} nefesYok etiket={null} kolR={cu.fener ? 40 : 8} />
          {cu.fener ? <Fener t={T} /> : null}
          {/* porselen parlaması (bunlar oyuncak: sabit, sırlı) */}
          <ellipse cx={-5} cy={-40} rx={2.5} ry={5} fill="#ffffff" opacity={0.35} />
        </g>
      </g>
    );
    nes.push({ d: y.d, n: g });
    if (cu.fener) { kay.push({ tur: "nokta", p: [cu.x, 0.35, cu.z], r: 0.6, guc: 0.4 }); }
  });
  // hırka kulesi
  if (s.kule) {
    const k = s.kule as Prm;
    const y = cuceYer(c, k.x, k.y ?? 0.475, k.z, 1);
    if (y) nes.push({ d: y.d - 0.02, n: <g transform={y.tf}><ellipse cx={0} cy={0} rx={14} ry={2.5} fill="#3a2a1a" opacity={0.3} /><g transform={`scale(${(k.olcek as number) ?? 0.62})`}><HirkaKule t={T} aci={cuceAci(c, k.x, k.z, k.yon ?? 0)} /></g></g>, ad: "kule" });
  }
  // sedye (bahçe kapısından flu geçer)
  if (s.sedye) {
    const sx = kf1(s.sedye.x, T, -20), sz = (s.sedye.z as number) ?? 6;
    for (const n of esyaCiz(c, { tur: "sedye", x: sx, z: sz, yon: 90, ad: "sedye" }, T, f, s, kay, parlama, "bh")) nes.push(n);
  }
  // ışık: yumuşak öğleden sonra; ağaç gölgeleri yok (pus ile yumuşar)
  const gun: V3 = s.gunes ?? [-0.5, -0.7, 0.5];
  void gun;
  const film: string = s.film ?? (aksam ? "saturate(0.72) sepia(0.16) contrast(1.02)" : "saturate(0.66) contrast(1.02)");
  const anahtar: V3 = s.anahtarW ?? [-8, 6, 10];
  const yawR = (c.k.yaw * Math.PI) / 180;
  return {
    arka: <g>{arka}</g>,
    nesneler: nes,
    isik: { karanlik: kf1(s.karanlik, T, 0.08), renk: "#1a2018", kaynaklar: kay.length ? kay : [{ tur: "nokta", p: [0, 30, 0], r: 200, guc: 1 }] },
    parlama: <g>{parlama}</g>,
    karakter: {
      hazir: s.kar ?? { anahtar: { renk: aksam ? "#fff0d8" : "#fbf8ec", guc: 0.5, yumusak: 1.8, genis: 1.0, golge: "#6a7462" }, dolgu: 0.66, kenar: { aci: -60, renk: "#fff8e8", guc: 0.3 }, sekme: { aci: 90, renk: "#a8b890", guc: 0.22 }, hacim: 0.2, ortam: "#dce2d4" },
      anahtar: () => anahtar,
      golge: (w) => {
        const dx = w[0] - anahtar[0], dz = w[1] - anahtar[2], dl = Math.hypot(dx, dz) || 1;
        const lat = (dx / dl) * Math.cos(yawR) + (dz / dl) * -Math.sin(yawR);
        const der = (dx / dl) * -Math.sin(yawR) + (dz / dl) * -Math.cos(yawR);
        return { tip: "zemin", yon: (Math.atan2(-der, lat) * 180) / Math.PI, uzun: 0.35, koyu: 0.22, bulanik: 14 };
      },
      pus: { renk: aksam ? "#e8d0b0" : "#dfe6e0", k: 0.02 },
    },
    film: cl(1) ? film : undefined,
    ton: s.ton ?? (aksam ? [{ renk: "#ffb870", k: 0.22, mod: "soft-light" }] : [{ renk: "#8aa494", k: 0.26, mod: "soft-light" }]),
  };
};
void kfL;
