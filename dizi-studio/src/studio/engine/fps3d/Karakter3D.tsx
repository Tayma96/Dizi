/* =====================================================================================
 * KARAKTER3D: 2D rig karakterini (Inserts16 karakter(), cast.json'daki HER id) 3D sahneye oturtur. Bölümden bağımsız.
 * B15'te (fps16 EceBR16) yazıldı, genelleştirildi.
 *
 *  <Karakter3D k W H t f fps t0 id w q lambalar ... />
 *    k: Sahne3D kamerası (Kam); w: ayağın dünya noktası [x, z] (y = 0 zemin); boy: karakter boyu (m, varsayılan 1,62)
 *    q: karakter() anahtarları (SAHNE zamanında: duygu, bak, elL/elR, tutR, diz, yuru, konus, ...); `yer` verilmez, burada hesaplanır.
 *    Ölçek: dünya boyu izdüşümünden: size = (ayak.y − tepe.y) / 0.8226  (rig: 1,62 m = 0,8226·size px).
 *    Işık: lambalar[] içinden ayağa EN YAKIN lamba anahtar ışığı olur (kaynak ekrana izdüşer, gölge yönü doğru düşer);
 *          isik (KarakterIsik kısmi) hazır ayarı ezer. pratik: el/yüz önündeki pratik ışık (telefon ekranı, çakmak) kenar2 olarak.
 *    Pus: uzaklığa göre pus rengi karakterin üstüne bindirilir (sis içindeki 3D ile aynı yoğunluk: pusK); uzak plan bulanıklığı otomatik.
 *    ekle(a): gövde ile ön katman arasına çizilen ek (kemerdeki fener vb.); a = { ayak, size } ekran px.
 *    golge: zemine düşen gölge (DusenGolge ayarı); false -> yok.
 *
 *    GÖRÜNÜŞ (kamera-karakter açısı, otomatik): q.govdeYon [[t, yaw°]] karakterin dünyadaki gövde yönü (Kamera3D yaw kuralı: 0 = −z'ye bakar,
 *      + = sola). Kameradan karaktere bakışla gövde yönü arasındaki açıdan: baş (rig yaw) ve göz karakterin baktığı yana döner,
 *      gövde yatayda daralır (3/4). Baş gövdeden 0,2 sn ÖNCE döner (önce göz, sonra baş, sonra gövde). 2D rig yalnız ön ve 3/4
 *      çizebilir: |açı| > 55° (profil/sırt) KISITLANIR ve gorunusUyar() ile raporlanır -> çekim planında kaçının (ya da kd2 iskeletine geçin).
 *    SIRT: yüzü kapalı karakterler (cast'ta koruyucu başlık) kamera arkalarına geçince (açı > ~110°) sırt çizilir (q.sirt otomatik).
 *    ortu: [[x,z],[x,z]] kapı/geçit pervazları: karakter duvar düzleminin KAMERAYA GÖRE ÖTE yanındaysa yalnız iki pervazın ekran
 *      izdüşümü arasında görünür (2D katman duvarın arkasından taşmaz; geçitten çıkış/giriş). Ayak çizgiye göre taraf belirlenir.
 *    karanlik: 0..1 (ölü armatür bölgesi, brKaranlik): karakter karartılır, düşen gölge silinir; arkadan aydınlık alan varsa siluet okunur.
 *  brLambalar(olu), BR_KARAKTER_ISIK: Seviye 0 backrooms (BackroomsGercek) hazır ayarı.
 *  dunyaOlcek(k, W, H, w, boy): ayak noktası + rig size (kadraj hesabı, eşya yerleşimi için).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Kam } from "./Kamera3D";
import { izdus } from "./BRTest";
import { brArmatur, BR_TAVAN, type BROlu, type BRYanik } from "./BackroomsGercek";
import CAST from "../../cast.json";
import { karakter } from "../Inserts16";
import { Aydinlat, DusenGolge, type KarakterIsik } from "../isik";
import { kf, type Prm, type V2 } from "../anahtar";

export type Lamba3D = { x: number; y: number; z: number };

export const brLambalar = (olu?: BROlu[], yanik?: BRYanik[]): Lamba3D[] => brArmatur(olu, yanik).filter((l) => !l.sonuk).map((l) => ({ x: l.x, y: BR_TAVAN, z: l.z }));

/** backrooms: sarımsı floresan tavan, halıdan sekme, pus sarı */
export const BR_KARAKTER_ISIK: Omit<KarakterIsik, "anahtar"> & { anahtar: Omit<NonNullable<KarakterIsik["anahtar"]>, "kaynak"> } = {
  anahtar: { renk: "#fff2cc", guc: 0.6, yumusak: 1.8, genis: 0.9, golge: "#8a7a52" },
  dolgu: 0.72,
  sekme: { aci: 90, renk: "#d8c27a", guc: 0.32 },
  kenar: { aci: -100, renk: "#fff0c4", guc: 0.22 },
  hacim: 0.25,
  ortam: "#ddd0a2",
};

export const dunyaOlcek = (k: Kam, W: number, H: number, w: V2, boy = 1.62) => {
  const P = izdus(k, W, H);
  const a = P([w[0], 0, w[1]]), b = P([w[0], boy, w[1]]);
  return { ayak: a.s, d: a.d, size: (a.s[1] - b.s[1]) / (0.8226 * (boy / 1.62)) };
};

let SAYAC = 0;
const D2R = Math.PI / 180;
const UYARILAN = new Set<string>();
/** 2D rig'in çizemediği açı (profil > 55° ya da sırt): bir kez konsola yazar (kareler.mjs --denetim çıktısında görünür) */
export const gorunusUyar = (id: string, t: number, s: number, c: number) => {
  const k = `${id}@${Math.round(t)}`;
  if (UYARILAN.has(k)) return;
  UYARILAN.add(k);
  console.warn(`GÖRÜNÜŞ: ${id} t=${t.toFixed(2)} açı=${((Math.atan2(s, c) * 180) / Math.PI).toFixed(0)}° (2D rig yalnız ön/3-4; plan açısını değiştir)`);
};

export const Karakter3D: React.FC<{
  k: Kam; W: number; H: number; t: number; f: number; fps: number; t0: number;
  id: string; w: V2; q: Prm; boy?: number;
  lambalar?: Lamba3D[]; isik?: Partial<KarakterIsik>; hazir?: typeof BR_KARAKTER_ISIK;
  pratik?: { renk?: string; guc: number; ofset?: V2 };
  pus?: { renk: string; k: number; ust?: number } | false;
  blur?: number; uzakBlur?: [number, number];
  golge?: React.ComponentProps<typeof DusenGolge>["ayar"] | false;
  ekle?: (a: { ayak: V2; size: number }) => React.ReactNode;
  /** ek, ön katmanın (kc.on: önlük, kollar) da üstünde çizilsin (ör. göğüsteki kurşun deliği) */
  ekleUstte?: boolean;
  pusId?: string;
  ortu?: [V2, V2];
  karanlik?: number;
  /** anahtar ışığın dünya noktası (pratik kaynak: elde fener, deliğin ışığı); verilirse en yakın lamba yerine bu kullanılır */
  anahtarDunya?: [number, number, number];
  /** B16: taban yüksekliği (m; seki, basamak, pencere); yat: yatış açısı (derece, ekranda leğen çevresinde; w = leğen noktası);
   *  kesY: bu dünya yüksekliğinin altı çizilmez (pencere denizliği, tezgâh, göbek taşı arkası) */
  taban?: number; yat?: number; kesY?: number;
  /** B20 (genel): yatan figür dünyada. yatYon = gövde ekseninin dünya yönü (derece; 0 = baş +z, 90 = baş +x). Verilince boy ve ekran açısı
   *  leğenden başa uzanan YATAY doğrunun izdüşümünden hesaplanır (tam üstten kamerada da doğru ölçek); w = leğen, taban = yatak yüzeyi */
  yatYon?: number;
}> = ({ k, W, H, t, f, fps, t0, id, w, q, boy = 1.62, lambalar, isik, hazir = BR_KARAKTER_ISIK, pratik, pus = { renk: "#bba664", k: 0.052 }, blur = 0, uzakBlur = [4, 0.22], golge = { tip: "zemin", yon: -90, uzun: 0.05, koyu: 0.42, bulanik: 10 }, ekle, ekleUstte, pusId, ortu, karanlik = 0, anahtarDunya, taban = 0, yat: yat0 = 0, kesY, yatYon }) => {
  const idRef = React.useRef(pusId ?? `k3dPus${SAYAC++}`);
  const P = izdus(k, W, H);
  const a0 = P([w[0], taban, w[1]]), b = P([w[0], taban + boy, w[1]]);
  if (a0.d < 0.2) return null;
  let size = (a0.s[1] - b.s[1]) / (0.8226 * (boy / 1.62));
  let yat = yat0;
  if (yatYon !== undefined) {
    const ry = yatYon * D2R, Lb = 0.4287 * boy;
    const hp = P([w[0] + Math.sin(ry) * Lb, taban, w[1] + Math.cos(ry) * Lb]);
    const dx = hp.s[0] - a0.s[0], dy = hp.s[1] - a0.s[1];
    size = Math.hypot(dx, dy) / 0.3526;
    yat = Math.atan2(dx, -dy) / D2R + yat0;
  }
  // yatan: w leğen noktası; ayak leğenin 0,47·size altında çizilir, sonra leğen çevresinde yat° döndürülür
  const a = yat ? { ...a0, s: [a0.s[0], a0.s[1] + 0.47 * size] as V2 } : a0;
  // görünüş: gövde yönü ile kameraya bakış arasındaki açı (s = sin, c = cos); baş 0,2 sn önden gider
  const gor = (tt: number) => {
    const yk = q.govdeYon as number[][] | undefined;
    if (!yk || !yk.length) return null;
    const yaw = kf(yk, tt, [0])[0] * D2R;
    const F: V2 = [-Math.sin(yaw), -Math.cos(yaw)];
    const vx = w[0] - k.x, vz = w[1] - k.z, vl = Math.hypot(vx, vz) || 1;
    const r: V2 = [-vz / vl, vx / vl];
    return { s: F[0] * r[0] + F[1] * r[1], c: -(F[0] * vx + F[1] * vz) / vl };
  };
  const gG = gor(t), gB = gor(t + 0.2);
  let q2: Prm = q;
  let sx = 1;
  // B16: rig artık her karakterin sırtını çizer (donem80 SirtBas/SirtGovde); q.sirtYok ile kapatılır
  const sirtOlur = !q.sirtYok || !!(CAST as { id: string; koruyucu?: unknown }[]).find((c) => c.id === id)?.koruyucu;
  if (gG && gB) {
    const sinir = Math.sin(55 * D2R);
    const sirt = sirtOlur && gG.c < -0.35;
    const sB = Math.max(-sinir, Math.min(sinir, gB.s)) * (sirt ? -1 : 1);
    const bak = (q.bak as number[][] | undefined)?.length ? (q.bak as number[][]) : [[0, 0, 0, 0]];
    q2 = { ...q, bak: bak.map((b) => [b[0], (b[1] ?? 0) + 0.45 * sB, b[2] ?? 0, (b[3] ?? 0) + 0.95 * sB]), ...(sirt ? { sirt: true } : {}) };
    sx = 0.8 + 0.2 * Math.max(Math.abs(gG.c), Math.cos(55 * D2R));
    if (!sirt && (Math.abs(gG.s) > sinir || gG.c < 0)) gorunusUyar(id, t, gG.s, gG.c);
  }
  const kc = karakter(id, { ...q2, yer: [[0, a.s[0], a.s[1], size]] }, t, f, fps, -Math.round(t0 * fps));
  if (!kc) return null;
  const merkez: V2 = [a.s[0], a.s[1] - 0.47 * size];
  const L = lambalar ?? brLambalar();
  let kaynak: V2 = [merkez[0], merkez[1] - size];
  if (anahtarDunya) {
    const ls = P(anahtarDunya);
    if (ls.d > 0) kaynak = ls.s;
  } else if (L.length) {
    const en = L.reduce((m, l) => (Math.hypot(l.x - w[0], l.z - w[1]) < Math.hypot(m.x - w[0], m.z - w[1]) ? l : m));
    const ls = P([en.x, en.y, en.z]);
    if (ls.d > 0) kaynak = ls.s;
  }
  const ks: KarakterIsik = {
    ...hazir,
    anahtar: { ...hazir.anahtar, kaynak },
    ...(pratik && pratik.guc > 0.01 ? { kenar2: { kaynak: [a.s[0] + (pratik.ofset?.[0] ?? 0.04) * size, a.s[1] + (pratik.ofset?.[1] ?? -0.5) * size] as V2, renk: pratik.renk ?? "#cfe2ff", guc: pratik.guc } } : {}),
    ...isik,
  };
  // geçit örtüsü: pervaz çizgisinin öte yanındaki karakter yalnız pervazların ekran izdüşümü arasında görünür
  let kirp: string | undefined;
  if (ortu) {
    const [p1, p2] = ortu;
    const yan = (x: number, z: number) => Math.sign((p2[0] - p1[0]) * (z - p1[1]) - (p2[1] - p1[1]) * (x - p1[0]));
    if (yan(k.x, k.z) !== yan(w[0], w[1])) {
      const a1 = P([p1[0], 0, p1[1]]), a2 = P([p2[0], 0, p2[1]]);
      const xl = Math.min(a1.s[0], a2.s[0]), xr = Math.max(a1.s[0], a2.s[0]);
      kirp = a1.d > 0 && a2.d > 0 ? `inset(0px ${Math.max(0, W - xr).toFixed(1)}px 0px ${Math.max(0, xl).toFixed(1)}px)` : "inset(0px 0px 0px 100%)";
    }
  }
  if (kesY !== undefined) {
    const ky = P([w[0], kesY, w[1]]).s[1];
    kirp = `inset(0px 0px ${Math.max(0, H - ky).toFixed(1)}px 0px)`;
  }
  const yatT = yat ? `rotate(${yat.toFixed(2)}deg)` : undefined;
  const kr = Math.max(0, Math.min(1, karanlik));
  const golge2 = golge && kr > 0.01 ? { ...golge, koyu: (golge.koyu ?? 0.42) * (1 - kr) } : golge;
  const pusO = pus ? Math.min(pus.ust ?? 0.6, (1 - Math.exp(-((pus.k * a.d) ** 2))) * 1.6 + 0.04) : 0;
  const fid = idRef.current;
  return (
    <AbsoluteFill style={{ filter: `blur(${(Math.max(0, (a.d - uzakBlur[0]) * uzakBlur[1]) + blur).toFixed(2)}px)${kr > 0.01 ? ` brightness(${(1 - 0.9 * kr).toFixed(3)}) saturate(${(1 - 0.5 * kr).toFixed(3)})` : ""}`, clipPath: kirp }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, filter: pus ? `url(#${fid})` : undefined, transform: yatT, transformOrigin: `${a0.s[0]}px ${a0.s[1]}px` }}>
        {pus ? (
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id={fid} colorInterpolationFilters="sRGB">
              <feFlood floodColor={pus.renk} floodOpacity={pusO.toFixed(3)} result="p" />
              <feComposite in="p" in2="SourceAlpha" operator="in" result="pm" />
              <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="pm" /></feMerge>
            </filter>
          </svg>
        ) : null}
        {golge2 && !yat ? <DusenGolge ayar={golge2} ayak={a.s}>{kc.govde}</DusenGolge> : null}
        <Aydinlat isik={ks} merkez={merkez} boy={size} t={t}>{sx < 0.999 ? <g transform={`translate(${a.s[0]} 0) scale(${sx.toFixed(3)} 1) translate(${-a.s[0]} 0)`}>{kc.govde}</g> : kc.govde}</Aydinlat>
        {ekle && !ekleUstte ? ekle({ ayak: a.s, size }) : null}
        {kc.on ? <Aydinlat isik={ks} merkez={merkez} boy={size} t={t}>{sx < 0.999 ? <g transform={`translate(${a.s[0]} 0) scale(${sx.toFixed(3)} 1) translate(${-a.s[0]} 0)`}>{kc.on}</g> : kc.on}</Aydinlat> : null}
        {ekle && ekleUstte ? ekle({ ayak: a.s, size }) : null}
      </div>
    </AbsoluteFill>
  );
};
