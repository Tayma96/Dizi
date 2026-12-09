/* =====================================================================================
 * 80'LER SOKAK: bakkal cephesi (market724dis "donem80" çeşidi, cephe düzlemine oturtulur) + GERÇEK 3D zemin, karşı kaldırım,
 * sokak lambası ve geçen araba · "sahne2d" seti (GENEL, parametreli; B16 P2'de yazıldı).
 * Dünya: kamera −z'ye bakınca cephe karşıda. Cephe z = −5 (market724dis disP: göz (0, 1.5, 0), cephe Z 5 → aynı X/Y), kaldırım
 *   z −5..−2.15, bordür −2.15..−2.0 (h 0.15), asfalt −2..4.5, karşı kaldırım 4.5..7, karşı cephe z 7 (güneye bakınca görünür).
 *   Cephe çizimi düz bir düzlemdir: kamera cepheye ±25° içinde baktığında doğrudur (paralaks gerçek 3D ön plandan gelir).
 * Parametreler (p.dis80): ampul [[T,0..1]] (tabela kol lambası; doğrusal), kapi [[T,0..1]] (ahşap kapı içeri açılır), zil [[T,0..1]],
 *   araba [{ x [[T, x]], z, renk?, egzoz? [[T,0..1]] }], park [{ x, z, renk }], gok?: "aksam",
 *   pankart [{ x0, x1, y0, y1, z, metin, renk?, yazi?, ampul? }] (direkler arası bez yazı + yılbaşı ampul dizisi),
 *   vitrin [{ x, y, metin ("\\n" satır), boy, renk?, stil?: kar|kagit|boya }] (karşı cephe yazıları), vitrinAmpul [{x0,x1,y0,y1}], cam [{x,h}] (çam), kar? (kar tanesi sayısı)
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { kutuYuzler, type Kamera2D, type V3 } from "../engine/izdusum2d";
import { kf1, kfL, type Prm } from "../engine/anahtar";
import type { Isik2D, Nesne2D, SetFn } from "./set2d";
import { Market724DisBG } from "./market724dis";

const O = "#1e1614";
const FZ = -5, AZ = 4.5, KZ = 7;
type C = Kamera2D;
const P = (c: C, pts: V3[], fill: string, sw = 0, key?: string, op?: number) => {
  const d = c.q(pts);
  return d ? <path key={key} d={d} fill={fill} stroke={sw ? O : "none"} strokeWidth={sw} strokeLinejoin="round" opacity={op} /> : null;
};

/** 80'ler sedan (özgün çizim, marka/amblem yok): uzun gövde, köşeli kabin, krom tampon. x merkez, z şerit, yon +1 = +x'e gider */
const Araba = (c: C, x: number, z: number, renk: string, yon: number, key: string, T: number, egzoz = 0) => {
  const L = 4.3, Wd = 1.65;
  const x1 = x - L / 2, x2 = x + L / 2, z1 = z - Wd / 2, z2 = z + Wd / 2;
  const g: React.ReactNode[] = [];
  // gövde (alt kutu)
  kutuYuzler(c, x1, x2, 0.28, 0.95, z1, z2).forEach((f, i) => { if (f.d) g.push(<path key={`g${i}`} d={f.d} fill={f.ad === "ust" ? shade(renk, 1.12) : f.ad === "on" || f.ad === "arka" ? renk : shade(renk, 0.85)} stroke={O} strokeWidth={3} strokeLinejoin="round" />); });
  // kabin (üst, köşeli; ön/arka camlar eğik)
  const k1 = x + (yon > 0 ? -1.15 : -0.65), k2 = x + (yon > 0 ? 0.65 : 1.15);
  const camK = (zz: number): V3[] => [[k1 - 0.35, 0.95, zz], [k2 + 0.35, 0.95, zz], [k2, 1.38, zz], [k1, 1.38, zz]];
  const yan = c.k.z > z ? z2 : z1;
  g.push(P(c, camK(yan), shade(renk, 0.9), 3, "kab"));
  g.push(P(c, [[k1, 1.38, z1 + 0.08], [k2, 1.38, z1 + 0.08], [k2, 1.38, z2 - 0.08], [k1, 1.38, z2 - 0.08]], shade(renk, 1.1), 3, "tav"));
  // yan camlar (koyu, gökyüzü yansıması)
  const cm = (a: number, b: number): V3[] => [[a, 1.0, yan + (yan > z ? 0.002 : -0.002)], [b, 1.0, yan + (yan > z ? 0.002 : -0.002)], [b - 0.05, 1.32, yan + (yan > z ? 0.002 : -0.002)], [a + 0.05, 1.32, yan + (yan > z ? 0.002 : -0.002)]];
  g.push(P(c, cm(k1 - 0.22, x - 0.25 + (yon > 0 ? -0.2 : 0.2)), "#3a4660", 2, "c1"));
  g.push(P(c, cm(x - 0.15 + (yon > 0 ? -0.2 : 0.2), k2 + 0.22), "#3a4660", 2, "c2"));
  // krom şerit + tampon + tekerlekler (yan yüz)
  g.push(P(c, [[x1, 0.6, yan], [x2, 0.6, yan], [x2, 0.64, yan], [x1, 0.64, yan]], "#d8d8d0", 0, "kr"));
  for (const ex of [x1 - 0.04, x2]) g.push(P(c, [[ex, 0.3, z1], [ex + 0.04, 0.3, z1], [ex + 0.04, 0.45, z1], [ex, 0.45, z1]], "#c8c8c0", 0, `tp${ex}`));
  for (const tx of [x1 + 0.85, x2 - 0.85]) {
    const p = c.p(tx, 0.32, yan), r = 0.32 * c.olcek(p[2]);
    if (p[2] > 0.1) g.push(<g key={`t${tx}`}><circle cx={p[0]} cy={p[1]} r={r} fill="#141414" stroke={O} strokeWidth={2} /><circle cx={p[0]} cy={p[1]} r={r * 0.45} fill="#8a8a84" /><path d={`M ${p[0] - r * 0.4} ${p[1]} L ${p[0] + r * 0.4} ${p[1]}`} stroke="#5a5a54" strokeWidth={r * 0.1} transform={`rotate(${(-T * 720 * yon) % 360} ${p[0]} ${p[1]})`} /></g>);
  }
  // farlar / stoplar
  const on = yon > 0 ? x2 : x1, ark = yon > 0 ? x1 : x2;
  g.push(P(c, [[on, 0.7, z1 + 0.15], [on, 0.7, z1 + 0.45], [on, 0.82, z1 + 0.45], [on, 0.82, z1 + 0.15]], "#fff2c0", 0, "f1"));
  g.push(P(c, [[ark, 0.7, z1 + 0.15], [ark, 0.7, z1 + 0.4], [ark, 0.8, z1 + 0.4], [ark, 0.8, z1 + 0.15]], "#c8302a", 0, "s1"));
  // egzoz dumanı (delik egzoz: patlamada gri bulut, geride kalır)
  if (egzoz > 0.01) {
    for (let i = 0; i < 5; i++) {
      const p = c.p(ark - yon * (0.2 + i * 0.25), 0.35 + i * 0.06, z1 + 0.3);
      if (p[2] < 0.1) continue;
      const r = (0.12 + i * 0.07) * c.olcek(p[2]);
      g.push(<circle key={`e${i}`} cx={p[0]} cy={p[1]} r={r} fill="#8a8a90" opacity={egzoz * (0.45 - i * 0.07)} />);
    }
  }
  return <g key={key}>{g}</g>;
};
const shade = (hex: string, k: number) => {
  const h = hex.replace("#", "");
  const v = [0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))));
  return `rgb(${v[0]},${v[1]},${v[2]})`;
};

export const disCephe80: SetFn = (c, T, f, p) => {
  const s: Prm = p.dis80 ?? {};
  const amp = Math.max(0, Math.min(1, kfL(s.ampul, T, [1])[0]));
  const kapi = kf1(s.kapi, T, 0);
  const yawR = (c.k.yaw * Math.PI) / 180;
  const ileri: [number, number] = [-Math.sin(yawR), -Math.cos(yawR)];
  const arka: React.ReactNode[] = [];
  // gök (her yönde): akşam
  arka.push(<defs key="d"><linearGradient id="ds80gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2250" /><stop offset="0.6" stopColor="#8a5070" /><stop offset="1" stopColor="#e0905e" /></linearGradient></defs>);
  arka.push(<rect key="gok" x={-200} y={-200} width={1480} height={2320} fill="url(#ds80gok)" />);
  // karşı cephe (güneyde; z = KZ, kuzeye bakar)
  if (ileri[1] > -0.2) {
    const kc: React.ReactNode[] = [];
    [[-14, -6.5, 11, "#6a5a5a"], [-6.5, -1.0, 8.5, "#7a6248"], [-1.0, 4.5, 12, "#5e5462"], [4.5, 14, 9, "#70604c"]].forEach(([a, b, h, r], i) => {
      kc.push(P(c, [[a as number, 0, KZ], [b as number, 0, KZ], [b as number, h as number, KZ], [a as number, h as number, KZ]], r as string, 2, `b${i}`));
      for (let kat = 1; kat < 4; kat++) for (let w = 0; w < 3; w++) {
        const x1 = (a as number) + 0.8 + w * (((b as number) - (a as number) - 1) / 3), y1 = kat * 2.6 + 0.6;
        if (y1 + 1.3 > (h as number)) continue;
        const yan = random(`kp${i}${kat}${w}`) > 0.55;
        kc.push(P(c, [[x1, y1, KZ - 0.01], [x1 + 0.9, y1, KZ - 0.01], [x1 + 0.9, y1 + 1.3, KZ - 0.01], [x1, y1 + 1.3, KZ - 0.01]], yan ? "#e8b060" : "#2a2430", 2, `w${i}${kat}${w}`));
      }
    });
    // zemin katta dükkânlar: kepenk + boyalı tabela (uydurma: TERZİ, ŞEKERCİ)
    [[-5.8, -2.2, "TERZİ", true], [0.2, 3.6, "ŞEKERCİ", false]].forEach(([a, b, ad, kep], i) => {
      kc.push(P(c, [[a as number, 0, KZ - 0.02], [b as number, 0, KZ - 0.02], [b as number, 2.4, KZ - 0.02], [a as number, 2.4, KZ - 0.02]], kep ? "#8a9098" : "#e8c880", 2, `d${i}`));
      if (kep) for (let k = 0; k < 10; k++) { const d = c.cz([a as number, 0.2 + k * 0.22, KZ - 0.03], [b as number, 0.2 + k * 0.22, KZ - 0.03]); if (d) kc.push(<path key={`kk${i}${k}`} d={d} stroke="#5a6068" strokeWidth={2} />); }
      kc.push(P(c, [[a as number, 2.5, KZ - 0.03], [b as number, 2.5, KZ - 0.03], [b as number, 3.1, KZ - 0.03], [a as number, 3.1, KZ - 0.03]], "#e8dcb8", 2, `t${i}`));
      const af = c.af([b as number, 3.05, KZ - 0.04], [-1, 0, 0], [0, -1, 0]);
      if (af) kc.push(<g key={`ty${i}`} transform={af}><text x={((b as number) - (a as number)) / 2} y={0.42} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={0.38} fill="#8a2a1a">{ad as string}</text></g>);
    });
    // vitrin/kepenk yazıları ve süsleri (GENEL): p.dis80.vitrin [{ x, y (üst kenar), metin, boy (m), renk?, stil?: "kar"|"kagit"|"boya", genis? (kağıt eni) }]
    for (const [i, v] of ((s.vitrin ?? []) as Prm[]).entries()) {
      const af = c.af([v.x as number, v.y as number, KZ - 0.05], [-1, 0, 0], [0, -1, 0]);
      if (!af) continue;
      const b = (v.boy as number) ?? 0.4, st = (v.stil as string) ?? "boya";
      const satir = String(v.metin).split("\n");
      const en = (v.genis as number) ?? Math.max(...satir.map((x) => x.length)) * b * 0.62 + 0.3;
      kc.push(<g key={`vy${i}`} transform={af}>
        {st === "kagit" ? <rect x={-en / 2} y={-0.12} width={en} height={satir.length * b * 1.15 + 0.24} fill="#f4ecd4" stroke={O} strokeWidth={0.02} transform={`rotate(${(random(`vk${i}`) - 0.5) * 4})`} /> : null}
        {satir.map((x, j) => <text key={j} x={0} y={b * 0.9 + j * b * 1.15} textAnchor="middle" fontFamily={st === "kar" ? "'Brush Script MT', 'Comic Sans MS', cursive" : "Georgia, serif"} fontStyle={st === "kar" ? "italic" : undefined}
          fontWeight={700} fontSize={b} fill={(v.renk as string) ?? (st === "kar" ? "#ffffff" : "#b0201a")} stroke={st === "kar" ? "#d8e8ff" : undefined} strokeWidth={st === "kar" ? 0.012 : undefined} opacity={st === "kar" ? 0.95 : 1}>{x}</text>)}
      </g>);
    }
    // vitrin çevresi ampul dizisi: p.dis80.vitrinAmpul [{ x0, x1, y0, y1 }] (yanıp söner)
    for (const [i, v] of ((s.vitrinAmpul ?? []) as Prm[]).entries()) {
      const { x0, x1, y0, y1 } = v as { x0: number; x1: number; y0: number; y1: number };
      const yol: [number, number][] = [];
      const n = 34;
      for (let j = 0; j < n; j++) { const u = j / n * 2 * (x1 - x0 + y1 - y0); let x: number, y: number; const W_ = x1 - x0, H_ = y1 - y0;
        if (u < W_) { x = x0 + u; y = y1; } else if (u < W_ + H_) { x = x1; y = y1 - (u - W_); } else if (u < 2 * W_ + H_) { x = x1 - (u - W_ - H_); y = y0; } else { x = x0; y = y0 + (u - 2 * W_ - H_); }
        yol.push([x, y]); }
      const renk = ["#ff4a3a", "#ffd23a", "#3ad06a", "#3a8aff", "#ff7ad0"];
      yol.forEach(([x, y], j) => { const q = c.p(x, y, KZ - 0.06); if (q[2] < 0.1) return; const yan = (Math.floor(T * 2.6) + j + i) % 3 !== 0, r = Math.max(1.6, 0.05 * c.olcek(q[2]));
        kc.push(<circle key={`va${i}${j}`} cx={q[0]} cy={q[1]} r={r} fill={yan ? renk[j % 5] : "#4a4038"} />); if (yan) kc.push(<circle key={`vh${i}${j}`} cx={q[0]} cy={q[1]} r={r * 2.4} fill={renk[j % 5]} opacity={0.2} />); });
    }
    // vitrindeki çam (ampullü): p.dis80.cam [{ x, h }]
    for (const [i, v] of ((s.cam ?? []) as Prm[]).entries()) {
      const x = v.x as number, h = (v.h as number) ?? 1.6;
      for (let k = 0; k < 3; k++) { const yb = 0.25 + k * h * 0.28, yt = yb + h * 0.45, e = (h * 0.42) * (1 - k * 0.28);
        const d = c.q([[x - e, yb, KZ - 0.06], [x + e, yb, KZ - 0.06], [x, yt, KZ - 0.06]]); if (d) kc.push(<path key={`cm${i}${k}`} d={d} fill={["#1e5a32", "#24683a", "#2c7442"][k]} stroke={O} strokeWidth={1.5} />); }
      for (let j = 0; j < 9; j++) { const q = c.p(x + (random(`cb${i}${j}`) - 0.5) * h * 0.55, 0.4 + random(`cy${i}${j}`) * h * 0.75, KZ - 0.07); if (q[2] < 0.1) continue;
        const yan = (Math.floor(T * 3) + j) % 2 === 0; kc.push(<circle key={`cb${i}${j}`} cx={q[0]} cy={q[1]} r={Math.max(1.5, 0.045 * c.olcek(q[2]))} fill={yan ? ["#ffd23a", "#ff4a3a", "#3a8aff"][j % 3] : "#5a4a2a"} />); }
      const yz = c.p(x, 0.3 + h * 0.95, KZ - 0.07); if (yz[2] > 0.1) kc.push(<circle key={`yz${i}`} cx={yz[0]} cy={yz[1]} r={Math.max(2, 0.07 * c.olcek(yz[2]))} fill="#ffe27a" />);
    }
    arka.push(<g key="kc">{kc}</g>);
    arka.push(<g key="kk">{P(c, [[-30, 0.12, AZ], [30, 0.12, AZ], [30, 0.12, KZ], [-30, 0.12, KZ]], "#6a6460")}{P(c, [[-30, 0, AZ], [30, 0, AZ], [30, 0.12, AZ], [-30, 0.12, AZ]], "#7a7670", 1)}</g>);
  }
  // bakkal cephesi (kuzeyde): market724dis donem80, cephe düzlemine (disP → dünya) oturtulur; zemin çizilmez
  if (ileri[1] < 0.3) {
    const S = 5 / 900;
    // çapa: kameranın bakış ışınının cephe düzlemini kestiği nokta (afin hata kadraj kenarına itilir)
    const pr = (c.k.pitch * Math.PI) / 180, fz = -Math.cos(yawR) * Math.cos(pr), fxx = -Math.sin(yawR) * Math.cos(pr), fyy = Math.sin(pr);
    const tt = fz < -0.05 ? (FZ - c.k.z) / fz : 4;
    const ox = -540 * S, oy = 1.5 + 1050 * S;
    const af = c.af([ox, oy, FZ], [1, 0, 0], [0, -1, 0], [c.k.x + fxx * tt - ox, oy - (c.k.y + fyy * tt)]);
    if (af) arka.push(
      <g key="cephe" transform={af}>
        <g transform={`scale(${S})`}>
          <defs><clipPath id="ds80cp"><rect x={-420} y={-300} width={1920} height={1621} /></clipPath></defs>
          <g clipPath="url(#ds80cp)">
            <Market724DisBG frame={f} doorOpen={0} flor={0} donem80={{ ampul: amp, kapiAci: kapi, zil: kf1(s.zil, T, 0), yalnizCephe: true }} />
          </g>
        </g>
      </g>,
    );
  }
  // zemin: kaldırım (karolar), bordür, asfalt (gerçek 3D)
  const zem: React.ReactNode[] = [];
  zem.push(P(c, [[-30, 0, AZ], [30, 0, AZ], [30, 0, -2.0], [-30, 0, -2.0]], "#3c3a3e", 0, "asf"));
  zem.push(P(c, [[-30, 0.15, -2.15], [30, 0.15, -2.15], [30, 0.15, FZ], [-30, 0.15, FZ]], "#8a8478", 0, "kal"));
  for (let i = -20; i <= 20; i++) { const d = c.cz([i * 0.5, 0.152, -2.15], [i * 0.5, 0.152, FZ]); if (d) zem.push(<path key={`kx${i}`} d={d} stroke="#6e6a60" strokeWidth={1.6} />); }
  for (let j = 0; j < 7; j++) { const z = -2.15 - j * 0.5; const d = c.cz([-30, 0.152, z], [30, 0.152, z]); if (d) zem.push(<path key={`kz${j}`} d={d} stroke="#6e6a60" strokeWidth={1.6} />); }
  zem.push(P(c, [[-30, 0, -2.0], [30, 0, -2.0], [30, 0.15, -2.0], [-30, 0.15, -2.0]], "#a8a49a", 1.5, "bor"));
  zem.push(P(c, [[-30, 0.15, -2.0], [30, 0.15, -2.0], [30, 0.15, -2.15], [-30, 0.15, -2.15]], "#b8b4aa", 0, "bor2"));
  // şerit çizgisi (soluk) + rögar kapağı
  for (let i = -10; i <= 10; i++) zem.push(P(c, [[i * 3, 0.002, 1.2], [i * 3 + 1.5, 0.002, 1.2], [i * 3 + 1.5, 0.002, 1.32], [i * 3, 0.002, 1.32]], "#b8b0a0", 0, `s${i}`, 0.5));
  { const g = c.p(-1.8, 0.003, 0.4); if (g[2] > 0.1) { const r = 0.35 * c.olcek(g[2]); zem.push(<ellipse key="rog" cx={g[0]} cy={g[1]} rx={r} ry={r * Math.max(0.15, Math.abs(Math.sin((c.k.pitch * Math.PI) / 180)) + 0.15)} fill="#2a2a2c" stroke="#55555a" strokeWidth={2} />); } }
  arka.push(<g key="zem">{zem}</g>);

  // ================================================================ NESNELER
  const nes: Nesne2D[] = [];
  // sokak lambası (beton direk, kavisli kol, sarı ampul)
  {
    const L: V3 = [2.9, 0.15, -2.45];
    const g: React.ReactNode[] = [];
    kutuYuzler(c, L[0] - 0.09, L[0] + 0.09, 0.15, 5.6, L[2] - 0.09, L[2] + 0.09).forEach((y, i) => y.d && g.push(<path key={i} d={y.d} fill={y.ad === "on" ? "#9a968c" : "#86827a"} stroke={O} strokeWidth={2} />));
    const kol = [c.p(L[0], 5.5, L[2]), c.p(L[0] - 0.4, 5.85, L[2]), c.p(L[0] - 1.1, 5.7, L[2])];
    if (kol.every((k) => k[2] > 0.1)) g.push(<path key="kol" d={`M ${kol[0][0]} ${kol[0][1]} Q ${kol[1][0]} ${kol[1][1]} ${kol[2][0]} ${kol[2][1]}`} stroke="#5a5650" strokeWidth={Math.max(2, 0.07 * c.olcek(kol[1][2]))} fill="none" strokeLinecap="round" />);
    const h = c.p(L[0] - 1.1, 5.6, L[2]);
    if (h[2] > 0.1) { const r = 0.16 * c.olcek(h[2]); g.push(<g key="bas"><path d={`M ${h[0] - r * 1.4} ${h[1] - r * 0.4} Q ${h[0]} ${h[1] - r * 1.6} ${h[0] + r * 1.4} ${h[1] - r * 0.4} Z`} fill="#3a3a38" stroke={O} strokeWidth={2} /><ellipse cx={h[0]} cy={h[1]} rx={r * 0.8} ry={r * 0.45} fill="#ffe2a0" /></g>); }
    nes.push({ d: c.d(L[0], 1.5, L[2]), n: <g>{g}</g>, ad: "lamba" });
  }
  // pankart (GENEL): iki direk arasına gerili bez yazı + isteğe bağlı renkli ampul dizisi (yılbaşı vb.)
  //   p.dis80.pankart [{ x0, x1, y0, y1, z, metin, renk?, yazi?, ampul?: true }]
  for (const [i, pk] of ((s.pankart ?? []) as Prm[]).entries()) {
    const { x0, x1, y0, y1, z } = pk as { x0: number; x1: number; y0: number; y1: number; z: number };
    const g: React.ReactNode[] = [];
    for (const x of [x0 - 0.25, x1 + 0.25]) {
      const a1 = c.p(x, 0.15, z), a2 = c.p(x, y1 + 0.3, z);
      if (a1[2] > 0.1 && a2[2] > 0.1) g.push(<line key={`d${x}`} x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} stroke="#4a4640" strokeWidth={Math.max(2, 0.06 * c.olcek(a1[2]))} />);
    }
    for (const [ya, yb] of [[y1, y1 + 0.25], [y0, y0 + 0.05]]) {
      for (const [xa, xb] of [[x0 - 0.25, x0], [x1, x1 + 0.25]]) {
        const q1 = c.p(xa, yb, z), q2 = c.p(xb, ya, z);
        if (q1[2] > 0.1 && q2[2] > 0.1) g.push(<line key={`i${xa}${ya}`} x1={q1[0]} y1={q1[1]} x2={q2[0]} y2={q2[1]} stroke="#2a2420" strokeWidth={1.5} />);
      }
    }
    const kose = [c.p(x0, y0, z), c.p(x1, y0, z), c.p(x1, y1, z), c.p(x0, y1, z)];
    if (kose.every((k) => k[2] > 0.1)) {
      const sal = Math.sin(T * 1.7 + i) * 0.04;
      const d = `M ${kose[0][0]} ${kose[0][1]} Q ${(kose[0][0] + kose[1][0]) / 2} ${(kose[0][1] + kose[1][1]) / 2 + (0.12 + sal) * c.olcek(kose[0][2])} ${kose[1][0]} ${kose[1][1]} L ${kose[2][0]} ${kose[2][1]} Q ${(kose[2][0] + kose[3][0]) / 2} ${(kose[2][1] + kose[3][1]) / 2 + (0.08 + sal) * c.olcek(kose[2][2])} ${kose[3][0]} ${kose[3][1]} Z`;
      g.push(<path key="bez" d={d} fill={pk.renk ?? "#c0302a"} stroke={O} strokeWidth={2} />);
      const m = c.p((x0 + x1) / 2, (y0 + y1) / 2, z), gen = Math.hypot(kose[1][0] - kose[0][0], kose[1][1] - kose[0][1]), yuk = Math.abs(kose[3][1] - kose[0][1]);
      g.push(<text key="y" x={m[0]} y={m[1] + yuk * 0.2 + (0.06 + sal) * c.olcek(m[2])} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontWeight={700} fontSize={yuk * 0.58} fill={pk.yazi ?? "#f6ecd2"} textLength={gen * 0.86} lengthAdjust="spacingAndGlyphs">{String(pk.metin ?? "")}</text>);
    }
    if (pk.ampul) {
      const renk = ["#ff4a3a", "#ffd23a", "#3ad06a", "#3a8aff", "#ff7ad0"];
      const n = 26, xa = x0 - 2.2, xb = x1 + 2.2;
      const pts: [number, number, number][] = [];
      for (let j = 0; j <= n; j++) { const u = j / n, x = xa + (xb - xa) * u, y = y1 + 0.75 - Math.sin(u * Math.PI * 3) ** 2 * 0.35; const q = c.p(x, y, z - 0.05); if (q[2] > 0.1) pts.push(q); }
      if (pts.length > 1) g.push(<polyline key="tel" points={pts.map((q) => `${q[0]},${q[1]}`).join(" ")} fill="none" stroke="#2a2420" strokeWidth={1.4} />);
      pts.forEach((q, j) => { const yan = (Math.floor(T * 2.2) + j) % 3 !== 0; const r = Math.max(2, 0.07 * c.olcek(q[2])); g.push(<circle key={`a${j}`} cx={q[0]} cy={q[1] + r} r={r} fill={yan ? renk[j % renk.length] : "#4a4038"} opacity={yan ? 1 : 0.8} />); if (yan) g.push(<circle key={`h${j}`} cx={q[0]} cy={q[1] + r} r={r * 2.6} fill={renk[j % renk.length]} opacity={0.22} />); });
    }
    nes.push({ d: c.d((x0 + x1) / 2, (y0 + y1) / 2, z), n: <g>{g}</g>, ad: `pankart${i}` });
  }
  // park etmiş araba (karşı tarafta) + geçen araba(lar)
  for (const [i, a] of ((s.park ?? []) as Prm[]).entries()) nes.push({ d: c.d(a.x, 0.8, a.z), n: Araba(c, a.x, a.z, a.renk ?? "#e8e0cc", a.yon ?? 1, `p${i}`, 0), ad: `park${i}` });
  for (const [i, a] of ((s.araba ?? []) as Prm[]).entries()) {
    const x = kfL(a.x, T, [-30])[0];
    if (Math.abs(x - c.k.x) > 25) continue;
    nes.push({ d: c.d(x, 0.8, a.z), n: Araba(c, x, a.z, a.renk ?? "#c8642a", a.yon ?? 1, `a${i}`, T, kf1(a.egzoz, T, 0)), ad: `araba${i}` });
  }

  // ================================================================ IŞIK (akşam: hafif karanlık; dükkân ve tabela sıcak)
  const kay: Isik2D[] = [
    { tur: "poli", pts: [[-1.0, 0.25, FZ + 0.01], [2.05, 0.25, FZ + 0.01], [2.05, 2.6, FZ + 0.01], [-1.0, 2.6, FZ + 0.01]], guc: 0.9, bulanik: 14 },
    { tur: "poli", pts: [[-1.2, 0.16, FZ], [2.3, 0.16, FZ], [2.9, 0.16, -2.6], [-1.6, 0.16, -2.6]], guc: 0.55, bulanik: 30 },
    { tur: "nokta", p: [-0.4, 3.0, FZ + 0.35], r: 2.4, guc: 0.75 * amp },
    { tur: "nokta", p: [1.8, 5.6, -2.45], r: 4.0, guc: 0.5 },
    { tur: "nokta", p: [1.8, 0.2, -2.45], r: 2.4, guc: 0.45, elips: 0.4 },
    { tur: "poli", pts: [[-30, -1, 40], [30, -1, 40], [30, 40, 40], [-30, 40, 40]], guc: 0.7, bulanik: 6 },
    { tur: "poli", pts: [[-30, 7.5, -30], [30, 7.5, -30], [30, 40, -30], [-30, 40, -30]], guc: 0.7, bulanik: 30 },
  ];
  return {
    arka: <g>{arka}</g>,
    nesneler: nes,
    isik: { karanlik: 0.34, renk: "#2a2448", kaynaklar: kay },
    karakter: {
      hazir: { anahtar: { renk: "#ffe8c8", guc: 0.5, yumusak: 1.5, genis: 0.9, golge: "#6a4a5a" }, dolgu: 0.5, kenar: { aci: -110, renk: "#b8c4ff", guc: 0.28 }, sekme: { aci: 90, renk: "#a89a8a", guc: 0.2 }, hacim: 0.25, ortam: "#d8c8c8" },
      anahtar: (w) => (w[1] < -2.2 ? [0.5, 2.4, FZ + 0.3] : [1.8, 5.6, -2.45]),
      golge: () => ({ tip: "zemin", yon: -70, uzun: 0.3, koyu: 0.35, bulanik: 10 }),
      pus: false,
    },
    film: "saturate(1.02)",
    on: s.kar ? <g key="kar">{Array.from({ length: (s.kar as number) | 0 }, (_, j) => {   // hafif kar (ekran uzayı, derinlikli: büyük = yakın, hızlı)
      const dz = 0.35 + random(`kz${j}`) * 0.65, hiz = 60 + 140 * dz, x0 = random(`kx${j}`) * 1180 - 50;
      const y = ((random(`ky${j}`) * 2100 + T * hiz) % 2100) - 90, x = x0 + Math.sin(T * (0.8 + dz) + j) * 18 * dz;
      return <circle key={j} cx={x} cy={y} r={1.6 + 4.2 * dz} fill="#f4f6ff" opacity={0.35 + 0.5 * dz} />;
    })}</g> : undefined,
  };
};
