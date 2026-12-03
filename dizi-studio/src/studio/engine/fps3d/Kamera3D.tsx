/* B14 gerçek 3D FPS: kamera (vücut kamerası) + görüntü sonrası katman (grain, vinyet, kenar renk kayması) */
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

export type Kam = { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; fov: number };
const D2R = Math.PI / 180;

/** yaw: 0 = -z'ye (ileri) bakış, + = sola dönüş; pitch: + = yukarı; derece */
const KamAyar = ({ k, poz }: { k: Kam; poz: number }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMappingExposure = poz;
    cam.position.set(k.x, k.y, k.z);
    cam.rotation.order = "YXZ";
    cam.rotation.set(k.pitch * D2R, k.yaw * D2R, k.roll * D2R);
    cam.fov = k.fov;
    cam.near = 0.03;
    cam.far = 80;
    cam.updateProjectionMatrix();
  });
  return null;
};

export const Sahne3D = ({ k, w, h, children, pozlama = 1 }: { k: Kam; w: number; h: number; children: React.ReactNode; pozlama?: number }) => (
  <ThreeCanvas shadows width={w} height={h} dpr={1} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: pozlama }}
    camera={{ fov: k.fov, position: [k.x, k.y, k.z], near: 0.03, far: 80 }}>
    <KamAyar k={k} poz={pozlama} />
    {children}
  </ThreeCanvas>
);

/** vücut kamerası sonrası: film greni (her kare farklı), güçlü vinyet, kenarlarda hafif renk kayması hissi */
export const Sonrasi = ({ gren = 0.07, vinyet = 0.62 }: { gren?: number; vinyet?: number }) => {
  const f = useCurrentFrame();
  const sx = Math.floor(random(`g${f}`) * 200), sy = Math.floor(random(`h${f}`) * 200);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: gren * 6 }}>
        <filter id={`gr${f}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect x={-sx} y={-sy} width="120%" height="120%" filter={`url(#gr${f})`} />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 62% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vinyet * 0.55}) 78%, rgba(0,0,0,${vinyet}) 100%)` }} />
      <AbsoluteFill style={{ boxShadow: "inset 6px 0 18px rgba(255,0,40,0.10), inset -6px 0 18px rgba(0,90,255,0.10)" }} />
    </AbsoluteFill>
  );
};
