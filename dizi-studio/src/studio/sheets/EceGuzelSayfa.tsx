/* 7/24 B10,5 P3: Ece'nin son hâli — A: tamamen doğal (yalnız sivilce yok), B: + hafif dudak rengi */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "../rig/Character";
import { castById } from "../cast";

// A (doğal) seçilmedi; B kullanılıyor
const B = [1, 0, 0, 0, 0, 0, 0, 1, 1];
export const EceGuzelSayfa: React.FC = () => {
  const ece = castById("ece_badi_guzel");
  const yuz = (left: number, top: number, mk: number[], pose: React.ComponentProps<typeof Character>["pose"], yazi: string) => (
    <div style={{ position: "absolute", left, top, width: 540, height: 880, overflow: "hidden", borderRadius: 24, background: "#3a3050" }}>
      <div style={{ position: "absolute", left: -330, top: -40 }}>
        <Character look={ece} pose={{ mk, ...pose }} size={2400} />
      </div>
      <div style={{ position: "absolute", bottom: 10, width: 540, textAlign: "center", font: "700 34px Arial", color: "#fff" }}>{yazi}</div>
    </div>
  );
  const sira = (top: number, mk: number[], harf: string) => (
    <>
      {yuz(30, top, mk, { emotion: "mutlu", sacDalga: 0.6 }, `${harf}: yüz`)}
      {yuz(600, top, mk, { emotion: "alayci", yaw: 0.35, lookX: 0.6, lookY: -0.1, gozKis: [0.4, 0.4], tilt: -6 }, `${harf}: 4 no bakış`)}
      {yuz(1170, top, mk, { emotion: "notr", opucuk: 1, yaw: 0.15, tilt: 4 }, `${harf}: öpücük`)}
      {yuz(1740, top, mk, { emotion: "gulen", tilt: 7, gozKis: [0.25, 0.25] }, `${harf}: gülüş`)}
    </>
  );
  const genis = (left: number, dalga: number, yazi: string) => (
    <div style={{ position: "absolute", left, top: 30, width: 540, height: 880, overflow: "hidden", borderRadius: 24, background: "#3a3050" }}>
      <div style={{ position: "absolute", left: -50, top: 40 }}>
        <Character look={ece} pose={{ mk: B, emotion: "mutlu", sacDalga: dalga, tilt: dalga ? 6 : 0, sacEk: dalga ? 18 : 0 }} size={1600} />
      </div>
      <div style={{ position: "absolute", bottom: 10, width: 540, textAlign: "center", font: "700 34px Arial", color: "#fff" }}>{yazi}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#f6eef0, #e2d6da)" }}>
      {genis(30, 0, "saç: sakin")}
      {genis(600, 0.6, "saç: dalgalı")}
      {genis(1170, 1, "saç: savrulurken")}
      {sira(950, B, "B")}
    </AbsoluteFill>
  );
};
