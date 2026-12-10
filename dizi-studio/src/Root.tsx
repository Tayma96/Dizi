import { Composition, Folder, Still } from "remotion";
import { MyComposition } from "./Composition";
import { CharacterSheet } from "./dizi/CharacterSheet";
import { Episode1 } from "./dizi/Episode1";
import { GLTest } from "./studio3d/GLTest";
import { GestureTest } from "./studio3d/GestureTest";
import { SetSheet3D } from "./studio3d/SetSheet3D";
import { Episode3D, calculateEpisode3DMetadata } from "./studio3d/Episode3D";
import { Cast3D, Emotions3D, Gestures3D, Turnaround3D } from "./studio3d/Sheets3D";
import { Episode, calculateEpisodeMetadata } from "./studio/engine/Episode";
import { CastSheet, EmotionSheet, GestureSheet, MouthSheet, SetSheet } from "./studio/sheets/Sheets";
import { UzuvTest } from "./studio/sheets/UzuvTest";
import { ElTest } from "./studio/sheets/ElTest";
import { B4Ornek, Donus25DSheet } from "./studio/engine/Inserts10";
import { B5Ornek, BocekSheet } from "./studio/engine/Inserts11";
import { B5P2Kare } from "./studio/engine/Inserts12";
import { B6P1Kare } from "./studio/engine/Inserts13";
import { Insert16 } from "./studio/engine/Inserts16";
import { Insert18 } from "./studio/engine/Inserts18";
import { KDKadro, KDMekanlar } from "./studio/sheets/KdSheets";
import { KDStil } from "./studio/sheets/KdStil";
import { KDStil2 } from "./studio/sheets/KdStil2";
import { KdGobekOrnek } from "./studio/kd/GobekliOrnek";
import { KdKancaSahne } from "./studio/kd/KancaSahne";
import { KdP2Acilis } from "./studio/kd/P2Acilis";
import { KdP2Devam } from "./studio/kd/P2Devam";
import { KDDonerTabla, KDDonusSayfa } from "./studio/kd2/DonerTabla";
import { KD2Oda, KD2OdaSayfa } from "./studio/kd2/Oda";
import { KD2P2Uyanis, KD2P2Kareler, KD2P2Ornek2D } from "./studio/kd2/P2Uyanis";
import { KD2B1Devam, KD2B1Kareler, KD2B1Kesim, B1_KESIM_KARE } from "./studio/kd2/B1Devam";
import { CuceSayfa } from "./studio/sheets/CuceSayfa";
import { EceBadiSayfa } from "./studio/sheets/EceBadiSayfa";
import { B15Test3D } from "./studio/engine/fps3d/Test3D";
import { BRTest } from "./studio/engine/fps3d/BRTest";
import { EceGuzelSayfa } from "./studio/sheets/EceGuzelSayfa";
import { KarakterSayfa } from "./studio/sheets/KarakterSayfa";
import { GuvercinSayfa, GuvercinTest } from "./studio/sheets/GuvercinSayfa";
import { KdDugmeOrnek, KdKanca, KdLogoKare } from "./studio/engine/KirmiziDugme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Bolumler">
        <Composition
          id="IMZA-B1"
          component={Episode3D}
          calculateMetadata={calculateEpisode3DMetadata}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "imza-b1", part: 0 }}
        />
        <Composition
          id="GKK-B1-3D"
          component={Episode3D}
          calculateMetadata={calculateEpisode3DMetadata}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "gkk-b1", part: 0 }}
        />
        <Composition
          id="GKK-B1"
          component={Episode}
          calculateMetadata={calculateEpisodeMetadata}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "gkk-b1", part: 0 }}
        />
      </Folder>
      <Folder name="Kirmizi-Dugme">
        <Composition id="KDKadro" component={KDKadro} durationInFrames={60} fps={30} width={4440} height={5080} />
        <Composition id="KDMekanlar" component={KDMekanlar} durationInFrames={60} fps={30} width={2712} height={2780} />
        <Composition id="KDDugmeOrnek" component={KdDugmeOrnek} durationInFrames={180} fps={30} width={1080} height={1920} />
        <Composition id="KDKanca" component={KdKanca} durationInFrames={128} fps={30} width={1080} height={1920} defaultProps={{ kol: "kurye" as const }} />
        <Composition id="KDStil" component={KDStil} durationInFrames={30} fps={30} width={4400} height={2640} />
        <Composition id="KDKancaSahne" component={KdKancaSahne} durationInFrames={178} fps={30} width={1080} height={1920} />
        <Composition id="BRTest" component={BRTest} durationInFrames={6} fps={30} width={1080} height={1920} />
        <Composition id="B15Test3D" component={B15Test3D} durationInFrames={90} fps={30} width={1080} height={1920} />
        <Composition id="KDP2Devam" component={KdP2Devam} durationInFrames={680} fps={30} width={1080} height={1920} />
        <Composition id="KDP2Acilis" component={KdP2Acilis} durationInFrames={728} fps={30} width={1080} height={1920} />
        <Composition id="KDGobekOrnek" component={KdGobekOrnek} durationInFrames={150} fps={30} width={1080} height={1920} />
        <Composition id="KDStil2" component={KDStil2} durationInFrames={30} fps={30} width={4300} height={2920} />
        <Composition id="KD2DonerTabla" component={KDDonerTabla} durationInFrames={330} fps={30} width={1080} height={1920} />
        <Composition id="KD2DonusSayfa" component={KDDonusSayfa} durationInFrames={1} fps={30} width={1440} height={2560} />
        <Composition id="KD2OdaSayfa" component={KD2OdaSayfa} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="KD2Oda" component={KD2Oda} durationInFrames={240} fps={30} width={1080} height={1920} />
        <Composition id="KD2P2Uyanis" component={KD2P2Uyanis} durationInFrames={728} fps={30} width={1080} height={1920} />
        <Composition id="KD2P2Kareler" component={KD2P2Kareler} durationInFrames={1} fps={30} width={1800} height={1280} />
        <Composition id="KD2P2Ornek2D" component={KD2P2Ornek2D} durationInFrames={1} fps={30} width={1080} height={960} />
        <Composition id="KD2B1Devam" component={KD2B1Devam} durationInFrames={6030} fps={30} width={1080} height={1920} />
        <Composition id="KD2B1Kareler" component={KD2B1Kareler} durationInFrames={1} fps={30} width={1800} height={2560} />
        <Composition id="KD2B1Kesim" component={KD2B1Kesim} durationInFrames={B1_KESIM_KARE} fps={30} width={1080} height={1920} />
        <Composition id="KDLogo" component={KdLogoKare} durationInFrames={1} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Gec-Kaldim-Kizim">
        <Composition
          id="Bolum1"
          component={Episode1}
          durationInFrames={1050}
          fps={30}
          width={1080}
          height={1920}
        />
        <Still id="Karakterler" component={CharacterSheet} width={1200} height={1000} />
      </Folder>
      <Folder name="Kutuphane">
        <Composition id="Kadro" component={CastSheet} durationInFrames={90} fps={30} width={3860} height={2340} />
        <Composition id="Duygular" component={EmotionSheet} durationInFrames={90} fps={30} width={2030} height={1300} />
        <Composition id="Jestler" component={GestureSheet} durationInFrames={90} fps={30} width={1960} height={2600} />
        <Composition id="UzuvTest" component={UzuvTest} durationInFrames={60} fps={30} width={1620} height={2880} />
        <Composition id="ElTest" component={ElTest} durationInFrames={30} fps={30} width={1620} height={2880} />
        <Composition id="Mekanlar" component={SetSheet} durationInFrames={90} fps={30} width={4320} height={4000} />
        <Composition id="Donus25D" component={Donus25DSheet} durationInFrames={30} fps={30} width={2400} height={900} />
        <Composition id="B4OrnekBas" component={B4Ornek} durationInFrames={132} fps={30} width={1080} height={1920} defaultProps={{ kind: "kapi_arka" as const, text: ["1.4", "2.4"] }} />
        <Composition id="B4OrnekKosu" component={B4Ornek} durationInFrames={96} fps={30} width={1080} height={1920} defaultProps={{ kind: "kosu_takip" as const, text: [] as string[] }} />
        <Composition id="EceGuzelSayfa" component={EceGuzelSayfa} durationInFrames={30} fps={30} width={2320} height={1920} />
        <Composition id="KarakterSayfa" component={KarakterSayfa} durationInFrames={1} fps={30} width={2390} height={1360} defaultProps={{ id: "kot724" }} />
        <Composition id="EceBadiSayfa" component={EceBadiSayfa} durationInFrames={30} fps={30} width={3400} height={1700} />
        <Composition id="CuceSayfa" component={CuceSayfa} durationInFrames={30} fps={30} width={3000} height={1700} />
        <Composition id="GuvercinSayfa" component={GuvercinSayfa} durationInFrames={30} fps={30} width={3600} height={1700} />
        <Composition id="GuvercinTest" component={GuvercinTest} durationInFrames={210} fps={30} width={1080} height={1920} defaultProps={{ cues: [] as { t: number; v: "X" }[] }} />
        <Composition id="Bocek" component={BocekSheet} durationInFrames={60} fps={30} width={3200} height={1500} />
        <Composition id="B5OrnekYuz" component={B5Ornek} durationInFrames={141} fps={30} width={1080} height={1920} defaultProps={{ kind: "donusum_yuz" as const, text: [] as string[] }} />
        <Composition id="B5OrnekGovde" component={B5Ornek} durationInFrames={144} fps={30} width={1080} height={1920} defaultProps={{ kind: "donusum_govde" as const, text: [] as string[] }} />
        <Composition id="B5OrnekOmuz" component={B5Ornek} durationInFrames={84} fps={30} width={1080} height={1920} defaultProps={{ kind: "omuz_el" as const, text: [] as string[] }} />
        <Composition id="B5OrnekDev" component={B5Ornek} durationInFrames={78} fps={30} width={1080} height={1920} defaultProps={{ kind: "bocek_dev" as const, text: [] as string[] }} />
        <Composition id="B5OrnekYakin" component={B5Ornek} durationInFrames={66} fps={30} width={1080} height={1920} defaultProps={{ kind: "bocek_yakin" as const, text: [] as string[] }} />
        <Composition id="B5OrnekKukreme" component={B5Ornek} durationInFrames={45} fps={30} width={1080} height={1920} defaultProps={{ kind: "bocek_kukreme" as const, text: [] as string[] }} />
        <Composition id="B8Kare" component={({ text }: { text: string[] }) => <Insert18 kind="b8_market" dur={3} text={text} />} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{ text: [] as string[] }} />
        <Composition id="B7Kare" component={({ text }: { text: string[] }) => <Insert16 kind="b7_banyo" dur={3} text={text} />} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{ text: [] as string[] }} />
        <Composition id="B6P1Kare" component={B6P1Kare} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{ kind: "b6_kapi" as const, text: [] as string[] }} />
        <Composition id="B5P2Kare" component={B5P2Kare} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{ kind: "p2_kasa" as const, text: [] as string[] }} />
        <Composition id="Agizlar" component={MouthSheet} durationInFrames={90} fps={30} width={1540} height={880} />
      </Folder>
      <Folder name="Kutuphane-3D">
        <Composition id="Mekanlar3D" component={SetSheet3D} durationInFrames={17} fps={30} width={1080} height={1920} />
        <Composition id="Donus3D" component={Turnaround3D} durationInFrames={60} fps={30} width={2000} height={2600} />
        <Composition id="Kadro3D" component={Cast3D} durationInFrames={60} fps={30} width={3200} height={1500} />
        <Composition id="Duygular3D" component={Emotions3D} durationInFrames={60} fps={30} width={2200} height={1500} />
        <Composition id="Jestler3D" component={Gestures3D} durationInFrames={60} fps={30} width={2000} height={1900} />
      </Folder>
      <Composition id="JestTest" component={GestureTest} durationInFrames={30} fps={30} width={2000} height={1500} />
      <Composition id="GLTest" component={GLTest} durationInFrames={60} fps={30} width={1080} height={1920} />
      <MyComposition />
    </>
  );
};
