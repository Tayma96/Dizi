/* =====================================================================================
 * SOKAK80: 1980'ler İstanbul ara sokağı, sabah (özgün kurgu; GENEL ve parametreli). B16'da yazıldı.
 *  - Sokak x ekseni boyunca: Arnavut kaldırımı yol (z ±YOL), iki yanda bordürlü kaldırım, cephe çizgisi z ±CEP.
 *  - Apartmanlar (4–6 kat, pastel kireç sıva, pencere ızgarası, tül perde/panjur, balkon, cumba), zemin katta dükkânlar
 *    (uydurma tabela, vitrin, çizgili tente), hamam yapısı (taş cephe, küçük kubbe, ahşap çift kanat kapı, tabela) kuzey yüzde x≈0.
 *  - Elektrik direkleri + sarkık teller, çamaşır ipi; sabah güneşi (doğudan alçak, sıcak), gökyüzü dolgusu (soğuk), hafif pus.
 *  - ARAÇLAR (Arac80): yan profil kalıbından çekilmiş dönem otomobilleri (marka/logo YOK): "s131" (köşeli sedan; taksi süslü),
 *    "sahin" (aynı gövde, farklı ızgara), "anadol" (fastback), "m124" (küçük köşeli sedan; egzoz dumanı), "dolmus" (büyük yuvarlak
 *    50'ler Amerikan, kanatlı, iki renk, DOLMUŞ levhası). Hareket: x [[T, x]] (doğrusal), şerit z, tekerlek döner.
 *  <Sokak80 t araclar={[{tip, renk, x, z, yon, taksi, duman}]} tabelalar={["BAKKAL", ...]} />
 *  SOKAK: yerleşim sabitleri. SOKAK_KARAKTER_ISIK: güneşli sabah (sıcak anahtar, soğuk gök dolgusu).
 * ===================================================================================== */
import { useMemo } from "react";
import * as THREE from "three";
import { kaldirim, cephe, tabela, siva, ahsap, mermer } from "./doku4";
import { radyal } from "./doku3";
import { tohum } from "./doku";
import { kfL, type KF } from "../anahtar";
import type { KarakterIsik } from "../isik";

const YOL = 3.2, CEP = 5.0, BOR = 0.14;
export const SOKAK = { YOL, CEP, BOR, hamamX: 0, hamamKapi: [0, CEP] as [number, number], gunes: [0.75, 0.55, -0.35] as [number, number, number] };

export const SOKAK_KARAKTER_ISIK: Omit<KarakterIsik, "anahtar"> & { anahtar: Omit<NonNullable<KarakterIsik["anahtar"]>, "kaynak"> } = {
  anahtar: { renk: "#fff0d8", guc: 0.55, yumusak: 1.6, genis: 0.9, golge: "#6e6a78" },
  dolgu: 0.7,
  sekme: { aci: 90, renk: "#d8ccb8", guc: 0.2 },
  kenar: { aci: -100, renk: "#ffe8c8", guc: 0.35 },
  hacim: 0.12,
  ortam: "#dfe6ee",
};

/* ---------------------------------------------------------------- ARAÇLAR */
type Profil = { L: number; W: number; p: [number, number][]; cam: [number, number, number, number]; teker: number };
// p: yan profil (x boyuna 0..L, y yukarı); cam: [kaput sonu i, tavan başı i, tavan sonu i, bagaj başı i]
const PROFIL: Record<string, Profil> = {
  s131: { L: 4.25, W: 1.64, teker: 0.29, cam: [3, 4, 5, 6], p: [[0, 0.3], [0, 0.72], [0.05, 0.78], [1.15, 0.84], [1.75, 1.36], [2.95, 1.37], [3.5, 0.88], [4.2, 0.86], [4.25, 0.72], [4.25, 0.3]] },
  sahin: { L: 4.3, W: 1.65, teker: 0.29, cam: [3, 4, 5, 6], p: [[0, 0.3], [0, 0.74], [0.05, 0.8], [1.15, 0.85], [1.72, 1.37], [2.98, 1.38], [3.52, 0.9], [4.25, 0.88], [4.3, 0.72], [4.3, 0.3]] },
  anadol: { L: 4.2, W: 1.6, teker: 0.28, cam: [3, 4, 5, 6], p: [[0, 0.3], [0, 0.66], [0.06, 0.72], [1.2, 0.76], [1.8, 1.3], [2.55, 1.32], [3.95, 0.86], [4.15, 0.82], [4.2, 0.66], [4.2, 0.3]] },
  m124: { L: 4.04, W: 1.61, teker: 0.28, cam: [3, 4, 5, 6], p: [[0, 0.3], [0, 0.74], [0.05, 0.8], [0.95, 0.84], [1.5, 1.4], [2.75, 1.4], [3.25, 0.9], [4.0, 0.88], [4.04, 0.74], [4.04, 0.3]] },
  dolmus: { L: 5.2, W: 1.95, teker: 0.36, cam: [3, 4, 5, 6], p: [[0, 0.36], [0.02, 0.86], [0.2, 0.96], [1.6, 0.98], [2.1, 1.52], [3.4, 1.53], [3.95, 1.0], [5.0, 1.04], [5.2, 0.9], [5.18, 0.36]] },
};

export type AracP = { tip: keyof typeof PROFIL | string; renk: string; x: KF; z: number; yon?: 1 | -1; taksi?: boolean; duman?: boolean; tavan?: string };

const levha = (yazi: string, zemin: string, renk: string) => tabela(yazi, zemin, renk, 512, 128);

const Arac80 = ({ a, t, M }: { a: AracP; t: number; M: Record<string, THREE.Material | THREE.Texture> }) => {
  const P = PROFIL[a.tip] ?? PROFIL.s131;
  const gov = useMemo(() => {
    const s = new THREE.Shape(P.p.map(([x, y]) => new THREE.Vector2(x - P.L / 2, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: P.W - 0.16, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 3, curveSegments: 4 });
    g.translate(0, 0, -(P.W - 0.16) / 2);
    return g;
  }, [P]);
  const camlar = useMemo(() => {
    const [k, r0, r1, b] = P.cam, p = P.p.map(([x, y]) => [x - P.L / 2, y] as [number, number]);
    const yan = new THREE.Shape([new THREE.Vector2(p[k][0] + 0.12, p[k][1] + 0.05), new THREE.Vector2(p[r0][0] + 0.02, p[r0][1] - 0.05), new THREE.Vector2(p[r1][0] - 0.02, p[r1][1] - 0.05), new THREE.Vector2(p[b][0] - 0.12, p[b][1] + 0.05)]);
    const quad = (a1: [number, number], a2: [number, number]) => {
      const g = new THREE.BufferGeometry();
      const w = P.W / 2 - 0.02;
      g.setAttribute("position", new THREE.Float32BufferAttribute([a1[0], a1[1], -w, a1[0], a1[1], w, a2[0], a2[1], w, a1[0], a1[1], -w, a2[0], a2[1], w, a2[0], a2[1], -w], 3));
      g.computeVertexNormals();
      return g;
    };
    const on = quad([p[k][0] - 0.0, p[k][1] + 0.08], [p[r0][0] - 0.06, p[r0][1] + 0.02]);
    const arka = quad([p[r1][0] + 0.06, p[r1][1] + 0.02], [p[b][0] + 0.0, p[b][1] + 0.08]);
    return { yan: new THREE.ShapeGeometry(yan), on, arka };
  }, [P]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: a.renk, roughness: 0.35, metalness: 0.25 }), [a.renk]);
  const x = kfL(a.x, t, [0])[0];
  const dx = kfL(a.x, t + 0.05, [0])[0] - x;
  const yon = a.yon ?? (dx >= 0 ? 1 : -1);
  const don = (x / P.teker) * (yon > 0 ? -1 : 1);
  const tekerler = [P.L / 2 - 0.85, -P.L / 2 + 0.82];
  const egz = a.duman ? Array.from({ length: 22 }, (_, i) => {
    const t0 = Math.floor(t / 0.18) * 0.18 - i * 0.18, yas = t - t0;
    if (yas < 0 || yas > 3.2) return null;
    const ex = kfL(a.x, t0, [0])[0] - yon * (P.L / 2 + 0.15);
    const s = 0.35 + yas * 0.7;
    return <sprite key={i} material={M.duman as THREE.SpriteMaterial} position={[ex - yon * yas * 0.3, 0.3 + yas * 0.35, a.z + 0.4 + yas * 0.1]} scale={[s, s * 0.8, 1]} />;
  }) : null;
  const camMat = M.cam as THREE.Material, krom = M.krom as THREE.Material;
  return (
    <>
      <group position={[x, 0, a.z]} rotation={[0, yon > 0 ? 0 : Math.PI, 0]}>
        <mesh geometry={gov} material={mat} />
        {a.tavan ? <mesh position={[0.1, P.p[P.cam[1]][1] + 0.01, 0]}><boxGeometry args={[1.1, 0.02, P.W - 0.1]} /><meshStandardMaterial color={a.tavan} roughness={0.4} /></mesh> : null}
        {[-1, 1].map((s) => <mesh key={s} geometry={camlar.yan} material={camMat} position={[0, 0, s * (P.W / 2 + 0.005)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[s > 0 ? 1 : -1, 1, 1]} />)}
        <mesh geometry={camlar.on} material={camMat} />
        <mesh geometry={camlar.arka} material={camMat} />
        {/* tamponlar, farlar, stoplar */}
        {[-1, 1].map((s) => <mesh key={`t${s}`} material={krom} position={[s * (P.L / 2 + 0.06), 0.4, 0]}><boxGeometry args={[0.08, 0.1, P.W + 0.04]} /></mesh>)}
        {[-1, 1].map((s) => (
          <group key={`f${s}`}>
            {a.tip === "m124" || a.tip === "dolmus" ? <mesh material={M.far as THREE.Material} position={[P.L / 2 + 0.07, 0.66, s * (P.W / 2 - 0.25)]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 0.04, 14]} /></mesh>
              : <mesh material={M.far as THREE.Material} position={[P.L / 2 + 0.07, 0.62, s * (P.W / 2 - 0.27)]}><boxGeometry args={[0.04, 0.13, 0.3]} /></mesh>}
            <mesh material={M.stop as THREE.Material} position={[-P.L / 2 - 0.07, 0.68, s * (P.W / 2 - 0.22)]}><boxGeometry args={[0.04, 0.12, 0.26]} /></mesh>
          </group>
        ))}
        <mesh material={(a.tip === "sahin" ? M.izgaraK : M.izgara) as THREE.Material} position={[P.L / 2 + 0.075, 0.6, 0]}><boxGeometry args={[0.03, 0.14, P.W * 0.45]} /></mesh>
        <mesh material={M.plaka as THREE.Material} position={[P.L / 2 + 0.1, 0.4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.52, 0.12]} /></mesh>
        {a.taksi ? (
          <group>
            {[-1, 1].map((s) => <mesh key={s} material={M.dama as THREE.Material} position={[0, 0.62, s * (P.W / 2 + 0.006)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[P.L * 0.9, 0.09]} /></mesh>)}
            <mesh material={M.taksi as THREE.Material} position={[0.2, P.p[P.cam[1]][1] + 0.12, 0]}><boxGeometry args={[0.18, 0.18, 0.62]} /></mesh>
          </group>
        ) : null}
        {a.tip === "dolmus" ? <mesh material={M.dolmus as THREE.Material} position={[0.1, P.p[P.cam[1]][1] + 0.14, 0]}><boxGeometry args={[0.2, 0.22, 0.9]} /></mesh> : null}
        {tekerler.map((tx) => [-1, 1].map((s) => (
          <group key={`${tx}${s}`} position={[tx, P.teker, s * (P.W / 2 - 0.02)]} rotation={[0, 0, don]}>
            <mesh material={M.lastik as THREE.Material} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[P.teker, P.teker, 0.2, 18]} /></mesh>
            <mesh material={krom} position={[0, 0, s * 0.105]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[P.teker * 0.55, P.teker * 0.55, 0.01, 14]} /></mesh>
            <mesh material={M.lastik as THREE.Material} position={[P.teker * 0.3, 0, s * 0.11]}><boxGeometry args={[0.05, 0.05, 0.01]} /></mesh>
          </group>
        )))}
        {/* gövde altı gölge */}
        <mesh material={M.altGolge as THREE.Material} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><planeGeometry args={[P.L + 0.6, P.W + 0.5]} /></mesh>
      </group>
      {egz}
    </>
  );
};

/* ---------------------------------------------------------------- SOKAK */
const DUKKAN = ["BAKKAL", "KAHVEHANE", "BERBER", "TERZİ", "KIRTASİYE", "MANAV", "LOKANTA", "ŞARKÜTERİ", "SAATÇİ", "TUHAFİYE", "FIRIN", "ELEKTRİKÇİ"];
const RENK = ["#d8c49a", "#c9b8a2", "#b9c7b0", "#d9b7a4", "#e2d6bc", "#a9b8c0", "#cdb48c", "#d6c8b4", "#bfae96", "#c4cfc4"];

/** tabelaYer: [[x, zİşaret(+1 kuzey / −1 güney), yazı]] -> o x'i içeren dükkânın tabelası; pencereler: [[x, yAlt, zİşaret]] açık pencere (karakter sarkar);
 *  sandalyeler: [[x, z, yaw°]] hasır kahve/esnaf sandalyesi (oturan karakter: q.otur, taban 0; oturak 0,45 m) */
export type SokakProps = { t: number; araclar?: AracP[]; tabelalar?: string[]; hamamBuhar?: number; hamamKapi?: number; tabelaYer?: [number, number, string][]; pencereler?: number[][]; sandalyeler?: number[][] };

export const Sokak80 = ({ t, araclar = [], tabelalar = DUKKAN, hamamBuhar = 0.6, hamamKapi = 0, tabelaYer = [], pencereler = [], sandalyeler = [] }: SokakProps) => {
  const B = useMemo(() => {
    const r = tohum(33);
    const binalar: { x: number; w: number; z: number; kat: number; renk: string; cep: THREE.Texture; dukkan: string; tente: string; balkon: boolean; cumba: boolean }[] = [];
    for (const z of [CEP, -CEP]) {
      let x = -44;
      let i = 0;
      while (x < 44) {
        const w = 6 + Math.floor(r() * 4);
        const hamam = z > 0 && x < 2 && x + w > -2;
        if (hamam) { x = 4.5; continue; }   // hamamın yeri (x −4,5..4,5) boş bırakılır
        const kat = 3 + Math.floor(r() * 3), renk = RENK[Math.floor(r() * RENK.length)];
        binalar.push({ x: x + w / 2, w, z, kat, renk, cep: cephe(100 + binalar.length, renk, kat, Math.max(2, Math.round(w / 2.6))), dukkan: tabelalar[(i + (z > 0 ? 0 : 5)) % tabelalar.length], tente: r() < 0.5 ? "#b8322c" : r() < 0.5 ? "#2a6a4a" : "#c8902a", balkon: r() < 0.5, cumba: r() < 0.3 });
        x += w + 0.05;
        i++;
        if (z > 0 && x > -4.5 && x < 4.5) x = 4.55;
      }
    }
    for (const [x, zs, yazi] of tabelaYer) { const b = binalar.find((b) => Math.sign(b.z) === Math.sign(zs) && Math.abs(b.x - x) <= b.w / 2); if (b) b.dukkan = yazi; }
    const tab = binalar.map((b) => tabela(b.dukkan, ["#1e3a6a", "#6a1e1e", "#1e5a3a", "#2a2a2a", "#e8d8a8"][b.dukkan.length % 5], b.dukkan.length % 5 === 4 ? "#2a1e14" : "#f4ecd8"));
    const tente = (renk: string) => {
      const c = document.createElement("canvas"); c.width = 128; c.height = 16; const g = c.getContext("2d")!;
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f2ece0" : renk; g.fillRect(i * 16, 0, 16, 16); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true; return tx;
    };
    const dama = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 16; const g = c.getContext("2d")!; for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#111" : "#f2f2f2"; g.fillRect(i * 8, j * 8, 8, 8); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.needsUpdate = true; return tx; })();
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
    return {
      binalar, tab, tenteler: binalar.map((b) => std({ map: tente(b.tente), roughness: 0.9, side: THREE.DoubleSide })),
      M: {
        yol: std({ map: (() => { const k = kaldirim(11); k.repeat.set(30, 2.5); return k; })(), roughness: 0.75 }),
        kaldirim: std({ map: (() => { const k = mermer(41, 6, [176, 172, 164], "#6a665e"); k.repeat.set(20, 1); return k; })(), roughness: 0.9, color: "#cfc8bc" }),
        bordur: std({ color: "#9a948a" }),
        yan: std({ color: "#b8ab96" }),
        vitrin: new THREE.MeshStandardMaterial({ color: "#2a3036", roughness: 0.08, metalness: 0.5 }),
        dukkanIc: new THREE.MeshBasicMaterial({ color: "#4a3a2a" }),
        tas: std({ map: (() => { const k = siva(61, [196, 184, 160], 0.8); k.repeat.set(4, 2); return k; })() }),
        kubbe: std({ color: "#8a8a8e", roughness: 0.6, metalness: 0.3 }),
        ahsap: std({ map: ahsap(9) }),
        hasir: std({ color: "#c8a868", roughness: 0.95 }),
        direk: std({ color: "#5a4a3a" }),
        tel: new THREE.MeshBasicMaterial({ color: "#1a1a1a" }),
        balkon: std({ color: "#d8d0c4" }), demir: std({ color: "#2a2a2a", metalness: 0.5, roughness: 0.5 }),
        buhar: new THREE.SpriteMaterial({ map: radyal(), color: "#f4f2ee", transparent: true, opacity: 0.25, depthWrite: false }),
        hamamTab: new THREE.MeshBasicMaterial({ map: tabela("ÇİFTE KURNA HAMAMI", "#f0e6cc", "#3a2414", 1024, 160, true), toneMapped: false, color: "#d8ceb8" }),
        camasir: [std({ color: "#e8e0d0", side: THREE.DoubleSide }), std({ color: "#7a9ac8", side: THREE.DoubleSide }), std({ color: "#c8504a", side: THREE.DoubleSide })],
      },
      AM: {
        cam: new THREE.MeshStandardMaterial({ color: "#1e2830", roughness: 0.05, metalness: 0.6, side: THREE.DoubleSide }),
        krom: new THREE.MeshStandardMaterial({ color: "#d8dce0", roughness: 0.15, metalness: 1 }),
        far: new THREE.MeshStandardMaterial({ color: "#fff8e0", emissive: "#fff4d0", emissiveIntensity: 0.25 }),
        stop: new THREE.MeshStandardMaterial({ color: "#b81818", emissive: "#6a0808", emissiveIntensity: 0.3 }),
        izgara: new THREE.MeshStandardMaterial({ color: "#2a2a2a", metalness: 0.6, roughness: 0.4 }),
        izgaraK: new THREE.MeshStandardMaterial({ color: "#8a8e92", metalness: 0.8, roughness: 0.3 }),
        lastik: new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.9 }),
        plaka: new THREE.MeshBasicMaterial({ map: levha("34 KT 817", "#111", "#f2f2f2") }),
        dama: new THREE.MeshBasicMaterial({ map: dama }),
        taksi: new THREE.MeshBasicMaterial({ map: levha("TAKSİ", "#e8c020", "#111") }),
        dolmus: new THREE.MeshBasicMaterial({ map: levha("DOLMUŞ", "#f2f2f2", "#1a1a1a") }),
        altGolge: new THREE.MeshBasicMaterial({ map: radyal(), color: "#000", transparent: true, opacity: 0.55, depthWrite: false }),
        duman: new THREE.SpriteMaterial({ map: radyal(), color: "#3a3a3c", transparent: true, opacity: 0.3, depthWrite: false }),
      },
    };
  }, [tabelalar, JSON.stringify(tabelaYer)]);
  const { M, AM } = B;
  const G = new THREE.Vector3(...SOKAK.gunes).normalize();
  return (
    <>
      <color attach="background" args={["#cfdde6"]} />
      <fogExp2 attach="fog" args={["#d8e0e2", 0.014]} />
      <hemisphereLight args={["#dbe8f4", "#a89a84", 1.05]} />
      <ambientLight color="#f0ece4" intensity={0.25} />
      <directionalLight color="#ffe6c4" intensity={2.1} position={[G.x * 30, G.y * 30, G.z * 30]} />
      {/* yol + kaldırımlar */}
      <mesh material={M.yol} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[120, 2 * YOL]} /></mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh material={M.kaldirim} position={[0, BOR / 2, s * (YOL + (CEP - YOL) / 2)]}><boxGeometry args={[120, BOR, CEP - YOL]} /></mesh>
          <mesh material={M.bordur} position={[0, BOR / 2, s * (YOL + 0.08)]}><boxGeometry args={[120, BOR + 0.01, 0.16]} /></mesh>
        </group>
      ))}
      {/* binalar */}
      {B.binalar.map((b, i) => {
        const s = Math.sign(b.z), H = 3.3 + b.kat * 3, cz = b.z + s * 5;
        const yuz = b.z;   // cephe düzlemi
        return (
          <group key={i}>
            <mesh material={M.yan} position={[b.x, H / 2, cz]}><boxGeometry args={[b.w, H, 10]} /></mesh>
            <mesh position={[b.x, 3.3 + (b.kat * 3) / 2, yuz - s * 0.01]} rotation={[0, s > 0 ? Math.PI : 0, 0]}><planeGeometry args={[b.w, b.kat * 3]} /><meshStandardMaterial map={b.cep} roughness={0.9} /></mesh>
            {/* çatı saçağı */}
            <mesh material={M.balkon} position={[b.x, H + 0.1, yuz - s * 0.25]}><boxGeometry args={[b.w + 0.1, 0.2, 0.6]} /></mesh>
            {/* zemin kat dükkân: vitrin, kapı, tabela, tente */}
            <mesh material={M.balkon} position={[b.x, 1.65, yuz - s * 0.02]} rotation={[0, s > 0 ? Math.PI : 0, 0]}><planeGeometry args={[b.w, 3.3]} /></mesh>
            <mesh material={M.vitrin} position={[b.x - b.w * 0.12, 1.25, yuz - s * 0.04]} rotation={[0, s > 0 ? Math.PI : 0, 0]}><planeGeometry args={[b.w * 0.55, 1.8]} /></mesh>
            <mesh material={M.dukkanIc} position={[b.x + b.w * 0.3, 1.05, yuz - s * 0.03]} rotation={[0, s > 0 ? Math.PI : 0, 0]}><planeGeometry args={[1.0, 2.1]} /></mesh>
            <mesh position={[b.x, 2.65, yuz - s * 0.06]} rotation={[0, s > 0 ? Math.PI : 0, 0]}><planeGeometry args={[b.w * 0.8, b.w * 0.8 * 0.1875]} /><meshBasicMaterial map={B.tab[i]} toneMapped={false} color="#e8e2d6" /></mesh>
            <mesh material={B.tenteler[i]} position={[b.x, 2.25, yuz - s * 0.55]} rotation={[s * (-Math.PI / 2 - 0.45), 0, 0]}><planeGeometry args={[b.w * 0.9, 1.2]} /></mesh>
            {/* balkonlar / cumba */}
            {b.balkon ? Array.from({ length: b.kat - 1 }, (_, k) => (
              <group key={k} position={[b.x + b.w * 0.18, 3.3 + 3 * (k + 1), yuz - s * 0.5]}>
                <mesh material={M.balkon}><boxGeometry args={[b.w * 0.45, 0.14, 1.0]} /></mesh>
                <mesh material={M.demir} position={[0, 0.5, -s * 0.5]}><boxGeometry args={[b.w * 0.45, 0.04, 0.04]} /></mesh>
                {Array.from({ length: 9 }, (_, j) => <mesh key={j} material={M.demir} position={[-b.w * 0.22 + (j * b.w * 0.45) / 8, 0.26, -s * 0.5]}><boxGeometry args={[0.025, 0.48, 0.025]} /></mesh>)}
              </group>
            )) : null}
            {b.cumba ? <mesh material={M.yan} position={[b.x - b.w * 0.2, 6.3 + (b.kat - 1) * 1.5, yuz - s * 0.45]}><boxGeometry args={[b.w * 0.35, (b.kat - 1) * 3, 0.9]} /></mesh> : null}
          </group>
        );
      })}
      {/* HAMAM YAPISI (kuzey, x −4,5..4,5): taş cephe, küçük kubbe, ahşap çift kanat kapı, tabela, kapıdan sızan buhar */}
      <group>
        <mesh material={M.tas} position={[0, 2.6, CEP + 4]}><boxGeometry args={[9, 5.2, 8]} /></mesh>
        <mesh material={M.kubbe} position={[0, 5.2, CEP + 4]}><sphereGeometry args={[3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh material={M.hamamTab} position={[0, 3.05, CEP - 0.03]} rotation={[0, Math.PI, 0]}><planeGeometry args={[3.6, 0.56]} /></mesh>
        <mesh material={M.dukkanIc} position={[0, 1.15, CEP - 0.01]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.5, 2.3]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.75, 0, CEP - 0.04]} rotation={[0, s * (hamamKapi * Math.PI) / 180, 0]}>
            <mesh material={M.ahsap} position={[-s * 0.37, 1.15, 0]}><boxGeometry args={[0.74, 2.28, 0.06]} /></mesh>
          </group>
        ))}
        {/* basamaklar */}
        <mesh material={M.bordur} position={[0, 0.07 + BOR, CEP - 0.35]}><boxGeometry args={[2.2, 0.14, 0.7]} /></mesh>
        {hamamBuhar > 0.01 ? Array.from({ length: 10 }, (_, i) => {
          const u = ((t * 0.25 + i / 10) % 1);
          return <sprite key={i} material={M.buhar} position={[(i % 3 - 1) * 0.35 + 0.2 * Math.sin(t + i), 1.0 + u * 3, CEP - 0.4 - u * 0.8]} scale={[0.8 + u * 1.6, 0.8 + u * 1.2, 1]} />;
        }) : null}
      </group>
      {/* elektrik direkleri + teller (güney kaldırım) ve çamaşır ipi */}
      {[-24, -10, 4, 18, 32].map((x) => (
        <group key={x}>
          <mesh material={M.direk} position={[x, 3.6, -(CEP - 0.5)]}><cylinderGeometry args={[0.09, 0.12, 7.2, 8]} /></mesh>
          <mesh material={M.direk} position={[x, 6.9, -(CEP - 0.5)]}><boxGeometry args={[0.08, 0.08, 1.2]} /></mesh>
        </group>
      ))}
      {[-0.55, 0, 0.55].map((dz) => [-24, -10, 4, 18].map((x) => {
        const n = 6, pts: THREE.Vector3[] = [];
        for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector3(x + 14 * u, 6.95 - 0.45 * 4 * u * (1 - u), -(CEP - 0.5) + dz)); }
        return <mesh key={`${x}${dz}`} material={M.tel}><tubeGeometry args={[new THREE.CatmullRomCurve3(pts), 12, 0.012, 4, false]} /></mesh>;
      }))}
      {/* çamaşır ipi: güneydeki iki pencere arası, üstünde çamaşırlar */}
      <group position={[-12, 9.5, -CEP + 0.6]}>
        <mesh material={M.tel} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 5, 4]} /></mesh>
        {[-1.8, -1.0, -0.2, 0.7, 1.6].map((x, i) => <mesh key={i} material={M.camasir[i % 3]} position={[x, -0.35, 0]} rotation={[0, 0.1 * Math.sin(t * 1.3 + i), 0.04 * Math.sin(t * 2 + i)]}><planeGeometry args={[0.6, 0.7]} /></mesh>)}
      </group>
      {/* açık pencereler: koyu iç, çerçeve, denizlik, açık kanatlar */}
      {pencereler.map(([x, y, zs], i) => {
        const s = Math.sign(zs), z = s * CEP - s * 0.03;
        return (
          <group key={`p${i}`} position={[x, y, z]} rotation={[0, s > 0 ? Math.PI : 0, 0]}>
            <mesh material={M.dukkanIc} position={[0, 0.75, -0.005]}><planeGeometry args={[1.0, 1.5]} /></mesh>
            <mesh material={M.balkon} position={[0, -0.04, 0.08]}><boxGeometry args={[1.25, 0.1, 0.22]} /></mesh>
            {[-1, 1].map((k) => <mesh key={k} material={M.balkon} position={[k * 0.55, 0.75, 0.02]}><boxGeometry args={[0.1, 1.6, 0.06]} /></mesh>)}
            <mesh material={M.balkon} position={[0, 1.55, 0.02]}><boxGeometry args={[1.2, 0.1, 0.06]} /></mesh>
            {[-1, 1].map((k) => <mesh key={`k${k}`} material={M.ahsap} position={[k * 0.88, 0.75, 0.18]} rotation={[0, k * 1.1, 0]}><boxGeometry args={[0.5, 1.45, 0.03]} /></mesh>)}
          </group>
        );
      })}
      {/* hasır sandalyeler: ahşap iskelet, hasır oturak, iki çubuklu arkalık */}
      {sandalyeler.map(([x, z, y], i) => (
        <group key={`s${i}`} position={[x, 0, z]} rotation={[0, (y * Math.PI) / 180, 0]}>
          <mesh material={M.hasir} position={[0, 0.44, 0]}><boxGeometry args={[0.42, 0.035, 0.4]} /></mesh>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], j) => <mesh key={j} material={M.ahsap} position={[a * 0.19, b > 0 ? 0.22 : 0.45, b * 0.18]}><boxGeometry args={[0.035, b > 0 ? 0.44 : 0.9, 0.035]} /></mesh>)}
          {[0.68, 0.82].map((h) => <mesh key={h} material={M.ahsap} position={[0, h, -0.18]}><boxGeometry args={[0.38, 0.05, 0.025]} /></mesh>)}
        </group>
      ))}
      {araclar.map((a, i) => <Arac80 key={i} a={a} t={t} M={AM as unknown as Record<string, THREE.Material>} />)}
    </>
  );
};
