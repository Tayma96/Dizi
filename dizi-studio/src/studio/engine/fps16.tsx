/* =====================================================================================
 * 7/24 Bölüm 15 (dosyalar 724-16-*): "b16_br" — gerçekçi Seviye 0 backrooms (BackroomsGercek, 3D) + 2D Ece + 2D insertler.
 * Görüntü yönetmeni, aşama 1 (0–52,5 sn). Üreteç: tools/b16.py (zamanlar tek yerden).
 *
 * ZAMAN: bütün anahtarlar SAHNE zamanında (sn); her vuruş t0 verir. t = kare/fps + t0.
 * p = {
 *   t0, kurgu [[t, planAdı]],
 *   plan: { ad: {
 *     tip: "3d" | "el",
 *     kam [[t, x,y,z, yaw,pitch,roll, fov]]  (3d; yaw 0 = -z'ye bakış, + = sola)
 *     elde: genlik (derece, el kamerası nefesi), bgBlur [[t,px]] (3d katman bulanıklığı), eceBlur [[t,px]], telBlur [[t,px]]
 *     ece: false -> Ece çizilmez (POV), siluet: true -> sarı tulumlu siluet çizilir
 *     sahne (el): "al" | "kirmizi" | "tus" | "kum" | "avuc"   (2D insert; arka plan = kam'dan bulanık 3D)
 *   } },
 *   ece: karakter q (Inserts16 karakter() anahtarları, sahne zamanı), eceW [[t,x,z]] (ayak dünya noktası),
 *   tel: { w:[x,z,rotDeg], kay [[t,dx,dz,drot]] (titreşimle kayma), ekran [[t, "gelen"|"acik"|"tus"|"bitti"|"sonuk"]],
 *          hop (hoparlör açılma zamanı), tus [[t, "1"|"11"]], kum: başlangıç zamanı, el: halıdan alınma zamanı, isik [[t, 0..1]] },
 *   fener: { w:[x,z,rotDeg], al: halıdan alınma zamanı },
 *   siluet [[t, x, z, görünürlük]],
 *   el: { kay [[t,0..1]] (kaydırma ilerlemesi), bas [[t,0..1]] (başparmak basma), titre: genlik px }
 * }
 * ===================================================================================== */
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Sahne3D, type Kam } from "./fps3d/Kamera3D";
import { BackroomsGercek, BREfekt, brArmatur, BR_TAVAN } from "./fps3d/BackroomsGercek";
import { BRSonrasi, izdus } from "./fps3d/BRTest";
import { Esya, karakter } from "./Inserts16";
import { Aydinlat, DusenGolge, type KarakterIsik } from "./isik";
import { sstep } from "./bocek";

export type Insert26Kind = "b16_br";
export const INSERT26_KINDS: Insert26Kind[] = ["b16_br"];

type V2 = [number, number];
type KF = number[][];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
const prm = (text?: string[]): Prm => {
  try {
    return text?.[0] ? JSON.parse(text[0]) : {};
  } catch {
    return {};
  }
};
const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = sstep(a[0], b[0], t);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
/** doğrusal (kamera kaydırmaları ve yürüyüş: segment başında durmaz) */
const kfL = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};
const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): T => {
  let v = def;
  for (const [a, x] of k ?? []) if (t >= a) v = x;
  return v;
};
const hsh = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
/** yumuşak gürültü (el kamerası, titreyen el) */
const nz = (t: number, s: number) => {
  const i = Math.floor(t), u = t - i, w = u * u * (3 - 2 * u);
  return (hsh(i + s * 17.3) * (1 - w) + hsh(i + 1 + s * 17.3) * w) * 2 - 1;
};
const O = "#2b1d1a";
const TEN = "#f0c8a8", TEN_G = "#dcac88", TIRNAK = "#f6d2c4";

/* ---------------------------------------------------------------- homografi: tasarım dikdörtgeni -> ekran dörtgeni (CSS matrix3d) */
const dortgen = (w: number, h: number, q: [V2, V2, V2, V2]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let a, b, c, d, e, f, g, hh;
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) {
    a = x1 - x0; b = x2 - x1; c = x0; d = y1 - y0; e = y2 - y1; f = y0; g = 0; hh = 0;
  } else {
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
    const den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den; hh = (dx1 * sy - sx * dy1) / den;
    a = x1 - x0 + g * x1; b = x3 - x0 + hh * x3; c = x0; d = y1 - y0 + g * y1; e = y3 - y0 + hh * y3; f = y0;
  }
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${c},${f},0,1)`;
};

/* ================================================================ TELEFON (2D, özgün arayüz) */
export type Ekran = "gelen" | "acik" | "tus" | "bitti" | "sonuk";
const TW = 400, TH = 830;   // tasarım ölçüsü (gövde)
/** ekran tasarımı; t: sahne zamanı (sayaç, nabız), kay 0..1, hop: hoparlör açık mı, tus: tuşlanan, kir 0..1 kırmızı tuşa basış, isik: ekran parlaklığı */
export const Telefon2D: React.FC<{ ekran: Ekran; t: number; kay?: number; hop?: number; tus?: string; kir?: number; isik?: number; sure?: number; basili?: string }> = ({ ekran, t, kay = 0, hop = 0, tus = "", kir = 0, isik = 1, sure = 0, basili }) => {
  const nabiz = 0.5 + 0.5 * Math.sin(t * 6);
  const sx = 22, sy = 22, sw = TW - 44, sh = TH - 44;
  const yazi = { fontFamily: "Inter, 'Helvetica Neue', Arial, sans-serif" };
  const dk = Math.floor(sure / 60), sn = Math.floor(sure % 60);
  const tusGrid = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  return (
    <svg width={TW} height={TH} viewBox={`0 0 ${TW} ${TH}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="t16duvar" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#1d3550" /><stop offset="0.55" stopColor="#10192a" /><stop offset="1" stopColor="#090c14" /></linearGradient>
        <linearGradient id="t16cam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.13} /><stop offset="0.35" stopColor="#ffffff" stopOpacity={0.02} /><stop offset="1" stopColor="#ffffff" stopOpacity={0} /></linearGradient>
      </defs>
      {/* gövde: grafit çerçeve, ince metal kenar */}
      <rect x={0} y={0} width={TW} height={TH} rx={58} fill="#3b3f47" />
      <rect x={4} y={4} width={TW - 8} height={TH - 8} rx={54} fill="#0b0c0f" />
      <rect x={1.5} y={1.5} width={TW - 3} height={TH - 3} rx={57} fill="none" stroke="#8d939d" strokeWidth={2.5} opacity={0.7} />
      <rect x={TW - 2} y={190} width={5} height={70} rx={2} fill="#5a5f68" />
      <rect x={-3} y={160} width={5} height={44} rx={2} fill="#5a5f68" />
      <rect x={-3} y={220} width={5} height={44} rx={2} fill="#5a5f68" />
      {/* ekran */}
      <g opacity={ekran === "sonuk" ? 0 : isik}>
        <rect x={sx} y={sy} width={sw} height={sh} rx={38} fill="url(#t16duvar)" />
        {ekran === "gelen" ? (
          <g style={yazi}>
            <text x={TW / 2} y={110} textAnchor="middle" fill="#cfd8e6" fontSize={22} fontWeight={600} opacity={0.85}>cep · 03:00</text>
            <circle cx={TW / 2} cy={232} r={64} fill="#3d5a7c" />
            <circle cx={TW / 2} cy={232} r={64 + 10 * nabiz} fill="none" stroke="#9cc3ff" strokeWidth={3} opacity={0.5 * (1 - nabiz)} />
            <text x={TW / 2} y={258} textAnchor="middle" fill="#ffffff" fontSize={70} fontWeight={700}>S</text>
            <text x={TW / 2} y={378} textAnchor="middle" fill="#ffffff" fontSize={54} fontWeight={800}>Sabri Abi</text>
            <text x={TW / 2} y={430} textAnchor="middle" fill="#cfe0ff" fontSize={34} fontWeight={600}>arıyor…</text>
            {/* kaydırarak aç */}
            <rect x={52} y={640} width={TW - 104} height={92} rx={46} fill="#ffffff" opacity={0.16} />
            <text x={TW / 2 + 30} y={697} textAnchor="middle" fill="#ffffff" fontSize={25} fontWeight={600} opacity={0.75 * (1 - kay)}>kaydırarak aç</text>
            <circle cx={98 + kay * (TW - 196)} cy={686} r={38} fill="#38c26a" />
            <path d={`M ${84 + kay * (TW - 196)} ${676} q 4 -10 10 -6 l 5 6 q 2 4 -2 7 q 6 10 14 14 q 3 -4 7 -2 l 6 5 q 4 6 -6 10 q -26 -4 -34 -34 z`} fill="#fff" />
          </g>
        ) : null}
        {ekran === "acik" ? (
          <g style={yazi}>
            <text x={TW / 2} y={150} textAnchor="middle" fill="#ffffff" fontSize={50} fontWeight={800}>Sabri Abi</text>
            <text x={TW / 2} y={198} textAnchor="middle" fill="#9fe3b4" fontSize={32} fontWeight={600}>{`${String(dk).padStart(2, "0")}:${String(sn).padStart(2, "0")}`}</text>
            {[["sessiz", 0], ["tuşlar", 1], ["hoparlör", 2], ["ekle", 3], ["görüntü", 4], ["kişiler", 5]].map(([ad, i]) => {
              const cx = 92 + ((i as number) % 3) * 108, cy = 330 + Math.floor((i as number) / 3) * 150;
              const ak = ad === "hoparlör" ? hop : 0;
              return (
                <g key={ad as string}>
                  <circle cx={cx} cy={cy} r={42} fill={ak > 0.5 ? "#f4f6fa" : "#ffffff"} opacity={ak > 0.5 ? 0.95 : 0.16} />
                  {ad === "hoparlör" ? <path d={`M ${cx - 16} ${cy - 8} h 9 l 12 -11 v 38 l -12 -11 h -9 z M ${cx + 10} ${cy - 8} q 8 8 0 16 M ${cx + 15} ${cy - 14} q 14 14 0 28`} fill={ak > 0.5 ? "#10192a" : "#ffffff"} stroke={ak > 0.5 ? "#10192a" : "#ffffff"} strokeWidth={3} strokeLinecap="round" /> : <circle cx={cx} cy={cy} r={11} fill="#ffffff" opacity={0.8} />}
                  <text x={cx} y={cy + 72} textAnchor="middle" fill="#dfe6f0" fontSize={21} fontWeight={600}>{ad as string}</text>
                </g>
              );
            })}
            <circle cx={TW / 2} cy={690} r={44 * (1 - 0.08 * kir)} fill={kir > 0.5 ? "#c22a22" : "#e8453b"} />
            <path d={`M ${TW / 2 - 22} ${694} q 22 -18 44 0 l -2 8 l -10 -3 v -6 q -10 -4 -20 0 v 6 l -10 3 z`} fill="#fff" />
          </g>
        ) : null}
        {ekran === "tus" ? (
          <g style={yazi}>
            <text x={TW / 2} y={150} textAnchor="middle" fill="#ffffff" fontSize={78} fontWeight={700} letterSpacing={6}>{tus}</text>
            {tusGrid.map((d, i) => {
              const cx = 92 + (i % 3) * 108, cy = 250 + Math.floor(i / 3) * 104;
              const b = basili === d ? 1 : 0;
              return (
                <g key={d}>
                  <circle cx={cx} cy={cy} r={44} fill="#ffffff" opacity={0.15 + 0.5 * b} />
                  <text x={cx} y={cy + 16} textAnchor="middle" fill="#ffffff" fontSize={44} fontWeight={600}>{d}</text>
                </g>
              );
            })}
            <circle cx={TW / 2} cy={706} r={42} fill="#38c26a" />
          </g>
        ) : null}
        {ekran === "bitti" ? (
          <g style={yazi}>
            <text x={TW / 2} y={300} textAnchor="middle" fill="#ffffff" fontSize={44} fontWeight={800}>Sabri Abi</text>
            <text x={TW / 2} y={350} textAnchor="middle" fill="#ff8a80" fontSize={30} fontWeight={600}>Arama sonlandı</text>
          </g>
        ) : null}
        <rect x={sx} y={sy} width={sw} height={sh} rx={38} fill="url(#t16cam)" />
      </g>
      {/* ön kamera adası */}
      <rect x={TW / 2 - 52} y={36} width={104} height={30} rx={15} fill="#000" />
      {/* cam yansıması (floresan paneli) */}
      <path d={`M ${sx + 30} ${sy} L ${sx + 150} ${sy} L ${sx + 40} ${sy + 260} L ${sx} ${sy + 200} Z`} fill="#fff6d8" opacity={0.06} />
    </svg>
  );
};

/* ================================================================ 2D EL (yakın insert) */
/** kapsül parmak boğumu: a'dan b'ye, kalınlık w (dış çizgi + dolgu) */
const Bogum: React.FC<{ a: V2; b: V2; w: number; renk?: string }> = ({ a, b, w, renk = TEN }) => (
  <g>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={O} strokeWidth={w + 7} strokeLinecap="round" />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={renk} strokeWidth={w} strokeLinecap="round" />
  </g>
);
/** zincir parmak: kök + açı dizisi (derece), boy dizisi; ucunda tırnak */
const zincir = (kok: V2, a0: number, acilar: number[], boylar: number[]): V2[] => {
  const P: V2[] = [kok];
  let a = a0;
  for (let i = 0; i < boylar.length; i++) {
    a += acilar[i];
    const r = (a * Math.PI) / 180, p = P[P.length - 1];
    P.push([p[0] + Math.cos(r) * boylar[i], p[1] + Math.sin(r) * boylar[i]]);
  }
  return P;
};
const Parmak: React.FC<{ P: V2[]; w: number; tirnak?: boolean; isik?: number }> = ({ P, w, tirnak = true }) => {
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
const TutanEl: React.FC<{ R: [number, number, number, number]; bp: V2; arka: boolean; kivrim?: number }> = ({ R, bp, arka, kivrim = 0 }) => {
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
const AcikAvuc: React.FC<{ c: V2; s: number; sur: number; t: number }> = ({ c, s, sur, t }) => {
  const [cx, cy] = c;
  const avuc = `M ${cx - 200 * s} ${cy - 40 * s} C ${cx - 230 * s} ${cy + 120 * s} ${cx - 150 * s} ${cy + 260 * s} ${cx - 20 * s} ${cy + 280 * s} C ${cx + 120 * s} ${cy + 290 * s} ${cx + 230 * s} ${cy + 170 * s} ${cx + 220 * s} ${cy + 10 * s} C ${cx + 200 * s} ${cy - 90 * s} ${cx - 160 * s} ${cy - 120 * s} ${cx - 200 * s} ${cy - 40 * s} Z`;
  const kiv = 18 * sur;
  const parmaklar = [[-150, -95, -98], [-55, -125, -92], [40, -122, -86], [125, -95, -78]].map(([px, py, a], i) =>
    zincir([cx + px * s, cy + py * s], a - 4 + i * 2, [0, kiv, kiv * 0.8], [118 * s * (i === 3 ? 0.8 : 1), 78 * s, 56 * s]));
  const bpU: V2 = [cx + (175 + -150 * sur) * s, cy + (-30 - 130 * sur) * s];
  const bp = zincir([cx + 200 * s, cy + 160 * s], (Math.atan2(bpU[1] - (cy + 160 * s), bpU[0] - (cx + 200 * s)) * 180) / Math.PI - 10, [0, 18], [110 * s, 95 * s]);
  // yapışık taneler: avuç çizgilerinde ve parmak boğumlarında, nemli (biraz koyu)
  const tane = Array.from({ length: 46 }, (_, i) => {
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
      {tane.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? "#b89a62" : "#8e744a"} />)}
      {/* parmak uçlarındaki taneler sürtmede kıpırdar ama düşmez */}
      {Array.from({ length: 10 }, (_, i) => {
        const P = parmaklar[1 + (i % 2)], u = P[P.length - 1];
        return <circle key={`u${i}`} cx={u[0] + (random(`ux${i}`) - 0.5) * 30 * s + Math.sin(t * 20 + i) * 3 * sur} cy={u[1] + (random(`uy${i}`) - 0.5) * 30 * s} r={2.5 + random(`ur${i}`) * 2} fill="#9c8052" />;
      })}
      <Parmak P={bp} w={70 * s} />
    </g>
  );
};

/** kum: telefon dörtgeninin içinde köşeden yayılan çözülme cephesi + düşen taneler (hareket bulanıklığı çizgileri) + halıda yığın.
 *  u: çözülme ilerlemesi 0..1 (sol üst köşe -> sağ alt), dt: çözülme başlangıcından beri sn */
const KumAkisi: React.FC<{ R: [number, number, number, number]; u: number; dt: number; yer: number; tohum?: string }> = ({ R, u, dt, yer }) => {
  const [x, y, w, h] = R;
  const N = 2400;
  const g = 9000;   // px/sn² (yakın plan ölçeğinde yerçekimi)
  const out: React.ReactNode[] = [];
  let yigin = 0;
  for (let i = 0; i < N; i++) {
    const px = random(`kx${i}`), py = random(`ky${i}`);
    // cephe: (px+py)/2 + gürültü; serbest kalma zamanı
    const esik = (px * 0.55 + py * 0.45) + (random(`kn${i}`) - 0.5) * 0.12;
    const tr = (esik / 1.0) * 2.0;   // 0..2 sn arasında serbest kalır
    const ta = dt - tr;
    if (ta < 0) continue;
    const sx0 = x + px * w, sy0 = y + py * h;
    // önce yerinde ufalanır (0,08 sn), sonra düşer; parmak aralıklarına doğru hafif çekilme
    const tt = Math.max(0, ta - 0.08);
    const vx = (random(`kv${i}`) - 0.5) * 120 + (sx0 < x + w * 0.2 ? -60 : 30);
    const X = sx0 + vx * tt, Y = sy0 + 0.5 * g * tt * tt;
    const V = g * tt;
    if (Y > yer) { yigin++; continue; }
    const L = Math.min(90, V / 60);
    const r = 2.0 + random(`kr${i}`) * 2.8;
    const renk = i % 4 === 0 ? "#8a7046" : i % 4 === 1 ? "#c4a86e" : "#a98d58";
    out.push(L > 3 ? <line key={i} x1={X} y1={Y - L} x2={X} y2={Y} stroke={renk} strokeWidth={r * 1.4} strokeLinecap="round" opacity={0.9} /> : <circle key={i} cx={X} cy={Y} r={r} fill={renk} />);
  }
  const yk = Math.min(1, yigin / N);
  // halıya düşen kum: yığın büyür, sonra halı emer (koyulaşıp yayılır, yüksekliği azalır)
  const emis = Math.max(0, dt - 2.3);
  const yh = 70 * yk * Math.max(0.25, 1 - emis * 0.9);
  return (
    <g>
      {yk > 0.002 ? (
        <g>
          <ellipse cx={x + w * 0.45} cy={yer + 10} rx={w * (0.35 + 0.5 * yk + emis * 0.15)} ry={34 + 30 * yk} fill="#5a4a22" opacity={Math.min(0.55, 0.2 + emis * 0.4)} />
          <path d={`M ${x + w * 0.45 - w * 0.4 * yk - 30} ${yer + 12} Q ${x + w * 0.45} ${yer + 12 - yh * 2} ${x + w * 0.45 + w * 0.4 * yk + 30} ${yer + 12} Z`} fill={emis > 0 ? "#8a7448" : "#b59a64"} opacity={0.95} />
        </g>
      ) : null}
      {out}
      {u > 0 ? null : null}
    </g>
  );
};

/* ================================================================ 3D katmanı: backrooms + halıdaki eşyalar */
const Fener3D: React.FC<{ w: [number, number, number] }> = ({ w }) => {
  const m = React.useMemo(() => ({
    govde: new THREE.MeshStandardMaterial({ color: "#16171a", roughness: 0.55, metalness: 0.6 }),
    kafa: new THREE.MeshStandardMaterial({ color: "#222428", roughness: 0.4, metalness: 0.7 }),
    cam: new THREE.MeshStandardMaterial({ color: "#3a3d40", roughness: 0.1, metalness: 0.2 }),
  }), []);
  return (
    <group position={[w[0], 0.019, w[1]]} rotation={[0, (w[2] * Math.PI) / 180, 0]}>
      <mesh material={m.govde} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.017, 0.017, 0.16, 18]} /></mesh>
      <mesh material={m.kafa} rotation={[0, 0, Math.PI / 2]} position={[0.1, 0.006, 0]}><cylinderGeometry args={[0.025, 0.019, 0.05, 20]} /></mesh>
      <mesh material={m.cam} rotation={[0, 0, -Math.PI / 2]} position={[0.126, 0.006, 0]}><circleGeometry args={[0.022, 20]} /></mesh>
    </group>
  );
};

/** halıdaki telefon: dünya noktası + dönüş -> ekran dörtgeni (tasarım TWxTH) */
const telDortgen = (P: (p: [number, number, number]) => { s: V2; d: number }, cx: number, cz: number, rotDeg: number): [V2, V2, V2, V2] | null => {
  const r = (rotDeg * Math.PI) / 180, W2 = 0.0375, H2 = 0.078, y = 0.0095;
  const k = (ux: number, uz: number): [number, number, number] => [cx + ux * Math.cos(r) + uz * Math.sin(r), y, cz - ux * Math.sin(r) + uz * Math.cos(r)];
  // üst kenar Ece'ye (−z) bakar: tasarımın üstü dünya −z
  const q = [k(-W2, -H2), k(W2, -H2), k(W2, H2), k(-W2, H2)].map(P);
  if (q.some((v) => v.d < 0.05)) return null;
  return q.map((v) => v.s) as [V2, V2, V2, V2];
};

/* ================================================================ Ece (2D rig, 3D ışığında) */
const EceBR16: React.FC<{ k: Kam; W: number; H: number; t: number; f: number; fps: number; t0: number; w: [number, number]; q: Prm; tel: number; blur: number; kemer?: boolean }> = ({ k, W, H, t, f, fps, t0, w, q, tel, blur, kemer }) => {
  const P = izdus(k, W, H);
  const a = P([w[0], 0, w[1]]), b = P([w[0], 1.62, w[1]]);
  if (a.d < 0.2) return null;
  const size = (a.s[1] - b.s[1]) / 0.8226;
  const kc = karakter("ece_crop_etek", { ...q, yer: [[0, a.s[0], a.s[1], size]] }, t, f, fps, -Math.round(t0 * fps));
  if (!kc) return null;
  const lamba = brArmatur().filter((l) => !l.sonuk).reduce((m, l) => (Math.hypot(l.x - w[0], l.z - w[1]) < Math.hypot(m.x - w[0], m.z - w[1]) ? l : m));
  const L = P([lamba.x, BR_TAVAN, lamba.z]);
  const merkez: V2 = [a.s[0], a.s[1] - 0.47 * size];
  const isik: KarakterIsik = {
    anahtar: { kaynak: L.d > 0 ? L.s : [merkez[0], merkez[1] - size], renk: "#fff2cc", guc: 0.6, yumusak: 1.8, genis: 0.9, golge: "#8a7a52" },
    dolgu: 0.72,
    sekme: { aci: 90, renk: "#d8c27a", guc: 0.32 },
    kenar: { aci: -100, renk: "#fff0c4", guc: 0.22 },
    ...(tel > 0.01 ? { kenar2: { kaynak: [a.s[0] + 0.04 * size, a.s[1] - 0.5 * size] as V2, renk: "#cfe2ff", guc: 0.5 * tel } } : {}),
    hacim: 0.25,
    ortam: "#ddd0a2",
  };
  const pus = 1 - Math.exp(-((0.052 * a.d) ** 2));
  const id = `brPus16`;
  return (
    <AbsoluteFill style={{ filter: `blur(${(Math.max(0, (a.d - 4) * 0.22) + blur).toFixed(2)}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, filter: `url(#${id})` }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feFlood floodColor="#bba664" floodOpacity={Math.min(0.6, pus * 1.6 + 0.04).toFixed(3)} result="p" />
            <feComposite in="p" in2="SourceAlpha" operator="in" result="pm" />
            <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="pm" /></feMerge>
          </filter>
        </svg>
        <DusenGolge ayar={{ tip: "zemin", yon: -90, uzun: 0.05, koyu: 0.42, bulanik: 10 }} ayak={a.s}>{kc.govde}</DusenGolge>
        <Aydinlat isik={isik} merkez={merkez} boy={size} t={t}>{kc.govde}</Aydinlat>
        {/* B14 el feneri, sönük, kemere (sağ kalça) sıkıştırılmış */}
        {kemer ? <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "brightness(0.95)" }}><Esya n="fenerKapali" x={a.s[0] + 0.055 * size} y={a.s[1] - 0.315 * size} s={(size / 1000) * 0.4} a={-10} /></svg> : null}
        {kc.on ? <Aydinlat isik={isik} merkez={merkez} boy={size} t={t}>{kc.on}</Aydinlat> : null}
      </div>
    </AbsoluteFill>
  );
};

/** sarı tulumlu basit siluet (aşama 2'de gerçek model gelecek): dünya noktası, flu, pusa gömülü */
const Siluet: React.FC<{ k: Kam; W: number; H: number; w: [number, number]; gor: number; t: number }> = ({ k, W, H, w, gor, t }) => {
  if (gor <= 0.01) return null;
  const P = izdus(k, W, H);
  const a = P([w[0], 0, w[1]]), b = P([w[0], 1.78, w[1]]);
  if (a.d < 0.3) return null;
  const h = a.s[1] - b.s[1], s = h / 178, [x, y] = a.s;
  const ad = Math.sin(t * 7.5) * 6;   // yürüyüş: bacaklar
  const pus = 1 - Math.exp(-((0.052 * a.d) ** 2));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `blur(${(4 + a.d * 0.2).toFixed(1)}px)`, opacity: gor }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d={`M -14 0 L ${-12 + ad} -78 L 12 -78 L ${14 - ad} 0 Z`} fill="#b08a1a" />
        <path d={`M -24 -76 Q -27 -132 -18 -142 L 18 -142 Q 27 -132 24 -76 Z`} fill="#d3a823" />
        <path d={`M -24 -136 L -31 -84 M 24 -136 L 31 -84`} stroke="#c09a20" strokeWidth={10} strokeLinecap="round" />
        <path d={`M -15 -142 Q -17 -178 0 -178 Q 17 -178 15 -142 Z`} fill="#d8ae2a" />
        <rect x={-10} y={-168} width={20} height={14} rx={6} fill="#1a1a14" />
      </g>
      <rect x={0} y={0} width={W} height={H} fill="none" />
      <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(0.55, pus * 1.5)}>
        <path d={`M -31 0 L -31 -178 L 31 -178 L 31 0 Z`} fill="#bba664" style={{ mixBlendMode: "normal" }} opacity={0} />
      </g>
    </svg>
  );
};

/* ================================================================ ana bileşen */
const B16BR: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const p = React.useMemo(() => prm(text), [text]);
  const t0 = (p.t0 as number) ?? 0;
  const t = f / fps + t0;
  const ad = basamak<string>(p.kurgu, t, "P1");
  const pl: Prm = p.plan?.[ad] ?? {};
  const tel: Prm = p.tel ?? {};
  const ekran = basamak<Ekran>(tel.ekran, t, "gelen");
  const telIsik = kf1(tel.isik, t, 1);
  const kayEl = kf1(p.el?.kay, t, 0);
  const hop = t >= (tel.hop ?? 999) ? 1 : 0;
  const sure = Math.max(0, t - (tel.acildi ?? 999));
  const tusStr = basamak<string>(tel.tus, t, "");
  const basili = basamak<string>(tel.basili, t, "");
  const kir = kf1(tel.kir, t, 0);

  // kamera (+ el kamerası nefesi)
  const kv = (pl.kamL ? kfL : kf)(pl.kam, t, [0, 1.5, 0, 0, 0, 0, 60]);
  const el = (pl.elde as number) ?? 0.25;
  const k: Kam = { x: kv[0], y: kv[1], z: kv[2], yaw: kv[3] + el * nz(t * 0.7, 1), pitch: kv[4] + el * 0.7 * nz(t * 0.6, 2), roll: kv[5] + el * 0.4 * nz(t * 0.5, 3), fov: kv[6] };
  const bgBlur = kf1(pl.bgBlur, t, 0);
  const eceBlur = kf1(pl.eceBlur, t, 0);
  const telBlur = kf1(pl.telBlur, t, 0);
  const P = izdus(k, W, H);

  // halıdaki telefon (alınana dek) ve fener
  const telW = tel.w as [number, number, number] | undefined;
  const kay = kf(tel.kay, t, [0, 0, 0]);
  const telYerde = telW && t < (tel.el ?? 999);
  const fenW = p.fener?.w as [number, number, number] | undefined;
  const fenYerde = fenW && t < (p.fener?.al ?? 999);
  const ekIsik = telYerde && ekran !== "sonuk" ? { p: [telW[0] + kay[0], 0.09, telW[1] + kay[1]] as [number, number, number], renk: "#b8d0ff", guc: 0.12 * telIsik } : null;

  const eceW = kfL(p.eceW, t, [0.25, -4.1]) as V2;
  const eceVar = pl.ece !== false && p.ece;
  const telYuz = kf1(p.telYuz, t, 0);   // Ece'nin yüzüne vuran ekran ışığı (0..1)
  const sil = kfL(p.siluet, t, [0, 0, 0]);

  const sahne3d = (
    <AbsoluteFill style={{ filter: `contrast(0.92) saturate(1.08) brightness(1.05)${bgBlur > 0.05 ? ` blur(${bgBlur.toFixed(2)}px)` : ""}` }}>
      <Sahne3D k={k} w={W} h={H} pozlama={1.0}>
        <BackroomsGercek kam={{ x: k.x, z: k.z }} t={t} w={W} h={H} ek={ekIsik} />
        {fenYerde ? <Fener3D w={fenW} /> : null}
        <BREfekt w={W} h={H} bloom={0.15} />
      </Sahne3D>
    </AbsoluteFill>
  );

  if (pl.tip === "el") {
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        {sahne3d}
        <ElInsert sahne={pl.sahne} t={t} p={p} kay={kayEl} ekran={ekran} hop={hop} sure={sure} tus={tusStr} basili={basili} kir={kir} telIsik={telIsik} />
        <BRSonrasi gren={0.05} />
      </AbsoluteFill>
    );
  }

  // halıdaki telefon dörtgeni
  const q = telYerde ? telDortgen(P, telW[0] + kay[0], telW[1] + kay[1], telW[2] + kay[2]) : null;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {sahne3d}
      {pl.siluet ? <AbsoluteFill style={{ filter: `blur(${bgBlur.toFixed(2)}px)` }}><Siluet k={k} W={W} H={H} w={[sil[0], sil[1]]} gor={sil[2]} t={t} /></AbsoluteFill> : null}
      {q ? (
        <AbsoluteFill style={{ filter: `contrast(0.92) saturate(1.08) brightness(1.05) blur(${telBlur.toFixed(2)}px)` }}>
          {/* temas gölgesi */}
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <polygon points={q.map((v) => v.join(",")).join(" ")} fill="#2a2008" opacity={0.55} style={{ filter: "blur(6px)" }} transform="translate(3 6)" />
          </svg>
          <div style={{ position: "absolute", left: 0, top: 0, width: TW, height: TH, transformOrigin: "0 0", transform: dortgen(TW, TH, q) }}>
            <Telefon2D ekran={ekran} t={t} isik={telIsik} />
          </div>
        </AbsoluteFill>
      ) : null}
      {eceVar ? <AbsoluteFill style={{ filter: "contrast(0.92) saturate(1.08) brightness(1.05)" }}><EceBR16 k={k} W={W} H={H} t={t} f={f} fps={fps} t0={t0} w={eceW} q={p.ece} tel={telYuz} blur={eceBlur} kemer={t >= (p.fener?.kemer ?? 999)} /></AbsoluteFill> : null}
      <BRSonrasi gren={0.05} />
    </AbsoluteFill>
  );
};

/** 2D el insertleri: ekran ortasında telefon + el; arka plan bulanık 3D (plan kam'ı) */
const ElInsert: React.FC<{ sahne: string; t: number; p: Prm; kay: number; ekran: Ekran; hop: number; sure: number; tus: string; basili: string; kir: number; telIsik: number }> = ({ sahne, t, p, kay, ekran, hop, sure, tus, basili, kir, telIsik }) => {
  const e: Prm = p.el ?? {};
  const tr = (e.titre as number) ?? 6;
  const jx = tr * nz(t * 9, 4), jy = tr * nz(t * 8, 5);
  if (sahne === "avuc") {
    const sur = kf1(e.sur, t, 0);
    const iz = kf(e.avucIz, t, [540, 900, 1.25]);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${jx * 0.6} ${jy * 0.6})`}><AcikAvuc c={[iz[0], iz[1]]} s={iz[2]} sur={sur} t={t} /></g>
        </svg>
        {/* tepe floresanından avuca yumuşak ışık */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 30% at 50% 40%, rgba(255,244,210,0.10), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      </AbsoluteFill>
    );
  }
  // telefon dörtgeni (ekran px): yerleşim + titreme
  const yer = kf(e.yer?.[sahne] ?? e.yer?.genel, t, [540, 860, 1.3, 0]);
  const s = yer[2], w = TW * s, h = TH * s;
  const x = yer[0] - w / 2 + jx, y = yer[1] - h / 2 + jy;
  const R: [number, number, number, number] = [x, y, w, h];
  const bpH = kf(e.bp, t, [0.7, 0.85]);   // başparmak hedefi (telefon içi oran)
  const bp: V2 = [x + w * bpH[0], y + h * bpH[1]];
  // kum: köşeden çözülme maskesi
  const kumT = (p.tel?.kum as number) ?? 999;
  const dt = t - kumT;
  const cephe = dt > 0 ? Math.min(1.25, dt / 2.0) : -1;
  const maskId = `kumMask`;
  const pencereKenar = (k: number) => {
    // cephe çizgisi: (u*0.55+v*0.45) = c, gürültülü testere kenar
    const pts: string[] = [];
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const v = (k - u * 0.55) / 0.45 + (random(`ce${i}`) - 0.5) * 0.05;
      pts.push(`${x + u * w},${y + v * h}`);
    }
    return pts;
  };
  const sonuk = dt > 0.5 ? "sonuk" : ekran;
  const isik = dt > 0 ? Math.max(0, telIsik * (1 - dt / 0.6)) : telIsik;
  const elGor = true;   // kum: el boşalınca parmaklar boşluğa kapanır (kivrim)
  return (
    <AbsoluteFill>
      {sahne === "tus" ? (
        // omuz üstü: önde flu omuz + saç kütlesi
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "blur(16px)" }}>
          <path d="M -80 1920 L -80 1180 Q 60 1080 230 1130 Q 330 1170 360 1320 L 380 1920 Z" fill="#f4efe6" />
          <path d="M -120 1300 Q -60 640 120 560 Q 250 520 290 760 Q 300 1000 210 1180 Q 110 1260 -120 1300 Z" fill="#3a2418" />
          <path d="M 160 700 Q 230 860 200 1100" stroke="#5a3a28" strokeWidth={26} fill="none" />
        </svg>
      ) : null}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <rect x={0} y={0} width={1080} height={1920} fill="#fff" />
            {cephe >= 0 ? <polygon points={[`${x - 200},${y - 200}`, `${x - 200},${y + h * 3}`, ...pencereKenar(cephe), `${x + w + 300},${y - 200}`].join(" ")} fill="#000" /> : null}
          </mask>
        </defs>
        {elGor ? <TutanEl R={R} bp={bp} arka /> : null}
        <g mask={`url(#${maskId})`}>
          <foreignObject x={x} y={y} width={w} height={h}>
            <div style={{ width: TW, height: TH, transform: `scale(${s})`, transformOrigin: "0 0" }}>
              <Telefon2D ekran={sonuk as Ekran} t={t} kay={kay} hop={hop} sure={sure} tus={tus} basili={basili} kir={kir} isik={isik} />
            </div>
          </foreignObject>
          {/* çözülme cephesinde ufalanan kenar: kumlaşmış şerit */}
          {cephe >= 0 ? <polyline points={pencereKenar(cephe).join(" ")} fill="none" stroke="#a98d58" strokeWidth={14 * s} strokeDasharray={`${3 * s} ${5 * s}`} opacity={0.9} /> : null}
        </g>
        {cephe >= 0 ? <KumAkisi R={R} u={cephe} dt={dt} yer={1790} /> : null}
        {elGor ? <TutanEl R={R} bp={bp} arka={false} /> : null}
      </svg>
      {/* ekranın ele ve havaya vurduğu soğuk ışık */}
      {sonuk !== "sonuk" ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 48% 34% at ${(x + w / 2) / 10.8}% ${(y + h / 2) / 19.2}%, rgba(170,200,255,${0.1 * isik}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} /> : null}
    </AbsoluteFill>
  );
};

export const Insert26: React.FC<{ kind: Insert26Kind; dur: number; text?: string[] }> = ({ text }) => <B16BR text={text} />;
