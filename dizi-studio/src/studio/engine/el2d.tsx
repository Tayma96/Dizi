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

/** telefonu tutan sağ el (POV, ekran izleyiciye): avuç sağ altta telefonun arkasında, parmak uçları sol kenarda, başparmak ekranın üstünde.
 *  R: telefon ekran dörtgeni (x,y,w,h), bp: başparmak ucu hedefi (ekran px), arka: true -> yalnız telefonun ARKASINDA kalan kısım */
export const TutanEl: React.FC<{ R: [number, number, number, number]; bp: V2; arka: boolean; kivrim?: number }> = ({ R, bp, arka, kivrim = 0 }) => {
  const [x, y, w, h] = R;
  const s = w / 520;
  if (arka) {
    // avuç ve bilek: sağ alttan girer, telefonun alt-sağ yarısının arkasında
    const d = `M ${x + w * 0.55} ${y + h * 0.62} C ${x + w * 0.95} ${y + h * 0.55} ${x + w * 1.18} ${y + h * 0.66} ${x + w * 1.16} ${y + h * 0.86} L ${x + w * 1.3} ${y + h * 1.4} L ${x + w * 0.42} ${y + h * 1.4} C ${x + w * 0.38} ${y + h * 1.1} ${x + w * 0.3} ${y + h * 0.95} ${x + w * 0.38} ${y + h * 0.8} Z`;
    // parmaklar telefonun arkasından avuçtan sol kenara uzanır (telefon kumlaşınca gerçek bir kavrayış görünür); kivrim: boşalan el kapanır
    const sol = x + w * (0.08 + 0.45 * kivrim);
    const parmakAr = [0.3, 0.45, 0.6, 0.74].map((k, i) => {
      const yy = y + h * (k + 0.03 * kivrim * i), kok = x + w * 0.86, gw = (50 - i * 4) * s;
      return <Bogum key={i} a={[kok, yy + 12 * s]} b={[sol + 8 * s, yy]} w={gw} />;
    });
    return (
      <g>
        {parmakAr}
        <path d={d} fill={TEN} stroke={O} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M ${x + w * 0.62} ${y + h * 1.02} Q ${x + w * 0.9} ${y + h * 1.0} ${x + w * 1.05} ${y + h * 1.12}`} stroke={TEN_G} strokeWidth={10 * s} fill="none" opacity={0.7} />
      </g>
    );
  }
  // önde: dört parmak ucu sol kenarı sarar (orta boğum dışarıda görünür), serçe alt kenarın altında; başparmak sağ alttan ekrana
  const uc = [0.3, 0.45, 0.6, 0.74].map((k, i) => {
    const ky: V2 = [x + w * 0.45 * kivrim + 10 * s, y + h * (k + 0.03 * kivrim * i)];
    return zincir([ky[0] + 14 * s, ky[1] + 6 * s], 180 + 12 - i * 3, [0, 48 - 6 * kivrim, 40], [58 * s, 44 * s, 30 * s]).map(([px, py]) => [px, py] as V2);
  });
  const bpKok: V2 = [x + w * 1.02, y + h * 0.8];
  const dx = bp[0] - bpKok[0], dy = bp[1] - bpKok[1], L = Math.hypot(dx, dy);
  const a = (Math.atan2(dy, dx) * 180) / Math.PI;
  const L1 = Math.min(L * 0.5, 150 * s), L2 = Math.max(10, L - L1);
  const bpP = zincir(bpKok, a - 14, [0, 22], [L1 * 1.02, L2 * 0.98]);
  return (
    <g>
      {uc.map((P, i) => <Parmak key={i} P={P} w={(44 - i * 3) * s} />)}
      <Parmak P={bpP} w={62 * s} />
    </g>
  );
};

/** avuç içi yukarı açık sağ el (kum taneleri yapışık); sur: başparmağın parmak uçlarına sürtme 0..1 */
export const AcikAvuc: React.FC<{ c: V2; s: number; sur: number; t: number; tane?: number; taneRenk?: [string, string] }> = ({ c, s, sur, t, tane: taneN = 46, taneRenk = ["#b89a62", "#8e744a"] }) => {
  const [cx, cy] = c;
  const avuc = `M ${cx - 200 * s} ${cy - 40 * s} C ${cx - 230 * s} ${cy + 120 * s} ${cx - 150 * s} ${cy + 260 * s} ${cx - 20 * s} ${cy + 280 * s} C ${cx + 120 * s} ${cy + 290 * s} ${cx + 230 * s} ${cy + 170 * s} ${cx + 220 * s} ${cy + 10 * s} C ${cx + 200 * s} ${cy - 90 * s} ${cx - 160 * s} ${cy - 120 * s} ${cx - 200 * s} ${cy - 40 * s} Z`;
  const kiv = 18 * sur;
  const parmaklar = [[-150, -95, -98], [-55, -125, -92], [40, -122, -86], [125, -95, -78]].map(([px, py, a], i) =>
    zincir([cx + px * s, cy + py * s], a - 4 + i * 2, [0, kiv, kiv * 0.8], [118 * s * (i === 3 ? 0.8 : 1), 78 * s, 56 * s]));
  const bpU: V2 = [cx + (175 + -150 * sur) * s, cy + (-30 - 130 * sur) * s];
  const bp = zincir([cx + 200 * s, cy + 160 * s], (Math.atan2(bpU[1] - (cy + 160 * s), bpU[0] - (cx + 200 * s)) * 180) / Math.PI - 10, [0, 18], [110 * s, 95 * s]);
  // yapışık taneler: avuç çizgilerinde ve parmak boğumlarında, nemli (biraz koyu)
  const tane = Array.from({ length: taneN }, (_, i) => {
    const a = random(`av${i}`) * Math.PI * 2, r = Math.sqrt(random(`ar${i}`)) * 150 * s;
    return [cx + Math.cos(a) * r * 1.1, cy + 110 * s + Math.sin(a) * r * 0.8, 2.5 + random(`as${i}`) * 3.5] as [number, number, number];
  });
  return (
    <g>
      {/* bilek */}
      <path d={`M ${cx - 120 * s} ${cy + 240 * s} L ${cx - 170 * s} ${cy + 700 * s} L ${cx + 190 * s} ${cy + 700 * s} L ${cx + 150 * s} ${cy + 240 * s} Z`} fill={TEN} stroke={O} strokeWidth={7} />
      {parmaklar.map((P, i) => <Parmak key={i} P={P} w={(64 - i * 4) * s} tirnak={false} />)}
      <path d={avuc} fill={TEN} stroke={O} strokeWidth={7} strokeLinejoin="round" />
      {/* avuç çizgileri */}
      <path d={`M ${cx - 170 * s} ${cy + 30 * s} Q ${cx - 20 * s} ${cy + 60 * s} ${cx + 150 * s} ${cy + 10 * s}`} stroke={TEN_G} strokeWidth={6 * s} fill="none" />
      <path d={`M ${cx - 160 * s} ${cy + 90 * s} Q ${cx - 30 * s} ${cy + 120 * s} ${cx + 60 * s} ${cy + 220 * s}`} stroke={TEN_G} strokeWidth={6 * s} fill="none" />
      <path d={`M ${cx + 120 * s} ${cy + 100 * s} Q ${cx + 70 * s} ${cy + 180 * s} ${cx + 40 * s} ${cy + 270 * s}`} stroke={TEN_G} strokeWidth={5 * s} fill="none" />
      {/* terli avuç parıltısı */}
      <ellipse cx={cx - 30 * s} cy={cy + 120 * s} rx={110 * s} ry={70 * s} fill="#fff4dc" opacity={0.12} />
      {tane.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? taneRenk[0] : taneRenk[1]} />)}
      {/* parmak uçlarındaki taneler sürtmede kıpırdar ama düşmez */}
      {Array.from({ length: taneN > 0 ? 10 : 0 }, (_, i) => {
        const P = parmaklar[1 + (i % 2)], u = P[P.length - 1];
        return <circle key={`u${i}`} cx={u[0] + (random(`ux${i}`) - 0.5) * 30 * s + Math.sin(t * 20 + i) * 3 * sur} cy={u[1] + (random(`uy${i}`) - 0.5) * 30 * s} r={2.5 + random(`ur${i}`) * 2} fill={taneRenk[1]} />;
      })}
      <Parmak P={bp} w={70 * s} />
    </g>
  );
};
