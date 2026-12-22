/* =====================================================================================
 * 7/24 Can Market: YAN AÇI (B8 yeni P1, opt-in; yalnız Inserts18 "b8_market" görünüm "yan" kullanır).
 *  Kamera müşteri tarafında, tezgâhın sağ ucunun önünden (güneydoğu) arka duvara ~12° açıyla bakar:
 *   Ece solda (tezgâhın önünde, müşteri tarafı), Sabri sağda (tezgâhın arkasında), DEPO kapısı arka duvarda
 *   Sabri'nin sağında, kadrajın İÇİNDE ve büyük. "kasa" görünümüyle aynı oda: soldan sağa vitrin, monitör,
 *   sigara dolabı, kazı kazan + takvim, DEPO · PERSONEL kapısı (sağ köşe).
 *  Dünya (metre): X doğu (+ sağ), Y yukarı, Z kuzey (+ derin). Tezgâh X -2.2..1.35, Z 0..0.65, Y 0..0.95. Arka duvar Z 1.9.
 *  Depo kapısı X 1.05..1.9, Y 0..2.1; menteşe SAĞDA (X 1.9), depoya doğru (Z+) açılır; kol solda.
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { HalkaYayin } from "../engine/halka2d";

/** B10: kamera artık parametrik (yanKamAyarla): konum + hedef (pitch hedef yüksekliğinden) + odak + ufuk; varsayılan B8/B9 yan açısı */
const VARS = { x: 1.9, y: 1.45, z: -3.4, hx: 1.0, hy: 1.45, hz: 1.0, f: 1600, vx: 540, vy: 900, roll: 0 };
let CAM = { x: VARS.x, y: VARS.y, z: VARS.z };
let F = VARS.f, VX = VARS.vx, VY = VARS.vy;
let SN = 0, CS = 1, PS = 0, PC = 1, RS = 0, RC = 1;
const kur = (k: typeof VARS) => {
  CAM = { x: k.x, y: k.y, z: k.z };
  F = k.f; VX = k.vx; VY = k.vy;
  const th = Math.atan2(k.hx - k.x, k.hz - k.z);
  SN = Math.sin(th); CS = Math.cos(th);
  const ph = Math.atan2(k.hy - k.y, Math.hypot(k.hx - k.x, k.hz - k.z));
  PS = Math.sin(ph); PC = Math.cos(ph);
  RS = Math.sin((k.roll * Math.PI) / 180); RC = Math.cos((k.roll * Math.PI) / 180);
};
kur(VARS);
/** B10: yan dünyasının kamerasını değiştir (her karede görünüm çiziminden ÖNCE çağrılır). Boş → varsayılan B8/B9 açısı. */
export const yanKamAyarla = (k?: Partial<typeof VARS>) => kur({ ...VARS, ...(k ?? {}) });
type P2 = [number, number];
/** kamera uzayı: [sağ, yukarı, ileri] */
const kamU = (X: number, Y: number, Z: number): [number, number, number] => {
  const dx = X - CAM.x, dy = Y - CAM.y, dz = Z - CAM.z;
  const fw = dx * SN + dz * CS;              // yatay ileri
  const r = dx * CS - dz * SN;
  return [r, dy * PC - fw * PS, fw * PC + dy * PS];
};
/** dünya (m) → ekran (px, 1080×1920 dünya tuvali) */
export const yanP = (X: number, Y: number, Z: number): P2 => {
  const [r, u, d0] = kamU(X, Y, Z);
  const d = Math.max(0.12, d0);
  const sx = (F * r) / d, sy = (F * u) / d;
  return [VX + sx * RC - sy * RS, VY - (sx * RS + sy * RC)];
};
/** derinlik (m): karakter boyu için (göz hizası ~1.2 m) */
export const yanD = (X: number, Z: number, Y = 1.0) => Math.max(0.12, kamU(X, Y, Z)[2]);
/** B10: o anki kamera konumu */
export const yanKamKonum = () => ({ ...CAM });
/** B17 P2: kameranın yatay sağ ve ileri birim vektörleri (dünya): kameraya dönük düzlem (billboard) ve ön/arka seçimi için */
export const yanKamYon = (): { sag: [number, number, number]; ileri: [number, number, number] } => ({ sag: [CS, 0, -SN], ileri: [SN, 0, CS] });
/** odak uzaklığı (px): ölçek hesapları için */
export const yanF = () => F;
/** karakter işareti: ayak noktası + rig boyu (göz hizası ~ boy·0.93 m) */
export const yanIsaret = (X: number, Z: number, boy = 1.62): [number, number, number] => {
  const [x, y] = yanP(X, 0, Z);
  const px = (F * boy * 0.93) / yanD(X, Z, boy * 0.5);
  return [x, y, (px / 765) * 1000];
};
/** B10: yakın düzlem kırpması (kamera odanın içindeyken arkadaki köşeler bozulmasın) */
type V3w = [number, number, number];
const plW = (pts: V3w[]): string => {
  const NZ = 0.15;
  const c = pts.map((p) => kamU(p[0], p[1], p[2]));
  const out: [number, number, number][] = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[i], b = c[(i + 1) % c.length];
    const ain = a[2] >= NZ, bin = b[2] >= NZ;
    if (ain) out.push(a);
    if (ain !== bin) { const u = (NZ - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NZ]); }
  }
  if (out.length < 3) return "M 0 0 Z";
  const sc = out.map(([r, u, d]): P2 => { const sx = (F * r) / d, sy = (F * u) / d; return [VX + sx * RC - sy * RS, VY - (sx * RS + sy * RC)]; });
  return pl(sc);
};
const pl = (pts: P2[]) => `M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")} Z`;
const qZ = (Z: number, X1: number, X2: number, Y1: number, Y2: number) => plW([[X1, Y1, Z], [X2, Y1, Z], [X2, Y2, Z], [X1, Y2, Z]]);
const qX = (X: number, Z1: number, Z2: number, Y1: number, Y2: number) => plW([[X, Y1, Z1], [X, Y1, Z2], [X, Y2, Z2], [X, Y2, Z1]]);
const qY = (Y: number, X1: number, X2: number, Z1: number, Z2: number) => plW([[X1, Y, Z1], [X2, Y, Z1], [X2, Y, Z2], [X1, Y, Z2]]);
const line = (a: [number, number, number], b: [number, number, number]) => {
  const NZ = 0.15;
  let A = kamU(...a), B = kamU(...b);
  if (A[2] < NZ && B[2] < NZ) return "M 0 0";
  if (A[2] < NZ || B[2] < NZ) { const u = (NZ - A[2]) / (B[2] - A[2]); const C: [number, number, number] = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, NZ]; if (A[2] < NZ) A = C; else B = C; }
  const pr = ([r, u, d]: [number, number, number]): P2 => { const sx = (F * r) / d, sy = (F * u) / d; return [VX + sx * RC - sy * RS, VY - (sx * RS + sy * RC)]; };
  const p = pr(A), q = pr(B);
  return `M ${p[0].toFixed(1)} ${p[1].toFixed(1)} L ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
};
/** B10: oda doğu duvarı (giriş kapısı burada) ve güney (vitrin) duvarı */
const DOGU = 5.4, GUNEY = -4.6;
/** düzlemde yazı: Z sabit duvar/panel üstüne yaklaşık afin dönüşüm */
const zMatris = (Z: number, X: number, Y: number, olcek: number) => {
  const o = yanP(X, Y, Z), ex = yanP(X + 0.01, Y, Z), ey = yanP(X, Y - 0.01, Z);
  const a = (ex[0] - o[0]) / 0.01, b = (ex[1] - o[1]) / 0.01, c = (ey[0] - o[0]) / 0.01, d = (ey[1] - o[1]) / 0.01;
  return `matrix(${(a * olcek).toFixed(4)} ${(b * olcek).toFixed(4)} ${(c * olcek).toFixed(4)} ${(d * olcek).toFixed(4)} ${o[0].toFixed(1)} ${o[1].toFixed(1)})`;
};

const PAKET = ["#d8402e", "#2f6fd0", "#e8a628", "#2f9e5a", "#e86a9a", "#f2f0e6", "#7a4ad0", "#e85a1a"];
const WZ = 1.9;
const DX1 = 1.05, DX2 = 1.9, DH = 2.1, KANAT = DX2 - DX1;
/** B19 (GENEL): depo kapısı ölçüleri (dünya m): duvar Z, boşluk X1..X2, yükseklik */
export const YAN_DEPO = { WZ, DX1, DX2, DH };

/** kapı kanadının açısı (radyan): acik 0..1 → 0..95°; aralık için küçük değerler (0.05 ≈ 5°).
 *  B19 (GENEL): eksi değer = kanat markete doğru (dışa) açılır (içeriden tekmeyle açılış); −1 ≈ duvara çarpar */
const kanatAci = (acik: number) => Math.max(-1.05, Math.min(1.05, acik)) * 1.66;
/** kanadın serbest (kollu) kenarı, menteşe X 2.1 */
const kenar = (acik: number): [number, number] => {
  const a = kanatAci(acik);
  return [DX2 - KANAT * Math.cos(a), WZ + KANAT * Math.sin(a)];
};
/** kapı boşluğunun ekran poligonu (Mert'i keserken: duvarın ardındaki kısım) */
/** B10 P4: giriş kapısının cam boşluğu (dışarıdaki karakterleri kırpmak için) */
export const yanGirisBosluk = (): P2[] => [yanP(5.4, 0, -2.7), yanP(5.4, 0, -1.1), yanP(5.4, 2.2, -1.1), yanP(5.4, 2.2, -2.7)];
/** B19 (GENEL): kanadın o anki ekran poligonu (acik: p.depo değeri). Depodaki (Z > 1,92) karakter kapı boşluğuna kırpılırken
 *  dışa açılan kanadın ARDINDA kalmalı (kullanıcı: "kapının arkasındaki cüce kapıdan görünüyor, wall hack"): maskeden çıkarılır. */
export const yanKanatEkran = (acik: number): P2[] => { const [ex, ez] = kenar(acik); return [yanP(ex, 0, ez), yanP(DX2, 0, WZ), yanP(DX2, DH, WZ), yanP(ex, DH, ez)]; };
export const yanKapiBosluk = (): P2[] => [yanP(DX1, 0, WZ), yanP(DX2, 0, WZ), yanP(DX2, DH, WZ), yanP(DX1, DH, WZ)];
/** kapı kolu ekran noktası (kamera hedefi için) */
export const YAN_KOL: P2 = yanP(DX1 + 0.1, 1.0, WZ);
export const YAN_KAPI: P2 = yanP((DX1 + DX2) / 2, 1.05, WZ);
/** B10: o anki kamerayla depo kapısı merkezi */
export const yanKapiNokta = (): P2 => yanP((DX1 + DX2) / 2, 1.05, WZ);

/* ------------------------------------------------------------------ arka plan */
/** B9 P2: kapı altı gölgeleri (0..1 kapı boyunca aralıklar): [ışık, ayakMerkez, ayakGenişlik, patiMerkez, patiGenişlik, ayakOpaklık] */
export const kapiAltGolge = (k: number[]): [number, number, number][] => {
  const [, gx, gw, px = -1, pw = 0, gop = 1] = k;
  const r: [number, number, number][] = [];
  if (gx >= 0) r.push([gx - gw / 2, gx - gw * 0.08, gop], [gx + gw * 0.08, gx + gw / 2, gop]);
  if (px >= 0 && pw > 0.005) r.push([px - pw / 2, px - pw * 0.12, 1], [px + pw * 0.12, px + pw / 2, 1]);
  return r.map(([a, b, o]) => [Math.max(0, a), Math.min(1, b), o]);
};
/** B9 P2: duvar televizyonu (tezgâh ile depo kapısı arası, kazı kazan standının üstü): ekran dünya kutusu */
export const YAN_TV = { X0: 0.04, X1: 0.68, Y0: 2.215, Y1: 2.575, Z: 1.8 };
const TvMini: React.FC<{ mod: number; tt: number; frame: number; yak?: number }> = ({ mod, tt, frame, yak = 0 }) => {
  const { X0, X1, Y0, Y1, Z } = YAN_TV;
  const ol = (X1 - X0) / 160;   // yerel 160 × 90 birim
  const tr = zMatris(Z - 0.001, X0, Y1, ol);
  const fl = 0.9 + 0.1 * Math.sin(frame * 1.7) * Math.sin(frame * 0.31);
  let ic: React.ReactNode;
  if (mod > 4.5) {
    ic = <HalkaYayin mod={mod} tt={tt} f={frame} yak={yak} uid="mini" />;   // B17: karlı ekran / halka / kuyu / kız camda
  } else if (mod < 0.5) {
    // gece köprü kamerası: lacivert gök, kemer ışıkları, akan araba ışıkları
    ic = (<g>
      <rect width={160} height={90} fill="#0e1a34" />
      <rect y={58} width={160} height={32} fill="#08101e" />
      <path d="M 0 50 Q 80 18 160 50" stroke="#6a8ad8" strokeWidth={1.5} fill="none" />
      {new Array(12).fill(0).map((_, i) => <circle key={i} cx={8 + i * 13} cy={50 - 32 * Math.sin((Math.PI * (8 + i * 13)) / 160) * 0.98} r={1.6} fill={i % 3 ? "#bfe0ff" : "#ff6aa8"} />)}
      <rect y={52} width={160} height={2.5} fill="#2a3450" />
      {[0, 1, 2, 3].map((i) => <rect key={`a${i}`} x={((tt * 30 + i * 47) % 190) - 15} y={51.5} width={6} height={1.6} fill={i % 2 ? "#ff4030" : "#fff4c0"} />)}
    </g>);
  } else if (mod < 1.5) {
    ic = (<g><rect width={160} height={90} fill="#b80e22" /><rect y={34} width={160 * Math.min(1, tt * 3)} height={22} fill="#ffffff" /><rect x={10} y={40} width={70} height={10} fill="#b80e22" opacity={tt > 0.25 ? 1 : 0} /></g>);
  } else if (mod < 2.5) {
    ic = (<g>
      <rect width={160} height={90} fill="#123a6a" />
      {new Array(9).fill(0).map((_, i) => <circle key={i} cx={(i * 37) % 160} cy={12 + (i * 23) % 40} r={3} fill="#5aa0e8" opacity={0.35} />)}
      <path d="M 40 72 Q 40 50 62 46 L 74 46 Q 96 50 96 72 Z" fill="#20242e" />
      <ellipse cx={68} cy={34} rx={10} ry={12} fill="#e8b890" />
      <path d="M 57 30 Q 60 18 70 20 Q 80 21 79 30 Q 74 24 66 25 Z" fill="#2a1f1a" />
      <rect y={68} width={36} height={8} fill="#c8102e" /><rect x={36} y={68} width={124} height={8} fill="#f4f4f2" /><rect y={76} width={160} height={5} fill="#0a1a30" />
    </g>);
  } else if (mod > 3.5) {
    // B9 P2: kapatıldı: görüntü yatay bir çizgiye çöker, sonra kararır (camda yalnız floresan yansıması)
    const u = Math.min(1, tt / 0.16);
    ic = (<g><rect width={160} height={90} fill="#060709" />{u < 1 ? <rect x={80 * u} y={45 - 22 * (1 - u)} width={160 * (1 - u)} height={Math.max(0.8, 44 * (1 - u) * (1 - u))} fill="#e8f2ff" /> : null}</g>);
  } else {
    ic = (<g>
      <rect width={160} height={90} fill="#1a0a3a" />
      <path d="M 0 60 L 160 54 L 160 90 L 0 90 Z" fill="#3a1050" />
      <ellipse cx={30 + Math.min(1, tt / 1.6) * 80} cy={52} rx={16} ry={7} fill="#ffd040" opacity={tt < 1.8 ? 1 : 0} />
      <rect x={110} y={30} width={30} height={34} fill="#2a0a40" />
    </g>);
  }
  return (
    <g>
      <g transform={tr} opacity={mod > 3.5 ? 1 : fl}>{ic}</g>
      <path d={qZ(Z - 0.002, X0, X1, Y0, Y1)} fill="#ffffff" opacity={0.06} />
      <path d={plW([[X0 + 0.05, Y1, Z - 0.002], [X0 + 0.14, Y1, Z - 0.002], [X0 + 0.04, Y0, Z - 0.002], [X0 - 0.05 + 0.04, Y0, Z - 0.002]])} fill="#ffffff" opacity={0.07} />
    </g>
  );
};
export const yanTvRenk = (mod: number) => (mod > 4.5 ? "#dce8ff" : mod < 0.5 ? "#5a7ad8" : mod < 1.5 ? "#ff3040" : mod < 2.5 ? "#4a90ff" : "#c050ff");

/** B10: doğu duvarında giriş: iki sürgülü cam kanat (acik 0..1), dışarıda gece sokağı + sodyum lamba, üstte LED saat */
/** B18 P1 (GENEL): cam kapıda yüz izi (yağlı oval + burun + gözlük camlarının iki halkası) ve nefes buğusu; iz = [opaklık, Y, Z, buğu] */
const camIz = (Xp: number, iz: number[] | undefined, k: string) => {
  if (!iz || iz[0] <= 0.005) return null;
  const [op, Y, Z, bugu = 0] = iz;
  const el = (yc: number, zc: number, ry: number, rz: number) => plW(new Array(18).fill(0).map((_, i) => { const a = (i / 18) * Math.PI * 2; return [Xp, yc + ry * Math.sin(a), zc + rz * Math.cos(a)] as V3w; }));
  return (
    <g key={k}>
      {bugu > 0.01 ? <path d={el(Y - 0.1, Z, 0.11, 0.13)} fill="#eef4f8" opacity={0.32 * bugu} filter="url(#yanBl3)" /> : null}
      <path d={el(Y, Z, 0.12, 0.085)} fill="#f2ecdc" opacity={0.16 * op} filter="url(#yanBl3)" />
      <path d={el(Y, Z, 0.12, 0.085)} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.18 * op} />
      {[-1, 1].map((s2) => <path key={s2} d={el(Y + 0.02, Z + s2 * 0.035, 0.02, 0.022)} fill="none" stroke="#ffffff" strokeWidth={2.2} opacity={0.35 * op} />)}
      <path d={el(Y - 0.03, Z, 0.022, 0.014)} fill="#ffffff" opacity={0.25 * op} />
      <path d={el(Y - 0.075, Z, 0.012, 0.03)} fill="#ffffff" opacity={0.18 * op} />
    </g>
  );
};
const GirisKapi: React.FC<{ acik: number; fl: number; saat: string; gun?: number; tit?: number; iz?: number[]; tg?: number }> = ({ acik, fl, saat, gun = 0, tit = 0, iz, tg = 0 }) => {
  const Z1 = -2.7, Z2 = -1.1, H = 2.2, X = DOGU - 0.005, m = (Z1 + Z2) / 2, w = (Z2 - Z1) / 2;
  const sl = w * 0.96 * Math.min(1, Math.max(0, acik)) + tit * 0.012 * Math.sin(tg * 63);   // B18: çarpmada kanatlar titrer
  const xM = (Zc: number, Y: number, ol: number) => {
    const o = yanP(X - 0.01, Y, Zc), ex = yanP(X - 0.01, Y, Zc - 0.01), ey = yanP(X - 0.01, Y - 0.01, Zc);
    return `matrix(${((ex[0] - o[0]) * 100 * ol).toFixed(4)} ${((ex[1] - o[1]) * 100 * ol).toFixed(4)} ${((ey[0] - o[0]) * 100 * ol).toFixed(4)} ${((ey[1] - o[1]) * 100 * ol).toFixed(4)} ${o[0].toFixed(1)} ${o[1].toFixed(1)})`;
  };
  return (
    <g>
      {/* dışarısı */}
      <path d={plW([[X, 0, Z1], [X, 0, Z2], [X, H, Z2], [X, H, Z1]])} fill="#0e1424" />
      <path d={plW([[X, 0, Z1], [X, 0, Z2], [X, 0.55, Z2], [X, 0.55, Z1]])} fill="#2a2a30" />
      {gun > 0.01 ? <path d={plW([[X, 0.55, Z1], [X, 0.55, Z2], [X, H, Z2], [X, H, Z1]])} fill="#a8cce8" opacity={0.85 * gun} /> : null}
      {gun > 0.01 ? <path d={plW([[X, 0, Z1], [X, 0, Z2], [X, 0.55, Z2], [X, 0.55, Z1]])} fill="#c8b8a0" opacity={0.7 * gun} /> : null}
      <path d={plW([[X, 1.2, m - 0.25], [X, 1.2, m + 0.25], [X, 2.1, m + 0.4], [X, 2.1, m - 0.4]])} fill="#ff9a40" opacity={0.28} />
      <path d={plW([[X, 0, Z1], [X, 0, Z2], [X, 0.06, Z2], [X, 0.06, Z1]])} fill="#ffb060" opacity={0.35} />
      {/* sürgülü kanatlar */}
      {[[Z1 - sl, m - sl], [m + sl, Z2 + sl]].map(([a, b], i) => (
        <g key={i}>
          <path d={plW([[X - 0.02, 0, a], [X - 0.02, 0, b], [X - 0.02, H, b], [X - 0.02, H, a]])} fill="#a8c4d8" opacity={0.22} stroke="#8a9298" strokeWidth={6} />
          <path d={plW([[X - 0.025, 1.0, a + 0.04], [X - 0.025, 1.0, b - 0.04], [X - 0.025, 1.08, b - 0.04], [X - 0.025, 1.08, a + 0.04]])} fill="#eef4f6" opacity={0.8} />
        </g>
      ))}
      <text transform={xM(m + 0.4 + sl, 1.22, 0.0022)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={60} fill="#e8eef2" opacity={0.85}>GİRİŞ</text>
      {camIz(X - 0.03, iz, "izIc")}
      {/* kasa ve üst bant */}
      <path d={plW([[X - 0.03, H, Z1 - 0.1], [X - 0.03, H, Z2 + 0.1], [X - 0.03, H + 0.12, Z2 + 0.1], [X - 0.03, H + 0.12, Z1 - 0.1]])} fill="#9aa2a8" />
      <path d={plW([[X - 0.03, 0, Z1 - 0.1], [X - 0.03, 0, Z1], [X - 0.03, H, Z1], [X - 0.03, H, Z1 - 0.1]])} fill="#9aa2a8" />
      <path d={plW([[X - 0.03, 0, Z2], [X - 0.03, 0, Z2 + 0.1], [X - 0.03, H, Z2 + 0.1], [X - 0.03, H, Z2]])} fill="#9aa2a8" />
      {/* hoş geldiniz paspası */}
      <path d={plW([[X - 0.05, 0.004, Z1 + 0.15], [X - 0.05, 0.004, Z2 - 0.15], [X - 0.95, 0.004, Z2 - 0.15], [X - 0.95, 0.004, Z1 + 0.15]])} fill="#3a3e44" />
      {/* asılı LED saat */}
      <path d={plW([[X - 0.15, H + 0.3, m - 0.38], [X - 0.15, H + 0.3, m + 0.38], [X - 0.15, H + 0.62, m + 0.38], [X - 0.15, H + 0.62, m - 0.38]])} fill="#141416" stroke="#050506" strokeWidth={4} />
      <text transform={xM(m, H + 0.37, 0.0026)} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={100} fill="#ff2a2a">{saat}</text>
      <path d={line([X - 0.15, H + 0.62, m], [X - 0.15, 3, m])} stroke="#4a4e54" strokeWidth={3} />
      {fl < -1 ? null : null}
    </g>
  );
};
/** B10: müşteri alanındaki reyonlar (ön plan katmanı; karakterlerin ÖNÜNDE çizilir). Raflar X boyunca. */
export const Market724YanReyon: React.FC<{ raflar?: number[][] }> = ({ raflar = [[-3.6, -1.4, -2.0], [-3.6, -1.4, -3.4]] }) => {
  const H = 1.6, D = 0.5;
  return (
    <g>
      {raflar.map(([x1, x2, z], k) => {
        const z1 = z - D / 2, z2 = z + D / 2;
        const yuz = (zz: number, tag: string) => (
          <g key={tag}>
            <path d={plW([[x1, 0, zz], [x2, 0, zz], [x2, H, zz], [x1, H, zz]])} fill="#3a3e44" stroke="#22262a" strokeWidth={4} />
            {[0.15, 0.5, 0.85, 1.2].map((y, r) => (
              <g key={r}>
                {new Array(8).fill(0).map((_, i) => {
                  const a = x1 + 0.05 + ((x2 - x1 - 0.1) * i) / 8, b = a + (x2 - x1 - 0.1) / 8 - 0.03;
                  return <path key={i} d={plW([[a, y + 0.02, zz], [b, y + 0.02, zz], [b, y + 0.28, zz], [a, y + 0.28, zz]])} fill={PAKET[(i * 3 + r * 5 + k) % PAKET.length]} opacity={0.92} />;
                })}
                <path d={plW([[x1, y, zz], [x2, y, zz], [x2, y + 0.025, zz], [x1, y + 0.025, zz]])} fill="#c8ccd0" />
              </g>
            ))}
          </g>
        );
        return (
          <g key={k}>
            {yuz(z2, "a")}
            <path d={plW([[x2, 0, z1], [x2, 0, z2], [x2, H, z2], [x2, H, z1]])} fill="#2a2e34" stroke="#22262a" strokeWidth={4} />
            <path d={plW([[x1, H, z1], [x2, H, z1], [x2, H, z2], [x1, H, z2]])} fill="#5a5e66" />
            {yuz(z1, "b")}
          </g>
        );
      })}
    </g>
  );
};
/** B19 (GENEL): depo kapısından taşan hacimsel ışık (huzme 0..1: ışık hüzmeleri + havada süzülen toz zerreleri) ve kapıdaki
 *  figürün zemine uzanan gölgesi (golge [X, Z, boy_m, en_m, opaklık]: ayak noktası; gölge depodaki alçak ışık kaynağından
 *  gerçek izdüşümle düşer, kısa figür bile uzun gölge verir). kaynak [X, Y, Z] (vars. depoda alçak iş lambası). Kapı açıklığıyla (ic) söner. */
const KapiHuzme: React.FC<{ ic: number; huzme: number; golge?: number[]; kaynak?: number[]; tg: number }> = ({ ic, huzme, golge, kaynak, tg }) => {
  const [LX, LY, LZ] = (kaynak && kaynak.length === 3 ? kaynak : [1.47, 1.25, 2.95]) as [number, number, number];
  const yerIz = (X: number, Y: number, Z: number): V3w => {
    const s = LY / Math.max(0.05, LY - Y);
    return [LX + (X - LX) * s, 0.003, LZ + (Z - LZ) * s];
  };
  const isinlar: React.ReactNode[] = [];
  const zerre: React.ReactNode[] = [];
  if (huzme > 0.01) {
    for (let i = 0; i < 7; i++) {
      const px = DX1 + 0.08 + (KANAT - 0.16) * random(`hzx${i}`), py = 0.35 + 1.6 * random(`hzy${i}`);
      const dx = px - LX, dy = py - LY, dz = WZ - LZ, dl = Math.hypot(dx, dy, dz);
      const u: V3w = [dx / dl, dy / dl, dz / dl];
      const L = 2.2 + 1.2 * random(`hzl${i}`), w0 = 0.05 + 0.07 * random(`hzw${i}`), w1 = w0 * 3.2;
      const uc: V3w = [px + u[0] * L, Math.max(0.01, py + u[1] * L), WZ + u[2] * L];
      const tit = 0.75 + 0.25 * Math.sin(tg * (0.7 + 0.4 * i) + i * 1.9);
      isinlar.push(<path key={`h${i}`} d={plW([[px - w0, py, WZ], [px + w0, py, WZ], [uc[0] + w1, uc[1], uc[2]], [uc[0] - w1, uc[1], uc[2]]])} fill={`url(#hzG)`} opacity={0.24 * tit * huzme * ic} />);
    }
    for (let j = 0; j < 46; j++) {
      const a = random(`hzm${j}`), b = random(`hzn${j}`), c = random(`hzo${j}`);
      const X = DX1 - 0.3 + (KANAT + 0.8) * a + 0.05 * Math.sin(tg * 0.6 + j);
      const Y = 0.1 + 2.0 * ((b + tg * (0.015 + 0.02 * c)) % 1);
      const Z = WZ - 0.1 - 2.4 * c + 0.04 * Math.cos(tg * 0.5 + j * 2.1);
      const d = yanD(X, Z, Y);
      if (d < 0.3) continue;
      const [x, y] = yanP(X, Y, Z), r = Math.max(0.8, (F * 0.0035) / d);
      const hz = Math.max(0, 1 - Math.abs(X - (DX1 + KANAT / 2)) / (0.7 + 0.35 * (WZ - Z)));   // hüzme içinde parlak
      zerre.push(<circle key={`z${j}`} cx={x} cy={y} r={r} fill="#fff1d6" opacity={(0.25 + 0.6 * hz) * (0.5 + 0.5 * Math.sin(tg * 2.3 + j * 3.7)) * huzme * ic} />);
    }
  }
  let golgeN: React.ReactNode = null;
  if (golge && golge[4] > 0.01) {
    const [GX, GZ, H, W, op] = golge;
    const yan = (k: number): V3w[] => [[0, 0], [0.5, 0.0], [0.5, 0.45], [0.62, 0.6], [0.22, 0.68], [0.34, 0.78], [0.3, 0.86], [0.04, 1]].map(([w, h]) => yerIz(GX + k * w * W, h * H, GZ));
    const sag = yan(1), sol = yan(-1).reverse();
    golgeN = <path d={plW([...sag, ...sol])} fill="#140c06" opacity={0.6 * op * ic} filter="url(#yanBl)" />;
  }
  const [gx0, gy0] = yanP(DX1 + KANAT / 2, 1.0, WZ), [gx1, gy1] = yanP(DX1 + KANAT / 2, 0.3, WZ - 2.6);
  return (
    <g>
      <defs><linearGradient id="hzG" gradientUnits="userSpaceOnUse" x1={gx0} y1={gy0} x2={gx1} y2={gy1}><stop offset="0" stopColor="#ffe2b0" stopOpacity={1} /><stop offset="1" stopColor="#ffe2b0" stopOpacity={0} /></linearGradient></defs>
      {golgeN}
      <g style={{ mixBlendMode: "screen" }}><g filter="url(#yanBl)">{isinlar}</g>{zerre}</g>
    </g>
  );
};

export const Market724YanBG: React.FC<{ frame: number; acik: number; kol: number; saat: string; fl?: number; levha?: number; kapiAlt?: number[]; tv?: number[]; levhaDy?: number; kanatTit?: number; girisAcik?: number; gun?: number; icKara?: number; flTek?: number[]; girisTit?: number; girisIz?: number[]; tg?: number; huzme?: number; golge?: number[]; huzmeK?: number[] }> = ({ frame, acik, kol, saat, fl = 1, levha = 0, kapiAlt, tv, levhaDy = 0, kanatTit = 0, girisAcik = 0, gun = 0, icKara = 0, flTek, girisTit = 0, girisIz, tg = 0, huzme = 0, golge, huzmeK }) => {
  const [ex, ez] = kenar(acik);
  const a = kanatAci(acik);
  // depo ışığı (aralıkta bile parlak); B13: icKara (0..1) depo içi zifiri karanlık (ampul sönük), kapı kanadı yine görünür
  const acA = Math.abs(acik);
  const ic = Math.min(1, acA * 6) * (1 - Math.max(0, Math.min(1, icKara)));
  const sec = 14 + Math.floor(frame / 30);
  // kanat poligonu
  const kanat = plW([[ex, 0, ez], [DX2, 0, WZ], [DX2, DH, WZ], [ex, DH, ez]]);
  // kol: kanat üstünde, serbest kenardan 0.08 m içeride, Y 1.0; yüzey normali odaya doğru
  const ux = Math.cos(a), uz = -Math.sin(a); // kenardan menteşeye birim
  const nx = -Math.sin(a), nz = -Math.cos(a); // odaya doğru normal
  const kP = (s: number, y: number, n = 0): [number, number, number] => [ex + ux * s + nx * n, y, ez + uz * s + nz * n];
  const r = (kol * 42 * Math.PI) / 180;
  const kolUc = kP(0.08 + 0.135 * Math.cos(r), 1.0 - 0.135 * Math.sin(r), 0.05);
  const kolDip = kP(0.08, 1.0, 0.05);
  const [kdx, kdy] = yanP(...kolDip), [kux, kuy] = yanP(...kolUc);
  const kolKal = 0.024 * F / yanD(kolDip[0], kolDip[2]);
  // levha: dönme (sol vida ekseni) + B9 P2 düşüş: levhaDy (m) kadar kapı yüzeyinden aşağı kayar; yere inince kapıya yaslı kalır
  const levhaCiz = () => {
    const [vx, vy0] = yanP(DX1 + 0.16, DH + 0.38, WZ - 0.02);
    const dyPx = yanP(DX1 + 0.16, DH + 0.38 - levhaDy, WZ - 0.02)[1] - vy0;
    const vy = vy0;
    return (
      <g transform={dyPx ? `translate(0 ${dyPx.toFixed(1)})` : undefined}>
          <g transform={levha ? `rotate(${levha.toFixed(2)} ${vx} ${vy})` : undefined}>
            {levha ? <path d={qZ(WZ - 0.019, DX1 + 0.1, DX2 - 0.1, DH + 0.14, DH + 0.42)} fill="#000" opacity={0.25} transform="translate(5 7)" /> : null}
            <path d={qZ(WZ - 0.02, DX1 + 0.1, DX2 - 0.1, DH + 0.14, DH + 0.42)} fill="#e8e0c0" stroke="#2a2e32" strokeWidth={3} />
            {(() => {
              // B10 P3 düzeltme: çok yakın/eğik bakışta afin yazı matrisi levhadan taşar ("Dn" gibi kopuk harfler) -> yazı levha içinde kalmıyorsa çizme
              const kose = [yanP(DX1 + 0.1, DH + 0.14, WZ - 0.02), yanP(DX2 - 0.1, DH + 0.14, WZ - 0.02), yanP(DX2 - 0.1, DH + 0.42, WZ - 0.02), yanP(DX1 + 0.1, DH + 0.42, WZ - 0.02)];
              const xs = kose.map((k) => k[0]), ys = kose.map((k) => k[1]);
              const gen = Math.max(...xs) - Math.min(...xs);
              const [ax, ay] = yanP((DX1 + DX2) / 2, DH + 0.27, WZ - 0.02);
              const ic = ax > Math.min(...xs) + gen * 0.3 && ax < Math.max(...xs) - gen * 0.3 && ay > Math.min(...ys) && ay < Math.max(...ys);
              if (!ic || yanD((DX1 + DX2) / 2, WZ, DH + 0.27) < 1.2) return null;
              return (
                <>
                  <text transform={zMatris(WZ - 0.021, (DX1 + DX2) / 2, DH + 0.27, 0.002)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={56} fill="#1a1a1a">DEPO</text>
                  <text transform={zMatris(WZ - 0.021, (DX1 + DX2) / 2, DH + 0.17, 0.002)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={40} fill="#1a1a1a">PERSONEL</text>
                </>
              );
            })()}
            <circle cx={vx} cy={vy} r={4} fill="#8a9098" stroke="#2a2e32" strokeWidth={1.5} />
            {!levha ? (() => { const [wx, wy] = yanP(DX2 - 0.16, DH + 0.38, WZ - 0.02); return <circle cx={wx} cy={wy} r={4} fill="#8a9098" stroke="#2a2e32" strokeWidth={1.5} />; })() : null}
          </g>
      </g>
    );
  };
  // B19: dışa açılan (acik < 0) kanat zeminden SONRA çizilir (zemin kanadın altını örtmesin)
  const kanatJSX = (
    <>
      {/* B9 P2: kanat titremesi (kapı ardından konuşma vurguları; px) */}
      <g transform={kanatTit ? `translate(${kanatTit.toFixed(2)} ${(kanatTit * 0.3).toFixed(2)})` : undefined}>
      <path d={kanat} fill="#4c5258" stroke="#22262a" strokeWidth={4} />
      <path d={plW([[ex + ux * 0.04, 0.05, ez + uz * 0.04], [DX2 - 0.03, 0.05, WZ], [DX2 - 0.03, 0.3, WZ], [ex + ux * 0.04, 0.3, ez + uz * 0.04]])} fill="#8a9098" opacity={0.7} />
      {a < 0.9 ? <path d={plW([[ex + ux * 0.25, 1.45, ez + uz * 0.25], [ex + ux * 0.62, 1.45, ez + uz * 0.62], [ex + ux * 0.62, 1.62, ez + uz * 0.62], [ex + ux * 0.25, 1.62, ez + uz * 0.25]])} fill="#e8e0c0" stroke="#2a2e32" strokeWidth={2} opacity={1 - a} /> : null}
      {a < 0.6 ? <text transform={zMatris(WZ, ex + 0.435, 1.515, 0.0015)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={46} fill="#a01818" opacity={1 - a / 0.6}>GİRİLMEZ</text> : null}
      {/* kanadın kenarındaki ışık çizgisi (aralanınca) */}
      {acik > 0.004 && acik < 0.5 ? (
        <g opacity={Math.min(1, acA * 40)}>
          <path d={line([DX1 + 0.005, 0.01, WZ], [DX1 + 0.005, DH - 0.01, WZ])} stroke="#ffb850" strokeWidth={40} opacity={0.75} filter="url(#yanBl)" />
          <path d={plW([[DX1, 0.004, WZ], [DX1 + 0.08, 0.004, WZ], [DX1 + 0.25, 0.004, WZ - 1.2], [DX1 - 0.12, 0.004, WZ - 1.2]])} fill="#ffd890" opacity={0.6} filter="url(#yanBl)" />
          <path d={plW([[DX1, 0.01, WZ], [ex, 0.01, ez], [ex, DH - 0.01, ez], [DX1, DH - 0.01, WZ]])} fill="#fff4d0" />
          <path d={line([DX1 + 0.004, 0.01, WZ], [DX1 + 0.004, DH - 0.01, WZ])} stroke="#fffbe8" strokeWidth={4} />
        </g>
      ) : null}
      {/* kol ve kilit aynası */}
      <path d={plW([[...kP(0.055, 0.88, 0.005)], [...kP(0.105, 0.88, 0.005)], [...kP(0.105, 1.1, 0.005)], [...kP(0.055, 1.1, 0.005)]])} fill="#9aa0a6" stroke="#22262a" strokeWidth={2.5} />
      <circle cx={yanP(...kP(0.08, 0.93, 0.006))[0]} cy={yanP(...kP(0.08, 0.93, 0.006))[1]} r={kolKal * 0.28} fill="#1a1c1e" />
      <path d={`M ${kdx} ${kdy} L ${kux} ${kuy}`} stroke="#22262a" strokeWidth={kolKal + 4} strokeLinecap="round" />
      <path d={`M ${kdx} ${kdy} L ${kux} ${kuy}`} stroke="#d4d8dc" strokeWidth={kolKal} strokeLinecap="round" />
      <path d={`M ${kdx} ${kdy - kolKal * 0.2} L ${kux} ${kuy - kolKal * 0.2}`} stroke="#ffffff" strokeWidth={kolKal * 0.3} strokeLinecap="round" opacity={0.85} />
      <circle cx={kdx} cy={kdy} r={kolKal * 0.75} fill="#c8ccd0" stroke="#22262a" strokeWidth={2.5} />
      </g>
    </>
  );
  return (
    <g>
      <defs>
        <linearGradient id="yanDuvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dde1e2" /><stop offset="1" stopColor="#c6cbcd" /></linearGradient>
        <linearGradient id="yanZemin" gradientUnits="userSpaceOnUse" x1="0" y1="1250" x2="0" y2="2300"><stop offset="0" stopColor="#d2d6d3" /><stop offset="0.45" stopColor="#c2c7c4" /><stop offset="1" stopColor="#8e9492" /></linearGradient>
        <linearGradient id="yanTavan" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="560"><stop offset="0" stopColor="#a8aeb4" /><stop offset="1" stopColor="#dfe3e4" /></linearGradient>
        <linearGradient id="yanDepo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2c8" /><stop offset="0.45" stopColor="#ffd590" /><stop offset="1" stopColor="#c88a48" /></linearGradient>
        <radialGradient id="yanSpill" gradientUnits="userSpaceOnUse" cx={yanP((DX1 + DX2) / 2, 0, WZ)[0]} cy={yanP((DX1 + DX2) / 2, 0, WZ)[1]} r={620}><stop offset="0" stopColor="#ffe0a0" stopOpacity={0.85} /><stop offset="1" stopColor="#ffe0a0" stopOpacity={0} /></radialGradient>
        <filter id="yanBl" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1680" height="2520"><feGaussianBlur stdDeviation="10" /></filter>
        <filter id="yanBl3" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1680" height="2520"><feGaussianBlur stdDeviation="3" /></filter>
        <clipPath id="yanMon"><path d={qZ(WZ - 0.12, -1.45, -0.8, 2.08, 2.46)} /></clipPath>
      </defs>
      {/* zemin ve tavan zemini (tuvalin tamamı) */}
      <rect x={-600} y={-400} width={2280} height={2720} fill="#d9dcdc" />
      {/* tavan */}
      <path d={plW([[-4, 3, WZ], [DOGU, 3, WZ], [DOGU, 3, GUNEY], [-4, 3, GUNEY]])} fill="url(#yanTavan)" />
      {[-3, -2, -1, 0, 1, 2, 3, 4].map((X) => <path key={`tx${X}`} d={line([X, 3, WZ], [X, 3, GUNEY])} stroke="#b8bec2" strokeWidth={2} />)}
      {[1.2, 0.2, -0.8, -1.8, -2.8, -3.8].map((Z) => <path key={`tz${Z}`} d={line([-4, 3, Z], [DOGU, 3, Z])} stroke="#b8bec2" strokeWidth={2} />)}
      {/* floresanlar (anahtar ışık, üstten) */}
      {/* B18 P1 (genel): kameranın tam üstünde/arkasında kalan armatür çizilmez (yakın düzlemde izdüşüm patlar, dev beyaz şerit olur) */}
      {[[-0.6, 0.3], [-0.6, -1.5], [1.5, 0.3], [-1.6, -3.4], [3.0, -1.5], [3.0, -3.4]].map(([X, Z], i) => Math.min(yanD(X, Z, 2.99), yanD(X, Z + 1.1, 2.99)) < 0.45 ? null : (
        <g key={`fl${i}`}>
          <path d={qY(2.99, X - 0.16, X + 0.16, Z, Z + 1.1)} fill="#f4f6f6" stroke="#9aa2a6" strokeWidth={3} />
          <path d={qY(2.98, X - 0.09, X + 0.09, Z + 0.05, Z + 1.05)} fill="#ffffff" opacity={fl * (flTek?.[i] ?? 1)} />
          <path d={qY(2.98, X - 0.35, X + 0.35, Z - 0.15, Z + 1.25)} fill="#ffffff" opacity={0.3 * fl * (flTek?.[i] ?? 1)} filter="url(#yanBl)" />
        </g>
      ))}
      {/* arka duvar */}
      <path d={plW([[-4, 0, WZ], [DOGU, 0, WZ], [DOGU, 3, WZ], [-4, 3, WZ]])} fill="url(#yanDuvar)" />
      <path d={line([-4, 3, WZ], [DOGU, 3, WZ])} stroke="#b8bec2" strokeWidth={4} />
      {/* sağ duvar (doğu; köşe kadraj dışında kalır) */}
      {CAM.x > DOGU ? null : <path d={plW([[DOGU, 0, WZ], [DOGU, 0, GUNEY], [DOGU, 3, GUNEY], [DOGU, 3, WZ]])} fill="#c4c9cc" />}
      {/* B10: batı duvarı ve güney vitrin duvarı (ters açılar için) */}
      <path d={plW([[-4, 0, WZ], [-4, 0, GUNEY], [-4, 3, GUNEY], [-4, 3, WZ]])} fill="#c8cdd0" />
      <path d={plW([[-4, 0, GUNEY], [DOGU, 0, GUNEY], [DOGU, 3, GUNEY], [-4, 3, GUNEY]])} fill="#c4c9cc" />
      <path d={plW([[-3.6, 0.45, GUNEY + 0.01], [3.4, 0.45, GUNEY + 0.01], [3.4, 2.6, GUNEY + 0.01], [-3.6, 2.6, GUNEY + 0.01]])} fill="#101624" />
      {[-2.2, -0.8, 0.6, 2.0].map((X) => <path key={`vc${X}`} d={plW([[X - 0.03, 0.45, GUNEY + 0.02], [X + 0.03, 0.45, GUNEY + 0.02], [X + 0.03, 2.6, GUNEY + 0.02], [X - 0.03, 2.6, GUNEY + 0.02]])} fill="#9aa2a8" />)}
      <path d={plW([[-1.0, 0.45, GUNEY + 0.015], [1.6, 0.45, GUNEY + 0.015], [1.6, 2.6, GUNEY + 0.015], [-1.0, 2.6, GUNEY + 0.015]])} fill="#e88a3a" opacity={0.12} />
      {gun > 0.01 ? <path d={plW([[-3.6, 0.45, GUNEY + 0.016], [3.4, 0.45, GUNEY + 0.016], [3.4, 2.6, GUNEY + 0.016], [-3.6, 2.6, GUNEY + 0.016]])} fill="#a8cce8" opacity={0.85 * gun} /> : null}
      {gun > 0.01 ? <path d={plW([[-3.6, 0.45, GUNEY + 0.017], [3.4, 0.45, GUNEY + 0.017], [3.4, 1.4, GUNEY + 0.017], [-3.6, 1.4, GUNEY + 0.017]])} fill="#ffc88a" opacity={0.5 * gun} /> : null}
      {/* B10: GİRİŞ (doğu duvarı, sürgülü cam kapı; dışarıda sodyum sokak ışığı) */}
      {CAM.x > DOGU ? null : <GirisKapi acik={girisAcik} fl={fl} saat={saat} gun={gun} tit={girisTit} iz={girisIz} tg={tg} />}
      {/* süpürgelik */}
      <path d={qZ(WZ - 0.005, -4, DX1 - 0.07, 0, 0.1)} fill="#9aa2a8" />
      <path d={qZ(WZ - 0.005, DX2 + 0.07, DOGU, 0, 0.1)} fill="#9aa2a8" />
      {/* sol: vitrin köşesi (gece) */}
      <path d={qZ(WZ - 0.01, -4, -3.0, 0.3, 2.5)} fill="#141a26" />
      <path d={qZ(WZ - 0.012, -3.05, -2.97, 0, 2.6)} fill="#9aa2a8" />
      {/* güvenlik monitörü (asılı, dört bölme) */}
      <path d={line([-1.12, 3, WZ - 0.12], [-1.12, 2.46, WZ - 0.12])} stroke="#4a4e54" strokeWidth={6} />
      <path d={qZ(WZ - 0.12, -1.5, -0.75, 2.04, 2.5)} fill="#16181c" stroke="#0a0b0d" strokeWidth={4} />
      <g clipPath="url(#yanMon)">
        <path d={qZ(WZ - 0.12, -1.45, -0.8, 2.08, 2.46)} fill="#2a302c" />
        <path d={qZ(WZ - 0.121, -1.45, -1.13, 2.28, 2.46)} fill="#5a625c" />
        <path d={qZ(WZ - 0.121, -1.12, -0.8, 2.28, 2.46)} fill="#4e5650" />
        <path d={qZ(WZ - 0.121, -1.45, -1.13, 2.08, 2.27)} fill="#555d57" />
        {/* K4 DEPO bölmesi: kapı açıkken ışık */}
        <path d={qZ(WZ - 0.121, -1.12, -0.8, 2.08, 2.27)} fill={ic > 0.1 ? "#c8c8a0" : "#1a1e1c"} />
        {new Array(8).fill(0).map((_, i) => <path key={i} d={line([-1.45, 2.08 + i * 0.05, WZ - 0.122], [-0.8, 2.08 + i * 0.05, WZ - 0.122])} stroke="#000" strokeWidth={2} opacity={0.2} />)}
        <path d={qZ(WZ - 0.122, -1.45, -0.8, 2.08, 2.46)} fill="#c8ffd8" opacity={0.08} />
        <text transform={zMatris(WZ - 0.123, -0.83, 2.1, 0.0018)} textAnchor="end" fontFamily="'Courier New', monospace" fontSize={22} fontWeight={700} fill="#e8ffe8">{saat}:{String(sec % 60).padStart(2, "0")}</text>
      </g>
      {/* sigara dolabı (koyu; Ece'nin arkası) */}
      <path d={qZ(WZ - 0.04, -2.6, -0.15, 0.95, 2.0)} fill="#1e2228" stroke="#0c0e12" strokeWidth={6} />
      {new Array(5).fill(0).map((_, r) => new Array(13).fill(0).map((__, c) => {
        const x1 = -2.52 + c * 0.183, y1 = 1.02 + r * 0.2;
        return (
          <g key={`p${r}${c}`}>
            <path d={qZ(WZ - 0.045, x1, x1 + 0.14, y1, y1 + 0.15)} fill={PAKET[(r * 7 + c * 3) % PAKET.length]} opacity={0.82} />
            <path d={qZ(WZ - 0.046, x1, x1 + 0.14, y1 + 0.11, y1 + 0.15)} fill="#ffffff" opacity={0.25} />
          </g>
        );
      }))}
      {[1.0, 1.2, 1.4, 1.6, 1.8].map((Y) => <path key={`r${Y}`} d={line([-2.58, Y, WZ - 0.045], [-0.17, Y, WZ - 0.045])} stroke="#4a5058" strokeWidth={4} />)}
      <path d={qZ(WZ - 0.047, -2.6, -0.15, 0.95, 2.0)} fill="#bcd4e4" opacity={0.1} />
      {/* 18 yaş uyarısı (dolabın altı) */}
      <path d={qZ(WZ - 0.03, -2.2, -0.6, 0.78, 0.9)} fill="#f8f4e8" stroke="#2a2e32" strokeWidth={2} />
      <text transform={zMatris(WZ - 0.031, -1.4, 0.81, 0.0021)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={40} fill="#a01818">18 YAŞ ALTINA SİGARA SATILMAZ</text>
      {/* kazı kazan standı + takvim (dolapla Sabri arasında) */}
      <path d={qZ(WZ - 0.03, -0.02, 0.38, 1.45, 2.05)} fill="#f2c830" stroke="#6a5010" strokeWidth={4} />
      {[0, 1, 2].map((i) => <path key={`kk${i}`} d={qZ(WZ - 0.031, 0.02, 0.34, 1.88 - i * 0.18, 2.01 - i * 0.18)} fill={["#e84a3a", "#3a8ad8", "#3ab86a"][i]} />)}
      <path d={qZ(WZ - 0.02, 0.03, 0.38, 0.95, 1.36)} fill="#f8f8f4" stroke="#5a5a56" strokeWidth={2} />
      <path d={qZ(WZ - 0.021, 0.03, 0.38, 1.27, 1.36)} fill="#c02020" />
      <text transform={zMatris(WZ - 0.022, 0.205, 1.295, 0.0016)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={34} fill="#ffffff">KASIM</text>
      <text transform={zMatris(WZ - 0.022, 0.205, 1.03, 0.0016)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={110} fill="#2a2a2a">19</text>
      {/* B9 P2: duvar televizyonu (kol üstünde, duvardan 10 cm): gövde, ekran, ışığı duvara vurur */}
      {tv ? (() => {
        const { X0, X1, Y0, Y1, Z } = YAN_TV;
        const [cx, cy] = yanP((X0 + X1) / 2, (Y0 + Y1) / 2, WZ - 0.005);
        const fl2 = 0.8 + 0.2 * Math.sin(frame * 1.3) * Math.sin(frame * 0.27) + (tv[0] > 0.5 && tv[0] < 1.5 ? 0.25 * Math.max(0, Math.sin(frame * 0.9)) : 0);
        return (
          <g>
            <path d={qZ(WZ - 0.005, 0.27, 0.45, 2.3, 2.5)} fill="#3a3e44" stroke="#1a1c20" strokeWidth={2} />
            <path d={qZ(WZ - 0.004, X0 - 0.02, X1 + 0.02, Y0 - 0.03, Y1 + 0.02)} fill="#000" opacity={0.22} filter="url(#yanBl3)" transform="translate(6 10)" />
            {tv[0] > 3.5 && tv[0] < 4.5 ? null : <g style={{ mixBlendMode: "screen" }}><circle cx={cx} cy={cy} r={260} fill={yanTvRenk(tv[0])} opacity={0.2 * fl2} filter="url(#yanBl)" /></g>}
            <path d={qZ(Z, X0 - 0.022, X1 + 0.022, Y0 - 0.022, Y1 + 0.022)} fill="#141518" stroke="#050506" strokeWidth={3} />
            <path d={qZ(Z - 0.0005, X0 - 0.022, X1 + 0.022, Y0 - 0.022, Y0 - 0.012)} fill="#2a2c30" />
            <circle cx={yanP(X1 + 0.008, Y0 - 0.016, Z - 0.001)[0]} cy={yanP(X1 + 0.008, Y0 - 0.016, Z - 0.001)[1]} r={2} fill={tv[0] > 3.5 && tv[0] < 4.5 ? "#ff7a20" : "#ff3030"} />
            <TvMini mod={tv[0]} tt={tv[1]} frame={frame} yak={tv[2]} />
          </g>
        );
      })() : null}
      {/* yangın tüpü (kapının sağı) */}
      <path d={qZ(WZ - 0.06, 2.12, 2.26, 0.55, 1.12)} fill="#c8281e" stroke="#4a0e0a" strokeWidth={3} />
      <path d={qZ(WZ - 0.061, 2.14, 2.2, 1.12, 1.2)} fill="#2a2a2a" />
      <path d={qZ(WZ - 0.062, 2.13, 2.17, 0.62, 1.05)} fill="#ffffff" opacity={0.25} />
      {/* ===== DEPO KAPISI ===== */}
      {/* kasa (metal pervaz) */}
      <path d={qZ(WZ - 0.01, DX1 - 0.07, DX2 + 0.07, 0, DH + 0.07)} fill="#5a6066" stroke="#2a2e32" strokeWidth={4} />
      {/* boşluk: depo içi (sıcak çıplak ampul, raflar) */}
      <path d={qZ(WZ, DX1, DX2, 0, DH)} fill="#0a0b0d" />
      {ic > 0.001 ? (
        <g opacity={ic}>
          <path d={qZ(WZ, DX1, DX2, 0, DH)} fill="url(#yanDepo)" />
          {/* içerideki raf siluetleri (sol iç duvar) ve koliler */}
          {[0.3, 0.75, 1.2, 1.65].map((Y, i) => <path key={`dr${i}`} d={plW([[DX1, Y, WZ + 0.02], [DX1 + 0.35, Y, WZ + 0.02], [DX1 + 0.35, Y + 0.05, WZ + 0.02], [DX1, Y + 0.05, WZ + 0.02]])} fill="#7a5028" opacity={0.75} />)}
          {[[0.36, 0.3], [0.8, 0.22], [1.25, 0.28], [1.7, 0.2]].map(([Y, w], i) => <path key={`dk${i}`} d={qZ(WZ + 0.02, DX1 + 0.02, DX1 + 0.02 + w, Y, Y + 0.3)} fill="#b8844a" stroke="#6a4620" strokeWidth={2} opacity={0.85} />)}
          {/* tavandan sarkan çıplak ampul */}
          <path d={line([DX1 + 0.55, DH, WZ + 0.02], [DX1 + 0.55, 1.88, WZ + 0.02])} stroke="#4a3a2a" strokeWidth={3} />
          <circle cx={yanP(DX1 + 0.55, 1.85, WZ + 0.02)[0]} cy={yanP(DX1 + 0.55, 1.85, WZ + 0.02)[1]} r={9} fill="#ffffff" />
          <circle cx={yanP(DX1 + 0.55, 1.85, WZ + 0.02)[0]} cy={yanP(DX1 + 0.55, 1.85, WZ + 0.02)[1]} r={40} fill="#fff4d0" opacity={0.55} filter="url(#yanBl)" />
        </g>
      ) : null}
      {/* kanat (menteşe sağda, depoya doğru açılır): ön yüz gri metal, tekme sacı, levha */}
      {acik >= 0 ? kanatJSX : null}
      {/* DEPO · PERSONEL levhası (B9: kapı çarpınca sağ vidası düşer, sol vidada sallanır: levha = açı°) */}
      {levhaDy < 1.6 ? levhaCiz() : null}
      {/* B9: kapının altındaki aralıktan depo ışığı sızar; [ışık 0..1, gölge merkezi (0..1 kapı boyunca, <0 yok), gölge genişliği] */}
      {kapiAlt && kapiAlt[0] > 0.01 && acA < 0.02 ? (() => {
        const [isik] = kapiAlt;
        const cizgi = (a: number, b: number, renk: string, op: number, k: string) => (
          <path key={k} d={plW([[DX1 + 0.04 + (DX2 - DX1 - 0.08) * a, 0.004, WZ - 0.005], [DX1 + 0.04 + (DX2 - DX1 - 0.08) * b, 0.004, WZ - 0.005], [DX1 + 0.04 + (DX2 - DX1 - 0.08) * b, 0.045, WZ - 0.005], [DX1 + 0.04 + (DX2 - DX1 - 0.08) * a, 0.045, WZ - 0.005]])} fill={renk} opacity={op} />
        );
        const yansi = <path key="y" d={plW([[DX1 + 0.02, 0.001, WZ - 0.01], [DX2 - 0.02, 0.001, WZ - 0.01], [DX2 + 0.16, 0.001, WZ - 0.6], [DX1 - 0.16, 0.001, WZ - 0.6]])} fill="url(#kapiAltIsik)" opacity={isik} />;
        const [g0x, g0y] = yanP((DX1 + DX2) / 2, 0.01, WZ);
        return (
          <g>
            <defs>
              <linearGradient id="kapiAltIsik" gradientUnits="userSpaceOnUse" x1={g0x} y1={g0y} x2={g0x} y2={g0y + 70}><stop offset="0" stopColor="#ffb860" stopOpacity={0.55} /><stop offset="1" stopColor="#ffb860" stopOpacity={0} /></linearGradient>
              <filter id="kapiAltBlur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5" /></filter>
            </defs>
            <g style={{ mixBlendMode: "screen" }}>{yansi}<g filter="url(#kapiAltBlur)">{cizgi(0, 1, "#ffb050", 0.9 * isik, "gl")}</g></g>
            {cizgi(0, 1, "#ffd890", 0.95 * isik, "s")}
            {kapiAltGolge(kapiAlt).map(([a, b, o], i) => (b > a ? cizgi(a, b, "#0a0604", 0.95 * o, `g${i}`) : null))}
          </g>
        );
      })() : null}
      {levhaDy >= 1.6 ? levhaCiz() : null}
      {/* zemin + karolar */}
      <path d={plW([[-4, 0, WZ], [DOGU, 0, WZ], [DOGU, 0, GUNEY], [-4, 0, GUNEY]])} fill="url(#yanZemin)" />
      {[-3.6, -3, -2.4, -1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2, 4.8].map((X) => <path key={`zx${X}`} d={line([X, 0, WZ], [X, 0, GUNEY])} stroke="#b0b5b2" strokeWidth={2.5} />)}
      {[1.3, 0.7, 0.1, -0.5, -1.1, -1.7, -2.3, -2.9, -3.5, -4.1].map((Z) => <path key={`zz${Z}`} d={line([-4, 0, Z], [DOGU, 0, Z])} stroke="#b0b5b2" strokeWidth={2.5} />)}
      {/* zeminde floresan yansıması */}
      {[[-0.6, 0.3], [-0.6, -1.5], [1.5, 0.3]].map(([X, Z], i) => Math.min(yanD(X, Z, 0), yanD(X, Z + 1.1, 0)) < 0.45 ? null : <path key={`zy${i}`} d={qY(0.001, X - 0.12, X + 0.12, Z, Z + 1.1)} fill="#ffffff" opacity={0.22 * fl} filter="url(#yanBl)" />)}
      {/* kapıdan zemine düşen sıcak ışık (aralıkta ince kama, açıkta geniş) */}
      {ic > 0.001 ? (
        <g style={{ mixBlendMode: "screen" }}>
          <path d={plW([[DX1, 0, WZ], [DX1 + (DX2 - DX1) * Math.min(1, acA * 1.05), 0, WZ], [DX1 + 0.2 + 0.95 * Math.min(1, acA * 1.05), 0, WZ - 2.4], [DX1 - 0.35, 0, WZ - 2.4]])} fill="#ffd890" opacity={0.55 * ic} filter="url(#yanBl)" />
          <rect x={-600} y={-400} width={2280} height={2720} fill="url(#yanSpill)" opacity={0.35 * Math.min(1, acA * 1.2)} />
        </g>
      ) : null}
      {ic > 0.001 && (huzme > 0.01 || (golge && golge[4] > 0.01)) ? <KapiHuzme ic={ic} huzme={huzme} golge={golge} kaynak={huzmeK} tg={tg} /> : null}
      {acik < 0 ? kanatJSX : null}
      <Market724YanDetay frame={frame} fl={fl} gun={gun} />
    </g>
  );
};


/* ------------------------------------------------------------------ B10: market detayları (eski bölümlerdeki dolu market; kullanıcı: "çevre doluydu, bomboş beyaz olmuş") */
/** kutu: yalnız kameraya bakan yüzler çizilir (arka yüz ayıklama) */
const Kutu: React.FC<{ x1: number; x2: number; y1: number; y2: number; z1: number; z2: number; on: string; yan: string; ust: string; cz?: string }> = ({ x1, x2, y1, y2, z1, z2, on, yan, ust, cz = "#22262a" }) => (
  <g>
    {CAM.z < z1 ? <path d={qZ(z1, x1, x2, y1, y2)} fill={on} stroke={cz} strokeWidth={3} strokeLinejoin="round" /> : null}
    {CAM.z > z2 ? <path d={qZ(z2, x1, x2, y1, y2)} fill={on} stroke={cz} strokeWidth={3} strokeLinejoin="round" /> : null}
    {CAM.x < x1 ? <path d={qX(x1, z1, z2, y1, y2)} fill={yan} stroke={cz} strokeWidth={3} strokeLinejoin="round" /> : null}
    {CAM.x > x2 ? <path d={qX(x2, z1, z2, y1, y2)} fill={yan} stroke={cz} strokeWidth={3} strokeLinejoin="round" /> : null}
    {CAM.y > y2 ? <path d={qY(y2, x1, x2, z1, z2)} fill={ust} stroke={cz} strokeWidth={3} strokeLinejoin="round" /> : null}
  </g>
);
/** X sabit düzlemde yazı (doğu duvarı/cam) */
const xMatris = (X: number, Zc: number, Y: number, ol: number) => {
  const o = yanP(X, Y, Zc), ex = yanP(X, Y, Zc - 0.01), ey = yanP(X, Y - 0.01, Zc);
  return `matrix(${((ex[0] - o[0]) * 100 * ol).toFixed(4)} ${((ex[1] - o[1]) * 100 * ol).toFixed(4)} ${((ey[0] - o[0]) * 100 * ol).toFixed(4)} ${((ey[1] - o[1]) * 100 * ol).toFixed(4)} ${o[0].toFixed(1)} ${o[1].toFixed(1)})`;
};
const SISE = ["#3aa0e0", "#e83a3a", "#f2a020", "#2fb05a", "#f4f0e0", "#7a3ad0", "#e8d040", "#1a1a1a"];
/** yazı yalnız güvenli açıdan: merkez kameradan >1,6 m ve ekran içinde (yakın/eğik açıda afin yaklaşım taşar) */
const yaziOk = (X: number, Y: number, Z: number) => {
  const d = kamU(X, Y, Z)[2];
  if (d < 1.6) return false;
  const [x, y] = yanP(X, Y, Z);
  return x > -150 && x < 1230 && y > -150 && y < 2070;
};
export const Market724YanDetay: React.FC<{ frame: number; fl?: number; gun?: number }> = ({ frame, fl = 1, gun = 0 }) => {
  const X = DOGU - 0.006;
  // yağmur çizgileri (cam ardında, aşağı kayar)
  const yagmur = (Z1: number, Z2: number, Xw: number, anahtar: string) =>
    new Array(26).fill(0).map((_, i) => {
      const z = Z1 + ((i * 0.618) % 1) * (Z2 - Z1);
      const y = 2.5 - (((frame * 0.11 + i * 0.37) % 2.4));
      return <path key={`${anahtar}${i}`} d={line([Xw, y, z], [Xw, y - 0.22, z + 0.03])} stroke="#9ab4d0" strokeWidth={2} opacity={0.35} />;
    });
  const panel = (Z1: number, Z2: number, k: string) => (
    <g key={k}>
      <path d={plW([[X, 0.4, Z1], [X, 0.4, Z2], [X, 2.5, Z2], [X, 2.5, Z1]])} fill="#0e1628" />
      <path d={plW([[X, 0.4, Z1], [X, 0.4, Z2], [X, 1.0, Z2], [X, 1.0, Z1]])} fill="#ff9a40" opacity={0.16} />
      {gun > 0.01 ? <path d={plW([[X, 0.4, Z1], [X, 0.4, Z2], [X, 2.5, Z2], [X, 2.5, Z1]])} fill="#a8cce8" opacity={0.85 * gun} /> : null}
      {gun > 0.01 ? <path d={plW([[X, 0.4, Z1], [X, 0.4, Z2], [X, 1.3, Z2], [X, 1.3, Z1]])} fill="#ffc88a" opacity={0.55 * gun} /> : null}
      {yagmur(Z1 + 0.05, Z2 - 0.05, X, k)}
      <path d={plW([[X - 0.01, 0.4, Z1], [X - 0.01, 0.4, Z2], [X - 0.01, 2.5, Z2], [X - 0.01, 2.5, Z1]])} fill="#a8c4d8" opacity={0.12} stroke="#8a9298" strokeWidth={6} />
    </g>
  );
  const vitrin = CAM.x < DOGU - 0.1;
  return (
    <g>
      {/* ===== doğu duvarı: kapının iki yanında cam vitrin (yağmurlu gece sokağı), afişler, neon ===== */}
      {vitrin ? (
        <g>
          {panel(-4.5, -2.85, "pa")}
          {panel(-0.95, 1.75, "pb")}
          {/* afişler */}
          <path d={plW([[X - 0.015, 1.25, -4.2], [X - 0.015, 1.25, -3.5], [X - 0.015, 2.05, -3.5], [X - 0.015, 2.05, -4.2]])} fill="#e8302a" />
          {yaziOk(X - 0.02, 1.55, -3.85) ? <text transform={xMatris(X - 0.02, -3.85, 1.55, 0.0024)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={120} fill="#fff6d0">%50</text> : null}
          {yaziOk(X - 0.02, 1.36, -3.85) ? <text transform={xMatris(X - 0.02, -3.85, 1.36, 0.0024)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={40} fill="#fff6d0">İNDİRİM</text> : null}
          <path d={plW([[X - 0.015, 1.3, 0.9], [X - 0.015, 1.3, 1.6], [X - 0.015, 2.0, 1.6], [X - 0.015, 2.0, 0.9]])} fill="#f2c21a" />
          {yaziOk(X - 0.02, 1.62, 1.25) ? <text transform={xMatris(X - 0.02, 1.25, 1.62, 0.0022)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={54} fill="#1a1a1a">2 AL</text> : null}
          {yaziOk(X - 0.02, 1.45, 1.25) ? <text transform={xMatris(X - 0.02, 1.25, 1.45, 0.0022)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={54} fill="#c81e1e">1 ÖDE</text> : null}
          {/* 7/24 AÇIK neon (kırmızı, hafif titrer) */}
          {yaziOk(X - 0.02, 2.18, -0.25) ? <text transform={xMatris(X - 0.02, -0.25, 2.18, 0.0028)} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={80} fill="#ff3a4a" opacity={0.75 + 0.25 * Math.sin(frame * 0.7) * Math.sin(frame * 0.13)} style={{ filter: "drop-shadow(0 0 6px #ff3a4a)" }}>7/24 AÇIK</text> : null}
          {/* sepet yığını (kapının sağı) */}
          {[0, 1, 2, 3].map((i) => <Kutu key={`sp${i}`} x1={4.92} x2={5.32} y1={i * 0.1} y2={i * 0.1 + 0.2} z1={-0.92} z2={-0.55} on="#d83a2a" yan="#b02a1e" ust="#e85a3a" />)}
          {/* sakız/gazete standı (kapının solu) */}
          <Kutu x1={4.78} x2={5.25} y1={0} y2={1.45} z1={-3.75} z2={-3.15} on="#3a3e44" yan="#2a2e34" ust="#5a5e66" />
          {[0.25, 0.55, 0.85, 1.15].map((y, r) => new Array(5).fill(0).map((_, i) => {
            const z = -3.72 + i * 0.112;
            return CAM.x < 4.78 ? <path key={`ss${r}${i}`} d={qX(4.775, z, z + 0.09, y, y + 0.2)} fill={PAKET[(i * 3 + r * 5) % PAKET.length]} /> : null;
          }))}
        </g>
      ) : null}
      {/* ===== arka duvar: soğuk içecek dolapları (ışıklı cam kapılar) ===== */}
      {CAM.z < WZ - 0.6 ? (
        <g>
          <path d={qZ(WZ - 0.6, 2.4, 5.3, 0, 2.1)} fill="#2a2e34" stroke="#1a1c20" strokeWidth={4} />
          {[0, 1, 2, 3].map((k) => {
            const a = 2.45 + k * 0.712, b = a + 0.66;
            return (
              <g key={`dl${k}`}>
                <path d={qZ(WZ - 0.61, a, b, 0.12, 1.95)} fill="#dff2ff" opacity={0.85 * fl + 0.1} />
                {[0.22, 0.6, 0.98, 1.36, 1.72].map((y, r) => (
                  <g key={r}>
                    <path d={qZ(WZ - 0.612, a + 0.02, b - 0.02, y - 0.015, y)} fill="#9aa4ac" />
                    {new Array(7).fill(0).map((_, i) => {
                      const x = a + 0.04 + i * 0.087;
                      return <path key={i} d={qZ(WZ - 0.613, x, x + 0.06, y, y + (r % 2 ? 0.24 : 0.2))} fill={SISE[(i + r * 3 + k * 2) % SISE.length]} />;
                    })}
                  </g>
                ))}
                <path d={qZ(WZ - 0.615, a, b, 0.12, 1.95)} fill="#ffffff" opacity={0.12} stroke="#8a9298" strokeWidth={5} />
                <path d={line([b - 0.06, 0.8, WZ - 0.62], [b - 0.06, 1.3, WZ - 0.62])} stroke="#c8ccd0" strokeWidth={5} />
              </g>
            );
          })}
          <path d={qZ(WZ - 0.6, 2.4, 5.3, 2.1, 2.4)} fill="#1e5aa8" stroke="#1a1c20" strokeWidth={4} />
          {yaziOk(3.85, 2.18, WZ - 0.605) ? <text transform={zMatris(WZ - 0.605, 3.85, 2.18, 0.0024)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={90} fill="#ffffff">SOĞUK İÇECEK</text> : null}
          {CAM.x < 2.4 ? <path d={qX(2.4, WZ - 0.6, WZ, 0, 2.4)} fill="#22262a" /> : null}
        </g>
      ) : null}
      {/* ===== duvar rafları: arka duvarın batı ucu ve batı duvarı (ürün dolu) ===== */}
      {CAM.z < WZ - 0.45 ? (
        <g>
          <path d={qZ(WZ - 0.45, -3.95, -2.75, 0, 2.05)} fill="#3a3e44" stroke="#22262a" strokeWidth={4} />
          {[0.12, 0.5, 0.88, 1.26, 1.64].map((y, r) => (
            <g key={`ar${r}`}>
              {new Array(6).fill(0).map((_, i) => { const x = -3.9 + i * 0.19; return <path key={i} d={qZ(WZ - 0.452, x, x + 0.16, y + 0.03, y + 0.3)} fill={PAKET[(i * 5 + r * 3) % PAKET.length]} />; })}
              <path d={qZ(WZ - 0.453, -3.95, -2.75, y, y + 0.03)} fill="#c8ccd0" />
            </g>
          ))}
          {CAM.x > -2.75 ? <path d={qX(-2.75, WZ - 0.45, WZ, 0, 2.05)} fill="#2a2e34" /> : null}
        </g>
      ) : null}
      {CAM.x > -3.55 ? (
        <g>
          <path d={qX(-3.55, -4.4, 1.3, 0, 2.05)} fill="#3a3e44" stroke="#22262a" strokeWidth={4} />
          {[0.12, 0.5, 0.88, 1.26, 1.64].map((y, r) => (
            <g key={`br${r}`}>
              {new Array(24).fill(0).map((_, i) => { const z = -4.35 + i * 0.235; return <path key={i} d={qX(-3.552, z, z + 0.2, y + 0.03, y + 0.3)} fill={PAKET[(i * 3 + r * 7) % PAKET.length]} />; })}
              <path d={qX(-3.553, -4.4, 1.3, y, y + 0.03)} fill="#c8ccd0" />
            </g>
          ))}
        </g>
      ) : null}
      {/* ===== dondurma dolabı (yatay, camlı kapak) ===== */}
      <Kutu x1={4.25} x2={5.25} y1={0} y2={0.85} z1={-0.15} z2={0.55} on="#f2f4f6" yan="#d8dcde" ust="#cfe8f8" />
      {CAM.y > 0.85 ? <path d={qY(0.86, 4.32, 5.18, -0.08, 0.48)} fill="#9fd4f4" opacity={0.7} /> : null}
      {CAM.z < -0.15 ? (yaziOk(4.75, 0.5, -0.155) ? <text transform={zMatris(-0.155, 4.75, 0.5, 0.0022)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={70} fill="#1e5aa8">DONDURMA</text> : null) : null}
      {/* ===== indirim standı: su paleti ===== */}
      <Kutu x1={2.6} x2={3.6} y1={0} y2={0.12} z1={-4.25} z2={-3.4} on="#b88a50" yan="#9a7040" ust="#c89a60" />
      {[0, 1, 2].map((r) => [0, 1, 2].map((i) => (
        <Kutu key={`su${r}${i}`} x1={2.63 + i * 0.32} x2={2.92 + i * 0.32} y1={0.12 + r * 0.22} y2={0.32 + r * 0.22} z1={-4.2} z2={-3.45} on="#5ab4f0" yan="#3a94d0" ust="#8ad0ff" cz="#1e4a6a" />
      )))}
      <path d={line([3.1, 0.78, -3.8], [3.1, 1.45, -3.8])} stroke="#4a4e54" strokeWidth={4} />
      <path d={qZ(-3.8, 2.75, 3.45, 1.4, 1.75)} fill="#e8302a" stroke="#22262a" strokeWidth={3} />
      {CAM.z < -3.8 ? (yaziOk(3.1, 1.52, -3.81) ? <text transform={zMatris(-3.81, 3.1, 1.52, 0.0022)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={80} fill="#fff6d0">%25</text> : null) : null}
      {/* ===== asılı reyon tabelaları ===== */}
      {[[-2.5, -2.7, "ATIŞTIRMALIK", "#2f9e5a"], [-2.5, -0.9, "TEMİZLİK", "#7a4ad0"], [3.85, 0.6, "İÇECEK", "#1e5aa8"]].map(([x, z, ad, c]) => {
        const xx = x as number, zz = z as number;
        return (
          <g key={ad as string}>
            <path d={line([xx - 0.4, 2.75, zz], [xx - 0.4, 3, zz])} stroke="#6a6e74" strokeWidth={2} />
            <path d={line([xx + 0.4, 2.75, zz], [xx + 0.4, 3, zz])} stroke="#6a6e74" strokeWidth={2} />
            <path d={qZ(zz, xx - 0.55, xx + 0.55, 2.5, 2.75)} fill={c as string} stroke="#22262a" strokeWidth={3} />
            {CAM.z < zz ? (yaziOk(xx, 2.56, zz - 0.005) ? <text transform={zMatris(zz - 0.005, xx, 2.56, 0.0018)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={70} fill="#ffffff">{ad as string}</text> : null) : null}
          </g>
        );
      })}
      {/* ===== güvenlik aynası (köşe) + tavan kamera kubbesi ===== */}
      {(() => {
        const [mx, my] = yanP(5.2, 2.55, 1.7), r = (0.22 * F) / yanD(5.2, 1.7, 2.55);
        const [kx, ky] = yanP(3.5, 2.97, -1.0), rk = (0.09 * F) / yanD(3.5, -1.0, 2.97);
        return (
          <g>
            {r > 1 && r < 400 ? (() => {
              // dışbükey güvenlik aynası: duvara dirsekle tutturulmuş, kalın siyah çerçeve, bükük yansıma (tavan ışığı + raf şeritleri)
              const [bx, by] = yanP(5.4, 2.62, 1.7);
              return (
                <>
                  <path d={`M ${bx} ${by} L ${mx} ${my - r * 0.2}`} stroke="#2a2c30" strokeWidth={Math.max(3, r * 0.14)} strokeLinecap="round" />
                  <rect x={bx - r * 0.18} y={by - r * 0.3} width={r * 0.36} height={r * 0.6} rx={r * 0.06} fill="#3a3c40" />
                  <ellipse cx={mx} cy={my} rx={r} ry={r * 0.9} fill="#5e6a78" stroke="#141518" strokeWidth={Math.max(4, r * 0.16)} />
                  <ellipse cx={mx} cy={my + r * 0.1} rx={r * 0.8} ry={r * 0.55} fill="#7f8c9a" />
                  <path d={`M ${mx - r * 0.75} ${my + r * 0.25} Q ${mx} ${my + r * 0.6} ${mx + r * 0.75} ${my + r * 0.25}`} stroke="#c8ccd0" strokeWidth={Math.max(1.5, r * 0.06)} fill="none" opacity={0.7} />
                  {[-0.45, -0.15, 0.15, 0.45].map((u, i) => <path key={i} d={`M ${mx + r * u} ${my - r * 0.55} Q ${mx + r * u * 1.3} ${my} ${mx + r * u} ${my + r * 0.5}`} stroke={["#c84040", "#4080c8", "#d8b040", "#50a070"][i]} strokeWidth={Math.max(1.5, r * 0.07)} fill="none" opacity={0.55} />)}
                  <ellipse cx={mx - r * 0.3} cy={my - r * 0.35} rx={r * 0.3} ry={r * 0.16} fill="#f4f8fc" opacity={0.75} transform={`rotate(-20 ${mx - r * 0.3} ${my - r * 0.35})`} />
                </>
              );
            })() : null}
            {rk > 1 && rk < 300 ? <><path d={`M ${kx - rk} ${ky} A ${rk} ${rk} 0 0 0 ${kx + rk} ${ky} Z`} fill="#1a1c20" /><circle cx={kx} cy={ky + rk * 0.45} r={rk * 0.18} fill="#ff2a2a" opacity={(frame % 30) < 15 ? 0.9 : 0.2} /></> : null}
          </g>
        );
      })()}
    </g>
  );
};

/* ------------------------------------------------------------------ tezgâh (Sabri'nin önünde, Ece'nin arkasında) */
/** B13 P3/P4: Sabri'nin tezgâhta kalan eşyaları: katlanmış gri hırkası (bir kolu tezgâhın önünden sarkar) + yarım ince belli çay bardağı (tabaklı).
 *  Dünya konumu sabit (tezgâhın sağ ucu, depo kapısının önü); çizim derinlikle ölçeklenir. */
const SabriEsya: React.FC = () => {
  const H = 0.95;
  const [bx, by] = yanP(1.08, H, 0.32);
  const m = Math.abs(yanP(1.08, H + 0.5, 0.32)[1] - yanP(1.08, H - 0.5, 0.32)[1]);   // px / m
  const g = (v: number) => v * m;
  return (
    <g>
      {/* hırka: tablada gelişigüzel katlı yün (yumuşak kenar, örgü fitilleri, düğme pervazı); bir kolu tezgâhın önünden sarkar */}
      <path d={plW([[0.42, H + 0.03, 0.13], [0.6, H + 0.045, 0.1], [0.92, H + 0.035, 0.11], [0.95, H + 0.04, 0.3], [0.93, H + 0.03, 0.5], [0.66, H + 0.045, 0.53], [0.44, H + 0.03, 0.5], [0.41, H + 0.04, 0.3]])} fill="#7c7a73" stroke="#2a2826" strokeWidth={3} strokeLinejoin="round" />
      <path d={plW([[0.42, H + 0.03, 0.13], [0.6, H + 0.045, 0.1], [0.92, H + 0.035, 0.11], [0.92, H + 0.002, 0.11], [0.6, H + 0.002, 0.1], [0.42, H + 0.002, 0.13]])} fill="#5e5c56" stroke="#2a2826" strokeWidth={2} strokeLinejoin="round" />
      {[0.5, 0.58, 0.66, 0.74, 0.82, 0.88].map((X, i) => <path key={i} d={line([X, H + 0.042, 0.14], [X + 0.01, H + 0.042, 0.48])} stroke="#686660" strokeWidth={2} />)}
      <path d={line([0.44, H + 0.044, 0.32], [0.92, H + 0.044, 0.31])} stroke="#55534e" strokeWidth={5} />
      {[0.52, 0.64, 0.76, 0.88].map((X, i) => { const [x, y] = yanP(X, H + 0.047, 0.315); return <circle key={`d${i}`} cx={x} cy={y} r={Math.max(2, g(0.008))} fill="#3a2a1e" stroke="#1a120c" strokeWidth={1} />; })}
      <path d={plW([[0.6, H + 0.035, 0.11], [0.75, H + 0.035, 0.11], [0.78, H + 0.025, -0.03], [0.785, H - 0.1, -0.045], [0.775, H - 0.24, -0.05], [0.66, H - 0.26, -0.05], [0.655, H - 0.1, -0.045], [0.635, H + 0.015, -0.03]])} fill="#76746d" stroke="#2a2826" strokeWidth={3} strokeLinejoin="round" />
      {[H - 0.2, H - 0.225, H - 0.25].map((Y, i) => <path key={`m${i}`} d={line([0.663, Y, -0.051], [0.777, Y + 0.005, -0.051])} stroke="#55534e" strokeWidth={2} />)}
      {/* çay: tabak + ince belli bardak, yarısı demli çay, kaşık */}
      <ellipse cx={bx} cy={by} rx={g(0.055)} ry={g(0.016)} fill="#f4f2ec" stroke="#5a4a40" strokeWidth={2} />
      <path d={`M ${bx - g(0.024)} ${by - g(0.004)} Q ${bx - g(0.03)} ${by - g(0.04)} ${bx - g(0.017)} ${by - g(0.055)} Q ${bx - g(0.03)} ${by - g(0.075)} ${bx - g(0.03)} ${by - g(0.1)} L ${bx + g(0.03)} ${by - g(0.1)} Q ${bx + g(0.03)} ${by - g(0.075)} ${bx + g(0.017)} ${by - g(0.055)} Q ${bx + g(0.03)} ${by - g(0.04)} ${bx + g(0.024)} ${by - g(0.004)} Z`} fill="#e8f0f2" opacity={0.55} stroke="#6a7478" strokeWidth={2} />
      <path d={`M ${bx - g(0.023)} ${by - g(0.006)} Q ${bx - g(0.028)} ${by - g(0.04)} ${bx - g(0.017)} ${by - g(0.055)} Q ${bx - g(0.024)} ${by - g(0.062)} ${bx - g(0.026)} ${by - g(0.068)} L ${bx + g(0.026)} ${by - g(0.068)} Q ${bx + g(0.024)} ${by - g(0.062)} ${bx + g(0.017)} ${by - g(0.055)} Q ${bx + g(0.028)} ${by - g(0.04)} ${bx + g(0.023)} ${by - g(0.006)} Z`} fill="#a8401c" opacity={0.85} />
      <path d={`M ${bx + g(0.008)} ${by - g(0.1)} L ${bx + g(0.02)} ${by - g(0.02)}`} stroke="#c8ccd0" strokeWidth={Math.max(1.5, g(0.004))} />
      <path d={`M ${bx - g(0.02)} ${by - g(0.095)} L ${bx - g(0.012)} ${by - g(0.02)}`} stroke="#ffffff" strokeWidth={Math.max(1.5, g(0.004))} opacity={0.6} />
    </g>
  );
};
export const Market724YanTezgah: React.FC<{ sars?: number; frame: number; sabri?: boolean; ekran?: string }> = ({ sars = 0, frame, sabri = false, ekran }) => {
  const sx = sars > 0 ? (random(`yt${frame}`) - 0.5) * 10 * sars : 0;
  const sy = sars > 0 ? (random(`yty${frame}`) - 0.5) * 6 * sars : 0;
  const X1 = -2.2, X2 = 1.35, Z1 = 0, Z2 = 0.65, H = 0.95;
  return (
    <g transform={`translate(${sx} ${sy})`}>
      {/* zeminde tezgâhın gölgesi */}
      <path d={plW([[X1, 0.002, Z1 - 0.05], [X2 + 0.1, 0.002, Z1 - 0.05], [X2 + 0.1, 0.002, Z1 - 0.3], [X1, 0.002, Z1 - 0.3]])} fill="#000" opacity={0.12} filter="url(#yanBl)" />
      {/* ön panel (kırmızı) ve sağ uç */}
      <path d={qZ(Z1, X1, X2, 0, H - 0.05)} fill="#c63c22" stroke="#2a1410" strokeWidth={5} />
      <path d={qX(X2, Z1, Z2, 0, H - 0.05)} fill="#9a2c18" stroke="#2a1410" strokeWidth={5} />
      <path d={qZ(Z1 - 0.001, X1, X2, H - 0.12, H - 0.05)} fill="#000" opacity={0.18} />
      {CAM.z < Z1 ? <><text transform={zMatris(Z1 - 0.002, -0.55, 0.42, 0.0034)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={60} fill="#fff4ea">CAN MARKET</text>
      <text transform={zMatris(Z1 - 0.002, -0.55, 0.22, 0.0034)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={46} fill="#fff4ea">7/24</text></> : null}
      {/* üst tabla */}
      <path d={plW([[X1, H, Z1 - 0.03], [X2 + 0.03, H, Z1 - 0.03], [X2 + 0.03, H, Z2], [X1, H, Z2]])} fill="#f2f0ea" stroke="#5a4a40" strokeWidth={4} />
      <path d={plW([[X1, H, Z1 - 0.03], [X2 + 0.03, H, Z1 - 0.03], [X2 + 0.03, H - 0.05, Z1 - 0.03], [X1, H - 0.05, Z1 - 0.03]])} fill="#dcd8cc" stroke="#5a4a40" strokeWidth={3} />
      <path d={plW([[X2 + 0.03, H, Z1 - 0.03], [X2 + 0.03, H, Z2], [X2 + 0.03, H - 0.05, Z2], [X2 + 0.03, H - 0.05, Z1 - 0.03]])} fill="#c8c4b8" stroke="#5a4a40" strokeWidth={3} />
      <path d={line([X1, H, Z1 - 0.03], [X2 + 0.03, H, Z1 - 0.03])} stroke="#ffffff" strokeWidth={3} opacity={0.8} />
      {/* yazar kasa (sol, müşteri ekranı Ece'ye dönük) */}
      <path d={qY(H + 0.005, -1.45, -1.0, 0.2, 0.55)} fill="#3a3e44" stroke="#0a0b0d" strokeWidth={3} />
      <path d={qZ(0.2, -1.45, -1.0, H, H + 0.12)} fill="#2a2e34" stroke="#0a0b0d" strokeWidth={3} />
      <path d={plW([[-1.38, H + 0.12, 0.32], [-1.07, H + 0.12, 0.32], [-1.07, H + 0.32, 0.36], [-1.38, H + 0.32, 0.36]])} fill="#2a8a5a" stroke="#0a0b0d" strokeWidth={3} />
      {/* B17 P3 (genel): müşteri ekranında yazı (ekran: "₺ 189,90" gibi); ekran müşteriye (-Z) bakar, yalnız önden okunur */}
      {ekran && CAM.z < 0.3 ? <g>
        <path d={plW([[-1.36, H + 0.14, 0.321], [-1.09, H + 0.14, 0.321], [-1.09, H + 0.3, 0.359], [-1.36, H + 0.3, 0.359]])} fill="#0c2a1c" />
        <text transform={zMatris(0.33, -1.225, H + 0.185, 0.00135)} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={Math.min(110, 264 / Math.max(1, ekran.length))} fill="#7affc0">{ekran}</text>
      </g> : null}
      {/* kart makinesi */}
      <path d={qY(H + 0.004, -0.35, -0.23, 0.32, 0.5)} fill="#1a1c20" stroke="#0a0b0d" strokeWidth={2} />
      <path d={qY(H + 0.006, -0.33, -0.25, 0.34, 0.41)} fill="#3a6aa8" />
      {/* sakız standı (Ece'nin solunda) */}
      <path d={qZ(0.08, -0.95, -0.62, H, H + 0.24)} fill="#e8e8e0" stroke="#5a4a40" strokeWidth={3} />
      {[0, 1, 2].map((i) => <path key={i} d={qZ(0.079, -0.92 + i * 0.1, -0.84 + i * 0.1, H + 0.02, H + 0.21)} fill={PAKET[i + 1]} />)}
      {sabri ? <SabriEsya /> : null}
    </g>
  );
};
/** tezgâh üst tablasının ön kenarı (ekran): Sabri'nin kollarını keserken */
export const yanTezgahUst = (X: number) => yanP(X, 0.95, 0.65)[1];
/** tezgâhın ekrandaki sağ kenarı (bunun sağında kalan karakter tezgâhın ARKASINDA değildir, kırpılmaz) */
export const yanTezgahSagX = () => Math.max(...[[1.45, 0, 0], [1.45, 0.95, 0], [1.45, 0, 0.65], [1.45, 0.95, 0.65]].map(([x, y, z]) => yanP(x, y, z)[0]));

/** B9 P1 kanca: kapının altındaki aralıktan itilen beyaz spor ayakkabı (zemin düzleminde, yan açı izdüşümüyle).
 *  X,Z: ayakkabı merkezi (m); yaw: burun yönü (derece, 0 = -Z, kameraya doğru); ezik: 0 normal, 1 aralıkta yassı (negatif: "pop" taşması);
 *  iz: aralıktan sürüklenme izinin başladığı [X, Z] (depo tozu). Kapı düzleminin (Z = WZ) arkasında kalan parçalar çizilmez. */
export const YanAyakkabi: React.FC<{ X: number; Z: number; yaw: number; ezik: number; iz?: [number, number]; isik?: number }> = ({ X, Z, yaw, ezik, iz, isik = 0 }) => {
  type V3 = [number, number, number];
  const a = (yaw * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const sx = 1 + 0.08 * ezik, sw = 1 + 0.28 * ezik, sh = Math.max(0.2, 1 - 0.72 * ezik);
  // yerel: l burun yönü (+), s yan; dünya: burun -Z yönüne bakar (yaw 0)
  const W = (l: number, s: number, y: number): V3 => [X + s * ca + l * sx * sa, y, Z - l * sx * ca + s * sa];
  const N = 18;
  const ring = (y: (l: number) => number, ic: number) => new Array(N).fill(0).map((_, i) => {
    const th = (i / N) * Math.PI * 2, l = 0.135 * Math.cos(th);
    const w = (l > 0 ? 0.048 - 0.06 * Math.pow(l / 0.135, 3) * 0.35 : 0.044) * sw * ic;
    return W(l * (ic < 1 ? 0.94 : 1), w * Math.sin(th), y(l));
  });
  const h = (l: number) => (0.028 + (0.1 - 0.028) * Math.min(1, Math.max(0, (0.06 - l) / 0.19)) ** 0.8) * sh;
  const alt = ring(() => 0.002, 1), orta = ring(() => 0.026 * Math.max(0.45, sh), 1), ust = ring((l) => h(l), 0.82);
  // kapı düzleminin önüne kırp (Z <= WZ)
  const kirp = (pts: V3[]): V3[] => {
    const out: V3[] = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const pi = p[2] <= WZ, qi = q[2] <= WZ;
      if (pi) out.push(p);
      if (pi !== qi) { const u = (WZ - p[2]) / (q[2] - p[2]); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, WZ]); }
    }
    return out;
  };
  const ciz = (pts: V3[]) => { const k = kirp(pts); return k.length >= 3 ? pl(k.map((v) => yanP(...v))) : null; };
  const derin = (pts: V3[]) => pts.reduce((m, v) => m + yanD(v[0], v[2]), 0) / pts.length;
  const yuz: { d: number; el: React.ReactNode }[] = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    const tab = [alt[i], alt[j], orta[j], orta[i]], ys = [orta[i], orta[j], ust[j], ust[i]];
    const d1 = ciz(tab), d2 = ciz(ys);
    const parlak = 0.5 + 0.5 * Math.cos((i / N) * Math.PI * 2 - a + 2.2);
    const ur = parlak > 0.45 ? "#f4f4f0" : "#dcdcd6";
    if (d1) yuz.push({ d: derin(tab) + 0.001, el: <path key={`t${i}`} d={d1} fill="#c9c7c0" stroke="#c9c7c0" strokeWidth={1} /> });
    if (d2) yuz.push({ d: derin(ys), el: <path key={`u${i}`} d={d2} fill={ur} stroke={ur} strokeWidth={1} /> });
  }
  yuz.sort((p, q) => q.d - p.d);
  const ustD = ciz(ust);
  const ag = ciz(new Array(10).fill(0).map((_, i) => { const th = (i / 10) * Math.PI * 2; return W(-0.075 + 0.04 * Math.cos(th), 0.026 * sw * Math.sin(th), h(-0.075) + 0.002); }));
  const bag = [-0.02, 0.01, 0.04].map((l, i) => { const p = W(l, -0.028 * sw, h(l) + 0.004), q = W(l + 0.012, 0.028 * sw, h(l) + 0.004); return Math.max(p[2], q[2]) <= WZ ? <path key={`b${i}`} d={`M ${yanP(...p).join(" ")} L ${yanP(...q).join(" ")}`} stroke="#a8a8a2" strokeWidth={2.4} strokeLinecap="round" /> : null; });
  const golge = ciz(ring(() => 0.001, 1.25).map((v) => [v[0] + 0.015, v[1], v[2] - 0.02] as V3));
  const izD = iz ? ciz([[iz[0] - 0.05, 0.0015, iz[1]], [iz[0] + 0.05, 0.0015, iz[1]], [X + 0.045, 0.0015, Z], [X - 0.045, 0.0015, Z]]) : null;
  // dış hat: tüm görünür noktaların dışbükey zarfı (mürekkep çizgisi)
  const nok = [...alt, ...ust].filter((v) => v[2] <= WZ).map((v) => yanP(...v));
  const zarf = (() => {
    const p = [...nok].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return null;
    const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo: P2[] = [], up: P2[] = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return pl([...lo.slice(0, -1), ...up.slice(0, -1)]);
  })();
  const tabanCizgi = ciz(orta);
  return (
    <g>
      {izD ? <path d={izD} fill="#6a6458" opacity={0.22} /> : null}
      {golge ? <path d={golge} fill="#1a1612" opacity={0.4} filter="url(#yanBl3)" /> : null}
      {yuz.map((y) => y.el)}
      {tabanCizgi ? <path d={tabanCizgi} fill="none" stroke="#8a8680" strokeWidth={1.6} /> : null}
      {ustD ? <path d={ustD} fill="#fbfbf8" stroke="#6a6660" strokeWidth={1.4} /> : null}
      {ag ? <path d={ag} fill="#3a3430" stroke="#2b1d1a" strokeWidth={1.4} /> : null}
      {bag}
      {zarf ? <path d={zarf} fill="none" stroke="#2b1d1a" strokeWidth={2.6} strokeLinejoin="round" /> : null}
      {isik > 0.01 && ustD ? <path d={ustD} fill="#ffb860" opacity={0.25 * isik} style={{ mixBlendMode: "multiply" }} /> : null}
    </g>
  );
};

/** B18 P1 (GENEL): kamera DIŞARIDA (X > 5.4) iken giriş kapısının dış yüzü: cephe duvarı (kapı boşluğu dışında), alüminyum kasa,
 *  sürgülü cam kanatlar (dışarıdan okunan GİRİŞ bandı), sokak lambası yansımaları, sensör kutusu, kaldırım; çarpma titremesi ve yüz izi.
 *  İçerisi (dekor + karakterler) bundan ÖNCE çizilir; cam üstte kalır. p.girisAcik/kapi, p.girisTit [[t,v]], p.girisIz [[t, op, Y, Z, buğu]]. */
export const GirisDis: React.FC<{ p: Record<string, unknown>; tg: number }> = ({ p, tg }) => {
  const kf1 = (k: unknown, d: number) => { const a = k as number[][] | undefined; if (!a || !a.length) return d; if (tg <= a[0][0]) return a[0][1]; for (let i = 0; i < a.length - 1; i++) if (tg < a[i + 1][0]) { const u = (tg - a[i][0]) / Math.max(1e-6, a[i + 1][0] - a[i][0]); const e = u * u * (3 - 2 * u); return a[i][1] + (a[i + 1][1] - a[i][1]) * e; } return a[a.length - 1][1]; };
  const kfv = (k: unknown, d: number[]) => { const a = k as number[][] | undefined; if (!a || !a.length) return d; let i = 0; while (i < a.length - 1 && tg >= a[i + 1][0]) i++; if (i === a.length - 1 || tg <= a[0][0]) return a[i].slice(1); const u = (tg - a[i][0]) / Math.max(1e-6, a[i + 1][0] - a[i][0]); return a[i].slice(1).map((v, j) => v + (a[i + 1][j + 1] - v) * u); };
  const Z1 = -2.7, Z2 = -1.1, H = 2.2, X = DOGU + 0.005, m = (Z1 + Z2) / 2, w = (Z2 - Z1) / 2;
  const acik = kf1(p.kapi, 0), tit = kf1(p.girisTit, 0);
  const sl = w * 0.96 * Math.min(1, Math.max(0, acik)) + tit * 0.012 * Math.sin(tg * 63);
  const iz = p.girisIz ? kfv(p.girisIz, [0, 1.6, -1.75, 0]) : undefined;
  const zM = (Zc: number, Y: number, ol: number) => {
    const o = yanP(X + 0.01, Y, Zc), ex = yanP(X + 0.01, Y, Zc + 0.01), ey = yanP(X + 0.01, Y - 0.01, Zc);
    return `matrix(${((ex[0] - o[0]) * 100 * ol).toFixed(4)} ${((ex[1] - o[1]) * 100 * ol).toFixed(4)} ${((ey[0] - o[0]) * 100 * ol).toFixed(4)} ${((ey[1] - o[1]) * 100 * ol).toFixed(4)} ${o[0].toFixed(1)} ${o[1].toFixed(1)})`;
  };
  const kanat = [[Z1 - sl, m - sl], [m + sl, Z2 + sl]];
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {/* kaldırım (kapı eşiğinin dışı) */}
      <path d={plW([[DOGU, 0, -6], [DOGU, 0, 4], [DOGU + 4, 0, 4], [DOGU + 4, 0, -6]])} fill="#3a3c42" />
      <path d={plW([[DOGU, 0.002, Z1 - 0.1], [DOGU, 0.002, Z2 + 0.1], [DOGU + 0.12, 0.002, Z2 + 0.1], [DOGU + 0.12, 0.002, Z1 - 0.1]])} fill="#8a9298" />
      {/* cephe duvarı: kapı boşluğunun solu, sağı, üstü (koyu sıva) + üst bant */}
      <path d={plW([[DOGU, 0, -6], [DOGU, 0, Z1 - 0.1], [DOGU, 4, Z1 - 0.1], [DOGU, 4, -6]])} fill="#2a2d33" />
      <path d={plW([[DOGU, 0, Z2 + 0.1], [DOGU, 0, 4], [DOGU, 4, 4], [DOGU, 4, Z2 + 0.1]])} fill="#2a2d33" />
      <path d={plW([[DOGU, H + 0.12, Z1 - 0.1], [DOGU, H + 0.12, Z2 + 0.1], [DOGU, 4, Z2 + 0.1], [DOGU, 4, Z1 - 0.1]])} fill="#2a2d33" />
      <path d={plW([[DOGU + 0.01, H + 0.2, -6], [DOGU + 0.01, H + 0.2, 4], [DOGU + 0.01, H + 0.28, 4], [DOGU + 0.01, H + 0.28, -6]])} fill="#e8701a" opacity={0.85} />
      {/* sürgülü kanatlar: cam (hafif mavi), dış yüzde GİRİŞ bandı, yansımalar */}
      {kanat.map(([a, b], i) => (
        <g key={i}>
          <path d={plW([[X, 0, a], [X, 0, b], [X, H, b], [X, H, a]])} fill="#a8c4d8" opacity={0.14} stroke="#9aa2a8" strokeWidth={7} />
          <path d={plW([[X + 0.003, 1.0, a + 0.04], [X + 0.003, 1.0, b - 0.04], [X + 0.003, 1.08, b - 0.04], [X + 0.003, 1.08, a + 0.04]])} fill="#eef4f6" opacity={0.85} />
          {/* sodyum sokak lambası yansıması + çapraz parıltı */}
          <path d={plW([[X + 0.002, 1.7, a + 0.15], [X + 0.002, 1.7, a + 0.35], [X + 0.002, 2.05, a + 0.3], [X + 0.002, 2.05, a + 0.1]])} fill="#ffb060" opacity={0.1} filter="url(#yanBl)" />
          <path d={plW([[X + 0.002, 0.3, a + 0.1], [X + 0.002, 0.3, a + 0.2], [X + 0.002, 2.1, a + 0.62], [X + 0.002, 2.1, a + 0.52]])} fill="#ffffff" opacity={0.05} />
        </g>
      ))}
      <text transform={zM(m + 0.4 + sl, 1.22, 0.0022)} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={60} fill="#e8eef2" opacity={0.9}>GİRİŞ</text>
      {camIz(X + 0.004, iz, "izDis")}
      {/* kasa (alüminyum dikmeler, üst kayıt kutusu) + sensör */}
      <path d={plW([[X + 0.02, 0, Z1 - 0.1], [X + 0.02, 0, Z1], [X + 0.02, H, Z1], [X + 0.02, H, Z1 - 0.1]])} fill="#9aa2a8" />
      <path d={plW([[X + 0.02, 0, Z2], [X + 0.02, 0, Z2 + 0.1], [X + 0.02, H, Z2 + 0.1], [X + 0.02, H, Z2]])} fill="#9aa2a8" />
      <path d={plW([[X + 0.03, H, Z1 - 0.1], [X + 0.03, H, Z2 + 0.1], [X + 0.03, H + 0.14, Z2 + 0.1], [X + 0.03, H + 0.14, Z1 - 0.1]])} fill="#b4bac0" stroke="#7a8288" strokeWidth={3} />
      <path d={plW([[X + 0.05, H + 0.02, m - 0.09], [X + 0.05, H + 0.02, m + 0.09], [X + 0.05, H + 0.11, m + 0.09], [X + 0.05, H + 0.11, m - 0.09]])} fill="#1a1c20" />
      <path d={plW([[X + 0.06, H + 0.05, m + 0.05], [X + 0.06, H + 0.05, m + 0.07], [X + 0.06, H + 0.07, m + 0.07], [X + 0.06, H + 0.07, m + 0.05]])} fill="#3aff6a" opacity={0.7} />
      {/* ortadaki birleşme dikmeleri (kanatların iç kenarları) */}
      {kanat.map(([a, b], i) => <path key={`d${i}`} d={plW([[X + 0.01, 0, i ? a : b - 0.04], [X + 0.01, 0, i ? a + 0.04 : b], [X + 0.01, H, i ? a + 0.04 : b], [X + 0.01, H, i ? a : b - 0.04]])} fill="#a8b0b6" />)}
    </svg>
  );
};

/* ================================================================== B18 P3 (GENEL): içecek dolabının ÖNÜ (dolabın içindeki karakterin önünde kalan
 * şişe sıraları + raflar + cam parlaması + kapı çerçevesi) ve dolap kapısının açılması. Dolabın içine (Z ≈ 1,45) yerleştirilen karakterden SONRA çizilir:
 * karakter şişelerin ARASINDAN görünür. kapilar: kapı no (0..3, batıdan doğuya). aci: [[kapı, derece]] (menteşe doğu kenarında, dışa/güneye açılır). */
export const DolapOn: React.FC<{ kapilar: number[]; fl?: number; aci?: [number, number][] }> = ({ kapilar, fl = 1, aci = [] }) => {
  if (!(CAM.z < WZ - 0.6)) return null;
  return (
    <g>
      {kapilar.map((k) => {
        const a = 2.45 + k * 0.712, b = a + 0.66, Zg = WZ - 0.615;
        const ac = ((aci.find((x) => x[0] === k)?.[1] ?? 0) * Math.PI) / 180;
        const w = b - a;
        const kapiPoly = (y1: number, y2: number) => plW([[b, y1, Zg], [b - w * Math.cos(ac), y1, Zg - w * Math.sin(ac)], [b - w * Math.cos(ac), y2, Zg - w * Math.sin(ac)], [b, y2, Zg]]);
        return (
          <g key={`do${k}`}>
            {/* soğuk iç ışık: camın ardındaki her şey hafif mavi */}
            <path d={qZ(WZ - 0.6, a, b, 0.12, 1.95)} fill="#bfe4ff" opacity={0.16} />
            {[0.22, 0.6, 0.98, 1.36, 1.72].map((y, r) => (
              <g key={r}>
                <path d={qZ(WZ - 0.612, a + 0.02, b - 0.02, y - 0.015, y)} fill="#9aa4ac" />
                {new Array(7).fill(0).map((_, i) => {
                  const x = a + 0.04 + i * 0.087;
                  return <path key={i} d={qZ(WZ - 0.613, x, x + 0.06, y, y + (r % 2 ? 0.24 : 0.2))} fill={SISE[(i + r * 3 + k * 2) % SISE.length]} />;
                })}
              </g>
            ))}
            {/* cam + çerçeve (kapı açıksa menteşe çevresinde döner) */}
            <path d={kapiPoly(0.12, 1.95)} fill="#ffffff" opacity={0.1 + 0.06 * fl} stroke="#8a9298" strokeWidth={5} />
            <path d={plW([[b - 0.62 * w * Math.cos(ac), 0.25, Zg - 0.62 * w * Math.sin(ac)], [b - 0.7 * w * Math.cos(ac), 0.25, Zg - 0.7 * w * Math.sin(ac)], [b - 0.38 * w * Math.cos(ac), 1.9, Zg - 0.38 * w * Math.sin(ac)], [b - 0.3 * w * Math.cos(ac), 1.9, Zg - 0.3 * w * Math.sin(ac)]])} fill="#ffffff" opacity={0.08} />
          </g>
        );
      })}
    </g>
  );
};

/** B18 P3 (GENEL): soğuk buhar / nefes buharı. puf: [t0, X, Y, Z, boyut_m, yükselme_m?, ömür_sn?]; dünyada, kameraya dönük yumuşak bulut */
export const BuharW: React.FC<{ puf: number[][]; tg: number; renk?: string }> = ({ puf, tg, renk = "#f4f8ff" }) => (
  <g>
    {puf.map((q, i) => {
      const [t0, X, Y, Z, s, yuk = 0.25, om = 2.0] = q;
      const u = (tg - t0) / om;
      if (u < 0 || u > 1) return null;
      const e = 1 - (1 - u) * (1 - u);
      const [x, y] = yanP(X, Y + yuk * e, Z);
      const d = yanD(X, Z, Y);
      const r = (F * s * (0.5 + 0.9 * e)) / d;
      const op = 0.42 * Math.sin(Math.PI * Math.min(1, u * 1.4 + 0.05)) * (1 - u);
      return (
        <g key={i} opacity={op}>
          <defs><radialGradient id={`bh${i}`}><stop offset="0" stopColor={renk} stopOpacity={0.9} /><stop offset="1" stopColor={renk} stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={x} cy={y} rx={r * 1.25} ry={r} fill={`url(#bh${i})`} />
          <ellipse cx={x + r * 0.6} cy={y - r * 0.3} rx={r * 0.8} ry={r * 0.65} fill={`url(#bh${i})`} />
        </g>
      );
    })}
  </g>
);
