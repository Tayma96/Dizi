/* =====================================================================================
 * 7/24 B10 P3: bahçe cücelerinin dünya katmanı (yan dünyası, market724yan) — cesedi depoya taşırlar.
 *  cuceler: [{ v: renk, w: [[t, X, Z, kafa, kol(0 yan,1 yukarı,2 sus,3 uzan), hız, eğil]] }]
 *  Depo içindeyken (Z > 1.92) kapı boşluğuna kırpılır (yaratıkla aynı).
 *  suruklemeIz: [[t0, t1]] cesedin bıraktığı koyu iz (yerden depo kapısına); yerSaat: [[t, X, Z, görünür]]
 * ===================================================================================== */
import React from "react";
import { Cuce, type CuceKol } from "./cuce724";
import { Lider2D, type LiderKol, KulahSVG, MaskeSVG } from "./cuce2d";
import { yanD, yanKanatEkran, yanKapiBosluk, yanP } from "../sets/market724yan";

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
/** B19 (GENEL): depodaki karakterin görünür bölgesi = kapı boşluğu EKSİ dışa açılmış kanat (SVG maskesi; svg koordinatı = ekran px) */
const DepoMaske: React.FC<{ id: string; acik: number }> = ({ id, acik }) => {
  const pts = (a: [number, number][]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <defs><mask id={id} maskUnits="userSpaceOnUse" x={-600} y={-400} width={2280} height={2720}>
      <polygon points={pts(yanKapiBosluk() as [number, number][])} fill="#fff" />
      <polygon points={pts(yanKanatEkran(acik) as [number, number][])} fill="#000" />
    </mask></defs>
  );
};
const KOL: CuceKol[] = ["yan", "yukari", "sus", "uzan", "mektup", "parmak"];
/** px / m (derinlikte) */
const pxm = (X: number, Y: number, Z: number) => Math.abs(yanP(X, Y + 0.5, Z)[1] - yanP(X, Y - 0.5, Z)[1]);

export const cuceDugumler = (p: Prm, tg: number): { n: React.ReactNode; X: number; Z: number }[] => {
  const L = (p.cuceler ?? []) as { v: number; w: number[][]; kol?: [number, string][]; yon?: number[][]; karanlik?: number; bit?: number }[];
  const out: { n: React.ReactNode; X: number; Z: number }[] = [];
  L.forEach((c, i) => {
    if (!c.w?.length || tg < c.w[0][0] || tg >= (c.bit ?? 1e9)) return;
    // B19 (GENEL): lider cüce (Lider2D, diktatör parodisi) yan dünyasında.
    //  w: [[t, X, Z, govde°, adim, egil°, cene°, agiz, tekme, kolR°, kolL°, hav, cek]] (cek: tabanca/bel kipinde elin belden çıkışı 0..1), kip: [[t, "arka"|"yan"|...]] (basamak), esya: [[t, "cikolata"|""]],
    //  parla: [[t, 0..1]] aydınlanma (karanlık depodan ışığa), cm çizim: ≈ 0,8 m
    if ((c as Prm).lider) {
      const q = c as Prm;
      const [X, Z, govde, adim, egil, cene, agiz, tekme, kolR, kolL, hav0, cek0] = kfS(q.w, tg, [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 0, 1]);
      const hav = hav0 ?? 0;
      if (yanD(X, Z, 0.4) < 0.5) return;
      // depodayken (Z > 1,92) kapı kapalıysa görünmez (kırpma çokgeni kapalı kanadı da kapsar)
      if (Z > 1.92 && Math.abs(p.depo ? kfS(p.depo as number[][], tg, [0])[0] : 1) < 0.04) return;
      const bas = <T,>(k: [number, T][] | undefined, d: T): T => { let v = d; for (const e of k ?? []) if (e[0] <= tg) v = e[1]; return v; };
      const kip = bas<string>(q.kip, "arka") as LiderKol;
      const esya = bas<string>(q.esya, "") || null;
      const parla = q.parla ? kfS(q.parla, tg, [1])[0] : 1;
      const [x, y] = yanP(X, hav, Z);
      const s = pxm(X, hav + 0.4, Z) / 100;
      out.push({
        X, Z,
        n: (
          <svg key={`lider${i}`} viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none",
            filter: parla < 0.999 ? `brightness(${(0.08 + 0.92 * parla).toFixed(3)})` : undefined }}>
            {Z > 1.92 ? <DepoMaske id={`dm_l${i}`} acik={p.depo ? kfS(p.depo as number[][], tg, [0])[0] : 0} /> : null}
            <g mask={Z > 1.92 ? `url(#dm_l${i})` : undefined}>
            <ellipse cx={x} cy={y} rx={s * 16} ry={s * 4} fill="#000" opacity={0.28 * parla} />
            <g transform={`translate(${x} ${y}) scale(${s})`}>
              <Lider2D t={tg} govde={govde} adim={adim} egil={egil} cene={cene} agiz={agiz} tekme={tekme} kol={kip} kolR={kolR} kolL={kolL} esya={esya} cek={cek0 ?? 1} sapka={bas<number>(q.sapka, 1) > 0.5} palto={q.palto ? kfS(q.palto, tg, [0])[0] : 0} paltoUzun={q.paltoUzun ?? 0} maske={q.maske ? kfS(q.maske, tg, [0])[0] : 0} paltoTur={q.paltoTur ?? "trenc"} />
            </g>
            </g>
          </svg>
        ),
      });
      return;
    }
    const [X, Z, kafa, kolF, hiz, egil, hav0] = kfS(c.w, tg, [0, 0, 0, 0, 0, 0, 0]);
    const hav = hav0 ?? 0;   // B13 P5: 7. değer = yerden yükseklik (m; kasaya/tezgâha çıkma)
    if (yanD(X, Z, 0.25) < 0.7) return;
    const [x, y] = yanP(X, hav, Z);
    const s = (pxm(X, hav + 0.25, Z) * 1.9) / 1000;           // rig birimi → px; cüce ≈ 0,58 m
    // B13 P4: c.kol [[t, "poz"]] verilirse kol pozları sırayla ve 0,22 sn yumuşak geçişle (sayısal kol ara pozlardan geçmez)
    let kA: CuceKol, kB: CuceKol, kK: number;
    if (c.kol?.length) {
      let i = 0;
      for (let j = 0; j < c.kol.length; j++) if (c.kol[j][0] <= tg) i = j;
      kA = (i > 0 ? c.kol[i - 1][1] : c.kol[0][1]) as CuceKol; kB = c.kol[i][1] as CuceKol;
      kK = i > 0 ? Math.max(0, Math.min(1, (tg - (c.kol[i][0] as number)) / 0.22)) : 1;
    } else {
      const k0 = Math.max(0, Math.min(3, Math.floor(kolF))), k1 = Math.min(3, k0 + 1);
      kA = KOL[k0]; kB = KOL[k1]; kK = kolF - k0;
    }
    const adim = tg * Math.PI * 2 * 2.4 + i * 0.9;
    out.push({
      X, Z,
      n: (
        <svg key={`cuce${i}`} viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none",
          // B13 P4: c.karanlik: karanlık depodan çıkarken önce kırmızı külah, sonra sakal belirir (kapı eşiğinde aydınlanır)
          filter: c.karanlik ? `brightness(${(0.1 + 0.9 * Math.max(0, Math.min(1, (2.3 - Z) / 0.55))).toFixed(3)})` : undefined }}>
          {Z > 1.92 ? <DepoMaske id={`dm_c${i}`} acik={p.depo ? kfS(p.depo as number[][], tg, [0])[0] : 0} /> : null}
          <g mask={Z > 1.92 ? `url(#dm_c${i})` : undefined}><g transform={`translate(${x} ${y}) scale(${s * (c.yon ? kfS(c.yon, tg, [1])[0] : 1)} ${s})`}>
            <Cuce v={c.v} t={tg} adim={adim} hiz={hiz} kafa={kafa} kol={kA} kol2={kB} kolK={kK} egil={egil} />
          </g></g>
        </svg>
      ),
    });
  });
  return out;
};

/** cesedin yerde bıraktığı koyu sürüklenme izi (iz yolu boyunca t0→t1 uzar) */
export const SuruklemeIzi: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  // B10 P4 düzeltme (kullanıcı: "yerde şeritler var"): kesik çizgi yerine seyrek, düzensiz kan damlaları
  if (!p.izYol || !p.izYol.length || tg < p.izYol[0][0]) return null;
  const yol = p.izYol as number[][];
  const out: React.ReactNode[] = [];
  for (let i = 0; i < yol.length - 1; i++) {
    if (yol[i][0] > tg) break;
    for (let j = 0; j < 2; j++) {
      const u = (j + 0.3 + 0.4 * ((i * 7 + j * 3) % 5) / 5) / 2;
      const X = yol[i][1] + (yol[i + 1][1] - yol[i][1]) * u + 0.06 * Math.sin(i * 3.1 + j);
      const Z = yol[i][2] + (yol[i + 1][2] - yol[i][2]) * u + 0.05 * Math.cos(i * 2.3 + j);
      if (yanD(X, Z, 0) < 0.3) continue;
      const [x, y] = yanP(X, 0.003, Z);
      const r = pxm(X, 0, Z) * (0.012 + 0.012 * (((i + j) * 0.618) % 1));
      out.push(<ellipse key={`${i}-${j}`} cx={x} cy={y} rx={r} ry={r * 0.55} fill="#4a070c" opacity={0.85} />);
    }
  }
  return <g>{out}</g>;
};

/** yerdeki çatlak kol saati (cüce alana kadar) */
export const YerSaat: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  if (!p.yerSaat) return null;
  const [X, Z, g] = kfS(p.yerSaat, tg, [0, 0, 0]);
  if (g < 0.05 || yanD(X, Z, 0) < 0.3) return null;
  const [x, y] = yanP(X, 0.01, Z);
  const r = pxm(X, 0, Z) * 0.022;
  // Mert'in kol saati: deri kayış (iki yana), çelik kasa, beyaz kadran, akrep/yelkovan (03:00), camda çatlak; yerde yatık (elips)
  return (
    <g opacity={g}>
      <ellipse cx={x + r * 0.2} cy={y + r * 0.25} rx={r * 3.2} ry={r * 0.9} fill="#000" opacity={0.3} />
      <path d={`M ${x - r * 3.1} ${y + r * 0.15} Q ${x - r * 2} ${y - r * 0.35} ${x - r * 0.9} ${y - r * 0.12} L ${x - r * 0.9} ${y + r * 0.32} Q ${x - r * 2} ${y + r * 0.2} ${x - r * 3.1} ${y + r * 0.6} Z`} fill="#5a3a24" stroke="#1a1008" strokeWidth={1.5} />
      <path d={`M ${x + r * 0.9} ${y - r * 0.12} Q ${x + r * 2} ${y - r * 0.4} ${x + r * 2.9} ${y - r * 0.05} L ${x + r * 2.9} ${y + r * 0.4} Q ${x + r * 2} ${y + r * 0.12} ${x + r * 0.9} ${y + r * 0.32} Z`} fill="#5a3a24" stroke="#1a1008" strokeWidth={1.5} />
      {[-2.2, -1.7].map((u) => <ellipse key={u} cx={x + r * u} cy={y + r * 0.12} rx={r * 0.08} ry={r * 0.05} fill="#1a1008" />)}
      <ellipse cx={x} cy={y + r * 0.1} rx={r * 1.12} ry={r * 0.62} fill="#9aa0a6" stroke="#2a2e32" strokeWidth={1.5} />
      <ellipse cx={x} cy={y} rx={r * 0.92} ry={r * 0.5} fill="#f2efe6" stroke="#2a2e32" strokeWidth={1.2} />
      {[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return <ellipse key={i} cx={x + Math.sin(a) * r * 0.75} cy={y - Math.cos(a) * r * 0.4} rx={r * 0.06} ry={r * 0.04} fill="#2a2e32" />; })}
      <path d={`M ${x} ${y} L ${x} ${y - r * 0.38}`} stroke="#1a1a1a" strokeWidth={Math.max(1, r * 0.08)} strokeLinecap="round" />
      <path d={`M ${x} ${y} L ${x + r * 0.5} ${y}`} stroke="#1a1a1a" strokeWidth={Math.max(1, r * 0.11)} strokeLinecap="round" />
      <path d={`M ${x - r * 0.6} ${y - r * 0.28} L ${x - r * 0.1} ${y + r * 0.05} L ${x + r * 0.2} ${y - r * 0.1} M ${x - r * 0.1} ${y + r * 0.05} L ${x + r * 0.05} ${y + r * 0.36}`} stroke="#ffffff" strokeWidth={Math.max(0.8, r * 0.05)} opacity={0.85} fill="none" />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.2} rx={r * 0.25} ry={r * 0.1} fill="#ffffff" opacity={0.35} />
    </g>
  );
};

/** B19 (GENEL): katlanmış kıyafet yığını (Mert'in: lacivert tişört kotun üstünde, bir çift beyaz spor ayakkabı); yerel cm, taban ortası */
const KiyafetSVG: React.FC = () => (
  <g>
    <rect x={-15} y={-7} width={30} height={7} rx={1.6} fill="#3a4a66" stroke="#18161a" strokeWidth={0.9} />
    <path d="M -15 -3.6 L 15 -3.6" stroke="#2c3a52" strokeWidth={0.6} />
    <rect x={-13} y={-13.5} width={26} height={6.8} rx={1.6} fill="#1f2a3c" stroke="#18161a" strokeWidth={0.9} />
    <path d="M -4 -13.5 Q 0 -10.6 4 -13.5" stroke="#161e2c" strokeWidth={1} fill="none" />
    <path d="M -11 -13.6 Q -9 -18.6 -3 -17.8 L 0 -13.6 Z M 11 -13.6 Q 9 -18.6 3 -17.8 L 0 -13.6 Z" fill="#ececec" stroke="#18161a" strokeWidth={0.8} strokeLinejoin="round" />
  </g>
);
/** B19 (GENEL): uçan/düşen eşya: p.ucan [{tur: "kulah"|"maske"|"kiyafet", yol: [[t, X, Y, Z, dönüş°]], bit?}] (yol başlamadan çizilmez;
 *  son anahtardan sonra orada kalır, ör. yerde yatan külah). Ölçek dünyadan (cm). */
export const ucanDugumler = (p: Prm, tg: number): { n: React.ReactNode; X: number; Z: number; Y: number }[] => {
  const L = (p.ucan ?? []) as { tur: string; yol: number[][]; bit?: number }[];
  const out: { n: React.ReactNode; X: number; Z: number; Y: number }[] = [];
  L.forEach((u, i) => {
    if (!u.yol?.length || tg < u.yol[0][0] || tg >= (u.bit ?? 1e9)) return;
    const [X, Y, Z, rot] = kfS(u.yol, tg, [0, 0, 0, 0]);
    if (yanD(X, Z, Y) < 0.3) return;
    const [x, y] = yanP(X, Y, Z);
    const s = pxm(X, Y, Z) / 100;
    out.push({ X, Z, Y, n: (
      <svg key={`ucan${i}`} viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none" }}>
        <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot.toFixed(1)})`}>{u.tur === "maske" ? <MaskeSVG /> : u.tur === "kiyafet" ? <KiyafetSVG /> : <KulahSVG />}</g>
      </svg>) });
  });
  return out;
};
