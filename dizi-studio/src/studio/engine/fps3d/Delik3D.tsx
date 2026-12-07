/* =====================================================================================
 * DELİK3D: duvarda gövdenin sığacağı kare ağız + arkasında aşağı inen ıslak tünel (B15 aşama 3'te yazıldı; genel).
 *  <Delik3D w={[x,z]} yon={[nx,nz]} gen yuk taban derin egim isik guc su t kaplama />
 *   w: duvar ekseni üstünde ağzın ortası (duvar kalınlığının ortası), yon: ağzın baktığı oda yönü (birim, eksene paralel),
 *   gen/yuk: ağız (m), taban: ağzın alt kenarı (0 = halı hizası; havuz odasında 1,0), derin: tünel boyu, egim: o boyda iniş,
 *   isik/guc: tünelin derininden sızan ışık (camgöbeği), su 0..1: ağızdan odaya sızan su izi (kayan parıltı), t: sahne zamanı,
 *   kaplama: "kagit" (backrooms duvar kâğıdı) | "fayans" (havuz) | "yok" (ağzın üstü/altı dolgusu çizilmez).
 *  DUVAR AYRI: ağzın olduğu duvar parçası yerleşimde ağız genişliğinde bölünmüş olmalı (BackroomsGercek alan.ek); bu bileşen
 *  boşluğun üstünü (ve taban > 0 ise altını) dolgu kutusuyla kapatır, içini tünel olarak kurar.
 *  Işık sızıntısı halıya/duvara ADDITIVE leke olarak da düşer: ölü armatür bölgesinin karartma yaması bu bileşenin malzemelerine
 *  uygulanmaz (karanlıkta yalnız delik parlar).
 * ===================================================================================== */
import { useMemo } from "react";
import * as THREE from "three";
import { duvarKagidi2 } from "./doku2";
import { fayans, radyal } from "./doku3";

const tuval = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

/** tünel içi ışıma rampası: ağızda 0, derinde 1 (u ekseni) */
const rampa = () => {
  const [c, g] = tuval(256, 4);
  const grd = g.createLinearGradient(0, 0, 256, 0);
  grd.addColorStop(0, "#000");
  grd.addColorStop(0.45, "#0b1314");
  grd.addColorStop(0.8, "#4d7f86");
  grd.addColorStop(1, "#ffffff");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 4);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
};
/** sızan su: uzunlamasına parıltı çizgileri (kaydırılarak akar) */
const akinti = () => {
  const [c, g] = tuval(128, 256);
  g.fillStyle = "#000";
  g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 26; i++) {
    const x = (i * 37) % 128, y = (i * 91) % 256, L = 20 + ((i * 13) % 50);
    g.strokeStyle = `rgba(255,255,255,${0.25 + ((i * 7) % 10) / 20})`;
    g.lineWidth = 1 + (i % 3);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 4, y + L / 2, x + ((i % 5) - 2) * 3, y + L);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
};

export type Delik3DProps = {
  w: [number, number]; yon: [number, number]; gen?: number; yuk?: number; taban?: number; derin?: number; egim?: number;
  isik?: string; guc?: number; su?: number; t: number; kaplama?: "kagit" | "fayans" | "yok"; kal?: number; tavan?: number;
};

export const Delik3D = ({ w, yon, gen = 0.6, yuk = 0.6, taban = 0, derin = 2.6, egim = 0.55, isik = "#62e2ea", guc = 1, su = 1, t, kaplama = "kagit", kal = 0.14, tavan = 2.6 }: Delik3DProps) => {
  const M = useMemo(() => {
    const ramp = rampa();
    const kap = kaplama === "fayans" ? fayans(8, [236, 240, 238], "#9aa3a3", 41) : kaplama === "kagit" ? duvarKagidi2() : null;
    if (kap) kap.repeat.set(kaplama === "fayans" ? 0.6 / 1.2 : 0.6 / 1.06, kaplama === "fayans" ? 1 : 1);
    const ic = new THREE.MeshStandardMaterial({ color: "#34403f", roughness: 0.22, metalness: 0.15, emissive: new THREE.Color(isik), emissiveMap: ramp, emissiveIntensity: 0.9, side: THREE.DoubleSide });
    const zemin = new THREE.MeshStandardMaterial({ color: "#26302f", roughness: 0.06, metalness: 0.25, emissive: new THREE.Color(isik), emissiveMap: ramp, emissiveIntensity: 1.1, side: THREE.DoubleSide });
    const ak = akinti();
    return {
      ic, zemin, ramp,
      dolgu: kap ? new THREE.MeshStandardMaterial({ map: kap, roughness: kaplama === "fayans" ? 0.3 : 0.88 }) : null,
      son: new THREE.MeshBasicMaterial({ color: new THREE.Color(isik).multiplyScalar(1.6), toneMapped: false, fog: false, side: THREE.DoubleSide }),
      leke: new THREE.MeshBasicMaterial({ map: radyal(), color: isik, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      islak: new THREE.MeshBasicMaterial({ map: radyal(0.2), color: "#000000", transparent: true, opacity: 0.45, depthWrite: false, fog: false }),
      ak, akMat: new THREE.MeshBasicMaterial({ map: ak, alphaMap: radyal(0.1), color: isik, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    };
  }, [isik, kaplama]);
  const g = Math.max(0, guc);
  M.ic.emissiveIntensity = 0.9 * g;
  M.zemin.emissiveIntensity = 1.1 * g;
  (M.leke as THREE.MeshBasicMaterial).opacity = 0.38 * g;
  M.akMat.opacity = 0.5 * su * g;
  M.ak.offset.set(0, -t * 0.9);
  const rotY = Math.atan2(yon[0], yon[1]);
  const fy = kal / 2;               // oda yüzü (yerel +z)
  const ust = taban + yuk;
  const a = Math.atan2(egim, derin), L = Math.hypot(derin, egim);
  return (
    <group position={[w[0], 0, w[1]]} rotation={[0, rotY, 0]}>
      {/* dolgu: ağzın üstü (ve altı) */}
      {M.dolgu && tavan - ust > 0.01 ? <mesh material={M.dolgu} position={[0, (ust + tavan) / 2, 0]}><boxGeometry args={[gen + 0.002, tavan - ust, kal + 0.004]} /></mesh> : null}
      {M.dolgu && taban > 0.01 ? <mesh material={M.dolgu} position={[0, taban / 2, 0]}><boxGeometry args={[gen + 0.002, taban, kal + 0.004]} /></mesh> : null}
      {/* tünel: ağızdan içeri, aşağı eğimli (yerel −z); dört iç yüz + derinde ışık */}
      <group position={[0, taban, fy]} rotation={[-a, 0, 0]}>
        <group position={[0, 0, -L / 2]}>
          <mesh material={M.zemin} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.001, 0]}><planeGeometry args={[L, gen]} /></mesh>
          <mesh material={M.ic} rotation={[Math.PI / 2, 0, -Math.PI / 2]} position={[0, yuk, 0]}><planeGeometry args={[L, gen]} /></mesh>
          <mesh material={M.ic} rotation={[0, Math.PI / 2, 0]} position={[-gen / 2, yuk / 2, 0]}><planeGeometry args={[L, yuk]} /></mesh>
          <mesh material={M.ic} rotation={[0, Math.PI / 2, 0]} position={[gen / 2, yuk / 2, 0]}><planeGeometry args={[L, yuk]} /></mesh>
        </group>
        <mesh material={M.son} position={[0, yuk / 2, -L + 0.01]}><planeGeometry args={[gen, yuk]} /></mesh>
      </group>
      {g > 0.01 ? <pointLight position={[0, taban + yuk * 0.4, fy - 0.35]} color={isik} intensity={1.4 * g} distance={3.2} decay={2} /> : null}
      {/* ışık sızıntısı: önündeki zemine ve ağzın çevresine (additive; karartma yamasından bağımsız) */}
      <mesh material={M.leke} rotation={[-Math.PI / 2, 0, 0]} position={[0, taban + 0.006, fy + 0.75]}><planeGeometry args={[gen * 2.8, 1.7]} /></mesh>
      <mesh material={M.leke} position={[0, taban + yuk * 0.5, fy + 0.004]} scale={[1, 1, 1]}><planeGeometry args={[gen * 2.2, yuk * 2.0]} /></mesh>
      {/* sızan su: ıslak, koyulaşmış halı + akan parıltı */}
      {su > 0.01 ? (
        <group>
          <mesh material={M.islak} rotation={[-Math.PI / 2, 0, 0]} position={[0, taban + 0.004, fy + 0.6]}><planeGeometry args={[gen * 1.9, 1.5]} /></mesh>
          <mesh material={M.akMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, taban + 0.008, fy + 0.5]}><planeGeometry args={[gen * 0.9, 1.1]} /></mesh>
        </group>
      ) : null}
    </group>
  );
};
