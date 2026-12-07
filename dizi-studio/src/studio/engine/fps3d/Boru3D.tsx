/* =====================================================================================
 * BORU3D: içinden kayılan dar, ıslak boru (POV kaydırak). B15 aşama 3'te yazıldı; genel.
 *  <Boru3D yol={[[x,y,z],...]} r gecis={[u0,u1]} t isik guc />
 *   yol: merkez eğrisi kontrol noktaları (CatmullRom), r: yarıçap (m),
 *   gecis: iç kaplamanın değiştiği aralık (0..1 boy oranı): önce "kagit" (ıslak, kararmış sarı duvar kâğıdı), sonra "fayans" (beyaz fayans)
 *     = seviye geçişi; ışık: borunun sonunda camgöbeği ağız (parlak disk) + kamerayla ilerleyen sönük ışık (ıslak yüzeyde parıltı).
 *  boruKam(yol, s, {bak, roll, fov}): eğri üstündeki s (0..1) noktasından ileriye bakan kamera (Kam) — POV için.
 *  Karanlık: zifiri (fener kayıp); yalnız ileriden gelen ışık ve ıslak yüzeyin parıltısı okunur.
 * ===================================================================================== */
import { useMemo } from "react";
import * as THREE from "three";
import type { Kam } from "./Kamera3D";
import { duvarKagidi2 } from "./doku2";
import { fayans, radyal } from "./doku3";

const egri = (yol: number[][]) => new THREE.CatmullRomCurve3(yol.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, "centripetal");

/** kamera: s noktasında, ileri (s + bak) noktasına bakar; roll derece; aşağı bakış payı (pitchEk) */
export const boruKam = (yol: number[][], s: number, o: { bak?: number; roll?: number; fov?: number; yuk?: number; pitchEk?: number } = {}): Kam => {
  const c = egri(yol);
  const ss = Math.max(0, Math.min(0.999, s));
  const p = c.getPointAt(ss), q = c.getPointAt(Math.min(1, ss + (o.bak ?? 0.03)));
  const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z;
  const yaw = (Math.atan2(-dx, -dz) * 180) / Math.PI;
  const pitch = (Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI + (o.pitchEk ?? 0);
  return { x: p.x, y: p.y + (o.yuk ?? 0), z: p.z, yaw, pitch, roll: o.roll ?? 0, fov: o.fov ?? 70 };
};
export const boruNokta = (yol: number[][], s: number): [number, number, number] => {
  const p = egri(yol).getPointAt(Math.max(0, Math.min(1, s)));
  return [p.x, p.y, p.z];
};

const gecisMaske = (u0: number, u1: number) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 4;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 256, 0);
  grd.addColorStop(0, "#000");
  grd.addColorStop(Math.max(0, u0), "#000");
  grd.addColorStop(Math.min(1, u1), "#fff");
  grd.addColorStop(1, "#fff");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 4);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
};

export const Boru3D = ({ yol, r = 0.42, gecis = [0.45, 0.7], t, s = 0, isik = "#62e2ea", guc = 1 }: { yol: number[][]; r?: number; gecis?: [number, number]; t: number; s?: number; isik?: string; guc?: number }) => {
  const anahtar = JSON.stringify(yol);
  const D = useMemo(() => {
    const c = egri(yol);
    const boy = c.getLength();
    const geo = new THREE.TubeGeometry(c, 260, r, 28, false);
    const geo2 = new THREE.TubeGeometry(c, 260, r * 0.992, 28, false);
    const kg = duvarKagidi2();
    kg.repeat.set(boy / 1.06, (2 * Math.PI * r) / 1.06);
    const fy = fayans(8, [228, 236, 236], "#8e9a9a", 51);
    fy.repeat.set(boy / 1.2, (2 * Math.PI * r) / 1.2);
    const son = c.getPointAt(1), onu = c.getPointAt(0.985);
    return {
      boy, geo, geo2, son, yon: new THREE.Vector3().subVectors(son, onu).normalize(),
      kagit: new THREE.MeshStandardMaterial({ map: kg, color: "#7f7350", roughness: 0.18, metalness: 0.1, side: THREE.BackSide }),
      fay: new THREE.MeshStandardMaterial({ map: fy, alphaMap: gecisMaske(gecis[0], gecis[1]), transparent: true, roughness: 0.12, metalness: 0.05, side: THREE.BackSide, depthWrite: false }),
      agiz: new THREE.MeshBasicMaterial({ color: new THREE.Color(isik).lerp(new THREE.Color("#ffffff"), 0.45).multiplyScalar(1.7), toneMapped: false, fog: false }),
      hale: new THREE.SpriteMaterial({ map: radyal(), color: isik, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anahtar, r, gecis[0], gecis[1], isik]);
  // alphaMap boru boyunca bir kez (u = boy oranı); kaplamanın kendi tekrarı ayrı
  if (D.fay.alphaMap) D.fay.alphaMap.repeat.set(1, 1);
  const c = useMemo(() => egri(yol), [anahtar]);  // eslint-disable-line react-hooks/exhaustive-deps
  const ileri = c.getPointAt(Math.min(1, s + 2.2 / D.boy));
  const yakin = Math.max(0, 1 - (1 - s) * D.boy / 7);   // ağza yaklaştıkça ışık büyür
  return (
    <>
      <color attach="background" args={["#000000"]} />
      <fogExp2 attach="fog" args={["#020606", 0.16]} />
      <ambientLight color="#4a6a70" intensity={0.05} />
      {/* kamerayla ilerleyen sönük, soğuk ışık (ağızdan sızan ışığın boru içinde yansıması) */}
      <pointLight position={[ileri.x, ileri.y, ileri.z]} color={isik} intensity={(0.35 + 2.2 * yakin) * guc} distance={4.5 + 4 * yakin} decay={1.6} />
      <pointLight position={[D.son.x - D.yon.x * 0.5, D.son.y - D.yon.y * 0.5, D.son.z - D.yon.z * 0.5]} color={isik} intensity={6 * guc} distance={7} decay={1.8} />
      <mesh geometry={D.geo} material={D.kagit} />
      <mesh geometry={D.geo2} material={D.fay} />
      <mesh material={D.agiz} position={[D.son.x, D.son.y, D.son.z]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), D.yon.clone().negate())}><circleGeometry args={[r * 1.02, 32]} /></mesh>
      <sprite material={D.hale} position={[D.son.x - D.yon.x * 0.3, D.son.y - D.yon.y * 0.3, D.son.z - D.yon.z * 0.3]} scale={[r * (5 + 8 * yakin), r * (5 + 8 * yakin), 1]} />
      {/* t: ıslak yüzeyde akan su (kaplamanın kayması) */}
      {(() => { if (D.kagit.map) D.kagit.map.offset.set(-t * 0.05, 0); return null; })()}
    </>
  );
};
