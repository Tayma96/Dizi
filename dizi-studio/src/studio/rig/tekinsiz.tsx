import React from "react";
import { OUT } from "./face";
import type { Look, Pose } from "./types";

/* =====================================================================================
 * TEKİNSİZ İNSAN (7/24 B15'te yazıldı; GENEL yüz/beden parametre seti, bölümden bağımsız).
 * İlke: "kör birine insan çizdirmek": her parça doğru adlandırılmış ama yanlış yapılmış. Abartılı canavar değil, ilk bakışta "garip bir adam".
 * Look.tekinsiz (types.ts) ile açılır; baş ve yüz normal yüzün ÜSTÜNE kendi parçalarıyla çizilir (saç: "bald"; kulaklar rig'den).
 *  gozKapak (düşük = pörtlek: kapak göz küresini örtemez), gozBuyuk, bebek (göz bebeği iris oranı; ikisi tam aynı),
 *  gozFark (bir göz öbüründen biraz yukarıda), agizGen (kapalı çizgi ağız: kulaktan kulağa), dis "kare" (aynı boy kare dişler, fayans sırası),
 *  kasY (kaşlar alnın ortasında), filtrum false (burun-dudak çukuru yok), kirpmaz (göz hiç kırpmaz; rig kırpması çizilmez).
 *  Pose.cene 0..1: alt çene menteşe gibi aşağı düşer (hece hece kıpırdamaz); lookX/lookY: göz bebekleri (kilitli bakış için sabit tutulur).
 *  Gövde: kayikDugme (gömlek bir kayık iliklenmiş: bir yan uzun, yaka eğri), kapaliCep (cep dikişi kapalı, yalnız görüntüde cep).
 * Koordinatlar Character.tsx ile aynı: baş 112..288 × 90..312; dx = baş dönüşü (özellikler kayar).
 * ===================================================================================== */

const YUZ = "M 114 150 Q 112 250 140 286 Q 170 312 200 312 Q 230 312 260 286 Q 288 250 286 150 Q 280 90 200 90 Q 120 90 114 150 Z";
const KAFA = "M 113 168 Q 104 78 200 66 Q 296 78 287 168 Z";

export const TekinsizBas: React.FC<{ look: Look; dx: number; uid: string; pose: Pose; frame: number }> = ({ look, dx, uid, pose }) => {
  const k = look.tekinsiz;
  if (!k) return null;
  const skin = look.skin, shade = look.skinShade;
  const gk = k.gozKapak ?? 0.12, gb = k.gozBuyuk ?? 1.32, bb = k.bebek ?? 0.14, gf = k.gozFark ?? 4, ag = k.agizGen ?? 90, ky = k.kasY ?? 36;
  const lx = Math.max(-1, Math.min(1, pose.lookX ?? 0)), ly = Math.max(-1, Math.min(1, pose.lookY ?? 0));
  const cene = Math.max(0, Math.min(1, pose.cene ?? 0));
  const yut = Math.max(0, Math.min(1, pose.yutkun ?? 0));
  const AY = 248;                     // ağız çizgisi yüksekliği
  const ac = cene * 54;               // çene düşüşü (rig birimi)
  const gozR = 22 * gb;
  // göz: büyük beyaz küre, kapak küreyi örtemez (ince üst kapak çizgisi), iris normal renk, göz bebeği kalem ucu (iki göz aynı)
  const Goz = ({ cx, cy, sag }: { cx: number; cy: number; sag: boolean }) => {
    const ix = cx + lx * gozR * 0.36, iy = cy + ly * gozR * 0.3;
    const ir = gozR * 0.46;
    const kap = cy - gozR + gozR * 2 * gk;   // üst kapak kenarı
    return (
      <g>
        <defs><clipPath id={`tg${sag ? "r" : "l"}-${uid}`}><ellipse cx={cx} cy={cy} rx={gozR} ry={gozR * 0.98} /></clipPath></defs>
        {/* göz çukuru yok: küre yüzeyden taşar gibi; çevresinde ince, eşit gölge */}
        <ellipse cx={cx} cy={cy + 1.5} rx={gozR + 5} ry={gozR + 4} fill={shade} opacity={0.32} />
        <ellipse cx={cx} cy={cy} rx={gozR} ry={gozR * 0.98} fill="#fbf8f2" stroke={OUT} strokeWidth={3.2} />
        <g clipPath={`url(#tg${sag ? "r" : "l"}-${uid})`}>
          {/* kürenin hacmi: altta ve kenarda soğuk gölge, kılcal damar yok (temiz = yanlış) */}
          <ellipse cx={cx + 3} cy={cy + gozR * 0.55} rx={gozR * 1.1} ry={gozR * 0.6} fill="#dcd8d0" opacity={0.55} />
          <circle cx={ix} cy={iy} r={ir} fill={look.iris} />
          <circle cx={ix} cy={iy} r={ir} fill="none" stroke="#1a120c" strokeWidth={2.4} opacity={0.8} />
          <circle cx={ix} cy={iy} r={ir * 0.72} fill="none" stroke="#ffffff" strokeWidth={1.2} opacity={0.12} />
          {/* göz bebeği: tükenmez kalem noktası; ışığa göre KÜÇÜLMEZ / BÜYÜMEZ */}
          <circle cx={ix} cy={iy} r={Math.max(1.2, ir * bb)} fill="#060404" />
          {/* parıltı: tek, küçük, iki gözde birebir aynı yerde (doğada olmaz) */}
          <circle cx={ix - ir * 0.38} cy={iy - ir * 0.4} r={ir * 0.13} fill="#ffffff" opacity={0.85} />
          {/* üst kapak: yalnız ince bir şerit (küreyi örtemez) */}
          <path d={`M ${cx - gozR - 4} ${cy - gozR - 4} L ${cx + gozR + 4} ${cy - gozR - 4} L ${cx + gozR + 4} ${kap} Q ${cx} ${kap - gozR * 0.34} ${cx - gozR - 4} ${kap} Z`} fill={skin} />
        </g>
        <path d={`M ${cx - gozR * 0.98} ${kap + 2} Q ${cx} ${kap - gozR * 0.34} ${cx + gozR * 0.98} ${kap + 2}`} stroke={OUT} strokeWidth={3.6} fill="none" strokeLinecap="round" />
        {/* alt kapak: ıslak, hafif pembe iç kenar */}
        <path d={`M ${cx - gozR * 0.8} ${cy + gozR * 0.66} Q ${cx} ${cy + gozR * 1.05} ${cx + gozR * 0.8} ${cy + gozR * 0.66}`} stroke="#c98a80" strokeWidth={2.2} fill="none" opacity={0.7} />
      </g>
    );
  };
  // ağız: tek fırça darbesi (ortada kalın, uçlara incelir), köşeler kulak memesinin altına girer
  const x0 = 200 - ag + dx * 0.6, x1 = 200 + ag + dx * 0.6, xm = 200 + dx * 1.05;
  const ust = `M ${x0} ${AY - 8} Q ${(x0 + xm) / 2} ${AY + 3} ${xm} ${AY} Q ${(x1 + xm) / 2} ${AY + 3} ${x1} ${AY - 8}`;
  const fırca = `M ${x0} ${AY - 8} Q ${(x0 + xm) / 2} ${AY + 1.5} ${xm} ${AY - 2.2} Q ${(x1 + xm) / 2} ${AY + 1.5} ${x1} ${AY - 8} Q ${(x1 + xm) / 2} ${AY + 5.5} ${xm} ${AY + 2.6} Q ${(x0 + xm) / 2} ${AY + 5.5} ${x0} ${AY - 8} Z`;
  // çene açık: alt dudak çizgisi aynı eğriyle aşağıda; aradaki boşluk karanlık; kare dişler (aynı boy) üstte ve altta
  const alt = `M ${x0} ${AY - 8 + ac * 0.25} Q ${(x0 + xm) / 2} ${AY + 3 + ac} ${xm} ${AY + ac} Q ${(x1 + xm) / 2} ${AY + 3 + ac} ${x1} ${AY - 8 + ac * 0.25}`;
  const dis = k.dis ?? "kare";
  const DN = 13, DW = ((x1 - x0) * 0.84) / DN;
  const egriY = (x: number, a: number) => {
    // ağız eğrisinin yaklaşık yüksekliği (iki parçalı ikinci derece)
    const u = (x - x0) / (x1 - x0);
    return AY - 8 + a * 0.25 + (11 + 0.75 * a) * Math.sin(Math.PI * u);
  };
  return (
    <g>
      <defs>
        <clipPath id={`tkalt-${uid}`}><rect x={60} y={AY - 4} width={280} height={200} /></clipPath>
        <clipPath id={`tkust-${uid}`}><rect x={60} y={-40} width={280} height={AY - 4 + 40} /></clipPath>
        <radialGradient id={`tkg-${uid}`} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0.55" stopColor={skin} stopOpacity={0} />
          <stop offset="1" stopColor={shade} stopOpacity={0.5} />
        </radialGradient>
      </defs>
      {/* kafa: saçsız, pürüzsüz, mat; normal yüzün üstüne kendi yüzü */}
      <path d={KAFA} fill={skin} stroke={OUT} strokeWidth={4} />
      <g clipPath={`url(#tkust-${uid})`}>
        <path d={YUZ} fill={skin} stroke={OUT} strokeWidth={4} />
        <path d={YUZ} fill={`url(#tkg-${uid})`} />
      </g>
      <path d={KAFA} fill={`url(#tkg-${uid})`} />
      <path d={`M 116 166 Q 200 160 284 166`} stroke={skin} strokeWidth={10} />
      {/* çene: menteşe gibi aşağı (kapalıyken yerinde) */}
      {ac > 0.5 ? (
        <g>
          <path d={`M ${x0} ${AY - 8} Q ${(x0 + xm) / 2} ${AY + 3} ${xm} ${AY} Q ${(x1 + xm) / 2} ${AY + 3} ${x1} ${AY - 8} L ${x1} ${AY - 8 + ac * 0.25} Q ${(x1 + xm) / 2} ${AY + 3 + ac} ${xm} ${AY + ac} Q ${(x0 + xm) / 2} ${AY + 3 + ac} ${x0} ${AY - 8 + ac * 0.25} Z`} fill="#2a0e0c" stroke={OUT} strokeWidth={3} />
          {dis === "kare" ? (
            <g>
              {Array.from({ length: DN }, (_, i) => {
                const x = x0 + (x1 - x0) * 0.08 + i * DW;
                const yu = egriY(x + DW / 2, 0) - 1.5, ya = egriY(x + DW / 2, ac) + 1.5;
                const h = Math.min(DW * 0.92, Math.max(2, ac * 0.36));
                return (
                  <g key={i}>
                    <rect x={x + 0.8} y={yu} width={DW - 1.6} height={h} fill="#f4f2ea" stroke="#6a625a" strokeWidth={1.2} />
                    <rect x={x + 0.8} y={ya - h} width={DW - 1.6} height={h} fill="#ecebe2" stroke="#6a625a" strokeWidth={1.2} />
                  </g>
                );
              })}
            </g>
          ) : null}
          {/* dil yok gibi: yalnız derinlikte koyu */}
          <ellipse cx={xm} cy={AY + ac * 0.62} rx={ag * 0.5} ry={ac * 0.18} fill="#120404" opacity={0.6} />
        </g>
      ) : null}
      <g transform={`translate(0 ${ac})`} clipPath={`url(#tkalt-${uid})`}>
        <path d={YUZ} fill={skin} stroke={OUT} strokeWidth={4} />
        <path d={YUZ} fill={`url(#tkg-${uid})`} />
      </g>
      {ac > 0.5 ? <path d={alt} stroke={OUT} strokeWidth={3.4} fill="none" strokeLinecap="round" /> : null}
      {/* kaşlar: alnın ortasında, fazla yukarıda; ince, kusursuz eşit yay ("şaşırmış") */}
      {[160, 240].map((cx, i) => (
        <path key={i} d={`M ${cx + dx - 24} ${160 - ky + 6 - (i ? gf : 0)} Q ${cx + dx} ${160 - ky - 10 - (i ? gf : 0)} ${cx + dx + 24} ${160 - ky + 6 - (i ? gf : 0)}`} stroke="#3a2a22" strokeWidth={5.5} fill="none" strokeLinecap="round" />
      ))}
      <Goz cx={160 + dx} cy={198} sag={false} />
      <Goz cx={240 + dx} cy={198 - gf} sag />
      {/* burun yerinde; burunla ağız arasında çukur (filtrum) YOK: pürüzsüz, fazla düz bir alan */}
      <path d={`M ${200 + dx * 1.15} 206 Q ${206 + dx * 1.2} 226 ${210 + dx * 1.2} 232 Q ${200 + dx * 1.2} 238 ${190 + dx * 1.2} 232`} stroke={OUT} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75} />
      <ellipse cx={194 + dx * 1.2} cy={233} rx={2.6} ry={1.8} fill={OUT} opacity={0.5} />
      <ellipse cx={207 + dx * 1.2} cy={233} rx={2.6} ry={1.8} fill={OUT} opacity={0.5} />
      {k.filtrum === false ? <ellipse cx={200 + dx * 1.1} cy={241} rx={18} ry={4} fill="#ffffff" opacity={0.07} /> : null}
      {/* kapalı ağız: tek fırça darbesi */}
      {ac <= 0.5 ? <path d={fırca} fill={OUT} /> : <path d={ust} stroke={OUT} strokeWidth={3.4} fill="none" strokeLinecap="round" />}
      {/* yutkunma (taklit): çene altında küçük gölge iner-kalkar */}
      {yut > 0.01 ? <path d={`M ${186 + dx * 0.5} ${318 + 8 * yut} q 14 ${6 + 4 * yut} 28 0`} stroke={shade} strokeWidth={4} fill="none" opacity={0.7 * yut} /> : null}
    </g>
  );
};

/** gövde: gömlek bir kayık iliklenmiş (bir yan uzun, yaka eğri), dikişi kapalı cep (Torso'dan sonra çizilir) */
export const TekinsizGovde: React.FC<{ look: Look }> = ({ look }) => {
  const k = look.tekinsiz;
  if (!k) return null;
  const out = look.outfit;
  return (
    <g>
      {k.kayikDugme ? (
        <g>
          {/* yaka: sol uç bir düğme yukarı kaymış */}
          <path d="M 176 326 L 200 348 L 166 356 Z" fill={out.topShade} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          {/* bir yan bir düğme boyu uzun: etek ucunda basamak */}
          <path d="M 200 600 L 200 646 L 252 626 L 252 608 Z" fill={out.top} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 200 600 L 200 646" stroke={OUT} strokeWidth={2.5} opacity={0.6} />
          {/* düğmeler ilik deliklerinin bir alt sırasında: aradaki kumaş çekilir (kırışık) */}
          {[372, 432, 492, 552, 612].map((y, i) => (
            <g key={y}>
              <circle cx={207} cy={y + 30} r={4.2} fill="#f2f4f6" stroke={OUT} strokeWidth={1.6} />
              <path d={`M 196 ${y + 4} l 10 0`} stroke={OUT} strokeWidth={1.4} opacity={0.5} />
              {i < 4 ? <path d={`M 206 ${y + 34} q 18 10 34 4`} stroke={out.topShade} strokeWidth={3} fill="none" opacity={0.7} /> : null}
            </g>
          ))}
        </g>
      ) : null}
      {k.kapaliCep ? (
        <g>
          {/* göğüs cebi: dikişi baştan sona kapalı (ağız yok) */}
          <rect x={232} y={392} width={40} height={46} rx={3} fill={out.top} stroke={OUT} strokeWidth={2.4} />
          <rect x={235} y={395} width={34} height={40} rx={2} fill="none" stroke={out.topShade} strokeWidth={1.4} strokeDasharray="3 3" />
        </g>
      ) : null}
    </g>
  );
};
