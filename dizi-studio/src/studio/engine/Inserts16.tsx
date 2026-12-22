/* =====================================================================================
 * 7/24 Bölüm 7 · parça 1: "b7_banyo": Ece'nin evindeki banyo, akşam 18:00. Elle kurgulanmış sahne (opt-in; yalnız 724-07).
 *  Set: Banyo724 kapı görünümü + banyo penceresinden giren turuncu gün batımı huzmesi, sıcak renk derecelendirmesi.
 *  Karakterler (anne, Ece) rig'le çizilir; kollar istendiğinde IK ile ele hedef verilerek çizilir (elde eşya tutabilir).
 *
 *  ZAMAN: bütün anahtarlar SAHNE zamanında (sn); her vuruş t0 verir (vuruşlar arası süreklilik).
 *  prm: cam [[t,cx,cy,z]], titre (el kamerası genliği px), isik 0..1 (gün batımı), etiket ("18:00"),
 *   anne / ece: {
 *     yer [[t,x,y,size]] (ayak noktası, dünya koordinatı), egil [[t,derece]] (ayaktan öne eğilme), bak [[t,lx,ly,yaw]],
 *     duygu [[t,emo]], goz [[t,kapalılık]], tilt [[t,derece]], konus [{t, cues}] (manifest ağız işaretleri, sahne zamanı),
 *     agzi [[t0,t1]] (işaretsiz ağız), yuru [[t0,t1]], elL/elR [[t,x,y]] (IK el hedefi; yoksa rig kolu), kolL/kolR [[t,upper,fore]],
 *     tutL/tutR [[t, eşya|null]] (corap | gomlek | kot | deste | para | esya80 | esyaKasa: barkodOkuyucu(Isik), sigaraPaket, poset*), esyaAciL/R [[t,°]] (eşya dönüşü), gozSok [[t,v]], tears, sacDagin, uyku (yastık izi), parmakUcu [[t,px]] }
 *   ucan: [{n: eşya, t0, t1, a:[x,y], b:[x,y], h: yükseklik, don: tur}] (havada uçan eşya)
 *   yerde: [{n, t, x, y}] (t'den sonra yerde duran eşya)
 * ===================================================================================== */
import { esya80 } from "./esya80";
import { esyaKasa } from "./esyaKasa";
import { esyaHastane } from "./esyaHastane";
import React from "react";
import { AbsoluteFill, Sequence, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { castById } from "../cast";
import { Character, omuzRig } from "../rig/Character";
import type { ArmPose, Emotion, Look, MouthCue, Pose } from "../rig/types";
import { Banyo724BG, Banyo724FG } from "../sets/banyo724";
import { Ev724BG, Ev724FG, Ev724SalonBG, Ev724SalonFG } from "../sets/ev724";
import { sstep } from "./bocek";
import { kfYay, yaySim } from "./canli";
import { El, EL_ANATOMIK_POZ, ik, Kol, type V2 } from "./Inserts13";
import { ElTip } from "./el";
import { Insert11, type Insert11Kind } from "./Inserts11";
import { Insert14, type Insert14Kind } from "./Inserts14";
import { Insert15, type Insert15Kind } from "./Inserts15";
import { Insert17, INSERT17_KINDS, type Insert17Kind } from "./Inserts17";

// hasta önlüğü kısa kolu: omuzdan üst kolun ~%40'ına, hafif genişleyen düz kesimli (yuvarlak top değil)
const OnlukKol: React.FC<{ S: number[]; E: number[]; w: number; renk: string; O: string }> = ({ S, E, w, renk, O }) => {
  const dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, k = 0.42;
  const B = [S[0] + dx * k, S[1] + dy * k];
  const a = w * 0.88, b = w * 0.96, c = a * 1.3;
  const P = (p: number[], m: number, q = 0) => `${p[0] + nx * m + ux * q} ${p[1] + ny * m + uy * q}`;
  // kök yuvarlak ve çizgisiz: gövdedeki önlükle birleşir; yalnız yanlar ve etek çizgili
  const d = `M ${P(S, a)} L ${P(B, b)} L ${P(B, -b)} L ${P(S, -a)} C ${P(S, -a, -c)} ${P(S, a, -c)} ${P(S, a)} Z`;
  return (
    <g>
      <path d={d} fill={renk} />
      <path d={`M ${P(S, a)} L ${P(B, b)} L ${P(B, -b)} L ${P(S, -a)}`} fill="none" stroke={O} strokeWidth={w * 0.16} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${P(B, b * 0.85, -w * 0.22)} L ${P(B, -b * 0.85, -w * 0.22)}`} stroke={O} strokeOpacity={0.3} strokeWidth={w * 0.07} />
      <circle cx={S[0] + dx * 0.2 + nx * a * 0.35} cy={S[1] + dy * 0.2 + ny * a * 0.35} r={w * 0.07} fill="#4a6a8a" opacity={0.55} />
      <circle cx={S[0] + dx * 0.32 - nx * a * 0.4} cy={S[1] + dy * 0.32 - ny * a * 0.4} r={w * 0.07} fill="#4a6a8a" opacity={0.55} />
    </g>
  );
};

export type Insert16Kind = "b7_banyo";
export const INSERT16_KINDS: Insert16Kind[] = ["b7_banyo"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
const prm = (text?: string[]): Prm => {
  try {
    return text?.[0] ? JSON.parse(text[0]) : {};
  } catch {
    return {};
  }
};
type KF = number[][];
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
const kfDuz = kf;
const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): T => {
  let v = def;
  for (const [a, x] of k ?? []) if (t >= a) v = x;
  return v;
};
const aralik = (r: number[][] | undefined, t: number) => (r ?? []).some(([a, b]) => t >= a && t < b);
const O = "#2b1d1a";
/** makinenin üstü: bırakılan sepetin yeri */
const MAK_SEPET: V2 = [450, 1095];
const camT = (cx: number, cy: number, z: number, sx = 0, sy = 0) => `translate(${540 + sx}px, ${960 + sy}px) scale(${z}) translate(${-cx}px, ${-cy}px)`;
const rot = (p: V2, c: V2, deg: number): V2 => {
  const r = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)];
};

/* ------------------------------------------------------------------ doğal kol: dirsek kendiliğinden seçilir, kol yumuşak kavisle çizilir
 * İki IK çözümünden: el omuzdan belirgin yukarıdaysa dirsek gövdeden DIŞA, değilse AŞAĞI bakan seçilir (dirsek asla ters kırılmaz). */
const ikDogal = (S0: V2, T0: V2, L1: number, L2: number, merkezX: number): { E: V2; H: V2 } => {
  // kol hiçbir zaman %100 gerilmez (çubuk gibi durur): erişim %96'da kesilir, dirsekte hafif büküm kalır
  const dx = T0[0] - S0[0], dy = T0[1] - S0[1], d = Math.hypot(dx, dy), m = (L1 + L2) * 0.96;
  const T: V2 = d > m ? [S0[0] + (dx / d) * m, S0[1] + (dy / d) * m] : T0;
  const a = ik(S0, T, L1, L2, 1), b = ik(S0, T, L1, L2, -1);
  // yerçekimi: dirsek AŞAĞIDA olan çözüm (el yüze gitse de dirsek omuz hizasında dışa açılmaz, "tavuk kanadı" yok);
  // iki çözüm neredeyse aynı yükseklikteyse gövdeden dışa bakan dirsek (kol gövdenin içinden geçmesin)
  const dis = (E: V2) => Math.abs(E[0] - merkezX);
  const disa = dis(a.E) >= dis(b.E) ? a : b;
  // B19 (kullanıcı: "dirsekten tuhaf"): el omuz hizasında ya da altındaysa (sarkan/bele inen kol) dirsek DAİMA gövdeden dışa;
  //  "alçak dirsek" kuralı burada dirseği göbeğe, gövdenin önüne kırıyordu (kol içten bükülmüş görünür)
  if (T[1] >= S0[1] - L1 * 0.1 || Math.abs(a.E[1] - b.E[1]) < L1 * 0.12) return disa;
  return a.E[1] >= b.E[1] ? a : b;
};
/** kısa kol (gömlek): üst kolun yarısı kumaş, ağzı bol (B15 tekinsiz) */
export const Kolluk: React.FC<{ S: V2; E: V2; w: number; renk: string }> = ({ S, E, w, renk }) => {
  const M: V2 = [S[0] + (E[0] - S[0]) * 0.58, S[1] + (E[1] - S[1]) * 0.58];
  const a = Math.atan2(M[1] - S[1], M[0] - S[0]), nx = -Math.sin(a) * w * 1.22, ny = Math.cos(a) * w * 1.22;
  const d = `M ${S[0] + nx * 0.9} ${S[1] + ny * 0.9} L ${M[0] + nx} ${M[1] + ny} L ${M[0] - nx} ${M[1] - ny} L ${S[0] - nx * 0.9} ${S[1] - ny * 0.9} Z`;
  return (
    <g>
      <path d={d} fill={renk} stroke={O} strokeWidth={w * 0.18} strokeLinejoin="round" />
      <circle cx={S[0]} cy={S[1]} r={w * 1.08} fill={renk} />
      <path d={`M ${M[0] + nx} ${M[1] + ny} L ${M[0] - nx} ${M[1] - ny}`} stroke="#00000033" strokeWidth={w * 0.3} />
    </g>
  );
};
const KolYumusak: React.FC<{ S: V2; E: V2; H: V2; w: number; renk: string; manset?: string; el: string; poz?: string; ayna?: boolean; oje?: string; elAci?: number; elOlcek?: number; elYaw?: number; kolluk?: string }> = ({ S, E, H, w, renk, manset, el, poz, ayna, oje, elAci, elOlcek = 1, elYaw, kolluk }) => {
  // düz kemikler + yumuşak dirsek: üst kol ve ön kol düz, yalnız dirsek yuvarlatılır (tek eğri "makarna kol" olmaz, boy korunur)
  const l1 = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, l2 = Math.hypot(H[0] - E[0], H[1] - E[1]) || 1;
  const r = Math.min(l1, l2) * 0.28;
  const A: V2 = [E[0] - ((E[0] - S[0]) / l1) * r, E[1] - ((E[1] - S[1]) / l1) * r];
  const B: V2 = [E[0] + ((H[0] - E[0]) / l2) * r, E[1] + ((H[1] - E[1]) / l2) * r];
  const ang = Math.atan2(H[1] - E[1], H[0] - E[0]);
  // anatomik el: kolun yuvarlak ucu bileği şişirmesin diye kol, el bileğinin biraz gerisinde biter; el kendi bilek parçasıyla kolu sürdürür
  const anat = elYaw === undefined && !!EL_ANATOMIK_POZ[poz ?? "acik"];
  const uEl = w * 0.82 * elOlcek * 2.3, geri = anat ? Math.min(l2 * 0.5, uEl * 0.5) : 0;
  const Hk: V2 = [H[0] - Math.cos(ang) * geri, H[1] - Math.sin(ang) * geri];
  const d = `M ${S[0].toFixed(1)} ${S[1].toFixed(1)} L ${A[0].toFixed(1)} ${A[1].toFixed(1)} Q ${E[0].toFixed(1)} ${E[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)} L ${Hk[0].toFixed(1)} ${Hk[1].toFixed(1)}`;
  const mx = H[0] - Math.cos(ang) * w * 0.6, my = H[1] - Math.sin(ang) * w * 0.6;
  return (
    <g>
      <path d={d} stroke={O} strokeWidth={w * 2.36} fill="none" strokeLinecap="round" />
      <path d={d} stroke={renk} strokeWidth={w * 2} fill="none" strokeLinecap="round" />
      {kolluk ? <Kolluk S={S} E={E} w={w} renk={kolluk} /> : null}
      {manset ? <path d={`M ${mx - Math.sin(ang) * w * 0.85} ${my + Math.cos(ang) * w * 0.85} L ${mx + Math.sin(ang) * w * 0.85} ${my - Math.cos(ang) * w * 0.85}`} stroke={manset} strokeWidth={w * 0.5} /> : null}
      {elYaw !== undefined ? (() => {
        // B13: dik el (başparmak üstte), parmaklar kameraya doğru; elYaw: yukarıdan bakışta dönüş (derece, + = parmaklar ekranın sağına).
        // Avuç ekranın soluna bakar: parmaklar sağa dönünce avuç içi, sola dönünce elin sırtı görünür; parmak boyu izdüşümle kısalır.
        const sn = Math.sin((elYaw * Math.PI) / 180);
        const yon = sn >= 0 ? 1 : -1;
        return (
          <g transform={`translate(${H[0].toFixed(1)} ${H[1].toFixed(1)}) scale(${yon} 1) translate(${(-H[0]).toFixed(1)} ${(-H[1]).toFixed(1)})`}>
            <El H={H} ang={((elAci ?? 0) * Math.PI) / 180} w={w * 0.82 * elOlcek} ten={el} poz={sn >= 0 ? "avucIc" : "sirt"} oje={oje} boy={Math.max(0.24, Math.abs(sn))} />
          </g>
        );
      })() : <El H={H} ang={elAci !== undefined ? (elAci * Math.PI) / 180 : ang} w={w * 0.82 * elOlcek} ten={el} poz={poz} ayna={ayna} oje={oje} {...(anat ? { bilek: (geri + w * 0.1) / uEl, bilekGen: (2 * w) / uEl } : {})} />}
      {elOlcek > 1.05 ? (() => {
        // büyütülmüş el (lense uzanan kol, 11 Ara 2026): ön kol dirsekten bileğe genişler ve elin ÜSTÜNE biner (avuç dibinin çizgisi kapanır);
        // yalnız yan kenarlar çizilir, kesit çizgisi yok -> el bilekten kopuk görünmez
        const nx = -Math.sin(ang), ny = Math.cos(ang), w0 = w, w1 = Math.max(w, uEl * 0.25);
        const Hx = H[0] + Math.cos(ang) * uEl * 0.04, Hy = H[1] + Math.sin(ang) * uEl * 0.04;
        const p1: V2 = [B[0] + nx * w0, B[1] + ny * w0], p2: V2 = [Hx + nx * w1, Hy + ny * w1], p3: V2 = [Hx - nx * w1, Hy - ny * w1], p4: V2 = [B[0] - nx * w0, B[1] - ny * w0];
        const f = (q: V2) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
        return (
          <g>
            <path d={`M ${f(p1)} L ${f(p2)} Q ${f([Hx + Math.cos(ang) * w1 * 0.6, Hy + Math.sin(ang) * w1 * 0.6])} ${f(p3)} L ${f(p4)} Z`} fill={renk} />
            <path d={`M ${f(p1)} L ${f(p2)} M ${f(p3)} L ${f(p4)}`} stroke={O} strokeWidth={w * 0.18} fill="none" strokeLinecap="round" />
          </g>
        );
      })() : null}
    </g>
  );
};

/* ------------------------------------------------------------------ eşyalar (el ölçeğinde, s = karakter ölçeği) */
export const Esya: React.FC<{ n: string; x: number; y: number; s: number; a?: number; ten?: string; ayna?: boolean }> = ({ n, x, y, s, a = 0, ten, ayna = false }) => {
  const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`;
  const e80 = esya80(n, x, y, s, a);   // B16: tas, kese, gazete, baston, tespih, file, simitTabla
  if (e80) return <>{e80}</>;
  const eK = esyaKasa(n, x, y, s, a, ten, ayna);   // B17 P3 (genel): barkod okuyucu, sigara paketi, poşet
  if (eK) return <>{eK}</>;
  const eH = esyaHastane(n, x, y, s, a, ten, ayna);   // B20 (genel): yüzlük, ilaç kutusu, dosya, defter, broşür, altın kalp, çelik kap
  if (eH) return <>{eH}</>;
  if (n === "paraCanta" || n === "paraCantaAcik") {
    // B10 P4: canavarın siyah para çantası, SAPINDAN elde (orijin = kavrama noktası); sap tek parça halka. Rig birimi (~0,5 m en)
    const acik = n === "paraCantaAcik";
    return (
      <g transform={`${tr} scale(0.8)`}>
        <path d="M -74 70 Q -70 -8 0 -8 Q 70 -8 74 70" stroke="#0a0806" strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d="M -74 70 Q -70 -8 0 -8 Q 70 -8 74 70" stroke="#2e2822" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M -66 58 Q -60 4 0 3" stroke="#5a5048" strokeWidth={3} fill="none" opacity={0.7} />
        <path d="M -150 92 Q -150 58 -112 56 L 112 56 Q 150 58 150 92 L 158 228 Q 158 250 132 252 L -132 252 Q -158 250 -158 228 Z" fill="#221d19" stroke="#060504" strokeWidth={6} strokeLinejoin="round" />
        <path d="M -150 92 Q -140 70 -112 70 L -100 248 L -132 248 Q -152 246 -152 226 Z" fill="#171310" />
        <path d="M 150 92 Q 140 70 112 70 L 100 248 L 132 248 Q 152 246 152 226 Z" fill="#171310" />
        <path d="M -118 64 Q -40 52 100 66" stroke="#4a4038" strokeWidth={5} fill="none" opacity={0.8} />
        <path d="M -96 150 Q 0 140 96 150" stroke="#3a322c" strokeWidth={4} fill="none" />
        {[-74, 74].map((x) => <rect key={x} x={x - 9} y={56} width={18} height={26} rx={3} fill="#6a5e50" stroke="#060504" strokeWidth={3} />)}
        {acik ? (
          <g>
            <path d="M -110 60 Q 0 44 110 60 L 104 86 Q 0 74 -104 86 Z" fill="#0a0806" stroke="#060504" strokeWidth={4} />
            {[-70, -24, 22, 68].map((dx, i) => <rect key={i} x={dx - 20} y={54 - (i % 2) * 6} width={40} height={24} fill="#3a9058" stroke="#1a4a2a" strokeWidth={3} transform={`rotate(${(i - 1.5) * 5} ${dx} 66)`} />)}
            <path d="M -110 60 Q 0 44 110 60" stroke="#8a8070" strokeWidth={4} strokeDasharray="6 4" fill="none" />
          </g>
        ) : (
          <path d="M -112 58 Q 0 48 112 58" stroke="#8a8070" strokeWidth={4} strokeDasharray="6 4" fill="none" />
        )}
        <rect x={98} y={50} width={14} height={22} rx={3} fill="#b8b0a0" stroke="#060504" strokeWidth={2} />
        <rect x={-62} y={170} width={124} height={34} rx={3} fill="#e8e0c0" stroke="#5a5040" strokeWidth={3} />
        <text x={0} y={196} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={26} fill="#1a1a1a">50.000</text>
        <path d="M -140 236 Q 0 246 140 236" stroke="#000" strokeWidth={6} opacity={0.35} fill="none" />
      </g>
    );
  }
  if (n === "hediyeKutu")  // B11: annenin kutusu (kraft, pembe kurdele); sağ elde, iki elin ortasında durur (90 birim sola)
    return (
      <g transform={`${tr} translate(-95 10) scale(0.8)`}>
        <rect x={-120} y={-80} width={240} height={160} rx={8} fill="#c8a070" stroke={O} strokeWidth={5} />
        <path d="M -120 0 H 120 M 0 -80 V 80" stroke="#ff7fa6" strokeWidth={16} />
        <path d="M 0 -4 q -40 -34 -46 -6 q 6 24 46 6 Z M 0 -4 q 40 -34 46 -6 q -6 24 -46 6 Z" fill="#ff8fb3" stroke={O} strokeWidth={3} />
        <circle cx={0} cy={-2} r={9} fill="#ff5f8f" stroke={O} strokeWidth={3} />
        <rect x={30} y={36} width={78} height={30} rx={4} fill="#fffaf0" stroke={O} strokeWidth={2} />
      </g>
    );
  if (n === "gozBandiEl")  // B11: elden sarkan pembe kedi göz bandı (lastiğinden tutulur)
    return (
      <g transform={`${tr} rotate(12)`}>
        <path d="M 0 0 Q -6 30 -4 52" stroke="#ff8fb3" strokeWidth={6} fill="none" />
        <g transform="translate(-4 90)">
          <path d="M -70 0 Q -72 -34 -36 -36 Q -18 -38 0 -28 Q 18 -38 36 -36 Q 72 -34 70 0 Q 72 34 36 34 Q 18 36 0 24 Q -18 36 -36 34 Q -72 34 -70 0 Z" fill="#ffb3cc" stroke={O} strokeWidth={4} />
          <path d="M -54 -28 L -42 -60 L -28 -32 Z M 54 -28 L 42 -60 L 28 -32 Z" fill="#ffb3cc" stroke={O} strokeWidth={3} />
          <path d="M -46 2 q 14 10 28 0 M 18 2 q 14 10 28 0" stroke="#6a2a50" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 0 -8 q -5 -6 -9 -2 q -2 4 9 11 q 11 -7 9 -11 q -4 -4 -9 2 Z" fill="#ff5f8f" />
        </g>
      </g>
    );
  if (n === "kremTup")  // B11 P2: akne kremi tüpü (orijin = kavrama), ucu yukarı-içe
    return (
      <g transform={`${tr} rotate(-30)`}>
        <path d="M -18 40 L -18 -50 Q -18 -60 -8 -64 L 8 -64 Q 18 -60 18 -50 L 18 40 Z" fill="#f4f0e8" stroke={O} strokeWidth={3} />
        <rect x={-16} y={-30} width={32} height={40} fill="#7ac0a8" />
        <rect x={-9} y={-84} width={18} height={22} rx={3} fill="#3a9a7a" stroke={O} strokeWidth={2.5} />
        <path d="M -20 40 L 20 40 L 16 54 L -16 54 Z" fill="#e8e0d0" stroke={O} strokeWidth={2.5} />
      </g>
    );
  // B10,5 makyaj aletleri: orijin = kavrama; uç YUKARI (yerel -y)
  if (n === "toka")
    return (<g transform={tr}><ellipse cx={0} cy={-18} rx={34} ry={22} fill="none" stroke="#ff8fb3" strokeWidth={18} />{new Array(10).fill(0).map((_, i) => { const a = (i / 10) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 34} cy={-18 + Math.sin(a) * 22} r={7} fill="#ffb3cc" stroke={O} strokeWidth={1.5} />; })}</g>);
  if (n === "sunger")
    return (<g transform={tr}><path d="M 0 -150 Q 46 -96 44 -40 Q 40 0 0 4 Q -40 0 -44 -40 Q -46 -96 0 -150 Z" fill="#ff9fbf" stroke={O} strokeWidth={4} /><path d="M 0 -150 Q 30 -120 34 -96 Q 10 -104 -2 -100 Q -14 -126 0 -150 Z" fill="#e8b88e" /><ellipse cx={-14} cy={-60} rx={8} ry={20} fill="#ffffff" opacity={0.35} /></g>);
  if (n === "pudraFirca" || n === "farFirca") {
    const b = n === "pudraFirca";
    return (<g transform={tr}><rect x={-7} y={-90} width={14} height={110} rx={6} fill="#2a2030" stroke={O} strokeWidth={3} /><rect x={-9} y={-112} width={18} height={26} fill="#d8c090" stroke={O} strokeWidth={2.5} />
      <path d={b ? "M -9 -112 Q -40 -150 -30 -190 Q 0 -214 30 -190 Q 40 -150 9 -112 Z" : "M -8 -112 Q -16 -136 -8 -158 Q 0 -166 8 -158 Q 16 -136 8 -112 Z"} fill={b ? "#6a4a3a" : "#c88a9a"} stroke={O} strokeWidth={3} />
      <path d={b ? "M -26 -186 Q 0 -206 26 -186" : "M -6 -156 Q 0 -162 6 -156"} stroke={b ? "#f2d8c8" : "#ffd0dc"} strokeWidth={b ? 8 : 4} fill="none" opacity={0.8} /></g>);
  }
  if (n === "eyeliner" || n === "kasKalemi")
    return (<g transform={tr}><path d={`M -7 20 L -7 -110 L 0 ${n === "eyeliner" ? -138 : -128} L 7 -110 L 7 20 Z`} fill={n === "eyeliner" ? "#1a1418" : "#8a5a3a"} stroke={O} strokeWidth={3} /><path d={`M -2 -120 L 0 ${n === "eyeliner" ? -138 : -128} L 2 -120 Z`} fill={n === "eyeliner" ? "#000" : "#3a2418"} /><rect x={-8} y={-20} width={16} height={6} fill="#d8c090" /></g>);
  if (n === "rimel")
    return (<g transform={tr}><rect x={-8} y={-60} width={16} height={80} rx={6} fill="#1a1418" stroke={O} strokeWidth={3} /><rect x={-2} y={-104} width={4} height={46} fill="#8a8a90" /><g>{new Array(9).fill(0).map((_, i) => <path key={i} d={`M -9 ${-104 - i * 4} L 9 ${-106 - i * 4}`} stroke="#140c10" strokeWidth={3} />)}</g></g>);
  if (n === "ruj")
    return (<g transform={tr}><rect x={-12} y={-50} width={24} height={70} rx={3} fill="#d8b050" stroke={O} strokeWidth={3} /><rect x={-10} y={-62} width={20} height={14} fill="#c8a040" stroke={O} strokeWidth={2} /><path d="M -8 -62 L -8 -84 L 8 -96 L 8 -62 Z" fill="#c41e3a" stroke={O} strokeWidth={2.5} /><path d="M -4 -66 L -4 -84" stroke="#ff6a80" strokeWidth={2} /></g>);
  if (n === "cay")  // B11: ince belli cam çay bardağı (tavşan kanı çay, cam kenarı, parlama, ince buhar)
    return (
      <g transform={tr}>
        <path d="M -17 -64 Q -19 -44 -9 -30 Q -17 -14 -14 4 L 14 4 Q 17 -14 9 -30 Q 19 -44 17 -64 Z" fill="#ffffff" fillOpacity={0.28} />
        <path d="M -16 -54 Q -17 -42 -8 -30 Q -15 -14 -12 0 L 12 0 Q 15 -14 8 -30 Q 17 -42 16 -54 Z" fill="#a8341a" fillOpacity={0.9} />
        <ellipse cx={0} cy={-54} rx={16} ry={3.5} fill="#c8542a" />
        <path d="M -17 -64 Q -19 -44 -9 -30 Q -17 -14 -14 4 L 14 4 Q 17 -14 9 -30 Q 19 -44 17 -64" fill="none" stroke="#6a5a58" strokeWidth={2.4} strokeLinejoin="round" />
        <ellipse cx={0} cy={-64} rx={17} ry={4} fill="none" stroke="#8a7a78" strokeWidth={2} />
        <path d="M -12 -58 Q -14 -44 -6 -33" stroke="#ffffff" strokeWidth={3} opacity={0.7} fill="none" strokeLinecap="round" />
        <path d="M -9 -20 Q -11 -10 -9 -2" stroke="#ffffff" strokeWidth={2.5} opacity={0.55} fill="none" strokeLinecap="round" />
        <rect x={-15} y={2} width={30} height={5} rx={2} fill="#d8d0cc" stroke="#6a5a58" strokeWidth={1.5} />
        <path d="M -4 -72 q -6 -10 0 -20 q 6 -10 0 -20" stroke="#ffffff" strokeWidth={3} opacity={0.22} fill="none" strokeLinecap="round" />
        <path d="M 6 -74 q 5 -8 0 -16" stroke="#ffffff" strokeWidth={2.5} opacity={0.18} fill="none" strokeLinecap="round" />
      </g>
    );
  if (n === "pano")  // B11 P2: doktorun dosya panosu (kıskaçlı, hasta formu); orijin = kavrama (sol alt köşe)
    return (
      <g transform={`${tr} rotate(-8)`}>
        <rect x={-10} y={-150} width={120} height={160} rx={8} fill="#8a6a4a" stroke={O} strokeWidth={4} />
        <rect x={2} y={-136} width={96} height={136} fill="#fbfbf6" stroke="#b8b8b0" strokeWidth={2} />
        {[-110, -96, -82, -60, -46, -32, -18].map((y, i) => <path key={i} d={`M 12 ${y} H ${i === 3 ? 60 : 88}`} stroke="#8a8a9a" strokeWidth={3} />)}
        <rect x={30} y={-158} width={40} height={22} rx={5} fill="#c8ccd0" stroke={O} strokeWidth={3} />
      </g>
    );
  if (n === "maske")  // B11 P1: elde oksijen maskesi (şeffaf yeşilimsi), altında rezervuar torbası, boğumlu hortum; orijin = kavrama (maskenin kenarı)
    return (
      <g transform={tr}>
        <path d="M 6 30 Q 30 70 22 120 Q 16 150 36 170" stroke="#3e7a6a" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M 6 30 Q 30 70 22 120 Q 16 150 36 170" stroke="#d4eee4" strokeWidth={9} fill="none" strokeDasharray="2.5 5" strokeLinecap="round" />
        <path d="M -30 36 Q -40 70 -26 96 Q -4 108 14 92 Q 22 64 8 36 Z" fill="#d8f0e4" fillOpacity={0.55} stroke="#5a9a86" strokeWidth={3} />
        <path d="M 0 -58 Q 40 -54 50 -16 Q 48 26 0 40 Q -48 26 -50 -16 Q -40 -54 0 -58 Z" fill="#bfe6d6" fillOpacity={0.5} stroke="#3e7a6a" strokeWidth={4.5} />
        <path d="M 0 -50 Q 32 -46 42 -16 Q 40 18 0 30 Q -40 18 -42 -16 Q -32 -46 0 -50 Z" fill="none" stroke="#e8fff6" strokeWidth={2.5} opacity={0.7} />
        <path d="M -24 -36 Q -32 -14 -20 12" stroke="#ffffff" strokeWidth={5} opacity={0.75} fill="none" strokeLinecap="round" />
        <rect x={-12} y={30} width={24} height={16} rx={5} fill="#8fc4b0" stroke="#3e7a6a" strokeWidth={3} />
        <path d="M -50 -16 Q -90 -40 -120 -20" stroke="#eef2f0" strokeWidth={5} fill="none" />
      </g>
    );
  if (n === "telefonArka")  // B17 (genel): dik tutulan telefonun ARKASI (ekran oyuncuya); kenarlardan ekran ışığı taşar, kamera adası. Orijin = kavrama
    return (<g transform={tr}><rect x={-26} y={-98} width={52} height={96} rx={9} fill="#2e323a" stroke={O} strokeWidth={3} /><rect x={-19} y={-90} width={18} height={22} rx={5} fill="#22252b" stroke="#111" strokeWidth={1.5} /><circle cx={-13.5} cy={-84} r={3.2} fill="#0b0c0f" stroke="#5a606a" strokeWidth={0.8} /><circle cx={-6.5} cy={-75} r={3.2} fill="#0b0c0f" stroke="#5a606a" strokeWidth={0.8} /><path d="M -26 -90 L -26 -10" stroke="#cfe6ff" strokeWidth={2} opacity={0.55} /><path d="M 26 -90 L 26 -10" stroke="#cfe6ff" strokeWidth={2} opacity={0.4} /><rect x={-24} y={-96} width={6} height={88} rx={3} fill="#ffffff" opacity={0.08} />
      {/* kavrayan el (ten verilince): parmaklar telefonun SIRTINDA dış kenardan içeri yatar (arkadan bakan kamera parmak sırtlarını görür),
          başparmak ucu iç kenardan (ekran tarafından) taşar; el havada kalmaz */}
      {ten ? <g transform={ayna ? "scale(-1 1)" : undefined}>
        {[-46, -33, -20, -8].map((yy, i) => <rect key={i} x={-31} y={yy} width={i === 3 ? 14 : 19 - Math.abs(i - 1.2) * 1.5} height={11.5} rx={5.5} fill={ten} stroke={O} strokeWidth={2.4} />)}
        {[-46, -33, -20].map((yy, i) => <path key={`k${i}`} d={`M ${-22 + i} ${yy + 2} l 0 7.5`} stroke={O} strokeWidth={1} opacity={0.35} />)}
        <path d="M 22 -44 Q 31 -46 32 -36 Q 32 -28 24 -26 Z" fill={ten} stroke={O} strokeWidth={2.4} strokeLinejoin="round" />
      </g> : null}</g>);
  if (n === "telefon")  // B11: akıllı telefon (ekran ışıklı)
    return (<g transform={tr}><rect x={-24} y={-96} width={48} height={92} rx={8} fill="#1a1c22" stroke={O} strokeWidth={3} /><rect x={-20} y={-90} width={40} height={78} rx={4} fill="#8ab8e8" /><rect x={-20} y={-90} width={40} height={78} rx={4} fill="#ffffff" opacity={0.25} /></g>);
  if (n === "catal")  // B11: çatal (orijin = kavrama; uç yukarı), ucunda lokma
    return (
      <g transform={tr}>
        <rect x={-6} y={-10} width={12} height={70} rx={5} fill="#c8ccd0" stroke={O} strokeWidth={2.5} />
        <path d="M -14 -10 L -14 -54 M -5 -10 L -5 -58 M 5 -10 L 5 -58 M 14 -10 L 14 -54" stroke="#c8ccd0" strokeWidth={5} strokeLinecap="round" />
        <path d="M -16 -12 Q 0 -2 16 -12" stroke={O} strokeWidth={2.5} fill="none" />
        <ellipse cx={0} cy={-58} rx={16} ry={12} fill="#c88a40" stroke={O} strokeWidth={2.5} />
      </g>
    );
  if (n === "termos")  // B13 P5: annenin çay termosu (gövdesinden kavranır; paslanmaz çelik, kırmızı kapak)
    return (
      <g transform={tr}>
        <rect x={-26} y={-120} width={52} height={190} rx={14} fill="#b8c0c8" stroke={O} strokeWidth={3.5} />
        <rect x={-20} y={-112} width={10} height={170} rx={5} fill="#ffffff" opacity={0.45} />
        <rect x={-30} y={-160} width={60} height={44} rx={10} fill="#c0282a" stroke={O} strokeWidth={3.5} />
        <path d="M -26 -40 H 26 M -26 20 H 26" stroke="#7a828a" strokeWidth={2.5} />
      </g>
    );
  if (n === "telefonArka16")  // B15 (724-16): yatay tutulan telefonun ARKASI (ekran oyuncunun yüzüne); üst kenardan ekran ışığı taşar. Orijin = sağ uç kavrama
    return (
      <g transform={tr}>
        <rect x={-104} y={-27} width={114} height={54} rx={11} fill="#3a3f48" stroke={O} strokeWidth={3.5} />
        <rect x={-96} y={-21} width={30} height={30} rx={8} fill="#2a2e35" stroke={O} strokeWidth={2} />
        <circle cx={-87} cy={-12} r={4.5} fill="#0e1014" stroke="#6a7080" strokeWidth={1} />
        <circle cx={-75} cy={-12} r={4.5} fill="#0e1014" stroke="#6a7080" strokeWidth={1} />
        <circle cx={-87} cy={0} r={4.5} fill="#0e1014" stroke="#6a7080" strokeWidth={1} />
        <path d="M -98 -28 H 4" stroke="#cfe6ff" strokeWidth={3} opacity={0.75} />
      </g>
    );
  if (n === "anahtarlik")  // B15 aşama 2: market anahtarlığı (halka + 3 anahtar + yazısız kırmızı plastik etiket); orijin = halkayı tutan parmaklar
    return (
      <g transform={tr}>
        <circle cx={0} cy={6} r={9} fill="none" stroke="#9a9ea2" strokeWidth={3} />
        {[[-14, "#c9a640"], [0, "#b9bcc0"], [13, "#c9a640"]].map(([r, c], i) => (
          <g key={i} transform={`rotate(${r as number} 0 12)`}>
            <path d="M -6 14 a 8 8 0 1 1 12 0 L 3 18 L 3 50 L 7 50 L 7 54 L 3 54 L 3 58 L -3 58 L -3 18 Z" fill={c as string} stroke={O} strokeWidth={2} />
          </g>
        ))}
        <g transform="rotate(-40 0 12)"><rect x={-7} y={16} width={14} height={30} rx={4} fill="#c8282c" stroke={O} strokeWidth={2} /></g>
      </g>
    );
  if (n === "fenerKapali" || n === "fenerYuz")  // B14 (724-15): sönük fener (mercek koyu) / yüze dönük yanan fener (mercek yukarı-içe, parlar)
    return (
      <g transform={`${tr}${n === "fenerYuz" ? " rotate(-38)" : ""}`}>
        <rect x={-17} y={-110} width={34} height={150} rx={8} fill="#1e2024" stroke={O} strokeWidth={3} />
        <rect x={-23} y={-140} width={46} height={36} rx={8} fill="#2a2c32" stroke={O} strokeWidth={3} />
        <ellipse cx={0} cy={-140} rx={19} ry={6} fill={n === "fenerYuz" ? "#fffdf6" : "#55575c"} />
        {[0, 1, 2].map((i) => <rect key={i} x={-14} y={-80 + i * 26} width={28} height={6} rx={3} fill="#3a3c42" />)}
      </g>
    );
  if (n === "fener")  // B14: el feneri (gövdeden kavranır, mercek yukarıda); yanıkken mercek parlar
    return (
      <g transform={tr}>
        <rect x={-17} y={-110} width={34} height={150} rx={8} fill="#1e2024" stroke={O} strokeWidth={3} />
        <rect x={-23} y={-140} width={46} height={36} rx={8} fill="#2a2c32" stroke={O} strokeWidth={3} />
        <ellipse cx={0} cy={-140} rx={19} ry={6} fill="#fff2cc" />
        {[0, 1, 2].map((i) => <rect key={i} x={-14} y={-80 + i * 26} width={28} height={6} rx={3} fill="#3a3c42" />)}
      </g>
    );
  if (n === "altin")  // B13 P5: Cumhuriyet altını (başparmakla işaret parmağı arasında)
    return (
      <g transform={tr}>
        <circle cx={0} cy={-26} r={20} fill="#e8b830" stroke="#7a5a10" strokeWidth={3} />
        <circle cx={0} cy={-26} r={13} fill="none" stroke="#b88a18" strokeWidth={2} />
        <path d="M -9 -36 L -3 -40" stroke="#fff6c0" strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  if (n === "deste")  // B10 P4: bantlı deste (orijin = kavrayan el, destenin ortası)
    return (
      <g transform={tr}>
        {[10, 5, 0].map((dy, i) => <rect key={i} x={-56 + i * 2} y={-30 + dy} width={112} height={50} rx={3} fill={i === 2 ? "#4aa468" : "#3a8a56"} stroke="#1a4a2a" strokeWidth={3} />)}
        <rect x={-14} y={-31} width={28} height={52} fill="#e8e0c0" stroke="#5a5040" strokeWidth={2.5} />
        <ellipse cx={-34} cy={-5} rx={13} ry={11} fill="none" stroke="#1a4a2a" strokeWidth={2.5} opacity={0.6} />
      </g>
    );
  if (n === "su" || n === "suAcik" || n === "suYarim")  // B9 P2: pet su şişesi (el ortasından kavrar); suAcik: kapaksız; suYarim: yarıya inmiş
    return (
      <g transform={tr}>
        <path d="M -19 52 L -19 -46 Q -19 -60 -9 -68 L -8 -80 L 8 -80 L 9 -68 Q 19 -60 19 -46 L 19 52 Q 19 58 13 58 L -13 58 Q -19 58 -19 52 Z" fill="#d8eef8" fillOpacity={0.78} stroke={O} strokeWidth={4} />
        <path d={`M -17 ${n === "suYarim" ? 12 : -38} L 17 ${n === "suYarim" ? 12 : -38} L 17 52 Q 17 56 12 56 L -12 56 Q -17 56 -17 52 Z`} fill="#9ccbe8" opacity={0.75} />
        <rect x={-19} y={-18} width={38} height={30} fill="#2a7ad0" stroke={O} strokeWidth={2.5} />
        <path d="M -12 -4 Q 0 -12 12 -4" stroke="#ffffff" strokeWidth={3} fill="none" />
        <path d="M -11 -52 L -11 40" stroke="#ffffff" strokeWidth={4} opacity={0.6} strokeLinecap="round" />
        {n === "su" ? <rect x={-10} y={-92} width={20} height={14} rx={2} fill="#2a5ad8" stroke={O} strokeWidth={3} /> : <rect x={-8} y={-84} width={16} height={5} fill="#e8f4fa" stroke={O} strokeWidth={2} />}
      </g>
    );
  // B9 P3-6: özgün, stilize 200'lük (yeşil; gerçek banknotun kopyası değil: geometrik gül motifi + rakam)
  if (n === "para200" || n === "paraTek" || n === "paraYelpaze")
    return (
      <g transform={tr}>
        {(n === "paraTek" ? [0] : n === "para200" ? [-1, 0, 1, 2] : [-3, -2, -1, 0, 1, 2]).map((i) => (
          <g key={i} transform={`rotate(${n === "paraYelpaze" ? i * 13 : i * 3}) translate(${n === "paraYelpaze" ? 0 : i * 2} ${n === "paraYelpaze" ? 0 : -i * 3})`}>
            <g transform="translate(0 -38)">
              <rect x={-30} y={-46} width={60} height={92} rx={4} fill={i % 2 ? "#2f7f4c" : "#3a9058"} stroke={O} strokeWidth={3} />
              <rect x={-24} y={-40} width={48} height={80} rx={2} fill="none" stroke="#a8e0b8" strokeWidth={2} opacity={0.8} />
              <circle cx={0} cy={4} r={13} fill="none" stroke="#cdeed6" strokeWidth={2.5} />
              <path d="M 0 -9 L 4 0 L 13 4 L 4 8 L 0 17 L -4 8 L -13 4 L -4 0 Z" fill="#cdeed6" opacity={0.85} />
              <text x={0} y={-24} textAnchor="middle" fontSize={15} fontWeight={900} fontFamily="Arial, sans-serif" fill="#effff4">200</text>
            </g>
          </g>
        ))}
      </g>
    );
  if (n === "cuzdan")  // B9: kahverengi deri cüzdan (katlı)
    return (
      <g transform={tr}>
        <rect x={-34} y={-30} width={68} height={50} rx={8} fill="#5a3420" stroke={O} strokeWidth={3.5} />
        <path d="M -30 -8 H 30" stroke="#3a2010" strokeWidth={2.5} />
        <path d="M -28 -26 H 28" stroke="#8a5a38" strokeWidth={2} strokeDasharray="4 3" />
        <rect x={-22} y={-38} width={30} height={12} rx={2} fill="#2f6fd0" stroke={O} strokeWidth={2} />
      </g>
    );
  if (n === "zarf" || n === "mektupAcik")  // B13 P4: Sabri'nin zarfı (kırmızı mühürlü) / açılmış mektup (el yazısı satırlar)
    return (
      <g transform={tr}>
        {n === "zarf" ? <>
          <path d="M -42 -52 H 42 V -2 H -42 Z" fill="#f4eddc" stroke={O} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -42 -52 L 0 -24 L 42 -52" stroke={O} strokeWidth={2.5} fill="none" />
          <circle cx={0} cy={-24} r={7} fill="#a82218" stroke={O} strokeWidth={2} />
        </> : <>
          <path d="M -40 -96 H 40 V 4 H -40 Z" fill="#fbf7ea" stroke={O} strokeWidth={3} strokeLinejoin="round" />
          {[-80, -66, -52, -38, -24, -10].map((y, i) => <path key={i} d={`M -30 ${y} q 8 -4 16 0 t 16 0 t 16 0 t ${i % 2 ? 6 : 14} 0`} stroke="#2a3a7a" strokeWidth={2.2} fill="none" />)}
        </>}
      </g>
    );
  if (n === "kart" || n === "kartKirik")  // B9: kredi kartı (kirik: bir köşesi ısırılmış, diş izi)
    return (
      <g transform={tr}>
        <path d={n === "kart" ? "M -34 -44 H 34 V -2 H -34 Z" : "M -34 -44 H 8 Q 12 -36 18 -40 Q 22 -30 28 -34 Q 30 -24 34 -26 V -2 H -34 Z"} fill="#1e2f6a" stroke={O} strokeWidth={3} strokeLinejoin="round" />
        <rect x={-26} y={-34} width={14} height={11} rx={2} fill="#e8c860" stroke="#8a6a20" strokeWidth={1.5} />
        <path d="M -26 -14 H 20" stroke="#c8d0e8" strokeWidth={3} strokeDasharray="5 3" />
        <path d="M -34 -40 L 34 -6" stroke="#ffffff" strokeWidth={5} opacity={0.12} />
      </g>
    );
  if (n === "pence")  // B9 P6: altına dönmüş uzun tırnaklar (dört parmak ucu, kıvrık)
    return (
      <g transform={tr}>
        {[-14, -5, 4, 13].map((x, i) => (
          <g key={i} transform={`translate(${x} 4) rotate(${(i - 1.5) * 9})`}>
            <path d="M -4 0 Q -6 22 2 40 Q 4 22 4 0 Z" fill="#e8b830" stroke="#5a3a08" strokeWidth={2.2} />
            <path d="M -1 6 Q -2 20 1 32" stroke="#fff2b0" strokeWidth={1.6} fill="none" opacity={0.9} />
          </g>
        ))}
      </g>
    );
  if (n === "kolSaati")  // B9 P4: bilekte gümüş kol saati (kadran yukarı)
    return (
      <g transform={tr}>
        <rect x={-22} y={-34} width={44} height={14} rx={3} fill="#9aa2aa" stroke={O} strokeWidth={2.5} />
        <circle cx={0} cy={-27} r={14} fill="#e8eef2" stroke="#5a6470" strokeWidth={4} />
        <path d="M 0 -27 L 0 -36 M 0 -27 L 6 -24" stroke={O} strokeWidth={2} strokeLinecap="round" />
        <circle cx={-5} cy={-32} r={3} fill="#ffffff" opacity={0.9} />
      </g>
    );
  if (n === "kumanda")  // B9 P2: TV kumandası (avuçta, ucu ileri-yukarı)
    return (
      <g transform={tr}>
        <rect x={-11} y={-78} width={22} height={92} rx={7} fill="#1c1d21" stroke={O} strokeWidth={3} />
        <circle cx={0} cy={-64} r={4.5} fill="#c82a2a" />
        {[-50, -38, -26].map((yy) => <g key={yy}><circle cx={-5} cy={yy} r={2.6} fill="#5a5c62" /><circle cx={5} cy={yy} r={2.6} fill="#5a5c62" /></g>)}
        <path d="M -8 -76 L 8 -76" stroke="#6a6c72" strokeWidth={2} />
      </g>
    );
  if (n === "kapak")  // B9 P2: şişe kapağı (parmaklar arasında)
    return (
      <g transform={tr}>
        <rect x={-10} y={-26} width={20} height={14} rx={2} fill="#2a5ad8" stroke={O} strokeWidth={3} />
      </g>
    );
  if (n === "corap")
    return (
      <g transform={tr}>
        <path d="M -14 -60 L 14 -60 L 16 10 Q 18 34 48 40 Q 62 46 56 60 Q 30 70 0 58 Q -16 50 -16 20 Z" fill="#f2efe6" stroke={O} strokeWidth={4} />
        {[-44, -30].map((yy) => <path key={yy} d={`M -14 ${yy} H 14`} stroke="#d8503a" strokeWidth={6} />)}
        <path d="M 30 52 Q 44 52 52 48" stroke="#c8c0b0" strokeWidth={3} fill="none" />
      </g>
    );
  if (n === "gomlek")
    return (
      <g transform={tr}>
        <path d="M -60 -40 Q -20 -70 30 -50 Q 70 -30 58 10 Q 40 50 -10 46 Q -60 40 -66 0 Z" fill="#7ab0d8" stroke={O} strokeWidth={4} />
        <path d="M -30 -20 Q 0 0 30 -14 M -20 20 Q 10 30 34 14" stroke="#5a8ab0" strokeWidth={4} fill="none" />
      </g>
    );
  if (n === "kot")
    return (
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${(s * 0.78).toFixed(3)} ${s.toFixed(3)})`}>
        <path d="M -50 -90 L 50 -90 L 58 80 L 12 84 L 2 -10 L -8 84 L -56 80 Z" fill="#34466a" stroke={O} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -50 -74 H 50" stroke="#d8a860" strokeWidth={3} strokeDasharray="8 5" />
        <path d="M 14 -60 L 46 -60 L 44 -24 L 30 -16 L 16 -24 Z" fill="#3c5078" stroke={O} strokeWidth={3} />
      </g>
    );
  if (n === "pijama")
    return (
      <g transform={tr}>
        <path d="M -60 -50 L -20 -60 Q 0 -48 20 -60 L 60 -50 L 80 -20 L 52 -8 L 48 50 L -48 50 L -52 -8 L -80 -20 Z" fill="#e8a0b8" stroke={O} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={0} cy={8} r={16} fill="#f2a25a" stroke={O} strokeWidth={2} />
      </g>
    );
  if (n === "pantolon")
    return (
      <g transform={tr}>
        <path d="M -40 -60 L 40 -60 L 48 60 L 10 62 L 0 -5 L -10 62 L -48 60 Z" fill="#b8a0d0" stroke={O} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  if (n === "tabak")
    return (
      <g transform={tr}>
        <ellipse cx={0} cy={0} rx={70} ry={22} fill="#ffffff" stroke={O} strokeWidth={4} />
        <ellipse cx={0} cy={-2} rx={46} ry={13} fill="#f2f0ea" />
      </g>
    );
  if (n === "zeytin")
    return (
      <g transform={tr}>
        <ellipse cx={0} cy={-16} rx={10} ry={8} fill="#2a2228" stroke="#000" strokeWidth={1.5} />
        <circle cx={-3} cy={-19} r={2.5} fill="#ffffff" opacity={0.5} />
      </g>
    );
  if (n === "isaret")  // dik işaret parmağı (azar, sayma)
    return (
      <g transform={tr}>
        <path d="M 0 0 L 0 -66" stroke={O} strokeWidth={22} strokeLinecap="round" />
        <path d="M 0 0 L 0 -66" stroke="#f0c8a8" strokeWidth={15} strokeLinecap="round" />
      </g>
    );
  if (n === "basparmakArka")  // B8 P2: omzun üstünden arkayı gösteren başparmak (yumruk + kadraj sağına-yukarı başparmak)
    return (
      <g transform={`${tr} scale(1.2)`}>
        <path d="M 2 -10 Q 18 -34 34 -58" stroke={O} strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M 2 -10 Q 18 -34 34 -58" stroke="#f0c8a8" strokeWidth={17} strokeLinecap="round" fill="none" />
        <ellipse cx={33} cy={-55} rx={4.5} ry={5.5} fill="#f8e0d0" />
      </g>
    );
  if (n === "iki")  // iki parmak (sayma: 2)
    return (
      <g transform={tr}>
        {[-12, 12].map((dx) => <g key={dx}><path d={`M ${dx} 0 L ${dx * 1.6} -62`} stroke={O} strokeWidth={20} strokeLinecap="round" /><path d={`M ${dx} 0 L ${dx * 1.6} -62`} stroke="#f0c8a8" strokeWidth={13} strokeLinecap="round" /></g>)}
      </g>
    );
  if (n === "parmak")  // dik işaret parmağı (böcek anteni)
    return (
      <g transform={tr}>
        <path d="M 0 0 L 0 -62" stroke={O} strokeWidth={22} strokeLinecap="round" />
        <path d="M 0 0 L 0 -62" stroke="#f0c8a8" strokeWidth={15} strokeLinecap="round" />
        <path d="M 0 -64 q 10 -30 30 -40" stroke={O} strokeWidth={4} fill="none" />
        <circle cx={32} cy={-106} r={6} fill={O} />
      </g>
    );
  if (n === "kalem")  // B8: tükenmez kalem (el içinde, uç aşağıda)
    return (
      <g transform={tr}>
        <path d="M 0 10 L 0 -92" stroke={O} strokeWidth={13} strokeLinecap="round" />
        <path d="M 0 4 L 0 -92" stroke="#f2f2f0" strokeWidth={8} strokeLinecap="round" />
        <path d="M 0 -76 L 0 -94" stroke="#2a4aa8" strokeWidth={9} strokeLinecap="round" />
        <path d="M 0 8 L 0 22" stroke="#8a8e94" strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  if (n === "deste" || n === "para")
    return (
      <g transform={tr}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-40} y={-20 - i * (n === "deste" ? 5 : 1.5)} width={80} height={40} rx={4} fill={i % 2 ? "#86c096" : "#7ab88a"} stroke={O} strokeWidth={3} />)}
        <circle cx={0} cy={-20 - (n === "deste" ? 20 : 6)} r={9} fill="none" stroke="#3a7a4a" strokeWidth={3} />
        {n === "deste" ? <rect x={-9} y={-46} width={18} height={66} fill="#e8d8b0" stroke={O} strokeWidth={2} /> : null}
      </g>
    );
  return null;
};

/* ------------------------------------------------------------------ bir karakter (rig + IK kollar + eşyalar) */
export type KarCiz = { govde: React.ReactNode; on: React.ReactNode };
const hexRgb = (h: string): number[] => { const x = h.replace("#", ""); const v = x.length === 3 ? x.split("").map((c) => c + c).join("") : x; return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16)); };
/** iki rengi karıştır (B10 hayalet dönüşümü) */
export const renkKar = (a: string, b: string, k: number): string => {
  if (k <= 0.001) return a;
  const A = hexRgb(a), B = hexRgb(b), u = Math.min(1, k);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join("");
};
/**
 * UZUV DENETİMİ (opt-in: inputProps.uzuvDenetim). IK kolun her karesinde ölçer ve sorunluysa konsola yazar:
 * üst kol / ön kol boyu tasarım boyundan %15+ saparsa (lastik kol), el hedefe yetişmiyorsa (kol kısa kaldı).
 * tools/kareler.mjs --denetim bunları toplar. Omuz kopması artık yapısal olarak olamaz (omuzRig).
 */
let DENETIM: boolean | null = null;
/** B19 (kullanıcı: "dirsekten tuhaf"): önden kolda dirsek, hem omuzdan hem elden daha İÇERİDE (gövdenin önünden karşı tarafa
 *  kırılmış, ön kol geri dönüyor) ise ters. L kolu ekranın solunda (dış = -x), R sağda (dış = +x). */
const dirsekTers = (side: string, S0: V2, E: V2, H: V2, S: number) => {
  const dis = side === "L" ? -1 : 1, pay = 14 * S;
  return dis * E[0] < Math.min(dis * S0[0], dis * H[0]) - pay;
};
const uzuvDenetle = (id: string, t: number, side: string, S0: V2, E: V2, H: V2, T: V2, L1: number, L2: number, S: number, onden = false) => {
  if (DENETIM === null) { try { DENETIM = !!(getInputProps() as { uzuvDenetim?: boolean }).uzuvDenetim; } catch { DENETIM = false; } }
  if (!DENETIM) return;
  const ust = Math.hypot(E[0] - S0[0], E[1] - S0[1]) / L1, alt = Math.hypot(H[0] - E[0], H[1] - E[1]) / L2, ulas = Math.hypot(T[0] - H[0], T[1] - H[1]) / S;
  const s: string[] = [];
  // önden kol (kameraya uzanan) kasıtlı kısalır: yalnız UZAMA hatadır
  if ((!onden && ust < 0.85) || ust > 1.15) s.push(`ust_kol=${ust.toFixed(2)}`);
  if ((!onden && alt < 0.85) || alt > 1.15) s.push(`on_kol=${alt.toFixed(2)}`);
  if (ulas > 8) s.push(`el_hedefe_yetismiyor=${ulas.toFixed(0)}`);
  if (dirsekTers(side, S0, E, H, S)) s.push(`dirsek_ters(capraz) S=${S0.map((v) => v.toFixed(0))} E=${E.map((v) => v.toFixed(0))} H=${H.map((v) => v.toFixed(0))} T=${T.map((v) => v.toFixed(0))}`);
  if (s.length) console.log(`[UZUV] ${id} t=${t.toFixed(2)} ${side} ${s.join(" ")}`);
};

export const karakter = (id: string, q: Prm | undefined, tg: number, f: number, fps: number, t0f: number): KarCiz | null => {
  if (!q) return null;
  let look = castById(id);
  // 7/24 B10: hayalete dönüşüm [t, göz, saç, ten, dudak, kolye, yüzen saç, elbise] (opt-in)
  const hy = q.hayalet ? kfDuz(q.hayalet, tg, [0, 0, 0, 0, 0, 0, 0]) : null;
  if (hy && hy.some((v) => v > 0.001)) {
    const [hg, hs, ht, hd, hk, , he] = hy;
    look = {
      ...look, iris: renkKar(look.iris, "#0a080c", Math.min(1, hg * 2)), skin: renkKar(look.skin, "#dfe5e8", ht), skinShade: renkKar(look.skinShade, "#aab6c0", ht), blush: ht > 0.4 ? false : look.blush,
      hair: { ...look.hair, color: renkKar(look.hair.color, "#f3f4f2", hs), shade: renkKar(look.hair.shade, "#c9ced4", hs) },
      outfit: { ...look.outfit, top: renkKar(look.outfit.top, "#6e5a62", he ?? 0), topShade: renkKar(look.outfit.topShade, "#4e4048", he ?? 0), bottom: look.outfit.type === "dress" ? renkKar(look.outfit.bottom, "#dfe5e8", ht) : look.outfit.bottom },
      makyaj: look.makyaj ? { ...look.makyaj, ruj: look.makyaj.ruj ? renkKar(look.makyaj.ruj, "#80848a", hd) : look.makyaj.ruj, far: look.makyaj.far ? renkKar(look.makyaj.far, "#3a3848", ht) : look.makyaj.far } : look.makyaj,
      kolye: look.kolye ? renkKar(look.kolye, "#8a8a5a", Math.min(1, hk * 1.4)) : look.kolye,
    };
  }
  // B11 P2: iris rengi geçersiz kılma (POV'da ışıkla maviye dönen gözler): iris [[t, renk|null]]
  if (q.iris) { const ir = basamak<string | null>(q.iris, tg, null); if (ir) look = { ...look, iris: ir }; }
  // B12 P1: ayakkabı/terlik geçersiz kılma (q.terlik = renk)
  if (q.terlik) look = { ...look, terlik: q.terlik as string };
  if (q.lookEk && (!q.lookEkAra || aralik(q.lookEkAra, tg))) look = { ...look, ...(q.lookEk as Partial<Look>) };   // B18 P3: q.lookEkAra [[t0,t1]] verilirse ek yalnız o aralıklarda (ör. kayıttaki tekinsiz hâl)   // B16 P2 (genel, opt-in): sahneye özel görünüş eki (gozAltiYok, allikK ...)
  // CANLILIK (opt-in, q.yay = güç ~1): hareket anahtarları hazırlık + aşma eğrisiyle; saç yaylı takip; ezilme/uzama
  const yay = (q.yay as number | undefined) ?? 0;
  const kf = (k: KF | undefined, t: number, def: number[]) => (yay ? kfYay(k, t, def, yay) : kfDuz(k, t, def));
  const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
  const kfD1 = (k: KF | undefined, t: number, d: number) => kfDuz(k, t, [d])[0];
  const [x0, y, size] = kfDuz(q.yer, tg, [540, 1850, 1200]);   // konum yaysız: yay aşması yürürken zıplatıyordu (kullanıcı: "yaylana yaylana")
  if (size <= 1) return null;
  const S = size / 1000;
  // DOĞAL DURUŞ (B13, opt-in q.dogal = güç ~1): ayakta dururken ağırlık yavaşça bir ayaktan ötekine geçer (kalça o yana kayar,
  // yük almayan bacak hafif açılır, gövde ters yöne eğilir), baş ve bakış küçük kıpırtılar yapar, eller donmaz.
  // Yürürken/koşarken/otururken kapalı; yürüyüş bitince 0,6 sn'de yumuşakça başlar. q.bacakRot verilmişse bacaklara dokunmaz.
  let dg = (q.dogal as number | undefined) ?? 0;
  if (dg && q.dogalAra && !aralik(q.dogalAra, tg)) dg = 0;
  if (dg && (aralik(q.yuru, tg) || aralik(q.kos, tg) || aralik(q.otur, tg))) dg = 0;
  if (dg) {
    let uz = 9;
    for (const [a, b] of [...((q.yuru ?? []) as number[][]), ...((q.otur ?? []) as number[][])]) { if (tg >= b) uz = Math.min(uz, tg - b); if (tg < a) uz = Math.min(uz, a - tg); }
    dg *= Math.min(1, uz / 0.6);
  }
  const tohum = (id.length * 1.7 + (id.charCodeAt(0) % 7)) % 6.28;
  const agirlik = dg ? Math.tanh(2.4 * Math.sin((2 * Math.PI * tg) / (5.2 + (tohum % 2.5)) + tohum)) : 0;   // -1 sol ayak .. +1 sağ ayak
  const kalcaX = 12 * S * agirlik * dg;
  const x = x0 + kalcaX;
  const left = x - 200 * S, top = y - 980 * S;
  const piv: V2 = [x, y];
  // B17 P2 (GENEL, q.titre 0..1): gövdede mikro titreme (korku); baştaki titreme rig'de
  const titreG = q.titre ? kfD1(q.titre, tg, 0) : 0;
  const egil = kf1(q.egil, tg, 0) - 2 * agirlik * dg + titreG * (0.35 * Math.sin(tg * 21.7) + 0.2 * Math.sin(tg * 33.1 + 1));
  const [lx0, ly0, yaw] = kf(q.bak, tg, [0, 0, 0]);
  const lx = lx0 + 0.035 * dg * Math.sin(tg * 0.83 + tohum), ly = ly0 + 0.025 * dg * Math.sin(tg * 0.61 + tohum * 2);
  const dogalTilt = dg ? 2.2 * dg * Math.sin((2 * Math.PI * tg) / 6.7 + tohum * 1.3) + 1.8 * agirlik * dg : 0;
  const dogalBacak: [number, number] | undefined = dg && !q.bacakRot ? (() => {
    const a = (Math.atan2(kalcaX / S, 350) * 180) / Math.PI;
    return [a + 4.5 * dg * Math.max(0, agirlik), a - 4.5 * dg * Math.max(0, -agirlik)];
  })() : undefined;
  const emo = basamak<string>(q.duygu, tg, "notr") as Emotion;
  // B17 P2 (GENEL, opt-in q.duyguGecis = sn): duygu değişimi yumuşak (yüz parametreleri ara değerlenir; hazırlık yok, yumuşak giriş-çıkış)
  let duyguOnce: Emotion | undefined, duyguK: number | undefined;
  if (q.duyguGecis && q.duygu) {
    const dg0 = q.duyguGecis as number;
    let son = -1;
    (q.duygu as [number, string][]).forEach(([a], i) => { if (tg >= a) son = i; });
    if (son > 0) {
      const u = (tg - (q.duygu as [number, string][])[son][0]) / dg0;
      if (u < 1) { duyguOnce = (q.duygu as [number, string][])[son - 1][1] as Emotion; duyguK = u * u * (3 - 2 * u); }
    }
  }
  // konuşma: manifest ağız işaretleri (sahne zamanında başlar)
  let speech: { cues: MouthCue[]; from: number; t?: number } | undefined;
  for (const k of q.konus ?? []) {
    const bas = k.t as number, cues = k.cues as MouthCue[];
    const son = bas + (cues.length ? cues[cues.length - 1].t + 0.3 : 0);
    if (tg >= bas && tg < son) speech = { cues, from: t0f + Math.round(bas * fps), t: tg - bas };   // ağız hikâye zamanından (bölünmüş vuruşlarda da doğru)
  }
  const ozelL = !!q.elL && aralik(q.elLara ?? [[-1e9, 1e9]], tg), ozelR = !!q.elR && aralik(q.elRara ?? [[-1e9, 1e9]], tg);
  const kolL = kf(q.kolL, tg, [6, 0]), kolR = kf(q.kolR, tg, [6, 0]);
  const armL: ArmPose = { upper: kolL[0], fore: kolL[1] }, armR: ArmPose = { upper: kolR[0], fore: kolR[1] };
  const kolGizle = ozelL && ozelR ? "ikisi" : ozelL ? "l" : ozelR ? "r" : undefined;
  const parmak = kfD1(q.parmakUcu, tg, 0);
  // ezilme (+) / uzama (-): ayak noktasından, alan korunur (sx·sy ≈ 1)
  const ez = q.ezil ? kfDuz(q.ezil, tg, [0])[0] : 0;
  const ezY = 1 - ez, ezX = 1 / Math.max(0.5, ezY);
  // saç takibi: baş (yatay konum + eğilme + yatma) hareket edince saç geriden gelir, sallanıp durur
  const sacEk = yay ? yaySim((tt) => kf(q.yer, tt, [540])[0] / S * 0.35 + kf(q.egil, tt, [0])[0] * 2.2 + kf(q.tilt, tt, [0])[0] * 1.6 + kf(q.bak, tt, [0, 0, 0])[2] * 40, tg, q.sacSert ?? 70, q.sacSonum ?? 7) * -1.2 * (q.sacGuc ?? 1) : 0;   // B13: sacGuc/sacSert/sacSonum: dansta momentumlu saç
  const tf = [egil ? `rotate(${egil}deg)` : "", ez ? `scale(${ezX.toFixed(4)}, ${ezY.toFixed(4)})` : ""].join(" ").trim() || undefined;
  const rigPoz: Pose = {
        emotion: emo, lookX: lx, lookY: ly, yaw, tilt: kf1(q.tilt, tg, 0) + dogalTilt, armL: q.jest ? undefined : armL, armR: q.jest ? undefined : armR, kolGizle,
        eyesClosed: q.goz ? kfD1(q.goz, tg, 0) || undefined : undefined, gozSok: q.gozSok ? kfD1(q.gozSok, tg, 0) || undefined : undefined,
        speech: aralik(q.kikir, tg) ? undefined : speech, talk: aralik(q.kikir, tg) || (!speech && aralik(q.agzi, tg)) ? [[f - 2, f + 2]] : undefined,
        hideLegs: q.bacakYok ? aralik(q.bacakYok, tg) || undefined : undefined, body: aralik(q.yuru, tg) ? "walk" : aralik(q.kos, tg) ? "kos" : aralik(q.otur, tg) ? "sit" : undefined, bacakUst: q.bacakUst ? kfD1(q.bacakUst, tg, 0) || undefined : undefined, tears: Array.isArray(q.tears) ? kfD1(q.tears as KF, tg, 0) : q.tears, sacDagin: q.sacDagin, seed: id.length * 7,
        gesture: q.jest ? (basamak<string | null>(q.jest, tg, null) ?? undefined) as never : undefined,
        sweat: aralik(q.ter, tg) || undefined, pale: q.solgun ? kfD1(q.solgun, tg, 0) || undefined : undefined,
        yutkun: q.yutkun ? kfD1(q.yutkun, tg, 0) || undefined : undefined, breath: q.nefes ? kfD1(q.nefes, tg, 1) : undefined,
        omuzDus: q.omuzDus ? kfD1(q.omuzDus, tg, 0) || undefined : undefined, omuzKalk: q.omuzKalk ? kfD1(q.omuzKalk, tg, 0) || undefined : undefined,
        titre: q.titre ? kfD1(q.titre, tg, 0) || undefined : undefined, nefesKesik: q.nefesKesik ? kfD1(q.nefesKesik, tg, 0) || undefined : undefined,
        duyguOnce, duyguK, yasGercek: q.yasGercek ? true : undefined, dudakTitre: q.dudakTitre ? kfD1(q.dudakTitre, tg, 0) || undefined : undefined, taklit: q.taklit ? kfD1(q.taklit, tg, 0) || undefined : undefined, tekKas: q.tekKas ? kfD1(q.tekKas, tg, 0) || undefined : undefined,
        parilti: q.parilti ? (kfDuz(q.parilti, tg, [0, 0]) as [number, number]) : undefined, gozKis: q.gozKis ? (kfDuz(q.gozKis, tg, [0, 0]) as [number, number]) : undefined,
        sacEk: sacEk ? Math.max(-40 * (q.sacGuc ?? 1), Math.min(40 * (q.sacGuc ?? 1), sacEk)) : undefined,
        yerOtur: q.yerOtur ? kfD1(q.yerOtur, tg, 0) || undefined : undefined,
        bosGoz: q.bosGoz ? kfD1(q.bosGoz, tg, 0) || undefined : undefined, sirit: q.sirit ? kfDuz(q.sirit, tg, [0])[0] || undefined : undefined, mumParlak: q.mumParlak ? kfD1(q.mumParlak, tg, 0) || undefined : undefined,
        cigne: q.cigneAra && aralik(q.cigneAra, tg) ? tg : undefined, yanak: q.yanak ? kfD1(q.yanak, tg, 0) || undefined : undefined,
        agizPara: q.agizPara ? kfD1(q.agizPara, tg, 0) || undefined : undefined, sakizBalon: q.sakizBalon ? kfD1(q.sakizBalon, tg, 0) || undefined : undefined, omuzRakun: q.omuzRakun !== undefined ? kfD1(q.omuzRakun, tg, 0) : undefined, rakunBak: q.rakunBak !== undefined ? kfD1(q.rakunBak, tg, 0) : undefined, rakunEl: q.rakunEl ? kfD1(q.rakunEl, tg, 0) : undefined, rakunOrta: q.rakunOrta ? kfD1(q.rakunOrta, tg, 0) : undefined, rakunFace: q.rakunFace ? kfD1(q.rakunFace, tg, 0) : undefined, rakunKafa: q.rakunKafa ? kfD1(q.rakunKafa, tg, 0) : undefined, rakunAgiz: q.rakunAgiz ? kfD1(q.rakunAgiz, tg, 0) : undefined, rakunUzan: q.rakunUzan ? kfD1(q.rakunUzan, tg, 0) : undefined, rakunKucak: q.rakunKucak ? basamak<string>(q.rakunKucak, tg, "") || undefined : undefined, sakizPatla: q.sakizPatla ? kfD1(q.sakizPatla, tg, 0) || undefined : undefined, kirpmaz: q.kirpmaz ? aralik(q.kirpmaz, tg) || undefined : undefined,
        hayalet: hy ? { goz: hy[0], sac: hy[1], ten: hy[2], dudak: hy[3], kolye: hy[4], yuz: hy[5] } : undefined,
        kanSicra: q.kanSicra ? kfD1(q.kanSicra, tg, 0) || undefined : undefined, gozBandi: q.gozBandi ? kfD1(q.gozBandi, tg, 0) || undefined : undefined, mk: q.mk ? kfDuz(q.mk, tg, [0, 0, 0, 0, 0, 0, 0, 0, 0]) : undefined, opucuk: q.opucuk ? kfD1(q.opucuk, tg, 0) : undefined, sacDalga: q.sacDalga ? kfD1(q.sacDalga, tg, 0) : undefined, oksijen: q.oksijen ? kfD1(q.oksijen, tg, 0) : undefined, maskeBugu: q.maskeBugu ? kfD1(q.maskeBugu, tg, 0) : undefined, cene: q.cene ? kfD1(q.cene, tg, 0) : undefined, vizorYansima: q.vizorYansima ? kfD1(q.vizorYansima, tg, 0) : undefined, vizorKisi: q.vizorKisi, sirt: q.sirt ? (typeof q.sirt === "boolean" ? q.sirt : kfD1(q.sirt, tg, 0) > 0.5) || undefined : undefined, sivSik: q.sivSik ? kfD1(q.sivSik, tg, 0) : undefined, sivBeyaz: q.sivBeyaz ? kfD1(q.sivBeyaz, tg, 0) : undefined, sivBitti: q.sivBitti ? kfD1(q.sivBitti, tg, 0) : undefined, basParmak: q.basParmak ? kfD1(q.basParmak, tg, 0) : undefined, krem: q.krem ? (kfD1(q.krem, tg, 0) > 0.5 || undefined) : undefined, legRot: q.bacakRot ? (kfDuz(q.bacakRot, tg, [0, 0]) as [number, number]) : dogalBacak, diz: q.diz ? kfD1(q.diz, tg, 0) || undefined : undefined, isirik: q.isirik ? kfD1(q.isirik, tg, 0) || undefined : undefined,
        boyun: q.boyun ? ((v: number[]) => ({ dx: v[0], dy: v[1], s: v[2], kiv: v[3] }))(kfDuz(q.boyun, tg, [0, 0, 1, 0])) : undefined,
  };
  const govde = (
    <div style={{ position: "absolute", left, top: top - parmak, transformOrigin: `${200 * S}px ${980 * S}px`, transform: tf }}>
      <Character look={look} size={size} pose={rigPoz} />
    </div>
  );
  // IK kollar (ekran/dünya koordinatında): omuz rig (200 ± 72·wx, 352)
  const kollar: React.ReactNode[] = [];
  const esyalar: React.ReactNode[] = [];
  const badi = ["badi", "atlet", "elbiseSik", "crop", "pestamal"].includes(look.outfit.type);   // kolsuz (peştamal dahil: çıplak kol): IK kol ten rengi
  const renk = badi || look.kisaKol ? look.skin : look.outfit.top, manset = badi || look.kisaKol ? undefined : look.outfit.topShade;
  const KOLLUK = look.kisaKol ? look.outfit.top : undefined;   // kısa kol: üst kolda kumaş
  const L1 = 140 * S, L2 = 124 * S, w = 20 * S;
  const sideDraw = (side: "L" | "R") => {
    // omuz: rig'in kendi dönüşüm zincirinden (yürüyüş zıplaması, omuz silkme, yaş/boy, diz, sendeleme dahil); kol gövdeden kopmaz
    const or = omuzRig(look, rigPoz, f, fps, side === "L" ? "l" : "r");
    const omuz0: V2 = [left + or[0] * S, top - parmak + or[1] * S];
    const omuz = rot(ez ? [x + (omuz0[0] - x) * ezX, y - parmak + (omuz0[1] - (y - parmak)) * ezY] : omuz0, [piv[0], piv[1] - parmak], egil);
    const ozel = side === "L" ? ozelL : ozelR;
    const tut = basamak<string | null>(side === "L" ? q.tutL : q.tutR, tg, null);
    // boştaki el gevşek ("rahat"); açık el (parmaklar ayrık) yalnız istenince (elPoz: "acik")
    const poz = basamak<string | null>(side === "L" ? q.elPozL : q.elPozR, tg, null) ?? (tut ? "tut" : "rahat");
    const ayn = side === "R";
    let H: V2;
    const kAci = side === "L" ? q.kolAciL : q.kolAciR;
    if (kAci && aralik(q.kolAciAra ?? [[-1e9, 1e9]], tg)) {
      // B13 (MediaPipe): referans iskeletten kol açıları (ekran düzlemi, derece) + izdüşüm oranı; IK yok, dirsek gerçek yerinde
      const [a1, r1, a2, r2] = kfDuz(kAci, tg, [90, 1, 90, 1]);
      const u1 = (a1 * Math.PI) / 180, u2 = (a2 * Math.PI) / 180;
      const E: V2 = [omuz[0] + Math.cos(u1) * L1 * r1, omuz[1] + Math.sin(u1) * L1 * r1];
      H = [E[0] + Math.cos(u2) * L2 * r2, E[1] + Math.sin(u2) * L2 * r2];
      // B13: elAciL/R = el yönü (derece, bilekte kırılma), elOlcekL/R = el büyüklüğü (büyük başlı çizgide yüzü kapatan el)
      const eA = side === "L" ? q.elAciL : q.elAciR, eO = side === "L" ? q.elOlcekL : q.elOlcekR, eY = side === "L" ? q.elYawL : q.elYawR;
      kollar.push(<KolYumusak key={side} S={omuz} E={E} H={H} w={w} renk={renk} manset={manset} el={look.skin} poz={poz} ayna={ayn} oje={q.oje} elAci={eA && tg >= eA[0][0] ? kf1(eA, tg, 0) : undefined} elOlcek={eO ? kf1(eO, tg, 1) : 1} elYaw={eY && tg >= eY[0][0] ? kf1(eY, tg, 0) : undefined} />);
    } else if (ozel) {
      let [hx, hy] = kf(side === "L" ? q.elL : q.elR, tg, [omuz[0], omuz[1] + 250 * S]);
      if (q.elGoreli) { hx = x + hx * S; hy = y + hy * S; }
      // B13 (görüntü yönetmeni): q.elEgil: el hedefleri gövde eğimiyle (egil) birlikte döner; eğilen karakterin eli yanağında/göğsünde kalır
      if (q.elEgil && q.elGoreli && egil) [hx, hy] = rot([hx, hy], [piv[0], piv[1] - parmak], egil);
      if (dg) { const yon = side === "L" ? 1 : -1; hx += 3.5 * S * dg * Math.sin(tg * 1.07 + tohum + yon); hy += 3 * S * dg * Math.sin(tg * 1.31 + tohum * 2 + yon); }   // B9: el hedefi karakterin işaretine göre (rig birimi): yürürken eller gövdeyle gelir
      // B13: yürürken kollar bacaklarla zıt fazda sallanır (el hedefine küçük salınım); poz serbest kollar için
      if (aralik(q.yuru, tg) && !(q.kolSabit === true || (Array.isArray(q.kolSabit) && aralik(q.kolSabit, tg)))) {   // kolSabit: true ya da [[t0,t1]] aralıkları
 const ph = Math.sin(f / 4); hy += (side === "L" ? -1 : 1) * ph * 16 * S; hx += (side === "L" ? -1 : 1) * Math.abs(ph) * 4 * S; }
      // KOL KORUMASI (7/24 B12, varsayılan açık; q.kolSerbest ile kapanır): kollar çaprazlanmaz (X) ve kürek gibi gerilmez.
      //  1) el gövde ortasını en fazla ~70 rig birimi geçer (göğse/ağza dokunma serbest, karşı omza uzanan X kol yok)
      //  2) el omuzdan kolun ~%92'sinden uzağa gidemez (tam gergin, düz çubuk kol yok; hedef omuza doğru çekilir)
      if (!q.kolSerbest) {
        const orta = rot([x, y - parmak - 600 * S], [piv[0], piv[1] - parmak], egil)[0];
        const gec = 70 * S;
        if (side === "L") hx = Math.min(hx, orta + gec); else hx = Math.max(hx, orta - gec);
        const dx0 = hx - omuz[0], dy0 = hy - omuz[1], d0 = Math.hypot(dx0, dy0), dMax = (L1 + L2) * (dy0 > L1 * 0.9 ? 0.96 : 0.92);   // B19: sarkan kolda büküm az (dirsek "eller belde" gibi açılmaz)
        if (d0 > dMax) { hx = omuz[0] + (dx0 * dMax) / d0; hy = omuz[1] + (dy0 * dMax) / d0; }
      }
      let r: { E: V2; H: V2 };
      const uzak = Math.hypot(hx - omuz[0], hy - omuz[1]);
      const sarkik = hy - omuz[1] > L1 * 0.9;   // B19: el kalça/uyluk hizasında sarkan kol
      if (q.onKol && (uzak < (L1 + L2) * 0.84 || sarkik)) {
        // önden kısaltılmış kol: dirsek HER ZAMAN aşağıda, gövdenin yanında (V/U kol yok); önkol ele gider
        const dis = side === "L" ? -1 : 1;
        const dirsekY = omuz[1] + L1 * 0.95;
        let E: V2;
        if (hy < dirsekY - 12) {
          const ex = omuz[0] + (hx - omuz[0]) * 0.35 + dis * 6 * S;
          const ey = Math.max(hy + L2 * 0.45, Math.min(dirsekY, hy + L2 * 1.15));
          E = [ex, ey];
        } else {
          // el bel/kalça hizasında: dirsek gövdenin yanında aşağı sarkar (dışa açılıp "eller belde" duruşu olmaz)
          E = [omuz[0] + (hx - omuz[0]) * 0.3 + dis * 5 * S, Math.max(omuz[1] + (hy - omuz[1]) * 0.55, omuz[1] + L1 * 0.85)];
          // B19: neredeyse gergin sarkan kol: dirsek omuz-el çizgisinde (hafif dışta); yanal büküm "eller belde"/içe kırık görünüyordu
          if (uzak >= (L1 + L2) * 0.84) { const u = L1 / (L1 + L2); E = [omuz[0] + (hx - omuz[0]) * u + dis * 4 * S, omuz[1] + (hy - omuz[1]) * u]; }
        }
        // lastik kol emniyeti: kısaltma serbest (kameraya uzanma) ama bir parça %10'dan fazla UZARSA gerçek IK dirseğine dön
        if (Math.hypot(E[0] - omuz[0], E[1] - omuz[1]) > L1 * 1.1 || Math.hypot(hx - E[0], hy - E[1]) > L2 * 1.1) {
          // B19: el yüzde/omuz hizasında: ön kol tam boy, elin altından hafif dışa iner (yüze dokunan gerçek kol: dirsek göğsün önünde aşağıda,
          //  üst kol kameraya doğru kısalır). Yalnız bu da olmazsa genel IK; o da çaprazlarsa diğer dirsek çözümü.
          const E2: V2 = [hx + dis * 0.34 * L2, hy + 0.94 * L2];
          const u2 = Math.hypot(E2[0] - omuz[0], E2[1] - omuz[1]);
          if (u2 <= L1 * 1.1 && !dirsekTers(side, omuz, E2, [hx, hy], S)) E = E2;
          else {
            const a = ik(omuz, [hx, hy], L1, L2, 1).E, b = ik(omuz, [hx, hy], L1, L2, -1).E;
            const g = ikDogal(omuz, [hx, hy], L1, L2, piv[0]).E;
            E = !dirsekTers(side, omuz, g, [hx, hy], S) ? g : !dirsekTers(side, omuz, a, [hx, hy], S) ? a : b;
          }
        }
        // B13: dirsek dışa (q.dirsekDisL/R 0..1): gerçek "ele bel" (dirsek gövdeden açılır)
        const ddk = side === "L" ? q.dirsekDisL : q.dirsekDisR;
        if (ddk) { const k = kf1(ddk, tg, 0); if (k) E = [E[0] + dis * 32 * S * k, E[1] - 8 * S * k]; }
        r = { E, H: [hx, hy] };
        { const eA3 = side === "L" ? q.elAciL : q.elAciR; kollar.push(<Kol key={side} S={omuz} E={E} H={[hx, hy]} w={w} renk={renk} manset={manset} el={look.skin} poz={poz} ayna={ayn} oje={q.oje} elAci={eA3 && tg >= eA3[0][0] ? kf1(eA3, tg, 0) : undefined} />); }
        if (KOLLUK) kollar.push(<Kolluk key={`kl${side}`} S={omuz} E={E} w={w} renk={KOLLUK} />);
        if (look.hastaOnlugu) kollar.push(<OnlukKol key={`ol${side}`} S={omuz} E={E} w={w} renk={look.hastaOnlugu} O={O} />);
      } else if (q.dogalKol) {
        r = ikDogal(omuz, [hx, hy], L1, L2, piv[0]);
        { const eA2 = side === "L" ? q.elAciL : q.elAciR; kollar.push(<KolYumusak key={side} S={omuz} E={r.E} H={r.H} w={w} renk={renk} manset={manset} el={look.skin} poz={poz} ayna={ayn} oje={q.oje} kolluk={KOLLUK} elAci={eA2 && tg >= eA2[0][0] ? kf1(eA2, tg, 0) : undefined} />); }   // B18: hedefli kolda da el yönü (elAciL/R) kullanılabilir
        if (look.hastaOnlugu) kollar.push(<OnlukKol key={`ol${side}`} S={omuz} E={r.E} w={w} renk={look.hastaOnlugu} O={O} />);
      } else {
        const bk = side === "L" ? q.bukumL : q.bukumR;
        const bukum = (Array.isArray(bk) ? basamak<number>(bk as [number, number][], tg, side === "L" ? 1 : -1) : bk ?? (side === "L" ? 1 : -1)) as 1 | -1;
        r = ik(omuz, [hx, hy], L1, L2, bukum);
        kollar.push(<Kol key={side} S={omuz} E={r.E} H={r.H} w={w} renk={renk} manset={manset} el={look.skin} poz={poz} ayna={ayn} oje={q.oje} />);
        if (KOLLUK) kollar.push(<Kolluk key={`kl${side}`} S={omuz} E={r.E} w={w} renk={KOLLUK} />);
        if (look.hastaOnlugu) kollar.push(<OnlukKol key={`ol${side}`} S={omuz} E={r.E} w={w} renk={look.hastaOnlugu} O={O} />);
      }
      H = r.H;
      uzuvDenetle(id, tg, side, omuz, r.E, r.H, [hx, hy], L1, L2, S, !!q.onKol && (uzak < (L1 + L2) * 0.84 || sarkik));
    } else {
      // rig kolu: elin yaklaşık yeri (eşya için): omuzdan aşağı, upper açısıyla
      const up = ((side === "L" ? kolL[0] : kolR[0]) * Math.PI) / 180;
      const sgn = side === "L" ? -1 : 1;
      H = [omuz[0] + sgn * Math.sin(up) * (L1 + L2) * 0.9, omuz[1] + Math.cos(up) * (L1 + L2) * 0.9];
    }
    // çorap bilekten (lastikten) tutulur, aşağı sarkar; kot belinden tutulur
    const dy = tut?.startsWith("paraCanta") ? -4 * S : tut === "deste" ? 6 * S : tut === "corap" ? 52 * S : tut === "kot" ? 215 * S : tut === "parmak" || tut === "isaret" || tut === "iki" || tut === "basparmakArka" ? -10 * S : -6 * S;
    // eşya, tutan kolun hemen önünde; öbür kol sonra çizilir (ör. sağ el, sol elin tuttuğu kotun cebini yoklar)
    if (tut) (tut.startsWith("paraCanta") && ozel ? (el: React.ReactNode) => kollar.splice(kollar.length - 1, 0, el) : (el: React.ReactNode) => kollar.push(el))(<Esya key={`e${side}`} n={tut} ten={look.skin} ayna={side === "L"} x={H[0]} y={H[1] + dy} s={S * (tut === "kot" ? 2.5 : ["sunger", "pudraFirca", "farFirca", "eyeliner", "kasKalemi", "rimel", "ruj", "toka"].includes(tut) ? 0.55 : 1)} a={(side === "L" ? q.esyaAciL : q.esyaAciR) ? kfD1((side === "L" ? q.esyaAciL : q.esyaAciR) as KF, tg, 0) : q.esyaAci && (tut === "su" || tut === "suAcik" || tut === "suYarim" || tut.startsWith("paraCanta") || tut === "cay" || tut.startsWith("tas")) ? kfD1(q.esyaAci, tg, 0) : tut === "isaret" && q.isaretAci !== undefined ? (Array.isArray(q.isaretAci) ? kfD1(q.isaretAci as KF, tg, 0) : (q.isaretAci as number)) : tut === "corap" || tut === "isaret" || tut === "iki" || tut === "basparmakArka" || tut === "deste" || tut.startsWith("paraCanta") ? 0 : tut === "kalem" ? (side === "L" ? -32 : 32) : side === "L" ? -15 : 15} />);
  };
  // q.kolYokL / q.kolYokR [[t0,t1]]: o yanın kolu çizilmez (kol başka katmanda çiziliyor: ör. başkasının ağzını kapatan el)
  if (!(q.kolYokL && aralik(q.kolYokL, tg))) sideDraw("L");
  if (!(q.kolYokR && aralik(q.kolYokR, tg))) sideDraw("R");
  // kirli sepeti sağ kalçada (sağ kol sarar; el sepetin arkasında kalır)
  let sepet: React.ReactNode = null;
  const birak = q.sepetBirak as number[] | undefined;
  if (kfD1(q.sepet, tg, 0) > 0.5 && !(birak && tg >= birak[1])) {
    const [hx0, hy0] = rot([left + 300 * S, top - parmak + 600 * S], [piv[0], piv[1] - parmak], egil);
    const u = birak ? sstep(birak[0], birak[1], tg) : 0;
    const hx = hx0 + (MAK_SEPET[0] - hx0) * u, hy = hy0 + (MAK_SEPET[1] - hy0) * u - 60 * Math.sin(Math.PI * u);
    const sc = S + (1.2 - S) * u;
    sepet = (
      <g transform={`translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(-8 + egil + 4 * u).toFixed(1)}) scale(${sc.toFixed(3)})`}>
        <path d="M -95 -50 L 95 -50 L 80 80 L -80 80 Z" fill="#c8a070" stroke={O} strokeWidth={5} />
        {[-20, 15, 50].map((yy) => <path key={yy} d={`M ${-92 + (yy + 50) * 0.11} ${yy} H ${92 - (yy + 50) * 0.11}`} stroke="#8a6440" strokeWidth={5} />)}
        <path d="M -92 -48 Q -50 -100 0 -76 Q 50 -110 94 -48 Z" fill="#e8a0b8" stroke="#a86078" strokeWidth={4} />
        <path d="M -60 -52 Q -30 -86 20 -66" stroke="#7ab0d8" strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M 20 -56 Q 50 -84 80 -56" stroke="#34466a" strokeWidth={22} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  const damlaOnce: React.ReactNode[] = [];
  // ıslak yüz: alından ve çeneden süzülen damlalar (yüz merkezi rig (200,210))
  const yk = kfD1(q.yanak, tg, 0);
  if (yk > 0.02) {
    const [fx, fy] = rot([left + 200 * S, top - parmak + 215 * S], [piv[0], piv[1] - parmak], egil);
    const ten = look.skin;
    damlaOnce.push(<g key="yanak"><ellipse cx={fx - 58 * S} cy={fy + 38 * S} rx={(16 + 6 * yk) * S} ry={(14 + 5 * yk) * S} fill={ten} stroke={O} strokeWidth={2.4 * S} opacity={yk} />
      <ellipse cx={fx - 62 * S} cy={fy + 34 * S} rx={6 * S} ry={4 * S} fill="#ffffff" opacity={0.35 * yk} /></g>);
  }
  // 7/24 B12 P3: dayak sonrası yamuk yüz (q.yamuk 0..1): morarmış göz, şişmiş yanak, eğri burun + burun kanı, şişmiş dudak
  const ymk = kfD1(q.yamuk, tg, 0);
  if (ymk > 0.02) {
    const [fx, fy] = rot([left + 200 * S, top - parmak + 215 * S], [piv[0], piv[1] - parmak], egil);
    damlaOnce.push(
      <g key="yamuk" opacity={ymk}>
        <ellipse cx={fx + 46 * S} cy={fy - 14 * S} rx={30 * S} ry={22 * S} fill="#5a2a6a" opacity={0.42} />
        <ellipse cx={fx + 50 * S} cy={fy - 8 * S} rx={22 * S} ry={14 * S} fill="#7a3a8a" opacity={0.35} />
        <ellipse cx={fx + 64 * S} cy={fy + 34 * S} rx={34 * S} ry={26 * S} fill="#c8607a" opacity={0.38} />
        {kfD1(q.burunTers, tg, 0) > 0.5 ? (
          <g>
            <path d={`M ${fx + 2 * S} ${fy + 2 * S} Q ${fx - 16 * S} ${fy + 22 * S} ${fx + 8 * S} ${fy + 40 * S}`} stroke="#7a2a2a" strokeWidth={3.2 * S} fill="none" strokeLinecap="round" />
            <ellipse cx={fx + 6 * S} cy={fy + 40 * S} rx={12 * S} ry={8 * S} fill="#d0605a" opacity={0.7} />
          </g>
        ) : (
          <g>
            <path d={`M ${fx - 2 * S} ${fy + 2 * S} Q ${fx + 16 * S} ${fy + 22 * S} ${fx - 8 * S} ${fy + 40 * S}`} stroke="#7a2a2a" strokeWidth={3.2 * S} fill="none" strokeLinecap="round" />
            <ellipse cx={fx - 6 * S} cy={fy + 40 * S} rx={12 * S} ry={8 * S} fill="#d0605a" opacity={0.7} />
          </g>
        )}
        <path d={`M ${fx - 10 * S} ${fy + 46 * S} Q ${fx - 13 * S} ${fy + 58 * S} ${fx - 9 * S} ${fy + 70 * S}`} stroke="#b01818" strokeWidth={3.6 * S} fill="none" strokeLinecap="round" />
        <ellipse cx={fx - 10 * S} cy={fy + 72 * S} rx={22 * S} ry={10 * S} fill="#c8404a" opacity={0.62} />
      </g>,
    );
  }
  // 7/24 B12 P3: tokat izi (q.tokatIz 0..1): ekranın solundaki yanakta kızarıklık + parmak izleri
  const tiz = kfD1(q.tokatIz, tg, 0);
  if (tiz > 0.02) {
    const [fx, fy] = rot([left + 200 * S, top - parmak + 215 * S], [piv[0], piv[1] - parmak], egil);
    damlaOnce.push(
      <g key="tokatIz" opacity={tiz}>
        <ellipse cx={fx - 58 * S} cy={fy + 26 * S} rx={30 * S} ry={24 * S} fill="#e0403a" opacity={0.42} />
        {[-14, -4, 6, 16].map((d, i) => <path key={i} d={`M ${fx - 78 * S} ${fy + (10 + d) * S} Q ${fx - 58 * S} ${fy + (4 + d) * S} ${fx - 36 * S} ${fy + (12 + d) * S}`} stroke="#c8282a" strokeWidth={5 * S} opacity={0.45} fill="none" strokeLinecap="round" />)}
      </g>,
    );
  }
  // ıslaklık (q.islak 0..1): GERÇEKÇİ, anime damlası YOK (kullanıcı kuralı). Yalnız önden görünüşte yanak/alında ince ıslak ten
  // parlaması (iki dar ışık çizgisi) ve çene altında tek, ten renginde akan iz. Arkadan (sirt) hiçbir şey çizilmez.
  const isl = kf1(q.islak, tg, 0);
  const damla: React.ReactNode[] = [];
  const sirtMi = !!q.sirt && (typeof q.sirt === "boolean" ? q.sirt : kfD1(q.sirt, tg, 0) > 0.5);
  if (isl > 0.02 && !sirtMi) {
    const [fx, fy] = rot([left + 200 * S, top - parmak + 215 * S], [piv[0], piv[1] - parmak], egil);
    damla.push(<g key="islak" opacity={isl}>
      <path d={`M ${fx - 52 * S} ${fy + 4 * S} q ${-6 * S} ${22 * S} ${-2 * S} ${44 * S}`} stroke="#ffffff" strokeWidth={4 * S} strokeLinecap="round" fill="none" opacity={0.28} />
      <path d={`M ${fx + 30 * S} ${fy - 78 * S} q ${18 * S} ${-4 * S} ${30 * S} ${6 * S}`} stroke="#ffffff" strokeWidth={3.5 * S} strokeLinecap="round" fill="none" opacity={0.22} />
    </g>);
  }
  // kızaran kulak (kadrajın solundaki kulak; kulak çekmeden sonra): rig (110,238)
  const kz = kf1(q.kulak, tg, 0);
  const kulakK: React.ReactNode[] = [];
  if (kz > 0.02) {
    const tl = kf1(q.tilt, tg, 0);
    const [kx, ky] = rot(rot([left + (104 + yaw * 18) * S, top - parmak + 210 * S], [left + 200 * S, top - parmak + 300 * S], tl), [piv[0], piv[1] - parmak], egil);
    kulakK.push(<ellipse key="kz" cx={kx} cy={ky} rx={13 * S} ry={22 * S} fill="#e8302a" opacity={0.65 * kz} style={{ mixBlendMode: "multiply" }} />);
    kulakK.push(<ellipse key="kz2" cx={kx - 2 * S} cy={ky - 4 * S} rx={6 * S} ry={9 * S} fill="#ff6a50" opacity={0.45 * kz} />);
  }
  // hırka cebinde deste (sağ cep, rig (262,640)): üst yarısı cepten görünür
  const cepte: React.ReactNode[] = [];
  if (basamak<number>(q.cepDeste, tg, 0) > 0.5) {
    const [cx2, cy2] = rot([left + 240 * S, top - parmak + 610 * S], [piv[0], piv[1] - parmak], egil);
    cepte.push(<g key="cep" transform={`translate(${cx2.toFixed(1)} ${cy2.toFixed(1)}) rotate(${(-8 + egil).toFixed(1)}) scale(${(S * 0.8).toFixed(3)})`}>
      <rect x={-26} y={-44} width={52} height={50} rx={3} fill="#7ab88a" stroke={O} strokeWidth={3} />
      <rect x={-7} y={-47} width={14} height={52} fill="#e8d8b0" stroke={O} strokeWidth={2} />
      <path d="M -40 -4 L 40 -4 L 36 60 L -36 60 Z" fill={look.outfit.topShade} stroke={O} strokeWidth={4} />
      <path d="M -34 4 L 34 4 M -30 54 L 30 54" stroke={look.outfit.top} strokeWidth={3} strokeDasharray="6 4" />
    </g>);
  }
  // başında/omzunda eşya (ör. fırlatılan pijama annenin başına düşer): kafada [[t, eşya|null]]
  const kafa = basamak<string | null>(q.kafada, tg, null);
  const kafaE: React.ReactNode[] = [];
  if (kafa) {
    const [hx2, hy2] = rot([left + 230 * S, top - parmak + 150 * S], [piv[0], piv[1] - parmak], egil);
    kafaE.push(<g key="kafa"><Esya n={kafa} x={hx2} y={hy2} s={S * 1.6} a={-28} /></g>);
  }
  const onSvg = <svg viewBox="-600 -200 2280 2320" width={2280} height={2320} style={{ position: "absolute", left: -600, top: -200, overflow: "visible" }}>{sepet}{kulakK}{cepte}{damlaOnce}{kollar}{esyalar}{damla}{kafaE}</svg>;
  // tekinsiz karakter (Look.tekinsiz.esitParmak): rig kollarının elleri eşit parmaklı, tırnaksız
  const on = look.tekinsiz?.esitParmak ? <ElTip.Provider value={{ esit: true }}>{onSvg}</ElTip.Provider> : onSvg;
  // B17 P2 (genel): sırttan görünüşte öndeki kollar ve tutulan eşya gövdenin ARKASINDA kalır (göğse bastırılan telefon sırtın üstünde görünmez);
  // yanlardan taşan el/kol yine görünür
  if (sirtMi) return { govde: <>{on}{govde}</>, on: null };
  return { govde, on };
};

/* ------------------------------------------------------------------ sahne */
const B7Banyo: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t0 = p.t0 ?? 0;
  const tg = f / fps + t0;
  const t0f = -Math.round(t0 * fps); // sahne zamanı 0'ın bu vuruştaki kare karşılığı
  const [cx, cy, z] = kf(p.cam, tg, [540, 1000, 1]);
  const tA = p.titre ?? 3;
  const sx = tA * (Math.sin(tg * 1.7) * 0.7 + Math.sin(tg * 3.1) * 0.3), sy = tA * (Math.sin(tg * 1.3 + 1) * 0.6 + Math.sin(tg * 2.7) * 0.4);
  const isik = p.isik ?? 1;
  const ayna = p.view === "ayna";
  const salon = p.view === "salon";
  const antre = p.view === "antre";
  const anne = karakter("anne724", p.anne, tg, f, fps, t0f);
  const ece = karakter(basamak<string>(p.eceId, tg, "ece_ev"), p.ece, tg, f, fps, t0f);
  const ucanlar = (p.ucan ?? []).map((u: Prm, i: number) => {
    if (tg < u.t0 || tg > u.t1 + 0.05) return null;
    const k = Math.min(1, (tg - u.t0) / (u.t1 - u.t0));
    const xx = u.a[0] + (u.b[0] - u.a[0]) * k, yy = u.a[1] + (u.b[1] - u.a[1]) * k - (u.h ?? 200) * 4 * k * (1 - k);
    return <Esya key={i} n={u.n} x={xx} y={yy} s={u.s ?? 1.25} a={(u.don ?? 1) * 360 * k} />;
  });
  const yerde = (p.yerde ?? []).filter((u: Prm) => tg >= u.t && (u.son === undefined || tg < u.son)).map((u: Prm, i: number) => <Esya key={i} n={u.n} x={u.x} y={u.y} s={u.s ?? 1.25} a={u.a ?? 0} />);
  const eceOnde = typeof p.eceOnde === "number" ? tg >= p.eceOnde : !!p.eceOnde;
  const gece = !!p.gece;
  // Ece kapının arkasındayken kapı boşluğuna kırpılır: eceKirp [[t0,t1,x1,y1,x2,y2]]
  const kirp = (p.eceKirp ?? []).find((r: number[]) => tg >= r[0] && tg < r[1]) as number[] | undefined;
  const eceSar0 = (k: KarCiz | null) => (k ? (kirp ? (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `polygon(${kirp[2]}px ${kirp[3]}px, ${kirp[4]}px ${kirp[3]}px, ${kirp[4]}px ${kirp[5]}px, ${kirp[2]}px ${kirp[5]}px)` }}>{k.govde}{k.on}</div>
  ) : <>{k.govde}{k.on}</>) : null);
  // ayna: yansıma yatayda ters (sivilce, kızaran kulak aynada doğru tarafta)
  const eceSar = (k: KarCiz | null) => (p.aynala && k ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scaleX(-1)", transformOrigin: `${p.aynala}px 0` }}>{eceSar0(k)}</div> : eceSar0(k));
  const onceEce: React.ReactNode[] = eceOnde ? [anne ? <React.Fragment key="a">{anne.govde}{anne.on}</React.Fragment> : null, <React.Fragment key="e">{eceSar(ece)}</React.Fragment>]
    : [<React.Fragment key="e">{eceSar(ece)}</React.Fragment>, anne ? <React.Fragment key="a">{anne.govde}{anne.on}</React.Fragment> : null];
  // lamba (gece anahtar ışığı) konumu, görünüme göre
  const lamba: V2 = ayna ? [540, 90] : salon ? [540, 140] : antre ? [560, 200] : [620, 250];
  const golgeK = p.golgeK ?? 0.72;
  // hamamböceği: bocek {yol [[t,x,y]], t0, t1, ez, s}
  const bc = p.bocek as Prm | undefined;
  let bocekNode: React.ReactNode = null, bocekEzik: React.ReactNode = null;
  if (bc && !ayna && !salon && !antre) {
    if (tg >= bc.t0 && tg < (bc.ez ?? 99)) {
      const [bx, by] = kf(bc.yol, tg, [0, 0]);
      const [bx2, by2] = kf(bc.yol, tg + 0.05, [0, 0]);
      const ang = Math.atan2(by2 - by, bx2 - bx) * 180 / Math.PI;
      const hiz = Math.hypot(bx2 - bx, by2 - by) > 0.5;
      bocekNode = <Hamam x={bx} y={by} a={hiz ? ang : (bc.durAci ?? 200)} s={bc.s ?? 1} faz={hiz ? tg * 40 : 0} anten={tg * 9} />;
    } else if (bc.ez !== undefined && tg >= bc.ez) {
      const [bx, by] = kf(bc.yol, bc.ez, [0, 0]);
      const u = tg - bc.ez;
      // ezildi: ayakkabının altından tek anten ve bir bacak seğirir (1,5 sn), sonra durur
      const seg = u < 1.6 ? Math.sin(u * 30) * 10 * (1 - u / 1.6) : 0;
      bocekEzik = (
        <g transform={`translate(${bx + (bc.ezDx ?? 34)} ${by + 4}) scale(${bc.s ?? 1})`}>
          <path d={`M 0 0 q 14 ${-8 + seg * 0.4} 30 ${-4 + seg}`} stroke="#3a2214" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <path d={`M -2 4 l 12 ${6 + seg * 0.3}`} stroke="#3a2214" strokeWidth={2.4} strokeLinecap="round" />
        </g>
      );
    }
  }
  // yakın ekler (sahne içinde tam ekran): ek [{k, tx, a, b, f}]
  const ekler = (p.ek ?? []).filter((e: Prm) => tg >= e.a && tg < e.b).map((e: Prm, i: number) => {
    const from = Math.round((e.a - t0) * fps), dur = e.b - e.a;
    return (
      <Sequence key={i} from={from} layout="none">
        <AbsoluteFill style={{ filter: e.f, zIndex: 5 }}>
          <EkKatman k={e.k} dur={dur} tx={e.tx} />
          {e.f ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(60,40,20,0.55) 100%)" }} /> : null}
        </AbsoluteFill>
      </Sequence>
    );
  });
  const gol = p.golge ? kf(p.golge, tg, [1200, 0]) : null;
  const pel = p.pervazEl ? kf(p.pervazEl, tg, [1000, 0]) : null;
  const sah = p.sahanlik ? kf1(p.sahanlik, tg, 1) : 1;
  const alt = p.kapiAlti ? kf1(p.kapiAlti, tg, 0) : 0;
  const musAra = aralik(p.musElAra, tg);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: camT(cx, cy, z, sx, sy), filter: gece ? undefined : `sepia(${0.12 * isik}) saturate(${1 + 0.08 * isik})` }}>
        <svg viewBox="-600 -200 2280 2320" width={2280} height={2320} style={{ position: "absolute", left: -600, top: -200, overflow: "visible" }}>
          <defs>
            <linearGradient id="b7_pen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd08a" /><stop offset="1" stopColor="#ff9a5a" /></linearGradient>
            <filter id="b7_gbl"><feGaussianBlur stdDeviation="14" /></filter>
          </defs>
          {antre ? <Ev724BG frame={f} doorOpen={kf1(p.kapi, tg, 0)} zincir={!!p.zincir} kanatOnde={typeof p.kanatOnde === "number" ? tg >= p.kanatOnde : (p.kanatOnde ?? true)} /> : salon ? <Ev724SalonBG frame={f} odaKapi={kf1(p.odaKapi, tg, 0)} /> : <Banyo724BG view={ayna ? "ayna" : "kapi"} frame={f} doorOpen={kf1(p.kapi, tg, ayna ? 0 : 1)} gece={gece} />}
          {/* antre: gece pencere + sahanlık (otomatik ışık kapalıyken karanlık) */}
          {antre && gece ? <g><rect x={884} y={624} width={142} height={212} fill="#1c2440" />{[[900, 660], [960, 700], [990, 790], [915, 780]].map(([wx, wy], i) => <rect key={i} x={wx} y={wy} width={12} height={10} fill="#ffcf70" opacity={0.6} />)}<path d="M 955 620 V 840 M 880 730 H 1030" stroke="#c8b890" strokeWidth={6} /></g> : null}
          {antre && sah < 0.999 && kf1(p.kapi, tg, 0) > 0.02 ? (() => {
            const k = Math.min(1, kf1(p.kapi, tg, 0)), rx = Math.max(380, 720 - 340 * 0.85 * k - 120 * k);
            return <rect x={rx} y={470} width={720 - rx} height={1130} fill="#05060c" opacity={0.78 * (1 - sah)} />;
          })() : null}
          {/* koridorda gölge (Ece kapının arkasında yaklaşıyor) */}
          {gol && gol[1] > 0.01 && !ayna && !salon && !antre ? (
            <g clipPath="url(#b7_kapiKirp)" opacity={gol[1]}>
              <clipPath id="b7_kapiKirp"><rect x={620} y={430} width={340} height={1130} /></clipPath>
              <path d={`M ${gol[0] - 60} 1560 L ${gol[0] + 120} 1560 L ${gol[0] + 40} 1330 L ${gol[0] - 30} 1330 Z`} fill="#2a1a10" opacity={0.55} filter="url(#b7_gbl)" />
              <ellipse cx={gol[0] + 6} cy={1095} rx={70} ry={86} fill="#2a1a10" opacity={0.42} filter="url(#b7_gbl)" />
              <path d={`M ${gol[0] - 110} 1330 Q ${gol[0] + 4} 1150 ${gol[0] + 120} 1330 Z`} fill="#2a1a10" opacity={0.42} filter="url(#b7_gbl)" />
            </g>
          ) : null}
          {ayna || salon || antre ? null : <>
          {/* pencere (buzlu): gece (kasım, 18:00 karanlık) ya da gün batımı */}
          {p.gece ? (
            <g>
              <rect x={330} y={470} width={230} height={300} fill="#1c2440" stroke="#f4f0e8" strokeWidth={14} />
              {[[360, 560], [410, 640], [500, 520], [520, 690], [380, 700]].map(([wx, wy], i) => <rect key={i} x={wx} y={wy} width={18} height={14} fill="#ffcf70" opacity={0.55} />)}
              <rect x={330} y={470} width={230} height={300} fill="#8aa0c8" opacity={0.18} />
            </g>
          ) : (
            <rect x={330} y={470} width={230} height={300} fill="url(#b7_pen)" stroke="#f4f0e8" strokeWidth={14} />
          )}
          <path d="M 445 470 V 770 M 330 620 H 560" stroke="#f4f0e8" strokeWidth={8} />
          <rect x={330} y={470} width={230} height={300} fill="#fff" opacity={gece ? 0.04 : 0.08} />
          {/* çamaşır makinesi: kapak AÇIK (opt-in p.makineAcik; menteşe solda), tamburda çamaşırlar */}
          {p.makineAcik ? <g><circle cx={449} cy={1385} r={92} fill="#3a4248" stroke="#7a7e80" strokeWidth={10} />
          <circle cx={449} cy={1385} r={70} fill="#4a545c" />
          <path d="M 395 1420 Q 430 1370 480 1400 Q 505 1440 470 1450 Q 420 1460 395 1420 Z" fill="#e8a0b8" stroke="#a86078" strokeWidth={3} />
          {tg >= 1.1 ? <path d="M 430 1372 Q 470 1350 500 1380 Q 480 1405 440 1398 Z" fill="#7ab0d8" stroke="#5a8ab0" strokeWidth={3} /> : null}
          {tg >= 3.55 ? <path d="M 455 1408 l 30 -10 l 6 14 l -28 12 Z" fill="#f2efe6" stroke="#d8503a" strokeWidth={3} /> : null}
          <ellipse cx={338} cy={1385} rx={34} ry={104} fill="#c8d4da" stroke="#7a7e80" strokeWidth={10} />
          <ellipse cx={338} cy={1385} rx={18} ry={80} fill="#9ab0bc" opacity={0.7} /></g> : null}
          {/* sepet makinenin üstünde (p.makineSepet: zaman eşiği) */}
          {p.makineSepet === true || (typeof p.makineSepet === "number" && tg >= p.makineSepet) ? (
            <g transform="translate(450 1095) rotate(-4) scale(1.2)">
              <path d="M -95 -50 L 95 -50 L 80 55 L -80 55 Z" fill="#c8a070" stroke={O} strokeWidth={5} />
              {[-20, 15].map((yy) => <path key={yy} d={`M ${-92 + (yy + 50) * 0.11} ${yy} H ${92 - (yy + 50) * 0.11}`} stroke="#8a6440" strokeWidth={5} />)}
              <path d="M -92 -48 Q -50 -100 0 -76 Q 50 -110 94 -48 Z" fill="#e8a0b8" stroke="#a86078" strokeWidth={4} />
              <path d="M -60 -52 Q -30 -86 20 -66" stroke="#7ab0d8" strokeWidth={24} strokeLinecap="round" fill="none" />
            </g>
          ) : null}
          {/* cebi boşaltılmış kot, sepetin yanında makinenin üstünde (p.makineKot: zaman eşiği) */}
          {p.makineKot !== undefined && tg >= p.makineKot ? (
            <g transform="translate(548 1150) rotate(-80) scale(0.75 1.1)">
              <path d="M -50 -90 L 50 -90 L 58 80 L 12 84 L 2 -10 L -8 84 L -56 80 Z" fill="#34466a" stroke={O} strokeWidth={5} />
            </g>
          ) : null}
          {bocekNode}
          </>}
        </svg>
        {/* karakterler: önce arkadaki */}
        {onceEce}
        <svg viewBox="-600 -200 2280 2320" width={2280} height={2320} style={{ position: "absolute", left: -600, top: -200, overflow: "visible" }}>
          {bocekEzik}
          {/* kapı pervazını kavrayan dört parmak (Ece koridorda, duvarın arkasında): pervazEl [[t, y, görünürlük]] */}
          {pel && pel[1] > 0.01 && !ayna && !salon && !antre ? (
            <g opacity={Math.min(1, pel[1] * 3)}>
              {[0, 1, 2, 3].map((i) => {
                const yy = pel[0] + i * 21, uz = 22 * Math.min(1, pel[1]) - (i === 3 ? 6 : 0);
                return <rect key={i} x={984 - uz} y={yy} width={uz + 10} height={18} rx={9} fill="#f0c8a8" stroke={O} strokeWidth={3} />;
              })}
            </g>
          ) : null}
          {salon ? null : ucanlar}
          {salon ? null : yerde}
          {/* kirli sepeti yerde (önde, sağda; p.yerSepet) */}
          {p.yerSepet ? <g>
            <path d="M 760 1700 L 960 1700 L 935 1900 L 785 1900 Z" fill="#c8a070" stroke="#6a4a2a" strokeWidth={6} />
            {[1740, 1785, 1830, 1872].map((yy) => <path key={yy} d={`M ${765 + (yy - 1700) * 0.12} ${yy} H ${955 - (yy - 1700) * 0.12}`} stroke="#8a6440" strokeWidth={5} />)}
            <path d="M 768 1702 Q 810 1650 860 1676 Q 910 1640 956 1702 Z" fill="#e8a0b8" stroke="#a86078" strokeWidth={4} />
            <path d="M 800 1702 Q 830 1664 880 1690" stroke="#7ab0d8" strokeWidth={26} strokeLinecap="round" fill="none" />
          </g> : null}
          {antre ? <Ev724FG frame={f} doorOpen={kf1(p.kapi, tg, 0)} zincir={!!p.zincir} kanatOnde={typeof p.kanatOnde === "number" ? tg >= p.kanatOnde : (p.kanatOnde ?? true)} gece={gece} /> : salon ? <Ev724SalonFG yukari={p.yukari ?? 270} frame={f} tabak2={tg >= (p.tabak2 ?? 0)} tabak1={tg >= (p.tabak1 ?? 0)} zeytin={tg >= (p.zeytinAl ?? 99) ? 5 : 6} /> : <Banyo724FG view={ayna ? "ayna" : "kapi"} frame={f} doorOpen={0} gece={gece} />}
          {salon ? <>{yerde}{ucanlar}</> : null}
          {/* antre: kapalı kapının altından sızan sahanlık ışığı (kapiAlti 0..1) */}
          {/* musluk suyu (ayna görünümü, p.su [[t0,t1]]): bataryadan lavaboya akan su + sıçrama */}
          {ayna && aralik(p.su, tg) ? (
            <g>
              <path d={`M 532 1622 Q ${536 + Math.sin(tg * 30) * 2} 1690 534 1752 L 546 1752 Q ${544 + Math.sin(tg * 27) * 2} 1690 548 1622 Z`} fill="#cfeaff" opacity={0.85} />
              <path d="M 538 1630 V 1745" stroke="#ffffff" strokeWidth={3} opacity={0.7} />
              {[0, 1, 2, 3, 4].map((i) => {
                const u = (tg * 3 + i * 0.2) % 1;
                return <circle key={i} cx={540 + (i - 2) * 16 * u} cy={1755 - 26 * Math.sin(Math.PI * u)} r={4} fill="#dff2ff" opacity={1 - u} />;
              })}
            </g>
          ) : null}
          {/* ayna: Ece'nin GERÇEK eli (kadrajın altından) musluğu kapatır: musEl [[t,x,y]], musElAra */}
          {ayna && musAra ? (() => {
            const [mx, my] = kf(p.musEl, tg, [700, 2100]);
            return (
              <g>
                <path d={`M ${mx + 260} 2100 L ${mx + 40} ${my + 60}`} stroke={O} strokeWidth={118} strokeLinecap="round" />
                <path d={`M ${mx + 260} 2100 L ${mx + 40} ${my + 60}`} stroke="#e8a0b8" strokeWidth={108} strokeLinecap="round" />
                <ellipse cx={mx} cy={my} rx={58} ry={46} fill="#f0c8a8" stroke={O} strokeWidth={5} transform={`rotate(-30 ${mx} ${my})`} />
                <path d={`M ${mx - 40} ${my - 20} q -24 -30 -6 -50`} stroke={O} strokeWidth={5} fill="#f0c8a8" />
              </g>
            );
          })() : null}
        </svg>
        {/* IŞIK (gece): lamba anahtar ışık + soğuk gölgeler (multiply), sıcak havuz (screen), kapı/pencere sızıntıları */}
        {gece ? (
          <>
            <svg viewBox="-600 -200 2280 2320" width={2280} height={2320} style={{ position: "absolute", left: -600, top: -200, overflow: "visible", mixBlendMode: "multiply", pointerEvents: "none" }}>
              <defs>
                <radialGradient id="b7_gk" gradientUnits="userSpaceOnUse" cx={lamba[0]} cy={lamba[1]} r={1500}>
                  <stop offset="0" stopColor="#ffffff" /><stop offset="0.32" stopColor="#f2e8dc" /><stop offset="0.68" stopColor="#8a82a0" /><stop offset="1" stopColor="#38365a" />
                </radialGradient>
              </defs>
              <rect x={-600} y={-600} width={2280} height={3120} fill="url(#b7_gk)" opacity={golgeK} />
            </svg>
            <svg viewBox="-600 -200 2280 2320" width={2280} height={2320} style={{ position: "absolute", left: -600, top: -200, overflow: "visible", mixBlendMode: "screen", pointerEvents: "none" }}>
              <defs>
                <radialGradient id="b7_gs" gradientUnits="userSpaceOnUse" cx={lamba[0]} cy={lamba[1]} r={820}>
                  <stop offset="0" stopColor="#ffd89a" stopOpacity={0.42} /><stop offset="0.5" stopColor="#ffc880" stopOpacity={0.12} /><stop offset="1" stopColor="#ffc880" stopOpacity={0} />
                </radialGradient>
                <filter id="b7_gbl2"><feGaussianBlur stdDeviation="30" /></filter>
              </defs>
              <rect x={-600} y={-600} width={2280} height={3120} fill="url(#b7_gs)" />
              {!ayna && !salon && !antre ? <>
                {/* koridordan sızan sıcak ışık (arka/kenar ışığı) */}
                <path d="M 620 1560 L 960 1560 L 1180 1960 L 520 1960 Z" fill="#ffb060" opacity={0.16} filter="url(#b7_gbl2)" />
                {/* pencereden soğuk şehir ışığı (dolgu) */}
                <ellipse cx={445} cy={640} rx={260} ry={260} fill="#5a78c0" opacity={0.18} filter="url(#b7_gbl2)" />
              </> : null}
              {salon ? <ellipse cx={550} cy={720} rx={260} ry={300} fill="#5a78c0" opacity={0.14} filter="url(#b7_gbl2)" /> : null}
              {salon ? <rect x={960} y={540} width={140} height={1070} fill="#ffb060" opacity={0.2} filter="url(#b7_gbl2)" /> : null}
              {antre && sah > 0.01 && kf1(p.kapi, tg, 0) > 0.05 ? <path d="M 380 470 L 720 470 L 860 1960 L 260 1960 Z" fill="#fff0c0" opacity={0.16 * sah} filter="url(#b7_gbl2)" /> : null}
              {/* lamba ışığında uçuşan toz */}
              {new Array(14).fill(0).map((_, i) => {
                const u = ((i * 0.137 + tg * 0.025) % 1);
                const xx = lamba[0] - 260 + ((i * 173) % 520) + Math.sin(tg * 0.7 + i) * 24, yy = lamba[1] + 120 + u * 900;
                return <circle key={i} cx={xx} cy={yy} r={1.8 + (i % 3)} fill="#fff0c8" opacity={(0.2 + 0.3 * Math.abs(Math.sin(tg * 1.3 + i))) * (1 - u)} />;
              })}
            </svg>
          </>
        ) : (
        <svg viewBox="-600 -200 2280 2320" width={2280} height={2320} style={{ position: "absolute", left: -600, top: -200, overflow: "visible", mixBlendMode: "screen", pointerEvents: "none" }}>
          <defs>
            <linearGradient id="b7_h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb060" stopOpacity={0.55 * isik} /><stop offset="1" stopColor="#ff8a40" stopOpacity={0} /></linearGradient>
            <filter id="b7_bl"><feGaussianBlur stdDeviation="18" /></filter>
          </defs>
          {antre || salon ? null : ayna ? <ellipse cx={540} cy={180} rx={560} ry={620} fill="#fff0d0" opacity={0.18} filter="url(#b7_bl)" /> : <path d="M 330 470 L 560 470 L 1180 1700 L 760 1960 Z" fill="url(#b7_h)" filter="url(#b7_bl)" />}
          {new Array(18).fill(0).map((_, i) => {
            const u = ((i * 0.137 + tg * 0.03) % 1);
            const xx = 420 + u * 600 + Math.sin(tg + i) * 20, yy = 560 + u * 1100 + ((i * 97) % 160);
            return <circle key={i} cx={xx} cy={yy} r={2 + (i % 3)} fill="#fff0c8" opacity={0.25 + 0.3 * Math.abs(Math.sin(tg * 1.4 + i))} />;
          })}
        </svg>
        )}
        {/* antre: kapalı kapının altından sızan sahanlık ışığı (kapiAlti 0..1) — ışık kaynağı olduğu için ışık katmanlarının ÜSTÜNDE */}
        {antre && alt > 0.01 ? (
          <svg viewBox="-600 -200 2280 2320" width={2280} height={2320} style={{ position: "absolute", left: -600, top: -200, overflow: "visible", pointerEvents: "none" }}>
            <defs><filter id="b7_abl"><feGaussianBlur stdDeviation="16" /></filter></defs>
            <ellipse cx={550} cy={1622} rx={300} ry={40} fill="#ffd890" opacity={0.5 * alt} filter="url(#b7_abl)" />
            <rect x={384} y={1590} width={332} height={12} fill="#fff4d0" opacity={alt} />
          </svg>
        ) : null}
      </AbsoluteFill>
      {/* renk: gece = sıcak tepe / soğuk taban (tungsten + gece), değilse sıcak; vinyet */}
      {gece ? (
        <>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,214,170,0.9) 0%, rgba(236,226,232,0.9) 45%, rgba(150,150,196,0.9) 100%)", mixBlendMode: "multiply", opacity: p.renkK ?? 0.42 }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 42%, rgba(0,0,0,0) 52%, rgba(14,10,28,0.55) 100%)" }} />
        </>
      ) : (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(160deg, rgba(255,150,80,${0.1 * isik}) 0%, rgba(40,20,50,${0.12 * isik}) 100%)`, mixBlendMode: "multiply" }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 58%, rgba(30,12,20,0.42) 100%)" }} />
        </>
      )}
      {ekler}
      {/* geçiş flaşı (p.flas [[t0,t1]]) */}
      {aralik(p.flas, tg) ? <AbsoluteFill style={{ background: "#fff", opacity: 0.85 }} /> : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ küçük, sıradan hamamböceği (B7): üstten görünüş */
const Hamam: React.FC<{ x: number; y: number; a: number; s: number; faz: number; anten: number }> = ({ x, y, a, s, faz, anten }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={22} ry={8} fill="#000" opacity={0.25} />
    {[-1, 1].map((k) => [-8, 0, 8].map((lx, i) => {
      const sal = Math.sin(faz + i * 2.1 + (k > 0 ? Math.PI : 0)) * 5;
      return <path key={`${k}${i}`} d={`M ${lx} ${k * 4} l ${-4 + sal} ${k * 12} l ${-6 + sal * 0.5} ${k * 4}`} stroke="#3a2214" strokeWidth={2.2} fill="none" strokeLinecap="round" />;
    }))}
    <ellipse cx={-2} cy={0} rx={18} ry={9} fill="#6a3a1c" stroke="#2a160a" strokeWidth={2} />
    <path d="M -2 -8 V 8" stroke="#4a2810" strokeWidth={1.5} />
    <ellipse cx={14} cy={0} rx={6} ry={7} fill="#4a2a14" stroke="#2a160a" strokeWidth={2} />
    <ellipse cx={-6} cy={-3} rx={6} ry={2} fill="#c88a5a" opacity={0.5} />
    {[-1, 1].map((k) => <path key={k} d={`M 18 ${k * 3} q 12 ${k * (4 + Math.sin(anten + k) * 4)} 24 ${k * (10 + Math.sin(anten * 1.3 + k) * 5)}`} stroke="#3a2214" strokeWidth={1.6} fill="none" />)}
  </g>
);

/** sahne içi yakın ek: diğer ekleme türlerini aynı vuruşun içinde tam ekran oynatır */
const EkKatman: React.FC<{ k: string; dur: number; tx?: string[] }> = ({ k, dur, tx }) => {
  if (k === "b7_banyo") return <B7Banyo text={tx} />;
  if ((INSERT17_KINDS as string[]).includes(k)) return <Insert17 kind={k as Insert17Kind} dur={dur} text={tx} />;
  if (["cep_deste", "para_say", "kulak_cek", "zeytin_al"].includes(k)) return <Insert15 kind={k as Insert15Kind} dur={dur} text={tx} />;
  if (["ev_anahtar", "ev_zincir"].includes(k)) return <Insert14 kind={k as Insert14Kind} dur={dur} text={tx} />;
  return <Insert11 kind={k as Insert11Kind} dur={dur} text={tx} />;
};

export const Insert16: React.FC<{ kind: Insert16Kind; dur: number; text?: string[] }> = ({ text }) => <B7Banyo text={text} />;
