/* =====================================================================================
 * "sahne3d" (GENEL): 3D set + çok sayıda 2D rig karakter + zaman bükme (GERİ SARMA) + setler arası kesmesiz geçiş + 2D el insertleri.
 * B16'da (7/24 Bölüm 16, dosyalar 724-17-*) yazıldı; bölüme özel değil: yeni bölüm yalnız JSON (üreteç) yazar.
 *
 * İKİ ZAMAN: r = vuruşun gerçek zamanı (f/fps + t0); T = hikâye zamanı. p.zaman [[r, T]] verilirse T = kfL(zaman, r) (yoksa T = r).
 *   Kurgu/plan/kamera anahtarları r'de; dünya (karakterler, kapılar, araçlar, buhar) T'de. Zaman geri akınca HER ŞEY geri oynar
 *   (yürüyüş, göz kırpma, ağız) -> "geri sarma" geçişi tek parametredir: zaman eğrisi + p.geriSar [[r, 0..1]] görüntü katmanı (geriSar.tsx).
 * p = {
 *   t0, zaman?, geriSar?, kurgu [[r, plan]],
 *   plan: { ad: { set: "hamam" | "sokak" | "havuz", kam [[r, x,y,z,yaw,pitch,roll,fov]], kamL?, elde (derece), sars [[r, genlik°]] (darbe sarsıntısı),
 *          bgBlur [[r,px]], kisiBlur {ad: [[r,px]]}, kisiler?: [ad] (yalnız bunlar), gecis?: { set, u [[r, 0..1]] } (ikinci set üstte, saydamlık 1-u),
 *          beyaz [[r,0..1]] (buhar beyazlaması), karart [[r,0..1]], ust?: ad (o kişi tepeden yatar: DuzKarakter, ustYer [[T,x,y,size,rot]]),
 *          insert?: "parmak" | "avuc" (2D el; arka plan bulanık set), el?: {c [[r,x,y,s]], sur [[r,0..1]], kan, tane} , pozlama, film? } },
 *   set: varsayılan set; hamam {buhar,halvetAci,cikisAci: [[T,v]], musluk: [[[T,v]]...]}; sokak {araclar, hamamKapi [[T,deg]], hamamBuhar}; havuz {...HavuzOdasi}
 *   kisiler: [{ ad, id, boy, w [[T,x,z]], q (karakter anahtarları, T), taban [[T,y]], yat [[T,deg]], kesY, gor [[T,0..1]] }]
 * }
 * Işık: her set kendi hazır ayarını verir (HAMAM_KARAKTER_ISIK, SOKAK_KARAKTER_ISIK, HAVUZ_KARAKTER_ISIK); anahtar ışık kaynağı sette motive
 * (hamam: en yakın fil gözü / kubbe tepesi, sokak: güneş yönü). Pus rengi ve yoğunluğu setle eşleşir (karakter sisin içinde kalır).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { Sahne3D, type Kam } from "./fps3d/Kamera3D";
import { BREfekt } from "./fps3d/BackroomsGercek";
import { BRSonrasi } from "./fps3d/BRTest";
import { Karakter3D } from "./fps3d/Karakter3D";
import { HavuzOdasi, HAVUZ_KARAKTER_ISIK } from "./fps3d/HavuzOdasi";
import { Hamam3D, HAMAM, HAMAM_KARAKTER_ISIK } from "./fps3d/Hamam3D";
import { Sokak80, SOKAK, SOKAK_KARAKTER_ISIK } from "./fps3d/Sokak80";
import { DuzKarakter } from "./fps16";
import { AcikAvuc } from "./el2d";
import { elEkran } from "./el";
import { GeriSarKatman } from "./geriSar";
import { prm, kf, kf1, kfL, basamak, nz, type Prm, type V2 } from "./anahtar";

export type Insert27Kind = "sahne3d";
export const INSERT27_KINDS: Insert27Kind[] = ["sahne3d"];

type SetAd = "hamam" | "sokak" | "havuz";
const HAZIR = { hamam: HAMAM_KARAKTER_ISIK, sokak: SOKAK_KARAKTER_ISIK, havuz: HAVUZ_KARAKTER_ISIK };
const PUS = { hamam: { renk: "#ede4d6", k: 0.07, ust: 0.5 }, sokak: { renk: "#d8e0e2", k: 0.018, ust: 0.35 }, havuz: { renk: "#e4f3f4", k: 0.03, ust: 0.5 } };
const FILM = { hamam: "contrast(0.96) saturate(1.04) brightness(1.03) sepia(0.06)", sokak: "contrast(1.02) saturate(0.92) brightness(1.02) sepia(0.12)", havuz: "contrast(0.95) saturate(1.02)" };
const GOLGE = { hamam: { tip: "zemin" as const, yon: -90, uzun: 0.05, koyu: 0.3, bulanik: 14 }, sokak: { tip: "zemin" as const, yon: -150, uzun: 0.28, koyu: 0.38, bulanik: 6 }, havuz: { tip: "zemin" as const, yon: -90, uzun: 0.05, koyu: 0.25, bulanik: 14 } };

/** hamamda anahtar ışık: kişinin üstündeki kubbe ışığı (ışık sütunu yönünden geri), halvette tavan fil gözü */
const anahtarNokta = (set: SetAd, w: V2): [number, number, number] => {
  if (set === "sokak") return [w[0] + SOKAK.gunes[0] * 12, SOKAK.gunes[1] * 12, w[1] + SOKAK.gunes[2] * 12];
  if (set === "hamam" && w[1] > HAMAM.A) return [-1.3, 3.0, HAMAM.A + 1.6];
  return [w[0] - HAMAM.D[0] * 2.4, 3.2, w[1] - HAMAM.D[2] * 2.4];
};

const SetCiz: React.FC<{ set: SetAd; p: Prm; T: number; k: Kam; W: number; H: number; pozlama: number; filtre: string; bloom: number }> = ({ set, p, T, k, W, H, pozlama, filtre, bloom }) => {
  const h: Prm = p.hamam ?? {}, s: Prm = p.sokak ?? {};
  return (
    <AbsoluteFill style={{ filter: filtre }}>
      <Sahne3D k={k} w={W} h={H} pozlama={pozlama}>
        {set === "hamam" ? (
          <Hamam3D t={T} buhar={kf1(h.buhar, T, 1)} halvetAci={kf1(h.halvetAci, T, 0)} cikisAci={kf1(h.cikisAci, T, 0)}
            musluk={((h.musluk as number[][][] | undefined) ?? []).map((m) => kf1(m, T, 0))} sutun={kf1(h.sutun, T, 1)} />
        ) : set === "sokak" ? (
          <Sokak80 t={T} araclar={s.araclar} hamamKapi={kf1(s.hamamKapi, T, 0)} hamamBuhar={kf1(s.hamamBuhar, T, 0.6)} tabelaYer={s.tabelaYer} pencereler={s.pencereler} sandalyeler={s.sandalyeler} />
        ) : (
          <HavuzOdasi t={T} {...(p.havuz ?? {})} />
        )}
        <BREfekt w={W} h={H} bloom={bloom} />
      </Sahne3D>
    </AbsoluteFill>
  );
};

/** parmak ucu insert'i (genel): avuç bize dönük, parmak uçları gözün önünde; başparmak uçlara sürtünür; uçlarda sulu pembe iz (kan: 0..1) */
const ParmakKan: React.FC<{ c: number[]; sur: number; t: number; kan: number; tane: number }> = ({ c, sur, t, kan, tane }) => {
  const s = c[2], u = 400 * s, bx = c[0] + 0.12 * u, by = c[1] + 0.62 * u;
  const uc = [[-0.38, 1.62], [-0.13, 1.72], [0.1, 1.66]].map(([x, y], i) => elEkran(bx, by, -96, u, [x, y - 0.5 * sur * (0.8 - i * 0.1)]));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <AcikAvuc c={[c[0], c[1]]} s={s} sur={sur} t={t} tane={tane} taneRenk={["#8a7452", "#5e4c34"]} />
      {kan > 0.01 ? uc.map((p, i) => (
        <g key={i} opacity={kan * (i === 1 ? 1 : 0.7)}>
          <ellipse cx={p[0]} cy={p[1]} rx={22 * s} ry={15 * s} fill="#e06a78" opacity={0.55} />
          <ellipse cx={p[0] + 4 * s} cy={p[1] + 3 * s} rx={10 * s} ry={6 * s} fill="#c23848" opacity={0.6} />
          <ellipse cx={p[0] - 6 * s} cy={p[1] - 4 * s} rx={7 * s} ry={3 * s} fill="#ffffff" opacity={0.5} />
        </g>
      )) : null}
    </svg>
  );
};

const Sahne3DIns: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const p = React.useMemo(() => prm(text), [text]);
  const r = f / fps + ((p.t0 as number) ?? 0);
  const T = p.zaman ? kfL(p.zaman, r, [r])[0] : r;
  const fT = Math.round(T * fps);   // karakter döngüleri (adım, kırpma) hikâye zamanıyla akar: geri sarmada geri oynar
  const ad = basamak<string>(p.kurgu, r, "");
  const pl: Prm = p.plan?.[ad] ?? {};
  const set: SetAd = (pl.set ?? p.set ?? "hamam") as SetAd;

  const kv = (pl.kamL ? kfL : kf)(pl.kam, r, [0, 1.6, 4, 0, 0, 0, 50]);
  const el = (pl.elde as number) ?? 0.2;
  const sr = kf1(pl.sars, r, 0);
  const k: Kam = {
    x: kv[0], y: kv[1], z: kv[2],
    yaw: kv[3] + el * nz(r * 0.7, 1) + sr * nz(r * 31, 7), pitch: kv[4] + el * 0.7 * nz(r * 0.6, 2) + sr * nz(r * 29, 8),
    roll: kv[5] + el * 0.4 * nz(r * 0.5, 3) + sr * 0.6 * nz(r * 27, 9), fov: kv[6],
  };
  const bgBlur = kf1(pl.bgBlur, r, 0);
  const film = (pl.film as string) ?? FILM[set];
  const bloom = (pl.bloom as number) ?? (set === "hamam" ? 0.3 : 0.15);
  const pozlama = (pl.pozlama as number) ?? (set === "sokak" ? 1.0 : 1.0);
  const gecis: Prm | undefined = pl.gecis;
  const gu = gecis ? kf1(gecis.u, r, 1) : 1;

  const kisiler = ((p.kisiler as Prm[] | undefined) ?? [])
    .filter((c) => (!pl.kisiler || (pl.kisiler as string[]).includes(c.ad)) && pl.ust !== c.ad && kf1(c.gor, T, 1) > 0.5 && (c.set ?? set) === set)
    .map((c) => ({ c, w: kfL(c.w, T, [0, 0]) as V2 }))
    .map((o) => ({ ...o, d: Math.hypot(o.w[0] - k.x, o.w[1] - k.z) }))
    .sort((a, b) => b.d - a.d);
  const ustK: Prm | undefined = pl.ust ? (p.kisiler as Prm[]).find((c) => c.ad === pl.ust) : undefined;
  const geri = kf1(p.geriSar, r, 0);
  const ins = pl.insert as string | undefined;
  const ep: Prm = pl.el ?? {};

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `${bgBlur > 0.05 ? `blur(${bgBlur.toFixed(2)}px)` : ""}${geri > 0.01 ? ` blur(${(geri * 2.2).toFixed(2)}px)` : ""}` || undefined }}>
        <SetCiz set={set} p={p} T={T} k={k} W={W} H={H} pozlama={pozlama} filtre={film} bloom={bloom} />
        {gecis && gu < 0.999 ? (
          <AbsoluteFill style={{ opacity: 1 - gu }}><SetCiz set={gecis.set as SetAd} p={p} T={T} k={gecis.kam ? (() => { const g = kf(gecis.kam, r, kv); return { x: g[0], y: g[1], z: g[2], yaw: g[3], pitch: g[4], roll: g[5], fov: g[6] }; })() : k} W={W} H={H} pozlama={pozlama} filtre={FILM[gecis.set as SetAd]} bloom={bloom} /></AbsoluteFill>
        ) : null}
        {ins ? null : kisiler.map(({ c, w }) => (
          <AbsoluteFill key={c.ad} style={{ filter: film }}>
            <Karakter3D k={k} W={W} H={H} t={T} f={fT} fps={fps} t0={0} id={c.id} w={w} q={c.q} boy={c.boy ?? 1.62}
              hazir={HAZIR[set]} pus={PUS[set]} golge={c.yat ? false : GOLGE[set]} anahtarDunya={anahtarNokta(set, w)} pusId={`s3p_${c.ad}`}
              blur={kf1(pl.kisiBlur?.[c.ad], r, 0)} taban={kf1(c.taban, T, 0)} yat={kf1(c.yat, T, 0)} kesY={c.kesY} uzakBlur={set === "sokak" ? [9, 0.12] : [4, 0.3]} />
          </AbsoluteFill>
        ))}
        {ustK && !ins ? (
          <AbsoluteFill style={{ filter: film }}>
            <DuzKarakter u={{ id: ustK.id, q: ustK.q, yer: pl.ustYer, su: pl.ustSu, sac: pl.ustSac, blur: pl.ustBlur }} t={T} f={fT} fps={fps} t0={0} W={W} H={H}
              hazir={set === "hamam" ? HAMAM_KARAKTER_ISIK : HAVUZ_KARAKTER_ISIK} />
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      {ins === "parmak" || ins === "avuc" ? (
        <AbsoluteFill style={{ filter: film }}>
          {(() => {
            const tr = (ep.titre as number) ?? 5, jx = tr * nz(r * 9, 4), jy = tr * nz(r * 8, 5);
            const c = kf(ep.c, r, [540, 900, 1.25]);
            return <div style={{ position: "absolute", inset: 0, transform: `translate(${jx}px, ${jy}px)` }}>
              <ParmakKan c={c} sur={kf1(ep.sur, r, 0.5)} t={T} kan={kf1(ep.kan, r, 0)} tane={ins === "avuc" ? ((ep.tane as number) ?? 14) : 0} />
            </div>;
          })()}
          <AbsoluteFill style={{ background: set === "sokak" ? "radial-gradient(ellipse 60% 40% at 60% 30%, rgba(255,236,200,0.14), rgba(0,0,0,0) 70%)" : "radial-gradient(ellipse 50% 35% at 50% 25%, rgba(255,240,214,0.16), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
        </AbsoluteFill>
      ) : null}
      {pl.beyaz ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, #fbf8f2, #efe8dc)", opacity: kf1(pl.beyaz, r, 0) }} /> : null}
      {geri > 0.01 ? <GeriSarKatman u={geri} t={r} f={f} /> : null}
      {pl.karart ? <AbsoluteFill style={{ background: "#000", opacity: kf1(pl.karart, r, 0) }} /> : null}
      <BRSonrasi gren={set === "sokak" ? 0.06 : 0.05} />
    </AbsoluteFill>
  );
};

export const Insert27: React.FC<{ kind: Insert27Kind; dur: number; text?: string[] }> = ({ text }) => ((getInputProps() as { gorselYok?: boolean }).gorselYok ? null : <Sahne3DIns text={text} />);
