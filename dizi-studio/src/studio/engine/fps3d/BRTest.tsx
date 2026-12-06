/* B15 backrooms deneme kareleri: kare 0 = geniş (kuruluş), 1 = orta (Ece'nin yeri), 2 = halıya bakış (telefonun düşeceği yer) */
import * as THREE from "three";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Sahne3D, type Kam } from "./Kamera3D";
import { BackroomsGercek, BREfekt, brArmatur, BR_TAVAN } from "./BackroomsGercek";
import { karakter } from "../Inserts16";
import { Aydinlat, DusenGolge, type KarakterIsik } from "../isik";

/** 3D kameranın izdüşümü (Sahne3D ile aynı: YXZ, yaw + = sola) -> ekran pikseli ve derinlik */
export const izdus = (k: Kam, W: number, H: number) => {
  const c = new THREE.PerspectiveCamera(k.fov, W / H, 0.03, 80);
  c.position.set(k.x, k.y, k.z);
  c.rotation.order = "YXZ";
  c.rotation.set((k.pitch * Math.PI) / 180, (k.yaw * Math.PI) / 180, (k.roll * Math.PI) / 180);
  c.updateMatrixWorld(true);
  return (p: [number, number, number]) => {
    const v = new THREE.Vector3(...p);
    const d = v.clone().applyMatrix4(c.matrixWorldInverse).z * -1;
    v.project(c);
    return { s: [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H] as [number, number], d };
  };
};

/** Backrooms'ta 2D Ece: ayak dünya noktası, boy 1,62 m; ışık en yakın armatürden (tepeden), halıdan sarı sekme, pustan kenar */
export const EceBR = ({ k, W, H, t, f, fps, w, q, tel = 0 }: { k: Kam; W: number; H: number; t: number; f: number; fps: number; w: [number, number]; q: Record<string, unknown>; tel?: number }) => {
  const P = izdus(k, W, H);
  const a = P([w[0], 0, w[1]]), b = P([w[0], 1.62, w[1]]);
  const size = (a.s[1] - b.s[1]) / 0.8226;
  const kc = karakter("ece_crop_etek", { ...q, yer: [[0, a.s[0], a.s[1], size]] }, t, f, fps, 0);
  if (!kc) return null;
  const lamba = brArmatur().filter((l) => !l.sonuk).reduce((m, l) => (Math.hypot(l.x - w[0], l.z - w[1]) < Math.hypot(m.x - w[0], m.z - w[1]) ? l : m));
  const L = P([lamba.x, BR_TAVAN, lamba.z]);
  const merkez: [number, number] = [a.s[0], a.s[1] - 0.47 * size];
  const isik: KarakterIsik = {
    anahtar: { kaynak: L.s, renk: "#fff2cc", guc: 0.6, yumusak: 1.8, genis: 0.9, golge: "#8a7a52" },
    dolgu: 0.72,
    sekme: { aci: 90, renk: "#d8c27a", guc: 0.32 },
    kenar: { aci: -100, renk: "#fff0c4", guc: 0.22 },
    ...(tel > 0 ? { kenar2: { kaynak: [a.s[0] + 0.05 * size, a.s[1] - 0.62 * size] as [number, number], renk: "#cfe2ff", guc: 0.5 * tel } } : {}),
    hacim: 0.25,
    ortam: "#ddd0a2",
  };
  const pus = 1 - Math.exp(-((0.052 * a.d) ** 2));
  return (
    <AbsoluteFill style={{ filter: `blur(${Math.max(0, (a.d - 3) * 0.25).toFixed(2)}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, filter: `url(#brPus)` }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id="brPus" colorInterpolationFilters="sRGB">
            <feFlood floodColor="#bba664" floodOpacity={Math.min(0.6, pus * 1.6 + 0.04).toFixed(3)} result="p" />
            <feComposite in="p" in2="SourceAlpha" operator="in" result="pm" />
            <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="pm" /></feMerge>
          </filter>
        </svg>
        <DusenGolge ayar={{ tip: "zemin", yon: -90, uzun: 0.05, koyu: 0.42, bulanik: 10 }} ayak={a.s}>{kc.govde}</DusenGolge>
        <Aydinlat isik={isik} merkez={merkez} boy={size} t={t}>{kc.govde}</Aydinlat>
        {kc.on ? <Aydinlat isik={isik} merkez={merkez} boy={size} t={t}>{kc.on}</Aydinlat> : null}
      </div>
    </AbsoluteFill>
  );
};

const KAMLAR = [
  { x: 0.35, y: 1.5, z: 1.6, yaw: 2, pitch: -2, roll: 0, fov: 64 },
  { x: 0.1, y: 1.4, z: -1.6, yaw: -4, pitch: -1, roll: 0, fov: 52 },
  { x: 0.0, y: 1.5, z: -3.2, yaw: 0, pitch: -58, roll: 0, fov: 66 },
  { x: -1.2, y: 1.55, z: -2.0, yaw: 38, pitch: 4, roll: 0, fov: 64 },
  { x: 0.25, y: 1.38, z: -1.5, yaw: 0, pitch: -2, roll: 0, fov: 50 },
  { x: 0.35, y: 1.5, z: 1.6, yaw: 2, pitch: -2, roll: 0, fov: 64 },
];
const ECE_Q = { yay: 1, dogalKol: true, onKol: true, elGoreli: true, dogal: 0.5, duygu: [[0, "korkmus"]], bak: [[0, 0, 0.35, 0]], tutR: [[0, "telefon"]], elR: [[0, 40, -600]], sacDagin: 0.6 };

/** kamera sonrası: hafif aşırı pozlanmış kompakt kamera / telefon görüntüsü; kalkık siyahlar, yeşilimsi-sarı, düşük kontrast, gren */
export const BRSonrasi = ({ gren = 0.05 }: { gren?: number }) => {
  const f = useCurrentFrame();
  const sx = Math.floor(random(`g${f}`) * 200), sy = Math.floor(random(`h${f}`) * 200);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "#55471a", mixBlendMode: "lighten", opacity: 0.16 }} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: gren * 6 }}>
        <filter id={`brg${f}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect x={-sx} y={-sy} width="120%" height="120%" filter={`url(#brg${f})`} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(40,30,0,0.22) 85%, rgba(30,22,0,0.42) 100%)" }} />
      <AbsoluteFill style={{ boxShadow: "inset 5px 0 14px rgba(255,40,0,0.07), inset -5px 0 14px rgba(0,120,255,0.07)" }} />
    </AbsoluteFill>
  );
};

export const BRTest = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = KAMLAR[f % KAMLAR.length];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: "contrast(0.92) saturate(1.08) brightness(1.05)" }}>
        <Sahne3D k={k} w={width} h={height} pozlama={1.0}>
          <BackroomsGercek kam={{ x: k.x, z: k.z }} t={f / fps} w={width} h={height} />
          <BREfekt w={width} h={height} bloom={0.55} />
        </Sahne3D>
      </AbsoluteFill>
      {f >= 4 ? (
        <AbsoluteFill style={{ filter: "contrast(0.92) saturate(1.08) brightness(1.05)" }}>
          <EceBR k={k} W={width} H={height} t={f / fps} f={f} fps={fps} w={[0.25, -4.1]} q={ECE_Q} tel={1} />
        </AbsoluteFill>
      ) : null}
      <BRSonrasi />
    </AbsoluteFill>
  );
};
