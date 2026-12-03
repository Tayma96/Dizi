/* B14 (724-15) gerçek 3D dünya: dükkân → depo koridoru → miting odası → backrooms. three.js (Remotion ThreeCanvas).
   Koordinatlar b15.py / fps15.tsx planıyla AYNI (eski: x sağ, y yukarı, z ileri; metre). three'ye çeviri: (x, y, -z).
   Işık: el feneri = gölgeli spot (halka desenli ışık maskesi), sahne lambası = gölgeli spot (liderin dev gölgesi),
   dükkân floresanı, backrooms panelleri (Backrooms3D). Cüceler: parlak porselen bahçe cücesi modelleri. */
import { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Backrooms3D } from "./Backrooms3D";
import { beton, gurultu, tohum } from "./doku";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
export type V3 = [number, number, number];
const P = (x: number, y: number, z: number): V3 => [x, y, -z];
const D2R = Math.PI / 180;
const ss = (a: number, b: number, t: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / Math.max(1e-6, b - a)));
  return u * u * (3 - 2 * u);
};
export const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = ss(a[0], b[0], t);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};
const kfL = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
/** eski yön (derece; 0 = +z eski, 90 = +x) -> three rotation.y (model önü three +z) */
const yonRy = (phi: number) => Math.PI - phi * D2R;

/* ------------------------------------------------------------------ dokular */
const yaziDoku = (satirlar: { m: string; boy: number; renk: string; kalin?: boolean }[], w: number, h: number, zemin: string, cerceve?: string) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = zemin;
  g.fillRect(0, 0, w, h);
  if (cerceve) {
    g.strokeStyle = cerceve;
    g.lineWidth = Math.max(4, w * 0.02);
    g.strokeRect(g.lineWidth, g.lineWidth, w - 2 * g.lineWidth, h - 2 * g.lineWidth);
  }
  let y = 0;
  const top = satirlar.reduce((s, r) => s + r.boy * 1.25, 0);
  y = (h - top) / 2;
  for (const r of satirlar) {
    g.fillStyle = r.renk;
    g.font = `${r.kalin ? "800" : "600"} ${r.boy}px "Arial Black", Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "top";
    g.fillText(r.m, w / 2, y);
    y += r.boy * 1.25;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** briket duvar: alt yarı koyu yeşil-gri boya, üst kirli beyaz; derzler */
const briket = (tekrarX: number) => {
  const W = 512, H = 512, r = tohum(55);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b9b5a8";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#4f5a52";
  g.fillRect(0, H * 0.58, W, H * 0.42);
  g.fillStyle = "#2f3630";
  g.fillRect(0, H * 0.58 - 6, W, 6);
  g.strokeStyle = "rgba(40,40,35,0.35)";
  g.lineWidth = 3;
  for (let row = 0, y = 0; y < H; row++, y += 64) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    for (let x = (row % 2) * 64; x < W; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  }
  for (let i = 0; i < 26000; i++) {
    g.globalAlpha = 0.12 * r();
    g.fillStyle = r() < 0.5 ? "#222" : "#fff";
    g.fillRect(r() * W, r() * H, 2, 2);
  }
  for (let i = 0; i < 6; i++) {
    const x = r() * W;
    const gr = g.createLinearGradient(0, H * 0.3, 0, H);
    gr.addColorStop(0, "rgba(60,50,30,0)");
    gr.addColorStop(1, "rgba(60,50,30,0.35)");
    g.globalAlpha = 1;
    g.fillStyle = gr;
    g.fillRect(x, H * 0.3, 10 + r() * 30, H * 0.7);
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(tekrarX, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const karton = () => {
  const W = 256, r = tohum(77);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = W;
  const g = c.getContext("2d")!;
  g.fillStyle = "#a07a4a";
  g.fillRect(0, 0, W, W);
  for (let i = 0; i < 9000; i++) {
    g.globalAlpha = 0.15 * r();
    g.fillStyle = r() < 0.5 ? "#5a3e20" : "#d4aa70";
    g.fillRect(r() * W, r() * W, 2, 2);
  }
  g.globalAlpha = 1;
  g.fillStyle = "rgba(220,200,150,0.6)";
  g.fillRect(0, W * 0.46, W, W * 0.08);
  g.fillStyle = "rgba(40,30,20,0.7)";
  g.font = "700 26px Arial";
  g.fillText("7/24", 18, 60);
  g.fillText("↑↑", W - 60, 60);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** el feneri ışık maskesi: sıcak çekirdek + belirgin halka + soluk yayılım (gerçek LED fener deseni) */
const fenerMaske = () => {
  const W = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = W;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
  // gerçek el feneri: küçük sıcak merkez + hafif halka + GENİŞ dış hale (spill); hale etrafı gerçekten aydınlatır
  gr.addColorStop(0, "#ffffff");
  gr.addColorStop(0.09, "#fffaf0");
  gr.addColorStop(0.16, "#e2dacb");
  gr.addColorStop(0.2, "#c4bcae");
  gr.addColorStop(0.23, "#d6cebf");
  gr.addColorStop(0.3, "#aaa396");
  gr.addColorStop(0.5, "#8e887d");
  gr.addColorStop(0.72, "#6a655d");
  gr.addColorStop(0.9, "#3c3935");
  gr.addColorStop(1, "#000000");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, W);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/* ------------------------------------------------------------------ malzemeler */
const useMal = () =>
  useMemo(() => {
    const pur = gurultu(6, 21);
    const porselen = (renk: string) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, metalness: 0 });
    return {
      zemin: new THREE.MeshStandardMaterial({ map: beton(10, "#6d6a64", 71), roughness: 0.85, roughnessMap: pur }),
      odaZemin: new THREE.MeshStandardMaterial({ map: beton(14, "#5d5a54", 72), roughness: 0.9 }),
      tavan: new THREE.MeshStandardMaterial({ map: beton(8, "#8a877f", 73), roughness: 0.95 }),
      briketK: new THREE.MeshStandardMaterial({ map: briket(12), roughness: 0.9 }),
      briketO: new THREE.MeshStandardMaterial({ map: briket(6), roughness: 0.92 }),
      odaDuvar: new THREE.MeshStandardMaterial({ map: beton(4, "#77736b", 74), roughness: 0.95 }),
      kapiMetal: new THREE.MeshStandardMaterial({ color: "#5d666c", roughness: 0.55, metalness: 0.45 }),
      kapiAhsap: new THREE.MeshStandardMaterial({ color: "#6c4a2c", roughness: 0.75 }),
      kasa: new THREE.MeshStandardMaterial({ color: "#3f464b", roughness: 0.6, metalness: 0.4 }),
      pirinc: new THREE.MeshStandardMaterial({ color: "#a8843c", roughness: 0.3, metalness: 0.85 }),
      boru: new THREE.MeshStandardMaterial({ color: "#5b5e5a", roughness: 0.5, metalness: 0.6 }),
      karton: new THREE.MeshStandardMaterial({ map: karton(), roughness: 0.9 }),
      sandik: new THREE.MeshStandardMaterial({ color: "#7a5a36", roughness: 0.8 }),
      dukZemin: new THREE.MeshStandardMaterial({ color: "#d8d6cf", roughness: 0.35 }),
      dukDuvar: new THREE.MeshStandardMaterial({ color: "#e8e6e0", roughness: 0.8 }),
      kirmiziT: new THREE.MeshStandardMaterial({ color: "#b3201a", roughness: 0.35, metalness: 0.2 }),
      siyah: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.6 }),
      ten: porselen("#e9b99a"),
      sakal: porselen("#f2efe8"),
      sapka: porselen("#c4261c"),
      kemer: porselen("#1d1a18"),
      toka: new THREE.MeshPhysicalMaterial({ color: "#d8b24a", roughness: 0.25, metalness: 0.9, clearcoat: 1 }),
      ceket: ["#2f5a9a", "#2f7a46", "#7a4a2a", "#2d7d84", "#5c3c84", "#8a3a2a"].map(porselen),
      haki: porselen("#8a7c52"),
      sacS: porselen("#141210"),
      bot: porselen("#3a2a1c"),
      gozK: new THREE.MeshPhysicalMaterial({ color: "#120c0a", roughness: 0.1, clearcoat: 1 }),
      etiket: new THREE.MeshStandardMaterial({ color: "#f4e45a", roughness: 0.6 }),
    };
  }, []);
type Mal = ReturnType<typeof useMal>;

/* ------------------------------------------------------------------ porselen bahçe cücesi (boy ~0,56 m) */
const Cuce3D = ({ M, renk, basDon = 0, kolR = 8, kolL = 8, egik = 0, adim = 0, t = 0, ofs = 0, goz = 0, gozRenk = "#ff2414", yesil = 0, etiket, dip = 0, s = 1 }:
  { M: Mal; renk: number; basDon?: number; kolR?: number; kolL?: number; egik?: number; adim?: number; t?: number; ofs?: number; goz?: number; gozRenk?: string; yesil?: number; etiket?: string | null; dip?: number; s?: number }) => {
  const ph = adim ? Math.sin(t * 2 * Math.PI * 2.6 + ofs) : 0;
  const bob = adim ? Math.abs(ph) * 0.018 * adim : 0;
  const sal = adim ? ph * 0.12 * adim : 0;
  const nef = 0.004 * Math.sin(t * 2.1 + ofs * 3);
  const c = M.ceket[renk % M.ceket.length];
  const kol = (yan: number, a: number) => (
    <group position={[yan * 0.105, 0.255, 0]} rotation={[-a * D2R, 0, yan * 0.12]}>
      <mesh material={c} position={[0, -0.06, 0]} castShadow><capsuleGeometry args={[0.03, 0.08, 6, 10]} /></mesh>
      <mesh material={M.ten} position={[0, -0.125, 0.004]} castShadow><sphereGeometry args={[0.03, 14, 10]} /></mesh>
    </group>
  );
  const gozM = goz > 0.01 ? new THREE.MeshBasicMaterial({ color: new THREE.Color(gozRenk).multiplyScalar(1 + 5 * goz), toneMapped: false }) : yesil > 0.01 ? new THREE.MeshBasicMaterial({ color: new THREE.Color("#c8ffb0").multiplyScalar(0.4 + 2.5 * yesil), toneMapped: false }) : M.gozK;
  return (
    <group scale={s} position={[0, bob + dip, 0]} rotation={[egik * D2R, 0, sal]}>
      {/* botlar */}
      <mesh material={M.bot} position={[-0.045, 0.022, 0.02]} scale={[1, 0.7, 1.5]} castShadow><sphereGeometry args={[0.035, 12, 8]} /></mesh>
      <mesh material={M.bot} position={[0.045, 0.022, 0.02]} scale={[1, 0.7, 1.5]} castShadow><sphereGeometry args={[0.035, 12, 8]} /></mesh>
      {/* gövde (ceket) */}
      <mesh material={c} position={[0, 0.16 + nef, 0]} castShadow receiveShadow><cylinderGeometry args={[0.085, 0.112, 0.24, 24]} /></mesh>
      <mesh material={M.kemer} position={[0, 0.135, 0]}><cylinderGeometry args={[0.104, 0.106, 0.026, 24]} /></mesh>
      <mesh material={M.toka} position={[0, 0.135, 0.105]}><boxGeometry args={[0.032, 0.026, 0.01]} /></mesh>
      {kol(1, kolR)}
      {kol(-1, kolL)}
      {/* baş: döndürülebilir (kafa, sakal, burun, gözler, şapka) */}
      <group position={[0, 0.3 + nef, 0]} rotation={[0, basDon, 0]}>
        <mesh material={M.ten} position={[0, 0.045, 0]} castShadow><sphereGeometry args={[0.07, 24, 18]} /></mesh>
        <mesh material={M.sakal} position={[0, -0.005, 0.045]} rotation={[0.35, 0, 0]} scale={[1, 1.25, 0.7]} castShadow><coneGeometry args={[0.068, 0.15, 20, 1, false]} /></mesh>
        <mesh material={M.sakal} position={[0, 0.03, 0.058]} scale={[1.6, 0.5, 0.8]}><sphereGeometry args={[0.03, 14, 10]} /></mesh>
        <mesh material={M.ten} position={[0, 0.05, 0.072]}><sphereGeometry args={[0.022, 14, 10]} /></mesh>
        <mesh material={gozM} position={[-0.027, 0.072, 0.06]}><sphereGeometry args={[goz > 0.01 ? 0.011 : 0.009, 10, 8]} /></mesh>
        <mesh material={gozM} position={[0.027, 0.072, 0.06]}><sphereGeometry args={[goz > 0.01 ? 0.011 : 0.009, 10, 8]} /></mesh>
        <mesh material={M.sapka} position={[0, 0.17, -0.012]} rotation={[-0.12, 0, 0.05]} castShadow><coneGeometry args={[0.078, 0.24, 24]} /></mesh>
        <mesh material={M.sapka} position={[0, 0.07, -0.004]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.079, 20, 10]} /></mesh>
        {etiket ? <Etiket m={etiket} /> : null}
      </group>
    </group>
  );
};

const etiketCache: Record<string, THREE.Texture> = {};
const Etiket = ({ m }: { m: string }) => {
  if (!etiketCache[m]) etiketCache[m] = yaziDoku([{ m, boy: 60, renk: "#1a1a1a", kalin: true }], 256, 128, "#f6e85c");
  return (
    <mesh position={[0.035, 0.15, 0.045]} rotation={[0.25, 0.35, -0.12]}>
      <planeGeometry args={[0.075, 0.038]} />
      <meshStandardMaterial map={etiketCache[m]} roughness={0.6} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** lider: haki ceketli, sakalsız; diş fırçası bıyık, yana yatık siyah perçem; sağ kol (kolR derece: 0 aşağı, 90 ileri, 180 yukarı) */
const Lider3D = ({ M, kolR, kolL, duz, agiz, egil, goz, t }: { M: Mal; kolR: number; kolL: number; duz: number; agiz: number; egil: number; goz: number; t: number }) => {
  const nef = 0.004 * Math.sin(t * 2.4);
  const gozM = goz > 0.01 ? new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff2414").multiplyScalar(1 + 5 * goz), toneMapped: false }) : M.gozK;
  return (
    <group scale={1.08} rotation={[egil * D2R, 0, 0]}>
      <mesh material={M.bot} position={[-0.045, 0.022, 0.02]} scale={[1, 0.7, 1.5]} castShadow><sphereGeometry args={[0.035, 12, 8]} /></mesh>
      <mesh material={M.bot} position={[0.045, 0.022, 0.02]} scale={[1, 0.7, 1.5]} castShadow><sphereGeometry args={[0.035, 12, 8]} /></mesh>
      <mesh material={M.haki} position={[0, 0.16 + nef, 0]} castShadow><cylinderGeometry args={[0.085, 0.112, 0.24, 24]} /></mesh>
      <mesh material={M.kemer} position={[0, 0.135, 0]}><cylinderGeometry args={[0.104, 0.106, 0.026, 24]} /></mesh>
      <mesh material={M.toka} position={[0, 0.135, 0.105]}><boxGeometry args={[0.03, 0.026, 0.01]} /></mesh>
      {/* yaka + düğmeler */}
      <mesh material={M.haki} position={[0, 0.27, 0.03]} rotation={[0.4, 0, 0]}><boxGeometry args={[0.11, 0.03, 0.05]} /></mesh>
      {[0.24, 0.2, 0.165].map((y, i) => <mesh key={i} material={M.toka} position={[0, y, 0.098 - (0.24 - y) * 0.1]}><sphereGeometry args={[0.007, 8, 6]} /></mesh>)}
      {/* sağ kol (selam, yumruk, işaret) */}
      <group position={[-0.105, 0.255, 0]} rotation={[-kolR * D2R, 0, -0.1]}>
        <mesh material={M.haki} position={[0, -0.07, 0]} castShadow><capsuleGeometry args={[0.03, 0.1, 6, 10]} /></mesh>
        <mesh material={M.ten} position={[0, -0.14, 0.004]} scale={duz > 0.5 ? [0.75, 1.5, 0.45] : [1, 1, 1]} castShadow><sphereGeometry args={[0.03, 14, 10]} /></mesh>
      </group>
      <group position={[0.105, 0.255, 0]} rotation={[-kolL * D2R, 0, 0.35]}>
        <mesh material={M.haki} position={[0, -0.06, 0]} castShadow><capsuleGeometry args={[0.03, 0.08, 6, 10]} /></mesh>
        <mesh material={M.ten} position={[0, -0.12, 0.004]} castShadow><sphereGeometry args={[0.03, 14, 10]} /></mesh>
      </group>
      <group position={[0, 0.3 + nef, 0]}>
        <mesh material={M.ten} position={[0, 0.045, 0]} castShadow><sphereGeometry args={[0.07, 24, 18]} /></mesh>
        <mesh material={M.ten} position={[0, 0.045, 0.07]}><sphereGeometry args={[0.02, 14, 10]} /></mesh>
        {/* diş fırçası bıyık */}
        <mesh material={M.sacS} position={[0, 0.018, 0.068]}><boxGeometry args={[0.03, 0.016, 0.012]} /></mesh>
        {/* ağız (konuşurken açılır) */}
        <mesh position={[0, -0.006, 0.064]} scale={[1, 0.15 + agiz * 0.9, 1]}><sphereGeometry args={[0.014, 12, 8]} /><meshStandardMaterial color="#3a0e0c" roughness={0.8} /></mesh>
        <mesh material={gozM} position={[-0.026, 0.068, 0.06]}><sphereGeometry args={[0.009, 10, 8]} /></mesh>
        <mesh material={gozM} position={[0.026, 0.068, 0.06]}><sphereGeometry args={[0.009, 10, 8]} /></mesh>
        {/* kaşlar: çatık */}
        <mesh material={M.sacS} position={[-0.026, 0.086, 0.061]} rotation={[0, 0, -0.35]}><boxGeometry args={[0.024, 0.005, 0.006]} /></mesh>
        <mesh material={M.sacS} position={[0.026, 0.086, 0.061]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.024, 0.005, 0.006]} /></mesh>
        {/* yana yatık perçem: başın üstü siyah + alnın önüne düşen kama */}
        <mesh material={M.sacS} position={[0, 0.07, -0.004]} scale={[1.04, 0.62, 1.04]}><sphereGeometry args={[0.072, 22, 12, 0, Math.PI * 2, 0, 1.5]} /></mesh>
        <mesh material={M.sacS} position={[0.022, 0.098, 0.05]} rotation={[0.5, 0.0, -0.9]} scale={[1, 0.35, 0.5]}><coneGeometry args={[0.035, 0.09, 12]} /></mesh>
        {/* şapka (kırmızı cüce şapkası; arkaya yatık) */}
        <mesh material={M.sapka} position={[0, 0.17, -0.04]} rotation={[-0.4, 0, 0]} castShadow><coneGeometry args={[0.07, 0.22, 24]} /></mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ dünya */
const KX0 = -0.9, KX1 = 0.9, KH = 2.6, KZ1 = 18.0;
const MZ0 = 4.6, MZ1 = 5.5;
const RX0 = -8.2, RZ0 = 0.6, RZ1 = 10.2, RH = 3.8;

/** eski koordinatta eksene paralel kutu (merkez, yarı ölçü) */
const Kutu = ({ m, c, h, mat, golge = true }: { m?: string; c: V3; h: V3; mat: THREE.Material; golge?: boolean }) => (
  <mesh key={m} material={mat} position={P(c[0], c[1], c[2])} castShadow={golge} receiveShadow>
    <boxGeometry args={[h[0] * 2, h[1] * 2, h[2] * 2]} />
  </mesh>
);

export type DunyaProps = {
  t: number; f: number; p: Prm;
  cam: { x: number; y: number; z: number };
  fener: { on: number; pos: V3; dir: V3; dunya: boolean };
  kapi: { dk: number; mit: number; son: number }; kolDon: number;
  /** eski kamera uzayı yönü -> eski dünya yönü */
  camD: (v: V3) => V3;
  el?: { fener: number; fSal: [number, number]; sol: number; sPoz: string; sSal: [number, number]; sKon: [number, number] };
};

export const Dunya3D = ({ t, f, p, cam, fener, kapi, kolDon, camD, el }: DunyaProps) => {
  const M = useMal();
  const mask = useMemo(fenerMaske, []);
  const tabelaDepo = useMemo(() => yaziDoku([{ m: "DEPO", boy: 120, renk: "#f2f2f2", kalin: true }, { m: "PERSONEL", boy: 52, renk: "#f2f2f2" }], 512, 300, "#2c4b8a", "#e8e8e8"), []);
  const tabelaGir = useMemo(() => yaziDoku([{ m: "GİRİLMEZ", boy: 70, renk: "#ffffff", kalin: true }], 512, 140, "#b81d18"), []);
  const ordu = p.ordu as Prm | undefined;
  const reh = p.rehber as Prm | undefined;
  const fOn = fener.on;
  // fener: spot ışık (eski koordinat -> three)
  const fp = P(...fener.pos), fd = P(...fener.dir);
  const hedef: V3 = [fp[0] + fd[0] * 4, fp[1] + fd[1] * 4, fp[2] + fd[2] * 4];
  const spot = useMemo(() => {
    const s = new THREE.SpotLight("#fff0d8", 1, 28, 0.5, 0.42, 1.7);
    s.castShadow = true;
    s.shadow.mapSize.set(1024, 1024);
    s.shadow.camera.near = 0.05;
    s.shadow.camera.far = 28;
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.02;
    s.map = mask;
    return s;
  }, [mask]);
  spot.position.set(...fp);
  spot.target.position.set(...hedef);
  spot.target.updateMatrixWorld();
  // sensör/göz uyumu: fener yakın bir yüzeye dönünce ışık patlamasın (ışın yönünde en yakın yüzeye uzaklık)
  const scene = useThree((st) => st.scene);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const sek = useMemo(() => new THREE.PointLight("#e8dcc4", 0, 7, 1.6), []);
  // ışın, sahne kurulduktan SONRA (her karede çizimden hemen önce) atılır; ilk render'da sahne boş olduğu için burada yapılmaz
  // not: Remotion render modunda useFrame çağrılmıyor; layout efekti çocuklar sahneye eklendikten sonra, çizimden önce çalışır
  useLayoutEffect(() => {
    scene.updateMatrixWorld();
    ray.set(new THREE.Vector3(...fp), new THREE.Vector3(...fd).normalize());
    ray.far = 6;
    const vurus = ray.intersectObjects(scene.children, true).find((h) => (h.object as THREE.Mesh).isMesh && !(h.object as THREE.Mesh).userData.isik);
    const yakin = vurus ? Math.min(1, Math.max(0.14, Math.pow(vurus.distance / 2.6, 1.5))) : 1;
    spot.intensity = 80 * fOn * yakin;
    // sekme ışığı: fenerin çarptığı yüzeyden çevreye yayılan dolaylı ışık (yüzeyin rengini alır)
    const hp = vurus ? vurus.point : new THREE.Vector3(...fp).addScaledVector(new THREE.Vector3(...fd).normalize(), 6);
    const nd = vurus ? vurus.distance : 6;
    sek.position.copy(hp).addScaledVector(new THREE.Vector3(...fd).normalize(), -Math.min(1.6, nd * 0.75));
    const mr = vurus ? ((vurus.object as THREE.Mesh).material as THREE.MeshStandardMaterial) : null;
    sek.color.set(mr && (mr as THREE.MeshStandardMaterial).color ? (mr as THREE.MeshStandardMaterial).color : new THREE.Color("#cfc2a8")).lerp(new THREE.Color("#fff0d8"), 0.45);
    sek.intensity = fOn * 2.4 * Math.min(3, Math.max(0.75, Math.pow(nd / 2, 1.2)));
  });
  spot.intensity = 90 * fOn * 0.5;
  spot.angle = fener.dunya ? 0.75 : 0.85;
  spot.penumbra = 0.55;
  spot.decay = 1.45;
  // sahne lambası: yerden lidere (dev gölge arka duvara)
  const sahneG = ordu ? kf1(ordu.sahne as KF, t, 0) : 0;
  const sahne = useMemo(() => {
    const s = new THREE.SpotLight("#ffd2a0", 1, 14, 0.62, 0.5, 1.4);
    s.castShadow = true;
    s.shadow.mapSize.set(1024, 1024);
    s.shadow.bias = -0.0004;
    s.shadow.camera.near = 0.1;
    return s;
  }, []);
  sahne.position.set(...P(-3.35, 0.22, 5.05));
  sahne.target.position.set(...P(-5.4, 1.15, 5.05));
  sahne.target.updateMatrixWorld();
  sahne.intensity = 10 * sahneG;

  const gz = ordu ? kf1(ordu.goz as KF, t, 0) : 0;
  const basA = (gec: number) => (ordu ? Math.max(0, Math.min(1, kf1(ordu.bas as KF, t - gec, 0))) : 0);
  const dip = ordu ? kf1(ordu.dip as KF, t, 0) : 0;
  const backrooms = cam.z > KZ1 - 0.3 || kapi.son > 0.01;
  const depoVar = cam.z < KZ1 + 3.5;
  const L = (ordu?.lider ?? null) as Prm | null;

  // backrooms lambaları: brSon zamanlarında uzaktan yakına söner (Ece'nin konumuna uzaklığa göre sıralı)
  const brKara = (p.brKara as number | undefined) ?? 1e9;
  const brTit = (p.brTitre ?? []) as number[][];

  return (
    <>
      <color attach="background" args={["#000000"]} />
      <hemisphereLight args={["#8f98a8", "#3a3226", backrooms && cam.z > KZ1 ? 0.0 : 0.42]} />
      <primitive object={spot} />
      <primitive object={sek} />
      <primitive object={spot.target} />
      {sahneG > 0.01 ? <><primitive object={sahne} /><primitive object={sahne.target} /></> : null}
      {/* dükkân ışığı (dükkân tarafı + kapı açıkken koridora sızar) */}
      <pointLight position={P(0, 2.55, -2.2)} intensity={kapi.dk > 0.02 || cam.z < 0 ? 9 : 0} distance={9} decay={1.5} color="#e8f2ff" />
      {/* kırmızı gözlerin odaya düşen soluk kızıllığı */}
      {gz > 0.01 ? <pointLight position={P(-2.6, 0.55, 5.0)} intensity={0.9 * gz} distance={4} decay={1.5} color="#ff2a14" /> : null}

      {depoVar ? (
        <>
          {/* ---------- dükkân tarafı (z < 0) */}
          <mesh material={M.dukZemin} rotation={[-Math.PI / 2, 0, 0]} position={P(0, 0, -2.5)} receiveShadow><planeGeometry args={[6, 5]} /></mesh>
          <mesh material={M.dukDuvar} rotation={[Math.PI / 2, 0, 0]} position={P(0, 3.0, -2.5)}><planeGeometry args={[6, 5]} /></mesh>
          <Kutu c={[-0.68, 1.3, -0.03]} h={[0.23, 1.3, 0.03]} mat={M.dukDuvar} />
          <Kutu c={[0.68, 1.3, -0.03]} h={[0.23, 1.3, 0.03]} mat={M.dukDuvar} />
          <Kutu c={[0, 2.55, -0.03]} h={[0.45, 0.45, 0.03]} mat={M.dukDuvar} />
          <Kutu c={[-2.0, 1.5, -0.03]} h={[1.1, 1.5, 0.03]} mat={M.dukDuvar} />
          <Kutu c={[2.0, 1.5, -0.03]} h={[1.1, 1.5, 0.03]} mat={M.dukDuvar} />
          <mesh position={P(0, 2.4, -0.07)}><planeGeometry args={[0.6, 0.35]} /><meshStandardMaterial map={tabelaDepo} roughness={0.5} /></mesh>

          {/* ---------- koridor (x -0.9..0.9, z 0..18) */}
          <mesh material={M.zemin} rotation={[-Math.PI / 2, 0, 0]} position={P(0, 0, 9)} receiveShadow><planeGeometry args={[1.8, 18]} /></mesh>
          <mesh material={M.tavan} rotation={[Math.PI / 2, 0, 0]} position={P(0, KH, 9)} receiveShadow><planeGeometry args={[1.8, 18]} /></mesh>
          {/* sol duvar: miting kapısı açıklığı (z 4.6..5.5, h 2.1) */}
          <Kutu c={[KX0 - 0.06, KH / 2, MZ0 / 2]} h={[0.06, KH / 2, MZ0 / 2]} mat={M.briketK} />
          <Kutu c={[KX0 - 0.06, KH / 2, (MZ1 + KZ1) / 2]} h={[0.06, KH / 2, (KZ1 - MZ1) / 2]} mat={M.briketK} />
          <Kutu c={[KX0 - 0.06, (2.1 + KH) / 2, (MZ0 + MZ1) / 2]} h={[0.06, (KH - 2.1) / 2, (MZ1 - MZ0) / 2]} mat={M.briketK} />
          <Kutu c={[KX1 + 0.06, KH / 2, 9]} h={[0.06, KH / 2, 9]} mat={M.briketK} />
          {/* koridor ucu: eski ahşap kapı açıklığı (x -0.45..0.45, h 2.05) */}
          <Kutu c={[-0.675, KH / 2, KZ1 + 0.04]} h={[0.225, KH / 2, 0.04]} mat={M.briketK} />
          <Kutu c={[0.675, KH / 2, KZ1 + 0.04]} h={[0.225, KH / 2, 0.04]} mat={M.briketK} />
          <Kutu c={[0, (2.05 + KH) / 2, KZ1 + 0.04]} h={[0.45, (KH - 2.05) / 2, 0.04]} mat={M.briketK} />
          {/* tavanda borular, kafesli ölü ampuller */}
          <mesh material={M.boru} position={P(0.55, KH - 0.12, 9)} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 18, 12]} /></mesh>
          <mesh material={M.boru} position={P(0.38, KH - 0.1, 9)} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 18, 10]} /></mesh>
          {[3, 8, 13].map((z) => <group key={z} position={P(0, KH - 0.08, z)}><mesh material={M.boru}><cylinderGeometry args={[0.06, 0.06, 0.06, 14]} /></mesh><mesh position={[0, -0.08, 0]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color="#6a665a" roughness={0.3} transparent opacity={0.85} /></mesh></group>)}
          {/* koridor eşyaları: yangın tüpü, elektrik panosu, koli yığını */}
          <mesh material={M.kirmiziT} position={P(KX0 + 0.1, 0.32, 0.85)} castShadow><cylinderGeometry args={[0.075, 0.075, 0.56, 16]} /></mesh>
          <Kutu c={[KX1 - 0.07, 1.6, 10.35]} h={[0.06, 0.28, 0.2]} mat={M.kasa} />
          <Kutu c={[0.62, 0.2, 6.7]} h={[0.22, 0.2, 0.22]} mat={M.karton} />
          <Kutu c={[0.6, 0.55, 6.75]} h={[0.18, 0.15, 0.18]} mat={M.karton} />
          <Kutu c={[-0.66, 0.18, 12.4]} h={[0.2, 0.18, 0.25]} mat={M.karton} />

          {/* dükkân kapısı (menteşe x +0.45, koridora açılır) */}
          <group position={P(0.45, 0, 0)} rotation={[0, -kapi.dk * 1.62, 0]}>
            <mesh material={M.kapiMetal} position={[-0.45, 1.04, -0.02]} castShadow receiveShadow><boxGeometry args={[0.9, 2.08, 0.04]} /></mesh>
            <mesh position={[-0.45, 1.55, 0.002]}><planeGeometry args={[0.46, 0.27]} /><meshStandardMaterial map={tabelaDepo} roughness={0.5} /></mesh>
            <mesh position={[-0.45, 1.25, 0.002]}><planeGeometry args={[0.4, 0.11]} /><meshStandardMaterial map={tabelaGir} roughness={0.5} /></mesh>
            <mesh material={M.pirinc} position={[-0.8, 1.0, 0.03]}><boxGeometry args={[0.12, 0.025, 0.03]} /></mesh>
          </group>

          {/* miting kapısı (sol duvar, menteşe z 5.5, odaya açılır) */}
          <group position={P(KX0, 0, MZ1)} rotation={[0, -Math.PI / 2 - kapi.mit * 1.72, 0]}>
            <mesh material={M.kapiMetal} position={[0.45, 1.04, 0]} castShadow receiveShadow><boxGeometry args={[0.9, 2.08, 0.045]} /></mesh>
            <mesh material={M.pirinc} position={[0.82, 1.0, 0.04]}><boxGeometry args={[0.11, 0.022, 0.03]} /></mesh>
            <mesh material={M.pirinc} position={[0.82, 1.0, -0.04]}><boxGeometry args={[0.11, 0.022, 0.03]} /></mesh>
          </group>

          {/* uçtaki eski ahşap kapı (menteşe x +0.45, backrooms'a açılır); kol boşta döner */}
          <group position={P(0.45, 0, KZ1)} rotation={[0, -kapi.son * 1.66, 0]}>
            <mesh material={M.kapiAhsap} position={[-0.45, 1.02, 0]} castShadow receiveShadow><boxGeometry args={[0.9, 2.04, 0.045]} /></mesh>
            {[0.6, 1.45].map((y) => <mesh key={y} position={[-0.45, y, 0.026]}><boxGeometry args={[0.66, 0.62, 0.008]} /><meshStandardMaterial color="#5a3c22" roughness={0.8} /></mesh>)}
            {[0.03, -0.03].map((z) => (
              <group key={z} position={[-0.8, 1.0, z * 1.4]} rotation={[0, 0, (kolDon * D2R) * (z > 0 ? 1 : -1)]}>
                <mesh material={M.pirinc}><sphereGeometry args={[0.03, 12, 10]} /></mesh>
                <mesh material={M.pirinc} position={[0.05, 0, z > 0 ? 0.01 : -0.01]}><boxGeometry args={[0.11, 0.02, 0.02]} /></mesh>
              </group>
            ))}
          </group>

          {/* ---------- miting odası (x -8.2..-0.9, z 0.6..10.2) */}
          <mesh material={M.odaZemin} rotation={[-Math.PI / 2, 0, 0]} position={P((RX0 + KX0) / 2, 0.001, (RZ0 + RZ1) / 2)} receiveShadow><planeGeometry args={[KX0 - RX0, RZ1 - RZ0]} /></mesh>
          <mesh material={M.tavan} rotation={[Math.PI / 2, 0, 0]} position={P((RX0 + KX0) / 2, RH, (RZ0 + RZ1) / 2)}><planeGeometry args={[KX0 - RX0, RZ1 - RZ0]} /></mesh>
          <Kutu c={[RX0 - 0.1, RH / 2, (RZ0 + RZ1) / 2]} h={[0.1, RH / 2, (RZ1 - RZ0) / 2]} mat={M.odaDuvar} />
          <Kutu c={[(RX0 + KX0) / 2, RH / 2, RZ0 - 0.1]} h={[(KX0 - RX0) / 2, RH / 2, 0.1]} mat={M.odaDuvar} />
          <Kutu c={[(RX0 + KX0) / 2, RH / 2, RZ1 + 0.1]} h={[(KX0 - RX0) / 2, RH / 2, 0.1]} mat={M.odaDuvar} />
          <Kutu c={[KX0 - 0.13, (KH + RH) / 2, 5]} h={[0.01, (RH - KH) / 2, 5]} mat={M.odaDuvar} />
          {/* raflar (arka köşeler) */}
          {[[-7.7, 1.6], [-7.7, 8.8]].map(([x, z], i) => (
            <group key={i}>
              {[0.4, 1.1, 1.8].map((y) => <Kutu key={y} c={[x, y, z]} h={[0.35, 0.02, 0.9]} mat={M.boru} />)}
              {[0.4, 1.1, 1.8].map((y) => <Kutu key={`k${y}`} c={[x, y + 0.2, z + (y - 1.1) * 0.3]} h={[0.25, 0.18, 0.3]} mat={M.karton} />)}
            </group>
          ))}
          {/* stok kolileri */}
          {((p.koliler ?? []) as number[][]).map(([x, z], i) => <Kutu key={i} c={[x, 0.22, z]} h={[0.22, 0.22, 0.22]} mat={M.karton} />)}
          {/* sandık (kürsü) + sahne lambası */}
          <Kutu c={[-4.6, 0.25, 5.05]} h={[0.34, 0.25, 0.3]} mat={M.sandik} />
          <group position={P(-3.35, 0.0, 5.05)}>
            <mesh material={M.siyah} position={[0, 0.12, 0]} rotation={[0, 0, 0.9]}><cylinderGeometry args={[0.07, 0.09, 0.16, 16]} /></mesh>
            <mesh position={[-0.06, 0.15, 0]} rotation={[0, 0, Math.PI / 2 + 0.9]}><circleGeometry args={[0.065, 16]} /><meshBasicMaterial color={new THREE.Color("#fff2d0").multiplyScalar(0.3 + 3 * sahneG)} toneMapped={false} /></mesh>
          </group>
          {/* lider */}
          {L ? (
            <group position={P(-4.6, 0.5, 5.05)} rotation={[0, yonRy(90), 0]}>
              <Lider3D M={M} t={t} kolR={kf1(L.kolR as KF, t, 14)} kolL={kf1(L.kolL as KF, t, 14)} duz={kf1(L.duz as KF, t, 0)} agiz={kf1(L.agiz as KF, t, 0)} egil={kf1(L.egil as KF, t, 0)} goz={kf1(L.goz as KF, t, 0)} />
            </group>
          ) : null}
          {/* ordu: sırtı Ece'ye dönük, lidere (−x) bakar; kafalar gövde dönmeden arkaya döner */}
          {ordu ? ((ordu.cuceler ?? []) as (number | string | null)[][]).map((c, i) => {
            const [cx, cz, s, renk, gec] = c as number[];
            const et = (c[5] as string | null) ?? null;
            const a = basA(gec);
            const toC = (Math.atan2(cam.x - cx, cam.z - cz) * 180) / Math.PI;
            const rel = ((-90 - toC + 540) % 360) - 180;
            const yonu = rel > 0 ? -1 : 1;
            const d0 = dip * (0.6 + 0.4 * ((i * 7919) % 13) / 13) * 0.01;
            return (
              <group key={i} position={P(cx, 0, cz)} rotation={[0, yonRy(-90), 0]}>
                <Cuce3D M={M} renk={renk} s={s} t={t} ofs={i} basDon={yonu * Math.PI * a * 0.98} goz={a > 0.6 ? gz * Math.min(1, (a - 0.6) / 0.25) : 0} etiket={et} dip={Math.max(0, d0)} kolR={8} kolL={8} />
              </group>
            );
          }) : null}
          {/* rehber cüce */}
          {reh ? (() => {
            const [rx, rz] = kfL(reh.yer as KF, t, [0, 1]);
            const phi = kf1(reh.yon as KF, t, 180);
            const toC = (Math.atan2(cam.x - rx, cam.z - rz) * 180) / Math.PI;
            const rel = ((phi - toC + 540) % 360) - 180 + kf1(reh.bas as KF, t, 0);
            const vis = Math.cos((rel * Math.PI) / 180);
            return (
              <group position={P(rx, 0, rz)} rotation={[0, yonRy(phi), 0]}>
                <Cuce3D M={M} renk={1} t={t} ofs={0.7} basDon={-kf1(reh.bas as KF, t, 0) * D2R} kolR={kf1(reh.kolR as KF, t, 8)} kolL={kf1(reh.kolL as KF, t, 8)} egik={kf1(reh.egik as KF, t, 0)} adim={kf1(reh.adim as KF, t, 0)} yesil={fOn * Math.max(0, vis - 0.5) * 2} />
              </group>
            );
          })() : null}
        </>
      ) : null}

      {backrooms ? (
        <group position={[0, 0, -KZ1]}>
          <Backrooms3D kam={{ x: cam.x, y: cam.y, z: -(cam.z - KZ1), yaw: 0, pitch: 0, roll: 0, fov: 70 }} t={t}
            lamba={(i, x, z) => {
              const R = kf((p.brR ?? [[0, 99]]) as KF, t, [99])[0];
              let on = Math.hypot(x - 0.08, z + 0.5) <= R ? 1 : 0;
              if (t >= brKara) on = 0;
              for (const [tx, tz, a, b, olas] of brTit) {
                if (Math.abs(tx - x) < 0.2 && Math.abs(tz - z) < 0.2 && t >= a && t < b) {
                  const r = Math.abs(Math.sin((Math.floor(f / 2) + 1) * 12.9898 + i * 78.233) * 43758.5453) % 1;
                  on *= r > olas ? 1 : 0.06;
                }
              }
              if (p.dus && Math.abs(x - 3.9) < 0.2 && Math.abs(z + 2.6) < 0.2 && t >= (p.dus as number) + 0.7) on = 0;
              return on;
            }}
            figur={kf1(p.figur as KF, t, 0) > 0.5 ? { x: (p.figurYer as number[])[0], z: -((p.figurYer as number[])[1] - KZ1), yaw: Math.PI, op: 1 } : null}
            dusen={p.dus ? { t: p.dus as number } : null} />
        </group>
      ) : null}
      {el ? <Eller3D M={M} cam={cam} camD={camD} el={el} fOn={fOn} fdir={fener.dunya ? null : fener.dir} /> : null}
      {/* fener: hafif hacim ışını (toz havada) */}
      {fOn > 0.02 && !fener.dunya ? <Huzme pos={fp} dir={fd} on={fOn * (backrooms && cam.z > KZ1 ? 0.25 : 1)} /> : null}
    </>
  );
};

/** fener hüzmesi: çok soluk, toplamalı koni (gerçek fenerin havadaki tozda görünen ışını) */
const Huzme = ({ pos, dir, on }: { pos: V3; dir: V3; on: number }) => {
  const q = useMemo(() => new THREE.Quaternion(), []);
  q.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...dir).normalize());
  const L = 3.2;
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { op: { value: 0.05 } },
    vertexShader: "varying float vy; varying vec3 vn; varying vec3 vv; void main(){ vy = position.y; vec4 mv = modelViewMatrix*vec4(position,1.0); vv = normalize(-mv.xyz); vn = normalize(normalMatrix*normal); gl_Position = projectionMatrix*mv; }",
    fragmentShader: "uniform float op; varying float vy; varying vec3 vn; varying vec3 vv; void main(){ float u = clamp(-vy/3.2 + 0.5, 0.0, 1.0); float kenar = pow(abs(dot(vn, vv)), 1.5); gl_FragColor = vec4(1.0,0.93,0.8, op*(1.0-u)*(1.0-u)*kenar); }",
  }), []);
  mat.uniforms.op.value = 0.06 * on;
  const c: V3 = [pos[0] + dir[0] * L / 2, pos[1] + dir[1] * L / 2, pos[2] + dir[2] * L / 2];
  return <mesh position={c} quaternion={q} material={mat} renderOrder={10} userData={{ isik: true }}><coneGeometry args={[1.0, L, 32, 1, true]} /></mesh>;
};

/* ------------------------------------------------------------------ eller (3D): sağda fener tutan el, solda kapı iten/kol tutan el */
const Eller3D = ({ M, cam, camD, el, fOn, fdir }: { M: Mal; cam: { x: number; y: number; z: number }; camD: (v: V3) => V3; el: NonNullable<DunyaProps["el"]>; fOn: number; fdir: V3 | null }) => {
  const ten = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8a287", roughness: 0.62 }), []);
  const govde = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: 0.35, metalness: 0.6 }), []);
  const bilezik = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9a24a", roughness: 0.3, metalness: 0.9 }), []);
  const dunya = (v: V3): V3 => { const d = camD(v); return P(cam.x + d[0], cam.y + d[1], cam.z + d[2]); };
  const yon = (v: V3) => { const d = camD(v); const q = P(d[0], d[1], d[2]); return new THREE.Vector3(...q).normalize(); };
  // kamera uzayı eksenleri (three dünyasında)
  const ileri = yon([0, 0, 1]), yuk = yon([0, 1, 0]), sag = yon([1, 0, 0]);
  const taban = new THREE.Matrix4().makeBasis(sag, yuk, ileri.clone().negate());
  const qKam = new THREE.Quaternion().setFromRotationMatrix(taban);
  const sonuc: React.ReactNode[] = [];
  if (el.fener > 0.01) {
    const inis = (1 - el.fener) * 0.4;
    const pos = dunya([0.17 + el.fSal[0] * 0.0004, -0.27 - inis + el.fSal[1] * -0.0004, 0.2]);
    // fener ışın yönüne bakar (yerel -z = ışın)
    const q = new THREE.Quaternion();
    const d = fdir ? new THREE.Vector3(...fdir).normalize() : ileri;
    q.setFromUnitVectors(new THREE.Vector3(0, 0, -1), d);
    sonuc.push(
      <group key="fe" position={pos} quaternion={q}>
        {/* fener */}
        <mesh material={govde} position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.017, 0.017, 0.17, 18]} /></mesh>
        <mesh material={govde} position={[0, 0, -0.085]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.026, 0.019, 0.05, 20]} /></mesh>
        <mesh position={[0, 0, -0.111]} rotation={[Math.PI, 0, 0]}><circleGeometry args={[0.022, 20]} /><meshBasicMaterial color={new THREE.Color("#fff6e0").multiplyScalar(0.25 + 3 * fOn)} toneMapped={false} /></mesh>
        <mesh material={bilezik} position={[0, 0.019, -0.02]}><boxGeometry args={[0.012, 0.006, 0.02]} /></mesh>
        {/* yumruk: avuç gövdeyi sarar, parmaklar alttan, başparmak üstte */}
        <mesh material={ten} position={[0.004, -0.004, 0.035]} scale={[1.05, 0.95, 1.25]}><sphereGeometry args={[0.04, 20, 16]} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} material={ten} position={[-0.016, -0.02, 0.0 + i * 0.019]} rotation={[0, 0, 0.6]} scale={[1, 0.85, 1]}><capsuleGeometry args={[0.0105, 0.022, 4, 8]} /></mesh>)}
        <mesh material={ten} position={[-0.008, 0.024, 0.004]} rotation={[Math.PI / 2 + 0.3, 0, -0.3]}><capsuleGeometry args={[0.011, 0.03, 4, 8]} /></mesh>
        {/* bilek + önkol (kadrajın dışına uzanır) */}
        <mesh material={ten} position={[0.035, -0.035, 0.17]} rotation={[Math.PI / 2 - 0.45, 0, 0.35]}><capsuleGeometry args={[0.03, 0.24, 6, 12]} /></mesh>
        <mesh material={bilezik} position={[0.016, -0.012, 0.085]} rotation={[Math.PI / 2 - 0.45, 0, 0.35]}><torusGeometry args={[0.034, 0.004, 8, 24]} /></mesh>
      </group>,
    );
  }
  if (el.sol > 0.01) {
    const inis = (1 - el.sol) * 0.45;
    const [kx, ky] = el.sKon;
    const pos = dunya([kx + el.sSal[0] * 0.0004, ky - inis - el.sSal[1] * 0.0004, 0.46]);
    const tut = el.sPoz === "tut";
    sonuc.push(
      <group key="sol" position={pos} quaternion={qKam}>
        {/* avuç ileri (kapıya) bakar; parmaklar yukarı. tut: parmaklar kıvrık */}
        <mesh material={ten} scale={[1, 1.1, 0.42]}><sphereGeometry args={[0.045, 20, 16]} /></mesh>
        {[-1.5, -0.5, 0.5, 1.5].map((k, i) => (
          <group key={i} position={[k * 0.018, 0.045, 0]} rotation={[tut ? -1.3 : -0.08, 0, k * 0.06]}>
            <mesh material={ten} position={[0, 0.03 - Math.abs(k) * 0.004, 0]}><capsuleGeometry args={[0.0095, 0.045 - Math.abs(k) * 0.008, 4, 8]} /></mesh>
          </group>
        ))}
        <mesh material={ten} position={[0.05, 0.0, 0.006]} rotation={[0, 0, -0.9]}><capsuleGeometry args={[0.011, 0.035, 4, 8]} /></mesh>
        <mesh material={ten} position={[-0.012, -0.17, 0.05]} rotation={[0.35, 0, 0.12]}><capsuleGeometry args={[0.029, 0.24, 6, 12]} /></mesh>
      </group>,
    );
  }
  // ellerin tamamen karanlıkta kaybolmaması: fenerin camından ele sekme ışığı
  return <>{sonuc}{el.fener > 0.01 && fOn > 0.01 ? <pointLight position={dunya([0.14, -0.2, 0.25])} intensity={0.25 * fOn} distance={0.6} decay={2} color="#ffe6c8" /> : null}</>;
};
