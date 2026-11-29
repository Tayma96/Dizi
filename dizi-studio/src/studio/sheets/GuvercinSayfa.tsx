/* 7/24 B10: dudaklı güvercin kontrol sayfası + kısa hareket testi */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Guvercin, type GuvercinPoz } from "../engine/guvercin724";
import { Character } from "../rig/Character";
import { castById } from "../cast";
import type { MouthCue, Viseme } from "../rig/types";

const yazi: React.CSSProperties = { position: "absolute", fontFamily: "sans-serif", fontWeight: 700, color: "#2b1d1a", textAlign: "center" };

export const GuvercinSayfa: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const P: { poz: GuvercinPoz; ad: string; kose?: number; kizar?: number; kapak?: number; kas?: number; bak?: [number, number] }[] = [
    { poz: "karin", ad: "karın tutma (meme duruşu)" },
    { poz: "yan", ad: "kollar yanda", kose: 0.6 },
    { poz: "isaret", ad: "işaret", bak: [0.6, 0] },
    { poz: "salla", ad: "el sallama", kose: 1 },
    { poz: "agiz", ad: "utanma (kızarır)", kizar: 1, kapak: 0.4, kas: 0.8, bak: [0, 0.6], kose: -1 },
  ];
  const V: Viseme[] = ["X", "M", "A", "E", "I", "O", "U", "F", "L"];
  const ece = castById("ece_sivil");
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#f3efe8, #ddd6cb)" }}>
      {/* üst sıra: Ece ile boy + pozlar */}
      <div style={{ position: "absolute", left: 40, top: 60, width: 420, height: 1000 }}>
        <Character look={ece} pose={{ emotion: "saskin" }} size={1000} />
      </div>
      <svg width={3600} height={1100} viewBox="0 0 3600 1100" style={{ position: "absolute", left: 0, top: 0 }}>
        {/* gerçek boy: Ece'nin ayağının dibinde 45 cm (tasarım görünümleri 151 cm'de) */}
        <g transform="translate(400 1060)"><Guvercin t={t} poz="karin" uid="gercek" /></g>
        {P.map((p, i) => (
          <g key={i} transform={`translate(${720 + i * 640} 1060)`}>
            <Guvercin t={t + i * 0.7} poz={p.poz} kose={p.kose} kizar={p.kizar} kapak={p.kapak} kas={p.kas} bak={p.bak} boy={151} uid={`s${i}`} />
          </g>
        ))}
      </svg>
      {P.map((p, i) => (
        <div key={i} style={{ ...yazi, left: 720 + i * 640 - 300, width: 600, top: 1070, fontSize: 34 }}>{p.ad}</div>
      ))}
      <div style={{ ...yazi, left: 40, width: 420, top: 1070, fontSize: 34 }}>Ece + gerçek boy (45 cm)</div>
      {/* alt sıra: dudak şekilleri (yakın) */}
      <svg width={3600} height={760} viewBox="0 0 3600 760" style={{ position: "absolute", left: 0, top: 1140 }}>
        {V.map((v, i) => (
          <g key={v} transform={`translate(${200 + i * 400} 0) scale(0.62) translate(0 1000)`}>
            <g transform="translate(0 0)">
              <clipPath id={`kv${i}`}><rect x={-300} y={-1000} width={600} height={420} /></clipPath>
              <g clipPath={`url(#kv${i})`}>
                <Guvercin t={0} viseme={v} poz="karin" bas={0} boy={151} uid={`v${i}`} />
              </g>
            </g>
          </g>
        ))}
      </svg>
      {V.map((v, i) => (
        <div key={v} style={{ ...yazi, left: 200 + i * 400 - 150, width: 300, top: 1140 + 400, fontSize: 40 }}>{v}</div>
      ))}
    </AbsoluteFill>
  );
};

/** hareket testi: yürüyerek girer, durur, karnını tutar, konuşur (sessiz; dudaklar örnek ipuçlarıyla) */
export const GuvercinTest: React.FC<{ cues: MouthCue[] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const yurume = Math.max(0, Math.min(1, t / 2.4));
  const x = 540 + (1 - yurume) * 700 * (1 - yurume);
  const hiz = t < 2.4 ? 1 : Math.max(0, 1 - (t - 2.4) * 4);
  const konusBas = 3.0;
  let v: Viseme | null = null;
  const tt = t - konusBas;
  if (cues.length && tt >= cues[0].t && tt <= cues[cues.length - 1].t + 0.1) {
    v = "X";
    for (const c of cues) if (c.t <= tt + 0.02) v = c.v;
  }
  const kirp = ((f + 40) % 110) < 4 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#cfd8d2 0%, #b9c7bf 62%, #8f9c93 62%, #7d8a82 100%)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${x} 1500) scale(1.15)`}>
          <Guvercin t={t} hiz={hiz} adim={t * 2 * Math.PI * 1.6} bas={hiz > 0.1 ? 1 : 0.3} poz={t < 2.6 ? "yan" : "yan"} poz2="karin" pozK={Math.max(0, Math.min(1, (t - 2.4) / 0.5))}
            viseme={v} kapak={kirp} boy={151} guruldama={t > 2.9 && t < 3.0 + 0.1 ? 1 : 0} kose={-0.3} uid="gt" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
