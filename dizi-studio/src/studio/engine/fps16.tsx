/* =====================================================================================
 * 7/24 Bölüm 15 (dosyalar 724-16-*): "b16_br" — gerçekçi Seviye 0 backrooms (BackroomsGercek, 3D) + 2D Ece + 2D insertler.
 * Görüntü yönetmeni, aşama 1 (0–55,8 sn). Üreteç: tools/b16.py (zamanlar tek yerden).
 * Yalnız KURGU burada; parçalar genel modüllerde: fps3d/Karakter3D (2D rig -> 3D sahne), telefon2d (telefon + homografi),
 * el2d (tutan el, açık avuç), kum (kuma dönüşme), fps3d/Esya3D (fener), anahtar (kf/kfL/basamak/nz).
 *
 * ZAMAN: bütün anahtarlar SAHNE zamanında (sn); her vuruş t0 verir. t = kare/fps + t0.
 * p = {
 *   t0, kurgu [[t, planAdı]],
 *   plan: { ad: {
 *     tip: "3d" | "el",
 *     kam [[t, x,y,z, yaw,pitch,roll, fov]]  (3d; yaw 0 = -z'ye bakış, + = sola)
 *     elde: genlik (derece, el kamerası nefesi), bgBlur [[t,px]] (3d katman bulanıklığı), eceBlur [[t,px]], telBlur [[t,px]]
 *     ece: false -> Ece çizilmez (POV), siluet: true -> sarı tulumlu siluet çizilir
 *     sahne (el): "al" | "kirmizi" | "tus" | "kum" | "avuc"   (2D insert; arka plan = kam'dan bulanık 3D)
 *   } },
 *   ece: karakter q (Inserts16 karakter() anahtarları, sahne zamanı), eceW [[t,x,z]] (ayak dünya noktası),
 *   tel: { w:[x,z,rotDeg], kay [[t,dx,dz,drot]] (titreşimle kayma), ekran [[t, "gelen"|"acik"|"tus"|"bitti"|"sonuk"]],
 *          hop (hoparlör açılma zamanı), tus [[t, "1"|"11"]], kum: başlangıç zamanı, el: halıdan alınma zamanı, isik [[t, 0..1]] },
 *   fener: { w:[x,z,rotDeg], al: halıdan alınma zamanı },
 *   siluet [[t, x, z, görünürlük]],
 *   el: { kay [[t,0..1]] (kaydırma ilerlemesi), bas [[t,0..1]] (başparmak basma), titre: genlik px }
 *   --- AŞAMA 2 (tulumlular + kaçış; hepsi genel modüllere bağlanır) ---
 *   kisiler: [{ ad, id, boy, w [[t,x,z]], q (karakter anahtarları), gor [[t,0..1]] }]  (Ece ile birlikte uzaklığa göre sıralanır)
 *   br: { t: geçerlilik başı, alan {bos, ek}, olu [[x0,z0,x1,z1,taban,yum]] }  (BackroomsGercek yerleşim ekleri + ölü bölgeler)
 *   kova: { w [x,z,rot], devril [[t,v]], su [[t,v]], kay [[t,dx,dz]] }
 *   plan ekleri: bob (m; koşan kameranın adım sekmesi), ortu [[x,z],[x,z]] (geçit pervazları: duvar ötesindeki karakter yalnız geçitten görünür), kisiBlur {ad: [[t,px]]},
 *     karanlik: false (Ece'yi karartma), tip "el" + sahne "anahtar" (eldivenli avuç + anahtarlık insert'i; p.anahtar ile)
 *   anahtar: { el [[t, x, y]] (Ece'nin eli), dus [[t,0..1]] (düşüş), kapan [[t,0..1]] (eldivenin kapanması), acil [[t,0..1]] }
 *   --- AŞAMA 3 (yaratık, delik, boru, havuz; hepsi genel modüller) ---
 *   plan.tip "boru": POV boru kaydırağı (Boru3D), kamera boruKam(p.boru.yol, s): plan.s [[t,0..1]], plan.roll [[t,der]], plan.fov
 *   plan.tip "havuz": havuz odası (HavuzOdasi, p.havuz props); plan.ust true -> p.ust tepeden yatan karakter (DuzKarakter)
 *   p.ust: { id, q, yer [[t, x, y, size, rotDeg]] } (ekran px; ayak noktası + gövde ortası çevresinde dönüş)
 *   p.delik: { t, ...Delik3D props } (backrooms duvarındaki ağız; t'den sonra çizilir; duvar alan.ek ile bölünmüş olmalı)
 *   br.yanik [[x,z,titrek]]: ölü bölgede yanan tek armatür; p.fener.dus: kemerden düşme zamanı; p.fener.isik [[t,x,y,z,guc]]: yanan fenerin noktasal ışığı
 *   kisiler[].isikW [[t,x,y,z]]: anahtar ışığın dünya noktası (fener alttan); kisiler[].esya {n, t0, t1, d:[dx,dy], s, a}: gövdeye 2D eşya
 *   p.tutma: { kim, g [[t,0..1]], omuz:[dx,y,dz], agiz:y }: kim'in kolu Ece'nin ağzını kapatır (tekinsiz el, eşit parmaklar)
 * }
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { Sahne3D, type Kam } from "./fps3d/Kamera3D";
import { BackroomsGercek, BREfekt } from "./fps3d/BackroomsGercek";
import { BRSonrasi, izdus } from "./fps3d/BRTest";
import { Karakter3D } from "./fps3d/Karakter3D";
import { Fener3D, Kova3D } from "./fps3d/Esya3D";
import { brKaranlik, type BROlu } from "./fps3d/BackroomsGercek";
import { brLambalar } from "./fps3d/Karakter3D";
import { ElAnatomik, EL_POZ, type ElPoz } from "./el";
import { Esya } from "./Inserts16";
import { Telefon2D, YerdekiTelefon, TEL_W, TEL_H, type Ekran } from "./telefon2d";
import { TutanEl, AcikAvuc } from "./el2d";
import { KumCozulme, kumCozulmeIsik } from "./kum";
import { prm, kf, kf1, kfL, basamak, nz, type Prm, type V2 } from "./anahtar";
import { HavuzOdasi, HAVUZ_KARAKTER_ISIK } from "./fps3d/HavuzOdasi";
import { Boru3D, boruKam } from "./fps3d/Boru3D";
import { Delik3D } from "./fps3d/Delik3D";
import { karakter } from "./Inserts16";
import { Aydinlat } from "./isik";

export type Insert26Kind = "b16_br";
export const INSERT26_KINDS: Insert26Kind[] = ["b16_br"];

/** sarı tulumlu basit siluet (aşama 2'de gerçek model gelecek): dünya noktası, flu, pusa gömülü (renk uzaklıkla pus rengine kayar).
 *  2D katman: örtülmeyi hesaba katmaz; yolu kameradan açık görüş hattında seç. */
const Siluet: React.FC<{ k: Kam; W: number; H: number; w: [number, number]; gor: number; t: number }> = ({ k, W, H, w, gor, t }) => {
  if (gor <= 0.01) return null;
  const P = izdus(k, W, H);
  const a = P([w[0], 0, w[1]]), b = P([w[0], 1.78, w[1]]);
  if (a.d < 0.3) return null;
  const h = a.s[1] - b.s[1], s = h / 178, [x, y] = a.s;
  const ad = Math.sin(t * 7.5) * 6;   // yürüyüş: bacaklar
  const pus = Math.min(0.75, (1 - Math.exp(-((0.052 * a.d) ** 2))) * 1.4 + 0.1);
  const karis = (c: string) => {
    const p = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), q = [0xbb, 0xa6, 0x64];
    return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * pus)).join(",")})`;
  };
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `blur(${(4 + a.d * 0.2).toFixed(1)}px)`, opacity: gor * 0.85 }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d={`M -14 0 L ${-12 + ad} -78 L 12 -78 L ${14 - ad} 0 Z`} fill={karis("#8a6c18")} />
        <path d={`M -24 -76 Q -27 -132 -18 -142 L 18 -142 Q 27 -132 24 -76 Z`} fill={karis("#b8921e")} />
        <path d={`M -24 -136 L -31 -84 M 24 -136 L 31 -84`} stroke={karis("#a6851c")} strokeWidth={10} strokeLinecap="round" />
        <path d={`M -15 -142 Q -17 -178 0 -178 Q 17 -178 15 -142 Z`} fill={karis("#bd9724")} />
        <rect x={-10} y={-168} width={20} height={14} rx={6} fill={karis("#1a1a14")} />
      </g>
    </svg>
  );
};

/* ================================================================ ana bileşen */
const B16BR: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const p = React.useMemo(() => prm(text), [text]);
  const t0 = (p.t0 as number) ?? 0;
  const t = f / fps + t0;
  const ad = basamak<string>(p.kurgu, t, "P1");
  const pl: Prm = p.plan?.[ad] ?? {};
  const tel: Prm = p.tel ?? {};
  const ekran = basamak<Ekran>(tel.ekran, t, "gelen");
  const telIsik = kf1(tel.isik, t, 1);
  const kayEl = kf1(p.el?.kay, t, 0);
  const hop = t >= (tel.hop ?? 999) ? 1 : 0;
  const sure = Math.max(0, t - (tel.acildi ?? 999));
  const tusStr = basamak<string>(tel.tus, t, "");
  const basili = basamak<string>(tel.basili, t, "");
  const kir = kf1(tel.kir, t, 0);

  // kamera (+ el kamerası nefesi)
  const kv0 = (pl.kamL ? kfL : kf)(pl.kam, t, [0, 1.5, 0, 0, 0, 0, 60]);
  const bk = pl.tip === "boru" && p.boru ? boruKam(p.boru.yol, kf1(pl.s, t, 0), { roll: kf1(pl.roll, t, 0), fov: (pl.fov as number) ?? 70, pitchEk: (pl.pitchEk as number) ?? 0 }) : null;
  const kv = bk ? [bk.x, bk.y, bk.z, bk.yaw, bk.pitch, bk.roll, bk.fov] : kv0;
  const el = (pl.elde as number) ?? 0.25;
  const bob = ((pl.bob as number) ?? 0) * Math.abs(Math.sin(t * Math.PI * 3.33));   // koşan kamera: adım sekmesi (m)
  const k: Kam = { x: kv[0], y: kv[1] - bob, z: kv[2], yaw: kv[3] + el * nz(t * 0.7, 1), pitch: kv[4] + el * 0.7 * nz(t * 0.6, 2), roll: kv[5] + el * 0.4 * nz(t * 0.5, 3), fov: kv[6] };
  const bgBlur = kf1(pl.bgBlur, t, 0);
  const eceBlur = kf1(pl.eceBlur, t, 0);
  const telBlur = kf1(pl.telBlur, t, 0);
  const P = izdus(k, W, H);

  // halıdaki telefon (alınana dek) ve fener
  const telW = tel.w as [number, number, number] | undefined;
  const kay = kf(tel.kay, t, [0, 0, 0]);
  const telYerde = telW && t < (tel.el ?? 999);
  const fenW = p.fener?.w as [number, number, number] | undefined;
  const fenYerde = fenW && t < (p.fener?.al ?? 999);
  const ekIsik = telYerde && ekran !== "sonuk" ? { p: [telW[0] + kay[0], 0.09, telW[1] + kay[1]] as [number, number, number], renk: "#b8d0ff", guc: 0.12 * telIsik } : null;

  const eceW = kfL(p.eceW, t, [0.25, -4.1]) as V2;
  const eceVar = pl.ece !== false && p.ece;
  const telYuz = kf1(p.telYuz, t, 0);   // Ece'nin yüzüne vuran ekran ışığı (0..1)
  const sil = kfL(p.siluet, t, [0, 0, 0]);
  // aşama 2: yerleşim ekleri / ölü bölgeler (yalnız br.t'den sonra; aşama 1 aynen kalır)
  const brV = p.br3 && t >= (p.br3.t ?? 0) ? p.br3 : p.br && t >= (p.br.t ?? 0) ? p.br : null;   // br3: aşama 3 yerleşimi (sapak uzar, delik)
  const olu = (brV?.olu as BROlu[] | undefined) ?? undefined;
  const yanik = brV?.yanik as number[][] | undefined;
  const lambalar = React.useMemo(() => (olu ? brLambalar(olu, yanik) : undefined), [olu, yanik]);
  const fenIsik = p.fener?.isik && t >= (p.fener.isik[0]?.[0] ?? 999) ? kf(p.fener.isik, t, [0, 0, 0, 0]) : null;
  const ekIsik2 = fenIsik && fenIsik[3] > 0.001 ? { p: [fenIsik[0], fenIsik[1], fenIsik[2]] as [number, number, number], renk: "#fff0d2", guc: fenIsik[3] } : null;
  const delik: Prm | null = p.delik && t >= (p.delik.t ?? 0) ? p.delik : null;
  const kova: Prm | null = p.kova ?? null;

  const sahne3d = pl.tip === "boru" || pl.tip === "havuz" ? (
    <AbsoluteFill style={{ filter: `contrast(0.95) saturate(1.02)${bgBlur > 0.05 ? ` blur(${bgBlur.toFixed(2)}px)` : ""}` }}>
      <Sahne3D k={k} w={W} h={H} pozlama={(pl.pozlama as number) ?? 1.0}>
        {pl.tip === "boru" ? <Boru3D yol={p.boru.yol} r={p.boru.r} gecis={p.boru.gecis} t={t} s={kf1(pl.s, t, 0)} guc={kf1(pl.guc, t, 1)} /> : <HavuzOdasi t={t} {...(p.havuz ?? {})} />}
        <BREfekt w={W} h={H} bloom={(pl.bloom as number) ?? 0.2} />
      </Sahne3D>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ filter: `contrast(0.92) saturate(1.08) brightness(1.05)${bgBlur > 0.05 ? ` blur(${bgBlur.toFixed(2)}px)` : ""}` }}>
      <Sahne3D k={k} w={W} h={H} pozlama={1.0}>
        <BackroomsGercek kam={{ x: k.x, z: k.z }} t={t} w={W} h={H} ek={ekIsik2 ?? ekIsik} alan={brV?.alan} olu={olu} yanik={yanik} />
        {delik ? <Delik3D {...(delik as unknown as React.ComponentProps<typeof Delik3D>)} t={t} /> : null}
        {fenIsik && p.fener?.yer && t < (p.fener.kalk ?? 999) ? <Fener3D w={p.fener.yer} /> : null}
        {fenYerde ? <Fener3D w={fenW} /> : null}
        {kova ? <Kova3D w={kova.w} devril={kf1(kova.devril, t, 0)} su={kf1(kova.su, t, 0)} kay={kf(kova.kay, t, [0, 0]) as [number, number]} /> : null}
        <BREfekt w={W} h={H} bloom={0.15} />
      </Sahne3D>
    </AbsoluteFill>
  );

  if (pl.tip === "el") {
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        {sahne3d}
        {pl.sahne === "anahtar" ? <AnahtarInsert t={t} a={p.anahtar ?? {}} /> : null}
        <ElInsert sahne={pl.sahne} t={t} p={p} kay={kayEl} ekran={ekran} hop={hop} sure={sure} tus={tusStr} basili={basili} kir={kir} telIsik={telIsik} ad={(tel.ad as string) ?? ""} saat={(tel.saat as string) ?? ""} />
        <BRSonrasi gren={0.05} />
      </AbsoluteFill>
    );
  }

  if (pl.tip === "boru" || pl.tip === "havuz") {
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        {sahne3d}
        {pl.ust && p.ust ? <DuzKarakter u={pl.ustYer ? { ...p.ust, yer: pl.ustYer } : p.ust} t={t} f={f} fps={fps} t0={t0} W={W} H={H} /> : null}
        {pl.karart ? <AbsoluteFill style={{ background: "#000", opacity: kf1(pl.karart, t, 0) }} /> : null}
        <BRSonrasi gren={0.05} />
      </AbsoluteFill>
    );
  }
  const kimlik = { ad: (tel.ad as string) ?? "", saat: (tel.saat as string) ?? "" };
  // tulumlular (ve ileride başka kişiler): dünya noktası + görünürlük
  const kisiler = ((p.kisiler as Prm[] | undefined) ?? [])
    .filter((c) => pl.kisiler !== false && kf1(c.gor, t, 1) > 0.5)
    .map((c) => ({ ad: c.ad as string, id: (c.id as string) ?? "tulumlu", boy: (c.boy as number) ?? 1.8, w: kfL(c.w, t, [0, 0]) as V2, q: c.q as Prm,
      isikW: c.isikW ? (kf(c.isikW, t, [0, 0, 0]) as [number, number, number]) : undefined, esya: c.esya as Prm | undefined }));
  const FILM = "contrast(0.92) saturate(1.08) brightness(1.05)";
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {sahne3d}
      {pl.siluet ? <AbsoluteFill style={{ filter: `blur(${bgBlur.toFixed(2)}px)` }}><Siluet k={k} W={W} H={H} w={[sil[0], sil[1]]} gor={sil[2]} t={t} /></AbsoluteFill> : null}
      {telYerde ? <YerdekiTelefon P={P} W={W} H={H} x={telW[0] + kay[0]} z={telW[1] + kay[1]} rot={telW[2] + kay[2]} blur={telBlur} filtre={FILM} ekran={ekran} t={t} isik={telIsik} {...kimlik} /> : null}
      {[...(eceVar ? [{ ad: "ECE", d: Math.hypot(eceW[0] - k.x, eceW[1] - k.z) }] : []), ...kisiler.map((c) => ({ ad: c.ad as string, d: Math.hypot(c.w[0] - k.x, c.w[1] - k.z) }))]
        .sort((a, b) => b.d - a.d).map(({ ad }) => {
          if (ad !== "ECE") {
            const c = kisiler.find((x) => x.ad === ad)!;
            return (
              <AbsoluteFill key={ad} style={{ filter: FILM }}>
                <Karakter3D k={k} W={W} H={H} t={t} f={f} fps={fps} t0={t0} id={c.id} w={c.w} q={c.q} boy={c.boy} blur={kf1(pl.kisiBlur?.[ad], t, 0)} pusId={`brPus16${ad}`}
                  lambalar={lambalar} ortu={pl.ortu} karanlik={olu ? brKaranlik(c.w[0], c.w[1], olu) * kf1(pl.karanlikK, t, 1) : 0} anahtarDunya={c.isikW}
                  ekle={c.esya && t >= c.esya.t0 && t < (c.esya.t1 ?? 999) ? ({ ayak, size }) => (
                    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><Esya n={c.esya!.n} x={ayak[0] + c.esya!.d[0] * size} y={ayak[1] + c.esya!.d[1] * size} s={(size / 1000) * (c.esya!.s ?? 0.4)} a={c.esya!.a ?? 0} /></svg>
                  ) : undefined} />
              </AbsoluteFill>
            );
          }
          return (
        <AbsoluteFill key="ECE" style={{ filter: FILM }}>
          <Karakter3D k={k} W={W} H={H} t={t} f={f} fps={fps} t0={t0} id="ece_crop_etek" w={eceW} q={p.ece} blur={eceBlur} pusId="brPus16"
            lambalar={lambalar} ortu={pl.ortu} karanlik={olu && pl.karanlik !== false ? brKaranlik(eceW[0], eceW[1], olu) * kf1(pl.karanlikK, t, 1) : 0}
            anahtarDunya={p.eceIsikW && t >= p.eceIsikW[0][0] ? (kf(p.eceIsikW, t, [0, 0, 0]) as [number, number, number]) : undefined}
            pratik={{ guc: 0.5 * telYuz }}
            ekle={t >= (p.fener?.kemer ?? 999) && t < (p.fener?.dus ?? 999) ? ({ ayak, size }) => (
              // B14 el feneri, sönük, kemere (sağ kalça) sıkıştırılmış
              <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "brightness(0.95)" }}><Esya n="fenerKapali" x={ayak[0] + 0.055 * size} y={ayak[1] - 0.315 * size} s={(size / 1000) * 0.4} a={-10} /></svg>
            ) : undefined} />
        </AbsoluteFill>
          );
        })}
      {p.tutma && pl.tutma !== false ? <Tutma k={k} W={W} H={H} t={t} u={p.tutma} kisiler={kisiler} eceW={eceW} karanlik={olu ? brKaranlik(eceW[0], eceW[1], olu) * kf1(pl.karanlikK, t, 1) : 0} /> : null}
      <BRSonrasi gren={0.05} />
    </AbsoluteFill>
  );
};

/** TEPEDEN YATAN KARAKTER (genel): 2D rig, ekran px yer + dönüş (yatay düzlemde sırtüstü; kamera tepeden bakarken önden görünüş = yatış).
 *  Su/zemin ışığı HAVUZ_KARAKTER_ISIK; yer [[t, x, y(ayak), size, rot]]. */
export const DuzKarakter: React.FC<{ u: Prm; t: number; f: number; fps: number; t0: number; W: number; H: number; hazir?: typeof HAVUZ_KARAKTER_ISIK }> = ({ u, t, f, fps, t0, W, H, hazir = HAVUZ_KARAKTER_ISIK }) => {
  const y = kf(u.yer, t, [540, 1500, 1000, 0]);
  const kc = karakter(u.id as string, { ...(u.q as Prm), yer: [[0, y[0], y[1], y[2]]] }, t, f, fps, -Math.round(t0 * fps));
  if (!kc) return null;
  const cx = y[0], cy = y[1] - 0.41 * y[2];
  const ks = { ...hazir, anahtar: { ...hazir.anahtar, kaynak: [cx, cy - y[2]] as V2 } };
  const su = kf1(u.su, t, 0);
  return (
    <AbsoluteFill style={{ transform: `rotate(${y[3].toFixed(2)}deg)`, transformOrigin: `${cx}px ${cy}px`, filter: `blur(${kf1(u.blur, t, 0).toFixed(2)}px)` }}>
      {u.sac ? (
        // suya yayılan saç: başın çevresinde dalgalı tutamlar (yatışı okutan ana ipucu), çok yavaş salınır
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 15 }, (_, i) => {
            const hx = cx, hy = y[1] - 0.735 * y[2];
            const a = ((-78 + (156 * i) / 14) * Math.PI) / 180 + 0.04 * Math.sin(t * 0.9 + i);
            const L = (0.2 + 0.12 * Math.abs(Math.sin(i * 2.3))) * y[2];
            const ex = hx + Math.sin(a) * L, ey = hy - Math.cos(a) * L;
            const mx = hx + Math.sin(a + 0.25 * Math.sin(i * 1.7 + t * 0.6)) * L * 0.55, my = hy - Math.cos(a + 0.25 * Math.sin(i * 1.7 + t * 0.6)) * L * 0.55;
            return <path key={i} d={`M ${hx} ${hy} Q ${mx} ${my} ${ex} ${ey}`} stroke={u.sac as string} strokeWidth={(0.028 - 0.0008 * Math.abs(i - 7)) * y[2]} strokeLinecap="round" fill="none" opacity={0.92} />;
          })}
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H }}>
        <Aydinlat isik={ks} merkez={[cx, cy]} boy={y[2]} t={t}>{kc.govde}</Aydinlat>
        {kc.on ? <Aydinlat isik={ks} merkez={[cx, cy]} boy={y[2]} t={t}>{kc.on}</Aydinlat> : null}
      </div>
      {su > 0.01 ? (
        // sığ su: gövdenin kenarına vuran ince menisküs parıltısı (yalnız kenar; hale DEĞİL)
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.5 * su }}>
          {[-1, 1].map((k) => <path key={k} d={`M ${cx + k * 0.115 * y[2]} ${cy - 0.3 * y[2]} Q ${cx + k * 0.15 * y[2]} ${cy} ${cx + k * 0.09 * y[2]} ${cy + 0.38 * y[2]}`} stroke="#f2ffff" strokeWidth={0.004 * y[2]} fill="none" strokeDasharray={`${0.03 * y[2]} ${0.02 * y[2]}`} strokeDashoffset={t * 40} />)}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** TUTMA (genel): arkadaki kişinin kolu öndeki kişinin ağzını kapatır. Kol omuzdan ağza (ten, kısa kol), el ağızda (tekinsiz: eşit parmak).
 *  u = { kim, g [[t,0..1]], omuz [dx, y, dz] (kim'in ayağına göre dünya), agiz y (Ece ağız yüksekliği m), titre px } */
const Tutma: React.FC<{ k: Kam; W: number; H: number; t: number; u: Prm; kisiler: { ad: string; w: V2 }[]; eceW: V2; karanlik: number }> = ({ k, W, H, t, u, kisiler, eceW, karanlik }) => {
  const g = kf1(u.g, t, 0);
  const c = kisiler.find((x) => x.ad === u.kim);
  if (g < 0.02 || !c) return null;
  const P = izdus(k, W, H);
  const om = (u.omuz as number[]) ?? [0.18, 1.4, 0.05];
  const a = P([c.w[0] + om[0], om[1], c.w[1] + om[2]]);
  const m = P([eceW[0], (u.agiz as number) ?? 1.45, eceW[1]]);
  const ayak = P([eceW[0], 0, eceW[1]]), tepe = P([eceW[0], 1.62, eceW[1]]);
  if (a.d < 0.1 || m.d < 0.1) return null;
  const sz = ayak.s[1] - tepe.s[1];
  const tr = ((u.titre as number) ?? 0) * kf1(u.titreG, t, 0);
  const mx = m.s[0] + tr * nz(t * 13, 7), my = m.s[1] + tr * nz(t * 11, 8);
  // dirsek: omuz-ağız arası, aşağı sarkık
  const ex = a.s[0] + (mx - a.s[0]) * 0.45, ey = Math.max(a.s[1], my) + sz * 0.1;
  const tx = a.s[0] + (ex - a.s[0]) * g, ty = a.s[1] + (ey - a.s[1]) * g;
  const hx = ex + (mx - ex) * g, hy = ey + (my - ey) * g;
  const aci = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI;
  const kol = sz * 0.05;
  const kr = Math.max(0, Math.min(1, karanlik));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `brightness(${(1 - 0.85 * kr).toFixed(3)})` }}>
      <path d={`M ${a.s[0]} ${a.s[1]} L ${tx} ${ty} L ${hx} ${hy}`} stroke="#3d2a20" strokeWidth={kol + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${a.s[0]} ${a.s[1]} L ${tx} ${ty} L ${hx} ${hy}`} stroke="#e3ae88" strokeWidth={kol} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${tx} ${ty} L ${hx} ${hy}`} stroke="#cf9a76" strokeWidth={kol * 0.35} fill="none" strokeLinecap="round" opacity={0.6} transform={`translate(0 ${kol * 0.22})`} />
      <ElAnatomik x={hx - Math.cos((aci * Math.PI) / 180) * sz * 0.03} y={hy} aci={(mx > a.s[0] ? 0 : 180) + (aci > 90 || aci < -90 ? -1 : 1) * 8} u={sz * 0.048} poz="bitisik" esit ten="#e3ae88" golge="#c08a68" detay={1} ayna={mx < a.s[0]} />
    </svg>
  );
};

/** iki el pozu arası karışım (insertlerde açılıp kapanan el) */
const pozKaris = (a: ElPoz, b: ElPoz, u: number): ElPoz => {
  const l = (x: number, y: number) => x + (y - x) * u;
  return {
    parmak: a.parmak.map((pa, i) => ({ yay: l(pa.yay, b.parmak[i].yay), kiv: l(pa.kiv, b.parmak[i].kiv) })) as ElPoz["parmak"],
    bas: { aci: l(a.bas.aci, b.bas.aci), kiv: l(a.bas.kiv, b.bas.kiv), acik: l(a.bas.acik ?? 0.5, b.bas.acik ?? 0.5) },
    yuz: u < 0.5 ? a.yuz : b.yuz,
  };
};

/** market anahtarlığı (2D, ekran px): halka + 3 anahtar + yazısız plastik etiket; s ölçek, a açı (derece, halkadan sarkar) */
export const Anahtarlik2D: React.FC<{ x: number; y: number; s: number; a?: number; sallan?: number }> = ({ x, y, s, a = 0, sallan = 0 }) => {
  const O = "#2b1d1a";
  const anahtar = (dx: number, rot: number, renk: string, k: number) => (
    <g key={k} transform={`rotate(${rot + sallan * (k - 1) * 6}) translate(${dx} 0)`}>
      <path d="M -13 18 a 15 15 0 1 1 26 0 L 6 22 L 6 34 L -6 34 L -6 22 Z" fill={renk} stroke={O} strokeWidth={2.4} />
      <circle cx={0} cy={8} r={4.5} fill="#1a1612" opacity={0.75} />
      <path d={`M -4 34 L -4 104 L 4 104 L 4 96 L 10 96 L 10 88 L 4 88 L 4 80 L 9 80 L 9 70 L 4 70 L 4 34 Z`} fill={renk} stroke={O} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M -1 40 V 100" stroke="#ffffff" strokeWidth={1.6} opacity={0.45} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <circle cx={0} cy={0} r={17} fill="none" stroke="#8e9296" strokeWidth={4.5} />
      <circle cx={0} cy={0} r={17} fill="none" stroke="#e8ecee" strokeWidth={1.4} opacity={0.6} />
      {anahtar(-6, 18, "#c9a640", 0)}
      {anahtar(2, -4, "#b9bcc0", 1)}
      {anahtar(8, -26, "#c9a640", 2)}
      {/* plastik etiket (yazısız): kalın, köşeleri yuvarlak, deliğinden halkaya */}
      <g transform={`rotate(${-48 + sallan * 10}) translate(0 16)`}>
        <rect x={-15} y={0} width={30} height={64} rx={9} fill="#c8282c" stroke={O} strokeWidth={2.4} />
        <circle cx={0} cy={9} r={4} fill="#5a1214" />
        <rect x={-10} y={22} width={20} height={34} rx={4} fill="#ffffff" opacity={0.18} />
      </g>
    </g>
  );
};

/** insert: Ece'nin eli anahtarlığı eldivenli avuca bırakır; eldiven kapanır (etiket yumruğun altından sarkar) */
const AnahtarInsert: React.FC<{ t: number; a: Prm }> = ({ t, a }) => {
  const ac = kf1(a.acil, t, 0);          // eldiven: tut -> avuç içi açık
  const kap = kf1(a.kapan, t, 0);        // kapanış (yumruk)
  const dus = kf1(a.dus, t, 0);          // anahtar: Ece'nin parmaklarından avuca
  const eceEl = kf(a.el, t, [560, -200]);
  const birak = kf1(a.birak, t, 0);      // Ece'nin parmakları açılır
  const ELD = { ten: "#1c1d20", golge: "#0b0c0e", tirnak: "#26282c", cizgiRenk: "#050506" };
  const gPoz = kap > 0.01 ? pozKaris(EL_POZ.avucIc, EL_POZ.yumruk, kap) : pozKaris(EL_POZ.tut, EL_POZ.avucIc, ac);
  // anahtar konumu: Ece'nin parmak ucundan avuç ortasına
  const ust: V2 = [eceEl[0] - 6, eceEl[1] + 300], avuc: V2 = (a.avuc as V2) ?? [556, 1290];
  const ax = ust[0] + (avuc[0] - ust[0]) * dus, ay = ust[1] + (avuc[1] - ust[1]) * (dus * dus);
  const sallan = Math.sin(t * 11) * (1 - dus) * 0.8 + (dus > 0.95 ? Math.sin(t * 16) * 0.4 * Math.max(0, 1 - (t % 10)) : 0);
  const keys = <Anahtarlik2D x={ax} y={ay} s={2.1} a={dus * 70} sallan={sallan} />;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* eldivenli el (bilek altta, parmaklar yukarı): avuç kameraya */}
        {kap < 0.5 ? null : <g transform="translate(0 0)">{keys}</g>}
        <ElAnatomik x={560} y={1500} aci={-96} u={330} poz={gPoz} detay={1} {...ELD} />
        {/* eldiven-tulum bileği: gri bant */}
        <rect x={430} y={1500} width={260} height={64} rx={14} fill="#8f9397" stroke="#050506" strokeWidth={4} transform="rotate(-6 560 1530)" />
        <rect x={420} y={1560} width={290} height={400} fill="#e6bc1c" stroke="#050506" strokeWidth={4} transform="rotate(-6 560 1530)" />
        {kap < 0.5 ? keys : null}
        {/* Ece'nin eli: yukarıdan, anahtarlığı halkasından tutar, bırakır */}
        <ElAnatomik x={eceEl[0]} y={eceEl[1]} aci={92} u={250} poz={pozKaris(EL_POZ.tut, EL_POZ.dogal, birak)} detay={1} ayna />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 35%, rgba(255,244,210,0.10), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/** 2D el insertleri: ekran ortasında telefon + el; arka plan bulanık 3D (plan kam'ı) */
const ElInsert: React.FC<{ sahne: string; t: number; p: Prm; kay: number; ekran: Ekran; hop: number; sure: number; tus: string; basili: string; kir: number; telIsik: number; ad: string; saat: string }> = ({ sahne, t, p, kay, ekran, hop, sure, tus, basili, kir, telIsik, ad, saat }) => {
  const e: Prm = p.el ?? {};
  const tr = (e.titre as number) ?? 6;
  const jx = tr * nz(t * 9, 4), jy = tr * nz(t * 8, 5);
  if (sahne === "anahtar") return null;
  if (sahne === "avuc") {
    const sur = kf1(e.sur, t, 0);
    const iz = kf(e.avucIz, t, [540, 900, 1.25]);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${jx * 0.6} ${jy * 0.6})`}><AcikAvuc c={[iz[0], iz[1]]} s={iz[2]} sur={sur} t={t} /></g>
        </svg>
        {/* tepe floresanından avuca yumuşak ışık */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 30% at 50% 40%, rgba(255,244,210,0.10), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      </AbsoluteFill>
    );
  }
  // telefon dörtgeni (ekran px): yerleşim + titreme
  const yer = kf(e.yer?.[sahne] ?? e.yer?.genel, t, [540, 860, 1.3, 0]);
  const s = yer[2], w = TEL_W * s, h = TEL_H * s;
  const x = yer[0] - w / 2 + jx, y = yer[1] - h / 2 + jy;
  const R: [number, number, number, number] = [x, y, w, h];
  const bpH = kf(e.bp, t, [0.7, 0.85]);   // başparmak hedefi (telefon içi oran)
  const bp: V2 = [x + w * bpH[0], y + h * bpH[1]];
  // kum: köşeden çözülme (genel modül kum.tsx); ekran ışığı ilk 0,6 sn'de söner, 0,5 sn'de kapanır
  const kumT = (p.tel?.kum as number) ?? 999;
  const dt = t - kumT;
  const sonuk = dt > 0.5 ? "sonuk" : ekran;
  const isik = kumCozulmeIsik(dt, telIsik);
  return (
    <AbsoluteFill>
      {sahne === "tus" ? (
        // omuz üstü: önde flu omuz + saç kütlesi
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "blur(16px)" }}>
          <path d="M -80 1920 L -80 1180 Q 60 1080 230 1130 Q 330 1170 360 1320 L 380 1920 Z" fill="#f4efe6" />
          <path d="M -120 1300 Q -60 640 120 560 Q 250 520 290 760 Q 300 1000 210 1180 Q 110 1260 -120 1300 Z" fill="#3a2418" />
          <path d="M 160 700 Q 230 860 200 1100" stroke="#5a3a28" strokeWidth={26} fill="none" />
        </svg>
      ) : null}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <TutanEl R={R} bp={bp} arka />
        <KumCozulme R={R} dt={dt} yer={1790} olcek={s}>
          <foreignObject x={x} y={y} width={w} height={h}>
            <div style={{ width: TEL_W, height: TEL_H, transform: `scale(${s})`, transformOrigin: "0 0" }}>
              <Telefon2D ekran={sonuk as Ekran} t={t} ad={ad} saat={saat} kay={kay} hop={hop} sure={sure} tus={tus} basili={basili} kir={kir} isik={isik} />
            </div>
          </foreignObject>
        </KumCozulme>
        <TutanEl R={R} bp={bp} arka={false} />
      </svg>
      {/* ekranın ele ve havaya vurduğu soğuk ışık */}
      {sonuk !== "sonuk" ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 48% 34% at ${(x + w / 2) / 10.8}% ${(y + h / 2) / 19.2}%, rgba(170,200,255,${0.1 * isik}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} /> : null}
    </AbsoluteFill>
  );
};

/** inputProps.gorselYok: görüntü çizilmez (yalnız ses miksi almak için hızlı render: --codec=wav) */
export const Insert26: React.FC<{ kind: Insert26Kind; dur: number; text?: string[] }> = ({ text }) => ((getInputProps() as { gorselYok?: boolean }).gorselYok ? null : <B16BR text={text} />);
