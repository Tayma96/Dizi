import { createContext, useContext } from "react";

/** Görüntü kalitesi ayarları (opt-in). Bölüm/sahne bunu KaliteCtx.Provider ile açar; eski bölümler etkilenmez. */
export type Kalite = {
  /** kol tek esnek kontur olarak bükülür (mesh mantığı): dirsekte dış kavis yuvarlak, iç kavis kıvrım */
  bukum?: boolean;
};

export const KaliteCtx = createContext<Kalite>({});
export const useKalite = () => useContext(KaliteCtx);

/**
 * Bükülen kol konturu, kolun kendi çerçevesinde (omuz (sx,352) üstte, kol +y yönünde; çizen grup üst kol açısıyla döner).
 * fi: ön kolun dirsek etrafındaki dönüşü (derece, SVG yönü). fi>0 iken ön kol -x yönüne döner: dış kavis +x tarafı.
 * Dış kavis: dirsek merkezli EW yarıçaplı yay. İç kavis: köşe yerine yumuşak kıvrım (deri/kumaş katlanır).
 */
export const bukulenKol = (sx: number, ul: number, fl: number, AW: number, EW: number, HW: number, fi: number) => {
  const ey = 355 + ul;
  const r = (fi * Math.PI) / 180;
  const n = [Math.cos(r), Math.sin(r)];
  const d = [-Math.sin(r), Math.cos(r)];
  const E = [sx, ey];
  const H = [E[0] + fl * d[0], E[1] + fl * d[1]];
  const fE = (s: number) => [E[0] + s * EW * n[0], E[1] + s * EW * n[1]];
  const fH = (s: number) => [H[0] + s * HW * n[0], H[1] + s * HW * n[1]];
  const f = (p: number[]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const buk = Math.min(1, Math.abs(fi) / 60);
  const k = EW * (0.35 + 0.75 * buk);
  const P1 = (s: number) => [sx + s * EW, ey - k];
  const P2 = (s: number) => [fE(s)[0] + d[0] * k, fE(s)[1] + d[1] * k];
  const C = (s: number) => [sx + s * EW * (1 - 0.25 * buk), ey];
  const qL = f([sx - AW - 3, 355 + ul * 0.6]);
  const qR = f([sx + AW + 2, 355 + ul * 0.6]);
  // sol kenar (omuzdan aşağı), sağ kenar (elden yukarı)
  const sol = fi < 0
    ? `Q ${qL} ${f([sx - EW, ey])} A ${EW} ${EW} 0 0 0 ${f(fE(-1))}`
    : `Q ${qL} ${f(P1(-1))} Q ${f(C(-1))} ${f(P2(-1))}`;
  const sag = fi > 0
    ? `L ${f(fE(1))} A ${EW} ${EW} 0 0 0 ${f([sx + EW, ey])} Q ${qR} ${f([sx + AW, 352])}`
    : `L ${f(P2(1))} Q ${f(C(1))} ${f(P1(1))} Q ${qR} ${f([sx + AW, 352])}`;
  const yol = `M ${f([sx - AW, 352])} ${sol} L ${f(fH(-1))} L ${f(fH(1))} ${sag} A ${AW} ${AW} 0 0 0 ${f([sx - AW, 352])} Z`;
  // iç kıvrım çizgisi: iç köşeden dirsek merkezine doğru kısa kavis
  const si = fi > 0 ? -1 : 1;
  const ci = C(si);
  const lp = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const pa = lp(ci, E, 0.12), pb = lp(ci, E, 0.62);
  const pc = lp(ci, E, 0.38);
  const kivrim = `M ${f(pa)} Q ${f([pc[0], pc[1] - EW * 0.3])} ${f(pb)}`;
  return { yol, kivrim, kivrimOp: Math.max(0, Math.min(1, (Math.abs(fi) - 25) / 40)) };
};
