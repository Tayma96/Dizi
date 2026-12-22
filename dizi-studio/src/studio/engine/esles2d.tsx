/* =====================================================================================
 * EŞLEŞEN KARE / BÖLÜNMÜŞ EKRAN / CCTV (GENEL; "sahne2d" plan alanları). B20 (7/24 final) için yazıldı, bölümden bağımsız.
 * Arşiv kareleri dizinin kendi render'larından çıkarılmış küçük jpg'lerdir (public/<klasör>/esles/*.jpg; ffmpeg -ss <sn> ... -vf scale=540:960).
 *
 * plan.esles: [{ tip, src, r: [r0, r1] (plan zamanı, sahne2d r), ... }]
 *   tip "kare"     : tam ekran arşiv karesi (geçmiş anı). Girişte 2 karelik beyaz patlama, çıkışta 1 kare; hafif itme (canlı kalsın);
 *                    canli (doygunluk çarpanı, vars. 1.12) gerçeklik filminin TERSİ: dizinin canlı paleti.
 *   tip "bolunmus" : üst yarıda arşiv karesi, alt yarıda canlı sahne (sahne yukarıdan kaydir px kadar aşağı itilir; vars. 480 = kadraj
 *                    ortası alt yarının ortasına). Ortada ince çizgi. odak: [x%, y%] arşiv karesinin hangi bölgesi üst yarıya gelir.
 *                    giris: üst yarı perde gibi açılır (0,25 sn).
 * plan.cctv: { saat, kanal, geri [[r,0..1]] (geri sarma), tarama? } -> canlı sahne gri tonlu güvenlik kamerası görüntüsü olur
 *                    (tarama çizgileri, REC, zaman damgası, kanal adı; geri sarmada yırtık yatay bantlar + ◀◀ ve hızlı dönen saat).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { kf1, type Prm } from "./anahtar";

const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export type EslesGirdi = { tip: "kare" | "bolunmus"; src: string; r: [number, number]; odak?: [number, number]; canli?: number; kaydir?: number; itme?: number; giris?: boolean; etiket?: string };

/** sahne kabına uygulanacak dönüşüm (bölünmüş ekranda canlı sahne aşağı kayar) */
export const eslesSahneStil = (liste: EslesGirdi[] | undefined, r: number): React.CSSProperties | undefined => {
  const b = (liste ?? []).find((e) => e.tip === "bolunmus" && r >= e.r[0] && r < e.r[1]);
  if (!b) return undefined;
  const u = b.giris === false ? 1 : ss(b.r[0], b.r[0] + 0.3, r);
  return { transform: `translateY(${((b.kaydir ?? 480) * u).toFixed(1)}px)` };
};

export const EslesKatman: React.FC<{ liste?: EslesGirdi[]; r: number; fps: number }> = ({ liste, r, fps }) => {
  const aktif = (liste ?? []).filter((e) => r >= e.r[0] && r < e.r[1]);
  if (!aktif.length) return null;
  const kareSn = 1 / fps;
  return (
    <>
      {aktif.map((e, i) => {
        const yas = r - e.r[0], kalan = e.r[1] - r, sure = e.r[1] - e.r[0];
        const it = 1 + (e.itme ?? 0.035) * (yas / Math.max(0.3, sure));
        const [ox, oy] = e.odak ?? [50, 30];
        const filt = `saturate(${e.canli ?? 1.12}) contrast(1.03)`;
        if (e.tip === "kare") {
          const pop = yas < 2 * kareSn ? 0.85 * (1 - yas / (2 * kareSn)) : kalan < kareSn ? 0.6 : 0;
          return (
            <AbsoluteFill key={i}>
              <Img src={staticFile(e.src)} style={{ position: "absolute", width: 1080, height: 1920, objectFit: "cover", objectPosition: `${ox}% ${oy}%`, transform: `scale(${it.toFixed(4)})`, filter: filt }} />
              {pop > 0 ? <AbsoluteFill style={{ background: "#fffaf0", opacity: pop }} /> : null}
            </AbsoluteFill>
          );
        }
        // bölünmüş: üst yarı arşiv
        const ac = e.giris === false ? 1 : ss(e.r[0], e.r[0] + 0.28, r);
        const pop = yas < 2 * kareSn ? 0.7 * (1 - yas / (2 * kareSn)) : 0;
        return (
          <AbsoluteFill key={i}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960 * ac, overflow: "hidden", background: "#000" }}>
              <Img src={staticFile(e.src)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover", transform: `translateY(${(-(oy / 100) * 960).toFixed(1)}px) scale(${it.toFixed(4)})`, transformOrigin: `${ox}% ${oy}%`, filter: filt }} />
              {pop > 0 ? <div style={{ position: "absolute", inset: 0, background: "#fffaf0", opacity: pop }} /> : null}
              {/* arşivin kenarında ince sıcak vinyet: geçmiş/anı hissi */}
              <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 120px rgba(40,20,0,0.35)" }} />
            </div>
            <div style={{ position: "absolute", left: 0, top: 960 * ac - 3, width: 1080, height: 6, background: "#f4f0e6", opacity: 0.92, boxShadow: "0 0 10px rgba(0,0,0,0.5)" }} />
          </AbsoluteFill>
        );
      })}
    </>
  );
};

/* ---------------------------------------------------------------- CCTV */
export const CCTV_FILTRE = "grayscale(1) contrast(1.22) brightness(1.06)";
export const CctvKatman: React.FC<{ c?: Prm; r: number; f: number }> = ({ c, r, f }) => {
  if (!c) return null;
  const geri = kf1(c.geri, r, 0);
  const saat0: string = c.saat ?? "03:00:00";
  const [hh, mm, sx] = saat0.split(":").map(Number);
  // geri sarmada saat hızla geri akar
  const top = hh * 3600 + mm * 60 + (sx || 0) + Math.floor(r) - (c.geriHiz ?? 40) * (c.geriT ? Math.max(0, r - c.geriT) : 0) * (geri > 0.5 ? 1 : 0);
  const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
  const zaman = `${pad(top / 3600)}:${pad((top % 3600) / 60)}:${pad(top % 60)}`;
  const bant: React.ReactNode[] = [];
  if (geri > 0.02) {
    for (let i = 0; i < 6; i++) {
      const y = (random(`cg${f}${i}`) * 1920) | 0;
      bant.push(<rect key={i} x={-40 + random(`cx${f}${i}`) * 80} y={y} width={1160} height={8 + random(`ch${f}${i}`) * 28} fill="#ffffff" opacity={0.12 + 0.25 * geri * random(`co${f}${i}`)} />);
    }
  }
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs><pattern id="cctvTar" width={4} height={4} patternUnits="userSpaceOnUse"><rect width={4} height={2} fill="#000" opacity={0.16} /></pattern></defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#cctvTar)" />
      <rect x={0} y={((r * 260) % 2100) - 90} width={1080} height={60} fill="#ffffff" opacity={0.045} />
      {bant}
      <rect x={30} y={30} width={1020} height={1860} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.35} />
      <circle cx={66} cy={86} r={12} fill="#e8302a" opacity={geri > 0.5 ? 0 : Math.floor(r * 1.5) % 2 ? 1 : 0.2} />
      <text x={88} y={98} fontFamily="monospace" fontWeight={700} fontSize={36} fill="#f2f2f2">{geri > 0.5 ? "◀◀ GERİ" : "REC"}</text>
      <text x={1040} y={98} textAnchor="end" fontFamily="monospace" fontSize={34} fill="#f2f2f2">{c.kanal ?? "CAM 2"}</text>
      <text x={60} y={1860} fontFamily="monospace" fontSize={38} fill="#f2f2f2">{c.tarih ?? ""}</text>
      <text x={1040} y={1860} textAnchor="end" fontFamily="monospace" fontSize={40} fill="#f2f2f2">{zaman}</text>
    </svg>
  );
};
