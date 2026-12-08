/* =====================================================================================
 * GERİ SARMA geçişi (GENEL, B16): "flashback gibi" zamanın hızla tersine akması. Yazı ("15 saniye önce") YOK.
 * Kullanım: üreteç vuruşa bir zaman eğrisi verir (fps17 p.zaman [[r, T]]: T, r ilerlerken hızla geri gider; başta hızlanır, sonda yavaşlayıp
 * hedef ana oturur) + bu katmanın gücü p.geriSar [[r, 0..1]]. Katman: soğuk-beyaz yıkama, doygunluk düşer, yatay ince "akış" çizgileri
 * yukarı kayar (manyetik bant değil, ışık sızıntısı gibi), kenarlarda güçlü vinyet + merkeze doğru hafif hız çizgisi yok (anime efekti değil).
 * Süre önerisi ≤ 1 sn; ses: ses/b16/geri_sarma.mp3 (ters akan ortam, sonda emme).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, random } from "remotion";

export const GeriSarKatman: React.FC<{ u: number; t: number; f: number }> = ({ u, f }) => {
  const n = 9;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backdropFilter: `saturate(${(1 - 0.6 * u).toFixed(2)}) contrast(${(1 + 0.15 * u).toFixed(2)})`, background: `rgba(232,240,248,${(0.16 * u).toFixed(3)})` }} />
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: u }}>
        {Array.from({ length: n }, (_, i) => {
          const y = ((random(`gs${i}`) * 1920 - f * (38 + 20 * random(`gv${i}`))) % 1920 + 1920) % 1920;
          const h = 2 + random(`gh${i}`) * 7;
          return <rect key={i} x={0} y={y} width={1080} height={h} fill="#ffffff" opacity={0.08 + 0.14 * random(`go${f}_${i}`)} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 50%, rgba(0,0,0,0) 40%, rgba(10,16,24,${(0.55 * u).toFixed(3)}) 100%)` }} />
    </AbsoluteFill>
  );
};
