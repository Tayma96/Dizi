/* 7/24 B10 P3: bahçe cücesi kontrol sayfası (Ece ile boy + 6 renk + pozlar) */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cuce } from "../engine/cuce724";
import { Character } from "../rig/Character";
import { castById } from "../cast";

export const CuceSayfa: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const ece = castById("ece_sivil");
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#f3efe8, #ddd6cb)" }}>
      <div style={{ position: "absolute", left: 30, top: 40, width: 400, height: 1000 }}>
        <Character look={ece} pose={{ emotion: "korkmus" }} size={1000} />
      </div>
      <svg width={3000} height={1700} viewBox="0 0 3000 1700" style={{ position: "absolute", left: 0, top: 0 }}>
        {/* Ece'nin yanında gerçek boy */}
        <g transform="translate(380 1040)"><Cuce v={0} t={t} /></g>
        {/* 6 renk, 2x büyütülmüş */}
        {[0, 1, 2, 3, 4, 5].map((v) => <g key={v} transform={`translate(${620 + v * 380} 1040) scale(2.6)`}><Cuce v={v} t={t} kafa={v === 2 ? 0.8 : v === 4 ? -0.8 : 0} /></g>)}
        {/* pozlar */}
        <g transform="translate(700 1650) scale(2.4)"><Cuce v={0} t={t} kol="yukari" /></g>
        <g transform="translate(1100 1650) scale(2.4)"><Cuce v={1} t={t} kol="sus" /></g>
        <g transform="translate(1500 1650) scale(2.4)"><Cuce v={2} t={t} kol="uzan" egil={18} /></g>
        <g transform="translate(1900 1650) scale(2.4)"><Cuce v={3} t={t} adim={1.2} hiz={1} /></g>
        <g transform="translate(2300 1650) scale(2.4)"><Cuce v={4} t={t} adim={-1.2} hiz={1} kol="yukari" /></g>
      </svg>
    </AbsoluteFill>
  );
};
