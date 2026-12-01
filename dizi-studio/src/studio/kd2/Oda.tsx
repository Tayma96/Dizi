// Kırmızı Düğme · kd2: beyaz oda + dört karakter aynı 3D sahnede (kamera nereden bakarsa oradan çizilir).
// Oda: sets/beyazoda.tsx (perspektifli). kd2 dünyası odaya x aynalamasıyla bağlanır (oda simetrik; el yönleri karakterde doğru kalır).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { V3, Kamera, kamera, norm, lerp, yumus5, ara, proj } from "./uc";
import { POZ0, Poz, poz } from "./kurye";
import { Karakter, TASARIM } from "./karakter";
import { BeyazOda, type Kam } from "../sets/beyazoda";

/** kd2 kamerası → oda kamerası (x aynalı) */
export const odaKam = (k: Kamera): Kam => {
  const fx = -k.ileri[0], fy = k.ileri[1], fz = k.ileri[2];
  return {
    x: -k.poz[0], y: k.poz[1], z: k.poz[2],
    yaw: (Math.atan2(fx, fz) * 180) / Math.PI, pitch: (Math.atan2(fy, Math.hypot(fx, fz)) * 180) / Math.PI,
    f: k.f, cx: k.cx, cy: k.cy,
  };
};

// Oda ışığı: kaynağı görünmeyen, yukarıdan ve her yerden gelen soğuk beyaz → yumuşak, tepeden gölge
const ODA_ISIK: V3 = norm([0.15, 1, 0.35]);
const ODA_DURUM = { derz: 0, dalga: -1, anaBas: 0, anaLed: 0, sayac: 0, kirmizi: 0, t: 0, kaide: true };

type Yer = { id: string; kok: V3; yaw: number; pz?: (P: Poz) => Poz };
export const YERLESIM: Yer[] = [
  { id: "kurye", kok: [1.25, 0, 3.0], yaw: Math.PI + 0.5 },
  { id: "influencer", kok: [-1.35, 0, 3.2], yaw: Math.PI - 0.6, pz: (P) => poz({ kolL: { on: 0.1, dirsek: 0.4 }, kolR: { on: 0.12, dirsek: 0.45 } }, P) },
  { id: "gobekli", kok: [1.7, 0, 5.4], yaw: Math.PI + 1.1, pz: (P) => poz({ kolL: { yan: 0.26, dirsek: 0.3 }, kolR: { yan: 0.24, dirsek: 0.32 }, bacL: { yan: 0.09 }, bacR: { yan: 0.09 }, belEg: -0.06 }, P) },
  { id: "teyze", kok: [-1.6, 0, 5.6], yaw: Math.PI - 1.2, pz: (P) => poz({ kolL: { on: 0.3, yan: 0.1, ic: 0.55, dirsek: 1.45, burgu: 0.2, kivrim: 0.6 }, kolR: { on: 0.1, dirsek: 0.5 } }, P) },
];

export function OdaSahne({ k, f, yerler = YERLESIM }: { k: Kamera; f: number; yerler?: Yer[] }) {
  const ok = odaKam(k);
  const cizimler = yerler.map((y, i) => {
    let P: Poz = { ...POZ0, kok: y.kok, yaw: y.yaw, gogusEg: 0.02 + 0.012 * Math.sin(f / 17 + i * 1.7) };
    if (y.pz) P = y.pz(P);
    const T = TASARIM[y.id];
    const d = proj(k, [y.kok[0], 1.0, y.kok[2]]).z;
    return { z: d, el: <Karakter key={y.id} T={T} P={P} k={k} isik={ODA_ISIK} uid={`o${i}`} bas={{ kapali: (f + i * 23) % 97 < 4 ? 1 : 0 }} /> };
  });
  return <BeyazOda k={ok} durum={ODA_DURUM} frame={f} cizimler={cizimler} />;
}

const KAMERALAR: [V3, V3, number][] = [
  [[0, 1.55, -1.4], [0, 1.0, 4.4], 52], // kapı tarafından genel
  [[-3.2, 1.15, 1.2], [0.2, 1.05, 4.6], 44], // köşeden alçak 3/4
  [[3.5, 3.3, -1.7], [0, 0.4, 4.4], 58], // tavan köşesi (güvenlik kamerası)
  [[0.4, 1.5, 7.6], [0.6, 1.25, 3.2], 40], // karşı duvardan, kuryeye doğru
];

/** Kontrol sayfası: 4 kamera açısı */
export const KD2OdaSayfa: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ display: "flex", flexWrap: "wrap", width: 1080 }}>
      {KAMERALAR.map(([p, h, fov], i) => (
        <svg key={i} width={540} height={960} viewBox="0 0 1080 1920">
          <OdaSahne k={kamera(p, h, fov, 1080, 1920)} f={i * 13} />
        </svg>
      ))}
    </div>
  </AbsoluteFill>
);

/** Kısa kamera yolculuğu (8 sn): kapıdan girip kaidenin etrafında yarım tur */
export const KD2Oda: React.FC = () => {
  const f = useCurrentFrame();
  const t = yumus5(ara(f, 0, 240));
  const a = lerp(-0.25, 1.25, t);
  const r = lerp(5.6, 3.9, t);
  const p: V3 = [Math.sin(a) * r, lerp(1.6, 1.35, t), 4.4 - Math.cos(a) * r];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <OdaSahne k={kamera(p, [0, 1.0, 4.4], 48, 1080, 1920)} f={f} />
      </svg>
    </AbsoluteFill>
  );
};
