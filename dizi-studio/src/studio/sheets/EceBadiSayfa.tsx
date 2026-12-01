/* 7/24 B11: Ece'nin badi + şort kıyafeti ve şirin göz bandı kontrol sayfası */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "../rig/Character";
import { castById } from "../cast";

export const EceBadiSayfa: React.FC = () => {
  const ece = castById("ece_badi");
  const kutu = (left: number, top: number, size: number, pose: React.ComponentProps<typeof Character>["pose"], yazi: string) => (
    <div style={{ position: "absolute", left, top, width: size * 0.4, height: size }}>
      <Character look={ece} pose={pose} size={size} />
      <div style={{ position: "absolute", top: size + 10, width: size * 0.4, textAlign: "center", font: "700 34px Arial", color: "#3a2a30" }}>{yazi}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#f6eef0, #e2d6da)" }}>
      {kutu(40, 60, 1150, { emotion: "yorgun", sacDagin: true }, "topuz, dağınık")}
      {kutu(560, 60, 1150, { emotion: "mutlu", yaw: 0.35, lookX: 0.3, tilt: 6, armR: { upper: 40, fore: 110 } }, "kendinden emin")}
      {kutu(1080, 60, 1150, { emotion: "notr", eyesClosed: 1, gozBandi: 1 }, "göz bandı (uyurken)")}
      {kutu(1600, 60, 1150, { emotion: "yorgun", gozBandi: 2, armL: { upper: 150, fore: 10 }, armR: { upper: 150, fore: 10 } }, "alnında, gerinir")}
      {/* yakın: göz bandı */}
      <div style={{ position: "absolute", left: 2150, top: -120, width: 1200, height: 3000, overflow: "visible" }}>
        <Character look={ece} pose={{ emotion: "notr", eyesClosed: 1, gozBandi: 1 }} size={3000} />
      </div>
      <div style={{ position: "absolute", left: 2380, top: 1580, font: "700 40px Arial", color: "#3a2a30" }}>göz bandı yakın</div>
    </AbsoluteFill>
  );
};
