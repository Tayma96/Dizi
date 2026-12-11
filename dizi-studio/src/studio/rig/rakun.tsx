import React from "react";
import { Urun } from "../engine/urun2d";
import { ElAnatomik } from "../engine/el";

/**
 * B18 (GENEL): gerçekçi oranlı 2D rakun. Yerel koordinat: ayakların ortası (0,0), yukarı negatif; oturan boy ~150 birim (≈38 cm).
 * Görünüm: gri-kahve kürk, açık karın, siyah göz maskesi + beyaz kaş lekeleri ve beyaz burun çevresi, siyah burun ucu,
 * beyaz kenarlı yuvarlak kulaklar, koyu insan eline benzeyen pati, halkalı gür kuyruk (siyah uç).
 * Canlılık (frame ile): ~3,7 sn'de bir göz kırpma, kulak seğirmesi, kuyruk salınımı, nefes, burun koklama.
 * Duruşlar:
 *   "otur"   dik oturur (önden), ön patiler göğüste
 *   "ayakta" arka ayaklar üstünde dikilir (önden; gövde ~34 birim yüksekte, bacaklar görünür)
 *   "omuz"   omuza tünemiş (önden): ön patiler omuza basar, arka ayaklar omuz kenarından sarkar, kuyruk sırttan iner
 *   "dort"   dört ayak üstünde YANDAN (yürüyüş; burun +x yönünde, ayna ile -x): kambur sırt, kalça omuzdan yüksek
 * Poz (önden duruşlarda, hepsi 0..1, karışır): el (sağ ön pati kalkar, sallanır: selam) · facepalm (sol pati alna, baş öne eğik,
 *   gözler sıkı kapalı) · kafa (baş yana dönüş açısı °, facepalm'la "sağa sola sallama") · uzan (iki pati yukarı: raftan kapma) ·
 *   kucak (göğse bastırılan ürün listesi: urun2d türleri; patiler üstünden sarar) · agiz (ağız açıklığı: konuşma/bağırma) ·
 *   adim (dort: yürüyüş evresi, adım sayısı; sürekli artan değer) · gozKapa (göz kapalılığı, baygınlık vb.)
 */
export type RakunDurus = "otur" | "omuz" | "ayakta" | "dort";
export type RakunPoz = { orta?: number; el?: number; facepalm?: number; kafa?: number; uzan?: number; kucak?: string[]; agiz?: number; adim?: number; gozKapa?: number };

const OUT = "#1f1a17";
const KURK = "#8d867e";
const KURK_K = "#6c655e";
const KARIN = "#c2bbb1";
const MASKE = "#1e1b19";
const BEYAZ = "#f1eee8";
const PATI = "#3b3633";
const HALKA_K = "#2c2826";
type V2 = [number, number];
const lerp = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const rotP = (p: V2, c: V2, deg: number): V2 => {
  const r = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)];
};

/** ön kol: omuzdan patiye sivrilen kürk + koyu el (4 kısa parmak). kavra: parmaklar kıvrık */
const Kol: React.FC<{ a: V2; b: V2; w0?: number; w1?: number; kavra?: boolean; aci?: number }> = ({ a, b, w0 = 10, w1 = 7, kavra = false, aci }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.max(1, Math.hypot(dx, dy)), nx = -dy / L, ny = dx / L;
  const p = (pt: V2, w: number) => `${(pt[0] + nx * w).toFixed(1)} ${(pt[1] + ny * w).toFixed(1)}`;
  const m: V2 = [(a[0] + b[0]) / 2 + nx * 1.5, (a[1] + b[1]) / 2 + ny * 1.5];
  const ang = aci ?? (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g>
      <path d={`M ${p(a, w0 / 2)} Q ${p(m, (w0 + w1) / 4 + 1)} ${p(b, w1 / 2)} L ${p(b, -w1 / 2)} Q ${p(m, -(w0 + w1) / 4 - 1)} ${p(a, -w0 / 2)} Z`} fill={KURK} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
      <g transform={`translate(${b[0].toFixed(1)} ${b[1].toFixed(1)}) rotate(${(ang - 90).toFixed(1)})`}>
        <path d={kavra ? "M -6 -2 Q -7 6 -3 8 Q 0 10 3 8 Q 7 6 6 -2 Z" : "M -6 -2 Q -8 8 -4 11 Q -2 13 0 11 Q 2 13 4 11 Q 8 8 6 -2 Z"} fill={PATI} stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
        {kavra ? null : <path d="M -2 6 L -2 10 M 2 6 L 2 10" stroke="#57504b" strokeWidth={1} />}
      </g>
    </g>
  );
};

/** yandan dört ayaklı rakun (burun +x) */
const RakunYan: React.FC<{ t: number; adim: number; kirp: number; kuyruk: number; uid: string; agiz: number; kucak?: string[] }> = ({ t, adim, kirp, kuyruk, uid, agiz, kucak }) => {
  const nefes = Math.sin(t * 2.4) * 0.8;
  const ph = adim * Math.PI * 2;
  const bob = Math.abs(Math.sin(ph)) * 2.2;
  const bacak = (hx: number, faz: number, on: boolean, uzak: boolean) => {
    const a = Math.sin(ph + faz * Math.PI * 2) * (adim ? 20 : 0);
    const kalk = adim ? Math.max(0, Math.cos(ph + faz * Math.PI * 2)) * 7 : 0;
    const hy = -42, L = 40;
    const r = (a * Math.PI) / 180;
    const fx = hx + Math.sin(r) * L, fy = hy + Math.cos(r) * L - kalk;
    const diz: V2 = [hx + Math.sin(r) * L * 0.5 + (on ? 4 : -4), hy + Math.cos(r) * L * 0.5];
    return (
      <g key={`${hx}${faz}`} opacity={uzak ? 1 : 1}>
        <path d={`M ${hx - 9} ${hy - 6} Q ${diz[0] - 6} ${diz[1]} ${fx - 4} ${fy - 3} L ${fx + 5} ${fy - 3} Q ${diz[0] + 6} ${diz[1]} ${hx + 9} ${hy - 6} Z`} fill={uzak ? KURK_K : KURK} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M ${fx - 6} ${fy - 4} Q ${fx - 7} ${fy + 1} ${fx - 2} ${fy + 1} L ${fx + 9} ${fy + 1} Q ${fx + 10} ${fy - 3} ${fx + 5} ${fy - 5} Z`} fill={PATI} stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      </g>
    );
  };
  const kid = `rkyk-${uid}`;
  const kuyrukD = "M -78 -74 C -110 -82 -150 -76 -178 -58 C -194 -48 -196 -36 -186 -34 C -160 -40 -126 -52 -96 -54 C -88 -56 -80 -60 -76 -64 Z";
  return (
    <g transform={`translate(0 ${-bob})`}>
      <defs><clipPath id={kid}><path d={kuyrukD} /></clipPath></defs>
      {/* uzak bacaklar */}
      {bacak(48, 0.75, true, true)}
      {bacak(-46, 0.25, false, true)}
      {/* kuyruk: halkalı, ucu siyah, salınır */}
      <g transform={`rotate(${kuyruk * 0.8} -78 -70)`}>
        <path d={kuyrukD} fill={KURK} />
        <g clipPath={`url(#${kid})`}>
          {[-100, -122, -144, -166].map((x, i) => <path key={i} d={`M ${x} -100 L ${x + 10} -100 L ${x + 4} -20 L ${x - 6} -20 Z`} fill={HALKA_K} />)}
          <path d="M -200 -100 L -178 -100 L -184 -20 L -206 -20 Z" fill={HALKA_K} />
        </g>
        <path d={kuyrukD} fill="none" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      </g>
      {/* gövde: kambur sırt (kalça yüksek), göğüs önde alçak */}
      <path d={`M -84 -58 C -92 -86 -60 ${-110 - nefes} -18 ${-108 - nefes} C 20 -106 52 -94 70 -78 C 82 -66 80 -50 66 -42 C 40 -32 0 -34 -40 -36 C -66 -38 -82 -44 -84 -58 Z`} fill={KURK} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <path d="M -40 -40 C 0 -38 40 -36 62 -46 C 50 -40 20 -36 -10 -37 Z" fill={KARIN} opacity={0.8} />
      <g stroke={KURK_K} strokeWidth={2} strokeLinecap="round" opacity={0.7}>
        <path d="M -50 -96 l -3 -4 M -20 -104 l 0 -5 M 14 -100 l 2 -5 M 44 -88 l 3 -4" />
      </g>
      {/* yakın bacaklar */}
      {bacak(-46, 0.75, false, false)}
      {bacak(48, 0.25, true, false)}
      {/* ağızda/kucakta tek ürün (dört ayakta taşırken ağızda) */}
      {kucak && kucak.length ? <g transform="translate(128 -50) rotate(-8)"><Urun tur={kucak[0]} x={0} y={14} s={2.2} /></g> : null}
      {/* baş (yandan): kafa, kulak, maske bandı, sivri burun */}
      <g transform={`translate(0 ${nefes * 0.4})`}>
        <path d="M 72 -96 Q 76 -116 88 -112 Q 92 -100 86 -92 Z" fill={BEYAZ} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M 77 -98 Q 80 -110 86 -107 Q 87 -100 84 -95 Z" fill={MASKE} />
        <path d={`M 62 -86 Q 66 -104 90 -100 Q 112 -96 124 -80 L 136 ${-72 + agiz * 2} Q 138 -66 132 -64 L 112 ${-58 + agiz * 4} Q 86 -50 70 -58 Q 58 -66 62 -86 Z`} fill={KURK} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        <path d="M 90 -94 Q 104 -92 112 -82 Q 106 -86 92 -88 Z" fill={BEYAZ} />
        <path d="M 86 -86 Q 100 -90 114 -78 Q 116 -70 108 -70 Q 96 -72 84 -74 Q 78 -80 86 -86 Z" fill={MASKE} />
        <ellipse cx={103} cy={-80} rx={3.8} ry={3.8 * (1 - kirp)} fill="#0b0908" />
        {kirp < 0.5 ? <circle cx={104.5} cy={-81.5} r={1.3} fill="#ffffff" /> : null}
        <path d="M 112 -70 Q 124 -70 134 -66 Q 126 -60 112 -62 Z" fill={BEYAZ} />
        <ellipse cx={135} cy={-70} rx={4.5} ry={3.5} fill={MASKE} />
        {agiz > 0.05 ? <path d={`M 116 -61 Q 126 ${-58 + agiz * 6} 132 -62`} stroke="#2a1010" strokeWidth={2 + agiz * 3} fill="none" strokeLinecap="round" /> : null}
        <g stroke="#ece8e2" strokeWidth={1} opacity={0.7}><path d="M 128 -68 L 148 -74 M 128 -66 L 148 -64" /></g>
      </g>
    </g>
  );
};

export const Rakun: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  durus?: RakunDurus;
  /** başın bakış yönü -1 (sol) .. 1 (sağ) */
  bak?: number;
  /** aynalama (sola bakan) */
  ayna?: boolean;
  uid?: string;
  poz?: RakunPoz;
}> = ({ x, y, s = 1, frame, durus = "otur", bak = 0, ayna = false, uid = "rk", poz = {} }) => {
  const t = frame / 30;
  const kirp0 = (() => {
    const p = (t + 0.7) % 3.7;
    return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0;
  })();
  const el = Math.max(0, Math.min(1, poz.el ?? 0)), fp = Math.max(0, Math.min(1, poz.facepalm ?? 0)), uz = Math.max(0, Math.min(1, poz.uzan ?? 0));
  const agiz = Math.max(0, Math.min(1, poz.agiz ?? 0));
  const kucak = poz.kucak && poz.kucak.length ? poz.kucak : null;
  const kirp = Math.max(kirp0, poz.gozKapa ?? 0, fp > 0.6 ? 1 : 0);
  const nefes = Math.sin(t * 2.4) * 1.2;
  const kulak = Math.max(0, Math.sin(t * 0.9 + 1.3) - 0.92) * 60; // ara sıra kısa seğirme (derece)
  const kuyruk = Math.sin(t * 1.3) * 7;
  const kokla = agiz > 0.05 ? 0 : Math.max(0, Math.sin(t * 5.2)) * (Math.sin(t * 0.7) > 0.6 ? 1.6 : 0);
  if (durus === "dort") {
    return (
      <g transform={`translate(${x} ${y}) scale(${ayna ? -s : s} ${s})`}>
        <RakunYan t={t} adim={poz.adim ?? 0} kirp={kirp} kuyruk={kuyruk} uid={uid} agiz={agiz} kucak={kucak ?? undefined} />
      </g>
    );
  }
  const omuz = durus === "omuz";
  const ayakta = durus === "ayakta";
  const lift = ayakta ? 34 : 0;
  const bx = bak * 6;
  const clipK = `rkq-${uid}`;
  // gövde ve baş dönüşümleri (dış koordinata): kollar dışarıda çizilir, ikisini birden izler
  const govA = omuz ? -7 : 0;
  const tB = (p: V2): V2 => { const q = rotP(p, [0, 0], govA); return [q[0], q[1] - nefes * 0.5 - lift]; };
  const basA = bak * 6 + (poz.kafa ?? 0) + 7 * fp;   // facepalm: baş öne eğik (alnı patiye)
  const tH = (p: V2): V2 => { const q = rotP(p, [0, -118], basA); return [q[0] + bx, q[1] - nefes * 0.7 - lift]; };
  // kol hedefleri
  const omzL = tB([-22, -82]), omzR = tB([22, -82]);
  let patiL: V2 = tB(omuz ? [-24, -8] : [-10, -58]), patiR: V2 = tB(omuz ? [14, -8] : [10, -58]);
  if (kucak) { patiL = lerp(patiL, tB([-17, -64]), 1); patiR = lerp(patiR, tB([17, -66]), 1); }
  if (uz > 0) { patiL = lerp(patiL, tB([-30, -172]), uz); patiR = lerp(patiR, tB([30, -172]), uz); }
  if (el > 0) {
    const sal = Math.sin(t * 9) * 9 * el;
    patiR = lerp(patiR, [44 + sal, -150 - lift], el);
  }
  if (fp > 0) patiL = lerp(patiL, tH([-6, -146]), fp);
  // (B18 P2, genel) orta: sağ pati yukarı, orta parmak (anatomik el, rakun renginde)
  const orta = Math.max(0, Math.min(1, poz.orta ?? 0));
  if (orta > 0) patiR = lerp(patiR, [40, -150 - lift], orta);
  const kollarOnde = el > 0.3 || fp > 0.3 || uz > 0.3 || orta > 0.3;
  const kollar = (
    <g>
      <Kol a={omzL} b={patiL} kavra={!!kucak && fp < 0.3} aci={fp > 0.5 ? -40 : undefined} />
      <Kol a={omzR} b={patiR} kavra={!!kucak && el < 0.3} aci={el > 0.5 ? -100 + Math.sin(t * 9) * 12 : undefined} />
    </g>
  );
  // kucaktaki ürünler (göğüs önünde küçük yığın; 1 cm ≈ 3,9 birim)
  const yigin: [number, number, number][] = [[-12, -50, -14], [12, -52, 12], [0, -60, -4], [-4, -46, 6], [-15, -68, 18], [14, -72, -16]];
  const kucakN = kucak ? (
    <g>
      {kucak.slice(0, 6).map((u, i) => {
        const [px, py, a] = yigin[i];
        const q = tB([px, py]);
        return <Urun key={i} tur={u} v={i + 1} x={q[0]} y={q[1]} s={u === "kola" || u === "su" ? 2.4 : 3.2} a={a} />;
      })}
    </g>
  ) : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${ayna ? -s : s} ${s})`}>
      <defs>
        <clipPath id={clipK}>
          <path d={omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`} />
        </clipPath>
      </defs>
      {/* ayakta: arka bacaklar (gövdenin altında, ayaklar yerde) */}
      {ayakta ? (
        <g>
          {[-1, 1].map((k) => (
            <g key={k}>
              <path d={`M ${k * 6} ${-30 - lift + 14} Q ${k * 26} ${-18} ${k * 18} -6 L ${k * 8} -6 Q ${k * 6} -20 ${k * 2} ${-26 - lift + 14} Z`} fill={KURK_K} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
              <path d={`M ${k * 6} -8 Q ${k * 4} 1 ${k * 12} 1 L ${k * 26} 1 Q ${k * 28} -5 ${k * 20} -8 Z`} fill={PATI} stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
            </g>
          ))}
        </g>
      ) : null}
      {/* kuyruk: gövdenin arkasında; omuzda sırttan aşağı sarkar */}
      <g transform={`translate(0 ${-lift * 0.6}) rotate(${kuyruk} 18 -24)`}>
        <path d={omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`} fill={KURK} />
        <g clipPath={`url(#${clipK})`}>
          {(omuz ? [0, 20, 40, 60, 80, 100] : [-30, -50, -70, -90, -110]).map((k, i) =>
            omuz ? <path key={i} d={`M 0 ${k} Q 40 ${k + 14} 90 ${k + 4} L 90 ${k + 10} Q 40 ${k + 22} 0 ${k + 9} Z`} fill={HALKA_K} />
              : <path key={i} d={`M 10 ${k + 30} Q 50 ${k + 10} 100 ${k - 20} L 100 ${k - 11} Q 50 ${k + 18} 10 ${k + 39} Z`} fill={HALKA_K} />,
          )}
          {omuz ? <path d="M 10 108 L 60 108 L 60 130 L 10 130 Z" fill={HALKA_K} /> : <path d="M 56 -112 L 96 -112 L 96 -130 L 56 -130 Z" fill={HALKA_K} />}
        </g>
        <path d={omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`} fill="none" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      </g>
      {/* gövde: armut biçimi, nefesle hafif genişler; omuzda başa doğru hafif yaslanır */}
      <g transform={`translate(0 ${-nefes * 0.5 - lift})${omuz ? " rotate(-7 0 0)" : ""}`}>
        {ayakta ? null : (
          <>
            <ellipse cx={-22} cy={-16} rx={18} ry={16} fill={KURK_K} stroke={OUT} strokeWidth={3} />
            <ellipse cx={22} cy={-16} rx={18} ry={16} fill={KURK_K} stroke={OUT} strokeWidth={3} />
          </>
        )}
        <path d={`M ${-34 - nefes * 0.4} -4 C ${-44 - nefes} -44 -34 -84 -18 -98 L 18 -98 C 34 -84 ${44 + nefes} -44 ${34 + nefes * 0.4} -4 Q 0 6 ${-34 - nefes * 0.4} -4 Z`} fill={KURK} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -18 -12 C -24 -40 -18 -72 0 -82 C 18 -72 24 -40 18 -12 Q 0 -4 -18 -12 Z" fill={KARIN} opacity={0.85} />
        <g stroke={KURK_K} strokeWidth={2} strokeLinecap="round" opacity={0.7}>
          <path d="M -34 -40 l -4 3 M -36 -58 l -4 2 M 34 -40 l 4 3 M 36 -58 l 4 2 M -28 -76 l -3 3 M 28 -76 l 3 3" />
        </g>
        {/* arka ayaklar: omuzda parmaklar omuzun ön kenarından aşağı sarkar (tutunma); oturuşta önde */}
        {omuz ? (
          <g fill={PATI} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round">
            <path d="M -36 -6 q -6 12 0 20 q 4 2 6 -2 q 3 4 7 1 q 3 -2 2 -6 q 4 -2 2 -8 Z" />
            <path d="M 34 -6 q 6 12 0 20 q -4 2 -6 -2 q -3 4 -7 1 q -3 -2 -2 -6 q -4 -2 -2 -8 Z" />
          </g>
        ) : ayakta ? null : (
          <path d="M -38 -2 q -4 8 2 10 l 24 0 q 4 -6 -2 -10 Z M 38 -2 q 4 8 -2 10 l -24 0 q -4 -6 2 -10 Z" fill={PATI} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
        )}
      </g>
      {kucakN}
      {kollarOnde ? null : kollar}
      {/* baş */}
      <g transform={`translate(${bx} ${-nefes * 0.7 - lift}) rotate(${basA} 0 -118)`}>
        {[-1, 1].map((k) => (
          <g key={k} transform={`rotate(${k > 0 ? kulak : -kulak * 0.4} ${k * 24} -146)`}>
            <path d={`M ${k * 14} -150 Q ${k * 22} -176 ${k * 34} -170 Q ${k * 42} -156 ${k * 36} -140 Z`} fill={BEYAZ} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
            <path d={`M ${k * 19} -150 Q ${k * 25} -166 ${k * 32} -163 Q ${k * 36} -154 ${k * 33} -145 Z`} fill={MASKE} />
          </g>
        ))}
        <path d="M -42 -116 Q -46 -144 -24 -156 Q 0 -164 24 -156 Q 46 -144 42 -116 L 48 -104 L 36 -104 L 40 -96 Q 22 -88 0 -86 Q -22 -88 -40 -96 L -36 -104 L -48 -104 Z" fill={KURK} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -38 -104 Q -24 -92 0 -90 Q 24 -92 38 -104 Q 22 -98 0 -98 Q -22 -98 -38 -104 Z" fill={BEYAZ} opacity={0.8} />
        <path d="M -30 -136 Q -16 -148 -4 -138 Q -16 -136 -30 -130 Z M 30 -136 Q 16 -148 4 -138 Q 16 -136 30 -130 Z" fill={BEYAZ} />
        <path d="M -5 -156 Q 0 -158 5 -156 L 4 -122 L -4 -122 Z" fill={KURK_K} />
        <path d="M -40 -120 Q -36 -136 -20 -134 Q -8 -132 -4 -122 Q -6 -112 -16 -110 Q -30 -108 -40 -120 Z M 40 -120 Q 36 -136 20 -134 Q 8 -132 4 -122 Q 6 -112 16 -110 Q 30 -108 40 -120 Z" fill={MASKE} />
        {[-1, 1].map((k) => (
          <g key={`g${k}`}>
            <ellipse cx={k * 18 + bx * 0.3} cy={-122} rx={5.5} ry={5.5 * (1 - kirp)} fill="#0b0908" />
            {kirp < 0.5 ? <circle cx={k * 18 + bx * 0.3 + 1.8} cy={-124} r={1.8} fill="#ffffff" /> : null}
            {kirp > 0.3 ? <path d={fp > 0.6 ? `M ${k * 18 - 6} -124 Q ${k * 18} -119 ${k * 18 + 6} -124` : `M ${k * 18 - 6} -122 Q ${k * 18} -119 ${k * 18 + 6} -122`} stroke="#8a8078" strokeWidth={fp > 0.6 ? 2.6 : 2} fill="none" /> : null}
          </g>
        ))}
        <path d="M -14 -116 Q -10 -102 0 -98 Q 10 -102 14 -116 Q 6 -122 0 -122 Q -6 -122 -14 -116 Z" fill={BEYAZ} stroke={OUT} strokeWidth={2} />
        <g transform={`translate(0 ${-kokla})`}>
          <ellipse cx={0} cy={-108} rx={6} ry={4.5} fill={MASKE} />
          <circle cx={-2} cy={-110} r={1.4} fill="#ffffff" opacity={0.6} />
        </g>
        {agiz > 0.05 ? (
          <g>
            {/* açık ağız: koyu iç + pembe dil; alt çene aşağı iner */}
            <path d={`M -7 -100 Q 0 ${-99 + 10 * agiz} 7 -100 Q 0 -97 -7 -100 Z`} fill="#2a1010" stroke={OUT} strokeWidth={1.6} strokeLinejoin="round" />
            <path d={`M -4 ${-99 + 6 * agiz} Q 0 ${-97 + 8.5 * agiz} 4 ${-99 + 6 * agiz}`} stroke="#d87a86" strokeWidth={2 + 2 * agiz} fill="none" strokeLinecap="round" />
            <path d={`M -3 -100.5 L -2.4 -98.6 M 3 -100.5 L 2.4 -98.6`} stroke="#f4f0e8" strokeWidth={1.2} />
          </g>
        ) : <path d="M 0 -104 L 0 -100 M -4 -98 Q 0 -96 4 -98" stroke={OUT} strokeWidth={1.6} fill="none" strokeLinecap="round" />}
        <g stroke="#ece8e2" strokeWidth={1} opacity={0.7}>
          <path d="M -8 -104 L -30 -108 M -8 -102 L -28 -100 M 8 -104 L 30 -108 M 8 -102 L 28 -100" />
        </g>
      </g>
      {kollarOnde ? kollar : null}
      {orta > 0.6 ? <ElAnatomik x={patiR[0]} y={patiR[1] + 14} aci={-90} u={30} poz="orta" ten="#5c5862" golge="#45414c" tirnak="#3a3640" cizgiRenk="#1c1a20" detay={1} /> : null}
    </g>
  );
};
