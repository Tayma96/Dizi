/* =====================================================================================
 * HASTANE / EV EŞYA KATALOĞU (GENEL; oda2d'nin "esya" ve "sus" listeleri). B20'de yazıldı, bölümden bağımsız.
 * Eşya (Esya2D): { ad?, tur, x, z, y? (taban yüksekliği), yon? (derece; 0 = önü −z'ye bakar), en (s), der (t), boy2 (yükseklik), renk?, ... }
 *   demirYatak {en, boy (uzunluk; baş +t), ortu, yastik, ortuT? (örtünün baş ucu, yerel t), ortuYok?}
 *       -> 3 nesne: gövde (karakterin arkası), örtü (yatakta oturan/yatanın bacaklarını örter, önde), ayak ucu demiri
 *   komodin · fotoCerceve {foto} · dolap {acik (p[oda].dolapAcik ezer), ic: ["yelek","brosur"]} · sandalye {oturak, ofis?}
 *   masa {havlu?} · koli {kapakAcik?, yazi?} · monitor {ekran:"cctv"|"kapali"} · dosyaYigin · masaLamba {yanik}
 *   dosyaDolabi · saksi · hemsireMasa {lamba} · ilacArabasi · yurutec · vezneCam {bardak?, fatura?} · beklemeSira
 *   sehpa · cayBardak {devrik, kenar [x,y,z] damla noktası, dolu} · sise {devrik, dolu, gol, renk} · tvDolap · ampul {tavan} · koltuk · kanepe · camasirMak · sedye {ortulu}
 * Duvar süsü (DuvarSus): { tur, duvar, s (duvar boyunca dünya), y (merkez yüksekliği), w?, h?, ... }
 *   saatDuvar {saat, ev?, dur?} · afisKagit · pano {kural?, okunan?} · diploma · izDuvar · foto {foto, yamuk} · levhaDuvar {yazi}
 *   afis {hal} (Brosur) · elDezenfektan · korkuluk (duvar boyu tırabzan, kapılarda kesilir)
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import type { Kamera2D, V3 } from "../engine/izdusum2d";
import { kf1, type Prm } from "../engine/anahtar";
import type { Isik2D, Nesne2D } from "./set2d";
import { Pth, Dz2, duvarGeo, Yerel, LKutu, LPoli, LDz, parcaSirala, O2, type Cerceve, type Duvar, type OdaKutu, type Parca } from "./cizim2d";
import { Brosur, Foto, Yelek, KuralKagidi, CctvIcerik, SaatYuz } from "./hastaneGorsel";

type C = Kamera2D;
export type Esya2D = { ad?: string; tur: string; x: number; z: number; y?: number; yon?: number; en?: number; der?: number; boy?: number; boy2?: number; renk?: string; [k: string]: any };
export type DuvarSus = { tur: string; duvar: Duvar; s: number; y: number; w?: number; h?: number; ad?: string; [k: string]: any };
type OdaBilgi = OdaKutu & { H: number; kapilar?: { duvar: Duvar; a: number; b: number }[] };

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const DEMIR0 = "#d4d8d2", DEMIRG0 = "#9aa09a";
const DEMIR = DEMIR0, DEMIRG = DEMIRG0;

/** yerel dikey levha (çerçeve, fotoğraf): önden içerik, arkadan düz arka yüz */
const levha = (c: C, L: Cerceve, o: [number, number, number], w: number, h: number, icerik: React.ReactNode, arka = "#8a7a62"): Parca => {
  const m = L.P(o[0] + w / 2, o[1] - h / 2, o[2]);
  const n = L.yon([0, 0, -1]);
  const K = c.k;
  const onde = (K.x - m[0]) * n[0] + (K.z - m[2]) * n[2] > 0;
  if (!onde) return LPoli(c, L, [[o[0], o[1], o[2]], [o[0] + w, o[1], o[2]], [o[0] + w, o[1] - h, o[2]], [o[0], o[1] - h, o[2]]], arka, O2, 1.5);
  return LDz(c, L, [o[0] + w, o[1], o[2]], [-1, 0, 0], [0, -1, 0], icerik);
};
/** küçük eşyalar için ekran-uzayı ölçek (1 m = px) ve nokta */
const ekr = (c: C, p: V3) => { const s = c.p(...p); return { x: s[0], y: s[1], d: s[2], k: c.olcek(s[2]) }; };

/* ================================================================ EŞYALAR */
export const esyaCiz = (c: C, e: Esya2D, T: number, f: number, s: Prm, kay: Isik2D[], parlama: React.ReactNode[], id: string): Nesne2D[] => {
  const L = Yerel(e.x, e.z, e.yon ?? 0, e.y ?? 0);
  const en = e.en ?? 0.5, der = e.der ?? 0.5, boy2 = e.boy2 ?? 0.75;
  const R = e.renk ?? "#b8b0a0";
  const mrk = (y = boy2 / 2) => c.d(...L.P(0, y, 0));
  const tek = (n: React.ReactNode, d = mrk()): Nesne2D[] => [{ d, n, ad: e.ad }];
  const ac = (anahtar: string, def: number) => cl(s[anahtar] !== undefined ? kf1(s[anahtar], T, def) : def);
  const bacak = (s0: number, t0: number, y1: number, y2: number, k = 0.03, renk = DEMIR) => LKutu(c, L, s0 - k / 2, s0 + k / 2, y1, y2, t0 - k / 2, t0 + k / 2, { tum: renk }, 1.4);

  switch (e.tur) {
    /* ---------------------------------------------------- demir hasta yatağı */
    case "demirYatak": {
      const W = en > 0.5 ? en : 0.92, Lb = e.boy ?? 2.0, w2 = W / 2, l2 = Lb / 2;
      const yM = 0.44, yU = 0.58;
      const ortuT = e.ortuT ?? 0.15;
      const govde: Parca[] = [];
      const DEMIR = e.demir ?? DEMIR0, DEMIRG = e.demir ?? DEMIRG0;   // B20 (genel): ev yatağı (ahşap/renkli karyola), panoYok: hasta tablosu yok
      // baş ucu demiri (+t)
      for (const sx of [-w2, w2]) govde.push(bacak(sx, l2, 0, 1.02, 0.04));
      govde.push(LKutu(c, L, -w2, w2, 0.96, 1.0, l2 - 0.02, l2 + 0.02, { tum: DEMIR }, 1.4));
      govde.push(LKutu(c, L, -w2, w2, 0.5, 0.53, l2 - 0.015, l2 + 0.015, { tum: DEMIR }, 1.2));
      for (let i = 1; i < 7; i++) govde.push(bacak(-w2 + (W * i) / 7, l2, 0.53, 0.96, 0.018));
      // yan rayları + ayak (ön) bacakları
      for (const sx of [-w2, w2]) { govde.push(LKutu(c, L, sx - 0.02, sx + 0.02, 0.36, 0.44, -l2, l2, { tum: DEMIRG }, 1.3)); }
      // şilte + çarşaf + yastık
      govde.push(LKutu(c, L, -w2 + 0.02, w2 - 0.02, yM, yU, -l2 + 0.04, l2 - 0.04, { tum: "#eceee8", ust: "#f4f6f0" }, 1.6));
      govde.push(LKutu(c, L, -0.3, 0.3, yU, yU + 0.11, l2 - 0.5, l2 - 0.08, { tum: e.yastik ?? "#eef0ec", ust: "#f8f8f4" }, 1.6));
      const govdeD = Math.max(...[[-w2, -l2], [w2, -l2], [-w2, l2], [w2, l2]].map(([a, b]) => c.d(...L.P(a, 0.5, b))));
      const out: Nesne2D[] = [{ d: govdeD + 0.05, n: parcaSirala(govde), ad: e.ad }];
      // ayak ucu demiri (−t), kendi derinliğinde (yatakta oturanın önünde kalabilir)
      const ayak: Parca[] = [];
      for (const sx of [-w2, w2]) ayak.push(bacak(sx, -l2, 0, 0.78, 0.04));
      ayak.push(LKutu(c, L, -w2, w2, 0.74, 0.78, -l2 - 0.02, -l2 + 0.02, { tum: DEMIR }, 1.4));
      for (let i = 1; i < 6; i++) ayak.push(bacak(-w2 + (W * i) / 6, -l2, 0.5, 0.74, 0.018));
      ayak.push(LKutu(c, L, -w2, w2, 0.48, 0.5, -l2 - 0.015, -l2 + 0.015, { tum: DEMIR }, 1.2));
      // hasta tablosu (ayak ucuna asılı pano)
      if (!e.panoYok) ayak.push(LDz(c, L, [0.12, 0.74, -l2 - 0.03], [-1, 0, 0], [0, -1, 0], <g><rect x={0} y={0} width={24} height={30} fill="#3a6a8a" stroke={O2} strokeWidth={0.8} /><rect x={2} y={4} width={20} height={24} fill="#f4f2ea" />{[8, 12, 16, 20].map((yy) => <rect key={yy} x={4} y={yy} width={yy === 8 ? 10 : 16} height={1.4} fill="#7a7a7a" />)}<text x={12} y={7} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={2.8} fill="#1a1a1a">ECE</text></g>));
      out.push({ d: c.d(...L.P(0, 0.6, -l2)) - 0.02, n: parcaSirala(ayak), ad: `${e.ad}_ayak` });
      if (!e.ortuYok) {
        // örtü: yatakta oturanın bacaklarını örter; yanlara sarkar; üst ucunda dönük çarşaf şeridi
        const kab = ac(`${e.ad}_kabarik`, e.kabarik ?? 1);
        const ortu: Parca[] = [];
        const oc = e.ortu ?? "#c9d4dc";
        ortu.push(LKutu(c, L, -w2 - 0.03, w2 + 0.03, 0.3, yU + 0.05 + 0.05 * kab, -l2 - 0.02, ortuT, { tum: oc, ust: oc }, 1.6, (ad, pts) => {
          if (ad !== "ust") return null;
          // kumaş kırışıkları (üst yüz)
          const k: React.ReactNode[] = [];
          for (let i = 0; i < 4; i++) { const tt = -l2 + 0.25 + i * 0.32; const d = c.cz(L.P(-w2 + 0.1, yU + 0.1 * kab + 0.001, tt), L.P(w2 - 0.15, yU + 0.1 * kab + 0.001, tt + 0.08 * (i % 2 ? 1 : -1))); if (d) k.push(<path key={i} d={d} stroke="#00000022" strokeWidth={3} />); }
          void pts; return <g>{k}</g>;
        }));
        ortu.push(LKutu(c, L, -w2 - 0.03, w2 + 0.03, yU + 0.05 + 0.05 * kab, yU + 0.065 + 0.05 * kab, ortuT - 0.16, ortuT, { tum: "#f2f4ee" }, 1.3));
        const od = Math.min(...[[-w2, -l2], [w2, -l2], [-w2, ortuT], [w2, ortuT]].map(([a, b]) => c.d(...L.P(a, yU, b))));
        out.push({ d: od - 0.01 + (e.ortuD ?? 0), n: parcaSirala(ortu), ad: `${e.ad}_ortu` });
      }
      return out;
    }
    /* ---------------------------------------------------- komodin */
    case "komodin": {
      const p = [
        LKutu(c, L, -en / 2, en / 2, 0.06, boy2, -der / 2, der / 2, { tum: R, ust: "#d8d2c2" }, 1.6, (ad) => {
          if (ad !== "on") return null;
          const d1 = c.cz(L.P(-en / 2 + 0.03, boy2 - 0.16, -der / 2 - 0.001), L.P(en / 2 - 0.03, boy2 - 0.16, -der / 2 - 0.001));
          const kp = ekr(c, L.P(0, boy2 - 0.08, -der / 2));
          return <g>{d1 ? <path d={d1} stroke={O2} strokeWidth={1.4} /> : null}<rect x={kp.x - 0.04 * kp.k} y={kp.y - 0.006 * kp.k} width={0.08 * kp.k} height={0.014 * kp.k} rx={0.006 * kp.k} fill="#8a8a84" stroke={O2} strokeWidth={1} /></g>;
        }),
        ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => bacak(a * (en / 2 - 0.03), b * (der / 2 - 0.03), 0, 0.06, 0.03, "#6a6a64")),
      ];
      // üstünde su bardağı + ilaç kabı
      if (e.bardak !== false) p.push(LKutu(c, L, -en / 2 + 0.06, -en / 2 + 0.12, boy2, boy2 + 0.1, -0.08, -0.02, { tum: "#dfe8e8", ust: "#c8dce0" }, 1));
      return tek(parcaSirala(p));
    }
    case "fotoCerceve": {
      const w = 0.18, h = 0.23;
      const p = [
        LPoli(c, L, [[-0.04, 0, 0.02], [0.04, 0, 0.02], [0, h * 0.8, 0.0]], "#6a5038", O2, 1),
        levha(c, L, [-w / 2, h, 0], w, h, <g><rect x={0} y={0} width={w * 100} height={h * 100} fill="#5a3a24" stroke={O2} strokeWidth={0.6} /><g transform="translate(1.6 1.6)"><Foto w={w * 100 - 3.2} h={h * 100 - 3.2} foto={e.foto ?? "anneElbise"} soluk={0.22} /></g><rect x={1.6} y={1.6} width={w * 100 - 3.2} height={h * 100 - 3.2} fill="#ffffff" opacity={0.08} /></g>),
      ];
      return tek(parcaSirala(p), mrk(0.1));
    }
    /* ---------------------------------------------------- elbise dolabı (açılır kapak; içte yelek + bantlı broşür) */
    case "dolap": {
      const acik = ac("dolapAcik", e.acik ?? 0);
      const w2 = en / 2, d2 = der / 2, H2 = boy2;
      const disR: Record<string, string> = { tum: R, ust: "#ddd6c4", sol: "#bdb6a4", sag: "#bdb6a4" };
      const parca: Parca[] = [];
      // dış yüzler (ön hariç): ön yüzü ayrı çizeriz
      const dis = LKutu(c, L, -w2, w2, 0.04, H2, -d2, d2, disR, 1.8);
      const kapak = ((105 * acik) * Math.PI) / 180;
      const on: V3[] = [L.P(-w2, 0.04, -d2), L.P(w2, 0.04, -d2), L.P(w2, H2, -d2), L.P(-w2, H2, -d2)];
      const onD = c.q(on);
      const cid = `${id}_${e.ad ?? "dl"}_ic`;
      const ic: React.ReactNode[] = [];
      if (acik > 0.02 && onD) {
        const icP = (pts: [number, number, number][], fill: string) => Pth(c, pts.map((q) => L.P(q[0], q[1], q[2])), fill, O2, 1.2);
        ic.push(<g key="ic">
          {icP([[-w2 + 0.02, 0.06, d2 - 0.02], [w2 - 0.02, 0.06, d2 - 0.02], [w2 - 0.02, H2 - 0.02, d2 - 0.02], [-w2 + 0.02, H2 - 0.02, d2 - 0.02]], "#7a7262")}
          {icP([[-w2 + 0.02, 0.06, -d2], [-w2 + 0.02, 0.06, d2 - 0.02], [-w2 + 0.02, H2 - 0.02, d2 - 0.02], [-w2 + 0.02, H2 - 0.02, -d2]], "#6a6252")}
          {icP([[w2 - 0.02, 0.06, -d2], [w2 - 0.02, 0.06, d2 - 0.02], [w2 - 0.02, H2 - 0.02, d2 - 0.02], [w2 - 0.02, H2 - 0.02, -d2]], "#6a6252")}
          {icP([[-w2 + 0.02, 0.06, -d2], [w2 - 0.02, 0.06, -d2], [w2 - 0.02, 0.06, d2 - 0.02], [-w2 + 0.02, 0.06, d2 - 0.02]], "#857c6a")}
          {icP([[-w2 + 0.02, H2 - 0.02, -d2], [w2 - 0.02, H2 - 0.02, -d2], [w2 - 0.02, H2 - 0.02, d2 - 0.02], [-w2 + 0.02, H2 - 0.02, d2 - 0.02]], "#5a5446")}
          {/* raf + katlı giysiler */}
          {icP([[-w2 + 0.02, 0.42, -d2], [w2 - 0.02, 0.42, -d2], [w2 - 0.02, 0.42, d2 - 0.02], [-w2 + 0.02, 0.42, d2 - 0.02]], "#a49a86")}
          {[0, 1].map((i) => <g key={i}>{LKutu(c, L, -w2 + 0.06 + i * 0.22, -w2 + 0.24 + i * 0.22, 0.42, 0.5 + i * 0.03, -0.1, 0.12, { tum: i ? "#a9c4d6" : "#d8d4c8" }, 1).n}</g>)}
          {/* askı çubuğu */}
          {(() => { const d = c.cz(L.P(-w2 + 0.02, H2 - 0.16, 0), L.P(w2 - 0.02, H2 - 0.16, 0)); return d ? <path d={d} stroke="#a8a8a8" strokeWidth={Math.max(2, 0.02 * c.olcek(c.d(...L.P(0, H2 - 0.16, 0))))} /> : null; })()}
          {/* bantlı solmuş broşür: arka iç duvarda, solda göz hizası */}
          {(e.ic ?? ["yelek", "brosur"]).includes("brosur") ? Dz2(c, L.P(w2 - 0.05, 1.5, d2 - 0.025), L.yon([-1, 0, 0]), [0, -1, 0], <g transform="rotate(-3)"><Brosur w={18} h={25} hal="solmus" id={`${cid}b`} /></g>) : null}
          {/* yelek askıda (ortada, öne dönük) */}
          {(e.ic ?? ["yelek", "brosur"]).includes("yelek") ? Dz2(c, L.P(0.12, H2 - 0.12, -0.02), L.yon([-1, 0, 0]), [0, -1, 0], <Yelek w={40} h={56} isim="SABRİ" />) : null}
        </g>);
      }
      // ön çerçeve (açıkken kasa kenarı)
      const cerceve = onD ? (acik > 0.02 ? (
        <g>
          <defs><clipPath id={cid}><path d={onD} /></clipPath></defs>
          <g clipPath={`url(#${cid})`}><path d={onD} fill="#4a4436" />{ic}</g>
          <path d={onD} fill="none" stroke={O2} strokeWidth={2} />
        </g>
      ) : (
        <g>
          <path d={onD} fill={R} stroke={O2} strokeWidth={1.8} />
          {(() => { const kp = ekr(c, L.P(w2 - 0.06, 1.05, -d2)); return <rect x={kp.x - 0.012 * kp.k} y={kp.y - 0.06 * kp.k} width={0.024 * kp.k} height={0.12 * kp.k} rx={0.01 * kp.k} fill="#8a8a84" stroke={O2} strokeWidth={1} />; })()}
          {(() => { const d = c.q([L.P(-w2 + 0.05, 0.1, -d2 - 0.001), L.P(w2 - 0.05, 0.1, -d2 - 0.001), L.P(w2 - 0.05, H2 - 0.05, -d2 - 0.001), L.P(-w2 + 0.05, H2 - 0.05, -d2 - 0.001)]); return d ? <path d={d} fill="none" stroke="#00000022" strokeWidth={2} /> : null; })()}
        </g>
      )) : null;
      const K = c.k, n = L.yon([0, 0, -1]), m = L.P(0, 1, -d2);
      const onGorunur = (K.x - m[0]) * n[0] + (K.z - m[2]) * n[2] > 0;
      parca.push({ uz: dis.uz + 0.01, n: dis.n });
      if (onGorunur) parca.push({ uz: dis.uz - 0.01, n: cerceve });
      // kapak (menteşe sol, dışa açılır)
      if (acik > 0.02) {
        const hx = -w2, ht = -d2;
        const kx = Math.cos(kapak), kt = -Math.sin(kapak);
        const P = (u: number, y: number): [number, number, number] => [hx + kx * en * u, y, ht + kt * en * u];
        const kp = [P(0, 0.04), P(1, 0.04), P(1, H2), P(0, H2)];
        const pd = LPoli(c, L, kp, "#c8c0ae", O2, 1.8);
        parca.push({ uz: pd.uz - 0.02, n: <g>{pd.n}{(() => { const a = c.cz(L.P(...P(0.9, 1.0)), L.P(...P(0.9, 1.12))); return a ? <path d={a} stroke="#8a8a84" strokeWidth={4} strokeLinecap="round" /> : null; })()}</g> });
      }
      return tek(parcaSirala(parca));
    }
    /* ---------------------------------------------------- sandalye */
    case "sandalye": {
      const ot = e.oturak ?? 0.45;
      const p: Parca[] = [];
      if (e.ofis) {
        for (let i = 0; i < 5; i++) { const a = (i * 72 * Math.PI) / 180; p.push(LPoli(c, L, [[0, 0.06, 0], [Math.cos(a) * 0.3, 0.04, Math.sin(a) * 0.3], [Math.cos(a) * 0.3, 0.07, Math.sin(a) * 0.3]], "#2a2a2e", O2, 3)); }
        p.push(LKutu(c, L, -0.025, 0.025, 0.06, ot - 0.06, -0.025, 0.025, { tum: "#5a5a60" }, 1.2));
        p.push(LKutu(c, L, -0.24, 0.24, ot - 0.07, ot, -0.22, 0.24, { tum: R, ust: "#4a4a52" }, 1.6));
        p.push(LKutu(c, L, -0.22, 0.22, ot + 0.12, ot + 0.62, 0.22, 0.3, { tum: R }, 1.6));
        p.push(LKutu(c, L, -0.03, 0.03, ot, ot + 0.14, 0.24, 0.28, { tum: "#3a3a40" }, 1.2));
      } else {
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(bacak(a * 0.19, b * 0.18, 0, ot - 0.03, 0.025, DEMIRG));
        p.push(LKutu(c, L, -0.21, 0.21, ot - 0.04, ot, -0.2, 0.2, { tum: R, ust: R }, 1.6));
        for (const a of [-1, 1]) p.push(bacak(a * 0.19, 0.19, ot, ot + 0.42, 0.025, DEMIRG));
        p.push(LKutu(c, L, -0.2, 0.2, ot + 0.2, ot + 0.4, 0.18, 0.21, { tum: R }, 1.6));
      }
      return tek(parcaSirala(p), mrk(0.3));
    }
    /* ---------------------------------------------------- masa */
    case "masa": {
      const p: Parca[] = [LKutu(c, L, -en / 2, en / 2, boy2 - 0.04, boy2, -der / 2, der / 2, { tum: R, ust: e.ust ?? R }, 1.6)];
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(bacak(a * (en / 2 - 0.05), b * (der / 2 - 0.05), 0, boy2 - 0.04, 0.045, e.bacakRenk ?? "#6a5a48"));
      if (e.panel) p.push(LKutu(c, L, -en / 2 + 0.05, en / 2 - 0.05, 0.25, boy2 - 0.04, der / 2 - 0.08, der / 2 - 0.06, { tum: R }, 1.4));
      if (e.havlu) for (let i = 0; i < 4; i++) p.push(LKutu(c, L, -0.18 + (i % 2) * 0.02, 0.18, boy2 + i * 0.06, boy2 + (i + 1) * 0.06, -0.3 + i * 0.01, 0.0, { tum: i % 2 ? "#e8ecea" : "#dfe4ee" }, 1.2));
      return tek(parcaSirala(p), mrk(boy2));
    }
    /* ---------------------------------------------------- koli */
    case "koli": {
      const kr = "#c49a64", ka = e.kapakAcik ?? 0;
      const p: Parca[] = [LKutu(c, L, -en / 2, en / 2, 0, boy2, -der / 2, der / 2, { tum: kr, ust: "#b88c58", sol: "#b48a56", sag: "#b48a56" }, 1.6, (ad, pts) => {
        if (ad === "ust" && !ka) { const d = c.q([L.P(-0.04, boy2 + 0.001, -der / 2), L.P(0.04, boy2 + 0.001, -der / 2), L.P(0.04, boy2 + 0.001, der / 2), L.P(-0.04, boy2 + 0.001, der / 2)]); return d ? <path d={d} fill="#d8c8a0" opacity={0.85} /> : null; }
        if (ad === "on" && e.yazi) { void pts; return Dz2(c, L.P(en / 2 - 0.06, boy2 - 0.06, -der / 2 - 0.002), L.yon([-1, 0, 0]), [0, -1, 0], <text x={0} y={8} fontFamily="'Comic Sans MS', cursive" fontWeight={700} fontSize={7} fill="#2a2a30">{e.yazi}</text>); }
        return null;
      })];
      if (ka) {
        p.push(LPoli(c, L, [[-en / 2, boy2, -der / 2], [en / 2, boy2, -der / 2], [en / 2, boy2 + 0.16, -der / 2 - 0.12], [-en / 2, boy2 + 0.16, -der / 2 - 0.12]], "#caa06a", O2, 1.4));
        p.push(LPoli(c, L, [[-en / 2, boy2, der / 2], [en / 2, boy2, der / 2], [en / 2, boy2 + 0.2, der / 2 + 0.06], [-en / 2, boy2 + 0.2, der / 2 + 0.06]], "#b88c58", O2, 1.4));
        p.push(LKutu(c, L, -en / 2 + 0.05, -en / 2 + 0.25, boy2 - 0.05, boy2 + 0.06, -0.08, 0.1, { tum: "#3a5a8a" }, 1));
      }
      return tek(parcaSirala(p), mrk(boy2 / 2));
    }
    /* ---------------------------------------------------- monitör (CCTV) */
    case "monitor": {
      const w = en > 0.2 ? en : 0.46, h = boy2 > 0.1 ? boy2 : 0.32;
      const p: Parca[] = [
        LKutu(c, L, -0.1, 0.1, 0, 0.015, -0.08, 0.08, { tum: "#2a2a2e" }, 1.2),
        LKutu(c, L, -0.02, 0.02, 0.015, 0.14, 0.02, 0.05, { tum: "#3a3a40" }, 1.2),
        LKutu(c, L, -w / 2, w / 2, 0.12, 0.12 + h, -0.02, 0.03, { tum: "#202024" }, 1.6),
      ];
      const ek = e.ekran ?? "cctv";
      const onN = L.yon([0, 0, -1]), m = L.P(0, 0.12 + h / 2, -0.021);
      const gor = (c.k.x - m[0]) * onN[0] + (c.k.z - m[2]) * onN[2] > 0;
      if (gor && ek !== "kapali") {
        p.push({ uz: c.d(...m) - 0.03, n: Dz2(c, L.P(w / 2 - 0.015, 0.12 + h - 0.015, -0.022), L.yon([-1, 0, 0]), [0, -1, 0], <CctvIcerik w={(w - 0.03) * 100} h={(h - 0.03) * 100} T={T} saat={e.saat ?? "03:00"} id={`${id}${e.ad}cc`} />) });
        const scr: V3[] = [L.P(-w / 2, 0.12, -0.03), L.P(w / 2, 0.12, -0.03), L.P(w / 2, 0.12 + h, -0.03), L.P(-w / 2, 0.12 + h, -0.03)];
        kay.push({ tur: "poli", pts: scr, guc: 0.75, bulanik: 4 });
        kay.push({ tur: "nokta", p: L.P(0, 0.12 + h / 2, -0.35), r: 0.9, guc: 0.35 });
        const sp = ekr(c, m);
        if (sp.d > 0.15) parlama.push(<ellipse key={`mg${e.ad}`} cx={sp.x} cy={sp.y} rx={w * 0.8 * sp.k} ry={h * 0.9 * sp.k} fill="#a8c8d8" opacity={0.12} />);
      }
      return tek(parcaSirala(p), mrk(0.2));
    }
    case "dosyaYigin": {
      const p: Parca[] = [];
      const rk = ["#d8c08a", "#4a7aa8", "#d8c08a", "#b84a3a", "#e8e4d8"];
      for (let i = 0; i < 5; i++) { const Li = Yerel(e.x + 0.02 * Math.sin(i * 2), e.z + 0.015 * Math.cos(i * 3), (e.yon ?? 0) + (i - 2) * 4, (e.y ?? 0) + i * 0.022); p.push(LKutu(c, Li, -0.16, 0.16, 0, 0.02, -0.12, 0.12, { tum: rk[i] }, 1.1)); }
      return tek(parcaSirala(p), mrk(0.05));
    }
    case "masaLamba": {
      const yan = ac(`${e.ad}_yanik`, e.yanik ?? 1);
      const p: Parca[] = [LKutu(c, L, -0.07, 0.07, 0, 0.025, -0.07, 0.07, { tum: "#3a3a3a" }, 1.2)];
      const a = L.P(0, 0.025, 0), b = L.P(0.02, 0.34, 0.05), u = L.P(0.1, 0.42, -0.08);
      const d1 = c.cz(a, b), d2 = c.cz(b, u);
      const ap = ekr(c, b);
      p.push({ uz: c.d(...b), n: <g>{d1 ? <path d={d1} stroke="#3a3a3a" strokeWidth={Math.max(2, 0.016 * ap.k)} /> : null}{d2 ? <path d={d2} stroke="#3a3a3a" strokeWidth={Math.max(2, 0.016 * ap.k)} /> : null}</g> });
      const sh = ekr(c, u);
      p.push({ uz: c.d(...u) - 0.01, n: <g><path d={`M ${sh.x - 0.08 * sh.k} ${sh.y + 0.05 * sh.k} L ${sh.x - 0.035 * sh.k} ${sh.y - 0.04 * sh.k} L ${sh.x + 0.035 * sh.k} ${sh.y - 0.04 * sh.k} L ${sh.x + 0.08 * sh.k} ${sh.y + 0.05 * sh.k} Z`} fill={e.renk ?? "#2e5a4a"} stroke={O2} strokeWidth={1.6} />{yan > 0.05 ? <ellipse cx={sh.x} cy={sh.y + 0.05 * sh.k} rx={0.075 * sh.k} ry={0.018 * sh.k} fill="#fff4d0" /> : null}</g> });
      if (yan > 0.05) {
        kay.push({ tur: "nokta", p: L.P(0.1, 0.3, -0.08), r: e.r ?? 1.5, guc: 0.95 * yan, renk: "#ffd8a0" });
        kay.push({ tur: "nokta", p: L.P(0.12, 0, -0.1), r: 0.55, guc: 0.6 * yan, elips: 0.45 });
        if (sh.d > 0.15) parlama.push(<ellipse key={`ml${e.ad}`} cx={sh.x} cy={sh.y + 0.08 * sh.k} rx={0.22 * sh.k} ry={0.12 * sh.k} fill="#ffcf8a" opacity={0.22 * yan} />);
      }
      return tek(parcaSirala(p), mrk(0.2));
    }
    case "dosyaDolabi": {
      const p = LKutu(c, L, -en / 2, en / 2, 0, boy2, -der / 2, der / 2, { tum: "#9aa0a4", ust: "#b4babc" }, 1.6, (ad) => {
        if (ad !== "on") return null;
        const n = 3, el: React.ReactNode[] = [];
        for (let i = 1; i < n; i++) { const d = c.cz(L.P(-en / 2 + 0.02, (boy2 * i) / n, -der / 2 - 0.001), L.P(en / 2 - 0.02, (boy2 * i) / n, -der / 2 - 0.001)); if (d) el.push(<path key={i} d={d} stroke={O2} strokeWidth={1.4} />); }
        for (let i = 0; i < n; i++) { const kp = ekr(c, L.P(0, (boy2 * (i + 0.75)) / n, -der / 2)); el.push(<rect key={`h${i}`} x={kp.x - 0.06 * kp.k} y={kp.y - 0.008 * kp.k} width={0.12 * kp.k} height={0.018 * kp.k} fill="#5a5e60" />); }
        return <g>{el}</g>;
      });
      return tek(p.n);
    }
    case "saksi": {
      const p: Parca[] = [LKutu(c, L, -0.14, 0.14, 0, 0.3, -0.14, 0.14, { tum: "#a8583a" }, 1.4)];
      const u = ekr(c, L.P(0, 0.62, 0));
      p.push({ uz: c.d(...L.P(0, 0.6, 0)), n: <g>{Array.from({ length: 9 }).map((_, i) => { const a = (i / 9) * Math.PI * 2 + T * 0.1; return <ellipse key={i} cx={u.x + Math.cos(a) * 0.14 * u.k} cy={u.y + Math.sin(a) * 0.18 * u.k} rx={0.09 * u.k} ry={0.04 * u.k} fill={i % 2 ? "#4a7a4a" : "#5e8e52"} stroke={O2} strokeWidth={1} transform={`rotate(${(a * 180) / Math.PI} ${u.x + Math.cos(a) * 0.14 * u.k} ${u.y + Math.sin(a) * 0.18 * u.k})`} />; })}</g> });
      return tek(parcaSirala(p), mrk(0.3));
    }
    /* ---------------------------------------------------- hemşire bankosu (gece: sıcak masa lambası) */
    case "hemsireMasa": {
      const w2 = en / 2, d2 = der / 2, hY = boy2;
      const p: Parca[] = [
        LKutu(c, L, -w2, w2, 0, hY, -d2, -d2 + 0.08, { tum: "#b8c8c0", on: "#a9bdb2", ust: "#d8d0c0" }, 1.8, (ad) => {
          if (ad !== "on") return null;
          return Dz2(c, L.P(0.3, hY - 0.12, -d2 - 0.002), L.yon([-1, 0, 0]), [0, -1, 0], <g><rect x={0} y={0} width={60} height={12} rx={1} fill="#2e5a4e" /><text x={30} y={8.6} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={7} fill="#f2f4ee">HEMŞİRE</text></g>);
        }),
        LKutu(c, L, -w2 - 0.02, w2 + 0.02, hY, hY + 0.04, -d2 - 0.06, -d2 + 0.14, { tum: "#d8d0c0" }, 1.6),
        LKutu(c, L, -w2, w2, 0.72, 0.76, -d2 + 0.08, d2, { tum: "#d8d0c0", ust: "#cfc6b4" }, 1.6),
        LKutu(c, L, -w2, -w2 + 0.45, 0, 0.72, -d2 + 0.1, d2, { tum: "#b0bcb4" }, 1.4),
      ];
      // bankoda: telefon, dosya rafı, ilaç kutuları; masada monitör + barkod okuyucu yuvası
      p.push(LKutu(c, L, w2 - 0.6, w2 - 0.42, 0.76, 0.86, 0.0, 0.14, { tum: "#2a2a2e" }, 1.2));
      p.push(LKutu(c, L, -w2 + 0.1, -w2 + 0.4, hY + 0.04, hY + 0.24, -d2 + 0.0, -d2 + 0.1, { tum: "#5a6a7a" }, 1.2));
      for (let i = 0; i < 4; i++) p.push(LKutu(c, L, -0.3 + i * 0.11, -0.22 + i * 0.11, 0.76, 0.82 + (i % 2) * 0.03, -d2 + 0.16, -d2 + 0.26, { tum: ["#e8e4dc", "#d8e4ec", "#f0e0d8", "#e4ecd8"][i] }, 1));
      const lmb = ac(`${e.ad}_lamba`, e.lamba ?? 1);
      const lp = L.P(w2 - 0.25, 1.1, d2 - 0.15);
      const sh = ekr(c, lp);
      p.push({ uz: c.d(...lp), n: <g>
        {(() => { const d = c.cz(L.P(w2 - 0.2, 0.76, d2 - 0.1), lp); return d ? <path d={d} stroke="#3a3a3a" strokeWidth={Math.max(2, 0.014 * sh.k)} /> : null; })()}
        <path d={`M ${sh.x - 0.09 * sh.k} ${sh.y + 0.06 * sh.k} L ${sh.x - 0.04 * sh.k} ${sh.y - 0.04 * sh.k} L ${sh.x + 0.04 * sh.k} ${sh.y - 0.04 * sh.k} L ${sh.x + 0.09 * sh.k} ${sh.y + 0.06 * sh.k} Z`} fill="#c8a040" stroke={O2} strokeWidth={1.6} />
        {lmb > 0.05 ? <ellipse cx={sh.x} cy={sh.y + 0.06 * sh.k} rx={0.085 * sh.k} ry={0.02 * sh.k} fill="#fff4d0" /> : null}
      </g> });
      if (lmb > 0.05) {
        kay.push({ tur: "nokta", p: L.P(w2 - 0.3, 0.95, d2 - 0.2), r: 2.0, guc: 1.0 * lmb, renk: "#ffd090" });
        kay.push({ tur: "nokta", p: L.P(w2 - 0.4, 0.76, d2 - 0.3), r: 0.9, guc: 0.7 * lmb, elips: 0.5 });
        if (sh.d > 0.15) parlama.push(<ellipse key={`hl${e.ad}`} cx={sh.x} cy={sh.y + 0.12 * sh.k} rx={0.45 * sh.k} ry={0.28 * sh.k} fill="#ffc070" opacity={0.2 * lmb} />);
      }
      return tek(parcaSirala(p), mrk(0.6) + (e.dEk ?? 0));
    }
    case "ilacArabasi": {
      const w2 = 0.3, d2 = 0.24;
      const p: Parca[] = [LKutu(c, L, -w2, w2, 0.1, 0.95, -d2, d2, { tum: "#c8ccd0", ust: "#dadee2" }, 1.6, (ad) => {
        if (ad !== "on") return null;
        const el: React.ReactNode[] = [];
        const rk = ["#d84a3a", "#e8b830", "#4a8ad8", "#5aa860", "#e8e8e8"];
        for (let i = 0; i < 5; i++) {
          const y1 = 0.14 + i * 0.155, y2 = y1 + 0.13;
          const d = c.q([L.P(-w2 + 0.03, y1, -d2 - 0.002), L.P(w2 - 0.03, y1, -d2 - 0.002), L.P(w2 - 0.03, y2, -d2 - 0.002), L.P(-w2 + 0.03, y2, -d2 - 0.002)]);
          if (d) el.push(<path key={i} d={d} fill={rk[i]} stroke={O2} strokeWidth={1.2} opacity={0.9} />);
        }
        return <g>{el}</g>;
      })];
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(LKutu(c, L, a * (w2 - 0.04) - 0.03, a * (w2 - 0.04) + 0.03, 0, 0.1, b * (d2 - 0.04) - 0.03, b * (d2 - 0.04) + 0.03, { tum: "#2a2a2e" }, 1));
      p.push(LKutu(c, L, -0.08, 0.1, 0.95, 1.02, -0.1, 0.08, { tum: "#f0ece4" }, 1));
      return tek(parcaSirala(p), mrk(0.5));
    }
    case "yurutec": {
      const p: Parca[] = [];
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(bacak(a * 0.26, b * 0.2, 0, 0.84, 0.025, "#b8bcc0"));
      for (const a of [-1, 1]) p.push(LKutu(c, L, a * 0.26 - 0.015, a * 0.26 + 0.015, 0.82, 0.86, -0.22, 0.22, { tum: "#5a5a60" }, 1.2));
      p.push(LKutu(c, L, -0.26, 0.26, 0.6, 0.625, 0.19, 0.21, { tum: "#b8bcc0" }, 1));
      return tek(parcaSirala(p), mrk(0.4));
    }
    /* ---------------------------------------------------- vezne camı (13 yıl önce) */
    case "vezneCam": {
      const w2 = en / 2, d2 = der / 2, hY = boy2;
      const p: Parca[] = [
        LKutu(c, L, -w2, w2, 0, hY, -d2, d2, { tum: "#a89878", on: "#9a8a6a", ust: "#c8bca0" }, 1.8),
        LKutu(c, L, -w2 - 0.03, w2 + 0.03, hY, hY + 0.04, -d2 - 0.08, d2, { tum: "#d8ccb0" }, 1.6),
      ];
      // cam (yarı saydam) + kasa dikmeleri + konuşma deliği + alt boşluk
      const camY1 = hY + 0.18, camY2 = 2.3;
      const camPts: [number, number, number][] = [[-w2, camY1, 0], [w2, camY1, 0], [w2, camY2, 0], [-w2, camY2, 0]];
      const cam = LPoli(c, L, camPts, "#c8dce0", O2, 1.6, { fillOpacity: 0.32 });
      p.push({ uz: cam.uz, n: <g>{cam.n}
        {(() => { const d = c.cz(L.P(-w2 + 0.1, camY2 - 0.1, -0.002), L.P(-w2 + 0.45, camY1 + 0.25, -0.002)); return d ? <path d={d} stroke="#ffffff" strokeWidth={6} opacity={0.35} /> : null; })()}
        {Dz2(c, L.P(0.09, hY + 0.62, -0.003), L.yon([-1, 0, 0]), [0, -1, 0], <g><circle cx={9} cy={9} r={9} fill="#d8e4e6" fillOpacity={0.4} stroke="#6a7a7a" strokeWidth={0.8} />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={9 + Math.cos(i) * 4.5} cy={9 + Math.sin(i) * 4.5} r={1} fill="#3a4a4a" />)}<circle cx={9} cy={9} r={1} fill="#3a4a4a" /></g>)}
        {Dz2(c, L.P(0.6, camY2 + 0.18, -0.01), L.yon([-1, 0, 0]), [0, -1, 0], <g><rect x={0} y={0} width={120} height={18} fill="#2a3a5a" stroke={O2} strokeWidth={0.8} /><text x={60} y={13} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={12} letterSpacing={3} fill="#f4f0e0">VEZNE</text></g>)}
      </g> });
      for (const sx of [-w2, 0, w2]) p.push(LKutu(c, L, sx - 0.025, sx + 0.025, hY, camY2 + 0.04, -0.025, 0.025, { tum: "#8a7a5a" }, 1.2));
      p.push(LKutu(c, L, -w2, w2, camY2, camY2 + 0.05, -0.04, 0.04, { tum: "#8a7a5a" }, 1.2));
      // tezgâhta: yarım çay bardağı + fatura
      if (e.bardak) p.push({ uz: c.d(...L.P(0.45, hY + 0.05, -0.05)), n: cayBardakCiz(c, L.P(0.45, hY + 0.04, -0.06), 0.5, false) });
      if (e.fatura) {
        const fu = cl(kf1(e.fatura, T, 0), 0, 1);
        p.push(LDz(c, L, [0.12, hY + 0.041, -0.08 - 0.12 * fu], [-1, 0, 0], [0, 0, -1], <g transform="rotate(-6)"><rect x={0} y={0} width={21} height={28} fill="#f6f4ec" stroke={O2} strokeWidth={0.4} />{[4, 7, 10, 13, 16, 19].map((yy) => <rect key={yy} x={2} y={yy} width={yy === 4 ? 10 : 16} height={1} fill="#8a8a8a" />)}<rect x={12} y={22} width={7} height={2.4} fill="#3a3a3a" /></g>));
      }
      return tek(parcaSirala(p), mrk(1.0));
    }
    case "beklemeSira": {
      const n = e.n ?? 4, ad = 0.52, renk = e.renk ?? "#3a6a9a";
      const w = n * ad;
      const p: Parca[] = [LKutu(c, L, -w / 2, w / 2, 0.36, 0.42, -0.04, 0.04, { tum: "#6a6e72" }, 1.4)];
      for (const a of [-1, 1]) p.push(LKutu(c, L, a * (w / 2 - 0.1) - 0.03, a * (w / 2 - 0.1) + 0.03, 0, 0.36, -0.2, 0.2, { tum: "#5a5e62" }, 1.2));
      for (let i = 0; i < n; i++) {
        const s0 = -w / 2 + i * ad + 0.03, s1 = s0 + ad - 0.06;
        p.push(LKutu(c, L, s0, s1, 0.42, 0.46, -0.22, 0.2, { tum: renk }, 1.4));
        p.push(LKutu(c, L, s0, s1, 0.5, 0.86, 0.2, 0.24, { tum: renk }, 1.4));
      }
      return tek(parcaSirala(p), mrk(0.5));
    }
    case "sehpa": {
      const p: Parca[] = [LKutu(c, L, -en / 2, en / 2, boy2 - 0.04, boy2, -der / 2, der / 2, { tum: R, ust: e.ust ?? R }, 1.6)];
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(bacak(a * (en / 2 - 0.05), b * (der / 2 - 0.05), 0, boy2 - 0.04, 0.04, "#3a2416"));
      if (e.dantel) p.push(LPoli(c, L, [[-0.22, boy2 + 0.002, -0.16], [0.22, boy2 + 0.002, -0.16], [0.22, boy2 + 0.002, 0.16], [-0.22, boy2 + 0.002, 0.16]], "#f2ecde", O2, 1));
      return tek(parcaSirala(p), mrk(boy2));
    }
    /* ---------------------------------------------------- çay bardağı (devrik: dökülmüş çay, kenardan damlar) */
    case "cayBardak": {
      const tp = L.P(0, 0, 0);
      const dev = e.devrik ?? 0;
      const out: Nesne2D[] = [];
      if (dev) {
        // tepsideki birikinti (yerel, masa yüzü) + kenara akan iz
        const kenar: V3 = e.kenar ?? L.P(0, 0, -0.25);
        const gol = Pth(c, Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * Math.PI * 2; const rr = 0.09 + 0.03 * Math.sin(i * 2.3); return [tp[0] + Math.cos(a) * rr * 1.3, tp[1] + 0.002, tp[2] + Math.sin(a) * rr - 0.03] as V3; }), "#7a3a12", 0, 0, { fillOpacity: 0.78 });
        const iz = Pth(c, [[tp[0] - 0.02, tp[1] + 0.002, tp[2] - 0.05], [tp[0] + 0.02, tp[1] + 0.002, tp[2] - 0.05], [kenar[0] + 0.015, kenar[1] + 0.002, kenar[2] + 0.002], [kenar[0] - 0.015, kenar[1] + 0.002, kenar[2] + 0.002]], "#7a3a12", 0, 0, { fillOpacity: 0.75 });
        out.push({ d: c.d(...tp) + 0.02, n: <g>{gol}{iz}<g>{cayBardakCiz(c, [tp[0] + 0.03, tp[1], tp[2] + 0.02], 0.1, true)}</g></g>, ad: e.ad });
        // damlalar: kenarda büyür, kopar, ivmeyle düşer; yerde küçük gölcük
        const per = e.periyot ?? 1.1;
        const k = ekr(c, kenar), y0 = kenar[1];
        const el: React.ReactNode[] = [];
        for (let j = 0; j < 2; j++) {
          const u = ((T + j * per * 0.5) % per) / per;
          if (u < 0.55) { const r = 0.004 + 0.008 * (u / 0.55); el.push(<ellipse key={`b${j}`} cx={k.x} cy={k.y + r * k.k} rx={r * k.k * 0.8} ry={r * k.k * 1.15} fill="#9a4a16" />); }
          else { const tt = (u - 0.55) * per; const yy = y0 - 0.5 * 9.8 * tt * tt; if (yy > 0.005) { const q = ekr(c, [kenar[0], yy, kenar[2]]); el.push(<ellipse key={`d${j}`} cx={q.x} cy={q.y} rx={0.006 * q.k} ry={0.012 * q.k} fill="#a85a1e" />); } }
        }
        const zg = Pth(c, Array.from({ length: 10 }).map((_, i) => { const a = (i / 10) * Math.PI * 2; return [kenar[0] + Math.cos(a) * 0.07, 0.003, kenar[2] - 0.03 + Math.sin(a) * 0.045] as V3; }), "#5a2a0e", 0, 0, { fillOpacity: 0.7 });
        out.push({ d: c.d(...kenar) - 0.03, n: <g>{zg}{el}</g> });
        return out;
      }
      out.push({ d: c.d(...tp), n: cayBardakCiz(c, tp, e.dolu ?? 0.85, false), ad: e.ad });
      return out;
    }
    /* ---------------------------------------------------- cam şişe (etiketsiz; devrik: yerde yatar, yon = boyun yönü). renk: cam rengi, dolu 0..1 */
    case "sise": {
      const tp = L.P(0, 0, 0);
      const H2 = e.boy2 ?? 0.28, r = (e.en ?? 0.075) / 2, dolu = e.dolu ?? 0.3;
      const cam = e.renk ?? "#2f5a2a";
      const dev = e.devrik ?? 0;
      const yonR = ((e.yon ?? 0) * Math.PI) / 180;
      // şişe ekseni: ayakta +y, devrikte yerde (yon yönünde)
      const eks: V3 = dev ? [Math.sin(yonR), 0, -Math.cos(yonR)] : [0, 1, 0];
      const taban: V3 = dev ? [tp[0], tp[1] + r, tp[2]] : tp;
      const nok = (u: number): V3 => [taban[0] + eks[0] * u * H2, taban[1] + eks[1] * u * H2, taban[2] + eks[2] * u * H2];
      const a = ekr(c, nok(0)), b = ekr(c, nok(1));
      const k = (a.k + b.k) / 2;
      const dx = b.x - a.x, dy = b.y - a.y, L2 = Math.hypot(dx, dy) || 1;
      const nx = -dy / L2, ny = dx / L2;
      // profil: gövde (0..0.62) omuz (0.62..0.74) boyun (0.74..1)
      const prof: [number, number][] = [[0, 1], [0.6, 1], [0.7, 0.62], [0.76, 0.36], [0.97, 0.34], [1, 0.4]];
      const pt = (u: number, w: number, s: number) => `${a.x + dx * u + nx * w * r * k * s} ${a.y + dy * u + ny * w * r * k * s}`;
      const d = `M ${prof.map(([u, w]) => pt(u, w, 1)).join(" L ")} L ${prof.slice().reverse().map(([u, w]) => pt(u, w, -1)).join(" L ")} Z`;
      const sv = dev ? 0.5 : dolu;   // sıvı: ayakta dibe, devrikte alt yarıya
      const sivi = dev
        ? `M ${pt(0.02, 1, -1)} L ${pt(0.6, 1, -1)} L ${pt(0.6, 0.1, -1)} L ${pt(0.02, 0.1, -1)} Z`
        : `M ${pt(0, 1, 1)} L ${pt(sv * 0.6, 1, 1)} L ${pt(sv * 0.6, 1, -1)} L ${pt(0, 1, -1)} Z`;
      const out: Nesne2D[] = [];
      if (dev && e.gol) {
        const g = nok(1.15);
        out.push({ d: c.d(...g) - 0.02, n: Pth(c, Array.from({ length: 12 }).map((_, i) => { const t2 = (i / 12) * Math.PI * 2; return [g[0] + Math.cos(t2) * 0.12, 0.002, g[2] + Math.sin(t2) * 0.07] as V3; }), "#6a4a18", 0, 0, { fillOpacity: 0.55 }) });
      }
      out.push({ d: c.d(...nok(0.5)), ad: e.ad, n: <g>
        <path d={d} fill={cam} fillOpacity={0.82} stroke={O2} strokeWidth={Math.max(1, 0.006 * k)} />
        {sv > 0.02 ? <path d={sivi} fill="#5a3a0e" opacity={0.55} /> : null}
        <path d={`M ${pt(0.08, 0.55, 1)} L ${pt(0.56, 0.55, 1)}`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={Math.max(1, 0.01 * k)} strokeLinecap="round" />
      </g> });
      return out;
    }
    case "tvDolap": {
      const p: Parca[] = [LKutu(c, L, -0.6, 0.6, 0, 0.5, -0.22, 0.22, { tum: "#5a3a22", ust: "#6a4a2e" }, 1.6)];
      p.push(LKutu(c, L, -0.32, 0.32, 0.5, 0.98, -0.2, 0.26, { tum: "#3a3632", on: "#2a2622" }, 1.6, (ad) => {
        if (ad !== "on") return null;
        const d = c.q([L.P(-0.26, 0.56, -0.202), L.P(0.2, 0.56, -0.202), L.P(0.2, 0.92, -0.202), L.P(-0.26, 0.92, -0.202)]);
        return d ? <g><path d={d} fill="#1a2420" stroke="#0a0a0a" strokeWidth={3} /><path d={d} fill="#ff9a4a" opacity={0.06} /></g> : null;
      }));
      if (e.dantel !== false) p.push(LPoli(c, L, [[-0.25, 0.982, -0.1], [0.25, 0.982, -0.1], [0.25, 0.982, 0.2], [-0.25, 0.982, 0.2]], "#f2ecde", O2, 1));
      return tek(parcaSirala(p), mrk(0.5));
    }
    /* ---------------------------------------------------- çıplak ampul (tavandan kabloyla sarkar, hafif salınım) */
    case "ampul": {
      const tav = e.tavan ?? 2.75, y = e.y ?? 2.2;
      const sal = Math.sin(T * 0.7) * 0.012;
      const top: V3 = [e.x, tav, e.z], bot: V3 = [e.x + sal, y, e.z];
      const b = ekr(c, bot);
      const kab = c.cz(top, [bot[0], y + 0.06, bot[2]]);
      const amp = ac("ampul", 1);
      if (b.d > 0.12) parlama.push(<g key={`amp${e.ad}`}>
        <defs><radialGradient id={`ampG${id}${e.ad}`}><stop offset="0" stopColor="#fff4dc" stopOpacity={0.95 * amp} /><stop offset="0.12" stopColor="#ffd8a0" stopOpacity={0.55 * amp} /><stop offset="0.45" stopColor="#ffb870" stopOpacity={0.14 * amp} /><stop offset="1" stopColor="#ff9a50" stopOpacity={0} /></radialGradient></defs>
        <circle cx={b.x} cy={b.y} r={0.7 * b.k} fill={`url(#ampG${id}${e.ad})`} />
        <circle cx={b.x} cy={b.y} r={0.035 * b.k} fill="#ffffff" opacity={0.95 * amp} />
      </g>);
      return tek(<g>
        {kab ? <path d={kab} stroke="#1a1a1a" strokeWidth={Math.max(1.5, 0.008 * b.k)} /> : null}
        <rect x={b.x - 0.018 * b.k} y={b.y - 0.07 * b.k} width={0.036 * b.k} height={0.04 * b.k} fill="#5a5048" stroke={O2} strokeWidth={1} />
        <path d={`M ${b.x - 0.02 * b.k} ${b.y - 0.035 * b.k} Q ${b.x - 0.05 * b.k} ${b.y + 0.01 * b.k} ${b.x - 0.034 * b.k} ${b.y + 0.04 * b.k} Q ${b.x} ${b.y + 0.07 * b.k} ${b.x + 0.034 * b.k} ${b.y + 0.04 * b.k} Q ${b.x + 0.05 * b.k} ${b.y + 0.01 * b.k} ${b.x + 0.02 * b.k} ${b.y - 0.035 * b.k} Z`} fill={amp > 0.2 ? "#fff6dc" : "#a89a80"} stroke={O2} strokeWidth={1.2} />
      </g>, b.d);
    }
    /* ---------------------------------------------------- koltuk / kanepe (yerel önü −t: oturan −t'ye bakar) */
    case "koltuk":
    case "kanepe": {
      const W = e.tur === "kanepe" ? (en > 0.5 ? en : 1.9) : 0.86, D = 0.82, w2 = W / 2;
      const kol = 0.16, ot = 0.44;
      const p: Parca[] = [];
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(bacak(a * (w2 - 0.06), b * (D / 2 - 0.06), 0, 0.1, 0.04, "#2a1a10"));
      p.push(LKutu(c, L, -w2, w2, 0.1, 0.3, -D / 2, D / 2, { tum: R }, 1.6));
      const ns = e.tur === "kanepe" ? 3 : 1;
      for (let i = 0; i < ns; i++) { const sa = -w2 + kol + ((W - 2 * kol) * i) / ns, sb = -w2 + kol + ((W - 2 * kol) * (i + 1)) / ns; p.push(LKutu(c, L, sa + 0.005, sb - 0.005, 0.3, ot, -D / 2 + 0.02, D / 2 - 0.2, { tum: R, ust: R, on: R }, 1.6)); }
      const sH = (e.sirt as number | undefined) ?? 0.92;   // B20 (genel): sırt yüksekliği (eski tip yüksek arkalıklı kanepe ~1,15)
      p.push(LKutu(c, L, -w2, w2, 0.3, sH, D / 2 - 0.2, D / 2, { tum: R }, 1.6));
      if (sH > 1.0) for (let i = 0; i < ns; i++) { const sa = -w2 + kol + ((W - 2 * kol) * i) / ns, sb = -w2 + kol + ((W - 2 * kol) * (i + 1)) / ns; p.push(LKutu(c, L, sa + 0.02, sb - 0.02, ot + 0.04, sH - 0.06, D / 2 - 0.3, D / 2 - 0.2, { tum: R, on: R }, 1.3)); }
      if (e.minder) p.push(LKutu(c, L, w2 - kol - 0.36, w2 - kol - 0.04, ot, ot + 0.32, D / 2 - 0.32, D / 2 - 0.22, { tum: e.minder }, 1.4));
      // kollar ayrı nesne: kameraya yakın kol, koltukta oturan kişinin ÖNÜNDE kalır (derinlik sırası)
      const out: Nesne2D[] = [{ d: Math.max(...[[-w2, D / 2], [w2, D / 2]].map(([a2, b2]) => c.d(...L.P(a2, 0.6, b2)))) + (e.dEk ?? 0), n: parcaSirala(p), ad: e.ad }];
      for (const a of [-1, 1]) {
        const kp = LKutu(c, L, a > 0 ? w2 - kol : -w2, a > 0 ? w2 : -w2 + kol, 0.1, 0.62, -D / 2, D / 2 - 0.05, { tum: R, ust: R }, 1.6);
        out.push({ d: c.d(...L.P(a * (w2 - kol / 2), 0.62, -D / 2 + 0.1)), n: kp.n, ad: `${e.ad}_kol${a}` });
      }
      return out;
    }
    case "camasirMak": {
      const p = LKutu(c, L, -0.4, 0.4, 0, 1.3, -0.4, 0.4, { tum: "#c8ccd0", ust: "#d8dce0" }, 1.6);
      const onN = L.yon([0, 0, -1]), m = L.P(0, 0.6, -0.4);
      const gor = (c.k.x - m[0]) * onN[0] + (c.k.z - m[2]) * onN[2] > 0;
      const kp = gor ? LDz(c, L, [0.4, 1.3, -0.402], [-1, 0, 0], [0, -1, 0], <g>
        <rect x={4} y={4} width={72} height={18} fill="#8a9298" stroke={O2} strokeWidth={0.8} />
        {[14, 30, 46].map((x) => <circle key={x} cx={x} cy={13} r={4} fill="#3a3e42" />)}<rect x={56} y={9} width={16} height={8} fill="#2a3a2a" /><text x={64} y={15.4} textAnchor="middle" fontFamily="monospace" fontSize={5} fill="#7aff8a">{String(40 - (Math.floor(T) % 40)).padStart(2, "0")}</text>
        <circle cx={40} cy={74} r={28} fill="#9aa2a8" stroke={O2} strokeWidth={1.2} /><circle cx={40} cy={74} r={21} fill="#4a5a64" /><circle cx={40 + Math.cos(T * 4) * 8} cy={74 + Math.sin(T * 4) * 8} r={9} fill="#e8ecee" opacity={0.6} /><ellipse cx={33} cy={66} rx={8} ry={4} fill="#ffffff" opacity={0.35} transform="rotate(-30 33 66)" />
      </g>) : null;
      return tek(parcaSirala([p, kp && { uz: p.uz - 0.05, n: kp.n }]), mrk(0.6));
    }
    case "sedye": {
      const p: Parca[] = [];
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(bacak(a * 0.28, b * 0.85, 0.1, 0.7, 0.03, "#b8bcc0"));
      p.push(LKutu(c, L, -0.32, 0.32, 0.7, 0.78, -0.95, 0.95, { tum: "#c8ccd0" }, 1.4));
      if (e.ortulu !== false) {
        p.push(LKutu(c, L, -0.34, 0.34, 0.55, 0.88, -0.95, 0.95, { tum: "#e4e8e6", ust: "#eef0ee" }, 1.6));
        p.push(LKutu(c, L, -0.2, 0.2, 0.88, 0.98, 0.5, 0.85, { tum: "#eaeeec" }, 1.4));
        p.push(LKutu(c, L, -0.24, 0.24, 0.88, 0.95, -0.5, 0.35, { tum: "#eaeeec" }, 1.4));
      }
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(LKutu(c, L, a * 0.28 - 0.04, a * 0.28 + 0.04, 0, 0.1, b * 0.85 - 0.04, b * 0.85 + 0.04, { tum: "#2a2a2e" }, 1));
      return tek(parcaSirala(p), mrk(0.7));
    }
    default:
      return [];
  }
};

/** ince belli çay bardağı (ekranda; p taban merkezi, dolu 0..1; yatik: yan yatmış) */
export const cayBardakCiz = (c: C, p: V3, dolu: number, yatik: boolean): React.ReactNode => {
  const b = ekr(c, [p[0], p[1] + (yatik ? 0.03 : 0.05), p[2]]);
  if (b.d < 0.1) return null;
  const k = b.k * 0.01; // 1 cm
  const govde = "M -3.2 -5 Q -2 -1.5 -2.6 2.2 Q -3 4.6 -2.4 5 L 2.4 5 Q 3 4.6 2.6 2.2 Q 2 -1.5 3.2 -5 Z";
  return (
    <g transform={`translate(${b.x} ${b.y}) rotate(${yatik ? 84 : 0}) scale(${k})`}>
      {!yatik && dolu > 0.02 ? <path d={`M ${-2.7 + (1 - dolu) * 0.4} ${5 - 10 * dolu} L ${2.7 - (1 - dolu) * 0.4} ${5 - 10 * dolu} L 2.4 5 L -2.4 5 Z`} fill="#a8481a" opacity={0.85} /> : null}
      {yatik ? <path d="M -2.5 3 L 2.5 3 L 2.4 5 L -2.4 5 Z" fill="#a8481a" opacity={0.7} /> : null}
      <path d={govde} fill="#e8f0f0" fillOpacity={0.35} stroke={O2} strokeWidth={0.35} />
      <path d="M -2.2 -3.6 Q -1.4 -0.6 -1.9 2.6" stroke="#ffffff" strokeWidth={0.5} opacity={0.75} fill="none" />
      <ellipse cx={0} cy={5.3} rx={3.4} ry={0.7} fill="#c8d0d0" stroke={O2} strokeWidth={0.3} opacity={0.8} />
    </g>
  );
};

/* ================================================================ DUVAR SÜSLERİ */
export const duvarSusCiz = (c: C, o: OdaBilgi, ds: DuvarSus, T: number, f: number, s: Prm): React.ReactNode => {
  void f;
  const g = duvarGeo(o, ds.duvar, 0.006);
  const w = ds.w ?? 0.3, h = ds.h ?? 0.3;
  const sag = g.sag;
  const tl = (ww: number, hh: number, eps = 0): V3 => { const m = g.P(ds.s, ds.y); return [m[0] - sag[0] * ww / 2 + g.n[0] * eps, m[1] + hh / 2, m[2] - sag[2] * ww / 2 + g.n[2] * eps]; };
  const yerle = (ww: number, hh: number, n: React.ReactNode, eps = 0, key?: string) => Dz2(c, tl(ww, hh, eps), sag, [0, -1, 0], n, key);
  switch (ds.tur) {
    case "saatDuvar": {
      const r = ds.r ?? 0.16;
      return yerle(r * 2, r * 2, <g transform={`translate(${r * 100} ${r * 100})`}><SaatYuz r={r * 100} saat={ds.saat ?? "07:24"} ev={ds.ev} T={T} dur={ds.dur ?? ds.ev} /></g>, 0.01);
    }
    case "afisKagit":
      return yerle(w, h, <g><rect x={0} y={0} width={w * 100} height={h * 100} fill={ds.renk ?? "#f2eee2"} stroke={O2} strokeWidth={0.5} /><rect x={3} y={3} width={w * 100 - 6} height={5} fill="#2e5a4e" /><text x={w * 50} y={6.9} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={3.4} fill="#fff">{ds.baslik ?? "HASTA HAKLARI"}</text>{Array.from({ length: Math.floor((h * 100 - 14) / 3.4) }).map((_, i) => <rect key={i} x={4} y={12 + i * 3.4} width={w * 100 - 8 - (i % 3) * 5} height={1.2} fill="#9a9a94" />)}</g>);
    case "pano": {
      const W = w * 100, H = h * 100;
      return yerle(w, h, <g>
        <rect x={0} y={0} width={W} height={H} fill="#b8864e" stroke="#6a4a2a" strokeWidth={2.4} />
        {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={random(`pk${ds.ad}${i}`) * W} cy={random(`pky${ds.ad}${i}`) * H} r={0.6} fill="#8a5a2e" opacity={0.6} />)}
        {[[4, 6, 20, 26, -3], [W - 26, 8, 20, 15, 4], [W - 24, H - 22, 18, 16, -2]].map(([x, y, ww, hh, a], i) => <g key={i} transform={`rotate(${a} ${x + ww / 2} ${y + hh / 2})`}><rect x={x} y={y} width={ww} height={hh} fill={i === 1 ? "#f4e890" : "#f4f2ea"} stroke="#7a7a70" strokeWidth={0.3} />{[4, 7, 10, 13].filter((yy) => yy < hh - 2).map((yy) => <rect key={yy} x={x + 2} y={y + yy} width={ww - 5} height={0.9} fill="#8a8a84" />)}<circle cx={x + ww / 2} cy={y + 1.5} r={1} fill={["#c83a2a", "#2a6ac8", "#2aa04a"][i]} /></g>)}
        {ds.kural ? <g transform={`translate(${W / 2 - 22} ${H / 2 - 31})`}><KuralKagidi w={44} h={62} okunan={ds.okunan !== undefined ? Math.round(kf1(ds.okunan, T, -1)) : undefined} /></g> : null}
      </g>, 0.004);
    }
    case "diploma":
      return yerle(0.36, 0.28, <g><rect x={0} y={0} width={36} height={28} fill="#5a3a20" stroke={O2} strokeWidth={0.6} /><rect x={2.4} y={2.4} width={31.2} height={23.2} fill="#f6f0dc" /><text x={18} y={8} textAnchor="middle" fontFamily="Georgia, serif" fontSize={2.8} fill="#3a2a1a">TIP FAKÜLTESİ</text>{[11, 14, 17].map((yy) => <rect key={yy} x={8} y={yy} width={20} height={0.8} fill="#8a7a6a" />)}<circle cx={27} cy={21.5} r={2.6} fill="#c8a040" /></g>, 0.008);
    case "izDuvar":
      return yerle(w, h, <g><rect x={0} y={0} width={w * 100} height={h * 100} fill="#ffffff" opacity={0.22} /><rect x={0} y={0} width={w * 100} height={h * 100} fill="none" stroke="#00000014" strokeWidth={0.8} /><circle cx={w * 50} cy={-3} r={0.6} fill="#3a3a3a" /></g>, 0.002);
    case "foto": {
      const W = ds.w ?? 0.26, Hh = ds.h ?? 0.32;
      return yerle(W, Hh, <g transform={`rotate(${ds.yamuk ?? 0} ${W * 50} 0)`}><rect x={0} y={0} width={W * 100} height={Hh * 100} fill="#4a2e1a" stroke={O2} strokeWidth={0.8} /><g transform="translate(2.4 2.4)"><Foto w={W * 100 - 4.8} h={Hh * 100 - 4.8} foto={ds.foto ?? "aile"} soluk={0.12} /></g><path d={`M ${W * 50} 0 L ${W * 20} -6 L ${W * 80} -6 Z`} fill="none" stroke="#5a5a5a" strokeWidth={0.4} /></g>, 0.01);
    }
    case "levhaDuvar": {
      const yazi: string = ds.yazi ?? "";
      const W = ds.w ?? Math.max(0.4, yazi.length * 0.055 + 0.1), Hh = ds.h ?? 0.14;
      return yerle(W, Hh, <g><rect x={0} y={0} width={W * 100} height={Hh * 100} rx={1} fill={ds.renk ?? "#2e5a4e"} stroke={O2} strokeWidth={0.6} /><text x={W * 50} y={Hh * 50 + 3.4} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={Math.min(9, Hh * 60)} fill="#f2f4ee">{yazi}</text></g>, 0.006);
    }
    case "afis": {
      const hal = ds.hal ?? "afis";
      return yerle(w, h, <Brosur w={w * 100} h={h * 100} hal={hal} id={`af${ds.ad ?? ""}`} />, 0.003);
    }
    case "elDezenfektan":
      return yerle(0.12, 0.24, <g><rect x={0} y={0} width={12} height={24} rx={1.5} fill="#f2f4f4" stroke={O2} strokeWidth={0.6} /><rect x={2} y={4} width={8} height={9} rx={1} fill="#2a7ac8" /><rect x={3.5} y={20} width={5} height={3} fill="#a8aeb0" /></g>, 0.03);
    case "korkuluk": {
      const y = ds.y ?? 0.9;
      const [a0, a1] = [Math.min(g.sol, g.sag2), Math.max(g.sol, g.sag2)];
      const kes = (o.kapilar ?? []).filter((k) => k.duvar === ds.duvar).map((k) => [k.a - 0.12, k.b + 0.12]).sort((x, z) => x[0] - z[0]);
      const parcalar: [number, number][] = [];
      let bas = a0 + 0.05;
      for (const [ka, kb] of kes) { if (ka > bas) parcalar.push([bas, ka]); bas = Math.max(bas, kb); }
      if (bas < a1 - 0.05) parcalar.push([bas, a1 - 0.05]);
      const off = (p: V3, m: number): V3 => [p[0] + g.n[0] * m, p[1], p[2] + g.n[2] * m];
      return <g>{parcalar.map(([p0, p1], i) => <g key={i}>
        {Pth(c, [off(g.P(p0, y), 0.07), off(g.P(p1, y), 0.07), off(g.P(p1, y + 0.06), 0.07), off(g.P(p0, y + 0.06), 0.07)], "#c8b08a", O2, 1.4)}
        {Pth(c, [off(g.P(p0, y + 0.06), 0.0), off(g.P(p1, y + 0.06), 0.0), off(g.P(p1, y + 0.06), 0.07), off(g.P(p0, y + 0.06), 0.07)], "#d8c4a0", O2, 1.2)}
      </g>)}</g>;
    }
    default:
      void s;
      return null;
  }
};
