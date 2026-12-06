// Kırmızı Düğme · kd2: beyaz oda + dört karakter aynı 3D sahnede (kamera nereden bakarsa oradan çizilir).
// Oda: sets/beyazoda.tsx (perspektifli). kd2 dünyası odaya x aynalamasıyla bağlanır (oda simetrik; el yönleri karakterde doğru kalır).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { V3, Kamera, kamera, norm, lerp, yumus5, ara, proj, zarf, yumusat, yol } from "./uc";
import { POZ0, Poz, poz } from "./kurye";
import { Karakter, TASARIM } from "./karakter";
import { type Kam } from "../sets/beyazoda";

/** kd2 kamerası → oda kamerası (x aynalı) */
export const odaKam = (k: Kamera): Kam => {
  const fx = -k.ileri[0], fy = k.ileri[1], fz = k.ileri[2];
  return {
    x: -k.poz[0], y: k.poz[1], z: k.poz[2],
    yaw: (Math.atan2(fx, fz) * 180) / Math.PI, pitch: (Math.atan2(fy, Math.hypot(fx, fz)) * 180) / Math.PI,
    f: k.f, cx: k.cx, cy: k.cy,
  };
};

// Oda ışığı: kaynağı görünmeyen, yukarıdan ve her yerden gelen soğuk beyaz → yumuşak, tepeden gölge
export const ODA_ISIK: V3 = norm([0.15, 1, 0.35]);

type Yer = { id: string; kok: V3; yaw: number; pz?: (P: Poz) => Poz };
export const YERLESIM: Yer[] = [
  { id: "kurye", kok: [0.75, 0, 3.1], yaw: Math.PI + 0.5 },
  { id: "influencer", kok: [-0.8, 0, 3.3], yaw: Math.PI - 0.6, pz: (P) => poz({ kolL: { on: 0.1, dirsek: 0.4 }, kolR: { on: 0.12, dirsek: 0.45 } }, P) },
  { id: "gobekli", kok: [1.7, 0, 5.6], yaw: Math.PI + 1.1, pz: (P) => poz({ kolL: { yan: 0.26, dirsek: 0.3 }, kolR: { yan: 0.24, dirsek: 0.32 }, bacL: { yan: 0.09 }, bacR: { yan: 0.09 }, belEg: -0.06 }, P) },
  { id: "teyze", kok: [-1.75, 0, 5.8], yaw: Math.PI - 1.2, pz: (P) => poz({ kolL: { on: 0.3, yan: 0.1, ic: 0.55, dirsek: 1.45, burgu: 0.2, kivrim: 0.6 }, kolR: { on: 0.1, dirsek: 0.5 } }, P) },
];

// ---------- Çizgi film odası: düz renkli yüzeyler, köşelerde mürekkep çizgisi, konturlu kaide ----------
const ODA = { x0: -4, x1: 4, y1: 3.6, z0: -2, z1: 10 };
export const KAIDE = { x: 0, z: 4.2, h: 1.0, r: 0.3 };
const MUREKKEP = "#2b2228";
const kamUzay = (k: Kamera, p: V3): V3 => {
  const d: V3 = [p[0] - k.poz[0], p[1] - k.poz[1], p[2] - k.poz[2]];
  return [d[0] * k.sag[0] + d[1] * k.sag[1] + d[2] * k.sag[2], d[0] * k.yuk[0] + d[1] * k.yuk[1] + d[2] * k.yuk[2], d[0] * k.ileri[0] + d[1] * k.ileri[1] + d[2] * k.ileri[2]];
};
/** yakın düzleme göre kırpılmış çokgen → ekran yolu */
const duzlem = (k: Kamera, pts: V3[], kapali = true): string => {
  const NEAR = 0.15;
  const c = pts.map((p) => kamUzay(k, p));
  const out: V3[] = [];
  const n = kapali ? c.length : c.length - 1;
  for (let i = 0; i < n; i++) {
    const a = c[i], b = c[(i + 1) % c.length];
    if (a[2] >= NEAR) out.push(a);
    if ((a[2] >= NEAR) !== (b[2] >= NEAR)) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
  }
  if (!kapali && c[c.length - 1][2] >= NEAR) out.push(c[c.length - 1]);
  if (out.length < (kapali ? 3 : 2)) return "";
  return "M" + out.map((q) => `${(k.cx + (q[0] * k.f) / q[2]).toFixed(1)} ${(k.cy - (q[1] * k.f) / q[2]).toFixed(1)}`).join("L") + (kapali ? "Z" : "");
};

export function OdaArka({ k }: { k: Kamera }) {
  const { x0, x1, y1, z0, z1 } = ODA;
  const yuz: [string, V3[], string][] = [
    ["zemin", [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], "#e4eaee"],
    ["tavan", [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], "#f6f8fa"],
    ["arka", [[x0, 0, z1], [x1, 0, z1], [x1, y1, z1], [x0, y1, z1]], "#f2f5f7"],
    ["on", [[x0, 0, z0], [x1, 0, z0], [x1, y1, z0], [x0, y1, z0]], "#f2f5f7"],
    ["sol", [[x0, 0, z0], [x0, 0, z1], [x0, y1, z1], [x0, y1, z0]], "#eaeff2"],
    ["sag", [[x1, 0, z0], [x1, 0, z1], [x1, y1, z1], [x1, y1, z0]], "#e8edf1"],
  ];
  return (
    <g>
      {yuz.map(([ad, pts, renk]) => { const d = duzlem(k, pts); return d ? <path key={ad} d={d} fill={renk} /> : null; })}
      <OdaUstKatman k={k} />
    </g>
  );
}

/** odanın yüzeylerin üstündeki ayrıntıları: köşe mürekkep çizgileri, tavan ışık panelleri, güvenlik kameraları (final katmanı da yeniden çizer) */
export function OdaUstKatman({ k }: { k: Kamera }) {
  const { x0, x1, y1, z0, z1 } = ODA;
  const kose: [V3, V3][] = [];
  for (const x of [x0, x1]) for (const y of [0, y1]) kose.push([[x, y, z0], [x, y, z1]]);
  for (const z of [z0, z1]) { for (const y of [0, y1]) kose.push([[x0, y, z], [x1, y, z]]); for (const x of [x0, x1]) kose.push([[x, 0, z], [x, y1, z]]); }
  return (
    <g>
      {kose.map(([a, b], i) => { const d = duzlem(k, [a, b], false); return d ? <path key={i} d={d} stroke={MUREKKEP} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} /> : null; })}
      {/* tavanda gömme ışık panelleri (kaynağı belirsiz ışığın tek ipucu) */}
      {[[-1.6, 1.2], [1.6, 1.2], [-1.6, 5.2], [1.6, 5.2], [-1.6, 8.6], [1.6, 8.6]].map(([x, z], i) => {
        const d = duzlem(k, [[x - 0.6, y1 - 0.005, z - 0.45], [x + 0.6, y1 - 0.005, z - 0.45], [x + 0.6, y1 - 0.005, z + 0.45], [x - 0.6, y1 - 0.005, z + 0.45]]);
        return d ? <path key={`t${i}`} d={d} fill="#ffffff" stroke="#d4dde3" strokeWidth={2} /> : null;
      })}
      {/* köşelerde güvenlik kamerası kubbeleri: biri izliyor */}
      {([[3.75, y1 - 0.05, -1.75], [-3.75, y1 - 0.05, 9.75]] as V3[]).map((c, i) => {
        const p = proj(k, c);
        if (p.z < 0.3) return null;
        const r = 0.13 * p.s;
        return (
          <g key={`kam${i}`}>
            <path d={`M ${p.x - r} ${p.y} A ${r} ${r} 0 0 0 ${p.x + r} ${p.y} Z`} fill="#1c1f24" stroke={MUREKKEP} strokeWidth={2} />
            <circle cx={p.x} cy={p.y + r * 0.45} r={r * 0.22} fill="#3a4250" />
            <circle cx={p.x + r * 0.55} cy={p.y + r * 0.2} r={Math.max(1.5, r * 0.08)} fill="#ff2a2a" />
          </g>
        );
      })}
    </g>
  );
}

export function Kaide({ k, uid, batma = 0, sayi = "001" }: { k: Kamera; uid: string; batma?: number; sayi?: string }) {
  const { x, z, h: h0, r } = KAIDE;
  const halka0 = (y: number, rr: number) => Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * Math.PI * 2; return proj(k, [x + Math.cos(t) * rr, y, z + Math.sin(t) * rr]); });
  // gömülme: gövde yerin altına iner; zeminde kapanan dairesel derz kalır
  const yolH = (pts: { x: number; y: number }[]) => "M" + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L") + "Z";
  const kapandi = batma >= h0 + 0.08;
  const kuyu = batma > 0 ? (
    <g>
      {/* zeminde dairesel kapak çerçevesi; kaide inerken içi karanlık kuyu, inince kapak kapanır (ince çift derz kalır) */}
      <path d={yolH(halka0(0.002, r + 0.06))} fill="#eef1f3" stroke={MUREKKEP} strokeWidth={kapandi ? 1.4 : 2} opacity={kapandi ? 0.55 : 1} />
      {!kapandi && <path d={yolH(halka0(0.002, r + 0.025))} fill="#140d0f" stroke={MUREKKEP} strokeWidth={2} />}
      {!kapandi && <path d={yolH(halka0(-0.06, r + 0.02))} fill="none" stroke="#3a2a2f" strokeWidth={1.5} opacity={0.8} />}
      {kapandi && <path d={yolH(halka0(0.002, r + 0.025))} fill="none" stroke={MUREKKEP} strokeWidth={1.1} opacity={0.45} />}
    </g>
  ) : null;
  if (h0 + 0.07 - batma <= 0.01) return kuyu;
  const h = h0 - batma;
  const halkaP = (y: number, rr: number) => halka0(Math.max(0, y), rr);
  const yolE = (pts: { x: number; y: number }[]) => "M" + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L") + "Z";
  const alt = halkaP(0, r), ust = halkaP(h, r);
  // silindir gövdesi: iki elipsin dışbükey zarfı
  const govde = yumusat(zarf([...alt, ...ust]), 1);
  const s = proj(k, [x, h, z]).s;
  const w = Math.max(2, 0.0055 * s);
  const b0 = halkaP(h + 0.004, 0.16), b1 = halkaP(h + 0.07, 0.15);
  const buton = zarf([...b0, ...b1]);
  // kameraya göre gölgeli yarı: ışık yukarıdan ve hafif soldan
  const xs = govde.map((p) => p.x), gx0 = Math.min(...xs), gx1 = Math.max(...xs);
  const cid = `${uid}-kaide`;
  const lcdM: V3 = [x, 0.6, z - r];
  const lcdGor = proj(k, lcdM).z < proj(k, [x, 0.6, z]).z;
  const lcd = [[-0.09, 0.64], [0.09, 0.64], [0.09, 0.56], [-0.09, 0.56]].map(([dx, y]) => proj(k, [x + dx, Math.max(0, y - batma), z - r - 0.004]));
  const lcdVar = 0.56 - batma > 0.005;
  const bm = proj(k, [x, h + 0.07, z]);
  return (
    <g>
      {kuyu}
      <path d={yol(govde)} fill="#f8fafb" />
      <clipPath id={cid}><path d={yol(govde)} /></clipPath>
      <rect x={gx0 + (gx1 - gx0) * 0.66} y={-5000} width={gx1 - gx0} height={10000} fill="#e1e8ed" clipPath={`url(#${cid})`} />
      <path d={yolE(ust)} fill="#ffffff" stroke={MUREKKEP} strokeWidth={w * 0.7} />
      <path d={yol(govde)} fill="none" stroke={MUREKKEP} strokeWidth={w} strokeLinejoin="round" />
      <path d={yol(buton)} fill="#c8141e" stroke={MUREKKEP} strokeWidth={w * 0.8} strokeLinejoin="round" />
      <path d={yolE(b1)} fill="#ea2a33" stroke={MUREKKEP} strokeWidth={w * 0.7} />
      <ellipse cx={bm.x - 0.05 * s} cy={bm.y - 0.006 * s} rx={0.035 * s} ry={0.01 * s} fill="#fff" opacity={0.75} />
      {lcdGor && lcdVar && <path d={yolE(lcd)} fill="#1b1d22" stroke={MUREKKEP} strokeWidth={w * 0.6} />}
      {lcdGor && lcdVar && <text x={(lcd[0].x + lcd[1].x) / 2} y={(lcd[0].y + lcd[3].y) / 2 + 0.024 * s} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={0.066 * s} fill="#ff3a3a">{sayi}</text>}
    </g>
  );
}

export function OdaSahne({ k, f, yerler = YERLESIM, uid = "o" }: { k: Kamera; f: number; yerler?: Yer[]; uid?: string }) {
  const list: { d: number; el: React.ReactNode }[] = yerler.map((y, i) => {
    let P: Poz = { ...POZ0, kok: y.kok, yaw: y.yaw, gogusEg: 0.02 + 0.012 * Math.sin(f / 17 + i * 1.7) };
    if (y.pz) P = y.pz(P);
    return { d: proj(k, [y.kok[0], 1.0, y.kok[2]]).z, el: <Karakter key={y.id} T={TASARIM[y.id]} P={P} k={k} isik={ODA_ISIK} uid={`${uid}${i}`} bas={{ kapali: (f + i * 23) % 97 < 4 ? 1 : 0 }} /> };
  });
  list.push({ d: proj(k, [KAIDE.x, 0.5, KAIDE.z]).z, el: <Kaide key="kaide" k={k} uid={uid} /> });
  list.sort((a, b) => b.d - a.d);
  return (
    <g>
      <OdaArka k={k} />
      {list.map((c) => c.el)}
    </g>
  );
}

// Çizgi film kadrajları: göz hizası, dar açı (perspektif abartısı yok)
const KAMERALAR: [V3, V3, number][] = [
  [[0, 1.5, -1.95], [0, 1.2, 4.4], 50], // genel: kapı tarafından, göz hizası
  [[0.2, 1.5, 0.7], [0.75, 1.35, 3.1], 24], // tekli orta plan: kurye
  [[-0.3, 1.4, 1.0], [-1.25, 1.2, 4.5], 28], // ikili: influencer + teyze
  [[0.9, 1.5, 3.7], [1.7, 1.55, 5.6], 22], // yakın plan: göbekli
];

/** Kontrol sayfası: 4 kamera açısı */
export const KD2OdaSayfa: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ display: "flex", flexWrap: "wrap", width: 1080 }}>
      {KAMERALAR.map(([p, h, fov], i) => (
        <svg key={i} width={540} height={960} viewBox="0 0 1080 1920">
          <OdaSahne k={kamera(p, h, fov, 1080, 1920)} f={i * 13} uid={`p${i}-`} />
        </svg>
      ))}
    </div>
  </AbsoluteFill>
);

/** Kısa kamera yolculuğu (8 sn): kapıdan girip kaidenin etrafında yarım tur */
export const KD2Oda: React.FC = () => {
  const f = useCurrentFrame();
  const t = yumus5(ara(f, 0, 240));
  const a = lerp(-0.25, 1.25, t);
  const r = lerp(5.6, 3.9, t);
  const p: V3 = [Math.sin(a) * r * 1.3, 1.45, 4.4 - Math.cos(a) * r * 1.3];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <OdaSahne k={kamera(p, [0, 1.1, 4.4], 36, 1080, 1920)} f={f} />
      </svg>
    </AbsoluteFill>
  );
};
