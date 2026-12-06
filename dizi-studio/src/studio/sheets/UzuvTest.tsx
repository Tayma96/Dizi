import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { karakter } from "../engine/Inserts16";

/**
 * Uzuv zorlama sayfası: IK kollu karakterler gövdenin en çok oynadığı pozlarda (yürüyüş/koşu zıplaması, omuz düşmesi,
 * yere oturma, diz çökme, ezilme, çocuk/genç ölçeği). Omuzda boşluk, kopuk el, lastik kol aranır.
 */
type Hucre = { ad: string; id: string; q: Record<string, unknown> };
const H: Hucre[] = [
  { ad: "yürüyüş + el", id: "ece_ev", q: { yuru: [[-99, 999]], dogalKol: true, elGoreli: true, elL: [[0, -150, -470]], elR: [[0, 150, -560]] } },
  { ad: "koşu + el", id: "hemsire724", q: { kos: [[-99, 999]], dogalKol: true, elGoreli: true, elR: [[0, 140, -640]] } },
  { ad: "omuz düşük", id: "anne724", q: { omuzDus: [[0, 1]], dogalKol: true, elGoreli: true, elL: [[0, -120, -520]] } },
  { ad: "ezilme + eğilme", id: "sabri", q: { ezil: [[0, 0.22]], egil: [[0, -8]], dogalKol: true, elGoreli: true, elR: [[0, 170, -600]] } },
  { ad: "yere oturma", id: "ece_badi", q: { yerOtur: [[0, 1]], dogalKol: true, elGoreli: true, elL: [[0, -200, -160]] } },
  { ad: "diz çökme", id: "mert724", q: { diz: [[0, 1]], dogalKol: true, elGoreli: true, elR: [[0, 180, -380]] } },
  { ad: "çocuk", id: "elif", q: { dogalKol: true, elGoreli: true, elL: [[0, -130, -420]], elR: [[0, 120, -330]] } },
  { ad: "genç, yürüyüş", id: "emre", q: { yuru: [[-99, 999]], dogalKol: true, elGoreli: true, elL: [[0, -110, -380]], elR: [[0, 140, -420]] } },
  { ad: "önden kol (onKol)", id: "ece_badi_guzel", q: { onKol: true, elGoreli: true, elL: [[0, -40, -760]], elR: [[0, 60, -520]] } },
];

export const UzuvTest: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tg = f / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#d9dde2" }}>
      {H.map((h, i) => {
        const k = karakter(h.id, { ...h.q, yer: [[0, 540, 1700, 1250]] }, tg, f, fps, 0);
        return (
          <div key={i} style={{ position: "absolute", left: (i % 3) * 540, top: Math.floor(i / 3) * 960, width: 540, height: 960, overflow: "hidden", borderRight: "2px solid #9aa", borderBottom: "2px solid #9aa" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scale(0.5)", transformOrigin: "0 0" }}>
              {k ? <>{k.govde}{k.on}</> : null}
            </div>
            <div style={{ position: "absolute", left: 14, top: 10, fontFamily: "Arial", fontWeight: 800, fontSize: 30, color: "#223" }}>{h.ad} · {h.id}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
