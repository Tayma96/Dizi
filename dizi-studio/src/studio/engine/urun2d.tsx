/* =====================================================================================
 * MARKET ÜRÜNLERİ + RAF (GENEL; B18 P1 için yazıldı, bölümden bağımsız). Markasız, kendi çizimimiz.
 * 1) <Urun tur v x y s a />  tek ürün, ön yüz. Orijin = TABAN ORTASI, s = px/cm (dünya: yanF()/derinlik/100; rig eli: 5.07·karakterÖlçeği).
 *     tur: cips (14×20 cm yastık paket) · kola (1 L PET) · cikolata (16×4,5 cm tablet) · enerji (kutu) · biskuvi (paket) · su (0,5 L) · sakiz
 *     v: renk çeşidi (0..5). a: dönüş (°).
 * 2) Dünya rafı (Inserts18 "yan", liste içinde derinliğe göre): p.raflar [{X0, X1, Z, D?, H?, seviye?, urun?, eksik?, renk?}]
 *     X0..X1 boyunca uzanan iki yüzlü gondol (orta sırt Z, derinlik D=0,5, boy H=1,5); kameraya bakan yüzün ürünleri çizilir.
 *     seviye: raf tahtası yükseklikleri (m) · urun: her seviyede tekrarlanan tür listesi · eksik: [[t, yüz(+1 kuzey/-1 güney), seviye, sıra]]
 *     (o andan sonra o ürün rafta yok: çalındı/alındı). Fiyat etiketleri raf dudağında.
 * 3) Dünya ürünü (tezgâh vb.): <UrunW tur X Y Z v /> kameraya dönük (billboard), gerçek boyutta.
 * ===================================================================================== */
import React from "react";
import { yanD, yanF, yanKamKonum, yanKamYon, yanP } from "../sets/market724yan";
import { kf1, type Prm } from "./anahtar";

const O = "#1c1a1e";
type V3 = [number, number, number];
export const URUN_BOY: Record<string, [number, number]> = { cips: [14, 20], kola: [8.5, 30], cikolata: [16, 4.6], enerji: [5.6, 15], biskuvi: [6.5, 19], su: [6.5, 21], sakiz: [8, 3], cay: [6.4, 10] };
export const URUNLER = Object.keys(URUN_BOY);
const CIPS = [["#e8302a", "#ffd23a"], ["#2a6ad8", "#ffe08a"], ["#2a9a4a", "#f4f0d0"], ["#f08a1a", "#5a2a10"], ["#7a3ac8", "#ffd23a"], ["#d8c22a", "#c8302a"]];
const PAKET = ["#c8302a", "#2a5ac8", "#e8a628", "#2f9e5a", "#e86a9a", "#7a4ad0"];

/** tek ürün (ön yüz), taban ortası orijin, s px/cm */
export const Urun: React.FC<{ tur: string; v?: number; x: number; y: number; s: number; a?: number; golge?: boolean }> = ({ tur, v = 0, x, y, s, a = 0, golge = false }) => {
  const [w, h] = URUN_BOY[tur] ?? [8, 10];
  const sw = Math.max(0.12, 1.1 / Math.max(0.3, s));   // çizgi kalınlığı ekranda ~1 px
  const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`;
  const k = Math.abs(Math.round(v)) % 6;
  let g: React.ReactNode = null;
  if (tur === "cips") {
    const [c1, c2] = CIPS[k];
    // tırtıklı kaynak kenarı: soldan sağa (üst) / sağdan sola (alt)
    const z = (y0: number, yon: number, ters: boolean) => new Array(8).fill(0).map((_, i) => {
      const xa = -w / 2 + (i + 0.5) * (w / 8), xb = -w / 2 + (i + 1) * (w / 8);
      return ters ? `L ${(-xa).toFixed(2)} ${(y0 + yon * 0.7).toFixed(2)} L ${(-xb).toFixed(2)} ${y0}` : `L ${xa.toFixed(2)} ${(y0 + yon * 0.7).toFixed(2)} L ${xb.toFixed(2)} ${y0}`;
    }).join(" ");
    g = (
      <g>
        <path d={`M ${-w / 2} ${-h} ${z(-h, -1, false)} L ${w / 2} ${-h + 1.6} Q ${w / 2 + 0.8} ${-h / 2} ${w / 2} -1.6 L ${w / 2} 0 ${z(0, 1, true)} L ${-w / 2} -1.6 Q ${-w / 2 - 0.8} ${-h / 2} ${-w / 2} ${-h + 1.6} Z`} fill={c1} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
        <rect x={-w / 2} y={-h + 0.2} width={w} height={1.4} fill="#e8e8ec" opacity={0.8} />
        <rect x={-w / 2} y={-1.6} width={w} height={1.4} fill="#e8e8ec" opacity={0.8} />
        <ellipse cx={0} cy={-h * 0.4} rx={w * 0.3} ry={h * 0.17} fill={c2} stroke={O} strokeWidth={sw * 0.6} />
        {[[-1.6, -h * 0.44], [1.2, -h * 0.36], [0, -h * 0.47]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx={1.6} ry={1.1} fill="#f2c860" stroke="#b8862a" strokeWidth={sw * 0.5} transform={`rotate(${i * 40 - 20} ${cx} ${cy})`} />)}
        <rect x={-w * 0.34} y={-h * 0.8} width={w * 0.68} height={h * 0.14} rx={1} fill={c2} />
        <path d={`M ${-w * 0.36} ${-h * 0.95} Q ${-w * 0.42} ${-h * 0.5} ${-w * 0.3} ${-h * 0.08}`} stroke="#ffffff" strokeWidth={1.1} opacity={0.5} fill="none" />
      </g>
    );
  } else if (tur === "kola" || tur === "su") {
    const kola = tur === "kola";
    const sivi = kola ? "#3a1a12" : "#cfe6f4";
    g = (
      <g>
        <path d={`M -1.5 ${-h} L 1.5 ${-h} L 1.6 ${-h + 2.2} L -1.6 ${-h + 2.2} Z`} fill={kola ? "#d8302a" : "#2a6ad8"} stroke={O} strokeWidth={sw} />
        <path d={`M -1.4 ${-h + 2.2} L 1.4 ${-h + 2.2} L 1.6 ${-h + 5} Q ${w / 2} ${-h + 9} ${w / 2} ${-h + 12} L ${w / 2} -1.2 Q ${w / 2} 0 ${w / 2 - 1.2} 0 L ${-w / 2 + 1.2} 0 Q ${-w / 2} 0 ${-w / 2} -1.2 L ${-w / 2} ${-h + 12} Q ${-w / 2} ${-h + 9} -1.6 ${-h + 5} Z`} fill={sivi} opacity={kola ? 0.95 : 0.55} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
        <rect x={-w / 2} y={-h * 0.58} width={w} height={h * 0.22} fill={kola ? "#d8302a" : "#3a8ad8"} />
        <path d={`M ${-w / 2} ${-h * 0.46} Q 0 ${-h * 0.53} ${w / 2} ${-h * 0.44}`} stroke="#ffffff" strokeWidth={0.9} fill="none" />
        <path d={`M ${-w * 0.28} ${-h + 7} L ${-w * 0.3} -2`} stroke="#ffffff" strokeWidth={0.9} opacity={0.5} />
        <path d={`M ${-w / 2} -2 L ${w / 2} -2`} stroke={O} strokeWidth={sw * 0.6} opacity={0.4} />
      </g>
    );
  } else if (tur === "cay") {
    // B19 (GENEL): ince belli çay bardağı (demli çay, tabaklı): sabah ikramı
    g = (
      <g>
        <ellipse cx={0} cy={-0.3} rx={w * 0.85} ry={0.9} fill="#e8e4dc" stroke={O} strokeWidth={sw} />
        <path d={`M ${-w / 2} ${-h} Q ${-w * 0.22} ${-h * 0.55} ${-w * 0.36} ${-h * 0.3} Q ${-w / 2} -1.2 ${-w * 0.3} -0.9 L ${w * 0.3} -0.9 Q ${w / 2} -1.2 ${w * 0.36} ${-h * 0.3} Q ${w * 0.22} ${-h * 0.55} ${w / 2} ${-h} Z`} fill="#a8360e" opacity={0.92} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
        <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w * 0.47} ${-h + 1.1} L ${-w * 0.47} ${-h + 1.1} Z`} fill="#f2efe8" opacity={0.7} />
        <path d={`M ${-w * 0.3} ${-h + 2} Q ${-w * 0.16} ${-h * 0.5} ${-w * 0.24} ${-h * 0.3}`} stroke="#ffffff" strokeWidth={0.8} opacity={0.55} fill="none" />
      </g>
    );
  } else if (tur === "cikolata") {
    const c = ["#5a2a8a", "#8a2a2a", "#2a4a8a", "#c88a2a", "#3a2418", "#c83a6a"][k];
    g = (
      <g>
        <rect x={-w / 2} y={-h} width={w} height={h} rx={0.4} fill={c} stroke={O} strokeWidth={sw} />
        <path d={`M ${-w / 2} ${-h} L ${-w / 2 + 1.6} ${-h} L ${-w / 2 + 1.6} 0 L ${-w / 2} 0 Z M ${w / 2 - 1.6} ${-h} L ${w / 2} ${-h} L ${w / 2} 0 L ${w / 2 - 1.6} 0 Z`} fill="#d8d8e0" opacity={0.85} />
        <rect x={-w * 0.25} y={-h * 0.7} width={w * 0.5} height={h * 0.4} rx={0.6} fill="#f4e8c8" />
        <path d={`M ${-w / 2 + 2} ${-h + 0.6} L ${w / 2 - 2} ${-h + 0.6}`} stroke="#ffffff" strokeWidth={0.5} opacity={0.5} />
      </g>
    );
  } else if (tur === "enerji") {
    const c = ["#1a1a1e", "#2a6ad8", "#e8302a", "#2a9a4a", "#e8c42a", "#e8e8ec"][k];
    g = (
      <g>
        <rect x={-w / 2} y={-h + 0.8} width={w} height={h - 1.4} fill={c} stroke={O} strokeWidth={sw} />
        <ellipse cx={0} cy={-h + 0.8} rx={w / 2 - 0.3} ry={0.6} fill="#c8ccd0" stroke={O} strokeWidth={sw * 0.6} />
        <path d={`M ${-w / 2} -0.6 Q 0 0.4 ${w / 2} -0.6`} fill="#a8acb0" stroke={O} strokeWidth={sw * 0.6} />
        <path d={`M ${-w / 2} ${-h * 0.35} L ${w / 2} ${-h * 0.62}`} stroke={k === 4 ? "#1a1a1e" : "#7affc0"} strokeWidth={1.4} />
        <rect x={-w * 0.32} y={-h + 2} width={0.8} height={h - 3.5} fill="#ffffff" opacity={0.35} />
      </g>
    );
  } else if (tur === "biskuvi") {
    const c = PAKET[k];
    g = (
      <g>
        <rect x={-w / 2} y={-h} width={w} height={h} rx={0.5} fill={c} stroke={O} strokeWidth={sw} />
        <circle cx={0} cy={-h * 0.45} r={w * 0.3} fill="#d8a060" stroke="#8a5a28" strokeWidth={sw * 0.6} />
        {[[-0.8, -h * 0.47], [0.9, -h * 0.42], [0, -h * 0.5]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={0.35} fill="#5a3418" />)}
        <rect x={-w / 2} y={-h * 0.92} width={w} height={h * 0.12} fill="#ffffff" opacity={0.75} />
      </g>
    );
  } else {
    g = <rect x={-w / 2} y={-h} width={w} height={h} rx={0.6} fill={PAKET[k]} stroke={O} strokeWidth={sw} />;
  }
  return (
    <g transform={tr}>
      {golge ? <ellipse cx={0} cy={0} rx={w * 0.55} ry={Math.max(0.6, w * 0.12)} fill="#000" opacity={0.22} /> : null}
      {g}
    </g>
  );
};

/* ------------------------------------------------------------------ dünya yardımcıları */
const P = (p: V3) => yanP(p[0], p[1], p[2]);
const poly = (pts: V3[]) => `M ${pts.map((p) => P(p).map((v) => v.toFixed(1)).join(" ")).join(" L ")} Z`;
const pxcm = (X: number, Y: number, Z: number) => yanF() / yanD(X, Z, Y) / 100;

/** dünyada kameraya dönük ürün (tezgâh, yer); Y = taban yüksekliği */
export const UrunW: React.FC<{ tur: string; X: number; Y: number; Z: number; v?: number; a?: number; golge?: boolean }> = ({ tur, X, Y, Z, v = 0, a = 0, golge = true }) => {
  if (yanD(X, Z, Y) < 0.2) return null;
  const [x, y] = yanP(X, Y, Z);
  return <Urun tur={tur} v={v} x={x} y={y} s={pxcm(X, Y, Z)} a={a} golge={golge} />;
};

/* ------------------------------------------------------------------ 2) dünya rafı (gondol) */
type Raf = { X0: number; X1: number; Z: number; D?: number; H?: number; seviye?: number[]; urun?: string[][]; eksik?: number[][]; renk?: string; adim?: number };
const VARS_SEV = [0.12, 0.5, 0.88, 1.26];
const VARS_URUN = [["kola", "su", "kola"], ["cips"], ["biskuvi", "cikolata", "biskuvi"], ["cips", "enerji"]];
/** bir yüzdeki ürün dizilimi (raf, yüz, seviye) -> [X, tür, çeşit] listesi: çalma/alma hedefini üreteçte bulmak için de kullanılır */
export const rafDizi = (r: Raf, sv: number): [number, string, number][] => {
  const adim = r.adim ?? 0.17;
  const n = Math.max(1, Math.floor((r.X1 - r.X0 - 0.06) / adim));
  const tur = (r.urun ?? VARS_URUN)[sv % (r.urun ?? VARS_URUN).length];
  const out: [number, string, number][] = [];
  for (let i = 0; i < n; i++) out.push([r.X0 + 0.03 + adim * (i + 0.5), tur[i % tur.length], (i * 7 + sv * 3) % 6]);
  return out;
};

const RafCiz: React.FC<{ r: Raf; tg: number; id: string }> = ({ r, tg }) => {
  const D = r.D ?? 0.5, H = r.H ?? 1.5, sev = r.seviye ?? VARS_SEV;
  const kam = yanKamKonum();
  const yon = kam.z < r.Z ? -1 : 1;                 // kameraya bakan yüz
  const zf = r.Z + yon * D / 2;                     // yüz düzlemi
  const govde = r.renk ?? "#3e434a";
  const eksik = (r.eksik ?? []).filter((e) => tg >= e[0] && e[1] === yon);
  const parca: React.ReactNode[] = [];
  // sırt paneli (deliksiz metal), taban kaidesi, üst kapak
  parca.push(<path key="sirt" d={poly([[r.X0, 0, r.Z], [r.X1, 0, r.Z], [r.X1, H, r.Z], [r.X0, H, r.Z]])} fill={govde} stroke="#22262a" strokeWidth={2} />);
  parca.push(<path key="sirtc" d={poly([[r.X0, 0.1, r.Z], [r.X1, 0.1, r.Z], [r.X1, H - 0.05, r.Z], [r.X0, H - 0.05, r.Z]])} fill="#ffffff" opacity={0.04} />);
  if (kam.y > H) parca.push(<path key="ust" d={poly([[r.X0, H, r.Z - D / 2], [r.X1, H, r.Z - D / 2], [r.X1, H, r.Z + D / 2], [r.X0, H, r.Z + D / 2]])} fill="#5a5f66" />);
  parca.push(<path key="kaide" d={poly([[r.X0, 0, zf], [r.X1, 0, zf], [r.X1, sev[0] - 0.01, zf], [r.X0, sev[0] - 0.01, zf]])} fill="#2a2e34" />);
  sev.forEach((Y, sv) => {
    // raf tahtası: üst yüzey (kamera yukarıdaysa) + dudak
    parca.push(<path key={`t${sv}`} d={poly([[r.X0, Y, r.Z], [r.X1, Y, r.Z], [r.X1, Y, zf], [r.X0, Y, zf]])} fill="#b8bec4" />);
    // ürünler (arkadan öne: yüzden uzak sıra yarı gölgede)
    const dizi = rafDizi(r, sv);
    dizi.forEach(([X, tur, v], i) => {
      if (eksik.some((e) => e[2] === sv && e[3] === i)) {
        // boş yerde arka sıradaki aynı ürün (derinde, karanlık): raf "delik" değil, eksilmiş görünür
        parca.push(<g key={`a${sv}-${i}`} opacity={0.55}><UrunW tur={tur} X={X} Y={Y + 0.005} Z={r.Z + yon * 0.06} v={v} golge={false} /></g>);
        return;
      }
      parca.push(<UrunW key={`u${sv}-${i}`} tur={tur} X={X} Y={Y + 0.005} Z={zf - yon * 0.05} v={v} golge={false} />);
    });
    parca.push(<path key={`d${sv}`} d={poly([[r.X0, Y - 0.035, zf], [r.X1, Y - 0.035, zf], [r.X1, Y + 0.012, zf], [r.X0, Y + 0.012, zf]])} fill="#d8dce0" stroke="#8a9096" strokeWidth={1} />);
    // fiyat etiketleri (sarı)
    dizi.forEach(([X], i) => {
      if (i % 2) return;
      parca.push(<path key={`e${sv}-${i}`} d={poly([[X - 0.035, Y - 0.03, zf - yon * 0.002], [X + 0.035, Y - 0.03, zf - yon * 0.002], [X + 0.035, Y + 0.006, zf - yon * 0.002], [X - 0.035, Y + 0.006, zf - yon * 0.002]])} fill="#ffe24a" />);
    });
  });
  // uç panelleri (kamera o uçtaysa)
  if (kam.x < r.X0) parca.push(<path key="ub" d={poly([[r.X0, 0, r.Z - D / 2], [r.X0, 0, r.Z + D / 2], [r.X0, H, r.Z + D / 2], [r.X0, H, r.Z - D / 2]])} fill="#33373e" stroke="#22262a" strokeWidth={2} />);
  if (kam.x > r.X1) parca.push(<path key="ud" d={poly([[r.X1, 0, r.Z - D / 2], [r.X1, 0, r.Z + D / 2], [r.X1, H, r.Z + D / 2], [r.X1, H, r.Z - D / 2]])} fill="#33373e" stroke="#22262a" strokeWidth={2} />);
  // zemine temas gölgesi
  return <g><path d={poly([[r.X0 - 0.03, 0.002, r.Z - D / 2 - 0.05], [r.X1 + 0.03, 0.002, r.Z - D / 2 - 0.05], [r.X1 + 0.03, 0.002, r.Z + D / 2 + 0.05], [r.X0 - 0.03, 0.002, r.Z + D / 2 + 0.05]])} fill="#000" opacity={0.14} />{parca}</g>;
};

/** Inserts18 yan listesine: her raf bir düğüm (derinlik = rafın kameraya en yakın yüzünün ortası) */
export const rafDugumler = (p: Prm, tg: number): { n: React.ReactNode; d: number; X: number; Z: number }[] => {
  const L = (p.raflar ?? []) as Raf[];
  const kam = yanKamKonum();
  return L.map((r, i) => {
    const D = r.D ?? 0.5;
    const yon = kam.z < r.Z ? -1 : 1;
    const Xc = Math.max(r.X0, Math.min(r.X1, kam.x));
    // B19 (GENEL): yakın düzlem ayıklaması: rafın bir köşesi kameranın arkasına/dibine düşerse izdüşüm patlar (ekranı kaplayan gri
    // dev çokgen); yatay ileri yönde en yakın köşe 0,15 m'den yakınsa raf çizilmez (kamera rafın yanında/arkasında).
    const il = yanKamYon().ileri;
    const dmin = Math.min(...[r.X0, r.X1].flatMap((x) => [r.Z - D / 2, r.Z + D / 2].map((z) => (x - kam.x) * il[0] + (z - kam.z) * il[2])));
    if (dmin < 0.15) return { n: null, d: 999, X: Xc, Z: r.Z };
    return { n: <svg key={`raf${i}`} viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><RafCiz r={r} tg={tg} id={`r${i}`} /></svg>, d: yanD(Xc, r.Z + yon * D / 2, 0.7) + 0.02, X: Xc, Z: r.Z };
  });
};

/** tezgâh/yer ürünleri: p.urunW [{tur, X, Y?, Z, v?, t0?, t1?, a?}] */
export const UrunlerW: React.FC<{ p: Prm; tg: number }> = ({ p, tg }) => {
  const L = (p.urunW ?? []) as Prm[];
  if (!L.length) return null;
  return <g>{L.filter((e) => tg >= (e.t0 ?? -1e9) && tg < (e.t1 ?? 1e9)).map((e, i) => <UrunW key={i} tur={e.tur} X={e.X} Y={e.Y ?? 0.95} Z={e.Z} v={e.v ?? 0} a={e.a ? kf1(e.a, tg, 0) : 0} />)}</g>;
};
