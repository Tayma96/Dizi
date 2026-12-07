/* =====================================================================================
 * 3D küçük eşyalar (bölümden bağımsız). Zeminde duran/yatan nesneler; Sahne3D içinde kullanılır.
 *  <Fener3D w={[x, z, rotDeg]} y />   kapalı metal el feneri (yatık; ucu +x yönüne, rot ile döner). B15'te halıdaki sönük fener.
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
