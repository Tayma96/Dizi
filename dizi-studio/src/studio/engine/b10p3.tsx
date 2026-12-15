/* =====================================================================================
 * 7/24 B10 P3: bahçe cücelerinin dünya katmanı (yan dünyası, market724yan) — cesedi depoya taşırlar.
 *  cuceler: [{ v: renk, w: [[t, X, Z, kafa, kol(0 yan,1 yukarı,2 sus,3 uzan), hız, eğil]] }]
 *  Depo içindeyken (Z > 1.92) kapı boşluğuna kırpılır (yaratıkla aynı).
 *  suruklemeIz: [[t0, t1]] cesedin bıraktığı koyu iz (yerden depo kapısına); yerSaat: [[t, X, Z, görünür]]
 * ===================================================================================== */
import React from "react";
import { Cuce, type CuceKol } from "./cuce724";
import { Lider2D, type LiderKol, KulahSVG, MaskeSVG } from "./cuce2d";
import { YAN_DEPO, yanD, yanKanatEkran, yanKapiBosluk, yanP } from "../sets/market724yan";
import { URUN_BOY, Urun } from "./urun2d";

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
const hs = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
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
              <Lider2D t={tg} govde={govde} adim={adim} egil={egil} cene={cene} agiz={agiz} tekme={tekme} kol={kip} kolR={kolR} kolL={kolL} esya={esya} cek={cek0 ?? 1} sapka={bas<number>(q.sapka, 1) > 0.5} palto={q.palto ? kfS(q.palto, tg, [0])[0] : 0} paltoUzun={q.paltoUzun ?? 0} maske={q.maske ? kfS(q.maske, tg, [0])[0] : 0} paltoTur={q.paltoTur ?? "trenc"} ates={q.ates ? kfS(q.ates, tg, [0])[0] : 0} />
            </g>
            </g>
          </svg>
        ),
      });
      return;
    }
    const [X, Z, kafa, kolF, hiz, egil, hav0, don0] = kfS(c.w, tg, [0, 0, 0, 0, 0, 0, 0, 0]);   // B19: 8. değer dönüş° (fırlatılma)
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
          <g mask={Z > 1.92 ? `url(#dm_c${i})` : undefined}><g transform={`translate(${x} ${y}) scale(${s * (c.yon ? kfS(c.yon, tg, [1])[0] : 1)} ${s}) rotate(${(don0 ?? 0).toFixed(1)} 0 -150)`}>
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
/** B19 (GENEL): yıkım parçaları (cm, merkez 0,0): sıva/beton parçası, tavan plakası (60 cm), cam kırığı */
const MolozSVG: React.FC<{ k: number }> = ({ k }) => {
  const n = 7, pts: string[] = [];
  for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2, r = 9 + 7 * hs(k * 11 + j); pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.8).toFixed(1)}`); }
  return <g><polygon points={pts.join(" ")} fill="#b9b4aa" stroke="#4a4640" strokeWidth={1.2} strokeLinejoin="round" /><polygon points={pts.slice(0, 4).join(" ") + " 0,0"} fill="#8d877c" opacity={0.6} /></g>;
};
const TavanSVG: React.FC = () => (
  <g><rect x={-30} y={-30} width={60} height={60} fill="#e4e2dc" stroke="#7a7870" strokeWidth={1.4} />
    {[-18, -6, 6, 18].map((x) => [-18, -6, 6, 18].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={1.1} fill="#a8a59c" />))}
    <path d="M -30 30 L 30 30 L 30 -30" fill="none" stroke="#9a978e" strokeWidth={2.2} /></g>
);
const CamSVG: React.FC<{ k: number }> = ({ k }) => (
  <polygon points={`0,-${10 + 6 * hs(k)} ${6 + 4 * hs(k + 1)},${4} -${5 + 3 * hs(k + 2)},${7}`} fill="#cfe6f2" fillOpacity={0.55} stroke="#f4fbff" strokeWidth={0.8} />
);
/** B19 (GENEL): uçan/düşen eşya: p.ucan [{tur: "kulah"|"maske"|"kiyafet"|URUN_BOY ürünü (v: çeşit), yol: [[t, X, Y, Z, dönüş°]], bit?}] (yol başlamadan çizilmez;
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
        <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot.toFixed(1)})`}>{u.tur === "moloz" ? <MolozSVG k={i} /> : u.tur === "tavan" ? <TavanSVG /> : u.tur === "cam" ? <CamSVG k={i} /> : u.tur in URUN_BOY ? <Urun tur={u.tur} v={(u as Prm).v ?? 0} x={0} y={0} s={1} /> : u.tur === "maske" ? <MaskeSVG /> : u.tur === "kiyafet" ? <KiyafetSVG /> : <KulahSVG />}</g>
      </svg>) });
  });
  return out;
};


/** B19 (GENEL): depodaki görünmeyen dev varlık. p.canavar = {
 *   catlak: [[t, 0..1]]  depo duvarında kapı kasasından yayılan çatlaklar (büyüme),
 *   parmak: [[t, 0..1]]  kapı kasasını içeriden kavrayan dev, kapkara parmaklar (sol pervaz 4 + üst kasa 3; 0 = görünmez, 1 = tam kavramış),
 *   goz:    [[t, 0..1]]  karanlık boşluğun derininde iki soluk göz parıltısı (0 = kapalı) }.
 *  Varlığın kendisi hiç gösterilmez: yalnız eli, gözü ve duvara verdiği hasar (korku = görünmeyen). */
export const DepoCanavar: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const cv = p.canavar as Prm | undefined;
  if (!cv) return null;
  const { WZ, DX1, DX2, DH } = YAN_DEPO;
  const v = (k: string) => (cv[k] ? kfS(cv[k], tg, [0])[0] : 0);
  const cat = v("catlak"), par = v("parmak"), goz = v("goz"), yik = v("yik");
  // yık: duvar kapının çevresinden dışa doğru yırtılır (delik kenarları: sol/sağ/üst kaç m açıldı)
  const hL = DX1 - 0.95 * yik, hR = DX2 + 0.75 * yik, hT = Math.min(2.98, DH + 0.85 * yik);
  const ZW = WZ - 0.004;
  const P = (X: number, Y: number, Z = ZW) => yanP(X, Y, Z);
  const out: React.ReactNode[] = [];
  // çatlaklar: kasanın köşelerinden dışa, dallanan kırık çizgiler (deterministik)
  if (cat > 0.005) {
    const tohum: [number, number, number][] = [[DX1, DH, 2.3], [DX2, DH, 0.8], [DX1, 1.3, 3.0], [DX1, 0.5, 3.4], [(DX1 + DX2) / 2, DH, 1.6], [DX2, 1.5, 0.1]];
    tohum.forEach(([x0, y0, a0], k) => {
      const dal = (x: number, y: number, a: number, uz: number, sev: number, id: number) => {
        const n = 7;
        const seg = (uz * Math.min(1, cat * 1.15)) / n;
        let pts = [P(x, y)];
        let cx = x, cy = y, ca = a;
        for (let j = 0; j < n; j++) {
          ca += (hs(id * 13 + j) - 0.5) * 0.9;
          cx += Math.cos(ca) * seg; cy += Math.sin(ca) * seg;
          if (cy > 2.95 || cy < 0.02 || cx < -0.4 || cx > 3.6) break;
          pts.push(P(cx, cy));
          if (sev < 2 && j === 3 && hs(id * 7 + j) > 0.35) dal(cx, cy, ca + (hs(id + j) > 0.5 ? 0.8 : -0.8), uz * 0.45, sev + 1, id * 3 + j + 1);
        }
        const d = pts.map(([px, py], j) => `${j ? "L" : "M"} ${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
        const w = (3.2 - sev) * 1.9;
        out.push(<path key={`ck${id}`} d={d} fill="none" stroke="#f4f2ee" strokeOpacity={0.45} strokeWidth={w * 0.7} transform="translate(1.4 1.6)" strokeLinejoin="round" />);
        out.push(<path key={`c${id}`} d={d} fill="none" stroke="#141216" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />);
        pts = [];
      };
      dal(x0, y0, a0 + (k % 2 ? 0.25 : -0.25), 1.25 + 0.5 * hs(k), 0, k + 1);
    });
    // kasadan dökülen sıva tozu (çatlak büyürken)
  }
  // B19 (GENEL) damar: p.canavar.damar 0..1 — delikten zemine, duvara, tavana yayılan kara, dallanan, nabız atan damarlar
  // (dünya yüzeylerinde; yayılma sırasında kökler gecikmeli başlar; kalınlık m cinsinden, perspektifle incelir)
  const dam = v("damar");
  if (dam > 0.005) {
    type Yz = "zemin" | "duvar" | "tavan";
    const W3 = (yz: Yz, a: number, b: number): [number, number, number] => (yz === "zemin" ? [a, 0.004, b] : yz === "tavan" ? [a, 2.975, b] : [a, b, ZW - 0.002]);
    const icinde = (yz: Yz, a: number, b: number) => (yz === "duvar" ? a > -2.6 && a < 4.6 && b > 0.01 && b < 2.97 : a > -2.6 && a < 6.6 && b > -3.3 && b < WZ);
    const seg: React.ReactNode[] = [], parl: React.ReactNode[] = [];
    const dal = (yz: Yz, a0: number, b0: number, ang0: number, uz: number, sev: number, id: number, gec: number) => {
      const n = 14;
      const ilerle = Math.max(0, Math.min(1, (dam - gec) / Math.max(0.05, 1 - gec)));
      const m = Math.floor(n * ilerle + 1e-6);
      let a = a0, b = b0, ang = ang0;
      for (let j = 0; j < m; j++) {
        ang += (hs(id * 17 + j) - 0.5) * 0.7;
        const a1 = a + Math.cos(ang) * (uz / n), b1 = b + Math.sin(ang) * (uz / n);
        if (!icinde(yz, a1, b1)) break;
        const [X0, Y0, Z0] = W3(yz, a, b), [X1, Y1, Z1] = W3(yz, a1, b1);
        if (yanD(X0, Z0, Y0) > 0.3 && yanD(X1, Z1, Y1) > 0.3) {
          const [x0, y0] = yanP(X0, Y0, Z0), [x1, y1] = yanP(X1, Y1, Z1);
          const wm = (0.11 - 0.035 * sev) * (1 - 0.75 * (j / n)) * (0.92 + 0.12 * Math.sin(tg * 7 - j * 0.8 + id));
          const w = Math.max(1.2, pxm(X0, Y0, Z0) * wm);
          seg.push(<line key={`d${id}_${j}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#0a080c" strokeWidth={w} strokeLinecap="round" />);
          if (sev === 0) parl.push(<line key={`dp${id}_${j}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#4a3a58" strokeOpacity={0.35 + 0.25 * Math.sin(tg * 5 - j * 0.9)} strokeWidth={w * 0.22} strokeLinecap="round" />);
        }
        if (sev < 2 && (j === 4 || j === 9) && hs(id * 5 + j) > 0.3) dal(yz, a1, b1, ang + (hs(id + j * 3) > 0.5 ? 0.9 : -0.9), uz * 0.5, sev + 1, id * 4 + j + 1, Math.min(0.95, gec + (j / n) * 0.5));
        a = a1; b = b1;
      }
    };
    const xm = (DX1 + DX2) / 2;
    for (let k = 0; k < 9; k++) dal("zemin", xm + (k - 4) * 0.22, WZ - 0.03, -Math.PI / 2 + (k - 4) * 0.28, 7.5, 0, 100 + k, 0.12 * hs(k + 3));
    for (let k = 0; k < 6; k++) dal("duvar", k < 3 ? hL : hR, 0.4 + k % 3 * 0.8, k < 3 ? Math.PI + (k - 1) * 0.35 : (k - 4) * 0.35, 4.2, 0, 200 + k, 0.1 + 0.1 * hs(k + 9));
    for (let k = 0; k < 6; k++) dal("tavan", xm + (k - 2.5) * 0.35, WZ - 0.03, -Math.PI / 2 + (k - 2.5) * 0.3, 7.0, 0, 300 + k, 0.25 + 0.1 * hs(k + 21));
    out.push(<g key="damar">{seg}{parl}</g>);
  }
  if (yik > 0.005) {
    // pürüzlü delik (kapkara) + kırık kenarda açık renk sıva ve tuğla dişleri
    const kenar: [number, number][] = [];
    const N = 26;
    for (let j = 0; j <= N; j++) {          // sol kenar aşağıdan yukarı, üst kenar soldan sağa, sağ kenar yukarıdan aşağı
      const u = j / N;
      let X: number, Y: number;
      if (u < 0.34) { const w = u / 0.34; X = hL + (hs(j) - 0.5) * 0.16 * yik; Y = 0.0 + w * hT; }
      else if (u < 0.67) { const w = (u - 0.34) / 0.33; X = hL + w * (hR - hL); Y = hT - hs(j + 40) * 0.18 * yik; }
      else { const w = (u - 0.67) / 0.33; X = hR + (hs(j + 80) - 0.5) * 0.16 * yik; Y = hT * (1 - w); }
      kenar.push([X, Y]);
    }
    const d = kenar.map(([X, Y], j) => { const [a, b] = P(X, Y); return `${j ? "L" : "M"} ${a.toFixed(1)} ${b.toFixed(1)}`; }).join(" ") + " Z";
    out.push(<path key="yk2" d={d} fill="#c9c3b8" transform="translate(-7 -5)" />);
    out.push(<path key="yk" d={d} fill="#030306" stroke="#5c574e" strokeWidth={3} strokeLinejoin="round" />);
  }
  // parmaklar: kasanın kenarından duvar yüzüne kıvrılır (dünya düzleminde, eklemli, sivrilen)
  if (par > 0.005) {
    const parmak = (bx: number, by: number, ux: number, uy: number, L: number, w: number, id: number) => {
      const n = 6, sol: [number, number][] = [], sag: [number, number][] = [];
      const Lk = L * par;
      let cx = bx, cy = by, ax = ux, ay = uy;
      const cen: [number, number][] = [[cx, cy]];
      for (let j = 1; j <= n; j++) {
        const bk = (j === 2 || j === 4 ? 0.42 : 0.04) * par;           // boğumlarda kıvrılma (eklem)
        const ca = Math.atan2(ay, ax) + bk * (id % 2 ? 1 : -1) * 0.6 - 0.12;
        ax = Math.cos(ca); ay = Math.sin(ca);
        cx += ax * (Lk / n); cy += ay * (Lk / n);
        cen.push([cx, cy]);
      }
      cen.forEach(([x, y], j) => {
        const nx = -(j < n ? cen[j + 1][1] - y : y - cen[j - 1][1]), ny = j < n ? cen[j + 1][0] - x : x - cen[j - 1][0];
        const nl = Math.hypot(nx, ny) || 1;
        const ww = (w / 2) * (1 - 0.35 * (j / n) ** 2) * (j === 2 || j === 4 ? 1.14 : 1);
        sol.push(P(x + (nx / nl) * ww, y + (ny / nl) * ww));
        sag.push(P(x - (nx / nl) * ww, y - (ny / nl) * ww));
      });
      const uc = P(cen[n][0] + ax * w * 0.35, cen[n][1] + ay * w * 0.35);
      const d = `M ${sol.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L ")} Q ${uc[0].toFixed(1)} ${uc[1].toFixed(1)} ${sag[n][0].toFixed(1)} ${sag[n][1].toFixed(1)} L ${sag.slice(0, n).reverse().map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L ")} Z`;
      out.push(<path key={`pg${id}`} d={d} fill="#000" opacity={0.35} transform="translate(5 7)" />);
      out.push(<path key={`p${id}`} d={d} fill="#0a090c" stroke="#3d414c" strokeWidth={1.6} strokeOpacity={0.7} strokeLinejoin="round" />);
      [2, 4].forEach((j) => { const [a, b] = P(cen[j][0], cen[j][1]); out.push(<circle key={`pk${id}${j}`} cx={a} cy={b} r={2.2} fill="#2a2c33" opacity={0.6} />); });
      const [tx, ty] = P(cen[n][0] - ax * w * 0.1, cen[n][1] - ay * w * 0.1);
      out.push(<ellipse key={`pt${id}`} cx={tx} cy={ty} rx={4.5} ry={3} fill="#2e2a2a" opacity={0.85} />);
    };
    // sol pervaz: 4 parmak sola doğru duvara yayılır; üst kasa: 3 parmak yukarı
    [1.08, 1.34, 1.58, 1.8].forEach((y, k) => parmak(hL + 0.02, y * (0.7 + 0.3 * (1 - yik)) + yik * 0.6, -1, 0.1 - 0.06 * k, 0.4 + 0.07 * (k === 1 || k === 2 ? 1 : 0), 0.2, k + 1));
    [1.2, 1.46, 1.72].forEach((x, k) => parmak(x + (k - 1) * 0.45 * yik, hT - 0.02, 0.08 * (k - 1), 1, 0.36 + 0.05 * (k === 1 ? 1 : 0), 0.21, k + 11));
  }
  // gözler: boşluğun derininde (Z 2.9), iki soluk nokta; kırpma = dikey ölçek
  if (goz > 0.01) {
    const gy = 1.72 + 0.7 * yik, ga_ = 0.14 + 0.2 * yik, gzZ = 2.9 - 0.5 * yik;      // delik büyüdükçe gözler yukarı, açılır, yaklaşır
    const [ga, gb] = yanP((DX1 + DX2) / 2 - ga_, gy, gzZ), [gc, gd] = yanP((DX1 + DX2) / 2 + ga_, gy, gzZ);
    const r = Math.max(3, pxm((DX1 + DX2) / 2, gy, gzZ) * (0.05 + 0.05 * yik));
    [[ga, gb], [gc, gd]].forEach(([a, b], k) => {
      out.push(<ellipse key={`gh${k}`} cx={a} cy={b} rx={r * 3.2} ry={r * 2.2 * goz} fill="#d8d0a0" opacity={0.12 * goz} />);
      out.push(<ellipse key={`g${k}`} cx={a} cy={b} rx={r} ry={r * 0.62 * goz} fill="#f2ecc8" opacity={0.9} />);
    });
  }
  return <g>{out}</g>;
};


/** B19 (GENEL): deliğin karanlığından uzanan dev el + kol. p.canavar.el = [[t, X, Y, Z, boy_m, yumruk 0..1]]
 *  (X,Y,Z: avuç merkezi, boy: avuç genişliği m). Kol, avuçtan depo boşluğunun ortasına (Z 2.2) kalınlaşarak gider. Ön katmanda çizilir. */
export const DevEl: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const k = (p.canavar as Prm | undefined)?.el as number[][] | undefined;
  if (!k?.length || tg < k[0][0]) return null;
  const [X, Y, Z, boy, yum] = kfS(k, tg, [0, 0, 0, 0, 0]);
  if (boy < 0.01 || yanD(X, Z, Y) < 0.3) return null;
  const { DX1, DX2 } = YAN_DEPO;
  const [hx, hy] = yanP(X, Y, Z);
  const s = (pxm(X, Y, Z) * boy) / 100;                  // 100 birim = avuç genişliği
  const [kx, ky] = yanP((DX1 + DX2) / 2, Y + 0.6, 2.3);
  const kw = s * 70, kw2 = Math.max(kw * 1.8, pxm((DX1 + DX2) / 2, Y + 0.6, 2.3) * boy * 1.1);
  const ang = Math.atan2(ky - hy, kx - hx), nx = -Math.sin(ang), ny = Math.cos(ang);
  const kol = `M ${hx + nx * kw / 2} ${hy + ny * kw / 2} L ${kx + nx * kw2 / 2} ${ky + ny * kw2 / 2} L ${kx - nx * kw2 / 2} ${ky - ny * kw2 / 2} L ${hx - nx * kw / 2} ${hy - ny * kw / 2} Z`;
  const rot = (ang * 180) / Math.PI + 90;                 // parmaklar koldan uzağa bakar
  const par = [-36, -12, 12, 36].map((x, i) => {
    const L = (i === 1 || i === 2 ? 62 : 52) * (1 - 0.55 * yum);
    const bk = 18 * yum;
    return <path key={i} d={`M ${x - 9} -20 Q ${x - 10 + (x * 0.15)} ${-20 - L * 0.6} ${x + x * 0.12} ${-20 - L} Q ${x + 12 + x * 0.12} ${-20 - L + 6 + bk} ${x + 10} ${-20 - L * 0.4} L ${x + 9} -20 Z`} fill="#09080b" stroke="#3a3e48" strokeWidth={1.4 / Math.max(0.2, s)} />;
  });
  return (
    <g>
      <path d={kol} fill="#07060a" />
      <g transform={`translate(${hx} ${hy}) rotate(${rot.toFixed(1)}) scale(${s})`}>
        <ellipse cx={0} cy={0} rx={50} ry={40} fill="#09080b" stroke="#3a3e48" strokeWidth={1.4 / Math.max(0.2, s)} />
        {par}
        <path d={`M -48 6 Q -78 -4 -86 -34 Q -76 -38 -66 -22 Q -56 -8 -40 -6 Z`} fill="#09080b" stroke="#3a3e48" strokeWidth={1.4 / Math.max(0.2, s)} />
      </g>
    </g>
  );
};


/** B19 (GENEL): her yerde açılan gözler (ışık katmanının ÜSTÜNDE, karanlıkta parlar).
 *  p.canavar.gozler = [[t0, X, Y, Z, r_m, yuzey]] yuzey 0 = duvar/dik (yatay göz), 1 = tavan/zemin (perspektifle basık).
 *  Göz t0'da 0,35 sn'de açılır; kendi ritminde kırpar; p.canavar.gozKapa [[t,v]] 1 = hepsi birden kapanır. Dikey yarık göz bebeği. */
export const CanavarGozler: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const cv = p.canavar as Prm | undefined;
  const g = cv?.gozler as number[][] | undefined;
  if (!g?.length) return null;
  const kapa = cv?.gozKapa ? kfS(cv.gozKapa, tg, [0])[0] : 0;
  const out: React.ReactNode[] = [];
  g.forEach(([t0, X, Y, Z, r, yz], i) => {
    if (tg < t0 || yanD(X, Z, Y) < 0.3) return;
    let ac = Math.min(1, (tg - t0) / 0.35);
    ac = ac * ac * (3 - 2 * ac);
    const per = 2.6 + 2.2 * hs(i * 7 + 1), ph = (tg - t0 + hs(i * 3) * per) % per;
    if (ph < 0.14) ac *= Math.abs(ph - 0.07) / 0.07;                    // kırpma
    ac *= 1 - kapa;
    if (ac < 0.02) return;
    const [x, y] = yanP(X, Y, Z);
    const R = Math.max(2.5, pxm(X, Y, Z) * r);
    const ry = R * (yz ? 0.45 : 0.62) * ac;
    out.push(<ellipse key={`h${i}`} cx={x} cy={y} rx={R * 2.6} ry={R * 1.6 * ac + 1} fill="#e8e0b0" opacity={0.1 * ac} />);
    out.push(<ellipse key={`g${i}`} cx={x} cy={y} rx={R} ry={ry} fill="#efe8c2" opacity={0.92} />);
    out.push(<ellipse key={`b${i}`} cx={x + R * 0.08 * Math.sin(tg * 0.7 + i)} cy={y} rx={R * 0.16} ry={Math.max(0.5, ry * 0.9)} fill="#0b0a08" />);
  });
  return <g>{out}</g>;
};
