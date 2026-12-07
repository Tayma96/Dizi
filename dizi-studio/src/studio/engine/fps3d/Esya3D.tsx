/* =====================================================================================
 * 3D küçük eşyalar (bölümden bağımsız). Zeminde duran/yatan nesneler; Sahne3D içinde kullanılır.
 *  <Fener3D w={[x, z, rotDeg]} y />   kapalı metal el feneri (yatık; ucu +x yönüne, rot ile döner). B15'te halıdaki sönük fener.
 *  <Kova3D w={[x, z, rotDeg]} devril={0..1} su={0..1} kay={[dx, dz]} renk />  sarı plastik paspas kovası (yazısız), içinde bulanık su.
 *    devril: yerel +x yönüne (rot ile döner) alt kenarı üstünde devrilir (1 = yan yatmış, ~92°); su: dökülen suyun halıda yayılması
 *    (ağzın önünde büyüyen, parlak, koyu ıslak leke; halı emerken kenarı koyulaşır); kay: çarpmayla zeminde kayma (m).
 * ===================================================================================== */
import React from "react";
import * as THREE from "three";

export const Fener3D: React.FC<{ w: [number, number, number]; y?: number }> = ({ w, y = 0.019 }) => {
  const m = React.useMemo(() => ({
    govde: new THREE.MeshStandardMaterial({ color: "#16171a", roughness: 0.55, metalness: 0.6 }),
    kafa: new THREE.MeshStandardMaterial({ color: "#222428", roughness: 0.4, metalness: 0.7 }),
    cam: new THREE.MeshStandardMaterial({ color: "#3a3d40", roughness: 0.1, metalness: 0.2 }),
  }), []);
  return (
    <group position={[w[0], y, w[1]]} rotation={[0, (w[2] * Math.PI) / 180, 0]}>
      <mesh material={m.govde} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.017, 0.017, 0.16, 18]} /></mesh>
      <mesh material={m.kafa} rotation={[0, 0, Math.PI / 2]} position={[0.1, 0.006, 0]}><cylinderGeometry args={[0.025, 0.019, 0.05, 20]} /></mesh>
      <mesh material={m.cam} rotation={[0, 0, -Math.PI / 2]} position={[0.126, 0.006, 0]}><circleGeometry args={[0.022, 20]} /></mesh>
    </group>
  );
};

export const Kova3D: React.FC<{ w: [number, number, number]; devril?: number; su?: number; kay?: [number, number]; renk?: string }> = ({ w, devril = 0, su = 0, kay = [0, 0], renk = "#e8bf1a" }) => {
  const m = React.useMemo(() => ({
    govde: new THREE.MeshStandardMaterial({ color: renk, roughness: 0.42, metalness: 0 }),
    ic: new THREE.MeshStandardMaterial({ color: "#b8920e", roughness: 0.5, side: THREE.BackSide }),
    sap: new THREE.MeshStandardMaterial({ color: "#9aa0a6", roughness: 0.3, metalness: 0.8 }),
    su: new THREE.MeshStandardMaterial({ color: "#4a4128", roughness: 0.12, metalness: 0, transparent: true, opacity: 0.8 }),
    leke: new THREE.MeshStandardMaterial({ color: "#3e3518", roughness: 0.1, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
  }), [renk]);
  const H = 0.32, R1 = 0.17, R0 = 0.14;
  const a = (Math.min(1, Math.max(0, devril)) * 92 * Math.PI) / 180;
  const ld = Math.max(0, Math.min(1, su));
  return (
    <group position={[w[0] + kay[0], 0, w[1] + kay[1]]} rotation={[0, (w[2] * Math.PI) / 180, 0]}>
      {/* halıda yayılan su: ağzın önünde (devrilme yönü +x) */}
      {ld > 0.01 ? (
        <mesh material={m.leke} rotation={[-Math.PI / 2, 0, 0]} position={[0.18 + H * 0.9 + 0.35 * ld, 0.004, 0.02]} scale={[0.25 + 0.75 * ld, 0.2 + 0.5 * ld, 1]}>
          <circleGeometry args={[0.6, 28]} />
        </mesh>
      ) : null}
      {/* devrilme: alt kenar (+x, R0) mafsal */}
      <group position={[R0, 0, 0]} rotation={[0, 0, -a]}>
        <group position={[-R0, 0, 0]}>
          <mesh material={m.govde} position={[0, H / 2, 0]}><cylinderGeometry args={[R1, R0, H, 28, 1, true]} /></mesh>
          <mesh material={m.ic} position={[0, H / 2, 0]}><cylinderGeometry args={[R1 - 0.006, R0 - 0.006, H, 28, 1, true]} /></mesh>
          <mesh material={m.govde} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}><circleGeometry args={[R0, 28]} /></mesh>
          {/* ağız kenarı (kalın dudak) + yan kulplar + tel sap */}
          <mesh material={m.govde} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R1, 0.012, 8, 32]} /></mesh>
          <mesh material={m.govde} position={[0, H * 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[(R1 + R0) / 2 + 0.004, 0.008, 6, 32]} /></mesh>
          <mesh material={m.sap} position={[0, H, 0]} rotation={[0, 0, (-1.1 + 0.9 * Math.min(1, devril * 2))]}><torusGeometry args={[R1 + 0.01, 0.005, 6, 24, Math.PI]} /></mesh>
          {devril < 0.35 ? <mesh material={m.su} rotation={[-Math.PI / 2, 0, 0]} position={[0, H * 0.72, 0]}><circleGeometry args={[R1 - 0.02, 28]} /></mesh> : null}
        </group>
      </group>
    </group>
  );
};
