/* GENEL karakter tanıtım sayfası (B18'de yazıldı): props.id kadrodaki karakter; boy boy önden + 3/4, üç yüz ifadesi yakın.
 * Render: npx remotion still src/index.ts KarakterSayfa out.png --props='{"id":"kot724"}' */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "../rig/Character";
import { castById } from "../cast";

type Poz = React.ComponentProps<typeof Character>["pose"];
export const KarakterSayfa: React.FC<{ id: string }> = ({ id }) => {
  const k = castById(id);
  const kutu = (left: number, top: number, w: number, h: number, ox: number, oy: number, size: number, pose: Poz, yazi: string) => (
    <div style={{ position: "absolute", left, top, width: w, height: h, overflow: "hidden", borderRadius: 24, background: "linear-gradient(#3c4658, #232a36)" }}>
      <div style={{ position: "absolute", left: ox, top: oy }}>
        <Character look={k} pose={pose} size={size} />
      </div>
      <div style={{ position: "absolute", bottom: 10, width: w, textAlign: "center", font: "700 34px Arial", color: "#fff" }}>{yazi}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#e8e4e0" }}>
      {kutu(30, 30, 560, 1300, 30, 40, 1250, { emotion: "notr" }, "önden")}
      {kutu(620, 30, 560, 1300, 30, 40, 1250, { emotion: "notr", yaw: 0.45, lookX: 0.5 }, "3/4")}
      {kutu(1210, 30, 560, 620, -190, -30, 1900, { emotion: "notr", tilt: -4 }, "sakin")}
      {kutu(1210, 710, 560, 620, -190, -30, 1900, { emotion: "alayci", yaw: 0.2, lookX: 0.4, gozKis: [0.3, 0.3] }, "yarım gülüş")}
      {kutu(1800, 30, 560, 620, -190, -30, 1900, { emotion: "gulen", tilt: 5 }, "gülüş")}
      {kutu(1800, 710, 560, 620, -190, -30, 1900, { emotion: "saskin" }, "şaşkın")}
    </AbsoluteFill>
  );
};
