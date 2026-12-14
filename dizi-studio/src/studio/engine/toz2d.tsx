/* =====================================================================================
 * TOZA DÖNÜŞME (GENEL, B19). Herhangi bir 2D katmanı (karakter, eşya) parçacıklara ayırıp savurur.
 *  - tozFiltre(id, u, tohum): SVG filtre tanımı; u 0..1 aşınma (gürültü eşiği yükselir, kenarlar
 *    sürüklenme yönüne kayar). Katman div'ine `filter: url(#id)` verilir.
 *  - TozBulut: aşınan parçalardan kopan ışıltılı zerreler; her zerre kendi eşiğinde (u >= r) kopar,
 *    `yon` (px/sn) yönünde savrulur, hafif yükselir, döner ve söner (ömür ~1,6 sn).
 *  Kullanım (Inserts18 yan dünyası): q.toz [[t, 0..1]], q.tozYon [dx, dy] px/sn, q.tozRenk "#rrggbb".
 *  Zerre zamanı, toz anahtarlarının ilk (u=0) ve son (u=1) zamanı arasında doğrusal sayılır.
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";

export const tozFiltre = (id: string, u: number, tohum = 3, kayma: [number, number] = [1, -0.4]) => {
  const th = 0.12 + u * 0.86;              // eşik: gürültü (≈0,15..0,85) bu değerin altındaysa saydam
  const k = 9;                             // kenar keskinliği
  const sc = 4 + 46 * u * u;               // parçalanan kenarların savrulma miktarı (px)
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <defs>
        <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={3} seed={tohum} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na" />
          <feComponentTransfer in="na" result="m">
            <feFuncA type="linear" slope={k} intercept={-k * th + 0.5} />
          </feComponentTransfer>
          <feDisplacementMap in="SourceGraphic" in2="n" scale={sc} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feOffset in="d" dx={kayma[0] * 18 * u * u} dy={kayma[1] * 18 * u * u} result="o" />
          <feComposite in="o" in2="m" operator="in" />
        </filter>
      </defs>
    </svg>
  );
};

/** zerreler: kutu [x0, y0, x1, y1] (ekran px) içinden kopar. t0/t1 = aşınmanın başı/sonu (sn), tg = şimdi */
export const TozBulut: React.FC<{ ad: string; kutu: [number, number, number, number]; t0: number; t1: number; tg: number; yon?: [number, number]; renk?: string; n?: number; olcek?: number }> = ({ ad, kutu, t0, t1, tg, yon = [160, -60], renk = "#e8f4ff", n = 140, olcek = 1 }) => {
  const OMUR = 1.6;
  const [x0, y0, x1, y1] = kutu;
  const parca: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = random(`toz${ad}${i}`);
    const te = t0 + r * (t1 - t0);
    const yas = tg - te;
    if (yas < 0 || yas > OMUR) continue;
    const a = yas / OMUR;
    const px = x0 + random(`tozx${ad}${i}`) * (x1 - x0), py = y0 + random(`tozy${ad}${i}`) * (y1 - y0);
    const hz = 0.6 + 0.8 * random(`tozh${ad}${i}`);
    // savrulma: önce yavaş kopar, sonra rüzgâra kapılır (ivmeli); küçük girdap
    const yol = yas * yas * 0.55 + yas * 0.45;
    const x = px + yon[0] * hz * yol + 14 * Math.sin(yas * 5 + i);
    const y = py + yon[1] * hz * yol - 40 * yas + 10 * Math.cos(yas * 4 + i * 1.7);
    const b = (1.4 + 3.2 * random(`tozb${ad}${i}`)) * olcek * (1 - 0.5 * a);
    const op = Math.min(1, yas * 8) * (1 - a) * (0.55 + 0.45 * Math.abs(Math.sin(tg * 9 + i)));   // ışıltı titrer
    const parlak = i % 7 === 0;
    parca.push(
      parlak
        ? <g key={i} opacity={op} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((tg * 90 + i * 37) % 360).toFixed(0)})`}>
            <path d={`M ${-b * 2.2} 0 L 0 ${-b * 0.4} L ${b * 2.2} 0 L 0 ${b * 0.4} Z M 0 ${-b * 2.2} L ${b * 0.4} 0 L 0 ${b * 2.2} L ${-b * 0.4} 0 Z`} fill="#ffffff" />
          </g>
        : <circle key={i} cx={x} cy={y} r={b} fill={i % 3 === 0 ? "#ffffff" : renk} opacity={op * 0.85} />,
    );
  }
  if (!parca.length) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", mixBlendMode: "screen" }}>
      <defs><filter id={`tozGl${ad}`}><feGaussianBlur stdDeviation={1.6} /></filter></defs>
      <g filter={`url(#tozGl${ad})`} opacity={0.9}>{parca}</g>
      <g>{parca}</g>
    </svg>
  );
};
