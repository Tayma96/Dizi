/* =====================================================================================
 * TELEFON YAKININDA ELLER (GENEL; B17). Telefonu kullananın gözünden (POV): ekrana dokunan sağ el + telefonu tutan sol el.
 * Hepsi ANATOMİK EL (engine/el.tsx ElAnatomik): avuç + birleşik parmaklar, başparmak kökü, tırnak; kol bileğin biraz gerisinde biter,
 * el kendi bilek parçasıyla kolu sürdürür (rehber §13), dokunan el kameraya dönük taraftan (§17).
 *  isaretGeom(C, aci, u, kiv, boy, ayna)  -> { bilek, C, u: uç->kök birim yön, W: parmak eni } (kavrama/ıslaklık hizası için)
 *  <IsaretEl C aci u kiv boy ayna kol oje temas />   C: işaret parmağı ucunun merkezi (ekran px), aci: parmağın ekrandaki yönü (bilekten uca, °),
 *                                                   kiv: işaret kıvrımı (kaydırırken bükülür), boy: izdüşüm (0..1)
 *  <TutanEl ph u kol katman="arka"|"on" />          telefonu tutan sol el: "arka" telefonun ARKASINDA (avuç + parmaklar),
 *                                                   "on" telefonun ÖNÜNDE kalan kısım (başparmak sol kenarda, parmak uçları sağ kenarı sarar)
 * ===================================================================================== */
import React from "react";
import { ElAnatomik, elEkran, elParmakUcu, EL_POZ, EL_TEN, EL_GOLGE, type ElPoz, type V2 } from "./el";

const O = "#2b1d1a";
const D2R = Math.PI / 180;

const isaretPoz = (kiv: number): ElPoz => {
  const b = EL_POZ.isaret;
  return { ...b, parmak: [{ yay: b.parmak[0].yay, kiv: Math.max(0, Math.min(0.6, b.parmak[0].kiv + kiv)) }, b.parmak[1], b.parmak[2], b.parmak[3]] };
};

export const isaretGeom = (C: V2, aci: number, u: number, kiv = 0, boy = 1, ayna = false) => {
  const poz = isaretPoz(kiv);
  const pu = elParmakUcu(poz, 0, boy);
  const o = elEkran(0, 0, aci, u, pu.uc, ayna, boy);
  const bilek: V2 = [C[0] - o[0], C[1] - o[1]];
  const y = elEkran(0, 0, aci, 1, pu.yon, ayna, boy);
  const L = Math.hypot(y[0], y[1]) || 1;
  return { bilek, C, u: [-y[0] / L, -y[1] / L] as V2, W: pu.gen * u * 0.98, poz };
};

/** kol: bilekten geriye (aci'nin tersine) uzanan ön kol + kol (kazak/kollu); kol ağzı bileğin biraz gerisinde */
const OnKol: React.FC<{ b: V2; aci: number; u: number; kol: string; ten: string; golge: string; manset?: number; boyK?: number }> = ({ b, aci, u, kol, ten, golge, manset = 0.42, boyK = 7 }) => {
  const dx = Math.cos(aci * D2R), dy = Math.sin(aci * D2R), nx = -dy, ny = dx;
  const P = (s: number, w: number): string => `${(b[0] - dx * s * u + nx * w * u).toFixed(1)} ${(b[1] - dy * s * u + ny * w * u).toFixed(1)}`;
  const deri = `M ${P(-0.2, 0.3)} L ${P(manset + 0.1, 0.36)} L ${P(manset + 0.1, -0.36)} L ${P(-0.2, -0.3)} Z`;
  const kolP = `M ${P(manset, 0.43)} Q ${P(manset + 1.5, 0.52)} ${P(boyK, 0.62)} L ${P(boyK, -0.62)} Q ${P(manset + 1.5, -0.52)} ${P(manset, -0.43)} Q ${P(manset - 0.06, 0)} ${P(manset, 0.43)} Z`;
  // B17 P2 (GENEL): kol = "ten" -> ÇIPLAK kol (kolsuz/crop üst): bilekten dirseğe kesintisiz ten, manşet ve kumaş kırışığı yok;
  // ön kol bilekten sonra kalınlaşır (kas), alt kenarda yumuşak gölge, üstte ışık
  if (kol === "ten") {
    const ciplak = `M ${P(-0.2, 0.3)} Q ${P(0.6, 0.38)} ${P(1.6, 0.5)} Q ${P(3.5, 0.6)} ${P(boyK, 0.6)} L ${P(boyK, -0.6)} Q ${P(3.5, -0.58)} ${P(1.6, -0.47)} Q ${P(0.6, -0.36)} ${P(-0.2, -0.3)} Z`;
    return (
      <g strokeLinejoin="round">
        <path d={ciplak} fill={ten} stroke={O} strokeWidth={u * 0.045} />
        <path d={`M ${P(0.3, 0.26)} Q ${P(1.8, 0.4)} ${P(boyK, 0.46)}`} stroke={golge} strokeWidth={u * 0.16} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d={`M ${P(0.5, -0.2)} Q ${P(2, -0.36)} ${P(boyK, -0.42)}`} stroke="#ffffff" strokeWidth={u * 0.06} fill="none" opacity={0.22} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g strokeLinejoin="round">
      <path d={deri} fill={ten} stroke={O} strokeWidth={u * 0.045} />
      <path d={`M ${P(0.05, -0.2)} Q ${P(0.25, -0.26)} ${P(manset, -0.3)}`} stroke={golge} strokeWidth={u * 0.05} fill="none" opacity={0.6} />
      <path d={kolP} fill={kol} stroke={O} strokeWidth={u * 0.045} />
      {/* manşet örgüsü + kumaş kırışığı */}
      <path d={`M ${P(manset + 0.12, 0.45)} Q ${P(manset + 0.08, 0)} ${P(manset + 0.12, -0.45)}`} stroke="#000" strokeWidth={u * 0.035} opacity={0.22} fill="none" />
      {[0.25, 0.5, 0.75].map((k, i) => <path key={i} d={`M ${P(manset + 0.02, 0.43 - 0.86 * k)} L ${P(manset + 0.12, 0.44 - 0.88 * k)}`} stroke="#000" strokeWidth={u * 0.018} opacity={0.2} />)}
      <path d={`M ${P(manset + 0.9, 0.2)} Q ${P(manset + 1.4, 0.05)} ${P(manset + 2.0, 0.25)}`} stroke="#000" strokeWidth={u * 0.03} opacity={0.15} fill="none" />
    </g>
  );
};

export const IsaretEl: React.FC<{ C: V2; aci: number; u: number; kiv?: number; boy?: number; ayna?: boolean; kol: string; ten?: string; golge?: string; oje?: string; temas?: boolean; isikRenk?: string }> = ({ C, aci, u, kiv = 0, boy = 1, ayna = true, kol, ten = EL_TEN, golge = EL_GOLGE, oje, temas = false, isikRenk = "#cfe0ff" }) => {
  const g = isaretGeom(C, aci, u, kiv, boy, ayna);
  return (
    <g>
      <OnKol b={g.bilek} aci={aci} u={u} kol={kol} ten={ten} golge={golge} />
      <ElAnatomik x={g.bilek[0]} y={g.bilek[1]} aci={aci} u={u} poz={g.poz} ayna={ayna} boy={boy} detay={1} ten={ten} golge={golge} tirnak={oje ?? undefined} bilekGen={0.66} />
      {/* ekran ışığı parmağın ekrana bakan kenarına; dokunurken uçta yumuşak parıltı */}
      <path d={`M ${C[0]} ${C[1]} L ${(C[0] + g.u[0] * u * 0.9).toFixed(1)} ${(C[1] + g.u[1] * u * 0.9).toFixed(1)}`} stroke={isikRenk} strokeWidth={u * 0.05} opacity={0.25} strokeLinecap="round" transform={`translate(${(-g.u[1] * g.W * 0.38).toFixed(1)} ${(g.u[0] * g.W * 0.38).toFixed(1)})`} />
      {temas ? <ellipse cx={C[0] - g.u[0] * g.W * 0.3} cy={C[1] - g.u[1] * g.W * 0.3} rx={g.W * 0.7} ry={g.W * 0.45} fill={isikRenk} opacity={0.16} /> : null}
    </g>
  );
};

/** telefonu tutan SOL el (POV): avuç telefonun arkasında (avuç izleyiciye), bilek sol alt kenarın dışında; parmaklar sağa uzanıp
 *  SAĞ kenarı sarar (uçları kenarın dışında görünür), başparmak sol kenar boyunca yukarı. kolAci: ön kolun bilekten çıkış yönü (°). */
export const TutanEl: React.FC<{ ph: { x: number; y: number; w: number; h: number; r: number }; u: number; kol: string; katman: "arka" | "on"; ten?: string; golge?: string; oje?: string; id: string; kolAci?: number }> = ({ ph, u, kol, katman, ten = EL_TEN, golge = EL_GOLGE, oje, id, kolAci = 118 }) => {
  const b: V2 = [ph.x - u * 0.2, ph.y + ph.h * 0.86];
  const aci = -10;
  const poz: ElPoz = { parmak: [{ yay: -10, kiv: 0.42 }, { yay: -3, kiv: 0.46 }, { yay: 4, kiv: 0.5 }, { yay: 12, kiv: 0.55 }], bas: { aci: 84, kiv: 0.18, acik: 0.45 }, yuz: "avuc" };
  const el = (k: "arka" | "bas") => <ElAnatomik x={b[0]} y={b[1]} aci={aci} u={u} poz={poz} ayna detay={1} ten={ten} golge={golge} tirnak={oje} katman={k} bilekGen={0.72} />;
  if (katman === "arka") {
    return (
      <g>
        <OnKol b={b} aci={kolAci - 180} u={u} kol={kol} ten={ten} golge={golge} manset={0.5} />
        {el("arka")}
      </g>
    );
  }
  // önde: sağ kenarın DIŞINDA kalan parmak uçları (telefonun arkasından dolanır) + sol kenarda başparmak
  return (
    <g>
      <defs><clipPath id={`te${id}`}><rect x={ph.x + ph.w + 3} y={ph.y - 400} width={900} height={ph.h + 900} /></clipPath></defs>
      <g clipPath={`url(#te${id})`}>{el("arka")}</g>
      {el("bas")}
    </g>
  );
};
