// Kırmızı Düğme · kd2 hareket yardımcıları: katmanlı geçiş (eklemler sırayla), canlılık, dudak senkronu, yürüme/oturma pozları.
import { V3, add, scl, sub, yumus5, clamp, Kamera, kamera } from "./uc";
import { Poz, poz, pozKar, POZ0, iskelet } from "./kurye";
import { TASARIM } from "./karakter";
import type { Viseme, Emotion } from "../rig/types";
import ZARF from "./zarf.json";

export const PI = Math.PI;
export type Kar = { P: Poz; emo: Emotion; kapali: number; vis: Viseme | null; lookX?: number; lookY?: number };
export const sal = (f: number, a: number, h: number, faz = 0) => a * Math.sin(f * h + faz);

const gec1 = (f: number, kl: [number, Poz][]): Poz => {
  if (f <= kl[0][0]) return kl[0][1];
  for (let i = 1; i < kl.length; i++) if (f < kl[i][0]) return pozKar(kl[i - 1][1], kl[i][1], yumus5((f - kl[i - 1][0]) / (kl[i][0] - kl[i - 1][0])));
  return kl[kl.length - 1][1];
};
/** Gerçek insan gibi geçiş: kalça önce; bacak, göğüs, omuz, baş, dirsek ve el sırayla gecikir */
export const gec = (f: number, kl: [number, Poz][]): Poz => {
  const at = (d: number) => gec1(f - d, kl);
  const P = at(0), g = at(2), b = at(4), ku = at(3), ka = at(5), e = at(8), bc = at(1), dz = at(3);
  const kol = (k: "kolL" | "kolR") => ({ ...ku[k], dirsek: ka[k].dirsek, burgu: ka[k].burgu, bilek: e[k].bilek, kivrim: e[k].kivrim });
  return {
    ...P, gogusEg: g.gogusEg, gogusBur: g.gogusBur, basYaw: b.basYaw, basEg: b.basEg, basYan: b.basYan,
    kolL: kol("kolL"), kolR: kol("kolR"), elL: e.elL, elR: e.elR,
    bacL: { ...bc.bacL, diz: dz.bacL.diz, bilek: dz.bacL.bilek }, bacR: { ...bc.bacR, diz: dz.bacR.diz, bilek: dz.bacR.bilek },
  };
};
const nz = (f: number, t: number) => Math.sin(f * 0.021 + t) * 0.6 + Math.sin(f * 0.047 + t * 2.3) * 0.3 + Math.sin(f * 0.11 + t * 4.1) * 0.1;
/** canlılık: nefes, baş/el kıpırtısı, göz kırpma ve kaymaları */
export const canlandir = (k: Kar, f: number, t: number): Kar => {
  const P = { ...k.P, kolL: { ...k.P.kolL }, kolR: { ...k.P.kolR } };
  const uyanik = k.kapali < 0.5 ? 1 : 0.35;
  P.gogusEg += 0.014 * Math.sin(f / (uyanik > 0.5 ? 13 : 22) + t);
  P.basYaw += 0.03 * uyanik * nz(f, t); P.basEg += 0.018 * uyanik * nz(f, t + 3); P.basYan += 0.012 * nz(f, t + 5);
  P.kolL.kivrim += 0.06 * nz(f, t + 7); P.kolR.kivrim += 0.06 * nz(f, t + 9);
  P.kolL.dirsek += 0.025 * nz(f, t + 11); P.kolR.dirsek += 0.025 * nz(f, t + 13);
  let kapali = k.kapali, lookX = k.lookX ?? 0;
  if (k.kapali < 0.5) {
    const kirp = (f + Math.floor(t * 37)) % 83;
    if (kirp < 4) kapali = Math.max(kapali, kirp < 2 ? 1 : 0.5);
    lookX += 0.15 * Math.sign(Math.sin(Math.floor((f + t * 50) / 23) * 1.7));
  }
  return { ...k, P, kapali, lookX };
};
/** ses zarfı: dosya adı (ör. "oda_01") ve dosyanın başladığı kare */
export const zarf = (ad: string, f: number, bas: number) => {
  const a = (ZARF as Record<string, number[]>)[ad];
  const i = Math.floor(f - bas);
  return !a || i < 0 || i >= a.length ? 0 : a[i];
};
export const agiz = (env: number, f: number, sert = false): Viseme | null => {
  if (env < 0.1) return null;
  const sira: Viseme[] = sert ? ["A", "E", "A", "O", "E"] : ["E", "A", "I", "O", "E", "U"];
  const v = sira[Math.floor(f / 3) % sira.length];
  return env > 0.55 ? v : env > 0.25 ? (v === "A" ? "E" : v) : "I";
};
/** birden çok repliğin zarfı → ağız */
export const konus = (f: number, list: [string, number][]): Viseme | null => {
  let e = 0;
  for (const [ad, b] of list) e = Math.max(e, zarf(ad, f, b));
  return agiz(e, f);
};

// ---------------- hazır pozlar ----------------
export const AYAKTA = (kok: V3, yaw: number) => poz({ kok, yaw, kolL: { on: 0.05, yan: 0.12, dirsek: 0.25 }, kolR: { on: 0.08, yan: 0.1, dirsek: 0.3 }, bacL: { yan: 0.05 }, bacR: { yan: 0.02, diz: 0.06, bilek: -0.06 }, kalcaYan: 0.02 });
/** yerde oturma (bacaklar önde, eller arkada destek) */
export const YERDE_OTUR = (kok: V3, yaw: number, egim = -0.3) => poz({
  kok, yaw, yatX: egim, kalcaY: 0.13, basEg: 0.08,
  kolL: { on: -0.55, yan: 0.3, dirsek: 0.15, kivrim: 0.2 }, kolR: { on: -0.5, yan: 0.32, dirsek: 0.15, kivrim: 0.2 },
  bacL: { yan: 0.12, on: egim + PI / 2 + 0.5, diz: 1.2, bilek: -0.3 }, bacR: { yan: 0.15, on: egim + PI / 2 + 0.3, diz: 0.8, bilek: -0.3 },
});
/** diz çökme (kalkarken ara poz) */
export const DIZ_COK = (kok: V3, yaw: number) => poz({
  kok, yaw, kalcaY: 0.52, belEg: 0.25, basEg: 0.1,
  kolL: { on: 0.6, yan: 0.2, dirsek: 0.4 }, kolR: { on: 0.5, yan: 0.2, dirsek: 0.5 },
  bacL: { on: 0.05, diz: 1.55, bilek: 0.6 }, bacR: { on: 1.4, diz: 1.5, bilek: -0.1, yan: 0.05 },
});
/** sandalyede/kanepede oturma */
export const OTUR = (kok: V3, yaw: number, kalcaY = 0.5) => poz({
  kok, yaw, kalcaY, belEg: 0.05,
  kolL: { on: 0.5, yan: 0.15, dirsek: 0.9 }, kolR: { on: 0.5, yan: 0.15, dirsek: 0.9 },
  bacL: { on: PI / 2, diz: PI / 2, yan: 0.08, bilek: 0 }, bacR: { on: PI / 2 - 0.1, diz: PI / 2 - 0.1, yan: 0.1, bilek: 0 },
});
/** yürüme döngüsü (faz: adım açısı) */
export const YURU = (p: number, kok: V3, yaw: number, gecikme = 0.45): Poz => {
  const s = Math.sin(p);
  const bac = (q: number) => {
    const on = 0.4 * Math.sin(q);
    const diz = 0.07 + 0.58 * Math.max(0, Math.cos(q + 0.25)) ** 2;
    return { on, yan: 0.04, diz, bilek: on - diz + 0.16 * Math.max(0, Math.sin(q)) ** 4 };
  };
  return poz({
    kok, yaw, kalcaY: 0.93 - 0.028 * s * s, kalcaBur: -0.11 * s, belBur: 0.18 * s, belEg: 0.05, basYaw: -0.05 * s,
    kolL: { on: -0.27 * s, yan: 0.12, dirsek: 0.24 + 0.18 * Math.max(0, -Math.sin(p - gecikme)), bilek: 0.18, kivrim: 0.5 },
    kolR: { on: 0.27 * s, yan: 0.12, dirsek: 0.24 + 0.18 * Math.max(0, Math.sin(p - gecikme)), bilek: 0.18, kivrim: 0.55 },
    bacL: bac(p), bacR: bac(p + PI),
  });
};
/** a'dan b'ye yürüyüş: [kare0, kare1] arasında, adım boyu ~0.65 m */
export const yuruAB = (f: number, f0: number, f1: number, a: V3, b: V3, yaw: number): Poz | null => {
  if (f < f0 || f > f1) return null;
  const t = clamp((f - f0) / (f1 - f0), 0, 1);
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const kok = add(a, scl(sub(b, a), t));
  return YURU((t * L / 0.65) * PI, kok, yaw);
};
export { POZ0, poz, pozKar, iskelet };

/** karakterin bir noktası (boy ölçeğiyle) */
export const noktaP = (P: Poz, id: string, ne: "bas" | "gog" | "pel" | "ortaBas"): V3 => {
  const T = TASARIM[id];
  const J = iskelet(P, T.geo);
  const p = ne === "bas" ? J.bas.p : ne === "gog" ? J.gog.p : ne === "pel" ? J.pel.p : scl(add(J.bas.p, J.gog.p), 0.5);
  return add(P.kok, scl(sub(p, P.kok), T.olcek));
};
/** hedefe göre sabit kamera (az: 0 = güneyden) */
export const kadraj = (h: V3, az: number, yk: number, d: number, fov: number, dh: V3 = [0, 0, 0]): Kamera =>
  kamera(add(h, [Math.sin(az) * Math.cos(yk) * d, Math.sin(yk) * d, -Math.cos(az) * Math.cos(yk) * d]), add(h, dh), fov, 1080, 1920);

/** Zemin kuralı: bedenin en alçak noktası (taban, diz, kalça, baş) tam yere değsin: süzülme/gömülme ve "takla" yok */
export const yereKoy = (P: Poz, id: string): Poz => {
  const T = TASARIM[id];
  const J = iskelet(P, T.geo);
  const yuk = (p: V3) => p[1];
  const adaylar = [
    yuk(J.bacL.ayak) - 0.085, yuk(J.bacR.ayak) - 0.085, yuk(J.bacL.diz) - 0.06, yuk(J.bacR.diz) - 0.06,
    yuk(J.pel.p) - 0.11, yuk(J.bas.p) - 0.12, yuk(J.gog.p) - 0.13,
  ];
  const enAlt = Math.min(...adaylar);
  return { ...P, kalcaY: P.kalcaY - enAlt };
};
/** yerden kalkarken ara poz: dizleri çek, öne eğil, ellerle yere destek (ayaklar yerde) */
export const KALKIS_ARA = (kok: V3, yaw: number) => poz({
  kok, yaw, yatX: -0.05, kalcaY: 0.2, belEg: 0.5, basEg: 0.2,
  kolL: { on: 1.0, yan: 0.25, dirsek: 0.2, bilek: 0.6, kivrim: 0.2 }, kolR: { on: 0.95, yan: 0.25, dirsek: 0.2, bilek: 0.6, kivrim: 0.2 },
  bacL: { on: 1.9, diz: 2.4, bilek: -0.5, yan: 0.15 }, bacR: { on: 1.7, diz: 2.3, bilek: -0.5, yan: 0.18 },
});
