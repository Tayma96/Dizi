import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ElAnatomik, EL_POZ } from "../engine/el";
import { IsaretEl } from "../engine/telefonEl";
import { karakter } from "../engine/Inserts16";

/**
 * El kontrol sayfası (kullanıcı düzeltmesi, 7 Aralık 2026): üst iki sıra yakın insert ölçeğinde anatomik el pozları,
 * alt sıra karakterlerin orta plan elleri (rahat, açık, göğüste, telefon tutan).
 */
const POZLAR = ["dogal", "acik", "rahat", "yumruk", "isaret", "isaretYukari", "basparmak", "dur", "tut", "bitisik"];

export const ElTest: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tg = f / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#cfc7a8" }}>
      <svg width={1620} height={1900} style={{ position: "absolute", left: 0, top: 0 }}>
        {POZLAR.map((p, i) => {
          const cx = 165 + (i % 5) * 322, cy = 820 + Math.floor(i / 5) * 900;
          return (
            <g key={p}>
              <ElAnatomik x={cx} y={cy} aci={-90} u={180} poz={EL_POZ[p]} ayna={i % 2 === 1} detay={1} bilek={0.9} />
              <text x={cx} y={cy + 60} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={34} fill="#223">{p}</text>
            </g>
          );
        })}
        {/* B17: telefona dokunan işaret parmağı (telefonEl IsaretEl: anatomik el + ön kol + kazak kolu), iki açı */}
        <IsaretEl C={[1450, 1250]} aci={-122} u={150} kiv={0.12} boy={0.94} ayna kol="#c8902a" oje="#b0243c" />
        <IsaretEl C={[1450, 1600]} aci={-100} u={150} kiv={0.0} boy={0.94} ayna kol="#c8902a" oje="#b0243c" />
      </svg>
      {[
        { id: "ece_crop_etek", q: { dogalKol: true, elGoreli: true, elL: [[0, -120, -470]], elR: [[0, 120, -470]] } },
        { id: "ece_crop_etek", q: { dogalKol: true, elGoreli: true, elR: [[0, 38, -560]], elPozR: [[0, "sirt"]], elL: [[0, -140, -430]] } },
        { id: "ece_crop_etek", q: { dogalKol: true, elGoreli: true, elR: [[0, 45, -425]], tutR: [[0, "telefonArka16"]], elL: [[0, -150, -440]], elPozL: [[0, "acik"]] } },
        { id: "sabri", q: { dogalKol: true, elGoreli: true, elL: [[0, -130, -460]], elR: [[0, 150, -520]], elPozR: [[0, "acik"]] } },
      ].map((h, i) => {
        const k = karakter(h.id, { ...h.q, yer: [[0, 540, 1850, 1500]] }, tg, f, fps, 0);
        return (
          <div key={i} style={{ position: "absolute", left: i * 405, top: 1900, width: 405, height: 980, overflow: "hidden", borderRight: "2px solid #9aa" }}>
            <div style={{ position: "absolute", left: -135, top: -620, width: 1080, height: 1920, transform: "scale(0.75)", transformOrigin: "50% 50%" }}>
              {k ? <>{k.govde}{k.on}</> : null}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
