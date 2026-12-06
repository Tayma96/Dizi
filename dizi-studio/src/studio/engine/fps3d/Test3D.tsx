import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Sahne3D, Sonrasi } from "./Kamera3D";
import { Backrooms3D } from "./Backrooms3D";

export const B15Test3D = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  const k = { x: 0.1, y: 1.6 + Math.sin(t * 5.2) * 0.012, z: -1.2 - t * 0.6, yaw: 4 + Math.sin(t * 0.7) * 2, pitch: -2, roll: Math.sin(t * 2.6) * 0.6, fov: 78 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sahne3D k={k} w={width} h={height} pozlama={1.05}>
        <Backrooms3D kam={k} t={t} figur={{ x: 0.25, z: -9.2, yaw: 0, op: 1 }} />
      </Sahne3D>
      <Sonrasi />
    </AbsoluteFill>
  );
};
