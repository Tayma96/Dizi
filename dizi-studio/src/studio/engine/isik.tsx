import React from "react";
import { AbsoluteFill } from "remotion";

/**
 * IŞIK KÜTÜPHANESİ (6 Aralık 2026). Rehber: docs/isik-dili.md
 *
 * 2D çizimi "film gibi" aydınlatmak için Klaus'un yaptığı gibi ışığı ayrı katmanlara böler:
 *   KARAKTER  : ana ışık + biçim gölgesi, kenar (rim) ışığı, zeminden sekme, hacim (ortam kapanması)
 *               -> hepsi karakterin kendi silüetinden (alfa) üretilir; karakter hareket edince ışık da onu izler.
 *   GÖLGE     : zemine / duvara düşen gölge (silüetin izdüşümü), temas gölgesi
 *   ORTAM     : ışık havuzu (uzaklıkla sönüm, karanlık köşeler), pratik lamba (çekirdek + hale + titreme),
 *               hacimli ışık hüzmesi (pus içinde, toz zerreli), pus/atmosfer
 *   FİLM      : renk senaryosu (lift/gamma/gain + kontrast eğrisi + doygunluk), halasyon, vinyet, grain
 *
 * Kural değil araç kutusu: her ışığın sahnede bir kaynağı (motivasyonu) olsun; kaynak kadrajda görünüyorsa
 * (pratik) en inandırıcısı. Açılar ekran koordinatında: 0 = sağ, 90 = aşağı, -90 = yukarı, 180 = sol.
 */

/* ------------------------------------------------------------------ yardımcılar */
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** 0..1 arası pürüzsüz gürültü (değer gürültüsü) */
export const gurultu = (t: number, tohum = 0) => { const i = Math.floor(t), u = t - i, k = u * u * (3 - 2 * u); return hash(i + tohum * 57.3) * (1 - k) + hash(i + 1 + tohum * 57.3) * k; };
const useKimlik = (on: string) => on + React.useId().replace(/[^a-zA-Z0-9]/g, "");

/* ------------------------------------------------------------------ titreme */
export type TitremeTuru = "sabit" | "floresan" | "bozuk" | "mum" | "ates" | "tv" | "flas3" | "neon";
/**
 * Işık kaynağının parlaklık çarpanı (0..1+). Deterministik (aynı karede aynı değer).
 * floresan: çoğunlukla sabit, arada kısa sönme; bozuk: takılan floresan (korku); mum/ates: yumuşak dalga;
 * tv: hızlı, düzensiz parlaklık (ekran yansıması); flas3: saniyede 1,5 kez yanıp söner (alarm); neon: hafif vızıltı
 */
export const titreme = (tur: TitremeTuru | undefined, t: number, tohum = 0): number => {
  switch (tur) {
    case "floresan": { const d = hash(Math.floor(t * 9) + tohum * 13); return d > 0.97 ? 0.45 : d > 0.94 ? 0.82 : 1 - 0.015 * Math.sin(t * 2 * Math.PI * 50); }
    case "bozuk": { const p = Math.floor(t * 14), d = hash(p + tohum * 7), uzun = gurultu(t * 0.7, tohum + 3); return uzun > 0.62 ? (d > 0.5 ? 1 : d > 0.25 ? 0.15 : 0.55) : d > 0.92 ? 0.3 : 1; }
    case "mum": return 0.82 + 0.12 * gurultu(t * 6, tohum) + 0.06 * gurultu(t * 17, tohum + 1);
    case "ates": return 0.75 + 0.18 * gurultu(t * 4, tohum) + 0.07 * gurultu(t * 13, tohum + 2);
    case "tv": return 0.55 + 0.45 * gurultu(t * 5, tohum) * (0.7 + 0.3 * hash(Math.floor(t * 12) + tohum));
    case "flas3": return Math.floor(t * 3) % 2 === 0 ? 1 : 0;
    case "neon": return 0.93 + 0.07 * gurultu(t * 25, tohum);
    default: return 1;
  }
};

/* ------------------------------------------------------------------ karakter ışığı */
export type IsikKaynak = {
  /** ışığın geldiği yön (derece) */
  aci?: number;
  /** ya da sahnedeki kaynağın dünya konumu: yön karakterin merkezinden otomatik hesaplanır (motive ışık, karakteri izler) */
  kaynak?: [number, number];
  renk?: string;
  guc?: number;
  /** bant genişliği çarpanı (1 = varsayılan) */
  genis?: number;
  /** geçiş yumuşaklığı çarpanı (sert ışık < 1 < yumuşak ışık) */
  yumusak?: number;
  /** kaynak verildiyse: bu mesafede güç yarıya iner (ters kare sönümü); yoksa sönüm yok */
  menzil?: number;
  titre?: TitremeTuru;
};
export type KarakterIsik = {
  /** ana ışık: aydınlık taraf bu renkle çarpılır, öbür tarafta biçim gölgesi */
  anahtar?: IsikKaynak & { golge?: string };
  /** dolgu 0..1: gölge tarafını ne kadar açar (1 = gölge yok, yüksek anahtar/komedi; 0 = düşük anahtar/korku) */
  dolgu?: number;
  /** kenar (arka) ışığı: silüeti arka plandan ayırır */
  kenar?: IsikKaynak;
  /** ikinci kenar ışığı (ör. karşıdan alarm ışığı) */
  kenar2?: IsikKaynak;
  /** sekme: zeminden/duvardan yansıyan renkli yumuşak ışık (varsayılan aşağıdan) */
  sekme?: IsikKaynak;
  /** hacim 0..1: kenarlara doğru yumuşak kararma (ortam kapanması); çizimi yuvarlak gösterir */
  hacim?: number;
  /** genel ortam tonu (çarpma) */
  ortam?: string;
};

type Cozulmus = { dx: number; dy: number; g: number; renk: string; genis: number; yum: number };
const coz = (k: IsikKaynak | undefined, merkez: [number, number], t: number, varsayilanAci: number, varsayilanRenk: string): Cozulmus | null => {
  if (!k) return null;
  let aci = k.aci ?? varsayilanAci, g = k.guc ?? 1;
  if (k.kaynak) {
    const vx = k.kaynak[0] - merkez[0], vy = k.kaynak[1] - merkez[1];
    aci = (Math.atan2(vy, vx) * 180) / Math.PI;
    if (k.menzil) g /= 1 + (Math.hypot(vx, vy) / k.menzil) ** 2;
  }
  g *= titreme(k.titre, t, Math.round(merkez[0]));
  if (g <= 0.003) return null;
  const r = (aci * Math.PI) / 180;
  return { dx: Math.cos(r), dy: Math.sin(r), g, renk: k.renk ?? varsayilanRenk, genis: k.genis ?? 1, yum: k.yumusak ?? 1 };
};

/**
 * Karakteri (ya da herhangi bir çizimi) katmanlı ışıkla aydınlatır. Tek SVG filtresi; silüetten çalışır.
 * merkez: karakterin gövde merkezi (dünya px), boy: karakter boyu ölçeği (kadro "size", ~1000-1200)
 */
export const Aydinlat: React.FC<{ isik?: KarakterIsik; merkez: [number, number]; boy?: number; t: number; children: React.ReactNode }> = ({ isik, merkez, boy = 1000, t, children }) => {
  const id = useKimlik("ay");
  if (!isik) return <>{children}</>;
  const S = boy / 1000;
  const a = coz(isik.anahtar, merkez, t, -45, "#fff4e6");
  const k1 = coz(isik.kenar, merkez, t, -30, "#cfe4ff");
  const k2 = coz(isik.kenar2, merkez, t, 210, "#ffd23a");
  const sk = coz(isik.sekme, merkez, t, 90, "#c89a70");
  const dolgu = cl(isik.dolgu ?? 0.35);
  // ışık payı: karakterin kendi tasarımı "tam aydınlık" kabul edilir; ortam karartmasını en fazla ~%6 aşacak kadar geri getir.
  // Böylece ten rengi kaymaz, yüz patlamaz (kanal tavanına vurmaz).
  const Lo = isik.ortam ? (() => { const h = isik.ortam.replace("#", ""); const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255; return 0.3 * r + 0.59 * g + 0.11 * b; })() : 1;
  const kMax = Math.max(0.06, 1.06 / Math.max(0.3, Lo) - 1);
  const hacim = cl(isik.hacim ?? 0);
  const p: React.ReactNode[] = [];
  let son = "SourceGraphic";
  /** multiply: gölge/ton; screen: parlak kenar (rim, saçta parıltı); isik: yüzeyle orantılı aydınlatma, taban × (1 + ışık) (siyahlar siyah kalır) */
  const ekle = (maske: string, renk: string, op: number, mod: "multiply" | "screen" | "isik", ad: string) => {
    p.push(<feFlood key={ad + "f"} floodColor={renk} floodOpacity={mod === "isik" ? 1 : cl(op)} result={ad + "F"} />);
    p.push(<feComposite key={ad + "c"} in={ad + "F"} in2={maske} operator="in" result={ad + "K"} />);
    if (mod === "isik") p.push(<feComposite key={ad + "b"} in={ad + "K"} in2={son} operator="arithmetic" k1={op} k2={0} k3={1} k4={0} result={ad} />);
    else p.push(<feBlend key={ad + "b"} in={ad + "K"} in2={son} mode={mod} result={ad} />);
    son = ad;
  };
  if (isik.ortam) {
    p.push(<feFlood key="of" floodColor={isik.ortam} result="oF" />);
    p.push(<feComposite key="oc" in="oF" in2="SourceAlpha" operator="in" result="oK" />);
    p.push(<feBlend key="ob" in="oK" in2={son} mode="multiply" result="ort" />);
    son = "ort";
  }
  if (a) {
    // biçim gölgesi: silüet ışığa doğru kaydırılır; kaydırılmış silüetin örtmediği kısım ışıktan uzak taraftır
    const d = 34 * S * a.genis, yb = 13 * S * a.yum;
    p.push(<feGaussianBlur key="ab" in="SourceAlpha" stdDeviation={yb} result="aB" />);
    p.push(<feOffset key="ao" in="aB" dx={a.dx * d} dy={a.dy * d} result="aO" />);
    p.push(<feComposite key="am" in="SourceAlpha" in2="aO" operator="out" result="aGM" />);
    p.push(<feComposite key="al" in="SourceAlpha" in2="aO" operator="in" result="aIM" />);
    const golgeGuc = (1 - dolgu) * Math.min(1, a.g);
    ekle("aGM", isik.anahtar?.golge ?? "#4a4a78", golgeGuc * 0.85, "multiply", "aG");
    ekle("aIM", a.renk, Math.min(1, a.g) * 0.9, "multiply", "aI");
    // aydınlık taraf: ışığa bakan kenardan içeri doğru sönen geniş, yumuşak parlaklık (çizgi değil, yüzey)
    const D = 120 * S * a.genis, bb = 48 * S * a.yum;
    p.push(<feOffset key="lo" in="SourceAlpha" dx={-a.dx * D} dy={-a.dy * D} result="aLO" />);
    p.push(<feGaussianBlur key="lb" in="aLO" stdDeviation={bb} result="aLB" />);
    p.push(<feComposite key="lm" in="SourceAlpha" in2="aLB" operator="out" result="aLM" />);
    ekle("aLM", a.renk, Math.min(kMax, Math.min(1.5, a.g) * 0.55), "isik", "aL");
  }
  if (hacim > 0.01) {
    p.push(<feGaussianBlur key="hb" in="SourceAlpha" stdDeviation={26 * S} result="hB" />);
    p.push(<feComposite key="hm" in="SourceAlpha" in2="hB" operator="out" result="hM" />);
    ekle("hM", "#3a3448", hacim * 0.7, "multiply", "hc");
  }
  const kenar = (k: Cozulmus | null, ad: string, gen: number, bul: number, mod: "screen" | "isik" = "screen") => {
    if (!k) return;
    p.push(<feOffset key={ad + "o"} in="SourceAlpha" dx={-k.dx * gen * S * k.genis} dy={-k.dy * gen * S * k.genis} result={ad + "O"} />);
    p.push(<feComposite key={ad + "m"} in="SourceAlpha" in2={ad + "O"} operator="out" result={ad + "M0"} />);
    p.push(<feGaussianBlur key={ad + "b0"} in={ad + "M0"} stdDeviation={bul * S * k.yum} result={ad + "M1"} />);
    p.push(<feComposite key={ad + "c0"} in={ad + "M1"} in2="SourceAlpha" operator="in" result={ad + "M"} />);
    ekle(ad + "M", k.renk, mod === "isik" ? Math.min(kMax * 0.6, k.g * 1.2) : k.g, mod, ad);
  };
  kenar(k1, "k1", 4, 1.1);
  kenar(k2, "k2", 6, 1.5);
  kenar(sk, "sk", 40, 18, "isik");
  if (p.length === 0) return <>{children}</>;
  // PATLAMA EMNİYETİ (son çare; asıl koruma kMax): ışık eklenmiş renkler ~%93'ten sonra yumuşak omuzla bastırılır (yüz/ten asla beyaza-sarıya patlamaz)
  const omuz = (() => { const v: string[] = []; for (let i = 0; i <= 20; i++) { const x = i / 20, k = 0.93; v.push((x <= k ? x : k + (0.995 - k) * (1 - Math.exp(-(x - k) / (0.995 - k)))).toFixed(4)); } return v.join(" "); })();
  p.push(<feComponentTransfer key="om" in={son} result="omuz"><feFuncR type="table" tableValues={omuz} /><feFuncG type="table" tableValues={omuz} /><feFuncB type="table" tableValues={omuz} /></feComponentTransfer>);
  const bx = 0.8 * boy + 160 * S + 40, by = 0.85 * boy + 160 * S + 40;
  // Bölge ekranla da kesişir (11 Ara 2026): yakın planda boy 4000–15000 px olur, bölge ekranın çok dışına taşar ve kare 8–17 sn sürerdi.
  // Kadraj (div içinde x 600..1680, y 400..2320) + 300 px pay; pay, kenara yakın ışık kaymalarının kaynağını korur.
  const PAY = 300;
  const fx0 = Math.max(merkez[0] + 600 - bx, 600 - PAY), fy0 = Math.max(merkez[1] + 400 - by, 400 - PAY);
  const fx1 = Math.min(merkez[0] + 600 + bx, 1680 + PAY), fy1 = Math.min(merkez[1] + 400 + by, 2320 + PAY);
  return (
    <div style={{ position: "absolute", left: -600, top: -400, width: 2280, height: 2720 }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        {/* Filtre bölgesi karakterin çevresiyle sınırlı (8 Ara 2026): eskiden her karakter 2280×2720'lik alanın tamamını işliyordu;
            kalabalık geniş planda kare 25–45 sn sürüyordu. Kenar payı ışık kaymaları (D=120·S) ve kalkan kollar için cömert. */}
        <filter id={id} filterUnits="userSpaceOnUse" x={fx0.toFixed(1)} y={fy0.toFixed(1)} width={Math.max(1, fx1 - fx0).toFixed(1)} height={Math.max(1, fy1 - fy0).toFixed(1)} colorInterpolationFilters="sRGB">{p}</filter>
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: 2280, height: 2720, filter: `url(#${id})` }}>
        <div style={{ position: "absolute", left: 600, top: 400, width: 1080, height: 1920 }}>{children}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ düşen gölge */
export type DusenGolgeAyar = {
  /** "zemin": yere yatan gölge; "duvar": arkadaki duvara vuran (korkuda büyüyen gölge) */
  tip?: "zemin" | "duvar";
  /** zemin: gölgenin uzandığı yön (ışığın tersi), derece; 90 = kameraya doğru (arkadan ışık), -90 = geriye (önden ışık) */
  yon?: number;
  /** zemin: boy oranı (0.2-1) */
  uzun?: number;
  /** duvar: kayma (dünya px) ve büyüme */
  dx?: number; dy?: number; olcek?: number;
  koyu?: number;
  bulanik?: number;
};
/** Çizimin silüetinden düşen gölge. ayak: gölgenin bağlandığı nokta (dünya px). Karakterden ÖNCE çizilir. */
export const DusenGolge: React.FC<{ ayar?: DusenGolgeAyar; ayak: [number, number]; children: React.ReactNode }> = ({ ayar, ayak, children }) => {
  if (!ayar) return null;
  const koyu = cl(ayar.koyu ?? 0.45), bul = ayar.bulanik ?? 6;
  let tf: string;
  if ((ayar.tip ?? "zemin") === "duvar") {
    const s = ayar.olcek ?? 1.15;
    tf = `translate(${ayar.dx ?? 60}px, ${ayar.dy ?? -20}px) scale(${s})`;
  } else {
    // yere yatır: dikey eksen basılır ve yöne doğru eğilir; arkaya düşen gölge yukarı (kısa), öne düşen aşağı (ters)
    const yon = ((ayar.yon ?? -90) * Math.PI) / 180, uz = ayar.uzun ?? 0.45;
    const sy = -Math.sin(yon) * uz, shx = -Math.cos(yon) * uz * 1.6;
    tf = `matrix(1, 0, ${shx.toFixed(3)}, ${sy.toFixed(3)}, 0, 0)`;
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${ayak[0]}px ${ayak[1]}px`, transform: tf, opacity: koyu, filter: `brightness(0) blur(${bul}px)`, mixBlendMode: "multiply" }}>
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ ortam ışığı */
export type HavuzKaynak = { x: number; y: number; r: number; renk?: string; guc?: number; titre?: TitremeTuru; elips?: number };
/**
 * Işık havuzu: sahneyi karartır, yalnız kaynakların çevresi aydınlık kalır (uzaklıkla sönüm).
 * Düşük anahtar (korku) için karanlık 0.6-0.85, yüksek anahtar (komedi) için 0.1-0.25.
 * Dünya koordinatında çizilir (kamera içinde).
 */
export const IsikHavuzu: React.FC<{ karanlik?: number; renk?: string; kaynaklar: HavuzKaynak[]; t: number }> = ({ karanlik = 0.6, renk = "#0a0e18", kaynaklar, t }) => {
  const id = useKimlik("hv");
  return (
    <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none", mixBlendMode: "multiply" }}>
      <defs>
        {kaynaklar.map((k, i) => (
          <radialGradient key={i} id={`${id}${i}`}>
            <stop offset="0" stopColor={k.renk ?? "#ffffff"} />
            <stop offset="0.35" stopColor={k.renk ?? "#ffffff"} stopOpacity={0.75} />
            <stop offset="1" stopColor={k.renk ?? "#ffffff"} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#ffffff" />
      <rect x={-600} y={-400} width={2280} height={2720} fill={renk} opacity={karanlik} />
      {kaynaklar.map((k, i) => (
        <ellipse key={i} cx={k.x} cy={k.y} rx={k.r} ry={k.r * (k.elips ?? 1)} fill={`url(#${id}${i})`} opacity={cl((k.guc ?? 1) * titreme(k.titre, t, i)) * karanlik} style={{ mixBlendMode: "screen" }} />
      ))}
    </svg>
  );
};

/** Pratik lamba: kadrajdaki kaynağın kendisi (beyaza yakın çekirdek + renkli hale). Parlama katmanıyla birlikte daha inandırıcı. */
export const PratikIsik: React.FC<{ x: number; y: number; r?: number; renk?: string; guc?: number; titre?: TitremeTuru; t: number; tohum?: number; sekil?: "nokta" | "tup"; uzun?: number }> = ({ x, y, r = 40, renk = "#ffcf8a", guc = 1, titre, t, tohum = 0, sekil = "nokta", uzun = 260 }) => {
  const id = useKimlik("pr");
  const g = cl(guc * titreme(titre, t, tohum), 0, 1.4);
  if (g <= 0.01) return null;
  return (
    <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none", mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={id}><stop offset="0" stopColor={renk} stopOpacity={0.9} /><stop offset="0.25" stopColor={renk} stopOpacity={0.35} /><stop offset="1" stopColor={renk} stopOpacity={0} /></radialGradient>
        <filter id={id + "b"} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={r * 0.12} /></filter>
      </defs>
      {sekil === "tup" ? (
        <>
          <ellipse cx={x} cy={y} rx={uzun * 0.9} ry={r * 3} fill={`url(#${id})`} opacity={0.8 * g} />
          <rect x={x - uzun / 2} y={y - r * 0.18} width={uzun} height={r * 0.36} rx={r * 0.18} fill="#ffffff" opacity={0.95 * Math.min(1, g)} filter={`url(#${id}b)`} />
        </>
      ) : (
        <>
          <circle cx={x} cy={y} r={r * 5} fill={`url(#${id})`} opacity={0.75 * g} />
          <circle cx={x} cy={y} r={r * 0.55} fill="#fffaf0" opacity={0.95 * Math.min(1, g)} filter={`url(#${id}b)`} />
        </>
      )}
    </svg>
  );
};

/**
 * Hacimli ışık hüzmesi (pencereden, kapı aralığından, el fenerinden, lambadan): kaynaktan açılan koni,
 * boyunca sönen yoğunluk, pus dokusu ve içinde süzülen toz zerreleri. Hüzme ancak arkadan bakınca/pusla görünür; seyrek kullan.
 */
export const IsikHuzmesi: React.FC<{ x: number; y: number; aci: number; boy: number; acilim?: number; renk?: string; guc?: number; toz?: number; titre?: TitremeTuru; t: number; f: number; tohum?: number }> = ({ x, y, aci, boy, acilim = 18, renk = "#fff1d6", guc = 0.5, toz = 30, titre, t, f, tohum = 0 }) => {
  const id = useKimlik("hz");
  const g = guc * titreme(titre, t, tohum);
  if (g <= 0.005) return null;
  const r = (aci * Math.PI) / 180, w0 = (acilim * Math.PI) / 180 / 2;
  const ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux;
  const bas = 10, son = Math.tan(w0) * boy;
  const P = [[x + nx * bas, y + ny * bas], [x + ux * boy + nx * son, y + uy * boy + ny * son], [x + ux * boy - nx * son, y + uy * boy - ny * son], [x - nx * bas, y - ny * bas]];
  const zerre = new Array(Math.max(0, Math.round(toz))).fill(0).map((_, i) => {
    const u = (hash(i + tohum * 31) * 0.92 + 0.04), v = hash(i * 3.7 + 1 + tohum) * 2 - 1;
    const sur = gurultu(t * 0.25 + i, i) - 0.5, sur2 = gurultu(t * 0.2 + i * 2.3, i + 9) - 0.5;
    const d = u * boy, gen = Math.tan(w0) * d * v * 0.85;
    const px = x + ux * d + nx * gen + sur * 60, py = y + uy * d + ny * gen + sur2 * 60 + ((t * 8 + i * 13) % 40) - 20;
    const par = 0.35 + 0.65 * gurultu(t * 1.5 + i * 0.7, i + 4);
    return <circle key={i} cx={px} cy={py} r={1.6 + 2.6 * hash(i + 77)} fill="#fffaf0" opacity={par * (1 - u * 0.7)} />;
  });
  return (
    <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none", mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x + ux * boy} y2={y + uy * boy}>
          <stop offset="0" stopColor={renk} stopOpacity={0.9} /><stop offset="0.45" stopColor={renk} stopOpacity={0.4} /><stop offset="1" stopColor={renk} stopOpacity={0} />
        </linearGradient>
        <filter id={id + "b"} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.012" numOctaves={2} seed={7 + tohum} result="n" />
          <feOffset in="n" dx={(f * 0.6) % 2000} dy={0} result="nk" />
          <feColorMatrix in="nk" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 -0.35" result="nm" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={14} result="b" />
          <feComposite in="b" in2="nm" operator="arithmetic" k1={0.9} k2={0.45} k3={0} k4={0} />
        </filter>
        <filter id={id + "z"}><feGaussianBlur stdDeviation={1.2} /></filter>
      </defs>
      <polygon points={P.map((q) => q.join(",")).join(" ")} fill={`url(#${id})`} opacity={cl(g)} filter={`url(#${id}b)`} />
      <g filter={`url(#${id}z)`} opacity={cl(g * 1.4)}>{zerre}</g>
    </svg>
  );
};

/** Pus / atmosfer: derinlik hissi; uzak katmanları açar ve renk verir. Yoğunluk yukarı ya da aşağı doğru artabilir. */
export const Pus: React.FC<{ renk?: string; yogun?: number; yon?: "yukari" | "asagi" | "duz"; t: number; f: number }> = ({ renk = "#9fb4c8", yogun = 0.18, yon = "duz", f }) => {
  const id = useKimlik("pu");
  if (yogun <= 0.005) return null;
  const [o0, o1] = yon === "yukari" ? [1, 0.25] : yon === "asagi" ? [0.25, 1] : [1, 1];
  return (
    <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none", mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={renk} stopOpacity={o0} /><stop offset="1" stopColor={renk} stopOpacity={o1} /></linearGradient>
        <filter id={id + "n"} x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.006" numOctaves={3} seed={3} result="n" />
          <feOffset in="n" dx={(f * 0.4) % 3000} dy={0} result="nk" />
          <feColorMatrix in="nk" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 -0.1" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill={`url(#${id})`} opacity={yogun} filter={`url(#${id}n)`} />
    </svg>
  );
};

/* ------------------------------------------------------------------ film katmanı (ekran uzayı) */
type Uc = [number, number, number];
export type RenkSenaryosu = {
  /** gölgelerin rengi (lift), kanal başına -0.1..0.15 */
  lift?: Uc;
  /** orta tonlar (gamma > 1 açar, < 1 koyulaştırır) */
  gamma?: Uc;
  /** parlak tonlar (gain) */
  gain?: Uc;
  /** kontrast: film eğrisi (S) gücü, 0 = düz */
  kontrast?: number;
  /** doygunluk (1 = aynı) */
  doygun?: number;
};
/** Hazır renk senaryoları. Gölgelere renk (lift) + parlaklara karşıt sıcaklık (gain) = "split toning". */
export const RENK: Record<string, RenkSenaryosu> = {
  notr: {},
  /** hastane gecesi: yeşilimsi-camgöbeği gölgeler, solgun floresan; hafif soluk */
  hastane_gece: { lift: [0.0, 0.02, 0.03], gamma: [1.0, 1.01, 1.0], gain: [1.0, 1.0, 0.97], kontrast: 0.15, doygun: 0.92 },
  /** korku: mavi siyahlar, koyu orta tonlar, düşük doygunluk */
  korku: { lift: [0.0, 0.015, 0.05], gamma: [0.86, 0.88, 0.94], gain: [0.96, 0.98, 1.02], kontrast: 0.3, doygun: 0.7 },
  /** ev gecesi: tungsten sıcak parlaklar, mor-lacivert gölgeler */
  ev_gece: { lift: [0.02, 0.01, 0.045], gamma: [1.0, 0.95, 0.9], gain: [1.05, 0.99, 0.88], kontrast: 0.2, doygun: 0.92 },
  /** komedi / gündüz: aydınlık, sıcak, canlı */
  komedi: { lift: [0.01, 0.01, 0.0], gamma: [1.07, 1.05, 1.03], gain: [1.0, 0.99, 0.96], kontrast: 0.1, doygun: 1.06 },
  /** ay ışığı: mavi, düşük doygun */
  ay: { lift: [0.0, 0.015, 0.06], gamma: [0.88, 0.94, 1.02], gain: [0.86, 0.94, 1.05], kontrast: 0.22, doygun: 0.65 },
  /** rüya/anı: süt gibi kalkık siyahlar, sıcak */
  ruya: { lift: [0.07, 0.05, 0.06], gamma: [1.05, 1.02, 0.98], gain: [1.0, 0.97, 0.92], kontrast: -0.05, doygun: 0.85 },
};

const tablo = (lift: number, gamma: number, gain: number, kontrast: number) => {
  const v: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = i / 24;
    let y = gain * (x + lift * (1 - x));
    y = Math.pow(Math.max(0, y), 1 / Math.max(0.2, gamma));
    // film eğrisi: S eğrisi (ayak ve omuz yumuşak)
    const s = y * y * (3 - 2 * y);
    y = y + kontrast * (s - y);
    v.push(cl(y).toFixed(4));
  }
  return v.join(" ");
};

export type FilmAyar = {
  /** RENK anahtarı ya da özel senaryo */
  renk?: string | RenkSenaryosu;
  /** halasyon: parlak alanların çevresinde kırmızımsı hale (film emülsiyonu) 0..1 */
  halasyon?: number;
  /** vinyet 0..1 (doğal lens kararması) */
  vinyet?: number;
  /** grain 0..0.2 (film dokusu) */
  grain?: number;
};
/** Tüm kareyi film gibi bitirir. Kamera DIŞINDA (ekran uzayında) uygulanır; altyazıyı etkilemez. */
export const FilmKatmani: React.FC<{ ayar?: FilmAyar; f: number; children: React.ReactNode }> = ({ ayar, f, children }) => {
  const id = useKimlik("fl");
  if (!ayar) return <>{children}</>;
  const rs: RenkSenaryosu = typeof ayar.renk === "string" ? RENK[ayar.renk] ?? {} : ayar.renk ?? {};
  const L = rs.lift ?? [0, 0, 0], G = rs.gamma ?? [1, 1, 1], N = rs.gain ?? [1, 1, 1], kn = rs.kontrast ?? 0, dy = rs.doygun ?? 1;
  const renkVar = !!ayar.renk;
  const hal = cl(ayar.halasyon ?? 0), vin = cl(ayar.vinyet ?? 0), gr = cl(ayar.grain ?? 0, 0, 0.4);
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id + "r"} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="table" tableValues={tablo(L[0], G[0], N[0], kn)} />
            <feFuncG type="table" tableValues={tablo(L[1], G[1], N[1], kn)} />
            <feFuncB type="table" tableValues={tablo(L[2], G[2], N[2], kn)} />
          </feComponentTransfer>
          <feColorMatrix type="saturate" values={String(dy)} />
        </filter>
        <filter id={id + "h"} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          {/* yalnız çok parlak pikseller; kırmızı kanal baskın (emülsiyonun arkasından yansıyan ışık) */}
          <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope={4} intercept={-3.0} />
            <feFuncG type="linear" slope={4} intercept={-3.0} />
            <feFuncB type="linear" slope={4} intercept={-3.0} />
          </feComponentTransfer>
          <feColorMatrix type="matrix" values="1 0 0 0 0  0.35 0 0 0 0  0.12 0 0 0 0  0 0 0 1 0" />
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <filter id={id + "g"} x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 251} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: renkVar ? `url(#${id}r)` : undefined }}>
        <AbsoluteFill>{children}</AbsoluteFill>
        {hal > 0.01 ? <AbsoluteFill style={{ filter: `url(#${id}h)`, mixBlendMode: "screen", opacity: hal, pointerEvents: "none" }}>{children}</AbsoluteFill> : null}
      </AbsoluteFill>
      {vin > 0.01 ? <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", background: `radial-gradient(ellipse 78% 62% at 50% 46%, rgba(255,255,255,1) 45%, rgba(${Math.round(255 * (1 - vin))},${Math.round(255 * (1 - vin))},${Math.round(255 * (1 - vin * 0.92))},1) 100%)` }} /> : null}
      {gr > 0.005 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "overlay", opacity: gr * 4, pointerEvents: "none" }}>
          <rect width={1080} height={1920} filter={`url(#${id}g)`} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ hazır karakter ışık kurulumları */
/** Başlangıç noktaları; sahnede kaynak konumuyla (kaynak: [x, y]) motive edilip ayarlanır. */
export const KURULUM: Record<string, KarakterIsik> = {
  /** korku, yandan sert ışık: yüzün yarısı karanlıkta, soğuk kenar */
  korku_yan: { anahtar: { aci: 180, guc: 1, yumusak: 0.5, genis: 1.4, golge: "#262a44" }, dolgu: 0.05, kenar: { aci: -20, renk: "#9ab8ff", guc: 0.55 }, hacim: 0.5, ortam: "#c8ccdc" },
  /** korku, alttan ışık (el feneri, telefon ekranı): klasik ama dozunda */
  korku_alt: { anahtar: { aci: 95, guc: 1, yumusak: 0.7, genis: 1.2, golge: "#1e2038", renk: "#f2f6ff" }, dolgu: 0.1, hacim: 0.45, ortam: "#b8bccc" },
  /** komedi: yüksek anahtar, gölge çok hafif, sıcak */
  komedi: { anahtar: { aci: -60, guc: 0.55, yumusak: 1.6, genis: 0.8, golge: "#8a7a90", renk: "#fff4ea" }, dolgu: 0.75, ortam: "#e8e6ea", kenar: { aci: -40, renk: "#fff0d8", guc: 0.25 }, sekme: { renk: "#e8c8a0", guc: 0.12 }, hacim: 0.15 },
  /** sıcak pratik (masa lambası, abajur): turuncu anahtar, mavi-mor gölge (sıcak/soğuk karşıtlığı) */
  pratik_sicak: { anahtar: { aci: 180, renk: "#ffe6c8", guc: 1.1, golge: "#4a4e72", yumusak: 1.1 }, dolgu: 0.35, ortam: "#c8c8d2", kenar: { aci: -30, renk: "#a8c4e8", guc: 0.3 }, sekme: { renk: "#d0a070", guc: 0.15 }, hacim: 0.3 },
  /** floresan tavan: yukarıdan, yeşilimsi soğuk, gözler gölgede */
  floresan: { anahtar: { aci: -88, renk: "#eef8f0", guc: 1, golge: "#40505a", yumusak: 1.3 }, dolgu: 0.4, sekme: { renk: "#a8b8a8", guc: 0.12 }, hacim: 0.35, ortam: "#e4ece8" },
  /** ay ışığı: pencereden mavi, kenar ışığıyla silüet */
  ay: { anahtar: { aci: -30, renk: "#c8d8ff", guc: 0.8, golge: "#1a2040", yumusak: 1.2 }, dolgu: 0.15, kenar: { aci: -30, renk: "#a8c8ff", guc: 0.7 }, hacim: 0.45, ortam: "#a8b4d0" },
};
