/* =====================================================================================
 * 2D EL (yakın insert; bölümden bağımsız). B15'te (fps16) yazıldı, genelleştirildi.
 *
 *  <TutanEl R bp arka />   telefonu tutan sağ el, POV (ekran izleyiciye). R = telefon dörtgeni [x,y,w,h] (ekran px),
 *      bp = başparmak ucu hedefi (ekran px). İki kez çizilir: arka (avuç + telefonun arkasındaki parmaklar) telefondan ÖNCE,
 *      arka=false (sol kenarı saran parmak uçları + başparmak) telefondan SONRA. Telefon kaybolsa (kum) bile kavrayış bütün kalır.
 *  <AcikAvuc c s sur t tane />   avuç içi yukarı açık sağ el; tane = yapışık tane sayısı (0: temiz el), sur 0..1 başparmak sürtmesi.
 *  Bogum / zincir / Parmak   kapsül boğumlu parmak yapı taşları (yeni el pozları için).
 *  Renkler: TEN, TEN_G (gölge/çizgi), TIRNAK, CIZGI (dış çizgi) — karakterin ten rengiyle değiştirilebilir (renk prop'u).
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import type { V2 } from "./anahtar";
import { ElAnatomik, elEkran, elYerel, type ElPoz } from "./el";

export const CIZGI = "#2b1d1a";
export const TEN = "#f0c8a8", TEN_G = "#dcac88", TIRNAK = "#f6d2c4";
const O = CIZGI;

/** kapsül parmak boğumu: a'dan b'ye, kalınlık w (dış çizgi + dolgu) */
export const Bogum: React.FC<{ a: V2; b: V2; w: number; renk?: string }> = ({ a, b, w, renk = TEN }) => (
  <g>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={O} strokeWidth={w + 7} strokeLinecap="round" />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={renk} strokeWidth={w} strokeLinecap="round" />
  </g>
);
/** zincir parmak: kök + açı dizisi (derece), boy dizisi; ucunda tırnak */
export const zincir = (kok: V2, a0: number, acilar: number[], boylar: number[]): V2[] => {
  const P: V2[] = [kok];
  let a = a0;
  for (let i = 0; i < boylar.length; i++) {
    a += acilar[i];
    const r = (a * Math.PI) / 180, p = P[P.length - 1];
    P.push([p[0] + Math.cos(r) * boylar[i], p[1] + Math.sin(r) * boylar[i]]);
  }
  return P;
};
export const Parmak: React.FC<{ P: V2[]; w: number; tirnak?: boolean; isik?: number }> = ({ P, w, tirnak = true }) => {
  const n = P.length;
  const u = P[n - 1], v = P[n - 2], ang = Math.atan2(u[1] - v[1], u[0] - v[0]);
  return (
    <g>
      {P.slice(1).map((p, i) => <Bogum key={i} a={P[i]} b={p} w={w * (1 - 0.08 * i)} />)}
      {/* boğum kırışıkları */}
      {P.slice(1, -1).map((p, i) => <circle key={`k${i}`} cx={p[0]} cy={p[1]} r={w * 0.12} fill={TEN_G} opacity={0.6} />)}
      {tirnak ? <ellipse cx={u[0] - Math.cos(ang) * w * 0.18} cy={u[1] - Math.sin(ang) * w * 0.18} rx={w * 0.3} ry={w * 0.22} transform={`rotate(${(ang * 180) / Math.PI} ${u[0] - Math.cos(ang) * w * 0.18} ${u[1] - Math.sin(ang) * w * 0.18})`} fill={TIRNAK} stroke={O} strokeWidth={2.5} /> : null}
    </g>
  );
};

/** telefonu tutan sağ el (POV, ekran izleyiciye) — ANATOMİK EL (el.tsx, "telefon" pozu): telefon avuca yaslanır, dört parmak
 *  arkadan sol kenarı sarar (uçları kenarda, işaretten serçeye sırayla kısalır), başparmak ekranın üstünde bp'ye uzanır.
 *  R: telefon dörtgeni (x,y,w,h), bp: başparmak ucu hedefi (ekran px). arka: el (başparmağın ön parçaları hariç) telefondan ÖNCE;
 *  arka=false: başparmağın ön parçaları telefondan SONRA. Telefon kaybolunca (kum) kavrayan el bütün görünür. */
export const TutanEl: React.FC<{ R: [number, number, number, number]; bp: V2; arka: boolean; kivrim?: number; ten?: string; golge?: string }> = ({ R, bp, arka, kivrim = 0, ten = TEN, golge = TEN_G }) => {
  const [x, y, w, h] = R;
  const bx = x + w * 1.08, by = y + h * 0.99, aci = 207, u = w * 1.0;
  const hedef = elYerel(bx, by, aci, u, bp);
  return (
    <ElAnatomik x={bx} y={by} aci={aci} u={u} ten={ten} golge={golge} poz="telefon" detay={1} bilek={1.2} bilekGen={0.7}
      katman={arka ? "arka" : "bas"} basHedef={hedef} parmakKiv={kivrim} cizgi={Math.max(3, w * 0.016)} />
  );
};

/** avuç içi yukarı açık sağ el (kullanıcının referans fotoğrafı gibi: parmaklar hafif ayrık, hafif kıvrık) + yapışık taneler.
 *  c: avuç ortası (ekran px), s: ölçek; sur 0..1: başparmak işaret/orta parmak uçlarına sürtülür (parmaklar ona doğru kıvrılır). */
export const AcikAvuc: React.FC<{ c: V2; s: number; sur: number; t: number; tane?: number; taneRenk?: [string, string]; ten?: string; golge?: string }> = ({ c, s, sur, t, tane: taneN = 46, taneRenk = ["#b89a62", "#8e744a"], ten = TEN, golge = TEN_G }) => {
  const u = 400 * s, aci = -96;
  const bx = c[0] + 0.12 * u, by = c[1] + 0.62 * u;   // bilek (avuç ortası c'nin altında)
  const ov = Math.sin(t * 9) * 0.5 + 0.5;
  const poz: ElPoz = {
    parmak: [{ yay: -10, kiv: 0.14 + 0.42 * sur }, { yay: -3, kiv: 0.12 + 0.36 * sur }, { yay: 5, kiv: 0.16 + 0.1 * sur }, { yay: 14, kiv: 0.22 + 0.06 * sur }],
    bas: { aci: 52 - 20 * sur, kiv: 0.15, acik: 0.8 - 0.4 * sur },
    yuz: "avuc",
  };
  const hedef: V2 | undefined = sur > 0.02 ? [-0.62 + 0.3 * sur + 0.04 * ov * sur, 1.05 + 0.5 * sur] : undefined;
  const ek = (p: V2) => elEkran(bx, by, aci, u, p);
  // yapışık taneler: avuç çukurunda ve çizgilerde, nemli (koyu); parmak uçlarında birkaç tane (sürtünce kıpırdar, düşmez)
  const tane = Array.from({ length: taneN }, (_, i) => {
    const a = random(`av${i}`) * Math.PI * 2, r = Math.sqrt(random(`ar${i}`)) * 0.3;
    const p = ek([Math.cos(a) * r * 1.1, 0.58 + Math.sin(a) * r * 0.75]);
    return [p[0], p[1], (2.5 + random(`as${i}`) * 3.5) * s] as [number, number, number];
  });
  const uc = Array.from({ length: taneN > 0 ? 10 : 0 }, (_, i) => {
    const p = ek([(i % 2 ? -0.13 : -0.38) + (random(`ux${i}`) - 0.5) * 0.08, (i % 2 ? 1.72 : 1.62) - 0.5 * sur * (i % 2 ? 0.7 : 0.8) + (random(`uy${i}`) - 0.5) * 0.08]);
    return [p[0] + Math.sin(t * 20 + i) * 3 * sur, p[1], (2.5 + random(`ur${i}`) * 2) * s] as [number, number, number];
  });
  return (
    <g>
      <ElAnatomik x={bx} y={by} aci={aci} u={u} ten={ten} golge={golge} poz={poz} detay={1} bilek={1.6} bilekGen={0.68} basHedef={hedef} cizgi={Math.max(3, u * 0.016)} />
      {tane.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? taneRenk[0] : taneRenk[1]} />)}
      {uc.map(([x, y, r], i) => <circle key={`u${i}`} cx={x} cy={y} r={r} fill={taneRenk[1]} />)}
    </g>
  );
};
