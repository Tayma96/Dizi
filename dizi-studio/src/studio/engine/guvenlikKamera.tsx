/**
 * B18 P3 (GENEL): GÜVENLİK KAMERASI (CCTV) görüntüsü. Herhangi bir sahneyi monitör/kayıt görüntüsüne çevirir.
 * Parametreler (bölüm JSON'unda, Inserts18 "b8_market" için p.cctv*; başka eklerde de aynı bileşen kullanılabilir):
 *   cctv      [[t, mod]] basamak: 0 kapalı, 1 kayıt oynatılıyor (▶), 2 geri sarma (◀◀), 3 ileri sarma (▶▶), 4 CANLI (● kırmızı)
 *   cctvSaat  [[t, saniye]] doğrusal: ekrandaki saat (günün saniyesi; geri sarmada azalır). Kayıt bozulması / atlama için ardışık anahtar.
 *   cctvKam   [[t, "KAM 2"]] basamak: kamera etiketi
 *   cctvHiz   [[t, "x8"]] basamak: sarma hızı yazısı
 *   cctvBoz   [[t, 0..1]] görüntü bozulması (yatay yırtılma bantları, parazit)
 *   cctvZoom  [[t, 1..4]] dijital yakınlaştırma göstergesi (görüntünün kendisi kamera f'i ile büyütülür)
 * Görünüm: gri-yeşil tek renk, düşük kontrast siyahlar, hafif bulanıklık + tarama çizgileri + parazit, monitör çerçevesi (yuvarlak köşe, cam yansıması).
 */
import React from "react";
import { AbsoluteFill, random } from "remotion";

type KF = [number, ...unknown[]][];
const basamak = <T,>(k: KF | undefined, t: number, d: T): T => {
  if (!k || !k.length) return d;
  let v = d;
  for (const x of k) if ((x[0] as number) <= t) v = x[1] as T;
  return v;
};
const dogru = (k: KF | undefined, t: number, d: number): number => {
  if (!k || !k.length) return d;
  if (t <= (k[0][0] as number)) return k[0][1] as number;
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t < (b[0] as number)) {
      const u = (t - (a[0] as number)) / Math.max(1e-6, (b[0] as number) - (a[0] as number));
      return (a[1] as number) + ((b[1] as number) - (a[1] as number)) * u;
    }
  }
  return k[k.length - 1][1] as number;
};

export const cctvMod = (p: Record<string, unknown>, t: number): number => basamak<number>(p.cctv as KF, t, 0);
/** sahne kabına uygulanacak CSS süzgeci (CCTV açıkken) */
export const CCTV_FILTRE = "grayscale(1) sepia(0.35) hue-rotate(58deg) saturate(1.4) contrast(1.18) brightness(1.08) blur(0.9px)";

const saatYaz = (s: number) => {
  const v = ((Math.floor(s) % 86400) + 86400) % 86400;
  const h = Math.floor(v / 3600), m = Math.floor((v % 3600) / 60), sn = v % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sn).padStart(2, "0")}`;
};

export const GuvenlikKameraKatman: React.FC<{ p: Record<string, unknown>; t: number; f: number; tarih?: string }> = ({ p, t, f, tarih = "11.12.2026" }) => {
  const mod = cctvMod(p, t);
  if (!mod) return null;
  const saat = saatYaz(dogru(p.cctvSaat as KF, t, 3 * 3600));
  const kam = basamak<string>(p.cctvKam as KF, t, "KAM 2");
  const hiz = basamak<string>(p.cctvHiz as KF, t, "x8");
  const boz = dogru(p.cctvBoz as KF, t, 0);
  const zoom = dogru(p.cctvZoom as KF, t, 1);
  const sar = mod === 2 || mod === 3;
  const yaz = { fontFamily: "'Courier New', monospace", fontWeight: 700, fill: "#e8f4e0", stroke: "#0a140a", strokeWidth: 3, paintOrder: "stroke" as const };
  // sarma/bozulma bantları: kare kare yer değiştiren yatay yırtılmalar
  const bant = sar ? 3 : boz > 0.02 ? Math.round(1 + 3 * boz) : 0;
  const bantlar = new Array(bant).fill(0).map((_, i) => {
    const y = (random(`cb${i}${Math.floor(f / (sar ? 1 : 2))}`) * 2100 + (sar ? f * 37 : 0)) % 1920;
    return { y, h: 14 + random(`ch${i}${f}`) * (sar ? 60 : 40 * boz), dx: (random(`cx${i}${f}`) - 0.5) * (sar ? 70 : 90 * boz) };
  });
  const kirpik = mod === 4 ? Math.floor(t * 1.2) % 2 === 0 : true;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="cctvTar" width={4} height={4} patternUnits="userSpaceOnUse"><rect width={4} height={2} fill="#000" opacity={0.22} /></pattern>
          <radialGradient id="cctvVin" cx="50%" cy="50%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.75} /></radialGradient>
          <linearGradient id="cctvYan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.07} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /></linearGradient>
        </defs>
        {/* parazit: seyrek açık/koyu benekler (kare başına değişir) */}
        {new Array(160).fill(0).map((_, i) => (
          <rect key={i} x={random(`nx${i}${f}`) * 1080} y={random(`ny${i}${f}`) * 1920} width={2 + random(`nw${i}`) * 3} height={2} fill={i % 2 ? "#dfe" : "#000"} opacity={0.18 + 0.3 * boz} />
        ))}
        <rect width={1080} height={1920} fill="url(#cctvTar)" />
        {bantlar.map((b, i) => (
          <g key={i}>
            <rect x={0} y={b.y} width={1080} height={b.h} fill="#cfe8c8" opacity={0.16} transform={`translate(${b.dx} 0)`} />
            <rect x={0} y={b.y + b.h * 0.4} width={1080} height={3} fill="#fff" opacity={0.35} />
          </g>
        ))}
        <rect width={1080} height={1920} fill="url(#cctvVin)" />
        {/* yazılar */}
        <text x={56} y={120} fontSize={46} {...yaz}>{kam}</text>
        <text x={1024} y={120} fontSize={46} textAnchor="end" {...yaz}>{tarih}</text>
        <text x={1024} y={176} fontSize={52} textAnchor="end" {...yaz}>{saat}</text>
        {mod === 4 ? (
          <g>
            {kirpik ? <circle cx={80} cy={1786} r={16} fill="#ff2a2a" /> : null}
            <text x={110} y={1802} fontSize={46} {...yaz}>CANLI</text>
          </g>
        ) : (
          <text x={56} y={1802} fontSize={48} {...yaz}>{mod === 2 ? `◀◀ ${hiz}` : mod === 3 ? `▶▶ ${hiz}` : "▶ KAYIT"}</text>
        )}
        {zoom > 1.05 ? <text x={1024} y={1802} fontSize={44} textAnchor="end" {...yaz}>{`ZOOM ${zoom.toFixed(1)}x`}</text> : null}
        {/* monitör camı: köşe yansıması + yuvarlak köşeli koyu çerçeve */}
        <rect width={1080} height={1920} fill="url(#cctvYan)" />
        <path d="M -10 -10 H 1090 V 1930 H -10 Z M 18 70 Q 18 18 70 18 H 1010 Q 1062 18 1062 70 V 1850 Q 1062 1902 1010 1902 H 70 Q 18 1902 18 1850 Z" fill="#050806" fillRule="evenodd" />
      </svg>
    </AbsoluteFill>
  );
};
