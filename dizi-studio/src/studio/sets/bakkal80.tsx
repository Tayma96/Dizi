/* =====================================================================================
 * 80'LER MAHALLE BAKKALI (iç) + DEPO KORİDORU · "sahne2d" seti (GENEL, parametreli; B16 P2 "Cin Bakkal" için yazıldı).
 * Dünya metre: X (+ = içeriye bakan kameranın SOLU), Y yukarı, Z içeri (+). Kapıdan içeri bakış yaw 180.
 *   oda X −2.8..2.8, Z 0..4.2, tavan 3.0 · sokak kapısı ön duvarda X −1.2..−0.3 · vitrin X 0.2..2.5
 *   tezgâh X 1.0..2.65, Z 2.0..2.6 (üst 0.95; cam şekerlik, terazi, kavanozlar, el radyosu, veresiye defteri; batı ucunda çakılı açacak)
 *   tezgâh arkası raflar (arka duvar X 0.95..2.75): çay paketleri, kavanoz, konserve, sabun · camlı buzdolabı X 0.05..0.95, Z 3.5..4.15
 *   yaprak takvim X −0.5..−0.2 · DEPO kapısı X −1.6..−0.7 (menteşe −1.6, depoya açılır) · köşede gazoz kasaları, bulgur çuvalları
 *   tavanda çıplak ampul (0.6, 2.45, 2.1) · depo: X −2.1..−0.2, Z 4.2..9.4, iki sıra porselen cüce koridora dönük, lider koridordan gelir
 * Parametreler (p.bakkal80): ampul [[T,0..1]] (doğrusal; titreme için sık anahtar), sallan [[T,genlik°]], depoAci [[T,0..1]],
 *   buzKapi [[T,0..1]], buhar [[T,0..1]], takvim [[T,0..1]] (yaprak savrulması), tezgahSise [[T,0|1]] (açık şişe tezgâhta),
 *   toz [[T,0..1]] (ışık sütununda toz), tozHiz [[T,çarpan]], namlu [[T,0..1]], radyo [[T,0..1]] (kadran ışığı),
 *   cuceler { geri [[T,0..1]], eg (liderin geçişinde eğilme, derece) }, lider { w [[T,x,z]], adim [[T,0..1]], kol [[T,kip]], kolR, kolL,
 *   cek, sal, agiz [[T,0..1]] ya da konus {t,cues}, egil, cene, govde (verilmezse yürüme yönünden), gor [[T,0|1]], ates [[T,0..1]] }
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { kutuYuzler, type Kamera2D, type V3 } from "../engine/izdusum2d";
import { kf, kf1, kfL, basamak, type Prm } from "../engine/anahtar";
import type { Isik2D, Nesne2D, SetFn } from "./set2d";
import { Cuce } from "../engine/fps15";
import { Lider2D, cuceAci, cuceYer, type LiderKol } from "../engine/cuce2d";

const O = "#2a1a12";
const RX = 2.8, RZ = 4.2, TAV = 3.0;
const DX1 = -2.1, DX2 = -0.2, DZ = 9.4, DTAV = 2.6;   // depo
const KX1 = -1.6, KX2 = -0.7, KH = 2.05;              // depo kapısı
const AMPUL: V3 = [1.1, 2.45, 2.45];   // tezgâhın üstünde: Sabri ve tezgâha yaslanan müşteri aynı ampulle aydınlanır (ten tonları tutarlı)
const YAZI = "Georgia, 'Times New Roman', serif";

type C = Kamera2D;
const P = (c: C, pts: V3[], fill: string, k?: string | number, sw = 2.5, ek?: React.SVGProps<SVGPathElement>) => {
  const d = c.q(pts);
  return d ? <path d={d} fill={fill} stroke={k === undefined ? O : typeof k === "string" ? k : O} strokeWidth={k === 0 ? 0 : sw} strokeLinejoin="round" {...ek} /> : null;
};
/** kutu: yüz renkleri {on, arka, sol, sag, ust, alt} (yoksa tek renk), çizgi */
const Kutu = (c: C, x1: number, x2: number, y1: number, y2: number, z1: number, z2: number, renk: Partial<Record<"on" | "arka" | "sol" | "sag" | "ust" | "alt", string>> & { tum?: string }, sw = 2.5, key?: string) => (
  <g key={key}>
    {kutuYuzler(c, x1, x2, y1, y2, z1, z2).map((y, i) => (y.d ? <path key={i} d={y.d} fill={renk[y.ad] ?? renk.tum ?? "#888"} stroke={O} strokeWidth={sw} strokeLinejoin="round" /> : null))}
  </g>
);
/** kameraya dönük (billboard) yerel çizim: o = dünya noktası (çizimin orijini), cm cinsinden çizilir */
const Bb = (c: C, o: V3, children: React.ReactNode, key?: string) => {
  const yaw = (c.k.yaw * Math.PI) / 180;
  const af = c.af(o, [Math.cos(yaw), 0, -Math.sin(yaw)], [0, -1, 0]);
  return af ? <g key={key} transform={af}><g transform="scale(0.01)">{children}</g></g> : null;
};
/** düzleme oturan yerel çizim (cm): o sol üst, u sağa, v aşağı (birim vektör) */
const Dz = (c: C, o: V3, u: V3, v: V3, children: React.ReactNode, key?: string) => {
  const af = c.af(o, u, v);
  return af ? <g key={key} transform={af}><g transform="scale(0.01)">{children}</g></g> : null;
};
const ARKA_U: V3 = [-1, 0, 0], ASAGI: V3 = [0, -1, 0];

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------------------------------------------------------------- RAF ÜRÜNLERİ (sabit dizilim; tohumlu)
const URUN_RENK = ["#c8302a", "#e8b830", "#2f6fa8", "#3a8a4a", "#e8e0c8", "#d86a2a", "#7a3a8a", "#b8a060"];
const RAF_Y = [1.05, 1.45, 1.85, 2.25];

export const bakkal80: SetFn = (c, T, f, p) => {
  const s: Prm = p.bakkal80 ?? {};
  const amp = cl(kfL(s.ampul, T, [1])[0]);
  const sal = kf1(s.sallan, T, 0);
  const salA = sal * Math.sin(T * 3.1) * (Math.PI / 180);
  const ampul: V3 = [AMPUL[0] + Math.sin(salA) * 0.55, AMPUL[1] + (1 - Math.cos(salA)) * 0.55, AMPUL[2] + Math.sin(salA) * 0.15];
  const depoA = cl(kf1(s.depoAci, T, 0));
  const buzA = cl(kf1(s.buzKapi, T, 0));
  const namlu = cl(kfL(s.namlu, T, [0])[0]);
  const toz = kf1(s.toz, T, 0.35);
  const yawR = (c.k.yaw * Math.PI) / 180;
  const ileri: [number, number] = [-Math.sin(yawR), -Math.cos(yawR)];

  // ================================================================ ARKA (gök, depo, duvarlar, zemin)
  const arka: React.ReactNode[] = [];
  arka.push(<rect key="bg" x={-200} y={-200} width={1480} height={2320} fill="#120e0c" />);
  // sokak (ön duvarın dışı; yalnız güneye bakınca): akşam göğü + karşı binalar + sokak lambası
  if (ileri[1] < 0.2) {
    arka.push(<defs key="gokd"><linearGradient id="bk80gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2a5a" /><stop offset="0.55" stopColor="#c86a4a" /><stop offset="1" stopColor="#e8a060" /></linearGradient></defs>);
    arka.push(<g key="gok">{P(c, [[-12, -1, -9], [12, -1, -9], [12, 12, -9], [-12, 12, -9]], "url(#bk80gok)", 0)}</g>);
    arka.push(<g key="bina">{[[-6, -2.2, 7], [-2.2, 0.8, 9.5], [0.8, 3.4, 6.2], [3.4, 7, 8.4]].map(([a, b, h], i) => <g key={i}>{P(c, [[a, 0, -8.5], [b, 0, -8.5], [b, h, -8.5], [a, h, -8.5]], i % 2 ? "#4a3a48" : "#3e3240", "#2a2028", 2)}
      {[0, 1, 2].map((k) => P(c, [[a + 0.5 + k * 1.1, 2.5, -8.45], [a + 1.1 + k * 1.1, 2.5, -8.45], [a + 1.1 + k * 1.1, 3.4, -8.45], [a + 0.5 + k * 1.1, 3.4, -8.45]], (i + k) % 3 === 0 ? "#e8b060" : "#2a2230", 0))}</g>)}</g>);
    arka.push(<g key="sokz">{P(c, [[-12, 0, -9], [12, 0, -9], [12, 0, 0], [-12, 0, 0]], "#4a4448", 0)}{P(c, [[-12, 0.001, -2.2], [12, 0.001, -2.2], [12, 0.001, 0], [-12, 0.001, 0]], "#6a6260", 0)}</g>);
  }

  // ---------------- DEPO (arka duvarın ardında; kapı deliğinden görünür)
  const depoGor = depoA > 0.01 || c.k.z > RZ;
  if (depoGor) {
    const dep: React.ReactNode[] = [];
    dep.push(<g key="dz">{P(c, [[DX1, 0, RZ], [DX2, 0, RZ], [DX2, 0, DZ], [DX1, 0, DZ]], "#4a4038", O, 2)}</g>);
    // tahta döşeme şeritleri
    for (let i = 1; i < 6; i++) { const x = DX1 + ((DX2 - DX1) * i) / 6; const d = c.cz([x, 0.002, RZ], [x, 0.002, DZ]); if (d) dep.push(<path key={`ds${i}`} d={d} stroke="#3a3028" strokeWidth={2} />); }
    dep.push(<g key="dsw">{P(c, [[DX1, 0, RZ], [DX1, 0, DZ], [DX1, DTAV, DZ], [DX1, DTAV, RZ]], "#5a5248", O, 2)}{P(c, [[DX2, 0, RZ], [DX2, 0, DZ], [DX2, DTAV, DZ], [DX2, DTAV, RZ]], "#5a5248", O, 2)}</g>);
    dep.push(<g key="dt">{P(c, [[DX1, DTAV, RZ], [DX2, DTAV, RZ], [DX2, DTAV, DZ], [DX1, DTAV, DZ]], "#2e2a26", 0)}</g>);
    // yan duvarlarda eski raflar + tozlu koliler (cücelerin üstünde)
    for (const [x, sx] of [[DX1, 1], [DX2, -1]] as [number, number][]) {
      for (const y of [1.45, 2.05]) {
        dep.push(<g key={`dr${x}${y}`}>{Kutu(c, Math.min(x, x + sx * 0.32), Math.max(x, x + sx * 0.32), y - 0.03, y, RZ + 0.3, DZ - 0.1, { tum: "#6a4a2e", ust: "#7a5a38" }, 1.5)}</g>);
        for (let k = 0; k < 7; k++) {
          const z1 = RZ + 0.5 + k * 0.68 + random(`kz${x}${y}${k}`) * 0.1, w = 0.32 + random(`kw${x}${y}${k}`) * 0.18, h = 0.22 + random(`kh${x}${y}${k}`) * 0.22;
          if (random(`kv${x}${y}${k}`) < 0.25) continue;
          dep.push(<g key={`dk${x}${y}${k}`}>{Kutu(c, Math.min(x, x + sx * 0.28), Math.max(x, x + sx * 0.28), y, y + h, z1, z1 + w, { tum: "#a8885a", on: "#b89868", ust: "#c8a878" }, 1.4)}</g>);
        }
      }
    }
    // uzak duvar + liderin dev gölgesi (sanal alçak kaynak: kapı eşiğinde; lider yaklaştıkça büyür)
    const uzD = c.q([[DX1, 0, DZ], [DX2, 0, DZ], [DX2, DTAV, DZ], [DX1, DTAV, DZ]]);
    dep.push(<g key="du">{uzD ? <path d={uzD} fill="#6a6056" stroke={O} strokeWidth={2} /> : null}</g>);
    const L: Prm | undefined = s.lider;
    const lw = L ? (kfL(L.w, T, [-1.15, 8.8]) as number[]) : null;
    const lgor = L ? kf1(L.gor, T, 1) > 0.5 : false;
    const liderPoz = (golgeMod: boolean) => {
      if (!L || !lw) return null;
      const adim = kf1(L.adim, T, 0);
      const kol = basamak<LiderKol>(L.kol, T, "arka");
      let agiz = kf1(L.agiz, T, 0);
      for (const kk of (L.konus ?? []) as { t: number; cues: { t: number; v: string }[] }[]) {
        const tt = T - kk.t;
        if (tt < 0 || !kk.cues.length || tt > kk.cues[kk.cues.length - 1].t + 0.15) continue;
        let v = kk.cues[0].v;
        for (const q of kk.cues) { if (q.t <= tt) v = q.v; else break; }
        agiz = "XMBP".includes(v) ? 0.05 : "AD".includes(v) ? 0.95 : "ECOÖ".includes(v) ? 0.65 : 0.4;
      }
      return { t: T, adim, kol, kolR: kf1(L.kolR, T, 10), kolL: kf1(L.kolL, T, 10), agiz, egil: kf1(L.egil, T, 0), cene: kf1(L.cene, T, 0), cek: kf1(L.cek, T, 1), sal: kf1(L.sal, T, 0) * Math.sin(T * 6.5), golgeMod, ates: kfL(L.ates, T, [0])[0] };
    };
    const SRC: V3 = [-1.15, 0.3, RZ - 0.3];
    if (L && lw && lgor && lw[1] > SRC[2] + 0.2) {
      const k = (DZ - SRC[2]) / (lw[1] - SRC[2]);
      const W: V3 = [SRC[0] + (lw[0] - SRC[0]) * k, SRC[1] + (0 - SRC[1]) * k, DZ - 0.01];
      const yer = cuceYer(c, W[0], W[1], W[2], k * 1.08);
      const lp = liderPoz(true);
      if (yer && lp && uzD) {
        dep.push(
          <g key="lgolge">
            <defs><clipPath id="bk80uz"><path d={uzD} /></clipPath><filter id="bk80gb"><feGaussianBlur stdDeviation={3} /></filter></defs>
            <g clipPath="url(#bk80uz)" opacity={0.78} filter="url(#bk80gb)"><g transform={yer.tf}><Lider2D {...lp} govde={0} /></g></g>
          </g>,
        );
      }
    }
    // cüceler + lider (derinliğe göre)
    const cs: { d: number; n: React.ReactNode }[] = [];
    const CU: Prm = s.cuceler ?? {};
    const geri = cl(kf1(CU.geri, T, 0));
    const egMax = (CU.eg as number) ?? 3;
    const SIRA = [5.0, 5.75, 6.5, 7.25, 8.0, 8.75];
    SIRA.forEach((z, i) => {
      for (const [x, yon, sx] of [[-1.72, -90, -1], [-0.58, 90, 1]] as [number, number, number][]) {
        const xx = x + sx * 0.13 * geri;
        const y = cuceYer(c, xx, 0, z + (sx > 0 ? 0.12 : 0), 0.86);
        if (!y) continue;
        const gov = cuceAci(c, xx, z, yon);
        // lider yanından geçerken gövdesini 2–3° öne eğer (arkadakiler önce)
        const eg = lw ? egMax * cl((z + 0.3 - lw[1]) / 0.5) : 0;
        const egSign = Math.sin((gov * Math.PI) / 180) >= 0 ? 1 : -1;
        cs.push({ d: y.d, n: <g key={`c${i}${sx}`} transform={y.tf}><g transform={`rotate(${(egSign * eg).toFixed(2)} 0 0)`}><Cuce govde={gov} bas={gov} renk={i * 2 + (sx > 0 ? 1 : 0) + 3} t={T} ofs={i * 1.3 + sx} nefesYok /></g></g> });
      }
    });
    if (L && lw && lgor) {
      const y = cuceYer(c, lw[0], 0, lw[1], 1.0);
      const lp = liderPoz(false);
      if (y && lp) {
        const gv = L.govde ? kf1(L.govde, T, 0) : cuceAci(c, lw[0], lw[1], 0);
        cs.push({ d: y.d - 0.01, n: <g key="lider" transform={y.tf}><Lider2D {...lp} govde={gv} /></g> });
      }
    }
    cs.sort((a, b) => b.d - a.d).forEach((o) => dep.push(o.n));
    arka.push(<g key="depo">{dep}</g>);
  }

  // ---------------- tavan, yan duvarlar, zemin
  const iki = (x1: number, x2: number, z1: number, z2: number, key: string, xSabit?: number) => {
    // iki tonlu yağlı boya duvar parçası (xSabit: yan duvar X'i)
    const A = (y1: number, y2: number, renk: string) => xSabit !== undefined
      ? P(c, [[xSabit, y1, z1], [xSabit, y1, z2], [xSabit, y2, z2], [xSabit, y2, z1]], renk, 0)
      : P(c, [[x1, y1, z1], [x2, y1, z1], [x2, y2, z1], [x1, y2, z1]], renk, 0);
    return <g key={key}>{A(0, 1.2, "#5f8a7e")}{A(1.2, 1.25, "#3e5a52")}{A(1.25, TAV, "#e6dcbe")}{A(0, 0.12, "#3e3428")}</g>;
  };
  arka.push(<g key="tav">{P(c, [[-RX, TAV, 0], [RX, TAV, 0], [RX, TAV, RZ], [-RX, TAV, RZ]], "#d8ccb0", O, 2)}</g>);
  arka.push(iki(0, 0, 0, RZ, "yd1", RX));
  arka.push(iki(0, 0, 0, RZ, "yd2", -RX));
  // zemin: çimento karo (iki ton, damalı, eskimiş)
  const zem: React.ReactNode[] = [P(c, [[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], "#b4a486", 0)];
  const KR = 0.35;
  for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) {
    if ((i + j) % 2) continue;
    const x = -RX + i * KR, z = j * KR;
    zem.push(<g key={`k${i}_${j}`}>{P(c, [[x, 0.001, z], [x + KR, 0.001, z], [x + KR, 0.001, z + KR], [x, 0.001, z + KR]], random(`kr${i}${j}`) > 0.85 ? "#8e7a5a" : "#9c8866", 0)}</g>);
  }
  // kapıdan tezgâha aşınmış yol (daha açık, cilalı)
  zem.push(<g key="asin" opacity={0.35}>{P(c, [[-1.0, 0.002, 0], [-0.4, 0.002, 0], [1.2, 0.002, 1.9], [0.5, 0.002, 1.9]], "#e8dcc0", 0)}</g>);
  arka.push(<g key="zem">{zem}</g>);

  // ---------------- arka duvar (depo kapısı deliği) + duvardakiler
  // depo kapısı kanadı (depoya açılır; duvar deliğinden görünür) — duvardan ÖNCE çizilir, duvar üstünü örter
  {
    const th = depoA * 1.72;    // ~98°
    const ex = KX1 + 0.9 * Math.cos(th), ez = RZ + 0.9 * Math.sin(th);
    const kan: V3[] = [[KX1, 0.01, RZ + 0.01], [ex, 0.01, ez], [ex, KH - 0.02, ez], [KX1, KH - 0.02, RZ + 0.01]];
    const kd = c.q(kan);
    if (kd) {
      // kapının ön yüzü (odaya bakan): boyası soyulmuş yeşil + "DEPO" şablon yazı; açıldıkça yüz kameradan döner
      const nrm = [Math.sin(th), 0, -Math.cos(th)];   // odaya bakan normal
      const bakar = (c.k.x - KX1) * nrm[0] + (c.k.z - RZ) * nrm[2] > 0;
      arka.push(
        <g key="dkap">
          <path d={kd} fill={bakar ? "#6e8a66" : "#4e4436"} stroke={O} strokeWidth={3} strokeLinejoin="round" />
          {bakar ? Dz(c, [ex, KH - 0.02, ez], [(KX1 - ex) / 0.9, 0, (RZ + 0.01 - ez) / 0.9], ASAGI, (
            <g>
              {[[12, 30, 26, 40], [52, 120, 30, 22], [20, 150, 18, 30], [60, 40, 14, 18]].map(([x, y, w, h], i) => <ellipse key={i} cx={x} cy={y} rx={w} ry={h} fill="#a89878" opacity={0.75} />)}
              <rect x={10} y={20} width={70} height={70} fill="none" stroke="#4a5e44" strokeWidth={2} />
              <rect x={10} y={110} width={70} height={80} fill="none" stroke="#4a5e44" strokeWidth={2} />
              <text x={45} y={70} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={17} fill="#e8e0c8" opacity={0.85}>DEPO</text>
              <circle cx={80} cy={110} r={3.2} fill="#c8a850" stroke={O} strokeWidth={0.8} />
              <rect x={74} y={104} width={12} height={4} rx={1.5} fill="#b89848" stroke={O} strokeWidth={0.6} />
            </g>
          ), "dkapY") : null}
        </g>,
      );
    }
  }
  {
    const duvarParca = (y1: number, y2: number, renk: string, key: string) => {
      const w = c.q([[-RX, y1, RZ], [RX, y1, RZ], [RX, y2, RZ], [-RX, y2, RZ]]);
      const hy1 = Math.max(y1, 0), hy2 = Math.min(y2, KH);
      const h = hy2 > hy1 ? c.q([[KX1, hy1, RZ], [KX2, hy1, RZ], [KX2, hy2, RZ], [KX1, hy2, RZ]]) : "";
      return w ? <path key={key} d={`${w} ${h}`} fill={renk} fillRule="evenodd" /> : null;
    };
    arka.push(<g key="ad">{duvarParca(0, 1.2, "#5f8a7e", "a1")}{duvarParca(1.2, 1.25, "#3e5a52", "a2")}{duvarParca(1.25, TAV, "#e6dcbe", "a3")}{duvarParca(0, 0.12, "#3e3428", "a4")}</g>);
    // duvar lekeleri / nem izi (üst köşe), kapı pervazı
    arka.push(<g key="leke" opacity={0.35}>{P(c, [[-2.6, 2.4, RZ - 0.001], [-1.9, 2.55, RZ - 0.001], [-1.7, 2.95, RZ - 0.001], [-2.7, 2.95, RZ - 0.001]], "#b8a070", 0)}</g>);
    const pv = 0.07;
    arka.push(<g key="perv">{P(c, [[KX1 - pv, 0, RZ - 0.01], [KX1, 0, RZ - 0.01], [KX1, KH + pv, RZ - 0.01], [KX1 - pv, KH + pv, RZ - 0.01]], "#4a3a28", O, 2)}
      {P(c, [[KX2, 0, RZ - 0.01], [KX2 + pv, 0, RZ - 0.01], [KX2 + pv, KH + pv, RZ - 0.01], [KX2, KH + pv, RZ - 0.01]], "#4a3a28", O, 2)}
      {P(c, [[KX1 - pv, KH, RZ - 0.01], [KX2 + pv, KH, RZ - 0.01], [KX2 + pv, KH + pv, RZ - 0.01], [KX1 - pv, KH + pv, RZ - 0.01]], "#4a3a28", O, 2)}</g>);
    // tezgâh arkası raflar
    const raf: React.ReactNode[] = [];
    raf.push(<g key="dolap">{Kutu(c, 0.95, 2.75, 0, 0.9, RZ - 0.42, RZ, { tum: "#7a5230", on: "#8a5e36", ust: "#9a6e44" }, 2.5)}</g>);
    for (let k = 0; k < 4; k++) { const x1 = 0.95 + k * 0.45; raf.push(<g key={`ck${k}`}>{P(c, [[x1 + 0.04, 0.12, RZ - 0.425], [x1 + 0.41, 0.12, RZ - 0.425], [x1 + 0.41, 0.82, RZ - 0.425], [x1 + 0.04, 0.82, RZ - 0.425]], "none", "#5a3a20", 2)}</g>); }
    RAF_Y.forEach((y, r) => {
      raf.push(<g key={`r${r}`}>{Kutu(c, 0.95, 2.75, y - 0.035, y, RZ - 0.32, RZ, { tum: "#7a5230", on: "#5a3a20", ust: "#9a6e44" }, 2)}</g>);
      let x = 1.0;
      let i = 0;
      while (x < 2.68) {
        const tip = (r * 7 + i * 3) % 5;
        const w = 0.8 * (tip === 0 ? 0.11 : tip === 1 ? 0.08 : tip === 2 ? 0.13 : 0.09);   // gerçek ölçek (çay paketi ~9 cm)
        const h = 0.8 * (tip === 0 ? 0.24 : tip === 1 ? 0.18 : tip === 2 ? 0.16 : tip === 3 ? 0.27 : 0.12);
        const renk = URUN_RENK[(r * 3 + i * 5) % URUN_RENK.length];
        const z1 = RZ - 0.28;
        if (tip === 1 || tip === 4) {
          // kavanoz / konserve: önden yuvarlatılmış (billboard)
          const o: V3 = [x + w / 2, y + h, z1 + 0.05];
          raf.push(Bb(c, o, (
            <g>
              <rect x={-w * 50} y={0} width={w * 100} height={h * 100} rx={tip === 1 ? 2.5 : 1} fill={tip === 1 ? "#d8e4d4" : "#b8b8b0"} stroke={O} strokeWidth={0.6} opacity={0.95} />
              {tip === 1 ? <rect x={-w * 45} y={h * 35} width={w * 90} height={h * 60} fill={renk} opacity={0.75} /> : <rect x={-w * 50} y={h * 25} width={w * 100} height={h * 50} fill={renk} />}
              {tip === 1 ? <rect x={-w * 52} y={-1.5} width={w * 104} height={3} rx={1} fill="#c8a850" stroke={O} strokeWidth={0.4} /> : null}
              <path d={`M ${-w * 30} ${h * 10} v ${h * 80}`} stroke="#fff" strokeWidth={1.2} opacity={0.45} />
            </g>
          ), `u${r}${i}`));
        } else {
          raf.push(<g key={`u${r}${i}`}>{Kutu(c, x, x + w, y, y + h, z1, z1 + 0.14, { tum: renk, ust: "#e8dcc0" }, 1.2)}</g>);
          if (tip === 0) raf.push(Dz(c, [x + w, y + h * 0.7, z1 - 0.002], ARKA_U, ASAGI, <g><rect x={0} y={0} width={w * 100} height={h * 22} fill="#f2e6c0" /><text x={w * 50} y={h * 17} textAnchor="middle" fontFamily={YAZI} fontWeight={700} fontSize={h * 16} fill="#5a1a10">ÇAY</text></g>, `ut${r}${i}`));
        }
        x += w + 0.018;
        i++;
      }
    });
    arka.push(<g key="raf">{raf}</g>);
    // duvar saati (raf üstü) + yaprak takvim + nazar boncuğu + eski reklam levhası (teneke, uydurma)
    arka.push(<g key="saat">{Dz(c, [0.72, 2.62, RZ - 0.01], ARKA_U, ASAGI, (() => {
      const dk = (T / 60) * 360 + 50, sa = 300 + T * 0.5;
      return <g><circle cx={22} cy={22} r={21} fill="#f2ead2" stroke="#5a3a20" strokeWidth={3} />{new Array(12).fill(0).map((_, i) => <path key={i} d={`M ${22 + 17 * Math.sin(i * 0.5236)} ${22 - 17 * Math.cos(i * 0.5236)} L ${22 + 19 * Math.sin(i * 0.5236)} ${22 - 19 * Math.cos(i * 0.5236)}`} stroke={O} strokeWidth={1} />)}
        <path d={`M 22 22 L ${22 + 10 * Math.sin((sa * Math.PI) / 180)} ${22 - 10 * Math.cos((sa * Math.PI) / 180)}`} stroke={O} strokeWidth={2} strokeLinecap="round" />
        <path d={`M 22 22 L ${22 + 15 * Math.sin((dk * Math.PI) / 180)} ${22 - 15 * Math.cos((dk * Math.PI) / 180)}`} stroke={O} strokeWidth={1.2} strokeLinecap="round" /></g>;
    })(), "saatY")}</g>);
    // yaprak takvim: kalın blok, büyük gün rakamı; takvim>0: üst yapraklar koparak savrulur (depo kapısının rüzgârı)
    const tk = cl(kf1(s.takvim, T, 0));
    arka.push(<g key="takvim">{Dz(c, [-0.2, 1.92, RZ - 0.012], ARKA_U, ASAGI, (
      <g>
        <rect x={0} y={0} width={30} height={8} fill="#b8302a" stroke={O} strokeWidth={0.6} />
        <text x={15} y={6} textAnchor="middle" fontFamily={YAZI} fontSize={4.4} fill="#f2e6c8" fontWeight={700}>BAKKAL</text>
        <rect x={0.8} y={8} width={28.4} height={34} fill="#f4eee0" stroke={O} strokeWidth={0.6} />
        <path d="M 0.8 42 h 28.4 M 0.8 43 h 28.4" stroke="#c8c0a8" strokeWidth={0.5} />
        <text x={15} y={14} textAnchor="middle" fontFamily={YAZI} fontSize={4} fill="#2a2a2a">KASIM</text>
        <text x={15} y={33} textAnchor="middle" fontFamily={YAZI} fontSize={17} fill="#b8302a" fontWeight={700}>13</text>
        <text x={15} y={39.5} textAnchor="middle" fontFamily={YAZI} fontSize={3.6} fill="#2a2a2a">PERŞEMBE</text>
      </g>
    ), "takY")}</g>);
    if (tk > 0.001 && tk < 0.999) {
      // savrulan yapraklar: kapının açıldığı yönden (−x) savrulup süzülerek düşer
      const yap: React.ReactNode[] = [];
      for (let i = 0; i < 4; i++) {
        const u = cl(tk * 1.25 - i * 0.08);
        if (u <= 0) continue;
        const x = -0.35 + u * (0.45 + i * 0.2) + Math.sin(u * 7 + i) * 0.08, y = 1.7 - u * (1.5 + i * 0.1) + Math.sin(u * 9 + i * 2) * 0.05, z = RZ - 0.05 - u * (0.6 + i * 0.25);
        if (y < 0.02) continue;
        yap.push(Bb(c, [x, y, z], <g transform={`rotate(${(u * 520 + i * 70).toFixed(1)}) scale(${(0.4 + 0.6 * Math.abs(Math.cos(u * 11 + i))).toFixed(2)} 1)`}><rect x={-14} y={-16} width={28} height={32} fill="#f4eee0" stroke={O} strokeWidth={0.6} /><text x={0} y={6} textAnchor="middle" fontFamily={YAZI} fontSize={14} fill="#b8302a">{12 - i}</text></g>, `yp${i}`));
      }
      arka.push(<g key="yaprak">{yap}</g>);
    }
    // teneke reklam levhası (uydurma: "GAZOZ") depo kapısının sağında
    arka.push(<g key="lev">{Dz(c, [-1.85, 2.45, RZ - 0.01], ARKA_U, ASAGI, (
      <g><rect x={0} y={0} width={60} height={30} rx={3} fill="#e8c838" stroke={O} strokeWidth={1} /><rect x={3} y={3} width={54} height={24} rx={2} fill="none" stroke="#b8302a" strokeWidth={1.2} />
        <text x={30} y={20} textAnchor="middle" fontFamily={YAZI} fontStyle="italic" fontWeight={700} fontSize={13} fill="#b8302a">Gazoz</text>
        <path d="M 46 4 l 8 8 M 6 26 l 6 -4" stroke="#8a7a40" strokeWidth={1} opacity={0.6} /></g>
    ), "levY")}</g>);
  }

  // ---------------- ön duvar (sokak kapısı + vitrinler); yalnız güneye bakınca anlamlı
  if (ileri[1] < 0.35) {
    const dlk = [c.q([[-1.2, 0, 0], [-0.3, 0, 0], [-0.3, 2.1, 0], [-1.2, 2.1, 0]]), c.q([[0.2, 0.85, 0], [2.5, 0.85, 0], [2.5, 2.3, 0], [0.2, 2.3, 0]]), c.q([[-2.5, 0.9, 0], [-1.6, 0.9, 0], [-1.6, 2.2, 0], [-2.5, 2.2, 0]])].join(" ");
    const w1 = c.q([[-RX, 0, 0], [RX, 0, 0], [RX, 1.2, 0], [-RX, 1.2, 0]]), w2 = c.q([[-RX, 1.2, 0], [RX, 1.2, 0], [RX, TAV, 0], [-RX, TAV, 0]]);
    arka.push(<g key="on"><path d={`${w1} ${dlk}`} fill="#5f8a7e" fillRule="evenodd" /><path d={`${w2} ${dlk}`} fill="#e6dcbe" fillRule="evenodd" />
      {/* vitrin çerçeveleri + camın üstünde ters okunan boya yazı */}
      {P(c, [[0.2, 0.85, 0.01], [2.5, 0.85, 0.01], [2.5, 2.3, 0.01], [0.2, 2.3, 0.01]], "rgba(200,220,255,0.12)", "#5a3a20", 5)}
      {P(c, [[1.33, 0.85, 0.01], [1.37, 0.85, 0.01], [1.37, 2.3, 0.01], [1.33, 2.3, 0.01]], "#5a3a20", 0)}
      {P(c, [[-2.5, 0.9, 0.01], [-1.6, 0.9, 0.01], [-1.6, 2.2, 0.01], [-2.5, 2.2, 0.01]], "rgba(200,220,255,0.12)", "#5a3a20", 5)}
    </g>);
  }

  // ================================================================ NESNELER
  const nes: Nesne2D[] = [];
  // tezgâh
  {
    const g: React.ReactNode[] = [];
    g.push(<g key="gv">{Kutu(c, 1.0, 2.65, 0, 0.9, 2.0, 2.6, { on: "#8a5a32", sol: "#7a4e2a", sag: "#7a4e2a", ust: "#9a6a3e", arka: "#6a4424" }, 2.8)}</g>);
    // ön yüz tabla çıtaları (kaplama paneller)
    for (let k = 0; k < 4; k++) { const x1 = 1.06 + k * 0.4; g.push(<g key={`tp${k}`}>{P(c, [[x1, 0.12, 1.998], [x1 + 0.34, 0.12, 1.998], [x1 + 0.34, 0.8, 1.998], [x1, 0.8, 1.998]], "#7e5230", "#5a3a20", 2)}</g>); }
    g.push(<g key="ust">{Kutu(c, 0.97, 2.68, 0.9, 0.95, 1.97, 2.63, { tum: "#a8784a", ust: "#b8885a", on: "#6a4424" }, 2.4)}</g>);
    // batı uçta çakılı şişe açacağı (yan yüzde, x = 1.0)
    g.push(<g key="acak">{Dz(c, [0.995, 0.88, 2.22], [0, 0, 1], ASAGI, <g><rect x={0} y={0} width={9} height={4} rx={1} fill="#9a9a92" stroke={O} strokeWidth={0.7} /><path d="M 2 4 q 2.5 5 5 0" fill="#3a3a38" stroke={O} strokeWidth={0.6} /><circle cx={1.6} cy={2} r={0.7} fill="#5a5a52" /><circle cx={7.4} cy={2} r={0.7} fill="#5a5a52" /></g>, "acY")}</g>);
    // cam şekerlik (tezgâh ortası-doğu): ahşap çerçeve + cam, içinde renkli şekerler
    g.push(<g key="sek">{Kutu(c, 1.85, 2.45, 0.95, 1.28, 2.1, 2.5, { tum: "rgba(210,230,235,0.35)", ust: "rgba(230,240,245,0.4)" }, 2)}</g>);
    for (let i = 0; i < 18; i++) { const x = 1.9 + random(`s${i}`) * 0.5, z = 2.14 + random(`sz${i}`) * 0.32, y = 0.97 + random(`sy${i}`) * 0.08; g.push(Bb(c, [x, y, z], <circle r={2.2} fill={URUN_RENK[i % 8]} stroke={O} strokeWidth={0.4} />, `se${i}`)); }
    // terazi (kefeli, batı uç) + kavanoz sırası + defter + el radyosu
    g.push(<g key="ter">{Kutu(c, 1.12, 1.42, 0.95, 1.03, 2.12, 2.4, { tum: "#c8c0a8", on: "#b8b098" }, 1.6)}</g>);
    g.push(Bb(c, [1.27, 1.03, 2.26], <g><rect x={-2} y={-14} width={4} height={14} fill="#6a6a62" /><ellipse cx={0} cy={-15} rx={13} ry={3.2} fill="#d8b868" stroke={O} strokeWidth={0.6} /><circle cx={0} cy={-6} r={5} fill="#f4f0e4" stroke={O} strokeWidth={0.6} /><path d="M 0 -6 l 3 -3" stroke="#b8302a" strokeWidth={0.6} /></g>, "terB"));
    [[1.55, "#c8302a"], [1.66, "#e8b830"], [1.77, "#3a8a4a"]].forEach(([x, r], i) => g.push(Bb(c, [x as number, 0.95, 2.48], <g><rect x={-4.6} y={-16} width={9.2} height={16} rx={1.6} fill="#dfe8e0" stroke={O} strokeWidth={0.5} opacity={0.9} /><rect x={-4} y={-11} width={8} height={10.5} rx={1} fill={r as string} opacity={0.8} /><rect x={-5} y={-17.5} width={10} height={2.4} rx={0.8} fill="#c8a850" stroke={O} strokeWidth={0.4} /></g>, `kv${i}`)));
    g.push(<g key="def">{P(c, [[1.9, 0.951, 2.05], [2.2, 0.951, 2.05], [2.2, 0.951, 2.25], [1.9, 0.951, 2.25]], "#3a4a6a", O, 1.5)}{P(c, [[1.92, 0.953, 2.07], [2.18, 0.953, 2.07], [2.18, 0.953, 2.12], [1.92, 0.953, 2.12]], "#e8e0c8", 0)}</g>);
    const rd = kf1(s.radyo, T, 1);
    // 80'ler masa radyosu (ahşap kasa, kumaş hoparlör, kadran camı, iki düğme, sap, anten): tezgâhın doğu ucunda, ön kenara yakın
    {
      const rx1 = 1.45, rx2 = 1.79, ry2 = 0.95 + 0.21, rz1 = 2.06, rz2 = 2.22;
      g.push(<g key="rad">{Kutu(c, rx1, rx2, 0.95, ry2, rz1, rz2, { tum: "#6a3a22", on: "#7a4428", ust: "#5a2e1a" }, 1.6)}</g>);
      g.push(Dz(c, [rx2, ry2 - 0.015, rz1 - 0.002], ARKA_U, ASAGI, <g>
        <rect x={2} y={1.5} width={14} height={15} rx={1.5} fill="#b8a27a" stroke={O} strokeWidth={0.5} />
        {new Array(7).fill(0).map((_, i) => <path key={i} d={`M 3 ${3 + i * 2} h 12`} stroke="#8a7452" strokeWidth={0.5} />)}
        <rect x={18} y={2} width={13} height={7} rx={1} fill={rd > 0.5 ? "#ffd88a" : "#4a3a26"} stroke={O} strokeWidth={0.5} />
        {new Array(6).fill(0).map((_, i) => <path key={`d${i}`} d={`M ${19.5 + i * 2} 3 v 2`} stroke="#6a4a20" strokeWidth={0.35} />)}
        <path d="M 26 2.5 v 6" stroke="#c0282a" strokeWidth={0.6} />
        <circle cx={21} cy={13} r={2.4} fill="#e8dcc0" stroke={O} strokeWidth={0.5} /><circle cx={28} cy={13} r={2.4} fill="#e8dcc0" stroke={O} strokeWidth={0.5} />
      </g>, "radY"));
      { const d = c.cz([rx1 + 0.05, ry2, (rz1 + rz2) / 2], [rx1 + 0.05, ry2 + 0.05, (rz1 + rz2) / 2]); const d2 = c.cz([rx2 - 0.05, ry2, (rz1 + rz2) / 2], [rx2 - 0.05, ry2 + 0.05, (rz1 + rz2) / 2]); const d3 = c.cz([rx1 + 0.05, ry2 + 0.05, (rz1 + rz2) / 2], [rx2 - 0.05, ry2 + 0.05, (rz1 + rz2) / 2]);
        if (d && d2 && d3) g.push(<path key="sap" d={`${d} ${d2} ${d3}`} stroke="#2a1a12" strokeWidth={2.2} fill="none" />); }
      { const d = c.cz([rx2 - 0.03, ry2, rz2 - 0.03], [rx2 + 0.08, ry2 + 0.36, rz2 + 0.06]); if (d) g.push(<path key="ant" d={d} stroke="#9a9a98" strokeWidth={1.4} />); }
    }
    // açık şişe tezgâhta (vuruş 21'den sonra)
    if (kf1(s.tezgahSise, T, 0) > 0.5) g.push(Bb(c, [1.2, 0.95, 2.18], <g><path d="M -3 0 L -3 -11 Q -3 -14 -1.4 -15.4 L -1.2 -19 L 1.2 -19 L 1.4 -15.4 Q 3 -14 3 -11 L 3 0 Z" fill="#cfe0d4" stroke={O} strokeWidth={0.5} /><rect x={-3} y={-8} width={6} height={3.4} fill="#e8dcb4" /><rect x={-3} y={-8} width={6} height={0.8} fill="#2f6fa8" /><rect x={-2.6} y={-3} width={5.2} height={2.6} fill="#9a8458" opacity={0.7} /></g>, "sise"));
    nes.push({ d: c.d(1.8, 0.6, 2.3), n: <g>{g}</g>, ad: "tezgah" });
  }
  // buzdolabı (ahşap kasa, camlı kapı; içinde gazoz + su şişeleri; iç ışık)
  {
    const g: React.ReactNode[] = [];
    const X1 = 0.05, X2 = 0.95, Z1 = 3.5, Z2 = 4.15, Y2 = 1.9;
    g.push(<g key="kasa">{Kutu(c, X1, X2, 0, Y2, Z1, Z2, { tum: "#8a5a32", on: "#9a6a3e", ust: "#7a4e2a" }, 2.8)}</g>);
    // iç (cam/delik): aydınlık, raflar, şişeler
    const ic: V3[] = [[0.12, 0.25, Z1 - 0.002], [0.88, 0.25, Z1 - 0.002], [0.88, 1.7, Z1 - 0.002], [0.12, 1.7, Z1 - 0.002]];
    const kamIc = c.k.z > 3.45 && c.k.z < 4.15 && c.k.x > 0.05 && c.k.x < 0.95;   // kamera dolabın içinde: iç panel/raflar çizilmez (ön plan katmanı çizer)
    const icD = kamIc ? null : c.q(ic);
    const isik = 0.55 + 0.45 * amp;
    if (icD) {
      g.push(<path key="ic" d={icD} fill={`rgba(${Math.round(200 + 40 * isik)},${Math.round(220 + 30 * isik)},255,1)`} stroke={O} strokeWidth={2} />);
      [0.62, 1.08, 1.5].forEach((y, r) => {
        g.push(<g key={`fr${r}`}>{P(c, [[0.12, y, Z1 - 0.003], [0.88, y, Z1 - 0.003], [0.88, y + 0.02, Z1 - 0.003], [0.12, y + 0.02, Z1 - 0.003]], "#9aa6b0", 0)}</g>);
        for (let i = 0; i < 6; i++) {
          const x = 0.18 + i * 0.125, yesil = (r + i) % 3 !== 0;
          g.push(Bb(c, [x, y + 0.02, Z1 + 0.15], <g><path d="M -3.2 0 L -3.2 -14 Q -3.2 -17 -1.5 -18.5 L -1.2 -24 L 1.2 -24 L 1.5 -18.5 Q 3.2 -17 3.2 -14 L 3.2 0 Z" fill={yesil ? "#5aa06a" : "#d8e8dc"} stroke={O} strokeWidth={0.5} opacity={0.95} /><rect x={-3.2} y={-10} width={6.4} height={4} fill={yesil ? "#e8d8a8" : "#e8dcb4"} /><rect x={-1.5} y={-26} width={3} height={2} fill="#c8c4b8" /></g>, `bs${r}${i}`));
        }
      });
    }
    // camlı kapı (menteşe x 0.05; odaya, −z'ye açılır)
    const th = buzA * 1.75;
    const ex = X1 + 0.9 * Math.cos(th), ez = Z1 - 0.9 * Math.sin(th);
    const kapi: V3[] = [[X1, 0.12, Z1 - 0.01], [ex, 0.12, ez - 0.01], [ex, 1.82, ez - 0.01], [X1, 1.82, Z1 - 0.01]];
    const kD = c.q(kapi);
    const kap: React.ReactNode[] = [];
    if (kD) {
      kap.push(<path key="kf" d={kD} fill="rgba(200,228,240,0.28)" stroke="#6a4424" strokeWidth={7} strokeLinejoin="round" />);
      kap.push(<path key="kf2" d={kD} fill="none" stroke={O} strokeWidth={1.6} />);
      // cam parlaması (çapraz) + üstte boya yazı
      const m = (u: number, y: number): V3 => [X1 + (ex - X1) * u, y, Z1 - 0.012 + (ez - Z1) * u];
      const pd = c.q([m(0.15, 1.65), m(0.3, 1.65), m(0.12, 0.35), m(0.03, 0.35)]);
      if (pd) kap.push(<path key="pr" d={pd} fill="#ffffff" opacity={0.22} />);
      const pd2 = c.q([m(0.5, 1.7), m(0.56, 1.7), m(0.38, 0.6), m(0.32, 0.6)]);
      if (pd2) kap.push(<path key="pr2" d={pd2} fill="#ffffff" opacity={0.16} />);
      kap.push(Dz(c, m(0.88, 1.78), [-(ex - X1) / 0.9, 0, -(ez - Z1) / 0.9], ASAGI, <text x={33} y={7} textAnchor="middle" fontFamily={YAZI} fontStyle="italic" fontWeight={700} fontSize={7.5} fill="#c8302a" opacity={0.85}>Buz Gibi</text>, "bgY"));
      // kulp
      const kl = c.cz(m(0.9, 1.15), m(0.9, 0.85));
      if (kl) kap.push(<path key="kl" d={kl} stroke="#c8c4b8" strokeWidth={4} strokeLinecap="round" />);
    }
    // kapı kapalıyken kasayla tek nesne; açıkken kapı ayrı derinlikte (Ece'nin önüne/arkasına doğru sıralanır)
    if (buzA < 0.02) g.push(<g key="kapi">{kap}</g>);
    else nes.push({ d: c.d((X1 + ex) / 2, 1.0, (Z1 + ez) / 2) - 0.02, n: <g>{kap}</g>, ad: "buzKapi" });
    // tepede teneke levha
    g.push(Dz(c, [0.85, 2.1, Z1 + 0.05], ARKA_U, ASAGI, <g><rect x={0} y={0} width={70} height={16} rx={2} fill="#2f6fa8" stroke={O} strokeWidth={0.8} /><text x={35} y={12} textAnchor="middle" fontFamily={YAZI} fontWeight={700} fontSize={10} fill="#f2e6c8">SOĞUK</text></g>, "lvY"));
    nes.push({ d: c.d(0.5, 1.0, 3.8), n: <g>{g}</g>, ad: "buzdolabi" });
    // soğuk buhar: kapı açılınca ağızdan dökülür (aşağı akar), sonra dağılır
    const bh = kf1(s.buhar, T, 0);
    if (bh > 0.01) {
      const bb: React.ReactNode[] = [];
      for (let i = 0; i < 9; i++) {
        const u = (T * 0.35 + i / 9) % 1;
        const x = 0.15 + (i / 9) * 0.7, y = 1.5 - u * 1.2, z = Z1 - 0.1 - u * 0.5;
        bb.push(Bb(c, [x, y, z], <ellipse rx={12 + u * 18} ry={7 + u * 8} fill="#eef6ff" opacity={bh * 0.32 * (1 - u)} />, `bh${i}`));
      }
      nes.push({ d: c.d(0.5, 1.0, Z1 - 0.35), n: <g filter="url(#bk80bh)"><defs><filter id="bk80bh"><feGaussianBlur stdDeviation={6} /></filter></defs>{bb}</g>, ad: "buhar" });
    }
  }
  // köşe: gazoz kasaları (üst üste), bulgur çuvalları, ön-sol meyve kasası
  {
    const g: React.ReactNode[] = [];
    [[0, 0], [0, 1], [1, 0]].forEach(([k, kat], i) => {
      const x1 = -2.72 + k * 0.48, z1 = 3.3, y1 = kat * 0.32;
      g.push(<g key={`gk${i}`}>{Kutu(c, x1, x1 + 0.44, y1, y1 + 0.3, z1, z1 + 0.62, { tum: "#c8302a", on: "#b82820", ust: "#2a1a12" }, 2)}</g>);
      for (let b = 0; b < 4; b++) g.push(Bb(c, [x1 + 0.07 + b * 0.1, y1 + 0.3, z1 + 0.08], <g><path d="M -2.6 0 L -2.6 -6 Q -2.6 -8 -1.2 -9 L -1 -13 L 1 -13 L 1.2 -9 Q 2.6 -8 2.6 -6 L 2.6 0 Z" fill="#5aa06a" stroke={O} strokeWidth={0.4} /><rect x={-1.3} y={-14} width={2.6} height={1.4} fill="#c8c4b8" /></g>, `gb${i}${b}`));
    });
    nes.push({ d: c.d(-2.3, 0.4, 3.6), n: <g>{g}</g>, ad: "kasa" });
    // tezgâhın önünde, doğu ucunda yere konmuş iki gazoz kasası (biri dolu, üstteki boş şişeli)
    const g2: React.ReactNode[] = [];
    [0, 1].forEach((kat) => {
      const x1 = 2.15, z1 = 1.45, y1 = kat * 0.3;
      g2.push(<g key={`yk${kat}`}>{Kutu(c, x1, x1 + 0.44, y1, y1 + 0.28, z1, z1 + 0.5, { tum: kat ? "#d0a030" : "#c8302a", on: kat ? "#b88a22" : "#b82820", ust: "#2a1a12" }, 2)}</g>);
      g2.push(Dz(c, [x1 + 0.44, y1 + 0.2, z1 - 0.002], ARKA_U, ASAGI, <g><text x={22} y={10} textAnchor="middle" fontFamily={YAZI} fontStyle="italic" fontWeight={700} fontSize={9} fill="#f4ecd8">Gazoz</text></g>, `ykt${kat}`));
      for (let b = 0; b < 4; b++) g2.push(Bb(c, [x1 + 0.07 + b * 0.1, y1 + 0.28, z1 + 0.06], <g><path d="M -2.6 0 L -2.6 -6 Q -2.6 -8 -1.2 -9 L -1 -13 L 1 -13 L 1.2 -9 Q 2.6 -8 2.6 -6 L 2.6 0 Z" fill={kat ? "#cfe0d4" : "#5aa06a"} stroke={O} strokeWidth={0.4} opacity={kat ? 0.8 : 1} /><rect x={-1.3} y={-14} width={2.6} height={1.4} fill="#c8c4b8" /></g>, `yb${kat}${b}`));
    });
    nes.push({ d: c.d(2.37, 0.3, 1.7), n: <g>{g2}</g>, ad: "kasa2" });
    const cv: React.ReactNode[] = [];
    [[-2.45, 1.55, "#d8c8a0"], [-2.15, 1.85, "#e0d0a8"]].forEach(([x, z, r], i) => cv.push(Bb(c, [x as number, 0, z as number], <g><path d="M -18 0 Q -22 -30 -14 -48 Q -6 -56 0 -52 Q 8 -58 14 -48 Q 22 -30 18 0 Z" fill={r as string} stroke={O} strokeWidth={0.8} /><path d="M -14 -48 Q 0 -40 14 -48" stroke="#a89870" strokeWidth={1} fill="none" /><text x={0} y={-22} textAnchor="middle" fontFamily={YAZI} fontSize={6} fill="#6a4a2a" fontWeight={700}>BULGUR</text><path d="M -10 -45 Q 0 -35 10 -45 Q 0 -44 -10 -45" fill="#c8a868" /></g>, `cv${i}`)));
    nes.push({ d: c.d(-2.3, 0.3, 1.7), n: <g>{cv}</g>, ad: "cuval" });
    const mk: React.ReactNode[] = [Kutu(c, 1.9, 2.6, 0, 0.42, 0.35, 0.85, { tum: "#b8884a", ust: "#3a2a1a", on: "#a8783e" }, 2, "mk")];
    for (let i = 0; i < 10; i++) mk.push(Bb(c, [1.98 + (i % 5) * 0.13, 0.42, 0.45 + Math.floor(i / 5) * 0.22], <circle cy={-4} r={4.6} fill={i % 3 ? "#e8a030" : "#c83a2a"} stroke={O} strokeWidth={0.5} />, `mk${i}`));
    nes.push({ d: c.d(2.25, 0.3, 0.6), n: <g>{mk}</g>, ad: "meyve" });
  }
  // ampul + kordon (tavandan), titrer/sallanır
  {
    const ust: V3 = [AMPUL[0], TAV, AMPUL[2]];
    const kd = c.cz(ust, [ampul[0], ampul[1] + 0.06, ampul[2]]);
    const ap = c.p(...ampul);
    const r = 0.045 * c.olcek(ap[2]);
    const n = (
      <g>
        {kd ? <path d={kd} stroke="#1a1410" strokeWidth={2.4} /> : null}
        {ap[2] > 0.1 ? <g>
          <rect x={ap[0] - r * 0.55} y={ap[1] - r * 1.9} width={r * 1.1} height={r * 0.9} fill="#3a3028" stroke={O} strokeWidth={1.5} />
          <circle cx={ap[0]} cy={ap[1]} r={r} fill={amp > 0.05 ? `rgb(255,${Math.round(220 + 30 * amp)},${Math.round(140 + 80 * amp)})` : "#8a8478"} stroke={O} strokeWidth={1.5} opacity={0.95} />
        </g> : null}
      </g>
    );
    nes.push({ d: ap[2], n, ad: "ampul" });
  }

  // ================================================================ ÖN PLAN (kamera buzdolabının içindeyse: iç duvarlar + bulanık şişeler)
  let on: React.ReactNode = null;
  if (c.k.z > 3.52 && c.k.z < 4.15 && c.k.x > 0.05 && c.k.x < 0.95) {
    const acik = c.q([[0.12, 0.25, 3.5], [0.88, 0.25, 3.5], [0.88, 1.7, 3.5], [0.12, 1.7, 3.5]]);
    on = (
      <g>
        <defs><filter id="bk80ob"><feGaussianBlur stdDeviation={14} /></filter></defs>
        {acik ? <path d={`M -200 -200 H 1280 V 2120 H -200 Z ${acik}`} fill="#cfdcea" fillRule="evenodd" /> : null}
        {/* ekran uzayında ön plan: iki yanda bulanık şişeler + alt raf teli (alan derinliği), soğuk ton */}
        <g filter="url(#bk80ob)">
          {[[-40, 1, "#4f8f60"], [120, 1.15, "#c8dccc"], [930, 1.1, "#4f8f60"], [1080, 0.95, "#c8dccc"]].map(([x, k, r], i) => (
            <g key={`ekb${i}`} transform={`translate(${x} 2000) scale(${k})`}><path d="M -110 0 L -110 -560 Q -110 -680 -50 -740 L -40 -960 L 40 -960 L 50 -740 Q 110 -680 110 -560 L 110 0 Z" fill={r as string} opacity={0.85} /><rect x={-110} y={-420} width={220} height={130} fill="#e8d8a8" opacity={0.8} /></g>
          ))}
          <rect x={-100} y={1760} width={1280} height={40} fill="#9aa6b0" opacity={0.9} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => <rect key={`tl${i}`} x={i * 100 - 20} y={1700} width={14} height={260} fill="#8a96a0" opacity={0.6} />)}
        </g>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#9cc8ff" opacity={0.1} />
        <g filter="url(#bk80ob)">
          {[[-0.0, 0.92], [0.13, 0.95], [0.86, 0.9], [0.99, 0.93]].map(([x, y], i) => Bb(c, [0.06 + x * 0.88, 1.08, 3.62 + (i % 2) * 0.05], <g><path d="M -3.2 0 L -3.2 -14 Q -3.2 -17 -1.5 -18.5 L -1.2 -24 L 1.2 -24 L 1.5 -18.5 Q 3.2 -17 3.2 -14 L 3.2 0 Z" fill={i % 2 ? "#5aa06a" : "#d8e8dc"} opacity={0.9} /></g>, `ob${i}`))}
        </g>
      </g>
    );
  }

  // ================================================================ IŞIK
  const kay: Isik2D[] = [];
  const tit = amp * (0.96 + 0.04 * Math.sin(T * 47) * Math.sin(T * 13));
  kay.push({ tur: "nokta", p: ampul, r: 3.0, guc: 1.05 * tit });
  kay.push({ tur: "nokta", p: [ampul[0], 0.2, ampul[2]], r: 2.6, guc: 0.55 * tit, elips: 0.5 });
  // vitrinden soğuk akşam dolgusu
  kay.push({ tur: "poli", pts: [[0.2, 0.85, 0.05], [2.5, 0.85, 0.05], [2.7, 0.0, 1.6], [0.0, 0.0, 1.6]], guc: 0.22, bulanik: 30 });
  kay.push({ tur: "poli", pts: [[-1.2, 0, 0.05], [-0.3, 0, 0.05], [0.0, 0, 1.4], [-1.4, 0, 1.4]], guc: 0.18, bulanik: 30 });
  if (ileri[1] < 0.35) kay.push({ tur: "poli", pts: [[-12, -1, -8], [12, -1, -8], [12, 12, -8], [-12, 12, -8]], guc: 1, bulanik: 6 });
  // buzdolabı iç ışığı (soğuk); kapı açıkken önüne düşer
  // kamera buzdolabının içindeyse iç ışık kadrajı kaplar (beyaz patlama): yalnız ağızdan odaya düşen soğuk ışık kalır
  const kamBuz = c.k.z > 3.45 && c.k.z < 4.15 && c.k.x > 0.05 && c.k.x < 0.95;
  if (!kamBuz) kay.push({ tur: "poli", pts: [[0.12, 0.25, 3.49], [0.88, 0.25, 3.49], [0.88, 1.7, 3.49], [0.12, 1.7, 3.49]], guc: 0.85, bulanik: 6 });
  kay.push({ tur: "nokta", p: kamBuz ? [0.5, 1.2, 3.0] : [0.5, 1.0, 3.3], r: kamBuz ? 1.1 : 0.9 + 1.3 * buzA, guc: kamBuz ? 0.35 : 0.25 + 0.6 * buzA });
  if (s.radyo !== undefined || true) kay.push({ tur: "nokta", p: [1.8, 1.1, 2.04], r: 0.15, guc: 0.6 * kf1(s.radyo, T, 1) });
  // depo ışık sütunu (kapı açıkken): kapı deliği + zemin yamuğu + uzak duvar yaması (ekranda dışbükey zarf)
  if (depoA > 0.05) {
    const g = Math.min(1, depoA * 1.5) * (0.35 + 0.65 * tit);
    kay.push({ tur: "poli", pts: [[KX1, 0.005, RZ], [KX2, 0.005, RZ], [-0.42, 0.005, DZ], [-1.9, 0.005, DZ]], guc: 0.95 * g, bulanik: 14 });
    kay.push({ tur: "poli", pts: [[-1.9, 0, DZ - 0.01], [-0.42, 0, DZ - 0.01], [-0.42, 1.7, DZ - 0.01], [-1.9, 1.7, DZ - 0.01]], guc: 0.85 * g, bulanik: 14 });
    kay.push({ tur: "poli", pts: [[KX1, 0, RZ], [KX2, 0, RZ], [KX2, KH, RZ], [KX1, KH, RZ], [-1.9, 0, DZ], [-0.42, 0, DZ], [-0.42, 1.7, DZ], [-1.9, 1.7, DZ]], guc: 0.75 * g, bulanik: 14, zarf: true });
  }
  const karanlik = Math.max(0, (0.53 + 0.42 * (1 - amp)) * (1 - namlu));
  const parlama: React.ReactNode[] = [];
  // ampul halesi
  {
    const ap = c.p(...ampul);
    if (ap[2] > 0.1 && tit > 0.05) {
      const r = 0.5 * c.olcek(ap[2]);
      parlama.push(<g key="hale"><defs><radialGradient id="bk80hl"><stop offset="0" stopColor="#fff2c8" stopOpacity={0.85} /><stop offset="0.12" stopColor="#ffd890" stopOpacity={0.45} /><stop offset="1" stopColor="#ffb860" stopOpacity={0} /></radialGradient></defs><circle cx={ap[0]} cy={ap[1]} r={r} fill="url(#bk80hl)" opacity={tit} /></g>);
    }
  }
  // ışık sütununda toz
  if (depoA > 0.05 && toz > 0.01) {
    const hz = kf1(s.tozHiz, T, 1);
    const tz: React.ReactNode[] = [];
    for (let i = 0; i < 90; i++) {
      const u = random(`tz${i}`), v = random(`tv${i}`), w = random(`tw${i}`);
      const z = RZ + 0.1 + u * (DZ - RZ - 0.3);
      const yay = (z - RZ) / (DZ - RZ);
      const xm = -1.15 + (v - 0.5) * (0.9 + 0.6 * yay);
      const ym = (1 - yay) * KH * w + yay * 1.7 * w;
      const x = xm + 0.05 * Math.sin(T * 0.4 * hz + i), y = ym + 0.08 * Math.sin(T * 0.3 * hz + i * 1.7) + ((T * 0.03 * hz + i * 0.37) % 0.3) - 0.15;
      const sp = c.p(x, y, z);
      if (sp[2] < 0.1) continue;
      const rr = Math.max(0.8, 0.006 * c.olcek(sp[2]));
      tz.push(<circle key={i} cx={sp[0]} cy={sp[1]} r={rr} fill="#fff0d0" opacity={toz * (0.3 + 0.5 * random(`to${i}`)) * (0.5 + 0.5 * Math.sin(T * 1.3 + i))} />);
    }
    parlama.push(<g key="toz">{tz}</g>);
  }

  // karakter ışığı: ampul (sıcak, tepeden) ya da karanlıkta buzdolabı (soğuk, arkadan)
  const acikIsik = amp > 0.3 || namlu > 0.3;
  return {
    arka: <g>{arka}</g>,
    nesneler: nes,
    on,
    isik: { karanlik, renk: amp > 0.3 ? "#1c130e" : "#0c1220", kaynaklar: kay },
    parlama: <g>{parlama}</g>,
    karakter: {
      hazir: acikIsik
        ? { anahtar: { renk: "#ffe8cc", guc: 0.62, yumusak: 1.3, genis: 0.85, golge: "#6a4a2e" }, dolgu: 0.42, kenar: { aci: -100, renk: "#c8daff", guc: 0.2 }, sekme: { aci: 90, renk: "#c8a878", guc: 0.25 }, hacim: 0.25, ortam: "#e8dcc4" }
        : { anahtar: { renk: "#d8ecff", guc: 0.5, yumusak: 1.2, genis: 0.8, golge: "#2a3448" }, dolgu: 0.2, kenar: { aci: -90, renk: "#dff0ff", guc: 0.5 }, hacim: 0.4, ortam: "#5a6a84" },
      anahtar: () => (acikIsik ? ampul : [0.5, 1.2, 3.4]),
      golge: (w) => {
        if (!acikIsik) return false;
        const dx = w[0] - ampul[0], dz = w[1] - ampul[2], dl = Math.hypot(dx, dz) || 1;
        const lat = (dx / dl) * Math.cos(yawR) + (dz / dl) * -Math.sin(yawR);
        const der = (dx / dl) * ileri[0] + (dz / dl) * ileri[1];
        return { tip: "zemin", yon: (Math.atan2(-der, lat) * 180) / Math.PI, uzun: cl((dl / AMPUL[1]) * 0.6, 0.12, 0.6), koyu: 0.42 * amp, bulanik: 9 };
      },
      pus: false,
    },
    film: "saturate(1.04) contrast(1.04)",
  };
};
void kf;
