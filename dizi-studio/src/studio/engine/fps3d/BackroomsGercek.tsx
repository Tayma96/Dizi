/* B15 gerçekçi backrooms ("Seviye 0" atmosferi, birebir hedef; fotoğraf kopyası değil, mekânın kendisi kodla kuruldu).
   İlke: karanlık DEĞİL. Işık her yerde ve tekdüze, hafif aşırı pozlanmış; uzaklık kararmaz, sarı-bej nemli pusta kaybolur.
   - Alçak asma tavan (2,6 m), T-ızgara, 2x4 floresan armatürler (gömme kasa + prizmatik kapak), bazıları sönük / yaşlı / titrek.
   - Tek tonlu sarı duvar kâğıdı, düzensiz duvar parçaları ve kapısız geçitler (labirent), kahve süpürgelik.
   - Islak halı: ıslak adalar parlak (lambalar halıda yansır).
   - Yakındaki armatürler gerçek dikdörtgen alan ışığı (RectAreaLight), uzaktakiler parlak yüzey + nem halesi.
   - Duvar diplerinde temas gölgesi şeritleri (ortam kapanması), bloom (UnrealBloomPass).
   GENEL PARAMETRELER (B15 aşama 2; yerleşim bozulmaz, tohum dizisi aynı kalır):
   - alan.bos [[x0,x1,z0,z1]]: tohumlu labirent duvarlarının atlanacağı ek boş dikdörtgenler (kendi koridorunu kurmak için).
   - alan.ek [BRDuvar]: ek duvar / kare kolon (x1,z1,x2,z2; iki eksen de farklıysa kolon).
   - olu [[x0,z0,x1,z1, taban, yumusak]]: ÖLÜ ARMATÜR BÖLGESİ. İçindeki armatürler BAŞTAN sönüktür (sönme animasyonu yok);
     bölge karanlıktır: tüm yüzeyler (duvar, halı, tavan, kasa) dünya konumuna göre taban parlaklığa iner (kenar yumusak m),
     pus rengi de bölgede ve kamera bölgedeyken koyulaşır (karanlığa bakarken sarı pus parlamaz). brKaranlik(x,z,olu): aynı
     formül JS'te (2D karakterleri bölgeye göre karartmak için: Karakter3D karanlik). */
import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { tohum } from "./doku";
import { duvarKagidi2, hali2, tavan2, kapak, hale, kapanma } from "./doku2";

RectAreaLightUniformsLib.init();

export const BR_TAVAN = 2.6;
export type BRDuvar = [number, number, number, number]; // x1,z1,x2,z2 (eksene paralel); kare kolon için iki eksen de farklı

/** Elle kurulmuş çekirdek (Ece'nin durduğu alan, z = -4 civarı) + çevresinde tohumlu labirent.
 *  Kamera bölgesi (|x| < 2, z -6..3) ve Ece'nin arkasındaki derinlik boş tutulur. */
export type BRAlan = { bos?: number[][]; ek?: BRDuvar[] };
export type BROlu = number[];   // [x0, z0, x1, z1, taban 0..1, yumusak m]
export const brYerlesim = (alan?: BRAlan): BRDuvar[] => {
  const d: BRDuvar[] = [];
  // sol uzun duvar, ortasında kapısız geçit (z -6,6..-7,6)
  d.push([-2.4, 3.0, -2.4, -6.6], [-2.4, -7.6, -2.4, -13.2]);
  // sağ ön: kısa duvar parçası (ön plan derinliği), sağda kare kolon
  d.push([2.6, 3.0, 2.6, -1.4]);
  d.push([2.0, -6.1, 2.6, -5.5]);
  // arka: Ece'nin ~6 m arkasında yarım duvar, sağında açıklık (göz derine kaçsın)
  d.push([-2.4, -11.0, -0.7, -11.0]);
  d.push([3.4, -9.0, 7.6, -9.0], [3.4, -9.0, 3.4, -13.5]);
  // kamera arkası
  d.push([-9, 3.2, 9, 3.2]);
  // tohumlu labirent (Seviye 0: düzensiz, yarım duvarlar, geçitler)
  const r = tohum(1997);
  for (let gx = -7; gx <= 7; gx++) for (let gz = -11; gz <= 1; gz++) {
    const x = gx * 2.4 + (r() - 0.5) * 0.6, z = gz * 2.4 + (r() - 0.5) * 0.6;
    const p = r(), L = 2.4 + r() * 4.2;
    // boş tutulacak dikdörtgenler (kamera alanı + Ece'nin arkasındaki derin görüş); parçanın tamamı kontrol edilir
    const kesis = (ax: number, az: number, bx: number, bz: number) => [[-2.3, 3.3, -11, 3.1], [-1.3, 2.7, -20, -11], ...(alan?.bos ?? [])].some(([x0, x1, z0, z1]) => Math.max(ax, bx) > x0 && Math.min(ax, bx) < x1 && Math.max(az, bz) > z0 && Math.min(az, bz) < z1);
    let w: BRDuvar | null = null;
    if (p < 0.24) w = [x, z, x + L, z];
    else if (p < 0.46) w = [x, z, x, z - L];
    else if (p < 0.53) w = [x - 0.3, z - 0.3, x + 0.3, z + 0.3];
    if (w && !kesis(w[0] - 0.1, w[1] - 0.1, w[2] + 0.1, w[3] + 0.1)) d.push(w);
  }
  if (alan?.ek) d.push(...alan.ek);
  return d;
};

/** armatürler: 2,4 m ızgarada (karo hizalı); bazı yuvalar boş, bazıları sönük/yaşlı/titrek */
export type Armatur = { x: number; z: number; parl: number; sicak: number; yas: number; bocek: number; sonuk: boolean; titrek: boolean; i: number };
const icinde = (o: BROlu, x: number, z: number) => x > Math.min(o[0], o[2]) && x < Math.max(o[0], o[2]) && z > Math.min(o[1], o[3]) && z < Math.max(o[1], o[3]);
const sst = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** ölü bölgelerin bir noktadaki parlaklık çarpanı (1 = aydınlık, taban = bölge içi); shader ile aynı formül */
export const brParlak = (x: number, z: number, olu?: BROlu[]) => {
  let b = 1;
  for (const o of olu ?? []) {
    const y = o[5] ?? 1.2, x0 = Math.min(o[0], o[2]), x1 = Math.max(o[0], o[2]), z0 = Math.min(o[1], o[3]), z1 = Math.max(o[1], o[3]);
    const s = sst(x0 - y, x0 + y, x) * (1 - sst(x1 - y, x1 + y, x)) * sst(z0 - y, z0 + y, z) * (1 - sst(z1 - y, z1 + y, z));
    b = Math.min(b, 1 - (1 - (o[4] ?? 0.06)) * s);
  }
  return b;
};
export const brKaranlik = (x: number, z: number, olu?: BROlu[]) => 1 - brParlak(x, z, olu);

/** ölü bölge yaması: MeshStandard/Basic malzemesine dünya konumuna bağlı karartma + pus koyulaşması (bkz. üst açıklama) */
type OluU = { uOlu: { value: THREE.Vector4[] }; uOluP: { value: THREE.Vector2[] }; uOluN: { value: number }; uKamK: { value: number } };
const oluU = (): OluU => ({ uOlu: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uOluP: { value: [0, 1, 2, 3].map(() => new THREE.Vector2(1, 1)) }, uOluN: { value: 0 }, uKamK: { value: 1 } });
export const oluYama = (U: OluU) => (sh: { uniforms: Record<string, THREE.IUniform>; vertexShader: string; fragmentShader: string }) => {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOluW;").replace("#include <project_vertex>", "#include <project_vertex>\nvOluW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform vec4 uOlu[4]; uniform vec2 uOluP[4]; uniform int uOluN; uniform float uKamK; varying vec3 vOluW;
float oluParlak(vec2 p) { float b = 1.0; for (int i = 0; i < 4; i++) { if (i >= uOluN) break; vec4 r = uOlu[i]; float y = uOluP[i].y;
  float s = smoothstep(r.x - y, r.x + y, p.x) * (1.0 - smoothstep(r.z - y, r.z + y, p.x)) * smoothstep(r.y - y, r.y + y, p.y) * (1.0 - smoothstep(r.w - y, r.w + y, p.y));
  b = min(b, 1.0 - (1.0 - uOluP[i].x) * s); } return b; }`).replace("#include <fog_fragment>", `float oluK = oluParlak(vOluW.xz);
gl_FragColor.rgb *= oluK;
#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * mix(oluK, uKamK, 0.5), fogFactor );
#endif`);
};

/** yanik [[x, z, titrek 0|1]]: ölü bölge içinde bile YANAN armatür (en yakın yuva): karanlık şeritte tek lamba (girinti vb.) */
export type BRYanik = number[];
export const brArmatur = (olu?: BROlu[], yanik?: BRYanik[]): Armatur[] => {
  const r = tohum(3131), a: Armatur[] = [];
  let i = 0;
  for (let gx = -8; gx <= 8; gx++) for (let gz = -13; gz <= 1; gz++) {
    const x = gx * 2.4 + 0.3, z = gz * 2.4 - 0.6;
    const p = r();
    if (p < 0.12) continue;   // yuva yok (düz karo)
    a.push({ x, z, parl: 0.82 + r() * 0.3, sicak: r(), yas: r() < 0.4 ? 0.3 + r() * 0.7 : 0, bocek: r() < 0.45 ? 1 + Math.floor(r() * 4) : 0, sonuk: r() < 0.06, titrek: false, i: i++ });
  }
  // Ece'nin arkasında, kadrajda kalan bir armatür titrek (balast); sağ arkada bir tanesi sönük
  const yakin = (x: number, z: number) => a.reduce((b, c) => (Math.hypot(c.x - x, c.z - z) < Math.hypot(b.x - x, b.z - z) ? c : b));
  yakin(-0.6, -8.0).titrek = true;
  const s = yakin(4.5, -7.5); s.sonuk = true;
  // ölü bölge: baştan sönük (hiç yanmamış); titreme yok
  for (const o of olu ?? []) for (const l of a) if (icinde(o, l.x, l.z)) { l.sonuk = true; l.titrek = false; }
  for (const y of yanik ?? []) { const l = yakin(y[0], y[1]); l.sonuk = false; l.titrek = !!y[2]; l.yas = Math.max(l.yas, 0.6); }
  return a;
};

const titrekDeger = (t: number, i: number) => {
  // takılan balast: çoğu zaman tam, ara ara 2-4 karelik düşüş + kısa "tık tık"
  const k = Math.floor(t * 30);
  const h = (n: number) => { const s = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return s - Math.floor(s); };
  const pencere = Math.floor(t / 2.7);
  const basla = pencere * 2.7 + h(pencere) * 1.8;
  if (t > basla && t < basla + 0.35) return h(k) > 0.45 ? 0.15 + 0.3 * h(k + 7) : 1;
  return 0.97 + 0.03 * h(k);
};

const Efekt = ({ w, h, bloom }: { w: number; h: number; bloom: number }) => {
  const { gl, scene, camera } = useThree();
  const comp = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(w, h);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), bloom, 0.35, 0.92));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, w, h, bloom]);
  useFrame(() => comp.render(), 1);
  return null;
};

export type BRGProps = {
  kam: { x: number; z: number };
  t: number;
  w: number;
  h: number;
  /** genel ışık çarpanı (sahne pozlaması ile birlikte) */
  guc?: number;
  bloom?: number;
  /** ek pratik ışık (ör. telefon ekranı): dünya konumu, renk, güç */
  ek?: { p: [number, number, number]; renk: string; guc: number } | null;
  /** yerleşim ekleri (boş dikdörtgenler, ek duvar/kolon) — bkz. üst açıklama */
  alan?: BRAlan;
  /** ölü armatür bölgeleri */
  olu?: BROlu[];
  /** ölü bölgede yanan tek tük armatürler [[x,z,titrek]] */
  yanik?: BRYanik[];
};

export const BackroomsGercek = ({ kam, t, w, h, guc = 1, bloom = 0.15, ek, alan, olu, yanik }: BRGProps) => {
  const alanK = JSON.stringify(alan ?? null), oluK = JSON.stringify([olu ?? null, yanik ?? null]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const D = useMemo(() => brYerlesim(alan), [alanK]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const A = useMemo(() => brArmatur(olu, yanik), [oluK]);
  const U = useMemo(oluU, []);
  U.uOluN.value = Math.min(4, olu?.length ?? 0);
  (olu ?? []).slice(0, 4).forEach((o, i) => { U.uOlu.value[i].set(Math.min(o[0], o[2]), Math.min(o[1], o[3]), Math.max(o[0], o[2]), Math.max(o[1], o[3])); U.uOluP.value[i].set(o[4] ?? 0.06, o[5] ?? 1.2); });
  U.uKamK.value = brParlak(kam.x, kam.z, olu);
  const M = useMemo(() => {
    const hl = hali2(1);
    const dk = duvarKagidi2();
    return {
      duvar: new THREE.MeshStandardMaterial({ map: dk, roughness: 0.88, metalness: 0 }),
      supurge: new THREE.MeshStandardMaterial({ color: "#5a4522", roughness: 0.45, metalness: 0 }),
      hali: new THREE.MeshStandardMaterial({ map: hl.renk, roughnessMap: hl.puruz, roughness: 1, bumpMap: hl.kabar, bumpScale: 0.9, metalness: 0 }),
      tavan: new THREE.MeshStandardMaterial({ map: tavan2(1), roughness: 0.96, metalness: 0 }),
      kasa: new THREE.MeshStandardMaterial({ color: "#e6e1cc", roughness: 0.4, metalness: 0.3 }),
      sonuk: new THREE.MeshStandardMaterial({ color: "#8e8a76", roughness: 0.5 }),
      hale: hale(),
      ao: kapanma(),
    };
  }, []);
  // ölü bölge yaması (bölge yoksa uOluN = 0: görüntü değişmez)
  useMemo(() => { const y = oluYama(U); for (const m of [M.duvar, M.supurge, M.hali, M.tavan, M.kasa, M.sonuk]) { m.onBeforeCompile = y; m.customProgramCacheKey = () => "brOlu"; m.needsUpdate = true; } }, [M, U]);
  const sonukYama = useMemo(() => oluYama(U), [U]);
  const kapaklar = useMemo(() => {
    const m = new Map<string, THREE.CanvasTexture>();
    for (const a of A) { const k = `${Math.round(a.yas * 4)}_${a.bocek}`; if (!m.has(k)) m.set(k, kapak(Math.round(a.yas * 4) / 4, a.bocek, 900 + m.size * 17)); }
    return m;
  }, [A]);
  // halı ve tavan dokusu dünya ölçüsünde: 2,4 m tekrar
  useLayoutEffect(() => {
    for (const tx of [M.hali.map, M.hali.roughnessMap, M.tavan.map]) tx?.repeat.set(60 / 2.4, 50 / 2.4);
    M.hali.bumpMap?.repeat.set((60 / 2.4) * 4, (50 / 2.4) * 4);
  }, [M]);
  const parl = (a: Armatur) => (a.sonuk ? 0 : a.parl * (a.titrek ? titrekDeger(t, a.i) : 1));
  const yakin = useMemo(() => A.filter((a) => !a.sonuk).map((a) => ({ a, d: Math.hypot(a.x - kam.x, a.z - kam.z) })).sort((p, q) => p.d - q.d).slice(0, 14).map((p) => p.a), [A, kam.x, kam.z]);
  const renk = (a: Armatur) => new THREE.Color().setRGB(1.0, 0.95 - 0.03 * a.sicak, 0.74 - 0.1 * a.sicak);
  return (
    <>
      <color attach="background" args={["#cbb877"]} />
      {/* nemli pus: uzak, kararmaz; sarı-bej parlaklıkta kaybolur */}
      <fogExp2 attach="fog" args={["#bba664", 0.052]} />
      {/* her yerden gelen tekdüze ışık (Seviye 0'ın gölgesiz, bunaltıcı aydınlığı); yer rengi halıdan sekme */}
      <hemisphereLight args={["#fff4cf", "#c2ad66", 1.05 * guc]} />
      {yakin.map((a) => (
        <rectAreaLight key={a.i} args={[renk(a), 7.5 * guc * parl(a), 0.6, 1.2]} position={[a.x, BR_TAVAN - 0.02, a.z]} rotation={[-Math.PI / 2, 0, 0]} />
      ))}
      {ek && ek.guc > 0.001 ? <pointLight position={ek.p} color={ek.renk} intensity={ek.guc} distance={1.6} decay={2} /> : null}
      {/* zemin ve tavan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} material={M.hali}><planeGeometry args={[60, 50]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, BR_TAVAN, -10]} material={M.tavan}><planeGeometry args={[60, 50]} /></mesh>
      {/* armatürler: gömme kasa + kapak + nem halesi */}
      {A.map((a) => {
        const b = parl(a);
        const k = `${Math.round(a.yas * 4)}_${a.bocek}`;
        return (
          <group key={a.i} position={[a.x, BR_TAVAN, a.z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.004, 0]} material={M.kasa}><planeGeometry args={[0.64, 1.24]} /></mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.008, 0]}>
              <planeGeometry args={[0.58, 1.18]} />
              {b > 0.02 ? (
                <meshBasicMaterial map={kapaklar.get(k)} color={new THREE.Color().setRGB(1.35 * b, (1.3 - 0.04 * a.sicak) * b, (1.08 - 0.14 * a.sicak) * b)} toneMapped={false} fog={false} />
              ) : (
                <meshStandardMaterial map={kapaklar.get(k)} color="#8a8572" roughness={0.6} onBeforeCompile={sonukYama} customProgramCacheKey={() => "brOlu"} />
              )}
            </mesh>
            {b > 0.02 ? (
              <sprite position={[0, -0.16, 0]} scale={[2.0, 1.4, 1]}>
                <spriteMaterial map={M.hale} color={new THREE.Color().setRGB(1, 0.94, 0.72)} opacity={0.06 * b} transparent blending={THREE.AdditiveBlending} depthWrite={false} fog />
              </sprite>
            ) : null}
          </group>
        );
      })}
      {D.map((w, i) => <Duvar key={i} w={w} M={M} />)}
    </>
  );
};

/** duvar parçası: kâğıt kaplı kutu + iki yanda süpürgelik + zeminde temas gölgesi */
const Duvar = ({ w, M }: { w: BRDuvar; M: { duvar: THREE.Material; supurge: THREE.Material; ao: THREE.Texture } }) => {
  const [x1, z1, x2, z2] = w;
  const kolon = Math.abs(x2 - x1) > 0.01 && Math.abs(z2 - z1) > 0.01;
  const yatay = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
  const kal = 0.14;
  const sx = kolon ? Math.abs(x2 - x1) : yatay ? Math.abs(x2 - x1) : kal;
  const sz = kolon ? Math.abs(z2 - z1) : yatay ? kal : Math.abs(z2 - z1);
  const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(sx, BR_TAVAN, sz);
    const uv = g.attributes.uv as THREE.BufferAttribute, pos = g.attributes.position as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(nor.getY(i)) > 0.5) continue;
      const u = Math.abs(nor.getX(i)) > 0.5 ? pos.getZ(i) + cz : pos.getX(i) + cx;
      uv.setXY(i, u / 1.06, (pos.getY(i) + BR_TAVAN / 2) / BR_TAVAN);
    }
    uv.needsUpdate = true;
    return g;
  }, [sx, sz, cx, cz]);
  const aoMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#2a200a", alphaMap: M.ao, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [M.ao]);
  const aoTav = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3a2e10", alphaMap: M.ao, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [M.ao]);
  const AOW = 0.42;
  // şeritler: kutunun dört yanında (kolon) ya da iki uzun yanında
  const yanlar: { p: [number, number]; L: number; rotY: number }[] = [];
  const ekle = (px: number, pz: number, L: number, rotY: number) => yanlar.push({ p: [px, pz], L, rotY });
  if (yatay || kolon) { ekle(cx, cz + sz / 2 + AOW / 2, sx, 0); ekle(cx, cz - sz / 2 - AOW / 2, sx, Math.PI); }
  if (!yatay || kolon) { ekle(cx + sx / 2 + AOW / 2, cz, sz, Math.PI / 2); ekle(cx - sx / 2 - AOW / 2, cz, sz, -Math.PI / 2); }
  return (
    <group>
      <mesh geometry={geo} material={M.duvar} position={[cx, BR_TAVAN / 2, cz]} />
      <mesh material={M.supurge} position={[cx, 0.05, cz]}><boxGeometry args={[sx + 0.024, 0.1, sz + 0.024]} /></mesh>
      {yanlar.map((y, i) => (
        <group key={i} position={[y.p[0], 0, y.p[1]]} rotation={[0, y.rotY, 0]}>
          {/* alfa: kenarda (duvar) koyu -> uzakta saydam. Düzlem yerel +z = duvardan uzaklaşma */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={aoMat}><planeGeometry args={[y.L + AOW * 0.6, AOW]} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, Math.PI]} position={[0, BR_TAVAN - 0.004, 0]} material={aoTav}><planeGeometry args={[y.L + AOW * 0.6, AOW * 0.8]} /></mesh>
        </group>
      ))}
    </group>
  );
};

export { Efekt as BREfekt };
