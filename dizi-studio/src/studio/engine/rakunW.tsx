/* =====================================================================================
 * HAYVAN OYUNCU (GENEL; B18 P1): JSON'dan konumlanıp canlandırılan bağımsız rakun (Inserts18 "yan" dünyası, derinliğe göre sıralanır).
 * p.rakun [{
 *   yerW  [[t, X, Y, Z]]   ayak noktası (m; Y = bastığı yüzeyin yüksekliği: yer 0, tezgâh 0.95, raf tahtası, omuz ~1.45). Doğrusal (yaysız).
 *   durus [[t, "otur"|"ayakta"|"omuz"|"dort"]] (basamak) · ayna [[t, 0|1]] (dort'ta yön: 0 = +ekran sağı)
 *   el, facepalm, kafa(°), uzan, agiz, gozKapa, bak  [[t, v]] (yumuşak) · kucak [[t, "cips,kola"|""]] (basamak)
 *   adimAra [[t0, t1]] (dort yürüyüş aralıkları; adım evresi kat edilen yoldan: 1 adım ≈ 0,22 m, ayak kaymaz)
 *   zipla [[t0, t1, yükseklik_m]] (yerW iki noktası arasında parabol sıçrayış: kalkış ve iniş anı) · gor [[t0, t1]] (görünür aralıklar)
 *   boy (oturan boy m, varsayılan 0.38) · dOn (derinlik önceliği m: omuzdaki rakun taşıyıcının önünde çizilsin) · golge (0..1)
 * }]
 * Döner: Inserts18 yan listesine düğüm {n, X, Z, Y, dOn}. Hepsi kendi çizimimiz (rig/rakun.tsx).
 * ===================================================================================== */
import React from "react";
import { Rakun, type RakunDurus } from "../rig/rakun";
import { yanD, yanF, yanP } from "../sets/market724yan";
import { basamak, kf1, type Prm } from "./anahtar";

const aralik = (k: number[][] | undefined, t: number) => !!k && k.some(([a, b]) => t >= a && t < b);

/** doğrusal ara değer (yürüyüşte ayak kaymasın diye yay/smoothstep YOK) */
const kfLin = (k: number[][] | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < b[0]) { const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); }
  }
  return k[k.length - 1].slice(1);
};

/** t anına kadar yürüyüş aralıklarında kat edilen yatay yol (m) */
const yol = (yerW: number[][], ara: number[][], t: number) => {
  let s = 0;
  const dt = 1 / 30;
  for (const [a, b] of ara) {
    if (t <= a) continue;
    const son = Math.min(t, b);
    let p = kfLin(yerW, a, [0, 0, 0]);
    for (let u = a + dt; u <= son + 1e-6; u += dt) {
      const q = kfLin(yerW, u, [0, 0, 0]);
      s += Math.hypot(q[0] - p[0], q[2] - p[2]);
      p = q;
    }
  }
  return s;
};

export const rakunDugumler = (p: Prm, tg: number, f: number): { n: React.ReactNode; X: number; Y: number; Z: number; dOn: number }[] => {
  const L = (p.rakun ?? []) as Prm[];
  const out: { n: React.ReactNode; X: number; Y: number; Z: number; dOn: number }[] = [];
  L.forEach((q, i) => {
    if (q.gor && !aralik(q.gor, tg)) return;
    const [X, Y0, Z] = kfLin(q.yerW, tg, [0, 0, 0]);
    let Y = Y0;
    // sıçrayış: iki anahtar arasında parabol (kalkışta çömelme, havada gerilme)
    let havada = 0;
    for (const [a, b, h] of (q.zipla ?? []) as number[][]) {
      if (tg >= a && tg < b) { const u = (tg - a) / (b - a); Y += 4 * h * u * (1 - u); havada = u; }
    }
    const boy = (q.boy as number | undefined) ?? 0.38;
    if (yanD(X, Z, Y + boy * 0.5) < 0.3) return;
    const [x, y] = yanP(X, Y, Z);
    const pxm = yanF() / yanD(X, Z, Y + boy * 0.5);
    const s = (pxm * boy) / 150;
    const durus = basamak<string>(q.durus, tg, "otur") as RakunDurus;
    const ayna = basamak<number>(q.ayna, tg, 0) > 0.5;
    const yuru = aralik(q.adimAra, tg);
    const adim = durus === "dort" && yuru ? yol(q.yerW, q.adimAra, tg) / 0.44 : 0;   // 2 adım/döngü, döngü ≈ 0,44 m
    const kucakS = basamak<string>(q.kucak, tg, "");
    const poz = {
      orta: kf1(q.orta, tg, 0), el: kf1(q.el, tg, 0), facepalm: kf1(q.facepalm, tg, 0), kafa: kf1(q.kafa, tg, 0), uzan: kf1(q.uzan, tg, 0), agiz: kf1(q.agiz, tg, 0),
      gozKapa: kf1(q.gozKapa, tg, 0), adim, kucak: kucakS ? kucakS.split(",").filter(Boolean) : undefined,
    };
    const go = (q.golge as number | undefined) ?? 0.32;
    const gx = yanP(X, Y0, Z);   // gölge: bastığı/ineceği yüzeyde
    const golgeR = (durus === "dort" ? 0.32 : 0.2) * pxm;
    out.push({
      X, Y, Z, dOn: (q.dOn as number | undefined) ?? 0,
      n: (
        <svg key={`rk${i}`} viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {go > 0 && durus !== "omuz" ? <ellipse cx={gx[0]} cy={gx[1]} rx={golgeR} ry={golgeR * 0.22} fill="#000" opacity={go * (havada ? 0.6 : 1)} /> : null}
          <Rakun x={x} y={y} s={s} frame={f + i * 37} durus={durus} bak={kf1(q.bak, tg, 0)} ayna={ayna} uid={`rkw${i}`} poz={poz} />
        </svg>
      ),
    });
  });
  return out;
};
