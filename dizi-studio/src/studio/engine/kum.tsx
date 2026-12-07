/* =====================================================================================
 * KUMA DÖNÜŞME / UFALANMA (bölümden bağımsız, parametreli). B15'te telefonun kuma dönüşmesi için yazıldı.
 * Her dikdörtgen nesneye uygulanır (telefon, kart, fotoğraf, cüzdan...). Ekran px'inde çalışır (2D insert katmanı).
 *
 *  <KumCozulme R dt sure yer kenarRenk tohum>{nesne}</KumCozulme>
 *      R = [x,y,w,h] nesnenin dörtgeni; dt = çözülmenin başlangıcından beri sn (dt<0: hiç başlamadı, nesne bütün);
 *      sure = cephenin nesneyi baştan sona geçme süresi (sn, varsayılan 2); yer = tanelerin düştüğü zemin y'si (px).
 *      Çocuklar köşeden (sol üst -> sağ alt) yayılan testere kenarlı cepheyle silinir; cephede kumlaşmış şerit;
 *      serbest kalan taneler (KumAkisi) yerçekimiyle hareket bulanıklığı çizgisi olarak düşer, zeminde yığılır, sonra zemin emer.
 *  <KumAkisi R u dt yer N g renkler emme />   yalnız taneler (maske olmadan; kendi efektinde kullanmak için).
 *  cepheKenari(R, u, tohum)   cephe çizgisinin noktaları (u 0..1.25).
 *
 * Kural: kum sesi (b16_kum) çözülmeyle aynı anda başlar; ekran ışığı ilk 0,6 sn'de söner (kumCozulmeIsik).
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import type { V2 } from "./anahtar";

export type Dortgen = [number, number, number, number];

/** cephe: (u*0.55 + v*0.45) = c doğrusu, gürültülü testere kenar */
export const cepheKenari = (R: Dortgen, c: number, tohum = "ce"): string[] => {
  const [x, y, w, h] = R;
  const pts: string[] = [];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const v = (c - u * 0.55) / 0.45 + (random(`${tohum}${i}`) - 0.5) * 0.05;
    pts.push(`${x + u * w},${y + v * h}`);
  }
  return pts;
};

/** çözülme sırasında nesnenin ışığı (ekran, lamba): ilk `sonme` sn içinde söner */
export const kumCozulmeIsik = (dt: number, isik: number, sonme = 0.6) => (dt > 0 ? Math.max(0, isik * (1 - dt / sonme)) : isik);

export const KumAkisi: React.FC<{
  R: Dortgen; u: number; dt: number; yer: number; sure?: number; N?: number; g?: number;
  renkler?: [string, string, string]; yigin?: [string, string, string]; emme?: number; tohum?: string;
}> = ({ R, dt, yer, sure = 2.0, N = 2400, g = 9000, renkler = ["#8a7046", "#c4a86e", "#a98d58"], yigin: yr = ["#5a4a22", "#8a7448", "#b59a64"], emme = 2.3, tohum = "k" }) => {
  const [x, y, w, h] = R;
  const out: React.ReactNode[] = [];
  let yigin = 0;
  for (let i = 0; i < N; i++) {
    const px = random(`${tohum}x${i}`), py = random(`${tohum}y${i}`);
    const esik = px * 0.55 + py * 0.45 + (random(`${tohum}n${i}`) - 0.5) * 0.12;
    const ta = dt - esik * sure;   // serbest kalma: 0..sure
    if (ta < 0) continue;
    const sx0 = x + px * w, sy0 = y + py * h;
    // önce yerinde ufalanır (0,08 sn), sonra düşer; kenardakiler hafif dışa savrulur
    const tt = Math.max(0, ta - 0.08);
    const vx = (random(`${tohum}v${i}`) - 0.5) * 120 + (sx0 < x + w * 0.2 ? -60 : 30);
    const X = sx0 + vx * tt, Y = sy0 + 0.5 * g * tt * tt;
    if (Y > yer) { yigin++; continue; }
    const L = Math.min(90, (g * tt) / 60);
    const r = 2.0 + random(`${tohum}r${i}`) * 2.8;
    const renk = renkler[i % 4 === 0 ? 0 : i % 4 === 1 ? 1 : 2];
    out.push(L > 3 ? <line key={i} x1={X} y1={Y - L} x2={X} y2={Y} stroke={renk} strokeWidth={r * 1.4} strokeLinecap="round" opacity={0.9} /> : <circle key={i} cx={X} cy={Y} r={r} fill={renk} />);
  }
  const yk = Math.min(1, yigin / N);
  // zemine düşen kum: yığın büyür, sonra zemin (halı) emer: koyulaşıp yayılır, yüksekliği azalır
  const emis = Math.max(0, dt - emme);
  const yh = 70 * yk * Math.max(0.25, 1 - emis * 0.9);
  return (
    <g>
      {yk > 0.002 ? (
        <g>
          <ellipse cx={x + w * 0.45} cy={yer + 10} rx={w * (0.35 + 0.5 * yk + emis * 0.15)} ry={34 + 30 * yk} fill={yr[0]} opacity={Math.min(0.55, 0.2 + emis * 0.4)} />
          <path d={`M ${x + w * 0.45 - w * 0.4 * yk - 30} ${yer + 12} Q ${x + w * 0.45} ${yer + 12 - yh * 2} ${x + w * 0.45 + w * 0.4 * yk + 30} ${yer + 12} Z`} fill={emis > 0 ? yr[1] : yr[2]} opacity={0.95} />
        </g>
      ) : null}
      {out}
    </g>
  );
};

/** çocukları (nesne) köşeden kuma çevirerek siler + düşen taneler. SVG içinde kullanılır. */
export const KumCozulme: React.FC<{
  R: Dortgen; dt: number; yer: number; sure?: number; kenarRenk?: string; olcek?: number; id?: string; tohum?: string;
  akis?: Omit<React.ComponentProps<typeof KumAkisi>, "R" | "u" | "dt" | "yer" | "sure">; children: React.ReactNode;
}> = ({ R, dt, yer, sure = 2.0, kenarRenk = "#a98d58", olcek = 1, id = "kumMask", tohum = "ce", akis, children }) => {
  const [x, y, w, h] = R;
  const cephe = dt > 0 ? Math.min(1.25, dt / sure) : -1;
  const kenar = cephe >= 0 ? cepheKenari(R, cephe, tohum) : [];
  const ust: V2 = [x - 200, y - 200];
  return (
    <>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={12000} height={12000}>
          <rect x={-4000} y={-4000} width={12000} height={12000} fill="#fff" />
          {cephe >= 0 ? <polygon points={[`${ust[0]},${ust[1]}`, `${ust[0]},${y + h * 3}`, ...kenar, `${x + w + 300},${ust[1]}`].join(" ")} fill="#000" /> : null}
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        {children}
        {cephe >= 0 ? <polyline points={kenar.join(" ")} fill="none" stroke={kenarRenk} strokeWidth={14 * olcek} strokeDasharray={`${3 * olcek} ${5 * olcek}`} opacity={0.9} /> : null}
      </g>
      {cephe >= 0 ? <KumAkisi R={R} u={cephe} dt={dt} yer={yer} sure={sure} {...akis} /> : null}
    </>
  );
};
