/* =====================================================================================
 * KUYU KIZI (2D, GENEL; B17 "Kaydırma" için yazıldı, bölümden bağımsız). Uzun ıslak siyah saç yüzü örter,
 * beyaz uzun gecelik (ıslak gri lekeler, kirli etek), mavimsi solgun ten, uzun İNSAN parmakları (ElAnatomik: avuç + birleşik parmak,
 * başparmak kökü; ıslak parlaklık), morarmış kırık tırnaklar. Kollar tek siluet (omuz-dirsek-bilek, yumuşak dirsek, eklem kopmaz).
 * Yerel çizim, santimetre (SVG: y aşağı). Pozlar:
 *   "ayak"  önden ayakta (orijin: ayak ortası). esyaR/esyaL: elde taşınan eşya adı (esyaKasa, ör. "posetDolu"). adim 0..1, egik (baş eğimi °), kolR/kolL (öne uzanma 0..1), goz 0..1 (saç arasından tek göz),
 *           nefes 0..1 (duran gövde hafifçe kabarır), cene/agiz (saç aralanır, çene + konuşan ağız görünür)
 *   "sur"   önden emekleme / ekrandan çıkış (orijin: ellerin bastığı çizgi = ekran alt kenarı). cik 0..1 (aşağıdan yukarı görünür olur),
 *           sark 0..1 (saç ve kollar kenardan aşağı sarkar), goz 0..1, emek 0..1 (dirsek üstünde sürünme döngüsü evresi; emekG güç)
 *   "asil"  ÜST KENARDAN ASILI (B17 telefon: üst gövdesi camdan dışarıda, elleri çerçevenin üst kenarına takılı; orijin: üst kenar ortası,
 *           gövde aşağı sarkar). kivR/kivL (sıkışan parmakların kıvrımı 0..1), bas (başın kalkması 0..1), ufle 0..1 (sağ el ağza: parmak üfleme),
 *           siper 0..1 (sol kol yüze siper), gerR/gerL (el kenardan ayrılıp aşağı iner 0..1), govdeSon (camdaki kesilme çizgisi, cm)
 *   "yat"   yüzüstü yatış, ÜSTTEN (zemin düzlemi; orijin baş tepesi, +x vücut boyunca ayağa, +y sağ yan). nefes 0..1, kipir 0..1 (parmak),
 *           belEl 0..1 (sol el titreyerek beline gider)
 * Ortak: cene 0..1 (saç aralanır: çene ve ağız görünür), agiz 0..1 (ağız açıklığı; konuşma), dis 0..1 (sıkılmış dişler), sacDag 0..1 (darmadağın),
 *        damla 0..1 (saç uçlarından düşen su damlaları), t: saniye (saç salınımı, nefes, damla).
 * KuyuBacak: tek bacak (gecelik eteği + baldır + ayak; orijin diz üstü, aşağı sarkar); kiv (diz kırılması °), kipir (ayak parmakları).
 * ===================================================================================== */
import { esyaKasa } from "./esyaKasa";
import React from "react";
import { random } from "remotion";
import { ElAnatomik, type ElPoz } from "./el";

const TEN = "#c5cfd1", TEN_G = "#98a6ab", TEN_K = "#7a8a90", TIRNAK = "#3e3238", TIRNAK_K = "#5a3a48";
const GEC = "#e4e2da", GEC_G = "#b7b6ae", GEC_K = "#8c8a82", KIR = "#6c685a";
const SAC = "#07080a", SAC_P = "#2a2e34";
const O = "#141316";

export type KuyuPoz = "ayak" | "sur" | "asil" | "yat";
export type KuyuKizProps = {
  poz: KuyuPoz; t: number; adim?: number; egik?: number; kolR?: number; kolL?: number; cik?: number; sark?: number; goz?: number; nefes?: number; kipir?: number; ad?: string; esyaR?: string | null; esyaL?: string | null;
  cene?: number; agiz?: number; dis?: number; sacDag?: number; damla?: number; emek?: number; emekG?: number;
  kivR?: number; kivL?: number; bas?: number; ufle?: number; siper?: number; gerR?: number; gerL?: number; govdeSon?: number; belEl?: number;
  /** Sur: elY eller gövdeye göre aşağı (+) / yukarı (−) (yerel birim; eller bir kenarı tutarken gövde kayar), sinir: dikiş çizgisi (yerel y; kolları ve saçı ezer), sinirG ezme gücü 0..1 */
  elY?: number; sinir?: number; sinirG?: number;
  /** Ayak (B17 P2): kalk, sirt, parmakUcu, kir, gozS, sacAc, boyun (bkz. Ayak) */
  kalk?: number; sirt?: boolean; parmakUcu?: number; kir?: number; gozS?: number; sacAc?: number; boyun?: number;
  /** Ayak (B17 P2 v2): yürüyüş gücü 0..1 (adim evresiyle: ağırlık aktarımı, öne çıkan bacak dizini gecelikte belli eder, ayak öne/aşağı, arka topuk kalkar, kollar sarkık salınır) */
  yurK?: number;
};

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const P = (yay: number, kiv: number) => ({ yay, kiv });
/** kenarı kavrayan el (sırt izleyiciye): parmaklar kıvrık, başparmak altta */
const KAVRA: ElPoz = { parmak: [P(-5, 0.42), P(-1, 0.46), P(3, 0.5), P(8, 0.56)], bas: { aci: 34, kiv: 0.3, acik: 0.35 }, yuz: "sirt" };
/** boşluğu yoklayan el: parmaklar ayrık, uçlar hafif kıvrık (kipir ile sırayla oynar) */
const yokla = (k: number, tt: number): ElPoz => ({
  parmak: [P(-12, 0.18 + 0.2 * k * (0.5 + 0.5 * Math.sin(tt * 5.1))), P(-3, 0.12 + 0.22 * k * (0.5 + 0.5 * Math.sin(tt * 5.1 + 1.3))), P(6, 0.16 + 0.22 * k * (0.5 + 0.5 * Math.sin(tt * 5.1 + 2.4))), P(15, 0.22 + 0.2 * k * (0.5 + 0.5 * Math.sin(tt * 5.1 + 3.3)))],
  bas: { aci: 55, kiv: 0.12, acik: 0.85 }, yuz: "sirt",
});
const YAT_EL: ElPoz = { parmak: [P(-6, 0.2), P(-2, 0.18), P(3, 0.22), P(9, 0.28)], bas: { aci: 40, kiv: 0.15, acik: 0.55 }, yuz: "sirt" };

/** ıslak saç tutamları: kök (x0,y0) etrafında, aşağı doğru uzun dalgalı şeritler; aralik: ortadaki tutamlar yana açılır (yüz görünür); aralikX: yarığın ekseni (göz hizası, yerel birim) */
const Sac: React.FC<{ x: number; y: number; gen: number; boy: number; t: number; n?: number; tohum: string; uzat?: number; on?: boolean; aralik?: number; aralikX?: number; dag?: number; yon?: number }> = ({ x, y, gen, boy, t, n = 34, tohum, uzat = 0, on = false, aralik = 0, aralikX = 0, dag = 0, yon = 1 }) => {
  const s: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const r = random(`${tohum}${i}`), r2 = random(`${tohum}b${i}`);
    const merkez = u - 0.5;
    // aralık ekseni aralikX'te (göz hizası); açılınca kökler de yana kayar, göz bir yarıktan görünür
    const ma = merkez - aralikX / (gen * 0.55);
    const ac = aralik * Math.sign(ma || 0.01) * Math.max(0, 0.5 - Math.abs(ma)) * gen * 0.62;
    const x0 = x + merkez * gen * 0.55 + ac * (0.25 + 0.4 * aralik);
    const x1 = x + merkez * gen * (1.0 + 0.25 * r + 0.5 * dag) + ac;
    const L = (boy * (0.78 + 0.3 * r2) + uzat * (0.7 + 0.5 * r)) * (1 - 0.25 * dag * r);
    const sal = Math.sin(t * 1.1 + i * 0.7) * 1.2 + Math.sin(t * 0.37 + i) * 0.8 + dag * (r - 0.5) * 9;
    const mx = (x0 + x1) / 2 + (r - 0.5) * 6 + sal * 0.6 + ac * 0.4;
    const k = 2.2 + 3.4 * r2;
    s.push(<path key={i} d={`M${x0 - k / 2},${y} Q${mx - k},${y + yon * L * 0.5} ${x1 + sal - k * 0.3},${y + yon * L} L${x1 + sal + k * 0.3},${y + yon * (L - 1)} Q${mx + k},${y + yon * L * 0.5} ${x0 + k / 2},${y} Z`}
      fill={i % 5 === 2 ? SAC_P : SAC} opacity={on ? 0.97 : 1} />);
    // ıslak parıltı (bazı tutamlarda ince açık çizgi)
    if (i % 6 === 1) s.push(<path key={`p${i}`} d={`M${x0},${y + yon * 2} Q${mx - 0.5},${y + yon * L * 0.5} ${x1 + sal},${y + yon * L * 0.86}`} stroke="#5a6470" strokeWidth={0.35} fill="none" opacity={0.6} />);
  }
  return <g>{s}</g>;
};

/** saç uçlarından düşen damlalar (yerel; kök noktaları + düşme boyu) */
const Damlalar: React.FC<{ uclar: [number, number][]; t: number; boy?: number; tohum: string; g?: number }> = ({ uclar, t, boy = 40, tohum, g = 1 }) => (
  g <= 0.01 ? null : (
    <g>{uclar.map(([x, y], i) => {
      const per = 0.7 + random(`${tohum}d${i}`) * 0.9, faz = random(`${tohum}f${i}`) * per;
      const u = ((t + faz) % per) / per;
      const sis = u < 0.45 ? u / 0.45 : 1;                                  // ucta şişer
      const dy = u < 0.45 ? 0 : boy * ((u - 0.45) / 0.55) ** 2;            // sonra düşer
      return <g key={i} opacity={g * (u > 0.92 ? (1 - u) / 0.08 : 1)}>
        <ellipse cx={x} cy={y + dy + 0.8 * sis} rx={0.55 + 0.35 * sis} ry={0.75 + 0.6 * sis + (u > 0.45 ? 0.8 : 0)} fill="#c8d6dc" opacity={0.75} />
        <circle cx={x - 0.25} cy={y + dy + 0.4} r={0.22} fill="#fff" opacity={0.9} />
      </g>;
    })}</g>
  )
);

/** el (ElAnatomik): aci = parmakların gösterdiği yön (derece, 0 = aşağı), ayna = sağ el (izleyicinin solundaki) */
const El: React.FC<{ x: number; y: number; aci: number; s?: number; ayna?: boolean; poz?: ElPoz | string; kiv?: number; boy?: number }> = ({ x, y, aci, s = 1, ayna = false, poz = KAVRA, kiv = 0, boy = 1 }) => (
  <g>
    <ElAnatomik x={x} y={y} aci={90 + aci} u={8.6 * s} ten={TEN} golge={TEN_K} tirnak={TIRNAK} cizgi={0.55 * s} cizgiRenk={O} poz={poz} ayna={ayna} detay={1} uzun={1.16} ince={0.9} parmakKiv={kiv} boy={boy} bilekGen={0.58} />
  </g>
);

/** kol: omuz -> dirsek -> bilek; TEK SİLUET (önce iki parçanın dış çizgisi, sonra dolgusu; dirsekte dikiş yok), ıslak parlaklık */
const Kol: React.FC<{ a: [number, number]; b: [number, number]; c: [number, number]; k?: number; kol?: boolean }> = ({ a, b, c, k = 3.6, kol = false }) => {
  const d1 = `M${a[0]},${a[1]} L${b[0]},${b[1]}`, d2 = `M${b[0]},${b[1]} L${c[0]},${c[1]}`;
  const w1 = k * 2, w2 = k * 1.55;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d1} stroke={O} strokeWidth={w1 + 1.2} />
      <path d={d2} stroke={O} strokeWidth={w2 + 1.2} />
      <path d={d1} stroke={kol ? GEC : TEN} strokeWidth={w1} />
      <path d={`M${b[0]},${b[1]} L${(b[0] + c[0]) / 2},${(b[1] + c[1]) / 2}`} stroke={TEN} strokeWidth={(w1 + w2) / 2} />
      <path d={d2} stroke={TEN} strokeWidth={w2} />
      {/* ön kolda damar ve ıslak parlaklık */}
      <path d={`M${b[0] * 0.75 + c[0] * 0.25 + 0.6},${b[1] * 0.75 + c[1] * 0.25} L${b[0] * 0.25 + c[0] * 0.75 + 0.4},${b[1] * 0.25 + c[1] * 0.75}`} stroke="#e4ecee" strokeWidth={0.7} opacity={0.6} />
      <path d={`M${b[0] * 0.6 + c[0] * 0.4 - 0.8},${b[1] * 0.6 + c[1] * 0.4} q0.8,2 0.2,4`} stroke={TEN_K} strokeWidth={0.35} opacity={0.7} />
    </g>
  );
};

const Goz: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  a <= 0.01 ? null : (
    <g opacity={a}>
      <path d={`M${x - 3.4},${y} Q${x},${y - 2.6 * a} ${x + 3.4},${y} Q${x},${y + 2.4 * a} ${x - 3.4},${y} Z`} fill="#e6e2d6" stroke="#4a2228" strokeWidth={0.4} />
      <path d={`M${x - 2.6},${y + 0.3} l1.3,-0.4 M${x + 2.2},${y - 0.2} l-1,0.5 M${x - 2.2},${y - 0.6} l0.9,0.3`} stroke="#b02a2a" strokeWidth={0.22} />
      <circle cx={x + 0.2} cy={y} r={1.45} fill="#1a1414" />
      <circle cx={x + 0.2} cy={y} r={1.5} fill="none" stroke="#4a3a30" strokeWidth={0.3} />
      <circle cx={x + 0.6} cy={y - 0.5} r={0.28} fill="#fff" opacity={0.85} />
      <path d={`M${x - 3.6},${y - 0.4} Q${x},${y - 3.4} ${x + 3.6},${y - 0.4}`} stroke="#3a2a30" strokeWidth={0.5} fill="none" opacity={0.8} />
    </g>
  )
);

/** çene + ağız (saç aralanınca görünür): solgun, morumsu dudak; agiz açıklık, dis sıkılmış dişler */
const Cene: React.FC<{ x: number; y: number; a: number; agiz: number; dis: number }> = ({ x, y, a, agiz, dis }) => (
  a <= 0.01 ? null : (
    <g opacity={cl(a * 1.4)}>
      <path d={`M${x - 6},${y - 4} Q${x - 6.5},${y + 4} ${x},${y + 6.5} Q${x + 6.5},${y + 4} ${x + 6},${y - 4} Z`} fill={TEN_G} />
      <path d={`M${x - 4},${y + 4.6} Q${x},${y + 6.2} ${x + 4},${y + 4.6}`} stroke={TEN_K} strokeWidth={0.5} fill="none" />
      {(() => {
        const h = 0.4 + 3.2 * agiz, w = 3.2 + 0.4 * agiz;
        return <g>
          <path d={`M${x - w},${y} Q${x},${y - 0.9} ${x + w},${y} Q${x},${y + h} ${x - w},${y} Z`} fill={agiz > 0.08 || dis > 0.1 ? "#1a0e12" : "#6a5260"} stroke="#4a3440" strokeWidth={0.45} />
          {dis > 0.05 ? <g opacity={dis}><rect x={x - w * 0.8} y={y - 0.5} width={w * 1.6} height={Math.max(0.9, h * 0.55)} rx={0.3} fill="#d8d4c4" />
            {[-0.5, -0.17, 0.17, 0.5].map((u, i) => <path key={i} d={`M${x + u * w * 1.4},${y - 0.4} l0,${Math.max(0.9, h * 0.55)}`} stroke="#8a8474" strokeWidth={0.2} />)}</g> : null}
          <path d={`M${x - w * 0.8},${y + h * 0.55 + 0.6} Q${x},${y + h * 0.55 + 1.6} ${x + w * 0.8},${y + h * 0.55 + 0.6}`} stroke="#7a6070" strokeWidth={0.6} fill="none" opacity={0.7} />
        </g>;
      })()}
    </g>
  )
);

// ------------------------------------------------------------------------------- AYAKTA (önden / arkadan)
// B17 P2 (genel): kalk 0..1 (0 = dört ayak üstü çömelmiş, kameraya dönük; 1 = dik), sirt (arkadan: yüz yok, saç sırtta),
// parmakUcu 0..1 (yere tam basmayan adım: topuk kalkık, ayak havada süzülür), kir -1..1 (ters kırılan eklem: omuz/baş asimetrisi),
// gozS (göz büyüklüğü), sacAc 0..1 (saç ek aralanma; yüz yine örtülü kalır, yalnız göz yarığı açılır), boyun 0..1 (baş öne uzanır: yüze eğilme)
const Ayak: React.FC<KuyuKizProps> = ({ t, adim = 0, egik = 8, kolR = 0, kolL = 0, goz = 0, cene = 0, agiz = 0, dis = 0, damla = 0, ad = "kk",
  kalk = 1, sirt = false, parmakUcu = 0, kir = 0, gozS = 1, sacAc = 0, boyun = 0, yurK = 0, nefes = 0, esyaR = null, esyaL = null }) => {
  const k = cl(kalk);
  // B17 P3 (genel): duran kızda nefes (0..1): gövde ayaktan çok hafif kabarır/iner (donuk poz yok), saç zaten salınır
  const nf = nefes * Math.sin(t * 1.45);
  const yk = cl(yurK) * k;
  const sw = Math.sin(adim * Math.PI * 2);
  // B17 P2 v2: yürüyüşte ağırlık aktarımı (gövde basan bacağa kayar), basışta küçük çöküş, kalkışta yükselme
  const agX = yk * 1.6 * sw, agY = yk * 1.1 * Math.abs(Math.cos(adim * Math.PI * 2));
  // gövde katlanması: kalça yüksekliği (diz bükülür) + öne eğilme açısı (önden bakışta gövde kısalır, baş göğsün önüne düşer)
  const kalca = -75 * (0.42 + 0.58 * k) - parmakUcu * Math.abs(sw) * 1.2 + agY;
  const bAci = ((1 - k) * 78 * Math.PI) / 180, cb = Math.cos(bAci), sb = Math.sin(bAci);
  const govL = 51;
  const omY = kalca - govL * cb;
  // omuzlar adımla ters yönde hafif döner (önden: biri iner biri kalkar)
  const omR: [number, number] = [-15 - kir * 1.5 + agX * 0.6, omY + kir * 4 + yk * 0.9 * sw], omL: [number, number] = [15 - kir * 1.5 + agX * 0.6, omY - kir * 4 - yk * 0.9 * sw];
  const bas: [number, number] = [egik * 0.25 + kir * 3 + agX * 0.4, omY - 15 * cb + 12 * sb + boyun * 6];
  // eller: dik -> yanlarda sarkar (kolR/kolL öne uzanır); çömelik -> yere basar (dirsekler dışa, ters kırık); yürürken sarkık kollar bacaklarla zıt salınır
  const elDik = (yon: number, kol: number): [number, number] => {
    const ss = yk * (yon > 0 ? -1 : 1) * sw;
    return [yon * (19 - kol * 6) + agX * 0.5 + ss * 0.8, -72 - kol * 52 - Math.max(0, ss) * 2.6 + Math.max(0, -ss) * 0.8];
  };
  const elYer = (yon: number): [number, number] => [yon * 23, -1.5];
  const lerp = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const kk = Math.pow(k, 0.7);
  const elR = lerp(elYer(-1), elDik(-1, kolR), kk), elL = lerp(elYer(1), elDik(1, kolL), kk);
  const dis0 = (1 - k) * 10;
  const dR: [number, number] = [(omR[0] + elR[0]) / 2 - 3 - dis0, (omR[1] + elR[1]) / 2 - dis0 * 0.4];
  const dL: [number, number] = [(omL[0] + elL[0]) / 2 + 3 + dis0, (omL[1] + elL[1]) / 2 - dis0 * 0.4];
  const acik = Math.max(goz, cene);
  const ust = `kau${ad}`, alt = `kaa${ad}`;
  const sY = -kalca / 75;                                   // alt gövde (etek) dikey ölçek
  // ayaklar + baldırlar (gecelik eteğinin altından): adımda öne çıkan ayak aşağı-öne (kameraya yakın: biraz büyük), havadayken parmak ucu;
  // arkadaki ayağın topuğu kalkar. Diz eteğe vurur (etek o yanda kalkar, kırışık).
  const faz = (yon: number) => Math.sin(adim * Math.PI * 2 + (yon > 0 ? Math.PI : 0));
  const ayak = (yon: number) => {
    const fz = faz(yon);
    const kalkis = Math.max(0, fz) * (2 + 3 * parmakUcu) * (0.4 + 0.6 * Math.max(yk, 1 - k)) + Math.max(0, fz) * 1.5 * yk;
    const one = yk * fz * 2.2;                                // kameraya doğru (aşağı ve büyük)
    const kisa = 1 - 0.35 * parmakUcu - 0.15 * yk * Math.max(0, -fz);
    const x0 = yon * 6 + sw * yon * 1.5 * (1 - yk) + yon * yk * 0.6;
    return (
      <g key={yon} transform={`translate(${x0.toFixed(2)},${(-kalkis + one).toFixed(2)}) scale(${(1 + 0.06 * yk * fz).toFixed(3)},${kisa.toFixed(3)})`}>
        {/* baldır: eteğin altından bileğe incelir */}
        <path d={`M-3.9,-26 Q-4.6,-19 -3.4,-12 L3.2,-12 Q4.6,-19 4,-26 Z`} fill={TEN} stroke={O} strokeWidth={0.6} />
        <path d="M2.6,-25 Q3.4,-19 2.4,-13" stroke={TEN_G} strokeWidth={1.1} fill="none" opacity={0.7} />
        {/* ayak (önden, anatomik): bilek kemikleri, öne genişleyen üst ayak, beş ayrı parmak (başparmak içte, büyük); ıslak parlaklık */}
        {(() => {
          const ic = -yon;                                      // başparmak yönü (vücudun ortasına doğru)
          const parm = [[3.5, 1.55, 1.45], [1.25, 1.1, 1.15], [-0.75, 1.0, 1.05], [-2.55, 0.9, 0.95], [-4.05, 0.78, 0.85]];
          return (
            <g>
              <path d={`M-3.1,-12 C-3.3,-7.5 ${-4.6 - ic * 0.4},-4.2 ${-5 - ic * 0.3},-1.4 Q${-5 - ic * 0.3},0.2 ${-3.6 - ic * 0.3},0.3 L${3.6 + ic * 0.6},0.3 Q${5 + ic * 0.6},0.2 ${5 + ic * 0.5},-1.4 C${4.6 + ic * 0.4},-4.2 3.3,-7.5 3.1,-12 Z`}
                fill={TEN} stroke={O} strokeWidth={0.5} strokeLinejoin="round" />
              {parm.map(([px, rx, ry], j) => (
                <g key={j}>
                  <ellipse cx={px * ic} cy={0.55 - (j === 0 ? 0.1 : 0)} rx={rx} ry={ry} fill={TEN} stroke={O} strokeWidth={0.4} />
                  <ellipse cx={px * ic} cy={0.15} rx={rx * 0.55} ry={ry * 0.4} fill={KIR} opacity={0.55} />
                </g>
              ))}
              <path d={`M${ic * 2.6},-10.4 q${ic * 1.1},0.6 ${ic * 0.6},1.8 M${-ic * 2.6},-9.4 q${-ic * 1},0.6 ${-ic * 0.5},1.7`} stroke={TEN_K} strokeWidth={0.45} fill="none" opacity={0.8} />
              <path d={`M${ic * 0.6},-9.5 Q${ic * 1.2},-5.5 ${ic * 2.2},-2.6`} stroke={TEN_K} strokeWidth={0.4} fill="none" opacity={0.55} />
              <path d={`M${-ic * 0.8},-10 Q${-ic * 0.2},-6 ${ic * 0.6},-3.2`} stroke="#eef4f8" strokeWidth={0.7} fill="none" opacity={0.5} />
              <path d="M-4.6,-1.6 Q0,-2.4 4.8,-1.4" stroke={KIR} strokeWidth={1} opacity={0.45} fill="none" />
            </g>
          );
        })()}
      </g>
    );
  };
  // etek ucu: öne çıkan bacak tarafında diz eteği iter (kalkar), ters tarafta sarkar
  const dzR = yk * Math.max(0, faz(-1)) * 4, dzL = yk * Math.max(0, faz(1)) * 4;
  const gecelik = (
    <g>
      <path d={`M-14,-127 Q-21,-90 ${-24 - sw * 2},${-16 - dzR} Q-12,${-12 - dzR} ${0 + sw * 2},-15 Q12,${-12 - dzL} ${24 - sw * 2},${-16 - dzL} Q21,-90 14,-127 Q0,-131 -14,-127 Z`} fill={GEC} stroke={O} strokeWidth={0.8} strokeLinejoin="round" />
      {yk > 0.02 ? <path d={`M${-9 + agX},-70 Q${-8 - dzR * 0.5},-44 ${-7},${-20 - dzR} M${9 + agX},-70 Q${8 + dzL * 0.5},-44 ${7},${-20 - dzL}`} fill="none" stroke={GEC_K} strokeWidth={1.3} opacity={0.5 * yk} /> : null}
      <path d={`M-22,-40 Q-10,-30 -6,-12 M8,-60 Q14,-40 20,-14 M-4,-100 Q-2,-70 -8,-48`} fill="none" stroke={GEC_G} strokeWidth={1.4} opacity={0.7} />
      <path d={`M${-24 - sw * 2},${-16 - dzR} Q-12,${-10 - dzR} ${0 + sw * 2},-15 Q12,${-10 - dzL} ${24 - sw * 2},${-16 - dzL} L${23 - sw * 2},${-24 - dzL} Q0,-19 ${-23 - sw * 2},${-24 - dzR} Z`} fill={KIR} opacity={0.55} />
      <ellipse cx={8} cy={-82} rx={7} ry={14} fill={GEC_K} opacity={0.35} />
      <ellipse cx={-6} cy={-108} rx={6} ry={9} fill={GEC_K} opacity={0.3} />
    </g>
  );
  const kollar = (
    <g>
      <Kol a={omR} b={dR} c={elR} k={3.1} />
      <Kol a={omL} b={dL} c={elL} k={3.1} />
      {/* B17 P4 (GENEL): elde taşınan eşya (esyaKasa el eşyası; rig birimi -> cm: 100/507), saplarından sarkar */}
      {esyaR ? esyaKasa(esyaR, elR[0], elR[1] + 1.5, 0.197, 0) : null}
      {esyaL ? esyaKasa(esyaL, elL[0], elL[1] + 1.5, 0.197, 0) : null}
      <El x={elR[0]} y={elR[1]} aci={(1 - kk) * 175 + kk * (kolR * 150 + 3)} s={0.95} ayna poz={kolR > 0.3 ? yokla(1, t) : k < 0.6 ? YAT_EL : "rahat"} />
      <El x={elL[0]} y={elL[1]} aci={-((1 - kk) * 175 + kk * (kolL * 150 + 3))} s={0.95} poz={kolL > 0.3 ? yokla(1, t + 1) : k < 0.6 ? YAT_EL : "rahat"} />
    </g>
  );
  return (
    <g transform={`rotate(${kir * 3},0,${kalca})${nf ? ` scale(${(1 + 0.003 * nf).toFixed(4)},${(1 + 0.007 * nf).toFixed(4)})` : ""}`}>
      <defs>
        <clipPath id={ust}><rect x={-80} y={-200} width={160} height={125} /></clipPath>
        <clipPath id={alt}><rect x={-80} y={-75.5} width={160} height={90} /></clipPath>
      </defs>
      {ayak(-1)}{ayak(1)}
      {/* gecelik iki parça: etek (diz bükülünce kısalır) + üst gövde (öne eğilince kısalır); aynı çizim, dikişsiz */}
      <g transform={`scale(1,${sY.toFixed(4)})`}><g clipPath={`url(#${alt})`}>{gecelik}</g></g>
      <g transform={`translate(0,${kalca.toFixed(2)}) scale(1,${cb.toFixed(4)}) translate(0,75)`}><g clipPath={`url(#${ust})`}>{gecelik}</g></g>
      {sirt ? null : kollar}
      <path d={`M-4,${omY - 6} L-4.5,${omY} L4.5,${omY} L4,${omY - 6} Z`} fill={TEN_G} />
      <g transform={`rotate(${egik},${bas[0]},${bas[1] + 10})`}>
        <ellipse cx={bas[0]} cy={bas[1]} rx={9.5} ry={12.5} fill={sirt ? SAC : TEN_G} />
        <ellipse cx={bas[0]} cy={bas[1] - 3} rx={11} ry={11} fill={SAC} />
        {sirt ? null : <>
          {/* yüz çizgileri saç kepinin ÜSTÜNDE: saç aralanınca göz/çene görünür (kep altında kalıyordu) */}
          <g transform={`translate(${bas[0] + 3},${bas[1] - 1.5}) scale(${gozS}) translate(${-(bas[0] + 3)},${-(bas[1] - 1.5)})`}><Goz x={bas[0] + 3} y={bas[1] - 1.5} a={goz} /></g>
          <Cene x={bas[0]} y={bas[1] + 6} a={cene} agiz={agiz} dis={dis} />
        </>}
        <Sac x={bas[0]} y={bas[1] - 10} gen={sirt ? 32 : 30} boy={62} t={t} n={sirt ? 46 : 40} tohum={`${ad}s`} on aralik={sirt ? 0 : Math.min(1, acik * 0.9 + sacAc * 0.5)} aralikX={(3 + 2 * sacAc) * goz * Math.min(1.6, gozS)} />
        <Damlalar uclar={[[bas[0] - 8, bas[1] + 52], [bas[0] + 5, bas[1] + 56], [bas[0] + 12, bas[1] + 48]]} t={t} tohum={ad} g={damla} boy={30} />
      </g>
      {sirt ? kollar : null}
    </g>
  );
};

// ------------------------------------------------------------------------------- EMEKLEME / EKRANDAN ÇIKIŞ (önden)
const Sur: React.FC<KuyuKizProps> = ({ t, cik = 1, sark = 0, goz = 0, cene = 0, agiz = 0, dis = 0, sacDag = 0, damla = 0, emek = 0, emekG = 0, kipir = 0, elY = 0, sinir, sinirG = 1, ad = "ks" }) => {
  const c = cl(cik);
  const H = 64;
  const esik = -H * c;
  const nef = Math.sin(t * 2.2) * 0.6;
  // sürünme döngüsü: sağ/sol dirsek sırayla öne atılır, omuzlar kayar, baş sallanır
  const e1 = Math.sin(emek * Math.PI * 2) * emekG, e2 = Math.sin(emek * Math.PI * 2 + Math.PI) * emekG;
  const omR: [number, number] = [-17 + e1 * 1.5, -31 + nef + e1 * 2], omL: [number, number] = [17 + e2 * 1.5, -31 + nef + e2 * 2];
  const elR: [number, number] = [-25 - e1 * 2, -1 + Math.max(0, e1) * -4 + elY], elL: [number, number] = [25 + e2 * 2, -1 + Math.max(0, e2) * -4 + elY];
  // dirsek: elY yokken klasik poz; elY varken iki kemikli çözüm (kol boyu sabit, dirsek dışa); kol boyunu aşarsa kol GERİLİR (incelir)
  const dirsek = (S: [number, number], E: [number, number], yon: number, d0: [number, number]): [[number, number], number] => {
    if (Math.abs(elY) < 0.5) return [d0, 1];
    const l1 = 21, l2 = 19, dx = E[0] - S[0], dy = E[1] - S[1], d = Math.hypot(dx, dy) || 1;
    if (d >= l1 + l2 - 0.5) return [[S[0] + dx * 0.53 + yon * 1.2, S[1] + dy * 0.53], cl((l1 + l2) / d, 0.45, 1)];
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const mx = S[0] + (dx * a) / d, my = S[1] + (dy * a) / d;
    const nx = -dy / d, ny = dx / d, sg = nx * yon >= 0 ? 1 : -1;
    return [[mx + nx * hh * sg, my + ny * hh * sg], 1];
  };
  const [dR, gR] = dirsek(omR, elR, -1, [-34 - e1 * 2, -18 - sark * 6 + e1 * 3]);
  const [dL, gL] = dirsek(omL, elL, 1, [34 + e2 * 2, -18 - sark * 6 + e2 * 3]);
  const bas: [number, number] = [(e1 - e2) * 1.2, -21 + sark * 4];
  const id = `kkc${ad}`;
  const acik = Math.max(goz, cene);
  return (
    <g>
      <defs><clipPath id={id}><rect x={-90} y={esik} width={180} height={220} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {c > 0.75 ? <g opacity={cl((c - 0.75) * 4)}><path d={`M-19,-30 Q-13,-42 0,-43 Q13,-42 19,-30 Q0,-27 -19,-30 Z`} fill={GEC_G} stroke={O} strokeWidth={0.8} /><path d="M-9,-38 Q-4,-34 -7,-30 M8,-40 Q11,-35 7,-31" fill="none" stroke={GEC_K} strokeWidth={1.2} opacity={0.7} /></g> : null}
        <Kol a={omR} b={dR} c={elR} k={3.2 * (0.55 + 0.45 * gR)} />
        <Kol a={omL} b={dL} c={elL} k={3.2 * (0.55 + 0.45 * gL)} />
        <ellipse cx={bas[0]} cy={bas[1]} rx={10} ry={11.5} fill={TEN_G} />
        <ellipse cx={bas[0]} cy={bas[1] - 4} rx={11.5} ry={10} fill={SAC} />
        {/* yüz çizgileri saç kepinin ÜSTÜNDE: saç aralanınca göz/çene görünür (kep altında kalıyordu) */}
        <Goz x={bas[0] + 2.5} y={bas[1] + 1} a={goz} />
        <Cene x={bas[0]} y={bas[1] + 6.5} a={cene} agiz={agiz} dis={dis} />
        <Sac x={bas[0]} y={bas[1] - 9} gen={30} boy={26} t={t} n={44} tohum={`${ad}s`} uzat={sark * 70} on aralik={acik} aralikX={2.5 * goz} dag={sacDag} />
        <El x={elR[0]} y={elR[1] - 6} aci={6 + sark * 10} ayna kiv={0.05 + kipir * 0.12 * (0.5 + 0.5 * Math.sin(t * 4.7))} />
        <El x={elL[0]} y={elL[1] - 6} aci={-6 - sark * 10} kiv={0.05 + kipir * 0.12 * (0.5 + 0.5 * Math.sin(t * 4.7 + 1.9))} />
      </g>
      {sark > 0.01 && c > 0.3 ? <g opacity={cl((c - 0.3) * 3)}><Sac x={bas[0]} y={-1} gen={26} boy={8} t={t} n={26} tohum={`${ad}k`} uzat={sark * 60} on dag={sacDag} /></g> : null}
      {/* dikiş (iki video arasındaki kayan sınır) kolları ve saçı ezer: koyu bant, çizginin iki yanında kabarma, ezik parlaklık */}
      {sinir !== undefined && sinirG > 0.01 ? <g opacity={sinirG}>
        {[elR, elL].map((E, i) => {
          const S = i ? omL : omR, D = i ? dL : dR;
          // kolun dikişi kestiği nokta (dirsek->el ya da omuz->dirsek parçası)
          const kes = (P: [number, number], Q: [number, number]) => (P[1] - sinir) * (Q[1] - sinir) <= 0 && P[1] !== Q[1] ? P[0] + ((sinir - P[1]) / (Q[1] - P[1])) * (Q[0] - P[0]) : null;
          const x = kes(D, E) ?? kes(S, D);
          if (x === null) return null;
          return <g key={i}>
            <ellipse cx={x} cy={sinir - 1.6} rx={3.6} ry={1.4} fill={TEN} stroke={O} strokeWidth={0.4} />
            <ellipse cx={x} cy={sinir + 1.6} rx={3.6} ry={1.4} fill={TEN} stroke={O} strokeWidth={0.4} />
            <path d={`M${x - 3},${sinir - 1.2} Q${x},${sinir - 0.4} ${x + 3},${sinir - 1.2}`} stroke={TEN_K} strokeWidth={0.5} fill="none" />
          </g>;
        })}
        <rect x={-60} y={sinir - 0.55} width={120} height={1.1} fill="#050607" opacity={0.9} />
        <rect x={-60} y={sinir - 1.3} width={120} height={0.5} fill="#ffffff" opacity={0.25} />
      </g> : null}
      <Damlalar uclar={[[bas[0] - 9, 6 + sark * 50], [bas[0] + 2, 9 + sark * 58], [bas[0] + 11, 5 + sark * 46], [-27, 8], [27, 9]]} t={t} tohum={ad} g={damla} boy={45} />
    </g>
  );
};

// ------------------------------------------------------------------------------- ÜST KENARDAN ASILI (önden; telefon camından dışarıda)
const Asil: React.FC<KuyuKizProps> = ({ t, kivR = 0.5, kivL = 0.5, bas: basK = 0, ufle = 0, siper = 0, gerR = 0, gerL = 0, cene = 0, agiz = 0, dis = 0, sacDag = 0, damla = 0, goz = 0, govdeSon = 58, ad = "ka" }) => {
  const nef = Math.sin(t * 2.6) * 0.8;
  const sal = Math.sin(t * 1.3) * 1.2;
  // eller üst kenarda (y 0); ger: el kenardan ayrılır (ufle: sağ el ağza; siper: sol kol yüzün önüne)
  const hR: [number, number] = [-19 + gerR * 6 + ufle * 14, 2 + gerR * 30 + ufle * 30];
  const hL: [number, number] = [19 - gerL * 6 - siper * 26, 2 + gerL * 30 + siper * 24];
  const omR: [number, number] = [-15 + sal * 0.3, 36 + nef], omL: [number, number] = [15 + sal * 0.3, 36 + nef];
  const dR: [number, number] = [-27 + ufle * 4, 18 + gerR * 18 + ufle * 18], dL: [number, number] = [27 - siper * 8, 18 + gerL * 18 + siper * 26];
  const bas: [number, number] = [sal * 0.4, 33 - basK * 6];
  const acik = Math.max(goz, cene);
  return (
    <g>
      {/* gövde (gecelik): camdaki kesilme çizgisine doğru silikleşir */}
      <defs><linearGradient id={`kaG${ad}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stopColor="#fff" stopOpacity={1} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <mask id={`kaM${ad}`}><rect x={-60} y={20} width={120} height={govdeSon - 20} fill={`url(#kaG${ad})`} /></mask></defs>
      <g mask={`url(#kaM${ad})`}>
        <path d={`M-17,${34 + nef} Q-21,48 -19,${govdeSon} L19,${govdeSon} Q21,48 17,${34 + nef} Q0,${30 + nef} -17,${34 + nef} Z`} fill={GEC} stroke={O} strokeWidth={0.8} />
        <path d={`M-8,40 Q-4,48 -9,${govdeSon - 2} M7,42 Q11,50 6,${govdeSon - 3}`} stroke={GEC_G} strokeWidth={1.4} fill="none" opacity={0.7} />
        <ellipse cx={4} cy={48} rx={8} ry={6} fill={GEC_K} opacity={0.35} />
      </g>
      {/* kollar: önce arkadaki (sağ) */}
      <Kol a={omR} b={dR} c={hR} k={3.1} />
      {/* baş + saç (aşağı dökülür) */}
      <ellipse cx={bas[0]} cy={bas[1]} rx={10} ry={11.5} fill={TEN_G} />
      <ellipse cx={bas[0]} cy={bas[1] - 4} rx={11.5} ry={10} fill={SAC} />
      {/* yüz çizgileri saç kepinin ÜSTÜNDE: saç aralanınca göz/çene görünür (kep altında kalıyordu) */}
      <Goz x={bas[0] + 2.5} y={bas[1] + 1} a={goz} />
      <Cene x={bas[0]} y={bas[1] + 6.5} a={cene} agiz={agiz} dis={dis} />
      <Sac x={bas[0]} y={bas[1] - 9} gen={30} boy={46} t={t} n={46} tohum={`${ad}s`} on aralik={acik} aralikX={2.5 * goz} dag={sacDag} />
      {/* eller: kenarı kavrar (parmaklar yukarı, kenarın üstüne kıvrık) ya da iner */}
      <El x={hR[0]} y={hR[1] + 6} aci={180 - gerR * 160 - ufle * 120} ayna poz={gerR > 0.5 || ufle > 0.3 ? yokla(0.6, t) : KAVRA} kiv={kivR * (1 - ufle)} boy={1 - 0.25 * kivR * (1 - ufle)} />
      <Kol a={omL} b={dL} c={hL} k={3.1} />
      <El x={hL[0]} y={hL[1] + 6} aci={180 + gerL * 160 + siper * 100} poz={gerL > 0.5 || siper > 0.3 ? yokla(0.4, t + 2) : KAVRA} kiv={kivL * (1 - siper)} boy={1 - 0.25 * kivL * (1 - siper)} />
      <Damlalar uclar={[[bas[0] - 10, bas[1] + 40], [bas[0] + 1, bas[1] + 46], [bas[0] + 10, bas[1] + 38]]} t={t} tohum={ad} g={damla} boy={40} />
    </g>
  );
};

// ------------------------------------------------------------------------------- YÜZÜSTÜ YATIŞ (üstten, zemin düzlemi)
const Yat: React.FC<KuyuKizProps> = ({ t, nefes = 1, kipir = 0, belEl = 0, agiz = 0, ad = "ky" }) => {
  // yüz saçın altında (görünmez): konuşma/inleme sesi gövdeye geçer: her hecede sırt kabarır (agiz 0..1, replik ağız işaretlerinden)
  const nf = 1 + 0.015 * nefes * Math.sin(t * 1.6) + 0.06 * agiz;
  const tit = belEl > 0.02 && belEl < 0.98 ? Math.sin(t * 38) * 0.8 : belEl >= 0.98 ? Math.sin(t * 21) * 0.35 : 0;
  // sol el: yanda (82,-24) -> bele (112,-6)
  const eL: [number, number] = [83 + 29 * belEl, -24 + 14 * belEl + tit], dL: [number, number] = [56 + 30 * belEl, -28 - 6 * belEl];
  return (
    <g>
      <ellipse cx={70} cy={2} rx={92} ry={34} fill="#2a3a44" opacity={0.18} />
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M128,${k * 7 - 4} L150,${k * 9 - 3.5} L150,${k * 9 + 3.5} L128,${k * 7 + 4} Z`} fill={TEN} stroke={O} strokeWidth={0.6} />
          <path d={`M148,${k * 9 - 4} Q160,${k * 9 - 4.5} 161,${k * 9} Q160,${k * 9 + 4.5} 148,${k * 9 + 4} Z`} fill={TEN_G} stroke={O} strokeWidth={0.6} />
          <path d={`M152,${k * 9 - 2} q4,2 0,4`} fill="none" stroke={KIR} strokeWidth={1.2} opacity={0.6} />
        </g>
      ))}
      <g transform={`scale(1,${nf})`}>
        <path d="M22,-19 Q40,-24 70,-21 Q110,-24 134,-15 L136,15 Q110,24 70,21 Q40,24 22,19 Q16,0 22,-19 Z" fill={GEC} stroke={O} strokeWidth={0.9} strokeLinejoin="round" />
        <path d="M40,-10 Q70,-4 104,-12 M46,10 Q80,4 120,12 M60,-18 Q66,0 58,16" fill="none" stroke={GEC_G} strokeWidth={1.6} opacity={0.65} />
        <path d="M118,-16 L136,-15 L136,15 L118,16 Z" fill={KIR} opacity={0.4} />
        <ellipse cx={78} cy={-4} rx={22} ry={10} fill={GEC_K} opacity={0.3} />
      </g>
      <Kol a={[28, 17]} b={[18, 36]} c={[-6, 30]} k={3.2} />
      <El x={-6} y={30} aci={95} poz={YAT_EL} kiv={kipir * 0.25 * (0.5 + 0.5 * Math.sin(t * 6))} />
      <Kol a={[30, -17]} b={dL} c={eL} k={3.2} />
      <El x={eL[0]} y={eL[1]} aci={-80 + 70 * belEl} ayna poz={YAT_EL} kiv={kipir * 0.25 * (0.5 + 0.5 * Math.sin(t * 6 + 2)) + 0.15 * belEl} />
      {(() => {
        const n = 28, pts: string[] = [];
        for (let i = 0; i <= n; i++) {
          const a = Math.PI * 0.42 + (i / n) * Math.PI * 1.16;
          const r = 30 + 9 * Math.sin(i * 1.7 + 0.5) + 6 * random(`${ad}hr${i}`);
          pts.push(`${(12 + Math.cos(a) * r * 1.05).toFixed(1)},${(Math.sin(a) * r * 0.95).toFixed(1)}`);
        }
        return <path d={`M 26,-14 L ${pts.join(" L ")} L 26,14 Z`} fill={SAC} stroke="#000" strokeWidth={0.6} strokeLinejoin="round" />;
      })()}
      {Array.from({ length: 26 }).map((_, i) => {
        const a = Math.PI * 0.5 + (i / 25) * Math.PI + (random(`${ad}a${i}`) - 0.5) * 0.2;
        const L = 32 + random(`${ad}L${i}`) * 14;
        const ex = 12 + Math.cos(a) * L * 1.05, ey = Math.sin(a) * L * 0.95;
        const mx = 12 + Math.cos(a + 0.25) * L * 0.75, my = Math.sin(a + 0.25) * L * 0.7;
        return <path key={i} d={`M ${12 + Math.cos(a) * 20},${Math.sin(a) * 18} Q ${mx},${my} ${ex},${ey}`} stroke={i % 4 === 1 ? SAC_P : SAC} strokeWidth={1.2 + random(`${ad}w${i}`) * 1.4} fill="none" strokeLinecap="round" />;
      })}
      <ellipse cx={14} cy={0} rx={12} ry={10} fill={SAC} />
      <path d="M8,-3 Q14,-6 20,-2" stroke={SAC_P} strokeWidth={0.9} fill="none" />
    </g>
  );
};

export const KuyuKiz: React.FC<KuyuKizProps> = (p) => (p.poz === "ayak" ? <Ayak {...p} /> : p.poz === "sur" ? <Sur {...p} /> : p.poz === "asil" ? <Asil {...p} /> : <Yat {...p} />);

/** tek bacak (sarkan): orijin diz üstü (gecelik eteği), +y aşağı; kiv: diz kırılması (°), kipir: ayak parmakları, t: salınım */
export const KuyuBacak: React.FC<{ t: number; kiv?: number; kipir?: number; sal?: number; ad?: string }> = ({ t, kiv = 12, kipir = 0, sal = 1, ad = "kb" }) => {
  const s = Math.sin(t * 2.1) * 4 * sal;
  const diz: [number, number] = [0, 22];
  const r = ((kiv + s) * Math.PI) / 180;
  const bil: [number, number] = [diz[0] + Math.sin(r) * 34, diz[1] + Math.cos(r) * 34];
  const kp = kipir * Math.sin(t * 9) * 0.6;
  return (
    <g>
      <g strokeLinecap="round" fill="none">
        <path d={`M0,-6 L${diz[0]},${diz[1]}`} stroke={O} strokeWidth={10.5} />
        <path d={`M${diz[0]},${diz[1]} L${bil[0]},${bil[1]}`} stroke={O} strokeWidth={8.2} />
        <path d={`M0,-6 L${diz[0]},${diz[1]}`} stroke={TEN} strokeWidth={9.3} />
        <path d={`M${diz[0]},${diz[1]} L${bil[0]},${bil[1]}`} stroke={TEN} strokeWidth={7} />
        <path d={`M${diz[0] - 1.5},${diz[1] + 4} L${(diz[0] + bil[0]) / 2 - 1.2},${(diz[1] + bil[1]) / 2}`} stroke="#e4ecee" strokeWidth={0.8} opacity={0.6} />
      </g>
      {/* ayak: topuk + taban (kirli) + parmaklar */}
      <g transform={`translate(${bil[0]},${bil[1]}) rotate(${-(kiv + s) * 0.6})`}>
        <path d={`M-3.6,-2 Q-4.4,5 -2.6,9 Q0,13 ${3 + kp},12 Q5.4,9 4.2,2 L3.4,-2 Z`} fill={TEN} stroke={O} strokeWidth={0.7} />
        <path d="M-2.4,8 Q0,11.5 3,10.6" stroke={KIR} strokeWidth={1.6} fill="none" opacity={0.65} />
        {[-1.8, -0.4, 1, 2.3, 3.4].map((x, i) => <ellipse key={i} cx={x + kp * (i % 2 ? 1 : -1)} cy={11.6 - Math.abs(i - 1) * 0.5} rx={0.75} ry={0.95} fill={TEN_G} stroke={O} strokeWidth={0.3} />)}
      </g>
      {/* gecelik eteği (kirli, ıslak) */}
      <path d={`M-11,-14 Q-12,-2 -9,6 Q-4,3 0,7 Q4,3 9,5 Q12,-2 11,-14 Z`} fill={GEC} stroke={O} strokeWidth={0.8} />
      <path d={`M-9,6 Q-4,3 0,7 Q4,3 9,5 L9,1 Q0,-1 -9,1 Z`} fill={KIR} opacity={0.5} />
      <Damlalar uclar={[[bil[0] + 0.5, bil[1] + 12]]} t={t} tohum={ad} g={1} boy={26} />
    </g>
  );
};
export const KUYU_RENK = { TEN, TEN_G, TEN_K, TIRNAK, TIRNAK_K, SAC, GEC, O };
/** dışarıdan kullanım (telefon/TV katmanları): ıslak saç tutamları ve saç ucu damlaları */
export const KuyuSac = Sac;
export const KuyuDamla = Damlalar;
export const KUYU_KAVRA = KAVRA;
export const kuyuYokla = yokla;
