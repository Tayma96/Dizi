/* =====================================================================================
 * CÜCE ORDUSU 2D (GENEL; "sahne2d" setleri kullanır). B14 tasarımı (fps15 Cuce: porselen bahçe cücesi, sivri külah, sakal; Lider:
 * diktatör PARODİSİ: diş fırçası bıyık, yana yatık perçem, arkaya itilmiş külah, haki palto + kayış). Sembol/kol bandı/selam YOK.
 * Birim cm, ayak orijinli (−y yukarı). Dünyaya yerleştirme: cuceYer(c, x, y, z) -> transform (izdusum2d kamerasıyla).
 *
 * Lider2D kol kipleri (basamak): "arka" (eller arkada birleşik, göğüs önde) | "tabanca" (sağ el belden minik tabanca çeker / tutar,
 *   kolR açısı ile doğrultur) | "anahtar" (sol el ileri, halkada anahtarlar sallanır) | "yan" (serbest) | "bel" (tabancayı beline koyar).
 * Yürüme: adim 0..1 (ağır, tok adımlar; faz t'den), cene (çene yukarı, derece), egil (+ öne), govde (kameraya göre açı, 0 = yüz bize).
 * ===================================================================================== */
import React from "react";
import type { Kamera2D } from "./izdusum2d";

const O = "#2b1d1a";
const HAKI = "#7d6c44", HAKIK = "#5e5030", TEN = "#efd2bc";

/** cücenin kameraya göre gövde açısı (fps15 Cuce kuralı: 0 = yüz bize, + = kendi soluna dönük = ekranda sağa bakar).
 *  yon: dünyada baktığı yön (Kamera kuralı: 0 = −z'ye, + = sola dönük). */
export const cuceAci = (c: Kamera2D, x: number, z: number, yon: number) => {
  const vy = (Math.atan2(-(c.k.x - x), -(c.k.z - z)) * 180) / Math.PI;
  let a = yon - vy;
  while (a > 180) a -= 360;
  while (a < -180) a += 360;
  return a;
};
/** ayak noktasını ekrana oturtan transform (cm çizim) ya da null (kameranın arkasında) */
export const cuceYer = (c: Kamera2D, x: number, y: number, z: number, olcek = 1) => {
  const s = c.p(x, y, z);
  if (s[2] < 0.12) return null;
  const k = (c.olcek(s[2]) / 100) * olcek;
  return { tf: `translate(${s[0].toFixed(1)} ${s[1].toFixed(1)}) scale(${k.toFixed(4)})`, d: s[2], k, sx: s[0], sy: s[1] };
};

export type LiderKol = "arka" | "tabanca" | "anahtar" | "yan" | "bel";
export type LiderPoz = {
  t: number; govde?: number; adim?: number; kol?: LiderKol; kolR?: number; kolL?: number; agiz?: number; egil?: number; cene?: number;
  /** tabanca/anahtar çekme ilerlemesi 0..1 (elin belden çıkışı) */
  cek?: number; sal?: number; golgeMod?: boolean; ates?: number;
  /** B19 (GENEL): sapka false = külah yok (fırlatıldı); palto 0..1 uzun trençkot (yakası kalkık, yalnız yüz görünür),
   *  paltoUzun: paltonun ayak altına inen boyu (cm; omuzdaki cücelerin üstünü örter); maske 0..1 yüze geçen insan yüzü maskesi */
  sapka?: boolean; palto?: number; paltoUzun?: number; maske?: number;
  /** B19 (GENEL): paltoTur "trenc" (haki trençkot) | "mert" (Mert'in kıyafeti: lacivert tişört + kot + beyaz spor ayakkabı) */
  paltoTur?: string;
  /** B19 (GENEL): tekme 0..1 (sağ bacak öne/yukarı; kapı tekmeleme), esya: sağ elde tutulan eşya ("cikolata") */
  tekme?: number; esya?: string | null;
};

/** minicik tabanca (boyuna göre oyuncak; nişan/işaret yok). Orijin = kabza, namlu +x. cm */
const Tabanca: React.FC<{ ates?: number }> = ({ ates = 0 }) => (
  <g>
    <path d="M -1.2 -1 L 7.5 -1 L 7.5 1.4 L 1.8 1.4 L 1.2 4.6 L -1.6 4.6 Z" fill="#2a2a2e" stroke={O} strokeWidth={0.5} strokeLinejoin="round" />
    <rect x={-0.6} y={-1.8} width={7.8} height={1} fill="#3e3e44" />
    {ates > 0.01 ? <g opacity={ates}><path d="M 7.8 -0.6 L 13 -3 L 11.5 -0.2 L 15 0.4 L 11.5 1.2 L 13 3.6 Z" fill="#ffe08a" /><circle cx={8.6} cy={0.2} r={1.6} fill="#fff6d8" /></g> : null}
  </g>
);
/** anahtarlık (cm): halka + 3 anahtar + kırmızı "7/24" etiketi; sal = sallanma açısı */
const Anahtarlik: React.FC<{ sal: number }> = ({ sal }) => (
  <g transform={`rotate(${sal.toFixed(1)} 0 0)`}>
    <circle cx={0} cy={1.6} r={1.6} fill="none" stroke="#9a9a92" strokeWidth={0.5} />
    <path d="M -0.6 3 L -0.9 7.4 M 0.4 3 L 0.6 7 M 1.1 2.8 L 2.2 6.4" stroke="#c8a850" strokeWidth={0.7} strokeLinecap="round" />
    <rect x={-2.4} y={3.6} width={3.4} height={5} rx={0.4} fill="#e8402c" stroke={O} strokeWidth={0.3} transform="rotate(10 -0.7 3.6)" />
  </g>
);

const PALTO = "#8a6a44", PALTOK = "#5e452a";
const MERT_UST = "#1f2a3c", MERT_USTK = "#161e2c", MERT_KOT = "#3a4a66", MERT_KOTK = "#2c3a52";
/** B19 (GENEL): insan yüzü maskesi (lastik). Varsayılan = Mert'in yüzü (mert724: açık ten, dağınık kahve saç + perçem,
 *  mavi göz, kahve kaş, hafif gülümseme): izleyici maskenin KİMİN yüzü olduğunu tanımalı (kullanıcı: "maske Mert'e benziyor mu?").
 *  Yerel cm, merkez yüz ortası. ten/sac/iris ile başka bir yüz de yapılabilir. */
export const MaskeSVG: React.FC<{ ten?: string; sac?: string; sacK?: string; iris?: string }> = ({ ten = "#f0c8a4", sac = "#7a5434", sacK = "#5a3a22", iris = "#3f8fd8" }) => (
  <g>
    <ellipse cx={0} cy={0.4} rx={10.2} ry={12.4} fill={ten} stroke={O} strokeWidth={0.9} />
    <path d="M -8.6 7 Q 0 13.4 8.6 7" stroke="#d8ac84" strokeWidth={1} fill="none" opacity={0.7} />
    {/* dağınık saç: kafa üstü + alna düşen sivri perçem tutamları + yan tutamlar */}
    <path d="M -10.6 -1.5 Q -12 -12 -3 -14.2 Q 6 -15.6 10.4 -8.6 Q 11.6 -4.6 10.6 -1.2 L 9 -5.2 L 7.4 -3.4 L 6.2 -7 L 3.6 -4.2 L 2.2 -7.6 L -0.6 -4 L -2.2 -7.4 L -4.8 -3.8 L -6 -7 L -8.4 -3.4 Z" fill={sac} stroke={O} strokeWidth={0.8} strokeLinejoin="round" />
    <path d="M -5 -11.4 Q -1 -13 3.4 -11.6 M -1.4 -9.8 Q 2 -11 5.6 -9.4" stroke={sacK} strokeWidth={0.7} fill="none" />
    {/* kaşlar */}
    <path d="M -6.2 -2.6 Q -4 -3.8 -1.8 -2.9 M 1.8 -2.9 Q 4 -3.8 6.2 -2.6" stroke={sacK} strokeWidth={1.1} fill="none" strokeLinecap="round" />
    {/* boyalı gözler (lastik maske): beyaz + mavi iris + bebek */}
    {[-3.9, 3.9].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={0.2} rx={2.3} ry={1.5} fill="#f6f2ec" stroke={O} strokeWidth={0.5} />
        <circle cx={x + 0.2} cy={0.3} r={1.15} fill={iris} />
        <circle cx={x + 0.2} cy={0.3} r={0.55} fill="#141016" />
      </g>
    ))}
    <path d="M 0.2 1.6 Q 1.4 4.2 0.1 4.6" stroke="#c09078" strokeWidth={0.8} fill="none" />
    <path d="M -3.6 6.6 Q 0 9 3.6 6.6" stroke="#8a3a30" strokeWidth={1} fill="none" strokeLinecap="round" />
    {/* lastik parlaması (maske olduğu belli olsun) */}
    <path d="M -6.8 -6 Q -8.6 0 -6.6 5.4" stroke="#ffffff" strokeWidth={1.2} opacity={0.32} fill="none" strokeLinecap="round" />
  </g>
);
/** B19 (GENEL): kırmızı cüce külahı (tek başına; uçarken/yerde) — yerel cm, taban ortası (0,0), uç yukarıda */
export const KulahSVG: React.FC = () => (
  <g>
    <path d="M -9.5 0 Q 0 -4 9.5 0 L 3.5 -27 Q 2 -28.5 0.8 -26.5 Z" fill="#b82a22" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
    <path d="M -9.5 0 Q 0 -4 9.5 0" stroke="#6a120e" strokeWidth={1.5} fill="none" />
  </g>
);
/** B19 (GENEL): uzun trençkot gövdesi (yakadan ayak altına `uzun` cm); eteğin altından iki minik bot görünür [şaka] */
const PaltoGovde: React.FC<{ uzun: number; bob: number; tur?: string }> = ({ uzun, bob, tur = "trenc" }) => {
  const alt = Math.max(-4, uzun);
  if (tur === "mert") {
    // Mert'in kıyafeti kuleye: tişört göğüsten kalçaya, kot paça yere kadar (alttaki cüceleri örter), beyaz spor ayakkabı
    const etek = -33 + (alt + 33) * 0.34;
    return (
      <g>
        <path d={`M ${-14 - alt * 0.05} ${etek} L ${14 + alt * 0.05} ${etek} L ${12 + alt * 0.03} ${alt - 1} L 1.2 ${alt - 1} L 0.4 ${etek + 10} L -0.4 ${etek + 10} L -1.2 ${alt - 1} L ${-12 - alt * 0.03} ${alt - 1} Z`} fill={MERT_KOT} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
        <path d={`M ${-8 - alt * 0.04} ${etek + 2} L ${-6.5 - alt * 0.03} ${alt - 2} M ${8 + alt * 0.04} ${etek + 2} L ${6.5 + alt * 0.03} ${alt - 2}`} stroke={MERT_KOTK} strokeWidth={0.8} opacity={0.7} />
        <path d={`M -15 ${-33 + bob} Q 0 ${-35.5 + bob} 15 ${-33 + bob} L ${15.5 + alt * 0.05} ${etek + 1} Q 0 ${etek + 2.6} ${-15.5 - alt * 0.05} ${etek + 1} Z`} fill={MERT_UST} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
        <path d={`M -5.5 ${-33.4 + bob} Q 0 ${-29.6 + bob} 5.5 ${-33.4 + bob}`} stroke={MERT_USTK} strokeWidth={1.6} fill="none" />
        <path d={`M -11 ${-20 + bob} Q -9 ${(etek - 20) / 2} -11 ${etek - 1}`} stroke={MERT_USTK} strokeWidth={0.8} fill="none" opacity={0.8} />
        <path d={`M ${-12.5 - alt * 0.03} ${alt - 1} Q ${-14 - alt * 0.03} ${alt + 3.4} ${-6} ${alt + 3.2} L -1 ${alt + 3.2} L -1.2 ${alt - 1} Z M ${12.5 + alt * 0.03} ${alt - 1} Q ${14 + alt * 0.03} ${alt + 3.4} 6 ${alt + 3.2} L 1 ${alt + 3.2} L 1.2 ${alt - 1} Z`} fill="#ececec" stroke={O} strokeWidth={0.9} strokeLinejoin="round" />
      </g>
    );
  }
  return (
    <g>
      <path d={`M -15 ${-33 + bob} Q 0 ${-36 + bob} 15 ${-33 + bob} L ${17 + alt * 0.08} ${alt - 2} Q 0 ${alt + 1.5} ${-17 - alt * 0.08} ${alt - 2} Z`} fill={PALTO} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d={`M 0 ${-32 + bob} L ${2.5} ${alt - 1}`} stroke={PALTOK} strokeWidth={1.1} />
      <path d={`M -9 ${-32 + bob} L 1 ${-14 + bob} L 9 ${-32 + bob}`} stroke={PALTOK} strokeWidth={1.2} fill="none" />
      {[-10, 2, 14, 26].filter((y) => y < alt - 6).map((y) => <circle key={y} cx={5.5} cy={y + bob * 0.3} r={0.9} fill="#3a2a18" />)}
      <rect x={-16} y={-17 + bob} width={32} height={3.4} rx={1} fill={PALTOK} />
      <rect x={-2.2} y={-17.6 + bob} width={4.4} height={4.6} rx={0.6} fill="none" stroke="#c8a850" strokeWidth={0.8} />
      {uzun > 20 ? <><ellipse cx={-4.5} cy={alt + 1.8} rx={4.2} ry={2.4} fill="#141010" /><ellipse cx={4.8} cy={alt + 1.8} rx={4.2} ry={2.4} fill="#141010" /></> : null}
    </g>
  );
};
export const Lider2D: React.FC<LiderPoz> = ({ t, govde = 0, adim = 0, kol = "arka", kolR = 10, kolL = 10, agiz = 0, egil = 0, cene = 0, cek = 1, sal = 0, golgeMod, ates = 0, tekme = 0, esya = null, sapka = true, palto = 0, paltoUzun = 0, maske = 0, paltoTur = "trenc" }) => {
  const pal = palto > 0.5, mrt = pal && paltoTur === "mert", KR = pal ? (mrt ? MERT_UST : PALTO) : HAKI;
  const gr = (govde * Math.PI) / 180, gs = Math.sin(gr), gc = Math.cos(gr);
  const fx = 10.5 * gs * 0.6;
  // ağır, tok adımlar: faz yavaş (1,1 adım/sn), gövde her adımda hafif çöker; omuzlar adımla yana sallanır (kendinden emin "kurum")
  const ph = Math.sin(t * Math.PI * 1.1);
  const bob = adim * (Math.abs(ph) * -1.1);
  const yalpa = adim * ph * 2.2;
  const omR: [number, number] = [-11, -31 + bob], omL: [number, number] = [11, -31 + bob];
  const uc = (om: [number, number], s: number, a: number, boy: number): [number, number] => {
    const r = (a * Math.PI) / 180;
    return [om[0] + s * Math.sin(r) * boy, om[1] + Math.cos(r) * boy];
  };
  const tit = agiz > 0.25 ? 0.45 * Math.sin(t * 38) : 0;
  const ayak = (s: number) => {
    const ileri = adim * ph * s;
    // önden: öne atılan ayak biraz aşağı ve büyük (yaklaşır), arkadaki kalkar
    return <ellipse key={`a${s}`} cx={s * 5.5 + ileri * gs * 3} cy={-2 + Math.min(0, -ileri) * 1.6} rx={5.5 * (1 + Math.max(0, ileri) * 0.12)} ry={3.4} fill="#141010" />;
  };
  // kollar
  let kollarArka: React.ReactNode = null, kollarOn: React.ReactNode = null;
  if (kol === "arka") {
    // eller arkada birleşik: üst kollar gövdeden hafif açılır, dirsekler geriye; eller görünmez (gövdenin arkasında)
    kollarArka = (
      <g>
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * 11} ${-31 + bob} Q ${s * 15.5} ${-22 + bob} ${s * 9} ${-15 + bob}`} stroke={HAKI} strokeWidth={6.6} fill="none" strokeLinecap="round" />
        ))}
      </g>
    );
    kollarOn = [-1, 1].map((s) => <path key={s} d={`M ${s * 11.2} ${-30 + bob} Q ${s * 14.6} ${-24 + bob} ${s * 13.4} ${-20 + bob}`} stroke={HAKI} strokeWidth={6.4} fill="none" strokeLinecap="round" />);
  } else {
    const eL = uc(omL, 1, kol === "anahtar" ? kolL : kolL, kol === "anahtar" ? 17 * (1 - 0.35 * cek) : 18);
    const boyR = 18;
    // tabancayı belden çekiş: cek 0 = el belde (kemer hizası), 1 = kolR açısında
    const bel: [number, number] = [-6, -17 + bob];
    const hedefR = uc(omR, -1, kolR, boyR);
    const eR: [number, number] = kol === "tabanca" || kol === "bel" ? [bel[0] + (hedefR[0] - bel[0]) * (kol === "bel" ? 1 - cek : cek), bel[1] + (hedefR[1] - bel[1]) * (kol === "bel" ? 1 - cek : cek)] : hedefR;
    const elAci = (Math.atan2(eR[1] - omR[1], eR[0] - omR[0]) * 180) / Math.PI;
    const tabancaGor = kol === "tabanca" ? cek > 0.25 : kol === "bel" ? cek < 0.75 : false;
    kollarOn = (
      <g>
        <path d={`M ${omL[0]} ${omL[1]} L ${eL[0]} ${eL[1]}`} stroke={KR} strokeWidth={pal ? 7.6 : 6.6} strokeLinecap="round" />
        <circle cx={eL[0]} cy={eL[1]} r={3.9} fill={TEN} stroke={O} strokeWidth={0.8} />
        {kol === "anahtar" ? <g transform={`translate(${eL[0]} ${eL[1] + 2})`}><Anahtarlik sal={sal} /></g> : null}
        <path d={`M ${omR[0]} ${omR[1]} L ${eR[0]} ${eR[1]}`} stroke={KR} strokeWidth={pal ? 7.6 : 6.6} strokeLinecap="round" />
        {tabancaGor ? <g transform={`translate(${eR[0]} ${eR[1]}) rotate(${elAci.toFixed(1)})`}><Tabanca ates={ates} /></g> : null}
        {esya === "cikolata" ? <g transform={`translate(${eR[0]} ${eR[1] + 1.5}) rotate(${(elAci - 90).toFixed(1)})`}><rect x={-2.4} y={-1} width={4.8} height={12} rx={0.6} fill="#5a2a8a" stroke={O} strokeWidth={0.5} /><rect x={-2.4} y={2.5} width={4.8} height={3.2} fill="#e8c860" /></g> : null}
        {esya === "maske" ? <g transform={`translate(${eR[0] - 7} ${eR[1] - 12.5})`}><MaskeSVG /></g> : null}
        <circle cx={eR[0]} cy={eR[1]} r={3.9} fill={TEN} stroke={O} strokeWidth={0.8} />
      </g>
    );
  }
  const ceneY = -cene * 0.12;
  return (
    <g transform={`rotate(${(egil + yalpa * 0.4).toFixed(2)} 0 0)`} style={golgeMod ? { filter: "brightness(0)" } : undefined}>
      {pal ? null : <>{ayak(-1)}{tekme > 0.02 ? null : ayak(1)}</>}
      {pal ? null : <path d={`M -6.5 -4 L -6.5 ${-11 + bob}${tekme > 0.02 ? "" : ` M 6.5 -4 L 6.5 ${-11 + bob}`}`} stroke="#3a3222" strokeWidth={6} />}
      {tekme > 0.02 ? (() => {
        // tekme: sağ bacak dizden öne fırlar; ayak tabanı kameraya (önden görünüş: yukarı ve büyür)
        const u = Math.min(1, tekme), fx2 = 7.5 + 2 * u, fy = -4 - 13 * u, k = 1 + 0.55 * u;
        return <g><path d={`M 6.5 ${-11 + bob} Q ${8 + 3 * u} ${-8 - 6 * u} ${fx2} ${fy}`} stroke="#3a3222" strokeWidth={6 * (1 + 0.25 * u)} fill="none" strokeLinecap="round" />
          <ellipse cx={fx2} cy={fy - 1.5 * u} rx={5.5 * k} ry={3.4 * k * (1 + 0.6 * u)} fill="#141010" />
          <ellipse cx={fx2} cy={fy - 1.5 * u} rx={3.6 * k} ry={2.2 * k * (1 + 0.6 * u)} fill="#2a2220" /></g>;
      })() : null}
      {kollarArka}
      {/* gövde: göğüs önde (kol "arka"da biraz şişkin) */}
      <path d={`M -15 ${-9 + bob} L 15 ${-9 + bob} L ${11.5 + (kol === "arka" ? 1 : 0)} ${-32 + bob} Q 0 ${-35 + bob - (kol === "arka" ? 1.2 : 0)} ${-11.5 - (kol === "arka" ? 1 : 0)} ${-32 + bob} Z`} fill={HAKI} stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
      <path d={`M ${fx} ${-33 + bob} L ${fx} ${-10 + bob}`} stroke={HAKIK} strokeWidth={1} />
      {[-27, -21.5, -15].map((y) => <circle key={y} cx={fx + 1.8} cy={y + bob} r={0.95} fill="#c8a850" />)}
      <rect x={-13} y={-19 + bob} width={26} height={3.2} fill="#2a1a0e" />
      <rect x={fx - 2} y={-19.4 + bob} width={4} height={4} fill="#b89848" stroke="#5a4a1a" strokeWidth={0.5} />
      {/* belde tabanca kılıfı (çekmeden önce) */}
      {kol === "arka" || ((kol === "tabanca") && cek < 0.25) || (kol === "bel" && cek >= 0.75) || kol === "anahtar" || kol === "yan" ? <rect x={-10} y={-18.5 + bob} width={3.4} height={5} rx={0.6} fill="#3a2614" stroke={O} strokeWidth={0.4} /> : null}
      <path d={`M -10 ${-32 + bob} L 9 ${-17 + bob}`} stroke="#2a1a0e" strokeWidth={1.6} />
      {pal ? <PaltoGovde uzun={paltoUzun} bob={bob} tur={paltoTur} /> : null}
      <g transform={`translate(0 ${(tit + bob).toFixed(2)}) rotate(${(-cene * 0.25).toFixed(2)} 0 -36)`}>
        <path d="M -5 -33 L 5 -33 L 4 -36 L -4 -36 Z" fill="#e2c0a6" />
        <circle cx={0} cy={-45} r={11} fill={TEN} stroke={O} strokeWidth={1} />
        {gc > -0.2 ? <ellipse cx={-10.3 + gs * 2} cy={-44.5} rx={1.8} ry={2.8} fill="#e2c0aa" stroke={O} strokeWidth={0.6} /> : null}
        <path d="M -11 -47 Q -10 -57 0 -57.5 Q 10 -57 11 -47 Q 9 -52 0 -52.5 Q -8 -52 -11 -47 Z" fill="#121212" />
        <path d={`M ${fx + 10.5} -51.5 Q ${fx + 2} -57 ${fx - 9.5} -47 Q ${fx - 9} -42.5 ${fx - 6.2} -43.4 Q ${fx - 1} -49.5 ${fx + 10.2} -48.4 Z`} fill="#0e0e0e" />
        <path d={`M ${fx + 6} -52 Q ${fx} -53.5 ${fx - 6} -47.5`} stroke="#3a3a3a" strokeWidth={0.7} fill="none" />
        {sapka ? <g transform="rotate(-24 2 -54)">
          <path d="M -9.5 -53 Q 0 -57 9.5 -53 L 3.5 -80 Q 2 -81.5 0.8 -79.5 Z" fill="#b82a22" stroke={O} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M -9.5 -53 Q 0 -57 9.5 -53" stroke="#6a120e" strokeWidth={1.5} fill="none" />
        </g> : null}
        <g transform={`translate(0 ${ceneY})`}>
          <path d={`M ${fx - 7} -48.6 L ${fx - 1.6} -46.4 M ${fx + 6.6} -48.6 L ${fx + 1.4} -46.4`} stroke="#121212" strokeWidth={1.6} strokeLinecap="round" />
          <circle cx={fx - 3.8} cy={-44.6} r={1.25} fill="#120606" />
          <circle cx={fx + 3.6} cy={-44.6} r={1.25} fill="#120606" />
          <path d={`M ${fx + 0.2} -44 q 2 2.8 0.4 3.4`} stroke="#c09078" strokeWidth={1} fill="none" />
          <rect x={fx - 2.6} y={-40.4} width={5.6} height={2.6} rx={0.4} fill="#101010" />
          <ellipse cx={fx + 0.2} cy={-36.6} rx={2.6 + agiz * 0.9} ry={0.45 + agiz * 2.6} fill="#3a0808" />
          {agiz > 0.3 ? <rect x={fx - 1.6} y={-36.6 - agiz * 2.5} width={3.6} height={1} fill="#f0ece0" /> : null}
        </g>
        {maske > 0.01 ? <g transform={`translate(${fx * 0.6} ${-45 + (1 - maske) * 14}) scale(${0.85 + 0.15 * maske})`} opacity={Math.min(1, maske * 3)}><MaskeSVG /></g> : null}
        {pal && !mrt ? <path d={`M -12 -36.5 L -9 -31 L 9 -31 L 12 -36.5 L 8 -33.5 L 0 -32 L -8 -33.5 Z`} fill={PALTO} stroke={O} strokeWidth={0.9} strokeLinejoin="round" /> : null}
      </g>
      {kollarOn}
    </g>
  );
};
