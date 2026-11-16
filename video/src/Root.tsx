import { Composition, Folder, Still } from 'remotion';
import { CharacterSheet } from './CharacterSheet';
import { Ad } from './Ad';
import { T } from './timeline';
import { Commission } from './commission/Commission';
import { C } from './commission/timeline';
import { Pivot } from './pivot/Pivot';
import { P } from './pivot/timeline';
import { Demo } from './demo/Demo';
import { D } from './demo/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="SimpleSpread">
      <Composition
        id="Ad-16x9"
        component={Ad}
        durationInFrames={T.total}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ orientation: 'landscape' as const }}
      />
      <Composition
        id="Ad-9x16"
        component={Ad}
        durationInFrames={T.total}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ orientation: 'portrait' as const }}
      />
      <Composition id="AI-Commission-16x9" component={Commission} durationInFrames={C.total} fps={30} width={1920} height={1080} />
      <Composition id="AI-Pivot-16x9" component={Pivot} durationInFrames={P.total} fps={30} width={1920} height={1080} />
      <Composition id="Real-Demo-16x9" component={Demo} durationInFrames={D.total} fps={30} width={1920} height={1080} />
      <Still id="CharacterSheet" component={CharacterSheet} width={1920} height={1080} />
    </Folder>
  );
};
