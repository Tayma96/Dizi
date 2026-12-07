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
 *  brLambalar(), BR_KARAKTER_ISIK: Seviye 0 backrooms (BackroomsGercek) hazır ayarı.
 *  dunyaOlcek(k, W, H, w, boy): ayak noktası + rig size (kadraj hesabı, eşya yerleşimi için).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Kam } from "./Kamera3D";
import { izdus } from "./BRTest";
import { brArmatur, BR_TAVAN } from "./BackroomsGercek";
import { karakter } from "../Inserts16";
import { Aydinlat, DusenGolge, type KarakterIsik } from "../isik";
import type { Prm, V2 } from "../anahtar";

export type Lamba3D = { x: number; y: number; z: number };

export const brLambalar = (): Lamba3D[] => brArmatur().filter((l) => !l.sonuk).map((l) => ({ x: l.x, y: BR_TAVAN, z: l.z }));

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

export const Karakter3D: React.FC<{
  k: Kam; W: number; H: number; t: number; f: number; fps: number; t0: number;
  id: string; w: V2; q: Prm; boy?: number;
  lambalar?: Lamba3D[]; isik?: Partial<KarakterIsik>; hazir?: typeof BR_KARAKTER_ISIK;
  pratik?: { renk?: string; guc: number; ofset?: V2 };
  pus?: { renk: string; k: number; ust?: number } | false;
  blur?: number; uzakBlur?: [number, number];
  golge?: React.ComponentProps<typeof DusenGolge>["ayar"] | false;
  ekle?: (a: { ayak: V2; size: number }) => React.ReactNode;
  pusId?: string;
}> = ({ k, W, H, t, f, fps, t0, id, w, q, boy = 1.62, lambalar, isik, hazir = BR_KARAKTER_ISIK, pratik, pus = { renk: "#bba664", k: 0.052 }, blur = 0, uzakBlur = [4, 0.22], golge = { tip: "zemin", yon: -90, uzun: 0.05, koyu: 0.42, bulanik: 10 }, ekle, pusId }) => {
  const idRef = React.useRef(pusId ?? `k3dPus${SAYAC++}`);
  const P = izdus(k, W, H);
  const a = P([w[0], 0, w[1]]), b = P([w[0], boy, w[1]]);
  if (a.d < 0.2) return null;
  const size = (a.s[1] - b.s[1]) / (0.8226 * (boy / 1.62));
  const kc = karakter(id, { ...q, yer: [[0, a.s[0], a.s[1], size]] }, t, f, fps, -Math.round(t0 * fps));
  if (!kc) return null;
  const merkez: V2 = [a.s[0], a.s[1] - 0.47 * size];
  const L = lambalar ?? brLambalar();
  let kaynak: V2 = [merkez[0], merkez[1] - size];
  if (L.length) {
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
  const pusO = pus ? Math.min(pus.ust ?? 0.6, (1 - Math.exp(-((pus.k * a.d) ** 2))) * 1.6 + 0.04) : 0;
  const fid = idRef.current;
  return (
    <AbsoluteFill style={{ filter: `blur(${(Math.max(0, (a.d - uzakBlur[0]) * uzakBlur[1]) + blur).toFixed(2)}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, filter: pus ? `url(#${fid})` : undefined }}>
        {pus ? (
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id={fid} colorInterpolationFilters="sRGB">
              <feFlood floodColor={pus.renk} floodOpacity={pusO.toFixed(3)} result="p" />
              <feComposite in="p" in2="SourceAlpha" operator="in" result="pm" />
              <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="pm" /></feMerge>
            </filter>
          </svg>
        ) : null}
        {golge ? <DusenGolge ayar={golge} ayak={a.s}>{kc.govde}</DusenGolge> : null}
        <Aydinlat isik={ks} merkez={merkez} boy={size} t={t}>{kc.govde}</Aydinlat>
        {ekle ? ekle({ ayak: a.s, size }) : null}
        {kc.on ? <Aydinlat isik={ks} merkez={merkez} boy={size} t={t}>{kc.on}</Aydinlat> : null}
      </div>
    </AbsoluteFill>
  );
};
