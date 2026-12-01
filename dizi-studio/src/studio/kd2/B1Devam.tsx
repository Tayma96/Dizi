// Kırmızı Düğme · Bölüm 1 devamı (açılıştan sonra, 201 sn). Senaryo: docs/diziler/dugme/b1-senaryo-tam.md. Ses: public/episodes/kd-b1-kurgu.json.
// 2D sinema dili: her çekimde sabit kamera + sabit arka plan; kesmeyle anlatım; yatan/oturan/yürüyen gerçekçi pozlar; eklemler sırayla.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { V3, Kamera, kamera, lerp, clamp, yumus5, add, sub, scl, proj } from "./uc";
import { Karakter, TASARIM, olcekKamera } from "./karakter";
import { OdaArka, Kaide, ODA_ISIK } from "./Oda";
import { SalonArka, MarketArka, Minibus, CaddeArka, YayinArka, Duz, Kutu, MUR } from "./setler";
import { PI, Kar, sal, gec, canlandir, konus, AYAKTA, YERDE_OTUR, DIZ_COK, OTUR, YURU, poz, noktaP, kadraj, yereKoy, KALKIS_ARA, iskelet } from "./anim";
import type { Poz } from "./kurye";
import KURGU from "../../../public/episodes/kd-b1-kurgu.json";

const F = (s: number) => Math.round(s * 30);
const BAS: Record<string, number> = {};
for (const c of KURGU.ses as { ad?: string; t: number }[]) if (c.ad) BAS[c.ad] = F(c.t);
const ag = (f: number, ...adlar: string[]) => konus(f, adlar.map((a) => [a, BAS[a]] as [string, number]));
const ISIK: V3 = ODA_ISIK;

// ================================================================= ODA: yerleşim (merkezde kaide 0,4.2)
const YER = {
  gobekli: [1.25, 0, 3.3] as V3, teyze: [1.3, 0, 5.3] as V3, kiz: [-1.2, 0, 2.9] as V3, kurye: [-1.55, 0, 5.15] as V3,
};
const YON = { gobekli: -PI / 2 - 0.35, teyze: -PI / 2 + 0.4, kiz: PI / 2 + 0.55, kurye: PI / 2 - 0.25 };
const KAIDE: V3 = [0, 0, 4.2];

type Id = "gobekli" | "teyze" | "influencer" | "kurye" | "maskeli" | "kuryeKask";
type Oyuncu = { id: Id; k: Kar };
const kar = (P: Poz, emo: Kar["emo"] = "notr", vis: Kar["vis"] = null, kapali = 0, lookX = 0): Kar => ({ P, emo, vis, kapali, lookX });

// ---------------- oda: kişiler (f: devam karesi) ----------------
function odaGobekli(f: number): Kar {
  const otur = YERDE_OTUR(YER.gobekli, YON.gobekli, -0.42);
  const yat = poz({ kok: YER.gobekli, yaw: -PI / 2, yatX: -PI / 2, kalcaY: 0.17, kolL: { on: 0.1, yan: 0.9, dirsek: 0.5 }, kolR: { on: 0.1, yan: 0.85, dirsek: 0.5 }, bacL: { yan: 0.18, on: 0.1, diz: 0.25 }, bacR: { yan: 0.2, on: 0.25, diz: 0.8 } });
  let P = gec(f, [[0, yat], [40, poz({ yatX: -PI / 2 + 0.35, kolL: { on: 0.7, yan: 0.5 }, kolR: { on: 0.7, yan: 0.4 } }, yat)], [95, otur]]);
  let emo: Kar["emo"] = "korkmus", vis = null as Kar["vis"];
  if (f >= F(17)) { // C3: başını ovuşturur
    const ov = poz({ kolR: { on: 2.1, yan: 0.75, ic: -0.2, dirsek: 1.75, kivrim: 0.4 }, basEg: 0.12, basYan: -0.12 }, otur);
    P = gec(f, [[F(16.8), otur], [F(17.6), ov], [F(21), ov], [F(21.6), otur]]);
    if (f > F(17.6) && f < F(21)) P.kolR.dirsek += sal(f, 0.12, 0.7);
    emo = "aci"; vis = ag(f, "c_03");
  }
  if (f >= F(37)) { // kolonyayı alır, koklar
    const al = poz({ kolL: { on: 1.0, yan: 0.3, ic: 0.4, dirsek: 1.0 }, basYaw: 0.3 }, otur);
    const kokla = poz({ kolL: { on: 1.3, yan: 0.4, ic: 0.6, dirsek: 2.1 }, basEg: 0.1 }, otur);
    P = gec(f, [[F(37.5), otur], [F(38.4), al], [F(38.9), kokla], [F(39.7), kokla], [F(40.2), al], [F(41.6), otur]]);
    emo = "yorgun"; vis = ag(f, "oda_05");
  }
  if (f >= F(42.2)) { emo = "saskin"; vis = ag(f, "sive_02", "gobek_04", "final_03", "final_05"); P.basYaw = 0.3; }
  if (f >= F(57.8)) { emo = "uzgun"; }
  if (f >= F(162)) emo = "ofkeli";
  if (f >= F(172.5)) emo = "sok";
  if (f >= F(186.6)) { // geriye yaslanır, eli yerdeki düğmeye gelir → arkasındaki duvarda bölme açılır → terlik ayağının dibine
    const irk = poz({ kolR: { on: 0.15, yan: 0.45, dirsek: 0.7 }, basYaw: 0.75, belEg: 0.05 }, otur);
    const bak = poz({ belEg: 0.2, basEg: 0.25, kolR: { on: 0.9, dirsek: 0.4 } }, otur);
    P = gec(f, [[F(186.9), otur], [F(187.35), GOB_BAS], [F(187.95), GOB_BAS], [F(188.2), irk], [F(188.65), bak]]);
    emo = f < F(187.7) ? "korkmus" : "saskin";
  }
  return kar(P, emo, vis);
}
function odaTeyze(f: number): Kar {
  const yat = poz({ kok: [1.2, 0, 5.4], yaw: -PI / 2, yatX: -PI / 2, yatY: -PI / 2, kalcaY: 0.17, kolL: { on: 0.8, yan: 0.1, ic: 1.1, dirsek: 1.6 }, kolR: { on: 0.7, yan: 0.1, ic: 1.2, dirsek: 1.5 }, bacL: { on: 0.5, diz: 0.9 }, bacR: { on: 0.35, diz: 0.8, yan: 0.06 } });
  const ayak = AYAKTA(YER.teyze, YON.teyze);
  const canta = (P: Poz) => poz({ kolL: { on: 0.3, yan: 0.1, ic: 0.55, dirsek: 1.45, burgu: 0.2, kivrim: 0.6 } }, P);
  let P = gec(f, [[0, yat], [30, poz({ yatX: -1.15, yatY: -1.0, kalcaY: 0.17, kolR: { on: 0.2, yan: 0.5, ic: 0, dirsek: 0.3 } }, yat)], [62, poz({ yatX: -0.3, yatY: 0, yaw: -PI / 2, kalcaY: 0.14, bacL: { on: 1.3, diz: 1.9, yan: 0.3 }, bacR: { on: 1.1, diz: 2.0, yan: 0.35 } }, yat)], [80, KALKIS_ARA(YER.teyze, -PI / 2)], [100, DIZ_COK(YER.teyze, -PI / 2)], [128, AYAKTA(YER.teyze, -PI / 2)], [150, canta(ayak)]]);
  let emo: Kar["emo"] = "notr", vis = null as Kar["vis"], lookX = 0;
  // kolonya: göbekliye uzanır
  const yanGob = canta(AYAKTA([1.75, 0, 3.75], -PI / 2 - 0.9));
  if (f >= F(35.8)) {
    const uzat = poz({ kolR: { on: 1.1, yan: 0.15, ic: 0.2, dirsek: 0.5, kivrim: 0.4 }, belEg: 0.15 }, yanGob);
    P = gec(f, [[F(35.8), yanGob], [F(37.4), uzat], [F(39), uzat], [F(40), yanGob]]);
    vis = ag(f, "oda_04");
  }
  // kızın bileğini fazla hızlı yakalar
  if (f >= F(47.5)) {
    const dur = canta(AYAKTA([0.55, 0, 3.6], PI + 0.9));
    const yakala = poz({ kolR: { on: 1.25, yan: -0.05, ic: 0.4, dirsek: 0.35, kivrim: 0.9 }, belEg: 0.08, gogusBur: -0.15 }, dur);
    P = gec(f, [[F(48.9), dur], [F(49.25), yakala], [F(52.4), yakala], [F(53.2), dur]]);
    emo = "soguk"; vis = ag(f, "oda_06"); lookX = -0.4;
  }
  const otur = poz({ kolL: { on: 0.5, yan: 0.1, ic: 1.0, dirsek: 1.5 }, kolR: { on: 0.5, yan: 0.1, ic: 1.0, dirsek: 1.5 } }, YERDE_OTUR(YER.teyze, YON.teyze, -0.15));
  if (f >= F(53)) { P = gec(f, [[F(53), canta(AYAKTA([0.55, 0, 3.6], PI + 0.9))], [F(54.4), otur]]); emo = "notr"; vis = ag(f, "oda_07", "teyze_01", "teyze_02", "final_04"); }
  if (f >= F(155)) { const uz = poz({ kolR: { on: 1.0, yan: 0.1, ic: 0.3, dirsek: 0.4 } }, otur); P = gec(f, [[F(154.8), otur], [F(155.6), uz], [F(157), otur]]); }
  if (f >= F(165)) { emo = "soguk"; lookX = 0.6; }
  if (f >= F(172.5)) { emo = "notr"; lookX = -0.3; } // tepki vermeyen tek kişi
  let lookY = 0;
  if (f >= F(194.1)) { // sakin sakin köşedeki kameraya bakar
    const yuk = poz({ basEg: -0.3, basYaw: 0.3 }, P);
    P = gec(f, [[F(194.1), P], [F(194.9), yuk]]); lookY = f > F(194.4) ? -0.55 : 0; lookX = f > F(194.4) ? -0.1 : lookX;
  }
  return { ...kar(P, emo, vis, 0, lookX), lookY };
}
function odaKiz(f: number): Kar {
  const yarim = poz({ kok: [-1.05, 0, 2.7], yaw: PI / 2, yatX: -PI / 2 + 0.9, kalcaY: 0.12, basEg: 0.1, kolL: { on: -0.5, yan: 0.3, dirsek: 0.25 }, kolR: { on: -0.45, yan: 0.3, dirsek: 0.2 }, bacL: { on: 0.9, diz: 0.2 }, bacR: { on: 1.05, diz: 1.0 } });
  const ayak = AYAKTA(YER.kiz, YON.kiz);
  const savun = poz({ kolL: { on: 0.9, yan: 0.1, ic: 0.9, dirsek: 1.9, kivrim: 0.7 }, kolR: { on: 0.85, yan: 0.1, ic: 0.9, dirsek: 1.9, kivrim: 0.7 }, belEg: -0.05 }, ayak);
  let P = gec(f, [[0, yarim], [24, KALKIS_ARA([-1.0, 0, 2.7], PI / 2)], [46, DIZ_COK([-1.0, 0, 2.75], PI / 2)], [70, AYAKTA([-1.05, 0, 2.8], PI / 2)], [92, savun], [F(4.6), poz({ kok: [-1.2, 0, 2.9] }, savun)]]);
  let emo: Kar["emo"] = "korkmus", vis = null as Kar["vis"], lookX = sal(f, 0.4, 0.13);
  if (f >= F(13.3)) { emo = "ofkeli"; vis = ag(f, "c_02"); const bag = poz({ kolL: { on: 0.6, yan: 0.35, dirsek: 0.6 }, kolR: { on: 0.7, yan: 0.4, dirsek: 0.5 }, basEg: -0.1 }, ayak); P = gec(f, [[F(13.3), savun], [F(13.8), bag], [F(16.8), bag]]); }
  if (f >= F(32)) { // cep yoklama: elleri kalçada, sweat cebinde
    const cep = poz({ kolL: { on: 0.15, yan: 0.25, ic: 0.3, dirsek: 0.9, kivrim: 0.8 }, kolR: { on: 0.2, yan: 0.3, ic: 0.3, dirsek: 0.95, kivrim: 0.8 }, basEg: 0.35 }, ayak);
    P = gec(f, [[F(32), ayak], [F(32.6), cep], [F(34.2), cep], [F(35.6), savun]]);
    P.kolL.dirsek += sal(f, 0.18, 0.9); P.kolR.dirsek += sal(f, 0.18, 0.8, 1);
    emo = "korkmus"; vis = ag(f, "oda_03");
  }
  if (f >= F(42.2)) { P = AYAKTA(YER.kiz, YON.kiz - 0.3); emo = "saskin"; vis = null; }
  // düğmeye uzanır; teyze bileğini yakalar
  if (f >= F(47.5)) {
    const yak = AYAKTA([-0.4, 0, 3.75], PI / 2 + 0.25);
    const uzan = poz({ kolR: { on: 1.05, yan: 0.0, ic: 0.1, dirsek: 0.25, kivrim: 0.3 }, belEg: 0.12 }, yak);
    P = gec(f, [[F(47.5), poz({ kok: [-0.9, 0, 3.3] }, yak)], [F(48.5), yak], [F(49.2), uzan], [F(50.4), uzan], [F(51.6), yak]]);
    emo = f < F(49.4) ? "notr" : "korkmus"; lookX = f < F(49.4) ? 0 : 0.5;
  }
  const otur = poz({ kolL: { on: 0.5, ic: 0.8, dirsek: 1.4 }, kolR: { on: 0.5, ic: 0.8, dirsek: 1.4 } }, YERDE_OTUR(YER.kiz, YON.kiz, -0.12));
  if (f >= F(53)) { P = gec(f, [[F(53), AYAKTA([-0.4, 0, 3.75], PI / 2)], [F(54.6), otur]]); emo = "korkmus"; vis = ag(f, "kiz_05", "final_02"); }
  if (f >= F(143.5)) emo = "uzgun";
  // final: koşup basar
  if (f >= F(167.4)) {
    const kos = AYAKTA([-0.42, 0, 3.8], PI / 2 + 0.3);
    const bas = poz({ kolR: { on: 1.25, yan: -0.05, dirsek: 0.15, kivrim: 0.2 }, belEg: 0.3, basEg: 0.2 }, kos);
    P = gec(f, [[F(167.6), otur], [F(168.4), DIZ_COK([-0.8, 0, 3.5], PI / 2 + 0.3)], [F(169.4), kos], [F(170.1), bas], [F(171.5), bas], [F(172.5), kos]]);
    emo = f < F(170.1) ? "kararli" : "korkmus";
  }
  let lookY = 0;
  if (f >= F(172.5)) { // geri adım → topuğu zemindeki düğmeye basar → tavanda bölme açılır → ördek düşer
    const dur = AYAKTA(KIZ_K0, KIZ_Y);
    const yukari = poz({ basEg: -0.4, belEg: -0.1 }, KIZ_ADIM);
    const kaldir = poz({ bacR: { on: -0.1, diz: 1.0, bilek: 0.45 }, basEg: -0.4, belEg: -0.05 }, KIZ_ADIM);
    const irk = poz({ basEg: 0.35, belEg: 0.12, kolL: { on: 0.9, yan: 0.3, dirsek: 1.7 }, kolR: { on: 0.85, yan: 0.3, dirsek: 1.8 } }, AYAKTA(KIZ_ADIM_KOK, KIZ_ADIM_Y));
    P = gec(f, [[F(184.05), dur], [F(184.5), KIZ_ADIM], [F(185.1), KIZ_ADIM], [F(185.35), yukari], [F(185.5), yukari], [F(185.7), kaldir], [F(186.1), kaldir], [F(186.3), irk]]);
    emo = "dehset"; lookY = f > F(185.2) && f < F(186.1) ? -0.7 : f >= F(186.1) ? 0.5 : 0;
  }
  return { ...kar(P, emo, vis, 0, lookX), lookY };
}
function odaKurye(f: number): Kar {
  const otur = YERDE_OTUR(YER.kurye, YON.kurye, -0.3);
  const bel = poz({ kolR: { on: -0.4, yan: 0.45, ic: -0.6, dirsek: 1.7, kivrim: 0.5 }, belEg: 0.12, basEg: 0.12 }, otur);
  let P = gec(f, [[0, poz({ kok: [-1.72, 0, 5.2], yaw: PI / 2 }, otur)], [30, bel]]);
  let emo: Kar["emo"] = "aci", vis = null as Kar["vis"], lookX = 0;
  if (f >= F(7)) { vis = ag(f, "c_01"); }
  // D5-D6: kalkar, duvara topallar, yumruklar
  if (f >= F(21.4)) {
    const duvar: V3 = [-3.6, 0, 4.6];
    const w = (() => { const p = (f - F(21.6)) / (F(25.6) - F(21.6)); return p >= 0 && p <= 1 ? YURU(p * 7, [lerp(-1.72, -3.5, p), 0, lerp(5.2, 4.6, p)], lerp(YON.kurye, -PI / 2 - 0.1 + 2 * PI * 0, Math.min(1, p * 3)) - (p * 3 < 1 ? 0 : 0)) : null; })();
    if (f < F(21.6)) P = gec(f, [[F(21.4), otur], [F(21.6), DIZ_COK(YER.kurye, YON.kurye)]]);
    else if (w) { P = poz({ kolR: { on: -0.4, yan: 0.45, ic: -0.6, dirsek: 1.7 } }, w); P.kalcaYan = 0.06 * Math.sin((f - F(21.6)) * 0.28); }
    else {
      const dur = AYAKTA(duvar, -PI / 2);
      const vur = (t0: number) => clamp(1 - Math.abs(f - F(t0)) / 6, 0, 1);
      const v = Math.max(vur(26.55), vur(27.55), vur(28.45));
      P = poz({ kolL: { on: 1.3 + 0.25 * v, yan: 0.1, dirsek: 0.9 - 0.7 * v, kivrim: 1.1 }, basEg: f > F(28.8) ? 0.05 : -0.05, basYaw: f > F(28.9) ? 0.4 : 0 }, dur);
    }
    emo = f < F(26) ? "korkmus" : "supheli"; vis = ag(f, "oda_01", "oda_02");
  }
  const otur2 = YERDE_OTUR([-1.55, 0, 5.15], YON.kurye, -0.25);
  if (f >= F(32)) { P = otur2; emo = "supheli"; vis = ag(f, "kurye_01", "kurye_02"); lookX = 0.3; }
  if (f >= F(110)) emo = "aci";
  if (f >= F(156.8)) { // kalkar: "Ben basıyorum"
    P = gec(f, [[F(156.8), otur2], [F(157.6), DIZ_COK([-1.4, 0, 5.0], PI / 2 - 0.4)], [F(158.4), AYAKTA([-1.25, 0, 4.85], PI / 2 - 0.35)]]);
    emo = "kararli"; vis = ag(f, "final_01");
    if (f > F(167.4)) P = AYAKTA([-0.95, 0, 4.7], PI / 2 - 0.35);
  }
  if (f >= F(172.5)) {
    const d = AYAKTA([-0.95, 0, 4.7], PI / 2 - 1.0);
    P = gec(f, [[F(185.15), d], [F(185.45), poz({ basEg: -0.35 }, d)], [F(186.05), poz({ basEg: -0.35 }, d)], [F(186.35), poz({ basEg: 0.25, belEg: 0.08 }, d)]]);
    emo = "dehset";
  }
  return kar(P, emo, vis, 0, lookX);
}
const ODA_FN = { gobekli: odaGobekli, teyze: odaTeyze, influencer: odaKiz, kurye: odaKurye } as const;

// ================================================================= ÇİZİM yardımcıları
type Oge = { z: number; el: React.ReactNode };
const karOge = (k: Kamera, id: Id, kr: Kar, uid: string, t = 0, filtre?: string, zemin = true): Oge => {
  const c0 = canlandir(kr, uid.length * 31 + t, uid.length * 1.7);
  const c = zemin && kr.P.kok[1] === 0 ? { ...c0, P: yereKoy(c0.P, id) } : c0;
  const T = TASARIM[id];
  const zz = proj(k, [kr.P.kok[0], 0.9, kr.P.kok[2]]).z;
  const el = <Karakter key={uid} T={T} P={c.P} k={k} isik={ISIK} uid={uid} bas={{ emotion: c.emo, kapali: c.kapali, viseme: c.vis, lookX: c.lookX, lookY: c.lookY }} />;
  return { z: zz, el: filtre ? <g key={uid} filter={filtre}>{el}</g> : el };
};
const sirala = (l: Oge[]) => [...l].sort((a, b) => b.z - a.z).map((o) => o.el);

// ---- final: büyük düğmeye basılır → kaide yavaşça yere gömülür → tok bir ses → paneller açılır, düğmeler zeminden, duvarlardan, tavandan yükselir.
// Görsel referans (kullanıcı): parlak beyaz oda, büyük çokgen paneller, kare zemin fayansları, kırmızı yansımalar;
// her düğme: altıgen beyaz taban + kırmızı kapak + parlayan halka + kendi 3 haneli sayacı (basılınca bir artar).
// KURAL: basılmadan hiçbir bölme açılmaz, hiçbir eşya gelmez. Basılan düğme içeri göçer, geri çıkar.
// Bölmeler (altıgen) rastgele bir yerde ama yalnız düğmelerin ARASINDAKİ boşlukta açılır, eşyayı fırlatır, hızla kapanır.
type Yuz = "arka" | "on" | "sol" | "sag" | "zemin" | "tavan";
type Hx = { c: V3; eu: V3; ev: V3; n: V3; yuz: Yuz; sira: number };
const YUZLER: Record<Yuz, { eu: V3; ev: V3; n: V3; yer: (u: number, v: number) => V3; u: [number, number]; v: [number, number] }> = {
  arka: { eu: [1, 0, 0], ev: [0, 1, 0], n: [0, 0, -1], yer: (u, v) => [u, v, 9.995], u: [-3.6, 3.6], v: [0.3, 3.3] },
  on: { eu: [-1, 0, 0], ev: [0, 1, 0], n: [0, 0, 1], yer: (u, v) => [-u, v, -1.995], u: [-3.6, 3.6], v: [0.3, 3.3] },
  sol: { eu: [0, 0, 1], ev: [0, 1, 0], n: [-1, 0, 0], yer: (u, v) => [3.995, v, u], u: [-1.6, 9.6], v: [0.3, 3.3] },
  sag: { eu: [0, 0, -1], ev: [0, 1, 0], n: [1, 0, 0], yer: (u, v) => [-3.995, v, -u], u: [-9.6, 1.6], v: [0.3, 3.3] },
  zemin: { eu: [1, 0, 0], ev: [0, 0, 1], n: [0, 1, 0], yer: (u, v) => [u, 0.002, v], u: [-3.55, 3.55], v: [-1.4, 9.55] },
  tavan: { eu: [1, 0, 0], ev: [0, 0, -1], n: [0, -1, 0], yer: (u, v) => [u, 3.598, -v], u: [-3.55, 3.55], v: [-9.55, 1.4] },
};
const yuzHx = (yuz: Yuz, c: V3, sira = 0): Hx => ({ c, eu: YUZLER[yuz].eu, ev: YUZLER[yuz].ev, n: YUZLER[yuz].n, yuz, sira });
const hp = (h: Hx, du: number, dv: number, dn = 0): V3 => add(add(add(h.c, scl(h.eu, du)), scl(h.ev, dv)), scl(h.n, dn));
const cokgen = (h: Hx, r: number, dn = 0, n = 6, a0 = PI / 6, du = 0, dv = 0): V3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2 + a0; return hp(h, du + Math.cos(a) * r, dv + Math.sin(a) * r, dn); });
const hash = (c: V3) => { const s = Math.sin(c[0] * 12.9898 + c[1] * 78.233 + c[2] * 37.719) * 43758.5453; return s - Math.floor(s); };
/** düzenli, şaşırtmalı ızgara (u adımı, v adımı) */
const izgara = (yuz: Yuz, du: number, dv: number, ou: number, ov: number): Hx[] => {
  const Y = YUZLER[yuz], out: Hx[] = [];
  for (let j = -30; j <= 30; j++) {
    const v = ov + j * dv;
    if (v < Y.v[0] + 0.15 || v > Y.v[1] - 0.15) continue;
    for (let i = -30; i <= 30; i++) {
      const u = ou + i * du + (Math.abs(j) % 2 ? du / 2 : 0);
      if (u < Y.u[0] + 0.15 || u > Y.u[1] - 0.15) continue;
      out.push(yuzHx(yuz, Y.yer(u, v)));
    }
  }
  return out;
};
/** bir eklemin dünya konumu (boy ölçeğiyle, zemine oturtulmuş) */
const eklem = (P: Poz, id: Id, sec: (J: ReturnType<typeof iskelet>) => V3): V3 => {
  const T = TASARIM[id], Q = yereKoy(P, id), J = iskelet(Q, T.geo);
  return add(Q.kok, scl(sub(sec(J), Q.kok), T.olcek));
};
const uz2 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// göbekli: geriye yaslanırken sağ eli yerdeki düğmeye gelir
const GOB_OTUR = YERDE_OTUR(YER.gobekli, YON.gobekli, -0.42);
const GOB_BAS = poz({ yatX: -0.5, kolR: { on: -0.5, yan: 0.75, dirsek: 0.06, kivrim: 0.2, bilek: 0.45 }, basYaw: 0.35, basEg: -0.05 }, GOB_OTUR);
const GOB_EL = eklem(GOB_BAS, "gobekli", (J) => J.kolR.bilek);
// kız: dehşetle geri adım atar, arka topuğu bir zemin düğmesine gelir
const KIZ_K0: V3 = [-0.42, 0, 3.8], KIZ_Y = PI / 2 + 0.6;
const KIZ_ILERI: V3 = [Math.sin(KIZ_Y), 0, Math.cos(KIZ_Y)];
const KIZ_ADIM_Y = KIZ_Y - 0.6; // geri çekilirken kuryeden uzağa, yana döner
const kizAdim = (kok: V3) => poz({
  kok, belEg: -0.06, basEg: 0.08,
  bacR: { on: -0.45, yan: 0.03, diz: 0.12, bilek: 0.32 }, bacL: { on: 0.1, yan: 0.06, diz: 0.2, bilek: -0.1 },
  kolL: { on: 0.6, yan: 0.35, dirsek: 1.45, kivrim: 0.3 }, kolR: { on: 0.55, yan: 0.3, dirsek: 1.5, kivrim: 0.3 },
}, AYAKTA(kok, KIZ_ADIM_Y));
const KIZ_ADIM_KOK = add(KIZ_K0, [-Math.sin(KIZ_ADIM_Y) * 0.35, 0, -Math.cos(KIZ_ADIM_Y) * 0.35]);
const KIZ_ADIM = kizAdim(KIZ_ADIM_KOK);
const KIZ_TOPUK = eklem(KIZ_ADIM, "influencer", (J) => J.bacR.ayak);
// sabit (hikâyedeki) iki zemin düğmesi
export const KIZ_DUGME = yuzHx("zemin", [KIZ_TOPUK[0] - KIZ_ILERI[0] * 0.04, 0.002, KIZ_TOPUK[2] - KIZ_ILERI[2] * 0.04], 3);
export const GOB_DUGME = yuzHx("zemin", [GOB_EL[0], 0.002, GOB_EL[2]], 9);
const GOB_ILERI: V3 = [Math.sin(YON.gobekli), 0, Math.cos(YON.gobekli)];
const GOB_AYAK = scl(add(eklem(GOB_OTUR, "gobekli", (J) => J.bacL.ayak), eklem(GOB_OTUR, "gobekli", (J) => J.bacR.ayak)), 0.5);
const TEY_OTUR = YERDE_OTUR(YER.teyze, YON.teyze, -0.15);
const TEY_AYAK = scl(add(eklem(TEY_OTUR, "teyze", (J) => J.bacL.ayak), eklem(TEY_OTUR, "teyze", (J) => J.bacR.ayak)), 0.5);
// zeminde kimsenin durmadığı yerlere (ızgara; karakterler, kaide kuyusu ve iki sabit düğmenin çevresi boş)
const YASAK: [V3, number][] = [
  [[KAIDE[0], 0, KAIDE[2]], 0.75], [YER.gobekli, 0.75], [GOB_AYAK, 0.5], [YER.teyze, 0.75], [TEY_AYAK, 0.5],
  [KIZ_K0, 0.6], [KIZ_ADIM_KOK, 0.6], [[-0.95, 0, 4.7], 0.6], [KIZ_DUGME.c, 0.85], [GOB_DUGME.c, 0.85],
];
const PANEL = [[-1.6, 1.2], [1.6, 1.2], [-1.6, 5.2], [1.6, 5.2], [-1.6, 8.6], [1.6, 8.6]];
export const ZEMIN_D = [...izgara("zemin", 1.5, 1.4, 0.0, 0.0).filter((h) => YASAK.every(([p, r]) => Math.hypot(h.c[0] - p[0], h.c[2] - p[2]) > r)), KIZ_DUGME, GOB_DUGME];
const TAVAN_D = izgara("tavan", 1.5, 1.4, 0.0, -0.3).filter((h) => PANEL.every(([x, z]) => Math.abs(h.c[0] - x) > 0.85 || Math.abs(h.c[2] - z) > 0.7));
const DUVAR_D = [...izgara("arka", 1.2, 0.72, 0, 0.75), ...izgara("on", 1.2, 0.72, 0.2, 0.75), ...izgara("sol", 1.2, 0.72, 0.3, 0.75), ...izgara("sag", 1.2, 0.72, -0.3, 0.75)];
const DUGMELER: Hx[] = [...DUVAR_D, ...TAVAN_D, ...ZEMIN_D].map((h, i) => ({ ...h, sira: i }));
export const KIZ_D = DUGMELER.find((h) => uz2(h.c, KIZ_DUGME.c) < 1e-6)!;
const GOB_D = DUGMELER.find((h) => uz2(h.c, GOB_DUGME.c) < 1e-6)!;
/** her düğmenin kendi sayacı */
const SAYAC0 = (h: Hx) => 2 + Math.floor(hash(h.c) * 97);
/** düğmelerden uzak, boş bir yer (bölme için): hedefe en yakın, her düğmeye ≥0.6 m */
const bosluk = (yuz: Yuz, hedef: V3): Hx => {
  const Y = YUZLER[yuz], komsu = DUGMELER.filter((h) => h.yuz === yuz);
  let en: V3 = hedef, d0 = 1e9;
  for (let u = Y.u[0] + 0.4; u <= Y.u[1] - 0.4; u += 0.05) for (let v = Y.v[0] + 0.4; v <= Y.v[1] - 0.4; v += 0.05) {
    const c = Y.yer(u, v);
    if (komsu.some((h) => uz2(h.c, c) < 0.52)) continue;
    const d = uz2(c, hedef);
    if (d < d0) { d0 = d; en = c; }
  }
  return yuzHx(yuz, en);
};
export const ORDEK_BOLME = bosluk("tavan", [KIZ_ADIM_KOK[0] + KIZ_ILERI[0] * 0.6, 3.6, KIZ_ADIM_KOK[2] + KIZ_ILERI[2] * 0.6]);
export const TERLIK_BOLME = bosluk("sol", [3.995, 1.1, YER.gobekli[2] + 0.3]);
const TERLIK_YER: V3 = [YER.gobekli[0] + GOB_ILERI[0] * 0.62 - GOB_ILERI[2] * 0.28, 0.02, YER.gobekli[2] + GOB_ILERI[2] * 0.62 + GOB_ILERI[0] * 0.28];
const ORDEK_YER: V3 = [ORDEK_BOLME.c[0], 0.075, ORDEK_BOLME.c[2]];
const rampa = (f: number, a: number, b: number) => yumus5(clamp((f - F(a)) / (F(b) - F(a)), 0, 1));
// zaman çizelgesi (eski devam saniyesi)
const T_BATMA = [171.0, 174.9]; // kaide yavaşça yere gömülür
const T_TOK = 175.25; // tok ses; paneller açılır
const kaideBatma = (f: number) => rampa(f, T_BATMA[0], T_BATMA[1]) * 1.12;
const donusum = (f: number) => rampa(f, T_TOK, T_TOK + 0.35);
/** düğmenin yüzeyden çıkışı 0..1 (sıra sıra, yakından uzağa, kısa mekanik hareket) */
const cikis = (h: Hx, f: number) => {
  const d = Math.hypot(h.c[0] - KAIDE[0], h.c[2] - KAIDE[2]);
  const t0 = T_TOK + 0.15 + d * 0.16 + hash(h.c) * 0.35;
  return rampa(f, t0, t0 + 0.45);
};
/** basılan düğmenin içeri göçme miktarı */
const basim = (h: Hx, f: number) =>
  h === KIZ_D ? rampa(f, 184.55, 184.62) * (1 - rampa(f, 185.6, 185.85))
  : h === GOB_D ? rampa(f, 187.45, 187.52) * (1 - rampa(f, 188.05, 188.3)) : 0;
export const sayac = (h: Hx, f: number) => SAYAC0(h) + ((h === KIZ_D && f >= F(184.6)) || (h === GOB_D && f >= F(187.5)) ? 1 : 0);
/** bölme: hızlı açılır, eşyayı fırlatır, hızla kapanır */
const bolmeAcik = (h: Hx, f: number) =>
  h === ORDEK_BOLME ? rampa(f, 185.1, 185.2) * (1 - rampa(f, 185.42, 185.55))
  : h === TERLIK_BOLME ? rampa(f, 187.7, 187.8) * (1 - rampa(f, 188.02, 188.15)) : 0;

const ISIK_Y: V3 = [0.35, 0.85, -0.4];
const tonla = (nn: V3) => { const d = nn[0] * ISIK_Y[0] + nn[1] * ISIK_Y[1] + nn[2] * ISIK_Y[2]; return d > 0.55 ? "#fbfcfd" : d > 0.15 ? "#e6ebef" : d > -0.2 ? "#d3dbe1" : "#c2ccd4"; };
/** yerleşik düğme: altıgen taban (pahlı) + kırmızı kapak + halka + sayaç */
function Dugme({ k, h, c, bas, yan, sayi }: { k: Kamera; h: Hx; c: number; bas: number; yan: number; sayi: number }) {
  const pz = proj(k, h.c);
  if (pz.z < 0.25 || c <= 0) return null;
  const zemin = h.yuz === "zemin";
  const R0 = 0.19, R1 = 0.165, H = (zemin ? 0.1 : 0.07) * c;
  const kapU = zemin ? 0 : 0.045, kapR = 0.085;
  const alt = cokgen(h, R0, 0.001), ust = cokgen(h, R1, H);
  const kamYon = (q: V3) => sub(k.poz, q);
  const yanlar = alt.map((a, i) => {
    const b = alt[(i + 1) % 6], c2 = ust[(i + 1) % 6], d = ust[i];
    const m = scl(add(a, c2), 0.5), nn = sub(scl(add(a, b), 0.5), h.c);
    const nl = Math.hypot(...nn); const nN: V3 = [nn[0] / nl, nn[1] / nl, nn[2] / nl];
    const v = kamYon(m); const gor = nN[0] * v[0] + nN[1] * v[1] + nN[2] * v[2] > 0;
    return { pts: [a, b, c2, d], gor, nN, m };
  });
  // sayaç: zeminde kameraya en çok bakan yan yüzde; duvar/tavanda ön yüzde kapağın altında
  const lcdPts: V3[] = (() => {
    if (zemin) {
      const y = yanlar.filter((q) => q.gor).sort((p, q) => { const vp = kamYon(p.m), vq = kamYon(q.m); return (q.nN[0] * vq[0] + q.nN[2] * vq[2]) / Math.hypot(vq[0], vq[2]) - (p.nN[0] * vp[0] + p.nN[2] * vp[2]) / Math.hypot(vp[0], vp[2]); })[0];
      if (!y) return [];
      const [a, b, c2, d] = y.pts; const L = (t: number, s: number) => add(add(add(scl(a, (1 - t) * (1 - s)), scl(b, t * (1 - s))), scl(c2, t * s)), scl(d, (1 - t) * s));
      return [L(0.12, 0.22), L(0.88, 0.22), L(0.88, 0.8), L(0.12, 0.8)].map((q) => add(q, scl(y.nN, 0.003)));
    }
    return [hp(h, -0.095, -0.06, H + 0.002), hp(h, 0.095, -0.06, H + 0.002), hp(h, 0.095, -0.125, H + 0.002), hp(h, -0.095, -0.125, H + 0.002)];
  })();
  const lp = lcdPts.map((q) => proj(k, q));
  const lcdH = lp.length ? Math.hypot(lp[3].x - lp[0].x, lp[3].y - lp[0].y) : 0;
  const lcdW = lp.length ? Math.hypot(lp[1].x - lp[0].x, lp[1].y - lp[0].y) : 0;
  const kapUst = H + lerp(0.04, 0.006, bas);
  const kap = (dn: number, r: number) => cokgen(h, r, dn, 18, 0, 0, kapU);
  const lp0 = lp.length ? { x: (lp[0].x + lp[1].x + lp[2].x + lp[3].x) / 4, y: (lp[0].y + lp[1].y + lp[2].y + lp[3].y) / 4 } : null;
  let aci = lp.length ? (Math.atan2(lp[1].y - lp[0].y, lp[1].x - lp[0].x) * 180) / PI : 0;
  if (aci > 90) aci -= 180; else if (aci < -90) aci += 180;
  return (
    <g>
      <Duz k={k} pts={cokgen(h, 0.34, 0.001, 18, 0)} renk="#ff2a3a" kontur={0} op={0.1 * yan * c} />
      {c < 1 && <Duz k={k} pts={cokgen(h, R0 + 0.015, 0.001)} renk="#140c0e" kontur={1.2} />}
      {yanlar.filter((q) => q.gor).map((q, i) => <Duz key={i} k={k} pts={q.pts} renk={tonla(q.nN)} kontur={1.3} />)}
      <Duz k={k} pts={ust} renk="#f7f9fa" kontur={1.5} />
      {c > 0.85 && <Duz k={k} pts={kap(H + 0.001, 0.118)} renk="#ff3442" kontur={0} op={0.45 + 0.35 * yan} />}
      {[H + 0.002, lerp(H, kapUst, 0.4), lerp(H, kapUst, 0.75)].map((dn, i) => <Duz key={`k${i}`} k={k} pts={kap(dn, kapR)} renk="#93101a" kontur={0} />)}
      <Duz k={k} pts={kap(kapUst, kapR)} renk={c < 0.85 ? "#7a1016" : bas > 0.5 ? "#b0121c" : "#e3212b"} kontur={1.4} />
      <Duz k={k} pts={cokgen(h, 0.024, kapUst + 0.001, 10, 0, -0.028, kapU + 0.028)} renk="#ffffff" kontur={0} op={(0.3 + 0.35 * yan) * (1 - bas) * c} />
      {lp.length === 4 && lcdH > 2 && <path d={`M${lp.map((q) => `${q.x} ${q.y}`).join("L")}Z`} fill="#141518" stroke={MUR} strokeWidth={1} />}
      {lp0 && lcdH > 6 && c > 0.9 && (
        <text x={lp0.x} y={lp0.y} transform={`rotate(${aci} ${lp0.x} ${lp0.y})`} textAnchor="middle" dominantBaseline="central" fontFamily="monospace" fontWeight={700} fontSize={lcdH * 0.82} textLength={lcdW * 0.84} lengthAdjust="spacingAndGlyphs" fill="#ff3a3a">{String(sayi).padStart(3, "0")}</text>
      )}
    </g>
  );
}
function Bolme({ k, h, a }: { k: Kamera; h: Hx; a: number }) {
  if (a <= 0 || proj(k, h.c).z < 0.25) return null;
  return (
    <g>
      <Duz k={k} pts={cokgen(h, 0.26 * a, 0.003)} renk="#3b0d13" kontur={1.8} />
      <Duz k={k} pts={cokgen(h, 0.21 * a, 0.004)} renk="#060203" kontur={0} />
      <Duz k={k} pts={cokgen(h, 0.07 * a, 0.005, 12, 0)} renk="#ff2a2a" kontur={0} op={0.3} />
    </g>
  );
}
// büyük çokgen panel derzleri (duvar, tavan) ve kare zemin fayansları
const PANEL_DERZ: [V3, V3][] = (() => {
  const out: [V3, V3][] = [];
  for (const yuz of ["arka", "on", "sol", "sag", "tavan"] as Yuz[]) {
    const Y = YUZLER[yuz], du = 1.9, dv = yuz === "tavan" ? 2.0 : 1.25;
    const nu = Math.ceil((Y.u[1] - Y.u[0]) / du), nv = Math.ceil((Y.v[1] - Y.v[0] + 0.6) / dv);
    const P = (i: number, j: number): V3 => {
      const u = Y.u[0] - 0.2 + i * du, v = Y.v[0] - 0.3 + j * dv;
      const ic = i > 0 && i < nu && j > 0 && j < nv;
      const jit = ic ? 0.45 : 0;
      return Y.yer(u + (hash([u, v, 1]) - 0.5) * jit, v + (hash([v, u, 2]) - 0.5) * jit * 0.6);
    };
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      if (i < nu) out.push([P(i, j), P(i + 1, j)]);
      if (j < nv) out.push([P(i, j), P(i, j + 1)]);
      if (i < nu && j < nv && hash([i, j, yuz.length]) > 0.55) out.push(hash([j, i, 3]) > 0.5 ? [P(i, j), P(i + 1, j + 1)] : [P(i + 1, j), P(i, j + 1)]);
    }
  }
  for (let x = -3.0; x <= 3.01; x += 1.0) out.push([[x, 0.002, -1.95], [x, 0.002, 9.95]]);
  for (let z = -1.5; z <= 9.6; z += 1.0) out.push([[-3.95, 0.002, z], [3.95, 0.002, z]]);
  return out;
})();
function FinalKatman({ k, f }: { k: Kamera; f: number }) {
  const dn = donusum(f);
  if (dn <= 0) return null;
  const kirmizi = f > F(177) ? (1 - rampa(f, 184, 185.2)) * (0.1 + 0.09 * Math.max(0, Math.sin(f * 0.21))) : 0;
  const yan = (h: Hx) => 0.55 + 0.45 * Math.max(0, Math.cos((f + h.sira * 7) * 0.3));
  return (
    <g>
      <defs>
        <linearGradient id="fkYans" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff2a3a" stopOpacity={0.55} /><stop offset="1" stopColor="#ff2a3a" stopOpacity={0} /></linearGradient>
        <linearGradient id="fkBeyaz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.7} /><stop offset="1" stopColor="#ffffff" stopOpacity={0} /></linearGradient>
      </defs>
      <g opacity={0.5 * dn}>{PANEL_DERZ.map(([a, b], i) => <Duz key={i} k={k} pts={[a, b]} renk="none" kontur={1.3} />)}</g>
      {/* parlak zemin: tavan ışıklarının ve düğmelerin yansıması */}
      <g opacity={dn}>
        {PANEL.map(([x, z], i) => { const p = proj(k, [x, -3.6, z]); if (p.z < 0.3) return null; return <rect key={`py${i}`} x={p.x - 0.5 * p.s} y={p.y - 0.2 * p.s} width={1.0 * p.s} height={0.9 * p.s} fill="url(#fkBeyaz)" opacity={0.35} />; })}
        {ZEMIN_D.map((h, i) => { const c = cikis(h, f); const p = proj(k, h.c); if (c <= 0 || p.z < 0.3) return null; return <rect key={`ry${i}`} x={p.x - 0.07 * p.s} y={p.y + 0.02 * p.s} width={0.14 * p.s} height={0.55 * p.s} fill="url(#fkYans)" opacity={c * (0.6 + 0.4 * yan(h))} />; })}
      </g>
      {/* kırmızı ışık şeritleri */}
      <g opacity={dn}>
        {([[[-0.5, 3.42, 9.99], [0.5, 3.42, 9.99], [0.5, 3.36, 9.99], [-0.5, 3.36, 9.99]], [[3.99, 3.3, 1.6], [3.99, 3.3, 1.75], [3.99, 2.6, 1.75], [3.99, 2.6, 1.6]], [[-3.99, 3.3, 1.6], [-3.99, 3.3, 1.75], [-3.99, 2.6, 1.75], [-3.99, 2.6, 1.6]], [[3.99, 3.3, 6.2], [3.99, 3.3, 6.35], [3.99, 2.6, 6.35], [3.99, 2.6, 6.2]], [[-3.99, 3.3, 6.2], [-3.99, 3.3, 6.35], [-3.99, 2.6, 6.35], [-3.99, 2.6, 6.2]]] as V3[][]).map((q, i) => <g key={`s${i}`}><Duz k={k} pts={q} renk="#ff3a48" kontur={0} /><Duz k={k} pts={q} renk="none" kontur={0} /></g>)}
      </g>
      {DUGMELER.filter((h) => h.yuz !== "zemin").map((h) => <Dugme key={`d${h.sira}`} k={k} h={h} c={cikis(h, f)} bas={basim(h, f)} yan={yan(h)} sayi={sayac(h, f)} />)}
      {[ORDEK_BOLME, TERLIK_BOLME].map((h, i) => <Bolme key={`b${i}`} k={k} h={h} a={bolmeAcik(h, f)} />)}
      {kirmizi > 0 && <rect width={1080} height={1920} fill="#ff1a2a" opacity={kirmizi} style={{ mixBlendMode: "multiply" }} />}
    </g>
  );
}
/** dönüşümden sonra odanın kırmızı ışık tonu (karakterlerin de üstüne) */
const KirmiziTon = ({ f }: { f: number }) => { const dn = donusum(f); return dn > 0 ? <rect width={1080} height={1920} fill="#ffc9d0" opacity={0.32 * dn} style={{ mixBlendMode: "multiply" }} /> : null; };
/** zemin düğmeleri (karakterlerle derinliğe göre sıralanır) */
const zeminDugmeler = (k: Kamera, f: number): Oge[] => donusum(f) <= 0 ? [] : ZEMIN_D.map((h0) => {
  const h = DUGMELER.find((d) => d.yuz === "zemin" && uz2(d.c, h0.c) < 1e-6)!;
  return { z: proj(k, h.c).z, el: <Dugme key={`z${h.sira}`} k={k} h={h} c={cikis(h, f)} bas={basim(h, f)} yan={0.55 + 0.45 * Math.max(0, Math.cos((f + h.sira * 7) * 0.3))} sayi={sayac(h, f)} /> };
});
/** basılınca açılan bölmelerden gelen eşyalar (karakterlerle derinliğe göre sıralanır) */
const finalNesneler = (k: Kamera, f: number): Oge[] => {
  const l: Oge[] = [];
  // ördek: tavandan düşer (gerçek yerçekimi), zıplar, yan yatar
  const t0 = F(185.28);
  if (f >= t0) {
    const t = (f - t0) / 30, y0 = ORDEK_BOLME.c[1] - 0.12, tIn = Math.sqrt((2 * (y0 - ORDEK_YER[1])) / 9.8);
    let y = ORDEK_YER[1], don = 0, dx = 0;
    if (t < tIn) { y = y0 - 4.9 * t * t; don = t * 420; }
    else { const s = t - tIn, z = 0.42; if (s < z) y = ORDEK_YER[1] + 0.22 * Math.sin((s / z) * PI); don = tIn * 420 + Math.min(s, z) * 260; dx = Math.min(s, z) * 0.3; }
    const pos: V3 = [ORDEK_YER[0] + dx * 0.6, y, ORDEK_YER[2] - dx * 0.4];
    const p = proj(k, pos);
    if (p.z > 0.25) {
      const r = 0.085 * p.s;
      l.push({ z: p.z, el: (
        <g key="ordek" transform={`translate(${p.x} ${p.y}) rotate(${don % 360})`}>
          <ellipse cx={0} cy={r * 0.25} rx={r * 1.15} ry={r * 0.75} fill="#ffd23a" stroke={MUR} strokeWidth={2.2} />
          <path d={`M${-r * 1.1} ${r * 0.05} q ${-r * 0.35} ${-r * 0.4} ${-r * 0.2} ${-r * 0.55}`} fill="none" stroke={MUR} strokeWidth={2} />
          <circle cx={r * 0.55} cy={-r * 0.55} r={r * 0.55} fill="#ffd23a" stroke={MUR} strokeWidth={2.2} />
          <path d={`M${r * 1.0} ${-r * 0.6} l${r * 0.5} ${r * 0.08} l${-r * 0.5} ${r * 0.2}Z`} fill="#ff8a2a" stroke={MUR} strokeWidth={1.5} />
          <circle cx={r * 0.68} cy={-r * 0.72} r={r * 0.09} fill={MUR} />
          <ellipse cx={-r * 0.1} cy={r * 0.2} rx={r * 0.5} ry={r * 0.28} fill="#f0b81f" />
        </g>
      ) });
    }
  }
  // terlik: duvardaki bölmeden fırlar, göbeklinin omzu üstünden geçip ayaklarının dibine düşer, biraz kayar
  const u0 = F(187.9), u1 = F(188.35), u2 = F(188.6);
  if (f >= u0) {
    const a: V3 = add(TERLIK_BOLME.c, [-0.12, 0, 0]);
    const kay: V3 = [TERLIK_YER[0] - 0.16, TERLIK_YER[1], TERLIK_YER[2] + 0.06];
    if (f < u1) {
      const u = (f - u0) / (u1 - u0);
      const p3: V3 = [lerp(a[0], kay[0], u), lerp(a[1], kay[1], u) + Math.sin(u * PI) * 0.85, lerp(a[2], kay[2], u)];
      const p = proj(k, p3);
      if (p.z > 0.25) {
        const r = 0.13 * p.s;
        l.push({ z: p.z, el: (
          <g key="terlik" transform={`translate(${p.x} ${p.y}) rotate(${u * 560})`}>
            <ellipse rx={r * 1.15} ry={r * 0.4} fill="#3a8ad8" stroke={MUR} strokeWidth={2.2} />
            <path d={`M${-r * 0.15} ${-r * 0.3} q ${r * 0.45} ${-r * 0.5} ${r * 0.9} 0`} fill="none" stroke="#2a64a0" strokeWidth={r * 0.3} strokeLinecap="round" />
          </g>
        ) });
      }
    } else {
      const s = yumus5(clamp((f - u1) / (u2 - u1), 0, 1));
      const c: V3 = [lerp(kay[0], TERLIK_YER[0], s), 0.004, lerp(kay[2], TERLIK_YER[2], s)];
      const th = 0.9 + 0.5 * s;
      const ax: V3 = [Math.cos(th), 0, Math.sin(th)], ay: V3 = [-Math.sin(th), 0, Math.cos(th)];
      const P2 = (x: number, w: number, y = 0): V3 => add(add(add(c, scl(ax, x)), scl(ay, w)), [0, y, 0]);
      const taban: V3[] = [];
      for (let i = 0; i <= 12; i++) { const a2 = (i / 12) * PI; taban.push(P2(0.13 + Math.sin(a2) * 0.0, 0, 0)); }
      const tabanYol: V3[] = Array.from({ length: 20 }, (_, i) => { const a2 = (i / 20) * PI * 2; const gen = Math.cos(a2) > 0 ? 0.055 : 0.045; return P2(Math.cos(a2) * 0.14, Math.sin(a2) * gen, 0.0); });
      const ust: V3[] = tabanYol.map((q) => add(q, [0, 0.022, 0]));
      const bant: V3[] = [P2(0.0, -0.052, 0.022), P2(0.06, -0.05, 0.022), P2(0.06, 0.05, 0.022), P2(0.0, 0.052, 0.022), P2(0.0, 0.05, 0.05), P2(0.06, 0.0, 0.06), P2(0.0, -0.05, 0.05)];
      const p = proj(k, c);
      if (p.z > 0.25) l.push({ z: p.z, el: (
        <g key="terlik">
          <Duz k={k} pts={tabanYol} renk="#1f5c99" kontur={2} />
          <Duz k={k} pts={ust} renk="#3a8ad8" kontur={2} />
          <Duz k={k} pts={bant} renk="#2a64a0" kontur={2} />
        </g>
      ) });
    }
  }
  return l;
};

// ================================================================= DÜĞME YAKIN (insert)
function DugmeYakin({ f, parmak = 0, basildi = 0 }: { f: number; parmak?: number; basildi?: number }) {
  const led = 0.55 + 0.45 * Math.max(0, Math.sin(f * 0.11));
  const cok = basildi * 26;
  return (
    <g>
      <rect width={1080} height={1920} fill="#e8eef1" />
      <rect x={140} y={1080} width={800} height={900} fill="#f7f9fa" stroke={MUR} strokeWidth={6} />
      <rect x={140 + 560} y={1080} width={240} height={900} fill="#e1e8ed" />
      <ellipse cx={540} cy={1080} rx={400} ry={110} fill="#ffffff" stroke={MUR} strokeWidth={6} />
      <ellipse cx={540} cy={1040 + cok} rx={250} ry={74} fill={`rgba(255,40,50,${0.2 + 0.3 * led})`} />
      <path d={`M 290 ${1050 + cok} L 290 ${960 + cok} A 250 74 0 0 1 790 ${960 + cok} L 790 ${1050 + cok} A 250 74 0 0 1 290 ${1050 + cok} Z`} fill="#b3101a" stroke={MUR} strokeWidth={6} />
      <ellipse cx={540} cy={960 + cok} rx={250} ry={74} fill="#e8222c" stroke={MUR} strokeWidth={6} />
      <ellipse cx={460} cy={940 + cok} rx={90} ry={20} fill="#fff" opacity={0.55} />
      <rect x={430} y={1380} width={220} height={90} rx={10} fill="#1b1d22" stroke={MUR} strokeWidth={5} />
      <text x={540} y={1448} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={64} fill="#ff3a3a">{basildi > 0.5 ? "002" : "001"}</text>
      {parmak > 0 && (
        <g transform={`translate(${lerp(1100, 560, parmak)} ${lerp(500, 880 + cok, parmak)}) rotate(-28)`}>
          <rect x={-60} y={-520} width={130} height={560} rx={60} fill="#f7d2b8" stroke={MUR} strokeWidth={6} />
          <rect x={-58} y={-10} width={126} height={70} rx={30} fill="#f7d2b8" stroke={MUR} strokeWidth={6} />
          <ellipse cx={5} cy={20} rx={38} ry={22} fill="#ff6ab0" stroke={MUR} strokeWidth={4} />
          <rect x={-70} y={-640} width={150} height={150} rx={20} fill="#cbb8f4" stroke={MUR} strokeWidth={6} />
        </g>
      )}
    </g>
  );
}

// ================================================================= GECE: motor (yan görünüş)
function Motor({ k, kok, yon = 1, yatik = 0, teker = 0 }: { k: Kamera; kok: V3; yon?: 1 | -1; yatik?: number; teker?: number }) {
  const W = (x: number, y: number): V3 => {
    const c = Math.cos(yatik), s = Math.sin(yatik);
    return [kok[0] + yon * x * c - 0 * s, y * c + (yatik ? 0.25 : 0) + yon * x * 0 , kok[2] + (yatik ? -y * s : 0)];
  };
  const p = (x: number, y: number) => proj(k, W(x, y));
  const tek = (x: number) => { const q = p(x, 0.32); const r = 0.32 * q.s; return <g key={x}><circle cx={q.x} cy={q.y} r={r} fill="#18181c" stroke={MUR} strokeWidth={3} /><circle cx={q.x} cy={q.y} r={r * 0.45} fill="#8a8a92" stroke={MUR} strokeWidth={2} />{[0, 1, 2].map((i) => { const a = teker + i * 2.094; return <line key={i} x1={q.x} y1={q.y} x2={q.x + Math.cos(a) * r * 0.45} y2={q.y + Math.sin(a) * r * 0.45} stroke={MUR} strokeWidth={2} />; })}</g>; };
  const govde = [[-0.55, 0.35], [-0.2, 0.62], [0.35, 0.66], [0.62, 0.45], [0.5, 0.3], [-0.3, 0.3]].map(([x, y]) => p(x, y));
  const sele = [[-0.5, 0.66], [0.1, 0.7], [0.12, 0.76], [-0.48, 0.74]].map(([x, y]) => p(x, y));
  const gidon = [p(0.48, 0.62), p(0.55, 0.98)];
  return (
    <g>
      {tek(-0.62)}{tek(0.66)}
      <path d={"M" + govde.map((q) => `${q.x} ${q.y}`).join("L") + "Z"} fill="#1fb3a8" stroke={MUR} strokeWidth={3} />
      <path d={"M" + sele.map((q) => `${q.x} ${q.y}`).join("L") + "Z"} fill="#222" stroke={MUR} strokeWidth={3} />
      <line x1={gidon[0].x} y1={gidon[0].y} x2={gidon[1].x} y2={gidon[1].y} stroke="#2a2a30" strokeWidth={0.04 * gidon[0].s} strokeLinecap="round" />
      {(() => { const q = p(0.68, 0.62); return <circle cx={q.x} cy={q.y} r={0.07 * q.s} fill="#fff6c8" stroke={MUR} strokeWidth={2} />; })()}
    </g>
  );
}

// ================================================================= ÇEKİMLER
type Cekim = { a: number; b: number; ciz: (f: number, t: number) => React.ReactNode };
const odaSahne = (k: Kamera, f: number, kimler: ("gobekli" | "teyze" | "influencer" | "kurye")[], ek: Oge[] = [], son?: React.ReactNode) => {
  const l: Oge[] = kimler.map((id) => karOge(k, id, ODA_FN[id](f), `o${id}${Math.floor(f / 1000)}`, f));
  const kz = proj(k, [0, 0.9, 4.2]).z;
  if (kz > 1.6) l.push({ z: proj(k, [0, 0.5, 4.2]).z, el: <Kaide key="kd" k={k} uid={`kd${Math.floor(f / 1000)}`} batma={kaideBatma(f)} /> });
  return (
    <g>
      <OdaArka k={k} />
      <FinalKatman k={k} f={f} />
      {sirala([...l, ...zeminDugmeler(k, f), ...finalNesneler(k, f), ...ek])}
      <KirmiziTon f={f} />
      {son}
    </g>
  );
};
const DORT = ["gobekli", "teyze", "influencer", "kurye"] as const;
const KIZ_ORTA = kamera([1.8, 1.3, 6.3], [-0.7, 1.8, 4.0], 68, 1080, 1920);
const TOPUK = kamera(add(KIZ_DUGME.c, [-0.55, 0.38, -1.2]), add(KIZ_DUGME.c, [0, 0.16, 0]), 40, 1080, 1920);
const GOB_ORTA = kamera([-0.85, 1.2, 2.3], [2.3, 0.6, 3.4], 64, 1080, 1920);
const GENEL = (fov = 52) => kamera([0.0, 2.6, -1.4], [0.0, 0.5, 4.2], fov, 1080, 1920);
const tekli = (id: "gobekli" | "teyze" | "influencer" | "kurye", fRef: number, az: number, yk: number, d: number, fov: number, ne: "bas" | "gog" | "ortaBas" = "ortaBas", dh: V3 = [0, 0, 0]) =>
  kadraj(noktaP(ODA_FN[id](fRef).P, id, ne), az, yk, d, fov, dh);
/** konuşanı önden (yüzü görünür) çek: karakterin bakış yönüne göre, sapma ile 3/4 */
const tekliOn = (id: "gobekli" | "teyze" | "influencer" | "kurye", fRef: number, sapma: number, yk: number, d: number, fov: number, ne: "bas" | "gog" | "ortaBas" = "ortaBas", dh: V3 = [0, 0, 0]) => {
  const P = ODA_FN[id](fRef).P;
  const bak = P.yaw + (P.yatX < -0.8 ? 0 : 0);
  return kadraj(noktaP(P, id, ne), PI - bak + sapma, yk, d, fov, dh);
};
const yakla = (f: number, a: number, b: number, x0: number, x1: number) => lerp(x0, x1, yumus5((f - a) / (b - a)));

// ---- salon / market / cadde / yayın kişileri
function salonGobek(f: number): Kar {
  const yat = poz({ kok: [0.25, 0, 1.55], yaw: -PI / 2, yatX: -PI / 2, yatY: -PI / 2, kalcaY: 0.66, basEg: 0.25, basYaw: -0.15,
    kolL: { on: 1.25, yan: 0.1, ic: 0.4, dirsek: 1.3, kivrim: 0.4 }, kolR: { on: 1.1, yan: 0.1, ic: 0.5, dirsek: 1.45, kivrim: 0.5 },
    bacL: { on: 0.35, diz: 0.5 }, bacR: { on: 0.15, diz: 0.3, yan: 0.06 } });
  let P = yat, emo: Kar["emo"] = "yorgun", vis = ag(f, "gobek_02"), kapali = 0.35;
  if (f >= F(62.5) && f < F(65.2)) { const k2 = poz({ kolR: { on: 0.6, ic: 1.2, dirsek: 1.9 } }, yat); P = gec(f, [[F(62.5), yat], [F(63), k2], [F(64.6), k2], [F(65.2), yat]]); P.kolR.dirsek += sal(f, 0.15, 0.9); }
  if (f >= F(65.2)) { const pak = poz({ kolL: { on: 1.4, yan: 0.2, ic: 0.2, dirsek: 0.9 }, kolR: { on: 1.3, ic: 0.4, dirsek: 1.1 }, basEg: 0.35 }, yat); P = gec(f, [[F(65.2), yat], [F(65.9), pak]]); kapali = 0.15; emo = "uzgun"; }
  if (f >= F(68.4)) { // kanepede oturur, terliğini arar
    const otur = OTUR([0.4, 0, 1.45], PI, 0.52);
    const ara = poz({ belEg: 0.55, basEg: 0.4, basYaw: f < F(69.6) ? -0.5 : 0.5, kolR: { on: 0.9, yan: 0.3, dirsek: 0.2 } }, otur);
    P = gec(f, [[F(68.4), yat], [F(69.2), otur], [F(69.6), ara]]); emo = "saskin"; kapali = 0;
  }
  return kar(P, emo, vis, kapali);
}
function marketGobek(f: number): Kar {
  const cik = yuruAB2(f, F(73.2), F(76.6), [2.1, 0, 3.4], [0.9, 0, 0.75]);
  let P = cik ?? AYAKTA([0.9, 0, 0.75], PI - 0.2);
  P = poz({ kolL: { on: 0.9, yan: 0.05, ic: 0.9, dirsek: 1.6, kivrim: 0.8 }, kolR: { on: 0.85, yan: 0.05, ic: 0.9, dirsek: 1.6, kivrim: 0.8 } }, P);
  let emo: Kar["emo"] = "notr";
  if (f >= F(77)) { P = poz({ basYaw: 0.9 }, AYAKTA([0.9, 0, 0.75], PI - 0.2)); P = poz({ kolL: { on: 0.9, ic: 0.9, dirsek: 1.6 }, kolR: { on: 0.85, ic: 0.9, dirsek: 1.6 } }, P); emo = "saskin"; }
  if (f >= F(82)) { const u = clamp((f - F(82.2)) / 40, 0, 1); P = poz({ kok: [lerp(0.9, 1.7, u), 0, lerp(0.75, 0.0, u)], yaw: PI / 2, belEg: -0.2, kolL: { on: 1.4, yan: 0.6, dirsek: 0.3 }, kolR: { on: 1.3, yan: 0.6, dirsek: 0.4 } }, AYAKTA([0.9, 0, 0.75], PI / 2)); emo = "dehset"; }
  return kar(P, emo, null);
}
function yuruAB2(f: number, f0: number, f1: number, a: V3, b: V3): Poz | null {
  if (f < f0 || f > f1) return null;
  const t = (f - f0) / (f1 - f0);
  const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
  return YURU((t * Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.6) * PI, [lerp(a[0], b[0], t), 0, lerp(a[2], b[2], t)], yaw);
}
function marketMaskeli(f: number): Kar {
  const u = clamp((f - F(82.0)) / 12, 0, 1);
  const P = poz({ kok: [lerp(2.4, 1.75, u), 0, 0.3], yaw: PI + 0.2, belEg: 0.15, kolL: { on: 1.3, yan: 0.1, dirsek: 0.4 }, kolR: { on: 1.25, yan: 0.1, dirsek: 0.5 } });
  return kar(P, "soguk", null);
}
const surus = (f: number) => poz({
  kok: [0, 0, 1.2], yaw: -PI / 2, kalcaY: 0.86, belEg: 0.35, basEg: -0.2 + 0.08 * Math.sin(f * 0.45) * (f > F(97) && f < F(103.5) ? 1 : 0.3), basYan: 0.06 * Math.sin(f * 0.45),
  kolL: { on: 1.15, yan: 0.15, dirsek: 0.5 }, kolR: { on: 1.15, yan: 0.15, dirsek: 0.5 },
  bacL: { on: 1.25, diz: 1.5, bilek: 0.1, yan: 0.12 }, bacR: { on: 1.25, diz: 1.5, bilek: 0.1, yan: 0.12 },
});
function yayinKiz(f: number): Kar {
  const otur = OTUR([0, 0, 1.7], PI, 0.5);
  const yogur = (P: Poz) => poz({ kolL: { on: 0.95 + 0.12 * Math.sin(f * 0.35), yan: 0.15, ic: 0.3, dirsek: 1.0 + 0.2 * Math.sin(f * 0.35), kivrim: 0.6 + 0.3 * Math.sin(f * 0.35) }, kolR: { on: 0.95 + 0.12 * Math.sin(f * 0.35 + 2), yan: 0.15, ic: 0.3, dirsek: 1.0 + 0.2 * Math.sin(f * 0.35 + 2), kivrim: 0.6 + 0.3 * Math.sin(f * 0.35 + 2) }, belEg: 0.1, basYan: 0.08 * Math.sin(f * 0.21) }, P);
  let P = yogur(otur), emo: Kar["emo"] = "mutlu", vis = ag(f, "kiz_01", "kiz_02", "kiz_04"), lookX = 0;
  if (f < BAS["kiz_01"]) { // şarkıya dudak senkronu (BAS!)
    vis = Math.sin(f * 0.7) > 0.2 ? (["A", "E", "O"] as const)[Math.floor(f / 5) % 3] : null;
  }
  if (f >= F(123.2)) { const agz = poz({ kolR: { on: 1.5, yan: 0.1, ic: 0.5, dirsek: 2.3, kivrim: 0.3 }, belEg: -0.05 }, otur); P = gec(f, [[F(123.2), P], [F(123.8), agz], [F(125.3), agz], [F(125.8), poz({ kolR: { on: 1.0, dirsek: 1.3 } }, otur)]]); emo = "saskin"; }
  if (f >= F(129.2)) { P = otur; emo = "mutlu"; lookX = 0.7; vis = null; }
  if (f >= F(131.0)) { const kapa = poz({ kolR: { on: 1.45, yan: 0.0, dirsek: 0.15, kivrim: 0.3 }, belEg: 0.2 }, otur); P = gec(f, [[F(131.0), otur], [F(131.4), kapa], [F(132), otur], [F(133.4), poz({ belEg: -0.25, basEg: -0.2, kolL: { on: 0.2, yan: 0.5 }, kolR: { on: 0.2, yan: 0.5 } }, otur)]]); emo = "yorgun"; vis = ag(f, "kiz_04"); }
  if (f >= F(135.5)) { P = poz({ belEg: -0.25, basEg: -0.2, kolL: { on: 0.2, yan: 0.5 }, kolR: { on: 0.2, yan: 0.5 } }, otur); emo = "notr"; }
  if (f >= F(140)) emo = "korkmus";
  return kar(P, emo, vis, 0, lookX);
}
function yayinMaskeli(f: number): Kar {
  const a: V3 = [-1.95, 0, 2.55], b: V3 = [-0.55, 0, 2.15];
  const w = yuruAB2(f, F(137.6), F(141.2), a, b);
  return kar(w ?? AYAKTA(f < F(137.6) ? a : b, PI / 2 + 0.3), "soguk", null);
}

// ---- çekim listesi
const CEKIM: Cekim[] = [
  // D1 kalkış (genel)
  { a: 0, b: F(7), ciz: (f) => odaSahne(GENEL(54), f, [...DORT]) },
  // D2-D4 tekliler
  { a: F(7), b: F(13.4), ciz: (f) => odaSahne(tekliOn("kurye", F(8), 0.35, 0.2, 1.8, 32), f, ["kurye"]) },
  { a: F(13.4), b: F(17), ciz: (f) => odaSahne(tekliOn("influencer", F(14), -0.35, 0.1, 1.7, 32), f, ["influencer"]) },
  { a: F(17), b: F(21.4), ciz: (f) => odaSahne(tekliOn("gobekli", F(18), 0.35, 0.22, 1.7, 32), f, ["gobekli"]) },
  // D5-D6 kurye duvara (orta-genel, sabit)
  { a: F(21.4), b: F(26), ciz: (f) => odaSahne(kamera([-0.3, 1.55, 2.0], [-2.55, 0.95, 5.0], 50, 1080, 1920), f, ["kurye"]) },
  { a: F(26), b: F(32), ciz: (f) => odaSahne(kamera([-3.2, 1.5, 3.15], [-3.6, 1.35, 4.65], 44, 1080, 1920), f, ["kurye"]) },
  // D7 kız cepler
  { a: F(32), b: F(35.8), ciz: (f) => odaSahne(tekliOn("influencer", F(33), -0.3, 0.1, 2.2, 34), f, ["influencer"]) },
  // D8 teyze kolonya → göbekli (ikili)
  { a: F(35.8), b: F(42.2), ciz: (f) => odaSahne(kamera([0.35, 1.3, 1.6], [1.55, 0.75, 3.6], 42, 1080, 1920), f, ["gobekli", "teyze"]) },
  // D9 göbekli görür (yer hizası)
  { a: F(42.2), b: F(45), ciz: (f) => odaSahne(tekliOn("gobekli", F(43), 0.3, 0.08, 1.4, 30, "bas"), f, ["gobekli"]) },
  // D10 düğme yakın
  { a: F(45), b: F(48), ciz: (f) => <DugmeYakin f={f} /> },
  // D11 kız uzanır, teyze yakalar (ikili, kaide arkadan)
  { a: F(48), b: F(53), ciz: (f) => odaSahne(kamera([0.1, 1.45, 1.6], [0.05, 1.0, 3.8], 42, 1080, 1920), f, ["influencer", "teyze"]) },
  // D12 otururlar, soru (genel → teyze)
  { a: F(53), b: F(57.8), ciz: (f) => odaSahne(GENEL(yakla(f, F(53), F(57.8), 54, 46)), f, [...DORT]) },

  // G0-G3 SALON
  { a: F(57.8), b: F(58.4), ciz: (f) => <TvKar f={f} /> },
  { a: F(58.4), b: F(65.2), ciz: (f) => { const k = kamera([0.95, 1.15, -0.7], [0.45, 0.8, 1.55], 40, 1080, 1920); return <g><SalonArka k={k} f={f} /><g filter="url(#tvMavi)">{karOge(k, "gobekli", salonGobek(f), "sg", f).el}</g><Telefon k={k} f={f} /></g>; } },
  { a: F(65.2), b: F(68.4), ciz: (f) => { const k = kamera([0.65, 1.1, -0.9], [0.5, 0.82, 1.5], 30, 1080, 1920); return <g><SalonArka k={k} f={f} /><g filter="url(#tvMavi)">{karOge(k, "gobekli", salonGobek(f), "sg2", f).el}</g><CipsPaket k={k} f={f} /></g>; } },
  { a: F(68.4), b: F(73), ciz: (f) => { const k = kamera([0.6, 1.25, -2.0], [0.35, 0.75, 1.5], 46, 1080, 1920); const g = f < F(70.6) ? salonGobek(f) : kar(yuruAB2(f, F(70.6), F(73), [0.4, 0, 1.1], [3.2, 0, 0.6]) ?? AYAKTA([3.2, 0, 0.6], PI / 2), "notr"); return <g><SalonArka k={k} f={f} /><g filter="url(#tvMavi)">{karOge(k, "gobekli", g, "sg3", f).el}</g></g>; } },
  // G4-G6 MARKET
  { a: F(73), b: F(80.5), ciz: (f) => { const k = kamera([-4.2, 1.6, 0.05], [1.2, 1.1, 0.35], 44, 1080, 1920); const vx = lerp(12, 0.4, yumus5((f - F(74.4)) / 70)); return <g><MarketArka k={k} f={f} /><Minibus k={k} x={vx} z={-1.7} yan={1} kapi={clamp((f - F(77)) / 20, 0, 1)} far={1} /><g filter="url(#sodyum)">{karOge(k, "gobekli", marketGobek(f), "mg", f).el}</g><CipsElde k={k} f={f} /></g>; } },
  { a: F(80.5), b: F(82), ciz: (f) => { const P = marketGobek(f).P; const k = kadraj(noktaP(P, "gobekli", "bas"), -0.45, 0.05, 0.95, 30); return <g><MarketArka k={k} f={f} /><g filter="url(#sodyum)">{karOge(k, "gobekli", kar(P, "sok", null), "mg2", f).el}</g></g>; } },
  { a: F(82), b: F(85), ciz: (f) => { const k = kamera([-4.2, 1.6, 0.05], [1.2, 1.1, 0.35], 44, 1080, 1920); const icerde = f > F(83.6); const vx = f < F(84.4) ? 0.4 : lerp(0.4, -14, yumus5((f - F(84.4)) / 25)); return <g><MarketArka k={k} f={f} /><Minibus k={k} x={vx} z={-1.7} yan={1} kapi={f < F(84.0) ? 1 : clamp(1 - (f - F(84.0)) / 6, 0, 1)} far={1} />{!icerde && <g filter="url(#sodyum)">{sirala([karOge(k, "gobekli", marketGobek(f), "mg3", f), karOge(k, "maskeli", marketMaskeli(f), "mm", f)])}</g>}<YerdeCips k={k} f={f} /></g>; } },
  // G7 oda: "Cipsi de alamadım."
  { a: F(85), b: F(87.6), ciz: (f) => odaSahne(tekli("gobekli", F(86), -0.7, 0.15, 1.5, 30, "bas"), f, ["gobekli"]) },

  // K0 oda: kurye "Nasıl mı?"
  { a: F(87.6), b: F(91.6), ciz: (f) => odaSahne(tekli("kurye", F(89), 0.6, 0.15, yakla(f, F(87.6), F(91.6), 1.9, 1.4), 32, "bas"), f, ["kurye"]) },
  // K1 sürüş (yan, paralaks)
  { a: F(91.6), b: F(97), ciz: (f) => { const k = kamera([0.4, 1.0, -2.6], [0.1, 0.95, 1.2], 50, 1080, 1920); return <Cadde k={k} f={f} /> ; } },
  // K2 kask içi yakın
  { a: F(97), b: F(100), ciz: (f) => { const P = surus(f); const k = kadraj(noktaP(P, "kuryeKask", "bas"), -0.9, 0.05, 0.75, 32); return <Cadde k={k} f={f} isikKay />; } },
  // K3 yandan, hız çizgileri
  { a: F(100), b: F(103.5), ciz: (f) => { const k = kamera([0.0, 0.9, -1.9], [0.0, 0.9, 1.2], 50, 1080, 1920); return <g><Cadde k={k} f={f} hizli /><HizCizgi f={f} /></g>; } },
  // K4 kavşak: yeşil ışık, karanlıkta minibüs farları yanar
  { a: F(103.5), b: F(107), ciz: (f) => { const k = kamera([0.4, 1.0, -2.6], [0.1, 0.95, 1.2], 50, 1080, 1920); return <Cadde k={k} f={f} kavsak={clamp((f - F(105.4)) / 10, 0, 1)} />; } },
  // K5 farlar vizörde patlar → çarpma
  { a: F(107), b: F(110), ciz: (f) => { const P = surus(f); const k = kadraj(noktaP(P, "kuryeKask", "bas"), -0.6, 0.0, 0.8, 32); const fl = clamp((f - F(107.6)) / (F(110) - F(107.6)), 0, 1); return <g><Cadde k={k} f={f} /><radialGradient id="farP" cx="0.15" cy="0.45" r="0.9"><stop offset="0" stopColor="#fffbe8" stopOpacity={fl} /><stop offset={0.2 + 0.6 * fl} stopColor="#fff6c0" stopOpacity={fl * 0.8} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient><rect width={1080} height={1920} fill="url(#farP)" />{f > F(109.85) && <rect width={1080} height={1920} fill="#fff" />}</g>; } },
  // K6 sonrası: devrik motor, dönen tekerlek, botlar yaklaşır
  { a: F(110), b: F(113), ciz: (f) => { const k = kamera([0.1, 0.35, -1.1], [-0.25, 0.35, 1.5], 46, 1080, 1920); const w = yuruAB2(f, F(110.8), F(113), [-2.6, 0, 2.2], [-0.9, 0, 1.9]); return <g><CaddeArka k={k} ofs={0} />{(() => { const q = proj(k, [-0.25, 0, 1.5]); return <g transform={`translate(${q.x} ${q.y}) rotate(-8) scale(1 0.42) translate(${-q.x} ${-q.y})`}><Motor k={k} kok={[-0.25, 0, 1.5]} yon={-1} teker={f * 0.35} /></g>; })()}{w && karOge(k, "maskeli", kar(w, "soguk"), "km", f).el}{f < F(110.2) && <rect width={1080} height={1920} fill="#000" />}</g>; } },
  // K7 oda: "Bu da oradan."
  { a: F(113), b: F(116), ciz: (f) => odaSahne(tekli("kurye", F(114), 0.5, 0.18, 1.5, 32), f, ["kurye"]) },

  // Y0-Y4 YAYIN (telefon bakışı)
  { a: F(116), b: F(131), ciz: (f) => <Yayin f={f} /> },
  { a: F(131), b: F(135.5), ciz: (f) => <Yayin f={f} kapali={clamp((f - F(131.4)) / 4, 0, 1)} led={1 - clamp((f - F(132)) / 20, 0, 1)} peri={1 - clamp((f - F(132.2)) / 50, 0, 1)} /> },
  // Y5 genel statik: arka kapı karanlık, siluet
  { a: F(135.5), b: F(140), ciz: (f) => { const k = kamera([2.0, 1.35, -0.3], [-0.9, 1.0, 2.0], 46, 1080, 1920); return <g><YayinArka k={k} f={f} led={0} peri={0} /><rect width={1080} height={1920} fill="#08030a" opacity={0.35} />{sirala([karOge(k, "influencer", yayinKiz(f), "yk", f), karOge(k, "maskeli", yayinMaskeli(f), "ym", f, "url(#siluet)")])}<YayinMasa k={k} /></g>; } },
  // Y6 yakın: gözde ring ışık, arkada beliren el
  { a: F(140), b: F(142), ciz: (f) => { const P = yayinKiz(f).P; const k = kadraj(noktaP(P, "influencer", "bas"), 0.0, 0.0, 0.95, 30, [0, -0.08, 0]); const el = clamp((f - F(140.4)) / 30, 0, 1); return <g><YayinArka k={k} f={f} led={0} peri={0} /><rect width={1080} height={1920} fill="#08030a" opacity={0.3} />{karOge(k, "influencer", kar(P, "korkmus"), "yk2", f).el}<path d={`M ${1150 - 140 * el} 1920 L ${1050 - 130 * el} ${1700 - 760 * el} q 25 -85 90 -80 q 70 8 80 70 l 10 110 L 1180 1920 Z`} fill="#121216" stroke={MUR} strokeWidth={5} /><RingIsik /></g>; } },
  // Y7 çuval, ring ışık devrilir, kararma
  { a: F(142), b: F(143.5), ciz: (f) => { const u = clamp((f - F(142)) / 14, 0, 1); return <g><Yayin f={f} kapali={1} led={0} peri={0} ringDevrik={u} /><rect x={0} y={-1920 + 1920 * u * 1.1} width={1080} height={1920} fill="#0a0806" />{u > 0.9 && <rect width={1080} height={1920} fill="#000" />}</g>; } },
  // Y8 oda: "Arka odada biri vardı."
  { a: F(143.5), b: F(148), ciz: (f) => <g>{odaSahne(tekli("influencer", F(145), -0.35, 0.1, 1.35, 30, "bas"), f, ["influencer"])}<rect width={1080} height={1920} fill="#000" opacity={clamp(1 - (f - F(143.5)) / 20, 0, 1)} /></g> },

  // T1 teyze: herkes ona bakar → yakına itme
  { a: F(148), b: F(149.6), ciz: (f) => odaSahne(GENEL(48), f, [...DORT]) },
  { a: F(149.6), b: F(157), ciz: (f) => odaSahne(tekli("teyze", F(151), -1.3, 0.12, yakla(f, F(149.6), F(157), 1.9, 1.1), 30, "ortaBas"), f, ["teyze"]) },
  // F1 tartışma (tekliler)
  { a: F(157), b: F(160), ciz: (f) => odaSahne(tekliOn("kurye", F(158.6), 0.3, 0.12, 2.0, 32), f, ["kurye"]) },
  { a: F(160), b: F(162.4), ciz: (f) => odaSahne(tekliOn("influencer", F(160.5), -0.3, 0.1, 1.5, 30, "bas"), f, ["influencer"]) },
  { a: F(162.4), b: F(165.2), ciz: (f) => odaSahne(tekliOn("gobekli", F(163), 0.3, 0.18, 1.5, 30, "bas"), f, ["gobekli"]) },
  { a: F(165.2), b: F(167.4), ciz: (f) => odaSahne(tekliOn("teyze", F(165.6), -0.3, 0.1, 1.3, 30, "bas"), f, ["teyze"]) },
  // F2 kız koşup basar: genel → düğme yakın
  { a: F(167.4), b: F(169.4), ciz: (f) => odaSahne(GENEL(50), f, [...DORT]) },
  { a: F(169.4), b: F(170.6), ciz: (f) => <DugmeYakin f={f} parmak={clamp((f - F(169.4)) / 22, 0, 1)} basildi={f >= F(170.2) ? 1 : 0} /> },
  // F3-F5 sessizlik → derzler → düğme dalgası (genel)
  { a: F(170.6), b: F(181), ciz: (f) => odaSahne(GENEL(yakla(f, F(170.6), F(181), 50, 60)), f, [...DORT]) },
  // F6 tepkiler 4 × 0,75
  { a: F(181), b: F(181.75), ciz: (f) => odaSahne(tekli("kurye", F(181), 2.4, 0.1, 1.2, 30, "bas"), f, ["kurye"]) },
  { a: F(181.75), b: F(182.5), ciz: (f) => odaSahne(tekli("influencer", F(182), -0.4, 0.1, 1.1, 30, "bas"), f, ["influencer"]) },
  { a: F(182.5), b: F(183.25), ciz: (f) => odaSahne(tekli("gobekli", F(182.6), -0.7, 0.1, 1.1, 30, "bas"), f, ["gobekli"]) },
  { a: F(183.25), b: F(184), ciz: (f) => odaSahne(tekli("teyze", F(183.4), -1.3, 0.05, 1.1, 30, "bas"), f, ["teyze"]) },
  // F7a kız geri adım atar → topuğu zemindeki düğmeye → tavanda bölme → ördek
  { a: F(184), b: F(184.45), ciz: (f) => odaSahne(KIZ_ORTA, f, ["influencer", "kurye"]) },
  { a: F(184.45), b: F(185.05), ciz: (f) => odaSahne(TOPUK, f, ["influencer"]) },
  { a: F(185.05), b: F(186.6), ciz: (f) => odaSahne(KIZ_ORTA, f, ["influencer", "kurye"]) },
  // F7b göbekli geriye yaslanır → eli düğmeye → arkasındaki duvarda bölme → terlik
  { a: F(186.6), b: F(189), ciz: (f) => odaSahne(GOB_ORTA, f, ["gobekli"]) },
  // F8 göbekli: "Bu benim terliğim."
  { a: F(189), b: F(191.8), ciz: (f) => odaSahne(tekliOn("gobekli", F(190), 0.35, 0.5, 2.1, 42, "ortaBas", [0, -0.5, 0]), f, ["gobekli"]) },
  // F9 teyze: tepki vermeyen tek kişi, yavaş itme; sonunda gözü köşedeki kameraya
  { a: F(191.8), b: F(195.4), ciz: (f) => odaSahne(tekliOn("teyze", F(193), -0.5, 0.1, yakla(f, F(191.8), F(195.4), 1.7, 1.15), 30, "bas"), f, ["teyze"]) },
  // F9b köşedeki kamera kubbesi: kırmızı ışık
  { a: F(195.4), b: F(197), ciz: (f) => odaSahne(kamera([-1.5, 1.7, 6.5], [-3.75, 3.4, 9.75], yakla(f, F(195.4), F(197), 34, 26), 1080, 1920), f, []) },
  // F10 bitiş kartı
  { a: F(197), b: F(201), ciz: (f) => <BitisKarti f={f} /> },
];

// ---- küçük görsel parçalar
function TvKar({ f }: { f: number }) {
  return <g><rect width={1080} height={1920} fill="#888" />{Array.from({ length: 140 }, (_, i) => <rect key={i} x={(i * 97 + f * 131) % 1080} y={(i * 59 + f * 211) % 1920} width={60 + (i % 7) * 20} height={6} fill={i % 2 ? "#eee" : "#222"} opacity={0.8} />)}</g>;
}
function Telefon({ k, f }: { k: Kamera; f: number }) {
  const P = salonGobek(f).P;
  const h = noktaP(P, "gobekli", "gog");
  const p = proj(k, add(h, [0.12, -0.02, -0.3]));
  return <g><rect x={p.x - 0.09 * p.s} y={p.y - 0.05 * p.s} width={0.18 * p.s} height={0.1 * p.s} rx={8} fill="#14161c" stroke={MUR} strokeWidth={3} /><rect x={p.x - 0.08 * p.s} y={p.y - 0.04 * p.s} width={0.16 * p.s} height={0.08 * p.s} fill="#f4b8d4" opacity={0.9} /></g>;
}
function CipsPaket({ k, f }: { k: Kamera; f: number }) {
  if (f < F(65.6)) return null;
  const P = salonGobek(f).P;
  const h = noktaP(P, "gobekli", "gog");
  const p = proj(k, add(h, [0.0, 0.25, -0.3]));
  const ters = f > F(66.2) ? 180 : 0;
  return <g transform={`rotate(${ters} ${p.x} ${p.y})`}><rect x={p.x - 0.11 * p.s} y={p.y - 0.15 * p.s} width={0.22 * p.s} height={0.3 * p.s} rx={10} fill="#e8b53a" stroke={MUR} strokeWidth={3} /><text x={p.x} y={p.y} fontFamily="Arial Black" fontSize={0.06 * p.s} textAnchor="middle" fill="#a3211a">CİPS</text>{ters && f < F(67.2) ? <circle cx={p.x + 0.02 * p.s} cy={p.y + (0.2 + (f - F(66.2)) * 0.01) * p.s} r={0.012 * p.s} fill="#f2c24a" /> : null}</g>;
}
function CipsElde({ k, f }: { k: Kamera; f: number }) {
  if (f > F(82.3)) return null;
  const P = marketGobek(f).P;
  const h = noktaP(P, "gobekli", "gog");
  const p = proj(k, add(h, [0, -0.05, -0.2]));
  return <g>{[-1, 1].map((s) => <rect key={s} x={p.x + s * 0.07 * p.s - 0.08 * p.s} y={p.y - 0.12 * p.s} width={0.16 * p.s} height={0.24 * p.s} rx={8} fill={s > 0 ? "#e8b53a" : "#3aa0e8"} stroke={MUR} strokeWidth={3} />)}</g>;
}
function YerdeCips({ k, f }: { k: Kamera; f: number }) {
  if (f < F(83.1)) return null;
  const u = clamp((f - F(83.1)) / 8, 0, 1);
  const p = proj(k, [1.3, lerp(0.9, 0.06, u * u), 0.2]);
  return <g transform={`rotate(${u * 80} ${p.x} ${p.y})`}><rect x={p.x - 0.08 * p.s} y={p.y - 0.12 * p.s} width={0.16 * p.s} height={0.24 * p.s} rx={8} fill="#e8b53a" stroke={MUR} strokeWidth={3} /></g>;
}
function Cadde({ k, f, isikKay, hizli, kavsak = -1 }: { k: Kamera; f: number; isikKay?: boolean; hizli?: boolean; kavsak?: number }) {
  const ofs = (f - F(91.6)) * (hizli ? 0.6 : 0.38);
  const P = surus(f);
  return (
    <g>
      <CaddeArka k={k} ofs={ofs} />
      {kavsak >= 0 && (() => { const p = proj(k, [-3.5, 3.0, 2.4]); return <g><Kutu k={k} a={[-3.55, 0, 2.35]} b={[-3.45, 3.0, 2.45]} renk={["#22222a", "#2c2c34", "#202026"]} kontur={1.2} /><rect x={p.x - 0.12 * p.s} y={p.y - 0.5 * p.s} width={0.24 * p.s} height={0.6 * p.s} rx={6} fill="#15151a" stroke={MUR} strokeWidth={2} /><circle cx={p.x} cy={p.y - 0.05 * p.s} r={0.07 * p.s} fill="#3cff7a" /></g>; })()}
      {kavsak >= 0 && <Minibus k={k} x={-9} z={4.2} far={kavsak} />}
      <Motor k={k} kok={[0, 0, 1.2]} yon={-1} teker={f * 0.9} />
      {karOge(k, "kuryeKask", kar(P, "kararli", null), "ck", f).el}
      {isikKay && <rect x={0} y={0} width={1080} height={1920} fill="url(#kayanIsik)" opacity={0.5 + 0.5 * Math.sin(f * 0.4)} />}
      <rect width={1080} height={1920} fill="#ff9a2a" opacity={0.06} style={{ mixBlendMode: "screen" }} />
    </g>
  );
}
function HizCizgi({ f }: { f: number }) {
  return <g opacity={0.6}>{Array.from({ length: 22 }, (_, i) => { const y = (i * 173) % 1920, x = ((i * 431 + f * 140) % 1600) - 300; return <line key={i} x1={x} y1={y} x2={x + 260 + (i % 4) * 60} y2={y} stroke="#fff" strokeWidth={3 + (i % 3)} strokeLinecap="round" />; })}</g>;
}
function RingIsik() {
  return <g><circle cx={540} cy={860} r={760} fill="none" stroke="#ffffff" strokeWidth={70} opacity={0.85} /><circle cx={540} cy={860} r={760} fill="none" stroke="#fff6f0" strokeWidth={160} opacity={0.18} /></g>;
}
function YayinMasa({ k }: { k: Kamera }) {
  return <g><Kutu k={k} a={[-0.8, 0.72, 0.95]} b={[0.8, 0.77, 1.4]} renk={["#fbe7ef", "#e8c8d6", "#d8b6c6"]} /><Kutu k={k} a={[-0.75, 0, 1.0]} b={[-0.7, 0.72, 1.05]} renk={["#d8b6c6", "#d8b6c6", "#c8a6b6"]} kontur={1.5} /><Kutu k={k} a={[0.7, 0, 1.0]} b={[0.75, 0.72, 1.05]} renk={["#d8b6c6", "#d8b6c6", "#c8a6b6"]} kontur={1.5} /><Kutu k={k} a={[-0.3, 0.77, 1.0]} b={[0.3, 0.79, 1.35]} renk={["#ffffff", "#e6e6ea", "#d6d6da"]} kontur={1.5} /></g>;
}
function Yayin({ f, kapali = 0, led = 1, peri = 1, ringDevrik = 0 }: { f: number; kapali?: number; led?: number; peri?: number; ringDevrik?: number }) {
  const k = kamera([0, 1.12, -0.35], [0, 1.02, 1.7], 44, 1080, 1920);
  const sp = proj(k, [0, 0.8, 1.17]);
  const sl = 0.15 + 0.03 * Math.sin(f * 0.35);
  const izleyici = 1240 + Math.floor((f - F(116)) * 2.7) + (f > F(123.2) ? 380 : 0);
  return (
    <g>
      <YayinArka k={k} f={f} led={led} peri={peri} />
      {karOge(k, "influencer", yayinKiz(f), "yy", f).el}
      <YayinMasa k={k} />
      <ellipse cx={sp.x} cy={sp.y} rx={sl * sp.s} ry={0.04 * sp.s} fill="#8ee6c8" stroke={MUR} strokeWidth={3} />
      <g transform={`rotate(${ringDevrik * 60} 540 1700)`}><RingIsik /></g>
      {kapali < 1 && (
        <g opacity={1 - kapali} fontFamily="Arial, sans-serif" fontWeight={700}>
          <rect x={60} y={110} width={150} height={56} rx={10} fill="#ff2a4a" /><text x={135} y={150} fontSize={34} fill="#fff" textAnchor="middle">CANLI</text>
          <rect x={222} y={110} width={180} height={56} rx={10} fill="rgba(0,0,0,0.45)" /><text x={312} y={150} fontSize={32} fill="#fff" textAnchor="middle">👁 {izleyici.toLocaleString("tr-TR")}</text>
          {["slimequeen_: suu ekle", "mrv.34: ilk!!", "arda_kral: aşırı akıyo", "deniz.x: kalp attım"].map((y, i) => (
            <text key={i} x={70} y={1560 + i * 58 - ((f / 4) % 58)} fontSize={34} fill="#fff" opacity={0.85} stroke="#0006" strokeWidth={2}>{y}</text>
          ))}
          {f >= F(123.2) && f < F(127) && (() => { const u = clamp((f - F(123.2)) / 10, 0, 1); const s = 0.6 + 0.4 * u; return (
            <g transform={`translate(540 760) scale(${s})`} opacity={clamp((F(127) - f) / 15, 0, 1)}>
              <circle r={230} fill="#f2c24a" stroke="#8a5a10" strokeWidth={10} />
              {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * PI * 2; return <path key={i} d={`M ${Math.cos(a) * 150} ${Math.sin(a) * 150} L ${Math.cos(a + 0.2) * 215} ${Math.sin(a + 0.2) * 215} L ${Math.cos(a - 0.2) * 215} ${Math.sin(a - 0.2) * 215} Z`} fill="#c8842a" />; })}
              <circle r={120} fill="#f7d98a" stroke="#8a5a10" strokeWidth={8} />
              <circle cx={-40} cy={-20} r={14} fill="#3a2410" /><circle cx={40} cy={-20} r={14} fill="#3a2410" />
              <path d="M -30 40 Q 0 60 30 40" stroke="#3a2410" strokeWidth={8} fill="none" />
              <text y={330} fontSize={96} fontFamily="Arial Black" fill="#fff" stroke="#8a5a10" strokeWidth={6} textAnchor="middle">ASLAN</text>
            </g>
          ); })()}
        </g>
      )}
    </g>
  );
}
function BitisKarti({ f }: { f: number }) {
  const u = clamp((f - F(197.3)) / 12, 0, 1);
  return (
    <g>
      <rect width={1080} height={1920} fill="#000" />
      <g opacity={u} fontFamily="Arial Black, Arial" textAnchor="middle">
        <text x={540} y={900} fontSize={110} fill="#e8222c">KIRMIZI</text>
        <text x={540} y={1030} fontSize={110} fill="#e8222c">DÜĞME</text>
        <text x={540} y={1160} fontSize={40} fill="#ddd" letterSpacing={6}>2. BÖLÜM YAKINDA</text>
      </g>
    </g>
  );
}

export const KD2B1Devam: React.FC = () => {
  const f = useCurrentFrame();
  const ck = CEKIM.find((c) => f >= c.a && f < c.b) ?? CEKIM[CEKIM.length - 1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <filter id="tvMavi"><feColorMatrix type="matrix" values="0.75 0 0.1 0 0  0 0.85 0.15 0 0.02  0.05 0.1 1.05 0 0.06  0 0 0 1 0" /></filter>
          <filter id="sodyum"><feColorMatrix type="matrix" values="1.05 0.1 0 0 0.04  0.05 0.85 0 0 0.01  0 0 0.6 0 0  0 0 0 1 0" /></filter>
          <filter id="siluet"><feColorMatrix type="matrix" values="0.08 0 0 0 0.01  0 0.08 0 0 0.01  0 0 0.1 0 0.02  0 0 0 1 0" /></filter>
          <linearGradient id="gokyuzu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e0b22" /><stop offset="0.6" stopColor="#3a2250" /><stop offset="1" stopColor="#6a3a4a" /></linearGradient>
          <linearGradient id="kayanIsik" x1="0" y1="0" x2="1" y2="1"><stop offset="0.3" stopColor="#fff" stopOpacity={0} /><stop offset="0.45" stopColor="#ffd08a" stopOpacity={0.25} /><stop offset="0.6" stopColor="#fff" stopOpacity={0} /></linearGradient>
        </defs>
        {ck.ciz(f, f - ck.a)}
      </svg>
    </AbsoluteFill>
  );
};

/** kontrol: çekim başına bir kare */
export const KD2B1Kareler: React.FC<{ bas?: number; adet?: number; secim?: number[] }> = ({ bas = 0, adet = 20, secim }) => {
  const sec = secim ? secim.map((i) => CEKIM[i]) : CEKIM.slice(bas, bas + adet);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ display: "flex", flexWrap: "wrap", width: 1800 }}>
        {sec.map((c, i) => { const f = Math.floor((c.a + c.b) / 2); return (
          <svg key={i} width={360} height={640} viewBox="0 0 1080 1920">
            <defs>
              <filter id="tvMavi"><feColorMatrix type="matrix" values="0.75 0 0.1 0 0  0 0.85 0.15 0 0.02  0.05 0.1 1.05 0 0.06  0 0 0 1 0" /></filter>
              <filter id="sodyum"><feColorMatrix type="matrix" values="1.05 0.1 0 0 0.04  0.05 0.85 0 0 0.01  0 0 0.6 0 0  0 0 0 1 0" /></filter>
              <filter id="siluet"><feColorMatrix type="matrix" values="0.08 0 0 0 0.01  0 0.08 0 0 0.01  0 0 0.1 0 0.02  0 0 0 1 0" /></filter>
              <linearGradient id="gokyuzu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e0b22" /><stop offset="0.6" stopColor="#3a2250" /><stop offset="1" stopColor="#6a3a4a" /></linearGradient>
            </defs>
            {c.ciz(f, f - c.a)}
            <text x={20} y={70} fontSize={56} fill="red">{secim ? secim[i] : bas + i}·{(f / 30).toFixed(1)}</text>
          </svg>
        ); })}
      </div>
    </AbsoluteFill>
  );
};
void olcekKamera;

// ================================================================= SIKI KURGU (yalnız oda; kd_b1_kesim.py)
import KESIM from "./kesim.json";
export const B1_KESIM_KARE = Math.round(KESIM.sure * 30);
export const KD2B1Kesim: React.FC = () => {
  const fn = useCurrentFrame();
  let t = fn / 30, eski = KESIM.kesit[KESIM.kesit.length - 1][1];
  for (const [a, b] of KESIM.kesit) { if (t < b - a) { eski = a + t; break; } t -= b - a; }
  const f = Math.round(eski * 30);
  const ck = CEKIM.find((c) => f >= c.a && f < c.b) ?? CEKIM[CEKIM.length - 1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <filter id="tvMavi"><feColorMatrix type="matrix" values="0.75 0 0.1 0 0  0 0.85 0.15 0 0.02  0.05 0.1 1.05 0 0.06  0 0 0 1 0" /></filter>
          <filter id="sodyum"><feColorMatrix type="matrix" values="1.05 0.1 0 0 0.04  0.05 0.85 0 0 0.01  0 0 0.6 0 0  0 0 0 1 0" /></filter>
          <filter id="siluet"><feColorMatrix type="matrix" values="0.08 0 0 0 0.01  0 0.08 0 0 0.01  0 0 0.1 0 0.02  0 0 0 1 0" /></filter>
        </defs>
        {ck.ciz(f, f - ck.a)}
      </svg>
    </AbsoluteFill>
  );
};
