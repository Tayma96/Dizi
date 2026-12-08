/* =====================================================================================
 * HAMAM3D: klasik Türk hamamının sıcaklık bölümü + halvet (özgün kurgu; GENEL ve parametreli). B16'da yazıldı.
 *  - Kare salon (±A), mermer lambri (1,3 m) + kireç sıva; kubbe (yarıküre) + köşe kemer halkası; kubbede halka halka FİL GÖZLERİ
 *    (yeşilimsi cam yuvalar) ve bunlardan buhara düşen EĞİK IŞIK SÜTUNLARI (D yönünde, katkılı, tabana doğru söner) + tabandaki ışık havuzları.
 *  - Ortada sekizgen GÖBEK TAŞI; duvar diplerinde mermer seki; seki üstünde KURNALAR (oyma kemerli ayna taşı, pirinç iki musluk,
 *    açıkken ince su akışı), halvet kapısı (ahşap, menteşeden döner), çıkış kapısı (ötesi aydınlık soğukluk).
 *  - ISLAK MERMER: oda zemin düzlemine göre aynalanıp bir kez daha çizilir; zemin yarı saydam -> gerçek ıslak yansıma.
 *  - BUHAR: sıcak beyaz pus (fogExp2) + kameraya dönük yavaş yükselen buhar bulutları (sprite); buhar 0..1 hepsini ölçekler.
 *  <Hamam3D t buhar={1} halvetAci={0} cikisAci={0} musluk={[0..1 per kurna]} sutun={1} />
 *  HAMAM: yerleşim sabitleri (kurna yerleri, kapılar, göbek taşı) -> üreteç kadrajı bunlardan kurar. HAMAM_KARAKTER_ISIK: sıcak tepe ışığı.
 * ===================================================================================== */
import { useMemo } from "react";
import * as THREE from "three";
import { mermer, siva, ahsap } from "./doku4";
import { radyal } from "./doku3";
import { tohum } from "./doku";
import type { KarakterIsik } from "../isik";

const A = 4.2, HW = 3.4, SEKI = 0.42, SEKID = 0.45;
export const HAMAM = {
  A, HW, SEKI,
  tas: { x: 0, z: 0, r: 1.55, h: 0.45 },
  halvet: { x0: -2.5, x1: 0.5, z1: A + 2.9, kapiX: -1.0, kapiG: 0.92, kapiH: 2.05 },
  /** çıkış kapısı: halvetle aynı (z = +A) duvarda, x'te */
  cikis: { x: 1.6, g: 0.95, h: 2.1 },
  /** kurnalar: [x, z, nx, nz] (duvar üstündeki merkez, odaya bakan normal) */
  kurna: [[-A, -1.0, 1, 0], [-A, 1.6, 1, 0], [-1.9, -A, 0, 1], [0.9, -A, 0, 1], [A, -1.8, -1, 0], [-1.0, A + 2.9, 0, -1]] as number[][],
  /** ışık sütunu yönü (aşağı doğru) */
  D: [0.42, -1, 0.3] as [number, number, number],
};

export const HAMAM_KARAKTER_ISIK: Omit<KarakterIsik, "anahtar"> & { anahtar: Omit<NonNullable<KarakterIsik["anahtar"]>, "kaynak"> } = {
  anahtar: { renk: "#fff1dc", guc: 0.5, yumusak: 2.2, genis: 0.95, golge: "#8c6e54" },
  dolgu: 0.78,
  sekme: { aci: 90, renk: "#f2dcc0", guc: 0.3 },
  kenar: { aci: -100, renk: "#fff4e0", guc: 0.3 },
  hacim: 0.3,
  ortam: "#efe2cc",
};

type Kutu = { p: [number, number, number]; s: [number, number, number]; m: "siva" | "mermer" | "seki" };

const uvKutu = (p: number[], s: number[], olc = 1.4) => {
  const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
  const uv = g.attributes.uv as THREE.BufferAttribute, pos = g.attributes.position as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i));
    const wx = pos.getX(i) + p[0], wy = pos.getY(i) + p[1], wz = pos.getZ(i) + p[2];
    if (ny > 0.5) uv.setXY(i, wx / olc, wz / olc); else uv.setXY(i, (nx > 0.5 ? wz : wx) / olc, wy / olc);
  }
  uv.needsUpdate = true;
  return g;
};

/** duvar parçaları: [x1,z1,x2,z2] eksene paralel, kapı aralıkları çıkarılmış */
const duvarlar = (): number[][] => {
  const h = HAMAM.halvet, c = HAMAM.cikis;
  return [
    [-A, -A, A, -A],
    [-A, -A, -A, A],
    [A, -A, A, A],
    [-A, A, h.kapiX - h.kapiG / 2, A], [h.kapiX + h.kapiG / 2, A, c.x - c.g / 2, A], [c.x + c.g / 2, A, A, A],
    // halvet odası
    [h.x0, A, h.x0, h.z1], [h.x1, A, h.x1, h.z1], [h.x0, h.z1, h.x1, h.z1],
  ];
};

export type HamamProps = { t: number; buhar?: number; halvetAci?: number; cikisAci?: number; musluk?: number[]; sutun?: number; yansima?: boolean };

export const Hamam3D = ({ t, buhar = 1, halvetAci = 0, cikisAci = 0, musluk = [], sutun = 1, yansima = true }: HamamProps) => {
  const M = useMemo(() => {
    const mr = mermer(3, 2), mrS = mermer(8, 0, [236, 232, 224]), mrK = mermer(21, 0, [214, 206, 194]), sv = siva(5), ah = ahsap(7);
    const std = (map: THREE.Texture, rough: number, color = "#ffffff", side: THREE.Side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0, color, side });
    return {
      zemin: new THREE.MeshStandardMaterial({ map: mr, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.8, color: "#f4efe6" }),
      mermer: std(mrS, 0.18), seki: std(mrS, 0.16, "#f6f2ea"), kurna: std(mrK, 0.15, "#ffffff"), ayna: std(mrK, 0.3, "#e4dace"),
      siva: std(sv, 0.9, "#f3e9d8", THREE.DoubleSide), kubbe: std(sv, 0.95, "#f6ecda", THREE.BackSide),
      ahsap: std(ah, 0.7), pirinc: new THREE.MeshStandardMaterial({ color: "#c8963a", roughness: 0.28, metalness: 0.85 }),
      su: new THREE.MeshStandardMaterial({ color: "#cfe8ea", roughness: 0.05, transparent: true, opacity: 0.7 }),
      akis: new THREE.MeshBasicMaterial({ color: "#eef8fa", transparent: true, opacity: 0.6, depthWrite: false }),
      fil: new THREE.MeshBasicMaterial({ color: new THREE.Color("#f4fff0").multiplyScalar(1.6), toneMapped: false }),
      sutun: new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = 4; c.height = 128; const g = c.getContext("2d")!; const grd = g.createLinearGradient(0, 0, 0, 128); grd.addColorStop(0, "rgba(255,248,226,1)"); grd.addColorStop(0.55, "rgba(255,244,220,0.55)"); grd.addColorStop(1, "rgba(255,240,214,0)"); g.fillStyle = grd; g.fillRect(0, 0, 4, 128); const tx = new THREE.CanvasTexture(c); tx.needsUpdate = true; return tx; })(), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      havuz: new THREE.MeshBasicMaterial({ map: radyal(), color: "#fff2d6", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }),
      soguk: new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff6e8").multiplyScalar(1.3), toneMapped: false }),
      buhar: new THREE.SpriteMaterial({ map: radyal(), color: "#fbf6ee", transparent: true, opacity: 0.1, depthWrite: false }),
    };
  }, []);
  // kutular: duvar (sıva tam yükseklik) + mermer lambri + seki
  const kutular: Kutu[] = useMemo(() => {
    const k: Kutu[] = [];
    const d = 0.3;
    for (const [x1, z1, x2, z2] of duvarlar()) {
      const yat = Math.abs(z1 - z2) < 1e-6, L = yat ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
      const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
      const hal = cz > A + 0.01 || (Math.abs(cz - A) < 0.01 && false);
      const hh = cx >= HAMAM.halvet.x0 - 0.01 && cx <= HAMAM.halvet.x1 + 0.01 && (cz > A + 0.01) ? 3.0 : HW;
      k.push({ p: [cx, hh / 2, cz], s: yat ? [L + d, hh, d] : [d, hh, L + d], m: "siva" });
      k.push({ p: [cx, 0.65, cz], s: yat ? [L + d, 1.3, d + 0.04] : [d + 0.04, 1.3, L + d], m: "mermer" });
      if (!hal) {
        // seki: odanın içine doğru (salon duvarları); kapı açıklıkları zaten çıkarılmış
        const ic = yat ? (cz < 0 ? 1 : -1) : (cx < 0 ? 1 : -1);
        if (cz <= A + 0.01) k.push({ p: yat ? [cx, SEKI / 2, cz + ic * (d / 2 + SEKID / 2)] : [cx + ic * (d / 2 + SEKID / 2), SEKI / 2, cz], s: yat ? [L, SEKI, SEKID] : [SEKID, SEKI, L], m: "seki" });
      }
    }
    // kapı üstü lentolar
    const h = HAMAM.halvet, c = HAMAM.cikis;
    k.push({ p: [h.kapiX, (HW + h.kapiH) / 2, A], s: [h.kapiG + 0.02, HW - h.kapiH, 0.3], m: "siva" });
    k.push({ p: [c.x, (HW + c.h) / 2, A], s: [c.g + 0.02, HW - c.h, 0.3], m: "siva" });
    // halvet kurnasının sekisi
    k.push({ p: [h.kapiX, SEKI / 2, h.z1 - 0.15 - SEKID / 2], s: [1.5, SEKI, SEKID], m: "seki" });
    return k;
  }, []);
  const geo = useMemo(() => kutular.map((k) => uvKutu(k.p, k.s, k.m === "siva" ? 1.6 : 1.2)), [kutular]);
  const zeminGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2 * A + 1, 2 * A + 4.5);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (2 * A + 1)) / 1.2, (uv.getY(i) * (2 * A + 4.5)) / 1.2);
    uv.needsUpdate = true;
    return g;
  }, []);
  // fil gözleri: kubbede 3 halka
  const fil = useMemo(() => {
    const o: { p: THREE.Vector3; n: THREE.Vector3; r: number }[] = [];
    [[0.22, 6], [0.45, 10], [0.68, 14]].forEach(([el, n], j) => {
      for (let i = 0; i < n; i++) {
        const az = (i / n) * Math.PI * 2 + j * 0.3, e = el * (Math.PI / 2);
        const n3 = new THREE.Vector3(Math.cos(e) * Math.cos(az), Math.sin(e), Math.cos(e) * Math.sin(az));
        o.push({ p: n3.clone().multiplyScalar(A * 0.995).add(new THREE.Vector3(0, HW, 0)), n: n3, r: 0.11 - j * 0.015 });
      }
    });
    o.push({ p: new THREE.Vector3(0, HW + A * 0.995, 0), n: new THREE.Vector3(0, 1, 0), r: 0.14 });
    return o;
  }, []);
  // ışık sütunları: güneş alan yanı (−D'ye bakan fil gözleri); her biri zemine kadar
  const D = useMemo(() => new THREE.Vector3(...HAMAM.D).normalize(), []);
  const sutunlar = useMemo(() => {
    const r = tohum(17);
    return fil.filter((f) => f.n.dot(D) < -0.55).map((f) => {
      const L = f.p.y / -D.y;
      const son = f.p.clone().add(D.clone().multiplyScalar(L));
      const ic = Math.max(Math.abs(son.x), Math.abs(son.z)) < A - 0.2 ? 1 : 0;
      return { a: f.p, b: son, L, r: f.r * (1.1 + r() * 0.5), faz: r() * 6, ic };
    }).filter((s) => s.ic);
  }, [fil, D]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().negate()), [D]);
  const kurnaGeo = useMemo(() => new THREE.CylinderGeometry(0.3, 0.22, 0.34, 24, 1, false, 0, Math.PI), []);
  const kemer = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.42, 0); s.lineTo(0.42, 0); s.lineTo(0.42, 0.85); s.quadraticCurveTo(0.42, 1.3, 0, 1.42); s.quadraticCurveTo(-0.42, 1.3, -0.42, 0.85); s.closePath();
    return new THREE.ShapeGeometry(s, 12);
  }, []);
  const buharlar = useMemo(() => {
    const r = tohum(29);
    return Array.from({ length: 46 }, () => ({ x: (r() - 0.5) * 2 * A, y: 0.3 + r() * 3.6, z: (r() - 0.5) * 2 * A + 0.6, s: 1.6 + r() * 2.6, v: 0.04 + r() * 0.08, f: r() * 6 }));
  }, []);

  const Kurna = ({ k, i }: { k: number[]; i: number }) => {
    const [x, z, nx, nz] = k;
    const ry = Math.atan2(nx, nz);
    const ak = musluk[i] ?? 0;
    return (
      <group position={[x + nx * 0.16, 0, z + nz * 0.16]} rotation={[0, ry, 0]}>
        <mesh geometry={kemer} material={M.ayna} position={[0, SEKI + 0.02, -0.005]} />
        <mesh geometry={kurnaGeo} material={M.kurna} position={[0, SEKI + 0.2, 0]} rotation={[0, -Math.PI / 2, 0]} />
        <mesh material={M.su} position={[0, SEKI + 0.33, 0.13]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.25, 24, 0, Math.PI]} /></mesh>
        {[-0.13, 0.13].map((dx) => (
          <group key={dx} position={[dx, SEKI + 0.62, 0]}>
            <mesh material={M.pirinc} position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.14, 10]} /></mesh>
            <mesh material={M.pirinc} position={[0, -0.04, 0.14]}><cylinderGeometry args={[0.014, 0.02, 0.08, 10]} /></mesh>
            <mesh material={M.pirinc} position={[0, 0.05, 0.08]}><boxGeometry args={[0.09, 0.016, 0.016]} /></mesh>
            <mesh material={M.pirinc} position={[0, 0, 0.005]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.01, 16]} /></mesh>
          </group>
        ))}
        {ak > 0.02 ? <mesh material={M.akis} position={[0.13, SEKI + 0.44, 0.14]}><cylinderGeometry args={[0.006 + 0.008 * ak, 0.009 + 0.01 * ak, 0.2, 8]} /></mesh> : null}
      </group>
    );
  };

  const oda = (ayna: boolean) => (
    <group>
      {kutular.map((k, i) => <mesh key={i} geometry={geo[i]} material={k.m === "siva" ? M.siva : k.m === "seki" ? M.seki : M.mermer} position={k.p} />)}
      {/* kubbe + köşe halkası (pandantif yerine düz tavan halkası) */}
      <mesh material={M.kubbe} position={[0, HW, 0]}><sphereGeometry args={[A, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh material={M.siva} position={[0, HW, 0]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[A * 0.995, A * 1.5, 48]} /></mesh>
      <mesh material={M.mermer} position={[0, HW - 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[A * 0.98, A * 1.02, 48]} /></mesh>
      {fil.map((f, i) => (
        <mesh key={i} material={M.fil} position={f.p} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), f.n.clone().negate())}><circleGeometry args={[f.r, 12]} /></mesh>
      ))}
      {/* halvet tavanı (düz) + fil gözü */}
      <mesh material={M.siva} position={[(HAMAM.halvet.x0 + HAMAM.halvet.x1) / 2, 3.0, (A + HAMAM.halvet.z1) / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[HAMAM.halvet.x1 - HAMAM.halvet.x0, HAMAM.halvet.z1 - A]} /></mesh>
      <mesh material={M.fil} position={[-1.3, 2.99, A + 1.6]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.13, 12]} /></mesh>
      {/* göbek taşı */}
      <mesh material={M.mermer} position={[0, HAMAM.tas.h / 2, 0]} rotation={[0, Math.PI / 8, 0]}><cylinderGeometry args={[HAMAM.tas.r, HAMAM.tas.r + 0.04, HAMAM.tas.h, 8]} /></mesh>
      <mesh material={M.seki} position={[0, HAMAM.tas.h + 0.012, 0]} rotation={[0, Math.PI / 8, 0]}><cylinderGeometry args={[HAMAM.tas.r - 0.08, HAMAM.tas.r - 0.08, 0.025, 8]} /></mesh>
      {HAMAM.kurna.map((k, i) => <Kurna key={i} k={k} i={i} />)}
      {/* kapılar */}
      <group position={[HAMAM.halvet.kapiX - HAMAM.halvet.kapiG / 2, 0, A - 0.12]} rotation={[0, -(halvetAci * Math.PI) / 180, 0]}>
        <mesh material={M.ahsap} position={[HAMAM.halvet.kapiG / 2, HAMAM.halvet.kapiH / 2, 0]}><boxGeometry args={[HAMAM.halvet.kapiG - 0.02, HAMAM.halvet.kapiH - 0.02, 0.05]} /></mesh>
        <mesh material={M.pirinc} position={[HAMAM.halvet.kapiG - 0.1, 1.0, -0.04]}><sphereGeometry args={[0.03, 10, 8]} /></mesh>
      </group>
      <group position={[HAMAM.cikis.x - HAMAM.cikis.g / 2, 0, A - 0.12]} rotation={[0, -(cikisAci * Math.PI) / 180, 0]}>
        <mesh material={M.ahsap} position={[HAMAM.cikis.g / 2, HAMAM.cikis.h / 2, 0]}><boxGeometry args={[HAMAM.cikis.g - 0.02, HAMAM.cikis.h - 0.02, 0.05]} /></mesh>
      </group>
      {!ayna ? <mesh material={M.soguk} position={[HAMAM.cikis.x, 1.2, A + 1.0]} rotation={[0, Math.PI, 0]}><planeGeometry args={[3, 2.6]} /></mesh> : null}
    </group>
  );
  const bh = Math.max(0, Math.min(1.5, buhar));
  M.buhar.opacity = 0.085 * bh;
  M.sutun.opacity = 0.1 * sutun * (0.6 + 0.4 * Math.min(1, bh));
  return (
    <>
      <color attach="background" args={["#e8dfd0"]} />
      <fogExp2 attach="fog" args={["#ece3d4", 0.018 + 0.05 * bh]} />
      <hemisphereLight args={["#fff3de", "#b9a68c", 1.25]} />
      <ambientLight color="#fff0dc" intensity={0.35} />
      <directionalLight color="#fff0d0" intensity={0.9} position={[-D.x * 10, -D.y * 10, -D.z * 10]} />
      <pointLight color="#ffe8c4" intensity={2.2} distance={6} decay={2} position={[0.6, 0.9, 0.4]} />
      <pointLight color="#ffe8c4" intensity={1.2} distance={4} decay={2} position={[-1.2, 1.6, A + 1.6]} />
      {oda(false)}
      {yansima ? <group position={[0, 0, 0]} scale={[1, -1, 1]}>{oda(true)}</group> : null}
      <mesh geometry={zeminGeo} material={M.zemin} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 1.6]} />
      {/* ışık sütunları + tabandaki havuzlar */}
      {sutunlar.map((s, i) => {
        const m = s.a.clone().add(s.b).multiplyScalar(0.5);
        const tit = 0.75 + 0.25 * Math.sin(t * 0.7 + s.faz);
        return (
          <group key={i}>
            <mesh material={M.sutun} position={m} quaternion={q} scale={[1, 1, 1]}><cylinderGeometry args={[s.r * 1.6 * tit, s.r, s.L, 10, 1, true]} /></mesh>
            <mesh material={M.havuz} position={[s.b.x, Math.abs(s.b.x) < HAMAM.tas.r && Math.abs(s.b.z) < HAMAM.tas.r ? HAMAM.tas.h + 0.03 : 0.01, s.b.z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[s.r * 5, s.r * 3.4]} /></mesh>
          </group>
        );
      })}
      {/* halvetin tek sütunu */}
      <mesh material={M.sutun} position={[-1.3 + D.x * 1.5, 1.5, A + 1.6 + D.z * 1.5]} quaternion={q}><cylinderGeometry args={[0.2, 0.12, 3.2, 10, 1, true]} /></mesh>
      {/* buhar bulutları */}
      {bh > 0.01 ? buharlar.map((b, i) => {
        const y = ((b.y + t * b.v) % 4.2) + 0.2;
        return <sprite key={i} material={M.buhar} position={[b.x + 0.25 * Math.sin(t * 0.3 + b.f), y, b.z]} scale={[b.s, b.s * 0.7, 1]} />;
      }) : null}
    </>
  );
};
