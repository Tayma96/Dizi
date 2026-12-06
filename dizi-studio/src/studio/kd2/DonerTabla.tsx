// Kırmızı Düğme · Kurye döner tabla testi: 360° dönüş → bakış → yürüyüş → duruş → "dur" eli (kısalma testi).
// Karakter "ikişerli" (saniyede 15 poz), kamera her karede: çizgi dizisi hissi.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { V3, add, scl, kamera, proj, yol, lerp, clamp, yumus5, ara, norm, Kamera } from "./uc";
import { yayEase } from "../engine/canli";
import { ZeminGolge, POZ0, Poz, poz, pozKar } from "./kurye";
import { Karakter, TASARIM, Tasarim, olcekKamera } from "./karakter";

const ISIK: V3 = norm([-0.55, 0.75, 0.55]);
const YURU_YAW = -0.5;
const HIZ = 1.15 / 30; // m/kare
const PER = 34; // adım döngüsü (kare)

const durus = (f: number, yaw: number, kok: V3): Poz =>
  poz({
    kok, yaw, kalcaYan: 0.025, belYan: -0.03, gogusEg: 0.02 + 0.012 * Math.sin(f / 17),
    kolL: { on: 0.04 + 0.01 * Math.sin(f / 17), yan: 0.14 }, kolR: { on: 0.06, yan: 0.12, dirsek: 0.24 },
    bacL: { yan: 0.06, diz: 0.02 }, bacR: { yan: 0.01, diz: 0.08, bilek: -0.08 },
  });

const yuru = (p: number, kok: V3): Poz => {
  const s = Math.sin(p);
  const bac = (q: number) => {
    const on = 0.42 * Math.sin(q);
    const diz = 0.07 + 0.58 * Math.max(0, Math.cos(q + 0.25)) ** 2;
    return { on, yan: 0.03, diz, bilek: on - diz + 0.18 * Math.max(0, Math.sin(q)) ** 4 - 0.25 * Math.max(0, -Math.cos(q + 1.2)) * Math.max(0, -Math.sin(q)) };
  };
  return poz({
    kok, yaw: YURU_YAW, kalcaY: 0.932 - 0.03 * s * s, kalcaBur: -0.12 * s, belBur: 0.2 * s, belEg: 0.07, gogusEg: 0.02,
    basYaw: -0.06 * s, basEg: 0.02,
    kolL: { on: -0.27 * s, yan: 0.12, dirsek: 0.24 + 0.18 * Math.max(0, -Math.sin(p - 0.45)), bilek: 0.18, kivrim: 0.5 }, kolR: { on: 0.27 * s, yan: 0.12, dirsek: 0.24 + 0.18 * Math.max(0, Math.sin(p - 0.45)), bilek: 0.18, kivrim: 0.55 },
    bacL: bac(p), bacR: bac(p + Math.PI),
  });
};

const DONUS_SON = 2 * Math.PI;
const yawDonus = (f: number) => DONUS_SON * yumus5(ara(f, 6, 96));
const yuruMesafe = (f: number) => {
  // 140'ta hızlanarak başlar, 222'de durur
  const t0 = 140, t1 = 222;
  if (f <= t0) return 0;
  const T = Math.min(f, t1) - t0;
  const hiz = (x: number) => HIZ * yumus5(clamp(x / 26, 0, 1)) * (0.08 + 0.92 * yumus5(clamp((t1 - t0 - x) / 22, 0, 1)));
  let d = 0;
  for (let x = 0; x < T; x++) d += hiz(x);
  return d;
};
const yon: V3 = [Math.sin(YURU_YAW), 0, Math.cos(YURU_YAW)];

function sahne(f: number, fk: number): { P: Poz; k: Kamera } {
  // f: karakter karesi (ikişerli), fk: kamera karesi
  const kokAt = (ff: number): V3 => scl(yon, yuruMesafe(ff));
  const kok = kokAt(f);
  let P: Poz;
  if (f < 140) {
    // doğal bekleme: nefes, ağırlık aktarma, etrafa bakınma (kamera etrafında döner)
    P = durus(f, 0, kok);
    const agirlik = yayEase(ara(f, 48, 82), 0.03, 0.04);
    P.kalcaYan = lerp(0.03, -0.028, agirlik);
    P.belYan = lerp(-0.035, 0.03, agirlik);
    P.bacL = { ...P.bacL, yan: lerp(0.06, 0.015, agirlik), diz: lerp(0.02, 0.09, agirlik), bilek: lerp(0, -0.08, agirlik) };
    P.bacR = { ...P.bacR, yan: lerp(0.01, 0.06, agirlik), diz: lerp(0.08, 0.02, agirlik), bilek: lerp(-0.08, 0, agirlik) };
    const b1 = yayEase(ara(f, 12, 36), 0.03, 0.04), b2 = yayEase(ara(f, 54, 80), 0.03, 0.04), b3 = yayEase(ara(f, 100, 124), 0.03, 0.04);
    P.basYaw = 0.42 * b1 - 0.66 * b2 + 0.24 * b3 - 0.0;
    P.basEg = 0.05 - 0.06 * b1 + 0.05 * b2 - 0.06 * b3;
    P.basYan = 0.04 * b1 - 0.07 * b2 + 0.03 * b3;
    P.gogusBur = 0.08 * b1 - 0.12 * b2 + 0.04 * b3;
    // gözler başın önünden gider
    const g1 = yumus5(ara(f, 8, 18)), g2 = yumus5(ara(f, 50, 61)), g3 = yumus5(ara(f, 96, 107));
    P.gozX = 0.7 * g1 - 1.4 * g2 + 0.7 * g3 - 0.25 * yumus5(ara(f, 118, 128));
    P.kirp = (f >= 56 && f < 60) || (f >= 102 && f < 106) ? 1 : 0;
    P.kolL = { ...P.kolL, kivrim: 0.45 + 0.08 * Math.sin(f / 23) };
  } else if (f < 222) {
    const faz = (yuruMesafe(f) / (HIZ * PER)) * Math.PI * 2; // adım, kat edilen yola bağlı: ayak kaymaz
    const w = yumus5(ara(f, 136, 160));
    const a = durus(f, 0, kok);
    a.basYaw = 0.0;
    const b = yuru(faz, kok);
    b.yaw = YURU_YAW;
    P = pozKar(a, b, w);
    P.kirp = f >= 186 && f < 190 ? 1 : 0;
  } else {
    // duruş + kameraya dönüş + "dur" eli
    const faz = (yuruMesafe(222) / (HIZ * PER)) * Math.PI * 2;
    const b = yuru(faz, kok);
    b.yaw = YURU_YAW;
    const a = durus(f, 0.04, kok);
    P = pozKar(b, a, yumus5(ara(f, 216, 242)));
    const e = yayEase(ara(f, 248, 268), 0.04, 0.05);
    const dur = poz({
      kolR: { on: 0.85, yan: 0.05, ic: 0.32, dirsek: 1.15, kivrim: 0.06 },
      elR: { w: 1, parmak: [0.12, 1, 0.12], avuc: [-0.1, -0.12, 1] },
      belEg: -0.06, basYan: 0.07, basEg: -0.03, kas: 0.006, gogusBur: -0.12,
    }, P);
    P = pozKar(P, dur, e);
    P.agiz = f >= 262 && f < 276 ? 0.55 * Math.sin(((f - 262) / 14) * Math.PI) : 0;
    P.kirp = f >= 296 && f < 302 ? 1 : 0;
    P.gozY = 0.2;
  }
  // kamera
  const kk = kokAt(fk);
  const yak = yumus5(ara(fk, 250, 300));
  const mesafe = lerp(4.7, 1.75, yak);
  const yuk = lerp(1.38, 1.42, yak);
  const yanK = lerp(0, 0.35, yumus5(ara(fk, 130, 230))) * (1 - yak);
  const yorunge = 2 * Math.PI * yumus5(ara(fk, 0, 104));
  const kp: V3 = add(kk, [yanK + Math.sin(yorunge) * mesafe, yuk, Math.cos(yorunge) * mesafe]);
  const hedef: V3 = add(kk, [yanK * 0.4, lerp(0.93, 1.22, yak), 0]);
  const k = kamera(kp, hedef, lerp(30, 46, yak), 1080, 1920);
  return { P, k };
}

function Zemin({ k, kok }: { k: Kamera; kok: V3 }) {
  // ufuk: yatay doğrultudaki sonsuz nokta
  const d = norm([k.ileri[0], 0, k.ileri[2]]);
  const dz = d[0] * k.ileri[0] + d[2] * k.ileri[2];
  const dy = d[0] * k.yuk[0] + d[2] * k.yuk[2];
  const ufuk = k.cy - (k.f * dy) / dz;
  const cizgi: React.ReactNode[] = [];
  const R = 7, x0 = Math.round(kok[0]) - R, z0 = Math.round(kok[2]) - R;
  const seg = (a: V3, b: V3, key: string) => {
    const pts: string[] = [];
    let yolS = "";
    for (let i = 0; i <= 40; i++) {
      const p: V3 = [lerp(a[0], b[0], i / 40), 0, lerp(a[2], b[2], i / 40)];
      const q = [p[0] - k.poz[0], p[1] - k.poz[1], p[2] - k.poz[2]];
      const zc = q[0] * k.ileri[0] + q[1] * k.ileri[1] + q[2] * k.ileri[2];
      if (zc < 0.3) { if (pts.length > 1) yolS += "M" + pts.join("L"); pts.length = 0; continue; }
      const pr = proj(k, p);
      pts.push(`${pr.x.toFixed(1)} ${pr.y.toFixed(1)}`);
    }
    if (pts.length > 1) yolS += "M" + pts.join("L");
    return yolS ? <path key={key} d={yolS} stroke="#c4bbae" strokeWidth={1.4} fill="none" /> : null;
  };
  for (let i = 0; i <= 2 * R * 2; i++) {
    cizgi.push(seg([x0 + i * 0.5, 0, z0], [x0 + i * 0.5, 0, z0 + 2 * R], `x${i}`));
    cizgi.push(seg([x0, 0, z0 + i * 0.5], [x0 + 2 * R, 0, z0 + i * 0.5], `z${i}`));
  }
  return (
    <g>
      <rect x={-10} y={ufuk} width={1100} height={Math.max(0, 1930 - ufuk)} fill="#d9d1c5" />
      <rect x={-10} y={ufuk - 2} width={1100} height={60} fill="url(#ufukSis)" />
      {cizgi}
    </g>
  );
}

export const KDDonerTabla: React.FC = () => {
  const fk = useCurrentFrame();
  const f = fk; // her kare (akıcı)
  const { P, k } = sahne(f, fk);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#efebe4 0%, #e4ddd2 60%)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs><linearGradient id="ufukSis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6dfd4" /><stop offset="1" stopColor="#e6dfd4" stopOpacity={0} /></linearGradient></defs>
        <Zemin k={k} kok={P.kok} />
        <ZeminGolge P={P} k={k} />
        <Karakter T={TASARIM.kurye} P={P} k={k} isik={ISIK} bas={{ kapali: P.kirp, lookX: P.gozX, lookY: P.gozY, viseme: fk >= 262 && fk < 266 ? "E" : fk >= 266 && fk < 272 ? "U" : fk >= 272 && fk < 276 ? "E" : null }} />
      </svg>
    </AbsoluteFill>
  );
};

/** Kadro sayfası: 4 karakter × 4 açı (önden, 3/4, yandan, arkadan 3/4). */
const KADRO_POZ: Record<string, (P: Poz) => Poz> = {
  kurye: (P) => P,
  influencer: (P) => poz({ kolL: { on: 0.1, yan: 0.06, dirsek: 0.4 }, kolR: { on: 0.12, yan: 0.05, dirsek: 0.45 }, bacL: { yan: 0.02 }, bacR: { yan: 0.0, diz: 0.08 } }, P),
  gobekli: (P) => poz({ kolL: { yan: 0.26, dirsek: 0.3 }, kolR: { yan: 0.24, dirsek: 0.32 }, bacL: { yan: 0.09 }, bacR: { yan: 0.09 }, belEg: -0.06 }, P),
  teyze: (P) => poz({ kolL: { on: 0.3, yan: 0.1, ic: 0.55, dirsek: 1.45, burgu: 0.2, kivrim: 0.6 }, kolR: { on: 0.1, yan: 0.08, dirsek: 0.5 }, bacL: { yan: 0.02 }, bacR: { yan: 0.02 } }, P),
};
export const KDDonusSayfa: React.FC<{ ids?: string[]; acilar?: number[] }> = ({ ids = ["kurye", "influencer", "gobekli", "teyze"], acilar = [0, 0.75, 1.571, 3.6] }) => {
  const W = 360, H = 640;
  return (
    <AbsoluteFill style={{ background: "#ece6dc" }}>
      <svg width={W * acilar.length} height={H * ids.length} viewBox={`0 0 ${W * acilar.length} ${H * ids.length}`}>
        {ids.map((idd, r) => acilar.map((y, i) => {
          const T: Tasarim = TASARIM[idd];
          const k = kamera([0, 1.3, 4.3], [0, 0.9, 0], 30, W, H);
          const P = KADRO_POZ[idd]({ ...POZ0, yaw: y });
          return (
            <g key={`${r}-${i}`} transform={`translate(${i * W} ${r * H})`}>
              <ZeminGolge P={P} k={olcekKamera(k, P.kok, T.olcek)} />
              <Karakter T={T} P={P} k={k} isik={ISIK} uid={`d${r}${i}`} />
            </g>
          );
        }))}
      </svg>
    </AbsoluteFill>
  );
};
