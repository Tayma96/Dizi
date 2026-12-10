/* =====================================================================================
 * HALKA YAYINI + EKRANDAN ÇIKAN KUYU KIZI (GENEL; B17 "Kaydırma"). Market duvar TV'si (market724yan YAN_TV, yakın plan TvEkran) için.
 *  HalkaYayin: 160×90 birimlik TV içeriği; mod 5 karlı ekran · 6 HALKA (siyah üstünde beyaz ışık halkası) · 7 kuyu (sisli açıklık, taş kuyu,
 *              kız yak 0..1 ile kesik kesik yaklaşır) · 8 kız camda (dev, saç ekranı doldurur). Hepsi gren, tarama, kayan bant, titreme.
 *  kuyuKizDugum(p, tg): Inserts18 "yan" (yanKam) derinlik listesine düğüm. p.kuyuKiz = {
 *     cik [[T,0..1]] (TV alt kenarından BAŞ AŞAĞI çıkış: eller kenarı kavrar -> baş/saç sarkar -> omuzlar sırayla -> bele kadar), omuz [[T,-1..1]] (omuz sırası),
 *     sark [[T,0..1]], goz [[T,0..1]], dus [[T,0..1]] (0..0,3 denge kaybı, sonra ivmeli düşüş; 1 = yerde "yat"),
 *     yer [X, Z, yaw°] (yerde yatış: baş noktası + gövde yönü), nefes, kipir [[T,0..1]], kumanda [[T,0..1]] (düşen kumanda yolu) }
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { KuyuKiz, KuyuBacak, KUYU_RENK } from "./kuyukiz2d";
import { basamak, kf, kf1, type Prm } from "./anahtar";
import { YAN_TV, yanP, yanKamKonum, yanKamYon } from "../sets/market724yan";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** video dokusu: gren + tarama + kayan bant (160×90) */
const Doku: React.FC<{ f: number; g?: number }> = ({ f, g = 1 }) => {
  const r: React.ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const x = random(`hg${f}_${i}`) * 160, y = random(`hy${f}_${i}`) * 90;
    r.push(<rect key={i} x={x} y={y} width={0.6 + random(`hw${i}`) * 1.2} height={0.5} fill={random(`hc${f}${i}`) > 0.5 ? "#fff" : "#000"} opacity={0.35 * g} />);
  }
  const band = ((f * 1.7) % 130) - 20;
  return (
    <g>
      {r}
      {new Array(30).fill(0).map((_, i) => <rect key={`t${i}`} y={i * 3} width={160} height={1} fill="#000" opacity={0.18} />)}
      <rect y={band} width={160} height={7} fill="#ffffff" opacity={0.06 * g} />
      <rect width={160} height={90} fill="url(#hkVin)" />
    </g>
  );
};

export const HalkaYayin: React.FC<{ mod: number; tt: number; f: number; yak?: number; uid?: string }> = ({ mod, tt, f, yak = 0, uid = "h" }) => {
  const tit = 0.86 + 0.14 * random(`ht${Math.floor(f / 2)}`);
  let ic: React.ReactNode = null;
  if (mod < 5.5) {
    // karlı ekran: 4×4 karelik parazit, her kare yenilenir
    const k: React.ReactNode[] = [];
    for (let y = 0; y < 23; y++) for (let x = 0; x < 40; x++) {
      const v = random(`hs${f}_${x}_${y}`);
      k.push(<rect key={`${x}_${y}`} x={x * 4} y={y * 4} width={4.2} height={4.2} fill={`rgb(${Math.round(40 + v * 200)},${Math.round(40 + v * 200)},${Math.round(44 + v * 205)})`} />);
    }
    ic = <g>{k}</g>;
  } else if (mod < 6.5) {
    // HALKA: siyah zemin, beyaz ışık halkası (içi kara, bir yanı daha parlak), hafif titreme
    const dy = (random(`hj${Math.floor(f / 3)}`) - 0.5) * 1.2;
    ic = (
      <g transform={`translate(0 ${dy})`}>
        <rect width={160} height={90} fill="#030304" />
        <circle cx={80} cy={45} r={31} fill={`url(#hkKor${uid})`} />
        <circle cx={80} cy={45} r={24} fill="none" stroke="#f4f6ff" strokeWidth={4.2} filter={`url(#hkBl${uid})`} opacity={0.95 * tit} />
        <circle cx={80} cy={45} r={24} fill="none" stroke="#ffffff" strokeWidth={1.6} opacity={tit} />
        <path d="M 58 38 A 24 24 0 0 1 72 22" stroke="#ffffff" strokeWidth={2.6} fill="none" opacity={0.9 * tit} filter={`url(#hkBl${uid})`} />
        <circle cx={80.6} cy={45.4} r={21.4} fill="#020203" />
      </g>
    );
  } else if (mod < 7.5) {
    // kuyu: sisli açıklık, ağaç sırası, taş kuyu; kız kesik kesik yaklaşır (yak 0..1, 12 kademeli takılma)
    const yk = Math.floor(cl(yak) * 12 + (random(`hk${Math.floor(f / 4)}`) > 0.8 ? 0.6 : 0)) / 12;
    const s = 0.11 + 0.62 * yk * yk;
    const by = 64 + 34 * yk;
    ic = (
      <g>
        <rect width={160} height={90} fill="#8f9a96" />
        <rect y={0} width={160} height={40} fill="#b4bcb8" />
        <path d="M0 42 L8 30 L14 38 L22 26 L30 37 L40 24 L48 36 L58 28 L70 38 L82 25 L92 36 L104 27 L114 37 L126 26 L136 36 L148 28 L160 38 L160 46 L0 46 Z" fill="#3e4642" />
        <rect y={46} width={160} height={44} fill="#6e7a70" />
        {new Array(40).fill(0).map((_, i) => <path key={i} d={`M ${(i * 4.1) % 160} ${50 + (i * 7) % 38} l 0.6 -2.4`} stroke="#4e5a50" strokeWidth={0.6} />)}
        {/* kuyu */}
        <path d="M 66 58 L 66 68 Q 80 72 94 68 L 94 58 Z" fill="#5a5e58" stroke="#2a2c28" strokeWidth={0.5} />
        {new Array(6).fill(0).map((_, i) => <path key={`t${i}`} d={`M ${66 + i * 5.6} 58 L ${66 + i * 5.6} 69`} stroke="#3e423c" strokeWidth={0.4} />)}
        <ellipse cx={80} cy={58} rx={14} ry={3.4} fill="#6a6e66" stroke="#2a2c28" strokeWidth={0.5} />
        <ellipse cx={80} cy={58.2} rx={11.4} ry={2.4} fill="#0a0c0a" />
        <g transform={`translate(${80 + (1 - yk) * 4} ${by}) scale(${s * 0.36})`}><KuyuKiz poz="ayak" t={tt} adim={(tt * 0.8) % 1} egik={10} ad={`${uid}v`} /></g>
        <rect width={160} height={90} fill="#c8d4d0" opacity={0.18} />
      </g>
    );
  } else {
    // kız camda: dev, saç ekranı kaplar; eller cama dayalı
    ic = (
      <g>
        <rect width={160} height={90} fill="#4a5450" />
        <g transform="translate(80 96) scale(1.55)"><KuyuKiz poz="sur" t={tt} cik={1} sark={0} goz={0} ad={`${uid}c`} /></g>
      </g>
    );
  }
  return (
    <g>
      <defs>
        <filter id={`hkBl${uid}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={2.2} /></filter>
        <radialGradient id={`hkKor${uid}`}><stop offset="0.62" stopColor="#ffffff" stopOpacity={0} /><stop offset="0.76" stopColor="#dfe8ff" stopOpacity={0.55} /><stop offset="1" stopColor="#ffffff" stopOpacity={0} /></radialGradient>
        <radialGradient id="hkVin"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient>
      </defs>
      <g style={{ filter: mod > 6.5 ? "saturate(0.35) contrast(1.15)" : undefined }}>{ic}</g>
      <Doku f={f} g={mod < 5.5 ? 0.3 : 1} />
    </g>
  );
};

/* ------------------------------------------------------------------ dünyada çizim yardımcıları (yan kamerası) */
type V3 = [number, number, number];
/** dünya düzlemine oturan yerel çizim: o orijin, u (+x yerel, 1 birim = 1 cm), v (+y yerel) birim vektörleri */
const duzlem = (o: V3, u: V3, v: V3) => {
  const P0 = yanP(...o), Pu = yanP(o[0] + u[0] * 0.01, o[1] + u[1] * 0.01, o[2] + u[2] * 0.01), Pv = yanP(o[0] + v[0] * 0.01, o[1] + v[1] * 0.01, o[2] + v[2] * 0.01);
  return `matrix(${(Pu[0] - P0[0]).toFixed(4)} ${(Pu[1] - P0[1]).toFixed(4)} ${(Pv[0] - P0[0]).toFixed(4)} ${(Pv[1] - P0[1]).toFixed(4)} ${P0[0].toFixed(1)} ${P0[1].toFixed(1)})`;
};

export const kuyuKizDugum = (p: Prm, tg: number): { n: React.ReactNode; X: number; Z: number } | null => {
  const q = p.kuyuKiz as Prm | undefined;
  if (!q) return null;
  if (q.ayakta && kf1(q.ayakta, tg, 0) > 0.5) return kuyuAyakta(q, tg);
  const cik = cl(kf1(q.cik, tg, 0)), dus = cl(kf1(q.dus, tg, 0));
  if (cik <= 0.001 && dus <= 0.001) return null;
  const { X0, X1, Y0, Z } = YAN_TV;
  const Xm = (X0 + X1) / 2;
  const [hx, hz, yaw] = (q.yer ?? [0.2, 1.62, 4]) as number[];
  const nefes = kf1(q.nefes, tg, 1), kipir = cl(kf1(q.kipir, tg, 0));
  const parca: React.ReactNode[] = [];
  let Xd = Xm, Zd = Z - 0.03;
  if (dus < 0.999) {
    // B17 v2 (kullanıcı düzeltmesi "TV'den düşme kötü"): filmdeki gibi BAŞ AŞAĞI çıkış, TV düzleminde (yerel birim 1 cm, +y aşağı, orijin alt kenar ortası).
    //  cik 0..0.25: eller ekrandan çıkar, alt kenarı kavrar · 0.25..0.6: baş ve saç kenardan aşağı sarkar (eller kenarda, dirsekler dışa)
    //  0.6..1: omuzlar sırayla (q.omuz [[T,-1..1]]) çıkar, eller kenarı bırakıp duvardan aşağı sarkar, gövde BELİNE kadar çıkar.
    //  dus 0..0.3: ağırlık öne kayar (kısa duraksama) · 0.3..1: yerçekimiyle düşer (bacaklar TV'den çıkar), yere değince "yat".
    //  Kesme düzlemi: kenarın ALTI tam görünür, üstü yalnız ekran dikdörtgeninde (camın içinden) görünür.
    const sc = 0.92;
    const hw = ((X1 - X0) / 2) * 100, sh = (YAN_TV.Y1 - Y0) * 100;
    const c1 = cl(cik / 0.25), c2 = cl((cik - 0.25) / 0.35), c3 = cl((cik - 0.6) / 0.4);
    const sst = (x: number) => x * x * (3 - 2 * x);
    const dd = cl((dus - 0.3) / 0.7);
    const Ty0 = -14 + 14 * sst(c1) + 24 * sst(c2) + 46 * sst(c3);          // gövdenin kayması (el çizgisi = Ty)
    const yer = Y0 * 100;                                                  // döşeme (düzlemde)
    const Ty = Ty0 + dus * 4 + (yer - 34 - Ty0) * dd * dd;                 // düşüş: ivmeli
    const omuz = kf1(q.omuz, tg, 0);
    const tutK = 1 - sst(c3);                                              // eller kenarı bırakır
    const elY = ((2 - Ty) / sc + 1) * tutK * (1 - dd);                     // eller kenarda (yerel)
    const xs = omuz * 3 * (1 - c3 * 0.5);
    const cid = "tvkC";
    parca.push(
      <g key="sur" transform={duzlem([Xm, Y0, Z - 0.03 - 0.05 * dd], [1, 0, 0], [0, -1, 0])}>
        <defs><clipPath id={cid}><rect x={-400} y={0} width={800} height={600} /><rect x={-hw} y={-sh} width={hw * 2} height={sh + 1} /></clipPath></defs>
        <g clipPath={`url(#${cid})`}><g transform={`translate(${((hx - Xm) * 100 * dd * dd).toFixed(2)} 0)`}>
          {/* gövde (gecelik) kenardan omuzlara; düşerken bacaklar da çıkar; düşerken yatacağı yere (yer X) doğru savrulur */}
          {(() => {
            // gövde boyu SABİT (omuz -> kalça 55 cm): ekranın içindeki kısmı cam kesmesiyle görünür; düşerken gövde ve bacaklar birlikte iner (uzamaz)
            const alt = Ty + sc * -31, ust = alt - 55;
            return <g>
              <path d={`M${xs - 15},${alt} Q${xs - 18},${(alt + ust) / 2} -14,${ust} L14,${ust} Q${xs + 18},${(alt + ust) / 2} ${xs + 15},${alt} Z`} fill={KUYU_RENK.GEC} stroke={KUYU_RENK.O} strokeWidth={0.8} />
              <path d={`M${xs - 6},${alt - 4} Q${xs - 4},${(alt + ust) / 2} -5,${ust} M${xs + 7},${alt - 6} Q${xs + 9},${(alt + ust) / 2} 6,${ust}`} stroke="#8c8a82" strokeWidth={1.2} fill="none" opacity={0.6} />
              {dd > 0.02 ? [-1, 1].map((k) => <g key={k} transform={`translate(${k * 7} ${ust + 2}) rotate(${180 + k * 6})`}><KuyuBacak t={tg} kiv={10 + 20 * dd} kipir={1} sal={0.2} ad={`tvb${k}`} /></g>) : null}
            </g>;
          })()}
          <g transform={`translate(${xs} ${Ty}) rotate(${omuz * 6 * (1 - c3)}) scale(${sc})`}>
            <KuyuKiz poz="sur" t={tg} cik={1} sark={kf1(q.sark, tg, 0.6)} goz={kf1(q.goz, tg, 0)} damla={1} kipir={kf1(q.kavrar, tg, 0) + dd} sacDag={dd} elY={elY} ad="tvk" />
          </g>
        </g></g>
      </g>,
    );
    Xd = Xm + (hx - Xm) * dd * dd; Zd = Z - 0.03;
  } else {
    const yr = (yaw * Math.PI) / 180;
    const u: V3 = [Math.cos(yr), 0, Math.sin(yr)], v: V3 = [-Math.sin(yr), 0, Math.cos(yr)];
    Xd = hx + u[0] * 0.7; Zd = hz + u[2] * 0.7;
    parca.push(<g key="yat" transform={duzlem([hx, 0.012, hz], u, v)}><KuyuKiz poz="yat" t={tg} nefes={nefes} kipir={kipir} belEl={kf1(q.belEl, tg, 0)} agiz={kf1(q.agiz, tg, 0)} ad="yk" /></g>);
  }
  // düşen kumanda: TV'nin altından başa düşer, seker, yanına yatar
  if (q.kumanda) {
    const k = cl(kf1(q.kumanda, tg, 0));
    if (k > 0.001) {
      const A: V3 = [X1 - 0.08, Y0 - 0.02, Z - 0.05], Bt: V3 = [hx + 0.02, 0.16, hz], C: V3 = [hx - 0.12, 0.02, hz - 0.1];
      let P: V3, rot: number;
      if (k < 0.7) { const u2 = k / 0.7; P = [A[0] + (Bt[0] - A[0]) * u2, A[1] + (Bt[1] - A[1]) * u2 * u2, A[2] + (Bt[2] - A[2]) * u2]; rot = u2 * 300; }
      else { const u2 = (k - 0.7) / 0.3; P = [Bt[0] + (C[0] - Bt[0]) * u2, Bt[1] + 0.12 * Math.sin(u2 * Math.PI) - (Bt[1] - C[1]) * u2, Bt[2] + (C[2] - Bt[2]) * u2]; rot = 300 + u2 * 150; }
      parca.push(
        <g key="kum" transform={duzlem(P, [1, 0, 0], [0, -1, 0])}>
          <g transform={`rotate(${rot})`}>
            <rect x={-9} y={-2.4} width={18} height={4.8} rx={1.6} fill="#151618" stroke="#000" strokeWidth={0.5} />
            {[0, 1, 2, 3].map((i) => <circle key={i} cx={-5 + i * 3.4} cy={0} r={0.8} fill={i === 0 ? "#c83030" : "#5a5e66"} />)}
          </g>
        </g>,
      );
    }
  }
  return { n: <svg key="kuyuKiz" viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{parca}</svg>, X: Xd, Z: Zd };
};


/** B17 P2 (GENEL): ayakta / doğrulan / yürüyen kuyu kızı, yan dünyasında. p.kuyuKiz içinde:
 *   ayakta [[T,0/1]] (1: bu dal çizilir; yat/çıkış dalı yerine), ayakW [[T,X,Z]] (ayak ortası), yon [[T,yaw°]] (yüzünün baktığı yön, dünya: 0 = +X, 90 = +Z):
 *   kameraya göre ön/arka kendiliğinden seçilir (yüz kameradan uzaksa sırt), kalk [[T,0..1]], adim [[T,evre]] (sürekli artan evre; adım döngüsü),
 *   parmakUcu, kir, egik, kolR, kolL, goz, gozS, sacAc, boyun, cene, agiz, dis, nefes [[T,v]] (bkz. kuyukiz2d Ayak; agiz: konuşma, manifest ağız işaretlerinden),
 *   esyaR/esyaL [[T, ad|null]] elde taşınan eşya (esyaKasa el eşyası, ör. "posetDolu"),
 *   iz [[T,X,Z,yaw]] ıslak ayak izleri (T anında belirir, izOmur sn'de kurur), golge [aci°, boy_m, guc] zemindeki gölgenin yönü (ışığa ters olmak zorunda değil: "yanlış yön").
 *   Çizim kameraya dönük düzlemdedir (yerel 1 birim = 1 cm): kamera ona doğru yürüyorsa ön, uzaklaşıyorsa sırt. */
const kuyuAyakta = (q: Prm, tg: number): { n: React.ReactNode; X: number; Z: number } => {
  const [X, Z] = kf(q.ayakW, tg, [0, 1.6]);
  const yaw = kf1(q.yon, tg, -90);
  const { sag } = yanKamYon();
  const kam = yanKamKonum();
  const yr = (yaw * Math.PI) / 180;
  const sirt = Math.cos(yr) * (kam.x - X) + Math.sin(yr) * (kam.z - Z) < 0;
  const parca: React.ReactNode[] = [];
  // ıslak ayak izleri (zemin düzlemi): parlak, kenarı koyu; zamanla kurur
  const omur = (q.izOmur as number | undefined) ?? 6;
  for (const [i, iz] of ((q.iz ?? []) as number[][]).entries()) {
    const [ti, ix, iz2, iy] = iz;
    if (tg < ti) continue;
    const a = cl(1 - (tg - ti) / omur) * cl((tg - ti) / 0.08);
    if (a < 0.02) continue;
    const r = ((iy ?? 0) * Math.PI) / 180;
    parca.push(<g key={`iz${i}`} transform={duzlem([ix, 0.004, iz2], [Math.cos(r), 0, Math.sin(r)], [-Math.sin(r), 0, Math.cos(r)])} opacity={a}>
      <path d="M-11,-3.6 Q-12,0 -10,3.4 Q0,4.6 9,3.6 Q12.5,0 9,-3.8 Q0,-4.4 -11,-3.6 Z" fill="#1a2228" opacity={0.42} />
      <path d="M-8,-2 Q0,-3 7,-2" stroke="#d6e2ea" strokeWidth={0.9} fill="none" opacity={0.5} />
      {[-2.6, -1, 0.6, 2.1, 3.3].map((y, j) => <ellipse key={j} cx={13.4 - Math.abs(j - 1.5) * 0.7} cy={y} rx={1.1} ry={0.9} fill="#1a2228" opacity={0.4} />)}
    </g>);
  }
  // zemindeki gölge: belirtilen yöne uzanan yumuşak koyu leke
  if (q.golge) {
    const [ga, gb, gg] = q.golge as number[];
    const r = (ga * Math.PI) / 180;
    parca.push(<g key="golge" transform={duzlem([X, 0.003, Z], [Math.cos(r), 0, Math.sin(r)], [-Math.sin(r), 0, Math.cos(r)])} opacity={gg ?? 0.45}>
      <defs><linearGradient id="kaGolge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.85} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
      <path d={`M0,-14 Q${gb * 50},-22 ${gb * 100},-10 L${gb * 100},10 Q${gb * 50},22 0,14 Z`} fill="url(#kaGolge)" />
    </g>);
  }
  const v = (k: string, d: number) => kf1(q[k], tg, d);
  // kamera onun içindeyse (onun bakış açısı / POV) çizilmez; düzlem yaklaşımı kameranın yüksekliğinde kurulur (yakın planda baş doğru yerde)
  const dCam = (kam.x - X) * yanKamYon().ileri[0] * -1 + (kam.z - Z) * yanKamYon().ileri[2] * -1;
  const Yc = cl(kam.y, 0.15, 1.45);
  if (dCam > 0.16) parca.push(
    <g key="ayakta" transform={`${duzlem([X, Yc, Z], sag, [0, -1, 0])} translate(0 ${(Yc * 100).toFixed(1)})`}>
      <KuyuKiz poz="ayak" t={tg} adim={v("adim", 0) % 1} yurK={q.yurK ? v("yurK", 0) : cl(Math.abs(kf1(q.adim, tg + 0.06, 0) - kf1(q.adim, tg - 0.06, 0)) / 0.08)} kalk={v("kalk", 1)} sirt={sirt} parmakUcu={v("parmakUcu", 0)} kir={v("kir", 0)} egik={v("egik", 8)}
        kolR={v("kolR", 0)} kolL={v("kolL", 0)} goz={v("goz", 0)} gozS={v("gozS", 1)} sacAc={v("sacAc", 0)} boyun={v("boyun", 0)} cene={v("cene", 0)} agiz={v("agiz", 0)} dis={v("dis", 0)} nefes={v("nefes", 0)} damla={1} ad="kka"
        esyaR={q.esyaR ? basamak<string | null>(q.esyaR, tg, null) : null} esyaL={q.esyaL ? basamak<string | null>(q.esyaL, tg, null) : null} />
    </g>,
  );
  return { n: <svg key="kuyuKizA" viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{parca}</svg>, X, Z };
};
