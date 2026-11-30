/* 7/24 B10,5 P3: Ece'nin EN GÜZEL hâli (makyaj tam) kontrol sayfası */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "../rig/Character";
import { castById } from "../cast";

// doğal: fondöten (sivilce yok) + hafif far + ince eyeliner + ruj/parlatıcı; kirpik/kaş/allık/aydınlatıcı YOK
const MK = [1, 0, 1, 1, 0, 0, 0, 1, 1];
export const EceGuzelSayfa: React.FC = () => {
  const ece = castById("ece_badi_guzel");
  const kutu = (left: number, top: number, size: number, pose: React.ComponentProps<typeof Character>["pose"], yazi: string) => (
    <div style={{ position: "absolute", left, top, width: size * 0.4, height: size }}>
      <Character look={ece} pose={{ mk: MK, ...pose }} size={size} />
      <div style={{ position: "absolute", top: size + 6, width: size * 0.4, textAlign: "center", font: "700 34px Arial", color: "#3a2a30" }}>{yazi}</div>
    </div>
  );
  const yuz = (left: number, top: number, pose: React.ComponentProps<typeof Character>["pose"], yazi: string) => (
    <div style={{ position: "absolute", left, top, width: 760, height: 900, overflow: "hidden", borderRadius: 24, background: "#3a3050" }}>
      <div style={{ position: "absolute", left: -380, top: -60 }}>
        <Character look={ece} pose={{ mk: MK, ...pose }} size={3000} />
      </div>
      <div style={{ position: "absolute", bottom: 12, width: 760, textAlign: "center", font: "700 36px Arial", color: "#fff" }}>{yazi}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#f6eef0, #e2d6da)" }}>
      {kutu(40, 70, 1500, { emotion: "mutlu" }, "tam boy")}
      {yuz(720, 40, { emotion: "mutlu" }, "yüz (tam makyaj)")}
      {yuz(1520, 40, { emotion: "alayci", yaw: 0.35, lookX: 0.6, lookY: -0.1, gozKis: [0.4, 0.4], tilt: -6 }, "4 numaralı bakış")}
      {yuz(720, 980, { emotion: "notr", opucuk: 1, yaw: 0.15, tilt: 4 }, "öpücük")}
      {yuz(1520, 980, { emotion: "gulen", tilt: 7, gozKis: [0.25, 0.25] }, "gülüş")}
    </AbsoluteFill>
  );
};
