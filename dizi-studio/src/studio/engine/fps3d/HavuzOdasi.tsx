/* =====================================================================================
 * HAVUZ ODASI (backrooms "havuz odaları" atmosferi; özgün kurgu, bilinen görsellerin kemer/sütun/gökyüzü kompozisyonu DEĞİL).
 * B15 aşama 3'te yazıldı; genel ve parametreli (başka bölümde başka ölçüyle kurulabilir).
 *  - Alçak tavan, duvar ve tavan kare beyaz fayans + gri derz (doku3.fayans; fayans ~15 cm).
 *  - Bilek boyu, AYNA gibi durgun su: oda su düzlemine göre aynalanıp bir kez daha çizilir (gerçek yansıma), su yüzeyi yarı saydam
 *    fayans deseni + soğuk renk (dipteki fayanslar görünür), üstünde kayan kostik.
 *  - Işık kaynağı görünmez: her yerden gelen soğuk, düz, gölgesiz ışık (yarıküre + ortam); uzakta açıklıktan daha parlak bir oda.
 *  - Duvar diplerinde kostik (su yansıması) şeridi; paslanmaz süzgeç ızgaraları (zeminde, duvarda havalandırma).
 *  - delik: sol duvarda yüksek ağız (Delik3D, taban ~1 m): başka seviyeden gelen boru.
 *  - catlak: bir fayansta çatlak (t'den sonra görünür), halkalar [[t0,x,z,guc]]: suda genişleyen halka dalgalar (V iz için sık sık),
 *    sicrama [[t0,x,z,guc]]: damla patlaması (balistik).
 *  <HavuzOdasi t W={3.6} L={16} H={2.5} su={0.1} delik={{ z, gen, yuk, taban }} catlak={{ p:[x,y,z], t }} halkalar sicrama />
 *  Oda: x −W/2..W/2, z +0,6..−L; kamera genelde z ≈ 0, x = 0 (simetrik geniş plan).
 *  HAVUZ_KARAKTER_ISIK: bu odadaki 2D karakterler için hazır ışık (soğuk, düz, alttan sudan sekme).
 * ===================================================================================== */
import { useMemo } from "react";
import * as THREE from "three";
import { fayans, kostik, catlak as catlakDoku, radyal } from "./doku3";
import { Delik3D } from "./Delik3D";
import type { KarakterIsik } from "../isik";

const tuval = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};
const dikeyFade = () => {
  const [c, g] = tuval(4, 128);
  const grd = g.createLinearGradient(0, 128, 0, 0);
  grd.addColorStop(0, "#fff");
  grd.addColorStop(0.5, "#777");
  grd.addColorStop(1, "#000");
  g.fillStyle = grd;
  g.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
};
const izgara = () => {
  const [c, g] = tuval(128, 128);
  g.fillStyle = "#7d8486";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#1a1d1e";
  for (let i = 0; i < 9; i++) g.fillRect(10 + i * 12, 10, 6, 108);
  g.strokeStyle = "#b8bec0";
  g.lineWidth = 3;
  g.strokeRect(4, 4, 120, 120);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
};

export const HAVUZ_KARAKTER_ISIK: Omit<KarakterIsik, "anahtar"> & { anahtar: Omit<NonNullable<KarakterIsik["anahtar"]>, "kaynak"> } = {
  anahtar: { renk: "#f2fbff", guc: 0.42, yumusak: 2.4, genis: 1.0, golge: "#7d93a0" },
  dolgu: 0.85,
  sekme: { aci: 90, renk: "#bfeef2", guc: 0.38 },
  kenar: { aci: -100, renk: "#eaffff", guc: 0.18 },
  hacim: 0.15,
  ortam: "#d6eef2",
};

type Kutu = { p: [number, number, number]; s: [number, number, number] };

export type HavuzProps = {
  t: number; W?: number; L?: number; H?: number; su?: number;
  delik?: { z: number; gen?: number; yuk?: number; taban?: number; guc?: number };
  catlak?: { p: [number, number, number]; t: number; yon?: 1 | -1 };
  halkalar?: number[][];
  sicrama?: number[][];
};

export const HavuzOdasi = ({ t, W = 3.6, L = 16, H = 2.5, su = 0.1, delik, catlak, halkalar = [], sicrama = [] }: HavuzProps) => {
  const M = useMemo(() => {
    const f = fayans(8, [234, 239, 238], "#98a2a2", 41);
    const fz = fayans(8, [214, 232, 234], "#8a9a9c", 43);
    const k = kostik(9);
    const k2 = kostik(13);
    return {
      duvar: new THREE.MeshStandardMaterial({ map: f, roughness: 0.32, metalness: 0, side: THREE.DoubleSide }),
      tavan: new THREE.MeshStandardMaterial({ map: f, color: "#e9eeee", roughness: 0.5, side: THREE.DoubleSide }),
      suYuz: new THREE.MeshBasicMaterial({ map: fz, color: "#c6e9ec", transparent: true, opacity: 0.46, depthWrite: false }),
      dip: new THREE.MeshStandardMaterial({ map: fz, roughness: 0.4, side: THREE.DoubleSide }),
      kostik: k, kostik2: k2,
      kostikSu: new THREE.MeshBasicMaterial({ map: k, color: "#bff6ff", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }),
      kostikDuvar: new THREE.MeshBasicMaterial({ map: k2, alphaMap: dikeyFade(), color: "#d8fbff", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      izgara: new THREE.MeshStandardMaterial({ map: izgara(), roughness: 0.35, metalness: 0.7 }),
      uzak: new THREE.MeshBasicMaterial({ color: new THREE.Color("#f4ffff").multiplyScalar(1.15), toneMapped: false }),
      catlak: new THREE.MeshBasicMaterial({ map: catlakDoku(77), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
      halka: new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      damla: new THREE.MeshBasicMaterial({ color: "#f2ffff", transparent: true, opacity: 0.85 }),
      leke: new THREE.MeshBasicMaterial({ map: radyal(), color: "#e8ffff", transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }),
    };
  }, []);
  // kostik akışı (yavaş; iki katman zıt yönde)
  M.kostik.offset.set(t * 0.035, t * 0.021);
  M.kostik2.offset.set(-t * 0.028, t * 0.017);
  M.kostik.repeat.set(W / 1.4, L / 1.4);
  M.kostik2.repeat.set(L / 1.6, 1);
  // kutular: duvarlar (sol duvar delikte bölünür), uzak duvar (geniş açıklıklı), sütunlar, duvar dibi seki
  const kutular: Kutu[] = useMemo(() => {
    const k: Kutu[] = [];
    const yK = 0.14, z0 = 0.6, z1 = -L;
    const dz = delik ? delik.z : null, dg = delik?.gen ?? 0.6;
    const sol = (a: number, b: number) => k.push({ p: [-W / 2 - yK / 2, H / 2, (a + b) / 2], s: [yK, H, Math.abs(a - b)] });
    if (dz !== null) { sol(z0, dz + dg / 2); sol(dz - dg / 2, z1); } else sol(z0, z1);
    k.push({ p: [W / 2 + yK / 2, H / 2, (z0 + z1) / 2], s: [yK, H, z0 - z1] });
    k.push({ p: [0, H / 2, z0 + yK / 2], s: [W + 2 * yK, H, yK] });
    // uzak duvar: ortada 1,4 m açıklık (öteki oda)
    const ac = 1.4;
    k.push({ p: [-(W / 2 + ac / 2) / 2, H / 2, z1 - yK / 2], s: [W / 2 - ac / 2 + yK, H, yK] });
    k.push({ p: [(W / 2 + ac / 2) / 2, H / 2, z1 - yK / 2], s: [W / 2 - ac / 2 + yK, H, yK] });
    k.push({ p: [0, (H + 2.05) / 2, z1 - yK / 2], s: [ac, H - 2.05, yK] });
    // simetrik iki kare sütun (eylemin arkasında)
    for (const x of [-0.95, 0.95]) k.push({ p: [x, H / 2, -11.6], s: [0.42, H, 0.42] });
    // öteki oda: kısa koridor duvarları
    k.push({ p: [-ac / 2 - yK / 2, H / 2, z1 - 3], s: [yK, H, 6] }, { p: [ac / 2 + yK / 2, H / 2, z1 - 3], s: [yK, H, 6] });
    return k;
  }, [W, L, H, delik?.z, delik?.gen]);
  const kutuGeo = useMemo(() => kutular.map(({ p, s }) => {
    const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
    const uv = g.attributes.uv as THREE.BufferAttribute, pos = g.attributes.position as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i));
      const wx = pos.getX(i) + p[0], wy = pos.getY(i) + p[1], wz = pos.getZ(i) + p[2];
      if (ny > 0.5) uv.setXY(i, wx / 1.2, wz / 1.2);
      else uv.setXY(i, (nx > 0.5 ? wz : wx) / 1.2, wy / 1.2);
    }
    uv.needsUpdate = true;
    return g;
  }), [kutular]);
  const tavanGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(W + 0.3, L + 8);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (W + 0.3)) / 1.2, (uv.getY(i) * (L + 8)) / 1.2);
    uv.needsUpdate = true;
    return g;
  }, [W, L]);
  const suGeo = tavanGeo;
  const oda = (ayna: boolean) => (
    <group>
      {kutular.map((k, i) => <mesh key={i} geometry={kutuGeo[i]} material={M.duvar} position={k.p} />)}
      <mesh geometry={tavanGeo} material={M.tavan} rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0.6 - (L + 8) / 2 + 0.15]} />
      {/* duvar havalandırma ızgaraları (tavana yakın) */}
      {[-4, -9].map((z) => [-1, 1].map((sx) => <mesh key={`${z}${sx}`} material={M.izgara} position={[sx * (W / 2 - 0.004), H - 0.32, z]} rotation={[0, -sx * Math.PI / 2, 0]}><planeGeometry args={[0.36, 0.22]} /></mesh>))}
      {/* öteki oda: daha parlak (derinlik) */}
      <mesh material={M.uzak} position={[0, H / 2, -L - 6]}><planeGeometry args={[1.4, H]} /></mesh>
      {!ayna && delik ? <Delik3D w={[-W / 2 - 0.07, delik.z]} yon={[1, 0]} gen={delik.gen ?? 0.6} yuk={delik.yuk ?? 0.6} taban={delik.taban ?? 1.0} derin={2.2} egim={-0.9} kaplama="fayans" guc={delik.guc ?? 0.25} su={0} t={t} tavan={H} /> : null}
    </group>
  );
  const ct = catlak && t >= catlak.t;
  return (
    <>
      <color attach="background" args={["#dfeff0"]} />
      <fogExp2 attach="fog" args={["#e4f3f4", 0.028]} />
      <hemisphereLight args={["#f7feff", "#bfe3e6", 1.55]} />
      <ambientLight color="#eefcff" intensity={0.55} />
      {oda(false)}
      {/* gerçek yansıma: oda su düzlemine göre aynalanır */}
      <group position={[0, 2 * su, 0]} scale={[1, -1, 1]}>{oda(true)}</group>
      {/* havuz dibi (yansımanın altından görünmesin diye koyu değil, açık fayans; su yüzeyiyle karışır) */}
      <mesh geometry={suGeo} material={M.suYuz} rotation={[-Math.PI / 2, 0, 0]} position={[0, su, 0.6 - (L + 8) / 2 + 0.15]} />
      <mesh geometry={suGeo} material={M.kostikSu} rotation={[-Math.PI / 2, 0, 0]} position={[0, su + 0.002, 0.6 - (L + 8) / 2 + 0.15]} />
      {/* duvar diplerinde kostik şeridi (iki yan duvar) */}
      {[-1, 1].map((sx) => <mesh key={sx} material={M.kostikDuvar} position={[sx * (W / 2 - 0.006), su + 0.55, -L / 2 + 0.3]} rotation={[0, -sx * Math.PI / 2, 0]}><planeGeometry args={[L + 0.6, 1.1]} /></mesh>)}
      {/* zeminde paslanmaz süzgeç ızgaraları (suyun altında) */}
      {[-4.2, -13.2].map((z) => <mesh key={z} material={M.izgara} rotation={[-Math.PI / 2, 0, 0]} position={[0, su - 0.006, z]}><planeGeometry args={[0.42, 0.42]} /></mesh>)}
      {ct && catlak ? (
        <mesh material={M.catlak} position={[catlak.p[0] - (catlak.yon ?? 1) * 0.006, catlak.p[1], catlak.p[2]]} rotation={[0, -(catlak.yon ?? 1) * Math.PI / 2, 0]}><planeGeometry args={[0.34, 0.34]} /></mesh>
      ) : null}
      {/* halka dalgalar */}
      {halkalar.map(([t0, x, z, g = 1], i) => {
        const dt = t - t0;
        if (dt < 0 || dt > 2.4) return null;
        const r = 0.05 + dt * 0.55, o = 0.55 * g * (1 - dt / 2.4) ** 1.6;
        return (
          <mesh key={i} position={[x, su + 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r, r + 0.018 + dt * 0.012, 48]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        );
      })}
      {/* damla patlaması */}
      {sicrama.map(([t0, x, z, g = 1], i) => {
        const dt = t - t0;
        if (dt < 0 || dt > 0.9) return null;
        return Array.from({ length: 26 }, (_, j) => {
          const a = j * 2.399 + i, v = (0.8 + ((j * 37) % 10) / 10) * 1.6 * g, vy = (1.4 + ((j * 53) % 10) / 6) * g;
          const y = su + vy * dt - 4.9 * dt * dt;
          if (y < su) return null;
          return <mesh key={`${i}_${j}`} material={M.damla} position={[x + Math.cos(a) * v * dt * 0.5, y, z + Math.sin(a) * v * dt * 0.5]}><sphereGeometry args={[0.012 + (j % 3) * 0.006, 6, 4]} /></mesh>;
        });
      })}
    </>
  );
};
