/* =====================================================================================
 * 2.5D baş ve gövde (her açıdan görünüş): rig'in 400x1000 birim koordinatında çizilir.
 *
 *   aci (derece): 0 = önden (rig ile birebir), 180 = arkadan, -90 = profil (burun kadraj soluna),
 *   +90 = profil (burun kadraj sağına). Sürekli değer verilebilir (ör. 180 → 350 dönüş).
 *
 *   Yöntem (silindir/elipsoit izdüşümü): kafa, yüksekliğe (y) göre yarı genişliği a(y), yarı derinliği c(y)
 *   ve merkez kayması z0(y) olan yatay elips halkalardan oluşur. Yüzeydeki her öğenin bir boylamı (λ) vardır:
 *     x = a·sinλ, z = z0 + c·cosλ  →  ekran X = x·cosφ + z·sinφ,  görünürlük: dönmüş normalin z'si > 0.
 *   Yüz öğeleri (göz, kaş, ağız, yanak, sivilce) rig'in kendi bileşenleriyle çizilir; genişlikleri
 *   bakış açısına göre daralır (önden 1). Saç: silüet saç rengiyle dolar, üstüne saç çizgisinin altında
 *   kalan ten bölgesi çizilir. At kuyruğu 3B bir eğri olarak sarkar ve yaylanır.
 * ===================================================================================== */
import React from "react";
import { Brow, EMOTION_FACE, Eye, Mouth, OUT } from "./face";
import type { Emotion, Look, Viseme } from "./types";

const D2R = Math.PI / 180;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const norm180 = (l: number) => ((((l + 180) % 360) + 360) % 360) - 180;

/* ---------------- kafa geometrisi (rig önden yüz yolu ile uyumlu) ---------------- */
// kd2 (opt-in): erkek çene/saç ayarı; Bas25D her çizimde ayarlar (eşzamanlı render)
let ERKEK = 0;
let KILO = 0, HACIM = 0, SEYREK = 0; // kd2 ekleri: geniş yüz, kıvırcık hacim, seyrek ön saç
const TOP = 86, CHIN = 312, CX = 200;
const ringA = (y: number) => ringA0(y) * (1 + 0.07 * KILO);
const ringA0 = (y: number) => {
  if (y < 150) return 86 * Math.sqrt(Math.max(0, 1 - ((150 - y) / 64) ** 2));
  if (y <= 240) return 86;
  const t = (y - 240) / 72;
  const kiz = 86 * Math.max(0, 1 - t ** 2) ** 0.9;
  if (!ERKEK) return kiz;
  const erk = 88 * Math.sqrt(Math.max(0, 1 - t ** 5)) * (1 - 0.34 * t ** 2);
  return kiz + (erk - kiz) * ERKEK;
};
const ringC = (y: number) => ringC0(y) * (1 + 0.05 * KILO);
const ringC0 = (y: number) => (y < 150 ? 100 * Math.sqrt(Math.max(0, 1 - ((150 - y) / 64) ** 2)) : y <= 240 ? 100 : 100 * Math.max(0, 1 - ((y - 240) / 72) ** 2) ** 0.6);
const ringZ = (y: number) => (y <= 240 ? -12 : -12 + 34 * ((y - 240) / 72));
// saç hacmi (dış halka): tepede y=78'e kadar çıkar
const hairA = (y: number) => HACIM * 15 * (y < 150 ? Math.sqrt(Math.max(0, 1 - ((150 - y) / 80) ** 2)) : 1) + (y < 150 ? (93 - 4 * ERKEK) * Math.sqrt(Math.max(0, 1 - ((150 - y) / 72) ** 2)) : ringA(y) + 7 - 4 * ERKEK);
const hairC = (y: number) => HACIM * 15 * (y < 150 ? Math.sqrt(Math.max(0, 1 - ((150 - y) / 80) ** 2)) : 1) + (y < 150 ? (109 - 4 * ERKEK) * Math.sqrt(Math.max(0, 1 - ((150 - y) / 72) ** 2)) : ringC(y) + 9 - 5 * ERKEK);
/** saç çizgisi: önde alında 118, şakakta 190, arkada ensede 290 */
export const hairlineY = (lam: number) => {
  const u = Math.abs(norm180(lam));
  if (u <= 90) return 118 + 72 * (u / 90) ** 1.6 - 6 * ERKEK * Math.sin((u / 90) * Math.PI) ** 2 - 16 * SEYREK * Math.max(0, 1 - u / 70) - 12 * HACIM * Math.max(0, 1 - u / 90);
  const kiz = 200 + 118 * ((u - 90) / 90) ** 0.35;
  return kiz + (186 + 76 * ((u - 90) / 90) ** 0.3 - kiz) * ERKEK; // erkek: kulak üstünden enseye kısa kesim
};

type P = { X: number; Z: number; nz: number };
/** halka (A, C, Z0) üstünde λ boylamlı noktanın izdüşümü */
const proj = (lam: number, A: number, C: number, Z0: number, phi: number, out = 0): P => {
  const l = lam * D2R, f = phi * D2R;
  const x = (A + out) * Math.sin(l), z = Z0 + (C + out) * Math.cos(l);
  let nx = Math.sin(l) / Math.max(1, A), nzh = Math.cos(l) / Math.max(1, C);
  const n = Math.hypot(nx, nzh) || 1;
  nx /= n; nzh /= n;
  return { X: x * Math.cos(f) + z * Math.sin(f), Z: -x * Math.sin(f) + z * Math.cos(f), nz: -nx * Math.sin(f) + nzh * Math.cos(f) };
};
/** halkanın sağ/sol kenar (silüet) noktası */
const limb = (A: number, C: number, Z0: number, phi: number, side: 1 | -1) => {
  const f = phi * D2R;
  const R = Math.hypot(A * Math.cos(f), C * Math.sin(f));
  const lamR = Math.atan2(A * Math.cos(f), C * Math.sin(f)) / D2R; // X'i en büyük yapan boylam
  return { X: Z0 * Math.sin(f) + side * R, lam: side === 1 ? lamR : lamR + 180 };
};
const surfP = (lam: number, y: number, phi: number, out = 0) => proj(lam, ringA(y), ringC(y), ringZ(y), phi, out);

const pts = (a: [number, number][]) => a.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

export type Bas25DProps = {
  look: Look;
  /** derece: 0 önden, 180 arkadan, -90 profil (burun sola) */
  aci: number;
  emotion?: Emotion;
  /** bakış: -1..1 (göze göre); verilmezse düz ileri */
  lookX?: number;
  lookY?: number;
  /** göz kapanması 0..1 */
  kapali?: number;
  pale?: number;
  viseme?: Viseme | null;
  /** saç dağınıklığı 0..1 (kopmuş teller) */
  dagin?: number;
  /** at kuyruğu: yanal sallanma (birim) ve ileri/geri savrulma (derece, + yüzün yönüne) */
  kuyrukSal?: number;
  kuyrukIleri?: number;
  /** ışık: 0..1 yüzün aldığı sıcak-beyaz (dükkân) ışığı; kalan kısmı soğuk mavi */
  isik?: number;
  /** saç konturunda mavi kenar ışığı 0..1 */
  kenar?: number;
  uid: string;
  /** "arka": yalnız başın arkasında kalan at kuyruğu (gövdeden ÖNCE çizilir); "on": boyun + baş (vars.) */
  katman?: "arka" | "on";
  /** 7/24 B5 (opt-in): şok gözü 0..1 (göz akı büyür, bebek küçülür) */
  sok?: number;
  /** kd2 (opt-in) 0..1: erkek yüz (geniş, köşeli çene; kalın düz kaş; allıksız; kısa yanlar + önde yukarı-yana taranmış tutamlar) */
  erkek?: number;
  /** kd2 (opt-in) ekler: saç tipi, gözlük, küpe, makyaj, nokta sakal, gıdı... */
  ek?: BasEk;
};
export type BasEk = {
  sac?: "perdeli" | "perma" | "yagli";
  gozluk?: string; zincir?: string;
  kupe?: { tip: "halka" | "inci"; renk: string };
  ruj?: string; far?: string;
  sakalNokta?: number; gidi?: number; kilo?: number; gozAlti?: boolean;
  toka?: string;
  /** kar maskesi: göz bandı ten rengi; ağız, burun, kaş, kulak gizli */
  maske?: string;
  /** motor kaskı: kabuk rengi, vizör (yüz görünür) */
  kask?: { renk: string; serit: string; vizorAcik?: number };
};

/** Her açıdan baş: boyun dahil (gövdeden önce değil, gövdeden SONRA çizilir). */
export const Bas25D: React.FC<Bas25DProps> = ({ look, aci, emotion = "notr", lookX = 0, lookY = 0, kapali = 0, pale = 0, viseme = null, dagin = 0, kuyrukSal = 0, kuyrukIleri = 0, isik = 1, kenar = 0, uid, katman = "on", sok = 0, erkek = 0, ek = {} }) => {
  ERKEK = erkek;
  KILO = ek.kilo ?? 0; HACIM = ek.sac === "perma" ? 1 : 0; SEYREK = ek.sac === "yagli" ? 1 : 0;
  const phi = aci;
  const f = phi * D2R;
  const face = EMOTION_FACE[emotion];
  const hairC1 = look.hair.color, hairS = look.hair.shade;
  const skin = look.skin;

  /* ---- silüet (saç hacmiyle) ---- */
  const R: [number, number][] = [], L: [number, number][] = [];
  for (let y = 78; y <= CHIN; y += 3) {
    for (const side of [1, -1] as const) {
      let X = -Infinity * side;
      let hasBase = false;
      if (y >= TOP) {
        const b = limb(ringA(y), ringC(y), ringZ(y), phi, side);
        X = b.X;
        hasBase = true;
        // saç bu yükseklikte kenarda mı? (geçiş yumuşak)
        const hy = hairlineY(b.lam);
        const k = smooth(hy + 8, hy - 8, y);
        if (k > 0) {
          const h = limb(hairA(y), hairC(y), ringZ(y), phi, side).X;
          X = X + (h - X) * k;
        }
      }
      if (!hasBase) X = limb(hairA(y), hairC(y), ringZ(y), phi, side).X;
      (side === 1 ? R : L).push([CX + X, y]);
    }
  }
  const silD = `${pts([...R, ...L.reverse()])} Z`;

  /* ---- ten bölgesi: görünen saç çizgisi + iki kenar ---- */
  const N = 120;
  const smp = new Array(N).fill(0).map((_, i) => {
    const lam = -180 + (360 * i) / N;
    const y = hairlineY(lam);
    const p = surfP(lam, y, phi);
    return { lam, y, X: CX + p.X, vis: p.nz > 0.0 };
  });
  let skinD = "", hairlineD = "";
  const visCount = smp.filter((s) => s.vis).length;
  if (visCount >= 2) {
    // dairesel ardışık görünen dizi
    let start = 0;
    for (let i = 0; i < N; i++) if (smp[i].vis && !smp[(i - 1 + N) % N].vis) { start = i; break; }
    const run: typeof smp = [];
    for (let k = 0; k < N; k++) { const s = smp[(start + k) % N]; if (!s.vis) break; run.push(s); }
    if (run.length >= 2) {
      if (run[0].X > run[run.length - 1].X) run.reverse();
      const top: [number, number][] = run.map((s) => [s.X, s.y]);
      const yR = run[run.length - 1].y, yL = run[0].y;
      const right: [number, number][] = [], left: [number, number][] = [];
      for (let y = yR; y <= CHIN; y += 4) right.push([CX + limb(ringA(y), ringC(y), ringZ(y), phi, 1).X, y]);
      for (let y = CHIN; y >= yL; y -= 4) left.push([CX + limb(ringA(y), ringC(y), ringZ(y), phi, -1).X, y]);
      skinD = `${pts([...top, ...right, [CX + limb(ringA(CHIN - 1), ringC(CHIN - 1), ringZ(CHIN - 1), phi, 1).X, CHIN], ...left])} Z`;
      hairlineD = pts(top);
    }
  }

  /* ---- yüz öğeleri ---- */
  const feat = (lam: number, y: number, out = 0) => {
    const p = surfP(lam, y, phi, out);
    const p0 = surfP(lam, y, 0, out);
    const sx = Math.max(0, Math.min(1.15, p.nz / Math.max(0.05, p0.nz)));
    return { X: CX + p.X, sx, a: smooth(0.04, 0.22, p.nz), nz: p.nz };
  };
  const LAM_EYE = 27.7, LAM_CHEEK = 37.2;
  const eyeL = feat(-LAM_EYE, 198), eyeR = feat(LAM_EYE, 198);
  const brL = feat(-LAM_EYE, 160), brR = feat(LAM_EYE, 160);
  const mouth = feat(0, 274);
  const chL = feat(-LAM_CHEEK, 238), chR = feat(LAM_CHEEK, 238);
  const eyeOpen = face.eyeOpen * (1 - kapali) * (1 - 0.12 * erkek);
  const blushAmt = (look.blush === false ? 0 : 1) * face.blush * (1 - pale) * (1 - erkek);
  const browColor = look.hair.color;
  // burun: önden rig çizgisi; yandan 3B çıkıntı
  const prof = smooth(0.22, 0.6, Math.abs(Math.sin(f)));
  const nB = surfP(0, 202, phi), nT = surfP(0, 238, phi, 21), nN = surfP(0, 249, phi, 5), nW = surfP(9, 243, phi, 6);
  const noseVis = surfP(0, 230, phi).nz > -0.15;
  const noseFront = surfP(0, 230, phi);
  // kulaklar
  const ear = (side: 1 | -1) => {
    const lam = 92 * side;
    const p = surfP(lam, 210, phi, 3);
    const l = lam * D2R;
    const nZ = -Math.sin(l) * Math.sin(f) + Math.cos(l) * Math.cos(f);
    return { X: CX + p.X, nZ, rx: 6 + 10 * clamp01(nZ + 0.2), behind: nZ < 0.12, vis: nZ > -0.45 };
  };
  const ears = [ear(1), ear(-1)];
  const EarG = ({ e }: { e: ReturnType<typeof ear> }) => (
    <g>
      <ellipse cx={e.X} cy={211} rx={e.rx} ry={22} fill={skin} stroke={OUT} strokeWidth={4} />
      {e.nZ > 0.3 ? <path d={`M ${e.X - e.rx * 0.35} 200 q ${e.rx * 0.5} 6 ${e.rx * 0.1} 22`} stroke={look.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
    </g>
  );

  /* ---- at kuyruğu (3B eğri) ---- */
  const tail = (() => {
    if (look.hair.style !== "ponytail") return null;
    const root = { lam: 180, y: 140 };
    const rp = proj(root.lam, hairA(root.y), hairC(root.y), ringZ(root.y), phi);
    const rVis = rp.nz > 0;
    const ileri = kuyrukIleri * D2R;
    const segs: [number, number][] = [];
    const widths: number[] = [];
    const M = 14;
    for (let i = 0; i <= M; i++) {
      const s = i / M;
      // kafa çerçevesinde: kökten geriye çıkar, aşağı sarkar; ucu hafif kadraj sağına (rig ile uyumlu)
      // kafa çerçevesi: x (önden kadraj sağı), y aşağı, z yüzün yönü. ileri > 0: kuyruk yüz yönüne savrulur
      const down = 250 * s ** 1.15;
      const back = 30 * Math.sin(Math.min(1, s * 1.6) * Math.PI * 0.5) - 8 * s;
      const y = root.y + down * Math.cos(ileri);
      const z = ringZ(root.y) - (hairC(root.y) - 6) - back + down * Math.sin(ileri);
      const x = 40 * s ** 1.6 + kuyrukSal * s ** 1.4;
      const X = x * Math.cos(f) + z * Math.sin(f);
      segs.push([CX + X, y]);
      widths.push(19 * (1 - s) ** 0.8 + 4 + 6 * Math.sin(s * Math.PI));
    }
    // kalın şerit poligonu (ekran normalleriyle)
    const lft: [number, number][] = [], rgt: [number, number][] = [];
    for (let i = 0; i <= M; i++) {
      const a = segs[Math.max(0, i - 1)], b = segs[Math.min(M, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const n = Math.hypot(tx, ty) || 1;
      tx /= n; ty /= n;
      lft.push([segs[i][0] - ty * widths[i], segs[i][1] + tx * widths[i]]);
      rgt.push([segs[i][0] + ty * widths[i], segs[i][1] - tx * widths[i]]);
    }
    const d = `${pts([...lft, ...rgt.reverse()])} Z`;
    const strand = pts(segs.slice(2, M - 1).map((p, i) => [p[0] + Math.sin(i) * 3, p[1]]));
    return { d, strand, root: { X: CX + rp.X, Y: root.y }, rVis, front: rVis };
  })();

  /* ---- saç çizgileri (alından kuyruk köküne yüzey üstünde) ---- */
  const strands: string[] = [];
  for (const l0 of [-62, -34, -8, 18, 44, 70, 118, 150, -118, -150]) {
    const seg: [number, number][] = [];
    let open = false;
    const target = 180 * Math.sign(l0 || 1);
    for (let i = 0; i <= 18; i++) {
      const s = i / 18;
      const lam = l0 + (target - l0) * s;
      const yStart = Math.abs(l0) > 90 ? hairlineY(l0) - 6 : hairlineY(l0) - 4;
      const y = yStart + (140 - yStart) * s - (Math.abs(l0) < 90 ? 46 : 8) * Math.sin(Math.PI * s);
      const yy = Math.max(84, y);
      const p = proj(lam, hairA(yy) - 3, hairC(yy) - 3, ringZ(yy), phi);
      if (p.nz > 0.08) {
        seg.push([CX + p.X, yy]);
        open = true;
      } else if (open) break;
    }
    if (seg.length > 2) strands.push(pts(seg));
  }

  /* ---- ışık ---- */
  const cool = (1 - isik) * 0.6;
  const shadeSide = Math.sin(f) >= 0 ? -1 : 1; // gölge, yüzün baktığı yönün tersindeki kenarda
  const clipId = `b25${uid}`;

  const TailG = tail ? (
    <g>
      <path d={tail.d} fill={hairC1} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      <path d={tail.strand} stroke={hairS} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  ) : null;

  if (katman === "arka") return tail && !tail.front ? TailG : null;
  const neckCx = CX - 10 * Math.sin(f);
  // ense/çene altı teni: saçın gölgesinde (arkadan bakışta "yüz" gibi okunmasın)
  const back = clamp01(-Math.cos(f));
  return (
    <g>
      <defs>
        <clipPath id={clipId}><path d={silD} /></clipPath>
      </defs>
      {/* boyun (başın arkasında) */}
      <path d={`M ${neckCx - 21} 280 L ${neckCx - 22} 338 Q ${neckCx} 348 ${neckCx + 22} 338 L ${neckCx + 21} 280 Z`} fill={skin} stroke={OUT} strokeWidth={4} />
      <path d={`M ${neckCx - 21} 282 L ${neckCx + 21} 282 L ${neckCx + 21} 300 Q ${neckCx} ${306} ${neckCx - 21} 300 Z`} fill="#3a2418" opacity={0.18 + 0.2 * back} />
      {ears.map((e, i) => (e.vis && e.behind ? <EarG key={i} e={e} /> : null))}
      {ek.gidi ? (() => {
        const a = feat(-38, 296), b = feat(38, 296), m = feat(0, 300);
        return m.nz > -0.3 ? <path d={`M ${a.X} 292 Q ${m.X} ${318 + 16 * ek.gidi} ${b.X} 292 Z`} fill={skin} stroke={OUT} strokeWidth={4} strokeLinejoin="round" /> : null;
      })() : null}
      {/* silüet: saç rengi */}
      <path d={silD} fill={hairC1} />
      <g clipPath={`url(#${clipId})`}>
        {skinD ? <path d={skinD} fill={skin} /> : null}
        {skinD ? <path d={skinD} fill="#c9d6e0" opacity={pale * 0.45} /> : null}
        {/* soğuk ışık (kapıdan gelen şafak) ve kenar gölgesi */}
        {skinD ? <path d={skinD} fill="#4a6a9a" opacity={0.22 * cool} /> : null}
        {skinD ? <path d={skinD} fill="#2a1a14" opacity={0.22 * back * back} /> : null}
        <rect x={CX + shadeSide * 40 - (shadeSide < 0 ? 140 : 0)} y={60} width={140} height={280} fill="#000" opacity={0.07} />
        {/* saç akışı */}
        {strands.map((d, i) => <path key={i} d={d} stroke={hairS} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75 - 0.5 * erkek} />)}
        {/* kd2 erkek: kısa kesimin yumuşak geçişi (saç çizgisi sert kesik gibi durmasın) */}
        {erkek > 0 && hairlineD ? (
          <g opacity={erkek}>
            <path d={hairlineD} stroke={hairC1} strokeWidth={16} fill="none" strokeLinejoin="round" opacity={0.18} />
            <path d={hairlineD} stroke={hairC1} strokeWidth={8} fill="none" strokeLinejoin="round" opacity={0.3} />
          </g>
        ) : null}
        {hairlineD ? <path d={hairlineD} stroke={OUT} strokeWidth={3.2} fill="none" strokeLinejoin="round" opacity={0.9 - 0.55 * erkek} /> : null}
        {/* yüz öğeleri */}
        <g opacity={chL.a * blushAmt}><ellipse cx={chL.X} cy={238} rx={19 * chL.sx} ry={10} fill="#ef8f8a" /></g>
        <g opacity={chR.a * blushAmt}><ellipse cx={chR.X} cy={238} rx={19 * chR.sx} ry={10} fill="#ef8f8a" /></g>
        {look.sivilce ? (() => {
          const s = feat(37.6, 240);
          return s.a > 0 ? (
            <g opacity={s.a}>
              <ellipse cx={s.X} cy={240} rx={17 * s.sx} ry={14} fill="#e8706a" opacity={0.45} />
              <ellipse cx={s.X} cy={240} rx={9 * s.sx} ry={9} fill="#d8524a" stroke="#9a2e28" strokeWidth={1.5} />
              <ellipse cx={s.X - 1 * s.sx} cy={238} rx={4 * s.sx} ry={4} fill="#fbf2d8" />
            </g>
          ) : null;
        })() : null}
        {/* kd2 ekleri: yağlı/seyrek tepe, kıvırcık bukleler */}
        {ek.sac === "yagli" ? (() => {
          const tp: [number, number][] = [];
          for (let l = -180; l < 180; l += 15) for (const y of [92, 104, 118]) { const p = surfP(l, y, phi, 8); if (p.nz > 0) tp.push([CX + p.X, y]); }
          if (tp.length < 3) return null;
          const xs = tp.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
          return (
            <g>
              <ellipse cx={(x0 + x1) / 2} cy={104} rx={((x1 - x0) / 2) * 0.4} ry={10} fill={skin} opacity={0.22} />
              {[-14, 16].map((l, i) => { const a = surfP(l, 112, phi, 4), b = surfP(l + 10, 150, phi, 4); return a.nz > 0 ? <path key={i} d={`M ${CX + a.X} 112 Q ${CX + (a.X + b.X) / 2 + 6} 128 ${CX + b.X} 150`} stroke={hairC1} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : null; })}
              <path d={`M ${(x0 + x1) / 2 - 18} 96 q 10 -4 22 0`} stroke="#fff" strokeWidth={3} opacity={0.35} fill="none" strokeLinecap="round" />
            </g>
          );
        })() : null}
        {ek.sac === "perma" ? (() => {
          const bk: React.ReactNode[] = [];
          let i = 0;
          for (let y = 92; y <= 260; y += 17) for (let l = -180; l < 180; l += 22) {
            if (y > hairlineY(l) - 6) continue;
            const p = proj(l + (y % 2 ? 11 : 0), hairA(y) - 4, hairC(y) - 4, ringZ(y), phi);
            if (p.nz < 0.15) continue;
            bk.push(<path key={i++} d={`M ${CX + p.X - 8} ${y + 3} a 8 8 0 1 1 13 -3`} stroke={hairS} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.9} />);
          }
          return <g>{bk}</g>;
        })() : null}
        {ek.far ? [eyeL, eyeR].map((E, i) => E.a > 0 ? <ellipse key={`far${i}`} cx={E.X} cy={186} rx={24 * Math.max(0.15, E.sx)} ry={9} fill={ek.far} opacity={0.5 * E.a} /> : null) : null}
        {ek.gozAlti ? [eyeL, eyeR].map((E, i) => E.a > 0 ? <path key={`ga${i}`} d={`M ${E.X - 20 * E.sx} 213 Q ${E.X} 224 ${E.X + 20 * E.sx} 213`} stroke="#8a6a86" strokeWidth={5} fill="none" opacity={0.35 * E.a} strokeLinecap="round" /> : null) : null}
        {ek.sakalNokta ? (() => {
          const nk: React.ReactNode[] = [];
          let i = 0;
          for (let y = 252; y <= 308; y += 6.5) for (let l = -66; l <= 66; l += 6.5) {
            const jl = l + Math.sin(l * 7.3 + y * 1.7) * 2.6, jy = y + Math.cos(l * 3.1 + y) * 2.4;
            if (Math.abs(jl) < 17 && jy > 262 && jy < 286) continue;
            if (Math.abs(jl) > 44 && jy < 262) continue;
            const p = surfP(jl, jy, phi);
            if (p.nz < 0.1) continue;
            nk.push(<circle key={i++} cx={CX + p.X} cy={jy} r={1.7} fill={OUT} opacity={0.2 * (ek.sakalNokta ?? 0) * Math.min(1, p.nz * 3)} />);
          }
          return <g>{nk}</g>;
        })() : null}
        {ek.maske && (eyeL.a > 0 || eyeR.a > 0) ? (() => {
          const xs = [eyeL, eyeR].filter((E) => E.a > 0).map((E) => E.X);
          const x0 = Math.min(...xs) - 34 * Math.max(0.3, Math.min(eyeL.sx, eyeR.sx) || 0.3), x1 = Math.max(...xs) + 34 * Math.max(0.3, Math.min(eyeL.sx, eyeR.sx) || 0.3);
          return <rect x={x0} y={180} width={x1 - x0} height={38} rx={16} fill={ek.maske} stroke={OUT} strokeWidth={3} />;
        })() : null}
        {[[eyeL, false], [eyeR, true]].map(([e, fl], i) => {
          const E = e as typeof eyeL;
          return E.a > 0 ? (
            <g key={i} opacity={E.a}>
              <Eye cx={E.X} cy={198} look={look} lookX={lookX} lookY={lookY} open={eyeOpen} smile={face.eyeSmile} pupil={face.pupil} squeeze={Math.max(0.12, E.sx)} flip={fl as boolean} uid={`${uid}e${i}`} sok={sok} />
            </g>
          ) : null;
        })}
        {[[brL, false], [brR, true]].map(([b, fl], i) => {
          const B = b as typeof brL;
          return B.a > 0 && !ek.maske ? (
            <g key={i} opacity={B.a}>
              <Brow cx={B.X} cy={160 + 4 * erkek} inner={face.browInner * (1 - 0.3 * erkek)} outer={face.browOuter * (1 - 0.3 * erkek)} lift={face.browLift} color={browColor} thick={6.5 + 3.5 * erkek} squeeze={Math.max(0.15, B.sx)} flip={fl as boolean} />
            </g>
          ) : null;
        })}
        {ek.ruj && mouth.a > 0 ? <ellipse cx={mouth.X} cy={275} rx={15 * Math.max(0.15, mouth.sx)} ry={5.5} fill={ek.ruj} opacity={0.85 * mouth.a} /> : null}
        {mouth.a > 0 && !ek.maske ? (
          <g opacity={mouth.a} transform={`translate(${mouth.X} 0) scale(${Math.max(0.15, mouth.sx)} 1)`}>
            <Mouth viseme={viseme} rest={face.mouth} cx={0} cy={274} amp={1.1} />
          </g>
        ) : null}
        {/* burun: önden çizgi */}
        {noseVis && noseFront.nz > 0 && !ek.maske ? (
          <path d={`M ${CX + noseFront.X + 2} 214 Q ${CX + noseFront.X - 4 - Math.sin(f) * 8} 236 ${CX + noseFront.X + 4} 244`} fill="none" stroke={OUT} strokeWidth={3.5} strokeLinecap="round" opacity={(1 - prof) * smooth(0, 0.3, noseFront.nz)} />
        ) : null}
      </g>
      {/* kd2 erkek: burun kanadı yanında çok hafif çizgiler (gerçekçi yüz) */}
      {erkek > 0 ? [-1, 1].map((sd) => {
        const a = feat(sd * 10, 236), m = feat(sd * 15, 245), e = feat(sd * 18, 257);
        const g = Math.min(a.a, m.a, e.a);
        return g > 0 ? <path key={`bk${sd}`} d={`M ${a.X} 236 Q ${m.X} 245 ${e.X} 257`} stroke={OUT} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.2 * g * erkek} /> : null;
      }) : null}
      {/* burun profili: silüetin dışına taşar */}
      {noseVis && prof > 0.01 && !ek.maske ? (
        <g opacity={prof}>
          <path d={`M ${CX + nB.X} 206 L ${CX + nT.X} 238 Q ${CX + nT.X + (nN.X - nT.X) * 0.2} 247 ${CX + nN.X} 248 L ${CX + nW.X} 242 Z`} fill={skin} />
          <path d={`M ${CX + nB.X} 206 L ${CX + nT.X} 238 Q ${CX + nT.X + (nN.X - nT.X) * 0.2} 247 ${CX + nN.X} 248`} fill="none" stroke={OUT} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      ) : null}
      {/* dış kontur + mavi kenar ışığı */}
      <path d={silD} fill="none" stroke="#8aa8d8" strokeWidth={10} opacity={0.45 * kenar} clipPath={`url(#${clipId})`} />
      <path d={silD} fill="none" stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
      {ek.sac === "perdeli" ? [-1, 1].map((sd) => {
        // perde kakül: ortadan ayrılıp şakaklara kıvrılan iki tutam
        const dis = ([[4, 108, 5], [26, 116, 8], [46, 140, 9], [57, 166, 7], [62, 188, 4]] as [number, number, number][])
          .map(([l, y, o]) => { const yy = Math.max(84, y); const p = proj(sd * l, hairA(yy) + o, hairC(yy) + o, ringZ(yy), phi); return { X: CX + p.X, y, nz: p.nz }; });
        const ic = ([[58, 184], [50, 160], [38, 136], [20, 124], [6, 118]] as [number, number][]).map(([l, y]) => { const p = surfP(sd * l, y, phi, 3); return { X: CX + p.X, y }; });
        const nz = dis.reduce((a, p) => a + p.nz, 0) / dis.length;
        if (nz < -0.15) return null;
        const d = `M ${dis.map((p) => `${p.X} ${p.y}`).join(" L ")} L ${ic.map((p) => `${p.X} ${p.y}`).join(" L ")} Z`;
        return (
          <g key={`pk${sd}`} opacity={smooth(-0.15, 0.1, nz)}>
            <path d={d} fill={hairC1} stroke={OUT} strokeWidth={3.8} strokeLinejoin="round" />
            <path d={`M ${dis[1].X} ${dis[1].y + 8} Q ${dis[2].X - sd * 6} ${dis[2].y + 6} ${dis[3].X - sd * 8} ${dis[3].y}`} fill="none" stroke={hairS} strokeWidth={3.2} strokeLinecap="round" />
          </g>
        );
      }) : null}
      {erkek > 0 && ek.sac !== "yagli" ? (() => {
        // önde yukarı ve sağa taranmış kısa tutamlar (3B: saç yüzeyinden dışarı taşar, profilde silüeti bozar)
        const kilit = [[-54, 10, 12], [-34, 17, 17], [-13, 22, 20], [8, 21, 19], [29, 16, 15], [50, 10, 11]].map(([l0, h, o]) => {
          const yb = hairlineY(l0) - 2;
          const P1 = proj(l0 - 11, hairA(yb), hairC(yb), ringZ(yb), phi), P2 = proj(l0 + 11, hairA(yb), hairC(yb), ringZ(yb), phi);
          const yt = Math.max(84, yb - 26 - h);
          const T = proj(l0 + 16, hairA(yt) + o, hairC(yt) + o, ringZ(yt), phi);
          const M = proj(l0 + 4, hairA(yb - 14) + o * 0.6, hairC(yb - 14) + o * 0.6, ringZ(yb), phi);
          return { l0, nz: (P1.nz + P2.nz) / 2, d: `M ${CX + P1.X} ${yb + 3} Q ${CX + M.X - 4} ${yb - 16} ${CX + T.X} ${yt} Q ${CX + M.X + 6} ${yb - 8} ${CX + P2.X} ${yb + 2} Z`, cizgi: `M ${CX + (P1.X + P2.X) / 2} ${yb - 2} Q ${CX + M.X} ${yb - 14} ${CX + T.X - 3} ${yt + 6}` };
        }).filter((k) => k.nz > -0.25).sort((a, b) => a.nz - b.nz);
        return (
          <g opacity={erkek}>
            {kilit.map((k) => (
              <g key={k.l0}>
                <path d={k.d} fill={hairC1} stroke={OUT} strokeWidth={3.6} strokeLinejoin="round" />
                <path d={k.cizgi} fill="none" stroke={hairS} strokeWidth={3.2} strokeLinecap="round" opacity={0.8} />
              </g>
            ))}
          </g>
        );
      })() : null}
      {ears.map((e, i) => (e.vis && !e.behind ? <EarG key={i} e={e} /> : null))}
      {ek.kupe ? ears.map((e, i) => e.vis && !e.behind ? (ek.kupe!.tip === "halka"
        ? <ellipse key={`ku${i}`} cx={e.X} cy={245} rx={7} ry={11} fill="none" stroke={ek.kupe!.renk} strokeWidth={3.5} />
        : <circle key={`ku${i}`} cx={e.X} cy={238} r={5.5} fill={ek.kupe!.renk} stroke={OUT} strokeWidth={1.6} />) : null) : null}
      {ek.gozluk ? (() => {
        const cam = [eyeL, eyeR].map((E) => ({ E, w: 27 * Math.max(0.12, E.sx) }));
        const yan = ears.filter((e) => e.vis && !e.behind);
        return (
          <g>
            {cam.map(({ E, w }, i) => E.a > 0 ? <rect key={`gz${i}`} x={E.X - w} y={184} width={w * 2} height={31} rx={11 * Math.max(0.3, E.sx)} fill="#ffffff" fillOpacity={0.12} stroke={ek.gozluk} strokeWidth={4.5} opacity={E.a} /> : null)}
            {eyeL.a > 0 && eyeR.a > 0 ? <path d={`M ${eyeL.X + cam[0].w} 196 Q ${(eyeL.X + eyeR.X) / 2} 190 ${eyeR.X - cam[1].w} 196`} stroke={ek.gozluk} strokeWidth={4} fill="none" /> : null}
            {yan.map((e, i) => {
              const yak = Math.abs(e.X - eyeL.X) < Math.abs(e.X - eyeR.X) ? { E: eyeL, w: cam[0].w } : { E: eyeR, w: cam[1].w };
              const kx = yak.E.X + Math.sign(e.X - yak.E.X) * yak.w;
              return (
                <g key={`sap${i}`}>
                  <path d={`M ${kx} 192 L ${e.X} 200`} stroke={ek.gozluk} strokeWidth={4} />
                  {ek.zincir ? <path d={`M ${e.X} 202 Q ${e.X + Math.sign(e.X - CX) * 14} 290 ${e.X - Math.sign(e.X - CX) * 6} 340`} stroke={ek.zincir} strokeWidth={2.6} strokeDasharray="3 3" fill="none" /> : null}
                </g>
              );
            })}
          </g>
        );
      })() : null}
      {ek.toka ? [-1, 1].map((sd) => {
        const p = proj(sd * 44, hairA(122) + 2, hairC(122) + 2, ringZ(122), phi);
        return p.nz > 0.05 ? <path key={`tk${sd}`} d={`M ${CX + p.X} 128 c -9 -7 -11 -15 -4 -18 c 3 -1 4 1 4 3 c 0 -2 1 -4 4 -3 c 7 3 5 11 -4 18 z`} fill={ek.toka} stroke={OUT} strokeWidth={2.5} transform={`rotate(${sd * 18} ${CX + p.X} 120)`} /> : null;
      }) : null}
      {ek.kask ? (() => {
        const vis = eyeL.a > 0 || eyeR.a > 0;
        const xs = [eyeL, eyeR].filter((E) => E.a > 0).map((E) => E.X);
        const sxm = Math.max(0.25, Math.min(...[eyeL, eyeR].filter((E) => E.a > 0).map((E) => E.sx), 1));
        const vx0 = vis ? Math.min(...xs) - 40 * sxm : 0, vx1 = vis ? Math.max(...xs) + 40 * sxm : 0;
        const kab = `M ${CX - 122} 196 A 122 132 0 1 1 ${CX + 122} 196 L ${CX + 112} 300 Q ${CX} 332 ${CX - 112} 300 Z`;
        const viz = vis ? ` M ${vx0} 166 L ${vx1} 166 Q ${vx1 + 6} 210 ${vx1 - 4} 262 L ${vx0 + 4} 262 Q ${vx0 - 6} 210 ${vx0} 166 Z` : "";
        return (
          <g>
            <path d={kab + viz} fill={ek.kask.renk} fillRule="evenodd" stroke={OUT} strokeWidth={5} />
            <path d={`M ${CX - 118} 150 Q ${CX} 60 ${CX + 118} 150`} fill="none" stroke={ek.kask.serit} strokeWidth={10} opacity={0.95} />
            {vis && <path d={viz.replace(" M", "M")} fill="#0e141c" opacity={0.42 * (1 - (ek.kask.vizorAcik ?? 0))} stroke={OUT} strokeWidth={4} />}
            {vis && <path d={`M ${vx0 + 10} 175 L ${vx0 + 34} 175 L ${vx0 + 4} 250 Z`} fill="#ffffff" opacity={0.25} />}
          </g>
        );
      })() : null}
      {/* kuyruk önde (arkadan bakışta) + toka */}
      {tail && tail.front ? TailG : null}
      {tail && tail.rVis ? <ellipse cx={tail.root.X} cy={tail.root.Y + 4} rx={15} ry={9} fill={look.outfit.accent ?? "#e05a6a"} stroke={OUT} strokeWidth={3} /> : null}
      {/* dağınık teller: önlük takılmasından kalan, başa yatık ince teller */}
      {dagin > 0 ? (
        <g opacity={dagin} fill="none" strokeLinecap="round">
          {[[0.18, -1, 0], [0.42, 1, 1], [0.3, 1, 2], [0.55, -1, 3]].map(([k, s, i]) => {
            const y = 96 + (k as number) * 110;
            const sd = s as 1 | -1;
            const ed = limb(hairA(y), hairC(y), ringZ(y), phi, sd).X;
            const x0 = CX + ed - sd * 6;
            return <path key={i} d={`M ${x0} ${y} q ${sd * 10} ${-4 - (i as number) * 2} ${sd * 13} ${8 + (i as number) * 3}`} stroke={(i as number) % 2 ? hairC1 : hairS} strokeWidth={3} />;
          })}
          {tail && tail.rVis ? <path d={`M ${tail.root.X - 8} ${tail.root.Y - 4} q -10 -12 -4 -22 M ${tail.root.X + 10} ${tail.root.Y} q 14 -6 16 -18`} stroke={hairC1} strokeWidth={3} /> : null}
        </g>
      ) : null}
    </g>
  );
};

export type Govde25DProps = {
  look: Look;
  /** gövdenin açısı (derece, Bas25D ile aynı kural). Şimdilik arkadan (±150..180) ve önden (0) çizilir. */
  aci: number;
  /** omuz kalkması (birim) */
  omuz?: number;
  /** 7/24 B5 (opt-in): kolları çizme (kollar dışarıda ayrıca çizilir) */
  kolYok?: boolean;
  uid: string;
};

/** Her açıdan gövde (elips kesitli): sırt/göğüs, kazak dikişleri, kollar. aci: Bas25D ile aynı kural
 *  (0 önden, 180 arkadan, 270 = yüz kadraj soluna). Yakın kollar gövdenin önünde, uzaktaki arkasında çizilir. */
export const Govde25D: React.FC<Govde25DProps> = ({ look, aci, omuz = 0, kolYok = false }) => {
  const wx = look.build === "slim" ? 0.9 : look.build === "heavy" ? 1.24 : 1;
  const out = look.outfit;
  const f = aci * D2R;
  const cf = Math.cos(f), sf = Math.sin(f);
  // kesit yarı genişlik W(y) ve yarı derinlik D(y)
  const Wy = (y: number) => wx * (y < 360 ? 70 + 12 * ((y - 330) / 30) : y < 470 ? 82 - 2 * ((y - 360) / 110) : 80 - 12 * ((y - 470) / 170));
  const Dy = (y: number) => Wy(y) * 0.62;
  const ext = (y: number) => Math.hypot(Wy(y) * cf, Dy(y) * sf);
  const ys = [330, 340, 360, 400, 440, 470, 520, 580, 640];
  const R: [number, number][] = ys.map((y): [number, number] => [200 + ext(y), y === 330 ? 330 - omuz : y]);
  const L: [number, number][] = ys.map((y): [number, number] => [200 - ext(y), y === 330 ? 330 - omuz : y]).reverse();
  const body = `M ${200 - ext(330) * 0.7} ${330 - omuz} Q 200 ${316 - omuz} ${200 + ext(330) * 0.7} ${330 - omuz} ${pts(R).replace("M", "L")} ${pts(L).replace("M", "L")} Z`;
  // yüzey noktası (λ: 0 göğüs ortası, 180 sırt ortası)
  const sp = (lam: number, y: number) => {
    const l = lam * D2R;
    const x = Wy(y) * Math.sin(l), z = Dy(y) * Math.cos(l);
    let nx = Math.sin(l) / Wy(y), nz = Math.cos(l) / Dy(y);
    const n = Math.hypot(nx, nz);
    nx /= n; nz /= n;
    return { X: 200 + x * cf + z * sf, Z: -x * sf + z * cf, nz: -nx * sf + nz * cf };
  };
  const seam = (lam: number, y1: number, y2: number) => {
    const a: [number, number][] = [];
    for (let y = y1; y <= y2; y += 20) { const p = sp(lam, y); if (p.nz > 0.05) a.push([p.X, y]); }
    return a.length > 1 ? pts(a) : "";
  };
  // kollar: omuz noktası λ=±90 (biraz dışarıda), sarkık
  const arm = (side: 1 | -1) => {
    const p = sp(90 * side, 360);
    const X = 200 + (Wy(360) + 4) * side * cf;
    const Z = -(Wy(360) + 4) * side * sf;
    const tilt = side * (4 + 3 * Math.abs(cf));
    const d = `M ${X - 23} ${352 - omuz} A 23 23 0 0 1 ${X + 23} ${352 - omuz} L ${X + 21 + tilt} 640 L ${X - 21 + tilt} 640 Z`;
    return { d, Z, X, p };
  };
  const arms = [arm(1), arm(-1)];
  const ArmG = ({ a }: { a: (typeof arms)[number] }) => (
    <g>
      <path d={a.d} fill={out.top} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${a.X} ${370 - omuz} L ${a.X + 2} 630`} stroke={out.topShade} strokeWidth={4} opacity={0.5} />
    </g>
  );
  const backSeam = seam(180, 360, 600);
  const blade = (lam: number) => { const p = sp(lam, 425); return p.nz > 0.15 ? `M ${p.X - 17} 418 q 17 22 34 6` : ""; };
  const neckBack = sp(180, 336), neckFront = sp(0, 336);
  return (
    <g>
      {kolYok ? null : arms.map((a, i) => (a.Z < 0 ? <ArmG key={i} a={a} /> : null))}
      <path d={body} fill={out.top} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      {/* gölge tarafı */}
      <path d={body} fill="#000" opacity={0.08 * Math.abs(sf)} />
      {backSeam ? <path d={backSeam} stroke={out.topShade} strokeWidth={4} fill="none" opacity={0.45} /> : null}
      {[150, -150].map((l) => { const d = blade(l); return d ? <path key={l} d={d} stroke={out.topShade} strokeWidth={5} fill="none" opacity={0.75} /> : null; })}
      <path d={`M ${200 - ext(612) + 4} 612 Q 200 624 ${200 + ext(612) - 4} 612`} stroke={out.topShade} strokeWidth={6} fill="none" />
      {neckBack.nz > 0.1 ? <path d={`M ${neckBack.X - 22} ${334 - omuz} Q ${neckBack.X} ${344 - omuz} ${neckBack.X + 22} ${334 - omuz}`} stroke={OUT} strokeWidth={3.5} fill="none" opacity={Math.min(1, neckBack.nz * 2)} /> : null}
      {neckFront.nz > 0.1 ? <path d={`M ${neckFront.X - 28} ${330 - omuz} Q ${neckFront.X} ${362 - omuz} ${neckFront.X + 28} ${330 - omuz}`} stroke={OUT} strokeWidth={4} fill="none" opacity={Math.min(1, neckFront.nz * 2)} /> : null}
      {kolYok ? null : arms.map((a, i) => (a.Z >= 0 ? <ArmG key={i} a={a} /> : null))}
    </g>
  );
};

/** Boyun (her açıdan aynı silindir; başın arkasında, gövdenin önünde çizilir) */
export const Boyun25D: React.FC<{ look: Look; aci: number }> = ({ look, aci }) => {
  const f = aci * D2R;
  const cx = 200 + -10 * Math.sin(f);
  return (
    <g>
      <path d={`M ${cx - 21} 280 L ${cx - 22} 338 Q ${cx} 348 ${cx + 22} 338 L ${cx + 21} 280 Z`} fill={look.skin} stroke={OUT} strokeWidth={4} />
      <path d={`M ${cx - 19} 300 Q ${cx} 310 ${cx + 19} 300`} fill="none" stroke={look.skinShade} strokeWidth={6} opacity={0.7} />
    </g>
  );
};
