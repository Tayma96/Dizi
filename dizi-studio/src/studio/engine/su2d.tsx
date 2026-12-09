/* =====================================================================================
 * SU: DAMLA, GÖLCÜK, DUVAR İZİ, ŞAPIRTI (2D dünya-metre, GENEL; B17). Market "yan" kamerası (yanP/yanD) ile izdüşer.
 *  p.su724 = {
 *    kaynak [X, Y, Z]      damlanın biriktiği nokta (ör. TV kasasının alt kenarı)
 *    yer [X, Z]            damlanın düştüğü zemin noktası (gölcük merkezi)
 *    damlalar [t1, t2 ...] damlanın koptuğu anlar (ses efektiyle AYNI liste; üreteç ikisini birden yazar)
 *    golcuk [[T, r_m]]     gölcük yarıçapı (metre; zamanla büyür)
 *    iz [[T, 0..1]]        duvardan süzülen tek ıslak iz (kaynaktan aşağı; 1 = zemine kadar)
 *    yansit [[T, 0..1]]    gölcükte üstteki ekranın (TV) yansıması; ekran p.su724.ekran = [X0, X1, Y0, Y1, Z] (halka: beyaz halka yansır)
 *    sicra t               büyük şapırtı anı (düşen beden): gölcük sıçrar, damlacıklar saçılır
 *  }
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { kf1, type Prm } from "./anahtar";
import { yanD, yanF, yanP } from "../sets/market724yan";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const G = 9.8;

export const SuW: React.FC<{ p: Prm; tg: number; tvMod?: number; katman: "zemin" | "hava" }> = ({ p, tg, tvMod = 0, katman }) => {
  const q = p.su724 as Prm | undefined;
  if (!q) return null;
  const [KX, KY, KZ] = (q.kaynak ?? [0.36, 2.19, 1.77]) as number[];
  const [YX, YZ] = (q.yer ?? [KX, KZ]) as number[];
  const dl = (q.damlalar ?? []) as number[];
  const dusSure = Math.sqrt((2 * KY) / G);
  const out: React.ReactNode[] = [];
  if (katman === "zemin") {
    // duvar izi (kaynaktan aşağı, hafif kıvrımlı, ıslak parlak)
    const iz = kf1(q.iz, tg, 0);
    if (iz > 0.01) {
      const n = 14, pts: string[] = [];
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * iz, Y = KY - u * KY;
        const [x, y] = yanP(KX - 0.12 + 0.012 * Math.sin(u * 9), Y, KZ + 0.09);
        pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      const w = Math.max(1.2, (yanF() * 0.012) / yanD(KX, KZ + 0.09, KY));
      out.push(<g key="iz"><path d={`M ${pts.join(" L ")}`} stroke="#3a4a52" strokeWidth={w * 1.4} fill="none" opacity={0.35} strokeLinecap="round" />
        <path d={`M ${pts.join(" L ")}`} stroke="#ffffff" strokeWidth={w * 0.4} fill="none" opacity={0.45} strokeLinecap="round" transform="translate(-1 0)" /></g>);
    }
    // gölcük
    const r = kf1(q.golcuk, tg, 0);
    if (r > 0.005) {
      const n = 32, pts: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, rr = r * (1 + 0.22 * Math.sin(a * 3 + 1.3) + 0.12 * Math.sin(a * 5 + 0.4) + 0.08 * (random(`gc${i}`) - 0.5));
        pts.push(yanP(YX + Math.cos(a) * rr * 1.2, 0.002, YZ + Math.sin(a) * rr * 0.85 - r * 0.25));
      }
      const d = `M ${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z`;
      const yns = kf1(q.yansit, tg, 0);
      const ek = q.ekran as number[] | undefined;
      out.push(
        <g key="gol">
          <defs><clipPath id="suGolK"><path d={d} /></clipPath></defs>
          <path d={d} fill="#1a2630" opacity={0.42} />
          <g clipPath="url(#suGolK)">
            {/* tavan/floresan sönük yansıması */}
            <path d={d} fill="#9fb8c8" opacity={0.08} />
            {ek && yns > 0.01 ? (() => {
              const [X0, X1, Y0, Y1, Z] = ek;
              const c = yanP((X0 + X1) / 2, -(Y0 + Y1) / 2, Z), dd = yanD((X0 + X1) / 2, Z, -(Y0 + Y1) / 2);
              const sx = (yanF() * (X1 - X0)) / dd, sy = Math.abs(yanP((X0 + X1) / 2, -Y0, Z)[1] - yanP((X0 + X1) / 2, -Y1, Z)[1]);
              const halka = tvMod > 5.5 && tvMod < 6.5;
              return <g opacity={yns} style={{ filter: "blur(1.5px)" }}>
                <rect x={c[0] - sx / 2} y={c[1] - sy / 2} width={sx} height={sy} fill={halka ? "#06070a" : "#b8c4d4"} opacity={0.85} />
                {halka ? <ellipse cx={c[0]} cy={c[1]} rx={sx * 0.15} ry={sy * 0.27} fill="none" stroke="#f4f8ff" strokeWidth={Math.max(1.5, sx * 0.028)} opacity={0.95} /> : null}
                <ellipse cx={c[0]} cy={c[1]} rx={sx * 0.8} ry={sy * 0.9} fill="#dce8ff" opacity={0.12} />
              </g>;
            })() : null}
            {/* her damla düşüşünde gölcükte halka */}
            {dl.map((t0, i) => {
              const u = tg - (t0 + dusSure);
              if (u < 0 || u > 0.9) return null;
              return [0, 0.18].map((dlay, j) => {
                const uu = u - dlay; if (uu <= 0) return null;
                const rr = 0.02 + 0.22 * (uu / 0.9);
                const pts2: string[] = [];
                for (let k = 0; k <= 20; k++) { const a = (k / 20) * Math.PI * 2; const [x, y] = yanP(YX + Math.cos(a) * rr, 0.003, YZ + Math.sin(a) * rr * 0.8); pts2.push(`${x.toFixed(1)} ${y.toFixed(1)}`); }
                return <path key={`${i}${j}`} d={`M ${pts2.join(" L ")} Z`} fill="none" stroke="#e8f4ff" strokeWidth={1.6} opacity={0.5 * (1 - uu / 0.9)} />;
              });
            })}
          </g>
          <path d={d} fill="none" stroke="#ffffff" strokeWidth={1.2} opacity={0.18} />
        </g>,
      );
    }
    // büyük şapırtı (zeminde halka + yayılan ıslaklık)
    if (q.sicra !== undefined) {
      const u = tg - (q.sicra as number);
      if (u > 0 && u < 1.2) {
        const rr = 0.15 + 0.7 * Math.pow(u / 1.2, 0.5);
        const pts2: string[] = [];
        for (let k = 0; k <= 24; k++) { const a = (k / 24) * Math.PI * 2; const [x, y] = yanP(YX + Math.cos(a) * rr * 1.3, 0.003, YZ + Math.sin(a) * rr); pts2.push(`${x.toFixed(1)} ${y.toFixed(1)}`); }
        out.push(<path key="sic" d={`M ${pts2.join(" L ")} Z`} fill="none" stroke="#e8f4ff" strokeWidth={3} opacity={0.55 * (1 - u / 1.2)} />);
      }
    }
  } else {
    // birikip şişen ve düşen damlalar
    for (let i = 0; i < dl.length; i++) {
      const t0 = dl[i];
      const u = tg - t0;
      const bas = i > 0 ? Math.max(t0 - 0.55, dl[i - 1]) : t0 - 0.55;
      if (tg >= bas && u < 0) {
        const sis = cl((tg - bas) / (t0 - bas));
        const [x, y] = yanP(KX, KY, KZ);
        const s = (yanF() * 0.006) / yanD(KX, KZ, KY);
        out.push(<g key={`s${i}`}><ellipse cx={x} cy={y + s * (0.4 + 1.2 * sis)} rx={s * (0.6 + 0.5 * sis)} ry={s * (0.6 + 1.1 * sis)} fill="#d4e6f0" opacity={0.85} stroke="#2a3a44" strokeWidth={0.6} />
          <circle cx={x - s * 0.3} cy={y + s * (0.2 + 1.0 * sis)} r={s * 0.25} fill="#fff" /></g>);
      } else if (u >= 0 && u < dusSure) {
        const Y = KY - 0.5 * G * u * u;
        const X = KX + (YX - KX) * (u / dusSure), Z = KZ + (YZ - KZ) * (u / dusSure);
        const [x, y] = yanP(X, Y, Z), [, y2] = yanP(X, Y + Math.min(0.12, G * u * 0.016), Z);
        const s = (yanF() * 0.006) / yanD(X, Z, Y);
        out.push(<g key={`d${i}`}><path d={`M ${x} ${y2} Q ${x + s * 0.9} ${y - s * 0.5} ${x} ${y + s} Q ${x - s * 0.9} ${y - s * 0.5} ${x} ${y2} Z`} fill="#d4e6f0" opacity={0.8} /><circle cx={x - s * 0.25} cy={y} r={s * 0.25} fill="#fff" /></g>);
      } else if (u >= dusSure && u < dusSure + 0.25) {
        // zeminde küçük sekme damlacıkları
        const v = (u - dusSure) / 0.25;
        for (let k = 0; k < 4; k++) {
          const a = random(`sd${i}${k}`) * Math.PI * 2, d = 0.04 + 0.05 * random(`sdd${i}${k}`);
          const [x, y] = yanP(YX + Math.cos(a) * d * v, 0.06 * Math.sin(v * Math.PI), YZ + Math.sin(a) * d * v);
          out.push(<circle key={`k${i}${k}`} cx={x} cy={y} r={1.4} fill="#e8f4ff" opacity={0.7 * (1 - v)} />);
        }
      }
    }
    // şapırtı damlacıkları (havada)
    if (q.sicra !== undefined) {
      const u = tg - (q.sicra as number);
      if (u > 0 && u < 0.6) {
        for (let k = 0; k < 26; k++) {
          const a = random(`sp${k}`) * Math.PI * 2, v0 = 1.2 + 1.8 * random(`spv${k}`), up = 1.6 + 1.6 * random(`spu${k}`);
          const X = YX + Math.cos(a) * v0 * u, Z = YZ + Math.sin(a) * v0 * u * 0.7, Y = Math.max(0, up * u - 0.5 * G * u * u);
          const [x, y] = yanP(X, Y, Z);
          const s = Math.max(1.2, (yanF() * 0.008) / yanD(X, Z, Y));
          out.push(<circle key={`sp${k}`} cx={x} cy={y} r={s} fill="#e4f0f8" opacity={0.75 * (1 - u / 0.6)} />);
        }
      }
    }
  }
  return <g>{out}</g>;
};
