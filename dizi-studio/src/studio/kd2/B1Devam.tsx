// Kırmızı Düğme · Bölüm 1 devamı (açılıştan sonra, 201 sn). Senaryo: docs/diziler/dugme/b1-senaryo-tam.md. Ses: public/episodes/kd-b1-kurgu.json.
// 2D sinema dili: her çekimde sabit kamera + sabit arka plan; kesmeyle anlatım; yatan/oturan/yürüyen gerçekçi pozlar; eklemler sırayla.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { V3, Kamera, kamera, lerp, clamp, yumus5, add, sub, scl, proj } from "./uc";
import { Karakter, TASARIM, olcekKamera } from "./karakter";
import { OdaArka, OdaUstKatman, Kaide, ODA_ISIK } from "./Oda";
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
  if (f >= F(171.0)) { // öne eğilip gömülen kaideyi izler → tok seste geriye irkilir, elleri havada → başı düğmeleri dolaşır
    const geri = { belEg: -0.18, kolL: { on: 0.5, yan: 0.5, dirsek: 0.9 }, kolR: { on: 0.45, yan: 0.45, dirsek: 0.9 } };
    const bak = (yaw: number, eg: number) => poz({ ...geri, belEg: -0.12, basYaw: yaw, basEg: eg }, otur);
    P = gec(f, [[F(171.0), otur], [F(171.9), poz({ belEg: 0.15, basEg: 0.25, basYaw: 0.1 }, otur)], [F(175.25), poz({ belEg: 0.18, basEg: 0.3, basYaw: 0.1 }, otur)], [F(175.45), poz({ ...geri, basEg: -0.1 }, otur)], [F(176.9), bak(0.6, -0.25)], [F(178.6), bak(-0.5, -0.35)], [F(180.3), bak(0.15, -0.45)], [F(182.4), bak(0.1, -0.45)], [F(183.1), bak(-0.35, 0.0)], [F(185.2), bak(-0.3, 0.05)], [F(186.4), otur]]);
    emo = f < F(175.3) ? "korkmus" : "sok";
  }
  if (f >= F(186.6)) { // geriye yaslanır, eli yerdeki düğmeye gelir → arkasındaki duvarda bölme açılır → terlik ayağının dibine
    const irk = poz({ kolR: { on: 0.15, yan: 0.45, dirsek: 0.7 }, basYaw: 0.75, belEg: 0.05 }, otur);
    const bak = poz({ belEg: 0.2, basEg: 0.25, kolR: { on: 0.9, dirsek: 0.4 } }, otur);
    P = gec(f, [[F(186.9), otur], [F(187.35), GOB_BAS], [F(187.95), GOB_BAS], [F(188.2), irk], [F(188.65), bak], [F(190.7), bak], [F(191.4), poz({ belEg: 0.08, basEg: -0.02, basYaw: 0.15, kolR: { on: 0.9, dirsek: 0.4 } }, otur)]]);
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
  if (f >= F(172.5)) { // tepki vermeyen tek kişi: başı kıpırdamaz, yalnız gözleri yükselen düğmeleri sakin sakin izler
    emo = "notr";
    const g = (a: number, b: number, x0: number, x1: number) => lerp(x0, x1, yumus5(clamp((f - F(a)) / (F(b) - F(a)), 0, 1)));
    lookX = f < F(178.5) ? g(176.0, 178.5, -0.3, 0.25) : g(179.5, 181.5, 0.25, -0.3);
  }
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
  if (f >= F(170.9)) { // basar → elini çeker, kaidenin gömülüşünü izler → tok seste irkilir → başı düğmeleri dolaşır → ayaklarının dibine bakar
    const kos = AYAKTA(KIZ_K0, PI / 2 + 0.3);
    const bas = poz({ kolR: { on: 1.25, yan: -0.05, dirsek: 0.15, kivrim: 0.2 }, belEg: 0.3, basEg: 0.2 }, kos);
    const govde = (o: Parameters<typeof poz>[0]) => poz(o, AYAKTA(KIZ_K0, 1.75));
    const gogus = { kolL: { on: 0.9, yan: 0.25, ic: 0.6, dirsek: 1.9, kivrim: 0.6 }, kolR: { on: 0.95, yan: 0.25, ic: 0.6, dirsek: 1.95, kivrim: 0.6 } };
    const cekil = govde({ kolR: { on: 0.55, yan: 0.15, ic: 0.5, dirsek: 1.7, kivrim: 0.5 }, kolL: { on: 0.3, yan: 0.15, ic: 0.4, dirsek: 1.1 }, belEg: -0.06, basEg: 0.4, basYaw: -0.35 });
    const cekil2 = govde({ ...cekil, belEg: 0.04, basEg: 0.55, basYaw: -0.4 });
    const irkil = govde({ ...gogus, belEg: -0.12, basEg: -0.05, basYaw: 0 });
    const bak = (yaw: number, eg: number) => govde({ ...gogus, belEg: -0.08, basEg: eg, basYaw: yaw });
    P = gec(f, [[F(170.9), bas], [F(171.6), cekil], [F(174.6), cekil2], [F(175.25), cekil2], [F(175.45), irkil], [F(176.6), bak(0.6, -0.2)], [F(177.9), bak(-0.65, -0.1)], [F(179.3), bak(0.1, -0.5)], [F(180.9), bak(0.05, -0.5)], [F(182.0), bak(-0.3, 0.35)], [F(183.5), bak(-0.25, 0.3)], [F(183.95), poz(gogus, AYAKTA(KIZ_K0, KIZ_Y))]]);
    emo = f < F(175.3) ? "korkmus" : "dehset";
    lookY = f < F(175.3) ? 0.45 : f < F(176.4) ? 0 : f < F(178.9) ? -0.25 : f < F(181.5) ? -0.6 : 0.4;
    lookX = 0;
  }
  if (f >= F(183.95)) { // geri adım → topuğu zemindeki düğmeye basar → tavanda bölme açılır → ördek düşer
    const dur = poz({ kolL: { on: 0.9, yan: 0.25, ic: 0.6, dirsek: 1.9, kivrim: 0.6 }, kolR: { on: 0.95, yan: 0.25, ic: 0.6, dirsek: 1.95, kivrim: 0.6 } }, AYAKTA(KIZ_K0, KIZ_Y));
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
  if (f >= F(171.0)) { // kaide gömülürken yarım adım geri çekilir (kızın arkasından açılır) → izler → tok seste irkilir → başı duvarları, tavanı dolaşır
    const yer0: V3 = [-0.95, 0, 4.7];
    const g = (yaw: number, o: Parameters<typeof poz>[0]) => poz(o, AYAKTA(KURYE_SON, yaw));
    const kalk = { kolL: { on: 0.3, yan: 0.45, ic: 0.1, dirsek: 0.75, kivrim: 0.4 }, kolR: { on: 0.25, yan: 0.5, ic: 0.1, dirsek: 0.7, kivrim: 0.4 } };
    const bak = (yaw: number, eg: number) => g(1.45, { ...kalk, belEg: -0.06, basEg: eg, basYaw: yaw });
    const izle = { kolL: { on: 0.3, yan: 0.2, dirsek: 0.55 }, basEg: 0.55, basYaw: 0.45, belEg: 0.05 };
    const orta: V3 = scl(add(yer0, KURYE_SON), 0.5);
    P = gec(f, [[F(171.0), AYAKTA(yer0, PI / 2 - 0.35)], [F(171.35), poz({ bacL: { on: 0.45, diz: 0.75, bilek: 0.2 }, belEg: -0.06, basEg: 0.3, basYaw: 0.4 }, AYAKTA(orta, 1.38))], [F(171.8), g(1.45, { kolL: { on: 0.35, yan: 0.2, dirsek: 0.6 }, basEg: 0.4, basYaw: 0.4 })], [F(174.8), g(1.45, izle)], [F(175.25), g(1.45, izle)], [F(175.45), g(1.45, { ...kalk, belEg: -0.12, basEg: -0.05 })], [F(176.8), bak(-0.6, -0.3)], [F(178.4), bak(0.5, -0.15)], [F(180.0), bak(0.0, -0.45)], [F(181.0), bak(0.05, -0.45)], [F(181.8), bak(-0.35, -0.05)], [F(183.0), bak(-0.3, 0.0)]]);
    emo = f < F(175.3) ? "korkmus" : "dehset";
  }
  if (f >= F(183.0)) {
    const d = poz({ kolL: { on: 0.3, yan: 0.45, ic: 0.1, dirsek: 0.75, kivrim: 0.4 }, kolR: { on: 0.25, yan: 0.5, ic: 0.1, dirsek: 0.7, kivrim: 0.4 }, belEg: -0.06, basYaw: -0.3 }, AYAKTA(KURYE_SON, 1.45));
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
/** kurye: kaide gömülürken yarım adım geri çekilir (kızla üst üste binmesin diye; zemin düğmelerinden ≥0,65 m) */
const KURYE_SON: V3 = [-1.39, 0, 4.93];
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

// ---- final görsel tasarım (2D: mürekkep kontur + düz/cel renk). Referans: parlak beyaz oda, kırmızı ışık, parlak zemin.
const d3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const x3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const n3 = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
type P2 = { x: number; y: number };
/** dışbükey zarf (silindir kapağın yan yüzü için) */
const zarfL = (pts: P2[]): P2[] => {
  const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const cr = (o: P2, a: P2, b: P2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lo: P2[] = [], up: P2[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
const yolP = (pts: P2[]) => (pts.length < 2 ? "" : "M" + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L") + "Z");
const ISIK_Y: V3 = n3([0.35, 0.85, -0.4]);
const tonla = (nn: V3) => { const d = d3(nn, ISIK_Y); return d > 0.6 ? "#fbfcfd" : d > 0.3 ? "#f0f3f5" : d > 0.0 ? "#e2e7eb" : d > -0.35 ? "#d3dae0" : "#c4cdd5"; };
/** düğme ışığının nefesi (yanıp sönmez; hafifçe soluk alır) */
const parla = (h: Hx, f: number) => 0.8 + 0.2 * Math.cos((f + h.sira * 7) * 0.12);

// 7 parçalı LED rakamlar (a,b,c,d,e,f,g)
const SEG7 = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
const SEG_P: [number, number][][] = (() => {
  const w = 0.62, t = 0.16, g = 0.025;
  const yat = (x0: number, x1: number, y: number): [number, number][] => [[x0 + g, y], [x0 + g + t / 2, y - t / 2], [x1 - g - t / 2, y - t / 2], [x1 - g, y], [x1 - g - t / 2, y + t / 2], [x0 + g + t / 2, y + t / 2]];
  const dik = (x: number, y0: number, y1: number): [number, number][] => [[x, y0 + g], [x + t / 2, y0 + g + t / 2], [x + t / 2, y1 - g - t / 2], [x, y1 - g], [x - t / 2, y1 - g - t / 2], [x - t / 2, y0 + g + t / 2]];
  const L = t / 2, R = w - t / 2, T = t / 2, M = 0.5, B = 1 - t / 2;
  return [yat(L, R, T), dik(R, T, M), dik(R, M, B), yat(L, R, B), dik(L, M, B), dik(L, T, M), yat(L, R, M)];
})();
/** 3D'de LED sayaç: merkez o, sağ R, yukarı U (birim), genişlik w, yükseklik hh (metre). yanik: 0 sönük, 1 yanık */
function Led({ k, o, R, U, w, hh, sayi, yanik, kontur = 1 }: { k: Kamera; o: V3; R: V3; U: V3; w: number; hh: number; sayi: number; yanik: number; kontur?: number }) {
  const P = (x: number, y: number) => proj(k, add(add(o, scl(R, x)), scl(U, y)));
  const kose = [P(-w / 2, hh / 2), P(w / 2, hh / 2), P(w / 2, -hh / 2), P(-w / 2, -hh / 2)];
  const ekH = Math.hypot(kose[3].x - kose[0].x, kose[3].y - kose[0].y);
  if (ekH < 1.2) return null;
  const ekran = <path d={yolP(kose)} fill="#111215" stroke={MUR} strokeWidth={kontur} strokeLinejoin="round" />;
  if (ekH < 6) {
    const a = P(-w * 0.32, 0), b = P(w * 0.32, 0);
    return <g>{ekran}{yanik > 0 && <path d={`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`} stroke="#ff2f3c" strokeWidth={Math.max(0.8, ekH * 0.42)} strokeDasharray={`${(Math.hypot(b.x - a.x, b.y - a.y) / 3.6).toFixed(1)} ${(Math.hypot(b.x - a.x, b.y - a.y) / 9).toFixed(1)}`} opacity={yanik} />}</g>;
  }
  const dh = hh * 0.72, sx = 1.3, ara = dh * 0.86 * sx, s = String(Math.max(0, Math.min(999, sayi))).padStart(3, "0");
  let on = "", off = "";
  for (let i = 0; i < 3; i++) {
    const bits = SEG7[+s[i]], cx = (i - 1) * ara;
    SEG_P.forEach((poly, j) => {
      const d = yolP(poly.map(([px, py]) => P(cx + (px - 0.31 + (0.5 - py) * 0.1) * dh * sx, (0.5 - py) * dh)));
      if ((bits >> j) & 1) on += d; else off += d;
    });
  }
  return (
    <g>
      {ekran}
      <path d={off} fill="#3b0c12" />
      {yanik > 0 && <path d={on} fill="#ff2e3b" stroke="#ff4652" strokeOpacity={0.45} strokeWidth={Math.max(0.6, ekH * 0.07)} opacity={yanik} />}
      {yanik > 0 && ekH > 14 && <path d={on} fill="#ffb0b5" opacity={0.35 * yanik} transform={`translate(0 ${(-ekH * 0.01).toFixed(1)})`} />}
    </g>
  );
}

/** yerleşik düğme: pahlı beyaz altıgen taban + kırmızı silindir kapak + kapağı saran parlayan halka + kendi LED sayacı.
 *  zeminde sayaç tabanın kameraya bakan yan yüzünde; duvar/tavanda kapağın altında (plaka üstünde). yansima: parlak zemindeki ayna görüntüsü */
function Dugme({ k, h, c, bas, yan, sayi, yansima = false }: { k: Kamera; h: Hx; c: number; bas: number; yan: number; sayi: number; yansima?: boolean }) {
  const pz = proj(k, h.c);
  if (pz.z < 0.25 || c <= 0) return null;
  const zemin = h.yuz === "zemin";
  if (yansima && !zemin) return null;
  const sg = yansima ? -1 : 1;
  // yerel çerçeve: A (yan), B (plakanın "yukarısı"), N (yüzey normali)
  const A = h.eu, B = h.ev, N = h.n; // tavanda B kameraya yakın taraf: kapak üstte, sayaç altta görünür
  const Q = (a: number, b: number, dn: number): V3 => add(add(add(h.c, scl(A, a)), scl(B, b)), scl(N, dn * sg));
  const kamYon = (q: V3) => sub(k.poz, q);
  const ra = zemin ? 0.2 : 0.18, rb = 0.2, a0 = zemin ? PI / 6 : 0;
  const Hv = (zemin ? 0.07 : 0.03) * c, H = (zemin ? 0.096 : 0.05) * c, pah = zemin ? 0.84 : 0.88;
  const hx = (s: number, dn: number) => Array.from({ length: 6 }, (_, i) => { const t = a0 + (i * PI) / 3; return Q(Math.cos(t) * ra * s, Math.sin(t) * rb * s, dn); });
  const alt = hx(1, 0.001), orta = hx(1, Hv), ust = hx(pah, H);
  const isik = clamp((c - 0.86) / 0.14, 0, 1); // yükselme bitince ışıklar yanar
  const yuzler = alt.map((_, i) => {
    const j = (i + 1) % 6;
    const nn = n3(sub(scl(add(alt[i], alt[j]), 0.5), Q(0, 0, 0.001)));
    const np = n3(add(scl(nn, 0.5), scl(N, 0.86 * sg)));
    const dik = [alt[i], alt[j], orta[j], orta[i]], pa = [orta[i], orta[j], ust[j], ust[i]];
    const md = scl(add(add(dik[0], dik[1]), add(dik[2], dik[3])), 0.25), mp = scl(add(add(pa[0], pa[1]), add(pa[2], pa[3])), 0.25);
    return { dik, pa, nn, np, md, gd: d3(nn, kamYon(md)) > 0, gp: d3(np, kamYon(mp)) > 0 };
  });
  const kapB = zemin ? 0 : 0.05, kapR = zemin ? 0.09 : 0.08;
  const halka = (r: number, dn: number, n = 22) => Array.from({ length: n }, (_, i) => { const t = (i / n) * PI * 2; return Q(Math.cos(t) * r, kapB + Math.sin(t) * r, dn); });
  const kapUst = H + lerp(zemin ? 0.044 : 0.034, 0.008, bas) * c;
  const pp = (l: V3[]) => l.map((q) => proj(k, q));
  const kapYan = zarfL([...pp(halka(kapR, H + 0.001)), ...pp(halka(kapR * 0.97, kapUst))]);
  const sonuk = isik < 1;
  if (yansima) {
    // parlak zeminde ayna görüntüsü: yan yüzler + kapak + aşağı uzanan kırmızı ışık izi
    const w = n3([k.sag[0], 0, k.sag[2]]);
    const iz = [add(h.c, scl(w, -0.1)), add(h.c, scl(w, 0.1)), add(add(h.c, scl(w, 0.05)), [0, -0.75, 0]), add(add(h.c, scl(w, -0.05)), [0, -0.75, 0])];
    return (
      <g opacity={0.38 * c}>
        {yuzler.filter((q) => q.gd).map((q, i) => <Duz key={i} k={k} pts={q.dik} renk={tonla(q.nn)} kontur={0} />)}
        <path d={yolP(kapYan)} fill="#c0141f" />
        {isik > 0 && <Duz k={k} pts={iz} renk="url(#fkYans)" kontur={0} op={isik * (0.8 + 0.6 * yan)} />}
      </g>
    );
  }
  // sayaç yerleşimi
  let led: { o: V3; R: V3; U: V3; w: number; hh: number } | null = null;
  if (zemin) {
    const y = yuzler.filter((q) => q.gd).sort((p, q) => { const vp = n3(kamYon(p.md)), vq = n3(kamYon(q.md)); return d3(q.nn, vq) - d3(p.nn, vp); })[0];
    if (y && H > 0.04) led = { o: add(y.md, scl(y.nn, 0.003)), R: x3(N, y.nn), U: N, w: 0.14, hh: Hv * 0.66 };
  } else if (H > 0.02) led = { o: Q(0, -0.085, H + 0.002), R: x3(B, N), U: B, w: 0.13, hh: 0.046 };
  const parilti = halka(zemin ? 0.44 : 0.36, 0.002, 18);
  return (
    <g>
      {isik > 0 && <Duz k={k} pts={parilti} renk="url(#fkParilti)" kontur={0} op={isik * (0.5 + 0.5 * yan)} />}
      {c < 1 && <Duz k={k} pts={hx(1.08 * Math.min(1, c * 4), 0.0005)} renk="#170d10" kontur={1.2} />}
      {yuzler.filter((q) => q.gd).map((q, i) => <Duz key={`d${i}`} k={k} pts={q.dik} renk={tonla(q.nn)} kontur={1.3} />)}
      {yuzler.filter((q) => q.gp).map((q, i) => <Duz key={`p${i}`} k={k} pts={q.pa} renk={tonla(q.np)} kontur={1.1} />)}
      <Duz k={k} pts={ust} renk={tonla(N)} kontur={1.4} />
      {/* kapağı saran ışık halkası: dışta kırmızı, içte açık pembe-beyaz */}
      {isik > 0 && <Duz k={k} pts={halka(0.126, H + 0.001)} renk="#ff3346" kontur={0} op={isik * (0.55 + 0.4 * yan)} />}
      {isik > 0 && <Duz k={k} pts={halka(0.108, H + 0.0015)} renk="#ffe3e6" kontur={0} op={isik * (0.55 + 0.45 * yan)} />}
      <Duz k={k} pts={halka(0.128, H + 0.0012)} renk="none" kontur={0.9} op={0.6} />
      <path d={yolP(kapYan)} fill={sonuk ? "#6e0f15" : "url(#fkKapak)"} stroke={MUR} strokeWidth={1.4} strokeLinejoin="round" />
      <Duz k={k} pts={halka(kapR * 0.97, kapUst)} renk={sonuk ? "#7f1219" : bas > 0.5 ? "#b3121c" : "#e3202b"} kontur={1.3} />
      {!sonuk && <Duz k={k} pts={halka(kapR * 0.74, kapUst + 0.0005, 18)} renk={bas > 0.5 ? "#c21822" : "#ef3540"} kontur={0} />}
      {!sonuk && <Duz k={k} pts={Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * PI * 2; return Q(-0.03 + Math.cos(t) * 0.026, kapB + 0.028 + Math.sin(t) * 0.012, kapUst + 0.001); })} renk="#ffffff" kontur={0} op={0.7 * (1 - bas)} />}
      {led && <Led k={k} {...led} sayi={sayi} yanik={isik > 0.9 ? 1 : 0} />}
    </g>
  );
}
/** altıgen gizli bölme: kapak altı yaprak gibi kenarlara çekilir (iris), içi derin ve karanlık, dipte kırmızı lamba */
function Bolme({ k, h, a }: { k: Kamera; h: Hx; a: number }) {
  if (a <= 0 || proj(k, h.c).z < 0.25) return null;
  const r = 0.24, der = 0.2;
  const delik = cokgen(h, r, 0.003), dip = cokgen(h, r * 0.86, -der);
  const cid = `bolme-${h.yuz}-${Math.round(h.c[0] * 100)}-${Math.round(h.c[2] * 100)}`;
  const kamYon = (q: V3) => sub(k.poz, q);
  const icYuz = delik.map((p, i) => {
    const j = (i + 1) % 6, q = [delik[i], delik[j], dip[j], dip[i]];
    const nIc = n3(sub(h.c, scl(add(delik[i], delik[j]), 0.5)));
    return { q, gor: d3(nIc, kamYon(scl(add(q[0], q[2]), 0.5))) > 0, ton: i % 2 ? "#2c2427" : "#3b3135" };
  });
  const yaprak = delik.map((_, i) => {
    const j = (i + 1) % 6, m = scl(add(delik[i], delik[j]), 0.5), dir = n3(sub(m, add(h.c, scl(h.n, 0.003))));
    const kay = scl(dir, a * r * 1.05);
    return [add(h.c, add(scl(h.n, 0.004), kay)), add(delik[i], kay), add(delik[j], kay)].map((q) => add(q, scl(h.n, 0.001)));
  });
  const dp = delik.map((q) => proj(k, q));
  return (
    <g>
      <clipPath id={cid}><path d={yolP(dp)} /></clipPath>
      <Duz k={k} pts={cokgen(h, r * 1.12, 0.002)} renk="#dfe4e8" kontur={1.4} />
      <g clipPath={`url(#${cid})`}>
        <path d={yolP(dp)} fill="#0c0708" />
        {icYuz.filter((q) => q.gor).map((q, i) => <Duz key={i} k={k} pts={q.q} renk={q.ton} kontur={1} />)}
        <Duz k={k} pts={dip} renk="#120a0c" kontur={1} />
        <Duz k={k} pts={cokgen(h, 0.06, -der + 0.002, 12, 0)} renk="#ff2a36" kontur={0.8} op={0.9} />
        <Duz k={k} pts={cokgen(h, 0.16, -der + 0.001, 12, 0)} renk="url(#fkParilti)" kontur={0} op={0.9} />
        {yaprak.map((q, i) => <Duz key={`y${i}`} k={k} pts={q} renk={i % 2 ? "#e9edf0" : "#f4f6f8"} kontur={1.1} />)}
      </g>
      <path d={yolP(dp)} fill="none" stroke={MUR} strokeWidth={1.6} strokeLinejoin="round" />
    </g>
  );
}
// büyük düzensiz çokgen panel derzleri (duvar, tavan) ve kare zemin fayansları — [a, b, tür] (0: duvar/tavan, 1: zemin)
const DERZ_ALAN: Record<"arka" | "on" | "sol" | "sag" | "tavan", { yer: (u: number, v: number) => V3; u: [number, number]; v: [number, number] }> = {
  arka: { yer: (u, v) => [u, v, 9.998], u: [-4, 4], v: [0, 3.6] },
  on: { yer: (u, v) => [-u, v, -1.998], u: [-4, 4], v: [0, 3.6] },
  sol: { yer: (u, v) => [3.998, v, u], u: [-2, 10], v: [0, 3.6] },
  sag: { yer: (u, v) => [-3.998, v, -u], u: [-10, 2], v: [0, 3.6] },
  tavan: { yer: (u, v) => [u, 3.598, -v], u: [-4, 4], v: [-10, 2] },
};
/** doğru parçasını dikdörtgene kırp (Liang–Barsky) */
const kirp = (a: [number, number], b: [number, number], u: [number, number], v: [number, number]): [[number, number], [number, number]] | null => {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - u[0]], [dx, u[1] - a[0]], [-dy, a[1] - v[0]], [dy, v[1] - a[1]]] as [number, number][]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
};
const PANEL_DERZ: [V3, V3, number][] = (() => {
  const out: [V3, V3, number][] = [];
  const ekle = (yuz: keyof typeof DERZ_ALAN, a: [number, number], b: [number, number]) => {
    const Y = DERZ_ALAN[yuz], k2 = kirp(a, b, Y.u, Y.v);
    if (k2) out.push([Y.yer(...k2[0]), Y.yer(...k2[1]), 0]);
  };
  // duvarlar: geniş dikey paneller, her sütunda farklı yükseklikte eğik yatay derz, bazen çapraz bölünme; altta süpürgelik derzi
  for (const yuz of ["arka", "on", "sol", "sag"] as const) {
    const Y = DERZ_ALAN[yuz];
    let u = Y.u[0], i = 0;
    ekle(yuz, [Y.u[0], 0.16], [Y.u[1], 0.16]);
    while (u < Y.u[1] - 0.3) {
      const r1 = hash([u, i, yuz.length]), r2 = hash([i, u, 7]), r3 = hash([u + 3, i * 2, 11]);
      const u2 = Math.min(Y.u[1], u + 1.55 + r1 * 0.7);
      const egik = (r2 - 0.5) * 0.3;
      if (u2 < Y.u[1] - 0.05) ekle(yuz, [u2 + egik * 0.3, 0.16], [u2 - egik * 0.3, 3.6]);
      const vh = 1.05 + r2 * 1.1;
      ekle(yuz, [u, vh + egik], [u2, vh - egik]);
      if (r3 > 0.45) ekle(yuz, [u, vh + egik + 0.9 + r3 * 0.5], [u2, Math.min(3.5, vh + 1.1 + (r1 - 0.5) * 0.6)]);
      if (r3 < 0.35) ekle(yuz, [u, 0.16], [u2, vh - egik]);
      u = u2; i++;
    }
  }
  // tavan: büyük, boyuna uzamış altıgen paneller (ortak köşeler aynı titreşimle)
  {
    const R = 1.45, sv = 1.25, yuz = "tavan" as const, seen = new Set<string>();
    const kose = (x: number, y: number): [number, number] => [x + (hash([x, y, 5]) - 0.5) * 0.35, y + (hash([y, x, 9]) - 0.5) * 0.35];
    for (let j = -6; j <= 6; j++) for (let i = -3; i <= 3; i++) {
      const cx = i * R * Math.sqrt(3) + (Math.abs(j) % 2 ? (R * Math.sqrt(3)) / 2 : 0), cy = -4 + j * R * 1.5 * sv;
      const vs = Array.from({ length: 6 }, (_, q) => { const t = PI / 6 + (q * PI) / 3; const x = Math.round((cx + Math.cos(t) * R) * 100) / 100, y = Math.round((cy + Math.sin(t) * R * sv) * 100) / 100; return [x, y] as [number, number]; });
      for (let q = 0; q < 6; q++) {
        const a = vs[q], b = vs[(q + 1) % 6], key = [a, b].map((p) => p.join(",")).sort().join("|");
        if (seen.has(key)) continue; seen.add(key);
        ekle(yuz, kose(...a), kose(...b));
      }
    }
  }
  // zemin: kare fayanslar
  for (let x = -3.75; x <= 3.76; x += 1.25) out.push([[x, 0.002, -1.95], [x, 0.002, 9.95], 1]);
  for (let z = -1.5; z <= 9.6; z += 1.25) out.push([[-3.95, 0.002, z], [3.95, 0.002, z], 1]);
  return out;
})();
/** doğru parçası → ekran yolu (yakın düzleme kırpılmış) */
const segD = (k: Kamera, a: V3, b: V3) => {
  const N = 0.15, za = d3(sub(a, k.poz), k.ileri), zb = d3(sub(b, k.poz), k.ileri);
  if (za < N && zb < N) return "";
  if (za < N) a = add(a, scl(sub(b, a), (N - za) / (zb - za)));
  else if (zb < N) b = add(b, scl(sub(a, b), (N - zb) / (za - zb)));
  const p = proj(k, a), q = proj(k, b);
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
};
// köşelerde kırmızı ışık şeritleri (dört köşe, tavana yakın) ve arka duvarda tavan hizasında yatay şerit
const SERITLER: V3[][] = [
  [[-0.55, 3.44, 9.99], [0.55, 3.44, 9.99], [0.55, 3.37, 9.99], [-0.55, 3.37, 9.99]],
  ...[1.6, 6.2, 9.1].flatMap((z) => [3.99, -3.99].map((x) => [[x, 3.36, z], [x, 3.36, z + 0.14], [x, 2.62, z + 0.14], [x, 2.62, z]] as V3[])),
];
const ODA_YUZ: [V3[], string][] = [
  [[[-4, 3.6, -2], [4, 3.6, -2], [4, 3.6, 10], [-4, 3.6, 10]], "#eff0f4"],
  [[[-4, 0, 10], [4, 0, 10], [4, 3.6, 10], [-4, 3.6, 10]], "#f2f2f5"],
  [[[-4, 0, -2], [4, 0, -2], [4, 3.6, -2], [-4, 3.6, -2]], "#f0f0f3"],
  [[[4, 0, -2], [4, 0, 10], [4, 3.6, 10], [4, 3.6, -2]], "#e7e8ed"],
  [[[-4, 0, -2], [-4, 0, 10], [-4, 3.6, 10], [-4, 3.6, -2]], "#eaebf0"],
  [[[-4, 0, -2], [4, 0, -2], [4, 0, 10], [-4, 0, 10]], "url(#fkZemin)"],
];
const TAVAN_ISIK = [[-1.6, 1.2], [1.6, 1.2], [-1.6, 5.2], [1.6, 5.2], [-1.6, 8.6], [1.6, 8.6]];
function FinalKatman({ k, f }: { k: Kamera; f: number }) {
  const dn = donusum(f);
  if (dn <= 0) return null;
  const kirmizi = f > F(177) ? (1 - rampa(f, 184, 185.2)) * (0.06 + 0.06 * Math.max(0, Math.sin(f * 0.21))) : 0;
  const derz0 = PANEL_DERZ.filter((s) => s[2] === 0).map(([a, b]) => segD(k, a, b)).join("");
  const derz1 = PANEL_DERZ.filter((s) => s[2] === 1).map(([a, b]) => segD(k, a, b)).join("");
  const S = (q: V3[], s1: number, s2: number): V3[] => {
    const c = scl(add(add(q[0], q[1]), add(q[2], q[3])), 0.25), e1 = scl(sub(q[1], q[0]), 0.5), e2 = scl(sub(q[3], q[0]), 0.5);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(add(c, scl(e1, a * s1)), scl(e2, b * s2)));
  };
  return (
    <g>
      <defs>
        <linearGradient id="fkYans" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff2a3a" stopOpacity={0.7} /><stop offset="0.45" stopColor="#ff3a4a" stopOpacity={0.28} /><stop offset="1" stopColor="#ff3a4a" stopOpacity={0} /></linearGradient>
        <linearGradient id="fkBeyaz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.85} /><stop offset="1" stopColor="#ffffff" stopOpacity={0} /></linearGradient>
        <radialGradient id="fkParilti"><stop offset="0" stopColor="#ff2638" stopOpacity={0.6} /><stop offset="0.35" stopColor="#ff3346" stopOpacity={0.32} /><stop offset="0.7" stopColor="#ff4a5a" stopOpacity={0.1} /><stop offset="1" stopColor="#ff4a5a" stopOpacity={0} /></radialGradient>
        <linearGradient id="fkKapak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d01925" /><stop offset="0.45" stopColor="#b0121c" /><stop offset="1" stopColor="#7e0b12" /></linearGradient>
        <linearGradient id="fkZemin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ece2e7" /><stop offset="0.45" stopColor="#f5f2f4" /><stop offset="1" stopColor="#fbfbfc" /></linearGradient>
      </defs>
      {/* parlak beyaz yüzeyler; tavan ışıkları ve güvenlik kameraları yeniden üste */}
      <g opacity={dn}>{ODA_YUZ.map(([q, r], i) => <Duz key={`y${i}`} k={k} pts={q} renk={r} kontur={0} />)}</g>
      <OdaUstKatman k={k} />
      {/* panel derzleri: duvar/tavan ince koyu çizgi, zemin fayans arası açık gri */}
      <g opacity={dn}>
        <path d={derz1} stroke="#a3979e" strokeWidth={1.4} fill="none" opacity={0.55} />
        <path d={derz0} stroke="#ffffff" strokeWidth={2.6} fill="none" opacity={0.5} />
        <path d={derz0} stroke="#5e5358" strokeWidth={1.15} fill="none" opacity={0.6} strokeLinecap="round" />
      </g>
      {/* parlak zemin: tavan ışıklarının ayna görüntüsü + duvar düğmelerinin zemine düşen kırmızı yansıması */}
      <g opacity={dn}>
        {TAVAN_ISIK.map(([x, z], i) => {
          const q: V3[] = [[x - 0.6, -3.6, z - 0.45], [x + 0.6, -3.6, z - 0.45], [x + 0.6, -3.6, z + 0.45], [x - 0.6, -3.6, z + 0.45]];
          // parlak zeminde bulanık, aşağı uzayan dikey ışık izi
          const pq = q.map((v) => proj(k, v)); if (pq.some((v) => v.z < 0.3)) return null;
          const xs = pq.map((v) => v.x), ys = pq.map((v) => v.y), bx = Math.min(...xs), bw = Math.max(...xs) - bx, by = Math.min(...ys), bh = Math.max(...ys) - by;
          return <g key={`py${i}`}><rect x={bx + bw * 0.22} y={by} width={bw * 0.56} height={bh * 2.6 + 6} fill="url(#fkBeyaz)" opacity={0.42} /><rect x={bx + bw * 0.38} y={by + bh * 0.1} width={bw * 0.24} height={bh * 1.4 + 3} fill="url(#fkBeyaz)" opacity={0.55} /></g>;
        })}
        {DUGMELER.filter((h) => h.yuz !== "zemin" && h.yuz !== "tavan" && h.c[1] < 1.6).map((h) => {
          const c = cikis(h, f); if (c < 0.9) return null;
          const m: V3 = [h.c[0], -h.c[1], h.c[2]];
          return <Duz key={`wy${h.sira}`} k={k} pts={cokgen({ ...h, c: m }, 0.34, 0, 14, 0).map((q) => [q[0], q[1] * 1.6 + m[1] * -0.6, q[2]] as V3)} renk="url(#fkParilti)" kontur={0} op={0.45 * parla(h, f)} />;
        })}
      </g>
      {/* kırmızı ışık şeritleri: geniş hale + kırmızı gövde + açık çekirdek */}
      <g opacity={dn}>
        {SERITLER.map((q, i) => (
          <g key={`s${i}`}>
            <Duz k={k} pts={S(q, i === 0 ? 1.5 : 4.5, i === 0 ? 5 : 1.35)} renk="url(#fkParilti)" kontur={0} />
            <Duz k={k} pts={q} renk="#ff3b4b" kontur={1} />
            <Duz k={k} pts={S(q, i === 0 ? 0.92 : 0.35, i === 0 ? 0.35 : 0.9)} renk="#ffdfe2" kontur={0} />
          </g>
        ))}
      </g>
      {DUGMELER.filter((h) => h.yuz !== "zemin").map((h) => <Dugme key={`d${h.sira}`} k={k} h={h} c={cikis(h, f)} bas={basim(h, f)} yan={parla(h, f)} sayi={sayac(h, f)} />)}
      {[ORDEK_BOLME, TERLIK_BOLME].map((h, i) => <Bolme key={`b${i}`} k={k} h={h} a={bolmeAcik(h, f)} />)}
      {kirmizi > 0 && <rect width={1080} height={1920} fill="#ff1a2a" opacity={kirmizi} style={{ mixBlendMode: "multiply" }} />}
    </g>
  );
}
/** dönüşümden sonra odanın kırmızı ışık tonu (karakterlerin de üstüne): hafif pembe + kenarlarda koyulaşan kırmızı */
const KirmiziTon = ({ f }: { f: number }) => {
  const dn = donusum(f);
  if (dn <= 0) return null;
  return (
    <g style={{ mixBlendMode: "multiply" }}>
      <defs><radialGradient id="fkVinyet" cx="0.5" cy="0.5" r="0.75"><stop offset="0.45" stopColor="#ffffff" stopOpacity={0} /><stop offset="1" stopColor="#ec9eac" stopOpacity={0.45} /></radialGradient></defs>
      <rect width={1080} height={1920} fill="#ffd3da" opacity={0.2 * dn} />
      <rect width={1080} height={1920} fill="url(#fkVinyet)" opacity={dn} />
    </g>
  );
};
/** zemin düğmeleri (karakterlerle derinliğe göre sıralanır); her birinin parlak zeminde ayna görüntüsü */
const zeminDugmeler = (k: Kamera, f: number): Oge[] => donusum(f) <= 0 ? [] : ZEMIN_D.map((h0) => {
  const h = DUGMELER.find((d) => d.yuz === "zemin" && uz2(d.c, h0.c) < 1e-6)!;
  const ort = { k, h, c: cikis(h, f), bas: basim(h, f), yan: parla(h, f), sayi: sayac(h, f) };
  return { z: proj(k, h.c).z, el: <g key={`z${h.sira}`}><Dugme {...ort} yansima /><Dugme {...ort} /></g> };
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
      const r = 0.085 * p.s, ns = { vectorEffect: "non-scaling-stroke" as const, stroke: MUR, strokeLinejoin: "round" as const };
      const g0 = proj(k, [pos[0], 0.003, pos[2]]), yuk = clamp((pos[1] - ORDEK_YER[1]) / 2.5, 0, 1);
      l.push({ z: p.z, el: (
        <g key="ordek">
          {/* zemindeki temas gölgesi: yükseldikçe küçülür, solar */}
          <ellipse cx={g0.x} cy={lerp(Math.min(g0.y, p.y + r * 0.85), g0.y, yuk)} rx={0.11 * g0.s * (1 - 0.5 * yuk)} ry={0.035 * g0.s * (1 - 0.5 * yuk)} fill="#5a2a36" opacity={0.28 * (1 - 0.8 * yuk)} />
          <g transform={`translate(${p.x} ${p.y}) rotate(${don % 360}) scale(${r})`}>
            {/* lastik ördek: kalkık kuyruklu gövde, alt gölge, kanat, baş, iki parçalı gaga */}
            <path d="M -1.25 -0.15 C -1.2 -0.55 -0.95 -0.62 -0.8 -0.3 C -0.5 -0.05 0.1 -0.1 0.55 -0.12 C 1.15 -0.1 1.25 0.55 0.75 0.78 C 0.2 1.0 -0.75 0.95 -1.05 0.6 C -1.3 0.35 -1.3 0.1 -1.25 -0.15 Z" fill="#ffd23a" strokeWidth={2.2} {...ns} />
            <path d="M -1.05 0.45 C -0.6 0.85 0.4 0.9 0.95 0.45 C 0.8 0.75 0.2 0.95 -0.3 0.92 C -0.7 0.88 -0.95 0.7 -1.05 0.45 Z" fill="#e8a81a" />
            <ellipse cx={-0.25} cy={-0.02} rx={0.32} ry={0.06} fill="#fff6c8" opacity={0.6} />
            <path d="M -0.55 0.1 C -0.3 -0.05 0.25 0.0 0.35 0.25 C 0.2 0.5 -0.25 0.5 -0.5 0.35 C -0.62 0.27 -0.62 0.17 -0.55 0.1 Z" fill="#f7c228" strokeWidth={1.4} {...ns} />
            <path d="M -0.35 0.22 Q -0.05 0.2 0.15 0.32 M -0.4 0.32 Q -0.15 0.33 0.05 0.42" fill="none" strokeWidth={1} {...ns} />
            <circle cx={0.5} cy={-0.62} r={0.5} fill="#ffd83f" strokeWidth={2.2} {...ns} />
            <ellipse cx={0.32} cy={-0.86} rx={0.16} ry={0.08} fill="#ffffff" opacity={0.7} transform="rotate(-20 0.32 -0.86)" />
            <path d="M 0.92 -0.5 C 1.1 -0.48 1.32 -0.46 1.38 -0.42 C 1.2 -0.33 1.0 -0.37 0.9 -0.44 Z" fill="#e2650f" strokeWidth={1.3} {...ns} />
            <path d="M 0.88 -0.62 C 1.15 -0.73 1.45 -0.66 1.5 -0.55 C 1.35 -0.49 1.1 -0.49 0.92 -0.5 Z" fill="#ff8c22" strokeWidth={1.5} {...ns} />
            <ellipse cx={0.67} cy={-0.76} rx={0.075} ry={0.1} fill={MUR} />
            <circle cx={0.69} cy={-0.8} r={0.028} fill="#ffffff" />
          </g>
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
        const r = 0.13 * p.s / 1.15, don = Math.cos(u * PI * 3.2), alt = don < 0; // havada takla: bazen tabanı görünür
        const ns = { vectorEffect: "non-scaling-stroke" as const, stroke: MUR, strokeLinejoin: "round" as const };
        const sil = "M -1.15 0 C -1.15 -0.32 -0.85 -0.42 -0.4 -0.38 C 0.2 -0.34 0.75 -0.5 1.05 -0.32 C 1.25 -0.2 1.25 0.2 1.05 0.32 C 0.75 0.5 0.2 0.34 -0.4 0.38 C -0.85 0.42 -1.15 0.32 -1.15 0 Z";
        l.push({ z: p.z, el: (
          <g key="terlik" transform={`translate(${p.x} ${p.y}) rotate(${u * 560}) scale(${r} ${r * Math.max(0.45, Math.abs(don))})`}>
            <path d={sil} transform="translate(0 0.16)" fill="#1b4a7e" strokeWidth={2} {...ns} />
            <path d={sil} fill={alt ? "#1f5690" : "#3a8ad8"} strokeWidth={2.2} {...ns} />
            {alt ? (
              <path d="M -0.85 -0.2 L -0.85 0.2 M -0.45 -0.28 L -0.45 0.28 M -0.05 -0.3 L -0.05 0.3 M 0.35 -0.34 L 0.35 0.34 M 0.75 -0.34 L 0.75 0.34" fill="none" stroke="#163c66" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            ) : (
              <g>
                <path d="M -0.95 0 C -0.95 -0.22 -0.7 -0.28 -0.35 -0.26 C 0.2 -0.24 0.7 -0.36 0.92 -0.22 C 1.06 -0.12 1.06 0.12 0.92 0.22 C 0.7 0.36 0.2 0.24 -0.35 0.26 C -0.7 0.28 -0.95 0.22 -0.95 0 Z" fill="#4d9be2" />
                <path d="M 0.12 -0.44 C 0.32 -0.56 0.6 -0.56 0.72 -0.42 L 0.72 0.42 C 0.6 0.56 0.32 0.56 0.12 0.44 Z" fill="#2a64a0" strokeWidth={1.8} {...ns} />
                <path d="M 0.42 -0.5 L 0.42 0.5" fill="none" stroke="#d6e8f8" strokeWidth={0.09} strokeLinecap="round" />
              </g>
            )}
          </g>
        ) });
      }
    } else {
      const s = yumus5(clamp((f - u1) / (u2 - u1), 0, 1));
      const c: V3 = [lerp(kay[0], TERLIK_YER[0], s), 0.004, lerp(kay[2], TERLIK_YER[2], s)];
      const th = 0.9 + 0.5 * s;
      const ax: V3 = [Math.cos(th), 0, Math.sin(th)], ay: V3 = [-Math.sin(th), 0, Math.cos(th)];
      const P2 = (x: number, w: number, y = 0): V3 => add(add(add(c, scl(ax, x)), scl(ay, w)), [0, y, 0]);
      // yerde terlik: ayak biçimli taban (burun geniş, topuk dar), kalınlık, iç taban, kemerli bant + açık şerit, temas gölgesi
      const ana = (yy: number, s1 = 1): V3[] => Array.from({ length: 24 }, (_, i) => { const a2 = (i / 24) * PI * 2, x = Math.cos(a2); const sn = Math.sin(a2), gen = 0.046 + 0.01 * x - 0.005 * Math.sin(a2 * 2) ** 2; return P2(Math.sign(x) * Math.abs(x) ** 0.75 * 0.14 * s1, Math.sign(sn) * Math.abs(sn) ** 0.6 * gen * s1, yy); });
      const golge = ana(0.001, 1.08).map((q) => add(q, [0.012, 0, 0.01]));
      const tabanYol = ana(0.0), ust = ana(0.02), ic = ana(0.0205, 0.82);
      const bantOn: V3[] = [P2(0.03, -0.056, 0.02), P2(0.03, -0.04, 0.05), P2(0.03, 0.04, 0.05), P2(0.03, 0.056, 0.02)];
      const bantArka: V3[] = [P2(0.088, -0.058, 0.02), P2(0.088, -0.042, 0.052), P2(0.088, 0.042, 0.052), P2(0.088, 0.058, 0.02)];
      const serit: V3[] = [P2(0.059, -0.057, 0.021), P2(0.059, -0.041, 0.053), P2(0.059, 0.041, 0.053), P2(0.059, 0.057, 0.021)];
      const p = proj(k, c);
      const sp = serit.map((q) => proj(k, q));
      if (p.z > 0.25) l.push({ z: p.z, el: (
        <g key="terlik">
          <Duz k={k} pts={golge} renk="#5a2a36" kontur={0} op={0.22} />
          <Duz k={k} pts={tabanYol} renk="#1b4a7e" kontur={2} />
          <Duz k={k} pts={ust} renk="#3a8ad8" kontur={2} />
          <Duz k={k} pts={ic} renk="#4d9be2" kontur={0} />
          <Duz k={k} pts={[...bantOn, ...[...bantArka].reverse()]} renk="#2a64a0" kontur={2} />
          <path d={`M${sp.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("L")}`} fill="none" stroke="#d6e8f8" strokeWidth={Math.max(1.2, 0.007 * p.s)} strokeLinecap="round" strokeLinejoin="round" />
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
// ---- final kameraları (görüntü yönetmeni). Hepsi sabit; yalnız yavaş fov itmesi. 180°: kız–kurye ekseninde GENEL tarafı korunur
// (kız tekleri +x'ten önden çekilir, kurye bilerek kadraj dışında kalır: iki kişi ters tarafta görünmez).
const GENIS_A = (fov: number) => kamera([0.25, 2.5, -1.4], [0.15, 0.55, 4.2], fov, 1080, 1920); // basış sonrası geniş (göbekli kadraj içinde)
const KAIDE_ALT = kamera([0.5, 0.7, 1.2], [-0.4, 0.7, 4.2], 46, 1080, 1920); // kaide yer hizasından: yere gömülüşü; kız ve kurye arkada izler
const GENIS_B = (fov: number) => kamera([0.25, 2.5, -1.4], [0.15, 0.75, 4.2], fov, 1080, 1920); // düğme dalgası: geri çekilme (kopuş)
const UST_ACI = (fov: number) => kamera([0.05, 3.45, -1.8], [0.05, 0, 4.6], fov, 1080, 1920); // tavan köşesinden üst açı: dört küçük insan, düğme denizi (çaresizlik)
const KIZ_TEK = kamera([2.2, 2.9, 3.8], [-0.75, 0.5, 3.8], 46, 1080, 1920); // kız tek, boydan, önden, yüksekten (oda onu izliyor): arkası seyrek zemin, başın yanında düğme yok; ördek önüne düşer
const TOPUK = kamera(add(KIZ_DUGME.c, [-0.55, 0.38, -1.2]), add(KIZ_DUGME.c, [0, 0.16, 0]), 40, 1080, 1920);
const KIZ_ALT = (fov: number) => kamera([0.5, 0.5, 3.7], [-0.45, 1.9, 3.65], fov, 1080, 1920); // alttan: yukarı bakan yüz + tavanda açılan bölme
const GOB_ORTA = kamera([-1.19, 1.5, 2.16], [1.75, 0.6, 3.45], 54, 1080, 1920); // göbekli orta: arkadaki duvar bölmesi + terliğin yayı + yer
const GOB_YAKIN = kamera([-0.41, 0.3, 2.05], [1.37, 0.45, 3.34], 42, 1080, 1920); // replik: alçak, terlik ön planda
const KUBBE_POV = (fov: number) => kamera([1.3, 0.84, 5.3], [-3.75, 3.5, 9.75], fov, 1080, 1920); // teyzenin bakış çizgisi: köşedeki kubbe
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
  // F3 basış sonrası geniş: elini çeker, kaide gömülmeye başlar, kurye yarım adım geri (hafif itme: gerilim)
  { a: F(170.6), b: F(172), ciz: (f) => odaSahne(GENIS_A(yakla(f, F(170.6), F(172), 55, 53)), f, [...DORT]) },
  // F4 kaide yer hizasından: yavaşça gömülür, üst yüzü zemine oturur (174,9 darbe); tok seste kesme
  { a: F(172), b: F(175.25), ciz: (f) => odaSahne(KAIDE_ALT, f, [...DORT]) },
  // F5a tok ses → düğmeler yükselir: geniş, yavaş geri çekilme (kopuş)
  { a: F(175.25), b: F(178), ciz: (f) => odaSahne(GENIS_B(yakla(f, F(175.25), F(178), 54, 62)), f, [...DORT]) },
  // F5b alarm, kırmızı nabız: tavandan üst açı, dört küçük insan (çaresizlik)
  { a: F(178), b: F(181), ciz: (f) => odaSahne(UST_ACI(yakla(f, F(178), F(181), 60, 56)), f, [...DORT]) },
  // F6 tepkiler 4 × 0,7 (ölçek değişir: yakın / orta / yakın / orta)
  { a: F(181), b: F(181.7), ciz: (f) => odaSahne(tekliOn("kurye", F(181.35), -0.2, 0.25, 2.2, 30, "ortaBas", [0, -0.12, 0]), f, ["kurye"]) },
  { a: F(181.7), b: F(182.4), ciz: (f) => odaSahne(tekliOn("influencer", F(182.05), 0.7, 0.4, 3.0, 34, "ortaBas", [0, -0.3, 0]), f, ["influencer"]) },
  { a: F(182.4), b: F(183.1), ciz: (f) => odaSahne(tekliOn("gobekli", F(182.75), 0.1, 0.3, 2.5, 34, "ortaBas"), f, ["gobekli"]) },
  { a: F(183.1), b: F(183.8), ciz: (f) => odaSahne(tekliOn("teyze", F(183.45), 0.1, 0.35, 2.4, 32, "ortaBas", [0, -0.15, 0]), f, ["teyze"]) },
  // F7a kız geri adım atar (boydan) → topuk insert → alttan: tavanda bölme, ördek → boydan: ördek önüne düşer
  { a: F(183.8), b: F(184.4), ciz: (f) => odaSahne(KIZ_TEK, f, ["influencer"]) },
  { a: F(184.4), b: F(185.05), ciz: (f) => odaSahne(TOPUK, f, ["influencer"]) },
  { a: F(185.05), b: F(185.75), ciz: (f) => odaSahne(KIZ_ALT(yakla(f, F(185.05), F(185.75), 66, 64)), f, ["influencer"]) },
  { a: F(185.75), b: F(186.6), ciz: (f) => odaSahne(KIZ_TEK, f, ["influencer"]) },
  // F7b göbekli geriye yaslanır → eli düğmeye → arkasındaki duvarda bölme → terlik omzunun üstünden ayağının dibine
  { a: F(186.6), b: F(189), ciz: (f) => odaSahne(GOB_ORTA, f, ["gobekli"]) },
  // F8 göbekli: "Bu benim terliğim." (alçak, yakın; terlik ön planda)
  { a: F(189), b: F(191.8), ciz: (f) => odaSahne(GOB_YAKIN, f, ["gobekli"]) },
  // F9 teyze: tepki vermeyen tek kişi, yavaş itme; sonunda gözü köşedeki kameraya
  { a: F(191.8), b: F(195.4), ciz: (f) => odaSahne(tekliOn("teyze", F(193), 0, 0.3, yakla(f, F(191.8), F(195.4), 1.9, 1.35), 30, "bas", [0, -0.12, 0]), f, ["teyze"]) },
  // F9b teyzenin bakış çizgisi: köşedeki kubbe, uzun odak, yavaş itme
  { a: F(195.4), b: F(197), ciz: (f) => odaSahne(KUBBE_POV(yakla(f, F(195.4), F(197), 15, 11)), f, []) },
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
/** görüntü yönetmeni kontrol aracı (kadraj ölçümü) */
export const _DOP = { ODA_FN, DUGMELER, TERLIK_YER, ORDEK_YER };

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
