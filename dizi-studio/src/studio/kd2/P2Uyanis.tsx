// Kırmızı Düğme · B1 · Parça 2 açılışı (dörtlü uyanış), yeni kd2 motoruyla. 728 kare = 24,27 sn (onaylı ses miksiyle birebir).
// Ses zamanları (kd/p2Ses.ts): horlama 0 ve 180 · kurye sayıklama 351 · kız çığlık 441 · irkilme 509 · "Noluyo lan" 555 · göbekli panik 603.
// Çekimler: A1 güvenlik kamerası · A2 iç kamera genel · A3 göbekli · A4 kız · A5 kurye · A6 kız çığlık · A7 genel irkilme · A8 kurye · A9 göbekli.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { V3, Kamera, kamera, lerp, clamp, yumus5, add, sub, scl } from "./uc";
import { Poz, poz, pozKar, iskelet } from "./kurye";
import { Karakter, TASARIM } from "./karakter";
import { OdaArka, Kaide, ODA_ISIK } from "./Oda";
import type { Viseme, Emotion } from "../rig/types";
import { KURYE_SAYIKLA, KIZ_CIGLIK, KURYE_NOLUYO, GOBEK_SOLUK, HORLAMA } from "../kd/p2Ses";

const PI = Math.PI;
const zarfAt = (a: number[], f: number) => (f < 0 || f >= a.length ? 0 : a[Math.floor(f)]);
/** ses zarfından ağız: sessizken kapalı, seste açılıp kapanan hece şekilleri */
const agiz = (env: number, f: number, sert = false): Viseme | null => {
  if (env < 0.1) return null;
  const sira: Viseme[] = sert ? ["A", "E", "A", "O", "E"] : ["E", "A", "I", "O", "E", "U"];
  const v = sira[Math.floor(f / 3) % sira.length];
  return env > 0.55 ? v : env > 0.25 ? (v === "A" ? "E" : v) : "I";
};
/** anahtar pozlar arası yumuşak geçiş */
const gec1 = (f: number, kl: [number, Poz][]): Poz => {
  if (f <= kl[0][0]) return kl[0][1];
  for (let i = 1; i < kl.length; i++) if (f < kl[i][0]) return pozKar(kl[i - 1][1], kl[i][1], yumus5((f - kl[i - 1][0]) / (kl[i][0] - kl[i - 1][0])));
  return kl[kl.length - 1][1];
};
/** Gerçek insan gibi: hareket kalçadan başlar; göğüs, baş, omuz, dirsek ve el sırayla gecikir (eklemler aynı anda oynamaz) */
const gec = (f: number, kl: [number, Poz][]): Poz => {
  const at = (d: number) => gec1(f - d, kl);
  const P = at(0), g = at(2), b = at(4), ku = at(3), ka = at(5), e = at(8), bc = at(1), dz = at(3);
  const kol = (k: "kolL" | "kolR") => ({ ...ku[k], dirsek: ka[k].dirsek, burgu: ka[k].burgu, bilek: e[k].bilek, kivrim: e[k].kivrim });
  return {
    ...P, gogusEg: g.gogusEg, gogusBur: g.gogusBur, basYaw: b.basYaw, basEg: b.basEg, basYan: b.basYan,
    kolL: kol("kolL"), kolR: kol("kolR"), elL: e.elL, elR: e.elR,
    bacL: { ...bc.bacL, diz: dz.bacL.diz, bilek: dz.bacL.bilek }, bacR: { ...bc.bacR, diz: dz.bacR.diz, bilek: dz.bacR.bilek },
  };
};
/** canlılık: nefes, başın ve ellerin küçük kıpırtıları (her karakter kendi ritminde) */
const nz = (f: number, t: number) => Math.sin(f * 0.021 + t) * 0.6 + Math.sin(f * 0.047 + t * 2.3) * 0.3 + Math.sin(f * 0.11 + t * 4.1) * 0.1;
const canlandir = (k: Kar, f: number, t: number): Kar => {
  const P = { ...k.P, kolL: { ...k.P.kolL }, kolR: { ...k.P.kolR } };
  const uyanik = k.kapali < 0.5 ? 1 : 0.35;
  P.gogusEg += 0.014 * Math.sin(f / (uyanik > 0.5 ? 13 : 22) + t);
  P.basYaw += 0.03 * uyanik * nz(f, t); P.basEg += 0.018 * uyanik * nz(f, t + 3); P.basYan += 0.012 * nz(f, t + 5);
  P.kolL.kivrim += 0.06 * nz(f, t + 7); P.kolR.kivrim += 0.06 * nz(f, t + 9);
  P.kolL.dirsek += 0.025 * nz(f, t + 11); P.kolR.dirsek += 0.025 * nz(f, t + 13);
  let kapali = k.kapali, lookX = k.lookX ?? 0;
  if (k.kapali < 0.5) {
    const kirp = (f + Math.floor(t * 37)) % 83; // gelişigüzel göz kırpma
    if (kirp < 4) kapali = Math.max(kapali, kirp < 2 ? 1 : 0.5);
    lookX += 0.18 * Math.sign(Math.sin(Math.floor((f + t * 50) / 23) * 1.7)); // küçük göz kaymaları
  }
  return { ...k, P, kapali, lookX };
};
const sal = (f: number, a: number, h: number, faz = 0) => a * Math.sin(f * h + faz);

type Kar = { P: Poz; emo: Emotion; kapali: number; vis: Viseme | null; lookX?: number; lookY?: number };

// ---------------- yerleşim (doğu-batı ekseni; batı = +x) ----------------
const KOK = { gobekli: [1.25, 0, 3.3] as V3, teyze: [1.2, 0, 5.4] as V3, influencer: [-1.05, 0, 2.7] as V3, kurye: [-1.3, 0, 5.2] as V3 };

// ---------------- göbekli ----------------
function gobekli(f: number): Kar {
  const h1 = zarfAt(HORLAMA, f), h2 = f >= 180 && f < 345 ? zarfAt(HORLAMA, f - 180) : 0;
  const hor = Math.max(h1, h2);
  const yat = poz({
    kok: KOK.gobekli, yaw: -PI / 2, yatX: -PI / 2, kalcaY: 0.17, gogusEg: 0.05 * hor, belEg: -0.03 * hor,
    basYaw: 0.35, basEg: -0.15,
    kolL: { on: 0.25, yan: 0.55, dirsek: 0.45, kivrim: 0.6 }, kolR: { on: 0.45, yan: 0.18, ic: 1.25, dirsek: 1.5, kivrim: 0.55 },
    bacL: { yan: 0.16, on: 0.05, diz: 0.12, bilek: 0.5 }, bacR: { yan: 0.2, on: 0.3, diz: 0.65, bilek: 0.3 },
  });
  // A3: uykusunda göbeğini kaşır (200-250)
  const kas = clamp(Math.min((f - 196) / 8, (252 - f) / 8), 0, 1);
  yat.kolR = { ...yat.kolR, dirsek: yat.kolR.dirsek + kas * sal(f, 0.16, 0.9), on: yat.kolR.on + kas * sal(f, 0.06, 0.9, 1), kivrim: 0.55 + kas * (0.35 + sal(f, 0.25, 1.8)) };
  let P = yat;
  let emo: Emotion = "baygin", kapali = 1, vis: Viseme | null = hor > 0.25 ? "O" : null, lookX = 0;
  // A7 irkilme (509)
  if (f >= 505) {
    const irk = poz({ kolL: { on: 0.9, yan: 0.8, dirsek: 0.9 }, kolR: { on: 0.85, yan: 0.6, ic: 0.1, dirsek: 0.8 }, bacR: { on: 0.6, diz: 1.1 }, basEg: 0.1, basYaw: 0 }, yat);
    P = gec(f, [[505, yat], [512, irk], [540, poz({ kolL: { on: 0.5, yan: 0.7, dirsek: 0.7 }, kolR: { on: 0.6, yan: 0.5, ic: 0.2, dirsek: 0.9 } }, irk)]]);
    emo = "korkmus"; kapali = f < 509 ? 1 : 0; vis = null; lookX = sal(f, 0.6, 0.15);
  }
  // A9 kalkma denemesi (603-727): iki kez sallanıp ivme alır, yarıda tükenir, geri düşer; kollar çırpınır
  if (f >= 600) {
    const dik = (yx: number) => yx + PI / 2; // oturur gibi doğrulunca bacaklar yerde kalsın
    const an = (yx: number, kol: number, bacK: number) => poz({
      yatX: yx, basEg: 0.25 + (yx + PI / 2) * 0.4,
      kolL: { on: 0.05 + kol * 0.75, yan: 1.05 - kol * 0.45, dirsek: 0.5 }, kolR: { on: 0.05 + kol * 0.7, yan: 1.0 - kol * 0.45, ic: 0, dirsek: 0.5 },
      bacL: { yan: 0.18, on: dik(yx) + 0.1 + bacK, diz: 0.25 + bacK * 0.6, bilek: 0.2 }, bacR: { yan: 0.2, on: dik(yx) + 0.25 - bacK * 0.5, diz: 0.8, bilek: 0.2 },
    }, yat);
    const A = -PI / 2;
    P = gec(f, [
      [600, an(A, 0.3, 0)], [612, an(A + 0.32, 0.9, 0.3)], [624, an(A + 0.05, 0.2, -0.1)],
      [640, an(A + 0.55, 1.1, 0.45)], [656, an(A + 0.7, 1.25, 0.5)], [668, an(A + 0.62, 0.8, 0.35)],
      [684, an(A + 0.04, 0.15, 0.1)], [690, an(A + 0.1, 0.25, 0.15)], [700, an(A, 0.05, 0.05)], [727, an(A, 0.1, 0.08)],
    ]);
    // çırpınma: düşüşten sonra kollar ve bacaklar panikle
    const cir = clamp((f - 684) / 6, 0, 1) * clamp((727 - f) / 20 + 0.4, 0, 1);
    P.kolL.yan += cir * sal(f, 0.3, 0.75); P.kolR.yan += cir * sal(f, 0.3, 0.7, 2); P.kolL.dirsek += cir * sal(f, 0.4, 0.9, 1); P.kolR.dirsek += cir * sal(f, 0.4, 0.8); P.bacL.on += cir * sal(f, 0.18, 0.6, 1);
    const sol = zarfAt(GOBEK_SOLUK, f - 603);
    P.gogusEg += 0.06 * sol;
    emo = f > 660 ? "dehset" : "korkmus"; kapali = 0; vis = sol > 0.2 ? agiz(sol, f, true) : "O"; lookX = sal(f, 0.5, 0.21);
  }
  return { P, emo, kapali, vis, lookX };
}

// ---------------- influencer ----------------
function influencer(f: number): Kar {
  const yat = poz({
    kok: KOK.influencer, yaw: PI / 2, yatX: -PI / 2, kalcaY: 0.12, basEg: -0.1, basYaw: -0.15,
    kolL: { on: 0.5, yan: 0.15, ic: 1.2, dirsek: 1.45, kivrim: 0.5 }, kolR: { on: 0.48, yan: 0.15, ic: 1.25, dirsek: 1.5, kivrim: 0.6 },
    bacL: { yan: 0.05, bilek: 0.55 }, bacR: { yan: 0.08, on: 0.2, diz: 0.4, bilek: 0.4 },
  });
  let P = yat;
  let emo: Emotion = "baygin", kapali = 1, vis: Viseme | null = null, lookX = 0, lookY = 0;
  // A4: horlamadan rahatsız; kaşlar çatılır, başını öbür yana çevirir (270-320), bir eli kulağına gider
  if (f >= 255) {
    const don = poz({ basYaw: -0.8, basEg: -0.05, basYan: -0.12, kolL: { kivrim: 0.85 }, kolR: { kivrim: 0.8 }, bacR: { on: 0.35, diz: 0.65 } }, yat);
    P = gec(f, [[262, yat], [300, don]]);
    emo = "aci"; kapali = 1;
  }
  // A6: çığlık (441): önce boş bakış, sonra irkilip yarı doğrulur
  if (f >= 432) {
    const bak = poz({ basYaw: 0.25, basEg: 0.05, kolL: { on: 0.5, yan: 0.15, ic: 1.2, dirsek: 1.45 } }, yat);
    const kalk = poz({ yatX: -PI / 2 + 0.62, basEg: 0.25, basYaw: 0.15, kolL: { on: -0.5, yan: 0.3, dirsek: 0.25, kivrim: 0.2 }, kolR: { on: -0.45, yan: 0.3, ic: 0, dirsek: 0.2, kivrim: 0.2 },
      bacL: { on: 0.62, diz: 0.2, bilek: 0.3 }, bacR: { on: 0.75, diz: 0.7, bilek: 0.3 } }, yat);
    P = gec(f, [[432, P], [440, bak], [446, kalk], [520, kalk], [545, poz({ yatX: -PI / 2 + 0.9, basEg: 0.1, bacL: { on: 0.9 }, bacR: { on: 1.05, diz: 1.0 } }, kalk)]]);
    kapali = f < 436 ? 1 - (f - 432) / 4 : 0;
    const c = zarfAt(KIZ_CIGLIK, f - 441);
    emo = f < 441 ? "saskin" : "dehset"; vis = f >= 441 ? agiz(c, f, true) : null; lookX = f < 441 ? -0.6 : sal(f, 0.5, 0.2); lookY = -0.1;
  }
  return { P, emo, kapali, vis, lookX, lookY };
}

// ---------------- kurye ----------------
function kurye(f: number): Kar {
  const yat = poz({
    kok: KOK.kurye, yaw: PI / 2, yatX: -PI / 2, kalcaY: 0.13, basYaw: -0.45, basEg: -0.1,
    kolL: { on: 0.2, yan: 0.6, dirsek: 0.6, kivrim: 0.55 }, kolR: { on: 0.45, yan: 0.2, ic: 1.2, dirsek: 1.45, kivrim: 0.5 },
    bacL: { yan: 0.1, on: 0.35, diz: 0.8, bilek: 0.3 }, bacR: { yan: 0.12, bilek: 0.5 },
  });
  let P = yat;
  let emo: Emotion = "baygin", kapali = 1, vis: Viseme | null = null, lookX = 0;
  // A5 sayıklama (351): uykusunda kaşları çatık, başı huysuzca yana döner
  const s = zarfAt(KURYE_SAYIKLA, f - 351);
  if (f >= 340) {
    P = gec(f, [[340, yat], [356, poz({ basYaw: -0.25, basYan: 0.1 }, yat)], [400, poz({ basYaw: -0.55, basYan: -0.05 }, yat)]]);
    emo = "ofkeli"; vis = agiz(s, f);
  }
  // A7 (507): fırlar; dirseklenip doğrulur → oturur
  if (f >= 505) {
    const otur = (yx: number) => poz({
      yatX: yx, basEg: 0.1, basYaw: 0,
      kolL: { on: -0.55, yan: 0.3, dirsek: 0.15, kivrim: 0.15 }, kolR: { on: -0.5, yan: 0.32, ic: 0, dirsek: 0.15, kivrim: 0.15 },
      bacL: { yan: 0.12, on: yx + PI / 2 + 0.55, diz: 1.3, bilek: -0.4 }, bacR: { yan: 0.14, on: yx + PI / 2 + 0.35, diz: 0.9, bilek: -0.3 },
    }, yat);
    P = gec(f, [[505, P], [511, otur(-PI / 2 + 0.55)], [518, otur(-0.38)], [552, otur(-0.3)]]);
    emo = "korkmus"; kapali = 0; vis = null; lookX = sal(f, 0.7, 0.17);
    // A8 (552-602): elleriyle itip sırtüstü geriye kayar, "Noluyo lan"
    if (f >= 552) {
      const geri = clamp((f - 556) / 40, 0, 1);
      const itis = Math.max(0, Math.sin((f - 556) * 0.42)) * clamp(1 - geri * 0.6, 0, 1);
      P = poz({ kok: add(KOK.kurye, [lerp(0, -0.42, yumus5(geri)), 0, 0]), yatX: -0.3 - 0.12 * itis, kolL: { dirsek: 0.15 + 0.35 * itis }, kolR: { dirsek: 0.15 + 0.3 * itis },
        bacL: { diz: 1.3 + 0.2 * itis }, basEg: 0.12 + 0.05 * itis }, P);
      emo = "saskin"; vis = agiz(zarfAt(KURYE_NOLUYO, f - 555), f); lookX = 0.2;
    }
  }
  return { P, emo, kapali, vis, lookX };
}

// ---------------- teyze ----------------
function teyze(f: number): Kar {
  const yat = poz({
    kok: KOK.teyze, yaw: -PI / 2, yatX: -PI / 2, yatY: -PI / 2, kalcaY: 0.17, basEg: 0.1, basYaw: 0.1,
    kolL: { on: 0.8, yan: 0.1, ic: 1.1, dirsek: 1.6, kivrim: 0.7 }, kolR: { on: 0.7, yan: 0.1, ic: 1.2, dirsek: 1.5, kivrim: 0.7 },
    bacL: { on: 0.5, diz: 0.9, bilek: 0.3 }, bacR: { on: 0.35, diz: 0.8, bilek: 0.3, yan: 0.06 },
  });
  let P = yat;
  let emo: Emotion = "notr", kapali = 1, lookX = 0;
  if (f >= 505) {
    const irk = poz({ basEg: -0.05, basYaw: 0.3, kolL: { on: 1.25, dirsek: 1.75 }, kolR: { on: 1.15, dirsek: 1.7 }, bacL: { diz: 1.15 } }, yat);
    P = gec(f, [[505, yat], [511, irk], [545, poz({ basYaw: 0.15 }, irk)]]);
    emo = "korkmus"; kapali = f < 509 ? 1 : 0; lookX = 0.4;
  }
  return { P, emo, kapali, vis: null, lookX };
}

// ---------------- çekimler ----------------
type Kim = keyof typeof KOK;
type Cekim = { a: number; b: number; kim: Kim[]; kam: (f: number) => [V3, V3, number] | [V3, V3, number, number]; guvenlik?: boolean };
const sars = (f: number, t0: number, g: number) => (f < t0 ? 0 : g * Math.exp(-(f - t0) / 6));
const el = (f: number, g: number): V3 => [sal(f, g, 0.071) + sal(f, g * 0.6, 0.13, 1), sal(f, g * 0.7, 0.093, 2), 0];
/** karakterin o andaki bir noktası (baş / göğüs / bel), boy ölçeğiyle dünyada */
const nokta = (id: Kim, f: number, ne: "bas" | "gog" | "pel" | "ortaBas"): V3 => {
  const P = KAR_FN[id](f).P, T = TASARIM[id];
  const J = iskelet(P, T.geo);
  const p = ne === "bas" ? J.bas.p : ne === "gog" ? J.gog.p : ne === "pel" ? J.pel.p : scl(add(J.bas.p, J.gog.p), 0.5);
  return add(P.kok, scl(sub(p, P.kok), T.olcek));
};
/** hedefe göre kamera: az (0 = güneyden), yükseklik açısı, mesafe */
const kadraj = (h: V3, az: number, yk: number, d: number, fov: number, dh: V3 = [0, 0, 0], roll = 0): [V3, V3, number, number] =>
  [add(h, [Math.sin(az) * Math.cos(yk) * d, Math.sin(yk) * d, -Math.cos(az) * Math.cos(yk) * d]), add(h, dh), fov, roll];
const DORT: Kim[] = ["gobekli", "teyze", "influencer", "kurye"];
// 2D sinema dili: her çekimde kamera ve arka plan sabit; yalnız yavaş yaklaşma (odak) ve sarsıntı. Tepeden/döndürülmüş açı yok.
const yaklas = (f: number, a: number, b: number, fov0: number, fov1: number) => lerp(fov0, fov1, yumus5((f - a) / (b - a)));
const GENEL: [V3, V3] = [[0.0, 3.0, -1.6], [0.0, 0.1, 4.1]];
const CEKIMLER: Cekim[] = [
  { a: 0, b: 90, kim: DORT, guvenlik: true, kam: () => [[3.55, 3.3, -1.7], [0, 0.0, 4.2], 66] },
  { a: 90, b: 135, kim: DORT, kam: (f) => [GENEL[0], GENEL[1], yaklas(f, 90, 135, 62, 59)] },
  { a: 135, b: 255, kim: ["gobekli"], kam: (f) => { const h = scl(add(nokta("gobekli", 135, "bas"), nokta("gobekli", 135, "gog")), 0.5); return [add(h, [0.1, 0.95, -1.4]), add(h, [0, 0.0, 0]), yaklas(f, 135, 255, 44, 38)]; } },
  { a: 255, b: 345, kim: ["influencer"], kam: (f) => { const h = scl(add(nokta("influencer", 255, "bas"), nokta("influencer", 255, "gog")), 0.5); return [add(h, [0.1, 0.9, -1.35]), add(h, [0, 0.0, 0]), yaklas(f, 255, 345, 42, 36)]; } },
  { a: 345, b: 435, kim: ["kurye"], kam: (f) => { const h = scl(add(nokta("kurye", 345, "bas"), nokta("kurye", 345, "gog")), 0.5); return [add(h, [-0.1, 0.9, -1.35]), add(h, [0, 0.0, 0]), yaklas(f, 345, 435, 42, 36)]; } },
  { a: 435, b: 507, kim: ["influencer"], kam: (f) => { const h = nokta("influencer", 435, "gog"); const s = sars(f, 441, 0.03); return [add(h, [1.45, 0.55 + s * Math.sin(f * 2.3), -0.75 + s * Math.cos(f * 1.7)]), add(h, [0, 0.2, 0.0]), 38]; } },
  { a: 507, b: 552, kim: DORT, kam: (f) => { const s = sars(f, 509, 0.05); return [add(GENEL[0], [s * Math.sin(f * 2.3), s * Math.cos(f * 1.9), 0]), GENEL[1], 59]; } },
  { a: 552, b: 603, kim: ["kurye"], kam: (f) => { const h = nokta("kurye", 560, "gog"); return [add(h, [0.55, 0.15, -2.2]), add(h, [-0.25, 0.0, 0]), yaklas(f, 552, 603, 40, 37)]; } },
  { a: 603, b: 728, kim: ["gobekli"], kam: (f) => { const h = nokta("gobekli", 603, "pel"); return [add(h, [0.25, 0.55, -2.6]), add(h, [0.25, 0.25, 0]), yaklas(f, 603, 728, 42, 38)]; } },
];

const KAR_FN = { gobekli, influencer, kurye, teyze };

function Sahne({ f, ck }: { f: number; ck: Cekim }) {
  const [p, h, fov, roll] = ck.kam(f);
  const k: Kamera = kamera(p, h, fov, 1080, 1920, roll ?? 0);
  const ff = ck.guvenlik ? f - (f % 2) : f; // kayıt görüntüsü 15 fps'te takılır
  const list = ck.kim.map((id, i) => {
    const d = canlandir(KAR_FN[id](ff), ff, i * 1.37 + id.length);
    const T = TASARIM[id];
    const z = (() => { const q = d.P.kok; return (q[0] - k.poz[0]) * k.ileri[0] + (0.2 - k.poz[1]) * k.ileri[1] + (q[2] - k.poz[2]) * k.ileri[2]; })();
    return { z, el: <Karakter key={id} T={T} P={d.P} k={k} isik={ODA_ISIK} uid={`p2${id}${i}`} bas={{ emotion: d.emo, kapali: d.kapali, viseme: d.vis, lookX: d.lookX, lookY: d.lookY }} /> };
  });
  list.push({ z: (0 - k.poz[0]) * k.ileri[0] + (0.5 - k.poz[1]) * k.ileri[1] + (4.2 - k.poz[2]) * k.ileri[2], el: <Kaide key="kaide" k={k} uid={`p2k${ck.a}`} /> });
  list.sort((a, b) => b.z - a.z);
  return (
    <g>
      <OdaArka k={k} />
      {list.map((x) => x.el)}
    </g>
  );
}

function GuvenlikArayuz({ f }: { f: number }) {
  const sn = 3 * 3600 + 12 * 60 + 41 + Math.floor(f / 30);
  const hh = String(Math.floor(sn / 3600)).padStart(2, "0"), mm = String(Math.floor((sn % 3600) / 60)).padStart(2, "0"), ss = String(sn % 60).padStart(2, "0");
  return (
    <g fontFamily="monospace" fontWeight={700}>
      <rect width={1080} height={1920} fill="url(#tarama)" opacity={0.5} />
      {Math.floor(f / 15) % 2 === 0 && <circle cx={88} cy={118} r={16} fill="#ff2a2a" />}
      <text x={116} y={130} fontSize={40} fill="#f2f2f2">REC</text>
      <text x={1000} y={130} fontSize={36} fill="#f2f2f2" textAnchor="end">KAM 04</text>
      <text x={80} y={1830} fontSize={34} fill="#f2f2f2">03.11.2026  {hh}:{mm}:{ss}</text>
      <text x={1000} y={1830} fontSize={26} fill="#d8d8d8" textAnchor="end" opacity={0.8}>{1204 + Math.floor(f / 7) * 3}</text>
      <path d="M60 60 h70 M60 60 v70 M1020 60 h-70 M1020 60 v70 M60 1860 h70 M60 1860 v-70 M1020 1860 h-70 M1020 1860 v-70" stroke="#f2f2f2" strokeWidth={4} fill="none" />
    </g>
  );
}

export const KD2P2Uyanis: React.FC = () => {
  const f = useCurrentFrame();
  const ck = CEKIMLER.find((c) => f >= c.a && f < c.b) ?? CEKIMLER[CEKIMLER.length - 1];
  const parazit = f >= 84 && f < 94; // kayıttan sinemaya kırılma
  const acilis = f < 3; // siyahtan "bam"
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <filter id="kayit"><feColorMatrix type="matrix" values="0.45 0.45 0.1 0 0.02  0.4 0.5 0.1 0 0.04  0.35 0.4 0.15 0 0.01  0 0 0 1 0" /></filter>
          <pattern id="tarama" width={4} height={6} patternUnits="userSpaceOnUse"><rect width={4} height={2} fill="#000" opacity={0.35} /></pattern>
        </defs>
        {parazit ? (
          [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const y0 = i * 240, dx = Math.sin(f * 7.3 + i * 2.1) * 90 * (i % 2 ? 1 : -0.6);
            const ck2 = f < 89 ? CEKIMLER[0] : CEKIMLER[1];
            return (
              <g key={i}>
                <clipPath id={`pz${i}`}><rect x={0} y={y0} width={1080} height={240} /></clipPath>
                <g clipPath={`url(#pz${i})`} transform={`translate(${dx} 0)`} filter={f < 89 ? "url(#kayit)" : undefined}><Sahne f={f} ck={ck2} /></g>
              </g>
            );
          })
        ) : (
          <g filter={ck.guvenlik ? "url(#kayit)" : undefined}><Sahne f={f} ck={ck} /></g>
        )}
        {ck.guvenlik && <GuvenlikArayuz f={f} />}
        {parazit && <rect width={1080} height={1920} fill="#fff" opacity={0.12 + 0.1 * Math.sin(f * 3)} />}
        {acilis && <rect width={1080} height={1920} fill="#000" opacity={1 - f / 3} />}
      </svg>
    </AbsoluteFill>
  );
};

/** Kontrol: seçili kareler */
export const KD2P2Kareler: React.FC<{ kareler?: number[] }> = ({ kareler = [40, 110, 160, 230, 300, 400, 470, 515, 575, 650] }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ display: "flex", flexWrap: "wrap", width: 1800 }}>
      {kareler.map((fr) => {
        const ck = CEKIMLER.find((c) => fr >= c.a && fr < c.b) ?? CEKIMLER[0];
        return (
          <svg key={fr} width={360} height={640} viewBox="0 0 1080 1920">
            <g filter={ck.guvenlik ? "url(#kayitK)" : undefined}><Sahne f={fr} ck={ck} /></g>
            <text x={30} y={80} fontSize={60} fill="red">{fr}</text>
          </svg>
        );
      })}
    </div>
  </AbsoluteFill>
);

/** 2D sinema dili örneği: sabit kameralar, yatay bakış (tepeden/döndürülmüş açı yok), oda sabit arka plan */
export const KD2P2Ornek2D: React.FC = () => {
  const genel: Cekim = { a: 0, b: 1, kim: DORT, kam: () => [[0.0, 3.0, -1.6], [0.0, 0.1, 4.1], 62] };
  const gobek: Cekim = { a: 0, b: 1, kim: ["gobekli"], kam: () => { const h = nokta("gobekli", 160, "bas"); return [add(h, [-0.12, 0.3, -1.35]), add(h, [-0.12, 0.02, 0]), 36]; } };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ display: "flex" }}>
        <svg width={540} height={960} viewBox="0 0 1080 1920"><Sahne f={160} ck={genel} /></svg>
        <svg width={540} height={960} viewBox="0 0 1080 1920"><Sahne f={230} ck={gobek} /></svg>
      </div>
    </AbsoluteFill>
  );
};
