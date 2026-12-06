/* B14 backrooms: gerçek 3D (three.js), geniş açık plan "Seviye 0" benzeri sarı labirent.
   Kodla üretilmiş dokular, floresan panel ışıkları (yakındakiler gerçek nokta ışığı), sarımsı sis (sonsuzluk hissi). */
import { useMemo } from "react";
import * as THREE from "three";
import { duvarKagidi, hali, tavanKaro, gurultu, tohum } from "./doku";

export const TAVAN = 2.75;
const HUC = 3.6; // panel ızgarası (m)

export type Duvar = [number, number, number, number]; // x1,z1,x2,z2 (eksene paralel)

/** deterministik açık plan: seyrek, düzensiz duvar parçaları ve kalın kolonlar; kamera yolu (x -2..2, z 0..-14) boş kalır */
export const yerlesim = () => {
  const r = tohum(2024);
  const d: Duvar[] = [];
  // giriş duvarı (arkada, kapının olduğu duvar): z = 0
  d.push([-30, -0.09, -0.45, -0.09], [0.45, -0.09, 30, -0.09]);
  for (let gx = -6; gx <= 6; gx++) {
    for (let gz = -9; gz <= -1; gz++) {
      const x = gx * HUC + (r() - 0.5) * 0.6, z = gz * HUC + (r() - 0.5) * 0.6;
      const yol = (Math.abs(x) < 2.6 && z > -15.5) || (x > -1 && x < 6.5 && z > -5.5 && z < 1) || (Math.abs(x) < 4.5 && z > -2);
      const p = r();
      if (yol) continue;
      if (p < 0.22) d.push([x, z, x + HUC * (0.5 + r() * 0.9), z]);
      else if (p < 0.42) d.push([x, z, x, z - HUC * (0.5 + r() * 0.9)]);
      else if (p < 0.5) d.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]); // kolon (kare)
    }
  }
  // yolun sağında, düşen panelin olduğu yan açıklığı çerçeveleyen iki duvar parçası
  d.push([2.6, -5.6, 6.8, -5.6], [6.8, -0.6, 6.8, -5.6]);
  // uzakta yolun sonu: dik bir duvar (ÇIKIŞ levhası burada)
  d.push([-2.4, -19.0, 2.6, -19.0]);
  return d;
};

export const paneller = () => {
  const p: [number, number][] = [];
  for (let gx = -6; gx <= 6; gx++) for (let gz = -10; gz <= -1; gz++) p.push([gx * HUC + HUC / 2 - 1.8 + 0.3, gz * HUC + 1.0]);
  return p;
};

const malzemeler = () => {
  const dk = duvarKagidi();
  const pur = gurultu(4, 9);
  return {
    duvar: new THREE.MeshStandardMaterial({ map: dk, roughness: 0.92, roughnessMap: pur, metalness: 0 }),
    hali: new THREE.MeshStandardMaterial({ map: hali(18), roughness: 1, metalness: 0, bumpMap: gurultu(60, 3), bumpScale: 0.6 }),
    tavan: new THREE.MeshStandardMaterial({ map: tavanKaro(100), roughness: 0.95, metalness: 0 }),
    panelSonuk: new THREE.MeshStandardMaterial({ color: "#6f6c5e", roughness: 0.6 }),
    cerceve: new THREE.MeshStandardMaterial({ color: "#8d8a78", roughness: 0.5, metalness: 0.4 }),
  };
};

/** tek duvar parçası: kutu; doku tekrarını boyuna göre ayarlar */
const DuvarM = ({ w, m }: { w: Duvar; m: THREE.Material }) => {
  const [x1, z1, x2, z2] = w;
  const L = Math.max(Math.abs(x2 - x1), Math.abs(z2 - z1));
  const kolon = Math.abs(x2 - x1) > 0.01 && Math.abs(z2 - z1) > 0.01;
  const yatay = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
  const kal = 0.16;
  const sx = kolon ? Math.abs(x2 - x1) : yatay ? L : kal;
  const sz = kolon ? Math.abs(z2 - z1) : yatay ? kal : L;
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(sx, TAVAN, sz);
    // UV: dünya ölçüsünde (1 doku = 1,2 m genişlik)
    const uv = g.attributes.uv as THREE.BufferAttribute, pos = g.attributes.position as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i));
      if (ny > 0.5) continue;
      const u = nx > 0.5 ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, (u + (yatay ? x1 : z1)) / 1.2, (pos.getY(i) + TAVAN / 2) / TAVAN);
    }
    uv.needsUpdate = true;
    return g;
  }, [sx, sz, yatay, x1, z1]);
  return <mesh geometry={geo} material={m} position={[(x1 + x2) / 2, TAVAN / 2, (z1 + z2) / 2]} />;
};

export type BRProps = {
  kam: { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; fov: number };
  t: number;
  /** her panelin parlaklığı (0..1); verilmezse hepsi 1 */
  lamba?: (i: number, x: number, z: number) => number;
  figur?: { x: number; z: number; yaw: number; op: number } | null;
  dusen?: { t: number } | null; // sağdaki düşen tavan paneli (sn, düşüş başlangıcı)
};

export const Backrooms3D = ({ kam, t, lamba, figur, dusen }: BRProps) => {
  const M = useMemo(malzemeler, []);
  const D = useMemo(yerlesim, []);
  const P = useMemo(paneller, []);
  // yakındaki en fazla 9 panel gerçek ışık verir (yazılım GL'de hız için); diğerleri yalnız görünür parlak yüzey
  const yakin = useMemo(() => P.map((p, i) => ({ i, p, d: Math.hypot(p[0] - kam.x, p[1] - kam.z) })).sort((a, b) => a.d - b.d).slice(0, 9), [P, kam.x, kam.z]);
  const parl = (i: number) => (lamba ? lamba(i, P[i][0], P[i][1]) : 1);
  return (
    <>
      <color attach="background" args={["#2a2410"]} />
      <fog attach="fog" args={["#5d5328", 4, 34]} />
      <hemisphereLight args={["#fff3c4", "#5c5226", 0.34 + 0.3 * (P.reduce((s, _, i) => s + (Math.hypot(P[i][0] - kam.x, P[i][1] - kam.z) < 9 ? parl(i) : 0), 0) / 9)]} />
      {yakin.map(({ i, p }) => (
        <pointLight key={i} position={[p[0], TAVAN - 0.12, p[1]]} intensity={parl(i) * 7.5} distance={11} decay={1.6} color="#fff1c8" />
      ))}
      {/* zemin, tavan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -22.6]} material={M.hali}><planeGeometry args={[60, 45]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, TAVAN, -22.6]} material={M.tavan}><planeGeometry args={[60, 45]} /></mesh>
      {/* floresan paneller */}
      {P.map((p, i) => {
        const b = parl(i);
        const dus = dusen && Math.abs(p[0] - 3.9) < 0.1 && Math.abs(p[1] + 2.6) < 0.1 ? Math.min(1, Math.max(0, (t - dusen.t) / 0.35)) : 0;
        return (
          <group key={i} position={[p[0], TAVAN - 0.005, p[1]]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={M.cerceve}><planeGeometry args={[0.66, 1.26]} /></mesh>
            {dus > 0 ? null : b > 0.05 ? (
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.004, 0]}>
                <planeGeometry args={[0.6, 1.2]} />
                <meshBasicMaterial color={[1.7 * b, 1.62 * b, 1.3 * b]} toneMapped={false} />
              </mesh>
            ) : (
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.004, 0]} material={M.panelSonuk}><planeGeometry args={[0.6, 1.2]} /></mesh>
            )}
          </group>
        );
      })}
      {D.map((w, i) => <DuvarM key={i} w={w} m={M.duvar} />)}
      {/* giriş kapısının üstü (lento): kapı 2,06 m, tavan 2,75 m; boşluktan koridor görünmesin */}
      <mesh material={M.duvar} position={[0, (2.06 + TAVAN) / 2, -0.09]}><boxGeometry args={[0.92, TAVAN - 2.06, 0.16]} /></mesh>
      {figur && figur.op > 0 ? <Figur {...figur} /> : null}
      {dusen ? <DusenPanel t={t} t0={dusen.t} m={M} /> : null}
    </>
  );
};

/** sırtı dönük figür: insan gibi ama oranlar yanlış (uzun kollar dizi geçer, dar omuz, uzun boyun, küçük baş), kıpırtısız */
const Figur = ({ x, z, yaw, op }: { x: number; z: number; yaw: number; op: number }) => {
  const m = useMemo(() => ({
    yelek: new THREE.MeshStandardMaterial({ color: "#2f3a44", roughness: 0.95, transparent: true }),
    gomlek: new THREE.MeshStandardMaterial({ color: "#b9b6a8", roughness: 0.9, transparent: true }),
    pantol: new THREE.MeshStandardMaterial({ color: "#26262a", roughness: 0.95, transparent: true }),
    ten: new THREE.MeshStandardMaterial({ color: "#a89382", roughness: 0.8, transparent: true }),
    sac: new THREE.MeshStandardMaterial({ color: "#1c1814", roughness: 0.55, transparent: true }),
  }), []);
  for (const k of Object.values(m)) k.opacity = op;
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      {/* bacaklar */}
      <mesh material={m.pantol} position={[-0.09, 0.47, 0]}><capsuleGeometry args={[0.075, 0.82, 6, 12]} /></mesh>
      <mesh material={m.pantol} position={[0.09, 0.47, 0]}><capsuleGeometry args={[0.075, 0.82, 6, 12]} /></mesh>
      {/* gövde: dar omuz, uzun */}
      <mesh material={m.gomlek} position={[0, 1.27, 0]} scale={[1, 1, 0.62]}><capsuleGeometry args={[0.15, 0.62, 6, 16]} /></mesh>
      <mesh material={m.yelek} position={[0, 1.27, -0.005]} scale={[1.06, 0.92, 0.68]}><capsuleGeometry args={[0.15, 0.6, 6, 16]} /></mesh>
      {/* kollar: dizlerin altına kadar */}
      <mesh material={m.gomlek} position={[-0.215, 0.98, 0]} rotation={[0, 0, 0.03]}><capsuleGeometry args={[0.045, 0.92, 6, 10]} /></mesh>
      <mesh material={m.gomlek} position={[0.215, 0.98, 0]} rotation={[0, 0, -0.03]}><capsuleGeometry args={[0.045, 0.92, 6, 10]} /></mesh>
      <mesh material={m.ten} position={[-0.225, 0.42, 0]} scale={[0.8, 1.5, 0.6]}><sphereGeometry args={[0.05, 12, 10]} /></mesh>
      <mesh material={m.ten} position={[0.225, 0.42, 0]} scale={[0.8, 1.5, 0.6]}><sphereGeometry args={[0.05, 12, 10]} /></mesh>
      {/* uzun boyun, küçük baş, tek parça saç */}
      <mesh material={m.ten} position={[0, 1.78, 0]}><cylinderGeometry args={[0.045, 0.05, 0.26, 12]} /></mesh>
      <mesh material={m.ten} position={[0, 1.99, 0]} scale={[0.9, 1.08, 0.95]}><sphereGeometry args={[0.095, 20, 16]} /></mesh>
      <mesh material={m.sac} position={[0, 2.015, 0.01]} scale={[0.95, 1.05, 1]}><sphereGeometry args={[0.1, 20, 16, 0, Math.PI * 2, 0, 1.9]} /></mesh>
    </group>
  );
};

/** sağdaki açıklıkta tavandan düşen panel: tavan karosu yere çarpar, floresan armatür bir telde sarkıp sallanır */
const DusenPanel = ({ t, t0, m }: { t: number; t0: number; m: ReturnType<typeof malzemeler> }) => {
  const u = Math.max(0, t - t0);
  const dus = Math.min(1, (u / 0.42) ** 2);
  const yer = TAVAN - 0.02 - dus * (TAVAN - 0.03);
  const don = dus * 1.45 + (u > 0.42 ? Math.sin((u - 0.42) * 30) * Math.exp(-(u - 0.42) * 9) * 0.08 : 0);
  const sal = u > 0.25 ? Math.sin((u - 0.25) * 3.1) * 0.55 * Math.exp(-(u - 0.25) * 0.35) : 0;
  return (
    <group position={[3.9, 0, -2.6]}>
      <mesh position={[0.2, yer, 0.15]} rotation={[Math.PI / 2 - don, 0.3 * dus, 0.2 * dus]} material={m.tavan}><boxGeometry args={[0.6, 0.6, 0.015]} /></mesh>
      <group position={[-0.3, TAVAN, 0]} rotation={[sal, 0, sal * 0.3]}>
        <mesh position={[0, -0.35, 0]}><cylinderGeometry args={[0.004, 0.004, 0.7, 4]} /><meshStandardMaterial color="#222" /></mesh>
        <mesh position={[0, -0.72, 0]} rotation={[0.2, 0, 0]} material={m.cerceve}><boxGeometry args={[0.62, 0.05, 1.22]} /></mesh>
      </group>
    </group>
  );
};

