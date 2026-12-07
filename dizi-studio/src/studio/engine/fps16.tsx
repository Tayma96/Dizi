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
 * }
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Sahne3D, type Kam } from "./fps3d/Kamera3D";
import { BackroomsGercek, BREfekt } from "./fps3d/BackroomsGercek";
import { BRSonrasi, izdus } from "./fps3d/BRTest";
import { Karakter3D } from "./fps3d/Karakter3D";
import { Fener3D } from "./fps3d/Esya3D";
import { Esya } from "./Inserts16";
import { Telefon2D, YerdekiTelefon, TEL_W, TEL_H, type Ekran } from "./telefon2d";
import { TutanEl, AcikAvuc } from "./el2d";
import { KumCozulme, kumCozulmeIsik } from "./kum";
import { prm, kf, kf1, kfL, basamak, nz, type Prm, type V2 } from "./anahtar";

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
  const kv = (pl.kamL ? kfL : kf)(pl.kam, t, [0, 1.5, 0, 0, 0, 0, 60]);
  const el = (pl.elde as number) ?? 0.25;
  const k: Kam = { x: kv[0], y: kv[1], z: kv[2], yaw: kv[3] + el * nz(t * 0.7, 1), pitch: kv[4] + el * 0.7 * nz(t * 0.6, 2), roll: kv[5] + el * 0.4 * nz(t * 0.5, 3), fov: kv[6] };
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

  const sahne3d = (
    <AbsoluteFill style={{ filter: `contrast(0.92) saturate(1.08) brightness(1.05)${bgBlur > 0.05 ? ` blur(${bgBlur.toFixed(2)}px)` : ""}` }}>
      <Sahne3D k={k} w={W} h={H} pozlama={1.0}>
        <BackroomsGercek kam={{ x: k.x, z: k.z }} t={t} w={W} h={H} ek={ekIsik} />
        {fenYerde ? <Fener3D w={fenW} /> : null}
        <BREfekt w={W} h={H} bloom={0.15} />
      </Sahne3D>
    </AbsoluteFill>
  );

  if (pl.tip === "el") {
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        {sahne3d}
        <ElInsert sahne={pl.sahne} t={t} p={p} kay={kayEl} ekran={ekran} hop={hop} sure={sure} tus={tusStr} basili={basili} kir={kir} telIsik={telIsik} ad={(tel.ad as string) ?? ""} saat={(tel.saat as string) ?? ""} />
        <BRSonrasi gren={0.05} />
      </AbsoluteFill>
    );
  }

  const kimlik = { ad: (tel.ad as string) ?? "", saat: (tel.saat as string) ?? "" };
  const FILM = "contrast(0.92) saturate(1.08) brightness(1.05)";
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {sahne3d}
      {pl.siluet ? <AbsoluteFill style={{ filter: `blur(${bgBlur.toFixed(2)}px)` }}><Siluet k={k} W={W} H={H} w={[sil[0], sil[1]]} gor={sil[2]} t={t} /></AbsoluteFill> : null}
      {telYerde ? <YerdekiTelefon P={P} W={W} H={H} x={telW[0] + kay[0]} z={telW[1] + kay[1]} rot={telW[2] + kay[2]} blur={telBlur} filtre={FILM} ekran={ekran} t={t} isik={telIsik} {...kimlik} /> : null}
      {eceVar ? (
        <AbsoluteFill style={{ filter: FILM }}>
          <Karakter3D k={k} W={W} H={H} t={t} f={f} fps={fps} t0={t0} id="ece_crop_etek" w={eceW} q={p.ece} blur={eceBlur} pusId="brPus16"
            pratik={{ guc: 0.5 * telYuz }}
            ekle={t >= (p.fener?.kemer ?? 999) ? ({ ayak, size }) => (
              // B14 el feneri, sönük, kemere (sağ kalça) sıkıştırılmış
              <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "brightness(0.95)" }}><Esya n="fenerKapali" x={ayak[0] + 0.055 * size} y={ayak[1] - 0.315 * size} s={(size / 1000) * 0.4} a={-10} /></svg>
            ) : undefined} />
        </AbsoluteFill>
      ) : null}
      <BRSonrasi gren={0.05} />
    </AbsoluteFill>
  );
};

/** 2D el insertleri: ekran ortasında telefon + el; arka plan bulanık 3D (plan kam'ı) */
const ElInsert: React.FC<{ sahne: string; t: number; p: Prm; kay: number; ekran: Ekran; hop: number; sure: number; tus: string; basili: string; kir: number; telIsik: number; ad: string; saat: string }> = ({ sahne, t, p, kay, ekran, hop, sure, tus, basili, kir, telIsik, ad, saat }) => {
  const e: Prm = p.el ?? {};
  const tr = (e.titre as number) ?? 6;
  const jx = tr * nz(t * 9, 4), jy = tr * nz(t * 8, 5);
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

export const Insert26: React.FC<{ kind: Insert26Kind; dur: number; text?: string[] }> = ({ text }) => <B16BR text={text} />;
