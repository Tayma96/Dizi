/* =====================================================================================
 * Anahtar kare yardımcıları (bölümden bağımsız). Vuruş metnindeki JSON parametrelerini okuyup
 * sahne zamanında değer çözen küçük araçlar. B15 (fps16) ile genelleştirildi; yeni insert'ler bunu kullanır.
 *
 *   prm(text)            vuruşun text[0] JSON'u -> nesne (bozuksa {})
 *   kf(k, t, def)        [[t, a, b, ...], ...] yumuşak (smoothstep) ara değer
 *   kf1(k, t, d)         tek kanallı kf
 *   kfL(k, t, def)       doğrusal ara değer (kamera kaydırma, yürüyüş: segment başında durmaz)
 *   basamak(k, t, def)   [[t, değer], ...] basamaklı (ekran durumu, kurgu planı, tutulan eşya)
 *   nz(t, s)             yumuşak değer gürültüsü -1..1 (el kamerası nefesi, titreyen el)
 * ===================================================================================== */
import { sstep } from "./bocek";

export type V2 = [number, number];
export type KF = number[][];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Prm = Record<string, any>;

export const prm = (text?: string[]): Prm => {
  try {
    return text?.[0] ? JSON.parse(text[0]) : {};
  } catch {
    return {};
  }
};

export const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) {
      const u = sstep(a[0], b[0], t);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return k[k.length - 1].slice(1);
};

export const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];

export const kfL = (k: KF | undefined, t: number, def: number[]): number[] => {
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

export const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): T => {
  let v = def;
  for (const [a, x] of k ?? []) if (t >= a) v = x;
  return v;
};

const hsh = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };

export const nz = (t: number, s: number) => {
  const i = Math.floor(t), u = t - i, w = u * u * (3 - 2 * u);
  return (hsh(i + s * 17.3) * (1 - w) + hsh(i + 1 + s * 17.3) * w) * 2 - 1;
};
