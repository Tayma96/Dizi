/* =====================================================================================
 * "sahne2d" (GENEL): WebGL'siz 2D dünya sahnesi. SVG set dünya metresinde çizilir (izdusum2d), 2D rig karakterler Karakter3D ile
 * AYNI kamerayla oturur; nesneler ve karakterler derinliğe göre sıralanır. 3D'nin kamera özgürlüğü (paralaks, alçak/3-4 açı, dolly),
 * 2D'nin hızı (kare başı ~0,3–0,5 sn) ve çizgi kalitesi. B16 P2'de yazıldı; bölüme özel değil: yeni bölüm yalnız JSON yazar.
 *
 * p = {
 *   t0, kurgu [[r, plan]],
 *   plan: { ad: { set, kam [[r, x,y,z,yaw,pitch,roll,fov]], kamL? (doğrusal), elde (derece), sars [[r, genlik°]],
 *          bgBlur [[r,px]] (yalnız set), kisiBlur {ad: [[r,px]]}, kisiler?: [ad], karart [[r,0..1]], beyaz [[r,0..1]],
 *          flas [[r,0..1]] (sıcak patlama ışığı), ekran?: [{ tip, ... }] (ön plan insert çizimleri: "sise" | "anahtarlik"), gren?, vinyet? } },
 *   set: varsayılan set; <set adı>: { set parametreleri (sets/*.tsx) }
 *   kisiler: [{ ad, id, boy, w [[T,x,z]], q (karakter anahtarları), kesY?, gor [[T,0|1]], dEk? (derinlik payı), set?,
 *              yat? [[T, derece]] (ekranda leğen çevresinde yatış; doğrulma), yatYon? (derece: yatan figürün dünya ekseni, baş yönü; tam üstten kamerada ölçek+açı izdüşümden),
 *              karanlik [[T,0..1]], parlak [[T,çarpan]] (CSS brightness, ışık haritasından önce), isik? (KarakterIsik kısmi), golgeYok?,
 *              boyunW? [[T, X,Y,Z, kiv]] (uzayan boyun: başın dünya hedefi; rig boyun anahtarı her karede hesaplanır),
 *              kum? { nokta [x,y] (rig birimi, ayağa göre), akis [[T,0..1]], delik [[T,0..1]], boy? (akış boyu, rig birimi) },
 *              yansima? { cam: [V3 x4] (cam dörtgeni, dünya), opak [[T,0..1]], bulanik?, renk? } (karakter yalnız camın içinde, soluk) }]
 *   yaratik?: [{ ad, tur: "bocek", w [[T,x,z]], boy (m), taban?, gor?, set?, dEk?, ayna?, tOfs?, tutar? {kisi, y, taraf, dx?, dz?, sik?}, q: { DevBocek alanları; sayı ya da [[T,v]] },
 *              asili?: [{ x, y, en, boy, renk, aci? }] (yerel birimde gövdeye asılı yırtık kumaş: B5 böceğinde Sabri'nin yelek yırtığı) }]
 *   B20 plan ekleri: film? (CSS; setin film tonunu ezer), esles? (engine/esles2d: eşleşen kare / bölünmüş ekran), cctv? (güvenlik kamerası),
 *     toz? { kutu [x0,y0,x1,y1] (ekran px, ışık huzmesinin bölgesi), n, yogun [[r,0..1]], savur [[r,0..1]] (geçen birinin ardından girdap), renk? }:
 *     huzmede süzülen toz zerreleri (ekran katmanı; tohumlu, kendi kendine yavaş yükselir; savur'da dağılıp hızlanır)
 * }
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, getInputProps, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Karakter3D } from "./fps3d/Karakter3D";
import { prm, kf, kf1, kfL, basamak, nz, type Prm, type V2 } from "./anahtar";
import { kamera2d, type Kam, type Kamera2D, type V3 } from "./izdusum2d";
import type { Isik2D, SetFn, SetCikti } from "../sets/set2d";
type SetTon = NonNullable<SetCikti["ton"]>;
import { bakkal80 } from "../sets/bakkal80";
import { disCephe80 } from "../sets/dis80";
import { odaSet } from "../sets/oda2d";
import { bahce2d } from "../sets/bahce2d";
import { KumSizinti } from "./kum";
import { EkranSise, EkranAnahtarlik } from "./esya2d";
import { EslesKatman, CctvKatman, CCTV_FILTRE, eslesSahneStil, type EslesGirdi } from "./esles2d";
import { DevBocek, BocekPence } from "./bocek";

export type Insert28Kind = "sahne2d";
export const INSERT28_KINDS: Insert28Kind[] = ["sahne2d"];

const SETLER: Record<string, SetFn> = {
  bakkal80, dis80: disCephe80,
  // B20 (genel oda kurucu, sets/oda2d.tsx): p.<ad> ile ezilir
  oda24: odaSet("oda24"), doktorOda: odaSet("doktorOda"), servis: odaSet("servis"), vezne: odaSet("vezne"),
  ziyaret: odaSet("ziyaret"), camasirhane: odaSet("camasirhane"), salonRuya: odaSet("salonRuya"), odaRuya: odaSet("odaRuya"), bahce: bahce2d,
};

const Tam: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>
);

/** film sonrası: ince gren (her kare farklı tohum) + yumuşak vinyet (kenar renk kayması YOK: vücut kamerası değil) */
const FilmSon: React.FC<{ f: number; gren: number; vinyet: number }> = ({ f, gren, vinyet }) => {
  const sx = Math.floor(random(`fg${f}`) * 160), sy = Math.floor(random(`fh${f}`) * 160);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {gren > 0.002 ? (
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: gren * 6 }}>
          <filter id={`s2g${f}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={f % 89} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect x={-sx} y={-sy} width="115%" height="115%" filter={`url(#s2g${f})`} />
        </svg>
      ) : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 64% at 50% 46%, rgba(0,0,0,0) 48%, rgba(0,0,0,${(vinyet * 0.5).toFixed(3)}) 80%, rgba(0,0,0,${vinyet.toFixed(3)}) 100%)` }} />
    </AbsoluteFill>
  );
};

/** ekran noktalarının dışbükey zarfı (Andrew) -> SVG yol */
const zarfYol = (pts: [number, number][]): string => {
  if (pts.length < 3) return "";
  const a = [...pts].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cr = (o: number[], p: number[], q: number[]) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const alt: [number, number][] = [], ust: [number, number][] = [];
  for (const p of a) { while (alt.length >= 2 && cr(alt[alt.length - 2], alt[alt.length - 1], p) <= 0) alt.pop(); alt.push(p); }
  for (const p of [...a].reverse()) { while (ust.length >= 2 && cr(ust[ust.length - 2], ust[ust.length - 1], p) <= 0) ust.pop(); ust.push(p); }
  const h = alt.slice(0, -1).concat(ust.slice(0, -1));
  return `M ${h.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")} Z`;
};

/** ışık haritası: sahneyi karartır, kaynakların çevresi açık kalır (çarpma). Kaynaklar dünyada; kamera ile izdüşer. */
const IsikHaritasi: React.FC<{ c: Kamera2D; karanlik: number; renk: string; kaynaklar: Isik2D[]; id: string }> = ({ c, karanlik, renk, kaynaklar, id }) => {
  if (karanlik <= 0.005) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "multiply", pointerEvents: "none" }}>
      <defs>
        <radialGradient id={`${id}r`}><stop offset="0" stopColor="#fff" /><stop offset="0.3" stopColor="#fff" stopOpacity={0.8} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
        {[6, 14, 30].map((b) => <filter key={b} id={`${id}b${b}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={b} /></filter>)}
      </defs>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#ffffff" />
      <rect x={-200} y={-200} width={1480} height={2320} fill={renk} opacity={karanlik} />
      {kaynaklar.map((k, i) => {
        if (k.guc <= 0.005) return null;
        if (k.tur === "nokta") {
          const s = c.p(...k.p);
          if (s[2] < 0.08) return null;
          const r = Math.min(4000, k.r * c.olcek(s[2]));
          return <ellipse key={i} cx={s[0]} cy={s[1]} rx={r} ry={r * (k.elips ?? 1)} fill={`url(#${id}r)`} opacity={Math.min(1, k.guc) * karanlik} style={{ mixBlendMode: "screen" }} />;
        }
        const d = k.zarf ? zarfYol(k.pts.map((v) => c.p(...v)).filter((v) => v[2] > 0.08).map((v) => [v[0], v[1]] as [number, number])) : c.q(k.pts);
        if (!d) return null;
        const b = (k.bulanik ?? 14) <= 8 ? 6 : (k.bulanik ?? 14) <= 20 ? 14 : 30;
        return <path key={i} d={d} fill="#ffffff" opacity={Math.min(1, k.guc) * karanlik} filter={`url(#${id}b${b})`} style={{ mixBlendMode: "screen" }} />;
      })}
    </svg>
  );
};

const Sahne2DIns: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const p = React.useMemo(() => prm(text), [text]);
  const r = f / fps + ((p.t0 as number) ?? 0);
  const T = r;
  const ad = basamak<string>(p.kurgu, r, "");
  const pl: Prm = p.plan?.[ad] ?? {};
  const set: string = pl.set ?? p.set ?? "bakkal80";
  const kv = (pl.kamL ? kfL : kf)(pl.kam, r, [0, 1.6, 4, 0, 0, 0, 50]);
  const el = (pl.elde as number) ?? 0.15;
  const sr = kf1(pl.sars, r, 0);
  const k: Kam = {
    x: kv[0], y: kv[1], z: kv[2],
    yaw: kv[3] + el * nz(r * 0.7, 1) + sr * nz(r * 31, 7), pitch: kv[4] + el * 0.7 * nz(r * 0.6, 2) + sr * nz(r * 29, 8),
    roll: kv[5] + el * 0.4 * nz(r * 0.5, 3) + sr * 0.6 * nz(r * 27, 9), fov: kv[6],
  };
  const c = kamera2d(k, W, H);
  // B20 (genel): plan.setP ile bu plana özel set parametresi (aynı seti paylaşan planlarda ışık/pencere farkı)
  const pS: Prm = pl.setP ? { ...p, [set]: { ...(p[set] ?? {}), ...pl.setP } } : p;
  const S = (SETLER[set] ?? bakkal80)(c, T, f, pS);
  const bgBlur = kf1(pl.bgBlur, r, 0);
  const KH = S.karakter;

  const kisiler = ((p.kisiler as Prm[] | undefined) ?? [])
    .filter((o) => (!pl.kisiler || (pl.kisiler as string[]).includes(o.ad)) && kf1(o.gor, T, 1) > 0.5 && (o.set ?? set) === set);
  const ogeler: { d: number; n: React.ReactNode }[] = S.nesneler.map((o, i) => ({ d: o.d, n: <Tam key={`n${i}`}>{o.n}</Tam> }));
  for (const o of kisiler) {
    const w = kfL(o.w, T, [0, 0]) as V2;
    const boy = (o.boy as number) ?? 1.62;
    const taban = kf1(o.taban, T, 0);
    let q: Prm = o.q ?? {};
    // uzayan boyun: başın dünya hedefinden rig kayması (ayak + boydan; Karakter3D'nin ölçek hesabıyla aynı)
    if (o.boyunW) {
      const bw = kf(o.boyunW, T, [0, 0, 0, 0, 0]);
      const a = c.p(w[0], taban, w[1]), b = c.p(w[0], taban + boy, w[1]);
      const size = (a[1] - b[1]) / (0.8226 * (boy / 1.62)), Sx = size / 1000;
      if (bw[0] !== 0 || bw[1] !== 0 || bw[2] !== 0) {
        const t = c.p(bw[0], bw[1], bw[2]);
        const sk = Math.max(0.3, Math.min(4, a[2] / Math.max(0.1, t[2])));
        q = { ...q, boyun: [[0, (t[0] - a[0]) / Sx, (t[1] - (a[1] - 680 * Sx)) / Sx + 85 * (sk - 1), sk, bw[3]]] };
      }
    }
    const kum: Prm | undefined = o.kum;
    const ekle = kum ? (a: { ayak: V2; size: number }) => {
      const s = a.size / 1000, nk = kum.nokta as V2;
      const x = a.ayak[0] + nk[0] * s, y = a.ayak[1] + nk[1] * s;
      const de = kf1(kum.delik, T, 0), ak = kf1(kum.akis, T, 0);
      return (
        <Tam>
          {de > 0.01 ? <g opacity={de}>
            <circle cx={x} cy={y} r={((kum.r as number) ?? 9) * s} fill="#2a1a10" />
            <path d={`M ${x - 12 * s} ${y - 3 * s} l ${4 * s} ${-6 * s} l ${5 * s} ${3 * s} l ${6 * s} ${-5 * s} l ${4 * s} ${7 * s} l ${6 * s} ${2 * s}`} stroke="#5a4a3a" strokeWidth={2 * s} fill="none" />
          </g> : null}
          {ak > 0.01 ? <KumSizinti x={x} y={y + 6 * s} boy={((kum.boy as number) ?? 420) * s} s={s} u={ak} t={T} /> : null}
        </Tam>
      );
    } : undefined;
    const ys: Prm | undefined = o.yansima;
    let d = c.d(w[0], 1.0, w[1]) + (Array.isArray(o.dEk) ? kf1(o.dEk, T, 0) : ((o.dEk as number) ?? 0));   // dEk: sayı ya da [[T, ek]]
    // kameranın yanında/arkasındaki kişi (derinlik ~0) dev ölçekte çizilir; bulanıklıkla birlikte kareyi karartır -> ele
    if (Math.max(c.d(w[0], 0, w[1]), c.d(w[0], 1.0, w[1]), c.d(w[0], 1.8, w[1])) < 0.3) continue;   // yukarıdan bakan kamerada yatan kişi elenmesin
    let kirp: string | undefined;
    let opak = 1;
    let filt: string | undefined;
    if (ys) {
      const cam = ys.cam as V3[];
      const pts = cam.map((v) => c.p(...v));
      if (pts.some((v) => v[2] < 0.1)) continue;
      kirp = `polygon(${pts.map((v) => `${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(", ")})`;
      opak = kf1(ys.opak, T, 0.35);
      if (opak < 0.01) continue;
      filt = `blur(${(ys.bulanik as number) ?? 1.2}px) saturate(0.7) brightness(1.1)`;
      d = Math.min(...cam.map((v) => c.d(...v))) - 0.002;
    }
    const kar = kf1(o.karanlik, T, 0);
    // kişi parlaklığı (ışık haritasından önce): uzak/arka ışıktaki yüz ten tonunu korusun (1 = değişmez)
    const pk = kf1(o.parlak, T, 1);
    if (Math.abs(pk - 1) > 0.005) filt = `${filt ?? ""} brightness(${pk.toFixed(3)})`.trim();
    ogeler.push({
      d,
      n: (
        <div key={o.ad} style={{ position: "absolute", inset: 0, clipPath: kirp, opacity: opak, filter: filt }}>
          <Karakter3D k={k} W={W} H={H} t={T} f={f} fps={fps} t0={0} id={o.id} w={w} q={q} boy={boy}
            hazir={KH.hazir} isik={o.isik} pus={ys ? false : KH.pus ?? false} golge={ys || o.golgeYok ? false : KH.golge(w)} anahtarDunya={KH.anahtar(w)} pusId={`s2p_${o.ad}`}
            blur={kf1(pl.kisiBlur?.[o.ad], r, 0)} taban={taban} kesY={o.kesY} yat={o.yat ? kf1(o.yat, T, 0) : 0} yatYon={o.yatYon as number | undefined} uzakBlur={[30, 0]} ekle={ekle} karanlik={kar} ekleUstte={!!o.kum} />
        </div>
      ),
    });
  }
  // B20 (genel): dünyaya oturan yaratıklar (şimdilik B5'in dev hamamböceği), karakterlerle aynı derinlik sırasında
  for (const y of ((p.yaratik as Prm[] | undefined) ?? [])) {
    if (kf1(y.gor, T, 1) < 0.5 || (y.set ?? set) !== set || (pl.kisiler && !(pl.kisiler as string[]).includes(y.ad))) continue;
    const w = kfL(y.w, T, [0, 0]) as V2;
    const tb = kf1(y.taban, T, 0);
    const a = c.p(w[0], tb, w[1]);
    if (a[2] < 0.15) continue;
    const sc = (c.olcek(a[2]) * ((y.boy as number) ?? 2.2)) / 1000;
    const q: Prm = {};
    for (const [k2, v] of Object.entries((y.q as Prm) ?? {})) q[k2] = Array.isArray(v) ? kf1(v as number[][], T, 0) : v;
    const asili = ((y.asili as Prm[] | undefined) ?? []).map((u, i) => {
      const sal = Math.sin(T * 1.7 + i * 2) * 4 + ((u.aci as number) ?? 0);
      const en = (u.en as number) ?? 60, by = (u.boy as number) ?? 90;
      const zig = Array.from({ length: 6 }).map((_, j) => `L ${(-en / 2 + (en * (5 - j)) / 5).toFixed(1)} ${(by - (j % 2) * by * 0.22 - random(`as${i}${j}`) * by * 0.12).toFixed(1)}`).join(" ");
      return <g key={i} transform={`translate(${u.x} ${u.y}) rotate(${sal.toFixed(2)})`}><path d={`M ${-en / 2} 0 L ${en / 2} 0 ${zig} Z`} fill={(u.renk as string) ?? "#e8701a"} stroke="#1a120c" strokeWidth={4} strokeLinejoin="round" opacity={0.95} /><path d={`M ${-en / 2 + 6} ${by * 0.45} L ${en / 2 - 6} ${by * 0.45}`} stroke="#c8ccd0" strokeWidth={by * 0.1} opacity={0.75} /></g>;
    });
    // B20 (genel): tutar {kisi, y (m, tutulan yükseklik), taraf ±1 (böceğin sağ/sol ön bacağı), dx?, dz?}: ön bacak kişinin başına uzanır;
    // bacak ayrı katman olarak kişinin önünde çizilir (böcek kişinin arkasında dursa da pençe başın ÜSTÜNDE görünür).
    const tutar = y.tutar as Prm | undefined;
    const ay = y.ayna ? -1 : 1;
    if (tutar) {
      const hk = ((p.kisiler as Prm[] | undefined) ?? []).find((k) => k.ad === tutar.kisi);
      if (hk) {
        const hw = kfL(hk.w, T, [0, 0]) as V2;
        const hx = hw[0] + ((tutar.dx as number) ?? 0), hz = hw[1] + ((tutar.dz as number) ?? 0);
        const hp = c.p(hx, (tutar.y as number) ?? 1.0, hz);
        const side = ((tutar.taraf as number) ?? 1) > 0 ? 1 : -1;
        q.onGizle = side;
        const loc: [number, number] = [(hp[0] - a[0]) / (ay * sc), (hp[1] - a[1]) / sc];
        ogeler.push({
          d: c.d(hx, 1.0, hz) - 0.03,
          n: (
            <Tam key={`yp${y.ad}`}>
              <g transform={`translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) scale(${(ay * sc).toFixed(4)} ${sc.toFixed(4)})`}>
                <BocekPence side={side as 1 | -1} hedef={loc} t={T + ((y.tOfs as number) ?? 0)} uid={`y${y.ad}`} parlak={(q.parlak as number) ?? 1} sik={(tutar.sik as number) ?? 1} />
              </g>
            </Tam>
          ),
        });
      }
    }
    ogeler.push({
      d: c.d(w[0], 1.0, w[1]) + ((y.dEk as number) ?? 0),
      n: (
        <Tam key={`y${y.ad}`}>
          <g transform={`translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) scale(${(ay * sc).toFixed(4)} ${sc.toFixed(4)})`}>
            <DevBocek t={T + ((y.tOfs as number) ?? 0)} {...q} uid={`y${y.ad}`} />
            {asili}
          </g>
        </Tam>
      ),
    });
  }
  ogeler.sort((a, b) => b.d - a.d);
  const isk = S.isik;
  const flas = kf1(pl.flas, r, 0);
  const gren = (pl.gren as number) ?? 0.045;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: [(pl.film as string | undefined) ?? S.film, pl.cctv ? CCTV_FILTRE : ""].filter(Boolean).join(" ") || undefined, ...eslesSahneStil(pl.esles as EslesGirdi[] | undefined, r) }}>
        <AbsoluteFill style={{ filter: bgBlur > 0.05 ? `blur(${bgBlur.toFixed(2)}px)` : undefined }}>
          <Tam>{S.arka}</Tam>
        </AbsoluteFill>
        {ogeler.map((o) => o.n)}
        {S.on ? <Tam>{S.on}</Tam> : null}
        {isk ? <IsikHaritasi c={c} karanlik={isk.karanlik} renk={isk.renk} kaynaklar={isk.kaynaklar} id={`ih${ad.replace(/\W/g, "")}`} /> : null}
        {(((pl.ton as SetTon | undefined) ?? S.ton) ?? []).map((tn, i) => <AbsoluteFill key={`tn${i}`} style={{ background: tn.renk, opacity: tn.k, mixBlendMode: (tn.mod ?? "soft-light") as React.CSSProperties["mixBlendMode"] }} />)}
        {S.parlama ? <Tam style={{ mixBlendMode: "screen" }}>{S.parlama}</Tam> : null}
        {((pl.ekran as Prm[] | undefined) ?? []).map((e, i) => (
          e.tip === "sise" ? <EkranSise key={`e${i}`} e={e} r={r} T={T} /> : e.tip === "anahtarlik" ? <EkranAnahtarlik key={`e${i}`} e={e} r={r} T={T} /> : null
        ))}
      </AbsoluteFill>
      {flas > 0.01 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(255,236,190,1), rgba(255,170,90,0.55) 60%, rgba(255,140,60,0.2))", opacity: flas, mixBlendMode: "screen" }} /> : null}
      {pl.toz ? <TozKatman z={pl.toz as Prm} r={r} /> : null}
      {pl.beyaz ? <AbsoluteFill style={{ background: "#fbf8f2", opacity: kf1(pl.beyaz, r, 0) }} /> : null}
      {pl.karart ? <AbsoluteFill style={{ background: "#000", opacity: kf1(pl.karart, r, 0) }} /> : null}
      <FilmSon f={f} gren={gren} vinyet={(pl.vinyet as number) ?? 0.42} />
      <CctvKatman c={pl.cctv as Prm | undefined} r={r} f={f} />
      <EslesKatman liste={pl.esles as EslesGirdi[] | undefined} r={r} fps={fps} />
    </AbsoluteFill>
  );
};

/** huzmede süzülen toz zerreleri (GENEL, plan.toz): ekran uzayında, tohumlu; savur 0..1 geçen birinin ardından girdap/dağılma */
const TozKatman: React.FC<{ z: Prm; r: number }> = ({ z, r }) => {
  const [x0, y0, x1, y1] = (z.kutu as number[]) ?? [300, 300, 800, 1400];
  const yo = kf1(z.yogun, r, 1), sv = kf1(z.savur, r, 0);
  if (yo < 0.01) return null;
  const n = (z.n as number) ?? 60;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <svg width={1080} height={1920}>
        {Array.from({ length: n }).map((_, i) => {
          const a = random(`tz${i}a`), b = random(`tz${i}b`), c = random(`tz${i}c`);
          const hiz = 8 + 22 * c + 160 * sv * (0.5 + b);
          const fx = x0 + (x1 - x0) * a + Math.sin(r * (0.6 + c) + i) * (14 + 90 * sv) + sv * 120 * (b - 0.5) * r;
          const fy = y1 - (((y1 - y0) * b + r * hiz) % (y1 - y0));
          const rr = 1.6 + 3.2 * c, op = (0.25 + 0.6 * random(`tz${i}d`)) * yo * (0.6 + 0.4 * Math.sin(r * 2.1 + i * 1.7));
          return <circle key={i} cx={fx.toFixed(1)} cy={fy.toFixed(1)} r={rr.toFixed(2)} fill={(z.renk as string) ?? "#fff1cc"} opacity={Math.max(0, op).toFixed(3)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Insert28: React.FC<{ kind: Insert28Kind; dur: number; text?: string[] }> = ({ text }) => ((getInputProps() as { gorselYok?: boolean }).gorselYok ? null : <Sahne2DIns text={text} />);
