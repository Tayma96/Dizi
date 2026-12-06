import React from "react";
import { AbsoluteFill } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { KaliteCtx } from "../rig/kalite";

/**
 * Görüntü kalitesi katmanı (opt-in; bölüm JSON'unda insert parametresi "kalite").
 * - bukum: kollar tek esnek kontur olarak bükülür (rig/kalite.ts)
 * - hareket: kamera hareket bulanıklığı (örnek sayısı; 0 = kapalı). Maliyet: render süresi × örnek sayısı
 * - parlama: ışık parlaması (bloom) gücü 0..1. Parlak alanların yumuşak halesi; maliyet ×2
 * - derinlik: alan derinliği; arka plan katmanlarının bulanıklığı (px). Sahne kodu <Derinlik> ile uygular
 */
export type KaliteAyar = { bukum?: boolean; hareket?: number; parlama?: number; derinlik?: number };

/** Işık parlaması: sahnenin parlak kısımlarından süzülmüş, bulanık bir kopya "screen" ile eklenir. */
export const Parlama: React.FC<{ guc: number; children: React.ReactNode }> = ({ guc, children }) => {
  if (!guc || guc <= 0) return <>{children}</>;
  // eşik: yalnız parlak pikseller (~%68 üstü) kalır, renkleri korunur; sonra geniş bulanıklık
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="kaliteParlama" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="linear" slope={3.2} intercept={-2.2} />
            <feFuncG type="linear" slope={3.2} intercept={-2.2} />
            <feFuncB type="linear" slope={3.2} intercept={-2.2} />
          </feComponentTransfer>
          <feGaussianBlur stdDeviation={22} />
        </filter>
      </svg>
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: Math.min(1, guc), filter: "url(#kaliteParlama)", pointerEvents: "none" }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Alan derinliği: odak dışındaki katman (arka plan) bulanıklaşır. */
export const Derinlik: React.FC<{ px?: number; children: React.ReactNode }> = ({ px, children }) =>
  px && px > 0.2 ? <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", filter: `blur(${px.toFixed(1)}px)` }}>{children}</div> : <>{children}</>;

/** Hareket bulanıklığı + bükülen kol bağlamı. Parlama ayrıca, kamera dönüşümünün içinde uygulanır. */
export const KaliteSar: React.FC<{ ayar?: KaliteAyar; children: React.ReactNode }> = ({ ayar, children }) => {
  if (!ayar) return <>{children}</>;
  const ic = <KaliteCtx.Provider value={{ bukum: !!ayar.bukum }}>{children}</KaliteCtx.Provider>;
  return ayar.hareket && ayar.hareket > 1 ? <CameraMotionBlur shutterAngle={180} samples={Math.round(ayar.hareket)}>{ic}</CameraMotionBlur> : ic;
};
